// Prueba funcional de "Tu carta a Papá Noel" (/carta/) y del lobby (/). Levanta su propio servidor Vite.
// Cubre: bienvenida, elegir personaje, escribir (texto, ideas, stickers), ensobrado, viaje completo y salteado,
// llegada y final, "escribir otra carta", "volver al inicio", varios viewports, teclado, movimiento reducido,
// consola limpia y PRIVACIDAD: ninguna petición sale del propio sitio y la carta no queda guardada en el navegador.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const PORT = 5198
const server = await createServer({ server: { port: PORT, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const origin = `http://127.0.0.1:${PORT}`
const cartaURL = `${origin}/carta/`
const SECRET = 'Quiero una bici violeta para Lupe'

await mkdir('qa/screenshots/carta', { recursive: true })
const browser = await chromium.launch({ headless: true })
const errors = []
const foreign = []
function watch(page, label) {
  page.on('pageerror', error => errors.push(`${label}: ${error.message}`))
  page.on('console', message => { if (message.type() === 'error') errors.push(`${label} console: ${message.text()}`) })
  page.on('request', request => {
    const url = request.url()
    if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) foreign.push(`${label}: ${url}`)
  })
}
async function noOverflow(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  assert.ok(overflow <= 1, `${label}: desborde horizontal de ${overflow}px`)
}
const shot = (page, name) => page.screenshot({ path: `qa/screenshots/carta/${name}.png` })
/** Ninguna imagen rota: todas las que ya cargaron tienen tamaño real. */
async function noBrokenImages(page, label) {
  const broken = await page.evaluate(() => [...document.images].filter(img => img.complete && img.naturalWidth === 0).map(img => img.src))
  assert.deepEqual(broken, [], `${label}: imágenes rotas`)
}
/** Espera a que un personaje esté actuando un estado. */
const acting = (page, scope, state, timeout = 15000) => page.locator(`${scope} .sprite[data-state="${state}"]`).first().waitFor({ state: 'attached', timeout })

async function writeLetter(page, label) {
  await page.getByRole('heading', { name: 'Escribí tu carta' }).waitFor({ state: 'attached' })
  // El chico arranca sentado y agarra el lápiz (preparación).
  await acting(page, '.write__kid', 'ready', 4000)
  // Sin texto no avanza: el chico pide al menos un deseo.
  await page.getByRole('button', { name: '¡Mi carta está lista!' }).click()
  await page.getByText('¡Escribí aunque sea un deseo!').waitFor()
  const text = page.getByRole('textbox', { name: 'Tu carta para Papá Noel' })
  // Sin texto se pone a pensar; al escribir, escribe (secuencia dibujada).
  await acting(page, '.write__kid', 'think', 1000)
  await text.pressSequentially('Hola', { delay: 30 })
  await acting(page, '.write__kid', 'write', 2000)
  await text.fill(SECRET)
  // El chico se sienta en el borde de la carta: nunca tapa el área de texto.
  const kidTop = await page.locator('.write__kid').evaluate(el => el.getBoundingClientRect().top)
  const textBottom = await text.evaluate(el => el.getBoundingClientRect().bottom)
  assert.ok(kidTop >= textBottom - 4, `${label}: el chico tapa el texto (${kidTop} < ${textBottom})`)
  await page.getByRole('button', { name: '+ Una pelota' }).click()
  assert.match(await text.inputValue(), /• Una pelota/, `${label}: la idea no se sumó a la carta`)
  await page.getByRole('button', { name: 'Pegar estrella' }).click()
  await page.getByRole('button', { name: 'Pegar corazón' }).click()
  assert.equal(await page.locator('.letter .placed-sticker').count(), 2, `${label}: stickers`)
  await page.getByRole('button', { name: 'Sacar corazón' }).click()
  assert.equal(await page.locator('.letter .placed-sticker').count(), 1, `${label}: tocar un sticker lo saca`)
  await noOverflow(page, `${label} escribir`)
}

try {
  // ---------- Lobby ----------
  const hub = await browser.newPage({ viewport: { width: 390, height: 844 } })
  watch(hub, 'lobby')
  await hub.goto(`${origin}/`)
  await hub.getByRole('heading', { level: 1, name: /NODO\s*Arcade/ }).waitFor()
  assert.equal(await hub.getByRole('link').count(), 2, 'El lobby debería tener 2 juegos jugables')
  await noOverflow(hub, 'lobby')
  await shot(hub, 'lobby-390')
  await hub.getByRole('link', { name: /Tu carta a Papá Noel/ }).click()
  await hub.waitForURL('**/carta/')
  await hub.close()

  // ---------- Recorrido completo en varios tamaños ----------
  for (const [width, height] of [[390, 844], [320, 640], [768, 1024], [1440, 900]]) {
    const label = `${width}×${height}`
    const full = width === 390
    const page = await browser.newPage({ viewport: { width, height } })
    watch(page, label)
    await page.goto(cartaURL)
    await page.getByRole('heading', { level: 1, name: /Tu carta\s*a Papá Noel/ }).waitFor()
    await noOverflow(page, `${label} bienvenida`)
    await page.waitForTimeout(600)
    await shot(page, `1-bienvenida-${width}`)

    // Inicio: título y "Empezar" → cuento en dos viñetas (cada una espera "Siguiente") → "¡Escribir mi carta!".
    // "Saltar cuento" va directo a elegir personaje.
    await page.getByRole('button', { name: 'Empezar' }).click()
    if (full) {
      await page.getByText('Muy lejos de acá, donde la nieve brilla de noche').waitFor()
      await page.locator('.vignette--casita img').waitFor()
      await shot(page, '1b-cuento-casita-390')
      // Nada avanza solo: la viñeta sigue ahí aunque pase el tiempo de lectura.
      await page.waitForTimeout(5000)
      assert.equal(await page.getByText('Muy lejos de acá').count(), 1, 'El cuento avanzó solo')
      await page.getByRole('button', { name: /Siguiente/ }).click()
      await page.getByText('Adentro, Papá Noel espera cartas').waitFor()
      await page.locator('.vignette--espera .sprite[data-state="wait"]').waitFor()
      await page.waitForTimeout(500)
      await shot(page, '1c-cuento-espera-390')
      await page.getByRole('button', { name: '¡Escribir mi carta!' }).click()
    } else {
      await page.getByRole('button', { name: 'Saltar cuento' }).click()
    }
    await page.getByRole('heading', { name: '¿Quién te acompaña a escribir?' }).waitFor()
    assert.equal(await page.getByRole('button', { name: '¡Vamos a escribir!' }).count(), 0, 'El botón aparece sin elegir')
    await page.getByRole('radio', { name: 'La nena' }).click()
    assert.equal(await page.getByRole('radio', { name: 'La nena' }).getAttribute('aria-checked'), 'true')
    await page.locator('.kid-pick.is-on .sprite[data-state="chosen"]').waitFor()
    await noOverflow(page, `${label} elegir`)
    await page.waitForTimeout(500)
    await shot(page, `2-elegir-${width}`)
    await page.getByRole('button', { name: '¡Vamos a escribir!' }).click()

    await writeLetter(page, label)
    await shot(page, `3-escribir-${width}`)
    await page.getByRole('button', { name: '¡Mi carta está lista!' }).click()

    const send = page.getByRole('button', { name: '¡Mandar al Polo Norte!' })
    await page.locator('.fold').getByText(SECRET).first().waitFor({ state: 'attached' })
    // Montaje: el chico dobla (plano general) → detalle del plegado → vuelve al chico → … → parado con el sobre.
    if (full) {
      await acting(page, '.env-wide', 'fold', 6000)
      await page.locator('.envelope-scene.shot-insert .env-stage.is-fold-1').waitFor({ timeout: 6000 })
      await acting(page, '.env-wide', 'envelope', 6000)
    }
    await page.waitForFunction(() => !document.querySelector('.env-actions button')?.hasAttribute('disabled'), null, { timeout: 22000 })
    await acting(page, '.env-wide', 'proud', 2000)
    // Un solo sobre, el del juego, en la mano del chico (tapa el dibujado de la pose).
    assert.equal(await page.locator('.env-wide .env').count(), 1, 'Hay más de un sobre en el plano general')
    assert.equal(await page.locator('.env-wide .sprite__held-item:not(.is-hidden)').count(), 1, 'El sobre no está en la mano')
    await noOverflow(page, `${label} sobre`)
    await noBrokenImages(page, `${label} sobre`)
    await page.waitForTimeout(500) // la captura, después del fundido de pose y de la entrada de los botones
    await shot(page, `4-sobre-${width}`)
    await send.click()
    // El sobre sale de la mano del chico, que saluda.
    await page.locator('.kid-env.is-flying').waitFor({ state: 'attached' })
    await acting(page, '.env-wide', 'sky', 2000)

    await page.getByText('¡Allá va tu carta!').waitFor()
    if (full) {
      // Una vez se mira el viaje entero: las tomas se encadenan solas hasta la casa.
      await page.getByText('Cruzando el mundo entero…').waitFor({ timeout: 9000 })
      await shot(page, '5-viaje-tierra-390')
      await page.getByText('La Ciudad de las Luces, donde vive Papá Noel').waitFor({ timeout: 12000 })
      await page.waitForTimeout(2200)
      await shot(page, '6-viaje-aldea-390')
    } else {
      await page.getByRole('button', { name: 'Saltar el viaje' }).click()
    }

    await page.getByRole('heading', { name: '¡Tu carta llegó al Polo Norte!' }).waitFor({ state: 'attached', timeout: 15000 })
    if (full) {
      // Papá Noel: estira la mano, agarra, sostiene, abre y lee en voz alta lo que escribió el chico.
      // Continuidad: el sobre que llega es el mismo que agarra, sostiene y abre (uno solo, siempre visible).
      // Lo ve venir ANTES de estirar la mano: el sobre ya está en la ventana y Papá Noel sigue en "espera".
      await page.locator('.house.step-notice').waitFor({ timeout: 8000 })
      await acting(page, '.room__santa', 'wait', 500)
      assert.equal(await page.locator('.room .env').count(), 1, 'El sobre no aparece cuando Papá Noel lo ve venir')
      for (const state of ['reach', 'catch', 'hold', 'open']) {
        await acting(page, '.room__santa', state, 8000)
        assert.equal(await page.locator('.room .env').count(), 1, `Hay más de un sobre en la casa (${state})`)
      }
      await page.locator('.room__santa .env--open').waitFor({ state: 'attached' })
      // La hoja sale del sobre abierto antes de la pose de lectura.
      await page.locator('.room__santa .env--open .env__sheet').waitFor({ state: 'attached', timeout: 8000 })
      await acting(page, '.room__santa', 'open', 500)
      await page.locator('.held__letter').getByText(SECRET).waitFor({ timeout: 8000 })
      await acting(page, '.room__santa', 'read', 1000)
      await shot(page, '7-casa-lee-390')
      // La lectura en voz alta dura lo que tarda en leerse: el globo sigue ahí a los 4 s.
      await page.waitForTimeout(4000)
      assert.equal(await page.locator('.held__letter').count(), 1, 'El globo de lectura desapareció antes de poder leerlo')
      await acting(page, '.room__santa', 'moved', 12000)
      await acting(page, '.room__santa', 'happy', 8000)
      await acting(page, '.room__santa', 'wave', 8000)
    } else {
      await page.getByRole('button', { name: 'Saltar al final' }).click()
    }
    await page.locator('.final-sheet.is-on').waitFor({ timeout: 20000 })
    await acting(page, '.room__santa', 'love', 2000)
    await acting(page, '.final-sheet__kid', 'final', 2000)
    await noBrokenImages(page, `${label} casa`)
    await page.waitForTimeout(900)
    await noOverflow(page, `${label} final`)
    await shot(page, `8-final-${width}`)

    // Privacidad: la carta no quedó guardada en el navegador.
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))
    assert.ok(!stored.includes('bici violeta'), 'La carta quedó guardada en el navegador')

    await page.getByRole('button', { name: 'Escribir otra carta' }).click()
    assert.equal(await page.getByRole('textbox', { name: 'Tu carta para Papá Noel' }).inputValue(), '', 'La carta nueva no empieza vacía')
    assert.equal(await page.locator('.write__kid .sprite--nena').count(), 1, 'Se perdió el personaje elegido')
    if (full) {
      await page.getByRole('textbox', { name: 'Tu carta para Papá Noel' }).fill('Hola')
      await page.getByRole('button', { name: '¡Mi carta está lista!' }).click()
      await page.waitForFunction(() => !document.querySelector('.env-actions button')?.hasAttribute('disabled'), null, { timeout: 22000 })
      await page.getByRole('button', { name: '¡Mandar al Polo Norte!' }).click()
      await page.getByRole('button', { name: 'Saltar el viaje' }).click()
      await page.getByRole('button', { name: 'Saltar al final' }).click()
      await page.locator('.final-sheet.is-on').waitFor({ timeout: 20000 })
      await page.getByRole('button', { name: 'Volver al inicio' }).click()
      // Partida nueva: vuelve la pantalla de inicio (no la intro directamente).
      await page.getByRole('button', { name: 'Empezar' }).waitFor()
    }
    await page.close()
    process.stdout.write(`OK ${label}: bienvenida, elegir, escribir, sobre, viaje, casa y final\n`)
  }

  // ---------- Teclado + movimiento reducido ----------
  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  watch(reduced, 'reducido')
  await reduced.goto(cartaURL)
  await reduced.getByRole('button', { name: 'Empezar' }).focus()
  await reduced.keyboard.press('Enter')
  // El cuento se recorre con teclado: "Siguiente" y después "¡Escribir mi carta!" (ambos reciben el foco).
  await reduced.getByRole('button', { name: /Siguiente/ }).focus()
  await reduced.keyboard.press('Enter')
  await reduced.getByRole('button', { name: '¡Escribir mi carta!' }).focus()
  await reduced.keyboard.press('Enter')
  await reduced.getByRole('radio', { name: 'El nene' }).focus()
  await reduced.keyboard.press('Enter')
  await reduced.getByRole('button', { name: '¡Vamos a escribir!' }).focus()
  await reduced.keyboard.press('Enter')
  await reduced.getByRole('textbox', { name: 'Tu carta para Papá Noel' }).fill('Gracias por todo')
  await reduced.getByRole('button', { name: '¡Mi carta está lista!' }).focus()
  await reduced.keyboard.press('Enter')
  // Sin animación: el sobre está listo al instante.
  const sendReduced = reduced.getByRole('button', { name: '¡Mandar al Polo Norte!' })
  assert.equal(await sendReduced.isDisabled(), false, 'Con movimiento reducido el sobre debería estar listo enseguida')
  await sendReduced.focus()
  await reduced.keyboard.press('Enter')
  await reduced.locator('.journey.is-reduced').waitFor()
  await reduced.getByRole('heading', { name: '¡Tu carta llegó al Polo Norte!' }).waitFor({ state: 'attached', timeout: 18000 })
  await reduced.locator('.final-sheet.is-on').waitFor()
  await shot(reduced, '8-final-reducido-390')
  await reduced.close()

  // ---------- Tacto ----------
  const touch = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  watch(touch, 'tacto')
  await touch.goto(cartaURL)
  await touch.getByRole('button', { name: 'Empezar' }).tap()
  await touch.getByRole('button', { name: 'Saltar cuento' }).tap()
  await touch.getByRole('radio', { name: 'El nene' }).tap()
  await touch.getByRole('button', { name: '¡Vamos a escribir!' }).tap()
  await touch.getByRole('button', { name: '+ Un peluche' }).tap()
  await touch.getByRole('button', { name: 'Pegar regalo' }).tap()
  await touch.getByRole('button', { name: '¡Mi carta está lista!' }).tap()
  await touch.getByRole('button', { name: '¡Mandar al Polo Norte!' }).waitFor()
  await touch.close()

  assert.deepEqual(foreign, [], 'Hubo peticiones a otros sitios')
  assert.deepEqual(errors, [])
  process.stdout.write('OK lobby, teclado, tacto, movimiento reducido, privacidad (sin peticiones externas ni carta guardada) y consola sin errores\n')
} finally {
  await browser.close()
  await server.close()
}
