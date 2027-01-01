# El tutor virtual de la academia

Pedido de Luis el 16-dic-2026 («para luego»), hecho el 17-dic. Es un tutor al estilo de Duolingo, pero el tutor es un
personaje: ayuda con lo que se le pasó al alumno en las prácticas, se lo muestra, se lo explica y lo repasa con él. No
es obligatorio. Repasar da unos pocos puntos, para que valga la pena practicar.

Lo que dijo Luis del tutor (17-dic): «el tutor debería de ser el director o un personaje de la academia que represente
la visión. Puede ser un personaje carismático de la Biblia».

## 1. Quién es el tutor

- **Bernabé**, el tutor de la academia. Se llama así por Hechos 4:36: los apóstoles le pusieron Bernabé, «que traducido
  es, Hijo de consolación» (RV1960, comprobado con la Biblia del sitio). Animaba a los discípulos nuevos, acompañó a
  Saulo cuando los demás le tenían miedo y le dio otra oportunidad a Juan Marcos: acompaña a quien se equivoca hasta que
  lo aprende. Es un maestro mayor, de barba canosa, con el uniforme negro del ministerio, la estola de servicio y su
  libro (`ASPECTO_BERNABE` en `shared/academia-tutor.ts`).
- **El personaje del alumno**, si lo prefiere y ya lo creó. Se elige en «Mi tutor» y se recuerda en el teléfono
  (`localStorage`, clave `academia:tutor`).
- Se dibuja con el personaje 2D vivo de la academia (`Personaje2D`, docs/academia-personajes-vivos.md) y todo pasa por
  un único componente, `FiguraTutor` (`client/src/components/practicas/tutor.tsx`). Cuando lleguen los maestros bíblicos
  con su propio dibujo (fase 2 de los personajes vivos), Bernabé se cambia solo ahí.
- La llama (la mascota que se propuso) no sale mientras Luis no apruebe su diseño.
- Lo que dice el tutor son frases suyas (`DICHOS_TUTOR`, `CONSEJO_PIEZA`, `INTRO_FICHA`) y ninguna se presenta como cita
  de la Biblia. La única cita es la de Hechos 4:36, al pie de la letra y con su referencia.

## 2. Lo que ve el alumno

| Dónde | Qué |
|---|---|
| Al terminar una práctica con errores | Después de «Repasa lo que fallaste», el tutor ofrece repasarlos: «Repasar con Bernabé» abre el repaso de esa práctica. Va lejos del personaje del nivel de fuego, para que no queden dos personajes juntos. |
| Mi salón y Practicar | La tarjeta del tutor: cuántos errores esperan, el botón para repasar y los puntos de hoy. En «Practicar», si hay errores, va en un renglón antes del camino de estrellas (`FilaTutor`); si no hay, la tarjeta va después. |
| `/academia/tutor` («Mi tutor») | El tutor de pie con su saludo; por repasar, puntos de hoy y corregidos; quién te acompaña; lo que se te pasó por materia (con «Repasar esta materia»); cómo funciona y por qué se llama Bernabé. |
| `/academia/tutor/repaso` | El repaso: hasta 6 errores (`?intento=` los de una práctica, `?materia=` los de una materia; sin nada, los más recientes). |
| Cuadro de honor, pestaña «Prácticas» | Los puntos del tutor suman, con la línea «N de tus puntos son del repaso con tu tutor». |

**El repaso, actividad por actividad:**

1. La ficha del tutor: qué se le pasó, de qué lección y materia, lo que practica (el objetivo, en español como la
   lección), cuántas veces y cuándo, lo que eligió la vez pasada (si fue una opción) y el consejo de su clase de
   actividad. La primera ficha saluda; la que ya se pasó varias veces anima.
2. «Intentarla otra vez»: la misma actividad y la misma versión, en su forma de siempre.
3. «Pedir ayuda a tu tutor» muestra la frase de la lección (la pista de siempre); con ayuda vale como mucho 2 puntos.
4. Al responder: la explicación, la frase de la lección y su referencia. Si queda corregida (80 o más) sale
   «¡Corregida!»; si le faltó un detalle, el título dice «Corregida: mira el detalle que faltó».
5. En el repaso, el compañero de práctica **es** el tutor (con sus frases y su nombre): nunca salen dos personajes.
   Cada acierto es una corrección, y la celebra.
6. Al final: cuántas corrigió, los puntos del tutor con la barra del tope del día, lo que subió en sus notas, el nivel
   de fuego y «Seguir repasando» si quedan más.

Durante el repaso no se ven puntos: los decide el servidor al terminar.

## 3. Las reglas (`TUTOR` en `shared/academia-tutor.ts`)

