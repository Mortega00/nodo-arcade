import { useEffect, useRef } from 'react'
import { play, speak, stopVoice, unlockAudio } from './audio'
import type { Line } from './narration'

/**
 * Pone voz a la línea del guion que está en pantalla: cuando cambia, corta la anterior y reproduce la nueva
 * (si tiene archivo grabado) y su efecto. El subtítulo lo dibuja la escena, siempre, haya sonido o no.
 * Al desmontar la escena, la voz se corta: nunca quedan dos narraciones superpuestas.
 */
export function useLine(current: Line | null | undefined, active = true) {
  const id = active ? current?.id ?? null : null
  const sfx = active ? current?.sfx : undefined
  useEffect(() => {
    if (!id) return
    speak(id)
    if (sfx) play(sfx)
  }, [id, sfx])
  // En pausa la voz se calla; al seguir, la línea vuelve a empezar.
  useEffect(() => { if (!active) stopVoice() }, [active])
  useEffect(() => () => stopVoice(), [])
}

/**
 * Partitura con pausa: llama a onStep(i) al empezar cada paso y a onDone al final. Con `paused` se congela
 * donde está (guarda cuánto faltaba del paso) y al soltar sigue desde ahí. Se reinicia si cambia `steps`.
 * (Copia local de useTimeline para no tocar el motor compartido con el juego 1.)
 */
export function useScore(steps: readonly number[], onStep: (index: number) => void, onDone: () => void, { active = true, paused = false } = {}) {
  const pos = useRef({ index: -1, left: 0 })
  const cb = useRef({ onStep, onDone })
  useEffect(() => { cb.current = { onStep, onDone } })
  useEffect(() => { pos.current = { index: -1, left: 0 } }, [steps])
  useEffect(() => {
    if (!active || paused) return
    const timers: number[] = []
    let startedAt = performance.now()
    const run = (index: number, firstMs?: number) => {
      if (index >= steps.length) { cb.current.onDone(); return }
      if (firstMs === undefined) cb.current.onStep(index)
      const ms = firstMs ?? steps[index]
      pos.current = { index, left: ms }
      startedAt = performance.now()
      timers.push(window.setTimeout(() => run(index + 1), ms))
    }
    const { index, left } = pos.current
    if (index < 0) run(0)
    else run(index, left)
    return () => {
      timers.forEach(window.clearTimeout)
      const p = pos.current
      p.left = Math.max(0, p.left - (performance.now() - startedAt))
    }
  }, [steps, active, paused])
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
