import type { ActorState, CharacterId } from '../game/types'
import manifest from '../assets/characters/manifest.json'

/**
 * Sistema de animación de personajes, en tres piezas:
 *
 *   POSE  — un dibujo: src/assets/characters/{id}/{pose}.webp (lo genera `npm run art`).
 *           El manifiesto guarda su tamaño relativo a la pose idle, así todas comparten escala.
 *   CLIP  — cómo se actúa un estado: una secuencia de poses con duración por cuadro, en loop o
 *           quedándose en el último cuadro. Un cuadro puede espejarse (gira el cuerpo sin dibujo nuevo).
 *   MOTION — capa procedural CSS (.motion--{estado}) que agrega peso, rebote y squash encima del clip.
 *
 * Una secuencia "real" de 8 cuadros es un clip más: `seq(['run-1', …, 'run-8'], 83)`.
 */

type PoseSize = { w: number; h: number; rh: number }
type Manifest = Record<string, Record<string, PoseSize>>

export type Eye = { x: number; y: number; w: number; h: number }

/** Datos de puesta en escena de una pose (todo en % de la propia imagen, salvo dx/dy). */
export type PoseMeta = {
  /** Ojos para el parpadeo procedural. Solo en poses con ojos abiertos y quietos. */
  eyes?: Eye[]
  /** Corrimiento del dibujo respecto del centro del personaje, en % del ancho de la caja idle. */
  dx?: number
  /** Corrimiento vertical, en % del alto de la caja idle (positivo = baja). */
  dy?: number
  /** Mano que sostiene accesorios, en % de la caja idle. */
  hand?: [number, number]
  /** Altura de la cintura (accesorio chimenea), en % de la caja idle desde arriba. */
  waist?: number
  /** Eje del espejado, en % del ancho de la propia imagen (por defecto el centro). */
  pivot?: number
}

export type Frame = { pose: string; ms: number; mirror?: boolean }
export type Clip = { frames: Frame[]; loop: boolean }

export type CharacterDef = {
  id: CharacterId
  name: string
  /** Altura de la pose idle en % del alto del mundo. */
  height: number
  lid?: string
  /** Encuadre de la cara para avatares (% de la imagen idle y zoom). */
  face: { x: number; y: number; zoom: number }
  /** Color del placeholder mientras no haya arte. */
  tint: string
  poses?: Record<string, PoseMeta>
  clips?: Partial<Record<ActorState, Clip>>
}

// ---------- Helpers para escribir clips de forma legible ----------
/** Una pose quieta (el movimiento lo pone la capa procedural). */
const hold = (pose: string): Clip => ({ frames: [{ pose, ms: 0 }], loop: false })
/** Poses que se alternan en loop, todas con la misma duración. */
const seq = (poses: string[], ms: number): Clip => ({ frames: poses.map(pose => parseFrame(pose, ms)), loop: true })
/** Secuencia que no se repite: termina y se queda en el último cuadro (ej. anticipación → golpe). */
const once = (...frames: [string, number][]): Clip => ({ frames: frames.map(([pose, ms]) => parseFrame(pose, ms)), loop: false })
/** "dance~" = la pose dance espejada. */
function parseFrame(pose: string, ms: number): Frame {
  return pose.endsWith('~') ? { pose: pose.slice(0, -1), ms, mirror: true } : { pose, ms }
}

/** Medio compás del dembow de sfx.ts (un ciclo de m-perreo = .632 s). */
const BEAT = 316

const kidClips: Partial<Record<ActorState, Clip>> = {
  idle: hold('idle'),
  run: hold('run'), walk: hold('run'),
  windup: hold('windup'),
  // Anticipación brevísima con la pierna arriba antes de soltar la patada.
  kick: once(['windup', 70], ['kick', 0]),
  point: hold('point'),
  laugh: hold('laugh'),
  celebrate: seq(['celebrate', 'windup~'], 260),
  scared: seq(['scared', 'flinch'], 520),
  surprised: hold('scared'),
  dance: seq(['dance', 'dance~'], BEAT),
}

