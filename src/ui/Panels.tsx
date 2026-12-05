import { useEffect, useState, type CSSProperties } from 'react'
import { characters } from '../characters/registry'
import { choices, progressLine } from '../game/script'
import { play } from '../game/sfx'
import type { Beat, Choice, ChoiceId } from '../game/types'
import { Avatar } from './Avatar'
import { Signature } from './Signature'

export function IntroPanel({ onStart, seen }: { onStart: () => void; seen: boolean }) {
  return (
    <div className="panel panel--intro">
      <p className="lead">
        24 de diciembre. 38° a la sombra. Los renos de paro. Y el gordo encajado en la chimenea <em>de la parrilla</em>.
      </p>
      <button className="btn btn--primary" onClick={() => { play('tap'); onStart() }}>
        {seen ? 'Volver al quilombo' : 'Arrancar el operativo'}
        <span aria-hidden="true">→</span>
      </button>
      <p className="meta">6 decisiones · 6 finales · 0 garantías</p>
      <Signature />
    </div>
  )
}

export function ScriptBar({ beat, index, count, label, onSkip }: { beat: Beat; index: number; count: number; label: string; onSkip: () => void }) {
  const speaker = beat.say ? characters[beat.say.who].name : null
  return (
    <div className="panel panel--script">
      <div className="script__top">
        <span className="eyebrow"><i className="rec" />{label}</span>
        <button className="btn btn--ghost" onClick={onSkip}>Adelantar <span aria-hidden="true">⏭</span></button>
      </div>
      <div className="script__dots" aria-hidden="true" style={{ '--dur': `${beat.duration}ms` } as CSSProperties}>
        {Array.from({ length: count }).map((_, i) => <i key={i} className={i < index ? 'is-done' : i === index ? 'is-now' : ''} />)}
      </div>
      <p key={beat.id} className="script__line" aria-live="polite">
        {beat.say ? <><b>{speaker}:</b> «{beat.say.text}»</> : beat.caption ?? beat.bang ?? '…'}
      </p>
    </div>
  )
}

const RISK = ['', 'tranqui', 'meh', 'picante', 'peligroso', 'catástrofe']

export function ChoiceDeck({ found, onChoose }: { found: ChoiceId[]; onChoose: (id: ChoiceId) => void }) {
  const [picked, setPicked] = useState<ChoiceId | null>(null)

  function pick(choice: Choice) {
    if (picked) return
    play('pop')
    setPicked(choice.id)
    // El mazo "suelta" la carta antes de arrancar la escena.
    window.setTimeout(() => onChoose(choice.id), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380)
  }

  return (
    <div className={`panel panel--choices ${picked ? 'has-pick' : ''}`}>
      <div className="panel__head">
        <h2>Che, ¿cómo lo sacamos?</h2>
        <p>Elegí una. Después no digas que nadie te avisó.</p>
      </div>
      <div className="deck" role="group" aria-label="Elegí cómo rescatar a Papá Noel">
        {choices.map((choice, i) => (
          <button
            key={choice.id}
            className={`card ${picked === choice.id ? 'is-picked' : ''} ${found.includes(choice.id) ? 'is-found' : ''}`}
            style={{ '--i': i } as CSSProperties}
            onClick={() => pick(choice)}
            disabled={Boolean(picked)}
          >
            <span className="card__crew">{choice.crew.slice(0, 2).map(id => <Avatar key={id} id={id} size={34} />)}</span>
            <strong>{choice.title}</strong>
            <small>{choice.hint}</small>
            <span className="card__foot">
              <span className={`risk risk--${choice.risk}`} aria-label={`Riesgo: ${RISK[choice.risk]}`}>
                {[1, 2, 3, 4, 5].map(n => <i key={n} className={n <= choice.risk ? 'is-on' : ''} />)}
                <em>{RISK[choice.risk]}</em>
              </span>
              {found.includes(choice.id) && <span className="card__seen">visto</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Meter({ label, value, delay }: { label: string; value: number; delay: number }) {
  return (
    <div className="meter" style={{ '--v': value, '--d': `${delay}ms` } as CSSProperties}>
      <span>{label}</span>
      <i><b /></i>
      <em>{value}%</em>
    </div>
  )
}

export function EndingCard({ choice, found, onAgain }: { choice: Choice; found: ChoiceId[]; onAgain: () => void }) {
  const { ending } = choice
  const [copied, setCopied] = useState(false)
  useEffect(() => { play('fanfare') }, [choice.id])

  async function share() {
    play('tap')
    const text = `Saqué a Papá Noel de la chimenea y terminó en «${ending.title}». ¿Vos qué hacés? 🎅🔥`
    try {
      if (navigator.share) await navigator.share({ title: 'Papá Noel está hasta las bolas', text, url: window.location.origin })
      else {
        await navigator.clipboard.writeText(`${text} ${window.location.origin}`)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      }
    } catch { /* compartir cancelado */ }
  }

  return (
    <div className="panel panel--ending">
      <div className="ending__stamp" aria-hidden="true">FIN<small>¿feliz?</small></div>
      <span className="eyebrow">{ending.badge}</span>
      <h2>{ending.title}</h2>
      <p className="ending__story">{ending.story}</p>
      <blockquote>«{ending.quote.text}» <cite>— {ending.quote.by}</cite></blockquote>
      <div className="ending__actions">
        <button className="btn btn--primary" onClick={() => { play('tap'); onAgain() }}>Probá otra locura <span aria-hidden="true">↺</span></button>
        <button className="btn btn--secondary" onClick={share}>{copied ? '¡Link copiado!' : 'Mandáselo a alguien'}</button>
      </div>
      <div className="meters">
        <Meter label="Dignidad de Papá Noel" value={ending.stats.dignidad} delay={300} />
        <Meter label="Daño a la propiedad" value={ending.stats.danio} delay={450} />
        <Meter label="Espíritu navideño" value={ending.stats.espiritu} delay={600} />
      </div>
      <div className="collection" aria-label={`Finales descubiertos: ${found.length} de ${choices.length}`}>
        {choices.map((item, i) => (
          <span key={item.id} className={`slot ${found.includes(item.id) ? 'is-found' : ''} ${item.id === choice.id ? 'is-current' : ''}`} title={found.includes(item.id) ? item.ending.title : 'Sin descubrir'}>
            {found.includes(item.id) ? String(i + 1).padStart(2, '0') : '?'}
          </span>
        ))}
        <p>{progressLine(found.length, choices.length)}</p>
      </div>
      <Signature />
    </div>
  )
}
