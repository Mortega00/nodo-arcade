# Tu carta a Papá Noel: guion de voz en off

Para quien graba las voces y para quien las integra. El texto de cada línea es **exactamente** el que aparece en pantalla como subtítulo (fuente: `src/games/carta/narration.ts`). Si se cambia una frase, se cambia ahí y acá.

## Voces

| Voz | Quién habla | Dirección |
| --- | --- | --- |
| **Narradora** | Cuenta el cuento | Tierna y cercana, como alguien que le lee un cuento a un chico antes de dormir. Ritmo tranquilo, sonrisa en la voz, sin exagerar. Rioplatense suave (voseo natural, sin lunfardo). |
| **Papá Noel** | Él mismo, en su oficina | Cálido, expresivo y navideño. Voz grave y redonda, risa "jo, jo, jo" amplia pero amable (nunca burlona ni de villano). Habla con emoción genuina y con calma. |
| **Duende** | Los duendes de la oficina y del taller | Agudo, rápido y entusiasta, sin chillar. Rioplatense de barrio ("¡Che!"), siempre con cariño. |

Reglas:
- Las voces se graban con personas que dieron su autorización por escrito. **No se usan clonaciones ni imitaciones de voces de personas reales.** Si se usa una voz sintética, tiene que ser de un servicio con licencia de uso comercial, y queda anotada en `docs/ASSETS.md`.
- Papá Noel **nunca promete regalos** ni juzga lo que se pidió. Si en la grabación surge una improvisación, no se usa.
- Las frases con el nombre del chico no se graban (el nombre lo escribe cada chico): con firma, esas líneas se muestran solo como subtítulo. Sin firma, suena la variante general, que sí se graba.

## Formato de los archivos

- Un archivo por línea, con el nombre del **id**: `src/games/carta/assets/voz/<id>.mp3` (también sirven `.ogg` o `.m4a`).
- Mono, 44,1 o 48 kHz. Exportar en MP3 de 96 a 128 kbps (u OGG de calidad equivalente).
- Volumen parejo entre archivos: alrededor de −16 LUFS integrados, pico máximo −1 dBTP.
- Sin música ni efectos en el archivo: la música y los efectos los pone el juego. Mientras suena una voz, la música baja sola.
- Silencio al principio y al final: 150 ms como máximo.
- Apenas se copia el archivo en la carpeta, el juego lo reproduce y aparece el botón de voz. No hace falta tocar código.

Las pausas se marcan así: **(·)** pausa corta, de unos 300 ms; **(··)** pausa larga, de unos 700 ms. Los "…" del texto también son una pausa breve con suspenso.

## Guion

### 1. Bienvenida: el cuento (dos viñetas, cada una espera "Siguiente")

| id | Voz | Texto | Indicaciones |
| --- | --- | --- | --- |
| `bienvenida-1` | Narradora | Muy lejos de acá, (·) donde la nieve brilla de noche, (··) hay una casita con una luz siempre encendida. | Arranque de cuento, lento. "Siempre encendida", con calidez. |
| `bienvenida-2` | Narradora | Adentro, Papá Noel espera cartas. (··) Cada una le cuenta un deseo, (·) una alegría (·) o algo que alguien quiere compartir. | Enumeración suave, sin apuro. |

### 2. Ensobrado (cuando el sobre queda listo)

| id | Voz | Texto | Indicaciones |
| --- | --- | --- | --- |
| `sobre-listo` | Narradora | Tu carta quedó doblada, (·) guardadita (·) y con su sello de estrella. | Satisfacción tierna, como quien cierra un regalo. |

### 3. El buzón mágico

| id | Voz | Texto | Indicaciones |
| --- | --- | --- | --- |
| `buzon-camino` | Narradora | Con el sobre bien apretadito, (·) vamos hasta el buzón mágico. | Complicidad, como caminando al lado del chico. Suena mientras camina y mete la carta (unos 6 s). |
| `buzon-magia` | Narradora | El buzón se iluminó… (··) ¡tilín, tilín! (·) La magia ya empezó. | Asombro creciente. "¡Tilín, tilín!" cantadito, imitando la campanita. Suena el efecto de campana después. |
| `buzon-cielo` | Narradora | Y tu carta salió volando, (·) derechito al cielo. | Emoción y alivio. Subir un poco la energía en "derechito al cielo". |

### 4. El viaje (cada toma dura al menos lo que tarda la frase; se puede pausar)

