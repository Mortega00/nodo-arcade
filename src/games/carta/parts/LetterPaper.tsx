import { useId, useRef, type PointerEvent } from 'react'
import paper from '../assets/art/carta.webp'
import { cleanSignature, MAX_CHARS, MAX_SIGNATURE, signatureName, stickerNames, type Letter } from '../letter'
import { Sticker } from './Sticker'

type Props = {
  letter: Letter
  /** Si está, la carta se puede escribir y los stickers se mueven / sacan. */
  onChange?: (letter: Letter) => void
  onTyping?: () => void
  className?: string
}

/**
 * La carta: papel ilustrado + "Querido Papá Noel" + lo que escribió el chico + firma (opcional) + stickers.
 * La misma pieza se usa editable (escritorio) y quieta (sobre, casa de Papá Noel), así lo que
 * se ve doblarse y llegar es exactamente lo que se escribió.
 */
export function LetterPaper({ letter, onChange, onTyping, className = '' }: Props) {
  const paperRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; startX: number; startY: number; moved: boolean } | null>(null)
  const editable = Boolean(onChange)
  const signId = useId()
  const name = signatureName(letter)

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
            placeholder={'Esta Navidad me gustaría contarte…\nMi deseo es…'}
            aria-label="Tu carta para Papá Noel"
            spellCheck={false}
            autoComplete="off"
            onChange={event => { onChange?.({ ...letter, text: event.target.value }); onTyping?.() }}
          />
        ) : (
          <p className="letter__text">{letter.text}</p>
        )}
        {/*
          Firma: "Con mucho cariño, ______". Opcional: un nombre de pila o un apodo corto. Se muestra siempre
          como texto. Sin firma, la carta cierra igual ("¡Con mucho cariño!").
        */}
        {editable ? (
          <div className="letter__sign">
            <label className="letter__ask" htmlFor={signId}>¿Cómo querés firmar tu cartita? <small>(si querés)</small></label>
            <p className="letter__bye">
              <span>Con mucho cariño,</span>
              <input
                id={signId}
                className="letter__name"
                type="text"
                name="firma-carta"
                value={letter.signature}
                maxLength={MAX_SIGNATURE}
                placeholder="tu nombre"
                autoComplete="off"
                autoCapitalize="words"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="done"
                aria-describedby={signId + "-hint"}
                onChange={event => onChange?.({ ...letter, signature: cleanSignature(event.target.value) })}
                onKeyDown={event => { if (event.key === 'Enter') (event.target as HTMLInputElement).blur() }}
              />
              <span aria-hidden="true"> ♥</span>
            </p>
            <span id={signId + "-hint"} className="sr-only">Solo tu nombre de pila o un apodo. No hace falta apellido. Podés dejarlo vacío.</span>
          </div>
        ) : (
          <p className="letter__bye">
            {name ? <>Con mucho cariño, <span className="letter__signed">{name}</span></> : '¡Con mucho cariño!'}
            <span aria-hidden="true"> ♥</span>
          </p>
        )}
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
