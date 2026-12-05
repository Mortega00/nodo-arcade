import { useMemo, useState, type CSSProperties } from 'react'
import { useReducedMotion, useTimeline } from '../../../arcade/motion'
import { Sprite } from '../../../arcade/anim/Sprite'
import { play } from '../audio'
import { duende, reno } from '../cast'
import { ClosedEnvelope } from '../parts/EnvelopeArt'
import { Barrio, Moon, Sparkles, Stars } from '../parts/NightSky'
import { StarTrail } from '../parts/StarTrail'
import { AerialVillage, CityLights, Globe, Snow } from '../parts/World'
import pueblo from '../assets/art/pueblo.webp'

/*
 * El viaje mágico: una sola "cámara" que encadena cinco tomas. Cada toma es una capa con su animación
 * CSS (journey.css) y su duración viene de acá (variable --ms), así tiempo y animación no se desfasan.
 * Las tomas se superponen 600 ms (fundido) y el final de una coincide con el comienzo de la siguiente:
 *   despegue → la ciudad se aleja → el planeta → zoom al Polo Norte y su aldea → bajamos a la puerta.
 */
const shots = [
  { id: 'despegue', ms: 2800, caption: '¡Allá va tu carta!' },
  { id: 'ciudad', ms: 2700, caption: 'Chau, ciudad… ¡nos vemos a la vuelta!' },
  { id: 'tierra', ms: 5000, caption: 'Cruzando el mundo entero…' },
  { id: 'polo', ms: 3800, caption: '¡Mirá! Allá abajo está el Polo Norte' },
  { id: 'aldea', ms: 6200, caption: 'La Ciudad de las Luces, donde vive Papá Noel' },
] as const

// QA: ?toma=tierra arranca el viaje desde esa toma.
const startShot = Math.max(0, shots.findIndex(shot => shot.id === new URLSearchParams(window.location.search).get('toma')))

const glows: [number, number, number][] = [
  [50.5, 27, 7], [32, 34.6, 6], [33, 49.6, 8], [68.6, 34.6, 6], [67.7, 49.6, 8], [11.5, 40, 5], [90.8, 42.5, 5],
  [19.7, 41, 4], [39, 46, 4.5], [61, 46, 4.5], [82.5, 44, 4],
]

export function Journey({ onArrive }: { onArrive: () => void }) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(startShot)
  // Con movimiento reducido: postales quietas que se funden, un poco más largas para leerlas.
  const timeline = useMemo(() => shots.slice(startShot).map(shot => (reduced ? 2600 : shot.ms)), [reduced])
  useTimeline(
    timeline,
    i => {
      setIndex(startShot + i)
      play(['whoosh', 'bells', 'magic', 'sparkle', 'bells'][startShot + i] as Parameters<typeof play>[0])
    },
    () => { play('arrive'); onArrive() },
  )

  const state = (i: number) => (i === index ? 'is-on' : i < index ? 'is-past' : '')

  return (
    <section className={`scene journey${reduced ? ' is-reduced' : ''}`} aria-labelledby="journey-title" aria-describedby="journey-caption">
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

      <p id="journey-caption" className="journey__caption" key={index} aria-live="polite">{shots[index].caption}</p>
      <button className="btn btn--ghost journey__skip" onClick={() => { play('arrive'); onArrive() }}>Saltar el viaje</button>
    </section>
  )
}
