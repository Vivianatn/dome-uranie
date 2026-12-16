<script setup>
/* Jeu 4 · Familles d'étoiles : retourner les cartes puis trouver l'étoile la plus chaude. */
import { ref } from 'vue'
import { son } from './audio'

const emit = defineEmits(['gagne', 'message', 'presque'])
const ETOILES = [
  { id: 'rouge', nom: 'Naine rouge', couleur: '#c0614f', taille: 34, chaleur: 1, texte: 'Petite et rouge : la moins chaude (3 000 °C).' },
  { id: 'jaune', nom: 'Étoile jaune', couleur: '#e8c69b', taille: 52, chaleur: 2, texte: 'Comme notre Soleil (5 500 °C).' },
  { id: 'bleue', nom: 'Géante bleue', couleur: '#6b99bd', taille: 86, chaleur: 4, texte: 'Énorme et bleue : la plus chaude (25 000 °C) !' },
  { id: 'blanche', nom: 'Naine blanche', couleur: '#f8f6ff', taille: 22, chaleur: 3, texte: 'Toute petite mais très chaude (10 000 °C).' },
]
const retournees = ref([])
function retourner(e) {
  if (!retournees.value.includes(e.id)) { retournees.value.push(e.id); son('bon') }
  emit('message', `${e.nom} : ${e.texte}`)
}
function repondre(e) {
  if (e.id === 'bleue') { son('gagne'); emit('gagne') }
  else { son('faux'); emit('presque', 'Regarde la chaleur au dos des cartes : la plus chaude a la barre toute pleine.') }
}
</script>

<template>
  <div class="jeu-cadre jeu-familles">
    <ul class="jeu-familles__cartes">
      <li v-for="e in ETOILES" :key="e.id" :style="{ '--c': e.couleur }">
        <button type="button" class="jeu-familles__carte" :class="{ 'est-retournee': retournees.includes(e.id) }" :aria-pressed="String(retournees.includes(e.id))" @click="retourner(e)">
          <svg class="jeu-familles__etoile" viewBox="-50 -50 100 100" aria-hidden="true" :style="{ width: `${e.taille}px` }">
            <path d="M0 -46 L13 -14 L46 -13 L20 8 L28 42 L0 22 L-28 42 L-20 8 L-46 -13 L-13 -14 Z" />
          </svg>
          <template v-if="retournees.includes(e.id)">
            <span class="jeu-familles__nom">{{ e.nom }}</span>
            <span class="jeu-familles__chaleur" role="img" :aria-label="`Chaleur : ${e.chaleur} sur 4`"><span :style="{ width: `${e.chaleur * 25}%` }"></span></span>
          </template>
          <span v-else class="jeu-familles__touche">Touche-moi !<span class="visuellement-cache"> · étoile {{ ETOILES.indexOf(e) + 1 }}</span></span>
        </button>
      </li>
    </ul>
  </div>
  <div class="jeu-cadre jeu-familles__question">
    <p id="question-chaude">Petite question : quelle étoile est la plus chaude ?</p>
    <div class="jeu-familles__reponses" role="group" aria-labelledby="question-chaude">
      <button v-for="e in ETOILES" :key="e.id" type="button" :style="{ '--c': e.couleur }" @click="repondre(e)">{{ e.nom }}</button>
    </div>
  </div>
</template>
