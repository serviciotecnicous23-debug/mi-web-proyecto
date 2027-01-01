# La historia, las misiones y la tabla de cada juego de mesa

Pedido de Luis (26-dic-2026): que los juegos de mesa «no sean simplemente juegos muertos, sino que tengan una dinámica y una
historia en sí mismo». Desde el 27-dic-2026 cada uno de los 18 trae lo suyo, siempre igual por dentro y distinto por fuera.

## Qué ve la persona
En `/juegos/mesa/<juego>`: **Jugar · Historia · Misiones · Tabla** (y **Piezas**, solo el ajedrez; `?ver=historia` abre esa parte).
- **Historia**: 5 capítulos (3 en tres en raya). En cada uno juega contra quien lo cuenta (David, Rut, Ester…), con su nivel,
  sus opciones y su versículo. Tres estrellas: ganar y dos metas más. Las estrellas se juntan entre partidas; ganar abre el que sigue.
- **Misiones**: tres al día, las mismas para todos, a 40 puntos; las tres juntas, 40 más.
- **Medallas**: tres por juego (o cuatro), en bronce, plata y oro: 50, 100 y 200 puntos.
- **Rangos**: cinco por juego, con nombre propio (0, 150, 600, 1800 y 4500 puntos).
- **Tabla**: la semana (empieza el lunes), siempre y amistades. En `/juegos` está la de todos los juegos sumados.
- «Basta» y «Dibuja y adivina» no llevan historia: se juegan solo entre personas.
- «¿Quién es sabio?» usa este mismo camino (id `sabio`), con 22 capítulos que son lámparas: `docs/quien-es-sabio.md`.
- Los juegos de palabras y de pensar, también, con 6 capítulos cada uno: `docs/palabras-y-mente.md`.
- «Las doce tribus» y «Esgrima bíblica», con 7 capítulos cada uno (`caminos-preguntas.ts`): `docs/juegos-de-preguntas.md`.

## Dónde está cada cosa
| Pieza | Archivo |
|---|---|
| El motor (puntos, topes, racha, misiones, estrellas) | `shared/mesa/avance.ts` |
| Lo de cada juego: rangos, hechos, misiones, medallas, historia y narradores | `shared/mesa/caminos.ts` |
| Los versículos (Reina-Valera 1960, al pie de la letra) | `shared/mesa/caminos-versos.ts` |
| Los hechos de una partida (cuántas comió, cuántas coronó…) | `shared/mesa/hechos.ts` |
| Repetir una partida jugada en un teléfono | `rejuega` en `shared/mesa/hechos.ts` |
| Las pantallas | `client/src/games/camino/` (clases `cj-`) |
| El servidor y la tabla `juego_avance` | `server/juego-avance.ts` |
| Las pruebas | `shared/mesa-caminos.test.ts` |

## Quién decide los puntos
- **Contra la computadora**: el teléfono manda la partida (semilla y jugadas) y el servidor la repite entera. Si no da lo mismo, no vale.
  Una partida repetida no suma dos veces.
- **En línea**: los hechos los anota la sala mientras se juega. Con dos personas o más cuenta como «en línea».
- **Sin cuenta**: el avance se queda en el aparato (`mesa-camino-v1`) y, al entrar, se manda para que el servidor lo repita y lo sume.
- Una partida da de 5 a 60 puntos según el nivel y si ganó, con tope de 400 al día por juego. Lo demás no tiene tope.

## Agregar un juego o cambiar un capítulo
1. Sus datos en `CAMINOS` y, si trae un hecho nuevo, su cuenta en `hechos.ts`.
2. Nunca quitar ni cambiar el orden de los capítulos: las estrellas se guardan por su lugar. Agregar al final, sí.
3. Medir antes si las metas se pueden lograr jugando muchas partidas simuladas; ninguna debe salir imposible.
4. Los versículos, con `versos-caminos.py`; el retrato del narrador en `retratos/<id>.webp` y su cara en `retratos/cara/<id>.webp`.

## El arte
`client/public/arte-juegos/v1/retratos/` (57 retratos de 640 px y su `cara/` de 160 px) y `medallas/` (`bronce`, `plata`, `oro` y
`rango1` a `rango5`). Pintados con FLUX.2 Klein 4B en la computadora del ministerio. Sin cruces, ni barcos con mástil, ni estrellas
de cuatro puntas.
