<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { inscrire, robustesse, LIBELLES_ROBUSTESSE } from '../stores/compte.js'

const router = useRouter()
const f = reactive({ prenom: '', nom: '', email: '', motDePasse: '', confirmation: '', newsletter: false, alertes: false, cgv: false })
const voir = ref(false)
const erreur = ref('')
const envoi = ref(false)
const score = computed(() => robustesse(f.motDePasse))
const libelle = computed(() => (f.motDePasse ? LIBELLES_ROBUSTESSE[score.value] : '12 caractères minimum'))

async function valider() {
  erreur.value = ''
  if (f.motDePasse !== f.confirmation) { erreur.value = 'Les deux mots de passe ne correspondent pas.'; return }
  if (!f.cgv) { erreur.value = 'Merci d’accepter les conditions générales de vente.'; return }
  envoi.value = true
  const r = await inscrire({ prenom: f.prenom, nom: f.nom, email: f.email, motDePasse: f.motDePasse, preferences: { newsletter: f.newsletter, alertes: f.alertes } })
  envoi.value = false
  if (r.erreur) { erreur.value = r.erreur; return }
  router.push('/mon-compte')
}
</script>
<template>
<section class="en-tete-page" aria-labelledby="inscription-titre">
        <nav class="fil-ariane" aria-label="Fil d’Ariane">
            <ol>
                <li><a href="/">Accueil</a></li>
                <li><a href="/mon-compte">Mon compte</a></li>
                <li aria-current="page">Créer un compte</li>
            </ol>
        </nav>
        <h1 id="inscription-titre">Créer un compte</h1>
        <p class="en-tete-page__intro">
            Réservez plus vite, retrouvez vos billets et vos achats, et recevez un rappel avant chaque phénomène céleste.
        </p>
        <div class="decor-separateur" aria-hidden="true"></div>
    </section>

        <section class="inscription">
                <aside class="avantages" aria-labelledby="avantages-titre">
            <div class="decor-aureole" aria-hidden="true"></div>
            <img class="avantages__mascotte" src="/images/mascottes/uranie.webp" alt="" width="200" height="218">
            <h2 id="avantages-titre">Bienvenue à bord</h2>
            <ul class="avantages__liste">
                <li>
                    <span aria-hidden="true">☾</span>
                    <h3>Billets toujours sous la main</h3>
                    <p>Vos e-billets et QR codes dans votre espace.</p>
                </li>
                <li>
                    <span aria-hidden="true">✦</span>
                    <h3>Rappels célestes</h3>
                    <p>Un e-mail avant les éclipses et pluies d’étoiles, si vous le souhaitez.</p>
                </li>
                <li>
                    <span aria-hidden="true">⚓</span>
                    <h3>Le carnet des moussaillons</h3>
                    <p>Les badges et le diplôme de vos enfants conservés.</p>
                </li>
                <li>
                    <span aria-hidden="true">✎</span>
                    <h3>Commande plus rapide</h3>
                    <p>Vos coordonnées enregistrées pour la boutique.</p>
                </li>
            </ul>
        </aside>

                <form class="formulaire formulaire--inscription" method="post" novalidate @submit.prevent="valider">
            <fieldset>
                <legend class="sur-titre">Vos informations</legend>

                <div class="formulaire__ligne">
                    <div class="champ">
                        <label for="inscription-prenom">Prénom <span aria-hidden="true">*</span></label>
                        <input id="inscription-prenom" v-model="f.prenom" name="prenom" type="text" placeholder="Camille" autocomplete="given-name" required>
                    </div>
                    <div class="champ">
                        <label for="inscription-nom">Nom <span aria-hidden="true">*</span></label>
                        <input id="inscription-nom" v-model="f.nom" name="nom" type="text" placeholder="Martin" autocomplete="family-name" required>
                    </div>
                </div>

                <div class="champ">
                    <label for="inscription-email">Adresse e-mail <span aria-hidden="true">*</span></label>
                    <input id="inscription-email" v-model="f.email" name="email" type="email" placeholder="camille.martin@exemple.fr" autocomplete="email" required>
                </div>

                <div class="champ champ--mot-de-passe">
                    <label for="inscription-mdp">Mot de passe <span aria-hidden="true">*</span></label>
                    <input id="inscription-mdp" v-model="f.motDePasse" name="password" :type="voir ? 'text' : 'password'" placeholder="••••••••••••" autocomplete="new-password" minlength="12" aria-describedby="mdp-consigne mdp-robustesse" required>
                    <button class="champ__afficher" type="button" aria-controls="inscription-mdp" :aria-label="voir ? 'Masquer le mot de passe' : 'Afficher le mot de passe'" :aria-pressed="voir" @click="voir = !voir">
                        <span aria-hidden="true">◉</span>
                    </button>
                    <div class="robustesse">
                        <span v-for="i in 4" :key="i" class="robustesse__barre" :class="{ 'robustesse__barre--vide': i > score }" aria-hidden="true"></span>
                        <span class="robustesse__texte" id="mdp-robustesse" aria-live="polite">{{ libelle }}</span>
                    </div>
                                        <p class="champ__aide" id="mdp-consigne">12 caractères minimum, avec une majuscule, un chiffre et un symbole.</p>
                </div>

                <div class="champ">
                    <label for="inscription-mdp-confirmation">Confirmer le mot de passe <span aria-hidden="true">*</span></label>
                    <input id="inscription-mdp-confirmation" v-model="f.confirmation" name="password_confirmation" type="password" placeholder="••••••••••••" autocomplete="new-password" required>
                </div>
            </fieldset>

            <fieldset>
                <legend class="sur-titre">Vos préférences</legend>

                <label class="interrupteur">
                    <input v-model="f.newsletter" name="newsletter" type="checkbox" role="switch" aria-describedby="option-newsletter">
                    <span><strong>Recevoir la lettre céleste</strong><span class="interrupteur__aide" id="option-newsletter">Une fois par mois. Désinscription en un clic.</span></span>
                </label>

                <label class="interrupteur">
                    <input v-model="f.alertes" name="alertes" type="checkbox" role="switch" aria-describedby="option-alertes">
                    <span><strong>Me prévenir avant les phénomènes célestes</strong><span class="interrupteur__aide" id="option-alertes">Éclipses, pluies d’étoiles filantes, passages de l’ISS.</span></span>
                </label>

                <label class="interrupteur">
                    <input v-model="f.cgv" name="cgv" type="checkbox" role="switch" required>
                    <span><strong>J’accepte les <a href="/cgv">conditions générales de vente</a> et la <a href="/confidentialite">politique de confidentialité</a> <span aria-hidden="true">*</span></strong></span>
                </label>
            </fieldset>

            <p class="champ__erreur" role="alert">{{ erreur }}</p>
            <button class="bouton-dore" type="submit" :disabled="envoi">{{ envoi ? 'Création…' : 'Créer mon compte' }}</button>

            <p class="formulaire__deja-compte">
                Vous avez déjà un compte ? <a href="/connexion">Se connecter <span aria-hidden="true">→</span></a>
            </p>

            <p class="formulaire__mentions">
                * Champs obligatoires. Vos données servent uniquement à gérer votre compte, voir notre
                <a href="/confidentialite">politique de confidentialité</a>.
            </p>
        </form>
    </section>
</template>
