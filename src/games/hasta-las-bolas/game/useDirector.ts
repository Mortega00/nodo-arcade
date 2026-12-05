import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { beatTiming, readingMs } from '../../../arcade/dialogue'
import { choiceById, choosingTableau, coldOpen, introTableau, story } from './script'
import { loadProgress, saveProgress, type Progress } from './progress'
import type { Beat, ChoiceId, Phase } from './types'

type State = {
  phase: Phase
  choiceId: ChoiceId | null
  beatIndex: number
  progress: Progress
  /** Congela la escena (QA / ajuste de animaciones con ?beat=). */
  frozen: boolean
}

type Action =
  | { type: 'start' }
  | { type: 'advance' }
  | { type: 'skip' }
  | { type: 'choose'; id: ChoiceId }
  | { type: 'again' }
  | { type: 'toggle-mute' }

function sequence(state: State): Beat[] {
  if (state.phase === 'story') return story
  if (state.phase === 'coldopen') return coldOpen
  if (state.phase === 'action' && state.choiceId) return choiceById[state.choiceId].beats
  return []
}

function finish(state: State): State {
  // La intro breve se ve en cada partida nueva; la presentación del elenco, solo la primera vez.
  if (state.phase === 'story') {
    return state.progress.seenColdOpen
      ? { ...state, phase: 'choosing', beatIndex: 0 }
      : { ...state, phase: 'coldopen', beatIndex: 0 }
  }
  if (state.phase === 'coldopen') {
    return { ...state, phase: 'choosing', beatIndex: 0, progress: { ...state.progress, seenColdOpen: true } }
  }
  if (state.phase === 'action' && state.choiceId) {
    const endings = state.progress.endings.includes(state.choiceId)
      ? state.progress.endings
      : [...state.progress.endings, state.choiceId]
    return { ...state, phase: 'ending', beatIndex: 0, progress: { ...state.progress, endings } }
  }
  return state
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'start':
      // Solo desde la pantalla de START: "Probá otra locura" vuelve a las decisiones, nunca a la intro.
      if (state.phase !== 'intro') return state
      return { ...state, phase: 'story', beatIndex: 0 }
    case 'advance': {
      const beats = sequence(state)
      if (!beats.length) return state
      return state.beatIndex + 1 < beats.length ? { ...state, beatIndex: state.beatIndex + 1 } : finish(state)
    }
    case 'skip':
      return finish(state)
    case 'choose':
      if (state.phase !== 'choosing') return state
      return { ...state, phase: 'action', choiceId: action.id, beatIndex: 0 }
    case 'again':
      return { ...state, phase: 'choosing', choiceId: null, beatIndex: 0, frozen: false }
    case 'toggle-mute':
      return { ...state, progress: { ...state.progress, muted: !state.progress.muted } }
  }
}

function initialState(): State {
  const progress = loadProgress()
  const base: State = { phase: 'intro', choiceId: null, beatIndex: 0, progress, frozen: false }
  // Atajos de QA: ?final=perreo  ·  ?beat=perreo:2  ·  ?beat=intro:1  ·  ?beat=historia:0  ·  ?fase=elegir
  const params = new URLSearchParams(window.location.search)
  const final = params.get('final') as ChoiceId | null
  if (final && choiceById[final]) return { ...base, phase: 'ending', choiceId: final }
  const beat = params.get('beat')
  if (beat) {
    const [id, index] = beat.split(':') as [ChoiceId | 'intro' | 'historia', string]
    if (id === 'historia') return { ...base, phase: 'story', beatIndex: Number(index) || 0, frozen: true }
    if (id === 'intro') return { ...base, phase: 'coldopen', beatIndex: Number(index) || 0, frozen: true }
    if (choiceById[id]) return { ...base, phase: 'action', choiceId: id, beatIndex: Number(index) || 0, frozen: true }
  }
  if (params.get('fase') === 'elegir') return { ...base, phase: 'choosing' }
  return base
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Tiempos de un momento: la acción escrita en el guion, la lectura de lo que dice (narración + diálogo),
 * los viajes de los personajes (la animación importante) y la pausa cómica. Ver src/arcade/dialogue.ts.
 */
export function timingOf(beat: Beat, reduced = false) {
  const read = readingMs([beat.caption, beat.say?.text])
  const travels = Object.values(beat.cast).map(cue => cue?.travel ?? 0)
  const lock = Math.max(0, ...travels)
  if (reduced) {
    // Sin animaciones largas: manda la lectura (que nunca se acorta), con un piso para ver la escena.
    return beatTiming({ action: Math.max(1100, beat.duration * 0.6), read, pause: beat.pause })
  }
  return beatTiming({ action: beat.duration, read, lock, pause: beat.pause })
}

export function useDirector() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const beats = sequence(state)

  const beat: Beat = useMemo(() => {
    if (state.phase === 'intro') return introTableau
    if (state.phase === 'choosing') return choosingTableau
    if (state.phase === 'ending' && state.choiceId) return choiceById[state.choiceId].ending.tableau
    return beats[state.beatIndex] ?? choosingTableau
  }, [state.phase, state.choiceId, state.beatIndex, beats])

  const timing = useMemo(() => timingOf(beat, prefersReducedMotion()), [beat])
  const startedAt = useRef(0)
  const pending = useRef(0)

  useEffect(() => {
    startedAt.current = performance.now()
    window.clearTimeout(pending.current)
    if (state.frozen || !beat.duration) return
    const timer = window.setTimeout(() => dispatch({ type: 'advance' }), timing.total)
    return () => window.clearTimeout(timer)
  }, [beat, state.frozen, timing])

  useEffect(() => () => window.clearTimeout(pending.current), [])
  useEffect(() => saveProgress(state.progress), [state.progress])

  /** "Siguiente": avanza ya, salvo que una animación importante siga en curso (entonces, apenas termina). */
  const next = useCallback(() => {
    const left = timing.lock - (performance.now() - startedAt.current)
    window.clearTimeout(pending.current)
    if (left <= 0) dispatch({ type: 'advance' })
    else pending.current = window.setTimeout(() => dispatch({ type: 'advance' }), left)
  }, [timing])

  return {
    ...state,
    beat,
    beatCount: beats.length,
    beatTotal: timing.total,
    choice: state.choiceId ? choiceById[state.choiceId] : null,
    start: useCallback(() => dispatch({ type: 'start' }), []),
    next,
    skip: useCallback(() => { window.clearTimeout(pending.current); dispatch({ type: 'skip' }) }, []),
    choose: useCallback((id: ChoiceId) => dispatch({ type: 'choose', id }), []),
    again: useCallback(() => dispatch({ type: 'again' }), []),
    toggleMute: useCallback(() => dispatch({ type: 'toggle-mute' }), []),
  }
}
