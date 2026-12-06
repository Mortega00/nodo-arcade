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
