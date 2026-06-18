import test from 'node:test';
import assert from 'node:assert/strict';
import { submitContact } from '../src/api.js';

const payload = { name: 'Jean', email: 'jean@exemple.fr', message: 'Salut' };

test('submitContact résout en succès via la simulation locale', async () => {
  const res = await submitContact(payload, { delay: 0 });
  assert.deepEqual(res, { ok: true });
});

test('submitContact rejette quand l’email contient "fail" (simulation d’échec)', async () => {
  await assert.rejects(
    () => submitContact({ ...payload, email: 'fail@exemple.fr' }, { delay: 0 }),
    /submission_failed/,
  );
});

test('submitContact utilise le transport injecté quand fourni', async () => {
  let received = null;
  const transport = async (p) => {
    received = p;
    return { ok: true };
  };
  const res = await submitContact(payload, { transport });
  assert.deepEqual(res, { ok: true });
  assert.deepEqual(received, payload);
});

test('submitContact rejette si le transport renvoie ok=false', async () => {
  const transport = async () => ({ ok: false });
  await assert.rejects(() => submitContact(payload, { transport }), /submission_failed/);
});
