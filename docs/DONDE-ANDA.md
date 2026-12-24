# ¿Dónde anda Papá Noel? (juego 2 del catálogo infantil)

Escrito para quien sigue desarrollando el juego. Ruta: `/donde-anda/` · código: `src/games/donde-anda/` y lo compartido del Polo Norte en `src/polo/`.

Un mapa del mundo para chicos: elegís desde qué país nos acompañás, buscás a Papá Noel en el Polo Norte y entrás a ver qué está haciendo. Lo que pasa depende de la fecha (hora argentina). Tono tierno y rioplatense, con humor familiar. **No es un rastreador**: no hay GPS, ni ubicación del dispositivo, ni Google Maps.

## Cómo se abre

Se abre cuando la carta llega a la oficina de Papá Noel (juego 1, `/carta/`). En ese momento la carta guarda **una sola marca anónima** en el navegador: `localStorage['nodo-arcade:carta-enviada'] = '1'`. No se guarda el nombre, ni la carta, ni los deseos, ni el país.

- **Sin la marca**, `/donde-anda/` muestra una invitación ("Primero, una carta mágica") con dos caminos: "Escribir mi carta" (`/carta/`) y la **alternativa para familias** "Mandar un saludo mágico" (`/carta/?saludo=1`, que llega con un saludo ya escrito y no pide escribir nada).
- **Con la marca**, queda abierto también después de recargar o volver otro día.
- Para borrar la marca: borrar los datos del sitio en el navegador.

## Recorrido

| Pantalla | Archivo | Qué pasa |
| --- | --- | --- |
| Portada | `screens/Opening.tsx` (`Intro`) | Planisferio de Work de fondo, Papá Noel señalando el mapa y el reno mirándolo. Título, texto y "¡Vamos a buscarlo!" |
| País | `screens/CountryPicker.tsx` | "¿Desde qué país nos acompañás?": **Argentina destacada**, buscador (sin importar tildes ni mayúsculas: "mexico" encuentra México) y la lista de 196 países. "Prefiero ver el mundo entero" no elige ninguno. Solo país: nunca ciudad ni dirección |
| Mapa | `screens/WorldMap.tsx` | El país elegido se pinta de dorado con su marcador "¡Acá estás vos!" y la cámara lo centra. Arriba, la isla del Polo Norte con la oficina, el taller y la pista; la cara de Papá Noel marca dónde está hoy. Herramientas: "¿Dónde anda Papá Noel?", "Polo Norte", "Mi país", "Ver el mundo" y zoom. Subtítulo: primero el saludo a tu país, después la novedad del día |
| Visita | `visits/Visit.tsx` + `visits/specs.tsx` | Minijuego corto en el lugar: **llegada** (la cámara entra y alguien cuenta qué pasa) → **juego** (tocar cosas, cada toque con su reacción) → **final** (festejo, "Volver al mapa" o "Jugar de nuevo") |

**Polo Norte de lejos**: si los tres lugares quedan a menos de un dedo de distancia en pantalla, se juntan en un solo marcador "Polo Norte" con su nombre a la vista. Al tocarlo se abre la lista de destinos (oficina, taller y pista, con "Acá anda Papá Noel" donde corresponde). De cerca, cada lugar muestra su nombre debajo.

El mapa se mueve arrastrando (dedo o mouse), con la rueda, con las flechas y `+`/`−` del teclado (con el foco en el mapa) o con los botones. Cada lugar y marcador es un botón con nombre.

## Calendario (hora argentina)

`src/polo/calendar.ts` toma la fecha y hora de Argentina con `Intl` (zona `America/Argentina/Buenos_Aires`), aunque el dispositivo esté en otra zona.

