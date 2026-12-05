# NODO Arcade — auditoría creativa, visual y de gameplay

**Fecha:** 5 de diciembre de 2026  
**Alcance:** versiones servidas en `http://127.0.0.1:5174/hasta-las-bolas/` y `/carta/` en la pestaña local del usuario. Se jugaron las seis decisiones del primer juego y un recorrido completo del segundo, con repeticiones de la recepción. Se revisó una vista estrecha de ambas pantallas. **No se inspeccionó ni modificó el repositorio**; las soluciones técnicas son especificaciones para adaptar al código real. El servidor local fue accesible desde la pestaña conectada, pero no desde el entorno donde se escribió este informe.

## Cómo leer la evidencia

- **Comprobado:** ocurrió en la partida observada o figura en una captura.
- **Riesgo / inferencia:** la composición sugiere un problema, pero no se verificó cada fotograma o implementación.
- **Propuesta:** cómo debería resolverse; no describe un comportamiento ya existente.
- Capturas en `evidencia/` del paquete ZIP: `01-chimenea.jpg`, `02-final-pelopincho.jpg`, `03-final-amoladora.jpg`, `04-carta-editor.jpg`, `05-carta-sobre.jpg`, `06-carta-llegada.jpg`. Son capturas de la sesión a 2397 × 1323. El texto de la carta de prueba es inventado y no contiene datos personales.

## Prioridades

| Prioridad | Juego y escena | Hallazgo comprobado | Por qué corregirlo primero |
| --- | --- | --- | --- |
| P0 | Carta: recepción | El sobre viaja por el exterior; al entrar, la escena pasa a Papá Noel con un sobre pequeño ya entre las manos y luego una hoja. La trayectoria final y el momento exacto de agarre no se leen con claridad en el muestreo realizado. | El clímax de toda la experiencia es la entrega física. |
| P0 | Hasta las bolas: inicio | La cara y los brazos de Papá Noel sobresalen del borde, pero el cuerpo no parece ocupar el hueco de la chimenea; la bota derecha flota lateralmente. | Toda decisión depende de creer que está atascado. `01-chimenea.jpg`. |
| P0 | Hasta las bolas: finales 01 y 06 | En 01, Papá Noel se ve cortado a la altura del torso frente a la pelopincho; en 06, la pieza de ladrillo cubre el torso mientras los pies quedan delante de la boca encendida de la parrilla. | Son recortes que impiden entender el remate. `02-final-pelopincho.jpg`, `03-final-amoladora.jpg`. |
| P1 | Hasta las bolas: diálogos | Durante las secuencias, varias frases duran aproximadamente 0,5–0,9 s; hay botón **Adelantar**, pero no **Pausar** o **Siguiente** por frase. Los paneles finales sí permanecen. | La lectura queda supeditada a la velocidad de la animación. |
| P1 | Ambos: presentación | Hasta las bolas tiene título, sin menú arcade START ni historia secuenciada; Carta ya tiene título y botón, pero salta directamente a elegir personaje. | Falta el contexto narrativo solicitado al iniciar una nueva partida. |
| P2 | Carta: viaje | El sobre es reconocible de principio a fin, pero el tramo de globo/mapa y el acercamiento a la casa alternan gráficos planos con un escenario pintado; la escala cambia con la cámara sin una referencia constante. | Resta sensación de un único trayecto. |
| P2 | Hasta las bolas: coherencia actoral | En el final 06 Ramón celebra junto al Amargo mientras Papá Noel queda entre escombros y fuego; en el 03 sí aparece exhausto. | Ramón debe apoyar a Papá Noel, con reacciones distintas según lo que pase. |

# 1. Papá Noel está hasta las bolas

## 1.1 Chimenea y profundidad — P0

**Comprobado:** pantalla de elección, `01-chimenea.jpg`: hay un hueco oscuro en la parte superior, pero Papá Noel se recorta con un borde casi horizontal al nivel de la barba y la bota derecha queda afuera hacia su derecha. La forma del personaje no se prolonga dentro del conducto. El aro tapa una parte del cuerpo sin transmitir compresión ni contacto. En la imagen inicial, la parrilla del primer plano y la chimenea superior comparten el eje, pero la postura no explica dónde están caderas y piernas.

