import { createMemoryHistory, createRouter, createWebHistory } from 'vue-router'
import { pageRoutes } from './page-routes'

const routes = pageRoutes.map(({ name, path, title, bodyClass, erreur, jeu, component }) => ({
  name,
  path,
  component,
  meta: { title, bodyClass, erreur, jeu },
}))

export function createSiteRouter(history = createWebHistory()) {
  return createRouter({
    history,
    routes,
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition
      if (to.hash) return { el: to.hash, top: 100 }
      return { top: 0 }
    },
  })
}

export { createMemoryHistory, pageRoutes }
