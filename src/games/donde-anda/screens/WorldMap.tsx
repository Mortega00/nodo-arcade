import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { PACE_KIDS, readingMs } from '../../../arcade/dialogue'
import { useReducedMotion } from '../../../arcade/motion'
import type { ArDate, Stage } from '../../../polo/calendar'
import { cameraTransform, centerOf, type Camera } from '../../../polo/camera'
import { play } from '../../carta/audio'
import type { Line } from '../../carta/narration'
import { Caption } from '../../carta/parts/Caption'
import { useLine } from '../../carta/score'
import { mainBounds, MAP_H, MAP_W, project, type Country, type MapData } from '../geo'
import { countryLine, FANTASY_NOTE, PLACES, POLE_Y, ROUTE, routeLeg, routeProgress, santaPlace, stageNews, type PlaceId, type Stop } from '../story'
import santaFace from '../../carta/assets/poses/santa/saludando.webp'
import renoFly from '../../carta/assets/poses/reno/volando-1.webp'
import decoracion from '../assets/decoracion.webp'

/*
 * El mapa: geografía real (Natural Earth, proyección de Miller) dibujada con la paleta del planisferio de
 * Work, con una cámara propia:
 *   · arrastrar para moverse, rueda o botones +/− para acercar, flechas y +/− con el teclado,
 *   · "Ver el mundo" vuelve al mapa entero; elegir país (o "Mi país") lo centra y lo marca,
 *   · los marcadores mantienen su tamaño en pantalla aunque el mapa se acerque.
 * Arriba de todo, la isla del Polo Norte: una ilustración de fantasía (no geografía) con la oficina, el taller
 * y la pista de los renos. En Nochebuena, el trineo recorre el mundo por un camino de fantasía.
 */
type Props = {
  data: MapData
  country: Country | null
  stage: Stage
  today: ArDate
  onVisit: (place: PlaceId) => void
  onStop: (stop: Stop) => void
  onPickCountry: () => void
}

const WORLD = { w: MAP_W, h: MAP_H }
const WORLD_CAM: Camera = { x: MAP_W / 2, y: MAP_H / 2, zoom: 1 }
const POLE_CAM: Camera = { x: 1000, y: 60, zoom: 4.2 }
const MAX_ZOOM = 9

