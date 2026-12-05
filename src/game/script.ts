import type { ActorCue, Beat, Choice, ChoiceId } from './types'

// Coordenadas del mundo: x de 0 a 100 (izquierda → derecha), y de 0 a 100 desde el piso.
// La chimenea de la parrilla está centrada en x = 52 y su borde superior en y ≈ 62.

const SANTA_STUCK: ActorCue = { state: 'stuck', x: 52, y: 50, clip: 36, z: 5 }
const SANTA_STRUGGLE: ActorCue = { ...SANTA_STUCK, state: 'struggle' }
const RENO_PROTEST: ActorCue = { state: 'idle', x: 86, y: 5, flip: true, hold: 'placard', z: 12 }
const AMARGO_PEEK: ActorCue = { state: 'smirk', x: 13, y: 15, clip: 48, z: 2 }
const AMARGO_HIDDEN: ActorCue = { ...AMARGO_PEEK, state: 'hide', y: 2, clip: 100, travel: 300 }

export const introTableau: Beat = {
  id: 'intro', duration: 0, camera: 'wide',
  cast: { santa: SANTA_STRUGGLE, amargo: AMARGO_PEEK },
}

export const choosingTableau: Beat = {
  id: 'choosing', duration: 0, camera: 'wide',
  cast: { santa: SANTA_STUCK, reno: RENO_PROTEST, amargo: AMARGO_PEEK },
}

