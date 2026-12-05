/**
 * Escritorio navideño (vista cenital): madera cálida, luz de lámpara, lápices, taza de chocolate,
 * galletitas y una ramita de muérdago. Todo SVG/CSS: liviano y nítido en cualquier pantalla.
 * PROVISIONAL: no hay ilustración aprobada del escritorio; está dibujado con el mismo trazo del arte.
 */
const INK = '#4a151d'

export function Desk() {
  return (
    <div className="desk" aria-hidden="true">
      <div className="desk__lamp" />
      <svg className="desk__prop desk__pencils" viewBox="0 0 120 120">
        <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
          <g transform="rotate(-28 60 60)">
            <rect x="20" y="40" width="70" height="14" rx="2" fill="#f22a39" />
            <path d="M90 40l20 7-20 7z" fill="#f3d2a2" />
            <rect x="12" y="40" width="10" height="14" rx="2" fill="#ffb0c0" />
          </g>
          <g transform="rotate(-8 60 60)">
            <rect x="18" y="66" width="70" height="14" rx="2" fill="#0b927d" />
            <path d="M88 66l20 7-20 7z" fill="#f3d2a2" />
            <rect x="10" y="66" width="10" height="14" rx="2" fill="#ffb0c0" />
          </g>
        </g>
      </svg>
      <svg className="desk__prop desk__mug" viewBox="0 0 120 120">
        <ellipse cx="56" cy="62" rx="44" ry="44" fill="#fff5e3" stroke={INK} strokeWidth="5" />
        <ellipse cx="56" cy="62" rx="32" ry="32" fill="#7a3b22" stroke={INK} strokeWidth="3" />
        <circle cx="46" cy="54" r="7" fill="#fff" stroke={INK} strokeWidth="2" />
        <circle cx="62" cy="68" r="6" fill="#ffd6e2" stroke={INK} strokeWidth="2" />
        <path d="M98 50c16 0 16 26 0 26" fill="none" stroke={INK} strokeWidth="5" />
        <g className="desk__steam" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7">
          <path d="M44 40c-4-8 4-12 0-20" /><path d="M60 38c-4-8 4-12 0-20" />
        </g>
      </svg>
      <svg className="desk__prop desk__cookies" viewBox="0 0 140 110">
        <ellipse cx="70" cy="56" rx="64" ry="48" fill="#5aa9ff" stroke={INK} strokeWidth="5" />
        <ellipse cx="70" cy="56" rx="50" ry="36" fill="#cfe6ff" />
        <g stroke={INK} strokeWidth="4">
          <circle cx="52" cy="54" r="20" fill="#d9954e" />
          <path d="M84 32l8 14 15 2-11 10 3 15-15-7-13 7 2-15-10-10 15-2z" fill="#e7a95c" />
        </g>
        <g fill={INK}><circle cx="46" cy="50" r="3" /><circle cx="58" cy="58" r="3" /><circle cx="50" cy="62" r="2.5" /></g>
      </svg>
      <svg className="desk__prop desk__holly" viewBox="0 0 120 80">
        <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
          <path d="M60 40C40 20 20 22 6 30c10 4 10 12 4 18 16 4 34 0 50-8z" fill="#0b927d" />
          <path d="M60 40c20-20 40-18 54-10-10 4-10 12-4 18-16 4-34 0-50-8z" fill="#12a88f" />
          <circle cx="54" cy="42" r="8" fill="#f22a39" /><circle cx="66" cy="44" r="8" fill="#f22a39" /><circle cx="60" cy="32" r="8" fill="#f22a39" />
        </g>
      </svg>
    </div>
  )
}
