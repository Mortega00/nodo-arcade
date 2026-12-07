/*
 * Cámara 2D compartida: escenarios del Polo Norte (Stage.tsx, lienzo de 1920×1080, encuadre "cover") y el mapa
 * de "¿Dónde anda Papá Noel?" (encuadre "contain": con zoom 1 se ve el mundo entero).
 *   · `x`, `y`: el punto del mundo que va al centro de la pantalla; `zoom` multiplica el encuadre base.
 *   · `nudge`: corrimiento en fracción de pantalla (para dejar lugar a una tarjeta o a un subtítulo).
 *   · Nunca se ve afuera del mundo: si el mundo es más grande que la pantalla se recorta contra los bordes;
 *     si es más chico (por ejemplo, el mapa entero en un celular parado), se centra.
 */
export type Camera = { x: number; y: number; zoom?: number }
export type Nudge = { x?: number; y?: number }

export const STAGE_W = 1920
export const STAGE_H = 1080

type Fit = 'cover' | 'contain'

export function cameraTransform(
  cam: Camera,
  view: { w: number; h: number },
  nudge: Nudge = {},
  world: { w: number; h: number } = { w: STAGE_W, h: STAGE_H },
  fit: Fit = 'cover',
  /** Margen extra (px de pantalla) que la cámara puede mostrar fuera del mundo: lugar para la interfaz. */
  margin: { top?: number; bottom?: number; left?: number; right?: number } = {},
) {
  const base = fit === 'cover' ? Math.max(view.w / world.w, view.h / world.h) : Math.min(view.w / world.w, view.h / world.h)
  const s = base * Math.max(1, cam.zoom ?? 1)
  const axis = (viewSize: number, worldSize: number, point: number, shift: number, before = 0, after = 0) => {
    const size = worldSize * s
    if (size <= viewSize - before - after) return before + (viewSize - before - after - size) / 2
    return Math.min(before, Math.max(viewSize - after - size, viewSize / 2 - point * s + shift * viewSize))
  }
  return {
    s,
    tx: axis(view.w, world.w, cam.x, nudge.x ?? 0, margin.left, margin.right),
    ty: axis(view.h, world.h, cam.y, nudge.y ?? 0, margin.top, margin.bottom),
  }
}

/** El punto del mundo que está en el centro de la pantalla para un transform dado (para arrastrar el mapa). */
export function centerOf(t: { s: number; tx: number; ty: number }, view: { w: number; h: number }) {
  return { x: (view.w / 2 - t.tx) / t.s, y: (view.h / 2 - t.ty) / t.s }
}
