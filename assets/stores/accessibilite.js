/* Réglages d'accessibilité (page /accessibilite) et progression des jeux enfants. */
import { watch } from 'vue'
import { persistant, reinitialiser } from './stockage'
import { animationsReduites, appliquerEchelle } from '../composables/useSite'

export const TAILLES = [
  { valeur: 0.9, libelle: 'A-', nom: 'Texte réduit' },
  { valeur: 1, libelle: 'A', nom: 'Texte normal' },
  { valeur: 1.15, libelle: 'A+', nom: 'Texte agrandi' },
  { valeur: 1.3, libelle: 'A++', nom: 'Texte très agrandi' },
]
const DEFAUT = { taille: 1, contraste: false, police: false, interlignage: false, liens: false }
export const reglages = persistant('uranie-accessibilite', DEFAUT)

export function appliquerReglages() {
  if (typeof document === 'undefined') return
  const racine = document.documentElement
  racine.style.setProperty('--taille', String(reglages.taille))
  racine.classList.toggle('contraste-eleve', reglages.contraste)
  racine.classList.toggle('police-adaptee', reglages.police)
  racine.classList.toggle('interlignage-augmente', !!reglages.interlignage)
  racine.classList.toggle('liens-soulignes', !!reglages.liens)
  appliquerEchelle()
}
export function suivreReglages() {
  watch(() => [reglages.taille, reglages.contraste, reglages.police, reglages.interlignage, reglages.liens], appliquerReglages, { immediate: true })
}
export function reinitialiserReglages() {
  reinitialiser(reglages, DEFAUT)
  animationsReduites.value = false
}

/* Jeux de l'espace enfants : badges gagnés (1 à 4) */
export const jeux = persistant('uranie-jeux', { badges: [] })
export function gagnerBadge(n) {
  if (!jeux.badges.includes(n)) jeux.badges.push(n)
}

export const diplome = persistant('uranie-diplome', { prenom: '' })
