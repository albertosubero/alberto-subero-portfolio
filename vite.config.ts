import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // GitHub Pages publica la carpeta /docs de la rama main (albertosubero.dev)
    outDir: 'docs',
    emptyOutDir: true,
    // Three.js y el postprocesado van en un chunk diferido que solo carga la pastilla roja
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      // Cuatro páginas reales: portada y CV, cada una en sus dos idiomas.
      // Todas llevan su propio title, meta, Open Graph, canónica y JSON-LD en
      // el HTML. Las tres derivadas las genera scripts/build-pages.mjs.
      input: {
        main: resolve(__dirname, 'index.html'),
        en: resolve(__dirname, 'en/index.html'),
        cv: resolve(__dirname, 'cv/index.html'),
        encv: resolve(__dirname, 'en/cv/index.html'),
      },
    },
  },
})
