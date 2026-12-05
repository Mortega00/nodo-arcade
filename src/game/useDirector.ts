import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { choiceById, choosingTableau, coldOpen, introTableau } from './script'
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
  if (state.phase === 'coldopen') return coldOpen
  if (state.phase === 'action' && state.choiceId) return choiceById[state.choiceId].beats
  return []
}

function finish(state: State): State {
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
      if (state.phase !== 'intro') return state
      return state.progress.seenColdOpen
        ? { ...state, phase: 'choosing', beatIndex: 0 }
        : { ...state, phase: 'coldopen', beatIndex: 0 }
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
  // Atajos de QA: ?final=perreo  ·  ?beat=perreo:2  ·  ?fase=elegir
  const params = new URLSearchParams(window.location.search)
  const final = params.get('final') as ChoiceId | null
  if (final && choiceById[final]) return { ...base, phase: 'ending', choiceId: final }
  const beat = params.get('beat')
  if (beat) {
    const [id, index] = beat.split(':') as [ChoiceId | 'intro', string]
    if (id === 'intro') return { ...base, phase: 'coldopen', beatIndex: Number(index) || 0, frozen: true }
    if (choiceById[id]) return { ...base, phase: 'action', choiceId: id, beatIndex: Number(index) || 0, frozen: true }
  }
  if (params.get('fase') === 'elegir') return { ...base, phase: 'choosing' }
  return base
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useDirector() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const beats = sequence(state)

  const beat: Beat = useMemo(() => {
    if (state.phase === 'intro') return introTableau
    if (state.phase === 'choosing') return choosingTableau
    if (state.phase === 'ending' && state.choiceId) return choiceById[state.choiceId].ending.tableau
    return beats[state.beatIndex] ?? choosingTableau
  }, [state.phase, state.choiceId, state.beatIndex, beats])

  useEffect(() => {
    if (state.frozen || !beat.duration) return
    const duration = prefersReducedMotion() ? Math.max(1100, beat.duration * 0.6) : beat.duration
    const timer = window.setTimeout(() => dispatch({ type: 'advance' }), duration)
    return () => window.clearTimeout(timer)
  }, [beat, state.frozen])

  useEffect(() => saveProgress(state.progress), [state.progress])

  return {
    ...state,
    beat,
    beatCount: beats.length,
    choice: state.choiceId ? choiceById[state.choiceId] : null,
    start: useCallback(() => dispatch({ type: 'start' }), []),
    skip: useCallback(() => dispatch({ type: 'skip' }), []),
    choose: useCallback((id: ChoiceId) => dispatch({ type: 'choose', id }), []),
    again: useCallback(() => dispatch({ type: 'again' }), []),
    toggleMute: useCallback(() => dispatch({ type: 'toggle-mute' }), []),
  }
}
