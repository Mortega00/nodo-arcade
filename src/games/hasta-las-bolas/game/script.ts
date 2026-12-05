import type { ActorCue, Beat, Choice, ChoiceId } from './types'

// Coordenadas del mundo: x de 0 a 100 (izquierda → derecha), y de 0 a 100 desde el piso.
// La chimenea de la parrilla está centrada en x = 52 y su boca a y ≈ 62.
// La pileta ocupa x 3–33 y llega hasta y ≈ 9,6: quien está a la izquierda (x < 45) se para detrás, en y ≥ 10.
//
// Voces (cada uno reacciona distinto):
//   Papá Noel — exagerado y quejoso, de barrio viejo.
//   Ramón     — el reno aliado: cansado, preocupado, medio frustrado, pero siempre ayuda.
//   El Amargo — el vecino que hace las maldades: canchero, frases cortas, cero culpa.
//   Juli      — mandona y futbolera.   Tomi — entusiasta, inventor, ingenuo.
//
// Los tiempos de cada momento los calcula el director (useDirector.timingOf): `duration` es la acción;
// si hay texto, dura al menos lo que tarda en leerse; `pause` agrega el silencio del remate.

// Papá Noel en la boca de la chimenea: entre la parrilla (z 6) y el labio delantero (z 8), con la máscara de la boca.
const SANTA_STUCK: ActorCue = { state: 'stuck', x: 52, y: 50, chimney: true, z: 7 }
const SANTA_STRUGGLE: ActorCue = { ...SANTA_STUCK, state: 'struggle' }
// Adentro de la pelopincho: entre el agua de atrás (z 2) y la pared de adelante (z 4), hundido hasta la cintura.
const SANTA_POOL: ActorCue = { state: 'surprised', x: 17, y: -7, scale: 0.9, clip: 42, z: 3 }
// Ramón no está de paro: es el único que vino. Trae el cartel que le mandaron los otros renos.
const RENO: ActorCue = { state: 'idle', x: 86, y: 5, flip: true, hold: 'placard', z: 12 }
const AMARGO_PEEK: ActorCue = { state: 'smirk', x: 13, y: 15, clip: 48, z: 2 }
const AMARGO_HIDDEN: ActorCue = { ...AMARGO_PEEK, state: 'hide', y: 2, clip: 100, travel: 300 }

export const introTableau: Beat = {
  id: 'intro', duration: 0, camera: 'wide',
  cast: { santa: SANTA_STRUGGLE, amargo: AMARGO_PEEK },
}

export const choosingTableau: Beat = {
  id: 'choosing', duration: 0, camera: 'wide',
  cast: { santa: SANTA_STUCK, reno: RENO, amargo: AMARGO_PEEK },
}

/** Introducción breve (cada partida nueva): cuatro placas de narrador sobre la escena. */
export const story: Beat[] = [
  {
    id: 'h-fecha', duration: 1400, camera: 'wide',
    caption: '24 de diciembre. 38 grados.',
    cast: { santa: SANTA_STUCK, amargo: AMARGO_HIDDEN },
  },
  {
    id: 'h-chimenea', duration: 1800, camera: 'chimney', sound: 'strain',
    caption: 'El gordo se quiso meter por la chimenea de una parrilla y quedó encajado.',
    cast: { santa: SANTA_STRUGGLE, amargo: AMARGO_HIDDEN },
  },
  {
    id: 'h-renos', duration: 1800, camera: 'wide',
    caption: 'Los renos están de paro. Vino Ramón solo, y con lumbago.',
    cast: { santa: SANTA_STUCK, reno: { ...RENO, state: 'walk', travel: 1500, ease: 'out' }, amargo: AMARGO_HIDDEN },
  },
  {
    id: 'h-arreglate', duration: 1200, camera: 'wide', pause: 500,
    caption: 'Ahora arreglate.',
    cast: { santa: SANTA_STRUGGLE, reno: { ...RENO, state: 'exhausted' }, amargo: AMARGO_HIDDEN },
  },
]

