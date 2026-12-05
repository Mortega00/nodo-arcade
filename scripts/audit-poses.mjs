// Auditoría de un pack de poses (formato del manifest de Work: personajes → acciones → fotogramas PNG).
// Mide cada PNG (tamaño, transparencia, caja útil, línea de apoyo, halos) y dibuja láminas de control:
//   {out}/{personaje}.png        todas las acciones con la línea de apoyo (976) y el eje central (512)
//   {out}/{personaje}-onion.png  las secuencias superpuestas (papel cebolla) para ver saltos de escala o de pies
//   {out}/audit.json             las medidas
// Uso: node scripts/audit-poses.mjs art/source/carta/poses qa/poses
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { readPack } from './lib/pose-pack.mjs'

const [root = 'art/source/carta/poses', out = 'qa/poses'] = process.argv.slice(2)
const manifest = await readPack(root)
await mkdir(out, { recursive: true })

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
await page.setContent('<html><body></body></html>')

const dataUrl = async file => `data:image/png;base64,${(await readFile(join(root, file))).toString('base64')}`

async function measure(file) {
  return page.evaluate(async src => {
    const image = new Image()
    image.src = src
    await image.decode()
    const { width: w, height: h } = image
    const canvas = new OffscreenCanvas(w, h)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    const data = ctx.getImageData(0, 0, w, h).data
    let clear = 0, semi = 0, solid = 0, x0 = w, y0 = h, x1 = 0, y1 = 0
    // Tamaño de cabeza: área de crema/blanco (ribete y pompón del gorro, barba) en el 40 % de arriba.
    // Su raíz cuadrada compara escalas entre poses aunque la cabeza gire.
    let top = h
    for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] > 40) { top = (i / w) | 0; break }
    let cream = 0, cx = 0, cy = 0
    for (let i = 0; i < w * h; i++) {
      const a = data[i * 4 + 3]
      if (a < 10) { clear++; continue }
      if (a < 200) semi++
      else solid++
      if (a > 40) {
        const x = i % w, y = (i / w) | 0
        const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2]
        if (a > 200 && y < top + (975 - top) * 0.4 && r > 225 && g > 205 && b > 175 && r - b < 50) { cream++; cx += x; cy += y }
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
    }
    const corner = [0, w - 1, (h - 1) * w, h * w - 1].map(i => data[i * 4 + 3])
    return { w, h, transparent: +(clear / (w * h)).toFixed(3), halo: +(semi / Math.max(1, solid)).toFixed(3), corner, box: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, foot: y1, head: Math.round(Math.sqrt(cream)), headAt: cream ? [Math.round(cx / cream), Math.round(cy / cream)] : null, touchesEdge: x0 <= 1 || y0 <= 1 || x1 >= w - 2 || y1 >= h - 2 }
  }, await dataUrl(file))
}

async function sheet(name, rows, onion) {
  const payload = []
  for (const row of rows) payload.push({ label: row.label, frames: await Promise.all(row.frames.map(dataUrl)) })
  const png = await page.evaluate(async ({ payload, onion }) => {
    const cell = 220, pad = 26, cols = onion ? 1 : Math.max(...payload.map(r => r.frames.length))
    const perRow = onion ? Math.min(payload.length, 5) : 1
    const nRows = onion ? Math.ceil(payload.length / perRow) : payload.length
    const W = onion ? perRow * (cell + pad) + pad : cols * (cell + 8) + 230, H = nRows * (cell + pad) + pad
    const canvas = new OffscreenCanvas(W, H)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#eef3f8'
    ctx.fillRect(0, 0, W, H)
    ctx.font = '13px sans-serif'
    const tints = ['#e63946', '#2a9d8f', '#3a86ff', '#ff9f1c', '#8338ec', '#06d6a0']
    for (let r = 0; r < payload.length; r++) {
      const row = payload[r]
      const ox = onion ? pad + (r % perRow) * (cell + pad) : 220
      const oy = pad + (onion ? Math.floor(r / perRow) : r) * (cell + pad)
      ctx.fillStyle = '#223'
      ctx.fillText(row.label, onion ? ox : 10, onion ? oy - 8 : oy + 18)
      for (let f = 0; f < row.frames.length; f++) {
        const image = new Image()
        image.src = row.frames[f]
        await image.decode()
        const x = onion ? ox : ox + f * (cell + 8)
        ctx.fillStyle = '#fff'
        if (!onion || f === 0) ctx.fillRect(x, oy, cell, cell)
        if (onion) {
          // Silueta teñida por fotograma: donde no coinciden, se ven colores separados.
          const tmp = new OffscreenCanvas(cell, cell)
          const t = tmp.getContext('2d')
          t.drawImage(image, 0, 0, cell, cell)
          t.globalCompositeOperation = 'source-in'
          t.fillStyle = tints[f % tints.length]
          t.fillRect(0, 0, cell, cell)
          ctx.globalAlpha = 0.45
          ctx.drawImage(tmp, x, oy)
          ctx.globalAlpha = 1
        } else ctx.drawImage(image, x, oy, cell, cell)
        ctx.strokeStyle = '#e63946'
        ctx.beginPath()
        ctx.moveTo(x, oy + cell * 976 / 1024)
        ctx.lineTo(x + cell, oy + cell * 976 / 1024)
        ctx.moveTo(x + cell / 2, oy)
        ctx.lineTo(x + cell / 2, oy + cell)
        ctx.stroke()
      }
    }
    const blob = await canvas.convertToBlob({ type: 'image/png' })
    const bytes = new Uint8Array(await blob.arrayBuffer())
    let s = ''
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
    return btoa(s)
  }, { payload, onion })
  await writeFile(join(out, `${name}.png`), Buffer.from(png, 'base64'))
}

