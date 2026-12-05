import { useEffect, useState, type CSSProperties } from 'react'
import type { CharacterId } from '../game/types'
import { getPose, type Clip } from './registry'

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Índice del cuadro activo (el componente se remonta con cada estado, así arranca en 0). Respeta la duración de cada cuadro; con movimiento reducido queda en el primero. */
function useFrameIndex(clip: Clip, frozen: boolean) {
  // Sin animación (movimiento reducido o escena congelada) un clip de una sola vez muestra su cuadro final.
  const [index, setIndex] = useState(() => (!clip.loop && (frozen || reducedMotion()) ? clip.frames.length - 1 : 0))
  useEffect(() => {
    if (frozen || clip.frames.length < 2 || reducedMotion()) return
    let current = 0
    let timer = 0
    const tick = () => {
      const next = current + 1
      if (next >= clip.frames.length && !clip.loop) return
      current = next % clip.frames.length
      setIndex(current)
      timer = window.setTimeout(tick, clip.frames[current].ms || 1000)
    }
    timer = window.setTimeout(tick, clip.frames[0].ms || 1000)
    return () => window.clearTimeout(timer)
  }, [clip, frozen])
  return Math.min(index, clip.frames.length - 1)
}

type Props = { id: CharacterId; clip: Clip; frozen?: boolean; blinkDebug?: boolean }

/**
 * Dibuja un clip: todas sus poses montadas a la vez y solo una visible. Así el cambio de cuadro
 * es instantáneo (sin decodificar en el medio) y el navegador solo compone opacidades.
 */
export function ClipView({ id, clip, frozen = false, blinkDebug }: Props) {
  const active = useFrameIndex(clip, frozen)
  return (
    <>
      {clip.frames.map((frame, index) => {
        const pose = getPose(id, frame.pose)
        if (!pose) return null
        const style = {
          '--rh': pose.rh,
          '--pose-aspect': pose.aspect,
          '--dx': `${pose.dx ?? 0}%`,
          '--dy': `${pose.dy ?? 0}%`,
          '--mirror': frame.mirror ? -1 : 1,
          '--pivot': `${pose.pivot ?? 50}%`,
        } as CSSProperties
        return (
          <span key={`${frame.pose}-${index}`} className={`pose ${index === active ? 'is-on' : ''}`} style={style} data-pose={frame.pose}>
            <img src={pose.src} alt="" draggable={false} />
            {pose.eyes && (
              <span className={`pose__lids ${blinkDebug ? 'is-debug' : ''}`}>
                {pose.eyes.map((eye, eyeIndex) => (
                  <i key={eyeIndex} style={{ left: `${eye.x}%`, top: `${eye.y}%`, width: `${eye.w}%`, height: `${eye.h}%` }} />
                ))}
              </span>
            )}
          </span>
        )
      })}
    </>
  )
}

/** Silueta provisoria con el mismo lenguaje de contorno que el arte final. */
export function Placeholder({ tint, name }: { tint: string; name: string }) {
  return (
    <svg className="art--placeholder" viewBox="0 0 100 160" aria-hidden="true">
      <ellipse cx="50" cy="150" rx="30" ry="6" fill="#2b121633" />
      <path d="M22 150 Q18 96 30 78 Q50 66 70 78 Q82 96 78 150 Z" fill={tint} stroke="#3a1519" strokeWidth="4" />
      <circle cx="50" cy="50" r="28" fill={tint} stroke="#3a1519" strokeWidth="4" />
      <circle cx="41" cy="48" r="6" fill="#fff8ea" stroke="#3a1519" strokeWidth="2.5" />
      <circle cx="59" cy="48" r="6" fill="#fff8ea" stroke="#3a1519" strokeWidth="2.5" />
      <circle cx="42" cy="49" r="2.4" fill="#3a1519" /><circle cx="60" cy="49" r="2.4" fill="#3a1519" />
      <path d="M42 62 Q50 68 58 62" fill="none" stroke="#3a1519" strokeWidth="3" strokeLinecap="round" />
      <text x="50" y="125" textAnchor="middle" fontSize="11" fontWeight="800" fill="#3a1519">{name}</text>
    </svg>
  )
}
