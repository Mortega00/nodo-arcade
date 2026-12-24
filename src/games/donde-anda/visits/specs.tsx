import type { Line } from '../../carta/narration'
import { duende, duendeCartas, reno, renoMapa, santa, santaMapa } from '../../../polo/cast'
import { oficina, taller } from '../../../polo/scenes'
import type { Stop, VisitId } from '../story'
import decoracion from '../assets/decoracion.webp'
import mapaArt from '../assets/manifest.json'
import type { VisitSpec } from './Visit'

/*
 * Las visitas de cada lugar. Las posiciones están en el lienzo de Work (1920×1080) y la escala `k` de cada
 * personaje sale de su propia capa en el pack (ver INVENTARIO.json): así el Papá Noel animado ocupa el mismo
 * lugar y tamaño que el Papá Noel pintado de la capa. En celulares parados se ve una franja de ~500 unidades
 * de ancho alrededor de la cámara: todo lo tocable queda dentro de esa franja.
 */
const line = (id: string, speaker: Line['speaker'], text: string): Line => ({ id, speaker, text })

// Oficina (mismas medidas que la escena de la carta: House.tsx).
const OFFICE_BACK: VisitSpec['back'] = [
  'ventana-izquierda', 'ventana-derecha', 'puerta-cerrada', 'estanteria-izquierda', 'estanteria-derecha',
  ['guirnalda-luces', 'layer--twinkle'], ['lampara-izquierda', 'layer--sway'], ['lampara-derecha', 'layer--sway'],
  ['arbol', 'layer--twinkle'], 'sacos-cartas',
]
const OFFICE_FRONT: VisitSpec['front'] = ['mesa-clasificacion', 'escritorio', 'adorno-delantero']
// Taller: Papá Noel preparando regalos (k 0,348), duende con la pila de sobres (k 0,225).
const SHOP_BACK: VisitSpec['back'] = ['trineo-vacio', 'reno-descansando', 'sacos-regalos']
const SHOP_FRONT: VisitSpec['front'] = ['mesa-envoltorios', 'regalos']
const shopSanta = { id: 'santa', x: 1252, ground: 895, k: 0.348 }
const shopElf = { id: 'duende', x: 885, ground: 888, k: 0.225 }
// La pista: la marca está delante del trineo (donde Work pintó al reno esperando, capa reno-esperando).
const PARK = { from: 1120, to: 440, spot: 665, window: 70, ground: 930 }

