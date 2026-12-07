// La carta vive SOLO en la memoria de esta pestaña (estado de React). No se guarda en el navegador,
// no se manda a ningún servidor y se borra al recargar o cerrar. La firma es opcional y es solo un nombre de
// pila o un apodo corto: no se pide apellido, edad, dirección, escuela, ubicación ni correo.
// Todo lo que se escribe se muestra como texto (React lo escapa): nunca se interpreta como HTML.

export type StickerKind = 'estrella' | 'campana' | 'arbol' | 'corazon' | 'copo' | 'baston' | 'regalo' | 'luna'

export type PlacedSticker = { id: number; kind: StickerKind; x: number; y: number; rot: number }

/**
 * `signature`: cómo firma el chico (opcional). Vacío = carta sin nombre.
 * `symbolic`: el "saludo mágico" para familias que prefieren no escribir nada personal (ver SALUDO_MAGICO).
 */
export type Letter = { text: string; stickers: PlacedSticker[]; signature: string; symbolic?: boolean }

export const stickerKinds: StickerKind[] = ['estrella', 'campana', 'arbol', 'corazon', 'copo', 'baston', 'regalo', 'luna']

export const stickerNames: Record<StickerKind, string> = {
  estrella: 'estrella', campana: 'campanita', arbol: 'arbolito', corazon: 'corazón',
  copo: 'copo de nieve', baston: 'bastón de caramelo', regalo: 'regalo', luna: 'luna',
}

export const emptyLetter: Letter = { text: '', stickers: [], signature: '' }

/**
 * Alternativa para familias: mandar la carta mágica sin escribir deseos ni nada personal. Es un saludo
 * general (igual para todos) con dos stickers; recorre el mismo camino (sobre, buzón, viaje, oficina) y
 * abre el mapa igual que una carta escrita. Se puede firmar o no.
 */
export const SALUDO_MAGICO = '¡Hola, Papá Noel! Te mando un saludo mágico, lleno de cariño navideño.'
export function symbolicLetter(signature = ''): Letter {
  return {
    text: SALUDO_MAGICO,
    stickers: [{ id: 1, kind: 'estrella', x: 80, y: 14, rot: 8 }, { id: 2, kind: 'corazon', x: 16, y: 88, rot: -10 }],
    signature,
    symbolic: true,
  }
}

export const MAX_CHARS = 600
export const MAX_SIGNATURE = 18
export const MAX_STICKERS = 10

/** Para empezar: frases abiertas (nadie tiene que decir que "se portó bien"). Se suman como renglón. */
export const starters = [
  'Esta Navidad me gustaría contarte que…',
  'Mi deseo es…',
  'Este año aprendí…',
  'Te quiero dar las gracias por…',
]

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
  [80, 14], [86, 66], [86, 50], [12, 24], [50, 92], [86, 84], [14, 56], [70, 8], [30, 8], [88, 30],
]

export function placeSticker(letter: Letter, kind: StickerKind): Letter {
  if (letter.stickers.length >= MAX_STICKERS) return letter
  const used = new Set(letter.stickers.map(s => `${s.x},${s.y}`))
  const [x, y] = spots.find(([sx, sy]) => !used.has(`${sx},${sy}`)) ?? [50 + Math.random() * 30 - 15, 90]
  const id = Math.max(0, ...letter.stickers.map(s => s.id)) + 1
  return { ...letter, stickers: [...letter.stickers, { id, kind, x, y, rot: Math.round(Math.random() * 30 - 15) }] }
}

/** Suma una frase para empezar en un renglón nuevo (sin viñeta), con un espacio para seguirla. */
export function addStarter(letter: Letter, starter: string): Letter {
  const text = letter.text.trim() ? `${letter.text.replace(/\s+$/, '')}\n${starter} ` : `${starter} `
  return { ...letter, text: text.slice(0, MAX_CHARS) }
}

export function addWish(letter: Letter, wish: string): Letter {
  const line = `• ${wish}`
  const text = letter.text.trim() ? `${letter.text.replace(/\s+$/, '')}\n${line}` : line
  return { ...letter, text: text.slice(0, MAX_CHARS) }
}

/** Caracteres de control, de formato o invisibles (saltos, marcas de dirección, espacios de ancho cero). */
function isHidden(code: number): boolean {
  return code < 0x20 || (code >= 0x7f && code <= 0x9f) || (code >= 0x200b && code <= 0x200f) || (code >= 0x2028 && code <= 0x202e) || (code >= 0x2066 && code <= 0x2069) || code === 0xfeff
}

/**
 * La firma mientras se escribe: sin caracteres de control ni invisibles, sin saltos ni espacios dobles,
 * con tope de largo. No hace falta sacar "<" o ">": se muestra siempre como texto, nunca como HTML.
 */
export function cleanSignature(raw: string): string {
  const visible = [...raw].filter(ch => !isHidden(ch.codePointAt(0) ?? 0)).join('')
  return [...visible.replace(/\s+/g, ' ').replace(/^\s+/, '')].slice(0, MAX_SIGNATURE).join('')
}

/** El nombre con el que firmó (o '' si no firmó), listo para los diálogos y el sobre. */
export function signatureName(letter: Letter): string {
  return cleanSignature(letter.signature).trim()
}
