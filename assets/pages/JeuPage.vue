<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Fenetre from '../components/Fenetre.vue'
import JeuConstellations from '../components/jeux/JeuConstellations.vue'
import JeuSystemeSolaire from '../components/jeux/JeuSystemeSolaire.vue'
import JeuMemory from '../components/jeux/JeuMemory.vue'
import JeuFamilles from '../components/jeux/JeuFamilles.vue'
import { arreterLecture, lectureEnCours, lire, son, sonActif } from '../components/jeux/audio'
import { gagnerBadge, jeux } from '../stores/accessibilite'

const JEUX = {
  1: { titre: 'Les constellations', composant: JeuConstellations,
    consigne: 'Touche l’étoile qui brille, dans l’ordre des numéros : 1, 2, 3… Tu vas dessiner une grande casserole dans le ciel !',
    savais: 'Le savais-tu ? La Grande Ourse ressemble à une casserole. Ses étoiles aident à trouver l’étoile Polaire, qui montre le Nord.' },
  2: { titre: 'Le Système solaire', composant: JeuSystemeSolaire,
    consigne: 'Range les planètes autour du Soleil ! Touche la planète que je te demande, de la plus proche à la plus loin.',
    savais: 'Le savais-tu ? Jupiter est si grande que plus de 1 000 Terre pourraient tenir dedans !' },
  3: { titre: 'Le memory du ciel', composant: JeuMemory,
    consigne: 'Retourne deux cartes. Si elles sont pareilles, tu as trouvé une paire ! Trouve les 4 paires du ciel.',
    savais: 'Le savais-tu ? Une étoile filante n’est pas une étoile : c’est une petite poussière qui brûle en entrant dans le ciel.' },
  4: { titre: 'Les familles d’étoiles', composant: JeuFamilles,
    consigne: 'Les étoiles n’ont pas toutes la même couleur ! Touche chaque carte pour découvrir sa famille, puis réponds à ma question.',
    savais: 'Le savais-tu ? Les étoiles bleues sont les plus chaudes, les rouges les moins chaudes. Notre Soleil est une étoile jaune.' },
}
const route = useRoute()
const router = useRouter()
const numero = computed(() => route.meta.jeu ?? 1)
const jeu = computed(() => JEUX[numero.value])
const message = ref('')
const bravo = ref(false)
const presque = ref('')
const partie = ref(0) // change la clé du jeu pour rejouer

function gagne() {
  gagnerBadge(numero.value)
  son('gagne')
  bravo.value = true
}
function rejouer() { bravo.value = false; message.value = ''; partie.value++ }
onBeforeUnmount(arreterLecture)
</script>

<template>
  <section class="jeu fluide-natif" :class="`jeu--${numero}`" aria-labelledby="titre-jeu">
    <header class="jeu__entete">
      <RouterLink class="jeu__retour bouton-contour" to="/enfants#jeux"><span aria-hidden="true">←</span> La carte</RouterLink>
      <div class="jeu__titre-bloc">
        <h1 id="titre-jeu" class="jeu__titre">{{ jeu.titre }}</h1>
        <img class="jeu__ornement" src="/images/ornements/separateur.svg" alt="" aria-hidden="true">
      </div>
      <button class="jeu__son" type="button" :aria-pressed="String(sonActif)" @click="sonActif = !sonActif">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path v-if="sonActif" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path v-else d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        <span class="visuellement-cache">{{ sonActif ? 'Couper le son' : 'Activer le son' }}</span>
      </button>
    </header>

    <div class="jeu__corps">
      <aside class="jeu__guide">
        <div class="jeu__consigne">
          <p>{{ jeu.consigne }}</p>
          <button class="bouton-contour jeu__ecouter" type="button" :aria-pressed="String(lectureEnCours)" @click="lire(jeu.consigne)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/></svg>
            {{ lectureEnCours ? 'Arrêter' : 'Écouter' }}
          </button>
        </div>
        <img class="jeu__mascotte" src="/images/enfants/uranie-mascotte.webp" alt="Calliope, la petite pirate de l’espace, t’encourage">
      </aside>

      <div class="jeu__zone">
        <component :is="jeu.composant" :key="`${numero}-${partie}`" @gagne="gagne" @message="message = $event" @presque="presque = $event" />
        <p class="jeu__message" role="status" aria-live="polite">{{ message }}</p>
        <p class="jeu__savais">{{ jeu.savais }}</p>
      </div>
    </div>

    <Fenetre :ouvert="bravo" variante="arche" etiquette="Bravo" @fermer="bravo = false">
      <div class="bravo__ciel" aria-hidden="true">
        <span v-for="n in 9" :key="n" class="bravo__scintille" :style="{ '--n': n }">✦</span>
        <span class="bravo__medaille"><svg viewBox="-50 -50 100 100"><path d="M0 -40 L11 -12 L40 -11 L17 7 L24 37 L0 19 L-24 37 L-17 7 L-40 -11 L-11 -12 Z" fill="currentColor"/></svg></span>
      </div>
      <h2 class="fenetre__titre bravo__titre">Bravo, moussaillon !</h2>
      <p class="bravo__texte">Tu as gagné un nouveau badge pour ton diplôme de Petit Pirate de l’espace ! <span class="visuellement-cache">({{ jeux.badges.length }} badge{{ jeux.badges.length > 1 ? 's' : '' }} sur 4)</span></p>
      <button class="bouton-dore fenetre__action" type="button" @click="router.push('/enfants#diplome')">Voir mon diplôme</button>
      <button class="bouton-contour fenetre__action" type="button" @click="router.push('/enfants#jeux')">Jouer à un autre jeu</button>
      <button class="fenetre__lien" type="button" @click="rejouer">Rejouer à ce jeu</button>
    </Fenetre>

    <Fenetre :ouvert="!!presque" variante="centre" etiquette="Presque" @fermer="presque = ''">
      <h2 class="fenetre__titre presque__titre">Presque !</h2>
      <p class="presque__texte">{{ presque }}</p>
      <button class="bouton-contour fenetre__action presque__bouton" type="button" @click="presque = ''">Je réessaie</button>
    </Fenetre>
  </section>
</template>
