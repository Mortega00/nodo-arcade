# Correcciones de la auditoría de jugabilidad de Work: 7 de diciembre de 2026 (sobre v0.9.0, sin commit)

Informe y capturas de Work en `auditorias/work-v0.9/`. **Comparativas antes/después** (captura de Work a la izquierda, la de ahora a la derecha) en `qa/auditoria-work-v0.9/`: `1-taller`, `2-pista`, `3-lectura`, `4-mapa-mundo`, `5-mapa-polo` y `6-escribir`.

- **Comando**: `npm run check`: lint, build, `test:smoke`, `test:carta`, `test:donde-anda` y `test:desbloqueo` (este último es nuevo).
- **Taller** (`tests/donde-anda.mjs`):
  - no se muestra la capa de regalos ya envueltos;
  - hay 4 botones "Caja sin moño ni etiqueta" que no flotan;
  - al tocar uno, ese mismo botón pasa a "Regalo listo, con moño y etiqueta" y el contador dice "1 de 4 regalos listos";
  - al final quedan 4 regalos listos.
  - Capturas: `taller-cajas-390/1440`, `taller-un-regalo-390` y `taller-fin-390`.
- **Pista** (`tests/donde-anda.mjs`): la marca está al lado del trineo, y la prueba fuerza un intento de cada tipo.
  - Frenar enseguida da "Frenó antes" con *Intento 1 de 3 · Aciertos: 0*.
  - Frenar con el reno sobre la marca da "¡Justo!" con *Aciertos: 1*.
  - Si nadie lo frena, da "Se pasó" y no cuenta como acierto.
  - El final es el de un acierto, nunca "¡Tres de tres!".
  - Con el dedo se frena desde el botón y tocando la escena. El botón queda dentro de la pantalla en 320, 390, 768 y 1440.
- **Lectura de Papá Noel** (`tests/carta.mjs`):
  - En pausa, durante 5 s, no cambian ni el subtítulo, ni la cámara (transform), ni la pose.
  - Repetir mantiene la frase.
  - Seguir pasa a «Querido Papá Noel: …» y después a "¡Qué hermoso…!".
  - La frase larga sigue a la vista a los 5 s.
  - El recorrido completo de siempre sigue pasando, incluida la lectura que dura al menos 4 s.
- **Mapa en celular** (`tests/donde-anda.mjs`):
  - De lejos hay un solo marcador "Polo Norte" con su nombre visible.
  - Su lista tiene los tres destinos, con "Acá anda Papá Noel" en la oficina.
  - Elegir "El taller" abre su tarjeta.
  - De cerca, los tres lugares no se enciman y se ven "Oficina", "Taller" y "Pista".
- **Escribir en celular** (`tests/carta.mjs`, 390 × 844, táctil):
  - La pista "Más abajo" se ve al entrar.
  - Con la carta vacía no hay botón abajo, y mientras se escribe con el foco en el campo tampoco.
  - Al soltar el campo, el botón aparece abajo sin tapar la carta.
  - "Más abajo" lleva a las ideas.
  - Con el botón de verdad a la vista, el de abajo se va.
- **Desbloqueo desde un navegador limpio** (`tests/desbloqueo.mjs`, nuevo). Usa perfiles de Chrome nuevos en carpetas temporales, que se borran al terminar. La prueba verifica que cada perfil arranca vacío, sin storage, cookies ni IndexedDB.
  - Mapa cerrado.
  - "Mandar un saludo mágico" sin tipear nada abre el mapa. La marca se anota recién al llegar a la oficina, no al entrar a la carta.
  - Carta escrita con firma y deseo: abre el mapa.
  - Se cierra el navegador entero y se vuelve a abrir el mismo perfil: el mapa sigue abierto.
  - En ningún momento quedan guardados el nombre ni el deseo. Solo están la marca y la preferencia de sonido (`nodo-carta-sonido`).
  - No se llama a geolocalización ni a permisos, y no hay peticiones a otros sitios.
