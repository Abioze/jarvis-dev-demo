// Couche d'envoi du formulaire.
// Pas de backend dans cette démo : on simule un appel réseau asynchrone
// dont l'issue (succès / échec) est déterministe et injectable pour les tests.

/**
 * Envoie le message de contact.
 *
 * @param {{ name: string, email: string, message: string }} payload
 * @param {{ delay?: number, transport?: (p: any) => Promise<{ ok: boolean }> }} [options]
 * @returns {Promise<{ ok: true }>} résout en cas de succès, rejette sinon.
 */
export async function submitContact(payload, options = {}) {
  const { delay = 800, transport } = options;

  // Transport réel injectable (ex. fetch) ; sinon simulation locale.
  if (typeof transport === 'function') {
    const res = await transport(payload);
    if (!res || res.ok !== true) {
      throw new Error('submission_failed');
    }
    return { ok: true };
  }

  await new Promise((resolve) => setTimeout(resolve, delay));

  // Simulation : un email contenant "fail" déclenche un échec serveur,
  // utile pour démontrer l'état d'échec de la maquette.
  if (/fail/i.test(payload.email)) {
    throw new Error('submission_failed');
  }

  return { ok: true };
}
