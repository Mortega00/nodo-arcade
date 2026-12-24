// Smoke test de punta a punta del juego 1 (/hasta-las-bolas/). Levanta su propio servidor Vite.
// Cubre: portada, START → historia (avance manual), 6 decisiones con su secuencia, 6 finales distintos,
// colección persistida, reinicio, varios viewports, teclado, tacto, movimiento reducido y clips de poses.
// Ritmo: un momento con texto no avanza solo; espera "Siguiente". "Saltar historia/escena" va al final.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'

// Con NODO_URL=https://… prueba el sitio publicado en lugar del servidor local (capturas en qa/.publicado, fuera de git).
const LIVE = process.env.NODO_URL?.replace(/\/$/, '')
const SHOTS = LIVE ? 'qa/.publicado' : 'qa/screenshots'
const PORT = 5199
const server = await createServer({ server: { port: PORT, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
if (!LIVE) await server.listen()
const baseURL = `${LIVE ?? `http://127.0.0.1:${PORT}`}/hasta-las-bolas/`

const endings = [
  ['Que los pibes lo saquen a patadas', 'La metieron en la pelopincho'],
  ['Dejá que El Amargo «ayude»', 'Salió por abajo'],
  ['Arreglar con Ramón', 'Paritaria en la terraza'],
  ['Ventilador industrial al palo', 'Próxima parada: la Bristol'],
  ['Poné un perreo', 'No era un rescate, era un baile'],
  ['Prestale la amoladora al Amargo', 'Te saco con chimenea y todo'],
]
// Papá Noel encajado tiene dos capas (cuerpo y copia delantera de brazos/piernas): contamos solo la principal.
const SANTA = '.actor-layer:not([data-copy]) .actor[data-actor="santa"]'

/** Avanza con "Siguiente" hasta que aparezca el título del final. */
async function playThrough(page, finale, press = el => el.click({ timeout: 4000 })) {
  const heading = page.getByRole('heading', { level: 2, name: finale })
  for (let i = 0; i < 60 && !(await heading.count()); i++) {
    const next = page.getByRole('button', { name: /Siguiente/ })
    if (await next.count()) await press(next).catch(() => {})
    await page.waitForTimeout(300)
  }
  await heading.waitFor({ timeout: 8000 })
}
const viewports = [[320, 640], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900]]

await mkdir(SHOTS, { recursive: true })
const browser = await chromium.launch({ headless: true })
const errors = []
const watch = (page, label) => {
  page.on('pageerror', error => errors.push(`${label}: ${error.message}`))
  page.on('console', message => { if (message.type() === 'error') errors.push(`${label} console: ${message.text()}`) })
}

async function noOverflow(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  assert.ok(overflow <= 1, `${label}: desborde horizontal de ${overflow}px`)
}

try {
  for (const [width, height] of viewports) {
    const label = `${width}×${height}`
    const page = await browser.newPage({ viewport: { width, height } })
    watch(page, label)
    const response = await page.goto(baseURL)
    assert.equal(response?.status(), 200)
    await page.getByRole('heading', { level: 1, name: /Papá Noel.*las bolas/ }).waitFor()
    assert.equal(await page.locator(SANTA).count(), 1, 'Papá Noel no está en escena')
    assert.equal(await page.locator('.is-chimney-front .actor[data-actor="santa"]').count(), 1, 'Falta la capa delantera de la chimenea')
    await noOverflow(page, label)
    await page.waitForTimeout(900) // dejar terminar la entrada del título
    await page.screenshot({ path: `${SHOTS}/intro-${width}.png` })

    // START → historia corta (un momento por vez) → decisiones.
    await page.getByRole('button', { name: 'START' }).click()
    await page.locator('.panel--script').waitFor()
    if (width === 390) {
      // El primer momento tiene texto: no avanza solo aunque pase el tiempo; "Siguiente" lo adelanta.
      const first = await page.locator('.script__text').textContent()
      assert.match(first ?? '', /38 grados/)
      await page.waitForTimeout(4500)
      assert.equal(await page.locator('.script__text').textContent(), first, 'La historia avanzó sola mientras se leía')
      assert.equal(await page.locator('.btn--next.is-ready').count(), 1, '"Siguiente" no se marca cuando el texto espera')
      await page.getByRole('button', { name: /Siguiente/ }).click()
      await page.waitForFunction(text => document.querySelector('.script__text')?.textContent !== text, first)
      await page.screenshot({ path: `${SHOTS}/historia-390.png` })
    }
    await page.getByRole('button', { name: /Saltar historia/ }).click()

    await page.getByRole('heading', { name: 'Che, ¿cómo lo sacamos?' }).waitFor()
    assert.equal(await page.locator('.card').count(), 6)
    const cardHeight = await page.locator('.card').first().evaluate(el => el.getBoundingClientRect().height)
    assert.ok(cardHeight >= 44, `${label}: tarjeta demasiado chica`)
    await noOverflow(page, label)
    if (width === 390) await page.screenshot({ path: `${SHOTS}/decisiones-390.png` })

    const cases = width === 390 ? endings : [endings[(viewports.findIndex(v => v[0] === width)) % endings.length]]
    for (const [button, finale] of cases) {
      const index = endings.findIndex(item => item[0] === button) + 1
      await page.getByRole('button', { name: button }).click()
      await page.locator('.panel--script').waitFor()
      // Debe haber actuación: actores animados y, en algún momento, una onomatopeya
      const animated = await page.locator('.actor__motion').first().evaluate(el => el.getAnimations().length)
      assert.ok(animated > 0, `${button}: sin animación de personajes`)
      if (width === 390 && index === 1) await page.screenshot({ path: `${SHOTS}/accion-390.png` })
      await playThrough(page, finale)
      await noOverflow(page, `${label} final ${index}`)
      if (width === 390) await page.screenshot({ path: `${SHOTS}/final-${index}-390.png` })
      await page.getByRole('button', { name: /Probá otra locura/ }).click()
      assert.equal(await page.locator('.card').count(), 6)
    }

    if (width === 390) {
      assert.equal(await page.locator('.card.is-found').count(), 6, 'La colección no registró los 6 finales')
      await page.reload()
      // Partida nueva con progreso: START → historia (se puede saltar) → decisiones con la colección.
      await page.getByRole('button', { name: 'START' }).click()
      await page.getByRole('button', { name: /Saltar historia/ }).click()
      await page.getByRole('heading', { name: 'Che, ¿cómo lo sacamos?' }).waitFor()
      assert.equal(await page.locator('.card.is-found').count(), 6, 'La colección no persistió')
    }
    await page.close()
    process.stdout.write(`OK ${label}: portada, historia, decisiones, final y reinicio\n`)
  }

  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  watch(reduced, 'reduced')
  await reduced.goto(`${baseURL}?fase=elegir`)
  await reduced.getByRole('button', { name: 'Arreglar con Ramón' }).focus()
  await reduced.keyboard.press('Enter')
  // Con teclado: "Siguiente" recibe el foco en cada momento, así que Enter alcanza para avanzar.
  await playThrough(reduced, 'Paritaria en la terraza', async () => reduced.keyboard.press('Enter'))
  await reduced.close()

  // Sistema de poses: todas las imágenes del clip cargan y un clip de dos poses alterna cuadros.
  const clips = await browser.newPage({ viewport: { width: 390, height: 844 } })
  watch(clips, 'clips')
  await clips.goto(`${baseURL}?beat=perreo:5`)
  await clips.locator('.actor[data-actor="santa"] .pose.is-on img').waitFor({ state: 'attached' })
  await clips.waitForTimeout(600)
  const broken = await clips.locator('.pose img').evaluateAll(imgs => imgs.filter(img => !img.complete || !img.naturalWidth).length)
  assert.equal(broken, 0, 'Hay poses sin cargar')
  const activePose = () => clips.locator('.actor[data-actor="santa"] .pose.is-on').getAttribute('data-pose')
  const seen = new Set()
  for (let i = 0; i < 6; i++) { seen.add(await activePose()); await clips.waitForTimeout(110) }
  assert.ok(seen.size >= 2, `El perreo de Papá Noel no alterna poses (vio: ${[...seen].join(', ')})`)
  await clips.close()

  const touch = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  watch(touch, 'touch')
  await touch.goto(baseURL)
  await touch.getByRole('button', { name: 'START' }).tap()
  await touch.getByRole('button', { name: /Siguiente/ }).tap()
  await touch.getByRole('button', { name: /Saltar historia/ }).tap()
  await touch.getByRole('button', { name: 'Poné un perreo' }).tap()
  await touch.getByRole('button', { name: /Saltar escena/ }).tap()
  await touch.getByRole('heading', { level: 2, name: 'No era un rescate, era un baile' }).waitFor({ timeout: 5000 })
  await touch.close()

  assert.deepEqual(errors, [])
  process.stdout.write('OK teclado, tacto, movimiento reducido, clips de poses, persistencia y consola sin errores\n')
} finally {
  await browser.close()
  await server.close()
}
