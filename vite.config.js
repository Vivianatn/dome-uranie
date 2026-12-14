import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Compile assets/ vers public/build/app.js + app.css (chargés par templates/home.html.twig)
export default defineConfig({
  plugins: [vue()],
  base: '/build/',
  publicDir: false, // sinon Vite recopie tout public/ dans public/build
  build: {
    outDir: 'public/build',
    emptyOutDir: true,
    rollupOptions: {
      input: { app: 'assets/app.js' },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name][extname]',
      },
    },
  },
})
