/*
 * Ritmo de lectura compartido por los juegos de NODO Arcade.
 *
 * Una frase en pantalla dura lo que tarda en leerse, nunca menos: base + caracteres × ms por carácter,
 * con un mínimo (las frases cortas también necesitan un respiro) y un máximo (para eso está "Siguiente").
 * Los valores se ajustaron jugando en celular (390 px) leyendo cada frase dos veces en voz baja:
 * ~18 caracteres por segundo para el juego adulto y ~13 para el infantil (lo lee un adulto en voz alta).
 */
export type Pace = { base: number; perChar: number; min: number; max: number }

export const PACE_ADULT: Pace = { base: 900, perChar: 55, min: 1900, max: 7000 }
export const PACE_KIDS: Pace = { base: 1100, perChar: 75, min: 2400, max: 9000 }

/** Milisegundos para leer tranquilo todos los textos dados (0 si no hay texto). */
export function readingMs(texts: (string | null | undefined)[], pace: Pace = PACE_ADULT): number {
  const chars = texts.filter(Boolean).join(' ').trim().length
  if (!chars) return 0
  return Math.round(Math.min(pace.max, Math.max(pace.min, pace.base + chars * pace.perChar)))
}

/**
 * Tiempos de un momento con texto y animación:
 *   lock  — lo que dura la animación importante: "Siguiente" no la corta (espera a que termine).
 *   total — cuándo avanza solo: lo más largo entre la acción, la lectura y la animación, más la pausa cómica.
 */
export function beatTiming({ action, read, lock = 0, pause = 0 }: { action: number; read: number; lock?: number; pause?: number }) {
  const total = Math.max(action, read, lock) + pause
  return { lock: Math.min(lock, total), total }
}
