// Contrôleur du formulaire de contact : câblage DOM, validation à la volée
// et gestion des états visuels (idle, erreur, chargement, succès, échec).

import { validateContactForm } from './validation.js';
import { submitContact } from './api.js';

/** Identifiants des états de la maquette t1. */
export const STATES = Object.freeze({
  IDLE: 'idle',
  ERROR: 'error', // erreurs de validation
  LOADING: 'loading', // envoi en cours
  SUCCESS: 'success', // envoi réussi
  FAILURE: 'failure', // échec de l'envoi (réseau / serveur)
});

const FIELDS = ['name', 'email', 'message'];

/**
 * Initialise le comportement du formulaire de contact.
 * @param {HTMLFormElement} form
 * @param {{ submit?: typeof submitContact }} [deps]
 * @returns {{ destroy: () => void }}
 */
export function initContactForm(form, deps = {}) {
  const submit = deps.submit || submitContact;

  const statusEl = form.querySelector('[data-role="status"]');
  const submitBtn = form.querySelector('[data-role="submit"]');

  /** @param {string} field */
  const inputOf = (field) => form.elements.namedItem(field);
  /** @param {string} field */
  const errorElOf = (field) => form.querySelector(`[data-error-for="${field}"]`);

  /**
   * Applique un état global au formulaire (pilote l'affichage via [data-state]).
   * @param {string} state
   */
  function setState(state) {
    form.dataset.state = state;
    const loading = state === STATES.LOADING;
    if (submitBtn) {
      submitBtn.disabled = loading;
      submitBtn.setAttribute('aria-busy', String(loading));
    }
  }

  /** @param {string} message @param {'success'|'failure'|''} [tone] */
  function setStatus(message, tone = '') {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.dataset.tone = tone;
  }

  /** Affiche / efface les erreurs de champ. @param {Record<string,string>} errors */
  function renderFieldErrors(errors) {
    for (const field of FIELDS) {
      const input = inputOf(field);
      const errorEl = errorElOf(field);
      const message = errors[field];
      if (input) {
        input.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
      if (errorEl) {
        errorEl.textContent = message || '';
      }
    }
  }

  function readValues() {
    return {
      name: inputOf('name')?.value ?? '',
      email: inputOf('email')?.value ?? '',
      message: inputOf('message')?.value ?? '',
    };
  }

  /** Validation d'un champ unique (au blur), sans bloquer la saisie. */
  function validateSingle(field) {
    const { errors } = validateContactForm(readValues());
    const input = inputOf(field);
    const errorEl = errorElOf(field);
    if (input) input.setAttribute('aria-invalid', errors[field] ? 'true' : 'false');
    if (errorEl) errorEl.textContent = errors[field] || '';
  }

  async function onSubmit(event) {
    event.preventDefault();

    const values = readValues();
    const { valid, errors } = validateContactForm(values);

    if (!valid) {
      renderFieldErrors(errors);
      setState(STATES.ERROR);
      setStatus('', '');
      // Focus sur le premier champ en erreur (accessibilité).
      const firstInvalid = FIELDS.find((f) => errors[f]);
      if (firstInvalid) inputOf(firstInvalid)?.focus();
      return;
    }

    renderFieldErrors({});
    setState(STATES.LOADING);
    setStatus('Envoi en cours…', '');

    try {
      await submit(values);
      setState(STATES.SUCCESS);
      setStatus('Votre message a bien été envoyé. Merci !', 'success');
      form.reset();
    } catch (err) {
      setState(STATES.FAILURE);
      setStatus(
        "Une erreur est survenue lors de l'envoi. Veuillez réessayer.",
        'failure',
      );
    }
  }

  // --- Câblage des écouteurs -------------------------------------------------
  const blurHandlers = new Map();
  for (const field of FIELDS) {
    const input = inputOf(field);
    if (!input) continue;
    const handler = () => validateSingle(field);
    input.addEventListener('blur', handler);
    blurHandlers.set(input, handler);
  }
  form.addEventListener('submit', onSubmit);

  setState(STATES.IDLE);

  return {
    destroy() {
      form.removeEventListener('submit', onSubmit);
      for (const [input, handler] of blurHandlers) {
        input.removeEventListener('blur', handler);
      }
    },
  };
}

// Auto-initialisation dans le navigateur.
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('[data-role="contact-form"]');
    if (form) initContactForm(form);
  });
}
