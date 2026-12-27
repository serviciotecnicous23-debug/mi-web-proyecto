# El inicio, la barra de abajo y «Más»

Rehechos el 25-dic-2026.

- **El inicio de quien tiene cuenta** es `components/home/MemberToday.tsx`: primero el siguiente paso en la academia (su lugar no
  cambia sin permiso de Luis), después la lectura de hoy (la del plan o la que sugiere el club, con la racha), los desafíos que
  faltan (cada uno lleva a donde se cumple), las clases, lo que viene y los accesos. Quien no tiene cuenta ve `PortadaVisita.tsx`.
- **La barra de abajo** (`components/MobileTabBar.tsx`, estilos en `styles.css`) sale por debajo de 1024 px. Sigue el tema claro u
  oscuro; en la radio es oscura siempre. Se enciende la parte donde se está y, en una página que no está en la barra, «Más». La
  app pinta igual el borde del teléfono (`lib/app-puente.tsx`): si cambian los colores de la barra, cambian allí también.
- **«Descarga nuestra aplicación»**: una franja en la portada de quien visita y un renglón en el inicio de los miembros y en
  «Más». No sale dentro de la aplicación (docs/aplicacion-en-la-web.md).
- **«Más»** es una página (`/mas`, `pages/mas.tsx`), no un menú: el botón atrás funciona solo. Las partes de la web están en
  `lib/secciones.ts`; lo que ya está en la barra lleva `enBarra` y en el teléfono no se repite. Una página nueva se agrega ahí.
- El estilo de los dos es `components/home/inicio.css` (clases `hy-`). Va con la primera pantalla, así que no usa las hojas del
  panel, y nada de aquí importa `@shared/routes` ni `@shared/schema`.
