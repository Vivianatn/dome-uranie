<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import {
  reduit, useAnimationsReduites, useApparitions, useCiel, useEchelle, useFiltresSimples, useNavigationDefilee, useNavigationMasquee,
  useParallaxe,
} from './composables/useSite'
import MiniPanier from './components/MiniPanier.vue'
import MenuCompte from './components/MenuCompte.vue'
import ChoisirArticle from './components/ChoisirArticle.vue'
import { restaurerStockage } from './stores/stockage'
import { nbLignes, ui, annoncer } from './stores/panier'
import { estConnecte, initiales, restaurerSession } from './stores/compte'
import { api } from './stores/api'
import { LANGUES, langue, choisirLangue, initialiserLangue } from './composables/useLangue'
import { suivreReglages } from './stores/accessibilite'

const route = useRoute()
const router = useRouter()

const canvasCiel = ref(null)
const tuilesCiel = ref(null)
const voileCiel = ref(null)

useEchelle()
useAnimationsReduites()
useCiel(canvasCiel, tuilesCiel, voileCiel)
useApparitions(route)
useFiltresSimples()
const navigationMasquee = useNavigationMasquee()
const navigationDefilee = useNavigationDefilee()
suivreReglages()

/* ---------- Panneaux globaux : mini-panier, compte, accessibilité ---------- */
const panneau = ref(null) // 'compte' | null
const ouvrirPanneau = (nom) => { menuOuvert.value = null; ui.miniPanier = false; panneau.value = nom }
function ouvrirMiniPanier() { menuOuvert.value = null; panneau.value = null; ui.miniPanier = true }

/* ---------- Bouton « Revenir en haut » (visible après un écran de défilement) ---------- */
const retourHautVisible = ref(false)
const majRetourHaut = () => { retourHautVisible.value = window.scrollY > window.innerHeight * 0.8 }
function revenirEnHaut() {
  const doux = !document.documentElement.classList.contains('animations-reduites') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: doux ? 'smooth' : 'instant' })
  document.querySelector('.navigation__logo')?.focus({ preventScroll: true })
}
useParallaxe(route)

/* ---------- Menus de la navigation ---------- */
const activites = [
  { to: '/adultes', libelle: 'Adultes' },
  { to: '/ados', libelle: 'Ados' },
  { to: '/enfants', libelle: 'Enfants' },
  { to: '/famille-et-groupes', libelle: 'Famille et groupes' },
  { to: '/enseignants', libelle: 'Enseignants' },
]
const langues = LANGUES
const langueCourte = computed(() => (LANGUES.find((l) => l.code === langue.value) ?? LANGUES[0]).court)
const langueAnimee = ref(null)
const ancienCodeLangue = ref('')
const contenu = ref(null)
let transitionLangue = null

const menuOuvert = ref(null) // 'activites' | 'langue' | null
const activiteCourante = computed(() => activites.some((a) => route.path.startsWith(a.to)))
const seancesCourante = computed(() => route.path.startsWith('/billetterie'))

function basculerMenu(nom) {
  menuOuvert.value = menuOuvert.value === nom ? null : nom
}
async function changerLangue(l) {
  menuOuvert.value = null
  await choisirLangue(l.code, (appliquer) => {
    arreterTransitionLangue()
    const ancienCode = langueCourte.value
    const changer = () => {
      const changement = appliquer()
      if (changement && !reduit()) {
        ancienCodeLangue.value = ancienCode
        langueAnimee.value = l.code
      }
      return changement
    }
    return reduit() ? changer() : animerTextesLangue(changer)
  })
}

function terminerAnimationCodeLangue() {
  langueAnimee.value = null
  ancienCodeLangue.value = ''
}

function arreterTransitionLangue() {
  terminerAnimationCodeLangue()
  if (!transitionLangue) return
  transitionLangue.animation.skipTransition()
  transitionLangue.nettoyer()
}

