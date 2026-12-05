import { useMemo, useState, type CSSProperties } from 'react'
import { NodoMark } from '../../../arcade/brand/NodoMark'
import { anchorOf } from '../../../arcade/anim/clips'
import { Sprite } from '../../../arcade/anim/Sprite'
import { useReducedMotion, useTimeline } from '../../../arcade/motion'
import { play, type Sound } from '../audio'
import { duende, kids, reno, santa, type ElfState, type KidId, type RenoState, type SantaState } from '../cast'
import type { Letter } from '../letter'
import { Burst } from '../parts/Burst'
import { ClosedEnvelope } from '../parts/EnvelopeArt'
import { Interior } from '../parts/Interior'
import { StarTrail } from '../parts/StarTrail'
import buzon from '../assets/art/buzon.webp'

/*
 * Escena 7 y 8: la recompensa. Cada acción de Papá Noel tiene preparación, acción y reacción, con sus
 * diez poses tiernas dibujadas:
 *   espera → la carta aparece y ESTIRA LA MANO → la AGARRA (¡sorpresa!) → la SOSTIENE contra el pecho →
 *   ABRE el sobre → la LEE (en voz alta: el globo muestra lo que escribió el chico) → se EMOCIONA →
 *   se pone FELIZ → SALUDA → cierre con las manos en el corazón mientras aparece el final.
 * El movimiento procedural solo agrega respiración y peso.
 */
const steps = ['enter', 'look', 'catch', 'hold', 'open', 'read', 'smile', 'cheer', 'wave', 'final'] as const
type Step = (typeof steps)[number]
const durations = [900, 1100, 650, 900, 900, 2800, 1700, 1400, 1300]
const santaBy: Record<Step, SantaState> = {
  enter: 'wait', look: 'reach', catch: 'catch', hold: 'hold', open: 'open', read: 'read', smile: 'moved', cheer: 'happy', wave: 'wave', final: 'love',
}
const elfABy: Record<Step, ElfState> = {
  enter: 'wait', look: 'surprised', catch: 'point', hold: 'point', open: 'wait', read: 'wait', smile: 'wait', cheer: 'cheer', wave: 'wave', final: 'cheer',
}
const elfBBy: Record<Step, ElfState> = {
  enter: 'walk', look: 'walk', catch: 'surprised', hold: 'wait', open: 'wait', read: 'wait', smile: 'wait', cheer: 'cheer', wave: 'cheer', final: 'wave',
}
const renoBy: Record<Step, RenoState> = {
  enter: 'idle', look: 'brake', catch: 'brake', hold: 'idle', open: 'idle', read: 'idle', smile: 'idle', cheer: 'cheer', wave: 'cheer', final: 'idle',
}
const sounds: Partial<Record<Step, Sound>> = { look: 'magic', catch: 'seal', open: 'fold', smile: 'sparkle', cheer: 'bells' }

/** Lo que Papá Noel lee en voz alta: el comienzo de la carta, en una línea. */
function excerpt(text: string, max = 90) {
  // Cada renglón (sin la viñeta de las ideas) separado por un punto medio.
  const flat = text.split('\n').map(line => line.replace(/^\s*[•*-]\s*/, '').trim()).filter(Boolean).join(' · ')
  return flat.length > max ? `${flat.slice(0, max).replace(/\s+\S*$/, '').replace(/[\s·,]+$/, '')}…` : flat
}

type Props = { kid: KidId; letter: Letter; onAgain: () => void; onHome: () => void }

