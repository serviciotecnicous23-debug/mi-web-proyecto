# Personajes vivos: rediseño 2D animado (pedido del 17-dic-2026)

Este documento guarda el pedido de Luis, sus instrucciones (copiadas tal cual al final) y lo que se decidió para
cumplirlas. Los bocetos que mandó están en `docs/referencias/personajes/` (7 imágenes).

## 1. El pedido en pocas palabras

- Los personajes de ahora (3D, #310 a #319) «tienen buen desarrollo» pero se ven rígidos y serios, «como un zombie».
  Se quieren alegres, animados y entretenidos, sin copiar a Duolingo, y profesionales.
- El compañero de práctica (#322) le encanta: quiere que salga más, también en las lecciones, con más interacción y
  que ayude «sin revelar tantas cosas, solo en cositas muy básicas».
- El tutor virtual (otra sesión, rama `academia/tutor`) usará estos mismos personajes: Luis quiere que el tutor sea
  «el director o un personaje de la academia que represente la visión», quizá uno bíblico.
- Regla de oro de sus instrucciones: solo cambia lo que se ve. Si algo pide tocar la lógica, los datos o el
  contenido, se detiene solo eso y se le pide permiso.

## 2. Las decisiones

| Tema | Decisión |
|---|---|
| Técnica | SVG con `motion` (ya está en el proyecto). Sin dependencias nuevas: Rive y Lottie piden un editor aparte y un motor de 100 a 300 KB. |
| Cómo se mueve | Esqueleto por piezas: cada parte gira desde su articulación con resortes (cuerpo, cabeza, brazo, antebrazo, mano). La cara cambia de forma: ojos, párpados, pupilas, cejas y boca. |
| Acabado 2.5D | Degradados de volumen, sombra propia, luz de contorno, sombra en el piso y la cara que se corre un poco al girar la cabeza (paralaje). |
| Proporción | Unas 4 cabezas de alto: estilizado sin ser infantil, con la cara grande para que se lea en el teléfono. |
| Lo guardado | El `Aspecto` de `shared/academia-personaje.ts` no cambia: cada opción y cada prenda tiene su equivalente en 2D. Nadie crea su personaje otra vez y no se borra nada. |
| El motor 3D | Se queda en el código para el banco comparativo del panel; las pantallas del alumno pasan al 2D. |
| Rendimiento | Sin WebGL, sin modelos que bajar: el personaje es parte de la página. Quieto con «reducir movimiento» y fuera de la pantalla. |
| Accesibilidad | El personaje es decorativo (`aria-hidden`); lo que dice va en texto que se lee y se traduce. |

Reglas que se cuidan (CLAUDE.md y las instrucciones):

- Nada que parezca una cruz. Los bocetos traen cruces en Biblias, en una mochila y en un collar: eso no se copia.
- Sin representaciones de Jesús y sin búho.
- Los maestros bíblicos no dicen frases inventadas como si fueran citas de la Biblia.
- Como el vestuario de ahora: sin aretes ni joyas; cabello corto para ellos y largo para ellas.
- La llama es una propuesta: se ve en la galería del panel y no sale a los alumnos hasta que Luis la apruebe.

## 3. Los 15 estados

| Estado | Cara | Cuerpo | Cuándo |
|---|---|---|---|
| reposo | parpadea, mira a los lados | respira y se mece | siempre, de fondo |
| parpadeo | ojos que se cierran y abren | — | solo, cada 2 a 5 segundos |
| respiración | — | el pecho sube y baja | solo, siempre |
| saluda | sonrisa abierta | la mano saluda | al empezar |
| conversa | boca que habla | asiente | cuando dice algo |
| explica | boca que habla, cejas arriba | mano abierta que señala | al salir una pregunta |
| lee | mira abajo | sostiene un libro | mientras se lee la lección |
| concentrado | ojos atentos, cejas firmes | se inclina un poco | mientras el alumno responde |
| reflexiona | mira arriba | mano en el mentón | con la pista o la espera |
| sorpresa | ojos grandes, boca en «o» | salta un poco atrás | logro o racha |
| feliz | ojos cerrados de risa | rebota | acierto |
| celebra | risa | salta con los brazos arriba, chispas | racha y final bueno |
| anima | sonrisa firme | puño arriba | antes de la última, tras fallar dos |
| corrige | sonrisa suave, cejas de comprensión | mano abierta, asiente | al fallar (con la explicación de siempre) |
| despide | sonrisa | la mano se despide | al terminar |

## 4. Cómo se conecta (sin tocar el motor de prácticas)

| Lo que ya pasa en la práctica | Lo que hace el personaje |
|---|---|
| Sale una pregunta | explica un momento y queda atento |
| El alumno está respondiendo | concentrado |
| Acierta | feliz; en racha, celebra |
| Falla | corrige con calma, junto a la explicación que ya existe |
| Se abre la hoja de la respuesta | conversa (lo que dice va dentro de la hoja, como hoy) |
| Pide la pista o se queda mucho rato | reflexiona y recuerda la pista |
| Termina | reconoce el trabajo: celebra o anima según la nota, y se despide |

**Ayuda sin revelar**: consejos cortos según el tipo de actividad («busca la palabra clave», «empieza por lo que
pasó primero»), nunca la respuesta. La pista sigue siendo la del motor, con sus reglas.

**Lecciones**: el mismo compañero saluda al abrir la lección, lee mientras suena «Escuchar la lección», anima al
llegar al final y celebra al terminarla, junto a «Lo que sigue».

## 5. Las fases

1. **Motor y alumno** (primer PR): el motor 2D; el personaje del alumno en 2D en todas sus pantallas (compañero,
   resultado, logros, cuadro de honor, ficha y vestidor); el compañero con los 15 estados en prácticas y lecciones; la
   llama propuesta en la galería del panel.
2. **Catálogo** (segundo PR): los 10 animales (león, paloma, cordero, águila, ciervo, hormiga, abeja, pez, camello y
   buey) y los 6 maestros (Pablo, Salomón, Débora, Timoteo, Lucas y Priscila); elegir quién acompaña, guardado en el
   aparato como hoy el sí o no del compañero; el tutor usa el mismo componente.
3. **Prendas nuevas** (necesita el permiso de Luis): polos, gorras, chaquetas, auriculares, micrófono, mochila, toga y
   chaqueta de la academia. Piden agregar piezas al catálogo y decir con qué logro se abre cada una, y eso cambia lo
   que se gana.

## 5 bis. Lo hecho en la fase 1 (17-dic-2026)

**El motor** (`client/src/components/academia/personaje2d/`, SVG con resortes, sin dependencias nuevas):

| Archivo | Qué tiene |
|---|---|
| `svg.ts` | El dibujo como árbol de datos (`Nodo`), colores (`claro`, `oscuro`, `borde`) y degradados con nombre único por figura (`Pinceles`). |
| `estados.ts` | Los 24 estados (los 15 pedidos, los gestos que ya se ganaban y, desde el 31-dic, `asoma`), con la cara, las dos manos, el cuerpo y su ciclo; `DE_GESTO` lleva cada gesto del catálogo a su estado. |
| `rig.ts` | El esqueleto: brazos de dos piezas que buscan su ancla, la vida de fondo (respira, parpadea, mira, se mece) y `Vida`, que pasa de un estado a otro con resortes y vuelve sola al de siempre. |
| `partes.ts`, `alumno.ts`, `llama.ts` | Las piezas (ojos, boca, manos, mangas, libro, signos, confeti) y las dos figuras: el alumno con su `Aspecto` de siempre (cada prenda del catálogo tiene su dibujo) y la llama propuesta. |
| `dibujo.ts`, `index.tsx` | La foto quieta (SVG en `data:`, recordada) y el componente vivo: `Personaje2D`, `FotoPersonaje`, `VerPersonaje` y `useRetrato`, con las mismas propiedades que tenía el 3D. |

- Se mueve a 30 cuadros por segundo cuando es chico o acompaña, y a 60 cuando se ve en grande; solo cuando está en la
  pantalla y la pestaña se ve. Con «reducir movimiento» queda la foto quieta.
- El banco de comparación del 3D sigue en el panel (`admin/personaje-banco.tsx`); el resto de la academia ya no carga el
  motor 3D.
- Pruebas: `personaje2d/personaje2d.test.ts` (que nadie pierda una prenda o un gesto, que el dibujo salga completo y que
  los gestos vuelvan solos) y `practicas/companero.test.ts`.

**El compañero de práctica** (`practicas/companero.tsx`): el reproductor solo avisa lo que ya pasaba más «actividad
nueva» (`pregunta`); el motor de prácticas, la nota y lo que se gana no cambiaron.

| Lo que pasa | Gesto | Después queda |
|---|---|---|
| Abre la práctica | saluda («¡Vamos juntos!») | conversa y luego atento |
| Actividad nueva | — | explica un momento y luego atento |
| Acierta | feliz, asiente o pulgar (va cambiando); aplaude si antes falló | atento |
| Racha de 3, 5 y 10 | su gesto de fiesta o aplaude; celebra con confeti; baila | atento |
| Casi (medio) | anima | conversa mientras se lee lo que dijo |
| Falla | corrige con cariño; si vuelve a fallar, anima | conversa (lo que dice va dentro de la hoja) |
| Pide la pista | asiente | reflexiona y luego atento |
| Tarda 45 s en una actividad | — | reflexiona («Tómate tu tiempo.» o le recuerda la pista) y luego atento |
| Antes de la última | anima | atento |
| Lo tocan | saluda, pulgar, feliz o asiente | dice un consejo de la forma de actividad |
| Toca una ficha, una letra o una palabra (31-dic) | se asoma a mirar, callado y con freno, igual si está bien o mal | sigue como estaba |

- **Consejos sin revelar** (`CONSEJOS` por clase de actividad y `CONSEJOS_FORMA` para sopa, crucigrama, anagrama,
  armar y escribir): dicen cómo encararla, nunca qué contestar, porque no miran la actividad, solo su forma.
- En sus tres primeras prácticas (en cada aparato) avisa «Si necesitas un consejo, tócame.».
- En los juegos que siguen solos (adivina, laberinto, carrera) no se le puede tocar, para no
  estorbar.

**El compañero en la lección** (`academia/guia-leccion.tsx`): arriba saluda; mientras suena «Escuchar la lección» lee
con su libro (la barra de lectura avisa con `alCambiarEstado`) y en pausa mira atento; al tocarlo da un consejo para
estudiar; al terminar la lección celebra antes de «Lo que sigue». Se quita igual que en las prácticas («Practicar sin
mi compañero»). En los alfabetos griego y hebreo (31-dic, `leccion/alfabeto.tsx`), quien enseña la materia está junto a las
palabras y se asoma cuando se toca una letra o una palabra (`GuiaAlfabeto`).

**La galería del panel** (`admin/personajes-vivos.tsx`, en `/admin/academia?tab=personaje`, encima del banco del 3D):
la llama, el alumno, la alumna y el uniforme de la radio, cada uno vivo con un botón por estado y las fotos de sus 24
estados.

**Para el tutor virtual**: usar `Personaje2D` con `figura` (cuando haya maestros), `estado` (el de fondo, por ejemplo
`conversa` mientras habla o `explica` al presentar) y `reaccion={{ estado, n }}` para un gesto de un momento (cambiar
`n` lo repite). La lista de estados está en `ESTADOS` y sus nombres en `NOMBRE_ESTADO`.

## 6. Lo que necesita el visto bueno de Luis

- El diseño de la llama, con su hoja de expresiones en la galería del panel.
- Las prendas nuevas de la fase 3.

## 7. Las instrucciones de Luis (copia fiel)

Sus palabras:

> Ok, este trabajo es en simultáneo con el que se está desarrollando del tutor virtual. ¿Por qué? Porque el tutor debería de ser el director o un personaje de la academia que represente la visión. Puede ser un personaje carismático de la Biblia, pero ahora lo que quiero que trabajes es en la modificación de los personajes, porque los que están actualmente, aunque tienen buen desarrollo, parecen un muñeco de más steel y me gustaría que fueran más animados. Es decir, estos están muy serios y muy rígidos. Mira los de Duolingo, no quiero copiar su estilo, solo que sean personajes que se vean un poco alegres y que no hagan tan aburrida la cosa. Lo otro, el personaje que acompaña me encanta, pero me gustaría desarrollar más su aparición en las lecciones y obviamente cuando se modifique para que tenga más participación y así en las lecciones. Más dinamismo, que ayude en cierto modo sin revelar tantas cosas y solo en cositas muy básicas, pero también darle bastante interacción. Pero entonces tienen que ser un poco más animados. Entonces no sé, para que modifique sus facciones. De hecho, todo. Porque a modificarlo supongo que tendrás que usar otros paquetes o qué sé yo. Pero igual quiero que sigan siendo profesionales. Así que encárgate de actualizar y redesarrollar a las animaciones de los personajes. Cómo interactúan, cómo saludan, cómo hacen cualquier cosa y cómo se van a reintegrar en la lección y en el tutelaje. Pero en la animación para que sus caras no parezcan como un zombie, sino que en verdad sean personajes entretenidos de las enseñanzas. Entonces te voy a dar una idea y unas instrucciones de desarrollo con ChatGPT, pero solo para que las mires y las copies en el sistema, que ya sabes, las instrucciones principales están acá. Actualiza y toma como referencia lo que allí está, pero no dañes el sistema.

Las instrucciones que pegó (preparadas con ChatGPT):

```text
ACTUALIZACIÓN VISUAL Y ANIMACIÓN DE PERSONAJES — AVIVANDO EL FUEGO
Realiza una actualización estrictamente visual y de integración interactiva sobre la plataforma existente, utilizando los bocetos aprobados que se adjuntan como referencia artística.
IMPORTANTE: Esta tarea no autoriza reconstruir la plataforma, modificar sus funcionalidades, cambiar su contenido académico, alterar sus mecanismos de evaluación ni reemplazar sus motores existentes.
El sistema actual debe continuar funcionando exactamente como lo hace antes de esta actualización.
1. Restricciones obligatorias

* No modificar el contenido bíblico, doctrinal ni académico.
* No modificar las preguntas, respuestas, materias ni lecciones existentes.
* No reemplazar el motor de prácticas.
* No cambiar la lógica de evaluación, puntuación, progreso o recompensas.
* No modificar los modelos de inteligencia artificial ni su lógica educativa.
* No eliminar funcionalidades existentes.
* No modificar la autenticación, permisos ni roles.
* No realizar cambios innecesarios en la arquitectura o base de datos.
* No crear sistemas paralelos que dupliquen funcionalidades existentes.

Limitar las modificaciones a la capa de presentación, los componentes visuales, las animaciones y los adaptadores necesarios para conectar los personajes con los eventos existentes.
2. Actualización de personajes existentes
Utiliza los primeros bocetos aprobados como referencia principal de diseño.
Mejora los personajes que actualmente existen en la plataforma, conservando su identidad y características individuales.
Los usuarios que ya tienen personajes deben conservarlos. No deben perder sus selecciones, accesorios, vestimentas, personalización ni progreso.
Actualiza su representación gráfica hacia el nuevo estilo mediante equivalencias visuales, sin eliminar sus configuraciones originales.
No obligues a ningún usuario a crear un personaje nuevamente.
3. Estilo artístico
Desarrolla personajes con una estética de caricatura digital profesional, expresiva y dinámica, inspirada en videojuegos educativos modernos, pero con identidad propia.
Características deseadas:

* Apariencia 2D con profundidad visual y acabado 2.5D.
* Rasgos faciales expresivos.
* Movimientos naturales y fluidos.
* Proporciones estilizadas.
* Colores agradables y consistentes.
* Personalidad diferenciada entre personajes.
* Compatibilidad con los modos claro y oscuro.
* Diseño atractivo tanto para jóvenes como para adultos.
* Fidelidad a los bocetos previamente aprobados.

Evita personajes excesivamente infantiles, rígidos, genéricos o con apariencia de simples emojis.
4. Catálogo de personajes
Incorpora visualmente los personajes aprobados como opciones compatibles con el sistema existente.
Animales y mascotas

* León.
* Paloma.
* Cordero.
* Águila.
* Ciervo.
* Hormiga.
* Abeja.
* Pez.
* Camello.
* Buey.

Maestros inspirados en personajes bíblicos

* Apóstol Pablo.
* Rey Salomón.
* Débora.
* Timoteo.
* Lucas.
* Priscila.

Los maestros deben utilizarse como recursos pedagógicos visuales, sin alterar el contenido de las enseñanzas ni presentar diálogos generados como citas bíblicas auténticas.
No incorporar representaciones de Jesús ni utilizar un búho como mascota.
5. Mascota institucional: la llama
Desarrollar una llama antropomórfica original como mascota principal del Ministerio Avivando el Fuego.
Debe tener una silueta sencilla, memorable y reconocible incluso en tamaños pequeños.
Su personalidad debe transmitir inteligencia, entusiasmo, firmeza, simpatía y motivación.
Evitar armaduras, túnicas medievales, vestimentas excesivas y elementos que compliquen su silueta.
La llama debe funcionar naturalmente como mascota institucional, sin depender de accesorios para ser reconocida.
Su diseño gráfico definitivo queda sujeto a aprobación mediante un boceto específico.
6. Animaciones
Incorporar animaciones que respondan a las interacciones que ya existen en la plataforma.
Estados visuales requeridos:

* Reposo con movimiento natural.
* Parpadeo.
* Respiración.
* Saludo.
* Conversación.
* Explicación.
* Lectura.
* Concentración.
* Reflexión.
* Sorpresa.
* Felicidad.
* Celebración.
* Motivación.
* Corrección amable.
* Despedida.

Las animaciones deben tener transiciones fluidas, evitando que el personaje parezca una sucesión de fotografías estáticas.
Utilizar la tecnología de animación más compatible con la arquitectura actual, evaluando SVG animado, Rive, Lottie o animación esquelética según corresponda.
No introducir dependencias innecesarias ni afectar significativamente el rendimiento.
7. Integración con el motor de prácticas
Conservar íntegramente el motor de prácticas actual y su funcionamiento.
Conectar las animaciones y expresiones de los personajes con los eventos que el motor ya genera.
Ejemplos:

* Al presentar una pregunta, el personaje explica o adopta una postura de enseñanza.
* Mientras el estudiante responde, el personaje permanece atento.
* Ante una respuesta correcta, celebra.
* Ante una respuesta incorrecta, muestra una expresión comprensiva y acompaña la retroalimentación existente.
* Durante una explicación, realiza movimientos naturales de conversación.
* Al finalizar una práctica, ejecuta una animación de reconocimiento.

El personaje debe formar parte de la composición visual de la práctica, no aparecer como una ventana flotante, un elemento superpuesto o una aplicación independiente.
Reorganizar únicamente la presentación visual cuando sea necesario para conseguir una experiencia integrada.
El motor seguirá siendo responsable de las preguntas, respuestas, evaluaciones y resultados. El sistema de personajes únicamente representará visualmente sus estados y eventos.
8. Integración con las lecciones
Aplicar el mismo sistema visual y de animación a las lecciones existentes.
Los personajes acompañarán las explicaciones sin cambiar su contenido.
Reutilizar los componentes de personajes y animación entre las lecciones y las prácticas para mantener continuidad visual.
No modificar la estructura pedagógica ni los procesos de aprendizaje.
9. Personalización y uniformes
Mejorar visualmente las opciones de personalización actualmente disponibles.
Incorporar, cuando sea compatible con el sistema existente:

* Estilos de cabello.
* Rasgos faciales.
* Tonos de piel.
* Ojos.
* Barbas.
* Accesorios.
* Vestimentas.
* Colores.
* Variaciones de animales.

Mantener una identidad gráfica común para las tres áreas institucionales.
Ministerio Avivando el Fuego
Uniformes modernos con polos, camisas, chaquetas, chalecos y gorras, utilizando los colores y logotipos oficiales.
Avivando el Fuego Radio
Uniformes de comunicación y producción, con accesorios como audífonos, micrófonos y vestimenta institucional.
Academia Bíblica
Uniformes estudiantiles, vestimentas de enseñanza, mochilas, libros, accesorios académicos y togas.
Los uniformes tendrán una finalidad visual y no modificarán permisos, cargos ni privilegios de los usuarios.
10. Verificación final
Antes de finalizar:

* Comprobar que todas las funcionalidades anteriores continúan operativas.
* Verificar que los personajes existentes conservan su configuración.
* Comprobar que las evaluaciones producen los mismos resultados que antes.
* Verificar que ninguna información académica haya sido modificada.
* Probar las animaciones en computadoras y dispositivos móviles.
* Comprobar la integración visual entre personajes, lecciones y prácticas.
* Revisar rendimiento y accesibilidad.
* Presentar una relación de los archivos modificados.

Si alguna modificación requiere alterar la lógica funcional, la estructura de datos o el contenido de la plataforma, detener únicamente esa modificación y solicitar autorización antes de ejecutarla.
Principio rector: conservar el funcionamiento, modernizar la apariencia y dar vida a los personajes.
```
