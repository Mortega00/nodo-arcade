import { useEffect, useState } from 'react'

const query = '(prefers-reduced-motion: reduce)'

/** true cuando la persona pidió menos movimiento en su sistema. Reacciona si cambia en vivo. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

/**
 * Corre una lista de pasos con tiempos (una "partitura"): llama a onStep(i) al empezar cada paso
 * y a onDone al terminar. Se cancela solo al desmontar o si cambian las dependencias.
 */
export function useTimeline(steps: readonly number[], onStep: (index: number) => void, onDone: () => void, active = true) {
  useEffect(() => {
    if (!active) return
    const timers: number[] = []
    let at = 0
    steps.forEach((ms, index) => {
      timers.push(window.setTimeout(() => onStep(index), at))
      at += ms
    })
    timers.push(window.setTimeout(onDone, at))
    return () => timers.forEach(window.clearTimeout)
    // Los callbacks se leen al programar; la partitura se reinicia solo si cambia `steps` o `active`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps, active])
}
