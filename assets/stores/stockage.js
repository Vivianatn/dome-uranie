/* État persistant sans base de données : chaque magasin est un objet réactif
   sauvegardé dans le localStorage du navigateur.
   Compatible avec le pré-rendu : côté serveur et jusqu'au montage, l'état vaut sa valeur par défaut ;
   restaurerStockage() (appelé au montage de l'application) recharge les données enregistrées. */
import { reactive, ref, watch } from 'vue'

const magasins = []
let restaure = false
/* Vrai une fois les données du navigateur rechargées (évite d'afficher « panier vide » un instant) */
export const stockagePret = ref(false)

export function persistant(cle, defaut) {
  const etat = reactive(JSON.parse(JSON.stringify(defaut)))
  magasins.push({ cle, etat, defaut })
  if (restaure) brancher(magasins[magasins.length - 1])
  return etat
}

function brancher({ cle, etat }) {
  try {
    const brut = localStorage.getItem(cle)
    if (brut) Object.assign(etat, JSON.parse(brut))
  } catch { /* données illisibles : on garde la valeur par défaut */ }
  watch(etat, (valeur) => {
    try { localStorage.setItem(cle, JSON.stringify(valeur)) } catch { /* stockage plein ou interdit */ }
  }, { deep: true })
  // Synchronisation entre onglets
  window.addEventListener('storage', (e) => {
    if (e.key !== cle || !e.newValue) return
    try { Object.assign(etat, JSON.parse(e.newValue)) } catch { /* ignoré */ }
  })
}

export function restaurerStockage() {
  if (restaure || typeof window === 'undefined') return
  restaure = true
  magasins.forEach(brancher)
  stockagePret.value = true
}

export function reinitialiser(etat, defaut) {
  for (const k of Object.keys(etat)) delete etat[k]
  Object.assign(etat, JSON.parse(JSON.stringify(defaut)))
}

/* Formats d'affichage */
export const euros = (n) => `${Number(n).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`
export const eurosCourt = (n) => (Number.isInteger(n) ? `${n} €` : euros(n))
export const aleatoire = (alphabet, n) => Array.from({ length: n }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
