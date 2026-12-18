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
