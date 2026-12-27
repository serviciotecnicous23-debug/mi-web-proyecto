# El rediseño de la academia por fuera (desde el 13-dic-2026)

Pedido de Luis: revisar toda la academia del alumno (botones, conexiones, animaciones, diseño, logos y estructura,
«hasta la más mínima línea»), simplificar lo que complica y que el salón muestre claro las materias, cómo volver
atrás y las notas. «A veces hasta para mí es un poquito complicado.»

## Lo que se encontró (recorrido como alumna en 375×812, 13-dic)

1. **Dos inicios que se repiten.** `/academia` (la portada, que para el alumno empieza con publicidad y sigue con
   «Mi escritorio») y `/academia/salon` muestran lo mismo: «Lo que sigue», logros, nivel, lo de hoy.
2. **El salón es largo**: unas 8 pantallas. Logros, lo que sigue, para hoy, el temporizador (una pantalla entera),
   el cuaderno, las materias en curso (recién en la tercera pantalla y **sin la nota**) y 12 herramientas en fila
   de a una.
3. **Las notas cuestan**: solo están en el expediente, en una tabla que no cabe en el teléfono (los nombres se
   parten palabra por palabra), y al final de la página de la materia («Cómo sale tu nota»).
4. **Páginas muy largas**: la materia unas 6 pantallas (la nota al final), el catálogo unas 27, los recursos unas 130.
5. **Botones y enlaces**: ninguno roto (36 pantallas y 175 enlaces revisados solos). El escrito y el mini examen
   no avisan nada si se entra a mano a una materia que no los tiene.
6. **El estilo varía**: títulos enormes en mayúsculas en unas páginas y normales en otras; esquinas decorativas en
   todas las tarjetas; el salón muestra las iniciales aunque el alumno tiene su personaje 3D.
