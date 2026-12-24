import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { NodoMark } from '../../../arcade/brand/NodoMark'
import { anchorOf } from '../../../arcade/anim/clips'
import { SpritePaused } from '../../../arcade/anim/pause'
import { Sprite } from '../../../arcade/anim/Sprite'
import { PACE_KIDS, readingMs } from '../../../arcade/dialogue'
import { useReducedMotion } from '../../../arcade/motion'
import { now, stageOf } from '../../../polo/calendar'
import { duende, duendeCartas, pointIn, place, santa, santaMapa } from '../../../polo/cast'
import { exterior, oficina } from '../../../polo/scenes'
import { At, Backdrop, Layer, Stage, type Camera } from '../../../polo/Stage'
import { play, type Sound } from '../audio'
import { kids, type ElfState, type KidId, type SantaState } from '../cast'
import { signatureName, type Letter } from '../letter'
import { LINES, officeLines, type Line } from '../narration'
import { Burst } from '../parts/Burst'
import { Caption } from '../parts/Caption'
import { ClosedEnvelope, OpenEnvelope } from '../parts/EnvelopeArt'
import { StarTrail } from '../parts/StarTrail'
import { useLine, useScore } from '../score'

/*
 * Escenas 7 y 8: la oficina mágica de correspondencia y el final.
 *
 * El escenario es el de Work (fondo + capas en el orden de INVENTARIO.json), con una cámara que recorre la
 * sala. La secuencia, paso a paso:
 *   afuera   la carta llega volando a la puerta de la oficina (toma exterior, la cámara se acerca a la puerta)
 *   oficina  plano general: luces, sobres que flotan, sacos de cartas
 *   duende   el duende clasifica cartas ("¡Che, mirá cuántas cartas llegaron hoy!")
 *   papa     Papá Noel trabaja sentado al escritorio
 *   puerta   se abre la puerta de atrás: entra luz fría y la carta, que flota en el umbral
 *   ve       Papá Noel la detecta y se para
 *   mira     la sigue con la mirada mientras la carta da una vuelta por la sala
 *   estira   estira los brazos (pose "recibiendo") y la carta baja hasta su mano
 *   atrapa   ¡la recibe! (chispas)
 *   sostiene la sostiene contra el pecho: "¡Una cartita de Tomi!"
 *   abre     la abre
 *   saca     saca la hoja
 *   lee      la lee (lo que escribió el chico, como subtítulo)
 *   sonrie   se emociona
 *   festeja  cuenta qué pasa en el Polo Norte (según la fecha) y el duende festeja
 *   habla    le habla al chico, de cerca: la invitación al mapa y el abrazo
 *   final    tarjeta final con "¡Quiero ver dónde anda Papá Noel!"
 *
 * Continuidad: hay UN solo sobre (el del juego, el mismo del viaje), siempre a la vista desde que entra por la
 * puerta. Vuela suelto hasta la mano levantada (su punto de llegada es el ancla de la pose "recibiendo") y
 * desde ahí lo lleva el motor (Sprite `held`) de ancla en ancla, con los dedos por delante. Nunca aparece en la
 * mano sin haber llegado: el cambio de "suelto" a "en la mano" pasa en el mismo lugar y en el mismo cuadro.
 * Las cartas de los sacos y los sobres que flotan son las de otros chicos (los sobres flotantes se van antes de
 * que se abra la puerta, para que la única que vuela sea la tuya).
 */
const steps = [
  'afuera', 'oficina', 'duende', 'papa', 'puerta', 've', 'mira', 'estira', 'atrapa', 'sostiene', 'abre', 'saca', 'lee', 'sonrie', 'festeja', 'habla', 'final',
] as const
type Step = (typeof steps)[number]
type Beat = Exclude<Step, 'final'>

