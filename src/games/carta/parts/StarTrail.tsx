import { useEffect, useRef } from 'react'

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; hue: number; spin: number }

/**
 * Estela de estrellitas que sigue al elemento que coincida con `selector` (la carta voladora de la toma activa).
 * Un solo canvas, partículas con tope, resolución limitada a 2x: barato incluso en celulares modestos.
 */
export function StarTrail({ selector, active = true }: { selector: string; active?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !active) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const resize = () => {
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
    }
    resize()
    window.addEventListener('resize', resize)
    const particles: Particle[] = []
    let last = performance.now()
    let prev: { x: number; y: number } | null = null
    let raf = 0

    const star = (p: Particle) => {
      const a = Math.max(0, p.life / p.max)
      const r = p.size * (0.4 + a * 0.6)
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.spin * (1 - a) * 3)
      ctx.globalAlpha = a
      ctx.fillStyle = `hsl(${p.hue} 100% ${70 + a * 20}%)`
      ctx.beginPath()
      for (let i = 0; i < 8; i++) {
        const rr = i % 2 ? r * 0.38 : r
        const ang = (i * Math.PI) / 4
        ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr)
      }
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    const tick = (now: number) => {
      const dt = Math.min(50, now - last) / 1000
      last = now
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const target = document.querySelector(selector)
      if (target) {
        const box = target.getBoundingClientRect()
        const visible = box.width > 2 && Number(getComputedStyle(target).opacity) > 0.2
        const pos = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
        if (visible && prev && particles.length < 160) {
          const speed = Math.hypot(pos.x - prev.x, pos.y - prev.y)
          const n = Math.min(4, 1 + Math.floor(speed / 6))
          for (let i = 0; i < n; i++) {
            const t = i / n
            particles.push({
              x: prev.x + (pos.x - prev.x) * t + (Math.random() - 0.5) * box.width * 0.3,
              y: prev.y + (pos.y - prev.y) * t + (Math.random() - 0.5) * box.height * 0.3,
              vx: (Math.random() - 0.5) * 24,
              vy: (Math.random() - 0.2) * 24,
              life: 0.9, max: 0.9,
              size: 2.5 + Math.random() * Math.max(3, box.width * 0.09),
              hue: 40 + Math.random() * 20,
              spin: Math.random() - 0.5,
            })
          }
        }
        prev = visible ? pos : null
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.life -= dt
        if (p.life <= 0) { particles.splice(i, 1); continue }
        p.x += p.vx * dt
        p.y += p.vy * dt
        star(p)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [selector, active])
  return <canvas ref={canvasRef} className="star-trail" aria-hidden="true" />
}
