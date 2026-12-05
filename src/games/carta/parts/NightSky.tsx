import type { CSSProperties } from 'react'
import { seeded } from '../../../arcade/random'

const rand = seeded(24)
const stars = Array.from({ length: 70 }, (_, i) => ({
  x: rand() * 100,
  y: rand() * 72,
  r: rand() < 0.15 ? 2.6 : 1 + rand() * 1.1,
  group: i % 3,
}))

export function Stars({ className = '' }: { className?: string }) {
  return (
    <div className={`stars ${className}`} aria-hidden="true">
      {stars.map((star, i) => (
        <i
          key={i}
          className={`stars__dot stars__dot--${star.group}`}
          style={{ left: `${star.x}%`, top: `${star.y}%`, width: `${star.r * 1.6}px`, height: `${star.r * 1.6}px` }}
        />
      ))}
    </div>
  )
}

/** Estrellas de cuatro puntas, más grandes, que titilan (van en HTML para no deformarse). */
export function Sparkles({ count = 6, seed = 7 }: { count?: number; seed?: number }) {
  const r = seeded(seed)
  return (
    <div className="sparkles" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{ left: `${6 + r() * 88}%`, top: `${4 + r() * 46}%`, '--s': `${0.6 + r() * 0.8}`, animationDelay: `${(r() * 3).toFixed(2)}s` } as CSSProperties}
        />
      ))}
    </div>
  )
}

export function Moon() {
  return (
    <div className="moon" aria-hidden="true">
      <i />
    </div>
  )
}

const bulbColors = ['#f22a39', '#ffc73c', '#2ec4a6', '#5aa9ff', '#ff8fb1']

/** Guirnalda de luces que cuelga en curva; cada lamparita titila a su ritmo. */
export function Garland({ count = 11, sag = 9, className = '' }: { count?: number; sag?: number; className?: string }) {
  const bulbs = Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count
    return { x: t * 100, y: 4 * sag * t * (1 - t), color: bulbColors[i % bulbColors.length], delay: (i % 4) * 0.45 }
  })
  return (
    <div className={`garland ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 30" preserveAspectRatio="none">
        <path d={`M0 0 Q50 ${sag * 2} 100 0`} fill="none" stroke="#2b1b22" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
      </svg>
      {bulbs.map((bulb, i) => (
        <i key={i} style={{ left: `${bulb.x}%`, top: `${(bulb.y / 30) * 100}%`, '--c': bulb.color, animationDelay: `${bulb.delay}s` } as CSSProperties} />
      ))}
    </div>
  )
}

/**
 * Barrio porteño de noche: casas bajas, tanque de agua, una palmera y ventanas encendidas.
 * La ventana del centro (data-kid-window) es la del chico: desde ahí sale la carta.
 */
export function Barrio({ className = '' }: { className?: string }) {
  const lit = '#ffd66b'
  return (
    <svg className={`barrio ${className}`} viewBox="0 0 400 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd66b" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffd66b" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* fondo lejano */}
      <path d="M0 92h30V70h22v12h18V60h26v22h20V74h24v18h16V66h30v26h22V78h20v14h26V70h30v22h24V62h28v30h24V80h20v60H0z" fill="#1d2f6b" />
      {/* casas de adelante */}
      <g fill="#16224f" stroke="#0e1638" strokeWidth="2">
        <path d="M-2 104h64V84h-10V72h10l26-20 26 20h4v32h46V96h50v-8h8v-8h16v8h8v8h52V82l30-22 30 22v22h50v36H-2z" />
        <rect x="150" y="58" width="22" height="20" rx="3" />
        <path d="M156 78h10v10h-10z" />
      </g>
      {/* palmera */}
      <g stroke="#0e1638" strokeWidth="2" fill="#16224f">
        <path d="M330 104c2-20 4-34 2-48h4c3 14 1 28-1 48z" />
        <path d="M334 56c-10-8-22-6-28 2 10-2 18 0 28-2zm0 0c8-10 20-10 28-4-10 0-18 2-28 4zm0 0c-4-10-14-16-22-14 8 4 14 8 22 14zm0 0c6-8 16-12 24-8-8 2-16 4-24 8z" />
      </g>
      {/* ventanas */}
      <g fill={lit}>
        <rect x="12" y="88" width="10" height="10" rx="1.5" opacity=".9" />
        <rect x="36" y="88" width="10" height="10" rx="1.5" opacity=".55" />
        <rect x="102" y="80" width="9" height="12" rx="1.5" opacity=".8" />
        <rect x="238" y="92" width="12" height="9" rx="1.5" opacity=".7" />
        <rect x="290" y="78" width="9" height="12" rx="1.5" opacity=".9" />
        <rect x="350" y="112" width="12" height="10" rx="1.5" opacity=".6" />
      </g>
      {/* la ventana del chico, con lucecitas */}
      <g data-kid-window="">
        <circle cx="200" cy="106" r="26" fill="url(#glow)" className="barrio__glow" />
        <rect x="188" y="96" width="24" height="20" rx="3" fill="#ffe28a" stroke="#0e1638" strokeWidth="2" />
        <path d="M200 96v20M188 106h24" stroke="#e8a93a" strokeWidth="1.5" />
        {[0, 1, 2, 3, 4].map(i => <circle key={i} cx={186 + i * 7} cy={94 + (i % 2) * 2} r="1.8" fill={bulbColors[i]} className="barrio__bulb" style={{ animationDelay: `${i * 0.3}s` }} />)}
      </g>
      {/* arbolito con luces en una ventana */}
      <path d="M64 102l7-12 7 12z" fill="#0b927d" />
      <circle cx="71" cy="88" r="1.6" fill="#ffc73c" className="barrio__bulb" />
    </svg>
  )
}
