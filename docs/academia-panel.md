# El panel de administración: análisis y plan (20-nov-2026)

Revisión del panel general (`/admin`) y del panel de la academia (`/admin/academia`), pulsando cada pestaña y cada botón
en una copia local como administrador, y comparándolos con otros sistemas académicos.

## Lo que no funcionaba

| Dónde | Qué pasaba | Cómo quedó | Parte |
|---|---|---|---|
| Panel general, arriba | Las cinco cifras (Usuarios, Activos, Cursos, Eventos y Mensajes) parecían botones y no hacían nada. | Cada una lleva a su pestaña. | 1 |
| Panel general, Solicitudes | Las cuentas que su dueño eliminó salían como solicitudes por aprobar, con «Aprobar» y «Rechazar», y sumaban en el número rojo de la pestaña. | Ya no salen, y el servidor no deja activarlas. | 1 |
| Panel general, lista de usuarios | El servidor le mandaba al navegador la clave cifrada y el código de verificación del correo de cada cuenta. | Se quitan antes de mandar la lista. | 1 |
| Academia, Contenido | Las 60 materias de las 12 especialidades no estaban en la revisión doctrinal: no había dónde aprobarlas. | Están las 105, con filtros («Por aprobar», «Solo las especialidades») y un botón «Revisar y aprobar» en cada fila. | 1 |
| Academia, Resumen, Materias y el archivo para descargar | El informe de materias tenía solo las de los niveles, y la página de seguimiento de una materia de especialidad se rompía. | Las 105, agrupadas por nivel o especialidad, con búsqueda. | 1 |
| Academia, Resumen | El aviso «Para revisar» no contaba las actividades de los niveles (horas de práctica, enseñanza, consolidación, sermón y proyecto). La revisión doctrinal solo se veía con la academia cerrada. | Una bandeja de pendientes con todo lo que espera, por tipo, y un botón que lleva a donde se resuelve. | 1 |
| Academia, Resumen | Las cifras y las barras (por estatus, país e iglesia) no llevaban a ninguna parte. | Llevan a la lista de alumnos ya filtrada. La lista también se puede ordenar. | 1 |
| Academia, ficha del alumno | Mostraba la ficha, las materias, los documentos y la actividad. No usaba lo que la academia ya guarda de cada alumno: los minutos de estudio de cada día, cada intento de examen con cada respuesta, las respuestas escritas, las reflexiones de las lecciones, el repaso espaciado, el video y los versículos. | El perfil completo de la sección siguiente. | 2 |

## Cómo lo hacen otros sistemas

| Sistema | Qué tiene | Qué tomamos |
|---|---|---|
| **Canvas**: la tarjeta de cada alumno y la analítica del curso | La última vez que entró, su nota actual, sus últimas calificaciones y lo que le falta entregar; la actividad del curso y de cada alumno. | Un perfil que se entiende de un vistazo: por dónde va, sus notas y su actividad semana a semana. |
| **Blackboard**: el centro de retención | Alertas por reglas: plazos vencidos, notas por debajo del promedio, poca actividad y días sin entrar. El maestro ve a quién y anota el contacto. Los alumnos no ven las alertas. | Alertas en el perfil y en el panel, que solo ve la Administración, y una bitácora de seguimiento. |
| **Moodle**: la analítica | Un modelo que marca a los alumnos en riesgo de abandonar cuando no tienen actividad. | La alerta de quien se detuvo, con el detalle de qué dejó a medias. |

