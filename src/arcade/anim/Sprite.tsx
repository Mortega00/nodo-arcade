import { useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useReducedMotion } from '../motion'
import type { Character, Clip, Frame, Pose } from './types'
import { SpritePaused } from './pause'
import './sprite.css'

const debug = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === 'anim'

/** Índice del cuadro activo. Loop: recorre sin fin. Once: avanza y se queda en el último (y avisa onEnd). */
function useFrameIndex(clip: Clip, still: boolean, onEnd?: () => void) {
  const last = clip.frames.length - 1
  const [index, setIndex] = useState(() => (still && !clip.loop ? last : 0))
  // onEnd en una ref: el padre puede re-renderizar (por ejemplo, mientras se escribe) sin reiniciar el cuadro.
  const end = useRef(onEnd)
  useEffect(() => { end.current = onEnd })
  const hasEnd = Boolean(onEnd)
  const paused = useContext(SpritePaused)
  useEffect(() => {
    if (paused) return
    const finish = () => end.current?.()
    if (still) {
      if (!hasEnd) return
      const t = window.setTimeout(finish, 0)
      return () => window.clearTimeout(t)
    }
    const frame = clip.frames[index]
    if (!frame.ms) return
    if (index === last && !clip.loop) {
      if (!hasEnd) return
      const t = window.setTimeout(finish, frame.ms)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setIndex(i => (i >= last ? 0 : i + 1)), frame.ms)
    return () => window.clearTimeout(t)
  }, [clip, index, last, still, hasEnd, paused])
  return index
}

const frameKey = (frame: Frame) => `${frame.pose}${frame.mirror ? '~' : ''}${frame.cell ?? ''}`

function PoseView({ pose, frame, lid }: { pose: Pose; frame: Frame; lid?: string }) {
  const style = {
    '--rh': pose.rh ?? 1,
    '--aspect': pose.aspect,
    '--dx': `${pose.dx ?? 0}%`,
    '--dy': `${pose.dy ?? 0}%`,
    '--mirror': frame.mirror ? -1 : 1,
  } as CSSProperties
  let art
  if (pose.kind === 'image') {
    art = <img src={pose.src} alt="" draggable={false} decoding="async" />
  } else if (pose.kind === 'sheet') {
    const cell = frame.cell ?? 0
    art = (
      <i
        className="sprite__sheet"
        style={{
          backgroundImage: `url(${pose.src})`,
          backgroundSize: `${pose.cols * 100}% ${pose.rows * 100}%`,
          backgroundPosition: `${((cell % pose.cols) / Math.max(1, pose.cols - 1)) * 100}% ${(Math.floor(cell / pose.cols) / Math.max(1, pose.rows - 1)) * 100}%`,
        }}
      />
    )
  } else {
    art = pose.parts.map((part, i) => (
      <img
        key={i}
        className="sprite__part"
        src={part.src}
        alt=""
        draggable={false}
        style={{ left: `${part.x}%`, top: `${part.y}%`, width: `${part.w}%`, rotate: `${part.rotate ?? 0}deg`, transformOrigin: part.origin }}
      />
    ))
  }
  return (
    <span className="sprite__art" style={style}>
      {art}
      {pose.eyes && (
        <span className="sprite__lids" aria-hidden="true" style={{ '--lid': lid ?? '#f2c3a0' } as CSSProperties}>
          {pose.eyes.map((eye, i) => (
            <i key={i} style={{ left: `${eye.x}%`, top: `${eye.y}%`, width: `${eye.w}%`, height: `${eye.h}%` }} />
          ))}
        </span>
      )}
    </span>
  )
}

type PlayerProps<S extends string> = { character: Character<S>; clip: Clip; label: string; onEnd?: () => void; leaving?: boolean; entering?: boolean }

function ClipPlayer<S extends string>({ character, clip, label, onEnd, leaving, entering }: PlayerProps<S>) {
  const reduced = useReducedMotion()
  const index = useFrameIndex(clip, reduced, onEnd)
  // Todas las poses del clip quedan montadas y solo una visible: el cambio de cuadro es instantáneo.
  const unique = [...new Map(clip.frames.map(frame => [frameKey(frame), frame])).values()]
  const active = frameKey(clip.frames[index])
  return (
    <span className={`sprite__motion motion--${clip.motion ?? 'none'}${leaving ? ' is-leaving' : ''}${entering ? ' is-entering' : ''}`}>
      {unique.map(frame => {
        const pose = character.poses[frame.pose]
        if (!pose) return null
        return (
          <span key={frameKey(frame)} className={`sprite__frame${frameKey(frame) === active ? ' is-on' : ''}`} data-pose={frame.pose}>
            <PoseView pose={pose} frame={frame} lid={character.lid} />
          </span>
        )
      })}
      {debug && !leaving && (
        <small className={`sprite__debug${clip.provisional ? ' is-provisional' : ''}`}>
          {label}{clip.provisional ? ` · PROVISIONAL: ${clip.provisional}` : ''}
        </small>
      )}
    </span>
  )
}

/**
 * Un objeto en la mano (el sobre): uno solo, que pasa de una pose a la otra por el ancla `anchor` de cada pose.
 * - Si la pose nueva tiene el ancla, el objeto se desliza hasta ahí (no salta ni se duplica).
 * - Si no la tiene, se queda donde estaba (por ejemplo, mientras sale volando).
 * - `hidden` lo apaga (todavía no llegó, o ya se guardó).
 * - Las partes `front` de la pose (dedos) se dibujan encima, y el objeto acompaña la capa procedural del clip.
 */
export type Held = {
  anchor: string; children: ReactNode; className?: string; hidden?: boolean
  /** Pose de la que tomar el ancla si la pose actual no la tiene (ej.: el sobre ya está en el aire, rumbo a esa mano). */
  from?: string
}

