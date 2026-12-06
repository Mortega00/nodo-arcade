import { Fragment, useEffect, type CSSProperties } from 'react'
import { Actor } from '../characters/Actor'
import { characters } from '../characters/registry'
import { buzz, play } from '../game/sfx'
import type { Beat, Camera, CharacterId, Phase } from '../game/types'
import { Props } from './Props'
import { Beach, Rooftop } from './Rooftop'

/** Encuadres de cámara: zoom y punto de anclaje en % del mundo. El globo de diálogo los usa para no salirse de cuadro. */
const CAMERAS: Record<Camera, { scale: number; ox: number; oy: number; shiftY?: number }> = {
  wide: { scale: 1, ox: 50, oy: 50 },
  chimney: { scale: 1.28, ox: 52, oy: 22 },
  action: { scale: 1.12, ox: 50, oy: 80 },
  low: { scale: 1.3, ox: 22, oy: 100 },
  sky: { scale: 1, ox: 50, oy: 50, shiftY: 42 },
}

const blinkDebug = new URLSearchParams(window.location.search).get('debug') === 'ojos'

function SpeechBubble({ beat }: { beat: Beat }) {
  const cam = CAMERAS[beat.camera ?? 'wide']
  // Porción del mundo que queda visible con el zoom actual.
  const lo = cam.ox - cam.ox / cam.scale
  const hi = cam.ox + (100 - cam.ox) / cam.scale
  if (!beat.say) return null
  const cue = beat.cast[beat.say.who]
  if (!cue) return null
  const def = characters[beat.say.who]
  const height = def.height * (cue.scale ?? 1)
  const top = cue.y + height * (1 - (cue.clip ?? 0) / 100)
  // Si la cabeza está muy arriba, el globo va al costado para no tapar la cara.
  const side = top > 70 ? (cue.x > 50 ? 'left' : 'right') : 'above'
  const halfWidth = height * 0.3
  let x = cue.x
  let y = top + 2
  let maxWidth = 48
  if (side === 'left') { x = cue.x - halfWidth; y = top - 9; maxWidth = Math.min(46, x - lo - 2) }
  if (side === 'right') { x = cue.x + halfWidth; y = top - 9; maxWidth = Math.min(46, hi - x - 2) }
  if (side === 'above') x = Math.min(hi - 26 / cam.scale, Math.max(lo + 26 / cam.scale, cue.x))
  const style = {
    '--bx': x, '--by': y, '--bw': `${maxWidth}cqw`, '--tail': `${(cue.x - x) * 1.6}cqw`,
  } as CSSProperties
  return (
    <div key={beat.id} className={`bubble bubble--${side}`} style={style} role="status">
      <b>{def.name}</b>
      <span>{beat.say.text}</span>
    </div>
  )
}

type Props = { beat: Beat; phase: Phase }

export function Stage({ beat, phase }: Props) {
  const mood = beat.mood ?? 'day'
  const camera = beat.camera ?? 'wide'
  const cam = CAMERAS[camera]
  const cameraStyle = {
    transform: `translateY(${cam.shiftY ?? 0}%) scale(${cam.scale})`,
    transformOrigin: `${cam.ox}% ${cam.oy}%`,
  }
  const props = beat.props ?? []

  useEffect(() => {
    play(beat.sound)
    if (beat.shake) buzz(beat.flash ? 60 : 30)
  }, [beat])

  // Papá Noel forcejeando en la boca: el labio de la chimenea suelta polvillo de ladrillo al ritmo del pataleo.
  const santaKicking = Boolean(beat.cast.santa?.chimney && beat.cast.santa.state === 'struggle')
  const cast = Object.entries(beat.cast) as [CharacterId, NonNullable<Beat['cast'][CharacterId]>][]

  return (
    <div className={`stage mood--${mood} phase--${phase}`} data-camera={camera} aria-hidden="true">
      <div className="sky">
        <div className="sun"><span>38°</span></div>
        <div className="cloud cloud--a" /><div className="cloud cloud--b" /><div className="cloud cloud--c" />
        <div className="stars" />
      </div>
      <div className="stage__frame">
        <div className="world">
          <div className="camera" style={cameraStyle}>
            <div key={beat.shake ? beat.id : 'calm'} className={`shaker ${beat.shake ? 'is-shaking' : ''}`}>
              {mood === 'beach'
                ? <Beach />
                : <Rooftop cut={props.includes('chimney-cut')} shake={props.includes('chimney-shake')} kicking={santaKicking} />}
              <Props list={props} />
              {cast.map(([id, cue]) => (
                // Cada actor va en su capa del tamaño del mundo: la capa lleva el orden (z) y, si está
                // dentro de la chimenea, la máscara de la boca. Al salir, la máscara se suelta con un
                // retraso (40 % del viaje) para que no aparezcan de golpe las piernas que estaban adentro.
                <Fragment key={id}>
                  <div
                    className={`actor-layer${cue.chimney ? ' is-chimney' : ''}`}
                    style={{ zIndex: cue.z ?? 10, '--release': `${Math.round((cue.travel ?? 0) * 0.4)}ms` } as CSSProperties}
                  >
                    <Actor id={id} cue={cue} beatKey={beat.id} blinkDebug={blinkDebug} />
                  </div>
                  {cue.chimney && (
                    // Piernas y brazos que cuelgan por fuera del borde: van por delante del aro (z 9).
                    <div className="actor-layer is-chimney-front" data-copy="front" style={{ zIndex: 9 }}>
                      <Actor id={id} cue={cue} beatKey={beat.id} />
                    </div>
                  )}
                </Fragment>
              ))}
              <SpeechBubble beat={beat} />
              {beat.bang && <div key={`bang-${beat.id}`} className="bang">{beat.bang}</div>}
            </div>
          </div>
        </div>
      </div>
      {beat.flash && <div key={`flash-${beat.id}`} className="flash" />}
    </div>
  )
}
