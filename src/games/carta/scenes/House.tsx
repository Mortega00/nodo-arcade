import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { NodoMark } from '../../../arcade/brand/NodoMark'
import { anchorOf } from '../../../arcade/anim/clips'
import { Sprite } from '../../../arcade/anim/Sprite'
import { PACE_KIDS, readingMs } from '../../../arcade/dialogue'
import { useReducedMotion, useTimeline } from '../../../arcade/motion'
import { play, type Sound } from '../audio'
import { duende, kids, reno, santa, type ElfState, type KidId, type RenoState, type SantaState } from '../cast'
import type { Letter } from '../letter'
import { Burst } from '../parts/Burst'
import { ClosedEnvelope, OpenEnvelope } from '../parts/EnvelopeArt'
import { Interior } from '../parts/Interior'
import { StarTrail } from '../parts/StarTrail'
import buzon from '../assets/art/buzon.webp'

/*
 * Escena 7 y 8: la recompensa. Continuidad del sobre: hay UN solo sobre (el del juego, el mismo del viaje)
 * y siempre está en un lugar identificable. Papá Noel lo ve venir y prepara la mano → el sobre baja en
 * arco desde la ventana hasta su mano levantada (ancla de la pose "recibiendo") → lo atrapa (¡chispas!) →
 * lo baja para mirarlo ("agarrando") → lo sostiene contra el pecho → lo abre (solapa levantada) → recién ahí
 * aparece la hoja y la lee → se emociona → feliz → saluda → cierre con las manos en el corazón.
 * El sobre pasa de mano en mano por las anclas de cada pose (Sprite `held`), con los dedos dibujados por
 * delante; nunca se duplica ni salta. El texto de cada globo dura lo que tarda en leerse en voz alta.
 */
const steps = ['enter', 'notice', 'look', 'catch', 'grab', 'hold', 'open', 'extract', 'read', 'smile', 'cheer', 'wave', 'final'] as const
type Step = (typeof steps)[number]
/** Duración de la acción de cada paso (sin contar la lectura de los globos). */
const action: Record<Exclude<Step, 'final'>, number> = {
  enter: 800, notice: 1000, look: 1600, catch: 650, grab: 900, hold: 900, open: 1100, extract: 1200, read: 2800, smile: 1700, cheer: 1400, wave: 1300,
}
const santaBy: Record<Step, SantaState> = {
  enter: 'wait', notice: 'wait', look: 'reach', catch: 'reach', grab: 'catch', hold: 'hold', open: 'open', extract: 'open', read: 'read', smile: 'moved', cheer: 'happy', wave: 'wave', final: 'love',
}
const elfABy: Record<Step, ElfState> = {
  enter: 'wait', notice: 'surprised', look: 'point', catch: 'point', grab: 'point', hold: 'point', open: 'wait', extract: 'wait', read: 'wait', smile: 'wait', cheer: 'cheer', wave: 'wave', final: 'cheer',
}
const elfBBy: Record<Step, ElfState> = {
  enter: 'walk', notice: 'walk', look: 'walk', catch: 'surprised', grab: 'surprised', hold: 'wait', open: 'wait', extract: 'wait', read: 'wait', smile: 'wait', cheer: 'cheer', wave: 'cheer', final: 'wave',
}
const renoBy: Record<Step, RenoState> = {
  enter: 'idle', notice: 'brake', look: 'brake', catch: 'brake', grab: 'idle', hold: 'idle', open: 'idle', extract: 'idle', read: 'idle', smile: 'idle', cheer: 'cheer', wave: 'cheer', final: 'idle',
}
const sounds: Partial<Record<Step, Sound>> = { notice: 'magic', catch: 'seal', open: 'fold', extract: 'fold', smile: 'sparkle', cheer: 'bells' }

/** Lo que dice Papá Noel en cada paso (null: no habla). */
function sayFor(step: Step, words: string): string | null {
  switch (step) {
    case 'notice': return '¿Y eso? ¿Viene para acá?'
    case 'hold': return '¡Una carta para mí!'
    case 'read': return `«Querido Papá Noel: ${words}»`
    case 'smile': return '¡Mirá vos qué hermoso deseo!'
    case 'cheer': return '¡Jo, jo, jo! ¡Qué alegría recibir tu carta!'
    case 'wave': return '¡Gracias por escribirme!'
    default: return null
  }
}

/** Lo que Papá Noel lee en voz alta: el comienzo de la carta, en una línea. */
function excerpt(text: string, max = 90) {
  // Cada renglón (sin la viñeta de las ideas) separado por un punto medio.
  const flat = text.split('\n').map(line => line.replace(/^\s*[•*-]\s*/, '').trim()).filter(Boolean).join(' · ')
  return flat.length > max ? `${flat.slice(0, max).replace(/\s+\S*$/, '').replace(/[\s·,]+$/, '')}…` : flat
}

type Props = { kid: KidId; letter: Letter; onAgain: () => void; onHome: () => void }

