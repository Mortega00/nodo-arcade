import type { CSSProperties } from 'react'

const colors = ['#ffc73c', '#fff5e3', '#f22a39', '#2ec4a6', '#ffe07a']

/** Estallido de estrellitas que sale del centro del padre (se monta una vez y se termina solo). */
export function Burst({ count = 14, spread = 120, className = '' }: { count?: number; spread?: number; className?: string }) {
  return (
    <span className={`burst ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (i % 2) * 0.2
        const dist = spread * (0.6 + ((i * 37) % 10) / 25)
        return (
          <i
            key={i}
            style={{
              '--x': `${Math.cos(angle) * dist}px`,
              '--y': `${Math.sin(angle) * dist}px`,
              '--c': colors[i % colors.length],
              '--d': `${(i % 4) * 40}ms`,
              '--r': `${(i * 47) % 180}deg`,
            } as CSSProperties}
          />
        )
      })}
    </span>
  )
}
