<script setup>
/* Récapitulatif (colonne de droite du tunnel de commande).
   Sans « commande », il lit le panier en cours ; avec, il affiche une commande passée. */
import { computed } from 'vue'
import { euros } from '../../stores/stockage'
import {
  fraisLivraison, libelleRemise, nbArticles, nbPlaces, panier, remise, total, totalArticles, totalBillets,
} from '../../stores/panier'

const props = defineProps({
  titre: { type: String, default: 'Votre commande' },
  commande: { type: Object, default: null },
})
const t = computed(() => (props.commande
  ? { ...props.commande.totaux, reception: props.commande.reception, libelleRemise: '' }
  : {
      nbArticles: nbArticles.value, articles: totalArticles.value, nbPlaces: nbPlaces.value, billets: totalBillets.value,
      livraison: fraisLivraison.value, remise: remise.value, total: total.value,
      reception: nbArticles.value ? panier.reception : null, libelleRemise: libelleRemise.value,
    }))
</script>

<template>
  <aside class="carte recapitulatif" aria-labelledby="recap-titre">
    <p class="sur-titre">Récapitulatif</p>
    <h2 id="recap-titre">{{ titre }}</h2>
    <dl>
      <div v-if="t.nbArticles"><dt>Articles ({{ t.nbArticles }})</dt><dd>{{ euros(t.articles) }}</dd></div>
      <div v-if="t.nbPlaces"><dt>Billets ({{ t.nbPlaces }} place{{ t.nbPlaces > 1 ? 's' : '' }})</dt><dd>{{ euros(t.billets) }}</dd></div>
      <div v-if="t.reception === 'retrait'"><dt>Retrait à l’accueil</dt><dd>Gratuit</dd></div>
      <div v-else-if="t.reception === 'livraison'"><dt>Livraison à domicile</dt><dd>{{ euros(t.livraison) }}</dd></div>
      <div v-if="t.remise"><dt>{{ t.libelleRemise || 'Remise' }}</dt><dd>− {{ euros(t.remise) }}</dd></div>
    </dl>
    <slot name="avant-total" />
    <p class="recapitulatif__total"><span>Total TTC</span> <strong>{{ euros(t.total) }}</strong></p>
    <slot />
    <ul class="reassurance">
      <li><span aria-hidden="true">✦</span> Paiement sécurisé : carte, Pass Culture, chèque-cadeau</li>
      <li><span aria-hidden="true">☾</span> Retrait gratuit à l’accueil sous 2 h</li>
      <li><span aria-hidden="true">↺</span> 30 jours pour changer d’avis</li>
    </ul>
  </aside>
</template>
