import { hold, image } from '../arcade/anim/clips'
import type { Character, Pose } from '../arcade/anim/types'
import cartaPack from '../games/carta/assets/poses/manifest.json'
import { duende, reno, santa } from '../games/carta/cast'
import poloPack from './assets/poses/manifest.json'

/*
 * El elenco del Polo Norte, compartido por los juegos infantiles.
 *
 *   · Papá Noel, el duende y el reno de "Tu carta a Papá Noel" (poses tiernas aprobadas): se reusan tal cual.
 *   · Poses nuevas del pack de Work "¿Dónde anda Papá Noel?" (npm run art -- --juego donde-anda):
 *     Papá Noel señalando el mapa, preparando regalos y sentado al escritorio; el duende clasificando cartas
 *     y con una pila de sobres; el reno descansando y mirando el mapa.
 * Son los mismos personajes con el mismo trazo: el pipeline los exporta a la MISMA escala de píxel que las
 * poses de la carta, así que, ubicados con `place()`, miden lo mismo en escena.
 */

type Box = { x: number; y: number; w: number; h: number }
type PackEntry = { box: Box; w: number; h: number; actions: Record<string, string[]> }
const polo = poloPack as Record<string, PackEntry>
const carta = cartaPack as Record<string, PackEntry>
const urls = import.meta.glob('./assets/poses/*/*.webp', { eager: true, import: 'default' }) as Record<string, string>

function poses(id: string): Record<string, Pose> {
  const entry = polo[id]
  return Object.fromEntries(Object.keys(entry.actions).map(name => {
    const src = urls[`./assets/poses/${id}/${name}.webp`]
    if (!src) throw new Error(`Falta la pose ${id}/${name}`)
    return [name, image(src, entry.w, entry.h)]
  }))
}

export type MapSantaState = 'point' | 'wrap' | 'sit'
export const santaMapa: Character<MapSantaState> = {
  id: 'santa-polo',
  name: 'Papá Noel',
  aspect: polo.papa.w / polo.papa.h,
  poses: poses('papa'),
  clips: {
    point: hold('senalando-mapa', 'sway'),
    wrap: hold('preparando-regalos', 'work'),
    sit: hold('sentado-escritorio', 'breathe'),
  },
}

export type MapElfState = 'sort' | 'carry'
export const duendeCartas: Character<MapElfState> = {
  id: 'duende-polo',
  name: 'Duende',
  aspect: polo.duende.w / polo.duende.h,
  poses: poses('duende'),
  clips: {
    sort: hold('clasificando-cartas', 'nod'),
    carry: hold('pila-sobres', 'bob'),
  },
}

export type MapRenoState = 'rest' | 'look'
export const renoMapa: Character<MapRenoState> = {
  id: 'reno-polo',
  name: 'Reno',
  aspect: polo.reno.w / polo.reno.h,
  poses: poses('reno'),
  clips: {
    rest: hold('descansando', 'breathe'),
    look: hold('mirando-mapa', 'sway'),
  },
}

export { duende, reno, santa }

/** Caja de cada personaje en el lienzo original de 1024 px (todas sus poses comparten esa caja). */
const boxes: Record<string, Box> = {
  santa: carta.santa.box, duende: carta.duende.box, reno: carta.reno.box,
  'santa-polo': polo.papa.box, 'duende-polo': polo.duende.box, 'reno-polo': polo.reno.box,
}

/** Centro del personaje y su línea de piso en el lienzo de 1024 px de las poses (ver INVENTARIO.json). */
const CENTER_X = 512
const GROUND_Y = 974

/**
 * Ubica un personaje en una escena de 1920×1080: centro `x`, pies en `ground`, `k` = unidades de escena por
 * píxel del lienzo de poses (el mismo `k` para todos los personajes de una escena = misma escala).
 */
export function place(character: Character, x: number, ground: number, k: number) {
  const box = boxes[character.id]
  if (!box) throw new Error(`Sin caja: ${character.id}`)
  return {
    left: x - (CENTER_X - box.x) * k,
    top: ground - (GROUND_Y - box.y) * k,
    width: box.w * k,
    height: box.h * k,
  }
}

/** Un punto del lienzo de 1024 px de una pose, en coordenadas de escena (para anclar objetos a las manos). */
export function pointIn(character: Character, x: number, ground: number, k: number, at: { x: number; y: number }) {
  const r = place(character, x, ground, k)
  return { x: r.left + (at.x / 100) * r.width, y: r.top + (at.y / 100) * r.height }
}
