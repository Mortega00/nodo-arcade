import { useMemo, useState } from 'react'
import { NodoMark } from '../../../arcade/brand/NodoMark'
import { Sprite } from '../../../arcade/anim/Sprite'
import { useReducedMotion, useTimeline } from '../../../arcade/motion'
import { play, type Sound } from '../audio'
import { duende, reno, santa, type HelperState, type SantaState } from '../cast'
import type { Letter } from '../letter'
import { Burst } from '../parts/Burst'
import { ClosedEnvelope } from '../parts/EnvelopeArt'
import { Interior } from '../parts/Interior'
import { LetterPaper } from '../parts/LetterPaper'
import { StarTrail } from '../parts/StarTrail'
import buzon from '../assets/art/buzon.webp'

/*
 * Escena 7 y 8: la carta entra volando a la casa, Papá Noel la atrapa, la abre, la lee y sonríe.
 * Después aparece el final. Los estados de los personajes salen de esta partitura:
 */
const steps = ['enter', 'fly', 'catch', 'open', 'read', 'happy', 'final'] as const
type Step = (typeof steps)[number]
const durations = [900, 1500, 700, 900, 2700, 1300]
const santaBy: Record<Step, SantaState> = { enter: 'wait', fly: 'wait', catch: 'receive', open: 'read', read: 'read', happy: 'happy', final: 'idle' }
const elvesBy: Record<Step, HelperState> = { enter: 'work', fly: 'work', catch: 'peek', open: 'peek', read: 'idle', happy: 'cheer', final: 'cheer' }
const sounds: Partial<Record<Step, Sound>> = { fly: 'magic', catch: 'seal', open: 'fold', happy: 'sparkle' }

type Props = { letter: Letter; onAgain: () => void; onHome: () => void }

export function House({ letter, onAgain, onHome }: Props) {
  const reduced = useReducedMotion()
  const [step, setStep] = useState<Step>(reduced ? 'final' : 'enter')
  const timeline = useMemo(() => durations, [])
  useTimeline(timeline, i => { setStep(steps[i]); const s = sounds[steps[i]]; if (s) play(s) }, () => setStep('final'), !reduced)

  const at = steps.indexOf(step)
  const reached = (s: Step) => at >= steps.indexOf(s)

  return (
    <section className={`scene house step-${step}${reached('final') ? ' is-final' : ''}`} aria-labelledby="house-title">
      <h2 id="house-title" className="sr-only">La casa de Papá Noel</h2>
      <div className="room">
        <Interior />
        <img className="room__mailbox" src={buzon} alt="" width={361} height={520} />
        <div className="room__reno"><Sprite character={reno} state={reached('happy') ? 'cheer' : 'peek'} flip /></div>
        <div className="room__elf room__elf--a"><Sprite character={duende} state={elvesBy[step]} /></div>
        <div className="room__elf room__elf--b"><Sprite character={duende} state={elvesBy[step]} flip /></div>

        <div className="room__santa">
          <Sprite character={santa} state={santaBy[step]} />
          {/* La carta: llega volando cerrada, se abre en las manos y queda en primer plano. */}
          <div className="held">
            {!reached('open') && <ClosedEnvelope className="flyer held__env" />}
            {reached('open') && (
              <div className="held__letter">
                <LetterPaper letter={letter} />
              </div>
            )}
            {reached('catch') && !reached('read') && <Burst count={12} spread={90} />}
          </div>
          {reached('read') && !reached('final') && (
            <div className="hearts" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          )}
        </div>
      </div>

      {!reduced && step === 'fly' && <StarTrail selector=".house .flyer" />}
      {reached('happy') && <Burst count={20} spread={220} className="house__burst" />}

      <div className={`final-sheet${reached('final') ? ' is-on' : ''}`} inert={!reached('final')}>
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
