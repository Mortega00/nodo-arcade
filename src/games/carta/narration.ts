import type { Mood, Sound } from './audio'
import { afterNochebuena, type Stage } from '../../polo/calendar'

/*
 * EL GUION de "Tu carta a Papá Noel": una sola fuente para los subtítulos y la voz.
 *
 * Cada línea tiene un `id` estable. Ese id es:
 *   - el nombre del archivo de voz, si se graba: src/games/carta/assets/voz/<id>.mp3 (u .ogg / .m4a).
 *     Si el archivo existe, se reproduce solo; si no, la escena muestra el subtítulo igual.
 *   - la clave del guion de voz en off (docs/CARTA-GUION-VOZ.md), con sus pausas e indicaciones.
 *
 * Las líneas con el nombre del chico (firma) no se pueden grabar: con nombre se muestran solo como subtítulo;
 * sin nombre usan la variante genérica, que sí tiene voz.
 *
 * Cada escena declara además su música (intensidad) y los efectos de cada momento.
 */
export type Speaker = 'narradora' | 'papa-noel' | 'duende'

export type Line = {
  id: string
  speaker: Speaker
  text: string
  /** Efecto que acompaña la línea (opcional). */
  sfx?: Sound
}

const line = (id: string, speaker: Speaker, text: string, sfx?: Sound): Line => ({ id, speaker, text, sfx })

export const LINES = {
  // Bienvenida: el cuento en dos viñetas.
  cuento1: line('bienvenida-1', 'narradora', 'Muy lejos de acá, donde la nieve brilla de noche, hay una casita con una luz siempre encendida.'),
  cuento2: line('bienvenida-2', 'narradora', 'Adentro, Papá Noel espera cartas. Cada una le cuenta un deseo, una alegría o algo que alguien quiere compartir.'),
  // Ensobrado.
  sobreListo: line('sobre-listo', 'narradora', 'Tu carta quedó doblada, guardadita y con su sello de estrella.'),
  // El buzón mágico.
  buzonCamino: line('buzon-camino', 'narradora', 'Con el sobre bien apretadito, vamos hasta el buzón mágico.'),
  buzonMagia: line('buzon-magia', 'narradora', 'El buzón se iluminó… ¡tilín, tilín! La magia ya empezó.'),
  buzonCielo: line('buzon-cielo', 'narradora', 'Y tu carta salió volando, derechito al cielo.'),
  // El viaje.
  viajeDespegue: line('viaje-despegue', 'narradora', 'Allá va tu carta, entre las estrellas.'),
  viajeCiudad: line('viaje-ciudad', 'narradora', 'Desde acá arriba, las luces del barrio parecen chiquititas.'),
  viajeTierra: line('viaje-tierra', 'narradora', 'Cruza el mundo entero, más rápido que un cometa.'),
  viajePolo: line('viaje-polo', 'narradora', '¡Mirá! Allá abajo está el Polo Norte.'),
  viajeAldea: line('viaje-aldea', 'narradora', 'Esta es la Ciudad de las Luces. En esa casita espera Papá Noel.'),
  // La oficina mágica de correspondencia.
  oficinaLlega: line('oficina-llega', 'narradora', 'Tu carta llegó a la oficina mágica de correspondencia.'),
  oficinaDuende: line('oficina-duende', 'duende', '¡Che, mirá cuántas cartas llegaron hoy!'),
  oficinaPapa: line('oficina-papa', 'papa-noel', 'Mmm… esta va para el taller, esta para los renos…'),
  casaVe: line('casa-ve', 'papa-noel', '¡Oh! ¿Qué es esa lucecita que viene para acá?'),
} as const

/**
 * Lo que Papá Noel le dice al chico en la oficina, en cuatro partes (una por momento de la escena):
 *   recibe     → la tiene en la mano: "¡Una cartita de Tomi!" (sin nombre: "¡Una cartita para mí!")
 *   emocion    → después de leerla
 *   preparando → lo que pasa en el Polo Norte, según la fecha (antes de Nochebuena, esa noche, Navidad, después)
 *   mapa       → la invitación a "¿Dónde anda Papá Noel?" y el abrazo
 * Nunca promete regalos ni juzga lo que se pidió. Con el saludo mágico (sin carta escrita) habla del saludo.
 * Con nombre, la línea es solo subtítulo (el nombre no se graba); sin nombre, suena la voz grabada si existe.
 */
export function officeLines({ name, symbolic, stage }: { name: string; symbolic: boolean; stage: Stage }) {
  const recibe = symbolic
    ? line('oficina-recibe-saludo', 'papa-noel', '¡Jo, jo, jo! ¡Pero qué alegría! ¡Me llegó un saludo mágico!')
    : name
      ? line('oficina-recibe+nombre', 'papa-noel', `¡Jo, jo, jo! ¡Pero qué alegría! ¡Una cartita de ${name}!`)
      : line('oficina-recibe', 'papa-noel', '¡Jo, jo, jo! ¡Pero qué alegría! ¡Una cartita para mí!')
  const emocion = symbolic
    ? line('oficina-emocion-saludo', 'papa-noel', '¡Qué hermoso que me hayan escrito! Este saludo lo vamos a guardar con mucho cariño acá en el Polo Norte.')
    : line('oficina-emocion', 'papa-noel', '¡Qué hermoso que me hayas escrito! Voy a leer tus deseos con mucho cariño, y acá en el Polo Norte los vamos a tener muy presentes.')
  const preparando = {
    nochebuena: line('oficina-preparando-nochebuena', 'papa-noel', '¡Hoy es Nochebuena! Los renos ya están listos y el trineo, cargado. ¡Que tengan una noche hermosa!'),
    navidad: line('oficina-preparando-navidad', 'papa-noel', '¡Feliz Navidad! Acá los duendes y los renos están de festejo, y tu cartita llegó justo para celebrar.'),
    descanso: line('oficina-preparando-descanso', 'papa-noel', 'La Navidad ya pasó, pero tu cartita me alegró muchísimo. ¡Con ella ya empezamos a preparar la próxima!'),
  }[stage as 'nochebuena' | 'navidad' | 'descanso'] ?? line('oficina-preparando', 'papa-noel', 'Con los duendes y los renos ya estamos preparando todo para Navidad. ¡Nos vemos en Nochebuena para celebrar!')
  const mapa = stage === 'nochebuena'
    ? line('oficina-mapa-nochebuena', 'papa-noel', 'Y ahora, ¿querés descubrir por dónde anda mi trineo esta noche? ¡Te mando un abrazo navideño enorme!')
    : afterNochebuena(stage)
      ? line('oficina-mapa-descanso', 'papa-noel', '¿Querés ver qué hacen los renos después de tanto viaje? ¡Te mando un abrazo navideño enorme!')
      : line('oficina-mapa', 'papa-noel', 'Y mientras tanto, ¿querés descubrir por dónde anda mi trineo? ¡Te mando un abrazo navideño enorme!')
  return { recibe, emocion, preparando, mapa }
}

/** Música de cada escena (el viaje y el buzón suben la emoción; al escribir, bien suave). */
export const SCENE_MUSIC = {
  bienvenida: 'calm',
  elegir: 'calm',
  escribir: 'soft',
  sobre: 'calm',
  buzon: 'calm',
  viaje: 'magic',
  casa: 'calm',
} as const satisfies Record<string, Mood>
