# Publicar NODO Arcade

El sitio se aloja en Cloudflare Pages, que lo compila y publica solo a partir del repositorio de GitHub.

## Ramas

| Rama | Para qué | ¿Publica? |
| --- | --- | --- |
| `main` | Producción: lo que ve la gente | **Sí**, cada push despliega el sitio |
| `desarrollo` | Trabajo del día a día | No |
| Cualquier otra | Experimentos | No |

La regla está en Cloudflare: proyecto → **Settings** → **Build** → **Branch control**. La rama de producción es `main` y *Preview branch* está en **None**.

Configuración del proyecto: comando `npm run build`, carpeta de salida `dist`, sin variables de entorno. Si algún día hay un dominio propio, agregar `SITE_URL` (por ejemplo `https://juegos.ejemplo.com`) para la vista previa de WhatsApp.

## Actualizar el sitio

```powershell
git switch desarrollo
# ...cambios...
npm run check                 # lint, build y todas las pruebas: tiene que terminar sin errores
git add -A
git commit -m "Qué cambió"
git push                      # guarda en GitHub, todavía no publica

git switch main
git merge --ff-only desarrollo
git push                      # esto sí publica
git switch desarrollo
```

Uno o dos minutos después del push a `main`, el sitio queda actualizado. Para comprobarlo con las mismas pruebas, pero contra el sitio real:

```powershell
$env:NODO_URL = "https://nodo-arcade.pages.dev"
npm test
Remove-Item Env:NODO_URL
```

## Volver atrás

En Cloudflare: proyecto → **Deployments** → el despliegue anterior → **Rollback to this deployment**. Después conviene corregir en `desarrollo` y publicar de nuevo.

## Cómo funcionan las rutas

No es una SPA: cada juego tiene su propio HTML (`dist/carta/index.html`, etc.), así que **no hay reescrituras**. Cloudflare lleva `/carta` a `/carta/`. Una ruta que no existe muestra `public/404.html`: no borrarlo, porque sin ese archivo Cloudflare muestra el catálogo en cualquier dirección. Los encabezados están en `public/_headers`.

`/hasta-las-bolas/` se abre solo con el enlace directo: no aparece en el catálogo y lleva `X-Robots-Tag: noindex` para que los buscadores no lo muestren.

## Qué no se sube

- Los PNG originales de arte (ver `.gitignore`). Los respaldos están fuera del repositorio.
- `.env`, `.wrangler/`, `node_modules/` y `dist/`.

El sitio no tiene servidor propio ni analítica: las cartas y los nombres no salen del navegador.

## Imagen para compartir e íconos

`node scripts/prepare-share.mjs` los vuelve a generar en `public/` con el arte aprobado. WhatsApp guarda la vista previa un tiempo: un cambio de imagen puede tardar en verse.
