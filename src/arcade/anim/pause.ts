import { createContext } from 'react'

/**
 * Pausa de las animaciones cuadro a cuadro (por ejemplo, el botón "Pausa" de una escena): con `true`, cada
 * clip de `Sprite` se queda en el cuadro que está. Por defecto no pausa nada: los juegos que no lo usan no cambian.
 */
export const SpritePaused = createContext(false)
