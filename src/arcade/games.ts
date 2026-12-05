// Catálogo de NODO Arcade. Cada juego vive en su carpeta (src/games/{id}) y en su ruta ({path}).
// El lobby (src/hub) solo lee este archivo: no importa código ni assets de ningún juego.

export type GameStatus = 'jugable' | 'proximamente'

export type GameEntry = {
  id: string
  title: string
  path: string
  status: GameStatus
  /** A quién está dirigido; el lobby lo muestra como etiqueta. */
  audience: 'familias' | 'adolescentes y adultos'
  pitch: string
  /** Colores de la tarjeta del lobby: fondo y acento. */
  colors: [string, string]
}

export const games: GameEntry[] = [
  {
    id: 'carta',
    title: 'Tu carta a Papá Noel',
    path: '/carta/',
    status: 'jugable',
    audience: 'familias',
    pitch: 'Escribí tu carta, cerrala en un sobre mágico y acompañala volando hasta el Polo Norte.',
    colors: ['#1d3f8f', '#ffc73c'],
  },
  {
    id: 'hasta-las-bolas',
    title: 'Papá Noel está hasta las bolas',
    path: '/hasta-las-bolas/',
    status: 'jugable',
    audience: 'adolescentes y adultos',
    pitch: '24 de diciembre, 38 grados y Papá Noel atascado en la chimenea de la parrilla. Seis maneras de sacarlo.',
    colors: ['#36b6ec', '#f22a39'],
  },
  {
    id: 'cuanto-falta',
    title: '¿Cuánto falta para Navidad?',
    path: '/cuanto-falta/',
    status: 'proximamente',
    audience: 'familias',
    pitch: 'Una cuenta regresiva de verdad, con el elenco haciendo de las suyas mientras esperamos.',
    colors: ['#0b927d', '#fff5e3'],
  },
  {
    id: 'donde-anda',
    title: '¿Dónde anda Papá Noel?',
    path: '/donde-anda/',
    status: 'proximamente',
    audience: 'familias',
    pitch: 'Un recorrido animado por un mapa inventado, lleno de paradas y sorpresas.',
    colors: ['#5b3fa8', '#9fe3ff'],
  },
  {
    id: 'reyes',
    title: 'Reyes Magos Express',
    path: '/reyes/',
    status: 'proximamente',
    audience: 'familias',
    pitch: 'Tres reyes, tres camellos y una noche para llegar a tiempo.',
    colors: ['#a8462b', '#ffd98a'],
  },
]
