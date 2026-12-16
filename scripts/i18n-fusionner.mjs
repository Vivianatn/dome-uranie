/* Applique les lots traduits aux dictionnaires existants.
   Les valeurs variables sont repérées par {1}, {2}, etc. dans la traduction. */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'

const source = readdirSync('assets/i18n/source').flatMap((f) => JSON.parse(readFileSync(`assets/i18n/source/${f}`, 'utf8')))
const langues = readdirSync('assets/i18n', { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'source').map((d) => d.name)
for (const code of langues) {
  const lots = readdirSync(`assets/i18n/${code}`).filter((f) => /^lot-\d+\.json$/.test(f)).sort()
  if (!lots.length) continue
  const chemin = `assets/i18n/${code}.json`
  const dico = new Map(Object.entries(existsSync(chemin) ? JSON.parse(readFileSync(chemin, 'utf8')) : {}))
  for (const f of lots) {
    const ajouts = JSON.parse(readFileSync(`assets/i18n/${code}/${f}`, 'utf8'))
    for (const [cle, valeur] of Object.entries(ajouts)) {
      if (typeof valeur !== 'string' || !valeur.trim()) continue
      const attendu = cle.match(/[#¤]/g)?.length ?? 0
      let numero = 0
      const cible = attendu && !/\{\d+\}/.test(valeur)
        ? valeur.replace(/[#¤]/g, () => '{' + (++numero) + '}')
        : valeur
      const indices = [...cible.matchAll(/\{(\d+)\}/g)].map((m) => Number(m[1])).sort((a, b) => a - b)
      if (indices.length !== attendu || indices.some((n, i) => n !== i + 1)) {
        console.warn(`${code}/${f} : marqueurs invalides pour « ${cle} »`)
        continue
      }
      dico.set(cle, cible)
    }
  }
  const sortie = Object.fromEntries([...dico].sort(([a], [b]) => a.localeCompare(b, 'fr')))
  writeFileSync(chemin, JSON.stringify(sortie, null, 2) + '\n')
  const manquantes = source.filter((cle) => !dico.has(cle)).length
  console.log(`${code} : ${dico.size} traductions, ${manquantes} chaînes du lot source sans correspondance`)
}
