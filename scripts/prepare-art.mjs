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
//      npm run art -- --juego carta       (solo un juego: hasta-las-bolas | carta | donde-anda)
//      npm run art -- --lineup <carpeta>  (además dibuja una lámina de control de escala por personaje)
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { readPack } from './lib/pose-pack.mjs'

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
  // Papá Noel, duende y reno salen del pack de poses (abajo); de los originales base solo quedan escenarios y objetos.
  items: {
    buzon: { file: 'buzon-polo-norte.png', height: 520 },
    carta: { file: 'carta-navidenia-base.png', height: 1100, quality: 0.86 },
    // Solo el trineo con Papá Noel (sin los renos): los renos del pack tiran de él con sus propios cuadros.
    'trineo-solo': { file: 'papanoel-trineo-tres-renos.png', crop: { x: 0, y: 150, w: 636, h: 737 }, width: 560 },
    pueblo: { file: 'pueblo-polo-norte.png', width: 1672, trim: false, quality: 0.8 },
  },
  /**
   * Packs de poses de Work: personaje → acciones → fotogramas 1024×1024 (los lee scripts/lib/pose-pack.mjs).
   *   · poses-tiernas (etapa 2): diseños aprobados finales de Papá Noel y los chicos + poses sueltas de apoyo.
   *   · poses (revisión 1): ciclos del duende y el reno (caminar, correr, trotar, volar, tirar del trineo).
   *     Duende y reno tienen el mismo diseño aprobado en los dos packs (referencias idénticas, misma escala).
   * Cada personaje lista de qué pack sale y, con `only`, qué acciones usa: no se exporta nada que el juego no muestre.
   * Todos los fotogramas de un personaje se recortan con LA MISMA caja (la unión de sus cajas útiles):
   * así comparten lienzo y punto de apoyo y los pies no saltan al cambiar de pose. Los fotogramas
   * idénticos se exportan una sola vez.
   */
  poses: {
    out: 'src/games/carta/assets/poses',
    characters: {
      santa: { height: 760, from: [{ pack: 'art/source/carta/poses-tiernas', dir: 'papa' }] },
      nene: { height: 620, from: [{ pack: 'art/source/carta/poses-tiernas', dir: 'nene' }] },
      nena: { height: 620, from: [{ pack: 'art/source/carta/poses-tiernas', dir: 'nena' }] },
      duende: {
        height: 500,
        from: [
          { pack: 'art/source/carta/poses', dir: 'duende', only: ['esperando-cartas', 'caminando', 'corriendo-con-carta', 'senalando-buzon', 'sorprendido', 'festejando'] },
          { pack: 'art/source/carta/poses-tiernas', dir: 'duende', only: ['asomandose', 'saludando'] },
        ],
      },
      reno: {
        height: 440,
        from: [{ pack: 'art/source/carta/poses', dir: 'reno', only: ['quieto-sonriente', 'parpadeando', 'trotando', 'volando', 'tirando-trineo', 'frenando-suave', 'festejando'] }],
      },
    },
    quality: 0.75,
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

/** Caja útil (alfa > 10) de un PNG, en píxeles del original. */
async function alphaBox(file) {
  const dataUrl = `data:image/png;base64,${(await readFile(file)).toString('base64')}`
  return page.evaluate(async src => {
    const image = new Image()
    image.src = src
    await image.decode()
    const canvas = new OffscreenCanvas(image.width, image.height)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    const data = ctx.getImageData(0, 0, image.width, image.height).data
    let x0 = image.width, y0 = image.height, x1 = 0, y1 = 0
    for (let i = 0; i < image.width * image.height; i++) {
      if (data[i * 4 + 3] <= 10) continue
      const x = i % image.width, y = (i / image.width) | 0
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
    return { x0, y0, x1, y1 }
  }, dataUrl)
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
    const trimmed = await loadTrimmed(`${CARTA.source}/${item.file}`, { ...(item.trim === false ? { noTrim: true } : {}), ...(item.crop ? { crop: item.crop } : {}) })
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

  // ---------- Pack de poses ----------
  const P = CARTA.poses
  const packs = new Map()
  await rm(P.out, { recursive: true, force: true })
  const posesManifest = {}
  let posesTotal = 0
  for (const [id, character] of Object.entries(P.characters)) {
    // Acciones de todos los packs del personaje, con la ruta completa de cada fotograma.
    const actions = []
    for (const source of character.from) {
      if (!packs.has(source.pack)) packs.set(source.pack, await readPack(source.pack))
      const list = packs.get(source.pack).personajes[source.dir]
      if (!list) throw new Error(`${source.pack} no trae ${source.dir}`)
      for (const action of list) {
        const name = action.accion.replace(/^\d+-/, '')
        if (source.only && !source.only.includes(name)) continue
        if (actions.some(a => a.name === name)) throw new Error(`${id}: la acción ${name} viene de dos packs`)
        actions.push({ name, files: action.fotogramas.map(file => `${source.pack}/${file}`) })
      }
      for (const wanted of source.only ?? []) {
        if (!list.some(a => a.accion.replace(/^\d+-/, '') === wanted)) throw new Error(`${source.pack}/${source.dir} no trae ${wanted}`)
      }
    }
    // Caja común: unión de las cajas útiles de todos los fotogramas.
    const boxes = []
    for (const action of actions) for (const file of action.files) boxes.push(await alphaBox(file))
    const pad = 6
    const x0 = Math.max(0, Math.min(...boxes.map(b => b.x0)) - pad)
    const y0 = Math.max(0, Math.min(...boxes.map(b => b.y0)) - pad)
    const x1 = Math.min(1023, Math.max(...boxes.map(b => b.x1)) + pad)
    const y1 = Math.min(1023, Math.max(...boxes.map(b => b.y1)) + pad)
    const crop = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }
    const scale = character.height / crop.h
    await mkdir(`${P.out}/${id}`, { recursive: true })
    const seen = new Map()
    const entry = { box: crop, w: Math.round(crop.w * scale), h: Math.round(crop.h * scale), actions: {} }
    let bytes = 0
    for (const action of actions) {
      const { name } = action
      entry.actions[name] = []
      for (const [n, file] of action.files.entries()) {
        const cut = await loadTrimmed(file, { crop, noTrim: true })
        const already = seen.get(cut.url)
        if (already) { entry.actions[name].push(already); continue }
        const outName = action.files.length > 1 ? `${name}-${n + 1}` : name
        const out = await exportScaled(cut, scale, P.quality)
        await writeFile(`${P.out}/${id}/${outName}.webp`, out.buffer)
        seen.set(cut.url, outName)
        entry.actions[name].push(outName)
        bytes += out.buffer.length
      }
    }
    posesManifest[id] = entry
    posesTotal += bytes
    process.stdout.write(`poses/${id}: ${seen.size} archivos · ${entry.w}×${entry.h} · ${(bytes / 1024).toFixed(0)} KB\n`)
  }
  await writeFile(`${P.out}/manifest.json`, `${JSON.stringify(posesManifest, null, 1)}\n`)
  process.stdout.write(`poses: ${(posesTotal / 1024).toFixed(0)} KB en total\n`)
}

/**
 * El Polo Norte compartido (oficina de correspondencia, taller, exterior) y "¿Dónde anda Papá Noel?".
 * Fuente: pack de Work en art/source/donde-anda (ver ORIGINALES.md e INVENTARIO.json).
 *   · Escenas: fondo opaco 1920×1080 + capas alineadas (mismo lienzo). Cada capa se recorta a su caja útil
 *     y se guarda su posición en el lienzo (manifest.json), así el juego no decodifica 1920×1080 de
 *     transparencia por cada capa. El orden de dibujo es el de INVENTARIO.json (de atrás hacia adelante).
 *   · Poses nuevas: misma escala de píxel que las poses aprobadas de la carta (factor = alto de salida /
 *     alto de la caja del pack tierno), así un Papá Noel de este pack y uno de la carta miden lo mismo.
 */
const POLO = {
  source: 'art/source/donde-anda/donde-anda-papa-noel',
  out: 'src/polo/assets',
  scenes: {
    oficina: {
      bg: 'oficina/interior/fondo-estructura.png',
      dir: 'oficina/interior/capas_alineadas',
      // Orden de INVENTARIO.json. puerta-cerrada y puerta-abierta son estados alternativos (nunca juntas);
      // sobres-volando es opcional y va sobre el pasillo.
      layers: [
        'ventana-izquierda', 'ventana-derecha', 'puerta-cerrada', 'puerta-abierta', 'estanteria-izquierda', 'estanteria-derecha',
        'guirnalda-luces', 'lampara-izquierda', 'lampara-derecha', 'arbol', 'sacos-cartas', 'duende-clasificando',
        'mesa-clasificacion', 'papa-sentado', 'escritorio', 'adorno-delantero', 'sobres-volando',
      ],
    },
    taller: {
      bg: 'taller/fondo-estructura.png',
      dir: 'taller/capas_alineadas',
      layers: ['trineo-vacio', 'reno-esperando', 'reno-descansando', 'duende-pila-sobres', 'sacos-regalos', 'papa-preparando', 'mesa-envoltorios', 'regalos'],
    },
    exterior: { bg: 'oficina/exterior/fondo-oficina-exterior.png', layers: [] },
  },
  bgWidth: 1920,
  bgQuality: 0.74,
  layerQuality: 0.8,
  poses: {
    // factor: alto de salida / alto de caja de las poses aprobadas (carta: santa 760/912, duende 500/912, reno 440/862).
    papa: { dir: 'poses-nuevas/papa', prefix: 'papa_', factor: 760 / 912 },
    duende: { dir: 'poses-nuevas/duende', prefix: 'duende_', factor: 500 / 912 },
    reno: { dir: 'poses-nuevas/reno', prefix: 'reno_', factor: 440 / 862 },
  },
  poseQuality: 0.75,
  // Solo para "¿Dónde anda Papá Noel?": el planisferio ilustrado (decorativo) y su capa de estrellas.
  mapa: {
    out: 'src/games/donde-anda/assets',
    items: {
      planisferio: { file: 'planisferio/planisferio-limpio.png', width: 1600, quality: 0.74 },
      decoracion: { file: 'planisferio/decoracion-opcional.png', trimBox: true, quality: 0.8 },
    },
  },
}

if (wants('donde-anda')) {
  const kb = bytes => `${(bytes / 1024).toFixed(0)} KB`
  let total = 0
  await rm(`${POLO.out}/escenas`, { recursive: true, force: true })
  for (const [id, scene] of Object.entries(POLO.scenes)) {
    const dir = `${POLO.out}/escenas/${id}`
    await mkdir(dir, { recursive: true })
    const manifest = { w: 1920, h: 1080, layers: {} }
    const bg = await loadTrimmed(`${POLO.source}/${scene.bg}`, { noTrim: true })
    const bgOut = await exportScaled(bg, POLO.bgWidth / bg.width, POLO.bgQuality)
    await writeFile(`${dir}/fondo.webp`, bgOut.buffer)
    total += bgOut.buffer.length
    process.stdout.write(`escenas/${id}/fondo: ${bgOut.width}×${bgOut.height} · ${kb(bgOut.buffer.length)}\n`)
    for (const name of scene.layers) {
      const file = `${POLO.source}/${scene.dir}/${name}.png`
      const b = await alphaBox(file)
      const pad = 4
      const crop = { x: Math.max(0, b.x0 - pad), y: Math.max(0, b.y0 - pad) }
      crop.w = Math.min(1920, b.x1 + pad + 1) - crop.x
      crop.h = Math.min(1080, b.y1 + pad + 1) - crop.y
      const cut = await loadTrimmed(file, { crop, noTrim: true })
      const out = await exportScaled(cut, 1, POLO.layerQuality)
      await writeFile(`${dir}/${name}.webp`, out.buffer)
      manifest.layers[name] = crop
      total += out.buffer.length
      process.stdout.write(`escenas/${id}/${name}: ${crop.w}×${crop.h} @ ${crop.x},${crop.y} · ${kb(out.buffer.length)}\n`)
    }
    await writeFile(`${dir}/manifest.json`, `${JSON.stringify(manifest, null, 1)}\n`)
  }

  await rm(`${POLO.out}/poses`, { recursive: true, force: true })
  const posesManifest = {}
  for (const [id, set] of Object.entries(POLO.poses)) {
    const files = (await readdir(`${POLO.source}/${set.dir}`)).filter(file => file.endsWith('.png')).sort()
    const boxes = []
    for (const file of files) boxes.push(await alphaBox(`${POLO.source}/${set.dir}/${file}`))
    const pad = 6
    const x0 = Math.max(0, Math.min(...boxes.map(b => b.x0)) - pad)
    const y0 = Math.max(0, Math.min(...boxes.map(b => b.y0)) - pad)
    const x1 = Math.min(1023, Math.max(...boxes.map(b => b.x1)) + pad)
    const y1 = Math.min(1023, Math.max(...boxes.map(b => b.y1)) + pad)
    const crop = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }
    await mkdir(`${POLO.out}/poses/${id}`, { recursive: true })
    const entry = { box: crop, w: Math.round(crop.w * set.factor), h: Math.round(crop.h * set.factor), actions: {} }
    for (const file of files) {
      const name = file.replace(/\.png$/, '').replace(set.prefix, '').replaceAll('_', '-')
      const cut = await loadTrimmed(`${POLO.source}/${set.dir}/${file}`, { crop, noTrim: true })
      const out = await exportScaled(cut, set.factor, POLO.poseQuality)
      await writeFile(`${POLO.out}/poses/${id}/${name}.webp`, out.buffer)
      entry.actions[name] = [name]
      total += out.buffer.length
      process.stdout.write(`poses/${id}/${name}: ${out.width}×${out.height} · ${kb(out.buffer.length)}\n`)
    }
    posesManifest[id] = entry
  }
  await writeFile(`${POLO.out}/poses/manifest.json`, `${JSON.stringify(posesManifest, null, 1)}\n`)

  await mkdir(POLO.mapa.out, { recursive: true })
  const mapaManifest = {}
  for (const [name, item] of Object.entries(POLO.mapa.items)) {
    const file = `${POLO.source}/${item.file}`
    let cut, at = { x: 0, y: 0 }
    if (item.trimBox) {
      const b = await alphaBox(file)
      at = { x: b.x0, y: b.y0 }
      cut = await loadTrimmed(file, { crop: { x: b.x0, y: b.y0, w: b.x1 - b.x0 + 1, h: b.y1 - b.y0 + 1 }, noTrim: true })
    } else cut = await loadTrimmed(file, { noTrim: true })
    const scale = item.width ? item.width / cut.width : 1
    const out = await exportScaled(cut, scale, item.quality)
    await writeFile(`${POLO.mapa.out}/${name}.webp`, out.buffer)
    mapaManifest[name] = { x: at.x, y: at.y, w: cut.width, h: cut.height }
    total += out.buffer.length
    process.stdout.write(`donde-anda/${name}: ${out.width}×${out.height} · ${kb(out.buffer.length)}\n`)
  }
  await writeFile(`${POLO.mapa.out}/manifest.json`, `${JSON.stringify(mapaManifest, null, 1)}\n`)
  process.stdout.write(`polo + donde-anda: ${kb(total)} en total\n`)
}

await browser.close()
