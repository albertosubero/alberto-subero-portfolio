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
      // Dos páginas reales, una por idioma: cada una lleva su propio title,
      // meta, Open Graph y JSON-LD en el HTML, sin depender de que el buscador
      // ejecute JavaScript. en/index.html lo genera scripts/build-en-page.mjs.
      input: {
        main: resolve(__dirname, 'index.html'),
        en: resolve(__dirname, 'en/index.html'),
      },
    },
  },
})
