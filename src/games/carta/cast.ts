import { cycle, hold, image, once, seq } from '../../arcade/anim/clips'
import type { Anchor, Character, Pose } from '../../arcade/anim/types'
import pack from './assets/poses/manifest.json'

/*
 * Elenco de "Tu carta a Papá Noel".
 *
 * Todos los personajes salen de los packs de poses de Work (npm run art -- --juego carta →
 * assets/poses/{personaje}/*.webp; ver CARTA.poses en scripts/prepare-art.mjs):
 *   · Papá Noel, nene y nena: pack "poses tiernas" (diseños aprobados finales).
 *   · Duende y reno: ciclos de la revisión 1 + poses sueltas del pack tierno (mismo diseño, misma escala).
 * Todos los cuadros de un personaje comparten lienzo y punto de apoyo (el pipeline los recorta con la
 * misma caja), así que cambiar de pose no mueve los pies.
 *
 * Cada estado es un clip:
 *   - cuadros dibujados (seq/cycle/once) cuando el pack trae secuencia,
 *   - una pose dibujada + `motion` (capa procedural suave) cuando el pack trae una sola pose para ese momento,
 *   - `provisional` SOLO si no hay dibujo para ese estado (se ve con ?debug=anim).
 * Las escenas piden estados, nunca imágenes.
 */

type PackEntry = { box: { x: number; y: number; w: number; h: number }; w: number; h: number; actions: Record<string, string[]> }
const packs = pack as Record<string, PackEntry>
const urls = import.meta.glob('./assets/poses/*/*.webp', { eager: true, import: 'default' }) as Record<string, string>

/** Todas las poses de un personaje del pack: una por archivo (`escribiendo-1`, `sentado`…). */
function packPoses(id: string, extra: Record<string, Partial<Pose>> = {}): Record<string, Pose> {
  const entry = packs[id]
  const poses: Record<string, Pose> = {}
  for (const files of Object.values(entry.actions)) {
    for (const file of files) {
      const src = urls[`./assets/poses/${id}/${file}.webp`]
      if (!src) throw new Error(`Falta la pose ${id}/${file}`)
      poses[file] = image(src, entry.w, entry.h, extra[file])
    }
  }
  return poses
}
const aspect = (id: string) => packs[id].w / packs[id].h

/** Convierte un punto medido sobre el lienzo original de 1024 px (en %) a % de la caja del personaje. */
function at(id: string, x: number, y: number, w?: number, rotate?: number): Anchor {
  const { box } = packs[id]
  return {
    x: +(((x / 100) * 1024 - box.x) / box.w * 100).toFixed(1),
    y: +(((y / 100) * 1024 - box.y) / box.h * 100).toFixed(1),
    ...(w ? { w: +((w / 100) * 1024 / box.w * 100).toFixed(1) } : {}),
    ...(rotate ? { rotate } : {}),
  }
}

/** Polígono de recorte (dedos por delante del sobre) medido en % del lienzo de 1024, pasado a % de la caja. */
function poly(id: string, points: [number, number][]): string {
  return points.map(([x, y]) => { const a = at(id, x, y); return `${a.x}% ${a.y}%` }).join(', ')
}

// ---------------------------------------------------------------- Papá Noel

/*
 * Papá Noel tierno (pack "poses tiernas"): diez poses clave, una por momento de la recompensa.
 *   espera → la carta aparece y estira la mano para RECIBIRLA → la AGARRA (¡sorpresa!) → la SOSTIENE contra
 *   el pecho → ABRE el sobre → LEE → se EMOCIONA → se pone FELIZ → SALUDA → cierre con las manos en el corazón.
 * Ninguna pose tiene la energía del juego 1: acá es acogedor y cariñoso.
 */
export type SantaState = 'wait' | 'reach' | 'catch' | 'hold' | 'open' | 'read' | 'moved' | 'happy' | 'wave' | 'love'

