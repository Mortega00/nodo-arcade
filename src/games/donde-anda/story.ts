import type { Line } from '../carta/narration'
import { daysToNochebuena, type ArDate, type Stage } from '../../polo/calendar'
import type { Continent } from './geo'

/*
 * EL GUION de "¿Dónde anda Papá Noel?": textos, lugares y recorrido. Una sola fuente para subtítulos y voz
 * (las voces grabadas van en src/games/carta/assets/voz/<id>.mp3, la misma carpeta del universo; ver
 * docs/DONDE-ANDA.md). Con el país elegido, la línea se muestra solo como subtítulo (no se graba).
 *
 * Todo lo que pasa en el Polo Norte es ficción: Papá Noel no tiene GPS, y el recorrido de Nochebuena es un
 * viaje de fantasía por regiones del mundo, no una ubicación real. El juego lo dice en pantalla.
 */
const line = (id: string, speaker: Line['speaker'], text: string): Line => ({ id, speaker, text })

export const INTRO = {
  title: '¿Dónde anda Papá Noel?',
  text: '¡Los preparativos de Navidad ya empezaron! ¿Querés descubrir por dónde anda Papá Noel y qué están haciendo sus renos?',
  cta: '¡Vamos a buscarlo!',
}

// ---------------------------------------------------------------- lugares del Polo Norte

/** Lugares de la isla del Polo Norte (ilustración de fantasía arriba del mapa, no geografía). */
export type PlaceId = 'oficina' | 'taller' | 'pista'
export const PLACES: Record<PlaceId, { name: string; x: number }> = {
  oficina: { name: 'La oficina de cartas', x: 905 },
  taller: { name: 'El taller', x: 1000 },
  pista: { name: 'La pista de los renos', x: 1095 },
}
/** Altura de la isla en el mapa (arriba de todo: el Polo Norte es el borde superior en esta proyección). */
export const POLE_Y = 46

/** Dónde está Papá Noel cada etapa (en Nochebuena anda de recorrido: ver ROUTE). */
export const santaPlace: Record<Stage, PlaceId | 'ruta'> = {
  cartas: 'oficina',
  regalos: 'taller',
  trineo: 'pista',
  listo: 'taller',
  nochebuena: 'ruta',
  navidad: 'oficina',
  descanso: 'oficina',
}

/** La visita (minijuego) de cada lugar según la etapa. */
export type VisitId = 'cartas' | 'regalos' | 'estacionar' | 'ultimo-regalo' | 'siesta' | 'parada'
export function visitFor(place: PlaceId, stage: Stage): VisitId {
  if (place === 'oficina') return stage === 'navidad' || stage === 'descanso' ? 'siesta' : 'cartas'
  if (place === 'pista') return 'estacionar'
  return stage === 'listo' ? 'ultimo-regalo' : 'regalos'
}

/** Lo que cuenta el mapa al llegar, según la etapa: una novedad concreta para ir a ver. */
export function stageNews(stage: Stage, today: ArDate): { kicker: string; line: Line } {
  switch (stage) {
    case 'cartas': return { kicker: 'Hoy en el Polo Norte', line: line('mapa-cartas', 'duende', '¡Che, mirá cuántas cartas llegaron hoy! Papá Noel está en la oficina. ¿Lo ayudamos?') }
    case 'regalos': return { kicker: 'Hoy en el Polo Norte', line: line('mapa-regalos', 'duende', '¡Hay un montón de regalos esperando su moño y su etiqueta! Papá Noel está en el taller.') }
    case 'trineo': return { kicker: 'Hoy en el Polo Norte', line: line('mapa-trineo', 'duende', '¡Los renos están practicando cómo estacionar el trineo! Vamos a la pista.') }
    case 'listo': return { kicker: '¡Ya casi!', line: line('mapa-listo', 'papa-noel', '¡El trineo está listo! Bueno... casi. Falta un regalito. ¿Me ayudás a encontrarlo?') }
    case 'nochebuena': return { kicker: '¡Es Nochebuena!', line: line('mapa-nochebuena', 'papa-noel', '¡Jo, jo, jo! ¡Ya salimos! Seguí el trineo por el recorrido mágico.') }
    case 'navidad': return { kicker: '¡Feliz Navidad!', line: line('mapa-navidad', 'papa-noel', '¡Feliz Navidad! Volvimos a casa, y los renos se ganaron una buena siesta.') }
    default: {
      const days = daysToNochebuena(today)
      return { kicker: 'Después de Navidad', line: line('mapa-descanso+dias', 'narradora', `Los renos duermen la siesta en la oficina. Faltan ${days} días para la próxima Nochebuena.`) }
    }
  }
}

