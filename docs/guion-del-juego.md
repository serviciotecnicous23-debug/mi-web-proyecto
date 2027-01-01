# El aprendiz del templo · Jerusalén en línea — el guión del juego

Noviembre de 2026. Este documento cuenta el juego completo, de principio a fin: qué vive un jugador el primer
día, la primera semana, la temporada y el año; cómo funciona el calendario que lo hace avanzar solo, y cómo se
agregan eventos nuevos en las actualizaciones.

## 1. La idea en una frase

Un joven de Jerusalén aprende a servir en el templo, construye su casa en un barrio con otros jugadores y vive
el año de Israel al ritmo del calendario real: las fiestas, las estaciones, la lluvia y la cosecha llegan solas,
el mismo día para todos.

## 2. Los dos modos

| Modo | Para quién | Qué es |
|---|---|---|
| **El aprendiz del templo** (historia) | Cualquiera, sin cuenta | El camino del aprendiz por jornadas: deberes del templo, logros, la comunidad y las generaciones. Se guarda en el teléfono. |
| **Jerusalén en línea** | Cuentas aprobadas del ministerio | La ciudad compartida: casa, barrio, mercado, concurso, encargos, temporadas y el año de Jerusalén. Todo lo cuenta el servidor. |

## 3. De principio a fin: lo que vive un jugador

### El primer día
1. **La portada**: el templo animado y la invitación a entrar.
2. **El personaje**: elige su nombre (o el de un sacerdote de la Biblia, con su cita) y su camino: el
   sacerdocio, la profecía o la realeza.
3. **Los primeros pasos**: lo que enseña el instructor; cada camino tiene los suyos (+50 de mérito).
4. **El templo**: los deberes (ofrendas, leña, aceite, panes, incienso…) dan mérito de temporada y gozo.
5. **La ciudad**: entra a Jerusalén y recibe su **tienda** en un barrio. La gente de la calle le habla, los
   siervos le cuentan chismes y le dejan un recado.
6. **Para hoy**: la lista de lo que conviene hacer hoy: la racha, lo que se celebra, la estación, los encargos.
7. **Su mentor**: quien acaba de llegar elige un mentor (un vecino o un amigo con experiencia) para sus primeros
   días (ver «Los primeros días con un mentor»).

### Los primeros días con un mentor
`shared/mentores.ts`, `server/mentores.ts`, `MentoresUI.tsx` (en *Misiones → Mentores* y en su propia ventana):
- **Quién elige mentor**: una cuenta aprobada en sus primeros 14 días en Jerusalén que todavía no cumplió más de 3 de
  los pasos de siempre (si ya conoce la ciudad, mejor que sea mentor). Lo elige entre los vecinos de su barrio y sus
  amigos; el juego pone primero al sugerido (en línea, vecino y amigo, del mismo camino, el que ya guió a más).
- **Quién puede ser mentor**: quien terminó sus primeros pasos, aprobó un estudio, jugó 3 días y no está haciendo sus
  propios pasos. Acompaña a 3 aprendices a la vez y puede apagar «Recibir aprendices nuevos».
- **Los seis pasos** (los decide el servidor con lo que ya guardan otras tablas): 🔥 el primer servicio, 📜 los primeros
  pasos de su camino, 🤝 encontrarse con su mentor en la ciudad, 📚 el primer estudio, 🧱 la primera obra de su casa y
  📅 tres días en Jerusalén.
- **Encontrarse**: los dos en la ciudad, a 6 m o menos (el servidor mira dónde están de verdad), una vez por día. El
  mentor le enseña un dicho de los ancianos que le falte (y el aprendiz, si sabe uno que al mentor le falte, se lo
  enseña a él).
- **El premio**: cada paso da 15 de gozo al aprendiz y 10 al mentor (los que ya había cumplido antes de elegir mentor
  quedan marcados, sin gozo). Con los seis, 50 y 80 más, el **manto de Elías** para los dos (el que Elías echó sobre
  Eliseo cuando lo llamó, 1 Reyes 19:19) y el título «Idóneo para enseñar» para el mentor (2 Timoteo 2:2). Un mentor
  gana gozo hasta por 10 aprendices.
- **Juntos en la ciudad**: el nombre del mentor y de los aprendices lleva su marca (🎓 / 🌱) y se ve desde más lejos;
  se puede ir adonde está el otro, invitar a que venga y encontrarse. Un aprendiz puede cambiar de mentor dos veces; un bloqueo
  deshace el lazo.

### Cada día (el bucle diario)
| Momento | Qué hace | Qué gana |
|---|---|---|
| Al entrar | Mira «Para hoy» y la fecha del marcador (abre el calendario) | Sabe qué trae el día |
| Al volver después de días | Recibe su regalo de regreso y ve qué hizo su barrio mientras no estaba | Gozo, semillas de la estación y, tras una semana, el mejor vestido |
| En el templo | Cumple sus deberes | Mérito, gozo y su **racha de servicio** |
| Encargos del día | 3 encargos distintos según su camino (y **uno más los días de fiesta**, con el doble de gozo) | Mérito, gozo y puntos para la copa del barrio |
| El huerto | Sale por la puerta del fondo de su casa: ara, siembra trigo (40 min), cebada (25 min) u olivos (60 min), saca agua del pozo y riega, arranca las malas hierbas, espanta las aves, abona y siega; lleva las gavillas al granero y cumple las 3 tareas del huerto del día | Harina y aceite para el alfolí (más con cada estrella de cuidado) y gozo |
| El horno | Prepara tortas y aceite puro con lo del alfolí | Ofrendas mejores para el templo |
| El mercado | Vende lo que le sobra al mercader (que busca más lo que escasea en la estación) | Gozo para muebles, ropa y adornos |
| Las obras de su casa | Empieza una obra con su gozo y la harina del huerto (cisterna, horno, granero, pórtico…); los obreros trabajan aunque no esté | Una casa que se ve en la ciudad, sus estrellas y la foto para compartir |
| La calle de los siervos | Cumple el recado del día | Gozo y la historia de la semana |
| La puerta de la ciudad | Se sienta con los ancianos a escuchar el dicho del día (Proverbios) | Gozo y un dicho más en el álbum |
| El barrio | Bendice casas, ayuda a vecinos, va a reuniones, acompaña a los nuevos | Gozo, encargos y la ofrenda del barrio |
| Las clases en el aula | La sección de un estudio, su examen final o la cátedra del maestro de su camino (8 lecciones por día) | Mérito, gozo, estudios aprobados para siempre y el grado de la cátedra |
| «¿Quién es sabio?» | 15 gradas de preguntas en el estudio de TV, con comodines, duelos y la noche de los sabios en grupo | Gozo, trajes de sabio y las tablas por partida |
| El patio de los juegos | Juega en grupo (de 2 a 12) con tus amistades y la gente de tu barrio: esgrima bíblica, las doce tribus, «¿Quién soy?», la carrera de Ahimaas y el muro (capítulo 9) | Gozo (hasta 60 por día), la copa del barrio, prendas y logros |
| De noche | Antorchas, ventanas encendidas y la hora de las trompetas de la luna nueva | ×1,5 de mérito de 7 a 9 |

### «¿Quién es sabio?»: el concurso, la duda y la noche de los sabios
La casa de la sabiduría (frente a la cámara de los sacerdotes) abre el concurso: 15 gradas, de fácil a experto, con su
reloj, cuatro comodines, llamadas a un amigo de verdad, público que mira y aplaude, y duelos de dos (o de práctica,
contra la computadora: sección 9b).
- **La última palabra**: al confirmar, las luces bajan, cae un foco sobre el atril y suena un redoble; la respuesta
  elegida queda en ámbar. El suspenso crece con la grada (`suspensoMs`: 1,5 s en la primera, 4 s en la última). Al
  revelar: verde con destellos dorados, o rojo con apagón.
- **La duda con Etán** (`tocaDuda`, `fraseDeDuda` en `shared/sabio.ts`): al elegir, a veces la cámara corta a los dos
  frente a frente y luego a Etán de cerca, con un latido de fondo: «¿Es tu respuesta final?». Sale cada 2 o 3 preguntas
  (al azar), siempre en las gradas 5 y 10 y desde la 11, y cuando quien juega ya usó más del 60 % del reloj. El
  servidor lo decide al mostrar la pregunta, así que **nunca depende de la respuesta**. Mientras Etán habla el reloj se
  detiene: el servidor devuelve esos 5 segundos (`POST /sabio/duda`, una vez por pregunta). Las frases están en
  `FRASES_DUDA`; para agregar una, basta una fila nueva (con `cuando: "segura"` o `"alta"` si es de esas gradas).
- **Las tablas por partida** (`GET /sabio/tablas?de=hoy|semana|siempre|mias`): cada partida terminada, no solo la mejor
  de cada persona: el puesto, el nombre, la grada en que quedó, los puntos, el tiempo, los comodines y cómo terminó. Más
  puntos primero y, si empatan, menos tiempo. Tu fila resaltada y tu puesto aunque estés más abajo de los diez primeros.
  El premio de la semana sigue siendo por persona (su mejor partida).
- **La noche de los sabios** (`shared/sabio-noche.ts`, `server/sabio-noche.ts`, `SabioNoche.tsx`): una sala de 3 a 12
  personas con un código de seis letras y la invitación por la red de la ciudad (solo cuentas aprobadas y sin
  bloqueos). Quien abre la sala la empieza. Son 12 preguntas, de la grada 1 a la 12, de 20 s, y todos responden a la
  vez: 100 puntos más la rapidez. Después de cada pregunta, la tabla en vivo con los puestos que suben y bajan; al final,
  el podio de los tres primeros en el estudio. Gozo 20/15/12 y 6 para los demás (dentro del tope de 150 del concurso,
  si respondiste al menos la mitad), puntos para la copa del barrio y 6 noches por día. Quien no juega puede mirarla
  desde «En vivo».

### La semana
- **Los capítulos de la temporada**: cada semana avanza la historia de la temporada, con una meta de toda la
  ciudad. Cada capítulo trae sus recados, sus chismes, lo que se ve en la ciudad y su premio; al final, la fiesta
  en la plaza con la gran alabanza en vivo.
  - Temporada 1, **la amenaza de Senaquerib** (2 Reyes 18–19): reparar el muro y alzar las torres, cavar el
    conducto al estanque de Siloé, las palabras del Rabsaces y la oración del rey, y la liberación.
  - Temporada 2, **la gran Pascua de Ezequías** (2 Crónicas 29–31), del 7 de diciembre al 3 de enero: las puertas
    abiertas (la ciudad limpia el templo y los levitas llevan lo inmundo al Cedrón), el cántico de Jehová (los
    cantores y las trompetas en la escalinata), las cartas del rey (el correo pregona en la puerta y llegan
    peregrinos al monte; también se invita a un amigo) y la gran Pascua (se quitan los altares de Acaz). La fiesta:
    «el gran regocijo», del 1 al 3 de enero.
  - Temporada 3, **los quince años de Ezequías** (2 Crónicas 31–32; 2 Reyes 20; Isaías 38–40), del 4 al 31 de enero:
    los montones de las ofrendas (crecen junto a la cámara de los sacerdotes, y los levitas llegan con gavillas), el
    rey enfermo (los vecinos oran de rodillas delante del palacio, cada uno con su candil, e Isaías sale y vuelve a
    entrar; adentro, el trono está vacío), la sombra que volvió atrás (el reloj de Acaz enciende sus diez gradas,
    junto al palacio) y los enviados de Babilonia (entran con sus cofres, la anunciadora de Sion consuela y la plaza
    se llena de luces). La fiesta: «la fiesta del consuelo», del 29 al 31 de enero. El reloj está siempre en la
    ciudad (`RELOJ_ACAZ`, `ciudad/plano.ts`): lo hizo Acaz, antes de todas las historias.
  - La meta nunca es la causa del milagro: la sombra vuelve sola y al rey lo sana Dios. Lo que hace la ciudad es
    orar, dar gracias y consolar, y si no llega a la meta no se dice que Dios no oyó.
  - En los capítulos en que se ora («rabsaces» y «enfermo») no sale la lista de los que más ayudan: orar no es una
    competencia (`DE_ORACION`, `CapitulosUI.tsx`).
- **La ofrenda del barrio**: una meta de deberes entre todos los vecinos; la copa de los barrios premia a los
  tres primeros.
- **El día de reposo** (cada sábado): no rompe la racha, el servicio vale ×1,1 y su encargo es ir a una
  reunión.

### La temporada (28 días)
- El mérito de la temporada ordena a los sacerdotes: **sacerdote → sacerdote de turno (150 de mérito) → jefe
  de un turno (12) → principal sacerdote (3) → sumo sacerdote (1)**; cada escalón pide su examen de rango (ver «Los
  exámenes de rango») y los más altos, además, sus estudios y el repaso de cada temporada.
- La casa crece con la honra: **tienda → casa de adobe → casa de piedra con patio → casa con aposento alto**, y se
  edifica con el gozo: las obras de la casa (capítulo 7) y sus estrellas.
- Al cerrar, empieza otra temporada. Las historias van en `PROGRAMA` (`shared/capitulos.ts`): una nueva se
  agrega con la temporada en que empieza (siempre una que todavía no empezó); después de la última, se turnan
  todas en orden (la temporada 4 vuelve a contar la de Senaquerib, la 5 la Pascua, la 6 los quince años…).
- Lo que la ciudad levantó en una historia se queda cuando se cuenta otra: las torres y el conducto de Siloé
  siguen en pie en las temporadas 2 y 3 (solo si se terminaron). Cuando la historia vuelve a contarse, se levanta de
  nuevo.
- En el álbum, cada historia es una colección con su título: sus cinco prendas (una por capítulo cumplido y la de
  la fiesta) dan «Atalaya de Sion» (Senaquerib), «De un solo corazón» (la Pascua) o «Alas como las águilas» (los
  quince años).

### Las clases en el aula
Cada edificio tiene su aula, una sala en 3D con su maestro al frente, su atril, un gran rollo colgado en el muro y
bancos con compañeros que tienen nombre (las familias del pueblo y los aprendices). Por las ventanas entra la luz y
alumbran las lámparas de aceite. Está en `client/src/games/templo/aula/` (la escena en `escena.ts`, el guion de cada
clase en `clases.ts` y su director en `director.ts`), la pantalla en `AulaUI.tsx` y los datos en `shared/aula.ts`.

| Aula | Edificio | Maestro | Compañeros |
|---|---|---|---|
| El aula de Isaías | La escuela de los profetas (adobe) | Isaías; Miqueas de Moreset da los oficios del profeta | Miriam, Jabes, Ana, Simeón, Josías, Débora, Asaf y Obed |
| La cátedra de Eleazar | La cámara de los sacerdotes (piedra) | Eleazar | Itamar, Elcana, Hanán, Finees, Ezer, Ahimaas, Abner y Matán |
| La sala de los escribas | El palacio del rey (cedro, con pupitres) | Eliaquim | Joa, Rebeca, Gedeón, Raquel, Booz, Tamar, Jonatán e Isaí |

- **Se entra** por la estación de los estudios («Estudios y exámenes») o la de la cátedra de cada edificio, o desde la
  ventana de los estudios con «A clase». Un estudio se da en el aula de su camino (los «para todos», en la del camino
  de quien estudia).
- **La clase de una sección**: el maestro la enseña en 3 a 5 burbujas (la lectura, sus versículos y la idea clave) y
  la escribe en el gran rollo; después pregunta la práctica una por una, revuelta, con el reloj (45 s). Si se acierta,
  felicita y la clase aplaude; si no, tacha la opción y explica con el versículo, y se vuelve a elegir. Al final, la
  nota con su medalla (oro: todas a la primera).
- **El examen final**: el servidor da las 6 preguntas sin la respuesta; se contestan una por una (60 s cada una), se
  entregan juntas y después el maestro las revisa una por una. La última, con el suspenso de «¿Quién es sabio?»: la
  luz baja, la cámara se acerca, el redoble y el latido. La nota con su medalla (oro 6 de 6, plata aprobado, bronce si
  faltó una).
- **La cátedra**: la enseñanza corta, la pregunta (45 s) y la corrección del servidor con su cita, lección tras
  lección hasta las 8 del día; la última del día, con suspenso. Al final, lo aprendido y el grado.
- Los compañeros levantan la mano, asienten, cuchichean, aplauden, contienen el aliento y se ponen de pie al aprobar;
  dicen frases cortas y fijas. Los sonidos (la campanilla, la pluma, el murmullo, las palmas, el redoble) están en
  `aula/aula-sonido.ts` y se pueden apagar.
- Las reglas del servidor no cambian: nada llega antes de tiempo. En el examen de los estudios, cada pregunta tiene su
  propio orden de opciones (`server/orden-examen.ts`): antes la buena caía en la misma letra en todo el examen.

### Los exámenes de rango
Cada camino tiene cinco escalones y, para cada escalón del 2 al 5, un examen propio sobre lo que debe saber ese rango
(`shared/examenes-rango.ts`; las 423 preguntas, con su cita RVR1960 literal, están SOLO en el servidor:
`server/examenes-rango-banco.ts`, generado y comprobado desde los bancos de la sesión del aula). Se da en el aula del
camino, con el maestro (`aula/clases.ts`, `claseRango`, y la sección del menú en `RangoUI.tsx`).

