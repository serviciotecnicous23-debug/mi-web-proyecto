# Los widgets de la aplicación

Cinco cuadros para la pantalla de inicio del teléfono (pedido de Luis, 1-ene-2027). Vienen en la aplicación de Android desde la
versión **1.2.0**. Al tocarlos se abre esa página en la aplicación; si la radio estaba sonando, no se corta.

| Widget | Qué enseña | Al tocarlo |
|---|---|---|
| Radio Avivando el Fuego | Qué suena (canción, portada, programa en vivo) | El botón pone o pausa la radio **sin abrir la aplicación**; lo demás abre la radio |
| Mi academia | El siguiente paso, el mismo del inicio de la web: la lección que toca, lo que lleva de la materia y su racha | Abre esa lección, la inscripción o el salón |
| Versículo del día | El mismo de la portada, en la lengua de la persona | Abre ese pasaje en la Biblia |
| Lo que viene | Lo que está en vivo y los tres próximos eventos u oraciones con fecha | Abre cada cosa |
| Accesos directos | La Biblia, la academia, la radio, la oración y los juegos | Abre cada uno |

## Cómo se agregan

- En la aplicación: **Mi perfil → Tu pantalla de inicio** (`/aplicacion#pantalla`, `client/src/components/app-movil/widgets.tsx`).
  Se toca «Agregar» y el teléfono pregunta antes de ponerlo. La sección solo sale si la aplicación instalada los trae
  (`tieneWidgets`, en `client/src/lib/en-la-app.ts`).
- A mano: mantener el dedo en un lugar vacío de la pantalla de inicio → «Widgets» → «Avivando el Fuego».

## De dónde sale lo que enseñan

1. **La web se lo deja al teléfono** (`client/src/lib/app-widgets.ts`, complemento «Widgets»): al abrir la aplicación, al estudiar y
   al cambiar de cuenta o de lengua. Van los títulos ya traducidos y los 31 versículos del mes.
2. **Con la aplicación cerrada, el teléfono pregunta él mismo** (`Traer.java`, cuando lo guardado tiene más de 25 minutos y hay
   conexión) a `GET /api/app/widgets` (`server/app-widgets.ts`), con la misma sesión. Si la página de la academia es la misma,
   conserva los títulos traducidos.
3. **Lo que suena** lo cuentan el reproductor y la página (`AvisoDeSonido.java`, en el complemento «Carro»).

Los nombres de los datos están en `shared/app-widgets.ts` y los lee `Datos.java`. **Se suman, no se cambian**: las aplicaciones ya
instaladas siguen leyendo los de siempre.

## Lo que no puede cambiar

- **El widget lo ve cualquiera que tome el teléfono**: sin notas, nombres de personas, correos, mensajes ni enlaces de reuniones.
- Al salir de la cuenta se borra lo suyo en el momento (`borrar`), haya o no señal. Si la sesión se cerró en otra parte, al
  siguiente «sin cuenta» del servidor. Un error del servidor no borra nada.
- La racha se cuenta en días de Texas, como en la academia. Si se le pasó el día, deja de salir aunque no haya conexión.
- Lo que está en vivo deja de salir a la hora de haberlo sabido: nadie debe ver «En vivo» de algo que ya terminó.
- El botón de la radio abre un servicio en primer plano. Lo primero que hace es su aviso: desde Android 15, quien no está en primer
  plano no puede sonar (`ServicioCarro.onStartCommand`).
- No piden permisos nuevos.

## Los archivos

- `app-movil/android/app/src/main/java/…/app/widgets/`: un archivo por widget, `BaseWidget` (lo común y el tamaño que cabe),
  `Pintor` (qué va en cada sitio), `Datos` (lo guardado y las cuentas de días), `Traer`, `ReceptorSonido`, `Portada` y
  `WidgetsPlugin` (lo que usa la web).
- `res/layout/widget_*.xml`, `res/drawable/w_*.xml` y `res/values*/widgets*.xml` los escriben dos guiones de la computadora del
  ministerio (`repos/herramientas-pendientes/widgets`: `recursos-widgets.py` y `textos-widgets.py`). Un texto nuevo va en las siete
  lenguas.

## Cómo se prueban

- `DatosTest`: las cuentas, sin teléfono. `server/app-widgets.test.ts`, `shared/app-widgets.test.ts` y
  `client/src/lib/app-widgets.test.ts`: el servidor y la web.
- `GaleriaTest`: los retrata con cada cosa que pueden enseñar, en los tamaños de un teléfono, claro y oscuro, en cinco lenguas, y
  falla si un texto queda cortado. Las fotos salen en «Artifacts» → `informe-android`.
- `pruebas/telefono.mjs`, parte 3: los agrega en la pantalla de inicio de un teléfono simulado, cierra la aplicación, pone y pausa
  la radio desde el widget y abre la lección:
  `gh workflow run app-movil.yml --ref <rama> -f trabajo=telefono -f 'equipos=[{"api":36,"parte":3}]'`.

## En el iPhone

Una página puesta en la pantalla de inicio no puede tener widgets: Apple solo los deja a las aplicaciones de su tienda. Lo que sí tiene
son los avisos y el número en el ícono (`client/src/lib/numero-del-icono.ts` y `client/public/sw.js`), si la persona aceptó los avisos.
Los widgets del iPhone vendrán con la aplicación del iPhone, que necesita la cuenta de desarrollador de Apple.
