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

// Las tarjetas de WhatsApp y redes necesitan direcciones absolutas: Vercel informa el dominio de producción al compilar.
const siteUrl = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'nodo-arcade.vercel.app'}`

export default defineConfig({
  plugins: [react(), { name: 'site-url', transformIndexHtml: html => html.replaceAll('__SITE_URL__', siteUrl) }],
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([name, file]) => [name, resolve(__dirname, file)])),
    },
  },
})
