# Palabras y mente: los juegos de palabras y de pensar

Pedido de Luis (27-dic-2026): «juegos interactivos bíblicos como una sopa de letras bien completa, crucigramas y juegos mentales de ese
tipo, pero adaptado a la Biblia, con una múltiple variedad». Es una carpeta más de Juegos (`/juegos/mente`), al lado de las de mesa,
los arcades y los juegos de la Biblia.

## Los juegos
| Id | Nombre | Qué se hace |
|---|---|---|
| `sopa` | Sopa de letras | 32 temas. Las letras que sobran, leídas en orden, dicen un pedazo de la Biblia. También con «Solo pistas»: no se ven las palabras |
| `crucigrama` | Crucigrama | Pistas de toda la Biblia, con su cita para buscarla; se puede pedir una letra o revisar lo escrito |
| `lamparas` | Diez lámparas | Letra por letra: cada una que no está apaga una de las diez lámparas (Mateo 25) |
| `rollo` | El rollo de Baruc | Volver a juntar un versículo roto en pedazos y decir de dónde es (Jeremías 36) |
| `pared` | La escritura en la pared | Un versículo escrito con señales: hay que descubrir qué letra es cada una (Daniel 5) |
| `frutos` | Los nueve frutos | El fruto del Espíritu, cada uno una sola vez por fila, columna y cuadro (Gálatas 5) |
| `panes` | Cinco panes y dos peces | Palabras con siete letras: con cada una comen más personas, hasta los cinco mil (Juan 6) |
| `piedras` | Doce piedras | De una palabra a otra cambiando una sola letra por vez, sin pasar de doce (Josué 3 y 4) |
| `redes` | La red y las cestas | Dieciséis peces que van de a cuatro, según lo que tienen en común (Mateo 13) |
| `cordon` | El cordón de grana | Colgar los hechos de la Biblia en el orden en que pasaron (Josué 2) |
| `asientos` | Los asientos del banquete | Con unas pistas se sabe quién va en cada asiento; siempre hay una sola manera (Mateo 8) |
| `mosaico` | Mosaicos | Los números de cada fila y columna descubren un dibujo de la Biblia, sin adivinar |
| `rompecabezas` | Rompecabezas | Veintiocho pinturas de la Biblia en 16, 36 o 64 piezas que encajan |

Todos traen lo mismo que los de mesa (`docs/camino-de-los-juegos.md`): historia de 6 capítulos con tres estrellas, tres misiones al día,
medallas, rangos y tabla. Y además:
- **El de hoy**: un tablero nuevo cada día, el mismo para todos. La fila «Los de hoy» sale arriba de la carpeta. Cuenta una vez, y vale
  ese día y el siguiente (para quien lo empezó de noche). Quien pide la solución ya no puede cobrarlo.
- **Retar**: un enlace con el mismo tablero y los puntos que hizo quien lo manda (`?reto=`). No lleva el nombre de nadie.
- **Seguir después**: la partida se guarda en el aparato con cada jugada; al volver se repiten las jugadas y sigue donde iba. Cada juego
  guarda hasta tres a la vez: la del día, la de la historia y una suelta.
- **Sin señal o sin cuenta**: lo terminado espera en el aparato y se cuenta al volver la señal o al entrar.

## Cómo están hechos
Cada juego tiene un motor sin pantalla en `shared/mente/<id>.ts`, registrado con `registraMente({ id, empezar, jugar, hechos })`:
- `empezar(opciones, azar)` arma el tablero solo con la semilla: la misma semilla da siempre el mismo tablero, en el teléfono y en el servidor.
- `jugar(estado, jugada, t)` cambia el estado y dice si la jugada valía. Nunca lanza errores con una jugada rara: dice que no. Tampoco
  cuenta dos veces el mismo error: repetir lo que ya se probó no castiga.
- `hechos(estado)` son las cuentas para las misiones y las medallas.

El teléfono manda la semilla y las jugadas; el servidor las repite (`rejuegaDeMente`) y solo cuenta lo que le da igual a él. No cuenta
una partida jugada más rápido de lo que una persona puede tocar.

