// Pipeline de arte: toma los originales de art/source y genera assets livianos en src/assets.
//
// Personajes: art/source/characters/{id}/{pose}.png → src/games/hasta-las-bolas/assets/characters/{id}/{pose}.webp
//   - recorta el margen transparente,
//   - normaliza la ESCALA (no la altura): todas las poses de un personaje usan el mismo factor
//     de píxel que su pose `idle`, así un personaje agachado sale más bajo y uno saltando más alto,
//   - espeja las poses dibujadas mirando a la izquierda (el juego asume que miran a la derecha),
//   - limpia halos semitransparentes (algunas poses vienen con resplandor),
//   - escribe src/games/hasta-las-bolas/assets/characters/manifest.json con el tamaño relativo de cada pose.
// Firma NODO: recorta la N con gorrito y elimina el fondo oscuro (keying por luminancia).
//
// Tu carta a Papá Noel: art/source/carta/*.png → src/games/carta/assets/art/*.webp (+ manifest.json)
//   - recorta el margen transparente y exporta a un tamaño pensado para pantalla de celular x2.
//
// Uso: npm run art                       (todo; usa el Chromium de Playwright, sin dependencias nuevas)
//      npm run art -- --juego carta       (solo un juego: hasta-las-bolas | carta)
//      npm run art -- --lineup <carpeta>  (además dibuja una lámina de control de escala por personaje)
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const IDLE_HEIGHT = 640 // px de salida de la pose idle: ~2x la altura máxima en pantalla
const QUALITY = 0.82
const SOURCE = 'art/source/characters'
const OUT = 'src/games/hasta-las-bolas/assets/characters'

/**
 * Ajustes por pose. Todo lo que no figura usa los valores por defecto.
 *   mirror: la pose mira a la izquierda en el original.
 *   alpha:  [desde, hasta] — remapea el alfa para cortar halos/resplandores semitransparentes.
 *   scale:  corrección fina cuando el generador encuadró la pose más grande o más chica.
 */
const POSE_OPTIONS = {
  santa: {
    run: { alpha: [170, 250] },
  },
  amargo: {
    crouch: { scale: 0.86 },
  },
  reno: {
    surprised: { mirror: true },
    run: { alpha: [170, 250], scale: 1.15 },
    // La soga y la bolsa del original se recortan: en escena la soga va a la chimenea.
    pull: { alpha: [170, 250], scale: 1.17, crop: { x: 430, y: 0, w: 1106, h: 1024 } },
    exhausted: { scale: 0.92 },
  },
}

/**
 * Tu carta a Papá Noel: un archivo por asset base. `height`/`width` = tamaño de salida (px).
 * `trim: false` para ilustraciones opacas (escenarios).
 */
const CARTA = {
  source: 'art/source/carta',
  out: 'src/games/carta/assets/art',
  items: {
    'papa-noel': { file: 'papa-noel-base.png', height: 900 },
    duende: { file: 'duende-base.png', height: 640 },
    reno: { file: 'reno-base.png', height: 640 },
    buzon: { file: 'buzon-polo-norte.png', height: 520 },
    carta: { file: 'carta-navidenia-base.png', height: 1100, quality: 0.86 },
    trineo: { file: 'papanoel-trineo-tres-renos.png', width: 1100 },
    pueblo: { file: 'pueblo-polo-norte.png', width: 1672, trim: false, quality: 0.8 },
  },
}

const args = process.argv.slice(2)
const lineupDir = args.includes('--lineup') ? args[args.indexOf('--lineup') + 1] : null
const only = args.includes('--juego') ? args[args.indexOf('--juego') + 1] : null
const wants = game => !only || only === game

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
await page.setContent('<html><body></body></html>')

