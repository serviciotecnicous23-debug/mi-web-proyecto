# El arte pintado de los juegos

Desde el 26-dic-2026 los retratos de «El aprendiz del templo», las portadas y las piezas de «Atrapa el fuego» son pinturas. Están en
`client/public/arte-juegos/v1/` y se bajan solo cuando se ven (unos 12 KB cada retrato).

## De dónde salen
Se hicieron en la computadora del ministerio con FLUX.2 Klein 4B (licencia Apache 2.0: se pueden usar y publicar). No se tomó
ninguna imagen de otra persona ni de otra web. Los encargos, las semillas y el paso a la web están en los guiones
`arte-juegos.py`, `arte-juegos2.py`, `arte-juegos3.py` y `arte-web.py`, fuera de este repositorio.

## Reglas para agregar o cambiar una pintura
- El mismo estilo: animación de cine en 3D, luz cálida, ropa sencilla de lino, lana y cuero.
- El mismo aprendiz en todos los rangos: los retratos `rank1` a `rank4` y `lino` se hacen a partir de `rank0`.
- Fiel a la Biblia: el templo con dos columnas de bronce a los lados de la puerta (1 Reyes 7:21), la lámina de oro en la mitra
  (Éxodo 28:36), la trompeta de plata recta (Números 10:2), el altar en el atrio.
- Nada que parezca una cruz, sin aretes ni joyas en la gente, sin letras inventadas en paredes o rollos. Jesús no se representa.
- Mirar cada pintura ampliada antes de publicarla. Una versión nueva va en otra carpeta (`v2`), porque los teléfonos guardan la
  anterior.

## En el código
- `games/templo/Portrait.tsx`: el retrato pintado, y el dibujado de siempre si la imagen no baja.
- `games/templo/templo.css`: la entrada del juego y los diálogos.
- `games/atrapa-el-fuego.ts`: las piezas pintadas en el lienzo, con las figuras de siempre como respaldo.
- `pages/juegos.tsx` y `pages/juegos.css`: la sala de juegos.
- `games/templo/three/cabeza.ts`: la cabeza y las manos de los personajes en 3D (código, no imágenes).
