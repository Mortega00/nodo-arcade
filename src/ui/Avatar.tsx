import type { CSSProperties } from 'react'
import { idleImage, characters } from '../characters/registry'
import type { CharacterId } from '../game/types'

/** Recorte de la cara desde la pose idle. Si no hay arte, usa el color del personaje. */
export function Avatar({ id, size = 44 }: { id: CharacterId; size?: number }) {
  const def = characters[id]
  const src = idleImage(id)
  const style = {
    '--size': `${size}px`,
    '--tint': def.tint,
    backgroundImage: src ? `url(${src})` : undefined,
    backgroundSize: `${def.face.zoom * 100}% auto`,
    backgroundPosition: `${def.face.x}% ${def.face.y}%`,
  } as CSSProperties
  return <span className="avatar" style={style} title={def.name} aria-hidden="true" />
}
