<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import EtapesCommande from '../components/commande/EtapesCommande.vue'
import RecapCommande from '../components/commande/RecapCommande.vue'
import { euros } from '../stores/stockage'
import { historique, libelleMoyen, trouverCommande } from '../stores/panier'
import { telechargerFacture } from '../stores/documents'

const route = useRoute()
const cmd = ref(null)
const charge = ref(false)
watch(() => route.query.commande, async (numero) => {
  if (typeof window === 'undefined') return
  charge.value = false
  const n = String(numero || historique.derniere || '')
  cmd.value = n ? await trouverCommande(n) : null
  charge.value = true
}, { immediate: true })
const articles = computed(() => cmd.value?.lignes.filter((l) => l.type === 'produit') ?? [])
const billets = computed(() => cmd.value?.lignes.filter((l) => l.type === 'billet') ?? [])
</script>

<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><RouterLink to="/">Accueil</RouterLink></li>
            <li><RouterLink to="/panier">Mon panier</RouterLink></li>
            <li aria-current="page">Confirmation</li>
        </ol>
    </nav>
    <p class="sur-titre en-tete-page__etape"><span aria-hidden="true">✦&nbsp; </span>Commande · étape 4 sur 4<span aria-hidden="true"> &nbsp;✦</span></p>
    <h1 id="titre-page">{{ cmd ? 'Merci, c’est confirmé !' : (charge ? 'Commande introuvable' : 'Confirmation de la commande…') }}</h1>
    <p v-if="cmd" class="en-tete-page__intro">Commande n° {{ cmd.numero }}. Un e-mail de confirmation vient de partir à {{ cmd.client.email }}.</p>
    <p v-else-if="charge" class="en-tete-page__intro">Nous ne retrouvons pas cette commande avec cette session. Connectez-vous puis consultez « Mes achats » ou contactez-nous.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

<section v-if="cmd" class="panier commande fluide-natif">
    <EtapesCommande :courante="4" />

    <div class="panier__articles">
        <section class="carte confirmation__accueil" aria-labelledby="merci-titre">
            <img src="/images/mascottes/uranie.webp" alt="" width="120" height="131">
            <div>
                <p class="sur-titre">Paiement accepté</p>
                <h2 id="merci-titre" class="confirmation__titre">Bon voyage sous le dôme, {{ cmd.client.prenom }} !</h2>
                <p>Total payé : {{ euros(cmd.totaux.total) }} · {{ libelleMoyen(cmd.moyen) }}</p>
            </div>
        </section>

        <section v-if="articles.length" class="carte" aria-labelledby="art-titre">
            <p class="sur-titre">Vos articles boutique</p>
            <template v-if="cmd.reception === 'retrait'">
                <h2 id="art-titre" class="commande__titre">Prêts au retrait d’ici 2 h</h2>
                <p class="commande__texte">Présentez ce code à l’accueil du dôme (aux horaires d’ouverture). Vous le retrouvez aussi dans votre e-mail et dans « Mes achats ».</p>
                <p class="confirmation__code"><span class="visuellement-cache">Code de retrait : </span>{{ cmd.codeRetrait }}</p>
            </template>
            <template v-else>
                <h2 id="art-titre" class="commande__titre">Expédition sous 48 h</h2>
                <p class="commande__texte">Livraison à {{ cmd.client.adresse }}, {{ cmd.client.codePostal }} {{ cmd.client.ville }}. Le numéro de suivi vous sera envoyé par e-mail.</p>
            </template>
            <p class="commande__note">{{ articles.map((a) => a.quantite > 1 ? `${a.nom} ×${a.quantite}` : a.nom).join(' · ') }}</p>
        </section>

        <section v-for="b in billets" :key="b.cle" class="carte" :aria-labelledby="`billet-${b.cle}`">
            <p class="sur-titre">Vos billets</p>
            <h2 :id="`billet-${b.cle}`" class="commande__titre">{{ b.nom }}</h2>
            <p class="commande__texte">{{ b.detail }}. Vos e-billets sont dans votre e-mail : présentez le QR code à l’entrée, 15 minutes avant la séance.</p>
        </section>

        <div class="confirmation__actions">
            <RouterLink class="bouton-dore" to="/mon-compte/achats">Voir mes achats</RouterLink>
            <RouterLink class="bouton-contour" to="/boutique">Retour à la boutique</RouterLink>
            <button class="bouton-contour" type="button" @click="telechargerFacture(cmd)"><span aria-hidden="true">⇩</span> Télécharger la facture</button>
        </div>
    </div>

    <RecapCommande titre="Commande payée" :commande="cmd" />
</section>
</template>
