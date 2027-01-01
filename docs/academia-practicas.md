# El motor de prácticas de la academia

Cada lección tiene su práctica, hecha con lo que esa lección enseña. Un solo motor arma, corrige y adapta las prácticas
de todas las materias: para sumar las de una materia nueva solo se escribe su archivo. El diseño completo, con la
evidencia de cada decisión, está en el documento «Motor de prácticas de la Academia» (23-nov-2026).

## 1. Qué ve el alumno

- **La práctica de cada lección** (una sola desde el 26-nov, pedido de Luis: «que solamente dejes una sola, la que
  vale, y que sea completa»): se abre al completar la lección (la página de la lección lleva directo a ella, con
  `?tras=1`). Trae un **Relámpago** (las preguntas de las tarjetas, cada una con tres respuestas) y las demás
  actividades en muchas formas. **Cuenta para la nota** y se repite **sin límite** (vale la mejor): con 80 o más los
  objetivos quedan **dominados** (2 estrellas); con 100, las 3; al hacerla, la primera. Si se traba, puede pedir **una
  pista** (la frase de la lección): esa actividad vale la mitad. Cada intento trae otras versiones. Se corrige en el
  servidor: las respuestas no llegan al teléfono antes de contestar. Al terminarla, sus actividades entran al calendario
  de repasos.
- **Es obligatoria** para quien cursa la materia (en las materias cuyas prácticas entran en la nota): el examen final
  pide la práctica de cada lección (`leccionesSinPractica` en `estadoExamen`). Quien ya aprobó la materia practica
  cuando quiera y su nota no baja.
- **El reto de dominio: los puntos extra** (26-nov). Con la materia aprobada cursándola, cada lección tiene su reto:
  todas sus actividades en su forma más difícil (`formatoDificil`: escribir en vez de elegir, ¿cuál es falsa?,
  detective…) y sin pistas. Con 90 o más queda dominado y completa su parte de lo que le falta a la nota para llegar a
  100 (`extraDeLecciones`: con todos dominados, la nota llega a 100). Los puntos extra nunca deciden si aprueba: eso lo
  deciden el examen final y la nota del curso. Se guardan aparte (`academia_materias.nota_base` y `extra`) y el cuadro
  de honor los pesa la mitad.
- **Releer esa parte** (5-dic): si falla otra vez el mismo objetivo (otra actividad del mismo objetivo en el mismo
  intento, o ya lo había fallado la última vez), la corrección le ofrece «Esto ya te costó antes: relee esa parte de la
  lección». Al tocarlo ve el párrafo (o la lista, la nota o el esquema) de la lección que tiene la frase de apoyo, con
  la frase resaltada y el subtítulo de su sección (`parteDeLeccion`, server/academia-parte-leccion.ts). Si la frase es
  toda la parte (casi siempre el «Para la vida»), no se ofrece: ya la ve en «Lo dice la lección». En el reto de dominio
  tampoco. La actividad vuelve con el tutor, que la corrige con el alumno.
- **La segunda oportunidad** (31-dic, `segunda.tsx`): lo que salió con menos del 80 % vuelve al final de la misma
  práctica, en otra de sus formas o, si su pieza no tiene otra, con todo en otro orden (un pasaje o un viaje en el mapa
  no tienen nada que mezclar y vuelven iguales: por eso la portada no lo promete). Lo que se vuelve a fallar tiene una
  vuelta más, y ahí termina (`PRACTICAS.vueltasSegunda`: 2): la corrección lo explica, como siempre, y queda para el
  tutor. Antes sale «Vamos a repasar lo que faltó», y el resultado dice cuántas corrigió.
  - **No cambia nada de lo que cuenta**: ni la nota, ni los puntos, ni las estrellas, ni la racha, ni lo que espera con el
    tutor (que da sus puntos al corregirlo con él). Vale la primera respuesta, y se le dice antes y después.
  - **La nota se guarda antes**: puede saltarla («Ver mi resultado») o salir cuando quiera. Si cierra la página, ya no
    vuelve a salir.
  - **Solo en la práctica de la lección.** La práctica final y el reto de dominio miden lo que ya se sabe, sin ayudas, y
    los exámenes también; el repaso con el tutor ya es para corregir. «Explícalo» no vuelve: acaba de ver la respuesta
    modelo.
  - **El tiempo de estudio** es el de siempre (el que pasa de verdad en la página, `useEstudioAuto`). El «Tiempo» del
    resultado es el de la práctica, sin esta parte.
- **La práctica final de la materia** (`mision` por dentro, al final del camino): se abre con todas las lecciones completadas; un reto con historia
  (`mision` del archivo de la materia) que junta actividades de todas las lecciones, lo más flojo primero.
- **Medallas** solo por aprender: 7 y 30 días de racha, 50 respuestas escritas con 80 o más, 10 lecciones perfectas,
  materia dominada y práctica final cumplida.