export const characters: Record<CharacterId, CharacterDef> = {
  santa: {
    id: 'santa', name: 'Papá Noel', height: 34, lid: '#f7c9a8',
    face: { x: 46, y: 26, zoom: 2.3 }, tint: '#e8343a',
    poses: {
      idle: { eyes: [{ x: 43, y: 27.2, w: 8.6, h: 7.4 }, { x: 57.4, y: 27.6, w: 8.6, h: 7.4 }] },
      // Atascado con las piernas afuera. La pose trae su propio aro de chimenea: se alinea con la boca de la
      // chimenea de la parrilla (mismo ancho, 12,5 % del mundo) y la máscara de la boca lo reemplaza por el real.
      // El espejado (forcejeo) gira sobre el centro del aro, así la panza no se sale del caño.
      stuck: { dx: 8.8, dy: -13.4, pivot: 43.2, eyes: [{ x: 35.1, y: 29.4, w: 9.4, h: 10.6 }, { x: 43.5, y: 26.4, w: 6.9, h: 8.9 }] },
      run: { hand: [80, 46], waist: 62 },
      fall: { waist: 58 },
      celebrate: { hand: [86, 22] },
    },
    clips: {
      idle: hold('idle'),
      // Atascado: la misma pose siempre (piernas afuera por la derecha), anclada a la boca.
      // Forcejear es la capa de esfuerzo (anticipación, tirón, traba): espejarla hacía saltar las botas de lado.
      stuck: hold('stuck'),
      struggle: hold('stuck'),
      surprised: hold('surprised'),
      scared: seq(['ouch', 'surprised'], 420),
      tumble: seq(['fall', 'ouch', 'fall~'], 170),
      dizzy: hold('dizzy'),
      celebrate: hold('celebrate'),
      dance: seq(['dance-a', 'dance-b'], BEAT),
      run: hold('run'), walk: hold('run'),
      relax: hold('idle'),
    },
  },
  amargo: {
    id: 'amargo', name: 'El Amargo', height: 30, lid: '#86c886',
    face: { x: 50, y: 30, zoom: 2.4 }, tint: '#6cc47a',
    poses: {
      idle: { eyes: [{ x: 39.4, y: 30.6, w: 16, h: 10.6 }, { x: 57.1, y: 31.7, w: 15.4, h: 9.6 }] },
    },
    clips: {
      idle: hold('idle'),
      smirk: hold('smirk'),
      hide: hold('crouch'),
      sneak: seq(['sneak', 'crouch'], 380),
      point: hold('point'),
      laugh: hold('laugh'),
      run: hold('run'),
      scared: hold('scared'),
      celebrate: hold('celebrate'),
      dance: seq(['dance', 'celebrate'], BEAT),
    },
  },
  reno: {
    id: 'reno', name: 'Ramón, el reno', height: 27, lid: '#d98545',
    face: { x: 58, y: 36, zoom: 2.2 }, tint: '#c9773a',
    poses: {
      idle: { eyes: [{ x: 48.6, y: 37.4, w: 12.4, h: 11.6 }, { x: 64.2, y: 35.4, w: 12.4, h: 11.6 }] },
    },
    clips: {
      idle: hold('idle'), walk: hold('idle'),
      snort: once(['idle', 260], ['snort', 0]),
      jump: hold('jump'),
      brake: hold('scared'),
      slip: once(['surprised', 110], ['slip', 0]),
      pull: hold('pull'),
      exhausted: hold('exhausted'),
      celebrate: hold('celebrate'),
      laugh: hold('celebrate'),
      scared: hold('scared'),
      surprised: hold('surprised'),
      run: hold('run'),
      dance: seq(['celebrate', 'jump'], BEAT),
    },
  },
  nino: {
    id: 'nino', name: 'Tomi', height: 27, lid: '#eca46a',
    face: { x: 62, y: 26, zoom: 2.4 }, tint: '#e9a066',
    poses: { idle: { eyes: [{ x: 57.3, y: 28.9, w: 17.5, h: 9.6 }, { x: 76.7, y: 26.1, w: 12.6, h: 8.6 }] } },
    clips: kidClips,
  },
  nina: {
    id: 'nina', name: 'Juli', height: 27, lid: '#e8985c',
    face: { x: 62, y: 30, zoom: 2.4 }, tint: '#e2945a',
    poses: { idle: { eyes: [{ x: 54.6, y: 29.4, w: 15.8, h: 8.6 }, { x: 69.1, y: 27.2, w: 12.4, h: 8.6 }] } },
    clips: kidClips,
  },
  // Lugar reservado para la próxima iteración. Sin arte, <Actor> dibuja un placeholder.
  abuela: {
    id: 'abuela', name: 'La Abuela Coca', height: 26,
    face: { x: 50, y: 25, zoom: 2 }, tint: '#b58ad8',
  },
}

// ---------------------------------------------------------------------------
// Poses por convención de carpetas: src/assets/characters/{id}/{pose}.webp
// ---------------------------------------------------------------------------
const files = import.meta.glob('../assets/characters/*/*.webp', { eager: true, import: 'default' }) as Record<string, string>
const urls: Partial<Record<CharacterId, Record<string, string>>> = {}
for (const [path, url] of Object.entries(files)) {
  const match = path.match(/characters\/([^/]+)\/([^/]+)\.webp$/)
  if (match) (urls[match[1] as CharacterId] ??= {})[match[2]] = url
}
const sizes = manifest as Manifest

export type ResolvedPose = PoseMeta & { name: string; src: string; rh: number; aspect: number }

export function getPose(id: CharacterId, name: string): ResolvedPose | null {
  const src = urls[id]?.[name]
  const size = sizes[id]?.[name]
  if (!src || !size) return null
  return { ...characters[id].poses?.[name], name, src, rh: size.rh, aspect: size.w / size.h }
}

/** Proporción de la caja del personaje (la de su pose idle). Accesorios y efectos se ubican sobre ella. */
export function boxAspect(id: CharacterId): number {
  const idle = sizes[id]?.idle
  return idle ? idle.w / idle.h : 100 / 160
}

/** Clip para un estado: el declarado, o la pose idle quieta. Null si el personaje no tiene arte. */
export function resolveClip(id: CharacterId, state: ActorState): Clip | null {
  const clip = characters[id].clips?.[state] ?? hold('idle')
  return clip.frames.every(frame => getPose(id, frame.pose)) ? clip : getPose(id, 'idle') ? hold('idle') : null
}

export function idleImage(id: CharacterId): string | null {
  return urls[id]?.idle ?? null
}

/**
 * Precarga en dos tandas: primero las poses que se ven al abrir (idle, atascado, cartel),
 * después el resto cuando el navegador está ocioso. decode() evita el parpadeo del primer cuadro.
 */
export function preloadArt(): void {
  const first = new Set(['idle', 'stuck', 'smirk'])
  const all = Object.values(urls).flatMap(poses => Object.entries(poses))
  const load = (url: string) => { const image = new Image(); image.src = url; image.decode?.().catch(() => {}) }
  all.filter(([name]) => first.has(name)).forEach(([, url]) => load(url))
  const rest = () => all.filter(([name]) => !first.has(name)).forEach(([, url]) => load(url))
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback
  if (idle) idle(rest)
  else window.setTimeout(rest, 400)
}
