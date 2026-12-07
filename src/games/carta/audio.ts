/*
 * Audio de "Tu carta a Papá Noel": tres canales lógicos que terminan en un volumen general.
 *
 *   1 · VOZ      narración y voz de Papá Noel (archivos opcionales en assets/voz/<id>.mp3; ver narration.ts).
 *   2 · EFECTOS  sonidos cortos sintetizados con Web Audio (sin archivos, cero descargas): `play('tap')`.
 *   3 · MÚSICA   música de fondo: si hay un archivo autorizado en assets/musica/fondo.(mp3|ogg|m4a) se usa ese;
 *                si no, una cajita de música sintetizada que toca "Jingle Bells" (James Lord Pierpont, 1857,
 *                dominio público). Es una interpretación original hecha acá: no hay grabaciones de terceros.
 *
 * Reglas:
 *   - Nada suena antes de que la persona toque algo: el AudioContext se crea en el primer gesto (unlockAudio).
 *   - Una sola voz a la vez: cada voz nueva corta la anterior; al cambiar de escena se corta (stopVoice).
 *   - Mientras habla una voz, la música baja sola (ducking) para que se entienda.
 *   - El botón general (silenciar) apaga todo; "Música" y "Voz" se prenden y apagan por separado.
 *   - Las preferencias de sonido se recuerdan en el navegador (no son datos del chico).
 */

export type Sound = 'tap' | 'pick' | 'sticker' | 'fold' | 'seal' | 'sparkle' | 'whoosh' | 'magic' | 'bells' | 'arrive' | 'chime'

/** Intensidad de la música según el momento: suave mientras se escribe, más emoción en la magia. */
export type Mood = 'calm' | 'soft' | 'magic'

const MOOD_LEVEL: Record<Mood, number> = { soft: 0.5, calm: 0.85, magic: 1.15 }
const DUCK = 0.3

const musicFiles = import.meta.glob('./assets/musica/fondo.{mp3,ogg,m4a}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const voiceFiles = import.meta.glob('./assets/voz/*.{mp3,ogg,m4a}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const MUSIC_SRC = Object.values(musicFiles)[0] ?? null

/** URL del archivo de voz de una línea del guion, si ya fue grabado (assets/voz/<id>.mp3). */
export function voiceFile(id: string): string | null {
  for (const ext of ['mp3', 'ogg', 'm4a']) {
    const url = voiceFiles[`./assets/voz/${id}.${ext}`]
    if (url) return url
  }
  return null
}
/** ¿Hay alguna voz grabada? Si no hay, el botón "Voz" no se muestra (no tendría efecto). */
export const hasVoiceFiles = Object.keys(voiceFiles).length > 0

// ---------------------------------------------------------------- preferencias

const KEY = 'nodo-carta-sonido'
const KEY_MUSIC = 'nodo-carta-musica'
const KEY_VOICE = 'nodo-carta-voz'
const read = (key: string, fallback: boolean) => {
  try { const v = localStorage.getItem(key); return v === null ? fallback : v === 'on' } catch { return fallback }
}
const write = (key: string, on: boolean) => {
  try { localStorage.setItem(key, on ? 'on' : 'off') } catch { /* navegación privada */ }
}

let muted = false
let musicOn = read(KEY_MUSIC, true)
let voiceOn = read(KEY_VOICE, true)
let mood: Mood = 'calm'
let speaking = false

export function loadMuted(): boolean { return !read(KEY, true) }
export function loadMusicOn(): boolean { return musicOn }
export function loadVoiceOn(): boolean { return voiceOn }

export function setMuted(value: boolean) {
  muted = value
  write(KEY, !value)
  applyLevels()
  if (!value) maybeStartMusic()
}
export function setMusicOn(value: boolean) {
  musicOn = value
  write(KEY_MUSIC, value)
  if (value) maybeStartMusic()
  else stopMusic()
}
export function setVoiceOn(value: boolean) {
  voiceOn = value
  write(KEY_VOICE, value)
  if (!value) stopVoice()
}
export function setMood(next: Mood) {
  mood = next
  applyLevels()
}

// ---------------------------------------------------------------- grafo de audio

let ctx: AudioContext | null = null
let master: GainNode | null = null
let sfxBus: GainNode | null = null
let musicBus: GainNode | null = null
let voiceBus: GainNode | null = null
let unlocked = false

function ac() {
  if (!unlocked) return null
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
    master = ctx.createGain()
    master.connect(ctx.destination)
    sfxBus = ctx.createGain()
    musicBus = ctx.createGain()
    voiceBus = ctx.createGain()
    for (const bus of [sfxBus, musicBus, voiceBus]) bus.connect(master)
    musicBus.gain.value = 0
    applyLevels()
    // Pestaña oculta: todo en pausa (la cajita de música no se atropella al volver).
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return
      if (document.hidden) void ctx.suspend()
      else void ctx.resume()
    })
  }
  if (ctx.state === 'suspended' && !document.hidden) void ctx.resume()
  return ctx
}

