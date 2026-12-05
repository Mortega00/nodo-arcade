import { seeded } from '../../../arcade/random'

/*
 * Ilustraciones del viaje dibujadas en SVG. Son PROVISIONALES (no hay arte aprobado de estas vistas):
 * mantienen el lenguaje del juego (contorno bordó, colores planos, luces cálidas) y se reemplazan
 * por ilustraciones finales sin tocar la escena: cada una es un componente con viewBox 400×400.
 * Coordenadas que usa la cámara (journey.css): ciudad del chico en el globo = (212, 318) · Polo = (200, 40).
 */
const INK = '#4a151d'

// ---------- Ciudad de noche, desde arriba ----------
const cityRand = seeded(11)
const cityLights = (() => {
  const dots: { x: number; y: number; r: number; o: number }[] = []
  for (let gx = 0; gx <= 400; gx += 16) {
    for (let gy = 0; gy <= 400; gy += 16) {
      const dist = Math.hypot(gx - 190, gy - 200) / 200
      if (gx > 300 + (gy % 48)) continue // el río
      const chance = 1.05 - dist
      for (const [x, y] of [[gx, gy + 8], [gx + 8, gy]]) {
        if (cityRand() < chance) dots.push({ x: x + cityRand() * 3, y: y + cityRand() * 3, r: 0.9 + cityRand() * 1.4, o: 0.5 + cityRand() * 0.5 })
      }
    }
  }
  return dots
})()

export function CityLights() {
  return (
    <svg className="world world--city" viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <radialGradient id="cityGlow" cx="47%" cy="50%" r="55%">
          <stop offset="0" stopColor="#ffb347" stopOpacity=".45" />
          <stop offset=".6" stopColor="#ff8a3d" stopOpacity=".12" />
          <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="400" fill="#0d1a3f" />
      {/* el río, ancho como el de la Plata */}
      <path d="M318 0 C300 80 330 150 306 230 C290 300 318 350 300 400 H400 V0z" fill="#16306e" />
      <path d="M318 0 C300 80 330 150 306 230 C290 300 318 350 300 400" fill="none" stroke="#2c4d99" strokeWidth="3" />
      <rect width="400" height="400" fill="url(#cityGlow)" />
      {/* avenidas */}
      <g stroke="#ffcf6b" strokeOpacity=".45" strokeWidth="2.4" fill="none">
        <path d="M0 200 H300" /><path d="M190 0 V400" /><path d="M40 40 L300 300" /><path d="M40 360 L290 110" />
      </g>
      <g fill="#ffd98a">
        {cityLights.map((dot, i) => <circle key={i} cx={dot.x} cy={dot.y} r={dot.r} opacity={dot.o} />)}
      </g>
      <circle cx="190" cy="200" r="5" fill="#fff4c8" className="world__home" />
    </svg>
  )
}

// ---------- El planeta ----------
export function Globe() {
  return (
    <svg className="world world--globe" viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <radialGradient id="atmo" cx="50%" cy="50%" r="50%">
          <stop offset=".82" stopColor="#7fd0ff" stopOpacity=".5" />
          <stop offset="1" stopColor="#7fd0ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ocean" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#4fb6f0" />
          <stop offset=".7" stopColor="#1f63c4" />
          <stop offset="1" stopColor="#173f8f" />
        </radialGradient>
        <radialGradient id="shade" cx="35%" cy="30%" r="80%">
          <stop offset=".7" stopColor="#0b1640" stopOpacity="0" />
          <stop offset="1" stopColor="#0b1640" stopOpacity=".55" />
        </radialGradient>
        <clipPath id="globeClip"><circle cx="200" cy="200" r="170" /></clipPath>
      </defs>
      <circle cx="200" cy="200" r="198" fill="url(#atmo)" />
      <circle cx="200" cy="200" r="170" fill="url(#ocean)" />
      <g clipPath="url(#globeClip)">
        <g className="globe__land" fill="#3fbf7f" stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
          <path d="M70 120 C80 90 120 70 160 72 C190 74 214 88 222 104 C212 112 200 116 196 130 C190 146 178 150 172 164 C166 178 176 190 186 196 L180 204 C160 194 148 182 136 176 C118 168 104 160 96 146 C86 140 74 134 70 120 Z" />
          <path d="M226 66 C240 58 262 60 268 72 C272 86 260 98 248 102 C236 104 224 94 222 82 C220 74 222 70 226 66 Z" fill="#e9f4ff" />
          <path d="M204 212 C226 210 250 222 262 240 C270 254 264 270 252 284 C240 300 232 316 222 334 C214 350 206 362 200 372 C194 360 193 340 190 322 C186 300 178 280 180 262 C182 242 190 222 204 212 Z" />
          <path d="M322 116 C340 110 360 120 368 136 C374 150 370 160 360 166 C372 176 376 196 372 220 C366 250 350 276 336 290 C326 270 322 250 314 232 C306 214 300 196 304 178 C306 162 300 150 306 136 C310 126 314 120 322 116 Z" />
          <path d="M180 204 C188 206 196 210 204 212" fill="none" strokeWidth="5" stroke="#3fbf7f" />
        </g>
        <ellipse cx="200" cy="40" rx="104" ry="30" fill="#f4f9ff" stroke={INK} strokeWidth="3.5" />
        <g fill="#fff" opacity=".55" className="globe__clouds">
          <ellipse cx="120" cy="230" rx="34" ry="9" /><ellipse cx="290" cy="110" rx="40" ry="10" /><ellipse cx="250" cy="330" rx="30" ry="8" />
        </g>
        <circle cx="200" cy="200" r="170" fill="url(#shade)" />
      </g>
      <circle cx="200" cy="200" r="170" fill="none" stroke={INK} strokeWidth="4" />
      {/* tu ciudad y el Polo Norte */}
      <g className="world__home">
        <circle cx="212" cy="318" r="9" fill="#ffd98a" opacity=".45" />
        <circle cx="212" cy="318" r="4" fill="#fff4c8" />
      </g>
      <path className="globe__route" d="M212 318 C120 280 92 170 140 100 C160 70 182 50 200 40" fill="none" stroke="#ffe07a" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      <path className="globe__pole" d="M200 22 L205 34 L218 36 L208 44 L211 57 L200 50 L189 57 L192 44 L182 36 L195 34 Z" fill="#ffc73c" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

// ---------- La Ciudad de las Luces, desde arriba ----------
const villageRand = seeded(5)
const roofColors = ['#f22a39', '#0b927d', '#c81f2e', '#12a88f', '#2a6cc4']
const houses = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2 + villageRand() * 0.2
  const ring = i % 2 ? 150 : 108
  return {
    x: 200 + Math.cos(angle) * ring,
    y: 200 + Math.sin(angle) * ring * 0.92,
    rot: (angle * 180) / Math.PI + 90,
    w: 30 + villageRand() * 10,
    h: 22 + villageRand() * 6,
    color: roofColors[i % roofColors.length],
  }
})
const trees = Array.from({ length: 26 }, () => {
  const angle = villageRand() * Math.PI * 2
  const ring = 70 + villageRand() * 125
  return { x: 200 + Math.cos(angle) * ring, y: 200 + Math.sin(angle) * ring, r: 7 + villageRand() * 5 }
})