| Escalón | Partes | Preguntas por parte | Se aprueba con | Premio (una vez) |
|---|---|---|---|---|
| 2 (de turno, vidente, escriba del rey) | 3 | 6 | 5 | 40 de mérito y 30 de gozo |
| 3 (jefe de un turno, anciano de la escuela, oficial del rey) | 3 | 7 | 6 | 60 y 50 |
| 4 (principal, profeta del rey, consejero del rey) | 4 | 7 | 6 | 80 y 80 |
| 5 (sumo sacerdote, varón de Dios, canciller del rey) | 4 | 8 | 7 | 100 y 120 |

- **Por partes**: cada parte se da cuando uno quiere y queda guardada. El servidor manda las preguntas de a una, sin la
  respuesta, con las opciones en su orden (`server/orden-examen.ts`), y lleva el reloj (40 s): la que se responde tarde,
  o la que se dejó y venció, cuenta como mala. Si se falla, hay que esperar 15, 30 y después 60 minutos, y vuelve con
  preguntas que todavía no salieron. El examen N pide el N−1.
- **De corrido**: todas las partes a la primera en menos de 3 horas: el sello ⭐ y 20 de gozo más. Sin obligar.
- **Lo que abre**: el examen 2, ser «de turno» con 150 de mérito; el 3, el 4 y el 5, poder recibir su cargo al cerrar
  la temporada (`cerrarTemporada`, `can_jefe`, `can_mid` y `can_high` en `server/jerusalen.ts`). Cada uno da su prenda
  (`exclusivo: "rango"`, colección «Las prendas de los rangos», título «Diligente en la Palabra»), y con el 3 se enseña
  en las reuniones: quien va gana 2 de gozo más.
- **El repaso de la temporada**: los cargos altos (principal y sumo) piden el saber al día: el examen 4 o 5 aprobado en
  esa temporada, o un repaso de 6 preguntas (se aprueba con 5) de los bancos 4 y 5.
- **Los avisos**: lo que falta sale en «Para hoy» y en la ventana de la temporada, con un botón al aula.

### El año (el calendario real)
El año no se acaba: cada día real es un día en Jerusalén. Las fiestas de Levítico 23 caen en su fecha hebrea
real; la Navidad, el año nuevo y la Semana Santa en su fecha civil; las seis estaciones de la tierra de Israel
cambian el huerto, el mercado, el cielo y lo que dice la gente.

### El registro de cada jugador
Cada persona tiene su **registro** («📜 Su registro», `shared/registro.ts`, `server/registro.ts`, `RegistroUI.tsx`):
todo lo que ha hecho, sin datos personales. Se abre al visitar su casa, en su ficha de vecino, en «Tu casa» (el
mío) y tocando su nombre en las tablas (la temporada, el concurso y los vecinos del barrio). Tiene cinco partes:
- **Servicio**: cada personaje con su escalón, el mérito y el puesto en su camino, y sus cargos.
- **Estudios**: los aprobados (con su nota), los empezados, la instrucción y el grado de cada cátedra.
- **Juegos**: «¿Quién es sabio?» con sus últimas partidas (la grada en que quedó, los puntos, el tiempo y cómo
  terminó), los duelos, el concurso y los consejos.
- **Casa y barrio**: la casa con sus estrellas y obras, y lo que hizo por su barrio y la ciudad.
- **Logros**: las medallas y el álbum con sus colecciones.

Lo recuerda el servidor un minuto, y con un bloqueo de por medio no se ve.

## 4. El calendario de Jerusalén (lógica fija)

Todo sale de `shared/anio.ts`, que usa el calendario hebreo del navegador y del servidor (`Intl`, sin tablas
que haya que actualizar) y la hora de Texas (`America/Chicago`). El servidor y los teléfonos calculan lo mismo,
así que nadie puede adelantar el reloj.

### Las seis estaciones
| Estación | Meses hebreos | Lluvia | Crece más rápido | Mercado |
|---|---|---|---|---|
| 🍇 La fiesta de la cosecha | Etanim | poca | los olivos | sobra aceite |
| 🌱 La lluvia temprana y la siembra | Bul | a veces | — | sobra aceite |
| 🌧️ El invierno de las lluvias | Quisleu, Tebet, Sebat | seguido (todo crece ×1,15 más lento) | — | escasean la harina y los corderos |
| 🌾 La lluvia tardía y la siega de la cebada | Adar (y Adar segundo), Abib | a veces | la cebada | sobran corderos |
| 🌾 La siega del trigo | Zif, Siván | casi nunca | el trigo | sobra harina |
| ☀️ El verano: higos y uvas | mes cuarto, mes quinto, Elul | nunca | — | escasea el aceite |

- **La lluvia** se sortea por día con una semilla fija (la misma para todos): si llueve el día en que se
  siembra, la parcela queda regada (crece más rápido y da uno de más). Como ya está decidida, el calendario da
  **el pronóstico de mañana** y la gente de la calle lo comenta.
- En la ciudad se ve la lluvia, el cielo gris y, en invierno, los braseros encendidos; en la siega de la cebada
  caen **pétalos de almendro** (Jeremías 1:11) y en Navidad y año nuevo hay **lámparas en las calles**.

### La ropa de cada tiempo
Cada estación y cada fiesta grande trae su prenda, que solo se vende en esos días (`ROPA_DEL_ANIO`,
`shared/mercado.ts`). Quien la compra, la guarda para siempre; el mercado dice cuántos días quedan y cuándo vuelve
cada una.

| Prenda | Cuándo se vende | Gozo |
|---|---|---|
| 🍇 Manto del lagar | La fiesta de la cosecha | 70 |
| 🌦️ Faja de la lluvia temprana | La lluvia temprana y la siembra | 40 |
| 🧣 Manto de lana gruesa | El invierno de las lluvias | 70 |
| 🌸 Faja de flor de almendro | La siega de la cebada | 40 |
| 🌾 Manto de trigo dorado | La siega del trigo | 70 |
| ☀️ Faja color higo | El verano | 40 |
| 🌙 Faja de la luna nueva | El primer día de cada mes hebreo | 30 |
| 🐑 Faja de la Pascua | La Pascua y los panes sin levadura | 50 |
| 🌅 Manto del alba | La Semana Santa | 90 |
| 🌿 Faja de ramas de palma | Los tabernáculos y la santa convocación | 50 |
| ⭐ Manto de la profecía | 24 y 25 de diciembre | 90 |
| 🎉 Faja del año nuevo | 1 de enero | 40 |

### Mientras no estabas y el regalo de regreso
Quien vuelve después de dos días o más encuentra en la entrada de Jerusalén en línea la tarjeta «¡De vuelta en
Jerusalén!» («Yo me alegré con los que me decían: A la casa de Jehová iremos», Salmos 122:1). Lo cuenta el servidor
(`server/regreso.ts`, reglas en `shared/regreso.ts`): la visita se anota al entrar a Jerusalén en línea, al servir
en el templo y al entrar a la ciudad, sin importar el teléfono o la computadora.

- **En Jerusalén**: qué fiestas pasaron, si cambió la estación, la fecha de hoy y la próxima fiesta grande.
- **En tu barrio**: los vecinos nuevos, los mensajes de la charla (y quién escribió), las reuniones en las casas,
  los pedidos de ayuda atendidos, lo que se dio a las familias del pueblo, el puesto en la copa de la semana (con
  los puntos que ganó el barrio mientras no estabas) y si el barrio subió de nivel.
- **En tu casa**: quién la visitó y la bendijo, quién te dio algo en tus pedidos, las parcelas del huerto listas
  para cosechar y lo que se vendió en tu puesto.
- **En la ciudad**: las piedras que se pusieron en el muro, los capítulos de la historia que se cumplieron y cómo
  va el de esta semana.

Los nombres de quien bloqueaste no salen. El **regalo de regreso** se recibe con un botón en la misma tarjeta, una
sola vez por vuelta, hasta 3 días después de volver y como mucho uno cada 7 días. Es pequeño a propósito: servir
cada día (la racha, los encargos) siempre rinde más que irse y volver.

| Días fuera | Gozo | Semillas de la estación |
|---|---|---|
| 2 o 3 | 10 | 2 |
| 4 a 6 | 20 | 3 |
| 7 a 13 | 35 | 4 |
| 14 o más | 50 | 5 |

Las semillas son las del cultivo de la estación (olivo en la cosecha, cebada en su siega, trigo en la suya) y, si la
estación no tiene uno propio, cebada, la más rápida: quien vuelve ve su primera cosecha en la misma visita. La
primera vez que alguien vuelve después de una semana o más recibe además **el mejor vestido**, un manto verde que no
se vende y que queda puesto al recibirlo: «Pero el padre dijo a sus siervos: Sacad el mejor vestido, y vestidle; y
poned un anillo en su mano, y calzado en sus pies» (Lucas 15:22).

### Los eventos del año
| Evento | Cuándo | Efecto | Encargo de la fiesta |
|---|---|---|---|
| 🌙 La luna nueva | El 1 de cada mes hebreo | ×1,1; **de 7 a 9 de la noche, ×1,5** (Números 10:10) | Llevar al templo lo del alfolí |
| 🕊️ El día de reposo | Cada sábado | ×1,1 (Números 28:9) | Ir a una reunión |
| 🐑 La Pascua | 14 de Abib | ×1,5 | Bendecir la casa de un vecino |
| 🫓 Los panes sin levadura | 15–21 de Abib | ×1,25 | Llevar lo del alfolí |
| 🌾 Las primicias | 16 de Abib | ×1,25 | Llevar la primera cosecha del alfolí |
| 🌾 Pentecostés (las semanas) | 6 de Siván | ×1,5 | Llevar las primicias del alfolí |
| 🎺 Las trompetas | 1 de Etanim | ×1,25 | Terminar una sección de un estudio |
| 🕯️ La expiación | 10 de Etanim (día solemne, sin fiesta) | ×1 | Terminar una sección de un estudio |
| 🌿 Los tabernáculos | 15–21 de Etanim | ×1,5 | Bendecir la casa de un vecino |
| 📖 La santa convocación | 22 de Etanim | ×1,25 | Ir a una reunión |
| 🎉 El año nuevo | 1 de enero | ×1,1 y gozo ×1,25 (Lamentaciones 3:23) | Ayudar a un vecino |
| 🌅 La Semana Santa | Del viernes al domingo de Resurrección | ×1,25 y gozo ×1,25 (Isaías 53:5) | Terminar una sección de un estudio |
| ⭐ La profecía del niño (Navidad) | 24 y 25 de diciembre | ×1,25 y gozo ×1,5 (Isaías 9:6) | Bendecir la casa de un vecino |

Los efectos del templo se toman del evento de más mérito del día. El primer día de cada fiesta grande llega un
aviso al teléfono a quien activó los avisos (y en la luna nueva, a las 7 de la noche, el de la hora de las trompetas).

### Las fechas que vienen (calculadas por el juego)
| Fecha | Evento |
|---|---|
| 11 nov 2026 | 🌙 Luna nueva (1 de Quisleu) — el día en que empezó el año de Jerusalén |
| 11 dic 2026 | 🌙 Luna nueva |
| 24–25 dic 2026 | ⭐ La profecía del niño |
| 1 ene 2027 | 🎉 Año nuevo |
| 4 ene 2027 | 🌾 Empieza la temporada 3: los quince años de Ezequías (los capítulos, el 4, el 11, el 18 y el 25) |
| 29–31 ene 2027 | 🕊 La fiesta del consuelo (la gran alabanza, el domingo 31 de 6 a 7 de la tarde, hora de Texas) |
| 1 feb 2027 | 🧱 Empieza la temporada 4: vuelve la amenaza de Senaquerib |
| 26–28 mar 2027 | 🌅 Semana Santa (Resurrección el 28) |
| 21 abr 2027 | 🐑 La Pascua (14 de Abib) |

## 5. Cómo agregar un evento en una actualización

Las reglas no se tocan: solo se agrega una entrada a `EVENTOS_DEL_ANIO` en `shared/anio.ts`. Ejemplo (una
fecha civil fija de dos días):

```ts
{
  id: "aniversario",
  nombre: "El aniversario del ministerio",
  corto: "el servicio vale ×1,25",
  icono: "🔥",
  tipo: "ministerio",
  regla: { civil: { mes: 3, dia: 15, duracion: 2 } },
  merito: 1.25,
  gozo: 1.25,
  efecto: "Dos días de fiesta en toda Jerusalén: el servicio y los encargos valen más.",
  verso: { text: "…cita literal de la RVR1960…", ref: "Libro 0:0" },
  hoy: "Lo que se dice ese día en la ciudad.",
  avisar: true,
  encargo: { tipo: "bendicion", meta: 1, titulo: "El aniversario: bendice la casa de un vecino", icono: "🔥" },
},
```

Las reglas posibles: `{ fiesta: "pascua" }` (fecha hebrea de Levítico 23), `{ semana: 6 }` (cada sábado),
`{ civil: { mes, dia, duracion } }` y `{ resurreccion: { desde, duracion } }` (días contados desde el domingo de
Resurrección). Con eso el evento aparece solo en el calendario, en «Para hoy», en los anuncios, en lo que dice la
gente, en los avisos y en los encargos. Para que la gente de la calle lo nombre con una frase propia, se agrega
también a `FRASES_EVENTO` en `client/src/games/templo/ciudad/frases.ts`. Y se prueba en `shared/anio.test.ts`.

### Cómo agregar una historia de temporada

1. Se escribe en `shared/capitulos.ts` como las otras (`ArcoTemporada`): cuatro capítulos (cada uno con su unidad,
   su tarea, la historia en palabras propias, su verso, su guía de la calle de los siervos, el diálogo del comienzo,
   lo que se dice al cumplir, el premio, los chismes y dos recados), la fiesta final y el título de su colección en
   el álbum. Las citas, literales de la RVR1960 y comprobadas con la Biblia del sitio:
   `node --import tsx scripts/citas-historias.mjs`.
2. Sus cinco prendas van en `PRENDAS_CAPITULOS`: con eso ya no se venden, se ven en el mercado y forman su colección
   del álbum.
3. Se agrega a `PROGRAMA` con la temporada en que empieza (siempre una que todavía no empezó, para no cambiarle la
   historia a nadie).
4. Los nombres de sus capítulos van en `CapituloId`, con su lugar en el mapa (`LUGAR_CAPITULO`, `MapaUI.tsx`) y lo
   que dice la gente (`FRASES_CAPITULO` y `FRASES_FIESTA_DE`, `ciudad/frases.ts`). La música de su ventana, en
   `MUSICA_HISTORIA` (`TemploGame.tsx`): si falta, suena la de la casa. Quien hable por primera vez en un comienzo
   necesita su nombre (`SPEAKERS`, `data.ts`) y su voz (`SPEAKER_NOTE`, `audio.ts`).
5. Lo que se ve en la ciudad es una escena que cumple `EscenaDeHistoria` (`ciudad/capitulos3d.ts`; la de la Pascua
   está en `ciudad/pascua3d.ts` y la de los quince años en `ciudad/quince3d.ts`) y se suma a `historias` en
   `ciudad/mundo.ts`.
6. Se prueba en `shared/temporada2.test.ts` (las fechas, el orden, los recados, las prendas y el álbum) y en
   `shared/temporada3.test.ts`.
7. Los textos nuevos se traducen a las seis lenguas (`docs/idiomas.md`). Una unidad de una sola palabra («codos») no la
   recoge el extractor: se suma a mano.

## 6. Lo que aprendimos de cinco juegos parecidos

| Juego | Lo que hace bien | Lo que tomamos |
|---|---|---|
| **Animal Crossing: New Horizons** | El reloj y el calendario reales; eventos de temporada; los vecinos hablan de lo que viene | El año real, la gente que comenta la estación y la fiesta, los anuncios |
| **Stardew Valley** | Estaciones con cultivos propios, festivales en días fijos, la lluvia que riega | Cultivo de la estación, la lluvia que riega el huerto, el calendario con lo que viene |
| **Pokémon GO** | Horas especiales con bonos, rachas, el clima real que cambia el juego | La hora de las trompetas (×1,5), la racha de servicio, la lluvia |
| **Adopt Me! (Roblox)** | Actualizaciones semanales y cosas de tiempo limitado | Las novedades del juego y la ropa de cada tiempo, que solo se vende en su estación o su fiesta |
| **Club Penguin** | Fiestas mensuales, el periódico que anuncia lo que viene, colectas solidarias | Los anuncios de la ciudad, los avisos al teléfono, la ofrenda del barrio |

## 7. La economía del gozo: la casa en el centro

### Lo que había (11 de noviembre de 2026)
- Unas **30 fuentes de gozo** en el servidor y solo **2 gastos**: comprar en el mercado y comprarle a un vecino.
- Un jugador activo gana **de 150 a 350 de gozo por día** (encargos 45, «¿Quién es sabio?» hasta 150, cátedras 24
  por camino, preguntas 30, cofre 20, recado 12, racha 2–14…).
