import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * Build aparte para el prerenderizado: compila src/prerender.tsx a algo que
 * node pueda ejecutar. Va en su propio archivo para no heredar la carpeta de
 * salida ni las cuatro páginas del build normal.
 */
export default defineConfig({
  plugins: [react()],
  build: {
    ssr: 'src/prerender.tsx',
    outDir: '.prerender',
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: 'prerender.mjs' } },
  },
})
