import { NodoMark } from '../../../arcade/brand/NodoMark'
import { Sprite } from '../../../arcade/anim/Sprite'
import { duende, reno } from '../cast'
import { Barrio, Garland, Moon, Sparkles, Stars } from '../parts/NightSky'
import buzon from '../assets/art/buzon.webp'
import trineoSolo from '../assets/art/trineo-solo.webp'

export function NightBackdrop({ sleigh = false }: { sleigh?: boolean }) {
  return (
    <div className="night" aria-hidden="true">
      <Stars />
      <Sparkles count={7} />
      <Moon />
      {sleigh && (
        // El trineo cruza el cielo cada tanto. El trineo con Papá Noel es un recorte del arte aprobado;
        // los tres renos son los del pack, galopando con sus cuadros de "tirando del trineo" a contratiempo.
        <div className="sleigh-pass">
          <div className="sleigh-team">
            <img className="sleigh-team__sleigh" src={trineoSolo} alt="" width={560} height={628} />
            <span className="sleigh-team__reno sleigh-team__reno--1"><Sprite character={reno} state="pull" /></span>
            <span className="sleigh-team__reno sleigh-team__reno--2"><Sprite character={reno} state="pull-b" /></span>
            <span className="sleigh-team__reno sleigh-team__reno--3"><Sprite character={reno} state="pull" /></span>
          </div>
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
