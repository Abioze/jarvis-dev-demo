import test from 'node:test';
import assert from 'node:assert/strict';
import { initContactForm, STATES } from '../src/contact.js';

// --- Harnais DOM minimal (sans dépendance externe) -------------------------
// Reproduit uniquement le contrat utilisé par initContactForm.

function makeEl(attrs = {}) {
  const listeners = new Map();
  return {
    value: attrs.value || '',
    textContent: '',
    disabled: false,
    dataset: {},
    _attrs: { ...attrs },
    focused: false,
    setAttribute(name, val) {
      this._attrs[name] = String(val);
    },
    getAttribute(name) {
      return this._attrs[name];
    },
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    removeEventListener(type) {
      listeners.delete(type);
    },
    dispatch(type, event = {}) {
      const fn = listeners.get(type);
      if (fn) return fn(event);
    },
    focus() {
      this.focused = true;
    },
  };
}

function makeForm(values = {}) {
  const inputs = {
    name: makeEl({ value: values.name ?? '' }),
    email: makeEl({ value: values.email ?? '' }),
    message: makeEl({ value: values.message ?? '' }),
  };
  const status = makeEl({ 'data-role': 'status' });
  const submit = makeEl({ 'data-role': 'submit' });
  const errors = {
    name: makeEl({ 'data-error-for': 'name' }),
    email: makeEl({ 'data-error-for': 'email' }),
    message: makeEl({ 'data-error-for': 'message' }),
  };

  const form = makeEl();
  form.elements = { namedItem: (n) => inputs[n] || null };
  form.querySelector = (sel) => {
    if (sel === '[data-role="status"]') return status;
    if (sel === '[data-role="submit"]') return submit;
    const m = sel.match(/\[data-error-for="(\w+)"\]/);
    if (m) return errors[m[1]];
    return null;
  };
  form.reset = () => {
    for (const k of Object.keys(inputs)) inputs[k].value = '';
    form._didReset = true;
  };

  return { form, inputs, status, submit, errors };
}

const valid = {
  name: 'Jean',
  email: 'jean@exemple.fr',
  message: 'Bonjour',
};

test('soumission invalide => état error, messages affichés, focus 1er champ', async () => {
  const { form, inputs, errors, submit } = makeForm({ email: 'mauvais' });
  initContactForm(form, { submit: async () => ({ ok: true }) });

  let prevented = false;
  await form.dispatch('submit', { preventDefault: () => (prevented = true) });

  assert.equal(prevented, true);
  assert.equal(form.dataset.state, STATES.ERROR);
  assert.ok(errors.name.textContent.length > 0, 'erreur nom affichée');
  assert.ok(errors.email.textContent.length > 0, 'erreur email affichée');
  assert.ok(errors.message.textContent.length > 0, 'erreur message affichée');
  assert.equal(inputs.name.getAttribute('aria-invalid'), 'true');
  assert.equal(inputs.name.focused, true, 'focus sur le premier champ invalide');
  assert.equal(submit.disabled, false);
});

test('soumission valide => loading puis success, formulaire réinitialisé', async () => {
  const { form, status, submit } = makeForm(valid);
  let resolveSubmit;
  const submitFn = () => new Promise((r) => (resolveSubmit = r));
  initContactForm(form, { submit: submitFn });

  const p = form.dispatch('submit', { preventDefault() {} });

  // Pendant l'envoi : état loading, bouton désactivé.
  assert.equal(form.dataset.state, STATES.LOADING);
  assert.equal(submit.disabled, true);
  assert.equal(submit.getAttribute('aria-busy'), 'true');
  assert.equal(status.textContent, 'Envoi en cours…');

  resolveSubmit({ ok: true });
  await p;

  assert.equal(form.dataset.state, STATES.SUCCESS);
  assert.equal(status.dataset.tone, 'success');
  assert.ok(/envoyé/i.test(status.textContent));
  assert.equal(submit.disabled, false);
  assert.equal(form._didReset, true);
});

test('échec d’envoi => état failure et message d’erreur', async () => {
  const { form, status, submit } = makeForm(valid);
  initContactForm(form, { submit: async () => { throw new Error('submission_failed'); } });

  await form.dispatch('submit', { preventDefault() {} });

  assert.equal(form.dataset.state, STATES.FAILURE);
  assert.equal(status.dataset.tone, 'failure');
  assert.ok(/réessayer/i.test(status.textContent));
  assert.equal(submit.disabled, false);
});

test('validation au blur d’un champ unique', () => {
  const { form, inputs, errors } = makeForm({ name: '' });
  initContactForm(form, { submit: async () => ({ ok: true }) });

  inputs.name.dispatch('blur');
  assert.ok(errors.name.textContent.length > 0);
  assert.equal(inputs.name.getAttribute('aria-invalid'), 'true');

  inputs.name.value = 'Jean';
  inputs.name.dispatch('blur');
  assert.equal(errors.name.textContent, '');
  assert.equal(inputs.name.getAttribute('aria-invalid'), 'false');
});
