/*
 * Calendario navideño de los juegos infantiles. Hora de Argentina (America/Argentina/Buenos_Aires),
 * calculada en el dispositivo con el reloj local: no se consulta ningún servidor.
 *
 *   cartas      7 ene – 10 dic   llegan cartas a la oficina (fuera de temporada: "ya preparamos la próxima")
 *   regalos    11 – 17 dic       el taller arma y envuelve regalos
 *   trineo     18 – 22 dic       se revisa el trineo y los renos practican
 *   listo      23 dic – 24 dic 18:59   ¡todo listo!
 *   nochebuena 24 dic 19:00 – 25 dic 5:59   empieza el recorrido de fantasía
 *   navidad    25 dic 6:00 – 23:59  Papá Noel volvió y festeja
 *   descanso   26 dic – 6 ene    todos descansan (y los renos duermen la siesta)
 *
 * Nochebuena es el 24 de diciembre a la noche; Navidad, el 25. El cambio de año se maneja solo:
 * enero cae en "descanso" (hasta Reyes) y después vuelve a "cartas".
 *
 * QA: ?fecha=2026-12-24T21:00 simula ese momento (hora argentina).
 */
export type Stage = 'cartas' | 'regalos' | 'trineo' | 'listo' | 'nochebuena' | 'navidad' | 'descanso'

/** Fecha y hora "de pared" en Argentina. */
export type ArDate = { y: number; m: number; d: number; h: number; min: number }

const ZONE = 'America/Argentina/Buenos_Aires'

export function argentinaDate(date: Date = new Date()): ArDate {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value ?? 0)
  return { y: get('year'), m: get('month'), d: get('day'), h: get('hour') % 24, min: get('minute') }
}

/** "2026-12-24T21:00" → fecha de pared (sin zona: se interpreta como hora argentina). */
export function parseArDate(text: string): ArDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(text.trim())
  if (!match) return null
  const [, y, m, d, h = '12', min = '0'] = match
  const value = { y: +y, m: +m, d: +d, h: +h, min: +min }
  return value.m >= 1 && value.m <= 12 && value.d >= 1 && value.d <= 31 && value.h < 24 && value.min < 60 ? value : null
}

/** Ahora, en Argentina (o la fecha simulada con ?fecha=). */
export function now(): ArDate {
  const forced = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('fecha') : null
  return (forced && parseArDate(forced)) || argentinaDate()
}

export function stageOf({ m, d, h }: ArDate): Stage {
  if (m === 1 && d <= 6) return 'descanso'
  if (m !== 12) return 'cartas'
  if (d <= 10) return 'cartas'
  if (d <= 17) return 'regalos'
  if (d <= 22) return 'trineo'
  if (d === 23 || (d === 24 && h < 19)) return 'listo'
  if (d === 24 || (d === 25 && h < 6)) return 'nochebuena'
  if (d === 25) return 'navidad'
  return 'descanso'
}

/** Días que faltan para el 24 de diciembre (0 el mismo 24; cuenta hasta el próximo si ya pasó). */
export function daysToNochebuena({ y, m, d }: ArDate): number {
  const today = Date.UTC(y, m - 1, d)
  let target = Date.UTC(y, 11, 24)
  if (today > target) target = Date.UTC(y + 1, 11, 24)
  return Math.round((target - today) / 86_400_000)
}

/** Ya pasó Nochebuena (es de noche el 24, o 25, o después, hasta Reyes). */
export const afterNochebuena = (stage: Stage) => stage === 'nochebuena' || stage === 'navidad' || stage === 'descanso'
