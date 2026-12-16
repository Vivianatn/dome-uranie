<script setup>
import { locale } from '../composables/useLangue'
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import MenuClient from '../components/compte/MenuClient.vue'
import InviteConnexion from '../components/compte/InviteConnexion.vue'
import { session, utilisateur } from '../stores/compte.js'
import { historique, chargerCommandes, ajouterProduit, ui } from '../stores/panier.js'
import { euros } from '../stores/stockage.js'
import { telechargerFacture } from '../stores/documents.js'

const router = useRouter()
const STATUTS = {
  preparation: ['En préparation', 'statut--preparation'],
  retrait: ['Prête au retrait', 'statut--retrait'],
  livree: ['Livrée', 'statut--livree'],
  payee: ['Payée', 'statut--livree'],
  rembourse: ['Remboursée', 'statut--rembourse'],
}
const FILTRES = [['toutes', 'Toutes'], ['cours', 'En cours'], ['retrait', 'Prêtes au retrait'], ['livree', 'Livrées'], ['rembourse', 'Remboursées']]
const filtre = ref('toutes')

/* Statut simulé : une commande en retrait est prête au bout d’une minute, une livraison est livrée au bout de 3 jours */
function statut(c) {
  if (c.statut === 'rembourse') return 'rembourse'
  if (!c.reception) return 'payee'
  const age = Date.now() - new Date(c.date).getTime()
  if (c.reception === 'retrait') return age > 60e3 ? 'retrait' : 'preparation'
  return age > 3 * 864e5 ? 'livree' : 'preparation'
}
watch(() => utilisateur.value?.email, (e) => { if (e) void chargerCommandes() }, { immediate: true })
const mesCommandes = computed(() => historique.commandes.map((c) => ({ ...c, etat: statut(c) })))
const affichees = computed(() => mesCommandes.value.filter((c) => filtre.value === 'toutes'
  || (filtre.value === 'cours' ? ['preparation', 'payee'].includes(c.etat) : c.etat === filtre.value)))
const dateCourte = (d) => new Date(d).toLocaleDateString(locale.value, { day: 'numeric', month: 'short', year: 'numeric' })
function piedTexte(c) {
  if (!c.reception) return 'E-billets envoyés par e-mail'
  if (c.reception === 'retrait') return c.etat === 'retrait' ? `Retrait à l’accueil · code de retrait : ${c.codeRetrait}` : 'Retrait à l’accueil · préparation en cours'
  return c.etat === 'livree' ? 'Livrée · Colissimo' : 'Expédition sous 48 h · Colissimo'
}
function racheter(c) {
  const produits = c.lignes.filter((l) => l.type === 'produit')
  produits.forEach((l) => ajouterProduit(l.id, { variante: l.variante, quantite: l.quantite, prix: l.prix, detail: l.detail, cadre: l.cadre, ouvrir: false }))
  if (produits.length) ui.miniPanier = true
  else router.push('/billetterie')
}
</script>

<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><a href="/">Accueil</a></li>
                            <li><a href="/mon-compte">Mon compte</a></li>
                        <li aria-current="page">Mes achats</li>
        </ol>
    </nav>
    <h1 id="titre-page">Mes achats</h1>
    <p class="en-tete-page__intro">Retrouvez vos commandes de la boutique, suivez leur préparation et téléchargez vos factures.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

        <section class="espace-client">
        <MenuClient actif="achats" />

        <div class="espace-client__contenu">
            <h2 class="visuellement-cache">Historique des commandes</h2>
            <InviteConnexion v-if="session.pret && !utilisateur" />
            <template v-else-if="utilisateur">
            <div class="filtres" role="group" aria-label="Filtrer les commandes">
                <button v-for="[v, l] in FILTRES" :key="v" type="button" :aria-pressed="filtre === v" @click="filtre = v">{{ l }}</button>
            </div>

            <article v-for="c in affichees" :key="c.numero" class="commande carte">
                <header class="commande__en-tete">
                    <div>
                        <h3>N° {{ c.numero }}</h3>
                        <p>Passée le {{ dateCourte(c.date) }}</p>
                    </div>
                    <p class="statut" :class="STATUTS[c.etat][1]">{{ STATUTS[c.etat][0] }}</p>
                </header>
                <ul class="commande__articles">
                    <li v-for="l in c.lignes" :key="l.cle">
                        <span class="commande__vignette" aria-hidden="true"></span>
                        <div>
                            <strong>{{ l.nom }}</strong>
                            <span class="meta">{{ l.detail }}{{ l.type === 'produit' ? ` · ×${l.quantite}` : '' }}</span>
                        </div>
                        <span class="prix">{{ euros(l.prix * l.quantite) }}</span>
                    </li>
                </ul>
                <footer class="commande__pied">
                    <div>
                        <strong>Total {{ euros(c.totaux.total) }}</strong>
                        <p>{{ piedTexte(c) }}</p>
                    </div>
                    <div class="commande__actions">
                        <button class="bouton-contour" type="button" @click="telechargerFacture(c)">Télécharger la facture<span class="visuellement-cache"> de la commande {{ c.numero }}</span></button>
                        <button class="bouton-contour" type="button" @click="racheter(c)">Racheter<span class="visuellement-cache"> la commande {{ c.numero }}</span></button>
                    </div>
                </footer>
            </article>

            <p v-if="!mesCommandes.length" class="carte carte__texte">Aucune commande pour l’instant. <RouterLink to="/boutique">Découvrir la boutique →</RouterLink></p>
            <p v-else-if="!affichees.length" class="carte__texte">Aucune commande dans cette catégorie.</p>

            <p class="note">
                Un problème avec une commande ? Vous avez 30 jours pour changer d’avis : contactez-nous depuis la page <RouterLink to="/contact">Contact</RouterLink>.
            </p>
            </template>
        </div>
    </section>
</template>
