import { Sprite } from '../../../arcade/anim/Sprite'
import { renoMapa, santaMapa } from '../../../polo/cast'
import { NodoMark } from '../../../arcade/brand/NodoMark'
import { play, unlockAudio } from '../../carta/audio'
import { INTRO } from '../story'
import planisferio from '../assets/planisferio.webp'
import decoracion from '../assets/decoracion.webp'

/*
 * Portada del juego, con el planisferio pintado de Work como ilustración (decorativa: el mapa jugable es otro,
 * con geografía real). Dos versiones:
 *   · abierta: título, la invitación y "¡Vamos a buscarlo!".
 *   · cerrada (todavía no se mandó ninguna carta mágica desde este dispositivo): una invitación tierna a
 *     mandar una, con la alternativa para familias del saludo mágico. Sin datos de nadie, sin apuro.
 */
function Backdrop() {
  return (
    <div className="opening__art" aria-hidden="true">
      <img className="opening__map" src={planisferio} alt="" />
      <img className="opening__stars" src={decoracion} alt="" />
    </div>
  )
}

function Characters() {
  return (
    <div className="opening__cast" aria-hidden="true">
      <div className="opening__santa"><Sprite character={santaMapa} state="point" /></div>
      <div className="opening__reno"><Sprite character={renoMapa} state="look" flip /></div>
    </div>
  )
}

export function Intro({ onStart }: { onStart: () => void }) {
  return (
    <section className="opening" aria-labelledby="opening-title">
      <Backdrop />
      <Characters />
      <div className="opening__card">
        <h1 id="opening-title" className="opening__title">{INTRO.title}</h1>
        <p className="opening__text">{INTRO.text}</p>
        <button className="btn btn--gold btn--big" onClick={() => { unlockAudio(); play('pick'); onStart() }}>{INTRO.cta}</button>
        <a className="opening__back" href="/">Volver a NODO Arcade</a>
      </div>
    </section>
  )
}

export function Locked() {
  return (
    <section className="opening is-locked" aria-labelledby="opening-title">
      <Backdrop />
      <Characters />
      <div className="opening__card">
        <p className="opening__kicker">Primero, una carta mágica</p>
        <h1 id="opening-title" className="opening__title">{INTRO.title}</h1>
        <p className="opening__text">
          Para salir a buscar a Papá Noel, primero hay que mandarle una carta mágica. ¡Cuando llegue al Polo Norte,
          este mapa se abre!
        </p>
        <a className="btn btn--gold btn--big" href="/carta/">Escribir mi carta</a>
        <p className="opening__family">
          <strong>¿Prefieren no escribir?</strong> También pueden mandar un saludo mágico, sin deseos ni nombres.
        </p>
        <a className="btn btn--ghost" href="/carta/?saludo=1">Mandar un saludo mágico</a>
        <p className="opening__fine">El mapa se abre en este dispositivo y en este navegador. No se guarda nada de la carta.</p>
        <a className="opening__back" href="/">Volver a NODO Arcade</a>
      </div>
      <NodoMark lead="un juego de" className="opening__mark" />
    </section>
  )
}
