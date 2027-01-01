# Personajes ilustrados de la academia

## Alumnos · Galería de ilustraciones completas (v3)

En `/academia/personaje` cada diseño se presenta de pie, con Bernabé o en los recortes de perfil.
Las doce figuras, sus doce retratos y el patio están en `client/public/personajes/alumno/v3/`.
El nombre de cada diseño sirve para identificarlo en la galería. El nombre de cada alumno se conserva.

- `shared/academia-retratos.ts` busca la figura más parecida al aspecto guardado a partir de la base,
  el tono de piel, el peinado, la barba, el color del pelo y los ojos. Las prendas no intervienen.
  Mostrar una ilustración no escribe en la cuenta. Quien todavía no tiene personaje conserva su estado.
- Si el alumno confirma su elección, se copian los seis rasgos al aspecto y se usa la validación de siempre.
  La colección, el modo automático, el marco y el título se mantienen. No hay migración de datos.
- `Personaje2D` y `FotoPersonaje` muestran las ilustraciones completas y las caras. Los diseños son estáticos.
  `ManiquiPrendas` conserva la prueba de piezas y gestos en `/academia/personaje?coleccion=1`.
  La sección 5 documenta ese sistema anterior, que ya no compone la ilustración principal.
- Al ampliar el catálogo, comprueba el resultado de las coincidencias de los perfiles actuales y evita repetir
  combinaciones. Valida con `npx tsx --test shared/academia-retratos.test.ts`.

Pedido de Luis (18-dic-2026): los personajes de la fase 1 (docs/academia-personajes-vivos.md) se ven «hechos con
formas, líneas y colores, muy básicos». Los quiere **casi iguales a sus referencias**
(`docs/referencias/personajes/01..07`), animados y alegres como en Duolingo pero propios, con todos los animales y
todos los maestros, metidos en el motor de prácticas y en las lecciones, y con el motor de prácticas rediseñado
(letras, colores, todo) para que encaje con ellos. Ofreció su ChatGPT Plus para lo visual.

Las instrucciones de ChatGPT (sección 7 de docs/academia-personajes-vivos.md) siguen valiendo: 15 estados, sin
cruces, sin Jesús, sin búho, lo que digan los maestros nunca como cita bíblica, uniformes, cada alumno conserva lo
suyo. Lo que cambia: ahora sí se toca el motor de prácticas por fuera (lo que se ve y cómo intervienen los
personajes); la nota, los puntos, lo que se gana y el contenido siguen iguales.

## 1. Cómo se hacen (el taller)

1. **Diseño**: cada personaje se dibuja en ChatGPT (el mismo generador de las referencias) a partir de su recorte de
   la hoja de Luis (`recortar_referencias.py`). Tres hojas por personaje, siempre con fondo transparente y en
   cuadrícula de 3×2:
   - **Hoja A, acciones**: saluda, atento, reflexiona, feliz, celebra, lee.
   - **Hoja B, emociones**: sorpresa, anima, corrige (amable), ora, pulgar, brazos (cruzados).
   - **Hoja C, habla**: la misma pose repetida, solo cambia la cara: reposo (ojos abiertos, boca cerrada / ojos
     cerrados / boca abierta) y explica (boca cerrada / boca abierta / ojos cerrados). De aquí salen el parpadeo y el
     movimiento de la boca al hablar.
2. **Corte**: `taller.py` separa cada pose por su transparencia, las pone a la misma escala con los pies en la misma
   línea, alinea las variantes de la hoja C con la pose base (registro de imagen) y guarda solo la parte de la cara
   que cambia, para que el parpadeo y la boca encajen exactos.
