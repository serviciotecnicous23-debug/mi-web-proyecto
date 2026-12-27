# El inicio, la barra de abajo y «Más»

Rehechos el 25-dic-2026.

- **El inicio de quien tiene cuenta** es `components/home/MemberToday.tsx`: primero el siguiente paso en la academia (su lugar no
  cambia sin permiso de Luis), después la lectura de hoy (la del plan o la que sugiere el club, con la racha), «Hoy con los
  hermanos», las clases, lo que viene y los accesos. Quien no tiene cuenta ve `PortadaVisita.tsx`.
- **La lectura de hoy**: con un plan dice cómo va («Vas al día», «Te faltan 2 capítulos», «Listo por hoy»; en un plan al ritmo
  de cada quien, «Ya leíste hoy» cuando ya leyó). Si además va en un desafío del club que hoy pide otro capítulo, ese sale en un
  renglón al pie: «Desafío del club · Hoy toca Juan 3.», que lleva a ese capítulo y se va cuando lo lee. Sin plan no hace
  falta: la tarjeta ya propone el capítulo del desafío (el sugerido del club).
- **«Hoy con los hermanos»** (26-dic-2026; reemplazó a los «Desafíos de hoy», que confundían: la gente no sabía dónde escribir la
  reflexión ni si se había marcado). Son dos invitaciones, y cada una lleva al lugar exacto:
  - **Ora por alguien** lleva a `/oracion#muro`, que baja sola hasta el muro (una sola vez: al volver con atrás, la página queda
    donde estaba). Cuenta tocar «Oré por esto» en la petición de otra persona (la propia no cuenta).
  - **¿Qué te habló Dios hoy?** lleva a `/biblioteca?tab=club&escribir=1`, que abre la ventana para compartir con el capítulo que
    leyó hoy. Cuenta publicar o comentar en el club.
  Lo hecho ya no se esconde: se queda con su marca «Hecho». Lo decide el servidor (`comunidadHoy` en `GET /api/club/summary`,
  `server/club.ts`) con lo que hay guardado, y orar, publicar, comentar o borrar vuelven a pedir el resumen para que la marca
  llegue al momento. Por eso la marca se va si se borra la petición o la reflexión donde se oró o se comentó (con ella se
  borran sus oraciones y comentarios), como ya pasaba con los desafíos; que aguante eso pediría guardar aparte lo hecho cada día.
  Solo la ven las cuentas aprobadas: el servidor no deja orar en el muro ni escribir en el club a una cuenta en revisión
  (lo vigila `server/inicio-y-club.test.ts`). Las notas de la Biblia ya no cuentan para nada: son privadas, y al guardar una
  se dice dónde quedó.
- El resumen del club todavía manda `daily` (los desafíos de antes) para las pestañas abiertas con la versión anterior; se
  quita en la entrega siguiente, junto con la consulta de las notas de hoy de `server/club.ts`. Sin apuro: el Inicio de antes
  lee `club.daily.length` sin cuidarse, y la app puede tener días abierta la web con esa versión.
- **La barra de abajo** (`components/MobileTabBar.tsx`, estilos en `styles.css`) sale por debajo de 1024 px. Sigue el tema claro u
  oscuro; en la radio es oscura siempre. Se enciende la parte donde se está y, en una página que no está en la barra, «Más». La
  app pinta igual el borde del teléfono (`lib/app-puente.tsx`): si cambian los colores de la barra, cambian allí también.
- **«Descarga nuestra aplicación»**: una franja en la portada de quien visita y un renglón en el inicio de los miembros y en
  «Más». No sale dentro de la aplicación (docs/aplicacion-en-la-web.md).
- **«Más»** es una página (`/mas`, `pages/mas.tsx`), no un menú: el botón atrás funciona solo. Las partes de la web están en
  `lib/secciones.ts`; lo que ya está en la barra lleva `enBarra` y en el teléfono no se repite. Una página nueva se agrega ahí.
- El estilo de los dos es `components/home/inicio.css` (clases `hy-`). Va con la primera pantalla, así que no usa las hojas del
  panel, y nada de aquí importa `@shared/routes` ni `@shared/schema`.
