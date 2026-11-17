// Conexão com o Firebase: login com Google e sincronização das viagens e dos centros de custo.
// Os dados de cada pessoa ficam em usuarios/{uid}/viagens e usuarios/{uid}/centros.
// O Firestore guarda uma cópia no aparelho, então o app continua funcionando sem internet
// e envia as alterações quando a conexão volta.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider,
  signInWithPopup, signInWithRedirect, getRedirectResult, signOut
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, setDoc, deleteDoc, onSnapshot, writeBatch
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const config = Object.assign({}, firebaseConfig);
// Na hospedagem do Firebase o login passa pelo próprio endereço do app.
// Isso evita o bloqueio de cookies de terceiros do Safari e faz o login funcionar no app instalado.
const naHospedagem = /\.(web\.app|firebaseapp\.com)$/.test(location.hostname);
if (naHospedagem) config.authDomain = location.hostname;

const fb = initializeApp(config);
const auth = getAuth(fb);
const db = initializeFirestore(fb, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});

const COLECOES = ['viagens', 'centros'];

const MSG_AUTH = {
  'auth/operation-not-allowed': 'O login com Google ainda não foi ativado no Firebase.',
  'auth/configuration-not-found': 'O login com Google ainda não foi ativado no Firebase.',
  'auth/unauthorized-domain': 'Este endereço não está autorizado a fazer login. Use o endereço oficial do app.',
  'auth/network-request-failed': 'Sem internet. Conecte-se para entrar na sua conta.',
  'auth/too-many-requests': 'Muitas tentativas seguidas. Aguarde um pouco e tente de novo.',
  'auth/user-disabled': 'Esta conta foi desativada.'
};
const SILENCIOSOS = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'];

function msgErro(e) {
  const code = e && e.code;
  if (SILENCIOSOS.includes(code)) return null;
  return MSG_AUTH[code] || ('Não foi possível entrar na conta (' + (code || 'erro desconhecido') + ').');
}

// Liga a nuvem ao app. `app` recebe os avisos:
//   conta(usuario | null), dados(colecao, itens, { pendente, offline }), erro(mensagem)
export function iniciar(app) {
  let uid = null;
  let pararEscuta = [];

  getRedirectResult(auth).catch((e) => { const m = msgErro(e); if (m) app.erro(m); });

  onAuthStateChanged(auth, (user) => {
    pararEscuta.forEach((f) => f());
    pararEscuta = [];
    uid = user ? user.uid : null;
    app.conta(user ? { uid: user.uid, email: user.email || '', nome: user.displayName || '' } : null);
    if (!user) return;
    COLECOES.forEach((colecao) => {
      const ref = collection(db, 'usuarios', user.uid, colecao);
      pararEscuta.push(onSnapshot(ref, { includeMetadataChanges: true }, (snap) => {
        const itens = snap.docs.map((d) => Object.assign({}, d.data(), { id: d.id }));
        app.dados(colecao, itens, { pendente: snap.metadata.hasPendingWrites, offline: snap.metadata.fromCache });
      }, (e) => {
        app.erro(e && e.code === 'permission-denied'
          ? 'Sem permissão para ler os dados desta conta.'
          : 'A sincronização parou. Feche e abra o app de novo.');
      }));
    });
  });

  const ref = (colecao, id) => doc(db, 'usuarios', uid, colecao, id);
  const corpo = (item) => { const c = Object.assign({}, item); delete c.id; return c; };
  // As gravações não esperam o servidor: offline elas ficam na fila e sobem quando a internet voltar.
  const avisar = (e) => app.erro(e && e.code === 'permission-denied'
    ? 'Sem permissão para salvar nesta conta.'
    : 'Não foi possível salvar na nuvem. Os dados ficam no aparelho e serão enviados depois.');

  return {
    async entrar() {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const ua = navigator.userAgent;
      const instalado = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
      const celular = /Android|iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      try {
        if (naHospedagem && (instalado || celular)) { await signInWithRedirect(auth, provider); return; }
        await signInWithPopup(auth, provider);
      } catch (e) {
        if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) {
          try { await signInWithRedirect(auth, provider); return; } catch (e2) { e = e2; }
        }
        const m = msgErro(e);
        if (m) app.erro(m);
      }
    },
    sair() { return signOut(auth); },
    salvar(colecao, item) { if (uid) setDoc(ref(colecao, item.id), corpo(item)).catch(avisar); },
    remover(colecao, id) { if (uid) deleteDoc(ref(colecao, id)).catch(avisar); },
    // Envia vários itens de uma vez (dados antigos do aparelho ou backup restaurado).
    // Resolve quando o servidor confirmar; offline, fica pendente até a internet voltar.
    async enviarVarios(colecao, itens) {
      if (!uid) throw new Error('sem conta');
      for (let i = 0; i < itens.length; i += 400) {
        const lote = writeBatch(db);
        itens.slice(i, i + 400).forEach((item) => lote.set(ref(colecao, item.id), corpo(item)));
        await lote.commit();
      }
    }
  };
}
