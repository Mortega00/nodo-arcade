import nodoN from './nodo-n-navidad.webp'

/**
 * Firma de autoría NODO, discreta. Cada juego decide la frase ("una carta mágica de", "un quilombo de"…)
 * y el estilo (className). El logo es la N con gorrito: reemplazar el .webp con el mismo nombre para cambiarlo.
 */
export function NodoMark({ lead, className = '' }: { lead: string; className?: string }) {
  return (
    <p className={`nodo-mark ${className}`}>
      <span>{lead}</span>
      <img src={nodoN} alt="" width={30} height={26} />
      <b>NODO</b>
    </p>
  )
}