/** Presentación del elenco (solo la primera vez). */
export const coldOpen: Beat[] = [
  {
    id: 'calor', duration: 2000, camera: 'chimney',
    cast: { santa: SANTA_STRUGGLE, reno: RENO, amargo: AMARGO_HIDDEN },
    say: { who: 'santa', text: '¿¡Quién le pone chimenea a una parrilla, por favor!?' },
  },
  {
    id: 'cartel', duration: 1600, camera: 'wide',
    cast: { santa: { ...SANTA_STUCK, state: 'surprised' }, reno: RENO, amargo: AMARGO_HIDDEN },
    say: { who: 'reno', text: 'Jefe, los muchachos te mandan esto.' },
  },
  {
    id: 'grua', duration: 1500, camera: 'wide', sound: 'snort', bang: '¡FFFF!', pause: 400,
    cast: { santa: { ...SANTA_STUCK, state: 'scared' }, reno: { ...RENO, state: 'snort' }, amargo: AMARGO_HIDDEN },
    say: { who: 'santa', text: '¿¡Un cartel!? ¡Yo necesito una grúa!' },
  },
  {
    id: 'amargo', duration: 2000, camera: 'wide',
    caption: 'En la terraza de al lado, alguien huele el desastre.',
    cast: { santa: SANTA_STUCK, reno: RENO, amargo: { ...AMARGO_PEEK, travel: 700, ease: 'back' } },
    say: { who: 'amargo', text: 'Uh, qué macana. ¿Te doy una mano?' },
  },
  {
    id: 'pibes', duration: 2200, camera: 'wide', sound: 'boing', pause: 300,
    caption: 'Los pibes de la casa suben a ver el quilombo.',
    cast: {
      santa: SANTA_STRUGGLE, reno: RENO, amargo: AMARGO_HIDDEN,
      nina: { state: 'point', x: 26, y: 10, z: 14, travel: 1100, ease: 'out' },
      nino: { state: 'laugh', x: 12, y: 11, z: 13, travel: 1300, ease: 'out' },
    },
    say: { who: 'nina', text: '¡Mirá! ¡Papá Noel está hasta las bolas!' },
  },
]

