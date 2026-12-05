import type { Character } from './types'

/** Precarga y decodifica todas las imágenes de un elenco (evita el "pop" del primer cuadro). */
export function preloadCharacters(characters: Character[]): void {
  const urls = new Set<string>()
  for (const character of characters) {
    for (const pose of Object.values(character.poses)) {
      if (pose.kind === 'parts') pose.parts.forEach(part => urls.add(part.src))
      else urls.add(pose.src)
    }
  }
  urls.forEach(url => { const img = new Image(); img.src = url; img.decode?.().catch(() => {}) })
}
