import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

/* Empreinte du contenu en paramètre d'URL : le navigateur recharge la feuille de style et le script
   dès qu'ils changent, sans servir une ancienne copie en cache */
const empreinte = async (chemin) => createHash('sha256').update(await readFile(resolve(chemin))).digest('hex').slice(0, 10)
const versionCss = await empreinte('public/css/uranie.css')

const serverEntry = pathToFileURL(resolve('var/vue-ssr/entry-server.js')).href
const { prerenderRoutes, renderPage } = await import(serverEntry)
const outputDirectory = resolve('public/prerender')

await mkdir(outputDirectory, { recursive: true })

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

for (const route of prerenderRoutes) {
  const { html, title, bodyClass } = await renderPage(route.path)
  // Pages d’erreur : le contrôleur Symfony remplace les jetons %…_JSON% (code incident, retour prévu).
  const scriptErreur = route.erreur
    ? `\n  <meta name="robots" content="noindex">\n  <script>window.__URANIE_ERREUR__ = { code: ${JSON.stringify(route.erreur)}, incident: %INCIDENT_JSON%, retour: %RETOUR_JSON% }</script>`
    : ''
  const document = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amarante&family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Cormorant+Garamond:wght@500&family=Federo&family=Oswald:wght@700&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,500&display=swap">
  <link rel="stylesheet" href="/css/uranie.css?v=${versionCss}">
  <script>(function(){var d=document.documentElement,t=1;d.classList.add('js');try{var r=JSON.parse(localStorage.getItem('uranie-accessibilite')||'{}');t=+r.taille||1;d.style.setProperty('--taille',t);if(r.contraste)d.classList.add('contraste-eleve');if(r.police)d.classList.add('police-adaptee');if(r.interlignage)d.classList.add('interlignage-augmente');if(r.liens)d.classList.add('liens-soulignes');if(localStorage.getItem('uranie-animations-reduites')==='1')d.classList.add('animations-reduites')}catch(e){}d.classList.add(innerWidth<1100||t!==1?'fluide':'mise-a-echelle')})()</script>${scriptErreur}
</head>
<body class="${escapeHtml(bodyClass)}">
  <div id="app">${html}</div>
  <script type="module" src="/build/app.js"></script>
</body>
</html>
`

  await writeFile(resolve(outputDirectory, `${route.name}.html`), document, 'utf8')
}

console.log(`Pré-rendu de ${prerenderRoutes.length} pages Vue terminé.`)