- Todo lo que se vendía costaba **2.282 de gozo una sola vez** (muebles 787, ropa del año 680, adornos 515, ropa 260,
  letrero 40): en una o dos semanas ya no quedaba nada que comprar, y el gozo se amontonaba sin motivar.
- La casa crecía con la honra (500 / 2.500 / 8.000), no con el gozo.

### Lo que hacen con su dinero los juegos parecidos
| Juego | En qué se gasta | Lo que lo hizo viral | Lo que tomamos |
|---|---|---|---|
| Animal Crossing: New Horizons | Ampliar la casa (7 ampliaciones, de 98.000 a 2.498.000 bayas), muebles, almacenaje; la Academia de Casas Felices califica la casa cada semana | Mostrar la casa y la isla: visitas, fotos, la bolsa de nabos con amigos | Las obras de la casa (grandes y que nunca se acaban) y las estrellas de la casa |
| Welcome to Bloxburg (Roblox) | Trabajar para construir y amueblar la casa; una casa grande cuesta más mantenerla | Las casas que la gente comparte en TikTok y YouTube | La casa como centro del gasto y la foto de la casa para compartir |
| Adopt Me! (Roblox) | Huevos, comida y casas; 4 mascotas iguales crecidas se juntan en una «neón» | El intercambio seguro y lo raro de cada evento | (Fase 3) la pieza fina con 4 iguales, sin nada al azar; lo de temporada se vuelve escaso |
| Club Penguin | Ropa, muebles del iglú y mascotas; fiestas con cosas que no vuelven | Las fiestas en el iglú y *Coins for Change*: en 2011 llenaron el faro con más de 10 000 millones de monedas y el juego donó 2 millones de dólares | (Fase 2) la casa abierta; (fase 4) la obra de toda la ciudad |
| Stardew Valley | La casa, graneros, animales, herramientas; el pueblo se restaura donando cosas | Jugar con amigos; y su lección: al final sobran millones sin nada en qué gastarlos | Edificios útiles (cisterna, granero, horno) con tiempo de obra, y gastos que nunca se acaban |

**La respuesta a «¿la casa es el motor viral?»**: la casa es el mejor **motor de gasto** (en Animal Crossing y en
Bloxburg es lo que más dinero se lleva), pero lo viral no es construirla: es **mostrarla**. Lo que trae amigos en
todos esos juegos es mostrar lo que construiste, invitar a tu casa, intercambiar lo raro y hacer algo grande todos
juntos. Por eso: la casa en el centro y, alrededor, cuatro anillos que la vuelven viral.

### Las reglas de la economía
- **Pesa cabal** (Proverbios 11:1): precios fijos y nada al azar. Sin cajas sorpresa ni apuestas: juegan jóvenes de
  la iglesia.
- **El gozo nunca compra mérito ni cargos**: solo la casa, su belleza, su comodidad y lo de la comunidad.
- **Servir y estudiar abre; el gozo paga**: lo grande pide una casa mayor (la honra) y lo más fino pide estudios
  aprobados, así que ganar gozo lleva también a las clases.
- **Cada fuente tiene su gasto**, y siempre hay algo más grande que edificar. El termómetro lo mide.

### Fase 1 — Mi casa (hecho)
**Las obras de tu casa** (`shared/obras.ts`, `server/obras.ts`, `ObrasUI.tsx`, en *Tu casa → Obras*). Una obra a la
vez; se paga con gozo y con flor de harina del alfolí (el pan de los obreros), tarda unas horas y los obreros
trabajan aunque no estés. Con más obreros (Mateo 20:1) cuesta la mitad más y termina en la mitad del tiempo. El
10 % de cada obra va al tesoro del templo. Cada obra se ve en la ciudad (los vecinos la ven) y al terminar llega un
aviso al teléfono.

| Obra | Pide | Gozo | Harina | Horas | Lo que da |
|---|---|---|---|---|---|
| 🧱 Cerco de piedra | — | 60 | 3 | 2 | +6 a las estrellas |
| 🪔 Lámparas en la puerta | — (y 3 de aceite) | 90 | 0 | 3 | De noche alumbran tu puerta |
| 🌱 Ensanchar el huerto (Isaías 54:2) | — | 180 | 5 | 6 | Una parcela más |
| 💧 Cisterna (Proverbios 5:15) | — | 240 | 6 | 8 | Lo que siembras queda regado |
| 🫓 Horno de barro | — | 280 | 8 | 8 | Caben 5 en el horno |
| 🚪 Puerta de cedro labrada (Apocalipsis 3:20) | Casa de adobe | 150 | 4 | 4 | +8 a las estrellas |
| 📜 Las palabras en los postes (Deuteronomio 6:9) | Casa de adobe y 1 estudio | 120 | 2 | 3 | +10 a las estrellas |
| 🍇 Emparrado del patio (Salmos 128:3) | Casa de adobe | 220 | 6 | 6 | +10 a las estrellas |
| 🌾 Granero en el terrado (Proverbios 3:10) | Casa de adobe | 360 | 10 | 10 | El alfolí guarda 30 más |
| 🏛️ Pórtico con columnas (1 Reyes 7:6) | Casa de piedra y 2 estudios | 600 | 15 (y 3 de aceite) | 12 | +20 a las estrellas |
| ⛲ Fuente del patio (Cantares 4:15) | Casa de piedra y 3 estudios | 800 | 20 | 16 | +24 a las estrellas |
| 🗼 Torre del terrado (Lucas 14:28) | Aposento alto y 4 estudios | 1.200 | 25 (y 5 de aceite) | 24 | +30 a las estrellas |

Todas juntas: 4.300 de gozo y 104 de flor de harina, unas tres semanas de un jugador activo, y casi el doble de lo que
costaba todo el mercado.

**Las estrellas de tu casa** (de 1 a 5, las ven los vecinos al visitarla): la casa (adobe 10, piedra 20, aposento
alto 30), cada obra, cada mueble distinto puesto dentro (2), cada **juego de muebles completo** (10: la mesa de la
familia, el aposento del profeta, la cocina de la casa, el rincón de las Escrituras y el trabajo de las manos), cada
adorno (3) y el letrero (5). Las estrellas piden 40, 90, 160 y 240 puntos.

**La foto de tu casa**: en *Tu casa*, la ciudad toma una foto delante de tu puerta y le pone el marco del juego, el
nombre de tu casa, sus estrellas y el enlace del juego, para compartirla por WhatsApp, TikTok o Facebook. No lleva
el nombre de la persona.

**El termómetro del gozo** (solo la administración, en el tesoro del templo): cuánto gozo entró y salió cada día y de
dónde (`game_gozo_dia`), cuánto tiene guardado la gente y el tesoro. Si entra mucho más de lo que sale, el gozo pierde
su valor: hay que sumar en qué gastarlo. Meta: que se gaste entre el 70 y el 90 % de lo que entra.

### Fase 2 — Mi barrio (hecho)
**Las obras del barrio** (`shared/barrio-obras.ts`, `server/barrio-obras.ts`, `BarrioObrasUI.tsx`, en *Tu barrio → Obras*).
Los vecinos dan su gozo para una obra común a la vez, en orden. Cada uno puede dar hasta 1.000 por día, para que la obra
sea de todos, y cada 10 de gozo suma un punto a la copa del barrio. Al terminar una obra se avisa a todo el barrio en
vivo y se ve en sus calles. Los que más dan van en la placa de los constructores (Nehemías 3).

| Obra | Entre todos | Lo que da a cada casa del barrio |
|---|---|---|
| 🪣 El pozo del barrio (Génesis 26:22) | 1.500 | El huerto crece 10 % más rápido (lo que se siembra desde entonces) |
| 🪑 Los bancos de los ancianos (Rut 4:2) | 2.500 | Las reuniones premian hasta 15 vecinos (en vez de 10) |
| 🔥 El horno del barrio (Mateo 6:11) | 4.000 | El horno de la casa tarda la mitad |
| 🌳 Los árboles de la calle (Salmos 1:3) | 6.000 | +5 puntos a las estrellas |
| 🌾 El granero del barrio (Hechos 2:44) | 9.000 | El alfolí guarda 20 más |
| 🪨 La placa de los constructores (Nehemías 3:28) | 12.000 | +10 puntos a las estrellas y los nombres de los que más dieron |

En total, 35.000 de gozo por barrio: una o dos temporadas de un barrio con vida.

**Los regalos** (`shared/regalos.ts`, `server/regalos.ts`, `RegalosUI.tsx`):
- Al visitar la casa de un vecino o de un amigo, «Regalarle algo»: un adorno, ropa, un mueble o 5 semillas del
  mercado, con una frase de una lista fija (sin texto libre).
- Se paga el precio del día y el 10 % va al tesoro.
- Como mucho 5 regalos por día, y 2 a la misma persona.
- Sin bloqueos, y nada de lo que no se vende ni de otra temporada.
- Le llega un aviso en vivo, y lo ve en *Tu casa → Vecinos*.

**El banquete en tu casa** (`shared/banquete.ts`, `server/banquete.ts`, `BanqueteUI.tsx`, en *Tu casa → Vecinos*):
- Una vez por día abres tu casa 20 minutos; cuesta 40 de gozo, 5 de flor de harina y 2 de aceite.
- En tu puerta aparece un círculo dorado, y el barrio recibe el aviso.
- Quien se para en tu puerta y se sienta a tu mesa gana 2 de gozo y 2 puntos para la copa de su barrio, y tu casa
  gana 2 de honra (hasta 12 invitados; cada uno se sienta a 3 mesas por día como mucho).
- El servidor mira la presencia real en la puerta (`shared/parcelas.ts`, que ahora comparten la pantalla y el
  servidor).
- El banquete cuesta más gozo del que reparte: es hospitalidad (Romanos 12:13).

### Fase 3 — El taller (hecho)
**El artesano** (`shared/taller.ts`, `server/taller.ts`, `TallerUI.tsx`, en *Mercado → Artesano*). Con 4 iguales hace la
pieza fina, dorada, sin nada al azar (como la mascota «neón» de Adopt Me!, pero con lo que se ve antes de pedirlo):
- Hay una pieza fina por cada mueble del mercado (la silla dorada, la lámpara de oro, la alfombra bordada de oro…) y
  por cada prenda que se vende, también la de temporada (el manto azul cielo bordado de oro, el manto del lagar
  bordado de oro…). No se venden: se hacen.
- Los muebles se juntan de los que tienes: primero los guardados; si faltan, el artesano saca de la casa los últimos
  que se pusieron y, al terminar, pone la pieza fina en ese lugar. La ropa se junta en el fardo.
- El jornal es el doble del precio de una pieza (el 10 % va al tesoro); tarda de 1 a 6 horas, una pieza a la vez.
- Pide estudios aprobados: 1 (lo que cuesta menos de 30), 2 (de 30 a 59) o 3 (60 o más).
- El mueble fino cuenta como su mueble en los juegos y en lo que ayuda (el molino dorado sigue moliendo), y suma
  +6 a las estrellas. La ropa fina lleva su orla de oro en el ruedo y en la abertura del manto, o en la faja: la ven
  todos en la ciudad.
- Al terminar: aviso al teléfono (con los del huerto), un aviso en «Para hoy» y en lo que pasa en la comunidad.

**Los oficios de la casa** (en *Tu casa → Oficios*):
- **El redil** (Proverbios 27:23): los corderos que traen los siervos se pueden quedar en el redil como ovejas (2 en
  la tienda, 3 en la casa de adobe, 4 en la de piedra y 6 con aposento alto). Cada oveja da 1 de lana cada 8 horas y
  junta hasta 3; al trasquilar, la lana va al alfolí (cabe lo mismo que de lo demás) y lo que no cabe se queda en las
  ovejas. Los vecinos ven hasta 3 ovejas delante de cada casa.
- **El telar** (Proverbios 31:13): con el telar de la casa puesto dentro, se teje una cosa a la vez: cojines (2 de
  lana, 30 min), el manto de lana (3, 1 h) y la alfombra (5, 2 h). Lo tejido va al arcón o al armario (o al fardo).

**El fardo**: en *Mercado → Ropa*, el botón 🎒 compra una copia de una prenda para el fardo (hasta 4 de cada una), en
su tiempo y al precio del día. Sirve para venderla a un vecino o para llevar 4 al artesano.

**El intercambio** (`server/intercambio.ts`, en *Mercado → Intercambio*, Proverbios 31:24): los puestos de cosas
entre vecinos.
- Se vende la lana, la ropa del fardo (o la del armario que no lleva puesta ningún personaje), los muebles guardados
  (no los que están puestos) y las piezas finas. Lo que se gana (los trajes de los sabios, las prendas de la historia,
  el mejor vestido) y los adornos no se cambian.
- Pesa cabal: lo que el mercado vende siempre va de la mitad a su precio; la ropa de temporada, **fuera de su tiempo**,
  de 1 a 3 veces su precio (y solo se consigue aquí, de otro jugador: «Todo tiene su tiempo», Eclesiastés 3:1); la
  pieza fina, de 4 a 8 veces la pieza de donde sale; la lana, de 1 a 6.
- Hasta 3 puestos por persona, 48 horas, 4 cosas (o 30 de lana) por puesto; lo que no se vende vuelve.
- Se compra lo que cabe (los muebles hasta 12; la ropa, una en el armario y hasta 4 en el fardo). El 10 % va al
  tesoro; el que vende ve lo vendido al volver. Con bloqueos no se ven los puestos ni se compra.
- El termómetro cuenta el jornal (`taller`), la ropa del fardo (`fardo`) y los puestos de cosas (`cosas`).

Hacer las 39 piezas finas (las 4 iguales y el jornal) cuesta 10.362 de gozo: 4.722 los muebles y 5.640 la ropa. Es
más del doble de todas las obras de la casa: el gasto que nunca se acaba, ahora también en la ropa que se ve.

### Fase 4 — La ciudad y el mundo (hecho)
**El arca de Joás** (`shared/arca.ts`, `server/arca.ts`, `ArcaUI.tsx`, `ciudad/arca3d.ts`), inspirada en *Coins for Change*
de Club Penguin:
- Una por temporada, para toda la ciudad, arriba de la escalinata: «la cual pusieron fuera, a la puerta de la casa de
  Jehová» (2 Crónicas 24:8).
- Cada uno echa su gozo, de 10 a 500 por día, para que sea de todos. Cada 10 suma un punto a la copa del barrio.
- La meta se fija al empezar la temporada: 1.500 por persona que sirvió en los últimos 7 días, de 3.000 a 300.000.
- Se da en una transacción con el arca trabada, así que nadie pasa de lo que falta.
- Al llenarse:
  - se avisa en vivo a toda la ciudad;
  - se encienden lámparas de oro a los dos lados de la escalinata hasta el fin de la temporada;
  - los nombres quedan en el libro del arca;
  - los que dieron 50 o más ganan el título «Dador alegre».
- La gente de la ciudad habla del arca en sus chismes.
- Si el ministerio quiere, la administración escribe una causa real para esa temporada, y se muestra en el arca.

**Invita a un amigo** (`shared/invitar.ts`, `server/invitar.ts`, `InvitarUI.tsx`, en *Misiones*):
- Cada persona tiene un código de 6 letras y un enlace (`?invita=`) para compartir por WhatsApp.
- El amigo entra con el enlace: el código queda guardado en el teléfono y se usa solo al llegar a la ciudad. También
  lo puede escribir, siempre que su cuenta tenga menos de 14 días.
- Cuando el amigo juega 3 días distintos (`game_dias_jugados`), él gana 100 de gozo y quien lo invitó 150. Este último
  gana gozo hasta por 10 amigos; después siguen contando, pero sin gozo.
- Los dos reciben la «Faja del buen amigo» (Proverbios 17:17), que no se vende.
- Las cuentas las aprueba el ministerio: esa es la guarda contra las trampas.

**El álbum** (`shared/album.ts`, `server/album.ts`, `AlbumUI.tsx`, en *Tu casa → Álbum*), inspirado en la colección de
Pokémon GO:
- Todo lo que se tuvo alguna vez queda anotado (`game_album`), aunque después se venda o se regale.
- Hay 9 colecciones, cada una con su título, más una por cada historia de la temporada:
  - los muebles: «Buen mayordomo»;
  - los adornos: «Casa alegre»;
  - la ropa de siempre: «Bien vestido»;
  - la ropa del año: «Guarda los tiempos»;
  - los muebles finos: «Artífice»;
  - la ropa fina: «Bordador de oro»;
  - los muebles de la casa viva (el fogón, los cántaros, el baúl, el lecho con cobertor y el tapiz): «Casa viva»;
  - la ropa de pies a cabeza (las túnicas, los turbantes y los velos, las sandalias, el cayado, el rollo y el
    zurrón): «De pies a cabeza»;
  - lo que se gana (los trajes de los sabios, el mejor vestido, la faja del buen amigo y el manto de Elías):
    «Tesoro de Jerusalén»;
  - las cinco prendas de la amenaza de Senaquerib: «Atalaya de Sion»;
  - las cinco prendas de la gran Pascua de Ezequías: «De un solo corazón»;
  - las cinco prendas de los quince años de Ezequías: «Alas como las águilas»;
  - las cinco prendas del patio de los juegos (una por juego ganado): «Gozo del patio».