- **Juego para adultos**: no tiene cambios (`src/games/hasta-las-bolas` sin diff). Comparte `Sprite`, al que se le sumó una pausa opcional que está apagada por defecto. `test:smoke` lo recorre entero en 6 viewports, y `test:donde-anda` lo abre por link directo.
- **Límites de la emulación** (no se probó en celulares físicos):
  - Los tamaños son viewports de Chromium headless, con `isMobile` y `hasTouch` en las pruebas táctiles.
  - El teclado virtual **no se emula**: lo que se prueba es que el botón de abajo se esconde cuando el campo tiene el foco.
  - No se probaron lector de pantalla real, pellizco con dos dedos, Safari/iOS ni cambios de orientación con el teclado abierto.
  - La pista se juega con `requestAnimationFrame`: en un celular lento el reno avanza igual (por tiempo, no por cuadros), pero no se midió la latencia real del dedo.

# Evidencia de QA: 7 de diciembre de 2026 (v0.9.0, oficina mágica y "¿Dónde anda Papá Noel?")

Capturas en `qa/screenshots/carta/` (la oficina en los pasos de siempre) y `qa/screenshots/donde-anda/` (cerrado, portada, país, mapa, cada etapa, visitas; a 320, 390, 768 y 1440).

- Comando: `npm run check`: lint, build, `test:smoke` (juego para adultos, 6 viewports), `test:carta` (4 viewports) y `test:donde-anda` (nuevo).
- Catálogo (`tests/carta.mjs`, lobby):
  - dos juegos con link (carta y mapa);
  - ningún texto, link ni imagen del juego para adultos;
  - las tarjetas "próximamente" no tienen botones.
  - El bundle del inicio no contiene "bolas". `/hasta-las-bolas/` sigue funcionando por link directo (lo prueba `test:donde-anda`).
- Carta, oficina:
  - cada paso con la pose esperada de Papá Noel;
  - **exactamente un sobre a la vista** en cada paso, y nunca las dos puertas a la vez;
  - la lectura con el texto del chico;
  - el mensaje final y el link a `/donde-anda/`.
  - Con nombre (390 y 1440), sin nombre (320) y con algo que parece HTML (768).
  - Variantes por fecha: 10/12, Nochebuena, Navidad y 2/1.
  - Saludo mágico desde la carta vacía y desde `?saludo=1`.
  - La marca anónima queda en `'1'` al llegar, y no se guarda ni la carta ni la firma.
- Mapa (`tests/donde-anda.mjs`):
  - **Lógica**:
    - calendario: 16 fechas límite, el cambio de año y la hora argentina con el dispositivo en otra zona;
    - recorrido de Nochebuena;
    - proyección igual a la del script;
    - países elegibles, sin Malvinas como país aparte ni la Antártida.
  - **Cerrado sin la marca**, con la alternativa para familias. Se abre con la marca y sigue abierto al recargar.
  - **País**:
    - Argentina destacada;
    - la búsqueda sin tildes ("mexico");
    - Uruguay se marca (un solo contorno dorado), y su marcador queda a la vista después de centrar la cámara.
  - **Cámara**: "Ver el mundo" y teclado (`+`, flechas).
  - **Visitas**: las seis etapas con su novedad, jugadas hasta el final (cartas, regalos, estacionar, último regalo, parada de Nochebuena, siesta y después de Navidad con cuenta regresiva). Nochebuena cerca de Argentina.
  - **Pantallas**: 320, 390, 768 y 1440 sin desborde; botones de 44 px o más; lo que hay que tocar queda dentro de la pantalla.
  - **Tacto y movimiento reducido**: con movimiento reducido, la cámara no se desliza.
  - **Privacidad**:
    - `navigator.geolocation` y `permissions.query` espiados: 0 llamadas;
    - ninguna petición a otros sitios;
    - en el navegador solo queda la marca (más las preferencias de sonido), y el país no se guarda.
  - Consola sin errores.
- Peso medido en el build de producción, a 390, primera visita, sin caché:

  | Página | Peso | Archivos |
  | --- | --- | --- |
  | Inicio | 371 KB | 10 |
  | Carta | 918 KB | 23 |
  | Mapa cerrado | 591 KB | 14 |
  | Portada del mapa | 713 KB | 14 |

  **Ningún PNG**: los 75 originales no se publican.
- Arreglos que salieron de las pruebas:
  - el saludo a tu país no pasaba nunca a la novedad del día (comparaba objetos que se rearman en cada render);
  - en "Estacionar", a 390, el primer reno quedaba al borde de la pantalla, así que se recentró la cámara;
  - la toma de afuera de la oficina quedaba invisible pero presente, y ahora se oculta del todo.

