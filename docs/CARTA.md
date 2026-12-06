# Tu carta a Papá Noel (juego 2)

Escrito para quien sigue desarrollando el juego o prepara su arte. Ruta: `/carta/` · código: `src/games/carta/`.

Experiencia para chicos y familias: elegir un compañero, escribir la carta, ensobrarla y acompañarla volando hasta la casa de Papá Noel. Tono tierno, mágico y rioplatense suave. Sin humor negro ni insultos, sin burlarse de un deseo y sin prometer regalos.

**v0.5.0.** Personajes de los packs de poses de Work:
- **Papá Noel, nene y nena:** pack **"poses tiernas"** (`art/source/carta/poses-tiernas/`), los diseños aprobados finales. Reemplazan a las versiones anteriores, que tenían una cara pícara (los chicos) o preocupada (Papá Noel), con la energía del juego 1.
- **Duende y reno:** ciclos de la **revisión 1** (`art/source/carta/poses/`). Tienen el mismo diseño aprobado que en el pack tierno, que les suma poses sueltas.

## Escenas

| # | Escena | Archivo | Qué pasa |
| --- | --- | --- | --- |
| 1 | Bienvenida (START) | `scenes/Welcome.tsx` | Cielo, guirnalda, barrio y **luna en el tercio superior derecho**. El trineo cruza en un ciclo de tres pasadas (abajo). Un reno parpadea y **el duende se asoma** detrás del buzón. Título + "Empezar". Al tocarlo, **cuento en dos viñetas**: (1) la casita encendida del Polo Norte (arte aprobado del pueblo) — "Muy lejos de acá, donde la nieve brilla de noche, hay una casita con una luz siempre encendida."; (2) Papá Noel esperando en su sala (pose "espera" del pack tierno) — "Adentro, Papá Noel espera cartas. Cada una le cuenta un deseo, una alegría o algo que alguien quiere compartir.". Cada viñeta espera "Siguiente"; "Saltar cuento" va directo a elegir; al final, "¡Escribir mi carta!". "Escribir otra carta" no lo repite |
| 2 | Elegir personaje | `scenes/Choose.tsx` | Nene y nena tiernos, de pie. Al elegir, un "pop" de anticipación y **¡elegido!** (salto con los puños arriba) con estrellitas; el otro se atenúa |
| 3 | Escribir | `scenes/Write.tsx` | El chico **sentado en el borde de la carta grande, escribiendo** en su hoja. Mientras se tipea, el lápiz traza. Si nadie hace nada, **piensa**. Con una idea, escribe y dice "¡Mirá vos qué hermoso deseo!". Con un sticker, da un rebotecito |
| 4 | Ensobrado | `scenes/EnvelopeScene.tsx` | Montaje en continuidad: último trazo → **muestra la carta** ("¡Terminé!") → **la dobla** → detalle del plegado real → **la mete en el sobre** → detalle de solapa y sello → **¡festejo!** → queda **saludando con el sobre** |
| 5 | Enviar | `scenes/EnvelopeScene.tsx` | El sobre sale volando de su mano y el chico **lo sigue con la mirada** |
| 6 | Viaje | `scenes/Journey.tsx` | Despegue → la ciudad se aleja → el planeta → zoom al Polo Norte, con un reno cruzando volando |
| 7 | Ciudad de las Luces | `scenes/Journey.tsx` | Vista desde arriba y bajada a la puerta. En la plaza: un duende camina, otro corre con una carta y un reno trota. Ventanas que titilan, humo, nieve en dos planos |
| 8 | Casa de Papá Noel | `scenes/House.tsx` | Ver la secuencia abajo |
| 9 | Final | `scenes/House.tsx` | "¡Tu carta llegó al Polo Norte!" y el mensaje de Papá Noel. Él con **las manos en el corazón**, los duendes saludando y **el chico feliz** parado sobre la tarjeta. Botones "Escribir otra carta" y "Volver al inicio" |

**Trineo de la bienvenida** (`.sleigh-pass` / `.sleigh-wave` en `styles/scenes.css`): ciclo de 42 s con tres pasadas, siempre de izquierda a derecha. Entra entero desde afuera, sale entero por la derecha y espera fuera de cuadro entre pasadas (nunca aparece ni desaparece a la vista).
- **A** · vuelo tranquilo, en leve diagonal.
- **B** · vuelo ondulado: tres olas suaves. Trineo y renos se inclinan juntos como un solo equipo, así las riendas no se cortan.
- **C** · un regalo cae del trineo y se deshace en chispas antes de llegar al barrio. **Provisional:** no hay pose de Papá Noel soltando un regalo, así que el regalo sale de la bolsa del trineo, detrás de él.

