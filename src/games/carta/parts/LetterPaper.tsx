import { useRef, type PointerEvent } from 'react'
import paper from '../assets/art/carta.webp'
import { MAX_CHARS, stickerNames, type Letter } from '../letter'
import { Sticker } from './Sticker'

type Props = {
  letter: Letter
  /** Si está, la carta se puede escribir y los stickers se mueven / sacan. */
  onChange?: (letter: Letter) => void
  onTyping?: () => void
  className?: string
}

/**
 * La carta: papel ilustrado + "Querido Papá Noel" + lo que escribió el chico + stickers.
 * La misma pieza se usa editable (escritorio) y quieta (sobre, casa de Papá Noel), así lo que
 * se ve doblarse y llegar es exactamente lo que se escribió.
 */
export function LetterPaper({ letter, onChange, onTyping, className = '' }: Props) {
  const paperRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; startX: number; startY: number; moved: boolean } | null>(null)
  const editable = Boolean(onChange)

  const onStickerDown = (event: PointerEvent, id: number) => {
    if (!onChange) return
    event.preventDefault()
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
    drag.current = { id, startX: event.clientX, startY: event.clientY, moved: false }
  }
  const onStickerMove = (event: PointerEvent) => {
    const d = drag.current
    const box = paperRef.current?.getBoundingClientRect()
    if (!d || !box || !onChange) return
    if (Math.hypot(event.clientX - d.startX, event.clientY - d.startY) > 6) d.moved = true
    if (!d.moved) return
    const x = Math.min(94, Math.max(6, ((event.clientX - box.left) / box.width) * 100))
    const y = Math.min(95, Math.max(5, ((event.clientY - box.top) / box.height) * 100))
    onChange({ ...letter, stickers: letter.stickers.map(s => (s.id === d.id ? { ...s, x, y } : s)) })
  }
  const onStickerUp = () => {
    const d = drag.current
    drag.current = null
    // Un toque (sin arrastrar) saca el sticker.
    if (d && !d.moved && onChange) onChange({ ...letter, stickers: letter.stickers.filter(s => s.id !== d.id) })
  }

  return (
    <div ref={paperRef} className={`letter ${editable ? 'is-editable' : ''} ${className}`}>
      <img className="letter__paper" src={paper} alt="" width={842} height={1100} draggable={false} />
      <div className="letter__body">
        <p className="letter__hello">Querido Papá Noel:</p>
        {editable ? (
          <textarea
            className="letter__text"
            value={letter.text}
            maxLength={MAX_CHARS}
            placeholder="Este año me porté… y para Navidad me gustaría…"
            aria-label="Tu carta para Papá Noel"
            spellCheck={false}
            autoComplete="off"
            onChange={event => { onChange?.({ ...letter, text: event.target.value }); onTyping?.() }}
          />
        ) : (
          <p className="letter__text">{letter.text}</p>
        )}
        <p className="letter__bye">¡Con mucho cariño!<span aria-hidden="true"> ♥</span></p>
      </div>
      <div className="letter__stickers">
        {letter.stickers.map(sticker => (
          editable ? (
            <button
              key={sticker.id}
              type="button"
              className="placed-sticker"
              style={{ left: `${sticker.x}%`, top: `${sticker.y}%`, rotate: `${sticker.rot}deg` }}
              aria-label={`Sacar ${stickerNames[sticker.kind]}`}
              onPointerDown={event => onStickerDown(event, sticker.id)}
              onPointerMove={onStickerMove}
              onPointerUp={onStickerUp}
              onPointerCancel={() => { drag.current = null }}
              onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ' || event.key === 'Delete') { event.preventDefault(); onChange?.({ ...letter, stickers: letter.stickers.filter(s => s.id !== sticker.id) }) } }}
            >
              <Sticker kind={sticker.kind} />
            </button>
          ) : (
            <span key={sticker.id} className="placed-sticker" style={{ left: `${sticker.x}%`, top: `${sticker.y}%`, rotate: `${sticker.rot}deg` }}>
              <Sticker kind={sticker.kind} />
            </span>
          )
        ))}
      </div>
    </div>
  )
}