/** Decodifica, aplica alfa/espejo, recorta y devuelve el recorte en tamaño original. */
async function loadTrimmed(file, options = {}) {
  const dataUrl = `data:image/png;base64,${(await readFile(file)).toString('base64')}`
  return page.evaluate(async ({ dataUrl, options }) => {
    const image = new Image()
    image.src = dataUrl
    await image.decode()
    const { x: cropX = 0, y: cropY = 0, w: cropW = image.width, h: cropH = image.height } = options.crop ?? {}
    const canvas = document.createElement('canvas')
    canvas.width = cropW
    canvas.height = cropH
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (options.mirror) { ctx.translate(cropW, 0); ctx.scale(-1, 1) }
    ctx.drawImage(image, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH)
    const pixels = ctx.getImageData(0, 0, cropW, cropH)
    const data = pixels.data

    if (options.key) {
      // Fondo casi negro → transparente. Se des-premultiplica el color contra el fondo.
      const [lo, hi] = options.key
      for (let i = 0; i < data.length; i += 4) {
        const max = Math.max(data[i], data[i + 1], data[i + 2])
        const t = Math.min(1, Math.max(0, (max - lo) / (hi - lo)))
        const alpha = t * t * (3 - 2 * t)
        if (alpha > 0.02) {
          for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, (data[i + c] - 10 * (1 - alpha)) / alpha)
        }
        data[i + 3] = Math.round(alpha * 255)
      }
    }
    if (options.alpha) {
      // Resplandor: el personaje es opaco y el halo es semitransparente → se corta por alfa.
      const [lo, hi] = options.alpha
      for (let i = 3; i < data.length; i += 4) {
        const t = Math.min(1, Math.max(0, (data[i] - lo) / (hi - lo)))
        data[i] = Math.round(t * t * (3 - 2 * t) * 255)
      }
    }

    if (options.noTrim) {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.putImageData(pixels, 0, 0)
      return { url: canvas.toDataURL('image/png'), width: cropW, height: cropH }
    }
    let minX = cropW, minY = cropH, maxX = 0, maxY = 0
    for (let y = 0; y < cropH; y++) {
      for (let x = 0; x < cropW; x++) {
        if (data[(y * cropW + x) * 4 + 3] > 10) {
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.putImageData(pixels, 0, 0)
    const pad = 3
    minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad)
    maxX = Math.min(cropW - 1, maxX + pad); maxY = Math.min(cropH - 1, maxY + pad)
    const trimmed = document.createElement('canvas')
    trimmed.width = maxX - minX + 1
    trimmed.height = maxY - minY + 1
    trimmed.getContext('2d').drawImage(canvas, minX, minY, trimmed.width, trimmed.height, 0, 0, trimmed.width, trimmed.height)
    return { url: trimmed.toDataURL('image/png'), width: trimmed.width, height: trimmed.height }
  }, { dataUrl, options })
}

/** Redimensiona un recorte (data URL PNG) a un factor y lo exporta como WebP. */
async function exportScaled(trimmed, scale, quality) {
  const result = await page.evaluate(async ({ url, scale, quality }) => {
    const image = new Image()
    image.src = url
    await image.decode()
    const out = document.createElement('canvas')
    out.width = Math.round(image.width * scale)
    out.height = Math.round(image.height * scale)
    const ctx = out.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, 0, 0, out.width, out.height)
    return { url: out.toDataURL('image/webp', quality), width: out.width, height: out.height }
  }, { url: trimmed.url, scale, quality })
  return { ...result, buffer: Buffer.from(result.url.split(',')[1], 'base64') }
}

/** Lámina de control: todas las poses de un personaje a escala de juego, paradas sobre la misma línea. */
async function drawLineup(id, poses) {
  const png = await page.evaluate(async ({ id, poses }) => {
    const gap = 24, floor = 60, label = 28
    const height = Math.max(...poses.map(pose => pose.height)) + floor + label + 20
    const width = poses.reduce((sum, pose) => sum + pose.width + gap, gap)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#bfe8ff'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#e9c9a0'
    ctx.fillRect(0, height - floor, width, floor)
    ctx.font = '600 22px sans-serif'
    let x = gap
    for (const pose of poses) {
      const image = new Image()
      image.src = pose.url
      await image.decode()
      ctx.drawImage(image, x, height - floor - pose.height)
      ctx.fillStyle = '#3a1519'
      ctx.fillText(`${pose.name} ${pose.rh.toFixed(2)}`, x, height - floor + label)
      x += pose.width + gap
    }
    ctx.fillStyle = '#3a1519'
    ctx.fillText(id, 10, 26)
    return canvas.toDataURL('image/png')
  }, { id, poses })
  await writeFile(`${lineupDir}/lineup-${id}.png`, Buffer.from(png.split(',')[1], 'base64'))
}

