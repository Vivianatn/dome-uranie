<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import Fenetre from '../components/Fenetre.vue'
import { arreterLecture, lire } from '../components/jeux/audio'
import { locale } from '../composables/useLangue'
import { diplome, jeux as progression } from '../stores/accessibilite'

const jeux = [
    { numero: 1, nom: 'Les constellations', texte: 'Relie les étoiles pour dessiner des formes dans le ciel.', age: 'Dès 4 ans', difficulte: 2, image: 'constellations', lien: '/enfants/constellations' },
    { numero: 2, nom: 'Le Système solaire', texte: 'Range les planètes autour du Soleil, de la plus proche à la plus loin.', age: 'Dès 4 ans', difficulte: 2, image: 'systeme-solaire', lien: '/enfants/systeme-solaire' },
    { numero: 3, nom: 'Le memory du ciel', texte: 'Retourne les cartes et retrouve les paires : éclipse, étoile filante, Lune…', age: 'Dès 3 ans', difficulte: 1, image: 'memory', lien: '/enfants/memory' },
    { numero: 4, nom: 'Les familles d’étoiles', texte: 'Découvre les étoiles rouges, jaunes, bleues et les naines blanches.', age: 'Dès 5 ans', difficulte: 3, image: 'familles-etoiles', lien: '/enfants/familles-d-etoiles' },
]
const badges = [
    { numero: 1, image: 'badge-constellations', nom: 'Constellations' },
    { numero: 2, image: 'badge-systeme-solaire', nom: 'Système solaire' },
    { numero: 3, image: 'badge-memory', nom: 'Memory' },
    { numero: 4, image: 'badge-etoiles', nom: 'Étoiles' },
]
const gagne = (n) => progression.badges.includes(n)
const nbBadges = computed(() => progression.badges.length)
const etatDiplome = computed(() => {
    const reste = 4 - nbBadges.value
    if (!reste) return '4 badges sur 4 : ton diplôme est complet, bravo moussaillon !'
    return `${nbBadges.value} badge${nbBadges.value > 1 ? 's' : ''} sur 4 : encore ${reste} jeu${reste > 1 ? 'x' : ''} et ton diplôme est complet !`
})
const dateDuJour = computed(() => new Date().toLocaleDateString(locale.value, { day: 'numeric', month: 'long', year: 'numeric' }))
const garde = ref(false)

const router = useRouter()
const parents = ref(false)
const texteAccueil = 'Partons à l’aventure, jeune moussaillon ! Je suis Calliope ! Choisis un jeu sur ma carte au trésor et gagne ton diplôme de Petit Pirate de l’espace.'
const texteParents = 'Montre cette page à tes parents ! Avec eux, tu verras les vraies étoiles sous le grand dôme.'
onBeforeUnmount(arreterLecture)
</script>

