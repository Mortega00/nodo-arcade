# Integración de arte

Escrito para quien prepara o integra ilustraciones de **Papá Noel está hasta las bolas** (juego 1). Para "Tu carta a Papá Noel" (pack de poses de Work, pipeline `CARTA.poses`, auditoría con `scripts/audit-poses.mjs` y cómo sumar poses), ver [CARTA.md](CARTA.md#assets).

## Cómo está armada la animación

Cada personaje se anima en tres capas:

| Capa | Qué es | Dónde vive |
| --- | --- | --- |
| **Pose** | Un dibujo: `src/games/hasta-las-bolas/assets/characters/{id}/{pose}.webp` | Lo genera `npm run art` desde `art/source/characters/{id}/{pose}.png` |
| **Clip** | Cómo se actúa un estado: secuencia de poses con duración por cuadro, en loop o de una sola vez | `clips` en `src/games/hasta-las-bolas/characters/registry.ts` |
| **Motion** | Capa procedural CSS: respiración, rebote, squash & stretch, temblores | `.motion--{estado}` en `src/games/hasta-las-bolas/styles/actors.css` |

Al cambiar de estado, la pose entra con un "snap" de 200 ms (aplastón y rebote). En cada clip, todas sus poses quedan montadas y solo una visible. Así el cambio de cuadro es instantáneo y el navegador solo compone. Con `prefers-reduced-motion`, los clips en loop quedan en el primer cuadro y los de una sola vez en el último.

### Clips

```ts
idle: hold('idle'),                               // una pose; el movimiento lo pone el CSS
dance: seq(['dance-a', 'dance-b'], BEAT),         // alterna dos poses al compás del dembow (316 ms)
dance: seq(['dance', 'dance~'], BEAT),            // "~" = la misma pose espejada (gira el cuerpo sin dibujo nuevo)
kick: once(['windup', 70], ['kick', 0]),          // anticipación de 70 ms y se queda en el golpe
```

Una secuencia "de verdad" con 8 cuadros es lo mismo: `seq(['run-1', …, 'run-8'], 83)`. Si un estado no tiene clip, el personaje queda en `idle`. Si falta una pose del clip, también cae a `idle`, así que el juego nunca se rompe por un archivo faltante.

### Datos por pose (`poses` en `registry.ts`)

- `eyes`: ojos para el parpadeo procedural, en % de la imagen. Calibrados en las poses que más tiempo están en pantalla: Papá Noel `idle` y `stuck`, Amargo `idle`, Ramón `idle` y los chicos `idle`.
- `dx` / `dy`: corrimiento del dibujo respecto del centro del personaje, cuando el recorte no está centrado en el cuerpo. Por ejemplo, `santa/stuck` lleva las piernas hacia la derecha.
- `hand`: dónde sostiene accesorios (bidón, amoladora, churros, contrato). Si no se declara, se usa la posición por defecto del accesorio.
- `waist`: altura de la cintura, para la chimenea "de faja".

Todo se ubica sobre la **caja del personaje**, que tiene la proporción de su pose `idle`. Por eso los accesorios y los efectos no saltan cuando cambia la pose.

## Qué hay hoy

| Personaje | Poses | Clips destacados |
| --- | --- | --- |
| `santa` | idle, stuck, surprised, ouch, fall, dizzy, celebrate, dance-a, dance-b, run | Atascado sentado en la chimenea con las piernas afuera. Forcejeo alternando la pose y su espejo cada 240 ms. Perreo A/B al compás. Volando entre fall, ouch y fall espejado. |
| `amargo` | idle, smirk, laugh, run, dance, crouch, sneak, point, scared, celebrate | Se escabulle alternando sneak y crouch. El perreo se remata con el puño arriba. Escondido en crouch. |
| `reno` | idle, run, scared, jump, slip, snort, surprised, celebrate, pull, exhausted | Bufido con contención: idle 260 ms y después snort. Resbalón: sorpresa 110 ms y después slip. Tira con la soga en los dientes. |
| `nino` / `nina` | idle, run, windup, kick, point, laugh, celebrate, scared, flinch, dance | Patada con anticipación. Susto alternando scared y flinch. Baile alternando la pose y su espejo. |
| `abuela` | (reservada) | Sin arte: se dibuja un placeholder. |

## Cómo sumar o cambiar arte

1. Dejá el PNG con fondo transparente en `art/source/characters/{id}/{pose}.png`. Para un personaje nuevo, empezá por `idle.png`: define su escala.
2. Corré `npm run art`. Recorta, normaliza la escala, exporta WebP y actualiza `src/games/hasta-las-bolas/assets/characters/manifest.json`.
3. Revisá la escala con `npm run art -- --lineup <carpeta>`. Dibuja una lámina por personaje con todas las poses paradas sobre la misma línea, para comparar tamaños de cabeza.
4. Si una pose quedó grande o chica, si mira a la izquierda o si trae un halo, ajustala en `POSE_OPTIONS` (`scripts/prepare-art.mjs`). Las opciones son `scale`, `mirror`, `alpha` y `crop`.
5. Usala en un clip (`registry.ts`). Si querés parpadeo, calibrá los ojos con `?debug=ojos`.

### Ajustes aplicados a este lote

- La escala se normaliza contra la pose `idle` de cada personaje, no contra la altura de cada imagen. Así uno agachado sale más bajo y uno saltando más alto.
- Ramón `run` y `pull` (x1,15 y x1,17) y Ramón `exhausted` (x0,92): venían encuadrados distinto.
- Amargo `crouch` (x0,86): venía con la cabeza más grande.
- Ramón `surprised`: venía mirando a la izquierda y se espeja.
- Papá Noel `run`, Ramón `run` y Ramón `pull`: traían un resplandor semitransparente que se corta por alfa.
- Ramón `pull`: se recortó la bolsa del original. La soga de la escena (`Props.tsx`) se engancha a la punta que tiene en los dientes.

Los originales de la primera etapa (una pose por personaje) quedaron en `art/source/characters/_v1/`. El pipeline los ignora.

## Especificación para ilustración

- **Formato**: PNG con fondo transparente, sin resplandor ni sombra proyectada. La sombra la pone el juego.
- **Escala**: mismo tamaño de cabeza en todas las poses de un personaje. Si el generador reencuadra, se corrige con `scale`.
- **Dirección**: mirando a la **derecha**. El juego espeja cuando hace falta.
- **Apoyo**: los pies en el borde inferior. El juego ancla abajo al centro de la caja.
- **Secuencias**: mismo lienzo y mismo punto de apoyo en todos los cuadros. Entre 6 y 12 cuadros por ciclo alcanza.
- **Peso**: hoy son 50 poses y ~2,3 MB en WebP (640 px la pose idle). Se precargan en dos tandas: primero las de apertura y después el resto, cuando el navegador está ocioso.

## Firma NODO

`src/arcade/brand/nodo-n-navidad.webp`: la N con gorrito, recortada del fondo oscuro de la referencia por `npm run art`. El keying deja el borde semitransparente, así que se usa sobre la píldora oscura del pie. Si llega un PNG oficial con transparencia, reemplazá el archivo con el mismo nombre.

## Polo Norte compartido y "¿Dónde anda Papá Noel?" (v0.9)

| Recurso | Fuente | Licencia | Dónde |
| --- | --- | --- | --- |
| Oficina (interior y exterior), taller, planisferio y 7 poses nuevas | Pack de Work "¿Dónde anda Papá Noel?" | Arte propio del proyecto | Originales en `art/source/donde-anda/` (PNG fuera de git; ver `ORIGINALES.md`). Versiones web en `src/polo/assets/` y `src/games/donde-anda/assets/` |
| Países del mundo | Natural Earth, Admin 0 – Countries 1:50m (naturalearthdata.com) | **Dominio público** | Original en `art/source/geo/` (fuera de git). Versión del juego: `src/games/donde-anda/assets/paises.json` |

- Exportar el arte: `node scripts/prepare-art.mjs --juego donde-anda`. Las escenas salen con un fondo WebP y una capa recortada por objeto, en el orden de `INVENTARIO.json`. Las poses salen con la misma escala que las de la carta.
- Exportar la geografía: `node scripts/prepare-geo.mjs`. Usa proyección de Miller y contornos simplificados, y marca los países elegibles (los soberanos).
- **Peso**:
  - el arte exportado pesa unos 1,35 MB en WebP y la geografía unos 55 KB comprimida;
  - la carta precarga la oficina cuando el navegador está libre;
  - el mapa carga los países recién al llegar a esa pantalla, y cada visita su escenario;
  - ninguna página baja los 75 PNG originales.
- El planisferio pintado **no es una proyección real**: se usa solo como decoración. El mapa jugable sale de Natural Earth.
- Las poses nuevas de Work se usan tal cual. Según su `LEEME.md`, pueden necesitar una pasada de arte en manos y líneas antes de animaciones más largas.
