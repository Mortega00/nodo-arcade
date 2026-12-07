import { useEffect, useState } from 'react'
import { preloadCharacters, preloadStates } from '../../arcade/anim/preload'
import { markLetterSent } from '../../polo/progress'
import { oficina, exterior, preloadScene } from '../../polo/scenes'
import { duendeCartas, santaMapa } from '../../polo/cast'
import { play, setMood, stopVoice, unlockAudio } from './audio'
import { SoundBar } from './parts/SoundBar'
import { useFirstGestureAudio } from './score'
import { duende, helpers, kids, reno, type KidId } from './cast'
import { emptyLetter, SALUDO_MAGICO, symbolicLetter, type Letter } from './letter'
import { SCENE_MUSIC } from './narration'
import { Choose } from './scenes/Choose'
import { EnvelopeScene } from './scenes/EnvelopeScene'
import { House } from './scenes/House'
import { Journey } from './scenes/Journey'
import { Mailbox } from './scenes/Mailbox'
import { Welcome } from './scenes/Welcome'
import { Write } from './scenes/Write'
import pueblo from './assets/art/pueblo.webp'
import cartaPaper from './assets/art/carta.webp'
import trineoSolo from './assets/art/trineo-solo.webp'
import buzonArt from './assets/art/buzon.webp'

export type Scene = 'bienvenida' | 'elegir' | 'escribir' | 'sobre' | 'buzon' | 'viaje' | 'casa'
const scenes: Scene[] = ['bienvenida', 'elegir', 'escribir', 'sobre', 'buzon', 'viaje', 'casa']

// QA: ?escena=buzon salta directo a una escena con una carta de ejemplo (y ?chico=nene|nena, ?firma=Tomi,
// ?carta=saludo para el saludo mágico, ?fecha=2026-12-24T21:00 para los mensajes según la fecha).
// Familias: ?saludo=1 (enlace desde "¿Dónde anda Papá Noel?") arranca eligiendo personaje, con el saludo mágico
// ya escrito: no hace falta escribir nada personal para mandar la carta.
const params = new URLSearchParams(window.location.search)
const jump = params.get('escena') as Scene | null
const saludo = params.get('saludo') === '1'
const startScene: Scene = jump && scenes.includes(jump) ? jump : saludo ? 'elegir' : 'bienvenida'
const sample: Letter = {
  text: 'Esta Navidad me gustaría contarte que aprendí a andar en bici.\n• Un libro de cuentos\n• Un abrazo gigante para mi familia',
  stickers: [{ id: 1, kind: 'estrella', x: 80, y: 14, rot: 8 }, { id: 2, kind: 'corazon', x: 16, y: 88, rot: -10 }],
  signature: params.get('firma') ?? '',
}

function preloadImages(urls: string[]) {
  urls.forEach(url => { const img = new Image(); img.src = url; img.decode?.().catch(() => {}) })
}

export default function App() {
  const [scene, setScene] = useState<Scene>(startScene)
  const [kid, setKid] = useState<KidId>((params.get('chico') as KidId) === 'nene' ? 'nene' : 'nena')
  const [chosen, setChosen] = useState(startScene !== 'bienvenida' && startScene !== 'elegir')
  const [letter, setLetterState] = useState<Letter>(() => {
    if (saludo || params.get('carta') === 'saludo') return symbolicLetter(params.get('firma') ?? '')
    return startScene === 'bienvenida' || startScene === 'elegir' || startScene === 'escribir' ? emptyLetter : sample
  })
  // Si se edita el texto del saludo mágico, deja de ser el saludo: es una carta escrita.
  const setLetter = (next: Letter) => setLetterState(next.symbolic && next.text !== SALUDO_MAGICO ? { ...next, symbolic: false } : next)
  useFirstGestureAudio()
  // Cada escena tiene su música; al cambiar de escena se corta cualquier voz que estuviera sonando.
  useEffect(() => {
    setMood(SCENE_MUSIC[scene])
    return () => stopVoice()
  }, [scene])
  // La carta llegó a la oficina: el envío mágico está completo y se abre "¿Dónde anda Papá Noel?".
  // Se anota solo eso (una marca anónima en este navegador), nunca la carta ni el nombre.
  useEffect(() => { if (scene === 'casa') markLetterSent() }, [scene])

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
    const later = () => {
      preloadCharacters([...helpers, santaMapa, duendeCartas])
      preloadImages([pueblo, cartaPaper, buzonArt])
      // La oficina (llegada) se baja mientras se escribe o se viaja, no al abrir el juego.
      if (scene !== 'escribir') { preloadScene(exterior); preloadScene(oficina) }
    }
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback
    if (idle) idle(later)
    else window.setTimeout(later, 800)
  }, [scene])
  useEffect(() => { window.scrollTo(0, 0) }, [scene])

  const go = (next: Scene) => setScene(next)

  return (
    <main className={`carta-game scene-${scene}`}>
      <SoundBar />

      <div key={scene} className="scene-shell">
        {scene === 'bienvenida' && <Welcome onStart={() => { unlockAudio(); play('pick'); go('elegir') }} />}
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
          <EnvelopeScene kid={kid} letter={letter} onSend={() => go('buzon')} onEdit={() => go('escribir')} />
        )}
        {scene === 'buzon' && <Mailbox kid={kid} onDone={() => go('viaje')} />}
        {scene === 'viaje' && <Journey onArrive={() => go('casa')} />}
        {scene === 'casa' && (
          <House
            kid={kid}
            letter={letter}
            // Otra carta: la firma se mantiene (misma sesión, solo en memoria); el texto y los stickers no.
            onAgain={() => { setLetter({ ...emptyLetter, signature: letter.signature }); go('escribir') }}
            onHome={() => { setLetter(emptyLetter); setChosen(false); go('bienvenida') }}
          />
        )}
      </div>
    </main>
  )
}
