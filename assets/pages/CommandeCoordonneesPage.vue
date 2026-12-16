<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import EtapesCommande from '../components/commande/EtapesCommande.vue'
import RecapCommande from '../components/commande/RecapCommande.vue'
import { stockagePret } from '../stores/stockage'
import { articles, billets, coordonneesCompletes, panier } from '../stores/panier'
import { estConnecte, utilisateur } from '../stores/compte'

const router = useRouter()
const c = panier.coordonnees
const tente = ref(false)

/* Préremplissage depuis le compte connecté */
function preremplir() {
  const u = utilisateur.value
  if (!u) return
  if (!c.prenom) c.prenom = u.prenom
  if (!c.nom) c.nom = u.nom
  if (!c.email) c.email = u.email
  if (!c.telephone) c.telephone = u.telephone ?? ''
  if (!c.adresse && u.adresse) c.adresse = u.adresse
}
watch([utilisateur, stockagePret], preremplir, { immediate: true })
watch([stockagePret, () => panier.lignes.length], ([pret, n]) => { if (pret && !n) router.replace('/panier') }, { immediate: true })

const erreurs = computed(() => ({
  prenom: !c.prenom.trim() && 'Indiquez votre prénom.',
  nom: !c.nom.trim() && 'Indiquez votre nom.',
  email: !/^\S+@\S+\.\S+$/.test(c.email.trim()) && 'Indiquez une adresse e-mail valide (ex. : camille.martin@exemple.fr).',
  adresse: panier.reception === 'livraison' && articles.value.length && !c.adresse.trim() && 'Indiquez votre adresse.',
  codePostal: panier.reception === 'livraison' && articles.value.length && !/^\d{5}$/.test(c.codePostal.trim()) && 'Code postal à 5 chiffres.',
  ville: panier.reception === 'livraison' && articles.value.length && !c.ville.trim() && 'Indiquez votre ville.',
}))
const erreur = (k) => tente.value && erreurs.value[k]

function continuer() {
  tente.value = true
  if (!coordonneesCompletes.value) {
    const premier = Object.keys(erreurs.value).find((k) => erreurs.value[k])
    document.getElementById(`coord-${premier}`)?.focus()
    return
  }
  router.push('/panier/paiement')
}
</script>

<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><RouterLink to="/">Accueil</RouterLink></li>
            <li><RouterLink to="/panier">Mon panier</RouterLink></li>
            <li aria-current="page">Coordonnées</li>
        </ol>
    </nav>
    <p class="sur-titre en-tete-page__etape"><span aria-hidden="true">✦&nbsp; </span>Commande · étape 2 sur 4<span aria-hidden="true"> &nbsp;✦</span></p>
    <h1 id="titre-page">Vos coordonnées</h1>
    <p class="en-tete-page__intro">Pour vous envoyer la confirmation, vos e-billets et le code de retrait.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

