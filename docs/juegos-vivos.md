# Juegos vivos: los botones, las chispas, la voz y «Jugar con otros»

Pedido de Luis del 31-dic-2026: que los juegos sean más entretenidos y no se vean básicos, que se pueda hablar mientras se juega (solo
si es gratis) y que más juegos sean de varios.

## La capa de la vida (`client/src/games/chispa.ts`, `vivos.css`, `Sube.tsx`)
- `useChispa()`: lo ponen las páginas de juegos. Cualquier botón se hunde y rebota, y suelta una onda y chispas donde se toca. No hay que
  tocar cada botón: reconoce los principales (`.jg-jugar`, `data-chispa`) y los demás llevan solo el hundido.
- `chispasDe(elemento, {...})`, `chispas`, `brasas`, `hojas`, `anillo`: para celebrar desde un elemento o un punto. `calorDe(racha)`: el
  color sube con la racha.
- `<Sube n como ms>`: un número que sube contando. `vibra()`: la vibración corta del teléfono.
- Todo se pinta en un solo lienzo, encima de la página, que solo trabaja mientras hay algo que mover.
- Con «reducir movimiento» no se mueve nada.

## Hablar en las salas (`client/src/games/voz/`, `shared/voz.ts`)
- **Dos caminos, hasta ocho personas.** El primero es directo de un teléfono a otro, cifrado (WebRTC); el servidor solo lleva el recado con
  que se encuentran (`accion("voz")` en `server/juegos-grupo.ts`). Muchas redes de datos móviles no lo dejan: basta con que una de las dos
  sea así. Por eso a dos personas se les quedó en «Conectando…» el 1-ene-2027.
- **El segundo, por la página** (`relevo.ts`): si en un segundo no hay camino directo con alguien, la voz va en trozos de 40 ms, en binario,
  por el mismo WebSocket del juego, y el servidor la reparte sin guardarla (`alHablar`). Mientras, se sigue buscando el directo; al
  encontrarlo, el otro se calla. Cada pareja va por su lado: en una sala puede haber de los dos.
  - Solo se manda mientras alguien habla (`Puerta`, en `sonido.ts`), y solo a quien le hace falta.
  - Con Opus si los dos entienden (`r: 2`, familia de Chrome); si no, con una compresión propia que entiende cualquier teléfono (ADPCM).
  - `relevo.worklet.js` aguanta los tropiezos de la red: guarda un colchón que crece o mengua, y si se atrasa mucho salta a lo último. Va a
    la web tal cual, como archivo aparte: la seguridad de la página no deja armarlo al vuelo.
- **Los datos.** El plan de Render trae 5 GB de salida al mes para toda la web y lo que pase se cobra. Una hora de charla entre dos gasta de
  7 a 24 MB. Hay un tope de 500 MB al mes (`VOZ_MB_AL_MES` en el servidor lo cambia; 0 lo apaga) y la cuenta va en `game_voz_datos`. Al llegar
  al tope queda solo el camino directo hasta el mes siguiente.
- **Si algún día se queda corto**: un servidor de relevo de Cloudflare (TURN) trae 1000 GB al mes gratis. Luis crea la clave y la pega en
  Render; en el código se agregaría a `CAMINOS` (`voz-red.ts`).
- El micrófono se pide solo al tocar «Hablar». Con «Solo oír» no se pide.
- `VOZ_EN_JUEGOS=no` en el servidor la apaga sin publicar de nuevo.
- **Las frases y las caritas** (`FRASES_SALA`, `CARITAS` en `shared/juegos-grupo.ts`): no hay texto libre, así que no hay nada que vigilar.
  Salen en un globo junto a quien habla: busca `[data-charla-pj]`, su placa en la mesa o su ficha.
- El botón (`BotonCharla`) va en la barra de arriba de cada pantalla en línea.

