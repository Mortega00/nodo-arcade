import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { Sprite } from '../../../arcade/anim/Sprite'
import type { Character } from '../../../arcade/anim/types'
import { PACE_KIDS, readingMs } from '../../../arcade/dialogue'
import { useReducedMotion } from '../../../arcade/motion'
import { place } from '../../../polo/cast'
import type { Camera } from '../../../polo/camera'
import type { SceneArt } from '../../../polo/scenes'
import { At, Backdrop, Layer, Stage } from '../../../polo/Stage'
import { play, type Sound } from '../../carta/audio'
import type { Line } from '../../carta/narration'
import { Burst } from '../../carta/parts/Burst'
import { Caption } from '../../carta/parts/Caption'
import { ClosedEnvelope } from '../../carta/parts/EnvelopeArt'
import { useLine } from '../../carta/score'

/*
 * Una visita: minijuego corto en un lugar del Polo Norte, siempre con la misma forma
 *   llegada (la cámara entra y alguien cuenta qué pasa) → juego (tocar cosas; cada toque tiene su reacción)
 *   → final (festejo, mensaje y "Volver al mapa").
 * Se juega con el dedo, el mouse o el teclado (cada cosa tocable es un botón con nombre). Con movimiento
 * reducido, sin vuelos ni cámaras: los cambios son directos.
 */
type Cast = [Character, string]
export type Actor = {
  id: string
  x: number
  ground: number
  k: number
  flip?: boolean
  /** Personaje y estado en cada fase. `tap`: reacción un instante después de cada toque. */
  intro?: Cast
  play: Cast
  tap?: Cast
  done?: Cast
  /** Posición x después de cada toque (por ejemplo, el reno que se acerca al trineo). */
  moves?: number[]
}
export type TargetKind = 'sobre' | 'regalo' | 'estrella' | 'reno' | 'escondite'
export type Target = {
  x: number
  y: number
  w: number
  kind: TargetKind
  label: string
  /** Adónde vuela al tocarlo (sobres). */
  to?: { x: number; y: number }
  /** No cuenta para terminar (un escondite vacío): solo da su reacción. */
  decoy?: Line
  /** Aparecen de a uno, en orden (el reno que frena tres veces). */
  sequential?: boolean
}
export type VisitSpec = {
  id: string
  title: string
  art?: SceneArt
  /** Capas de Work de atrás hacia adelante; `actors` va entre `back` y `front`. */
  back: (string | [string, string])[]
  front?: (string | [string, string])[]
  actors: Actor[]
  wide: Camera
  camera: Camera
  intro: Line
  prompt: Line
  reactions: Line[]
  done: Line
  targets: Target[]
  tapSound?: Sound
  /** Fondo propio cuando no hay escenario de Work (paradas del recorrido). */
  backdrop?: ReactNode
}

type Phase = 'intro' | 'play' | 'done'

function TargetArt({ kind, done }: { kind: TargetKind; done: boolean }) {
  // Un escondite donde estaba el regalo: aparece el regalo, con moño.
  if (kind === 'escondite' && done) return <TargetArt kind="regalo" done />
  if (kind === 'sobre') return <ClosedEnvelope className="visit-target__env" />
  if (kind === 'regalo') return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="12" y="34" width="76" height="58" rx="6" fill={done ? '#f22a39' : '#d9cbb0'} stroke="#4a151d" strokeWidth="6" />
      <rect x="6" y="24" width="88" height="18" rx="5" fill={done ? '#ff5f6d' : '#e8dcc2'} stroke="#4a151d" strokeWidth="6" />
      {done && <path d="M50 24v68" stroke="#ffc73c" strokeWidth="10" />}
      {done && <path d="M50 24c-14-18-34-12-24 0zM50 24c14-18 34-12 24 0z" fill="#ffc73c" stroke="#4a151d" strokeWidth="5" />}
      <rect x="58" y="52" width="26" height="16" rx="3" fill="#fff5e3" stroke="#4a151d" strokeWidth="4" transform={done ? 'rotate(-8 71 60)' : 'rotate(14 71 60)'} />
    </svg>
  )
  if (kind === 'estrella') return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 6l13 28 30 4-22 21 6 30-27-15-27 15 6-30L7 38l30-4z" fill={done ? '#ffc73c' : '#fff5e3aa'} stroke="#4a151d" strokeWidth="6" strokeLinejoin="round" />
    </svg>
  )
  if (kind === 'escondite') return <i className="visit-target__ring visit-target__ring--hide"><b aria-hidden="true">?</b></i>
  return <i className="visit-target__ring" />
}

