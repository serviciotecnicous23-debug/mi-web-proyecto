# Pool

Pedido de Luis del 2-ene-2027: «Podrías desarrollar también un buen juego de pool». Es una mesa más de «De mesa»: contra la computadora,
en el mismo teléfono y en línea, con su camino de estrellas como las demás (`camino-de-los-juegos.md`) y la mesa en 3D (`mesas-3d.md`).

## Cómo está hecho
- `shared/mesa/pool-fisica.ts`: las bolas. Medidas de verdad (mesa de siete pies, en metros): patinan, ruedan, giran, se rozan al chocar y la
  banda usa el efecto. Va en pasos de 2 milésimas y dentro de cada paso busca el choque exacto, así ninguna se atraviesa.
- `shared/mesa/pool-reglas.ts`: la bola 8 y la bola 9, las faltas y qué puede hacer cada quien. `juega` da la mesa siguiente y `ultimo`, con lo
  que hace falta para volver a ver el tiro.
- `shared/mesa/pool-bot.ts`: la computadora. `shared/mesa/pool.ts`: el juego para las salas.
- `client/src/games/mesa3d/Pool3D.tsx`: los controles, el marcador y los avisos. `pool-mesa.ts` lleva la mesa (las bolas que corren, el taco,
  la raya, las cámaras); `pool-piezas.ts` hace las bolas, el taco, la mesa y el salón con las mismas medidas de la física; `pool-mira.ts`
  juega el tiro en seco para pintar la raya (con un tope de trabajo: en el saque ruedan todas) y escoge a dónde mira el taco al empezar el
  turno; `pool-sonido.ts`, los golpes.
- `client/src/games/mesa/apunta.ts` y `server/juegos-grupo.ts` (`alApuntar`): en línea, el taco del otro se mueve mientras apunta.

## Lo que no se puede romper
- **El mismo tiro da lo mismo en todas partes.** Cada pantalla vuelve a calcular el tiro desde `ultimo.antes` y `ultimo.tiro`, y el servidor lo
  repite para dar las estrellas. En `pool-fisica.ts` solo se suma, resta, multiplica, divide y saca raíz; `Math.sin`, `exp` o `pow` cambian de un
  navegador a otro. El tiro viaja en números enteros y la mesa en centésimas de milímetro. Si se cambia un número de la física, cambian las
  partidas guardadas: la prueba de la huella lo avisa.
- En la mesa los sitios van en centésimas de milímetro (`UNO`); dentro de `Billar`, en metros.
- Las bolas pegadas se empujan todas a la vez (`aprieta`): con choques de dos en dos, el saque no abría la mesa. Las que apenas se acercan se dan
  por pegadas (`ENSEGUIDA`); si no, el cálculo daba miles de vueltas y la raya se trababa al apuntar al triángulo.
- El servidor repite partidas de hasta 600 tiros (`masJugadas`): mueve todas las bolas en cada uno.
- No se apuesta nada, ni hay doblar ni fichas.

## Las reglas que usa
- Se saca con la blanca detrás de la línea. Tiene que caer una o llegar cuatro a una banda. Si cae la 8 en el saque, vuelve a la mesa.
- Bola 8: la primera que entra bien después del saque reparte lisas y rayadas. Con la mesa abierta no se puede tocar primero la 8. La 8 antes de
  tiempo, con falta o (si se canta) en otra tronera, pierde.
- Bola 9: se toca primero la más baja. La 9 bien metida gana en cualquier momento; con falta, vuelve.
- Toda falta da la blanca en la mano, en cualquier sitio; también la puede dejar donde quedó, aunque sea en la boca de una tronera. Se acabó el
  tiempo: falta.
- «Por banda» es rebotar en una banda que no llega a esa tronera (o que la blanca llegue rebotando): rozar la orilla al entrar no cuenta.
- Ganar sin faltas y dejarle bolas al otro cuentan para las estrellas aunque se gane porque al otro se le fue la 8.
- Las opciones de la sala: `modalidad` (ocho, nueve), `canto` (libre, cantada), `guia` (larga, corta) y `pano` (verde, azul, vino).

## Cómo se ve un tiro
`tardaEnVerse` dice cuánto espera la sala: el otro apunta y jala (`AVISO_MS`), las bolas corren a su paso seis segundos y lo que falte va al doble
(`seVe` y su contraria `vaPor`). Quien tira lo ve salir de una vez.
- Un toque en la mesa apura el tiro. Al volver de otra aplicación, el tiro termina de una vez (`salta`).
- En línea, si el otro tira otra vez antes de que se termine de ver lo anterior, su tiro espera en la `cola`. El marcador (`puesta`) solo
  cambia cuando el tiro ya se vio; `antesDe` lo devuelve a como estaba.
- La bola que da la victoria se ve más despacio y de cerca (`remata`); con «reducir movimiento», no.
- Mientras el servidor no confirma un tiro no se puede hacer otro. Si no lo aceptó (se cayó la señal), a los dos segundos y medio la mesa vuelve
  a como estaba y sale «Ese tiro no llegó». Al final de cada tiro manda la mesa del servidor (`corrige`).
- La puntería en vivo lleva el número de la jugada: la que llega después del tiro no se dibuja.
- En la ciudad, el final repite el último tiro (`contar`): sin mandos, con toda la mesa a la vista (`.po-hueco[data-solo]`).
- El botón redondo repite el último tiro, más despacio. La tronera que cantó quien tira se ve marcada todo el tiro.

## Los controles
- Se arrastra sobre la mesa para apuntar, o se toca una bola. La ruedita afina. En la vista «Taco», de lado a lado.
- Con la blanca pegada a la banda (o con una bola detrás) la culata sube para no atravesarla. En la vista «Taco» sube menos (`bajo`): si no, el
  taco queda parado delante de la cámara y tapa a dónde se apunta.
- El taco de abajo se jala y se suelta. Si se suelta sin jalar, no tira. Acostado, va parado al lado de la mesa.
- La bola blanca de abajo abre la grande: ahí se escoge dónde pegarle.
- Con la blanca en la mano se arrastra con el dedo. «Ya» la deja; tirar, también. En la vista «Taco», después de «Ya» el dedo solo apunta: para
  moverla otra vez, se cambia de vista.
- Con teclado: izquierda y derecha giran (con mayúscula, fino), abajo y arriba jalan, la barra tira. Con la rueda del ratón también se gira.
- La primera vez salen tres pistas, una detrás de otra; después del primer tiro no vuelven (`pool-sabe`).
- El acomodo (`pool.css`) es uno solo para la página y para la ventana de la ciudad: parado, los mandos abajo en dos filas; acostado, a los
  lados; en pantalla ancha, abajo en una. `.po-hueco` marca el lugar que le queda a la mesa. Ningún letrero puede tapar una tronera cuando
  hay que cantarla.

## Cómo piensa la computadora
Busca las bolas con camino libre, corrige el rumbo por el roce, prueba cada idea con varias fuerzas y efectos en la misma física (menos de un
milisegundo cada una) y se queda con la que mejor la deja parada. Si no hay nada claro, busca dejar difícil al otro. Al final le tiembla el pulso
según el nivel (`NIVEL`). Mete uno de cada tres tiros en fácil, seis de cada diez en normal y ocho de cada diez en difícil (bola 8). Medido
partida contra partida, en bola 8 normal le gana a fácil 78 de 100 y difícil a normal 80; en bola 9, donde la suerte pesa más, 70 y 65.
