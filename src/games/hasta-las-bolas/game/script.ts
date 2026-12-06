import type { ActorCue, Beat, Choice, ChoiceId } from './types'

// Coordenadas del mundo: x de 0 a 100 (izquierda → derecha), y de 0 a 100 desde el piso.
// La chimenea de la parrilla está centrada en x = 52 y su boca a y ≈ 62.
// La parrilla ocupa x 31–72 (boca con brasas x 36–68, hasta y ≈ 26): nadie termina parado delante del fuego.
// La pileta ocupa x 3–33 y llega hasta y ≈ 9,6: quien está a la izquierda se para detrás, en y ≥ 10.
// A la derecha de la parrilla (x 74–100) hay lugar para dos personajes, uno delante y otro un poco atrás.
//
// Voces (cada uno reacciona distinto):
//   Papá Noel — desesperado y agotado; afloja recién cuando sale.
//   Ramón     — el único reno que vino: aliado, cansado y preocupado, pero siempre ayuda.
//   El Amargo — el vecino que hace las maldades: sobrador, frases cortas, cero culpa.
//   Juli      — pícara y con iniciativa.   Tomi — entusiasta, no mide las consecuencias.
//
// Ritmo (useDirector): cada momento hace su acción (`duration`, o el viaje más largo de los personajes) y,
// si tiene texto, queda quieto hasta que el jugador toca "Siguiente". Sin texto avanza solo tras `pause`.

// Papá Noel en la boca de la chimenea: entre la parrilla (z 6) y el aro delantero (z 8), con la máscara de la boca.
const SANTA_STUCK: ActorCue = { state: 'stuck', x: 52, y: 50, chimney: true, z: 7 }
const SANTA_STRUGGLE: ActorCue = { ...SANTA_STUCK, state: 'struggle' }
// Adentro de la pelopincho: entre el agua de atrás (z 2) y la de adelante (z 4); asoman la cabeza y los hombros.
const SANTA_POOL: ActorCue = { state: 'surprised', x: 17, y: -12, clip: 52, z: 6, shadow: false }
// Ramón no está de paro: es el único que vino. Trae el cartel que le mandaron los otros renos.
const RENO: ActorCue = { state: 'idle', x: 88, y: 6, flip: true, hold: 'placard', z: 12 }
const AMARGO_PEEK: ActorCue = { state: 'smirk', x: 13, y: 15, clip: 48, z: 2 }
const AMARGO_HIDDEN: ActorCue = { ...AMARGO_PEEK, state: 'hide', y: 2, clip: 100, travel: 300 }
// Los pibes miran desde atrás de la pileta: delante de la pared del fondo (z 3), detrás de la parrilla (z 6).
const JULI: ActorCue = { state: 'idle', x: 27, y: 10, z: 5 }
const TOMI: ActorCue = { state: 'idle', x: 7, y: 11, z: 5 }
// Lado derecho de la parrilla: Papá Noel adelante, Ramón un poco más atrás mirándolo.
const RIGHT_FRONT = { x: 79, y: 3, z: 13 }
const RIGHT_BACK = { x: 91, y: 8, z: 12, flip: true }

export const introTableau: Beat = {
  id: 'intro', duration: 0, camera: 'wide',
  cast: { santa: SANTA_STRUGGLE, amargo: AMARGO_PEEK },
}

export const choosingTableau: Beat = {
  id: 'choosing', duration: 0, camera: 'wide',
  cast: { santa: SANTA_STUCK, reno: RENO, amargo: AMARGO_PEEK, nina: JULI, nino: TOMI },
}

