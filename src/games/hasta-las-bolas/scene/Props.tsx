import type { PropId } from '../game/types'

const INK = '#3a1519'

function Fan({ turbo }: { turbo: boolean }) {
  return (
    <div className={`prop prop--fan ${turbo ? 'is-turbo' : ''}`}>
      <svg viewBox="0 0 100 110" aria-hidden="true">
        <path d="M30 104 H70 M50 80 V104" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <circle cx="50" cy="44" r="40" fill="#f2e3c6" stroke={INK} strokeWidth="5" />
        <g className="fan__blades">
          {[0, 120, 240].map(r => (
            <path key={r} transform={`rotate(${r} 50 44)`} d="M50 44 C40 26 44 10 54 8 C64 12 60 30 50 44 Z" fill="#7aa7c7" stroke={INK} strokeWidth="3" />
          ))}
        </g>
        <circle cx="50" cy="44" r="7" fill="#e8343a" stroke={INK} strokeWidth="3" />
        <circle cx="50" cy="44" r="40" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="3 6" opacity=".6" />
      </svg>
      {turbo && <b>TURBO</b>}
    </div>
  )
}

function Rope() {
  // De Papá Noel a la punta de soga que Ramón lleva en los dientes (pose pull); coordenadas del mundo.
  return (
    <svg className="prop prop--rope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M53 44 L70 89" stroke={INK} strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
      <path d="M53 44 L70 89" stroke="#d9a65e" strokeWidth="3.4" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function Props({ list }: { list: PropId[] }) {
  const has = (id: PropId) => list.includes(id)
  return (
    <>
      {has('pool-splash') && <div className="prop prop--splash" aria-hidden="true">{Array.from({ length: 10 }).map((_, i) => <i key={i} />)}</div>}
      {/* Columna de agua del chapuzón: tapa el cuerpo en el impacto (Papá Noel queda abajo del agua). */}
      {has('pool-geyser') && <div className="prop prop--geyser" aria-hidden="true"><i /><i /><i /></div>}
      {/* Agua por delante de Papá Noel: la línea de flotación y las ondas alrededor del cuerpo. */}
      {has('pool-water') && (
        <svg className="prop prop--pool-water" viewBox="0 0 300 120" aria-hidden="true">
          <path d="M6 50 H294 L289 42 H11 Z" fill="#6fd3f2" opacity=".55" />
          <g className="pool-water__rings" fill="none" strokeLinecap="round">
            <ellipse cx="140" cy="46" rx="46" ry="6" stroke="#f2fdff" strokeWidth="4" />
            <ellipse cx="140" cy="47" rx="66" ry="8" stroke="#d4f6ff" strokeWidth="3" opacity=".7" />
          </g>
        </svg>
      )}
      {has('pool-float') && (
        <div className="prop prop--float" aria-hidden="true">
          <svg viewBox="0 0 100 50"><ellipse cx="50" cy="25" rx="44" ry="18" fill="#ff6fa0" stroke={INK} strokeWidth="5" /><ellipse cx="50" cy="22" rx="20" ry="7" fill="#6fd3f2" stroke={INK} strokeWidth="4" /><path d="M14 20 L24 30 M76 30 L86 20" stroke="#fff" strokeWidth="6" /></svg>
          <span className="float__glass" />
        </div>
      )}
      {has('oil') && (
        <div className="prop prop--oil" aria-hidden="true">
          <svg viewBox="0 0 60 70"><g transform="rotate(118 30 30)"><rect x="12" y="10" width="36" height="46" rx="8" fill="#ffd34d" stroke={INK} strokeWidth="4" /><rect x="22" y="2" width="16" height="10" rx="2" fill="#e8343a" stroke={INK} strokeWidth="4" /><rect x="18" y="26" width="24" height="14" rx="3" fill="#fff4e0" stroke={INK} strokeWidth="2.5" /></g></svg>
          <span className="oil__stream" />
          <i /><i /><i />
        </div>
      )}
      {has('grill-fire') && <div className="prop prop--fire" aria-hidden="true"><i /><i /><i /><i /><i /></div>}
      {has('smoke-burst') && <div className="prop prop--smoke-burst" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>}
      {has('rope') && <Rope />}
      {has('contract') && <div className="prop prop--contract" aria-hidden="true"><b>CONVENIO</b><span>Doble aguinaldo<br />Aire en el trineo<br />Franco el 25</span><em>APROBADO</em></div>}
      {has('banner') && <div className="prop prop--banner" aria-hidden="true"><span>ACUERDO PARITARIO · DOBLE AGUINALDO · FRANCO EL 25</span></div>}
      {has('fan') && <Fan turbo={has('fan-turbo')} />}
      {has('wind') && <div className="prop prop--wind" aria-hidden="true"><i /><i /><i /><i /><i /></div>}
      {has('speaker') && (
        <div className="prop prop--speaker" aria-hidden="true">
          <svg viewBox="0 0 60 90"><rect x="4" y="4" width="52" height="82" rx="8" fill="#2c2a33" stroke={INK} strokeWidth="4" /><circle cx="30" cy="28" r="12" fill="#45424d" stroke="#ff4fd8" strokeWidth="3" /><circle className="speaker__woofer" cx="30" cy="62" r="18" fill="#45424d" stroke="#4fe3ff" strokeWidth="3" /><circle cx="30" cy="62" r="6" fill="#1b1a20" /></svg>
        </div>
      )}
      {has('disco') && (
        <div className="prop prop--disco" aria-hidden="true">
          <span className="disco__ball" />
          <i /><i /><i /><i />
        </div>
      )}
      {has('sparks') && <div className="prop prop--sparks" aria-hidden="true">{Array.from({ length: 14 }).map((_, i) => <i key={i} />)}</div>}
      {has('chimney-cut') && <div className="prop prop--debris" aria-hidden="true"><i /><i /><i /><i /></div>}
      {has('confetti') && <div className="prop prop--confetti" aria-hidden="true">{Array.from({ length: 22 }).map((_, i) => <i key={i} />)}</div>}
    </>
  )
}
