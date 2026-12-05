/**
 * Motor de personajes de NODO Arcade, compartido por los juegos nuevos.
 *
 *   POSE   — un dibujo. Puede ser una imagen suelta, una celda de un sprite sheet o un armado por partes.
 *   CLIP   — cómo se actúa un estado: cuadros (pose + duración), en loop o de una sola vez.
 *   TRANSICIÓN — clip opcional que se reproduce al pasar de un estado a otro ("idle>happy").
 *   MOTION — capa procedural CSS (respirar, saltito, balanceo…) que va encima del clip.
 *
 * Cuando lleguen packs de poses, solo cambia la definición del personaje (poses + clips):
 * los componentes y las escenas siguen pidiendo estados ("read", "happy"…), no imágenes.
 */

/** Ojo para el parpadeo procedural, en % de la imagen de la pose. */
export type Eye = { x: number; y: number; w: number; h: number }

/**
 * Punto de agarre o de contacto de una pose (la punta del lápiz, el sobre en la mano), en % de la caja
 * del personaje. Las escenas lo usan para pegar objetos a las manos: `anchorOf(personaje, pose, 'sobre')`.
 */
export type Anchor = { x: number; y: number; w?: number; rotate?: number }

/** Parte de una pose armada por partes, en % de la caja del personaje. */
export type Part = { src: string; x: number; y: number; w: number; rotate?: number; origin?: string }

type PoseBase = {
  /** Proporción ancho/alto del dibujo. */
  aspect: number
  /** Alto relativo a la caja del personaje (1 = mismo alto que la pose de referencia). */
  rh?: number
  /** Corrimiento horizontal/vertical en % de la caja. */
  dx?: number
  dy?: number
  eyes?: Eye[]
  anchors?: Record<string, Anchor>
  /**
   * Partes del dibujo que van POR DELANTE de un objeto sostenido (dedos, pulgares): polígonos CSS en % de
   * la propia imagen. El motor las recorta de la misma pose y las dibuja encima del objeto, así el objeto
   * queda agarrado de verdad y no pegado sobre la mano. Ver `held` en <Sprite>.
   */
  front?: string[]
}

export type Pose =
  | (PoseBase & { kind: 'image'; src: string })
  | (PoseBase & { kind: 'sheet'; src: string; cols: number; rows: number })
  | (PoseBase & { kind: 'parts'; parts: Part[] })

export type Frame = {
  pose: string
  ms: number
  mirror?: boolean
  /** Celda del sprite sheet (solo poses kind: 'sheet'). */
  cell?: number
}

/** Capas procedurales disponibles (ver sprite.css). */
export type Motion =
  | 'breathe' | 'sway' | 'bob' | 'hop' | 'cheer' | 'wiggle' | 'lean' | 'read'
  | 'float' | 'work' | 'peek' | 'nod' | 'pop' | 'scribble' | 'wave' | 'none'

export type Clip = {
  frames: Frame[]
  loop: boolean
  motion?: Motion
  /**
   * Si está, el clip es PROVISIONAL: no hay dibujo para ese estado y se actúa con movimiento
   * procedural sobre otra pose. El texto dice qué arte falta. Se ve con ?debug=anim.
   */
  provisional?: string
}

export type Character<S extends string = string> = {
  id: string
  name: string
  /** Proporción de la caja del personaje (la de su pose de referencia). */
  aspect: number
  /** Color de los párpados para el parpadeo. */
  lid?: string
  poses: Record<string, Pose>
  clips: Record<S, Clip>
  /** Clips de transición, por "desde>hacia". Se reproducen una vez antes del clip del estado. */
  transitions?: Partial<Record<`${S}>${S}`, Clip>>
}
