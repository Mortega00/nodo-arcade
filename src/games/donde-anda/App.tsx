import { useEffect, useState } from 'react'
import { preloadStates } from '../../arcade/anim/preload'
import { now, stageOf } from '../../polo/calendar'
import { duendeCartas, renoMapa, santa, santaMapa } from '../../polo/cast'
import { hasSentLetter } from '../../polo/progress'
import { oficina, preloadScene, taller } from '../../polo/scenes'
import { play, setMood, stopVoice } from '../carta/audio'
import { SoundBar } from '../carta/parts/SoundBar'
import { useFirstGestureAudio } from '../carta/score'
import { loadMap, type Country, type MapData } from './geo'
import { CountryPicker } from './screens/CountryPicker'
import { Intro, Locked } from './screens/Opening'
import { WorldMap } from './screens/WorldMap'
import { visitFor, type PlaceId, type Stop, type VisitId } from './story'
import { paradaSpec, visitSpec } from './visits/specs'
import { Visit } from './visits/Visit'

/*
 * "¿Dónde anda Papá Noel?" — juego 2 del universo infantil de NODO Arcade.
 *
 *   portada → ¿desde qué país? → mapa → visitas (minijuegos en la oficina, el taller, la pista o una parada)
 *
 * Se abre después de mandar una carta mágica en "Tu carta a Papá Noel" (marca anónima en este navegador; ver
 * polo/progress.ts). Si no, muestra la invitación a mandarla. No pide ubicación ni permisos, no usa mapas de
 * terceros ni servidores: el calendario es el reloj de este dispositivo, en hora de Argentina.
 * QA: ?fecha=2026-12-24T21:00 simula una fecha; ?abierto=1 abre el mapa sin carta (solo en desarrollo).
 */
type Screen = 'portada' | 'pais' | 'mapa' | 'visita'

const qaOpen = import.meta.env.DEV && new URLSearchParams(window.location.search).get('abierto') === '1'

export default function App() {
  const [open] = useState(() => qaOpen || hasSentLetter())
  const [screen, setScreen] = useState<Screen>('portada')
  const [data, setData] = useState<MapData | null>(null)
  const [country, setCountry] = useState<Country | null>(null)
  const [visit, setVisit] = useState<{ id: VisitId; stop?: Stop } | null>(null)
  const [today] = useState(now)
  const stage = stageOf(today)
  useFirstGestureAudio()

  useEffect(() => { setMood(screen === 'visita' ? 'magic' : 'calm'); return () => stopVoice() }, [screen])
  useEffect(() => { window.scrollTo(0, 0) }, [screen])
  // Precarga por etapas: el mapa y los escenarios recién cuando se va a jugar.
  useEffect(() => {
    if (!open) return
    preloadStates(santaMapa, ['point'])
    preloadStates(renoMapa, ['look'])
    void loadMap().then(setData)
  }, [open])
  useEffect(() => {
    if (screen !== 'mapa') return
    const later = () => {
      preloadScene(oficina); preloadScene(taller)
      preloadStates(santa, ['wait', 'happy', 'wave']); preloadStates(duendeCartas, ['sort', 'carry'])
    }
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback
    if (idle) idle(later)
    else window.setTimeout(later, 800)
  }, [screen])

  const toMap = () => setScreen('mapa')

  return (
    <main className={`donde-game screen-${screen}`}>
      <SoundBar />
      <div key={screen} className="scene-shell">
        {!open && <Locked />}
        {open && screen === 'portada' && <Intro onStart={() => setScreen(country ? 'mapa' : 'pais')} />}
        {open && screen === 'pais' && (data
          ? <CountryPicker data={data} onPick={c => { setCountry(c); toMap() }} onSkip={toMap} />
          : <p className="loading" role="status">Desplegando el mapa…</p>)}
        {open && screen === 'mapa' && data && (
          <WorldMap
            data={data}
            country={country}
            stage={stage}
            today={today}
            onVisit={(place: PlaceId) => { setVisit({ id: visitFor(place, stage) }); setScreen('visita') }}
            onStop={stop => { setVisit({ id: 'parada', stop }); setScreen('visita') }}
            onPickCountry={() => setScreen('pais')}
          />
        )}
        {open && screen === 'mapa' && !data && <p className="loading" role="status">Desplegando el mapa…</p>}
        {open && screen === 'visita' && visit && (
          <Visit
            key={`${visit.id}-${visit.stop?.id ?? ''}`}
            spec={visit.id === 'parada' ? paradaSpec(visit.stop ?? null) : visitSpec(visit.id)}
            onBack={() => { play('tap'); toMap() }}
          />
        )}
      </div>
      {open && screen === 'mapa' && (
        <a className="map-letter" href="/carta/">Escribir otra carta</a>
      )}
    </main>
  )
}
