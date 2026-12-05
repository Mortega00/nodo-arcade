import { useEffect, useState } from 'react'
import { preloadCharacters, preloadStates } from '../../arcade/anim/preload'
import { loadMuted, play, setMuted } from './audio'
import { duende, helpers, kids, reno, type KidId } from './cast'
import { emptyLetter, type Letter } from './letter'
import { Choose } from './scenes/Choose'
import { EnvelopeScene } from './scenes/EnvelopeScene'
import { House } from './scenes/House'
import { Journey } from './scenes/Journey'
import { Welcome } from './scenes/Welcome'
import { Write } from './scenes/Write'
import pueblo from './assets/art/pueblo.webp'
import cartaPaper from './assets/art/carta.webp'
import trineoSolo from './assets/art/trineo-solo.webp'

export type Scene = 'bienvenida' | 'elegir' | 'escribir' | 'sobre' | 'viaje' | 'casa'
const scenes: Scene[] = ['bienvenida', 'elegir', 'escribir', 'sobre', 'viaje', 'casa']

// QA: ?escena=viaje salta directo a una escena con una carta de ejemplo (y ?chico=nene|nena).
const params = new URLSearchParams(window.location.search)
const jump = params.get('escena') as Scene | null
const startScene: Scene = jump && scenes.includes(jump) ? jump : 'bienvenida'
const sample: Letter = {
  text: 'Este año ayudé a poner la mesa y le leí cuentos a mi hermanito.\n• Un libro de cuentos\n• Un abrazo gigante para mi familia',
  stickers: [{ id: 1, kind: 'estrella', x: 80, y: 14, rot: 8 }, { id: 2, kind: 'corazon', x: 16, y: 88, rot: -10 }],
}

function preloadImages(urls: string[]) {
  urls.forEach(url => { const img = new Image(); img.src = url; img.decode?.().catch(() => {}) })
}

export default function App() {
  const [scene, setScene] = useState<Scene>(startScene)
  const [kid, setKid] = useState<KidId>((params.get('chico') as KidId) === 'nene' ? 'nene' : 'nena')
  const [chosen, setChosen] = useState(startScene !== 'bienvenida' && startScene !== 'elegir')
  const [letter, setLetter] = useState<Letter>(startScene === 'bienvenida' || startScene === 'elegir' || startScene === 'escribir' ? emptyLetter : sample)
  const [muted, setMutedState] = useState(loadMuted)

  useEffect(() => setMuted(muted), [muted])
  // Precarga por etapas (los packs de poses pesan): lo de la bienvenida ya, el chico elegido al elegirlo,
  // y Papá Noel, duendes y renos mientras la persona escribe, cuando el navegador está ocioso.
  useEffect(() => {
    preloadStates(reno, ['idle', 'pull', 'pull-b'])
    preloadStates(duende, ['peek'])
    preloadStates(kids.nene, ['idle', 'chosen'])
    preloadStates(kids.nena, ['idle', 'chosen'])
    preloadImages([trineoSolo])
  }, [])
  useEffect(() => {
    if (chosen) preloadCharacters([kids[kid]])
  }, [kid, chosen])
  useEffect(() => {
    if (scene === 'bienvenida' || scene === 'elegir') return
    const later = () => { preloadCharacters(helpers); preloadImages([pueblo, cartaPaper]) }
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback
    if (idle) idle(later)
    else window.setTimeout(later, 800)
  }, [scene])
  useEffect(() => { window.scrollTo(0, 0) }, [scene])

  const go = (next: Scene) => setScene(next)

  return (
    <main className={`carta-game scene-${scene}`}>
      <button
        className="sound-toggle"
        onClick={() => { setMutedState(m => !m); play('tap') }}
        aria-pressed={!muted}
        aria-label={muted ? 'Activar sonido' : 'Silenciar'}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
          {muted
            ? <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            : <path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />}
        </svg>
      </button>

      <div key={scene} className="scene-shell">
        {scene === 'bienvenida' && <Welcome onStart={() => { play('pick'); go('elegir') }} />}
        {scene === 'elegir' && (
          <Choose
            selected={chosen ? kid : null}
            onSelect={id => { setKid(id); setChosen(true); play('pick') }}
            onNext={() => { play('tap'); go('escribir') }}
            onBack={() => go('bienvenida')}
          />
        )}
        {scene === 'escribir' && (
          <Write kid={kid} letter={letter} onChange={setLetter} onBack={() => go('elegir')} onDone={() => { play('pick'); go('sobre') }} />
        )}
        {scene === 'sobre' && (
          <EnvelopeScene kid={kid} letter={letter} onSend={() => { play('whoosh'); go('viaje') }} onEdit={() => go('escribir')} />
        )}
        {scene === 'viaje' && <Journey onArrive={() => go('casa')} />}
        {scene === 'casa' && (
          <House
            kid={kid}
            letter={letter}
            onAgain={() => { setLetter(emptyLetter); go('escribir') }}
            onHome={() => { setLetter(emptyLetter); setChosen(false); go('bienvenida') }}
          />
        )}
      </div>
    </main>
  )
}
