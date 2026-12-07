import { useEffect, useState } from 'react'
import { hasVoiceFiles, loadMusicOn, loadMuted, loadVoiceOn, play, setMuted, setMusicOn, setVoiceOn } from '../audio'

/*
 * Controles de sonido de los juegos infantiles (la carta y el mapa usan este mismo componente y el mismo
 * sistema de audio): silenciar todo, música y voz por separado (la voz, solo si hay voces grabadas).
 * Las preferencias se recuerdan en el navegador; no son datos del chico.
 */

/** Ícono de parlante (sonido general). */
function SpeakerIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      {off
        ? <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        : <path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />}
    </svg>
  )
}

export function SoundBar() {
  const [muted, setMutedState] = useState(loadMuted)
  const [music, setMusicState] = useState(loadMusicOn)
  const [voice, setVoiceState] = useState(loadVoiceOn)
  useEffect(() => setMuted(muted), [muted])
  return (
    <div className="sound-bar">
      {hasVoiceFiles && (
        <button
          className="sound-toggle sound-toggle--voice"
          onClick={() => { setVoiceOn(!voice); setVoiceState(!voice); play('tap') }}
          aria-pressed={voice}
          aria-label={voice ? 'Voz activada' : 'Voz apagada'}
          disabled={muted}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2h-7l-5 4v-4H5a2 2 0 01-2-2V7a2 2 0 012-2z" fill="currentColor" />
            {!voice && <path d="M3 3l18 18" stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" />}
            {!voice && <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
          </svg>
        </button>
      )}
      <button
        className="sound-toggle sound-toggle--music"
        onClick={() => { setMusicOn(!music); setMusicState(!music); play('tap') }}
        aria-pressed={music}
        aria-label={music ? 'Música activada' : 'Música apagada'}
        disabled={muted}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 17.5V6l11-2.5V15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="6.5" cy="17.5" r="2.8" fill="currentColor" />
          <circle cx="17.5" cy="15" r="2.8" fill="currentColor" />
          {!music && <path d="M3 3l18 18" stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" />}
          {!music && <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
        </svg>
      </button>
      <button
        className="sound-toggle"
        onClick={() => { setMutedState(m => !m); play('tap') }}
        aria-pressed={!muted}
        aria-label={muted ? 'Activar sonido' : 'Silenciar'}
      >
        <SpeakerIcon off={muted} />
      </button>
    </div>
  )
}