- **«Practicar»** (`/academia/practicar`, 24-dic) muestra solo lo que cuenta en la nota: la próxima práctica con su botón
  (`queToca`, shared/practicas.ts: primero la materia en que va), los errores por corregir con el tutor y, a la vista,
  **«Tu camino de estrellas»**. Sale de `GET /api/academia/practicas/mias`.
- **El camino de estrellas** (24-dic, rediseñado por pedido de Luis: «ese sistema devuélvelo y mejóralo»; da puntos, así
  que no se esconde: lo vigila `server/academia-orden-paginas.test.ts`):
  - *Las materias* (`camino-materias.tsx`): tarjetas que se deslizan, con la foto de quien enseña, sus estrellas
    (`estrellas` de `posibles`: tres por práctica, también la final) y dónde puede ganar puntos (`porGanar`: lo que le
    falta hacer, los puntos extra de las aprobadas, la lección que sigue o las estrellas que quedan). «Ver todas mis
    materias» las muestra en una lista por nivel. La elegida queda en la dirección (`?materia=`), así que al volver de una
    práctica sigue ahí; sin elegir, es la que toca.
  - *El camino de la elegida* (`camino.tsx`, el mismo de la página de la materia, que arriba tiene su atajo y en cada
    lección sus estrellas): la cabecera con el color de su nivel, sus tres datos (estrellas, nota y práctica final), los
    puntos extra si la aprobó y una parada por lección, con su mejor nota, sus estrellas, con qué nota llega la próxima
    (`notaParaOtraEstrella`) y su botón: hacerla, repetirla, ganar puntos extra o leer la lección que la abre.
  - *La práctica final* va siempre al fondo del camino, también cerrada: dice cuántas lecciones faltan y cuáles.
- **Lo que se retiró el 24-dic**, por pedido de Luis («confunden, son complejas y no ganan puntos»): la práctica del día,
  los juegos «Carrera de la luz» y «Racha», las metas de hoy y el estado «Firme». Los puntos de fuego que dieron siguen
  sumando (`PUNTOS_METAS_SQL`), sus tablas y sus filas quedan guardadas, y las direcciones viejas llevan a «Practicar».
- La racha es la misma de la academia (`marcarEstudio`): practicar cuenta como día de estudio. Perdona **un día sin
  estudiar por semana** (5-dic): si falta un día, al siguiente la salva estudiando, siempre que no haya usado otro día
  de gracia en los 7 días de antes; el día perdonado no suma (`siguienteRacha` en shared/academia-perfil.ts, y el último
  día perdonado en `academia_alumnos.racha_gracia`). Ese día la academia y «Practicar» le avisan que hoy tiene su día de
  gracia. Los días seguidos del salón y el perfil del alumno usan la misma regla, y la racha que se ve es la que vale hoy
  (antes la portada podía mostrar una racha ya cortada).

Todo se diseñó primero para el teléfono: una actividad por pantalla, todo con un dedo (tocar y luego el lugar; ordenar
también se arrastra), sonidos cortos que se apagan con un toque y respeto por «reducir movimiento».

### Ninguna práctica es igual a la otra (23-nov, pedido de Luis)

- **Las formas de jugar** (`FORMATOS`): el mismo contenido se juega de varias formas, elegidas al azar en cada intento
  (una forma no se repite mientras haya otras). El orden de las actividades también cambia (sin dos piezas iguales
  seguidas; «explícalo» al final). Todas se califican de 0 a 1 y cuentan igual para el dominio, las estrellas y la nota.
- **La primera vez** que el alumno se encuentra con una forma, «Así se juega» se la explica paso a paso (se guarda en el
  teléfono); después la vuelve a ver tocando la etiqueta de la actividad. Desde el 31-dic la presenta su compañero (la
  llama, si practica sin él, o su tutor en el repaso) con una frase propia de esa forma (`dice` en `FORMAS`,
  `asi-se-juega.tsx`), en su propio renglón: no tapa los pasos. Con el teléfono acostado solo van los pasos. El botón
  «atrás» del teléfono cierra solo la explicación, no la práctica.
- **Las modalidades** (`MODALIDADES`, una por intento, al azar; `modalidadesPara`): el camino de la llama; la escalera
  de fuego (cada acierto sube un escalón y cada error baja uno; arriba, 25 puntos); la racha encendida (×2 desde 3
  seguidas y ×3 desde 6); contra el reloj (5 puntos de más si responde bien en menos de 20 segundos; nunca en la que
  cuenta); y, desde el 4-dic, las cuatro del catálogo de Luis (abajo, «Las modalidades del catálogo»): concurso, ruleta
  de desafíos, abre las cajas y sala de escape. Cambian los puntos y cómo se ve el avance, **nunca la nota**, y ninguna
  hace más fácil ni más difícil una actividad. El reto de dominio va siempre con el camino de la llama.
- Antes de empezar, la portada dice cuántas actividades y formas trae el intento y su modalidad (con su regla de una
  línea; el concurso muestra su escalera de premios y la sala de escape, su candado), y la página de la práctica muestra
  las formas y las modalidades que le pueden tocar.

