import { useMemo, useState, type CSSProperties } from 'react'
import { Sprite } from '../../../arcade/anim/Sprite'
import { PACE_KIDS, readingMs } from '../../../arcade/dialogue'
import { useReducedMotion, useTimeline } from '../../../arcade/motion'
import { play, type Sound } from '../audio'
import { kids, type KidId, type KidState } from '../cast'
import { signatureName, type Letter } from '../letter'
import { LINES } from '../narration'
import { Burst } from '../parts/Burst'
import { Desk } from '../parts/Desk'
import { ClosedEnvelope, EnvelopeBody, EnvelopeFlap, EnvelopeSeal, OpenEnvelope } from '../parts/EnvelopeArt'
import { LetterPaper } from '../parts/LetterPaper'
import { useLine } from '../score'

/*
 * Ensobrado, en montaje de "acción continua" (match on action):
 *   PLANO GENERAL — el chico, con sus poses dibujadas, da el último trazo, muestra la carta y empieza a doblarla;
 *   PLANO DETALLE — la cámara entra a la carta real (la del chico, con su texto y sus stickers) y se ve
 *                   el plegado; vuelve al chico que la mete en el sobre; detalle de la solapa y el sello;
 *   PLANO GENERAL — festeja (se levanta de un salto) y se queda parado con el sobre en la mano.
 * Nunca hay dos cartas ni dos sobres en pantalla: en el general la carta es la que dibujó el pack en sus
 * manos; el sobre es siempre el del juego (en la mano, por las anclas de cada pose). Con "¡Llevarla al buzón!"
 * el chico sale caminando por la derecha con ese mismo sobre, y entra por la izquierda en la escena del buzón
 * (misma dirección de pantalla: el viaje sigue de izquierda a derecha).
 *
 * Pasos del detalle (cada uno suma una clase y el CSS anima):
 *   lift → se levanta · fold-1 → se dobla el tercio de abajo · fold-2 → el de arriba
 *   show-env → aparece el sobre abierto · above → la carta sobre la boca del sobre
 *   inside → entra · closed → se cierra la solapa · sealed → sello de estrella · sparkle → estrellitas
 */
const steps = ['lift', 'fold-1', 'fold-2', 'show-env', 'above', 'inside', 'closed', 'sealed', 'sparkle'] as const
type Step = (typeof steps)[number]
type Beat = { ms: number; kid?: KidState; step?: Step; say?: string }

const beats: Beat[] = [
  { ms: 850, kid: 'write', say: 'Último detalle…' },
  { ms: 1000, kid: 'show', say: '¡Terminé!' },
  { ms: 700, kid: 'fold' },
  { ms: 550, step: 'lift' },
  { ms: 600, step: 'fold-1' },
  { ms: 600, step: 'fold-2' },
  { ms: 550, step: 'show-env' },
  { ms: 900, kid: 'envelope', say: 'Adentro va…' },
  { ms: 500, step: 'above' },
  { ms: 700, step: 'inside' },
  { ms: 600, step: 'closed' },
  { ms: 600, step: 'sealed' },
  { ms: 750, step: 'sparkle' },
  { ms: 900, kid: 'party', say: '¡Quedó hermosa!' },
]
const sounds: Partial<Record<Step | KidState, Sound>> = {
  show: 'pick', 'fold-1': 'fold', 'fold-2': 'fold', inside: 'fold', closed: 'tap', sealed: 'seal', sparkle: 'sparkle', party: 'bells',
}
/** Lo que tarda en salir caminando de cuadro con el sobre (después empieza la escena del buzón). */
const EXIT_MS = 1100

type Props = { kid: KidId; letter: Letter; onSend: () => void; onEdit: () => void }