7. **El laboratorio** quedó colgado: se retiró (#324).

## Lo que se decidió

- **Una sola casa para el alumno: el salón.** «Academia» lleva al salón si está inscrito; la portada queda para
  quien todavía no estudia, con un enlace a ella desde el salón.
- **El salón nuevo**, de arriba abajo:
  1. el saludo, compacto, con la foto del personaje, el nivel y la racha;
  2. «Sigue donde ibas»: un solo botón grande;
  3. «Mis materias»: cada una con su avance, su nota (o la que lleva) y lo que le falta, y «Ver mis notas»;
  4. «Para hoy»: una lista corta;
  5. «Mi camino»: los cinco niveles con su avance;
  6. las herramientas en cuadrícula de tres, con su ícono;
  7. la sesión de estudio plegada (se abre al tocarla);
  8. los certificados, si tiene.
- **Mis notas**: tarjetas en el teléfono (la tabla, en pantallas grandes), con un resumen arriba.
- **La materia**: encabezado compacto con el avance y la nota; lo que falta para el examen, arriba.
- **Estilo común**: el mismo encabezado en cada página (Volver y un título sin mayúsculas sostenidas), menos
  adornos, animaciones suaves de entrada (ninguna si el teléfono pide menos movimiento) y barras que se llenan al
  aparecer.

## Por fases

1. El salón nuevo, las notas en el teléfono y la materia más clara.
2. El estilo común en todas las páginas, el catálogo y los recursos más cortos, y el emblema de la academia.
3. Un repaso de todos los textos y botones, con sus traducciones.

## Lo hecho

- **Fase 1 (#325):** el salón como casa del alumno («Sigue donde ibas», «Para hoy», «Mis materias» con las partes de la nota, «Mi camino», herramientas en cuadrícula); «Tu nota» arriba en cada materia (`shared/academia-notas.ts`); «Mis notas» con resumen y tarjetas en el teléfono; «Volver» de las páginas del alumno al salón.
- **Fase 2, primera parte (13-dic):**
  - Los títulos de las páginas de la academia con mayúscula solo al principio (clase `titulo-academia` en `styles.css`); la portada conserva su título de marca.
  - Tarjetas sin las esquinas decorativas dentro de la academia: `useTituloAcademia` marca `<html data-zona="academia">` y el estilo las quita solo ahí.
  - El catálogo con cada nivel y especialidad plegable (abierto el que el alumno estudia): de ~22 000 px a ~4 700 px en el teléfono.
  - Los recursos plegados por materia (se abren al buscar, al elegir una materia o si quedan pocas): de ~106 000 px a ~12 800 px.
  - La materia con el encabezado más compacto: «Tu nota» queda en la primera pantalla.
  - En la lección, el botón del cuaderno es un círculo en el teléfono (antes una píldora que tapaba el texto).
  - El emblema de la academia (`components/academia/emblema.tsx`): una llama que sale de un libro abierto, sin nada que parezca una cruz; en la portada y, de marca de agua, en el encabezado del salón.
- **Fase 3, los botones (13-dic):**
  - Revisión automática de los 167 enlaces fijos de la academia contra las 41 rutas de `App.tsx`: todos llevan a una página que existe (no hay ruta comodín).
  - Revisión en el teléfono de 16 páginas: ningún botón sin nombre. Los enlaces de texto de 20 px («Mis notas», «Catálogo», «Abrir», «Leer el capítulo», «Ver las materias del nivel», «Ocultarme del cuadro», el siguiente paso de cada materia) ahora tienen 44 px para el dedo sin mover nada (relleno y margen negativo).
  - Los botones grandes que iban dentro de un enlace («Sigue donde ibas», «Practicar ahora» de la lección, el examen integral del nivel) ahora son un solo enlace con forma de botón; probados con un toque de verdad.
  - «Ir al examen final» decía otra cosa de lo que hacía (lleva a la materia, donde «Tu nota» muestra lo que falta antes del examen): ahora dice «Prepararme para el examen final».
  - Queda para después: el mismo arreglo de «botón dentro de un enlace» en el resto de la academia (unos 100 lugares que funcionan bien; se cambian de a poco).
- **El reloj de estudio cuenta solo (13-dic, pedido de Luis: «los alumnos no lo hacen y yo soy uno de ellos»):**
  - Las lecciones ya medían su tiempo de lectura (página a la vista y algún uso en los últimos 2 minutos); ahora el servidor lo suma también al día del alumno (`academia_estudio.segundos`, columna nueva).
  - Las prácticas, los exámenes (final, integral, suficiencia, mini pruebas y la diagnóstica), el repaso del día, los versículos, el cuaderno y los escritos mandan su tiempo con `useEstudioAuto` (`components/academia/estudio-auto.ts`) a `POST /api/academia/estudio/auto`.
  - El servidor nunca suma más que el tiempo que pasó de verdad (`segundosAceptados`, con prueba): dos pestañas no cuentan doble.
  - En el salón la tarjeta se llama «Tu tiempo de estudio» (hoy y la semana). El panel (perfil del alumno, tendencias) ve los mismos minutos.
- **La cartelera y los mensajes (13-dic, pedido de Luis: «una cartelera… y que a cada estudiante yo le pueda dejar un mensaje»):** todo en `docs/academia-mensajes.md`.
  - En el salón: un sobre en el encabezado con los mensajes sin leer y, debajo, la cartelera (un anuncio en el teléfono, dos en la computadora) con el aviso de los mensajes nuevos.
  - La página «Mensajes y anuncios» (`/academia/mensajes`) con los mensajes de cada alumno y la cartelera completa.
  - En el panel, la sección «Mensajes»: escribir a uno, a varios o a los que no estudian hace días, con mensajes típicos que llevan su nombre y su materia, ahora o programados; lo enviado con quién lo leyó; y la cartelera con fechas.
- **La academia viva (13-dic, pedido de Luis: «la animación la siento muy básica… los logotipos, las cositas… algo más actual… bastante profesional»):** el mismo orden, más vida. Todo con Motion (la herramienta de animación que ya usa el proyecto) y CSS que solo mueve `transform` y `opacity`; con «reducir movimiento», quieto. Las clases `av-*` de `styles.css` y las piezas de `components/academia/vivo.tsx`:
  - El emblema vivo (`<EmblemaAcademia animado />`): la llama ondea desde su base, su corazón late, un brillo respira detrás y suben chispas. Está en el encabezado del salón, en el de cada materia, en la portada y en la pantalla de carga (antes era un círculo que giraba).
  - El encabezado del salón: dos luces que se mueven despacio, brasas que suben (`Brasas`), un anillo de fuego que gira alrededor de la foto (`AnilloFuego`), cifras de cristal con números que cuentan al aparecer (`Contador`) y la llama de la racha que titila.
  - Los íconos en fichas con degradado de fuego y brillo arriba (`FichaIcono`): en los títulos (llenas), en «Para hoy», en las herramientas, en el tiempo de estudio y en el cuaderno; al tocarlas se levantan y el ícono gira un poco.
  - Los botones principales de la academia: un destello pasa al tocarlos; en «Sigue donde ibas», cada 6 segundos. Las barras de avance brillan y un reflejo corre por lo hecho. Los bloques del salón entran con resorte.

## Las materias primero (22-dic-2026)

Luis pidió que quien entra sepa «de una vez» dónde inscribirse, qué va a aprender y cómo seguir, sin saltar entre
botones. Quien ya estudia debe ver un resumen claro de lo que lleva. Esto reemplaza el orden anterior del salón y de la
portada; «Para hoy» salió del salón.

**Reglas**

- Un solo botón dorado (`.campus-cta`): siempre es el siguiente paso. Los demás botones de inscribirse son morados
  (`.campus-inscribir`).
- En un teléfono de 375×812, el botón dorado cabe en la primera pantalla.
- Inscribirse es un solo toque (`inscribir-materia.ts`): abre la primera lección, o cambia el botón a «Empezar» si se
  inscribió desde la lista.
- Quien no tiene cuenta hace todo seguido, sin perder la materia que eligió: «Inscribirme» → crear la cuenta → su ficha
  en 3 pasos → la primera lección. Los enlaces los arman `registroUrl` (lib/login-redirect.ts) y `enlaceInscripcion`
  (ui.tsx); quien ya tiene cuenta ve siempre «Ya tengo cuenta: entrar».
- Los detalles se abren ahí mismo («Ver qué trae»), sin cambiar de página.
- Los personajes solo guían: una frase corta con lo que toca (`GuiaDice`) y el recorrido (`GuiaCampus`), que a quien
  acaba de llegar se le abre solo una vez. La invitación a crear el personaje de estudio espera a que termine su primera
  lección: nunca tapa lo que tiene que hacer.
- En «Practicar» también va primero lo que toca: la práctica o la lección de la materia en que va. Después el tutor, las
  prácticas de cada materia y, al final, cómo funcionan y «Mis logros».

**Salón, de arriba abajo**

1. Quién soy y mis mensajes. Los números (racha, lecciones, tiempo) aparecen al terminar la primera lección.
2. El menú (`MenuAcademia`), igual en el salón, las materias, las prácticas, las notas y el cuaderno.
3. La cartelera, en un renglón.
4. La materia que toca (`MateriaPrincipal`), con su botón:
   - sin materias empezadas: la que sigue en el plan, lo que se aprende, sus lecciones y sus recursos;
   - con una empezada: lo que toca, las lecciones hechas, lo que está aprendiendo y su nota por partes;
   - con el nivel aprobado: cómo cerrarlo;
   - con los cinco niveles completos: elegir una especialidad.
5. «Mis materias» (`MisMaterias`): el buscador, el nivel en que va y cada materia con su resumen y su botón. Las
   aprobadas quedan plegadas con su nota.
6. «Mi camino», el tutor, los logros, las herramientas, el tiempo de estudio, el cuaderno y los certificados.

**Portada, de arriba abajo**

1. Qué es la academia y el botón de inscribirse (o «Entrar a mi salón»).
2. Los números de la academia.
3. «Empieza en 3 pasos», con el paso en que va.
4. El buscador y el plan de estudios: cada materia con «Ver qué trae» y su botón. Quien no tiene cuenta o ficha pasa por
   ahí y vuelve a la materia que eligió.
5. Las especialidades y cómo se estudia.

El orden lo vigila `server/academia-orden-paginas.test.ts`.

## Solo lo que cuenta (24-dic-2026)

Pedido de Luis: «que lo esencial sea las lecciones, las prácticas, los exámenes, las evaluaciones y reparar los errores…
retira todos esos pequeños sistemas que no están encargados de otorgar». El sistema es completo, y lo suelto confundía:
la gente no sabía si estaba participando o no.

| Se retiró | Qué queda en su lugar |
| --- | --- |
| La práctica del día y el estado «Firme» | La práctica de cada lección y la práctica final, que cuentan en la nota |
| «Repaso del día» | El tutor, que vuelve sobre lo que falló |
| «Mis versículos», la página aparte | El versículo de cada materia, dentro de la materia: sí cuenta en la nota |
| Los juegos «Carrera de la luz» y «Racha» | Las 19 formas de jugar que ya traen las prácticas |
| «Metas de hoy» | «Tu próxima práctica», con un solo botón |
| El reloj de enfoque del salón | El tiempo de estudio, que se cuenta solo |

- Nadie pierde nada: las tablas, las filas y los puntos de fuego ganados quedan como estaban, y las direcciones viejas
  llevan a «Practicar».
- Cinco logros que dependían de lo retirado ahora se ganan con lo que cuenta: dominar lecciones, sacar 80 o más en la
  práctica final, terminar dos lecciones con su práctica el mismo día, tener al día las prácticas y corregir 10 errores
  con el tutor. Quien ya los tenía los conserva.

## La bienvenida: de la web a la primera lección (24-dic-2026)

Pedido de Luis: que quien entra con el enlace de inicio pueda ingresar o crear su usuario fácil, con lo básico a la
vista; que vea «Regístrate para participar en la academia», y que lo próximo que vea al registrarse sea su inscripción.

**El camino, en cuatro pasos a la vista** (`<Recorrido>`, `components/academia/recorrido.tsx`): Tu cuenta → Tus datos →
Confirmar → Tu materia.

- **Inicio de la web, para una visita** (`components/home/PortadaVisita.tsx`): en la primera pantalla del teléfono, la
  marca en una línea, la tarjeta de la academia con el botón dorado a `/registro` y «Ya tengo cuenta: entrar». Después lo
  esencial de la web en una sola lista, la agenda, la radio y quiénes somos. Con la academia cerrada, la tarjeta invita a
  crear la cuenta. Las áreas del ministerio están en `/bienvenida`.
- **Registro** (`pages/auth.tsx`): nombre, correo, teléfono, país (propuesto por la zona horaria, `lib/pais-probable.ts`),
  usuario (propuesto con el nombre, `lib/usuario-sugerido.ts`) y contraseña. Si el usuario propuesto ya existe, casi
  siempre es la misma persona, que no recordaba su cuenta: la página pregunta «¿Ya tenías una cuenta?» y la lleva a entrar
  con ella, o crea la nueva con el usuario libre que da el servidor (26-dic: una hermana terminó con tres cuentas). Solo
  pregunta si ese usuario ya existe: con el mismo correo y el nombre escrito de otra forma, todavía se crea otra. Si el
  usuario lo escribió la persona, se le ofrece uno libre y «Es mío: entrar». Si va a entrar y esa cuenta no era la suya, al
  volver encuentra lo que había escrito. Si se cortó la conexión justo al crearla, al intentarlo otra vez entra en ella. El
  tipo de cuenta es una línea al final: por defecto, «Miembro».
- **Entrar** sirve con el usuario o con el correo, y con cualquiera de las cuentas de ese correo: decide la contraseña.
  Quien viene de esa pregunta trae su usuario ya puesto, y lo conserva si pide otra contraseña: con varias cuentas en un
  correo, se cambia la de ese usuario (hasta tres enlaces por hora).
- **Después de registrarse** (`trasRegistrarse`, `lib/login-redirect.ts`): a la inscripción, salvo que viniera de otra
  parte de la web (una clase, los juegos, la Biblia), donde sigue.
- **Inscripción** (`pages/academia-inscripcion.tsx`): solo lo obligatorio a la vista, y el resto en «Agregar más datos»;
  el compromiso y la confirmación van en una sola página; al final sale la primera materia con «Inscribirme y empezar».
- **Hoy**, el inicio de la web con cuenta (`components/home/MemberToday.tsx`): la primera tarjeta es siempre el siguiente
  paso en la academia (`GET /api/academia/inicio`, `shared/academia-inicio.ts`): inscribirse, elegir la materia o seguir
  la lección en la que quedó.
- Los textos no suponen si es hombre o mujer: «Te damos la bienvenida», «Ya eres parte de la academia».