| Pieza | Archivo |
|---|---|
| Lo común de los motores (puntos, niveles, letras de cada lengua) | `shared/mente/base.ts` |
| Las palabras y sus pistas, por tema y lengua | `shared/mente/banco.ts` y `shared/mente/datos/palabras-<lengua>.json` |
| Los versículos cortos (Reina-Valera 1960, King James y Almeida) | `shared/mente/versos.ts` y `shared/mente/datos/versos-<lengua>.json` |
| Los tableros de `panes`, `piedras`, `redes` y `cordon`, y el versículo del final de los que no salen de uno | `shared/mente/datos/<cual>-<lengua>.json` (`citas-` son los versículos) |
| Los dibujos de los mosaicos y las pinturas del rompecabezas | `shared/mente/cuadros.ts` y `shared/mente/pinturas.ts` |
| Los temas y lo que se puede elegir en cada juego | `shared/mente/temas.ts` |
| Historias, misiones, medallas y rangos | `shared/mente/caminos-mente.ts` y, de `panes` en adelante, `caminos-mente-2.ts` |
| La portada de cada juego | `client/src/pages/juegos-de-mente.tsx` |
| La mesa: reloj, pausa, pista, guardado, resultado | `client/src/games/mente/partida.tsx` |
| Cada pantalla | `client/src/games/mente/<Juego>.tsx` (contrato en `tipos.ts`) |
| El estilo (clases `mn-`) | `client/src/games/mente/mente.css` (lo común y la portada) y `mente-2.css` (de `panes` en adelante; la portada no lo carga) |
| Las pruebas | `shared/mente.test.ts` y `client/src/games/catalogo.test.ts` |

Las palabras y los versículos se bajan solo al entrar a un juego, y solo los de la lengua de quien juega.

## Agregar un juego
1. Su motor en `shared/mente/<id>.ts` y su línea en `shared/mente/todos.ts`.
2. Su historia, misiones, medallas y rangos en `caminos-mente.ts`. Los narradores son solo personas con retrato.
   Las metas de cada capítulo se tienen que poder cumplir siempre, y no pueden castigar a quien juega mejor.
3. Su pantalla y su ficha en `client/src/games/mente/juegos.ts`; su tarjeta en `client/src/games/catalogo.ts`; su línea en `server/sitemap.ts`.
4. Su portada `mente-<id>.webp` y su fondo `mente/f-<id>-alto.webp` y `-ancho.webp` (nunca encima de uno ya publicado).
5. En `shared/mente.test.ts`, en `SIGUE`, cuál es la jugada correcta que sigue: con eso la prueba lo juega entero en los tres niveles y las
   tres lenguas, y comprueba que el servidor da lo mismo.
6. Los textos nuevos, a los catálogos de inglés y portugués (`docs/idiomas.md`).

Dos trampas que ya nos pasaron:
- `useEffect(() => caja.scrollTo(…))`, sin llaves, tumba la pantalla en los navegadores nuevos: correr la página ahora devuelve una
  promesa, y React la toma por la función de limpiar. Lo vigila una prueba.
- El extractor de textos toma por frase cualquier cadena con espacios o mayúsculas. Los dibujos van en una sola cadena, con las filas
  separadas por «|», y las claves de los datos, en minúsculas (`r4`, no `4r`).

## Agregar palabras o versículos
- **Los tableros salen de la semilla y de la lista**: agregar, quitar o mover una palabra o un versículo cambia los tableros. Una partida a
  medias se descarta sola (guarda la huella de su tablero), y un reto ya mandado deja de ser el mismo. Por eso se agrega todo de una vez,
  y nunca se retoca la lista por gusto.
- La respuesta tiene que estar en el versículo que se cita, y la pista no puede traer la palabra ni otra de su familia.
- Las pistas no dicen nada que la Biblia no diga (los magos no eran «tres»), ni entran en lo que se discute entre iglesias.
- Los versículos van al pie de la letra, sin títulos de salmo ni marcas.

## Agregar tableros de los otros juegos
- **La red y las cestas**: los grupos de `redes-<lengua>.json` van al final de la lista, porque `choca` los nombra por su lugar. Dos grupos
  chocan si alguien cabría en los dos (Débora fue jueza y profetisa), y entonces nunca salen juntos: hay que pensarlo con cada grupo nuevo.
- **El cordón de grana**: los hechos van en el orden en que pasaron, con las mismas citas en las tres lenguas. Lo que no se sabe si fue
  antes o después no entra.
- **Doce piedras**: las parejas se cruzan solo con palabras corrientes, en tres a siete pasos.
- **Mosaicos**: basta con escribir el dibujo en `cuadros.ts`; la prueba dice si se puede resolver sin adivinar.
- **Rompecabezas**: la pintura en `arte-juegos/v1/mente/cuadro-<id>.webp`, la pequeña con `-p`, y su línea en `pinturas.ts` con su cita.