export const coldOpen: Beat[] = [
  {
    id: 'calor', duration: 2600, camera: 'chimney',
    caption: '24 de diciembre, 15:47. Hacen 38 grados a la sombra.',
    cast: { santa: SANTA_STRUGGLE, amargo: AMARGO_HIDDEN },
    say: { who: 'santa', text: '¿¡Quién le pone chimenea a una parrilla!?' },
  },
  {
    id: 'paro', duration: 2600, camera: 'wide',
    caption: 'Y para colmo, los renos están de paro.',
    cast: { santa: SANTA_STUCK, reno: { ...RENO_PROTEST, state: 'walk', x: 86, travel: 1500, ease: 'out' }, amargo: AMARGO_HIDDEN },
    say: { who: 'reno', text: 'Sin aguinaldo no hay trineo, jefe.' },
  },
  {
    id: 'bufido', duration: 1300, camera: 'wide', sound: 'snort', bang: '¡FFFF!',
    cast: { santa: { ...SANTA_STUCK, state: 'surprised' }, reno: { ...RENO_PROTEST, state: 'snort' }, amargo: AMARGO_HIDDEN },
  },
  {
    id: 'amargo', duration: 2400, camera: 'wide',
    caption: 'Desde la terraza de al lado, alguien disfruta el momento.',
    cast: { santa: SANTA_STUCK, reno: RENO_PROTEST, amargo: { ...AMARGO_PEEK, travel: 700, ease: 'back' } },
    say: { who: 'amargo', text: 'Je. Esta Navidad viene picante.' },
  },
  {
    id: 'pibes', duration: 2700, camera: 'wide', sound: 'boing',
    caption: 'Los pibes de la casa suben a ver el quilombo.',
    cast: {
      santa: SANTA_STRUGGLE, reno: RENO_PROTEST, amargo: AMARGO_HIDDEN,
      nina: { state: 'point', x: 24, y: 4, z: 14, travel: 1100, ease: 'out' },
      nino: { state: 'laugh', x: 11, y: 6, z: 13, travel: 1300, ease: 'out' },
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
        id: 'entrada', duration: 1700, camera: 'wide', caption: 'Tomi y Juli entran en calor.',
        cast: {
          santa: SANTA_STRUGGLE, reno: RENO_PROTEST, amargo: AMARGO_PEEK,
          nino: { state: 'run', x: 22, y: 5, z: 14, travel: 1200, ease: 'out' },
          nina: { state: 'run', x: 34, y: 4, z: 15, travel: 1000, ease: 'out' },
        },
        say: { who: 'nina', text: '¡Con la de afuera, como en el potrero!' },
      },
      {
        id: 'carga', duration: 1400, camera: 'action', bang: '3… 2…', sound: 'charge',
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: RENO_PROTEST, amargo: AMARGO_PEEK,
          nino: { state: 'windup', x: 20, y: 5, z: 14, travel: 400 },
          nina: { state: 'windup', x: 32, y: 4, z: 15, travel: 400 },
        },
      },
      {
        id: 'patada', duration: 650, camera: 'action', bang: '¡PUM!', sound: 'kick', shake: true, flash: true,
        cast: {
          santa: { ...SANTA_STUCK, state: 'surprised', y: 53, travel: 120 }, reno: { ...RENO_PROTEST, state: 'jump' }, amargo: AMARGO_PEEK,
          nino: { state: 'kick', x: 27, y: 5, z: 14, travel: 140, ease: 'out' },
          nina: { state: 'kick', x: 38, y: 4, z: 15, travel: 140, ease: 'out' },
        },
      },
      {
        id: 'vuelo', duration: 1500, camera: 'wide', bang: '¡GOOOOL!', sound: 'whoosh',
        cast: {
          santa: { state: 'tumble', x: 17, y: 1, clip: 0, z: 30, travel: 1300, ease: 'linear', arc: 42, spin: 2 },
          reno: RENO_PROTEST, amargo: { ...AMARGO_PEEK, state: 'scared' },
          nino: { state: 'point', x: 27, y: 5, z: 14 },
          nina: { state: 'celebrate', x: 40, y: 4, z: 15, travel: 300 },
        },
      },
      {
        id: 'splash', duration: 1500, camera: 'low', bang: '¡SPLASH!', sound: 'splash', shake: true, props: ['pool-splash'],
        cast: {
          santa: { state: 'surprised', x: 17, y: -3, clip: 52, z: 3 },
          reno: RENO_PROTEST, amargo: { ...AMARGO_PEEK, state: 'laugh' },
          nino: { state: 'celebrate', x: 34, y: 5, z: 14, travel: 400 },
          nina: { state: 'celebrate', x: 46, y: 4, z: 15 },
        },
      },
    ],
    ending: {
      title: 'Golazo a la pelopincho', badge: 'Final 01 · Tiro libre',
      story: 'Lo sacaron de un fierrazo y cayó de cabeza en la pelopincho. Papá Noel dijo que fue lo mejor que le pasó en el día, pidió un fernet y se quedó en patas hasta el 26.',
      quote: { text: 'El mejor 24 de mi vida. Y el más húmedo.', by: 'Papá Noel' },
      stats: { dignidad: 30, danio: 15, espiritu: 92 },
      tableau: {
        id: 'final-patada', duration: 0, camera: 'low', mood: 'golden', props: ['pool-float', 'confetti'],
        cast: {
          santa: { state: 'relax', x: 17, y: -3, clip: 52, z: 3 },
          nino: { state: 'celebrate', x: 36, y: 5, z: 14 },
          nina: { state: 'celebrate', x: 50, y: 4, z: 15 },
          reno: { ...RENO_PROTEST, state: 'laugh' as const },
        },
      },
    },
  },
  {
    id: 'aceite', title: 'Dejá que El Amargo «ayude»', hint: 'Trae un bidón de aceite y cara de nada.',
    crew: ['amargo'], risk: 4,
    beats: [
      {
        id: 'aparece', duration: 1700, camera: 'wide', sound: 'boing', caption: 'El vecino verde se ofrece. Mala señal.',
        cast: {
          santa: SANTA_STUCK, reno: RENO_PROTEST,
          amargo: { state: 'sneak', x: 33, y: 30, clip: 0, z: 8, travel: 800, arc: 16, ease: 'out', hold: 'oil' },
        },
        say: { who: 'amargo', text: 'Tranqui, gordo. Yo te ayudo.' },
      },
      {
        id: 'aceite', duration: 1800, camera: 'chimney', props: ['oil'], sound: 'glug', bang: 'GLU GLU GLU',
        cast: {
          santa: { ...SANTA_STUCK, state: 'surprised' }, reno: RENO_PROTEST,
          amargo: { state: 'laugh', x: 33, y: 30, z: 8 },
        },
        say: { who: 'santa', text: '¿Eso es aceite de girasol?' },
      },
      {
        id: 'tobogan', duration: 950, camera: 'chimney', sound: 'slide', bang: '¡FIUUUU!', shake: true,
        cast: {
          santa: { state: 'tumble', x: 52, y: 22, clip: 100, z: 5, travel: 650, ease: 'in' }, reno: { ...RENO_PROTEST, state: 'jump' },
          amargo: { state: 'point', x: 33, y: 30, z: 8, hold: 'oil' },
        },
      },
      {
        id: 'parrilla', duration: 1700, camera: 'action', sound: 'sizzle', bang: '¡CHSSSS!', props: ['smoke-burst', 'grill-fire'], flash: true,
        cast: {
          santa: { state: 'dizzy', x: 52, y: 11, clip: 0, z: 9, travel: 260, ease: 'back', scale: 0.92 },
          reno: RENO_PROTEST,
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
    id: 'paritaria', title: 'Negociá con el reno', hint: 'Primero el aguinaldo, después el rescate.',
    crew: ['reno'], risk: 1,
    beats: [
      {
        id: 'pliego', duration: 2000, camera: 'wide', caption: 'Se abre la mesa de negociación.',
        cast: { santa: SANTA_STUCK, reno: { ...RENO_PROTEST, x: 80, travel: 600 }, amargo: AMARGO_PEEK },
        say: { who: 'reno', text: 'Doble aguinaldo, aire en el trineo y franco el 25.' },
      },
      {
        id: 'firma', duration: 1500, camera: 'chimney', sound: 'stamp', bang: '¡TRATO!', props: ['contract'], flash: true,
        cast: { santa: { ...SANTA_STUCK, state: 'celebrate' }, reno: { ...RENO_PROTEST, x: 80, state: 'jump' }, amargo: AMARGO_PEEK },
        say: { who: 'santa', text: '¡Firmo lo que sea!' },
      },
      {
        id: 'tirar', duration: 1700, camera: 'wide', sound: 'strain', bang: '¡FUERZAAA!', props: ['rope'], shake: true,
        cast: {
          santa: SANTA_STRUGGLE, amargo: { ...AMARGO_PEEK, state: 'laugh' },
          reno: { state: 'pull', x: 84, y: 5, z: 12, travel: 900, ease: 'out' },
        },
      },
      {
        id: 'resbalon', duration: 800, camera: 'wide', sound: 'pop', bang: '¡PLOP!', flash: true,
        cast: {
          santa: { state: 'tumble', x: 56, y: 74, clip: 0, z: 30, travel: 380, ease: 'out' },
          reno: { state: 'slip', x: 92, y: 5, flip: true, z: 12, travel: 300 },
          amargo: { ...AMARGO_PEEK, state: 'scared' },
        },
      },
      {
        id: 'aterrizaje', duration: 1400, camera: 'wide', sound: 'crash', bang: '¡PAF!', shake: true,
        cast: {
          santa: { state: 'dizzy', x: 70, y: 4, clip: 0, z: 13, travel: 900, ease: 'in', arc: 12, spin: 1 },
          reno: { state: 'exhausted', x: 90, y: 5, flip: true, z: 12 },
          amargo: AMARGO_PEEK,
        },
      },
    ],
    ending: {
      title: 'Paritaria histórica', badge: 'Final 03 · Convenio colectivo',
      story: 'Ramón tiró con todo, se resbaló con su propio sudor y Papá Noel salió como corcho de sidra. Firmaron doble aguinaldo, aire en el trineo y franco el 25. Ramón pidió licencia por estrés y se la dieron.',
      quote: { text: 'La lucha es una sola. El trineo, también.', by: 'Ramón, delegado de los renos' },
      stats: { dignidad: 62, danio: 5, espiritu: 74 },
      tableau: {
        id: 'final-paritaria', duration: 0, camera: 'wide', mood: 'golden', props: ['banner', 'confetti'],
        cast: {
          santa: { state: 'celebrate', x: 64, y: 4, z: 13, hold: 'contract' },
          reno: { state: 'exhausted', x: 88, y: 5, flip: true, z: 12 },
          amargo: { ...AMARGO_PEEK, state: 'scared' as const },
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
          santa: SANTA_STUCK, reno: RENO_PROTEST, amargo: AMARGO_PEEK,
          nino: { state: 'run', x: 26, y: 5, z: 14, travel: 1100, ease: 'out' },
        },
        say: { who: 'nino', text: 'Lo pongo en el 3 y sale solito.' },
      },
      {
        id: 'sabotaje', duration: 1600, camera: 'wide', props: ['fan', 'fan-turbo'], sound: 'click', bang: 'TURBO',
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: RENO_PROTEST,
          amargo: { state: 'sneak', x: 70, y: 5, clip: 0, z: 13, travel: 900, arc: 14 },
          nino: { state: 'point', x: 26, y: 5, z: 14 },
        },
        say: { who: 'amargo', text: 'Mejor en turbo, ¿no?' },
      },
      {
        id: 'soplido', duration: 1500, camera: 'chimney', props: ['fan', 'fan-turbo', 'wind'], sound: 'wind', bang: '¡FUUUUUM!', shake: true,
        cast: {
          santa: { ...SANTA_STRUGGLE, state: 'surprised', y: 54, travel: 900 }, reno: { ...RENO_PROTEST, state: 'brake' },
          amargo: { state: 'laugh', x: 70, y: 5, z: 13 },
          nino: { state: 'scared', x: 22, y: 5, z: 14, travel: 300 },
        },
      },
      {
        id: 'despegue', duration: 1300, camera: 'sky', props: ['fan', 'fan-turbo', 'wind'], sound: 'launch', bang: '¡CHAU!', flash: true,
        cast: {
          santa: { state: 'tumble', x: 60, y: 165, clip: 0, z: 30, travel: 1100, ease: 'in', spin: 3 },
          reno: { ...RENO_PROTEST, state: 'jump' },
          amargo: { state: 'point', x: 70, y: 5, z: 13 },
          nino: { state: 'point', x: 22, y: 5, z: 14 },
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
          santa: SANTA_STUCK, reno: RENO_PROTEST, amargo: AMARGO_PEEK,
          nina: { state: 'run', x: 28, y: 4, z: 15, travel: 1100, ease: 'out' },
        },
        say: { who: 'nina', text: 'Si no sale por las buenas, sale por el bajo.' },
      },
      {
        id: 'bajo', duration: 2000, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'chimney-shake'], sound: 'dembow', bang: 'PUN PUN PUN',
        cast: {
          santa: { ...SANTA_STUCK, state: 'dance' }, reno: { ...RENO_PROTEST, hold: undefined, state: 'dance' }, amargo: AMARGO_PEEK,
          nina: { state: 'dance', x: 28, y: 4, z: 15 },
          nino: { state: 'dance', x: 12, y: 6, z: 14, travel: 900, ease: 'out' },
        },
      },
      {
        id: 'tentacion', duration: 1700, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'chimney-shake'], sound: 'dembow',
        cast: {
          santa: { ...SANTA_STUCK, state: 'dance', y: 53, travel: 600 }, reno: { ...RENO_PROTEST, hold: undefined, state: 'dance' },
          amargo: { state: 'dance', x: 13, y: 15, clip: 30, z: 2, travel: 400 },
          nina: { state: 'dance', x: 28, y: 4, z: 15 },
          nino: { state: 'dance', x: 12, y: 6, z: 14 },
        },
        say: { who: 'amargo', text: 'Yo no bailo, eh.' },
      },
      {
        id: 'expulsion', duration: 900, camera: 'wide', mood: 'disco', props: ['speaker', 'disco'], sound: 'pop', bang: '¡PLOP!', flash: true, shake: true,
        cast: {
          santa: { state: 'tumble', x: 50, y: 2, clip: 0, z: 20, travel: 800, ease: 'linear', arc: 30, spin: 1 },
          reno: { ...RENO_PROTEST, hold: undefined, state: 'dance' }, amargo: { state: 'dance', x: 13, y: 15, clip: 30, z: 2 },
          nina: { state: 'celebrate', x: 28, y: 4, z: 15 }, nino: { state: 'celebrate', x: 12, y: 6, z: 14 },
        },
      },
      {
        id: 'pista', duration: 1700, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'confetti'], sound: 'cheer', bang: '¡ESOOOO!',
        cast: {
          santa: { state: 'dance', x: 50, y: 2, z: 20 },
          reno: { state: 'dance', x: 84, y: 5, flip: true, z: 12 },
          amargo: { state: 'dance', x: 13, y: 15, clip: 30, z: 2 },
          nina: { state: 'dance', x: 30, y: 4, z: 15 }, nino: { state: 'dance', x: 12, y: 6, z: 14 },
        },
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
          nina: { state: 'dance', x: 30, y: 4, z: 15 }, nino: { state: 'dance', x: 12, y: 6, z: 14 },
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
          santa: SANTA_STUCK, reno: RENO_PROTEST,
          amargo: { state: 'smirk', x: 33, y: 30, clip: 0, z: 8, travel: 800, arc: 16, ease: 'out', hold: 'grinder' },
        },
        say: { who: 'amargo', text: 'Yo la tengo clarísima.' },
      },
      {
        id: 'corte', duration: 2000, camera: 'chimney', props: ['sparks'], sound: 'grind', bang: '¡ÑIIIIIII!', shake: true,
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: { ...RENO_PROTEST, state: 'brake' },
          amargo: { state: 'laugh', x: 33, y: 30, z: 8, hold: 'grinder' },
        },
        say: { who: 'santa', text: '¡Más despacio, que me afeitás!' },
      },
      {
        id: 'derrumbe', duration: 1300, camera: 'wide', props: ['chimney-cut'], sound: 'crash', bang: '¡CRAC!', shake: true, flash: true,
        cast: {
          santa: { state: 'tumble', x: 68, y: 4, clip: 0, z: 13, travel: 1000, arc: 18, ease: 'in', hold: 'chimney' },
          reno: { ...RENO_PROTEST, state: 'jump' },
          amargo: { state: 'point', x: 33, y: 30, z: 8, hold: 'grinder' },
        },
      },
      {
        id: 'faja', duration: 1600, camera: 'action', props: ['chimney-cut'],
        cast: {
          santa: { state: 'walk', x: 64, y: 4, z: 13, travel: 900, hold: 'chimney' },
          reno: { ...RENO_PROTEST, state: 'laugh' },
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
          amargo: { state: 'point', x: 33, y: 30, z: 8, hold: 'grinder' },
          reno: { ...RENO_PROTEST, state: 'laugh' as const },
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
