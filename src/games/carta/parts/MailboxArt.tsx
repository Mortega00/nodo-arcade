import { useId, type CSSProperties, type ReactNode } from 'react'
import buzon from '../assets/art/buzon.webp'

/*
 * El buzón aprobado (buzon-polo-norte.png → buzon.webp, 361 × 520).
 *
 * El dibujo original trae un sobre metido en la ranura. Cuando el buzón tiene que recibir LA carta del chico
 * (o está en la casa de Papá Noel mientras llega), ese sobre dibujado sería un segundo sobre en pantalla.
 * `empty` lo tapa con un parche vectorial dibujado sobre el mismo arte: el cuerpo rojo, el labio dorado de la
 * ranura y la abertura oscura, inclinados como el dibujo (2,6°) y recortados SOLO a la zona que ocupaba el
 * sobre; el resto (el borde de arriba del marco, el acebo) es el dibujo aprobado. Pedido a Work: el buzón con
 * la ranura vacía, para reemplazar este parche (ver docs/CARTA.md).
 *
 * Coordenadas útiles (en % de la caja del buzón), las usa la escena del buzón:
 */
export const MAILBOX = {
  aspect: 361 / 520,
  /** Abertura de la ranura (zona oscura). */
  slot: { left: 14.9, top: 33.4, right: 52.6, bottom: 39.4 },
  /** Borde de arriba de la abertura: lo que pasa por encima de esta línea ya está ADENTRO del buzón. */
  slotInside: 33.6,
  /** El cascabel del moño (la campanita). */
  bell: { x: 48, y: 82 },
  /** La perilla de arriba (por donde sale la magia). */
  knob: { x: 57.5, y: 5 },
} as const

const ZONE = '33.9,177.8 54.1,177.8 56.0,176.3 108.3,176.3 111.9,179.4 212.3,179.4 212.3,228.8 180.5,234.0 162.4,247.5 151.6,257.9 140.8,257.9 130.0,268.3 119.1,265.7 108.3,265.7 97.5,257.9 86.6,255.3 75.8,250.6 65.0,255.3 54.1,252.7 43.3,246.5 32.5,240.8 19.9,241.8 19.9,218.4 33.9,195.0'

function EmptySlotPatch() {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="mailbox__patch" viewBox="0 0 361 520" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`gold${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="148" x2="0" y2="220">
          <stop offset="0" stopColor="#fcbb2d" /><stop offset=".5" stopColor="#f6aa26" /><stop offset=".78" stopColor="#ef9618" /><stop offset="1" stopColor="#e2861a" />
        </linearGradient>
        <linearGradient id={`red${id}`} gradientUnits="userSpaceOnUse" x1="18" y1="0" x2="60" y2="0">
          <stop offset="0" stopColor="#ec3340" /><stop offset="1" stopColor="#e3222e" />
        </linearGradient>
        <clipPath id={`zone${id}`}><polygon points={ZONE} /></clipPath>
      </defs>
      <g clipPath={`url(#zone${id})`}>
        <rect x="10" y="160" width="210" height="110" fill={`url(#red${id})`} />
        <g transform="rotate(2.6 120 185)">
          <path d="M40 224.5 Q120 228 212 224.5" fill="none" stroke="#b8141f" strokeWidth="8" strokeLinecap="round" />
          <rect x="36.2" y="147.5" width="169.5" height="72" rx="24" fill={`url(#gold${id})`} stroke="#4d0a05" strokeWidth="4.6" />
          <rect x="53.7" y="171.2" width="136" height="29" rx="11" fill="#3c0a07" stroke="#4d0a05" strokeWidth="2" />
          <path d="M60 202.6 Q120 203.8 184 202.4" fill="none" stroke="#ffd98a" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M52.2 176 V192" fill="none" stroke="#ce7006" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  )
}

type Props = { empty?: boolean; className?: string; style?: CSSProperties; children?: ReactNode }

/** El buzón (imagen aprobada) + parche de ranura vacía opcional + capas de la escena (luz, sobre, chispas). */
export function MailboxArt({ empty = false, className = '', style, children }: Props) {
  return (
    <div className={`mailbox-art ${className}`} style={style}>
      <img className="mailbox__art" src={buzon} alt="" width={361} height={520} draggable={false} />
      {empty && <EmptySlotPatch />}
      {children}
    </div>
  )
}
