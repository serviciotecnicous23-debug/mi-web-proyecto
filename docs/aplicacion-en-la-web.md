# La aplicación en la web (26-dic-2026)

Luis pidió «crear un nuevo espacio de correo electrónico para invitar a la gente a que descargue la aplicación y poner los
iconos correspondientes dentro de la página para que diga descarga nuestra aplicación y lo lleve directamente al enlace
listo». Cómo se publica en Google Play está en [app-movil/PLAY-STORE.md](../app-movil/PLAY-STORE.md); aquí está lo que hace
la web.

## En qué va

| Estado | Cuándo | Qué hace «Descarga nuestra aplicación» |
|---|---|---|
| **En prueba** | Al principio. Google pide 12 personas que la tengan instalada 14 días seguidos antes de publicarla | Lleva a `/aplicacion`: a anotarse para probarla en un Android. Lo del iPhone (poner la página en la pantalla) va debajo, plegado, también si se abre en un iPhone |
| **Publicada** | Google ya la muestra a cualquiera | En un Android va directo a Google Play; en los demás, a `/aplicacion` |
| **No se ofrece** | La Administración la apaga | No sale en ninguna parte; `/aplicacion` queda solo con cómo poner la página en la pantalla |

**El paso de «en prueba» a «publicada» lo da la web sola.** Con las visitas, como mucho una vez por hora, mira si la página
de la aplicación en Google Play ya se abre (antes responde 404). Nada corre de fondo y nadie espera por eso. También mira
cuando la Administración abre el panel.

## Dónde sale

- La portada de quien visita (una franja), el inicio de los miembros y «Más» (un renglón) y el pie de todas las páginas.
- **No sale** dentro de la propia aplicación, en un iPhone que ya tiene la página en su pantalla, ni en `/aplicacion`.
- `/aplicacion` pone primero lo del teléfono que se tiene en la mano y deja lo del otro plegado. En la computadora muestra un
  código QR. Las imágenes son de la aplicación de verdad, en español, inglés y portugués.
- `/descargar` es el enlace corto de los correos, WhatsApp y el código QR. El servidor decide adónde va, así que lo impreso no
  caduca cuando se publique.

El botón lleva el emblema del ministerio y dice «Google Play» con letras: las reglas de marca de Google no dejan usar su ícono
en un botón propio.

## El camino de quien la prueba

1. Entra a `/aplicacion` con su cuenta y deja el correo de Google de su teléfono. Si se nota un error de dedo («gmial.com»),
   se le pregunta.
   La Administración también la puede sumar sin que se anote (30-dic-2026): ver «Sumar personas desde el panel».
2. A la Administración le llega un aviso. En **Administración → Sitio → Aplicación** están los correos que faltan, listos para
   copiar y pegar en la lista «Probadores de la app» de Google Play.
3. Estar en la lista no alcanza: **nadie la puede instalar hasta que Google apruebe la prueba**, y Google no se lo cuenta a la
   web. En el panel es el primer paso, con un botón para verlo en Google Play y otro para marcarlo («Ya la aprobó»). Mientras
   tanto la persona ve que Google la está revisando, y el correo «Ya puedes instalar» no sale.
4. Al marcarlo se abre ese correo para quienes están en la lista, también para quien lo hubiera recibido antes. Su botón va a
   `/aplicacion?instalar=1`, que enseña los tres pasos sin pedir la cuenta: aceptar la invitación, instalarla y no quitarla en
   14 días.
5. La web sabe quién ya la abrió (la aplicación se anuncia al pedir cada página) y cuántos días. Si alguien que ya estaba
   en la lista se sale, la Administración también recibe el aviso: con menos de doce, los 14 días vuelven a empezar.
6. Google cuenta a quien acepta la invitación, aunque no entre con su cuenta de la web, y tampoco dice cuándo llegó a doce
   (en su panel tacha esa línea). Se marca en el segundo paso, «Ya contó 12»: desde ese día el panel lleva los 14 días, dice
   cuándo se cumplen, y ese día la Administración recibe un aviso para pedir la publicación (31-dic-2026).

Google no deja que un programa agregue probadores en una cuenta personal: ese paso es de la Administración.

## Sumar personas desde el panel