export function WorldMap({ data, country, stage, today, onVisit, onStop, onPickCountry }: Props) {
  const reduced = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const [view, setView] = useState({ w: window.innerWidth, h: window.innerHeight })
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setView({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const portrait = view.h > view.w

  // Dónde anda Papá Noel hoy.
  const where = santaPlace[stage]
  const progress = stage === 'nochebuena' ? routeProgress(today) : 0
  const leg = routeLeg(progress)
  const stopNow = stage === 'nochebuena' ? (leg.t < 0.5 ? leg.from : leg.to) : null
  const sleigh = useMemo(() => {
    const a = project(leg.from.lon, leg.from.lat), b = project(leg.to.lon, leg.to.lat)
    return { x: a.x + (b.x - a.x) * leg.t, y: a.y + (b.y - a.y) * leg.t }
  }, [leg])
  const santaAt = where === 'ruta' ? sleigh : { x: PLACES[where].x, y: POLE_Y - 34 }

  // La interfaz tapa arriba (novedad) y abajo (subtítulo y botones).
  const ui = { top: 70, bottom: portrait ? 280 : 270 }
  // Encuadra el país entero en el hueco que deja la interfaz (Argentina se ve con Tierra del Fuego, Uruguay de cerca).
  const countryCam = (c: Country): Camera => {
    const box = mainBounds(c.d)
    const base = Math.min(view.w / MAP_W, view.h / MAP_H)
    const free = { w: view.w * 0.8, h: (view.h - ui.top - ui.bottom) * 0.8 }
    const zoom = Math.min(free.w / Math.max(box.w, 1), free.h / Math.max(box.h, 1)) / base
    return { x: box.x + box.w / 2, y: box.y + box.h / 2, zoom: Math.min(MAX_ZOOM, Math.max(1.6, zoom)) }
  }
  const [camera, setCamera] = useState<Camera>(country ? countryCam(country) : WORLD_CAM)
  const [dragging, setDragging] = useState(false)
  // La interfaz tapa arriba (novedad) y abajo (subtítulo y botones): la cámara centra en el hueco que queda.
  // Arriba del mundo hay cielo: la cámara puede subir un poco más, para ver la isla del Polo Norte entera.
  const t = cameraTransform(camera, view, { y: (ui.top - ui.bottom) / 2 / view.h }, WORLD, 'contain', { top: Math.max(ui.top, view.h * 0.32), bottom: ui.bottom })
  const go = (next: Camera) => { setCamera(next); play('whoosh') }
  // De lejos, los tres lugares del Polo Norte quedan a menos de un dedo de distancia en pantalla: se agrupan.
  const clustered = t.s * (PLACES.taller.x - PLACES.oficina.x) < 72

  // Lo que se cuenta: primero el saludo a tu país (si elegiste), después la novedad del día.
  const news = stageNews(stage, today)
  const hello = country ? countryLine(country.n, stage, stopNow, country.c) : null
  const [talk, setTalk] = useState<Line | null>(hello ?? news.line)
  useEffect(() => {
    // Se compara el texto: las líneas se vuelven a armar en cada render.
    if (!hello || talk?.text !== hello.text) return
    const timer = window.setTimeout(() => setTalk(news.line), readingMs([hello.text], PACE_KIDS))
    return () => window.clearTimeout(timer)
  }, [hello, talk, news.line])
  useLine(talk)

  // Lugar elegido en el mapa: tarjeta con "¡Entrar!".
  // `choices`: la lista de destinos del Polo Norte (cuando los tres lugares se ven juntos, lejos).
  const [card, setCard] = useState<{ title: string; text: string; action: () => void; cta: string; choices?: PlaceId[] } | null>(null)
  const chooseDestination = () => {
    play('pick')
    setCard({ title: 'Polo Norte', text: '¿Adónde querés ir?', cta: '', action: () => {}, choices: Object.keys(PLACES) as PlaceId[] })
  }
  const openPlace = (place: PlaceId) => {
    const here = where === place
    setCamera({ x: 1000, y: POLE_Y, zoom: portrait ? 4 : 3 })
    play('pick')
    setCard({
      title: PLACES[place].name,
      text: here ? '¡Papá Noel anda por acá!' : place === 'pista' ? 'Los renos practican en la nieve.' : 'Los duendes no paran de trabajar.',
      cta: '¡Entrar!',
      action: () => onVisit(place),
    })
  }
  const findSanta = () => {
    play('magic')
    if (where === 'ruta') {
      setCamera({ x: sleigh.x, y: sleigh.y, zoom: portrait ? 4 : 2.6 })
      const stop = stopNow ?? ROUTE[0]
      setCard({ title: `Por ${stop.name}`, text: `${stop.scene} ${FANTASY_NOTE}`, cta: '¡Ver la parada!', action: () => onStop(stop) })
    } else openPlace(where)
  }

  // Arrastrar para moverse (dedo o mouse). Sin transición mientras se arrastra.
  const drag = useRef<{ x: number; y: number; cam: Camera; moved: boolean } | null>(null)
  const onPointerDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    drag.current = { x: e.clientX, y: e.clientY, cam: { ...centerOf(t, view), zoom: camera.zoom }, moved: false }
    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) < 6) return
    d.moved = true
    setDragging(true)
    setCamera({ x: d.cam.x - dx / t.s, y: d.cam.y - dy / t.s, zoom: d.cam.zoom })
  }
  const onPointerUp = () => { drag.current = null; setDragging(false) }
  const zoomBy = (factor: number) => {
    const c = centerOf(t, view)
    setCamera({ x: c.x, y: c.y, zoom: Math.min(MAX_ZOOM, Math.max(1, (camera.zoom ?? 1) * factor)) })
  }
  const onKey = (e: KeyboardEvent) => {
    const step = 90 / t.s
    const c = centerOf(t, view)
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (moves[e.key]) { e.preventDefault(); setCamera({ ...camera, x: c.x + moves[e.key][0], y: c.y + moves[e.key][1] }) }
    else if (e.key === '+' || e.key === '=') zoomBy(1.4)
    else if (e.key === '-') zoomBy(1 / 1.4)
  }
  useEffect(() => {
    const el = box.current
    if (!el) return
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.2 : 1 / 1.2) }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  })

  const worldStyle = {
    transform: `translate3d(${t.tx}px, ${t.ty}px, 0) scale(${t.s})`,
    transitionDuration: dragging || reduced ? '0ms' : '1300ms',
    '--inv': 1 / t.s,
  } as CSSProperties
  const routePath = useMemo(() => ROUTE.map((stop, i) => { const p = project(stop.lon, stop.lat); return `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${(stop.id === 'salida' || stop.id === 'vuelta' ? POLE_Y : p.y).toFixed(1)}` }).join(''), [])

  return (
    <section className={`map-screen stage-${stage}`} aria-labelledby="map-title">
      <h2 id="map-title" className="sr-only">Mapa: ¿dónde anda Papá Noel?</h2>
      <div
        ref={box}
        className={`map${dragging ? ' is-dragging' : ''}`}
        tabIndex={0}
        role="application"
        aria-label="Mapa del mundo. Arrastrá o usá las flechas para moverte, y más o menos para acercar."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKey}
      >
        <div className="map__world" style={worldStyle}>
          {/* Cielo arriba del Polo Norte: las estrellas y copos de Work (decoración). */}
          <img className="map__sky" src={decoracion} alt="" aria-hidden="true" />
          <svg className="map__svg" viewBox={`0 0 ${MAP_W} ${MAP_H}`} width={MAP_W} height={MAP_H} aria-hidden="true">
            <defs>
              <linearGradient id="ocean" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3aa6e8" />
                <stop offset="1" stopColor="#1167b8" />
              </linearGradient>
              <radialGradient id="pole-snow" cx=".5" cy=".4" r=".6">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="1" stopColor="#d9efff" />
              </radialGradient>
            </defs>
            <rect width={MAP_W} height={MAP_H} fill="url(#ocean)" />
            {[-40, -20, 0, 20, 40, 60].map(lat => <line key={lat} className="map__grid" x1="0" x2={MAP_W} y1={project(0, lat).y} y2={project(0, lat).y} />)}
            <g className="map__land">
              {data.paises.map(c => (
                <path
                  key={c.id}
                  d={c.d}
                  className={`${c.sel ? 'is-country' : ''}${country?.id === c.id ? ' is-mine' : ''}`}
                />
              ))}
            </g>
            {country && <path className="map__mine-glow" d={country.d} />}
            {stage === 'nochebuena' && <path className="map__route" d={routePath} />}
            {/* La isla del Polo Norte: ilustración de fantasía arriba del todo (el Polo Norte es el borde superior). */}
            <g className="map__pole">
              <path d="M820 70 C820 30 880 10 1000 10 C1120 10 1180 30 1180 70 C1180 92 1100 100 1000 100 C900 100 820 92 820 70Z" fill="url(#pole-snow)" />
              <path d="M840 82 C900 96 1100 96 1160 82" fill="none" stroke="#9fd3f5" strokeWidth="5" strokeLinecap="round" />
            </g>
          </svg>

          {/* Marcadores (botones de verdad: se tocan, se enfocan con Tab, tienen nombre). De lejos, los tres
              lugares quedarían encimados: se juntan en un solo "Polo Norte" que abre la lista de destinos. */}
          {clustered ? (
            <Marker x={1000} y={POLE_Y} className={`marker--place marker--pole${where !== 'ruta' ? ' is-santa' : ''}`} label="Polo Norte: elegir adónde ir (oficina, taller o pista)" onClick={chooseDestination}>
              <PoleIcon />
              <span className="marker__tag marker__tag--below">Polo Norte</span>
            </Marker>
          ) : (Object.keys(PLACES) as PlaceId[]).map(place => (
            <Marker key={place} x={PLACES[place].x} y={POLE_Y} className={`marker--place marker--${place}${where === place ? ' is-santa' : ''}`} label={`${PLACES[place].name}${where === place ? ': acá anda Papá Noel' : ''}`} onClick={() => openPlace(place)}>
              <PlaceIcon place={place} />
              <span className="marker__tag marker__tag--below" aria-hidden="true">{SHORT[place]}</span>
            </Marker>
          ))}
          {stage === 'nochebuena' && ROUTE.slice(1, -1).map(stop => {
            const p = project(stop.lon, stop.lat)
            return (
              <Marker key={stop.id} x={p.x} y={p.y} className={`marker--stop${stop.at <= progress ? ' is-passed' : ''}`} label={`Parada de fantasía: ${stop.name}`} onClick={() => { setCamera({ x: p.x, y: p.y, zoom: portrait ? 4 : 2.6 }); setCard({ title: `Parada: ${stop.name}`, text: stop.scene, cta: '¡Ver la parada!', action: () => onStop(stop) }); play('pick') }}>
                <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" /></svg>
              </Marker>
            )
          })}
          {country && (
            <Marker x={country.x} y={country.y} className="marker--home" label={`${country.n}: acá estás vos`} onClick={() => { go(countryCam(country)); setTalk(countryLine(country.n, stage, stopNow, country.c)) }}>
              <svg viewBox="0 0 40 52" aria-hidden="true"><path d="M20 50S4 30 4 18a16 16 0 0132 0c0 12-16 32-16 32z" /><circle cx="20" cy="18" r="6.5" /></svg>
              <span className="marker__tag">¡Acá estás vos!</span>
            </Marker>
          )}
          <Marker x={santaAt.x} y={santaAt.y} className={`marker--santa${where === 'ruta' ? ' is-flying' : ''}`} label="Papá Noel" onClick={findSanta}>
            {where === 'ruta' && <img className="marker__reno" src={renoFly} alt="" />}
            <img className="marker__face" src={santaFace} alt="" />
          </Marker>
        </div>
      </div>

      {/* Arriba: la novedad del día. */}
      <header className="map-news">
        <p className="map-news__kicker">{news.kicker}</p>
        {stage === 'nochebuena' && <p className="map-news__note">{FANTASY_NOTE}</p>}
      </header>

      {card ? (
        <div className="map-card" role="dialog" aria-labelledby="map-card-title">
          <h3 id="map-card-title">{card.title}</h3>
          <p>{card.text}</p>
          {card.choices && (
            <ul className="map-card__choices">
              {card.choices.map((place, i) => (
                <li key={place}>
                  <button className={`map-choice${where === place ? ' is-santa' : ''}`} onClick={() => openPlace(place)} autoFocus={i === 0}>
                    <span className="map-choice__icon"><PlaceIcon place={place} /></span>
                    <span className="map-choice__name">{PLACES[place].name}</span>
                    {where === place && <span className="map-choice__badge">Acá anda Papá Noel</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="map-card__actions">
            {!card.choices && <button className="btn btn--gold" onClick={() => { play('pick'); card.action() }} autoFocus>{card.cta}</button>}
            <button className="btn btn--ghost" onClick={() => setCard(null)}>Seguir mirando</button>
          </div>
        </div>
      ) : (
        <Caption line={talk} className="map__caption" />
      )}

      <nav className="map-tools" aria-label="Moverse por el mapa">
        <button className="btn btn--gold map-tools__santa" onClick={findSanta}>¿Dónde anda Papá Noel?</button>
        <div className="map-tools__row">
          <button className="btn btn--light map-tools__btn" onClick={() => { setCard(null); go(POLE_CAM) }}>Polo Norte</button>
          {country
            ? <button className="btn btn--light map-tools__btn" onClick={() => { setCard(null); go(countryCam(country)) }}>Mi país</button>
            : <button className="btn btn--light map-tools__btn" onClick={onPickCountry}>Elegir país</button>}
          <button className="btn btn--light map-tools__btn" onClick={() => { setCard(null); go(WORLD_CAM) }}>Ver el mundo</button>
          <span className="map-tools__zoom">
            <button className="btn btn--light" onClick={() => zoomBy(1.5)} aria-label="Acercar">+</button>
            <button className="btn btn--light" onClick={() => zoomBy(1 / 1.5)} aria-label="Alejar">−</button>
          </span>
        </div>
      </nav>
    </section>
  )
}

/** Nombre corto que se ve debajo de cada lugar del Polo Norte (el nombre completo es el del botón). */
const SHORT: Record<PlaceId, string> = { oficina: 'Oficina', taller: 'Taller', pista: 'Pista' }

function Marker({ x, y, className = '', label, onClick, children }: { x: number; y: number; className?: string; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button className={`marker ${className}`} style={{ left: x, top: y }} aria-label={label} onClick={onClick}>
      {children}
    </button>
  )
}

/** El poste del Polo Norte (rayado, con estrella): el grupo de los tres lugares visto de lejos. */
function PoleIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 42c4-5 28-5 32 0z" fill="#fff" stroke="#4a151d" strokeWidth="3" strokeLinejoin="round" />
      <rect x="20" y="13" width="8" height="28" rx="2" fill="#fff5e3" stroke="#4a151d" strokeWidth="3" />
      <path d="M20 19l8-4M20 26l8-4M20 33l8-4M20 40l8-4" stroke="#f22a39" strokeWidth="3.5" />
      <path d="M24 2l3 6 6.5 1-4.7 4.5 1.2 6.5-6-3.2-6 3.2 1.2-6.5L14.5 9l6.5-1z" fill="#ffc73c" stroke="#4a151d" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

function PlaceIcon({ place }: { place: PlaceId }) {
  if (place === 'oficina') return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M6 22L24 7l18 15v20H6z" fill="#fff5e3" stroke="#4a151d" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M3 23L24 5l21 18" fill="none" stroke="#f22a39" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="13" y="26" width="22" height="13" rx="2" fill="#fff" stroke="#4a151d" strokeWidth="3" />
      <path d="M13 27l11 7 11-7" fill="none" stroke="#4a151d" strokeWidth="3" />
    </svg>
  )
  if (place === 'taller') return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="8" y="18" width="32" height="24" rx="3" fill="#f22a39" stroke="#4a151d" strokeWidth="3.5" />
      <rect x="5" y="12" width="38" height="9" rx="2.5" fill="#ff5f6d" stroke="#4a151d" strokeWidth="3.5" />
      <path d="M24 12v30" stroke="#ffc73c" strokeWidth="6" />
      <path d="M24 12c-7-9-17-6-12 0zM24 12c7-9 17-6 12 0z" fill="#ffc73c" stroke="#4a151d" strokeWidth="3" />
    </svg>
  )
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M6 30h28c6 0 9-4 9-8" fill="none" stroke="#4a151d" strokeWidth="4" strokeLinecap="round" />
      <path d="M8 18h22l4 12H8z" fill="#f22a39" stroke="#4a151d" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M4 36h34" stroke="#ffc73c" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
