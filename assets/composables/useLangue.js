/* Traduction du site : les pages sont écrites en français ; dans une autre langue, les textes affichés
   (nœuds texte, aria-label, placeholder, alt, title, titre de l'onglet) sont remplacés à la volée
   à partir du dictionnaire assets/i18n/<langue>.json. Un MutationObserver suit les mises à jour de Vue.
   Les nombres sont gérés par « # » : « 3 places restantes » utilise la clé « # places restantes ». */
import { computed, ref } from 'vue'

export const LANGUES = [
  { code: 'fr', court: 'FR', libelle: 'Français', html: 'fr' },
  { code: 'en', court: 'EN', libelle: 'English', html: 'en' },
  { code: 'es', court: 'ES', libelle: 'Español', html: 'es' },
  { code: 'pt', court: 'PT', libelle: 'Português', html: 'pt-PT' },
  { code: 'it', court: 'IT', libelle: 'Italiano', html: 'it' },
  { code: 'de', court: 'DE', libelle: 'Deutsch', html: 'de' },
  { code: 'zh', court: '中文', libelle: '中文（普通话）', html: 'zh-Hans' },
  { code: 'yue', court: '粵', libelle: '粵語（廣東話）', html: 'yue-Hant-HK' },
  { code: 'ja', court: 'JA', libelle: '日本語', html: 'ja' },
  { code: 'ko', court: 'KO', libelle: '한국어', html: 'ko' },
  { code: 'ar', court: 'AR', libelle: 'العربية', html: 'ar', rtl: true },
]
const CLE = 'uranie-langue'
const dictionnaires = import.meta.glob('../i18n/*.json', { import: 'default' })

export const langue = ref('fr')
export const locale = computed(() => LANGUES.find(({ code }) => code === langue.value).html)
let dico = null
let modeles = []
let observateur = null
let derniereDemande = 0
const originaux = new WeakMap() // nœud texte -> texte français d'origine
const attributsOriginaux = new WeakMap() // élément -> { attribut: texte français }
const ATTRIBUTS = ['aria-label', 'aria-roledescription', 'placeholder', 'alt', 'title']
const EXCLUS = 'script, style, [translate="no"], .notranslate'
const NOMBRE_CLE = /\d+(?:[.,]\d+)?/g
let titreOriginal = ''

const normaliser = (t) => t.replace(/\s+/g, ' ').trim()
const echapperRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const lireDico = (cle) => dico && Object.hasOwn(dico, cle) ? dico[cle] : undefined
const remplir = (modele, valeurs) => modele.replace(/\{(\d+)\}/g, (_, n) => valeurs[n - 1] ?? '')

/* Les dictionnaires repèrent les nombres avec # et les libellés variables avec ¤.
   Les indices dans les traductions permettent de déplacer les valeurs dans la phrase. */
export function traduireMessage(modele, ...valeurs) {
  const cible = lireDico(modele)
  let i = 0
  const francais = modele.replace(/[#¤]/g, () => '{' + (++i) + '}')
  return remplir(cible ?? francais, valeurs)
}

function traduireCle(cle, fragments) {
  const exacte = lireDico(cle)
  if (exacte !== undefined) return exacte
  const nombres = cle.match(NOMBRE_CLE)
  if (nombres) {
    const cible = lireDico(cle.replace(NOMBRE_CLE, '#'))
    if (cible !== undefined) return remplir(cible, nombres)
  }
  if (!fragments) return cle

  for (const { motif, cible, champs } of modeles) {
    const correspondance = cle.match(motif)
    if (correspondance) {
      return remplir(cible, champs.map((champ, i) => {
        const valeur = correspondance[i + 1]
        return champ === '¤' ? traduireCle(valeur, false) : valeur
      }))
    }
  }

  const marque = cle.match(/^([✦⚠]\s+)(.+)$/u)
  if (marque) return marque[1] + traduireCle(marque[2], false)
  return cle.split(/( [·;] )/).map((partie) => traduireCle(partie, false)).join('')
}

export function traduire(texte) {
  if (!dico) return texte
  const cle = normaliser(texte)
  if (!cle) return texte
  const t = traduireCle(cle, true)
  if (t === cle) return texte
  const debut = texte.match(/^\s*/)[0]
  const fin = texte.match(/\s*$/)[0]
  return debut + t + fin
}

function traduireNoeud(n) {
  if (n.nodeType === Node.TEXT_NODE) {
    const parent = n.parentElement
    if (!parent || parent.closest(EXCLUS)) return
    const actuel = n.nodeValue
    let origine = originaux.get(n)
    // Vue a réécrit le texte (nouvelle valeur française) : on repart de cette valeur
    if (origine === undefined || (actuel !== origine && actuel !== n.__traduit)) origine = actuel
    originaux.set(n, origine)
    const cible = dico ? traduire(origine) : origine
    n.__traduit = cible
    if (actuel !== cible) {
      // Une option sans value transmet son libellé. Conserver la valeur française du formulaire.
      if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.setAttribute('value', parent.value)
      n.nodeValue = cible
    }
  } else if (n.nodeType === Node.ELEMENT_NODE) {
    if (n.matches(EXCLUS)) return
    traduireAttributs(n)
    for (const enfant of n.childNodes) traduireNoeud(enfant)
  }
}
function traduireAttributs(el) {
  if (el.closest(EXCLUS)) return
  let memo = attributsOriginaux.get(el)
  for (const a of ATTRIBUTS) {
    if (!el.hasAttribute(a)) continue
    const actuel = el.getAttribute(a)
    if (!memo) { memo = {}; attributsOriginaux.set(el, memo) }
    if (memo[a] === undefined || (actuel !== memo[a] && actuel !== memo[`${a}:t`])) memo[a] = actuel
    const cible = dico ? traduire(memo[a]) : memo[a]
    memo[`${a}:t`] = cible
    if (actuel !== cible) el.setAttribute(a, cible)
  }
}

function traduireTitre() {
  const t = document.title
  if (t !== document.__titreTraduit) titreOriginal = t
  const cible = dico ? traduire(titreOriginal) : titreOriginal
  document.__titreTraduit = cible
  if (t !== cible) document.title = cible
}

function observer() {
  observateur?.disconnect()
  observateur = new MutationObserver((mutations) => {
    observateur.disconnect() // évite de traiter nos propres changements
    for (const m of mutations) {
      if (m.type === 'characterData') traduireNoeud(m.target)
      else if (m.type === 'attributes') traduireAttributs(m.target)
      else m.addedNodes.forEach(traduireNoeud)
    }
    traduireTitre()
    brancher()
  })
  brancher()
}
function brancher() {
  observateur.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTS })
  observateur.observe(document.head.querySelector('title') ?? document.head, { subtree: true, childList: true, characterData: true })
}