Cruza por la franja de cielo libre entre el botón y el elenco, nunca por detrás del título. Son dos animaciones de `transform` (sin JS por cuadro). Con movimiento reducido, el trineo queda quieto en el cielo y el regalo no aparece.

En la casa, Papá Noel espera y, cuando aparece el sobre (pasos de `House.tsx`):
1. `enter` · espera;
2. `notice` · **lo ve venir, todavía quieto**: la puerta (fuera de cuadro, a la derecha; la misma por la que entró la cámara en la toma exterior) deja entrar una franja de luz cálida, el sobre aparece en ese borde y Papá Noel pregunta "¿Y eso? ¿Viene para acá?";
3. `look` · **recién ahí estira la mano**: el sobre baja en arco y **frena en el último 20 %** del recorrido, justo donde está la palma. El punto de partida se mide en pantalla (borde derecho → mano), no se adivina;
4. `catch` · **contacto**: el sobre se aplasta en la mano, todavía en la pose "recibiendo";
5. `grab` · **lo agarra** sorprendido: "¡Una carta para mí!";
6. `hold` · **lo sostiene** contra el pecho, con los pulgares por encima;
7. `open` · **lo abre**: el mismo sobre, ahora con la solapa levantada;
8. `extract` · **saca la hoja**: la hoja asoma por la boca del sobre abierto y sube;
9. `read` · **la lee en voz alta**: recién ahora la pose de lectura (la hoja en la mano) y el globo con lo que escribió el chico;
10. `smile` · **se emociona**: "¡Mirá vos qué hermoso deseo!";
11. `cheer` · **se pone feliz**: "¡Jo, jo, jo! ¡Qué alegría recibir tu carta!";
12. `wave` · **saluda**: "¡Gracias por escribirme!".

Cada paso dura lo que tarda su acción o lo que tarda en leerse su frase a ritmo infantil (`PACE_KIDS` en `src/arcade/dialogue.ts`), lo que sea más largo. "Saltar al final" (arriba a la izquierda) va directo a la tarjeta final.

Mientras tanto, un duende entra caminando y los duendes y el reno reaccionan.

Todo está en `App.tsx`: una máquina de escenas simple (`bienvenida → elegir → escribir → sobre → viaje → casa`). Las secuencias con tiempo son **partituras**: una lista de duraciones (`useTimeline`) que cambia el estado de cada personaje y activa clases CSS paso a paso.

### Cómo probar cada escena

| URL (sobre `/carta/`) | Qué muestra |
| --- | --- |
| `/carta/` | Bienvenida (el trineo arranca a los 1,2 s; pasadas A, B y C en un ciclo de 42 s) |
| `?escena=elegir` | Elegir personaje |
| `?escena=escribir&chico=nene` | Escritura. Tipear: escribe. Esperar 7 s: piensa. Tocar una idea: la escribe. Pegar un sticker: rebota |
| `?escena=sobre&chico=nena` | Ensobrado completo (~13 s) con una carta de ejemplo; "¡Mandar al Polo Norte!" muestra el envío |
| `?escena=viaje` · `&toma=tierra` · `&toma=polo` · `&toma=aldea` | Viaje entero o desde una toma |
| `?escena=casa&chico=nene` | Casa de Papá Noel y final (~27 s) |
| `?debug=anim` (sumado a cualquiera) | Sobre cada personaje: su estado y, en naranja, si el clip es provisional |

Con `prefers-reduced-motion`: los personajes quedan quietos en su pose, el ensobrado arranca listo (el chico saludando con el sobre), el viaje son cinco postales y la casa abre en el final.

## Continuidad de la carta: un solo sobre

Antes había dos sobres a la vez: el dibujado en la mano del personaje y el del juego encima, pegado con una posición calculada aparte. En los cambios de pose se veía doble o saltaba.