export function House({ kid, letter, onAgain, onHome }: Props) {
  const reduced = useReducedMotion()
  const [step, setStep] = useState<Step>(reduced ? 'final' : 'enter')
  const timeline = useMemo(() => durations, [])
  useTimeline(timeline, i => { setStep(steps[i]); const s = sounds[steps[i]]; if (s) play(s) }, () => setStep('final'), !reduced)

  const at = steps.indexOf(step)
  const reached = (s: Step) => at >= steps.indexOf(s)
  const between = (from: Step, to: Step) => reached(from) && !reached(to)

  // La carta vuela hasta la mano de la pose "agarrando" (ancla "sobre").
  const catchAt = anchorOf(santa, 'agarrando-carta', 'sobre') ?? { x: 38, y: 45, w: 20 }
  const catchStyle = { '--cx': `${catchAt.x}%`, '--cy': `${catchAt.y}%`, '--cw': `${catchAt.w ?? 26}%`, '--crot': `${catchAt.rotate ?? 0}deg` } as CSSProperties

  const words = excerpt(letter.text)
  const say =
    step === 'hold' ? '¡Una carta para mí!'
      : step === 'read' ? `«Querido Papá Noel: ${words}»`
        : step === 'smile' ? '¡Mirá vos qué hermoso deseo!'
          : step === 'cheer' ? '¡Jo, jo, jo! ¡Qué alegría recibir tu carta!'
            : step === 'wave' ? '¡Gracias por escribirme!'
              : null

  return (
    <section className={`scene house step-${step}${reached('final') ? ' is-final' : ''}`} aria-labelledby="house-title">
      <h2 id="house-title" className="sr-only">La casa de Papá Noel</h2>
      <div className="room">
        <Interior />
        <img className="room__mailbox" src={buzon} alt="" width={361} height={520} />
        <div className="room__reno"><Sprite character={reno} state={renoBy[step]} flip /></div>
        <div className="room__elf room__elf--a"><Sprite character={duende} state={elfABy[step]} /></div>
        <div className={`room__elf room__elf--b${reduced ? '' : ' is-walking-in'}`}><Sprite character={duende} state={elfBBy[step]} flip /></div>

        <div className="room__santa" style={{ '--aspect': santa.aspect, ...catchStyle } as CSSProperties}>
          <Sprite character={santa} state={santaBy[step]} />
          {/* El sobre vuela hasta las manos; desde "sostener" lo muestran las poses dibujadas. */}
          {!reached('hold') && <ClosedEnvelope className="flyer held__env" />}
          {step === 'catch' && <Burst count={12} spread={90} className="held__burst" />}
          {between('smile', 'wave') && <div className="hearts" aria-hidden="true"><i /><i /><i /><i /><i /></div>}
          {say && (
            <p key={step} className={`bubble santa-say${step === 'read' ? ' santa-say--read held__letter' : ''}`} aria-live="polite">{say}</p>
          )}
        </div>
        {step === 'cheer' && <p className="bubble elves-say">¡Los duendes están chochos!</p>}
      </div>

      {!reduced && step === 'look' && <StarTrail selector=".house .flyer" />}
      {reached('cheer') && <Burst count={20} spread={220} className="house__burst" />}

      <div className={`final-sheet${reached('final') ? ' is-on' : ''}`} inert={!reached('final')}>
        {/* El chico que escribió la carta, feliz, parado sobre la tarjeta del final. */}
        <div className="final-sheet__kid" aria-hidden="true" style={{ '--aspect': kids[kid].aspect } as CSSProperties}>
          <Sprite character={kids[kid]} state="final" />
        </div>
        <p className="final-sheet__kicker">¡Llegó!</p>
        <h3 className="final-sheet__title">¡Tu carta llegó al Polo Norte!</h3>
        <blockquote className="final-sheet__quote">
          <p>«¡Jo, jo, jo! ¡Qué linda carta! Me hizo muy feliz recibirla. Te mando un abrazo enorme y toda la magia de la Navidad.»</p>
          <cite>Papá Noel</cite>
        </blockquote>
        <div className="final-sheet__actions">
          <button className="btn btn--gold btn--big" onClick={onAgain}>Escribir otra carta</button>
          <button className="btn btn--ghost" onClick={onHome}>Volver al inicio</button>
        </div>
        <p className="final-sheet__note">Esto es un juego: tu carta no se envió ni se guardó en ningún lado.</p>
        <NodoMark lead="una carta mágica de" className="nodo-mark--sheet" />
      </div>
    </section>
  )
}
