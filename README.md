# NODO Arcade

Juegos navideños interactivos de NODO Digital, hechos en Argentina y pensados primero para celular. Son para chicos y familias: se juegan en el navegador, sin instalar nada ni crear una cuenta.

**Sitio:** https://nodo-arcade.pages.dev/

## Juegos

| Juego | Ruta | Para quién | Estado |
| --- | --- | --- | --- |
| Tu carta a Papá Noel | `/carta/` | Chicos y familias | Jugable · [docs/CARTA.md](docs/CARTA.md) |
| ¿Dónde anda Papá Noel? | `/donde-anda/` | Chicos y familias | Jugable, se abre al mandar la carta · [docs/DONDE-ANDA.md](docs/DONDE-ANDA.md) |
| ¿Cuánto falta para Navidad? | `/cuanto-falta/` | Familias | Próximamente (solo en el lobby) |
| Reyes Magos Express | `/reyes/` | Familias | Próximamente (solo en el lobby) |

Fuera del catálogo infantil hay un juego de humor para adolescentes y adultos, [Papá Noel está hasta las bolas](docs/HASTA-LAS-BOLAS.md) (`/hasta-las-bolas/`). Se abre solo con el enlace directo: ni el lobby ni los juegos infantiles lo muestran.

**Privacidad:** las cartas, los nombres y los deseos no salen del navegador ni se guardan. Solo se recuerdan en el dispositivo las preferencias de sonido, el progreso del juego y una marca anónima de "carta enviada". No hay analítica, ubicación ni pedidos a otros sitios.

Cada juego tiene su propia ruta, su bundle y sus assets: abrir uno no descarga los otros.

`/` es el lobby: lista los juegos desde `src/arcade/games.ts`.

## Ejecutar

```powershell
npm install
npm run dev        # http://127.0.0.1:5173/  ·  /carta/  ·  /hasta-las-bolas/
```

## Comprobar

```powershell
npx playwright install chromium   # solo la primera vez
npm run check                     # lint + build + todas las pruebas
```

Cada prueba levanta su propio servidor Vite y usa el Chromium de Playwright. Las capturas quedan en `qa/screenshots/`.

## Tecnologías

React 19 + TypeScript + Vite 7 + CSS. **Sin motor de juegos ni librerías de animación**: los juegos son puestas en escena (escenas, beats, cámaras), no simulaciones. Alcanzan transiciones y keyframes CSS (todo `transform`/`opacity`), un canvas chico para partículas y Web Audio para el sonido. Las tipografías están autoalojadas (Fontsource).

## Estructura

```
index.html                  Lobby            → src/hub/
carta/index.html            Juego 2          → src/games/carta/
donde-anda/index.html       Juego 3          → src/games/donde-anda/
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

## Publicación

El sitio se publica en Cloudflare Pages como archivos estáticos (`dist/`). Cada push a `main` lo actualiza; el resto de las ramas no publica. Paso a paso: [docs/PUBLICAR.md](docs/PUBLICAR.md).

## Derechos

El código, los personajes y las ilustraciones son de NODO Digital: que el repositorio sea público no da permiso para reutilizarlos. Las tipografías tienen licencia SIL Open Font y la geografía sale de Natural Earth (dominio público).
