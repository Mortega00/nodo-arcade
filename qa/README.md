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