**Resultado buscado:** cabeza, hombros y antebrazos arriba; pecho comprimido contra la abertura; cintura y piernas realmente dentro del conducto, ocultas de modo continuo. Una bota puede asomar sobre el aro, pero debe estar articulada con la cadera y apoyar sobre un borde lateral. La mirada alterna entre la abertura y quien propone la solución. Cada intento de salir desplaza primero hombros y sombrero, produce un pequeño rebote de compresión y vuelve al mismo punto de anclaje.

**Capas, de atrás hacia adelante:** cielo y edificios → espalda/piernas del personaje dentro del conducto, recortadas por máscara del hueco → pared interior sombreada → cabeza/pecho/brazos visibles → sombra de contacto inmediata → **aro frontal** de ladrillo que tapa la intersección del cuerpo. No poner el sprite completo detrás de toda la chimenea: usar dos capas del personaje o una máscara localizada, no un `overflow: hidden` del escenario completo. La sombra interior debe seguir la silueta y oscurecer solo el tramo sumergido; una sombra corta bajo codos y guantes vende el peso. La vista previa aceptable muestra claramente en qué dirección entran las piernas.

**Técnica sugerida:** un `anchor` fijo en el centro de la boca, máscara ovalada para la sección que entra, capa frontal del aro separada, coordenadas de botas relativas a cadera. Secuencia de esfuerzo 0,18 s anticipación hacia abajo, 0,35 s tirón, 0,15 s bloqueo, 0,35 s asentamiento. Los brazos reaccionan con un pequeño desfase respecto del torso. Si el asset `stuck.webp` es una sola ilustración, el recorte básico y el aro son código; la postura convincente de caderas/botas y la mirada necesitarán variantes separadas o recorte/rig de la ilustración original.

## 1.2 Revisión de las seis ramas

| Decisión observada | Resultado observado | Diagnóstico visual y actoral | Corrección de puesta en escena |
| --- | --- | --- | --- |
| 01. Pibes a patadas | **Golazo a la pelopincho.** Los chicos festejan, Ramón festeja y Papá Noel queda cortado junto a la pileta. | P0. Su cuerpo termina por delante del borde de terraza pero el recorte horizontal queda lejos de la superficie del agua. El texto dice que cayó de cabeza en la pileta; la pose visible muestra su cabeza afuera. | Mostrar trayectoria desde boca de chimenea hasta **centro de la pelopincho**; splash tapa el cuerpo durante el impacto; después Papá Noel emerge con cabeza y hombros sobre el agua, borde de pileta delante del torso, reflejo y gotitas. Chicos celebran el tiro; Ramón primero se asusta y recién después se alivia. |
| 02. Aceite del Amargo | **Navidad a la parrilla.** Papá Noel aparece entero sobre el fuego, mareado; Amargo huye con la bolsa. | P1. La pose está por encima de la parrilla, pero los pies quedan visualmente sobre la zona de brasas sin un plano de apoyo; el personaje reacciona con mareo y no con urgencia por salir. | Mostrar descenso dentro del tubo y una caída sobre bandeja/sector apagado de la parrilla; que salte enseguida hacia el piso, dejando hollín. El Amargo oculta los regalos y escapa mirando atrás; Ramón corre a ayudar. No convertir el fuego en celebración. |
| 03. Negociar con Ramón | **Paritaria histórica.** Papá Noel festeja con el papel; Ramón aparece abatido. | P2. La expresión cansada de Ramón sí funciona. Falta leer la unión física entre sus astas/arnés y Papá Noel antes de que salga, y el papel parece un premio instantáneo. | Tirón con soga o agarre visible, tensión antes del `PLOP`, aterrizaje con apoyo de pies. Mostrar firma después del rescate; Ramón se sienta agotado, Papá Noel agradece sin saltar de alegría ignorándolo. |
| 04. Ventilador industrial | **Expreso a Mar del Plata.** Corte a playa con Papá Noel celebrando y churro. | P2. El destino se entiende; en la captura final no hay hundimiento en piso. El salto entre salida violenta y comodidad playera necesita un beat de llegada. | Silueta pequeña que cruza cielo → aterrizaje en arena → pausa con arena/hollín → recién entonces descubre el churro. Antes de prenderlo, Ramón intenta frenar el turbo y El Amargo lo sube. |
| 05. Perreo | **Perreo hasta el 25.** Chicos, Papá Noel y Amargo bailan; Ramón parece incómodo a la derecha. | P2. El Amargo baila a pesar de su negativa, buen remate potencial. El cambio de tarde a noche y la salida de la chimenea requieren una causa visible. | Vibración progresiva del ladrillo al compás; una grieta y expulsión; Papá Noel aterriza sobre piso con sombra. Chicos inician la fiesta; el Amargo solo mueve un pie al principio y mira que nadie lo vea; Ramón cuida que Papá Noel no se caiga. |
| 06. Amoladora | **Rescate con obra incluida.** Ladrillos rotos, Amargo sonriente con herramienta; Papá Noel sonríe detrás de un bloque y los pies quedan ante el fuego; Ramón festeja. | P0. La mitad inferior del cuerpo y el bloque tienen un orden de capas incoherente; se percibe hundido dentro de la parrilla. Reacción de Ramón incompatible con el peligro. | Bloque de chimenea sostenido **alrededor de la cintura** del personaje, lejos del hueco de la parrilla; pies sobre piso con sombra. Si el bloque pesa, caderas y rodillas se inclinan. Ramón preocupado inspecciona a Papá Noel; Amargo orgulloso de la chapuza. Solo Papá Noel hace el remate sobre su nueva “faja”. |

