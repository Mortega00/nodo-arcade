import nodoN from '../../../arcade/brand/nodo-n-navidad.webp'

// Firma de autoría: discreta, al pie. Para cambiar el logo, reemplazar el archivo
// src/arcade/brand/nodo-n-navidad.webp (PNG/WebP con fondo transparente).
// Si NODO quiere link, envolver en <a href="…"> acá.
export function Signature() {
  return (
    <p className="signature">
      <span>un quilombo de</span>
      <img src={nodoN} alt="" width={34} height={29} />
      <b>NODO</b>
    </p>
  )
}
