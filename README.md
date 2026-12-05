# Papá Noel está hasta las bolas

Minijuego navideño, absurdo y muy argentino. 24 de diciembre, 38°, los renos de paro y Papá Noel atascado en la chimenea **de la parrilla**. Elegís cómo sacarlo (o cómo empeorar todo): 6 decisiones, 6 secuencias animadas, 6 finales con escenario propio. Firma: NODO.

## Ejecutar

```powershell
npm install
npm run dev        # http://127.0.0.1:5173/
```

## Comprobar

```powershell
npm run check      # lint + build + smoke test (el test levanta su propio servidor en :5199)
```

Atajos de QA por URL:

| URL | Qué hace |
| --- | --- |
| `?fase=elegir` | Salta directo al mazo de decisiones |
| `?beat=perreo:2` | Congela la escena en un beat (`intro:N` para el cold open) |
| `?final=amoladora` | Abre un final directamente |
| `?debug=ojos` | Muestra en rojo los párpados del parpadeo para calibrarlos |

Para empezar de cero (borrar finales vistos): `localStorage.removeItem('papa-noel-hasta-las-bolas:v1')` en la consola.

## Stack y decisión técnica

React 19 + TypeScript + Vite + CSS. **Sin Phaser, sin GSAP, sin Framer Motion.** No hay física ni bucle de juego. Es una puesta en escena por beats, y para eso alcanzan las transiciones CSS, keyframes y un director chico en React. El bundle es de ~87 KB gzip de JS. Las 50 poses de personajes pesan ~2,3 MB en WebP y se precargan en dos tandas.

## Arquitectura

```
src/
  game/
    types.ts         Contratos: estados de actuación, cues, beats, decisiones, finales
    script.ts        EL GUION: cold open + 6 decisiones (beats) + 6 finales. Acá se escribe contenido.
    useDirector.ts   Máquina de fases (intro → coldopen → choosing → action → ending) y avance de beats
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
  assets/            Arte procesado (lo que se publica)
art/source/          Originales en alta (no se publican)
scripts/prepare-art.mjs   Recorta, normaliza la escala por personaje, exporta WebP y escribe el manifest
```

### Cómo se escribe una escena

Un **beat** dice quién está, dónde, en qué estado, qué dice y qué pasa alrededor:

```ts
{
  id: 'patada', duration: 650, camera: 'action', bang: '¡PUM!', sound: 'kick', shake: true, flash: true,
  cast: {
    santa: { state: 'surprised', x: 52, y: 53, clip: 36, travel: 120 },
    nino:  { state: 'kick', x: 27, y: 5, travel: 140, ease: 'out' },
  },
}
```

- `x` / `y` en % del mundo (proporción fija 4:5; los pies se miden desde el piso).
- `travel` anima el cambio de marca. Si el personaje aparece por primera vez, entra desde fuera de cuadro.
- `arc` y `spin` hacen saltos parabólicos con giro. `clip` oculta el cuerpo desde abajo (chimenea, pileta, parapeto).
- `hold` le pone un accesorio (cartel de PARO, bidón, amoladora, chimenea de faja, churros…).

Sumar una decisión nueva significa agregar un objeto a `choiceList` en `script.ts`. La UI, la colección y el smoke test la toman solas, salvo por la lista de títulos del test.

Para integrar personajes nuevos, poses y animaciones, ver **[docs/ASSETS.md](docs/ASSETS.md)**.