Ahora el sobre es **un solo objeto que lleva el motor** (`held` en `<Sprite>`):
- Cada pose declara dónde va el objeto (ancla `sobre`: posición, ancho y giro, en `cast.ts`). Al cambiar de pose, el sobre **viaja** de un ancla a la otra con una transición de 0,32 s, no salta.
- Cada pose declara también sus **dedos delanteros** (`front`): polígonos que se recortan de la misma imagen y se dibujan **encima** del sobre. Así el pulgar de Papá Noel o el puño del chico lo agarran de verdad.
- El sobre dibujado en el arte queda tapado por el del juego (las anclas lo cubren), así que en todo el recorrido se ve **el mismo diseño**: crema, solapa roja, sello de estrella.
- Recorrido completo: el chico lo muestra abierto mientras mete la carta → lo cierra y festeja con el sobre en el puño → saluda con él → **sale volando de su mano** (`.kid-env.is-flying`) → viaje → entra por la puerta de la casa (`.house-env.is-coming`, con la luz que entra) → baja en arco y frena (`.is-arriving`) → **contacto en la palma** de Papá Noel (`is-caught`) → agarrar → sostener → abrir (`OpenEnvelope`) → **la hoja sale del sobre** (`OpenEnvelope sheet`) → pose de lectura.
- Se comprobó cuadro por cuadro (cada 250 ms, a 390 y 1440) que hay **un solo sobre** en todo el recorrido: el test lo cuenta en cada paso de la casa. Ver `qa/auditoria-work/carta-recepcion-*.jpg` y `carta-hoja-sale-del-sobre.jpg`.
- Para que el sobre pueda verse antes de que Papá Noel estire la mano, `held` acepta `from`: el ancla de otra pose, que se usa si la pose actual no tiene ancla.

## Privacidad

- No se pide nombre, dirección, email ni ningún dato personal.
- La carta vive solo en la memoria de la pestaña (estado de React). No se guarda en el navegador ni se manda a ningún servidor; se borra al recargar o cerrar. Lo único que se guarda es la preferencia de sonido.
- Papá Noel "lee en voz alta" el comienzo de la carta: es texto en pantalla, generado en el navegador. No hay IA externa ni servicio que responda cartas, y ningún texto promete regalos.
- `tests/carta.mjs` falla si hay **cualquier** petición fuera del propio sitio o si el texto de la carta aparece en `localStorage`/`sessionStorage`.

## Arquitectura de personajes

El juego usa el motor compartido `src/arcade/anim` (el mismo del juego 1):

| Pieza | Qué admite |
| --- | --- |
| **Pose** (`kind`) | `image` (dibujo suelto), `sheet` (celda de sprite sheet), `parts` (armado por partes). `rh`, `dx`, `dy`: escala y corrimiento por pose |
| **Ancla** (`anchors`) | Puntos de agarre por pose, en % de la caja: `lapiz`, `sobre` (con ancho y giro) |
| **Objeto en la mano** (`held`) | Un solo objeto que sigue al ancla de la pose actual y viaja entre anclas. `front` (por pose) dibuja los dedos encima |
| **Clip** | `hold` (pose quieta), `seq` (loop parejo), `cycle` (loop con duración por cuadro), `once` (una vez), `sheet(...)` |
| **Transición** | `transitions: { 'idle>chosen': once([['idle', 120]], 'pop') }`: se reproduce una vez al cambiar de estado (anticipación) |
| **Fundido** | Al cambiar de estado, la pose anterior queda 90 ms debajo y la nueva aparece encima: no hay cortes |
| **Motion** | Capa procedural CSS en `src/arcade/anim/sprite.css`. Ejemplos: `breathe`, `sway`, `hop`, `pop`, `nod`, `read`, `float`, `peek`, más dos nuevas, `scribble` (trazo de lápiz) y `wave` (vaivén de saludo) |
| **Precarga** | `preloadCharacters` (todo el personaje) y `preloadStates` (solo las poses de ciertos estados) |

Las escenas piden **estados** (`<Sprite character={santa} state="read" />`), nunca imágenes. Todo el elenco está en `cast.ts`.

