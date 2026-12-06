# Papá Noel está hasta las bolas (juego 1)

Escrito para quien mantiene o amplía este juego. Ruta: `/hasta-las-bolas/` · código: `src/games/hasta-las-bolas/`.

Minijuego navideño, absurdo y muy argentino, para adolescentes y adultos. 24 de diciembre, 38°, los renos de paro (menos Ramón, que vino igual) y Papá Noel atascado en la chimenea **de la parrilla**. 6 decisiones, 6 secuencias animadas, 6 finales.

Flujo de una partida: **portada** (título + "START") → **historia corta** (4 momentos: el calor y el paro, el salto, ¡CLONC! en la parrilla, "¿Y ahora cómo carajo sacamos al gordo?"; con "Siguiente" y "Saltar historia") → **decisiones** → secuencia (preparación → ejecución → consecuencia → remate) → **final** → "Probá otra locura" vuelve a las decisiones, nunca a la historia.

En escritorio hay tres estados de pantalla: **A · elegir** (el mazo al costado), **B · historia/escena** (el mazo se retira y queda una tarjeta de diálogo angosta abajo a la derecha; el escenario se agranda) y **C · resultado** (la tarjeta del final, que se queda hasta que el jugador sigue). En celular la tarjeta de diálogo ocupa como máximo el 30 % de la altura, así los personajes no se achican.

Atajos de QA (sobre `/hasta-las-bolas/`):

| URL | Qué hace |
| --- | --- |
| `?fase=elegir` | Salta directo al mazo de decisiones |
| `?beat=perreo:2` | Congela la escena en un beat (`historia:N` para la historia corta) |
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
    script.ts        EL GUION: historia corta + 6 decisiones (beats) + 6 finales. Acá se escribe contenido.
    useDirector.ts   Máquina de fases (intro → story → choosing → action → ending) y estados acción/lectura
    progress.ts      Finales descubiertos y sonido (localStorage)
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
- `duration` es la duración de la **acción**. Si el beat tiene texto, después de la acción se queda quieto esperando "Siguiente" (ver "Ritmo").
- `soot: true` tizna al personaje (después de la parrilla); `shadow` fuerza o apaga la sombra de contacto (por defecto la tiene quien pisa el piso).

Sumar una decisión nueva significa agregar un objeto a `choiceList` en `script.ts`. La UI, la colección y el smoke test la toman solas, salvo por la lista de títulos del test.

Para integrar personajes nuevos, poses y animaciones, ver **[ASSETS.md](ASSETS.md)**.

## Chimenea: Papá Noel adentro, no detrás

La auditoría de Work marcó que Papá Noel parecía pegado **delante** de una chimenea plana. Ahora la boca es un agujero redondo con profundidad, y Papá Noel se arma con cuatro capas:

1. **Parrilla** (z 6): caño, la mitad de atrás del remate y la **boca** (elipse oscura con sombra interior). El agujero mide 124 × 18 unidades del dibujo (x 44,25–59,75 % del mundo, y ≈ 62,4): es más ancho que el aro que trae dibujado la pose, así ese aro nunca asoma por los costados.
2. **Papá Noel** (z 7), en una capa del tamaño del mundo (`.actor-layer.is-chimney`) con una **máscara fija al mundo** de 19 puntos: sigue el arco delantero de la boca y, más abajo, las paredes del caño. La panza se hunde en el agujero y nada del cuerpo se ve "a través" del ladrillo.
3. **Aro delantero** (z 8, `ParrillaFront` en `Rooftop.tsx`): la mitad de adelante del remate (banda de ladrillo + labio claro + borde), con **sombra de contacto** difusa sobre la panza y polvillo cuando patalea.
4. **Copia delantera** (z 9, `.actor-layer.is-chimney-front`, `data-copy="front"`): el mismo actor, recortado para mostrar solo lo que queda **fuera** de la columna del agujero y por debajo del 36 % del mundo. Brazos y piernas que se apoyan en el borde quedan por delante del aro, como si de verdad colgaran afuera.

**Una sola pose dentro de la chimenea.** Mientras `chimney` está activo, `Actor.tsx` usa siempre la pose "atascado" (hundida, piernas afuera), aunque el guion pida susto o sorpresa. La emoción la actúa la capa procedural (temblor, signos ¡!). Antes se usaban poses de cuerpo entero y las piernas quedaban flotando arriba del borde.

**Forcejeo sin perder el ancla.** `motion--struggle` (1,03 s) hace un ciclo de esfuerzo (agacharse, empujar hacia arriba, ceder) que se mueve como mucho un 4,5 % y nunca se espeja. Antes el espejado hacía saltar la panza de un lado al otro de la boca. Al salir, la máscara se suelta con un retraso del 40 % del viaje.