**Regla transversal:** definir un `groundY` por escenario, un punto `feet` por pose y una sombra de apoyo debajo de cada personaje. En cada final comprobar tres fotogramas: impacto, primer frame del panel final y reposo a 5 s. Para entradas/salidas del conducto, no cambiar de `z-index` a mitad de un salto sin un frame de cruce que justifique la oclusión.

## 1.3 Ritmo y lectura — P1

Muestreo de DOM visible cada ~0,45–0,5 s, **tiempos aproximados**, sin usar “Adelantar”:

| Rama | Cambios observados desde el clic | Riesgo de lectura |
| --- | --- | --- |
| Aceite | Amargo `0,0–1,0`; Papá Noel `1,0–1,5`; `¡FIUUUU!` `1,5–2,0`; Amargo `2,0–3,0`; panel final ~`3,0 s`. | “¿Eso es aceite de girasol?” aparece ~medio segundo. |
| Ramón | Oferta de Ramón `0,0–0,9`; Papá Noel `0,9–1,35`; onomatopeyas `1,35–3,15`; panel ~`3,15 s`. | La oferta de ~13 palabras no tiene margen de lectura. |
| Ventilador | Tomi `0,0–0,9`; Amargo `0,9–1,35`; efectos `1,35–2,7`; panel ~`2,7 s`. | El segundo diálogo dura ~medio segundo. |
| Perreo | Juli `0,0–0,9`; sonido `0,9–1,8`; Amargo `1,8–2,25`; final ~`3,6 s`. | El chiste del Amargo desaparece antes del remate visual. |
| Amoladora | Amargo `0,0–0,9`; Papá Noel `0,9–1,35`; corte y segunda frase hasta ~`2,7`; panel ~`2,7 s`. | Se oye/lee el remate antes de ver el estado final de la “faja”. |
| Pibes | Se vio al empezar “Juli: ¡Con la de afuera, como en el potrero!” y se llegó al panel final. | No se cronometró cada frase de esta rama: medirla en la próxima pasada. |

**Decisión de diseño:** cuando aparece una frase, pausar el avance de la acción en una pose legible. Ofrecer **Siguiente** en cada frase y **Saltar escena** separado; mantener “Adelantar” solo si su conducta es clara. Como opción predeterminada, avanzar solo en golpes visuales sin texto; cada diálogo permanece hasta acción del usuario. Si se mantiene reproducción automática, probar inicialmente `max(2,8 s, 0,30 s × palabras + 1,2 s)` con mínimo 0,8 s de respiro tras el remate, y permitir “Pausar” y velocidad lenta. Estas duraciones son punto de partida para pruebas con personas, **no** una regla de WCAG. Los paneles de final ya persisten: conservarlo.

**Sincronización concreta:** anuncio de intención → anticipación corporal → contacto con objeto/otro personaje → efecto → 0,5–0,8 s de reacción silenciosa → remate → panel de final. Nunca cubrir la acción principal con el panel antes de completar el apoyo y la reacción. Suspender temporizadores y animaciones juntas al pausar; reanudar desde el mismo beat.

## 1.4 Reescritura lista para adaptar a las seis mecánicas

La formulación siguiente **es propuesta nueva**, no transcripción. Mantiene los seis verbos del juego, el accidente y el destino de cada rama. Juli tiene iniciativa y picardía; Tomi prueba cosas sin medir consecuencias; el Amargo sabotea y presume; Ramón ayuda aun cansado; Papá Noel está desesperado hasta que puede aflojar.

