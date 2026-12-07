import { useId } from 'react'

/*
 * El sobre aprobado (sobre-navideno.svg), separado en piezas para poder animarlo:
 * cuerpo, solapa (cara de afuera y de adentro) y sello de estrella.
 * Todas comparten el mismo viewBox, recortado al sobre (sin el margen del original).
 */
export const VIEWBOX = '90 105 1420 790'
const INK = '#4a151d'
const FLAP = 'M200 229 Q203 194 252 194 H1347 Q1397 194 1399 229 V323 C1292 361 1276 414 1184 411 C1138 475 1076 488 1020 475 C960 533 868 566 800 577 C732 566 640 533 580 475 C524 488 462 475 416 411 C324 414 308 361 200 323 Z'
const TRIM = 'M206 278 C308 312 325 361 417 357 C465 424 533 440 581 421 C644 482 729 512 800 524 C871 512 956 482 1019 421 C1067 440 1135 424 1183 357 C1275 361 1292 312 1394 278'
const STAR = 'M800 442 L830 501 L895 511 L847 558 L858 625 L800 594 L742 625 L753 558 L705 511 L770 501 Z'

/** `from`: quién la manda (la firma), escrito a mano al dorso, debajo del sello. Siempre como texto. */
export function EnvelopeBody({ from = '' }: { from?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="env__body" viewBox={VIEWBOX} aria-hidden="true">
      <defs>
        <pattern id={`stripe${id}`} patternUnits="userSpaceOnUse" width="128" height="128" patternTransform="rotate(42)">
          <rect width="128" height="128" fill="#fff5e3" />
          <rect width="64" height="128" fill="#f22a39" />
        </pattern>
      </defs>
      <rect x="105" y="120" width="1390" height="760" rx="100" fill={`url(#stripe${id})`} stroke={INK} strokeWidth="30" />
      <rect x="165" y="177" width="1270" height="646" rx="54" fill="#fff5e3" stroke="#0b927d" strokeWidth="28" />
      <path d="M204 323 L765 707 Q800 730 835 707 L1396 323" fill="none" stroke="#d2a990" strokeWidth="19" strokeLinejoin="round" />
      {from && (
        <text className="env__from" x="800" y="792" textAnchor="middle" fontSize="84" fill="#3b2a6b">De: {from}</text>
      )}
    </svg>
  )
}

/** Solapa: `inside` es la cara interna (se ve cuando el sobre está abierto). */
export function EnvelopeFlap({ inside = false }: { inside?: boolean }) {
  return (
    <svg className={`env__flap-face ${inside ? 'is-inside' : 'is-outside'}`} viewBox={VIEWBOX} aria-hidden="true" overflow="visible">
      {inside ? (
        <path d={FLAP} fill="#f6e4c6" stroke={INK} strokeWidth="27" strokeLinejoin="round" />
      ) : (
        <>
          <path d={FLAP} fill="#f22a39" stroke={INK} strokeWidth="27" strokeLinejoin="round" />
          <path d={TRIM} fill="none" stroke="#078f7d" strokeWidth="34" strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}

export function EnvelopeSeal() {
  return (
    <svg className="env__seal" viewBox={VIEWBOX} aria-hidden="true">
      <path d={STAR} fill="#ffc73c" stroke={INK} strokeWidth="25" strokeLinejoin="round" />
      <path d="M750 514 Q777 466 803 470" fill="none" stroke="#fff8c2" strokeWidth="20" strokeLinecap="round" />
    </svg>
  )
}

/** Sobre cerrado y sellado, para el viaje y la llegada. */
export function ClosedEnvelope({ className = '', from = '' }: { className?: string; from?: string }) {
  return (
    <span className={`env env--closed ${className}`} aria-hidden="true">
      <EnvelopeBody from={from} />
      <span className="env__flap"><EnvelopeFlap /></span>
      <EnvelopeSeal />
    </span>
  )
}

/**
 * Sobre abierto, mismas piezas: la solapa levantada (se ve su cara interna) detrás del cuerpo.
 * `flap={false}`: solo el cuerpo, con la boca abierta (la carta entrando se ve por encima).
 * `sheet`: la hoja saliendo por la boca del sobre.
 */
export function OpenEnvelope({ className = '', flap = true, sheet = false }: { className?: string; flap?: boolean; sheet?: boolean }) {
  return (
    <span className={`env env--closed env--open ${className}`} aria-hidden="true">
      {flap && <span className="env__flap is-up"><EnvelopeFlap inside /></span>}
      {/* La hoja sale de adentro del sobre (entre la solapa y el frente). */}
      {sheet && <span className="env__sheet" />}
      <EnvelopeBody />
    </span>
  )
}
