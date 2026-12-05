import { hold, image, once, seq } from '../../arcade/anim/clips'
import type { Character } from '../../arcade/anim/types'
import art from './assets/art/manifest.json'
import santaImg from './assets/art/papa-noel.webp'
import duendeImg from './assets/art/duende.webp'
import renoImg from './assets/art/reno.webp'
// Los chicos son el mismo arte aprobado del juego 1 (gorro navideño, ropa roja y verde).
import kidSizes from '../hasta-las-bolas/assets/characters/manifest.json'
import ninoIdle from '../hasta-las-bolas/assets/characters/nino/idle.webp'
import ninoCelebrate from '../hasta-las-bolas/assets/characters/nino/celebrate.webp'
import ninoPoint from '../hasta-las-bolas/assets/characters/nino/point.webp'
import ninoLaugh from '../hasta-las-bolas/assets/characters/nino/laugh.webp'
import ninoDance from '../hasta-las-bolas/assets/characters/nino/dance.webp'
import ninaIdle from '../hasta-las-bolas/assets/characters/nina/idle.webp'
import ninaCelebrate from '../hasta-las-bolas/assets/characters/nina/celebrate.webp'
import ninaPoint from '../hasta-las-bolas/assets/characters/nina/point.webp'
import ninaLaugh from '../hasta-las-bolas/assets/characters/nina/laugh.webp'
import ninaDance from '../hasta-las-bolas/assets/characters/nina/dance.webp'

/*
 * Elenco de "Tu carta a Papá Noel".
 *
 * Papá Noel, el duende y el reno tienen HOY una sola pose base: todos sus estados son PROVISIONALES
 * (movimiento procedural sobre esa pose) y lo dicen en `provisional`. Cuando llegue el pack de poses:
 *   1. dejar los PNG en art/source/carta/{personaje}/{pose}.png y sumarlos al pipeline,
 *   2. agregar las poses acá y reemplazar el clip del estado (por ejemplo, read: seq(['read-1','read-2'], 300)),
 *   3. borrar el `provisional`. Las escenas no cambian: piden estados, no imágenes.
 *
 * Los chicos ya tienen varias poses reales (idle, celebrate, point, laugh, dance): sus clips alternan dibujos.
 */

type Size = { w: number; h: number }
const size = (name: keyof typeof art): Size => art[name]

export type SantaState = 'idle' | 'wait' | 'receive' | 'read' | 'happy'
export type HelperState = 'idle' | 'work' | 'cheer' | 'peek'
export type KidState = 'idle' | 'happy' | 'write' | 'cheer' | 'laugh' | 'wave'
export type KidId = 'nene' | 'nena'

const santaBase = image(santaImg, size('papa-noel').w, size('papa-noel').h, {
  eyes: [{ x: 43.7, y: 26.8, w: 11, h: 8.8 }, { x: 56.4, y: 29, w: 11.4, h: 9 }],
})

export const santa: Character<SantaState> = {
  id: 'santa',
  name: 'Papá Noel',
  aspect: santaBase.aspect,
  lid: '#f6c8a4',
  poses: { base: santaBase },
  clips: {
    idle: hold('base', 'breathe', 'pose base respirando'),
    wait: hold('base', 'sway', 'falta pose "esperando cartas" (mirando hacia arriba, manos juntas)'),
    receive: hold('base', 'pop', 'falta pose "atrapando la carta con las dos manos"'),
    read: hold('base', 'read', 'falta secuencia "leyendo" (carta en las manos, ojos recorriendo, sonrisa)'),
    happy: hold('base', 'hop', 'falta pose "jo, jo, jo" (panza que rebota, ojos cerrados de felicidad)'),
  },
}

const duendeBase = image(duendeImg, size('duende').w, size('duende').h, {
  eyes: [{ x: 36, y: 31.5, w: 12.3, h: 8.4 }, { x: 52.4, y: 33.4, w: 12, h: 8.6 }],
})

