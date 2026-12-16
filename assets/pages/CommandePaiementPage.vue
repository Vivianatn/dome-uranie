<script setup>
/* Paiement simulé : aucune donnée bancaire n'est conservée ni envoyée.
   Les champs sont seulement vérifiés (format, clé de Luhn, date d'expiration) puis effacés. */
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import EtapesCommande from '../components/commande/EtapesCommande.vue'
import RecapCommande from '../components/commande/RecapCommande.vue'
import { euros, stockagePret } from '../stores/stockage'
import { articles, billets, coordonneesCompletes, panier, passerCommande, total } from '../stores/panier'

const router = useRouter()

const carte = reactive({ numero: '', nom: '', expiration: '', cryptogramme: '', code: '' })
const cgv = ref(false)
const tente = ref(false)
const envoi = ref(false)
const refus = ref('')
watch([stockagePret, () => panier.lignes.length], ([pret, n]) => {
  if (!pret || envoi.value) return
  if (!n) router.replace('/panier')
  else if (!coordonneesCompletes.value) router.replace('/panier/coordonnees')
}, { immediate: true })

const chiffres = (v) => v.replace(/\D/g, '')
function luhn(numero) {
  const n = chiffres(numero)
  if (n.length < 13 || n.length > 19) return false
  let somme = 0
  for (let i = 0; i < n.length; i++) {
    let d = +n[n.length - 1 - i]
    if (i % 2) { d *= 2; if (d > 9) d -= 9 }
    somme += d
  }
  return somme % 10 === 0
}
function expirationValide(v) {
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(v.trim())
  if (!m || +m[1] < 1 || +m[1] > 12) return false
  const fin = new Date(2000 + +m[2], +m[1], 1)
  return fin > new Date()
}
function formaterNumero(e) { carte.numero = chiffres(e.target.value).slice(0, 19).replace(/(.{4})/g, '$1 ').trim() }
function formaterExpiration(e) {
  const d = chiffres(e.target.value).slice(0, 4)
  carte.expiration = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

const erreurs = computed(() => {
  if (panier.moyen === 'carte') return {
    numero: !luhn(carte.numero) && 'Numéro de carte invalide (16 chiffres, sans espace obligatoire).',
    nom: !carte.nom.trim() && 'Indiquez le nom inscrit sur la carte.',
    expiration: !expirationValide(carte.expiration) && 'Date au format MM/AA, non dépassée.',
    cryptogramme: !/^\d{3,4}$/.test(carte.cryptogramme) && 'Les 3 chiffres au dos de la carte.',
    cgv: !cgv.value && 'Acceptez les conditions générales de vente pour continuer.',
  }
  return {
    code: !/^[A-Z0-9-]{8,}$/i.test(carte.code.trim()) && (panier.moyen === 'pass-culture' ? 'Code Pass Culture : 8 caractères minimum.' : 'Code de la carte cadeau : 8 caractères minimum.'),
    cgv: !cgv.value && 'Acceptez les conditions générales de vente pour continuer.',
  }
})
const erreur = (k) => tente.value && erreurs.value[k]

async function payer() {
  tente.value = true
  const premier = Object.keys(erreurs.value).find((k) => erreurs.value[k])
  if (premier) { document.getElementById(`paie-${premier}`)?.focus(); return }
  envoi.value = true
  await new Promise((r) => setTimeout(r, 900)) // simulation de l'autorisation bancaire
  Object.assign(carte, { numero: '', nom: '', expiration: '', cryptogramme: '', code: '' })
  const commande = await passerCommande()
  if (commande.erreur) { envoi.value = false; refus.value = commande.erreur; return }
  router.push(`/panier/confirmation?commande=${encodeURIComponent(commande.numero)}`)
}
const c = panier.coordonnees
const resumeBillets = computed(() => billets.value.map((b) => `${b.nom} · ${[b.date, b.horaire].filter(Boolean).join(' · ')} · ${b.nbPlaces} place${b.nbPlaces > 1 ? 's' : ''}`).join(' ; '))
</script>

<template>
<section class="en-tete-page" aria-labelledby="titre-page">
    <nav class="fil-ariane" aria-label="Fil d’Ariane">
        <ol>
            <li><RouterLink to="/">Accueil</RouterLink></li>
            <li><RouterLink to="/panier">Mon panier</RouterLink></li>
            <li aria-current="page">Paiement</li>
        </ol>
    </nav>
    <p class="sur-titre en-tete-page__etape"><span aria-hidden="true">✦&nbsp; </span>Commande · étape 3 sur 4<span aria-hidden="true"> &nbsp;✦</span></p>
    <h1 id="titre-page">Paiement</h1>
    <p class="en-tete-page__intro">Dernière étape avant la confirmation. Le paiement est entièrement sécurisé.</p>
    <div class="decor-separateur" aria-hidden="true"></div>
</section>

<section class="panier commande fluide-natif">
    <EtapesCommande :courante="3" />

    <form id="form-paiement" class="panier__articles" novalidate @submit.prevent="payer">
        <section class="carte" aria-labelledby="moyen-titre">
            <p class="sur-titre">Moyen de paiement</p>
            <h2 id="moyen-titre" class="commande__titre">Comment souhaitez-vous payer ?</h2>
            <fieldset class="choix-cartes">
                <legend class="visuellement-cache">Moyen de paiement</legend>
                <label :class="{ 'est-choisi': panier.moyen === 'carte' }">
                    <input v-model="panier.moyen" type="radio" name="moyen" value="carte">
                    <span class="choix-cartes__titre">Carte bancaire</span><span class="choix-cartes__texte">CB, Visa, Mastercard</span>
                </label>
                <label :class="{ 'est-choisi': panier.moyen === 'pass-culture' }">
                    <input v-model="panier.moyen" type="radio" name="moyen" value="pass-culture">
                    <span class="choix-cartes__titre">Pass Culture</span><span class="choix-cartes__texte">Pour les 15 – 20 ans, selon les articles éligibles</span>
                </label>
                <label :class="{ 'est-choisi': panier.moyen === 'carte-cadeau' }">
                    <input v-model="panier.moyen" type="radio" name="moyen" value="carte-cadeau">
                    <span class="choix-cartes__titre">Carte cadeau URANIE</span><span class="choix-cartes__texte">Saisissez le code au dos de la carte</span>
                </label>
            </fieldset>

            <div v-if="panier.moyen === 'carte'" class="commande__grille">
                <div class="champ champ--large" :class="{ 'est-invalide': erreur('numero') }">
                    <label for="paie-numero">Numéro de carte <span aria-hidden="true">*</span></label>
                    <input id="paie-numero" :value="carte.numero" type="text" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456" :aria-invalid="!!erreur('numero')" aria-describedby="paie-numero-err" @input="formaterNumero">
                    <p id="paie-numero-err" class="champ__erreur">{{ erreur('numero') || '' }}</p>
                </div>
                <div class="champ champ--large" :class="{ 'est-invalide': erreur('nom') }">
                    <label for="paie-nom">Nom sur la carte <span aria-hidden="true">*</span></label>
                    <input id="paie-nom" v-model="carte.nom" type="text" autocomplete="cc-name" placeholder="Camille Martin" :aria-invalid="!!erreur('nom')" aria-describedby="paie-nom-err">
                    <p id="paie-nom-err" class="champ__erreur">{{ erreur('nom') || '' }}</p>
                </div>
                <div class="champ" :class="{ 'est-invalide': erreur('expiration') }">
                    <label for="paie-expiration">Expiration (MM/AA) <span aria-hidden="true">*</span></label>
                    <input id="paie-expiration" :value="carte.expiration" type="text" inputmode="numeric" autocomplete="cc-exp" placeholder="12/28" :aria-invalid="!!erreur('expiration')" aria-describedby="paie-exp-err" @input="formaterExpiration">
                    <p id="paie-exp-err" class="champ__erreur">{{ erreur('expiration') || '' }}</p>
                </div>
                <div class="champ" :class="{ 'est-invalide': erreur('cryptogramme') }">
                    <label for="paie-cryptogramme">Cryptogramme <span aria-hidden="true">*</span></label>
                    <input id="paie-cryptogramme" v-model="carte.cryptogramme" type="password" inputmode="numeric" maxlength="4" autocomplete="cc-csc" placeholder="123" :aria-invalid="!!erreur('cryptogramme')" aria-describedby="paie-cvc-err">
                    <p id="paie-cvc-err" class="champ__erreur">{{ erreur('cryptogramme') || '' }}</p>
                </div>
            </div>
            <div v-else class="commande__grille">
                <div class="champ champ--large" :class="{ 'est-invalide': erreur('code') }">
                    <label for="paie-code">{{ panier.moyen === 'pass-culture' ? 'Code de réservation Pass Culture' : 'Code de la carte cadeau' }} <span aria-hidden="true">*</span></label>
                    <input id="paie-code" v-model="carte.code" type="text" autocomplete="off" placeholder="URANIE-XXXX-XXXX" :aria-invalid="!!erreur('code')" aria-describedby="paie-code-err">
                    <p id="paie-code-err" class="champ__erreur">{{ erreur('code') || '' }}</p>
                </div>
            </div>
            <p class="commande__note"><span aria-hidden="true">✦</span> Paiement de démonstration : aucune donnée bancaire n’est enregistrée ni transmise. Le prestataire de paiement reste à définir.</p>
        </section>

        <section class="carte" aria-labelledby="verif-titre">
            <p class="sur-titre">Vérification</p>
            <h2 id="verif-titre" class="commande__titre">Tout est correct ?</h2>
            <dl class="verification">
                <div>
                    <dt>Coordonnées</dt><dd>{{ c.prenom }} {{ c.nom }} · {{ c.email }}</dd>
                    <RouterLink to="/panier/coordonnees">Modifier<span class="visuellement-cache"> les coordonnées</span></RouterLink>
                </div>
                <div v-if="articles.length">
                    <dt>Réception</dt>
                    <dd>{{ panier.reception === 'retrait' ? 'Retrait gratuit à l’accueil du dôme' : `Livraison · ${c.adresse}, ${c.codePostal} ${c.ville}` }}</dd>
                    <RouterLink to="/panier/coordonnees">Modifier<span class="visuellement-cache"> la réception</span></RouterLink>
                </div>
                <div v-if="billets.length">
                    <dt>Billets</dt><dd>{{ resumeBillets }}</dd>
                    <RouterLink to="/panier">Modifier<span class="visuellement-cache"> les billets</span></RouterLink>
                </div>
            </dl>
            <label class="interrupteur verification__cgv" :class="{ 'est-invalide': erreur('cgv') }">
                <input id="paie-cgv" v-model="cgv" type="checkbox" role="switch" aria-describedby="paie-cgv-err">
                <span>J’accepte les <RouterLink to="/cgv" target="_blank">conditions générales de vente</RouterLink> <span aria-hidden="true">*</span></span>
            </label>
            <p id="paie-cgv-err" class="champ__erreur">{{ erreur('cgv') || '' }}</p>
        </section>
    </form>

    <RecapCommande>
        <p v-if="refus" class="champ__erreur" role="alert">{{ refus }}</p>
        <button class="bouton-dore" type="submit" form="form-paiement" :disabled="envoi" :aria-busy="envoi">
            {{ envoi ? 'Paiement en cours…' : `Payer ${euros(total)}` }} <span v-if="!envoi" aria-hidden="true">→</span>
        </button>
        <RouterLink class="bouton-contour" to="/panier/coordonnees"><span aria-hidden="true">←</span> Retour aux coordonnées</RouterLink>
    </RecapCommande>
</section>
</template>