function HeldLayer<S extends string>({ character, clip, held }: { character: Character<S>; clip: Clip; held: Held }) {
  const main = clip.frames[clip.frames.length - 1]
  const pose = character.poses[main.pose]
  const found = pose?.anchors?.[held.anchor] ?? (held.from ? character.poses[held.from]?.anchors?.[held.anchor] : undefined)
  const anchor = found && main.mirror ? { ...found, x: 100 - found.x, rotate: -(found.rotate ?? 0) } : found
  // Último lugar conocido (derivado en el render): sin ancla, el objeto se queda ahí.
  const [last, setLast] = useState(anchor ?? null)
  // Cada vez que reaparece después de estar oculto, se monta de nuevo: aparece en su lugar, sin deslizarse.
  const [shownAt, setShownAt] = useState({ n: 0, hidden: Boolean(held.hidden) })
  if (anchor && (anchor.x !== last?.x || anchor.y !== last?.y || anchor.w !== last?.w || anchor.rotate !== last?.rotate)) setLast(anchor)
  if (Boolean(held.hidden) !== shownAt.hidden) setShownAt({ n: held.hidden ? shownAt.n : shownAt.n + 1, hidden: Boolean(held.hidden) })
  const at = anchor ?? last
  const front = anchor && pose?.kind === 'image' ? pose.front ?? [] : []
  const artStyle = { '--rh': pose?.rh ?? 1, '--aspect': pose?.aspect, '--dx': `${pose?.dx ?? 0}%`, '--dy': `${pose?.dy ?? 0}%`, '--mirror': main.mirror ? -1 : 1 } as CSSProperties
  return (
    <span className={`sprite__held motion--${clip.motion ?? 'none'}`} aria-hidden="true">
      <span
        key={shownAt.n}
        className={`sprite__held-item ${held.className ?? ''}${held.hidden || !at ? ' is-hidden' : ''}`}
        style={at ? { left: `${at.x}%`, top: `${at.y}%`, width: `${at.w ?? 20}%`, rotate: `${at.rotate ?? 0}deg` } : undefined}
      >
        {held.children}
      </span>
      {!held.hidden && front.length > 0 && pose?.kind === 'image' && (
        <span key={main.pose} className="sprite__art sprite__front" style={artStyle}>
          {front.map((shape, i) => <img key={i} src={pose.src} alt="" draggable={false} style={{ clipPath: `polygon(${shape})` }} />)}
        </span>
      )}
    </span>
  )
}

type SpriteProps<S extends string> = {
  character: Character<S>
  state: S
  className?: string
  style?: CSSProperties
  /** Mira hacia la izquierda (el arte se dibuja mirando a la derecha o de frente). */
  flip?: boolean
  /** Objeto en la mano, anclado a cada pose (ver Held). */
  held?: Held
}

/**
 * Un personaje actuando un estado. Al cambiar de estado reproduce la transición "desde>hacia" si existe
 * y después el clip del estado. Si falta el clip, cae a "idle".
 */
export function Sprite<S extends string>({ character, state, className = '', style, flip, held }: SpriteProps<S>) {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState<Shown<S>>({ state, via: null, n: 0, prev: null })
  if (shown.state !== state) {
    // Derivado durante el render (patrón de React para "estado anterior"): sin efectos ni parpadeos.
    const via = character.transitions?.[`${shown.state}>${state}` as `${S}>${S}`] ?? null
    setShown({ state, via, n: shown.n + 1, prev: reduced ? null : { key: keyOf(shown), clip: clipOf(character, shown), label: labelOf(character, shown) } })
  }
  // El clip anterior queda un instante debajo (en su cuadro actual) mientras el nuevo aparece encima:
  // el cambio de pose es un fundido corto en vez de un corte, y tapa la decodificación de la imagen nueva.
  useEffect(() => {
    if (!shown.prev) return
    const t = window.setTimeout(() => setShown(s => ({ ...s, prev: null })), CROSSFADE_MS)
    return () => window.clearTimeout(t)
  }, [shown.prev])
  const clip = clipOf(character, shown)
  return (
    <span
      className={`sprite sprite--${character.id} ${flip ? 'is-flipped' : ''} ${className}`}
      style={{ '--box-aspect': character.aspect, ...style } as CSSProperties}
      data-state={shown.state}
    >
      {shown.prev && <ClipPlayer key={shown.prev.key} character={character} clip={shown.prev.clip} label={shown.prev.label} leaving />}
      <ClipPlayer
        key={keyOf(shown)}
        character={character}
        clip={clip}
        label={labelOf(character, shown)}
        entering={Boolean(shown.prev)}
        onEnd={shown.via ? () => setShown(s => ({ ...s, via: null })) : undefined}
      />
      {/* El objeto sigue el ancla del clip del ESTADO (no el de la transición): llega directo a su lugar. */}
      {held && <HeldLayer character={character} clip={character.clips[shown.state] ?? clip} held={held} />}
    </span>
  )
}

const CROSSFADE_MS = 90

type Shown<S extends string> = { state: S; via: Clip | null; n: number; prev: { key: string; clip: Clip; label: string } | null }
const keyOf = (shown: Shown<string>) => `${shown.n}-${shown.via ? 'via' : 'clip'}`
function clipOf<S extends string>(character: Character<S>, shown: Shown<S>): Clip {
  return shown.via ?? character.clips[shown.state] ?? character.clips['idle' as S]
}
function labelOf<S extends string>(character: Character<S>, shown: Shown<S>) {
  return shown.via ? `${character.id}: transición → ${shown.state}` : `${character.id}: ${shown.state}`
}
