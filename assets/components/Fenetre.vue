<script setup>
/* Fenêtre modale accessible (élément <dialog> natif : focus piégé, Échap pour fermer, fond inerte).
   variante : « panneau » (sous la navigation, à droite), « centre » (carte centrée), « arche » (carte en arche). */
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  ouvert: { type: Boolean, default: false },
  variante: { type: String, default: 'centre' },
  etiquette: { type: String, default: '' },
  fermable: { type: Boolean, default: true },
})
const emit = defineEmits(['fermer'])
const dialogue = ref(null)
let declencheur = null

watch(() => props.ouvert, async (ouvert) => {
  await nextTick()
  const d = dialogue.value
  if (!d) return
  if (ouvert && !d.open) {
    declencheur = document.activeElement
    d.showModal()
    document.documentElement.classList.add('fenetre-ouverte')
  } else if (ouvert && d.open && terminerFermeture) {
    terminerFermeture() // rouverte pendant l'animation de sortie
  } else if (!ouvert && d.open) {
    fermerAnime(d)
  }
}, { immediate: true })

/* Sortie animée : une copie figée de la carte disparaît en fondu (le contenu réel peut déjà
   avoir changé, ex. produit remis à null), puis le <dialog> est vraiment fermé. */
const DUREE_SORTIE = 220
let terminerFermeture = null
function fermerAnime(d) {
  if (terminerFermeture) return
  const reduit = document.documentElement.classList.contains('animations-reduites') || matchMedia('(prefers-reduced-motion: reduce)').matches
  const carte = d.querySelector('.fenetre__carte')
  if (reduit || !carte) { d.close(); return }
  const fantome = carte.cloneNode(true)
  fantome.classList.add('fenetre__carte--fantome')
  fantome.setAttribute('aria-hidden', 'true')
  fantome.inert = true
  carte.style.display = 'none'
  d.append(fantome)
  d.classList.add('est-fermeture')
  const minuteur = setTimeout(() => terminerFermeture?.(), DUREE_SORTIE)
  terminerFermeture = () => {
    clearTimeout(minuteur)
    terminerFermeture = null
    fantome.remove()
    carte.style.display = ''
    d.classList.remove('est-fermeture')
    if (!props.ouvert && d.open) d.close()
  }
}

function surFermeture() {
  document.documentElement.classList.remove('fenetre-ouverte')
  if (props.ouvert) emit('fermer')
  if (declencheur instanceof HTMLElement && document.contains(declencheur)) declencheur.focus({ preventScroll: true })
}
/* Échap : on empêche la fermeture brutale du navigateur pour passer par l'animation */
function surAnnulation(e) {
  e.preventDefault()
  if (props.fermable && !terminerFermeture) emit('fermer')
}
/* Clic sur le fond (hors de la carte) : fermeture */
function surClic(e) {
  if (props.fermable && !terminerFermeture && e.target === dialogue.value) emit('fermer')
}
onBeforeUnmount(() => {
  terminerFermeture?.()
  if (dialogue.value?.open) dialogue.value.close()
  document.documentElement.classList.remove('fenetre-ouverte')
})
</script>

<template>
  <dialog ref="dialogue" class="fenetre" :class="`fenetre--${variante}`" :aria-label="etiquette || undefined"
          @close="surFermeture" @cancel="surAnnulation" @click="surClic">
    <div class="fenetre__carte">
      <button v-if="fermable" class="fenetre__fermer" type="button" @click="emit('fermer')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        <span class="visuellement-cache">Fermer</span>
      </button>
      <slot />
    </div>
  </dialog>
</template>
