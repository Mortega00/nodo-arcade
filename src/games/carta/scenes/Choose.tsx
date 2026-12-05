import { Sprite } from '../../../arcade/anim/Sprite'
import { kids, type KidId } from '../cast'
import { Garland } from '../parts/NightSky'
import { Burst } from '../parts/Burst'
import { NightBackdrop } from './Welcome'

type Props = { selected: KidId | null; onSelect: (id: KidId) => void; onNext: () => void; onBack: () => void }

const order: KidId[] = ['nene', 'nena']

export function Choose({ selected, onSelect, onNext, onBack }: Props) {
  return (
    <section className="scene choose" aria-labelledby="choose-title">
      <NightBackdrop />
      <Garland className="welcome__garland" count={9} />
      <button className="back-btn" onClick={onBack} aria-label="Volver al inicio">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>

      <h2 id="choose-title" className="scene-title">¿Quién te acompaña a escribir?</h2>

      <div className="choose__row" role="radiogroup" aria-label="Elegí tu personaje">
        {order.map((id, i) => {
          const isOn = selected === id
          const state = isOn ? 'happy' : 'idle'
          return (
            <button
              key={id}
              role="radio"
              aria-checked={isOn}
              className={`kid-pick${isOn ? ' is-on' : ''}${selected && !isOn ? ' is-off' : ''}`}
              onClick={() => onSelect(id)}
            >
              <span className="kid-pick__spot" aria-hidden="true" />
              <span className="kid-pick__sprite">
                {/* El de la derecha mira hacia el centro. */}
                <Sprite character={kids[id]} state={state} flip={i === 1} />
              </span>
              {isOn && <Burst key={id} />}
              <span className="kid-pick__label">{kids[id].name}</span>
            </button>
          )
        })}
      </div>

      <div className="choose__cta">
        {selected
          ? <button className="btn btn--gold btn--big" onClick={onNext}>¡Vamos a escribir!</button>
          : <p className="hint">Tocá a uno de los dos</p>}
      </div>
    </section>
  )
}