export function EnvelopeScene({ kid, letter, onSend, onEdit }: Props) {
  const reduced = useReducedMotion()
  const [beat, setBeat] = useState(reduced ? beats.length : -1)
  const [sending, setSending] = useState(false)
  // Los globos duran lo que tardan en leerse en voz alta (son exclamaciones cortas: piso más bajo).
  const timeline = useMemo(() => beats.map(b => (b.say ? Math.max(b.ms, readingMs([b.say], { ...PACE_KIDS, min: 1300 })) : b.ms)), [])
  useTimeline(timeline, index => {
    setBeat(index)
    const b = beats[index]
    const key = b.step ?? b.kid
    const s = key ? sounds[key] : undefined
    if (s) play(s)
  }, () => setBeat(beats.length), !reduced)

  const done = beat >= beats.length
  const current = beats[Math.max(0, Math.min(beat, beats.length - 1))]
  const shot = done || current.kid || beat < 0 ? 'wide' : 'insert'
  // Los pasos del detalle se acumulan aunque la cámara esté en el chico: el estado de la carta sigue.
  const reachedSteps = done ? [...steps] : beats.slice(0, beat + 1).flatMap(b => (b.step ? [b.step] : []))
  const classes = reachedSteps.map(step => `is-${step}`).join(' ')
  const kidState: KidState = sending ? 'walk' : done ? 'proud' : beat < 0 ? 'write' : (beats.slice(0, beat + 1).reverse().find(b => b.kid)?.kid ?? 'write')
  const say = done ? (sending ? '¡Vamos al buzón!' : '¡Lista para el buzón!') : current.kid ? current.say : null
  const name = signatureName(letter)
  useLine(done ? LINES.sobreListo : null)

  // UN solo sobre, el del juego (el mismo del detalle, del buzón y del viaje), en la mano del chico: abierto
  // mientras mete la carta, cerrado y sellado en el puño del festejo y en la mano cuando se va caminando.
  // Tapa el sobre que traen dibujado las poses; los dedos de cada pose van por delante (Sprite `held`).
  const hasEnvelope = reachedSteps.includes('show-env') || done
  const envelope = {
    anchor: 'sobre',
    className: 'kid-env',
    hidden: !hasEnvelope,
    children: kidState === 'envelope' ? <OpenEnvelope flap={false} /> : <ClosedEnvelope />,
  }

  const send = () => {
    if (reduced) { onSend(); return }
    setSending(true)
    window.setTimeout(onSend, EXIT_MS)
  }

  return (
    <section className={`scene envelope-scene shot-${shot}${sending ? ' is-sending' : ''}`} aria-labelledby="env-title">
      <Desk />
      <h2 id="env-title" className="scene-title scene-title--desk">{done ? '¡Tu carta está lista para viajar!' : 'Preparando tu sobre…'}</h2>
      {done && <p className="scene-sub" aria-live="polite">{LINES.sobreListo.text}</p>}

      {/* Plano general: el chico y su carta (dibujada en sus manos por el pack). */}
      <div className="env-wide" aria-hidden="true">
        <div className={`env-wide__kid${sending ? ' is-leaving' : ''}`} style={{ '--aspect': kids[kid].aspect, '--exit-ms': `${EXIT_MS}ms` } as CSSProperties}>
          {say && <p key={say} className="bubble env-wide__say">{say}</p>}
          <Sprite character={kids[kid]} state={kidState} held={envelope} />
          {beat >= 0 && current.kid === 'party' && !done && <Burst count={16} spread={160} className="env-wide__burst" />}
        </div>
      </div>

      {/* Plano detalle: la carta real que se dobla y entra al sobre. */}
      <div className="env-insert">
        <div className={`env-stage ${classes}`}>
          <div className="env-stage__env">
            <span className="env__flap env__flap--anim">
              <EnvelopeFlap inside />
              <EnvelopeFlap />
            </span>
            <EnvelopeBody from={name} />
            <EnvelopeSeal />
            {reachedSteps.includes('sealed') && !done && <Burst count={18} spread={150} className="env-stage__burst" />}
          </div>

          {/* La carta en tres tercios: cada tercio muestra su franja de la carta real y su dorso. */}
          <div className="fold">
            {[0, 1, 2].map(i => (
              <div key={i} className={`fold__panel fold__panel--${i}`}>
                <div className="fold__front">
                  <div className="fold__slice" style={{ top: `${-i * 100}%` }}>
                    <LetterPaper letter={letter} />
                  </div>
                </div>
                <div className="fold__back" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`env-actions${done && !sending ? ' is-on' : ''}`}>
        <button className="btn btn--gold btn--big" onClick={send} disabled={!done || sending}>¡Llevarla al buzón!</button>
        <button className="btn btn--ghost" onClick={onEdit} disabled={!done || sending}>Quiero cambiar algo</button>
      </div>
    </section>
  )
}
