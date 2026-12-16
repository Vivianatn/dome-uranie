/* Compte client : session côté serveur (cookie de session Symfony), données en base MySQL. */
import { computed, reactive } from 'vue'
import { api } from './api'

export const session = reactive({ utilisateur: null, pret: false })

export async function restaurerSession() {
  if (typeof window === 'undefined') return
  const r = await api('/session')
  session.utilisateur = r.utilisateur ?? null
  session.pret = true
}

/* Identifiants de l'équipe, pré-remplis par le lien « connexion administrateur » (démonstration) */
export const ADMIN_DEMO = { email: 'equipe@dome-uranie.fr', motDePasse: 'Uranie-Equipe-2026' }

export const utilisateur = computed(() => session.utilisateur)
export const estConnecte = computed(() => !!session.utilisateur)
export const estAdmin = computed(() => session.utilisateur?.role === 'admin')
export const initiales = computed(() => {
  const u = session.utilisateur
  return u ? `${u.prenom[0] ?? ''}${u.nom[0] ?? ''}`.toUpperCase() : ''
})

export function robustesse(mdp) {
  let score = 0
  if (mdp.length >= 12) score++
  if (/[A-Z]/.test(mdp) && /[a-z]/.test(mdp)) score++
  if (/\d/.test(mdp)) score++
  if (/[^A-Za-z0-9]/.test(mdp)) score++
  return score // 0 à 4
}
export const LIBELLES_ROBUSTESSE = ['Trop court', 'Faible', 'Moyen', 'Bon mot de passe', 'Excellent mot de passe']

function garder(r) {
  if (r.utilisateur !== undefined) session.utilisateur = r.utilisateur
  return r.erreur ? { erreur: r.erreur } : { ok: true }
}

export async function inscrire({ prenom, nom, email, motDePasse, preferences = {} }) {
  if (robustesse(motDePasse) < 4) return { erreur: 'Le mot de passe doit faire 12 caractères minimum, avec une majuscule, un chiffre et un symbole.' }
  return garder(await api('/inscription', { methode: 'POST', corps: { prenom, nom, email, motDePasse, preferences } }))
}

export async function connecter({ email, motDePasse, souvenir = false, admin = false }) {
  return garder(await api('/connexion', { methode: 'POST', corps: { email, motDePasse, souvenir, admin } }))
}

export async function deconnecter() {
  await api('/deconnexion', { methode: 'POST' })
  session.utilisateur = null
}

/* champs : { prenom, nom, telephone, adresse } et/ou { preferences } et/ou { enfants } */
export async function modifierCompte(champs) {
  return garder(await api('/compte', { methode: 'PATCH', corps: champs }))
}

export async function changerMotDePasse(ancien, nouveau) {
  return garder(await api('/compte/mot-de-passe', { methode: 'POST', corps: { ancien, nouveau } }))
}

export async function supprimerCompte() {
  const r = await api('/compte', { methode: 'DELETE' })
  if (!r.erreur) session.utilisateur = null
  return r
}