Fuentes: [Canvas, la tarjeta del alumno](https://community.canvaslms.com/docs/DOC-12709);
[Canvas, la analítica (UW-Madison)](https://kb.wisc.edu/learning-analytics/page.php?id=113139);
[Blackboard, el centro de retención](https://help.blackboard.com/Learn/Instructor/Original/Performance/Retention_Center);
[Moodle, alumnos en riesgo de abandonar](https://docs.moodle.org/en/Students_at_risk_of_dropping_out).

## Quién ve qué

Sigue la matriz de `shared/academia-permisos.ts`: **solo el administrador administra**.
- **El administrador** ve todo, revisa, aprueba y gestiona.
- **El director, los maestros del ministerio y los obreros** solo consultan el avance y las notas, sin datos de contacto.
- **Las iglesias aliadas** ven solo a los alumnos de su iglesia.

## El perfil completo del alumno (parte 2)

En el panel, el nombre de cada alumno abre su perfil. Lo arma `server/academia-perfil.ts` con lo que la academia ya
guarda; las reglas están en `shared/academia-perfil.ts`, con sus pruebas. Tiene seis pestañas:

- **Resumen:**
  - las alertas, de la más grave a la de solo saber;
  - cómo va en pocas palabras, lo que le toca y sus logros;
  - cuánto tarda y cómo le va en cada lección, y dónde tiene dificultad (lo mismo que abre el «ojito» de la tabla);
  - cinco cifras: el avance del programa (materias aprobadas de las 45 de los niveles), el nivel actual, el promedio, el estudio de los últimos 30 días y la racha;
  - el avance por nivel y por especialidad;
  - el calendario de estudio de las últimas 12 semanas;
  - los minutos y las lecciones de cada semana, con su meta.
- **Informe por materia:** cada materia en que se inscribió (se abre la que viene en `?materia=<id>`, desde la página de
  una materia; si no, la primera en curso):
  - por dónde va, con «Gestionar» para la Administración;
  - las partes de la nota con su peso;
  - lo que hizo en cada lección y cada intento de examen, con sus aciertos, su fecha y cuánto tardó;
  - sus respuestas escritas (solo la Administración).

  En el resumen, «Su avance por nivel» dice qué le falta a un nivel con todas sus materias aprobadas (el examen integral,
  que se aprueba con 75) y a una especialidad con sus cinco materias (el trabajo final).
- **Aprendizaje:**
  - el acierto por tipo de pregunta, de recordar a analizar;
  - las lecciones que más le cuestan y las que mejor domina;
  - las preguntas que más falla;
  - los versículos, el video, el cuaderno y sus reflexiones.

  Todo sale de sus respuestas en los exámenes y en el repaso de cada lección (la primera vez). El repaso del día se retiró el
  24 de diciembre; lo que el alumno respondió allí antes sigue contando.
- **Actividades del nivel:** lo que piden los Niveles 2 a 5 y por dónde va en cada cosa.
- **Seguimiento:** la bitácora (tabla `academia_seguimiento`), las herramientas de la Administración, el mentor y su actividad.
  - En la bitácora se anota cada contacto: una nota, una llamada, un mensaje, una visita, una reunión o la oración.
  - Cada anotación y cada borrado quedan en el historial.
  - La bitácora se borra si el alumno elimina su cuenta.
- **Ficha y documentos:** la ficha de inscripción, los niveles, los certificados y las respuestas escritas.

**Las alertas** (`UMBRALES` en `shared/academia-perfil.ts`). Solo las ve el panel, nunca el alumno.

| Alerta | Cuándo salta | Prioridad |
|---|---|---|
| Días sin estudiar | Con materias en curso, desde 7 días. | Media; alta desde 14 |
| Final reprobado | Dos veces el final de una materia que todavía no aprobó. | Alta |
| Promedio bajo | Promedio menor de 70 en sus últimos cinco exámenes (con al menos tres). | Media |
| Lección detenida | Una lección abierta hace 14 días o más sin terminar. | Media |
| Meta sin cumplir | Tres semanas completas seguidas sin su meta de minutos. Solo cuentan las semanas desde que se inscribió. | Media |
| No empezó | Siete días desde que se inscribió sin terminar ninguna lección. | Media |
| Sin mentor | En el Nivel 1, si todavía no tiene mentor. | Solo saber |
| Espera revisión | Tiene respuestas escritas o actividades por revisar. | Solo saber |

**Quién ve qué en el perfil:**
- El administrador ve todo.
- El director, los maestros, los obreros y las iglesias aliadas (cada iglesia, solo sus alumnos) ven el avance, las notas, el aprendizaje y las alertas. No ven tres cosas: el texto de las preguntas que el alumno falla, sus reflexiones (que son personales) y la bitácora. Tampoco pueden anotar.

## Alertas y tendencias en el panel (parte 3)

`server/academia-alertas.ts` calcula las alertas de todos los alumnos a la vez, con pocas consultas y las mismas reglas
del perfil (`alertasDe`). Quedan fuera las de la meta semanal y las de solo saber, que se ven en el perfil de cada uno.

- **Resumen:**
  - «Necesitan ayuda»: quienes tienen alertas que piden actuar o mirar, los más urgentes primero, con «Ver en la lista». Reemplaza a «Se detuvieron».
  - «Las últimas 12 semanas»: las inscripciones, las lecciones completadas, los minutos de estudio y las materias aprobadas de cada semana.
- **Alumnos:** la tabla de clasificación de la sección siguiente, con la situación de cada uno y su porqué.
- **Cada materia:** «Hasta dónde llegan» muestra cuántos inscritos completaron cada lección. Marca la lección donde más se detienen, si dos o más no la completaron.

## La tabla de los alumnos y su seguimiento (24-dic)

La pestaña «Alumnos» es una tabla de clasificación con todos los inscritos. Las reglas están en `shared/academia-tabla.ts`
(la tabla) y `shared/academia-vistazo.ts` (el seguimiento); los datos los arman `server/academia-tabla.ts` y
`server/academia-vistazo.ts`; las pantallas están en `client/src/components/academia/direccion/`. No cambian ninguna nota.

**La tabla.**
- **Por puntaje:** suma la nota de las materias aprobadas y lo que ya ganó en las que cursa (hasta 100 por materia). A igual puntaje, va antes quien tiene mejor promedio en las aprobadas y, si sigue igual, quien va más adelante.
- **Por avance:** separada por nivel, desde el que va más adelante. Cuenta las lecciones, los exámenes finales y el cierre del nivel.
- **Cómo va cada uno:** «Al día», «Para mirar», «Atender pronto», «Sin empezar», «En pausa», «Graduado» o «Retirado», con el motivo escrito debajo cuando hay algo que atender. Sale de sus alertas y de las lecciones que le cuestan (desde dos pasa a «Para mirar»).
- **Grupos de un toque:** necesitan ayuda, sin empezar, 7 días sin estudiar, con dificultad, les falta poco y al día.
- Quien no empezó o se retiró sale al final, sin puesto. La vista y los filtros se conservan al volver de un perfil.

**El «ojito».** Abre el seguimiento al lado de la lista (en el teléfono, a pantalla completa), con flechas para pasar de un
alumno a otro:
- en pocas palabras cómo va y lo que le toca;
- sus cifras: puntaje, avance, estudio de la semana, minutos por lección, días de estudio y última actividad;
- dónde tiene dificultad y por qué;
- cuánto tardó en cada lección frente a lo que se espera, y de qué nota a qué nota subió en cada práctica;
- cuánto estudia cada semana, su avance por nivel y lo último que hizo.

**Cuándo una lección «le cuesta»** (`senalesDe`): su mejor práctica no llega a 70, tiene errores sin reparar con el tutor,
acertó menos de 60 % en el repaso o tardó casi el doble de lo que se espera (1,8 veces, y al menos 10 minutos). Una señal
sola y pequeña no basta.

**La descarga** «Los alumnos» (CSV) lleva las mismas columnas, por puntaje. El teléfono y el correo solo salen con permiso
de ver los datos de contacto.

**En el perfil completo**, la pestaña «Resumen» abre con lo mismo que el «ojito»: cómo va en pocas palabras, cuánto tardó en
cada lección y lo que le cuesta.

**Cómo se ve (24-dic).** Luis lo revisa en el teléfono y pidió que no se viera «básico, entre líneas»: que se leyera de un
vistazo. El aspecto está en `client/src/components/academia/direccion/alumnos.css` (clases `pa-`) y lo usan el panel, la
lista, el «ojito», el perfil completo y las cuentas del panel general:
- cada alumno es un renglón con su foto, un anillo con lo que lleva avanzado y la marca de cómo va; el motivo sale debajo
  solo cuando hay algo que atender;
- los grupos de un toque son fichas con su cifra, y los tres primeros puestos van en un podio;
- el color dice siempre lo mismo (verde al día, ámbar para mirar, rojo atender pronto, azul sin empezar) y nunca va solo:
  lleva su icono y su palabra;
- las tarjetas no llevan raya: se separan con el fondo y una sombra suave. Lo que está vacío va en una sola línea.

Las demás secciones usan las mismas piezas (24-dic), para que todo el panel se lea igual:
- **Una materia y sus alumnos** (`academia-direccion-materia.tsx`): hasta dónde llegan, lección por lección, y debajo sus
  alumnos en renglones, con filtros de un toque (en curso, la aprobaron, sin empezar, se detuvieron);
- **Materias, Prácticas y Mensajes**: por partes (`.pa-modo`) o por fichas con su cifra (`.pa-filtro`), nunca una lista de
  las 105 materias de una vez;
- **Pendientes** (`GrupoPendientes`): cada grupo con cuántos hay; en cada tarjeta, quién es, su nota a la derecha y los
  botones abajo. La explicación larga se abre al tocarla;
- **Las prácticas finales** (27-dic): el primer grupo de Pendientes. Abajo se explica;
- **Gestionar una materia de un alumno** (`gestion.tsx`): ventana con el color del nivel y la nota por partes; se cierra
  también con el botón «atrás» del teléfono;
- **Historial**: de 25 en 25. **Quién puede ver y hacer qué**: en el teléfono, un rol a la vez.

Las piezas: `.pa-cabecera` (ícono, título y una línea), `.pa-hueco` (caja suave dentro de una tarjeta), `.pa-boton`
(principal, normal, de cuidado o callado) dentro de `.pa-botones`, `.pa-entre` (renglones separados) y `.pa-confirma`
(la pregunta antes de un cambio).

### Las prácticas finales (27-dic)

El corrector automático a veces no reconoce una respuesta buena o es muy exigente. Por eso la práctica final que no llega a
100 pasa sola a la Administración, que deja esa nota o la sube.

- **Qué entra** (`FINALES_QUE_CUENTAN`, `server/academia-practicas-nota.ts`): de cada alumno y materia, la que vale, si
  cuenta en su nota y no llegó a 100. Si la repite y saca 100, sale sola; si saca más sin llegar, entra la nueva. No entran
  las materias aprobadas por suficiencia o convalidación, ni las aprobadas antes de que las prácticas contaran.
- **Al alumno no le llega ningún aviso** ni ve que se revisó: solo su nota, como quede. La nota nunca baja de la que sacó.
- **La hoja** (`server/academia-practicas-hoja.ts`): por cada actividad en que perdió puntos, qué se le preguntó, qué
  respondió, qué se esperaba y por qué, en partes (cada hueco, pareja, frase o paso) que suman justo lo que sacó. Lo que
  hizo bien queda plegado. `server/academia-practicas-hoja.test.ts` la comprueba con todas las actividades del catálogo en
  todas sus formas: una forma nueva de jugar tiene que salir también aquí.
- **La ventana** (`direccion/practicas-finales.tsx`): «Darla por buena» en cada parte, «Todas bien», o la nota a mano. Abajo
  hay un solo botón, con la nota como va a quedar: «Dejar en 83» o «Subir a 92». Al guardar pasa sola a la siguiente. Las ya
  revisadas quedan en «Lo que ya se revisó hace poco» y se pueden volver a poner como estaban.
- **Lo que cambia** (`server/academia-practicas-revision.ts`, tabla `academia_practicas_revisiones`): la mejor nota de la
  práctica final con sus estrellas y medallas, la nota de la materia, el nivel y la especialidad, y queda en el historial.
  `materia_antes` guarda cómo estaba la materia antes de subirla: si se corrige, vuelve ahí y nunca más abajo.
- **Subir una nota nunca quita nada.** Un nivel o una especialidad se reabren solo si una materia (o el integral, o el
  trabajo final) deja de estar aprobada: `seQuito` en `reconsiderarNivel` y `reconsiderarEspecialidad`. Antes, a quien
  completó un nivel cuando pedía menos, cualquier cambio de nota se lo podía quitar con su certificado.

**Escribirle a un alumno.** «Enviar correo» abre el correo que le toca, listo para enviar (docs/correos-listos.md);
«Mensaje» le escribe dentro de la academia. La pestaña **Correos** muestra a quién le falta un paso y le escribe a todo el
grupo.

## El laboratorio ministerial (21-nov, retirado el 13-dic)

El piloto del laboratorio ministerial (prácticas de la vida real en Consejería básica, Homilética I y Protección de
menores) se retiró el 13 de diciembre, a pedido de Luis: las prácticas de cada lección (`docs/academia-practicas.md`) lo
reemplazan. Se quitaron su sección del panel, su informe, su descarga, su pestaña en la revisión del contenido y sus
páginas (las direcciones viejas llevan a la materia). Su tabla `academia_laboratorio` queda en la base, porque la base
solo crece y lo guardado se borra con la cuenta. Al salir de la huella, esas tres materias, si estaban aprobadas con el
laboratorio, piden aprobarse otra vez.

## Mensajes y cartelera (13-dic)

La sección «Mensajes» del panel sirve para escribir a los alumnos (a uno, a varios o a los que no estudian hace
días), con mensajes típicos que se completan con el nombre y la materia de cada uno, ahora o programados. Ahí se
ve lo enviado con quién lo leyó y se maneja la cartelera del salón.

En el perfil de cada alumno está el botón «Escribirle un mensaje». Quién puede usarla y cómo funciona por dentro
está en `docs/academia-mensajes.md`.

## La integración de la administración (21-nov)

Una revisión de todo el panel buscó lo que quedó suelto después de los últimos cambios. Lo que se conectó:

**El panel general (`/admin`):**
- **Alianzas** (en Personas) y **Fichas** (en Cursos): las solicitudes de alianza de las iglesias y las fichas
  ministeriales no tenían pantalla. Ahora se ven, se aprueban o se rechazan (con confirmación), y cada solicitud nueva
  avisa a la Administración en la campana. Una ficha sin aprobar solo la ven su dueño y la Administración.
- «Lo que te toca» cuenta también las alianzas, las fichas y lo que espera en la academia, con un toque que lleva a sus
  Pendientes. La tarjeta de la academia muestra cuántas cosas esperan.
- Borrar en Denuncias y en la Biblioteca de la radio pide confirmación, como el resto del panel.

**El panel de la academia:** lo que se conectó del laboratorio ministerial (su informe, su descarga y su pestaña en
la revisión del contenido) se retiró con él el 13 de diciembre.
- «Necesitan ayuda» cuenta a todos (la lista muestra a los 40 más urgentes).
- Una defensa del proyecto programada para más adelante ya no cuenta como pendiente hasta su día (en Texas).
- Los avisos de la campana bajan a la parte exacta de Pendientes (`&ir=actividades-por-confirmar` o
  `&ir=pendientes-apelaciones`).
- En la página de una materia, el nombre de cada alumno abre el informe de esa materia, y el CSV trae solo su avance.
- En el perfil, el examen integral sale aprobado desde 75 (antes lo marcaba desde 70) y la suficiencia con sus dos
  partes (85 la objetiva y 75 la escrita).
- Se pusieron al día los textos de los permisos, del historial y de esta guía.
- **A quién acompañar (Nivel 5):** el pedido queda guardado en `academia_alumnos.acompanar_pedido_at` (antes vivía en la
  memoria del servidor); «Pendientes» lo cuenta y muestra la sección «A quién acompañar» con quienes esperan y las personas
  del Nivel 1 sin mentor (`GET /api/academia/direccion/acompanar`). Se cumple solo cuando la Administración lo elige como
  mentor de todos los que pide. El alumno ve que ya lo pidió.
- **El integral y el trabajo final en la gestión:** en «Seguimiento», las herramientas traen «Integral y trabajo final»:
  quitar la espera o reiniciar los fallos del integral, anular su intento en curso y dar una entrega más del trabajo final
  (`POST …/alumno/:id/prueba`, con motivo, historial y aviso al alumno).
- **Materias:** filtros «Con observaciones» y «Preguntas para mirar»; «N observaciones abiertas» lleva al primero, y si
  se abre en «Por aprobar» sin nada por aprobar, se ven todas.
- **Miembros:** «Ver» dice si la persona estudia en la academia, con «Su perfil en la academia».

## El resto del panel general (parte 4)

Se abrió y se probó cada pestaña del panel general con datos de prueba: Solicitudes, Cursos (con «Nuevo curso»), Maestros, Eventos (con «Nuevo evento»), Contenido, Miembros, Contacto, Publicaciones, Denuncias, Biblioteca de radio y En vivo. Todas cargan y sus botones funcionan.

Se corrigieron 15 textos que se veían sin tilde: «transmisión», «señal», «enseñar», «Código», «más», «a través», «aún» y «pública», en el control de la transmisión en vivo, en Maestros, en Miembros, en Contacto, en Publicaciones, en la biblioteca de radio y en el panel de los maestros.

### El panel general, rehecho para el teléfono

Luis revisa el panel en el teléfono. Así se veía el panel general (`/admin`) en 375×812:

- el título, la descripción y la tarjeta de la academia llenaban la primera pantalla;
- las 11 pestañas ocupaban unas 6 filas;
- en Solicitudes, los botones Aprobar y Rechazar quedaban fuera de la pantalla, a la derecha de la tabla;
- en Miembros, las acciones eran íconos sin nombre;
- siete botones borraban sin preguntar: rechazar una solicitud, eliminar un miembro, y borrar un curso, una solicitud de maestro, un evento, un mensaje o una publicación.

Ahora (piezas en `client/src/components/admin/panel-general.tsx`):

- **Se abre en «Inicio»**, rehecho el 25-dic: ver «El inicio del panel general», más abajo.
- **Las secciones van en una sola fila deslizable:** Inicio, Personas, Cursos, Comunidad, Sitio y Radio. Cada sección muestra en su píldora cuántas cosas esperan, y debajo sus partes en un selector simple: Personas tiene Solicitudes, Miembros, Actividad, Correos y Alianzas; Cursos tiene Cursos, Maestros y Fichas; Comunidad tiene Mensajes, Publicaciones, Avisos y Denuncias; Sitio tiene Eventos, Textos, Aplicación e Historial; Radio tiene La radio y En vivo (la lista está en `client/src/components/admin/partes-panel.ts`). La parte elegida queda en la dirección (`?tab=`): el botón de atrás vuelve a la parte de antes, y el aviso de la campana sigue abriendo Denuncias.
- **Miembros** (24 y 25-dic, `client/src/components/admin/miembros/`): en el teléfono, un renglón por cuenta con la foto, el nombre, el rol, por dónde va en la academia y cuándo vino, y el sobre para escribirle; al tocarlo se abre lo demás. En la computadora, una tabla. Ver «Las personas: notas, visitas, listas y Excel», más abajo.
- **Solicitudes** va en tarjetas con lo que cada persona pide ser y los botones de aprobar y rechazar a la vista.
- **Los colores del panel general** para las piezas `pa-` están en `client/src/components/admin/personas.css` (`.pa-sitio`), junto con lo que solo tienen las cuentas (clases `ps-`): su rol, sus acciones y la ventana de cada persona.
- **Todo lo que no se puede deshacer pide confirmación** en una ventana con botones grandes. Desactivar una cuenta también la pide; activarla, no.
- **Cursos:** primero van los cursos con inscripciones esperando. Al entrar, el primero de ellos se abre solo y la pantalla baja hasta sus botones de aprobar o rechazar.
- **Borrar un curso que ya tiene alumnos aprobados o certificados solo lo desactiva**, para guardar sus notas y certificados. Eso ya era así, pero el aviso decía «Curso eliminado» aunque el curso seguía en la lista. Ahora el servidor dice qué pasó y el aviso dice «Curso desactivado».
- **El «ojito» de un miembro** (`ventana-miembro.tsx`) se abre a pantalla completa en el teléfono y al lado de la lista en la computadora: quién es y cómo está su cuenta, cómo hablarle, su perfil en la academia, cuándo viene, su seguimiento, los correos listos, sus datos, lo que ha hecho en la web y, al final, su rol y su acceso. El botón atrás la cierra. Los mensajes de contacto tienen un botón «Marcar leído» con nombre.

### El inicio del panel general (25-dic)

Luis pidió «más cosas y más herramientas» en el panel: «lo veo ahora como más vacío». El inicio (`client/src/components/admin/inicio/`, clases `ig-`) tiene ahora, de arriba abajo:

1. **El saludo**, con lo que pasó en los últimos 7 días y cuántas cosas esperan.
2. **El buscador del panel:** una persona (por nombre, usuario, correo, teléfono o cargo), un curso, un evento, un mensaje de contacto o una parte del panel. La tecla «/» lleva a él; se maneja con las flechas, Enter y Escape. Las reglas están en `client/src/lib/buscar-panel.ts`.
3. **«Lo que te toca»** y **las herramientas** de un toque: crear un evento o un curso, escribir correos, poner un anuncio, salir en vivo, ver miembros, ofrendas y reportes.
   Debajo, **«Quién entró hoy»**: cuántas personas, quién está en la página ahora y cuánto tiempo ha estado cada una; lleva a Personas → Actividad.
4. **«Cómo va el ministerio»:** ocho medidas (cuentas nuevas, cuántas personas participaron, visitas, inscritos, lecciones, materias aprobadas, comunidad y oración) en 7 días, 30 días, 3 meses o 1 año, cada una con su cambio frente al periodo de antes. Al tocar una, el gráfico muestra la suya; sus números están también en una tabla.
5. **«Lo último que pasó»** en toda la web, por clases, y **«Lo que viene»** en los próximos 60 días (eventos, clases, reuniones de oración y de los grupos). De una petición de oración nunca se copia lo que dice; si es anónima, sale «Alguien».
6. **«El camino de cada persona»** (el mismo de Correos), **cuándo participan** (día y hora de Texas), **qué visitan**, **de dónde son** y **cómo está la web** (versión, base de datos, correo, avisos al teléfono y archivos).

Lo sirve `server/admin-resumen.ts` (`GET /api/admin/resumen?dias=` y `GET /api/admin/inicio`), solo para la Administración; las reglas de los periodos y de las comparaciones están en `shared/admin-resumen.ts`. El porcentaje de cambio solo se dice cuando antes hubo 20 o más; si no, la diferencia.

**Las visitas** (`shared/visitas.ts`, `server/visitas.ts`): la web cuenta cuántas personas entran cada día a cada parte, sin guardar quiénes son. La marca del día queda en el navegador de cada persona y al servidor solo llega «es la primera vez de hoy». No cuentan los robots, los paneles ni lo que mira la propia Administración. De quien tiene cuenta se guardan, aparte, los días en que entró (`visitas_miembros`) y cuánto tiempo estuvo (`visitas_ratos`), durante un año: solo lo ve la Administración y se borra con la cuenta. La página de privacidad lo dice.

### La actividad de cada persona: quién entra y cuánto tiempo está (27-dic)

Luis pidió saber «quién entró, desde qué hora y cuánto tiempo duró» y «quién está más interesado». Está en **Personas → Actividad** (`client/src/components/admin/actividad/`, clases `ra-`; `server/actividad.ts` y `shared/actividad.ts`):

- **Quién está en la página ahora**, en qué parte y desde qué hora. Se refresca cada minuto.
- **Todas las personas** de hoy, ayer, 7 días, 30 días, 3 meses o las fechas que se elijan, de más a menos tiempo (o por días, por lo más reciente o por nombre), con la hora en que entraron y salieron. Quienes administran la web no salen, porque su trabajo los pondría siempre de primeros; «+ Administración» los suma.
- **El gráfico** de personas, de tiempo y de cuánto estuvo cada una, frente a los mismos días de antes; hoy se compara con ayer hasta la misma hora. Quién entra se anota desde el 25 de diciembre de 2026 y cuánto tiempo está, desde el 27: los días de antes no se dibujan ni se dan por cero, porque no se saben.
- **Al tocar a una persona**, su ventana: el calendario de 12 semanas (más fuerte cuanto más tiempo estuvo), sus últimos 30 días, en qué partes de la web, a qué hora suele estar y **cada visita** con entrada, salida, duración y aparato.
- **En Excel**, una hoja con las personas y otra con cada visita; la descarga queda en el Historial. En Reportes, la lista «Quiénes estuvieron más tiempo».

Cómo se mide (`shared/ratos.ts`, `client/src/lib/cronometro.ts`, `client/src/components/contar-visita.tsx`, `server/visitas.ts`):

- Cuenta el tiempo con la página **a la vista y en uso**. Si nadie la toca, deja de contar a los 5 minutos; si suena algo (un video, la voz de una lección, la Biblia leída en voz alta), a las 3 horas; y con la barra de la radio, que no dice si está en pausa, a la hora. Con el teléfono bloqueado no cuenta, aunque la radio siga sonando. Tampoco lo que dura una reunión en la sala de video: desde el 1-ene-2027 se abre en su propia pestaña, porque Jitsi ya no deja usarla dentro de otra página.
- La página avisa cada minuto, al esconderse, al volver, al cerrarse y al salir de la cuenta (`lib/antes-de-salir.ts`); si se va la señal, lo que falta espera y sale con el aviso siguiente mientras la página siga abierta. Cada aviso lleva su número: si llega dos veces, cuenta una.
- Media hora sin nada empieza otra visita, y a medianoche de Texas también.
- No se guardan direcciones ni lo que la persona escribe: solo la parte de la web, las horas y la clase de aparato. De quien entra sin su cuenta no se sabe quién es, y así se dice en la pantalla.

### Las salas de video (1-ene-2027)

Las salas de oración, de los eventos y de En vivo, y la clase del aula, usan el servicio gratis de Jitsi, que dejó de responder el 28 de diciembre de 2026. Por eso quien dirige escoge al abrirlas dónde se reúnen: **La sala de la página** o **Mi propio enlace** (Zoom, Google Meet, Teams, WhatsApp, YouTube…). Con «Cambiar el enlace» lo cambia, o vuelve a la de la página, sin cerrar la sala ni volver a avisar; los demás entran siempre con el mismo botón. Si dos personas la abren a la vez vale la primera, y a la otra se le muestra esa. El servidor mira si el servicio responde (`server/salas-video.ts`) cuando lo necesita alguien que entró con su cuenta, y lo recuerda dos minutos: pregunta por una sala fija que no es de nadie, y solo lo da por caído si contesta 502, 504 o 52x, o si no contesta, y dos segundos después sigue igual; ante la duda no estorba. Si está caído, la página lo dice y deja «Mi propio enlace» ya escogido. El enlace se guarda con la sala, en `site_content` (el dato `enlace`; sin él, es la sala de la página), y se limpia en `shared/salas-video.ts`. Lo recibe quien entró con su cuenta; el de una clase, quien está en el curso. Los campos y el botón para entrar son los mismos en todas: `client/src/components/sala-de-video.tsx`.

### Las personas: notas, visitas, listas y Excel (25-dic)

- **Filtros de Miembros:** el paso en la academia, cuándo vinieron (esta semana, este mes, hace más de un mes), el rol, el país, cómo está la cuenta y «Toca hablarles». Se combinan entre sí y con la búsqueda, y siguen puestos al ir a otra parte del panel y volver. El orden: más nuevas, por nombre, quienes vinieron hace menos y quienes hace más que no vienen.
- **Elegir a varias personas** para escribirles juntas o bajarlas en Excel. En el teléfono, con «Elegir»; en la computadora las casillas están siempre. La barra de abajo dice cuántas van.
- **La lista en Excel** (`server/excel.ts`, sin programas de fuera): nombre, usuario, correo, teléfono, país, cargo, rol, cuenta, paso en la academia y cuándo vino, con los filtros ya puestos. Cada descarga queda en el historial.
- **Cuándo viene:** el último día que entró y un calendario de 12 semanas. Sale de la sesión de cada cuenta, de lo que hizo en la web y de `visitas_miembros`.
- **Seguimiento:** notas de la Administración sobre una persona (nota, llamada, mensaje, visita, reunión u oración), con un día para volver a hablarle. Ese día sale en «Lo que te toca», arriba en Miembros y en su renglón, hasta que alguien toca «Ya le hablé». Las notas de la academia salen en la misma lista solo para quien administra la academia. Tabla `miembros_notas`; se borran con la cuenta.
- **Historial** (Sitio → Historial, `server/historial.ts`): lo que la Administración hace en la web, quién y cuándo, por días. Se anota solo al terminar bien cada acción; se ve por tema, por persona o buscando un nombre. Una ruta nueva de `/api/admin` que cambie algo tiene que decir cómo se anota (`REGLAS`) o por qué no (`SIN_ANOTAR`): lo vigila `server/historial.test.ts`. Del texto de una nota, un mensaje o un correo nunca se copia lo que dice.
- **Fallos** (Sitio → Fallos, `server/fallos.ts`, 1-ene-2027): lo que se rompió en la web, en qué página y cuántas veces, sin decir a quién le pasó. Es para quien la arregla: se copia lo técnico y se marca «Ya se arregló». Cómo funciona: `docs/vigilancia-y-respaldos.md`.

## El plan por partes

1. **Lo que no funcionaba:** la tabla de arriba.
2. **El perfil completo de cada alumno:**
   - por dónde va, qué está aprendiendo y su próximo paso;
   - sus notas por materia y cada intento de examen;
   - sus fortalezas y lo que le cuesta, por lección y por tipo de pregunta;
   - su tiempo de estudio semana a semana;
   - el repaso, los versículos y las actividades de su nivel;
   - alertas, una bitácora de seguimiento y un aviso a la campana.
3. **Alertas y tendencias en el panel:**
   - quiénes necesitan ayuda y por qué;
   - las inscripciones, las lecciones y los minutos de cada semana;
   - en qué lección se detienen los alumnos de cada materia.
4. **El resto del panel general:** probar cada pestaña con datos, y rehacerlo para el teléfono.

## El cableado (13-dic)

La revisión de las conexiones entre la academia y los paneles está en `docs/academia-cableado.md`. Cuenta qué se revisó (llamadas, enlaces, avisos y dependencias), qué se arregló y cómo repetirla. La prueba `server/academia-cableado.test.ts` la deja vigilada.

## Cuentas nuevas: la academia sí, lo demás con aprobación (18-dic y 24-dic)

El 18-dic, por la campaña de publicidad, Luis pidió que nadie tuviera que esperar la aprobación para usar la academia.
Las cuentas nuevas quedaron con todo abierto, y eso dejó un hueco: quien se registraba pidiendo ser maestro recibía en
el acto el panel de maestro y los datos de los alumnos. El 24-dic Luis lo precisó: «poder inscribirse en la academia,
pero no ninguna función extra sin aprobación», sea cual sea la clasificación que haya pedido. Ahora:

- **Al registrarse, la persona entra enseguida.** Queda «en revisión» (`users.pendiente_revision`), aparece en
  **Personas → Solicitudes** y a la Administración le llega un aviso en la campana (uno mientras no lo lea, no uno por
  persona).
- **En revisión puede:** entrar, completar su perfil, inscribirse en la academia y estudiar completo (lecciones,
  prácticas, exámenes, tutor, cuaderno, carné con su foto), leer lo que cualquiera lee, avisar que va a un evento,
  escribir por Contacto, dar una ofrenda, enviar su ficha ministerial y los juegos de una persona.
- **En revisión no puede:** publicar ni comentar, mensajes privados, amigos, muro de oración, grupos, club y planes de
  lectura, recursos, clases en vivo, Jerusalén en línea, subir archivos ni ninguna función de maestro o de
  administración. Cuenta como miembro aunque haya pedido otra cosa.
- **Aprobar** le abre todo, con el rol que pidió o con otro: la tarjeta dice «Pide ser…» y tiene «Aprobar como». Le
  llegan el aviso en la campana y el correo (si lo tiene activado). Elegirle un rol en Miembros también la aprueba.
  «Aprobar a los que piden ser miembros» aprueba juntas a todas las que no piden ningún cargo.
- **Rechazar** borra la cuenta, como antes.
- **Desactivar** (en Miembros) la apaga: se le cierran las sesiones abiertas en todos sus aparatos al instante, no puede
  volver a entrar («Tu cuenta está desactivada…») y se anota cuándo (`users.desactivada_en`). Activarla otra vez la
  deja activa y aprobada.
- En Miembros cada cuenta dice **Activo**, **En revisión** o **Desactivada**.

Cómo funciona por dentro (`server/cuenta-en-revision.ts`):

- `cuentaEfectiva` cambia, en cada petición y en lo que recibe el navegador, la cuenta en revisión por la de un miembro
  con `isActive: false`. En la base, `is_active` quiere decir «puede entrar»; en `req.user` y en `useAuth()` quiere decir
  «aprobada». Por eso `if (!req.user!.isActive)` y `user?.isActive` cierran solos cualquier función nueva.
- `limiteEnRevision` cierra además todo lo que escribe algo (POST, PUT, PATCH y DELETE), salvo la lista
  `PERMITIDO_EN_REVISION`. La prueba `server/cuenta-en-revision.test.ts` lee todas las rutas del servidor y falla si a
  una cuenta en revisión se le abre alguna que no esté en su lista.
- Lo que lee el rol directo de la base pide `NOT pendiente_revision` (avisos a la administración, buscar mentor, buscar
  amigos, entrar a la ciudad en línea).
- Al arrancar, `abrirCuentasSinDesactivar` (`server/sesiones.ts`) deja entrar a toda cuenta inactiva que la
  Administración no desactivó ni su dueño borró, y `aprobarCuentasConRolDado` da por aprobada a la que ya tenía un rol
  que solo da la Administración.
- Desde el perfil no se pueden cambiar la contraseña (pide la actual, en su propia ruta) ni la verificación del correo;
  un correo nuevo vuelve a quedar sin verificar.

