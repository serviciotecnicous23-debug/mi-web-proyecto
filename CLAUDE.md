# Cómo se trabaja en esta web (Ministerio Avivando el Fuego)

- Todo en español: textos de la pantalla, comentarios, mensajes de commit y PR.
- **Lo visual del juego** («El aprendiz del templo» y Jerusalén en línea) sigue `docs/guia-visual.md`. Es la regla para
  todo lo que se dibuja:
  - la tubería de imagen `client/src/games/templo/motor/vista.ts` (cada mundo 3D dibuja con ella);
  - la paleta;
  - personajes de 5,5 a 6 cabezas, con animación de oficio;
  - íconos: fotos 3D de las cosas o íconos de línea, nunca emojis como imagen de una cosa;
  - paneles, botones y movimiento con los tokens de la pantalla.
  Nada que parezca una cruz, en ningún adorno, correa, herraje, reja, ventana ni ícono.
- **Todo lugar donde se camina** entra en `shared/pasos-libres.test.ts`:
  - ninguna pieza delante de una abertura;
  - aberturas de dos celdas o más;
  - ningún círculo que lleve a otro lado en medio del paso.
  Los choques de la casa y de los edificios salen de `client/src/games/templo/casa/choques.ts` (lo mismo usa el motor).
- **El orden de la academia por fuera** (portada y salón) lo fijó Luis (22-dic-2026): primero la materia que toca, con un
  solo botón dorado que cabe en la primera pantalla del teléfono, y enseguida las materias con su resumen y dónde
  inscribirse. Nada grande va antes, y los personajes solo guían. El diseño puede mejorar; el orden no cambia sin su
  permiso. Lo vigila `server/academia-orden-paginas.test.ts` y se explica en `docs/academia-rediseno.md`.
- **La academia solo ofrece lo que cuenta** (24-dic-2026): las lecciones, las prácticas, los exámenes y las evaluaciones,
  y corregir los errores con el tutor. Luis retiró lo suelto que no daba nota (práctica y repaso del día, versículos
  aparte, juegos sueltos, metas de hoy, reloj de enfoque) porque confundía: no agregar nada parecido sin su permiso.
- Las citas bíblicas, literales de la Reina-Valera 1960, comprobadas con la Biblia del sitio.
- **Idiomas** (botón de arriba): la web se escribe en español y el traductor propio la pasa a la lengua elegida con los
  catálogos de `client/src/idioma/catalogos`. Texto nuevo en pantalla: traducirlo con los pasos de `docs/idiomas.md`
  (extraer → preparar → traducir → juntar). Lo que no se traduce (nombres, lo que escribe la gente, las letras de un
  juego de palabras, el contenido de las lecciones) va con `translate="no"` o `data-no-traducir`. Nunca sacar ni
  reemplazar nodos de texto a mano por la traducción: se cambian en su lugar, como hace `client/src/idioma/traductor.ts`.
- El servidor decide todo lo que da o quita, y nada corre de fondo en Render: el estado se calcula con las horas al leerlo.
- El guion del juego está en `docs/guion-del-juego.md`. Cada cambio del juego agrega su novedad al principio de
  `client/src/games/templo/novedades.tsx`.
