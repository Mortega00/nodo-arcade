// Sonidos sintetizados con Web Audio: suaves, cortos y sin archivos (cero descargas).
// Si más adelante hay audio grabado, se reemplaza `play` por un sampler con los mismos nombres.

export type Sound = 'tap' | 'pick' | 'sticker' | 'fold' | 'seal' | 'sparkle' | 'whoosh' | 'magic' | 'bells' | 'arrive'

let ctx: AudioContext | null = null
let muted = false

const KEY = 'nodo-carta-sonido'
export function loadMuted(): boolean {
  try { return localStorage.getItem(KEY) === 'off' } catch { return false }
}
export function setMuted(value: boolean) {
  muted = value
  try { localStorage.setItem(KEY, value ? 'off' : 'on') } catch { /* navegación privada */ }
}

function ac() {
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function bell(a: AudioContext, freq: number, at: number, dur = 0.5, peak = 0.12, type: OscillatorType = 'sine') {
  const t = a.currentTime + at
  const gain = a.createGain()
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(peak, t + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  gain.connect(a.destination)
  for (const [mult, level] of [[1, 1], [2.76, 0.25]] as const) {
    const osc = a.createOscillator()
    const g = a.createGain()
    g.gain.value = level
    osc.type = type
    osc.frequency.value = freq * mult
    osc.connect(g).connect(gain)
    osc.start(t)
    osc.stop(t + dur + 0.05)
  }
}

function swish(a: AudioContext, at: number, dur: number, from: number, to: number, peak = 0.08) {
  const t = a.currentTime + at
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = a.createBufferSource()
  src.buffer = buffer
  const filter = a.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.4
  filter.frequency.setValueAtTime(from, t)
  filter.frequency.exponentialRampToValueAtTime(to, t + dur)
  const gain = a.createGain()
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(peak, t + dur * 0.4)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(filter).connect(gain).connect(a.destination)
  src.start(t)
}

// Escala pentatónica en Do: todo suena "bonito" junto, se toque lo que se toque.
const P = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98]

export function play(sound: Sound) {
  if (muted) return
  const a = ac()
  if (!a) return
  switch (sound) {
    case 'tap': bell(a, P[4], 0, 0.18, 0.06); break
    case 'pick': [0, 2, 4].forEach((n, i) => bell(a, P[n], i * 0.07, 0.4, 0.08)); break
    case 'sticker': bell(a, P[5 + Math.floor(Math.random() * 3)], 0, 0.3, 0.08); swish(a, 0, 0.08, 3000, 6000, 0.03); break
    case 'fold': swish(a, 0, 0.32, 900, 2600, 0.07); break
    case 'seal': bell(a, P[2], 0, 0.5, 0.1, 'triangle'); bell(a, P[5], 0.08, 0.7, 0.08); break
    case 'sparkle': [5, 6, 7, 8, 7, 8].forEach((n, i) => bell(a, P[n], i * 0.06, 0.45, 0.05)); break
    case 'whoosh': swish(a, 0, 0.9, 300, 3200, 0.09); [3, 5, 7].forEach((n, i) => bell(a, P[n], 0.2 + i * 0.12, 0.6, 0.04)); break
    case 'magic': [0, 1, 2, 3, 4, 5, 6, 7, 8].forEach((n, i) => bell(a, P[n], i * 0.05, 0.6, 0.045)); break
    case 'bells': for (let i = 0; i < 6; i++) bell(a, 2400 + (i % 2) * 300, i * 0.11, 0.16, 0.03, 'square'); break
    case 'arrive': [0, 2, 4, 5].forEach((n, i) => bell(a, P[n] / 2, i * 0.14, 1.1, 0.09, 'triangle')); break
  }
}