/** Historia breve (cada partida nueva, después de START): tres momentos y el salto entre ellos. */
export const story: Beat[] = [
  {
    id: 'h-calor', duration: 1500, camera: 'wide',
    caption: '24 de diciembre. 38 grados. Y los renos están de paro.',
    cast: {
      santa: { state: 'idle', ...RIGHT_FRONT, hold: 'sack' },
      reno: { ...RENO, ...RIGHT_BACK, state: 'exhausted', travel: 1400, ease: 'out' },
      amargo: AMARGO_HIDDEN,
    },
  },
  {
    // Sin texto: avanza solo. Se tira confiado… a la chimenea equivocada.
    id: 'h-salto', duration: 750, camera: 'wide', bang: '¡JO, JO, JO!', sound: 'boing',
    cast: {
      santa: { state: 'celebrate', x: 52, y: 74, z: 7, travel: 750, arc: 8, ease: 'out', shadow: false },
      reno: { ...RENO, ...RIGHT_BACK, state: 'surprised' },
      amargo: AMARGO_HIDDEN,
    },
  },
  {
    id: 'h-encaje', duration: 1100, camera: 'chimney', bang: '¡CLONC!', sound: 'crash', shake: true, pause: 300,
    caption: 'Se quiso meter por la chimenea… de la parrilla.',
    cast: {
      // Cae desde arriba con la máscara puesta: la mitad de abajo se mete en el caño y ahí se traba.
      santa: { ...SANTA_STRUGGLE, travel: 300, ease: 'in' },
      reno: { ...RENO, ...RIGHT_BACK, state: 'scared' },
      amargo: AMARGO_HIDDEN,
    },
    say: { who: 'santa', text: '¡Ramón! ¡Hacé algo, que me estoy cocinando!' },
  },
  {
    id: 'h-pibes', duration: 1300, camera: 'wide', sound: 'boing',
    caption: 'Los pibes de la casa suben a ver el quilombo.',
    cast: {
      santa: SANTA_STRUGGLE, reno: { ...RENO, state: 'exhausted' }, amargo: { ...AMARGO_PEEK, travel: 700, ease: 'back' },
      nina: { ...JULI, state: 'point', travel: 1100, ease: 'out' },
      nino: { ...TOMI, state: 'laugh', travel: 1300, ease: 'out' },
    },
    say: { who: 'nina', text: '¿Y ahora cómo carajo sacamos al gordo?' },
  },
]

