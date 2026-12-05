# Papá Noel está hasta las bolas (juego 1)

Escrito para quien mantiene o amplía este juego. Ruta: `/hasta-las-bolas/` · código: `src/games/hasta-las-bolas/`.

Minijuego navideño, absurdo y muy argentino, para adolescentes y adultos. 24 de diciembre, 38°, los renos de paro (menos Ramón, que vino igual) y Papá Noel atascado en la chimenea **de la parrilla**. 6 decisiones, 6 secuencias animadas, 6 finales.

Flujo de una partida: **START** (título + "Comenzar") → **intro breve** (4 placas de narrador, se puede saltear) → **presentación del elenco** (solo la primera vez) → **decisiones** → secuencia → **final** → "Probá otra locura" vuelve a las decisiones, nunca a la intro.

Atajos de QA (sobre `/hasta-las-bolas/`):

| URL | Qué hace |
| --- | --- |
| `?fase=elegir` | Salta directo al mazo de decisiones |
| `?beat=perreo:2` | Congela la escena en un beat (`historia:N` para la intro breve, `intro:N` para la presentación) |
| `?final=amoladora` | Abre un final directamente |
| `?debug=ojos` | Muestra en rojo los párpados del parpadeo para calibrarlos |

Para empezar de cero (borrar finales vistos): `localStorage.removeItem('papa-noel-hasta-las-bolas:v1')` en la consola.

## Stack

React 19 + TypeScript + Vite + CSS. **Sin Phaser, sin GSAP, sin Framer Motion.** No hay física ni bucle de juego. Es una puesta en escena por beats, y para eso alcanzan las transiciones CSS, keyframes y un director chico en React. El JS propio del juego pesa ~17 KB gzip (React va aparte, compartido por todo NODO Arcade). Las 50 poses de personajes pesan ~2,3 MB en WebP y se precargan en dos tandas.

## Arquitectura

```
src/games/hasta-las-bolas/
  main.tsx / App.tsx   Entrada del juego (hasta-las-bolas/index.html)
  game/
    types.ts         Contratos: estados de actuación, cues, beats, decisiones, finales
    script.ts        EL GUION: cold open + 6 decisiones (beats) + 6 finales. Acá se escribe contenido.
    useDirector.ts   Máquina de fases (intro → story → coldopen → choosing → action → ending) y ritmo de cada beat
    progress.ts      Finales descubiertos, sonido y cold open visto (localStorage)
    sfx.ts           Efectos sintetizados con Web Audio + vibración
  characters/
    registry.ts      Elenco: poses (descubiertas por carpeta + manifest) y clips por estado
    Actor.tsx        Personaje en escena: posición, traslado, parábola, recorte, espejado, actuación
    ArtView.tsx      Reproduce un clip (poses apiladas, una visible) + parpadeo + placeholder
  scene/
    Stage.tsx        Cielo, cámara, temblor, flash, globos de diálogo y onomatopeyas
    Rooftop.tsx      Escenografía: terraza, parrilla, tanques, tendedero, pelopincho, playa de Mar del Plata
    Props.tsx        Utilería por beat: aceite, ventilador, parlante, chispas, contrato, confeti…
  ui/                HUD, mazo de decisiones, barra de guion, tarjeta de final, firma NODO
  styles/            ui.css (tokens + layout) · stage.css (escenario) · actors.css (actuación)
  assets/characters/ Arte procesado de los personajes (lo genera npm run art)
art/source/characters/  Originales en alta (no se publican)
```

### Cómo se escribe una escena

Un **beat** dice quién está, dónde, en qué estado, qué dice y qué pasa alrededor:

```ts
{
  id: 'patada', duration: 650, camera: 'action', bang: '¡PUM!', sound: 'kick', shake: true, flash: true,
  cast: {
    santa: { state: 'struggle', x: 52, y: 50, chimney: true, z: 7 },
    nino:  { state: 'kick', x: 27, y: 5, travel: 140, ease: 'out' },
  },
}
```

- `x` / `y` en % del mundo (proporción fija 4:5; los pies se miden desde el piso).
- `travel` anima el cambio de marca. Si el personaje aparece por primera vez, entra desde fuera de cuadro.
- `arc` y `spin` hacen saltos parabólicos con giro. `clip` oculta el cuerpo desde abajo (pileta, parapeto).
- `chimney: true` mete al personaje **dentro** de la chimenea (ver abajo). Reemplaza al viejo `clip: 36`.
- `hold` le pone un accesorio (cartel de PARO, bidón, amoladora, chimenea de faja, churros…).
- `caption` (narrador) y `say` (diálogo) se muestran juntos en la barra; `pause` agrega el silencio del remate.
- `duration` es la duración de la **acción**: el director la estira si hace falta leer (ver "Ritmo").

