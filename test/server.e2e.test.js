'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { server } = require('../src/server');

function listen() {
  return new Promise((resolve) => {
    const s = server.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      resolve({ port, close: () => new Promise((r) => s.close(r)) });
    });
  });
}

async function postContact(port, payload, { raw } = {}) {
  const res = await fetch(`http://127.0.0.1:${port}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: raw !== undefined ? raw : JSON.stringify(payload),
  });
  const body = await res.json();
  return { status: res.status, body };
}

test('e2e: POST valide -> 200 ok:true', async () => {
  const { port, close } = await listen();
  try {
    const { status, body } = await postContact(port, {
      name: 'Alice',
      email: 'alice@example.com',
      message: 'Bonjour, ceci est un message de test suffisamment long.',
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(body.ok, true);
  } finally {
    await close();
  }
});

test('e2e: POST invalide -> 400 avec errors par champ', async () => {
  const { port, close } = await listen();
  try {
    const { status, body } = await postContact(port, { name: '', email: 'bad', message: '' });
    assert.strictEqual(status, 400);
    assert.strictEqual(body.ok, false);
    assert.ok(body.errors.name && body.errors.email && body.errors.message);
  } finally {
    await close();
  }
});

test('e2e: JSON malformé -> 400', async () => {
  const { port, close } = await listen();
  try {
    const { status, body } = await postContact(port, null, { raw: '{not json' });
    assert.strictEqual(status, 400);
    assert.strictEqual(body.ok, false);
  } finally {
    await close();
  }
});

test('e2e: GET sur /api/contact -> 405', async () => {
  const { port, close } = await listen();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/contact`);
    assert.strictEqual(res.status, 405);
  } finally {
    await close();
  }
});

test('e2e: GET / sert le formulaire', async () => {
  const { port, close } = await listen();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/`);
    const html = await res.text();
    assert.strictEqual(res.status, 200);
    assert.match(html, /contact-form/);
  } finally {
    await close();
  }
});