async function animerTextesLangue(changer) {
  if (!contenu.value || !document.startViewTransition || !CSS.supports('view-transition-class: texte-langue')) {
    return changer()
  }

  const basNavigation = Math.max(0, document.querySelector('.navigation')?.getBoundingClientRect().bottom ?? 0)
  const textes = [...contenu.value.querySelectorAll('h1, h2, h3, p')].filter((texte) => {
    const cadre = texte.getBoundingClientRect()
    return cadre.height > 4 && cadre.width > 0 && cadre.top >= basNavigation && cadre.top < window.innerHeight
  })
  if (!textes.length) return changer()

  const racine = document.documentElement
  const styles = textes.map(({ style }) => [style.viewTransitionName, style.viewTransitionClass])
  // Les instantanés ne couvrent que les textes visibles. Le reste de la page reste interactif.
  racine.classList.add('transition-langue')
  textes.forEach((texte, index) => {
    texte.style.viewTransitionName = `texte-langue-${index}`
    texte.style.viewTransitionClass = texte.tagName === 'P' ? 'texte-langue paragraphe-langue' : 'texte-langue'
  })

  let changement = false
  const animation = document.startViewTransition(async () => {
    changement = changer()
    if (!changement) animation.skipTransition()
    await nextTick()
  })
  const nettoyer = () => {
    if (transitionLangue?.animation !== animation) return
    racine.classList.remove('transition-langue')
    textes.forEach(({ style }, index) => {
      const [nom, classe] = styles[index]
      style.viewTransitionName = nom
      style.viewTransitionClass = classe
    })
    transitionLangue = null
  }
  transitionLangue = { animation, nettoyer }
  void animation.ready.catch(() => {})
  void animation.finished.then(nettoyer, nettoyer)
  await animation.updateCallbackDone
  return changement
}
watch(reduit, (mouvementReduit) => {
  if (mouvementReduit) arreterTransitionLangue()
})
function fermerMenus(event) {
  if (event.type === 'keydown' && event.key !== 'Escape') return
  if (event.type === 'click' && event.target instanceof Element && event.target.closest('.navigation__menu')) return
  menuOuvert.value = null
}

function navigateInternalLink(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  const target = event.target
  if (!(target instanceof Element)) return

  const link = target.closest('a[href]')
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return

  const destination = new URL(link.href, window.location.href)
  if (destination.origin !== window.location.origin) return

  const resolved = router.resolve(destination.pathname + destination.search + destination.hash)
  if (!resolved.matched.length) return

  event.preventDefault()
  void router.push(resolved.fullPath)
}

watch(
  () => route.fullPath,
  async () => {
    menuOuvert.value = null
    panneau.value = null
    ui.miniPanier = false
    ui.article = null
    if (typeof document === 'undefined') return

    arreterTransitionLangue()
    document.title = route.meta.title ?? 'URANIE · Planétarium'
    document.body.className = route.meta.bodyClass ?? ''
    await nextTick()
    window.dispatchEvent(new Event('uranie:route-change'))
  },
  { flush: 'post', immediate: true },
)

/* Formulaires sans traitement propre (contact, lettre céleste…) : pas de serveur,
   on confirme l’envoi sur place au lieu de poster la page. */
async function confirmerFormulaire(e) {
  const f = e.target
  if (e.defaultPrevented || !(f instanceof HTMLFormElement)) return
  e.preventDefault()
  const champs = {}
  for (const [cle, valeur] of new FormData(f)) {
    if (typeof valeur !== 'string') continue // pas de dépôt de fichiers
    champs[cle] = cle in champs ? [].concat(champs[cle], valeur) : valeur
  }
  const email = f.querySelector('input[type=email]')?.value ?? ''
  const newsletter = !!email && f.querySelectorAll('input:not([type=hidden]), textarea, select').length <= 2
  const bouton = f.querySelector('[type=submit]')
  if (bouton) bouton.disabled = true
  const r = await api('/messages', { methode: 'POST', corps: { type: newsletter ? 'newsletter' : (location.pathname === '/contact' ? 'contact' : 'formulaire'), email, donnees: champs, page: location.pathname } })
  if (bouton) bouton.disabled = false
  const texte = r.erreur ?? (newsletter
    ? (r.deja ? 'Tu es déjà inscrit·e à la lettre céleste, merci !' : 'C’est noté ! La prochaine lettre céleste arrivera dans ta boîte mail.')
    : 'Merci, ton message est bien parti. Nous te répondons sous 48 h.')
  let msg = f.querySelector('.formulaire__confirmation')
  if (!msg) {
    msg = document.createElement('p')
    msg.className = 'formulaire__confirmation'
    msg.setAttribute('role', 'status')
    f.append(msg)
  }
  msg.textContent = (r.erreur ? '⚠ ' : '✦ ') + texte
  msg.classList.toggle('formulaire__confirmation--erreur', !!r.erreur)
  annoncer(texte)
  if (!r.erreur) f.reset()
}

