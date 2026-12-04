import { useEffect, useState } from 'react'

type Phase = 'intro' | 'playing' | 'resolving' | 'ending'
type ChoiceId = 'bomberos' | 'aceite' | 'renos' | 'ventilador' | 'amoladora'

type Choice = {
  id: ChoiceId
  number: string
  title: string
  detail: string
  action: string
  finale: string
  story: string
  badge: string
}

const choices: Choice[] = [
  {
    id: 'bomberos', number: '01', title: 'Llamá a los bomberos', detail: 'Que venga alguien con una manguera.',
    action: 'Los bomberos apuntan. Alguien grita «¡menos presión!» demasiado tarde.',
    finale: 'Rescate acuático involuntario',
    story: 'El chorro lo sacó de una y lo mandó directo a la pelopincho del vecino. Los regalos están empapados, pero Papá Noel pidió hielo y se quedó a pasar las fiestas.',
    badge: 'FINAL 01 / PASADO POR AGUA',
  },
  {
    id: 'aceite', number: '02', title: 'Mandale aceite', detail: 'Si entra, sale. ¿No?',
    action: 'Un chorrito, otro chorrito... Uy. Se fue para adentro.',
    finale: 'Navidad a la parrilla',
    story: 'Patinó por la chimenea como por un tobogán y aterrizó arriba del asado. Salvó la provoleta de milagro. El tío Cacho ya lo anotó para lavar los platos.',
    badge: 'FINAL 02 / BIEN LUBRICADO',
  },
  {
    id: 'renos', number: '03', title: 'Negociá con los renos', detail: 'Primero el aguinaldo, después el rescate.',
    action: 'La asamblea vota. Hay cuarto intermedio, mate y un petitorio de 14 páginas.',
    finale: 'Convenio colectivo navideño',
    story: 'Los renos aceptaron tirar de la soga después de cobrar horas extra y aire acondicionado en el trineo. Papá Noel salió, firmó el acuerdo y pidió licencia por estrés.',
    badge: 'FINAL 03 / PARITARIA HISTÓRICA',
  },
  {
    id: 'ventilador', number: '04', title: 'Prendé el turbo', detail: 'Un ventilador industrial debajo del hogar.',
    action: 'Tres, dos, uno... El ventilador sopla como viento Zonda con bronca.',
    finale: 'Expreso a Mar del Plata',
    story: 'Salió disparado por el techo y cayó en la Bristol. Nadie sabe dónde quedó el trineo, pero ya está vendiendo churros para pagar el taxi de vuelta.',
    badge: 'FINAL 04 / DESPEGUE NO AUTORIZADO',
  },
  {
    id: 'amoladora', number: '05', title: 'Traé la amoladora', detail: 'El vecino Beto dice que «la tiene clara».',
    action: 'Beto corta la chimenea. Saltan chispas y aparecen tres vecinos a opinar.',
    finale: 'Rescate con obra incluida',
    story: 'Sacaron a Papá Noel entero y la chimenea en cuatro cuotas. Beto prometió arreglarla «el finde que viene». La familia cena con ventilador y una lona en el techo.',
    badge: 'FINAL 05 / GARANTÍA NO INCLUIDA',
  },
]

function Scene({ phase, choice }: { phase: Phase; choice: Choice | null }) {
  const effect = choice?.id ?? 'none'
  return (
    <div className={`scene scene--${phase} effect--${effect}`} role="img" aria-label="Papá Noel atascado de cabeza en una chimenea, bajo el sol de Navidad argentina">
      <div className="scene__sun"><span>38°</span></div>
      <div className="scene__cloud scene__cloud--one" />
      <div className="scene__cloud scene__cloud--two" />
      <div className="scene__heat scene__heat--one">〰</div>
      <div className="scene__heat scene__heat--two">〰</div>
      <div className="scene__buildings"><i /><i /><i /><i /><i /></div>
      <div className="scene__roof" />
      <div className="chimney">
        <div className="chimney__body" />
        <div className="chimney__bricks" />
        <div className="chimney__rim" />
      </div>
      <div className="santa">
        <div className="santa__leg santa__leg--left"><i /></div>
        <div className="santa__leg santa__leg--right"><i /></div>
        <div className="santa__body"><span /></div>
      </div>
      <div className="scene__sack">$</div>
      <div className="effect effect__water"><i /><i /><i /><i /></div>
      <div className="effect effect__oil"><i /><i /><i /></div>
      <div className="effect effect__union">PARO<br />DE RENOS</div>
      <div className="effect effect__fan"><span>✳</span></div>
      <div className="effect effect__sparks">✳ ✦ ✳</div>
      <div className="scene__caption">NAVIDAD EN ARGENTINA · 38° A LA SOMBRA</div>
    </div>
  )
}

