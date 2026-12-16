<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

/* Données injectées par le serveur (code incident, retour prévu) ; jetons conservés au pré-rendu. */
const injecte = typeof window !== 'undefined' ? window.__URANIE_ERREUR__ ?? {} : {}
const incident = injecte.incident ?? '%INCIDENT%'
const retourPrevu = injecte.retour ?? '%RETOUR%'

const VARIANTES = {
  404: {
    code: '404', mascotte: 'pirate',
    surtitre: 'ERREUR 404 · PAGE INTROUVABLE',
    titre: 'Cette étoile s’est perdue…',
    texte: 'La page que vous cherchez a filé comme une étoile filante : elle a peut-être changé d’adresse ou n’existe plus. Pas de panique, l’équipage vous ramène à bon port.',
    actions: [{ libelle: 'Retour à l’accueil', to: '/' }, { libelle: 'Voir les séances', to: '/billetterie' }],
  },
  403: {
    code: '403', mascotte: 'uranie',
    surtitre: 'ERREUR 403 · ACCÈS RÉSERVÉ',
    titre: 'Zone réservée à l’équipage',
    texte: 'Cette page est accessible uniquement aux membres connectés, ou à l’équipe du dôme. Connectez-vous pour continuer le voyage.',
    actions: [{ libelle: 'Se connecter', to: '/connexion' }, { libelle: 'Retour à l’accueil', to: '/' }],
  },
  500: {
    code: '500', mascotte: 'uranie',
    surtitre: 'ERREUR 500 · PROBLÈME TECHNIQUE',
    titre: 'Turbulences sous le dôme',
    texte: 'Un souci technique est survenu de notre côté, pas du vôtre. Nos techniciens sont déjà sur le pont : réessayez dans quelques instants.',
    actions: [{ libelle: 'Réessayer', recharger: true }, { libelle: 'Retour à l’accueil', to: '/' }],
  },
  503: {
    code: '503', mascotte: 'uranie',
    surtitre: '503 · MAINTENANCE EN COURS',
    titre: 'Nous réglons le télescope',
    texte: 'Le site fait une courte pause pour une opération de maintenance. Le dôme reste ouvert : vos billets déjà achetés restent valables.',
    actions: [{ libelle: 'Informations pratiques', to: '/infos-pratiques' }, { libelle: 'Nous appeler', href: 'tel:+33400000000' }],
  },
  'hors-connexion': {
    code: '✦', mascotte: 'pirate',
    surtitre: 'HORS CONNEXION',
    titre: 'Signal perdu avec la Terre',
    texte: 'Impossible de joindre le site : votre appareil semble déconnecté d’internet. Vérifiez votre Wi-Fi ou vos données mobiles, puis réessayez.',
    actions: [{ libelle: 'Réessayer', recharger: true }],
  },
}

const variante = computed(() => VARIANTES[route.meta.erreur] ?? VARIANTES[404])
const cle = computed(() => route.meta.erreur ?? '404')

function recharger() {
  window.location.reload()
}

/* ---------- Recherche (page 404) : correspondance simple par mots-clés ---------- */
const PAGES_RECHERCHE = [
  { to: '/billetterie', mots: 'billetterie billet billets réserver réservation séance séances tarif tarifs prix' },
  { to: '/calendrier', mots: 'calendrier agenda événement événements éclipse éclipses pluie étoiles filantes géminides perséides solstice date dates programme' },
  { to: '/enfants', mots: 'enfant enfants jeux jeu petits moussaillons mascotte' },
  { to: '/famille-et-groupes', mots: 'famille familles groupe groupes anniversaire anniversaires sortie' },
  { to: '/enseignants', mots: 'enseignant enseignants école écoles scolaire classe classes professeur' },
  { to: '/ados', mots: 'ado ados adolescent adolescents escape game' },
  { to: '/adultes', mots: 'adulte adultes soirée soirées observation conférence' },
  { to: '/ciel-du-mois', mots: 'ciel mois lune phases planètes iss station constellations' },
  { to: '/boutique', mots: 'boutique affiche affiches carte carnet cadeau cadeaux produits acheter' },
  { to: '/infos-pratiques', mots: 'infos informations pratiques horaire horaires adresse accès plan parking venir ouverture' },
  { to: '/accessibilite', mots: 'accessibilité handicap fauteuil pmr malvoyant' },
  { to: '/contact', mots: 'contact contacter écrire message téléphone email mail' },
  { to: '/faq', mots: 'faq question questions aide' },
  { to: '/panier', mots: 'panier commande commandes' },
  { to: '/connexion', mots: 'connexion compte se connecter identifiant mot de passe' },
]
const LIENS_UTILES = [
  { libelle: 'Billetterie', to: '/billetterie' },
  { libelle: 'Calendrier', to: '/calendrier' },
  { libelle: 'Espace enfants', to: '/enfants' },
  { libelle: 'Boutique', to: '/boutique' },
  { libelle: 'Informations pratiques', to: '/infos-pratiques' },
  { libelle: 'Contact', to: '/contact' },
]
const recherche = ref('')
const messageRecherche = ref('')
const sansAccents = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
function rechercher() {
  const termes = sansAccents(recherche.value).split(/[^a-z0-9]+/).filter((t) => t.length > 2)
  if (!termes.length) { messageRecherche.value = 'Saisissez un mot-clé, par exemple « éclipse » ou « horaires ».'; return }
  let meilleur = null
  for (const p of PAGES_RECHERCHE) {
    const mots = sansAccents(p.mots).split(' ')
    const score = termes.filter((t) => mots.some((m) => m.startsWith(t) || t.startsWith(m))).length
    if (score && (!meilleur || score > meilleur.score)) meilleur = { ...p, score }
  }
  if (meilleur) { messageRecherche.value = ''; void router.push(meilleur.to) }
  else messageRecherche.value = `Aucune page ne correspond à « ${recherche.value.trim()} ». Essayez un autre mot ou parcourez les pages utiles ci-dessous.`
}
</script>

