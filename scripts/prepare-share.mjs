// Imagen para compartir (WhatsApp y redes) e íconos del sitio, armados SOLO con arte ya aprobado del universo infantil.
//   node scripts/prepare-share.mjs   →  public/compartir/nodo-arcade.jpg (1200×630), public/icono-192.png, public/apple-touch-icon.png
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const uri = async (file, type) => `data:${type};base64,${(await readFile(file)).toString('base64')}`
const pueblo = await uri('src/games/carta/assets/art/pueblo.webp', 'image/webp')
const santa = await uri('src/games/carta/assets/poses/santa/saludando.webp', 'image/webp')
const reno = await uri('src/polo/assets/poses/reno/mirando-mapa.webp', 'image/webp')
const fredoka = await uri('node_modules/@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2', 'font/woff2')

const share = `<style>
@font-face { font-family: F; src: url(${fredoka}); font-weight: 300 700 }
* { margin: 0; box-sizing: border-box }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; font-family: F; color: #fff5e3; text-align: center;
  background: linear-gradient(#0b1638f2, #0b1638b0 42%, #0b163800 68%), url(${pueblo}) 50% 100% / 1200px auto }
h1 { position: absolute; inset: 44px 0 auto; font-size: 150px; line-height: 1; font-weight: 700; text-shadow: 0 6px 0 #c81f2e, 0 11px 0 #4a151d }
h1 span { color: #ffc73c }
p { position: absolute; inset: 214px 0 auto; font-size: 42px; font-weight: 600; text-shadow: 0 3px 0 #0b1638 }
img { position: absolute; bottom: 14px; filter: drop-shadow(0 8px 6px #0b163855) }
</style><h1>NODO <span>Arcade</span></h1><p>Juegos navideños para chicos y familias</p>
<img src="${santa}" style="height:330px;left:70px"><img src="${reno}" style="height:310px;right:70px">`

// Ícono: la cara de Papá Noel (recorte de la pose aprobada) sobre el azul del sitio.
const icon = size => `<style>* { margin: 0 } body { width: ${size}px; height: ${size}px; overflow: hidden;
  background: #23408f url(${santa}) 47% 4% / 158% auto no-repeat }</style>`

await mkdir('public/compartir', { recursive: true })
const browser = await chromium.launch()
async function render(html, width, height, options) {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.setContent(html)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot(options)
  await page.close()
}
await render(share, 1200, 630, { path: 'public/compartir/nodo-arcade.jpg', type: 'jpeg', quality: 84 })
await render(icon(192), 192, 192, { path: 'public/icono-192.png' })
await render(icon(180), 180, 180, { path: 'public/apple-touch-icon.png' })
await browser.close()
