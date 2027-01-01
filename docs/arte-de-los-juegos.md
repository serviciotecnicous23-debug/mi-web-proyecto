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

Lo pintado para los juegos hechos de nuevo (31-dic-2026), también con FLUX.2 Klein 4B y recortado con BiRefNet:
- `jubileo/`: las pinturas de las tarjetas (`c-`) y las de los lugares del primer tablero (`l-`). `jubileo2/` (1-ene-2027): los dibujos
  del tablero de ahora, una sola cosa sobre fondo blanco, y el campo que lo rodea todo (ver `jubileo.md`). `mesa-jubileo-2`: su portada.
- `figuras/` (1-ene-2027): el retrato de las 16 personas que se pueden elegir para caminar por «Jubileo» y «Escaleras de Jacob»; son fotos
  de sus propios modelos (`shared/mesa/figuras.ts`), para que la de la lista sea la misma que camina.
- `mesa-damas-chinas-2`, `mesa-escaleras-2` y `mesa-generala-2`: las portadas de las mesas que ahora son 3D.
- `mente/hecho-*`: las láminas del cordón de grana. `mente/trigo-*`: la gavilla, las espigas y las cestas.
- `mente/panes-grupo1` a `4`: la gente sentada en círculo; `panes-muchacho`, el de los cinco panes; `f-panes-2-*`, la ladera junto al mar.
- Un fondo nuevo para un juego de palabras no pisa el publicado: se guarda con otro nombre y se pone en `fondo` (`mente/juegos.ts`).

## «¿Quién es sabio?», pintado y en movimiento
El concurso (26-dic-2026, tercera entrega) ya no arma su estudio con figuras de código: cada momento del programa es una pintura
que se mueve. Están en `client/public/arte-juegos/v1/sabio/`:
- `<escena>-ancho` y `<escena>-alto` (computadora y teléfono), cada una con su `.webp` y su `.mp4` de unos 5 segundos que vuelve a
  empezar sin que se note. Las quince escenas: `sala2` (la `sala` primera tenía las manos dobles), `pregunta`, `escucha`, `duda`, `suspenso`, `bien`, `mal`, `gradas`,
  `ancianos`, `llamada`, `publico`, `gano`, `podio`, `duelo` y `noche`.
- `co-<ayuda>`: las cuatro ayudas; `tj-<prenda>`: los ocho trajes que se ganan.

Se pintaron con FLUX.2 Klein 4B y se movieron con LTX-2.5, también en la computadora del ministerio (su licencia deja usar y
publicar los videos sin pagar a quien gana menos de 10 millones de dólares al año). El clip parte de la pintura y termina en ella.
Los clips se bajan de a dos y solo cuando hacen falta; con «menos movimiento», ahorro de datos o una conexión lenta queda la
pintura con un acercamiento suave. Etán es siempre el mismo: turbante y manto azules, barba oscura, sin collar.

Desde el 27-dic-2026 es un juego propio (`docs/quien-es-sabio.md`) y la carpeta trae también:
- `sg-<sabio>` (`.webp` y `.mp4`): José, Bezaleel, Débora, Hemán, Daniel, Lucas, Priscila, la reina de Sabá y Etán, que se mueven
  mientras hablan. Sus retratos y caras están en `retratos/`, como los demás narradores.
- `im-<implemento>`: los ocho implementos. `md-<sabio>`: el medallón de cada columna de la casa.
- `f-casa-alto` y `f-casa-ancho`: la noche que se ve alrededor de la casa en 3D.

## La gente del juego en 3D, sacada de las pinturas
Desde el 26-dic-2026 (cuarta entrega) las personas de «El aprendiz del templo» y de Jerusalén en línea ya no se arman con
código: cada una sale de su pintura. Están en `client/public/arte-juegos/v1/gente/`, tres archivos por persona:
- `<nombre>.bin`: la malla (unos 4.500 a 9.000 triángulos, y otra de 1.000 para verla de lejos), los huesos de cada punto, el
  color medio de cada prenda y dónde están los ojos;
- `<nombre>.webp`: la pintura extendida sobre la malla;
- `<nombre>-m.webp`: qué prenda es cada punto (la túnica, el manto, el tocado; la piel, el pelo, el cinto y las sandalias).

Son veintidós: `aprendiz`, `sacerdote`, `principal`, `sumo`, `lino`, `azarias`, `rey`, `profeta`, `oficial`, `tunica`, `hombre1` a
`hombre3`, `mujer1`, `mujer2`, `anciana`, `moza`, `nina`, `nino`, `anciano`, `levita` y `noble`. Se bajan una sola vez y según hacen
falta (`pedirGente`); mientras llega, la persona no se dibuja.

Cómo se hicieron, siempre en la computadora del ministerio y sin pagar nada:
1. la pintura de cuerpo entero, de frente y con los brazos abiertos, con FLUX.2 Klein 4B; todas parten del mismo muñeco, y por
   eso comparten el mismo esqueleto;
2. la forma, con TripoSG (licencia MIT), a partir de la pintura recortada con BiRefNet (MIT);
3. la cámara de la pintura: desde dónde hay que mirar la forma para que caiga justo encima del cuadro. Con ella, todo lo de
   frente (la cara, el turbante, el pectoral, la faja) es la pintura misma, sin repintar;
4. los lados y la espalda, pintados con FLUX sobre la forma y llevados al tono de la pintura; cada punto toma el color de la
   vista que mejor lo mira;
