# Tu carta a Papá Noel (juego 2)

Escrito para quien sigue desarrollando el juego o prepara su arte. Ruta: `/carta/` · código: `src/games/carta/`.

Experiencia para chicos y familias: elegir un compañero, escribir la carta, ensobrarla y acompañarla volando hasta la casa de Papá Noel. Tono dulce, mágico y rioplatense suave. Sin humor negro ni insultos, y sin prometer regalos.

## Escenas

| # | Escena | Archivo | Estado |
| --- | --- | --- | --- |
| 1 | Bienvenida: cielo con estrellas, guirnalda, luna, barrio con tanque de agua, trineo que cruza, reno, duende asomado detrás del buzón | `scenes/Welcome.tsx` | Funciona |
| 2 | Elegir personaje (nene / nena) con reacción alegre | `scenes/Choose.tsx` | Funciona |
| 3 | Escribir la carta: escritorio, carta grande, ideas para pedir, 8 stickers que se pegan, mueven y sacan, chico que acompaña | `scenes/Write.tsx` | Funciona |
| 4 | Ensobrado: se levanta, se dobla en tres, entra al sobre, se cierra la solapa, sello de estrella, estrellitas | `scenes/EnvelopeScene.tsx` | Funciona |
| 5 | Viaje: despegue desde la ventana → la ciudad se aleja → el planeta → zoom al Polo Norte | `scenes/Journey.tsx` | Funciona (fondos provisionales) |
| 6 | Ciudad de las Luces: desde arriba, después bajada hasta la puerta del taller | `scenes/Journey.tsx` | Funciona (vista aérea provisional) |
| 7 | Casa de Papá Noel: la carta entra volando, la atrapa, la abre y la lee; duendes y reno reaccionan | `scenes/House.tsx` | Funciona (interior y poses provisionales) |
| 8 | Final: "¡Tu carta llegó al Polo Norte!", mensaje de Papá Noel, "Escribir otra carta" y "Volver al inicio" | `scenes/House.tsx` | Funciona |

Todo está en `App.tsx`: una máquina de escenas simple (`bienvenida → elegir → escribir → sobre → viaje → casa`). Las secuencias con tiempo (ensobrado, viaje, casa) son **partituras**: una lista de duraciones (`useTimeline`) que activa clases CSS paso a paso. El viaje pasa la duración de cada toma a CSS (`--ms`), así la animación y el tiempo no se desfasan.

Atajos de QA:

| URL | Qué hace |
| --- | --- |
| `?escena=escribir` (`elegir`, `sobre`, `viaje`, `casa`) | Salta a una escena con una carta de ejemplo |
| `?chico=nene` | Elige el personaje al saltar |
| `?escena=viaje&toma=aldea` (`despegue`, `ciudad`, `tierra`, `polo`) | Empieza el viaje en una toma |
| `?debug=anim` | Muestra sobre cada personaje su estado y, en naranja, si el clip es provisional y qué arte falta |

## Privacidad

- No se pide nombre, dirección, email ni ningún dato personal.
- La carta vive solo en la memoria de la pestaña (estado de React). No se guarda en el navegador ni se manda a ningún servidor; se borra al recargar o cerrar. Lo único que se guarda es la preferencia de sonido.
- La bienvenida y el final lo dicen en una línea para las familias. El final no sugiere una entrega real ni promete el regalo.
- `tests/carta.mjs` lo verifica: falla si hay **cualquier** petición fuera del propio sitio o si el texto de la carta aparece en `localStorage`/`sessionStorage`.

## Arquitectura de personajes

El juego usa el motor compartido `src/arcade/anim` (pensado para recibir los packs de poses):

| Pieza | Qué admite |
| --- | --- |
| **Pose** (`kind`) | `image` (dibujo suelto), `sheet` (celda de sprite sheet), `parts` (armado por partes: cuerpo, cabeza, brazos como imágenes posicionadas) |
| **Clip** | `hold` (pose quieta), `seq` (secuencia en loop), `once` (secuencia que termina en el último cuadro), `sheet('run', 8, 83)` (todas las celdas de un sheet). `"pose~"` = pose espejada |
| **Transición** | `transitions: { 'idle>happy': once(...) }` se reproduce una vez al cambiar de estado |
| **Motion** | Capa procedural CSS (`breathe`, `sway`, `hop`, `cheer`, `read`, `work`, `peek`…) en `src/arcade/anim/sprite.css` |
| **Parpadeo** | `eyes` por pose, en % de la imagen |

Las escenas piden **estados** (`<Sprite character={santa} state="read" />`), nunca imágenes. Para incorporar un pack:

1. Dejar los PNG en `art/source/carta/{personaje}/{pose}.png` (o un sheet) y sumarlos a `CARTA.items` en `scripts/prepare-art.mjs`. Correr `npm run art -- --juego carta`.
2. En `src/games/carta/cast.ts`, agregar las poses y cambiar el clip del estado. Por ejemplo, `read: seq(['read-1', 'read-2', 'read-3'], 260, 'breathe')`.
3. Borrar el `provisional` de ese clip. Ninguna escena cambia.

### Qué animaciones son reales y cuáles provisionales

