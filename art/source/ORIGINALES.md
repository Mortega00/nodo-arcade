# Originales de arte (fuera de Git)

Los PNG originales no se versionan. El sitio no los necesita: usa las versiones WebP que están en `src/`, que sí se versionan. Solo hacen falta para volver a exportar arte con `node scripts/prepare-art.mjs`.

| Carpeta | PNG | Qué son | Versión que usa el sitio |
| --- | --- | --- | --- |
| `brand/` | 1 | La N de NODO con gorrito | `src/arcade/brand/nodo-n-navidad.webp` |
| `carta/` (raíz) | 8 | Buzón, carta, pueblo, trineo con renos y cuatro diseños de referencia | `src/games/carta/assets/art/*.webp` |
| `characters/{amargo,nina,nino,reno,santa}/` | 50 | Diez poses por personaje de "Papá Noel está hasta las bolas" | `src/games/hasta-las-bolas/assets/characters/**/*.webp` |
| `characters/_v1/` | 5 | Primera versión de los personajes | Ninguna: el pipeline los ignora |

Para regenerar, copiá los PNG del respaldo local (`_originales-arte/arcade/_versionados-en-git/`) a la misma ruta dentro del proyecto.

Pendiente conocido: `nino/scared` y `nino/windup` no tienen WebP desde la v0.4.0, y en esos momentos el juego muestra otra pose. Los originales están en el respaldo.
