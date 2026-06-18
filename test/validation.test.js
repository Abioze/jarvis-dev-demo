import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateContactForm,
  isValidEmail,
  isNonEmpty,
  ERROR_MESSAGES,
} from '../src/validation.js';

test('isNonEmpty rejette les chaînes vides ou blanches', () => {
  assert.equal(isNonEmpty(''), false);
  assert.equal(isNonEmpty('   '), false);
  assert.equal(isNonEmpty(undefined), false);
  assert.equal(isNonEmpty('a'), true);
});

test('isValidEmail accepte un email valide et rejette les invalides', () => {
  assert.equal(isValidEmail('jean@exemple.fr'), true);
  assert.equal(isValidEmail('  jean@exemple.fr  '), true);
  assert.equal(isValidEmail('jean@exemple'), false);
  assert.equal(isValidEmail('jeanexemple.fr'), false);
  assert.equal(isValidEmail('jean@@exemple.fr'), false);
  assert.equal(isValidEmail('jean @exemple.fr'), false);
});

test('validateContactForm : tout vide => 3 erreurs requises', () => {
  const { valid, errors } = validateContactForm({});
  assert.equal(valid, false);
  assert.equal(errors.name, ERROR_MESSAGES.nameRequired);
  assert.equal(errors.email, ERROR_MESSAGES.emailRequired);
  assert.equal(errors.message, ERROR_MESSAGES.messageRequired);
});

test('validateContactForm : email présent mais mal formé', () => {
  const { valid, errors } = validateContactForm({
    name: 'Jean',
    email: 'pas-un-email',
    message: 'Bonjour',
  });
  assert.equal(valid, false);
  assert.equal(errors.email, ERROR_MESSAGES.emailInvalid);
  assert.equal(errors.name, undefined);
  assert.equal(errors.message, undefined);
});

test('validateContactForm : formulaire complet et valide', () => {
  const { valid, errors } = validateContactForm({
    name: 'Jean Dupont',
    email: 'jean@exemple.fr',
    message: 'Bonjour, ceci est un message.',
  });
  assert.equal(valid, true);
  assert.deepEqual(errors, {});
});

test('validateContactForm : message uniquement composé d’espaces est invalide', () => {
  const { valid, errors } = validateContactForm({
    name: 'Jean',
    email: 'jean@exemple.fr',
    message: '    ',
  });
  assert.equal(valid, false);
  assert.equal(errors.message, ERROR_MESSAGES.messageRequired);
});
