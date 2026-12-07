import type { CSSProperties, ReactNode } from 'react'
import { NodoMark } from '../arcade/brand/NodoMark'
import { games, type GameEntry } from '../arcade/games'
// Miniaturas livianas (una pose de cada juego). El lobby no carga nada más de los juegos.
// Es el catálogo infantil: solo personajes tiernos del universo de la carta.
import cartaThumb from '../games/carta/assets/poses/santa/saludando.webp'
import dondeThumb from '../polo/assets/poses/reno/mirando-mapa.webp'

const INK = '#4a151d'

// Ícono para los juegos que todavía no existen: dibujos simples, no arte del juego.
const icons: Record<string, ReactNode> = {
  'cuanto-falta': (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="54" r="34" fill="#fff5e3" stroke={INK} strokeWidth="6" />
      <path d="M50 54V34M50 54l14 10" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M30 18l-12 10M70 18l12 10" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    </svg>
  ),
  'donde-anda': (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 92S20 60 20 40a30 30 0 0160 0c0 20-30 52-30 52z" fill="#f22a39" stroke={INK} strokeWidth="6" />
      <circle cx="50" cy="40" r="11" fill="#fff5e3" stroke={INK} strokeWidth="5" />
    </svg>
  ),
  reyes: (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M14 76L20 30l18 20 12-28 12 28 18-20 6 46z" fill="#ffc73c" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <circle cx="50" cy="62" r="7" fill="#f22a39" stroke={INK} strokeWidth="4" />
    </svg>
  ),
}

const thumbs: Record<string, string> = { carta: cartaThumb, 'donde-anda': dondeThumb }

function Card({ game, index }: { game: GameEntry; index: number }) {
  const playable = game.status === 'jugable'
  const style = { '--bg': game.colors[0], '--accent': game.colors[1], animationDelay: `${index * 90}ms` } as CSSProperties
  const body = (
    <>
      <span className="card__art">
        {thumbs[game.id] ? <img src={thumbs[game.id]} alt="" loading="lazy" /> : icons[game.id]}
      </span>
      <span className="card__text">
        <span className="card__tag">{playable ? game.after ?? `Para ${game.audience}` : 'Próximamente'}</span>
        <span className="card__title">{game.title}</span>
        <span className="card__pitch">{game.pitch}</span>
        {playable && <span className="card__cta">Jugar</span>}
      </span>
    </>
  )
  return playable ? (
    <a className="card" href={game.path} style={style}>{body}</a>
  ) : (
    <div className="card is-soon" style={style} aria-disabled="true">{body}</div>
  )
}

export function Hub() {
  return (
    <main className="hub">
      <header className="hub__head">
        <p className="hub__kicker">Navidad 2026</p>
        <h1 className="hub__title">NODO <span>Arcade</span></h1>
        <p className="hub__lead">Juegos navideños para chicos y familias: escribile a Papá Noel, descubrí por dónde anda y esperemos juntos la Navidad.</p>
      </header>
      <section className="hub__grid" aria-label="Juegos">
        {games.map((game, i) => <Card key={game.id} game={game} index={i} />)}
      </section>
      <footer className="hub__foot"><NodoMark lead="hecho por" /></footer>
    </main>
  )
}