export function AerialVillage() {
  return (
    <svg className="world world--village" viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <radialGradient id="warm" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffcf6b" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffcf6b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="400" fill="#dfe9fb" />
      <g fill="#c9d8f3" opacity=".7">
        <ellipse cx="80" cy="70" rx="70" ry="30" /><ellipse cx="330" cy="330" rx="80" ry="34" /><ellipse cx="340" cy="60" rx="50" ry="24" />
      </g>
      {/* caminos nevados hacia la plaza */}
      <g stroke="#f7faff" strokeWidth="14" fill="none" strokeLinecap="round">
        <path d="M200 200 C170 140 120 110 40 90" /><path d="M200 200 C250 150 300 140 380 110" />
        <path d="M200 200 C190 270 150 320 120 400" /><path d="M200 200 C260 250 320 280 400 300" />
        <circle cx="200" cy="200" r="104" strokeWidth="9" />
      </g>
      {/* luz que derraman las casas sobre la nieve */}
      {houses.map((h, i) => <circle key={i} cx={h.x} cy={h.y} r="34" fill="url(#warm)" className="village__spill" style={{ animationDelay: `${(i % 5) * 0.4}s` }} />)}
      {trees.map((t, i) => (
        <g key={i}>
          <circle cx={t.x} cy={t.y} r={t.r} fill="#0b927d" stroke={INK} strokeWidth="2" />
          <circle cx={t.x - t.r * 0.25} cy={t.y - t.r * 0.25} r={t.r * 0.45} fill="#f4f9ff" />
        </g>
      ))}
      {houses.map((h, i) => (
        <g key={i} transform={`translate(${h.x} ${h.y}) rotate(${h.rot})`}>
          <rect x={-h.w / 2} y={-h.h / 2} width={h.w} height={h.h} rx="3" fill={h.color} stroke={INK} strokeWidth="2.5" />
          <path d={`M${-h.w / 2 + 2} 0 H${h.w / 2 - 2}`} stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <rect x={h.w / 4} y={-h.h / 2 - 2} width="6" height="7" fill="#9a5a34" stroke={INK} strokeWidth="1.5" />
        </g>
      ))}
      {/* faroles */}
      <g fill="#ffe07a">
        {[[150, 130], [262, 150], [180, 300], [282, 254], [110, 220], [300, 200], [220, 96], [140, 280]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.2" className="village__lamp" style={{ animationDelay: `${i * 0.25}s` }} />
        ))}
      </g>
      {/* el taller de Papá Noel: la cúpula roja del arte, vista desde arriba */}
      <circle cx="200" cy="200" r="58" fill="url(#warm)" />
      <circle cx="200" cy="200" r="40" fill="#f22a39" stroke={INK} strokeWidth="3.5" />
      <path d="M200 160 V240 M160 200 H240 M172 172 L228 228 M228 172 L172 228" stroke="#c81f2e" strokeWidth="3" />
      <circle cx="200" cy="200" r="40" fill="none" stroke="#fff" strokeWidth="7" strokeDasharray="12 7" />
      <circle cx="200" cy="200" r="9" fill="#ffc73c" stroke={INK} strokeWidth="2.5" />
    </svg>
  )
}

/** Nieve que cae (capa HTML, va por encima de la escena). */
export function Snow({ count = 34, near = false }: { count?: number; near?: boolean }) {
  // near: copos grandes, rápidos y algo desenfocados delante de todo (paralaje: da profundidad).
  const r = seeded(near ? 11 : 3)
  return (
    <div className={`snow${near ? ' snow--near' : ''}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${r() * 100}%`,
            width: `${near ? 9 + r() * 7 : 3 + r() * 5}px`,
            animationDuration: `${near ? 2.6 + r() * 1.6 : 5 + r() * 6}s`,
            animationDelay: `${-r() * 10}s`,
            opacity: near ? 0.55 + r() * 0.3 : 0.5 + r() * 0.5,
          }}
        />
      ))}
    </div>
  )
}
