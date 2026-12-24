import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cameraTransform, STAGE_H, STAGE_W, type Camera, type Nudge } from './camera'
export type { Camera } from './camera'
import type { SceneArt } from './scenes'
import './stage.css'

/*
 * Escenario con cámara para los lugares del Polo Norte (1920×1080, el lienzo de Work).
 *
 * El mundo se dibuja siempre en coordenadas del lienzo; la cámara decide qué parte se ve:
 *   · base: cubre la pantalla (como background-size: cover), así nunca quedan bordes vacíos,
 *   · `focus`: el punto que queremos en el centro, con `zoom` (1 = cover),
 *   · `nudge`: corrimiento en fracción de pantalla (para dejar lugar a una tarjeta o a un subtítulo),
 *   · el encuadre nunca se sale del lienzo (se recorta contra los bordes).
 * Los cambios de cámara son transiciones de transform (barato en celulares). Con movimiento reducido, corte.
 */
type Props = {
  camera: Camera
  nudge?: Nudge
  /** Duración del movimiento de cámara (ms). 0 = corte. */
  ms?: number
  className?: string
  children: ReactNode
  label?: string
  /** Congela la cámara donde está (en pausa): no sigue viajando hasta que se suelta. */
  frozen?: boolean
}

export function Stage({ camera, nudge, ms = 1400, className = '', children, label, frozen = false }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  // En pausa se lee dónde está la cámara en ese instante (a mitad de un viaje) y se queda ahí.
  const [held, setHeld] = useState<string | null>(null)
  useLayoutEffect(() => {
    setHeld(frozen && world.current ? getComputedStyle(world.current).transform : null)
  }, [frozen])
  const [view, setView] = useState(() => ({ w: typeof window === 'undefined' ? 390 : window.innerWidth, h: typeof window === 'undefined' ? 844 : window.innerHeight }))
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setView({ w: el.clientWidth || window.innerWidth, h: el.clientHeight || window.innerHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const { s, tx, ty } = cameraTransform(camera, view, nudge)
  const style = (held && held !== 'none'
    ? { transform: held, transitionDuration: '0ms' }
    : { transform: `translate3d(${tx}px, ${ty}px, 0) scale(${s})`, transitionDuration: `${ms}ms` }) as CSSProperties
  return (
    <div ref={ref} className={`stage ${className}`} role={label ? 'img' : undefined} aria-label={label}>
      <div ref={world} className="stage__world" style={style}>{children}</div>
    </div>
  )
}

/** El fondo opaco de una escena. */
export function Backdrop({ art }: { art: SceneArt }) {
  return <img className="stage__bg" src={art.bg} alt="" width={STAGE_W} height={STAGE_H} draggable={false} />
}

/** Una capa de Work en su lugar del lienzo. */
export function Layer({ art, name, className = '', style }: { art: SceneArt; name: string; className?: string; style?: CSSProperties }) {
  const layer = art.layers[name]
  if (!layer) return null
  return (
    <img
      className={`stage__layer layer--${name} ${className}`}
      src={layer.src}
      alt=""
      draggable={false}
      decoding="async"
      style={{ left: layer.x, top: layer.y, width: layer.w, height: layer.h, ...style }}
    />
  )
}

/** Un elemento ubicado en coordenadas del lienzo (personajes, sobres, chispas). */
export function At({ rect, className = '', children, style }: { rect: { left: number; top: number; width?: number; height?: number }; className?: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className={`stage__at ${className}`} style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height, ...style }}>
      {children}
    </div>
  )
}
