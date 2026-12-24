import { useCallback, useEffect, useRef, useState } from 'react'
import { play, speak, stopVoice, unlockAudio } from './audio'
import type { Line } from './narration'

/**
 * Pone voz a la línea del guion que está en pantalla: cuando cambia, corta la anterior y reproduce la nueva
 * (si tiene archivo grabado) y su efecto. El subtítulo lo dibuja la escena, siempre, haya sonido o no.
 * Al desmontar la escena, la voz se corta: nunca quedan dos narraciones superpuestas.
 */
export function useLine(current: Line | null | undefined, active = true, again = 0) {
  const id = active ? current?.id ?? null : null
  const sfx = active ? current?.sfx : undefined
  useEffect(() => {
    if (!id) return
    speak(id)
    if (sfx) play(sfx)
  }, [id, sfx, again])
  // En pausa la voz se calla; al seguir, la línea vuelve a empezar.
  useEffect(() => { if (!active) stopVoice() }, [active])
  useEffect(() => () => stopVoice(), [])
}

/**
 * Partitura con pausa: llama a onStep(i) al empezar cada paso y a onDone al final. Con `paused` se congela
 * donde está (guarda cuánto faltaba del paso) y al soltar sigue desde ahí. Se reinicia si cambia `steps`.
 * Devuelve dos controles para quien está leyendo:
 *   next   — pasa ya al paso siguiente (o saltea varios), sin esperar el temporizador,
 *   replay — vuelve a empezar el paso actual con su duración completa.
 * (Copia local de useTimeline para no tocar el motor compartido con el juego 1.)
 */
export function useScore(steps: readonly number[], onStep: (index: number) => void, onDone: () => void, { active = true, paused = false } = {}) {
  const pos = useRef({ index: -1, left: 0, startedAt: 0 })
  const cb = useRef({ onStep, onDone })
  const [nudge, setNudge] = useState(0)
  useEffect(() => { cb.current = { onStep, onDone } })
  useEffect(() => { pos.current = { index: -1, left: 0, startedAt: 0 } }, [steps])
  useEffect(() => {
    if (!active || paused) return
    const timers: number[] = []
    const run = (index: number, firstMs?: number) => {
      if (index >= steps.length) { cb.current.onDone(); return }
      if (firstMs === undefined) cb.current.onStep(index)
      const ms = firstMs ?? steps[index]
      pos.current = { index, left: ms, startedAt: performance.now() }
      timers.push(window.setTimeout(() => run(index + 1), ms))
    }
    const { index, left } = pos.current
    if (index < 0) run(0)
    else run(index, left)
    return () => {
      timers.forEach(window.clearTimeout)
      const p = pos.current
      p.left = Math.max(0, p.left - (performance.now() - p.startedAt))
      p.startedAt = performance.now()
    }
  }, [steps, active, paused, nudge])
  const restartWith = useCallback((left: (index: number) => number, skip = 0) => {
    const p = pos.current
    if (p.index < 0) return
    p.index = Math.min(p.index + skip, steps.length - 1)
    p.left = left(p.index)
    p.startedAt = performance.now()
    setNudge(n => n + 1)
  }, [steps])
  /** Pasa ya al paso siguiente; con `count` > 1 saltea pasos (sin llamar a onStep de los salteados). */
  const next = useCallback((count = 1) => restartWith(() => 0, Math.max(0, count - 1)), [restartWith])
  const replay = useCallback(() => restartWith(index => steps[index]), [restartWith, steps])
  return { next, replay }
}

/** Nada suena antes de que la persona toque algo: el primer gesto (toque, clic o tecla) habilita el audio. */
export function useFirstGestureAudio() {
  useEffect(() => {
    const first = () => unlockAudio()
    window.addEventListener('pointerdown', first, { once: true, capture: true })
    window.addEventListener('keydown', first, { once: true, capture: true })
    return () => {
      window.removeEventListener('pointerdown', first, { capture: true })
      window.removeEventListener('keydown', first, { capture: true })
    }
  }, [])
}
