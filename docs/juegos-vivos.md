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
- **La voz es gratis y no pasa por la página**: va directa de un teléfono a otro, cifrada (WebRTC), hasta ocho personas. El servidor solo
  lleva el recado con que se encuentran (`accion("voz")` en `server/juegos-grupo.ts`) y no guarda nada. Para encontrarse se usan
  servidores STUN públicos; no hay servidor de relevo (TURN) porque ese sí cuesta: si una red no deja pasar la voz, lo dice y quedan las
  frases.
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

## Al probar salas
Para probar con varias personas está `herramientas-vivos/dos.mjs`. `herramientas-vivos/copia.mjs` enciende una copia y sabe publicar de
mentira (dos servidores a la vez) o apagarse de golpe; `todo-publicar.sh` hace todas esas pruebas.