/** Llamar desde un gesto de la persona (toque, clic, tecla). Recién ahí puede sonar algo. */
export function unlockAudio() {
  if (unlocked) return
  unlocked = true
  ac()
  maybeStartMusic()
}

function applyLevels() {
  if (!ctx || !master || !musicBus) return
  const t = ctx.currentTime
  master.gain.setTargetAtTime(muted ? 0 : 1, t, 0.05)
  const music = musicOn ? MOOD_LEVEL[mood] * (speaking ? DUCK : 1) : 0
  musicBus.gain.setTargetAtTime(music, t, speaking ? 0.12 : 0.6)
}

// ---------------------------------------------------------------- efectos (sintetizados)

function bell(a: AudioContext, out: AudioNode, freq: number, at: number, dur = 0.5, peak = 0.12, type: OscillatorType = 'sine', partial = 0.25) {
  const t = a.currentTime + at
  const gain = a.createGain()
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(peak, t + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  gain.connect(out)
  for (const [mult, level] of [[1, 1], [2.76, partial]] as const) {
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

function swish(a: AudioContext, out: AudioNode, at: number, dur: number, from: number, to: number, peak = 0.08) {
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
  src.connect(filter).connect(gain).connect(out)
  src.start(t)
}

// Escala pentatónica en Do: todo suena "bonito" junto, se toque lo que se toque.
const P = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98]

export function play(sound: Sound) {
  if (muted) return
  const a = ac()
  if (!a || !sfxBus) return
  const o = sfxBus
  switch (sound) {
    case 'tap': bell(a, o, P[4], 0, 0.18, 0.06); break
    case 'pick': [0, 2, 4].forEach((n, i) => bell(a, o, P[n], i * 0.07, 0.4, 0.08)); break
    case 'sticker': bell(a, o, P[5 + Math.floor(Math.random() * 3)], 0, 0.3, 0.08); swish(a, o, 0, 0.08, 3000, 6000, 0.03); break
    case 'fold': swish(a, o, 0, 0.32, 900, 2600, 0.07); break
    case 'seal': bell(a, o, P[2], 0, 0.5, 0.1, 'triangle'); bell(a, o, P[5], 0.08, 0.7, 0.08); break
    case 'sparkle': [5, 6, 7, 8, 7, 8].forEach((n, i) => bell(a, o, P[n], i * 0.06, 0.45, 0.05)); break
    case 'whoosh': swish(a, o, 0, 0.9, 300, 3200, 0.09); [3, 5, 7].forEach((n, i) => bell(a, o, P[n], 0.2 + i * 0.12, 0.6, 0.04)); break
    case 'magic': [0, 1, 2, 3, 4, 5, 6, 7, 8].forEach((n, i) => bell(a, o, P[n], i * 0.05, 0.6, 0.045)); break
    case 'bells': for (let i = 0; i < 6; i++) bell(a, o, 2400 + (i % 2) * 300, i * 0.11, 0.16, 0.03, 'square'); break
    case 'arrive': [0, 2, 4, 5].forEach((n, i) => bell(a, o, P[n] / 2, i * 0.14, 1.1, 0.09, 'triangle')); break
    // Campanita del buzón: dos golpes de campana con su brillo (parciales inarmónicos), "tilín, tilín".
    case 'chime': [0, 0.34].forEach(at => { bell(a, o, 1567.98, at, 1.4, 0.09, 'sine', 0.5); bell(a, o, 2093, at + 0.12, 1.2, 0.05, 'sine', 0.4) }); break
  }
}

// ---------------------------------------------------------------- música

/*
 * Cajita de música: estribillo de "Jingle Bells" (dominio público), lento (92 pulsos por minuto),
 * melodía de cajita (seno con un parcial de campana y caída corta) y un colchón grave muy suave.
 * Se programa con anticipación sobre el reloj del AudioContext (sin saltos aunque la página trabaje).
 */
const N: Record<string, number> = {
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  C3: 130.81, F3: 174.61, G3: 196.0, A3: 220.0, E3: 164.81,
}
type Note = [string, number]
const A_PHRASE: Note[] = [
  ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
]
const MELODY: Note[] = [
  ...A_PHRASE, ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2],
  ...A_PHRASE, ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4],
  ['', 8], // respiro de dos compases antes de volver a empezar
]
/** Un acorde grave por compás (4 pulsos). */
const BASS = ['C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'G3', 'C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'C3', 'E3', 'A3']
const BEAT = 60 / 92