export function visitSpec(id: VisitId): VisitSpec {
  switch (id) {
    case 'cartas': return {
      id, title: 'La oficina de cartas', art: oficina, back: OFFICE_BACK, front: OFFICE_FRONT,
      actors: [
        { id: 'duende', x: 1462, ground: 908, k: 0.241, play: [duendeCartas, 'sort'], tap: [duende, 'surprised'], done: [duende, 'cheer'], flip: true },
        { id: 'santa', x: 957, ground: 862, k: 0.322, intro: [santa, 'wait'], play: [santa, 'wait'], tap: [santa, 'happy'], done: [santa, 'wave'] },
      ],
      wide: { x: 960, y: 540, zoom: 1 },
      camera: { x: 1000, y: 600, zoom: 1.05 },
      intro: line('visita-cartas-intro', 'duende', '¡Che, mirá cuántas cartas llegaron hoy! Vuelan por toda la oficina.'),
      prompt: line('visita-cartas-juego', 'narradora', 'Tocá los sobres que vuelan para llevarlos a la mesa del duende.'),
      reactions: [
        line('visita-cartas-1', 'duende', '¡Esta tiene brillitos!'),
        line('visita-cartas-2', 'duende', '¡Esta viene con un dibujo de un perro!'),
        line('visita-cartas-3', 'papa-noel', '¡Jo, jo! ¡Esta es larguísima!'),
        line('visita-cartas-4', 'duende', '¡Esta huele a pan dulce!'),
        line('visita-cartas-5', 'duende', '¡La última! ¡Mesa llena!'),
      ],
      done: line('visita-cartas-fin', 'papa-noel', '¡Gracias por ayudarnos! Con tantas cartas, la oficina está más contenta que nunca.'),
      targets: [
        { x: 800, y: 420, w: 96, kind: 'sobre', label: 'Sobre volando', to: { x: 1430, y: 800 } },
        { x: 945, y: 300, w: 90, kind: 'sobre', label: 'Sobre volando', to: { x: 1430, y: 800 } },
        { x: 1110, y: 400, w: 96, kind: 'sobre', label: 'Sobre volando', to: { x: 1430, y: 800 } },
        { x: 1190, y: 560, w: 88, kind: 'sobre', label: 'Sobre volando', to: { x: 1430, y: 800 } },
        { x: 800, y: 600, w: 88, kind: 'sobre', label: 'Sobre volando', to: { x: 1430, y: 800 } },
      ],
      tapSound: 'whoosh',
    }
    case 'siesta': return {
      id, title: 'La siesta en la oficina', art: oficina, back: OFFICE_BACK, front: OFFICE_FRONT,
      actors: [
        { id: 'santa', x: 957, ground: 906, k: 0.322, play: [santaMapa, 'sit'] },
        { id: 'reno', x: 760, ground: 990, k: 0.3, play: [renoMapa, 'rest'], done: [renoMapa, 'rest'] },
      ],
      wide: { x: 960, y: 540, zoom: 1 },
      camera: { x: 900, y: 560, zoom: 1.05 },
      intro: line('visita-siesta-intro', 'papa-noel', '¡Jo, jo, jo! ¡Qué noche tan larga! Ahora los renos se ganaron una buena siesta.'),
      prompt: line('visita-siesta-juego', 'narradora', 'Tocá las estrellas de la guirnalda para bajar las luces de a poquito.'),
      reactions: [
        line('visita-siesta-1', 'narradora', 'Shhh… una lucecita menos.'),
        line('visita-siesta-2', 'papa-noel', 'Mmm… qué lindo silencio.'),
        line('visita-siesta-3', 'narradora', 'Y la última… Shhh.'),
      ],
      done: line('visita-siesta-fin', 'papa-noel', 'Gracias por cuidarnos la siesta. ¡Te mando un abrazo navideño enorme!'),
      targets: [
        { x: 790, y: 250, w: 76, kind: 'estrella', label: 'Estrella de la guirnalda' },
        { x: 930, y: 200, w: 82, kind: 'estrella', label: 'Estrella de la guirnalda' },
        { x: 1060, y: 250, w: 76, kind: 'estrella', label: 'Estrella de la guirnalda' },
      ],
      tapSound: 'chime',
    }
    // Cuatro cajas de cartón en el piso, entre el duende y Papá Noel: cada toque envuelve ESA caja (moño y
    // etiqueta). Sin la pila de regalos ya envueltos de Work, para que nada contradiga la consigna.
    case 'regalos': return {
      id, title: 'El taller de regalos', art: taller, back: [...SHOP_BACK, 'reno-esperando'], front: ['mesa-envoltorios'],
      actors: [
        { ...shopElf, play: [duendeCartas, 'carry'], tap: [duende, 'surprised'], done: [duende, 'cheer'] },
        { ...shopSanta, play: [santaMapa, 'wrap'], tap: [santa, 'happy'], done: [santa, 'happy'] },
      ],
      wide: { x: 960, y: 540, zoom: 1 },
      camera: { x: 1080, y: 640, zoom: 1.05 },
      intro: line('visita-regalos-intro', 'duende', '¡Uy! A estos regalos les faltan el moño y la etiqueta.'),
      prompt: line('visita-regalos-juego', 'narradora', 'Tocá cada caja para ponerle su moño y su etiqueta.'),
      reactions: [
        line('visita-regalos-1', 'papa-noel', '¡Moño dorado y etiqueta! ¡Quedó hermoso!'),
        line('visita-regalos-2', 'duende', '¡Este dice «para el reno»! Shhh, es sorpresa.'),
        line('visita-regalos-3', 'papa-noel', '¡Qué lindo quedó!'),
        line('visita-regalos-4', 'duende', '¡El último! Todos listos para el trineo.'),
      ],
      done: line('visita-regalos-fin', 'papa-noel', '¡Todos con su moño y su etiqueta! Los duendes dicen que sos un genio envolviendo.'),
      unit: 'regalos listos',
      targets: [
        { x: 985, y: 752, w: 96, kind: 'regalo', label: 'Caja sin moño ni etiqueta', doneLabel: 'Regalo listo, con moño y etiqueta' },
        { x: 1095, y: 742, w: 90, kind: 'regalo', label: 'Caja sin moño ni etiqueta', doneLabel: 'Regalo listo, con moño y etiqueta' },
        { x: 935, y: 838, w: 100, kind: 'regalo', label: 'Caja sin moño ni etiqueta', doneLabel: 'Regalo listo, con moño y etiqueta' },
        { x: 1060, y: 838, w: 100, kind: 'regalo', label: 'Caja sin moño ni etiqueta', doneLabel: 'Regalo listo, con moño y etiqueta' },
      ],
      tapSound: 'seal',
    }
    case 'ultimo-regalo': return {
      id, title: 'El último regalo', art: taller, back: [...SHOP_BACK, 'reno-esperando'], front: SHOP_FRONT,
      actors: [
        { ...shopElf, play: [duendeCartas, 'carry'], tap: [duende, 'surprised'], done: [duende, 'cheer'] },
        { ...shopSanta, play: [santaMapa, 'wrap'], done: [santa, 'happy'] },
      ],
      wide: { x: 960, y: 540, zoom: 1 },
      camera: { x: 960, y: 660, zoom: 1.05 },
      intro: line('visita-ultimo-intro', 'papa-noel', '¡El trineo está listo! Bueno... casi. Falta un regalito y no sé dónde quedó.'),
      prompt: line('visita-ultimo-juego', 'narradora', '¿Dónde estará? Tocá los lugares donde podría estar escondido.'),
      reactions: [line('visita-ultimo-si', 'duende', '¡Acá estaba! ¡Lo tenía el reno, calentito!')],
      done: line('visita-ultimo-fin', 'papa-noel', '¡Ahora sí! El trineo está listo de verdad. ¡Nos vemos en Nochebuena!'),
      targets: [
        { x: 885, y: 640, w: 130, kind: 'escondite', label: 'Buscar en la pila de sobres', decoy: line('visita-ultimo-no-1', 'duende', 'Acá hay cartas, no regalos. ¡Seguí buscando!') },
        { x: 1150, y: 640, w: 130, kind: 'escondite', label: 'Buscar atrás de Papá Noel', decoy: line('visita-ultimo-no-2', 'papa-noel', '¡Jo, jo! Acá atrás solo está mi panza.') },
        { x: 760, y: 790, w: 140, kind: 'escondite', label: 'Buscar al lado del reno' },
      ],
      tapSound: 'magic',
    }
    // El reno trota hacia el trineo y hay que frenarlo en la marca del piso, justo delante del trineo (donde
    // Work dibujó al reno esperando). Tres intentos; cuentan los aciertos reales (ver parking.ts).
    case 'estacionar': return {
      id, title: 'La pista de los renos', art: taller, back: SHOP_BACK, front: SHOP_FRONT,
      actors: [
        { ...shopElf, x: 840, ground: 850, play: [duende, 'point'], tap: [duende, 'surprised'], done: [duende, 'cheer'] },
        { id: 'reno', x: 1060, ground: PARK.ground, k: 0.3, intro: [reno, 'idle'], play: [reno, 'trot'], tap: [reno, 'brake'], done: [reno, 'cheer'], flip: true },
      ],
      wide: { x: 960, y: 540, zoom: 1 },
      camera: { x: 640, y: 640, zoom: 1.05 },
      intro: line('visita-estacionar-intro', 'duende', '¡Los renos están practicando cómo estacionar el trineo!'),
      prompt: line('visita-estacionar-juego', 'narradora', 'Tocá «¡Frená, reno!» cuando llegue a la marca, al lado del trineo.'),
      reactions: [],
      done: line('visita-estacionar-fin-3', 'papa-noel', '¡Tres de tres! Estacionaste perfecto. ¡Los renos te quieren de instructor!'),
      targets: [],
      parking: {
        actor: 'reno', ...PARK,
        rounds: [4200, 3600, 3100],
        results: {
          early: line('visita-estacionar-antes', 'duende', 'Frenó antes de la marca. ¡Le faltó un poquito!'),
          hit: line('visita-estacionar-justo', 'duende', '¡Justo en la marca! ¡Estacionado!'),
          late: line('visita-estacionar-paso', 'duende', '¡Uy, se pasó de la marca!'),
        },
        ends: [
          line('visita-estacionar-fin-0', 'papa-noel', 'Probaste las tres vueltas. ¡Los renos también practican todos los días! ¿Otra vuelta?'),
          line('visita-estacionar-fin-1', 'papa-noel', '¡Lo estacionaste justo una vez! Con un poco más de práctica, el trineo va a quedar listo.'),
          line('visita-estacionar-fin-2', 'papa-noel', '¡Dos de tres! Con este equipo, el trineo va a quedar listo. Bueno... casi.'),
          line('visita-estacionar-fin-3', 'papa-noel', '¡Tres de tres! Estacionaste perfecto. ¡Los renos te quieren de instructor!'),
        ],
      },
    }
    case 'parada': return paradaSpec(null)
  }
}

