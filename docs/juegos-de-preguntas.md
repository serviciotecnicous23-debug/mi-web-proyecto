# Los juegos de preguntas

Pedido de Luis (1-ene-2027): que los juegos de preguntas se jueguen desde Juegos, sin entrar a la ciudad en 3D, con historia, misiones,
medallas y tabla, y en grupo: una familia o unos jóvenes alrededor de un teléfono, o de una computadora conectada al televisor.

| Id | Nombre | De cuántos | Dónde |
|---|---|---|---|
| `tribus` | Las doce tribus | 2 a 4 tribus (personas, grupos o la computadora), o en línea | `/juegos/preguntas/tribus` |
| `esgrima` | Esgrima bíblica | contra 1 a 3 de la computadora, 2 a 6 en un aparato, o en línea; también «Con la Biblia en la mano» | `/juegos/preguntas/esgrima` |
| `quien` | ¿Quién soy? | 2 a 6 en un aparato, o en línea | `/juegos/biblia/soy`, «Varios en este teléfono» |

## Qué es cada cosa
- `shared/preguntas-local.ts`: las reglas en un solo aparato. No dibuja ni mira la hora: con la misma semilla, lo mismo elegido y las
  mismas jugadas con su hora, sale la misma partida, también lo que hace la computadora. Cada cosa pasa a su hora exacta, aunque se
  mire tarde; por eso se puede pausar, guardar (la partida es JSON) y repetir en el servidor.
- `shared/tribus.ts`: las doce tribus (color, dibujo, su palabra de Génesis 49 y su lugar en el campamento de Números 2) y las reglas
  de sus ayudas. En línea siguen Judá, Benjamín, Neftalí y Zabulón, con las mismas funciones.
- `shared/preguntas-hechos.ts`: lo que queda de una partida para su historia y sus medallas, igual en un aparato que en línea.
- `shared/mesa/caminos-preguntas.ts`: la historia, los rangos, las misiones y las medallas de `tribus` y `esgrima`.
- `server/juegos-preguntas.ts`: arma las preguntas, también las de las salas en línea, y las reparte en
  `GET /api/juegos-preguntas/:juego`.
- `server/juegos-grupo.ts`: las salas en línea. La ayuda se usa con `POST /api/jerusalen/juegos/sala/ayuda`.

## Las pantallas
Son las mismas en un aparato, en línea y en la ciudad: todas pintan la vista que manda el servidor (`TribusVista`, `EsgrimaVista`,
`QuienVista`), y en un aparato `vistaLocal` arma esa misma vista y le agrega `local` (quién puede tocar, quién contesta).

En `client/src/games/preguntas/`:
- `Juego.tsx` escoge la pantalla: `Tribus.tsx`, `Esgrima.tsx` o `Quien.tsx`. Lo que comparten (el reloj, las respuestas, los botones
  «¡Lo sé!», las teclas, los puntos que vuelan, la racha) está en `piezas.tsx`.
- Quien las abre: `Partida.tsx` (un aparato: el reloj, la pausa, lo guardado y el final), `EnSala.tsx` (en línea, a pantalla entera) y
  `EnCiudad.tsx` (la ventana del patio, con un fondo pintado: ahí ya corre la ciudad en 3D). `Marco.tsx` es la pantalla entera: pone la
  música y no deja que se apague.
- `EligeTribu.tsx`: escoger tribu en una sala. `Tribu.tsx`: las doce, antes de jugar en un aparato. `Varios.tsx`: «Varios en este
  teléfono», el botón y la ventana de `/juegos/biblia/soy`.
- `Campamento.tsx` y `Libro.tsx`: las escenas en 3D, con su dibujo quieto si no hay 3D o se pidió menos movimiento.
- `guardado.ts`: la partida a medias, las preguntas que ya salieron y los nombres, en este aparato.

La página es `client/src/pages/juegos-de-preguntas.tsx`. Lo que comparte con la de los juegos de mesa está en
`client/src/games/mesa/pagina.tsx` (cabeza, pestañas, modos, nombres y el cuadro del final), `enlinea.tsx` y `sala.tsx`.

Al tocarlas:
- **Cabe todo.** `useCabe` achica la letra (`--t`) hasta que no haya que desplazar; en teléfonos bajitos la escena queda en una franja.
  Probar con seis personas en 320 × 568 y 375 × 667, y en 812 × 375.
- **Pantallas grandes** (desde 900 px acostada): todo se mide con `--g`, para que se lea desde el fondo de un salón.
- Las clases empiezan con `jq-`. `pg-` ya es de otra parte del sitio.
- Teclas: 1 a 4 contestan (1 a 6 en «¿Quién soy?»), una letra por persona, Enter sigue, 0 pasa, + usa la ayuda y Escape pausa.

