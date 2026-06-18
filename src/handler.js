'use strict';

const { validateContact } = require('./validation');

/**
 * Framework-agnostic contact submission handler.
 *
 * It does NOT know about HTTP requests/responses directly: it takes an already
 * parsed payload and returns a plain `{ status, body }` object. This keeps the
 * core logic trivially testable and reusable from any transport (http, express,
 * serverless, ...). The HTTP wiring lives in server.js.
 *
 * Response shape (normalized, consumed by the front-end):
 *   success -> { ok: true,  message: string, data: {...} }
 *   error   -> { ok: false, message: string, errors: {field: msg} }
 */

/**
 * Pluggable "delivery" side-effect. For the demo we only log; in production
 * this would send a real email. Injectable so tests can assert on it.
 * @param {{name:string,email:string,message:string}} data
 * @returns {Promise<void>}
 */
async function defaultDeliver(data) {
  // No real email is sent in the demo — we simulate/log it.
  // eslint-disable-next-line no-console
  console.log(
    `[contact] message reçu de "${data.name}" <${data.email}> (${data.message.length} caractères)`
  );
}

/**
 * Handle a contact submission.
 * @param {Record<string, unknown>} payload  parsed request body
 * @param {{ deliver?: (data:any)=>Promise<void> }} [deps]
 * @returns {Promise<{status:number, body:object}>}
 */
async function handleContactSubmission(payload, deps = {}) {
  const deliver = deps.deliver || defaultDeliver;

  const { valid, errors, data } = validateContact(payload);

  if (!valid) {
    return {
      status: 400,
      body: {
        ok: false,
        message: 'Certains champs sont invalides.',
        errors,
      },
    };
  }

  try {
    await deliver(data);
  } catch (err) {
    // Delivery failure: surface a normalized server error, not a stack trace.
    return {
      status: 502,
      body: {
        ok: false,
        message: "Le message n'a pas pu être envoyé. Réessayez plus tard.",
        errors: {},
      },
    };
  }

  return {
    status: 200,
    body: {
      ok: true,
      message: 'Votre message a bien été envoyé. Merci !',
      data,
    },
  };
}

module.exports = { handleContactSubmission, defaultDeliver };
