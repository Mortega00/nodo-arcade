// Escenografía de la terraza. Todo está en unidades del mundo para escalar junto con los personajes.
// Trazo #3a1519, mismo lenguaje de contorno que las ilustraciones de los personajes.

const INK = '#3a1519'

function Skyline() {
  // 667×100 cubre 300% del ancho del mundo; el tercio central es lo que se ve en mobile.
  const buildings = [
    { x: 150, w: 62, h: 62, c: '#f0b38c' }, { x: 205, w: 46, h: 80, c: '#e7a5a0' },
    { x: 246, w: 70, h: 52, c: '#a9cfc6' }, { x: 312, w: 50, h: 70, c: '#f3d08e' },
    { x: 356, w: 66, h: 58, c: '#e6ab8c' }, { x: 418, w: 48, h: 84, c: '#b9c7e6' },
    { x: 462, w: 64, h: 60, c: '#f0b38c' }, { x: 90, w: 64, h: 74, c: '#b9c7e6' }, { x: 520, w: 60, h: 72, c: '#a9cfc6' },
  ]
  return (
    <svg className="set set--skyline" viewBox="0 0 667 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {buildings.map(b => (
        <g key={b.x}>
          <rect x={b.x} y={100 - b.h} width={b.w} height={b.h + 2} fill={b.c} stroke={INK} strokeWidth="1.1" />
          {Array.from({ length: Math.floor((b.h - 14) / 13) }).map((_, row) => (
            <g key={row}>
              {Array.from({ length: Math.floor((b.w - 8) / 14) }).map((__, col) => (
                <rect key={col} x={b.x + 7 + col * 14} y={100 - b.h + 10 + row * 13} width="7" height="7" rx="1"
                  fill={(row + col + b.x) % 4 === 0 ? '#ffe39a' : '#5a3a4a'} opacity=".7" />
              ))}
            </g>
          ))}
        </g>
      ))}
      {/* Tanques de agua negros, infaltables en cualquier terraza */}
      {[{ x: 222, b: 80 }, { x: 330, b: 70 }, { x: 440, b: 84 }, { x: 108, b: 74 }].map(t => (
        <g key={t.x} transform={`translate(${t.x} ${100 - t.b})`}>
          <path d="M-9 0 L-8 -5 M9 0 L8 -5" stroke={INK} strokeWidth="1.4" />
          <rect x="-12" y="-21" width="24" height="17" rx="4" fill="#2c2a33" stroke={INK} strokeWidth="1.1" />
          <path d="M-12 -14 H12 M-12 -9 H12" stroke="#55525e" strokeWidth="1" />
          <ellipse cx="0" cy="-21" rx="12" ry="3" fill="#45424d" stroke={INK} strokeWidth="1" />
        </g>
      ))}
      {/* Antenas */}
      <path d="M271 48 V28 M263 33 H279 M265 38 H277 M380 42 V20 M372 25 H388" stroke={INK} strokeWidth="1.2" fill="none" />
    </svg>
  )
}

export function Clothesline() {
  return (
    <div className="set set--clothesline" aria-hidden="true">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="clothesline__wire">
        <path d="M0 6 Q50 16 100 6" stroke={INK} strokeWidth=".8" fill="none" />
      </svg>
      <span className="cloth cloth--shirt" />
      <span className="cloth cloth--towel" />
      <span className="cloth cloth--sock" />
      <span className="cloth cloth--shorts" />
    </div>
  )
}

function Lights() {
  return (
    <div className="set set--lights" aria-hidden="true">
      {Array.from({ length: 28 }).map((_, i) => <i key={i} style={{ animationDelay: `${(i % 4) * 0.35}s` }} />)}
    </div>
  )
}