- Más títulos: «Dador alegre», «Buen amigo», «Idóneo para enseñar» (un aprendiz que termina sus pasos), «Oído de
  sabio» (los 30 dichos), «Coleccionista» (40 cosas) y «Gran coleccionista» (100).
- **Los dichos de los ancianos** (`shared/dichos.ts`, `server/dichos.ts`, `DichosUI.tsx`): cada día los ancianos de
  la puerta dicen un dicho de Proverbios, el mismo para todos, en el orden de la lista. Quien se sienta a escucharlo
  (a 6 m o menos de ellos) gana 3 de gozo una vez por día y lo guarda (`game_dichos`); en la ventana se descubre con lo
  que quiere decir. Los que falten los enseña el mentor. Para agregar dichos, van al final de la lista.
- El título elegido lo ven los vecinos en la ficha (`VecinoInfo.titulo`).

## 7b. El huerto de verdad (13 de noviembre de 2026)

Luis veía el huerto como «una pantalla seca que no se sabe lo que se está haciendo» y pidió un lugar de verdad, con
cosas que hacer. Ahora el huerto es un lugar propio (`casa/huerto3d.ts`): se sale a él por la puerta del fondo de la
casa por dentro (`Plano.huerto` en `shared/casa-interior.ts`) y se vuelve por la misma puerta.

**El lugar**: los surcos (los de siempre: 2 a 5 según la casa, y uno más con «ensanchar el huerto»), el pozo del
camino (con el pozo del barrio, más cántaros por día; con la cisterna de la casa, sin tope y lo sembrado queda regado),
el granero (más grande con el granero de las obras), los olivos y la higuera. Llueve cuando llueve en el calendario.

**Las tareas, cada una con su gesto** (nada se hace solo al acercarse; el servidor decide en `server/huerto.ts`):

| Tarea | Gesto | Regla |
|---|---|---|
| ⛏️ Arar | Deslizar el dedo a lo largo del surco | Sin arar no se siembra; después de segar hay que volver a arar |
| 🌱 Sembrar | Deslizar | Trigo, cebada u olivo; el de la estación crece más rápido |
| 🏺 Llenar el cántaro | Mantener apretado en el pozo | 3 riegos (6 con el cántaro grande); el pozo da 6 cántaros por día (10 con el pozo del barrio) |
| 💧 Regar | Mantener apretado sobre el surco | Una vez por siembra: crece 25 % más rápido (35 % con la tinaja) y da una estrella |
| 🌿 Arrancar hierbas | Tocar cada una | Sale una cada 12 min (antes en las lluvias; el doble con la azada de hierro), hasta 3 |
| 🐦 Espantar las aves | Tocar cada una | Llegan a los 25 s de sembrar (si nadie las espanta, a los 10 min comieron) y 90 s después de que está lista |
| 🐑 Abonar | Deslizar | Con el abono del redil: cada oveja da 1 cada 3 h (hasta 6; 2 al empezar) |
| 🌾 Segar | Deslizar con la hoz | La cosecha queda en gavillas a cuestas; con 3 estrellas y la hoz de hierro, una más |
| 🧺 Al granero | Mantener apretado en el granero | Recién ahí van al alfolí (lo que no cabe queda junto al camino) |

**La cosecha**: lo de la semilla + una por cada estrella (regado, limpio de hierbas al segar, abonado) + el molino o
las vasijas − lo que se comieron las aves (nunca menos de 1). Al segar se puede dejar **el rincón para el pobre**
(Levítico 23:22): una gavilla menos y 3 de gozo, hasta 3 por día.

**Las 3 tareas del huerto del día** (`misionesDelDia`): de 12 posibles, solo las que se pueden hacer (sin regar con
cisterna o lluvia, sin abonar sin ovejas, sin «el cultivo de la estación» si no hay); 8 de gozo cada una y 10 de más
por las tres (34 por día como mucho).

**Las herramientas** (gozo, el 10 % al tesoro): la azada de hierro (120), el cántaro grande (80) y la hoz de hierro
(160), 1 Samuel 13:20.

**Lo que se guarda**: cada surco en `game_houses.huerto` (con `arado`, `abono`, `limpio` y `aves`) y lo demás en
`game_houses.labranza` (el agua, el pozo del día, las herramientas, las gavillas, el abono, las tareas y los rincones).
El crecimiento, las hierbas, las aves y el abono se calculan con las horas al leer: nada corre de fondo.

**En la ciudad**: cada casa muestra su huertito (`CasaVista.huerto`, `huertitoDe`): un cantero con hasta 4 surcos y lo
sembrado en su etapa, en la malla del suelo (no se aclara con la casa).

**Para probar** (scratchpad de la parte 4): `reg5079/huerto_api.py` (78) y `shared/huerto.test.ts`. Las pruebas viejas
que sembraban sin arar ahora deben arar antes, llevar las gavillas al granero y espantar las aves.

## 7c. La casa viva (13 de noviembre de 2026)

Luis veía las casas por dentro «todo muy básico» y pidió muebles, ropa y accesorios más detallados, más bonitos y con
más espacio.

**Más espacio sin mover nada** (`PLANOS` en `shared/casa-interior.ts`): cada casa crece solo con celdas nuevas (al este
o en un cuarto nuevo), así que lo que cada uno ya puso sigue en su lugar. `shared/casa-viva.test.ts` lo comprueba con
los cuartos de antes.

| Casa | Cuarto nuevo | Caben (antes → ahora) |
|---|---|---|
| Tienda | El rincón del toldo | 10 → 14 |
| Casa de adobe | La alcoba | 18 → 24 |
| Casa de piedra | El cuarto de los huéspedes | 28 → 36 |
| Aposento alto | El cuarto de los huéspedes | 40 → 50 |

**Por dentro** (`decorar` en `casa/mundo-casa.ts`): en la pared del fondo, cada 4 celdas, una ventana con celosía (con
su rayo de luz, que se ve de día), un tapiz de granadas o una repisa con cántaros (la tienda no tiene ventanas); hay
lámparas en las paredes de los lados y vigas en el techo. Todos los muebles del mercado se dibujaron de nuevo, más
finos (`casa/muebles3d.ts`).

**Los muebles nuevos** (serie `casa-viva`): cada uno tiene su pieza fina en el artesano, y juntos forman la colección
«Casa viva» del álbum.

| Mueble | Precio | Lo que hace |
|---|---|---|
| 🍲 Fogón de piedras | 45 | Alumbra; en él se cocina el guiso |
| 🏺 Cántaros de barro | 28 | Adorna la cocina |
| 🧰 Baúl de acacia | 55 | Ocupa 2 × 1 |
| 🛌 Lecho con cobertor | 95 | Ocupa 2 × 2 y pide casa de adobe; en él se descansa |
| 🧶 Tapiz bordado | 65 | Ocupa 2 × 1 |

**Los muebles que se usan** (`usoDe`; `POST /api/jerusalen/casa/usar` en `server/casa-usar.ts`): al acercarse a uno,
un botón dice lo que se puede hacer, y «Levantarse» lo termina.
- 🪑 **Sentarse** en la silla, el banco de cedro, los cojines o la estera: lo hace la casa sola, sin el servidor.
- 🛏️ **Descansar** en el lecho o en el lecho con cobertor: +3 de gozo y Salmos 4:8.
- 🍲 **Cocinar un guiso** en el fogón: 2 de flor de harina y 1 de aceite del alfolí, +3 de gozo y Proverbios 15:17. Si
  ese día abres tu banquete, cada invitado gana 1 de gozo más (`guisoDeHoy`, en `server/banquete.ts`).
- 📜 **Leer el rollo** del estante (o en la mesa, si en la casa hay un estante): +2 de gozo y el rollo del día, uno de
  14 versículos (`ROLLO_DEL_DIA`), el mismo para todos ese día.
- Descansar, cocinar y leer dan gozo una vez por día. Se guarda en `game_houses.labranza.usos` (`{ dia, hechos }`), y
  el termómetro lo cuenta como `casa-descansar`, `casa-cocinar` y `casa-leer`. La pieza fina sirve igual que su mueble.

**La ropa de pies a cabeza** (`ROPA_DE_PIES_A_CABEZA` en `shared/mercado.ts`): ahora el personaje se viste en 7 partes
(`RANURAS`): túnica, manto, faja, cabeza, pies, mano y bolsa (`MercadoEstado.ropa`). En el tejedor:

| Parte | Prendas (precio) |
|---|---|
| Túnica | con franjas azules, con franjas granate, verde olivo (55 cada una) y la bordada (110) |
| Cabeza | turbante de lino (35), turbante azul (45), velo de lino (35) y velo rosa pálido (45) |
| Pies | sandalias de cuero (25) y sandalias con correas rojas (45) |
| Mano | el cayado de pastor (50, Salmos 23:4) y el rollo de las Escrituras (60, Ezequiel 2:9) |
| Bolsa | el zurrón de cuero (30, 1 Samuel 17:40) |

- Las dibuja `Figure.setRopa` (`three/characters.ts`): la túnica con sus franjas y su ruedo (la bordada, con bandas de
  oro); el turbante o el velo en lugar del tocado del camino (también en los sacerdotes: su vestidura se arma sin la
  tiara); las sandalias que asoman bajo la túnica; el cayado o el rollo en la mano (se esconde mientras se lleva una
  herramienta), y el zurrón colgado a un lado.
- Los vecinos la ven en la ciudad (`coloresDeRopa`, en la presencia).
- **El probador** (`ProbadorUI.tsx`): en el tejedor, 👁️ muestra al personaje girando con la prenda puesta; se gira con
  el dedo y se compra desde ahí.
- **El armario**: en *Tu casa → 🪔 Adornos y ropa*, «Tu ropa, de pies a cabeza». Se elige cada parte, se ve en el
  muñeco y se guarda con «Ponérmela».
- Estas prendas no tienen pieza fina (el artesano sigue con los mantos y las fajas). Van en una colección nueva del
  álbum, «De pies a cabeza»; las colecciones de antes no cambian, así que nadie pierde un título.

**Las ofertas del día no cambian**: lo de la casa viva (con `serie`) no entra en `ofertasDelDia`, porque las ofertas
salen de una cuenta sobre el largo de la lista y, si la lista crece, cambian las de todos los días. Lo que se agregue al
mercado después también debe llevar su `serie`.

**Para probar** (scratchpad de la parte 4): `reg5079/casa_viva_api.py` (38) y `shared/casa-viva.test.ts` (5). Con los
5 muebles nuevos, hacer las 44 piezas finas cuesta 12.090 de gozo (`shared/taller.test.ts`). `POST /casa/ropa` guarda
solo las partes que llegan (null deja la parte sin nada): las pruebas que comparan la ropa completa con solo el manto y
la faja deben mirar solo esas dos.

## 7d. La banda sonora (13 de noviembre de 2026)

Pedido de Luis: música profesional y propia para cada lugar y cada juego, «que sea un deleite escuchar».

**Las pistas.** Son pistas instrumentales propias, compuestas en la PC del ministerio con ACE-Step 1.5 turbo (licencia MIT; `scratchpad/musica/pistas.json` tiene el pedido de cada una), revisadas una por una:
- volumen parejo (−16 LUFS), sin silencios en medio y con entradas y salidas suaves;
- **sin voces** (whisper lo comprueba).

Van en `client/public/musica/<pista>.m4a` (AAC de 96 kbps, también para iPhone) y cada una se descarga solo cuando toca. La paleta es antigua del Medio Oriente con producción de cine: laúd, qanún, flauta ney, lira, panderos, darbuka, cuerdas, metales suaves y coro sin palabras.

| Lugar | Pista |
|---|---|
| El templo | de día, de noche y en fiesta |
| La ciudad | de día, de noche, el mercado, el barrio, la calle de los siervos, el patio y la fiesta en la plaza |
| Por dentro | la casa, el huerto, la escuela de los profetas, el palacio, la cámara de los sacerdotes y el aula (con su música de examen) |
| Ventanas | «¿Quién es sabio?» (el tema y el suspenso), el concurso, la historia de la temporada (la amenaza de Senaquerib, la Pascua o, en los quince años, la de la casa) |
| Juegos | los de mesa (tranquila), los de grupo (alegre), los rápidos (con energía) y los de fiesta, más dos golpes cortos al ganar y al perder |

Cuántas variantes tiene cada lugar, y cuáles: `PISTAS` en `banda-sonora.ts`.

**Cómo suena (`banda-sonora.ts`).**
- Cada mundo dice dónde está el jugador (`audio.lugar`). La ciudad lo mira cada 0,6 s según la zona, la hora y la fiesta.
- Las ventanas y los juegos piden la suya encima: la ventana abierta (`encimaDeVentana`) y el evento `jer-musica` de cada juego (`detail`: el juego, o `null` al cerrarse). Para el golpe final se usa `jer-golpe` (`"victoria"` o `"derrota"`).
- Dos voces `<audio>` se cruzan en 2,6 s, sin bajón en medio. Al acercarse el final, pasa a otra variante del lugar
  (`TERMINA` dice dónde acaba de verdad la música de las primeras grabaciones, que traían silencio al final).
- Se entra por cualquiera de las variantes del lugar, y al volver pronto la pista sigue donde iba. Caminar por la orilla de una
  zona no cambia la música a cada paso: el lugar nuevo tiene que durar un segundo.
- Las pistas respetan «Música», «Sin sonido» y la radio, bajan un momento en los logros y tienen su «Volumen de la música» en la pausa.
- Mientras suena una pista, el arpa hecha en el momento se calla. Si una pista no baja, la que suena sigue hasta que entra otra
  del lugar; si no baja ninguna, el arpa, y a los 45 segundos se vuelve a intentar.
- Al silenciar y volver enseguida regresa la misma pista; quien entra a un lugar y sale antes de que baje su música sigue con la que
  traía; y si el teléfono la pausó (se bloqueó, entró una llamada), al volver sigue donde iba. Todo eso lo prueba, con un audio
  fingido, `shared/banda-sonora-cruces.test.ts`.
- La radio aparta la música desde cualquier lugar del juego: `audio.ts` mira la clase `radio-mini-open` de la página.
- El service worker deja pasar `/musica/`.

**Agregar una pista:** se compone con ACE-Step (en la computadora de Luis), se eligen las tomas midiéndolas (que no tengan cortes,
silencios ni voces), se masteriza al mismo volumen que las demás (−16 LUFS, sin silencio al final) y se suma a `PISTAS` en
`banda-sonora.ts`, siempre con un nombre nuevo: lo publicado no se pisa. La prueba `shared/banda-sonora.test.ts` comprueba que exista.

## 7d. Se puede pasar a todas partes (13 de noviembre de 2026)

Luis no podía pasar de la escalera de su casa a los otros cuartos, y había salas de los edificios tapadas por las
bibliotecas. Ahora los choques de la casa por dentro y de los edificios salen de un solo lugar,
`client/src/games/templo/casa/choques.ts` (sin three.js), que usan el motor y la prueba `shared/pasos-libres.test.ts`.

**La prueba de los pasos** recorre con el mismo buscador de caminos del juego:
- las 4 casas: desde la puerta se llega a cada cuarto, al horno, a la puerta del huerto y al pie de la escalera, y
  arriba a cada cuarto desde la llegada; ningún círculo que lleva a otro lado (subir, salir, el huerto) tapa un paso;
- los 3 edificios en cada etapa de la restauración (en ruinas, cada trabajo a medias, cada sala hecha y todo hecho):
  cada sala, cada estación, cada trabajo y cada lectura, con las personas paradas en su lugar;
- el templo del modo del aprendiz, al empezar (con las puertas cerradas) y con todo construido;
- que toda abertura entre cuartos tenga dos celdas o más (por una sola no se alcanza a pasar).

**Lo que se arregló**: el paso del patio al cuarto del este (en las casas de piedra) se corrió a las filas 8 a 10, al
sur del pie de la escalera; la alcoba de adobe se abre por 9,5 y 9,6; en la sala de los rollos de la escuela quedan dos
estantes contra el muro del norte y uno contra el del este; en el palacio, los estantes de los escribas van contra el
muro del oeste y la mesa del pan (con su panadero y su círculo) bajó una fila.

**Las reglas para lo que venga**:
- Un mueble o una pieza fija nunca delante de una abertura; las aberturas, de dos celdas o más.
- `pasoTapado` (en `shared/casa-interior.ts`, dentro de `porQueNoCabe`) no deja que un mueble de un jugador tape el paso
  a un cuarto, al horno (su frente), a la escalera ni al huerto; lo que ya lo tapaba vuelve al arcón al leer la casa.
- La escalera solo sube (o baja) caminando hacia ella o yendo a su círculo; yendo solo hacia otro punto, los círculos
  del camino no se disparan.
