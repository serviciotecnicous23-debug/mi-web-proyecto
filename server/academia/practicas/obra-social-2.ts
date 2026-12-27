/**
 * Las prácticas de la materia `obra-social-2` (especialidad Obra social y misericordia): diaconía y servicio. Hechas solo
 * con lo que dice cada lección (server/academia/contenido/obra-social-2.ts), con la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien sirve en la diaconía o en el equipo de misericordia de la iglesia (la despensa, las
 * visitas, la ayuda a viudas, ancianos y enfermos), siempre con dignidad y respeto hacia quien recibe la ayuda. Quién
 * ejerce cada cargo, y el ministerio de la mujer, quedan por confirmar en la declaración de fe del ministerio: ninguna
 * actividad lo pregunta. De Hechos 6 se practica solo lo que la lección afirma (la iglesia escogió a siete de buen
 * testimonio, llenos del Espíritu Santo y de sabiduría, para servir a las mesas, y los apóstoles les encargaron la
 * tarea), sin preguntar quién podía ser escogido; de Febe, solo que Pablo pidió que la ayudaran porque ella había
 * ayudado a muchos (la iglesia reconoce a los que sirven), nunca su título; y de 1 Timoteo 3:8-10, el carácter que la
 * lección pide a todos los que sirven (honestos, sin doblez, no codiciosos y probados primero), sin preguntar «no dados a
 * mucho vino». En los casos, el alumno ayuda al pastor o sirve en el equipo: nunca ocupa un cargo. Lo legal (la Publicación
 * 526 del IRS, el 2-1-1 de Texas y el reporte del abuso de un menor: toda persona de inmediato, y los profesionales a más
 * tardar en 24 horas) se pregunta tal como lo dice la lección, que es una guía general y no un consejo legal.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_OBRA_SOCIAL_2: PracticasMateria = {
  materia: "obra-social-2",
  mision: {
    titulo: "Manos que sirven como Cristo",
    intro:
      "Tu iglesia te pidió ordenar su ministerio de misericordia. Hay hermanos que quieren servir y no saben dónde, una sola hermana que lo hace todo, pedidos de dinero sin reglas, enfermos y ancianos que necesitan manos, familias que llegan sin saber a dónde ir y servidores que se están cansando. Vas a ayudar a cada uno a encontrar su lugar, formar un equipo probado y ordenado, escribir las reglas del fondo de ayuda, organizar el cuidado práctico, escuchar y orientar con prudencia, y cuidar el corazón de los que sirven. Repasa las seis lecciones para tener listo cada paso.",
    cierre:
      "Ya sabes servir como Jesús, que no vino para ser servido, sino para servir: ayudar a cada hermano a encontrar su lugar, formar un equipo de buen testimonio y con funciones claras, manejar el fondo con reglas y con honradez, cuidar las casas con respeto, escuchar antes de ayudar y orientar con prudencia, y servir con humildad, con límites y con alegría. Nadie es demasiado poco para servir.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La diaconía: servir como Cristo
    "obra-social-2-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué quiere decir la palabra diaconía?", reverso: "Servicio: es una palabra que viene del griego.", apoyo: "La palabra diaconía viene del griego y quiere decir servicio" },
              { frente: "Según Marcos 10:45, ¿a qué vino Jesús?", reverso: "A servir, y a dar su vida en rescate por muchos.", apoyo: "Jesús no vino para ser servido, sino para servir" },
              { frente: "¿Con qué gesto nos dio ejemplo Jesús?", reverso: "Lavó los pies de sus discípulos.", apoyo: "nos dio ejemplo al lavar los pies de sus discípulos" },
              { frente: "En el Nuevo Testamento, ¿es servir una tarea menor?", reverso: "No: es la manera de vivir de Jesús.", apoyo: "servir no es una tarea menor: es la manera de vivir de Jesús" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué dijo Jesús después de lavar los pies de sus discípulos?", reverso: "Que les había dado ejemplo, para que hicieran como él había hecho.", apoyo: "Después de lavar los pies de sus discípulos, Jesús les dijo" },
              { frente: "¿Qué hizo el Señor de todo, según la lección?", reverso: "Se hizo siervo.", apoyo: "El Señor de todo se hizo siervo" },
              { frente: "¿Quiénes están llamados a servir?", reverso: "Toda la iglesia.", apoyo: "Toda la iglesia está llamada a servir" },
              { frente: "¿Qué es servir, en pocas palabras?", reverso: "Seguir a Jesús, que vino a servir.", apoyo: "Servir es seguir a Jesús, que vino a servir" },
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
            consigna: "Después de lavar los pies de sus discípulos, Jesús les habló. ¿Qué les dijo que les había dado? Toca la palabra que lo dice.",
            texto: "Porque [[ejemplo]] os he dado, para que como yo os he hecho, vosotros también hagáis",
            apoyo: "nos dio ejemplo al lavar los pies de sus discípulos",
            ref: "Juan 13:14-15",
            explica: "Jesús les dijo: «Porque ejemplo os he dado, para que como yo os he hecho, vosotros también hagáis». El que sirve sigue el ejemplo de Jesús.",
          },
          {
            consigna: "Jesús dijo para qué no vino y para qué sí. ¿Para qué no vino el Hijo del Hombre? Toca las palabras que lo dicen.",
            texto: "el Hijo del Hombre no vino [[para ser servido]], sino para servir, y para dar su vida en rescate por muchos",
            apoyo: "Jesús no vino para ser servido, sino para servir",
            ref: "Marcos 10:45",
            explica: "Jesús no vino para ser servido, sino para servir, y para dar su vida en rescate por muchos: el Señor de todo se hizo siervo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Sirve para ser visto o sirve como Cristo? Lleva cada frase a su grupo.",
            grupos: ["Sirve para ser visto", "Sirve como Cristo"],
            frases: [
              { texto: "Busca el aplauso y el puesto", grupo: 0 },
              { texto: "Sirve solo cuando le conviene", grupo: 0 },
              { texto: "Sirve con sus fuerzas y se agota", grupo: 0 },
              { texto: "Lava los pies aunque nadie lo note", grupo: 1 },
              { texto: "Sirve también cuando cuesta", grupo: 1 },
              { texto: "Sirve con el poder que Dios da", grupo: 1 },
              { texto: "Le da a Dios la gloria", grupo: 1 },
            ],
            apoyo: "Para ser visto: busca el aplauso y el puesto. Como Cristo: lava los pies aunque nadie lo note",
            ref: "Juan 13:14-15",
            explica: "El que sirve para ser visto busca el aplauso y el puesto, sirve cuando le conviene y con sus fuerzas, y se agota. El que sirve como Cristo lava los pies aunque nadie lo note, sirve también cuando cuesta y con el poder que Dios da, y le da a él la gloria.",
          },
          {
            consigna: "¿Qué muestra cada ejemplo: servir para ser visto o servir como Cristo? Lleva cada frase a su grupo.",
            grupos: ["Para ser visto", "Como Cristo"],
            frases: [
              { texto: "Ayuda en la cocina solo si el pastor lo está mirando", grupo: 0, explica: "Para ser visto: busca el aplauso y el puesto." },
              { texto: "Deja de visitar al enfermo cuando ya no le conviene", grupo: 0, explica: "Para ser visto: sirve cuando le conviene." },
              { texto: "Pide que anuncien su nombre cada vez que ayuda", grupo: 0, explica: "Para ser visto: busca el aplauso." },
              { texto: "Lleva comida a una viuda, aunque nadie se entere", grupo: 1 },
              { texto: "Sigue visitando al enfermo, aunque le cueste", grupo: 1 },
              { texto: "Ora antes de servir, para hacerlo con el poder de Dios", grupo: 1 },
              { texto: "Arregla la casa de un anciano y le da la gloria a Dios", grupo: 1 },
            ],
            apoyo: "Para ser visto: sirve cuando le conviene. Como Cristo: sirve también cuando cuesta",
            ref: "Marcos 10:45",
            explica: "Servir para que lo vean, o solo cuando conviene, es servir para ser visto. Servir aunque nadie se entere, también cuando cuesta y con el poder que Dios da, dándole a él la gloria, es servir como Cristo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada palabra o idea con lo que enseña la lección.",
            pares: [
              ["Diakonía", "El servicio"],
              ["Diákonos", "El que sirve"],
              ["El don de hacer misericordia", "Se ejerce con alegría"],
              ["Toda la iglesia", "Está llamada a servir"],
            ],
            apoyo: "En griego, diakonía (Strong G1248) es el servicio, y diákonos (Strong G1249), el que sirve",
            ref: "Romanos 12:7-8",
            explica: "En griego, diakonía es el servicio y diákonos, el que sirve. Toda la iglesia está llamada a servir, y algunos reciben dones especiales, como el de hacer misericordia, que se ejerce con alegría.",
          },
          {
            consigna: "Une cada pasaje con lo que enseña sobre el servicio.",
            pares: [
              ["1 Pedro 4:10", "Cada uno ministra a los otros con el don que recibió"],
              ["Romanos 12:7-8", "El don del servicio y el de hacer misericordia"],
              ["Hechos 6:2 y 4", "La misma familia de palabras para servir a las mesas y para la palabra"],
              ["Marcos 10:45", "Jesús vino a servir, y no a ser servido"],
            ],
            apoyo: "Todos los creyentes sirven: cada uno ministra a los otros con el don que recibió (1 Pedro 4:10)",
            ref: "1 Pedro 4:10",
            explica: "Cada uno ministra a los otros con el don que recibió (1 Pedro 4:10); algunos tienen el don del servicio y el de hacer misericordia (Romanos 12:7-8); la misma familia de palabras se usa para servir a las mesas y para el ministerio de la palabra (Hechos 6:2 y 4); y Jesús vino a servir (Marcos 10:45).",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la diaconía y los dones de servicio: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La palabra diaconía viene del griego y quiere decir servicio.", verdad: true, explica: "Así lo explica la lección: en griego, diakonía es el servicio, y diákonos, el que sirve.", apoyo: "La palabra diaconía viene del griego y quiere decir servicio" },
              { texto: "Solo los que tienen un don especial están llamados a servir.", verdad: false, explica: "Toda la iglesia está llamada a servir, y algunos reciben dones especiales de servicio y de misericordia.", apoyo: "Toda la iglesia está llamada a servir, y algunos reciben dones especiales de servicio y de misericordia" },
              { texto: "El don de hacer misericordia se ejerce con alegría.", verdad: true, explica: "Algunos tienen el don del servicio y el de hacer misericordia, que se ejerce con alegría (Romanos 12:7-8).", apoyo: "Algunos tienen el don del servicio y el de hacer misericordia, que se ejerce con alegría", ref: "Romanos 12:7-8" },
            ],
          },
          {
            consigna: "Sobre el servicio en el Nuevo Testamento: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La diaconía de la iglesia cuida solo el alma de las personas.", verdad: false, explica: "La diaconía de la iglesia cuida al cuerpo y al alma: comida, visitas, compañía y ayuda práctica.", apoyo: "La diaconía de la iglesia cuida al cuerpo y al alma: comida, visitas, compañía y ayuda práctica" },
              { texto: "La misma familia de palabras se usa para servir a las mesas y para el ministerio de la palabra.", verdad: true, explica: "Así lo muestra Hechos 6:2 y 4: diakonía es el servicio, y esa familia de palabras se usa para las mesas y para el ministerio de la palabra.", apoyo: "la misma familia de palabras se usa para servir a las mesas y para el ministerio de la palabra" },
              { texto: "En el Nuevo Testamento, servir es una tarea menor.", verdad: false, explica: "Servir no es una tarea menor: es la manera de vivir de Jesús, que lavó los pies de sus discípulos.", apoyo: "servir no es una tarea menor: es la manera de vivir de Jesús" },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Ayuda a cada hermano a encontrar su lugar en la diaconía",
            ref: "1 Pedro 4:11",
            situacion: "Coordinas la misericordia en tu iglesia. Un hermano te dice que quiere servir, pero que no tiene talentos para estar al frente.",
            escenas: [
              {
                id: "e1",
                narra: "El hermano te dice: No sé predicar ni cantar; creo que no sirvo para nada.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Lo escuchas y le recuerdas que Jesús vino a servir.", valor: 2, explica: "Así se empieza: escucharlo y recordarle que Jesús vino a servir y no a ser servido. Nadie es demasiado poco para servir.", siguiente: "e2" },
                  { texto: "Le dices que, si no sabe estar al frente, mejor no se ocupe.", valor: 0, explica: "Nadie es demasiado poco para servir, y el que sirve en lo práctico también le sirve al Señor.", siguiente: "e1b" },
                  { texto: "Lo anotas en la primera tarea libre, sin preguntarle nada.", valor: 1, explica: "Darle una tarea está bien, pero antes conviene escucharlo y preguntarle qué le gusta hacer y qué sabe.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Dos semanas después, el hermano ya no se ofrece para nada y se sienta lejos.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Lo buscas, lo escuchas y le recuerdas que nadie es poco para servir.", valor: 2, explica: "Nadie es demasiado poco para servir: ayuda a cada hermano a encontrar su lugar en la diaconía.", siguiente: "e2" },
                  { texto: "Lo dejas tranquilo, porque el que no sabe estar al frente no hace falta.", valor: 0, explica: "El que sirve en lo práctico también le sirve al Señor.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Te cuenta que sabe manejar y arreglar cosas. En la iglesia hay ancianos sin quien los lleve al médico.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Probar un mes llevando ancianos al médico, con un hermano con experiencia.", valor: 2, explica: "Se le muestran las necesidades de la iglesia y se le invita a probar una tarea concreta por un mes, junto a un hermano con experiencia." },
                  { texto: "Que primero aprenda a predicar, porque eso es lo que de verdad cuenta en la iglesia.", valor: 0, explica: "Llevar a los ancianos al médico también es servir: el que sirve en lo práctico también le sirve al Señor." },
                  { texto: "Que lleve él solo a todos los ancianos, desde mañana y sin fecha de fin.", valor: 1, explica: "Es una tarea concreta, pero conviene probarla por un mes y junto a un hermano con experiencia." },
                ],
              },
              {
                id: "e3",
                narra: "Antes de empezar, el hermano te confiesa que tiene miedo de no tener fuerzas para cumplir.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Oras con él para que sirva con el poder que Dios da.", valor: 2, explica: "Se ora con él para que sirva con el poder que Dios da (1 Pedro 4:11): el servicio no se hace con nuestras fuerzas." },
                  { texto: "Le dices que se esfuerce más, porque todo depende de sus ganas.", valor: 0, explica: "El servicio no se hace con nuestras fuerzas ni para nuestra gloria." },
                  { texto: "Le prometes llamarlo al final del mes, pero no oras con él.", valor: 1, explica: "Conversar al final del mes está bien, pero también se ora con él para que sirva con el poder que Dios da." },
                ],
              },
            ],
          },
          {
            apoyo: "Sirvo como Jesús, también cuando nadie me ve",
            ref: "1 Pedro 4:11",
            situacion: "En el culto anunciaron que este mes hacen falta manos para servir: preparar comidas, visitar y llevar ancianos al médico. Quieres ayudar.",
            escenas: [
              {
                id: "e1",
                narra: "Piensas qué vas a hacer.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Tomar una tarea concreta este mes, como preparar comidas.", valor: 2, explica: "Así se sirve en algo concreto: una tarea sencilla, como preparar comidas, llevar a los ancianos al médico o visitar.", siguiente: "e2" },
                  { texto: "Esperar a que te pongan al frente de un ministerio importante.", valor: 0, explica: "El que sirve para ser visto busca el aplauso y el puesto; el que sirve como Cristo lava los pies aunque nadie lo note.", siguiente: "e1b" },
                  { texto: "Ayudar un poco en todo, sin comprometerte con nada en concreto.", valor: 1, explica: "Querer ayudar es bueno, pero conviene tomar una tarea concreta, como preparar comidas o visitar.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Pasan las semanas y nadie te ofrece un puesto.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Tomas una tarea sencilla, aunque nadie lo note.", valor: 2, explica: "Como Cristo: lava los pies aunque nadie lo note.", siguiente: "e2" },
                  { texto: "Dejas de ofrecerte, porque nadie reconoce lo que vales.", valor: 0, explica: "Servir para ser visto busca el aplauso y el puesto; Jesús no vino para ser servido, sino para servir.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Llevas comida cada semana a una familia. Un día estás cansado y nadie te da las gracias.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Sigues sirviendo, también cuando cuesta y nadie lo ve.", valor: 2, explica: "Como Cristo: sirve también cuando cuesta. Sirvo como Jesús, también cuando nadie me ve." },
                  { texto: "Lo dejas, porque si nadie lo agradece ya no vale la pena.", valor: 0, explica: "El que sirve para ser visto sirve cuando le conviene; el que sirve como Cristo, también cuando cuesta." },
                  { texto: "Sigues, pero solo con tus fuerzas y sin pedirle ayuda a Dios.", valor: 1, explica: "Seguir está bien, pero el que sirve con sus fuerzas se agota: se sirve con el poder que Dios da." },
                ],
              },
              {
                id: "e3",
                narra: "Al terminar el mes, un hermano te felicita por todo lo que hiciste.",
                pregunta: "¿Qué piensas de tu servicio?",
                opciones: [
                  { texto: "Que serviste con el poder que Dios da, y la gloria es de él.", valor: 2, explica: "Se ministra conforme al poder que Dios da, para que en todo sea Dios glorificado (1 Pedro 4:11)." },
                  { texto: "Que por fin te notaron, y que eso era lo que estabas buscando.", valor: 0, explica: "El servicio no se hace con nuestras fuerzas ni para nuestra gloria." },
                  { texto: "Que lo hiciste bien, y que ya mereces un puesto más importante.", valor: 0, explica: "Servir para ser visto busca el aplauso y el puesto." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Nadie es demasiado poco para servir",
            ref: "1 Pedro 4:11",
            clave: {
              id: "pr-obra-social-2-1-a7-1",
              tipo: "corta",
              pregunta: "Un hermano quiere servir, pero dice que no tiene talentos para estar al frente. ¿Qué le respondes y qué le propones?",
              ideas: [
                { id: "nadie", peso: 35, texto: "Que nadie es demasiado poco para servir: Jesús vino a servir, y el que sirve en lo práctico también le sirve al Señor.", formas: ["nadie es (demasiado|muy|tan) poco", "nadie es poco", "demasiado poco para servir", "vino a servir", "vino para servir", "no vino para ser servido", "en lo practico", "tambien sirve senor", "le sirve al senor", "todos (podemos|pueden|tenemos) servir", "no hace falta estar al frente"] },
                { id: "tarea", peso: 35, texto: "Que pruebe por un mes una tarea concreta, como manejar, cocinar, arreglar cosas o visitar, junto a un hermano con experiencia.", formas: ["tarea concreta", "por un mes", "durante un mes", "hermano con experiencia", "con experiencia", "(manejar|cocinar|arreglar|visitar|reparar|llevar|preparar)", "(maneje|cocine|arregle|visite|repare|lleve|prepare)"] },
                { id: "poder", peso: 30, texto: "Que ore con él para que sirva con el poder que Dios da, no con sus fuerzas.", formas: ["poder que dios da", "poder de dios", "con el poder", "orar* con el", "ore* con el", "oramos con el", "orando con el", "fuerza de dios", "fuerzas de dios", "fuerza que dios da"] },
              ],
              modelo: "Le respondo que nadie es demasiado poco para servir, porque Jesús vino a servir. Le propongo probar por un mes una tarea concreta, como llevar ancianos al médico, junto a un hermano con experiencia, y oro con él para que sirva con el poder que Dios da.",
            },
          },
          {
            apoyo: "Sirvo como Jesús, también cuando nadie me ve",
            ref: "1 Pedro 4:11",
            clave: {
              id: "pr-obra-social-2-1-a7-2",
              tipo: "corta",
              pregunta: "¿Qué tarea sencilla de servicio puedes tomar este mes en tu iglesia, y cómo la harás para servir como Jesús?",
              ideas: [
                { id: "tarea", peso: 40, texto: "Una tarea concreta, como preparar comidas, llevar a los ancianos al médico, reparar una casa o visitar.", formas: ["(prepar*|cocin*|llev*) comida*", "llev* ancianos", "llev* medico", "repar*", "arregl*", "visit*", "manej*", "transport*", "limpi*", "cuid* (ninos|ancianos|enfermos)", "despensa"] },
                { id: "poder", peso: 30, texto: "Con el poder que Dios da, y no con mis fuerzas.", formas: ["poder que dios da", "poder de dios", "con el poder", "fuerza de dios", "fuerzas de dios", "fuerza que dios da", "orar* antes", "orando antes", "depend* de dios"] },
                { id: "nadie", peso: 30, texto: "Como Jesús: también cuando nadie me ve o cuando cuesta, dándole a Dios la gloria.", formas: ["cuando nadie", "aunque nadie", "nadie (me|lo|la|nos) (ve|vea|note|nota|mira|mire)", "cuando cuesta", "aunque cueste", "gloria a dios", "gloria de dios", "gloria para dios", "dios sea glorificado", "(darle|doy|dandole|dar) gloria", "sin buscar aplauso"] },
              ],
              errores: [
                { id: "fuerzas", texto: "El servicio no se hace con nuestras fuerzas: se hace con el poder que Dios da.", formas: ["con mis fuerzas", "con nuestras fuerzas", "con mi fuerza", "con mi propia fuerza"], anula: "poder" },
              ],
              modelo: "Este mes voy a preparar comidas para las familias que tienen un enfermo. Lo haré con el poder que Dios da, no con mis fuerzas, y seguiré sirviendo como Jesús, también cuando nadie me vea.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Los que sirven: carácter y orden
    "obra-social-2-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué la Biblia pide buen carácter a los que sirven en la misericordia?", reverso: "Porque ese servicio toca dinero, casas y vidas en crisis.", apoyo: "El servicio de misericordia toca dinero, casas y vidas en crisis" },
              { frente: "En Hechos 6, ¿qué no era justo dejar, según los apóstoles?", reverso: "La palabra de Dios, para servir a las mesas.", apoyo: "Los apóstoles dijeron que no era justo dejar la palabra de Dios «para servir a las mesas»" },
              { frente: "En Hechos 6, ¿quién escogió a los siete, y quién les encargó la tarea?", reverso: "La iglesia los escogió, y los apóstoles les encargaron la tarea.", apoyo: "Hubo orden: la iglesia escogió y los apóstoles les encargaron la tarea" },
              { frente: "¿Cómo empieza a servir el que es probado primero?", reverso: "Con tareas pequeñas, antes de recibir más.", apoyo: "Probado primero: empieza con tareas pequeñas antes de recibir más" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo debían ser los siete que la iglesia buscó en Hechos 6?", reverso: "De buen testimonio, llenos del Espíritu Santo y de sabiduría.", apoyo: "La primera iglesia escogió a siete de buen testimonio, llenos del Espíritu y de sabiduría" },
              { frente: "¿Qué hace el que es honesto y sin doblez?", reverso: "Dice lo mismo a todos y no promete lo que no hará.", apoyo: "Honesto y sin doblez: dice lo mismo a todos y no promete lo que no hará" },
              { frente: "¿Para qué nunca es el dinero de la misericordia?", reverso: "Para provecho propio.", apoyo: "No codicioso: el dinero de la misericordia nunca es para provecho propio" },
              { frente: "¿Qué pidió Pablo para Febe?", reverso: "Que la ayudaran, porque ella había ayudado a muchos.", apoyo: "pide que la ayuden, «porque ella ha ayudado a muchos»" },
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
            consigna: "Completa qué hizo la iglesia de Hechos 6 y cómo eran aquellos siete.",
            texto: "Para servir a las [[mesas]], la iglesia de Hechos 6 [[escogió]] a siete de buen testimonio, llenos del Espíritu Santo y de [[sabiduría]].",
            distractores: ["fiestas", "despidió", "riqueza"],
            errores: {
              fiestas: "Los siete fueron escogidos para servir a las mesas.",
              "despidió": "La iglesia escogió a los siete, y los apóstoles les encargaron la tarea.",
              riqueza: "Se buscaron siete llenos del Espíritu Santo y de sabiduría.",
            },
            apoyo: "La primera iglesia escogió a siete de buen testimonio, llenos del Espíritu y de sabiduría, para servir a las mesas",
            ref: "Hechos 6:2-3",
            explica: "La iglesia escogió a siete de buen testimonio, llenos del Espíritu Santo y de sabiduría, para servir a las mesas, y los apóstoles les encargaron la tarea.",
          },
          {
            consigna: "Completa cómo fue la elección de los siete.",
            texto: "Hubo [[orden]]: la [[iglesia]] escogió a los siete, y los [[apóstoles]] les encargaron la tarea.",
            distractores: ["prisa", "familia", "fariseos"],
            errores: {
              prisa: "Hubo orden: cada uno hizo su parte.",
              familia: "La iglesia escogió a los siete.",
              fariseos: "Los apóstoles les encargaron la tarea a los siete.",
            },
            apoyo: "Hubo orden: la iglesia escogió y los apóstoles les encargaron la tarea",
            ref: "Hechos 6:2-3",
            explica: "En Hechos 6 hubo orden: la iglesia escogió a los siete y los apóstoles les encargaron la tarea, para no dejar la palabra de Dios por servir a las mesas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el carácter que pide 1 Timoteo 3:8-10 a los que sirven: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los que sirven deben ser honestos y sin doblez.", verdad: true, explica: "Pablo pide que sean honestos y sin doblez: que digan lo mismo a todos y no prometan lo que no harán.", apoyo: "Honesto y sin doblez: dice lo mismo a todos y no promete lo que no hará", ref: "1 Timoteo 3:8" },
              { texto: "El que sirve puede prometer lo que no hará, si es para animar a alguien.", verdad: false, explica: "El que es honesto y sin doblez dice lo mismo a todos y no promete lo que no hará.", apoyo: "Honesto y sin doblez: dice lo mismo a todos y no promete lo que no hará" },
              { texto: "Pablo pide que los que sirven sean sometidos a prueba primero.", verdad: true, explica: "El que es probado primero empieza con tareas pequeñas antes de recibir más (1 Timoteo 3:10).", apoyo: "Probado primero: empieza con tareas pequeñas antes de recibir más", ref: "1 Timoteo 3:10" },
            ],
          },
          {
            consigna: "Sobre el carácter de los que sirven en la misericordia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El dinero de la misericordia se puede usar para provecho propio si nadie se entera.", verdad: false, explica: "El que sirve no es codicioso: el dinero de la misericordia nunca es para provecho propio.", apoyo: "No codicioso: el dinero de la misericordia nunca es para provecho propio" },
              { texto: "El que sirve debe tener buen testimonio dentro y fuera de la iglesia.", verdad: true, explica: "Así lo pide la lección, con Hechos 6:3: buen testimonio dentro y fuera de la iglesia.", apoyo: "Buen testimonio dentro y fuera de la iglesia", ref: "Hechos 6:3" },
              { texto: "El que llega nuevo recibe las tareas grandes desde el primer día.", verdad: false, explica: "Primero se conoce y se prueba al que sirve: empieza con tareas pequeñas antes de recibir más.", apoyo: "Improvisado: entra a servir el que llegó ayer. Ordenado: primero se conoce y se prueba al que sirve" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un equipo improvisado o un equipo ordenado? Lleva cada frase a su grupo.",
            grupos: ["Equipo improvisado", "Equipo ordenado"],
            frases: [
              { texto: "Ayuda el que tiene tiempo, sin saber qué hace el otro", grupo: 0 },
              { texto: "Cualquiera maneja el dinero", grupo: 0 },
              { texto: "Entra a servir el que llegó ayer", grupo: 0 },
              { texto: "Cada uno sabe su tarea y a quién informa", grupo: 1 },
              { texto: "Dos personas de confianza deciden y registran cada ayuda", grupo: 1 },
              { texto: "Primero se conoce y se prueba al que sirve", grupo: 1 },
              { texto: "Las reglas se escriben antes de la primera crisis", grupo: 1 },
            ],
            apoyo: "Improvisado: cualquiera maneja el dinero. Ordenado: dos personas de confianza deciden y registran cada ayuda",
            ref: "1 Timoteo 3:10",
            explica: "En el equipo improvisado ayuda el que tiene tiempo, cualquiera maneja el dinero y entra a servir el que llegó ayer. En el ordenado cada uno sabe su tarea y a quién informa, dos personas de confianza deciden y registran cada ayuda, se prueba primero al que sirve y las reglas se escriben antes de la primera crisis.",
          },
          {
            consigna: "¿Qué muestra cada ejemplo: un equipo improvisado o uno ordenado? Lleva cada frase a su grupo.",
            grupos: ["Improvisado", "Ordenado"],
            frases: [
              { texto: "El hermano que llegó el domingo ya maneja la caja de la ayuda", grupo: 0, explica: "En el equipo improvisado entra a servir el que llegó ayer, y cualquiera maneja el dinero." },
              { texto: "Tres hermanos llevan comida a la misma familia sin saberlo", grupo: 0, explica: "En el improvisado cada uno ayuda sin saber qué hace el otro." },
              { texto: "El que tenga un rato libre atiende los pedidos de la semana", grupo: 0, explica: "En el improvisado ayuda el que tiene tiempo." },
              { texto: "Cada ayuda se paga y se registra con dos firmas", grupo: 1 },
              { texto: "Al nuevo se le prueba en algo pequeño antes de darle más", grupo: 1 },
              { texto: "Cada uno sabe si recibe pedidos, si visita o si coordina", grupo: 1 },
              { texto: "Las visitas a las familias se hacen siempre en pareja", grupo: 1 },
            ],
            apoyo: "Improvisado: ayuda el que tiene tiempo, sin saber qué hace el otro. Ordenado: cada uno sabe su tarea y a quién informa",
            explica: "En el equipo ordenado cada uno sabe su tarea, se prueba primero al que sirve, las visitas son en pareja y cada ayuda lleva dos firmas y su registro. En el improvisado ayuda el que tiene tiempo, sin saber qué hace el otro.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada función del equipo de misericordia con lo que hace.",
            pares: [
              ["Coordinación", "Organiza al equipo y lleva los casos al consejo"],
              ["Recepción", "Recibe los pedidos y hace la primera entrevista"],
              ["Visitas", "Va a la casa de la familia y conoce su situación"],
              ["Tesorería", "Paga y registra cada ayuda"],
              ["Recursos", "Conoce las ayudas de la comunidad"],
            ],
            apoyo: "Paso 4, repartir las funciones: quién recibe los pedidos, quién visita, quién lleva las cuentas y quién coordina",
            explica: "La coordinación organiza al equipo y lleva los casos al consejo; la recepción recibe los pedidos y hace la primera entrevista; las visitas conocen la situación de la familia; la tesorería paga y registra cada ayuda; y recursos conoce las ayudas de la comunidad.",
          },
          {
            consigna: "Une cada función con el cuidado especial que pide.",
            pares: [
              ["Coordinación", "No decide sola las ayudas grandes: las lleva al consejo"],
              ["Recepción", "Escucha con respeto y guarda la confidencialidad"],
              ["Visitas", "Siempre en pareja"],
              ["Tesorería", "Dos firmas y el pago directo a quien se le debe"],
              ["Recursos", "Tiene al día la lista de lugares y teléfonos"],
            ],
            apoyo: "Dos firmas y el pago directo a quien se le debe",
            explica: "La coordinación no decide sola las ayudas grandes; la recepción escucha con respeto y guarda la confidencialidad; las visitas van siempre en pareja; la tesorería usa dos firmas y paga directo a quien se le debe; y recursos tiene al día la lista de lugares y teléfonos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Un equipo de misericordia se forma con personas probadas, funciones claras y reglas escritas",
            ref: "Hechos 6:3",
            titulo: "El primer equipo de misericordia",
            relato: [
              "El pastor te pidió ayudarlo a formar el primer equipo de misericordia de la iglesia.",
              "Hasta hoy, la misericordia la hace una sola hermana: recibe los pedidos, visita a las familias y maneja el dinero. Está cansada, y los pedidos aumentan.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Por dónde empiezan?",
                opciones: [
                  { texto: "Por orar y pedir a la iglesia que proponga a hermanos de buen testimonio.", bien: true, explica: "Así se empieza: orar y pedir a la iglesia que proponga a hermanos de buen testimonio, como en Hechos 6." },
                  { texto: "Por anunciar en el culto que se anote ya el que tenga más tiempo libre esta semana.", explica: "Así se arma un equipo improvisado, donde ayuda el que tiene tiempo: primero se ora y se pide a la iglesia que proponga a hermanos de buen testimonio." },
                  { texto: "Por escoger tú solo a tus amigos más cercanos, para no perder el tiempo.", explica: "En Hechos 6 la iglesia escogió: se pide a la iglesia que proponga a hermanos de buen testimonio." },
                ],
                apoyo: "Paso 1, orar y pedir a la iglesia que proponga a hermanos de buen testimonio",
                explica: "Como en Hechos 6, la iglesia propone a hermanos de buen testimonio, y todo empieza con oración.",
              },
              {
                tipo: "situacion",
                pregunta: "Un hermano que llegó hace dos semanas se ofrece para llevar las cuentas. ¿Qué le responden?",
                opciones: [
                  { texto: "Que primero lo van a conocer y a probar con tareas pequeñas.", bien: true, explica: "Primero se conoce y se prueba al que sirve: empieza con tareas pequeñas antes de recibir más." },
                  { texto: "Que sí, porque se ofreció con buen corazón y sabe mucho de números.", explica: "El buen corazón no basta: los que sirven son sometidos a prueba primero (1 Timoteo 3:10)." },
                  { texto: "Que no podrá servir nunca en nada, porque es nuevo en la iglesia.", explica: "No se le cierra la puerta: empieza con tareas pequeñas, para conocerlo y probarlo." },
                ],
                apoyo: "Paso 3, empezar con tareas pequeñas para conocerlos y probarlos, como pide 1 Timoteo 3:10",
                explica: "Los que sirven son «sometidos a prueba primero»: empiezan con tareas pequeñas antes de recibir más.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya tienen a cinco hermanos probados. ¿Cómo reparten el trabajo?",
                opciones: [
                  { texto: "Cada uno con su función: recibir pedidos, visitar, llevar cuentas o coordinar.", bien: true, explica: "Se reparten las funciones: quién recibe los pedidos, quién visita, quién lleva las cuentas y quién coordina." },
                  { texto: "Todos hacen de todo, y el que tenga un rato libre atiende lo que vaya llegando.", explica: "Así es un equipo improvisado: ayuda el que tiene tiempo, sin saber qué hace el otro." },
                  { texto: "La hermana de siempre sigue con todo, y los demás la ayudan cuando ella les pida.", explica: "Se reparten las funciones, para que cada uno sepa su tarea y a quién informa." },
                ],
                apoyo: "Paso 4, repartir las funciones: quién recibe los pedidos, quién visita, quién lleva las cuentas y quién coordina",
                explica: "En un equipo ordenado cada uno sabe su tarea y a quién informa.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, escribir las reglas del equipo: cómo se decide una ayuda, la confidencialidad y cómo se informa",
                clave: {
                  id: "pr-obra-social-2-2-a6-1",
                  tipo: "corta",
                  pregunta: "Antes de la primera crisis, el equipo escribe sus reglas. ¿Qué deben decir esas reglas, y a quiénes protegen?",
                  ideas: [
                    { id: "decide", peso: 35, texto: "Cómo se decide una ayuda.", formas: ["como se decide", "decid* (una|cada|las|la) ayuda*", "quien decide", "se decide", "se aprueba*", "aprob* (una|cada|las|la) ayuda*"] },
                    { id: "confidencialidad", peso: 35, texto: "La confidencialidad y cómo se informa.", formas: ["confidencial*", "como se informa", "se informa", "informar*", "rendir cuentas", "secreto"] },
                    { id: "protegen", peso: 30, texto: "Así se protege a los que reciben y a los que sirven.", formas: ["los que reciben", "a los que sirven", "al que recibe", "al que sirve", "proteg*"] },
                  ],
                  modelo: "Las reglas dicen cómo se decide una ayuda, cómo se guarda la confidencialidad y cómo se informa. Se escriben antes de la primera crisis, y así protegen a los que reciben y a los que sirven.",
                },
              },
            ],
          },
          {
            apoyo: "Escoge a personas probadas, reparte las tareas y escribe las reglas antes de la primera crisis",
            ref: "1 Timoteo 3:8-10",
            titulo: "Un equipo con buen corazón y poco orden",
            relato: [
              "En tu iglesia ya hay un equipo de misericordia, y el pastor te pidió que lo ayudes a ordenarlo.",
              "El equipo tiene buen corazón, pero hay problemas: un hermano paga las ayudas él solo y en efectivo, cada uno visita por su cuenta y nadie sabe a quién informar.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué cambian en la manera de pagar las ayudas?",
                opciones: [
                  { texto: "Que la tesorería pague con dos firmas y directo a quien se le debe.", bien: true, explica: "La tesorería paga y registra cada ayuda, con dos firmas y el pago directo a quien se le debe." },
                  { texto: "Que el mismo hermano siga pagando en efectivo, porque es de toda confianza.", explica: "En un equipo ordenado no maneja el dinero una sola persona: dos personas de confianza deciden y registran cada ayuda." },
                  { texto: "Que cada miembro del equipo pague por su lado lo que le parezca bien.", explica: "Así cualquiera maneja el dinero, como en un equipo improvisado." },
                ],
                apoyo: "Dos firmas y el pago directo a quien se le debe",
                explica: "En un equipo ordenado, dos personas de confianza deciden y registran cada ayuda, y se paga directo a quien se le debe.",
              },
              {
                tipo: "situacion",
                pregunta: "Un hermano piensa visitar él solo a una madre que pidió ayuda. ¿Qué le dicen?",
                opciones: [
                  { texto: "Que las visitas a las familias se hacen siempre en pareja.", bien: true, explica: "Las visitas conocen la situación de la familia, y van siempre en pareja." },
                  { texto: "Que vaya solo, porque así la madre se siente con más confianza.", explica: "El cuidado especial de las visitas es ir siempre en pareja." },
                  { texto: "Que no la visite, y que ella venga cuando pueda a la oficina.", explica: "Visitar a la familia y conocer su situación es una función del equipo; se hace siempre en pareja." },
                ],
                apoyo: "Siempre en pareja",
                explica: "La función de visitas va a conocer la situación de la familia, y lo hace siempre en pareja.",
              },
              {
                tipo: "situacion",
                pregunta: "Quien coordina quiere aprobar sin consultar una ayuda grande para una familia. ¿Qué le recuerdan?",
                opciones: [
                  { texto: "Que lleve el caso al consejo: la coordinación no decide sola las grandes.", bien: true, explica: "La coordinación organiza al equipo y lleva los casos al consejo, y no decide sola las ayudas grandes." },
                  { texto: "Que está bien, porque quien coordina sabe mejor que nadie lo que hace falta.", explica: "La coordinación no decide sola las ayudas grandes: lleva los casos al consejo." },
                  { texto: "Que la decisión la tome el primero del equipo que se entere del caso.", explica: "Las ayudas grandes no las decide una sola persona: la coordinación lleva los casos al consejo." },
                ],
                apoyo: "No decide sola las ayudas grandes",
                explica: "La coordinación organiza al equipo y lleva los casos al consejo, y no decide sola las ayudas grandes.",
              },
              {
                tipo: "explica",
                apoyo: "Ordenado: cada uno sabe su tarea y a quién informa",
                clave: {
                  id: "pr-obra-social-2-2-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué necesita saber cada uno en un equipo ordenado, y qué reglas conviene escribir?",
                  ideas: [
                    { id: "tarea", peso: 50, texto: "Cada uno sabe su tarea y a quién informa.", formas: ["su tarea", "sus tareas", "su funcion", "sus funciones", "a quien informa*", "a quien rinde", "a quien reporta*", "que le toca"] },
                    { id: "reglas", peso: 50, texto: "Reglas escritas: cómo se decide una ayuda, la confidencialidad y cómo se informa.", formas: ["como se decide", "decid* (una|cada|las|la) ayuda*", "confidencial*", "como se informa", "reglas escritas", "reglas por escrito"] },
                  ],
                  modelo: "Cada uno necesita saber su tarea y a quién informa. Y conviene escribir las reglas: cómo se decide una ayuda, cómo se guarda la confidencialidad y cómo se informa, antes de la primera crisis.",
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
            apoyo: "Pablo pidió que los que sirven sean honestos, sin doblez, no codiciosos y probados primero",
            ref: "1 Timoteo 3:8-10",
            clave: {
              id: "pr-obra-social-2-2-a7-1",
              tipo: "corta",
              pregunta: "¿Qué carácter pide 1 Timoteo 3:8-10 a los que sirven, y por qué importa tanto en la misericordia?",
              ideas: [
                { id: "caracter", peso: 40, texto: "Que sean honestos, sin doblez y no codiciosos.", formas: ["honest*", "sin doblez", "no codicios*", "sin codicia"] },
                { id: "prueba", peso: 30, texto: "Que sean probados primero, con tareas pequeñas antes de recibir más.", formas: ["probad*", "prueba", "tareas pequenas", "sometid*", "prob* primero"] },
                { id: "confianza", peso: 30, texto: "Porque la misericordia toca dinero, casas y vidas en crisis, y el servicio se apoya en la confianza.", formas: ["confianza", "toca dinero", "dinero casas", "vidas en crisis", "personas en crisis", "maneja* dinero"] },
              ],
              errores: [
                { id: "nuevo", texto: "Los que sirven son probados primero: empiezan con tareas pequeñas antes de recibir más.", formas: ["desde el primer dia", "sin probar*", "sin prueba"], anula: "prueba" },
              ],
              modelo: "Pide que sean honestos, sin doblez y no codiciosos, y que sean probados primero con tareas pequeñas. Importa porque la misericordia toca dinero, casas y vidas en crisis, y el servicio se apoya en la confianza.",
            },
          },
          {
            apoyo: "Cuido mi carácter, porque el servicio se apoya en la confianza",
            ref: "1 Timoteo 3:8-10",
            clave: {
              id: "pr-obra-social-2-2-a7-2",
              tipo: "corta",
              pregunta: "Un hermano nuevo quiere entrar ya al equipo de misericordia. ¿Qué carácter le pide 1 Timoteo 3:8-10, y cómo empezará a servir?",
              ideas: [
                { id: "caracter", peso: 50, texto: "Que sea honesto, sin doblez y no codicioso: el dinero de la misericordia nunca es para provecho propio.", formas: ["honest*", "sin doblez", "no codicios*", "sin codicia", "nunca es para provecho", "dice lo mismo a todos"] },
                { id: "prueba", peso: 50, texto: "Que empiece probado primero, con tareas pequeñas antes de recibir más.", formas: ["probad*", "prueba", "tareas pequenas", "tarea pequena", "cosas pequenas", "sometid*", "prob* primero", "poco a poco"] },
              ],
              errores: [
                { id: "grande", texto: "El que llega nuevo no recibe las tareas grandes desde el primer día: primero se lo prueba.", formas: ["desde el primer dia", "(tareas|cosas) grandes desde", "sin probar*", "sin prueba"], anula: "prueba" },
              ],
              modelo: "Le pide que sea honesto, sin doblez y no codicioso, porque el servicio se apoya en la confianza. Empezará probado primero, con tareas pequeñas, antes de recibir más.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. El fondo de ayuda
    "obra-social-2-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según 1 Timoteo 5:4, ¿quién ayuda primero a una viuda que tiene hijos o nietos?", reverso: "Su propia familia.", apoyo: "La familia es la primera red de ayuda; la iglesia ayuda donde la familia no puede" },
              { frente: "¿De quién habla la regla «Si alguno no quiere trabajar, tampoco coma»?", reverso: "Del que no quiere trabajar, no del que no puede.", apoyo: "La regla habla del que no quiere trabajar, no del que no puede" },
              { frente: "¿Cómo se maneja el fondo de ayuda, según 2 Corintios 8:21?", reverso: "Con registros y rindiendo cuentas.", apoyo: "El fondo se maneja con registros y rindiendo cuentas" },
              { frente: "¿Qué le pasa a un fondo de ayuda sin reglas claras?", reverso: "Se vuelve injusto, se acaba pronto o se presta al abuso.", apoyo: "sin ellas, se vuelve injusto, se acaba pronto o se presta al abuso" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Para qué tienen muchas iglesias un fondo de ayuda?", reverso: "Para ayudar a personas en crisis con la renta, la luz o una medicina.", apoyo: "Muchas iglesias tienen un fondo para ayudar a las personas en crisis: la renta, la luz o una medicina" },
              { frente: "¿Qué hace la ayuda con el que puede trabajar y con el que no puede?", reverso: "Anima a trabajar al que puede y sostiene al que no puede.", apoyo: "la ayuda anima a trabajar a quien puede hacerlo y sostiene al que no puede" },
              { frente: "Según la Publicación 526 del IRS, ¿se deduce lo que se da señalado para una persona?", reverso: "No, aunque se entregue por medio de la iglesia.", apoyo: "según la Publicación 526 del IRS, no se deduce lo que se da señalado para una persona en particular, aunque se entregue por medio de la iglesia" },
              { frente: "Ante una duda de impuestos, ¿a quién se consulta?", reverso: "A un contador.", apoyo: "ante una duda de impuestos consulta a un contador" },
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
            consigna: "Une a cada uno con lo que enseña la lección sobre ayudar con dinero.",
            pares: [
              ["La familia de la viuda", "Es la primera red de ayuda"],
              ["El que puede trabajar", "La ayuda lo anima a ganarse su pan"],
              ["El que no puede trabajar", "La ayuda lo sostiene"],
              ["El fondo de ayuda", "Se maneja con registros y rindiendo cuentas"],
            ],
            apoyo: "La regla habla del que no quiere trabajar, no del que no puede: la ayuda anima a trabajar a quien puede hacerlo y sostiene al que no puede",
            ref: "2 Tesalonicenses 3:10",
            explica: "La familia es la primera red de ayuda; la ayuda anima a trabajar a quien puede y sostiene al que no puede; y el fondo se maneja con registros y rindiendo cuentas.",
          },
          {
            consigna: "Une cada pasaje con el principio que enseña para ayudar con dinero.",
            pares: [
              ["1 Timoteo 5:4", "La familia ayuda primero"],
              ["2 Tesalonicenses 3:10", "El que no quiere trabajar, tampoco coma"],
              ["2 Corintios 8:21", "Honradez delante del Señor y de los hombres"],
            ],
            apoyo: "La Biblia enseña que la familia ayuda primero (1 Timoteo 5:4)",
            ref: "1 Timoteo 5:4",
            explica: "1 Timoteo 5:4 enseña que la familia ayuda primero; 2 Tesalonicenses 3:10, que el que no quiere trabajar tampoco coma, aunque se sostiene al que no puede; y 2 Corintios 8:21, que el dinero se maneja con honradez delante de Dios y de los hombres.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre las reglas de un buen fondo tiene un error. Tócala.",
            frases: [
              "Un buen fondo tiene un propósito escrito: para qué se usa y para qué no.",
              "Los criterios dicen la necesidad real, quién puede pedir y cada cuánto.",
              "Las ayudas las decide una sola persona, para que todo sea más rápido.",
              "Cada ayuda se registra y se informa al consejo sin nombres.",
            ],
            malo: 2,
            correccion: "Decide un equipo, no una sola persona, y las ayudas grandes las aprueba el consejo.",
            apoyo: "Decide un equipo, no una sola persona, y las ayudas grandes las aprueba el consejo",
            explica: "Un buen fondo tiene un propósito escrito y criterios claros, decide en equipo y no una sola persona, y registra cada ayuda e informa al consejo sin nombres.",
          },
          {
            consigna: "Una de estas frases sobre cómo se maneja el fondo tiene un error. Tócala.",
            frases: [
              "Se paga directamente a quien se le debe, como a la compañía de la luz.",
              "Conviene dar efectivo, para que la persona decida cómo usarlo.",
              "Un límite por familia hace que el fondo alcance para todo el año.",
              "Se guarda la confidencialidad de las personas que reciben ayuda.",
            ],
            malo: 1,
            correccion: "Se paga directamente a quien se le debe, en vez de dar efectivo: así se paga la cuenta y queda el recibo.",
            apoyo: "Se paga directamente a quien se le debe, como al dueño de la vivienda o a la compañía de la luz, en vez de dar efectivo",
            explica: "Con reglas, se paga la cuenta directamente y queda el recibo; sin reglas, se da efectivo y nadie sabe en qué se usó.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es ayuda sin reglas o ayuda con reglas? Lleva cada frase a su grupo.",
            grupos: ["Ayuda sin reglas", "Ayuda con reglas"],
            frases: [
              { texto: "Recibe más el que insiste más", grupo: 0 },
              { texto: "Se da efectivo y nadie sabe en qué se usó", grupo: 0 },
              { texto: "El fondo se acaba en enero", grupo: 0 },
              { texto: "Recibe el que más lo necesita", grupo: 1 },
              { texto: "Se paga la cuenta y queda el recibo", grupo: 1 },
              { texto: "Alcanza para todo el año, con un límite por familia", grupo: 1 },
              { texto: "Decide un equipo, no una sola persona", grupo: 1 },
            ],
            apoyo: "Sin reglas: recibe más el que insiste más. Con reglas: recibe el que más lo necesita",
            ref: "2 Corintios 8:21",
            explica: "Sin reglas recibe más el que insiste más, se da efectivo sin saber en qué se usó y el fondo se acaba pronto. Con reglas recibe el que más lo necesita, se paga la cuenta y queda el recibo, alcanza para todo el año y decide un equipo.",
          },
          {
            consigna: "¿Qué muestra cada ejemplo: un fondo sin reglas o un fondo con reglas? Lleva cada frase a su grupo.",
            grupos: ["Sin reglas", "Con reglas"],
            frases: [
              { texto: "Se le da dinero en efectivo al primero que llega", grupo: 0 },
              { texto: "Recibe más la familia que más veces viene a insistir", grupo: 0 },
              { texto: "El fondo se gasta todo en las primeras semanas del año", grupo: 0 },
              { texto: "Se paga la luz directamente a la compañía", grupo: 1 },
              { texto: "Antes de ayudar, se revisa si cumple los criterios", grupo: 1 },
              { texto: "Las ayudas grandes las aprueba el consejo", grupo: 1 },
              { texto: "Se informa al consejo de cada ayuda, sin nombres", grupo: 1 },
            ],
            apoyo: "Sin reglas: se da efectivo y nadie sabe en qué se usó. Con reglas: se paga la cuenta y queda el recibo",
            explica: "Sin reglas se da efectivo al primero que llega, recibe más el que insiste y el fondo se acaba pronto. Con reglas se paga directamente, se revisan los criterios, el consejo aprueba las ayudas grandes y se le informa sin nombres.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena cómo se decide una ayuda del fondo, del primer paso al último.",
            pasos: [
              "Recibir el pedido con dos personas del equipo y anotar la necesidad",
              "Conocer la situación y pedir los papeles de la deuda",
              "Revisar si cumple los criterios y el límite por familia",
              "Decidir en equipo, y llevar al consejo las ayudas grandes",
              "Pagar directamente a quien se le debe y guardar el recibo",
              "Conectar con otros recursos, llamar después y orar",
            ],
            apoyo: "Aprobar la ayuda entre dos o más, y llevar al consejo las grandes",
            ref: "2 Corintios 8:21",
            explica: "Primero se recibe el pedido y se conoce la situación; después se revisan las reglas y se decide en equipo; luego se paga directamente y se guarda el recibo; y al final se acompaña a la persona.",
          },
          {
            consigna: "Una hermana pide ayuda para pagar la luz. Ordena lo que hace el equipo, del primer paso al último.",
            pasos: [
              "Recibirla con dos personas del equipo y anotar su necesidad",
              "Preguntar por su trabajo, su familia y otras ayudas, y pedir los papeles",
              "Ver si cumple los criterios y cuánto permite el límite por familia",
              "Aprobar la ayuda entre dos o más del equipo",
              "Pagar a la compañía de la luz, guardar el recibo y anotar la ayuda",
              "Llamarla después, conectarla con otros recursos y orar por ella",
            ],
            apoyo: "Pagar directamente a quien se le debe, guardar el recibo y anotar la ayuda",
            explica: "Se recibe el pedido, se conoce la situación, se revisan las reglas, se decide en equipo, se paga directamente a quien se le debe y, al final, se acompaña a la persona.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 3, revisar las reglas del fondo: si cumple los criterios y cuánto se puede dar",
            ref: "2 Corintios 8:21",
            titulo: "El pedido para la renta",
            relato: [
              "Eres parte del equipo de misericordia. Un martes, un hombre llega a la oficina de la iglesia y pide 600 dólares para la renta: dice que lo van a desalojar el viernes.",
              "Está nervioso y pide el dinero en efectivo, hoy mismo. Tu iglesia tiene reglas escritas para su fondo de ayuda.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo lo reciben?",
                opciones: [
                  { texto: "Lo escuchamos con respeto dos del equipo, en una entrevista.", bien: true, explica: "Así se recibe el pedido: escuchándolo con respeto, en una entrevista con dos personas del equipo." },
                  { texto: "Le damos el efectivo enseguida, porque el viernes lo desalojan.", explica: "Se paga directamente a quien se le debe, en vez de dar efectivo, y antes se escucha y se revisan las reglas." },
                  { texto: "Le pedimos que vuelva cuando se reúna el consejo, el otro mes.", explica: "Lo primero es escucharlo con respeto, en una entrevista con dos personas del equipo." },
                ],
                apoyo: "Paso 1, escucharlo con respeto, en una entrevista con dos personas del equipo",
                explica: "El pedido se recibe escuchando con respeto, con dos personas del equipo, y se anota la necesidad.",
              },
              {
                tipo: "situacion",
                pregunta: "En la entrevista, ¿qué le preguntan y qué le piden?",
                opciones: [
                  { texto: "Por su trabajo, su familia y otras ayudas, y el aviso del dueño.", bien: true, explica: "Se le pregunta por su situación, su trabajo, su familia y otras ayudas que ya pidió, y se le pide el aviso del dueño." },
                  { texto: "Nada: cualquier pregunta lo humillaría en un momento tan difícil.", explica: "Conocer la situación es parte de la decisión: se pregunta con respeto y se piden los papeles de la deuda." },
                  { texto: "Solo cuánto dinero necesita, sin preguntarle nada más de su vida.", explica: "Se pregunta también por su trabajo, su familia y otras ayudas, y se pide el aviso del dueño." },
                ],
                apoyo: "Paso 2, preguntarle por su situación, su trabajo, su familia y otras ayudas que ya pidió, y pedirle el aviso del dueño",
                explica: "Se pregunta con respeto por su situación, su trabajo, su familia y otras ayudas, y se piden los papeles de la deuda.",
              },
              {
                tipo: "situacion",
                pregunta: "Trae el aviso del dueño, y su familia no puede ayudarlo. ¿Qué hace el equipo?",
                opciones: [
                  { texto: "Revisa las reglas: si cumple los criterios y cuánto se puede dar.", bien: true, explica: "Con las reglas a la vista, se ve si cumple los criterios y cuánto se puede dar." },
                  { texto: "Le da los 600 dólares completos, aunque pasen el límite por familia.", explica: "El límite por familia hace que el fondo alcance para todo el año: se revisa cuánto se puede dar." },
                  { texto: "Le dice que no, porque la ayuda siempre le toca a su familia.", explica: "La familia es la primera red de ayuda, pero la iglesia ayuda donde la familia no puede." },
                ],
                apoyo: "Paso 3, revisar las reglas del fondo: si cumple los criterios y cuánto se puede dar",
                explica: "El equipo ve si cumple los criterios y cuánto permite el límite por familia, y decide en equipo.",
              },
              {
                tipo: "situacion",
                pregunta: "El equipo aprueba una ayuda. ¿Cómo la entregan?",
                opciones: [
                  { texto: "Pagando directamente al dueño de la vivienda y guardando el recibo.", bien: true, explica: "Si se aprueba, se paga directamente al dueño de la vivienda y se guarda el recibo." },
                  { texto: "Dándole el efectivo a él, para que le pague al dueño cuando pueda hacerlo.", explica: "Sin reglas se da efectivo y nadie sabe en qué se usó; con reglas se paga la cuenta y queda el recibo." },
                  { texto: "Depositando el dinero en la cuenta de él, sin pedir ningún recibo después.", explica: "Se paga directamente a quien se le debe, y queda el recibo." },
                ],
                apoyo: "Paso 4, si se aprueba, pagar directamente al dueño de la vivienda y guardar el recibo",
                explica: "Con reglas, se paga la cuenta y queda el recibo; sin reglas, se da efectivo y nadie sabe en qué se usó.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, registrar la ayuda, llamarlo en dos semanas y orar por él",
                clave: {
                  id: "pr-obra-social-2-3-a6-1",
                  tipo: "corta",
                  pregunta: "Ya pagaron al dueño. ¿Qué más hace el equipo por este hombre después del pago?",
                  ideas: [
                    { id: "conectar", peso: 35, texto: "Lo conecta con otras ayudas de la comunidad para la renta y con una bolsa de trabajo.", formas: ["bolsa de trabajo", "otras ayudas", "ayudas de la comunidad", "conect*", "orient*", "otros recursos", "buscar trabajo", "conseguir trabajo"] },
                    { id: "registrar", peso: 30, texto: "Registra la ayuda.", formas: ["registr*", "anot*", "apunt*"] },
                    { id: "seguir", peso: 35, texto: "Lo llama en dos semanas y ora por él.", formas: ["dos semanas", "lo llama*", "llamarlo", "llamar*", "orar* por el", "ora por el", "oramos por el", "orando por el"] },
                  ],
                  modelo: "Lo conectamos con otras ayudas de la comunidad para la renta y con una bolsa de trabajo. Registramos la ayuda, lo llamamos en dos semanas para saber cómo está y oramos por él.",
                },
              },
            ],
          },
          {
            apoyo: "La familia es la primera red de ayuda; la iglesia ayuda donde la familia no puede",
            ref: "1 Timoteo 5:4",
            titulo: "La cuenta de la luz",
            relato: [
              "Una hermana viuda pide ayuda al equipo de misericordia para pagar la cuenta de la luz.",
              "En la entrevista cuenta que tiene un hijo que trabaja y vive cerca. Un hermano del equipo propone darle el dinero en efectivo, para terminar rápido.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué tienes en cuenta al saber que tiene un hijo que trabaja?",
                opciones: [
                  { texto: "Que la familia es la primera red, y la iglesia ayuda donde no puede.", bien: true, explica: "La familia es la primera red de ayuda; la iglesia ayuda donde la familia no puede." },
                  { texto: "Que eso no importa: la iglesia paga todo lo que le pidan sus miembros.", explica: "La Biblia enseña que la familia ayuda primero (1 Timoteo 5:4)." },
                  { texto: "Que ya no merece ninguna ayuda, porque tener familia la descalifica.", explica: "La familia ayuda primero, pero la iglesia ayuda donde la familia no puede." },
                ],
                apoyo: "La familia es la primera red de ayuda; la iglesia ayuda donde la familia no puede",
                explica: "Si una viuda tiene hijos o nietos, «aprendan éstos primero a ser piadosos para con su propia familia»; la iglesia ayuda donde la familia no puede.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué respondes al hermano que propone darle el efectivo?",
                opciones: [
                  { texto: "Que se paga directamente a la compañía de la luz, y queda el recibo.", bien: true, explica: "Se paga directamente a quien se le debe, como a la compañía de la luz, en vez de dar efectivo." },
                  { texto: "Que está bien, porque así ella decide cómo usar el dinero que recibe.", explica: "Sin reglas se da efectivo y nadie sabe en qué se usó; con reglas se paga la cuenta y queda el recibo." },
                  { texto: "Que se lo den, pero que ella firme un papel diciendo que lo recibió.", explica: "Aun así sería efectivo: se paga directamente a quien se le debe." },
                ],
                apoyo: "Se paga directamente a quien se le debe, como al dueño de la vivienda o a la compañía de la luz, en vez de dar efectivo",
                explica: "Con reglas se paga la cuenta y queda el recibo; sin reglas se da efectivo y nadie sabe en qué se usó.",
              },
              {
                tipo: "situacion",
                pregunta: "Un hermano quiere dar una ofrenda señalada solo para ella, por medio de la iglesia, y deducirla de sus impuestos. ¿Qué le dices?",
                opciones: [
                  { texto: "Que, según la Publicación 526, lo señalado para una persona no se deduce.", bien: true, explica: "Según la Publicación 526 del IRS, no se deduce lo que se da señalado para una persona en particular, aunque se entregue por medio de la iglesia." },
                  { texto: "Que sí se puede deducir toda, porque la ofrenda pasa por medio de la iglesia.", explica: "No se deduce lo que se da señalado para una persona en particular, aunque se entregue por medio de la iglesia." },
                  { texto: "Que la iglesia no puede recibir ninguna ofrenda para el fondo de ayuda.", explica: "Las ofrendas para el fondo las administra la iglesia." },
                ],
                apoyo: "según la Publicación 526 del IRS, no se deduce lo que se da señalado para una persona en particular, aunque se entregue por medio de la iglesia",
                explica: "Las ofrendas para el fondo las administra la iglesia, pero lo señalado para una persona en particular no se deduce. Ante una duda de impuestos, se consulta a un contador.",
              },
              {
                tipo: "explica",
                apoyo: "Cada ayuda se registra, se guarda la confidencialidad y se informa al consejo sin nombres",
                clave: {
                  id: "pr-obra-social-2-3-a6-2",
                  tipo: "corta",
                  pregunta: "El equipo aprobó pagar parte de la cuenta de la hermana. ¿Qué hacen con esa ayuda después de pagarla, y qué cuidan al informarla?",
                  ideas: [
                    { id: "registro", peso: 50, texto: "La ayuda se registra y se guarda el recibo.", formas: ["registr*", "anot*", "recibo", "apunt*"] },
                    { id: "nombres", peso: 50, texto: "Se guarda la confidencialidad y se informa al consejo sin nombres.", formas: ["sin nombres", "sin su nombre", "sin decir su nombre", "sin dar nombres", "confidencial*", "sin decir quien"] },
                  ],
                  modelo: "Registramos la ayuda y guardamos el recibo del pago. Al informar al consejo lo hacemos sin nombres, y guardamos la confidencialidad de la hermana.",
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
            apoyo: "La Biblia enseña que la familia ayuda primero (1 Timoteo 5:4)",
            ref: "2 Corintios 8:21",
            clave: {
              id: "pr-obra-social-2-3-a7-1",
              tipo: "corta",
              pregunta: "¿Qué tres principios bíblicos guían a la iglesia cuando ayuda con dinero?",
              ideas: [
                { id: "familia", peso: 34, texto: "La familia ayuda primero, y la iglesia ayuda donde la familia no puede (1 Timoteo 5:4).", formas: ["familia (ayuda|es) primero", "primero la familia", "familia primero", "la familia ayuda", "primera red", "propia familia", "hijos o nietos"] },
                { id: "trabajo", peso: 33, texto: "El que no quiere trabajar, tampoco coma, aunque se sostiene al que no puede (2 Tesalonicenses 3:10).", formas: ["no quiere trabajar", "tampoco coma", "anima a trabajar", "sostiene al que no puede", "al que no puede", "el que puede trabajar", "quien puede trabajar"] },
                { id: "honradez", peso: 33, texto: "El dinero se maneja con honradez delante de Dios y de los hombres, con registros y rindiendo cuentas (2 Corintios 8:21).", formas: ["honrad*", "transparen*", "rend* cuentas", "rindiendo cuentas", "registro*", "delante de los hombres", "delante del senor", "delante de dios"] },
              ],
              modelo: "La familia ayuda primero, y la iglesia ayuda donde la familia no puede. El que no quiere trabajar, tampoco coma, pero se sostiene al que no puede. Y el dinero se maneja con honradez, con registros y rindiendo cuentas.",
            },
          },
          {
            apoyo: "La regla habla del que no quiere trabajar, no del que no puede",
            ref: "2 Tesalonicenses 3:10",
            clave: {
              id: "pr-obra-social-2-3-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que la iglesia no debe ayudar a nadie: que cada uno trabaje, y si no, que lo ayude su familia. ¿Qué le explicas?",
              ideas: [
                { id: "familia", peso: 50, texto: "La familia es la primera red de ayuda, pero la iglesia ayuda donde la familia no puede.", formas: ["primera red", "iglesia ayuda (donde|cuando|si) la familia no puede", "familia no puede la iglesia ayuda", "familia no puede ayuda la iglesia"] },
                { id: "trabajo", peso: 50, texto: "La regla habla del que no quiere trabajar, no del que no puede: al que no puede se lo sostiene.", formas: ["sostien*", "sosten*", "anima* a trabajar", "no del que no puede"] },
              ],
              modelo: "Le explico que la familia es la primera red de ayuda, pero la iglesia ayuda donde la familia no puede. Y la regla habla del que no quiere trabajar, no del que no puede: al que no puede se lo sostiene.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. El cuidado práctico
    "obra-social-2-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Muchas veces, ¿qué necesita una persona en lugar de dinero?", reverso: "Manos: una comida, un viaje al médico o una tarde de compañía.", apoyo: "Muchas veces la necesidad no es dinero, sino manos" },
              { frente: "Según Romanos 12:13, ¿qué pide Pablo además de compartir?", reverso: "Practicar la hospitalidad.", apoyo: "Pablo pide vivir «compartiendo para las necesidades de los santos; practicando la hospitalidad»" },
              { frente: "¿Qué hacía Dorcas para las viudas?", reverso: "Túnicas y vestidos.", apoyo: "Dorcas hacía túnicas para las viudas" },
              { frente: "¿Dónde se ve el amor, según la lección?", reverso: "En la mesa abierta y en la mano que ayuda.", apoyo: "El amor se ve en la mesa abierta y en la mano que ayuda" },
            ],
          },
          {
            tarjetas: [
              { frente: "Si hoy puedo ayudar, ¿qué no le digo a mi prójimo?", reverso: "Que vuelva mañana.", apoyo: "Si puedo ayudar hoy, no le digo a mi prójimo que vuelva mañana" },
              { frente: "¿Qué mostraban las viudas cuando murió Dorcas?", reverso: "Las túnicas y los vestidos que ella les hacía.", apoyo: "mostrando las túnicas y los vestidos que Dorcas hacía cuando estaba con ellas" },
              { frente: "¿Cuánto tiempo se recuerda el servicio práctico?", reverso: "Por años.", apoyo: "El servicio práctico se recuerda por años" },
              { frente: "Al regalar ropa, ¿qué conviene dar?", reverso: "Lo que uno mismo usaría.", apoyo: "Sirve: dar lo que uno mismo usaría" },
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
            consigna: "Pablo pide compartir para las necesidades de los santos. ¿Qué más pide practicar? Toca la palabra que lo dice.",
            texto: "compartiendo para las necesidades de los santos; practicando la [[hospitalidad]]",
            apoyo: "El amor se ve en la mesa abierta y en la mano que ayuda",
            ref: "Romanos 12:13",
            explica: "Pablo pide vivir compartiendo para las necesidades de los santos y practicando la hospitalidad: el amor se ve en la mesa abierta y en la mano que ayuda.",
          },
          {
            consigna: "Proverbios dice cuándo no hay que negarse a hacer el bien. ¿Cuándo? Toca las palabras que lo dicen.",
            texto: "No te niegues a hacer el bien a quien es debido, [[Cuando tuvieres poder para hacerlo]]",
            apoyo: "Si puedo ayudar hoy, no le digo a mi prójimo que vuelva mañana",
            ref: "Proverbios 3:27-28",
            explica: "«No te niegues a hacer el bien a quien es debido, Cuando tuvieres poder para hacerlo». Si puedo ayudar hoy, no le digo a mi prójimo que vuelva mañana.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada ayuda práctica con lo que hace la iglesia.",
            pares: [
              ["Comidas", "Un calendario tras un nacimiento, una operación o un luto"],
              ["Transporte", "Llevar a ancianos y enfermos al médico, a la tienda o al templo"],
              ["Reparaciones", "Arreglos sencillos con hermanos que saben del oficio"],
              ["Compañía", "Visitas, llamadas y un respiro para los que cuidan"],
              ["Hospitalidad", "Abrir la casa a una familia recién llegada"],
            ],
            apoyo: "Una iglesia puede organizar comidas, transporte, reparaciones sencillas, compañía y hospitalidad",
            ref: "Romanos 12:13",
            explica: "Las comidas se organizan con un calendario; el transporte lleva a ancianos y enfermos; las reparaciones son arreglos sencillos con hermanos que saben del oficio; la compañía son visitas, llamadas y un respiro para los que cuidan; y la hospitalidad abre la casa.",
          },
          {
            consigna: "Une cada necesidad con la ayuda práctica que le sirve.",
            pares: [
              ["Una familia que está de luto", "Un calendario para llevarle comida"],
              ["Un anciano que tiene cita con el médico", "Un hermano que lo lleve en su carro"],
              ["La puerta que no cierra en la casa de una viuda", "Un hermano que sabe del oficio"],
              ["Una hermana que cuida a su esposo enfermo", "Un respiro para la que cuida"],
              ["Un hermano que está de paso por la ciudad", "Abrirle la casa"],
            ],
            apoyo: "Compañía: visitas y llamadas a los que están solos, y un respiro para los que cuidan a un enfermo",
            explica: "Al que está de luto, un calendario de comidas; al anciano, transporte al médico; para la puerta de la viuda, un hermano que sabe del oficio; a la que cuida a un enfermo, un respiro; y al hermano de paso, la hospitalidad.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Así estorba o así sirve la ayuda en una casa? Lleva cada frase a su grupo.",
            grupos: ["Así estorba", "Así sirve"],
            frases: [
              { texto: "Llegar sin avisar a cualquier hora", grupo: 0 },
              { texto: "Llevar ropa rota o sucia", grupo: 0 },
              { texto: "Arreglar algo sin saber y dejarlo peor", grupo: 0 },
              { texto: "Preguntar qué día y a qué hora conviene", grupo: 1 },
              { texto: "Dar lo que uno mismo usaría", grupo: 1 },
              { texto: "Mandar a quien sabe, o pagar a un profesional", grupo: 1 },
            ],
            apoyo: "Estorba: llegar sin avisar a cualquier hora. Sirve: preguntar qué día y a qué hora conviene",
            explica: "Estorba llegar sin avisar, llevar ropa rota o sucia y arreglar algo sin saber. Sirve preguntar qué día y a qué hora conviene, dar lo que uno mismo usaría y mandar a quien sabe, o pagar a un profesional.",
          },
          {
            consigna: "¿Cuida el respeto y la seguridad al servir en una casa, o no los cuida? Lleva cada frase a su grupo.",
            grupos: ["Con respeto y seguridad", "Sin respeto ni seguridad"],
            frases: [
              { texto: "Avisar antes de ir a la casa", grupo: 0 },
              { texto: "Visitar en pareja", grupo: 0 },
              { texto: "Pedir permiso antes de tomar una foto", grupo: 0 },
              { texto: "Llamar a un profesional para un trabajo de gas", grupo: 0 },
              { texto: "Llegar de sorpresa a la hora de la siesta", grupo: 1 },
              { texto: "Subir una foto de la familia sin preguntarle", grupo: 1 },
              { texto: "Arreglar los cables de la luz sin saber cómo", grupo: 1 },
            ],
            apoyo: "El servicio en las casas pide respeto y cuidado: avisa antes de ir, visita en pareja, no tomes fotos sin permiso y protege a los niños y a los ancianos",
            explica: "Con respeto y seguridad se avisa antes de ir, se visita en pareja, no se toman fotos sin permiso y para el gas o la electricidad se llama a un profesional.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven del equipo de visitas te dice: Mañana paso sin avisar por la casa de la hermana Rosa, que vive sola, y voy solo para no molestar.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que le avise antes de ir y que vaya acompañado de otro hermano.", bien: true, explica: "El servicio en las casas pide respeto y cuidado: avisa antes de ir y visita en pareja." },
              { texto: "Que está bien: una sorpresa la alegra, y uno solo molesta menos.", explica: "Llegar sin avisar estorba: sirve preguntar qué día y a qué hora conviene, y visitar en pareja." },
              { texto: "Que vaya solo, pero que se quede poco rato para no cansarla.", explica: "Quedarse poco puede ayudar, pero se avisa antes de ir y se visita en pareja." },
              { texto: "Que mejor no la visite nunca, porque ir a las casas es peligroso.", explica: "Visitar es parte del servicio práctico: se hace con respeto y cuidado, avisando antes y en pareja." },
            ],
            apoyo: "El servicio en las casas pide respeto y cuidado: avisa antes de ir, visita en pareja",
            ref: "Romanos 12:13",
            explica: "En las casas se sirve con respeto y cuidado: se avisa antes de ir, se visita en pareja y se respeta la casa y la intimidad de cada persona.",
          },
          {
            caso: "Una hermana del equipo te dice: El techo de la casa del hermano Julio gotea. El sábado subo yo con mi esposo a arreglarlo, aunque nunca lo hemos hecho.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que para un trabajo de techos se llame a un profesional.", bien: true, explica: "Para los trabajos de electricidad, gas o techos, se llama a un profesional." },
              { texto: "Que suban con cuidado, porque con buena voluntad todo sale bien.", explica: "Arreglar algo sin saber estorba y puede dejarlo peor: para los techos, se llama a un profesional." },
              { texto: "Que no lo hagan: arreglar casas ajenas no le toca a la iglesia.", explica: "Las reparaciones sencillas en la casa de una viuda o de un anciano son parte del servicio; para los techos se llama a un profesional." },
              { texto: "Que suba ella sola el sábado temprano, para no molestar a nadie.", explica: "Arreglar algo sin saber estorba; para los techos se llama a un profesional." },
            ],
            apoyo: "Para los trabajos de electricidad, gas o techos, llama a un profesional",
            explica: "La ayuda que sirve manda a quien sabe, o paga a un profesional; para los trabajos de electricidad, gas o techos, se llama a un profesional.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Una iglesia puede organizar comidas, transporte, reparaciones sencillas, compañía y hospitalidad",
            ref: "Romanos 12:13",
            situacion: "Te toca coordinar la ayuda para una hermana de la iglesia que vive sola. Sale del hospital después de una operación de cadera, y por un mes no podrá manejar ni cocinar.",
            escenas: [
              {
                id: "e1",
                narra: "Es su primer día en casa.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "La llamas y le preguntas qué necesita y qué días le conviene.", valor: 2, explica: "Así se empieza: llamarla y preguntarle qué necesita y qué días le conviene recibir ayuda.", siguiente: "e2" },
                  { texto: "Mandas hoy a varios hermanos a su casa, sin avisarle nada.", valor: 0, explica: "Llegar sin avisar estorba: sirve preguntar qué día y a qué hora conviene.", siguiente: "e1b" },
                  { texto: "Le llevas tú una comida hoy mismo, sin preguntarle qué necesita.", valor: 1, explica: "Ayudar hoy es bueno, pero conviene preguntarle qué necesita y qué días le conviene.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Llegan cuatro hermanos a la vez, y ella, cansada, no sabe cómo atenderlos.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Te disculpas y le preguntas qué días le conviene recibir visitas.", valor: 2, explica: "Se pregunta qué día y a qué hora conviene, respetando su casa y su intimidad.", siguiente: "e2" },
                  { texto: "Les pides a todos que se queden la tarde, para que ella no esté sola.", valor: 0, explica: "La visita respeta su casa y su intimidad: se pregunta qué día y a qué hora conviene.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ella te dice que necesita comida y que la lleven a sus citas médicas.",
                pregunta: "¿Cómo lo organizas?",
                opciones: [
                  { texto: "Un calendario de comidas, y choferes con licencia y seguro.", valor: 2, explica: "Se hace un calendario de comidas con hermanas y hermanos que se anoten por día, y el transporte, con choferes que tengan licencia y seguro." },
                  { texto: "Le dices que se las arregle como pueda hasta que se mejore del todo.", valor: 0, explica: "Si puedo ayudar hoy, no le digo a mi prójimo que vuelva mañana." },
                  { texto: "Le llevas tú la comida todos los días, y ella busca cómo ir al médico.", valor: 1, explica: "Llevar comida ayuda, pero un calendario reparte el servicio, y también hace falta transporte para sus citas." },
                ],
              },
              {
                id: "e3",
                narra: "Al visitarla, notas que en el baño no tiene de dónde agarrarse.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le preguntas si te permite revisar si hace falta una barra en el baño.", valor: 2, explica: "Con su permiso, se revisa si la casa necesita algo para que no se caiga, como una barra en el baño." },
                  { texto: "Mañana llegas con herramientas a poner una barra, sin preguntarle.", valor: 0, explica: "Se revisa con su permiso: el servicio en las casas pide respeto." },
                  { texto: "Le aconsejas que tenga mucho cuidado cada vez que entre al baño de su casa.", valor: 1, explica: "El consejo es bueno, pero conviene revisar, con su permiso, si hace falta una barra en el baño." },
                ],
              },
            ],
          },
          {
            apoyo: "Compañía: visitas y llamadas a los que están solos, y un respiro para los que cuidan a un enfermo",
            ref: "Proverbios 3:27-28",
            situacion: "Don Ramón, un anciano de la iglesia, vive solo. Ya no maneja, la puerta de su casa no cierra bien y casi nadie lo visita. El equipo te pide organizar la ayuda.",
            escenas: [
              {
                id: "e1",
                narra: "Quieres empezar bien.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Lo llamas y le preguntas qué necesita y cuándo le conviene.", valor: 2, explica: "Primero se pregunta qué necesita, y qué día y a qué hora le conviene." },
                  { texto: "Decides tú lo que le hace falta, sin hablar antes con él de nada.", valor: 0, explica: "Sin preguntarle, la ayuda puede estorbar: se pregunta qué necesita y cuándo le conviene." },
                  { texto: "Le mandas un mensaje para que te avise si algún día necesita algo.", valor: 1, explica: "Avisar está bien, pero si puedo ayudar hoy, no le digo a mi prójimo que vuelva mañana." },
                ],
              },
              {
                id: "e2",
                narra: "Te cuenta que necesita ir a la tienda y al templo.",
                pregunta: "¿Qué organizas?",
                opciones: [
                  { texto: "Transporte con hermanos que manejen con licencia y seguro.", valor: 2, explica: "El transporte lleva a los ancianos al médico, a la tienda o al templo, con choferes que tengan licencia y seguro." },
                  { texto: "Que lo lleven al templo los domingos, y a la tienda que vaya solo.", valor: 1, explica: "Llevarlo al templo ayuda, pero el transporte también lo lleva a la tienda y al médico." },
                  { texto: "Que lo lleve el que tenga tiempo, aunque no tenga licencia ni seguro.", valor: 0, explica: "Los choferes tienen licencia y seguro: así se cuida la seguridad." },
                ],
              },
              {
                id: "e3",
                narra: "La puerta de su casa no cierra, y él tiene miedo de noche.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Mandas a un hermano que sabe del oficio para arreglarla.", valor: 2, explica: "Las reparaciones sencillas las hacen hermanos que saben del oficio." },
                  { texto: "La arreglas tú mismo, aunque nunca has arreglado una puerta.", valor: 0, explica: "Arreglar algo sin saber y dejarlo peor estorba: sirve mandar a quien sabe, o pagar a un profesional." },
                  { texto: "Le dices que ponga una silla detrás de la puerta por ahora.", valor: 1, explica: "Puede ayudar esa noche, pero lo que sirve es mandar a quien sabe del oficio, o pagar a un profesional." },
                ],
              },
              {
                id: "e4",
                narra: "Ya tiene transporte y la puerta cierra, pero pasa los días muy solo.",
                pregunta: "¿Qué más organizas?",
                opciones: [
                  { texto: "Visitas y llamadas de hermanos, siempre con aviso.", valor: 2, explica: "La compañía son visitas y llamadas a los que están solos." },
                  { texto: "Nada más, porque ya tiene todo lo que necesita para vivir bien.", valor: 0, explica: "Muchas veces la necesidad es una tarde de compañía." },
                  { texto: "Que lo llamen de vez en cuando, si alguien se acuerda de hacerlo.", valor: 1, explica: "Llamar ayuda, pero la compañía se organiza: visitas y llamadas a los que están solos." },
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
            apoyo: "El amor se ve en la mano que ayuda",
            ref: "Romanos 12:13",
            clave: {
              id: "pr-obra-social-2-4-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el servicio práctico es parte de la fe, según Romanos 12:13 y Proverbios 3:27-28?",
              ideas: [
                { id: "romanos", peso: 50, texto: "Pablo pide compartir para las necesidades de los santos y practicar la hospitalidad: el amor se ve en la mano que ayuda.", formas: ["compart*", "hospitalidad", "necesidades de los santos", "mano que ayuda", "mesa abierta", "el amor se ve"] },
                { id: "proverbios", peso: 50, texto: "No se niega el bien cuando se puede hacer: si puedo ayudar hoy, no digo que vuelva mañana.", formas: ["no (negar|niegues|negamos|neguemos|niego|negarse) el bien", "no se niega", "poder para hacerlo", "puedo ayudar hoy", "ayudar hoy", "no digo que vuelva", "no decir que vuelva", "cuando (se|podemos|puedo|puede) (puede|hacerlo|ayudar)"] },
              ],
              modelo: "Porque Pablo pide compartir para las necesidades de los santos y practicar la hospitalidad: el amor se ve en la mano que ayuda. Y Proverbios enseña a no negar el bien cuando se puede: si puedo ayudar hoy, no digo que vuelva mañana.",
            },
          },
          {
            apoyo: "El servicio práctico se recuerda por años",
            ref: "Hechos 9:39",
            clave: {
              id: "pr-obra-social-2-4-a7-2",
              tipo: "corta",
              pregunta: "Una hermana dice que lo suyo es orar, y que cocinar o llevar a alguien al médico no tiene que ver con la fe. ¿Qué le respondes?",
              ideas: [
                { id: "amor", peso: 40, texto: "El amor se ve en la mesa abierta y en la mano que ayuda: Pablo pide compartir y practicar la hospitalidad.", formas: ["el amor se ve", "mano que ayuda", "mesa abierta", "compart*", "hospitalidad", "necesidades de los santos"] },
                { id: "bien", peso: 30, texto: "No se niega el bien cuando se puede hacer.", formas: ["no (negar|niegues|negamos|neguemos|niego|negarse) el bien", "no se niega", "poder para hacerlo", "puedo ayudar hoy", "ayudar hoy", "no digo que vuelva", "hacer el bien"] },
                { id: "dorcas", peso: 30, texto: "Como Dorcas con sus túnicas: el servicio sencillo deja huella y se recuerda por años.", formas: ["dorcas", "tunicas", "deja huella", "dejo huella", "por anos", "se recuerda"] },
              ],
              modelo: "Le respondo que el amor se ve en la mano que ayuda: Pablo pide compartir y practicar la hospitalidad, y Proverbios dice que no se niega el bien cuando se puede. Dorcas hacía túnicas, y su servicio sencillo dejó huella.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Escuchar y orientar
    "obra-social-2-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hay que hacer antes de ayudar?", reverso: "Escuchar.", apoyo: "Antes de ayudar hay que escuchar" },
              { frente: "Según Proverbios 18:13, ¿qué le es al que responde antes de oír?", reverso: "Fatuidad y oprobio.", apoyo: "Al que responde palabra antes de oír, Le es fatuidad y oprobio" },
              { frente: "¿Escuchar primero es perder el tiempo?", reverso: "No: es la base de una buena ayuda.", apoyo: "Escuchar primero no es perder el tiempo: es la base de una buena ayuda" },
              { frente: "¿Qué errores evita una buena primera conversación?", reverso: "Dar lo que no hace falta o caer en un engaño.", apoyo: "evita errores: dar lo que no hace falta o caer en un engaño" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Proverbios 14:15, ¿qué hace el avisado?", reverso: "Mira bien sus pasos.", apoyo: "Mas el avisado mira bien sus pasos" },
              { frente: "¿Cómo es la compasión, según la lección?", reverso: "No es ingenua: pregunta, confirma y decide con cuidado.", apoyo: "La compasión no es ingenua: pregunta, confirma y decide con cuidado" },
              { frente: "Según 1 Tesalonicenses 5:14, ¿qué necesita cada persona?", reverso: "Algo distinto: aliento, sostén, paciencia y a veces una palabra firme.", apoyo: "Cada persona necesita algo distinto: aliento, sostén, paciencia y a veces una palabra firme" },
              { frente: "Muchas veces, ¿cuál es la mejor ayuda?", reverso: "Saber a dónde orientar a la persona.", apoyo: "muchas veces la mejor ayuda es saber a dónde orientar a la persona" },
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
            consigna: "Completa qué se hace antes de ayudar y por qué.",
            texto: "Antes de ayudar se [[escucha]], porque responder antes de oír es [[fatuidad]]; oír primero es la [[base]] de una buena ayuda.",
            distractores: ["juzga", "sabiduría", "enemiga"],
            errores: {
              juzga: "Antes de ayudar se escucha la historia de la persona, sin interrumpir y sin juzgar.",
              "sabiduría": "Responder antes de oír es fatuidad, no sabiduría.",
              enemiga: "Escuchar primero es la base de una buena ayuda.",
            },
            apoyo: "Antes de ayudar se escucha, porque responder antes de oír es fatuidad",
            ref: "Proverbios 18:13",
            explica: "Antes de ayudar se escucha: «Al que responde palabra antes de oír, Le es fatuidad y oprobio». Escuchar primero no es perder el tiempo: es la base de una buena ayuda.",
          },
          {
            consigna: "Completa lo que logra una buena primera conversación.",
            texto: "Una buena primera conversación muestra [[respeto]], ayuda a entender la [[necesidad]] de verdad y evita caer en un [[engaño]].",
            distractores: ["prisa", "culpa", "acierto"],
            errores: {
              prisa: "Una buena primera conversación muestra respeto.",
              culpa: "La conversación ayuda a entender la necesidad de verdad.",
              acierto: "La conversación evita errores, como caer en un engaño.",
            },
            apoyo: "Una buena primera conversación muestra respeto, ayuda a entender la necesidad de verdad y evita errores",
            ref: "Proverbios 18:13",
            explica: "Una buena primera conversación muestra respeto, ayuda a entender la necesidad de verdad y evita errores: dar lo que no hace falta o caer en un engaño.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es ingenuidad, desconfianza o prudencia? Lleva cada frase a su grupo.",
            grupos: ["La ingenuidad", "La desconfianza", "La prudencia"],
            frases: [
              { texto: "Lo cree todo y da sin preguntar", grupo: 0 },
              { texto: "Da efectivo al primero que llega", grupo: 0 },
              { texto: "Sospecha de todos y no ayuda a nadie", grupo: 1 },
              { texto: "Humilla con preguntas", grupo: 1 },
              { texto: "Escucha, confirma y ayuda con orden", grupo: 2 },
              { texto: "Paga la cuenta directamente", grupo: 2 },
              { texto: "Pregunta con respeto solo lo necesario", grupo: 2 },
            ],
            apoyo: "La ingenuidad lo cree todo y da sin preguntar. La desconfianza sospecha de todos y no ayuda a nadie. La prudencia escucha, confirma y ayuda con orden",
            ref: "Proverbios 14:15",
            explica: "La ingenuidad lo cree todo y da efectivo al primero que llega; la desconfianza sospecha de todos y humilla con preguntas; la prudencia escucha, confirma, paga la cuenta directamente y pregunta con respeto solo lo necesario.",
          },
          {
            consigna: "¿Qué muestra cada ejemplo: ingenuidad, desconfianza o prudencia? Lleva cada frase a su grupo.",
            grupos: ["Ingenuidad", "Desconfianza", "Prudencia"],
            frases: [
              { texto: "Le da dinero en efectivo a un desconocido sin preguntarle nada", grupo: 0 },
              { texto: "Cree toda la historia sin confirmar nada", grupo: 0 },
              { texto: "Piensa que todo el que pide ayuda está mintiendo", grupo: 1 },
              { texto: "Hace tantas preguntas que la madre se siente humillada", grupo: 1 },
              { texto: "Escucha la historia y confirma antes de decidir", grupo: 2 },
              { texto: "Pide el papel de la deuda con respeto y paga directamente", grupo: 2 },
              { texto: "Pregunta solo lo necesario para entender la necesidad", grupo: 2 },
            ],
            apoyo: "La desconfianza humilla con preguntas. La prudencia pregunta con respeto solo lo necesario",
            ref: "Proverbios 14:15",
            explica: "Dar efectivo sin preguntar y creerlo todo es ingenuidad; sospechar de todos y humillar con preguntas es desconfianza; escuchar, confirmar, pedir con respeto el papel de la deuda y pagar directamente es prudencia.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana del equipo te dice: La señora que entrevistamos contó algo que nos hace sospechar que su hija pequeña sufre abuso, pero nos pidió que no lo contemos.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la confidencialidad nunca tapa un abuso: se reporta de inmediato.", bien: true, explica: "La confidencialidad del equipo nunca tapa un abuso. En Texas, toda persona que sospecha que un menor sufre abuso o abandono debe reportarlo de inmediato." },
              { texto: "Que guardamos su secreto, porque todo lo que cuenta se queda en el equipo.", explica: "Lo que cuenta queda en el equipo, salvo lo que la ley manda reportar, como la sospecha de abuso de un menor." },
              { texto: "Que primero averigüemos nosotros si es verdad, y después decidimos.", explica: "No se espera a averiguar: en Texas, toda persona que sospecha que un menor sufre abuso o abandono debe reportarlo de inmediato." },
              { texto: "Que se lo contemos a toda la iglesia, para que todos oren por la niña.", explica: "Lo que cuenta queda en el equipo; la sospecha de abuso se reporta como pide la ley, a la línea 1-800-252-5400, o al 911 si hay peligro." },
            ],
            apoyo: "La confidencialidad del equipo nunca tapa un abuso",
            explica: "En Texas, toda persona que sospecha que un menor sufre abuso o abandono debe reportarlo de inmediato, y los profesionales, a más tardar en 24 horas, a la línea 1-800-252-5400 o al 911 si hay peligro.",
          },
          {
            caso: "Un hermano nuevo del equipo te dice: A la familia que vino hoy le prometí que la iglesia les va a pagar la renta de todo el año.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que hable con la familia y aclare lo que la iglesia puede hacer y lo que no.", bien: true, explica: "En la entrevista se explica con claridad lo que la iglesia puede hacer y lo que no, sin prometer lo que no se va a cumplir." },
              { texto: "Que está bien, porque prometer da esperanza, aunque después no se pueda cumplir.", explica: "No se promete lo que no se va a cumplir: se explica con claridad lo que la iglesia puede hacer y lo que no." },
              { texto: "Que no se preocupe: si el fondo no alcanza, la familia lo va a entender.", explica: "No se promete de más: se explica con claridad lo que la iglesia puede hacer y lo que no." },
              { texto: "Que desde ahora no les hable a las familias de ninguna ayuda posible.", explica: "Explicar con claridad lo que la iglesia puede hacer es parte de la primera entrevista." },
            ],
            apoyo: "Explicar con claridad lo que la iglesia puede hacer y lo que no, sin prometer lo que no se va a cumplir",
            explica: "La primera entrevista no promete de más: explica con claridad lo que la iglesia puede hacer y lo que no.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada necesidad con el recurso de la comunidad al que se orienta.",
            pares: [
              ["Comida", "El banco de alimentos y los programas de la ciudad"],
              ["Salud", "Las clínicas comunitarias"],
              ["Trabajo", "Las oficinas de empleo y las clases de oficios"],
              ["Crisis emocional", "La línea 988, y el 911 si hay peligro"],
              ["Abuso de un menor", "La línea 1-800-252-5400, o el 911 si hay peligro"],
            ],
            apoyo: "Muchas veces la mejor ayuda es orientar hacia los recursos de la comunidad",
            explica: "La comida, al banco de alimentos y los programas de la ciudad; la salud, a las clínicas comunitarias; el trabajo, a las oficinas de empleo; la crisis emocional, a la línea 988; y el abuso de un menor, a la línea 1-800-252-5400, o al 911 si hay peligro.",
          },
          {
            consigna: "Une cada caso con el lugar al que conviene orientar a la persona.",
            pares: [
              ["Un padre que perdió su trabajo", "Las oficinas de empleo y las clases de oficios"],
              ["Una madre a la que le cortaron la luz", "El 2-1-1, con los programas de la ciudad y del condado"],
              ["Un anciano que necesita ver a un médico", "Las clínicas comunitarias"],
              ["Un joven que está en una crisis emocional", "La línea 988, y el 911 si hay peligro"],
            ],
            apoyo: "En Texas, el 2-1-1 la conecta con esos programas",
            explica: "El trabajo, a las oficinas de empleo y las clases de oficios; la luz, al 2-1-1, que conecta con los programas de la ciudad y del condado; la salud, a las clínicas comunitarias; y la crisis emocional, a la línea 988, y al 911 si hay peligro.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Muchas veces la mejor ayuda es orientar hacia los recursos de la comunidad",
            ref: "1 Tesalonicenses 5:14",
            titulo: "La madre sin luz",
            relato: [
              "Una madre llega a la iglesia llorando: le cortaron la luz y tiene un bebé. No sabe que hay ayudas en la ciudad.",
              "Tú y otro miembro del equipo de misericordia la reciben.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo la reciben?",
                opciones: [
                  { texto: "Con calma: le ofrecemos algo de tomar y la escuchamos.", bien: true, explica: "Así se la recibe: con calma, ofreciéndole algo de tomar y escuchándola con dos del equipo." },
                  { texto: "Le pedimos enseguida el papel de la deuda, antes de escucharla.", explica: "El papel de la deuda se pide cuando haga falta y sin humillar; primero se la recibe con calma y se la escucha." },
                  { texto: "Le decimos que vuelva el domingo, cuando esté el pastor en la iglesia.", explica: "Antes de ayudar hay que escuchar: se la recibe con calma y se la escucha." },
                ],
                apoyo: "Paso 1, recibirla con calma, ofrecerle algo de tomar y escucharla con dos hermanas del equipo",
                explica: "Una buena primera conversación muestra respeto y ayuda a entender la necesidad de verdad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le preguntan?",
                opciones: [
                  { texto: "Qué pasó, quién vive con ella y qué ayudas tiene.", bien: true, explica: "Se le pregunta qué pasó, quién vive con ella y qué ayudas tiene: solo lo necesario, con respeto." },
                  { texto: "Por qué no pagó a tiempo y en qué gasta todo su dinero.", explica: "La desconfianza humilla con preguntas; la prudencia pregunta con respeto solo lo necesario." },
                  { texto: "Nada, porque cualquier pregunta la haría llorar todavía más.", explica: "La prudencia pregunta con respeto lo necesario: qué pasó, quién vive con ella y qué ayudas tiene." },
                ],
                apoyo: "Paso 2, preguntarle qué pasó, quién vive con ella y qué ayudas tiene",
                explica: "La prudencia pregunta con respeto solo lo necesario.",
              },
              {
                tipo: "situacion",
                pregunta: "El fondo de la iglesia puede pagar parte de la cuenta. ¿Cómo lo hacen?",
                opciones: [
                  { texto: "Pagando esa parte directamente a la compañía de la luz.", bien: true, explica: "Se ve con ella si el fondo puede pagar parte de la cuenta directamente a la compañía." },
                  { texto: "Dándole el efectivo a ella, para que vaya a pagar la cuenta.", explica: "La ingenuidad da efectivo al primero que llega; la prudencia paga la cuenta directamente." },
                  { texto: "Prometiéndole que la iglesia le pagará la luz todos los meses.", explica: "No se promete lo que no se va a cumplir: se explica con claridad lo que la iglesia puede hacer y lo que no." },
                ],
                apoyo: "Paso 3, ver con ella si el fondo de la iglesia puede pagar parte de la cuenta directamente a la compañía",
                explica: "La prudencia paga la cuenta directamente.",
              },
              {
                tipo: "situacion",
                pregunta: "¿A dónde la orientan para lo demás?",
                opciones: [
                  { texto: "A las ayudas de la comunidad: en Texas, el 2-1-1 la conecta.", bien: true, explica: "Se la orienta a las ayudas de la comunidad para los servicios y la comida; en Texas, el 2-1-1 la conecta con esos programas." },
                  { texto: "A ninguna parte, porque la iglesia sola tiene que resolverle todo.", explica: "Muchas veces la mejor ayuda es orientar hacia los recursos de la comunidad." },
                  { texto: "A pedirle dinero prestado a algún vecino hasta que termine el mes.", explica: "Para la renta o los servicios se orienta a los programas de la ciudad y del condado, por medio del 2-1-1." },
                ],
                apoyo: "Paso 4, orientarla a las ayudas de la comunidad para los servicios y la comida; en Texas, el 2-1-1 la conecta con esos programas",
                explica: "Muchas veces la mejor ayuda es orientar hacia los recursos de la comunidad: para la renta o los servicios, los programas de la ciudad y del condado, por medio del 2-1-1.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, llamarla al día siguiente para saber si ya tiene luz y orar por ella",
                clave: {
                  id: "pr-obra-social-2-5-a6-1",
                  tipo: "corta",
                  pregunta: "Ya la orientaron. ¿Qué hacen con su caso, y qué hacen al día siguiente?",
                  ideas: [
                    { id: "anotar", peso: 50, texto: "Anotan el caso con su permiso y guardan la confidencialidad.", formas: ["con su permiso", "confidencial*", "anot*", "registr*"] },
                    { id: "llamar", peso: 50, texto: "La llaman al día siguiente para saber si ya tiene luz, y oran por ella.", formas: ["la llam*", "llamarla", "llamar*", "si ya tiene luz", "orar* por ella", "ora* por ella", "oramos por ella", "orando por ella"] },
                  ],
                  modelo: "Anotamos el caso con su permiso y guardamos la confidencialidad. Al día siguiente la llamamos para saber si ya tiene luz, y oramos por ella.",
                },
              },
            ],
          },
          {
            apoyo: "Cada persona necesita algo distinto: aliento, sostén, paciencia y a veces una palabra firme",
            ref: "1 Tesalonicenses 5:14",
            titulo: "Sin trabajo y sin comida",
            relato: [
              "Un miércoles llega al templo un padre de familia: perdió su trabajo hace un mes y esta semana no tiene comida para sus hijos.",
              "Se le nota muy desanimado. Tú y otro miembro del equipo lo reciben.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezan la conversación?",
                opciones: [
                  { texto: "En un lugar tranquilo, saludándolo por su nombre y escuchándolo.", bien: true, explica: "Así se recibe a la persona: en un lugar tranquilo, con dos del equipo, saludándola por su nombre." },
                  { texto: "En el pasillo y rápido, para que no tenga que perder tiempo esperando.", explica: "Escuchar primero no es perder el tiempo: se lo recibe en un lugar tranquilo y se lo escucha." },
                  { texto: "Con un sermón sobre el trabajo, antes de oír lo que le pasó.", explica: "Responder antes de oír es fatuidad: primero se escucha su historia." },
                ],
                apoyo: "Recibir a la persona en un lugar tranquilo, con dos personas del equipo, y saludarla por su nombre",
                explica: "La primera entrevista recibe con respeto: en un lugar tranquilo, con dos personas del equipo, saludando por su nombre.",
              },
              {
                tipo: "situacion",
                pregunta: "Mientras habla, lo ven muy desanimado. ¿Qué necesita ahora de ustedes?",
                opciones: [
                  { texto: "Aliento y paciencia, como pide 1 Tesalonicenses 5:14.", bien: true, explica: "Pablo pide alentar a los de poco ánimo y ser pacientes para con todos." },
                  { texto: "Que le digan que su situación es su culpa, por no ahorrar antes.", explica: "Se escucha sin juzgar: a los de poco ánimo se los alienta." },
                  { texto: "Que lo apuren, porque hay otras personas esperando su turno.", explica: "Pablo pide ser pacientes para con todos." },
                ],
                apoyo: "Cada persona necesita algo distinto: aliento, sostén, paciencia y a veces una palabra firme",
                explica: "Pablo pide «que alentéis a los de poco ánimo, que sostengáis a los débiles, que seáis pacientes para con todos».",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hacen por la comida de esta semana?",
                opciones: [
                  { texto: "Le dan de la despensa y lo orientan al banco de alimentos.", bien: true, explica: "Para la comida, la iglesia tiene la despensa, y orienta al banco de alimentos y a los programas de la ciudad." },
                  { texto: "Le dan efectivo para que compre lo que quiera, sin preguntar más.", explica: "La ingenuidad da efectivo al primero que llega: la prudencia escucha, confirma y ayuda con orden." },
                  { texto: "Nada, porque la comida no es asunto de la iglesia sino del gobierno.", explica: "La iglesia ayuda con la despensa y las comidas en una crisis, y orienta al banco de alimentos." },
                ],
                apoyo: "La despensa y las comidas en una crisis",
                explica: "Para la comida, la iglesia tiene la despensa, y orienta al banco de alimentos y a los programas de la ciudad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y qué hacen por el trabajo?",
                opciones: [
                  { texto: "La bolsa de trabajo de los hermanos, y las oficinas de empleo.", bien: true, explica: "La iglesia tiene una bolsa de trabajo con los negocios de los hermanos, y orienta a las oficinas de empleo y a las clases de oficios." },
                  { texto: "Le prometen que la iglesia le va a conseguir un trabajo este mismo mes.", explica: "No se promete lo que no se va a cumplir: se explica con claridad lo que la iglesia puede hacer y lo que no." },
                  { texto: "Le dicen que eso ya no les toca, porque solo dan comida.", explica: "Para el trabajo, la iglesia tiene una bolsa de trabajo con los negocios de los hermanos, y orienta a las oficinas de empleo." },
                ],
                apoyo: "Una bolsa de trabajo con los negocios de los hermanos",
                explica: "La iglesia tiene una bolsa de trabajo con los negocios de los hermanos, y orienta a las oficinas de empleo y a las clases de oficios.",
              },
              {
                tipo: "explica",
                apoyo: "Guardar la confidencialidad: lo que cuenta queda en el equipo",
                clave: {
                  id: "pr-obra-social-2-5-a6-2",
                  tipo: "corta",
                  pregunta: "Antes de que se vaya, ¿qué le explican con claridad, y qué cuidan de lo que les contó?",
                  ideas: [
                    { id: "claridad", peso: 50, texto: "Lo que la iglesia puede hacer y lo que no, sin prometer lo que no se va a cumplir.", formas: ["puede hacer y lo que no", "lo que puede hacer", "lo que no puede", "sin prometer", "no prometer", "no prometemos", "no promete*", "sin promesas"] },
                    { id: "confidencialidad", peso: 50, texto: "Lo que contó queda en el equipo: se guarda la confidencialidad.", formas: ["confidencial*", "queda en el equipo", "se queda en el equipo", "no se (cuenta|dice)", "secreto", "privad*"] },
                  ],
                  modelo: "Le explicamos con claridad lo que la iglesia puede hacer y lo que no, sin prometer lo que no se va a cumplir. Y guardamos la confidencialidad: lo que contó queda en el equipo.",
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
            apoyo: "La primera entrevista recibe con respeto, escucha, pregunta lo necesario, guarda la confidencialidad y no promete de más",
            ref: "Proverbios 14:15",
            clave: {
              id: "pr-obra-social-2-5-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se hace una primera entrevista con respeto y sin ingenuidad?",
              ideas: [
                { id: "respeto", peso: 35, texto: "Se recibe a la persona en un lugar tranquilo, y se escucha su historia sin interrumpir y sin juzgar.", formas: ["lugar tranquilo", "por su nombre", "sin interrumpir", "sin juzgar", "escuch*"] },
                { id: "prudencia", peso: 35, texto: "Se pregunta lo necesario y se confirma: se pide el papel de la deuda sin humillar.", formas: ["lo necesario", "confirm*", "papel de la deuda", "sin humillar", "pregunt* con respeto", "verific*"] },
                { id: "confidencialidad", peso: 30, texto: "Se guarda la confidencialidad y no se promete de más.", formas: ["confidencial*", "no promet*", "sin prometer", "queda en el equipo"] },
              ],
              modelo: "Se recibe a la persona en un lugar tranquilo y se escucha su historia sin interrumpir y sin juzgar. Se pregunta con respeto solo lo necesario y se confirma, y se guarda la confidencialidad sin prometer de más.",
            },
          },
          {
            apoyo: "Guardar la confidencialidad: lo que cuenta queda en el equipo, salvo lo que la ley manda reportar, como la sospecha de abuso de un menor",
            clave: {
              id: "pr-obra-social-2-5-a7-2",
              tipo: "corta",
              pregunta: "¿Qué cuida la confidencialidad del equipo de misericordia, y cuál es su límite?",
              ideas: [
                { id: "equipo", peso: 50, texto: "Lo que la persona cuenta queda en el equipo.", formas: ["queda en el equipo", "se queda en el equipo", "dentro del equipo", "no se cuenta", "no se dice"] },
                { id: "abuso", peso: 50, texto: "Su límite es lo que la ley manda reportar, como la sospecha de abuso de un menor: la confidencialidad nunca tapa un abuso.", formas: ["la ley manda", "manda reportar", "salvo lo que", "menos lo que", "excepto (cuando|lo|si)", "nunca tapa", "no tapa", "abuso de un menor", "se report*", "(hay|debe|deben|tiene|tenemos) que report*", "report* de inmediato", "denunci*"] },
              ],
              errores: [
                { id: "tapar", texto: "La confidencialidad del equipo nunca tapa un abuso.", formas: ["tapa un abuso", "tapar un abuso", "callar un abuso", "callar el abuso", "no reportar*", "no meterse"], anula: "abuso" },
              ],
              modelo: "Cuida que lo que la persona cuenta quede en el equipo. Su límite es lo que la ley manda reportar, como la sospecha de abuso de un menor: la confidencialidad nunca tapa un abuso.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. El corazón del que sirve
    "obra-social-2-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué cansa el servicio de misericordia?", reverso: "Por las historias tristes, los pedidos que no terminan y los que no agradecen.", apoyo: "hay historias tristes, pedidos que no terminan y personas que no agradecen" },
              { frente: "Según Filipenses 2:3, ¿cómo estima a los demás el que sirve?", reverso: "Como superiores a él mismo.", apoyo: "estimando cada uno a los demás como superiores a él mismo" },
              { frente: "Según la lección, ¿dónde no se pone nunca el que sirve?", reverso: "Por encima del que recibe.", apoyo: "El que sirve no se pone por encima del que recibe" },
              { frente: "¿Para qué no se publica la ayuda?", reverso: "Para ganar fama.", apoyo: "La ayuda no se publica para ganar fama" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué necesita el corazón del que sirve para no cansarse de hacer el bien?", reverso: "Humildad, motivos limpios y descanso.", apoyo: "el corazón del que sirve necesita humildad, motivos limpios y descanso" },
              { frente: "Según Gálatas 6:9, ¿qué pasará a su tiempo si no desmayamos?", reverso: "Segaremos.", apoyo: "porque a su tiempo segaremos, si no desmayamos" },
              { frente: "¿Por qué se sirve con motivos limpios?", reverso: "Por amor a Dios y al prójimo, no por aplauso.", apoyo: "Servir con motivos limpios: por amor a Dios y al prójimo, no por aplauso" },
              { frente: "¿Qué hacía Jesús para orar?", reverso: "Se apartaba a lugares desiertos.", apoyo: "Jesús también se apartaba a lugares desiertos para orar" },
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
            consigna: "Jesús enseñó cómo dar la limosna. ¿Qué no debe saber tu izquierda? Toca las palabras que lo dicen.",
            texto: "cuando tú des limosna, no sepa tu izquierda [[lo que hace tu derecha]]",
            apoyo: "La ayuda no se publica para ganar fama",
            ref: "Mateo 6:3-4",
            explica: "Jesús enseñó: «cuando tú des limosna, no sepa tu izquierda lo que hace tu derecha». La ayuda no se publica para ganar fama, y se cuida la dignidad del que recibe.",
          },
          {
            consigna: "Pablo dice con qué actitud se hace todo y cómo se estima a los demás. Toca las palabras que lo dicen.",
            texto: "Nada hagáis por contienda o por vanagloria; antes bien con [[humildad]], estimando cada uno a los demás como [[superiores a él mismo]]",
            apoyo: "El que sirve no se pone por encima del que recibe",
            ref: "Filipenses 2:3-4",
            explica: "«Nada hagáis por contienda o por vanagloria; antes bien con humildad, estimando cada uno a los demás como superiores a él mismo». El que sirve no se pone por encima del que recibe.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven del equipo te dice: Voy a subir a las redes las fotos de las familias que recibieron despensa, con sus nombres, para que todos vean lo que hacemos.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la ayuda no se publica para ganar fama, y se cuida la dignidad de cada una.", bien: true, explica: "La ayuda no se publica para ganar fama: no se cuenta la historia de nadie ni se publica su foto sin permiso." },
              { texto: "Que está bien, porque así la iglesia se hace conocida en la ciudad y llegan más ofrendas.", explica: "Servir con motivos limpios es por amor a Dios y al prójimo, no por aplauso." },
              { texto: "Que las suba sin los nombres, aunque las familias no hayan dado permiso.", explica: "Se cuida la dignidad del que recibe: no se publica su foto sin permiso." },
              { texto: "Que las suba solo en el grupo de la iglesia, donde todos ya las conocen.", explica: "Tampoco en el grupo de la iglesia: se cuida la dignidad del que recibe, y no se publica su foto sin permiso." },
            ],
            apoyo: "Cuidar la dignidad del que recibe: no contar su historia ni publicar su foto sin permiso",
            ref: "Mateo 6:3-4",
            explica: "Jesús enseñó que la limosna se da en secreto: la ayuda no se publica para ganar fama, y se cuida la dignidad del que recibe.",
          },
          {
            caso: "Una hermana del equipo te dice: Ya que yo doy tanto, quiero que en el culto digan mi nombre cada vez que ayudo a alguien.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que servimos con humildad, por amor a Dios y al prójimo, no por aplauso.", bien: true, explica: "Servir con motivos limpios es por amor a Dios y al prójimo, no por aplauso: que no sepa tu izquierda lo que hace tu derecha." },
              { texto: "Que tiene razón, porque el que más da merece que todos lo sepan en el culto.", explica: "Nada se hace por vanagloria: el que sirve no busca aplauso, y no se pone por encima del que recibe." },
              { texto: "Que lo pida al pastor, y que digan también el nombre de los que recibieron.", explica: "Eso sería publicar la ayuda para ganar fama y no cuidar la dignidad del que recibe." },
              { texto: "Que ayude menos, para que nadie piense que ella da más que los demás.", explica: "No se trata de ayudar menos, sino de servir con motivos limpios: por amor a Dios y al prójimo, no por aplauso." },
            ],
            apoyo: "Servir con motivos limpios: por amor a Dios y al prójimo, no por aplauso",
            ref: "Filipenses 2:3-4",
            explica: "El que sirve lo hace con humildad, estimando a los demás como superiores a él mismo, y sin buscar aplauso.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un siervo cansado o un siervo renovado? Lleva cada frase a su grupo.",
            grupos: ["Siervo cansado", "Siervo renovado"],
            frases: [
              { texto: "Cree que todo depende de él", grupo: 0 },
              { texto: "Nunca dice que no", grupo: 0 },
              { texto: "Deja de orar porque no tiene tiempo", grupo: 0 },
              { texto: "Sabe que Dios es el que sostiene y da el fruto", grupo: 1 },
              { texto: "Sirve en lo que le toca y deja lo demás a otros", grupo: 1 },
              { texto: "Ora antes de servir, porque de ahí saca las fuerzas", grupo: 1 },
            ],
            apoyo: "Cansado: cree que todo depende de él. Renovado: sabe que Dios es el que sostiene y el que da el fruto",
            ref: "Gálatas 6:9",
            explica: "El siervo cansado cree que todo depende de él, nunca dice que no y deja de orar. El renovado sabe que Dios sostiene y da el fruto, sirve en lo que le toca y ora antes de servir.",
          },
          {
            consigna: "¿Es una señal del cansancio o una manera de prevenirlo? Lleva cada frase a su grupo.",
            grupos: ["Señal del cansancio", "Manera de prevenirlo"],
            frases: [
              { texto: "Irritación", grupo: 0 },
              { texto: "Tristeza", grupo: 0 },
              { texto: "Dejar de orar", grupo: 0 },
              { texto: "No querer ver a nadie", grupo: 0 },
              { texto: "Turnos y horarios", grupo: 1 },
              { texto: "Descansar y pedir ayuda", grupo: 1 },
              { texto: "Orar juntos como equipo", grupo: 1 },
              { texto: "Saber decir que no cuando algo no le toca a la iglesia", grupo: 1 },
            ],
            apoyo: "Reconocer las señales del cansancio: irritación, tristeza, dejar de orar o no querer ver a nadie",
            ref: "Lucas 5:16",
            explica: "Las señales del cansancio son la irritación, la tristeza, dejar de orar o no querer ver a nadie. Se previene con turnos y horarios, descanso, pedir ayuda, orar juntos y saber decir que no cuando algo no le toca a la iglesia.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el cansancio en el servicio: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Dejar de orar y no querer ver a nadie pueden ser señales del cansancio.", verdad: true, explica: "Las señales del cansancio son la irritación, la tristeza, dejar de orar o no querer ver a nadie.", apoyo: "Reconocer las señales del cansancio: irritación, tristeza, dejar de orar o no querer ver a nadie" },
              { texto: "El siervo fiel nunca dice que no, aunque algo no le toque.", verdad: false, explica: "Poner límites sanos incluye saber decir que no cuando algo no le toca a la iglesia; el cansado es el que nunca dice que no.", apoyo: "Poner límites sanos: horarios, turnos y saber decir que no cuando algo no le toca a la iglesia" },
              { texto: "Jesús también se apartaba a lugares desiertos para orar.", verdad: true, explica: "Descansar y pedir ayuda es parte de servir por largo tiempo: Jesús también se apartaba a lugares desiertos para orar.", apoyo: "Descansar y pedir ayuda: Jesús también se apartaba a lugares desiertos para orar", ref: "Lucas 5:16" },
            ],
          },
          {
            consigna: "Sobre cómo cuidar a los que cuidan: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Un equipo sano tiene turnos, descanso, oración juntos y alguien que pregunte cómo están.", verdad: true, explica: "Cuida a los que cuidan: así es un equipo de misericordia sano.", apoyo: "Un equipo de misericordia sano tiene turnos, descanso, oración juntos y alguien que pregunte cómo están" },
              { texto: "Si alguien del equipo habla de quitarse la vida, conviene esperar unos días a ver si se le pasa.", verdad: false, explica: "Se busca ayuda enseguida: la línea 988, o el 911 si hay peligro.", apoyo: "Si alguien del equipo muestra una tristeza profunda o habla de quitarse la vida, se busca ayuda enseguida: la línea 988, o el 911 si hay peligro" },
              { texto: "El que está cansado debe orar menos para tener más tiempo para servir.", verdad: false, explica: "El renovado ora antes de servir, porque de ahí saca las fuerzas; el cansado es el que deja de orar porque no tiene tiempo.", apoyo: "Cansado: deja de orar porque no tiene tiempo. Renovado: ora antes de servir, porque de ahí saca las fuerzas" },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Cuida a los que cuidan",
            ref: "Gálatas 6:9",
            situacion: "Ayudas al pastor a cuidar del equipo de misericordia. La hermana que lo coordina lleva tres años atendiendo pedidos casi todos los días; últimamente llora sin razón y ya no quiere contestar el teléfono.",
            escenas: [
              {
                id: "e1",
                narra: "El pastor te pregunta cómo empezar.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Que hable con ella con cariño, sin regaños, y la escuche.", valor: 2, explica: "Así se empieza: que el pastor hable con ella con cariño, sin regaños, y la escuche.", siguiente: "e2" },
                  { texto: "Que la regañe en la reunión, para que vuelva a contestar el teléfono.", valor: 0, explica: "No se la regaña: se habla con ella con cariño y se la escucha.", siguiente: "e1b" },
                  { texto: "Que le mande un mensaje para animarla a que siga adelante.", valor: 1, explica: "Animarla es bueno, pero primero conviene hablar con ella con cariño y escucharla.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Después de la reunión, ella se siente peor y dice que va a dejar todo.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pides al pastor que hable con ella con cariño y la escuche.", valor: 2, explica: "Cuida a los que cuidan: se habla con ella con cariño, sin regaños, y se la escucha.", siguiente: "e2" },
                  { texto: "Le dices que, si no aguanta, entonces el ministerio no es para ella.", valor: 0, explica: "Cuida a los que cuidan: se habla con ella con cariño, sin regaños.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ella reconoce que está agotada.",
                pregunta: "¿Qué hacen con su tarea?",
                opciones: [
                  { texto: "Le dan unas semanas de descanso mientras otros cubren su tarea.", valor: 2, explica: "Se le dan unas semanas de descanso mientras otros cubren su tarea." },
                  { texto: "Le piden que siga igual, porque nadie más sabe hacer lo que ella hace.", valor: 0, explica: "El cansado cree que todo depende de él; el descanso es parte de servir por largo tiempo." },
                  { texto: "Le quitan la mitad de los pedidos, pero sin darle ningún descanso.", valor: 1, explica: "Aliviar la carga ayuda, pero ella necesita unas semanas de descanso mientras otros cubren su tarea." },
                ],
              },
              {
                id: "e3",
                narra: "Cuando vuelve, quieren que no le pase otra vez.",
                pregunta: "¿Qué cambian en el equipo?",
                opciones: [
                  { texto: "Turnos de teléfono, más hermanos, un horario y un día libre por semana.", valor: 2, explica: "Se reparte la carga con un turno de teléfono por día y más hermanos, y se ponen límites claros: un horario para atender y un día libre por semana." },
                  { texto: "Nada, porque ya descansó y ahora puede volver a atender todo, todos los días.", valor: 0, explica: "El que nunca dice que no se cansa: se ponen turnos, un horario y un día libre por semana." },
                  { texto: "Le dan un día libre por semana, pero ella sigue sola en el teléfono.", valor: 1, explica: "El día libre ayuda, pero también se reparte la carga: un turno de teléfono por día y más hermanos en el equipo." },
                ],
              },
            ],
          },
          {
            apoyo: "Sirvo con humildad y cuido mis fuerzas para seguir sirviendo",
            ref: "Gálatas 6:9",
            situacion: "Llevas dos años en el equipo de misericordia y sirves casi todos los días. Últimamente te irritas con facilidad y ya casi no oras.",
            escenas: [
              {
                id: "e1",
                narra: "Notas que algo no anda bien en ti.",
                pregunta: "¿Qué piensas?",
                opciones: [
                  { texto: "Que pueden ser señales del cansancio, y que debo hacer algo.", valor: 2, explica: "La irritación y dejar de orar son señales del cansancio.", siguiente: "e2" },
                  { texto: "Que es normal, y que basta con esforzarme todavía un poco más.", valor: 0, explica: "El cansado cree que todo depende de él; la irritación y dejar de orar son señales del cansancio.", siguiente: "e1b" },
                  { texto: "Que estoy un poco cansado, pero que ya se me pasará solo.", valor: 1, explica: "Reconocer el cansancio es el primer paso, pero hace falta descansar y pedir ayuda.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Pasan las semanas y ya no quieres ver a nadie.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Reconoces que estás cansado y le pides ayuda al equipo.", valor: 2, explica: "Descansar y pedir ayuda: Jesús también se apartaba a lugares desiertos para orar.", siguiente: "e2" },
                  { texto: "Sigues igual, porque si tú paras nadie va a atender los pedidos.", valor: 0, explica: "El cansado cree que todo depende de él; el renovado sabe que Dios es el que sostiene.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Te sientas a hacer un plan para servir por largo tiempo.",
                pregunta: "¿Qué pones primero?",
                opciones: [
                  { texto: "Límites sanos: un horario, turnos y saber decir que no.", valor: 2, explica: "Poner límites sanos: horarios, turnos y saber decir que no cuando algo no le toca a la iglesia." },
                  { texto: "Atender cualquier pedido a cualquier hora, para no fallarle a nadie.", valor: 0, explica: "El cansado nunca dice que no; el renovado sirve en lo que le toca y deja lo demás a otros." },
                  { texto: "Un día libre al mes, y todo lo demás igual que ahora.", valor: 1, explica: "Descansar ayuda, pero también hacen falta un horario, turnos y saber decir que no." },
                ],
              },
              {
                id: "e3",
                narra: "También quieres cuidar tu corazón.",
                pregunta: "¿Qué más pones en tu plan?",
                opciones: [
                  { texto: "Orar antes de servir y servir con alegría, sin buscar aplauso.", valor: 2, explica: "El renovado ora antes de servir, porque de ahí saca las fuerzas, y el que hace misericordia la hace con alegría." },
                  { texto: "Dejar la oración para cuando tengas más tiempo libre en la semana.", valor: 0, explica: "El cansado deja de orar porque no tiene tiempo." },
                  { texto: "Servir con alegría, aunque sigas sin tiempo para orar con calma.", valor: 1, explica: "La alegría es parte del plan, pero el renovado ora antes de servir, porque de ahí saca las fuerzas." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Para servir por largo tiempo hace falta cuidar la dignidad del que recibe, poner límites sanos, descansar, orar y pedir ayuda",
            ref: "Gálatas 6:9",
            clave: {
              id: "pr-obra-social-2-6-a7-1",
              tipo: "corta",
              pregunta: "Haz tu plan para servir con alegría por largo tiempo: ¿qué límite sano vas a poner y cómo vas a cuidar tus fuerzas?",
              ideas: [
                { id: "limites", peso: 40, texto: "Un límite sano: un horario, turnos y saber decir que no cuando algo no le toca a la iglesia.", formas: ["horario*", "turno*", "decir que no", "dia libre", "dias libres", "no le toca", "no me toca"] },
                { id: "descanso", peso: 30, texto: "Descansar y pedir ayuda.", formas: ["descans*", "pedir ayuda", "pido ayuda", "pedire ayuda", "pedirle ayuda", "apart*"] },
                { id: "orar", peso: 30, texto: "Orar antes de servir, porque de ahí salen las fuerzas.", formas: ["orar*", "orando", "oracion", "(oro|oramos|ore|oremos)", "con dios"] },
              ],
              errores: [
                { id: "sin-orar", texto: "El cansado deja de orar porque no tiene tiempo; el renovado ora antes de servir.", formas: ["dejar de orar", "dejare de orar", "deje de orar", "orar menos", "sin orar"], anula: "orar" },
              ],
              modelo: "Voy a poner un horario para atender y un día libre por semana, y diré que no a lo que no le toca a la iglesia. Voy a descansar, pedir ayuda cuando la necesite y orar antes de servir.",
            },
          },
          {
            apoyo: "Cuida a los que cuidan",
            ref: "Gálatas 6:9",
            clave: {
              id: "pr-obra-social-2-6-a7-2",
              tipo: "corta",
              pregunta: "La coordinadora de la misericordia llora sin razón y ya no quiere contestar el teléfono. ¿Qué plan harías para cuidarla y que pueda seguir sirviendo?",
              ideas: [
                { id: "escuchar", peso: 30, texto: "Hablar con ella con cariño, sin regaños, y escucharla.", formas: ["con carino", "sin regan*", "escuch*", "hablar con ella", "hable con ella"] },
                { id: "descanso", peso: 35, texto: "Darle unas semanas de descanso mientras otros cubren su tarea, y repartir la carga.", formas: ["descans*", "otros cubr*", "cubr* su tarea", "repart*", "turno*", "mas hermanos"] },
                { id: "limites", peso: 35, texto: "Ponerle límites claros: un horario y un día libre por semana, y animarla a cuidar su vida con Dios.", formas: ["horario*", "dia libre", "limite*", "su vida con dios", "consejero", "reconoc* (su|en) (servicio|publico)"] },
              ],
              modelo: "Primero, que el pastor hable con ella con cariño y la escuche. Le daría unas semanas de descanso mientras otros cubren su tarea, y después turnos, un horario y un día libre por semana.",
            },
          },
        ],
      },
    ],
  },
};