const choiceList: Choice[] = [
  {
    id: 'patada', title: 'Que los pibes lo saquen a patadas', hint: 'Pelota parada, chimenea y una idea bastante mala.',
    crew: ['nino', 'nina'], risk: 2,
    beats: [
      {
        id: 'entrada', duration: 1300, camera: 'wide', caption: 'Juli y Tomi se ofrecen. Nadie se lo pidió.',
        cast: {
          santa: SANTA_STRUGGLE, reno: RENO, amargo: AMARGO_PEEK,
          nino: { state: 'run', x: 22, y: 11, z: 14, travel: 1100, ease: 'out' },
          nina: { state: 'run', x: 34, y: 10, z: 15, travel: 900, ease: 'out' },
        },
        say: { who: 'nina', text: 'Corréte, Ramón. Esto es tiro libre.' },
      },
      {
        id: 'carga', duration: 900, camera: 'action', bang: '3… 2…', sound: 'charge',
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: { ...RENO, state: 'scared' }, amargo: AMARGO_PEEK,
          nino: { state: 'windup', x: 20, y: 11, z: 14, travel: 400 },
          nina: { state: 'windup', x: 32, y: 10, z: 15, travel: 400 },
        },
        say: { who: 'nino', text: 'Le pego con la de afuera, como en el potrero.' },
      },
      {
        id: 'ruego', duration: 900, camera: 'chimney',
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: { ...RENO, state: 'scared' }, amargo: AMARGO_PEEK,
          nino: { state: 'windup', x: 20, y: 11, z: 14 },
          nina: { state: 'windup', x: 32, y: 10, z: 15 },
        },
        say: { who: 'santa', text: '¡La cabeza no, pibe! ¡Que no soy una pelota!' },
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
        id: 'vuelo', duration: 1400, camera: 'wide', bang: '¡GOOOOL!', sound: 'whoosh',
        cast: {
          santa: { state: 'tumble', x: 17, y: 2, z: 30, travel: 1300, ease: 'linear', arc: 42, spin: 2, shadow: false },
          reno: { ...RENO, state: 'scared' }, amargo: { ...AMARGO_PEEK, state: 'laugh' },
          nino: { state: 'point', x: 24, y: 11, z: 14 },
          nina: { state: 'celebrate', x: 38, y: 10, z: 15, travel: 300 },
        },
        say: { who: 'reno', text: 'Ay, no. Ay, no, no, no.' },
      },
      {
        // El agua lo tapa en el impacto: queda abajo un momento (silencio) antes de salir.
        id: 'splash', duration: 900, camera: 'low', bang: '¡SPLASH!', sound: 'splash', shake: true, props: ['pool-geyser', 'pool-splash'], pause: 700,
        cast: {
          santa: { ...SANTA_POOL, state: 'tumble', y: -40, clip: 100, travel: 220, ease: 'in' },
          reno: { ...RENO, state: 'scared' }, amargo: { ...AMARGO_PEEK, state: 'laugh' },
          nino: { ...TOMI, state: 'celebrate', travel: 600 },
          nina: { state: 'celebrate', x: 92, y: 8, z: 12, travel: 900, ease: 'out' },
        },
      },
      {
        id: 'asoma', duration: 900, camera: 'low', props: ['pool-water'],
        cast: {
          santa: { ...SANTA_POOL, travel: 800, ease: 'back' },
          reno: { ...RENO, x: 76, y: 4, z: 13, state: 'scared', travel: 700, ease: 'out' }, amargo: AMARGO_PEEK,
          nino: { ...TOMI, state: 'celebrate' }, nina: { state: 'celebrate', x: 92, y: 8, z: 12 },
        },
        say: { who: 'reno', text: '¿Jefe? ¿Respira?' },
      },
      {
        id: 'hielo', duration: 900, camera: 'low', props: ['pool-water', 'pool-float'], pause: 300,
        cast: {
          santa: { ...SANTA_POOL, state: 'relax' },
          reno: { ...RENO, x: 76, y: 4, z: 13, state: 'exhausted' }, amargo: AMARGO_PEEK,
          nino: { ...TOMI, state: 'celebrate' }, nina: { state: 'celebrate', x: 92, y: 8, z: 12 },
        },
        say: { who: 'santa', text: 'Traigan hielo. Y no es para el golpe.' },
      },
    ],
    ending: {
      title: 'La metieron en la pelopincho', badge: 'Final 01 · Tiro libre',
      story: 'Los chicos gritaron gol. Papá Noel pidió un fernet sin salir del agua y avisó que de ahí no lo mueve nadie hasta el 26. Ramón sugirió que la próxima prueben con una escalera.',
      quote: { text: 'El mejor 24 de mi vida. Y el más mojado.', by: 'Papá Noel' },
      stats: { dignidad: 30, danio: 15, espiritu: 92 },
      tableau: {
        id: 'final-patada', duration: 0, camera: 'low', mood: 'golden', props: ['pool-water', 'pool-float', 'confetti'],
        cast: {
          santa: { ...SANTA_POOL, state: 'relax' },
          nino: { ...TOMI, state: 'celebrate' },
          nina: { state: 'celebrate', x: 92, y: 8, z: 12 },
          reno: { ...RENO, x: 76, y: 4, z: 13, hold: undefined, state: 'idle' },
        },
      },
    },
  },
  {
    id: 'aceite', title: 'Dejá que El Amargo «ayude»', hint: 'Trae un bidón de aceite y cara de nada.',
    crew: ['amargo'], risk: 4,
    beats: [
      {
        id: 'aparece', duration: 1100, camera: 'wide', sound: 'boing', caption: 'El vecino verde se ofrece a ayudar. Mala señal.',
        cast: {
          santa: SANTA_STUCK, reno: RENO, nina: JULI, nino: TOMI,
          amargo: { state: 'sneak', x: 33, y: 30, clip: 0, z: 8, travel: 800, arc: 16, ease: 'out', hold: 'oil' },
        },
        say: { who: 'amargo', text: 'Quedate quieto, gordo, que tengo una idea.' },
      },
      {
        id: 'aceite', duration: 1500, camera: 'chimney', props: ['oil'], sound: 'glug', bang: 'GLU GLU GLU',
        cast: {
          santa: { ...SANTA_STUCK, state: 'surprised' }, reno: { ...RENO, state: 'surprised' }, nina: JULI, nino: TOMI,
          amargo: { state: 'laugh', x: 33, y: 30, z: 8 },
        },
        say: { who: 'santa', text: 'Eso no será aceite de cocina, ¿no?' },
      },
      {
        id: 'mezcla', duration: 900, camera: 'chimney', props: ['oil'], pause: 400,
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: { ...RENO, state: 'scared' }, nina: JULI, nino: TOMI,
          amargo: { state: 'smirk', x: 33, y: 30, z: 8 },
        },
        say: { who: 'amargo', text: 'Mezcla. Rinde más.' },
      },
      {
        id: 'tobogan', duration: 950, camera: 'chimney', sound: 'slide', bang: '¡FIUUUU!', shake: true,
        cast: {
          santa: { state: 'tumble', x: 52, y: 22, chimney: true, z: 7, travel: 650, ease: 'in' }, reno: { ...RENO, state: 'jump' },
          amargo: { state: 'point', x: 33, y: 30, z: 8, hold: 'oil' }, nina: { ...JULI, state: 'scared' }, nino: { ...TOMI, state: 'scared' },
        },
        say: { who: 'reno', text: '¡Jefe, agarrate de algo!' },
      },
      {
        // Cae sobre la parrilla (el humo lo tapa) y salta enseguida al piso, tiznado.
        id: 'parrilla', duration: 1000, camera: 'action', sound: 'sizzle', bang: '¡CHSSSS!', props: ['smoke-burst', 'grill-fire'], flash: true, pause: 300,
        cast: {
          santa: { state: 'scared', x: 52, y: 11, z: 9, travel: 260, ease: 'back', scale: 0.92, soot: true, shadow: false },
          reno: { ...RENO, state: 'scared' }, nina: { ...JULI, state: 'scared' }, nino: { ...TOMI, state: 'scared' },
          amargo: { state: 'laugh', x: 33, y: 30, z: 8, hold: 'oil' },
        },
        say: { who: 'amargo', text: 'Ah, mirá. Servía.' },
      },
      {
        id: 'salta', duration: 900, camera: 'wide', sound: 'boing', props: ['grill-fire'],
        cast: {
          santa: { state: 'run', ...RIGHT_FRONT, scale: 0.92, travel: 700, arc: 14, ease: 'out', soot: true },
          reno: { ...RENO, ...RIGHT_BACK, hold: undefined, state: 'run', travel: 500 },
          amargo: { state: 'sneak', x: 33, y: 30, z: 8, hold: 'loot' },
          nina: { ...JULI, state: 'point' }, nino: { ...TOMI, state: 'scared' },
        },
        say: { who: 'santa', text: '¡Ramón, apagame! ¡Y agarrá mi bolsa!' },
      },
      {
        id: 'fuga', duration: 1100, camera: 'wide', props: ['grill-fire'], sound: 'whoosh', pause: 300,
        caption: 'Mientras todos miran el humo, alguien se va con la bolsa. Y con dos chorizos.',
        cast: {
          santa: { state: 'dizzy', ...RIGHT_FRONT, scale: 0.92, soot: true },
          reno: { ...RENO, ...RIGHT_BACK, hold: undefined, state: 'surprised' },
          amargo: { state: 'run', x: 17, y: 29, z: 2, flip: true, hold: 'loot', travel: 1000, arc: 12, ease: 'out' },
          nina: { ...JULI, state: 'point' }, nino: { ...TOMI, state: 'surprised' },
        },
      },
    ],
    ending: {
      title: 'Salió por abajo', badge: 'Final 02 · Vuelta y vuelta',
      story: 'Bajó por el caño como por un tobogán enjabonado y aterrizó arriba del asado. Salvó la provoleta de milagro. Mientras todos miraban el humo, El Amargo se llevó la bolsa de regalos y dos chorizos.',
      quote: { text: 'A punto. Jugoso por dentro.', by: 'El Amargo' },
      stats: { dignidad: 8, danio: 45, espiritu: 22 },
      tableau: {
        id: 'final-aceite', duration: 0, camera: 'wide', mood: 'smoky', props: ['grill-fire'],
        cast: {
          santa: { state: 'dizzy', ...RIGHT_FRONT, scale: 0.92, soot: true },
          reno: { ...RENO, ...RIGHT_BACK, hold: undefined, state: 'surprised' },
          amargo: { state: 'run', x: 15, y: 29, z: 2, flip: true, hold: 'loot' },
          nina: { ...JULI, state: 'point' }, nino: { ...TOMI, state: 'surprised' },
        },
      },
    },
  },
  {
    id: 'paritaria', title: 'Arreglar con Ramón', hint: 'Él ayuda igual. Pero el gremio de renos quiere hablar.',
    crew: ['reno'], risk: 1,
    beats: [
      {
        id: 'pliego', duration: 1400, camera: 'wide', caption: 'Ramón tiene al gremio en el teléfono y la soga en la otra pata.',
        cast: { santa: SANTA_STUCK, reno: { ...RENO, x: 82, hold: 'phone', travel: 600 }, amargo: AMARGO_PEEK, nina: JULI, nino: TOMI },
        say: { who: 'reno', text: 'Te saco, jefe. Pero los muchachos quieren hablar del 25.' },
      },
      {
        id: 'trato', duration: 1100, camera: 'chimney', sound: 'stamp',
        cast: { santa: { ...SANTA_STUCK, state: 'scared' }, reno: { ...RENO, x: 82, hold: 'phone' }, amargo: AMARGO_PEEK, nina: JULI, nino: TOMI },
        say: { who: 'santa', text: '¡Franco, aguinaldo, lo que quieran! ¡Primero tirá, Ramón!' },
      },
      {
        id: 'tirar', duration: 1400, camera: 'wide', sound: 'strain', bang: '¡FUERZAAA!', props: ['rope'], shake: true,
        cast: {
          santa: SANTA_STRUGGLE, amargo: { ...AMARGO_PEEK, state: 'laugh' }, nina: { ...JULI, state: 'point' }, nino: TOMI,
          reno: { state: 'pull', x: 84, y: 5, z: 12, travel: 900, ease: 'out' },
        },
        say: { who: 'reno', text: 'Ahí va… ¡Ay, la cintura!' },
      },
      {
        // Tensión: la soga tira, Papá Noel se estira un poco… y no sale. Silencio antes del corcho.
        id: 'tension', duration: 900, camera: 'chimney', sound: 'strain', bang: '¡ÑÑÑÑ…!', props: ['rope'], pause: 500,
        cast: {
          santa: { ...SANTA_STRUGGLE, y: 52, travel: 700, ease: 'out' }, amargo: AMARGO_PEEK, nina: JULI, nino: TOMI,
          reno: { state: 'pull', x: 85, y: 5, z: 12, travel: 700 },
        },
      },
      {
        id: 'resbalon', duration: 800, camera: 'wide', sound: 'pop', bang: '¡PLOP!', flash: true,
        cast: {
          santa: { state: 'tumble', x: 60, y: 76, chimney: true, z: 30, travel: 380, ease: 'out' },
          reno: { state: 'slip', x: 92, y: 5, flip: true, z: 12, travel: 300 },
          amargo: { ...AMARGO_PEEK, state: 'scared' }, nina: { ...JULI, state: 'surprised' }, nino: { ...TOMI, state: 'surprised' },
        },
      },
      {
        // Cae parado (con sombra en el piso) y Ramón queda sentado, sin aire.
        id: 'aterrizaje', duration: 1000, camera: 'wide', sound: 'crash', bang: '¡PAF!', shake: true, pause: 400,
        cast: {
          santa: { state: 'dizzy', ...RIGHT_FRONT, x: 77, travel: 900, ease: 'in', arc: 12, spin: 1 },
          reno: { state: 'exhausted', ...RIGHT_BACK, z: 12 },
          amargo: AMARGO_PEEK, nina: JULI, nino: TOMI,
        },
        say: { who: 'reno', text: 'Lo del aguinaldo también, jefe.' },
      },
      {
        id: 'firma', duration: 900, camera: 'wide', sound: 'stamp', props: ['banner'],
        cast: {
          santa: { state: 'idle', ...RIGHT_FRONT, x: 77, hold: 'contract' },
          reno: { state: 'exhausted', ...RIGHT_BACK, z: 12 },
          amargo: AMARGO_PEEK, nina: { ...JULI, state: 'celebrate' }, nino: { ...TOMI, state: 'celebrate' },
        },
        say: { who: 'santa', text: 'Gracias, Ramón. Pasame una birome.' },
      },
    ],
    ending: {
      title: 'Paritaria en la terraza', badge: 'Final 03 · Convenio colectivo',
      story: 'Ramón cerró el acuerdo por teléfono, tiró de la soga con todo y Papá Noel salió como corcho de sidra. Doble aguinaldo, aire en el trineo y franco el 25. Ramón se quedó sentado diez minutos mirando la nada.',
      quote: { text: 'Yo solo quería ayudar. Ahora me duele hasta el apellido.', by: 'Ramón, delegado a la fuerza' },
      stats: { dignidad: 62, danio: 5, espiritu: 74 },
      tableau: {
        id: 'final-paritaria', duration: 0, camera: 'wide', mood: 'golden', props: ['banner', 'confetti'],
        cast: {
          santa: { state: 'idle', ...RIGHT_FRONT, x: 77, hold: 'contract' },
          reno: { state: 'exhausted', ...RIGHT_BACK, z: 12 },
          amargo: { ...AMARGO_PEEK, state: 'scared' },
          nina: { ...JULI, state: 'celebrate' }, nino: { ...TOMI, state: 'celebrate' },
        },
      },
    },
  },
  {
    id: 'turbo', title: 'Ventilador industrial al palo', hint: 'Abajo de la parrilla. ¿Qué puede salir mal?',
    crew: ['nino', 'amargo'], risk: 3,
    beats: [
      {
        id: 'ventilador', duration: 1300, camera: 'wide', props: ['fan'], sound: 'click', caption: 'Tomi trae el ventilador del taller del abuelo.',
        cast: {
          santa: SANTA_STUCK, reno: RENO, amargo: AMARGO_PEEK, nina: JULI,
          nino: { state: 'run', x: 26, y: 11, z: 14, travel: 1100, ease: 'out' },
        },
        say: { who: 'nino', text: 'En el 3 lo levanta solito.' },
      },
      {
        id: 'freno', duration: 900, camera: 'wide', props: ['fan'],
        cast: {
          santa: SANTA_STUCK, reno: { ...RENO, state: 'surprised' }, amargo: AMARGO_PEEK, nina: JULI,
          nino: { state: 'point', x: 26, y: 11, z: 14 },
        },
        say: { who: 'reno', text: 'En el 3, sí. Más no, Tomi.' },
      },
      {
        id: 'sabotaje', duration: 1300, camera: 'wide', props: ['fan', 'fan-turbo'], sound: 'click', bang: 'TURBO',
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: { ...RENO, state: 'scared' }, nina: { ...JULI, state: 'surprised' },
          amargo: { state: 'sneak', x: 70, y: 4, z: 13, travel: 900, arc: 14 },
          nino: { state: 'point', x: 26, y: 11, z: 14 },
        },
        say: { who: 'amargo', text: 'Uh. Se me fue la mano.' },
      },
      {
        id: 'soplido', duration: 1200, camera: 'chimney', props: ['fan', 'fan-turbo', 'wind'], sound: 'wind', bang: '¡FUUUUUM!', shake: true,
        cast: {
          santa: { ...SANTA_STRUGGLE, state: 'surprised', y: 54, travel: 900 }, reno: { ...RENO, state: 'brake' },
          amargo: { state: 'laugh', x: 70, y: 4, z: 13 }, nina: { ...JULI, state: 'scared' },
          nino: { state: 'scared', x: 22, y: 11, z: 14, travel: 300 },
        },
        say: { who: 'santa', text: '¡BAJEN ESO! ¡BAJEN ESOOO!' },
      },
      {
        id: 'despegue', duration: 1200, camera: 'sky', props: ['fan', 'fan-turbo', 'wind'], sound: 'launch', bang: '¡CHAU!', flash: true, pause: 600,
        cast: {
          santa: { state: 'tumble', x: 60, y: 165, chimney: true, z: 30, travel: 1100, ease: 'in', spin: 3 },
          reno: { ...RENO, state: 'jump' }, amargo: { state: 'point', x: 70, y: 4, z: 13 },
          nino: { state: 'point', x: 22, y: 11, z: 14 }, nina: { ...JULI, state: 'surprised' },
        },
      },
      {
        // Corte a Mar del Plata: cae del cielo a la arena. Primero el golpe, después la pausa, recién después los churros.
        id: 'bristol', duration: 1100, camera: 'wide', mood: 'beach', sound: 'crash', bang: '¡PAF!', shake: true, pause: 400,
        cast: { santa: { state: 'tumble', x: 46, y: 4, z: 12, travel: 900, ease: 'in', from: [70, 130] } },
      },
      {
        id: 'arena', duration: 900, camera: 'wide', mood: 'beach',
        caption: 'Mar del Plata. Sin trineo, sin mapa y con arena hasta en la barba.',
        cast: { santa: { state: 'dizzy', x: 46, y: 4, z: 12 } },
        say: { who: 'santa', text: 'Bueno. Ya que estoy…' },
      },
    ],
    ending: {
      title: 'Próxima parada: la Bristol', badge: 'Final 04 · Despegue no autorizado',
      story: 'Salió disparado por la chimenea y aterrizó en la Bristol, con arena hasta en la barba. Nadie sabe dónde quedó el trineo, pero ya vende churros para pagarse el micro de vuelta.',
      quote: { text: '¡Churros calentitos! Con dulce de leche, solo por hoy.', by: 'Papá Noel, vendedor ambulante' },
      stats: { dignidad: 48, danio: 18, espiritu: 64 },
      tableau: {
        id: 'final-turbo', duration: 0, camera: 'wide', mood: 'beach',
        cast: { santa: { state: 'celebrate', x: 46, y: 4, z: 12, hold: 'churros' } },
      },
    },
  },
  {
    id: 'perreo', title: 'Poné un perreo', hint: 'Si no sale por las buenas, sale por el bajo.',
    crew: ['nina', 'nino', 'reno', 'amargo'], risk: 2,
    beats: [
      {
        id: 'parlante', duration: 1200, camera: 'wide', props: ['speaker'], sound: 'click', caption: 'Juli sube con el parlante de la prima.',
        cast: {
          santa: SANTA_STUCK, reno: RENO, amargo: AMARGO_PEEK, nino: TOMI,
          nina: { state: 'run', x: 28, y: 10, z: 15, travel: 1000, ease: 'out' },
        },
        say: { who: 'nina', text: 'Poné ese tema, que el gordo ya se mueve.' },
      },
      {
        id: 'bajo', duration: 1600, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'chimney-shake'], sound: 'dembow', bang: 'PUN PUN PUN',
        cast: {
          santa: SANTA_STRUGGLE, reno: { ...RENO, state: 'surprised' }, amargo: AMARGO_PEEK,
          nina: { state: 'dance', x: 28, y: 10, z: 15 },
          nino: { ...TOMI, state: 'dance', travel: 600 },
        },
        say: { who: 'santa', text: '¡No me muevo! ¡Estoy tratando de salir!' },
      },
      {
        id: 'niega', duration: 1100, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'chimney-shake'], sound: 'dembow',
        cast: {
          santa: { ...SANTA_STRUGGLE, y: 52, travel: 600 }, reno: { ...RENO, state: 'surprised' },
          amargo: { ...AMARGO_PEEK, state: 'smirk', clip: 30, travel: 400 },
          nina: { state: 'dance', x: 28, y: 10, z: 15 }, nino: { ...TOMI, state: 'dance' },
        },
        say: { who: 'amargo', text: 'Yo no bailo, eh.' },
      },
      {
        id: 'pie', duration: 1100, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'chimney-shake'], sound: 'dembow', pause: 300,
        cast: {
          santa: { ...SANTA_STRUGGLE, y: 54, travel: 600 }, reno: { ...RENO, state: 'surprised' },
          amargo: { ...AMARGO_PEEK, state: 'dance', clip: 30 },
          nina: { state: 'dance', x: 28, y: 10, z: 15 }, nino: { ...TOMI, state: 'point' },
        },
        say: { who: 'nino', text: 'Tenés el pie al ritmo hace veinte minutos.' },
      },
      {
        // La chimenea no aguanta el bajo y lo escupe: cae parado al costado de la parrilla.
        id: 'expulsion', duration: 900, camera: 'wide', mood: 'disco', props: ['speaker', 'disco'], sound: 'pop', bang: '¡PLOP!', flash: true, shake: true,
        cast: {
          santa: { state: 'tumble', ...RIGHT_FRONT, y: 2, z: 20, travel: 850, ease: 'linear', arc: 26, spin: 1 },
          reno: { ...RENO, ...RIGHT_BACK, hold: undefined, state: 'run', travel: 500 },
          amargo: { ...AMARGO_PEEK, state: 'dance', clip: 30 },
          nina: { state: 'celebrate', x: 28, y: 10, z: 15 }, nino: { ...TOMI, state: 'celebrate' },
        },
      },
      {
        id: 'pista', duration: 1200, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'confetti'], sound: 'cheer', bang: '¡ESOOOO!',
        cast: {
          santa: { state: 'dance', ...RIGHT_FRONT, y: 2, z: 20 },
          reno: { ...RENO, ...RIGHT_BACK, hold: undefined, state: 'surprised' },
          amargo: { ...AMARGO_PEEK, state: 'dance', clip: 30 },
          nina: { state: 'dance', x: 28, y: 10, z: 15 }, nino: { ...TOMI, state: 'dance' },
        },
        say: { who: 'reno', text: 'Despacio, jefe, que la cintura no es la de antes.' },
      },
    ],
    ending: {
      title: 'No era un rescate, era un baile', badge: 'Final 05 · Bajo extremo',
      story: 'La chimenea no aguantó el bajo y escupió a Papá Noel en el medio de la pista. Los chicos siguieron hasta tarde, Ramón no lo dejó caerse ni una vez y del Amargo hay un video moviendo la cintura que él niega.',
      quote: { text: 'Yo no bailo. Me muevo por compromiso.', by: 'El Amargo' },
      stats: { dignidad: 40, danio: 30, espiritu: 100 },
      tableau: {
        id: 'final-perreo', duration: 0, camera: 'wide', mood: 'disco', props: ['speaker', 'disco', 'confetti'],
        cast: {
          santa: { state: 'dance', ...RIGHT_FRONT, y: 2, z: 20 },
          reno: { ...RENO, ...RIGHT_BACK, hold: undefined, state: 'idle' },
          amargo: { ...AMARGO_PEEK, state: 'dance', clip: 30 },
          nina: { state: 'dance', x: 28, y: 10, z: 15 }, nino: { ...TOMI, state: 'dance' },
        },
      },
    },
  },
  {
    id: 'amoladora', title: 'Prestale la amoladora al Amargo', hint: 'Dice que «la tiene re clara». No marcó ninguna línea.',
    crew: ['amargo'], risk: 5,
    beats: [
      {
        id: 'obra', duration: 1100, camera: 'wide', sound: 'boing', caption: 'Llega el especialista. Sin casco, sin matrícula, sin dudas.',
        cast: {
          santa: SANTA_STUCK, reno: RENO, nina: JULI, nino: TOMI,
          amargo: { state: 'smirk', x: 33, y: 30, z: 8, travel: 800, arc: 16, ease: 'out', hold: 'grinder' },
        },
        say: { who: 'amargo', text: 'Ramón, no te hagas el distraído. Sostené acá.' },
      },
      {
        id: 'aviso', duration: 900, camera: 'wide',
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: { ...RENO, state: 'scared' }, nina: JULI, nino: TOMI,
          amargo: { state: 'smirk', x: 33, y: 30, z: 8, hold: 'grinder' },
        },
        say: { who: 'reno', text: '¡Esperá! ¡Que el jefe todavía está adentro!' },
      },
      {
        id: 'corte', duration: 1700, camera: 'chimney', props: ['sparks'], sound: 'grind', bang: '¡ÑIIIIIII!', shake: true,
        cast: {
          santa: { ...SANTA_STUCK, state: 'scared' }, reno: { ...RENO, state: 'brake' }, nina: { ...JULI, state: 'scared' }, nino: { ...TOMI, state: 'scared' },
          amargo: { state: 'laugh', x: 33, y: 30, z: 8, hold: 'grinder' },
        },
        say: { who: 'santa', text: '¡No cortes para este lado!' },
      },
      {
        // El pedazo de chimenea sale con él puesto en la cintura: cae parado a la derecha, lejos del fuego.
        id: 'derrumbe', duration: 1100, camera: 'wide', props: ['chimney-cut'], sound: 'crash', bang: '¡CRAC!', shake: true, flash: true, pause: 400,
        cast: {
          santa: { state: 'tumble', ...RIGHT_FRONT, x: 80, travel: 1000, arc: 18, ease: 'in', hold: 'chimney' },
          reno: { ...RENO, ...RIGHT_BACK, hold: undefined, state: 'jump' },
          amargo: { state: 'point', x: 33, y: 30, z: 8, hold: 'grinder' },
          nina: { ...JULI, state: 'surprised' }, nino: { ...TOMI, state: 'surprised' },
        },
      },
      {
        id: 'faja', duration: 900, camera: 'action', props: ['chimney-cut'], pause: 400,
        cast: {
          santa: { state: 'idle', ...RIGHT_FRONT, x: 80, hold: 'chimney' },
          reno: { ...RENO, ...RIGHT_BACK, hold: undefined, state: 'scared' },
          amargo: { state: 'laugh', x: 33, y: 30, z: 8, hold: 'grinder' },
          nina: JULI, nino: { ...TOMI, state: 'laugh' },
        },
        say: { who: 'santa', text: 'Bueno… me marcó cintura.' },
      },
      {
        id: 'cuidado', duration: 900, camera: 'wide', props: ['chimney-cut'],
        cast: {
          santa: { state: 'idle', ...RIGHT_FRONT, x: 80, hold: 'chimney' },
          reno: { ...RENO, ...RIGHT_BACK, x: 89, hold: undefined, state: 'surprised', travel: 400 },
          amargo: { state: 'smirk', x: 33, y: 31, z: 8, hold: 'grinder' },
          nina: JULI, nino: TOMI,
        },
        say: { who: 'reno', text: 'Quieto, jefe. Primero te saco eso y después festejamos.' },
      },
    ],
    ending: {
      title: 'Te saco con chimenea y todo', badge: 'Final 06 · Garantía no incluida',
      story: 'Lo sacaron con chimenea y todo. Papá Noel ahora la usa de faja y dice que le marca la cintura. El Amargo prometió arreglar la parrilla «el finde que viene». Ramón ya escondió la amoladora.',
      quote: { text: 'Te la dejo como nueva. En cuotas.', by: 'El Amargo' },
      stats: { dignidad: 25, danio: 96, espiritu: 35 },
      tableau: {
        id: 'final-amoladora', duration: 0, camera: 'wide', props: ['chimney-cut'],
        cast: {
          santa: { state: 'idle', ...RIGHT_FRONT, x: 80, hold: 'chimney' },
          reno: { ...RENO, ...RIGHT_BACK, x: 89, hold: undefined, state: 'surprised' },
          amargo: { state: 'smirk', x: 33, y: 31, z: 8, hold: 'grinder' },
          nina: JULI, nino: { ...TOMI, state: 'laugh' },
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
  if (found === total - 1) return 'Te falta uno. Uno solo. No aflojes ahora.'
  if (found >= 3) return `Vas ${found} de ${total}. Esto ya es un problema personal.`
  return `Hay ${total - found} desastres más esperando.`
}
