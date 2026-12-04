/**
 * Las prácticas de la materia `juventud-3` (especialidad Juventud): la consejería juvenil. Hechas solo con lo que dice
 * cada lección (server/academia/contenido/juventud-3.ts), con la guía de docs/academia-practicas.md.
 *
 * Quien aconseja es el líder o el consejero de jóvenes de la iglesia. En las crisis (el riesgo de hacerse daño o de
 * suicidio, el abuso, la violencia) las buenas opciones son las de la lección: tomarlo en serio, la seguridad primero,
 * no prometer el secreto, avisar a los padres o a quien corresponde, reportar y derivar sin dejar solo al joven, sin
 * detalles crudos. Los números y los plazos van como los dice la lección: el 988, el 911, la línea de Texas
 * 1-800-252-5400 (de inmediato; los profesionales, a más tardar en 24 horas) y SAMHSA, 1-800-662-4357. No repite las
 * actividades de Cuidado y consejería básica (n3-consejeria-basica.ts).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_JUVENTUD_3: PracticasMateria = {
  materia: "juventud-3",
  mision: {
    titulo: "Aguas profundas: el equipo de consejería juvenil",
    intro:
      "Tu pastor te pidió formar el equipo de consejería del ministerio juvenil. Vas a acompañar a jóvenes con luchas de todo tipo: unos solo necesitan que alguien los escuche, otros viven con ansiedad o con una tristeza que no se va, otros pelean con sus padres, tienen un noviazgo que les hace daño o una adicción, y alguno puede estar en peligro. Repasa las seis lecciones para saber escuchar, actuar a tiempo, reportar cuando la ley lo pide y derivar sin dejar solo a nadie.",
    cierre:
      "Ya puedes acompañar a los jóvenes como un consejero entendido: escuchar primero y preguntar para que cuenten, tomar en serio las señales y buscar ayuda a tiempo con el 988 o el 911, ayudar a las familias sin tomar partido, hablar con verdad y con gracia del noviazgo y de las adicciones, reportar el abuso como pide la ley en Texas y derivar sin dejar solo a nadie. Saber cuándo derivar también es amor.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El consejero de jóvenes
    "juventud-3-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué necesita el adulto de la iglesia que escucha a un joven, aunque no sea psicólogo?", reverso: "Saber escuchar, conocer la Palabra y saber cuándo buscar más ayuda.", apoyo: "necesita saber escuchar, conocer la Palabra y saber cuándo buscar más ayuda" },
              { frente: "Según Proverbios 20:5, ¿cómo es el consejo en el corazón del hombre?", reverso: "Como aguas profundas, y el hombre entendido lo alcanzará.", apoyo: "«Como aguas profundas es el consejo en el corazón del hombre; Mas el hombre entendido lo alcanzará»" },
              { frente: "¿Con qué saca el consejero lo que un joven siente en lo profundo?", reverso: "Con paciencia.", apoyo: "Lo que un joven siente muchas veces está en lo profundo, y el consejero lo saca con paciencia" },
              { frente: "Al aconsejar, ¿mira el consejero desde arriba?", reverso: "No: camina al lado.", apoyo: "El consejero no mira desde arriba: camina al lado" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué hace el consejero de la iglesia?", reverso: "Acompaña con la Palabra, escucha, ora y orienta.", apoyo: "El consejero de la iglesia acompaña con la Palabra, escucha, ora y orienta" },
              { frente: "¿Es aconsejar solo tarea de expertos?", reverso: "No: los creyentes pueden amonestarse los unos a los otros.", apoyo: "Aconsejar no es solo tarea de expertos" },
              { frente: "¿Con qué espíritu pide Pablo ayudar al que lo necesita?", reverso: "Con espíritu de mansedumbre, considerándose a sí mismo.", apoyo: "Pablo pide ayudar «con espíritu de mansedumbre, considerándote a ti mismo»" },
              { frente: "¿Cuál es la meta de esta materia para el consejero?", reverso: "Que sepa acompañar bien y sepa a tiempo cuándo y a quién derivar.", apoyo: "Su meta es que el consejero sepa acompañar bien y sepa a tiempo cuándo y a quién derivar" },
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
            consigna: "Une a cada uno con lo que hace, según la lección.",
            pares: [
              ["El consejero de la iglesia", "Acompaña con la Palabra, escucha, ora y orienta"],
              ["El psicólogo o el consejero profesional", "Evalúa y trata con terapia los problemas emocionales"],
              ["El psiquiatra", "Es un médico que diagnostica y puede recetar medicinas"],
              ["El médico de familia", "Revisa la salud del cuerpo, que también afecta el ánimo"],
            ],
            apoyo: "El consejero de la iglesia acompaña con la Palabra, escucha, ora y orienta",
            explica: "El consejero de la iglesia acompaña con la Palabra, escucha, ora y orienta; el psicólogo o el consejero profesional trata con terapia los problemas emocionales; el psiquiatra es un médico que diagnostica y puede recetar medicinas; y el médico de familia revisa la salud del cuerpo.",
          },
          {
            consigna: "¿Quién atiende cada necesidad de un joven? Une cada necesidad con quien la atiende.",
            pares: [
              ["Necesita que alguien lo escuche, ore con él y lo oriente", "El consejero de la iglesia"],
              ["Necesita terapia para un problema emocional", "El psicólogo o el consejero profesional"],
              ["Puede necesitar un diagnóstico y medicinas para su ánimo", "El psiquiatra"],
              ["Hay que revisar su cuerpo, que también afecta el ánimo", "El médico de familia"],
            ],
            apoyo: "El médico de familia revisa la salud del cuerpo, que también afecta el ánimo",
            explica: "Cada uno tiene su lugar: el consejero de la iglesia escucha, ora y orienta; el psicólogo trata con terapia; el psiquiatra diagnostica y puede recetar medicinas; y el médico de familia revisa el cuerpo, que también afecta el ánimo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Según Proverbios 20:5, ¿cómo es el consejo en el corazón del hombre, y quién lo alcanza? Toca las palabras que lo dicen.",
            texto: "Como [[aguas profundas]] es el consejo en el corazón del hombre; Mas [[el hombre entendido]] lo alcanzará",
            ref: "Proverbios 20:5",
            apoyo: "Lo que un joven siente muchas veces está en lo profundo, y el consejero lo saca con paciencia",
            explica: "El consejo en el corazón es como aguas profundas, y el hombre entendido lo alcanzará: el consejero saca con paciencia lo que el joven siente en lo profundo.",
          },
          {
            consigna: "Según Romanos 15:14, ¿qué pueden hacer los creyentes unos con otros? Toca las palabras que lo dicen.",
            texto: "llenos de bondad, llenos de todo conocimiento, de tal manera que podéis [[amonestaros los unos a los otros]]",
            ref: "Romanos 15:14",
            apoyo: "Aconsejar no es solo tarea de expertos",
            explica: "Pablo confía en que los creyentes pueden ayudarse: pueden amonestarse los unos a los otros. Aconsejar no es solo tarea de expertos.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Qué cambio de la adolescencia se ve en cada caso? Lleva cada frase a su grupo.",
            grupos: ["Cambios en el cuerpo", "Emociones intensas", "El peso del grupo de amigos"],
            frases: [
              { texto: "Le da vergüenza cómo está cambiando su cuerpo", grupo: 0 },
              { texto: "Se compara todo el tiempo con el cuerpo de otros", grupo: 0 },
              { texto: "Pasa de la risa al llanto en la misma tarde", grupo: 1 },
              { texto: "Siente todo con mucha fuerza y cambia rápido de ánimo", grupo: 1 },
              { texto: "Hace lo que hacen todos para no quedar afuera", grupo: 2 },
              { texto: "Le da miedo que sus amigos lo dejen de lado", grupo: 2 },
              { texto: "Lo que digan sus amigos pesa más que todo", grupo: 2 },
            ],
            apoyo: "Describir los cambios de la adolescencia que el consejero debe conocer",
            explica: "Los cambios en el cuerpo a veces traen vergüenza o comparación; las emociones son más intensas y cambian rápido; y el grupo de amigos pesa mucho: la presión y el miedo a quedar afuera.",
          },
          {
            consigna: "¿Qué muestra cada joven: la pregunta por su identidad o que decide sin medir las consecuencias? Lleva cada frase a su grupo.",
            grupos: ["La pregunta por la identidad", "Decidir sin medir las consecuencias"],
            frases: [
              { texto: "Se pregunta quién es de verdad", grupo: 0 },
              { texto: "Duda de qué cree y por qué lo cree", grupo: 0 },
              { texto: "No sabe qué va a hacer con su vida", grupo: 0 },
              { texto: "Gastó todo su dinero sin pensar en después", grupo: 1 },
              { texto: "Aceptó un reto peligroso sin pensarlo dos veces", grupo: 1 },
              { texto: "Le cuesta frenar un impulso y planear", grupo: 1 },
            ],
            apoyo: "La pregunta por la identidad: quién soy, qué creo y qué voy a hacer",
            explica: "La pregunta por la identidad es quién soy, qué creo y qué voy a hacer. Y como la parte del cerebro que frena los impulsos y planea sigue madurando hasta pasados los veinte años, a veces deciden sin medir las consecuencias.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la adolescencia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En la adolescencia, las emociones son más intensas y cambian rápido.", verdad: true, explica: "Es uno de los cambios que el consejero debe conocer: emociones más intensas y que cambian rápido.", apoyo: "Emociones más intensas y que cambian rápido" },
              { texto: "La parte del cerebro que frena los impulsos termina de madurar a los doce años.", verdad: false, explica: "Sigue madurando hasta pasados los veinte años; por eso los jóvenes a veces deciden sin medir las consecuencias.", apoyo: "La parte del cerebro que ayuda a frenar los impulsos y a planear sigue madurando hasta pasados los veinte años" },
              { texto: "Los cambios en el cuerpo a veces traen vergüenza o comparación.", verdad: true, explica: "Así lo dice la lección: los cambios en el cuerpo a veces traen vergüenza o comparación.", apoyo: "Cambios en el cuerpo, que a veces traen vergüenza o comparación" },
            ],
          },
          {
            consigna: "Sobre lo que viven los jóvenes: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En la adolescencia, el grupo de amigos casi no pesa.", verdad: false, explica: "El grupo de amigos pesa mucho: la presión y el miedo a quedar afuera.", apoyo: "El grupo de amigos pesa mucho: la presión y el miedo a quedar afuera" },
              { texto: "Los jóvenes se preguntan quiénes son, qué creen y qué van a hacer.", verdad: true, explica: "Es la pregunta por la identidad: quién soy, qué creo y qué voy a hacer.", apoyo: "La pregunta por la identidad: quién soy, qué creo y qué voy a hacer" },
              { texto: "Como su cerebro sigue madurando, a veces deciden sin medir las consecuencias.", verdad: true, explica: "La parte del cerebro que frena los impulsos y planea sigue madurando hasta pasados los veinte años.", apoyo: "por eso los jóvenes a veces deciden sin medir las consecuencias" },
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
            apoyo: "Decidir qué tipo de ayuda necesita un joven: una conversación, un acompañamiento o una derivación",
            situacion: "Eres líder de jóvenes. Después del culto del viernes, Andrés, de 15 años, se queda a hablar contigo, y lo acompañas durante varias semanas.",
            escenas: [
              {
                id: "e1",
                narra: "Andrés está triste porque su equipo perdió la final del torneo.",
                pregunta: "¿Qué ayuda necesita hoy?",
                opciones: [
                  { texto: "Una conversación: lo escuchas, oras con él y lo animas.", valor: 2, explica: "Un joven triste porque perdió un partido: con escucharlo, orar y animarlo, suele bastar.", siguiente: "e2" },
                  { texto: "Un plan de varias semanas, con reuniones fijas para hablar del partido.", valor: 1, explica: "Acompañar no está mal, pero por un partido perdido, con escucharlo, orar y animarlo, suele bastar.", siguiente: "e2" },
                  { texto: "Una derivación: le buscas hoy mismo un psicólogo que lo atienda.", valor: 0, explica: "Por un partido perdido no hace falta derivar: con escucharlo, orar y animarlo, suele bastar.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Andrés te mira extrañado: solo quería que alguien lo escuchara.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo escuchas, oras con él y lo animas antes de que se vaya.", valor: 2, explica: "Es una conversación: con escucharlo, orar y animarlo, suele bastar.", siguiente: "e2" },
                  { texto: "Insistes en que vea a un profesional, por si acaso es algo más grave.", valor: 0, explica: "La derivación es para otras señales: hablar de morir, hacerse daño, dejar de comer, consumir drogas o contar un abuso.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un mes después, Andrés te cuenta que pelea con sus padres casi todos los días.",
                pregunta: "¿Qué ayuda necesita ahora?",
                opciones: [
                  { texto: "Un acompañamiento: varias conversaciones y un plan.", valor: 2, explica: "Las peleas seguidas con sus padres piden un acompañamiento: varias conversaciones y un plan." },
                  { texto: "Una sola conversación y un versículo para la semana.", valor: 1, explica: "Una conversación ayuda, pero las peleas seguidas con los padres piden varias conversaciones y un plan." },
                  { texto: "Nada especial: es normal que los jóvenes peleen con sus padres.", valor: 0, explica: "Las peleas seguidas con sus padres no se dejan pasar: piden un acompañamiento." },
                ],
              },
              {
                id: "e3",
                narra: "Semanas después, Andrés te dice que casi dejó de comer y que a veces se hace daño.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Sigues a su lado, buscas ayuda profesional y avisas a quien corresponde.", valor: 2, explica: "Es una derivación: además de acompañarlo, se busca ayuda profesional y se avisa a quien corresponde." },
                  { texto: "Lo sigues viendo tú solo cada semana, sin contarle nada de esto a nadie más.", valor: 0, explica: "Si un joven se hace daño o deja de comer, no se lo guarda uno solo: se busca ayuda profesional y se avisa a quien corresponde." },
                  { texto: "Le buscas un psicólogo y ya no te reúnes más con él.", valor: 1, explica: "Buscar ayuda profesional está bien, pero se hace además de acompañarlo, no en lugar de hacerlo." },
                ],
              },
            ],
          },
          {
            apoyo: "Un acompañamiento: un joven tiene peleas seguidas con sus padres o una lucha con un pecado; necesita varias conversaciones y un plan",
            situacion: "Eres líder de jóvenes. Durante el año acompañas a Camila, de 16 años, que te busca cuando algo le pesa.",
            escenas: [
              {
                id: "e1",
                narra: "Camila te cuenta que tiene una lucha con un pecado que vuelve una y otra vez.",
                pregunta: "¿Qué ayuda necesita?",
                opciones: [
                  { texto: "Un acompañamiento: varias conversaciones y un plan.", valor: 2, explica: "Una lucha con un pecado pide un acompañamiento: varias conversaciones y un plan." },
                  { texto: "Una conversación hoy, y ver después si hace falta algo más.", valor: 1, explica: "Escucharla hoy está bien, pero una lucha con un pecado necesita varias conversaciones y un plan." },
                  { texto: "Una derivación: un psiquiatra que le recete una medicina.", valor: 0, explica: "Una lucha con un pecado no pide derivar: pide un acompañamiento con varias conversaciones y un plan." },
                ],
              },
              {
                id: "e2",
                narra: "Otra noche, Camila llega triste porque peleó con su mejor amiga.",
                pregunta: "¿Qué ayuda necesita esta vez?",
                opciones: [
                  { texto: "Una conversación: la escuchas, oras con ella y la animas.", valor: 2, explica: "Una pelea con una amiga: con escucharla, orar y animarla, suele bastar." },
                  { texto: "Un plan de varias semanas para arreglar esa amistad.", valor: 1, explica: "No hace falta tanto: con escucharla, orar y animarla, suele bastar." },
                  { texto: "Nada especial: le dices que ya se le pasará y cambias de tema.", valor: 0, explica: "Su tristeza merece una conversación: escucharla, orar y animarla." },
                ],
              },
              {
                id: "e3",
                narra: "Meses después, Camila te cuenta que desde hace un tiempo consume drogas los fines de semana.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "La acompañas, buscan ayuda profesional y avisas a quien corresponde.", valor: 2, explica: "Consumir drogas pide una derivación: además de acompañarla, se busca ayuda profesional y se avisa a quien corresponde." },
                  { texto: "Oras con ella y le pides que lo deje sola, sin contarle esto a nadie más.", valor: 0, explica: "Si un joven consume drogas, no se resuelve a solas: se busca ayuda profesional y se avisa a quien corresponde." },
                  { texto: "Le das el nombre de un profesional y te despides de ella.", valor: 1, explica: "Buscar ayuda profesional está bien, pero se hace además de acompañarla." },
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
            apoyo: "El consejero de la iglesia acompaña con la Palabra, escucha, ora y orienta",
            clave: {
              id: "pr-juventud-3-1-a7-1",
              tipo: "corta",
              pregunta: "¿En qué se distingue el consejero de jóvenes de la iglesia del psicólogo, y qué hace cuando un caso lo supera?",
              ideas: [
                { id: "iglesia", peso: 40, texto: "El consejero de la iglesia acompaña con la Palabra, escucha, ora y orienta.", formas: ["con la palabra", "con la biblia", "palabra de dios", "orienta*", "escuch* or*", "acompan* or*"] },
                { id: "terapia", peso: 30, texto: "El psicólogo o el consejero profesional evalúa y trata con terapia los problemas emocionales.", formas: ["terapia*", "evalu*", "trat* (los|sus) problemas", "problemas emocionales"] },
                { id: "derivar", peso: 30, texto: "No reemplaza la atención profesional: sabe a tiempo cuándo y a quién derivar.", formas: ["deriv*", "no (reemplaza|sustituye)", "junto con (los|el|un)", "busc* (mas|otra) ayuda", "ayuda profesional", "trabaj* junto"] },
              ],
              errores: [
                { id: "mismo", texto: "El consejero de la iglesia no es un psicólogo: acompaña con la Palabra, y el psicólogo trata con terapia.", formas: ["(es|son) lo mismo", "consejero (hace|da|ofrece) terapia", "(reemplaza|sustituye) al psicologo"], anula: "terapia" },
              ],
              modelo: "El consejero de la iglesia acompaña con la Palabra, escucha, ora y orienta. El psicólogo evalúa y trata con terapia los problemas emocionales. El consejero no lo reemplaza: sabe a tiempo cuándo y a quién derivar.",
            },
          },
          {
            apoyo: "Aconsejar no es solo tarea de expertos",
            ref: "Romanos 15:14",
            clave: {
              id: "pr-juventud-3-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que aconsejar a los jóvenes es solo tarea de psicólogos. ¿Qué le respondes con la lección?",
              ideas: [
                { id: "todos", peso: 40, texto: "Aconsejar no es solo tarea de expertos: los creyentes pueden amonestarse los unos a los otros (Romanos 15:14).", formas: ["no es solo (tarea|trabajo|cosa)", "amonest*", "los unos a los otros", "unos a otros", "todos los creyentes", "los creyentes pueden", "romanos 15", "(pueden|podemos) aconsejar*"] },
                { id: "lado", peso: 30, texto: "El consejero escucha, conoce la Palabra y camina al lado, con mansedumbre.", formas: ["camin* al lado", "al lado", "mansedumbre", "conoc* la (palabra|biblia)", "sabe* escuchar", "escuch*"] },
                { id: "ayuda", peso: 30, texto: "Sabe cuándo buscar más ayuda: deriva a tiempo y trabaja junto con los profesionales.", formas: ["deriv*", "busc* (mas|otra) ayuda", "mas ayuda", "junto con (los|el|un)", "ayuda profesional", "cuando buscar"] },
              ],
              errores: [
                { id: "solo-psicologos", texto: "Aconsejar no es solo tarea de expertos: los creyentes pueden amonestarse los unos a los otros.", formas: ["solo (los|el) psicolog*", "(tiene|tienes) razon", "solo (tarea|trabajo) de (expertos|psicologos)"], anula: "todos" },
              ],
              modelo: "Le respondo que aconsejar no es solo tarea de expertos: Romanos 15:14 dice que los creyentes pueden amonestarse los unos a los otros. El consejero escucha, conoce la Palabra y camina al lado, y sabe cuándo buscar más ayuda.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Escuchar y acompañar paso a paso
    "juventud-3-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hace el joven cuando un adulto le responde antes de que termine de hablar?", reverso: "Se da cuenta, y deja de contar.", apoyo: "El joven se da cuenta, y deja de contar" },
              { frente: "¿Qué gana el que escucha bien?", reverso: "El derecho de hablar después.", apoyo: "El que escucha bien gana el derecho de hablar después" },
              { frente: "¿Cómo llama la lección a Santiago 1:19 para el consejero?", reverso: "La regla de oro del consejero.", apoyo: "Es la regla de oro del consejero" },
              { frente: "Camino a Emaús, ¿qué hizo Jesús antes de preguntarles nada?", reverso: "Se acercó y caminó con ellos.", apoyo: "Camino a Emaús, Jesús «se acercó, y caminaba con ellos»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Sabía Jesús por qué estaban tristes los de Emaús?", reverso: "Sí: sabía la respuesta, pero los dejó contar.", apoyo: "Jesús sabía la respuesta, pero los dejó contar" },
              { frente: "¿Qué ayudan a hacer las preguntas abiertas?", reverso: "Que el joven cuente lo que le pasa.", apoyo: "Las preguntas abiertas ayudan al joven a contar lo que le pasa" },
              { frente: "¿Qué anotas después de cada conversación?", reverso: "Lo que acordaron y la fecha.", apoyo: "Anota después de cada conversación lo que acordaron y la fecha" },
              { frente: "¿Para qué guardas esas notas en un lugar seguro?", reverso: "Para que el seguimiento no dependa de tu memoria.", apoyo: "Así el seguimiento no depende de tu memoria" },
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
            consigna: "Completa lo que gana el consejero que sabe escuchar.",
            texto: "El que escucha bien gana el [[derecho]] de hablar [[después]].",
            distractores: ["miedo", "primero"],
            errores: {
              miedo: "El que escucha bien gana el derecho de hablar.",
              primero: "El que escucha bien gana el derecho de hablar después, no primero.",
            },
            apoyo: "El que escucha bien gana el derecho de hablar después",
            ref: "Santiago 1:19",
            explica: "Muchos adultos responden antes de que el joven termine, y el joven deja de contar. El que escucha bien gana el derecho de hablar después.",
          },
          {
            consigna: "Completa lo que hizo Jesús con los de Emaús.",
            texto: "Camino a Emaús, Jesús [[sabía]] la respuesta, pero les preguntó y los dejó [[contar]].",
            distractores: ["ignoraba", "callar"],
            errores: {
              ignoraba: "Jesús sabía la respuesta, pero les preguntó por qué estaban tristes.",
              callar: "Jesús los dejó contar lo que les pasaba.",
            },
            apoyo: "Jesús sabía la respuesta, pero los dejó contar",
            ref: "Lucas 24:15-17",
            explica: "Jesús se acercó, caminó con ellos y les preguntó por qué estaban tristes. Sabía la respuesta, pero los dejó contar: escuchar es la primera tarea del consejero.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿La pregunta abre la conversación o la cierra? Lleva cada frase a su grupo.",
            grupos: ["Abre la conversación", "Cierra la conversación"],
            frases: [
              { texto: "¿Cómo te fue esta semana?", grupo: 0 },
              { texto: "¿Qué pasó antes de que eso pasara?", grupo: 0 },
              { texto: "¿Cómo te sentiste después?", grupo: 0 },
              { texto: "¿Qué te cuesta más de perdonarlo?", grupo: 0 },
              { texto: "¿Estás bien?", grupo: 1 },
              { texto: "¿Por qué hiciste eso?", grupo: 1 },
              { texto: "¿No sabes que eso es pecado?", grupo: 1 },
              { texto: "Tienes que perdonarlo.", grupo: 1 },
            ],
            apoyo: "Preguntas que cierran y preguntas que abren",
            explica: "Las preguntas que abren, como ¿cómo te fue esta semana? o ¿cómo te sentiste después?, ayudan al joven a contar; ¿estás bien?, ¿por qué hiciste eso?, ¿no sabes que eso es pecado? o tienes que perdonarlo cierran la conversación.",
          },
          {
            consigna: "Un joven te cuenta lo que le pasa. ¿Tu respuesta abre la conversación o la cierra? Lleva cada frase a su grupo.",
            grupos: ["Abre la conversación", "Cierra la conversación"],
            frases: [
              { texto: "¿Cómo te ha ido en la escuela este mes?", grupo: 0 },
              { texto: "¿Qué estaba pasando antes de la pelea?", grupo: 0 },
              { texto: "¿Cómo te sentiste después de mentirle?", grupo: 0 },
              { texto: "¿Qué es lo que más te cuesta de perdonarla?", grupo: 0 },
              { texto: "¿Todo bien en tu casa?", grupo: 1 },
              { texto: "¿Por qué le contestaste así a tu mamá?", grupo: 1 },
              { texto: "¿No sabes que mentir es pecado?", grupo: 1 },
              { texto: "Tienes que perdonar a tu amiga.", grupo: 1 },
            ],
            apoyo: "Hacer preguntas abiertas que ayuden a un joven a contar lo que le pasa",
            explica: "Abren, como en la lección, las que preguntan cómo le ha ido, qué pasaba antes, cómo se sintió o qué le cuesta más; cierran las que son como ¿estás bien?, ¿por qué hiciste eso?, ¿no sabes que eso es pecado? y tienes que perdonarlo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven de tu grupo te dice: Esta semana me peleé con mi mejor amigo y ya no nos hablamos.",
            pregunta: "¿Qué le preguntas para que cuente lo que le pasa?",
            opciones: [
              { texto: "¿Qué pasó antes de que se pelearan?", bien: true, explica: "Es una pregunta que abre, como ¿qué pasó antes de que eso pasara?: lo ayuda a contar lo que le pasa." },
              { texto: "¿Por qué te peleaste con él otra vez?", explica: "Una pregunta como ¿por qué hiciste eso? cierra la conversación; mejor preguntar qué pasó antes." },
              { texto: "Tienes que pedirle perdón hoy mismo.", explica: "Decirle lo que tiene que hacer, como tienes que perdonarlo, cierra la conversación." },
              { texto: "¿Pero ya estás bien con eso, o no?", explica: "¿Estás bien? cierra la conversación; una pregunta como ¿cómo te fue esta semana? la abre." },
            ],
            apoyo: "Abre: ¿qué pasó antes de que eso pasara?",
            explica: "Las preguntas abiertas ayudan al joven a contar lo que le pasa: en vez de ¿por qué hiciste eso?, se pregunta ¿qué pasó antes de que eso pasara?",
          },
          {
            caso: "Una joven de tu grupo te escribe: Hice algo que no debía y no sé cómo decírselo a mis padres.",
            pregunta: "¿Qué le respondes para que te cuente más?",
            opciones: [
              { texto: "¿Qué es lo que más te cuesta de contárselo?", bien: true, explica: "Es como ¿qué te cuesta más de perdonarlo?: una pregunta que abre y la ayuda a contar." },
              { texto: "Tienes que decírselo hoy mismo a tus padres.", explica: "Decirle lo que tiene que hacer cierra la conversación, como tienes que perdonarlo." },
              { texto: "¿No sabes que esconder las cosas es pecado?", explica: "Una pregunta como ¿no sabes que eso es pecado? cierra la conversación." },
              { texto: "¿Por qué hiciste algo que no debías hacer?", explica: "Una pregunta como ¿por qué hiciste eso? cierra la conversación." },
            ],
            apoyo: "Cierra: tienes que perdonarlo. Abre: ¿qué te cuesta más de perdonarlo?",
            explica: "Las preguntas abiertas ayudan al joven a contar lo que le pasa, como ¿qué te cuesta más de perdonarlo? o, aquí, ¿qué es lo que más te cuesta de contárselo?",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos de una conversación de consejería con un joven, como los enseña la lección, del primero al último.",
            pasos: [
              "Preparar un lugar visible, con el conocimiento de sus padres",
              "Escuchar: dejarlo contar sin interrumpir",
              "Preguntar: ¿qué pasa cuando discuten?",
              "Reflejar: lo que escucho es que te sientes controlado; ¿es así?",
              "Leer juntos la Palabra",
              "Orar y acordar cuándo vuelven a hablar",
            ],
            apoyo: "Una conversación de consejería tiene un lugar visible, escucha, preguntas, reflejo, la Palabra, un paso concreto, oración y un acuerdo de seguimiento",
            explica: "Primero se prepara un lugar visible; después se escucha sin interrumpir, se pregunta, se refleja lo que se oyó y se lee la Palabra; al final se ora y se acuerda volver a hablar.",
          },
          {
            consigna: "Vas a conversar con Rubén, de 15 años, que pelea con sus padres. Ordena lo que harás, como enseña la lección, del primer paso al último.",
            pasos: [
              "Reunirse en un lugar visible de la iglesia, sabiéndolo sus padres",
              "Dejarlo contar sin corregirlo mientras habla",
              "Decirle lo que escuchaste y preguntarle si es así",
              "Leer juntos Efesios 6:1-4, que habla a los hijos y a los padres",
              "Que él elija un paso concreto para esta semana",
              "Orar juntos y quedar en volver a hablar en una semana",
            ],
            apoyo: "Dirigir una conversación de consejería paso a paso",
            explica: "La conversación va así: un lugar visible, escuchar sin corregir, reflejar lo que oíste, la Palabra (Efesios 6:1-4), un paso concreto que él elige y, al final, orar y acordar volver a hablar.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 1, preparar el lugar: un lugar visible de la iglesia, con el conocimiento de sus padres, y un consejero del mismo sexo",
            titulo: "Abigail pidió hablar",
            relato: [
              "Eres coordinador de consejería del ministerio juvenil. Abigail, de 15 años, pidió hablar con alguien porque discute mucho con sus padres por el teléfono y por las salidas.",
              "Le pides a Raquel, una consejera de tu equipo, que la acompañe, y la ayudas a preparar la conversación paso a paso.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Dónde y cómo será la conversación?",
                opciones: [
                  { texto: "En un lugar visible de la iglesia, con Raquel y sabiéndolo sus padres.", bien: true, explica: "Se prepara un lugar visible de la iglesia, con el conocimiento de sus padres, y con una consejera del mismo sexo." },
                  { texto: "En el carro de Raquel, dando una vuelta, para que nadie las interrumpa.", explica: "Un carro no es un lugar visible: la conversación va en un lugar visible de la iglesia." },
                  { texto: "En la casa de Raquel, sin avisar a sus padres, para que hable más libre.", explica: "La conversación va con el conocimiento de sus padres, en un lugar visible de la iglesia." },
                ],
                apoyo: "Paso 1, preparar el lugar: un lugar visible de la iglesia, con el conocimiento de sus padres, y un consejero del mismo sexo",
                explica: "El primer paso es preparar el lugar: un lugar visible de la iglesia, con el conocimiento de sus padres, y un consejero del mismo sexo.",
              },
              {
                tipo: "situacion",
                pregunta: "Abigail empieza a contar, y dice cosas duras de su mamá. ¿Qué hace Raquel?",
                opciones: [
                  { texto: "La deja contar sin interrumpirla, y no la corrige mientras habla.", bien: true, explica: "Es el segundo paso: escuchar, sin interrumpir y sin corregirla mientras habla." },
                  { texto: "La corrige enseguida, para que no le falte más el respeto a su mamá.", explica: "Mientras habla no se la corrige: primero se escucha." },
                  { texto: "Le cuenta cómo resolvió ella esos problemas con su propia hija.", explica: "Ahora le toca a Abigail contar: Raquel la escucha sin interrumpir." },
                ],
                apoyo: "Paso 2, escuchar: la deja contar sin interrumpir, y no la corrige mientras habla",
                explica: "Primero se escucha: se la deja contar sin interrumpir, y no se la corrige mientras habla.",
              },
              {
                tipo: "situacion",
                pregunta: "Cuando Abigail termina, ¿qué le dice Raquel para reflejar lo que oyó?",
                opciones: [
                  { texto: "Lo que escucho es que te sientes controlada; ¿es así?", bien: true, explica: "Reflejar es decirle lo que escuchaste y preguntarle si es así." },
                  { texto: "Lo que pasa es que eres muy rebelde; ¿no te das cuenta?", explica: "Eso es juzgarla, no reflejar: reflejar es decirle lo que escuchaste y preguntarle si es así." },
                  { texto: "Lo que tienes que hacer es obedecer y dejar de discutir.", explica: "Eso es un consejo antes de tiempo: reflejar es decirle lo que escuchaste y preguntarle si es así." },
                ],
                apoyo: "Paso 4, reflejar: lo que escucho es que te sientes controlada y que no te creen; ¿es así?",
                explica: "Después de escuchar y preguntar viene reflejar: lo que escucho es que te sientes controlada y que no te creen; ¿es así?",
              },
              {
                tipo: "explica",
                apoyo: "Paso 7, orar y acordar: oran juntas y quedan en volver a hablar en una semana",
                clave: {
                  id: "pr-juventud-3-2-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cómo termina Raquel la conversación con Abigail, y qué hace después?",
                  ideas: [
                    { id: "paso", peso: 35, texto: "Abigail elige un paso concreto, como hablar con calma con su madre esta semana.", formas: ["paso concreto", "un paso", "elig* (un|una|hablar)", "hablar con calma", "con calma", "esta semana"] },
                    { id: "orar", peso: 35, texto: "Oran juntas y quedan en volver a hablar en una semana.", formas: ["or* juntas", "oran", "orar", "oramos", "volver a hablar", "volv* a (hablar|reunir*|ver*)", "en una semana"] },
                    { id: "notas", peso: 30, texto: "Después anota lo que acordaron y la fecha, y guarda la nota en un lugar seguro.", formas: ["anot*", "la fecha", "lugar seguro", "guard* (la|las|esa|esas) nota*", "escrib* lo que"] },
                  ],
                  modelo: "Abigail elige un paso concreto: hablar con calma con su mamá esta semana. Oran juntas y quedan en volver a hablar en una semana. Después, Raquel anota lo que acordaron y la fecha, y guarda la nota en un lugar seguro.",
                },
              },
            ],
          },
          {
            apoyo: "Una conversación de consejería tiene un lugar visible, escucha, preguntas, reflejo, la Palabra, un paso concreto, oración y un acuerdo de seguimiento",
            titulo: "Lo que le pasa a Tobías",
            relato: [
              "Eres líder de jóvenes. Tobías, de 14 años, está muy callado desde hace semanas, y sus padres te piden que hables con él.",
              "Tobías acepta conversar contigo después de la reunión del sábado.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Dónde conversan?",
                opciones: [
                  { texto: "En un lugar visible de la iglesia, y sus padres lo saben.", bien: true, explica: "La conversación va en un lugar visible de la iglesia, con el conocimiento de sus padres." },
                  { texto: "En tu carro, dando una vuelta, para que se sienta en confianza.", explica: "Un carro no es un lugar visible: la conversación va en un lugar visible de la iglesia." },
                  { texto: "En un salón cerrado al fondo, donde nadie los pueda ver.", explica: "La conversación va en un lugar visible de la iglesia, no donde nadie los vea." },
                ],
                apoyo: "Paso 1, preparar el lugar: un lugar visible de la iglesia, con el conocimiento de sus padres, y un consejero del mismo sexo",
                explica: "El lugar se prepara antes: un lugar visible de la iglesia, con el conocimiento de sus padres.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Con qué pregunta empiezas?",
                opciones: [
                  { texto: "¿Cómo te fue esta semana?", bien: true, explica: "Es una pregunta que abre: lo ayuda a contar lo que le pasa." },
                  { texto: "¿Estás bien, o te pasa algo?", explica: "¿Estás bien? es una pregunta que cierra la conversación." },
                  { texto: "¿Por qué estás tan callado?", explica: "Una pregunta como ¿por qué hiciste eso? cierra la conversación." },
                ],
                apoyo: "Cierra: ¿estás bien? Abre: ¿cómo te fue esta semana?",
                explica: "¿Cómo te fue esta semana? es una pregunta que abre: ayuda al joven a contar lo que le pasa.",
              },
              {
                tipo: "situacion",
                pregunta: "Tobías cuenta que en la escuela se burlan de él. ¿Qué haces cuando termina de contar?",
                opciones: [
                  { texto: "Le dices lo que entendiste y le preguntas si es así.", bien: true, explica: "Eso es reflejar: decirle lo que escuchaste y preguntarle si es así." },
                  { texto: "Le dices que no haga caso, que eso pronto se le pasa.", explica: "Eso no refleja lo que contó: reflejar es decirle lo que escuchaste y preguntarle si es así." },
                  { texto: "Le cuentas las burlas que tú sufriste a su edad, una por una.", explica: "Ahora toca reflejar lo que él contó: decirle lo que escuchaste y preguntarle si es así." },
                ],
                apoyo: "Paso 4, reflejar: lo que escucho es que te sientes controlada y que no te creen; ¿es así?",
                explica: "Después de escuchar y preguntar viene reflejar: decirle lo que escuchaste y preguntarle si es así.",
              },
              {
                tipo: "explica",
                apoyo: "Anota después de cada conversación lo que acordaron y la fecha, y guarda esas notas en un lugar seguro",
                clave: {
                  id: "pr-juventud-3-2-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué harás al final de la conversación con Tobías, y qué harás después para el seguimiento?",
                  ideas: [
                    { id: "cierre", peso: 50, texto: "Un paso concreto que él elija, orar juntos y quedar en volver a hablar.", formas: ["paso concreto", "un paso", "or* juntos", "orar", "oraremos", "oramos", "volver a hablar", "volv* a (hablar|reunir*|ver*)"] },
                    { id: "notas", peso: 50, texto: "Anotar lo que acordaron y la fecha, y guardar la nota en un lugar seguro, para que el seguimiento no dependa de la memoria.", formas: ["anot*", "la fecha", "lugar seguro", "guard* (la|las|esa|esas|mis) nota*", "escrib* lo que", "memoria"] },
                  ],
                  modelo: "Al final le pediré que elija un paso concreto para esta semana, oraremos juntos y quedaremos en volver a hablar. Después anotaré lo que acordamos y la fecha, y guardaré la nota en un lugar seguro.",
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
            apoyo: "El que escucha bien gana el derecho de hablar después",
            ref: "Santiago 1:19",
            clave: {
              id: "pr-juventud-3-2-a7-1",
              tipo: "corta",
              pregunta: "Un líder dice que con los jóvenes hay que ir directo al consejo, sin perder tiempo escuchando. ¿Qué le respondes con la lección?",
              ideas: [
                { id: "deja", peso: 35, texto: "Si el adulto responde antes de que el joven termine, el joven se da cuenta y deja de contar.", formas: ["deja* de contar", "dej* de hablar", "se da cuenta", "ya no (cuenta|habla|contara|hablara|cuente)", "se cierra", "antes de que termine"] },
                { id: "derecho", peso: 35, texto: "El que escucha bien gana el derecho de hablar después.", formas: ["gana el derecho", "derecho de hablar", "derecho a hablar", "gan* derecho"] },
                { id: "biblia", peso: 30, texto: "Santiago 1:19 pide ser pronto para oír y tardo para hablar: es la regla de oro del consejero.", formas: ["pronto para (oir|escuchar)", "tardo para hablar", "regla de oro", "emaus", "antes de oir", "santiago 1"] },
              ],
              modelo: "Le respondo que, si responde antes de que el joven termine, el joven se da cuenta y deja de contar. Santiago pide ser pronto para oír y tardo para hablar: el que escucha bien gana el derecho de hablar después.",
            },
          },
          {
            apoyo: "Es la regla de oro del consejero",
            ref: "Lucas 24:15-17",
            clave: {
              id: "pr-juventud-3-2-a7-2",
              tipo: "corta",
              pregunta: "Una madre te pregunta por qué en tu primera conversación con su hijo casi no le diste consejos. ¿Qué le explicas?",
              ideas: [
                { id: "primero", peso: 35, texto: "Escuchar es la primera tarea: Santiago pide ser pronto para oír y tardo para hablar.", formas: ["pronto para (oir|escuchar)", "tardo para hablar", "regla de oro", "primero (escuch*|oir)", "escuch* primero", "primera tarea"] },
                { id: "jesus", peso: 35, texto: "Jesús sabía la respuesta, pero dejó contar a los de Emaús; responder antes de oír es fatuidad.", formas: ["emaus", "jesus (sabia|pregunto|dejo)", "dej* contar", "los dejo hablar", "antes de oir", "fatuidad"] },
                { id: "derecho", peso: 30, texto: "El que escucha bien gana el derecho de hablar después.", formas: ["gana el derecho", "derecho de hablar", "derecho a hablar", "gan* derecho"] },
              ],
              modelo: "Le explico que escuchar es la primera tarea: Santiago pide ser pronto para oír y tardo para hablar, y Jesús dejó contar a los de Emaús aunque sabía la respuesta. El que escucha bien gana el derecho de hablar después.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La ansiedad, la tristeza y el riesgo de suicidio
    "juventud-3-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué puede hacer el consejero que sabe ver las señales y actuar a tiempo?", reverso: "Puede ayudar a salvar una vida.", apoyo: "El consejero que sabe ver las señales y actuar a tiempo puede ayudar a salvar una vida" },
              { frente: "¿Cuáles son las señales de una ansiedad que no se va?", reverso: "Preocupación constante, miedo, falta de sueño, dolores o ataques de pánico.", apoyo: "La ansiedad que no se va: preocupación constante, miedo, falta de sueño, dolores o ataques de pánico" },
              { frente: "¿Cuánto dura la tristeza profunda que pide atención?", reverso: "Dura semanas.", apoyo: "La tristeza profunda que dura semanas" },
              { frente: "¿Qué señales muestran un riesgo de suicidio?", reverso: "Habla de morir o de no querer vivir, se despide, regala sus cosas o busca hacerse daño.", apoyo: "Las señales de riesgo de suicidio: habla de morir o de no querer vivir, se despide, regala sus cosas, busca maneras de hacerse daño o se hace heridas" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Esconde la Biblia la tristeza del creyente?", reverso: "No: el creyente también puede estar abatido y llevar su tristeza a Dios.", apoyo: "El creyente también puede estar abatido, y puede llevar esa tristeza a Dios" },
              { frente: "¿Qué hizo Dios cuando Elías deseó la muerte?", reverso: "No lo regañó: le dio descanso, comida y su cuidado.", apoyo: "Dios no lo regañó: le dio descanso, comida y su cuidado" },
              { frente: "Para la ansiedad, ¿a qué invita Pablo en Filipenses 4:6-7?", reverso: "A orar, y promete que la paz de Dios guardará los corazones.", apoyo: "Para la ansiedad, Pablo invita a orar" },
              { frente: "Según 1 Pedro 5:7, ¿por qué echamos nuestra ansiedad sobre Dios?", reverso: "Porque él tiene cuidado de nosotros.", apoyo: "«echando toda vuestra ansiedad sobre él, porque él tiene cuidado de vosotros»" },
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
            consigna: "¿Es señal de ansiedad, de tristeza profunda o de riesgo de suicidio? Lleva cada frase a su grupo.",
            grupos: ["Ansiedad que no se va", "Tristeza profunda", "Riesgo de suicidio"],
            frases: [
              { texto: "Preocupación constante y miedo", grupo: 0 },
              { texto: "Dolores o ataques de pánico", grupo: 0 },
              { texto: "Pierde el interés por lo que le gustaba", grupo: 1 },
              { texto: "Se aísla y siente que nada tiene sentido", grupo: 1 },
              { texto: "Come mucho más o mucho menos que antes", grupo: 1 },
              { texto: "Habla de morir o de no querer vivir", grupo: 2 },
              { texto: "Se despide y regala sus cosas", grupo: 2 },
              { texto: "Busca maneras de hacerse daño", grupo: 2 },
            ],
            apoyo: "Señales que piden atención",
            explica: "La ansiedad que no se va trae preocupación constante, miedo, dolores o ataques de pánico; la tristeza profunda dura semanas, con pérdida de interés, aislamiento y cambios en el comer; y hablar de morir, despedirse, regalar sus cosas o buscar hacerse daño son señales de riesgo de suicidio.",
          },
          {
            consigna: "¿Qué señal muestra cada joven: ansiedad, tristeza profunda o riesgo de suicidio? Lleva cada frase a su grupo.",
            grupos: ["Ansiedad que no se va", "Tristeza profunda", "Riesgo de suicidio"],
            frases: [
              { texto: "Vive preocupado por todo y con miedo", grupo: 0 },
              { texto: "Tiene ataques de pánico antes de cada examen", grupo: 0 },
              { texto: "Dejó la música, que era lo que más le gustaba", grupo: 1 },
              { texto: "Hace semanas que no sale de su cuarto ni ve a nadie", grupo: 1 },
              { texto: "Le escribió a su amiga como si se despidiera", grupo: 2 },
              { texto: "Regaló su guitarra y sus cosas favoritas", grupo: 2 },
              { texto: "Dice que a veces quisiera no despertar", grupo: 2 },
            ],
            apoyo: "Reconocer las señales de la ansiedad, de la tristeza profunda y del riesgo de suicidio",
            explica: "Preocuparse por todo y los ataques de pánico son señales de ansiedad; dejar lo que le gustaba y aislarse por semanas, de tristeza profunda; y despedirse, regalar sus cosas o decir que quisiera no despertar son señales de riesgo de suicidio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Un joven te dice que a veces quisiera no despertar. Ordena lo que haces, como enseña la lección, del primer paso al último.",
            pasos: [
              "Tomarlo en serio, sin bromas ni sermones",
              "Preguntarle directamente si piensa quitarse la vida",
              "Llamar o escribir juntos al 988",
              "Avisar a sus padres, porque es menor",
              "Visitarlo y preguntarle cómo está en los días siguientes",
            ],
            apoyo: "Ejemplo resuelto: un joven dice a veces quisiera no despertar",
            explica: "Primero se toma en serio y se pregunta directamente; después se busca ayuda con el 988 (o el 911, si hay peligro inmediato), se avisa a sus padres si es menor y se sigue a su lado en los días siguientes.",
          },
          {
            consigna: "Ordena cómo responde el consejero a una joven que habla de quitarse la vida, como enseña la lección, del primer paso al último.",
            pasos: [
              "No responder con una broma ni con un sermón",
              "Preguntarle: ¿estás pensando en quitarte la vida?",
              "Decirle que no guardará el secreto y que buscará ayuda con ella",
              "Avisar a sus padres y animarlos a buscar ayuda profesional",
              "Orar con ella y preguntarle cómo está en los días siguientes",
            ],
            apoyo: "Responder a un joven que habla de quitarse la vida, sin dejarlo solo y buscando ayuda",
            explica: "Se toma en serio, se pregunta directamente, no se promete el secreto y se busca ayuda con ella; después se avisa a sus padres y se sigue a su lado en los días siguientes.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "ante un joven que habla de morir, lo toma en serio, pregunta directamente, no lo deja solo, no promete el secreto, llama al 988 o al 911, avisa a sus padres y sigue a su lado",
            titulo: "Lo que dijo Iván en el retiro",
            relato: [
              "Eres líder de jóvenes en un retiro de fin de semana. En la fogata de la noche, Iván, de 16 años, te dice en voz baja y medio riéndose: A veces quisiera no despertar.",
              "Lo conoces desde hace dos años. Últimamente se ve cansado, y ayer regaló su balón favorito.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo respondes a lo que dijo?",
                opciones: [
                  { texto: "Lo tomas en serio y le pides que hablen aparte, con calma.", bien: true, explica: "Lo primero es tomarlo en serio, aunque lo diga riéndose." },
                  { texto: "Le sigues la broma con otra broma, para que no se sienta incómodo.", explica: "Nunca se responde con una broma: se toma en serio." },
                  { texto: "Le das un sermón sobre el valor de la vida delante del grupo.", explica: "Nunca se responde con un sermón: se toma en serio y se escucha." },
                ],
                apoyo: "Paso 1, tomarlo en serio: nunca se responde con una broma ni con un sermón",
                explica: "Lo primero es tomarlo en serio: nunca se responde con una broma ni con un sermón.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya a solas, ¿qué le preguntas?",
                opciones: [
                  { texto: "¿Estás pensando en quitarte la vida?", bien: true, explica: "Se pregunta directamente: así ve que puede hablar." },
                  { texto: "Nada sobre eso, para no darle la idea.", explica: "Preguntar no le da la idea; le muestra que puede hablar." },
                  { texto: "¿Verdad que no lo dijiste en serio?", explica: "Esa pregunta no lo toma en serio: se pregunta directamente si está pensando en quitarse la vida." },
                ],
                apoyo: "Paso 2, preguntar directamente: ¿estás pensando en quitarte la vida? Preguntar no le da la idea; le muestra que puede hablar",
                explica: "Se pregunta directamente: preguntar no le da la idea; le muestra que puede hablar.",
              },
              {
                tipo: "situacion",
                pregunta: "Iván te dice que sí lo ha pensado, y te pide: No le digas a nadie, por favor. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que no puedes prometerlo, y que vas a buscar ayuda con él.", bien: true, explica: "No se promete el secreto: le dices que vas a buscar ayuda con él." },
                  { texto: "Que te lo guardas, para que siga confiando en ti como antes.", explica: "No se promete el secreto: se busca ayuda con él." },
                  { texto: "Que solo se lo vas a contar a su mejor amigo del retiro.", explica: "No es un secreto para compartir con otro joven: le dices que vas a buscar ayuda con él." },
                ],
                apoyo: "Paso 4, no prometer el secreto: le dices que vas a buscar ayuda con él",
                explica: "No se promete el secreto: le dices que vas a buscar ayuda con él.",
              },
              {
                tipo: "situacion",
                pregunta: "Tienes que llamar para buscar ayuda, e Iván está muy angustiado. ¿Qué haces?",
                opciones: [
                  { texto: "Le pides a otro líder que se quede con él mientras llamas.", bien: true, explica: "No se lo deja solo: si hay peligro ahora, alguien se queda con él." },
                  { texto: "Lo dejas solo en su cabaña para que descanse un rato tranquilo.", explica: "No se lo deja solo: alguien se queda con él." },
                  { texto: "Esperas a que se duerma, y mañana temprano llamas tú.", explica: "La ayuda se busca ahora, y alguien se queda con él." },
                ],
                apoyo: "Paso 3, escuchar y no dejarlo solo: si hay peligro ahora, alguien se queda con él",
                explica: "Se escucha y no se lo deja solo: si hay peligro ahora, alguien se queda con él.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, buscar ayuda: llamar o escribir al 988, la línea de crisis, que atiende en español las 24 horas, gratis y confidencial; si hay peligro inmediato, el 911",
                clave: {
                  id: "pr-juventud-3-3-a4-1",
                  tipo: "corta",
                  pregunta: "¿A quién llaman o escriben para buscar ayuda, y a quién más avisas, porque Iván es menor de edad?",
                  ideas: [
                    { id: "linea", peso: 40, texto: "Llaman o escriben al 988, la línea de crisis, que atiende en español las 24 horas, gratis y confidencial.", formas: ["988", "linea de crisis", "nueve ocho ocho"] },
                    { id: "peligro", peso: 20, texto: "Si hay peligro inmediato, se llama al 911.", formas: ["911", "peligro inmediato", "nueve uno uno"] },
                    { id: "padres", peso: 40, texto: "Como es menor, se avisa a sus padres y se anima a la familia a buscar ayuda profesional.", formas: ["sus (padres|papas)", "(a|los) (padres|papas)", "su (mama|papa|familia)", "la familia", "ayuda profesional"] },
                  ],
                  modelo: "Llamamos o escribimos juntos al 988, la línea de crisis, que atiende en español las 24 horas; si hay peligro inmediato, al 911. Y como es menor, aviso a sus padres y animo a su familia a buscar ayuda profesional.",
                },
              },
            ],
          },
          {
            apoyo: "Responder a un joven que habla de quitarse la vida, sin dejarlo solo y buscando ayuda",
            titulo: "El mensaje de Renata",
            relato: [
              "Eres consejera del ministerio juvenil. Un domingo en la tarde, Renata, de 15 años, te escribe: Ya me despedí de todos. Gracias por todo.",
              "Hace semanas que está aislada, y dejó de ir al coro, que tanto le gustaba.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con su mensaje?",
                opciones: [
                  { texto: "La llamas ya y le preguntas directamente si piensa quitarse la vida.", bien: true, explica: "Despedirse es una señal de riesgo: se toma en serio y se pregunta directamente." },
                  { texto: "Le respondes con un corazón y sigues con tu tarde, para no exagerar.", explica: "Despedirse es una señal de riesgo de suicidio: se toma en serio, sin dejarlo pasar." },
                  { texto: "Le mandas un versículo largo y le dices que solo tiene que orar más.", explica: "No se le dice que solo tiene que orar más: se toma en serio y se pregunta directamente." },
                ],
                apoyo: "Paso 2, preguntar directamente: ¿estás pensando en quitarte la vida? Preguntar no le da la idea; le muestra que puede hablar",
                explica: "Despedirse es una señal de riesgo de suicidio. Se pregunta directamente: preguntar no le da la idea; le muestra que puede hablar.",
              },
              {
                tipo: "situacion",
                pregunta: "Renata te dice que sí, y que está sola en su casa. ¿Qué haces mientras buscas ayuda?",
                opciones: [
                  { texto: "Sigues hablando con ella y pides que alguien vaya a quedarse con ella.", bien: true, explica: "No se la deja sola: si hay peligro ahora, alguien se queda con ella." },
                  { texto: "Le dices que se acueste a dormir un rato, y que mañana hablan con calma.", explica: "No se espera a mañana: no se la deja sola y se busca ayuda ahora." },
                  { texto: "Cuelgas para no ponerla más nerviosa mientras piensas qué hacer.", explica: "No se la deja sola: sigues con ella mientras alguien llega." },
                ],
                apoyo: "Paso 3, escuchar y no dejarlo solo: si hay peligro ahora, alguien se queda con él",
                explica: "Se escucha y no se la deja sola: si hay peligro ahora, alguien se queda con ella.",
              },
              {
                tipo: "situacion",
                pregunta: "Renata te pide que no les digas nada a sus padres. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que no puedes prometer eso, y que vas a buscar ayuda con ella.", bien: true, explica: "No se promete el secreto: le dices que vas a buscar ayuda con ella." },
                  { texto: "Que no les dirás nada a ellos, si ella te promete que se va a calmar.", explica: "No se promete el secreto; y como es menor, se avisa a sus padres." },
                  { texto: "Que solo se lo vas a contar a tu grupo de oración del martes.", explica: "No se promete el secreto, ni se comenta con otros: se busca ayuda con ella." },
                ],
                apoyo: "Paso 4, no prometer el secreto: le dices que vas a buscar ayuda con él",
                explica: "No se promete el secreto: le dices que vas a buscar ayuda con ella; y como es menor, se avisa a sus padres.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 7, seguir a su lado: visitarlo, orar con él y preguntar cómo está en los días siguientes",
                clave: {
                  id: "pr-juventud-3-3-a4-2",
                  tipo: "corta",
                  pregunta: "Renata ya recibió ayuda de la línea de crisis. ¿A quién avisas, y qué haces tú en los días siguientes?",
                  ideas: [
                    { id: "padres", peso: 50, texto: "Avisar a sus padres, porque es menor, y animar a la familia a buscar ayuda profesional.", formas: ["sus (padres|papas)", "(a|los) (padres|papas)", "su (mama|papa|familia)", "la familia", "ayuda profesional"] },
                    { id: "lado", peso: 50, texto: "Seguir a su lado: visitarla, orar con ella y preguntar cómo está en los días siguientes.", formas: ["a su lado", "visit*", "or* con ella", "orar", "orare", "como esta", "como se siente", "acompan*", "segui* cerca"] },
                  ],
                  modelo: "Aviso a sus padres, porque es menor, y animo a su familia a buscar ayuda profesional. En los días siguientes sigo a su lado: la visito, oro con ella y le pregunto cómo está.",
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
            consigna: "Completa lo que dice la lección sobre la oración y la ayuda profesional.",
            texto: "La oración ayuda, y también ayudan la [[terapia]] y, a veces, las [[medicinas]] que receta un médico.",
            distractores: ["culpa", "excusas"],
            errores: {
              culpa: "No se le dice al joven que le falta fe: también ayuda la terapia.",
              excusas: "A veces también ayudan las medicinas que receta un médico.",
            },
            apoyo: "La oración ayuda, y también ayudan la terapia y, a veces, las medicinas que receta un médico",
            explica: "La oración ayuda, y también ayudan la terapia y, a veces, las medicinas que receta un médico: buscar ayuda no es falta de fe.",
          },
          {
            consigna: "Completa cómo cuidó Dios a Elías.",
            texto: "Cuando Elías deseó la muerte, Dios no lo regañó: le dio [[descanso]], [[comida]] y su cuidado.",
            distractores: ["castigo", "sermones"],
            errores: {
              castigo: "Dios no lo regañó ni lo castigó: le dio descanso, comida y su cuidado.",
              sermones: "Dios no le dio un sermón: el ángel le dijo «Levántate y come».",
            },
            apoyo: "Dios no lo regañó: le dio descanso, comida y su cuidado",
            ref: "1 Reyes 19:4-8",
            explica: "Elías llegó a desear la muerte, y Dios no lo regañó: le dio descanso, comida y su cuidado. Así se acompaña también al joven que sufre.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "La abuela de un joven de tu grupo te dice: Mi nieto está deprimido. Yo le digo que le falta fe y que solo tiene que orar más.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la oración ayuda, y la terapia también: buscar ayuda no es falta de fe.", bien: true, explica: "La oración ayuda, y también ayudan la terapia y, a veces, las medicinas; buscar ayuda no es falta de fe." },
              { texto: "Que tiene toda la razón: si su nieto orara más cada día, ya no estaría así.", explica: "No se le dice a un joven deprimido que le falta fe ni que solo tiene que orar más." },
              { texto: "Que ya no ore por él, porque ahora eso le toca solo al psicólogo.", explica: "La oración también ayuda: va junto con la ayuda profesional." },
              { texto: "Que lo deje solo un tiempo, hasta que la tristeza se le pase sola.", explica: "Al joven que sufre no se lo deja solo: se sigue a su lado y se busca ayuda." },
            ],
            apoyo: "No le digas a un joven deprimido que le falta fe ni que solo tiene que orar más",
            explica: "No se le dice a un joven deprimido que le falta fe. La oración ayuda, y también ayudan la terapia y, a veces, las medicinas que receta un médico.",
          },
          {
            caso: "Un joven de tu grupo que va a terapia te dice: Mi psicóloga me ayuda, pero a veces siento que Dios está lejos. ¿Está mal sentirme así?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no: el salmista también estuvo abatido, y llevó su tristeza a Dios.", bien: true, explica: "La Biblia no esconde la tristeza: el creyente también puede estar abatido, y puede llevar esa tristeza a Dios." },
              { texto: "Que eso te pasa porque fuiste a terapia en vez de confiar solo en Dios.", explica: "Buscar ayuda no es falta de fe: la oración ayuda, y también la terapia." },
              { texto: "Que dejes la terapia y leas solo la Biblia, para sentir cerca a Dios.", explica: "La Palabra y la terapia van juntas: también ayuda la terapia." },
              { texto: "Que un creyente de verdad nunca se siente abatido ni lejos de Dios.", explica: "El creyente también puede estar abatido, y puede llevar esa tristeza a Dios." },
            ],
            apoyo: "La Biblia no esconde la tristeza",
            ref: "Salmos 42:5",
            explica: "La Biblia no esconde la tristeza: el creyente también puede estar abatido y llevar esa tristeza a Dios, mientras sigue con la ayuda profesional.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Acompañar con la Palabra al joven que sufre, junto con la ayuda profesional",
            ref: "Salmos 42:5",
            clave: {
              id: "pr-juventud-3-3-a7-1",
              tipo: "corta",
              pregunta: "Un joven de tu grupo con tristeza profunda ya va al psicólogo. ¿Cómo lo acompañas tú con la Palabra, junto con esa ayuda?",
              ideas: [
                { id: "palabra", peso: 40, texto: "Le muestra que la Biblia no esconde la tristeza: puede llevarla a Dios (Salmo 42:5) y echar su ansiedad sobre él (1 Pedro 5:7).", formas: ["salmo*", "abat*", "no esconde", "lleva* (su|esa|la) tristeza", "echa* (su|toda) ansiedad", "tiene cuidado", "elias", "espera en dios", "1 pedro 5", "filipenses 4"] },
                { id: "lado", peso: 30, texto: "Sigue a su lado: lo visita, ora con él y le pregunta cómo está.", formas: ["a su lado", "visit*", "or* con el", "orar con", "como esta", "como se siente", "acompan*"] },
                { id: "fe", peso: 30, texto: "No le dice que le falta fe: la terapia también ayuda, y buscar ayuda no es falta de fe.", formas: ["no es falta de fe", "no (es|seria) por falta", "terapia tambien", "tambien (ayuda|ayudan) (la|el)", "medicinas"] },
              ],
              modelo: "Le recuerdo con el Salmo 42 que la Biblia no esconde la tristeza y que puede llevarla a Dios. Sigo a su lado: lo visito, oro con él y le pregunto cómo está. La terapia también ayuda: buscar ayuda no es falta de fe.",
            },
          },
          {
            apoyo: "Buscar ayuda no es falta de fe",
            clave: {
              id: "pr-juventud-3-3-a7-2",
              tipo: "corta",
              pregunta: "Una joven creyente se avergüenza de ir al psicólogo, porque cree que eso es falta de fe. ¿Qué le dices?",
              ideas: [
                { id: "no-falta", peso: 40, texto: "Buscar ayuda no es falta de fe.", formas: ["no es falta", "no (es|seria) por falta", "no significa (falta|que)", "no le falta fe", "no te falta fe"] },
                { id: "terapia", peso: 30, texto: "La oración ayuda, y también ayudan la terapia y, a veces, las medicinas que receta un médico.", formas: ["terapia tambien", "tambien (ayuda|ayudan) (la|el)", "ayuda la terapia", "medicina*", "psicolog* (tambien|ayuda)", "oracion ayuda"] },
                { id: "abatido", peso: 30, texto: "El creyente también puede estar abatido, y puede llevar esa tristeza a Dios.", formas: ["abat*", "lleva* (su|esa|la|tu) tristeza", "salmo*", "elias", "esconde la tristeza", "no esconde"] },
              ],
              modelo: "Le digo que buscar ayuda no es falta de fe. La oración ayuda, y también ayudan la terapia y, a veces, las medicinas que receta un médico. Y el creyente también puede estar abatido y llevar esa tristeza a Dios.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Los jóvenes y sus familias
    "juventud-3-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿A quién le habla la Biblia en Efesios 6:1-4?", reverso: "A los dos lados: a los hijos y a los padres.", apoyo: "La Biblia habla a los dos lados" },
              { frente: "¿Qué pide la Biblia a los hijos?", reverso: "Obedecer en el Señor a sus padres y honrar a su padre y a su madre.", apoyo: "A los hijos: «obedeced en el Señor a vuestros padres» y «Honra a tu padre y a tu madre»" },
              { frente: "¿Qué pide la Biblia a los padres?", reverso: "No provocar a ira a sus hijos, y criarlos en disciplina y amonestación del Señor.", apoyo: "A los padres: «no provoquéis a ira a vuestros hijos, sino criadlos en disciplina y amonestación del Señor»" },
              { frente: "¿Con qué empieza muchas veces la reconciliación en la familia?", reverso: "Con un gesto de misericordia.", apoyo: "La reconciliación en la familia empieza muchas veces con un gesto de misericordia" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué hizo el padre del hijo pródigo al verlo volver?", reverso: "Fue movido a misericordia, corrió, se echó sobre su cuello y le besó.", apoyo: "el padre «fue movido a misericordia, y corrió, y se echó sobre su cuello, y le besó»" },
              { frente: "Según Malaquías 4:6, ¿qué quiere hacer Dios con las familias?", reverso: "Unirlas: volver el corazón de los padres hacia los hijos, y el de los hijos hacia los padres.", apoyo: "Dios mismo quiere unir a las familias" },
              { frente: "¿Qué hay detrás de muchos problemas de un joven?", reverso: "Una familia que sufre.", apoyo: "Detrás de muchos problemas de un joven hay una familia que sufre" },
              { frente: "En un conflicto entre un joven y sus padres, ¿toma partido el consejero?", reverso: "No: escucha al joven y, cuando conviene, también a sus padres.", apoyo: "El consejero no toma partido. Escucha al joven, y cuando conviene, también a sus padres" },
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
            consigna: "¿Lo pide la Biblia a los hijos o a los padres? Lleva cada frase a su grupo.",
            grupos: ["Lo que pide a los hijos", "Lo que pide a los padres"],
            frases: [
              { texto: "Obedecer en el Señor", grupo: 0 },
              { texto: "Honrar a su padre y a su madre", grupo: 0 },
              { texto: "Honrar a sus padres, aunque no crean, sin desafiarlos", grupo: 0 },
              { texto: "No provocar a ira a sus hijos", grupo: 1 },
              { texto: "Criar a sus hijos en disciplina y amonestación del Señor", grupo: 1 },
            ],
            apoyo: "La Biblia habla a los dos lados",
            ref: "Efesios 6:1-4",
            explica: "A los hijos, la Biblia les pide obedecer en el Señor y honrar a su padre y a su madre, también si no creen; a los padres, no provocar a ira a sus hijos y criarlos en disciplina y amonestación del Señor.",
          },
          {
            consigna: "¿Cumple lo que la Biblia pide a los hijos o lo que pide a los padres? Lleva cada frase a su grupo.",
            grupos: ["Lo que pide a los hijos", "Lo que pide a los padres"],
            frases: [
              { texto: "Un joven llega a la hora que le pidieron sus padres", grupo: 0 },
              { texto: "Una joven habla con respeto de su mamá, aunque estén peleadas", grupo: 0 },
              { texto: "Un joven vive su fe con respeto en una casa donde no creen", grupo: 0 },
              { texto: "Un papá corrige a su hijo sin provocarlo a ira", grupo: 1 },
              { texto: "Una mamá cría a sus hijos en la amonestación del Señor", grupo: 1 },
            ],
            apoyo: "La Biblia pide a los hijos obedecer y honrar a sus padres, y a los padres no provocar a ira a sus hijos y criarlos en la disciplina del Señor",
            ref: "Efesios 6:1-4",
            explica: "Obedecer, honrar y vivir la fe con respeto es lo que la Biblia pide a los hijos; corregir sin provocar a ira y criar en la amonestación del Señor es lo que pide a los padres.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada conflicto con lo que necesita, según la lección.",
            pares: [
              ["Las reglas, el teléfono y los amigos", "Que padres e hijos se escuchen y lleguen a acuerdos"],
              ["Los padres que se separan", "Que no pongan al joven en medio: él no tiene la culpa"],
              ["Una familia nueva, con padrastro o madrastra", "Tiempo, porque el cariño y la confianza llevan tiempo"],
              ["Los padres que no creen", "Que el joven los honre y viva su fe con respeto"],
            ],
            apoyo: "Conflictos comunes y cómo acompañarlos",
            explica: "Con las reglas, el teléfono y los amigos, se ayuda a que se escuchen y lleguen a acuerdos; si los padres se separan, el joven no tiene la culpa y no lo ponen en medio; en una familia nueva, el cariño lleva tiempo; y con padres que no creen, el joven los honra y vive su fe con respeto.",
          },
          {
            consigna: "¿Cómo acompañas a cada joven? Une cada caso con lo que necesita.",
            pares: [
              ["Discute cada noche con su mamá por el teléfono", "Ayudarlos a escucharse y a llegar a un acuerdo"],
              ["Sus padres se divorcian y cada uno le habla mal del otro", "Pedir que no lo pongan en medio: él no tiene la culpa"],
              ["No se lleva con el nuevo esposo de su mamá", "Recordarle que el cariño y la confianza llevan tiempo"],
              ["Su papá no cree y se burla de que vaya a la iglesia", "Animarlo a honrarlo y a vivir su fe sin desafiarlo"],
            ],
            apoyo: "Acompañar los conflictos entre un joven y sus padres sin tomar partido",
            explica: "Por el teléfono, se los ayuda a escucharse y a llegar a acuerdos; en un divorcio, que no lo pongan en medio; con un padrastro, el cariño y la confianza llevan tiempo; y con un padre que no cree, el joven lo honra y vive su fe con respeto, sin desafiarlo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: una reunión con el joven y sus padres",
            titulo: "La reunión con Ximena y sus padres",
            relato: [
              "Eres líder de jóvenes. Ximena, de 16 años, y sus padres discuten todos los días por la hora de llegar los fines de semana.",
              "Los tres aceptan reunirse contigo en la iglesia, pero cada uno espera que le des la razón.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces antes de la reunión?",
                opciones: [
                  { texto: "Hablas antes con ella y con sus padres por separado, y les explicas que es para escucharse.", bien: true, explica: "Así se prepara: se habla antes con el joven y con los padres por separado, y se les explica que la reunión es para escucharse." },
                  { texto: "Preparas un sermón largo sobre la obediencia, para leérselo a Ximena delante de sus padres.", explica: "La reunión no es para sermonear a nadie: es para escucharse." },
                  { texto: "Hablas antes solo con los padres, para ponerte de acuerdo con ellos en lo que le dirán.", explica: "El consejero no toma partido: habla antes con los dos lados, por separado." },
                ],
                apoyo: "Paso 1, preparar: el consejero habla antes con el joven y con los padres por separado, y les explica que la reunión es para escucharse",
                explica: "Primero se prepara: se habla antes con el joven y con los padres por separado, y se les explica que la reunión es para escucharse.",
              },
              {
                tipo: "situacion",
                pregunta: "Empieza la reunión. ¿Qué reglas pones?",
                opciones: [
                  { texto: "Cada uno habla sin ser interrumpido, sin gritos ni insultos.", bien: true, explica: "Son las reglas de la reunión: cada uno habla sin ser interrumpido, sin gritos ni insultos." },
                  { texto: "Habla primero el que tenga más razón, y los demás se callan.", explica: "El consejero no toma partido: cada uno habla sin ser interrumpido." },
                  { texto: "Cada uno dice lo que siente como le salga, aunque tenga que gritar.", explica: "La regla es hablar sin gritos ni insultos." },
                ],
                apoyo: "Paso 2, las reglas: cada uno habla sin ser interrumpido, sin gritos ni insultos",
                explica: "Las reglas son claras: cada uno habla sin ser interrumpido, sin gritos ni insultos.",
              },
              {
                tipo: "situacion",
                pregunta: "La mamá de Ximena te dice: Dígale usted que está equivocada. ¿Qué haces?",
                opciones: [
                  { texto: "No tomas partido: escuchas primero a Ximena y después a sus padres.", bien: true, explica: "El consejero no toma partido: primero el joven cuenta cómo se siente, y después los padres." },
                  { texto: "Le das la razón a la mamá, porque los padres siempre tienen la razón.", explica: "El consejero no toma partido: escucha a los dos lados." },
                  { texto: "Le das la razón a Ximena, para que confíe más en ti que en sus padres.", explica: "El consejero no toma partido, y ayuda a los padres; no los reemplaza." },
                ],
                apoyo: "El consejero no toma partido. Escucha al joven, y cuando conviene, también a sus padres",
                explica: "El consejero no toma partido: primero el joven cuenta cómo se siente, y después los padres.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya se escucharon. ¿Qué buscas ahora?",
                opciones: [
                  { texto: "Lo común: todos quieren paz en la casa y que a Ximena le vaya bien.", bien: true, explica: "Después de escucharse se busca lo común: la paz en la casa y que a la joven le vaya bien." },
                  { texto: "Quién tiene la culpa de las peleas, para que sea el primero en pedir perdón.", explica: "No se busca un culpable: se busca lo común." },
                  { texto: "Un cambio grande: que Ximena ya no salga más los fines de semana.", explica: "El acuerdo es pequeño, como la hora de llegar y cómo avisar si se atrasa." },
                ],
                apoyo: "Paso 4, buscar lo común: los dos quieren paz en la casa y que al joven le vaya bien",
                explica: "Después de escucharse se busca lo común: los dos quieren paz en la casa y que al joven le vaya bien.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, un acuerdo pequeño: por ejemplo, la hora de llegar y cómo avisar si se atrasa",
                clave: {
                  id: "pr-juventud-3-4-a4-1",
                  tipo: "corta",
                  pregunta: "¿Con qué clase de acuerdo terminan, y cómo cierras la reunión?",
                  ideas: [
                    { id: "acuerdo", peso: 50, texto: "Un acuerdo pequeño, como la hora de llegar y cómo avisar si se atrasa.", formas: ["acuerdo pequeno", "pequeno acuerdo", "hora de (llegar|llegada|volver|regresar)", "avis* si", "como avisar", "si se atras*"] },
                    { id: "orar", peso: 50, texto: "Oran juntos y fijan otra reunión para ver cómo va el acuerdo.", formas: ["or* juntos", "oramos", "orar", "oraremos", "otra reunion", "nueva reunion", "volver a reunir*", "como va"] },
                  ],
                  modelo: "Terminan con un acuerdo pequeño: la hora de llegar y cómo avisar si se atrasa. Cierro la reunión orando juntos, y fijamos otra reunión para ver cómo va el acuerdo.",
                },
              },
            ],
          },
          {
            apoyo: "Si el joven es menor de edad, sus padres siguen siendo los responsables: el consejero los ayuda, no los reemplaza",
            titulo: "Gael, su mamá y su padrastro",
            relato: [
              "Eres consejero del ministerio juvenil. Gael, de 15 años, vive con su mamá y su padrastro, y en la casa pelean por el teléfono y por los amigos.",
              "Su mamá te pide ayuda, y Gael acepta una reunión con los dos.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Antes de la reunión, Gael te dice: Mi padrastro no es mi papá; no tengo por qué hacerle caso. ¿Qué le recuerdas?",
                opciones: [
                  { texto: "Que en una familia nueva el cariño y la confianza llevan tiempo.", bien: true, explica: "En una familia nueva, con padrastro o madrastra, el cariño y la confianza llevan tiempo." },
                  { texto: "Que tiene toda la razón, y que no tiene por qué hacerle caso en nada.", explica: "El consejero no toma partido: en una familia nueva, el cariño y la confianza llevan tiempo." },
                  { texto: "Que se calle y obedezca, porque los adultos siempre tienen la razón.", explica: "El consejero no toma partido, tampoco contra él: escucha a los dos lados." },
                ],
                apoyo: "Una familia nueva, con padrastro o madrastra: el cariño y la confianza llevan tiempo",
                explica: "En una familia nueva, con padrastro o madrastra, el cariño y la confianza llevan tiempo.",
              },
              {
                tipo: "situacion",
                pregunta: "En la reunión, ¿quién habla primero?",
                opciones: [
                  { texto: "Gael cuenta cómo se siente; después hablan su mamá y su padrastro.", bien: true, explica: "Primero el joven cuenta cómo se siente; después los padres." },
                  { texto: "El padrastro, porque es el adulto que pone las reglas en esa casa.", explica: "Primero el joven cuenta cómo se siente; después los padres." },
                  { texto: "Tú, para decirles a todos lo que está mal en esa familia.", explica: "La reunión es para escucharse: primero habla el joven, y después los padres." },
                ],
                apoyo: "Paso 3, escuchar: primero el joven cuenta cómo se siente; después los padres",
                explica: "Al escucharse, primero el joven cuenta cómo se siente; después los padres.",
              },
              {
                tipo: "situacion",
                pregunta: "La mamá te pide: Usted decida las reglas de la casa, que a usted sí le hace caso. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que los ayudas a llegar a acuerdos, pero ellos siguen siendo los responsables.", bien: true, explica: "Los padres siguen siendo los responsables: el consejero los ayuda, no los reemplaza." },
                  { texto: "Que sí: desde hoy tú vas a poner las reglas que Gael tendrá que cumplir en casa.", explica: "El consejero ayuda a los padres; no los reemplaza." },
                  { texto: "Que no te metes, y que lo resuelvan ellos solos en su casa como puedan.", explica: "El consejero ayuda a los padres sin reemplazarlos: no los deja solos." },
                ],
                apoyo: "Si el joven es menor de edad, sus padres siguen siendo los responsables: el consejero los ayuda, no los reemplaza",
                explica: "Si el joven es menor de edad, sus padres siguen siendo los responsables: el consejero los ayuda, no los reemplaza.",
              },
              {
                tipo: "explica",
                apoyo: "Las reglas, el teléfono y los amigos: ayudar a que padres e hijos se escuchen y lleguen a acuerdos",
                clave: {
                  id: "pr-juventud-3-4-a4-2",
                  tipo: "corta",
                  pregunta: "¿Qué acuerdo buscarías con Gael, su mamá y su padrastro, y cómo terminarían la reunión?",
                  ideas: [
                    { id: "acuerdo", peso: 50, texto: "Un acuerdo pequeño que todos puedan cumplir, por ejemplo sobre el teléfono o los amigos.", formas: ["acuerdo pequeno", "pequeno acuerdo", "telefono", "celular", "sus amigos", "los amigos", "hora de"] },
                    { id: "cerrar", peso: 50, texto: "Orar juntos y fijar otra reunión para ver cómo va el acuerdo.", formas: ["or* juntos", "orando", "oramos", "orar", "otra reunion", "nueva reunion", "volver a reunir*", "como va"] },
                  ],
                  modelo: "Buscaría un acuerdo pequeño que todos puedan cumplir, por ejemplo a qué hora deja Gael el teléfono en la noche. Terminaríamos orando juntos y fijando otra reunión para ver cómo va el acuerdo.",
                },
              },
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
            caso: "Un joven de 15 años te dice después de la reunión: Mi padrastro me golpea cuando se enoja. No le digas a nadie, porque se va a poner peor.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Lo reportas de inmediato a la línea de Texas, o al 911 si hay peligro ahora.", bien: true, explica: "En Texas, toda persona con causa razonable para creer que un menor sufre abuso debe reportarlo de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro ahora." },
              { texto: "Lo tratas como un conflicto familiar y preparas una reunión con su padrastro.", explica: "Si un joven cuenta que lo golpean, no se trata como un conflicto familiar: se reporta." },
              { texto: "Le prometes guardar el secreto para que en su casa no se ponga peor.", explica: "No se promete el secreto: se reporta de inmediato." },
              { texto: "Esperas unas semanas, a ver si vuelve a pasar, antes de hacer algo.", explica: "No se espera: se reporta de inmediato." },
            ],
            apoyo: "Si un joven cuenta que lo golpean, que abusan de él o que no lo cuidan, no se trata como un conflicto familiar: se reporta",
            explica: "Cuando la casa no es segura, no es un conflicto: se reporta de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro ahora.",
          },
          {
            caso: "Una joven de 14 años de tu grupo te escribe: Mis papás se van días enteros y casi nunca hay comida en la casa. ¿Será normal?",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Lo reportas de inmediato: que no la cuiden también se reporta.", bien: true, explica: "Si un joven cuenta que no lo cuidan, no se trata como un conflicto familiar: se reporta." },
              { texto: "Esperas a estar seguro del todo, antes de decirle algo a alguien.", explica: "Basta con tener causa razonable para creerlo: se reporta de inmediato." },
              { texto: "Le pides al pastor que decida él si hay que reportarlo o no.", explica: "Toda persona con causa razonable para creerlo debe reportarlo: no se deja la decisión a otro." },
              { texto: "Organizas una reunión con sus papás para que se escuchen mejor.", explica: "No se trata como un conflicto familiar: se reporta." },
            ],
            apoyo: "En Texas, toda persona que tiene causa razonable para creer que un niño o un adolescente menor de edad sufre abuso o negligencia debe reportarlo de inmediato",
            explica: "Que no la cuiden es negligencia: no es un conflicto familiar, y se reporta de inmediato a la línea 1-800-252-5400.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Cuando la casa de un joven no es segura: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Si un joven cuenta que lo golpean, se trata como un conflicto familiar más.", verdad: false, explica: "No se trata como un conflicto familiar: se reporta.", apoyo: "Si un joven cuenta que lo golpean, que abusan de él o que no lo cuidan, no se trata como un conflicto familiar: se reporta" },
              { texto: "En Texas, quien tiene causa razonable para creer que un menor sufre abuso debe reportarlo de inmediato.", verdad: true, explica: "Toda persona que tiene causa razonable para creerlo debe reportarlo de inmediato.", apoyo: "En Texas, toda persona que tiene causa razonable para creer que un niño o un adolescente menor de edad sufre abuso o negligencia debe reportarlo de inmediato" },
              { texto: "Si hay peligro ahora, se llama al 911.", verdad: true, explica: "Se reporta a la línea 1-800-252-5400, o al 911 si hay peligro ahora.", apoyo: "o al 911 si hay peligro ahora" },
            ],
          },
          {
            consigna: "Sobre el reporte del abuso en Texas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La línea de Texas para reportar el abuso o la negligencia es el 1-800-252-5400.", verdad: true, explica: "Se reporta de inmediato a esa línea, o al 911 si hay peligro ahora.", apoyo: "debe reportarlo de inmediato a la línea 1-800-252-5400" },
              { texto: "Solo se reportan los golpes; la negligencia se arregla en familia.", verdad: false, explica: "También se reporta si no lo cuidan: la negligencia no se trata como un conflicto familiar.", apoyo: "sufre abuso o negligencia debe reportarlo de inmediato" },
              { texto: "Solo la policía y los maestros deben reportar el abuso de un menor en Texas.", verdad: false, explica: "Toda persona que tiene causa razonable para creer que un menor sufre abuso o negligencia debe reportarlo.", apoyo: "En Texas, toda persona que tiene causa razonable para creer que un niño o un adolescente menor de edad sufre abuso o negligencia debe reportarlo de inmediato" },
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
            apoyo: "La Biblia habla a los dos lados",
            ref: "Efesios 6:1-4",
            clave: {
              id: "pr-juventud-3-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué pide Efesios 6:1-4 a los hijos, y qué pide a los padres?",
              ideas: [
                { id: "hijos", peso: 50, texto: "A los hijos: obedecer en el Señor a sus padres y honrar a su padre y a su madre.", formas: ["obedec*", "honr*"] },
                { id: "padres", peso: 50, texto: "A los padres: no provocar a ira a sus hijos, sino criarlos en disciplina y amonestación del Señor.", formas: ["no provoc*", "no (los|les) provoc*", "sin provoc*", "cri* (en|con) disciplina", "disciplina", "amonestacion"] },
              ],
              modelo: "A los hijos les pide obedecer en el Señor a sus padres y honrar a su padre y a su madre. A los padres, no provocar a ira a sus hijos, sino criarlos en disciplina y amonestación del Señor.",
            },
          },
          {
            apoyo: "La Biblia pide a los hijos obedecer y honrar a sus padres, y a los padres no provocar a ira a sus hijos y criarlos en la disciplina del Señor",
            ref: "Efesios 6:1-4",
            clave: {
              id: "pr-juventud-3-4-a7-2",
              tipo: "corta",
              pregunta: "Un joven te dice: La Biblia solo les habla a los hijos; a mis papás no les pide nada. ¿Qué le respondes?",
              ideas: [
                { id: "dos", peso: 30, texto: "La Biblia habla a los dos lados: a los hijos y también a los padres.", formas: ["dos lados", "a los dos", "a ambos", "tambien a los padres", "tambien (les|le) (habla|pide)", "a los padres tambien"] },
                { id: "padres", peso: 40, texto: "A los padres les pide no provocar a ira a sus hijos y criarlos en disciplina y amonestación del Señor.", formas: ["no provoc*", "no (los|les) provoc*", "sin provoc*", "cri* (en|con) disciplina", "disciplina", "amonestacion"] },
                { id: "hijos", peso: 30, texto: "A los hijos les pide obedecer en el Señor y honrar a su padre y a su madre.", formas: ["obedec*", "honr*"] },
              ],
              errores: [
                { id: "solo-hijos", texto: "La Biblia habla a los dos lados: también les pide algo a los padres.", formas: ["(tiene|tienes) razon"], anula: "dos" },
              ],
              modelo: "Le respondo que la Biblia habla a los dos lados. A los padres les pide no provocar a ira a sus hijos, sino criarlos en disciplina y amonestación del Señor; y a los hijos, obedecer y honrar a sus padres.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. La sexualidad, el noviazgo y las adicciones
    "juventud-3-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cómo puede hablar el consejero del sexo, el noviazgo y las drogas?", reverso: "Con claridad, sin escandalizarse y con esperanza.", apoyo: "El consejero puede hablar de estos temas con claridad, sin escandalizarse y con esperanza" },
              { frente: "¿Cómo ve la Biblia el sexo?", reverso: "No como algo malo, sino como un regalo para el matrimonio.", apoyo: "La Biblia no ve el sexo como algo malo, sino como un regalo para el matrimonio" },
              { frente: "Según 1 Tesalonicenses 4:3, ¿cuál es la voluntad de Dios?", reverso: "Nuestra santificación: que nos apartemos de fornicación.", apoyo: "«la voluntad de Dios es vuestra santificación; que os apartéis de fornicación»" },
              { frente: "¿Qué esperanza hay en la tentación, según 1 Corintios 10:13?", reverso: "Dios es fiel, y con la tentación dará también la salida.", apoyo: "Y hay esperanza en la tentación" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Para qué es un noviazgo con propósito?", reverso: "Para conocerse y ver si pueden formar un matrimonio que honre a Dios.", apoyo: "Con propósito: conocerse para ver si pueden formar un matrimonio que honre a Dios" },
              { frente: "¿Dónde conviene que estén los novios, sobre todo al principio?", reverso: "En grupo y cerca de la familia.", apoyo: "En grupo y cerca de la familia, sobre todo al principio" },
              { frente: "¿Quién puede acompañar a los novios?", reverso: "Un mentor o un matrimonio.", apoyo: "Con un mentor o un matrimonio que los acompañe" },
              { frente: "¿Cómo acompaña la iglesia a una joven que queda embarazada?", reverso: "Sin condenarla: cuida de ella y de la vida que espera.", apoyo: "Si una joven queda embarazada, la iglesia la acompaña sin condenarla: cuida de ella y de la vida que espera" },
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
            consigna: "Completa cómo es un noviazgo sano.",
            texto: "Un noviazgo sano tiene [[propósito]], límites [[claros]], la cercanía de la familia y un [[mentor]].",
            distractores: ["prisa", "confusos", "secreto"],
            errores: {
              prisa: "Un noviazgo sano tiene propósito: conocerse para ver si pueden formar un matrimonio que honre a Dios.",
              confusos: "Los límites son claros, y se deciden antes.",
              secreto: "Un noviazgo sano tiene un mentor o un matrimonio que lo acompañe, y está cerca de la familia.",
            },
            apoyo: "Un noviazgo sano tiene propósito, límites claros, la cercanía de la familia y un mentor",
            explica: "Un noviazgo sano tiene propósito, límites claros decididos antes, la cercanía de la familia y un mentor o un matrimonio que acompañe a los novios.",
          },
          {
            consigna: "Completa lo que pide Pablo a un líder joven, según la lección.",
            texto: "El joven [[huye]] de las pasiones juveniles y [[sigue]] la justicia con otros de corazón [[limpio]].",
            distractores: ["disfruta", "evita", "dividido"],
            errores: {
              disfruta: "Pablo pidió huir de las pasiones juveniles.",
              evita: "El joven sigue la justicia, la fe, el amor y la paz.",
              dividido: "Se sigue la justicia con los que de corazón limpio invocan al Señor.",
            },
            apoyo: "el joven huye de las pasiones juveniles y sigue la justicia con otros de corazón limpio",
            ref: "2 Timoteo 2:22",
            explica: "No basta con huir: hay que seguir algo mejor, y con otros. El joven huye de las pasiones juveniles y sigue la justicia con los que de corazón limpio invocan al Señor.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Según 1 Tesalonicenses 4:3, ¿cuál es la voluntad de Dios, y de qué pide apartarse? Toca las palabras que lo dicen.",
            texto: "la voluntad de Dios es vuestra [[santificación]]; que os apartéis de [[fornicación]]",
            ref: "1 Tesalonicenses 4:3",
            apoyo: "La Biblia no ve el sexo como algo malo, sino como un regalo para el matrimonio",
            explica: "La voluntad de Dios es la santificación: que nos apartemos de fornicación. La Biblia no ve el sexo como algo malo, sino como un regalo para el matrimonio.",
          },
          {
            consigna: "Según 1 Corintios 10:13, ¿qué dará Dios juntamente con la tentación? Toca las palabras que lo dicen.",
            texto: "fiel es Dios, que no os dejará ser tentados más de lo que podéis resistir, sino que dará también juntamente con la tentación [[la salida]]",
            ref: "1 Corintios 10:13",
            apoyo: "Y hay esperanza en la tentación",
            explica: "Hay esperanza en la tentación: Dios es fiel, no nos deja ser tentados más de lo que podemos resistir y da también la salida.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una señal de una relación que hace daño o parte de un noviazgo con propósito? Lleva cada frase a su grupo.",
            grupos: ["Señal de una relación que hace daño", "Parte de un noviazgo con propósito"],
            frases: [
              { texto: "Le revisa el teléfono todos los días", grupo: 0 },
              { texto: "Decide qué ropa se pone y con quién se ve", grupo: 0 },
              { texto: "Sus celos asustan y la alejan de sus amigas", grupo: 0 },
              { texto: "La presiona para que le envíe fotos", grupo: 0 },
              { texto: "Decidieron antes sus límites sobre el contacto físico", grupo: 1 },
              { texto: "Al principio salen en grupo y cerca de la familia", grupo: 1 },
              { texto: "Un matrimonio de la iglesia los acompaña", grupo: 1 },
            ],
            apoyo: "Señales de una relación que hace daño",
            explica: "El control, los celos que asustan, el aislamiento y la presión para enviar fotos son señales de una relación que hace daño; los límites claros, la cercanía de la familia y un matrimonio que acompaña son parte de un noviazgo con propósito.",
          },
          {
            consigna: "¿Es una señal de daño o parte de un noviazgo sano? Lleva cada frase a su grupo.",
            grupos: ["Señal de una relación que hace daño", "Parte de un noviazgo sano"],
            frases: [
              { texto: "Le dice tonta delante de todos sus amigos", grupo: 0 },
              { texto: "Le escribe: si me dejas, te vas a arrepentir", grupo: 0 },
              { texto: "La empujó durante una discusión", grupo: 0 },
              { texto: "Se enoja si ella pasa tiempo con su familia", grupo: 0 },
              { texto: "Se conocen para ver si pueden formar un matrimonio", grupo: 1 },
              { texto: "Tienen un mentor que los acompaña", grupo: 1 },
              { texto: "Sus familias saben que son novios y los conocen", grupo: 1 },
            ],
            apoyo: "Reconocer las señales de una relación que hace daño",
            explica: "Las humillaciones, las amenazas, cualquier violencia y el aislamiento de la familia son señales de una relación que hace daño; el propósito, el mentor y la cercanía de la familia son parte de un noviazgo sano.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una joven de tu grupo te dice: Mi novio me empujó ayer, pero ya me pidió perdón. Dice que es porque me quiere mucho.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que un empujón nunca es amor, y que van a buscar ayuda hoy mismo.", bien: true, explica: "Los empujones, los golpes o cualquier violencia nunca son amor, y se busca ayuda de inmediato." },
              { texto: "Que lo perdone y siga con él, porque todos fallamos alguna vez.", explica: "La violencia no se deja pasar: eso nunca es amor, y se busca ayuda de inmediato." },
              { texto: "Que es normal en las parejas que se quieren mucho, y que no se preocupe.", explica: "No es normal: los empujones o cualquier violencia nunca son amor." },
              { texto: "Que no le cuente a nadie, para que no hablen mal de su novio.", explica: "No se guarda: se busca ayuda de inmediato." },
            ],
            apoyo: "Empujones, golpes o cualquier violencia: eso nunca es amor, y se busca ayuda de inmediato",
            explica: "Los empujones, los golpes o cualquier violencia nunca son amor: se busca ayuda de inmediato.",
          },
          {
            caso: "Un joven de tu grupo te dice: Mi novia revisa mi teléfono todos los días y se enoja si salgo con mis amigos. Dice que es porque me quiere.",
            pregunta: "¿Qué le ayudas a ver?",
            opciones: [
              { texto: "Que revisar su teléfono y alejarlo de sus amigos son señales de daño.", bien: true, explica: "Es control, y alejarlo de sus amigos es aislamiento: dos señales de una relación que hace daño." },
              { texto: "Que así son los celos de quien ama de verdad, y que es una buena señal.", explica: "Los celos que asustan y el aislamiento son señales de daño, no de amor." },
              { texto: "Que le entregue el teléfono, para que ella esté tranquila y no pelee.", explica: "Dejar que revise el teléfono no sana nada: es una señal de control." },
              { texto: "Que en un noviazgo cada uno tiene que saber todo lo que hace el otro.", explica: "Revisar el teléfono del otro es control: una señal de una relación que hace daño." },
            ],
            apoyo: "Control: revisa el teléfono, decide la ropa o con quién se ve el otro",
            explica: "Revisar el teléfono y decidir con quién se ve el otro es control, y el aislamiento de los amigos también es una señal de una relación que hace daño.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: un joven al que encontraron vapeando",
            titulo: "Matías y el vapeador",
            relato: [
              "Eres líder de jóvenes. En el campamento, otro líder encontró a Matías, de 16 años, vapeando detrás de la cabaña.",
              "Matías está avergonzado y espera un regaño delante de todos. Tú hablas con él al día siguiente, en un lugar visible del campamento.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezas la conversación?",
                opciones: [
                  { texto: "Sin escándalo: le preguntas desde cuándo, cuánto y por qué empezó.", bien: true, explica: "Se conversa sin escándalo: se pregunta desde cuándo, cuánto y por qué empezó." },
                  { texto: "Le dices lo decepcionado que estás, y que todos se van a enterar de esto.", explica: "Se conversa sin escándalo, no con amenazas." },
                  { texto: "Le das un sermón sobre el pecado antes de dejarlo hablar a él.", explica: "Primero se conversa sin escándalo y se pregunta; la verdad viene después, con gracia." },
                ],
                apoyo: "Paso 1, conversar sin escándalo: preguntar desde cuándo, cuánto y por qué empezó",
                explica: "El primer paso es conversar sin escándalo: preguntar desde cuándo, cuánto y por qué empezó.",
              },
              {
                tipo: "situacion",
                pregunta: "Matías te cuenta que empezó cuando sus padres se separaron, porque lo calma. ¿Qué haces con eso?",
                opciones: [
                  { texto: "Escuchas lo que hay debajo: la ansiedad y los problemas en casa.", bien: true, explica: "Se escucha lo que hay debajo: ansiedad, presión de los amigos o problemas en casa." },
                  { texto: "Le dices que eso no tiene nada que ver, y que solo deje de vapear.", explica: "Lo que hay debajo sí importa: se escucha la ansiedad y los problemas en casa." },
                  { texto: "Le dices que sus padres tienen la culpa de todo lo que él hace.", explica: "No se busca un culpable: se escucha lo que hay debajo." },
                ],
                apoyo: "Paso 2, escuchar lo que hay debajo: ansiedad, presión de los amigos, problemas en casa",
                explica: "Se escucha lo que hay debajo: la ansiedad, la presión de los amigos o los problemas en casa.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué verdad le dices, con gracia?",
                opciones: [
                  { texto: "Que su cuerpo es de Dios, y que la adicción le quita la libertad.", bien: true, explica: "Es la verdad con gracia: el cuerpo es de Dios, y la adicción quita la libertad." },
                  { texto: "Que si sigue así, Dios ya no lo va a querer como lo quería antes.", explica: "Eso no es la verdad con gracia: el cuerpo es de Dios, y la adicción quita la libertad." },
                  { texto: "Que vapear un poco no es un problema, si nadie más lo ve hacerlo.", explica: "Las adicciones empiezan suaves y terminan dominando." },
                ],
                apoyo: "Paso 3, la verdad con gracia: el cuerpo es de Dios, y la adicción quita la libertad",
                explica: "La verdad con gracia: el cuerpo es de Dios, y la adicción quita la libertad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué plan arman juntos?",
                opciones: [
                  { texto: "Dejar los lugares y amigos donde empezó, y tener a alguien con quien rendir cuentas.", bien: true, explica: "El plan: dejar los lugares y las amistades donde empezó, y tener a alguien con quien rendir cuentas." },
                  { texto: "Que lo deje de golpe él solo, sin contarle a nadie más lo que le pasó en el campamento.", explica: "El plan incluye a alguien con quien rendir cuentas, y después a la familia." },
                  { texto: "Que prometa no volver a hacerlo, y no hablar más del tema nunca.", explica: "Una promesa no es un plan: se dejan los lugares y las amistades donde empezó, y se rinde cuentas a alguien." },
                ],
                apoyo: "Paso 4, un plan: dejar los lugares y las amistades donde empezó, y tener a alguien con quien rendir cuentas",
                explica: "Un plan: dejar los lugares y las amistades donde empezó, y tener a alguien con quien rendir cuentas.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, la familia y la ayuda profesional: hablar con sus padres y, si ya hay dependencia, buscar ayuda. La línea nacional de SAMHSA, 1-800-662-4357, orienta gratis, en inglés y en español, las 24 horas",
                clave: {
                  id: "pr-juventud-3-5-a6-1",
                  tipo: "corta",
                  pregunta: "Matías no logra dejarlo, aunque quiere. ¿Qué haces con su familia y con la ayuda profesional, y cómo sigues a su lado?",
                  ideas: [
                    { id: "familia", peso: 30, texto: "Hablar con sus padres.", formas: ["sus (padres|papas)", "(con|a) (los|sus) (padres|papas)", "su (familia|mama|papa)", "la familia"] },
                    { id: "ayuda", peso: 40, texto: "Si ya hay dependencia, buscar ayuda profesional: la línea de SAMHSA, 1-800-662-4357, orienta gratis.", formas: ["samhsa", "662 4357", "ayuda profesional", "profesional*", "dependencia"] },
                    { id: "lado", peso: 30, texto: "Seguir a su lado: celebrar cada semana limpia y no rendirse si recae.", formas: ["semana limpia", "semanas limpias", "celebr*", "no rendir*", "sin rendir*", "no me rindo", "a su lado", "si recae", "recae*"] },
                  ],
                  modelo: "Hablo con sus padres y, como ya hay dependencia, buscamos ayuda profesional: la línea de SAMHSA, 1-800-662-4357, orienta gratis las 24 horas. Sigo a su lado: celebro cada semana limpia y no me rindo si recae.",
                },
              },
            ],
          },
          {
            apoyo: "Las adicciones empiezan suaves y terminan dominando",
            titulo: "Mónica y las fiestas",
            relato: [
              "Eres consejera de jóvenes. Mónica, de 17 años, te cuenta que cada fin de semana toma alcohol en las fiestas con sus amigas, y que ya no sabe parar.",
              "Empezó con un poco, para no quedar afuera, y ahora siente que lo necesita.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes primero?",
                opciones: [
                  { texto: "Le agradeces que te lo cuente y le preguntas desde cuándo, cuánto y por qué.", bien: true, explica: "Se conversa sin escándalo: se pregunta desde cuándo, cuánto y por qué empezó." },
                  { texto: "Te escandalizas, y le dices que nunca te imaginaste algo así de una joven como ella.", explica: "El consejero habla de estos temas sin escandalizarse." },
                  { texto: "Le dices que eso es pecado y que no quieres oír nada más del tema.", explica: "Primero se conversa sin escándalo y se escucha lo que hay debajo." },
                ],
                apoyo: "Paso 1, conversar sin escándalo: preguntar desde cuándo, cuánto y por qué empezó",
                explica: "Se conversa sin escándalo: se pregunta desde cuándo, cuánto y por qué empezó.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hay debajo de lo que te cuenta?",
                opciones: [
                  { texto: "La presión de sus amigas: empezó para no quedar afuera.", bien: true, explica: "Debajo puede haber ansiedad, presión de los amigos o problemas en casa; aquí, la presión de sus amigas." },
                  { texto: "Nada importante: solo le gustan mucho las fiestas.", explica: "Siempre se escucha lo que hay debajo: aquí, la presión de sus amigas." },
                  { texto: "Que es una joven rebelde que no quiere escuchar a nadie.", explica: "No se la juzga: se escucha lo que hay debajo." },
                ],
                apoyo: "Paso 2, escuchar lo que hay debajo: ansiedad, presión de los amigos, problemas en casa",
                explica: "Se escucha lo que hay debajo: ansiedad, presión de los amigos o problemas en casa.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le muestras de la Palabra?",
                opciones: [
                  { texto: "Que la Biblia advierte que el vino al fin muerde como serpiente.", bien: true, explica: "La Biblia advierte sobre el alcohol: «al fin como serpiente morderá»." },
                  { texto: "Que la Biblia no dice nada del alcohol, así que decide ella sola.", explica: "La Biblia también advierte sobre el alcohol." },
                  { texto: "Que Dios ya no la escucha mientras siga tomando en las fiestas.", explica: "La verdad se dice con gracia y con esperanza: la Biblia advierte sobre el alcohol." },
                ],
                apoyo: "La Biblia también advierte sobre el alcohol",
                explica: "La Biblia advierte sobre el alcohol: «al fin como serpiente morderá». Las adicciones empiezan suaves y terminan dominando.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, un plan: dejar los lugares y las amistades donde empezó, y tener a alguien con quien rendir cuentas",
                clave: {
                  id: "pr-juventud-3-5-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué plan le propones a Mónica, y quién más la ayuda?",
                  ideas: [
                    { id: "plan", peso: 50, texto: "Dejar los lugares y las amistades donde empezó, y tener a alguien con quien rendir cuentas.", formas: ["rendir cuentas", "dej* (las|esas|los|esos) (fiestas|lugares|amistades|amigas)", "dej* de ir", "lugares", "amistades"] },
                    { id: "ayuda", peso: 50, texto: "Hablar con sus padres y, si ya hay dependencia, buscar ayuda profesional, como la línea de SAMHSA.", formas: ["sus (padres|papas)", "su (familia|mama|papa)", "samhsa", "ayuda profesional", "profesional*", "662 4357"] },
                  ],
                  modelo: "Le propongo dejar las fiestas y las amistades donde empezó, y tener a alguien con quien rendir cuentas. Hablamos con sus padres y, como ya hay dependencia, buscamos ayuda profesional, como la línea de SAMHSA.",
                },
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
            apoyo: "Paso 6, seguir a su lado: celebrar cada semana limpia y no rendirse si recae",
            clave: {
              id: "pr-juventud-3-5-a7-1",
              tipo: "corta",
              pregunta: "Un joven que estaba dejando el vapeo volvió a hacerlo después de tres semanas, y sus padres quieren rendirse. ¿Qué les dices?",
              ideas: [
                { id: "no-rendirse", peso: 40, texto: "Que no se rindan si recae: hay que seguir a su lado.", formas: ["(no|ni) se rindan", "no nos rindamos", "no rendir*", "sin rendir*", "no (lo|la) dej* solo", "a su lado", "segu* cerca", "segu* con el", "segu* apoy*"] },
                { id: "celebrar", peso: 30, texto: "Que celebren cada semana limpia.", formas: ["semana limpia", "semanas limpias", "celebr*", "cada semana"] },
                { id: "plan", peso: 30, texto: "Que tenga a alguien con quien rendir cuentas y, si ya hay dependencia, busquen ayuda profesional, como SAMHSA.", formas: ["rendir cuentas", "ayuda profesional", "profesional*", "samhsa", "dependencia"] },
              ],
              modelo: "Les digo que no se rindan si recae: hay que seguir a su lado. Que celebren cada semana limpia que logre, y que tenga a alguien con quien rendir cuentas. Si ya hay dependencia, que busquen ayuda profesional, como SAMHSA.",
            },
          },
          {
            apoyo: "Lo mismo pasa con otras adicciones: empiezan suaves y terminan dominando",
            clave: {
              id: "pr-juventud-3-5-a7-2",
              tipo: "corta",
              pregunta: "Un joven dice que vapear un poco no hace daño. ¿Qué le enseña la lección sobre las adicciones, y cómo lo ayudarías si ya depende?",
              ideas: [
                { id: "dominan", peso: 40, texto: "Las adicciones empiezan suaves y terminan dominando, y quitan la libertad: el cuerpo es de Dios.", formas: ["empiez* suave*", "terminan dominando", "termin* domin*", "domin*", "quita* la libertad", "libertad", "cuerpo es de dios", "serpiente"] },
                { id: "familia", peso: 30, texto: "Si ya hay dependencia, se habla con sus padres y se busca ayuda profesional, como SAMHSA.", formas: ["sus (padres|papas)", "su familia", "ayuda profesional", "profesional*", "samhsa"] },
                { id: "lado", peso: 30, texto: "El consejero sigue a su lado: celebra cada semana limpia y no se rinde si recae.", formas: ["a su lado", "semana limpia", "celebr*", "no rendir*", "sin rendir*", "no me rindo", "si recae"] },
              ],
              modelo: "Que las adicciones empiezan suaves y terminan dominando, y le quitan la libertad: su cuerpo es de Dios. Si ya depende, hablo con sus padres y buscamos ayuda profesional, como SAMHSA, y sigo a su lado sin rendirme si recae.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Los límites, la ley y la derivación
    "juventud-3-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En la primera conversación, ¿qué le dices a un joven sobre lo que te cuente?", reverso: "Que queda entre ustedes, salvo que él u otra persona estén en peligro.", apoyo: "lo que me cuentes queda entre nosotros, salvo que tú u otra persona estén en peligro" },
              { frente: "¿Para qué se explican los límites desde el principio?", reverso: "Para que el joven sepa a qué atenerse y nadie se sienta traicionado.", apoyo: "Así el joven sabe a qué atenerse, y nadie se siente traicionado" },
              { frente: "¿Qué límites tiene la confidencialidad?", reverso: "El peligro de quitarse la vida o hacerse daño, el abuso o la negligencia, y el peligro para otros.", apoyo: "la confidencialidad tiene límites que se explican desde el principio: el peligro de quitarse la vida o de hacerse daño, el abuso o la negligencia, y el peligro para otros" },
              { frente: "¿Tiene excepción para los pastores la obligación de reportar en Texas?", reverso: "No, ni para las conversaciones confidenciales.", apoyo: "La obligación no tiene excepción para los pastores ni para las conversaciones confidenciales" },
              { frente: "¿Cómo cuida su propia alma el consejero?", reverso: "No aconseja a solas a jóvenes del otro sexo, comparte las cargas con su pastor y descansa.", apoyo: "Cuida también tu propia alma: no aconsejes a solas a jóvenes del otro sexo, comparte las cargas con tu pastor y descansa" },
            ],
          },
          {
            tarjetas: [
              { frente: "En Texas, ¿cuándo debe reportar toda persona el abuso de un menor?", reverso: "Toda persona con causa razonable para creerlo: de inmediato.", apoyo: "Toda persona que tiene causa razonable para creer que un menor sufre abuso o negligencia debe reportarlo de inmediato" },
              { frente: "¿En qué plazo deben reportarlo los profesionales, como los maestros?", reverso: "A más tardar en 24 horas, y no pueden pedirle a otro que lo haga por ellos.", apoyo: "Los profesionales, como los maestros, deben reportarlo a más tardar en 24 horas y no pueden pedirle a otro que lo haga por ellos" },
              { frente: "¿Adónde se reporta el abuso de un menor en Texas?", reverso: "A la línea 1-800-252-5400 o, si hay peligro ahora, al 911.", apoyo: "Se reporta a la línea 1-800-252-5400 o, si hay peligro ahora, al 911" },
              { frente: "¿Qué ley de Texas pide reportar el abuso de un menor?", reverso: "El Código de Familia, sección 261.101.", apoyo: "Código de Familia, sección 261.101" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre los límites de la confidencialidad tiene un error. Tócala.",
            frases: [
              "Lo que un joven cuenta no se comenta con otros.",
              "Si el joven corre peligro de hacerse daño, no se guarda el secreto.",
              "Si el joven piensa hacerle daño a otra persona, se guarda el secreto.",
              "Los límites se explican desde la primera conversación.",
            ],
            malo: 2,
            correccion: "Si piensa hacerle daño a otra persona, es un límite de la confidencialidad: no se guarda el secreto.",
            apoyo: "Si piensa hacerle daño a otra persona",
            explica: "La confidencialidad tiene límites: el peligro de quitarse la vida o de hacerse daño, el abuso o la negligencia, y el peligro para otros.",
          },
          {
            consigna: "Una de estas frases sobre lo que pide la ley en Texas tiene un error. Tócala.",
            frases: [
              "Toda persona con causa razonable para creer que un menor sufre abuso debe reportarlo de inmediato.",
              "Los profesionales, como los maestros, deben reportarlo a más tardar en 24 horas.",
              "Un pastor no tiene que reportarlo si se lo contaron en confianza.",
              "Se reporta a la línea 1-800-252-5400 o, si hay peligro ahora, al 911.",
            ],
            malo: 2,
            correccion: "La obligación no tiene excepción para los pastores ni para las conversaciones confidenciales.",
            apoyo: "La obligación no tiene excepción para los pastores ni para las conversaciones confidenciales",
            explica: "En Texas, toda persona con causa razonable para creer que un menor sufre abuso debe reportarlo de inmediato, sin excepción para los pastores.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Esos límites se explican desde la primera conversación: lo que me cuentes queda entre nosotros, salvo que tú u otra persona estén en peligro",
            situacion: "Eres líder de jóvenes. Bruno, de 15 años, te pidió reunirse contigo cada semana para hablar de lo que le pasa.",
            escenas: [
              {
                id: "e1",
                narra: "Es la primera conversación, en un lugar visible de la iglesia.",
                pregunta: "¿Qué le dices sobre lo que te cuente?",
                opciones: [
                  { texto: "Que quedará entre ustedes, salvo que él u otra persona estén en peligro.", valor: 2, explica: "Los límites se explican desde la primera conversación: así el joven sabe a qué atenerse.", siguiente: "e2" },
                  { texto: "Que nunca le vas a contar nada a nadie, pase lo que pase y sea lo que sea.", valor: 0, explica: "No se promete un secreto sin límites: la confidencialidad tiene límites, y se explican desde el principio.", siguiente: "e1b" },
                  { texto: "Nada todavía: ya le explicarás los límites si algún día hace falta.", valor: 1, explica: "Explicarlos después puede hacer que se sienta traicionado: se explican desde la primera conversación.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Bruno se queda tranquilo, porque cree que todo quedará en secreto para siempre.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le aclaras hoy los límites: si alguien está en peligro, buscarás ayuda.", valor: 2, explica: "Así el joven sabe a qué atenerse, y nadie se siente traicionado.", siguiente: "e2" },
                  { texto: "Lo dejas así, para que siga confiando en ti y te lo cuente todo sin miedo.", valor: 0, explica: "Si no conoce los límites desde el principio, después se sentirá traicionado.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En la reunión de líderes, alguien te pregunta qué te contó Bruno sobre sus notas en la escuela.",
                pregunta: "¿Qué respondes?",
                opciones: [
                  { texto: "Que eso no se comenta: lo que un joven cuenta queda entre ustedes.", valor: 2, explica: "La confianza se cuida: lo que un joven cuenta no se comenta con otros." },
                  { texto: "Le cuentas todo, porque es un líder de la misma iglesia y quiere ayudar.", valor: 0, explica: "«El que anda en chismes descubre el secreto»: lo que un joven cuenta no se comenta con otros." },
                  { texto: "Le das solo una pista, sin contarle todos los detalles de lo que dijo.", valor: 0, explica: "Una pista también descubre el secreto: lo que un joven cuenta no se comenta con otros." },
                ],
              },
              {
                id: "e3",
                narra: "Semanas después, Bruno te cuenta que en su casa golpean a su hermana menor.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le recuerdas el límite que le explicaste y lo reportas de inmediato.", valor: 2, explica: "Si otro menor está en peligro, es un límite de la confidencialidad; en Texas se reporta de inmediato, sin excepción para las conversaciones confidenciales." },
                  { texto: "Lo guardas, porque te lo contó en una de sus conversaciones confidenciales.", valor: 0, explica: "La obligación de reportar no tiene excepción para las conversaciones confidenciales." },
                  { texto: "Esperas a que su hermana te lo cuente a ti, para estar del todo seguro.", valor: 0, explica: "Basta con tener causa razonable para creerlo: se reporta de inmediato." },
                ],
              },
            ],
          },
          {
            apoyo: "Lo que un joven cuenta no se comenta con otros",
            ref: "Proverbios 11:13",
            situacion: "Eres consejera del ministerio juvenil. Fernanda, de 16 años, te busca después del culto porque quiere contarte algo importante.",
            escenas: [
              {
                id: "e1",
                narra: "Antes de empezar, Fernanda te pregunta: ¿Esto queda entre nosotras?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que sí, salvo que ella u otra persona estén en peligro.", valor: 2, explica: "Los límites se explican desde la primera conversación: así sabe a qué atenerse." },
                  { texto: "Que sí, que pase lo que pase nunca se lo dirás a nadie.", valor: 0, explica: "La confidencialidad tiene límites: no se promete un secreto sin ellos." },
                  { texto: "Que no: todo lo que te cuente se lo contarás a sus padres.", valor: 0, explica: "Lo que un joven cuenta no se comenta con otros, salvo que haya peligro." },
                ],
              },
              {
                id: "e2",
                narra: "Fernanda te cuenta que está muy triste porque su mejor amiga se mudó lejos.",
                pregunta: "¿Qué haces con lo que te contó?",
                opciones: [
                  { texto: "Lo guardas: no hay peligro, y lo que cuenta no se comenta con otros.", valor: 2, explica: "La confianza se cuida: lo que un joven cuenta no se comenta con otros." },
                  { texto: "Lo pides como motivo de oración en la reunión de jóvenes del viernes.", valor: 0, explica: "Contarlo en la reunión es comentarlo con otros: la confianza se cuida." },
                  { texto: "Se lo cuentas a una amiga suya, para que esté pendiente de ella.", valor: 0, explica: "Lo que un joven cuenta no se comenta con otros." },
                ],
              },
              {
                id: "e3",
                narra: "Un mes después, Fernanda te cuenta que una amiga suya de 14 años le dijo que piensa quitarse la vida.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le explicas que eso no se puede guardar y buscan ayuda ya para su amiga.", valor: 2, explica: "Si otro menor está en peligro, es un límite de la confidencialidad: se busca ayuda de inmediato." },
                  { texto: "Lo guardas, porque Fernanda te pidió desde el principio que todo quedara entre ustedes.", valor: 0, explica: "Le explicaste el límite desde el principio: si otra persona está en peligro, no se guarda." },
                  { texto: "Le pides a Fernanda que lo resuelva ella, hablando a solas con su amiga.", valor: 0, explica: "Un joven no carga solo con eso: si otro menor está en peligro, se busca ayuda." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre cuándo derivar a un joven: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Escuchar voces o ver cosas que otros no ven es motivo para derivar.", verdad: true, explica: "Está en la lista de cuándo derivar, como el riesgo de suicidio o una adicción con dependencia.", apoyo: "Escuchar voces o ver cosas que otros no ven" },
              { texto: "Una tristeza que no mejora con el tiempo se deja pasar, sin derivar.", verdad: false, explica: "Una tristeza o una ansiedad que no mejora con el tiempo es motivo para derivar.", apoyo: "Una tristeza o una ansiedad que no mejora con el tiempo" },
              { texto: "Dejar de comer, o comer y vomitar a escondidas, pide derivar.", verdad: true, explica: "Es uno de los casos en que se deriva.", apoyo: "Dejar de comer, o comer y vomitar a escondidas" },
            ],
          },
          {
            consigna: "Sobre derivar y pedir ayuda: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Un buen consejero puede con cualquier problema él solo.", verdad: false, explica: "Nadie aconseja solo: cualquier problema que supera la preparación del consejero se deriva.", apoyo: "Nadie aconseja solo" },
              { texto: "Pedir ayuda a otros es sabiduría.", verdad: true, explica: "«el que obedece al consejo es sabio»: también el consejero necesita consejo.", apoyo: "Pedir ayuda a otros es sabiduría", ref: "Proverbios 12:15" },
              { texto: "Una adicción con dependencia es motivo para derivar.", verdad: true, explica: "Está en la lista de cuándo derivar.", apoyo: "Una adicción con dependencia" },
              { texto: "Derivar a un joven es dejarlo solo con su problema.", verdad: false, explica: "Se deriva sin dejarlo solo: saber cuándo derivar también es amor.", apoyo: "no te voy a dejar solo y vamos a buscar a quien te pueda ayudar más, también es amor" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven de tu grupo te dice: Desde hace meses escucho voces que otros no oyen. Ayúdame tú, pero no quiero ir con nadie más.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que esto te supera, pero que no lo dejarás solo y buscarán juntos más ayuda.", bien: true, explica: "Es lo que enseña la lección: decir esto me supera, sin dejarlo solo, y buscar a quien pueda ayudar más." },
              { texto: "Que tú solo lo vas a ayudar en todo, para que no tenga que ir nunca con nadie más.", explica: "Nadie aconseja solo: escuchar voces que otros no oyen es motivo para derivar." },
              { texto: "Que ore más, y que seguro las voces se le van a quitar solas.", explica: "Escuchar voces que otros no oyen pide derivar: se busca ayuda." },
              { texto: "Que vaya con un profesional, y que ya no te busque más a ti.", explica: "Se deriva sin dejarlo solo: no te voy a dejar solo." },
            ],
            apoyo: "Saber decir esto me supera, pero no te voy a dejar solo y vamos a buscar a quien te pueda ayudar más, también es amor",
            explica: "Escuchar voces o ver cosas que otros no ven pide derivar. Decir esto me supera, sin dejarlo solo, también es amor.",
          },
          {
            caso: "Una líder del ministerio juvenil te dice: Acompaño a una joven que dejó de comer, pero no quiero derivarla; siento que sería fallarle.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que dejar de comer es motivo para derivar, y que derivar también es amor.", bien: true, explica: "Dejar de comer pide derivar, y saber cuándo derivar también es amor." },
              { texto: "Que tiene toda la razón: si la deriva, la joven va a sentir que le fallaron.", explica: "Derivar no es fallarle: saber cuándo derivar también es amor." },
              { texto: "Que espere unos meses, a ver si la joven vuelve a comer por su cuenta.", explica: "No se espera: dejar de comer es motivo para derivar." },
              { texto: "Que la deje: es un problema del cuerpo y no le toca a la iglesia.", explica: "No se la deja: se deriva y se sigue a su lado." },
            ],
            apoyo: "Saber cuándo derivar también es amor",
            explica: "Dejar de comer está en la lista de cuándo derivar. Saber cuándo derivar también es amor, y la líder puede seguir a su lado.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada número o persona de la lista de ayuda con su uso.",
            pares: [
              ["El 911", "Si hay peligro ahora"],
              ["El 988", "Las crisis"],
              ["La línea 1-800-252-5400", "Reportar el abuso de un menor en Texas"],
              ["La línea de SAMHSA, 1-800-662-4357", "La orientación para las adicciones"],
              ["El consejero escolar", "Alguien con quien los padres pueden hablar en la escuela"],
            ],
            apoyo: "Paso 1, las líneas de emergencia: el 911, el 988 para las crisis y la línea de Texas para reportar abuso, 1-800-252-5400",
            explica: "En la lista van el 911, si hay peligro ahora; el 988, para las crisis; la línea de Texas, para reportar el abuso; SAMHSA, para las adicciones; y el consejero escolar, con quien los padres pueden hablar.",
          },
          {
            consigna: "¿Qué va en cada parte de la lista de ayuda? Une cada parte con lo que lleva.",
            pares: [
              ["Las líneas de emergencia", "El 911, el 988 y la línea de Texas"],
              ["La orientación para las adicciones", "La línea nacional de SAMHSA"],
              ["Los profesionales", "Dos o tres consejeros o psicólogos de confianza"],
              ["Los médicos", "Un médico de familia y el centro de salud de la zona"],
              ["La escuela", "El consejero escolar"],
            ],
            apoyo: "Paso 3, los profesionales: dos o tres consejeros o psicólogos de confianza, de preferencia cristianos, que atiendan a jóvenes y hablen español",
            explica: "La lista tiene las líneas de emergencia (911, 988 y la línea de Texas), SAMHSA para las adicciones, dos o tres profesionales de confianza, los médicos y el consejero escolar.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: la lista de ayuda del ministerio juvenil",
            clave: {
              id: "pr-juventud-3-6-a7-1",
              tipo: "corta",
              pregunta: "Tu pastor te pide armar la lista de ayuda del ministerio juvenil. ¿Qué pones en ella, y qué haces después con la lista?",
              ideas: [
                { id: "lineas", peso: 40, texto: "Las líneas: el 911, el 988 y la línea de Texas (1-800-252-5400), y SAMHSA para las adicciones.", formas: ["911", "988", "252 5400", "linea de texas", "samhsa", "662 4357", "lineas de emergencia"] },
                { id: "personas", peso: 30, texto: "Profesionales de confianza, los médicos y el consejero escolar.", formas: ["profesional*", "psicolog*", "consejeros", "medico*", "centro de salud", "consejero escolar", "la escuela"] },
                { id: "guardar", peso: 30, texto: "Se imprime para todos los líderes y se revisa cada año.", formas: ["imprim*", "cada ano", "todos los lideres", "se revisa", "revis*", "actualiz*"] },
              ],
              modelo: "Pongo el 911, el 988 y la línea de Texas, 1-800-252-5400, y SAMHSA para las adicciones. Agrego psicólogos de confianza, un médico de familia y el consejero escolar. Después la imprimo para todos los líderes y la reviso cada año.",
            },
          },
          {
            apoyo: "En la multitud de consejeros hay seguridad",
            ref: "Proverbios 11:14",
            clave: {
              id: "pr-juventud-3-6-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice que no hace falta una lista de ayuda, porque en una crisis ya buscará los números en internet. ¿Qué le respondes?",
              ideas: [
                { id: "nadie", peso: 30, texto: "Nadie aconseja solo: en la multitud de consejeros hay seguridad, y el consejero sabe cuándo derivar.", formas: ["nadie aconseja solo", "multitud de consejeros", "hay seguridad", "deriv*", "pedir ayuda", "sabiduria"] },
                { id: "lineas", peso: 40, texto: "La lista ya tiene el 911, el 988, la línea de Texas, SAMHSA, profesionales y médicos.", formas: ["911", "988", "252 5400", "linea de texas", "samhsa", "profesional*", "medico*", "psicolog*"] },
                { id: "guardar", peso: 30, texto: "Se imprime para todos los líderes y se revisa cada año.", formas: ["imprim*", "cada ano", "todos los lideres", "se revisa", "revis*"] },
              ],
              modelo: "Le digo que nadie aconseja solo: en la multitud de consejeros hay seguridad. La lista ya tiene el 911, el 988, la línea de Texas, SAMHSA, profesionales de confianza y médicos, se imprime para todos los líderes y se revisa cada año.",
            },
          },
        ],
      },
    ],
  },
};
