# Jubileo

El juego de comprar tierras que pidió Luis el 31-dic-2026: dar la vuelta, comprar, construir y cobrar renta, con las casas, las puertas
y los caminos de Jerusalén. El nombre, el tablero, los números, los dibujos y las tarjetas son propios: no se usa nada de ninguna marca.
Está en Juegos → Clásicos, en `/juegos/mesa/jubileo`. De 2 a 6 personas: contra la computadora, en el mismo teléfono o en línea.

## Cómo se juega
- Se tiran dos dados y se da la vuelta a las 40 casillas. Lo que no tiene dueño se compra o se subasta; lo que tiene dueño cobra renta.
- Con las tres tierras de un color la renta se dobla y se levantan casas, parejo: hasta cuatro y luego un palacio.
- Hay cuatro caminos y dos estanques, tarjetas de Ofrendas y de Providencia, la cárcel, el alguacil y el rincón del campo, donde se
  espiga lo que dejaron los tributos y las multas (Levítico 23:22).
- Se hacen tratos entre jugadores, con contraoferta, y se empeñan tierras cuando falta dinero (sin interés, Nehemías 5).
- **Lo que lo hace distinto:** cada paso por la puerta de las Ovejas enciende una lámpara. Con siete suena la bocina del jubileo
  (Levítico 25): las tierras empeñadas vuelven a su dueño, salen los presos y por una ronda nadie cobra.
- Se elige cuándo termina (en el segundo, el tercero o el quinto jubileo, o cuando quede uno solo), si al empezar se reparten tres
  tierras a cada uno y si lo que alguien no compra se subasta.

## Dónde está cada cosa
- `shared/mesa/jubileo-tablero.ts`: las casillas, los precios, las rentas, las tarjetas y sus versículos.
- `shared/mesa/jubileo.ts`: las reglas y cómo piensa la computadora. Es puro: lo usan igual la página y el servidor.
- `client/src/games/mesa3d/jubileo-mesa.ts`: la mesa en 3D y su cámara. `jubileo-casillas.ts`: lo que va pintado en cada lugar (el
  dibujo, el nombre y la placa del precio). `jubileo-formas.ts`: la ciudad, las casas, las banderas y la cárcel. `jubileo-mapa.tsx`: el
  mapa pequeño del botón «Ver todo». `caminante.ts`: las personas que caminan por el tablero. `jubileo-foto.ts`: lo que se ve mientras
  se cuenta lo que pasó, evento por evento. `Jubileo3D.tsx` y `jubileo.css`: los botones, las hojas que salen de abajo, las tarjetas y
  la fiesta del jubileo.
- `shared/mesa/figuras.ts`: qué persona camina por cada quien (también en «Escaleras de Jacob»). `client/src/games/mesa/figuras.tsx`:
  la tira para elegirla.
- `client/public/arte-juegos/v1/jubileo2/`: los dibujos del tablero (`dibujos.webp`, todos juntos; `d-<lugar>.webp`, uno por uno para
  las hojas) y el campo (`suelo.webp`). `jubileo/c-*.webp`: las pinturas de las tarjetas. `jubileo/l-*.webp` son las pinturas del primer
  tablero: las usan otros juegos.
- Pruebas: `shared/mesa-jubileo.test.ts`. `herramientas-vivos/sim-jubileo.ts` juega cientos de partidas para medir cuánto duran y
  si los precios están parejos.

## Cómo se ve (pedido de Luis, 1-ene-2027)
El primer tablero tenía una pintura oscura en cada lugar y, encima, letras de dos milímetros: en un teléfono no se leía nada. Ahora:
- **Cada lugar tiene un dibujo claro de una sola cosa sobre fondo blanco**, su nombre en letra blanca sobre el color del grupo y una
  placa: crema con el precio si no tiene dueño; del color del dueño con lo que cuesta caer ahí; gris si está empeñado.
- **La cámara va cerca de quien juega.** En un teléfono cada casilla mide unos 84 puntos de ancho (`PX_CASILLA`) y el nombre se lee sin
  acercarse. Un dedo corre el tablero; dos dedos o «Ver todo» lo muestran entero, con dibujos y números grandes y sin nombres.
- **Nada tapa un nombre:** se camina del lado del dibujo (`carril`), las banderas y las casas van en la orilla del campo y la jaula solo
  baja cuando hay un preso. Al abrir la hoja de un lugar, el tablero se corre para que el lugar se vea (`ensena`).
- La pintura del tablero da un poco de luz propia y no pasa por el tono de la escena (`toneMapped: false`): si no, salía lavada.
- **Cada persona camina con una figura que va con ella.** Quien juega elige la suya (se recuerda en el teléfono y, en línea, la ven
  todos); los compañeros de la computadora llevan la que se parece a su retrato, y a quien no ha elegido se le da una de hombre o de
  mujer según su nombre. El color de la túnica es el de sus tierras.

## El ritmo (pedido de Luis, 1-ene-2027: «a veces no da chance de leer»)
- Cada aviso se queda en la pantalla hasta el siguiente, y dura lo que se tarda en leerlo: unas 17 letras por segundo como mucho.
- Quien empieza elige el ritmo: «Lento» (1,4), «Tranquilo» (el de siempre) o «Rápido» (0,65). Una partida a tres jubileos entre
  cuatro dura unos 22 minutos tranquila y unos 15 rápida.
- El botón del aviso abre «Lo que pasó»: los últimos turnos, para quien se distrajo.
- Si la pantalla se atrasa más de 20 segundos (se apagó el teléfono), salta al último turno en vez de contarlo todo.
- `herramientas-vivos/ritmo.mjs` mide cuánto queda cada aviso y cuántas letras por segundo pide; `maximo-ritmo.ts`, la espera más larga.

## Reglas al cambiarlo
- **Lo que dura cada cosa sale de un solo lugar**, `duraJ` (`shared/mesa/jubileo.ts`): la pantalla cuenta los eventos uno por uno con
  esos tiempos y la sala espera la suma (`animaMs`) antes de que corra el reloj o juegue la computadora.
- El dinero no se crea ni se pierde: lo que sale de uno entra en otro, en el rincón del campo o en la caja. Lo vigila una prueba.
- Los nombres de los lugares van en `<lengua>.juego.json`; los versículos salen de la Biblia de cada lengua.
- Un nombre nuevo tiene que caber en su casilla en las siete lenguas: `renglones` lo parte y lo achica, pero más de doce letras seguidas
  ya sale pequeño. Mirarlo en 375×812 de cerca y entero.
- Nada de apuestas: los dados mueven, no se juega dinero de verdad ni gozo.
