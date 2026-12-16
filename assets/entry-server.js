import { createSSRApp } from 'vue'
import { renderToString } from '@vue/server-renderer'
import App from './App.vue'
import { createMemoryHistory, createSiteRouter, pageRoutes } from './router'

export const prerenderRoutes = pageRoutes.map(({ name, path, title, bodyClass, erreur }) => ({
  name,
  path,
  title,
  bodyClass,
  erreur,
}))

export async function renderPage(path) {
  const router = createSiteRouter(createMemoryHistory())
  await router.push(path)
  await router.isReady()

  const app = createSSRApp(App)
  app.use(router)

  return {
    html: await renderToString(app),
    title: router.currentRoute.value.meta.title,
    bodyClass: router.currentRoute.value.meta.bodyClass,
  }
}
