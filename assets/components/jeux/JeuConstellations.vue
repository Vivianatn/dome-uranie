<script setup>
/* Jeu 1 · Relier les étoiles de la Grande Ourse dans l'ordre des numéros. */
import { computed, ref } from 'vue'
import { son } from './audio'

const emit = defineEmits(['gagne', 'message'])
const etoiles = [
  { x: 62, y: 88 }, { x: 156, y: 76 }, { x: 246, y: 108 }, { x: 312, y: 166 },
  { x: 426, y: 156 }, { x: 458, y: 250 }, { x: 333, y: 260 },
]
const traits = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]
const suivante = ref(0) // indice de l'étoile à toucher
const touche = (i) => {
  if (suivante.value >= etoiles.length) return
  if (i === suivante.value) {
    son('bon')
    suivante.value++
    if (suivante.value === etoiles.length) setTimeout(() => emit('gagne'), 700)
    else emit('message', `Bravo ! Maintenant l’étoile n° ${suivante.value + 1}.`)
  } else if (i > suivante.value) {
    son('faux')
    emit('message', `Presque ! Cherche l’étoile n° ${suivante.value + 1}, celle qui brille.`)
  }
}
const traitsVisibles = computed(() => traits.filter(([a, b]) => Math.max(a, b) < suivante.value || (a === 6 && b === 3 && suivante.value === 7)))
</script>

<template>
  <div class="jeu-cadre jeu-constellations">
    <svg viewBox="0 0 520 330" role="group" aria-label="Ciel avec 7 étoiles numérotées">
      <line v-for="[a, b] in traits" :key="`p${a}${b}`" class="jeu-constellations__guide" :x1="etoiles[a].x" :y1="etoiles[a].y" :x2="etoiles[b].x" :y2="etoiles[b].y" />
      <line v-for="[a, b] in traitsVisibles" :key="`t${a}${b}`" class="jeu-constellations__trait" :x1="etoiles[a].x" :y1="etoiles[a].y" :x2="etoiles[b].x" :y2="etoiles[b].y" />
      <g v-for="(e, i) in etoiles" :key="i" class="jeu-constellations__etoile"
         :class="{ 'est-suivante': i === suivante, 'est-reliee': i < suivante }"
         role="button" tabindex="0" :aria-label="`Étoile ${i + 1}${i < suivante ? ', reliée' : ''}`"
         @click="touche(i)" @keydown.enter.prevent="touche(i)" @keydown.space.prevent="touche(i)">
        <circle v-if="i === suivante" class="jeu-constellations__halo" :cx="e.x" :cy="e.y" r="34" />
        <circle class="jeu-constellations__cible" :cx="e.x" :cy="e.y" r="26" />
        <path class="jeu-constellations__forme" :transform="`translate(${e.x} ${e.y}) scale(${i === suivante ? 1.5 : 1})`"
              d="M0 -12 L3.5 -4 L12 -3.7 L5.5 2 L7.4 10.5 L0 6 L-7.4 10.5 L-5.5 2 L-12 -3.7 L-3.5 -4 Z" />
        <circle class="jeu-constellations__pastille" :cx="e.x + 20" :cy="e.y - 18" r="10" />
        <text :x="e.x + 20" :y="e.y - 14" text-anchor="middle">{{ i + 1 }}</text>
      </g>
    </svg>
  </div>
</template>