| Etapa | Cuándo | Papá Noel está en | Novedad | Visita |
| --- | --- | --- | --- | --- |
| `cartas` | Del 7 de enero al 10 de diciembre | Oficina | "¡Che, mirá cuántas cartas llegaron hoy!" | **Cartas**: tocar los sobres que vuelan para llevarlos a la mesa del duende (5) |
| `regalos` | 11 al 17 de diciembre | Taller | "¡Hay un montón de regalos esperando su moño y su etiqueta!" | **Regalos**: cuatro cajas de cartón en el piso; cada toque envuelve esa misma caja con moño y etiqueta (4) |
| `trineo` | 18 al 22 de diciembre | Pista de los renos | "¡Los renos están practicando cómo estacionar el trineo!" | **Estacionar**: el reno trota hacia el trineo y hay que frenarlo sobre la marca del piso (3 intentos; cuentan los aciertos reales) |
| `listo` | 23 de diciembre y 24 hasta las 19 h | Taller | "¡El trineo está listo! Bueno... casi." | **El último regalo**: buscarlo entre escondites (algunos vacíos, con chiste) |
| `nochebuena` | 24 desde las 19 h hasta el 25 a las 6 h | De recorrido | "¡Ya salimos! Seguí el trineo por el recorrido mágico." | **Parada**: cargar de brillo el trineo tocando estrellas |
| `navidad` | 25 desde las 6 h | Oficina | "Volvimos a casa, y los renos se ganaron una buena siesta." | **Siesta**: bajar las luces de la guirnalda de a poquito |
| `descanso` | 26 de diciembre al 6 de enero | Oficina | "Faltan N días para la próxima Nochebuena." (cuenta regresiva real) | **Siesta** |

En las demás etapas, los otros lugares también se pueden visitar (con su visita de la etapa).

### Nochebuena: recorrido de fantasía

El trineo sale del Polo Norte el 24 a las 19 h (hora argentina) y vuelve el 25 a las 6 h. Recorre **regiones**, no ciudades, de este a oeste siguiendo la medianoche: islas del Pacífico, Oceanía, Asia, Europa, África, Sudamérica, Norteamérica y vuelta (`ROUTE` en `story.ts`). La posición del trineo sale de la hora, no de ningún dato real. Siempre se ve el cartel: "Es un recorrido de fantasía: no es la ubicación real de nadie y no usa GPS." Si el trineo pasa por el continente del país elegido, el mapa dice "¡Papá Noel está pasando cerca de {país}!".

## Geografía

- **Fuente**: Natural Earth, *Admin 0 – Countries*, escala 1:50m. **Dominio público** (sin atribución obligatoria; igual se cita en `docs/ASSETS.md`).
- **Script**: `node scripts/prepare-geo.mjs` lee `art/source/geo/ne_50m_admin_0_countries.geojson` (ignorado por git; se baja de naturalearthdata.com) y escribe `src/games/donde-anda/assets/paises.json`.
  - Proyección de Miller, de 90° N a 58° S (sin la Antártida), en un lienzo de 2000 × 1098.
  - Contornos simplificados (Douglas–Peucker, tolerancia 0,9 px). Pesa 150 KB, unos 55 KB comprimido, y se carga recién al llegar al mapa.
- **Elegibles**: países soberanos (196). Los territorios dependientes y las zonas en disputa se dibujan como tierra, sin nombre ni botón. Por ejemplo, las Malvinas se ven, pero no figuran como país aparte.
- `geo.ts` usa **la misma fórmula** que el script. La prueba compara un punto para que no se desalineen.
- El planisferio pintado por Work no tiene una proyección real (lo dice su `LEEME.md`). Por eso es solo decoración: el fondo de la portada y el cielo sobre el mapa.

## Privacidad

- No se llama a `navigator.geolocation` ni a la API de permisos. La prueba los espía y falla si se usan.
- No hay peticiones a otros sitios: el mapa, las fuentes y el arte se sirven desde el propio sitio. No hay analytics.
- En el navegador queda solo la marca anónima, más las preferencias de sonido de la carta (`nodo-carta-*`). El país vive en memoria y se olvida al cerrar.

## Sonido y voz

