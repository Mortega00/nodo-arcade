import { useCallback, useEffect, useRef, useState } from 'react'
import type { Line } from '../../carta/narration'

/*
 * "Estacionar el trineo": el reno trota hacia el trineo y hay que frenarlo sobre la marca del piso.
 *
 * Cada vuelta es UN intento. Al tocar "¡Frená!" el reno se queda donde está y se mide contra la marca:
 *   hit   — su centro quedó dentro de la marca (± window): ¡justo!
 *   early — frenó antes de llegar
 *   late  — se pasó (o nadie lo frenó y siguió de largo)
 * Intentos y aciertos se cuentan por separado, y el final depende de los aciertos reales: nunca se festeja
 * como acierto algo que no lo fue. Con movimiento reducido el reno igual avanza (es el juego), sin trote.
 */
export type ParkResult = 'early' | 'hit' | 'late'
export type Parking = {
  /** Actor que se mueve (id en `actors`). */
  actor: string
  /** El reno va de `from` a `to` (x del lienzo, hacia el trineo) y la marca está centrada en `spot`. */
  from: number
  to: number
  spot: number
  /** Tolerancia a cada lado de la marca. */
  window: number
  ground: number
  /** Duración de cada vuelta (ms): una por intento. */
  rounds: number[]
  results: Record<ParkResult, Line>
  /** Frase final según los aciertos: ends[0] … ends[rounds.length]. */
  ends: Line[]
}

export function judge(x: number, p: Pick<Parking, 'spot' | 'window' | 'from' | 'to'>): ParkResult {
  if (Math.abs(x - p.spot) <= p.window) return 'hit'
  // Avanza de `from` hacia `to`: todavía del lado de `from` = frenó antes.
  return Math.sign(x - p.spot) === Math.sign(p.from - p.spot) ? 'early' : 'late'
}

export function useParking(p: Parking | undefined, playing: boolean) {
  const [results, setResults] = useState<ParkResult[]>([])
  const [x, setX] = useState(p?.from ?? 0)
  const [running, setRunning] = useState(false)
  const run = useRef({ start: 0, raf: 0 })
  const round = results.length
  const total = p?.rounds.length ?? 0

  // Cada vuelta arranca sola: la primera enseguida, las demás después de mostrar cómo salió la anterior.
  useEffect(() => {
    if (!p || !playing || running || round >= total) return
    const t = window.setTimeout(() => {
      setX(p.from)
      run.current.start = performance.now()
      setRunning(true)
    }, round === 0 ? 500 : 1900)
    return () => window.clearTimeout(t)
  }, [p, playing, running, round, total])

  const at = useCallback((now: number) => {
    if (!p) return 0
    const k = Math.min(1, Math.max(0, (now - run.current.start) / p.rounds[round]))
    return p.from + (p.to - p.from) * k
  }, [p, round])

  useEffect(() => {
    if (!p || !running) return
    const tick = (now: number) => {
      const nx = at(now)
      setX(nx)
      // Nadie lo frenó: siguió de largo.
      if (nx === p.to) { setRunning(false); setResults(list => [...list, 'late']); return }
      run.current.raf = requestAnimationFrame(tick)
    }
    run.current.raf = requestAnimationFrame(tick)
    const r = run.current
    return () => cancelAnimationFrame(r.raf)
  }, [p, running, at])

  const brake = useCallback((): ParkResult | null => {
    if (!p || !running) return null
    cancelAnimationFrame(run.current.raf)
    const nx = at(performance.now())
    const result = judge(nx, p)
    setX(nx)
    setRunning(false)
    setResults(list => [...list, result])
    return result
  }, [p, running, at])

  const reset = useCallback(() => {
    setResults([])
    setRunning(false)
    if (p) setX(p.from)
  }, [p])

  return {
    x,
    running,
    results,
    round,
    total,
    hits: results.filter(r => r === 'hit').length,
    last: results.at(-1) ?? null,
    finished: total > 0 && round >= total,
    brake,
    reset,
  }
}
