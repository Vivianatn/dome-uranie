import { createSSRApp } from 'vue'
import App from './App.vue'
import { createSiteRouter, pageRoutes } from './router'

const app = createSSRApp(App)
const router = createSiteRouter()

/*
 * Page d’erreur servie par Symfony (ou par le service worker hors connexion) à l’adresse demandée :
 * le routeur affiche la page d’erreur à cette adresse, puis toute navigation recharge réellement la page.
 */
const erreur = window.__URANIE_ERREUR__
if (erreur) {
  const page = pageRoutes.find((p) => p.erreur === erreur.code)
  const courante = router.resolve(window.location.pathname)
  courante.matched.forEach((m) => { if (m.name && m.name !== page.name) router.removeRoute(m.name) })
  router.addRoute({
    path: '/:chemin(.*)*',
    name: 'erreur_courante',
    component: page.component,
    meta: { title: page.title, bodyClass: page.bodyClass, erreur: page.erreur },
  })
  let premiere = true
  router.beforeEach((to) => {
    if (premiere) { premiere = false; return true }
    window.location.assign(to.fullPath)
    return false
  })
}

app.use(router)
router.isReady().then(() => app.mount('#app'))

// Page « Hors connexion » : mise en cache par le service worker.
if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}) })
}