export const santa: Character<SantaState> = {
  id: 'santa',
  name: 'Papá Noel',
  aspect: aspect('santa'),
  poses: packPoses('santa', {
    // Medido con `node scripts/audit-poses.mjs art/source/carta/poses-tiernas qa/poses-tiernas --grid papa`.
    // El sobre del juego (uno solo) va de mano en mano, tapando el sobre crema que trae dibujado cada pose:
    // mano levantada (lo atrapa) → lo baja para mirarlo → contra el pecho → lo abre → (leyendo: ya es la hoja).
    'recibiendo-carta': { anchors: { sobre: at('santa', 24.5, 35.5, 14, -14) } },
    'agarrando-carta': {
      anchors: { sobre: at('santa', 36.5, 50, 17, 10) },
      front: [
        poly('santa', [[19, 46], [24, 40.5], [29.5, 41], [31, 47], [30.5, 55], [26, 58.5], [19.5, 56]]),
        poly('santa', [[42.5, 52], [45, 43.5], [49.5, 43.5], [53, 48.5], [56.5, 52], [55.5, 58.5], [48, 60.5], [42.5, 57.5]]),
      ],
    },
    'sosteniendo-carta': {
      anchors: { sobre: at('santa', 46.8, 54, 19.5) },
      front: [
        poly('santa', [[28.5, 52], [36, 51.5], [41.5, 53], [42, 58.5], [38.5, 62], [30, 61.5]]),
        poly('santa', [[51.5, 53.5], [58, 52.5], [61.5, 56], [60.5, 61.5], [53, 62], [51, 58.5]]),
      ],
    },
    'abriendo-sobre': {
      anchors: { sobre: at('santa', 44.8, 56.3, 18.8, -3) },
      front: [
        poly('santa', [[30.5, 46], [35, 40.5], [41, 41], [43, 46], [41.5, 52.5], [35, 54], [30.5, 51]]),
        poly('santa', [[49, 57], [55, 54.5], [60.5, 57], [60.5, 62.5], [54, 64.5], [49, 62]]),
      ],
    },
  }),
  clips: {
    wait: hold('idle', 'breathe'),
    reach: hold('recibiendo-carta', 'sway'),
    catch: hold('agarrando-carta', 'pop'),
    hold: hold('sosteniendo-carta', 'breathe'),
    open: hold('abriendo-sobre', 'nod'),
    read: hold('leyendo', 'read'),
    moved: hold('emocionado', 'breathe'),
    happy: hold('feliz', 'hop'),
    wave: hold('saludando', 'wave'),
    love: hold('final', 'breathe'),
  },
  transitions: {
    // Anticipación: antes de agarrarla, la mano todavía estirada un instante.
    'wait>catch': once([['recibiendo-carta', 220]], 'none'),
  },
}

// ---------------------------------------------------------------- Duende

export type ElfState = 'wait' | 'walk' | 'run' | 'point' | 'surprised' | 'cheer' | 'peek' | 'wave'

export const duende: Character<ElfState> = {
  id: 'duende',
  name: 'Duende',
  aspect: aspect('duende'),
  poses: packPoses('duende'),
  clips: {
    wait: hold('esperando-cartas', 'breathe'),
    // Caminar: 3 cuadros dibujados en ciclo contacto–paso–contacto–paso. El avance lo pone la escena
    // a la velocidad de la zancada (ver .walker en journey.css), así los pies no patinan.
    walk: cycle([['caminando-1', 150], ['caminando-2', 150], ['caminando-3', 150], ['caminando-2', 150]]),
    run: seq(['corriendo-con-carta-1', 'corriendo-con-carta-2'], 140),
    point: hold('senalando-buzon', 'nod'),
    surprised: hold('sorprendido', 'pop'),
    cheer: hold('festejando', 'hop'),
    // Asomado detrás del buzón: pose dibujada (pack tierno) con un vaivén suave.
    peek: hold('asomandose', 'sway'),
    wave: hold('saludando', 'wave'),
  },
  transitions: {
    'wait>cheer': once([['sorprendido', 160]], 'pop'),
  },
}

// ---------------------------------------------------------------- Reno

export type RenoState = 'idle' | 'trot' | 'fly' | 'pull' | 'pull-b' | 'brake' | 'cheer'

export const reno: Character<RenoState> = {
  id: 'reno',
  name: 'Reno',
  aspect: aspect('reno'),
  poses: packPoses('reno'),
  clips: {
    // Parpadeo dibujado (4 cuadros del pack): abre, entrecierra, cierra, vuelve; cada tanto mira al costado.
    idle: cycle([
      ['quieto-sonriente', 2600], ['parpadeando-2', 60], ['parpadeando-3', 110], ['parpadeando-2', 60],
      ['quieto-sonriente', 2100], ['parpadeando-4', 900],
    ], 'breathe'),
    trot: seq(['trotando-1', 'trotando-2'], 190),
    fly: seq(['volando-1', 'volando-2'], 210, 'float'),
    // Tirar del trineo: dos cuadros. "pull-b" va a contratiempo para que el equipo galope alternado.
    pull: seq(['tirando-trineo-1', 'tirando-trineo-2'], 170),
    'pull-b': seq(['tirando-trineo-2', 'tirando-trineo-1'], 170),
    brake: hold('frenando-suave', 'pop'),
    cheer: hold('festejando', 'hop'),
  },
  transitions: {
    'idle>cheer': once([['frenando-suave', 180]], 'none'),
  },
}

// ---------------------------------------------------------------- Chicos

/*
 * Nene y nena tiernos (pack "poses tiernas"): una pose clave por momento del juego, todas con la misma
 * escala de cabeza (sentados y parados), así que no necesitan corrección `rh`.
 *   elegir: idle → ¡elegido! · escribir: escribiendo / pensando · ensobrar: mostrando la carta → doblándola →
 *   metiéndola en el sobre → ¡festejo! → saludando con el sobre · enviar: mirando al cielo · cierre: feliz.
 * Las poses sentadas tienen los pies en el piso del lienzo (silla invisible), como el resto.
 */
export type KidId = 'nene' | 'nena'
export type KidState =
  | 'idle' | 'chosen' | 'ready' | 'write' | 'think' | 'yay'
  | 'show' | 'fold' | 'envelope' | 'party' | 'proud' | 'sky' | 'final'
  | 'walk' | 'reach'