### El compañero de práctica (12-dic)

El compañero que eligió el alumno lo acompaña en cada práctica, arriba, en la escena con la llama (desde el 18-dic,
`escena-actores.tsx`). Reacciona con gestos y globos cortos:

- saluda al empezar;
- asiente al acertar;
- celebra las rachas: a las 3 con su propio gesto de fiesta, a las 5 salta y a las 10 baila;
- explica con calma los errores;
- anima antes de la última;
- recuerda la pista tras 45 s sin responder;
- se asoma a mirar cuando el alumno toca una ficha, una letra o una palabra (31-dic).

**Asomarse no da pistas**: es el mismo gesto, corto y callado, esté bien o mal lo que se tocó (el toque no sabe si es la
buena), y no corta otro gesto. Tiene freno para no marear (`frenoAlTocar`): enseguida la primera vez y después cada 3, 6,
12 y 20 segundos; con otra actividad empieza de nuevo. No sale en las formas que se responden con un solo toque (ahí
enseguida reacciona a cómo salió), al escribir una respuesta larga, con la escena escondida ni con «reducir movimiento».

No da ni quita nada. Se quita desde la portada ("Practicar sin mi compañero"). Las reglas y la comparativa con Duolingo
están en docs/academia-practicas-comparativa.md, y el código en `client/src/components/practicas/companero.tsx`.

## 2. Las 15 piezas y sus formas

| Pieza | Formas (la primera es la de siempre) | Desde |
| --- | --- | --- |
| `tarjetas` | Relámpago: la pregunta de cada tarjeta con su respuesta y dos de otras tarjetas | Nivel 1 |
| `completa` | Completa la idea (banco de palabras), Elige la palabra (dos por hueco), Escríbela (con la primera letra y cuántas letras; solo en el reto), Anagrama (las letras de cada palabra revueltas, de a una), Sopa de letras (con las palabras que no van escondidas también), Crucigrama (la frase arriba con el número de cada palabra), Arma la frase (una oración en trozos revueltos), Adivina la palabra (letra por letra, con la lámpara de aceite) | Nivel 1 |
| `relaciona` | Relaciona (las dos columnas), Elige la pareja (una idea y tres opciones, de a una), Carrera de asociaciones (las ideas salen de a una a la pista y abajo están las que quedan) | Nivel 1 |
| `clasifica` | Clasifica (recuadros de colores), Desliza (dos grupos, de a una frase), ¿Cuál no va? (tres del mismo grupo y una que no), ¡Atrápalas! (una cesta con el nombre del grupo: se tocan las que van en ella y se dejan fuera las demás) | Nivel 1 |
| `ordena` | Ordena (arrastrar), Escalones (qué va en cada escalón), ¿Dónde va? (un paso salió de la lista: se toca su lugar) | Nivel 1 |
| `verdad` | ¿Verdad o error?, ¿Cuál es falsa? (tres frases de las dos versiones; a veces se busca la verdadera), Laberinto (en cada cruce, dos puertas: una verdad y un error) | Nivel 1 |
| `error` | Encuentra el error, Detective (las frases seguidas, como un texto) | Nivel 1 |
| `situacion` | Situación, Conversación (el caso llega como un mensaje) | Nivel 1 |
| `explica` | Explícalo con tus palabras; se corrige con una clave | Nivel 1 |
| `linea` | Línea del tiempo (ordenar los hechos; al corregir ve las fechas), Escalones y ¿Dónde va? (con la fecha al corregir) | Nivel 2 |
| `mapa-ideas` | Elige la relación de cada enlace entre ideas | Nivel 2 |
| `mapa` | En el mapa: cada pregunta se responde tocando un lugar del atlas; si es un viaje, el camino se va dibujando | Nivel 2 |
| `pasaje` | Toca las palabras de un pasaje que responden | Nivel 2 |
| `escenario` | Decide en escenas que se ramifican (valen 0, 1 o 2) | Nivel 3 |
| `caso` | Lee un caso y responde por pasos | Nivel 4 |

Una forma solo se elige si la actividad la permite (`formatosPosibles`): Relámpago con 3 tarjetas o más; Elige la pareja
con 3 parejas; Desliza con 2 grupos; ¿Cuál no va? con un grupo de 3 frases o más; Escalones con 3 pasos o hechos; ¿Dónde va?
con 4; ¿Cuál es falsa? con frases verdaderas y falsas suficientes entre las dos versiones. Las 15 piezas ya funcionan: los
niveles siguientes solo traen contenido.

### Las dinámicas del catálogo de Luis (26-nov)

Del catálogo de 50 dinámicas que se pidió revisar, ocho se juegan con el mismo contenido, combinadas con las demás formas en
cada lección (no hace falta escribir nada nuevo en las materias), y cuatro más son modalidades del intento (abajo). Otras
dos se probaron y se retiraron: Globos y Memoria.
Cuándo se puede cada una:

- **Anagrama** (`completa`): de 1 a 3 palabras que faltan, cada una de una sola palabra de 3 a 14 letras y distintas
  entre sí. Va de a una palabra; las letras nunca salen en su orden.
- **Sopa de letras** (`completa`): de 1 a 4 palabras de 3 a 9 letras. Cuadrícula de 9 por 9, palabras para leerse de
  izquierda a derecha o hacia abajo (también en diagonal) y hasta 2 de las que no van escondidas. Se marca tocando la
  primera letra y la última (o deslizando el dedo); vale la parte de las palabras que encontró.
- **Crucigrama** (`completa`): de 2 a 4 palabras de 3 a 12 letras que se puedan cruzar en una letra igual (`crucigramaDe`,
  siempre el mismo para el mismo texto; hasta 12 por 12). Las tildes no importan; la ñ sí.
- **Arma la frase** (`completa`): **una sola oración** del texto (la que lleva más palabras clave, de 8 a 32 palabras),
  en 3 a 5 trozos cortados donde mejor se lee (en las comas, nunca después de «de», «que», «y»…). Con dos oraciones el
  orden también podría ir al revés, por eso se arma una. **Nunca un texto con « »** (Luis: versículos no; conceptos sí).
  Se califica como Ordena (los pares que quedaron en su orden).
- **¡Atrápalas!** (`clasifica`): el grupo con más frases (2 o más, y 2 o más de los otros grupos), hasta 8 frases. Desde
  el 26-dic-2026 las frases **ya no caen**: había que leer con prisa, y quien pedía «sin prisa» veía una simple lista de
  casillas (otra actividad). Ahora es una sola para todos: arriba, la cesta con el nombre del grupo; abajo, las frases.
  La que se toca vuela a la cesta y, si se toca allí, vuelve. Al corregir, cada frase dice si iba o no. Vale lo mismo
  que antes: la parte de frases bien decididas (en la cesta o fuera de ella).

- **Adivina la palabra** (`completa`, el ahorcado del catálogo con una lámpara de aceite: nada de horca en la academia):
  se adivina UNA de las palabras que faltan (una sola palabra de 4 a 12 letras; las otras se muestran puestas en la
  frase). Cada letra es un paso (sin el panel entre letras); cada
  letra que no está gasta una gota y con 6 se apaga la lámpara (vale 0). Resuelta, se perdonan 2 gotas y
  después cada una resta 0,15, nunca por debajo de 0,4 (`notaAdivina`).
- **Globos** (`verdad`), **retirada el 12-dic-2026** (`FORMATOS_RETIRADOS`): enseñaba poco y no daba tiempo de leer.
  Una forma retirada no sale en ningún intento nuevo, y una práctica a medias que la traía la arma en otra forma de la
  misma pieza al seguir (`rearmada`). El servidor la sigue calificando solo por quien tenga la página abierta desde antes.
- **Memoria** (`relaciona`, cartas boca abajo), **retirada el 26-dic-2026**: confundía y enseñaba poco, porque contaba más
  acordarse de dónde estaba cada carta que saber la lección. Sus parejas salen en Relaciona, Elige la pareja y la Carrera
  de asociaciones.
- **Laberinto** (`verdad`, 4-dic; el «Maze Chase» del catálogo): un camino con cruces, de 2 a 4 (los que alcancen con
  verdades y errores distintos de todas las versiones, sin repetir: las mismas condiciones que Globos). En cada cruce,
  dos puertas con una afirmación cada una (una verdad y un error), en un orden al azar con la semilla: la vista no dice
  cuál es la verdadera (`crucesDe`). Se toca la puerta de la verdad para avanzar; si toca la del error, esa puerta se
  cierra (cuenta como error), se ve cuál era y sigue. Cada cruce es un paso que sigue solo (sin el panel
  entre cruces, y tocar una puerta sigue enseguida); al salir, el panel trae el tono de todo el laberinto y la pantalla
  muestra el recorrido con el porqué de cada error. Vale la parte de cruces pasados al primer intento. La pista es la
  frase de una afirmación que no está en el laberinto o, si se usaron todas, la de otro cruce; nunca la de una sola de
  las puertas del cruce en que va (salvo que esa frase sostenga a la vez verdades y errores). Es la más fácil de las de
  verdad o error (se comparan dos y basta saber una), así que el reto de dominio no la usa.
- **Carrera de asociaciones** (`relaciona`, 4-dic; el «Matching Race»): de 3 a 5 parejas con todos los textos distintos.
  Las ideas de la izquierda salen de a una a la pista (en un orden al azar) y abajo están las de la
  derecha que quedan (`opcionesCarrera`); se toca la que va. Cada acierto hace avanzar la llama hacia la meta; un error
  cuenta, se ve la buena y sigue (cada idea es un paso que sigue solo, como en el laberinto). Para la última queda una
  sola abajo (por descarte) y se toca para llegar a la meta. Vale la parte de parejas acertadas al primer toque. El tiempo se muestra solo como dato: no cuenta para la
  nota. Va entre Relaciona y Elige la pareja en la dificultad (el reto de dominio usa Relaciona).

