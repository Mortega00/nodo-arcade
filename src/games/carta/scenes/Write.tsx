import { useEffect, useRef, useState } from 'react'
import { Sprite } from '../../../arcade/anim/Sprite'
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
  const [mood, setMood] = useState<KidState>('idle')
  const [tip, setTip] = useState(0)
  const [nudge, setNudge] = useState(false)
  const moodTimer = useRef(0)

  const act = (next: KidState, ms: number) => {
    setMood(next)
    window.clearTimeout(moodTimer.current)
    moodTimer.current = window.setTimeout(() => setMood('idle'), ms)
  }
  useEffect(() => () => window.clearTimeout(moodTimer.current), [])
  useEffect(() => {
    const t = window.setInterval(() => setTip(i => (i + 1) % tips.length), 6500)
    return () => window.clearInterval(t)
  }, [])

  const ready = letter.text.trim().length > 0
  const finish = () => {
    if (!ready) { setNudge(true); act('laugh', 1400); return }
    onDone()
  }

  return (
    <section className="scene write" aria-labelledby="write-title">
      <Desk />
      <button className="back-btn" onClick={onBack} aria-label="Volver a elegir personaje">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <h2 id="write-title" className="sr-only">Escribí tu carta</h2>

      <div className="write__layout">
        <div className="write__letter">
          <LetterPaper letter={letter} onChange={onChange} onTyping={() => act('write', 1800)} />
        </div>

        <aside className="write__side">
          <div className="write__buddy">
            <p className="bubble" aria-live="polite">{nudge && !ready ? '¡Escribí aunque sea un deseo!' : tips[tip]}</p>
            <div className="write__kid"><Sprite character={kids[kid]} state={mood} /></div>
          </div>

          <div className="tools">
            <p className="tools__label">Ideas para pedir</p>
            <div className="chips">
              {wishIdeas.map(wish => (
                <button key={wish} className="chip" onClick={() => { onChange(addWish(letter, wish)); play('tap'); act('cheer', 1300) }}>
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
                  onClick={() => { onChange(placeSticker(letter, kind)); play('sticker'); act('cheer', 1100) }}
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
