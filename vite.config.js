import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue({ template: { transformAssetUrls: { includeAbsolute: false } } })],
  base: '/build/',
  publicDir: false, // sinon Vite recopie tout public/ dans public/build
  build: {
    outDir: 'public/build',
    emptyOutDir: true,
    rollupOptions: {
      input: { app: 'assets/app.js' },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name]-[hash].js',
        assetFileNames: '[name][extname]',
      },
    },
  },
})
