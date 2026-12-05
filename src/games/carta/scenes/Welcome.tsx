import { useMemo, useState } from 'react'
import { NodoMark } from '../../../arcade/brand/NodoMark'
import { PACE_KIDS, readingMs } from '../../../arcade/dialogue'
import { useReducedMotion, useTimeline } from '../../../arcade/motion'
import { play } from '../audio'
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

/*
 * Pantalla de inicio: título y botón "Empezar". Al tocarlo, una introducción breve y mágica (dos frases que
 * aparecen a ritmo de lectura en voz alta) y la pregunta "¿Mandamos la tuya?". Se puede saltear en todo
 * momento. Aparece solo al empezar una partida (bienvenida); "Escribir otra carta" no la repite.
 * Con movimiento reducido las frases aparecen juntas, sin animación.
 */
const STORY = [
  'Muy lejos, en el Polo Norte, hay una casita llena de luces donde esperan cartas de todas partes.',
  '¿Mandamos la tuya?',
]

export function Welcome({ onStart }: { onStart: () => void }) {
  const reduced = useReducedMotion()
  const [story, setStory] = useState(false)
  const [shown, setShown] = useState(reduced ? STORY.length : 1)
  // Cada frase espera a que la anterior se lea (ritmo infantil, en voz alta).
  const delays = useMemo(() => STORY.slice(0, -1).map(line => readingMs([line], PACE_KIDS)), [])
  useTimeline(delays, () => {}, () => setShown(STORY.length), story && !reduced)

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
          <div className="welcome-story" aria-live="polite">
            {STORY.slice(0, shown).map((line, i) => (
              <p key={i} className={`welcome-story__line${i === STORY.length - 1 ? ' is-question' : ''}`}>{line}</p>
            ))}
            {shown >= STORY.length ? (
              <button className="btn btn--gold btn--big welcome-story__go" onClick={onStart} autoFocus>¡Sí, vamos!</button>
            ) : (
              <button className="btn btn--ghost welcome-story__skip" onClick={onStart}>Saltear</button>
            )}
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