function App() {
  const [phase, setPhase] = useState<Phase>('intro')
  const [choice, setChoice] = useState<Choice | null>(null)

  useEffect(() => {
    if (phase !== 'resolving') return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setPhase('ending'), reducedMotion ? 500 : 2600)
    return () => window.clearTimeout(timer)
  }, [phase])

  function choose(nextChoice: Choice) {
    if (phase !== 'playing') return
    setChoice(nextChoice)
    setPhase('resolving')
  }

  function restart() {
    setChoice(null)
    setPhase('playing')
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand__mark">N<span>✳</span>DO</span><span className="brand__divider" />ARCADE</div>
        <span className="topbar__edition">TEMPORADA 01 <span>✦</span> NAVIDAD EN LLAMAS</span>
      </header>

      <div className="game-layout">
        <div className="stage-column">
          <div className="stage-heading"><span>EL INCIDENTE</span><span>24 DIC · 15:47 HS</span></div>
          <Scene phase={phase} choice={choice} />
          <div className="ticker" aria-hidden="true"><span>ÚLTIMO MOMENTO</span><p>LOS RENOS SIGUEN DE PARO <b>✳</b> EL PAN DULCE SE DERRITIÓ <b>✳</b> NADIE VIO LA ESCALERA</p></div>
        </div>

        <section className="story-panel" aria-live="polite">
          {phase === 'intro' && (
            <div className="intro-content">
              <div className="eyebrow"><span className="eyebrow__dot" /> UN JUEGO DE DECISIONES MUY MALAS</div>
              <h1>PAPÁ NOEL<br /><em>ESTÁ HASTA</em><br />LAS BOLAS<span className="title-period">.</span></h1>
              <p className="lead">38 grados. Los renos de paro. Y el gordo con el culo encajado en una chimenea.</p>
              <p className="intro-note">La Navidad depende de vos. Qué bajón.</p>
              <button className="primary-button" onClick={() => setPhase('playing')}>A VER QUÉ HACEMOS <span aria-hidden="true">↗</span></button>
              <div className="panel-footnote">5 decisiones · 5 finales · 0 garantías</div>
            </div>
          )}

          {phase === 'playing' && (
            <div className="play-content">
              <div className="eyebrow"><span className="eyebrow__dot" /> EMERGENCIA NAVIDEÑA EN CURSO</div>
              <h2>Che, ¿cómo<br /><em>lo sacamos?</em></h2>
              <p className="panel-description">Elegí una solución. Después no digas que nadie te avisó.</p>
              <div className="choices" role="group" aria-label="Elegí cómo rescatar a Papá Noel">
                {choices.map((item) => (
                  <button className="choice" key={item.id} onClick={() => choose(item)}>
                    <span className="choice__number">{item.number}</span>
                    <span className="choice__copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
                    <span className="choice__arrow" aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'resolving' && choice && (
            <div className="result-content resolving-content" role="status">
              <div className="eyebrow"><span className="eyebrow__dot" /> OPERATIVO EN MARCHA</div>
              <div className="loading-mark" aria-hidden="true">✳</div>
              <h2>Uh, pará...</h2>
              <p className="lead">{choice.action}</p>
              <div className="loading-line"><span /></div>
            </div>
          )}

          {phase === 'ending' && choice && (
            <div className="result-content ending-content">
              <div className="eyebrow"><span className="eyebrow__dot" /> {choice.badge}</div>
              <div className="ending-stamp">FIN<br /><span>¿FELIZ?</span></div>
              <h2>{choice.finale}<span className="title-period">.</span></h2>
              <p className="lead">{choice.story}</p>
              <div className="ending-quote">«Y bueno, peor era dejarlo ahí.»</div>
              <button className="primary-button" onClick={restart}>PROBÁ OTRA LOCURA <span aria-hidden="true">↺</span></button>
              <div className="panel-footnote">Hay otros 4 desastres por descubrir.</div>
            </div>
          )}
        </section>
      </div>

      <footer className="site-footer"><span>© NODO ARCADE</span><span>HECHO CON CALOR Y MALAS IDEAS EN ARGENTINA</span><span>VOL. 001</span></footer>
    </main>
  )
}

export default App
