import type { SoundId } from './types'

// Efectos sintetizados con Web Audio: cero archivos, cero latencia de red.
// Cuando haya audio grabado, se reemplaza `play` por un sampler con el mismo SoundId.

let ctx: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null

function audio() {
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function noise(ac: AudioContext) {
  if (!noiseBuffer) {
    noiseBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const source = ac.createBufferSource()
  source.buffer = noiseBuffer
  source.loop = true
  return source
}

type Env = { at?: number; attack?: number; dur: number; peak?: number }

function envelope(ac: AudioContext, { at = 0, attack = 0.005, dur, peak = 0.3 }: Env) {
  const gain = ac.createGain()
  const t = ac.currentTime + at
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(peak, t + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  gain.connect(ac.destination)
  return { gain, t }
}

function tone(ac: AudioContext, type: OscillatorType, from: number, to: number, env: Env) {
  const { gain, t } = envelope(ac, env)
  const osc = ac.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + env.dur)
  osc.connect(gain)
  osc.start(t)
  osc.stop(t + env.dur + 0.05)
}

function hiss(ac: AudioContext, filter: BiquadFilterType, from: number, to: number, env: Env, q = 1) {
  const { gain, t } = envelope(ac, env)
  const src = noise(ac)
  const biquad = ac.createBiquadFilter()
  biquad.type = filter
  biquad.Q.value = q
  biquad.frequency.setValueAtTime(from, t)
  biquad.frequency.exponentialRampToValueAtTime(to, t + env.dur)
  src.connect(biquad).connect(gain)
  src.start(t)
  src.stop(t + env.dur + 0.05)
}

const kick = (ac: AudioContext, at: number, peak = 0.55) => tone(ac, 'sine', 140, 38, { at, dur: 0.22, peak })
const snare = (ac: AudioContext, at: number) => hiss(ac, 'highpass', 1800, 1200, { at, dur: 0.12, peak: 0.18 })

const sounds: Record<SoundId, (ac: AudioContext) => void> = {
  tap: ac => tone(ac, 'square', 660, 520, { dur: 0.05, peak: 0.06 }),
  click: ac => { tone(ac, 'square', 1200, 900, { dur: 0.03, peak: 0.08 }); tone(ac, 'square', 700, 600, { at: 0.06, dur: 0.03, peak: 0.06 }) },
  whoosh: ac => hiss(ac, 'bandpass', 300, 2600, { dur: 0.6, attack: 0.15, peak: 0.3 }, 2),
  boing: ac => { tone(ac, 'sine', 180, 520, { dur: 0.18, peak: 0.25 }); tone(ac, 'sine', 520, 260, { at: 0.16, dur: 0.25, peak: 0.18 }) },
  splash: ac => { hiss(ac, 'lowpass', 4000, 300, { dur: 0.9, peak: 0.45 }); kick(ac, 0, 0.3) },
  kick: ac => { kick(ac, 0, 0.8); hiss(ac, 'lowpass', 2500, 400, { dur: 0.15, peak: 0.3 }) },
  pop: ac => tone(ac, 'sine', 300, 1100, { dur: 0.12, peak: 0.35 }),
  crash: ac => { kick(ac, 0, 0.7); hiss(ac, 'lowpass', 6000, 200, { dur: 0.8, peak: 0.4 }) },
  grind: ac => {
    tone(ac, 'sawtooth', 820, 980, { dur: 1.6, attack: 0.05, peak: 0.09 })
    hiss(ac, 'highpass', 3000, 5000, { dur: 1.6, attack: 0.05, peak: 0.16 })
  },
  glug: ac => [0, 0.22, 0.44].forEach(at => tone(ac, 'sine', 220, 520, { at, dur: 0.14, peak: 0.25 })),
  sizzle: ac => hiss(ac, 'highpass', 5000, 7000, { dur: 1.3, attack: 0.04, peak: 0.22 }),
  dembow: ac => {
    // Patrón de dembow simplificado a ~95 bpm durante dos compases.
    const step = 60 / 95 / 4
    for (let bar = 0; bar < 2; bar++) {
      const o = bar * step * 16
      ;[0, 4, 8, 12].forEach(s => kick(ac, o + s * step))
      ;[3, 6, 11, 14].forEach(s => snare(ac, o + s * step))
    }
  },
  cheer: ac => { hiss(ac, 'bandpass', 900, 1600, { dur: 1.2, attack: 0.2, peak: 0.25 }, 0.7); [0, 0.1, 0.2].forEach((at, i) => tone(ac, 'triangle', 523 * (1 + i * 0.25), 784, { at, dur: 0.3, peak: 0.12 })) },
  stamp: ac => { kick(ac, 0, 0.6); tone(ac, 'square', 200, 120, { dur: 0.08, peak: 0.12 }) },
  fanfare: ac => [523, 659, 784, 1046].forEach((f, i) => tone(ac, 'triangle', f, f, { at: i * 0.11, dur: i === 3 ? 0.5 : 0.14, peak: 0.16 })),
  snort: ac => { hiss(ac, 'lowpass', 900, 300, { dur: 0.25, peak: 0.4 }); hiss(ac, 'lowpass', 900, 300, { at: 0.3, dur: 0.35, peak: 0.45 }) },
  launch: ac => { tone(ac, 'sawtooth', 120, 1400, { dur: 1, attack: 0.1, peak: 0.12 }); hiss(ac, 'bandpass', 400, 4000, { dur: 1, peak: 0.25 }, 1.5) },
  wind: ac => hiss(ac, 'bandpass', 500, 900, { dur: 1.5, attack: 0.3, peak: 0.35 }, 0.8),
  strain: ac => tone(ac, 'sawtooth', 90, 70, { dur: 1.2, attack: 0.2, peak: 0.1 }),
  charge: ac => [0, 0.35, 0.7].forEach((at, i) => tone(ac, 'square', 440 + i * 220, 440 + i * 220, { at, dur: 0.12, peak: 0.08 })),
  slide: ac => tone(ac, 'sine', 1400, 160, { dur: 0.7, peak: 0.25 }),
}

let muted = false
export function setMuted(value: boolean) { muted = value }

export function play(id: SoundId | undefined) {
  if (!id || muted) return
  const ac = audio()
  if (!ac) return
  try { sounds[id](ac) } catch { /* el audio nunca debe romper el juego */ }
}

export function buzz(ms = 35) {
  // Solo después de una interacción real: si no, el navegador lo bloquea y ensucia la consola.
  if (muted || !navigator.userActivation?.hasBeenActive) return
  navigator.vibrate?.(ms)
}