## Consecuencias visuales

- **Tizne:** después de la parrilla, Papá Noel queda tiznado (`soot`): un filtro más oscuro y sepia sobre la pose, manchas y una bocanada de humo.
- **El botín:** El Amargo se escapa por el parapeto con una bolsa de la que asoman los chorizos (`hold: 'loot'`), bien visible en el final 02.
- **Ramón como aliado:** se preocupa ("¿Jefe? ¿Respira?"), ayuda ("Quieto, jefe. Primero te saco eso y después festejamos") y termina agotado. No festeja los desastres.
- **Sombras de contacto:** cada personaje que pisa el piso proyecta una sombra elíptica, así nadie flota. La pileta, la chimenea y los vuelos la apagan.

## Ritmo de diálogos

La auditoría pidió que **ninguna frase se vaya antes de que el jugador decida**. El director (`useDirector.ts`) separa dos estados por beat. No duplica temporizadores: hay uno para la acción y, solo en beats sin texto, uno para avanzar.

- **Acción:** dura lo que la animación escrita (`duration`) o el viaje más largo de los personajes. Mientras dura, nada la corta: "Siguiente" espera a que termine (`lock`).
- **Lectura:** si el beat tiene narración o diálogo, al terminar la acción la escena queda **quieta en una pose legible** hasta que el jugador toca **Siguiente**, que se marca con más fuerza (rojo, con un latido suave). Así acción y diálogo retoman juntos.
- Los beats **sin texto** (un ¡PUM!, un ¡PLOP!) avanzan solos después de su `pause` cómica. Son las pausas del chiste.
- **Saltar historia** / **Saltar escena** van directo a las decisiones o al final.
- Con movimiento reducido la acción se acorta (máximo 0,9 s) y la lectura sigue esperando al jugador.

`src/arcade/dialogue.ts` (tiempos de lectura) lo sigue usando la carta.

## Voces

Base editorial: la tabla de reescritura de la auditoría de Work. Humor por situación y personalidad; ningún insulto puesto porque sí.

| Personaje | Cómo habla | Ejemplo |
| --- | --- | --- |
| Papá Noel | Desesperado y agotado | "¡Ramón! ¡Hacé algo, que me estoy cocinando!" · "Traigan hielo. Y no es para el golpe." |
| Ramón, el reno | Aliado: cansado, preocupado, intenta ayudar | "¿Jefe? ¿Respira?" · "En el 3, sí. Más no, Tomi." |
| El Amargo | Malicioso, sobrador, quilombero | "Mezcla. Rinde más." · "Uh. Se me fue la mano." |
| Juli | Pícara, con iniciativa | "¿Y ahora cómo carajo sacamos al gordo?" · "Corréte, Ramón. Esto es tiro libre." |
| Tomi | Entusiasta, no mide consecuencias | "Le pego con la de afuera, como en el potrero." · "En el 3 lo levanta solito." |

Las seis mecánicas y los seis resultados no cambiaron. Cambiaron los títulos: "La metieron en la pelopincho", "Salió por abajo", "Paritaria en la terraza", "Próxima parada: la Bristol", "No era un rescate, era un baile" y "Te saco con chimenea y todo". La decisión de la paritaria ahora es "Arreglar con Ramón".

## Qué sigue necesitando arte

Pedidos a Work, en orden de impacto (todo lo de hoy funciona con lo que hay; esto lo haría mejor):

- **Papá Noel atascado con variantes de cara y brazos** (mismo aro y misma escala que "atascado"): asustado, hablando, festejando y empujando con los brazos sobre el borde. Hoy toda la emoción dentro de la chimenea la hace la capa procedural sobre un solo dibujo.
- **Papá Noel emergiendo del agua** (cabeza y hombros, con agua escurriendo) y **flotando relajado**: hoy es la pose "sorprendido/relajado" recortada a la altura del agua.
- **Papá Noel con la sección de chimenea en la cintura** (de pie, con la chimenea dibujada como parte del cuerpo): hoy la chimenea es un accesorio superpuesto.
- **Papá Noel tiznado**: hoy es un filtro sobre la pose normal.
- **Ramón hablando por teléfono** (paritaria) y **Ramón preocupado** (con las patas delanteras levantadas): hoy usa "quieto", "asustado" y "agotado".
- **El Amargo con la bolsa al hombro, escapándose** y **El Amargo bailando** (hoy alterna "bailar" y "festejar").
- **Temperatura interactiva** (termómetro, transpirar, abanicarse, tiritar): no se implementó. Quedó como experimento futuro, después de las prioridades de la auditoría.
