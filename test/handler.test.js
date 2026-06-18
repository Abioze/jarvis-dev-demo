'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { handleContactSubmission } = require('../src/handler');

test('retourne 200 + ok:true pour une soumission valide', async () => {
  let delivered = null;
  const res = await handleContactSubmission(
    { name: 'Alice', email: 'alice@example.com', message: 'Un message valide et suffisant.' },
    { deliver: async (data) => { delivered = data; } }
  );
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.ok, true);
  assert.ok(res.body.message);
  assert.deepStrictEqual(delivered.email, 'alice@example.com');
});

test('retourne 400 + errors pour une soumission invalide', async () => {
  const res = await handleContactSubmission({ name: '', email: 'x', message: '' });
  assert.strictEqual(res.status, 400);
  assert.strictEqual(res.body.ok, false);
  assert.ok(res.body.errors.name);
  assert.ok(res.body.errors.email);
  assert.ok(res.body.errors.message);
});

test('retourne 502 si la livraison échoue', async () => {
  const res = await handleContactSubmission(
    { name: 'Alice', email: 'alice@example.com', message: 'Un message valide et suffisant.' },
    { deliver: async () => { throw new Error('smtp down'); } }
  );
  assert.strictEqual(res.status, 502);
  assert.strictEqual(res.body.ok, false);
});
