# Los mensajes de la Administración y los correos de cada persona (1-ene-2027)

Luis lo pidió así: «cuando yo vea a las personas y pueda tener un reporte de ellas, bien sea desde la academia o desde el
panel de administración, que pueda ver cuándo y qué correos se le han enviado», y «un botón en el cual yo pueda enviarle un
mensaje directo a los participantes… si no es mi amigo». Solo para la Administración.

## Dónde está

- **El botón «Mensaje»:** en la ficha de cada persona (Personas → Miembros, arriba), en la tarjeta del teléfono y en la tabla
  de la computadora; en la academia, en la lista de alumnos, en el «ojito» y en el perfil completo.
- **«Correos enviados»:** en la ficha del panel, en el «ojito» de la academia y en la pestaña **Correos** del perfil del alumno.
  Arriba del perfil se lee cuándo fue el último, y al tocarlo se abre la lista.

## El mensaje directo

- Sale por **Mensajes**, el chat de la web: la conversación es la de siempre, y la respuesta llega ahí.
- La ventana dice **por dónde se va a enterar** esa persona, lo último que se dijeron (y si ya lo leyó) y unas ideas para
  empezar, que se cambian antes de enviarlas. La de la aplicación va con lo que esa persona puede hacer hoy: anotarse, instalarla
  o descargarla; a quien ya la usa no se le ofrece.
- **Lo que recibe la persona:** el mensaje en Mensajes, con la etiqueta «Administración» junto al nombre; un aviso en la
  campana de la página (uno por tanda, no uno por mensaje), que se apaga al leer la conversación; un aviso en su teléfono o
  computadora si los activó; y un correo si no lo apagó en su perfil.
- **Una cuenta en revisión** puede contestarle a la Administración cuando ella le escribió primero, y a nadie más.
- Quien bloqueó a esa cuenta no recibe el mensaje, igual que en cualquier conversación.
- En la academia, desde la misma ventana se puede cambiar a **un aviso de la academia**, con los mensajes listos de sus materias.
  Un maestro, que no es de la Administración, sigue teniendo solo esos avisos.

## Los correos de la ficha

- **Los que se mandan desde el panel** ya quedaban anotados (`correos_enviados`): qué correo, cuándo, quién lo mandó, si salió
  y qué hizo la persona después. Desde el 1 de enero de 2027 se guarda también lo que decía; de los anteriores se arma otra vez
  con los datos de hoy, y se dice.
- **Los que la web manda sola** (confirmar el correo, la contraseña, cuenta aprobada, los avisos) se anotan desde esa misma
  fecha en `correos_solos`. Los de antes no quedaron en ninguna parte.
- **Lo que no se guarda nunca:** los enlaces personales (confirmar, contraseña), ni de quién era o qué decía un mensaje
  privado: del correo que avisa de un mensaje solo queda «Aviso de un mensaje».

## Por dentro

- `shared/mensajes-directos.ts`: por dónde se entera y las ideas. `server/chat.ts`: `GET /api/admin/mensajes/:id` (antes de
  escribirle) y el aviso de la campana. `server/cuenta-en-revision.ts`: qué puede hacer una cuenta sin aprobar.
- `client/src/components/admin/mensajes/`: `useMensajeDirecto()` abre la ventana desde cualquier pantalla del panel.
- `client/src/components/admin/correos/correos-de-ficha.tsx`: la lista, la misma en todas las fichas.
- `server/correos.ts`: `GET /api/admin/correos/ficha/:id` y `/texto/:clave`. Las dos tablas se borran con la cuenta.
- El aviso de la campana lleva el número del mensaje (`/mensajes?to=1&m=7`): así, con Mensajes ya abierto, tocarlo también
  abre esa conversación.
- Las pantallas del panel no se traducen; lo que lee la persona (la campana, la etiqueta), sí, en las seis lenguas.
- Pruebas: `server/chat-administracion.test.ts`, `shared/mensajes-directos.test.ts`, `server/correos.test.ts`.