| Regla | Valor |
|---|---|
| Error | Una actividad de una práctica que salió con menos de 80 |
| Corregida en el repaso (80 o más) | 5 puntos |
| A medias (de 50 a 79), o corregida con la ayuda | 2 puntos |
| Un mismo error, en toda su vida | Como mucho 5 (repasarlo a medias varias veces no suma más) |
| Tope del día (día de Texas) | 30 puntos |
| Errores por repaso | 6 |
| Cuánto espera un error | 60 días |
| La nota de prácticas de la materia | +1 por cada lección con un error corregido con el tutor, hasta +3 por materia y sin pasar de 100 |

- **Decisión sobre la nota:** sí toca la nota, con un tope pequeño y explicado en pantalla. Solo sube el componente
  «Prácticas» y solo en las materias donde las prácticas cuentan; la nota de la materia se mueve menos de un punto.
  Nunca toca la nota de una lección.
- Los puntos suman al nivel de fuego, a los logros por puntos y a la pestaña «Prácticas» del cuadro de honor.
- Un error se cierra cuando se corrige con el tutor (da sus puntos) o cuando sale bien en una práctica normal (sin
  puntos: ya lo aprendió). Lo que vuelve a fallar en el repaso sigue guardado, con una vez más. La segunda oportunidad
  (31-dic, al final de la práctica: docs/academia-practicas.md) no lo cierra, para no quitarle esos puntos.
- El repaso no entra en la nota de ninguna lección ni en las respuestas que mira la Administración. Sí cuenta como tiempo
  y días de estudio.

## 4. La parte técnica

- **Tablas** (aditivas, en `ensure-schema`; se borran con la cuenta):
  - `academia_tutor_errores`: el último error de cada actividad (una fila por alumno y actividad); pendiente mientras
    `cerrado_at` está vacío, y `como` dice cómo se cerró («tutor» o «practica»).
  - `academia_tutor_puntos`: cada actividad respondida en un repaso, con lo que valía (`vale`) y lo que se dio
    (`puntos`, ya con el tope del día). Nunca se borra: de aquí salen los puntos y el bono de la nota.
- **Al responder** cualquier práctica se anota o se cierra el error (`anotarRespuesta`). La primera vez se sembraron los
  errores de los 30 días anteriores (`sembrarErrores`).
- **El repaso** es un intento del motor de prácticas con el modo `tutor` (`empezarTutor` y `terminarTutor` en
  `server/academia-practicas.ts`; las cuentas en `server/academia-tutor.ts`).
- **Rutas:**
  - `GET /api/academia/tutor`: lo que muestra «Mi tutor» (pendientes por materia, la lista, los puntos de hoy y las
    reglas).
  - `POST /api/academia/tutor/empezar` con `intento`, `materia` o nada: el repaso abierto de hoy se retoma si es del
    mismo pedido (también si ya respondió todo: el reproductor lo termina y muestra el final). Si pide otra cosa, o el
    abierto es de hace más de un día, ese se cierra con sus puntos y se arma uno nuevo. Con `retomar: true` («Seguir el
    repaso», al volver a la página o recargarla) sigue el abierto, sea cual sea. Sin nada que repasar responde 409 y la
    página dice «¡Estás al día!».
- **Pantallas:** `components/practicas/tutor.tsx` (quién es, la tarjeta, el aviso, la ficha, elegir el tutor y
  `FiguraTutor`), `tutor-resultado.tsx` (el final), `pages/academia-tutor.tsx` y `pages/academia-tutor-repaso.tsx`. En
  el reproductor, el modo `tutor` muestra la ficha antes de cada actividad, esconde los puntos y pasa al compañero las
  frases del tutor (`dichos`, `etiqueta`, `corrige` en `companero.tsx`).
- **Pruebas:** `shared/academia-tutor.test.ts` (puntos, tope del día, un error da como mucho 5, el bono de la nota y que
  las frases sean enteras y sin género).
- **Traducciones:** las frases están enteras en `shared/academia-tutor.ts` (catálogo «academia») y en las pantallas
  (catálogo «sitio»). La cita de Hechos 4:36 y el objetivo de la lección se quedan en español (`data-no-traducir`).

## 5. Para cambiar algo

- Los puntos, el tope o el bono: `TUTOR` en `shared/academia-tutor.ts`, y sus pruebas.
- Quién es el tutor o cómo se dibuja: `FiguraTutor` y `ASPECTO_BERNABE`.
- Lo que dice: `DICHOS_TUTOR`, `CONSEJO_PIEZA` e `INTRO_FICHA` (frases enteras y sin adjetivos con género, y después
  traducir como explica docs/idiomas.md).