Sopa, crucigrama, ¡Atrápalas!, Adivina la palabra, el laberinto y la carrera no van contra el reloj. La prueba
de formas las juega en todas las actividades donde caben (con tres semillas, todo bien y todo mal) y revisa que nada
delate la respuesta; si una no se puede armar, el motor juega la forma de siempre.

### Las modalidades del catálogo (4-dic)

La parte «arcade» del catálogo que no es una forma de jugar sino una manera de vivir todo el intento: cuatro modalidades
más (`MODALIDADES`), una por intento al azar como las de antes. Cuentan **por actividad** (no por paso): una actividad
sale bien con el 80 % (`ACIERTO_MODALIDAD`). Solo dan puntos (en el teléfono, como las demás), **nunca cambian la nota**
y ninguna quita opciones ni ayuda. Sus reglas están en `shared/practicas.ts` (con su prueba en
`academia-practicas-calificar.test.ts`) y lo que se ve, en `client/src/components/practicas/modalidades.tsx`. Al
retomar un intento a medias, el servidor manda cómo le fue en cada actividad hecha (`items[].puntaje`) y el escalón, las
cajas abiertas y el candado se rearman solos.

- **Concurso de conocimientos** («Gameshow Quiz»): una escalera de premios, un escalón por actividad (10, 20, 30, 50, 75,
  100, 150, 200… `premiosConcurso`), con dos seguros al tercio y a los dos tercios (`segurosConcurso`). Cada actividad
  bien hecha sube un escalón, a medias (50 a 79 %) se queda, como en la escalera de fuego, y un error baja al último
  seguro (`escalonConcurso`). Al terminar la última, el premio del escalón se suma a los puntos. Se ve arriba (el premio,
  con un escudo si está asegurado), en la portada y en el panel de cada actividad («¡Respuesta correcta!» y la escalera
  con el escalón encendido y luces suaves). Sin sonidos nuevos.
- **Ruleta de desafíos** («Random Wheel»): antes de cada actividad, una ruleta de ocho gajos (animada; con «reducir
  movimiento», sin giro) cae en un desafío para esa actividad: +5, +10, puntos dobles o la pregunta de oro (+15), todos
  si la actividad sale bien (`puntosDesafio`). Cae siempre en el mismo gajo para el mismo intento y actividad
  (`gajoRuleta`): volver a entrar no lo cambia. En la rueda dice «Doble» (girado, el × se lee como un +).
- **Abre las cajas** («Open the Box»): las actividades son cajas cerradas numeradas y el alumno elige cuál abrir. El
  Relámpago va primero y «Explícalo» al final (`cajasDisponibles`). **Elegir el orden no cambia nada guardado**: el
  servidor ya acepta las respuestas de cualquier actividad (`n`) y `terminar` califica todas, así que el orden de las
  actividades en la base sigue igual. Cada caja guarda un premio (`premioCaja`: una de cada cuatro, al menos una, ×2; las
  demás, de 5 a 20); al terminarla, si salió bien queda abierta con su premio y si no, «Vacía» con lo que guardaba.
- **Sala de escape** («Escape Room»): «estás en una sala cerrada»; un candado con una casilla por actividad, y cada
  actividad bien hecha enciende un número del código (`codigoCandado`). Al terminar, con el 70 % de las casillas o más
  se abre la puerta: «¡Escapaste!» y 50 puntos (`escapa`, `ESCAPE`); si no, «Casi: inténtalo otra vez».

El resultado dice lo que logró en la modalidad (el premio del concurso, los desafíos cumplidos, las cajas con premio o
si escapó), junto a los puntos.

## 3. Cómo se escribe la práctica de una materia

El modelo es `server/academia/practicas/n1-salvacion.ts` y el formato exacto, `server/academia/practicas/tipos.ts`.

1. Lee la lección entera (su archivo en `server/academia/contenido/`): **es la única fuente**.
2. Cada lección: de 5 a 7 actividades (8 si una es el mapa). Primero unas `tarjetas`, después **al menos una actividad que se califica por
   cada objetivo** de la lección (`objetivo` = su número en `objetivos`, desde 0) y al final un `explica`. Usa las piezas
   que mejor sirven a lo que enseña la lección; no repitas una pieza sin motivo.
3. Cada actividad trae **2 versiones o más**: el mismo objetivo con otras palabras y otros ejemplos (la guiada usa una;
   la que cuenta y los repasos, otras).
4. Cada versión lleva `apoyo`: una frase **copiada tal cual** de la lección (texto, idea clave, «Para la vida» u
   objetivos). La prueba busca que esté; el alumno la ve al corregir («Lo dice la lección»).
