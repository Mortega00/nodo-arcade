import { useLayoutEffect, useState, type CSSProperties } from 'react'
import type { ActorCue, ActorState, CharacterId } from '../game/types'
import { ClipView, Placeholder } from './ArtView'
import { boxAspect, characters, getPose, resolveClip } from './registry'

const EASE: Record<NonNullable<ActorCue['ease']>, string> = {
  linear: 'linear',
  in: 'cubic-bezier(.55,0,.9,.4)',
  out: 'cubic-bezier(.15,.7,.3,1)',
  inout: 'cubic-bezier(.65,0,.35,1)',
  back: 'cubic-bezier(.3,1.45,.5,1)',
}

/** Detalles gráficos que suman a la pose (sudor, estrellitas, notas…). */
const OVERLAYS: Partial<Record<ActorState, string[]>> = {
  stuck: ['sweat'], struggle: ['sweat', 'effort'], exhausted: ['sweat'], pull: ['sweat', 'effort'],
  dizzy: ['stars'], surprised: ['alert'], scared: ['alert'], snort: ['steam'],
  dance: ['notes'], laugh: ['haha'], run: ['speed', 'dust'], celebrate: ['sparkle'], smirk: ['glint'],
  relax: ['bubbles'], kick: ['impact'], slip: ['dust'], brake: ['dust'],
}

type Props = { id: CharacterId; cue: ActorCue; beatKey: string; frozen?: boolean; blinkDebug?: boolean }

/**
 * Si un personaje aparece por primera vez con `travel`, entra desde fuera de cuadro
 * por el lado más cercano (o desde `cue.from`). Después, cada cambio de marca se anima solo.
 */
function useEntrance(cue: ActorCue) {
  const [entering, setEntering] = useState(() => Boolean(cue.travel))
  useLayoutEffect(() => {
    if (!entering) return
    let second = 0
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setEntering(false)) })
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second) }
  }, [entering])
  if (!entering) return { x: cue.x, y: cue.y }
  if (cue.from) return { x: cue.from[0], y: cue.from[1] }
  return { x: cue.x < 50 ? -25 : 125, y: cue.y }
}

export function Actor({ id, cue, beatKey, frozen, blinkDebug }: Props) {
  const def = characters[id]
  // Dentro de la chimenea solo existe un dibujo coherente (cuerpo hundido, piernas sobre el borde).
  // Las emociones (susto, sorpresa) se actúan con la capa procedural y los signos, sin cambiar de pose:
  // una pose de cuerpo entero dejaría las piernas flotando arriba del agujero.
  const clip = resolveClip(id, cue.chimney ? 'stuck' : cue.state)
  const flip = cue.flip ? -1 : 1
  const travel = cue.travel ?? 0
  const at = useEntrance(cue)
  // La pose "principal" del clip (la última de una secuencia de una vez) define las anclas de accesorios.
  const main = clip ? getPose(id, clip.frames[clip.loop ? 0 : clip.frames.length - 1].pose) : null

  const root = {
    '--x': at.x,
    '--y': at.y,
    '--h': def.height * (cue.scale ?? 1),
    '--travel': `${travel}ms`,
    '--ease': EASE[cue.ease ?? 'inout'],
    '--flip': flip,
    zIndex: cue.z ?? 10,
  } as CSSProperties
  const body = {
    '--clip': `${cue.clip ?? 0}%`,
    '--clip-travel': `${Math.max(travel, 160)}ms`,
  } as CSSProperties
  const arc = cue.arc || cue.spin
    ? ({ '--arc': cue.arc ?? 0, '--spin': `${(cue.spin ?? 0) * 360}deg` } as CSSProperties)
    : undefined
  const box = {
    aspectRatio: boxAspect(id),
    ...(main?.hand && { '--hand-x': `${main.hand[0]}%`, '--hand-y': `${main.hand[1]}%` }),
    ...(main?.waist !== undefined && { '--waist': `${main.waist}%` }),
  } as CSSProperties

  // Sombra de contacto: va en la capa de posición (no en la parábola), así queda pegada al piso.
  const grounded = cue.shadow ?? (cue.y <= 12 && !cue.clip && !cue.chimney)

  // Capas: posición → parábola → recorte → espejado → actuación procedural → clip de poses + detalles.
  return (
    <div className={`actor${cue.soot ? ' is-sooty' : ''}`} data-actor={id} data-state={cue.state} style={root}>
      {grounded && <span className="actor__shadow" aria-hidden="true" />}
      <div key={arc ? `${beatKey}-arc` : 'still'} className={arc ? 'actor__arc is-arcing' : 'actor__arc'} style={arc}>
        <div className="actor__body" style={body}>
          <div className="actor__flip">
            <div className={`actor__motion motion--${cue.state}`} style={box}>
              {/* key por estado: cada cambio de actuación remonta el clip y dispara el "snap" de pose. */}
              <div key={cue.state} className="actor__clip">
                {clip ? <ClipView id={id} clip={clip} frozen={frozen} blinkDebug={blinkDebug} /> : <Placeholder tint={def.tint} name={def.name} />}
              </div>
              {cue.hold && <span className={`hold hold--${cue.hold}`} aria-hidden="true" />}
              {OVERLAYS[cue.state]?.map(fx => <span key={fx} className={`fx fx--${fx}`} aria-hidden="true" />)}
              {cue.soot && <span className="fx fx--soot" aria-hidden="true"><i /><i /><i /><i /></span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