const choiceList: Choice[] = [
  {
    id: 'patada', title: 'Que los pibes lo saquen a patadas', hint: 'Pelota parada, chimenea y fe.',
    crew: ['nino', 'nina'], risk: 2,
    beats: [
      {
        id: 'entrada', duration: 1700, camera: 'wide', caption: 'Juli y Tomi se ofrecen. Nadie se lo pidió.',
        cast: {
          santa: SANTA_STRUGGLE, reno: RENO, amargo: AMARGO_PEEK,
          nino: { state: 'run', x: 22, y: 11, z: 14, travel: 1200, ease: 'out' },
          nina: { state: 'run', x: 34, y: 10, z: 15, travel: 1000, ease: 'out' },
        },
        say: { who: 'nina', text: '¡Le pegamos de cachetada, como en el potrero!' },
      },
      {
        id: 'carga', duration: 1400, camera: 'action', bang: '3… 2…', sound: 'charge',
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: RENO, amargo: AMARGO_PEEK,
          nino: { state: 'windup', x: 20, y: 11, z: 14, travel: 400 },
          nina: { state: 'windup', x: 32, y: 10, z: 15, travel: 400 },
        },
        say: { who: 'santa', text: '¡Pibes, que no soy una pelota!' },
      },
      {
        id: 'patada', duration: 650, camera: 'action', bang: '¡PUM!', sound: 'kick', shake: true, flash: true,
        cast: {
          santa: { ...SANTA_STUCK, state: 'surprised', y: 53, travel: 120 }, reno: { ...RENO, state: 'jump' }, amargo: AMARGO_PEEK,
          nino: { state: 'kick', x: 27, y: 11, z: 14, travel: 140, ease: 'out' },
          nina: { state: 'kick', x: 38, y: 10, z: 15, travel: 140, ease: 'out' },
        },
      },
      {
        id: 'vuelo', duration: 1500, camera: 'wide', bang: '¡GOOOOL!', sound: 'whoosh',
        cast: {
          santa: { state: 'tumble', x: 17, y: 1, clip: 0, z: 30, travel: 1300, ease: 'linear', arc: 42, spin: 2 },
          reno: { ...RENO, state: 'surprised' }, amargo: { ...AMARGO_PEEK, state: 'scared' },
          nino: { state: 'point', x: 27, y: 11, z: 14 },
          nina: { state: 'celebrate', x: 40, y: 10, z: 15, travel: 300 },
        },
        say: { who: 'reno', text: 'Ay, no. Ay, no, no, no.' },
      },
      {
        id: 'splash', duration: 1500, camera: 'low', bang: '¡SPLASH!', sound: 'splash', shake: true, props: ['pool-splash'], pause: 500,
        cast: {
          santa: SANTA_POOL,
          reno: { ...RENO, state: 'exhausted' }, amargo: { ...AMARGO_PEEK, state: 'laugh' },
          nino: { state: 'celebrate', x: 36, y: 11, z: 14, travel: 400 },
          nina: { state: 'celebrate', x: 48, y: 4, z: 15, travel: 400 },
        },
        say: { who: 'reno', text: 'Bueno. Al menos se refrescó.' },
      },
    ],
    ending: {
      title: 'Golazo a la pelopincho', badge: 'Final 01 · Tiro libre',
      story: 'Lo sacaron de cachetada y entró al ángulo de la pelopincho. Papá Noel pidió un fernet, se calzó las ojotas y avisó que de ahí no lo mueve nadie hasta el 26.',
      quote: { text: 'El mejor 24 de mi vida. Y el más mojado.', by: 'Papá Noel' },
      stats: { dignidad: 30, danio: 15, espiritu: 92 },
      tableau: {
        id: 'final-patada', duration: 0, camera: 'low', mood: 'golden', props: ['pool-float', 'confetti'],
        cast: {
          santa: { ...SANTA_POOL, state: 'relax' },
          nino: { state: 'celebrate', x: 38, y: 11, z: 14 },
          nina: { state: 'celebrate', x: 52, y: 4, z: 15 },
          reno: { ...RENO, state: 'celebrate' },
        },
      },
    },
  },
  {
    id: 'aceite', title: 'Dejá que El Amargo «ayude»', hint: 'Trae un bidón de aceite y cara de nada.',
    crew: ['amargo'], risk: 4,
    beats: [
      {
        id: 'aparece', duration: 1700, camera: 'wide', sound: 'boing', caption: 'El vecino verde se ofrece a ayudar. Mala señal.',
        cast: {
          santa: SANTA_STUCK, reno: RENO,
          amargo: { state: 'sneak', x: 33, y: 30, clip: 0, z: 8, travel: 800, arc: 16, ease: 'out', hold: 'oil' },
        },
        say: { who: 'amargo', text: 'Tranqui, maestro. Yo de esto sé.' },
      },
      {
        id: 'aceite', duration: 1800, camera: 'chimney', props: ['oil'], sound: 'glug', bang: 'GLU GLU GLU',
        cast: {
          santa: { ...SANTA_STUCK, state: 'surprised' }, reno: RENO,
          amargo: { state: 'laugh', x: 33, y: 30, z: 8 },
        },
        say: { who: 'santa', text: '¿Eso es aceite de girasol?' },
      },
      {
        id: 'mezcla', duration: 1300, camera: 'chimney', props: ['oil'], pause: 400,
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: RENO,
          amargo: { state: 'smirk', x: 33, y: 30, z: 8 },
        },
        say: { who: 'amargo', text: 'Mezcla. Rinde más.' },
      },
      {
        id: 'tobogan', duration: 950, camera: 'chimney', sound: 'slide', bang: '¡FIUUUU!', shake: true,
        cast: {
          santa: { state: 'tumble', x: 52, y: 22, clip: 100, chimney: true, z: 7, travel: 650, ease: 'in' }, reno: { ...RENO, state: 'jump' },
          amargo: { state: 'point', x: 33, y: 30, z: 8, hold: 'oil' },
        },
        say: { who: 'reno', text: '¡Jefe, agarrate de algo!' },
      },
      {
        id: 'parrilla', duration: 1700, camera: 'action', sound: 'sizzle', bang: '¡CHSSSS!', props: ['smoke-burst', 'grill-fire'], flash: true, pause: 300,
        cast: {
          santa: { state: 'dizzy', x: 52, y: 11, clip: 0, z: 9, travel: 260, ease: 'back', scale: 0.92 },
          reno: { ...RENO, state: 'scared' },
          amargo: { state: 'laugh', x: 33, y: 30, z: 8, hold: 'oil' },
        },
        say: { who: 'amargo', text: '¡Vuelta y vuelta!' },
      },
    ],
    ending: {
      title: 'Navidad a la parrilla', badge: 'Final 02 · Vuelta y vuelta',
      story: 'Bajó por la chimenea como por un tobogán enjabonado y aterrizó arriba del asado. Salvó la provoleta de milagro. El Amargo se fue con dos chorizos y la bolsa de regalos.',
      quote: { text: 'A punto. Jugoso por dentro.', by: 'El Amargo' },
      stats: { dignidad: 8, danio: 45, espiritu: 22 },
      tableau: {
        id: 'final-aceite', duration: 0, camera: 'action', mood: 'smoky', props: ['smoke-burst', 'grill-fire'],
        cast: {
          santa: { state: 'dizzy', x: 52, y: 11, z: 9, scale: 0.92 },
          amargo: { state: 'run', x: 84, y: 5, z: 14, hold: 'sack' },
        },
      },
    },
  },
  {
    id: 'paritaria', title: 'Que Ramón negocie con los renos', hint: 'Él no está de paro. Pero los conoce a todos.',
    crew: ['reno'], risk: 1,
    beats: [
      {
        id: 'pliego', duration: 2000, camera: 'wide', caption: 'Ramón llama al sindicato de renos. Pone el altavoz.',
        cast: { santa: SANTA_STUCK, reno: { ...RENO, x: 80, travel: 600 }, amargo: AMARGO_PEEK },
        say: { who: 'reno', text: 'Jefe, piden doble aguinaldo, aire en el trineo y franco el 25.' },
      },
      {
        id: 'firma', duration: 1500, camera: 'chimney', sound: 'stamp', bang: '¡TRATO!', props: ['contract'], flash: true,
        cast: { santa: { ...SANTA_STUCK, state: 'celebrate' }, reno: { ...RENO, x: 80, state: 'jump' }, amargo: AMARGO_PEEK },
        say: { who: 'santa', text: '¡Firmo lo que sea!' },
      },
      {
        id: 'tirar', duration: 1700, camera: 'wide', sound: 'strain', bang: '¡FUERZAAA!', props: ['rope'], shake: true,
        cast: {
          santa: SANTA_STRUGGLE, amargo: { ...AMARGO_PEEK, state: 'laugh' },
          reno: { state: 'pull', x: 84, y: 5, z: 12, travel: 900, ease: 'out' },
        },
        say: { who: 'reno', text: '¡Ahí va, jefe! ¡Ay, la cintura!' },
      },
      {
        id: 'resbalon', duration: 800, camera: 'wide', sound: 'pop', bang: '¡PLOP!', flash: true,
        cast: {
          santa: { state: 'tumble', x: 56, y: 74, clip: 0, chimney: true, z: 30, travel: 380, ease: 'out' },
          reno: { state: 'slip', x: 92, y: 5, flip: true, z: 12, travel: 300 },
          amargo: { ...AMARGO_PEEK, state: 'scared' },
        },
      },
      {
        id: 'aterrizaje', duration: 1400, camera: 'wide', sound: 'crash', bang: '¡PAF!', shake: true, pause: 500,
        cast: {
          santa: { state: 'dizzy', x: 70, y: 4, clip: 0, z: 13, travel: 900, ease: 'in', arc: 12, spin: 1 },
          reno: { state: 'exhausted', x: 90, y: 5, flip: true, z: 12 },
          amargo: AMARGO_PEEK,
        },
        say: { who: 'reno', text: 'Listo. Me tomo licencia.' },
      },
    ],
    ending: {
      title: 'Paritaria histórica', badge: 'Final 03 · Convenio colectivo',
      story: 'Ramón cerró el acuerdo por teléfono, tiró de la soga con todo y Papá Noel salió como corcho de sidra. Doble aguinaldo, aire en el trineo y franco el 25. Ramón pidió licencia por estrés y, por primera vez en la historia, se la dieron.',
      quote: { text: 'Yo solo quería ayudar. Ahora me duele hasta el apellido.', by: 'Ramón, delegado a la fuerza' },
      stats: { dignidad: 62, danio: 5, espiritu: 74 },
      tableau: {
        id: 'final-paritaria', duration: 0, camera: 'wide', mood: 'golden', props: ['banner', 'confetti'],
        cast: {
          santa: { state: 'celebrate', x: 64, y: 4, z: 13, hold: 'contract' },
          reno: { state: 'exhausted', x: 86, y: 5, flip: true, z: 12 },
          amargo: { ...AMARGO_PEEK, state: 'scared' },
        },
      },
    },
  },
  {
    id: 'turbo', title: 'Ventilador industrial al palo', hint: 'Abajo de la parrilla. ¿Qué puede salir mal?',
    crew: ['nino', 'amargo'], risk: 3,
    beats: [
      {
        id: 'ventilador', duration: 1700, camera: 'wide', props: ['fan'], sound: 'click', caption: 'Tomi trae el ventilador del taller del abuelo.',
        cast: {
          santa: SANTA_STUCK, reno: RENO, amargo: AMARGO_PEEK,
          nino: { state: 'run', x: 26, y: 11, z: 14, travel: 1100, ease: 'out' },
        },
        say: { who: 'nino', text: 'Lo pongo en el 3 y sale solito.' },
      },
      {
        id: 'sabotaje', duration: 1600, camera: 'wide', props: ['fan', 'fan-turbo'], sound: 'click', bang: 'TURBO',
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: RENO,
          amargo: { state: 'sneak', x: 70, y: 5, clip: 0, z: 13, travel: 900, arc: 14 },
          nino: { state: 'point', x: 26, y: 11, z: 14 },
        },
        say: { who: 'amargo', text: 'Ponelo en turbo, campeón.' },
      },
      {
        id: 'soplido', duration: 1500, camera: 'chimney', props: ['fan', 'fan-turbo', 'wind'], sound: 'wind', bang: '¡FUUUUUM!', shake: true,
        cast: {
          santa: { ...SANTA_STRUGGLE, state: 'surprised', y: 54, travel: 900 }, reno: { ...RENO, state: 'brake' },
          amargo: { state: 'laugh', x: 70, y: 5, z: 13 },
          nino: { state: 'scared', x: 22, y: 11, z: 14, travel: 300 },
        },
        say: { who: 'reno', text: '¡Tomi, eso no es para personas!' },
      },
      {
        id: 'despegue', duration: 1300, camera: 'sky', props: ['fan', 'fan-turbo', 'wind'], sound: 'launch', bang: '¡CHAU!', flash: true,
        cast: {
          santa: { state: 'tumble', x: 60, y: 165, clip: 0, chimney: true, z: 30, travel: 1100, ease: 'in', spin: 3 },
          reno: { ...RENO, state: 'jump' },
          amargo: { state: 'point', x: 70, y: 5, z: 13 },
          nino: { state: 'point', x: 22, y: 11, z: 14 },
        },
      },
    ],
    ending: {
      title: 'Expreso a Mar del Plata', badge: 'Final 04 · Despegue no autorizado',
      story: 'Salió disparado por la chimenea y aterrizó en la Bristol. Nadie sabe dónde quedó el trineo, pero ya está vendiendo churros para pagarse el micro de vuelta.',
      quote: { text: '¡Churros calentitos! Con dulce de leche, solo por hoy.', by: 'Papá Noel, vendedor ambulante' },
      stats: { dignidad: 48, danio: 18, espiritu: 64 },
      tableau: {
        id: 'final-turbo', duration: 0, camera: 'wide', mood: 'beach',
        cast: {
          santa: { state: 'celebrate', x: 46, y: 4, z: 12, hold: 'churros' },
        },
      },
    },
  },
  {
    id: 'perreo', title: 'Poné un perreo', hint: 'Si no sale por las buenas, sale por el bajo.',
    crew: ['nina', 'nino', 'reno', 'amargo'], risk: 2,
    beats: [
      {
        id: 'parlante', duration: 1600, camera: 'wide', props: ['speaker'], sound: 'click', caption: 'Juli sube con el parlante de la prima.',
        cast: {
          santa: SANTA_STUCK, reno: RENO, amargo: AMARGO_PEEK,
          nina: { state: 'run', x: 28, y: 10, z: 15, travel: 1100, ease: 'out' },
        },
        say: { who: 'nina', text: 'Si no sale por las buenas, sale por el bajo.' },
      },
      {
        id: 'bajo', duration: 2000, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'chimney-shake'], sound: 'dembow', bang: 'PUN PUN PUN',
        cast: {
          santa: { ...SANTA_STUCK, state: 'dance' }, reno: { ...RENO, hold: undefined, state: 'dance' }, amargo: AMARGO_PEEK,
          nina: { state: 'dance', x: 28, y: 10, z: 15 },
          nino: { state: 'dance', x: 12, y: 11, z: 14, travel: 900, ease: 'out' },
        },
        say: { who: 'santa', text: '¡Pará, nena, que se me afloja la faja!' },
      },
      {
        id: 'tentacion', duration: 1700, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'chimney-shake'], sound: 'dembow', pause: 500,
        cast: {
          santa: { ...SANTA_STUCK, state: 'dance', y: 53, travel: 600 }, reno: { ...RENO, hold: undefined, state: 'dance' },
          amargo: { state: 'dance', x: 13, y: 15, clip: 30, z: 2, travel: 400 },
          nina: { state: 'dance', x: 28, y: 10, z: 15 },
          nino: { state: 'dance', x: 12, y: 11, z: 14 },
        },
        say: { who: 'amargo', text: 'Yo no bailo, eh.' },
      },
      {
        id: 'expulsion', duration: 900, camera: 'wide', mood: 'disco', props: ['speaker', 'disco'], sound: 'pop', bang: '¡PLOP!', flash: true, shake: true,
        cast: {
          santa: { state: 'tumble', x: 50, y: 2, clip: 0, z: 20, travel: 800, ease: 'linear', arc: 30, spin: 1 },
          reno: { ...RENO, hold: undefined, state: 'dance' }, amargo: { state: 'dance', x: 13, y: 15, clip: 30, z: 2 },
          nina: { state: 'celebrate', x: 28, y: 10, z: 15 }, nino: { state: 'celebrate', x: 12, y: 11, z: 14 },
        },
      },
      {
        id: 'pista', duration: 1700, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'confetti'], sound: 'cheer', bang: '¡ESOOOO!',
        cast: {
          santa: { state: 'dance', x: 50, y: 2, z: 20 },
          reno: { state: 'dance', x: 84, y: 5, flip: true, z: 12 },
          amargo: { state: 'dance', x: 13, y: 15, clip: 30, z: 2 },
          nina: { state: 'dance', x: 30, y: 10, z: 15 }, nino: { state: 'dance', x: 12, y: 11, z: 14 },
        },
        say: { who: 'reno', text: 'Bueno… ya que estamos.' },
      },
    ],
    ending: {
      title: 'Perreo hasta el 25', badge: 'Final 05 · Bajo extremo',
      story: 'La chimenea no aguantó el bajo y escupió a Papá Noel en el medio de la pista. Bailaron hasta las seis de la mañana. El Amargo jura que no bailó, pero hay video.',
      quote: { text: 'Yo no bailo. Me muevo por compromiso.', by: 'El Amargo' },
      stats: { dignidad: 40, danio: 30, espiritu: 100 },
      tableau: {
        id: 'final-perreo', duration: 0, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'confetti'],
        cast: {
          santa: { state: 'dance', x: 50, y: 2, z: 20 },
          reno: { state: 'dance', x: 85, y: 5, flip: true, z: 12 },
          amargo: { state: 'dance', x: 68, y: 4, z: 13 },
          nina: { state: 'dance', x: 30, y: 10, z: 15 }, nino: { state: 'dance', x: 12, y: 11, z: 14 },
        },
      },
    },
  },
  {
    id: 'amoladora', title: 'Prestale la amoladora al Amargo', hint: 'Dice que «la tiene re clara».',
    crew: ['amargo'], risk: 5,
    beats: [
      {
        id: 'obra', duration: 1700, camera: 'wide', sound: 'boing', caption: 'Llega el especialista. Sin casco, sin matrícula, sin dudas.',
        cast: {
          santa: SANTA_STUCK, reno: RENO,
          amargo: { state: 'smirk', x: 33, y: 30, clip: 0, z: 8, travel: 800, arc: 16, ease: 'out', hold: 'grinder' },
        },
        say: { who: 'amargo', text: 'La tengo clarísima.' },
      },
      {
        id: 'corte', duration: 2000, camera: 'chimney', props: ['sparks'], sound: 'grind', bang: '¡ÑIIIIIII!', shake: true,
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: { ...RENO, state: 'brake' },
          amargo: { state: 'laugh', x: 33, y: 30, z: 8, hold: 'grinder' },
        },
        say: { who: 'santa', text: '¡Despacito, que me afeitás!' },
      },
      {
        id: 'derrumbe', duration: 1300, camera: 'wide', props: ['chimney-cut'], sound: 'crash', bang: '¡CRAC!', shake: true, flash: true,
        cast: {
          santa: { state: 'tumble', x: 68, y: 4, clip: 0, z: 13, travel: 1000, arc: 18, ease: 'in', hold: 'chimney' },
          reno: { ...RENO, state: 'jump' },
          amargo: { state: 'point', x: 33, y: 30, z: 8, hold: 'grinder' },
        },
        say: { who: 'reno', text: 'Jefe… ¿estás entero?' },
      },
      {
        id: 'faja', duration: 1600, camera: 'action', props: ['chimney-cut'], pause: 400,
        cast: {
          santa: { state: 'walk', x: 64, y: 4, z: 13, travel: 900, hold: 'chimney' },
          reno: { ...RENO, state: 'laugh' },
          amargo: { state: 'laugh', x: 33, y: 30, z: 8, hold: 'grinder' },
        },
        say: { who: 'santa', text: 'Che… me queda divina.' },
      },
    ],
    ending: {
      title: 'Rescate con obra incluida', badge: 'Final 06 · Garantía no incluida',
      story: 'Lo sacaron con chimenea y todo. Papá Noel ahora la usa de faja y dice que le marca la cintura. El Amargo prometió arreglar la parrilla «el finde que viene». Spoiler: no.',
      quote: { text: 'Te la dejo como nueva. En cuotas.', by: 'El Amargo' },
      stats: { dignidad: 25, danio: 96, espiritu: 35 },
      tableau: {
        id: 'final-amoladora', duration: 0, camera: 'wide', props: ['chimney-cut'],
        cast: {
          santa: { state: 'celebrate', x: 66, y: 4, z: 13, hold: 'chimney' },
          amargo: { state: 'point', x: 33, y: 31, z: 8, hold: 'grinder' },
          reno: { ...RENO, state: 'laugh' },
        },
      },
    },
  },
]

export const choices = choiceList
export const choiceById = Object.fromEntries(choiceList.map(choice => [choice.id, choice])) as Record<ChoiceId, Choice>

/** Frase de rejugabilidad según cuántos finales se descubrieron. */
export function progressLine(found: number, total: number) {
  if (found >= total) return 'Viste todos los desastres. Papá Noel te bloqueó de WhatsApp.'
  if (found === total - 1) return 'Te falta uno. Uno solo. No te hagas el boludo.'
  if (found >= 3) return `Vas ${found} de ${total}. Esto ya es un problema personal.`
  return `Hay ${total - found} desastres más esperando.`
}
