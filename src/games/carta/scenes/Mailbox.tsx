import { useMemo, useState, type CSSProperties } from 'react'
import { anchorOf } from '../../../arcade/anim/clips'
import { Sprite } from '../../../arcade/anim/Sprite'
import { PACE_KIDS, readingMs } from '../../../arcade/dialogue'
import { useReducedMotion } from '../../../arcade/motion'
import { play, type Sound } from '../audio'
import { kids, type KidId, type KidState } from '../cast'
import { LINES, type Line } from '../narration'
import { Burst } from '../parts/Burst'
import { Caption } from '../parts/Caption'
import { ClosedEnvelope } from '../parts/EnvelopeArt'
import { MAILBOX, MailboxArt } from '../parts/MailboxArt'
import { StarTrail } from '../parts/StarTrail'
import { Snow } from '../parts/World'
import { useLine, useScore } from '../score'
import { NightBackdrop } from './Welcome'

/*
 * EL BUZÓN MÁGICO: el chico lleva su carta hasta el buzón y la mete por la ranura. Después el buzón se
 * ilumina, suena la campanita, salen estrellas y la carta sale volando hacia el cielo (empieza el viaje).
 *
 * Continuidad espacial (un solo sobre, siempre en un lugar identificable):
 *   walk   → entra caminando por la izquierda (por donde salió del escritorio), el sobre en la mano;
 *   hello  → se para delante del buzón y lo saluda;
 *   reach  → se estira: la pose del salto con el brazo en alto. El sobre pasa de la mano del pecho al puño
 *            (Sprite `held`). Ese puño cae EXACTO en la boca de la ranura: la escena ubica al chico y le da
 *            al buzón la altura justa para que el punto de agarre del puño y el punto de entrada de la ranura
 *            sean el mismo punto de pantalla (ver `layout`);
 *   insert → en ese mismo punto, el sobre pasa a la capa del buzón (mismo lugar, tamaño y giro: no salta) y
 *            entra por la ranura: lo que cruza el borde de arriba de la abertura ya está adentro (recorte).
 *            El chico da un saltito empujándolo: el puño lo acompaña hasta que entra casi entero;
 *   gone   → recién ahí lo suelta y cae parado;
 *   glow / bell / rise → el buzón brilla, la campanita suena, estrellas, y la MISMA carta sale por arriba
 *            envuelta en luz; la cámara la sigue hacia el cielo.
 */
const steps = ['enter', 'walk', 'hello', 'reach', 'insert', 'gone', 'glow', 'bell', 'rise'] as const
type Step = (typeof steps)[number]

const ACTION: Record<Step, number> = { enter: 450, walk: 2300, hello: 1400, reach: 850, insert: 1200, gone: 600, glow: 2200, bell: 2800, rise: 3800 }
const kidBy: Record<Step, KidState> = {
  enter: 'walk', walk: 'walk', hello: 'proud', reach: 'reach', insert: 'reach', gone: 'reach', glow: 'party', bell: 'party', rise: 'sky',
}
const kidSays: Partial<Record<Step, string>> = { hello: '¡Hola, buzón mágico!', reach: '¡Ahí va mi carta!', glow: '¡Mirá cómo brilla!' }
const sounds: Partial<Record<Step, Sound>> = { reach: 'tap', insert: 'fold', glow: 'magic', bell: 'chime', rise: 'whoosh' }
const lineBy = (step: Step): Line =>
  steps.indexOf(step) < steps.indexOf('glow') ? LINES.buzonCamino : step === 'rise' ? LINES.buzonCielo : LINES.buzonMagia

// Movimiento reducido: tres postales quietas (con el sobre en la mano / el buzón brillando / la carta en el aire).
const REDUCED: Step[] = ['hello', 'glow', 'rise']

/** Punto de la ranura donde entra el sobre (centro del sobre al recibirlo), en fracción de la caja del buzón. */
const SX = 0.3
const SY = 0.41

/**
 * Ubicación de chico y buzón, en múltiplos de la altura del chico (--hk). El punto de entrada de la ranura
 * coincide con el ancla "sobre" de la pose del salto (puño en alto) de ESE chico.
 */
