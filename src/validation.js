'use strict';

/**
 * Server-side validation for the contact form.
 *
 * Re-validates the three fields (name, email, message) independently of any
 * client-side checks. Returns a normalized result that both the HTTP layer and
 * the tests can consume.
 */

const LIMITS = Object.freeze({
  name: { min: 2, max: 100 },
  email: { max: 254 }, // RFC 5321 practical maximum
  message: { min: 10, max: 2000 },
});

// Pragmatic email pattern: one "@", no spaces, a dotted domain.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalize an incoming value to a trimmed string.
 * Non-string / nullish values become "".
 * @param {unknown} value
 * @returns {string}
 */
function toCleanString(value) {
  if (typeof value !== 'string') return '';
  return value.trim();
}

/**
 * Validate the contact payload.
 * @param {Record<string, unknown>} payload
 * @returns {{ valid: boolean, errors: Record<string,string>, data: {name:string,email:string,message:string} }}
 */
function validateContact(payload) {
  const source = payload && typeof payload === 'object' ? payload : {};

  const data = {
    name: toCleanString(source.name),
    email: toCleanString(source.email),
    message: toCleanString(source.message),
  };

  /** @type {Record<string,string>} */
  const errors = {};

  // --- name ---
  if (!data.name) {
    errors.name = 'Le nom est requis.';
  } else if (data.name.length < LIMITS.name.min) {
    errors.name = `Le nom doit contenir au moins ${LIMITS.name.min} caractères.`;
  } else if (data.name.length > LIMITS.name.max) {
    errors.name = `Le nom ne doit pas dépasser ${LIMITS.name.max} caractères.`;
  }

  // --- email ---
  if (!data.email) {
    errors.email = "L'email est requis.";
  } else if (data.email.length > LIMITS.email.max || !EMAIL_RE.test(data.email)) {
    errors.email = "L'email n'est pas valide.";
  }

  // --- message ---
  if (!data.message) {
    errors.message = 'Le message est requis.';
  } else if (data.message.length < LIMITS.message.min) {
    errors.message = `Le message doit contenir au moins ${LIMITS.message.min} caractères.`;
  } else if (data.message.length > LIMITS.message.max) {
    errors.message = `Le message ne doit pas dépasser ${LIMITS.message.max} caractères.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}

module.exports = { validateContact, LIMITS, EMAIL_RE };