- **Misma caja por personaje.** El pipeline recorta todos los cuadros de un personaje con la misma caja (la unión de sus cajas útiles), aunque vengan de dos packs. Comparten lienzo y punto de apoyo, así que al cambiar de pose los pies no saltan.
- **Escala.** El pack tierno dibuja sentados, parados y saltando con la misma escala de cabeza (verificado con `--lineup`), así que no hace falta `rh`. El duende y el reno tienen la misma escala en los dos packs (cuerpo de 900 y 850 px, cabeza de ~158 px en el duende).
- **Anclas** (medidas con `--grid`, en % del lienzo de 1024):

  | Ancla | Pose | Posición |
  | --- | --- | --- |
  | `lapiz` | Escribiendo | Nene (51,5, 58,6), nena (50, 57,8) |
  | `sobre` | Saludando (de ahí sale volando) | Nene (54, 54,5), nena (67, 51,6) |
  | `sobre` | Papá Noel recibiendo / agarrando / sosteniendo / abriendo | (24,5, 35,5) · (36,5, 50) · (46,8, 54) · (44,8, 56,3) |
  | `sobre` | Chicos con el sobre / festejo / saludando | Nene (59,5, 62,5) · (72, 34,5) · (54,2, 54,2); nena (57,5, 62,5) · (71, 35) · (66,3, 52,3) |

## Poses integradas

| Personaje | Pose del pack | Estado | Dónde se ve |
| --- | --- | --- | --- |
| **Nene / nena** (pack tierno, 10 c/u) | idle | `idle` | Elegir |
| | elegido / elegida | `chosen`, `party` | Elegir; festejo del ensobrado |
| | escribiendo | `ready`, `write` (+ `scribble`), `yay` (+ `pop`) | Escribir; último trazo del ensobrado |
| | pensando | `think` | Escribir |
| | mostrando carta | `show` | Ensobrado ("¡Terminé!") |
| | doblando carta | `fold` | Ensobrado |
| | sobre | `envelope` | Ensobrado |
| | saludando | `proud` (+ `wave`) | Ensobrado listo, con el sobre en la mano |
| | mirando cielo | `sky` | Envío: sigue al sobre con la mirada |
| | feliz final | `final` | Tarjeta del final |
| **Papá Noel** (pack tierno, 10) | idle · recibiendo carta · agarrando carta · sosteniendo carta · abriendo sobre · leyendo · emocionado · feliz · saludando · final | `wait` · `reach` · `catch` · `hold` · `open` · `read` · `moved` · `happy` · `wave` · `love` | Casa y final, en ese orden. "Saludando" es la miniatura del lobby |
| **Duende** (revisión 1 + 2 del pack tierno) | esperando · caminando (3) · corriendo con carta (2) · señalando · sorprendido · festejando · **asomándose** · **saludando** | `wait` · `walk` · `run` · `point` · `surprised` · `cheer` · `peek` · `wave` | Bienvenida, aldea, casa y final |
| **Reno** (revisión 1) | quieto · parpadeando (4) · trotando (2) · volando (2) · tirando del trineo (2) · frenando · festejando | `idle` · `trot` · `fly` · `pull` / `pull-b` · `brake` · `cheer` | Bienvenida, polo, aldea, casa |

**Sin integrar, a propósito:**
- **Duende "ayudando":** un segundo sobre en escena confundiría con la carta del chico.
- **Reno feliz, mirando a cámara, celebrando y tirando del trineo:** la revisión 1 ya cubre esos momentos con secuencias de varios cuadros, mejores que una pose suelta.

**Ya no se exportan:**
- todas las poses anteriores de Papá Noel y de los chicos;
- duende "recibiendo carta" y "llevando a Papá Noel";
- reno "corriendo".

El arte del juego 1 ya no se usa en la elección de personaje.

### Qué animación es real y cuál no

| Animación | Tipo |
| --- | --- |
| Toda la actuación de Papá Noel, los chicos y el duende asomado | **Poses dibujadas**, una por momento, con respiración, vaivén o rebotecito procedural encima |
| Escribir | **Una pose** dibujada + capa `scribble`. El pack tierno trae una sola pose de escritura: se lee como escribir, pero no es un ciclo de lápiz |
| Saludar (Papá Noel, chicos, duende) | **Una pose** + vaivén `wave`. La mano no se mueve sola |
| Parpadeo del reno | **Real**: 4 cuadros dibujados |
| Trineo de la bienvenida | **Real en los renos**: 2 cuadros a contratiempo. El trineo es un recorte que se traslada con vaivén |
| Duende caminando | **Real, con pocos cuadros**: 3 dibujos (contacto, paso, contacto, paso). Los pies pueden patinar apenas |
| Duende corriendo, reno trotando, volando y tirando del trineo | **Reales, de 2 cuadros**: se leen como galope o trote, no como un ciclo fluido |
| Ensobrado (carta y sobre) | **Real** del objeto: plegado 3D, solapa y sello |
| Cámara del viaje | **Real**: capas y transformaciones |