## «Jugar con otros»: todos a la vez (`shared/vivo.ts`, `client/src/games/vivo/`)
Los 28 juegos de una persona (mente, Biblia, aventura y acción) se juegan entre 2 y 8, cada quien en su teléfono: el mismo tablero, el
mismo tiempo, y gana quien haga más puntos.
- Se entra con «Jugar con otros», en la página de cada juego: abre una sala en `/juegos/mesa/sala/nueva?juego=<id>`.
- El tablero sale de una semilla que pone el servidor; en cada lengua salen las palabras de esa lengua.
- Mientras se juega, cada teléfono dice por dónde va (`{t:"voy"}` por el WebSocket): **eso es solo para la tira de arriba**. Al terminar
  entrega sus jugadas y el servidor las repite (`repiteVivo`) y cuenta los puntos él mismo.
- Si la página se esconde, lo que lleva queda entregado por si no vuelve. Si se vuelve a cargar, los juegos de mente siguen donde iban.
- En los de acción se puede intentar otra vez mientras quede tiempo y vale lo mejor. Cuando ya perdieron todos, el podio espera ocho
  segundos por si alguien quiere otro intento. En los de mente no: ya se sabría la respuesta.
- Con los mismos puntos, en los de mente va antes quien terminó antes; en los de acción se comparte el puesto.
- **Un juego nuevo de mente o de acción** se agrega a `VIVOS`; una prueba (`shared/vivo.test.ts`) avisa si falta.

## El tiempo de cada jugada (pedido de Luis, 1-ene-2027)
- **Quien abre la sala lo elige** (`opcionReloj` en `shared/mesa.ts`): el de siempre de ese juego (ajedrez, go y «Jubileo», minuto y medio),
  uno más largo o «Sin tiempo». Los que llevan su propio reloj (lotería, basta…) no lo tienen. Contra la computadora y en el mismo
  teléfono nunca hay reloj.
- **Cuando se acaba, la jugada sale sola** (`jugadaPorTiempo`; en el ajedrez, la que haría la computadora en normal) y los dos teléfonos lo
  dicen: `ultima.sola`.
- **Los tiempos que manda la sala se cuentan desde que llegó** (`useJuegos().at`), no desde que cambió: el teléfono pregunta cada 15
  segundos y llega la misma sala con menos tiempo. Hasta el 1-ene-2027 la página los restaba dos veces y el minuto se acababa a los 33
  segundos, sin que nadie jugara hasta el minuto.
- **Sin tiempo** (`enCalma` en `server/juegos-grupo.ts`): nadie sale por perder la señal y la partida espera un día después de la última
  jugada. Con la flecha se puede salir y volver luego: en Juegos sale su tarjeta. Cuando ya no hay nadie mirándola, la sala sale de la
  memoria y queda solo en la base (`dormir`), hasta que alguien de la partida vuelva.
- Si a quien le toca se fue hace más de dos minutos, los que esperan pueden tocar «Que juegue la computadora» (`relevo`): juega por esa
  persona, y en cuanto vuelve, el asiento es suyo otra vez.
- Si la partida termina sin que alguien esté, su tarjeta sale en Juegos («Tu partida terminó») hasta que vea cómo quedó. Quien ya lo vio
  sale de la sala al irse, como en las demás.
- **A quien no está se le avisa** (`avisarAusentes` → `avisarPartida` en `server/avisos-juego.ts`): «Te toca jugar», si el turno le llegó
  cuando ya se había ido, o «Tu partida terminó». Una sola vez por ausencia, a los 45 segundos. Queda en la campana, y suena en el teléfono
  de quien tiene los avisos del sitio y no apagó los del juego; de noche (22 a 8 h de Texas) no suena. Al volver, el aviso se borra solo.
- Una persona sigue estando en una sola sala: para entrar a otra deja su partida, y ahí sí se sienta la computadora. Mientras la suya la
  espera, la pueden invitar a otras.

## Publicar sin cortar las partidas (`server/salas-guardadas.ts`)
El 1-ene-2027 una publicación le cortó a Luis una partida de ajedrez: las salas vivían solo en la memoria del servidor, y cada publicación
enciende uno nuevo. Desde entonces:
- **Cada cambio de una sala se guarda en la base** (`game_juegos_salas`) y se borra al cerrarla. Si alguien pregunta por una sala que este
  servidor no tiene, `traer` la busca ahí y la partida sigue donde iba. **Toda ruta nueva de las salas llama a `traer` antes de `miSala`.**
