import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const baseURL = 'http://127.0.0.1:5173/'
const viewportSizes = [
  [320, 700], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900],
]
const endings = [
  ['Llamá a los bomberos', 'Rescate acuático involuntario'],
  ['Mandale aceite', 'Navidad a la parrilla'],
  ['Negociá con los renos', 'Convenio colectivo navideño'],
  ['Prendé el turbo', 'Expreso a Mar del Plata'],
  ['Traé la amoladora', 'Rescate con obra incluida'],
]
const effects = ['water', 'oil', 'union', 'fan', 'sparks']

await mkdir('qa/screenshots', { recursive: true })
const browser = await chromium.launch({ headless: true })
const errors = []

try {
  for (const [width, height] of viewportSizes) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
    page.on('pageerror', error => errors.push(`${width}px: ${error.message}`))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(`${width}px console: ${message.text()}`)
    })
    const response = await page.goto(baseURL)
    assert.equal(response?.status(), 200)
    await page.getByRole('heading', { name: /PAPÁ NOEL.*LAS BOLAS/s }).waitFor()
    await page.screenshot({ path: `qa/screenshots/intro-${width}.png`, fullPage: true })
    await page.getByRole('button', { name: /A VER QUÉ HACEMOS/ }).click()
    assert.equal(await page.locator('.choice').count(), 5)
    if (width === 390) await page.screenshot({ path: 'qa/screenshots/choices-390.png', fullPage: true })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    assert.ok(overflow <= 1, `Horizontal overflow at ${width}px: ${overflow}px`)
    const firstChoiceHeight = await page.locator('.choice').first().evaluate(element => element.getBoundingClientRect().height)
    assert.ok(firstChoiceHeight >= 44, `Choice too small at ${width}px`)

    const cases = width === 390 ? endings : [endings[0]]
    for (const [button, finale] of cases) {
      await page.getByRole('button', { name: button }).click()
      await page.getByRole('heading', { name: 'Uh, pará...' }).waitFor()
      assert.ok(await page.locator('.scene--resolving').count(), 'Animated consequence not started')
      const effect = effects[endings.findIndex(item => item[0] === button)]
      const effectState = await page.locator(`.effect__${effect}`).evaluate(element => ({
        display: getComputedStyle(element).display,
        animations: element.getAnimations().length,
      }))
      assert.notEqual(effectState.display, 'none', `${button}: effect hidden`)
      assert.ok(effectState.animations > 0, `${button}: effect not animated`)
      if (width === 390 && button === endings[0][0]) {
        await page.waitForTimeout(400)
        await page.screenshot({ path: 'qa/screenshots/animacion-390.png', fullPage: true })
      }
      await page.getByRole('heading', { name: `${finale}.` }).waitFor({ timeout: 5000 })
      if (width === 390) await page.screenshot({ path: `qa/screenshots/final-${endings.findIndex(item => item[0] === button) + 1}-390.png`, fullPage: true })
      await page.getByRole('button', { name: /PROBÁ OTRA LOCURA/ }).click()
      assert.equal(await page.locator('.choice').count(), 5)
    }
    await page.close()
    process.stdout.write(`OK ${width}×${height}: intro, opciones, final y reinicio\n`)
  }

  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await page.goto(baseURL)
  await page.getByRole('button', { name: /A VER QUÉ HACEMOS/ }).focus()
  await page.keyboard.press('Enter')
  await page.getByRole('button', { name: 'Mandale aceite' }).click()
  await page.getByRole('heading', { name: 'Navidad a la parrilla.' }).waitFor({ timeout: 2000 })
  await page.close()
  const touchPage = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  await touchPage.goto(baseURL)
  await touchPage.getByRole('button', { name: /A VER QUÉ HACEMOS/ }).tap()
  await touchPage.getByRole('button', { name: 'Traé la amoladora' }).tap()
  await touchPage.getByRole('heading', { name: 'Rescate con obra incluida.' }).waitFor({ timeout: 5000 })
  await touchPage.getByRole('button', { name: /PROBÁ OTRA LOCURA/ }).tap()
  assert.equal(await touchPage.locator('.choice').count(), 5)
  await touchPage.close()
  assert.deepEqual(errors, [])
  process.stdout.write('OK animaciones, tacto, teclado, movimiento reducido y consola sin errores\n')
} finally {
  await browser.close()
}