let musicTimer = 0
let musicEl: HTMLAudioElement | null = null
let musicNode: MediaElementAudioSourceNode | null = null

function maybeStartMusic() {
  if (!unlocked || !musicOn || muted) return
  const a = ac()
  if (!a || !musicBus) return
  applyLevels()
  if (MUSIC_SRC) {
    if (!musicEl) {
      musicEl = new Audio(MUSIC_SRC)
      musicEl.loop = true
      musicNode = a.createMediaElementSource(musicEl)
      musicNode.connect(musicBus)
    }
    void musicEl.play().catch(() => {})
    return
  }
  if (musicTimer) return
  let index = 0
  let bar = 0
  let barBeat = 0
  let next = a.currentTime + 0.4
  const schedule = () => {
    if (!ctx || !musicBus) return
    while (next < ctx.currentTime + 1.2) {
      const [note, beats] = MELODY[index]
      if (note) bell(ctx, musicBus, N[note], next - ctx.currentTime, Math.min(1.6, beats * BEAT + 0.6), 0.05, 'sine', 0.18)
      if (barBeat === 0) {
        const root = N[BASS[bar % BASS.length]]
        bell(ctx, musicBus, root, next - ctx.currentTime, BEAT * 3.6, 0.035, 'triangle', 0)
        bell(ctx, musicBus, root * 1.5, next - ctx.currentTime + 0.02, BEAT * 3.2, 0.018, 'sine', 0)
      }
      next += beats * BEAT
      barBeat += beats
      while (barBeat >= 4) { barBeat -= 4; bar++ }
      index = (index + 1) % MELODY.length
      if (index === 0) { bar = 0; barBeat = 0 }
    }
  }
  schedule()
  musicTimer = window.setInterval(schedule, 250)
}

function stopMusic() {
  if (musicTimer) { window.clearInterval(musicTimer); musicTimer = 0 }
  musicEl?.pause()
  applyLevels()
}

// ---------------------------------------------------------------- voz

let voiceEl: HTMLAudioElement | null = null

/**
 * Reproduce la voz grabada de una línea del guion, si existe. Corta cualquier voz anterior (nunca dos a la vez)
 * y baja la música mientras dura. Los subtítulos los muestra cada escena aunque no haya voz ni sonido.
 */
export function speak(id: string) {
  stopVoice()
  const url = voiceFile(id)
  if (!url || !voiceOn || muted) return
  const a = ac()
  if (!a || !voiceBus) return
  const el = new Audio(url)
  a.createMediaElementSource(el).connect(voiceBus)
  voiceEl = el
  const done = () => { if (voiceEl === el) { voiceEl = null; speaking = false; applyLevels() } }
  el.addEventListener('ended', done)
  el.addEventListener('error', done)
  speaking = true
  applyLevels()
  void el.play().catch(done)
}

export function stopVoice() {
  if (voiceEl) { voiceEl.pause(); voiceEl = null }
  if (speaking) { speaking = false; applyLevels() }
}

// ---------------------------------------------------------------- QA

/** Foto del estado del audio para las pruebas automáticas (solo en desarrollo). */
if (import.meta.env.DEV) {
  ;(window as unknown as { __cartaAudio: () => object }).__cartaAudio = () => ({
    unlocked,
    context: ctx?.state ?? 'none',
    muted,
    musicOn,
    voiceOn,
    mood,
    musicPlaying: Boolean(musicTimer) || Boolean(musicEl && !musicEl.paused),
    musicLevel: musicBus ? +musicBus.gain.value.toFixed(3) : 0,
    speaking,
  })
}