type Grip = { anchor: Anchor; front: string[] }
/** Dónde lleva el sobre del juego cada chico: metiéndole la carta, en el puño del festejo y saludando. */
type KidGrips = { sobre: Grip; festejo: Grip; saludando: Grip }

function kid(id: KidId, pencil: Anchor, grips: KidGrips): Character<KidState> {
  const chosen = id === 'nene' ? 'elegido' : 'elegida'
  return {
    id,
    name: id === 'nene' ? 'El nene' : 'La nena',
    aspect: aspect(id),
    poses: packPoses(id, {
      escribiendo: { anchors: { lapiz: pencil } },
      sobre: { anchors: { sobre: grips.sobre.anchor }, front: grips.sobre.front },
      [chosen]: { anchors: { sobre: grips.festejo.anchor }, front: grips.festejo.front },
      saludando: { anchors: { sobre: grips.saludando.anchor }, front: grips.saludando.front },
    }),
    clips: {
      idle: hold('idle', 'breathe'),
      chosen: hold(chosen, 'hop'),
      // Escribir: la pose de escritura quieta respira; mientras se tipea, el lápiz traza (capa "scribble").
      ready: hold('escribiendo', 'breathe'),
      write: hold('escribiendo', 'scribble'),
      think: hold('pensando', 'sway'),
      // Sticker pegado: la misma pose con un rebotecito de alegría.
      yay: hold('escribiendo', 'pop'),
      show: hold('mostrando-carta', 'breathe'),
      fold: hold('doblando-carta', 'nod'),
      envelope: hold('sobre', 'nod'),
      party: hold(chosen, 'hop'),
      proud: hold('saludando', 'wave'),
      // El sobre ya salió volando: lo sigue con la mirada.
      sky: hold('mirando-cielo', 'sway'),
      final: hold('feliz-final', 'breathe'),
      // Al buzón. PROVISIONAL: el pack no trae caminata ni "meter la carta en la ranura".
      // Caminar: la pose parada con el sobre en la mano (saludando al buzón) con un rebote de paso.
      walk: { ...hold('saludando', 'bob'), provisional: 'ciclo de caminata con el sobre en la mano (4 cuadros)' },
      // Estirarse hasta la ranura: la pose del salto con el brazo en alto (el sobre en el puño), quieta, para
      // que la mano coincida exacto con la ranura (la escena mueve al chico entero en el saltito).
      reach: { ...hold(chosen, 'none'), provisional: 'en puntas de pie, metiendo la carta en la ranura (3 cuadros)' },
    },
    transitions: {
      // Elegido: un "pop" de anticipación antes del saltito.
      'idle>chosen': once([['idle', 120]], 'pop'),
    },
  }
}

export const kids: Record<KidId, Character<KidState>> = {
  // Medidos con `node scripts/audit-poses.mjs art/source/carta/poses-tiernas qa/poses-tiernas --grid nene|nena`.
  // Los sobres dibujados en las poses (rojos, con arbolito) quedan tapados por el sobre del juego.
  nene: kid('nene', at('nene', 51.5, 58.6), {
    sobre: { anchor: at('nene', 59.5, 62.5, 20.5, -3), front: [
      poly('nene', [[62.5, 61], [67.5, 60], [70.5, 63], [69.5, 68], [64.5, 69], [62, 66]]),
      poly('nene', [[44.5, 51], [50, 49.5], [55, 51.5], [56, 56.5], [50, 58.5], [45, 56.5]]),
    ] },
    festejo: { anchor: at('nene', 72, 34.5, 13, -12), front: [
      poly('nene', [[66, 34], [71.5, 31.5], [76.5, 33.5], [76.5, 39.5], [71, 42.5], [66, 39.5]]),
    ] },
    saludando: { anchor: at('nene', 54.2, 54.2, 18.8, 8), front: [
      poly('nene', [[41, 54], [46, 52.5], [50.5, 55], [51, 60], [47, 62], [41.5, 60.5]]),
    ] },
  }),
  nena: kid('nena', at('nena', 50, 57.8), {
    sobre: { anchor: at('nena', 57.5, 62.5, 19.5, -2), front: [
      poly('nena', [[62.5, 61], [67.5, 60.5], [69.5, 64], [67.5, 68.5], [63, 68.5], [61.5, 65]]),
      poly('nena', [[43.5, 51], [51, 51], [56, 56.5], [50, 59], [45, 57.5]]),
    ] },
    festejo: { anchor: at('nena', 71, 35, 13, -12), front: [
      poly('nena', [[65, 36], [70, 33], [75.5, 34], [76.5, 40], [71, 42.5], [66, 40.5]]),
    ] },
    saludando: { anchor: at('nena', 66.3, 52.3, 18, -10), front: [
      poly('nena', [[70, 51], [74, 49.5], [77, 52.5], [76, 57.5], [71.5, 59], [69, 56]]),
    ] },
  }),
}

export const helpers = [santa, duende, reno] as Character[]
