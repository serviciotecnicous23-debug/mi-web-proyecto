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

## «¿Quién es sabio?», pintado y en movimiento
El concurso (26-dic-2026, tercera entrega) ya no arma su estudio con figuras de código: cada momento del programa es una pintura
que se mueve. Están en `client/public/arte-juegos/v1/sabio/`:
- `<escena>-ancho` y `<escena>-alto` (computadora y teléfono), cada una con su `.webp` y su `.mp4` de unos 5 segundos que vuelve a
  empezar sin que se note. Las quince escenas: `sala`, `pregunta`, `escucha`, `duda`, `suspenso`, `bien`, `mal`, `gradas`,
  `ancianos`, `llamada`, `publico`, `gano`, `podio`, `duelo` y `noche`.
- `co-<ayuda>`: las cuatro ayudas; `tj-<prenda>`: los ocho trajes que se ganan.

Se pintaron con FLUX.2 Klein 4B y se movieron con LTX-2.5, también en la computadora del ministerio (su licencia deja usar y
publicar los videos sin pagar a quien gana menos de 10 millones de dólares al año). El clip parte de la pintura y termina en ella.
Los clips se bajan de a dos y solo cuando hacen falta; con «menos movimiento», ahorro de datos o una conexión lenta queda la
pintura con un acercamiento suave. Etán es siempre el mismo: turbante y manto azules, barba oscura, sin collar.

## Reglas para agregar o cambiar una pintura
- El mismo estilo: animación de cine en 3D, luz cálida, ropa sencilla de lino, lana y cuero.
- El candelero, con siete brazos; el cuerno, de animal; las coronas de las damas y del rey, sin cruz ni bola con cruz.
- Las piezas se pintan sobre un fondo liso de otro color y se recortan; nunca llevan su sombra pintada.
- El mismo aprendiz en todos los rangos: los retratos `rank1` a `rank4` y `lino` se hacen a partir de `rank0`.
- Fiel a la Biblia: el templo con dos columnas de bronce a los lados de la puerta (1 Reyes 7:21), la lámina de oro en la mitra
  (Éxodo 28:36), la trompeta de plata recta (Números 10:2), el altar en el atrio.
- Nada que parezca una cruz, sin aretes ni joyas en la gente, sin letras inventadas en paredes o rollos. Jesús no se representa.
- Mirar cada pintura ampliada antes de publicarla, y cada clip cuadro por cuadro. Una versión nueva va en otra carpeta (`v2`):
  el servidor y los teléfonos guardan la anterior un año (`server/static.ts`, `client/public/sw.js`).

## En el código
- `games/templo/Portrait.tsx`: el retrato pintado, y el dibujado de siempre si la imagen no baja.
- `games/templo/templo.css`: la entrada del juego y los diálogos.
- `games/templo/mesa/pintado.tsx`: las maderas, el marco y las pinturas de los juegos de mesa; `vida.tsx` (`Cara`), las caras.
- `pages/juegos-de-mesa.tsx`: los juegos de mesa desde afuera; el motor de este teléfono está en `games/mesa/motor.ts`.
- `games/templo/estudio/estudio.ts`: qué escena se ve en cada momento del concurso y cuánto dura; `EstudioPintado.tsx` la dibuja.
- `games/templo/sabio.css` y `sabio-comun.tsx`: la pantalla del concurso (la misma dentro de la ciudad y en `/juegos/quien-es-sabio`).
- `games/templo/llega.tsx`: la tarjeta pintada de lo que llega (una llamada, un reto, una invitación).
- `games/atrapa-el-fuego.ts`: las piezas pintadas en el lienzo, con las figuras de siempre como respaldo.
- `pages/juegos.tsx` y `pages/juegos.css`: la sala de juegos.
- `games/templo/three/cabeza.ts`: la cabeza y las manos de los personajes en 3D (código, no imágenes).
