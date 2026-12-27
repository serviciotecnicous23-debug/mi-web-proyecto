/**
 * Las prácticas de la materia `biblicos-avanzados-4` (especialidad). Hechas solo con lo que dice cada lección
 * (server/academia/contenido/biblicos-avanzados-4.ts), con la guía de docs/academia-practicas.md.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_BIBLICOS_AVANZADOS_4: PracticasMateria = {
  materia: "biblicos-avanzados-4",
  mision: {
    titulo: "Un mapa en la mano y una línea del tiempo en la pared",
    intro: "Tu pastor te pidió una serie de clases para que la iglesia lea la Biblia con su tierra y su historia. Vas a recorrer las cinco franjas de la tierra, ubicar a los patriarcas y las dos fechas del éxodo, seguir a los dos reinos hasta Asiria y Babilonia, contar el regreso con los persas, explicar los siglos entre los dos testamentos y mostrar el mundo romano de Jesús y de Pablo. Repasa las seis lecciones para tener lista cada clase.",
    cierre: "Ya puedes enseñar la Biblia con un mapa en la mano: la tierra que bebía la lluvia del cielo, la promesa a Abraham cumplida a lo largo de los siglos, los profetas en su tiempo, el regreso que Dios prometió por Jeremías, el tiempo en que parecía callar y a Jesús en la historia real. Dios fijó el orden de los tiempos y los límites de los pueblos.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La tierra de la Biblia
    "biblicos-avanzados-4-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Dónde está la tierra que Dios escogió para su pueblo?", reverso: "En una franja pequeña entre el mar y el desierto, en el puente entre Egipto y Mesopotamia.", apoyo: "una franja pequeña de tierra entre el mar y el desierto, en el puente entre Egipto y Mesopotamia" },
              { frente: "¿Cómo es la Sefela?", reverso: "Son colinas bajas entre la costa y los montes; allí está el valle de Ela.", apoyo: "Colinas bajas entre la costa y los montes" },
              { frente: "¿En qué meses caen las lluvias en la tierra de Israel?", reverso: "De octubre a mayo; el verano es seco.", apoyo: "Las lluvias caen de octubre a mayo" },
              { frente: "¿Qué camino pasaba por Transjordania?", reverso: "El camino real, el que Moisés pidió usar para cruzar Edom.", apoyo: "Por Transjordania pasaba el camino real, el que Moisés pidió usar para cruzar Edom" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué franja de la tierra está junto al mar?", reverso: "La llanura costera, una tierra baja donde están Jope y Cesarea.", apoyo: "Tierra baja junto al mar, por donde pasaba la gran ruta de la costa" },
              { frente: "¿A qué profundidad está el mar Muerto?", reverso: "A unos 440 metros bajo el nivel del mar: es la tierra firme más baja del planeta.", apoyo: "El mar Muerto está a unos 440 metros bajo el nivel del mar" },
              { frente: "¿Qué había en la región montañosa central?", reverso: "Muchas de las ciudades principales, como Jerusalén, Belén y Siquem.", apoyo: "Montes donde estaban muchas de las ciudades principales" },
              { frente: "¿Cómo es el Neguev, al sur de la tierra?", reverso: "Seco y de pastoreo.", apoyo: "al sur, el Neguev, seco y de pastoreo" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena las cinco franjas de la tierra de Israel, de oeste a este.",
            pasos: ["La llanura costera", "La Sefela", "La región montañosa central", "El valle del Jordán", "Transjordania"],
            apoyo: "Las cinco franjas de la tierra, de oeste a este",
            explica: "De oeste a este: la llanura costera junto al mar, la Sefela con sus colinas bajas, los montes centrales, el valle del Jordán y las mesetas de Transjordania.",
          },
          {
            consigna: "Un viajero cruza la tierra desde el mar hacia el este. Ordena los lugares que va encontrando, del primero al último.",
            pasos: [
              "Jope y Cesarea, en la tierra baja junto al mar",
              "El valle de Ela, entre colinas bajas",
              "Jerusalén, Belén y Siquem, en los montes",
              "Jericó, en la gran depresión del Jordán",
              "Moab y Galaad, en las mesetas del este",
            ],
            apoyo: "con cinco regiones de oeste a este: la llanura costera, la Sefela, los montes centrales, el valle del Jordán",
            explica: "Jope y Cesarea están en la llanura costera; el valle de Ela, en la Sefela; Jerusalén, Belén y Siquem, en los montes centrales; Jericó, en el valle del Jordán; y Moab y Galaad, en Transjordania.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo es el clima de la tierra de Israel.",
            texto: "Las lluvias caen de [[octubre]] a [[mayo]], y la mayor parte cae en el [[invierno]].",
            distractores: ["junio", "agosto", "verano"],
            errores: {
              junio: "Las lluvias empiezan en octubre: la temprana cae al empezar.",
              agosto: "Las lluvias terminan en mayo, con la tardía; el verano es seco.",
              verano: "La mayor parte de la lluvia cae en el invierno; el verano es seco.",
            },
            apoyo: "Las lluvias caen de octubre a mayo",
            ref: "Deuteronomio 11:14",
            explica: "Las lluvias caen de octubre a mayo: la temprana al empezar, la tardía al final y la mayor parte en el invierno; el verano es seco.",
          },
          {
            consigna: "Completa dónde está la tierra que Dios escogió para su pueblo.",
            texto: "Dios escogió para su pueblo una franja pequeña de tierra entre el [[mar]] y el [[desierto]], en el puente entre [[Egipto]] y Mesopotamia.",
            distractores: ["río", "bosque", "Grecia"],
            errores: {
              "río": "La franja está entre el mar y el desierto.",
              bosque: "Al este de la franja está el desierto.",
              Grecia: "La tierra era el puente entre Egipto y Mesopotamia.",
            },
            apoyo: "una franja pequeña de tierra entre el mar y el desierto, en el puente entre Egipto y Mesopotamia",
            explica: "Dios no escogió un desierto ni un imperio, sino una franja pequeña entre el mar y el desierto, en el puente entre Egipto y Mesopotamia: por allí pasaban los ejércitos y los comerciantes.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Se dice de Egipto o de la tierra prometida? Lleva cada frase a su grupo.",
            grupos: ["Egipto", "La tierra prometida"],
            frases: [
              { texto: "Se regaba con el río Nilo", grupo: 0 },
              { texto: "Dependía del trabajo del hombre para regar", grupo: 0 },
              { texto: "Allí el pueblo era esclavo", grupo: 0 },
              { texto: "Bebía las aguas de la lluvia del cielo", grupo: 1 },
              { texto: "Tenía montes y vegas", grupo: 1 },
              { texto: "Allí el pueblo debía vivir libre, obediente y confiado", grupo: 1 },
            ],
            apoyo: "Egipto dependía del río y del trabajo del hombre para regar; la tierra prometida dependía de la lluvia del cielo",
            ref: "Deuteronomio 11:10-11",
            explica: "Egipto se regaba con el río Nilo y el trabajo del hombre, y allí el pueblo era esclavo; la tierra prometida bebía de la lluvia del cielo, y allí el pueblo debía vivir libre, obediente y confiado.",
          },
          {
            consigna: "¿Pasaba en Egipto o en la tierra prometida? Lleva cada frase a su grupo.",
            grupos: ["En Egipto", "En la tierra prometida"],
            frases: [
              { texto: "El agua para los campos venía del río", grupo: 0 },
              { texto: "El hombre regaba con su propio trabajo", grupo: 0 },
              { texto: "El pueblo vivía en esclavitud", grupo: 0 },
              { texto: "Jehová la cuidaba siempre, según Moisés", grupo: 1 },
              { texto: "Cada año se aprendía a depender de Dios", grupo: 1 },
              { texto: "Una sequía podía ser un llamado a volver a Dios", grupo: 1, explica: "La sequía en la Biblia muchas veces es un llamado a volver a Dios, como en los días de Elías." },
            ],
            apoyo: "Vivir allí era aprender a depender de Dios cada año",
            ref: "Deuteronomio 11:10-12",
            explica: "En Egipto el agua venía del río y del trabajo del hombre; la tierra prometida bebía de la lluvia del cielo y Jehová la cuidaba: vivir allí era aprender a depender de Dios, y la sequía podía ser un llamado a volver a él.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            ref: "Deuteronomio 11:10-12",
            consigna: "Moisés compara la tierra prometida con Egipto. ¿De dónde bebe el agua esa tierra? Toca las palabras que lo dicen.",
            texto: "tierra de montes y de vegas, que bebe las aguas de la [[lluvia del cielo]]",
            apoyo: "No era como Egipto, que se regaba con el río Nilo",
            explica: "No era como Egipto, que se regaba con el río Nilo: era tierra que bebe las aguas de la lluvia del cielo, y vivir allí era aprender a depender de Dios cada año.",
          },
          {
            ref: "Deuteronomio 11:10-12",
            consigna: "¿Quién cuida la tierra prometida, según Moisés? Toca las palabras que lo dicen.",
            texto: "que bebe las aguas de la lluvia del cielo; tierra de la cual [[Jehová tu Dios]] cuida",
            apoyo: "Vivir allí era aprender a depender de Dios cada año",
            explica: "Era tierra de la cual Jehová tu Dios cuida: como bebía de la lluvia del cielo, vivir allí era aprender a depender de Dios cada año.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Un mapa en la mano cambia una clase",
            ref: "Salmos 125:2",
            situacion: "Eres maestro de la clase de adultos de tu iglesia. Este mes vas a enseñar varios pasajes con lugares, y quieres usar un mapa para que se entiendan mejor.",
            escenas: [
              {
                id: "e1",
                narra: "La primera clase es sobre el Salmo 125:2, que habla de los montes alrededor de Jerusalén.",
                pregunta: "¿Qué haces con ese detalle de los montes?",
                opciones: [
                  { texto: "Los ubicas en el mapa y explicas qué recordaban los peregrinos al verlos.", valor: 2, explica: "La geografía también enseña: los peregrinos que subían a la ciudad veían los montes y recordaban la protección de Dios.", siguiente: "e2" },
                  { texto: "Señalas los montes en el mapa, pero sin decir qué le añaden al salmo.", valor: 1, explica: "Ubicar ayuda, pero falta preguntar qué añade eso: como Jerusalén tiene montes alrededor, así Jehová está alrededor de su pueblo.", siguiente: "e2" },
                  { texto: "Lo saltas: los montes son solo un adorno del poema y no le enseñan nada a la clase.", valor: 0, explica: "La geografía también enseña: los montes alrededor de Jerusalén recordaban a los peregrinos la protección de Dios.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "En la clase, una hermana pregunta por qué el salmista habla de montes.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Muestras los montes en el mapa y lo que recordaban a los que subían.", valor: 2, explica: "Los peregrinos que subían a la ciudad veían los montes y recordaban la protección de Dios.", siguiente: "e2" },
                  { texto: "Le dices que eso no importa y sigues adelante con el resto de la clase.", valor: 0, explica: "Un mapa en la mano cambia una clase: se pregunta qué añade el lugar al pasaje.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "La segunda clase es sobre 1 Reyes 17:1, cuando Elías anuncia que no lloverá.",
                pregunta: "¿Qué añade la geografía a ese pasaje?",
                opciones: [
                  { texto: "Que la tierra vivía de la lluvia, y la sequía llamaba a volver a Dios.", valor: 2, explica: "La tierra dependía de la lluvia del cielo; por eso la sequía en la Biblia muchas veces es un llamado a volver a Dios, como en los días de Elías." },
                  { texto: "Que la tierra dependía de la lluvia, pero sin decir qué enseñaba eso.", valor: 1, explica: "Es verdad que dependía de la lluvia del cielo, pero falta lo que enseñaba: la sequía muchas veces es un llamado a volver a Dios." },
                  { texto: "Que la tierra se regaba con un gran río, como Egipto, y no le faltaba agua.", valor: 0, explica: "No era como Egipto, que se regaba con el río Nilo: era tierra que bebe las aguas de la lluvia del cielo." },
                ],
              },
              {
                id: "e3",
                narra: "La última clase es sobre Números 20:17, cuando Moisés pide pasar por Edom por el camino real.",
                pregunta: "¿Dónde lo ubicas en el mapa?",
                opciones: [
                  { texto: "En Transjordania, las mesetas al este del Jordán, por donde pasaba ese camino.", valor: 2, explica: "Por Transjordania pasaba el camino real, el que Moisés pidió usar para cruzar Edom." },
                  { texto: "Señalas Edom, pero no muestras por dónde pasaba el camino que pidió usar.", valor: 1, explica: "Ubicar Edom ayuda, pero el pasaje pide ver el camino real, que pasaba por Transjordania." },
                  { texto: "En la costa del mar, por la gran ruta internacional entre Egipto y Mesopotamia.", valor: 0, explica: "Por la costa pasaba la gran ruta internacional; el camino real pasaba por Transjordania." },
                ],
              },
            ],
          },
          {
            apoyo: "el amor al prójimo se arriesga, aun en los caminos difíciles",
            ref: "Lucas 10:30",
            situacion: "Eres líder de un grupo de estudio de jóvenes. El viernes van a estudiar el relato del buen samaritano, y quieres que la geografía lo haga más vivo.",
            escenas: [
              {
                id: "e1",
                narra: "Leen juntos Lucas 10:30: un hombre descendía de Jerusalén a Jericó.",
                pregunta: "¿Qué haces después de leer?",
                opciones: [
                  { texto: "Buscan en el mapa Jerusalén y Jericó, y ven si el camino sube o baja.", valor: 2, explica: "Después de leer se busca la geografía: Jerusalén está en los montes, y Jericó en el valle del Jordán, cerca del mar Muerto.", siguiente: "e2" },
                  { texto: "Pasan directo a la aplicación, sin mirar en el mapa dónde ocurre el relato.", valor: 1, explica: "La aplicación es importante, pero antes conviene buscar la geografía: así el relato se vuelve más vivo.", siguiente: "e2" },
                  { texto: "Les dices que los lugares no importan, porque lo que cuenta es la enseñanza.", valor: 0, explica: "Cada vez que leas un pasaje con lugares, ubica en el mapa dónde pasa, si se sube o se baja, y pregunta qué añade eso al relato.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Un joven pregunta: ¿Y por qué dice que el hombre descendía?",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Abren el mapa: Jerusalén está en los montes y Jericó, en el valle del Jordán.", valor: 2, explica: "Jerusalén está en los montes, y Jericó en el valle del Jordán, cerca del mar Muerto: por eso el hombre descendía.", siguiente: "e2" },
                  { texto: "Le dices que es una forma de hablar y que no vale la pena buscarlo en el mapa.", valor: 0, explica: "La geografía hace más vivo el relato: en unos 25 kilómetros el camino baja más de mil metros.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya tienen el mapa abierto, con Jerusalén y Jericó marcados.",
                pregunta: "¿Qué le explicas al grupo sobre ese camino?",
                opciones: [
                  { texto: "Que en unos 25 kilómetros baja más de mil metros, por un desierto de rocas.", valor: 2, explica: "Así es: en unos 25 kilómetros el camino baja más de mil metros, por un desierto de rocas. Era un camino solitario, ideal para los ladrones." },
                  { texto: "Que baja bastante, pero sin decir nada de cómo era el camino ni de su peligro.", valor: 1, explica: "Notar la bajada ayuda, pero también importa el peligro: era un camino solitario, ideal para los ladrones." },
                  { texto: "Que era un camino corto, entre campos verdes y lleno de gente durante todo el día.", valor: 0, explica: "Era un desierto de rocas y un camino solitario, ideal para los ladrones." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, el grupo quiere saber qué les enseña hoy el relato.",
                pregunta: "¿Cómo lo aplicas?",
                opciones: [
                  { texto: "El samaritano se detuvo en un lugar peligroso: el amor se arriesga.", valor: 2, explica: "La geografía hace más vivo el relato: el samaritano se detuvo en un lugar peligroso, y el amor al prójimo se arriesga, aun en los caminos difíciles." },
                  { texto: "Que ayuden a otros, sin decir lo que costaba detenerse en ese camino.", valor: 1, explica: "Ayudar a otros es la aplicación, pero la geografía muestra cuánto costaba: el samaritano se detuvo en un lugar peligroso." },
                  { texto: "Que es mejor no detenerse en un camino peligroso, para no correr riesgos.", valor: 0, explica: "El samaritano se detuvo en un lugar peligroso: el amor al prójimo se arriesga, aun en los caminos difíciles." },
                ],
              },
            ],
          },
        ],
      },
      // (en el mapa: se toca el lugar que responde; lo que se pregunta es lo que cuenta la lección)
      {
        id: "a8",
        objetivo: 0,
        pieza: "mapa",
        versiones: [
          {
            mapa: "tierra-de-la-biblia",
            lugares: ["jope", "ela", "belen", "jerico", "nebo", "rabat-amon"],
            ruta: true,
            preguntas: [
              { texto: "Cruza la tierra de oeste a este. ¿Qué ciudad está en la llanura costera?", lugar: "jope", explica: "La llanura costera es la tierra baja junto al mar. Allí están Jope y Cesarea.", apoyo: "Tierra baja junto al mar, por donde pasaba la gran ruta de la costa" },
              { texto: "¿Qué lugar está en la Sefela, entre la costa y los montes?", lugar: "ela", explica: "La Sefela son las colinas bajas entre la costa y los montes. Allí está el valle de Ela.", apoyo: "Colinas bajas entre la costa y los montes" },
              { texto: "¿Qué ciudad está en la región montañosa central?", lugar: "belen", explica: "En los montes centrales estaban muchas de las ciudades principales, como Jerusalén, Belén y Siquem.", apoyo: "Montes donde estaban muchas de las ciudades principales" },
              { texto: "¿Qué ciudad está en el valle del Jordán?", lugar: "jerico", explica: "Jericó está en el valle del Jordán, una gran depresión, cerca del mar Muerto.", apoyo: "Jericó en el valle del Jordán, cerca del mar Muerto" },
            ],
          },
          {
            mapa: "tierra-de-la-biblia",
            lugares: ["jerusalen", "jerico", "cesarea", "nebo", "ela", "gaza"],
            preguntas: [
              { texto: "En la parábola del buen samaritano, ¿de qué ciudad de los montes venía el hombre herido?", lugar: "jerusalen", explica: "Aquel hombre «descendía de Jerusalén a Jericó»: Jerusalén está en los montes.", apoyo: "un hombre descendía de Jerusalén a Jericó", ref: "Lucas 10:30" },
              { texto: "En la parábola del buen samaritano, ¿a qué ciudad del valle del Jordán iba el hombre herido?", lugar: "jerico", explica: "Bajaba a Jericó, en el valle del Jordán, cerca del mar Muerto: en unos 25 kilómetros el camino baja más de mil metros.", apoyo: "Jericó en el valle del Jordán, cerca del mar Muerto", ref: "Lucas 10:30" },
              { texto: "¿Cuál de estos lugares está en Transjordania?", lugar: "nebo", explica: "Transjordania son las mesetas al este del Jordán, y allí está el monte Nebo.", apoyo: "Mesetas al este del Jordán, por donde pasaba el camino real" },
            ],
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Vivir allí era aprender a depender de Dios cada año",
            ref: "Deuteronomio 11:10-12",
            clave: {
              id: "pr-biblicos-avanzados-4-1-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué la tierra prometida enseñaba a depender de Dios, a diferencia de Egipto?",
              ideas: [
                { id: "egipto", peso: 30, texto: "Egipto se regaba con el río Nilo y con el trabajo del hombre.", formas: ["nilo", "(el|un|del|con|su) rio", "como egipto", "egipto (tenia|tiene) (un|el|su) rio", "trabajo del hombre", "regaba*", "riego", "regar"] },
                { id: "lluvia", peso: 35, texto: "La tierra prometida bebía las aguas de la lluvia del cielo.", formas: ["lluvia*", "llov*", "agua del cielo", "aguas del cielo"] },
                { id: "depender", peso: 35, texto: "Vivir allí era aprender a depender de Dios cada año: Jehová la cuidaba.", formas: ["depend* de dios", "depend* de el", "confia* en dios", "confia* en el", "confianza en (dios|el)", "(dios|jehova) (la|lo|los|nos|les) cuida*", "cada ano", "en manos de dios"] },
              ],
              errores: [
                { id: "rio", texto: "La tierra prometida no se regaba con un río, como Egipto: bebía la lluvia del cielo.", formas: ["(prometida|israel|canaan) se regaba", "(prometida|israel|canaan) depend* del rio", "regaba* con el jordan"], anula: "lluvia" },
              ],
              modelo: "Porque Egipto se regaba con el río Nilo y con el trabajo del hombre, pero la tierra prometida bebía las aguas de la lluvia del cielo. Vivir allí era aprender a depender de Dios cada año.",
            },
          },
          {
            apoyo: "Por eso la sequía en la Biblia muchas veces es un llamado a volver a Dios",
            ref: "1 Reyes 17:1",
            clave: {
              id: "pr-biblicos-avanzados-4-1-a7-2",
              tipo: "corta",
              pregunta: "¿Qué le enseñaba a Israel depender de la lluvia, y qué podía significar una sequía?",
              ideas: [
                { id: "confiar", peso: 50, texto: "La tierra bebía de la lluvia del cielo, y así el pueblo aprendía a depender de Dios y confiar en él.", formas: ["depend* de dios", "depend* de el", "confia* en dios", "confia* en el", "confianza en (dios|el)", "(dios|jehova) (la|lo|los|nos|les) cuida*", "cada ano"] },
                { id: "sequia", peso: 50, texto: "La sequía muchas veces era un llamado a volver a Dios, como en los días de Elías.", formas: ["volver a dios", "volver a el", "volvieran a dios", "regresar a dios", "llamado a volver", "arrepent*", "elias"] },
              ],
              modelo: "Depender de la lluvia del cielo le enseñaba a Israel a depender de Dios y confiar en él cada año. Por eso la sequía muchas veces era un llamado a volver a Dios, como en los días de Elías.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. De Abraham al reino
    "biblicos-avanzados-4-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Con qué empieza la historia de Israel?", reverso: "Con un llamado: Dios dijo a Abram que dejara su tierra.", apoyo: "La historia de Israel empieza con un llamado: Dios dijo a Abram que dejara su tierra" },
              { frente: "¿Por dónde pasó Abram en su camino a Canaán?", reverso: "Salió de Ur de los caldeos y pasó por Harán.", apoyo: "Abram salió de Ur de los caldeos, pasó por Harán y llegó a Canaán" },
              { frente: "¿Cuánto tiempo habitaron en Egipto los hijos de Israel, según Éxodo 12:40?", reverso: "Cuatrocientos treinta años.", apoyo: "«El tiempo que los hijos de Israel habitaron en Egipto fue cuatrocientos treinta años»" },
              { frente: "¿Cuándo reinó David, y qué ciudad hizo su capital?", reverso: "Hacia el 1010 al 970 antes de Cristo; hizo de Jerusalén su capital.", apoyo: "David, hacia el 1010 al 970 antes de Cristo, que hace de Jerusalén su capital" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo vivieron los patriarcas en Canaán?", reverso: "Como extranjeros, con la promesa de la tierra.", apoyo: "Abraham, Isaac y Jacob viven como extranjeros en Canaán, con la promesa de la tierra" },
              { frente: "¿Qué hizo Dios con su pueblo en el Sinaí?", reverso: "Le dio la ley, y después lo llevó cuarenta años por el desierto.", apoyo: "Dios saca a su pueblo, le da la ley en el Sinaí y lo lleva cuarenta años por el desierto" },
              { frente: "¿Quién entró en la tierra, y qué vino después?", reverso: "Josué; después vinieron siglos de jueces, de caídas y de liberaciones.", apoyo: "Josué entra en la tierra, y después vienen siglos de jueces, de caídas y de liberaciones" },
              { frente: "¿Qué dato de 1 Reyes 6:1 une el éxodo con el reino?", reverso: "Que Salomón empezó el templo en el año 480 después de la salida de Egipto.", apoyo: "Este versículo une el éxodo con el reino" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena en el tiempo los grandes momentos, de la promesa al reino.",
            eventos: [
              { texto: "Abram sale de Ur de los caldeos y llega a Canaán", fecha: "Los patriarcas" },
              { texto: "La familia de Jacob llega con José y termina esclavizada", fecha: "En Egipto" },
              { texto: "Dios da la ley a su pueblo en el Sinaí", fecha: "El éxodo y el desierto" },
              { texto: "Josué entra en la tierra prometida", fecha: "La conquista y los jueces" },
              { texto: "David hace de Jerusalén su capital", fecha: "Hacia el 1010 al 970 a. C." },
              { texto: "Salomón construye el templo", fecha: "Hacia el 970 al 931 a. C." },
            ],
            apoyo: "Los patriarcas: Abraham, Isaac y Jacob viven como extranjeros en Canaán, con la promesa de la tierra",
            explica: "Primero los patriarcas; después Egipto, el éxodo con la ley en el Sinaí, la conquista con Josué y, al final, el reino: David, hacia el 1010 al 970, y Salomón, hacia el 970 al 931 antes de Cristo.",
          },
          {
            consigna: "Ordena estos hechos en el tiempo, del primero al último.",
            eventos: [
              { texto: "Abraham, Isaac y Jacob viven como extranjeros en Canaán", fecha: "Génesis 12 a 50" },
              { texto: "Los hijos de Israel habitan en Egipto", fecha: "430 años" },
              { texto: "El pueblo anda cuarenta años por el desierto", fecha: "El éxodo y el desierto" },
              { texto: "Pasan siglos de jueces, de caídas y de liberaciones", fecha: "La conquista y los jueces" },
              { texto: "David comienza a reinar", fecha: "Hacia el 1010 a. C." },
              { texto: "Salomón empieza a construir el templo", fecha: "Hacia el 966 a. C." },
            ],
            apoyo: "sigue con los 430 años en Egipto (Éxodo 12:40-41), el éxodo, la conquista y los jueces",
            explica: "Los patriarcas vivieron en Canaán; después vinieron los 430 años en Egipto, el éxodo y los cuarenta años en el desierto, los jueces y el reino: David hacia el 1010 y el templo de Salomón hacia el 966 antes de Cristo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una razón de la fecha temprana o de la fecha tardía del éxodo? Lleva cada frase a su grupo.",
            grupos: ["Fecha temprana: hacia el 1446", "Fecha tardía: hacia el 1270 al 1250"],
            frases: [
              { texto: "Suma los 480 años de 1 Reyes 6:1 al cuarto año de Salomón", grupo: 0 },
              { texto: "Parte del año 966, el cuarto del reino de Salomón", grupo: 0 },
              { texto: "Ubica el éxodo en tiempos del faraón Ramsés II", grupo: 1 },
              { texto: "Se apoya en la ciudad de Ramesés de Éxodo 1:11", grupo: 1 },
              { texto: "Toma en cuenta algunos datos arqueológicos", grupo: 1 },
            ],
            apoyo: "Las dos posturas creen que el éxodo ocurrió; la discusión es sobre cuándo",
            explica: "La fecha temprana suma a los 480 años de 1 Reyes 6:1 el cuarto año de Salomón, hacia el 966; la tardía, en tiempos de Ramsés II, se apoya en la ciudad de Ramesés (Éxodo 1:11) y en algunos datos arqueológicos.",
          },
          {
            consigna: "¿Qué postura sobre la fecha del éxodo dice cada frase? Lleva cada frase a su grupo.",
            grupos: ["La fecha temprana", "La fecha tardía"],
            frases: [
              { texto: "El éxodo fue hacia el 1446 antes de Cristo", grupo: 0 },
              { texto: "Usa los 480 años que da 1 Reyes 6:1", grupo: 0 },
              { texto: "El éxodo fue hacia el 1270 al 1250 antes de Cristo", grupo: 1 },
              { texto: "El éxodo ocurrió en tiempos de Ramsés II", grupo: 1 },
              { texto: "Se fija en la ciudad de Ramesés que construyeron los israelitas", grupo: 1 },
            ],
            apoyo: "Fecha temprana, hacia el 1446 antes de Cristo",
            explica: "La fecha temprana, hacia el 1446, usa los 480 años de 1 Reyes 6:1; la tardía, hacia el 1270 al 1250, en tiempos de Ramsés II, se fija en la ciudad de Ramesés y en algunos datos arqueológicos. Las dos creen que el éxodo ocurrió.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Antes del reino de David las fechas son aproximadas y algunas se discuten",
            ref: "1 Reyes 6:1",
            titulo: "La línea del tiempo de la clase",
            relato: [
              "Eres maestro de la escuela dominical de adultos. El domingo vas a enseñar la historia de Israel, de Abraham a Salomón, con una línea del tiempo en la pizarra.",
              "Al preparar la clase, ves que unos libros ponen el éxodo hacia el 1446 antes de Cristo y otros hacia el 1270 al 1250.",
              "Un alumno que lee mucho ya te avisó que va a preguntar por esa diferencia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué fechas pones primero en la línea del tiempo?",
                opciones: [
                  { texto: "Las más firmes: David hacia el 1010 y Salomón hacia el 970.", bien: true, explica: "Conviene poner primero las fechas más firmes: David hacia el 1010 y Salomón hacia el 970 antes de Cristo." },
                  { texto: "La del éxodo, con un año exacto, para que todo lo demás cuadre.", explica: "Antes del reino de David las fechas son aproximadas y algunas se discuten: se empieza por las más firmes." },
                  { texto: "Ninguna, porque en la historia de la Biblia las fechas no sirven.", explica: "Las fechas ayudan a ubicar la historia: se ponen primero las más firmes y se marcan con claridad las que se discuten." },
                ],
                apoyo: "Paso 2, poner las fechas más firmes primero: David hacia el 1010 y Salomón hacia el 970 antes de Cristo",
                explica: "En una línea del tiempo se ponen primero las fechas más firmes, y después se marcan con claridad las que se discuten.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo pones en la línea la fecha del éxodo?",
                opciones: [
                  { texto: "La marco como fecha que se discute, con sus dos posturas.", bien: true, explica: "Las fechas que se discuten, como la del éxodo, se marcan con claridad, con sus dos posturas." },
                  { texto: "Pongo solo el 1446, sin decir que hay otra postura sobre la fecha.", explica: "Se proponen dos fechas: dilo con honestidad y marca las dos posturas." },
                  { texto: "Pongo solo el 1250, porque la arqueología ya cerró la discusión.", explica: "La fecha tardía se apoya en algunos datos arqueológicos, pero la fecha se sigue discutiendo: se marcan las dos posturas." },
                ],
                apoyo: "Paso 3, marcar con claridad las fechas que se discuten, como la del éxodo, con sus dos posturas",
                explica: "La fecha del éxodo se discute: se marca con claridad, con la temprana, hacia el 1446, y la tardía, hacia el 1270 al 1250.",
              },
              {
                tipo: "situacion",
                pregunta: "El alumno pregunta: Si no sabemos el año, ¿cómo sabemos que el éxodo pasó? ¿Qué le respondes?",
                opciones: [
                  { texto: "Que las dos posturas creen que ocurrió; se discute cuándo.", bien: true, explica: "Las dos posturas creen que el éxodo ocurrió; la discusión es sobre cuándo. No hay que hacer depender la fe de una sola fecha." },
                  { texto: "Que tiene razón: sin un año exacto, no se puede creer en el éxodo.", explica: "No hay que hacer depender la fe de una sola fecha: las dos posturas creen que el éxodo ocurrió." },
                  { texto: "Que solo la postura temprana cree que el éxodo ocurrió de verdad.", explica: "Las dos posturas creen que el éxodo ocurrió; la discusión es sobre cuándo." },
                ],
                apoyo: "No hay que hacer depender la fe de una sola fecha",
                explica: "Las dos posturas creen que el éxodo ocurrió; la discusión es sobre cuándo, y la fe no depende de una sola fecha.",
              },
              {
                tipo: "explica",
                apoyo: "Fecha tardía, hacia el 1270 al 1250 antes de Cristo, en tiempos del faraón Ramsés II",
                clave: {
                  id: "pr-biblicos-avanzados-4-2-a4-1",
                  tipo: "corta",
                  pregunta: "¿Qué razones da cada postura para su fecha del éxodo, y en qué están de acuerdo las dos?",
                  ideas: [
                    { id: "temprana", peso: 35, texto: "La temprana, hacia el 1446, suma a los 480 años de 1 Reyes 6:1 el cuarto año de Salomón.", formas: ["1446", "480", "cuatrocientos ochenta", "1 reyes 6", "cuarto ano", "966"] },
                    { id: "tardia", peso: 35, texto: "La tardía, hacia el 1270 al 1250, en tiempos de Ramsés II, se apoya en la ciudad de Ramesés y en algunos datos arqueológicos.", formas: ["1270", "1250", "ramses", "rameses", "arqueolog*", "exodo 1 11"] },
                    { id: "acuerdo", peso: 30, texto: "Las dos creen que el éxodo ocurrió: la discusión es sobre cuándo.", formas: ["dos posturas creen", "ambas posturas creen", "las dos creen", "ambas creen", "creen que (ocurrio|paso|sucedio|existio)", "acuerdo en que (ocurrio|paso|sucedio|existio)"] },
                  ],
                  errores: [
                    { id: "no-ocurrio", texto: "Las dos posturas creen que el éxodo ocurrió; la discusión es sobre cuándo.", formas: ["no ocurrio", "nunca ocurrio", "no existio", "nunca existio", "no sucedio", "nunca sucedio", "es un mito", "es una leyenda", "ninguna (cree|creen)", "ninguna de las dos (cree|creen)", "no creen que"], anula: "acuerdo" },
                  ],
                  modelo: "La temprana, hacia el 1446, suma los 480 años de 1 Reyes 6:1 al cuarto año de Salomón. La tardía, hacia el 1270 al 1250, se apoya en la ciudad de Ramesés y en datos arqueológicos. Las dos creen que el éxodo ocurrió.",
                },
              },
            ],
          },
          {
            apoyo: "Las dos posturas creen que el éxodo ocurrió; la discusión es sobre cuándo",
            ref: "Éxodo 1:11",
            titulo: "La pregunta del video",
            relato: [
              "Eres líder del grupo de estudio de jóvenes de tu iglesia. Están estudiando el libro de Éxodo.",
              "Un joven te escribe: Vi un video que dice que nadie sabe en qué año fue el éxodo, así que la Biblia no es confiable.",
              "Decides responderle en el próximo estudio, con lo que aprendiste sobre las dos fechas.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le explicas primero sobre la fecha del éxodo?",
                opciones: [
                  { texto: "Que se proponen dos: hacia el 1446 y hacia el 1270 al 1250 a. C.", bien: true, explica: "Para el éxodo se proponen dos fechas: la temprana, hacia el 1446, y la tardía, hacia el 1270 al 1250 antes de Cristo." },
                  { texto: "Que hay una sola fecha segura y aceptada por todos, y que el video no la conoce.", explica: "No hay una sola fecha: se proponen dos, la temprana y la tardía, cada una con sus razones." },
                  { texto: "Que nadie ha propuesto nunca ninguna fecha para la salida de Israel de Egipto.", explica: "Se proponen dos fechas para el éxodo: hacia el 1446 o hacia el 1270 al 1250 antes de Cristo." },
                ],
                apoyo: "Para el éxodo se proponen dos fechas, hacia el 1446 o hacia el 1270 al 1250",
                explica: "Para el éxodo se proponen dos fechas, cada una con sus razones: hacia el 1446 o hacia el 1270 al 1250 antes de Cristo.",
              },
              {
                tipo: "situacion",
                pregunta: "El joven pregunta de dónde sale el 1446. ¿Qué le respondes?",
                opciones: [
                  { texto: "De sumar los 480 años de 1 Reyes 6:1 al cuarto año de Salomón.", bien: true, explica: "La fecha temprana suma a los 480 años de 1 Reyes 6:1 el cuarto año de Salomón, hacia el 966." },
                  { texto: "De la ciudad de Ramesés que construyeron los israelitas en Egipto.", explica: "La ciudad de Ramesés (Éxodo 1:11) es una razón de la fecha tardía, no de la temprana." },
                  { texto: "De contar los cuatrocientos treinta años que vivió Abraham en Canaán.", explica: "Los cuatrocientos treinta años son el tiempo que los hijos de Israel habitaron en Egipto (Éxodo 12:40)." },
                ],
                apoyo: "Fecha temprana, hacia el 1446 antes de Cristo: se suma a los 480 años de 1 Reyes 6:1 el cuarto año de Salomón, hacia el 966",
                explica: "La fecha temprana parte de 1 Reyes 6:1: Salomón empezó el templo en el año 480 después de la salida de Egipto, el cuarto de su reino, hacia el 966.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y en qué se apoya la fecha tardía?",
                opciones: [
                  { texto: "En la ciudad de Ramesés de Éxodo 1:11 y en algunos datos arqueológicos.", bien: true, explica: "La fecha tardía, en tiempos de Ramsés II, se apoya en la ciudad de Ramesés que construyeron los israelitas y en algunos datos arqueológicos." },
                  { texto: "En los 480 años de 1 Reyes 6:1, sumados al cuarto año del reino de Salomón.", explica: "Ese cálculo es el de la fecha temprana, hacia el 1446." },
                  { texto: "En que el éxodo nunca ocurrió y la Biblia solo cuenta un relato bonito.", explica: "Las dos posturas creen que el éxodo ocurrió; la discusión es sobre cuándo." },
                ],
                apoyo: "Fecha tardía, hacia el 1270 al 1250 antes de Cristo, en tiempos del faraón Ramsés II",
                explica: "La fecha tardía se apoya en la ciudad de Ramesés que construyeron los israelitas (Éxodo 1:11) y en algunos datos arqueológicos.",
              },
              {
                tipo: "explica",
                apoyo: "No hay que hacer depender la fe de una sola fecha",
                clave: {
                  id: "pr-biblicos-avanzados-4-2-a4-2",
                  tipo: "corta",
                  pregunta: "¿Qué le dices al joven sobre la Biblia, aunque se discuta la fecha del éxodo?",
                  ideas: [
                    { id: "ocurrio", peso: 50, texto: "Las dos posturas creen que el éxodo ocurrió: la discusión es sobre cuándo.", formas: ["dos posturas", "ambas posturas", "las dos creen", "ambas creen", "creen que (ocurrio|paso|sucedio|existio)", "discusion es sobre cuando", "se discute cuando", "solo se discute"] },
                    { id: "fe", peso: 50, negativa: true, texto: "No hay que hacer depender la fe de una sola fecha: la Biblia es la historia de un Dios que cumple sus promesas.", formas: ["depend* de una sola fecha", "depend* de una fecha", "fe no depende", "historia de un dios", "cumple sus promesas", "cumple lo que promete"] },
                  ],
                  errores: [
                    { id: "no-ocurrio", texto: "Las dos posturas creen que el éxodo ocurrió; la discusión es sobre cuándo.", formas: ["no ocurrio", "nunca ocurrio", "no existio", "nunca existio", "no sucedio", "nunca sucedio", "es un mito", "es una leyenda"], anula: "ocurrio" },
                  ],
                  modelo: "Le digo que las dos posturas creen que el éxodo ocurrió; la discusión es sobre cuándo. No hay que hacer depender la fe de una sola fecha: la Biblia es la historia de un Dios que cumple sus promesas.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa el hilo de la historia de Israel.",
            texto: "La historia de Israel empieza con un [[llamado]] a Abram, y aunque las fechas antiguas no siempre son exactas, el hilo es claro: Dios [[cumple]] lo que [[promete]].",
            distractores: ["castigo", "rompe", "olvida"],
            errores: {
              castigo: "La historia de Israel empieza con un llamado: Dios dijo a Abram que dejara su tierra.",
              rompe: "Dios no rompe su palabra: cumple lo que promete.",
              olvida: "Dios no olvida sus promesas: cumple lo que promete.",
            },
            apoyo: "Las fechas antiguas no siempre son exactas, pero el hilo es claro: Dios cumple lo que promete",
            ref: "Génesis 12:1",
            explica: "La historia de Israel empieza con un llamado: Dios dijo a Abram que dejara su tierra. Las fechas antiguas no siempre son exactas, pero el hilo es claro: Dios cumple lo que promete.",
          },
          {
            consigna: "Completa lo que se muestra al final de una línea del tiempo de la historia de Israel.",
            texto: "Al cerrar la clase, el maestro muestra el [[hilo]]: lo que Dios prometió a [[Abraham]] se cumple paso a paso a lo largo de los [[siglos]].",
            distractores: ["error", "Faraón", "minutos"],
            errores: {
              error: "Al final se muestra el hilo: la promesa a Abraham se cumple paso a paso.",
              "Faraón": "La promesa fue a Abraham, al que Dios llamó a salir de su tierra.",
              minutos: "La promesa a Abraham se cumplió a lo largo de los siglos.",
            },
            apoyo: "Paso 5, mostrar el hilo: la promesa a Abraham se cumple paso a paso",
            explica: "Al final se muestra el hilo: la promesa a Abraham se cumple paso a paso. Dios cumplió su promesa a lo largo de los siglos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una alumna de tu clase te dice: Hace años espero que Dios cumpla una promesa, y ya no sé si la va a cumplir.",
            pregunta: "¿Qué le respondes con la historia de Israel?",
            opciones: [
              { texto: "Que Dios cumplió su promesa a Abraham paso a paso, a lo largo de siglos.", bien: true, explica: "La historia de Israel muestra que Dios cumple lo que promete: la promesa a Abraham se cumplió paso a paso, a lo largo de los siglos." },
              { texto: "Que Dios le cumplió a Abraham su promesa el mismo año en que se la hizo, sin esperar.", explica: "Después del llamado vinieron siglos de promesa, esclavitud y liberación, hasta que el pueblo se estableció en la tierra y tuvo un rey." },
              { texto: "Que lo que Dios le prometió a Abraham no tiene nada que enseñarnos hoy.", explica: "La historia de Israel muestra la fidelidad de Dios: confiamos en el Dios que cumplió su promesa a Abraham." },
              { texto: "Que, como las fechas antiguas no son exactas, no se sabe si Dios cumplió.", explica: "Las fechas antiguas no siempre son exactas, pero el hilo es claro: Dios cumple lo que promete." },
            ],
            apoyo: "Confío en el Dios que cumplió su promesa a Abraham a lo largo de los siglos",
            ref: "Génesis 12:1",
            explica: "Después del llamado de Abram siguieron siglos de promesa, esclavitud y liberación, hasta que el pueblo se estableció en la tierra y tuvo un rey: Dios cumple lo que promete.",
          },
          {
            caso: "Un joven del grupo de estudio te dice: Si Israel estuvo 430 años en Egipto, Dios se olvidó de Abraham por mucho tiempo.",
            pregunta: "¿Qué le explicas?",
            opciones: [
              { texto: "Que tras la esclavitud vino la liberación: Dios no olvidó su promesa.", bien: true, explica: "Siguen siglos de promesa, esclavitud y liberación, hasta que el pueblo se establece en la tierra y tiene un rey: Dios cumple lo que promete." },
              { texto: "Que tiene razón: en Egipto la promesa a Abraham se perdió para siempre.", explica: "Dios sacó a su pueblo de Egipto con mano fuerte y lo llevó a la tierra: el hilo es claro, Dios cumple lo que promete." },
              { texto: "Que Israel nunca estuvo en Egipto, porque eso no aparece en la Biblia.", explica: "La familia de Jacob bajó a Egipto en tiempo de hambre, y allí se multiplicó: la Biblia habla de cuatrocientos treinta años." },
              { texto: "Que Dios cumplió su promesa, pero con otro pueblo distinto de Israel.", explica: "Dios sacó a los hijos de Israel de Egipto, y el pueblo se estableció en la tierra y tuvo un rey." },
            ],
            apoyo: "Siguen siglos de promesa, esclavitud y liberación, hasta que el pueblo se establece en la tierra y tiene un rey",
            ref: "Éxodo 12:40-41",
            explica: "La familia de Jacob se multiplicó en Egipto, y Dios la sacó con mano fuerte; después vinieron la tierra y el reino: Dios cumple lo que promete.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Confío en el Dios que cumplió su promesa a Abraham a lo largo de los siglos",
            ref: "Génesis 12:1",
            clave: {
              id: "pr-biblicos-avanzados-4-2-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo muestra la historia de Israel, de Abraham a Salomón, que Dios es fiel a su promesa?",
              ideas: [
                { id: "llamado", peso: 30, texto: "Todo empieza con el llamado y la promesa de Dios a Abram.", formas: ["llam* a abram", "llam* a abraham", "llamado", "promesa a abra*", "prometio a abra*", "vete de tu tierra", "dejara su tierra", "dejar su tierra"] },
                { id: "pasos", peso: 40, texto: "La promesa se cumple paso a paso: Egipto, el éxodo, la conquista y el reino de David y Salomón.", formas: ["paso a paso", "egipto", "exodo", "conquista", "jueces", "la tierra", "david", "reino"] },
                { id: "cumple", peso: 30, texto: "Dios cumple lo que promete, aunque pasen siglos.", formas: ["cumple lo que promete", "cumpl* (su|sus|la) promesa*", "cumpli* lo que prometi*", "es fiel", "fidelidad", "a lo largo de los siglos", "siglos"] },
              ],
              modelo: "Todo empieza con el llamado de Dios a Abram y su promesa. Después vienen Egipto, el éxodo, la conquista y el reino de David y Salomón: la promesa se cumple paso a paso. Dios cumple lo que promete, aunque pasen siglos.",
            },
          },
          {
            apoyo: "Paso 5, mostrar el hilo: la promesa a Abraham se cumple paso a paso",
            ref: "Génesis 12:1",
            clave: {
              id: "pr-biblicos-avanzados-4-2-a7-2",
              tipo: "corta",
              pregunta: "Al terminar tu línea del tiempo, un alumno pregunta para qué sirve tanta historia. ¿Qué hilo le muestras, y qué le enseña sobre Dios?",
              ideas: [
                { id: "hilo", peso: 50, texto: "El hilo: la promesa a Abraham se cumple paso a paso, de Egipto al reino.", formas: ["paso a paso", "promesa a abra*", "prometio a abra*", "promesa de abra*", "a abraham", "abram", "poco a poco"] },
                { id: "dios", peso: 50, texto: "La Biblia es la historia de un Dios que cumple sus promesas.", formas: ["cumple lo que promete", "cumple (sus|su) (promesas|promesa|palabra)", "es fiel", "fidelidad", "fiel a su (promesa|palabra)", "historia de un dios"] },
              ],
              modelo: "Le muestro el hilo: la promesa a Abraham se cumple paso a paso, de Egipto al reino de David y Salomón. Eso enseña que la Biblia es la historia de un Dios que cumple sus promesas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. El reino dividido, Asiria y Babilonia
    "biblicos-avanzados-4-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hizo Roboam que llevó a dividir el reino?", reverso: "No quiso aliviar la carga del pueblo.", apoyo: "Roboam, hijo de Salomón, no quiso aliviar la carga del pueblo" },
              { frente: "¿Cuándo se dividió el reino?", reverso: "Hacia el 931 o el 930 antes de Cristo.", apoyo: "Así, hacia el 931 o el 930 antes de Cristo, el reino se dividió" },
              { frente: "¿Cuál era la capital del reino del norte?", reverso: "Samaria.", apoyo: "El norte, Israel, tuvo su capital en Samaria" },
              { frente: "¿Qué familia de reyes tuvo Judá?", reverso: "Una sola: la de David.", apoyo: "una sola familia de reyes, la de David" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué respondieron las tribus del norte a Roboam?", reverso: "«¿Qué parte tenemos nosotros con David?»", apoyo: "«¿Qué parte tenemos nosotros con David?»" },
              { frente: "¿Cuántas tribus tenía Israel, el reino del norte?", reverso: "Diez tribus.", apoyo: "Israel, al norte: diez tribus" },
              { frente: "¿Cómo cambiaban los reyes del norte?", reverso: "Varias familias de reyes se reemplazaron con golpes de Estado.", apoyo: "varias familias de reyes que se reemplazaron con golpes de Estado" },
              { frente: "¿Qué tenía Jerusalén, la capital de Judá?", reverso: "El templo.", apoyo: "Judá, al sur: su capital en Jerusalén, con el templo" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Se dice de Israel, el reino del norte, o de Judá, el del sur? Lleva cada frase a su grupo.",
            grupos: ["Israel, al norte", "Judá, al sur"],
            frases: [
              { texto: "Tenía diez tribus", grupo: 0 },
              { texto: "Su capital era Samaria", grupo: 0 },
              { texto: "Sus familias de reyes cambiaban con golpes de Estado", grupo: 0 },
              { texto: "Cayó ante Asiria en el 722", grupo: 0 },
              { texto: "Su capital era Jerusalén, con el templo", grupo: 1 },
              { texto: "Tuvo una sola familia de reyes, la de David", grupo: 1 },
              { texto: "Cayó ante Babilonia en el 587 o 586", grupo: 1 },
            ],
            apoyo: "Israel, al norte: diez tribus, su capital en Samaria y varias familias de reyes que se reemplazaron con golpes de Estado; cayó en el 722",
            explica: "Israel, al norte, tenía diez tribus, su capital en Samaria y varias familias de reyes, y cayó ante Asiria en el 722; Judá, al sur, tenía Jerusalén con el templo y la familia de David, y cayó ante Babilonia en el 587 o 586.",
          },
          {
            consigna: "¿De qué reino se habla: de Israel o de Judá? Lleva cada frase a su grupo.",
            grupos: ["Israel, el reino del norte", "Judá, el reino del sur"],
            frases: [
              { texto: "Lo formaron diez tribus", grupo: 0 },
              { texto: "Asiria tomó su capital después de un largo sitio", grupo: 0 },
              { texto: "Cayó primero, en el 722 antes de Cristo", grupo: 0 },
              { texto: "Siguió con los reyes de la casa de David", grupo: 1 },
              { texto: "Duró más que el otro reino, pero cayó", grupo: 1 },
              { texto: "El capitán de Nabucodonosor quemó su templo", grupo: 1 },
            ],
            apoyo: "Judá, al sur: su capital en Jerusalén, con el templo, y una sola familia de reyes, la de David; cayó en el 587 o 586",
            explica: "Israel lo formaron las tribus del norte, y cayó primero, cuando Asiria tomó Samaria en el 722. Judá siguió con la casa de David y duró más, pero el capitán de Nabucodonosor quemó el templo en el 587 o 586.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena en el tiempo cómo cayeron los dos reinos, del primer hecho al último.",
            eventos: [
              { texto: "El reino se divide: Israel al norte y Judá al sur", fecha: "931 o 930 a. C." },
              { texto: "Asiria toma Samaria y lleva cautivo al reino del norte", fecha: "722 a. C." },
              { texto: "Senaquerib invade Judá en días de Ezequías, pero Jerusalén no cae", fecha: "701 a. C." },
              { texto: "Nabucodonosor lleva a Babilonia a los primeros cautivos, entre ellos Daniel", fecha: "605 a. C." },
              { texto: "El rey Joaquín es llevado cautivo a Babilonia", fecha: "597 a. C." },
              { texto: "Babilonia destruye Jerusalén y quema el templo", fecha: "587 o 586 a. C." },
            ],
            apoyo: "Fue en el 722 antes de Cristo, después de un largo sitio",
            explica: "Hacia el 931 o 930 el reino se dividió; Asiria tomó Samaria en el 722 y, en el 701, invadió Judá sin tomar Jerusalén. Babilonia llevó cautivos en el 605 y en el 597, y destruyó Jerusalén en el 587 o 586.",
          },
          {
            consigna: "Ordena estos hechos en el tiempo, del reino unido a la caída de Jerusalén.",
            eventos: [
              { texto: "David comienza a reinar", fecha: "Hacia el 1010 a. C." },
              { texto: "Salomón sucede a David y construye el templo", fecha: "Hacia el 970 a. C." },
              { texto: "Las tribus del norte se separan de la casa de David", fecha: "931 o 930 a. C." },
              { texto: "El norte cae ante Asiria después de un largo sitio", fecha: "722 a. C." },
              { texto: "Asiria invade Judá, pero Jerusalén no cae", fecha: "701 a. C." },
              { texto: "El capitán de Nabucodonosor quema la casa de Jehová", fecha: "587 o 586 a. C." },
            ],
            apoyo: "Del reino unido al exilio",
            explica: "David comenzó a reinar hacia el 1010 y Salomón hacia el 970; el reino se dividió en el 931 o 930, el norte cayó en el 722, Jerusalén resistió a Asiria en el 701 y fue destruida en el 587 o 586.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "Los dos reinos y los dos imperios: elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "israel", texto: "Israel, al norte", x: 25, y: 15 },
              { id: "juda", texto: "Judá, al sur", x: 75, y: 15 },
              { id: "samaria", texto: "Samaria", x: 10, y: 50 },
              { id: "david", texto: "La casa de David", x: 90, y: 50 },
              { id: "asiria", texto: "Asiria", x: 25, y: 88 },
              { id: "babilonia", texto: "Babilonia", x: 75, y: 88 },
            ],
            enlaces: [
              { de: "israel", a: "samaria", relacion: "tenía su capital en" },
              { de: "juda", a: "david", relacion: "siguió con los reyes de" },
              { de: "asiria", a: "israel", relacion: "venció en el 722" },
              { de: "babilonia", a: "juda", relacion: "venció en el 587 o 586" },
            ],
            distractores: ["venció en el 539", "liberó en el 722"],
            apoyo: "Israel, al norte, con su capital en Samaria, cayó ante Asiria en el 722 (2 Reyes 17:6)",
            ref: "2 Reyes 17:6",
            explica: "Israel tenía su capital en Samaria, y Asiria lo venció en el 722; Judá siguió con los reyes de la casa de David, y Babilonia lo venció en el 587 o 586.",
          },
          {
            consigna: "Los imperios que amenazaron a Judá: elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "asiria", texto: "Asiria", x: 15, y: 15 },
              { id: "babilonia", texto: "Babilonia", x: 80, y: 15 },
              { id: "jerusalen", texto: "Jerusalén", x: 30, y: 85 },
              { id: "daniel", texto: "Daniel", x: 55, y: 50 },
              { id: "joaquin", texto: "El rey Joaquín", x: 85, y: 85 },
            ],
            enlaces: [
              { de: "asiria", a: "jerusalen", relacion: "invadió Judá, pero no tomó" },
              { de: "babilonia", a: "daniel", relacion: "llevó cautivo en el 605" },
              { de: "babilonia", a: "joaquin", relacion: "llevó cautivo en el 597" },
              { de: "babilonia", a: "jerusalen", relacion: "destruyó en el 587 o 586" },
            ],
            distractores: ["tomó en el 722", "liberó en el 539"],
            apoyo: "Senaquerib, rey de Asiria, invade Judá en los días de Ezequías, pero Jerusalén no cae",
            ref: "2 Reyes 18:13",
            explica: "Asiria invadió Judá en el 701, pero no tomó Jerusalén; Babilonia llevó cautivo a Daniel en el 605 y al rey Joaquín en el 597, y destruyó Jerusalén en el 587 o 586.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une a cada profeta con el lugar y el momento en que habló.",
            pares: [
              ["Elías y Eliseo", "En el norte, contra la idolatría de Baal"],
              ["Amós y Oseas", "En el norte, contra la injusticia y la infidelidad"],
              ["Isaías y Miqueas", "En Judá, en tiempos de Asiria, con la promesa del Mesías"],
              ["Jeremías", "En Judá, antes y durante la caída de Jerusalén"],
              ["Ezequiel y Daniel", "En el exilio, en Babilonia"],
            ],
            apoyo: "Los profetas hablaron en medio de esa historia, llamando a volver a Dios",
            explica: "Elías y Eliseo hablaron en el norte contra Baal; Amós y Oseas, en el norte antes de la caída de Samaria; Isaías y Miqueas, en Judá en tiempos de Asiria; Jeremías, en Judá antes y durante la caída de Jerusalén; y Ezequiel y Daniel, en el exilio.",
          },
          {
            consigna: "¿Qué estaba pasando cuando habló cada profeta? Une cada uno con su momento.",
            pares: [
              ["Amós y Oseas", "En el reino del norte, antes de que cayera Samaria"],
              ["Isaías y Miqueas", "En Judá, cuando amenazaba Asiria"],
              ["Jeremías", "En Judá, cuando Jerusalén estaba por caer y cayó"],
              ["Ezequiel y Daniel", "Con el pueblo cautivo en Babilonia"],
            ],
            apoyo: "Paso 3, ubicar el momento en la línea del tiempo: antes o después de la caída de Samaria o de Jerusalén",
            explica: "Amós y Oseas hablaron en el norte antes de la caída de Samaria; Isaías y Miqueas, en Judá en tiempos de Asiria; Jeremías, antes y durante la caída de Jerusalén; y Ezequiel y Daniel, en el exilio en Babilonia.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Leer a los profetas sin su historia es como leer cartas sin saber quién las escribió ni a quién",
            ref: "Isaías 1:1",
            situacion: "Eres maestro de la clase bíblica de adultos y vas a empezar una serie sobre el libro de Isaías.",
            escenas: [
              {
                id: "e1",
                narra: "Abres el libro para preparar la primera clase.",
                pregunta: "¿Por dónde empiezas?",
                opciones: [
                  { texto: "Lees el primer versículo, que dice en qué reyes habló el profeta.", valor: 2, explica: "El primer versículo del libro muchas veces dice en qué reyes habló el profeta, como Isaías 1:1.", siguiente: "e2" },
                  { texto: "Lees los capítulos más conocidos y dejas su historia para después.", valor: 1, explica: "Leer el libro está bien, pero leer a los profetas sin su historia es como leer cartas sin saber quién las escribió ni a quién.", siguiente: "e2" },
                  { texto: "Preparas la aplicación para hoy, sin fijarte en el tiempo del profeta.", valor: 0, explica: "Primero se ubica al profeta en su historia; después se lee su mensaje a la luz de esa situación y se aplica a hoy.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "En la clase, un alumno pregunta a quién le hablaba Isaías.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Leen juntos Isaías 1:1 y ven en qué reyes habló el profeta.", valor: 2, explica: "Isaías 1:1 dice en qué reyes habló: con esos reyes se busca en 1 y 2 Reyes qué pasaba.", siguiente: "e2" },
                  { texto: "Le dices que eso no importa, porque el mensaje es el mismo siempre.", valor: 0, explica: "Leer a los profetas sin su historia es como leer cartas sin saber quién las escribió ni a quién.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En 1 y 2 Reyes ves que Isaías habló en Judá cuando Asiria amenazaba.",
                pregunta: "¿Cómo presentas su mensaje en la clase?",
                opciones: [
                  { texto: "A la luz de esa situación: en tiempos de Asiria, trae la promesa del Mesías.", valor: 2, explica: "Isaías y Miqueas hablaron en Judá en tiempos de Asiria, con la promesa del Mesías: el mensaje se lee a la luz de esa situación." },
                  { texto: "Con su mensaje, pero sin contar nada de lo que pasaba en sus días.", valor: 1, explica: "El mensaje es lo principal, pero se entiende mejor a la luz de su situación: Asiria amenazaba a Judá." },
                  { texto: "Como si hubiera hablado en el exilio, cuando Babilonia ya había vencido a Judá.", valor: 0, explica: "En el exilio hablaron Ezequiel y Daniel; Isaías habló en Judá en tiempos de Asiria." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, una hermana pregunta qué tiene que ver Isaías con la iglesia de hoy.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que Dios pide hoy lo mismo: volver a él, practicar la justicia y confiar.", valor: 2, explica: "Se aplica a hoy lo que Dios pedía entonces: volver a él, practicar la justicia y confiar en su promesa." },
                  { texto: "Que confíe en las promesas de Dios, sin hablar de volver a él ni de la justicia.", valor: 1, explica: "Confiar en su promesa es parte; Dios pedía también volver a él y practicar la justicia." },
                  { texto: "Que nada, porque Isaías habló para otro tiempo y para otro pueblo.", valor: 0, explica: "Lo que Dios pedía entonces se aplica a hoy: volver a él, practicar la justicia y confiar en su promesa." },
                ],
              },
            ],
          },
          {
            apoyo: "Ten a mano la línea del tiempo y 1 y 2 Reyes cuando enseñes un libro profético",
            ref: "2 Reyes 25:8-9",
            situacion: "Eres líder de un grupo de estudio en casa, y el grupo eligió estudiar el libro de Jeremías.",
            escenas: [
              {
                id: "e1",
                narra: "Preparas el primer estudio con tu Biblia y la línea del tiempo.",
                pregunta: "¿Qué buscas primero?",
                opciones: [
                  { texto: "En qué reyes habló, y si fue antes o después de la caída de Jerusalén.", valor: 2, explica: "El primer versículo muchas veces dice en qué reyes habló el profeta; después se ubica el momento: antes o después de la caída de Samaria o de Jerusalén.", siguiente: "e2" },
                  { texto: "Los versículos más bonitos, para empezar con algo que anime al grupo.", valor: 1, explica: "Animar está bien, pero primero conviene ubicar al profeta en su historia.", siguiente: "e2" },
                  { texto: "Nada de historia: el grupo quiere un mensaje para hoy, no fechas ni reyes.", valor: 0, explica: "Leer a los profetas sin su historia es como leer cartas sin saber quién las escribió ni a quién.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "En el estudio, nadie entiende por qué Jeremías habla tanto de una ciudad que va a caer.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Sacas la línea del tiempo y muestran juntos cuándo cayó Jerusalén.", valor: 2, explica: "Jeremías habló en Judá antes y durante la caída de Jerusalén, en el 587 o 586: con la línea del tiempo se entiende su mensaje.", siguiente: "e2" },
                  { texto: "Les dices que no se preocupen por eso y sigues leyendo el capítulo.", valor: 0, explica: "Ten a mano la línea del tiempo y 1 y 2 Reyes cuando enseñes un libro profético.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya ubicaron a Jeremías en Judá, antes y durante la caída de Jerusalén.",
                pregunta: "¿Qué imperio amenazaba entonces?",
                opciones: [
                  { texto: "Babilonia, que quemó el templo en el 587 o 586.", valor: 2, explica: "Babilonia destruyó Jerusalén y quemó el templo en el 587 o 586: ese era el imperio que amenazaba." },
                  { texto: "Asiria, que tomó Samaria en el 722 y llevó cautivo al norte.", valor: 0, explica: "Asiria tomó Samaria en el 722; en tiempos de Jeremías amenazaba Babilonia." },
                  { texto: "Uno de los dos imperios, aunque no buscan cuál era.", valor: 1, explica: "Conviene ver qué imperio amenazaba: en tiempos de Jeremías era Babilonia." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, el grupo pregunta qué les dice Jeremías hoy.",
                pregunta: "¿Qué les respondes?",
                opciones: [
                  { texto: "Que vuelvan a Dios antes de que lleguen las consecuencias.", valor: 2, explica: "Jeremías llamaba al arrepentimiento: aprendemos de la historia de Israel a volver a Dios antes de que lleguen las consecuencias." },
                  { texto: "Que su llamado al arrepentimiento fue solo para Judá y no para hoy.", valor: 0, explica: "Se aplica a hoy lo que Dios pedía entonces: volver a él, practicar la justicia y confiar en su promesa." },
                  { texto: "Que confíen en Dios, sin hablar del arrepentimiento que pedía Jeremías.", valor: 1, explica: "Confiar en su promesa es parte; pero Jeremías llamaba al arrepentimiento: volver a Dios." },
                ],
              },
            ],
          },
        ],
      },
      // (en el mapa: se toca el lugar que responde; lo que se pregunta es lo que cuenta la lección)
      {
        id: "a8",
        objetivo: 1,
        pieza: "mapa",
        versiones: [
          {
            mapa: "exilio-y-regreso",
            lugares: ["samaria", "jerusalen", "babilonia", "ninive", "ribla"],
            preguntas: [
              { texto: "¿Qué ciudad tomó el rey de Asiria en el 722 antes de Cristo?", lugar: "samaria", explica: "Asiria tomó Samaria, la capital del reino del norte, después de un largo sitio, y llevó cautivo a Israel.", apoyo: "«el rey de Asiria tomó Samaria, y llevó a Israel cautivo a Asiria»", ref: "2 Reyes 17:6" },
              { texto: "¿En qué ciudad quemó el capitán de Nabucodonosor la casa de Jehová?", lugar: "jerusalen", explica: "Fue en Jerusalén, la capital de Judá, en el 587 o en el 586 antes de Cristo.", apoyo: "quemó la casa de Jehová, y la casa del rey, y todas las casas de Jerusalén", ref: "2 Reyes 25:8-9" },
              { texto: "¿Adónde fueron llevados cautivos Ezequiel y Daniel?", lugar: "babilonia", explica: "Ezequiel y Daniel hablaron en el exilio, en Babilonia.", apoyo: "Ezequiel y Daniel, en el exilio en Babilonia" },
            ],
          },
          {
            mapa: "exilio-y-regreso",
            lugares: ["samaria", "jerusalen", "babilonia", "ninive", "ribla"],
            preguntas: [
              { texto: "¿Cuál era la capital de Israel, el reino del norte?", lugar: "samaria", explica: "Israel, al norte, tenía diez tribus y su capital en Samaria.", apoyo: "diez tribus, su capital en Samaria" },
              { texto: "¿Qué ciudad no cayó cuando Senaquerib invadió Judá, en el 701 antes de Cristo?", lugar: "jerusalen", explica: "Senaquerib, rey de Asiria, invadió Judá en los días de Ezequías, pero Jerusalén no cayó.", apoyo: "Senaquerib, rey de Asiria, invade Judá en los días de Ezequías, pero Jerusalén no cae", ref: "2 Reyes 18:13" },
              { texto: "¿Adónde llevó Nabucodonosor a los primeros cautivos, entre ellos Daniel?", lugar: "babilonia", explica: "En el 605 antes de Cristo, Nabucodonosor sitió Jerusalén y llevó a Babilonia a los primeros cautivos, entre ellos Daniel.", apoyo: "Nabucodonosor sitia Jerusalén y lleva a Babilonia a los primeros cautivos, entre ellos Daniel", ref: "Daniel 1:1" },
            ],
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Hacia el 931 o 930 antes de Cristo el reino se dividió (1 Reyes 12:16)",
            ref: "1 Reyes 12:16",
            clave: {
              id: "pr-biblicos-avanzados-4-3-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se dividió el reino después de Salomón, y en qué se diferenciaban Israel y Judá?",
              ideas: [
                { id: "division", peso: 30, texto: "Roboam no quiso aliviar la carga del pueblo, y hacia el 931 o 930 las tribus del norte se separaron.", formas: ["roboam", "la carga", "931", "930", "tribus del norte", "se separ*"] },
                { id: "israel", peso: 35, texto: "Israel, al norte, tenía diez tribus, su capital en Samaria y varias familias de reyes.", formas: ["diez tribus", "samaria", "golpes de estado", "varias familias"] },
                { id: "juda", peso: 35, texto: "Judá, al sur, tenía Jerusalén con el templo y una sola familia de reyes, la de David.", formas: ["jerusalen", "el templo", "casa de david", "familia de david", "la de david", "una sola familia", "descendientes de david"] },
              ],
              errores: [
                { id: "capital-israel", texto: "La capital de Israel, el reino del norte, era Samaria.", formas: ["capital de israel (era|fue) jerusalen", "israel (tenia|tuvo) su capital en jerusalen"], anula: "israel" },
                { id: "capital-juda", texto: "La capital de Judá, el reino del sur, era Jerusalén.", formas: ["capital de juda (era|fue) samaria", "juda (tenia|tuvo) su capital en samaria"], anula: "juda" },
              ],
              modelo: "Roboam, hijo de Salomón, no quiso aliviar la carga del pueblo, y hacia el 931 o 930 el reino se dividió. Israel, al norte, tenía diez tribus y su capital en Samaria; Judá, al sur, tenía Jerusalén con el templo y la familia de David.",
            },
          },
          {
            apoyo: "Los dos tuvieron reyes que siguieron a Dios y reyes que lo dejaron, y a los dos Dios les mandó profetas",
            ref: "2 Reyes 17:6",
            clave: {
              id: "pr-biblicos-avanzados-4-3-a7-2",
              tipo: "corta",
              pregunta: "Un alumno cree que Israel y Judá eran el mismo reino. ¿En qué se diferenciaban, y qué tuvieron en común?",
              ideas: [
                { id: "israel", peso: 35, texto: "Israel, al norte: diez tribus, capital en Samaria y varias familias de reyes; cayó ante Asiria en el 722.", formas: ["diez tribus", "samaria", "golpes de estado", "varias familias", "722", "asiria"] },
                { id: "juda", peso: 35, texto: "Judá, al sur: Jerusalén con el templo y la familia de David; cayó ante Babilonia en el 587 o 586.", formas: ["jerusalen", "el templo", "familia de david", "casa de david", "la de david", "587", "586", "babilonia"] },
                { id: "comun", peso: 30, texto: "Los dos tuvieron reyes que siguieron a Dios y reyes que lo dejaron, y a los dos Dios les mandó profetas.", formas: ["profetas", "los dos tuvieron", "ambos tuvieron", "reyes que (siguieron|dejaron|lo dejaron)", "reyes (buenos|fieles)", "reyes (malos|infieles)"] },
              ],
              modelo: "Israel, al norte, tenía diez tribus y su capital en Samaria, y cayó en el 722. Judá, al sur, tenía Jerusalén con el templo y la familia de David, y cayó en el 587 o 586. A los dos Dios les mandó profetas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. El regreso con los persas
    "biblicos-avanzados-4-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué había prometido Dios por Jeremías a los cautivos en Babilonia?", reverso: "Que volverían a su tierra.", apoyo: "Pero Dios había prometido por Jeremías que volverían" },
              { frente: "¿Cuándo cayó Babilonia ante los persas?", reverso: "En el 539 antes de Cristo.", apoyo: "En el 539 antes de Cristo Babilonia cayó ante los persas" },
              { frente: "¿Con quién volvió el primer grupo?", reverso: "Con Zorobabel y el sumo sacerdote Josué, que pusieron los cimientos del templo.", apoyo: "El primer grupo vuelve con Zorobabel y el sumo sacerdote Josué, y pone los cimientos del templo" },
              { frente: "¿Cuándo se terminó el templo?", reverso: "En el sexto año del rey Darío, hacia el 515 antes de Cristo.", apoyo: "El templo se termina en el sexto año del rey Darío, hacia el 515 antes de Cristo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuál fue el primer año de Ciro como rey de Babilonia?", reverso: "El 538 antes de Cristo.", apoyo: "su primer año como rey de Babilonia fue el 538" },
              { frente: "¿Qué hizo Dios cuando la obra del templo se detuvo?", reverso: "Levantó a los profetas Hageo y Zacarías para animarla.", apoyo: "La obra se detiene por la oposición, y Dios levanta a los profetas Hageo y Zacarías para animarla" },
              { frente: "¿Qué era Nehemías en la corte de Persia?", reverso: "Copero del rey Artajerjes.", apoyo: "Nehemías, copero del rey Artajerjes, oró y pidió" },
              { frente: "¿Qué hacía Persia con muchos pueblos vencidos?", reverso: "Les permitía volver a sus tierras y restaurar sus templos.", apoyo: "Persia permitía que muchos pueblos volvieran a sus tierras y restauraran sus templos" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el fin del exilio y el templo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Ciro, rey de Persia, tomó Babilonia en el 539 antes de Cristo.", verdad: true, explica: "Ciro tomó Babilonia en el 539 antes de Cristo, y su primer año como rey de Babilonia fue el 538.", apoyo: "Ciro tomó Babilonia en el 539 antes de Cristo", ref: "Esdras 1:1-2" },
              { texto: "Babilonia permitía que los pueblos vencidos volvieran a sus tierras.", verdad: false, explica: "Babilonia llevaba cautivos a los pueblos vencidos y destruía sus templos; era Persia la que permitía volver.", apoyo: "Babilonia llevaba cautivos a los pueblos vencidos y destruía sus templos, como hizo con Jerusalén" },
              { texto: "El primer grupo que volvió puso los cimientos del templo.", verdad: true, explica: "El primer grupo volvió con Zorobabel y el sumo sacerdote Josué, y puso los cimientos del templo.", apoyo: "El primer grupo vuelve con Zorobabel y el sumo sacerdote Josué, y pone los cimientos del templo" },
            ],
          },
          {
            consigna: "Sobre cómo se reconstruyó el templo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Cuando la obra se detuvo, Dios levantó a Hageo y Zacarías para animarla.", verdad: true, explica: "La obra se detuvo por la oposición, y Dios levantó a los profetas Hageo y Zacarías para animarla.", apoyo: "Dios levanta a los profetas Hageo y Zacarías para animarla", ref: "Esdras 5:1" },
              { texto: "El templo se terminó en el primer año de Ciro, en el 538 antes de Cristo.", verdad: false, explica: "En el primer año de Ciro se permitió volver; el templo se terminó en el sexto año del rey Darío, hacia el 515.", apoyo: "El templo se termina en el sexto año del rey Darío, hacia el 515 antes de Cristo", ref: "Esdras 6:15" },
              { texto: "El segundo templo era más grande que el de Salomón.", verdad: false, explica: "El segundo templo era más pequeño que el de Salomón, y algunos lloraban al verlo; pero Dios estaba con ellos.", apoyo: "el segundo templo era más pequeño que el de Salomón, y algunos lloraban al verlo", ref: "Esdras 3:12" },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ubica el regreso en el tiempo de los persas. Ordena los hechos del primero al último.",
            eventos: [
              { texto: "Ciro toma Babilonia", fecha: "539 a. C." },
              { texto: "En su primer año como rey de Babilonia, Ciro permite volver", fecha: "538 a. C." },
              { texto: "Zorobabel y el sumo sacerdote Josué ponen los cimientos del templo", fecha: "El primer grupo" },
              { texto: "Se termina el templo, en el sexto año del rey Darío", fecha: "Hacia el 515 a. C." },
              { texto: "Esdras, escriba y sacerdote, llega para enseñar la ley", fecha: "Hacia el 458 a. C." },
              { texto: "Nehemías llega y reconstruye los muros de Jerusalén", fecha: "Hacia el 445 a. C." },
            ],
            apoyo: "El templo se terminó hacia el 515; Esdras llegó a enseñar la ley hacia el 458 y Nehemías reconstruyó los muros hacia el 445",
            explica: "Ciro tomó Babilonia en el 539 y permitió volver en el 538; el primer grupo, con Zorobabel, puso los cimientos, y el templo se terminó hacia el 515. Esdras llegó hacia el 458 y Nehemías hacia el 445.",
          },
          {
            consigna: "Ordena en el tiempo las etapas del regreso, de la caída de Babilonia a los muros.",
            eventos: [
              { texto: "Babilonia cae ante los persas", fecha: "539 a. C." },
              { texto: "La obra se detiene, y Hageo y Zacarías la animan", fecha: "Esdras 5:1" },
              { texto: "El templo queda terminado", fecha: "Hacia el 515 a. C." },
              { texto: "Llega Esdras a enseñar la ley", fecha: "Hacia el 458 a. C." },
              { texto: "En el año veinte de Artajerjes, Nehemías pide ir a Judá", fecha: "Hacia el 445 a. C." },
              { texto: "Los muros de Jerusalén quedan reconstruidos en cincuenta y dos días", fecha: "Nehemías 6:15" },
            ],
            apoyo: "Nehemías llega hacia el 445 y reconstruye los muros de Jerusalén en cincuenta y dos días",
            explica: "Babilonia cayó en el 539; la obra del templo se detuvo y Hageo y Zacarías la animaron, y el templo se terminó hacia el 515. Esdras llegó hacia el 458, y Nehemías, hacia el 445, reconstruyó los muros en cincuenta y dos días.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une a cada uno con lo que hizo en el tiempo de los persas.",
            pares: [
              ["Zorobabel y el sumo sacerdote Josué", "Vuelven con el primer grupo y ponen los cimientos"],
              ["Hageo y Zacarías", "Animan la obra cuando se detiene por la oposición"],
              ["Esdras, escriba y sacerdote", "Llega hacia el 458 para enseñar la ley"],
              ["Nehemías, copero del rey Artajerjes", "Llega hacia el 445 y reconstruye los muros"],
            ],
            apoyo: "Las etapas del regreso",
            explica: "Zorobabel y Josué volvieron con el primer grupo y pusieron los cimientos; Hageo y Zacarías animaron la obra; Esdras llegó hacia el 458 a enseñar la ley, y Nehemías, hacia el 445, reconstruyó los muros.",
          },
          {
            consigna: "¿Qué pasó en cada momento del tiempo de los persas? Une cada uno con su hecho.",
            pares: [
              ["El primer año de Ciro", "Jehová despierta el espíritu del rey: se permite volver"],
              ["El sexto año del rey Darío", "Se termina el templo, hacia el 515"],
              ["Hacia el 458 antes de Cristo", "Llega Esdras a enseñar la ley"],
              ["El año veinte de Artajerjes", "Nehemías pide ir a reedificar la ciudad"],
            ],
            apoyo: "Fue en el año veinte de Artajerjes, hacia el 445 antes de Cristo (Nehemías 2:1)",
            explica: "En el primer año de Ciro, Jehová despertó el espíritu del rey y se permitió volver; en el sexto año de Darío se terminó el templo; hacia el 458 llegó Esdras; y en el año veinte de Artajerjes, hacia el 445, Nehemías pidió ir a reedificar la ciudad.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            ref: "Jeremías 29:10",
            consigna: "Antes del regreso hubo una promesa. ¿Cuándo dijo Dios que visitaría a su pueblo? Toca las palabras que lo dicen.",
            texto: "Cuando en Babilonia se cumplan los [[setenta años]], yo os visitaré",
            apoyo: "Dios prometió por Jeremías el regreso después de setenta años (Jeremías 29:10) y lo cumplió",
            explica: "Dios prometió que, cuando se cumplieran los setenta años en Babilonia, visitaría a su pueblo para hacerlo volver; y lo cumplió.",
          },
          {
            ref: "Jeremías 29:10",
            consigna: "Dios prometió visitar a su pueblo en Babilonia. ¿Para qué despertaría sobre ellos su buena palabra? Toca las palabras que lo dicen.",
            texto: "yo os visitaré, y despertaré sobre vosotros mi buena palabra, [[para haceros volver a este lugar]]",
            apoyo: "Paso 1, recordar la promesa: Dios cumplió su palabra de los setenta años y sigue fiel (Jeremías 29:10)",
            explica: "Dios prometió despertar su buena palabra para hacer volver a su pueblo a su tierra, y lo cumplió: sigue fiel a su palabra.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "No menosprecies los comienzos pequeños",
            ref: "Jeremías 29:10",
            titulo: "La clase de la iglesia que empieza de nuevo",
            relato: [
              "Das la clase bíblica de adultos en una iglesia pequeña. Después de una división, la iglesia perdió su local y a muchos miembros.",
              "Ahora se reúnen en una sala prestada, y el pastor te pide una serie de clases sobre el regreso del exilio para animar a los que quedaron.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué empiezas la primera clase?",
                opciones: [
                  { texto: "Con la promesa de los setenta años: Dios la cumplió y sigue fiel.", bien: true, explica: "Lo primero es recordar la promesa: Dios cumplió su palabra de los setenta años y sigue fiel." },
                  { texto: "Con un plan para recuperar el local y a los miembros cuanto antes.", explica: "Antes de los planes se recuerda la promesa: Dios cumplió su palabra de los setenta años y sigue fiel." },
                  { texto: "Con la lista de errores de los que se fueron, para no repetirlos.", explica: "Para animar a una iglesia que reconstruye, se empieza por recordar la promesa de Dios, que sigue fiel." },
                ],
                apoyo: "Paso 1, recordar la promesa: Dios cumplió su palabra de los setenta años y sigue fiel (Jeremías 29:10)",
                explica: "Dios prometió por Jeremías el regreso después de setenta años y lo cumplió: esa fidelidad anima a una iglesia que reconstruye.",
              },
              {
                tipo: "situacion",
                pregunta: "Una hermana llora porque la sala es mucho más pequeña que el local de antes. ¿Qué le dices?",
                opciones: [
                  { texto: "Que el segundo templo también era más pequeño, y Dios estaba con ellos.", bien: true, explica: "El segundo templo era más pequeño que el de Salomón, y algunos lloraban al verlo. Pero Dios estaba con ellos: no menosprecies los comienzos pequeños." },
                  { texto: "Que tiene razón: si la sala es más pequeña, Dios ya no está con la iglesia.", explica: "Dios estaba con los que volvieron, aunque el segundo templo era más pequeño: no menosprecies los comienzos pequeños." },
                  { texto: "Que deje de llorar, porque pronto tendrán un local más grande que el de antes.", explica: "El regreso del exilio es una historia de comienzos humildes, y Dios estaba con ellos: no menosprecies los comienzos pequeños." },
                ],
                apoyo: "el segundo templo era más pequeño que el de Salomón, y algunos lloraban al verlo (Esdras 3:12)",
                explica: "El regreso del exilio es una historia de comienzos humildes, pero Dios estaba con ellos.",
              },
              {
                tipo: "situacion",
                pregunta: "Algunos quieren dejar el culto para cuando tengan un local bien arreglado. ¿Qué les propones?",
                opciones: [
                  { texto: "Empezar por lo primero: el altar antes que los muros, como el pueblo.", bien: true, explica: "Al volver, el pueblo levantó el altar antes que los muros: se empieza por lo primero." },
                  { texto: "Arreglar primero el local, porque sin un buen lugar no se puede adorar a Dios.", explica: "El pueblo levantó el altar antes que los muros: no esperó a tener todo arreglado." },
                  { texto: "Suspender las reuniones hasta que todo esté listo, para que nadie se desanime.", explica: "Se empieza por lo primero, como el pueblo que levantó el altar antes que los muros (Esdras 3:2-3)." },
                ],
                apoyo: "Paso 2, empezar por lo primero, como el pueblo que levantó el altar antes que los muros (Esdras 3:2-3)",
                explica: "El pueblo que volvió levantó el altar antes que los muros: se empieza por lo primero.",
              },
              {
                tipo: "explica",
                apoyo: "Confío en que Dios cumple su palabra y me ayuda a reconstruir lo que se cayó",
                clave: {
                  id: "pr-biblicos-avanzados-4-4-a6-1",
                  tipo: "corta",
                  pregunta: "Para cerrar la serie, ¿qué les dirás sobre cómo cumplió Dios su palabra de los setenta años, y qué significa para la iglesia hoy?",
                  ideas: [
                    { id: "promesa", peso: 50, texto: "Dios prometió por Jeremías el regreso después de setenta años, y lo cumplió con Ciro.", formas: ["setenta anos", "70 anos", "jeremias", "ciro", "lo cumplio", "cumplio su palabra", "cumplio su promesa", "cumplio lo que prometio"] },
                    { id: "hoy", peso: 50, texto: "Dios sigue fiel: cumple su palabra y ayuda a reconstruir lo que se cayó.", formas: ["sigue fiel", "sigue siendo fiel", "es fiel", "cumple su palabra", "cumple sus promesas", "reconstruir lo que se cayo", "ayuda a reconstruir", "nos ayuda", "confi*"] },
                  ],
                  modelo: "Dios prometió por Jeremías que su pueblo volvería después de setenta años, y lo cumplió cuando Ciro permitió el regreso. Dios sigue fiel: cumple su palabra y nos ayuda a reconstruir lo que se cayó.",
                },
              },
            ],
          },
          {
            apoyo: "Dios es fiel a su palabra",
            ref: "Esdras 1:1",
            titulo: "¿Dios cumple lo que promete?",
            relato: [
              "Eres maestra de la clase de jóvenes. Esta semana, varios te contaron que oran por algo hace mucho tiempo y que ya dudan de que Dios cumpla sus promesas.",
              "Decides preparar una clase sobre cómo terminó el exilio en Babilonia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué promesa lees al empezar la clase?",
                opciones: [
                  { texto: "La de Jeremías: al cumplirse los setenta años, Dios los haría volver.", bien: true, explica: "Antes del regreso hubo una promesa: «Cuando en Babilonia se cumplan los setenta años, yo os visitaré»." },
                  { texto: "La de Ciro: los judíos volverían a su tierra cuando Persia ganara su guerra.", explica: "La promesa fue de Dios, por Jeremías; Ciro fue el rey en cuyo primer año se cumplió." },
                  { texto: "La de Nehemías: los muros se levantarían en solo cincuenta y dos días.", explica: "Los muros se reconstruyeron en cincuenta y dos días, pero la promesa del regreso la dio Dios por Jeremías." },
                ],
                apoyo: "Antes del regreso hubo una promesa",
                explica: "Dios había prometido por Jeremías que volverían, cuando se cumplieran los setenta años en Babilonia.",
              },
              {
                tipo: "situacion",
                pregunta: "Un joven pregunta cómo se cumplió esa promesa. ¿Qué le respondes?",
                opciones: [
                  { texto: "Ciro tomó Babilonia en el 539, y en su primer año permitió volver.", bien: true, explica: "Ciro, rey de Persia, tomó Babilonia en el 539 antes de Cristo y en su primer año, el 538, permitió volver." },
                  { texto: "Nabucodonosor se arrepintió y dejó volver a los judíos a Jerusalén.", explica: "Babilonia llevaba cautivos a los pueblos vencidos; fue Ciro, rey de Persia, quien permitió volver." },
                  { texto: "Los judíos escaparon solos de Babilonia, sin el permiso de ningún rey.", explica: "Ciro, rey de Persia, permitió volver en su primer año: así se cumplió la palabra de Jehová." },
                ],
                apoyo: "Ciro, rey de Persia, tomó Babilonia en el 539 antes de Cristo y en su primer año permitió volver",
                explica: "Así se cumplió la promesa: Ciro tomó Babilonia en el 539, y su primer año como rey de Babilonia fue el 538.",
              },
              {
                tipo: "situacion",
                pregunta: "Otra joven dice: Eso fue solo política de Persia, no Dios. ¿Qué le dices?",
                opciones: [
                  { texto: "Que la Biblia ve allí la mano de Dios, que despertó el espíritu de Ciro.", bien: true, explica: "Persia permitía que muchos pueblos volvieran, pero la Biblia ve detrás de esa política la mano de Dios, que despertó el espíritu de Ciro." },
                  { texto: "Que tiene razón: Dios no tuvo nada que ver con lo que decidió el rey Ciro.", explica: "La Biblia dice que Jehová despertó el espíritu de Ciro para que se cumpliera su palabra." },
                  { texto: "Que Persia nunca dejó que ningún pueblo vencido volviera a su propia tierra.", explica: "Persia permitía que muchos pueblos volvieran a sus tierras; la Biblia ve en eso la mano de Dios." },
                ],
                apoyo: "La Biblia ve detrás de esa política la mano de Dios, que despertó el espíritu de Ciro (Esdras 1:1)",
                explica: "La Biblia ve detrás de la política de Persia la mano de Dios, que despertó el espíritu de Ciro para que se cumpliera su palabra.",
              },
              {
                tipo: "explica",
                apoyo: "Dios prometió por Jeremías el regreso después de setenta años (Jeremías 29:10) y lo cumplió",
                clave: {
                  id: "pr-biblicos-avanzados-4-4-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué les enseña el fin del exilio a los jóvenes que dudan de que Dios cumpla sus promesas?",
                  ideas: [
                    { id: "cumplio", peso: 50, texto: "Dios prometió el regreso después de setenta años, y lo cumplió: Ciro permitió volver.", formas: ["setenta anos", "70 anos", "jeremias", "ciro", "lo cumplio", "cumplio su palabra", "cumplio su promesa", "cumplio lo que prometio"] },
                    { id: "confiar", peso: 50, texto: "Pueden confiar: Dios es fiel a su palabra y cumple sus promesas también hoy.", formas: ["confi*", "es fiel", "sigue fiel", "fiel a su palabra", "cumple sus promesas", "cumple su palabra", "cumplira"] },
                  ],
                  modelo: "Les enseña que Dios prometió por Jeremías el regreso después de setenta años, y lo cumplió cuando Ciro permitió volver. Por eso pueden confiar: Dios es fiel a su palabra y cumple sus promesas también hoy.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Ciro, rey de Persia, tomó Babilonia en el 539 antes de Cristo y en su primer año permitió volver (Esdras 1:1-2)",
            ref: "Esdras 1:1-2",
            clave: {
              id: "pr-biblicos-avanzados-4-4-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo terminó el exilio en Babilonia, y cómo se reconstruyó el templo?",
              ideas: [
                { id: "ciro", peso: 40, texto: "Ciro, rey de Persia, tomó Babilonia en el 539 y en su primer año permitió volver.", formas: ["ciro", "persia", "persas", "539", "538", "permitio volver", "permitio el regreso", "dejo volver"] },
                { id: "obra", peso: 30, texto: "El primer grupo, con Zorobabel y Josué, puso los cimientos; la obra se detuvo, y Hageo y Zacarías la animaron.", formas: ["zorobabel", "cimientos", "hageo", "zacarias", "se detuvo", "oposicion", "primer grupo"] },
                { id: "templo", peso: 30, texto: "El templo se terminó en el sexto año de Darío, hacia el 515.", formas: ["515", "dario", "termin* el templo", "templo se termin*", "sexto ano"] },
              ],
              modelo: "Ciro, rey de Persia, tomó Babilonia en el 539 y en su primer año permitió volver. El primer grupo, con Zorobabel y Josué, puso los cimientos; la obra se detuvo, pero Hageo y Zacarías la animaron, y el templo se terminó hacia el 515.",
            },
          },
          {
            apoyo: "La Biblia ve detrás de esa política la mano de Dios, que despertó el espíritu de Ciro (Esdras 1:1)",
            ref: "Esdras 1:1",
            clave: {
              id: "pr-biblicos-avanzados-4-4-a7-2",
              tipo: "corta",
              pregunta: "¿En qué se diferenciaba Persia de Babilonia en el trato a los pueblos vencidos, y qué ve la Biblia detrás de eso?",
              ideas: [
                { id: "babilonia", peso: 30, texto: "Babilonia llevaba cautivos a los pueblos vencidos y destruía sus templos.", formas: ["llevaba cautivos", "cautiv*", "destruia sus templos", "destruia los templos", "destru*"] },
                { id: "persia", peso: 35, texto: "Persia permitía que volvieran a sus tierras y restauraran sus templos, como hizo con los judíos.", formas: ["permitia que volvieran", "permitia volver", "volvieran a sus tierras", "volver a sus tierras", "restaur*", "dejaba volver", "permitio volver", "reconstruir sus templos"] },
                { id: "dios", peso: 35, texto: "La Biblia ve detrás la mano de Dios, que despertó el espíritu de Ciro.", formas: ["mano de dios", "desperto el espiritu", "desperto a ciro", "espiritu de ciro", "dios (movio|uso|guio) a ciro", "obra de dios"] },
              ],
              errores: [
                { id: "al-reves", texto: "Era Babilonia la que llevaba cautivos; Persia permitía volver.", formas: ["persia llevaba cautivos", "babilonia (permitia|dejaba) volver"], anula: "persia" },
              ],
              modelo: "Babilonia llevaba cautivos a los pueblos vencidos y destruía sus templos. Persia, en cambio, permitía que volvieran a sus tierras y restauraran sus templos. La Biblia ve detrás la mano de Dios, que despertó el espíritu de Ciro.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Entre los dos testamentos
    "biblicos-avanzados-4-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuántos años pasan entre Malaquías y Mateo?", reverso: "Unos cuatrocientos años, sin un profeta en la Biblia.", apoyo: "Entre Malaquías y Mateo pasan unos cuatrocientos años sin un profeta en la Biblia" },
              { frente: "¿En qué año venció Alejandro Magno a los persas en Issos?", reverso: "En el 333 antes de Cristo.", apoyo: "Alejandro venció en el 333 antes de Cristo" },
              { frente: "¿Qué se tradujo en Alejandría en el siglo III antes de Cristo?", reverso: "La ley de Moisés al griego: así empieza la Septuaginta.", apoyo: "En Alejandría se traduce al griego la ley de Moisés: empieza la Septuaginta" },
              { frente: "¿Quién tomó Jerusalén en el 63 antes de Cristo?", reverso: "El general romano Pompeyo.", apoyo: "El general romano Pompeyo toma Jerusalén" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pasó con el imperio de Alejandro cuando murió?", reverso: "Sus generales se lo repartieron.", apoyo: "Muere Alejandro y sus generales se reparten el imperio" },
              { frente: "Hacia el 200 antes de Cristo, ¿de quién a quién pasó Judea?", reverso: "De los Ptolomeos de Egipto a los Seléucidas de Siria.", apoyo: "Judea pasa de los Ptolomeos de Egipto a los Seléucidas de Siria" },
              { frente: "¿Qué hizo Antíoco IV Epífanes en el 167 antes de Cristo?", reverso: "Profanó el templo y persiguió a los judíos fieles.", apoyo: "Antíoco IV Epífanes profana el templo y persigue a los judíos fieles" },
              { frente: "¿Qué hizo Herodes el Grande, que reinó del 37 al 4 antes de Cristo?", reverso: "Reinó en Judea y amplió el templo.", apoyo: "Herodes el Grande reina en Judea y amplía el templo" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena en el tiempo los hechos entre los dos testamentos, del primero al último.",
            eventos: [
              { texto: "Alejandro Magno vence a los persas en Issos", fecha: "333 a. C." },
              { texto: "Muere Alejandro y sus generales se reparten el imperio", fecha: "323 a. C." },
              { texto: "En Alejandría se traduce al griego la ley de Moisés", fecha: "Siglo III a. C." },
              { texto: "Judea pasa de los Ptolomeos a los Seléucidas", fecha: "Hacia el 200 a. C." },
              { texto: "Antíoco IV Epífanes profana el templo", fecha: "167 a. C." },
              { texto: "El general romano Pompeyo toma Jerusalén", fecha: "63 a. C." },
            ],
            apoyo: "Entre los dos testamentos",
            explica: "Alejandro venció en Issos en el 333 y murió en el 323; en el siglo III empezó la Septuaginta; hacia el 200 Judea pasó a los Seléucidas; Antíoco IV profanó el templo en el 167, y Pompeyo tomó Jerusalén en el 63.",
          },
          {
            consigna: "Ordena estos hechos en el tiempo, de los griegos a Herodes.",
            eventos: [
              { texto: "Alejandro domina todo el oriente", fecha: "333 a. C." },
              { texto: "Empieza la Septuaginta, la ley de Moisés en griego", fecha: "Siglo III a. C." },
              { texto: "Antíoco IV persigue a los judíos fieles", fecha: "167 a. C." },
              { texto: "Los macabeos purifican el templo: nace la fiesta de la dedicación", fecha: "164 a. C." },
              { texto: "Roma llega: Pompeyo toma Jerusalén", fecha: "63 a. C." },
              { texto: "Herodes el Grande reina en Judea y amplía el templo", fecha: "37 al 4 a. C." },
            ],
            apoyo: "Antíoco IV profanó el templo en el 167, los macabeos lo purificaron en el 164",
            explica: "Alejandro dominó el oriente desde el 333; en el siglo III empezó la Septuaginta; Antíoco IV persiguió a los fieles en el 167 y los macabeos purificaron el templo en el 164; Pompeyo llegó en el 63 y Herodes reinó del 37 al 4.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es del mundo de Malaquías o del mundo de Mateo? Lleva cada frase a su grupo.",
            grupos: ["El mundo de Malaquías", "El mundo de Mateo"],
            frases: [
              { texto: "Gobiernan los persas", grupo: 0 },
              { texto: "No se habla de fariseos ni de saduceos", grupo: 0 },
              { texto: "Se promete que vendrá el mensajero del Señor", grupo: 0 },
              { texto: "Gobiernan los romanos, con reyes como Herodes", grupo: 1 },
              { texto: "Además del arameo, el griego une a todo el imperio", grupo: 1 },
              { texto: "Los fariseos y los saduceos son protagonistas", grupo: 1 },
              { texto: "Llega Juan el Bautista, el mensajero", grupo: 1 },
            ],
            apoyo: "Cuando el Nuevo Testamento empieza, el mundo es otro, y Dios lo había preparado",
            explica: "En Malaquías gobiernan los persas, no se habla de fariseos ni de saduceos y se promete el mensajero; en Mateo gobiernan los romanos, el griego une al imperio, fariseos y saduceos son protagonistas y llega Juan el Bautista.",
          },
          {
            consigna: "¿Pertenece al tiempo de Malaquías o al de Mateo? Lleva cada frase a su grupo.",
            grupos: ["Tiempo de Malaquías", "Tiempo de Mateo"],
            frases: [
              { texto: "Los persas gobiernan la tierra", grupo: 0 },
              { texto: "El mensajero del Señor todavía es una promesa", grupo: 0 },
              { texto: "No se menciona a fariseos ni a saduceos", grupo: 0 },
              { texto: "Roma gobierna, y Herodes es rey", grupo: 1 },
              { texto: "El griego se habla en todo el imperio", grupo: 1 },
              { texto: "Juan el Bautista ya llegó", grupo: 1 },
              { texto: "Fariseos y saduceos tienen un papel principal", grupo: 1 },
            ],
            apoyo: "En Malaquías se promete que vendrá el mensajero del Señor (Malaquías 3:1); en Mateo llega Juan el Bautista (Mateo 11:10)",
            explica: "En tiempos de Malaquías gobiernan los persas y el mensajero es una promesa; en tiempos de Mateo gobiernan los romanos, el griego une al imperio, los fariseos y los saduceos son protagonistas y llega Juan el Bautista.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa el origen de la fiesta de la dedicación de Juan 10:22.",
            texto: "La fiesta de la dedicación, hoy llamada [[Janucá]], recordaba cuando los [[macabeos]] purificaron el [[templo]] en el 164 antes de Cristo.",
            distractores: ["Pascua", "romanos", "palacio"],
            errores: {
              Pascua: "La fiesta de la dedicación se llama hoy Janucá.",
              romanos: "Los que purificaron el templo en el 164 fueron los macabeos; Roma llegó en el 63.",
              palacio: "Lo que purificaron fue el templo, que Antíoco IV había profanado.",
            },
            apoyo: "Esa fiesta, hoy llamada Janucá, recordaba la purificación del templo en el 164 antes de Cristo, después de que Antíoco IV lo profanara",
            ref: "Juan 10:22-23",
            explica: "La fiesta de la dedicación, hoy llamada Janucá, recordaba la purificación del templo en el 164 antes de Cristo, después de que Antíoco IV lo profanara.",
          },
          {
            consigna: "Completa de dónde vienen los grupos judíos del tiempo de Jesús.",
            texto: "Los grupos judíos del tiempo de Jesús, fariseos, [[saduceos]] y [[esenios]], aparecen o crecen en los años entre [[Malaquías]] y Mateo.",
            distractores: ["romanos", "griegos", "Moisés"],
            errores: {
              romanos: "Los romanos no eran un grupo judío: los grupos eran los fariseos, los saduceos y los esenios.",
              griegos: "Los grupos judíos de ese tiempo eran los fariseos, los saduceos y los esenios.",
              "Moisés": "Estos grupos aparecen o crecen en los años entre Malaquías y Mateo.",
            },
            apoyo: "Los grupos judíos: fariseos, saduceos y esenios, que aparecen o crecen en este tiempo",
            explica: "Los fariseos, los saduceos y los esenios aparecen o crecen en el tiempo entre los dos testamentos: en Malaquías no se habla de fariseos ni de saduceos, y en Mateo son protagonistas.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre los grupos judíos tiene un error. Tócala.",
            frases: [
              "Los fariseos, los saduceos y los esenios aparecen o crecen entre los dos testamentos.",
              "En el libro de Malaquías ya se habla mucho de los fariseos y de los saduceos.",
              "En el evangelio de Mateo, los fariseos y los saduceos son protagonistas.",
              "Conocer este tiempo explica por qué hay fariseos y saduceos en el Nuevo Testamento.",
            ],
            malo: 1,
            correccion: "En Malaquías no se habla de fariseos ni de saduceos; en Mateo son protagonistas.",
            apoyo: "En Malaquías no se habla de fariseos ni de saduceos; en Mateo son protagonistas",
            explica: "En Malaquías no se habla de fariseos ni de saduceos, y en Mateo son protagonistas: estos grupos aparecen o crecen en el tiempo entre los dos testamentos.",
          },
          {
            consigna: "Una de estas frases sobre la fiesta de la dedicación tiene un error. Tócala.",
            frases: [
              "Juan cuenta que se celebraba en Jerusalén y que era invierno.",
              "Hoy esa fiesta se llama Janucá.",
              "Recordaba la purificación del templo en el 164 antes de Cristo.",
              "Antíoco IV la creó para celebrar que había profanado el templo.",
            ],
            malo: 3,
            correccion: "La fiesta nació cuando los macabeos purificaron el templo, después de que Antíoco IV lo profanara.",
            apoyo: "Los macabeos purifican el templo: nace la fiesta de la dedicación",
            explica: "Antíoco IV profanó el templo en el 167; los macabeos lo purificaron en el 164, y de allí nace la fiesta de la dedicación, hoy llamada Janucá.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un alumno de tu clase te pregunta: Si entre Malaquías y Mateo no hay libros, ¿Dios se olvidó de su pueblo esos años?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que el silencio no fue abandono: Dios estaba preparando el mundo.", bien: true, explica: "Pasaron unos cuatrocientos años sin nuevos libros proféticos, pero no sin historia: el silencio no fue abandono; Dios estaba preparando el mundo." },
              { texto: "Que sí: en esos años Dios dejó a su pueblo solo y no hizo nada en la historia.", explica: "No fue un tiempo sin historia: llegaron los griegos, se tradujo la Biblia al griego, lucharon los macabeos y llegó Roma; Dios estaba preparando el mundo." },
              { texto: "Que en esos años no pasó nada importante, y por eso no hay nada escrito.", explica: "Fueron unos cuatrocientos años sin un profeta en la Biblia, pero no sin historia." },
              { texto: "Que Dios habló igual que antes, pero que esos libros se perdieron todos.", explica: "Fueron unos cuatrocientos años sin nuevos libros proféticos en la Biblia evangélica; el silencio no fue abandono." },
            ],
            apoyo: "Paso 6, concluir: el silencio no fue abandono; Dios estaba preparando el mundo",
            ref: "Gálatas 4:4",
            explica: "Entre Malaquías y Mateo pasaron unos cuatrocientos años sin un profeta en la Biblia, pero no sin historia: Dios estaba preparando el mundo para el cumplimiento del tiempo.",
          },
          {
            caso: "Una hermana de tu grupo de estudio te escribe: ¿Por qué los apóstoles citan muchas veces la Septuaginta? ¿Qué es eso?",
            pregunta: "¿Qué le explicas?",
            opciones: [
              { texto: "Que es la Biblia hebrea en griego, leída por judíos de todo el imperio.", bien: true, explica: "La Septuaginta, la Biblia hebrea traducida al griego, la usaron muchos judíos y los primeros cristianos: fue parte de la preparación para el evangelio." },
              { texto: "Que es un libro romano de leyes que los apóstoles usaban para defenderse.", explica: "La Septuaginta es la Biblia hebrea traducida al griego, que empezó en Alejandría en el siglo III antes de Cristo." },
              { texto: "Que es una traducción que hicieron los apóstoles después de la resurrección.", explica: "Empezó mucho antes: en el siglo III antes de Cristo se tradujo en Alejandría la ley de Moisés al griego." },
              { texto: "Que es el nombre del grupo de setenta discípulos que Jesús envió a predicar.", explica: "La Septuaginta es la Biblia hebrea traducida al griego, que leían los judíos en todo el imperio." },
            ],
            apoyo: "La Septuaginta: la Biblia hebrea traducida al griego, que usaron muchos judíos y los primeros cristianos",
            ref: "Gálatas 4:4",
            explica: "Muchos ven en ese tiempo una preparación: una lengua común, caminos, paz y una Biblia en griego que leían los judíos en todo el imperio.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Muchos ven en ese tiempo una preparación: una lengua común, caminos, paz y una Biblia en griego que leían los judíos en todo el imperio",
            ref: "Gálatas 4:4",
            clave: {
              id: "pr-biblicos-avanzados-4-5-a7-1",
              tipo: "corta",
              pregunta: "Gálatas 4:4 dice que Dios envió a su Hijo en el cumplimiento del tiempo. ¿Cómo preparó el mundo el tiempo entre los dos testamentos?",
              ideas: [
                { id: "lengua", peso: 35, texto: "Había una lengua común, el griego, y una Biblia en griego que leían los judíos en todo el imperio.", formas: ["lengua comun", "idioma comun", "griego", "septuaginta", "biblia en griego"] },
                { id: "caminos", peso: 30, texto: "Había caminos y paz para viajar.", formas: ["caminos", "paz", "carreteras", "viajar"] },
                { id: "preparo", peso: 35, texto: "Dios estaba preparando el mundo: el silencio no fue abandono.", formas: ["preparando", "preparado", "no fue abandono", "dios (estaba|estuvo) obrando", "dios obraba", "sinagoga*", "esperanza del mesias"] },
              ],
              modelo: "Dios estaba preparando el mundo: había una lengua común, el griego, caminos y paz para viajar, y una Biblia en griego que leían los judíos en todo el imperio. Así llegó el cumplimiento del tiempo.",
            },
          },
          {
            apoyo: "Confío en que Dios obra aun en los tiempos en que parece callar",
            ref: "Gálatas 4:4",
            clave: {
              id: "pr-biblicos-avanzados-4-5-a7-2",
              tipo: "corta",
              pregunta: "¿Qué dejó el tiempo entre los testamentos que ayudó al evangelio, y qué nos enseña ese tiempo sobre Dios?",
              ideas: [
                { id: "dejo", peso: 50, texto: "La Septuaginta, las sinagogas en todo el imperio y la esperanza del Mesías.", formas: ["septuaginta", "sinagoga*", "biblia en griego", "esperanza del mesias", "esperaban al mesias", "lengua comun", "griego"] },
                { id: "obra", peso: 50, texto: "Dios obra aun en los tiempos en que parece callar: el silencio no fue abandono.", formas: ["calla*", "no fue abandono", "silencio", "dios obra*", "obrando", "estaba preparando", "preparando el mundo"] },
              ],
              errores: [
                { id: "abandono", texto: "El silencio no fue abandono: Dios estaba preparando el mundo.", formas: ["abandon*", "se olvido", "los olvido"], anula: "obra" },
              ],
              modelo: "Dejó la Septuaginta, las sinagogas en todo el imperio y la esperanza del Mesías, que ayudaron al evangelio. Ese tiempo enseña que Dios obra aun cuando parece callar: el silencio no fue abandono.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. El mundo romano de Jesús y de Pablo
    "biblicos-avanzados-4-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Quién era emperador cuando nació Jesús?", reverso: "Augusto, que gobernó del 27 antes de Cristo al 14 después de Cristo.", apoyo: "Augusto gobernó desde el 27 antes de Cristo hasta el 14 después de Cristo" },
              { frente: "¿Qué cargo tenía Poncio Pilato, y en qué años?", reverso: "Fue prefecto de Judea del 26 al 36.", apoyo: "Poncio Pilato, prefecto de Judea del 26 al 36" },
              { frente: "¿Dónde se crió Jesús e hizo gran parte de su ministerio?", reverso: "En Galilea, al norte, alrededor del mar de Galilea.", apoyo: "Galilea, al norte, alrededor del mar de Galilea: allí se crió Jesús y hizo gran parte de su ministerio" },
              { frente: "¿Quién era Caifás?", reverso: "El sumo sacerdote en Jerusalén.", apoyo: "Caifás, sumo sacerdote en Jerusalén" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿En qué años fue emperador Tiberio?", reverso: "Del 14 al 37.", apoyo: "Tiberio, emperador del 14 al 37" },
              { frente: "¿Quién era Herodes Antipas?", reverso: "El tetrarca de Galilea que mató a Juan el Bautista.", apoyo: "Herodes Antipas, tetrarca de Galilea, el que mató a Juan el Bautista" },
              { frente: "¿Qué era la Decápolis?", reverso: "Un grupo de ciudades griegas.", apoyo: "la Decápolis, un grupo de ciudades griegas" },
              { frente: "¿Qué pasó con el templo de Jerusalén en el año 70?", reverso: "Tito lo destruyó.", apoyo: "Tito destruyó el templo de Jerusalén en el año 70" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une a cada gobernante con su cargo y sus años.",
            pares: [
              ["Augusto", "Emperador del 27 a. C. al 14 d. C."],
              ["Tiberio", "Emperador del 14 al 37"],
              ["Herodes el Grande", "Rey de Judea hasta su muerte, hacia el 4 a. C."],
              ["Poncio Pilato", "Prefecto de Judea del 26 al 36"],
              ["Herodes Antipas", "Tetrarca de Galilea"],
            ],
            apoyo: "Los que gobernaban en tiempos de Jesús",
            explica: "Augusto fue emperador del 27 a. C. al 14 d. C., y Tiberio del 14 al 37; Herodes el Grande fue rey de Judea hasta su muerte, hacia el 4 a. C.; Pilato, prefecto de Judea del 26 al 36; y Herodes Antipas, tetrarca de Galilea.",
          },
          {
            consigna: "Une cada región del tiempo de Jesús con su descripción.",
            pares: [
              ["Galilea", "Al norte, alrededor del mar: allí se crió Jesús"],
              ["Samaria", "En el centro: sus habitantes y los judíos no se trataban"],
              ["Judea", "Al sur, con Jerusalén y el templo"],
              ["Perea", "Al este del Jordán"],
              ["La Decápolis", "Un grupo de ciudades griegas"],
            ],
            apoyo: "Las regiones del tiempo de Jesús",
            explica: "Galilea, al norte, donde se crió Jesús; Samaria, en el centro, cuyos habitantes no se trataban con los judíos; Judea, al sur, con Jerusalén y el templo; Perea, al este del Jordán; y la Decápolis, un grupo de ciudades griegas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el mundo romano de Jesús y de Pablo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los caminos romanos y la paz del imperio permitían viajar por tierra y por mar.", verdad: true, explica: "Así era: los caminos romanos y la paz del imperio permitían viajar por tierra y por mar.", apoyo: "Los caminos romanos y la paz del imperio permitían viajar por tierra y por mar" },
              { texto: "El Nuevo Testamento se escribió en hebreo, y no en griego.", verdad: false, explica: "El griego común se hablaba en todo el oriente, y en griego se escribió el Nuevo Testamento.", apoyo: "El griego común se hablaba en todo el oriente, y en griego se escribió el Nuevo Testamento" },
              { texto: "Las sinagogas de muchas ciudades fueron la primera puerta para Pablo.", verdad: true, explica: "Las sinagogas de los judíos en muchas ciudades fueron la primera puerta para Pablo.", apoyo: "Las sinagogas de los judíos en muchas ciudades fueron la primera puerta para Pablo", ref: "Hechos 17:2" },
            ],
          },
          {
            consigna: "Sobre los gobernantes del tiempo de Jesús: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Caifás era el gobernador romano de Judea.", verdad: false, explica: "Caifás era el sumo sacerdote en Jerusalén; el prefecto de Judea era Poncio Pilato.", apoyo: "Caifás, sumo sacerdote en Jerusalén", ref: "Juan 18:13" },
              { texto: "Jesús nació en los días de Herodes el Grande, rey de Judea.", verdad: true, explica: "Herodes el Grande fue rey de Judea hasta su muerte, hacia el 4 antes de Cristo, y Jesús nació en sus días.", apoyo: "Jesús nació en sus días (Mateo 2:1)", ref: "Mateo 2:1" },
              { texto: "En el año 70, Pilato destruyó el templo de Jerusalén.", verdad: false, explica: "Pilato gobernó Judea del 26 al 36; fue Tito quien destruyó el templo de Jerusalén en el año 70.", apoyo: "Tito destruyó el templo de Jerusalén en el año 70" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Lucas presenta a Jesús en la historia real, con nombres que podemos comprobar",
            ref: "Lucas 3:1",
            titulo: "Los nombres de Lucas 3",
            relato: [
              "Eres maestro de la escuela dominical de adultos. Esta semana enseñas Lucas 3, el comienzo del ministerio de Juan el Bautista.",
              "Al leer los dos primeros versículos, un alumno se queja: ¿Para qué tantos nombres? Eso no nos sirve.",
              "Decides usar esos nombres para ubicar en la historia el ministerio de Jesús.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero con Lucas 3:1-2?",
                opciones: [
                  { texto: "Anoto los nombres: Tiberio, Pilato, Herodes, Felipe, Lisanias, Anás y Caifás.", bien: true, explica: "El primer paso es leer Lucas 3:1-2 y anotar los nombres: Tiberio, Pilato, Herodes, Felipe, Lisanias, Anás y Caifás." },
                  { texto: "Salto esos dos versículos y empiezo en el 3, donde está lo que importa de verdad.", explica: "Esos nombres sirven para ubicar el ministerio en la historia: se leen y se anotan." },
                  { texto: "Busco solo a Juan y a Jesús, y dejo los demás nombres porque no ayudan en nada.", explica: "Lucas presenta a Jesús en la historia real, con nombres que podemos comprobar." },
                ],
                apoyo: "Paso 1, leer Lucas 3:1-2 y anotar los nombres: Tiberio, Pilato, Herodes, Felipe, Lisanias, Anás y Caifás",
                explica: "Lucas fecha el comienzo del ministerio de Juan con los gobernantes de su tiempo: esos nombres permiten ubicarlo en la historia.",
              },
              {
                tipo: "situacion",
                pregunta: "El alumno pregunta en qué año cayó el año quince de Tiberio. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que el cálculo más común lo pone hacia el 28 o 29 después de Cristo.", bien: true, explica: "El año 15 de Tiberio cae, según el cálculo más común, hacia el 28 o 29 después de Cristo." },
                  { texto: "Que fue en el año 30 exacto, sin ningún margen ni duda de ninguna clase.", explica: "No pongas un año exacto donde la historia da un margen: di hacia el 28 o el 29." },
                  { texto: "Que fue en el año 14, cuando Tiberio empezó a ser el emperador de Roma.", explica: "Tiberio fue emperador del 14 al 37; su año quince cae hacia el 28 o 29." },
                ],
                apoyo: "Paso 2, buscar sus fechas: el año 15 de Tiberio cae, según el cálculo más común, hacia el 28 o 29 después de Cristo",
                explica: "El cálculo más común pone el año quince de Tiberio hacia el 28 o el 29 después de Cristo: se dice con su margen.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo muestras que el ministerio de Jesús cabe en esos años?",
                opciones: [
                  { texto: "Pilato gobernó Judea del 26 al 36: el ministerio cabe en esos años.", bien: true, explica: "Pilato gobernó del 26 al 36: el ministerio de Jesús cabe dentro de esos años." },
                  { texto: "Augusto gobernó hasta el año 14: el ministerio cabe dentro de sus años.", explica: "Augusto gobernó hasta el 14 después de Cristo; el ministerio de Jesús fue en tiempos de Tiberio y de Pilato." },
                  { texto: "Herodes el Grande reinó hasta el año 70: el ministerio cabe en su reino.", explica: "Herodes el Grande murió hacia el 4 antes de Cristo; en el año 70, Tito destruyó el templo." },
                ],
                apoyo: "Paso 3, notar que Pilato gobernó del 26 al 36: el ministerio de Jesús cabe dentro de esos años",
                explica: "Lucas 3:1 nombra a Pilato como gobernador de Judea, y Pilato gobernó del 26 al 36: el ministerio de Jesús cabe en esos años.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, aplicar: nuestra fe no descansa en mitos, sino en hechos que ocurrieron en un lugar y un tiempo",
                clave: {
                  id: "pr-biblicos-avanzados-4-6-a4-1",
                  tipo: "corta",
                  pregunta: "¿Qué le dirás al alumno sobre por qué Lucas da tantos nombres y fechas?",
                  ideas: [
                    { id: "historia", peso: 50, texto: "Lucas presenta a Jesús en la historia real, con nombres que podemos comprobar.", formas: ["historia real", "nombres que (podemos|se pueden) comprobar", "comprob*", "verific*", "personas reales", "hechos reales", "en la historia"] },
                    { id: "fe", peso: 50, texto: "Nuestra fe no descansa en mitos, sino en hechos que ocurrieron en un lugar y un tiempo.", formas: ["no descansa en mitos", "no (son|es) (un|unos) mito*", "mitos", "hechos que ocurrieron", "hechos reales", "descansa en hechos", "no es un cuento", "un lugar y un tiempo", "lugar y tiempo", "ocurrieron de verdad", "pasaron de verdad"] },
                  ],
                  errores: [
                    { id: "mito", texto: "Nuestra fe no descansa en mitos, sino en hechos que ocurrieron.", formas: ["son mitos", "es un mito", "fue un mito", "es un cuento", "son cuentos", "es una leyenda"], anula: "fe" },
                  ],
                  modelo: "Le diré que Lucas presenta a Jesús en la historia real, con nombres que podemos comprobar. Nuestra fe no descansa en mitos, sino en hechos que ocurrieron en un lugar y un tiempo.",
                },
              },
            ],
          },
          {
            apoyo: "No es un cuento de había una vez, sino historia",
            ref: "Lucas 2:1",
            titulo: "La clase de Navidad",
            relato: [
              "Eres maestra de la clase de adultos, y en diciembre vas a enseñar el nacimiento de Jesús con Lucas 2.",
              "Una alumna te dice: Siempre oí la historia de Belén como un cuento bonito para niños.",
              "Decides empezar la clase ubicando el nacimiento en la historia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué dato de Lucas 2:1 usas para ubicar el nacimiento?",
                opciones: [
                  { texto: "El edicto de Augusto César, que gobernó del 27 a. C. al 14 d. C.", bien: true, explica: "Lucas 2:1 nombra el edicto de Augusto César; Augusto gobernó desde el 27 antes de Cristo hasta el 14 después de Cristo." },
                  { texto: "El año quince del imperio de Tiberio César, cuando Pilato gobernaba Judea.", explica: "Ese dato es de Lucas 3:1 y fecha el comienzo del ministerio de Juan; el nacimiento se ubica con el edicto de Augusto." },
                  { texto: "La destrucción del templo de Jerusalén por Tito, en el año 70 de nuestra era.", explica: "Tito destruyó el templo en el año 70; Lucas 2:1 ubica el nacimiento con el edicto de Augusto." },
                ],
                apoyo: "Augusto gobernó desde el 27 antes de Cristo hasta el 14 después de Cristo, y su decreto llevó a José y a María a Belén",
                explica: "Lucas ubica el nacimiento con el edicto de Augusto César, cuyo decreto llevó a José y a María a Belén.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué rey de Judea nombras para ubicar el nacimiento?",
                opciones: [
                  { texto: "Herodes el Grande: Jesús nació en sus días, y él murió hacia el 4 a. C.", bien: true, explica: "Herodes el Grande fue rey de Judea hasta su muerte, hacia el 4 antes de Cristo; Jesús nació en sus días (Mateo 2:1)." },
                  { texto: "Herodes Antipas, el tetrarca de Galilea que mandó matar a Juan el Bautista.", explica: "Herodes Antipas fue tetrarca de Galilea; Jesús nació en los días de Herodes el Grande." },
                  { texto: "Poncio Pilato, que fue el prefecto de Judea del 26 al 36 después de Cristo.", explica: "Pilato gobernó del 26 al 36, en tiempos del ministerio de Jesús; Jesús nació en los días de Herodes el Grande." },
                ],
                apoyo: "Herodes el Grande, rey de Judea hasta su muerte, hacia el 4 antes de Cristo; Jesús nació en sus días (Mateo 2:1)",
                explica: "Jesús nació en los días de Herodes el Grande, rey de Judea hasta su muerte, hacia el 4 antes de Cristo.",
              },
              {
                tipo: "situacion",
                pregunta: "La alumna quiere escribir en la pizarra el año exacto en que nació Jesús. ¿Qué le dices?",
                opciones: [
                  { texto: "Que no ponga un año exacto donde la historia da un margen.", bien: true, explica: "No pongas un año exacto donde la historia da un margen: la precisión honesta enseña más que una fecha inventada." },
                  { texto: "Que escriba cualquier año, porque nadie en la clase lo va a comprobar.", explica: "La precisión honesta enseña más que una fecha inventada." },
                  { texto: "Que borre todas las fechas, porque la Biblia no da ningún dato del tiempo.", explica: "Lucas da nombres y fechas que podemos comprobar; lo que no se hace es poner un año exacto donde la historia da un margen." },
                ],
                apoyo: "No pongas un año exacto donde la historia da un margen",
                explica: "La precisión honesta enseña más que una fecha inventada: se dan los nombres y los márgenes que da la historia.",
              },
              {
                tipo: "explica",
                apoyo: "Lucas lo cuenta con nombres y fechas: Augusto, Tiberio, Pilato, Herodes",
                clave: {
                  id: "pr-biblicos-avanzados-4-6-a4-2",
                  tipo: "corta",
                  pregunta: "¿Qué le enseñas a la alumna con Lucas 2:1 sobre el nacimiento de Jesús?",
                  ideas: [
                    { id: "augusto", peso: 50, texto: "Jesús nació en tiempos de Augusto, cuyo edicto llevó a José y a María a Belén.", formas: ["augusto", "edicto", "decreto", "empadron*", "censo", "jose y maria", "belen"] },
                    { id: "historia", peso: 50, texto: "No es un cuento de había una vez, sino historia, con nombres y fechas.", formas: ["no es un cuento", "no un cuento", "habia una vez", "es historia", "historia real", "en la historia", "historic*", "nombres y fechas", "comprob*", "ocurrio de verdad", "paso de verdad"] },
                  ],
                  errores: [
                    { id: "cuento", texto: "El nacimiento de Jesús no es un cuento: es historia.", formas: ["es un cuento", "fue un cuento", "es una leyenda", "es un mito"], anula: "historia" },
                  ],
                  modelo: "Le enseño que Jesús nació en tiempos de Augusto César, cuyo edicto llevó a José y a María a Belén. No es un cuento de había una vez, sino historia, con nombres y fechas que podemos comprobar.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            ref: "Hechos 17:26",
            consigna: "En Atenas, Pablo dijo qué fijó Dios sobre el tiempo de los pueblos. Toca las palabras que lo dicen.",
            texto: "les ha prefijado [[el orden de los tiempos]], y los límites de su habitación",
            apoyo: "La historia y la geografía están en las manos de Dios",
            explica: "Dios les ha prefijado a los pueblos el orden de los tiempos y los límites de su habitación: la historia y la geografía están en sus manos.",
          },
          {
            ref: "Hechos 17:26",
            consigna: "En Atenas, Pablo dijo qué fijó Dios sobre el lugar donde viven los pueblos. Toca las palabras que lo dicen.",
            texto: "les ha prefijado el orden de los tiempos, y [[los límites de su habitación]]",
            apoyo: "Pablo recordó que Dios fijó el orden de los tiempos y los límites de los pueblos (Hechos 17:26)",
            explica: "Dios les ha prefijado a los pueblos los límites de su habitación, y también el orden de los tiempos: Dios gobierna los lugares y los tiempos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que dijo Pablo en Atenas sobre Dios y los pueblos.",
            texto: "Pablo, que recorrió el imperio, dijo en Atenas que Dios fijó los [[tiempos]] y los [[límites]] de los pueblos: la historia y la [[geografía]] están en sus manos.",
            distractores: ["cultos", "pecados", "suerte"],
            errores: {
              cultos: "Pablo dijo que Dios fijó el orden de los tiempos de los pueblos.",
              pecados: "Dios fijó los límites de la habitación de los pueblos: dónde viven.",
              suerte: "La historia y la geografía están en las manos de Dios.",
            },
            apoyo: "dijo en Atenas que Dios fijó los tiempos y los límites de los pueblos",
            ref: "Hechos 17:26",
            explica: "En Atenas, Pablo dijo que Dios les ha prefijado a los pueblos el orden de los tiempos y los límites de su habitación: la historia y la geografía están en las manos de Dios.",
          },
          {
            consigna: "Completa cómo vive su fe quien conoce Hechos 17:26.",
            texto: "Vivo mi fe sabiendo que Dios [[gobierna]] los [[tiempos]] y los [[lugares]], también los míos.",
            distractores: ["ignora", "templos", "lujos"],
            errores: {
              ignora: "Dios no ignora los tiempos: los gobierna, y fijó el orden de los tiempos de los pueblos.",
              templos: "Dios gobierna los tiempos y los lugares de los pueblos.",
              lujos: "Dios gobierna los lugares: fijó los límites de la habitación de los pueblos.",
            },
            apoyo: "Vivo mi fe sabiendo que Dios gobierna los tiempos y los lugares, también los míos",
            ref: "Hechos 17:26",
            explica: "Pablo recordó que Dios fijó el orden de los tiempos y los límites de los pueblos: también gobierna mi tiempo y mi lugar.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La historia y la geografía están en las manos de Dios",
            ref: "Hechos 17:26",
            clave: {
              id: "pr-biblicos-avanzados-4-6-a7-1",
              tipo: "corta",
              pregunta: "¿Qué dijo Pablo en Atenas, en Hechos 17:26, sobre los pueblos, y qué enseña sobre cómo Dios gobierna la historia?",
              ideas: [
                { id: "sangre", peso: 30, texto: "Dios de una sangre hizo todo el linaje de los hombres.", formas: ["una sangre", "una misma sangre", "linaje de los hombres", "todo el linaje", "todos los pueblos", "toda la humanidad"] },
                { id: "fijo", peso: 40, texto: "Dios les prefijó el orden de los tiempos y los límites de su habitación.", formas: ["orden de los tiempos", "prefij*", "fijo los tiempos", "fijo el orden", "limites de su habitacion", "limites", "fronteras"] },
                { id: "manos", peso: 30, texto: "La historia y la geografía están en las manos de Dios.", formas: ["en (las|sus) manos", "manos de dios", "dios gobierna", "gobierna (los|la|el)", "control de dios", "dios (controla|dirige)"] },
              ],
              modelo: "Pablo dijo que Dios de una sangre hizo todo el linaje de los hombres y les prefijó el orden de los tiempos y los límites de su habitación. Así, la historia y la geografía están en las manos de Dios.",
            },
          },
          {
            apoyo: "Vivo mi fe sabiendo que Dios gobierna los tiempos y los lugares, también los míos",
            ref: "Hechos 17:26",
            clave: {
              id: "pr-biblicos-avanzados-4-6-a7-2",
              tipo: "corta",
              pregunta: "Un joven de tu grupo dice que nació en este país por pura casualidad. ¿Qué le explicas con Hechos 17:26?",
              ideas: [
                { id: "fijo", peso: 50, texto: "Dios les prefijó a los pueblos el orden de los tiempos y los límites de su habitación.", formas: ["orden de los tiempos", "prefij*", "fijo los tiempos", "fijo el orden", "limites de su habitacion", "limites", "fronteras"] },
                { id: "mio", peso: 50, texto: "Dios gobierna los tiempos y los lugares, también los suyos: no es casualidad.", formas: ["no es casualidad", "no es por casualidad", "no fue casualidad", "no fue por casualidad", "no es casual", "gobierna (los|la|su|tu|el)", "en (las|sus) manos", "manos de dios", "(lo|te|nos|me) puso"] },
              ],
              errores: [
                { id: "azar", texto: "Según Hechos 17:26, Dios fijó los tiempos y los límites de los pueblos: no es casualidad.", formas: ["es casualidad", "fue casualidad", "es pura casualidad", "por azar", "al azar"], anula: "mio" },
              ],
              modelo: "Le explico que Dios les prefijó a los pueblos el orden de los tiempos y los límites de su habitación. No es casualidad: Dios gobierna los tiempos y los lugares, también los suyos.",
            },
          },
        ],
      },
    ],
  },
};
