// La carta vive SOLO en la memoria de esta pestaña (estado de React). No se guarda en el navegador,
// no se manda a ningún servidor y se borra al recargar o cerrar. No se pide nombre ni ningún dato personal.

export type StickerKind = 'estrella' | 'campana' | 'arbol' | 'corazon' | 'copo' | 'baston' | 'regalo' | 'luna'

export type PlacedSticker = { id: number; kind: StickerKind; x: number; y: number; rot: number }

export type Letter = { text: string; stickers: PlacedSticker[] }

export const stickerKinds: StickerKind[] = ['estrella', 'campana', 'arbol', 'corazon', 'copo', 'baston', 'regalo', 'luna']

export const stickerNames: Record<StickerKind, string> = {
  estrella: 'estrella', campana: 'campanita', arbol: 'arbolito', corazon: 'corazón',
  copo: 'copo de nieve', baston: 'bastón de caramelo', regalo: 'regalo', luna: 'luna',
}

export const emptyLetter: Letter = { text: '', stickers: [] }

export const MAX_CHARS = 600
export const MAX_STICKERS = 10

/** Ideas para pedir: se suman como renglón a la carta. Pensadas para todas las familias. */
export const wishIdeas = [
  'Un abrazo gigante para mi familia',
  'Una pelota',
  'Un libro de cuentos',
  'Lápices de colores',
  'Una bici',
  'Un peluche',
  'Que todos estemos juntos',
  'Un juego para compartir',
]

/** Lugares libres del margen (en % de la carta) donde caen los stickers nuevos. */
const spots: [number, number][] = [
  [80, 14], [16, 88], [86, 50], [12, 24], [50, 92], [86, 84], [14, 56], [70, 8], [30, 8], [88, 30],
]

export function placeSticker(letter: Letter, kind: StickerKind): Letter {
  if (letter.stickers.length >= MAX_STICKERS) return letter
  const used = new Set(letter.stickers.map(s => `${s.x},${s.y}`))
  const [x, y] = spots.find(([sx, sy]) => !used.has(`${sx},${sy}`)) ?? [50 + Math.random() * 30 - 15, 90]
  const id = Math.max(0, ...letter.stickers.map(s => s.id)) + 1
  return { ...letter, stickers: [...letter.stickers, { id, kind, x, y, rot: Math.round(Math.random() * 30 - 15) }] }
}

export function addWish(letter: Letter, wish: string): Letter {
  const line = `• ${wish}`
  const text = letter.text.trim() ? `${letter.text.replace(/\s+$/, '')}\n${line}` : line
  return { ...letter, text: text.slice(0, MAX_CHARS) }
}