function layout(kid: KidId) {
  const character = kids[kid]
  const grip = anchorOf(character, kid === 'nene' ? 'elegido' : 'elegida', 'sobre') ?? { x: 88, y: 31, w: 21, rotate: -12 }
  const ka = character.aspect
  const ax = grip.x / 100
  const ay = grip.y / 100
  const hm = (1 - ay) / (1 - SY)
  const wm = hm * MAILBOX.aspect
  const kidLeft = -ax * ka
  const mbLeft = -SX * wm
  const spanL = Math.min(kidLeft, mbLeft)
  const spanR = Math.max(mbLeft + wm, kidLeft + ka)
  const shift = -(spanL + spanR) / 2
  return {
    '--hm': hm.toFixed(4),
    '--span': (spanR - spanL).toFixed(4),
    '--kid-x': (kidLeft + shift).toFixed(4),
    '--mb-x': (mbLeft + shift).toFixed(4),
    '--mb-w': wm.toFixed(4),
    '--kid-aspect': ka.toFixed(4),
    '--env-x': `${SX * 100}%`,
    '--env-y': `${SY * 100}%`,
    '--env-w': `${(((grip.w ?? 20) / 100) * ka / wm) * 100}%`,
    '--env-rot': `${grip.rotate ?? 0}deg`,
    '--slot-in': `${MAILBOX.slotInside}%`,
  } as CSSProperties
}

type Props = { kid: KidId; onDone: () => void }

export function Mailbox({ kid, onDone }: Props) {
  const reduced = useReducedMotion()
  const order = reduced ? REDUCED : [...steps]
  const [step, setStep] = useState<Step>(order[0])
  const timeline = useMemo(
    () => order.map((s, i) => {
      const line = lineBy(s)
      const lineStarts = i === 0 || lineBy(order[i - 1]).id !== line.id
      return reduced ? readingMs([line.text], PACE_KIDS) : Math.max(ACTION[s], lineStarts && s === 'rise' ? readingMs([line.text], PACE_KIDS) : 0)
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reduced],
  )
  useScore(timeline, i => {
    const s = order[i]
    setStep(s)
    const sound = sounds[s]
    if (sound && !reduced) play(sound)
  }, onDone)

  const line = lineBy(step)
  useLine(line)
  const at = steps.indexOf(step)
  const reached = (s: Step) => at >= steps.indexOf(s)
  const say = kidSays[step]

  // El sobre del chico: en la mano (y en el puño al estirarse) hasta que lo recibe la ranura.
  const held = { anchor: 'sobre', className: 'kid-env', hidden: reached('insert'), children: <ClosedEnvelope /> }

  return (
    <section
      className={`scene mailbox-scene step-${step}${reduced ? ' is-reduced' : ''}`}
      style={layout(kid)}
      aria-labelledby="mailbox-title"
    >
      <h2 id="mailbox-title" className="sr-only">El buzón mágico</h2>
      <div className="mb-world">
        <NightBackdrop />
        <div className="mb-ground" aria-hidden="true" />
        <div className="mb-stage" aria-hidden="true">
          <i className="mb-rays" />
          <MailboxArt empty className={`mb-box${reached('glow') ? ' is-glowing' : ''}`}>
            {/* La luz que sale de la ranura cuando se ilumina. */}
            <i className="mailbox__light" />
            {/* El sobre entrando por la ranura: misma posición, tamaño y giro que en el puño del chico. */}
            {step === 'insert' && (
              <span className="mb-slot">
                <span className="mb-slot__env"><ClosedEnvelope /></span>
              </span>
            )}
            {step === 'glow' && <span className="mb-burst mb-burst--slot"><Burst count={16} spread={110} /></span>}
            {step === 'bell' && (
              <span className="mb-bell">
                <i /><i />
                <Burst count={12} spread={70} />
              </span>
            )}
            {/* La misma carta sale por arriba, envuelta en luz. */}
            {reached('rise') && <span className="mb-flyer"><ClosedEnvelope /></span>}
          </MailboxArt>
          <div className="mb-kid">
            {say && <p key={step} className="bubble mb-kid__say">{say}</p>}
            <Sprite character={kids[kid]} state={kidBy[step]} held={held} />
          </div>
          {reached('glow') && (
            <div className="mb-stars">
              {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
            </div>
          )}
        </div>
        <Snow count={22} />
      </div>

      {!reduced && step === 'rise' && <StarTrail selector=".mailbox-scene .mb-flyer .env" />}
      <Caption line={line} />
      <button className="btn btn--ghost journey__skip" onClick={onDone}>Saltar</button>
    </section>
  )
}