5. Nada que la lección no diga. Las comillas « » solo para la RV1960 al pie de la letra.
6. **Que se entienda en todas sus formas** (lo que aprendimos al revisar el Nivel 1):
   - **Nada en la pantalla regala la respuesta** (26-dic: se corrigieron 128 consignas y unos 200 textos). La consigna no
     dice la palabra que falta en `completa`, y ninguna frase repite la palabra que da nombre a su grupo o a su pareja:
     con «Deben dinero en todas partes y ya no duermen» el alumno piensa; con «Las deudas ya no los dejan dormir», bajo
     «La pérdida del trabajo y las deudas», solo empareja palabras iguales.
   - `consigna` en cada versión, con el criterio primero y como pregunta: «¿Es ayuno bíblico o no lo es? Lleva cada
     frase a su grupo.» (Desliza y ¿Cuál no va? toman solo la pregunta). Di «grupo», no «recuadro».
   - Los nombres de los grupos se entienden solos («Así se ayuna» / «Así no se ayuna»), y cada frase va en uno solo.
     Para ¿Cuál no va?, un grupo con 3 frases o más.
   - Las frases se muestran mezcladas: cada una se entiende sola (nada de «también…», «lo hizo…», «esa persona»).
   - Tarjetas: ninguna respuesta sirve para otra pregunta de la misma versión (Relámpago las usa como opciones).
   - Completa: Elige la palabra junta el hueco N con la palabra que no va N; ordénalas para que cada hueco tenga su
     equivocación. Evita huecos donde cabe un sinónimo o en frases negativas.
   - Relaciona: cada idea de la derecha corresponde a una sola de la izquierda.
   - Ordena: un solo orden posible.
   - Verdad: afirmaciones del todo verdaderas o del todo falsas, sin doble negación (¿Cuál es falsa? mezcla las dos
     versiones).
   - Situación: el caso como «Quién te dice: el mensaje» (Conversación lo usa) y opciones de largo parecido (la buena
     no puede delatarse por ser la más larga). Una sola buena; las otras, errores creíbles; cada una con su explicación.
   - Los largos máximos (`LARGOS` en `validar.ts`): grupo 40, frase 90, pregunta de tarjeta 90, respuesta 120, idea del
     mapa 40, relación 28, fecha 30…
   - `pasaje`: solo con una cita escrita en la lección entre « » (los bloques `versiculo` traen solo la cita, sin el
     texto); la prueba revisa que esté copiada.
   - `mapa` (26-dic): solo donde el lugar es parte de lo que la lección enseña. Lleva el id de un mapa del atlas, de 4 a 7
     lugares y 3 o 4 preguntas; al menos dos lugares no son respuesta de ninguna. La pregunta no nombra el lugar, y no se
     responde con un nombre que ya está escrito en el mapa. `ruta: true` si las respuestas, en orden, son un viaje. No
     juntes lugares muy cercanos en un mapa grande: la prueba `server/academia-mapa-para-tocar.test.ts` revisa que en
     nueve tamaños de pantalla los letreros quepan enteros, sin pisarse, y que cada marca se pueda tocar.
7. `completa`: las palabras que no van deben ser claramente incorrectas en ese lugar; `errores` explica las típicas.
8. `explica`: clave de tipo `"corta"` (15 a 60 palabras) con 2 o 3 ideas que suman 100 y una respuesta `modelo` que
   saque 90 o más con su propia clave. Ids: `pr-<leccionId>-<actividadId>-<n>`.
9. Agrega `mision` (título, introducción y cierre) para la materia.
10. Regístrala en `server/academia/practicas/index.ts` y corre
    `npx tsx --test server/academia-practicas.test.ts server/academia-practicas-calificar.test.ts server/academia-practicas-formas.test.ts server/academia-mapa-para-tocar.test.ts`.
    La de las formas juega cada actividad en todas sus formas, todo bien y todo mal, y revisa que nada delate la
    respuesta.
11. Revísala en el panel (abajo) y pruébala como alumno. Las prácticas entran en la **huella de la aprobación
    doctrinal**: al publicarlas, la materia pide aprobarse otra vez.

Cuando todas las lecciones de una materia tienen práctica, la materia queda **completa**.

## 4. La nota

- Las prácticas entran en la nota **solo** en las materias completas, y **solo** para quien empieza la materia desde el
  día en que quedó completa (`academia_practicas_config.desde`, que se anota sola al arrancar el servidor). Quien ya la
  cursaba termina con la fórmula de antes.
- El componente «Prácticas» es el promedio de la mejor práctica que cuenta de cada lección (la que falta cuenta 0).
  Como se puede repetir (vale la mejor), ayuda a subir la nota a quien va abajo, según su peso.
- **El tutor virtual** (17-dic, docs/academia-tutor.md) sube el componente «Prácticas» en 1 por cada lección con un
  error corregido con él, hasta 3 por materia y sin pasar de 100. No toca la nota de ninguna lección.