<template>
        <section class="enf-accueil" aria-labelledby="titre-page">
        <img class="enf-planete enf-planete--rose" src="/images/enfants/planete-rose.svg" alt="" aria-hidden="true">
        <img class="enf-anneau enf-anneau--arriere" src="/images/enfants/anneau-arriere.svg" alt="" aria-hidden="true">
        <img class="enf-planete enf-planete--anneaux" src="/images/enfants/planete-anneaux.svg" alt="" aria-hidden="true">
        <img class="enf-anneau" src="/images/enfants/anneau.svg" alt="" aria-hidden="true">
        <img class="enf-planete enf-planete--bleue" src="/images/enfants/planete-bleue.svg" alt="" aria-hidden="true">
        <img class="enf-ilot" src="/images/enfants/planete-ilot.svg" alt="" aria-hidden="true">
        <span class="enf-cratere enf-cratere--1" aria-hidden="true"></span>
        <span class="enf-cratere enf-cratere--2" aria-hidden="true"></span>
        <span class="enf-cratere enf-cratere--3" aria-hidden="true"></span>
        <span class="enf-cratere enf-cratere--4" aria-hidden="true"></span>
        <span class="enf-cratere enf-cratere--5" aria-hidden="true"></span>
        <img class="enf-accueil__aureole" src="/images/ornements/aureole.svg" alt="" aria-hidden="true">
        <img class="enf-accueil__arche" src="/images/ornements/arche.svg" alt="" aria-hidden="true">
        <img class="enf-accueil__mascotte" src="/images/enfants/uranie-mascotte.webp" alt="Calliope, la petite pirate de l’espace, fait un clin d’œil en levant son épée de cristal">
        <img class="enf-accueil__bulle" src="/images/enfants/bulle.webp" alt="" aria-hidden="true">

        <p class="visuellement-cache">L’espace des petits moussaillons · 3 – 7 ans</p>
        <h1 id="titre-page">Partons à l’aventure, jeune moussaillon !</h1>
        <p class="enf-accueil__texte">Je suis Calliope ! Choisis un jeu sur ma carte au trésor et gagne ton diplôme de Petit Pirate de l’espace.</p>
        <div class="enf-accueil__actions">
            <a class="enf-bouton enf-bouton--parti" href="#jeux">C’est parti !</a>
            <button class="enf-bouton enf-bouton--ecouter" type="button" @click="lire(texteAccueil)">
                <img src="/images/icones/son.webp" alt="">Écouter<span class="visuellement-cache"> Calliope</span>
            </button>
        </div>
    </section>

        <section id="jeux" class="enf-jeux" aria-labelledby="titre-jeux">
        <span class="enf-rouleau" aria-hidden="true"></span>
        <span class="enf-rouleau enf-rouleau--droite" aria-hidden="true"></span>
        <div class="enf-parchemin">
            <h2 id="titre-jeux">Choisis ton jeu !</h2>
            <p class="enf-parchemin__texte">Touche une grosse carte pour jouer avec Uranie. Chaque jeu gagné t’offre un badge !</p>
            <img class="enf-jeux__chemin" src="/images/enfants/chemin-constellation.svg" alt="" aria-hidden="true">
            <img class="enf-parchemin__rose" src="/images/adultes/rose-des-vents-celeste.svg" alt="" aria-hidden="true">

            <ol class="enf-jeux__liste">
                <li v-for="jeu in jeux" :key="jeu.numero" :class="['carte-jeu', 'carte-jeu--' + jeu.numero]">
                    <div v-if="jeu.image === 'memory'" class="carte-jeu__illustration carte-jeu__memory" aria-hidden="true">
                        <span class="memo memo--question">?</span>
                        <img class="memo memo--lune" src="/images/enfants/memory-lune.svg" alt="">
                        <span class="memo memo--question">?</span>
                        <img class="memo memo--lune" src="/images/enfants/memory-lune.svg" alt="">
                    </div>
                    <img v-else class="carte-jeu__illustration" :src="'/images/enfants/jeu-' + jeu.image + '.svg'" alt="">
                    <span class="carte-jeu__numero" aria-hidden="true">{{ jeu.numero }}</span>
                    <h3>{{ jeu.nom }}</h3>
                    <p class="carte-jeu__texte">{{ jeu.texte }}</p>
                    <ul class="carte-jeu__reperes">
                        <li>{{ jeu.age }}</li>
                        <li>5 min</li>
                        <li><span aria-hidden="true">{{ '★'.repeat(jeu.difficulte) + '☆'.repeat(3 - jeu.difficulte) }}</span><span class="visuellement-cache">Difficulté {{ jeu.difficulte }} sur 3</span></li>
                    </ul>
                    <RouterLink class="carte-jeu__jouer" :to="jeu.lien">{{ gagne(jeu.numero) ? 'Rejouer !' : 'Jouer !' }}<span class="visuellement-cache"> · {{ jeu.nom }}</span></RouterLink>
                    <p class="carte-jeu__badge" :class="{ 'est-gagne': gagne(jeu.numero) }"><img src="/images/enfants/etoile-badge.svg" alt=""><span class="visuellement-cache">{{ gagne(jeu.numero) ? 'Badge gagné' : 'Badge à gagner' }}</span><span aria-hidden="true">{{ gagne(jeu.numero) ? 'gagné' : 'badge' }}</span></p>
                </li>
            </ol>
        </div>
    </section>

        <section class="enf-parents" aria-labelledby="titre-parents">
        <img class="enf-parents__frise" src="/images/ornements/frise.svg" alt="" aria-hidden="true">
        <h2 id="titre-parents">Viens voir le vrai ciel !</h2>

        <div class="enf-parents__boite">
            <img class="enf-parents__dome" src="/images/enfants/dome-dessin.svg" alt="" aria-hidden="true">
            <img class="enf-parents__pirate" src="/images/mascottes/pirate.webp" alt="Le pirate de l’espace, sourire aux lèvres, avec son sac d’étoiles">
            <p class="enf-parents__titre">Montre cette page à tes parents !</p>
            <p class="enf-parents__texte">Avec eux, tu verras les vraies étoiles sous le grand dôme.</p>
            <button class="enf-bouton enf-bouton--ecouter enf-parents__ecouter" type="button" @click="lire(texteParents)"><img src="/images/icones/son.webp" alt="">Écouter</button>
        </div>

        <button class="enf-parents__montrer" type="button" @click="parents = true"><span aria-hidden="true">★</span>&nbsp; Montrer à mes parents</button>
        <a class="enf-parents__retour" href="#jeux"><span aria-hidden="true">←</span>&nbsp; Retourner jouer</a>
    </section>

        <section id="diplome" class="enf-diplome" aria-labelledby="titre-diplome">
        <img class="enf-diplome__separateur" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">
        <h2 id="titre-diplome">Ton Petit Diplôme</h2>
        <p class="enf-diplome__intro">Gagne les 4 badges et imprime ton diplôme de Petit Pirate de l’espace !</p>

        <div class="enf-diplome__feuille">
            <img class="enf-coin" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
            <img class="enf-coin enf-coin--tr" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
            <img class="enf-coin enf-coin--br" src="/images/ornements/coin.svg" alt="" aria-hidden="true">
            <img class="enf-coin enf-coin--bl" src="/images/ornements/coin.svg" alt="" aria-hidden="true">

            <p class="enf-diplome__sur">Diplôme du</p>
            <p class="enf-diplome__titre">Petit Pirate de l’espace</p>
            <p class="enf-diplome__decerne">est décerné à</p>

            <label class="visuellement-cache" for="diplome-prenom">Ton prénom</label>
            <div class="enf-diplome__champ">
                <input id="diplome-prenom" v-model="diplome.prenom" name="prenom" type="text" placeholder="Écris ton prénom ici" autocomplete="given-name" maxlength="24">
                <img src="/images/enfants/crayon.svg" alt="" aria-hidden="true">
            </div>

            <ul class="enf-diplome__badges" aria-label="Badges">
                <li v-for="b in badges" :key="b.numero" class="enf-badge" :class="{ 'enf-badge--gagne': gagne(b.numero) }">
                    <img :src="`/images/enfants/${b.image}.webp`" alt=""><span>{{ b.nom }}{{ gagne(b.numero) ? '' : ' · à gagner' }}</span><span v-if="gagne(b.numero)" class="visuellement-cache"> (gagné)</span>
                </li>
            </ul>

            <progress class="enf-diplome__progression" max="4" :value="nbBadges">{{ nbBadges }} badges sur 4</progress>
            <p class="enf-diplome__etat" aria-live="polite">{{ etatDiplome }}</p>
            <p class="enf-diplome__signe">Signé : Capitaine Calliope</p>
            <p class="enf-diplome__date">Dôme Uranie · le {{ dateDuJour }}</p>
            <img class="enf-diplome__sceau" src="/images/enfants/sceau.svg" alt="" aria-hidden="true">
            <img class="enf-diplome__embleme" src="/images/ornements/embleme-pirate.svg" alt="" aria-hidden="true">
        </div>

        <button class="enf-diplome__imprimer" type="button" onclick="window.print()">Imprimer mon diplôme</button>
        <button class="enf-diplome__garder" type="button" @click="garde = true">{{ garde ? 'Gardé ! Il t’attend ici ✓' : 'Le garder pour plus tard' }}</button>
    </section>

    <Fenetre :ouvert="parents" variante="arche" etiquette="Coucou les parents" @fermer="parents = false">
        <h2 class="fenetre__titre parents__titre">Coucou les parents !</h2>
        <p class="parents__texte">Votre enfant aimerait découvrir le vrai ciel sous le dôme. Séances contées pour les 3 – 7 ans : 30 minutes, 5 € par enfant, les mercredis et samedis à 10 h 30.</p>
        <button class="bouton-dore fenetre__action" type="button" @click="router.push('/billetterie?pour=famille&age=3-5')">Réserver une séance</button>
        <button class="bouton-contour fenetre__action parents__plus-tard" type="button" @click="parents = false">Plus tard</button>
    </Fenetre>
</template>
