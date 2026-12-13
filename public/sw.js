// Guarda o app no aparelho para abrir sem internet.
// Ao mudar qualquer arquivo do app, aumente a versão abaixo para os aparelhos baixarem a atualização.
const VERSAO = 'viagens-v11';
const ARQUIVOS = [
  './',
  './index.html',
  './painel.html',
  './painel-nuvem.js',
  './nuvem.js',
  './firebase-config.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Páginas internas do Firebase (login com Google): sempre direto da rede.
  if (url.origin === location.origin && url.pathname.startsWith('/__/')) return;

  // Página do app: tenta a rede primeiro (pega atualizações) e usa a cópia guardada quando estiver offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copia = res.clone(); caches.open(VERSAO).then((c) => c.put(req, copia)); }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Arquivos do app, fontes e biblioteca do Firebase: usa a cópia guardada e atualiza em segundo plano.
  const guardar = url.origin === location.origin
    || url.hostname.endsWith('fonts.googleapis.com')
    || url.hostname.endsWith('fonts.gstatic.com')
    || (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'));
  if (guardar) {
    e.respondWith(
      caches.open(VERSAO).then((c) =>
        c.match(req).then((guardado) => {
          const rede = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => guardado);
          return guardado || rede;
        })
      )
    );
  }
});
