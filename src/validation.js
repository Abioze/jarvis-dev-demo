// Logique de validation pure du formulaire de contact.
// Aucune dépendance au DOM : réutilisable côté navigateur et côté tests.

/**
 * Messages d'erreur (définis d'après les règles UX de t1).
 * @type {Record<string, string>}
 */
export const ERROR_MESSAGES = {
  nameRequired: 'Veuillez saisir votre nom.',
  emailRequired: 'Veuillez saisir votre adresse email.',
  emailInvalid: 'Veuillez saisir une adresse email valide.',
  messageRequired: 'Veuillez saisir votre message.',
};

// Format email volontairement simple mais robuste :
// une partie locale, un @, un domaine avec au moins un point.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Indique si une chaîne est non vide une fois les espaces retirés.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isNonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Valide le format d'une adresse email.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidEmail(value) {
  return typeof value === 'string' && EMAIL_RE.test(value.trim());
}

/**
 * Valide l'ensemble des champs du formulaire de contact.
 * @param {{ name?: string, email?: string, message?: string }} fields
 * @returns {{ valid: boolean, errors: { name?: string, email?: string, message?: string } }}
 */
export function validateContactForm(fields = {}) {
  const { name = '', email = '', message = '' } = fields;
  /** @type {{ name?: string, email?: string, message?: string }} */
  const errors = {};

  if (!isNonEmpty(name)) {
    errors.name = ERROR_MESSAGES.nameRequired;
  }

  if (!isNonEmpty(email)) {
    errors.email = ERROR_MESSAGES.emailRequired;
  } else if (!isValidEmail(email)) {
    errors.email = ERROR_MESSAGES.emailInvalid;
  }

  if (!isNonEmpty(message)) {
    errors.message = ERROR_MESSAGES.messageRequired;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
