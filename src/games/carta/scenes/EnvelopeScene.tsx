import { useMemo, useState } from 'react'
import { Sprite } from '../../../arcade/anim/Sprite'
import { useReducedMotion, useTimeline } from '../../../arcade/motion'
import { play, type Sound } from '../audio'
import { kids, type KidId } from '../cast'
import type { Letter } from '../letter'
import { Burst } from '../parts/Burst'
import { Desk } from '../parts/Desk'
import { EnvelopeBody, EnvelopeFlap, EnvelopeSeal } from '../parts/EnvelopeArt'
import { LetterPaper } from '../parts/LetterPaper'

/*
 * Ensobrado, paso a paso. Cada paso suma una clase al escenario y el CSS hace la animación:
 *   lift → la carta se levanta · fold-1 → se dobla el tercio de abajo · fold-2 → el de arriba
 *   show-env → aparece el sobre abierto · above → la carta se ubica sobre la boca del sobre
 *   inside → entra · closed → la solapa se cierra · sealed → sello de estrella · sparkle → estrellitas
 */
const steps = ['lift', 'fold-1', 'fold-2', 'show-env', 'above', 'inside', 'closed', 'sealed', 'sparkle'] as const
const durations = [750, 650, 650, 600, 650, 800, 650, 550, 900]
const sounds: Partial<Record<(typeof steps)[number], Sound>> = { 'fold-1': 'fold', 'fold-2': 'fold', inside: 'fold', closed: 'tap', sealed: 'seal', sparkle: 'sparkle' }

type Props = { kid: KidId; letter: Letter; onSend: () => void; onEdit: () => void }

export function EnvelopeScene({ kid, letter, onSend, onEdit }: Props) {
  const reduced = useReducedMotion()
  const [reached, setReached] = useState(reduced ? steps.length : 0)
  const [done, setDone] = useState(reduced)
  const timeline = useMemo(() => durations, [])
  useTimeline(timeline, index => { setReached(index + 1); const s = sounds[steps[index]]; if (s) play(s) }, () => setDone(true), !reduced)

  const classes = steps.slice(0, reached).map(step => `is-${step}`).join(' ')

  return (
    <section className="scene envelope-scene" aria-labelledby="env-title">
      <Desk />
      <h2 id="env-title" className="scene-title scene-title--desk">{done ? '¡Tu carta está lista para viajar!' : 'Preparando tu sobre…'}</h2>

      <div className={`env-stage ${classes}`}>
        <div className="env-stage__env">
          <span className="env__flap env__flap--anim">
            <EnvelopeFlap inside />
            <EnvelopeFlap />
          </span>
          <EnvelopeBody />
          <EnvelopeSeal />
          {reached >= steps.indexOf('sealed') + 1 && <Burst count={18} spread={150} className="env-stage__burst" />}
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

      <div className="env-kid"><Sprite character={kids[kid]} state={done ? 'cheer' : 'idle'} /></div>

      <div className={`env-actions${done ? ' is-on' : ''}`}>
        <button className="btn btn--gold btn--big" onClick={onSend} disabled={!done}>¡Mandar al Polo Norte!</button>
        <button className="btn btn--ghost" onClick={onEdit} disabled={!done}>Quiero cambiar algo</button>
      </div>
    </section>
  )
}