| Nº | Tarjeta de decisión propuesta | Diálogos en secuencia | Título y cierre propuestos |
| --- | --- | --- | --- |
| 01 | **Que los pibes prueben un tiro** · “La pelota, la chimenea y una idea bastante mala.” | Juli: “¿Y ahora cómo carajo sacamos al gordo?” / Tomi, acomodando la pelota: “Con la de afuera. Corréte, Ramón.” / Papá Noel: “¡La cabeza no, pibe!” / *Golpe, silencio, splash.* Ramón: “¿Respira?” Papá Noel, desde el agua: “Traigan hielo. Y no es para el golpe.” | **La metieron en la pelopincho.** “Los chicos gritaron gol. Papá Noel pidió un fernet sin levantarse del agua. Ramón pidió que la próxima prueben con una escalera.” |
| 02 | **Dejar que el Amargo traiga aceite** · “Dice que así sale. Nadie le preguntó para qué sirve el bidón.” | Amargo: “Quedate quieto, gordo, que tengo una idea.” / Papá Noel: “Eso no será aceite de cocina, ¿no?” / *Deslizamiento hacia abajo.* Amargo: “Ah, mirá. Servía.” / Papá Noel, tiznado: “Ramón, apagá eso. Y agarrá mi bolsa.” | **Salió por abajo.** “El Amargo se llevó los regalos mientras todos miraban la parrilla. A Papá Noel lo rescataron con una espátula y bastante mala cara.” |
| 03 | **Arreglar con Ramón** · “Sin aguinaldo, el reno no tira.” | Ramón: “Te saco, pero después hablamos del 25.” / Papá Noel: “Te doy el franco. ¡Primero tirá, Ramón!” / *Tirón; los dos caen al piso.* Ramón, sin aire: “Lo del aguinaldo también, gordo.” / Papá Noel: “Sí, sí. Pasame algo para firmar.” | **Paritaria en la terraza.** “Papá Noel salió. Ramón consiguió el franco y se quedó sentado diez minutos mirando la nada.” |
| 04 | **Prender el ventilador en tres** · “El Amargo ya encontró el botón turbo.” | Tomi: “En tres lo levanta.” / Ramón: “En tres, sí. Más no.” / Amargo, moviendo la perilla: “Uh, se me fue la mano.” / Papá Noel: “¡BAJEN ESO!” / *Despegue; silencio; corte a la Bristol.* | **Próxima parada: la Bristol.** “Apareció en Mar del Plata sin trineo, sin mapa y con arena hasta en la barba. Preguntó dónde vendían churros.” |
| 05 | **Poner un perreo** · “Si sale, sale bailando.” | Juli: “Poné ese tema, que el gordo ya se mueve.” / Papá Noel: “No me muevo, ¡estoy tratando de salir!” / *La chimenea vibra y lo escupe.* Amargo: “Yo no bailo.” / Tomi: “Tenés el pie al ritmo hace veinte minutos.” | **No era un rescate, era un baile.** “Los chicos siguieron hasta tarde. Papá Noel se sentó a recuperar el aire. Del Amargo hay un video moviendo la cintura que él niega.” |
| 06 | **Darle la amoladora al Amargo** · “Asegura que corta por la línea. No dibujó ninguna.” | Amargo: “Ramón, dale, no te hagas el boludo. Sostené acá.” / Ramón: “Esperá. ¡Todavía está el gordo adentro!” / Papá Noel: “¡No cortes para este lado!” / *CRAC; cae la sección de ladrillos.* Papá Noel, mirándose: “Bueno… me marcó cintura.” / Ramón: “Te saco eso antes de que festejemos.” | **Te saco con chimenea y todo.** “El Amargo prometió volver a arreglar la parrilla. Papá Noel sigue esperando. Ramón ya escondió la amoladora.” |

**Ajuste editorial:** evitar que el panel de fin cuente un incidente distinto del que se mostró (especialmente pileta, parrilla y amoladora). La puteada funciona solo cuando revela desesperación, no como relleno de cada frase. Mantener las voces de cada personaje a lo largo de todos los finales.

## 1.5 Pantalla arcade y prólogo

**Estado actual comprobado:** título grande, texto que resume el problema y botón “Volver al quilombo”; luego se pasa a las seis opciones. Es una portada con información, pero todavía carece de la secuencia de **START → breve historia → control** pedida.