Reusa el audio de la carta (`src/games/carta/audio.ts`): efectos sintetizados, música suave, **nada suena antes del primer toque**. Todos los textos tienen subtítulo con quién habla. La voz es opcional: si se copia `src/games/carta/assets/voz/<id>.mp3`, suena. Las ids y textos están en [CARTA-GUION-VOZ.md](CARTA-GUION-VOZ.md#donde-anda). Hoy no hay voces grabadas.

## Cómo probar

| URL | Qué muestra |
| --- | --- |
| `/donde-anda/` | Cerrado si en este navegador no llegó ninguna carta; abierto si llegó |
| `/donde-anda/?abierto=1` | Abierto sin carta (**solo en desarrollo**, `npm run dev`; en el sitio publicado no hace nada) |
| `/donde-anda/?fecha=2026-12-14` | Simula una fecha (hora argentina). Ejemplos: `2026-12-07` cartas, `2026-12-14` regalos, `2026-12-20` trineo, `2026-12-23` listo, `2026-12-24T23:30` Nochebuena, `2026-12-25T15:00` Navidad, `2027-01-03` después de Navidad |

Prueba automática: `npm run test:donde-anda` (`tests/donde-anda.mjs`). Cubre:
- calendario, recorrido y proyección;
- cerrado y apertura con persistencia;
- país: buscar, marcar y centrar;
- cámara y teclado;
- las seis etapas con su visita completa;
- 320, 390, 768 y 1440;
- tacto y movimiento reducido;
- privacidad;
- consola sin errores.

Capturas en `qa/screenshots/donde-anda/`.

## Provisional

- Sin voces grabadas ni música propia (se usa la sintetizada de la carta).
- Las poses nuevas de Work (Papá Noel señalando, envolviendo y sentado; duende clasificando y llevando; reno descansando y mirando el mapa) se usan tal cual. Work avisó que pueden necesitar una pasada de arte en manos y líneas.
- Las paradas de Nochebuena comparten una sola escena (cielo, luna y la decoración de Work), con el nombre de la región. No hay arte por región.

## Correcciones de la auditoría de jugabilidad de Work (sobre v0.9.0)

Informe y capturas de Work en `auditorias/work-v0.9/`; comparativas antes/después en `qa/auditoria-work-v0.9/`.

- **Taller** (`visits/specs.tsx`, `visits/Visit.tsx`):
  - Los cuatro blancos son cajas de cartón **apoyadas en el piso** entre el duende y Papá Noel, sin flotar y con sombra.
  - Cada toque transforma **esa misma caja** en un regalo con moño y etiqueta. El nombre accesible cambia de "Caja sin moño ni etiqueta" a "Regalo listo, con moño y etiqueta", y el contador dice "N de 4 regalos listos".
  - La capa de Work con los regalos ya envueltos (`regalos`) no se usa en esta visita, porque contradecía la consigna. Sí se usa en "El último regalo".
- **Pista** (`visits/parking.ts`):
  - La marca está en el piso, justo delante del trineo, donde Work pintó al reno esperando.
  - El reno trota de derecha a izquierda. "¡Frená, reno!" (o tocar la escena) lo deja donde está, y se mide contra la marca: *Frenó antes*, *¡Justo!* o *Se pasó*. Si nadie lo frena, se pasa.
  - El contador muestra **Intento N de 3 · Aciertos: M**.
  - El final depende de los aciertos (0, 1, 2 o 3). Nunca se festeja como acierto algo que no lo fue.
  - Las vueltas duran 4,2 s, 3,6 s y 3,1 s, y la tolerancia es de ±70 unidades del lienzo.
  - Con movimiento reducido, el reno igual avanza, porque es el juego, pero sin el trote.
  - Al terminar el taller y la pista, el subtítulo sube para que el resultado quede a la vista.
- **Mapa** (`screens/WorldMap.tsx`): grupo "Polo Norte" y lista de destinos (ver arriba).
- **Pendiente, sin cambios en esta tanda:**
  - Work no marca como error el punto P2 sobre la claridad de la recompensa ("Hoy en el Polo Norte" frente a repetir las actividades), y sería una función nueva.
  - El taller y la oficina siguen usando escenarios interiores parecidos.
