import type { Clip, Frame, Motion, Pose } from './types'

// Helpers para escribir clips legibles en la definición de cada personaje.
// "pose~" = la pose espejada (gira el cuerpo sin dibujo nuevo).

function frame(pose: string, ms: number): Frame {
  return pose.endsWith('~') ? { pose: pose.slice(0, -1), ms, mirror: true } : { pose, ms }
}

/** Una pose quieta; el movimiento lo pone la capa procedural. */
export const hold = (pose: string, motion?: Motion, provisional?: string): Clip => ({
  frames: [frame(pose, 0)], loop: false, motion, provisional,
})

/** Poses que se alternan en loop con la misma duración. */
export const seq = (poses: string[], ms: number, motion?: Motion): Clip => ({
  frames: poses.map(pose => frame(pose, ms)), loop: true, motion,
})

/** Secuencia de una sola vez: termina en el último cuadro (anticipación → acción). */
export const once = (frames: [string, number][], motion?: Motion): Clip => ({
  frames: frames.map(([pose, ms]) => frame(pose, ms)), loop: false, motion,
})

/** Las N celdas de un sprite sheet como secuencia en loop: sheet('run', 8, 83). */
export const sheet = (pose: string, count: number, ms: number, motion?: Motion): Clip => ({
  frames: Array.from({ length: count }, (_, cell) => ({ pose, ms, cell })), loop: true, motion,
})

/** Pose de imagen suelta. */
export const image = (src: string, w: number, h: number, extra: Partial<Pose> = {}): Pose =>
  ({ kind: 'image', src, aspect: w / h, ...extra }) as Pose
