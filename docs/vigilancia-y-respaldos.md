# Vigilancia, fallos, respaldos, mapa del sitio y la RV1909 (21-nov-2026)

Esto es lo que se hizo sin abrir cuentas nuevas, a partir del informe de servicios gratis del 20-nov. Lo que falta
depende de cuentas que abre Luis.

## 1. La página de salud: `GET /api/salud`

Sirve para que un vigilante de afuera, como UptimeRobot, sepa si la web anda de verdad. Además de ver que el servidor
esté vivo, prueba la base de datos con `SELECT 1`. Tiene dos respuestas:

- **200** con `{"ok":true,"base":"ok",…}` cuando todo anda;
- **503** con `"ok":false` si la base no contesta en 4 segundos.

También trae `version`, que son los primeros 7 caracteres del commit publicado. Sirve para saber si un cambio ya salió.
El código está en `server/salud.ts` y sus pruebas en `server/salud.test.ts`.

`/api/hello` sigue igual: es la que usa Render para saber si el servidor arrancó, y no debe depender de la base.

### Quién vigila (desde el 1-ene-2027)

La tarea `.github/workflows/vigilancia.yml`, cada cuarto de hora y sin cuentas nuevas, mira que contesten:

| Qué | Dirección | Lo que tiene que decir |
|---|---|---|
| La web y la base | `https://ministerioavivandoelfuego.com/api/salud` | `"ok":true` |
| La radio | `https://radio.ministerioavivandoelfuego.com/api/nowplaying/avivando_el_fuego` | `"is_online":true` |

Si una no contesta en tres intentos seguidos, abre un aviso en *Issues* y GitHub le escribe al correo de la cuenta. Cuando
vuelve, lo cierra. Para probar que el correo llega: *Actions → Vigilancia → Run workflow*. GitHub corre estas tareas cuando
tiene lugar, así que a veces pasan más de quince minutos entre una y otra. Si algún día se quiere algo más puntual, sirve
UptimeRobot (plan gratis, con una cuenta de Luis) mirando las mismas dos direcciones y palabras.

### Los fallos que nadie cuenta (desde el 1-ene-2027)

Cuando algo se rompe en la página de alguien, o el servidor no puede responder, queda anotado en **Administración → Sitio →
Fallos**: qué fue, en qué página, cuántas veces y en qué clase de equipo. Antes de arreglar algo, mirar ahí primero.

**Quien tenía la web abierta cuando se publica.** Al tocar algo que se baja aparte, su versión pide un archivo que ya no existe: la
página se recarga sola con la versión nueva (`client/src/lib/version-nueva.ts`). Mientras tanto, lo que se pidió **espera**: cada sitio
sigue con su ruedita de siempre, sin avisos de error y sin anotar nada. Si la recarga no llega en 10 segundos, o si al recargar sigue
faltando, falla de verdad: sale el aviso de ese sitio, con su botón, y ahí sí se anota.

- El cargador de Vite no sabe esperar: se lo enseña `script/espera-version.ts` al armar la web. Si una versión nueva de Vite cambia esa
  parte, el armado se detiene y lo dice (también lo prueba `client/src/lib/version-nueva.test.ts`).
- Por eso un `import()` nuevo no necesita nada especial: solo su espera y su aviso de siempre.
- Una página abierta desde **antes** del 1-ene-2027 todavía trae el código viejo: puede anotar una última vez «reading 'default'» o
  «Unable to preload CSS». Se reconoce porque los archivos de la pila no son los de ahora.

- **No se guarda a quién le pasó**: ni la cuenta, ni la conexión, ni lo que escribió. La página avisa sin la cuenta, y los
  números, los códigos y los correos se tapan (`shared/fallos.ts`). Lo dice `/privacidad`.
- **Lo avisan solos**: la página que se cae (`ErrorBoundary`), la actividad de una práctica que no se pudo mostrar
  (`BarreraPieza`), lo que falla sin que nadie lo atrape (`client/src/lib/fallos.ts`), la web que no llega a abrir (el
  arranque de `client/index.html`) y toda respuesta 500 (`vigilarRespuestas` en `server/fallos.ts`, que toma el error de lo
  que la ruta escribe con `console.error`). Una ruta nueva no tiene que hacer nada.
- **No son fallos**: la señal que se va, lo que la persona cancela, las extensiones del navegador y los 503.
- Los iguales se juntan en una línea. Si uno arreglado vuelve a pasar más de un día después, se abre otra vez. Se borran a
  los 90 días.
- Reemplaza a Sentry, que nunca se encendió: sus dos variables de `render.yaml` ya no hacen nada.

## 2. La copia diaria de la base (encendida el 31-dic-2026)

Vive aparte, en el repositorio **privado** `avivando-respaldos` de la misma cuenta de GitHub, para que ni las copias ni sus
registros queden a la vista en este, que es público. Allí están la tarea (`copiar.yml`), las órdenes (`copia.sh`) y la guía
para recuperar una copia (`LEEME.md`).

- **Cada día a las 9:17 UTC** (3:17 a. m. en Texas en invierno) copia la base con el `pg_dump` de PostgreSQL 18, la cifra, la
  recupera en una base vacía, cuenta que estén todas las tablas y filas, y la guarda.
- **Cuánto duran:** las diarias, 36 días; la de cada mes, un año. Es lo que prometen `/eliminar-cuenta` y `/privacidad` (13
  meses como mucho).