## Las doce tribus: contestan todas
El 1-ene-2027 Luis jugó contra la computadora y no entendió el reparto: marcaba su respuesta en el turno de otra tribu, y si esa acertaba,
los 100 puntos eran de ella y a él no le quedaba nada. Desde entonces, contra la computadora y en línea (`loDeCada` en `shared/tribus.ts`):
- **Todas las tribus contestan todas las preguntas, y cada respuesta suma solo para quien la dio**: 100 en su turno, 50 en el de otra,
  acierte o falle la del turno. «Robarla» es acertar cuando la del turno falló: suma lo mismo, y cuenta para misiones y medallas.
- Con varios en un mismo aparato no se puede contestar en secreto: contesta la del turno y, si falla, las demás tocan «¡La robamos!».
- La pantalla dice de quién es el turno y cuánto vale **para quien mira**. En las banderas se ve quién ya contestó, pero no qué.
- **La respuesta se dice por partes** (`useActos`): cada tribu estampa su sello en lo que escogió, un redoble, se ve cuál era (las que no
  eran se rompen), los puntos vuelan del sello a su bandera y queda la hoja para leer, con lo que sumó cada una. Un toque la salta.
- En línea, la respuesta se ve 15 segundos (12 en Esgrima y 10 en «¿Quién soy?», `REVELAR_MS`), o menos si todas las personas tocan
  «Seguir» (`siguen`). En Esgrima se ve la cara de quien escogió cada respuesta; «¿Quién es sabio?» lo cuenta igual en
  `sabio/Prueba.tsx`: sellada, se rompe la que no era, se enciende la buena y el porqué.
- Una sala guardada por la versión anterior vuelve a empezar la pregunta que iba (`tribusAlDia`).

## Que nadie se quede mirando
- **El reloj corre** cuando solo falta la computadora (`esperaBots`): tres veces más rápido, y dos en el robo. Como las horas de las
  jugadas son las de ese reloj, el servidor repite la partida igual.
- **Los botones de cada persona valen al poner el dedo**, no al levantarlo: con dos dedos a la vez en la pantalla no llega el clic.
  El que toca primero contesta, y las respuestas no cambian de lugar.
- **«Tocó sin querer»**, con la Biblia en la mano: antes de ver el versículo, quien tocó suelta el turno y sigue jugando.

## Las ayudas de las tribus
Una por tribu, para usarla en su turno. No son poderes: cada una sale de lo que la Biblia dice de esa tribu. Lo que quita «Quita dos»
solo lo ve quien la usó.

| Ayuda | Tribus | Qué hace |
|---|---|---|
| Vale el doble | Judá, José, Rubén | La pregunta vale 200, si al empezar la vuelta la tribu va la última, a 100 puntos o más de la primera |
| Quita dos | Neftalí, Leví, Isacar | Quedan dos respuestas. Sirve dos veces en la partida, una por pregunta |
| Otra pregunta | Zabulón, Dan, Aser | Sale otra, más fácil, con el reloj desde el comienzo, y vale 75. Quien ya había contestado contesta la nueva |
| Robo entero | Benjamín, Gad, Simeón | El primer robo que acierte vale 100. Entra sola: no hay que tocarla |

Los números salieron de jugar miles de partidas (`herramientas-vivos/tribus/mide-tribus.mts`): con el mismo saber, todas quedan a unos
cinco puntos o menos de lo parejo, y da lo mismo empezar.

## Qué preguntas salen
En un aparato la respuesta viaja con la pregunta. Por eso nunca salen las del concurso de la semana, ni las de «¿Quién es sabio?» más
allá de su nivel 4, ni las del templo que también están en esos niveles. Fácil: ocho de cada diez son de los niveles 1 a 4; normal, la
mitad; difícil, todas del templo. El teléfono manda las últimas 120 que vio (`vistas`) para que no salgan pronto.

De Esgrima hay 340 versículos, y ninguna parte tiene menos de cincuenta. Los 104 primeros (`ESGRIMA_CLASICOS`) son los más conocidos: en
fácil salen de ahí ocho de cada diez; en normal, la mitad; en difícil, la cuarta parte. Los demás ya los citaban otros juegos y la
academia, literales y en las siete lenguas. Los nuevos van al final: una sala guarda el lugar de cada versículo en la lista.

Las Biblias en francés, alemán, italiano y criollo cuentan distinto algunos versículos (en muchos salmos, el título es el primero): esas
citas llevan en el catálogo `juego-banco` el número de la Biblia impresa de su lengua, para hallarlas con la Biblia en la mano.

## Lo que suma
Solo contra la computadora: el teléfono manda la semilla y las jugadas, y el servidor repite la partida entera. En línea anota la sala.
Varios en un aparato y «Con la Biblia en la mano» no suman: nadie sabría de quién es.

En las tribus el empate también pasa el capítulo: se suma de cincuenta en cincuenta, y una de cada cinco partidas termina empatada.

## Las opciones cortadas
El versículo de una opción se corta a 118 letras con «…», y cortado no está en los catálogos de las otras lenguas. Por eso viaja también
entero (`enteras`, en el mismo orden): las pantallas muestran el entero traducido y lo recortan con el estilo.
