# NODO Arcade

Colección de minijuegos web navideños y argentinos, pensados primero para celular. Cada juego tiene su propia ruta, su bundle y sus assets: abrir uno no descarga los otros. La firma NODO aparece de forma discreta, al pie.

| Juego | Ruta | Para quién | Estado |
| --- | --- | --- | --- |
| Tu carta a Papá Noel | `/carta/` | Chicos y familias | Jugable (primera versión) · [docs/CARTA.md](docs/CARTA.md) |
| Papá Noel está hasta las bolas | `/hasta-las-bolas/` | Adolescentes y adultos | Jugable · [docs/HASTA-LAS-BOLAS.md](docs/HASTA-LAS-BOLAS.md) |
| ¿Cuánto falta para Navidad? | `/cuanto-falta/` | Familias | Próximamente (solo en el lobby) |
| ¿Dónde anda Papá Noel? | `/donde-anda/` | Familias | Próximamente (solo en el lobby) |
| Reyes Magos Express | `/reyes/` | Familias | Próximamente (solo en el lobby) |

`/` es el lobby: lista los juegos desde `src/arcade/games.ts`.

## Ejecutar

```powershell
npm install
npm run dev        # http://127.0.0.1:5173/  ·  /carta/  ·  /hasta-las-bolas/
```

## Comprobar

```powershell
npm run check      # lint + build + test:smoke (juego 1) + test:carta (juego 2 y lobby)
```

Cada prueba levanta su propio servidor Vite (5199 y 5198) y usa el Chromium de Playwright. Las capturas quedan en `qa/screenshots/`.

## Stack

React 19 + TypeScript + Vite 7 + CSS. **Sin motor de juegos ni librerías de animación**: los juegos son puestas en escena (escenas, beats, cámaras), no simulaciones. Alcanzan transiciones y keyframes CSS (todo `transform`/`opacity`), un canvas chico para partículas y Web Audio para el sonido. Las únicas dependencias nuevas de esta etapa son dos tipografías autoalojadas: Fredoka y Patrick Hand.

## Estructura

```
index.html                  Lobby            → src/hub/
carta/index.html            Juego 2          → src/games/carta/
hasta-las-bolas/index.html  Juego 1          → src/games/hasta-las-bolas/
src/
  arcade/                   Compartido entre juegos
    games.ts                Catálogo del lobby
    brand/                  Firma NODO (logo + <NodoMark>)
    anim/                   Motor de personajes: poses, clips, sprite sheets, partes, transiciones, capa procedural
    motion.ts               useReducedMotion, useTimeline (partituras con tiempos)
    random.ts               Aleatorio con semilla (escenarios estables)
  hub/                      Lobby
  games/
    carta/                  "Tu carta a Papá Noel"
    hasta-las-bolas/        "Papá Noel está hasta las bolas"
art/source/                 Originales en alta (no se publican)
scripts/prepare-art.mjs     Pipeline de arte (npm run art · npm run art -- --juego carta)
tests/                      smoke.mjs (juego 1) · carta.mjs (juego 2 + lobby)
docs/                       Un documento por juego + ASSETS.md (arte del juego 1)
```

## Sumar un juego

1. Crear `src/games/{id}/` con su `main.tsx` y `{ruta}/index.html` apuntando a él.
2. Agregar la entrada en `vite.config.ts` (`pages`) y en `src/arcade/games.ts` con `status: 'jugable'`.
3. Si tiene personajes, definirlos con el motor de `src/arcade/anim` (ver docs/CARTA.md, "Arquitectura de personajes").
4. Sumar su prueba en `tests/` y al script `test`.

El sitio se publica como archivos estáticos (`dist/`): cada ruta tiene su `index.html`, así que no hace falta configurar redirecciones en el hosting.
