<script setup>
/* Champ numérique avec boutons − / + au style du site (remplace les flèches natives du navigateur). */
defineOptions({ inheritAttrs: false }) // les attributs (required…) vont sur le champ, pas sur le conteneur
const modele = defineModel({ type: [Number, String], default: '' })
const props = defineProps({
  id: { type: String, required: true },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 999 },
  pas: { type: Number, default: 1 },
  libelle: { type: String, default: 'la valeur' },
})
const valeur = () => (modele.value === '' || modele.value === null ? null : Number(modele.value))
function changer(sens) {
  const v = valeur()
  const depart = v === null || Number.isNaN(v) ? (sens > 0 ? props.min - props.pas : props.min) : v
  modele.value = Math.min(props.max, Math.max(props.min, depart + sens * props.pas))
}
</script>

<template>
  <div class="champ-nombre">
    <input :id="id" v-model.number="modele" type="number" :min="min" :max="max" :step="pas" inputmode="numeric" v-bind="$attrs">
    <div class="champ-nombre__boutons">
      <button type="button" :aria-controls="id" :aria-label="`Augmenter ${libelle}`" :disabled="valeur() !== null && valeur() >= max" @click="changer(1)">
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5v9M1.5 6h9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      </button>
      <button type="button" :aria-controls="id" :aria-label="`Diminuer ${libelle}`" :disabled="valeur() === null || valeur() <= min" @click="changer(-1)">
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 6h9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      </button>
    </div>
  </div>
</template>
