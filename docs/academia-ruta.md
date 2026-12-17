# La ruta del alumno (16-dic-2026)

Pedido de Luis: que el alumno sepa siempre qué le falta para aprobar cada materia y que vea con claridad que la práctica final es obligatoria. También pidió botones claros al terminar una lección o una práctica: seguir, volver a la materia y volver al salón. Y en el salón, todas las materias y niveles con lo que falta, también los niveles cerrados.

## Dónde está

- **`shared/academia-ruta.ts`**: `rutaDeMateria(detalle, camino)` arma los pasos de una materia:
  - las lecciones, la práctica de cada lección y la práctica final;
  - el versículo, las mini pruebas, el escrito breve y el examen final.

  De cada paso dice su estado (hecho, abierto o cerrado), si lo pide el examen y cuál toca ahora (`siguiente`).
  Es una función pura: arma la ruta con lo que ya decidió el servidor (`MateriaDetalle` y `CaminoMateria`) y no decide nada nuevo. Sus pruebas están en `shared/academia-ruta.test.ts`.
- **`client/src/components/academia/ruta-materia.tsx`**:
  - `useRutaMateria(id)`;
  - `CaminoParaAprobar`: la tarjeta «Tu camino para aprobar» en la página de la materia;
  - `BotonSiguiente`: el botón grande de lo que toca, con «Obligatoria para el examen» debajo cuando corresponde;
  - `LoQueSigue`: va al final de la lección y de la práctica, con lo que toca, «Ver la materia» y «Volver a mi salón»;
  - `PasoCorto`: lo que sigue, dentro de la tarjeta de la materia en el salón.
- **`client/src/components/academia/salon/mapa-niveles.tsx`**: en «Mi camino» del salón, el nivel actual está abierto con todas sus materias («Aprobada», «Seguir», «Inscribirme» o «En preparación»). Los demás niveles salen plegados, y los cerrados muestran el candado y lo que los abre.
- **`client/src/components/practicas/como-funcionan.tsx`**: «Cómo funcionan las prácticas». Sale en la página de cada práctica y viene abierta mientras no se ha hecho.
- **Servidor**: está en `server/academia-practicas.ts`, en `siguienteTrasLeccion`. Al terminar la práctica de una lección, el botón del resultado lleva a lo primero que falte de esta lista:
  1. la próxima lección sin leer;
  2. la práctica de otra lección;
  3. la práctica final («Ahora, la práctica final (obligatoria)»);
  4. si no falta nada, la materia.

## El orden de «Lo que sigue»

1. La práctica que falta de una lección ya leída.
2. La lección siguiente.
3. La práctica final.
4. El versículo.
5. La mini prueba.
6. El escrito breve.
7. El examen final.

Con la materia aprobada no hay paso siguiente.

El examen pide:
- todas las lecciones;
- la práctica de cada lección, con nota (la guiada de antes del 26-nov no cuenta);
- la práctica final;
- el versículo.

Esas reglas están en `server/academia-examen.ts`. Las mini pruebas y el escrito breve entran en la nota, pero no abren el examen.

## Lo que falta va en lista, no unido con «y»

Cuando un paso está cerrado, `faltan` trae cada cosa aparte y la página la muestra en renglones. Así cada cosa se traduce sola.

Si se unen con «y» en una sola frase, el traductor no la puede partir y en inglés y portugués queda toda en español.

## Cuadro de honor: la pestaña «Prácticas»

Por qué no salían algunas alumnas: no había una lista con los puntos de práctica de todos.
- La clasificación general (la pestaña «Materias») pide una materia aprobada.
- La de cada materia, al final de su camino de prácticas, solo muestra a los inscritos en esa materia.

Ahora `GET /api/academia/honor/practicas` (en `server/academia-honor.ts`) lista a todos los estudiantes visibles y no retirados. Entran también quienes todavía no aprobaron una materia. De cada uno da la suma de sus mejores notas de práctica (las de cada lección y la final de cada materia), sus estrellas y cuántas prácticas hizo.

Se abre con `/academia/cuadro-de-honor?tab=practicas`. Hay enlaces desde la explicación de las prácticas y desde la clasificación de cada materia.

## Para agregar un paso

1. Agregar la clave en `ClavePaso` y el paso en `rutaDeMateria`, en su lugar.
2. Poner su ícono en `ICONO` de `ruta-materia.tsx`.
3. Escribir una prueba en `shared/academia-ruta.test.ts`.
4. Traducir los textos nuevos, como explica `docs/idiomas.md`.

## Lo que viene

El tutor virtual ya está hecho (17-dic): Bernabé repasa con el alumno los errores de sus prácticas, sin ser obligatorio y sumando unos pocos puntos. Está en docs/academia-tutor.md.
