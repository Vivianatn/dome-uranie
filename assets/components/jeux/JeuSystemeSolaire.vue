<script setup>
/* Jeu 2 · Ranger les planètes autour du Soleil, de la plus proche à la plus lointaine. */
import { computed, ref } from 'vue'
import { son } from './audio'

const emit = defineEmits(['gagne', 'message'])
const PLANETES = [
  { nom: 'Mercure', taille: 14, couleur: '#a7a4a0', indice: 'trouve Mercure, la plus petite, toute près du Soleil !' },
  { nom: 'Vénus', taille: 22, couleur: '#d8b06a', indice: 'trouve Vénus, jaune et très chaude.' },
  { nom: 'Terre', taille: 23, couleur: '#3f7fd6', indice: 'trouve la Terre, notre planète bleue !' },
  { nom: 'Mars', taille: 17, couleur: '#c5553f', indice: 'trouve Mars, la planète rouge.' },
  { nom: 'Jupiter', taille: 46, couleur: '#c9906a', indice: 'trouve Jupiter, la plus grosse de toutes !' },
  { nom: 'Saturne', taille: 40, couleur: '#e8c98a', anneau: true, indice: 'trouve Saturne et ses beaux anneaux.' },
  { nom: 'Uranus', taille: 30, couleur: '#7fd3d6', indice: 'trouve Uranus, bleu-vert et toute penchée.' },
  { nom: 'Neptune', taille: 29, couleur: '#3d5bd1', indice: 'trouve Neptune, bleue et la plus lointaine.' },
]
const melange = ['Jupiter', 'Terre', 'Neptune', 'Mercure', 'Saturne', 'Mars', 'Vénus', 'Uranus'].map((n) => PLANETES.find((p) => p.nom === n))
const placees = ref(0)
const consigne = computed(() => (placees.value < 8 ? `Planète n° ${placees.value + 1} : ${PLANETES[placees.value].indice}` : 'Toutes les planètes sont rangées !'))

function choisir(p) {
  if (PLANETES.indexOf(p) < placees.value) return
  if (p === PLANETES[placees.value]) {
    son('bon')
    placees.value++
    emit('message', placees.value < 8 ? `Oui, c’est ${p.nom} !` : 'Bravo !')
    if (placees.value === 8) setTimeout(() => emit('gagne'), 700)
  } else {
    son('faux')
    emit('message', `Ce n’est pas ${p.nom}. Indice : ${PLANETES[placees.value].indice}`)
  }
}
</script>

<template>
  <div class="jeu-cadre jeu-solaire">
    <div class="jeu-solaire__orbite">
      <span class="jeu-solaire__soleil">Soleil</span>
      <ol class="jeu-solaire__places" aria-label="Places autour du Soleil">
        <li v-for="(p, i) in PLANETES" :key="p.nom" :class="{ 'est-occupee': i < placees }" :style="{ '--d': `${Math.max(p.taille, 22) + 8}px` }">
          <span v-if="i < placees" class="planete-jeu" :style="{ '--t': `${p.taille}px`, '--c': p.couleur }" :class="{ 'a-anneau': p.anneau }"><span class="visuellement-cache">{{ p.nom }}</span></span>
          <span v-else-if="i === placees" aria-hidden="true">?</span>
          <span v-else class="visuellement-cache">Place {{ i + 1 }} vide</span>
        </li>
      </ol>
    </div>
    <p class="jeu-solaire__consigne" aria-live="polite">{{ consigne }}</p>
    <ul class="jeu-solaire__plateau" aria-label="Planètes à ranger">
      <li v-for="p in melange" :key="p.nom">
        <button type="button" :disabled="PLANETES.indexOf(p) < placees" @click="choisir(p)">
          <span class="planete-jeu" :style="{ '--t': `${p.taille}px`, '--c': p.couleur }" :class="{ 'a-anneau': p.anneau }" aria-hidden="true"></span>
          <span>{{ p.nom }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>