## Assets

Pipeline: `npm run art -- --juego carta`. La configuración está en `CARTA.poses` de `scripts/prepare-art.mjs`: de qué pack sale cada personaje y qué acciones usa (`only`).

| Origen | Salida | Peso |
| --- | --- | --- |
| `art/source/carta/poses-tiernas/` (Papá Noel, chicos, 2 poses del duende) y `art/source/carta/poses/` (duende y reno) | `src/games/carta/assets/poses/{santa,nene,nena,duende,reno}/*.webp` + `manifest.json` | **2,0 MB** en 53 archivos: Papá Noel 499 KB, nene 387, nena 393, duende 364, reno 357 |
| `art/source/carta/*.png` (escenarios y objetos aprobados) | `src/games/carta/assets/art/*.webp`: buzón, carta, pueblo, trineo sin renos | **363 KB** |

- **Carga por etapas:**
  - al abrir: renos y duende de la bienvenida, más `idle` y `elegido` de cada chico;
  - al elegir: el chico elegido (~390 KB);
  - mientras se escribe, en tiempo ocioso: Papá Noel, duende y reno, el pueblo y la hoja.
- **JS del juego:** ~21 KB gzip.
- **WebP al 75 %.**

### Auditoría del pack tierno

`node scripts/audit-poses.mjs art/source/carta/poses-tiernas qa/poses-tiernas` genera:
- láminas con línea de apoyo y eje;
- `audit.json`.

Opciones:
- `--grid personaje`: grilla para medir anclas.
- `--lineup personaje accion…`: comparar escalas.

El script lee los dos formatos de manifest de Work (`scripts/lib/pose-pack.mjs`).

| Hallazgo | Qué se hizo |
| --- | --- |
| 50 PNG de 1024×1024, RGBA, fondo transparente, sin halos (≤3 %; el duende festejando, 7 %, no se usa), pies en y≈975 | Nada |
| Sentados, parados y saltando con la misma escala de cabeza | Sin `rh` |
| Duende y reno: referencias idénticas a las de la revisión 1, misma escala | Se combinan los dos packs en la misma caja |
| El sobre de los chicos es rojo con un arbolito; el de Papá Noel es crema con lacre, como el del juego | El chico lo muestra en el plano general y el sobre del juego sale volando desde su mano. Papá Noel recibe el sobre del juego justo sobre el dibujado |
| Una sola pose por momento (el pack aclara que son poses clave, sin intermedios) | Fundido de 90 ms entre poses, anticipaciones con `once` y capas procedurales suaves |

### Recursos provisionales (dibujados en SVG/CSS, claramente reemplazables)

| Recurso | Componente |
| --- | --- |
| Escritorio | `parts/Desk.tsx` |
| Barrio de noche | `parts/NightSky.tsx` |
| Ciudad de noche desde arriba | `World.tsx` → `CityLights` |
| Planeta Tierra | `World.tsx` → `Globe` |
| Aldea vista desde arriba | `World.tsx` → `AerialVillage` |
| Interior de la casa / taller | `parts/Interior.tsx` (también es el fondo de la viñeta 2 del cuento) |
| Luz de la puerta abierta (fuera de cuadro) | `.room__spill` en `styles/house.css` |
| Regalo que cae del trineo | `.sleigh-gift` en `styles/scenes.css` |
| Stickers | `parts/Sticker.tsx` (si se aprueban, quedan como finales) |

### Próxima tanda ideal de arte (en orden de impacto)