<template>
  <section class="erreur" :class="`erreur--${cle}`" aria-labelledby="erreur-titre">
    <div class="erreur__illustration" aria-hidden="true">
      <img class="erreur__aureole" src="/images/ornements/aureole.svg" alt="">
      <img class="erreur__mascotte" :class="`erreur__mascotte--${variante.mascotte}`"
           :src="`/images/erreurs/mascotte-${variante.mascotte}.webp`" alt="">
    </div>

    <div class="erreur__message">
      <p class="erreur__code" aria-hidden="true">{{ variante.code }}</p>
      <p class="erreur__surtitre">✦&nbsp; {{ variante.surtitre }}</p>
      <h1 id="erreur-titre" class="erreur__titre">{{ variante.titre }}</h1>
      <p class="erreur__texte">{{ variante.texte }}</p>

      <div class="erreur__actions">
        <template v-for="(a, i) in variante.actions" :key="a.libelle">
          <button v-if="a.recharger" type="button" class="erreur__bouton" :class="i ? 'erreur__bouton--contour' : 'erreur__bouton--dore'" @click="recharger">{{ a.libelle }}</button>
          <a v-else-if="a.href" :href="a.href" class="erreur__bouton" :class="i ? 'erreur__bouton--contour' : 'erreur__bouton--dore'">{{ a.libelle }}</a>
          <RouterLink v-else :to="a.to" class="erreur__bouton" :class="i ? 'erreur__bouton--contour' : 'erreur__bouton--dore'">{{ a.libelle }}</RouterLink>
        </template>
      </div>

      <div class="erreur__complements">
        <template v-if="cle === '404'">
          <p class="erreur__intertitre">Ou cherchez directement :</p>
          <form class="erreur__recherche" role="search" @submit.prevent="rechercher">
            <label for="erreur-recherche">Rechercher sur le site</label>
            <div class="erreur__saisie">
              <input id="erreur-recherche" v-model="recherche" type="search" name="q" placeholder="Ex. : éclipse, anniversaire, horaires…" autocomplete="off">
              <button type="submit"><span aria-hidden="true">⌕</span><span class="visuellement-cache">Lancer la recherche</span></button>
            </div>
            <p v-if="messageRecherche" class="erreur__resultat" role="status">{{ messageRecherche }}</p>
          </form>
          <p class="erreur__intertitre">Pages utiles</p>
          <ul class="erreur__liens">
            <li v-for="l in LIENS_UTILES" :key="l.to">
              <RouterLink :to="l.to"><span aria-hidden="true">＋</span>{{ l.libelle }}</RouterLink>
            </li>
          </ul>
        </template>

        <template v-else-if="cle === '403'">
          <p class="erreur__compte"><span>Pas encore de compte ?</span> <RouterLink to="/creer-un-compte">Créer un compte&nbsp; →</RouterLink></p>
          <p class="erreur__note">Vous pensez avoir accès à cette page ? Écrivez-nous à <a href="mailto:bonjour@dome-uranie.fr">bonjour@dome-uranie.fr</a>.</p>
        </template>

        <template v-else-if="cle === '500'">
          <p class="erreur__paragraphe">Si le problème continue, contactez-nous en indiquant ce code :</p>
          <p class="erreur__incident">Incident n° {{ incident }}</p>
          <p class="erreur__contact"><a href="mailto:bonjour@dome-uranie.fr">bonjour@dome-uranie.fr</a>&nbsp; · &nbsp;<a href="tel:+33400000000">04 00 00 00 00</a></p>
        </template>

        <template v-else-if="cle === '503'">
          <div class="erreur__retour">
            <p>RETOUR PRÉVU</p>
            <p>{{ retourPrevu }}</p>
          </div>
          <p class="erreur__paragraphe">Besoin d’aide pour une réservation en attendant ? Appelez l’accueil au <a href="tel:+33400000000">04 00 00 00 00</a> (du mardi au samedi, 10 h – 18 h).</p>
        </template>

        <template v-else>
          <p class="erreur__intertitre">Quelques pistes</p>
          <ul class="erreur__pistes">
            <li>✦&nbsp; Activez le Wi-Fi ou les données mobiles</li>
            <li>✦&nbsp; Désactivez le mode avion</li>
            <li>✦&nbsp; Vos e-billets déjà téléchargés restent lisibles hors connexion</li>
          </ul>
        </template>
      </div>
    </div>
  </section>
</template>
