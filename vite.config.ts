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

// Las tarjetas de WhatsApp y redes necesitan direcciones absolutas. Cloudflare Pages informa al compilar la dirección
// de cada despliegue (https://{hash}.{proyecto}.pages.dev): sin el hash queda la de producción. SITE_URL la reemplaza
// si algún día hay un dominio propio.
const siteUrl = process.env.SITE_URL ?? process.env.CF_PAGES_URL?.replace(/^https:\/\/[^.]+\.(?=[^.]+\.pages\.dev)/, 'https://') ?? 'https://nodo-arcade.pages.dev'

export default defineConfig({
  plugins: [react(), { name: 'site-url', transformIndexHtml: html => html.replaceAll('__SITE_URL__', siteUrl) }],
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([name, file]) => [name, resolve(__dirname, file)])),
    },
  },
})
