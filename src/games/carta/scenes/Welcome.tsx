import { useState } from 'react'
import { NodoMark } from '../../../arcade/brand/NodoMark'
import { play } from '../audio'
import { Sprite } from '../../../arcade/anim/Sprite'
import { duende, reno, santa } from '../cast'
import { LINES } from '../narration'
import { useLine } from '../score'
import { Interior } from '../parts/Interior'
import { Barrio, Garland, Moon, Sparkles, Stars } from '../parts/NightSky'
import buzon from '../assets/art/buzon.webp'
import trineoSolo from '../assets/art/trineo-solo.webp'
import pueblo from '../assets/art/pueblo.webp'

export function NightBackdrop({ sleigh = false }: { sleigh?: boolean }) {
  return (
    <div className="night" aria-hidden="true">
      <Stars />
      <Sparkles count={7} />
      <Moon />
      {sleigh && (
        // El trineo cruza el cielo en un ciclo de tres pasadas, siempre de izquierda a derecha y saliendo
        // entero de cuadro antes de la siguiente (con una pausa de cielo vacío entre pasadas):
        //   A · vuelo tranquilo   B · vuelo ondulado (todo el equipo se inclina junto: trineo y renos
        //   nunca se separan)   C · cae un regalo del trineo y se deshace en chispas antes de tocar el barrio.
        // El trineo con Papá Noel es un recorte del arte aprobado; los renos, los del pack (cuadros "tirando").
        // Con movimiento reducido queda quieto en el cielo, sin recorrido.
        <div className="sleigh-pass">
          <div className="sleigh-wave">
            <div className="sleigh-team">
              <img className="sleigh-team__sleigh" src={trineoSolo} alt="" width={560} height={628} />
              <span className="sleigh-team__reno sleigh-team__reno--1"><Sprite character={reno} state="pull" /></span>
              <span className="sleigh-team__reno sleigh-team__reno--2"><Sprite character={reno} state="pull-b" /></span>
              <span className="sleigh-team__reno sleigh-team__reno--3"><Sprite character={reno} state="pull" /></span>
            </div>
            <span className="sleigh-gift"><i /></span>
          </div>
        </div>
      )}
      <Barrio className="night__barrio" />
    </div>
  )
}

/*
 * Pantalla de inicio: título y botón "Empezar". Al tocarlo, un cuento corto en dos viñetas (la casita
 * encendida en el Polo Norte; Papá Noel esperando cartas). Cada viñeta queda quieta hasta que el chico
 * toca "Siguiente": nada avanza solo, para que se pueda leer en voz alta. "Saltar cuento" va directo a
 * elegir personaje. Aparece solo al empezar una partida; "Escribir otra carta" no la repite.
 */
const STORY = [
  { id: 'casita', line: LINES.cuento1 },
  { id: 'espera', line: LINES.cuento2 },
] as const

/** Viñeta 1: la casa de Papá Noel (arte aprobado del pueblo, encuadrada en la puerta y las ventanas). */
function VignetteHouse() {
  return (
    <div className="vignette vignette--casita">
      <img src={pueblo} alt="" width={1672} height={941} />
      <i className="vignette__glow" />
    </div>
  )
}

/** Viñeta 2: Papá Noel en su sala, esperando (pose "espera" del pack tierno). */
function VignetteWaiting() {
  return (
    <div className="vignette vignette--espera">
      <div className="vignette__room"><Interior /></div>
      <div className="vignette__santa"><Sprite character={santa} state="wait" /></div>
    </div>
  )
}

export function Welcome({ onStart }: { onStart: () => void }) {
  const [story, setStory] = useState(false)
  const [page, setPage] = useState(0)
  const last = page === STORY.length - 1
  // La voz de la viñeta (si está grabada) suena recién con el cuento abierto: siempre después de un toque.
  useLine(STORY[page].line, story)

  return (
    <section className={`scene welcome${story ? ' is-story' : ''}`} aria-labelledby="welcome-title">
      <NightBackdrop sleigh />
      <Garland className="welcome__garland" />

      <div className="welcome__copy">
        <h1 id="welcome-title" className="big-title">
          <span>Tu carta</span>
          <span>a Papá Noel</span>
        </h1>
        {!story ? (
          <>
            <p className="lead">Una carta mágica para escribirle a Papá Noel.</p>
            <button className="btn btn--gold btn--big" onClick={() => { play('tap'); setStory(true) }}>Empezar</button>
          </>
        ) : (
          <div className="welcome-story">
            <figure key={STORY[page].id} className="welcome-story__page">
              {page === 0 ? <VignetteHouse /> : <VignetteWaiting />}
              <figcaption className="welcome-story__line" aria-live="polite">{STORY[page].line.text}</figcaption>
            </figure>
            <div className="welcome-story__dots" aria-hidden="true">
              {STORY.map((item, i) => <i key={item.id} className={i === page ? 'is-now' : ''} />)}
            </div>
            <div className="welcome-story__controls">
              {last ? (
                <button className="btn btn--gold btn--big" onClick={onStart} autoFocus>¡Escribir mi carta!</button>
              ) : (
                <>
                  <button className="btn btn--ghost welcome-story__skip" onClick={onStart}>Saltar cuento</button>
                  <button className="btn btn--gold" onClick={() => { play('tap'); setPage(p => p + 1) }} autoFocus>Siguiente ›</button>
                </>
              )}
            </div>
          </div>
        )}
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