export const duende: Character<HelperState> = {
  id: 'duende',
  name: 'Duende',
  aspect: duendeBase.aspect,
  lid: '#f3c09a',
  poses: { base: duendeBase },
  clips: {
    idle: hold('base', 'breathe', 'pose base respirando'),
    work: hold('base', 'work', 'falta secuencia "trabajando" (envolviendo regalos, martillando un juguete)'),
    cheer: hold('base', 'cheer', 'falta pose "festejando" (brazos arriba)'),
    peek: hold('base', 'peek', 'falta pose "espiando" (asomado detrás de algo)'),
  },
}

const renoBase = image(renoImg, size('reno').w, size('reno').h, {
  eyes: [{ x: 49.9, y: 36.7, w: 12, h: 10 }, { x: 64.6, y: 34.3, w: 11, h: 10 }],
})

export const reno: Character<HelperState> = {
  id: 'reno',
  name: 'Reno',
  aspect: renoBase.aspect,
  lid: '#d98a52',
  poses: { base: renoBase },
  clips: {
    idle: hold('base', 'breathe', 'pose base respirando'),
    work: hold('base', 'nod', 'falta pose "ayudando"'),
    cheer: hold('base', 'hop', 'falta pose "saltando de alegría"'),
    peek: hold('base', 'peek', 'falta pose "espiando"'),
  },
}

type KidArt = { idle: string; celebrate: string; point: string; laugh: string; dance: string }

function kid(id: KidId, sizes: Record<string, { w: number; h: number; rh: number }>, src: KidArt, eyes: [number, number, number, number][], lid: string): Character<KidState> {
  const pose = (name: keyof KidArt, extra = {}) => image(src[name], sizes[name].w, sizes[name].h, { rh: sizes[name].rh, ...extra })
  const idle = pose('idle', { eyes: eyes.map(([x, y, w, h]) => ({ x, y, w, h })) })
  return {
    id,
    name: id === 'nene' ? 'El nene' : 'La nena',
    aspect: idle.aspect,
    lid,
    poses: { idle, celebrate: pose('celebrate'), point: pose('point'), laugh: pose('laugh'), dance: pose('dance') },
    clips: {
      idle: hold('idle', 'breathe'),
      // Elegido: festeja alternando dos dibujos al ritmo de un saltito.
      happy: seq(['celebrate', 'dance', 'celebrate', 'laugh'], 310, 'hop'),
      write: { ...hold('point', 'nod'), provisional: 'falta pose "escribiendo con lápiz": hoy señala la carta' },
      cheer: seq(['celebrate', 'laugh'], 380, 'cheer'),
      laugh: hold('laugh', 'bob'),
      wave: { ...seq(['celebrate', 'celebrate~'], 420, 'sway'), provisional: 'falta pose "saludando con la mano"' },
    },
    transitions: {
      // Anticipación: se ríe un instante antes de saltar.
      'idle>happy': once([['laugh', 160]], 'pop'),
      'write>cheer': once([['laugh', 140]], 'pop'),
    },
  }
}

const k = kidSizes as Record<string, Record<string, { w: number; h: number; rh: number }>>

export const kids: Record<KidId, Character<KidState>> = {
  nene: kid('nene', k.nino, { idle: ninoIdle, celebrate: ninoCelebrate, point: ninoPoint, laugh: ninoLaugh, dance: ninoDance },
    [[57.3, 28.9, 17.5, 9.6], [76.7, 26.1, 12.6, 8.6]], '#eca46a'),
  nena: kid('nena', k.nina, { idle: ninaIdle, celebrate: ninaCelebrate, point: ninaPoint, laugh: ninaLaugh, dance: ninaDance },
    [[54.6, 29.4, 15.8, 8.6], [69.1, 27.2, 12.4, 8.6]], '#e8985c'),
}

export const castList = [santa, duende, reno, kids.nene, kids.nena] as Character[]
