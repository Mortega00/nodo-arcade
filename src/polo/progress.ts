/*
 * Progreso compartido de los juegos infantiles: SOLO una marca anónima de "ya mandaste una carta mágica".
 *
 *   · Se guarda en el navegador de este dispositivo (localStorage). No viaja a ningún lado, no hay cuentas
 *     ni sincronización: en otro dispositivo o navegador, el mapa se abre mandando otra carta.
 *   · Nunca se guardan nombres, cartas, deseos, stickers ni nada que escriba el chico: solo "1".
 *   · Si el navegador no deja guardar (navegación privada), el mapa se abre igual en esta visita.
 */
const KEY = 'nodo-arcade:carta-enviada'
let memory = false

/** La carta mágica llegó (con o sin nombre, con texto o con el saludo mágico): se abre "¿Dónde anda Papá Noel?". */
export function markLetterSent(): void {
  memory = true
  try { localStorage.setItem(KEY, '1') } catch { /* navegación privada: queda en memoria */ }
}

export function hasSentLetter(): boolean {
  if (memory) return true
  try { return localStorage.getItem(KEY) === '1' } catch { return false }
}

/** Para las familias (y para QA): volver a cerrar el mapa en este dispositivo. */
export function forgetLetterSent(): void {
  memory = false
  try { localStorage.removeItem(KEY) } catch { /* nada que borrar */ }
}
