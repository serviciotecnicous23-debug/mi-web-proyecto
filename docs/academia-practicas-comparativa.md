# Motor de prácticas: comparativa con Duolingo y las demás

Empezó el 12-dic-2026, a pedido de Luis: «revises el motor de prácticas completo y veas qué innovaciones podemos
implementarle… compara con programas ya altamente capacitados… como Duolingo». Es el mismo sistema de desarrollo
comparativo del personaje (docs/academia-personaje-comparativa.md):

- se mide contra los mejores;
- se anota en qué fallamos;
- se mejora por versiones;
- se vuelve a medir.

## 1. Contra qué se mide

- **Duolingo.**
  - Birdbrain predice qué tan probable es que cada alumno acierte cada ejercicio, y arma la lección con lo que no es
    ni muy fácil ni muy difícil.
  - Sus personajes pasan de un reposo a un estado de acierto o de error según la respuesta: máquinas de estados en Rive.
  - Tiene misiones diarias (tres), misiones con amigos, rachas compartidas, ligas y racha con protección.
  - Desde julio de 2025 usa "energía" en lugar de vidas: cada ejercicio gasta y cada error gasta más. Muchos usuarios lo
    criticaron.
- **Quizlet (Aprender):** rondas que repiten lo fallado hasta acertarlo y pasan de elegir a escribir.
- **Anki:** repaso espaciado puro. Cada tarjeta vuelve cuando está a punto de olvidarse.
- **Khan Academy:** niveles de dominio por habilidad y retos de dominio.
- **Brilliant:** problemas interactivos, explicación al momento y un personaje tutor animado (también en Rive).
- **Kahoot:** competencia en vivo, música y podio.

## 2. La tabla

De 0 a 5, por estimación propia, con lo que cada uno ofrece hoy. "Antes" es el motor hasta el 11-dic y "ahora" es la
versión 2 del 12-dic.

| Lo que se mide | Duolingo | Quizlet | Anki | Khan | Brilliant | Kahoot | Antes | Ahora |
|---|---|---|---|---|---|---|---|---|
| Variedad de ejercicios | 4 | 3 | 1 | 3 | 5 | 2 | 5 | 5 |
| Hecho con el texto de cada lección | 4 | 3 | 3 | 5 | 5 | 3 | 5 | 5 |
| Devolución al momento y explicada | 4 | 3 | 2 | 4 | 5 | 2 | 5 | 5 |
| Se adapta a cada alumno | 5 | 4 | 4 | 4 | 3 | 1 | 3 | 3 |
| Repaso espaciado | 4 | 3 | 5 | 3 | 2 | 0 | 4 | 4 |
| Personaje y emoción en la práctica | 5 | 1 | 0 | 2 | 4 | 2 | 2 | 4 |
| Sonido, vibración y animación | 5 | 2 | 1 | 2 | 4 | 5 | 5 | 5 |
| Rachas y hábito | 5 | 2 | 2 | 3 | 4 | 1 | 4 | 4 |
| Metas del día y misiones | 5 | 1 | 1 | 2 | 3 | 0 | 1 | 1 |
| Comunidad y clasificación | 5 | 2 | 0 | 2 | 2 | 5 | 3 | 3 |
| Nota justa y el error no se cobra | 2 | 4 | 4 | 4 | 4 | 3 | 5 | 5 |
| Lo fallado vuelve en la misma práctica | 5 | 5 | 5 | 3 | 4 | 1 | 3 | 3 |
| Acompañamiento con IA | 4 | 2 | 0 | 5 | 3 | 2 | 0 | 0 |
| **Promedio** | **4,4** | **2,7** | **2,2** | **3,2** | **3,7** | **2,1** | **3,5** | **3,6** |

Con la versión 3 (31-dic), «Lo fallado vuelve en la misma práctica» sube de 3 a 5 y el promedio, a 3,8. Lo demás no se
volvió a medir.

