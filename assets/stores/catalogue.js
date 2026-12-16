/* Catalogue de la boutique : les prix font foi côté serveur (table produit). */
import { persistant } from './stockage'
import catalogueJson from '../data/catalogue.json'

export const RAYONS = [
  { id: 'peluches', libelle: 'Peluches' },
  { id: 'maquettes', libelle: 'Maquettes & déco' },
  { id: 'papeterie', libelle: 'Papeterie' },
  { id: 'jeux', libelle: 'Jeux & puzzles' },
  { id: 'affiches', libelle: 'Affiches d’artistes' },
  { id: 'experiences', libelle: 'Expériences' },
]
export const libelleRayon = (id) => RAYONS.find((r) => r.id === id)?.libelle ?? ''

/* Source unique, partagée avec le serveur (commande app:catalogue:importer) */
export const PRODUITS = catalogueJson
export const CATALOGUE = PRODUITS.filter((p) => !p.horsCatalogue)

/* Listes d'envies et alertes « me prévenir » */
export const envies = persistant('uranie-envies', { produits: [], alertes: [] })
export function basculerEnvie(id) {
  const i = envies.produits.indexOf(id)
  if (i >= 0) envies.produits.splice(i, 1)
  else envies.produits.push(id)
  return i < 0
}
export function demanderAlerte(cle) {
  if (!envies.alertes.includes(cle)) envies.alertes.push(cle)
}

export const produit = (id) => PRODUITS.find((p) => p.id === id)
export const prixVariante = (p, variante) => p?.variantes?.options.find((o) => o.libelle === variante)?.prix ?? p?.prix ?? 0
