import { useMemo, useState, type CSSProperties } from 'react'
import { PACE_KIDS, readingMs } from '../../../arcade/dialogue'
import { useReducedMotion } from '../../../arcade/motion'
import { Sprite } from '../../../arcade/anim/Sprite'
import { play } from '../audio'
import { duende, reno } from '../cast'
import { LINES } from '../narration'
import { Caption } from '../parts/Caption'
import { ClosedEnvelope } from '../parts/EnvelopeArt'
import { Barrio, Moon, Sparkles, Stars } from '../parts/NightSky'
import { StarTrail } from '../parts/StarTrail'
import { AerialVillage, CityLights, Globe, Snow } from '../parts/World'
import { useLine, useScore } from '../score'
import pueblo from '../assets/art/pueblo.webp'

/*
 * El viaje mágico: una sola "cámara" que encadena cinco tomas. Cada toma es una capa con su animación
 * CSS (journey.css) y su duración viene de acá (variable --ms), así tiempo y animación no se desfasan.
 * Las tomas se superponen 600 ms (fundido) y el final de una coincide con el comienzo de la siguiente:
 *   despegue → la ciudad se aleja → el planeta → zoom al Polo Norte y su aldea → bajamos a la puerta.
 * El despegue sigue a la carta que salió del buzón mágico (misma carta, mismo sobre, hacia arriba).
 * Cada toma dura lo que su animación o, si es más largo, lo que tarda en leerse su subtítulo en voz alta
 * (ritmo infantil). El viaje se puede pausar (se congelan animación, partitura y voz) o saltear.
 */
const SHOTS = [
  { id: 'despegue', ms: 2800, line: LINES.viajeDespegue },
  { id: 'ciudad', ms: 2700, line: LINES.viajeCiudad },
  { id: 'tierra', ms: 5000, line: LINES.viajeTierra },
  { id: 'polo', ms: 3800, line: LINES.viajePolo },
  { id: 'aldea', ms: 6200, line: LINES.viajeAldea },
] as const
const shots = SHOTS.map(shot => ({ ...shot, ms: Math.max(shot.ms, readingMs([shot.line.text], PACE_KIDS)) }))

// QA: ?toma=tierra arranca el viaje desde esa toma.
const startShot = Math.max(0, shots.findIndex(shot => shot.id === new URLSearchParams(window.location.search).get('toma')))

const glows: [number, number, number][] = [
  [50.5, 27, 7], [32, 34.6, 6], [33, 49.6, 8], [68.6, 34.6, 6], [67.7, 49.6, 8], [11.5, 40, 5], [90.8, 42.5, 5],
  [19.7, 41, 4], [39, 46, 4.5], [61, 46, 4.5], [82.5, 44, 4],
]