En lo que más pesa para aprender estamos a la altura o por encima:

- el contenido propio de cada lección;
- la devolución explicada, con la frase de la lección, su cita y "relee esa parte";
- la variedad;
- una nota justa.

## 3. En qué fallábamos (por qué se sentía básico)

1. **El personaje solo salía al final.** Duolingo y Brilliant tienen un personaje que vive la práctica contigo. El
   nuestro solo celebraba en el resultado. → Hecho en la versión 2: el compañero de práctica.
2. **No hay metas cortas para hoy.** Las misiones diarias de Duolingo dan una razón para volver cada día. Nosotros solo
   tenemos metas largas: los logros, el nivel de fuego y la racha. → Se hizo (fase A) y se retiró: Luis no las quiere.
3. **Lo fallado no vuelve en la misma vuelta.** En Duolingo y en Quizlet lo que fallas reaparece antes de terminar,
   hasta que lo aciertas. Nosotros lo repasamos con tarjetas en el resultado y lo traemos en la práctica del día, pero
   no se vuelve a intentar enseguida. → Hecho en la versión 3: la segunda oportunidad.
4. **La adaptación no tiene un modelo de dificultad.** Los escalones de cada objetivo decidían la forma difícil y la
   práctica del día (retirada el 24-dic). Falta saber qué tan difícil es cada actividad para todos. → Fase D.