/** Una parada del recorrido de Nochebuena: cielo de noche (sin escenario de Work) y estrellas para juntar. */
export function paradaSpec(stop: Stop | null): VisitSpec {
  const deco = (mapaArt as Record<string, { x: number; y: number; w: number; h: number }>).decoracion
  return {
    id: 'parada',
    title: stop ? `Parada en ${stop.name}` : 'Parada mágica',
    back: [],
    backdrop: (
      <div className="visit-night" aria-hidden="true">
        <img src={decoracion} alt="" style={{ left: deco.x, top: deco.y, width: deco.w, height: deco.h }} />
        <i className="visit-night__moon" />
        <i className="visit-night__cloud" />
      </div>
    ),
    actors: [
      { id: 'reno-vuela', x: 760, ground: 700, k: 0.3, play: [reno, 'fly'], done: [reno, 'cheer'] },
      { id: 'santa', x: 960, ground: 830, k: 0.3, play: [santa, 'wait'], tap: [santa, 'happy'], done: [santa, 'wave'] },
      { id: 'reno', x: 1170, ground: 850, k: 0.3, play: [renoMapa, 'rest'], done: [renoMapa, 'look'], flip: true },
    ],
    wide: { x: 960, y: 500, zoom: 1 },
    camera: { x: 960, y: 560, zoom: 1.05 },
    intro: line(`parada-${stop?.id ?? 'magica'}`, 'narradora', stop?.scene ?? 'Una parada mágica en el camino.'),
    prompt: line('parada-juego', 'narradora', 'Tocá las estrellas para cargar de brillo el trineo.'),
    reactions: [
      line('parada-1', 'narradora', '¡Brilla!'),
      line('parada-2', 'papa-noel', '¡Jo, jo! ¡Más brillo!'),
      line('parada-3', 'narradora', '¡Listo para seguir viaje!'),
    ],
    done: line('parada-fin', 'papa-noel', '¡Gracias! Seguimos por el recorrido mágico. ¡Que tengas una Nochebuena hermosa!'),
    targets: [
      { x: 790, y: 330, w: 90, kind: 'estrella', label: 'Estrella' },
      { x: 960, y: 240, w: 96, kind: 'estrella', label: 'Estrella' },
      { x: 1130, y: 330, w: 90, kind: 'estrella', label: 'Estrella' },
    ],
    tapSound: 'sparkle',
  }
}