export function Parrilla({ cut, shake }: { cut: boolean; shake: boolean }) {
  // Caja: x 30–74, y 4–64 del mundo. viewBox en décimas del alto del mundo.
  return (
    <svg className={`set set--parrilla ${cut ? 'is-cut' : ''} ${shake ? 'is-shaking' : ''}`} viewBox="0 0 352 600" aria-hidden="true">
      <defs>
        <pattern id="bricks" width="44" height="26" patternUnits="userSpaceOnUse">
          <rect width="44" height="26" fill="#c9573f" />
          <path d="M0 0.8 H44 M0 13.8 H44 M22 1 V13 M0 14 V26 M44 14 V26" stroke="#e9b08a" strokeWidth="2.2" />
          <rect x="3" y="3" width="15" height="4" fill="#d9705a" opacity=".6" />
        </pattern>
        <radialGradient id="embers" cx="50%" cy="100%" r="80%">
          <stop offset="0" stopColor="#ffb340" />
          <stop offset=".45" stopColor="#e2482c" />
          <stop offset="1" stopColor="#2a1216" />
        </radialGradient>
      </defs>
      <ellipse cx="176" cy="594" rx="180" ry="10" fill="#2b121633" />
      {/* Base y mesada */}
      <rect x="14" y="346" width="324" height="250" fill="url(#bricks)" stroke={INK} strokeWidth="5" />
      <rect x="0" y="330" width="352" height="22" rx="3" fill="#ead6b8" stroke={INK} strokeWidth="5" />
      {/* Boca de la parrilla con brasas */}
      <rect x="52" y="380" width="248" height="170" rx="8" fill="url(#embers)" stroke={INK} strokeWidth="5" />
      <g className="parrilla__embers">
        {[80, 120, 160, 200, 240, 270].map((x, i) => <circle key={x} cx={x} cy={536 - (i % 2) * 4} r="9" fill="#ffcf5a" opacity=".85" />)}
      </g>
      <path d="M60 470 H292" stroke="#2b2026" strokeWidth="5" />
      {[84, 114, 144, 174, 204, 234, 264].map(x => <path key={x} d={`M${x} 462 V478`} stroke="#2b2026" strokeWidth="3" />)}
      {/* Chorizos y una provoleta heroica */}
      <g stroke={INK} strokeWidth="3.5">
        <rect x="78" y="448" width="50" height="18" rx="9" fill="#a8412f" />
        <rect x="136" y="446" width="54" height="19" rx="9.5" fill="#b84a33" />
        <ellipse cx="236" cy="457" rx="30" ry="11" fill="#ffd36e" />
      </g>
      {/* Campana */}
      <path d="M40 332 L120 206 H232 L312 332 Z" fill="#e7d0ae" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M70 320 L132 218" stroke="#fff3dc" strokeWidth="8" opacity=".7" />
      {/* Chimenea */}
      <g className="parrilla__stack">
        <g className="parrilla__stack-top">
          <rect x="120" y="44" width="112" height="166" fill="url(#bricks)" stroke={INK} strokeWidth="5" />
          {/* Remate visto un poco desde arriba: corona de ladrillo con la boca abierta. Esta es la mitad de
              atrás (el aro trasero y el hueco); la de adelante la dibuja <ParrillaFront> encima de Papá Noel. */}
          <rect x="102" y="16" width="148" height="36" fill="#d8735a" stroke={INK} strokeWidth="5" />
          <ellipse cx="176" cy="16" rx="74" ry="14" fill="#f2c9a4" stroke={INK} strokeWidth="5" />
          <ellipse cx="176" cy="16" rx="62" ry="9" fill="#2a1216" stroke={INK} strokeWidth="3" />
          <path d="M115 15 A62 9 0 0 1 237 15 A61 6 0 0 0 115 15 Z" fill="#5a2a24" />
        </g>
        <g className="parrilla__stump">
          <path d="M120 210 V150 L134 140 L146 156 L162 138 L178 152 L192 136 L208 154 L220 140 L232 150 V210 Z" fill="url(#bricks)" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  )
}

/**
 * Labio delantero de la chimenea. Va por ENCIMA de Papá Noel (la parrilla entera va por debajo):
 * es la mitad de adelante del remate, desde el borde frontal de la boca hacia abajo. Junto con la
 * máscara de .actor-layer.is-chimney hace que Papá Noel quede adentro del caño y no detrás de un rectángulo.
 * Mismas coordenadas que <Parrilla> (viewBox 352×600) y el mismo grupo .parrilla__stack, así tiembla igual.
 */
