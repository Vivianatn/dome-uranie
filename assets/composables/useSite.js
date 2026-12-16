/* URANIE · comportements communs (Vue)
   - Mise à l'échelle : la composition Figma (1440 px) occupe toute la largeur de l'écran
   - Ciel continu : tuiles (vitesse 0,3) + étoiles scintillantes + étoiles filantes + voile coloré (vitesse 0,5)
   - Navigation fixe : se masque en descendant, réapparaît en remontant
   - Contenu : fondu + montée de 24 px, cascade de 80 ms, déclenché à 80 % de l'écran
   - « Réduire les animations » (système ou réglage du site) */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

export const LARGEUR_MAQUETTE = 1440
export const SEUIL_ECHELLE = 1100

const CLE_ANIMATIONS = 'uranie-animations-reduites'

/* ---------- Réglage « Réduire les animations » (partagé entre les composants) ---------- */
export const animationsReduites = ref(false)
const mouvementSysteme = ref(false)

export function reduit() {
  return animationsReduites.value || mouvementSysteme.value
}

export function useAnimationsReduites() {
  onMounted(() => {
    animationsReduites.value = localStorage.getItem(CLE_ANIMATIONS) === '1'
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    mouvementSysteme.value = mq.matches
    mq.addEventListener('change', (e) => { mouvementSysteme.value = e.matches })
  })
  watch(animationsReduites, (valeur) => {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('animations-reduites', valeur)
    localStorage.setItem(CLE_ANIMATIONS, valeur ? '1' : '0')
  })
}

/* ---------- Mise à l'échelle pleine largeur ---------- */
export const echelle = ref(1)

/* Composition fixe mise à l'échelle (écrans larges) ou mise en page fluide (tablette, mobile, texte agrandi) */
export function appliquerEchelle() {
  const racine = document.documentElement
  const largeur = racine.clientWidth
  const taille = parseFloat(getComputedStyle(racine).getPropertyValue('--taille')) || 1
  const active = largeur >= SEUIL_ECHELLE && taille === 1
  echelle.value = active ? largeur / LARGEUR_MAQUETTE : 1
  racine.style.setProperty('--echelle', String(echelle.value))
  racine.classList.toggle('mise-a-echelle', active)
  racine.classList.toggle('fluide', !active)
}

export function useEchelle() {
  let observateur
  onMounted(() => {
    appliquerEchelle()
    observateur = new ResizeObserver(appliquerEchelle)
    observateur.observe(document.documentElement)
  })
  onBeforeUnmount(() => observateur?.disconnect())
}

/* ---------- Ciel étoilé ---------- */
// Températures stellaires (classes O/B → M), pondérées comme dans un vrai ciel
const COULEURS = [
  [155, 176, 255, 0.06], [170, 191, 255, 0.10], [202, 215, 255, 0.18], [248, 247, 255, 0.26],
  [255, 244, 234, 0.20], [255, 226, 190, 0.12], [255, 204, 150, 0.08],
]
function couleur() {
  const r = Math.random()
  let a = 0
  for (const c of COULEURS) { a += c[3]; if (r <= a) return c }
  return COULEURS[3]
}
const hasard = (min, max) => min + Math.random() * (max - min)
// magnitude : beaucoup d'étoiles faibles, très peu de brillantes (loi de puissance)
const eclat = () => Math.pow(Math.random(), 3.2)

