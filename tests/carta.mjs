// Prueba funcional de "Tu carta a Papá Noel" (/carta/) y del lobby (/). Levanta su propio servidor Vite.
// Cubre: bienvenida, elegir personaje, escribir (texto, ideas, stickers), ensobrado, viaje completo y salteado,
// llegada y final, "escribir otra carta", "volver al inicio", varios viewports, teclado, movimiento reducido,
// consola limpia y PRIVACIDAD: ninguna petición sale del propio sitio y la carta no queda guardada en el navegador.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'

// Con NODO_URL=https://… prueba el sitio publicado en lugar del servidor local (capturas en qa/.publicado, fuera de git).
const LIVE = process.env.NODO_URL?.replace(/\/$/, '')
const SHOTS = LIVE ? 'qa/.publicado' : 'qa/screenshots'
const PORT = 5198
const server = await createServer({ server: { port: PORT, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
if (!LIVE) await server.listen()
const origin = LIVE ?? `http://127.0.0.1:${PORT}`
const cartaURL = `${origin}/carta/`
const SECRET = 'Quiero una bici violeta para Lupe'

await mkdir(`${SHOTS}/carta`, { recursive: true })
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
const shot = (page, name) => page.screenshot({ path: `${SHOTS}/carta/${name}.png` })
/** Ninguna imagen rota: todas las que ya cargaron tienen tamaño real. */
async function noBrokenImages(page, label) {
  const broken = await page.evaluate(() => [...document.images].filter(img => img.complete && img.naturalWidth === 0).map(img => img.src))
  assert.deepEqual(broken, [], `${label}: imágenes rotas`)
}
/** Espera a que un personaje esté actuando un estado. */
const acting = (page, scope, state, timeout = 15000) => page.locator(`${scope} .sprite[data-state="${state}"]`).first().waitFor({ state: 'attached', timeout })

/** Cuántos sobres se ven en pantalla (los ocultos en la mano no cuentan). */
const visibleEnvelopes = page => page.evaluate(() => [...document.querySelectorAll('.env')].filter(el => {
  if (el.closest('.is-hidden')) return false
  const r = el.getBoundingClientRect()
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'
}).length)
const center = r => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 })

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
  // Catálogo infantil: la carta y el mapa. El juego para adultos no aparece (ni texto, ni imagen, ni link).
  assert.equal(await hub.getByRole('link').count(), 2, 'El lobby debería tener 2 juegos jugables')
  await hub.getByRole('link', { name: /¿Dónde anda Papá Noel\?/ }).waitFor()
  const hubText = await hub.locator('body').innerText()
  assert.ok(!/hasta las bolas/i.test(hubText), 'El juego para adultos aparece en el catálogo infantil')
  assert.equal(await hub.locator('a[href*="hasta-las-bolas"], img[src*="hasta-las-bolas"]').count(), 0, 'El lobby enlaza o muestra el juego para adultos')
  assert.equal(await hub.locator('.card.is-soon a, .card.is-soon button').count(), 0, 'Un juego "próximamente" tiene un botón falso')
  await noOverflow(hub, 'lobby')
  await shot(hub, 'lobby-390')
  await hub.getByRole('link', { name: /Tu carta a Papá Noel/ }).click()
  await hub.waitForURL('**/carta/')
  await hub.close()

  // ---------- Recorrido completo en varios tamaños ----------
  // Firma: con nombre (390, 1440), sin nombre (320) y con algo que parece HTML (768: tiene que quedar como texto).
  const SIGN = { 390: 'Lupe', 320: '', 768: '<i>Tomi</i>', 1440: 'Lupe' }
  for (const [width, height] of [[390, 844], [320, 640], [768, 1024], [1440, 900]]) {
    const label = `${width}×${height}`
    const full = width === 390
    const name = SIGN[width]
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
    // La firma es opcional: solo nombre o apodo, sin apellido ni otros datos.
    const sign = page.getByRole('textbox', { name: /firmar tu cartita/ })
    assert.equal(await page.locator('.letter input, .letter textarea').count(), 2, `${label}: la carta pide más datos que texto y firma`)
    if (name) {
      await sign.fill(name)
      assert.equal(await sign.inputValue(), name, `${label}: la firma no quedó`)
    }
    if (full) {
      // Los comienzos sugeridos se suman al texto y dejan el cursor listo para seguir.
      await page.getByRole('button', { name: /Mi deseo es/ }).click()
      assert.match(await page.getByRole('textbox', { name: 'Tu carta para Papá Noel' }).inputValue(), /Mi deseo es…/, 'El comienzo sugerido no se sumó')
      assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName), 'Tu carta para Papá Noel', 'El foco no volvió al texto')
    }
    await shot(page, `3-escribir-${width}`)
    await page.getByRole('button', { name: '¡Mi carta está lista!' }).click()

    const send = page.getByRole('button', { name: '¡Llevarla al buzón!' })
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
    // El sobre lleva la firma ("De: …") como texto, nunca como HTML.
    if (name) assert.equal(await page.locator('.env__from').first().textContent(), `De: ${name}`, `${label}: el sobre no lleva la firma`)
    else assert.equal(await page.locator('.env__from').count(), 0, `${label}: sobre con remitente sin firma`)
    await send.click()
    // El chico sale caminando con el sobre en la mano, rumbo al buzón.
    await page.locator('.env-wide__kid.is-leaving').waitFor({ state: 'attached' })
    await acting(page, '.env-wide', 'walk', 2000)

    // ---------- El buzón mágico ----------
    await page.locator('.mailbox-scene').waitFor()
    await page.getByText('Con el sobre bien apretadito, vamos hasta el buzón mágico.').waitFor()
    if (full) {
      // Un solo sobre: en la mano mientras camina y se estira…
      await page.locator('.mailbox-scene.step-hello').waitFor({ timeout: 5000 })
      await shot(page, '5a-buzon-llega-390')
      assert.equal(await visibleEnvelopes(page), 1, 'Buzón: no hay exactamente un sobre al llegar')
      await page.locator('.mailbox-scene.step-reach').waitFor({ timeout: 4000 })
      await page.waitForTimeout(500)
      const fist = center(await page.locator('.mb-kid .sprite__held-item').boundingBox())
      assert.equal(await visibleEnvelopes(page), 1, 'Buzón: no hay exactamente un sobre al estirarse')
      // …y en la ranura: el sobre pasa a la capa del buzón en el MISMO punto donde lo tenía el puño.
      await page.locator('.mailbox-scene.step-insert').waitFor({ timeout: 3000 })
      const slot = center(await page.locator('.mb-slot__env').boundingBox())
      const kidH = (await page.locator('.mb-kid').boundingBox()).height
      const gap = Math.hypot(fist.x - slot.x, fist.y - slot.y)
      assert.ok(gap < kidH * 0.08, `Buzón: el sobre salta entre el puño y la ranura (${gap.toFixed(1)}px)`)
      assert.equal(await page.locator('.mb-kid .sprite__held-item.is-hidden').count(), 1, 'Buzón: el chico sigue teniendo el sobre mientras entra')
      assert.equal(await visibleEnvelopes(page), 1, 'Buzón: dos sobres mientras entra por la ranura')
      await page.waitForTimeout(500)
      await shot(page, '5b-buzon-ranura-390')
      // Adentro: no queda ningún sobre a la vista hasta que la magia lo hace salir volando.
      await page.locator('.mailbox-scene.step-gone').waitFor({ timeout: 3000 })
      assert.equal(await visibleEnvelopes(page), 0, 'Buzón: el sobre sigue a la vista después de entrar')
      await page.locator('.mailbox-scene.step-glow .mb-box.is-glowing').waitFor({ timeout: 3000 })
      await page.getByText('El buzón se iluminó… ¡tilín, tilín! La magia ya empezó.').waitFor()
      await page.waitForTimeout(900)
      await shot(page, '5c-buzon-magia-390')
      await page.locator('.mailbox-scene.step-rise .mb-flyer .env').waitFor({ timeout: 8000 })
      assert.equal(await visibleEnvelopes(page), 1, 'Buzón: no es una sola carta la que sale volando')
      await page.getByText('Y tu carta salió volando, derechito al cielo.').waitFor()
    } else {
      await page.getByRole('button', { name: 'Saltar', exact: true }).click()
    }

    await page.getByText('Allá va tu carta, entre las estrellas.').waitFor({ timeout: 12000 })
    if (full) {
      // Pausa: el viaje se queda quieto (el subtítulo no cambia) hasta tocar "Reanudar".
      const pause = page.getByRole('button', { name: 'Pausa' })
      await pause.click()
      await page.locator('.journey.is-paused').waitFor()
      await page.waitForTimeout(4500)
      assert.equal(await page.getByText('Allá va tu carta, entre las estrellas.').count(), 1, 'El viaje avanzó en pausa')
      await page.getByRole('button', { name: 'Reanudar' }).click()
      // Una vez se mira el viaje entero: las tomas se encadenan solas hasta la casa.
      await page.getByText('Cruza el mundo entero, más rápido que un cometa.').waitFor({ timeout: 14000 })
      await shot(page, '6a-viaje-tierra-390')
      await page.getByText('Esta es la Ciudad de las Luces. En esa casita espera Papá Noel.').waitFor({ timeout: 16000 })
      await page.waitForTimeout(2200)
      await shot(page, '6b-viaje-aldea-390')
    } else {
      await page.getByRole('button', { name: 'Saltar el viaje' }).click()
    }

    await page.getByRole('heading', { name: '¡Tu cartita llegó al Polo Norte!' }).waitFor({ state: 'attached', timeout: 20000 })
    // Llegó: el mapa queda abierto en este navegador (marca anónima, sin la carta).
    assert.equal(await page.evaluate(() => localStorage.getItem('nodo-arcade:carta-enviada')), '1', `${label}: no se abrió el mapa`)
    if (full) {
      // La oficina mágica de correspondencia: llegada (afuera) → duende clasificando → Papá Noel sentado.
      await page.locator('.house.step-afuera .office__outside.is-on').waitFor({ timeout: 4000 })
      await page.getByText('Tu carta llegó a la oficina mágica de correspondencia.').waitFor()
      await page.locator('.house.step-duende').waitFor({ timeout: 15000 })
      await page.getByText('¡Che, mirá cuántas cartas llegaron hoy!').waitFor()
      await acting(page, '.office__elf:not(.is-off)', 'sort', 500)
      await page.locator('.house.step-papa').waitFor({ timeout: 10000 })
      await acting(page, '.office__santa:not(.is-off)', 'sit', 500)
      // Se abre la puerta (nunca las dos puertas a la vez) y entra UN sobre.
      await page.locator('.house.step-puerta').waitFor({ timeout: 10000 })
      assert.equal(await page.locator('.layer--puerta-abierta').count(), 1)
      assert.equal(await page.locator('.layer--puerta-cerrada').count(), 0, 'Las dos puertas a la vez')
      // Lo ve, se para, lo sigue con la mirada, estira los brazos, lo recibe, lo sostiene, lo abre, lo lee.
      for (const [step, state] of [['ve', 'wait'], ['mira', 'wait'], ['estira', 'reach'], ['atrapa', 'reach'], ['sostiene', 'catch'], ['abre', 'open']]) {
        await page.locator(`.house.step-${step}`).waitFor({ timeout: 12000 })
        await acting(page, '.office__santa--up', state, 1500)
        assert.equal(await visibleEnvelopes(page), 1, `Oficina: no hay exactamente un sobre a la vista (${step})`)
        if (step === 'sostiene') await page.getByText(name ? `¡Jo, jo, jo! ¡Pero qué alegría! ¡Una cartita de ${name}!` : '¡Una cartita para mí!').waitFor({ timeout: 3000 })
      }
      await page.locator('.office__santa--up .env--open .env__sheet').waitFor({ state: 'attached', timeout: 8000 })
      await page.locator('.office__caption').getByText(SECRET).waitFor({ timeout: 8000 })
      await acting(page, '.office__santa--up', 'read', 1000)
      await shot(page, '7-casa-lee-390')
      // La lectura dura lo que tarda en leerse: el subtítulo sigue a los 4 s.
      await page.waitForTimeout(4000)
      assert.equal(await page.locator('.office__caption').getByText(SECRET).count(), 1, 'La lectura desapareció antes de poder leerla')
      await acting(page, '.office__santa--up', 'moved', 12000)
      await page.getByText('Voy a leer tus deseos con mucho cariño').waitFor()
      await acting(page, '.office__santa--up', 'happy', 12000)
      await page.getByText('¡Nos vemos en Nochebuena para celebrar!').waitFor()
      await acting(page, '.office__santa--up', 'wave', 12000)
      await page.getByText('¿querés descubrir por dónde anda mi trineo?').first().waitFor()
    } else {
      await page.getByRole('button', { name: 'Saltar al final' }).click()
    }
    await page.locator('.final-sheet.is-on').waitFor({ timeout: 25000 })
    await acting(page, '.office__santa--up', 'love', 2000)
    await acting(page, '.final-sheet__kid', 'final', 2000)
    await noBrokenImages(page, `${label} oficina`)
    await page.waitForTimeout(900)
    await noOverflow(page, `${label} final`)
    // El cierre de Papá Noel invita al mapa; la firma siempre como texto.
    const quote = await page.locator('.final-sheet__quote p').textContent()
    assert.ok(quote.includes('¿querés descubrir por dónde anda mi trineo? ¡Te mando un abrazo navideño enorme!'), `${label}: final (${quote})`)
    assert.equal(await page.locator('.final-sheet__quote i, .letter i, .env__from i, .caption i').count(), 0, `${label}: la firma se interpretó como HTML`)
    assert.equal(await page.getByRole('link', { name: '¡Quiero ver dónde anda Papá Noel!' }).getAttribute('href'), '/donde-anda/')
    await page.getByText('el envío es parte de la magia del juego').waitFor({ state: 'attached' })
    await shot(page, `8-final-${width}`)

    // Privacidad: ni la carta ni la firma quedan guardadas en el navegador.
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))
    assert.ok(!stored.includes('bici violeta'), 'La carta quedó guardada en el navegador')
    if (name) assert.ok(!stored.includes(name), 'La firma quedó guardada en el navegador')

    await page.getByRole('button', { name: 'Escribir otra carta' }).click()
    assert.equal(await page.getByRole('textbox', { name: 'Tu carta para Papá Noel' }).inputValue(), '', 'La carta nueva no empieza vacía')
    assert.equal(await page.getByRole('textbox', { name: /firmar tu cartita/ }).inputValue(), name, 'La firma no se mantuvo para la otra carta')
    assert.equal(await page.locator('.write__kid .sprite--nena').count(), 1, 'Se perdió el personaje elegido')
    if (full) {
      await page.getByRole('textbox', { name: 'Tu carta para Papá Noel' }).fill('Hola')
      await page.getByRole('button', { name: '¡Mi carta está lista!' }).click()
      await page.waitForFunction(() => !document.querySelector('.env-actions button')?.hasAttribute('disabled'), null, { timeout: 22000 })
      await page.getByRole('button', { name: '¡Llevarla al buzón!' }).click()
      await page.getByRole('button', { name: 'Saltar', exact: true }).click()
      await page.getByRole('button', { name: 'Saltar el viaje' }).click()
      await page.getByRole('button', { name: 'Saltar al final' }).click()
      await page.locator('.final-sheet.is-on').waitFor({ timeout: 20000 })
      await page.getByRole('button', { name: 'Volver al inicio' }).click()
      // Partida nueva: vuelve la pantalla de inicio (no la intro directamente).
      await page.getByRole('button', { name: 'Empezar' }).waitFor()
      // Partida nueva: la firma también se borró.
      await page.getByRole('button', { name: 'Empezar' }).click()
      await page.getByRole('button', { name: 'Saltar cuento' }).click()
      await page.getByRole('radio', { name: 'La nena' }).click()
      await page.getByRole('button', { name: '¡Vamos a escribir!' }).click()
      assert.equal(await page.getByRole('textbox', { name: /firmar tu cartita/ }).inputValue(), '', 'La firma quedó de la partida anterior')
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
  // La firma con teclado: se escribe, Enter la confirma (sale del campo) y no envía nada.
  const signKb = reduced.getByRole('textbox', { name: /firmar tu cartita/ })
  await signKb.focus()
  await reduced.keyboard.type('Juli')
  await reduced.keyboard.press('Enter')
  assert.equal(await signKb.evaluate(el => el === document.activeElement), false, 'Enter no confirmó la firma')
  assert.equal(await signKb.inputValue(), 'Juli')
  assert.equal(await reduced.getByRole('heading', { name: 'Escribí tu carta' }).count(), 1, 'Enter en la firma avanzó de escena')
  await reduced.getByRole('button', { name: '¡Mi carta está lista!' }).focus()
  await reduced.keyboard.press('Enter')
  // Sin animación: el sobre está listo al instante.
  const sendReduced = reduced.getByRole('button', { name: '¡Llevarla al buzón!' })
  assert.equal(await sendReduced.isDisabled(), false, 'Con movimiento reducido el sobre debería estar listo enseguida')
  await sendReduced.focus()
  await reduced.keyboard.press('Enter')
  // Buzón en postales quietas (con subtítulos), después el viaje también quieto, y la casa directo al final.
  await reduced.locator('.mailbox-scene.is-reduced').waitFor()
  await reduced.locator('.caption').first().waitFor()
  await shot(reduced, '5-buzon-reducido-390')
  await reduced.locator('.journey.is-reduced').waitFor({ timeout: 25000 })
  await reduced.getByRole('heading', { name: '¡Tu cartita llegó al Polo Norte!' }).waitFor({ state: 'attached', timeout: 40000 })
  assert.ok((await reduced.locator('.final-sheet__quote p').textContent()).includes('por dónde anda mi trineo'), 'Reducido: el final no invita al mapa')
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
  // Firma en el celular: el campo recibe el foco al tocarlo, queda a la vista y su letra no dispara el zoom de iOS.
  const signTouch = touch.getByRole('textbox', { name: /firmar tu cartita/ })
  await signTouch.tap()
  assert.ok(await signTouch.evaluate(el => el === document.activeElement), 'Tacto: la firma no recibe el foco')
  const fontPx = await signTouch.evaluate(el => parseFloat(getComputedStyle(el).fontSize))
  assert.ok(fontPx >= 16, `Tacto: la letra de la firma (${fontPx}px) hace zoom en iOS`)
  await touch.keyboard.type('Nico')
  const box = await signTouch.boundingBox()
  assert.ok(box.y >= 0 && box.y + box.height <= 844, 'Tacto: la firma quedó fuera de la pantalla')
  await touch.keyboard.press('Enter')
  await touch.getByRole('button', { name: '¡Mi carta está lista!' }).tap()
  await touch.getByRole('button', { name: '¡Llevarla al buzón!' }).waitFor()
  await touch.close()

  // ---------- Saludo mágico para familias (sin escribir nada personal) ----------
  const fam = await browser.newPage({ viewport: { width: 390, height: 844 } })
  watch(fam, 'saludo')
  await fam.goto(cartaURL)
  await fam.getByRole('button', { name: 'Empezar' }).click()
  await fam.getByRole('button', { name: 'Saltar cuento' }).click()
  await fam.getByRole('radio', { name: 'El nene' }).click()
  await fam.getByRole('button', { name: '¡Vamos a escribir!' }).click()
  await fam.getByRole('button', { name: /Mandar un saludo mágico/ }).click()
  await fam.getByRole('button', { name: '¡Llevarla al buzón!' }).waitFor()
  await fam.waitForFunction(() => !document.querySelector('.env-actions button')?.hasAttribute('disabled'), null, { timeout: 22000 })
  await fam.getByRole('button', { name: '¡Llevarla al buzón!' }).click()
  await fam.getByRole('button', { name: 'Saltar', exact: true }).click()
  await fam.getByRole('button', { name: 'Saltar el viaje' }).click()
  await fam.getByRole('heading', { name: '¡Tu saludo llegó al Polo Norte!' }).waitFor({ state: 'attached', timeout: 20000 })
  assert.equal(await fam.evaluate(() => localStorage.getItem('nodo-arcade:carta-enviada')), '1', 'El saludo mágico no abrió el mapa')
  await fam.close()
  // Desde el mapa cerrado: /carta/?saludo=1 llega con el saludo ya escrito.
  const famLink = await browser.newPage({ viewport: { width: 390, height: 844 } })
  watch(famLink, 'saludo-link')
  await famLink.goto(`${cartaURL}?saludo=1`)
  await famLink.getByRole('radio', { name: 'La nena' }).click()
  await famLink.getByRole('button', { name: '¡Vamos a escribir!' }).click()
  assert.match(await famLink.getByRole('textbox', { name: 'Tu carta para Papá Noel' }).inputValue(), /saludo mágico/)
  await famLink.close()

  // ---------- Mensaje según la fecha (hora de Argentina) ----------
  for (const [fecha, text] of [
    ['2026-12-24T22:00', '¡Hoy es Nochebuena!'],
    ['2026-12-25T12:00', '¡Feliz Navidad!'],
    ['2027-01-02T12:00', 'La Navidad ya pasó'],
    ['2026-12-10T12:00', '¡Nos vemos en Nochebuena para celebrar!'],
  ]) {
    const dated = await browser.newPage({ viewport: { width: 390, height: 844 } })
    watch(dated, `fecha ${fecha}`)
    await dated.goto(`${cartaURL}?escena=casa&paso=festeja&fecha=${fecha}`)
    await dated.locator('.house.step-festeja').waitFor()
    await dated.getByText(text).waitFor()
    await dated.close()
  }

  // ---------- Sonido ----------
  // Nada suena antes del primer gesto; música y sonido se apagan por separado; las preferencias de sonido
  // (solo encendido/apagado) son lo único que se guarda.
  const audio = await browser.newPage({ viewport: { width: 390, height: 844 } })
  watch(audio, 'sonido')
  // El sitio publicado no trae el visor de QA del audio: ahí se mira el motor de sonido del navegador.
  await audio.addInitScript(() => {
    window.__audios = []
    window.__notas = 0
    const Native = window.AudioContext
    window.AudioContext = class extends Native { constructor(...args) { super(...args); window.__audios.push(this) } }
    for (const Node of [OscillatorNode, AudioBufferSourceNode]) {
      const start = Node.prototype.start
      Node.prototype.start = function (...args) { window.__notas++; return start.apply(this, args) }
    }
  })
  await audio.goto(cartaURL)
  await audio.getByRole('button', { name: 'Empezar' }).waitFor()
  await audio.waitForTimeout(800)
  if (LIVE) {
    assert.equal(await audio.evaluate(() => window.__audios.length), 0, 'Se creó el contexto de audio antes del primer gesto')
    await audio.getByRole('button', { name: 'Empezar' }).click()
    await audio.waitForFunction(() => window.__audios[0]?.state === 'running' && window.__notas > 0, null, { timeout: 8000 })
    await audio.getByRole('button', { name: 'Silenciar' }).click()
    await audio.getByRole('button', { name: 'Activar sonido' }).waitFor()
    await audio.close()
  } else {
  const snap = () => audio.evaluate(() => window.__cartaAudio())
  let a = await snap()
  assert.equal(a.unlocked, false, 'El audio arrancó antes de que la persona tocara algo')
  assert.equal(a.context, 'none', 'Se creó el contexto de audio antes del primer gesto')
  await audio.getByRole('button', { name: 'Empezar' }).click()
  a = await snap()
  assert.equal(a.unlocked, true, 'El primer gesto no habilitó el audio')
  assert.equal(a.musicOn, true)
  await audio.getByRole('button', { name: 'Música activada' }).click()
  assert.equal((await snap()).musicOn, false, 'La música no se apagó')
  await audio.getByRole('button', { name: 'Silenciar' }).click()
  a = await snap()
  assert.equal(a.muted, true, 'El sonido general no se apagó')
  assert.equal(await audio.getByRole('button', { name: 'Música apagada' }).isDisabled(), true, 'La música se puede prender con todo silenciado')
  assert.equal(a.speaking, false, 'Hay una voz sonando sin archivos de voz')
  // Con el sonido apagado los subtítulos siguen: el cuento se lee igual.
  await audio.getByText('Muy lejos de acá, donde la nieve brilla de noche').waitFor()
  await audio.getByRole('button', { name: 'Activar sonido' }).click()
  await audio.getByRole('button', { name: 'Música apagada' }).click()
  assert.equal((await snap()).musicOn, true)
  await audio.close()
  }

  // ---------- Celular: encontrar las ideas y el botón final sin tapar la escritura ----------
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  watch(phone, 'celular')
  await phone.goto(`${cartaURL}?escena=escribir`)
  const more = phone.getByRole('button', { name: /Más abajo: ideas, stickers y enviar/ })
  await more.waitFor()
  const mb = await more.boundingBox()
  assert.ok(mb.y + mb.height <= 844, `La pista de "más abajo" no se ve al entrar: ${JSON.stringify(mb)}`)
  const dock = phone.locator('.write__dock')
  assert.equal(await dock.count(), 0, 'El botón de abajo aparece con la carta vacía')
  const paper = phone.getByRole('textbox', { name: 'Tu carta para Papá Noel' })
  await paper.fill('Quiero un abrazo gigante para mi familia.')
  await phone.waitForTimeout(200)
  // Escribiendo (teclado abierto) el botón de abajo no aparece: no tapa ni la carta ni el teclado.
  assert.equal(await dock.isVisible(), false, 'El botón de abajo tapa mientras se escribe')
  await paper.blur()
  await dock.waitFor()
  await phone.waitForTimeout(500) // termina de entrar
  const db = await dock.locator('button').boundingBox()
  const pb = await paper.boundingBox()
  assert.ok(db.y + db.height <= 844 && db.y >= pb.y + pb.height, `El botón de abajo tapa la carta: ${JSON.stringify({ db, pb })}`)
  await shot(phone, 'escribir-celular-boton-390')
  await more.click()
  await phone.getByText('Ideas para pedir').waitFor()
  await phone.waitForTimeout(900)
  const tb = await phone.locator('.tools').boundingBox()
  assert.ok(tb.y >= 0 && tb.y < 844 / 2, `"Más abajo" no lleva a las ideas: ${JSON.stringify(tb)}`)
  await shot(phone, 'escribir-celular-ideas-390')
  // Con el botón de verdad a la vista, el de abajo se va (nunca hay dos).
  await phone.getByRole('button', { name: '¡Mi carta está lista!' }).scrollIntoViewIfNeeded()
  await phone.waitForTimeout(300)
  assert.equal(await dock.count(), 0, 'Quedaron dos botones de "¡Mi carta está lista!" a la vista')

  // ---------- Papá Noel leyendo: Pausa (frena todo), Repetir y Seguir ----------
  await phone.goto(`${cartaURL}?escena=casa&paso=sostiene&firma=Lupe`)
  const caption = phone.locator('.office__caption')
  await caption.getByText('¡Una cartita de Lupe!').waitFor({ timeout: 10000 })
  await phone.waitForTimeout(600)
  await phone.getByRole('button', { name: 'Pausa' }).click()
  const world = () => phone.locator('.office__stage .stage__world').evaluate(el => getComputedStyle(el).transform)
  const frozen = { text: await caption.innerText(), cam: await world(), santa: await phone.locator('.office__santa--up .sprite').first().getAttribute('data-state') }
  await phone.waitForTimeout(5000)
  assert.equal(await caption.innerText(), frozen.text, 'En pausa la lectura avanzó')
  assert.equal(await world(), frozen.cam, 'En pausa la cámara siguió moviéndose')
  assert.equal(await phone.locator('.office__santa--up .sprite').first().getAttribute('data-state'), frozen.santa, 'En pausa Papá Noel cambió de pose')
  await shot(phone, 'oficina-pausa-390')
  await phone.getByRole('button', { name: 'Reanudar' }).click()
  // Repetir: la misma frase vuelve a empezar (no se pierde).
  await phone.getByRole('button', { name: 'Repetir' }).click()
  await phone.waitForTimeout(1500)
  assert.equal(await caption.innerText(), frozen.text, 'Repetir no mantuvo la frase')
  // Seguir: la próxima frase, sin esperar (lo que escribió el chico).
  await phone.getByRole('button', { name: 'Seguir' }).click()
  await caption.getByText('«Querido Papá Noel:').waitFor({ timeout: 3000 })
  await shot(phone, 'oficina-seguir-390')
  await phone.getByRole('button', { name: 'Seguir' }).click()
  await caption.getByText('¡Qué hermoso que me hayas escrito!').waitFor({ timeout: 3000 })
  // Una frase larga no se va antes de poder leerla: a los 5 s sigue en pantalla.
  await phone.waitForTimeout(5000)
  assert.ok((await caption.innerText()).includes('¡Qué hermoso que me hayas escrito!'), 'La frase larga desapareció antes de los 5 s')
  await phone.close()
  process.stdout.write('OK celular: pista y botón final al escribir; lectura con Pausa, Repetir y Seguir\n')

  assert.deepEqual(foreign, [], 'Hubo peticiones a otros sitios')
  assert.deepEqual(errors, [])
  process.stdout.write('OK lobby, teclado, tacto, sonido, movimiento reducido, privacidad (sin peticiones externas ni carta ni firma guardadas) y consola sin errores\n')
} finally {
  await browser.close()
  await server.close()
}
