'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { validateContact } = require('../src/validation');

test('accepte une soumission valide et nettoie les espaces', () => {
  const r = validateContact({
    name: '  Alice  ',
    email: 'alice@example.com',
    message: 'Bonjour, ceci est un message de test.',
  });
  assert.strictEqual(r.valid, true);
  assert.deepStrictEqual(r.errors, {});
  assert.strictEqual(r.data.name, 'Alice');
});

test('rejette les trois champs manquants', () => {
  const r = validateContact({});
  assert.strictEqual(r.valid, false);
  assert.ok(r.errors.name);
  assert.ok(r.errors.email);
  assert.ok(r.errors.message);
});

test('rejette un email invalide', () => {
  const r = validateContact({ name: 'Bob', email: 'pas-un-email', message: 'message assez long' });
  assert.strictEqual(r.valid, false);
  assert.ok(r.errors.email);
  assert.ok(!r.errors.name);
});

test('rejette un nom trop court et un message trop court', () => {
  const r = validateContact({ name: 'A', email: 'a@b.co', message: 'court' });
  assert.strictEqual(r.valid, false);
  assert.ok(r.errors.name);
  assert.ok(r.errors.message);
});

test('gère un payload non-objet sans planter', () => {
  const r = validateContact(null);
  assert.strictEqual(r.valid, false);
  assert.strictEqual(r.data.name, '');
});
