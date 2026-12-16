<script setup>
import { useRouter } from 'vue-router'
import Fenetre from './Fenetre.vue'
import { euros, eurosCourt } from '../stores/stockage'
import { nbLignes, panier, retirer, total, ui } from '../stores/panier'

const router = useRouter()
function aller(chemin) {
  ui.miniPanier = false
  router.push(chemin)
}
</script>

<template>
  <Fenetre :ouvert="ui.miniPanier" variante="panneau" etiquette="Ton panier" @fermer="ui.miniPanier = false">
    <p class="fenetre__sur">Ton panier · {{ nbLignes }}</p>
    <template v-if="panier.lignes.length">
      <ul class="mini-panier__lignes">
        <li v-for="l in panier.lignes" :key="l.cle" class="mini-panier__ligne">
          <span class="mini-panier__vignette" aria-hidden="true">{{ l.type === 'billet' ? '☾' : '' }}</span>
          <div>
            <p class="mini-panier__nom">{{ l.nom }}</p>
            <p class="mini-panier__detail">{{ l.detail }}<template v-if="l.type === 'produit' && l.quantite > 1"> · ×{{ l.quantite }}</template></p>
            <button class="mini-panier__retirer" type="button" @click="retirer(l.cle)">Retirer<span class="visuellement-cache"> {{ l.nom }}</span></button>
          </div>
          <p class="mini-panier__prix">{{ eurosCourt(l.prix * l.quantite) }}</p>
        </li>
      </ul>
      <p class="fenetre__total"><span>Total</span> <strong>{{ eurosCourt(total) }}</strong><span class="visuellement-cache"> ({{ euros(total) }})</span></p>
      <button class="bouton-dore fenetre__action" type="button" @click="aller('/panier')">Payer ma commande&nbsp; <span aria-hidden="true">→</span></button>
      <button class="fenetre__lien" type="button" @click="ui.miniPanier = false">Continuer mes achats</button>
    </template>
    <template v-else>
      <p class="fenetre__vide">Ton panier est vide pour l’instant.</p>
      <button class="bouton-dore fenetre__action" type="button" @click="aller('/billetterie')">Réserver une séance</button>
      <button class="fenetre__lien" type="button" @click="aller('/boutique')">Voir la boutique</button>
    </template>
  </Fenetre>
</template>