if (wants('hasta-las-bolas')) {
  await mkdir(OUT, { recursive: true })
  await mkdir('src/arcade/brand', { recursive: true })
  if (lineupDir) await mkdir(lineupDir, { recursive: true })

  const manifest = {}
  let total = 0
  const ids = (await readdir(SOURCE, { withFileTypes: true }))
    .filter(entry => entry.isDirectory() && !entry.name.startsWith('_'))
    .map(entry => entry.name)

  for (const id of ids) {
    const names = (await readdir(`${SOURCE}/${id}`)).filter(file => file.endsWith('.png')).map(file => file.replace(/\.png$/, ''))
    if (!names.includes('idle')) throw new Error(`${id}: falta la pose idle (define la escala del personaje)`)
    const options = POSE_OPTIONS[id] ?? {}
    const idle = await loadTrimmed(`${SOURCE}/${id}/idle.png`, options.idle)
    const factor = IDLE_HEIGHT / idle.height

    await rm(`${OUT}/${id}`, { recursive: true, force: true })
    await mkdir(`${OUT}/${id}`, { recursive: true })
    manifest[id] = {}
    const lineup = []
    for (const name of names.sort((a, b) => (a === 'idle' ? -1 : b === 'idle' ? 1 : a.localeCompare(b)))) {
      const poseOptions = options[name] ?? {}
      const trimmed = name === 'idle' ? idle : await loadTrimmed(`${SOURCE}/${id}/${name}.png`, poseOptions)
      const out = await exportScaled(trimmed, factor * (poseOptions.scale ?? 1), QUALITY)
      await writeFile(`${OUT}/${id}/${name}.webp`, out.buffer)
      const rh = Number((out.height / IDLE_HEIGHT).toFixed(3))
      manifest[id][name] = { w: out.width, h: out.height, rh }
      total += out.buffer.length
      lineup.push({ name, url: out.url, width: out.width, height: out.height, rh })
    }
    process.stdout.write(`${id}: ${names.length} poses\n`)
    if (lineupDir) await drawLineup(id, lineup)
  }

  await writeFile(`${OUT}/manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`)
  process.stdout.write(`personajes: ${(total / 1024).toFixed(0)} KB en total\n`)

  const logo = await loadTrimmed('art/source/brand/nodo-n-navidad-fondo.png', { crop: { x: 800, y: 250, w: 470, h: 390 }, key: [34, 120] })
  const logoOut = await exportScaled(logo, Math.min(1, 240 / logo.height), 0.92)
  await writeFile('src/arcade/brand/nodo-n-navidad.webp', logoOut.buffer)
  process.stdout.write(`nodo-n-navidad: ${logoOut.width}×${logoOut.height} · ${(logoOut.buffer.length / 1024).toFixed(0)} KB\n`)
}

if (wants('carta')) {
  await rm(CARTA.out, { recursive: true, force: true })
  await mkdir(CARTA.out, { recursive: true })
  const manifest = {}
  let total = 0
  for (const [name, item] of Object.entries(CARTA.items)) {
    const trimmed = await loadTrimmed(`${CARTA.source}/${item.file}`, item.trim === false ? { noTrim: true } : {})
    const scale = item.height ? item.height / trimmed.height : Math.min(1, item.width / trimmed.width)
    const out = await exportScaled(trimmed, scale, item.quality ?? QUALITY)
    await writeFile(`${CARTA.out}/${name}.webp`, out.buffer)
    manifest[name] = { w: out.width, h: out.height }
    total += out.buffer.length
    process.stdout.write(`carta/${name}: ${out.width}×${out.height} · ${(out.buffer.length / 1024).toFixed(0)} KB
`)
  }
  await writeFile(`${CARTA.out}/manifest.json`, `${JSON.stringify(manifest, null, 2)}
`)
  process.stdout.write(`carta: ${(total / 1024).toFixed(0)} KB en total
`)
}

await browser.close()
