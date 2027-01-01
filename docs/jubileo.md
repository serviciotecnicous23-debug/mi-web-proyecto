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
- `client/src/games/mesa3d/jubileo-mesa.ts`: la mesa en 3D. `caminante.ts`: las personas que caminan por el tablero.
  `jubileo-foto.ts`: lo que se ve mientras se cuenta lo que pasó, evento por evento. `Jubileo3D.tsx` y `jubileo.css`: los botones,
  las hojas que salen de abajo, las tarjetas y la fiesta del jubileo.
- `client/public/arte-juegos/v1/jubileo/`: las pinturas de cada lugar y el atlas del tablero (`tablero.webp`).
- Pruebas: `shared/mesa-jubileo.test.ts`. `herramientas-vivos/sim-jubileo.ts` juega cientos de partidas para medir cuánto duran y
  si los precios están parejos.

## Reglas al cambiarlo
- Los eventos (`EvJubileo`) llevan lo que dura cada cosa (`MS_J`): la computadora espera a que la pantalla termine de contarlo.
- El dinero no se crea ni se pierde: lo que sale de uno entra en otro, en el rincón del campo o en la caja. Lo vigila una prueba.
- Los nombres de los lugares van en `<lengua>.juego.json`; los versículos salen de la Biblia de cada lengua.
- Nada de apuestas: los dados mueven, no se juega dinero de verdad ni gozo.