const POLICES = {
  zh: 'Noto+Sans+SC:wght@400;600;700', yue: 'Noto+Sans+HK:wght@400;600;700', ja: 'Noto+Sans+JP:wght@400;600;700',
  ko: 'Noto+Sans+KR:wght@400;600;700', ar: 'Noto+Sans+Arabic:wght@400;600;700|Noto+Naskh+Arabic:wght@500;700',
}
function chargerPolice(code) {
  if (!POLICES[code] || document.getElementById(`police-${code}`)) return
  const lien = document.createElement('link')
  lien.id = `police-${code}`
  lien.rel = 'stylesheet'
  lien.href = `https://fonts.googleapis.com/css2?${POLICES[code].split('|').map((f) => `family=${f}`).join('&')}&display=swap`
  document.head.append(lien)
}

export async function choisirLangue(code, transition) {
  const l = LANGUES.find((x) => x.code === code) ?? LANGUES[0]
  const demande = ++derniereDemande
  const nouveauDico = l.code === 'fr' ? null : await dictionnaires[`../i18n/${l.code}.json`]?.().catch(() => null)
  if (demande !== derniereDemande || (l.code !== 'fr' && !nouveauDico)) return false
  const changement = langue.value !== l.code

  const appliquer = () => {
    if (demande !== derniereDemande) return false
    appliquerLangue(l, nouveauDico)
    return changement
  }
  return changement && transition ? transition(appliquer) : appliquer()
}

function appliquerLangue(l, nouveauDico) {
  dico = nouveauDico
  modeles = Object.entries(dico ?? {}).filter(([cle]) => cle.includes('¤') && /\p{L}{2,}/u.test(cle) && cle !== '¤ sur ¤')
    .sort(([a], [b]) => b.length - a.length)
    .map(([cle, cible]) => {
      const parties = cle.split(/([#¤])/)
      const champs = parties.filter((p) => p === '#' || p === '¤')
      const motif = new RegExp('^' + parties.map((p) =>
        p === '#' ? '(' + NOMBRE_CLE.source + ')' : p === '¤' ? '(.+?)' : echapperRegex(p)
      ).join('') + '$', 'u')
      return { motif, cible, champs }
    })
  langue.value = l.code
  try { localStorage.setItem(CLE, l.code) } catch { /* stockage indisponible */ }
  const racine = document.documentElement
  racine.lang = l.html
  racine.dir = l.rtl ? 'rtl' : 'ltr'
  racine.dataset.langue = l.code
  chargerPolice(l.code)
  observateur?.disconnect()
  traduireNoeud(document.body)
  traduireTitre()
  if (observateur) brancher()
  else observer()
}

/* Au démarrage (après l'hydratation de Vue) : langue mémorisée, sinon celle du navigateur si elle est proposée */
export function initialiserLangue() {
  let memo
  try { memo = localStorage.getItem(CLE) } catch { /* stockage indisponible */ }
  const navigateur = navigator.languages?.length ? navigator.languages : [navigator.language]
  const devinee = navigateur.map((tag) => {
    const x = tag.toLowerCase()
    return /^zh-(?:hant-)?(?:hk|mo)(?:-|$)/.test(x) ? 'yue' : LANGUES.find((l) => l.code === x.split('-')[0])?.code
  }).find(Boolean)
  const code = memo ?? devinee ?? 'fr'
  if (code !== 'fr') return choisirLangue(code)
}