| Personaje | Estados | Tipo |
| --- | --- | --- |
| Nene / nena | `happy` (alterna celebrate, dance, celebrate, laugh), `cheer` (celebrate y laugh), `laugh`, `idle`, con anticipación `idle>happy` | **Reales**: alternan dibujos distintos del pack aprobado, con movimiento encima |
| Nene / nena | `write` (señala la carta), `wave` | **Provisionales**: falta pose "escribiendo con lápiz" y "saludando" |
| Papá Noel | `idle`, `wait`, `receive`, `read`, `happy` | **Provisionales**: una sola pose base con movimiento procedural (respira, se balancea, se inclina leyendo, saltito) y parpadeo |
| Duende | `idle`, `work`, `cheer`, `peek` | **Provisionales**: pose base con movimiento |
| Reno | `idle`, `peek`, `cheer` | **Provisionales**: pose base con movimiento |
| Trineo (bienvenida) | Cruza el cielo | **Traslado de una imagen**, no está animado por cuadros |
| Carta y sobre | Plegado en tres, solapa, sello, vuelo | **Animación real** del objeto: el sobre aprobado está separado en piezas (cuerpo, solapa por dentro y por fuera, sello) |
| Cámara del viaje | Despegue, alejamiento, zoom al planeta y al polo, bajada a la aldea, puerta | **Real**: capas y transformaciones (los fondos de algunas tomas son provisionales) |

## Assets

Integrados desde `art/source/carta/` (`npm run art -- --juego carta` → `src/games/carta/assets/art/`, ~556 KB en total):

| Asset aprobado | Uso |
| --- | --- |
| `papa-noel-base.png` | Papá Noel en la casa, miniatura del lobby |
| `duende-base.png` | Duende asomado (bienvenida), dos duendes en la casa |
| `reno-base.png` | Reno en la bienvenida y en la casa |
| `buzon-polo-norte.png` | Bienvenida y sala de Papá Noel (en pantallas anchas) |
| `carta-navidenia-base.png` | La hoja donde se escribe, la que se dobla y la que lee Papá Noel |
| `sobre-navideno.svg` | Reconstruido en piezas en `parts/EnvelopeArt.tsx` (misma geometría y colores) |
| `papanoel-trineo-tres-renos.png` | Trineo que cruza el cielo de la bienvenida |
| `pueblo-polo-norte.png` | Toma 5: la aldea y la puerta del taller |
| Nene y nena | El arte aprobado del juego 1 (`src/games/hasta-las-bolas/assets/characters/nino|nina`), con gorro y ropa navideña |

### Recursos provisionales (dibujados en SVG/CSS, claramente reemplazables)

Cada uno es un componente aislado y está marcado como PROVISIONAL en el código:

- **Escritorio** (`parts/Desk.tsx`): madera, lápices, taza, galletitas, muérdago.
- **Barrio de noche** (`parts/NightSky.tsx`): casas bajas, tanque de agua y palmera.
- **Ciudad de noche desde arriba** (`parts/World.tsx` → `CityLights`).
- **Planeta Tierra** (`World.tsx` → `Globe`): continentes estilizados, casquete polar, ruta.
- **Aldea del Polo Norte vista desde arriba** (`World.tsx` → `AerialVillage`): toma la cúpula roja del arte aprobado.
- **Interior de la casa / taller** (`parts/Interior.tsx`): pared, ventana nevada, árbol, chimenea encendida, regalos, alfombra.
- **Stickers** (`parts/Sticker.tsx`): 8 stickers en el trazo del arte. Si se aprueban, quedan como finales.

### Assets que faltan

1. **Poses de Papá Noel**: esperando cartas, atrapando la carta, leyendo (secuencia de 3 a 6 cuadros), "jo, jo, jo" feliz y sosteniendo la carta abierta. Es lo más importante para la escena 7.
2. **Poses de duende**: trabajando (secuencia), festejando y espiando.
3. **Poses de reno**: espiando, saltando de alegría.
4. **Poses de los chicos para este juego**: escribiendo con lápiz y saludando.
5. **Interior de la casa de Papá Noel / taller**: fondo ilustrado, idealmente en 2 o 3 capas (fondo, medio, primer plano) para paralaje.
6. **Vista aérea de la Ciudad de las Luces**, coherente con `pueblo-polo-norte`.
7. **Planeta Tierra** y **ciudad de noche desde arriba** ilustrados.
8. **Habitación o ventana del chico** de noche, para el despegue.
9. Opcional: **puerta del taller abriéndose** (2 o 3 cuadros) para la transición al interior.

Especificación: PNG con fondo transparente para personajes (mismo tamaño de cabeza en todas las poses de un personaje, mirando a la derecha o de frente, pies en el borde inferior). Los fondos van opacos y apaisados, a 1672 px o más de ancho. Las secuencias deben compartir lienzo y punto de apoyo.

## Rendimiento

- Todo lo que se mueve usa `transform`/`opacity`. Lo único en canvas es la estela de estrellitas: un solo canvas, 160 partículas como tope y resolución máxima de 2x.
- Personajes precargados y decodificados al abrir; el pueblo y la hoja se piden cuando el navegador está ocioso.
- JS propio del juego: ~18 KB gzip. Las imágenes del juego suman ~556 KB, más ~470 KB de las 10 poses de los chicos.
- Movimiento reducido: el ensobrado queda listo al instante, el viaje se convierte en cinco postales quietas que se funden y la casa abre directo en el final.
