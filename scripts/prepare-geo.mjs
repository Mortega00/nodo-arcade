// Geografía de "¿Dónde anda Papá Noel?": Natural Earth (dominio público) → un JSON compacto para el mapa.
//
// Fuente: Natural Earth 1:50m Admin 0 – Countries (https://www.naturalearthdata.com, dominio público),
//   bajado en art/source/geo/ne_50m_admin_0_countries.geojson (versión GeoJSON de
//   https://github.com/nvkelso/natural-earth-vector, carpeta geojson/). No se versiona: se regenera con este script.
// Salida: src/games/donde-anda/assets/paises.json
//   { w, h, paises: [{ id: ISO-3166 alfa-2, n: nombre en castellano, x, y: punto de etiqueta proyectado,
//                      d: contorno SVG proyectado, sel: si se puede elegir en "¿Desde qué país nos acompañás?",
//                      c: continente (AF, AS, EU, NA, OC, SA) para el recorrido de fantasía de Nochebuena }] }
//
// Proyección cilíndrica de Miller (latitudes de 90° N a 58° S; sin la Antártida). La MISMA fórmula está en
// src/games/donde-anda/geo.ts (project): si se cambia acá, se cambia allá (el test de mapa lo verifica).
// Nada de esto se infiere del planisferio pintado de Work: ese queda como ilustración decorativa.
//
// Uso: node scripts/prepare-geo.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises'

const SOURCE = 'art/source/geo/ne_50m_admin_0_countries.geojson'
const OUT = 'src/games/donde-anda/assets/paises.json'
const W = 2000
const LAT_TOP = 90
const LAT_BOTTOM = -58
const TOLERANCE = 0.9 // px del mapa (2000 de ancho): simplificación Douglas–Peucker

const rad = Math.PI / 180
const miller = lat => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * rad))
const K = W / (2 * Math.PI)
const TOP = miller(LAT_TOP)
const H = Math.round((TOP - miller(LAT_BOTTOM)) * K)
const project = (lon, lat) => [((lon + 180) / 360) * W, (TOP - miller(Math.max(LAT_BOTTOM, Math.min(LAT_TOP, lat)))) * K]

/**
 * Qué se puede elegir: países soberanos según Natural Earth, sin territorios dependientes ni zonas en disputa.
 * Los territorios se dibujan igual (son tierra), pero sin nombre ni selección.
 */
const SELECTABLE_TYPES = new Set(['Sovereign country', 'Country', 'Sovereignty'])
const NOT_SELECTABLE = new Set(['JE', 'GG', 'IM', 'AW', 'CW', 'AX', 'GL', 'MO', 'HK', 'SX', 'XK', 'FK', 'EH', 'AQ', '-99'])
const ALSO_SELECTABLE = new Set(['IL', 'PS'])

/** Douglas–Peucker. Los anillos cerrados (primero = último) se parten en el punto más lejano del primero. */
function simplify(points, tolerance) {
  if (points.length < 4) return points
  const [fx, fy] = points[0], [lx, ly] = points[points.length - 1]
  if (fx === lx && fy === ly) {
    let far = 1, best = -1
    points.forEach(([x, y], i) => { const dist = Math.hypot(x - fx, y - fy); if (dist > best) { best = dist; far = i } })
    return [...simplifyOpen(points.slice(0, far + 1), tolerance).slice(0, -1), ...simplifyOpen(points.slice(far), tolerance)]
  }
  return simplifyOpen(points, tolerance)
}

function simplifyOpen(points, tolerance) {
  if (points.length < 3) return points
  const keep = new Uint8Array(points.length)
  keep[0] = keep[points.length - 1] = 1
  const stack = [[0, points.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    const [ax, ay] = points[a], [bx, by] = points[b]
    const dx = bx - ax, dy = by - ay
    const len = Math.hypot(dx, dy) || 1
    let max = 0, index = -1
    for (let i = a + 1; i < b; i++) {
      const [px, py] = points[i]
      const dist = Math.abs(dy * px - dx * py + bx * ay - by * ax) / len
      if (dist > max) { max = dist; index = i }
    }
    if (max > tolerance && index > 0) { keep[index] = 1; stack.push([a, index], [index, b]) }
  }
  return points.filter((_, i) => keep[i])
}

const area = ring => Math.abs(ring.reduce((sum, [x, y], i) => { const [nx, ny] = ring[(i + 1) % ring.length]; return sum + x * ny - nx * y }, 0) / 2)
const fmt = v => Math.round(v * 2) / 2
const CONTINENT = { Africa: 'AF', Asia: 'AS', Europe: 'EU', 'North America': 'NA', Oceania: 'OC', 'South America': 'SA', 'Seven seas (open ocean)': 'OC' }

const geo = JSON.parse(await readFile(SOURCE, 'utf8'))
const paises = []
for (const feature of geo.features) {
  const p = feature.properties
  const id = p.ISO_A2_EH
  if (id === 'AQ') continue
  const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates
  const rings = []
  for (const polygon of polygons) {
    for (const [r, ring] of polygon.entries()) {
      if (ring.every(([, lat]) => lat < LAT_BOTTOM)) continue
      const projected = simplify(ring.map(([lon, lat]) => project(lon, lat)), TOLERANCE)
      // Islitas que quedarían de menos de un píxel: afuera (salvo que sean todo el país; ver abajo).
      if (projected.length < 3 || (r === 0 && area(projected) < 1.2)) continue
      rings.push(projected)
    }
  }
  if (!rings.length) {
    // País chiquito (islas): un rombo mínimo en su punto de etiqueta, para que se vea y se pueda marcar.
    const [x, y] = project(p.LABEL_X, p.LABEL_Y)
    rings.push([[x, y - 2], [x + 2, y], [x, y + 2], [x - 2, y]])
  }
  const d = rings.map(ring => `M${ring.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L')}Z`).join('')
  const [x, y] = project(p.LABEL_X, p.LABEL_Y)
  const sel = (SELECTABLE_TYPES.has(p.TYPE) && !NOT_SELECTABLE.has(id)) || ALSO_SELECTABLE.has(id)
  // Rusia y Turquía: Natural Earth las pone en Europa; para el recorrido alcanza.
  paises.push({ id: sel ? id : `_${id}_${paises.length}`, n: sel ? p.NAME_ES : '', x: fmt(x), y: fmt(y), d, ...(sel ? { sel: 1, c: CONTINENT[p.CONTINENT] ?? 'EU' } : {}) })
}
const ids = paises.filter(c => c.sel).map(c => c.id)
const dup = ids.find((id, i) => ids.indexOf(id) !== i)
if (dup) throw new Error(`País repetido: ${dup}`)
await mkdir('src/games/donde-anda/assets', { recursive: true })
const json = JSON.stringify({ w: W, h: H, paises })
await writeFile(OUT, json)
process.stdout.write(`paises.json: ${paises.length} formas, ${ids.length} elegibles · ${W}×${H} · ${(json.length / 1024).toFixed(0)} KB\n`)
