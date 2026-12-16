<script setup>
/* Jeu 3 · Memory : retrouver les 4 paires. */
import { computed, onMounted, ref } from 'vue'
import { son } from './audio'

const emit = defineEmits(['gagne', 'message'])
const MOTIFS = [
  { id: 'lune', nom: 'la Lune', glyphe: '☾' },
  { id: 'etoile', nom: 'une étoile', glyphe: '★' },
  { id: 'comete', nom: 'une comète', glyphe: '☄' },
  { id: 'saturne', nom: 'Saturne', glyphe: '♄' },
]
function melanger(t) {
  const a = [...t]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
const cartes = ref(MOTIFS.flatMap((m) => [{ ...m, cle: `${m.id}a` }, { ...m, cle: `${m.id}b` }]))
const retournees = ref([])
const trouvees = ref([])
const bloque = ref(false)
const fini = computed(() => trouvees.value.length === MOTIFS.length)
/* Mélange après le montage (le pré-rendu garde un ordre stable) */
onMounted(() => { cartes.value = melanger(cartes.value) })

function retourner(c) {
  if (bloque.value || retournees.value.includes(c) || trouvees.value.includes(c.id)) return
  retournees.value.push(c)
  if (retournees.value.length < 2) return
  const [a, b] = retournees.value
  if (a.id === b.id) {
    son('bon')
    trouvees.value.push(a.id)
    retournees.value = []
    emit('message', fini.value ? 'Toutes les paires sont trouvées !' : `Une paire : ${a.nom} !`)
  } else {
    son('faux')
    bloque.value = true
    emit('message', 'Pas pareilles… Retiens bien où elles sont !')
    setTimeout(() => { retournees.value = []; bloque.value = false }, 1000)
  }
}
const visible = (c) => retournees.value.includes(c) || trouvees.value.includes(c.id)
</script>

<template>
  <div class="jeu-cadre jeu-memory-zone">
    <ul class="jeu-memory" aria-label="Cartes du memory">
      <li v-for="(c, i) in cartes" :key="c.cle">
        <button type="button" class="jeu-memory__carte" :class="{ 'est-visible': visible(c), 'est-trouvee': trouvees.includes(c.id) }"
                :aria-label="visible(c) ? `Carte ${i + 1} : ${c.nom}` : `Carte ${i + 1}, face cachée`" :aria-pressed="String(visible(c))" @click="retourner(c)">
          <span class="jeu-memory__dos" aria-hidden="true">?</span>
          <span class="jeu-memory__face" aria-hidden="true">{{ c.glyphe }}</span>
        </button>
      </li>
    </ul>
  </div>
  <button class="bouton-dore jeu-memory__fini" type="button" :disabled="!fini" @click="emit('gagne')">J’ai trouvé les 4 paires !</button>
</template>
