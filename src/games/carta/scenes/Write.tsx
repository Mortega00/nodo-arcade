import { useEffect, useRef, useState } from 'react'
import { anchorOf } from '../../../arcade/anim/clips'
import { Sprite } from '../../../arcade/anim/Sprite'
import type { CSSProperties } from 'react'
import { play } from '../audio'
import { kids, type KidId, type KidState } from '../cast'
import { addWish, MAX_STICKERS, placeSticker, stickerKinds, stickerNames, wishIdeas, type Letter } from '../letter'
import { Desk } from '../parts/Desk'
import { LetterPaper } from '../parts/LetterPaper'
import { Sticker } from '../parts/Sticker'

type Props = { kid: KidId; letter: Letter; onChange: (letter: Letter) => void; onBack: () => void; onDone: () => void }

const tips = [
  '¡Contale cómo te portaste este año!',
  'Podés pedir algo para tu familia también.',
  '¿Le ponemos stickers? ¡Quedan re lindos!',
  'Si no sabés qué pedir, tocá una idea.',
]

export function Write({ kid, letter, onChange, onBack, onDone }: Props) {
  // El chico arranca con el lápiz listo; escribe mientras se tipea, piensa si nadie hace nada y festeja los stickers.
  const [mood, setMood] = useState<KidState>('ready')
  const [tip, setTip] = useState(0)
  const [say, setSay] = useState<string | null>(null)
  const [nudge, setNudge] = useState(false)
  const moodTimer = useRef(0)
  const idleTimer = useRef(0)
  const sayTimer = useRef(0)

  /** Actúa un estado un rato y vuelve a "listo con el lápiz"; si nadie hace nada, se pone a pensar. */
  const act = (next: KidState, ms: number) => {
    setMood(next)
    window.clearTimeout(moodTimer.current)
    window.clearTimeout(idleTimer.current)
    moodTimer.current = window.setTimeout(() => setMood('ready'), ms)
    idleTimer.current = window.setTimeout(() => setMood('think'), ms + 7000)
  }
  const speak = (text: string) => {
    setSay(text)
    window.clearTimeout(sayTimer.current)
    sayTimer.current = window.setTimeout(() => setSay(null), 2600)
  }
  useEffect(() => {
    moodTimer.current = window.setTimeout(() => act('ready', 0), 650)
    return () => [moodTimer, idleTimer, sayTimer].forEach(t => window.clearTimeout(t.current))
  }, [])
  useEffect(() => {
    const t = window.setInterval(() => setTip(i => (i + 1) % tips.length), 6500)
    return () => window.clearInterval(t)
  }, [])

  const ready = letter.text.trim().length > 0
  const finish = () => {
    if (!ready) { setNudge(true); setMood('think'); return }
    onDone()
  }
  const pencil = anchorOf(kids[kid], 'escribiendo', 'lapiz') ?? { x: 53, y: 62 }
  const kidPlace = { '--aspect': kids[kid].aspect, '--tip-x': pencil.x, '--tip-y': pencil.y } as CSSProperties
  const bubble = nudge && !ready ? '¡Escribí aunque sea un deseo!' : say ?? tips[tip]

  return (
    <section className="scene write" aria-labelledby="write-title">
      <Desk />
      <button className="back-btn" onClick={onBack} aria-label="Volver a elegir personaje">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <h2 id="write-title" className="sr-only">Escribí tu carta</h2>

      <div className="write__layout">
        <div className="write__letter">
          <LetterPaper letter={letter} onChange={onChange} onTyping={() => act('write', 1400)} />
          {/* Sentado en el borde de la carta: la punta del lápiz toca el papel (ancla "lapiz" de la pose). */}
          <div className="write__kid" aria-hidden="true" style={kidPlace}><Sprite character={kids[kid]} state={mood} /></div>
        </div>

        <aside className="write__side">
          <div className="write__buddy">
            <p className="bubble" aria-live="polite">{bubble}</p>
          </div>

          <div className="tools">
            <p className="tools__label">Ideas para pedir</p>
            <div className="chips">
              {wishIdeas.map(wish => (
                <button key={wish} className="chip" onClick={() => { onChange(addWish(letter, wish)); play('tap'); act('write', 1500); speak('¡Mirá vos qué hermoso deseo!') }}>
                  + {wish}
                </button>
              ))}
            </div>
            <p className="tools__label">
              Stickers <small>{letter.stickers.length}/{MAX_STICKERS} · tocá uno pegado para sacarlo</small>
            </p>
            <div className="sticker-tray">
              {stickerKinds.map(kind => (
                <button
                  key={kind}
                  className="sticker-btn"
                  disabled={letter.stickers.length >= MAX_STICKERS}
                  aria-label={`Pegar ${stickerNames[kind]}`}
                  onClick={() => { onChange(placeSticker(letter, kind)); play('sticker'); act('yay', 900); speak('¡Qué lindo queda!') }}
                >
                  <Sticker kind={kind} />
                </button>
              ))}
            </div>
          </div>

          <button className={`btn btn--gold btn--big write__done${ready ? '' : ' is-waiting'}`} onClick={finish}>
            ¡Mi carta está lista!
          </button>
        </aside>
      </div>
    </section>
  )
}
