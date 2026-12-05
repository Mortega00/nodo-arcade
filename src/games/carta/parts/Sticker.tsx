import type { StickerKind } from '../letter'

// Stickers dibujados en SVG con el mismo lenguaje del arte: contorno bordó grueso, colores planos, brillo.
const INK = '#4a151d'
const s = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

const art: Record<StickerKind, React.ReactNode> = {
  estrella: (
    <>
      <path d="M50 8l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#ffc73c" {...s} />
      <path d="M40 30l5-10" stroke="#fff6c4" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  campana: (
    <>
      <path d="M50 14c-16 0-24 13-24 30v16l-8 10h64l-8-10V44c0-17-8-30-24-30z" fill="#ffc73c" {...s} />
      <circle cx="50" cy="78" r="8" fill="#f2a516" {...s} />
      <path d="M50 6v8" {...s} />
      <path d="M36 34c2-6 6-10 11-11" stroke="#fff6c4" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M40 10q10 6 20 0l-4 10-6-4-6 4z" fill="#f22a39" {...s} />
    </>
  ),
  arbol: (
    <>
      <path d="M50 8l20 26H60l16 22H64l18 22H18l18-22H24l16-22H30z" fill="#0b927d" {...s} />
      <rect x="43" y="78" width="14" height="14" fill="#9a5a34" {...s} />
      <circle cx="40" cy="46" r="4" fill="#f22a39" />
      <circle cx="60" cy="62" r="4" fill="#ffc73c" />
      <circle cx="54" cy="34" r="3.5" fill="#fff5e3" />
    </>
  ),
  corazon: (
    <>
      <path d="M50 86S12 62 12 36c0-14 10-24 22-24 8 0 13 4 16 10 3-6 8-10 16-10 12 0 22 10 22 24 0 26-38 50-38 50z" fill="#f22a39" {...s} />
      <path d="M26 32c1-6 5-9 10-9" stroke="#ffd0d4" strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  ),
  copo: (
    <g {...s} stroke="#2a6cc4" strokeWidth="6" fill="none">
      <path d="M50 10v80M15 30l70 40M15 70l70-40" />
      <path d="M40 16l10 10 10-10M40 84l10-10 10 10M14 44l14-2-4-14M86 56l-14 2 4 14M14 56l14 2-4 14M86 44l-14-2 4-14" />
    </g>
  ),
  baston: (
    <>
      <path d="M62 92V36c0-12-8-20-18-20s-18 8-18 18" fill="none" stroke={INK} strokeWidth="19" strokeLinecap="round" />
      <path d="M62 92V36c0-12-8-20-18-20s-18 8-18 18" fill="none" stroke="#fff5e3" strokeWidth="10" strokeLinecap="round" />
      <path d="M62 92V36c0-12-8-20-18-20s-18 8-18 18" fill="none" stroke="#f22a39" strokeWidth="10" strokeDasharray="7 8" />
    </>
  ),
  regalo: (
    <>
      <rect x="16" y="40" width="68" height="48" rx="4" fill="#0b927d" {...s} />
      <rect x="12" y="28" width="76" height="16" rx="4" fill="#12a88f" {...s} />
      <path d="M50 28v60" stroke="#ffc73c" strokeWidth="10" />
      <path d="M50 28c-6-14-24-18-24-6 0 6 12 6 24 6zm0 0c6-14 24-18 24-6 0 6-12 6-24 6z" fill="#f22a39" {...s} />
    </>
  ),
  luna: (
    <>
      <path d="M62 10A40 40 0 1 0 90 66 32 32 0 1 1 62 10z" fill="#ffe07a" {...s} />
      <circle cx="44" cy="58" r="4" fill="#f2b93a" />
      <circle cx="36" cy="40" r="3" fill="#f2b93a" />
    </>
  ),
}

export function Sticker({ kind, className }: { kind: StickerKind; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      {art[kind]}
    </svg>
  )
}