| id | Voz | Texto | Indicaciones |
| --- | --- | --- | --- |
| `viaje-despegue` | Narradora | Allá va tu carta, (·) entre las estrellas. | Mirando hacia arriba. |
| `viaje-ciudad` | Narradora | Desde acá arriba, (·) las luces del barrio parecen chiquititas. | Asombro tranquilo. |
| `viaje-tierra` | Narradora | Cruza el mundo entero, (·) más rápido que un cometa. | Un poco más de velocidad y energía. |
| `viaje-polo` | Narradora | ¡Mirá! (·) Allá abajo está el Polo Norte. | "¡Mirá!" como quien descubre algo. |
| `viaje-aldea` | Narradora | Esta es la Ciudad de las Luces. (··) En esa casita espera Papá Noel. | Bajar la voz en la segunda frase, como contando un secreto. |

### 5. La oficina mágica de correspondencia (v0.9)

| id | Voz | Texto | Indicaciones |
| --- | --- | --- | --- |
| `oficina-llega` | Narradora | Tu carta llegó (·) a la oficina mágica de correspondencia. | Toma de afuera: la carta vuela hasta la puerta. Llegada con asombro. |
| `oficina-duende` | Duende | ¡Che, (·) mirá cuántas cartas llegaron hoy! | Voz aguda y entusiasta, con cartas en las manos. |
| `oficina-papa` | Papá Noel | Mmm… (·) esta va para el taller, (·) esta para los renos… | Sentado, concentrado, para sí mismo. |
| `casa-ve` | Papá Noel | ¡Oh! (·) ¿Qué es esa lucecita que viene para acá? | Curiosidad: levanta la vista del escritorio. |
| `oficina-recibe` | Papá Noel | ¡Jo, jo, jo! (·) ¡Pero qué alegría! (·) ¡Una cartita para mí! | El momento más importante. Risa amplia y emoción sincera. **Solo si el chico no firmó**. Con firma: "¡Una cartita de <nombre>!", solo como subtítulo. |
| `oficina-recibe-saludo` | Papá Noel | ¡Jo, jo, jo! (·) ¡Pero qué alegría! (·) ¡Me llegó un saludo mágico! | Igual, para el saludo mágico de las familias. |
| — | Papá Noel | «Querido Papá Noel: …» | Lee la carta. **No se graba**: es el texto de cada chico, solo como subtítulo. |
| `oficina-emocion` | Papá Noel | ¡Qué hermoso que me hayas escrito! (··) Voy a leer tus deseos con mucho cariño, (·) y acá en el Polo Norte los vamos a tener muy presentes. | Conmovido, más bajo. Sin prometer nada. |
| `oficina-emocion-saludo` | Papá Noel | ¡Qué hermoso que me hayan escrito! (··) Este saludo lo vamos a guardar con mucho cariño acá en el Polo Norte. | Igual, para la familia (plural). |
| `oficina-preparando` | Papá Noel | Con los duendes y los renos ya estamos preparando todo para Navidad. (·) ¡Nos vemos en Nochebuena para celebrar! | Antes de Nochebuena. Alegre, festejando. |
| `oficina-preparando-nochebuena` | Papá Noel | ¡Hoy es Nochebuena! (·) Los renos ya están listos y el trineo, cargado. (·) ¡Que tengan una noche hermosa! | 24 de diciembre desde las 19 h hasta el 25 a las 6 h. |
| `oficina-preparando-navidad` | Papá Noel | ¡Feliz Navidad! (·) Acá los duendes y los renos están de festejo, (·) y tu cartita llegó justo para celebrar. | 25 de diciembre. |
| `oficina-preparando-descanso` | Papá Noel | La Navidad ya pasó, (·) pero tu cartita me alegró muchísimo. (·) ¡Con ella ya empezamos a preparar la próxima! | Del 26 de diciembre al 6 de enero. |
| `oficina-mapa` | Papá Noel | Y mientras tanto, (·) ¿querés descubrir por dónde anda mi trineo? (··) ¡Te mando un abrazo navideño enorme! | Habla mirando al jugador. Es también el texto de la tarjeta final. |
| `oficina-mapa-nochebuena` | Papá Noel | Y ahora, (·) ¿querés descubrir por dónde anda mi trineo esta noche? (··) ¡Te mando un abrazo navideño enorme! | En Nochebuena. |
| `oficina-mapa-descanso` | Papá Noel | ¿Querés ver qué hacen los renos después de tanto viaje? (··) ¡Te mando un abrazo navideño enorme! | Después de Navidad. |