export function Visit({ spec, onBack }: { spec: VisitSpec; onBack: () => void }) {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('intro')
  const [taken, setTaken] = useState<number[]>([])
  const [said, setSaid] = useState<Line | null>(null)
  const [tapAt, setTapAt] = useState(0)
  const needed = spec.targets.filter(t => !t.decoy).length
  const found = taken.filter(i => !spec.targets[i].decoy).length

  // Llegada: dura lo que se tarda en leer la línea; después arranca el juego.
  const introMs = useMemo(() => Math.max(2200, readingMs([spec.intro.text], PACE_KIDS)), [spec.intro.text])
  useEffect(() => {
    if (phase !== 'intro') return
    const t = window.setTimeout(() => setPhase('play'), introMs)
    return () => window.clearTimeout(t)
  }, [phase, introMs])
  // Reacción de los personajes a cada toque (un instante) y fin del juego.
  const [reacting, setReacting] = useState(false)
  useEffect(() => {
    if (!tapAt) return
    const t = window.setTimeout(() => setReacting(false), 900)
    return () => window.clearTimeout(t)
  }, [tapAt])
  useEffect(() => {
    if (phase !== 'play' || found < needed) return
    const t = window.setTimeout(() => { setPhase('done'); setSaid(null); play('bells') }, reduced ? 300 : 1300)
    return () => window.clearTimeout(t)
  }, [phase, found, needed, reduced])

  const tap = (i: number) => {
    if (phase !== 'play' || taken.includes(i)) return
    const target = spec.targets[i]
    setTaken(list => [...list, i])
    setReacting(true)
    setTapAt(Date.now())
    if (target.decoy) { setSaid(target.decoy); play('tap'); return }
    setSaid(spec.reactions[Math.min(found, spec.reactions.length - 1)])
    play(spec.tapSound ?? 'sparkle')
  }

  const line = phase === 'intro' ? spec.intro : phase === 'done' ? spec.done : said ?? spec.prompt
  useLine(line)

  const castOf = (actor: Actor): Cast =>
    phase === 'done' ? actor.done ?? actor.play : phase === 'intro' ? actor.intro ?? actor.play : reacting && actor.tap ? actor.tap : actor.play
  const layer = (entry: string | [string, string]) => {
    const [name, className] = typeof entry === 'string' ? [entry, ''] : entry
    return spec.art ? <Layer key={name} art={spec.art} name={name} className={className} /> : null
  }
  const next = spec.targets.findIndex((_, i) => !taken.includes(i))

  return (
    <section
      className={`visit visit--${spec.id} phase-${phase}`}
      aria-labelledby="visit-title"
      style={{ '--done': needed ? found / needed : 0 } as CSSProperties}
    >
      <h2 id="visit-title" className="sr-only">{spec.title}</h2>
      <Stage camera={phase === 'intro' && !reduced ? spec.wide : spec.camera} ms={reduced ? 0 : 1600} className="visit__stage">
        {spec.art ? <Backdrop art={spec.art} /> : spec.backdrop}
        {spec.back.map(layer)}
        {spec.actors.map(actor => {
          const [character, state] = castOf(actor)
          const moves = actor.moves ?? []
          const x = moves.length ? moves[Math.min(found, moves.length - 1)] ?? actor.x : actor.x
          const rect = place(character, found && moves.length ? x : actor.x, actor.ground, actor.k)
          return (
            <At key={actor.id} rect={rect} className={`visit__actor visit__actor--${actor.id}`}>
              <Sprite key={character.id} character={character} state={state} flip={actor.flip} />
            </At>
          )
        })}
        {(spec.front ?? []).map(layer)}
        {phase !== 'intro' && spec.targets.map((target, i) => {
          const isTaken = taken.includes(i)
          if (target.sequential && i !== next && !isTaken) return null
          if (target.sequential && isTaken) return null
          const style = {
            left: target.x, top: target.y, width: target.w,
            '--to-x': `${(target.to?.x ?? target.x) - target.x}px`, '--to-y': `${(target.to?.y ?? target.y) - target.y}px`,
            animationDelay: `${(i % 4) * -0.7}s`,
          } as CSSProperties
          return (
            <button
              key={i}
              className={`visit-target visit-target--${target.kind}${isTaken ? ' is-taken' : ''}${target.decoy && isTaken ? ' is-empty' : ''}${target.to ? ' flies' : ''}`}
              style={style}
              onClick={() => tap(i)}
              disabled={isTaken || phase !== 'play'}
              aria-label={target.label}
            >
              <TargetArt kind={target.kind} done={isTaken && !target.decoy} />
              {isTaken && !target.decoy && !reduced && <Burst count={8} spread={60} className="visit-target__burst" />}
            </button>
          )
        })}
      </Stage>

      <div className="visit__top">
        <button className="btn btn--ghost visit__back" onClick={() => { play('tap'); onBack() }}>
          <span aria-hidden="true">←</span> Volver al mapa
        </button>
        {phase === 'play' && needed > 1 && (
          <p className="visit__count" aria-live="polite"><strong>{found}</strong> de {needed}</p>
        )}
      </div>
      <Caption line={line} className="visit__caption" />
      {phase === 'done' && (
        <>
          {!reduced && <Burst count={22} spread={240} className="visit__burst" />}
          <div className="visit__end">
            <button className="btn btn--gold btn--big" onClick={() => { play('pick'); onBack() }}>Volver al mapa</button>
            <button className="btn btn--ghost" onClick={() => { play('tap'); setTaken([]); setSaid(null); setPhase('play') }}>Jugar de nuevo</button>
          </div>
        </>
      )}
    </section>
  )
}
