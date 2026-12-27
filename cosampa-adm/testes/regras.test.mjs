// Regras do Firestore no emulador (precisa de Java 25+):
// firebase emulators:exec --only firestore --project demo-cosampa "node --test testes/regras.test.mjs"
import test from 'node:test';
import assert from 'node:assert/strict';

const BASE = `http://${process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080'}/v1/projects/demo-cosampa/databases/(default)/documents`;
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
// o emulador aceita token sem assinatura
const token = uid => `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: uid, user_id: uid, iat: 0, exp: 4102444800, aud: 'demo-cosampa', iss: 'https://securetoken.google.com/demo-cosampa' })}.`;
const req = async (uid, method, path) => (await fetch(`${BASE}/${path}`, {
  method,
  headers: { 'Content-Type': 'application/json', ...(uid && { Authorization: `Bearer ${token(uid)}` }) },
  body: method === 'PATCH' ? '{"fields":{"nome":{"stringValue":"x"}}}' : undefined
})).status;

test('dono grava, lê, lista e apaga', async () => {
  for (const k of ['colabs', 'avals']) {
    assert.equal(await req('ana', 'PATCH', `gestores/ana/${k}/1`), 200);
    assert.equal(await req('ana', 'GET', `gestores/ana/${k}/1`), 200);
    assert.equal(await req('ana', 'GET', `gestores/ana/${k}`), 200);
    assert.equal(await req('ana', 'DELETE', `gestores/ana/${k}/1`), 200);
  }
});

test('outro gestor e visitante sem login são barrados', async () => {
  await req('ana', 'PATCH', 'gestores/ana/avals/2');
  for (const quem of ['bruno', null]) {
    assert.equal(await req(quem, 'GET', 'gestores/ana/avals/2'), 403);
    assert.equal(await req(quem, 'GET', 'gestores/ana/avals'), 403);
    assert.equal(await req(quem, 'PATCH', 'gestores/ana/avals/2'), 403);
    assert.equal(await req(quem, 'DELETE', 'gestores/ana/avals/2'), 403);
  }
});

test('fora da pasta do gestor, nada é permitido', async () => {
  assert.equal(await req('ana', 'GET', 'gestores'), 403);
  assert.equal(await req('ana', 'PATCH', 'outra/1'), 403);
});
