# NODO Arcade · ¿Dónde anda Papá Noel?

Assets nuevos para el universo infantil de **Tu carta a Papá Noel**. No se usan los personajes adultos del otro juego.

## Entrega

- `donde-anda-papa-noel/oficina/interior`: fondo estructural de 1920 × 1080, 12 objetos transparentes separados, capas alineadas 1920 × 1080 y una vista previa. Las puertas abierta/cerrada son estados alternativos. La capa `sobres-volando` es opcional y móvil.
- `oficina/exterior`: edificio de la misma arquitectura (techo rojo, puerta teal, luz cálida) en 1920 × 1080; la señal tiene un símbolo de sobre, sin letras.
- `planisferio`: mapa limpio, decoración opcional y preview 1920 × 1080.
- `taller`: fondo, trineo vacío, regalos, sacos y mesa separados, capas alineadas y preview 1920 × 1080.
- `poses-nuevas`: tres Papá Noel, dos duende y dos reno. Cada pose usa lienzo RGBA 1024 × 1024, centro x=512 y suelo y=974 cuando se apoya.
- `compartidos/aprobados-reutilizados`: copia de las poses y diseños ya aprobados que cubren el resto de las acciones; no fueron redibujados.

## Integración

Para escenas, superponer `fondo-estructura.png` y los PNG de `capas_alineadas` en el orden de `INVENTARIO.json`. Todas las capas alineadas comparten las dimensiones y el origen (0,0). Los PNG de `objetos` están recortados y sirven para moverlos con posición propia. No mostrar simultáneamente `puerta-cerrada` y `puerta-abierta`. Cada personaje debe conservar su PNG independiente para animarlo.

El planisferio es ilustrativo: las siluetas de los continentes son reconocibles, pero no representa fronteras ni una proyección exacta. Para que Argentina y otros países sean seleccionables, colocar una capa geográfica interactiva independiente en el juego y calibrarla con una cartografía real. No inferir latitud/longitud por píxeles de esta pintura.

## Revisión visual

Las escenas y poses nuevas se hicieron con referencias de los personajes aprobados. La generación ilustrada puede introducir pequeñas diferencias en manos, líneas o motivos de ropa; aprobar las vistas previas y retocar los sprites definitivos en una pasada de arte antes de producir animaciones extensas.
