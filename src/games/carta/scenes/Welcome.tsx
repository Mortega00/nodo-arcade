import { NodoMark } from '../../../arcade/brand/NodoMark'
import { Sprite } from '../../../arcade/anim/Sprite'
import { duende, reno } from '../cast'
import { Barrio, Garland, Moon, Sparkles, Stars } from '../parts/NightSky'
import buzon from '../assets/art/buzon.webp'
import trineo from '../assets/art/trineo.webp'

export function NightBackdrop({ sleigh = false }: { sleigh?: boolean }) {
  return (
    <div className="night" aria-hidden="true">
      <Stars />
      <Sparkles count={7} />
      <Moon />
      {sleigh && (
        // El trineo cruza el cielo cada tanto: es un recorte que se traslada (no está animado por cuadros).
        <div className="sleigh-pass">
          <img src={trineo} alt="" width={1100} height={536} />
        </div>
      )}
      <Barrio className="night__barrio" />
    </div>
  )
}

export function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <section className="scene welcome" aria-labelledby="welcome-title">
      <NightBackdrop sleigh />
      <Garland className="welcome__garland" />

      <div className="welcome__copy">
        <h1 id="welcome-title" className="big-title">
          <span>Tu carta</span>
          <span>a Papá Noel</span>
        </h1>
        <p className="lead">¿Tenés un deseo para esta Navidad? ¡Vamos a escribirle una carta a Papá Noel!</p>
        <button className="btn btn--gold btn--big" onClick={onStart}>¡Quiero escribir mi carta!</button>
      </div>

      <div className="welcome__cast" aria-hidden="true">
        <div className="welcome__reno"><Sprite character={reno} state="idle" /></div>
        <div className="welcome__mailbox">
          <div className="welcome__elf"><Sprite character={duende} state="peek" /></div>
          <img className="mailbox" src={buzon} alt="" width={361} height={520} />
        </div>
      </div>

      <footer className="welcome__foot">
        <p className="privacy-note">Para las familias: la carta no se guarda ni se envía a ningún lado. Es un juego, y se borra al cerrar.</p>
        <NodoMark lead="una carta mágica de" className="nodo-mark--night" />
      </footer>
    </section>
  )
}