- El buscador de caminos de la casa mira cada 0,10 m y se aparta 0,23 m (`NAV_CELDA`, `NAV_PAD`).
- Cada lugar nuevo para caminar entra en `shared/pasos-libres.test.ts`. La ciudad y el huerto se revisaron en el
  navegador con sus buscadores (se llega a los 22 círculos de la ciudad y a todo el huerto).

## 7e. El motor de imagen y la guía visual (13 de noviembre de 2026)

Luis pidió un desarrollo visual profesional («está muy básico, parece muy 2002»). La regla para todo lo visual quedó en
`docs/guia-visual.md` (y en `CLAUDE.md`, para todas las sesiones). Lo primero del motor:
- **La tubería de imagen** (`client/src/games/templo/motor/vista.ts`): todos los mundos 3D dibujan con `Vista`: tono
  ACES, la gradación del juego (luces doradas, sombras un poco azul pizarra, saturación y contraste suaves), viñeta,
  resplandor solo para lo que pasa del blanco (llamas, oro al sol) y, en calidad alta, oclusión ambiental en pantalla
  (GTAO, sin los destellos transparentes). Se probó AgX: dejaba los blancos grises en estas escenas claras.
- **La calidad**: alta (con oclusión y bordes por muestreo múltiple), media (FXAA) y ahorro (sin tubería). Se elige
  sola según el aparato (`calidadDelAparato`) y baja sola si los cuadros por segundo no alcanzan; en la pausa se puede
  fijar (`templo-calidad` en el almacenamiento del navegador).
- **La oclusión horneada** (`GeoBuilder.build`): en las caras de los costados, lo de abajo de cada malla se oscurece un
  poco (hasta 0,5 m), así todo queda asentado también en los teléfonos de ahorro. Los personajes arman con `GeoFigura`,
  sin oclusión.

Lo que sigue del rediseño (en la guía): los personajes de 5,5 a 6 cabezas con animación de oficio, los íconos (fotos 3D
de las cosas e íconos de línea, sin emojis como imagen), los paneles y las tablas de texto con el sistema de diseño, y
más detalle en la arquitectura, la vegetación y el agua.

## 7f. Los personajes con proporciones de verdad (13 de noviembre de 2026)

Las figuras se siguen armando con las medidas de siempre (`characters.ts`: cabeza con centro en 0,97 y radio 0,2) y al
final se **proporcionan** (`proporcionarCuerpo`):
- lo que está sobre el corte del cuello (0,77) —la cabeza, la cara, el pelo y el tocado— se achica alrededor de su
  centro (`K_ADULTO` 0,56, `K_NINO` 0,7), con la coronilla a la misma altura (1,17);
- el cuerpo se estira de los pies al cuello, y el cuello se afina de a poco;
- los brazos se alargan y se afinan (`proporcionarBrazo`) sin tocar la mano ni lo que lleva; el hombro
  (`HOMBRO_Y`) y la mano (`MANO_Y`) salen de la misma regla;
- al sentarse o arrodillarse, el cuerpo baja lo que subió la cadera (`SUBE_CADERA`).
Así quedan de unas 5 cabezas (antes, unas 3) sin cambiar la altura, los pies, los asientos ni las etiquetas de los
nombres. La ropa del mercado se proporciona igual. Las caras ya no llevan las mejillas pintadas. Para algo nuevo que va
sobre el cuerpo: armarlo con las medidas de siempre y pasarlo por `proporcionarCuerpo` (lo de la mano, en `MANO_Y`).

## 7g. Los íconos (13 de noviembre de 2026)

`client/src/games/templo/iconos.tsx`: los emojis ya no son la imagen de las cosas en la pantalla.
- `Ico` dibuja el ícono de un emoji: de línea (lucide, el mismo trazo) para las acciones y los lugares, y propios para
  lo del juego (`IcoGozo`, `IcoLampara`, `IcoPan`, `IcoHarina`, `IcoAceite`, `IcoOveja`, `IcoOlivo`). Si un emoji no
  tiene ícono todavía, se ve el emoji: para agregar uno, una fila en `ICONOS`.
- `ConIcono` cambia el emoji del principio de un texto («🏠 Tu casa») y `Gozo` es la moneda (la llama dorada).
- Nada en forma de cruz: no se usan la espada, la balanza, las estrellitas de cuatro puntas ni los íconos de iglesia o
  del «+»; las espadas cruzadas (⚔️) se dibujan como un escudo.
- Las pantallas dibujan con `Ico` lo escrito («🌾 …»), lo que viene de los datos (`{x.icono}`) y los íconos pasados
  como propiedad. Dentro de un `<option>` va solo el texto. Lo que se arma como texto (los avisos, los toasts) sigue
  con el emoji. Faltan los letreros 3D de los círculos (`tpl-pad`).

## 7h. Las ventanas (13 de noviembre de 2026)

El sistema de diseño de las ventanas vive en `templo.css` (sección «el sistema de diseño de las ventanas»): las
variables (`--tpl-oro`, `--tpl-oro-viejo`, `--tpl-tinta`, `--tpl-cedro`, `--tpl-pergamino`, `--tpl-rapido`,
`--tpl-medio`), el marco doble de oro fino de `.tpl-ventana`, los títulos de sección (`h3` con su filete), las tablas
(encabezado en versalitas de oro viejo, filas alternadas, la fila propia con `aria-current="true"` o
`.tpl-fila-mia`), los botones que se hunden al tocarlos y la pestaña elegida (`aria-pressed`) con brillo. Todo respeta
«reducir el movimiento». Una ventana nueva usa `Card` (`ui.tsx`) y estas piezas.

## 7i. Los escenarios con vida y la animación con resortes (13 de noviembre de 2026)

- **El suelo vivo** (`ciudad/suelo-vivo.ts`): matas de hierba al pie de los muros, en los callejones de atrás de las
  casas, en las orillas de las calles (fuera de los huertitos), al pie del palacio y de la escuela y alrededor de los
  árboles; piedritas; y afuera de los muros, el campo con hierba, matas y piedras. Solo se ve: no choca con nada. La
  hierba va en mallas de instancias por bloques de 40 m (la cámara descarta los que no ve) y se mece en la tarjeta de
  video con `tiempoMateriales`, el mismo reloj del viento de las hojas. Un lugar nuevo con hierba agrega su franja en
  `matasDeLaCiudad`.
- **El polvo en la luz** (`Polvo`, en `ciudad/clima.ts`): motas que brillan con el sol alto; al amanecer y al atardecer
  casi no se ven, y de noche o con lluvia se apagan.
- **Las hortalizas** de las parcelas libres (`hortaliza`, en `ciudad/escenario.ts`): lechuga, cebolla y calabacera con
  sus hojas, sobre lomos de tierra.
- **Los muros**: cornisa y almenas con remate, con colores fijos para no cambiar el azar de lo que se arma después. La
  puerta oriental va en su grupo (`puerta`), entre los ocluyentes: se aclara cuando tapa al jugador.
- **Los letreros 3D** (`three/overlay.ts`): el emoji del principio se cambia por su ícono de línea (`htmlConIcono`, en
  `iconos.tsx`). Las novedades también se dibujan con `ConIcono`.
- **La animación con resortes** (`computePose`, en `three/characters.ts`): `inercia` lleva dos resortes un poco blandos
  (inclinarse al arrancar o frenar y ladearse en las curvas); el cuerpo gira un poco con cada paso (`twist`), los brazos
  van un poco detrás del paso, y en quietud la respiración es más pausada y el peso pasa de un pie al otro.

## 7j. Caras, manos, pliegues y agua (14 de noviembre de 2026)

- **La cara** (`face` y la cara de `figureParts`, en `three/characters.ts`): ojos almendrados con su brillo, la nariz
  fina y la boca, un arco chico que sonríe apenas (`BOCA`). La barba la tapa en Azarías y en el rey.
- **Las manos**: la palma un poco aplanada y el pulgar adelante (`manoPueblo` y los brazos de las figuras).
- **Los pliegues** (`conPliegues`): la tela de un torno se abomba hacia afuera cerca del ruedo, nunca hacia adentro (así
  no asoma lo que va debajo). La túnica y el manto del mercado, con sus franjas, su orla y sus bordes, pasan por la misma
  función con los mismos números, y la orla sigue a la tela.
- **El agua** (`DETALLE_AGUA` y `ondasAgua` en `three/builder.ts`): lo que el material reconoce como agua y está
  acostado tiene ondas que se mueven, el reflejo del cielo (más fuerte a ras del agua) y el destello del sol. El mar de
  bronce tiene su propio material y lleva las mismas ondas (`conOndas`). Un agua nueva usa el color `C.agua`.
- **El polvo en la luz** también en el templo (`world.ts`) y en la casa por dentro (`casa/mundo-casa.ts`, en un radio
  chico y con menos motas), con el tamaño que se le da a `Polvo`.

## 7k. La ropa que se mueve, el enlosado y la luz de los fuegos (14 de noviembre de 2026)

- **La tela que se mueve** (`telaMueve` y la tela de `computePose`, en `three/characters.ts`): un resorte blando por
  persona (en `inercia`) lleva el ruedo. Se queda atrás al andar, pasa de largo al frenar, se abre en las curvas y el
  giro del cuerpo lo deja un poco atrás. Abajo de las rodillas, la pierna que avanza empuja la tela de adelante.
  - El corrimiento depende solo de la altura, así todas las capas (la túnica, el manto, la orla, las campanillas) se
    corren juntas y ninguna atraviesa a la otra. No hizo falta partir la malla.
  - El pueblo lo lleva en el atributo `tela` de cada persona; los personajes con malla propia, en su uniforme `uTela`
    (cada uno tiene su material de ropa y su oro).
- **El enlosado** (`tiles`, en `three/structures.ts`): losas de largos distintos en hileras trabadas, con bisel, tono e
  inclinación propios y la junta más sucia. Con `tono(x, z)` el piso de los atrios tiene la sombra junto a los muros y a
  la casa de Jehová y el camino gastado (`tonoAtrios`). El azar compartido avanza como antes (lo demás no cambia).
- **La luz de los fuegos** (`three/luces.ts`): de noche las antorchas y los braseros alumbran el piso, los muros y a la
  gente con luz tibia que titila. Es una cuenta dentro de los materiales (`conFuegos`), no luces de three. Hay hasta 12
  fuegos, los más cercanos a la cámara, y cada uno solo dentro de su atrio (no pasa los muros ni la fachada). Al salir
  del templo se apagan (`apagarFuegos`).

## 7l. La casa por dentro: su luz y su piso (14 de noviembre de 2026)

- **La luz de las lámparas** (`casa/mundo-casa.ts`, con `three/luces.ts`): cada llama (las lámparas de las paredes, el
  horno, las lámparas y el brasero de los muebles) alumbra su cuarto y solo su piso. Antes eran cuatro luces de verdad
  que seguían a las llamas más cercanas; ahora alumbran todas las que se ven (hasta 12) y cuesta menos.
  - Cada fuego tiene su alcance (una lamparita llega a unos 4,6 m; el brasero, a 5,6) y las alturas donde alumbra
    (`alto`), para que la lámpara del aposento alto no alumbre el piso de abajo.
  - Las fotos de los íconos (`vistas3d.ts`) y el muñeco del probador se dibujan sin los fuegos del lugar (`sinFuegos`).
- **El piso**: la casa de piedra (y los edificios de piedra) tiene losas (`tiles`) en los cuartos con techo y el patio
  empedrado; el adobe, la tienda y el terrado, tierra apisonada o yeso con manchas suaves (`pisoConTono`). Todo con la
  sombra junto a los muros altos y bajos (no en las aberturas), la escalera y el horno (`tonoPiso`).
- **La sombra de contacto de los muebles** (`sombraDeMueble`): un rectángulo suave bajo cada mueble; las esteras y las
  alfombras (capa 0) no la llevan.
- En el material compartido, la «tela» acostada (la tierra de un piso, una alfombra) ya casi no tiene relieve: con la luz
  baja de una lámpara se veía ondulada como arena.

## 7m. El Lugar Santo por dentro (14 de noviembre de 2026)

- **Las paredes** (`carve`, en `three/structures.ts`): tableros enmarcados, cada uno con su marco aparte (no hay líneas
  que se crucen). El fondo es más oscuro (`FONDO`) y la talla en oro claro (`TALLA`): querubines, palmeras con una copa
  de nueve hojas que suben y caen (nada en forma de cruz) y flores abiertas. Abajo va el zócalo y arriba el friso con
  flores. Antes era oro sobre oro y no se leía.
- **El piso de oro**: láminas de oro pulido (`tiles`, armado con `sinGastarAzar` para no cambiar el azar del templo), y
  el metal acostado tiene menos ruido y relieve en el material compartido (antes parecía papel arrugado).
- **La penumbra** (`ponerTecho`, en `three/luces.ts`): dentro de la casa de Jehová la luz del cielo baja a un tercio. El
  sol que entra de lado y las lámparas siguen iguales, y por la puerta la luz entra de a poco. El techo (`techoMeshes`)
  se aclara al entrar como los muros, pero sigue dando sombra.

## 7n. El aula y el estudio (14 de noviembre de 2026)

- **El aula** (`aula/escena.ts`):
  - las lámparas alumbran con la luz de los fuegos (antes, una luz de three por lámpara); `pintar` las pone justo antes
    de dibujar y las quita después;
  - el piso: losas trabadas (`tiles`) en la cámara, tierra apisonada (`pisoConTono`) en la escuela y tablas en el
    palacio, con la sombra junto a los muros;
  - cada banco lleva su sombra de contacto (`sombraDeContacto`, ahora en `three/luces.ts`, la misma de los muebles).
- **La luz de cada mundo vale solo para su dibujo**: la casa (y cada edificio) se sigue dibujando detrás del aula, y el
  aula recibía la luz de sus lámparas. Ahora el templo, la casa y el aula ponen sus fuegos (y el templo su sombra de
  techo) justo antes de dibujarse y los quitan después.
- **Los muros de cerca**: el relieve de la piedra y del revoque baja de cerca (a un tercio a 5 m) y vuelve entero a la
  distancia de la ciudad. Los fuegos alumbran con una normal más suave (`NORMAL_FUEGO`): una lámpara pegada a un muro le
  da de costado, y el revoque se veía arrugado.
- **El estudio** del concurso (`estudio/estudio-sabio.ts`): las siete columnas con estrías, collarín y basa doble. Desde el 26-dic
  ese estudio de código ya no existe: es pintado y se mueve (`estudio/EstudioPintado.tsx`, `docs/arte-de-los-juegos.md`).

## 7o. El huerto, más vivo (14 de noviembre de 2026)

- **Lo sembrado se mece** (`matteMatViento`, en `three/builder.ts`, con `mallaViento` en `casa/huerto3d.ts`): el material
  de siempre más el viento, que crece con el alto de la planta (el pie queda quieto) y trae ráfagas.
- **Los surcos** (`tierraDelSurco`): un corte con dos lomos redondeados y la hondonada más oscura, que corre a lo largo
  del surco con los extremos redondeados y el lomo que sube y baja (sin azar: lo sembrado sale igual que antes). Sin arar,
  un lomo bajo y duro. Los charcos quedan en la hondonada.
- **El suelo de una pieza** (`pisoConTono`, que ahora acepta un color por punto): el campo labrado pasa suave a los
  caminos y a la hierba, con la sombra junto al cerco, al muro, al pozo y al granero.
- **La hierba con viento** (`hierbaCon`, en `ciudad/suelo-vivo.ts`): la misma de la ciudad, al pie del cerco, del muro y
  de los árboles, con su propio azar (el cerco y los olivos salen igual que antes).
- **La luz de la puerta**: de noche la luz de la casa alumbra el campo cercano (un fuego que vale solo para el dibujo del
  huerto).

## 7p. Banderas y toldos con viento (14 de noviembre de 2026)

- **Las telas con viento** (`three/telas.ts`, con `matteMatTela` en `three/builder.ts`): cada paño se arma en cuadritos y
  el viento lo mece en la tarjeta: más cuanto más lejos de donde está atado, con ondas y ráfagas, por las dos caras.
  - `pano(amarre, eje, largo, alto, color, "asta" | "arriba", { orla, punta, viento })`: la bandera atada al asta, el
    estandarte colgado de una vara o de un muro (con `viento` bajo, para que no se meta en la pared) y el banderín.
  - `toldo(centro, eje, largo, ancho, color)`: el paño tendido sobre postes, que cuelga un poco y se mece en el medio.
- **Dónde**: las banderas de las tribus y los banderines de la portada del patio (con su cuerda), los estandartes de las
  doce tribus del templo, los del rey en el palacio, los del pórtico de la escuela de la sabiduría, los de los barrios,
  el toldo de la mesa de juegos y el del púlpito en la plaza de fiesta (capítulos y Pascua).
- **El patio**: el empedrado con la sombra junto a los muros (no en la puerta). **El campamento asirio**: las fogatas
  titilan de noche.

## 7q. El mercado: toldos de franjas y puestos (14 de noviembre de 2026)