// ---------------------------------------------------------------- recorrido de Nochebuena (fantasía)

/**
 * Recorrido de fantasía de Nochebuena: de este a oeste, siguiendo la medianoche, por REGIONES (no ciudades).
 * `at` = momento del viaje (0 = sale del Polo Norte el 24 a las 19 h de Argentina, 1 = vuelve el 25 a las 6 h).
 * Las coordenadas son el centro aproximado de cada región, solo para dibujar el trineo encima: no es GPS.
 */
export type Stop = { id: string; name: string; lon: number; lat: number; at: number; c?: Continent; scene: string }
export const ROUTE: Stop[] = [
  { id: 'salida', name: 'el Polo Norte', lon: 0, lat: 88, at: 0, scene: '¡Los renos despegaron! El trineo va cargado hasta el tope.' },
  { id: 'pacifico', name: 'las islas del Pacífico', lon: 178, lat: -17, at: 0.05, c: 'OC', scene: 'Primera parada: el sol ni salió y los renos ya saludan a las ballenas.' },
  { id: 'oceania', name: 'Oceanía', lon: 135, lat: -25, at: 0.14, c: 'OC', scene: 'Acá es verano, como en Argentina: ¡los renos piden helado!' },
  { id: 'asia', name: 'Asia', lon: 100, lat: 32, at: 0.25, c: 'AS', scene: 'Cruzamos montañas altísimas. ¡Un reno estornudó y voló un copo gigante!' },
  { id: 'europa', name: 'Europa', lon: 15, lat: 50, at: 0.34, c: 'EU', scene: 'Muchísimas chimeneas con nieve. El trineo hace "tilín, tilín".' },
  { id: 'africa', name: 'África', lon: 20, lat: 5, at: 0.4, c: 'AF', scene: 'Una noche llena de estrellas: los renos se paran a mirarlas un ratito.' },
  { id: 'sudamerica', name: 'Sudamérica', lon: -60, lat: -22, at: 0.48, c: 'SA', scene: '¡Qué calor! Los renos descansan un toque a la sombra de un árbol.' },
  { id: 'norteamerica', name: 'Norteamérica', lon: -100, lat: 42, at: 0.62, c: 'NA', scene: 'Mucha nieve y muchas luces. ¡El trineo casi estaciona en un techo equivocado!' },
  { id: 'vuelta', name: 'el Polo Norte', lon: 0, lat: 88, at: 0.92, scene: '¡Misión cumplida! Volvemos a casa a tomar chocolate caliente.' },
]

/** Momento del viaje (0..1) para una hora de Argentina en Nochebuena. */
export function routeProgress({ d, h, min }: ArDate): number {
  const minutes = d === 24 ? (h - 19) * 60 + min : d === 25 ? (h + 5) * 60 + min : 0
  return Math.min(1, Math.max(0, minutes / 660))
}

/** Parada actual y la siguiente (con cuánto del tramo se hizo), para ubicar el trineo entre las dos. */
export function routeLeg(progress: number): { from: Stop; to: Stop; t: number } {
  let i = 0
  while (i < ROUTE.length - 1 && ROUTE[i + 1].at <= progress) i++
  const from = ROUTE[i]
  const to = ROUTE[Math.min(i + 1, ROUTE.length - 1)]
  const span = to.at - from.at
  return { from, to, t: span > 0 ? Math.min(1, (progress - from.at) / span) : 0 }
}

// ---------------------------------------------------------------- tu país

/** Lo que pasa con el país elegido (solo en pantalla, nunca se guarda). */
export function countryLine(name: string, stage: Stage, currentStop: Stop | null, continent?: Continent): Line {
  if (stage === 'nochebuena' && currentStop?.c && currentStop.c === continent) {
    return line('pais-cerca+nombre', 'narradora', `¡Papá Noel está pasando cerca de ${name}! Es un viaje de fantasía: no hace falta quedarse despierto.`)
  }
  if (stage === 'nochebuena') return line('pais-noche+nombre', 'narradora', `Desde ${name} lo seguimos. Cuando el trineo pase por esta parte del mundo, te avisamos acá.`)
  if (stage === 'navidad' || stage === 'descanso') return line('pais-gracias+nombre', 'papa-noel', `¡Gracias por acompañarnos desde ${name}! ¡Jo, jo, jo!`)
  return line('pais-hola+nombre', 'papa-noel', `¡Hola, ${name}! Desde acá en el Polo Norte te mando un saludo enorme.`)
}

export const FANTASY_NOTE = 'Es un recorrido de fantasía: no es la ubicación real de nadie y no usa GPS.'