export function ParrillaFront({ cut, shake, kicking }: { cut: boolean; shake: boolean; kicking: boolean }) {
  return (
    <svg className={`set set--parrilla-front ${cut ? 'is-cut' : ''} ${shake ? 'is-shaking' : ''} ${kicking ? 'is-kicking' : ''}`} viewBox="0 0 352 600" aria-hidden="true">
      <defs>
        <filter id="lip-soot" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <g className="parrilla__stack">
        {/* Sombra de contacto: la panza se oscurece justo donde entra al caño (el aro la tapa a medias). */}
        <path d="M118 15 A58 8 0 0 0 234 15" fill="none" stroke="#2a1216" strokeOpacity=".5" strokeWidth="11" filter="url(#lip-soot)" />
        {/* Frente del remate: la banda de ladrillo y la mitad delantera del aro, que corta la panza en curva. */}
        <path d="M102 16 A74 14 0 0 0 250 16 V52 H102 Z" fill="#d8735a" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M102 16 L114 16 A62 9 0 0 0 238 16 L250 16 A74 14 0 0 1 102 16 Z" fill="#f2c9a4" />
        <path d="M114 16 A62 9 0 0 0 238 16" fill="none" stroke={INK} strokeWidth="3" />
        <path d="M102 16 A74 14 0 0 0 250 16" fill="none" stroke={INK} strokeWidth="5" />
        <path d="M136 28.5 Q176 33.5 216 28.5" fill="none" stroke="#fff3e2" strokeWidth="2.5" opacity=".8" />
        <path d="M104 43 H248" stroke="#a8432f" strokeWidth="6" />
        <g className="lip__dust">
          {[132, 150, 204, 222].map((x, i) => <circle key={x} cx={x} cy={24} r={i % 2 ? 3 : 4} fill="#c9573f" stroke={INK} strokeWidth="1.5" />)}
        </g>
      </g>
    </svg>
  )
}

function Pool({ part }: { part: 'back' | 'front' }) {
  if (part === 'back') {
    return (
      <svg className="set set--pool-back" viewBox="0 0 300 120" aria-hidden="true">
        <path d="M22 26 H278 L296 54 H4 Z" fill="#2c8fd0" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M30 32 H270 L284 50 H16 Z" fill="#6fd3f2" />
        <g className="pool__ripples" stroke="#d4f6ff" strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M60 42 q10 -5 20 0" /><path d="M150 38 q12 -5 24 0" /><path d="M220 45 q10 -5 20 0" />
        </g>
      </svg>
    )
  }
  return (
    <svg className="set set--pool-front" viewBox="0 0 300 120" aria-hidden="true">
      <path d="M4 54 H296 V108 H4 Z" fill="#2477bf" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M4 66 H296 M4 82 H296 M4 98 H296" stroke="#e9f6ff" strokeWidth="6" />
      <path d="M2 50 H298" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M2 50 H298" stroke="#f7fbff" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function Rooftop({ cut, shake, kicking = false }: { cut: boolean; shake: boolean; kicking?: boolean }) {
  return (
    <>
      <Skyline />
      <Clothesline />
      <div className="set set--parapet" aria-hidden="true"><Lights /></div>
      <div className="set set--floor" aria-hidden="true" />
      <div className="heat" aria-hidden="true"><i /><i /><i /><i /></div>
      <Pool part="back" />
      <Pool part="front" />
      <Parrilla cut={cut} shake={shake} />
      <ParrillaFront cut={cut} shake={shake} kicking={kicking} />
      <div className={`smoke ${cut ? 'smoke--stump' : ''}`} aria-hidden="true">
        {Array.from({ length: 7 }).map((_, i) => <i key={i} style={{ animationDelay: `${i * 0.55}s` }} />)}
      </div>
      <div className="smoke smoke--grill" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, i) => <i key={i} style={{ animationDelay: `${i * 0.8}s` }} />)}
      </div>
    </>
  )
}

export function Beach() {
  return (
    <>
      <div className="set set--sea" aria-hidden="true"><i /><i /><i /></div>
      <svg className="set set--lobo" viewBox="0 0 120 100" aria-hidden="true">
        <rect x="10" y="78" width="100" height="22" fill="#d8c6a8" stroke={INK} strokeWidth="2.5" />
        <path d="M30 78 C26 58 40 40 52 30 C56 20 66 14 72 20 C76 26 70 30 68 36 C80 46 86 62 90 78 Z" fill="#9a8a78" stroke={INK} strokeWidth="2.5" />
      </svg>
      <div className="set set--sand" aria-hidden="true" />
      <svg className="set set--umbrella" viewBox="0 0 100 120" aria-hidden="true">
        <path d="M50 30 V118" stroke={INK} strokeWidth="3" />
        <path d="M4 40 Q50 -14 96 40 Z" fill="#ff5d4a" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M27 40 Q38 8 50 4 Q62 8 73 40 Z" fill="#fff4e0" stroke={INK} strokeWidth="2.4" />
        <path d="M44 40 Q46 14 50 4 Q54 14 56 40 Z" fill="#ff5d4a" />
      </svg>
      <div className="set set--postcard" aria-hidden="true"><small>Saludos desde</small>Mar del Plata</div>
    </>
  )
}