Pendiente:
- **No se probó en celulares físicos**: solo emulación en Chromium (Playwright), con viewport móvil y tacto.
- No hay voces grabadas ni música propia (guion listo en `docs/CARTA-GUION-VOZ.md`).
- No hubo pasada con lector de pantalla: se verificaron nombres accesibles, foco y teclado.
- Las poses nuevas de Work se usan tal cual; Work recomienda una pasada de arte en manos y líneas.

# Evidencia de QA: 5 de diciembre de 2026 (v0.8.0, firma, buzón mágico, narración y sonido)

Capturas en `qa/screenshots/carta/` (las del buzón son `5a`, `5b` y `5c` a 390, y `5-buzon-reducido-390`).

- Comando: `npm run check` (lint, build, `test:smoke` en 6 viewports y `test:carta` en 4). Pasó completo. En una primera corrida, `test:smoke` (juego 1, que no se tocó) falló una vez esperando que se quedara quieto el botón animado "Probá otra locura"; solo y en la corrida siguiente pasó.
- Carta (`tests/carta.mjs`):
  - Firma con nombre (390 y 1440: "Lupe"), sin nombre (320) y con algo que parece HTML (768: `<i>Tomi</i>` queda literal, sin crear elementos). Verifica el remitente del sobre, la frase de Papá Noel al recibirla, la frase final, que la firma se mantenga en "Escribir otra carta" y se borre en "Volver al inicio", y que no quede en `localStorage`/`sessionStorage`.
  - Buzón (nena, 390): cuenta los sobres visibles en cada paso (1 al llegar, 1 al estirarse, 1 entrando por la ranura, 0 adentro y 1 al salir volando). Mide el traspaso puño → ranura (menos del 8 % del alto del chico) y comprueba que el chico ya no tiene el sobre mientras entra.
  - Viaje: Pausa congela la toma (el subtítulo no cambia en 4,5 s) y Seguir continúa. Subtítulos nuevos en cada toma.
  - Sonido: antes del primer toque no hay contexto de audio. Después, la música y el sonido general se apagan por separado (con todo silenciado, la música no se puede prender) y no hay voz sin archivos de voz. Los subtítulos siguen con el sonido apagado.
  - Teclado (firma con Enter, sin cambiar de escena), movimiento reducido (buzón en postales, final con el nombre) y tacto: la firma recibe el foco, queda a la vista y su letra es de 16 px o más.
  - Sin peticiones a otros sitios en todo el recorrido.
- Revisión visual: buzón en láminas por tiempo con el nene a 390 y la nena a 1440 (caminata, saludo, puño en la ranura, entrada, brillo, campanita, despegue); firma a 320 y 390; sobre "De: Lupe"; finales con y sin nombre.

Pendiente:
- No se probó en celulares físicos (solo emulación en Chromium). El teclado virtual no se puede emular: se verificó foco, visibilidad del campo y tamaño de letra.
- No hay voces grabadas: el camino de reproducción de voz (archivo, ducking, corte al cambiar de escena) está hecho pero no se escuchó con archivos reales.
- La música sintetizada se revisó por estado (`__cartaAudio`), no escuchándola en un celular.
- No hubo pasada con lector de pantalla.

# Evidencia de QA: 5 de diciembre de 2026 (v0.7.0, auditoría de Work)

Capturas en `qa/auditoria-work/` (antes y después a 1600 × 883, láminas por beat a 1440, recepción del sobre cuadro por cuadro, trineo A/B/C y cuento).

- Comando: `npm run check` (lint, build, `test:smoke` en 6 viewports y `test:carta` en 4).
- Juego 1 (`tests/smoke.mjs`):
  - START → historia. A 390 verifica que el primer momento **no avanza solo** después de 4,5 s, que "Siguiente" se marca cuando el texto espera y que al tocarlo cambia.
  - "Saltar historia" lleva a las decisiones. Cada una de las 6 decisiones se recorre con "Siguiente" hasta su final (con los títulos nuevos).
  - Cuenta un Papá Noel principal y su copia delantera en la chimenea. Teclado con movimiento reducido (Enter sobre "Siguiente"), tacto con "Saltar escena", persistencia y clips de poses.
- Carta (`tests/carta.mjs`):
  - Cuento en dos viñetas que no avanza solo (5 s de espera), "Siguiente", "¡Escribir mi carta!" y "Saltar cuento".
  - En la casa: el sobre aparece en `notice` mientras Papá Noel sigue en "espera"; hay un solo sobre en cada paso; la hoja sale del sobre abierto antes de la pose de lectura.
