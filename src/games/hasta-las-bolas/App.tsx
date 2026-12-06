import { useEffect } from 'react'
import { preloadArt } from './characters/registry'
import { choices } from './game/script'
import { setMuted } from './game/sfx'
import { useDirector } from './game/useDirector'
import { Stage } from './scene/Stage'
import { ChoiceDeck, EndingCard, IntroPanel, ScriptBar } from './ui/Panels'

function Thermometer() {
  return (
    <span className="chip chip--temp" aria-label="38 grados">
      <i className="thermo" aria-hidden="true"><b /></i>38°
    </span>
  )
}

export default function App() {
  const game = useDirector()
  const { phase, beat, choice, progress } = game

  useEffect(() => setMuted(progress.muted), [progress.muted])
  useEffect(() => {
    // Precarga del elenco para que nadie "aparezca" a medio cargar.
    preloadArt()
  }, [])

  return (
    <main className={`game phase-${phase}${game.waits && game.settled ? ' is-reading' : ''}`}>
      <Stage beat={beat} phase={phase} />

      <header className="hud">
        <h1 className={`title ${phase === 'intro' ? 'title--hero' : 'title--mini'}`}>
          <span>Papá Noel</span> <span>está hasta</span> <span>las bolas</span>
        </h1>
        <div className="hud__chips">
          <Thermometer />
          {phase !== 'intro' && (
            <span className="chip" aria-label={`Finales descubiertos: ${progress.endings.length} de ${choices.length}`}>
              <b>{progress.endings.length}</b>/{choices.length}<small>finales</small>
            </span>
          )}
          <button className="chip chip--btn" onClick={game.toggleMute} aria-pressed={!progress.muted} aria-label={progress.muted ? 'Activar sonido' : 'Silenciar'}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
              {progress.muted
                ? <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                : <path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />}
            </svg>
          </button>
        </div>
      </header>

      <section className="sheet" aria-label="Panel de juego">
        <div key={`${phase}-${choice?.id ?? ''}`} className="sheet__inner">
          {phase === 'intro' && <IntroPanel onStart={game.start} />}
          {phase === 'story' && (
            <ScriptBar
              beat={beat} index={game.beatIndex} count={game.beatCount} label="24 de diciembre · una terraza de Lanús"
              skipLabel="Saltar historia" ready={game.waits && game.settled} actionMs={game.actionMs} onNext={game.next} onSkip={game.skip}
            />
          )}
          {phase === 'choosing' && <ChoiceDeck found={progress.endings} onChoose={game.choose} />}
          {phase === 'action' && choice && (
            <ScriptBar
              beat={beat} index={game.beatIndex} count={game.beatCount} label={choice.title}
              skipLabel="Saltar escena" ready={game.waits && game.settled} actionMs={game.actionMs} onNext={game.next} onSkip={game.skip}
            />
          )}
          {phase === 'ending' && choice && <EndingCard choice={choice} found={progress.endings} onAgain={game.again} />}
        </div>
      </section>
    </main>
  )
}
