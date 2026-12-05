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