- Revisión visual:
  - 6 secuencias completas en láminas a 1440 (`secuencia-*.jpg`).
  - Historia a 390 y 1440.
  - Finales pelopincho y amoladora a 390 y 1440: apoyo, sombra de contacto y oclusión.
  - Chimenea en primer plano (`despues-chimenea-zoom.jpg`) y los momentos de susto sin piernas flotando (`chimenea-susto-sin-piernas-1440.jpg`).
  - Carta: recepción cada 250 ms a 390 y cada 300 ms a 1440, la hoja saliendo del sobre, trineo en las pasadas A, B y C, cuento a 390 y 1440.

Pendiente:
- No se probó en celulares físicos (solo emulación de viewport y tacto en Chromium).
- No hubo pasada con lector de pantalla.
- La animación del trineo y el forcejeo en la chimenea se revisaron en cuadros congelados y en el navegador de escritorio; no se midió el rendimiento en un celular de gama baja.

# Evidencia de QA: 5 de diciembre de 2026 (v0.6.0, gameplay, continuidad y ritmo)

- Comando: `npm run check` (lint, build, `test:smoke` en 6 viewports y `test:carta` en 4). Pasó completo.
- Juego 1:
  - El smoke test ahora recorre START → intro breve. A 390 verifica que una frase sigue en pantalla después de 1,5 s y que "Siguiente" muestra la siguiente; en la presentación, que el diálogo no cambia antes de 2,5 s.
  - Después: "Saltear escena", las decisiones y el final.
- Carta:
  - El test recorre "Empezar" → intro → "¡Sí, vamos!".
  - Verifica **un solo sobre** en el ensobrado y en cada paso de la casa, que el sobre vuela, que se abre (`.env--open`) y que el globo de lectura sigue a los 4 s.
  - También verifica "Saltar al final".
- Revisión visual con láminas por beat (`?beat=<decisión>:N` y `?final=`):
  - Las 6 secuencias completas a 390.
  - Los 6 finales a 320, 768 y 1440.
  - En la chimenea (1440 y 390): panza bajo el labio, piernas por fuera del borde, forcejeo espejado sin salirse del caño.
  - Carta a 320, 390 y 1440: START, intro, ensobrado, envío, llegada en arco a la palma de Papá Noel, agarre, sostén con los pulgares encima, apertura, lectura y final.
- Ritmo comprobado jugando a 390: cada frase se leyó completa antes de cambiar; "Siguiente" no corta los vuelos.

Pendiente:
- No se probó en celulares físicos.
- No hubo pasada con lector de pantalla.
- Las mejoras que necesitan arte nuevo están listadas en `docs/HASTA-LAS-BOLAS.md` y `docs/CARTA.md`.

# Evidencia de QA: 5 de diciembre de 2026 (v0.5.0, poses tiernas en Tu carta a Papá Noel)

- Comando: `npm run check` (lint, build, `test:smoke` del juego 1 en 6 viewports y `test:carta`). Pasó completo.
- `test:carta`, además de lo de v0.4.0, verifica la actuación por estados:
  - Elegir: el chico elegido pasa a "¡elegido!".
  - Escribir: queda listo con el lápiz. Si se intenta avanzar sin texto, piensa. Al tipear, escribe. Su caja nunca tapa el área de texto.
  - Ensobrado: dobla, aparece el detalle del plegado, lo mete en el sobre y queda saludando con el sobre. Al mandar, el sobre sale volando de su mano y el chico mira al cielo.
  - Casa: Papá Noel estira la mano, agarra, sostiene, abre, lee (el globo muestra el texto escrito), se emociona, se pone feliz y saluda. En el final tiene las manos en el corazón, con el chico feliz sobre la tarjeta.
  - En cada escena: ninguna imagen rota.
- Juego 1: sus archivos no cambiaron respecto del checkpoint `79b36c0`. El motor compartido solo sumó cosas (anclas, `cycle`, fundido, motions nuevas) y el smoke test del juego 1 pasa.
- Teclado virtual simulado (390×460 con la carta enfocada): el texto queda visible y el chico no lo tapa.
- Auditoría del pack tierno en [`poses-tiernas/`](poses-tiernas/) (láminas, comparación de escalas, `audit.json`); la del pack de revisión 1, en [`poses/`](poses/).
- Capturas revisadas a mano:
  - [`screenshots/carta/`](screenshots/carta/) a 320, 390, 768 y 1440;
  - la tira completa del ensobrado y la de la casa a 390;
  - el instante en que Papá Noel atrapa la carta (el sobre cae sobre el dibujado en su mano);
  - la bienvenida con el duende asomado;
  - la escritura y el final en escritorio.
