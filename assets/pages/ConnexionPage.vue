<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { connecter, ADMIN_DEMO } from '../stores/compte.js'

const route = useRoute()
const router = useRouter()
const email = ref('')
const motDePasse = ref('')
const souvenir = ref(false)
const voir = ref(false)
const admin = ref(false)
const erreur = ref('')
const envoi = ref(false)
const oubli = ref(false)

async function valider() {
  erreur.value = ''
  envoi.value = true
  const r = await connecter({ email: email.value, motDePasse: motDePasse.value, souvenir: souvenir.value, admin: admin.value })
  envoi.value = false
  if (r.erreur) { erreur.value = r.erreur; return }
  const retour = String(route.query.retour || '')
  router.push(retour.startsWith('/') && !retour.startsWith('//') ? retour : '/mon-compte')
}
function modeAdmin() {
  admin.value = !admin.value
  if (admin.value) { email.value = ADMIN_DEMO.email; motDePasse.value = ADMIN_DEMO.motDePasse }
}
</script>
<template>
<section class="en-tete-page" aria-labelledby="connexion-titre">
        <nav class="fil-ariane" aria-label="Fil d’Ariane">
            <ol>
                <li><a href="/">Accueil</a></li>
                <li><a href="/mon-compte">Mon compte</a></li>
                <li aria-current="page">Connexion</li>
            </ol>
        </nav>
        <h1 id="connexion-titre">Se connecter</h1>
        <p class="en-tete-page__intro">Heureux de vous revoir sous les étoiles.</p>
        <div class="decor-separateur" aria-hidden="true"></div>
    </section>

        <section class="connexion">
        <div class="carte-connexion">
            <div class="carte-connexion__medaillon" aria-hidden="true">✦</div>

            <form class="formulaire" method="post" novalidate @submit.prevent="valider">
                <p v-if="admin" class="formulaire__alerte">Connexion administrateur · compte de démonstration pré-rempli.</p>
                <div class="champ">
                    <label for="connexion-email">Adresse e-mail</label>
                    <input id="connexion-email" v-model="email" name="email" type="email" placeholder="camille.martin@exemple.fr" autocomplete="email" required>
                </div>

                <div class="champ champ--mot-de-passe">
                    <label for="connexion-mdp">Mot de passe</label>
                    <input id="connexion-mdp" v-model="motDePasse" name="password" :type="voir ? 'text' : 'password'" placeholder="••••••••••••" autocomplete="current-password" required>
                    <button class="champ__afficher" type="button" aria-controls="connexion-mdp" :aria-label="voir ? 'Masquer le mot de passe' : 'Afficher le mot de passe'" :aria-pressed="voir" @click="voir = !voir">
                        <span aria-hidden="true">◉</span>
                    </button>
                </div>

                <div class="formulaire__options">
                    <label class="interrupteur">
                        <input v-model="souvenir" name="_remember_me" type="checkbox" role="switch">
                        <span>Rester connecté·e</span>
                    </label>
                    <button class="lien-bouton" type="button" @click="oubli = !oubli">Mot de passe oublié ?</button>
                </div>

                <p v-if="oubli" class="champ__aide" role="status">Sans serveur d’e-mails, la réinitialisation se fait à l’accueil du dôme ou en créant un nouveau compte.</p>
                <p class="champ__erreur" role="alert">{{ erreur }}</p>
                <button class="bouton-dore" type="submit" :disabled="envoi">{{ envoi ? 'Connexion…' : (admin ? 'Connexion administrateur' : 'Se connecter') }}</button>
            </form>

            <p class="separateur-ou"><span>ou</span></p>

            <RouterLink class="bouton-contour" to="/creer-un-compte">Créer un compte</RouterLink>

            <p class="carte-connexion__admin">
                Accès réservé à l’équipe du dôme : <button class="lien-bouton" type="button" :aria-pressed="admin" @click="modeAdmin">{{ admin ? 'connexion classique' : 'connexion administrateur' }}</button>
            </p>
        </div>
    </section>
</template>