**Propuesta:** mantener el estilo de cómic colorido, el termómetro de 38° y la terraza. En portada, título centrado y pulsante con moderación, silueta de Papá Noel moviendo una bota desde la chimenea, botón primario **START**, opciones discretas “Sonido” y “Cómo se juega”. Al pulsar START en partida nueva: tres tarjetas/viñetas con botón **Siguiente** y **Saltar historia** siempre visible: (1) “24 de diciembre. 38 grados. Y los renos están de paro.” (2) *Papá Noel entra en la chimenea de la parrilla y se traba.* “Bueno. Ahora sí estamos hasta las bolas.” (3) Juli: “¿Y ahora cómo carajo sacamos al gordo?” → seis decisiones. El usuario que repite puede saltar el prólogo; el botón “Probá otra locura” vuelve directamente a las decisiones, sin repetirlo. No bloquear START detrás de una animación larga.

# 2. Tu carta a Papá Noel

## 2.1 Recorrido observado

Portada nocturna con título y “¡Quiero escribir mi carta!” → elección de nene o nena → carta editable con stickers (`04-carta-editor.jpg`) → plegado y sobre en la mano del personaje (`05-carta-sobre.jpg`) → sobre volando por ciudad, globo y nieve → Ciudad de las Luces y acercamiento a la puerta (`06-carta-llegada.jpg`) → interior con Papá Noel sosteniendo sobre, luego hoja y reacción tierna → cierre. Existe **Saltar el viaje** y la aclaración familiar de que el texto no se guarda ni envía. Se probó con texto ficticio. En el DOM del plegado hay tres representaciones del contenido, pero en la captura del estado listo solo se ve **un sobre**: esto **no prueba** duplicación visual. La observación de la entrega se hizo con capturas separadas; no se inspeccionó cuadro por cuadro el instante de contacto entre manos y sobre.

## 2.2 Continuidad y agarre — P0

**Comprobado:** el sobre de rayas que vuela por la ciudad es identificable, pero al pasar por puerta/interior aparece una representación mucho más pequeña y lisa entre las manos de Papá Noel. En una captura de recepción ya lo sostiene y en la siguiente lee una hoja. La bisagra visual del último vuelo hacia la mano y la transformación en hoja no queda suficientemente explícita. **No afirmar que hay dos sobres visibles simultáneos:** no se comprobó eso.

**Cadena propuesta de un solo objeto:**

1. Al plegar la carta, el papel editorial se reduce hacia la mano de la nena en un movimiento continuo. Al cerrar el sobre, la carta de papel deja de estar visible. El sobre hereda la misma escala en el punto de salida.
2. Guardar `letterId`, `phase`, `x`, `y`, `scale`, `rotation` y `carrier`. Solo una representación está visible salvo durante el *crossfade* de una transferencia controlada. Medir origen y destino con `getBoundingClientRect()` dentro del mismo sistema de coordenadas de escena; no interpolar píxeles de documento contra píxeles de un contenedor transformado.
3. En el exterior, conservar silueta, color, sello y rotación del mismo sobre. La escala solo cambia por una cámara/alejamiento comprensible. Último plano exterior: el sobre atraviesa la **puerta iluminada**, no una pared, luego corte por continuidad hacia una abertura interior equivalente.
4. En interior, Papá Noel **nota** el brillo y dirige ojos/cabeza hacia el origen. Pausa de 0,4–0,6 s; adelanta un pie y extiende brazos **antes** de que el objeto llegue. Trazo del sobre hacia un ancla `handSocket` situada entre ambas palmas; las palmas pasan delante del sobre en el frame de contacto. Desacelerar en los últimos 20 % de trayecto. El sobre queda unido a manos, sin teletransportarse.
5. **Agarre → abrir → extraer:** gesto de dedos que cierran, pausa de contacto 0,25 s; solapa se levanta; hoja sale de dentro y mantiene escala relativa; el sobre queda sostenido por una mano o se apoya en mesa; ojos bajan a la hoja. Reacción después de haberla leído, no al mismo tiempo que aterriza.

**Prueba de aceptación:** detener en 8 fotogramas clave (escritura, plegado, mano de nena, vuelo, puerta, mano de Papá Noel antes del contacto, agarre, lectura). En cada fotograma debe poder responderse “¿dónde está **esta** carta y quién la sostiene?”. Nunca deben verse dos sobres completos; la distancia entre sobre y palma debe llegar a cero antes de cambiar a `held`. En 390 px, los puntos deben mantenerse dentro del encuadre.