- **Se abren con un código** que solo tiene Luis. No está en ningún repositorio.
- **Si un día falla**, GitHub le escribe al correo de la cuenta.
- **Para probar un cambio** en la tarea: *Actions → Copia de la base → Run workflow* con «ensayo». Usa una base de mentira.
- **Si cambia la contraseña de la base**, cambia su dirección: hay que poner la nueva en el secreto `BASE_URL` de ese
  repositorio.
- La base de Render tiene que aceptar conexiones de afuera para que GitHub pueda copiarla.

El módulo `server/backup.ts` (`BACKUP_ENABLED`) **no debe encenderse**: corre en el servidor de Render, que trae un `pg_dump`
más viejo y no puede copiar una base PostgreSQL 18.

Render guarda además, por su cuenta, los últimos 3 días (en la base → *Recovery*): para algo de hoy o de ayer es lo más rápido.

## 3. El mapa del sitio y las respuestas 404

- **`/sitemap.xml`** (`server/sitemap.ts`). Trae las páginas públicas de siempre y la portada de la academia. Con la
  academia abierta, suma su catálogo, sus recursos, el reglamento, la declaración de fe, los 5 niveles, las 12
  especialidades y cada materia que ya se puede estudiar. Ya no pone la fecha del día como «última modificación»: Google
  deja de creerle a esa fecha si siempre es hoy.
- **Las direcciones que no son ninguna página responden 404**, con la misma página, que dice «Página no encontrada».
  Antes respondían 200, y Google las marcaba «soft 404». Se decide con la lista de rutas de `shared/titulos.ts`
  (`esRutaInexistente` en `server/seo.ts`). Por eso **una página nueva debe agregarse a `TITULOS`**, y
  `shared/titulos.test.ts` ya lo exige.
- `server/sitemap.test.ts` comprueba tres cosas:
  - que el mapa no traiga nada de lo que `robots.txt` cierra;
  - que ninguna página del mapa responda 404;
  - qué direcciones dan 404 y cuáles no.

## 4. La RV1909 dentro de la web

La Reina-Valera 1909 es de dominio público y ahora va dentro de la web, en `server/data/biblia/rv1909.json.gz` (1,3 MB).
Ya no se pide a getBible ni a la base. Así **el respaldo de las demás versiones siempre responde**: cuando Bolls no
contesta, se sirve la RV1909 con `fallbackFrom`.

- **De dónde sale:** la RV1909 de open-bibles (`spa-rv1909.usfx.xml`, marcada «Public Domain»), sin las etiquetas de
  Strong y sin el título de los salmos dentro del versículo 1, igual que la de getBible que se servía antes. Se armó
  con `script/convertir-rv1909.py`.
- **Comparada con getBible el 21-nov:** de 147 versículos de prueba, todos iguales.
- **Lo que tiene:** 66 libros, 1.189 capítulos y 31.087 versículos.
- **Las pruebas** están en `server/bible.test.ts`:
  - que cada libro tenga todos sus capítulos;
  - textos exactos con sus tildes (Juan 3:16, Génesis 1:1, Salmo 23:1);
  - que no salga a internet.

**Pendiente de Luis:** según el informe, la RVR1960 que se toma de Bolls probablemente no tiene licencia para mostrarse
completa en una web; la ABS pide permiso escrito. Hay dos caminos:

- pedir el permiso;
- cambiar a versiones libres. open-bibles trae también la *Biblia en Español Sencillo* (CC BY 4.0) y la *Versión Biblia
  Libre* (CC BY-SA 4.0).


## 5. Las erratas de la RV1960 (26-dic-2026)

El texto de la RV1960 que manda Bolls trae algunas erratas: letras cambiadas («djio»), palabras pegadas («mandóa la
gente»), el principio cortado de cinco versículos (Jueces 5:7-11), signos que faltan y un versículo que llega como
«undefined» (Hechos 7:43). Están corregidas en `server/biblia-erratas.ts`:

- **Se corrigen al servir el capítulo**; en `biblia_capitulos` queda como llegó. Para arreglar otra basta agregarla a la
  lista: el versículo, lo que llega y cómo va.
- Solo cambia la palabra entera y en su versículo. Si el proveedor la corrige algún día, no se toca nada.
- Un versículo sin texto sale de la RV1909 y lo dice al final: «(Reina-Valera 1909)».
- Dos reglas van en toda la Biblia: los signos (un espacio antes del punto, dos frases pegadas) y las tildes que ya no se
  usan («vió», «fué», «prohibe», «destruído»), que llegaban en unos versículos sí y en otros no.
- **Se revisaron los 1.189 capítulos.** Hay 139 correcciones en 135 versículos (64 son de 2 Crónicas, que se leyó
  entero), y las dos reglas tocan otros 85.
- **Cómo se buscaron:** se compararon con la RV1909 y con las citas de la academia: las palabras raras, las que no
  concuerdan con la de al lado, las que cambian solo en la tilde, los versículos más cortos o más largos de lo debido y
  los signos pegados, sueltos o sin pareja. Cada hallazgo se leyó antes de corregirlo.
- **No se tocan** las mayúsculas sin tilde («Angel»), los nombres propios ni la puntuación antigua: no son erratas.
- De las lecciones, 7 mostraban un versículo con errata; en 3 la voz también la decía, y se grabaron otra vez.
- La prueba es `server/biblia-erratas.test.ts`.
