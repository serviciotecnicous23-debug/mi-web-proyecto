# Pool

Pedido de Luis del 2-ene-2027: «Podrías desarrollar también un buen juego de pool». Es una mesa más de «De mesa»: contra la computadora,
en el mismo teléfono y en línea, con su camino de estrellas como las demás (`camino-de-los-juegos.md`) y la mesa en 3D (`mesas-3d.md`).

## Cómo está hecho
- `shared/mesa/pool-fisica.ts`: las bolas. Medidas de verdad (mesa de siete pies, en metros): patinan, ruedan, giran, se rozan al chocar y la
  banda usa el efecto. Va en pasos de 2 milésimas y dentro de cada paso busca el choque exacto, así ninguna se atraviesa.
- `shared/mesa/pool-reglas.ts`: la bola 8 y la bola 9, las faltas y qué puede hacer cada quien. `juega` da la mesa siguiente y `ultimo`, con lo
  que hace falta para volver a ver el tiro.
- `shared/mesa/pool-bot.ts`: la computadora. `shared/mesa/pool.ts`: el juego para las salas.
- `client/src/games/mesa3d/pool-…` y `Pool3D.tsx`: la mesa y los controles.

## Lo que no se puede romper
- **El mismo tiro da lo mismo en todas partes.** Cada pantalla vuelve a calcular el tiro desde `ultimo.antes` y `ultimo.tiro`, y el servidor lo
  repite para dar las estrellas. En `pool-fisica.ts` solo se suma, resta, multiplica, divide y saca raíz; `Math.sin`, `exp` o `pow` cambian de un
  navegador a otro. El tiro viaja en números enteros y la mesa en centésimas de milímetro. Si se cambia un número de la física, cambian las
  partidas guardadas: la prueba de la huella lo avisa.
- En la mesa los sitios van en centésimas de milímetro (`UNO`); dentro de `Billar`, en metros.
- No se apuesta nada, ni hay doblar ni fichas.

## Las reglas que usa
- Se saca con la blanca detrás de la línea. Tiene que caer una o llegar cuatro a una banda. Si cae la 8 en el saque, vuelve a la mesa.
- Bola 8: la primera que entra bien después del saque reparte lisas y rayadas. Con la mesa abierta no se puede tocar primero la 8. La 8 antes de
  tiempo, con falta o (si se canta) en otra tronera, pierde.
- Bola 9: se toca primero la más baja. La 9 bien metida gana en cualquier momento; con falta, vuelve.
- Toda falta da la blanca en la mano, en cualquier sitio. Se acabó el tiempo: falta.
- Las opciones de la sala: `modalidad` (ocho, nueve) y `canto` (libre, cantada).

## Cómo se ve un tiro
`tardaEnVerse` dice cuánto espera la sala: el otro apunta y jala (`AVISO_MS`), las bolas corren a su paso seis segundos y lo que falte va al doble
(`seVe` y su contraria `vaPor`). Quien tira lo ve salir de una vez.

## Cómo piensa la computadora
Busca las bolas con camino libre, corrige el rumbo por el roce, prueba cada idea con varias fuerzas y efectos en la misma física (menos de un
milisegundo cada una) y se queda con la que mejor la deja parada. Si no hay nada claro, busca dejar difícil al otro. Al final le tiembla el pulso
según el nivel (`NIVEL`). Medido con 40 partidas de cada una: normal le gana a fácil 9 de 10, y difícil a normal 8 o 9 de 10.
