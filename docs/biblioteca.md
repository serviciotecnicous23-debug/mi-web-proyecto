# La Biblioteca

La Biblia, los planes de lectura, el club, los recursos y el cuaderno (`/biblioteca`). Rehecha el 25-dic-2026.

- **La página** (`client/src/pages/biblioteca.tsx`) solo lee la dirección y pone la parte que toca. Todo lo que se ve va en la
  dirección, para que el botón atrás vuelva un paso: `?libro=Juan&cap=3&v=16-18&plan=12` (lector), `?tab=planes&plan=12`,
  `?tab=club`, `?tab=recursos`, `?tab=cuaderno&nota=12` y `?buscar=amor`. Los enlaces viejos siguen valiendo.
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
  desafíos y los planes. «Ya lo leí en papel» marca solo el plan.
- Cada quien borra lo que escribió o compartió (planes, reflexiones, comentarios, recursos); la Administración, cualquiera menos
  los planes.
