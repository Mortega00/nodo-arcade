/*
 * Geografía del mapa: países de Natural Earth (dominio público) proyectados con Miller, preparados por
 * scripts/prepare-geo.mjs en assets/paises.json. Esta es la MISMA proyección que usa el script: si se cambia
 * allá, se cambia acá (tests/donde-anda.mjs compara un punto de etiqueta contra esta fórmula).
 *
 * El planisferio pintado de Work NO se usa para ubicar nada (sus siluetas son ilustrativas): es decoración.
 */
export const MAP_W = 2000
const LAT_TOP = 90
const LAT_BOTTOM = -58
const rad = Math.PI / 180
const miller = (lat: number) => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * rad))
const K = MAP_W / (2 * Math.PI)
const TOP = miller(LAT_TOP)
export const MAP_H = Math.round((TOP - miller(LAT_BOTTOM)) * K)

/** Longitud/latitud → punto del mapa (0..2000, 0..MAP_H). */
export function project(lon: number, lat: number): { x: number; y: number } {
  const clamped = Math.max(LAT_BOTTOM, Math.min(LAT_TOP, lat))
  return { x: ((lon + 180) / 360) * MAP_W, y: (TOP - miller(clamped)) * K }
}

export type Continent = 'AF' | 'AS' | 'EU' | 'NA' | 'OC' | 'SA'
export type Country = { id: string; n: string; x: number; y: number; d: string; sel?: 1; c?: Continent }
export type MapData = { w: number; h: number; paises: Country[] }

let cache: Promise<MapData> | null = null
/** Los contornos se bajan recién cuando se necesitan (pantalla de país o mapa), no al abrir el juego. */
export function loadMap(): Promise<MapData> {
  cache ??= import('./assets/paises.json').then(module => module.default as MapData)
  return cache
}

/** Para buscar sin tildes ni mayúsculas: "Mexico" encuentra "México". */
export const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

/** Países elegibles ordenados alfabéticamente en castellano. */
export function selectable(data: MapData): Country[] {
  return data.paises.filter(country => country.sel).sort((a, b) => a.n.localeCompare(b.n, 'es'))
}

/**
 * Caja del pedazo más grande de un país (en unidades del mapa), para encuadrarlo: así Estados Unidos se encuadra
 * sin Alaska y Francia sin la Guayana. Sale del mismo contorno que se dibuja ("M x y L x y … Z" por pedazo).
 */
export function mainBounds(d: string): { x: number; y: number; w: number; h: number } {
  let best = { x: 0, y: 0, w: 0, h: 0 }
  for (const part of d.split('M').filter(Boolean)) {
    const n = part.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? []
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (let i = 0; i + 1 < n.length; i += 2) {
      x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1])
    }
    if ((x1 - x0) * (y1 - y0) > best.w * best.h) best = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
  }
  return best
}