- **Los toldos** (`Telas.toldo`, en `three/telas.ts`):
  - pueden ser de franjas (varios colores, de unos 30 cm cada una);
  - pueden bajar hacia un lado (`caida` y `bajo`) y llevar en el borde bajo un faldón con dientes (`faldon`), del color de
    cada franja;
  - todo toldo da sombra: una copia quieta, 10 cm más abajo, que no se ve y solo tapa el sol (`soloSombra`). Así la tela
    que se mueve no se hace sombra a sí misma. También la dan los del patio de los juegos y el del púlpito.
- **Los puestos del mercado** (`buildPlaza`, en `ciudad/escenario.ts`):
  - cada uno con su toldo de franjas, alto atrás y más bajo hacia la plaza, y sus palos con perilla;
  - el mostrador de tabla sobre caballetes, con un estante abajo, un paño al frente con su orla (el viento apenas lo
    mueve) y su sombra de contacto;
  - la mercancía nueva: brotes de olivo y sacos de semilla (el sembrador), cuencos apilados (el alfarero), rollos de tela
    y mantos colgados de una vara que se mecen (el tejedor), las especias en sus cuencos, las pesas y los sacos atados
    (el mercader);
  - lo nuevo va con colores fijos: el azar compartido se gasta como antes y el resto de la ciudad queda igual.
- **El enlosado de la plaza**: más oscuro junto al pozo (la piedra mojada) y delante de los puestos.
- **El toldo de colores de las casas** (el adorno `toldo`): de tela con viento y con sombra. Cada casa arma sus telas en
  sus medidas y `Telas.juntar` las lleva a su lugar (cada casa ondea a su tiempo). La foto de la tienda también lo trae.

## 7r. Las casas de los barrios, de piedra y de barro (14 de noviembre de 2026)

- **Los muros** (`ciudad/muros-casa.ts`, nuevo): se arman a mano, cara por cara, en una sola geometría y con su propio
  azar (`azarDe`), así el azar de la ciudad se gasta igual que antes y lo demás queda igual.
  - `sillares`: hiladas con las juntas trabadas, cada piedra con su bisel arriba y abajo y su tono (unas más gastadas,
    otras repuestas, unas más doradas), y las esquinas trabadas con la cara de al lado (una piedra larga y una corta,
    alternadas). Los huecos (puertas, ventanas, marcos) parten las hiladas.
  - `revoque`: el barro con sus manchas (`manchasDeMuro`: el pie salpicado, lo alto gastado y los chorros de la lluvia),
    lomas suaves de barro hecho a mano y, donde se cayó, los ladrillos (más adentro, con el canto del revoque).
- **Cada casa** (`casaLocal`, en `ciudad/escenario.ts`):
  - la tienda: dos paños de pelo de cabra a franjas (`Telas.toldo` con `cuelga` y `franja`), la falda de atrás y el
    alero de adelante, y los costados de tela;
  - la casa de adobe: zócalo de piedras de campo, revoque, las puntas de las vigas adelante y atrás (no detrás de la
    alfombra ni junto al desagüe), el dintel de madera de la puerta y de la ventana, el alféizar de tabla y el pretil
    redondeado. Va con `matteMatLiso` (el revoque cae como tela en el sombreador, y su relieve fino lo arrugaba con el
    sol rasante);
  - la casa de piedra: sillares con zócalo, jambas y dintel de piedra clara en la puerta (el dintel termina en una junta
    de hilada), la ventana con alféizar, dintel, jambas y celosía de varas derechas, la cornisa, el pretil de una hilada
    con su albardilla y, en la de nivel 2, la trampilla del terrado. El aposento alto, de sillares como la casa;
  - todas: el terrado de barro apisonado (`terradoDeCasa`, liso y más oscuro junto al pretil), el rodillo de piedra en
    algunas, la puerta de tablas con su aldaba (`puertaDeTablas`; los clavos en hileras, nada que se cruce) y el umbral.
- **La sombra de contacto** de todas las casas de un barrio (y de la calle de los siervos) va en una sola malla
  (`sombrasDeContacto`, en `three/luces.ts`).
- **Lo que pesa**: unos 5.700 vértices por casa (el doble que antes) y un barrio entero se arma en unos 70 ms. Por eso
  las juntas derechas no llevan bisel (se distinguen por el tono) y las grillas del revoque y del terrado son gruesas.

## 7s. La muralla, el palacio y la plaza, de piedra labrada (14 de noviembre de 2026)

- **La almohadilla** (`sillares` con `almohadilla: { alto, margen }`, en `ciudad/muros-casa.ts`): la cara de la piedra
  levantada en el medio, con un margen labrado alrededor, como las piedras grandes de los muros de Jerusalén.
- **La muralla** (`muro`, `caraDeMuralla` y `torreDeSillares`, en `ciudad/escenario.ts`):
  - por dentro (lo que mira a la ciudad), sillares grandes con un zócalo de piedras almohadilladas y las manchas de la
    lluvia; por fuera queda de piedra lisa (casi no se ve) y la hilera oscura de abajo va solo por fuera;
  - las hiladas son las mismas en todos los tramos (`HILADAS_MURALLA`), así se siguen de uno a otro y en las torres;
  - las torres de las esquinas y las de la puerta oriental, de sillares por los cuatro lados (la tronera en la cara de
    adentro); el arco del paso, de sillares por las dos caras;
  - el fondo de las juntas, un plano del color del mortero (`morteroDeCara`).
- **El muro que se reconstruye** (`construirMuroCaido`): los tramos levantados, de piedra nueva labrada por dentro (cada
  tramo con sus piedras, como en Nehemías 3), y el tramo en obra, labrado hasta donde llega.
- **El palacio** (`buildPalacio`): piedras grandes y costosas, almohadilladas, de hasta tres metros (1 Reyes 7:9-10), en
  sus tres hileras de colores y la de arriba, con la hilera de vigas de cedro (con sus puntas en el frente), la
  albardilla sobre los muros, las ventanas en tres hileras con marco de piedra (ya no tapan la puerta) y la puerta entre
  jambas y bajo su dintel; el pórtico del trono, también almohadillado. `blockWall` se sigue llamando sin usar lo que arma,
  solo para gastar el azar del templo como antes.
- **La cámara de los sacerdotes y la casa de la sabiduría**: sillares como las casas de piedra, con el remate de cornisa,
  pretil y terrado (`remateDeSillares`), y las puertas entre jambas. **La escuela de los profetas**: su zócalo de piedras.
- **Lo que pesa**: la muralla entera, unos 87 mil vértices (el zócalo es de una sola hilada de piedras grandes).

## 7t. El dominó, como en la mesa de verdad (14 de noviembre de 2026)

Pedido de Luis: los juegos de mesa más profesionales, empezando por el dominó, que quiere jugar con sus amigos («unas
fichas que ni se entienden cómo caen en la mesa»). Se siguió lo que hacen los juegos de dominó más jugados: la fila
crece desde la primera ficha hacia las dos puntas, los dobles van atravesados, las dos puntas siempre a la vista, una
señal clara de qué ficha casa y dónde, y la mano en fila abajo.

- **Dónde va cada ficha** (`shared/mesa/domino-cadena.ts`, nuevo, con `shared/mesa-domino-cadena.test.ts`):
  - la primera ficha (la de número más chico) va en el medio y la fila crece hacia los dos lados;
  - al llegar a la orilla (`limite`, en medias fichas) la fila dobla: una ficha parada en la esquina y otra que vuelve,
    y sigue en el renglón de abajo (la punta derecha) o de arriba (la izquierda). Los dobles van atravesados (en la
    esquina, acostados), aunque se pasen un poco de la orilla: así los renglones quedan siempre a la misma distancia;
  - `dondeIria` da el lugar exacto de una ficha antes de ponerla (su sombra) y `mitadLibre`, la mitad libre de cada punta;
  - la prueba arma 400 manos al azar en mesas de todo ancho: ninguna ficha pisa a otra, las vecinas casan donde se
    tocan, una ficha nueva no mueve a las demás y la sombra queda justo donde va la ficha.
- **La pantalla** (`mesa/Domino.tsx`):
  - la mesa es un solo dibujo (SVG) en medias fichas, con el paño y el borde de madera. Se aleja suave para que entre
    toda la fila (`useCajaSuave`) y el ancho de cada renglón sale de la forma de la mesa (en el teléfono, más angosto);
  - las fichas de marfil, con los puntos hundidos y el perno de bronce; la sombra y el canto, siempre abajo a la
    derecha (como da la luz) aunque la ficha vaya parada; la recién puesta llega desde quien la jugó, con su brillo;
  - cuando te toca, laten las puntas donde puedes jugar. Si la ficha casa en las dos, su sombra aparece en cada punta y
    se toca para ponerla (quedan también los botones de cada punta);
  - los demás arriba, con su color, sus fichas boca abajo y su globito («¡Paso!», «Robó»); mi mano en un atril de madera.

## 7u. Piezas de ajedrez de torneo y cartas impresas (14 de noviembre de 2026)

- **Las piezas del ajedrez** (`mesa/piezas-ajedrez.tsx`): la silueta clásica de las piezas de torneo (la base de dos
  escalones, el cuello con su anillo y la cabeza de cada una), el contorno más fino, el degradado de marfil o de ébano y un
  brillo fino en el lado iluminado. La caja del dibujo se recortó (`viewBox="9 3 82 93"`) para que llenen la casilla. El
  rey sigue con su corona de arcos y su perla (nada con forma de cruz); el caballo tiene su crin, su ojo y su nariz.
- **Los tableros**: el ajedrez y las damas llegan a 32rem y el cuatro en raya a 30rem en la computadora.
- **Las cartas** (`mesa/Carta.tsx`): la de la lotería, con el número en su sello de color, un filo fino por dentro del
  marco y el brillo del cartón; el dorso, con un tejido de rombos, el marco de oro con un arquito en cada esquina y el
  brillo del barniz.

## 7v. El monte del templo y la plaza (14 de noviembre de 2026)

- **El monte del templo** (`buildMonte`, en `ciudad/escenario.ts`): los muros de contención, por fuera, son de sillares
  grandes almohadillados (de hasta 3,4 m, en cuatro hiladas, con el zócalo más oscuro y las manchas de la lluvia), con
  el núcleo del color del mortero y la cornisa de piedra clara arriba. `blockWall` se sigue llamando sin usar lo que arma,
  para gastar el azar del templo como antes. La escalinata: el canto de cada escalón un poco salido y la albardilla de
  cada tramo de baranda.
- **El pozo**: el brocal de dos hiladas de piedras trabadas alrededor (con su propio azar), la piedra del borde, el torno
  de poste a poste con la soga enrollada, la manivela, la soga y el cubo colgando.
- **El púlpito de Esdras** (Nehemías 8:4): las tablas marcadas en sus costados y una baranda de postes, abierta donde
  llegan las gradas.
- **Los barrios de lejos** (`construirAreaSilueta`): cada casa tiene su puerta y su ventana oscuras en el frente, donde
  las tiene la casa de cerca.

## 7w. Las escaleras y las damas chinas, como las de verdad (14 de noviembre de 2026)

- **Las escaleras de Jacob** (`mesa/EscalerasUI.tsx`): el marco de madera con su canto y la franja de la salida abajo
  (cada jugador espera en su hoyo, con `salida(a)`; antes las fichas quedaban medio afuera del tablero). Las losas son
  de mosaico (crema y cuatro colores claros en diagonal) con su canto de luz y sombra, y los números con un halo claro.
  Las escaleras: largueros de madera dorada con su canto oscuro y su luz, los peldaños y la sombra en las losas. Las
  serpientes (`cuerpoSerpiente`): el cuerpo con su grosor (ancho detrás de la cabeza y fino hasta la punta de la cola),
  los anillos oscuros medidos por lo largo, el lomo con luz, la sombra y la cabeza con ojos de pupila alargada, narices
  y lengua. La ficha del que tira tiene un anillo dorado que late.
- **Las damas chinas** (`mesa/DamasChinasUI.tsx`): la estrella es un solo contorno de 12 vértices (`ESTRELLA`, las 6
  puntas y los 6 rincones a R/√3), con la veta de la madera recortada adentro, el canto (oscuro afuera y con luz adentro)
  y su sombra en la mesa. Cada hoyo está taladrado (oscuro arriba, con luz en la pared de abajo) y las canicas
  (`Canica`) son de vidrio: el color con su hondura, el ojo de color adentro, la luz que pasa abajo y el brillo arriba.
- `tono(color, f)` en `mesa/vida.tsx` aclara u oscurece un color de los tableros (para luces, sombras y anillos).

## 7x. Los campos de afuera cambian con el año (15 de noviembre de 2026)

- **Los campos** (`ciudad/campos.ts`): parcelas de trigo y de cebada en terrazas al norte, al sur y al poniente de la
  ciudad (como el valle de Refaim, Isaías 17:5), donde antes solo había matas del campo. Cada terraza tiene su murete
  de piedra seca al borde de afuera, y la del medio de cada lado, su torre de guarda con la enramada arriba (Isaías 5:2;
  1:8). Las parcelas no caen sobre las casas de las laderas (`CASAS_DE_AFUERA`, que arma `buildRelleno`), y el suelo
  vivo no pone matas ni piedras dentro de ellas (`enCampo`).
- **Con la estación** (`Campos.setEstacion`, desde `conElAnio` en `mundo.ts`): la tierra arada en la siembra; el brote
  verde en hileras en el invierno; en la siega de la cebada, la cebada madura (dorada pálida) y el trigo verde y alto; en
  la siega del trigo, el trigo dorado y la cebada segada, con su rastrojo y sus gavillas; en el verano, el rastrojo con
  las gavillas del trigo; y en la cosecha, el rastrojo seco. La mies es una malla por cultivo que se alza en la tarjeta
  de video (alto y colores uniformes): cambiar de estación no arma nada. Arriba, las olas del viento, el grano y las
  espigas que brillan; los costados son los tallos, y el borde de arriba, un serrucho de espigas.
- **Los frutos de las casas** (las uvas de la parra y del emparrado, los higos de la higuera) van en la malla «frutos»
  de cada barrio, que solo se ve en el verano y en la cosecha (`verFrutos`).
- **La memoria**: el paño marca con líneas punteadas los dos lugares donde se abren las cartas.

## 7y. El dominó cabe en el teléfono (15 de noviembre de 2026)

- **La mesa se acomoda a la ventana** (`useAltoMesa`, en `mesa/Domino.tsx`): el alto del paño es lo que queda de la
  ventana que se desplaza (la del patio; si no hay, la página) desde donde empieza la mesa, menos la mano (entre 12 y
  27 rem). En el teléfono, la ventana del patio es más baja que la pantalla: así la mesa y la mano se ven juntas.
- **La mano**: en el teléfono, las fichas se achican para que las siete quepan en una fila del atril; y si la ventana
  no alcanza, el atril se queda pegado abajo (`sticky`), encima de la mesa, siempre a la vista.
- **Los rivales**, en el teléfono, en una sola fila: la inicial de color, el nombre, una ficha y cuántas le quedan; el
  compañero, con un anillo verde (en la pantalla ancha sigue la tira de fichas y la etiqueta «compañero»).
- **El marco de la mesa** (`mesa/index.tsx`) no repite la lista de asientos en los juegos que ya muestran a cada
  jugador con lo suyo (`MUESTRAN_ASIENTOS`: el dominó); la lista queda para los lectores de pantalla.

## 7z. La lotería, la generala y las escaleras en el teléfono (15 de noviembre de 2026)

Probadas en la ventana de verdad del patio en el teléfono (375 × 812), con compañeros de la computadora:
- **La lotería** (`mesa/LoteriaUI.tsx`): los jugadores van en una sola fila que se desliza de lado. El cantor es más
  compacto (la carta más chica y el versículo en tres renglones). Al bajar a la tabla, cuando se ve menos de la mitad
  del cantor, aparece arriba una barrita con la carta que se cantó (`loteria-barrita`, de alto cero: no mueve nada). El
  botón «¡Lotería!» es hijo de la cuadrícula: en el teléfono queda al final y pegado abajo; en la pantalla ancha, debajo
  del cantor.
- **La generala** (`mesa/GeneralaUI.tsx`): el tamaño de los dados sale del ancho del paño (entre 34 y 50): los cinco
  caben sin salirse por las orillas.
- **Las escaleras** (`mesa/EscalerasUI.tsx`): el dado, el aviso y el botón van en una barra pegada abajo en el teléfono
  (`escaleras-dado`); en la pantalla ancha, a la derecha del tablero, con la lección justo debajo (`grid-rows-[auto_1fr]`).
- **Un error que ya estaba**: en el teléfono, la tira de las cartas que ya salieron ensanchaba la columna (la columna
  implícita de una cuadrícula crece con lo más ancho de adentro) y el cantor se salía por la orilla. Las cuadrículas de
  la lotería, la generala, las escaleras y «Dibuja y adivina» tienen ahora su columna `minmax(0,1fr)`.
