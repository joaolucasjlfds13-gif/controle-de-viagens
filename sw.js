// Endereço antigo (GitHub Pages): este service worker apaga a cópia offline do app antigo
// e se desliga, para o aparelho passar a mostrar a página que aponta para o novo endereço.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const nome of await caches.keys()) await caches.delete(nome);
    await self.registration.unregister();
    const abertos = await self.clients.matchAll({ type: 'window' });
    abertos.forEach((c) => c.navigate(c.url));
  })());
});
