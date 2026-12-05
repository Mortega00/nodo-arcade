import { useEffect, useState, type CSSProperties } from 'react'
import { characters } from '../characters/registry'
import { choices, progressLine } from '../game/script'
import { play } from '../game/sfx'
import type { Beat, Choice, ChoiceId } from '../game/types'
import { Avatar } from './Avatar'
import { Signature } from './Signature'

/** Pantalla de START: título (en el HUD), una línea de gancho y el botón para empezar. */
export function IntroPanel({ onStart }: { onStart: () => void }) {
  return (
    <div className="panel panel--intro">
      <p className="lead">Una Navidad a 38 grados, una parrilla con chimenea y un gordo <em>encajado</em>.</p>
      <button className="btn btn--primary" onClick={() => { play('tap'); onStart() }} autoFocus>
        Comenzar
        <span aria-hidden="true">→</span>
      </button>
      <p className="meta">6 decisiones · 6 finales · 0 garantías</p>
      <Signature />
    </div>
  )
}

type Controls = { onNext: () => void; onSkip: () => void }

/** Botones de ritmo: "Siguiente" adelanta el momento (sin cortar una animación) y "Saltear" la escena entera. */
function Pace({ onNext, onSkip, skipLabel }: Controls & { skipLabel: string }) {
  return (
    <div className="script__controls">
      <button className="btn btn--ghost btn--small" onClick={onSkip}>{skipLabel} <span aria-hidden="true">⏭</span></button>
      <button className="btn btn--next" onClick={() => { play('tap'); onNext() }}>Siguiente <span aria-hidden="true">›</span></button>
    </div>
  )
}

function Dots({ index, count, total }: { index: number; count: number; total: number }) {
  return (
    <div className="script__dots" aria-hidden="true" style={{ '--dur': `${total}ms` } as CSSProperties}>
      {Array.from({ length: count }).map((_, i) => <i key={i} className={i < index ? 'is-done' : i === index ? 'is-now' : ''} />)}
    </div>
  )
}

/** Introducción breve: la historia en pocas frases que se van sumando, como placas de una película. */
export function StoryPanel({ lines, index, total, ...controls }: Controls & { lines: string[]; index: number; total: number }) {
  return (
    <div className="panel panel--story">
      <Dots index={index} count={lines.length} total={total} />
      <div className="story__lines" aria-live="polite">
        {lines.slice(0, index + 1).map((line, i) => (
          <p key={i} className={`story__line ${i === index ? 'is-now' : ''} ${i === lines.length - 1 ? 'is-punch' : ''}`}>{line}</p>
        ))}
      </div>
      <Pace {...controls} skipLabel="Saltear intro" />
    </div>
  )
}

export function ScriptBar({ beat, index, count, total, label, ...controls }: Controls & { beat: Beat; index: number; count: number; total: number; label: string }) {
  const speaker = beat.say ? characters[beat.say.who].name : null
  return (
    <div className="panel panel--script">
      <div className="script__top">
        <span className="eyebrow"><i className="rec" />{label}</span>
      </div>
      <Dots index={index} count={count} total={total} />
      <div key={beat.id} className="script__text" aria-live="polite">
        {/* La narración y el diálogo se muestran juntos: ninguno pisa al otro. */}
        {beat.caption && <p className="script__caption">{beat.caption}</p>}
        {beat.say && <p className="script__line"><b>{speaker}:</b> «{beat.say.text}»</p>}
        {!beat.caption && !beat.say && <p className="script__line script__line--bang">{beat.bang ?? '…'}</p>}
      </div>
      <Pace {...controls} skipLabel="Saltear escena" />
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