- `useAngosto()` en `mesa/vida.tsx`: si la pantalla es angosta (menos de 768 px).
- **La fila de los jugadores** en todos los juegos de grupo (generala, escaleras, damas chinas, memoria, «Basta» y
  «Dibuja y adivina»; la lotería ya la tenía): en el teléfono, una sola fila que se desliza de lado (`*:shrink-0`,
  `max-md:flex-nowrap`), con el reloj y el sonido fijos a la derecha. Con seis jugadores, la estrella de las damas
  chinas entra entera en la ventana del patio.

## 7aa. Las casas, los utensilios y la luz, de nuevo (27 de diciembre de 2026)

Luis pidió que Jerusalén se viera como un juego profesional: piedra, madera, barro, telas y sol de verdad, sin cambiar cómo
se juega. Se rehízo el aspecto; las reglas, los lugares y lo que cada quien ganó siguen igual.

- **Los materiales pintados** (`three/pinturas.ts`) y **las hojas** (`three/follaje.ts`): ver `docs/arte-de-los-juegos.md`.
- **Las casas** (`ciudad/casas3d.ts`): muros de piedra a mano o de adobe con paja, pretiles, toldos desteñidos, parras,
  cortinas, puertas con herrajes y terrazas donde se vive (tapetes, almohadones, ropa tendida, higos al sol). Lo que cada quien
  compró sigue en su lugar.
- **Los utensilios** (`ciudad/piezas.ts`): cántaros torneados con sus asas, cestas con su carga, sacos, leña, candiles,
  hornos, brocales y ovejas con vellón.
- **La plaza, el pozo y el mercado** (`ciudad/plaza3d.ts`), **el patio de los juegos** (`ciudad/patio3d.ts`), **las casas de
  junto a los muros** (`ciudad/casa-vecina.ts`), **el palacio, la escuela, la cámara y la casa de la sabiduría** (en
  `ciudad/escenario.ts`), **las torres, el conducto y el estanque de Siloé** (`ciudad/capitulos3d.ts`) y **la Pascua**
  (`ciudad/pascua3d.ts`).
- **El huerto** (`casa/huerto-escena.ts` y `casa/huerto3d.ts`): surcos con lomo, matas y mieses que crecen por etapas, el pozo
  con su torno, el granero y la era.
- **La luz** (`luzDeLaHora`, en `three/luces.ts`) es la misma en la ciudad, el templo y el huerto. De noche, las antorchas y los
  braseros alumbran lo que tienen cerca. Con lluvia el piso se moja.
- **Nada tapa a quien juega**: antes la casa entera se volvía transparente; ahora se abre un hueco redondo (`three/hueco.ts`).

## 7ab. El templo por dentro, la música y los sonidos de fondo (27 de diciembre de 2026)

La segunda parte del pedido de Luis: «los utensilios, todos los demás detalles, hasta las bandas sonoras».

- **El templo** (`three/structures.ts`): el Lugar Santo con su piso de oro, el candelero, la mesa de los panes y el altar del
  incienso; el velo, los querubines con alas de plumas y el arca; las columnas Jaquín y Boaz; las paredes de oro talladas de
  palmeras, flores y querubines; las ventanas con celosía; las diez basas, con querubines y palmeras en sus tableros (1 Reyes
  7:29, 36); el coro, el lugar de la enseñanza, las cámaras, los toldos y el corral.
  - **Lo que tapa la vista desde adentro** (`alFrente`: las columnas y las hojas de la puerta) se quita al pasar la puerta. En el
    pórtico se queda: si la puerta está cerrada, se tiene que ver.
  - **Nada que parezca una cruz:** las tablitas de las ventanas van solo hacia arriba, y ninguna franja pasa por delante de ellas.
  - Los montones de los diezmos crecen (solo el grano) hasta donde no tapan el círculo donde se entregan.
- **El cielo** (`buildSky`): las nubes están pintadas en el mismo cielo, se mueven despacio, toman la luz del lado del sol y se
  cierran cuando llueve (`cubierto`). Antes eran unas bolas con caras planas.
- **El humo del altar** (`Fx.columna`): una columna ancha que sube y se abre, se ve de día y de noche.
- **La piedra es piedra** (`tonoDe` en `three/pinturas.ts`): al variar el tono de una piedra, se recuerda de qué color salió. Antes,
  una de cada veinte piedras claras tomaba la pintura de la tela.
- **La música**: piezas nuevas para casi todos los lugares, compuestas como las de la sección 7d. En cada lugar quedaron las
  mejores, nuevas o de antes.
- **Los sonidos de fondo** (`ambiente.ts`): grabaciones propias de 20 segundos que dan la vuelta sin que se note, en
  `client/public/arte-juegos/v1/jerusalen/sonidos/`. Pájaros, grillos, mercado, pueblo, artesanos, niños, agua, fuego, viento,
  rebaño, el horno de la casa y la lluvia; y sueltos, el gallo del amanecer y el búho.
  - Cada mundo pide su **mezcla** con una cuenta pura (`mezclaDeCiudad`, `mezclaDelTemplo`, `mezclaDeCasa`, `mezclaDelHuerto`)
    según el lugar, la hora, la gente y la lluvia. Antes solo la ciudad y el templo tenían fondo, y era ruido filtrado.
  - Solo baja lo que se va a oír, y lo que se calla un rato deja de gastar. Con la radio puesta, el fondo baja. El gallo y el búho
    bajan durante la noche, para que el gallo cante desde el primer amanecer.
  - La naturaleza está hecha con cuentas (silbidos, burbujas, chasquidos) y el gentío, con voces de OmniVoice mezcladas de lejos:
    no se entiende ninguna palabra.
  - **Agregar uno:** el archivo `fondo-<nombre>.m4a` trae la vuelta entera y un segundo más; se suma a `FONDOS` con sus segundos
    y se usa en alguna mezcla. La prueba `shared/ambiente.test.ts` comprueba que exista.

## 7ac. El fuego y el humo de verdad (27 de diciembre de 2026)

Hasta aquí el fuego era un puñado de bolas de luz. Ahora arde.

- **Las llamas** (`three/llamas.ts`): lenguas que suben, se doblan y se afilan, con sus brasas y su resplandor. Todas las de un
  lugar son un solo dibujo.
  - **Las que cambian** (el altar, los braseros y las antorchas del templo, el incienso, el horno de los panes) se ponen en cada
    cuadro con `fx.flame` y `fx.fire`.
  - **Las que van con una pieza** (los candiles, las lámparas de pared, los hornos, las fogatas, el fogón y el brasero de la casa,
    los candeleros del aula) se apuntan con `lumbre(...)` al armarla y salen en `mallaDeLuz(...)`: si la pieza se mueve o se copia,
    su llama va con ella.
  - Un toque atraviesa la llama, para no elegir un mueble por tocar cerca de su lámpara.
- **El humo** (`three/fx.ts`): copos con su propia forma, que giran y toman la luz de la hora (`setLuz`): claro de día, oscuro de
  noche.
- **La luz en las paredes** tiene un tope: junto a una antorcha, el muro se tiñe y no se quema.
- **Las fogatas de los peregrinos** (`construirTiendas`, en `ciudad/pascua3d.ts`) van delante de sus tiendas, que abren hacia la
  ciudad: de noche se ven desde la puerta. Ninguna tienda cae sobre una casita, sobre otra tienda ni sobre un olivo, y ninguna
  fogata queda bajo una copa (`OLIVOS_DE_AFUERA`, en `ciudad/escenario.ts`).
- **Las fotos del mercado** muestran cada mueble con su llama (`sobreVacio`), y las piedras sueltas son guijarros gastados
  (`guijarro`, en `ciudad/piezas.ts`).

## 7ad. El templo abandonado (27 de diciembre de 2026)

Lo primero que ve quien empieza es el templo que Acaz dejó cerrado. Antes eran cajas y piedritas; ahora es el mismo templo que
va a levantar, roto y viejo.

- **Las ruinas** (`three/ruinas.ts`) salen de las mismas piezas que lo restaurado: el altar, el mar o el horno son los de
  siempre, con lo que les falta. Al restaurar un lugar se reconoce lo que era.
  - `vieja(m, que, armar)` envejece lo que se arma adentro (`piedra`, `bronce`, `madera`, `barro`): el polvo cae sobre lo que
    quedó mirando hacia arriba, el bronce se pone verde y la madera, gris.
  - `sillarRoto`, `maderoRoto`, `cascaron`, `vasijaRota`: piezas quebradas con su cara de adentro. `escombros`, `techoCaido`,
    `cuartoEnRuinas` y `columnaCaida` las juntan. `mantoDeTierra` y `maleza` ponen la tierra y el monte (pasto y cardos).
  - **Lo caído cae hacia un mismo lado**: cada montón tiene su rumbo y las tablas se abren en abanico. Dos maderos atravesados
    parecen una cruz.
- **Lo que cuenta la Biblia se ve**: Acaz cortó los tableros de las basas, les quitó las fuentes y bajó el mar de sobre los
  bueyes a un suelo de piedra (2 Reyes 16:17). Por eso las diez basas se restauran con el mar.
- **Lo que nunca estuvo en ruinas, también nuevo**: las torres de las puertas (hiladas de piedra, cornisa y almenas), las
  antorchas, el borde de los muros, la tarima del diezmo y la fuente del gozo, con su agua y sus perlas de luz.
- **La puerta cerrada se aclara** cuando tapa a quien se acerca por dentro (`updateFade`): el primer círculo del juego está justo
  detrás de ella, y en el teléfono no se veía. La tierra tampoco tapa ningún círculo: donde va uno, está pisada (`sinPisar`).
- **El montón de gozo se ve siempre**: three lo medía una sola vez, vacío, y lo escondía según hacia dónde mirara la cámara. Toda
  malla de copias (`InstancedMesh`) que empieza en cero lleva `frustumCulled = false`.
- El templo que se ve desde la ciudad se arma sin ruinas (`conRuinas`).

## 8. Lo que sigue (la fase final de Jerusalén en línea)

Ya hecho (noviembre de 2026): el calendario real, el encargo de la fiesta, la ropa de cada tiempo, el
pronóstico, «Mientras no estabas» con lo que hizo tu barrio, tu casa y la ciudad, el regalo de regreso (con el
mejor vestido), los pétalos de almendro, las lámparas de fiesta, los mentores para los que llegan y los dichos de los
ancianos (las colecciones visibles quedan completas con el álbum).

Ya hecho también (15 de noviembre de 2026): **más vida por estación**, con los campos de afuera que cambian con el
año y las uvas de las parras en el verano y la cosecha (sección 7x).

Lo que queda:
1. **Contenido que se renueva**: preguntas, estudios y cátedras por entregas (también dichos nuevos al final de
   `DICHOS`).
2. **Una historia para la temporada 4 y las que siguen** (`PROGRAMA` en `shared/capitulos.ts`; la de la temporada 3,
   los quince años de Ezequías, ya está). Mientras no haya otra, se turnan las tres.

Con eso Jerusalén en línea queda completa y lista para que los próximos juegos del ministerio usen la misma base
(cuentas, gozo, calendario y avisos).

## 9. El patio de los juegos (jugar en grupo)

Pedido de Luis (12 de noviembre de 2026): jugó «¿Quién es sabio?» con un amigo y quiere muchas más cosas para hacer en
línea, de verdad y en grupo, para conectarse con los amigos de la iglesia. Archivos: `shared/juegos-grupo.ts` (reglas),
`server/juegos-grupo.ts` (salas y juegos), `server/juegos-grupo-banco.ts` (solo servidor), `JuegosGrupoUI.tsx`,
`juegos-red.ts` y `ciudad/patio3d.ts`.

**El lugar.** En la franja del norte de la ciudad, entre el barrio de la puerta de las Ovejas y el muro norte (`PATIO`):
un patio empedrado con muros bajos, una portada con banderines, las banderas de cuatro tribus (cada una en un solo
palo, nada con forma de cruz), bancos, una grada, la mesa de los juegos con su toldo (su círculo abre el patio), la
cantera y el tramo del muro. Niños que juegan (Zacarías 8:5). Se llega con «Ir a…», el mapa o el botón 🎲 (tecla G).

**La sala.**
- Se crea con un juego y tiene un código de 6 letras (sin I ni O). Caben de 2 a 12 personas.
- Se entra con el código, desde «Salas de tus amigos y vecinos» o con una invitación (como «Invitar a venir»: solo
  amigos y vecinos del barrio, una cada 20 s a la misma persona y 6 por minuto, respeta «Recibir llamadas, retos e
  invitaciones»).
- Cada uno dice que está «a punto»; el anfitrión elige el juego, empieza y puede sacar a alguien (no vuelve a esa sala).
- Se habla con frases fijas y los versículos rápidos de la ciudad: no hay texto libre.
- Solo cuentas aprobadas, con su personaje y en la ciudad. Nunca se juntan quienes se bloquearon: no se ven sus salas,
  no se invitan, no se puede entrar (404, como si no existiera), y si alguien bloquea a otro de su sala, el bloqueado
  sale de ella.
- Las salas viven en memoria, con una copia en la base para que una publicación no corte la partida (`docs/juegos-vivos.md`);
  se cierran solas a los 20 minutos sin movimiento. Quien no está conectado ni pregunta por la sala en 90 s, sale.

**Los juegos** (lo decide el servidor, con los tiempos en milisegundos; nunca manda la respuesta antes de tiempo):

| Juego | Cómo se juega | Quién gana |
|---|---|---|
| ⚔️ Esgrima bíblica (Efesios 6:17) | 10 rondas de 20 s: una cita y 4 versículos, o un versículo y 4 citas (una del mismo libro) | Quien acierta primero gana 3 puntos; acertar después, 1. La ronda se cierra 3 s después del primer acierto |
| 🛡️ Las doce tribus (Salmos 122:4) | 2 a 4 tribus (Judá, Benjamín, Neftalí, Zabulón). 12 preguntas por turno, 25 s; la primera respuesta de la tribu vale | Acertar en el turno: 100. Si falla o se acaba el tiempo, las demás roban (12 s, sin la opción que falló): 50 |
| 🕵️ ¿Quién soy? (Hebreos 12:1) | 6 personajes; 5 pistas, una cada 7 s, de la más difícil a la más fácil; 6 nombres | 100, 80, 60, 40 o 20 según las pistas que se veían; quien falla espera la siguiente ronda |
| 🏃 La carrera de Ahimaas (2 Samuel 18:23) | Salen juntos del patio a 5 lugares de la ciudad en orden y vuelven. Como mucho 4 min; al llegar el primero, un minuto más | Quien vuelve primero |
| 🧱 Levantemos el muro (Nehemías 4:6) | Cooperativo: llevar piedras de la cantera al tramo, de a una, 15 por persona (de 30 a 180) en 5 minutos | Todos los que pusieron al menos 3, si se levanta |

- La carrera y el muro se juegan caminando: el servidor mira cada posición real de la red (`observarPosiciones` en
  `server/ciudad-red.ts`). Nadie va más rápido que una persona: cada uno tiene un margen de 12 m que se llena a 8,6 m/s
  (`margenDespues`); quien lo pasa (con «Ir a…» o una trampa) salta: en la carrera tiene que volver al último lugar, en
  el muro se le cae la piedra. «Ir a…» no funciona mientras se juega, y para empezar todos tienen que estar en el patio.
- Los avisos van por la red (`avisarA`) en cada cambio, y un temporizador de la sala avisa en cada momento esperado (sale
  la pregunta, otra pista, se cierra la ronda). El teléfono solo pregunta si un aviso no llegó (al próximo cambio, o cada
  15–20 s): así una iglesia entera en la misma wifi no gasta el cupo de 120 peticiones por minuto.

**Los premios.**
- Gozo con tope de **60 por día** entre todos los juegos: 12, 8 y 6 a los tres primeros y 4 a los demás que jugaron;
  en las tribus, 12 la que gana, 5 las demás y 8 si empatan; en el muro, 12 si se levanta y 4 si no.
- Sin premio si juegan menos de dos personas, ni para quien no jugó (no respondió, no corrió, no puso piedras).
- La copa del barrio: 2 por partida jugada y 3 por ganarla (`COPA_PUNTOS.juego` y `juegoGanado`).
- Una prenda por juego, la primera vez que se gana, que no se vende (`exclusivo: "juegos"`): Faja de la espada del
  Espíritu, Manto de las doce tribus, Faja de la nube de testigos, Faja del corredor Ahimaas y Manto de los que
  edificaron el muro. Las cinco son la colección «El patio de los juegos» del álbum (título «Gozo del patio»).
- Logros: «Alegría del patio» (10 partidas) y «Corona del patio» (5 ganadas).
- Tablas: `game_juegos_grupo` (tope del día y prendas), `game_juegos_partidas` y `game_juegos_jugadores` (cada partida
  y cómo quedó cada uno).

**Cómo agregar contenido.** Los versículos de la esgrima y los personajes de «¿Quién soy?» se escriben en
`generar_banco_juegos.py` (las pistas, con otras palabras; los versículos se traen literales de la Biblia del sitio) y
se genera `server/juegos-grupo-banco.ts`. Los personajes nuevos van al final y su id no se reusa. Un lugar nuevo de la
carrera va en `LUGARES_CARRERA`, en una calle o plaza (la prueba `shared/juegos-grupo.test.ts` mira que se pueda pisar).
Las preguntas de las tribus salen de los bancos que ya hay (`server/jerusalen-banco.ts` y `server/sabio-banco.ts`).

