# La cartelera y los mensajes de la academia (13-dic-2026)

Luis pidió dos cosas en el salón del alumno:

- Una **cartelera** visible pero pequeña, donde se publican anuncios, avisos y celebraciones para todos los alumnos.
- **Mensajes a cada alumno** de parte de la Administración, el director, los maestros o cualquier cargo que deba
  dirigirse al alumno. Pueden ser personales, actualizaciones o recordatorios para que siga estudiando y no abandone.
  Se mandan con mensajes típicos ya escritos o a mano, ahora o a una hora programada.

## Lo que ve el alumno

- **En el encabezado del salón**, un sobre con cuántos mensajes tiene sin leer (`BotonMensajes`).
- **Debajo del menú, la cartelera** (`CarteleraSalon`): el anuncio más nuevo en un renglón (los fijados van primero), que
  abre la cartelera completa. Debajo va el aviso «Tienes N mensajes nuevos de la academia». Si no hay anuncios ni
  mensajes nuevos, no aparece nada.
- **En `/academia/mensajes` («Mensajes y anuncios»)**, dos pestañas: «Para mí», con sus mensajes completos, y la cartelera
  completa (`#cartelera`). Los recordatorios y las palabras de ánimo llevan un botón para seguir con su materia.
  Al abrir la página, sus mensajes quedan leídos; los que llegaron sin leer siguen marcados «Nuevo» mientras la
  página está abierta.
- **Cada mensaje** llega también a la campana de avisos de la web (`notifications`, enlace `/academia/mensajes`).
  También llega al teléfono si el alumno activó los avisos (`push_subscriptions`) y el servidor tiene las claves VAPID.

## La palabra de ánimo del mentor (25-dic-2026)

En «Mis acompañados», cada mentor le manda una palabra de ánimo con un toque a quien acompaña. Son frases ya escritas
(`PALABRAS_DE_ANIMO`), completadas con el nombre, la materia y los días de esa persona; el mentor no escribe texto propio.
Va una al día por persona (`HORAS_ENTRE_ANIMOS`). Se guarda en `academia_mensajes` con el tipo `animo`, así que llega a sus
mensajes, a la campana y, si activó los avisos, al teléfono. La firma el mentor como «Tu mentor» y la Administración la ve en
«Enviados». No manda correos.

## Lo que hace quien escribe (panel de la academia → «Mensajes»)

La sección tiene tres partes (24-dic): **Escribir**, **Enviados** y **Cartelera**. Al pasar de una a otra no se pierde lo que
se estaba escribiendo.

- **Escribir a los alumnos.**
  - Se elige un mensaje típico (`PLANTILLAS`) o se escribe uno propio.
  - Se elige a quién mandarlo: a un grupo («Todos mis alumnos» o «Sin estudiar hace 7, 14 o 30 días o más») o a
    alumnos elegidos uno por uno, con buscador.
  - Se elige el tipo (mensaje o recordatorio) y el momento: ahora, o programado hasta 60 días adelante.
  - El texto puede llevar `{nombre}` (el primer nombre), `{materia}` (la que cursa) y `{dias}` (desde su última
    actividad). El servidor los completa para cada alumno al guardarlo. Hay una vista previa con el primero de la
    lista, y para más de un alumno se pide confirmación.
- **Enviados y programados.**
  - Lo que salió junto se muestra en un solo lote, con cuántos lo leyeron y la lista de alumnos.
  - Un lote programado se puede quitar antes de su hora («No enviarlo»).
- **Cartelera del salón.**
  - Se elige el tipo (anuncio, aviso importante o celebración), con un enlace si se quiere (una página de la web o
    `https://`). Se puede fijar arriba.
  - Tiene fecha para empezar y para terminar, las dos opcionales. Cada anuncio se ve con su estado («Se ve ahora»,
    «Programado», «Ya no se ve») y se quita con confirmación.
