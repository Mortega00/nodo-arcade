# Packs originales de poses (fuera de Git)

Los PNG de `poses/` (45 MB, 84 archivos) y `poses-tiernas/` (27 MB, 54 archivos) no se versionan para no inflar el repositorio. En Git quedan solo sus `LEEME.md` y `manifest.json`.

- **Copia de resguardo:** `C:\NODO\_originales-arte\arcade\carta\poses\` y `...\poses-tiernas\`, verificada por SHA-256 contra estos archivos el 5 de diciembre de 2026.
- **Para regenerar los assets del juego:** copiá los packs de vuelta a `art/source/carta/` y corré `node scripts/prepare-art.mjs`. Los `.webp` que usa el juego ya están versionados en `src/games/carta/assets/`, así que el juego funciona sin los packs.
