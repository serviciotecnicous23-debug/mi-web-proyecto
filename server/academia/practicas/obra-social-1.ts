/**
 * Las prácticas de la materia `obra-social-1` (especialidad Obra social y misericordia): Teología de la compasión. Hechas
 * solo con lo que dice cada lección (server/academia/contenido/obra-social-1.ts), con la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien sirve a los necesitados desde la iglesia (el grupo o el ministerio de misericordia, los
 * diáconos, el consejo y el pastor), siempre con dignidad y respeto: mirar a cada persona con su nombre, como imagen de
 * Dios; ayudar con dignidad y con futuro (la espiga); acercarse y acompañar en vez de mirar de lejos; no pasar de largo
 * ante el que es diferente, sirviendo en pareja y sin prometer lo que no se puede cumplir; organizar la ayuda con un
 * equipo de buen testimonio y con cuentas claras; y nunca poner la ayuda como condición para creer o venir al culto. En la
 * relación entre el evangelio y la acción social solo se pregunta lo que la lección afirma, con sus palabras: lo que dicen
 * Santiago 2, 1 Juan 3 y Efesios 2:10, que la Biblia une la palabra y la obra, lo que dice el Pacto de Lausana de 1974 en
 * sus artículos 5 y 6 (siempre como lo que dice el pacto) y que René Padilla la llamó misión integral; ninguna actividad
 * pide al alumno tomar otra posición. Ninguna actividad explica por qué Dios permite una muerte (la lección pide no dar
 * explicaciones de por qué pasó). No repite las actividades de Mayordomía (n2-mayordomia) ni de Ética (n4-etica).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_OBRA_SOCIAL_1: PracticasMateria = {
  materia: "obra-social-1",
  mision: {
    titulo: "Ojos para ver, manos para servir",
    intro:
      "Tu iglesia te pide empezar un ministerio de misericordia en el barrio, y vas a recorrer todo el camino: aprender a ver como Dios ve al huérfano, a la viuda, al extranjero y al pobre; abrir espigas, como enseñaba la ley; acercarte con la compasión de Jesús a la persona que sufre; detenerte, como el buen samaritano, ante el que es diferente; organizar la ayuda como la primera iglesia, para que nadie quede olvidado; y unir la palabra y la obra, distinguiendo el alivio, la rehabilitación y el desarrollo. Repasa las seis lecciones para tener listo cada paso.",
    cierre:
      "Ya sabes servir a los necesitados con el corazón de Dios: mirar a cada persona con su nombre, como imagen de Dios; ayudar con dignidad y con futuro; acercarte en vez de mirar de lejos; no pasar de largo junto al herido; organizar la ayuda con orden y cuentas claras; y mostrar con obras el amor que anuncias con palabras, sin poner la ayuda como condición. Lo que haces al más pequeño, a Cristo se lo haces.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El Dios que ve al necesitado
    "obra-social-1-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Éxodo 3:7, ¿qué le dijo Dios a Moisés que había visto?", reverso: "La aflicción de su pueblo, que estaba en Egipto.", apoyo: "Dios le dijo a Moisés: «Bien he visto la aflicción de mi pueblo que está en Egipto, y he oído su clamor»" },
              { frente: "¿Qué dice Dios en el versículo que sigue a Éxodo 3:7?", reverso: "Que ha descendido para librarlos.", apoyo: "y en el versículo siguiente dice que ha descendido para librarlos" },
              { frente: "¿Dónde empieza la compasión, según la lección?", reverso: "En Dios, no en nosotros.", apoyo: "La compasión no empieza en nosotros: empieza en Dios" },
              { frente: "¿Qué es servir al necesitado?", reverso: "Imitar el corazón de Dios.", apoyo: "Servir al necesitado es imitar el corazón de Dios" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿En qué cosas concretas se ve el amor de Dios por el necesitado?", reverso: "En pan, vestido y justicia.", apoyo: "Su amor se ve en cosas concretas: pan, vestido y justicia" },
              { frente: "¿Quién defiende a los que no tienen quién los defienda?", reverso: "Dios: ellos lo tienen por defensor.", apoyo: "Los que no tienen quién los defienda tienen a Dios por defensor" },
              { frente: "¿Es siempre culpa del pobre su pobreza?", reverso: "No: hay opresión, enfermedad, desastres y abandono.", apoyo: "La pobreza no siempre es culpa del pobre: hay opresión, enfermedad, desastres y abandono" },
              { frente: "¿De dónde nace la compasión de la iglesia?", reverso: "Del corazón de Dios, y no de la lástima.", apoyo: "Por eso la compasión de la iglesia no nace de la lástima, sino del corazón de Dios" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que hace Dios ante el sufrimiento de su pueblo.",
            texto: "Dios ve la [[aflicción]], oye el [[clamor]] y conoce las angustias de su pueblo, y baja a [[librar]].",
            distractores: ["riqueza", "silencio", "castigar"],
            errores: {
              riqueza: "Dios ve la aflicción de su pueblo: ve, oye y conoce el sufrimiento.",
              silencio: "Dios oye el clamor de los que sufren.",
              castigar: "Dios baja a librar: en el versículo siguiente dice que ha descendido para librarlos.",
            },
            apoyo: "Dios ve la aflicción, oye el clamor y conoce las angustias de su pueblo, y baja a librar (Éxodo 3:7-8)",
            ref: "Éxodo 3:7-8",
            explica: "Dios ve la aflicción, oye el clamor y conoce las angustias de su pueblo, y baja a librar: la compasión no empieza en nosotros, empieza en Dios.",
          },
          {
            consigna: "Completa lo que dice la lección sobre Éxodo 3:7.",
            texto: "Dios ve, oye y [[conoce]] las angustias de los que [[sufren]], y en el versículo siguiente dice que ha descendido para [[librarlos]].",
            distractores: ["ignora", "mandan", "juzgarlos"],
            errores: {
              ignora: "Dios ve, oye y conoce las angustias de los que sufren: no las pasa por alto.",
              mandan: "Dios conoce las angustias de los que sufren.",
              juzgarlos: "Dios dice que ha descendido para librarlos.",
            },
            apoyo: "Dios ve, oye y conoce las angustias de los que sufren, y en el versículo siguiente dice que ha descendido para librarlos",
            ref: "Éxodo 3:7-8",
            explica: "Dios ve, oye y conoce las angustias de los que sufren, y dice que ha descendido para librarlos: ve el sufrimiento y actúa para librar.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Dios hace justicia a los que no tienen quién los defienda. ¿A quiénes nombra este versículo? Toca las palabras que lo dicen.",
            texto: "hace justicia al [[huérfano]] y a la [[viuda]]; que ama también al [[extranjero]] dándole pan y vestido",
            apoyo: "Dios es el que «hace justicia al huérfano y a la viuda; que ama también al extranjero dándole pan y vestido»",
            ref: "Deuteronomio 10:18",
            explica: "Dios hace justicia al huérfano y a la viuda, y ama al extranjero dándole pan y vestido. Son tres de los cuatro vulnerables de la ley; el cuarto es el pobre.",
          },
          {
            consigna: "El salmista canta cómo cuida Jehová a los que no tienen quién los defienda. ¿A quiénes guarda y sostiene? Toca las palabras que lo dicen.",
            texto: "Jehová guarda a los [[extranjeros]]; Al [[huérfano]] y a la [[viuda]] sostiene",
            apoyo: "El salmista canta: «Jehová guarda a los extranjeros; Al huérfano y a la viuda sostiene»",
            ref: "Salmos 146:9",
            explica: "Jehová guarda a los extranjeros y sostiene al huérfano y a la viuda: los que no tienen quién los defienda tienen a Dios por defensor.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada vulnerable con lo que mandaba la ley de Dios para cuidarlo.",
            pares: [
              ["El huérfano", "No torcer su derecho"],
              ["La viuda", "No tomar en prenda su ropa"],
              ["El extranjero", "Amarlo, recordando de dónde sacó Dios a Israel"],
              ["El pobre", "Abrirle la mano y prestarle lo que necesite"],
            ],
            apoyo: "Reconocer a los cuatro vulnerables de la ley: el huérfano, la viuda, el extranjero y el pobre",
            ref: "Deuteronomio 24:17-19",
            explica: "La ley mandaba no torcer el derecho del huérfano, no tomar en prenda la ropa de la viuda, amar al extranjero, porque Israel también fue extranjero en Egipto, y abrirle la mano al pobre.",
          },
          {
            consigna: "¿Cuál de los cuatro vulnerables de la ley es cada persona de hoy? Une cada persona con su grupo.",
            pares: [
              ["Una familia que acaba de llegar de otro país", "El extranjero"],
              ["Una señora que perdió a su esposo hace poco", "La viuda"],
              ["Un niño que se quedó sin sus padres", "El huérfano"],
              ["Un hombre al que le falta lo necesario para vivir", "El pobre"],
            ],
            apoyo: "La ley nombra una y otra vez a cuatro vulnerables: la viuda, el huérfano, el extranjero y el pobre (Zacarías 7:10)",
            ref: "Zacarías 7:10",
            explica: "La ley nombra a cuatro vulnerables: la viuda, el huérfano, el extranjero y el pobre. Hoy son la mujer que perdió a su esposo, el niño sin padres, la familia que llega de otro país y el que no tiene lo necesario.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es mirar como el mundo o mirar como Dios? Lleva cada frase a su grupo.",
            grupos: ["Mirar como el mundo", "Mirar como Dios"],
            frases: [
              { texto: "Ver al pobre como un problema o un número", grupo: 0 },
              { texto: "Pensar que cada uno tiene lo que se merece", grupo: 0 },
              { texto: "Ayudar solo al que nos cae bien", grupo: 0 },
              { texto: "Ver al pobre como una persona con nombre, hecha a imagen de Dios", grupo: 1 },
              { texto: "Saber que muchos sufren por la injusticia, la enfermedad o un desastre", grupo: 1 },
              { texto: "Amar también al que no puede devolver el favor", grupo: 1 },
              { texto: "Amar también al extranjero", grupo: 1 },
            ],
            apoyo: "Como el mundo: ver al pobre como un problema o un número. Como Dios: verlo como una persona con nombre, hecha a su imagen",
            ref: "Génesis 1:27",
            explica: "Como el mundo, el pobre es un problema o un número, cada uno tiene lo que se merece y se ayuda solo al que cae bien. Como Dios, es una persona con nombre, hecha a su imagen; muchos sufren sin culpa, y se ama también al extranjero y al que no puede devolver el favor.",
          },
          {
            consigna: "El grupo de misericordia recorre el barrio. ¿Cada hermano mira como el mundo o como Dios? Lleva cada frase a su grupo.",
            grupos: ["Mira como el mundo", "Mira como Dios"],
            frases: [
              { texto: "Dice que los de la esquina son un problema para el barrio", grupo: 0 },
              { texto: "Dice que si no tienen trabajo es porque se lo merecen", grupo: 0 },
              { texto: "Quiere ayudar solo a los vecinos que le caen bien", grupo: 0 },
              { texto: "Anota el nombre de doña Carmen, que vive sola", grupo: 1 },
              { texto: "Pregunta a la familia Ramírez, que acaba de llegar, qué necesita", grupo: 1 },
              { texto: "Piensa en la madre que perdió su trabajo por una enfermedad", grupo: 1 },
              { texto: "Quiere servir también a la familia que llegó de otro país", grupo: 1 },
            ],
            apoyo: "Paso 4, poner nombre a las personas y no solo a los problemas: doña Carmen, que vive sola; la familia Ramírez, que acaba de llegar",
            explica: "Mirar como el mundo es ver problemas, pensar que cada uno tiene lo que se merece y ayudar solo al que cae bien. Mirar como Dios es poner nombre a las personas, saber que muchos sufren por la enfermedad o la injusticia y amar también al extranjero.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, orar juntos con Éxodo 3:7, pidiendo ojos para ver la aflicción que tenemos cerca",
            ref: "Éxodo 3:7",
            situacion: "Eres parte del grupo de misericordia de tu iglesia. La iglesia quiere empezar a servir en su barrio, pero no sabe por dónde, y el pastor les pide que primero aprendan a ver como Dios ve.",
            escenas: [
              {
                id: "e1",
                narra: "En la primera reunión, un hermano propone: Organicemos ya un programa grande para todo el barrio.",
                pregunta: "¿Qué propones tú?",
                opciones: [
                  { texto: "Orar juntos con Éxodo 3:7 y pedir ojos para ver la aflicción cercana.", valor: 2, explica: "Es el primer paso: orar juntos con Éxodo 3:7, pidiendo ojos para ver la aflicción que tenemos cerca. La compasión empieza con mirar.", siguiente: "e2" },
                  { texto: "Organizar ya el programa grande, porque las necesidades no pueden esperar.", valor: 0, explica: "Antes de organizar programas, se enseña al equipo a ver a las personas con su nombre y a escuchar su historia.", siguiente: "e1b" },
                  { texto: "Salir de una vez a caminar el barrio y anotar todo lo que se vea.", valor: 1, explica: "Caminar el barrio y anotar lo que se ve es el paso 2; el primero es orar juntos, pidiendo ojos para ver la aflicción que tenemos cerca.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "A las dos semanas el programa está listo, pero casi nadie del barrio llega, y nadie sabe qué necesitan los vecinos.",
                pregunta: "¿Qué hacen ahora?",
                opciones: [
                  { texto: "Volver a empezar: orar, caminar el barrio y escuchar a los vecinos.", valor: 2, explica: "La compasión empieza con mirar: orar, caminar el barrio y escuchar a los vecinos, a las escuelas y a los negocios.", siguiente: "e2" },
                  { texto: "Repartir más anuncios del programa, para que la gente sepa que existe.", valor: 0, explica: "Antes de organizar programas, enseña a tu equipo a ver a las personas con su nombre y a escuchar su historia.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya oraron juntos y caminan el barrio con una libreta. Pasan frente a una escuela y a varios negocios.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Escuchar a los vecinos y a la escuela: qué necesitan y qué tienen.", valor: 2, explica: "Es el paso 3: escuchar a los vecinos, a las escuelas y a los negocios, y preguntar qué necesitan y qué tienen." },
                  { texto: "Pasar de largo y decidir después en la iglesia lo que el barrio necesita.", valor: 0, explica: "El paso 3 es escuchar a los vecinos, a las escuelas y a los negocios, y preguntarles qué necesitan y qué tienen." },
                  { texto: "Anotar lo que se ve, sin hablar todavía con nadie del barrio.", valor: 1, explica: "Anotar lo que se ve es el paso 2, pero después hay que escuchar a los vecinos y preguntar qué necesitan y qué tienen." },
                ],
              },
              {
                id: "e3",
                narra: "Al volver, preparan lo que van a presentar a la iglesia.",
                pregunta: "¿Cómo lo presentan?",
                opciones: [
                  { texto: "Con nombres: doña Carmen, que vive sola, y la familia Ramírez.", valor: 2, explica: "Es el paso 4: poner nombre a las personas y no solo a los problemas. Después se presenta a la iglesia lo que vieron y se ora por un primer paso de servicio." },
                  { texto: "Con cifras: tantos pobres, tantos desempleados y tantos problemas.", valor: 0, explica: "Mirar como el mundo es ver al pobre como un problema o un número; mirar como Dios es verlo como una persona con nombre, hecha a su imagen." },
                  { texto: "Con la lista de los problemas del barrio, para pedir donativos.", valor: 1, explica: "Presentar lo que vieron está bien, pero se pone nombre a las personas y no solo a los problemas, y se ora por un primer paso de servicio." },
                ],
              },
            ],
          },
          {
            apoyo: "Cada persona lleva la imagen de Dios (Génesis 1:27): su dignidad no depende de lo que tiene",
            ref: "Génesis 1:27",
            situacion: "Sirves en el grupo de misericordia de tu iglesia. Don Julio, un anciano del barrio que vive solo, ya casi no sale de su casa, y nadie del grupo lo conoce todavía.",
            escenas: [
              {
                id: "e1",
                narra: "En la reunión, un hermano comenta: En este barrio hay muchos como él; es un problema que no tiene arreglo.",
                pregunta: "¿Qué respondes?",
                opciones: [
                  { texto: "Que no es un número: es una persona con nombre, y vale ir a verlo.", valor: 2, explica: "Como el mundo: ver al pobre como un problema o un número. Como Dios: verlo como una persona con nombre, hecha a su imagen.", siguiente: "e2" },
                  { texto: "Que tiene razón: son tantos que no vale la pena empezar por uno solo.", valor: 0, explica: "Mirar como el mundo es ver al pobre como un problema o un número; Dios ve, oye y conoce el dolor de los que sufren.", siguiente: "e1b" },
                  { texto: "Que oren por los ancianos del barrio desde la iglesia, sin ir.", valor: 1, explica: "Orar es el primer paso, pero la compasión empieza con mirar: ver a las personas con su nombre y escuchar su historia.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al salir de la reunión, pasas frente a la casa de don Julio y lo ves sentado solo junto a la ventana.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te acercas a saludarlo y le preguntas cómo está.", valor: 2, explica: "La compasión empieza con mirar: ver a la persona con su nombre y escuchar su historia.", siguiente: "e2" },
                  { texto: "Sigues tu camino: es uno más de los muchos del barrio.", valor: 0, explica: "Mirar como el mundo es ver al pobre como un número; mirar como Dios es verlo como una persona con nombre.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya en su casa, don Julio les cuenta que se enfermó, que perdió su trabajo y que sus hijos viven lejos.",
                pregunta: "¿Qué piensas de su situación?",
                opciones: [
                  { texto: "Que muchos sufren por la enfermedad o el abandono, no por su culpa.", valor: 2, explica: "La pobreza no siempre es culpa del pobre: hay opresión, enfermedad, desastres y abandono." },
                  { texto: "Que algo habrá hecho mal en su vida, porque cada uno tiene lo que se merece.", valor: 0, explica: "Como el mundo: pensar que cada uno tiene lo que se merece. Como Dios: saber que muchos sufren por la injusticia, la enfermedad o un desastre." },
                ],
              },
              {
                id: "e3",
                narra: "Don Julio les pregunta por qué se toman la molestia, si él no puede devolverles el favor.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que él vale mucho, porque lleva la imagen de Dios.", valor: 2, explica: "Cada persona lleva la imagen de Dios: su dignidad no depende de lo que tiene. Y como Dios, se ama también al que no puede devolver el favor." },
                  { texto: "Que lo hacen porque les da mucha lástima verlo tan solo.", valor: 0, explica: "La compasión de la iglesia no nace de la lástima, sino del corazón de Dios." },
                  { texto: "Que algún día les tendrá que devolver el favor de alguna manera.", valor: 0, explica: "Mirar como Dios es amar también al extranjero y al que no puede devolver el favor." },
                ],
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
            apoyo: "Dios ve, oye y conoce el sufrimiento, y actúa para librar (Éxodo 3:7-8)",
            ref: "Éxodo 3:7-8",
            clave: {
              id: "pr-obra-social-1-1-a7-1",
              tipo: "corta",
              pregunta: "Según Éxodo 3:7-8, ¿qué hace Dios ante el dolor de los que sufren, y qué tiene que ver eso con la compasión de la iglesia?",
              ideas: [
                { id: "ve", peso: 50, texto: "Dios ve la aflicción, oye el clamor y conoce las angustias de los que sufren.", formas: ["ve oye y conoce", "(ve|mira|vio|visto) (la|su|el) (afliccion|dolor|sufrimiento|angustia*)", "(oye|escucha|oyo|oido|escuchado) (el|su|sus|los) (clamor|llanto|gritos|dolor)", "conoce (las|sus|su|el) (angustias|dolor|sufrimiento)"] },
                { id: "libra", peso: 25, texto: "Y baja a librarlos: actúa para librar.", formas: ["librar*", "(los|nos|lo|les) libra", "liber*", "(baja|bajo|desciende|descendio|descendido) (a|para) (salvar*|rescatar*|ayudar*)", "(actua|actuo|actuar) para", "rescat*"] },
                { id: "iglesia", peso: 25, texto: "La compasión de la iglesia empieza en Dios: servir al necesitado es imitar su corazón.", formas: ["imit*", "corazon de dios", "empieza en dios", "nace del corazon", "nace en el corazon", "como dios (lo|los|nos) (ve|mira|ama)"] },
              ],
              errores: [
                { id: "lastima", texto: "La compasión de la iglesia no nace de la lástima, sino del corazón de Dios.", formas: ["nace de la lastima", "(por|de) pura lastima"], anula: "iglesia" },
              ],
              modelo: "Dios ve la aflicción, oye el clamor y conoce las angustias de los que sufren, y baja a librarlos. Por eso la compasión de la iglesia empieza en Dios: servir al necesitado es imitar el corazón de Dios.",
            },
          },
          {
            apoyo: "Antes de mandar a su pueblo que ayudara al pobre, Dios se presentó como el que ve la aflicción, oye el clamor y baja a librar",
            ref: "Éxodo 3:7",
            clave: {
              id: "pr-obra-social-1-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que a Dios no le importa el sufrimiento de los pobres. ¿Qué le respondes con Éxodo 3:7 y lo que enseña la lección?",
              ideas: [
                { id: "ve", peso: 50, texto: "Dios ve la aflicción y oye el clamor de su pueblo: conoce sus angustias.", formas: ["ve oye y conoce", "(ve|mira|vio|visto) (la|su|el) (afliccion|dolor|sufrimiento|angustia*)", "(oye|escucha|oyo|oido|escuchado) (el|su|sus|los) (clamor|llanto|gritos|dolor)", "conoce (las|sus|su|el) (angustias|dolor|sufrimiento)"] },
                { id: "libra", peso: 25, texto: "Y baja a librar a los que sufren.", formas: ["librar*", "(los|nos|lo|les) libra", "liber*", "(baja|bajo|desciende|descendio|descendido) (a|para) (salvar*|rescatar*|ayudar*)", "(actua|actuo|actuar) para", "rescat*"] },
                { id: "defensor", peso: 25, texto: "Dios se presenta como defensor de los vulnerables: les hace justicia y les da pan y vestido.", formas: ["defensor", "defiende*", "hace justicia", "pan y vestido", "(los|les) sostiene", "(los|les) guarda", "huerfano", "viuda*", "extranjero*"] },
              ],
              modelo: "Le respondo que sí le importa: Dios le dijo a Moisés que ha visto la aflicción de su pueblo y ha oído su clamor. Conoce sus angustias, baja a librarlos y es el defensor del huérfano y de la viuda.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La justicia para el pobre en la ley y los profetas
    "obra-social-1-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En la ley de Moisés, ¿dónde estaba escrita la ayuda al pobre?", reverso: "En la manera de cosechar, de prestar y de diezmar.", apoyo: "estaba escrita en la manera de cosechar, de prestar y de diezmar" },
              { frente: "¿Qué dejaba el campesino para el pobre y el extranjero?", reverso: "Los bordes del campo y lo que caía.", apoyo: "La espiga: dejar los bordes del campo y lo que caía, para que el pobre y el extranjero recogieran (Levítico 19:9-10)" },
              { frente: "¿Quién recogió espigas en el campo de Booz?", reverso: "Rut.", apoyo: "como lo hizo Rut en el campo de Booz (Rut 2)" },
              { frente: "¿Para quiénes se guardaba el diezmo del tercer año?", reverso: "Para el levita, el extranjero, el huérfano y la viuda.", apoyo: "El diezmo del tercer año, guardado en las ciudades para el levita, el extranjero, el huérfano y la viuda (Deuteronomio 14:28-29)" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pasaba cada siete años, en el año de remisión?", reverso: "Se perdonaban las deudas entre hermanos.", apoyo: "El año de remisión: cada siete años se perdonaban las deudas entre hermanos (Deuteronomio 15:1-2)" },
              { frente: "¿Cómo se le prestaba al hermano empobrecido?", reverso: "Sin cobrarle interés.", apoyo: "Prestar al hermano empobrecido sin cobrarle interés (Levítico 25:35-37)" },
              { frente: "¿Cuándo se le pagaba su jornal al trabajador pobre?", reverso: "El mismo día.", apoyo: "Pagar su jornal al trabajador pobre el mismo día (Deuteronomio 24:14-15)" },
              { frente: "Que siempre haya pobres, ¿es una excusa para no ayudar?", reverso: "No: es la razón para abrir la mano.", apoyo: "Que siempre haya pobres no es una excusa para no ayudar: es la razón para abrir la mano" },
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
            consigna: "Une cada ley con la manera en que cuidaba al pobre.",
            pares: [
              ["La espiga", "Dejar los bordes del campo y lo que caía"],
              ["El diezmo del tercer año", "Guardado en las ciudades para el huérfano y la viuda"],
              ["El año de remisión", "Cada siete años se perdonaban las deudas"],
              ["El préstamo al hermano empobrecido", "Sin cobrarle interés"],
              ["El jornal del trabajador pobre", "Pagado el mismo día"],
            ],
            apoyo: "La ley de Dios cuidaba al pobre en la vida diaria",
            ref: "Levítico 19:9-10",
            explica: "La espiga dejaba los bordes del campo para el pobre; el diezmo del tercer año se guardaba en las ciudades para el levita, el extranjero, el huérfano y la viuda; cada siete años se perdonaban las deudas; se prestaba sin interés y el jornal se pagaba el mismo día.",
          },
          {
            consigna: "Une cada ejemplo con la ley de Dios que lo enseñaba.",
            pares: [
              ["Rut recoge espigas en el campo de Booz", "La espiga"],
              ["Al séptimo año, el hermano queda libre de su deuda", "El año de remisión"],
              ["El trabajador pobre recibe su paga esa misma tarde", "El jornal pagado a tiempo"],
              ["Cada tres años, se guarda en las ciudades para la viuda", "El diezmo del tercer año"],
              ["Se le presta al hermano empobrecido sin cobrarle de más", "El préstamo sin interés"],
            ],
            apoyo: "la espiga en los bordes del campo, el diezmo del tercer año para el extranjero, el huérfano y la viuda, el año de remisión, el préstamo sin interés y el jornal pagado a tiempo",
            explica: "Rut recogió espigas en el campo de Booz; en el año de remisión se perdonaban las deudas; el jornal se pagaba el mismo día; el diezmo del tercer año se guardaba para el levita, el extranjero, el huérfano y la viuda; y al empobrecido se le prestaba sin interés.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo cuidaba la ley al pobre en la vida diaria.",
            texto: "La ley mandaba dejar la [[espiga]] para el pobre, perdonar las [[deudas]] cada siete años, y pagar el [[jornal]] el mismo día.",
            distractores: ["lámpara", "fiestas", "diezmo"],
            errores: {
              "lámpara": "La ley mandaba dejar la espiga: los bordes del campo y lo que caía, para el pobre y el extranjero.",
              fiestas: "En el año de remisión, cada siete años se perdonaban las deudas entre hermanos.",
              diezmo: "Lo que se pagaba el mismo día era el jornal del trabajador pobre.",
            },
            apoyo: "La ley de Dios cuidaba al pobre en la vida diaria: la espiga en los bordes del campo",
            ref: "Deuteronomio 15:1-2",
            explica: "La ley mandaba dejar la espiga en los bordes del campo, perdonar las deudas entre hermanos cada siete años, en el año de remisión, y pagar su jornal al trabajador pobre el mismo día.",
          },
          {
            consigna: "Completa para quiénes era el diezmo del tercer año.",
            texto: "El diezmo del tercer año se guardaba en las ciudades para el [[levita]], el extranjero, el [[huérfano]] y la [[viuda]].",
            distractores: ["rey", "rico", "reina"],
            errores: {
              rey: "El diezmo del tercer año era para el levita y para los vulnerables, no para el rey.",
              rico: "El diezmo del tercer año era para el huérfano, no para el rico.",
              reina: "El diezmo del tercer año era para la viuda.",
            },
            apoyo: "El diezmo del tercer año, guardado en las ciudades para el levita, el extranjero, el huérfano y la viuda (Deuteronomio 14:28-29)",
            ref: "Deuteronomio 14:28-29",
            explica: "El diezmo del tercer año se guardaba en las ciudades para el levita, el extranjero, el huérfano y la viuda: la ayuda al pobre estaba escrita en la manera de diezmar.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre lo que enseñaron los profetas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Según Isaías 58, el ayuno que Dios escogió es soltar las cargas de opresión.", verdad: true, explica: "El ayuno que Dios escogió es soltar las cargas de opresión y partir el pan con el hambriento.", apoyo: "El ayuno que Dios escogió es soltar las cargas de opresión", ref: "Isaías 58:6-7" },
              { texto: "Los profetas enseñaron que basta con cantar y ayunar, aunque se oprima al trabajador.", verdad: false, explica: "Cantar y ayunar mientras se oprime al trabajador es el culto sin justicia, y el culto sin justicia no agrada a Dios.", apoyo: "El culto sin justicia: cantar y ayunar mientras se oprime al trabajador" },
              { texto: "Los profetas pidieron que corriera el juicio como las aguas.", verdad: true, explica: "Los profetas denunciaron a los que oprimían al pobre y pidieron que corriera el juicio como las aguas (Amós 5:24).", apoyo: "Los profetas denunciaron a los que oprimían al pobre y pidieron que corriera el juicio como las aguas (Amós 5:24)", ref: "Amós 5:24" },
            ],
          },
          {
            consigna: "Sobre el culto y la justicia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Para los profetas, el culto y la justicia van juntos.", verdad: true, explica: "El culto y la justicia van juntos: el culto sin justicia no agrada a Dios.", apoyo: "El culto y la justicia van juntos" },
              { texto: "Los profetas callaron ante los que oprimían al pobre.", verdad: false, explica: "Los profetas denunciaron a los que oprimían al pobre.", apoyo: "Los profetas denunciaron a los que oprimían al pobre", ref: "Amós 5:24" },
              { texto: "Según Isaías 58, el ayuno que Dios escogió consiste solo en dejar de comer.", verdad: false, explica: "El ayuno que Dios escogió es soltar las cargas de opresión, y «que partas tu pan con el hambriento, y a los pobres errantes albergues en casa».", apoyo: "y «que partas tu pan con el hambriento, y a los pobres errantes albergues en casa»", ref: "Isaías 58:7" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre los profetas tiene un error. Tócala.",
            frases: [
              "Cuando el pueblo se olvidó del pobre, los profetas se lo recordaron.",
              "Los profetas enseñaron que el culto sin justicia agrada a Dios.",
              "Isaías enseñó que el ayuno que Dios escogió es partir el pan con el hambriento.",
              "Los profetas denunciaron a los que oprimían al pobre.",
            ],
            malo: 1,
            correccion: "Los profetas enseñaron que el culto sin justicia no agrada a Dios.",
            apoyo: "los profetas le recordaron que el culto sin justicia no agrada a Dios",
            explica: "Cuando el pueblo se olvidó, los profetas le recordaron que el culto sin justicia no agrada a Dios: el culto y la justicia van juntos.",
          },
          {
            consigna: "Una de estas frases sobre el ayuno que Dios escogió tiene un error. Tócala.",
            frases: [
              "El ayuno que Dios escogió es soltar las cargas de opresión.",
              "El ayuno que Dios escogió es partir el pan con el hambriento.",
              "El ayuno que Dios escogió es albergar en su casa a los pobres que andan errantes.",
              "El ayuno que Dios escogió es cantar y ayunar oprimiendo al trabajador.",
            ],
            malo: 3,
            correccion: "Cantar y ayunar mientras se oprime al trabajador es el culto sin justicia, que no agrada a Dios.",
            apoyo: "El ayuno que Dios escogió: soltar las cargas y partir el pan con el hambriento",
            ref: "Isaías 58:6-7",
            explica: "El culto sin justicia es cantar y ayunar mientras se oprime al trabajador; el ayuno que Dios escogió es soltar las cargas y partir el pan con el hambriento.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Cuando ayudes, pregúntate si estás dando un regalo, que a veces hace falta, o abriendo una espiga, que ayuda a salir adelante",
            ref: "Levítico 19:9-10",
            titulo: "La despensa de cada mes",
            relato: [
              "Sirves en el ministerio de misericordia de tu iglesia. Cada mes reparten despensas, y casi siempre vienen las mismas familias.",
              "Una de ellas es la familia Torres: el papá perdió su trabajo hace un año y la mamá cuida a sus tres hijos.",
              "El equipo se pregunta cómo ayudar como enseña la ley: con dignidad y con futuro.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Un hermano propone dejar de dar la despensa para que las familias se esfuercen. ¿Qué haces?",
                opciones: [
                  { texto: "Seguir dándola a quien la necesita, porque el hambre de hoy no espera.", bien: true, explica: "Es el paso 2 del ejemplo: seguir dando la despensa a quien la necesita, porque el hambre de hoy no espera. El regalo hace falta en una emergencia." },
                  { texto: "Dejar de darla de una vez, para que ninguna familia se acostumbre a recibir.", explica: "El regalo hace falta en una emergencia, y el hambre de hoy no espera." },
                  { texto: "Dar más despensas cada mes, porque con eso basta para salir adelante.", explica: "El regalo le da al pobre lo que necesita hoy; la espiga le abre una puerta para que trabaje y saque su propio pan." },
                ],
                apoyo: "Paso 2, seguir dando la despensa a quien la necesita, porque el hambre de hoy no espera",
                explica: "Mientras se abren espigas, se sigue dando la despensa a quien la necesita: el regalo hace falta en una emergencia.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces para conocer mejor a la familia Torres?",
                opciones: [
                  { texto: "Conversar con ellos: qué saben hacer, qué trabajo buscan y qué los frena.", bien: true, explica: "Es el paso 3: conversar con cada familia: qué sabe hacer, qué trabajo busca y qué le impide salir adelante." },
                  { texto: "Decidir en el equipo lo que les conviene, sin preguntarles nada a ellos mismos.", explica: "El paso 3 es conversar con cada familia: qué sabe hacer, qué trabajo busca y qué le impide salir adelante." },
                  { texto: "Pedirles comprobantes de que de verdad están pasando necesidad.", explica: "Lo que pide el paso 3 es conversar con cada familia sobre lo que sabe hacer, el trabajo que busca y lo que le impide salir adelante." },
                ],
                apoyo: "Paso 3, conversar con cada familia: qué sabe hacer, qué trabajo busca y qué le impide salir adelante",
                explica: "Antes de abrir espigas se conversa con cada familia: qué sabe hacer, qué trabajo busca y qué le impide salir adelante.",
              },
              {
                tipo: "situacion",
                pregunta: "El papá sabe de carpintería, pero no habla inglés ni tiene currículum. ¿Qué espiga le abren?",
                opciones: [
                  { texto: "Una clase de inglés, ayuda con su currículum y contactos con negocios.", bien: true, explica: "Es abrir espigas: una clase de inglés, una bolsa de trabajo con los negocios de los hermanos y ayuda para hacer un currículum." },
                  { texto: "Una despensa más grande cada mes, para que no tenga que buscar trabajo por ahora.", explica: "La despensa es un regalo para hoy; la espiga le abre una puerta para que trabaje y saque su propio pan." },
                  { texto: "Un consejo: que busque trabajo él solo, como lo hicieron todos.", explica: "La espiga no es dejarlo solo: es abrirle una puerta para que trabaje y saque su propio pan." },
                ],
                apoyo: "Paso 4, abrir espigas: una clase de inglés, una bolsa de trabajo con los negocios de los hermanos y ayuda para hacer un currículum",
                explica: "Abrir una espiga es abrir una puerta para que la persona trabaje y saque su propio pan, como el pobre que recogía en el campo con sus manos.",
              },
              {
                tipo: "explica",
                apoyo: "La espiga: le abro una puerta para que trabaje y saque su propio pan",
                clave: {
                  id: "pr-obra-social-1-2-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué diferencia hay entre darle a la familia Torres un regalo y abrirle una espiga?",
                  ideas: [
                    { id: "regalo", peso: 50, texto: "El regalo le da lo que necesita hoy, y hace falta en una emergencia.", formas: ["(lo|la) que (necesita|necesitan|falta|faltan) hoy", "veces hace falta", "necesit* hoy", "para hoy", "emergencia*", "(regalo|despensa) hace falta", "lo de hoy", "el hambre de hoy", "(despensa|comida) (de|para) hoy"] },
                    { id: "espiga", peso: 50, texto: "La espiga le abre una puerta para que trabaje y saque su propio pan, con dignidad.", formas: ["abr* (una|la|las|unas) (puerta|puertas)", "propio pan", "su pan", "salir adelante", "salga* adelante", "dignidad", "oportunidad*", "(trabaje|trabajen|trabajar) y (saque|saquen|sacar|gane|ganen|ganar)", "(consiga|consigan|conseguir|encuentre|encuentren|encontrar) trabajo"] },
                  ],
                  errores: [
                    { id: "espiga-regalo", texto: "La espiga no es un regalo: abre una puerta para que la persona trabaje y saque su propio pan.", formas: ["espiga es (un|el) regalo", "espiga es regalar*", "espiga es (dar|darle|darles) (todo|comida|despensa*)"], anula: "espiga" },
                  ],
                  modelo: "El regalo le da a la familia lo que necesita hoy, y hace falta en una emergencia. La espiga le abre una puerta para que el papá trabaje y saque su propio pan, y así salgan adelante con dignidad.",
                },
              },
            ],
          },
          {
            apoyo: "La ley de Dios unía la ayuda con la dignidad: el pobre recogía en el campo con sus manos",
            ref: "Rut 2",
            titulo: "La máquina de coser",
            relato: [
              "Eres diácono en una iglesia pequeña. Doña Marta, una señora del barrio, viene cada semana a pedir ayuda para pagar la renta.",
              "Un día te cuenta que antes cosía ropa para vender, pero se le descompuso la máquina de coser y no tiene con qué arreglarla.",
              "Quieres ayudarla como enseña la ley: con dignidad y con futuro.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Doña Marta tiene que pagar la renta de este mes y no tiene con qué. ¿Qué haces primero?",
                opciones: [
                  { texto: "Ayudarla con la renta de este mes, porque es una emergencia.", bien: true, explica: "El regalo hace falta en una emergencia: primero se cubre lo de hoy, y después se busca la espiga." },
                  { texto: "Negarle la ayuda, para que aprenda a valerse por sí misma.", explica: "El regalo hace falta en una emergencia; después se le abre una espiga para que salga adelante." },
                  { texto: "Darle el dinero cada semana, sin hablar de nada más con ella.", explica: "El regalo a veces hace falta, pero la espiga es la que ayuda a salir adelante con dignidad." },
                ],
                apoyo: "El regalo: hace falta en una emergencia",
                explica: "El regalo le da al pobre lo que necesita hoy y hace falta en una emergencia; la espiga ayuda a salir adelante con dignidad.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya pasó la urgencia de la renta. ¿Qué espiga le puedes abrir a doña Marta?",
                opciones: [
                  { texto: "Ayudarla a arreglar su máquina para que vuelva a coser y vender.", bien: true, explica: "Es abrirle una puerta para que trabaje y saque su propio pan, como el pobre que recogía en el campo con sus manos." },
                  { texto: "Pagarle la renta todos los meses, para que ya no tenga que coser más.", explica: "Eso es solo un regalo; la espiga le abre una puerta para que trabaje y saque su propio pan." },
                  { texto: "Decirle que ya está grande y que mejor no intente trabajar.", explica: "La espiga ayuda a salir adelante con dignidad: el pobre trabajaba y recogía con sus manos." },
                ],
                apoyo: "El pobre trabajaba y recogía con sus manos, con dignidad: no lo recibía todo hecho",
                explica: "En la ley, el pobre trabajaba y recogía con sus manos, con dignidad: abrir una espiga es abrir una puerta para que trabaje.",
              },
              {
                tipo: "situacion",
                pregunta: "Doña Marta ya cose y vende otra vez. ¿Cómo sabrán si la ayuda está funcionando?",
                opciones: [
                  { texto: "Revisando cada tres meses si ya no necesita ayuda con la renta.", bien: true, explica: "Es el paso 6 del ejemplo: revisar cada tres meses cuántas familias consiguieron trabajo o ya no necesitan la ayuda." },
                  { texto: "Siguiendo igual, sin revisar nada, mientras ella lo pida.", explica: "El ejemplo de la lección pide revisar cada tres meses cuántas familias consiguieron trabajo o ya no necesitan la despensa." },
                  { texto: "Dejando de ayudarla de golpe, aunque todavía no venda casi nada.", explica: "La ayuda no se corta de golpe: se revisa cada tres meses si la persona ya no la necesita." },
                ],
                apoyo: "Paso 6, revisar cada tres meses cuántas familias consiguieron trabajo o ya no necesitan la despensa",
                explica: "Como en el ejemplo de la despensa, se revisa cada tres meses si la persona consiguió trabajo o ya no necesita la ayuda.",
              },
              {
                tipo: "explica",
                apoyo: "Aplicar el principio de la espiga: ayudar abriendo oportunidades y no solo con regalos",
                clave: {
                  id: "pr-obra-social-1-2-a6-2",
                  tipo: "corta",
                  pregunta: "¿Por qué arreglar la máquina de doña Marta es abrirle una espiga, y qué hacía el pobre con la espiga en la ley?",
                  ideas: [
                    { id: "puerta", peso: 50, texto: "Le abre una puerta para que trabaje y saque su propio pan, con dignidad.", formas: ["abr* (una|la|las|unas) (puerta|puertas)", "propio pan", "su pan", "salir adelante", "salga adelante", "dignidad", "oportunidad*", "(trabaje|trabajar|trabaja|cosa|coser|cose) y (saque|sacar|gane|ganar|venda|vender)", "(gane|ganar|ganarse|gana) (su|el) (pan|dinero|sustento)", "por si misma", "(su|sus) propi* (dinero|trabajo|manos)"] },
                    { id: "ley", peso: 50, texto: "En la ley, el campesino dejaba los bordes del campo y lo que caía, y el pobre recogía con sus manos.", formas: ["(bordes|orillas|rincones|esquinas) del campo", "lo que caia", "recog*", "con sus manos", "rut", "booz", "no lo recibia todo hecho"] },
                  ],
                  modelo: "Porque le abre una puerta para que trabaje y saque su propio pan, con dignidad. Así enseñaba la ley: el campesino dejaba los bordes del campo y lo que caía, y el pobre trabajaba y recogía con sus manos.",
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
            apoyo: "Explicar cómo la ley de Dios cuidaba al pobre con la espiga, el diezmo del tercer año y el año de remisión",
            ref: "Levítico 19:9-10",
            clave: {
              id: "pr-obra-social-1-2-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo cuidaba la ley de Dios al pobre con la espiga, el diezmo del tercer año y el año de remisión?",
              ideas: [
                { id: "espiga", peso: 34, texto: "La espiga: se dejaban los bordes del campo y lo que caía, para que el pobre y el extranjero recogieran.", formas: ["(bordes|orillas|rincones|esquinas) del campo", "lo que caia", "recog*", "ultimo rincon", "fruto caido", "rut", "booz"] },
                { id: "diezmo", peso: 33, texto: "El diezmo del tercer año se guardaba en las ciudades para el levita, el extranjero, el huérfano y la viuda.", formas: ["levita*", "huerfano*", "viuda*", "en las ciudades", "en la ciudad"] },
                { id: "remision", peso: 33, texto: "En el año de remisión, cada siete años se perdonaban las deudas entre hermanos.", formas: ["perdon* (las|sus|toda*) deuda*", "deuda*", "siete anos", "septimo ano"] },
              ],
              modelo: "Con la espiga, el campesino dejaba los bordes del campo y lo que caía para que el pobre recogiera. El diezmo del tercer año era para el levita, el extranjero, el huérfano y la viuda. Y cada siete años se perdonaban las deudas.",
            },
          },
          {
            apoyo: "La ley de Dios cuidaba al pobre en la vida diaria",
            ref: "Deuteronomio 15:11",
            clave: {
              id: "pr-obra-social-1-2-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que en el Antiguo Testamento a Dios no le importaban los pobres. ¿Qué le muestras de la ley de Moisés?",
              ideas: [
                { id: "escrita", peso: 30, texto: "La ayuda al pobre estaba escrita en la ley: en la manera de cosechar, de prestar y de diezmar.", formas: ["cosech*", "presta*", "diezm*", "estaba escrita", "vida diaria"] },
                { id: "ejemplos", peso: 40, texto: "La espiga, el diezmo del tercer año, el año de remisión, el préstamo sin interés y el jornal del mismo día.", formas: ["espiga*", "remision", "tercer ano", "sin interes", "jornal", "mismo dia", "perdon* (las|sus) deuda*", "(bordes|orillas) del campo"] },
                { id: "mano", peso: 30, texto: "Que siempre haya pobres es la razón para abrir la mano.", formas: ["abr* (la|su|tu|nuestra) mano", "mano abierta", "siempre (haya|habra|hay|habria) pobres", "razon para (ayudar|abrir)"] },
              ],
              modelo: "Le muestro que la ayuda al pobre estaba escrita en la manera de cosechar, de prestar y de diezmar: la espiga, el diezmo del tercer año y el año de remisión. Y que siempre haya pobres es la razón para abrir la mano.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La compasión de Jesús
    "obra-social-1-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Mateo 9:36, ¿cómo estaban las multitudes cuando Jesús tuvo compasión?", reverso: "Desamparadas y dispersas como ovejas que no tienen pastor.", apoyo: "«Y al ver las multitudes, tuvo compasión de ellas; porque estaban desamparadas y dispersas como ovejas que no tienen pastor»" },
              { frente: "¿Qué pidió Jesús enseguida, después de ver a las multitudes?", reverso: "Que se orara por obreros para la mies.", apoyo: "enseguida pidió que se orara por obreros para la mies (Mateo 9:37-38)" },
              { frente: "¿De quiénes dicen los evangelios que Jesús tuvo compasión?", reverso: "De las multitudes, del leproso y de la viuda que enterraba a su hijo.", apoyo: "Los evangelios repiten que Jesús tuvo compasión: de las multitudes, del leproso y de la viuda que enterraba a su hijo" },
              { frente: "¿Qué hacía Jesús en vez de mirar de lejos?", reverso: "Se acercaba, tocaba, daba de comer y anunciaba el reino.", apoyo: "Jesús no miraba de lejos: se acercaba, tocaba, daba de comer y anunciaba el reino" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué significa la palabra de la que viene, en griego, la compasión de Jesús?", reverso: "Las entrañas: era un dolor de adentro.", apoyo: "la palabra griega que usan los evangelios para su compasión viene de una que significa las entrañas (Strong G4697); era un dolor de adentro" },
              { frente: "¿A quién tocó Jesús, aunque nadie lo tocaba?", reverso: "Al leproso.", apoyo: "extendió la mano y tocó al leproso, al que nadie tocaba (Marcos 1:41)" },
              { frente: "¿Qué le dijo Jesús a la viuda de Naín?", reverso: "«No llores», y le devolvió a su hijo con vida.", apoyo: "«cuando el Señor la vio, se compadeció de ella, y le dijo: No llores»" },
              { frente: "¿Qué hizo Jesús por la multitud de los cinco mil?", reverso: "Tuvo compasión, sanó a los enfermos y les dio de comer.", apoyo: "Daba de comer: tuvo compasión de la multitud, sanó a los enfermos y alimentó a cinco mil (Mateo 14:14-21)" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Jesús vio a las multitudes y tuvo compasión de ellas. ¿Cómo estaban? Toca las palabras que lo dicen.",
            texto: "Y al ver las multitudes, tuvo compasión de ellas; porque estaban [[desamparadas]] y [[dispersas]] como ovejas que no tienen pastor",
            apoyo: "Jesús tuvo compasión de las multitudes desamparadas (Mateo 9:36)",
            ref: "Mateo 9:36",
            explica: "Jesús tuvo compasión de las multitudes porque estaban desamparadas y dispersas como ovejas que no tienen pastor: vio, sintió y actuó.",
          },
          {
            consigna: "Ante la viuda de Naín, ¿qué hizo el Señor antes de compadecerse de ella? Toca las palabras que lo dicen.",
            texto: "cuando el Señor [[la vio]], se compadeció de ella, y le dijo: No llores",
            apoyo: "Jesús vio el dolor de una mujer que se quedaba sola",
            ref: "Lucas 7:13",
            explica: "Cuando el Señor la vio, se compadeció de ella: Jesús vio el dolor de una mujer que se quedaba sola, y le devolvió a su hijo con vida.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué hizo la compasión de Jesús con cada uno? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "jesus", texto: "La compasión de Jesús", x: 50, y: 10 },
              { id: "ignorada", texto: "La persona que todos ignoraban", x: 15, y: 50 },
              { id: "leproso", texto: "El leproso, al que nadie tocaba", x: 85, y: 50 },
              { id: "cincomil", texto: "Los cinco mil", x: 20, y: 90 },
              { id: "doce", texto: "Los doce", x: 80, y: 90 },
            ],
            enlaces: [
              { de: "jesus", a: "ignorada", relacion: "se fijaba en" },
              { de: "jesus", a: "leproso", relacion: "tocó a" },
              { de: "jesus", a: "cincomil", relacion: "alimentó a" },
              { de: "jesus", a: "doce", relacion: "envió a" },
            ],
            distractores: ["evitó a", "miró de lejos a"],
            apoyo: "Jesús no miraba de lejos: se acercaba, tocaba, daba de comer y anunciaba el reino",
            explica: "Jesús se fijaba en la persona que todos ignoraban, tocó al leproso, al que nadie tocaba, alimentó a cinco mil y envió a los doce: su compasión veía, sentía y actuaba.",
          },
          {
            consigna: "¿Cómo se unen las partes de la compasión de Jesús en Mateo 9? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "jesus", texto: "Jesús", x: 50, y: 10 },
              { id: "multitudes", texto: "Las multitudes", x: 15, y: 45 },
              { id: "ovejas", texto: "Ovejas que no tienen pastor", x: 15, y: 90 },
              { id: "dolor", texto: "Un dolor de adentro", x: 85, y: 45 },
              { id: "obreros", texto: "Obreros para la mies", x: 75, y: 90 },
            ],
            enlaces: [
              { de: "jesus", a: "multitudes", relacion: "vio a" },
              { de: "multitudes", a: "ovejas", relacion: "estaban como" },
              { de: "jesus", a: "dolor", relacion: "sintió" },
              { de: "jesus", a: "obreros", relacion: "pidió orar por" },
            ],
            distractores: ["olvidó a", "castigó a"],
            apoyo: "Jesús vio, sintió y actuó",
            ref: "Mateo 9:36-38",
            explica: "Jesús vio a las multitudes, que estaban como ovejas que no tienen pastor; sintió un dolor de adentro, como dice la palabra griega de las entrañas; y actuó: pidió orar por obreros para la mies.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que leyó Jesús en la sinagoga de Nazaret.",
            texto: "En Nazaret, Jesús leyó al profeta [[Isaías]]: el Señor lo había [[ungido]] para dar buenas nuevas a los [[pobres]].",
            distractores: ["Moisés", "juzgado", "ricos"],
            errores: {
              "Moisés": "En Nazaret, Jesús leyó al profeta Isaías.",
              juzgado: "El Señor lo había ungido para dar buenas nuevas a los pobres.",
              ricos: "Jesús fue ungido para dar buenas nuevas a los pobres.",
            },
            apoyo: "En Nazaret, Jesús leyó al profeta Isaías: el Señor «me ha ungido para dar buenas nuevas a los pobres»",
            ref: "Lucas 4:18",
            explica: "En Nazaret, Jesús leyó al profeta Isaías: el Señor lo había ungido para dar buenas nuevas a los pobres.",
          },
          {
            consigna: "Completa a qué tocaba la misión de Jesús.",
            texto: "Su misión tocaba a toda la persona: la buena [[noticia]], la [[sanidad]], la [[libertad]] y la vista.",
            distractores: ["fortuna", "fama", "venganza"],
            errores: {
              fortuna: "La misión de Jesús llevaba la buena noticia: fue ungido para dar buenas nuevas a los pobres.",
              fama: "Su misión tocaba a toda la persona: también traía la sanidad.",
              venganza: "Su misión traía la libertad, y también la vista.",
            },
            apoyo: "Su misión tocaba a toda la persona: la buena noticia, la sanidad, la libertad y la vista",
            ref: "Lucas 4:18-19",
            explica: "Jesús fue ungido para dar buenas nuevas a los pobres, y su misión tocaba a toda la persona: la buena noticia, la sanidad, la libertad y la vista.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es lástima o es compasión? Lleva cada frase a su grupo.",
            grupos: ["La lástima", "La compasión"],
            frases: [
              { texto: "Mira de lejos y dice pobrecito", grupo: 0 },
              { texto: "Da para quitarse la culpa", grupo: 0 },
              { texto: "Humilla al que recibe", grupo: 0 },
              { texto: "Se acerca y pregunta qué necesitas", grupo: 1 },
              { texto: "Acompaña hasta que la persona se levanta", grupo: 1 },
              { texto: "Trata al que recibe como a alguien amado por Dios", grupo: 1 },
            ],
            apoyo: "La lástima mira de lejos; la compasión se acerca, acompaña y trata a la persona con dignidad",
            explica: "La lástima mira de lejos, da para quitarse la culpa y humilla al que recibe; la compasión se acerca, acompaña hasta que la persona se levanta y la trata como a alguien amado por Dios.",
          },
          {
            consigna: "Una hermana quiere ayudar a una vecina que sufre. ¿Lo hace con lástima o con compasión? Lleva cada frase a su grupo.",
            grupos: ["Con lástima", "Con compasión"],
            frases: [
              { texto: "Le manda dinero con otra persona para no tener que verla", grupo: 0 },
              { texto: "Le da algo una sola vez, para quedar tranquila, y se olvida de ella", grupo: 0 },
              { texto: "Cuenta delante de todos lo mucho que la ayudó", grupo: 0 },
              { texto: "Va a verla en persona y la escucha sin prisa", grupo: 1 },
              { texto: "Le pregunta qué necesita primero", grupo: 1 },
              { texto: "La sigue visitando en las semanas siguientes", grupo: 1 },
              { texto: "La trata con respeto, como a alguien amado por Dios", grupo: 1 },
            ],
            apoyo: "Me acerco a la persona que sufre, en vez de mirarla de lejos",
            explica: "Con lástima se mira de lejos, se da para quitarse la culpa y se humilla al que recibe; con compasión se va en persona, se pregunta qué necesita, se acompaña y se trata a la persona como a alguien amado por Dios.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, ir a verla en persona, como Jesús se acercó a la viuda de Naín, y escucharla sin prisa",
            ref: "Lucas 7:13",
            situacion: "Eres parte de un grupo de hermanas de tu iglesia. Una vecina del templo, que no es de la iglesia, enviudó hace dos semanas; tiene tres hijos y no sabe cómo pagará la renta.",
            escenas: [
              {
                id: "e1",
                narra: "Una hermana propone: Mandémosle una tarjeta y un poco de dinero; no la conocemos y no queremos molestar.",
                pregunta: "¿Qué propones tú?",
                opciones: [
                  { texto: "Ir a verla en persona y escucharla sin prisa.", valor: 2, explica: "Es el paso 1: ir a verla en persona, como Jesús se acercó a la viuda de Naín, y escucharla sin prisa. La compasión se acerca.", siguiente: "e2" },
                  { texto: "Mandar la tarjeta y el dinero, y no meterse más en su vida.", valor: 0, explica: "La lástima mira de lejos y dice pobrecito; la compasión se acerca y pregunta qué necesitas.", siguiente: "e1b" },
                  { texto: "Llamarla por teléfono para darle el pésame y orar por ella.", valor: 1, explica: "Llamarla es un buen gesto, pero Jesús se acercó en persona a la viuda de Naín: el primer paso es ir a verla.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Pasa una semana. Te enteras de que la vecina sigue sola y sin saber cómo pagar la renta.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vas a verla en persona y la escuchas sin prisa.", valor: 2, explica: "La compasión se acerca y pregunta qué necesitas: Jesús no miraba de lejos.", siguiente: "e2" },
                  { texto: "Le mandas otra tarjeta, para que sepa que la recuerdan.", valor: 0, explica: "La lástima mira de lejos; Jesús se acercaba, tocaba y daba de comer.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya estás en su casa. Ella llora y te pregunta: ¿Por qué Dios permitió que mi esposo muriera?",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lloras con ella y le ofreces orar, si ella lo acepta.", valor: 2, explica: "Es el paso 2: llorar con ella y orar si ella lo acepta, sin sermones ni explicaciones de por qué pasó." },
                  { texto: "Le explicas con calma las razones por las que Dios lo permitió.", valor: 0, explica: "El paso 2 pide llorar con ella y orar si lo acepta, sin sermones ni explicaciones de por qué pasó." },
                  { texto: "Le predicas un sermón sobre la fe para que deje de llorar.", valor: 0, explica: "Sin sermones: la compasión llora con ella, ora si lo acepta y la acompaña." },
                ],
              },
              {
                id: "e3",
                narra: "Ella se calma un poco, y tú quieres ayudarla en todo lo que puedas.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le preguntas qué necesita primero: comida, los niños, la renta.", valor: 2, explica: "Es el paso 3: preguntarle qué necesita primero: comida, ayuda con los niños, los papeles o la renta." },
                  { texto: "Le dices que la ayudarán si empieza a venir a la iglesia.", valor: 0, explica: "La ayuda no se pone como condición: se la invita con amor a conocer a Jesús, sin poner como condición de la ayuda que venga a la iglesia." },
                  { texto: "Le dices que verás con los encargados cómo ayudarla con la renta.", valor: 1, explica: "Cubrir lo urgente con el fondo de ayuda, como lo decidan sus encargados, es el paso 4; antes se le pregunta qué necesita primero." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 6, invitarla con amor a conocer a Jesús, sin poner como condición de la ayuda que venga a la iglesia",
            situacion: "Sirves en el ministerio de misericordia de tu iglesia. Un señor del barrio, que no es de la iglesia, salió del hospital y no podrá trabajar por unas semanas; su esposa pidió ayuda.",
            escenas: [
              {
                id: "e1",
                narra: "Al llegar a su casa, notas que el señor está avergonzado de necesitar ayuda.",
                pregunta: "¿Cómo lo saludas?",
                opciones: [
                  { texto: "Con respeto, y le preguntas cómo está y qué necesita.", valor: 2, explica: "La compasión se acerca y pregunta qué necesitas, y trata al que recibe como a alguien amado por Dios.", siguiente: "e2" },
                  { texto: "Le dices: Pobrecito, mire nada más cómo está su casa.", valor: 0, explica: "La lástima mira de lejos y dice pobrecito, y humilla al que recibe.", siguiente: "e1b" },
                  { texto: "Le dejas la bolsa de comida en la puerta, para no incomodarlo.", valor: 1, explica: "Dar comida está bien, pero la compasión se acerca y pregunta qué necesitas; no mira de lejos.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "El señor baja la mirada y casi no te habla. Su esposa te mira incómoda.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pides perdón y lo tratas con respeto, como a un amado de Dios.", valor: 2, explica: "La lástima humilla al que recibe; la compasión lo trata como a alguien amado por Dios.", siguiente: "e2" },
                  { texto: "Le das lo que trajiste y te vas pronto, para no hacerlo sentir peor.", valor: 0, explica: "La lástima da para quitarse la culpa; la compasión acompaña hasta que la persona se levanta.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El señor te cuenta que no sabe cómo pagará la luz este mes.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Ves con los encargados cómo cubrir lo urgente con el fondo.", valor: 2, explica: "Como en el paso 4 del ejemplo: cubrir lo urgente con el fondo de ayuda de la iglesia, como lo decidan sus encargados." },
                  { texto: "Le das algo de tu bolsillo y te vas, para no volver más por allí.", valor: 0, explica: "La lástima da para quitarse la culpa; la compasión acompaña hasta que la persona se levanta." },
                  { texto: "Le dices que ore mucho, porque Dios le mandará el dinero de la luz.", valor: 0, explica: "Jesús vio, sintió y actuó: daba de comer y sanaba, y no se quedaba en buenos deseos." },
                ],
              },
              {
                id: "e3",
                narra: "Después de varias semanas de visitas, quieres hablarle de Jesús.",
                pregunta: "¿Cómo lo haces?",
                opciones: [
                  { texto: "Lo invitas con amor a conocer a Jesús, sin condicionar la ayuda.", valor: 2, explica: "Es el paso 6: invitarlo con amor a conocer a Jesús, sin poner como condición de la ayuda que venga a la iglesia. Jesús nunca separó la compasión de la Palabra." },
                  { texto: "Le dices que la ayuda seguirá solo si empieza a venir a la iglesia.", valor: 0, explica: "La ayuda no se pone como condición: se ofrece el evangelio con amor." },
                  { texto: "Nunca le hablas de Jesús, porque basta con haberlo ayudado.", valor: 0, explica: "Jesús nunca separó la compasión de la Palabra: anunciaba el reino, y la compasión no reemplazaba la Palabra." },
                ],
              },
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
            apoyo: "En Nazaret, Jesús leyó al profeta Isaías: el Señor «me ha ungido para dar buenas nuevas a los pobres»",
            ref: "Lucas 4:18-19",
            clave: {
              id: "pr-obra-social-1-3-a7-1",
              tipo: "corta",
              pregunta: "¿Qué misión leyó Jesús en Nazaret, en Lucas 4:18-19, y a qué parte de la persona tocaba esa misión?",
              ideas: [
                { id: "ungido", peso: 50, texto: "El Señor lo ungió para dar buenas nuevas a los pobres.", formas: ["(nuevas|noticias|noticia|nueva) a los pobres", "ungi*", "evangelio a los pobres", "anunci* (el|la|las) (evangelio|reino|buena|buenas)"] },
                { id: "persona", peso: 50, texto: "Su misión tocaba a toda la persona: la buena noticia, la sanidad, la libertad y la vista.", formas: ["toda la persona", "persona complet*", "sanidad", "sana*", "libertad", "libera*", "ciegos"] },
              ],
              modelo: "Jesús leyó que el Señor lo había ungido para dar buenas nuevas a los pobres. Su misión tocaba a toda la persona: la buena noticia, la sanidad, la libertad y la vista.",
            },
          },
          {
            apoyo: "Su misión tocaba a toda la persona: la buena noticia, la sanidad, la libertad y la vista",
            ref: "Lucas 4:18-19",
            clave: {
              id: "pr-obra-social-1-3-a7-2",
              tipo: "corta",
              pregunta: "En Lucas 4:18-19, ¿para qué dice Jesús que fue ungido, y cómo se vio esa misión en lo que hacía?",
              ideas: [
                { id: "ungido", peso: 40, texto: "Para dar buenas nuevas a los pobres.", formas: ["(nuevas|noticias|noticia|nueva) a los pobres", "evangelio a los pobres", "anunci* (el|la|las) (evangelio|reino|buena|buenas) a los pobres"] },
                { id: "hacia", peso: 60, texto: "Sanaba, daba de comer y anunciaba el reino: su misión tocaba a toda la persona.", formas: ["sanaba", "sana* (a|al|los|enferm*)", "sano (a|al|los)", "(daba|dio) de comer", "aliment*", "cinco mil", "toda la persona", "toc* (al|a|los) lepros*", "libertad", "ciegos"] },
              ],
              modelo: "Jesús dice que fue ungido para dar buenas nuevas a los pobres. Esa misión se vio en lo que hacía: sanaba a los enfermos, daba de comer y anunciaba el reino, porque tocaba a toda la persona.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. El buen samaritano
    "obra-social-1-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le preguntó a Jesús el intérprete de la ley?", reverso: "Quién era su prójimo, como buscando hasta dónde estaba obligado a amar.", apoyo: "Un intérprete de la ley le preguntó a Jesús quién era su prójimo, como buscando hasta dónde estaba obligado a amar" },
              { frente: "¿Quiénes pasaron de largo junto al herido?", reverso: "Un sacerdote y un levita.", apoyo: "Un sacerdote y un levita pasaron de largo" },
              { frente: "¿Por qué el samaritano era el menos esperado para ayudar?", reverso: "Porque judíos y samaritanos no se trataban entre sí.", apoyo: "Judíos y samaritanos no se trataban entre sí (Juan 4:9): el que ayudó era el menos esperado" },
              { frente: "¿Qué le dijo Jesús al intérprete al final de la historia?", reverso: "«Ve, y haz tú lo mismo».", apoyo: "Entonces Jesús le dijo: «Ve, y haz tú lo mismo»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué dio el samaritano para ayudar al herido?", reverso: "Su tiempo, su aceite y su vino, su cabalgadura y su dinero.", apoyo: "La misericordia cuesta: el samaritano dio su tiempo, su aceite y su vino, su cabalgadura y su dinero (Lucas 10:34-35)" },
              { frente: "¿Qué hizo el samaritano antes de irse del mesón?", reverso: "Dejó pagado el mesón y prometió volver.", apoyo: "La misericordia sigue: dejó pagado el mesón y prometió volver" },
              { frente: "¿Quién es el prójimo, según la parábola?", reverso: "Cualquiera que está en necesidad en mi camino.", apoyo: "es cualquiera que está en necesidad en mi camino" },
              { frente: "¿Qué hace la religión sin misericordia?", reverso: "Pasa de largo, como el sacerdote y el levita.", apoyo: "La religión sin misericordia pasa de largo" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "El sacerdote y el levita pasaron de largo. ¿Qué movió al samaritano, y qué hizo al acercarse? Toca las palabras que lo dicen.",
            texto: "fue movido a [[misericordia]]; y acercándose, [[vendó sus heridas]]",
            apoyo: "pero un samaritano «fue movido a misericordia; y acercándose, vendó sus heridas»",
            ref: "Lucas 10:33-34",
            explica: "El samaritano fue movido a misericordia; y acercándose, vendó sus heridas. Judíos y samaritanos no se trataban entre sí: el que ayudó era el menos esperado.",
          },
          {
            consigna: "El intérprete reconoció que el prójimo fue el que usó de misericordia. ¿Qué le mandó Jesús? Toca las palabras que lo dicen.",
            texto: "Ve, y [[haz tú lo mismo]]",
            apoyo: "Jesús preguntó cuál de los tres fue el prójimo del herido, y el intérprete respondió que el que usó de misericordia",
            ref: "Lucas 10:36-37",
            explica: "Jesús le dijo: «Ve, y haz tú lo mismo». El intérprete pensaba a quién estaba obligado a ayudar, y Jesús le enseñó a ser el que ayuda.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es del intérprete de la ley o es de Jesús? Lleva cada frase a su grupo.",
            grupos: ["El intérprete de la ley", "Jesús"],
            frases: [
              { texto: "¿Quién es mi prójimo?", grupo: 0 },
              { texto: "¿Quién merece mi ayuda?", grupo: 0 },
              { texto: "Busca un límite para el amor", grupo: 0 },
              { texto: "Piensa a quién está obligado a ayudar", grupo: 0 },
              { texto: "¿Quién se portó como prójimo?", grupo: 1 },
              { texto: "Busca un corazón", grupo: 1 },
              { texto: "Enseña a ser el que ayuda", grupo: 1 },
            ],
            apoyo: "El intérprete preguntó quién es mi prójimo, buscando un límite. Jesús preguntó quién se portó como prójimo, buscando un corazón",
            explica: "El intérprete preguntó quién es mi prójimo, buscando un límite y pensando a quién estaba obligado a ayudar; Jesús preguntó quién se portó como prójimo, buscando un corazón, y le enseñó a ser el que ayuda.",
          },
          {
            consigna: "¿Es lo que hicieron el sacerdote y el levita, o lo que hizo el samaritano? Lleva cada frase a su grupo.",
            grupos: ["El sacerdote y el levita", "El samaritano"],
            frases: [
              { texto: "Pasar de largo junto al herido", grupo: 0 },
              { texto: "Conocer la ley y no detenerse", grupo: 0 },
              { texto: "Tener razones para no detenerse", grupo: 0 },
              { texto: "Ser movido a misericordia", grupo: 1 },
              { texto: "Acercarse y vendar las heridas", grupo: 1 },
              { texto: "Dar su aceite, su vino y su dinero", grupo: 1 },
              { texto: "Dejar pagado el mesón y prometer volver", grupo: 1 },
            ],
            apoyo: "El sacerdote y el levita pasaron de largo; el samaritano fue movido a misericordia, se acercó, pagó y prometió volver",
            ref: "Lucas 10:33-35",
            explica: "El sacerdote y el levita conocían la ley y pasaron de largo; el samaritano fue movido a misericordia, vendó sus heridas, dio su aceite, su vino y su dinero, dejó pagado el mesón y prometió volver.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre Mateo 25:40 y Gálatas 6:10: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Según Mateo 25:40, lo que se hace a uno de los hermanos más pequeños de Cristo, a él se le hace.", verdad: true, explica: "El Rey dirá: «en cuanto lo hicisteis a uno de estos mis hermanos más pequeños, a mí lo hicisteis».", apoyo: "El Rey dirá: «en cuanto lo hicisteis a uno de estos mis hermanos más pequeños, a mí lo hicisteis»", ref: "Mateo 25:40" },
              { texto: "Gálatas 6:10 enseña que la iglesia solo debe hacer bien a los de la familia de la fe.", verdad: false, explica: "La iglesia hace bien a todos, y mayormente a los de la familia de la fe: primero cuida a sus hermanos, pero no se queda ahí.", apoyo: "La iglesia hace bien a todos, y mayormente a los de la familia de la fe (Gálatas 6:10): primero cuida a sus hermanos, pero no se queda ahí", ref: "Gálatas 6:10" },
              { texto: "Visitar al enfermo y al preso es servir a Cristo.", verdad: true, explica: "Dar de comer al hambriento, recibir al forastero y visitar al enfermo y al preso es servir a Cristo.", apoyo: "Dar de comer al hambriento, recibir al forastero y visitar al enfermo y al preso es servir a Cristo", ref: "Mateo 25:40" },
            ],
          },
          {
            consigna: "Sobre a quiénes sirve la iglesia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La iglesia cuida primero a sus hermanos, pero no se queda ahí.", verdad: true, explica: "La iglesia hace bien a todos, y mayormente a los de la familia de la fe (Gálatas 6:10).", apoyo: "primero cuida a sus hermanos, pero no se queda ahí", ref: "Gálatas 6:10" },
              { texto: "Según Gálatas 6:10, la familia de la fe va al final, después de todos los demás.", verdad: false, explica: "Gálatas 6:10 dice que la iglesia hace bien a todos, y mayormente a los de la familia de la fe.", apoyo: "La iglesia hace bien a todos, y mayormente a los de la familia de la fe", ref: "Gálatas 6:10" },
              { texto: "Según Mateo 25:40, servimos a Cristo solo cuando estamos en el templo.", verdad: false, explica: "En el más pequeño servimos a Cristo: dar de comer al hambriento, recibir al forastero y visitar al enfermo y al preso es servir a Cristo.", apoyo: "En el más pequeño servimos a Cristo (Mateo 25:40)", ref: "Mateo 25:40" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana del grupo de misericordia te dice: Esa familia que llegó al barrio no es cristiana y casi no habla español. Que los ayude otro.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que el prójimo es cualquiera en necesidad, sin importar su religión ni su idioma.", bien: true, explica: "El prójimo no se define por la raza, la religión ni el idioma: es cualquiera que está en necesidad en mi camino." },
              { texto: "Que tiene razón: la iglesia solo tiene que ayudar a los de la familia de la fe, a nadie más.", explica: "La iglesia hace bien a todos, y mayormente a los de la familia de la fe: primero cuida a sus hermanos, pero no se queda ahí." },
              { texto: "Que los ayuden, pero solo cuando hayan aprendido bien el español.", explica: "El prójimo no se define por la raza, la religión ni el idioma: es cualquiera que está en necesidad en mi camino." },
              { texto: "Que los ayuden, pero que primero averigüen si de verdad lo merecen.", explica: "Jesús cambió la pregunta: no quién merece mi ayuda, sino quién se porta como prójimo." },
            ],
            apoyo: "El prójimo no se define por la raza, la religión ni el idioma: es cualquiera que está en necesidad en mi camino",
            ref: "Lucas 10:36-37",
            explica: "El prójimo no se define por la raza, la religión ni el idioma: es cualquiera que está en necesidad en mi camino. Jesús no preguntó quién merece la ayuda, sino quién se porta como prójimo.",
          },
          {
            caso: "Un diácono te dice: Un señor que no es de la iglesia pide ayuda para comer. Primero están los hermanos; a él no le demos nada.",
            pregunta: "¿Qué le contestas?",
            opciones: [
              { texto: "Que la iglesia cuida primero a sus hermanos, pero hace bien a todos.", bien: true, explica: "Gálatas 6:10: la iglesia hace bien a todos, y mayormente a los de la familia de la fe; primero cuida a sus hermanos, pero no se queda ahí." },
              { texto: "Que tiene razón: los de afuera no son responsabilidad de la iglesia, nunca.", explica: "La iglesia hace bien a todos, y mayormente a los de la familia de la fe." },
              { texto: "Que al señor sí, y que a los hermanos los ayude cada familia por su lado.", explica: "Gálatas 6:10 pide hacer bien a todos, y mayormente a los de la familia de la fe: primero cuida a sus hermanos." },
              { texto: "Que le den algo, pero solo si promete venir al templo el domingo.", explica: "Jesús le enseñó al intérprete a ser el que ayuda, sin buscar un límite: no se trata de quién merece mi ayuda." },
            ],
            apoyo: "La iglesia hace bien a todos, y mayormente a los de la familia de la fe (Gálatas 6:10): primero cuida a sus hermanos, pero no se queda ahí",
            ref: "Gálatas 6:10",
            explica: "La iglesia hace bien a todos, y mayormente a los de la familia de la fe: primero cuida a sus hermanos, pero no se queda ahí. En el más pequeño servimos a Cristo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, acercarse a saludarlo, preguntarle su nombre y cómo está, sin prisa ni desprecio",
            ref: "Lucas 10:33-34",
            situacion: "Eres parte del consejo de tu iglesia. Un hombre sin hogar duerme algunas noches en la entrada del templo; unos hermanos quieren que lo saquen y otros quieren ayudarlo.",
            escenas: [
              {
                id: "e1",
                narra: "Un hermano propone llamar a la policía para que lo saquen de la entrada esta misma noche.",
                pregunta: "¿Qué propones tú?",
                opciones: [
                  { texto: "Acercarse a saludarlo y preguntarle su nombre y cómo está.", valor: 2, explica: "Es el paso 1: acercarse a saludarlo, preguntarle su nombre y cómo está, sin prisa ni desprecio. El samaritano se acercó.", siguiente: "e2" },
                  { texto: "Llamar a la policía esta noche, para que el templo no se vea mal.", valor: 0, explica: "La religión sin misericordia pasa de largo: el sacerdote y el levita conocían la ley y no se detuvieron.", siguiente: "e1b" },
                  { texto: "Dejarle comida en la puerta, sin hablar con él.", valor: 1, explica: "Cubrir lo urgente está bien, pero el primer paso es acercarse a saludarlo y preguntarle su nombre, sin prisa ni desprecio.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Antes de llamar, otro hermano te recuerda la parábola del buen samaritano.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Cambias de plan y te acercas a saludarlo con respeto.", valor: 2, explica: "El samaritano tuvo misericordia para detenerse: se acercó al herido.", siguiente: "e2" },
                  { texto: "Sigues con tu plan, porque tienes buenas razones para no detenerte.", valor: 0, explica: "El sacerdote tenía razones para no detenerse; el samaritano tuvo misericordia para detenerse.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El hombre se llama Andrés. Te dice que tiene hambre y frío.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le das comida caliente, agua y una cobija, y oras con él si quiere.", valor: 2, explica: "Es el paso 2: cubrir lo urgente, con una comida caliente, agua y una cobija, y orar con él si lo acepta." },
                  { texto: "Le dices que primero vaya a un culto, y que después le darán de comer.", valor: 0, explica: "La misericordia cuesta: el samaritano dio su tiempo, su aceite y su vino. Primero se cubre lo urgente." },
                  { texto: "Le prometes que la iglesia le dará casa y trabajo muy pronto.", valor: 0, explica: "No se promete lo que no se puede cumplir: la misericordia que dura es la que se organiza bien." },
                ],
              },
              {
                id: "e3",
                narra: "Pasan unos días, y Andrés sigue durmiendo en la entrada cuando hace frío.",
                pregunta: "¿Qué plan hacen?",
                opciones: [
                  { texto: "Llevarlo a un albergue y seguir visitándolo, siempre en pareja.", valor: 2, explica: "Es lo que piden los pasos 3 a 5: ayudarlo a llegar a un albergue, poner reglas claras de seguridad, como dos voluntarios juntos, y volver a verlo, como el samaritano prometió volver." },
                  { texto: "Dejar que un hermano lo atienda solo cada noche, a cualquier hora.", valor: 0, explica: "Se ponen reglas claras de seguridad: dos voluntarios juntos, un horario y un responsable." },
                  { texto: "Llevarlo a un albergue y no volver a buscarlo, porque ya cumplieron.", valor: 1, explica: "Llevarlo a un albergue está bien, pero la misericordia sigue: el samaritano prometió volver." },
                ],
              },
            ],
          },
          {
            apoyo: "Jesús le contestó con una historia y le dio vuelta a la pregunta: no se trata de quién merece mi ayuda, sino de quién se porta como prójimo",
            ref: "Lucas 10:36-37",
            situacion: "Sirves en el ministerio de misericordia de tu iglesia. Junto al templo se mudó una familia de otro país, que tiene otra religión y casi no habla español; el papá se lastimó en el trabajo.",
            escenas: [
              {
                id: "e1",
                narra: "Varios hermanos dicen: No son de los nuestros; que los ayude su propia gente.",
                pregunta: "¿Qué dices tú?",
                opciones: [
                  { texto: "Que el prójimo es cualquiera que está en necesidad en nuestro camino.", valor: 2, explica: "El prójimo no se define por la raza, la religión ni el idioma: es cualquiera que está en necesidad en mi camino.", siguiente: "e2" },
                  { texto: "Que primero hay que averiguar bien si de verdad merecen nuestra ayuda.", valor: 0, explica: "Jesús cambió la pregunta: no quién merece mi ayuda, sino quién se porta como prójimo.", siguiente: "e1b" },
                  { texto: "Que los ayudarán solo si dejan su religión y empiezan a venir.", valor: 0, explica: "El prójimo no se define por la religión, y Jesús le enseñó al intérprete a ser el que ayuda, no a buscar un límite.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Esa semana, en el culto, alguien lee la parábola del buen samaritano.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Ir a ver a la familia, como el samaritano se acercó al herido.", valor: 2, explica: "El samaritano, el menos esperado, fue movido a misericordia y se acercó; Jesús dijo: «Ve, y haz tú lo mismo».", siguiente: "e2" },
                  { texto: "Seguir igual: el sacerdote también tenía razones para no detenerse.", valor: 0, explica: "El sacerdote tenía razones para no detenerse; el samaritano tuvo misericordia para detenerse.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Vas a visitarlos. Están nerviosos y no entienden bien lo que les dices.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te acercas sin prisa, los saludas y les preguntas sus nombres.", valor: 2, explica: "Como en el paso 1 del ejemplo: acercarse a saludar y preguntar el nombre y cómo está, sin prisa ni desprecio." },
                  { texto: "Les hablas más fuerte y más rápido, para que entiendan de una vez.", valor: 0, explica: "Se saluda y se pregunta el nombre y cómo está, sin prisa ni desprecio." },
                  { texto: "Les dejas un papel con la dirección del templo y te vas.", valor: 1, explica: "Dejar la dirección no es malo, pero la misericordia se detiene: el samaritano no pasó de largo." },
                ],
              },
              {
                id: "e3",
                narra: "Te enteras de que no tienen comida y de que el papá no podrá trabajar en un mes.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Cubren lo urgente y siguen acompañándolos, como el samaritano.", valor: 2, explica: "La misericordia cuesta y sigue: el samaritano dio su tiempo y su dinero, dejó pagado el mesón y prometió volver." },
                  { texto: "Les dan una bolsa de comida y no vuelven, porque ya cumplieron.", valor: 0, explica: "La misericordia sigue: el samaritano dejó pagado el mesón y prometió volver." },
                  { texto: "Les prometen pagar todo el mes, aunque la iglesia no pueda hacerlo.", valor: 0, explica: "No prometan lo que no pueden cumplir: la misericordia que dura es la que se organiza bien." },
                ],
              },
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
            apoyo: "La iglesia hace bien a todos, y mayormente a los de la familia de la fe (Gálatas 6:10), sabiendo que lo que hace al más pequeño se lo hace a Cristo (Mateo 25:40)",
            ref: "Gálatas 6:10",
            clave: {
              id: "pr-obra-social-1-4-a7-1",
              tipo: "corta",
              pregunta: "Según Gálatas 6:10 y Mateo 25:40, ¿a quiénes sirve la iglesia, por dónde empieza y a quién sirve en el más pequeño?",
              ideas: [
                { id: "todos", peso: 35, texto: "La iglesia hace bien a todos.", formas: ["bien a todos", "(a|ayuda*|sirve*|servir|ayudar) todos", "todo el mundo", "no se queda ahi", "tambien a los de afuera"] },
                { id: "familia", peso: 35, texto: "Y mayormente a los de la familia de la fe: primero cuida a sus hermanos.", formas: ["familia de la fe", "mayormente", "sus hermanos", "a los hermanos", "primero (a|por) (los|sus) hermanos"] },
                { id: "cristo", peso: 30, texto: "Lo que hace al más pequeño se lo hace a Cristo.", formas: ["(a|al) cristo", "(a|al) jesus", "a mi lo hicisteis"] },
              ],
              errores: [
                { id: "solo-hermanos", texto: "La iglesia empieza por la familia de la fe, pero no se queda ahí: hace bien a todos.", formas: ["solo a (los|sus) hermanos", "solo a la familia de la fe", "solo a los de la familia de la fe", "solo (a|los) (creyentes|cristianos)"], anula: "todos" },
              ],
              modelo: "La iglesia hace bien a todos, y mayormente a los de la familia de la fe: primero cuida a sus hermanos, pero no se queda ahí. Y lo que hace al más pequeño se lo hace a Cristo.",
            },
          },
          {
            apoyo: "En el más pequeño servimos a Cristo (Mateo 25:40)",
            ref: "Mateo 25:40",
            clave: {
              id: "pr-obra-social-1-4-a7-2",
              tipo: "corta",
              pregunta: "Un hermano pregunta por qué la iglesia ayuda también a gente de afuera, si los hermanos también pasan necesidad. ¿Qué le respondes con Gálatas 6:10 y Mateo 25:40?",
              ideas: [
                { id: "todos", peso: 35, texto: "La iglesia hace bien a todos.", formas: ["bien a todos", "(a|ayuda*|sirve*|servir|ayudar) todos", "todo el mundo", "no se queda ahi"] },
                { id: "familia", peso: 35, texto: "Y mayormente a los de la familia de la fe: primero cuida a sus hermanos.", formas: ["familia de la fe", "mayormente", "primero (cuida|ayuda|atiende) a (sus|los) hermanos", "primero (a|por) (los|sus) hermanos", "primero a sus hermanos"] },
                { id: "cristo", peso: 30, texto: "En el más pequeño servimos a Cristo.", formas: ["(a|al) cristo", "(a|al) jesus", "a mi lo hicisteis"] },
              ],
              errores: [
                { id: "solo-hermanos", texto: "La iglesia empieza por la familia de la fe, pero no se queda ahí: hace bien a todos.", formas: ["solo a (los|sus) hermanos", "solo a la familia de la fe", "solo a los de la familia de la fe", "solo (a|los) (creyentes|cristianos)"], anula: "todos" },
              ],
              modelo: "Le respondo que la iglesia cuida primero a sus hermanos, porque hace bien mayormente a los de la familia de la fe, pero no se queda ahí: hace bien a todos. Y en el más pequeño servimos a Cristo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. La primera iglesia y los pobres
    "obra-social-1-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué compartió la iglesia con los necesitados desde el principio?", reverso: "Sus bienes, de buena voluntad.", apoyo: "La iglesia nació llena del Espíritu Santo y desde el principio compartió sus bienes con los necesitados" },
              { frente: "¿Cómo se repartía en la iglesia de Jerusalén?", reverso: "A cada uno según su necesidad.", apoyo: "«se repartía a cada uno según su necesidad»" },
              { frente: "¿Era obligatorio vender las heredades para compartir?", reverso: "No: lo hacían libremente, porque lo vendido estaba en su poder.", apoyo: "Lo hacían libremente: lo vendido estaba en su poder (Hechos 5:4)" },
              { frente: "Según Hechos 4:34, ¿qué resultado había en la iglesia?", reverso: "No había entre ellos ningún necesitado.", apoyo: "«No había entre ellos ningún necesitado»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué problema hubo con las viudas de los griegos?", reverso: "Eran desatendidas en la ayuda.", apoyo: "Cuando las viudas de los griegos eran desatendidas" },
              { frente: "¿A quiénes escogió la iglesia para el servicio de las mesas?", reverso: "A siete varones de buen testimonio, llenos del Espíritu Santo y de sabiduría.", apoyo: "escogió a siete varones de buen testimonio, llenos del Espíritu Santo y de sabiduría, para el servicio de las mesas (Hechos 6:1-3)" },
              { frente: "Mientras los siete servían, ¿en qué siguieron los apóstoles?", reverso: "En la oración y en el ministerio de la palabra.", apoyo: "Así los apóstoles siguieron en la oración y en el ministerio de la palabra, y la palabra crecía (Hechos 6:4 y 7)" },
              { frente: "Cuando la ayuda se organizó con orden, ¿qué pasó con la palabra?", reverso: "Siguió creciendo.", apoyo: "y la palabra siguió creciendo (Hechos 6)" },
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
            consigna: "Sigue en el libro de los Hechos cómo cuidaba la primera iglesia a los necesitados. Ordena los hechos del primero al último.",
            eventos: [
              { texto: "Comparten de buena voluntad lo que tienen", fecha: "Hechos 2:44-45" },
              { texto: "Venden sus heredades, y no hay entre ellos ningún necesitado", fecha: "Hechos 4:34-35" },
              { texto: "Las viudas de los griegos son desatendidas, y escogen a siete", fecha: "Hechos 6:1-3" },
              { texto: "Los apóstoles siguen en la oración y la palabra, y la palabra crece", fecha: "Hechos 6:4 y 7" },
              { texto: "Antioquía envía socorro a los hermanos de Judea en tiempo de hambre", fecha: "Hechos 11:28-30" },
            ],
            apoyo: "Compartía sus bienes de buena voluntad y repartía según la necesidad de cada uno (Hechos 2:44-45)",
            explica: "Primero comparten de buena voluntad lo que tienen (Hechos 2), y después venden sus heredades y no hay necesitado entre ellos (Hechos 4); después escogen a siete para atender a las viudas (Hechos 6:1-3) y la palabra crece (6:4 y 7); más tarde, Antioquía envía socorro a Judea (Hechos 11).",
          },
          {
            consigna: "Ordena en el tiempo cómo servía la primera iglesia, según los Hechos, del primero al último.",
            eventos: [
              { texto: "Comparten sus bienes de buena voluntad", fecha: "Hechos 2:44-45" },
              { texto: "No hay entre ellos ningún necesitado", fecha: "Hechos 4:34-35" },
              { texto: "Siete de buen testimonio sirven a las mesas", fecha: "Hechos 6:1-3" },
              { texto: "Dorcas hace túnicas y vestidos para las viudas", fecha: "Hechos 9:36 y 39" },
              { texto: "Cada uno en Antioquía da conforme a lo que tiene", fecha: "Hechos 11:28-30" },
            ],
            apoyo: "Cómo servía la primera iglesia",
            explica: "La iglesia comparte sus bienes de buena voluntad (Hechos 2), y no hay entre ellos ningún necesitado (Hechos 4); siete de buen testimonio sirven a las mesas (Hechos 6), Dorcas hace vestidos para las viudas (Hechos 9) y Antioquía envía socorro (Hechos 11).",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Pablo explica cómo debía ser la ofrenda para Jerusalén. ¿Con qué principio, y qué debía suplir la abundancia de los corintios? Toca las palabras que lo dicen.",
            texto: "que en este tiempo, [[con igualdad]], la abundancia vuestra supla [[la escasez de ellos]]",
            apoyo: "Pablo no pedía que unos quedaran en estrechez para aliviar a otros",
            ref: "2 Corintios 8:13-14",
            explica: "Pablo no pedía que unos quedaran en estrechez para aliviar a otros, sino que, con igualdad, la abundancia de unos supliera la escasez de otros: hoy das tú; mañana tal vez recibas.",
          },
          {
            consigna: "Los apóstoles de Jerusalén le pidieron a Pablo que se acordara de los pobres. ¿Cómo dice Pablo que lo procuró? Toca las palabras que lo dicen.",
            texto: "lo cual también procuré [[con diligencia]] hacer",
            apoyo: "Cuando los apóstoles de Jerusalén aprobaron el ministerio de Pablo entre los gentiles, solo le pidieron «que nos acordásemos de los pobres»",
            ref: "Gálatas 2:10",
            explica: "Los apóstoles solo le pidieron a Pablo «que nos acordásemos de los pobres», y Pablo lo procuró con diligencia: recogió ofrendas para los pobres de Jerusalén.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que hizo Pablo para los pobres de Jerusalén.",
            texto: "Pablo recogió una [[ofrenda]] para los pobres de Jerusalén, para que la abundancia de unos supliera la [[escasez]] de otros, con [[igualdad]].",
            distractores: ["condena", "riqueza", "ventaja"],
            errores: {
              condena: "Pablo recogió una ofrenda para los pobres de Jerusalén.",
              riqueza: "La abundancia de unos suple la escasez de otros, no su riqueza.",
              ventaja: "Pablo pedía la ofrenda con igualdad: hoy das tú; mañana tal vez recibas.",
            },
            apoyo: "y Pablo recogió una ofrenda con igualdad y transparencia (2 Corintios 8)",
            ref: "2 Corintios 8:13-14",
            explica: "Pablo recogió una ofrenda para los pobres de Jerusalén, para que, con igualdad, la abundancia de unos supliera la escasez de otros.",
          },
          {
            consigna: "Completa lo que dice la lección sobre la ofrenda para Jerusalén.",
            texto: "Las iglesias de [[Macedonia]] dieron aun más allá de sus [[fuerzas]], y la ofrenda se manejó con cuentas [[claras]].",
            distractores: ["Jerusalén", "sobras", "ocultas"],
            errores: {
              "Jerusalén": "Las iglesias de Macedonia dieron para los santos de Jerusalén: Jerusalén recibía la ofrenda.",
              sobras: "Las iglesias de Macedonia dieron aun más allá de sus fuerzas, no solo lo que les sobraba.",
              ocultas: "La ofrenda se manejó con transparencia: con cuentas claras.",
            },
            apoyo: "Las iglesias de Macedonia dieron aun más allá de sus fuerzas para los santos de Jerusalén (2 Corintios 8:1-4)",
            ref: "2 Corintios 8:1-4",
            explica: "Las iglesias de Macedonia dieron aun más allá de sus fuerzas para los santos de Jerusalén, y Pablo manejó la ofrenda con transparencia (2 Corintios 8:20-21).",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "En una iglesia grande, varias hermanas mayores que viven solas dicen que nadie las visita. Ordena lo que hace el pastor, del primer paso al último.",
            pasos: [
              "Escuchar la queja sin defenderse",
              "Hacer la lista de las hermanas que viven solas, con sus necesidades",
              "Escoger un equipo de buen testimonio para atender a las de la lista",
              "Repartir las visitas, para que cada hermana tenga a alguien",
              "Usar el fondo con reglas claras para lo que el equipo encuentre",
              "Informar a la iglesia lo que se hace y dar gracias a Dios",
            ],
            apoyo: "Paso 1, escuchar la queja sin defenderse, como los apóstoles atendieron la murmuración de los griegos",
            ref: "Hechos 6:1-3",
            explica: "Primero se escucha la queja sin defenderse; después se hace la lista, se escoge un equipo de buen testimonio, se reparten las visitas, se usa el fondo con reglas claras y, al final, se informa a la iglesia y se da gracias a Dios.",
          },
          {
            consigna: "En tu iglesia, algunos ancianos que viven solos dicen que nadie los llama. Ordena cómo organizas la ayuda, del primer paso al último.",
            pasos: [
              "Escuchar a los ancianos sin defenderte",
              "Anotar quiénes viven solos y qué necesita cada uno",
              "Escoger un equipo de buen testimonio, lleno del Espíritu y de sabiduría",
              "Repartir entre el equipo las llamadas y las visitas",
              "Atender lo que encuentren con el fondo de ayuda y sus reglas claras",
              "Contar a la iglesia lo que se hace, para que la palabra siga creciendo",
            ],
            apoyo: "Paso 3, escoger un equipo de buen testimonio, lleno del Espíritu y de sabiduría, para atenderlas",
            ref: "Hechos 6:1-4",
            explica: "Como en Hechos 6: se escucha sin defenderse, se anotan las necesidades, se escoge un equipo de buen testimonio, se reparten las llamadas y las visitas, se usa el fondo con reglas claras y se informa a la iglesia.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Hechos 6 muestra que la compasión necesita orden",
            ref: "Hechos 6:1-4",
            titulo: "El pastor que lo hace todo",
            relato: [
              "Eres diácono en una iglesia que está creciendo. El pastor reparte las despensas, visita a los enfermos, cuenta las ofrendas especiales y atiende a todos los que piden ayuda.",
              "Ya casi no tiene tiempo para orar ni para preparar la predicación, y algunas familias necesitadas se quedan sin que nadie las atienda.",
              "El pastor te pide ayuda para organizar mejor el servicio a los necesitados.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le propones primero?",
                opciones: [
                  { texto: "Escoger un equipo de buen testimonio que se ocupe de la ayuda.", bien: true, explica: "Así lo hizo la primera iglesia: escogió a siete de buen testimonio para servir, y nadie quedó desatendido." },
                  { texto: "Que siga él solo, pero que duerma menos para que le alcance el tiempo.", explica: "Desordenada: el pastor lo hace todo y descuida la Palabra. Organizada: los encargados sirven y el pastor sigue en la oración y la Palabra." },
                  { texto: "Que cada hermano ayude por su cuenta a las familias que conozca.", explica: "Desordenada: cada uno ayuda a quien conoce, y algunos quedan olvidados." },
                ],
                apoyo: "Organizada: un equipo de buen testimonio se ocupa de que nadie sea desatendido",
                explica: "En la ayuda organizada, un equipo de buen testimonio se ocupa de que nadie sea desatendido, como los siete de Hechos 6.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya hay un equipo. ¿Qué hará el pastor ahora?",
                opciones: [
                  { texto: "Seguir en la oración y la Palabra, mientras los encargados sirven.", bien: true, explica: "Organizada: los encargados sirven y el pastor sigue en la oración y la Palabra, como los apóstoles en Hechos 6." },
                  { texto: "Revisar él mismo cada despensa, para que nada se haga sin él.", explica: "Organizada: los encargados sirven y el pastor sigue en la oración y la Palabra." },
                  { texto: "Dejar la predicación a otros, para dedicarse a contar las ofrendas.", explica: "Los apóstoles siguieron en la oración y en el ministerio de la palabra, y la palabra crecía." },
                ],
                apoyo: "Así los apóstoles siguieron en la oración y en el ministerio de la palabra, y la palabra crecía (Hechos 6:4 y 7)",
                explica: "Cuando la ayuda se organiza bien, los pastores pueden dedicarse a la oración y a la Palabra.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo manejarán el fondo de ayuda y las ofrendas especiales?",
                opciones: [
                  { texto: "Con reglas claras y cuentas claras, informando a la iglesia.", bien: true, explica: "Organizada: la ofrenda se maneja con transparencia, como Pablo con la ofrenda para Jerusalén." },
                  { texto: "Sin papeles, para que nadie piense que desconfían de los encargados.", explica: "Desordenada: se da sin cuentas claras. Organizada: la ofrenda se maneja con transparencia." },
                  { texto: "Como cada encargado prefiera, sin informar a nadie lo que se gasta.", explica: "La ofrenda se maneja con transparencia, como Pablo con la ofrenda para Jerusalén." },
                ],
                apoyo: "Organizada: la ofrenda se maneja con transparencia, como Pablo con la ofrenda para Jerusalén (2 Corintios 8:20-21)",
                explica: "Pablo manejó la ofrenda para Jerusalén con transparencia; hoy se lleva un fondo de ayuda con reglas claras y cuentas claras de cada ofrenda especial.",
              },
              {
                tipo: "explica",
                apoyo: "Proponer una manera de organizar la ayuda en una iglesia de hoy",
                clave: {
                  id: "pr-obra-social-1-5-a6-1",
                  tipo: "corta",
                  pregunta: "Escribe al pastor tu propuesta para organizar la ayuda a los necesitados, como lo hizo la primera iglesia en Hechos 6.",
                  ideas: [
                    { id: "equipo", peso: 40, texto: "Un equipo de buen testimonio, lleno del Espíritu y de sabiduría, que se ocupe de que nadie quede olvidado.", formas: ["equipo", "buen testimonio", "siete (varones|hombres|diacon*|hermanos|personas|encargad*)", "(escog*|elig*|nombr*) siete", "encargad*", "diacon*", "(nadie|ninguno|ninguna) (quede|quedara|sea) (olvidad*|desatendid*)"] },
                    { id: "pastor", peso: 30, texto: "Que el pastor siga en la oración y la Palabra.", formas: ["oracion y palabra", "(orar|ore|oracion) y (predicar|predique|preparar)", "ministerio de la palabra", "dedic* a la (oracion|palabra)", "pastor (siga|sigue|pueda|dedique|dedica) (orar|orando|ore|predicar|predicando|predique|oracion)"] },
                    { id: "cuentas", peso: 30, texto: "Un fondo con reglas claras y cuentas claras, con transparencia.", formas: ["reglas claras", "cuentas claras", "transparen*", "inform* a la iglesia"] },
                  ],
                  modelo: "Le propongo escoger un equipo de buen testimonio, lleno del Espíritu y de sabiduría, que se ocupe de que nadie quede olvidado. Así el pastor sigue en la oración y la Palabra, y el fondo se maneja con reglas claras y transparencia.",
                },
              },
            ],
          },
          {
            apoyo: "Hechos 6 muestra que la compasión necesita orden: cuando la ayuda se organiza bien, nadie queda olvidado y los pastores pueden dedicarse a la oración y a la Palabra",
            ref: "Hechos 6:1-3",
            titulo: "La ayuda que no llega a todos",
            relato: [
              "Sirves en una iglesia grande. Cuando alguien tiene una necesidad, sus amigos del grupo lo ayudan enseguida.",
              "Pero los que no tienen amigos en la iglesia, como algunos ancianos y algunas familias nuevas, casi nunca reciben ayuda.",
              "Además, la ofrenda especial para los necesitados se gasta sin que nadie sepa en qué.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué problema de fondo tiene la ayuda en esta iglesia?",
                opciones: [
                  { texto: "Es desordenada: cada uno ayuda a quien conoce y otros quedan olvidados.", bien: true, explica: "Desordenada: cada uno ayuda a quien conoce, y algunos quedan olvidados." },
                  { texto: "Que se ayuda demasiado, y que habría que dejar de ayudar a los necesitados.", explica: "La compasión estaba en el corazón de la iglesia: el problema no es ayudar, sino que la ayuda está desordenada." },
                  { texto: "Ninguno: es normal que cada grupo cuide solo a sus amigos.", explica: "Desordenada: cada uno ayuda a quien conoce, y algunos quedan olvidados." },
                ],
                apoyo: "Desordenada: cada uno ayuda a quien conoce, y algunos quedan olvidados",
                explica: "Es lo mismo que pasó con las viudas de los griegos: unos recibían ayuda y otros eran desatendidos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo se asegurarán de que nadie quede olvidado?",
                opciones: [
                  { texto: "Con un equipo de buen testimonio que vele por los olvidados.", bien: true, explica: "Organizada: un equipo de buen testimonio se ocupa de que nadie sea desatendido." },
                  { texto: "Pidiéndoles a los olvidados que se hagan amigos de algún grupo.", explica: "Organizada: un equipo de buen testimonio se ocupa de que nadie sea desatendido." },
                  { texto: "Anunciando el domingo que quien necesite algo lo pida en voz alta.", explica: "La compasión necesita orden: un equipo vela por que nadie quede olvidado." },
                ],
                apoyo: "Un equipo que vele por que nadie quede olvidado",
                explica: "Como la primera iglesia escogió a siete para las viudas desatendidas, hoy un equipo vela por que nadie quede olvidado.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué harán con la ofrenda especial para los necesitados?",
                opciones: [
                  { texto: "Manejarla con transparencia y cuentas claras de cada ofrenda.", bien: true, explica: "Organizada: la ofrenda se maneja con transparencia, con cuentas claras de cada ofrenda especial." },
                  { texto: "Dejar que la use quien la cuente, porque es gente de confianza.", explica: "Desordenada: se da sin cuentas claras. Organizada: la ofrenda se maneja con transparencia." },
                  { texto: "Dejar de recogerla, para evitar problemas con el dinero.", explica: "Pablo no dejó de recoger la ofrenda para los pobres de Jerusalén: la manejó con transparencia." },
                ],
                apoyo: "Cuentas claras de cada ofrenda especial",
                explica: "Pablo manejó la ofrenda para Jerusalén con transparencia (2 Corintios 8:20-21): hoy, cuentas claras de cada ofrenda especial.",
              },
              {
                tipo: "explica",
                apoyo: "Hechos 6 muestra que la compasión necesita orden",
                clave: {
                  id: "pr-obra-social-1-5-a6-2",
                  tipo: "corta",
                  pregunta: "¿Por qué la compasión necesita orden, según Hechos 6, y qué dos cambios propones para esta iglesia?",
                  ideas: [
                    { id: "orden", peso: 40, texto: "Cuando la ayuda se organiza bien, nadie queda olvidado y los pastores pueden dedicarse a la oración y a la Palabra.", formas: ["(nadie|ninguno|ninguna) (queda|quede|quedara) olvidad*", "(nadie|ninguno|ninguna) (sea|es|quede|queda) desatendid*", "oracion y palabra", "dedicarse a la oracion", "organiza* bien", "bien organizad*", "viudas (desatendid*|olvidad*|griegas|griegos)"] },
                    { id: "equipo", peso: 30, texto: "Un equipo de buen testimonio que vele por los olvidados.", formas: ["equipo", "buen testimonio", "siete (varones|hombres|diacon*|hermanos|personas|encargad*)", "(escog*|elig*|nombr*) siete", "encargad*", "lista"] },
                    { id: "cuentas", peso: 30, texto: "La ofrenda manejada con transparencia y cuentas claras.", formas: ["transparen*", "cuentas claras", "reglas claras", "inform*"] },
                  ],
                  modelo: "Porque cuando la ayuda se organiza bien, nadie queda olvidado y los pastores pueden dedicarse a la oración y a la Palabra. Propongo un equipo de buen testimonio que vele por los olvidados y la ofrenda manejada con transparencia.",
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
            apoyo: "La primera iglesia compartía según la necesidad de cada uno, y no había necesitado entre ellos (Hechos 4:34-35)",
            ref: "Hechos 4:34-35",
            clave: {
              id: "pr-obra-social-1-5-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo cuidaba la iglesia de Jerusalén a los necesitados, según Hechos 2, 4 y 6?",
              ideas: [
                { id: "compartia", peso: 50, texto: "Compartía sus bienes de buena voluntad y repartía a cada uno según su necesidad, y no había necesitado entre ellos.", formas: ["compart*", "repart*", "segun (su|la|sus) necesidad*", "vend* (sus|las) (heredades|bienes|propiedades|casas|tierras)", "ningun necesitado", "no habia necesitad*"] },
                { id: "siete", peso: 50, texto: "Cuando las viudas fueron desatendidas, escogió a siete de buen testimonio para servir.", formas: ["siete (varones|hombres|diacon*|hermanos|personas|encargad*)", "(escog*|elig*|nombr*) siete", "buen testimonio", "viudas (desatendid*|olvidad*|griegas|griegos)", "servicio de las mesas", "servir mesas", "diacon*"] },
              ],
              errores: [
                { id: "obligados", texto: "Lo hacían libremente: lo vendido estaba en su poder.", formas: ["(obligad*|forzad*) a (vender|dar|compartir)", "por obligacion"], anula: "compartia" },
              ],
              modelo: "Compartía sus bienes de buena voluntad y repartía a cada uno según su necesidad, así que no había necesitado entre ellos. Y cuando las viudas de los griegos fueron desatendidas, escogió a siete varones de buen testimonio para servir.",
            },
          },
          {
            apoyo: "Describir cómo la iglesia de Jerusalén cuidaba a los necesitados (Hechos 2, 4 y 6)",
            ref: "Hechos 6:1-7",
            clave: {
              id: "pr-obra-social-1-5-a7-2",
              tipo: "corta",
              pregunta: "Un amigo dice que la primera iglesia solo oraba y predicaba. ¿Qué le muestras de Hechos 2, 4 y 6 sobre su cuidado de los necesitados?",
              ideas: [
                { id: "compartia", peso: 40, texto: "Compartía sus bienes y repartía a cada uno según su necesidad: no había necesitado entre ellos.", formas: ["compart*", "repart*", "segun (su|la|sus) necesidad*", "vend* (sus|las) (heredades|bienes|propiedades|casas|tierras)", "ningun necesitado", "no habia necesitad*"] },
                { id: "siete", peso: 30, texto: "Cuando las viudas fueron desatendidas, escogió a siete de buen testimonio para servir.", formas: ["siete (varones|hombres|diacon*|hermanos|personas|encargad*)", "(escog*|elig*|nombr*) siete", "buen testimonio", "viudas (desatendid*|olvidad*|griegas|griegos)", "servicio de las mesas", "servir mesas", "diacon*"] },
                { id: "palabra", peso: 30, texto: "Y así los apóstoles siguieron en la oración y la palabra, y la palabra crecía.", formas: ["palabra (crecia|crecio|crece|siguio|creciendo)", "siguio creciendo", "crecia", "ministerio de la palabra", "oracion y palabra"] },
              ],
              errores: [
                { id: "obligados", texto: "Lo hacían libremente: lo vendido estaba en su poder.", formas: ["(obligad*|forzad*) a (vender|dar|compartir)", "por obligacion"], anula: "compartia" },
              ],
              modelo: "Le muestro que compartía sus bienes y repartía a cada uno según su necesidad, y no había necesitado entre ellos. Cuando las viudas fueron desatendidas, escogió a siete de buen testimonio para servir, y así la palabra siguió creciendo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. La palabra y la obra juntas
    "obra-social-1-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Santiago, ¿cómo es la fe que no tiene obras?", reverso: "Es muerta en sí misma.", apoyo: "«Así también la fe, si no tiene obras, es muerta en sí misma»" },
              { frente: "¿De qué sirve desearle paz al necesitado, si no se le da lo que necesita?", reverso: "De nada: es una fe sin obras.", apoyo: "pero no le da lo que necesita, ¿de qué sirve?" },
              { frente: "¿Cómo pide Juan que amemos?", reverso: "No de palabra ni de lengua, sino de hecho y en verdad.", apoyo: "«no amemos de palabra ni de lengua, sino de hecho y en verdad»" },
              { frente: "¿Nos salvan las obras?", reverso: "No: son el fruto de la salvación.", apoyo: "Las obras no nos salvan: son el fruto de la salvación" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Efesios 2:10, ¿para qué fuimos creados en Cristo Jesús?", reverso: "Para buenas obras.", apoyo: "fuimos «creados en Cristo Jesús para buenas obras»" },
              { frente: "¿Somos salvos por gracia o por obras?", reverso: "Por gracia, y no por obras.", apoyo: "Somos salvos por gracia y no por obras" },
              { frente: "¿Qué dos cosas une la Biblia, según la lección?", reverso: "Anunciar a Cristo con palabras y mostrarlo con obras.", apoyo: "La Biblia une las dos cosas: anunciamos a Cristo con palabras y lo mostramos con obras" },
              { frente: "¿Por qué ayudar bien también se aprende?", reverso: "Porque hay ayudas que, sin querer, hacen daño.", apoyo: "Pero ayudar bien también se aprende, porque hay ayudas que, sin querer, hacen daño" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Santiago habla del que despide al necesitado sin darle nada. ¿Cómo es la fe que no tiene obras? Toca las palabras que lo dicen.",
            texto: "Así también la fe, si no tiene obras, [[es muerta en sí misma]]",
            apoyo: "La fe sin obras está muerta (Santiago 2:17)",
            ref: "Santiago 2:17",
            explica: "«Así también la fe, si no tiene obras, es muerta en sí misma»: la fe verdadera se ve en las obras.",
          },
          {
            consigna: "Juan pide que no amemos de palabra ni de lengua. ¿Cómo pide que amemos? Toca las palabras que lo dicen.",
            texto: "no amemos de palabra ni de lengua, sino [[de hecho y en verdad]]",
            apoyo: "el amor verdadero es de hecho y en verdad (1 Juan 3:18)",
            ref: "1 Juan 3:18",
            explica: "Juan pregunta cómo mora el amor de Dios en el que cierra su corazón al hermano necesitado, y pide: «no amemos de palabra ni de lengua, sino de hecho y en verdad».",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña la lección sobre la fe y las obras.",
            texto: "Somos salvos por [[gracia]] y no por obras, y fuimos [[creados]] en Cristo para buenas obras: las obras son el [[fruto]] de la salvación.",
            distractores: ["méritos", "juzgados", "precio"],
            errores: {
              "méritos": "Somos salvos por gracia y no por obras: no por nuestros méritos.",
              juzgados: "Fuimos creados en Cristo Jesús para buenas obras.",
              precio: "Las obras no son el precio de la salvación: son su fruto.",
            },
            apoyo: "Las obras no nos salvan: son el fruto de la salvación",
            ref: "Efesios 2:10",
            explica: "Somos salvos por gracia y no por obras, y fuimos creados en Cristo Jesús para buenas obras: las obras no nos salvan, son el fruto de la salvación.",
          },
          {
            consigna: "Completa lo que enseñan Juan y Santiago sobre el amor y la fe.",
            texto: "Juan pide amar de [[hecho]] y en [[verdad]]; Santiago enseña que la fe sin [[obras]] está muerta.",
            distractores: ["lengua", "apariencia", "dudas"],
            errores: {
              lengua: "Juan pide: «no amemos de palabra ni de lengua, sino de hecho y en verdad».",
              apariencia: "Juan pide amar de hecho y en verdad.",
              dudas: "Santiago enseña que la fe sin obras está muerta: «Así también la fe, si no tiene obras, es muerta en sí misma».",
            },
            apoyo: "La fe sin obras está muerta (Santiago 2:17), y el amor verdadero es de hecho y en verdad (1 Juan 3:18)",
            ref: "Santiago 2:17",
            explica: "Juan pide amar «de hecho y en verdad», no de palabra ni de lengua, y Santiago enseña que la fe sin obras está muerta: la fe verdadera se ve en las obras.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la misión integral: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En América Latina, René Padilla llamó misión integral a la unión de la palabra y la obra.", verdad: true, explica: "René Padilla llamó misión integral a esta unión de la palabra y la obra.", apoyo: "En América Latina, René Padilla llamó misión integral a esta unión de la palabra y la obra" },
              { texto: "El Pacto de Lausana dice que en la misión de servicio de la iglesia la evangelización es primordial.", verdad: true, explica: "El pacto lo dice en su artículo 6: en la misión de servicio sacrificial de la iglesia, la evangelización es primordial.", apoyo: "El mismo pacto dice, en su artículo 6, que en la misión de servicio sacrificial de la iglesia la evangelización es primordial" },
              { texto: "La ayuda a los necesitados se da solo a quien acepta venir al culto.", verdad: false, explica: "La ayuda nunca se condiciona a que la persona crea o venga al culto: se da por amor, y el evangelio se ofrece con respeto.", apoyo: "La ayuda nunca se condiciona a que la persona crea o venga al culto: se da por amor, y el evangelio se ofrece con respeto" },
            ],
          },
          {
            consigna: "Sobre el evangelio y la compasión: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El Pacto de Lausana (1974) afirma que la evangelización y la participación sociopolítica son parte del deber cristiano.", verdad: true, explica: "Así lo afirma el pacto en su artículo 5.", apoyo: "El Pacto de Lausana (1974) afirma, en su artículo 5, que la evangelización y la participación sociopolítica son parte del deber cristiano" },
              { texto: "La compasión puede reemplazar al evangelio, que anuncia que Cristo murió y resucitó.", verdad: false, explica: "El evangelio anuncia que Cristo murió por nuestros pecados y resucitó, y nada lo reemplaza; la compasión muestra ese evangelio con obras.", apoyo: "El evangelio anuncia que Cristo murió por nuestros pecados y resucitó (1 Corintios 15:3-4); nada lo reemplaza", ref: "1 Corintios 15:3-4" },
              { texto: "Jesús solo sanaba, y dejaba a otros la enseñanza y la predicación.", verdad: false, explica: "La compasión muestra el evangelio con obras: Jesús enseñaba, predicaba y sanaba (Mateo 9:35).", apoyo: "La compasión muestra ese evangelio con obras: Jesús enseñaba, predicaba y sanaba (Mateo 9:35)", ref: "Mateo 9:35" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es alivio, rehabilitación o desarrollo? Lleva cada frase a su grupo.",
            grupos: ["Alivio", "Rehabilitación", "Desarrollo"],
            frases: [
              { texto: "Comida y techo después de un incendio", grupo: 0 },
              { texto: "Ayuda urgente y por poco tiempo en una crisis", grupo: 0 },
              { texto: "Agua y mantas para quien perdió su casa en una inundación", grupo: 0 },
              { texto: "Volver a estar como antes de la crisis", grupo: 1 },
              { texto: "Encontrar un nuevo trabajo, con su participación activa", grupo: 1 },
              { texto: "Un camino más largo, caminando con otros", grupo: 2 },
              { texto: "La persona crece más allá de donde estaba", grupo: 2 },
              { texto: "Una venta de juguetes donde los padres compran los regalos", grupo: 2 },
            ],
            apoyo: "Distinguir el alivio, la rehabilitación y el desarrollo para ayudar sin hacer daño",
            explica: "El alivio es ayuda urgente y por poco tiempo en una crisis; la rehabilitación ayuda a que la persona vuelva a estar como antes, con su participación activa; el desarrollo es un camino más largo en el que crece más allá de donde estaba, caminando con otros.",
          },
          {
            consigna: "Cada familia necesita una ayuda distinta. ¿Le toca alivio, rehabilitación o desarrollo? Lleva cada frase a su grupo.",
            grupos: ["Alivio", "Rehabilitación", "Desarrollo"],
            frases: [
              { texto: "Una familia perdió su casa en un incendio anoche", grupo: 0 },
              { texto: "Unos vecinos se quedaron sin comida tras una inundación", grupo: 0 },
              { texto: "Un anciano quedó sin techo por un tornado esta semana", grupo: 0 },
              { texto: "Un padre que perdió su trabajo busca uno nuevo", grupo: 1 },
              { texto: "Una madre sana de su enfermedad y quiere volver a su trabajo", grupo: 1 },
              { texto: "Unos padres caminan con otros para crecer más allá de donde estaban", grupo: 2 },
              { texto: "Los padres del barrio trabajan juntos en una venta de juguetes", grupo: 2 },
            ],
            apoyo: "Ayudar bien empieza con una pregunta: ¿es una crisis o es una necesidad de largo plazo?",
            explica: "En una crisis, como un incendio o una inundación, se da alivio enseguida; si no, se busca la rehabilitación, para volver a estar como antes, o el desarrollo, un camino más largo en el que la persona crece caminando con otros.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Corbett y Fikkert advierten que uno de los errores más graves es dar alivio donde hace falta rehabilitación o desarrollo: se crea dependencia y se quita la dignidad",
            titulo: "La Navidad de los juguetes",
            relato: [
              "Cada Navidad, tu iglesia regala juguetes a los niños de un barrio pobre. Este año coordinas tú el ministerio de misericordia.",
              "Un padre del barrio le escribe al pastor: Me da vergüenza que mis hijos reciban regalos de extraños delante de mí.",
              "El pastor te pide pensar con el equipo cómo ayudar sin hacer daño.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué hacen primero con lo que dijo el padre?",
                opciones: [
                  { texto: "Escucharlo con humildad y agradecerle su sinceridad.", bien: true, explica: "Es el paso 1 del ejemplo: escuchar al padre con humildad y agradecerle su sinceridad." },
                  { texto: "Explicarle que debería estar agradecido por los regalos.", explica: "El paso 1 es escuchar al padre con humildad y agradecerle su sinceridad." },
                  { texto: "No hacerle caso, porque los niños están felices con sus juguetes.", explica: "Hay ayudas que, sin querer, hacen daño: por eso se escucha al padre con humildad." },
                ],
                apoyo: "Paso 1, escuchar al padre con humildad y agradecerle su sinceridad",
                explica: "Ayudar bien también se aprende: se empieza por escuchar con humildad a quien recibe la ayuda.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Es la Navidad una crisis para estas familias?",
                opciones: [
                  { texto: "No: por eso regalarlo todo no es lo mejor.", bien: true, explica: "La Navidad no es una crisis, así que regalarlo todo no es lo mejor: dar alivio donde no hace falta crea dependencia." },
                  { texto: "Sí: por eso hay que regalar todavía más juguetes.", explica: "La Navidad no es una crisis: el alivio es para una crisis, como comida y techo después de un incendio." },
                  { texto: "No importa: un regalo siempre es la mejor ayuda.", explica: "Ayudar bien empieza con una pregunta: ¿es una crisis o es una necesidad de largo plazo?" },
                ],
                apoyo: "Paso 2, preguntarse si la Navidad es una crisis: no lo es, así que regalarlo todo no es lo mejor",
                explica: "En una crisis se da alivio con generosidad; en lo demás se camina con las personas, respetando su dignidad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué camino de desarrollo proponen?",
                opciones: [
                  { texto: "Una venta de juguetes nuevos a precios muy bajos para los padres.", bien: true, explica: "Es el paso 3: una venta de juguetes nuevos a precios muy bajos, donde los padres compran los regalos de sus hijos." },
                  { texto: "Regalar los juguetes en secreto, para que ningún padre se dé cuenta.", explica: "Sigue siendo alivio donde no hay crisis; en el camino de desarrollo, los padres compran los regalos de sus hijos." },
                  { texto: "Dejar de hacer algo en Navidad, para no avergonzar a nadie.", explica: "No se trata de dejar de servir, sino de buscar un camino de desarrollo con los padres." },
                ],
                apoyo: "Paso 3, buscar un camino de desarrollo: una venta de juguetes nuevos a precios muy bajos, donde los padres compran los regalos de sus hijos",
                explica: "En la venta, los padres compran los regalos de sus hijos, y se les invita a trabajar en ella y a decidir juntos en qué se usa lo que se recaude.",
              },
              {
                tipo: "explica",
                apoyo: "de la rehabilitación y el desarrollo, que se hacen con la persona y no por ella",
                clave: {
                  id: "pr-obra-social-1-6-a6-1",
                  tipo: "corta",
                  pregunta: "¿Por qué la venta de juguetes ayuda mejor a estas familias que regalarlo todo?",
                  ideas: [
                    { id: "crisis", peso: 40, negativa: true, texto: "Porque la Navidad no es una crisis: dar alivio donde no hace falta crea dependencia.", formas: ["no es una crisis", "no es crisis", "no hay crisis", "no hay una crisis", "sin crisis", "depend*"] },
                    { id: "padres", peso: 60, texto: "En la venta, los padres participan y compran los regalos de sus hijos: se hace con ellos y no por ellos, con dignidad.", formas: ["(padres|papas) (compran|compren|comprar|participan|participen|participar|trabajan|trabajen|trabajar|deciden|decidan|decidir)", "(compran|compren|comprar) (los|sus) (regalos|juguetes)", "con ellos", "participa*", "dignidad", "verguenza", "decid* juntos"] },
                  ],
                  errores: [
                    { id: "crisis-si", texto: "La Navidad no es una crisis: regalarlo todo no es lo mejor.", formas: ["la navidad es una crisis", "navidad si es una crisis"], anula: "crisis" },
                  ],
                  modelo: "Porque la Navidad no es una crisis, y regalarlo todo crea dependencia. En la venta, los padres participan y compran los regalos de sus hijos: se hace con ellos y no por ellos, y se respeta su dignidad.",
                },
              },
            ],
          },
          {
            apoyo: "En una crisis se da alivio con generosidad; en lo demás se camina con las personas, respetando su dignidad y lo que ellas pueden hacer",
            titulo: "La familia que perdió su casa",
            relato: [
              "Una familia de tu barrio perdió su casa en un incendio anoche. Todos están bien, pero no tienen dónde dormir ni qué comer.",
              "Tu iglesia quiere ayudarlos, y el pastor te pide coordinar la ayuda con el equipo de misericordia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué ayuda necesitan hoy mismo?",
                opciones: [
                  { texto: "Alivio: comida y techo enseguida, porque es una crisis.", bien: true, explica: "En una crisis se da alivio enseguida: comida y techo después de un incendio." },
                  { texto: "Ninguna todavía: primero tienen que mostrar un plan de trabajo.", explica: "En una crisis se da alivio enseguida, con generosidad." },
                  { texto: "Un curso de finanzas, para que aprendan a ahorrar desde ya.", explica: "Eso no responde a la crisis de hoy: en una crisis se da alivio enseguida." },
                ],
                apoyo: "Alivio: ayuda urgente y por poco tiempo en una crisis, como comida y techo después de un incendio",
                explica: "El alivio es ayuda urgente y por poco tiempo en una crisis, como comida y techo después de un incendio.",
              },
              {
                tipo: "situacion",
                pregunta: "Pasan unas semanas; ya tienen dónde vivir, pero el papá perdió su trabajo por el incendio. ¿Qué hacen ahora?",
                opciones: [
                  { texto: "Ayudarlo a encontrar un nuevo trabajo, con su participación activa.", bien: true, explica: "Es la rehabilitación: ayudar a que la persona vuelva a estar como antes de la crisis, con su participación activa." },
                  { texto: "Seguir dándoles todo por muchos meses, sin preguntarles qué pueden hacer.", explica: "Dar alivio donde hace falta rehabilitación crea dependencia y quita la dignidad." },
                  { texto: "Dejar de ayudarlos de golpe, porque la crisis ya pasó.", explica: "Después del alivio viene la rehabilitación: ayudar a que la persona vuelva a estar como antes de la crisis." },
                ],
                apoyo: "Rehabilitación: ayudar a que la persona vuelva a estar como antes de la crisis, con su participación activa, como encontrar un nuevo trabajo",
                explica: "Corbett y Fikkert advierten que dar alivio donde hace falta rehabilitación crea dependencia y quita la dignidad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo deciden con la familia la ayuda de las próximas semanas?",
                opciones: [
                  { texto: "Preguntando qué necesitan, qué saben hacer y qué tienen.", bien: true, explica: "Se pregunta qué necesita, qué sabe hacer y qué tiene, antes de decidir por ella: se hace con la persona, no por ella." },
                  { texto: "Decidiendo el equipo por ellos, porque ahora están muy cansados.", explica: "Que la persona participe y decida, para no crear dependencia: se hace con ella, no por ella." },
                  { texto: "Pidiéndoles que vengan al culto para seguir recibiendo la ayuda.", explica: "La ayuda nunca se condiciona a que la persona crea o venga al culto: se da por amor." },
                ],
                apoyo: "Preguntar qué necesita, qué sabe hacer y qué tiene, antes de decidir por ella",
                explica: "Hacer con ella, no por ella: que la persona participe y decida, para no crear dependencia.",
              },
              {
                tipo: "explica",
                apoyo: "Para ayudar sin hacer daño se distingue el alivio, para una crisis, de la rehabilitación y el desarrollo",
                clave: {
                  id: "pr-obra-social-1-6-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué diferencia hay entre la ayuda de la primera noche y la de las semanas siguientes para esta familia?",
                  ideas: [
                    { id: "alivio", peso: 50, texto: "La primera noche era una crisis: se da alivio enseguida, como comida y techo.", formas: ["alivio", "crisis", "urgent*", "comida y techo", "techo", "enseguida"] },
                    { id: "rehab", peso: 50, texto: "Después viene la rehabilitación: que vuelvan a estar como antes, con su participación activa, como un nuevo trabajo.", formas: ["rehabilit*", "como antes", "nuevo trabajo", "(encontrar|buscar|conseguir|encuentre|consiga) trabajo", "participa*", "con ellos"] },
                  ],
                  modelo: "La primera noche era una crisis, y se dio alivio enseguida: comida y techo. En las semanas siguientes viene la rehabilitación: ayudarlos a estar como antes, con su participación activa, como encontrar un nuevo trabajo.",
                },
              },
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
            apoyo: "La misión integral une el evangelio y la compasión, y la evangelización sigue siendo primordial (Pacto de Lausana, 1974)",
            clave: {
              id: "pr-obra-social-1-6-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es la misión integral, y qué lugar tiene en ella la evangelización según el Pacto de Lausana?",
              ideas: [
                { id: "une", peso: 50, texto: "Es la unión de la palabra y la obra: une el evangelio y la compasión.", formas: ["palabra y la obra", "palabra y obra", "palabras y obras", "evangelio y la compasion", "evangelio y compasion", "(une|unir|union|junta*) (la|el|las|los) (palabra|palabras|evangelio|obra|obras)"] },
                { id: "primordial", peso: 50, texto: "Según el Pacto de Lausana, la evangelización es primordial.", formas: ["primordial", "evangelizacion (es|va) primer*", "primero es evangelizacion", "evangelizacion es principal", "evangelizacion (tiene|ocupa) primer lugar"] },
              ],
              errores: [
                { id: "reemplaza", texto: "El evangelio anuncia que Cristo murió y resucitó, y nada lo reemplaza.", formas: ["(compasion|ayuda|obra|obras) reemplaza* (al|el) evangelio", "basta con ayudar"], anula: "une" },
              ],
              modelo: "La misión integral es la unión de la palabra y la obra: une el evangelio y la compasión. Y según el Pacto de Lausana, en la misión de servicio de la iglesia la evangelización es primordial.",
            },
          },
          {
            apoyo: "La ayuda nunca se condiciona a que la persona crea o venga al culto: se da por amor, y el evangelio se ofrece con respeto",
            clave: {
              id: "pr-obra-social-1-6-a7-2",
              tipo: "corta",
              pregunta: "En la misión integral, ¿cómo van juntas la ayuda y el evangelio cuando sirves a una familia necesitada?",
              ideas: [
                { id: "amor", peso: 50, negativa: true, texto: "La ayuda se da por amor y nunca se condiciona a que la persona crea o venga al culto.", formas: ["por amor", "sin condicion*", "nunca se condiciona", "no se condiciona", "(no|sin|nunca) (poner|pedir|exigir) condicion*", "aunque no (crea|venga|crean|vengan)", "sin (pedir|exigir) que (crea|venga|crean|vengan)"] },
                { id: "respeto", peso: 50, texto: "Y el evangelio se ofrece con respeto: se anuncia con palabras lo que se muestra con obras.", formas: ["con respeto", "respet*", "con palabras", "(ofrece|ofrecer|ofrecemos|ofrezco|comparto|compartir|compartimos|anuncio|anunciar|anunciamos|predicar|predicamos|predico) (el|la) (evangelio|palabra)", "palabra y la obra", "palabras y obras"] },
              ],
              errores: [
                { id: "condicion", texto: "La ayuda nunca se condiciona a que la persona crea o venga al culto.", formas: ["solo si (viene|vienen|cree|creen|acepta*|va|van)", "a cambio de (venir|ir|creer)", "con la condicion de"], anula: "amor" },
              ],
              modelo: "La ayuda se da por amor y nunca se condiciona a que la familia crea o venga al culto. Y el evangelio se ofrece con respeto: anunciamos con palabras al Cristo que mostramos con obras.",
            },
          },
        ],
      },
    ],
  },
};
