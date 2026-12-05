// Smoke test de punta a punta del juego 1 (/hasta-las-bolas/). Levanta su propio servidor Vite.
// Cubre: intro, cold open, 6 decisiones con su secuencia animada, 6 finales distintos,
// colección persistida, reinicio, varios viewports, teclado, tacto, movimiento reducido y clips de poses.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const PORT = 5199
const server = await createServer({ server: { port: PORT, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const baseURL = `http://127.0.0.1:${PORT}/hasta-las-bolas/`

const endings = [
  ['Que los pibes lo saquen a patadas', 'Golazo a la pelopincho'],
  ['Dejá que El Amargo «ayude»', 'Navidad a la parrilla'],
  ['Que Ramón negocie con los renos', 'Paritaria histórica'],
  ['Ventilador industrial al palo', 'Expreso a Mar del Plata'],
  ['Poné un perreo', 'Perreo hasta el 25'],
  ['Prestale la amoladora al Amargo', 'Rescate con obra incluida'],
]
const viewports = [[320, 640], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900]]

await mkdir('qa/screenshots', { recursive: true })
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
    assert.equal(await page.locator('.actor[data-actor="santa"]').count(), 1, 'Papá Noel no está en escena')
    await noOverflow(page, label)
    await page.waitForTimeout(900) // dejar terminar la entrada del título
    await page.screenshot({ path: `qa/screenshots/intro-${width}.png` })

    // START → intro breve (placas que se suman) → primera vez: presentación del elenco → decisiones.
    await page.getByRole('button', { name: 'Comenzar' }).click()
    await page.locator('.panel--story').waitFor()
    if (width === 390) {
      // Ritmo: la primera placa no se va antes de poder leerla, y "Siguiente" la adelanta.
      await page.waitForTimeout(1500)
      assert.equal(await page.locator('.story__line').count(), 1, 'La intro avanzó antes de poder leer la primera frase')
      await page.getByRole('button', { name: /Siguiente/ }).click()
      await page.locator('.story__line').nth(1).waitFor()
    }
    await page.getByRole('button', { name: /Saltear intro/ }).click()
    await page.locator('.panel--script').waitFor()
    await page.locator('.actor[data-actor="reno"]').waitFor({ state: 'attached', timeout: 4000 })
    if (width === 390) {
      // Un diálogo queda en pantalla lo que tarda en leerse (≥ 2,5 s para una frase de 50 caracteres).
      const first = await page.locator('.script__line').textContent()
      await page.waitForTimeout(2500)
      assert.equal(await page.locator('.script__line').textContent(), first, 'El diálogo cambió antes de poder leerlo')
    }
    await page.getByRole('button', { name: /Saltear escena/ }).click()

    await page.getByRole('heading', { name: 'Che, ¿cómo lo sacamos?' }).waitFor()
    assert.equal(await page.locator('.card').count(), 6)
    const cardHeight = await page.locator('.card').first().evaluate(el => el.getBoundingClientRect().height)
    assert.ok(cardHeight >= 44, `${label}: tarjeta demasiado chica`)
    await noOverflow(page, label)
    if (width === 390) await page.screenshot({ path: 'qa/screenshots/decisiones-390.png' })

    const cases = width === 390 ? endings : [endings[(viewports.findIndex(v => v[0] === width)) % endings.length]]
    for (const [button, finale] of cases) {
      const index = endings.findIndex(item => item[0] === button) + 1
      await page.getByRole('button', { name: button }).click()
      await page.locator('.panel--script').waitFor()
      // Debe haber actuación: actores animados y, en algún momento, una onomatopeya
      const animated = await page.locator('.actor__motion').first().evaluate(el => el.getAnimations().length)
      assert.ok(animated > 0, `${button}: sin animación de personajes`)
      await page.locator('.bang').first().waitFor({ timeout: 12000 })
      if (width === 390 && index === 1) await page.screenshot({ path: 'qa/screenshots/accion-390.png' })
      if (width !== 390) {
        // Fuera de 390 se avanza con "Siguiente" (nunca corta una animación: espera a que termine).
        while (!(await page.getByRole('heading', { level: 2, name: finale }).count())) {
          await page.getByRole('button', { name: /Siguiente/ }).click({ timeout: 4000 }).catch(() => {})
          await page.waitForTimeout(250)
        }
      }
      await page.getByRole('heading', { level: 2, name: finale }).waitFor({ timeout: 40000 })
      await noOverflow(page, `${label} final ${index}`)
      if (width === 390) await page.screenshot({ path: `qa/screenshots/final-${index}-390.png` })
      await page.getByRole('button', { name: /Probá otra locura/ }).click()
      assert.equal(await page.locator('.card').count(), 6)
    }

    if (width === 390) {
      assert.equal(await page.locator('.card.is-found').count(), 6, 'La colección no registró los 6 finales')
      await page.reload()
      // Partida nueva con progreso: START → intro breve → directo a las decisiones (el elenco ya se presentó).
      await page.getByRole('button', { name: 'Comenzar' }).click()
      await page.getByRole('button', { name: /Saltear intro/ }).click()
      await page.getByRole('heading', { name: 'Che, ¿cómo lo sacamos?' }).waitFor()
      assert.equal(await page.locator('.card.is-found').count(), 6, 'La colección no persistió')
    }
    await page.close()
    process.stdout.write(`OK ${label}: intro, cold open, decisiones, final y reinicio\n`)
  }

  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  watch(reduced, 'reduced')
  await reduced.goto(`${baseURL}?fase=elegir`)
  await reduced.getByRole('button', { name: 'Que Ramón negocie con los renos' }).focus()
  await reduced.keyboard.press('Enter')
  await reduced.getByRole('heading', { level: 2, name: 'Paritaria histórica' }).waitFor({ timeout: 40000 })
  await reduced.close()

  // Sistema de poses: todas las imágenes del clip cargan y un clip de dos poses alterna cuadros.
  const clips = await browser.newPage({ viewport: { width: 390, height: 844 } })
  watch(clips, 'clips')
  await clips.goto(`${baseURL}?beat=perreo:1`)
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
  await touch.getByRole('button', { name: 'Comenzar' }).tap()
  await touch.getByRole('button', { name: /Saltear intro/ }).tap()
  await touch.getByRole('button', { name: /Saltear escena/ }).tap()
  await touch.getByRole('button', { name: 'Poné un perreo' }).tap()
  await touch.getByRole('button', { name: /Saltear escena/ }).tap()
  await touch.getByRole('heading', { level: 2, name: 'Perreo hasta el 25' }).waitFor({ timeout: 5000 })
  await touch.close()

  assert.deepEqual(errors, [])
  process.stdout.write('OK teclado, tacto, movimiento reducido, clips de poses, persistencia y consola sin errores\n')
} finally {
  await browser.close()
  await server.close()
}