Luis ya había puesto en la lista de Google Play a los inscritos en la academia, pero la web solo conocía a quien se anotaba
por sí mismo. En «Quiénes la prueban», **Sumar personas** (solo mientras está en prueba) deja elegir: los inscritos en la
academia vienen marcados y las demás cuentas, plegadas y sin marcar. Entran las cuentas activas y aprobadas cuyo correo es
de Gmail (`@gmail.com` o `@googlemail.com`), y un correo es una sola fila aunque haya dos cuentas. El panel dice qué
inscritos quedan fuera por no tener Gmail o por tener la cuenta sin aprobar.

Quedan «por agregar», como quien se anotó: copiar los correos, ponerlos en Google Play y tocar **Ya los agregué**, que abre
el correo «Ya puedes instalar». Si alguno ya estaba en Google Play, repetirlo allá no hace daño. A cada persona agregada
que todavía no la abre se le puede **enviar el enlace**, por correo o por WhatsApp.

El paso de las doce personas avanza con las que **ya la abrieron**, no con las que están en la lista.

«Quiénes la prueban» sale en dos partes: **Ya la abrieron**, con su nombre, cuántos días y cuándo fue la última vez, y
**Todavía no la abren**. Entre las primeras también están las que abrieron la aplicación con su cuenta sin estar en esta
lista (31-dic-2026): solo la puede instalar quien está en Google Play, así que las agregaron directo allá. Google cuenta a
quien acepta la invitación, aunque no entre con su cuenta de la web: por eso su número puede ser mayor, y hay un botón para
verlo.

## El panel (Administración → Sitio → Aplicación)

En qué va y lo que pide Google, el interruptor «Ofrecerla en la web», quiénes la prueban, los correos para invitar, y el
mensaje de WhatsApp con el código QR para la pantalla del culto o un volante. Es solo de la Administración de la web y va en
español.

## Los correos

Son tres, del mismo sistema de los demás (docs/correos-listos.md). También están en **Personas → Correos → Invitar a la
aplicación** y en el sobre de cada persona.

| Correo | A quién le sirve |
|---|---|
| ¿Nos ayudas a estrenar la aplicación? | Durante la prueba, a quien tiene cuenta y no se ha anotado |
| Ya puedes instalar la aplicación | Con la prueba aprobada por Google, a quien ya agregaron y todavía no la abre |
| Descarga la aplicación | Cuando esté publicada, a quien todavía no la ha abierto |

Salen hasta 70 por envío: el servicio de correo da 100 al día y de ahí salen también las contraseñas de los demás. A un grupo
no se le repite la misma invitación en dos semanas. Nada se envía solo.

## Lo que se guarda

- `site_content` → `app_prueba_abierta`: que Google ya aprobó la prueba, quién lo marcó y cuándo. Lo mismo `app_prueba_doce`: que
  Google ya contó a las doce (`avisado` cuando ya se avisó que se cumplieron los 14 días).
- `app_probadores`: el correo de Google con que se anotó (o el de su cuenta, si la sumó la Administración) y cuándo la agregaron.
- `app_usos`: el último día que abrió la aplicación y cuántos días la ha usado.
- El estado va en `site_content`, con la clave `app_movil`.

En el correo «Ya puedes instalar», `{gmail}` es el correo con que está en la prueba (o el de su cuenta).

Las dos tablas se borran con la cuenta, y la política de privacidad lo dice.

## Por dentro

- `shared/app-movil.ts`: los estados, los enlaces y las reglas. `server/app-movil.ts`: las rutas. `shared/app-panel.ts`: lo que solo ve la Administración (a quiénes se puede sumar y cómo va la lista), que no se traduce.
- `client/src/pages/aplicacion.tsx` y `client/src/components/app-movil/`. El botón está en `descarga.tsx`; va con la primera
  pantalla, así que no importa nada pesado.
- `client/src/components/admin/sitio/aplicacion.tsx`: el panel.
- `/.well-known/assetlinks.json` le dice a Android que los enlaces de la web son de la aplicación y los abre en ella. Las
  huellas son públicas; si Google cambia la llave, se agregan en `HUELLAS_APP`.
- Las imágenes están en `client/public/app/`. Se toman con los guiones de la computadora del ministerio.
- Pruebas: `shared/app-movil.test.ts`, `server/app-movil.test.ts` y las de los correos.
