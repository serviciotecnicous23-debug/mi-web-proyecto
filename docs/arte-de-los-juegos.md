# El arte pintado de los juegos

Desde el 26-dic-2026 los retratos de «El aprendiz del templo», las portadas y las piezas de «Atrapa el fuego» son pinturas. Están en
`client/public/arte-juegos/v1/` y se bajan solo cuando se ven (unos 12 KB cada retrato).

## De dónde salen
Se hicieron en la computadora del ministerio con FLUX.2 Klein 4B (licencia Apache 2.0: se pueden usar y publicar). No se tomó
ninguna imagen de otra persona ni de otra web. Los encargos, las semillas y el paso a la web están en los guiones
`arte-juegos.py`, `arte-juegos2.py`, `arte-juegos3.py` y `arte-web.py`, fuera de este repositorio.

Los juegos de mesa (26-dic-2026, segunda entrega) usan además:
- `mesa-<juego>.webp`: la portada de cada juego, afuera (`/juegos/mesa`) y dentro de la ciudad.
- `bot0` a `bot11`: los compañeros de la computadora, en el orden de `NOMBRES_BOT`; `animal0` a `animal11`: la cara de cada persona.
- `fondo-alto` y `fondo-ancho`: la mesa del patio vista desde arriba, detrás de cada tablero.
- `mesa/`: las piezas recortadas. `aj-` ajedrez, `da-` damas, `cu-` cuatro en raya, `tr-` tres en raya, `pe-` parchís, `ca-` canicas,
  `lo-<id>` las 54 cartas de la lotería (también en Memoria y en «Basta») y `tx-` las maderas, el paño, la piedra y el papel.

## Reglas para agregar o cambiar una pintura
- El mismo estilo: animación de cine en 3D, luz cálida, ropa sencilla de lino, lana y cuero.
- El candelero, con siete brazos; el cuerno, de animal; las coronas de las damas y del rey, sin cruz ni bola con cruz.
- Las piezas se pintan sobre un fondo liso de otro color y se recortan; nunca llevan su sombra pintada.
- El mismo aprendiz en todos los rangos: los retratos `rank1` a `rank4` y `lino` se hacen a partir de `rank0`.
- Fiel a la Biblia: el templo con dos columnas de bronce a los lados de la puerta (1 Reyes 7:21), la lámina de oro en la mitra
  (Éxodo 28:36), la trompeta de plata recta (Números 10:2), el altar en el atrio.
- Nada que parezca una cruz, sin aretes ni joyas en la gente, sin letras inventadas en paredes o rollos. Jesús no se representa.
- Mirar cada pintura ampliada antes de publicarla. Una versión nueva va en otra carpeta (`v2`), porque los teléfonos guardan la
  anterior.

## En el código
- `games/templo/Portrait.tsx`: el retrato pintado, y el dibujado de siempre si la imagen no baja.
- `games/templo/templo.css`: la entrada del juego y los diálogos.
- `games/templo/mesa/pintado.tsx`: las maderas, el marco y las pinturas de los juegos de mesa; `vida.tsx` (`Cara`), las caras.
- `pages/juegos-de-mesa.tsx`: los juegos de mesa desde afuera; el motor de este teléfono está en `games/mesa/motor.ts`.
- `games/atrapa-el-fuego.ts`: las piezas pintadas en el lienzo, con las figuras de siempre como respaldo.
- `pages/juegos.tsx` y `pages/juegos.css`: la sala de juegos.
- `games/templo/three/cabeza.ts`: la cabeza y las manos de los personajes en 3D (código, no imágenes).