<section class="panier commande fluide-natif">
    <EtapesCommande :courante="2" />

    <form id="form-coordonnees" class="panier__articles" novalidate @submit.prevent="continuer">
        <section class="carte" aria-labelledby="coord-titre">
            <p class="sur-titre">Vos coordonnées</p>
            <h2 id="coord-titre" class="commande__titre">Qui récupère la commande ?</h2>
            <p v-if="!estConnecte" class="commande__aide">Déjà client ? <RouterLink to="/connexion?retour=/panier/coordonnees">Se connecter pour préremplir <span aria-hidden="true">→</span></RouterLink></p>
            <div class="commande__grille">
                <div class="champ" :class="{ 'est-invalide': erreur('prenom') }">
                    <label for="coord-prenom">Prénom <span aria-hidden="true">*</span></label>
                    <input id="coord-prenom" v-model="c.prenom" type="text" autocomplete="given-name" placeholder="Camille" required :aria-invalid="!!erreur('prenom')" aria-describedby="coord-prenom-err">
                    <p id="coord-prenom-err" class="champ__erreur">{{ erreur('prenom') || '' }}</p>
                </div>
                <div class="champ" :class="{ 'est-invalide': erreur('nom') }">
                    <label for="coord-nom">Nom <span aria-hidden="true">*</span></label>
                    <input id="coord-nom" v-model="c.nom" type="text" autocomplete="family-name" placeholder="Martin" required :aria-invalid="!!erreur('nom')" aria-describedby="coord-nom-err">
                    <p id="coord-nom-err" class="champ__erreur">{{ erreur('nom') || '' }}</p>
                </div>
                <div class="champ" :class="{ 'est-invalide': erreur('email') }">
                    <label for="coord-email">Adresse e-mail <span aria-hidden="true">*</span></label>
                    <input id="coord-email" v-model="c.email" type="email" autocomplete="email" placeholder="camille.martin@exemple.fr" required :aria-invalid="!!erreur('email')" aria-describedby="coord-email-err">
                    <p id="coord-email-err" class="champ__erreur">{{ erreur('email') || '' }}</p>
                </div>
                <div class="champ">
                    <label for="coord-telephone">Téléphone (pour le retrait)</label>
                    <input id="coord-telephone" v-model="c.telephone" type="tel" autocomplete="tel" placeholder="06 00 00 00 00">
                </div>
            </div>
            <p class="commande__note">Votre e-mail sert uniquement à vous envoyer la confirmation, les e-billets et le code de retrait.</p>
        </section>

        <section v-if="articles.length" class="carte" aria-labelledby="reception-titre">
            <p class="sur-titre">Réception</p>
            <h2 id="reception-titre" class="commande__titre">Comment recevoir vos articles ?</h2>
            <fieldset class="choix-cartes">
                <legend class="visuellement-cache">Mode de réception</legend>
                <label :class="{ 'est-choisi': panier.reception === 'retrait' }">
                    <input v-model="panier.reception" type="radio" name="reception" value="retrait">
                    <span class="choix-cartes__titre">Retrait à l’accueil du dôme</span>
                    <span class="choix-cartes__texte">Gratuit · prêt sous 2 h · code de retrait envoyé par e-mail</span>
                </label>
                <label :class="{ 'est-choisi': panier.reception === 'livraison' }">
                    <input v-model="panier.reception" type="radio" name="reception" value="livraison">
                    <span class="choix-cartes__titre">Livraison à domicile</span>
                    <span class="choix-cartes__texte">4,90 € · Colissimo sous 3 à 5 jours ouvrés</span>
                </label>
            </fieldset>
            <div v-if="panier.reception === 'livraison'" class="commande__grille commande__grille--adresse">
                <div class="champ champ--large" :class="{ 'est-invalide': erreur('adresse') }">
                    <label for="coord-adresse">Adresse <span aria-hidden="true">*</span></label>
                    <input id="coord-adresse" v-model="c.adresse" type="text" autocomplete="street-address" placeholder="12 rue des Étoiles" :aria-invalid="!!erreur('adresse')" aria-describedby="coord-adresse-err">
                    <p id="coord-adresse-err" class="champ__erreur">{{ erreur('adresse') || '' }}</p>
                </div>
                <div class="champ" :class="{ 'est-invalide': erreur('codePostal') }">
                    <label for="coord-codePostal">Code postal <span aria-hidden="true">*</span></label>
                    <input id="coord-codePostal" v-model="c.codePostal" type="text" inputmode="numeric" autocomplete="postal-code" placeholder="73400" :aria-invalid="!!erreur('codePostal')" aria-describedby="coord-cp-err">
                    <p id="coord-cp-err" class="champ__erreur">{{ erreur('codePostal') || '' }}</p>
                </div>
                <div class="champ" :class="{ 'est-invalide': erreur('ville') }">
                    <label for="coord-ville">Ville <span aria-hidden="true">*</span></label>
                    <input id="coord-ville" v-model="c.ville" type="text" autocomplete="address-level2" placeholder="Ugine" :aria-invalid="!!erreur('ville')" aria-describedby="coord-ville-err">
                    <p id="coord-ville-err" class="champ__erreur">{{ erreur('ville') || '' }}</p>
                </div>
            </div>
        </section>

        <section v-if="billets.length" class="carte" aria-labelledby="billets-titre">
            <p class="sur-titre">Vos billets</p>
            <h2 id="billets-titre" class="commande__titre">Rien à imprimer</h2>
            <p class="commande__texte">
                Vos billets pour <template v-for="(b, i) in billets" :key="b.cle">{{ i ? ', ' : '' }}« {{ b.nom }} » ({{ [b.date, b.horaire].filter(Boolean).join(' · ') }})</template>
                arriveront par e-mail et resteront dans « Mes achats ». Présentez le QR code à l’entrée.
            </p>
        </section>
    </form>

    <RecapCommande>
        <button class="bouton-dore" type="submit" form="form-coordonnees">Continuer vers le paiement <span aria-hidden="true">→</span></button>
        <RouterLink class="bouton-contour" to="/panier"><span aria-hidden="true">←</span> Retour au panier</RouterLink>
    </RecapCommande>
</section>
</template>
