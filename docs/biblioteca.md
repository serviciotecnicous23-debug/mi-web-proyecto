# La Biblioteca

La Biblia, los planes de lectura, el club, los recursos y el cuaderno (`/biblioteca`). Rehecha el 25-dic-2026.

- **La página** (`client/src/pages/biblioteca.tsx`) solo lee la dirección y pone la parte que toca. Todo lo que se ve va en la
  dirección, para que el botón atrás vuelva un paso: `?libro=Juan&cap=3&v=16-18&plan=12` (lector), `?tab=planes&plan=12`,
  `?tab=club`, `?tab=recursos`, `?tab=cuaderno&nota=12` y `?buscar=amor`. Los enlaces viejos siguen valiendo. Cada vista
  recuerda su altura mientras no se sale de la Biblioteca: al volver con atrás (lo dice `llegoPorHistorial()` de
  `lib/navegacion.ts`) queda donde estaba, y lo nuevo abre arriba. Si se salió de la Biblioteca o se recargó, el club abre
  arriba; y si se pasó tanto rato en el lector que el club se tiene que cargar otra vez (unos 5 minutos), puede quedar más
  arriba. Para que siempre quede, faltaría guardar la altura de cada entrada del historial y esperar a que el club cargue.
- **Desde el Inicio** («Hoy con los hermanos», docs/inicio-y-mas.md) se llega al club de dos maneras:
  - `?tab=club&escribir=1` abre la ventana para compartir una reflexión con el capítulo que leyó hoy (`leidoHoy`; si hoy no leyó,
    el sugerido). Primero se quita `escribir=1` de la dirección y después se abre la ventana: así el botón atrás la cierra, el
    segundo vuelve al Inicio y al recargar no se abre otra vez.
  - `?tab=club#reflexiones` baja hasta las reflexiones. Al publicar una desde el club, también baja hasta ellas. Baja una sola
    vez: si después abre un capítulo y vuelve con atrás, el club queda donde lo dejó.
- **Las piezas** están en `client/src/components/biblioteca/`: `portada` (buscar, seguir leyendo, el plan de hoy, el versículo del
  día, los libros), `lector`, `versos` (lo que se hace con los versículos que se tocan), `planes`, `ventana-plan`, `club`,
  `recursos` y `marcas`. Sus consultas van juntas en `datos.ts`, bajo la clave `["lectura", …]`. El estilo es `biblioteca.css`
  (clases `bi-`) sobre las piezas del panel (`pa-`, `ps-`, `ca-`).
- **Las cuentas de los planes** (qué toca hoy, cuánto falta, cuándo termina, ponerse al día) están en `shared/lectura.ts` y las
  usan el servidor y la página. Un plan tiene días y, si se quiere, fecha de comienzo; sin fecha se lee al ritmo de cada quien.
  Los planes de antes no guardaban sus días: se sacan de su descripción (`diasDeAntes`).
- **El servidor** (`server/lectura.ts`) busca en la Reina-Valera 1909 guardada en el proyecto (`server/bible.ts`), así no depende
  de nadie. Un plan ajeno solo se ve si su dueño lo compartió, y sin su avance.
- **Leer un capítulo completo** lo anota el servidor (`POST /api/bible/reading`, `server/club.ts`) y con eso avanzan la racha, los
  desafíos del club y los planes. «Ya lo leí en papel» marca solo el plan.
- **El club** ya no tiene «Desafíos de hoy» (se quitaron el 26-dic-2026): tiene la racha, los desafíos del club para leer juntos,
  el versículo de la semana, las reflexiones y las insignias. Las notas de los versículos son privadas y no cuentan para el club;
  al guardar una, el aviso dice que solo la ve quien la escribió y dónde quedó.
- Cada quien borra lo que escribió o compartió (planes, reflexiones, comentarios, recursos); la Administración, cualquiera menos
  los planes.