1. **Interior de la casa de Papá Noel / taller** ilustrado, en 2 o 3 capas. Es el fondo de la recompensa emocional.
2. **Escribiendo en 3 o 4 cuadros** (lápiz que avanza, levanta la vista, sonríe) y **saludando en 2 o 3 cuadros** para chicos y Papá Noel: son los dos gestos más largos en pantalla.
3. **Sobre de los chicos con el diseño del juego** (crema, solapa roja, sello de estrella). Hoy el sobre del juego tapa al dibujado y los dedos se recortan encima; con el arte propio no haría falta.
4. **Papá Noel "mirando venir la carta"** (la cabeza hacia la derecha, quieto, antes de estirar la mano). Hoy el paso `notice` usa la pose de espera.
5. **Papá Noel sacando la hoja del sobre** (una pose entre "abriendo" y "leyendo"). Hoy la hoja sale con una pieza CSS sobre la pose "abriendo".
6. **Papá Noel en el trineo soltando un regalo** (pasada C de la bienvenida) y **la puerta del interior** dibujada (abierta y cerrada).
7. **Transiciones:** chico sentado → parado, y Papá Noel de "agarrando" a "sosteniendo".
8. **Vista aérea de la Ciudad de las Luces**, **planeta** y **ciudad de noche** ilustrados.
9. **Ciclos fluidos de apoyo:** duende caminando de 6 a 8 cuadros; reno trotando, volando y tirando de 4 o más.
10. **Escritorio** y **habitación del chico** de noche.

Especificación:
- **Personajes:** PNG transparente, en el mismo lienzo y con el mismo punto de apoyo (1024×1024, pivote 512, 976) y la misma escala de cabeza.
- **Fondos:** opacos y apaisados, de 1672 px de ancho o más.

### Cómo sumar más poses

1. Dejar el pack en `art/source/carta/<pack>/` con su `manifest.json`. Sirve cualquiera de los dos formatos de Work.
2. Auditar con `node scripts/audit-poses.mjs art/source/carta/<pack> qa/<pack>` y revisar:
   - la escala, con `--lineup`;
   - los pies sobre la línea;
   - que nada quede cortado.
3. En `CARTA.poses` (`scripts/prepare-art.mjs`), sumar la fuente al `from` del personaje, con `only` si no hacen falta todas las acciones. Después, `npm run art -- --juego carta`.
4. En `cast.ts`:
   - usar la pose en el clip del estado (`hold('nueva-pose', 'breathe')`, o `cycle` si trae varios cuadros);
   - si sostiene algo que la escena necesita, darle un ancla con `at(personaje, x%, y%)`.
5. Las escenas no cambian si el estado ya existe.

## Rendimiento

- Todo lo que se mueve usa `transform`/`opacity`. Lo único en canvas es la estela de estrellitas: un solo canvas, 160 partículas como tope y resolución máxima de 2x.
- Cuadros de cada clip montados y uno visible: el cambio de pose no recarga nada.
- Cada escena se desmonta al salir.
- No se probó en celulares físicos. Ver `qa/README.md`.

## Archivos de esta etapa (v0.5.0)

| Área | Archivos |
| --- | --- |
| Pipeline | `scripts/prepare-art.mjs` (varios packs por personaje, `only`, caja común, sin duplicados, trineo sin renos), `scripts/lib/pose-pack.mjs` (nuevo), `scripts/audit-poses.mjs` (nuevo) |
| Motor compartido (solo agregados) | `src/arcade/anim/types.ts` (anclas, motions `scribble` y `wave`), `clips.ts` (`cycle`, `anchorOf`), `Sprite.tsx` (fundido entre estados), `sprite.css`, `preload.ts` (`preloadStates`) |
| Juego | `cast.ts` (elenco); `App.tsx` (precarga por etapas); `scenes/*`; `parts/World.tsx`; `letter.ts`; `styles/scenes.css`, `house.css`, `journey.css`, `letter.css` |
| Lobby | `src/hub/Hub.tsx` (miniatura: Papá Noel saludando) |
| Pruebas y documentación | `tests/carta.mjs`, `docs/CARTA.md`, `docs/ASSETS.md`, `qa/README.md` |
| Arte | `art/source/carta/poses-tiernas/` y `art/source/carta/poses/` (packs originales), `src/games/carta/assets/poses/`, `qa/poses-tiernas/` y `qa/poses/` (auditorías) |

## Cambios por la auditoría de Work (v0.7.0)

| Área | Archivos |
| --- | --- |
| Cuento y trineo | `scenes/Welcome.tsx`, `styles/scenes.css` |
| Recepción del sobre | `scenes/House.tsx`, `parts/EnvelopeArt.tsx` (`sheet`), `styles/house.css` |
| Motor compartido (solo agregado) | `src/arcade/anim/Sprite.tsx` (`held.from`) |
| Pruebas | `tests/carta.mjs` (cuento manual, `notice` antes de estirar la mano, la hoja sale del sobre) |