/** Duración de la acción de cada paso (sin contar la lectura del subtítulo). */
const action: Record<Beat, number> = {
  afuera: 2600, oficina: 2000, duende: 1600, papa: 1600, puerta: 1500, ve: 1100, mira: 2000, estira: 1300,
  atrapa: 700, sostiene: 1000, abre: 1100, saca: 1200, lee: 2800, sonrie: 1600, festeja: 1600, habla: 1800,
}
/** El vuelo de la carta desde la puerta hasta la mano: "Seguir" nunca lo saltea. */
const FLIGHT: Step[] = ['puerta', 'mira', 'estira', 'atrapa']
const sounds: Partial<Record<Step, Sound>> = {
  afuera: 'whoosh', puerta: 'magic', ve: 'chime', atrapa: 'seal', abre: 'fold', saca: 'fold', sonrie: 'sparkle', festeja: 'bells', final: 'arrive',
}
const santaBy: Partial<Record<Step, SantaState>> = {
  ve: 'wait', mira: 'wait', estira: 'reach', atrapa: 'reach', sostiene: 'catch', abre: 'open', saca: 'open', lee: 'read',
  sonrie: 'moved', festeja: 'happy', habla: 'wave', final: 'love',
}
// "sostiene": primero la agarra (pose "agarrando") y en el mismo paso la acerca al pecho (ver holdAt).
const elfBy: Partial<Record<Step, ElfState>> = { atrapa: 'surprised', sostiene: 'surprised', festeja: 'cheer', habla: 'wave', final: 'cheer' }

/*
 * Escena en coordenadas del lienzo de Work (1920×1080). Las capas de personajes de Work dan la escala:
 *   Papá Noel sentado: k = 0,322 (unidades de escena por píxel del lienzo de poses), centro x 957, piso 906.
 *   Duende clasificando: k = 0,241, centro x 1462, piso 908.
 * Parado detrás del escritorio, Papá Noel va 44 unidades más arriba (sobre una tarima que tapa el escritorio):
 * así las manos y el sobre quedan por encima de la tabla y no se esconden detrás del mueble.
 */
const K_SANTA = 0.322
const SANTA_X = 957
const SEAT_GROUND = 906
const STAND_GROUND = 862
const K_ELF = 0.241
const ELF_X = 1462
const ELF_GROUND = 908
const seatBox = place(santaMapa, SANTA_X, SEAT_GROUND, K_SANTA)
const standBox = place(santa, SANTA_X, STAND_GROUND, K_SANTA)
const elfBox = place(duendeCartas, ELF_X, ELF_GROUND, K_ELF)
const elfCheerBox = place(duende, ELF_X, ELF_GROUND, K_ELF)

// Mano levantada (pose "recibiendo"): ahí termina el vuelo suelto del sobre y empieza el `held` del motor.
const reachAnchor = anchorOf(santa, 'recibiendo-carta', 'sobre') ?? { x: 25, y: 36, w: 14, rotate: -14 }
const hand = pointIn(santa, SANTA_X, STAND_GROUND, K_SANTA, reachAnchor)
const envWidth = ((reachAnchor.w ?? 14) / 100) * standBox.width
// Umbral de la puerta (capa puerta-abierta): de ahí sale el sobre.
const DOOR = { x: 963, y: 560 }

/** Cámara de cada paso (punto del lienzo al centro y zoom sobre "cover"). */
const cameraBy: Record<Exclude<Step, 'afuera'>, Camera> = {
  oficina: { x: 960, y: 560, zoom: 1 },
  duende: { x: 1430, y: 760, zoom: 1.55 },
  papa: { x: 960, y: 730, zoom: 1.4 },
  puerta: { x: 960, y: 610, zoom: 1.15 },
  ve: { x: 960, y: 620, zoom: 1.2 },
  mira: { x: 940, y: 600, zoom: 1.1 },
  estira: { x: 930, y: 680, zoom: 1.35 },
  atrapa: { x: 930, y: 690, zoom: 1.4 },
  sostiene: { x: 950, y: 700, zoom: 1.45 },
  abre: { x: 955, y: 700, zoom: 1.5 },
  saca: { x: 955, y: 700, zoom: 1.5 },
  lee: { x: 957, y: 700, zoom: 1.55 },
  sonrie: { x: 957, y: 700, zoom: 1.5 },
  festeja: { x: 1130, y: 700, zoom: 1.15 },
  habla: { x: 957, y: 690, zoom: 1.65 },
  final: { x: 957, y: 700, zoom: 1.35 },
}

/** Lo que Papá Noel lee en voz alta: el comienzo de la carta, en una línea. */
function excerpt(text: string, max = 90) {
  const flat = text.split('\n').map(line => line.replace(/^\s*[•*-]\s*/, '').trim()).filter(Boolean).join(' · ')
  return flat.length > max ? `${flat.slice(0, max).replace(/\s+\S*$/, '').replace(/[\s·,]+$/, '')}…` : flat
}