export function useCiel(canvasRef, tuilesRef, voileRef) {
  let ctx = null
  let dpr = 1, larg = 0, haut = 0, champ = null, champH = 0
  let brillantes = [], filantes = [], prochaineFilante = 0, defilement = 0
  let image = 0, minuteur = 0

  function construireChamp() {
    const canvas = canvasRef.value
    larg = window.innerWidth; haut = window.innerHeight
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(larg * dpr); canvas.height = Math.round(haut * dpr)
    champH = Math.max(haut * 2, 1600)

    champ = document.createElement('canvas')
    champ.width = Math.round(larg * dpr); champ.height = Math.round(champH * dpr)
    const c = champ.getContext('2d')
    c.scale(dpr, dpr)

    // Bande de la Voie lactée : lueur diffuse en diagonale
    c.save()
    c.translate(larg * 0.5, champH * 0.5); c.rotate(-0.42)
    const bande = c.createLinearGradient(0, -260, 0, 260)
    bande.addColorStop(0, 'rgba(120,110,200,0)')
    bande.addColorStop(0.5, 'rgba(150,140,220,0.07)')
    bande.addColorStop(1, 'rgba(120,110,200,0)')
    c.fillStyle = bande; c.fillRect(-larg * 2, -260, larg * 4, 520)
    for (let n = 0; n < 26; n++) { // nuages de poussière lumineuse
      const gx = hasard(-larg, larg), gy = hasard(-150, 150), gr = hasard(60, 200)
      const g = c.createRadialGradient(gx, gy, 0, gx, gy, gr)
      const teinte = Math.random() < 0.5 ? '79,54,135' : '13,56,71'
      g.addColorStop(0, `rgba(${teinte},${hasard(0.06, 0.14).toFixed(3)})`)
      g.addColorStop(1, `rgba(${teinte},0)`)
      c.fillStyle = g; c.beginPath(); c.arc(gx, gy, gr, 0, Math.PI * 2); c.fill()
    }
    c.restore()

    // Étoiles fixes très faibles (densifiées le long de la bande)
    const total = Math.round(larg * champH / 900)
    for (let i = 0; i < total; i++) {
      let x = Math.random() * larg, y = Math.random() * champH
      if (Math.random() < 0.35) { // concentration dans la Voie lactée
        const t = hasard(-1, 1) * larg, d = (Math.random() + Math.random() + Math.random() - 1.5) * 170
        x = larg * 0.5 + t * Math.cos(-0.42) - d * Math.sin(-0.42)
        y = champH * 0.5 + t * Math.sin(-0.42) + d * Math.cos(-0.42)
        if (x < 0 || x > larg || y < 0 || y > champH) continue
      }
      const e = eclat(), col = couleur()
      c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(0.18 + e * 0.6).toFixed(3)})`
      c.beginPath(); c.arc(x, y, 0.25 + e * 0.75, 0, Math.PI * 2); c.fill()
    }

    // Étoiles brillantes qui scintillent (animées)
    brillantes = []
    const nb = Math.round(larg * champH / 14000)
    for (let j = 0; j < nb; j++) {
      const b = Math.pow(Math.random(), 2.2)
      brillantes.push({
        x: Math.random() * larg, y: Math.random() * champH, r: 0.7 + b * 1.5,
        c: couleur(), a: 0.45 + b * 0.55, f: hasard(0.4, 2.2), p: Math.random() * Math.PI * 2, s: b > 0.82,
      })
    }
    preparerSprites()
  }

  // Chaque étoile brillante est pré-rendue une fois (halo + cœur + aigrettes) : à chaque image,
  // un simple drawImage avec globalAlpha remplace la création de dégradés → aucune saccade
  function preparerSprites() {
    for (const s of brillantes) {
      const rayon = Math.ceil(s.r * 7) + 2, taille = rayon * 2
      const c = document.createElement('canvas')
      c.width = Math.ceil(taille * dpr); c.height = Math.ceil(taille * dpr)
      const g = c.getContext('2d')
      g.scale(dpr, dpr)
      const rgb = `${s.c[0]},${s.c[1]},${s.c[2]}`
      const halo = g.createRadialGradient(rayon, rayon, 0, rayon, rayon, s.r * 4.5)
      halo.addColorStop(0, `rgba(${rgb},0.55)`); halo.addColorStop(1, `rgba(${rgb},0)`)
      g.fillStyle = halo; g.beginPath(); g.arc(rayon, rayon, s.r * 4.5, 0, Math.PI * 2); g.fill()
      g.fillStyle = '#fff'; g.beginPath(); g.arc(rayon, rayon, s.r * 0.6, 0, Math.PI * 2); g.fill()
      if (s.s) { // aigrettes de diffraction des plus brillantes
        g.strokeStyle = `rgba(${rgb},0.35)`; g.lineWidth = 0.6
        const l = s.r * 7
        g.beginPath(); g.moveTo(rayon - l, rayon); g.lineTo(rayon + l, rayon); g.moveTo(rayon, rayon - l); g.lineTo(rayon, rayon + l); g.stroke()
      }
      s.sprite = c; s.demi = rayon
    }
  }

  function dessinerEtoile(s, y, t) {
    const scint = reduit() ? 1 : 0.72 + 0.28 * Math.sin(t * s.f + s.p) * Math.sin(t * s.f * 0.37 + s.p * 2)
    ctx.globalAlpha = Math.max(0, Math.min(1, s.a * scint))
    ctx.drawImage(s.sprite, s.x - s.demi, y - s.demi, s.demi * 2, s.demi * 2)
  }

  function lancerFilante(t) {
    const depuisGauche = Math.random() < 0.5
    filantes.push({
      x: hasard(larg * 0.1, larg * 0.9), y: hasard(0, haut * 0.5),
      vx: (depuisGauche ? 1 : -1) * hasard(700, 1100), vy: hasard(250, 450), debut: t, duree: hasard(0.6, 1.1),
    })
    prochaineFilante = t + hasard(5, 13)
  }

  function dessinerCiel(ms) {
    if (!ctx || !champ) return
    const canvas = canvasRef.value
    const t = ms / 1000
    const dec = reduit() ? 0 : defilement * 0.3
    ctx.globalAlpha = 1
    const off = ((dec % champH) + champH) % champH
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    // champ fixe répété verticalement
    ctx.drawImage(champ, 0, Math.round(-off * dpr))
    if (champH - off < haut) ctx.drawImage(champ, 0, Math.round((champH - off) * dpr))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    for (const s of brillantes) {
      let y = s.y - off
      if (y < -10) y += champH
      if (y > haut + 10) continue
      dessinerEtoile(s, y, t)
    }
    ctx.globalAlpha = 1
    if (!reduit()) {
      if (!prochaineFilante) prochaineFilante = t + hasard(2, 6)
      if (t > prochaineFilante) lancerFilante(t)
      filantes = filantes.filter((f) => {
        const k = (t - f.debut) / f.duree
        if (k > 1) return false
        const x = f.x + f.vx * (t - f.debut), y = f.y + f.vy * (t - f.debut)
        const lx = x - f.vx * 0.12, ly = y - f.vy * 0.12, alpha = Math.sin(Math.PI * k)
        const g = ctx.createLinearGradient(lx, ly, x, y)
        g.addColorStop(0, 'rgba(232,198,155,0)'); g.addColorStop(1, `rgba(255,248,235,${(0.9 * alpha).toFixed(3)})`)
        ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke()
        return true
      })
    }
  }

  // Les couches du fond sont déplacées par transform (composition GPU, sans repeindre l'écran) :
  // chaque couche dépasse de la hauteur d'une tuile et revient au début modulo cette hauteur
  const VOILE_H = 2400
  let tuileH = 4000
  function dimensionnerFonds() {
    const t = tuilesRef.value, v = voileRef.value
    if (t) { tuileH = Math.max(t.clientWidth, 1440) * 4000 / 1440; t.style.height = `calc(100% + ${Math.ceil(tuileH)}px)` }
    if (v) v.style.height = `calc(100% + ${VOILE_H}px)`
  }
  function positionnerFonds() {
    const r = reduit()
    const yt = r ? 0 : (defilement * 0.3) % tuileH
    const yv = r ? 0 : (defilement * 0.5) % VOILE_H
    if (tuilesRef.value) tuilesRef.value.style.transform = `translate3d(0, ${(-yt).toFixed(2)}px, 0)`
    if (voileRef.value) voileRef.value.style.transform = `translate3d(0, ${(-yv).toFixed(2)}px, 0)`
  }

  // Une seule boucle pour toutes les couches du fond : même position de défilement, même image
  function boucle(ms) {
    defilement = window.scrollY
    positionnerFonds()
    dessinerCiel(ms)
    image = reduit() ? 0 : requestAnimationFrame(boucle)
  }

  function demarrer() {
    cancelAnimationFrame(image)
    defilement = window.scrollY
    positionnerFonds()
    if (reduit()) { image = 0; dessinerCiel(performance.now()) } else image = requestAnimationFrame(boucle)
  }

  function auRedimensionnement() {
    clearTimeout(minuteur)
    minuteur = setTimeout(() => { construireChamp(); dimensionnerFonds(); positionnerFonds(); dessinerCiel(performance.now()) }, 150)
  }

  onMounted(() => {
    ctx = canvasRef.value.getContext('2d')
    defilement = window.scrollY
    construireChamp()
    dimensionnerFonds()
    demarrer()
    window.addEventListener('resize', auRedimensionnement)
  })
  watch([animationsReduites, mouvementSysteme], demarrer)
  onBeforeUnmount(() => {
    cancelAnimationFrame(image)
    clearTimeout(minuteur)
    window.removeEventListener('resize', auRedimensionnement)
  })
}

/* ---------- Navigation masquée au défilement ---------- */
export function useNavigationMasquee() {
  const masquee = ref(false)
  let dernierY = 0
  function auDefilement() {
    const y = window.scrollY
    if (y > 120 && y > dernierY + 4) masquee.value = true
    else if (y < dernierY - 4 || y <= 120) masquee.value = false
    dernierY = y
  }
  onMounted(() => {
    dernierY = window.scrollY
    window.addEventListener('scroll', auDefilement, { passive: true })
  })
  onBeforeUnmount(() => window.removeEventListener('scroll', auDefilement))
  return masquee
}

/* ---------- Apparition du contenu ---------- */
const CIBLES = 'main > section > *, main > .carte, main > section > div > *, .apparait'
const EXCLUS = '[aria-hidden="true"], .decor-coin, .a-propos__etoile, .a-propos__aureole, .accueil-hero__cadre, [data-collant], [data-cascade]'

export function useApparitions(route) {
  let obs
  function preparer(el, delai) {
    el.classList.add('apparition')
    el.classList.remove('est-visible')
    el.style.setProperty('--delai', `${delai}ms`)
    obs.observe(el)
  }
  function initialiser() {
    obs?.disconnect()
    if (!('IntersectionObserver' in window)) return
    obs = new IntersectionObserver((entrees) => {
      for (const e of entrees) {
        if (e.isIntersecting) { e.target.classList.add('est-visible'); obs.unobserve(e.target) }
      }
    }, { rootMargin: '0px 0px 15% 0px' })
    for (const el of document.querySelectorAll(CIBLES)) {
      if (el.closest('.en-tete-page') && el.classList.contains('decor-separateur')) continue
      if (el.matches(EXCLUS) || el.closest('[data-cascade]')) continue
      const rang = Array.prototype.indexOf.call(el.parentElement.children, el)
      preparer(el, Math.min(rang, 6) * 50)
    }
    // Cascades particulières : fiches du catalogue (40 ms), pastilles du calendrier (20 ms par jour)
    for (const groupe of document.querySelectorAll('[data-cascade]')) {
      const pas = Number(groupe.dataset.cascade) || 80
      const cibles = groupe.dataset.cascadeCibles ? groupe.querySelectorAll(groupe.dataset.cascadeCibles) : groupe.children
      Array.prototype.forEach.call(cibles, (el, i) => preparer(el, Math.min(i, 40) * pas))
    }
  }
  watch(() => route.fullPath, initialiser, { flush: 'post' })
  onMounted(initialiser)
  onBeforeUnmount(() => obs?.disconnect())
}

/* ---------- Fond de la navigation : bleu nuit 78 % + flou dès 40 px ---------- */
export function useNavigationDefilee() {
  const defilee = ref(false)
  const maj = () => { defilee.value = window.scrollY > 40 }
  onMounted(() => { maj(); window.addEventListener('scroll', maj, { passive: true }) })
  onBeforeUnmount(() => window.removeEventListener('scroll', maj))
  return defilee
}

/* ---------- Parallaxe par couches (annotations Figma) ----------
   Couche 1 · voiles colorés   : vitesse 0,5 + fondu à l'entrée (30 % de l'écran)
   Couche 2 · décor            : vitesse 0,6, décalage ±40 px (±30 px coins), rosaces/auréoles 0 → 8°,
                                 frises et séparateurs dessinés à l'entrée (1,2 s)
   Couche 4 · mascottes        : vitesse 1,2, flottement ±8 px / 4 s, entrée glissée de 60 px
   Couche 4 · planètes         : vitesse 1,15, rotation 0 → 12°, flottement ±6 px
   Images en cadre             : image intérieure à 0,85, zoom 1,10 → 1,00
   Éléments collants           : [data-collant] (+ data-collant-fin) sous la navigation
   Espace enfants              : amplitudes réduites de moitié */
const SANS_TEXTE = (el) => el.tagName === 'IMG' || el.tagName === 'svg' || el.textContent.trim() === ''
const HORS = '.navigation, .pied-de-page, a, button, label, .bouton-dore, .bouton-contour'

function nombre(v) { const n = parseFloat(v); return Number.isFinite(n) ? n : 0 }
const borne = (v, min, max) => Math.min(max, Math.max(min, v))
const adoucir = (k) => 1 - Math.pow(1 - k, 3)

function classer(el) {
  const c = typeof el.className === 'string' ? el.className : (el.getAttribute('class') || '')
  const src = el.getAttribute('src') || ''
  if (el.closest(HORS)) return null
  if (el.closest('[data-sans-parallaxe]') && !el.hasAttribute('data-couche')) return null
  if (el.dataset.couche) return el.dataset.couche
  if (/(^|[\s_-])voile/.test(c) && !/diplome__voile|ciel__voile/.test(c)) return 'voile'
  if (/bulle/.test(c) || !SANS_TEXTE(el)) return null
  if (/mascotte/.test(c) || src.includes('/mascottes/')) return 'mascotte'
  if (/astre-image/.test(c)) return 'orbite'
  if (/illustration/.test(c)) return null
  if (/planete(?!s?__)|saturne|(^|\s)astre(\s|$)|ciel-entete__planetes/.test(c) || src.includes('/planetes/')) return 'planete'
  if (/separateur/.test(c)) return 'trace' // dessiné à l'entrée, sans décalage (reste aligné sur son titre)
  // le décor ne bouge que s'il est posé sur la section (jamais à l'intérieur d'un bloc de texte)
  const p = el.parentElement
  const libre = p && (p.matches('main, section, [class*="decor"]') || p.textContent.trim() === '')
  if (!libre) return null
  if (/aureole|rosace|__rose(\s|$)|rose-des-vents/.test(c)) return 'rosace'
  if (/decor-coin/.test(c)) return 'coin'
  if (/frise|separateur|filigrane|ornement/.test(c) || src.includes('/ornements/') || src.includes('etagere')) return 'decor'
  return null
}

export function useParallaxe(route) {
  let elements = [], collants = [], traces = [], cadres = [], chemins = []
  let image = 0, obsTrace, obsTaille, minuteur = 0, debut = 0

  const vh = () => window.innerHeight

  function zoomDe(el) {
    const ref = el.closest('section') || el.closest('main')
    if (!ref || !ref.offsetWidth) return echelle.value || 1
    return ref.getBoundingClientRect().width / ref.offsetWidth || 1
  }

  function mesurer() {
    const y = window.scrollY
    for (const e of [...elements, ...cadres, ...collants]) {
      e.el.style.translate = e.base.translate === 'none' ? '' : e.base.translate
      if (e.type !== 'cadre') e.el.style.rotate = ''
      else e.el.style.scale = ''
    }
    for (const e of [...elements, ...cadres, ...collants]) {
      const r = e.el.getBoundingClientRect()
      e.haut = y + r.top; e.h = r.height; e.x = r.left + r.width / 2
      e.z = zoomDe(e.el)
      if (e.type === 'collant') {
        const fin = e.fin ? document.querySelector(e.fin) : e.el.closest('section')
        const rf = (fin || e.el.parentElement).getBoundingClientRect()
        e.finBas = y + rf.bottom
      }
    }
    if (!image) image = requestAnimationFrame(boucle)
  }

  function initialiser() {
    cancelAnimationFrame(image); image = 0
    obsTrace?.disconnect()
    for (const e of [...elements, ...cadres, ...collants]) {
      e.el.style.translate = ''; e.el.style.rotate = ''; e.el.style.scale = ''; e.el.style.opacity = ''; e.el.style.willChange = ''
    }
    for (const el of chemins) el.style.clipPath = ''
    elements = []; collants = []; cadres = []; traces = []
    chemins = [...document.querySelectorAll('main [data-trace-defilement]')]
    const main = document.querySelector('main')
    if (!main) return
    const enfants = document.body.classList.contains('page-enfants') ? 0.5 : 1

    for (const el of main.querySelectorAll('*')) {
      const type = classer(el)
      if (!type) continue
      if (type === 'trace') { if (!el.matches('.separateur-ou')) traces.push(el); continue }
      // pas d'imbrication : un élément déjà animé emporte ses descendants
      if (elements.some((e) => e.el.contains(el))) continue
      const cs = getComputedStyle(el)
      const base = { translate: cs.translate, rotate: nombre(cs.rotate) }
      const e = { el, type, base, phase: Math.random() * Math.PI * 2, enfants }
      if (type === 'voile') Object.assign(e, { vitesse: 0.5, ampl: 80 })
      else if (type === 'decor') Object.assign(e, { vitesse: 0.6, ampl: 40 })
      else if (type === 'coin') Object.assign(e, { vitesse: 0.6, ampl: 30 })
      else if (type === 'rosace') Object.assign(e, { vitesse: 0.6, ampl: 40, tour: el.closest('.cal-rebours') ? 20 : el.closest('.adu-iss') ? 10 : 8 })
      else if (type === 'mascotte') Object.assign(e, { vitesse: 1.2, ampl: 40, flotte: 8, entree: true })
      else if (type === 'planete') Object.assign(e, { vitesse: 1.15, ampl: 40, flotte: 6, tour: 12 })
      else if (type === 'lateral') Object.assign(e, { vitesse: 0.9, ampl: 40 })
      else if (type === 'orbite') Object.assign(e, { vitesse: 1, ampl: 0, orbite: 30 })
      // un visuel coupé par le bord du site (ex. Saturne de l'accueil) ne doit pas tourner :
      // la rotation inclinerait la coupe et ferait apparaître la fin de l'image
      if (e.tour) {
        const rm = main.getBoundingClientRect(), re = el.getBoundingClientRect()
        if (re.left <= rm.left + 2 || re.right >= rm.right - 2) e.tour = 0
      }
      elements.push(e)
      el.style.willChange = e.tour ? 'translate, rotate' : 'translate'
      if (/frise/.test(el.getAttribute('class') || '') || (el.getAttribute('src') || '').includes('etagere')) {
        if (!el.matches('.separateur-ou, .cal-frise-temps')) traces.push(el)
      }
    }

    // Image intérieure des cadres (arches, médaillons) : vitesse 0,85 + zoom 1,1 → 1
    for (const img of main.querySelectorAll('img, .image-a-integrer > span')) {
      if (classer(img) || img.closest(HORS) || img.closest('[data-sans-parallaxe]')) continue
      const parent = img.parentElement
      const pcs = getComputedStyle(parent)
      if (pcs.overflow === 'visible' && pcs.overflowX === 'visible') continue
      if (img.offsetWidth < parent.clientWidth * 0.9 || img.offsetHeight < parent.clientHeight * 0.9 || parent.clientHeight < 120) continue
      cadres.push({ el: img, type: 'cadre', base: { translate: getComputedStyle(img).translate } })
      img.style.willChange = 'translate, scale'
    }

    for (const el of main.querySelectorAll('[data-collant]')) {
      collants.push({ el, type: 'collant', fin: el.dataset.collantFin, base: { translate: getComputedStyle(el).translate } })
    }

    if (!reduit() && 'IntersectionObserver' in window) {
      obsTrace = new IntersectionObserver((entrees) => {
        for (const x of entrees) if (x.isIntersecting) { x.target.classList.add('est-trace'); obsTrace.unobserve(x.target) }
      }, { rootMargin: '0px 0px 15% 0px' })
      for (const el of traces) {
        el.classList.add('trace-entree')
        el.classList.toggle('trace-entree--vertical', el.offsetHeight > el.offsetWidth * 1.5)
        el.classList.remove('est-trace')
        obsTrace.observe(el)
      }
    }
    debut = performance.now()
    mesurer()
  }

  function deplacement(e, dy) {
    const b = e.base.translate
    if (!b || b === 'none') return `0px ${dy.toFixed(2)}px`
    const [bx, by = '0px'] = b.split(' ')
    return `${bx} calc(${by} + ${dy.toFixed(2)}px)`
  }

  function boucle(ms) {
    image = 0
    // parallaxe et éléments collants : composition ordinateur uniquement (mise en page mobile en flux)
    const r = reduit() || !document.documentElement.classList.contains('mise-a-echelle')
    const y = window.scrollY, h = vh(), t = (ms - debut) / 1000
    // toutes les lectures de mise en page d'abord, les écritures ensuite (pas de recalcul forcé)
    const nav = document.querySelector('.navigation')
    const basNav = nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0
    const rectsChemins = chemins.map((el) => el.getBoundingClientRect())
    for (const e of elements) {
      if (e.entree && e.depart == null && e.sensLu == null) {
        const cote = e.el.closest('section') || document.querySelector('main')
        const rc = cote.getBoundingClientRect()
        e.sensLu = e.x < rc.left + rc.width / 2 ? -1 : 1
      }
    }

    for (const e of elements) {
      const top = e.haut - y, bas = top + e.h
      if (bas < -400 || top > h + 400) continue
      if (r) { e.el.style.translate = ''; e.el.style.rotate = ''; e.el.style.opacity = ''; continue }
      const d = top + e.h / 2 - h / 2 // distance visuelle au centre de l'écran
      const k = e.enfants
      let dy = borne((d * (e.vitesse - 1)) / e.z, -e.ampl * k, e.ampl * k)
      if (e.flotte) dy += Math.sin((t / 4) * Math.PI * 2 + e.phase) * e.flotte * k
      let dx = 0
      const progres = borne((h - top) / (h + e.h), 0, 1)
      if (e.orbite) dx = (progres - 0.5) * 2 * e.orbite * k
      if (e.entree) {
        if (e.depart == null && top < h * 0.8 && bas > 0) {
          e.depart = t
          e.sens = e.sensLu ?? 1
        }
        if (e.depart == null) { e.el.style.opacity = '0'; continue }
        const a = borne((t - e.depart) / 0.9, 0, 1)
        dx += e.sens * 60 * (1 - adoucir(a))
        e.el.style.opacity = a < 1 ? String(adoucir(a)) : ''
      }
      e.el.style.translate = dx ? `${dx.toFixed(2)}px ${dy.toFixed(2)}px` : deplacement(e, dy)
      if (e.tour) e.el.style.rotate = `${(e.base.rotate + progres * e.tour * k).toFixed(3)}deg`
      if (e.type === 'voile') {
        const entree = borne((h - top) / (h * 0.3), 0, 1), sortie = borne(bas / (h * 0.3), 0, 1)
        e.el.style.opacity = String(Math.min(entree, sortie))
      }
    }

    for (const e of cadres) {
      const top = e.haut - y
      if (top + e.h < -200 || top > h + 200) continue
      if (r) { e.el.style.translate = ''; e.el.style.scale = ''; continue }
      const progres = borne((h - top) / (h + e.h), 0, 1)
      const s = 1.1 - 0.1 * progres
      const marge = ((s - 1) / 2) * (e.h / e.z)
      const d = top + e.h / 2 - h / 2
      e.el.style.scale = s.toFixed(4)
      e.el.style.translate = `0px ${borne((d * -0.15) / e.z, -marge, marge).toFixed(2)}px`
    }

    for (const e of collants) {
      if (r) { e.el.style.translate = ''; e.el.classList.remove('est-colle'); continue }
      const voulu = basNav + 16 * e.z
      const dy = borne(y + voulu - e.haut, 0, Math.max(0, e.finBas - e.haut - e.h - 16 * e.z))
      e.el.style.translate = deplacement(e, dy / e.z)
      e.el.classList.toggle('est-colle', dy > 0)
    }

    // Tracés dessinés au défilement (chemin du trésor) : révélés de gauche à droite
    for (const [i, el] of chemins.entries()) {
      const rc = rectsChemins[i]
      const p = borne((h * 0.85 - rc.top) / (h * 0.5), 0, 1)
      el.style.clipPath = r || p >= 1 ? '' : `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`
    }

    if (!r && (elements.length || cadres.length)) image = requestAnimationFrame(boucle)
  }

  const relancer = () => { if (!image) image = requestAnimationFrame(boucle) }
  const remesurer = () => { clearTimeout(minuteur); minuteur = setTimeout(mesurer, 120) }

  onMounted(() => {
    window.addEventListener('scroll', relancer, { passive: true })
    window.addEventListener('resize', remesurer)
    window.addEventListener('load', remesurer)
    obsTaille = new ResizeObserver(remesurer)
    const main = document.querySelector('main')
    if (main) obsTaille.observe(main)
    setTimeout(initialiser, 50)
  })
  watch(() => route.fullPath, () => setTimeout(initialiser, 50), { flush: 'post' })
  watch([animationsReduites, mouvementSysteme], initialiser)
  onBeforeUnmount(() => {
    cancelAnimationFrame(image); clearTimeout(minuteur)
    obsTrace?.disconnect(); obsTaille?.disconnect()
    window.removeEventListener('scroll', relancer)
    window.removeEventListener('resize', remesurer)
    window.removeEventListener('load', remesurer)
  })
}

/* ---------- Puces de filtre sans état Vue (un seul choix par groupe) ---------- */
export function useFiltresSimples() {
  function auClic(e) {
    const b = e.target instanceof Element ? e.target.closest('.filtres button[aria-pressed]') : null
    if (!b || b.closest('[data-vue-filtres]')) return
    const groupe = b.closest('.filtres')
    if (groupe.hasAttribute('data-multiple')) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); return }
    for (const x of groupe.querySelectorAll('button[aria-pressed]')) x.setAttribute('aria-pressed', String(x === b))
  }
  onMounted(() => document.addEventListener('click', auClic))
  onBeforeUnmount(() => document.removeEventListener('click', auClic))
}