export function Journey({ onArrive }: { onArrive: () => void }) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(startShot)
  const [paused, setPaused] = useState(false)
  // Con movimiento reducido: postales quietas que se funden, lo justo para leer cada subtítulo.
  const timeline = useMemo(() => shots.slice(startShot).map(shot => (reduced ? readingMs([shot.line.text], PACE_KIDS) : shot.ms)), [reduced])
  useScore(
    timeline,
    i => {
      setIndex(startShot + i)
      play(['whoosh', 'bells', 'magic', 'sparkle', 'bells'][startShot + i] as Parameters<typeof play>[0])
    },
    () => { play('arrive'); onArrive() },
    { paused },
  )
  // La voz de la toma (si está grabada); en pausa se corta y al seguir vuelve a empezar la frase.
  useLine(shots[index].line, !paused)

  const state = (i: number) => (i === index ? 'is-on' : i < index ? 'is-past' : '')

  return (
    <section className={`scene journey${reduced ? ' is-reduced' : ''}${paused ? ' is-paused' : ''}`} aria-labelledby="journey-title">
      <h2 id="journey-title" className="sr-only">El viaje de tu carta al Polo Norte</h2>

      {/* 1 · Despegue: la carta sale por la ventana y la cámara la sigue hacia arriba. */}
      <div className={`shot shot--despegue ${state(0)}`} style={{ '--ms': `${shots[0].ms}ms` } as CSSProperties}>
        <div className="a-world">
          <div className="a-sky"><Stars /><Sparkles count={5} seed={3} /><Moon /></div>
          <Barrio className="a-barrio" />
        </div>
        <div className="flight a-flight"><ClosedEnvelope className="flyer" /></div>
      </div>

      {/* 2 · La ciudad desde arriba: la cámara se aleja hasta que es un puntito de luz. */}
      <div className={`shot shot--ciudad ${state(1)}`} style={{ '--ms': `${shots[1].ms}ms` } as CSSProperties}>
        <div className="b-cam"><CityLights /></div>
        <div className="b-clouds"><i /><i /><i /><i /></div>
        <div className="flight b-flight"><ClosedEnvelope className="flyer" /></div>
      </div>

      {/* 3 · El planeta: del puntito a la Tierra entera; la carta cruza hacia el norte. */}
      <div className={`shot shot--tierra ${state(2)}`} style={{ '--ms': `${shots[2].ms}ms` } as CSSProperties}>
        <Stars className="space-stars" />
        <div className="globe-box">
          <div className="c-cam"><Globe /></div>
          <div className="flight c-flight"><ClosedEnvelope className="flyer flyer--tiny" /></div>
        </div>
      </div>

      {/* 4 · Zoom al Polo: el blanco del casquete se convierte en la aldea vista desde arriba. */}
      <div className={`shot shot--polo ${state(3)}`} style={{ '--ms': `${shots[3].ms}ms` } as CSSProperties}>
        <Stars className="space-stars" />
        <div className="globe-box"><div className="d-cam"><Globe /></div></div>
        <div className="d-aerial"><AerialVillage /></div>
        <div className="aurora"><i /><i /></div>
        {/* Un reno del pack cruza volando (2 cuadros dibujados de "volando"). */}
        <div className="d-reno"><Sprite character={reno} state="fly" /></div>
        <div className="flight d-flight"><ClosedEnvelope className="flyer" /></div>
      </div>

      {/* 5 · La aldea: bajamos del cielo, sobrevolamos las casas y vamos directo a la puerta. */}
      <div className={`shot shot--aldea ${state(4)}`} style={{ '--ms': `${shots[4].ms}ms` } as CSSProperties}>
        <div className="e-cam">
          <div className="e-sky"><Stars /><Sparkles count={5} seed={9} /></div>
          <img className="e-town" src={pueblo} alt="" width={1672} height={941} />
          <div className="e-smoke e-smoke--1"><i /><i /><i /></div>
          <div className="e-smoke e-smoke--2"><i /><i /><i /></div>
          {glows.map(([x, y, s], i) => (
            <i key={i} className="e-glow" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%`, animationDelay: `${(i % 4) * 0.5}s` }} />
          ))}
          <i className="e-door" />
          {/*
            Vida en la plaza: personajes del pack con sus ciclos dibujados. Cada uno avanza a la velocidad
            de su paso (journey.css, .e-life), así caminar parece caminar y no una imagen que se desliza.
          */}
          <div className="e-life e-life--walker"><Sprite character={duende} state="walk" /></div>
          <div className="e-life e-life--runner"><Sprite character={duende} state="run" /></div>
          <div className="e-life e-life--reno"><Sprite character={reno} state="trot" flip /></div>
          <div className="flight e-flight"><ClosedEnvelope className="flyer" /></div>
        </div>
        <Snow />
        <Snow near count={10} />
        <div className="e-flash" />
      </div>

      {!reduced && <StarTrail selector=".shot.is-on .flyer" />}

      <Caption line={shots[index].line} className="journey__caption" />
      <div className="journey__controls">
        <button className="btn btn--ghost journey__skip" onClick={() => { play('arrive'); onArrive() }}>Saltar el viaje</button>
        <button className="btn btn--ghost journey__pause" onClick={() => setPaused(p => !p)} aria-pressed={paused}>
          <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span> {paused ? 'Reanudar' : 'Pausa'}
        </button>
      </div>
    </section>
  )
}