### 9b. Los juegos de mesa y los compañeros de la computadora (13 de noviembre de 2026)

Pedido de Luis: poder jugar solo, con compañeros de la computadora, y juegos de mesa tradicionales con vida (sin nada
parecido a UNO ni a Monopoly, que son marcas). Archivos: `shared/mesa.ts` (el marco), `shared/mesa/` (un módulo por
juego y `index.ts` con la lista), `client/src/games/templo/mesa/` (la pantalla de cada juego) y la sala de
`server/juegos-grupo.ts` (el juego «mesa»).

**La mesa.**
- Es el sexto juego del patio: «🎲 Juegos de mesa». Quien crea la sala elige el juego de mesa; cada uno tiene su
  asiento (sorteado al empezar) y juega en su turno.
- El servidor decide el turno, las jugadas válidas, el reloj y quién gana. Cada turno tiene su reloj (lo dice el juego):
  si se acaba, el servidor juega por esa persona (`jugadaPorTiempo`, o la primera jugada que vale). Lo oculto (las
  fichas o cartas de los demás) nunca se manda: cada uno recibe `vistaPara(su asiento)`.
- El cupo de la sala es el del juego (el tres en raya, 2). Si una persona llega a una mesa llena, toma el asiento de un
  compañero de la computadora. Si alguien se va a mitad de partida, la computadora sigue en su asiento («sigo yo en su
  asiento») para que los demás terminen.

**Los compañeros de la computadora.**
- El anfitrión los agrega (🌱 fácil, 🌿 normal o 🌳 difícil) o los quita. Siempre se ven como tales: «Nombre 🤖» y la
  etiqueta «computadora · nivel»; nunca se hacen pasar por personas. Tienen número negativo y nunca reciben avisos.
- Piensan un momento antes de jugar (`pensarMs` de cada juego) y, según el nivel, no siempre hacen la mejor jugada.
- También juegan los cinco juegos del patio (`planearBots` y `jugarBots` en `server/juegos-grupo.ts`; cada uno tiene su
  plan: qué hará y cuándo, y el temporizador de la sala los despierta):
  - esgrima: contestan entre 7 y 15 s (fácil, 45 % de aciertos), 5 y 11,5 s (normal, 68 %) o 3 y 8 s (difícil, 86 %);
  - tribus: contestan por su tribu (si hay personas en ella, esperan 15 a 22 s para que contesten primero) y roban;
  - «¿Quién soy?»: esperan 4–5, 3–4 o 2–3 pistas; aciertan más con más pistas;
  - carrera: corren su recorrido a 2,6, 3,2 o 3,8 m/s en línea recta (las calles dan vueltas); no se ven en las calles,
    solo en la tabla;
  - muro: ponen una piedra cada 24, 18 o 14 s (la meta crece 15 por cada uno, como con las personas).
- En «La noche de los sabios» (`server/sabio-noche.ts`), quien abre la sala los agrega o los quita (con dos ya se puede
  empezar). Contestan entre 6 y 17 s (fácil, 45 %), 4,5 y 13 s (normal, 66 %) o 3 y 9,5 s (difícil, 84 %); el tiempo y
  la respuesta salen de un azar fijo por noche, ronda y compañero, así no hay que guardar nada y siempre da lo mismo.
  Nunca cuentan en la base (ni sus respuestas para los ancianos de la puerta). Con ellos la noche es de práctica: hasta
  4 de gozo por persona, sin copa y sin «noche ganada».
- En el duelo de sabios (`server/sabio-duelo.ts`), «🤖 Practicar contra la computadora» (`POST /sabio/duelo/computadora`
  con el nivel) empieza un duelo ya aceptado contra un rival de la computadora. El rival no tiene personaje (`b_id`
  vacío y la columna `bot` con su nivel): su número es negativo y dice su nombre (`nombreDeRival`, sin consultar la
  base), que nunca es el de quien juega. Contesta con el mismo método que los compañeros de la noche
  (`respuestaDeBot` y `azarFijo` en `shared/sabio.ts`), con un azar fijo por duelo, ronda y lado: nada se guarda de
  antemano y su respuesta sale cuando alguien pregunta por el duelo. Las preguntas se eligen solo con lo que vio la
  persona. El rival nunca cuenta en la base: ni gozo, ni duelos del día, ni la tabla de la semana, ni el manto, ni el
  registro, ni las respuestas para los ancianos. Para la persona es de práctica (`GOZO_PRACTICA_DUELO`): 4 de gozo si
  gana, 3 si empatan y 2 si pierde (dentro del tope del concurso), sin copa ni manto, sin contar como duelo jugado y
  sin gastar los duelos del día. Al terminar, «Otra práctica» empieza otra del mismo nivel.
- «Llenar con la computadora» completa la sala de un toque: la mesa entera; 4 en la esgrima, «¿Quién soy?» y la
  carrera; dos por tribu en las tribus; 3 en el muro.
- Si solo quedan compañeros, la sala se cierra.

**Los premios.** Si la partida empezó con compañeros de la computadora, es de práctica: 4 de gozo al ganar y 2 si no,
hasta **10 por día** (`PRACTICA_GOZO_DIA`, columna `practica_hoy`), sin copa del barrio, prendas, logros ni tablas. Entre
personas, los premios de siempre (los juegos de mesa no tienen prenda). Si uno solo tomó el asiento de quien se fue, la
partida sigue siendo de personas.

**Cómo agregar un juego de mesa.**
1. Un módulo en `shared/mesa/` con la interfaz `JuegoDeMesa`: `estadoInicial`, `turnoDe` (o `pendientes` si juegan
   todos a la vez), `jugadasValidas`, `aplicar`, `terminado`, `vistaPara(asiento)` y `jugadaDeBot(nivel)`, con su
   versículo RVR1960 comprobado. Si el estado guarda `asientos`, la sala los pone al día cuando la computadora toma uno.
2. Su línea en `LISTA` de `shared/mesa/index.ts` y sus pruebas (reglas, fin de partida y que la computadora siempre
   juegue algo que vale).
3. Su pantalla en `client/src/games/templo/mesa/` (`PantallaMesaProps`), con su línea en `PANTALLAS_MESA`: el tablero
   dibujado, las piezas que se mueven animadas y la última jugada marcada. La música la pone la banda sonora
   («juegos-mesa» para los de tablero; los de grupo, «juegos-grupo»).

**Los juegos de mesa clásicos** (13 de noviembre de 2026), cada uno con su computadora que piensa con límite de tiempo
(fácil 30–40 ms, normal 120–160 ms, difícil 280–380 ms; así no frena al servidor):

| Juego | Reglas | La computadora |
|---|---|---|
| ♟️ Ajedrez (Proverbios 24:6) | Completas: enroque, al paso, coronación a elegir, jaque mate, ahogado, tablas por 50 jugadas, por repetición o sin material; reloj de 60 s | Alfa-beta con tablas de casillas y capturas hasta que se calman; el fácil a veces juega cualquier cosa |
| ⚫ Damas (Apocalipsis 3:11) | A la española: el peón come hacia adelante, la dama vuela, comer es obligatorio y la mayor cantidad; tablas a las 50 jugadas solo de damas; reloj de 45 s | Alfa-beta mirando el material, el avance y el centro |
| 🁫 Dominó (Eclesiastés 4:9) | Doble seis, de 2 a 4 (con 4, por parejas: 0 y 2 contra 1 y 3); 7 fichas cada uno y, con menos de 4, se roba del pozo. La primera mano la abre el doble más alto; las demás, quien ganó. Dominó o tranque (gana quien tiene menos); se anota lo que les queda a los demás; a 100. Al terminar la mano se destapa todo y quien ganó toca «Siguiente mano». Reloj de 25 s | Fácil al azar; normal suelta las más pesadas y los dobles; difícil además guarda opciones, recuerda quién pasó (le deja números que no tiene al rival) y no le cierra el paso al compañero |
| 🔴 Cuatro en raya (Proverbios 30:24) | 7 × 6, gana quien junta cuatro; reloj de 30 s | Alfa-beta con las 69 ventanas de cuatro |
| 🟡 Parchís (1 Corintios 9:24) | A la española, de 2 a 4 (con 2, frente a frente) y 4 fichas (o 2, la partida corta): se sale con 5 y es obligatorio; 68 casillas con 12 seguros; comer manda a casa y da 20; llegar a la meta (con el número justo) da 10; dos del mismo color son barrera y nadie pasa; con 6 se repite y hay que abrir la barrera; con tres seises la última ficha movida vuelve a casa; si el dado no deja mover, el turno pasa solo. Reloj de 25 s por jugada (tirar y mover) | Fácil casi al azar (pero come); normal come, se pone en seguro y no queda a tiro; difícil además mira el peligro de todas sus fichas y hace barreras delante de los rivales. En 200 partidas, el difícil le gana al fácil 81 % y al normal 57 % |

**El tablero del parchís, «el estadio»** (aprobado por Luis el 13 de noviembre de 2026; el clásico tiene forma de cruz y
Luis no quiere nada que se le parezca): todo en círculos, sin brazos. La pista es un anillo de 68 casillas que se recorre
en contra de las agujas del reloj (una flecha blanca en cada salida); por dentro, un anillo con el camino de llegada de
cada color (un arco de 7 casillas que sigue la misma vuelta); en el centro, la corona de laurel (la meta, 1 Corintios
9:25) con el paño verde donde rueda el dado. Las casas están en las esquinas y el tablero se gira para que el color de
cada uno quede abajo a la izquierda. Medidas en `mesa/parchis-geo.ts`; reglas en `shared/mesa/parchis.ts`.
- Cada jugada anota sus eventos (el dado, el camino, la comida, la llegada, los tres seises…) y la pantalla
  (`mesa/Parchis.tsx`) los anima en orden con los tiempos de `ANIMA`. El gancho opcional `esperaMs` del marco
  (`shared/mesa.ts`) le dice a la sala cuánto tarda en verse la jugada: el reloj del turno siguiente y la computadora
  esperan eso, así nada se adelanta a la animación. `ancha` pide la ventana ancha (el tablero con su panel al lado).
- Para ver cada animación en desarrollo: `/mesa-prueba/parchis?escena=comer|meta|barrera|tres|fin` (y `?dados=3,5` fija
  los primeros tiros).

**Más vida en las mesas** (pedido de Luis, 13 de noviembre: «están chulos, pero muy básicos»):
- El tres en raya ya no usa la «✕» (una equis es una cruz): sus fichas son la llama y la gota (`FichaTres`), en un tablero
  de madera con nueve hoyos tallados (sin líneas que se crucen); la línea ganadora se traza con luz de oro.
- Cada pantalla da su propio sonido a las jugadas (`mesaSonido`: `pieza`, `comer`, `jaque`, `cae`, `ficha`, `linea`), con
  `useJugadaNueva` de `mesa/vida.tsx`; la mesa ya no suena con el clic de siempre.
- En `mesa/tablero.tsx`: `Estallido` (al comer), `VetaMadera` y las animaciones `mesa-asienta` (la pieza que llega) y
  `mesa-destello` (la corona de las damas, los cuatro en raya). El dominó cierra cada mano con su sello.
- OJO: lo que cambia al pasar el dedo no debe quitar el elemento que está bajo el dedo (la vista previa del tres en raya
  es solo CSS): si se cambia, el navegador pierde el toque.
- Para probar en desarrollo, con la computadora: `/mesa-prueba/<ajedrez|damas|domino|cuatro-en-raya|tres-en-raya|parchis>`.
- Segunda vuelta (14 de noviembre): `useMiTurno` (aviso y vibración al empezar mi turno, solo al cambiar), confeti al ganar
  en el resultado del patio, piezas del ajedrez talladas (degradados `aj-marfil`/`aj-ebano`), la última jugada del
  ajedrez en palabras y el «¡Jaque mate!», la ficha del dominó que se desliza desde quien la jugó, los tableros con
  `min(100%, max(16rem, calc(100dvh - 24rem)))` para que quepan en el alto, y la veta en el cuatro en raya.

Las piezas del ajedrez están dibujadas en `mesa/piezas-ajedrez.tsx` (el rey lleva corona con una perla, sin cruz). Las
pruebas (`shared/mesa-clasicos.test.ts`) cuentan todas las jugadas del ajedrez en posiciones conocidas («perft»).

### 9c. Los juegos de grupo tradicionales (13 de noviembre de 2026)

Pedido de Luis: juegos de grupo tradicionales («predeterminados») con un diseño excelente, para jugar en grupo y solo,
y sobre todo con animaciones y vida. Nada de juegos de marca (el de comprar tierras, con todo propio, llegó el 31-dic-2026:
`docs/jubileo.md`). Son siete, todos sin marca, con dibujos y
nombres propios:

| Juego | Jugadores | Cómo se juega |
|---|---|---|
| 🎴 Lotería bíblica | 2 a 12 | 54 figuras propias; el cantor saca una carta cada pocos segundos con su copla y su versículo; cada uno marca su tabla y canta «¡Lotería!» (una línea, las esquinas, el centro o la tabla llena) |
| 🎲 Generala | 2 a 8 | Cinco dados, tres tiros y la planilla de once casillas; la generala servida gana la partida |
| 🪜 Escaleras de Jacob | 2 a 6 | Las escaleras suben (Génesis 28:12) y cada una enseña una virtud; las serpientes bajan y cada caída enseña algo |
| ⭐ Damas chinas | 2 a 6 | La estrella de 121 hoyos; saltos encadenados hasta la punta de enfrente |
| 🃏 Memoria bíblica | 1 a 6 | Parejas de un personaje y su versículo; solo, contra el reloj |
| ✍️ «Basta» bíblico | 2 a 12 | Una letra: personaje, lugar, libro y objeto; el servidor revisa con su lista (100 si nadie más lo puso, 50 repetido) |
| 🖍️ Dibuja y adivina | 1 a 12 | Uno dibuja una palabra de la Biblia y los demás eligen entre ocho (sin texto libre); solo, práctica de dibujo |

**Archivos.** Las reglas en `shared/mesa/` (`loteria.ts` con `loteria-cartas.ts`, `generala.ts`, `escaleras.ts`,
`damas-chinas.ts`, `memoria.ts`, `basta.ts` con `basta-reglas.ts` y la lista solo del servidor `basta-lista.ts`,
`dibuja.ts`, lo común en `comun.ts`, el catálogo en `juegos.ts` y su lugar en la mesa en `tradicionales.ts`). Las
pantallas en `client/src/games/templo/mesa/` (`LoteriaUI`, `GeneralaUI`, `EscalerasUI`, `DamasChinasUI`, `MemoriaUI`,
`BastaUI`, `DibujaUI`, con `figuras.tsx`, `Carta.tsx`, `Dado.tsx`, `vida.tsx`, `mesa.css` y `mesa-sonido.ts`). Las mesas
del patio 3D en `ciudad/mesas3d.ts` (`MESAS_PATIO` en `shared/mesa/juegos.ts`). Pruebas en
`shared/mesa-tradicionales.test.ts`. En desarrollo, `/mesa-prueba/<juego>` los corre en el navegador sin servidor.

**El reloj propio.** Estos juegos no son de un turno a la vez: el cantor canta aunque nadie tenga la carta, el «Basta»
da 6 segundos después del «¡Basta!», la memoria tapa las cartas y los compañeros marcan con su ritmo. Por eso llevan
`relojPropio`: el juego decide sus turnos, sus relojes y a sus compañeros, y la sala solo lo pone al día con la hora
(`alTiempo` cuando llega `proximoCambio`). `porQueNo` dice por qué no vale una jugada («Esa figura todavía no ha
salido»), y `opciones` es lo que elige el anfitrión (la figura y el ritmo de la lotería, cuántas cartas en la memoria).

**La vida.** Las cartas vuelan y se dan vuelta, los frijolitos caen, los dados son cubos que ruedan, las fichas saltan
casilla por casilla y suben o se deslizan, las canicas saltan encadenadas, la letra del «Basta» gira como una tómbola,
los trazos del dibujo se dibujan solos; confeti, sellos («¡LOTERÍA!», «¡BASTA!»), sonidos sintetizados de cada jugada y
el golpe final de la banda sonora (`jer-golpe`). Nada con forma de cruz (la estrella es de cinco puntas, el sol tiene
muchos rayos, el águila sube con las alas en V, el dorso de las cartas es una lámpara en su medallón).

**Cómo agregar contenido.** Una carta de la lotería: al final de `loteria-cartas.ts` (id nuevo, copla, versículo
comprobado) y su dibujo en `figuras.tsx`. Una escalera o una serpiente: en `escaleras.ts` (que no empiece donde termina
otra; la prueba lo vigila). Una pareja de la memoria: en `PAREJAS` de `memoria.ts`. Una palabra del «Basta»: en su
categoría de `basta-lista.ts`. Una palabra para dibujar: al final de `PALABRAS_DIBUJA`.
