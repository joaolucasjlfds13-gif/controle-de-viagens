// Liga o Painel de Vida à mesma conta Google do app de viagens.
// Imita a interface de banco que o Painel já usa (collection → get / doc().set) e grava em usuarios/{uid}/painel.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, getDocs, setDoc
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const config = Object.assign({}, firebaseConfig);
if (/\.(web\.app|firebaseapp\.com)$/.test(location.hostname)) config.authDomain = location.hostname;
const fb = initializeApp(config);
const auth = getAuth(fb);
const banco = initializeFirestore(fb, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});

// Login é feito na tela de Viagens; aqui só lemos quem já está conectado.
const uid = new Promise((ok) => { const parar = onAuthStateChanged(auth, (u) => { parar(); ok(u ? u.uid : null); }); });

export const user = { id: () => uid };

// Cada bloco do Painel vira um documento com o conteúdo em JSON (o Firestore não aceita listas dentro de listas).
export const db = {
  collection(caminho) {
    const col = collection(banco, 'usuarios', caminho.split('/').pop(), 'painel');
    return {
      async get() {
        const s = await getDocs(col);
        return { docs: s.docs.map((d) => ({ id: d.id, data: () => JSON.parse(d.data().j) })) };
      },
      doc: (nome) => ({ set: (o) => setDoc(doc(col, nome), { j: JSON.stringify(o) }) })
    };
  }
};

export const downloads = {
  async save({ filename, data }) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
};
