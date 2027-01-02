# Los correos listos (24-dic-2026)

Luis pidió «una especie de botón para yo enviarle un correo de varios tipos», con el enlace que lleva a la persona hasta
donde tiene que ir, para quien ya está aprobado y para quien no ha confirmado su cuenta. El motivo: muchas personas se
registraban y no llegaban a inscribirse en la academia.

La idea que ordena todo: **cada persona está en un paso, y el correo la ayuda a dar el siguiente**. El sistema sabe en
cuál va, elige el correo y pone el enlace. La Administración solo toca el botón.

## Cómo lo hacen otros sistemas

| Sistema | Lo que hace | Cómo quedó aquí |
|---|---|---|
| Canvas («Message Students Who») | Filtra por lo que falta y escribe a ese grupo | Los ocho grupos de «A quién escribirle» |
| Moodle («Students at risk») | Marca a quien no entra o no ha empezado | «Dejaron de estudiar» y «Tienen materia y no han empezado» |
| Thinkific | Tabla de usuarios, filtros por avance y correo en grupo | El sobre en cada fila de Miembros y de Alumnos |
| Las campañas de bienvenida | Un solo paso por correo; las primeras 48 horas deciden | Cada correo tiene un botón y uno solo |

Fuentes: [Canvas](https://teaching.usask.ca/articles/2024-09-17-using-canvas-new-analytics.php),
[Moodle](https://docs.moodle.org/405/en/Students_at_risk_of_dropping_out),
[Thinkific](https://support.thinkific.com/hc/articles/360030370254),
[ActiveCampaign](https://www.activecampaign.com/blog/email-automations-for-online-courses).

## Dónde está el botón

- **Administración → Personas → Correos** y **Administración de la academia → Correos:** el panel completo.
- **Miembros:** el sobre de cada persona, el filtro «por dónde va» y los correos dentro de su «ojito».
- **Solicitudes:** en cada cuenta en revisión.
- **Alumnos de la academia:** en la tabla, en el seguimiento del «ojito» y en el perfil completo.
- **Lo que se le ha enviado a cada persona** se ve en su ficha, en el panel y en la academia
  (docs/mensajes-de-la-administracion.md).
- **Inicio de los dos paneles:** la tarjeta con cuántas personas tienen cuenta y no se han inscrito.

## El panel

- **El camino de cada persona:** creó su cuenta → se inscribió → eligió materia → completó su primera lección → aprobó
  una materia. Dice cuántas se quedaron antes de cada paso y en cuál se quedan más.
- **A quién escribirle:** los grupos que tienen algo pendiente, cada uno con cuántos son, sus fotos y el botón que les
  escribe a todos. Al tocar el grupo se abre quiénes son, para escribirle a uno solo.
- **Lo enviado:** cada correo con cómo terminó y con lo que la persona hizo después («Se inscribió», «Volvió a
  estudiar»). Los que no salieron dicen por qué y se vuelven a intentar con un botón.

Cada paso tiene un solo aspecto en todas las listas (color, icono y nombre corto): `ASPECTO_ETAPA`, en
`client/src/components/admin/correos/piezas.tsx`.

## Los correos

| Correo | Cuándo | Adónde lleva |
|---|---|---|
| Bienvenida | Acaba de crear su cuenta | La inscripción en la academia |
| Cuenta aprobada: sigue con tu inscripción | Está aprobada y le falta inscribirse | La inscripción en la academia |
| Cuenta aprobada | Solo le avisa que ya puede usar toda la web | El inicio |
| Confirma tu correo | No ha confirmado que el correo es suyo | Su enlace personal (7 días) |
| ¿No puedes entrar? Crea otra contraseña | Olvidó su contraseña | Su enlace personal (24 horas) |
| Inscríbete en la academia | Tiene cuenta y no se ha inscrito | La inscripción en la academia |
| Elige tu primera materia | Se inscribió y no tiene materia | Su salón |
| Empieza tu primera lección | Tiene materia y no ha completado ninguna lección | Lo que le toca |
| Sigue donde quedaste | Para recordarle en qué lección va | Lo que le toca |
| Te extrañamos | Lleva 7 días o más sin entrar | Lo que le toca |
| Te falta el examen | Completó las lecciones de su materia | Lo que le toca |
| Repara tus errores con Bernabé | Tiene preguntas falladas por repasar | El repaso con Bernabé |
| ¡Felicitaciones! | Aprobó una materia | Lo que le toca |
| ¿Nos ayudas a estrenar la aplicación? | Durante la prueba de Google Play, a quien no se ha anotado | Anotarse en `/aplicacion` |
| Ya puedes instalar la aplicación | La agregaron en Google Play y todavía no la abre | Sus pasos, en `/aplicacion` |
| Descarga la aplicación | Ya está publicada y todavía no la abre | `/descargar` |
| Escribir el mío | Lo escribe la Administración | La página que elija |

Todos se pueden cambiar antes de enviar: el asunto, el mensaje y adónde lleva el botón. En el texto, `{nombre}`,
`{usuario}`, `{materia}`, `{leccion}`, `{dias}` y `{gmail}` (su correo de Google, el de la prueba de la aplicación) se
completan con los datos de cada persona. La vista previa es el correo tal como le llega.

## Las reglas

- **Quién puede:** la administración de la web (administrador, director y equipo global). Nadie más ve la lista.
- **Quién lo recibe:** la persona correcta para ese correo. Quien ya se inscribió no recibe «Inscríbete». Los que quedan
  fuera aparecen con su motivo.
- **Sin repetir:** en un envío a un grupo se salta a quien recibió ese mismo correo hace menos de 3 días. A una sola
  persona se le puede repetir.
- **Hasta 70 personas por envío.** Las invitaciones a la aplicación no se le repiten a un grupo en dos semanas
  (docs/aplicacion-en-la-web.md).
- **Una vez por correo en las invitaciones generales** (`unoPorCorreo`: «Inscríbete» y las tres de la aplicación): si dos
  cuentas tienen el mismo correo recibe una, primero la inscrita, luego la confirmada y luego la más vieja. También se mira
  por correo si ya la recibió y si pidió no recibir recordatorios. «Ya puedes instalar» sí va a las dos cuando cada una
  entra con otro correo de Google. Los correos con el avance de cada alumno y los de enlace personal van por cuenta: dos
  hermanos pueden compartir correo.
- **Los recordatorios se pueden apagar** desde el pie del correo (sin entrar a la cuenta), desde el botón «Cancelar
  suscripción» de Gmail o en **Perfil → Notificaciones**. Los correos de su propia cuenta (contraseña, confirmar, cuenta
  aprobada) le llegan siempre.
- **Los enlaces personales nunca salen del correo de esa persona:** no vuelven al panel ni van por WhatsApp.
- **WhatsApp:** el mismo mensaje se abre en WhatsApp con el enlace normal, y queda anotado como enviado por ahí.

## Los que salen solos

Nada corre de fondo ni a una hora fija. Un correo sale cuando alguien hace algo:

- **Al crear la cuenta:** «Confirma tu correo» (como antes).
- **Al confirmar el correo:** la bienvenida, con el enlace para inscribirse. La página que confirma también lleva
  directo a la inscripción.
- **Al aprobar o reactivar una cuenta:** «Cuenta aprobada». Si le falta inscribirse, el correo la lleva allí. El panel dice
  si salió, no se repite en 3 días y la persona puede apagarlo en su perfil.

## Cómo funciona por dentro

- `shared/correos.ts` tiene las reglas, los textos, los grupos y los enlaces: el panel y el servidor usan los mismos, y
  por eso la vista previa es exacta. `shared/correo-html.ts` dibuja el correo; todo lo que escribe una persona pasa por
  `esc`.
- `server/correos.ts` arma la lista, envía y anota (`correos_enviados`, con lo que decía), anota los que la web manda sola
  (`correos_solos`) y guarda quién no quiere recordatorios (`correos_baja`). Las tres tablas se borran con la cuenta.
- `server/email.ts` es la fila: dos correos por segundo, 10 segundos de espera por cada uno y sin reintentos solos. Los
  de una sola persona pasan antes que los de un grupo, para que nadie espere su contraseña detrás de doscientos
  recordatorios. Si el servicio dice que se acabó el cupo del día, el resto del grupo se marca enseguida como no enviado.
- **El cupo del día.** El servicio dice en cada respuesta cuántos correos van (`x-resend-daily-quota`). Con ese dato, los de
  un grupo paran al llegar a 70 y los avisos entre personas (mensaje directo y evento) al llegar a 90; la contraseña, la
  confirmación de la cuenta y la respuesta de Contacto salen siempre (`HASTA`, en `shared/correos.ts`). El día se cuenta en
  UTC: vuelve a empezar a las 6 de la tarde de Texas (7 en verano). El dato vive en la memoria: después de publicar la web
  no se sabe hasta el primer correo. Si el servicio no lo manda, no se reserva nada.
- El enlace para dejar de recibir recordatorios va firmado. Abrirlo solo pregunta (los antivirus abren los enlaces); lo
  apaga el botón.
- Las pantallas están en `client/src/components/admin/correos/`. Los textos del panel son solo de la Administración y no
  se traducen; los correos van en español.
- Pruebas: `shared/correos.test.ts`, `server/correos.test.ts`, `server/email.test.ts` y `server/email-reserva.test.ts`.

## Lo que necesita en Render

`RESEND_API_KEY` (ya está), y si se quiere cambiar quién escribe, `EMAIL_FROM`. El plan gratis de Resend permite 100
correos al día y 3.000 al mes. El panel dice cuántos han salido hoy; un envío grande sale en varios días, y los que no
salieron se vuelven a intentar con un botón cuando vuelve el cupo.