// --lineup personaje accion[@escala] …: poses lado a lado sobre la misma base, con una escala de prueba,
// y líneas guía a la altura de la primera cabeza (para calibrar el `rh` de cada pose en el juego).
const lineupAt = process.argv.indexOf('--lineup')
if (lineupAt > 0) {
  const [who, ...specs] = process.argv.slice(lineupAt + 1)
  const actions = manifest.personajes[who]
  const items = []
  for (const spec of specs) {
    const [name, scale = '1'] = spec.split('@')
    const [action, n = '1'] = name.split('#')
    const found = actions.find(a => a.accion.includes(action))
    items.push({ label: spec, scale: Number(scale), src: await dataUrl(found.fotogramas[Number(n) - 1]) })
  }
  const png = await page.evaluate(async items => {
    const S = 420, W = items.length * S, H = S + 30
    const canvas = new OffscreenCanvas(W, H)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, W, H)
    for (const [i, item] of items.entries()) {
      const image = new Image()
      image.src = item.src
      await image.decode()
      const k = (S / 1024) * item.scale
      ctx.drawImage(image, i * S + S / 2 - 512 * k, S * 976 / 1024 - 976 * k, 1024 * k, 1024 * k)
      ctx.fillStyle = '#222'
      ctx.font = '14px sans-serif'
      ctx.fillText(item.label, i * S + 8, H - 8)
    }
    ctx.strokeStyle = '#e6394699'
    for (let y = 0; y < S; y += S / 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
    const blob = await canvas.convertToBlob({ type: 'image/png' })
    const bytes = new Uint8Array(await blob.arrayBuffer())
    let s = ''
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
    return btoa(s)
  }, items)
  await writeFile(join(out, `lineup-${who}.png`), Buffer.from(png, 'base64'))
  await browser.close()
  process.exit(0)
}

// --grid personaje: cada fotograma con una grilla cada 5 % (para medir puntos de agarre y apoyos).
const gridOf = process.argv.includes('--grid') ? process.argv[process.argv.indexOf('--grid') + 1] : null
if (gridOf) {
  await mkdir(join(out, 'grid', gridOf), { recursive: true })
  for (const action of manifest.personajes[gridOf]) {
    for (const [n, file] of action.fotogramas.entries()) {
      const png = await page.evaluate(async src => {
        const image = new Image()
        image.src = src
        await image.decode()
        const S = 640
        const canvas = new OffscreenCanvas(S, S)
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#fff'
        ctx.fillRect(0, 0, S, S)
        ctx.drawImage(image, 0, 0, S, S)
        ctx.font = '10px sans-serif'
        for (let p = 0; p <= 100; p += 5) {
          const v = (p / 100) * S
          ctx.strokeStyle = p % 25 === 0 ? '#e6394699' : '#3a86ff40'
          ctx.beginPath(); ctx.moveTo(v, 0); ctx.lineTo(v, S); ctx.moveTo(0, v); ctx.lineTo(S, v); ctx.stroke()
          if (p % 10 === 0) { ctx.fillStyle = '#c00'; ctx.fillText(String(p), v + 1, 10); ctx.fillText(String(p), 1, v - 1) }
        }
        const blob = await canvas.convertToBlob({ type: 'image/png' })
        const bytes = new Uint8Array(await blob.arrayBuffer())
        let s = ''
        for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
        return btoa(s)
      }, await dataUrl(file))
      await writeFile(join(out, 'grid', gridOf, `${action.accion}-${n + 1}.png`), Buffer.from(png, 'base64'))
    }
  }
  await browser.close()
  process.exit(0)
}

const report = {}
for (const [character, actions] of Object.entries(manifest.personajes)) {
  report[character] = {}
  const rows = []
  for (const action of actions) {
    const frames = []
    for (const file of action.fotogramas) frames.push(await measure(file))
    report[character][action.accion] = { tipo: action.tipo, frames }
    rows.push({ label: `${action.accion} (${action.fotogramas.length})`, frames: action.fotogramas })
  }
  const refName = `referencias-aprobadas/${character === 'papa-noel' ? 'papa-noel' : character}-base.png`
  report[character]._referencia = await measure(refName).catch(() => null)
  await sheet(character, [{ label: 'REFERENCIA', frames: [refName] }, ...rows], false)
  const seqs = rows.filter(r => r.frames.length > 1)
  if (seqs.length) await sheet(`${character}-onion`, seqs, true)
  for (const [name, a] of Object.entries(report[character])) {
    if (name === '_referencia' || !a) continue
    const f = a.frames
    const line = f.map(m => `${m.w}x${m.h} t${m.transparent} halo${m.halo} box${m.box.w}x${m.box.h}@${m.box.x},${m.box.y} pie${m.foot} cabeza${m.head}@${m.headAt}${m.touchesEdge ? ' BORDE' : ''}`).join(' | ')
    process.stdout.write(`${character}/${name}: ${line}\n`)
  }
}
await writeFile(join(out, 'audit.json'), JSON.stringify(report, null, 1))
await browser.close()
