# Evidencia de QA — 4 de diciembre de 2026

- Proyecto local en `C:\NODO\arcade`, sin repositorio Git previo. Entorno: Vite en `http://127.0.0.1:5173/`, navegador Chromium de Playwright, ruta `/`.
- `npm run lint`: pasó.
- `npm run build`: pasó tras permitir al sandbox ejecutar el proceso local de `esbuild`.
- `npm run test:smoke`: pasó. Se verificaron pantalla inicial, cinco opciones, animación visible, cinco finales distintos y reinicio. Se revisaron 320×700, 390×844, 430×932, 768×1024, 1024×768 y 1440×900. No hubo desborde horizontal ni errores de consola capturados. Se probó Enter, interacción táctil y movimiento reducido.
- Capturas en [`screenshots/`](screenshots/). Se inspeccionaron visualmente inicio en 320, 390, 430, 768 y 1440 px, opciones y final en 390 px, y una animación en curso en 390 px. Se corrigió el recorte de las botas en móvil y se repitió la prueba.
- Pendiente: revisión manual en dispositivos físicos y una auditoría completa de accesibilidad. Las capturas y el smoke test no certifican esos aspectos.