Sumar una decisión nueva significa agregar un objeto a `choiceList` en `script.ts`. La UI, la colección y el smoke test la toman solas, salvo por la lista de títulos del test.

Para integrar personajes nuevos, poses y animaciones, ver **[ASSETS.md](ASSETS.md)**.

## Chimenea: Papá Noel adentro, no detrás

Antes, la parrilla entera se dibujaba encima de Papá Noel y el cuerpo se cortaba con una línea recta: parecía una figura pegada detrás de un rectángulo. Ahora hay tres capas:

1. **Parrilla** (z 6): caño, remate y boca oscura.
2. **Papá Noel** (z 7), en una capa del tamaño del mundo (`.actor-layer.is-chimney`) con una **máscara fija al mundo**: oculta solo lo que queda por debajo de la boca (y ≈ 62) y **entre las paredes del caño** (x 43–61). Las piernas que cuelgan por fuera del borde siguen visibles.
3. **Labio delantero** (z 8, `ParrillaFront` en `Rooftop.tsx`): la mitad de adelante del remate, con sombra de contacto sobre la panza y polvillo de ladrillo cuando patalea.

La pose "atascado" trae su propio aro de chimenea, del mismo ancho que la boca (12,5 % del mundo). Se alinea con la boca real (`dx`/`dy` en `registry.ts`) y el espejado del forcejeo gira sobre el centro del aro (`pivot`), así la panza nunca se sale del caño. Como la máscara está fija al mundo y no al personaje, Papá Noel puede patalear, sacudirse o salir volando sin que el corte lo acompañe. Al salir, la máscara se suelta con un retraso del 40 % del viaje, así las piernas no aparecen de golpe.

## Ritmo de diálogos

`src/arcade/dialogue.ts` (compartido con la carta) calcula cuánto tarda en leerse un texto: `900 ms + 55 ms × carácter`, con un mínimo de 1,9 s y un máximo de 7 s. El director (`timingOf` en `useDirector.ts`) hace durar cada beat **lo más largo** entre:
- la acción escrita (`duration`);
- la lectura de narración y diálogo juntos;
- el viaje más largo de los personajes (la "animación importante");

y le suma la `pause` cómica.

- **Siguiente** adelanta el beat, pero si una animación importante sigue en curso espera a que termine. Nunca corta un vuelo a la mitad.
- **Saltear escena** (o **Saltear intro**) va directo al final de esa escena.
- Con movimiento reducido, la lectura nunca se acorta: solo se acorta la acción.

Se ajustó jugando en 390 px, leyendo cada frase completa. Ejemplos: "¡Firmo lo que sea!" dura 1,9 s; "¿¡Quién le pone chimenea a una parrilla, por favor!?" dura 3,8 s; la presentación de los pibes (narración más diálogo) dura 5,4 s más 0,3 s de pausa.

## Voces

| Personaje | Cómo habla | Ejemplo |
| --- | --- | --- |
| Papá Noel | Exagerado, quejoso, de barrio viejo | "¿¡Un cartel!? ¡Yo necesito una grúa!" |
| Ramón, el reno | Aliado: cansado, preocupado, medio frustrado, pero ayuda | "Jefe, los muchachos te mandan esto." · "Bueno. Al menos se refrescó." |
| El Amargo | El que hace las maldades: canchero, frases cortas, cero culpa | "Mezcla. Rinde más." · "Ponelo en turbo, campeón." |
| Juli | Mandona y futbolera | "¡Le pegamos de cachetada, como en el potrero!" |
| Tomi | Entusiasta, inventor, ingenuo | "Lo pongo en el 3 y sale solito." |

Ramón ya no es el que está de paro: es el único reno que vino y trae el cartel que le mandaron los demás. La decisión de la paritaria ahora es "Que Ramón negocie con los renos".

## Qué sigue necesitando arte

- **Papá Noel atascado mirando a cámara o hablando:** cuando dice algo desde la chimenea usa poses de cuerpo entero (sorprendido, asustado, festejo) recortadas por la máscara. Una pose "atascado hablando" y otra "atascado festejando", con el mismo aro, harían todo el tramo de la chimenea con dibujo propio.
- **Papá Noel adentro de la pileta:** usa la pose de pie, hundida hasta la cintura. Una pose "flotando relajado" haría mejor el final 01.
- **Ramón hablando por teléfono** (paritaria) y **Ramón con lumbago** (agarrándose la cintura): hoy son "quieto" y "agotado".
- **El Amargo bailando de verdad:** hoy alterna "bailar" y "festejar".
