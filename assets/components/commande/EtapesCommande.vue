<script setup>
defineProps({ courante: { type: Number, required: true } })
const etapes = [
  { libelle: 'Panier', to: '/panier' },
  { libelle: 'Coordonnées', to: '/panier/coordonnees' },
  { libelle: 'Paiement', to: '/panier/paiement' },
  { libelle: 'Confirmation', to: null },
]
</script>

<template>
  <ol class="etapes" aria-label="Étapes de la commande">
    <li v-for="(e, i) in etapes" :key="e.libelle" :aria-current="i + 1 === courante ? 'step' : undefined"
        :class="{ 'est-faite': i + 1 < courante || courante === 4 }">
      <RouterLink v-if="e.to && i + 1 < courante && courante < 4" :to="e.to">
        <span aria-hidden="true">✓</span> {{ e.libelle }}<span class="visuellement-cache"> (étape terminée, modifier)</span>
      </RouterLink>
      <template v-else>
        <span aria-hidden="true">{{ i + 1 < courante || courante === 4 && i < 3 ? '✓' : i + 1 }}</span> {{ e.libelle }}
      </template>
    </li>
  </ol>
</template>