5. **Una forma que no enseñaba:** los globos. Las frases subían y no daba tiempo de leerlas. → Retirada en la versión 2
   (#321).

## 4. Versión 2 (12-dic): lo que se hizo

- **Retiramos los globos** (`FORMATOS_RETIRADOS`). Ya no salen en ningún intento nuevo, y los intentos que ya los traían
  se terminan y califican igual. (Desde el 26-dic, una práctica a medias que los traía los arma en otra forma al seguir:
  docs/academia-practicas.md.)
- **El compañero de práctica** (`client/src/components/practicas/companero.tsx`). El personaje de estudio del alumno se
  para en la esquina de abajo, sobre la hoja de la respuesta o sobre "Comprobar", y reacciona:

  | Momento | Gesto | Lo que dice |
  |---|---|---|
  | Al abrir la práctica | Saluda | "¡Vamos juntos!" y parecidas |
  | Un acierto | Asiente | Nada (no interrumpe) |
  | Acertar después de fallar | Asiente | "¡Eso es! Ya lo tienes." |
  | 3 seguidas | Su propio gesto si es de fiesta (aplaude, pulgar, salto, alaba); si no, salta | "¡Sigue así!" |
  | 5 seguidas | Salta y asiente | "¡Estás en racha!" |
  | 10, 15, 20… seguidas | Baila un momento | "¡Qué racha! Sigue con todo." |
  | A medias | Explica | "¡Casi! Te faltó poco." |
  | Un error | Explica | "Con calma: así se aprende." |
  | Dos errores seguidos | Explica | "Respira y vuelve a leer con calma." |
  | La última (después del anuncio grande) | Asiente | "¡Ya casi llegas!" |
  | Pide la pista | Explica | "Buena idea: la pista te guía." |
  | 45 s sin responder | Explica | "Si te atoras, arriba tienes una pista." |

  - **Las reglas:**
    - no da ni quita puntos, porque eso lo decide el servidor;
    - nunca se burla: no niega con la cabeza;
    - las frases son enteras, se traducen y no tienen género;
    - no repite la misma frase seguida;
    - espera a que se cierre "Así se juega";
    - se esconde en el resultado (allí ya celebra el personaje del nivel de fuego) y durante la cuenta 3, 2, 1.
  - **Se quita y se pone** desde la portada de la práctica ("Practicar sin mi compañero"). La elección se recuerda en el
    equipo.
  - **En el motor del personaje:**
    - `PLAN_GESTO` suma `asiente`, `explica` y `baila`;
    - `Personaje3D` tiene `acompana`, que quita las brasas y los gestos solos y lo deja a 24 cuadros por segundo para
      cuidar el teléfono;
    - el servidor da el aspecto con `GET /api/academia/aspecto`, que solo lee: no cuenta logros ni gasta la bienvenida.
  - **Sin figura viva:** si el teléfono no puede con la figura viva, queda su retrato con los globos y un saltito.

### Versión 3 (31-dic): lo que se hizo

Cómo funciona cada cosa está en docs/academia-practicas.md, sección 1.

- **La segunda oportunidad** (`segunda.tsx`): lo que salió mal o a medias vuelve al final de la misma práctica, en otra
  forma o en otro orden si se puede, y como mucho dos vueltas. En Duolingo la lección no termina hasta acertarlo todo; aquí hay tope
  para que nadie quede atrapado, y se puede saltar. No cambia la nota ni da puntos: se le dice antes y después.
- **El compañero explica «Así se juega»**: una frase corta por cada forma, sin tapar los pasos.
- **Los personajes reaccionan al tocar** (gesto `asoma`): el compañero se inclina a mirar lo que se toca, y en los alfabetos
  griego y hebreo de las lecciones lo hace quien enseña. Callado, con freno y siempre igual: no dice si es la correcta.

## 5. Lo que se descartó y por qué

- **Vidas o energía.** Aquí vale la mejor y se practica sin límite. Cobrar los errores va contra eso, y Duolingo mismo
  reconoció que las vidas no eran la forma más eficaz de apoyar el aprendizaje.
- **Ligas con descenso.** Luis no quiere que nadie se sienta excluido, por eso la clasificación de la materia muestra a
  todos.
- **Gemas, tienda y anuncios.** No van con el ministerio.

## 6. Lo que sigue, por fases

- **A. Misiones del día.** (Retiradas: Luis quitó las metas y el repaso del día en #369. No volver a ponerlas.) Tres metas
  cortas por día, por ejemplo:
  - termina una práctica;
  - acierta 5 seguidas;
  - saca 80 o más;
  - haz el repaso del día.

  Las elige y las cuenta el servidor con lo de hoy, y dan chispas para el nivel de fuego. Completar las tres abre un
  cofre con un premio extra, y el compañero lo celebra. Solo cambios aditivos en la base.
- **B. Segunda oportunidad.** (Hecha el 31-dic, en la versión 3: solo enseña, no da nota ni puntos.)
- **C. El compañero en más lugares.** Ya explica "Así se juega" (31-dic). Falta que aparezca como el alumno en las
  conversaciones (la forma "Conversación").
- **D. Dificultad medida.** Con lo que contestan todos se estima qué tan difícil es cada actividad para cada nivel, para
  escoger lo que está "ni muy fácil ni muy difícil", como Birdbrain pero sin IA de pago. Lo iba a usar la práctica del día,
  que se retiró: habría que decidir dónde (la práctica de la lección las trae todas), y con pocos alumnos hay pocas
  respuestas para medir.
- **Fase 6 (IA): "explícame mi respuesta".** Solo con permiso de Luis, por su costo mensual.

## Fuentes

- Birdbrain: [blog de Duolingo](https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain) y
  [IEEE Spectrum](https://spectrum.ieee.org/duolingo).
- Personajes con estados de acierto y error:
  [blog de Duolingo sobre los visemas](https://blog.duolingo.com/world-character-visemes) y
  [Rive sobre la videollamada con Lily](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life).
- Energía en lugar de vidas: [blog de Duolingo](https://blog.duolingo.com/duolingo-energy/) y
  [Android Authority](https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/).
- Misiones y rachas con amigos: [misiones con amigos](https://blog.duolingo.com/friends-quests/) y
  [funciones sociales](https://blog.duolingo.com/friends-social-features/).
- Personaje tutor de Brilliant:
  [Rive](https://rive.app/blog/brilliant-builds-its-math-and-coding-tutor-character-with-rive).
