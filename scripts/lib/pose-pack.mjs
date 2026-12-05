// Lee un pack de poses de Work y lo devuelve en un formato único:
//   { personajes: { personaje: [{ accion, tipo, fotogramas: [ruta relativa, …] }] } }
// Admite los dos formatos entregados:
//   · revisión 1 ("diseños base de animación"): personaje → [{ accion: '03-escribiendo', fotogramas: [...] }]
//   · poses tiernas (etapa 2):                  personaje → [{ nombre: 'nene_escribiendo', archivo: 'nene/…png' }]
//     → accion 'escribiendo' (sin el prefijo del personaje, en kebab-case), un solo fotograma.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export async function readPack(root) {
  const raw = JSON.parse(await readFile(join(root, 'manifest.json'), 'utf8'))
  const personajes = {}
  for (const [character, actions] of Object.entries(raw.personajes)) {
    personajes[character] = actions.map(action => action.fotogramas
      ? action
      : {
          accion: action.nombre.replace(new RegExp(`^${character}_`), '').replaceAll('_', '-'),
          tipo: action.tipo,
          fotogramas: [action.archivo],
        })
  }
  return { ...raw, personajes }
}
