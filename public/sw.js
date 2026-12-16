/*
 * Service worker URANIE : affiche la page « Hors connexion » quand le réseau est coupé.
 * Les pages restent toujours servies par le réseau ; le cache ne sert qu’en secours.
 */
const CACHE = 'uranie-hors-connexion-v1'
const PAGE_HORS_CONNEXION = '/hors-connexion'
const ESSENTIELS = [
  PAGE_HORS_CONNEXION,
  '/css/uranie.css',
  '/build/app.js',
  '/images/logo-uranie.webp',
  '/images/ornements/aureole.svg',
  '/images/ornements/etoile-reserver.svg',
  '/images/erreurs/mascotte-pirate.webp',
  '/images/icones/panier.svg',
  '/images/icones/compte.svg',
  '/images/icones/accessibilite.svg',
]
// Ressources gardées au fil de la navigation (polices, scripts découpés, styles).
const A_CONSERVER = (url) => url.origin === self.location.origin
  ? /^\/(build|css)\//.test(url.pathname)
  : /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ESSENTIELS)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(PAGE_HORS_CONNEXION)))
    return
  }

  if (A_CONSERVER(url) || ESSENTIELS.includes(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((reponse) => {
          if (reponse.ok || reponse.type === 'opaque') {
            const copie = reponse.clone()
            caches.open(CACHE).then((cache) => cache.put(request, copie))
          }
          return reponse
        })
        .catch(() => caches.match(request, { ignoreSearch: true })),
    )
  }
})
