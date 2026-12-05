import { seeded } from '../../../arcade/random'
import { Garland } from './NightSky'
import { Snow } from './World'

/*
 * Interior de la casa de Papá Noel. PROVISIONAL: no hay ilustración aprobada del interior/taller.
 * Está armado con piezas SVG/CSS (pared, ventana nevada, árbol, chimenea encendida, regalos, alfombra)
 * en el mismo lenguaje del arte. Cuando llegue el fondo ilustrado, se reemplaza este componente por
 * una imagen (o capas) sin tocar la escena: los personajes se ubican en % sobre la sala.
 */
const INK = '#4a151d'
const lights = ['#f22a39', '#ffc73c', '#2ec4a6', '#5aa9ff', '#ff8fb1']

function Tree() {
  const r = seeded(17)
  const balls = Array.from({ length: 14 }, (_, i) => {
    const t = 0.18 + r() * 0.74
    const half = 16 + t * 64
    return { x: 100 + (r() * 2 - 1) * half * 0.8, y: 30 + t * 190, c: lights[i % lights.length], d: (i % 5) * 0.35 }
  })
  return (
    <svg className="room__tree" viewBox="0 0 200 260" aria-hidden="true">
      <rect x="88" y="222" width="24" height="26" fill="#8a4b2a" stroke={INK} strokeWidth="5" />
      <g fill="#0b927d" stroke={INK} strokeWidth="5" strokeLinejoin="round">
        <path d="M100 150l84 82H16z" />
        <path d="M100 92l68 74H32z" />
        <path d="M100 38l50 64H50z" />
      </g>
      <path d="M40 200 Q100 228 168 196 M54 140 Q100 162 152 134 M68 86 Q100 102 136 80" fill="none" stroke="#ffc73c" strokeWidth="4" />
      {balls.map((b, i) => <circle key={i} className="room__bulb" cx={b.x} cy={b.y} r="6" fill={b.c} stroke={INK} strokeWidth="2.5" style={{ animationDelay: `${b.d}s` }} />)}
      <path className="room__treestar" d="M100 8l9 18 20 3-15 14 4 20-18-10-18 10 4-20-15-14 20-3z" fill="#ffc73c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    </svg>
  )
}

function Fireplace() {
  return (
    <svg className="room__fireplace" viewBox="0 0 220 200" aria-hidden="true">
      <rect x="10" y="40" width="200" height="160" rx="6" fill="#b5654a" stroke={INK} strokeWidth="5" />
      <g stroke="#8f4a35" strokeWidth="3" opacity=".7">
        <path d="M10 80h200M10 120h200M10 160h200M60 40v40M140 40v40M100 80v40M40 120v40M170 120v40M80 160v40M150 160v40" />
      </g>
      <rect x="0" y="28" width="220" height="20" rx="5" fill="#7a3b22" stroke={INK} strokeWidth="5" />
      <path d="M50 200V118a60 50 0 0 1 120 0v82z" fill="#2a1214" stroke={INK} strokeWidth="5" />
      <g className="room__fire">
        <path className="flame flame--1" d="M110 196c-30 0-40-26-24-50 4 12 12 14 14 6 2-16 10-26 22-34-4 18 18 28 14 52-2 16-12 26-26 26z" fill="#ff8a3d" />
        <path className="flame flame--2" d="M110 196c-16 0-22-14-14-28 4 6 8 6 10 0 2-10 8-16 14-20-2 12 12 18 6 32-2 10-8 16-16 16z" fill="#ffd166" />
      </g>
      <rect x="60" y="188" width="100" height="10" rx="4" fill="#6b3a1f" stroke={INK} strokeWidth="3" />
      {/* medias colgadas */}
      <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
        <path d="M30 48v34c0 10 -16 8 -16 18 0 10 18 10 28 2l6-6V48z" fill="#f22a39" />
        <rect x="27" y="44" width="24" height="10" fill="#fff5e3" />
        <path d="M170 48v34c0 10 16 8 16 18 0 10-18 10-28 2l-6-6V48z" fill="#0b927d" />
        <rect x="149" y="44" width="24" height="10" fill="#fff5e3" />
      </g>
    </svg>
  )
}

function Gifts({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 160 90" aria-hidden="true">
      <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
        <rect x="6" y="34" width="56" height="50" rx="4" fill="#f22a39" /><path d="M34 34v50" stroke="#ffc73c" strokeWidth="9" />
        <rect x="58" y="16" width="44" height="68" rx="4" fill="#2a6cc4" /><path d="M58 50h44" stroke="#fff5e3" strokeWidth="8" />
        <rect x="98" y="46" width="56" height="38" rx="4" fill="#0b927d" /><path d="M126 46v38" stroke="#f22a39" strokeWidth="8" />
        <path d="M80 16c-8-12-24-12-20-2 2 5 12 3 20 2zm0 0c8-12 24-12 20-2-2 5-12 3-20 2z" fill="#ffc73c" />
      </g>
    </svg>
  )
}

export function Interior() {
  return (
    <div className="room__bg" aria-hidden="true">
      <div className="room__wall" />
      <div className="room__window">
        <div className="room__night"><Snow count={14} /></div>
        <i className="room__frame" />
      </div>
      <Garland className="room__garland" count={13} sag={6} />
      <div className="room__floor" />
      <div className="room__rug" />
      <div className="room__fire-glow" />
      <Fireplace />
      <Tree />
      <Gifts className="room__gifts room__gifts--a" />
      <Gifts className="room__gifts room__gifts--b" />
      <div className="room__warm" />
    </div>
  )
}
