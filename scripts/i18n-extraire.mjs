/* Extrait tous les textes français du site dans assets/i18n/source/*.json (lots de 450) pour la traduction.
   Sources : pages pré-rendues (texte + aria-label/placeholder/alt/title), chaînes des scripts Vue/JS,
   données (catalogue, séances) et messages d'erreur de l'API. Les nombres sont remplacés par « # ». */
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const textes = new Set()
const normaliser = (t) => t.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
const decoder = (t) => t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, '’').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
const utile = (t) => /\p{L}{2,}/u.test(t) && !/^(https?:|\/|#|[\w-]+\.(jpg|png|svg|webp|json))/.test(t) && !/^[\w.-]+@[\w.-]+$/.test(t)
function ajouter(brut) {
  const t = normaliser(decoder(brut))
  if (!t || t.length > 1200 || !utile(t)) return
  textes.add(t)
  if (/\d/.test(t)) textes.add(t.replace(/\d+(?:[.,]\d+)?/g, '#'))
}

// 1. Pages pré-rendues
for (const f of readdirSync('public/prerender')) {
  const h = readFileSync(join('public/prerender', f), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
  for (const m of h.matchAll(/>([^<>]+)</g)) ajouter(m[1])
  for (const m of h.matchAll(/\s(?:aria-label|placeholder|alt|title|data-titre)="([^"]+)"/g)) ajouter(m[1])
  const titre = h.match(/<title>([^<]+)<\/title>/)
  if (titre) ajouter(titre[1])
}

// 2. Chaînes des scripts (messages, libellés calculés) : chaînes simples, hors imports/chemins/classes
const fichiers = []
const parcourir = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const c = join(d, e.name); if (e.isDirectory()) { if (e.name !== 'i18n') parcourir(c) } else if (/\.(vue|js)$/.test(e.name)) fichiers.push(c) } }
parcourir('assets')
for (const f of fichiers) {
  let code = readFileSync(f, 'utf8')
  code = code.replace(/^\s*import .*$/gm, '')
  for (const m of code.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`([^`$]*)`/g)) {
    const s = (m[1] ?? m[2] ?? m[3] ?? '').replace(/\\'/g, "'")
    if (/\s/.test(s) && /[a-zàâçéèêëîïôûùüÿœ’]/i.test(s) && !/[{}<>=;]|=>|\(\)|^[\w-]+( [\w-]+)*$/.test(s.replace(/[’'«»…,.!?:]/g, '')) ) ajouter(s)
    else if (/[àâçéèêëîïôûùüœ’«»]/.test(s) && !/[{}<>=;]/.test(s)) ajouter(s)
  }
  // morceaux de texte des gabarits contenant des interpolations : « {{ x }} billets » -> « billets »
  for (const m of code.matchAll(/\}\}([^<{]+)/g)) ajouter(m[1])
  for (const m of code.matchAll(/>([^<{]+)\{\{/g)) ajouter(m[1])
}

// 3. Données partagées
const donnees = (o) => { if (typeof o === 'string') ajouter(o); else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => { if (!['id', 'rayon'].includes(k)) donnees(v) }) }
donnees(JSON.parse(readFileSync('assets/data/catalogue.json', 'utf8')))
donnees(JSON.parse(readFileSync('assets/data/seances.json', 'utf8')))

// 4. Messages de l'API (PHP)
for (const f of ['src/Controller/ApiController.php', 'src/Service/Caisse.php', 'src/Controller/ErreurController.php']) {
  for (const m of readFileSync(f, 'utf8').matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)) {
    const s = (m[1] ?? m[2] ?? '').replace(/\{?\$[\w>-]+\}?/g, '#')
    if (/\s/.test(s) && /[àâçéèêëîïôûùüœ’]/.test(s)) ajouter(s)
  }
}

const liste = [...textes].sort((a, b) => a.localeCompare(b, 'fr'))
rmSync('assets/i18n/source', { recursive: true, force: true })
mkdirSync('assets/i18n/source', { recursive: true })
const TAILLE = 450
for (let i = 0; i * TAILLE < liste.length; i++) {
  writeFileSync(`assets/i18n/source/lot-${i + 1}.json`, JSON.stringify(liste.slice(i * TAILLE, (i + 1) * TAILLE), null, 1))
}
console.log(`${liste.length} textes, ${Math.ceil(liste.length / TAILLE)} lots, ${liste.join(' ').split(' ').length} mots`)
