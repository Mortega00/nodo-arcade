// Prueba funcional de "¿Dónde anda Papá Noel?" (/donde-anda/). Levanta su propio servidor Vite.
// Cubre: cerrado sin carta (con la alternativa para familias), apertura y persistencia de la marca anónima,
// portada, elegir país (destacado, búsqueda, lista), país marcado y centrado, cámara (botones y teclado),
// visitas de cada etapa del calendario (fechas simuladas, hora argentina), ida y vuelta con la carta,
// el juego para adultos intacto en su ruta, tamaños 320/390/768/1440, tacto, movimiento reducido, consola,
// y PRIVACIDAD: sin geolocalización ni permisos, sin peticiones a otros sitios, nada guardado salvo la marca.
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'

// Con NODO_URL=https://… prueba el sitio publicado en lugar del servidor local (capturas en qa/.publicado, fuera de git).
const LIVE = process.env.NODO_URL?.replace(/\/$/, '')
const SHOTS = LIVE ? 'qa/.publicado' : 'qa/screenshots'
const PORT = 5197
const server = await createServer({ server: { port: PORT, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
if (!LIVE) await server.listen()
const origin = LIVE ?? `http://127.0.0.1:${PORT}`
const url = `${origin}/donde-anda/`
const FLAG = 'nodo-arcade:carta-enviada'

await mkdir(`${SHOTS}/donde-anda`, { recursive: true })
const shot = (page, name) => page.screenshot({ path: `${SHOTS}/donde-anda/${name}.png` })
const browser = await chromium.launch({ headless: true })
const errors = []
const foreign = []
function watch(page, label) {
  page.on('pageerror', error => errors.push(`${label}: ${error.message}`))
  page.on('console', message => { if (message.type() === 'error') errors.push(`${label} console: ${message.text()}`) })
  page.on('request', request => {
    const u = request.url()
    if (!u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:')) foreign.push(`${label}: ${u}`)
  })
}
/** Cuenta cualquier intento de pedir ubicación o permisos del dispositivo. */
const spyLocation = () => {
  window.__ubicacion = 0
  const count = () => { window.__ubicacion++ }
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition = count
    navigator.geolocation.watchPosition = count
  }
  if (navigator.permissions) navigator.permissions.query = () => { count(); return Promise.resolve({ state: 'denied' }) }
}
async function page(label, { width = 390, height = 844, unlocked = true, ...options } = {}) {
  const p = await browser.newPage({ viewport: { width, height }, ...options })
  watch(p, label)
  await p.addInitScript(spyLocation)
  if (unlocked) await p.addInitScript(key => localStorage.setItem(key, '1'), FLAG)
  return p
}
async function noOverflow(p, label) {
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  assert.ok(overflow <= 1, `${label}: desborde horizontal de ${overflow}px`)
}
async function toMap(p, country = 'Argentina') {
  await p.getByRole('button', { name: '¡Vamos a buscarlo!' }).click()
  await p.getByRole('heading', { name: '¿Desde qué país nos acompañás?' }).waitFor()
  if (country) await p.getByRole('button', { name: country, exact: true }).first().click()
  else await p.getByRole('button', { name: 'Prefiero ver el mundo entero' }).click()
  await p.locator('.map-screen').waitFor()
}
/** Juega la visita abierta hasta el final (tocando lo que haya para tocar). */
async function playVisit(p, label) {
  await p.locator('.visit.phase-play').waitFor({ timeout: 15000 })
  await p.waitForTimeout(1700) // la cámara termina de acercarse
  // La pista: tres intentos de frenar al reno (el botón tiene que quedar a la vista).
  if (await p.locator('.visit__brake').count()) {
    const box = await p.locator('.visit__brake').boundingBox()
    const vp = p.viewportSize()
    assert.ok(box && box.y + box.height <= vp.height && box.x >= 0 && box.x + box.width <= vp.width, `${label}: el botón para frenar quedó fuera de la pantalla`)
    for (let i = 0; i < 3; i++) {
      await p.locator('.visit__brake:not([disabled])').waitFor({ timeout: 8000 })
      await p.locator('.visit__brake').click()
    }
    await p.locator('.visit.phase-done').waitFor({ timeout: 8000 })
    return
  }
  for (let i = 0; i < 10 && !(await p.locator('.visit.phase-done').count()); i++) {
    const target = p.locator('.visit-target:not([disabled])').first()
    if (!(await target.count())) { await p.waitForTimeout(300); continue }
    const box = await target.boundingBox()
    const vp = p.viewportSize()
    assert.ok(box && box.x + box.width / 2 > 0 && box.x + box.width / 2 < vp.width && box.y > 0 && box.y < vp.height, `${label}: algo para tocar quedó fuera de la pantalla: ${JSON.stringify(box)}`)
    await target.click({ force: true })
    await p.waitForTimeout(1000)
  }
  await p.locator('.visit.phase-done').waitFor({ timeout: 6000 })
}

try {
  // ---------- Lógica pura: calendario, recorrido y proyección (módulos de la app vía Vite) ----------
  const cal = await server.ssrLoadModule('/src/polo/calendar.ts')
  const story = await server.ssrLoadModule('/src/games/donde-anda/story.ts')
  const geo = await server.ssrLoadModule('/src/games/donde-anda/geo.ts')
  const d = (m, day, h = 12) => ({ y: 2026, m, d: day, h, min: 0 })
  const stages = [
    [d(3, 1), 'cartas'], [d(12, 1), 'cartas'], [d(12, 10), 'cartas'], [d(12, 11), 'regalos'], [d(12, 17), 'regalos'],
    [d(12, 18), 'trineo'], [d(12, 22), 'trineo'], [d(12, 23), 'listo'], [d(12, 24, 18), 'listo'], [d(12, 24, 19), 'nochebuena'],
    [d(12, 25, 5), 'nochebuena'], [d(12, 25, 6), 'navidad'], [d(12, 26), 'descanso'], [d(12, 31), 'descanso'],
    [{ y: 2027, m: 1, d: 6, h: 12, min: 0 }, 'descanso'], [{ y: 2027, m: 1, d: 7, h: 12, min: 0 }, 'cartas'],
  ]
  for (const [date, want] of stages) assert.equal(cal.stageOf(date), want, `Etapa de ${JSON.stringify(date)}`)
  // Hora argentina (UTC−3) aunque el dispositivo esté en otra zona: 25/12 02:30 UTC = 24/12 23:30 en Argentina.
  assert.deepEqual(cal.argentinaDate(new Date('2026-12-25T02:30:00Z')), { y: 2026, m: 12, d: 24, h: 23, min: 30 })
  assert.equal(cal.daysToNochebuena(d(12, 7)), 17)
  assert.equal(cal.daysToNochebuena(d(12, 24)), 0)
  assert.equal(cal.daysToNochebuena(d(12, 26)), 363, 'Después de Navidad cuenta hasta el año que viene')
  assert.equal(cal.daysToNochebuena({ y: 2027, m: 1, d: 2, h: 0, min: 0 }), 356)
  assert.equal(cal.parseArDate('2026-13-01'), null)
  assert.equal(story.routeProgress(d(12, 24, 19)), 0)
  assert.equal(story.routeProgress(d(12, 25, 6)), 1)
  assert.equal(story.routeLeg(0.5).from.id, 'sudamerica')
  // La proyección del juego es la misma que la del script de geografía (punto de etiqueta de Argentina).
  const data = JSON.parse(await readFile('src/games/donde-anda/assets/paises.json', 'utf8'))
  const ar = data.paises.find(c => c.id === 'AR')
  const p = geo.project(-64.173331, -33.501159)
  assert.ok(Math.abs(p.x - ar.x) < 1 && Math.abs(p.y - ar.y) < 1, `Proyección distinta a la del script: ${JSON.stringify(p)} vs ${ar.x},${ar.y}`)
  assert.equal(geo.MAP_H, data.h)
  for (const id of ['AR', 'UY', 'CL', 'BR', 'MX', 'ES', 'US', 'JP', 'ZA', 'AU']) assert.ok(data.paises.some(c => c.id === id && c.sel), `Falta ${id}`)
  assert.ok(!data.paises.some(c => c.sel && ['FK', 'AQ'].includes(c.id)), 'Territorios o la Antártida elegibles como país')
  process.stdout.write('OK calendario (etapas, cambio de año, hora argentina), recorrido y proyección\n')

  // ---------- Cerrado: sin carta mágica en este navegador ----------
  const locked = await page('cerrado', { unlocked: false })
  await locked.goto(url)
  await locked.getByText('Primero, una carta mágica').waitFor()
  assert.equal(await locked.getByRole('link', { name: 'Escribir mi carta' }).getAttribute('href'), '/carta/')
  assert.equal(await locked.getByRole('link', { name: 'Mandar un saludo mágico' }).getAttribute('href'), '/carta/?saludo=1')
  assert.equal(await locked.getByRole('button', { name: '¡Vamos a buscarlo!' }).count(), 0, 'Cerrado pero se puede empezar')
  assert.equal(await locked.getByRole('link', { name: /bolas/i }).count(), 0)
  await noOverflow(locked, 'cerrado')
  await shot(locked, 'cerrado-390')
  // Se abre con la marca (como la deja la carta al llegar) y queda abierto al recargar.
  await locked.evaluate(key => localStorage.setItem(key, '1'), FLAG)
  await locked.reload()
  await locked.getByRole('button', { name: '¡Vamos a buscarlo!' }).waitFor()
  await locked.reload()
  await locked.getByRole('button', { name: '¡Vamos a buscarlo!' }).waitFor()
  await locked.close()
  process.stdout.write('OK cerrado sin carta, alternativa para familias, apertura y persistencia\n')

  // ---------- Recorrido completo (390) ----------
  const main = await page('recorrido', { width: 390, height: 844 })
  await main.goto(`${url}?fecha=2026-12-07T18:00`)
  await main.getByRole('heading', { level: 1, name: '¿Dónde anda Papá Noel?' }).waitFor()
  await main.getByText('¡Los preparativos de Navidad ya empezaron! ¿Querés descubrir por dónde anda Papá Noel y qué están haciendo sus renos?').waitFor()
  await shot(main, 'portada-390')
  await main.getByRole('button', { name: '¡Vamos a buscarlo!' }).click()
  // País: Argentina destacada, búsqueda sin tildes, sin ciudad ni ubicación.
  await main.getByRole('heading', { name: '¿Desde qué país nos acompañás?' }).waitFor()
  assert.equal(await main.locator('.picker__featured').innerText().then(t => t.trim()), 'Argentina')
  assert.ok((await main.locator('.picker__item').count()) > 150, 'La lista de países está incompleta')
  await main.getByRole('searchbox').fill('mexico')
  assert.equal(await main.locator('.picker__item').count(), 1)
  await main.getByRole('searchbox').fill('urug')
  await shot(main, 'pais-390')
  await main.getByRole('button', { name: 'Uruguay', exact: true }).click()
  await main.locator('.map-screen').waitFor()
  // Marcado: el contorno de Uruguay resaltado, su marcador, y la cámara lo centra en el hueco visible.
  assert.equal(await main.locator('.map__land path.is-mine').count(), 1)
  const home = main.getByRole('button', { name: 'Uruguay: acá estás vos' })
  await main.waitForTimeout(1600)
  const hb = await home.boundingBox()
  assert.ok(hb.x > 40 && hb.x < 350 && hb.y > 60 && hb.y < 600, `El país elegido no quedó a la vista: ${JSON.stringify(hb)}`)
  await main.getByText('¡Hola, Uruguay!').waitFor()
  await shot(main, 'mapa-pais-390')
  // Ver el mundo y volver al país; teclado sobre el mapa.
  const transform = () => main.locator('.map__world').evaluate(el => el.style.transform)
  const before = await transform()
  await main.getByRole('button', { name: 'Ver el mundo' }).click()
  await main.waitForTimeout(1500)
  assert.notEqual(await transform(), before, 'Ver el mundo no movió la cámara')
  await shot(main, 'mapa-mundo-390')
  // De lejos, los tres lugares del Polo Norte se juntan en uno solo, con su nombre a la vista, que abre la
  // lista de destinos: nadie tiene que acertarle a íconos encimados.
  const pole = main.getByRole('button', { name: /^Polo Norte: elegir/ })
  await pole.waitFor()
  assert.equal(await main.locator('.marker--place').count(), 1, 'De lejos, los lugares del Polo Norte siguen encimados')
  assert.ok(await pole.locator('.marker__tag').isVisible(), 'El grupo del Polo Norte no muestra su nombre')
  await pole.click()
  const list = main.getByRole('dialog', { name: 'Polo Norte' })
  for (const place of ['La oficina de cartas', 'El taller', 'La pista de los renos']) await list.getByRole('button', { name: new RegExp(`^${place}`) }).waitFor()
  await list.getByRole('button', { name: /^La oficina de cartas/ }).getByText('Acá anda Papá Noel').waitFor()
  await shot(main, 'mapa-destinos-390')
  await list.getByRole('button', { name: /^El taller/ }).click()
  await main.getByRole('dialog', { name: 'El taller' }).waitFor()
  await main.getByRole('button', { name: 'Seguir mirando' }).click()
  // De cerca, cada lugar por separado y con su nombre a la vista.
  await main.getByRole('button', { name: 'Polo Norte', exact: true }).click()
  await main.waitForTimeout(1500)
  const spots = (await main.locator('.marker--place').evaluateAll(els => els.map(el => el.getBoundingClientRect().toJSON()))).sort((a, b) => a.x - b.x)
  assert.equal(spots.length, 3, 'De cerca no se separan los tres lugares')
  for (let i = 1; i < spots.length; i++) assert.ok(spots[i].left >= spots[i - 1].right, 'Los lugares del Polo Norte se enciman de cerca')
  for (const name of ['Oficina', 'Taller', 'Pista']) assert.ok(await main.locator('.marker__tag--below', { hasText: name }).isVisible(), `No se ve el nombre "${name}"`)
  await shot(main, 'mapa-polo-nombres-390')
  await main.locator('.map').focus()
  const k0 = await transform()
  await main.keyboard.press('+')
  await main.keyboard.press('ArrowRight')
  await main.waitForTimeout(200)
  assert.notEqual(await transform(), k0, 'El teclado no mueve el mapa')
  await main.getByRole('button', { name: 'Mi país' }).click()
  // ¿Dónde anda Papá Noel? (7 de diciembre: en la oficina, leyendo cartas)
  await main.getByRole('button', { name: '¿Dónde anda Papá Noel?' }).click()
  await main.getByRole('dialog', { name: 'La oficina de cartas' }).waitFor()
  await main.waitForTimeout(1500)
  await shot(main, 'mapa-polo-390')
  await main.getByRole('button', { name: '¡Entrar!' }).click()
  await main.getByText('¡Che, mirá cuántas cartas llegaron hoy!').waitFor()
  await playVisit(main, 'oficina')
  await main.getByText('¡Gracias por ayudarnos!').waitFor()
  await shot(main, 'visita-cartas-fin-390')
  await main.getByRole('button', { name: 'Volver al mapa' }).last().click()
  await main.locator('.map-screen').waitFor()
  // Ida y vuelta con la carta.
  assert.equal(await main.getByRole('link', { name: 'Escribir otra carta' }).getAttribute('href'), '/carta/')
  // Privacidad: solo la marca anónima en el navegador (ni el país, ni nada más).
  const stored = await main.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }))
  const keys = Object.keys(stored.local).filter(key => !key.startsWith('nodo-carta-'))
  assert.deepEqual(keys, [FLAG], `Se guardó algo más que la marca: ${JSON.stringify(stored)}`)
  assert.ok(!JSON.stringify(stored).includes('Uruguay'), 'El país quedó guardado')
  assert.equal(await main.evaluate(() => window.__ubicacion), 0, 'Se pidió ubicación o permisos')
  await main.close()
  process.stdout.write('OK portada, país (destacado, búsqueda, marcado y centrado), cámara, teclado, visita y privacidad\n')

  // ---------- Cada etapa del calendario: lo que pasa en el mapa y su visita ----------
  const byStage = [
    ['2026-12-14', 'Hoy en el Polo Norte', 'El taller', '¡Hay un montón de regalos esperando su moño y su etiqueta!'],
    ['2026-12-20', 'Hoy en el Polo Norte', 'La pista de los renos', '¡Los renos están practicando cómo estacionar el trineo!'],
    ['2026-12-23', '¡Ya casi!', 'El taller', '¡El trineo está listo! Bueno... casi.'],
    ['2026-12-24T23:30', '¡Es Nochebuena!', /Por /, null],
    ['2026-12-25T15:00', '¡Feliz Navidad!', 'La oficina de cartas', 'los renos se ganaron una buena siesta'],
    ['2027-01-03', 'Después de Navidad', 'La oficina de cartas', 'Faltan 355 días para la próxima Nochebuena'],
  ]
  for (const [fecha, kicker, place, news] of byStage) {
    const p = await page(`etapa ${fecha}`)
    await p.goto(`${url}?fecha=${fecha}`)
    await toMap(p, 'Argentina')
    await p.getByText(kicker, { exact: true }).waitFor()
    if (fecha.startsWith('2026-12-24')) await p.getByText('Es un recorrido de fantasía: no es la ubicación real de nadie y no usa GPS.').first().waitFor()
    // Primero saluda a tu país; después cuenta la novedad del día.
    if (news) await p.getByText(news).first().waitFor({ timeout: 15000 })
    await p.getByRole('button', { name: '¿Dónde anda Papá Noel?' }).click()
    await p.getByRole('dialog', { name: place }).waitFor()
    await p.locator('.map-card .btn--gold').click()
    await playVisit(p, fecha)
    await shot(p, `etapa-${fecha.slice(0, 10)}-390`)
    await p.close()
  }
  // Nochebuena cerca de tu país: a la 1 de la mañana el trineo pasa por Sudamérica.
  const near = await page('nochebuena-cerca')
  await near.goto(`${url}?fecha=2026-12-25T01:00`)
  await toMap(near, 'Argentina')
  await near.getByText('¡Papá Noel está pasando cerca de Argentina!', { exact: false }).waitFor()
  await near.close()
  process.stdout.write('OK seis etapas del calendario con su novedad y su visita, y Nochebuena cerca de tu país\n')

  // ---------- El taller: cajas apoyadas en el piso que se envuelven (sin regalos ya envueltos ni cajas flotando) ----------
  const openToday = async (p, fecha) => {
    await p.goto(`${url}?fecha=${fecha}`)
    await toMap(p, 'Argentina')
    await p.getByRole('button', { name: '¿Dónde anda Papá Noel?' }).click()
    await p.locator('.map-card .btn--gold').click()
    await p.locator('.visit.phase-play').waitFor({ timeout: 15000 })
    await p.waitForTimeout(1700)
  }
  const shop = await page('taller')
  await openToday(shop, '2026-12-14')
  assert.equal(await shop.locator('.layer--regalos').count(), 0, 'El taller muestra regalos ya envueltos que contradicen la consigna')
  await shop.getByText('Tocá cada caja para ponerle su moño y su etiqueta.').waitFor()
  const boxes = shop.getByRole('button', { name: 'Caja sin moño ni etiqueta' })
  assert.equal(await boxes.count(), 4)
  assert.equal(await boxes.first().evaluate(el => getComputedStyle(el).animationName), 'none', 'Las cajas flotan')
  await shot(shop, 'taller-cajas-390')
  await boxes.first().click()
  // La misma caja queda envuelta: su nombre cambia y el contador dice qué se cuenta.
  await shop.getByRole('button', { name: 'Regalo listo, con moño y etiqueta' }).waitFor()
  assert.equal(await boxes.count(), 3)
  assert.match(await shop.locator('.visit__count').innerText(), /1 de 4 regalos listos/)
  await shop.waitForTimeout(600)
  await shot(shop, 'taller-un-regalo-390')
  await playVisit(shop, 'taller')
  await shop.getByText('¡Todos con su moño y su etiqueta!').waitFor()
  assert.equal(await shop.getByRole('button', { name: 'Regalo listo, con moño y etiqueta' }).count(), 4)
  await shot(shop, 'taller-fin-390')
  await shop.close()

  // ---------- La pista: la marca al lado del trineo; intentos y aciertos de verdad ----------
  const track = await page('pista')
  await openToday(track, '2026-12-20')
  const pad = await track.locator('.park-spot').boundingBox()
  const sled = await track.locator('.layer--trineo-vacio').boundingBox()
  assert.ok(pad.x < sled.x + sled.width && pad.x + pad.width / 2 > sled.x + sled.width / 2, `La marca no está al lado del trineo: ${JSON.stringify({ pad, sled })}`)
  const count = () => track.locator('.visit__count').innerText()
  const brakeReady = () => track.locator('.visit__brake:not([disabled])').waitFor({ timeout: 8000 })
  // 1: frena enseguida → antes de la marca: es un intento, no un acierto.
  await brakeReady()
  await track.waitForTimeout(200)
  await track.getByRole('button', { name: '¡Frená, reno!' }).click()
  await track.getByText('Frenó antes de la marca').waitFor()
  assert.match(await count(), /Intento 1 de 3 · Aciertos: 0/)
  await shot(track, 'pista-antes-390')
  // 2: frena justo cuando el reno está sobre la marca → acierto.
  await brakeReady()
  await track.waitForFunction(() => {
    const reno = document.querySelector('.visit__actor--reno').getBoundingClientRect()
    const spot = document.querySelector('.park-spot').getBoundingClientRect()
    if (Math.abs(reno.left + reno.width / 2 - (spot.left + spot.width / 2)) > 12) return false
    document.querySelector('.visit__brake').click()
    return true
  }, null, { polling: 'raf', timeout: 8000 })
  await track.getByText('¡Justo en la marca!').waitFor()
  assert.match(await count(), /Intento 2 de 3 · Aciertos: 1/)
  await shot(track, 'pista-justo-390')
  // 3: nadie lo frena → se pasa, y no cuenta como acierto.
  await track.getByText('¡Uy, se pasó de la marca!').waitFor({ timeout: 9000 })
  assert.match(await count(), /Intento 3 de 3 · Aciertos: 1/)
  // El final dice lo que pasó de verdad: un acierto de tres.
  await track.getByText('¡Lo estacionaste justo una vez!').waitFor({ timeout: 6000 })
  assert.equal(await track.getByText('¡Tres de tres!').count(), 0)
  await shot(track, 'pista-fin-390')
  await track.close()
  process.stdout.write('OK taller (cajas que se envuelven) y pista (marca al lado del trineo, intentos y aciertos reales)\n')

  // ---------- Tamaños ----------
  for (const [width, height] of [[320, 640], [768, 1024], [1440, 900]]) {
    const p = await page(`tamaño ${width}`, { width, height })
    await p.goto(`${url}?fecha=2026-12-14`)
    await noOverflow(p, `portada ${width}`)
    await shot(p, `portada-${width}`)
    await toMap(p, 'Argentina')
    await p.waitForTimeout(1500)
    await noOverflow(p, `mapa ${width}`)
    const hb = await p.getByRole('button', { name: 'Argentina: acá estás vos' }).boundingBox()
    assert.ok(hb.x > 0 && hb.x < width && hb.y > 0 && hb.y < height, `${width}: Argentina fuera de cuadro`)
    for (const button of ['¿Dónde anda Papá Noel?', 'Polo Norte', 'Mi país', 'Ver el mundo']) {
      const b = await p.getByRole('button', { name: button, exact: true }).boundingBox()
      assert.ok(b.y + b.height <= height && b.height >= 44, `${width}: "${button}" fuera de pantalla o muy chico`)
    }
    await shot(p, `mapa-${width}`)
    await p.getByRole('button', { name: '¿Dónde anda Papá Noel?' }).click()
    await p.locator('.map-card .btn--gold').click()
    await playVisit(p, `taller ${width}`)
    await shot(p, `visita-${width}`)
    await p.close()
  }
  const locked320 = await page('cerrado 320', { width: 320, height: 640, unlocked: false })
  await locked320.goto(url)
  await noOverflow(locked320, 'cerrado 320')
  await shot(locked320, 'cerrado-320')
  await locked320.close()
  process.stdout.write('OK 320, 390, 768 y 1440\n')

  // ---------- Tacto y movimiento reducido ----------
  const touch = await page('tacto', { isMobile: true, hasTouch: true })
  await touch.goto(`${url}?fecha=2026-12-20`)
  await touch.getByRole('button', { name: '¡Vamos a buscarlo!' }).tap()
  await touch.getByRole('button', { name: 'Argentina', exact: true }).first().tap()
  await touch.getByRole('button', { name: '¿Dónde anda Papá Noel?' }).tap()
  await touch.locator('.map-card .btn--gold').tap()
  await touch.locator('.visit.phase-play').waitFor({ timeout: 15000 })
  // Frenar con el dedo: el botón, o tocar la escena.
  await touch.locator('.visit__brake:not([disabled])').waitFor({ timeout: 8000 })
  await touch.getByRole('button', { name: '¡Frená, reno!' }).tap()
  await touch.getByText('Frenó antes de la marca').waitFor()
  await touch.locator('.visit__brake:not([disabled])').waitFor({ timeout: 8000 })
  await touch.waitForTimeout(150)
  await touch.locator('.visit__stage').tap({ position: { x: 60, y: 200 } })
  await touch.getByText(/Intento 2 de 3/).waitFor()
  assert.equal(await touch.locator('.visit__brake').isDisabled(), true, 'Tocar la escena no frenó al reno')
  await touch.close()

  const reduced = await page('reducido', { reducedMotion: 'reduce' })
  await reduced.goto(`${url}?fecha=2026-12-07`)
  await toMap(reduced, null)
  const ms = await reduced.locator('.map__world').evaluate(el => getComputedStyle(el).transitionDuration)
  assert.equal(ms, '0s', 'Con movimiento reducido la cámara se desliza')
  await reduced.getByRole('button', { name: '¿Dónde anda Papá Noel?' }).click()
  await reduced.getByRole('button', { name: '¡Entrar!' }).click()
  await playVisit(reduced, 'reducido')
  await reduced.close()
  process.stdout.write('OK tacto y movimiento reducido\n')

  // ---------- El juego para adultos sigue en su ruta (solo con link directo) ----------
  const adult = await page('adultos', { unlocked: false })
  await adult.goto(`${origin}/hasta-las-bolas/`)
  await adult.getByRole('heading', { level: 1, name: /Papá Noel.*las bolas/ }).waitFor()
  await adult.close()

  assert.deepEqual(foreign, [], 'Hubo peticiones a otros sitios')
  assert.deepEqual(errors, [])
  process.stdout.write('OK juego para adultos intacto por link directo; sin geolocalización, sin peticiones externas y consola sin errores\n')
} finally {
  await browser.close()
  await server.close()
}
