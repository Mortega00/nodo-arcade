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
    'agarrando-carta': { anchors: { sobre: at('santa', 36, 51, 15, 10) } },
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

function kid(id: KidId, pencil: Anchor, envelope: Anchor): Character<KidState> {
  const chosen = id === 'nene' ? 'elegido' : 'elegida'
  return {
    id,
    name: id === 'nene' ? 'El nene' : 'La nena',
    aspect: aspect(id),
    poses: packPoses(id, {
      escribiendo: { anchors: { lapiz: pencil } },
      saludando: { anchors: { sobre: envelope } },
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
    },
    transitions: {
      // Elegido: un "pop" de anticipación antes del saltito.
      'idle>chosen': once([['idle', 120]], 'pop'),
    },
  }
}

export const kids: Record<KidId, Character<KidState>> = {
  // Medidos con `node scripts/audit-poses.mjs art/source/carta/poses-tiernas qa/poses-tiernas --grid nene|nena`.
  nene: kid('nene', at('nene', 51.5, 58.6), at('nene', 54, 54.5, 15, 8)),
  nena: kid('nena', at('nena', 50, 57.8), at('nena', 67, 51.6, 13, -10)),
}

export const helpers = [santa, duende, reno] as Character[]
