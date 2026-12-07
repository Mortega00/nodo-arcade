import type { Line, Speaker } from '../narration'

const WHO: Partial<Record<Speaker, string>> = { 'papa-noel': 'Papá Noel', duende: 'Duende' }

/**
 * Subtítulo de la narración: grande, con buen contraste y abajo al centro (nunca sobre la carta ni las
 * manos). Se muestra siempre, haya sonido o no. Cambia con un fundido corto cuando cambia la línea.
 * Si habla un personaje (no la narradora), lleva su nombre en una etiqueta.
 */
export function Caption({ line, className = '' }: { line: Line | null; className?: string }) {
  if (!line) return null
  const who = WHO[line.speaker]
  return (
    <p key={line.id} className={`caption caption--${line.speaker} ${className}`} aria-live="polite">
      {who && <span className="caption__who">{who}: </span>}
      {line.text}
    </p>
  )
}
