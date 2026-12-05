import type { ChoiceId } from './types'

const KEY = 'papa-noel-hasta-las-bolas:v1'

export type Progress = { endings: ChoiceId[]; seenColdOpen: boolean; muted: boolean }

const empty: Progress = { endings: [], seenColdOpen: false, muted: false }

export function loadProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? { ...empty, ...(JSON.parse(raw) as Partial<Progress>) } : empty
  } catch {
    return empty
  }
}

export function saveProgress(progress: Progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress))
  } catch {
    // Modo privado o almacenamiento lleno: el juego sigue funcionando sin memoria.
  }
}
