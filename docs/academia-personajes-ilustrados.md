# Personajes ilustrados de la academia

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
  los 23 estados del motor se convierten en pose + movimiento (tabla en `elenco.ts`).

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
desglosados, y que cada alumno conserve lo que ya eligió. Se hace por partes:

| parte | qué lleva | estado |
|---|---|---|
| A1 | las dos cabezas (él y ella) en las 10 pieles, los 4 peinados y la barba en los 10 colores, la ropa de estudio (camisa en 3 colores, pantalón en 6, botas en 2) y las 7 manos | publicada |
| A2 | los demás torsos (chalecos, polos, túnica de lino, ropa de honor) y las sandalias | sigue |
| A3 | lo de la cabeza y los hombros, las cosas de la mano y los prendedores pintados | sigue |

**El taller** (`C:\Users\luis2\recursos-2d\personajes\alumno\`, fuera del repositorio):

1. `entrada/base-3.png`: él y ella calvos, en la misma pose, pintados con ChatGPT sobre las referencias del elenco.
   Todo lo demás se pidió **editando siempre esa misma imagen** (misma pose y encuadre): `pelo-1.png`, `pelo-2.png`
   (peinados y barba) y `manos-1.png` (las 7 manos sobre fondo transparente).
2. `alumno.py` saca cada pieza por diferencia contra la base (máscaras), la limpia (motas, costuras, la tapa redonda
   del hombro, el solape del codo), la tiñe por opción en Lab conservando el sombreado (la piel en proporción, las
   luces sin quemar) y la guarda en WebP en `client/public/personajes/alumno/v1/<pieza>--<variante>.webp`. Escribe
   `pintado-datos.ts` (la caja de cada pieza en la base, sus variantes, las manos y el esqueleto). Se corre con
   `python -I alumno.py`; no se edita a mano lo que genera.
3. Las dos figuras comparten el cuerpo de él; ella cambia la cabeza y el pelo. El recogido se pintó sobre un cráneo
   más bajo: con él va `cabeza-m-recogido` (la cabeza recortada hasta el pelo), así el moño queda arriba.

**En la web** (`client/src/components/academia/personaje2d/pintado.ts`):

- `figuraAlumnoPintada(aspecto)` arma la figura sobre el mismo esqueleto del 2D (brazos con IK, cabeza, torso): las
  piezas son `<image>` y la cara (ojos, cejas, boca, pestañas) sigue en vector, con el acabado pintado, para que
  hable, parpadee y cambie de gesto. Las cejas van sobre el pelo, como se dibujan en este estilo.
- Si algo de lo que lleva el alumno todavía no está pintado, devuelve `null` y se usa la figura vectorial de
  siempre: nadie pierde lo suyo mientras llegan A2 y A3. Lo de la mano, el aura y los prendedores se reutilizan en
  vector sobre la figura pintada.
- Las fotos quietas de una figura pintada van **dentro de la página** (`retratoSVG`, `RetratoPersonaje`), no en una
  `<img>`: dentro de una imagen SVG no cargan otras imágenes. Cada copia lleva su propio prefijo de ids.
- `personaje2d.test.ts` vigila que se elija bien entre pintada y vectorial, que esté completa en todos los estados,
  que cada archivo exista, que las piezas que se mueven estén en el dibujo y que la mano siga la punta del brazo.

Para sumar una prenda: pedirla en ChatGPT editando `base-3.png`, sacarla en `alumno.py` como las demás y volver a
correr el taller. La figura pintada la usa sola en cuanto su variante aparece en `pintado-datos.ts` (`hay()`); lo de
la cabeza y los hombros, además, necesita su sitio en `figuraAlumnoPintada` (hoy solo acepta «nada»).
