// Prueba aislada del desbloqueo de "¿Dónde anda Papá Noel?" desde un navegador LIMPIO (perfil nuevo, sin nada
// guardado). Levanta su propio servidor Vite. No da nada por desbloqueado: cada perfil arranca vacío y se
// comprueba que lo esté, para no confundir una sesión desbloqueada antes con una falla.
// Cubre:
//   1. Perfil nuevo: el mapa está cerrado y no hay nada guardado.
//   2. Alternativa para familias ("Mandar un saludo mágico"): se manda sin escribir nada y abre el mapa.
//   3. Carta escrita (con firma y deseo): al llegar a la oficina abre el mapa.
//   4. La marca anónima sobrevive a cerrar el navegador y volver a abrirlo (mismo perfil).
//   5. En el navegador no queda ni el nombre ni los deseos (localStorage, sessionStorage, cookies, IndexedDB).
//   6. Nadie pide ubicación ni permisos, y no hay peticiones a otros sitios.
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { createServer } from 'vite'

// Con NODO_URL=https://… prueba el sitio publicado en lugar del servidor local (capturas en qa/.publicado, fuera de git).
const LIVE = process.env.NODO_URL?.replace(/\/$/, '')
const PORT = 5196
const server = await createServer({ server: { port: PORT, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' })
if (!LIVE) await server.listen()
const origin = LIVE ?? `http://127.0.0.1:${PORT}`
const FLAG = 'nodo-arcade:carta-enviada'
const NAME = 'Lunita'
const WISH = 'una bicicleta violeta con canasto'
const errors = []
const foreign = []
const profiles = []

/** Cuenta cualquier intento de pedir ubicación o permisos del dispositivo (se guarda en sessionStorage para sobrevivir a la navegación). */
const spyLocation = () => {
  const count = () => sessionStorage.setItem('__ubicacion', String(Number(sessionStorage.getItem('__ubicacion') ?? 0) + 1))
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition = count
    navigator.geolocation.watchPosition = count
  }
  if (navigator.permissions) navigator.permissions.query = () => { count(); return Promise.resolve({ state: 'denied' }) }
}

/** Un perfil de Chrome nuevo, vacío, en una carpeta temporal propia. */
async function freshProfile(dir) {
  const context = await chromium.launchPersistentContext(dir, { headless: true, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await context.addInitScript(spyLocation)
  const page = context.pages()[0] ?? await context.newPage()
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`) })
  page.on('request', request => {
    const u = request.url()
    if (!u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:')) foreign.push(u)
  })
  return { context, page }
}
async function newDir() {
  const dir = await mkdtemp(join(tmpdir(), 'nodo-desbloqueo-'))
  profiles.push(dir)
  return dir
}

/** Todo lo que el sitio guardó en el navegador: almacenamiento, cookies y bases de IndexedDB. */
async function stored(page, context) {
  const web = await page.evaluate(async () => ({
    local: { ...localStorage },
    session: Object.fromEntries(Object.entries({ ...sessionStorage }).filter(([key]) => key !== '__ubicacion')),
    idb: indexedDB.databases ? (await indexedDB.databases()).map(db => db.name) : [],
  }))
  return { ...web, cookies: (await context.cookies()).map(c => `${c.name}=${c.value}`) }
}
const geoCalls = page => page.evaluate(() => Number(sessionStorage.getItem('__ubicacion') ?? 0))

async function expectLocked(page, label) {
  await page.goto(`${origin}/donde-anda/`)
  await page.getByText('Primero, una carta mágica').waitFor()
  assert.equal(await page.getByRole('button', { name: '¡Vamos a buscarlo!' }).count(), 0, `${label}: el mapa se puede empezar sin carta`)
  assert.equal(await page.locator('.map-screen').count(), 0, `${label}: se ve el mapa sin carta`)
}
async function expectOpen(page, label) {
  await page.goto(`${origin}/donde-anda/`)
  await page.getByRole('button', { name: '¡Vamos a buscarlo!' }).waitFor({ timeout: 10000 }).catch(() => assert.fail(`${label}: el mapa sigue cerrado`))
}
/** Del sobre a la oficina, salteando las animaciones (el envío se completa igual: la marca se anota al llegar). */
async function sendToOffice(page) {
  await page.getByRole('button', { name: '¡Mi carta está lista!' }).click()
  // La animación del sobre dura unos 14,7 s antes de habilitar el botón.
  await page.getByRole('button', { name: '¡Llevarla al buzón!' }).click({ timeout: 30000 })
  await page.getByRole('button', { name: 'Saltar', exact: true }).click()
  await page.getByRole('button', { name: 'Saltar el viaje' }).click()
  await page.getByRole('button', { name: 'Saltar al final' }).click()
  await page.locator('.final-sheet.is-on').waitFor({ timeout: 20000 })
}

try {
  // ---------- 1 y 2: perfil limpio → cerrado → saludo mágico (sin escribir nada) → abierto ----------
  {
    const { context, page } = await freshProfile(await newDir())
    await page.goto(`${origin}/`)
    assert.deepEqual(await stored(page, context), { local: {}, session: {}, idb: [], cookies: [] }, 'El perfil nuevo no está vacío')
    await expectLocked(page, 'perfil nuevo')
    // Ir a la carta todavía no abre nada: la marca se anota recién cuando la carta llega a la oficina.
    await page.getByRole('link', { name: 'Mandar un saludo mágico' }).click()
    await page.getByRole('heading', { name: '¿Quién te acompaña a escribir?' }).waitFor()
    assert.equal(await page.evaluate(key => localStorage.getItem(key), FLAG), null, 'Se abrió el mapa antes de mandar nada')
    await page.getByRole('radio', { name: 'La nena' }).click()
    await page.getByRole('button', { name: '¡Vamos a escribir!' }).click()
    // El saludo ya viene escrito y la firma vacía: no se tipea nada.
    assert.ok((await page.getByRole('textbox', { name: 'Tu carta para Papá Noel' }).inputValue()).length > 0, 'El saludo no vino escrito')
    assert.equal(await page.getByRole('textbox', { name: /firmar tu cartita/ }).inputValue(), '')
    await sendToOffice(page)
    await page.getByRole('heading', { name: '¡Tu saludo llegó al Polo Norte!' }).waitFor({ state: 'attached' })
    assert.equal(await page.evaluate(key => localStorage.getItem(key), FLAG), '1', 'El saludo no abrió el mapa')
    await expectOpen(page, 'después del saludo')
    const keys = Object.keys((await stored(page, context)).local).filter(key => !key.startsWith('nodo-carta-'))
    assert.deepEqual(keys, [FLAG], `Se guardó algo más que la marca: ${keys}`)
    assert.equal(await geoCalls(page), 0, 'Se pidió ubicación o permisos')
    await context.close()
    process.stdout.write('OK navegador limpio: mapa cerrado, saludo mágico sin datos personales y apertura\n')
  }

  // ---------- 3, 4 y 5: carta escrita → abierto → cerrar el navegador → sigue abierto, sin nombre ni deseos ----------
  {
    const dir = await newDir()
    let { context, page } = await freshProfile(dir)
    await page.goto(`${origin}/`)
    assert.deepEqual(await stored(page, context), { local: {}, session: {}, idb: [], cookies: [] }, 'El perfil nuevo no está vacío')
    await expectLocked(page, 'perfil nuevo (carta)')
    await page.getByRole('link', { name: 'Escribir mi carta' }).click()
    await page.getByRole('button', { name: 'Empezar' }).click()
    await page.getByRole('button', { name: 'Saltar cuento' }).click()
    await page.getByRole('radio', { name: 'El nene' }).click()
    await page.getByRole('button', { name: '¡Vamos a escribir!' }).click()
    await page.getByRole('textbox', { name: 'Tu carta para Papá Noel' }).fill(`Querido Papá Noel, quiero ${WISH}.`)
    await page.getByRole('textbox', { name: /firmar tu cartita/ }).fill(NAME)
    await sendToOffice(page)
    await page.getByRole('heading', { name: '¡Tu cartita llegó al Polo Norte!' }).waitFor({ state: 'attached' })
    assert.equal(await page.evaluate(key => localStorage.getItem(key), FLAG), '1', 'La carta no abrió el mapa')
    await expectOpen(page, 'después de la carta')
    const check = async label => {
      const all = await stored(page, context)
      const text = JSON.stringify(all)
      assert.ok(!text.includes(NAME), `${label}: quedó guardado el nombre (${text})`)
      assert.ok(!text.includes('bicicleta') && !text.includes(WISH), `${label}: quedaron guardados los deseos (${text})`)
      assert.deepEqual(Object.keys(all.local).filter(key => !key.startsWith('nodo-carta-')), [FLAG], `${label}: se guardó algo más que la marca`)
      // Las preferencias de la carta son solo sonido: sí o no.
      for (const [key, value] of Object.entries(all.local)) if (key.startsWith('nodo-carta-')) assert.match(value, /^(0|1|on|off|true|false)$/, `${label}: ${key}=${value}`)
      assert.deepEqual(all.cookies, [], `${label}: hay cookies`)
      assert.deepEqual(all.idb, [], `${label}: hay bases de IndexedDB`)
    }
    await check('con el navegador abierto')
    assert.equal(await geoCalls(page), 0, 'Se pidió ubicación o permisos')
    // Cerrar el navegador entero y volver a abrir el mismo perfil.
    await context.close();
    ({ context, page } = await freshProfile(dir))
    await expectOpen(page, 'al volver a abrir el navegador')
    await check('al volver a abrir el navegador')
    assert.equal(await geoCalls(page), 0, 'Se pidió ubicación o permisos')
    await context.close()
    process.stdout.write('OK carta escrita: abre el mapa, la marca sobrevive a cerrar el navegador y no quedan ni el nombre ni los deseos\n')
  }

  // ---------- 6: sin peticiones afuera ni errores ----------
  assert.deepEqual(foreign, [], `Peticiones a otros sitios: ${foreign.join(', ')}`)
  assert.deepEqual(errors, [], `Errores: ${errors.join(' | ')}`)
  process.stdout.write('OK sin geolocalización, sin permisos, sin peticiones externas y consola sin errores\n')
} finally {
  await server.close()
  for (const dir of profiles) await rm(dir, { recursive: true, force: true }).catch(() => {})
}