3. **Salida**: WebP con transparencia en `client/public/personajes/v1/<id>/<pose>.webp` y un `manifiesto.json` por
   personaje (tamaño, pies, centro, cabeza, cuello). Los originales de ChatGPT quedan fuera del repositorio, en
   `C:\Users\luis2\recursos-2d\personajes\generados\`.

## 2. Cómo se animan (el motor)

- Cada pose es una ilustración completa; el motor la deforma en la GPU (WebGL2, malla como en Live2D): respira, se
  inclina, se balancea, se aplasta y se estira con resortes, mueve la cabeza desde el cuello, salta.
- Entre poses: un «pop» con aplastar y estirar y un fundido cortísimo, así nunca se ve el cambio de dibujo.
- Encima: parpadeo con la variante de ojos cerrados, boca que habla con la variante de boca abierta mientras corre el
  texto del globo, y efectos (chispas, confeti, «!», «…», idea, notas).
- Sin WebGL: la misma pose con transformaciones CSS. Fotos fijas: la pose como `<img>`.
- La misma interfaz de siempre: `Personaje2D` con `figura` (un personaje del elenco), `estado`, `reaccion`, `gesto`;
  los 24 estados del motor se convierten en pose + movimiento (tabla en `elenco.ts`).
- **`asoma`** (31-dic): el gesto de cuando el alumno toca una ficha, una letra o una palabra. Se inclina a mirar 1,1 segundos
  en su pose de «atento», sin «pop» ni signo, y no corta otro gesto. Es igual si lo que tocó está bien o mal. El freno y
  dónde sale: docs/academia-practicas.md («El compañero de práctica») y docs/academia-personajes-vivos.md (la lección).

## 3. El elenco

| id | personaje | papel |
|---|---|---|
| llama | la llama (mascota, la de la referencia 01) | anfitriona de la academia |
| leon, paloma, cordero, aguila, ciervo, hormiga, abeja, pez, camello, buey | los 10 animales | compañeros de práctica (el alumno elige) |
| pablo, salomon, debora, timoteo, lucas, priscila | los 6 maestros | presentan la lección y la práctica según el área |
| bernabe | Bernabé (Hechos 4:36) | el tutor virtual |

## 4. Fases

1. Elenco ilustrado + motor nuevo + galería del panel + compañero elegible + Bernabé en el tutor.
2. Motor de prácticas rediseñado (estilo de la referencia 02): personajes dentro de la composición, globos, botones,
   letras y colores nuevos, claro y oscuro, en 375×812.
3. Lecciones con su maestro y su compañero.
4. El personaje del alumno con el mismo acabado (partes ilustradas sobre su esqueleto, con equivalencias de lo que ya
   eligió).

## 5. El personaje del alumno, pintado (pedido del 19-dic)

Luis pidió el personaje de cada alumno con el mismo acabado que el elenco, con todos los detalles y los uniformes
desglosados, y que cada alumno conserve lo que ya eligió. La primera versión (v1, PR #354) salió cabezona y con ojos
de muñeco; Luis la vio «fea, no se parece al estilo de los otros», así que se rehízo entera (v2) sobre una base nueva
con las proporciones y la pintura de Timoteo y Priscila. Se hace por partes:

| parte | qué lleva | estado |
|---|---|---|
| A1 (v2) | él y ella con su propio cuerpo en las 10 pieles; los 4 peinados y la barba en los 10 colores; la cara pintada con sus gestos (parpadeo, guiño, risa, habla, sorpresa), las cejas del color del pelo y el iris de los 8 colores; las 7 manos; todos los torsos (camisa en 3 colores, chaleco en 5, uniforme del ministerio, uniforme de la radio, camisa de lino, chaleco de honor), el pantalón en 6 y el calzado en 4 | publicada |
| A3 | lo de la cabeza y los hombros, las cosas de la mano y los prendedores pintados | ya no hace falta: el personaje del alumno y su vestuario se rehicieron en 3D (#357 a #362) |

**El taller** (`C:\Users\luis2\recursos-2d\personajes\alumno2\`, fuera del repositorio):

1. `entrada/base-a.png`: él (a la izquierda, centro en x=257,5) y ella (a la derecha, centro en x=766) calvos, de pie,
   con la ropa de estudio, pintados por ChatGPT al estilo del elenco. Todo lo demás se pidió **editando siempre esa
   misma imagen** (misma pose, tamaño y lugar, fondo transparente): `pelo-a.png` (raya y largo), `pelo-b.png` (rapado
   con barba y recogido), `cara-cerrados.png`, `cara-feliz.png`, `habla.png`, `boca-o.png`, `chaleco-a.png`,
   `uniforme-a.png`, `radio-a.png`, `lino-a.png` y `honor-a.png` (este, sobre la de lino). La hoja `manos-a.png` trae
   las 7 manos en el orden de `MANOS_HOJA`. `trabajo/alinear2.py <archivo>` comprueba que una edición quedó en su
   lugar (desplazamiento 0,0).
2. `medidas.py` mide la base: costuras de los hombros, brazos (hombro, codo, muñeca), mandíbula, cinturón, ruedo y
   la cara de cada figura. `taller.py` saca cada pieza por diferencia contra la base, la limpia, la tiñe por opción en
   Lab conservando el sombreado (la piel en proporción, la ropa por tono y croma) y la guarda en WebP en
   `client/public/personajes/alumno/v2/<pieza>--<variante>.webp`; escribe `pintado-datos.ts` (cajas, variantes,
   manos, el cuerpo y la cara de cada figura, los torsos). Se corre con `python -I taller.py` (unos 6 minutos) y deja
   `trabajo/control.jpg` y `trabajo/control-caras.jpg` para revisar. No se edita a mano lo que genera.
3. Detalles que importan: el borde del pelo se separa de la piel por proyección (cuánto es pelo y cuánto piel con su
   sombra), así queda limpio en cualquier color; la sombra que el pelo deja en la frente va en la misma pieza como
   capa oscura medio transparente. Las cejas salen de la cabeza (que queda rellena debajo) para moverse. Las piezas
   de la cara (ojos cerrados, risa, bocas) son lo que cambió en cada edición, con el borde difuminado y el color
   igualado al de la base. El recogido se pintó sobre un cráneo más bajo: con él va `cabeza-m-recogido`.
4. Los brazos y el torso: el torso no lleva nada del brazo (ni la manga entre la axila y el codo), y en las prendas
   con mangas propias se quita también la manga medida sobre la imagen de la prenda. Detrás de cada hombro, el
   taller rellena el costado de la camisa hasta un arco (con borde suave y contorno hacia adentro) y le suma la punta
   de la manga que queda sobre la articulación; así, al levantar o cruzar el brazo, el hombro y el costado se ven
   enteros. La tapa redonda del brazo de arriba solo crece hacia afuera de la costura. El relleno del pelo de atrás
   termina en la línea entre las puntas más bajas de cada lado, con un difuminado corto. Las cejas se tiñen en Lab
   hacia un tono sacado del pelo (`ceja_de_pelo`: más oscuro y algo más cálido). `pintado-datos.ts` guarda también
   las costuras de los hombros (`costuraA`, `costuraB`).

**En la web** (`client/src/components/academia/personaje2d/pintado.ts`):

- `figuraAlumnoPintada(aspecto)` arma la figura sobre el mismo esqueleto del 2D (brazos con IK, cabeza, torso), con
  las medidas de cada figura (`MEDIDAS_PINTADAS.h` y `.m`). Las piezas son `<image>`; las de cada cuerpo llevan su
  letra (`cabeza-h`, `torso-tela-m`...).
- La cara es la pintada. Encima, cada gesto es una pieza que aparece con su canal: los ojos cerrados con el
  parpadeo (cada ojo recortado por su mitad, para el guiño), los de risa con `feliz`, la boca que habla con
  `abreBoca`, la de sorpresa con `redonda` y la de risa con la sonrisa grande. Las cejas giran y suben en su centro
  (`cejaA`/`cejaB`) y van debajo del pelo.
- El orden de las capas: el torso entero va detrás de los brazos; encima de los brazos de arriba va otra copia de la
  camisa (con la piel del cuello y los prendedores) recortada por dentro de las costuras de los hombros
  (`dentroDeLasCosturas`). Así el brazo sale de debajo de la camisa en cualquier gesto, lo de afuera de la costura se
  ve solo donde el brazo se aparta, y el brazo cruzado delante del pecho no deja doble borde. El antebrazo y la mano
  van delante de todo, con la mano bajo el puño de la manga (`BAJO_PUNO`).
- La mano que lleva algo (el rollo, el libro...) usa el puño pintado, así el objeto se ve agarrado y no tapado por
  la mano abierta.
- Lo de la cabeza y los hombros, mientras no esté pintado, se pone del dibujo de formas sobre la figura pintada,
  llevado a su cabeza (de la coronilla a la barbilla) y a su torso (del cuello al cinturón): `MARCOS_DE_FORMAS`, con
  `AJUSTE_CABEZA` para bajar las bandas a la frente y ceñir la capucha; con capucha, lo del pelo que sale por arriba
  (el moño, el copete) se recorta. Así todos ven la figura pintada con lo que llevan puesto («se viste solo» pone la
  prenda más rara de cada ranura). Solo un peinado de la otra figura devuelve `null` y usa la figura vectorial. Lo de
  la mano, el aura y los prendedores también se reutilizan en vector (los prendedores, en el pecho derecho: el
  izquierdo lleva los escudos de los uniformes).
- Las fotos quietas de una figura pintada van **dentro de la página** (`retratoSVG`, `RetratoPersonaje`), no en una
  `<img>`: dentro de una imagen SVG no cargan otras imágenes. Cada copia lleva su propio prefijo de ids.
- `personaje2d.test.ts` vigila que se elija bien entre pintada y vectorial, que esté completa en todos los estados
  con cada torso, pantalón y calzado, que cada archivo exista, que las piezas que se mueven estén en el dibujo (y
  que en la fiesta se ría), y que la mano siga la punta del brazo.

Para sumar una prenda: pedirla en ChatGPT editando `base-a.png` (o la imagen de la prenda que va debajo), ponerla en
`TORSOS_EXTRA` de `taller.py` y volver a correr el taller. La figura pintada la usa sola en cuanto su variante
aparece en `pintado-datos.ts` (`hay()`); lo de la cabeza y los hombros, además, necesita su sitio en
`figuraAlumnoPintada` (hoy se pone el del dibujo de formas encima). La v1 queda en `client/public/personajes/alumno/v1/` hasta que se
borre en una entrega aparte (nunca se pisa una versión publicada).
