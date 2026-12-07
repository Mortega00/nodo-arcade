# Originales del pack "¿Dónde anda Papá Noel?" (Work)

Estos son los PNG que entregó Work para la v0.9, **sin tocar**. No se regeneran ni se redibujan: el juego usa versiones web que salen de acá.

- **Contenido**: `INVENTARIO.json` (orden de capas), `LEEME.md` (notas de Work), `donde-anda-papa-noel/` (oficina interior y exterior, taller, planisferio, poses nuevas) y `compartidos/aprobados-reutilizados/` (copias de poses ya aprobadas).
- **Copia de resguardo**: `C:\NODO\_originales-arte\arcade\donde-anda\` (la misma carpeta, completa).
- **Git**: los PNG están en `.gitignore` (`art/source/donde-anda/**/*.png`) porque pesan mucho. En el repo quedan este archivo, `INVENTARIO.json` y `LEEME.md`. Quien clone el repo y quiera regenerar las versiones web tiene que copiar los PNG desde la carpeta de resguardo.

## Cómo se generan las versiones web

```sh
node scripts/prepare-art.mjs --juego donde-anda
```

- **Escenas** (`src/polo/assets/escenas/{oficina,taller,exterior}/`): el fondo en WebP de 1920 px y cada capa recortada a su contenido, más un `manifest.json` con la posición de cada capa en el lienzo 1920 × 1080. Las capas se superponen en el orden de `INVENTARIO.json`.
- **Poses nuevas** (`src/polo/assets/poses/{papa,duende,reno}/`): recortadas con la misma caja por personaje y la misma escala que las poses de la carta, para que nadie cambie de tamaño al pasar de una pose a otra.
- **Planisferio** (`src/games/donde-anda/assets/`): solo como decoración (fondo de la portada y cielo del mapa). Como dice `LEEME.md`, la pintura no tiene una proyección real: el mapa jugable usa Natural Earth (ver `docs/DONDE-ANDA.md`).

Total exportado: ~1,35 MB en WebP. Cada juego carga solo lo que usa: ninguna página baja los 75 PNG.
