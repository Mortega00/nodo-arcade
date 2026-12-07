import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// NODO Arcade es multipágina: cada juego tiene su propio HTML, su bundle y sus assets.
// Abrir un juego no descarga nada de los otros. Para sumar un juego: crear `{ruta}/index.html`,
// agregarlo acá y en src/arcade/games.ts.
const pages = {
  arcade: 'index.html',
  'hasta-las-bolas': 'hasta-las-bolas/index.html',
  carta: 'carta/index.html',
  'donde-anda': 'donde-anda/index.html',
}

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([name, file]) => [name, resolve(__dirname, file)])),
    },
  },
})