<a id="donde-anda"></a>
## ¿Dónde anda Papá Noel? (`/donde-anda/`)

Mismas voces (narradora, Papá Noel y duende). Las ids con `+` **no se graban**: llevan el nombre del país o un número que cambia; se muestran solo como subtítulo.

### Mapa

| id | Voz | Texto |
| --- | --- | --- |
| `pais-hola+nombre` | Papá Noel | ¡Hola, <país>! Desde acá en el Polo Norte te mando un saludo enorme. *(solo subtítulo)* |
| `pais-noche+nombre` / `pais-cerca+nombre` / `pais-gracias+nombre` | Narradora / Papá Noel | Variantes de Nochebuena y Navidad con el país. *(solo subtítulo)* |
| `mapa-cartas` | Duende | ¡Che, mirá cuántas cartas llegaron hoy! (·) Papá Noel está en la oficina. (·) ¿Lo ayudamos? |
| `mapa-regalos` | Duende | ¡Hay un montón de regalos esperando su moño y su etiqueta! (·) Papá Noel está en el taller. |
| `mapa-trineo` | Duende | ¡Los renos están practicando cómo estacionar el trineo! (·) Vamos a la pista. |
| `mapa-listo` | Papá Noel | ¡El trineo está listo! (·) Bueno... (··) casi. (·) Falta un regalito. (·) ¿Me ayudás a encontrarlo? |
| `mapa-nochebuena` | Papá Noel | ¡Jo, jo, jo! (·) ¡Ya salimos! (·) Seguí el trineo por el recorrido mágico. |
| `mapa-navidad` | Papá Noel | ¡Feliz Navidad! (·) Volvimos a casa, (·) y los renos se ganaron una buena siesta. |
| `mapa-descanso+dias` | Narradora | Los renos duermen la siesta en la oficina. Faltan <N> días para la próxima Nochebuena. *(solo subtítulo)* |

### Visitas (llegada → juego → reacciones → final)

| Visita | ids |
| --- | --- |
| Cartas | `visita-cartas-intro` (Duende) · `visita-cartas-juego` (Narradora) · `visita-cartas-1` a `-5` · `visita-cartas-fin` (Papá Noel) |
| Regalos | `visita-regalos-intro` ("¡Uy! A estos regalos les faltan el moño y la etiqueta.") · `visita-regalos-juego` · `visita-regalos-1` a `-4` · `visita-regalos-fin` |
| Estacionar | `visita-estacionar-intro` · `visita-estacionar-juego` · un resultado por intento: `visita-estacionar-antes`, `-justo`, `-paso` · un final según los aciertos: `visita-estacionar-fin-0` a `-fin-3` (antes: `-1` a `-3` y `-fin`, ya no se usan) |
| El último regalo | `visita-ultimo-intro` · `visita-ultimo-juego` · `visita-ultimo-no-1`, `-no-2` (escondites vacíos) · `visita-ultimo-si` · `visita-ultimo-fin` |
| Siesta | `visita-siesta-intro` · `visita-siesta-juego` · `visita-siesta-1` a `-3` (bajito, susurrado) · `visita-siesta-fin` |
| Parada de Nochebuena | `parada-juego` · `parada-1` a `-3` · `parada-fin` |

Los textos exactos están en `src/games/donde-anda/visits/specs.tsx` (y la voz que habla en cada uno). Dirección general: chistes de familia dichos con cariño, sin burla; la siesta, susurrada.

## Música

- Un archivo instrumental navideño, suave, en loop: `src/games/carta/assets/musica/fondo.mp3` (u `.ogg` / `.m4a`). Si está, reemplaza la cajita de música sintetizada.
- Debe ser una **composición original o una interpretación propia y autorizada** de un tema tradicional de dominio público (por ejemplo, "Jingle Bells", de 1857). **Nada de grabaciones comerciales sin licencia.** La licencia o la autorización se anota en `docs/ASSETS.md`.
- Mezcla sugerida: cajita de música, celesta, campanitas y pizzicato, de 85 a 100 BPM, sin voces. Loop sin corte, de 60 a 120 s.
- El juego regula el volumen por escena: muy baja mientras el chico escribe, un poco más alta en el buzón y en el viaje, y baja sola cuando hay voz.
