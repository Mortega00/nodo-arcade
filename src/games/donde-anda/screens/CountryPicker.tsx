import { useMemo, useState } from 'react'
import { play } from '../../carta/audio'
import { fold, selectable, type Country, type MapData } from '../geo'

/*
 * "¿Desde qué país nos acompañás?": Argentina destacada (no es la única), una búsqueda y la lista completa.
 * Se elige un PAÍS y nada más: sin ciudad, sin dirección, sin ubicación del dispositivo. La elección vive solo
 * en la memoria de esta pestaña (no se guarda ni se manda a ningún lado).
 */
type Props = { data: MapData; onPick: (country: Country) => void; onSkip: () => void }

export function CountryPicker({ data, onPick, onSkip }: Props) {
  const all = useMemo(() => selectable(data), [data])
  const [query, setQuery] = useState('')
  const argentina = all.find(c => c.id === 'AR')
  const found = query.trim() ? all.filter(c => fold(c.n).includes(fold(query))) : all
  const pick = (country: Country) => { play('pick'); onPick(country) }

  return (
    <section className="picker" aria-labelledby="picker-title">
      <h2 id="picker-title" className="picker__title">¿Desde qué país nos acompañás?</h2>
      {argentina && (
        <button className="btn btn--gold btn--big picker__featured" onClick={() => pick(argentina)}>
          <span aria-hidden="true" className="picker__flag picker__flag--ar" /> Argentina
        </button>
      )}
      <label className="picker__search">
        <span>Buscar otro país</span>
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Por ejemplo: Uruguay"
          autoComplete="off"
          enterKeyHint="search"
          onKeyDown={e => { if (e.key === 'Enter' && found.length === 1) pick(found[0]) }}
        />
      </label>
      <p className="sr-only" aria-live="polite">{found.length} países</p>
      <ul className="picker__list">
        {found.map(c => (
          <li key={c.id}><button className="picker__item" onClick={() => pick(c)}>{c.n}</button></li>
        ))}
        {!found.length && <li className="picker__empty">No encontramos ese país. Probá escribirlo de otra forma.</li>}
      </ul>
      <button className="btn btn--ghost picker__skip" onClick={() => { play('tap'); onSkip() }}>Prefiero ver el mundo entero</button>
    </section>
  )
}