- **Desde el perfil de cada alumno**, el botón «Escribirle un mensaje» abre la sección con ese alumno ya elegido
  (`?tab=mensajes&para=ID`).

## Quién puede

Hay dos capacidades nuevas en la matriz (`shared/academia-permisos.ts`); el panel las muestra en «Permisos»:

| Rol de la academia | `mensajes` (escribirle a un alumno) | `cartelera` (publicar) |
| --- | --- | --- |
| Administración | todos los alumnos | sí |
| Maestros y líderes (director, staff global, maestros del ministerio, obreros) | todos los alumnos | sí |
| Pastores e iglesias aliadas | solo los alumnos de su iglesia | no |

Cada quien ve lo que escribió él. La Administración ve todo lo enviado y puede quitar cualquier programado o anuncio.
Debajo de cada mensaje, el alumno ve el nombre de quien escribió y su cargo (`cargoDe`). Nunca ve su usuario ni su
correo.

## Por dentro

- **Tablas nuevas** (solo se agregan, en `MENSAJES_SQL`):
  - `academia_anuncios`: autor, tipo, título, texto, enlace, fijado, desde, hasta.
  - `academia_mensajes`: alumno, autor, tipo, título, texto, `enviar_at`, `enviado`, `leido_at`.
  - Al borrar una cuenta se borran los mensajes que recibió (`server/account-deletion.ts`).
- **Rutas** (`server/academia-mensajes.ts`):
  - Del alumno: `GET /api/academia/cartelera`, `GET /api/academia/mensajes` y `POST /api/academia/mensajes/leidos`.
  - Del panel: `GET|POST /api/academia/direccion/mensajes`, `DELETE /api/academia/direccion/mensajes/:mensajeId`
    (con `?lote=1`, todo el lote), `POST /api/academia/direccion/anuncios` y
    `DELETE /api/academia/direccion/anuncios/:anuncioId`.
- **Nada corre de fondo** (regla del `CLAUDE.md`):
  - Un programado se ve en la bandeja desde su hora, porque se calcula al leer (`enviar_at <= now()`).
  - Su aviso (campana y teléfono) sale la primera vez que alguien entra a la academia después de esa hora:
    `entregarPendientes` corre al pedir la cartelera, los mensajes, el panel o `/api/academia/estado`, como mucho una
    vez por minuto.
  - Si nadie entra, el aviso espera, pero el mensaje ya está en su bandeja.
- **Las horas** se guardan como «ahora más tantos segundos» del lado de la base, así no dependen de la zona horaria
  del equipo.
- **Límites** (`LIMITES_MENSAJE`): título 120, texto 2000, 1000 alumnos por envío, enlace 300 y programar hasta 60 días.
  Hay un freno de 4 segundos entre envíos y entre anuncios.
- **Pruebas**: `shared/academia-mensajes.test.ts` (el relleno, los grupos, las plantillas y las firmas).
- **Probado en local el 13-dic** (375×812, claro y oscuro):
  - La Administración mandó «Te extrañamos» a todos, programó «¡Sigue adelante!» a un minuto y publicó un aviso
    fijado y una celebración con enlace.
  - La alumna vio el sobre con 2 sin leer, la cartelera, los 2 avisos en la campana y sus mensajes con su nombre y
    su materia.
  - Al volver al salón ya no quedaba nada sin leer, y el programado salió solo al minuto.

## Conectado con los informes (13-dic)

- **«Necesitan ayuda»** (el inicio del panel) trae en cada alumno el botón «Escribirle». Abre Mensajes con el alumno ya elegido y el mensaje típico que va con su alerta (`plantillaParaAlertas`, en `shared/academia-mensajes.ts`).
- **El perfil del alumno** muestra los últimos mensajes que le escribió la academia: quién, cuándo y si lo leyó o está programado (`mensajes` en `perfilDe`). Lo ve quien tiene el permiso de mensajes, dentro de su alcance.
- Más en `docs/academia-cableado.md`.
