// Tipos centrales del juego. Todo lo que se ve en escena se describe con datos (beats),
// así se pueden sumar personajes, decisiones y finales sin tocar los componentes.

export type CharacterId = 'santa' | 'amargo' | 'reno' | 'nino' | 'nina' | 'abuela'

/**
 * Estados de actuación. Cada personaje usa un subconjunto. Con una sola imagen base,
 * el estado se resuelve con movimiento procedural (CSS). Cuando llegan poses o cuadros
 * para un estado, se enchufan en src/assets/characters/{id}/ y reemplazan a la base.
 */
export type ActorState =
  | 'idle' | 'stuck' | 'struggle' | 'walk' | 'run' | 'sneak' | 'brake' | 'jump'
  | 'dance' | 'surprised' | 'scared' | 'tumble' | 'dizzy' | 'celebrate' | 'relax'
  | 'smirk' | 'hide' | 'point' | 'laugh'
  | 'snort' | 'slip' | 'exhausted' | 'pull'
  | 'windup' | 'kick'

/** Objetos que un actor lleva encima (se dibujan pegados a su cuerpo). */
export type Accessory = 'placard' | 'oil' | 'grinder' | 'speaker' | 'chimney' | 'sack' | 'loot' | 'churros' | 'contract' | 'rope' | 'phone'

export type ActorCue = {
  state: ActorState
  /** Centro horizontal en % del mundo (0 = borde izquierdo). Se puede salir de cuadro: -20 / 120. */
  x: number
  /** Pies en % del alto del mundo, medido desde abajo. */
  y: number
  /** Mira hacia el lado contrario a su dibujo original. */
  flip?: boolean
  /** Multiplicador de tamaño sobre la altura base del personaje. */
  scale?: number
  /** Porcentaje del cuerpo oculto desde abajo (pileta, parapeto). */
  clip?: number
  /**
   * Está dentro de la chimenea: lo que queda por debajo de la boca, adentro del caño, se oculta con una
   * máscara fija al mundo (no al personaje), y el labio delantero de la chimenea se dibuja por encima.
   * Así patalea, se sacude o sale volando sin que el corte se mueva con él.
   */
  chimney?: boolean
  z?: number
  /** Duración del desplazamiento desde la posición anterior, en ms. */
  travel?: number
  ease?: 'linear' | 'in' | 'out' | 'inout' | 'back'
  /** Altura del salto en % del mundo durante el desplazamiento (parábola). */
  arc?: number
  /** Vueltas completas durante el desplazamiento. */
  spin?: number
  hold?: Accessory
  /** Punto de entrada si el personaje aparece por primera vez (por defecto, el borde más cercano). */
  from?: [number, number]
  /** Tiznado: hollín en la cara y la ropa, y un humito que sale de la ropa (final de la parrilla). */
  soot?: boolean
  /**
   * Sombra de contacto en el piso. Por defecto la tiene quien está parado en la terraza (y ≤ 12, sin recorte
   * ni chimenea). `false` la saca (por ejemplo, adentro de la pileta).
   */
  shadow?: boolean
}

export type PropId =
  | 'pool-splash' | 'pool-float' | 'pool-geyser' | 'pool-water'
  | 'oil' | 'smoke-burst' | 'grill-fire'
  | 'rope' | 'contract' | 'banner'
  | 'fan' | 'fan-turbo' | 'wind'
  | 'speaker' | 'disco'
  | 'sparks' | 'chimney-cut' | 'chimney-shake'
  | 'confetti'

export type Mood = 'day' | 'smoky' | 'disco' | 'beach' | 'golden'
export type Camera = 'wide' | 'chimney' | 'action' | 'sky' | 'low'

export type SoundId =
  | 'tap' | 'whoosh' | 'boing' | 'splash' | 'kick' | 'pop' | 'crash' | 'grind' | 'glug' | 'sizzle'
  | 'dembow' | 'cheer' | 'stamp' | 'fanfare' | 'snort' | 'launch' | 'wind' | 'strain' | 'charge' | 'click' | 'slide'

export type Line = { who: CharacterId; text: string }

/** Un momento de la puesta en escena. El director avanza beat por beat. */
export type Beat = {
  id: string
  duration: number
  cast: Partial<Record<CharacterId, ActorCue>>
  say?: Line
  /** Onomatopeya grande en pantalla. */
  bang?: string
  caption?: string
  props?: PropId[]
  mood?: Mood
  camera?: Camera
  shake?: boolean
  flash?: boolean
  sound?: SoundId
  /**
   * Pausa cómica en ms: el momento se queda quieto un rato más después de que se leyó (el remate respira).
   * La duración total la calcula el director: lo más largo entre `duration`, la lectura y los viajes, + pausa.
   */
  pause?: number
}

export type ChoiceId = 'patada' | 'aceite' | 'paritaria' | 'turbo' | 'perreo' | 'amoladora'

export type Ending = {
  title: string
  badge: string
  story: string
  quote: { text: string; by: string }
  stats: { dignidad: number; danio: number; espiritu: number }
  tableau: Beat
}

export type Choice = {
  id: ChoiceId
  title: string
  hint: string
  /** Personajes que protagonizan la decisión (avatar de la tarjeta). */
  crew: CharacterId[]
  risk: 1 | 2 | 3 | 4 | 5
  beats: Beat[]
  ending: Ending
}

/** intro = pantalla de START · story = historia breve (cada partida nueva) · choosing · action · ending. */
export type Phase = 'intro' | 'story' | 'choosing' | 'action' | 'ending'