type Props = { kid: KidId; letter: Letter; onAgain: () => void; onHome: () => void }

// QA: ?paso=festeja arranca la escena en ese paso.
const qaStep = new URLSearchParams(window.location.search).get('paso') as Beat | null
const firstStep = qaStep && steps.includes(qaStep) ? steps.indexOf(qaStep) : 0

export function House({ kid, letter, onAgain, onHome }: Props) {
  const reduced = useReducedMotion()
  const [step, setStep] = useState<Step>(reduced ? 'final' : steps[firstStep])
  const [paused, setPaused] = useState(false)
  const name = signatureName(letter)
  const words = excerpt(letter.text)
  const lines = useMemo(() => officeLines({ name, symbolic: Boolean(letter.symbolic), stage: stageOf(now()) }), [name, letter.symbolic])

  /** Lo que se dice en cada paso (null: nadie habla). Sale del guion (narration.ts). */
  const lineFor = (s: Step): Line | null => {
    switch (s) {
      case 'afuera': return LINES.oficinaLlega
      case 'duende': return LINES.oficinaDuende
      case 'papa': return LINES.oficinaPapa
      case 've': return LINES.casaVe
      case 'sostiene': return lines.recibe
      // Lee la carta misma: solo subtítulo (no se graba).
      case 'lee': return { id: 'casa-lee', speaker: 'papa-noel', text: `«Querido Papá Noel: ${words}»` }
      case 'sonrie': return lines.emocion
      case 'festeja': return lines.preparando
      case 'habla': return lines.mapa
      default: return null
    }
  }
  // Cada paso dura lo más largo entre su acción y la lectura de su subtítulo (ritmo infantil, en voz alta).
  const timeline = useMemo(
    () => steps.slice(firstStep, -1).map(s => Math.max(action[s as Beat], readingMs([lineFor(s)?.text], PACE_KIDS))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [words, lines],
  )
  const score = useScore(
    timeline,
    i => { setStep(steps[firstStep + i]); const s = sounds[steps[firstStep + i]]; if (s) play(s) },
    () => { setStep('final'); play('arrive') },
    { active: !reduced && step !== 'final', paused },
  )
  // El subtítulo no se borra en los pasos sin texto (abre, saca, mira…): queda la última frase dicha, así
  // nadie la pierde antes de terminar de leerla. "Repetir" la vuelve a decir y le da su tiempo completo.
  const spoken = step === 'final' ? null : steps.slice(firstStep, steps.indexOf(step) + 1).map(lineFor).filter(Boolean).at(-1) ?? null
  const [again, setAgain] = useState(0)
  useLine(spoken, !paused, again)
  const replay = () => { setPaused(false); setAgain(n => n + 1); score.replay() }
  // "Seguir" va a la próxima frase: saltea los pasos sin texto (abrir, sacar la hoja…), salvo el vuelo de la
  // carta hasta la mano, que se ve entero (si no, el sobre aparecería en la mano sin haber llegado).
  const next = () => {
    setPaused(false)
    play('tap')
    let to = steps.indexOf(step) + 1
    while (to < steps.length - 1 && !lineFor(steps[to]) && !FLIGHT.includes(steps[to])) to++
    score.next(to - steps.indexOf(step))
  }

  const at = steps.indexOf(step)
  const reached = (s: Step) => at >= steps.indexOf(s)
  const between = (from: Step, to: Step) => reached(from) && !reached(to)
  const standing = reached('ve')
  const doorOpen = between('puerta', 'sostiene')

  // El sobre suelto: entra por la puerta, da una vuelta y baja a la mano. Desde "atrapa", lo lleva el motor.
  const flying = between('puerta', 'atrapa')
  const flyStyle = {
    left: hand.x, top: hand.y, width: envWidth,
    '--door-x': `${DOOR.x - hand.x}px`, '--door-y': `${DOOR.y - hand.y}px`, '--rot': `${reachAnchor.rotate ?? 0}deg`,
  } as CSSProperties
  const held = {
    anchor: 'sobre',
    from: 'recibiendo-carta',
    className: `office-env${step === 'atrapa' ? ' is-caught' : ''}`,
    hidden: !reached('atrapa') || reached('lee'),
    children: step === 'abre' || step === 'saca' ? <OpenEnvelope sheet={step === 'saca'} /> : <ClosedEnvelope />,
  }
  // En "sostiene" la agarra (pose "agarrando") y enseguida la lleva al pecho ("sosteniendo").
  const [hugged, setHugged] = useState(false)
  useEffect(() => {
    if (step !== 'sostiene' || paused) return
    const t = window.setTimeout(() => setHugged(true), 450)
    return () => window.clearTimeout(t)
  }, [step, paused])
  const hug = step === 'sostiene' && hugged
  const santaState: SantaState = step === 'sostiene' && hug ? 'hold' : santaBy[step] ?? 'wait'

  const portrait = typeof window !== 'undefined' && window.innerHeight > window.innerWidth
  // En el final, la tarjeta tapa media pantalla: la cámara deja a Papá Noel arriba (o a la izquierda).
  // En vertical se acerca más, para que haya lugar para subirlo por encima de la tarjeta.
  const camera = step === 'afuera' ? cameraBy.oficina : step === 'final' && portrait ? { x: 957, y: 640, zoom: 1.9 } : cameraBy[step]
  const nudge = step === 'final' ? (portrait ? { y: -0.24 } : { x: -0.17 }) : undefined
  // Toma exterior: arranca en plano general y, ya montada, la cámara viaja hasta la puerta.
  const [outsideIn, setOutsideIn] = useState(false)
  useEffect(() => {
    let r = requestAnimationFrame(() => { r = requestAnimationFrame(() => setOutsideIn(true)) })
    return () => cancelAnimationFrame(r)
  }, [])

  return (
    <section className={`scene house office step-${step}${reached('final') ? ' is-final' : ''}${paused ? ' is-paused' : ''}`} aria-labelledby="house-title">
      <h2 id="house-title" className="sr-only">La oficina mágica de correspondencia de Papá Noel</h2>

      <SpritePaused.Provider value={paused}>
      <Stage camera={camera} nudge={nudge} ms={reduced ? 0 : step === 'oficina' ? 0 : 1500} frozen={paused} className="office__stage">
        <Backdrop art={oficina} />
        <Layer art={oficina} name="ventana-izquierda" />
        <Layer art={oficina} name="ventana-derecha" />
        {/* Nunca las dos puertas juntas (INVENTARIO.json): cerrada o abierta, con la luz fría de afuera. */}
        {doorOpen ? <Layer art={oficina} name="puerta-abierta" /> : <Layer art={oficina} name="puerta-cerrada" />}
        <i className={`office__cold${doorOpen ? ' is-on' : ''}`} aria-hidden="true" />
        <Layer art={oficina} name="estanteria-izquierda" />
        <Layer art={oficina} name="estanteria-derecha" />
        <Layer art={oficina} name="guirnalda-luces" className="layer--twinkle" />
        <Layer art={oficina} name="lampara-izquierda" className="layer--sway" />
        <Layer art={oficina} name="lampara-derecha" className="layer--sway" />
        <Layer art={oficina} name="arbol" className="layer--twinkle" />
        <Layer art={oficina} name="sacos-cartas" />
        {/* El duende clasificando (pose nueva); festeja con las poses de la carta, en el mismo lugar. */}
        <At rect={elfBox} className={`office__elf${elfBy[step] ? ' is-off' : ''}`}><Sprite character={duendeCartas} state="sort" /></At>
        <At rect={elfCheerBox} className={`office__elf${elfBy[step] ? '' : ' is-off'}`}><Sprite character={duende} state={elfBy[step] ?? 'wait'} flip /></At>
        <Layer art={oficina} name="mesa-clasificacion" />
        {/* Papá Noel: sentado trabajando (pose nueva) y, desde que ve la carta, parado detrás del escritorio. */}
        <At rect={seatBox} className={`office__santa${standing ? ' is-off' : ''}`}><Sprite character={santaMapa} state="sit" /></At>
        <At rect={standBox} className={`office__santa office__santa--up${standing ? '' : ' is-off'}`}>
          <Sprite character={santa} state={santaState} held={held} />
          {step === 'atrapa' && <Burst count={12} spread={90} className="office__catch" />}
          {between('sonrie', 'habla') && <div className="hearts" aria-hidden="true"><i /><i /><i /><i /><i /></div>}
        </At>
        <Layer art={oficina} name="escritorio" />
        <Layer art={oficina} name="adorno-delantero" />
        <Layer art={oficina} name="sobres-volando" className={`layer--float office__floating${reached('puerta') ? ' is-off' : ''}`} />
        {flying && (
          <div key="sobre-suelto" className={`office-fly step-${step}`} style={flyStyle}>
            <ClosedEnvelope className="office-fly__env" />
          </div>
        )}
      </Stage>

      {/* La llegada: la carta vuela hasta la puerta de la oficina, y la cámara se acerca. */}
      <div className={`office__outside${step === 'afuera' ? ' is-on' : ''}`} aria-hidden="true">
        <Stage camera={outsideIn ? { x: 960, y: 610, zoom: 1.6 } : { x: 960, y: 540, zoom: 1 }} ms={reduced ? 0 : action.afuera + 1200} frozen={paused} className="office__exterior">
          <Backdrop art={exterior} />
          <div className="outside-fly"><ClosedEnvelope className="office-fly__env" /></div>
          <i className="outside-glow" />
        </Stage>
      </div>
      </SpritePaused.Provider>

      {!reduced && between('puerta', 'atrapa') && <StarTrail selector=".office-fly .office-fly__env" />}
      {reached('festeja') && !reached('habla') && <Burst count={20} spread={220} className="house__burst" />}
      {!reached('final') && (
        <>
          <Caption line={spoken} className={`office__caption${spoken?.id === 'casa-lee' ? ' caption--carta' : ''}`} />
          <div className="journey__controls office__controls">
            <button className="btn btn--ghost journey__skip" onClick={() => { setStep('final'); play('arrive') }}>Saltar al final</button>
            <button className="btn btn--ghost journey__pause" onClick={() => setPaused(p => !p)} aria-pressed={paused}>
              <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span> {paused ? 'Reanudar' : 'Pausa'}
            </button>
          </div>
          {/* Para quien lee en voz alta: volver a escuchar la frase o pasar a la siguiente sin esperar. */}
          <div className="office__reader">
            <button className="btn btn--ghost office__again" onClick={replay} disabled={!spoken}>
              <span aria-hidden="true">↺</span> Repetir
            </button>
            <button className="btn office__next" onClick={next}>
              Seguir <span aria-hidden="true">›</span>
            </button>
          </div>
        </>
      )}

      <div className={`final-sheet${reached('final') ? ' is-on' : ''}`} inert={!reached('final')}>
        {/* El chico que escribió la carta, feliz, parado sobre la tarjeta del final. */}
        <div className="final-sheet__kid" aria-hidden="true" style={{ '--aspect': kids[kid].aspect } as CSSProperties}>
          <Sprite character={kids[kid]} state="final" />
        </div>
        <p className="final-sheet__kicker">¡Llegó!</p>
        <h3 className="final-sheet__title">{letter.symbolic ? '¡Tu saludo llegó al Polo Norte!' : '¡Tu cartita llegó al Polo Norte!'}</h3>
        <blockquote className="final-sheet__quote">
          <p>«{lines.mapa.text}»</p>
          <cite>Papá Noel</cite>
        </blockquote>
        {/* La historia sigue: el mapa se abrió con esta carta (ver polo/progress.ts). */}
        <a className="btn btn--gold btn--big final-sheet__map" href="/donde-anda/" onClick={() => play('pick')}>
          ¡Quiero ver dónde anda Papá Noel!
        </a>
        <div className="final-sheet__actions">
          <button className="btn btn--ghost" onClick={onAgain}>Escribir otra carta</button>
          <button className="btn btn--ghost" onClick={onHome}>Volver al inicio</button>
        </div>
        <p className="final-sheet__note">
          <strong>Para las familias:</strong> el envío es parte de la magia del juego. La carta y el nombre no salen
          de este dispositivo ni se guardan en ningún lado: se borran al cerrar la página. Solo queda anotado, en este
          navegador, que ya se mandó una carta (para abrir el mapa).
        </p>
        <NodoMark lead="una carta mágica de" className="nodo-mark--sheet" />
      </div>
    </section>
  )
}