- **La práctica final que no llega a 100** (27-dic) pasa sola a la Administración, que le deja esa nota o se la sube, sin
  avisarle al alumno (docs/academia-panel.md, «Las prácticas finales»).
- **Los puntos extra** se suman a la nota de la materia aprobada (`recalcularMateria` y `reconsiderarMateria`):
  `nota = nota sin extra + extra`, hasta 100. Las aprobadas por suficiencia o convalidadas no tienen reto.
- Pesos por defecto (`PESOS_CON_PRACTICAS`, en %, equilibrados el 23-nov): Nivel 1: final 40, prácticas 30, repasos
  15, versículo 15. Nivel 2: final 35, prácticas 25, mini 15, escritos 15, versículo 10. Niveles 3 a 5 y
  especialidades: final 30, prácticas 25, mini 15, escritos 20, versículo 10. Fuera de eso, `PESOS_NIVEL` pone las
  prácticas en 0.
- **Al aprobar** quedan guardados los pesos con que aprobó (`academia_materias.pesos_aprobada`): un cambio de pesos
  después no le cambia la nota. Lo aprobado antes de esto sigue con la fórmula de antes.
- `pesosDeAlumno` (`server/academia-practicas-nota.ts`) decide los pesos de cada alumno; lo usan el cálculo de la
  nota, la página de la materia, la gestión y el perfil. `practicasObligatorias` dice si el examen final las pide.
- La Administración cambia los pesos de cada nivel y saca o pone las prácticas en la nota de cada materia (siguen
  funcionando aunque no cuenten). El componente se puede ajustar a mano en la gestión, como los demás.
- **Las insignias**: cada materia aprobada da su insignia enmarcada (con su nota y su medalla) en la vitrina del
  expediente, y ya no un certificado. Los certificados quedan para los logros mayores: cada nivel, cada especialidad y
  la graduación. Los certificados de materia emitidos antes del 23-nov siguen valiendo y se verifican igual.

## 5. El panel

`/admin/academia?tab=practicas` (con `&pmateria=<id>` abre una materia). Va en tres partes: **Materias** (empieza por las que
tienen alumnos, con buscador), **Necesitan ayuda** y **Pesos**.

- el estado de cada materia (lecciones con práctica, alumnos, intentos, promedio) y el interruptor «en la nota»;
- los pesos de la nota con prácticas, por nivel;
- «Necesitan ayuda»: quien falló 3 veces seguidas el mismo objetivo;
- por materia: cada actividad con su acierto y el error más elegido, todas sus versiones con las respuestas, «Probar
  como alumno» (la Administración prueba sin inscribirse y nada cuenta) y la planilla de resultados (CSV).

La revisión doctrinal de cada materia (`/admin/academia/contenido/<id>`) tiene la pestaña «Prácticas» con lo mismo.

## 6. La parte técnica

| Qué | Dónde |
| --- | --- |
| Tipos, formas, modalidades, calendario, estrellas, estados, pesos | `shared/practicas.ts` |
| Formato del contenido y la revisión automática | `server/academia/practicas/tipos.ts`, `validar.ts` |
| Registro de las prácticas | `server/academia/practicas/index.ts` |
| Armar, mostrar y calificar cada pieza en cada forma | `server/academia-practicas-calificar.ts` |
| Rutas, intentos, formas y modalidad de cada intento, calendario, medallas, panel | `server/academia-practicas.ts` |
| La nota y si la práctica es obligatoria | `server/academia-practicas-nota.ts` |
| Reproductor (modalidades), piezas, formas, «Así se juega», segunda oportunidad, resultado, camino, panel | `client/src/components/practicas/` (las modalidades del catálogo, en `modalidades.tsx`; sus dinámicas, en `dinamicas.tsx`; la segunda oportunidad, en `segunda.tsx`; el mapa, en `mapa-para-tocar.tsx`, que se baja aparte, y el lugar de cada letrero, en `sitios.ts`) |
| Insignias y vitrina | `client/src/components/academia/insignias.tsx` |
| El cuadro de honor (clasificación, comunidad y perfiles) | `shared/academia-honor.ts`, `server/academia-honor.ts`, `academia-honor.tsx`, `academia-honor-alumno.tsx` |
| Páginas | `academia-practica.tsx`, `academia-practicar.tsx`, `academia-practicar-sesion.tsx`, `academia-juego.tsx` |

Tablas (aditivas; se borran con la cuenta): `academia_practicas_intentos` (cada intento con el estado de sus
actividades, su forma y su modalidad), `academia_practicas_respuestas` (cada respuesta, para el panel),
`academia_practicas_lecciones` (lo de cada lección: guiada, mejor, estrellas y lo de cada objetivo),
`academia_practicas_items` (el calendario de cada actividad), `academia_practicas_revisiones` (lo que la Administración
decidió en cada práctica final), `academia_practicas_marcas`, `academia_practicas_medallas`,
`academia_practicas_config` y `academia_practicas_pesos`.

