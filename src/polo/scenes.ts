import exteriorManifest from './assets/escenas/exterior/manifest.json'
import oficinaManifest from './assets/escenas/oficina/manifest.json'
import tallerManifest from './assets/escenas/taller/manifest.json'

/*
 * Escenarios del Polo Norte (pack de Work, npm run art -- --juego donde-anda): fondo 1920×1080 y capas
 * recortadas a su caja útil, con su posición en el lienzo. Las escenas dibujan las capas en el orden de
 * INVENTARIO.json (de atrás hacia adelante) y meten a los personajes animados entre ellas.
 * Solo se descargan las imágenes que una escena pinta: acá hay URLs, no imágenes.
 */
export type Rect = { x: number; y: number; w: number; h: number }
export type SceneArt = { id: string; bg: string; layers: Record<string, Rect & { src: string }> }

const urls = import.meta.glob('./assets/escenas/*/*.webp', { eager: true, import: 'default' }) as Record<string, string>

function scene(id: string, manifest: { layers: Record<string, Rect> }): SceneArt {
  const src = (name: string) => {
    const url = urls[`./assets/escenas/${id}/${name}.webp`]
    if (!url) throw new Error(`Falta la capa ${id}/${name}`)
    return url
  }
  return {
    id,
    bg: src('fondo'),
    layers: Object.fromEntries(Object.entries(manifest.layers).map(([name, rect]) => [name, { ...rect, src: src(name) }])),
  }
}

export const oficina = scene('oficina', oficinaManifest)
export const taller = scene('taller', tallerManifest)
export const exterior = scene('exterior', exteriorManifest)

/** Todas las imágenes de una escena (para precargarlas antes de mostrarla). */
export function sceneUrls(art: SceneArt, only?: string[]): string[] {
  return [art.bg, ...Object.entries(art.layers).filter(([name]) => !only || only.includes(name)).map(([, layer]) => layer.src)]
}

export function preloadScene(art: SceneArt, only?: string[]) {
  for (const url of sceneUrls(art, only)) { const img = new Image(); img.src = url; img.decode?.().catch(() => {}) }
}