- Pesos: poses 2,0 MB (53 archivos, cargados por etapas); arte 363 KB; JS del juego ~21 KB gzip.

Pendiente:
- No se probó en celulares físicos. Faltan iOS Safari (`dvh`, teclado virtual real, audio) y un Android de gama baja para el viaje.
- No se hizo una pasada con lector de pantalla.

# Evidencia de QA: 5 de diciembre de 2026 (v0.4.0, NODO Arcade + Tu carta a Papá Noel)

- Comando: `npm run check`, que corre lint, build, `test:smoke` (juego 1, ahora en `/hasta-las-bolas/`) y `test:carta` (juego 2 y lobby). Pasó completo.
- `test:carta` cubre los viewports 320×640, 390×844, 768×1024 y 1440×900. En todos recorre bienvenida, elegir personaje, escribir y ensobrado, y llega al final; verifica que no haya desborde horizontal.
  - Al escribir comprueba texto, ideas que se suman, stickers que se pegan y se sacan, y que sin texto no se pueda avanzar.
  - A 390 px mira el viaje entero (las cinco tomas se encadenan solas), la carta en manos de Papá Noel con el texto escrito, "Escribir otra carta" (vuelve vacía y con el mismo personaje) y "Volver al inicio". En los demás tamaños saltea el viaje.
- También comprueba teclado, tacto, `prefers-reduced-motion: reduce` (sobre listo al instante, viaje como postales) y el lobby, que tiene 2 juegos jugables y lleva a `/carta/`.
- Privacidad: el test falla si hay cualquier petición fuera del propio sitio o si la carta queda en `localStorage`/`sessionStorage`. Pasó sin peticiones externas.
- Build de producción servida como estáticos (`vite preview`): `/`, `/carta/` y `/hasta-las-bolas/` responden con su propio `index.html`.
- Capturas en [`screenshots/carta/`](screenshots/carta/). Se revisaron a mano todas las escenas a 320, 390, 768 y 1440, cada toma del viaje y la calibración de párpados de Papá Noel, duende y reno.

Pendiente: dispositivos físicos (iOS Safari: `dvh`, audio, teclado virtual sobre la carta), lector de pantalla completo y rendimiento del viaje en un Android de gama baja.

# Evidencia de QA: 5 de diciembre de 2026 (v0.3.0, poses de la segunda etapa)

- Comando: `npm run check`, que corre lint, build y smoke test. Pasó completo. El smoke test levanta Vite propio en `127.0.0.1:5199` y usa el Chromium de Playwright.
- Viewports: 320×640, 390×844, 430×932, 768×1024, 1024×768 y 1440×900. En todos se verifica intro, cold open, mazo de 6 decisiones, una secuencia completa con onomatopeya, el final, el reinicio y que no haya desborde horizontal.
- A 390×844 se juegan las 6 decisiones hasta su final. Después se verifica que la colección marque las 6 y que persista tras recargar.
- Además: teclado (Enter sobre una tarjeta), tacto (`tap`), `prefers-reduced-motion: reduce` y consola sin errores.
- Clips de poses: en `?beat=perreo:1` todas las poses cargan y el perreo de Papá Noel alterna al menos dos poses.
- Escala: se revisaron las láminas `npm run art -- --lineup` de los 5 personajes y se corrigieron 5 poses (ver docs/ASSETS.md). Se revisaron a mano los 26 beats y los 6 finales a 390 px.
- Capturas en [`screenshots/`](screenshots/): intro por viewport, `decisiones-390`, `accion-390` y `final-1…6-390`. Se revisaron a mano la intro en 320, 390, 768 y 1440, beats congelados (`?beat=`) de cada decisión y los finales.
- Parpadeo recalibrado sobre las poses nuevas: Papá Noel idle y stuck, Amargo idle, Ramón idle y los chicos idle.

Pendiente: prueba en dispositivos físicos (iOS Safari en particular: `dvh`, audio y vibración), auditoría de accesibilidad completa con lector de pantalla y medición de rendimiento en un Android de gama baja.