Rutas del alumno (`/api/academia/practicas/…`): `leccion/:id`, `leccion/:id/empezar`, `intento/:id/responder`,
`intento/:id/pista`, `intento/:id/terminar`, `intento/:id/segunda`, `dia`, `dia/resumen`, `materia/:id`,
`materia/:id/mision`, `juego`, `juego/marca`, `medallas`. Del panel (`/api/academia/direccion/practicas…`): la lista,
`materia/:id`, `pesos`, `materia/:id/cuenta`, `materia/:id/resultados.csv` y `alumno/:userId/:materiaId`.

Un intento a medias se retoma durante un día (en el teléfono se corta a veces); los intentos empezados de la que cuenta
también cuentan para el límite del día. Un intento de antes de las formas se sigue jugando: sus actividades toman la
forma de siempre.

**La versión del reproductor** (`REPRODUCTOR`, 4-dic): un teléfono con la página abierta desde antes de una publicación
tiene el reproductor de antes, que no sabe jugar las formas ni las modalidades nuevas. Por eso el reproductor manda su
versión al empezar (`reproductor` en `leccion/:id/empezar`, `materia/:id/mision` y `dia`) y el servidor solo le da lo que
conoce (`conoce`, `modalidadesPara`): sin versión, es el de antes y le tocan las formas y modalidades de siempre. Al
agregar una forma o modalidad que el reproductor de antes no sabría dibujar, se sube `REPRODUCTOR` y se anota en
`DESDE_REPRODUCTOR`. (Va por la 4, la de «En el mapa»: a un reproductor de antes esa actividad no le llega.)

**Si se publica con una práctica a medias** (`seguir`, 26-dic): al retomarla sigue donde iba. La actividad sin terminar a la
que se le cambiaron las palabras de sus huecos se arma otra vez (`bancoViejo`), porque el intento guarda las palabras para
elegir; la que iba en una forma que se retiró se arma, desde el comienzo, en la que sigue en su lugar (`rearmada`); y a la
página abierta desde antes que no conoce una de las que faltan se le pide abrirse otra vez.

**La segunda oportunidad por dentro** (31-dic): al terminar, el servidor califica y guarda como siempre y, además, manda lo
que se falló ya armado para sus dos vueltas (`segunda`, de `paraSegunda`), sin las respuestas. Cada respuesta va a
`intento/:id/segunda` con todas las que lleva esa actividad en esa vuelta; el servidor la arma otra vez (`otraVez`, con una
semilla fija por intento y actividad), la corrige y devuelve la corrección de la última (`responderSegunda`). **No escribe
nada en la base**, y por eso no puede mover la nota. En el teléfono la juega el mismo reproductor, montado aparte
(`segunda`), y entre una vuelta y otra solo queda lo que falta (`vueltaDe`). Una página abierta desde antes no lee `segunda`
y va directo al resultado; y si no se pudo armar, también.

## 7. El cuadro de honor

`/academia/cuadro-de-honor` (26-nov, pedido de Luis): lo ven los estudiantes inscritos y la Administración, nunca es
público.

- **La clasificación**, general y por nivel. Los **puntos de honor** son la suma de las notas de las materias aprobadas
  sin los puntos extra, más la mitad de los puntos extra (`puntosDeHonor`). A igual puntaje va primero el mejor promedio
  sin extra (quien respondió todo bien no queda debajo de quien llegó con práctica), después quien aprobó más materias y
  después quien llegó antes (`compararHonor`). Los tres primeros van en un podio.
- **La comunidad**: los estudiantes activos y los egresados, con buscador por nombre.
- **El perfil** de cada uno: su puesto (general y en su nivel), sus números, los niveles que cerró, su vitrina de
  insignias y sus medallas de práctica.
- Solo se muestra el nombre corto (primer nombre y primer apellido), el nivel, el país y la iglesia; nunca el teléfono ni
  el correo. Cada estudiante puede ocultarse (`academia_alumnos.en_cuadro`; por defecto se muestra).

## 8. Las metas del día (12-dic, retiradas el 24-dic)

Tres metas cortas por día que daban puntos de fuego. Luis pidió quitarlas el 24-dic porque no contaban en la nota y
confundían. La tabla `academia_metas_dia` se queda con lo que cada alumno ganó, y esos puntos siguen en su nivel de fuego.

## 9. El tutor virtual (17-dic)

Bernabé, el tutor de la academia (o el personaje del alumno, si lo prefiere), repasa con el alumno lo que se le pasó en
las prácticas: antes de cada actividad le muestra qué falló, de qué lección y un consejo; se la deja intentar otra vez
y se la explica con la frase de la lección. No es obligatorio. Da 5 puntos por error corregido y 2 si queda a medias,
con un tope de 30 al día, que suman al nivel de fuego y a la pestaña «Prácticas» del cuadro de honor. El repaso es un
intento con el modo `tutor` y no entra en la nota de las lecciones ni en las metas del día. Todo está en
docs/academia-tutor.md.