5. la malla simplificada, con la cara en su propio lugar de la hoja y el doble de detalle, y los diecisiete huesos.
Los guiones están fuera de este repositorio, en `herramientas-remodelacion/figura/`.

## Las ventanas por dentro, los íconos y el mapa
Desde el 26-dic-2026 (quinta entrega) cada ventana del juego lleva su pintura arriba y ya no usa líneas ni emojis:
- `ventanas/`: 55 pinturas, una por ventana. `p-<retrato>` son las personas que te hablan, `f-<fiesta>` las fiestas de Israel,
  `casa-<nivel>` tu casa en cada nivel, y `entrada-ancha` / `entrada-alta` la terraza de «Jerusalén en línea».
- `iconos.webp`: 128 íconos pintados en una sola lámina (12 columnas de 128 px). La lista y qué emoji reemplaza cada uno están en
  `games/templo/iconos-pintados.ts`, que lo escribe `junta-iconos.py`: no se cambia a mano. Un ícono nuevo va al final, para que
  los demás no cambien de lugar. Se prueban a 22 px sobre fondo oscuro y claro: si es muy fino o muy oscuro, se pinta otra vez.
- `juego-<id>.webp`: las portadas de los juegos de grupo del patio.
- `mapa-ciudad.webp` y `mapa-chico.webp`: la ciudad vista desde arriba. Primero se fotografía la ciudad 3D con una cámara que mira
  derecho hacia abajo (de x −27 a 82 y de z −81,75 a 81,75, los mismos números de `PINTURA` en `MapaUI.tsx`) y FLUX pinta encima;
  así cada calle y cada casa caen donde de verdad están. Si cambia el plano de la ciudad, hay que volver a hacerlos.
- `lugares.webp`: las 12 fotos chicas de los lugares, en el orden de `LUGARES` (`LugaresUI.tsx`).

Los encargos están en `arte-ventanas*.py`, `arte-iconos*.py`, `arte-patio.py` y `arte-mapa*.json`; pasan a la web con
`empaca-ventanas.py`, `junta-iconos.py`, `empaca-mapa.py` y `junta-lugares.py`, en `herramientas-remodelacion/`.

- `mesa3d/`: las piedras, maderas y fondos de las mesas en 3D y las piezas talladas del ajedrez (`docs/mesas-3d.md`).

## Los materiales y las hojas de Jerusalén
Desde el 27-dic-2026 las casas, las calles, la plaza, el huerto, el patio y el templo se visten con pinturas propias, en
`client/public/arte-juegos/v1/jerusalen/`:
- `materiales.webp` (y `materiales-256.webp` para el teléfono): 26 cuadros que se repiten sin costura, uno por material. Están
  en gris: el gris medio deja igual el color de la pieza, lo claro lo aclara y lo oscuro lo oscurece. El orden es el de
  `MATERIALES`, en `three/pinturas.ts`.
- `hojas.webp` (y `hojas-512.webp`): doce racimos recortados (olivo, higuera, parra, palma, arbusto, flores, hierbas, trigo,
  trigal, mies, brotes y lirios), cuatro por fila. El orden es el de `RACIMOS`, en `three/follaje.ts`.

Se pintaron igual que las demás, en la computadora del ministerio con FLUX.2 Klein 4B. Los guiones que las encargan, las hacen
repetibles y las juntan (`pintar.sh`, `empaca-materiales.py` y `empaca-hojas.py`) están fuera de este repositorio.

## Los juegos de palabras y de pensar
En la misma carpeta, `mente-<juego>.webp` es la portada de cada uno, `mente/f-<juego>-alto` y `-ancho` su fondo (teléfono y computadora) y
`mente/fruto-<id>` los nueve frutos. Son de FLUX.2 Klein, pintados en la computadora del ministerio el 27-dic-2026. En los fondos el
centro va despejado, porque encima va el tablero. Las señales de «La escritura en la pared» no son pinturas ni letras de ningún alfabeto:
son 27 dibujos propios en `client/src/games/mente/senales.ts`.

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
- `games/accion/fuego3d.ts` y `fuego-luces.ts`: las cinco noches de «Atrapa el fuego» (`accion/fu-*`), pintadas ya encendidas: el juego las
  apaga y las devuelve luz por luz.
- `pages/juegos.tsx` y `pages/juegos.css`: la sala de juegos, con todos del mismo tamaño (`games/catalogo.ts`).
- `games/camino/`: la historia, las misiones, las medallas y la tabla de cada juego de mesa (`docs/camino-de-los-juegos.md`).
- `games/templo/ui.tsx`: `Card` (la ventana: `arte`, `foco`, `baja`), `Pestanas`, `VerseBox`, `Portadita` y `pintura(nombre)`.
- `games/templo/iconos.tsx`: `Ico` y `ConIcono` cambian el emoji del texto por su ícono pintado; `htmlConIcono` y `rotular`, lo mismo
  en lo que se escribe fuera de React (los rótulos de la ciudad).
- `games/templo/EntradaUI.tsx` y `entrada.css`: la entrada de «Jerusalén en línea». `MapaUI.tsx` y `LugaresUI.tsx`: el mapa y «Ir a…».
- `games/templo/JuegosGrupoUI.tsx`: `Antesala` (la pintura del juego con lo que pasa ahora) y `NombreTribu` (el nombre en tinta
  normal y su color en un estandarte: el color nunca va solo).
- `games/templo/three/gente.ts` (carga y pinta a las personas), `esqueleto.ts` (los huesos), `pose.ts` (los gestos) y
  `characters.ts` (`Figure`, una persona; `Crowd`, muchas a la vez).
