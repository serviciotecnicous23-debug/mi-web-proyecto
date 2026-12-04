/**
 * Las prácticas de la materia `intercesion-3` (especialidad Intercesión y oración): el ayuno bíblico. Hechas solo con lo
 * que dice cada lección (server/academia/contenido/intercesion-3.ts), con la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien enseña o acompaña un tiempo de ayuno en la iglesia (el grupo de intercesión, el líder de
 * célula, el maestro de la escuela dominical). En la salud (enfermedades, medicinas, embarazo y lactancia, trastornos de
 * la alimentación, personas mayores y menores de edad), las opciones buenas son las de la lección: consultar al médico
 * antes de ayunar y buscar otra forma, como un ayuno parcial; y, si durante el ayuno hay mareo fuerte, dolor o confusión,
 * suspenderlo y buscar ayuda. Ningún ayuno extremo es una opción buena: el de Moisés fue extraordinario y no es un modelo
 * para imitar, y el ayuno sin agua es excepcional y breve, y puede ser peligroso. No se repiten las actividades de
 * n1-oracion.ts ni de n2-disciplinas.ts, que también tratan el ayuno.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_INTERCESION_3: PracticasMateria = {
  materia: "intercesion-3",
  mision: {
    titulo: "Un tiempo de ayuno para toda la iglesia",
    intro: "El pastor te pidió preparar y acompañar, con el grupo de intercesión, un tiempo de ayuno y oración para toda la iglesia. Vas a enseñar qué es el ayuno bíblico, recordar los ayunos del Antiguo Testamento y los de Jesús y la iglesia, mostrar el ayuno que Dios escogió, organizar cada paso cuidando la salud de todos y advertir los peligros, para que el ayuno dé sus frutos. Repasa las seis lecciones para tener listo cada paso.",
    cierre: "Ya sabes enseñar y acompañar un tiempo de ayuno: dejar de comer por un tiempo para buscar a Dios, delante del Padre y no para que nos vean; unirlo a la oración, a la Palabra y a la misericordia; empezar con poco y cuidar la salud, consultando al médico cuando hace falta; y recibir sus frutos con humildad. El ayuno es decirle a Dios: te necesito más que al pan.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. ¿Qué es el ayuno bíblico?
    "intercesion-3-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según la Biblia, ¿qué es ayunar?", reverso: "Dejar de comer por un tiempo para buscar a Dios.", apoyo: "En la Biblia, ayunar es dejar de comer por un tiempo para buscar a Dios" },
              { frente: "Al enseñar sobre el ayuno, ¿qué da por hecho Jesús?", reverso: "Que sus discípulos ayunarán: no dice si ayunáis, sino cuando ayunéis.", apoyo: "Da por hecho que sus discípulos ayunarán" },
              { frente: "¿Delante de quién se ayuna?", reverso: "Delante del Padre, que ve en lo secreto; no para que nos vean.", apoyo: "Se ayuna delante del Padre que ve en lo secreto" },
              { frente: "¿A qué va unido el ayuno?", reverso: "A la oración y a la Palabra.", apoyo: "Va unido a la oración y a la Palabra" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Para qué se ayuna en la Biblia?", reverso: "Para humillarse, orar con más dedicación, pedir dirección o expresar arrepentimiento y dolor.", apoyo: "para humillarse delante de él, para orar con más dedicación, para pedir dirección o para expresar arrepentimiento y dolor" },
              { frente: "¿Cuándo anunció Jesús que ayunarían sus discípulos?", reverso: "Cuando el esposo les fuera quitado.", apoyo: "anunció que sus discípulos ayunarían cuando el esposo les fuera quitado" },
              { frente: "Según Joel, ¿qué hay que rasgar?", reverso: "El corazón, y no los vestidos.", apoyo: "Rasgad vuestro corazón, y no vuestros vestidos" },
              { frente: "¿Qué le decimos a Dios cuando ayunamos?", reverso: "Que lo necesitamos más que al pan.", apoyo: "El ayuno es decirle a Dios: te necesito más que al pan" },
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
            consigna: "Completa qué es el ayuno en la Biblia.",
            texto: "En la Biblia, ayunar es dejar de [[comer]] por un tiempo para buscar a Dios: para humillarse, para orar con más dedicación, para pedir [[dirección]] o para expresar arrepentimiento y [[dolor]].",
            distractores: ["dormir", "aplausos", "orgullo"],
            errores: {
              dormir: "En la Biblia, ayunar es dejar de comer por un tiempo, no de dormir.",
              aplausos: "El ayuno se hace delante del Padre, no para que nos vean: se ayuna para pedir dirección.",
              orgullo: "Se ayuna para humillarse y para expresar arrepentimiento y dolor, no orgullo.",
            },
            apoyo: "En la Biblia, ayunar es dejar de comer por un tiempo para buscar a Dios",
            ref: "Mateo 6:16-18",
            explica: "En la Biblia, ayunar es dejar de comer por un tiempo para buscar a Dios: para humillarse, orar con más dedicación, pedir dirección o expresar arrepentimiento y dolor.",
          },
          {
            consigna: "Completa lo que es el ayuno y cómo se hace.",
            texto: "Ayunar es dejar de comer por un tiempo para [[buscar]] a Dios; se hace delante del [[Padre]], no para que nos vean, y va unido a la oración y a la [[Palabra]].",
            distractores: ["obligar", "público", "dieta"],
            errores: {
              obligar: "El ayuno no es una huelga de hambre para obligar a Dios: se ayuna para buscarlo.",
              "público": "Se ayuna delante del Padre que ve en lo secreto, no para que nos vean.",
              dieta: "El ayuno no es una dieta: va unido a la oración y a la Palabra.",
            },
            apoyo: "Ayunar es dejar de comer por un tiempo para buscar a Dios",
            ref: "Mateo 6:16-18",
            explica: "Ayunar es dejar de comer por un tiempo para buscar a Dios. Se hace delante del Padre, no para que nos vean, y va unido a la oración y a la Palabra.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Por el profeta Joel, Dios llama a su pueblo. ¿Cómo pide que se conviertan a él? Toca las palabras que lo dicen.",
            texto: "convertíos a mí [[con todo vuestro corazón]], con ayuno y lloro y lamento",
            apoyo: "El ayuno vale cuando acompaña un corazón que se vuelve a Dios",
            ref: "Joel 2:12",
            explica: "Dios llama: «convertíos a mí con todo vuestro corazón, con ayuno y lloro y lamento». El ayuno vale cuando acompaña un corazón que se vuelve a Dios.",
          },
          {
            consigna: "Por Joel, Dios aclara lo que importa en el ayuno. ¿Qué pide rasgar? Toca las palabras que lo dicen.",
            texto: "Rasgad [[vuestro corazón]], y no vuestros vestidos",
            apoyo: "Se ayuna delante del Padre que ve en lo secreto, con un corazón que se vuelve a él",
            ref: "Joel 2:13",
            explica: "Lo que importa es el corazón: «Rasgad vuestro corazón, y no vuestros vestidos». Se ayuna con un corazón que se vuelve a Dios.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven del grupo de intercesión te dice: Jesús nunca habló de ayunar; eso era cosa de los fariseos.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que Jesús dijo cuando ayunéis: daba por hecho que sus discípulos ayunarían.", bien: true, explica: "Jesús no dice si ayunáis, sino cuando ayunéis: lo espera de sus discípulos." },
              { texto: "Que tiene razón: Jesús enseñó a orar, pero nunca dijo nada sobre ayunar ni cómo.", explica: "Jesús enseñó cómo ayunar: no para mostrarlo a los hombres, sino delante del Padre. Y dijo cuando ayunéis." },
              { texto: "Que el ayuno era solo para el tiempo en que Jesús estaba aquí en la tierra.", explica: "Es al revés: mientras el esposo estaba con ellos era tiempo de fiesta; los días de ayunar son los nuestros." },
              { texto: "Que Jesús lo dejó al gusto de cada uno, sin esperarlo de sus discípulos.", explica: "Jesús dijo cuando ayunéis: lo espera de sus discípulos." },
            ],
            apoyo: "Jesús dijo cuando ayunéis: lo espera de sus discípulos",
            ref: "Mateo 6:16-18",
            explica: "Jesús no dice si ayunáis, sino cuando ayunéis: da por hecho que sus discípulos ayunarán, y enseña cómo hacerlo delante del Padre.",
          },
          {
            caso: "Una hermana de la clase te dice: Los discípulos de Jesús no ayunaban; entonces nosotros tampoco tenemos que ayunar.",
            pregunta: "¿Qué le explicas?",
            opciones: [
              { texto: "Que Jesús anunció que ayunarían cuando el esposo les fuera quitado.", bien: true, explica: "Jesús añadió: «Pero vendrán días cuando el esposo les será quitado, y entonces ayunarán»." },
              { texto: "Que tiene razón: el ayuno se terminó para siempre cuando Jesús vino a la tierra.", explica: "Mientras el esposo estaba con ellos era tiempo de fiesta, pero Jesús anunció días de ayuno: esos días son los nuestros." },
              { texto: "Que el ayuno es solo para los que están tristes, y ella no lo está.", explica: "En la Biblia se ayuna para humillarse, orar con más dedicación, pedir dirección o expresar arrepentimiento y dolor." },
              { texto: "Que los días de ayunar fueron los de los apóstoles, no los nuestros.", explica: "Esos días son los nuestros: la iglesia ayuna mientras espera a su Señor." },
            ],
            apoyo: "Esos días son los nuestros: la iglesia ayuna mientras espera a su Señor",
            ref: "Mateo 9:14-15",
            explica: "Mientras el esposo estaba con ellos era tiempo de fiesta, pero Jesús anunció que ayunarían cuando les fuera quitado. Esos días son los nuestros: la iglesia ayuna mientras espera a su Señor.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es ayuno bíblico, una dieta o una forma de presionar a Dios? Lleva cada frase a su grupo.",
            grupos: ["Ayuno bíblico", "Una dieta", "Presionar a Dios"],
            frases: [
              { texto: "Dejar la comida un día para pedir dirección antes de mudarse", grupo: 0 },
              { texto: "Dejar de comer para expresar dolor por un pecado y volver a Dios", grupo: 0 },
              { texto: "Dejar el almuerzo para orar con más dedicación por la iglesia", grupo: 0 },
              { texto: "Dejar de comer para bajar de peso antes de una boda", grupo: 1 },
              { texto: "Saltarse la cena para que la ropa le quede mejor", grupo: 1 },
              { texto: "No comer hasta que Dios haga lo que uno le pide", grupo: 2 },
              { texto: "Una huelga de hambre para que Dios no tenga más remedio", grupo: 2 },
            ],
            apoyo: "No es una dieta para bajar de peso ni una huelga de hambre para obligar a Dios",
            ref: "Joel 2:12-13",
            explica: "Ayunar es dejar de comer por un tiempo para buscar a Dios. No es una dieta para bajar de peso ni una huelga de hambre para obligar a Dios.",
          },
          {
            consigna: "¿Busca a Dios, busca bajar de peso o quiere obligar a Dios? Lleva cada frase a su grupo.",
            grupos: ["Busca a Dios", "Busca bajar de peso", "Quiere obligar a Dios"],
            frases: [
              { texto: "Pedro ayuna para humillarse delante de Dios", grupo: 0 },
              { texto: "Lucía deja de comer un día para orar por una decisión", grupo: 0 },
              { texto: "Tomás ayuna para decirle a Dios que lo necesita más que al pan", grupo: 0 },
              { texto: "Javier deja de comer tres días porque quiere adelgazar", grupo: 1 },
              { texto: "Rosa deja de cenar para que le quede el vestido", grupo: 1 },
              { texto: "Elena dice que no comerá hasta que Dios le dé el trabajo", grupo: 2 },
              { texto: "Raúl ayuna para que Dios quede obligado a sanar a su tío", grupo: 2 },
            ],
            apoyo: "No es una dieta ni una forma de presionar a Dios",
            explica: "El ayuno es una manera de decirle a Dios con todo el ser que lo necesitamos más que al pan; no es una dieta ni una forma de presionar a Dios.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "No es una dieta ni una forma de presionar a Dios",
            ref: "Mateo 6:16-18",
            situacion: "Eres parte del grupo de intercesión, y el pastor te pide dar una charla breve sobre el ayuno a los nuevos creyentes.",
            escenas: [
              {
                id: "e1",
                narra: "Empiezas la charla, y una joven pregunta: ¿El ayuno no es una dieta, pero con oración?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que no: es dejar de comer por un tiempo para buscar a Dios.", valor: 2, explica: "En la Biblia, ayunar es dejar de comer por un tiempo para buscar a Dios; no es una dieta para bajar de peso.", siguiente: "e2" },
                  { texto: "Que sí, y que así de paso se baja de peso mientras se ora un rato.", valor: 0, explica: "El ayuno no es una dieta para bajar de peso: es decirle a Dios que lo necesitamos más que al pan.", siguiente: "e1b" },
                  { texto: "Que es otra cosa, y que eso lo explicarás en otra charla.", valor: 1, explica: "Es otra cosa, pero conviene decirlo ya: ayunar es dejar de comer por un tiempo para buscar a Dios.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al final, la joven te cuenta que piensa ayunar para bajar unos kilos antes de las vacaciones.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que eso es una dieta; el ayuno es para buscar a Dios.", valor: 2, explica: "No es una dieta ni una forma de presionar a Dios: ayunar es dejar de comer por un tiempo para buscar a Dios.", siguiente: "e2" },
                  { texto: "Que está bien, y que le ofrezca a Dios los kilos que baje.", valor: 0, explica: "El ayuno no es una dieta para bajar de peso.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un hermano comenta: Yo voy a ayunar hasta que Dios me dé la casa que le pedí; así no le queda otra.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que el ayuno no es una huelga de hambre para obligar a Dios.", valor: 2, explica: "No es una huelga de hambre para obligar a Dios: se ayuna para humillarse delante de él y buscarlo." },
                  { texto: "Que tiene razón: si ayuna lo suficiente, Dios tendrá que dársela.", valor: 0, explica: "El ayuno no es una forma de presionar a Dios." },
                  { texto: "Que ore con fe por la casa, sin decirle nada de su manera de ayunar.", valor: 1, explica: "Orar con fe está bien, pero conviene aclararle que el ayuno no es una huelga de hambre para obligar a Dios." },
                ],
              },
              {
                id: "e3",
                narra: "Para cerrar, quieres dejarles una frase que resuma qué es el ayuno.",
                pregunta: "¿Cuál escoges?",
                opciones: [
                  { texto: "El ayuno es decirle a Dios: te necesito más que al pan.", valor: 2, explica: "Así lo resume la lección: con el ayuno le decimos a Dios que lo necesitamos más que al pan." },
                  { texto: "El ayuno es la manera de conseguir de Dios lo que uno quiere.", valor: 0, explica: "El ayuno no es una forma de presionar a Dios." },
                  { texto: "El ayuno es cuidar el cuerpo comiendo menos durante el año.", valor: 0, explica: "El ayuno no es una dieta: es dejar de comer por un tiempo para buscar a Dios." },
                ],
              },
            ],
          },
          {
            apoyo: "es una manera de decirle con todo el ser que lo necesitamos más que al pan",
            ref: "Mateo 6:16-18",
            situacion: "Acompañas a un grupo de jóvenes de tu iglesia que quieren hacer juntos su primer ayuno un sábado.",
            escenas: [
              {
                id: "e1",
                narra: "Antes de empezar, una joven dice: Ayunemos todos, así Dios no va a tener más remedio que contestarnos.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que se ayuna para buscar a Dios, no para obligarlo.", valor: 2, explica: "El ayuno no es una huelga de hambre para obligar a Dios: es una manera de decirle que lo necesitamos más que al pan.", siguiente: "e2" },
                  { texto: "Que sí: con el ayuno de todos, Dios tendrá que contestar.", valor: 0, explica: "El ayuno no es una forma de presionar a Dios.", siguiente: "e1b" },
                  { texto: "Que mejor oren juntos esa tarde, y que confíen en que Dios escucha.", valor: 1, explica: "Orar juntos está bien, pero conviene aclarar el error: el ayuno no es una forma de presionar a Dios.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Otro joven propone: Si en una semana Dios no contesta, ayunamos el doble.",
                pregunta: "¿Qué respondes?",
                opciones: [
                  { texto: "Que el ayuno no es una huelga de hambre para obligar a Dios.", valor: 2, explica: "No es una huelga de hambre para obligar a Dios: se ayuna para humillarse delante de él y buscarlo.", siguiente: "e2" },
                  { texto: "Que es buena idea: así la presión sobre Dios será todavía mayor.", valor: 0, explica: "El ayuno no es una forma de presionar a Dios.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un joven pregunta si puede aprovechar el ayuno del sábado para adelgazar un poco.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que el ayuno no es una dieta para bajar de peso.", valor: 2, explica: "No es una dieta para bajar de peso: ayunar es dejar de comer por un tiempo para buscar a Dios." },
                  { texto: "Que sí: así el ayuno le sirve para dos cosas a la vez.", valor: 0, explica: "El ayuno no es una dieta ni una forma de presionar a Dios." },
                  { texto: "Que puede, siempre que también ore un rato ese día.", valor: 1, explica: "El ayuno va unido a la oración, pero no es una dieta para bajar de peso." },
                ],
              },
              {
                id: "e3",
                narra: "Al final del sábado, quieres que recuerden de qué se trató el ayuno.",
                pregunta: "¿Qué les dices?",
                opciones: [
                  { texto: "Que le dijimos a Dios que lo necesitamos más que al pan.", valor: 2, explica: "El ayuno es decirle a Dios: te necesito más que al pan." },
                  { texto: "Que con el ayuno le ganamos a Dios todo lo que le pedimos.", valor: 0, explica: "El ayuno no es una forma de presionar a Dios." },
                  { texto: "Que con el ayuno cuidamos la figura y la salud del cuerpo.", valor: 0, explica: "El ayuno no es una dieta: es dejar de comer por un tiempo para buscar a Dios." },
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
            apoyo: "Jesús dijo cuando ayunéis: lo espera de sus discípulos",
            ref: "Mateo 9:14-15",
            clave: {
              id: "pr-intercesion-3-1-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué Jesús esperaba que sus discípulos ayunaran?",
              ideas: [
                { id: "cuando", peso: 50, texto: "Jesús no dijo si ayunáis, sino cuando ayunéis: da por hecho que sus discípulos ayunarán.", formas: ["cuando ayuneis", "cuando ayunen", "cuando ayunes", "cuando ayunemos", "(dice|dijo) cuando", "da por hecho", "dio por hecho", "daba por hecho", "por sentado", "(lo|los) espera", "lo esperaba", "ensen* a ayunar"] },
                { id: "esposo", peso: 50, texto: "Anunció que ayunarían cuando el esposo les fuera quitado: esos días son los nuestros, y la iglesia ayuna mientras espera a su Señor.", formas: ["esposo", "novio", "quitado", "son los nuestros", "espera a su senor", "esper* (al|a) senor", "esper* su (regreso|venida|vuelta)", "mientras (espera|esperamos|esperan)", "hasta que (vuelva|regrese)", "cuando (vuelva|regrese)"] },
              ],
              errores: [
                { id: "no-espera", texto: "Jesús sí esperaba que sus discípulos ayunaran: dijo cuando ayunéis.", formas: ["no (esperaba|espera) que ayun*", "no (tenian|tienen|tendrian|deben|debian) que ayun*", "(nunca|no) (mando|pidio) ayun*"], anula: "esposo" },
              ],
              modelo: "Porque Jesús no dijo si ayunáis, sino cuando ayunéis: daba por hecho que sus discípulos ayunarían. Y anunció que ayunarían cuando el esposo les fuera quitado; esos días son los nuestros, mientras la iglesia espera a su Señor.",
            },
          },
          {
            apoyo: "Esos días son los nuestros: la iglesia ayuna mientras espera a su Señor",
            ref: "Mateo 9:14-15",
            clave: {
              id: "pr-intercesion-3-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que el ayuno ya no es para los cristianos. ¿Qué le respondes con lo que enseñó Jesús?",
              ideas: [
                { id: "cuando", peso: 50, texto: "Jesús dijo cuando ayunéis: da por hecho que sus discípulos ayunarán.", formas: ["cuando ayuneis", "cuando ayunen", "cuando ayunes", "cuando ayunemos", "(dice|dijo) cuando", "da por hecho", "dio por hecho", "daba por hecho", "por sentado", "(lo|los) espera", "lo esperaba", "ensen* a ayunar"] },
                { id: "esposo", peso: 50, texto: "Anunció que ayunarían cuando el esposo les fuera quitado: esos días son los nuestros, mientras la iglesia espera a su Señor.", formas: ["esposo", "novio", "quitado", "son los nuestros", "espera a su senor", "esper* (al|a) senor", "esper* su (regreso|venida|vuelta)", "mientras (espera|esperamos|esperan)", "hasta que (vuelva|regrese)", "cuando (vuelva|regrese)"] },
              ],
              errores: [
                { id: "razon", texto: "Jesús dijo cuando ayunéis, y anunció que sus discípulos ayunarían cuando el esposo les fuera quitado.", formas: ["(tiene|tienes) razon"], anula: "esposo" },
              ],
              modelo: "Le respondo que Jesús dijo cuando ayunéis: lo espera de sus discípulos. Y anunció que ayunarían cuando el esposo les fuera quitado. Esos días son los nuestros: la iglesia ayuna mientras espera a su Señor.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. El ayuno en el Antiguo Testamento
    "intercesion-3-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué recibía Moisés mientras estaba con Dios en el monte, sin comer ni beber?", reverso: "Las palabras del pacto, durante cuarenta días y cuarenta noches.", apoyo: "mientras recibía las palabras del pacto" },
              { frente: "¿Por quién ayunó David?", reverso: "Por su hijo enfermo: rogaba a Dios por el niño.", apoyo: "David ayunó por su hijo enfermo" },
              { frente: "¿Qué pidió Ester ante la amenaza contra su pueblo?", reverso: "Que ayunaran por ella tres días, noche y día.", apoyo: "Ante una amenaza contra todo su pueblo, Ester pidió" },
              { frente: "¿Qué clase de ayuno hizo Daniel durante tres semanas?", reverso: "Un ayuno parcial: dejó lo agradable para buscar a Dios.", apoyo: "Daniel hizo un ayuno parcial durante tres semanas" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pidió Esdras al proclamar ayuno antes de un viaje peligroso?", reverso: "Camino derecho para ellos, para sus niños y para sus bienes.", apoyo: "Antes de un viaje peligroso, Esdras proclamó ayuno" },
              { frente: "¿Qué hicieron los de Nínive cuando Jonás anunció el juicio?", reverso: "Creyeron a Dios y proclamaron ayuno.", apoyo: "Cuando Jonás anunció el juicio, «los hombres de Nínive creyeron a Dios, y proclamaron ayuno»" },
              { frente: "¿Qué hizo Dios con Nínive?", reverso: "Tuvo misericordia: no hizo el mal que había dicho.", apoyo: "Y Dios tuvo misericordia" },
              { frente: "¿En qué momentos ayunaba el pueblo de Dios en el Antiguo Testamento?", reverso: "En los momentos decisivos.", apoyo: "el pueblo de Dios ayunaba en los momentos decisivos" },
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
            consigna: "Une a cada uno con el momento en que ayunó.",
            pares: [
              ["Moisés", "En la presencia de Dios, mientras recibía el pacto"],
              ["David", "En el dolor, rogando por su hijo enfermo"],
              ["Esdras", "Antes de un viaje peligroso, pidiendo protección"],
              ["Ester", "Ante una amenaza de muerte contra su pueblo"],
              ["Nínive", "Al oír el anuncio del juicio, en arrepentimiento"],
            ],
            apoyo: "Cada ayuno tiene su historia y su motivo",
            explica: "Moisés ayunó en la presencia de Dios; David, en el dolor; Esdras, al pedir dirección y protección; Ester, ante el peligro; y Nínive, en arrepentimiento.",
          },
          {
            consigna: "Une cada ayuno con lo que dice la lección de él.",
            pares: [
              ["El ayuno de Daniel", "Parcial: dejó lo agradable para buscar a Dios"],
              ["El ayuno de Ester", "Breve y de todo el pueblo, ante un peligro de muerte"],
              ["El ayuno de Moisés", "Extraordinario, sostenido por Dios mismo"],
              ["El ayuno de Nínive", "De arrepentimiento: cada uno deja su mal camino"],
              ["El ayuno de Esdras", "Pidieron a Dios, y él les fue propicio"],
            ],
            apoyo: "En el Antiguo Testamento, el pueblo de Dios ayunaba en los momentos decisivos",
            explica: "Daniel hizo un ayuno parcial; el de Ester fue breve, de todo el pueblo, ante un peligro de muerte; el de Moisés fue extraordinario, sostenido por Dios mismo; el de Nínive fue de arrepentimiento; y a Esdras, Dios le fue propicio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre los momentos en que ayunaba el pueblo de Dios: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "David ayunó mientras rogaba a Dios por su hijo enfermo.", verdad: true, explica: "«Entonces David rogó a Dios por el niño; y ayunó David»: el ayuno acompañaba la intercesión en el dolor.", apoyo: "El ayuno acompañaba la intercesión en el dolor", ref: "2 Samuel 12:16" },
              { texto: "Esdras proclamó ayuno cuando ya había llegado a salvo de su viaje.", verdad: false, explica: "Esdras proclamó ayuno antes de un viaje peligroso, para pedir camino derecho.", apoyo: "Antes de un viaje peligroso, Esdras proclamó ayuno", ref: "Esdras 8:21" },
              { texto: "Ester pidió ayuno ante una amenaza contra todo su pueblo.", verdad: true, explica: "Fue un ayuno breve, de todo el pueblo, ante un peligro de muerte.", apoyo: "Fue un ayuno breve, de todo el pueblo, ante un peligro de muerte", ref: "Ester 4:16" },
            ],
          },
          {
            consigna: "Sobre los ayunos del Antiguo Testamento y sus motivos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los de Nínive ayunaron en arrepentimiento al oír el anuncio del juicio.", verdad: true, explica: "«los hombres de Nínive creyeron a Dios, y proclamaron ayuno»: fue un ayuno de arrepentimiento.", apoyo: "Fue un ayuno de arrepentimiento", ref: "Jonás 3:5" },
              { texto: "El pueblo de Dios ayunaba solo en los días de fiesta y de descanso.", verdad: false, explica: "El pueblo de Dios ayunaba en los momentos decisivos: en el dolor, ante el peligro y en arrepentimiento.", apoyo: "el pueblo de Dios ayunaba en los momentos decisivos" },
              { texto: "El ayuno que pidió Ester fue largo y de unas pocas personas.", verdad: false, explica: "Fue un ayuno breve, de todo el pueblo, ante un peligro de muerte.", apoyo: "Ester: ante un peligro de muerte, con todo el pueblo", ref: "Ester 4:16" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que hizo Daniel.",
            texto: "Daniel hizo un ayuno [[parcial]] durante tres [[semanas]]: dejó lo [[agradable]] para buscar a Dios.",
            distractores: ["total", "años", "necesario"],
            errores: {
              total: "Daniel no dejó todo alimento: fue un ayuno parcial.",
              "años": "El ayuno parcial de Daniel duró tres semanas.",
              necesario: "Daniel dejó lo agradable: «No comí manjar delicado, ni entró en mi boca carne ni vino».",
            },
            apoyo: "Daniel hizo un ayuno parcial durante tres semanas",
            ref: "Daniel 10:2-3",
            explica: "Daniel hizo un ayuno parcial durante tres semanas: no dejó todo alimento, sino lo agradable, para buscar a Dios.",
          },
          {
            consigna: "Completa lo que cuenta Esdras de su ayuno.",
            texto: "Antes de un [[viaje]] peligroso, Esdras proclamó ayuno para pedir a Dios [[dirección]] y protección, y Dios les fue [[propicio]].",
            distractores: ["banquete", "riquezas", "contrario"],
            errores: {
              banquete: "Esdras proclamó ayuno antes de un viaje peligroso.",
              riquezas: "Esdras pedía dirección y protección: camino derecho para ellos, para sus niños y para sus bienes.",
              contrario: "Esdras cuenta el resultado: «él nos fue propicio».",
            },
            apoyo: "Esdras: pidiendo dirección y protección",
            ref: "Esdras 8:21-23",
            explica: "Antes de un viaje peligroso, Esdras proclamó ayuno para pedir camino derecho, y cuenta el resultado: «Ayunamos, pues, y pedimos a nuestro Dios sobre esto, y él nos fue propicio».",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Fue un ayuno extraordinario, sostenido por Dios mismo, y no es un modelo para imitar",
            ref: "Éxodo 34:28",
            titulo: "Cuarenta días como Moisés",
            relato: [
              "Eres parte del grupo de intercesión de tu iglesia, y este mes estudian juntos los ayunos del Antiguo Testamento.",
              "Un hermano te dice: Voy a hacer como Moisés: cuarenta días sin comer pan ni beber agua, para que Dios me hable.",
              "Quieres responderle con lo que enseña la lección.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le explicas primero sobre el ayuno de Moisés?",
                opciones: [
                  { texto: "Que fue un ayuno extraordinario, sostenido por Dios mismo.", bien: true, explica: "Fue un ayuno extraordinario, sostenido por Dios mismo, y no es un modelo para imitar." },
                  { texto: "Que es el modelo que todo intercesor debe seguir alguna vez.", explica: "El de Moisés fue un ayuno extraordinario, y no es un modelo para imitar." },
                  { texto: "Que cuarenta días está bien, siempre que los haga con mucha fe.", explica: "No depende de la fe de quien lo intenta: el de Moisés fue un hecho extraordinario, sostenido por Dios mismo." },
                ],
                apoyo: "Fue un ayuno extraordinario, sostenido por Dios mismo, y no es un modelo para imitar",
                explica: "Moisés estuvo con Dios en el monte mientras recibía las palabras del pacto: fue un ayuno extraordinario, sostenido por Dios mismo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices de pasar días sin beber agua?",
                opciones: [
                  { texto: "Que ayunar sin agua puede ser peligroso, sobre todo más de un día.", bien: true, explica: "Ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día." },
                  { texto: "Que sin agua el ayuno vale mucho más delante de Dios, porque cuesta más.", explica: "Lo que dice la lección es que ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día." },
                  { texto: "Que el agua no importa, porque si Dios lo llamó, lo va a sostener.", explica: "Los cuarenta días de Moisés sin comer ni beber agua fueron un hecho extraordinario; ayunar sin agua puede ser peligroso para la salud." },
                ],
                apoyo: "Ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día",
                explica: "Los cuarenta días de Moisés sin comer ni beber agua fueron un hecho extraordinario. Ayunar sin agua puede ser peligroso para la salud.",
              },
              {
                tipo: "situacion",
                pregunta: "Te pregunta qué ayuno de la lección no dejó todo alimento. ¿Qué le respondes?",
                opciones: [
                  { texto: "El de Daniel: un ayuno parcial, en el que dejó lo agradable.", bien: true, explica: "Daniel no dejó todo alimento: dejó lo agradable para buscar a Dios." },
                  { texto: "El de Ester: tres días sin comer ni beber nada, de noche y de día.", explica: "Ester pidió no comer ni beber en tres días; el ayuno parcial fue el de Daniel." },
                  { texto: "El de Moisés: cuarenta días en el monte, sin comer ningún pan.", explica: "Moisés no comió pan ni bebió agua; el ayuno parcial fue el de Daniel." },
                ],
                apoyo: "No dejó todo alimento: dejó lo agradable para buscar a Dios",
                explica: "Daniel hizo un ayuno parcial durante tres semanas: «No comí manjar delicado, ni entró en mi boca carne ni vino».",
              },
              {
                tipo: "explica",
                apoyo: "Algunos ayunos fueron extraordinarios y no son un modelo para imitar",
                clave: {
                  id: "pr-intercesion-3-2-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué le dirías a tu hermano sobre su plan de ayunar como Moisés?",
                  ideas: [
                    { id: "extra", peso: 50, texto: "Que el ayuno de Moisés fue extraordinario, sostenido por Dios mismo, y no es un modelo para imitar.", formas: ["extraordinari*", "excepcional", "sostenido por dios", "dios (lo|le) sostuvo", "no es (un|el) modelo", "no es modelo", "no son (un|el) modelo", "no es para imitar*", "no (se|lo) (debe|puede) imitar*", "no (debe|puede|debes|puedes|debemos|podemos) imitar*", "no hay que imitar*"] },
                    { id: "agua", peso: 50, negativa: true, texto: "Que ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día.", formas: ["peligro*", "riesgo*", "arriesg*", "dano", "danos", "(dana|danar|danino|danarse) (la|su) salud", "(dana|danar|danino|danarse) (el|al|su) cuerpo", "malo para (la|su) salud"] },
                  ],
                  errores: [
                    { id: "sin-peligro", texto: "Ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día.", formas: ["(agua|ayuno|eso|esto|ayunar|beber) no (es|son|sera|seria) (peligros*|riesgos*|danin*)", "(agua|ayuno|eso|esto|ayunar|beber) no (hace|causa) dano", "(que|porque) no hay (peligro|riesgo)", "no hay ningun (peligro|riesgo)", "sin (peligro|riesgo)", "sin ningun (peligro|riesgo)", "agua no importa"], anula: "agua" },
                    { id: "imitar", texto: "El ayuno de Moisés no es un modelo para imitar.", formas: ["(debe|puede|puedes|debes) imitar*", "(es|sea) un modelo para imitar", "(haga|hagan|hazlo|hagalo) como moises"], anula: "extra" },
                  ],
                  modelo: "Le diría que el de Moisés fue un ayuno extraordinario, sostenido por Dios mismo, y no es un modelo para imitar. Además, ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día.",
                },
              },
            ],
          },
          {
            apoyo: "Ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día",
            ref: "Ester 4:16",
            titulo: "Como Ester y como Moisés",
            relato: [
              "Diriges el grupo de intercesión de los jóvenes. Esta semana leyeron juntos la historia de Ester.",
              "Una joven propone: Hagamos como Ester y como Moisés: primero tres días sin comer ni beber nada, y después un ayuno de cuarenta días.",
              "Antes de responder, repasas lo que enseña la lección.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes sobre el ayuno de cuarenta días, como el de Moisés?",
                opciones: [
                  { texto: "Que el de Moisés fue extraordinario y no es un modelo para imitar.", bien: true, explica: "Fue un ayuno extraordinario, sostenido por Dios mismo, y no es un modelo para imitar." },
                  { texto: "Que es el ayuno que más le agrada a Dios, y que conviene hacerlo pronto.", explica: "El de Moisés fue un ayuno extraordinario, sostenido por Dios mismo: no es un modelo para imitar." },
                  { texto: "Que es buena idea, si todos lo hacen juntos y se animan unos a otros.", explica: "Hacerlo en grupo no cambia nada: el de Moisés fue un hecho extraordinario, sostenido por Dios mismo." },
                ],
                apoyo: "Algunos ayunos fueron extraordinarios y no son un modelo para imitar",
                explica: "Moisés estuvo cuarenta días con Dios en el monte, sin comer ni beber agua: fue un ayuno extraordinario, sostenido por Dios mismo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y qué le dices de los tres días sin comer ni beber nada?",
                opciones: [
                  { texto: "Que ayunar sin agua puede ser peligroso, sobre todo más de un día.", bien: true, explica: "Ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día." },
                  { texto: "Que si Ester lo hizo, cualquiera de ellos lo puede hacer igual que ella.", explica: "El de Ester fue un ayuno breve ante un peligro de muerte; y ayunar sin agua puede ser peligroso para la salud." },
                  { texto: "Que beber agua le quita todo el valor a cualquier ayuno delante de Dios.", explica: "Lo que dice la lección es que ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día." },
                ],
                apoyo: "Ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día",
                explica: "Ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día. En la lección 5 se ve cómo ayunar con sabiduría.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué movió a Ester a pedir aquel ayuno?",
                opciones: [
                  { texto: "Una amenaza contra todo su pueblo: un peligro de muerte.", bien: true, explica: "Ester pidió ayuno ante una amenaza contra todo su pueblo." },
                  { texto: "El deseo de mostrarle al pueblo lo espiritual que ella era.", explica: "Ester pidió ayuno ante una amenaza contra todo su pueblo, no para mostrarse." },
                  { texto: "Una costumbre de ayunar tres días al comienzo de cada mes.", explica: "Fue un ayuno breve, de todo el pueblo, ante un peligro de muerte." },
                ],
                apoyo: "Fue un ayuno breve, de todo el pueblo, ante un peligro de muerte",
                explica: "Ante una amenaza contra todo su pueblo, Ester pidió ayuno: fue un ayuno breve, de todo el pueblo, ante un peligro de muerte.",
              },
              {
                tipo: "explica",
                apoyo: "Algunos ayunos fueron extraordinarios y no son un modelo para imitar",
                clave: {
                  id: "pr-intercesion-3-2-a5-2",
                  tipo: "corta",
                  pregunta: "¿Qué le respondes a la joven sobre los dos ayunos que propuso?",
                  ideas: [
                    { id: "extra", peso: 50, texto: "Que el ayuno de cuarenta días de Moisés fue extraordinario, sostenido por Dios mismo, y no es un modelo para imitar.", formas: ["extraordinari*", "excepcional", "sostenido por dios", "dios (lo|le) sostuvo", "no es (un|el) modelo", "no es modelo", "no son (un|el) modelo", "no es para imitar*", "no (se|lo) (debe|puede) imitar*", "no (debe|puede|debes|puedes|deben|pueden|debemos|podemos) imitar*", "no hay que imitar*"] },
                    { id: "agua", peso: 50, negativa: true, texto: "Que ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día.", formas: ["peligro*", "riesgo*", "arriesg*", "dano", "danos", "(dana|danar|danino|danarse) (la|su) salud", "(dana|danar|danino|danarse) (el|al|su) cuerpo", "malo para (la|su) salud"] },
                  ],
                  errores: [
                    { id: "sin-peligro", texto: "Ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día.", formas: ["(agua|ayuno|eso|esto|ayunar|beber) no (es|son|sera|seria) (peligros*|riesgos*|danin*)", "(agua|ayuno|eso|esto|ayunar|beber) no (hace|causa) dano", "(que|porque) no hay (peligro|riesgo)", "no hay ningun (peligro|riesgo)", "sin (peligro|riesgo)", "sin ningun (peligro|riesgo)", "agua no importa"], anula: "agua" },
                    { id: "imitar", texto: "El ayuno de Moisés no es un modelo para imitar.", formas: ["(debe|puede|puedes|debes|deben|pueden) imitar*", "(es|sea) un modelo para imitar", "(hagan|hagamos) como moises"], anula: "extra" },
                  ],
                  modelo: "Le respondo que algunos ayunos fueron extraordinarios, como el de Moisés, que Dios mismo sostuvo, y no son un modelo para imitar. Y que ayunar sin agua puede ser peligroso para la salud, sobre todo por más de un día.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El ayuno acompaña los momentos en que más necesitamos a Dios",
            ref: "2 Samuel 12:16",
            clave: {
              id: "pr-intercesion-3-2-a6-1",
              tipo: "corta",
              pregunta: "¿En qué momento ayunó David, en cuál ayunó el pueblo de Ester y en cuál ayunó Nínive?",
              ideas: [
                { id: "david", peso: 34, texto: "David ayunó en el dolor, rogando por su hijo enfermo.", formas: ["dolor", "hijo enfermo", "su hijo", "por el nino", "rog* por", "enferm*"] },
                { id: "ester", peso: 33, texto: "El pueblo de Ester, ante un peligro de muerte contra todo el pueblo.", formas: ["peligro*", "amenaza*", "muerte", "morir", "matar*", "exterminio"] },
                { id: "ninive", peso: 33, texto: "Nínive, en arrepentimiento, cuando Jonás anunció el juicio.", formas: ["arrepent*", "mal camino", "conver*", "juicio", "se volvieron"] },
              ],
              modelo: "David ayunó en el dolor, rogando por su hijo enfermo. Ester pidió ayuno ante un peligro de muerte contra todo su pueblo. Y Nínive ayunó en arrepentimiento, cuando Jonás anunció el juicio.",
            },
          },
          {
            apoyo: "En el Antiguo Testamento, el pueblo de Dios ayunaba en los momentos decisivos",
            ref: "Esdras 8:21-23",
            clave: {
              id: "pr-intercesion-3-2-a6-2",
              tipo: "corta",
              pregunta: "Una hermana dice que en el Antiguo Testamento se ayunaba sin un motivo claro. ¿Qué le muestras con los ejemplos de Esdras y de Nínive?",
              ideas: [
                { id: "decisivos", peso: 30, texto: "Que el pueblo de Dios ayunaba en los momentos decisivos, y cada ayuno tenía su motivo.", formas: ["momentos decisivos", "momento decisivo", "su motivo", "su razon", "un motivo", "tenia (motivo|razon)", "cada ayuno", "mas (necesitaban|necesitamos) a dios"] },
                { id: "esdras", peso: 35, texto: "Que Esdras ayunó antes de un viaje peligroso, pidiendo dirección y protección.", formas: ["viaje", "camino derecho", "direccion", "proteccion", "protegi*", "peligro*"] },
                { id: "ninive", peso: 35, texto: "Que Nínive ayunó en arrepentimiento, y Dios tuvo misericordia.", formas: ["arrepent*", "mal camino", "conver*", "misericordia", "se volvieron"] },
              ],
              modelo: "Le muestro que el pueblo de Dios ayunaba en los momentos decisivos, y cada ayuno tenía su motivo. Esdras ayunó antes de un viaje peligroso, pidiendo dirección y protección, y Nínive ayunó en arrepentimiento.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Jesús y la iglesia ayunan
    "intercesion-3-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Quién llevó a Jesús al desierto?", reverso: "El Espíritu.", apoyo: "Jesús ayunó guiado por el Espíritu, antes de su ministerio" },
              { frente: "¿Qué le pasó a Jesús después de ayunar cuarenta días y cuarenta noches?", reverso: "Tuvo hambre.", apoyo: "después de haber ayunado cuarenta días y cuarenta noches, tuvo hambre" },
              { frente: "¿Qué le propuso el tentador?", reverso: "Convertir las piedras en pan.", apoyo: "Cuando el tentador le propuso convertir las piedras en pan" },
              { frente: "¿Con qué respondió Jesús al tentador?", reverso: "Con la Escritura: no sólo de pan vivirá el hombre.", apoyo: "Jesús respondió con la Escritura" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuál es la lección más profunda del ayuno?", reverso: "Que nuestra vida depende de Dios y de su Palabra más que del pan.", apoyo: "Esa es la lección más profunda del ayuno: nuestra vida depende de Dios y de su Palabra más que del pan" },
              { frente: "¿Cómo servía Ana a Dios en el templo?", reverso: "De noche y de día, con ayunos y oraciones.", apoyo: "Ana servía con ayunos y oraciones" },
              { frente: "¿Cuándo ayunaba la iglesia de Antioquía?", reverso: "Al servir al Señor y al enviar a los misioneros.", apoyo: "La iglesia de Antioquía ayunaba al servir y al enviar" },
              { frente: "¿Qué hicieron al encomendar a los líderes de las iglesias nuevas?", reverso: "Oraron con ayunos y los encomendaron al Señor.", apoyo: "Se ayunaba al encomendar a los líderes al Señor" },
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
            consigna: "Jesús respondió al tentador citando Deuteronomio. ¿De qué vivirá el hombre, además del pan? Toca las palabras que lo dicen.",
            texto: "no sólo de pan vivirá el hombre, mas [[de todo lo que sale de la boca de Jehová]] vivirá el hombre",
            apoyo: "nuestra vida depende de Dios y de su Palabra más que del pan",
            ref: "Deuteronomio 8:3",
            explica: "Jesús citó Deuteronomio: el hombre vive de todo lo que sale de la boca de Jehová. Nuestra vida depende de Dios y de su Palabra más que del pan.",
          },
          {
            consigna: "¿Cuánto tiempo ayunó Jesús en el desierto? Toca las palabras que lo dicen.",
            texto: "después de haber ayunado [[cuarenta días y cuarenta noches]], tuvo hambre",
            apoyo: "Jesús ayunó cuarenta días guiado por el Espíritu",
            ref: "Mateo 4:2",
            explica: "Jesús fue llevado por el Espíritu al desierto, y allí, después de ayunar cuarenta días y cuarenta noches, tuvo hambre. Venció al tentador con la Palabra.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo buscaba la iglesia de Antioquía la dirección de Dios.",
            texto: "En Antioquía, mientras la iglesia [[servía]] al Señor y ayunaba, el Espíritu Santo [[habló]]; y antes de enviar a Bernabé y a Saulo, volvieron a ayunar y a [[orar]].",
            distractores: ["olvidaba", "calló", "comer"],
            errores: {
              olvidaba: "La iglesia ayunaba mientras servía al Señor.",
              "calló": "Mientras la iglesia ministraba al Señor y ayunaba, el Espíritu Santo habló: «Apartadme a Bernabé y a Saulo para la obra a que los he llamado».",
              comer: "Antes de enviarlos, volvieron a ayunar y a orar.",
            },
            apoyo: "La iglesia primitiva ayunaba mientras servía al Señor, al recibir la dirección del Espíritu",
            ref: "Hechos 13:2-3",
            explica: "En Antioquía, la iglesia ayunaba mientras servía al Señor, y el Espíritu Santo habló: «Apartadme a Bernabé y a Saulo para la obra a que los he llamado». Antes de enviarlos, volvieron a ayunar y a orar.",
          },
          {
            consigna: "Completa cómo se establecían los líderes de las iglesias nuevas.",
            texto: "Al establecer [[líderes]] en las iglesias nuevas, la iglesia oraba con [[ayunos]] y los encomendaba al [[Señor]].",
            distractores: ["enemigos", "bromas", "olvido"],
            errores: {
              enemigos: "Al establecer líderes en las iglesias nuevas, oraron con ayunos.",
              bromas: "Se ayunaba al encomendar a los líderes al Señor.",
              olvido: "Oraron con ayunos, y «los encomendaron al Señor en quien habían creído».",
            },
            apoyo: "Se ayunaba al encomendar a los líderes al Señor",
            ref: "Hechos 14:23",
            explica: "Al establecer líderes en las iglesias nuevas, «habiendo orado con ayunos, los encomendaron al Señor en quien habían creído». Las decisiones importantes se tomaban buscando a Dios con ayuno.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena en el tiempo los ayunos del Nuevo Testamento que presenta la lección, del primero al último.",
            eventos: [
              { texto: "Ana sirve a Dios en el templo con ayunos y oraciones", fecha: "Antes aún, en el templo" },
              { texto: "Jesús, guiado por el Espíritu, ayuna en el desierto", fecha: "Antes de su ministerio" },
              { texto: "En Antioquía, el Espíritu Santo habla a la iglesia que sirve y ayuna", fecha: "Mientras servía al Señor" },
              { texto: "La iglesia vuelve a ayunar, impone las manos y despide a los enviados", fecha: "Antes de enviarlos" },
              { texto: "Oran con ayunos y encomiendan al Señor a los nuevos líderes", fecha: "Al establecer líderes" },
            ],
            apoyo: "El ayuno era parte de la vida de los que servían",
            explica: "Antes aún, Ana servía en el templo con ayunos y oraciones; Jesús ayunó antes de su ministerio; la iglesia de Antioquía ayunaba mientras servía y volvió a ayunar antes de enviar; y se ayunaba al encomendar a los líderes.",
          },
          {
            consigna: "Sigue el ayuno unido al servicio en el Nuevo Testamento. Ordena los hechos del primero al último.",
            eventos: [
              { texto: "Una mujer de edad avanzada sirve de noche y de día con ayunos", fecha: "Antes aún, en el templo" },
              { texto: "Jesús ayuna cuarenta días y vence al tentador con la Palabra", fecha: "Antes de su ministerio" },
              { texto: "El Espíritu Santo pide apartar a Bernabé y a Saulo para la obra", fecha: "Mientras servía al Señor" },
              { texto: "Después de ayunar y orar otra vez, despiden a Bernabé y a Saulo", fecha: "Antes de enviarlos" },
              { texto: "En las iglesias nuevas, oran con ayunos por sus líderes", fecha: "Al establecer líderes" },
            ],
            apoyo: "La iglesia de Antioquía ayunaba al servir y al enviar",
            explica: "Ana servía con ayunos y oraciones; Jesús ayunó guiado por el Espíritu antes de su ministerio; la iglesia de Antioquía ayunaba mientras servía, y ayunó otra vez antes de enviar a Bernabé y a Saulo; y se oraba con ayunos al encomendar a los líderes.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Las decisiones importantes se tomaban buscando a Dios con ayuno",
            ref: "Hechos 14:23",
            situacion: "Coordinas el grupo de intercesión. La iglesia va a escoger a los nuevos líderes de las células, y el pastor te pide preparar a la congregación.",
            escenas: [
              {
                id: "e1",
                narra: "Faltan dos semanas para la decisión.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Un tiempo de oración y ayuno para buscar la dirección de Dios.", valor: 2, explica: "Las decisiones importantes se tomaban buscando a Dios con ayuno.", siguiente: "e2" },
                  { texto: "Escoger a los que más hablan en las reuniones, sin orar antes por eso.", valor: 0, explica: "La iglesia primitiva no decidía así: las decisiones importantes se tomaban buscando a Dios con ayuno.", siguiente: "e1b" },
                  { texto: "Orar un momento el mismo día de la decisión, sin otra preparación.", valor: 1, explica: "Orar está bien, pero las decisiones importantes merecen tiempo de oración y ayuno.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Un diácono te dice: Así se decide más rápido; orar y ayunar es perder el tiempo.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que la iglesia primitiva tomaba esas decisiones buscando a Dios con ayuno.", valor: 2, explica: "Al establecer líderes, «habiendo orado con ayunos, los encomendaron al Señor en quien habían creído».", siguiente: "e2" },
                  { texto: "Que tiene razón: lo importante es decidir pronto y seguir adelante con el plan.", valor: 0, explica: "Las decisiones importantes merecen tiempo de oración y ayuno.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Durante esas semanas, algunos hermanos dejan de servir en sus ministerios para dedicarse solo a ayunar.",
                pregunta: "¿Qué les dices?",
                opciones: [
                  { texto: "Que en Antioquía la iglesia ayunaba mientras servía al Señor.", valor: 2, explica: "La iglesia de Antioquía ayunaba al servir y al enviar: el ayuno era parte de la vida de los que servían." },
                  { texto: "Que hacen bien: durante un ayuno se deja de servir en la iglesia.", valor: 0, explica: "En Antioquía, la iglesia ayunaba mientras servía al Señor." },
                  { texto: "Que ayunen menos días, para que les quede fuerza para servir.", valor: 1, explica: "Pensar en el servicio está bien, pero la clave es otra: la iglesia de Antioquía ayunaba mientras servía al Señor." },
                ],
              },
              {
                id: "e3",
                narra: "Llega el día: los nuevos líderes ya fueron escogidos.",
                pregunta: "¿Cómo los encomiendan?",
                opciones: [
                  { texto: "Orando con ayunos y encomendándolos al Señor.", valor: 2, explica: "Así lo hicieron en las iglesias nuevas: «y habiendo orado con ayunos, los encomendaron al Señor en quien habían creído»." },
                  { texto: "Con un aplauso y una lista de tareas, sin orar por ellos.", valor: 0, explica: "Se ayunaba al encomendar a los líderes al Señor." },
                  { texto: "Diciéndoles que ya no necesitan oración, porque fueron escogidos.", valor: 0, explica: "Al establecer líderes, la iglesia oraba con ayunos y los encomendaba al Señor." },
                ],
              },
            ],
          },
          {
            apoyo: "Las decisiones importantes merecen tiempo de oración y ayuno",
            ref: "Hechos 13:2-3",
            situacion: "Diriges el ministerio de intercesión. Una pareja de la iglesia siente el llamado a servir en otra ciudad, y la iglesia debe decidir si los envía.",
            escenas: [
              {
                id: "e1",
                narra: "El pastor te pide ayudar a la iglesia a buscar la dirección de Dios.",
                pregunta: "¿Qué organizas?",
                opciones: [
                  { texto: "Un tiempo de oración y ayuno, sin dejar de servir al Señor.", valor: 2, explica: "En Antioquía, la iglesia ayunaba mientras servía al Señor, y así recibió la dirección del Espíritu.", siguiente: "e2" },
                  { texto: "Una votación rápida en el culto del domingo, sin orar antes de decidir.", valor: 0, explica: "Las decisiones importantes se tomaban buscando a Dios con ayuno.", siguiente: "e1b" },
                  { texto: "Que cada uno ore en su casa si tiene tiempo, sin reunirse.", valor: 1, explica: "Orar es bueno, pero la iglesia buscaba la dirección de Dios ayunando y orando mientras servía al Señor.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Varios votan sin saber bien por qué, y la pareja se siente insegura.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Detener la decisión y buscar a Dios con oración y ayuno.", valor: 2, explica: "Las decisiones importantes merecen tiempo de oración y ayuno.", siguiente: "e2" },
                  { texto: "Dejar la votación así, porque ya está hecha y no se puede cambiar.", valor: 0, explica: "Las decisiones importantes se tomaban buscando a Dios con ayuno.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Durante el ayuno, un hermano te pregunta para qué sirve ayunar antes de decidir.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que así buscaba la iglesia primitiva la dirección de Dios.", valor: 2, explica: "En Antioquía, mientras ministraban al Señor y ayunaban, el Espíritu Santo habló." },
                  { texto: "Que así Dios queda obligado a darnos la respuesta que queremos.", valor: 0, explica: "La iglesia ayunaba para buscar la dirección de Dios, y el Espíritu Santo habló: no para obligarlo." },
                  { texto: "Que es una costumbre de la iglesia, y que no hace falta saber más.", valor: 1, explica: "Es parte de la vida de la iglesia, pero tiene un sentido: las decisiones importantes se tomaban buscando a Dios con ayuno." },
                ],
              },
              {
                id: "e3",
                narra: "La iglesia siente la dirección de Dios y decide enviar a la pareja.",
                pregunta: "¿Cómo los despiden?",
                opciones: [
                  { texto: "Con ayuno y oración, imponiéndoles las manos.", valor: 2, explica: "Antes de enviar a Bernabé y a Saulo, «habiendo ayunado y orado, les impusieron las manos y los despidieron»." },
                  { texto: "Con una despedida rápida, sin orar, porque ya está decidido.", valor: 0, explica: "Antes de enviarlos, la iglesia de Antioquía volvió a ayunar y a orar." },
                  { texto: "Dejando que se vayan solos, sin ningún respaldo de la iglesia.", valor: 0, explica: "La iglesia de Antioquía ayunaba al servir y al enviar." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Esa es la lección más profunda del ayuno: nuestra vida depende de Dios y de su Palabra más que del pan",
            ref: "Mateo 4:1-4",
            clave: {
              id: "pr-intercesion-3-3-a6-1",
              tipo: "corta",
              pregunta: "¿Qué respondió Jesús al tentador en el desierto, y qué enseña su respuesta sobre el ayuno?",
              ideas: [
                { id: "pan", peso: 50, texto: "Respondió con la Escritura: «no sólo de pan vivirá el hombre, mas de todo lo que sale de la boca de Jehová vivirá el hombre».", formas: ["no solo (de|del) pan", "solo de pan", "boca de (jehova|dios)", "sale de la boca", "toda palabra", "con la escritura", "esta escrito", "cit* (deuteronomio|escritura|palabra)"] },
                { id: "depende", peso: 50, texto: "Enseña que nuestra vida depende de Dios y de su Palabra más que del pan.", formas: ["depend*", "necesit* a dios", "necesit* de dios", "vida (viene|sale) de dios", "vivimos de (dios|palabra)", "lo necesitamos mas"] },
              ],
              modelo: "Jesús respondió con la Escritura: «no sólo de pan vivirá el hombre, mas de todo lo que sale de la boca de Jehová vivirá el hombre». Enseña que nuestra vida depende de Dios y de su Palabra más que del pan.",
            },
          },
          {
            apoyo: "Jesús ayunó cuarenta días guiado por el Espíritu y venció al tentador con la Palabra",
            ref: "Deuteronomio 8:3",
            clave: {
              id: "pr-intercesion-3-3-a6-2",
              tipo: "corta",
              pregunta: "Un joven del grupo de intercesión pregunta cómo venció Jesús al tentador mientras ayunaba. ¿Qué le explicas?",
              ideas: [
                { id: "palabra", peso: 50, texto: "Lo venció con la Palabra: cuando le propuso convertir las piedras en pan, respondió con la Escritura.", formas: ["con la palabra", "con la escritura", "esta escrito", "cit* (deuteronomio|escritura|palabra)", "no solo (de|del) pan", "solo de pan", "boca de (jehova|dios)", "sale de la boca"] },
                { id: "depende", peso: 50, texto: "Así enseñó que nuestra vida depende de Dios y de su Palabra más que del pan.", formas: ["depend*", "necesit* a dios", "necesit* de dios", "vida (viene|sale) de dios", "vivimos de (dios|palabra)", "lo necesitamos mas"] },
              ],
              modelo: "Le explico que Jesús venció al tentador con la Palabra: cuando le propuso convertir las piedras en pan, respondió que no sólo de pan vivirá el hombre. Nuestra vida depende de Dios y de su Palabra más que del pan.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. El ayuno que Dios escogió
    "intercesion-3-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿De qué se quejaba Israel en Isaías 58?", reverso: "De que ayunaba y Dios no le hacía caso.", apoyo: "Israel ayunaba y se quejaba de que Dios no le hacía caso" },
              { frente: "¿Qué buscaban en el día de su ayuno?", reverso: "Su propio gusto, y oprimían a sus trabajadores.", apoyo: "en el día de vuestro ayuno buscáis vuestro propio gusto, y oprimís a todos vuestros trabajadores" },
              { frente: "¿Rechaza Dios todo ayuno?", reverso: "No: rechaza el ayuno vacío.", apoyo: "Dios no rechaza el ayuno: rechaza el ayuno vacío" },
              { frente: "¿Cómo se presentaba el fariseo ante Dios?", reverso: "Con su lista de méritos, comparándose con los demás.", apoyo: "Jesús contó de un fariseo que se presentaba ante Dios con su lista de méritos" },
            ],
          },
          {
            tarjetas: [
              { frente: "Mientras ayunaban, ¿qué había entre ellos?", reverso: "Contiendas e injusticia.", apoyo: "Ayunaban, pero seguían en contiendas y en injusticia" },
              { frente: "¿Qué pregunta hace Dios por Zacarías a todo el que ayuna?", reverso: "«¿habéis ayunado para mí?»", apoyo: "Dios hace una pregunta que todo el que ayuna debe escuchar" },
              { frente: "¿Qué promete Dios al ayuno que él escogió?", reverso: "Invocarás, y te oirá Jehová.", apoyo: "A ese ayuno, Dios promete: invocarás, y te oirá Jehová" },
              { frente: "¿Qué es un ayuno sin misericordia?", reverso: "Solo hambre.", apoyo: "Un ayuno sin misericordia es solo hambre" },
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
            consigna: "Una de estas frases sobre por qué Dios rechazó el ayuno de Israel tiene un error. Tócala.",
            frases: [
              "Israel ayunaba y se quejaba de que Dios no le hacía caso.",
              "En el día de su ayuno, el pueblo buscaba su propio gusto.",
              "Dios rechazó el ayuno de Israel porque el ayuno ya no le agrada.",
              "Ayunaban, pero seguían en contiendas y en injusticia.",
            ],
            malo: 2,
            correccion: "Dios no rechaza el ayuno: rechaza el ayuno vacío, el que convive con la injusticia.",
            apoyo: "Dios no rechaza el ayuno: rechaza el ayuno vacío",
            ref: "Isaías 58:3",
            explica: "Dios no rechaza el ayuno, sino el ayuno vacío: el que busca el propio gusto, oprime al trabajador o se llena de orgullo.",
          },
          {
            consigna: "Una de estas frases sobre el ayuno vacío tiene un error. Tócala.",
            frases: [
              "El ayuno puede volverse una costumbre religiosa sin Dios en el centro.",
              "El fariseo ayunaba dos veces a la semana, pero con orgullo.",
              "Como ayunaba tanto, el ayuno del fariseo lo acercó a Dios.",
              "Dios rechaza el ayuno que convive con la injusticia.",
            ],
            malo: 2,
            correccion: "El fariseo ayunaba con orgullo, comparándose con los demás: ese ayuno no lo acercó a Dios.",
            apoyo: "Ese ayuno no lo acercó a Dios",
            ref: "Lucas 18:11-12",
            explica: "El fariseo se presentaba ante Dios con su lista de méritos. Ayunaba, pero con orgullo, comparándose con los demás, y ese ayuno no lo acercó a Dios.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "¿Qué se hace con el hambriento en el ayuno que Dios escogió? Toca las palabras que lo dicen.",
            texto: "que [[partas tu pan]] con el hambriento, y a los pobres errantes albergues en casa",
            apoyo: "El ayuno que él escogió va unido a la justicia y a la misericordia",
            ref: "Isaías 58:7",
            explica: "El ayuno que Dios escogió va unido a la misericordia: «que partas tu pan con el hambriento, y a los pobres errantes albergues en casa».",
          },
          {
            consigna: "Es el versículo de memoria de la materia. En el ayuno que Dios escogió, ¿a quiénes se deja ir libres? Toca la palabra que lo dice.",
            texto: "desatar las ligaduras de impiedad, soltar las cargas de opresión, y dejar ir libres a los [[quebrantados]], y que rompáis todo yugo",
            apoyo: "Es el versículo de memoria de esta materia",
            ref: "Isaías 58:6",
            explica: "El ayuno que Dios escogió va unido a la justicia: «desatar las ligaduras de impiedad, soltar las cargas de opresión, y dejar ir libres a los quebrantados, y que rompáis todo yugo».",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "Revisas tu propio ayuno con Isaías 58. ¿Se parece al ayuno que Dios escogió o al ayuno vacío? Lleva cada frase a su grupo.",
            grupos: ["El ayuno que Dios escogió", "El ayuno vacío"],
            frases: [
              { texto: "Ayuno y llevo comida a una familia que pasa hambre", grupo: 0 },
              { texto: "Ayuno y recibo en casa a alguien que no tiene dónde dormir", grupo: 0 },
              { texto: "Ayuno para Dios, y no por costumbre", grupo: 0 },
              { texto: "Ayuno, pero sigo peleado con mi hermano", grupo: 1 },
              { texto: "Ayuno, pero trato con dureza a los que trabajan para mí", grupo: 1 },
              { texto: "Ayuno porque toca, aunque ya no pienso en Dios", grupo: 1 },
              { texto: "Ayuno para sentirme mejor que los demás", grupo: 1 },
            ],
            apoyo: "Evaluar el propio ayuno a la luz de Isaías 58",
            ref: "Isaías 58:3-7",
            explica: "El ayuno que Dios escogió va unido a la justicia y a la misericordia, y se hace para Dios. El ayuno vacío convive con la injusticia, las contiendas, la costumbre o el orgullo.",
          },
          {
            consigna: "¿Es un ayuno como Dios lo escogió o es un ayuno vacío? Lleva cada frase a su grupo.",
            grupos: ["Como Dios lo escogió", "Un ayuno vacío"],
            frases: [
              { texto: "La célula ayuna y reparte pan a los que tienen hambre", grupo: 0 },
              { texto: "Un hermano ayuna y recibe en su casa a un pobre sin techo", grupo: 0 },
              { texto: "Una hermana ayuna para Dios y no por costumbre", grupo: 0 },
              { texto: "Un comerciante ayuna, pero oprime a sus trabajadores", grupo: 1 },
              { texto: "Dos hermanos ayunan, pero siguen en contiendas", grupo: 1 },
              { texto: "Un líder ayuna y se compara con los que no ayunan", grupo: 1 },
            ],
            apoyo: "Dios rechaza el ayuno que convive con la injusticia",
            ref: "Isaías 58:3-7",
            explica: "El ayuno que Dios escogió parte el pan con el hambriento y alberga al pobre; Dios rechaza el ayuno que convive con la injusticia, con las contiendas o con el orgullo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Un ayuno sin misericordia es solo hambre",
            ref: "Isaías 58:3-7",
            titulo: "La queja del grupo de oración",
            relato: [
              "Diriges el grupo de intercesión. El grupo terminó un ayuno de varios días, y una hermana se queja: Ayunamos, y Dios no nos hizo caso.",
              "En las reuniones de esos días hubo discusiones fuertes entre dos hermanos, y nadie se acordó de una familia de la iglesia que pasa hambre.",
              "Te piden que les ayudes a revisar su ayuno con Isaías 58.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿A qué queja de Isaías 58 se parece la de la hermana?",
                opciones: [
                  { texto: "A la del pueblo que ayunaba y decía que Dios no le hacía caso.", bien: true, explica: "El pueblo pregunta: «¿Por qué, dicen, ayunamos, y no hiciste caso?»." },
                  { texto: "A la del fariseo, que daba gracias por ayunar más que los demás.", explica: "El fariseo no se quejaba: se presentaba con su lista de méritos. La queja de la hermana es la del pueblo en Isaías 58." },
                  { texto: "A la de Nínive, que ayunó y vio cómo Dios tuvo misericordia de ella.", explica: "La queja de la hermana es la del pueblo en Isaías 58: «¿Por qué, dicen, ayunamos, y no hiciste caso?»." },
                ],
                apoyo: "Israel ayunaba y se quejaba de que Dios no le hacía caso",
                explica: "El pueblo se quejaba de que Dios no le hacía caso, y Dios respondió con lo que veía.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué parte de su ayuno se parece al ayuno vacío que Dios rechazó?",
                opciones: [
                  { texto: "Las discusiones fuertes entre hermanos mientras ayunaban.", bien: true, explica: "Ayunaban, pero seguían en contiendas y en injusticia: ese es el ayuno vacío." },
                  { texto: "Que el ayuno durara varios días seguidos, de lunes a viernes.", explica: "Dios no rechaza el ayuno: rechaza el ayuno vacío, el que convive con contiendas e injusticia." },
                  { texto: "Que se reunieran todos juntos a orar como grupo de intercesión.", explica: "Orar juntos no es el problema: ayunaban, pero seguían en contiendas." },
                ],
                apoyo: "Ayunaban, pero seguían en contiendas y en injusticia",
                explica: "Dios rechaza el ayuno que convive con la injusticia: el pueblo ayunaba, pero seguía en contiendas.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué acto podría acompañar su próximo ayuno, según el ayuno que Dios escogió?",
                opciones: [
                  { texto: "Partir su pan con la familia de la iglesia que pasa hambre.", bien: true, explica: "El ayuno que Dios escogió parte el pan con el hambriento." },
                  { texto: "Ayunar el doble de días, para que esta vez Dios sí los escuche.", explica: "No se trata de más días: el ayuno que Dios escogió va unido a la justicia y a la misericordia." },
                  { texto: "Anunciar el ayuno en el culto, para que toda la iglesia lo sepa.", explica: "El ayuno que Dios escogió va unido a la misericordia: «que partas tu pan con el hambriento»." },
                ],
                apoyo: "El ayuno que él escogió desata las ligaduras de impiedad, suelta las cargas de opresión y parte el pan con el hambriento",
                explica: "El ayuno que Dios escogió va unido a la justicia y a la misericordia: parte el pan con el hambriento.",
              },
              {
                tipo: "explica",
                apoyo: "Se ayuna para Dios, no por costumbre",
                clave: {
                  id: "pr-intercesion-3-4-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué le dirías al grupo para que su próximo ayuno sea el que Dios escogió?",
                  ideas: [
                    { id: "contiendas", peso: 34, texto: "Que dejen las contiendas y la injusticia: Dios rechaza el ayuno vacío.", formas: ["contienda*", "peleas", "discusion*", "reconcili*", "perdon*", "injusticia*", "ayuno vacio", "paz entre"] },
                    { id: "misericordia", peso: 33, texto: "Que unan el ayuno a la misericordia: partir el pan con el hambriento, como esa familia.", formas: ["misericordia", "part* (su|el) pan", "part* nuestro pan", "compart*", "hambrient*", "pasa hambre", "ayud* (a|la) familia", "ayud* a esa familia", "dar de comer", "llev* comida"] },
                    { id: "para-dios", peso: 33, texto: "Que ayunen para Dios, no por costumbre.", formas: ["para dios", "para el senor", "no por costumbre", "dios en el centro", "ayunado para mi"] },
                  ],
                  errores: [
                    { id: "seguir-peleando", texto: "Dios rechaza el ayuno que convive con contiendas.", formas: ["sig* (peleando|discutiendo)", "contiendas no importan", "no importan las contiendas"], anula: "contiendas" },
                    { id: "mas-dias", texto: "No se trata de ayunar más días para que Dios escuche: se ayuna para Dios, no por costumbre.", formas: ["el doble", "mas dias", "para que dios (los|nos|les) (escuche|oiga|haga)"], anula: "para-dios" },
                  ],
                  modelo: "Les diría que dejen las contiendas, porque Dios rechaza el ayuno que convive con la injusticia. Que ayunen para Dios, no por costumbre, y que partan su pan con la familia que pasa hambre.",
                },
              },
            ],
          },
          {
            apoyo: "Ayunaba, pero con orgullo, comparándose con los demás",
            ref: "Lucas 18:11-12",
            titulo: "El ayuno de cada lunes",
            relato: [
              "Acompañas a un hermano de la iglesia que ayuna todos los lunes desde hace años, y te pide que lo ayudes a revisar su ayuno.",
              "Te cuenta que ya no ora durante el ayuno: lo hace porque siempre lo ha hecho. Y añade que se siente más espiritual que los que no ayunan.",
              "También te cuenta que en su negocio trata con dureza a sus empleados.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué pregunta de Zacarías le sirve para revisar su ayuno?",
                opciones: [
                  { texto: "La que Dios hace a todo el que ayuna: «¿habéis ayunado para mí?»", bien: true, explica: "Es la pregunta que todo el que ayuna debe escuchar: el ayuno puede volverse una costumbre religiosa sin Dios en el centro." },
                  { texto: "Si su ayuno es más largo que el de los demás hermanos de la iglesia.", explica: "Zacarías no pregunta por el largo del ayuno, sino si se ayuna para Dios." },
                  { texto: "Cuántos años más tiene que ayunar para que Dios por fin lo escuche.", explica: "La pregunta de Zacarías es: «¿habéis ayunado para mí?». Se ayuna para Dios, no por costumbre." },
                ],
                apoyo: "Por el profeta Zacarías, Dios hace una pregunta que todo el que ayuna debe escuchar",
                explica: "El ayuno puede volverse una costumbre religiosa sin Dios en el centro: se ayuna para Dios, no por costumbre.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué peligro muestra que se sienta más espiritual que los que no ayunan?",
                opciones: [
                  { texto: "El del fariseo, que ayunaba con orgullo, comparándose con otros.", bien: true, explica: "El fariseo ayunaba, pero con orgullo, comparándose con los demás: ese ayuno no lo acercó a Dios." },
                  { texto: "Ninguno: el que ayuna más es de verdad más espiritual que los demás.", explica: "No se ayuna para sentirse mejor que otros." },
                  { texto: "Que debería contarlo en el culto, para que los demás lo imiten.", explica: "El problema es el orgullo: no se ayuna para sentirse mejor que otros." },
                ],
                apoyo: "No se ayuna para sentirse mejor que otros",
                explica: "El fariseo ayunaba dos veces a la semana, pero con orgullo, comparándose con los demás. Ese ayuno no lo acercó a Dios.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué dice Isaías 58 de cómo trata a sus empleados?",
                opciones: [
                  { texto: "Que Dios rechaza el ayuno de quien oprime a sus trabajadores.", bien: true, explica: "Dios respondió con lo que veía: «en el día de vuestro ayuno buscáis vuestro propio gusto, y oprimís a todos vuestros trabajadores»." },
                  { texto: "Que el trato en su negocio no tiene nada que ver con su ayuno de los lunes.", explica: "Dios rechaza el ayuno que convive con la injusticia, también la que se hace a los trabajadores." },
                  { texto: "Que, si ayuna cada lunes, Dios no mira cómo trata a los demás.", explica: "Dios responde con lo que veía: el pueblo ayunaba y oprimía a todos sus trabajadores." },
                ],
                apoyo: "Dios rechaza el ayuno que convive con la injusticia",
                explica: "Isaías 58 une el ayuno con la justicia: Dios rechazó el ayuno de los que oprimían a sus trabajadores.",
              },
              {
                tipo: "explica",
                apoyo: "El ayuno puede volverse una costumbre religiosa sin Dios en el centro",
                clave: {
                  id: "pr-intercesion-3-4-a5-2",
                  tipo: "corta",
                  pregunta: "¿Qué tres cambios le aconsejarías para que su ayuno de los lunes sea el que Dios escogió?",
                  ideas: [
                    { id: "para-dios", peso: 34, texto: "Ayunar para Dios, no por costumbre, y volver a orar durante el ayuno.", formas: ["para dios", "para el senor", "no por costumbre", "no por rutina", "dios en el centro", "(ore|oremos|orar|orando|oracion|oraciones)"] },
                    { id: "humildad", peso: 33, negativa: true, texto: "Ayunar con humildad, sin compararse con los demás ni sentirse mejor que ellos.", formas: ["humild*", "humill*", "sin compar*", "no compar*", "sin orgullo", "no (sentirse|sentirte|creerse|creerte) mejor", "(deje|dejar|quite|quitar) (el|su) orgullo"] },
                    { id: "justicia", peso: 33, texto: "Tratar con justicia a sus empleados, sin oprimirlos.", formas: ["justicia", "justo", "justa", "trat* bien", "buen trato", "no oprim*", "sin oprimir*", "dej* de oprimir*"] },
                  ],
                  modelo: "Le aconsejaría ayunar para Dios y no por costumbre, orando durante el ayuno; ayunar con humildad, sin compararse con los demás; y tratar con justicia a sus empleados, sin oprimirlos.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El ayuno que él escogió va unido a la justicia y a la misericordia",
            ref: "Isaías 58:6-7",
            clave: {
              id: "pr-intercesion-3-4-a6-1",
              tipo: "corta",
              pregunta: "En el grupo de intercesión, alguien pregunta qué tiene que ver el ayuno con ayudar al pobre. ¿Qué le respondes con Isaías 58?",
              ideas: [
                { id: "justicia", peso: 50, texto: "Que el ayuno que Dios escogió va unido a la justicia: desatar las ligaduras de impiedad y soltar las cargas de opresión.", formas: ["justicia", "ligadura*", "solt* cargas", "cargas de opresion", "opresion", "oprimid*", "quebrantad*", "yugo*", "dejar ir libres"] },
                { id: "misericordia", peso: 50, texto: "Y a la misericordia: partir el pan con el hambriento y recibir en casa a los pobres.", formas: ["misericordia", "part* (su|el) pan", "part* nuestro pan", "pan con el hambriento", "hambrient*", "albergu*", "en casa", "compart*"] },
              ],
              errores: [
                { id: "nada-que-ver", texto: "El ayuno que Dios escogió va unido a la justicia y a la misericordia.", formas: ["nada que ver"], anula: "justicia" },
              ],
              modelo: "Le respondo que el ayuno que Dios escogió va unido a la justicia: desatar las ligaduras de impiedad y soltar las cargas de opresión. Y va unido a la misericordia: partir el pan con el hambriento y recibir en casa al pobre.",
            },
          },
          {
            apoyo: "A ese ayuno, Dios promete: invocarás, y te oirá Jehová",
            ref: "Isaías 58:6-9",
            clave: {
              id: "pr-intercesion-3-4-a6-2",
              tipo: "corta",
              pregunta: "Describe el ayuno que Dios escogió en Isaías 58 y lo que Dios le promete.",
              ideas: [
                { id: "justicia", peso: 34, texto: "Va unido a la justicia: desata las ligaduras de impiedad y suelta las cargas de opresión.", formas: ["justicia", "ligadura*", "solt* cargas", "suelta las cargas", "cargas de opresion", "opresion", "oprimid*", "quebrantad*", "yugo*"] },
                { id: "misericordia", peso: 33, texto: "Va unido a la misericordia: parte el pan con el hambriento.", formas: ["misericordia", "part* (su|el) pan", "part* nuestro pan", "parte el pan", "pan con el hambriento", "hambrient*", "albergu*", "compart*"] },
                { id: "promesa", peso: 33, texto: "Dios le promete: invocarás, y te oirá Jehová.", formas: ["invocar*", "te oira", "oira jehova", "(dios|jehova|el) (oira|escuchara|respondera|oye|escucha|responde)", "oira", "escuchara", "respondera", "heme aqui", "clam*"] },
              ],
              modelo: "El ayuno que Dios escogió va unido a la justicia, porque suelta las cargas de opresión, y a la misericordia, porque parte el pan con el hambriento. A ese ayuno Dios promete: invocarás, y te oirá Jehová.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Cómo ayunar con sabiduría
    "intercesion-3-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué es un ayuno normal?", reverso: "Dejar de comer por un tiempo, bebiendo agua.", apoyo: "Ayuno normal: dejar de comer por un tiempo, bebiendo agua" },
              { frente: "¿Qué es un ayuno parcial?", reverso: "Dejar ciertos alimentos, como Daniel.", apoyo: "Ayuno parcial: dejar ciertos alimentos, como Daniel" },
              { frente: "¿Cómo es el ayuno sin agua?", reverso: "Excepcional y breve, como el de Ester; puede ser peligroso.", apoyo: "Ayuno sin agua: excepcional y breve, como el de Ester; puede ser peligroso" },
              { frente: "¿Cuándo hay un ayuno congregacional?", reverso: "Cuando la iglesia lo proclama.", apoyo: "Ayuno congregacional: cuando la iglesia lo proclama" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Entre quiénes es el ayuno personal?", reverso: "Entre el creyente y Dios, en secreto.", apoyo: "Ayuno personal: entre el creyente y Dios, en secreto" },
              { frente: "¿Cómo se proclama en la iglesia el ayuno de todos?", reverso: "Con sabiduría pastoral, y cada uno participa según su salud.", apoyo: "En la iglesia, el ayuno de todos se proclama con sabiduría pastoral, y cada uno participa según su salud" },
              { frente: "En la Biblia, ¿qué se deja en el ayuno?", reverso: "El alimento.", apoyo: "en la Biblia el ayuno es dejar el alimento" },
              { frente: "¿De qué otras cosas se abstienen algunos creyentes por un tiempo?", reverso: "De las redes sociales o la televisión, para dar ese tiempo a Dios.", apoyo: "Algunos creyentes se abstienen también de otras cosas por un tiempo, como las redes sociales o la televisión, para dar ese tiempo a Dios" },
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
            consigna: "Une cada clase de ayuno con su ejemplo.",
            pares: [
              ["Ayuno normal", "Un hermano no come en todo el día, pero bebe agua"],
              ["Ayuno parcial", "Una hermana deja la carne y los dulces por un tiempo"],
              ["Ayuno personal", "Un joven ayuna sin decírselo a nadie"],
              ["Ayuno congregacional", "El pastor proclama un día de ayuno para todos"],
            ],
            apoyo: "En la Biblia hay ayunos normales, parciales y, de forma excepcional, sin agua; personales en secreto y de toda la congregación",
            explica: "El ayuno normal deja de comer, bebiendo agua; el parcial deja ciertos alimentos, como Daniel; el personal es en secreto, entre el creyente y Dios; y el congregacional es cuando la iglesia lo proclama.",
          },
          {
            consigna: "Une cada ayuno o cada palabra de la Biblia con la clase de ayuno que muestra.",
            pares: [
              ["El ayuno de Daniel", "Parcial: dejó ciertos alimentos"],
              ["El ayuno de Ester", "Sin agua: excepcional y breve"],
              ["«Tocad trompeta en Sion, proclamad ayuno»", "Un ayuno de toda la congregación"],
              ["«unge tu cabeza y lava tu rostro»", "Un ayuno personal, que no se anuncia"],
            ],
            apoyo: "Y hay ayunos personales, que no se anuncian",
            explica: "Daniel hizo un ayuno parcial; el de Ester fue sin agua, excepcional y breve; «Tocad trompeta en Sion, proclamad ayuno» llama a un ayuno de toda la congregación; y el ayuno personal no se anuncia.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo se empieza un ayuno con propósito.",
            texto: "Antes de ayunar, define el [[propósito]]: por qué vas a ayunar y por quién vas a [[orar]]; y empieza con [[poco]], una comida o un día.",
            distractores: ["menú", "pelear", "mucho"],
            errores: {
              "menú": "Lo primero es definir el propósito: por qué vas a ayunar y por quién vas a orar.",
              pelear: "El propósito dice por quién vas a orar.",
              mucho: "Empieza con poco: una comida o un día, antes de ayunos más largos.",
            },
            apoyo: "Define el propósito: por qué vas a ayunar y por quién vas a orar",
            explica: "Un ayuno con propósito empieza por saber por qué vas a ayunar y por quién vas a orar, y empieza con poco: una comida o un día, antes de ayunos más largos.",
          },
          {
            consigna: "Completa cómo se vive y cómo se termina un ayuno con propósito.",
            texto: "Durante el ayuno, usa el tiempo de las comidas para orar y leer la [[Biblia]]; al terminar, come algo [[liviano]] y [[anota]] lo que Dios te mostró.",
            distractores: ["prensa", "pesado", "olvida"],
            errores: {
              prensa: "El tiempo de las comidas se usa para orar y leer la Biblia.",
              pesado: "El ayuno termina con una comida liviana.",
              olvida: "Anota lo que Dios te muestra.",
            },
            apoyo: "Usa el tiempo de las comidas para orar y leer la Biblia",
            explica: "Durante el ayuno, el tiempo de las comidas se llena con oración y Palabra; se termina con una comida liviana y se anota lo que Dios muestra.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven recién bautizado te dice: Nunca he ayunado, pero quiero empezar con tres días seguidos sin comer.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que empiece con poco, una comida o un día, y que defina su propósito.", bien: true, explica: "Empieza con poco: una comida o un día, antes de ayunos más largos. Y define el propósito." },
              { texto: "Que haga los tres días sin agua, para que su primer ayuno valga mucho más.", explica: "El ayuno sin agua es excepcional y breve, y puede ser peligroso; y lo sabio es empezar con poco." },
              { texto: "Que ayune los tres días, y que si se siente mal, aguante hasta el final.", explica: "Si durante el ayuno hay mareo fuerte, dolor o confusión, hay que suspenderlo y buscar ayuda; y se empieza con poco." },
              { texto: "Que espere unos años, hasta que sea maestro en la iglesia, para ayunar.", explica: "No hace falta esperar: lo sabio es empezar con poco, una comida o un día, antes de ayunos más largos." },
            ],
            apoyo: "Empieza con poco: una comida o un día, antes de ayunos más largos",
            explica: "Un ayuno con propósito empieza con poco: una comida o un día, antes de ayunos más largos. Y se define el propósito: por qué vas a ayunar y por quién vas a orar.",
          },
          {
            caso: "Una hermana de tu célula te escribe: Ayer ayuné por primera vez, pero no supe qué hacer a la hora de las comidas y terminé viendo televisión.",
            pregunta: "¿Qué le sugieres para su próximo ayuno?",
            opciones: [
              { texto: "Que use el tiempo de las comidas para orar y leer la Biblia.", bien: true, explica: "Un buen ayuno llena con oración y Palabra el tiempo de las comidas." },
              { texto: "Que use ese tiempo para adelantar el trabajo de la casa.", explica: "El tiempo de las comidas se usa para orar y leer la Biblia." },
              { texto: "Que salga a pasear a esa hora, para olvidarse un poco del hambre.", explica: "No se trata de distraerse: el tiempo de las comidas se usa para orar y leer la Biblia." },
              { texto: "Que se acueste a dormir a la hora de cada comida del día.", explica: "El tiempo de las comidas se llena con oración y Palabra." },
            ],
            apoyo: "Usa el tiempo de las comidas para orar y leer la Biblia",
            explica: "Un buen ayuno llena con oración y Palabra el tiempo de las comidas. También ayuda anotar lo que Dios te muestra.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Qué toca hacer en cada caso: consultar al médico antes de ayunar o suspender el ayuno y buscar ayuda? Lleva cada frase a su grupo.",
            grupos: ["Consultar al médico antes de ayunar", "Suspender el ayuno y buscar ayuda"],
            frases: [
              { texto: "Una hermana con diabetes quiere unirse al ayuno", grupo: 0 },
              { texto: "Un hermano toma medicinas para la presión", grupo: 0 },
              { texto: "Una joven madre está amamantando a su bebé", grupo: 0 },
              { texto: "Un adolescente de quince años quiere ayunar", grupo: 0 },
              { texto: "En pleno ayuno, un hermano siente un mareo fuerte", grupo: 1 },
              { texto: "A media tarde de ayuno, una hermana tiene confusión", grupo: 1 },
              { texto: "Durante el ayuno, a un joven le aparece un dolor", grupo: 1 },
            ],
            apoyo: "debe consultar a su médico antes de ayunar",
            ref: "1 Corintios 6:19-20",
            explica: "Quien tenga diabetes u otra enfermedad, tome medicinas, esté embarazada o amamantando, o sea menor de edad, consulta a su médico antes de ayunar. Si durante el ayuno hay mareo fuerte, dolor o confusión, se suspende y se busca ayuda.",
          },
          {
            consigna: "¿Esta persona debe consultar al médico antes de ayunar, o suspender el ayuno y buscar ayuda? Lleva cada frase a su grupo.",
            grupos: ["Consultar al médico antes de ayunar", "Suspender el ayuno y buscar ayuda"],
            frases: [
              { texto: "Una mujer embarazada quiere ayunar con su célula", grupo: 0 },
              { texto: "Un joven que tuvo un trastorno de la alimentación quiere ayunar", grupo: 0 },
              { texto: "Un abuelo de ochenta años quiere ayunar", grupo: 0 },
              { texto: "Una niña de doce años quiere ayunar como su mamá", grupo: 0 },
              { texto: "Al segundo día de ayuno, un hermano siente un dolor fuerte", grupo: 1 },
              { texto: "En el ayuno, un joven se marea fuerte y no se puede levantar", grupo: 1 },
              { texto: "Durante el ayuno, una hermana se confunde al hablar", grupo: 1 },
            ],
            apoyo: "Si durante el ayuno hay mareo fuerte, dolor o confusión, hay que suspenderlo y buscar ayuda",
            ref: "1 Corintios 6:19-20",
            explica: "Quien esté embarazada, tenga o haya tenido un trastorno de la alimentación, sea una persona mayor o sea menor de edad, consulta a su médico antes de ayunar. Si durante el ayuno hay mareo fuerte, dolor o confusión, se suspende y se busca ayuda.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "En la iglesia, el ayuno de todos se proclama con sabiduría pastoral, y cada uno participa según su salud",
            ref: "Joel 2:15",
            titulo: "Un día de ayuno para toda la iglesia",
            relato: [
              "El pastor proclamó un día de ayuno y oración para toda la iglesia, y te pidió coordinarlo con el grupo de intercesión.",
              "Al anunciarlo, se te acercan doña Carmen, que tiene diabetes; Lucía, que está embarazada; y Mateo, un joven de dieciséis años.",
              "Todos quieren participar, y te preguntan qué hacer.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices a doña Carmen, que tiene diabetes?",
                opciones: [
                  { texto: "Que consulte a su médico antes de ayunar; puede buscar otra forma.", bien: true, explica: "Quien tenga diabetes debe consultar a su médico antes de ayunar, y puede buscar otra forma, como un ayuno parcial." },
                  { texto: "Que ayune el día entero como todos, porque Dios cuida a los que ayunan con fe.", explica: "El ayuno no es igual para todos: quien tenga diabetes u otra enfermedad debe consultar a su médico antes de ayunar." },
                  { texto: "Que deje de tomar sus medicinas ese día, para que su ayuno sea completo.", explica: "Quien tenga diabetes o tome medicinas debe consultar a su médico antes de ayunar." },
                ],
                apoyo: "debe consultar a su médico antes de ayunar, y puede buscar otra forma, como un ayuno parcial",
                explica: "El ayuno no es igual para todos: quien tenga diabetes u otra enfermedad consulta a su médico antes de ayunar, y puede buscar otra forma, como un ayuno parcial.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y a Lucía, que está embarazada?",
                opciones: [
                  { texto: "Que también consulte a su médico antes de ayunar.", bien: true, explica: "Quien esté embarazada o amamantando debe consultar a su médico antes de ayunar." },
                  { texto: "Que el embarazo no cuenta, y que puede ayunar el día entero.", explica: "Quien esté embarazada o amamantando debe consultar a su médico antes de ayunar." },
                  { texto: "Que no participe de ninguna forma en el día de oración.", explica: "Cada uno participa según su salud: después de consultar a su médico, puede buscar otra forma, como un ayuno parcial." },
                ],
                apoyo: "esté embarazada o amamantando",
                explica: "Quien esté embarazada o amamantando debe consultar a su médico antes de ayunar, y puede buscar otra forma, como un ayuno parcial.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y a Mateo, que tiene dieciséis años?",
                opciones: [
                  { texto: "Que es menor de edad: que consulte a su médico antes de ayunar.", bien: true, explica: "Quien sea menor de edad debe consultar a su médico antes de ayunar." },
                  { texto: "Que a su edad puede ayunar sin problema más días que los adultos.", explica: "Quien sea menor de edad debe consultar a su médico antes de ayunar." },
                  { texto: "Que los jóvenes no tienen que cuidar su salud cuando ayunan.", explica: "El ayuno no es igual para todos: quien sea menor de edad debe consultar a su médico antes de ayunar." },
                ],
                apoyo: "sea menor de edad, debe consultar a su médico antes de ayunar",
                explica: "Quien sea menor de edad debe consultar a su médico antes de ayunar, y puede buscar otra forma, como un ayuno parcial.",
              },
              {
                tipo: "situacion",
                pregunta: "En pleno día de ayuno, un hermano te dice que siente un mareo fuerte. ¿Qué haces?",
                opciones: [
                  { texto: "Le digo que suspenda el ayuno y lo ayudamos a buscar ayuda.", bien: true, explica: "Si durante el ayuno hay mareo fuerte, dolor o confusión, hay que suspenderlo y buscar ayuda." },
                  { texto: "Le pido que aguante un poco más, porque ya falta muy poco para la noche.", explica: "Con un mareo fuerte no se aguanta: hay que suspender el ayuno y buscar ayuda." },
                  { texto: "Oramos por él, y le pido que siga ayunando hasta que termine el día.", explica: "Orar por él está bien, pero con un mareo fuerte hay que suspender el ayuno y buscar ayuda." },
                ],
                apoyo: "Si durante el ayuno hay mareo fuerte, dolor o confusión, hay que suspenderlo y buscar ayuda",
                explica: "Ayunar con sabiduría es también una manera de honrar a Dios: con mareo fuerte, dolor o confusión, se suspende el ayuno y se busca ayuda.",
              },
              {
                tipo: "explica",
                apoyo: "El ayuno no es igual para todos",
                clave: {
                  id: "pr-intercesion-3-5-a6-1",
                  tipo: "corta",
                  pregunta: "Al anunciar el día de ayuno, ¿qué les dirás a los que tienen problemas de salud?",
                  ideas: [
                    { id: "medico", peso: 50, texto: "Que quien tenga una enfermedad, tome medicinas, esté embarazada o sea menor de edad consulte a su médico antes de ayunar.", formas: ["medico*", "doctor*", "consult*"] },
                    { id: "forma", peso: 50, texto: "Que cada uno participa según su salud, y puede buscar otra forma, como un ayuno parcial.", formas: ["otra forma", "ayuno parcial", "parcial", "segun su salud", "segun (sus|su) (fuerzas|salud)", "adapt*", "ciertos alimentos"] },
                  ],
                  errores: [
                    { id: "sin-medico", texto: "Quien tenga una enfermedad o tome medicinas consulta a su médico antes de ayunar.", formas: ["(dejen|deje|dejar) (sus|las|de) medicinas", "(dejen|deje|dejar) de tomar", "no (necesitan|necesita) (consultar|medico)", "no hace falta (consultar|medico)"], anula: "medico" },
                  ],
                  modelo: "Les diré que quien tenga una enfermedad, tome medicinas, esté embarazada o sea menor de edad consulte a su médico antes de ayunar. Cada uno participa según su salud, y puede buscar otra forma, como un ayuno parcial.",
                },
              },
            ],
          },
          {
            apoyo: "Ayunar con sabiduría es también una manera de honrarlo",
            ref: "1 Corintios 6:19-20",
            titulo: "Tres días de ayuno en la célula",
            relato: [
              "Eres líder de una célula, y el grupo decide ayunar juntos durante tres días por las familias del barrio.",
              "Andrés, que tuvo un trastorno de la alimentación, quiere hacerlo completo para demostrar que ya está bien. Don Julio, de setenta y ocho años, quiere hacerlo sin agua. Y Paola, que amamanta a su bebé, te pregunta si puede participar.",
              "Quieres cuidar a cada uno con lo que enseña la lección.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices a Andrés?",
                opciones: [
                  { texto: "Que antes de ayunar consulte a su médico; puede buscar otra forma.", bien: true, explica: "Quien tenga o haya tenido un trastorno de la alimentación debe consultar a su médico antes de ayunar, y puede buscar otra forma." },
                  { texto: "Que lo haga completo, los tres días: así demuestra que ya superó su problema.", explica: "Quien tenga o haya tenido un trastorno de la alimentación debe consultar a su médico antes de ayunar." },
                  { texto: "Que ayune en secreto, sin decírselo a nadie de su familia ni al médico.", explica: "No es un asunto de secreto: quien tenga o haya tenido un trastorno de la alimentación debe consultar a su médico antes de ayunar." },
                ],
                apoyo: "tenga o haya tenido un trastorno de la alimentación",
                explica: "El ayuno no es igual para todos: quien tenga o haya tenido un trastorno de la alimentación consulta a su médico antes de ayunar, y puede buscar otra forma.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes a don Julio, que quiere ayunar sin agua?",
                opciones: [
                  { texto: "Que, por su edad, consulte a su médico: sin agua puede ser peligroso.", bien: true, explica: "Una persona mayor debe consultar a su médico antes de ayunar, y el ayuno sin agua es excepcional y breve, y puede ser peligroso." },
                  { texto: "Que el ayuno sin agua es el que más agrada a Dios, y que lo haga los tres días.", explica: "El ayuno sin agua es excepcional y breve, y puede ser peligroso." },
                  { texto: "Que a su edad ya tiene experiencia y no necesita cuidarse como los jóvenes.", explica: "Quien sea una persona mayor debe consultar a su médico antes de ayunar." },
                ],
                apoyo: "Ayuno sin agua: excepcional y breve, como el de Ester; puede ser peligroso",
                explica: "Quien sea una persona mayor debe consultar a su médico antes de ayunar; y el ayuno sin agua es excepcional y breve, y puede ser peligroso.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y qué le dices a Paola, que amamanta a su bebé?",
                opciones: [
                  { texto: "Que consulte a su médico; puede buscar otra forma, como un ayuno parcial.", bien: true, explica: "Quien esté amamantando debe consultar a su médico antes de ayunar, y puede buscar otra forma, como un ayuno parcial." },
                  { texto: "Que ayune los tres días igual que los demás, porque Dios va a cuidar a su bebé.", explica: "Quien esté amamantando debe consultar a su médico antes de ayunar." },
                  { texto: "Que no puede participar en nada de lo que haga la célula esa semana.", explica: "Cada uno participa según su salud: puede buscar otra forma, como un ayuno parcial, después de consultar a su médico." },
                ],
                apoyo: "debe consultar a su médico antes de ayunar, y puede buscar otra forma, como un ayuno parcial",
                explica: "Quien esté embarazada o amamantando consulta a su médico antes de ayunar, y puede buscar otra forma, como un ayuno parcial.",
              },
              {
                tipo: "explica",
                apoyo: "El cuerpo es de Dios",
                clave: {
                  id: "pr-intercesion-3-5-a6-2",
                  tipo: "corta",
                  pregunta: "Don Julio te pregunta qué tiene que ver la salud con el ayuno. ¿Qué le respondes con lo que enseña la lección sobre el cuerpo?",
                  ideas: [
                    { id: "templo", peso: 50, texto: "Que el cuerpo es de Dios: es templo del Espíritu Santo.", formas: ["templo", "cuerpo es de dios", "cuerpo pertenece a dios", "cuerpo es del senor", "cuerpo que dios nos dio"] },
                    { id: "honra", peso: 50, texto: "Que ayunar con sabiduría, sin dañar el cuerpo, es una manera de honrar y glorificar a Dios.", formas: ["honr*", "glorific*", "con sabiduria", "sin danar", "no danar", "cuid* (el|su) cuerpo", "cuid* la salud"] },
                  ],
                  modelo: "Le respondo que el cuerpo es de Dios: es templo del Espíritu Santo. Por eso ayunar con sabiduría, cuidando la salud, es también una manera de honrarlo y de glorificar a Dios en nuestro cuerpo.",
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
            apoyo: "En la Biblia hay ayunos normales, parciales y, de forma excepcional, sin agua; personales en secreto y de toda la congregación",
            ref: "Daniel 10:2-3",
            clave: {
              id: "pr-intercesion-3-5-a7-1",
              tipo: "corta",
              pregunta: "¿En qué se diferencian el ayuno normal, el ayuno parcial y el ayuno sin agua?",
              ideas: [
                { id: "normal", peso: 34, texto: "El normal deja de comer por un tiempo, bebiendo agua.", formas: ["bebiendo agua", "con agua", "beb* agua", "tom* agua", "solo agua"] },
                { id: "parcial", peso: 33, texto: "El parcial deja ciertos alimentos, como Daniel.", formas: ["ciertos alimentos", "algunos alimentos", "algunas comidas", "ciertas comidas", "daniel", "deja* (algunos|ciertos|unos)"] },
                { id: "sinagua", peso: 33, texto: "El ayuno sin agua es excepcional y breve, como el de Ester, y puede ser peligroso.", formas: ["excepcional", "breve", "ester", "peligro*", "riesgo*"] },
              ],
              modelo: "El ayuno normal deja de comer por un tiempo, bebiendo agua. El parcial deja ciertos alimentos, como Daniel. Y el ayuno sin agua es excepcional y breve, como el de Ester, y puede ser peligroso.",
            },
          },
          {
            apoyo: "Ayuno personal: entre el creyente y Dios, en secreto",
            ref: "Joel 2:15",
            clave: {
              id: "pr-intercesion-3-5-a7-2",
              tipo: "corta",
              pregunta: "¿Qué diferencia hay entre un ayuno personal y uno congregacional, y cómo se proclama en la iglesia el ayuno de todos?",
              ideas: [
                { id: "personal", peso: 34, texto: "El personal es entre el creyente y Dios, en secreto: no se anuncia.", formas: ["secreto", "no se anuncia", "sin anunciar*", "entre (el|la) creyente y dios", "entre (uno|el|yo) y dios", "a solas"] },
                { id: "congregacional", peso: 33, texto: "El congregacional es cuando la iglesia lo proclama.", formas: ["iglesia lo proclama", "la iglesia lo (convoca|anuncia|proclama)", "toda la congregacion", "toda la iglesia", "todos juntos"] },
                { id: "sabiduria", peso: 33, texto: "Se proclama con sabiduría pastoral, y cada uno participa según su salud.", formas: ["sabiduria pastoral", "sabiduria", "segun su salud", "(cuidando|cuide|cuida) (su|la) salud", "salud"] },
              ],
              modelo: "El ayuno personal es entre el creyente y Dios, en secreto, y no se anuncia. El congregacional es cuando la iglesia lo proclama. En la iglesia se proclama con sabiduría pastoral, y cada uno participa según su salud.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Los peligros y los frutos del ayuno
    "intercesion-3-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuál es el primer peligro del ayuno?", reverso: "Ayunar para que nos vean.", apoyo: "El primer peligro es ayunar para que nos vean" },
              { frente: "¿Qué dijo Jesús de los hipócritas que mostraban su ayuno?", reverso: "«de cierto os digo que ya tienen su recompensa»", apoyo: "De los hipócritas que mostraban su ayuno, Jesús dijo" },
              { frente: "Si lo que se busca es el aplauso, ¿qué se recibe?", reverso: "Solo el aplauso.", apoyo: "Si lo que se busca es el aplauso, el aplauso es todo lo que se recibe" },
              { frente: "¿Qué compramos con el ayuno?", reverso: "Nada: la gracia de Dios es un regalo.", apoyo: "Con el ayuno no compramos nada: la gracia de Dios es un regalo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuál es el segundo peligro del ayuno?", reverso: "Pensar que gana méritos o que obliga a Dios.", apoyo: "El segundo es pensar que el ayuno gana méritos o que obliga a Dios, como una huelga de hambre" },
              { frente: "¿Para qué ayunamos, si no es para presionar a Dios?", reverso: "Para humillarnos y buscarlo.", apoyo: "Ayunamos para humillarnos y buscarlo, no para presionarlo" },
              { frente: "Según Pablo, ¿qué tienen las reglas de «duro trato del cuerpo»?", reverso: "Fama de sabiduría, pero ningún valor contra los apetitos de la carne.", apoyo: "Pablo advierte que las reglas de «duro trato del cuerpo» tienen fama de sabiduría" },
              { frente: "¿En qué se mide el fruto del ayuno?", reverso: "No en kilos, sino en humildad.", apoyo: "El fruto del ayuno no se mide en kilos, sino en humildad" },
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
            consigna: "¿Qué peligro muestra cada frase: buscar ser visto, ganar méritos o presionar a Dios? Lleva cada frase a su grupo.",
            grupos: ["Buscar ser visto", "Ganar méritos", "Presionar a Dios"],
            frases: [
              { texto: "Contar en el culto cuántos días lleva sin comer", grupo: 0 },
              { texto: "Poner cara de cansado para que todos noten el ayuno", grupo: 0 },
              { texto: "Ayunar solo cuando hay alguien que lo pueda ver", grupo: 0 },
              { texto: "Creer que el ayuno le gana el favor de Dios", grupo: 1 },
              { texto: "Pensar que con el ayuno compra el perdón", grupo: 1 },
              { texto: "Decirle a Dios que no comerá hasta que conteste", grupo: 2 },
              { texto: "Ayunar como en una huelga de hambre, para obligarlo", grupo: 2 },
            ],
            apoyo: "El ayuno se tuerce cuando se hace para ser visto, para ganar méritos o presionar a Dios",
            ref: "Mateo 6:16",
            explica: "El ayuno se tuerce cuando se hace para ser visto, para ganar méritos o para presionar a Dios. Con el ayuno no compramos nada, y ayunamos para humillarnos y buscarlo, no para presionarlo.",
          },
          {
            consigna: "¿Qué busca cada uno con su ayuno: el aplauso, ganar méritos u obligar a Dios? Lleva cada frase a su grupo.",
            grupos: ["El aplauso", "Ganar méritos", "Obligar a Dios"],
            frases: [
              { texto: "Un hermano cuenta su ayuno para que lo admiren", grupo: 0 },
              { texto: "Una hermana ayuna para que el pastor la note", grupo: 0 },
              { texto: "Un joven ayuna para ganarse la gracia de Dios", grupo: 1 },
              { texto: "Un líder cree que su ayuno lo hace más digno ante Dios", grupo: 1 },
              { texto: "Una hermana ayuna para pagar lo que hizo mal", grupo: 1 },
              { texto: "Un hermano no comerá hasta que Dios le dé lo que pide", grupo: 2 },
              { texto: "Una joven ayuna para que a Dios no le quede otra", grupo: 2 },
            ],
            apoyo: "Con el ayuno no compramos nada: la gracia de Dios es un regalo",
            ref: "Mateo 6:16",
            explica: "Si lo que se busca es el aplauso, el aplauso es todo lo que se recibe. Con el ayuno no compramos nada: la gracia es un regalo. Y ayunamos para humillarnos y buscar a Dios, no para presionarlo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la dureza con el cuerpo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Pablo advierte que las reglas de «duro trato del cuerpo» tienen fama de sabiduría.", verdad: true, explica: "Tienen fama de sabiduría, «pero no tienen valor alguno contra los apetitos de la carne».", apoyo: "Pablo advierte que las reglas de «duro trato del cuerpo» tienen fama de sabiduría", ref: "Colosenses 2:23" },
              { texto: "Según Pablo, el duro trato del cuerpo vence los apetitos de la carne.", verdad: false, explica: "Pablo dice lo contrario: «pero no tienen valor alguno contra los apetitos de la carne».", apoyo: "pero no tienen valor alguno contra los apetitos de la carne", ref: "Colosenses 2:23" },
              { texto: "El ayuno no reemplaza la obra del Espíritu ni la obediencia.", verdad: true, explica: "Creer que la dureza con el cuerpo nos hace santos es un peligro: el ayuno no reemplaza la obra del Espíritu ni la obediencia.", apoyo: "El ayuno no reemplaza la obra del Espíritu ni la obediencia" },
            ],
          },
          {
            consigna: "Sobre el ayuno y la carne: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La dureza con el cuerpo, por sí sola, nos hace santos.", verdad: false, explica: "Creer que la dureza con el cuerpo nos hace santos es el tercer peligro del ayuno.", apoyo: "El tercero es creer que la dureza con el cuerpo nos hace santos" },
              { texto: "Con suficiente ayuno, ya no hace falta la obra del Espíritu.", verdad: false, explica: "El ayuno no reemplaza la obra del Espíritu ni la obediencia.", apoyo: "El ayuno no reemplaza la obra del Espíritu ni la obediencia" },
              { texto: "El ayuno se tuerce cuando se cree que la dureza con el cuerpo vence a la carne.", verdad: true, explica: "Es uno de los peligros del ayuno: el duro trato del cuerpo no tiene valor alguno contra los apetitos de la carne.", apoyo: "o cuando se cree que la dureza con el cuerpo vence a la carne", ref: "Colosenses 2:23" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué frutos da el ayuno bien vivido? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "ayuno", texto: "El ayuno bien vivido", x: 50, y: 12 },
              { id: "humildad", texto: "Humildad delante de Dios", x: 15, y: 50 },
              { id: "dependencia", texto: "Dependencia de Dios", x: 85, y: 50 },
              { id: "direccion", texto: "Dirección para decidir", x: 20, y: 88 },
              { id: "compasion", texto: "Compasión por otros", x: 80, y: 88 },
            ],
            enlaces: [
              { de: "ayuno", a: "humildad", relacion: "como Acab, que se humilló" },
              { de: "ayuno", a: "dependencia", relacion: "no sólo de pan" },
              { de: "ayuno", a: "direccion", relacion: "como en Antioquía" },
              { de: "ayuno", a: "compasion", relacion: "unido a la misericordia" },
            ],
            distractores: ["para ser visto", "para ganar méritos"],
            apoyo: "Bien vivido, da frutos: humildad delante de Dios, dependencia de él, más hambre de oración y de su Palabra, dirección y compasión por otros",
            ref: "1 Reyes 21:27-29",
            explica: "El ayuno bien vivido da humildad, como la de Acab, que se humilló con ayuno; dependencia, porque no sólo de pan vivirá el hombre; dirección, como en Antioquía; y compasión por otros, cuando va unido a la misericordia.",
          },
          {
            consigna: "¿Cómo se unen estos ejemplos con los frutos del ayuno? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "dios", texto: "Dios", x: 50, y: 50 },
              { id: "acab", texto: "Acab, que se humilló", x: 15, y: 15 },
              { id: "salmista", texto: "El salmista", x: 85, y: 15 },
              { id: "enfermos", texto: "Los que enfermaron", x: 85, y: 85 },
              { id: "iglesia", texto: "La iglesia de Antioquía", x: 15, y: 85 },
            ],
            enlaces: [
              { de: "dios", a: "acab", relacion: "mira al que se humilla" },
              { de: "salmista", a: "enfermos", relacion: "intercede con ayuno por" },
              { de: "dios", a: "iglesia", relacion: "da dirección a" },
              { de: "salmista", a: "dios", relacion: "se humilla delante de" },
            ],
            distractores: ["obliga con su ayuno a", "le paga con ayunos a"],
            apoyo: "Dios mira al que se humilla",
            ref: "Salmos 35:13",
            explica: "Dios mira al que se humilla, como a Acab; el salmista se humilló con ayuno e intercedió por los que enfermaron; y Dios dio dirección a la iglesia de Antioquía.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 0,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Ayunamos para humillarnos y buscarlo, no para presionarlo",
            ref: "Mateo 6:16",
            situacion: "Coordinas una semana de ayuno y oración con el grupo de intercesión de tu iglesia.",
            escenas: [
              {
                id: "e1",
                narra: "El primer día, un hermano propone publicar en el grupo de la iglesia cuántos días ayuna cada uno.",
                pregunta: "¿Qué respondes?",
                opciones: [
                  { texto: "Que cada uno ayune delante de Dios, sin buscar que lo vean.", valor: 2, explica: "El primer peligro es ayunar para que nos vean: si lo que se busca es el aplauso, el aplauso es todo lo que se recibe.", siguiente: "e2" },
                  { texto: "Que es buena idea: así todos saben quién es el más espiritual del grupo.", valor: 0, explica: "Ayunar para que nos vean es el primer peligro del ayuno.", siguiente: "e1b" },
                  { texto: "Que lo publique, pero sin poner el nombre de nadie.", valor: 1, explica: "Quitar los nombres ayuda, pero el peligro sigue: ayunar para que nos vean.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La lista se publica, y algunos empiezan a competir por quién ayuna más días.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Les recuerdas que quien busca el aplauso solo recibe el aplauso.", valor: 2, explica: "Jesús dijo de los hipócritas que mostraban su ayuno: «de cierto os digo que ya tienen su recompensa».", siguiente: "e2" },
                  { texto: "Premias al que más días ayune, para animar a todos los demás a ayunar.", valor: 0, explica: "Eso alimenta el primer peligro: ayunar para que nos vean.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "A mitad de semana, una hermana dice: Si ayunamos lo suficiente, Dios tendrá que sanar a mi mamá.",
                pregunta: "¿Qué le respondes con cariño?",
                opciones: [
                  { texto: "Que ayunar por su mamá es interceder, pero no es presionar a Dios.", valor: 2, explica: "El ayuno también es intercesión por otros, pero ayunamos para humillarnos y buscar a Dios, no para presionarlo." },
                  { texto: "Que sí: con suficientes días de ayuno, Dios queda obligado a sanarla.", valor: 0, explica: "Pensar que el ayuno obliga a Dios, como una huelga de hambre, es un peligro." },
                  { texto: "Que siga ayunando, y que por ahora no piense en eso.", valor: 1, explica: "Acompañarla está bien, pero conviene aclararle que ayunamos para humillarnos y buscar a Dios, no para presionarlo." },
                ],
              },
              {
                id: "e3",
                narra: "Al final de la semana, un joven dice que con tanto ayuno ya no tendrá problemas con la carne.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que el ayuno no reemplaza la obra del Espíritu ni la obediencia.", valor: 2, explica: "Las reglas de «duro trato del cuerpo» tienen fama de sabiduría, «pero no tienen valor alguno contra los apetitos de la carne»." },
                  { texto: "Que tiene razón: la dureza con el cuerpo es lo que lo hará santo del todo.", valor: 0, explica: "Creer que la dureza con el cuerpo nos hace santos es un peligro del ayuno." },
                  { texto: "Que ayune más días todavía, y así vencerá del todo a la carne.", valor: 0, explica: "El ayuno no reemplaza la obra del Espíritu ni la obediencia." },
                ],
              },
            ],
          },
          {
            apoyo: "Si lo que se busca es el aplauso, el aplauso es todo lo que se recibe",
            ref: "Mateo 6:16",
            situacion: "Enseñas una clase sobre el ayuno en la escuela dominical de jóvenes, y algunos ya empezaron a ayunar.",
            escenas: [
              {
                id: "e1",
                narra: "Una joven cuenta que en su trabajo todos saben que ayuna, porque lo repite a cada rato.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que cuide de no ayunar para que la vean: ya tendría su recompensa.", valor: 2, explica: "De los hipócritas que mostraban su ayuno, Jesús dijo: «de cierto os digo que ya tienen su recompensa».", siguiente: "e2" },
                  { texto: "Que hace bien: así todos ven lo comprometida que está con Dios y con la iglesia.", valor: 0, explica: "Ayunar para que nos vean es el primer peligro del ayuno.", siguiente: "e1b" },
                  { texto: "Que lo puede contar, siempre que no exagere los días.", valor: 1, explica: "No exagerar ayuda, pero el peligro es ayunar para que nos vean.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La joven lo sigue contando, y sus compañeros empiezan a admirarla.",
                pregunta: "¿Qué le aconsejas?",
                opciones: [
                  { texto: "Que ayune delante del Padre, sin buscar la admiración de nadie.", valor: 2, explica: "Si lo que se busca es el aplauso, el aplauso es todo lo que se recibe.", siguiente: "e2" },
                  { texto: "Que aproveche esa admiración para que más gente la siga y la escuche.", valor: 0, explica: "Ayunar para que nos vean es el primer peligro del ayuno.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Otro joven dice que ayuna para ganarse la salvación.",
                pregunta: "¿Qué le explicas?",
                opciones: [
                  { texto: "Que con el ayuno no compramos nada: la gracia es un regalo.", valor: 2, explica: "Con el ayuno no compramos nada: la gracia de Dios es un regalo." },
                  { texto: "Que si ayuna lo suficiente, al final se la va a ganar con el tiempo.", valor: 0, explica: "Pensar que el ayuno gana méritos es un peligro: la gracia de Dios es un regalo." },
                  { texto: "Que la salvación se gana con el ayuno y con las buenas obras.", valor: 0, explica: "Con el ayuno no compramos nada: la gracia de Dios es un regalo." },
                ],
              },
              {
                id: "e3",
                narra: "Al terminar la clase, quieres que recuerden cómo se mide el fruto del ayuno.",
                pregunta: "¿Qué les dices?",
                opciones: [
                  { texto: "Que no se mide en kilos, sino en humildad.", valor: 2, explica: "El fruto del ayuno no se mide en kilos, sino en humildad: Dios mira al que se humilla." },
                  { texto: "Que se mide en los días que cada uno logró aguantar sin comer.", valor: 0, explica: "El fruto del ayuno se mide en humildad, no en días ni en kilos." },
                  { texto: "Que se mide en los kilos que cada uno bajó durante la semana.", valor: 0, explica: "El fruto del ayuno no se mide en kilos, sino en humildad." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El ayuno no reemplaza la obra del Espíritu ni la obediencia",
            ref: "Colosenses 2:23",
            clave: {
              id: "pr-intercesion-3-6-a6-1",
              tipo: "corta",
              pregunta: "¿Por qué la dureza con el cuerpo no vence por sí sola a la carne?",
              ideas: [
                { id: "pablo", peso: 50, texto: "Porque, como advierte Pablo, las reglas de duro trato del cuerpo tienen fama de sabiduría, pero no tienen valor alguno contra los apetitos de la carne.", formas: ["no (tienen|tiene) valor", "ningun valor", "sin valor", "valor alguno", "fama de sabiduria", "no (sirven|sirve|funcionan|funciona) contra", "apetitos de la carne"] },
                { id: "espiritu", peso: 50, negativa: true, texto: "Porque el ayuno no reemplaza la obra del Espíritu ni la obediencia.", formas: ["obra del espiritu", "espiritu santo", "el espiritu", "obedien*", "obedec*"] },
              ],
              errores: [
                { id: "sin-espiritu", texto: "El ayuno no reemplaza la obra del Espíritu ni la obediencia.", formas: ["no (hace|hacen) falta (la|el) (obra|espiritu|obediencia)", "no (necesita|necesitan|necesitamos|necesitas|necesitara) (obedecer|obediencia|espiritu|obra)", "(reemplaza|sustituye) la (obra|obediencia)"], anula: "espiritu" },
              ],
              modelo: "Porque Pablo advierte que las reglas de duro trato del cuerpo tienen fama de sabiduría, pero no tienen valor alguno contra los apetitos de la carne. El ayuno no reemplaza la obra del Espíritu ni la obediencia.",
            },
          },
          {
            apoyo: "El tercero es creer que la dureza con el cuerpo nos hace santos",
            ref: "Colosenses 2:23",
            clave: {
              id: "pr-intercesion-3-6-a6-2",
              tipo: "corta",
              pregunta: "Un hermano cree que, si ayuna muchos días, se volverá santo y vencerá a la carne. ¿Qué le explicas?",
              ideas: [
                { id: "pablo", peso: 50, texto: "Que Pablo advierte que el duro trato del cuerpo tiene fama de sabiduría, pero no tiene valor alguno contra los apetitos de la carne.", formas: ["no (tienen|tiene) valor", "ningun valor", "sin valor", "valor alguno", "fama de sabiduria", "no (sirven|sirve|funcionan|funciona) contra", "apetitos de la carne"] },
                { id: "espiritu", peso: 50, negativa: true, texto: "Que el ayuno no reemplaza la obra del Espíritu ni la obediencia.", formas: ["obra del espiritu", "espiritu santo", "el espiritu", "obedien*", "obedec*"] },
              ],
              errores: [
                { id: "sin-espiritu", texto: "El ayuno no reemplaza la obra del Espíritu ni la obediencia.", formas: ["no (hace|hacen) falta (la|el) (obra|espiritu|obediencia)", "no (necesita|necesitan|necesitamos|necesitas|necesitara) (obedecer|obediencia|espiritu|obra)", "(reemplaza|sustituye) la (obra|obediencia)"], anula: "espiritu" },
              ],
              modelo: "Le explico que creer que la dureza con el cuerpo nos hace santos es un peligro. Pablo dice que el duro trato del cuerpo no tiene valor alguno contra los apetitos de la carne, y el ayuno no reemplaza la obra del Espíritu ni la obediencia.",
            },
          },
        ],
      },
    ],
  },
};
