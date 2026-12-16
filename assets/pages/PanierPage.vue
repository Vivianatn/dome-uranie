<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import EtapesCommande from '../components/commande/EtapesCommande.vue'
import RecapCommande from '../components/commande/RecapCommande.vue'
import { euros, stockagePret } from '../stores/stockage'
import {
  appliquerCode, articles, billets, changerQuantite, nbArticles, panier, retirer, ui, viderBoutique,
} from '../stores/panier'

const router = useRouter()
const code = ref('')
const messageCode = ref('')
function soumettreCode() {
  if (appliquerCode(code.value)) { messageCode.value = 'Code appliqué.'; code.value = '' }
  else messageCode.value = 'Ce code n’est pas valide.'
}
function modifierArticle(l) { ui.article = { id: l.id, variante: l.variante, quantite: l.quantite, remplace: l.cle } }
</script>

<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><RouterLink to="/">Accueil</RouterLink></li>
            <li aria-current="page">Mon panier</li>
        </ol>
    </nav>
    <h1 id="titre-page">Mon panier</h1>
    <p class="en-tete-page__intro">Vérifiez vos articles et vos billets avant de passer au paiement.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

<section class="panier fluide-natif" :aria-busy="!stockagePret">
    <EtapesCommande :courante="1" />

    <div v-if="stockagePret && !panier.lignes.length" class="carte panier__vide">
        <p class="sur-titre">Panier vide</p>
        <h2>Votre panier attend ses premières étoiles</h2>
        <p>Réservez une séance sous le dôme ou choisissez un souvenir à la boutique.</p>
        <div class="panier__vide-actions">
            <RouterLink class="bouton-dore" to="/billetterie">Réserver une séance</RouterLink>
            <RouterLink class="bouton-contour" to="/boutique">Voir la boutique</RouterLink>
        </div>
    </div>

    <div v-else class="panier__articles">
        <section v-if="articles.length" class="carte" aria-labelledby="panier-boutique">
            <header>
                <h2 id="panier-boutique" class="sur-titre">Boutique · {{ nbArticles }} article{{ nbArticles > 1 ? 's' : '' }}</h2>
                <button type="button" @click="viderBoutique">Vider la boutique</button>
            </header>
            <ul>
                <li v-for="l in articles" :key="l.cle" class="ligne-panier">
                    <span class="ligne-panier__vignette" aria-hidden="true"></span>
                    <div class="ligne-panier__infos">
                        <h3>{{ l.nom }}</h3>
                        <p v-if="l.detail">{{ l.detail }}</p>
                        <div class="ligne-panier__liens">
                            <button v-if="l.variante" type="button" @click="modifierArticle(l)">Modifier<span class="visuellement-cache"> {{ l.nom }}</span></button>
                            <button type="button" @click="retirer(l.cle)">Retirer<span class="visuellement-cache"> {{ l.nom }}</span></button>
                        </div>
                    </div>
                    <div class="quantite" role="group" :aria-label="`Quantité de ${l.nom}`">
                        <button type="button" @click="changerQuantite(l.cle, l.quantite - 1)"><span aria-hidden="true">−</span><span class="visuellement-cache">Diminuer</span></button>
                        <input type="text" inputmode="numeric" :value="l.quantite" aria-label="Quantité" @change="changerQuantite(l.cle, $event.target.value)">
                        <button type="button" @click="changerQuantite(l.cle, l.quantite + 1)"><span aria-hidden="true">+</span><span class="visuellement-cache">Augmenter</span></button>
                    </div>
                    <p class="prix">{{ euros(l.prix * l.quantite) }}</p>
                </li>
            </ul>
        </section>

        <section v-if="billets.length" class="carte" aria-labelledby="panier-billets">
            <header>
                <h2 id="panier-billets" class="sur-titre">Billetterie · {{ billets.length }} séance{{ billets.length > 1 ? 's' : '' }}</h2>
            </header>
            <ul>
                <li v-for="l in billets" :key="l.cle" class="ligne-panier">
                    <span class="ligne-panier__icone" aria-hidden="true">☾</span>
                    <div class="ligne-panier__infos">
                        <h3>{{ l.nom }}</h3>
                        <p>{{ l.detail }}</p>
                        <div class="ligne-panier__liens">
                            <RouterLink to="/billetterie">Modifier<span class="visuellement-cache"> la réservation « {{ l.nom }} »</span></RouterLink>
                            <button type="button" @click="retirer(l.cle)">Retirer<span class="visuellement-cache"> {{ l.nom }}</span></button>
                        </div>
                    </div>
                    <p class="prix">{{ euros(l.prix) }}</p>
                </li>
            </ul>
        </section>
    </div>

    <RecapCommande v-if="panier.lignes.length">
        <template #avant-total>
            <form class="code-promo" @submit.prevent="soumettreCode">
                <label for="code-promo">Code promo ou carte cadeau</label>
                <div>
                    <input id="code-promo" v-model="code" name="code" type="text" placeholder="URANIE10" autocomplete="off" aria-describedby="code-promo-message">
                    <button class="bouton-contour" type="submit">Appliquer</button>
                </div>
                <p id="code-promo-message" class="code-promo__message" role="status">{{ messageCode }}</p>
            </form>
        </template>
        <button class="bouton-dore" type="button" @click="router.push('/panier/coordonnees')">Valider ma commande <span aria-hidden="true">→</span></button>
        <RouterLink class="bouton-contour" to="/boutique">Continuer mes achats</RouterLink>
    </RecapCommande>
</section>
</template>