- **Al publicar hay dos servidores cerca de un minuto**: lo que la gente toca ya va al nuevo, pero su conexión en vivo sigue con el viejo.
  La sala es del último que la pidió (`dueno`). El otro, al verlo, la suelta sin decir nada y cierra esas conexiones con el código
  `OTRO_SERVIDOR`: el teléfono abre otra enseguida, sin aviso en la pantalla.
- **El teléfono se da cuenta solo** (`juegos-red.ts`): el servidor contesta `enRed: false` cuando no tiene su conexión, o un 409 con
  `conecta: true` al abrir una sala o entrar; el teléfono se conecta otra vez y repite lo que pidió.
- Los premios se dan una sola vez: antes de darlos, el servidor escribe que la partida terminó, y solo sigue si la sala aún es suya.
- **Lo que se agrega a una sala o al estado de un juego tiene que poder guardarse**: números, textos, listas, objetos, `Map` y `Set` (lo
  juega entero `server/salas-guardadas.test.ts`, con los juegos de mesa de `ORDEN_MESAS`). Los relojes y el azar se hacen de nuevo al traerla.
- «Las siete columnas» de «¿Quién es sabio?» (`server/sabio-columnas.ts`) hace lo mismo con cada lámpara. Los duelos y las noches ya vivían
  en la base.
- Si cambia la forma del estado de un juego, una partida empezada con la versión anterior puede no entenderse: se cierra esa sala, con su
  aviso, y no el servidor (`cuidando`). Si se puede, que el campo nuevo sea opcional.

## Que se vea lo que pasó
Lo que pide Luis en todos los juegos: que lo importante se vea, con peso y con calma, y que dé tiempo de leer.
- **Por partes, nunca de golpe**: primero lo que se escogió, un respiro, qué era, lo que suma, y al final la hoja para leer. Un toque lo
  termina de una vez. En los de preguntas, `useActos` (`games/preguntas/piezas.tsx`).
- **Un solo letrero a la vez**, y que dure lo que se tarda en leer.
- **Los efectos de las pantallas planas** están en `games/chispa.ts`: `chispasDe` (acierto), `pedazos` (lo que se rompe), `vibra` y
  `quieto` (quien pidió menos movimiento no los ve, y el juego no espera por ellos).
- **Cuánto tarda en verse una jugada** lo dice `esperaMs` en las reglas de cada juego (`shared/mesa/`): hasta entonces no juega la
  computadora ni corre el reloj del que sigue.
- **El cuadro de quién ganó espera al final**: la mesa pone `data-contando` mientras lo cuenta, y `useYaConto` lo detiene hasta que termine
  (con `ESPERA_FINAL` como tope, en `templo/mesa/vida.tsx`).
- **En la ciudad, la mesa se vuelve a armar ya terminada** (`MesaFinal`): con `contar` en `PropsMesa`, cada juego se pone como estaba antes de la última jugada
  (`antesDeAcabar` en `escaleras-mesa.ts`, `generala-mesa.ts` y `damas-chinas-mesa.ts`), la repite y enseña su final; sin botones, y sin su propio sonido de victoria
  (ese lo pone la sala). Un juego nuevo con final tiene que atender `contar`, o en la ciudad pasará directo al resultado.
- **En línea, al terminar cada quien recibe la mesa vista desde su asiento** (`soloSuyo` en `shared/mesa.ts`, `suyoMesa` en el servidor): su
  nombre, su mano y su tabla. Si la partida se cortó a la mitad, la ve como quien solo mira: ya no le toca a nadie.

## Al probar salas
Para probar con varias personas está `herramientas-vivos/dos.mjs`. `herramientas-vivos/copia.mjs` enciende una copia y sabe publicar de
mentira (dos servidores a la vez) o apagarse de golpe; `todo-publicar.sh` hace todas esas pruebas.