**Assets:** con los sprites actuales se puede animar posición del sobre y ocultar capas, pero la mirada, manos abiertas/cerradas, solapa levantada y extracción de hoja convincente piden nuevas poses o separar manos, ojos y sobre en capas. Conservar ilustración y paleta existentes.

## 2.3 Personajes y escenarios — P1/P2

- **Personaje que escribe:** la nena aparece junto al papel y luego con un sobre en la mano. El paso se entiende, pero el gran papel del escritorio se convierte en un sobre pequeño tras una animación; anclar el plegado al mismo papel y culminar en la mano, sin mostrar un segundo papel estático. La interacción se valida por contacto de dedos, no por un gesto genérico de saludo.
- **Viaje:** el cielo inicial y la ciudad de luces exterior tienen personalidad y las casas nevadas dan profundidad. El tramo del globo/mapa y la transición gráfica con luces gigantes se sienten más planos y a una escala distinta. Mantener el sobre como referencia de tamaño en pantalla; separar fondo distante, medio y primer plano con diferentes desplazamientos; usar el mismo vector de vuelo al cortar entre planos. Reducir tamaño de luces al entrar en primer plano en vez de llenar el encuadre con círculos que parecen otro objeto.
- **Puerta e interior:** la casa exterior está ricamente ilustrada, mientras el interior usa pared, ventana, árbol, alfombra y chimenea más simples. Es legible, pero un marco de puerta y una franja de luz que empalmen con el exterior harían continuo el ingreso. Agregar profundidad mediante sombra bajo alfombra y pies, luz cálida de chimenea y una capa frontal leve de regalos/árbol; no hace falta rehacer el escenario.
- **Reacción:** en el interior observado Papá Noel sí mira la hoja y sonríe, los duendes reaccionan y Ramón aparece. Conservar ternura. Posponer la tarjeta final hasta que termine de leer y deje un silencio cálido; el texto final puede seguir persistente como hoy.

## 2.4 Bienvenida y cuento breve

**Estado actual:** portada mágica funcional; conservarla. Al pulsar el botón se llega inmediatamente a “¿Quién te acompaña a escribir?”. **Agregar entre ambos** un prólogo de dos viñetas, con “Saltar cuento” y lectura manual:

1. Exterior de la casita: “Muy lejos de acá, donde la nieve brilla de noche, hay una casita con una luz siempre encendida.”
2. Buzón y ventana: “Adentro, Papá Noel espera cartas. Cada una le cuenta un deseo, una alegría o algo que alguien quiere compartir.”
3. Botón **Escribir mi carta** lleva a elegir personaje. La portada sigue siendo el título; no duplicar una segunda pantalla de título. Mantener la nota clara para familias: el texto no se envía ni se guarda.

**Ritmo:** viñetas sin cierre automático; botón Siguiente. El viaje puede conservar “Saltar el viaje”; la entrega y lectura se muestran aun si se salta el trayecto, para que el final tenga sentido. Si una frase de viaje avanza sola, 2,5–4 s como punto inicial y opción de pausar. Evitar texto importante exclusivamente en globos que desaparecen.

# 3. Implementación para Claude Code

## Qué se corrige con código y qué necesita dibujo

| Cambio | Código / composición | Asset nuevo o variante |
| --- | --- | --- |
| Chimenea creíble | Máscara de abertura, aro frontal, ancla y sombra, rig de capas. | Variante de Papá Noel atascado con caderas y bota coherentes; opcional manos/esfuerzo por separado. |
| Final 01 | Trayectoria a pileta, splash, oclusión por agua y ancla de emergencia. | Pose de Papá Noel emergiendo mojado; salpicaduras si no pueden dibujarse con CSS/SVG. |
| Final 02 | Ajustar destino del descenso, `groundY`, humo y salida del fuego. | Pose tiznada/asustada o apoyo sobre bandeja. |
| Final 03 | Soga/agarre con tensión y aterrizaje, retrasar firma. | Pose tirando y agotada de Ramón si la actual no permite contacto. |
| Final 04 | Beat de aterrizaje antes de playa y continuidad de trayectoria. | Pose de llegada con arena si no hay una equivalente. |
| Final 05 | Vibración y grieta sincronizadas con música, luces escalonadas. | Grieta de ladrillo; pose de Amargo que niega mientras mueve un pie. |
| Final 06 | Reordenar bloque/cuerpo/suelo, evitar los pies en la boca de parrilla. | Pose de Papá Noel cargando la chimenea a la cintura y Ramón preocupado. |
| Diálogos e intro arcade | Estado `intro/choosing/playing/result`, beats pausables, textos y controles. | Pequeñas poses de reacción; no redibujar elenco completo. |
| Carta única hasta la entrega | Trayectoria compartida, anclas, cámara, estados `inHand/inFlight/catching/held/open/reading`, ocultación coherente. | Sobre con solapa separada, hoja separada; Papá Noel mirada lateral, anticipación, manos abiertas y agarre. |
| Ciudad e interior | Parallax, iluminación, sombra, marco de puerta y escala del vuelo. | Solo capas de fondo si la imagen de la casa está aplanada. |
| Prólogo Carta | Dos escenas breves y botón de salto; reutiliza casita y buzón. | Ninguno imprescindible. |

