<script setup>
import { computed, ref, watch } from 'vue'
import Fenetre from './Fenetre.vue'
import { euros, eurosCourt } from '../stores/stockage'
import { libelleRayon, prixVariante, produit } from '../stores/catalogue'
import { ajouterProduit, FRAIS_LIVRAISON, panier, retirer, ui } from '../stores/panier'

const p = computed(() => (ui.article ? produit(ui.article.id ?? ui.article) : null))
const variante = ref(null)
const quantite = ref(1)
const vue = ref(0)

watch(p, (x) => {
  variante.value = ui.article?.variante ?? x?.variantes?.options[0].libelle ?? null
  quantite.value = ui.article?.quantite ?? 1
  vue.value = 0
})
const prixUnitaire = computed(() => prixVariante(p.value, variante.value))
const totalChoix = computed(() => prixUnitaire.value * quantite.value + (panier.reception === 'livraison' ? FRAIS_LIVRAISON : 0))

function fermer() { ui.article = null }
function ajouter() {
  if (ui.article?.remplace) retirer(ui.article.remplace)
  ajouterProduit(p.value.id, { variante: variante.value, quantite: quantite.value, ouvrir: false })
  ui.article = null
  ui.miniPanier = true
}
</script>

<template>
  <Fenetre :ouvert="!!p" variante="large" etiquette="Choisir mon article" @fermer="fermer">
    <template v-if="p">
      <img class="fenetre__coin" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
      <img class="fenetre__coin fenetre__coin--droite" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
      <p class="fenetre__sur">Choisir mon article</p>
      <div class="choisir">
        <div class="choisir__images">
          <div class="choisir__image" role="img" :aria-label="`${p.nom}, vue ${vue + 1}`"><span aria-hidden="true">◌ CAPTURE · glisser « {{ p.id }}-{{ vue + 1 }}.jpg »</span></div>
          <div class="choisir__miniatures">
            <button v-for="n in 2" :key="n" type="button" :class="{ 'est-active': vue === n - 1 }" :aria-pressed="String(vue === n - 1)" @click="vue = n - 1">
              <span class="visuellement-cache">Vue {{ n }}</span>
            </button>
          </div>
        </div>
        <div class="choisir__infos">
          <p class="choisir__rayon">{{ libelleRayon(p.rayon) }}</p>
          <h2 class="choisir__nom">{{ p.nom }}</h2>
          <p class="choisir__prix">{{ eurosCourt(prixUnitaire) }}</p>
          <p class="choisir__texte">{{ p.texte }}</p>

          <fieldset v-if="p.variantes" class="choisir__groupe">
            <legend>{{ p.variantes.titre }}</legend>
            <div class="choix-pastilles">
              <label v-for="o in p.variantes.options" :key="o.libelle" :class="{ 'est-choisi': variante === o.libelle }">
                <input v-model="variante" type="radio" name="variante" :value="o.libelle">
                <span aria-hidden="true">{{ variante === o.libelle ? '✓' : '+' }}</span> {{ o.libelle }}
              </label>
            </div>
          </fieldset>

          <div class="choisir__groupe">
            <p class="choisir__legende" id="choisir-quantite">Quantité</p>
            <div class="quantite-pas" role="group" aria-labelledby="choisir-quantite">
              <button type="button" :disabled="quantite <= 1" @click="quantite--"><span aria-hidden="true">–</span><span class="visuellement-cache">Diminuer</span></button>
              <output aria-live="polite">{{ quantite }}</output>
              <button type="button" class="est-plein" :disabled="quantite >= 20" @click="quantite++"><span aria-hidden="true">+</span><span class="visuellement-cache">Augmenter</span></button>
            </div>
          </div>

          <fieldset class="choisir__groupe">
            <legend>Réception</legend>
            <div class="choix-pastilles">
              <label :class="{ 'est-choisi': panier.reception === 'retrait' }">
                <input v-model="panier.reception" type="radio" name="reception" value="retrait">
                <span aria-hidden="true">{{ panier.reception === 'retrait' ? '✓' : '+' }}</span> Retrait à l’accueil · gratuit
              </label>
              <label :class="{ 'est-choisi': panier.reception === 'livraison' }">
                <input v-model="panier.reception" type="radio" name="reception" value="livraison">
                <span aria-hidden="true">{{ panier.reception === 'livraison' ? '✓' : '+' }}</span> Livraison · 4,90 €
              </label>
            </div>
          </fieldset>

          <p class="choisir__total"><span>Total</span> <strong aria-live="polite">{{ euros(totalChoix) }}</strong></p>
          <div class="choisir__actions">
            <button class="bouton-dore" type="button" @click="ajouter">{{ ui.article?.remplace ? 'Mettre à jour' : 'Ajouter au panier' }}</button>
            <button class="bouton-contour" type="button" @click="fermer">Continuer mes achats</button>
          </div>
        </div>
      </div>
    </template>
  </Fenetre>
</template>
