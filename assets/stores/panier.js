/* Panier (localStorage, comme sur tout site marchand), commandes enregistrées en base via l'API. */
import { computed, reactive } from 'vue'
import { persistant } from './stockage'
import { api } from './api'
import { prixVariante, produit } from './catalogue'

export const FRAIS_LIVRAISON = 4.9
const CODES_PROMO = { URANIE10: { taux: 0.1, libelle: 'Code URANIE10 · −10 %' }, ETOILES5: { montant: 5, libelle: 'Code ETOILES5 · −5 €' } }

export const panier = persistant('uranie-panier', {
  lignes: [],
  promo: '',
  reception: 'retrait',
  coordonnees: { prenom: '', nom: '', email: '', telephone: '', adresse: '', codePostal: '', ville: '' },
  moyen: 'carte',
})
/* Commandes du compte connecté (ou passées en invité dans cette session), lues sur le serveur */
export const historique = reactive({ commandes: [], derniere: null, pret: false })
export async function chargerCommandes() {
  const r = await api('/commandes')
  historique.commandes = r.commandes ?? []
  historique.pret = true
}

/* Ouverture des panneaux globaux (mini-panier, choix d'article…) */
export const ui = reactive({ miniPanier: false, article: null, annonce: '' })

export function annoncer(message) {
  ui.annonce = ''
  setTimeout(() => { ui.annonce = message }, 30)
}

/* ---------- Lignes ---------- */
export function ajouterProduit(id, { variante = null, quantite = 1, ouvrir = true, detail = null, prix = null, cadre = false } = {}) {
  const p = produit(id)
  if (!p || p.epuise) return
  const choix = variante ?? p.variantes?.options[0].libelle ?? null
  const texte = detail ?? choix ?? ''
  const cle = `${id}|${texte}|${prix ?? ''}`
  const ligne = panier.lignes.find((l) => l.cle === cle)
  if (ligne) ligne.quantite = Math.min(99, ligne.quantite + quantite)
  else panier.lignes.push({ cle, type: 'produit', id, nom: p.nom, detail: texte, variante: choix, cadre, prix: prix ?? prixVariante(p, choix), quantite })
  annoncer(`${p.nom} ajouté au panier.`)
  if (ouvrir) ui.miniPanier = true
}

/* Réservation : places = [{ libelle, quantite, prix }] */
let numeroBillet = 0
export function ajouterBillets({ seance, nom, date, horaire, places, ouvrir = true }) {
  const places2 = places.filter((p) => p.quantite > 0)
  if (!places2.length) return false
  const total = places2.reduce((s, p) => s + p.quantite * p.prix, 0)
  const nb = places2.reduce((s, p) => s + p.quantite, 0)
  const detail = [date, horaire, places2.map((p) => `${p.quantite} ${p.libelle.toLowerCase()}`).join(', ')].filter(Boolean).join(' · ')
  panier.lignes.push({ cle: `billet-${Date.now()}-${numeroBillet++}`, type: 'billet', seance, nom, date, horaire, detail, places: places2, nbPlaces: nb, prix: total, quantite: 1 })
  annoncer(`${nb} place${nb > 1 ? 's' : ''} pour « ${nom} » ajoutée${nb > 1 ? 's' : ''} au panier.`)
  if (ouvrir) ui.miniPanier = true
  return true
}

export function changerQuantite(cle, quantite) {
  const ligne = panier.lignes.find((l) => l.cle === cle)
  if (!ligne) return
  const q = Math.max(0, Math.min(99, Math.round(Number(quantite) || 0)))
  if (q === 0) retirer(cle)
  else ligne.quantite = q
}
export function retirer(cle) {
  const i = panier.lignes.findIndex((l) => l.cle === cle)
  if (i >= 0) {
    const [l] = panier.lignes.splice(i, 1)
    annoncer(`${l.nom} retiré du panier.`)
  }
}
export function viderBoutique() { panier.lignes = panier.lignes.filter((l) => l.type !== 'produit') }
export function vider() { panier.lignes = []; panier.promo = '' }

export function appliquerCode(code) {
  const c = String(code || '').trim().toUpperCase()
  if (!CODES_PROMO[c]) return false
  panier.promo = c
  return true
}

/* ---------- Totaux ---------- */
export const articles = computed(() => panier.lignes.filter((l) => l.type === 'produit'))
export const billets = computed(() => panier.lignes.filter((l) => l.type === 'billet'))
export const nbArticles = computed(() => articles.value.reduce((s, l) => s + l.quantite, 0))
export const nbPlaces = computed(() => billets.value.reduce((s, l) => s + l.nbPlaces, 0))
export const nbLignes = computed(() => nbArticles.value + billets.value.length)
export const totalArticles = computed(() => articles.value.reduce((s, l) => s + l.prix * l.quantite, 0))
export const totalBillets = computed(() => billets.value.reduce((s, l) => s + l.prix, 0))
export const fraisLivraison = computed(() => (panier.reception === 'livraison' && articles.value.length ? FRAIS_LIVRAISON : 0))
export const remise = computed(() => {
  const c = CODES_PROMO[panier.promo]
  if (!c) return 0
  const base = totalArticles.value + totalBillets.value
  return Math.min(base, c.taux ? Math.round(base * c.taux * 100) / 100 : c.montant)
})
export const libelleRemise = computed(() => CODES_PROMO[panier.promo]?.libelle ?? '')
export const total = computed(() => Math.max(0, totalArticles.value + totalBillets.value + fraisLivraison.value - remise.value))

/* ---------- Commande ---------- */
export const coordonneesCompletes = computed(() => {
  const c = panier.coordonnees
  const base = c.prenom.trim() && c.nom.trim() && /^\S+@\S+\.\S+$/.test(c.email.trim())
  if (!base) return false
  if (panier.reception === 'livraison' && articles.value.length) return !!(c.adresse.trim() && /^\d{5}$/.test(c.codePostal.trim()) && c.ville.trim())
  return true
})

const LIBELLES_MOYENS = { carte: 'carte bancaire', 'pass-culture': 'Pass Culture', 'carte-cadeau': 'carte cadeau Uranie' }
export const libelleMoyen = (m) => LIBELLES_MOYENS[m] ?? m

/* Le serveur recalcule tous les prix et enregistre la commande ; le panier n'est vidé qu'en cas de succès */
export async function passerCommande() {
  const r = await api('/commandes', { methode: 'POST', corps: {
    lignes: panier.lignes, promo: panier.promo, reception: panier.reception, coordonnees: panier.coordonnees, moyen: panier.moyen,
  } })
  if (r.erreur) return r
  historique.commandes.unshift(r.commande)
  historique.derniere = r.commande.numero
  vider()
  return r.commande
}

export async function trouverCommande(numero) {
  const deja = historique.commandes.find((c) => c.numero === numero)
  if (deja) return deja
  const r = await api(`/commandes/${encodeURIComponent(numero)}`)
  return r.commande ?? null
}