## Orden recomendado de trabajo

1. Documentar estados y coordenadas actuales del proyecto; comprobar qué sprites son opacos y qué capas pueden separarse. Sin cambiar mecánicas, corregir inicio atascado, final 01 y final 06.
2. Resolver continuidad del sobre en el punto exterior → interior → mano → hoja; validar en cámara lenta y vista estrecha antes de agregar adornos.
3. Separar secuencia visual de secuencia de diálogo: pausas, avance manual, acceso a “Saltar”, ritmo y textos nuevos.
4. Incorporar prólogos conservando portadas existentes y rutas directas.
5. Revisar finales 02–05, personalidad y sombras; grabar una pasada completa de cada rama.

## Condiciones de entrega

- Seis decisiones terminan en sus seis finales originales, sin saltos de estado, y “Probá otra locura” permite repetir sin prólogo obligatorio.
- En 01 Papá Noel sale realmente del agua; en 06 sus pies están sobre suelo y Ramón no celebra la lesión. Ningún sprite humano termina truncado por la terraza si no hay un objeto que explique la oclusión.
- El usuario puede leer cada línea antes de pasar a la siguiente; teclado y toque funcionan; pausar congela acción y texto juntos.
- Carta con un solo sobre, mismo sello y proporciones; contacto de manos visible; hoja sale del sobre y la respuesta llega después de leer.
- Intro de Carta existe después de bienvenida; intro arcade después de START; ambas pueden saltarse. El aviso de privacidad de Carta sigue claro y exacto.
- Capturas de verificación de inicio, seis finales, sobre en mano, vuelo, recepción y lectura en escritorio y celular.

## Referencias externas verificadas y uso concreto

1. [Google Santa Tracker — descripción técnica de su aldea interactiva](https://developers.googleblog.com/en/a-google-santa-tracker-update-from-santas-elves/): referencia de colección navideña con escenas, controles táctiles y diseño adaptable. Tomar el principio de *entrar a jugar desde una portada viva*, no sus personajes ni su interfaz.
2. [Godot — cutout animation](https://docs.godotengine.org/en/stable/tutorials/animation/cutout_animation.html): separación de piezas y pivotes para manos, ojos y brazos; útil como referencia de producción aunque aquí se implemente en web.
3. [MDN — Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API): línea de tiempo y control coordinado de animaciones DOM; para sincronizar contacto, pausas y secuencias de diálogo.
4. [MDN — View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using): referencia de transición entre dos representaciones de un elemento; usarla solo si encaja con la arquitectura, o aplicar la misma idea con una capa animada propia para el sobre.
5. [W3C — Understanding Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable): documenta el problema del texto que desaparece mientras corre una animación y la utilidad de poder pausarla. No se afirma una conformidad WCAG tras esta auditoría.
6. [Game Accessibility Guidelines — Intermediate](https://gameaccessibilityguidelines.com/intermediate/): opciones de ajustar velocidad, evitar información temporal fuera de la mirada y saltar tramos accesorios; aplicable a lectura y viaje.
7. [MDN — animation performance and frame rate](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate): medir fluidez de transformaciones y opacidad especialmente en teléfono; no asumir que más efectos equivale a mejor movimiento.

**Nota para Claude Code:** este documento es una auditoría y especificación. Contrastá nombres de componentes, assets y tiempos propuestos contra el repositorio real antes de editar. No sustituyas sprites existentes por imágenes ajenas ni rehagas los juegos desde cero.