// Chispas donde lo atrapa: la mano levantada de la pose "recibiendo".
const catchAt = anchorOf(santa, 'recibiendo-carta', 'sobre') ?? { x: 25, y: 36 }
const burstAt = { '--cx': `${catchAt.x}%`, '--cy': `${catchAt.y}%` } as CSSProperties

export function House({ kid, letter, onAgain, onHome }: Props) {
  const reduced = useReducedMotion()
  const [step, setStep] = useState<Step>(reduced ? 'final' : 'enter')
  const [skipped, setSkipped] = useState(false)
  const words = excerpt(letter.text)
  // Cada paso dura lo más largo entre su acción y la lectura de su globo (ritmo infantil, en voz alta).
  const timeline = useMemo(
    () => steps.slice(0, -1).map(s => Math.max(action[s as Exclude<Step, 'final'>], readingMs([sayFor(s, words)], PACE_KIDS))),
    [words],
  )
  useTimeline(timeline, i => { setStep(steps[i]); const s = sounds[steps[i]]; if (s) play(s) }, () => setStep('final'), !reduced && !skipped)

  // Por dónde entra: la puerta de la casa (la misma de la toma exterior) queda fuera de cuadro a la derecha;
  // la luz cálida que entra por ella se ve en la sala y el sobre aparece en ese borde, a media altura.
  // El punto de partida se mide (no se adivina): diferencia entre ese borde y la mano levantada.
  const santaBox = useRef<HTMLDivElement>(null)
  const [from, setFrom] = useState({ x: 300, y: -260 })
  useLayoutEffect(() => {
    const measure = () => {
      const box = santaBox.current?.getBoundingClientRect()
      if (!box) return
      const hand = { x: box.left + (catchAt.x / 100) * box.width, y: box.top + (catchAt.y / 100) * box.height }
      setFrom({ x: Math.round(window.innerWidth - 44 - hand.x), y: Math.round(window.innerHeight * 0.55 - hand.y) })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const at = steps.indexOf(step)
  const reached = (s: Step) => at >= steps.indexOf(s)
  const between = (from: Step, to: Step) => reached(from) && !reached(to)
  const say = sayFor(step, words)

  // El sobre, uno solo y siempre a la vista:
  //   notice  → entra por la puerta (borde derecho, con su luz); Papá Noel lo ve, todavía quieto.
  //   look    → baja en arco y frena en el último tramo, justo donde está su mano levantada.
  //   catch   → contacto: el sobre se aplasta en la mano (todavía en la pose "recibiendo").
  //   grab…open → pasa de mano en mano por las anclas de cada pose.
  //   extract → abierto, la hoja sale de adentro; recién después la pose de lectura (la hoja en la mano).
  const envelope = {
    anchor: 'sobre',
    from: 'recibiendo-carta',
    className: `house-env${step === 'notice' ? ' is-coming' : ''}${step === 'look' ? ' is-arriving' : ''}${step === 'catch' ? ' is-caught' : ''}`,
    hidden: !reached('notice') || reached('read'),
    children: step === 'open' || step === 'extract' ? <OpenEnvelope sheet={step === 'extract'} /> : <ClosedEnvelope />,
  }

  return (
    <section className={`scene house step-${step}${reached('final') ? ' is-final' : ''}`} aria-labelledby="house-title">
      <h2 id="house-title" className="sr-only">La casa de Papá Noel</h2>
      <div className="room">
        <Interior />
        <img className="room__mailbox" src={buzon} alt="" width={361} height={520} />
        <div className="room__reno"><Sprite character={reno} state={renoBy[step]} flip /></div>
        <div className="room__elf room__elf--a"><Sprite character={duende} state={elfABy[step]} /></div>
        <div className={`room__elf room__elf--b${reduced ? '' : ' is-walking-in'}`}><Sprite character={duende} state={elfBBy[step]} flip /></div>

        <i className={`room__spill${between('notice', 'grab') ? ' is-on' : ''}`} aria-hidden="true" />
        <div ref={santaBox} className="room__santa" style={{ '--aspect': santa.aspect, '--from-x': `${from.x}px`, '--from-y': `${from.y}px`, ...burstAt } as CSSProperties}>
          <Sprite character={santa} state={santaBy[step]} held={envelope} />
          {step === 'catch' && <Burst count={12} spread={90} className="held__burst" />}
          {between('smile', 'wave') && <div className="hearts" aria-hidden="true"><i /><i /><i /><i /><i /></div>}
          {say && (
            <p key={step} className={`bubble santa-say${step === 'read' ? ' santa-say--read held__letter' : ''}`} aria-live="polite">{say}</p>
          )}
        </div>
        {step === 'cheer' && <p className="bubble elves-say">¡Los duendes están chochos!</p>}
      </div>

      {!reduced && step === 'look' && <StarTrail selector=".house .house-env" />}
      {!reduced && !reached('final') && (
        <button className="btn btn--ghost journey__skip" onClick={() => { setSkipped(true); setStep('final') }}>Saltar al final</button>
      )}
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
