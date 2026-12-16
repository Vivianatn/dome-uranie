/* Client de l'API Symfony (/api). L'en-tête X-Uranie protège contre les requêtes forgées (CSRF). */
export async function api(chemin, { methode = 'GET', corps } = {}) {
  let reponse
  try {
    reponse = await fetch(`/api${chemin}`, {
      method: methode,
      credentials: 'same-origin',
      headers: { Accept: 'application/json', 'X-Uranie': '1', ...(corps !== undefined && { 'Content-Type': 'application/json' }) },
      body: corps !== undefined ? JSON.stringify(corps) : undefined,
    })
  } catch {
    return { erreur: 'Connexion impossible. Vérifiez votre réseau et réessayez.', statut: 0 }
  }
  const donnees = await reponse.json().catch(() => ({}))
  return reponse.ok ? donnees : { erreur: donnees.erreur || 'Une erreur est survenue. Réessayez.', statut: reponse.status }
}