onMounted(() => {
  document.addEventListener('submit', confirmerFormulaire)
  restaurerStockage()
  void restaurerSession()
  void initialiserLangue()
  majRetourHaut()
  window.addEventListener('scroll', majRetourHaut, { passive: true })
  document.addEventListener('click', navigateInternalLink)
  document.addEventListener('click', fermerMenus)
  document.addEventListener('keydown', fermerMenus)
})
onBeforeUnmount(() => {
  arreterTransitionLangue()
  document.removeEventListener('submit', confirmerFormulaire)
  window.removeEventListener('scroll', majRetourHaut)
  document.removeEventListener('click', navigateInternalLink)
  document.removeEventListener('click', fermerMenus)
  document.removeEventListener('keydown', fermerMenus)
})
</script>

<template>
  <div class="application">
    <a class="lien-evitement" href="#contenu">Aller au contenu</a>

    <div class="ciel" aria-hidden="true">
      <div ref="tuilesCiel" class="ciel__tuiles"></div>
      <canvas ref="canvasCiel" class="ciel__etoiles"></canvas>
      <div ref="voileCiel" class="ciel__voile"></div>
    </div>

    <header class="navigation" :class="{ 'est-masquee': navigationMasquee && !menuOuvert, 'est-defilee': navigationDefilee || menuOuvert }">
      <RouterLink class="navigation__logo" to="/">
        <img src="/images/logo-uranie.webp" alt="URANIE — accueil" width="132" height="65">
      </RouterLink>

      <nav class="navigation__liens" aria-label="Navigation principale">
        <ul>
          <li><RouterLink to="/billetterie" :aria-current="seancesCourante ? 'page' : undefined">Séances</RouterLink></li>
          <li class="navigation__menu" :class="{ 'est-ouvert': menuOuvert === 'activites' }">
            <button type="button" :aria-expanded="menuOuvert === 'activites'" aria-controls="menu-activites"
                    :aria-current="activiteCourante ? 'page' : undefined" @click="basculerMenu('activites')">Activités</button>
            <ul id="menu-activites" class="navigation__sous-menu" v-show="menuOuvert === 'activites'">
              <li v-for="a in activites" :key="a.to"><RouterLink :to="a.to">{{ a.libelle }}</RouterLink></li>
            </ul>
          </li>
          <li><RouterLink to="/calendrier">Calendrier</RouterLink></li>
          <li><RouterLink to="/boutique">Boutique</RouterLink></li>
        </ul>
      </nav>

      <RouterLink class="navigation__reserver" to="/billetterie">
        <img src="/images/ornements/etoile-reserver.svg" alt="">
        Réserver
        <img src="/images/ornements/etoile-reserver.svg" alt="">
      </RouterLink>

      <button class="navigation__panier" type="button" aria-haspopup="dialog" :aria-expanded="ui.miniPanier" @click="ouvrirMiniPanier">
        <img src="/images/icones/panier.svg" alt="" width="58" height="44">
        <span class="visuellement-cache">Panier, </span>
        <span v-show="nbLignes > 0" class="navigation__compteur">{{ nbLignes }}</span>
        <span class="visuellement-cache"> {{ nbLignes }} article(s)</span>
      </button>
      <button class="navigation__compte" :class="{ 'est-connecte': estConnecte }" type="button" aria-haspopup="dialog" :aria-expanded="panneau === 'compte'" @click="ouvrirPanneau('compte')">
        <span v-if="estConnecte" class="navigation__initiales" aria-hidden="true">{{ initiales }}</span>
        <img v-else src="/images/icones/compte.svg" alt="" width="24" height="24">
        <span class="visuellement-cache">Mon compte</span>
      </button>
      <div class="navigation__menu navigation__langues" :class="{ 'est-ouvert': menuOuvert === 'langue' }">
        <button class="navigation__langue" type="button" :aria-expanded="menuOuvert === 'langue'" aria-controls="menu-langues" @click="basculerMenu('langue')">
          <span class="visuellement-cache">Langue : <span translate="no">{{ langueCourte }}</span></span>
          <span class="navigation__langue-code" dir="ltr" aria-hidden="true" translate="no">
            <span v-if="ancienCodeLangue" :key="ancienCodeLangue" class="navigation__langue-lettres est-sortant">
              <span v-for="(caractere, index) in Array.from(ancienCodeLangue)" :key="index" :style="{ '--ordre-caractere': index }">{{ caractere }}</span>
            </span>
            <span :key="langueCourte" class="navigation__langue-lettres" :class="{ 'est-entrant': langueAnimee === langue }">
              <span v-for="(caractere, index) in Array.from(langueCourte)" :key="index" :style="{ '--ordre-caractere': index }">{{ caractere }}</span>
            </span>
          </span>
          <span class="navigation__langue-fleche" aria-hidden="true">▾</span>
          <span v-if="langueAnimee" :key="langueAnimee" class="navigation__langue-etincelles" aria-hidden="true" @animationend="terminerAnimationCodeLangue"></span>
        </button>
        <ul id="menu-langues" class="navigation__sous-menu" v-show="menuOuvert === 'langue'">
          <li v-for="l in langues" :key="l.code">
            <button type="button" :lang="l.html" translate="no" :aria-current="langue === l.code ? 'true' : undefined" @click="changerLangue(l)">{{ l.libelle }}</button>
          </li>
        </ul>
      </div>
      <RouterLink class="navigation__accessibilite" to="/accessibilite" :aria-current="route.path === '/accessibilite' ? 'page' : null">
        <img src="/images/icones/accessibilite.svg" alt="" width="58" height="44">
        <span class="visuellement-cache">Accessibilité : adapter l’affichage</span>
      </RouterLink>
    </header>

    <main id="contenu" ref="contenu">
      <RouterView v-slot="{ Component }">
        <component :is="Component" :key="route.fullPath" />
      </RouterView>
    </main>

    <MiniPanier />
    <MenuCompte :ouvert="panneau === 'compte'" @fermer="panneau = null" />
    <ChoisirArticle />
    <p class="visuellement-cache" role="status" aria-live="polite">{{ ui.annonce }}</p>

    <button class="retour-haut" :class="{ 'est-visible': retourHautVisible }" type="button"
            :tabindex="retourHautVisible ? 0 : -1" :aria-hidden="retourHautVisible ? undefined : 'true'" @click="revenirEnHaut">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>
      <span class="visuellement-cache">Revenir en haut de la page</span>
    </button>

    <footer class="pied-de-page">
      <div class="pied-de-page__cadre">
        <img class="pied-de-page__logo" src="/images/logo-uranie.webp" alt="URANIE" width="145" height="69">
        <p class="pied-de-page__slogan">Le ciel se partage.</p>

        <nav class="pied-de-page__colonne" aria-labelledby="pied-visiter">
          <h2 id="pied-visiter">Visiter</h2>
          <ul>
            <li><RouterLink to="/infos-pratiques">Informations pratiques</RouterLink></li>
            <li><RouterLink to="/contact">Contact</RouterLink></li>
            <li><RouterLink to="/faq">FAQ</RouterLink></li>
          </ul>
        </nav>
        <nav class="pied-de-page__colonne" aria-labelledby="pied-a-propos">
          <h2 id="pied-a-propos">À propos du site</h2>
          <ul>
            <li><RouterLink to="/mentions-legales">Mentions légales</RouterLink></li>
            <li><RouterLink to="/cgv">CGV</RouterLink></li>
            <li><RouterLink to="/confidentialite">RGPD</RouterLink></li>
            <li><RouterLink to="/cookies">Cookies</RouterLink></li>
            <li><RouterLink to="/accessibilite#declaration">Déclaration d’accessibilité</RouterLink></li>
          </ul>
        </nav>
        <nav class="pied-de-page__colonne" aria-labelledby="pied-reseaux">
          <h2 id="pied-reseaux">Suivez Uranie</h2>
          <ul>
            <li><a href="#">Instagram&nbsp; ↗</a></li>
            <li><a href="#">Facebook&nbsp; ↗</a></li>
            <li><a href="#">YouTube&nbsp; ↗</a></li>
          </ul>
        </nav>

        <p class="pied-de-page__copyright">© URANIE · Planétarium</p>
      </div>
    </footer>
  </div>
</template>
