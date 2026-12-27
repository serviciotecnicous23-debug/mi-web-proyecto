/**
 * Las prácticas de la materia `capellania-2` (especialidad Capellanía): capellanía hospitalaria. Hechas solo con lo que
 * dice cada lección (server/academia/contenido/capellania-2.ts), con la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien visita como capellán en un hospital. En la privacidad del paciente, el control de
 * infecciones, el final de la vida y lo que el capellán no hace (dar noticias médicas, opinar sobre el tratamiento,
 * llenar los papeles de las voluntades anticipadas o decidir por la familia), las opciones buenas son las de la lección,
 * sin detalles crudos. La sanidad (lección 2) se practica solo con lo que la lección afirma sin reservas: lo que enseña la
 * declaración de fe (Dios sana hoy en respuesta a la oración de fe, y buscar su sanidad no se opone a recibir atención
 * médica) y lo que dicen los textos que cita. Si la sanidad está provista en la expiación es un punto por confirmar:
 * ninguna actividad lo pregunta. Lo legal (HIPAA, el hospicio de Medicare y la ley de Texas) se pregunta tal como lo dice
 * la lección, que es una guía general y no un consejo legal.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_CAPELLANIA_2: PracticasMateria = {
  materia: "capellania-2",
  mision: {
    titulo: "Una semana de turno en el hospital",
    intro:
      "El hospital de tu ciudad te recibió como capellán voluntario, y esta semana harás tu primer turno completo. Te esperan un paciente recién internado que tiene miedo, una familia que pide un milagro, una visita en cuidados intensivos, una abuela en sus últimas horas, unos padres que perdieron a su bebé y una reunión difícil con el equipo médico. Repasa las seis lecciones para servir con compasión, con orden y sin decidir por nadie.",
    cierre:
      "Ya sabes servir como capellán en el hospital: acompañar al enfermo en lo que vive, trabajar con el equipo sin dar noticias médicas, orar con fe y con humildad, cuidar la privacidad y la higiene, estar junto al que muere y a su familia, llamar a cada bebé por su nombre y acompañar las decisiones difíciles sin imponerlas. El enfermo vale más que su enfermedad.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El enfermo y el hospital
    "capellania-2-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pierde una persona cuando entra al hospital?", reverso: "Su ropa, su horario, su intimidad y muchas veces el control de su cuerpo.", apoyo: "la persona pierde su ropa, su horario, su intimidad y muchas veces el control de su cuerpo" },
              { frente: "¿Qué hizo Jesús con el leproso al que todos evitaban?", reverso: "Tuvo misericordia de él, extendió la mano y lo tocó.", apoyo: "Cuando un leproso se acercó a Jesús, todos lo evitaban" },
              { frente: "Además de un diagnóstico, ¿qué necesita el enfermo?", reverso: "Compasión y cercanía.", apoyo: "El enfermo necesita compasión y cercanía, no solo un diagnóstico" },
              { frente: "¿Para qué entra el capellán en el mundo del enfermo?", reverso: "Para recordarle que no está solo y que vale más que su enfermedad.", apoyo: "El capellán entra en ese mundo para recordarle que no está solo y que vale más que su enfermedad" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo se mueve la esperanza del enfermo en el hospital?", reverso: "Sube y baja con cada noticia.", apoyo: "La esperanza, que sube y baja con cada noticia" },
              { frente: "¿Cuándo pesa más la soledad del enfermo?", reverso: "Sobre todo en la noche, o cuando nadie lo visita.", apoyo: "La soledad, sobre todo en la noche o cuando nadie lo visita" },
              { frente: "¿Qué preguntas sobre Dios se hace a veces el enfermo?", reverso: "¿Por qué a mí? ¿Dónde está Dios?", apoyo: "Las preguntas sobre Dios: ¿por qué a mí?, ¿dónde está Dios?" },
              { frente: "Según el Salmo 41, ¿dónde sustenta Jehová al enfermo?", reverso: "Sobre el lecho del dolor.", apoyo: "Dios cuida al enfermo en su cama" },
              { frente: "Aunque el cuerpo se va desgastando, ¿qué se renueva de día en día?", reverso: "El interior: Dios puede renovar el corazón.", apoyo: "Y aunque el cuerpo se cansa, Dios puede renovar el corazón" },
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
            consigna: "Une lo que dice cada paciente con lo que está viviendo.",
            pares: [
              ["¿Qué va a pasar con mis hijos si no salgo de aquí?", "El miedo"],
              ["Aquí otros deciden a qué hora como y qué tratamiento me dan", "La pérdida del control"],
              ["En las noches nadie viene a verme", "La soledad"],
              ["Me da pena que me tengan que ayudar en lo más íntimo", "La vergüenza de depender de otros"],
              ["Yo siempre he servido a Dios. ¿Por qué a mí?", "Las preguntas sobre Dios"],
            ],
            apoyo: "El enfermo vive miedo, pérdida del control, soledad y preguntas sobre Dios",
            explica: "Preguntar por sus hijos es miedo; que otros decidan su horario y su comida es pérdida del control; las noches sin visitas, soledad; depender de otros para lo más íntimo, vergüenza; y el ¿por qué a mí?, una pregunta sobre Dios.",
          },
          {
            consigna: "Une lo que te cuenta cada paciente con lo que está viviendo.",
            pares: [
              ["Me asusta lo que me diga mañana el médico", "El miedo al diagnóstico"],
              ["Ayer me ilusioné con una noticia, y hoy otra me desanimó", "La esperanza que sube y baja"],
              ["Ni siquiera puedo escoger a qué hora me levanto", "La pérdida del control"],
              ["Si Dios me ama, ¿dónde está ahora?", "Las preguntas sobre Dios"],
            ],
            apoyo: "La esperanza, que sube y baja con cada noticia",
            explica: "El miedo puede ser al diagnóstico; la esperanza sube y baja con cada noticia; perder el control es que otros decidan sus horarios; y el ¿dónde está Dios? es una de las preguntas sobre Dios que vive el enfermo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Le toca al capellán o a otro del equipo del hospital? Lleva cada frase a su grupo.",
            grupos: ["Le toca al capellán", "Le toca a otro del equipo"],
            frases: [
              { texto: "Atender las necesidades espirituales del paciente", grupo: 0 },
              { texto: "Acompañar en lo espiritual a la familia del paciente", grupo: 0 },
              { texto: "Atender las necesidades espirituales del personal", grupo: 0 },
              { texto: "Decidir el tratamiento del paciente", grupo: 1, explica: "Los médicos deciden el tratamiento." },
              { texto: "Cuidar al paciente las 24 horas", grupo: 1, explica: "Las enfermeras cuidan al paciente las 24 horas." },
              { texto: "Ayudar con los trámites y el alta", grupo: 1, explica: "Es lo que hacen los trabajadores sociales." },
              { texto: "Buscar recursos para la familia", grupo: 1, explica: "Los trabajadores sociales ayudan con los recursos para la familia." },
            ],
            apoyo: "Los capellanes atienden las necesidades espirituales del paciente, de su familia y del personal",
            explica: "Los médicos deciden el tratamiento, las enfermeras cuidan al paciente las 24 horas y los trabajadores sociales ayudan con los trámites, el alta y los recursos; los capellanes atienden las necesidades espirituales del paciente, de su familia y del personal.",
          },
          {
            consigna: "¿Le toca al capellán o a otro del equipo en tu turno de hoy? Lleva cada frase a su grupo.",
            grupos: ["Le toca al capellán", "Le toca a otro del equipo"],
            frases: [
              { texto: "Orar con la esposa asustada de un paciente", grupo: 0 },
              { texto: "Conversar con una enfermera triste después de su turno", grupo: 0 },
              { texto: "Avisarle a la enfermera lo que ella necesita saber", grupo: 0, explica: "El capellán trabaja con todos, y les avisa lo que necesitan saber." },
              { texto: "Escoger la medicina que tomará el paciente", grupo: 1, explica: "Los médicos deciden el tratamiento." },
              { texto: "Explicarle al paciente su diagnóstico", grupo: 1, explica: "El capellán no da noticias médicas: anima al paciente a hablar con su médico." },
              { texto: "Preparar los papeles del alta", grupo: 1, explica: "Los trabajadores sociales ayudan con los trámites y el alta." },
            ],
            apoyo: "El capellán trabaja con todos, y les avisa lo que necesitan saber",
            explica: "Orar con la familia, conversar con el personal y avisar a la enfermera lo que necesita saber le toca al capellán. El tratamiento lo deciden los médicos, el diagnóstico se habla con el médico y el alta la ayudan a preparar los trabajadores sociales.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Doña Rosa, internada desde ayer, te dice: Capellán, usted que entra a todos los cuartos, ¿sabe qué tengo? ¿Me van a operar?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que esas preguntas se las haga a su médico, y que puedo acompañarla si quiere.", bien: true, explica: "El capellán no da noticias médicas: anima al paciente a hablar con su médico, y puede acompañarlo en esa conversación si él lo pide." },
              { texto: "Que por lo que he visto en otros pacientes, creo que sí la van a operar muy pronto.", explica: "El capellán no da noticias médicas ni opina sobre el tratamiento." },
              { texto: "Lo que escuché decir esta mañana a las enfermeras en el pasillo sobre su caso.", explica: "El capellán no da noticias médicas, y guarda la confianza: si el paciente pregunta por su diagnóstico, lo anima a hablar con su médico." },
              { texto: "Que mejor no piense en eso ahora, y que hablemos de algo más alegre.", explica: "El capellán escucha lo que el paciente necesita hablar; y si pregunta por su diagnóstico, lo anima a hablar con su médico." },
            ],
            apoyo: "Si el paciente pregunta por su diagnóstico, lo anima a hablar con su médico, y puede acompañarlo en esa conversación si él lo pide",
            explica: "El capellán no da noticias médicas ni opina sobre el tratamiento. Si el paciente pregunta por su diagnóstico, lo anima a hablar con su médico, y puede acompañarlo en esa conversación si él lo pide.",
          },
          {
            caso: "La hija de don Julio te dice en el pasillo: Capellán, ¿usted cree que esa medicina nueva le conviene a mi papá?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que eso lo decide el médico, y que le pregunte a él lo que no entienda.", bien: true, explica: "Los médicos deciden el tratamiento, y el capellán no opina sobre él." },
              { texto: "Que yo no se la daría, porque he visto que a otros pacientes les hizo mal.", explica: "El capellán no da noticias médicas ni opina sobre el tratamiento." },
              { texto: "Que sí le conviene, porque el médico que se la recetó es el mejor del hospital.", explica: "Tampoco se opina a favor: los médicos deciden el tratamiento, y el capellán no opina sobre él." },
              { texto: "Que le pida al médico volver a la medicina que su papá tomaba antes.", explica: "El capellán no opina sobre el tratamiento: eso lo deciden los médicos." },
            ],
            apoyo: "El capellán no da noticias médicas ni opina sobre el tratamiento",
            explica: "Los médicos deciden el tratamiento. El capellán no da noticias médicas ni opina sobre el tratamiento: anima a la familia a hablar con el médico.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "A don Pedro lo internaron anoche por un infarto. Ordena los pasos de tu primera visita, del primero al último.",
            pasos: [
              "Revisar la lista y preguntarle a la enfermera si es un buen momento",
              "Presentarse como capellán y preguntar si lo puede acompañar un momento",
              "Escuchar lo que vivió anoche y cómo se siente ahora",
              "Ofrecerle una oración corta por su salud y por su esposa",
              "Decirle cuándo volverá y contarle a la enfermera lo que le preocupa",
            ],
            apoyo: "Paso 1, revisar la lista y preguntarle a la enfermera si es un buen momento",
            explica: "Primero se revisa la lista y se pregunta a la enfermera si es un buen momento; después el capellán se presenta, escucha lo que vivió el paciente, le ofrece una oración corta y, al final, le dice cuándo volverá y cuenta a la enfermera lo que le preocupa.",
          },
          {
            consigna: "Doña Marta llegó al hospital esta mañana. Ordena tu primera visita como enseña la lección, del primer paso al último.",
            pasos: [
              "Preguntarle a la enfermera si es un buen momento",
              "Presentarse y pedirle permiso para acompañarla",
              "Escuchar lo que vivió y cómo se siente ahora",
              "Ofrecerle una oración corta por su salud",
              "Despedirse y decirle cuándo volverá",
              "Contarle a la enfermera lo que le preocupa a la paciente",
            ],
            apoyo: "Paso 6, decirle cuándo volverá, y contarle a la enfermera lo que le preocupa a don Pedro",
            explica: "La visita se coordina con la enfermera; después el capellán se presenta, escucha, ofrece una oración corta y dice cuándo volverá. Al salir, cuenta a la enfermera lo que le preocupa a la paciente.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Dirigir la primera visita a un paciente recién internado",
            titulo: "La primera visita a don Ramiro",
            relato: [
              "Eres capellán voluntario del hospital. En la lista de hoy está don Ramiro, de setenta años, que llegó anoche después de una caída y espera una operación.",
              "Su única hija vive en otra ciudad. Antes de subir a su piso, repasas cómo dirigir una primera visita.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces antes de entrar al cuarto de don Ramiro?",
                opciones: [
                  { texto: "Reviso la lista y le pregunto a la enfermera si es un buen momento.", bien: true, explica: "Así empieza la visita: revisar la lista y preguntarle a la enfermera si es un buen momento." },
                  { texto: "Entro de una vez, porque el capellán puede pasar a cualquier hora del día.", explica: "La visita del capellán se coordina con el hospital y respeta sus horarios." },
                  { texto: "Espero en el pasillo a que llegue un familiar que me dé permiso de entrar.", explica: "Su hija está lejos: el primer paso es revisar la lista y preguntarle a la enfermera si es un buen momento." },
                ],
                apoyo: "Paso 1, revisar la lista y preguntarle a la enfermera si es un buen momento",
                explica: "La visita del capellán se coordina con el hospital: primero se revisa la lista y se pregunta a la enfermera si es un buen momento.",
              },
              {
                tipo: "situacion",
                pregunta: "Entras, y don Ramiro te mira sin saber quién eres. ¿Cómo empiezas?",
                opciones: [
                  { texto: "Me presento como el capellán y le pregunto si lo puedo acompañar.", bien: true, explica: "Así se presenta el capellán: soy el capellán del hospital; ¿lo puedo acompañar un momento?" },
                  { texto: "Le leo un capítulo largo de la Biblia, para que se tranquilice un poco.", explica: "Primero se presenta y pide permiso; después escucha lo que el paciente necesita hablar." },
                  { texto: "Le cuento la historia de otro paciente que tuvo la misma operación.", explica: "El capellán guarda la confianza: no cuenta a otros lo que vio. Primero se presenta y pide permiso." },
                ],
                apoyo: "Paso 2, presentarse: soy el capellán del hospital; ¿lo puedo acompañar un momento?",
                explica: "El capellán se presenta y pregunta si puede acompañar al paciente; después escucha lo que vivió y cómo se siente.",
              },
              {
                tipo: "situacion",
                pregunta: "Don Ramiro te dice: Mi hija está lejos y todavía no sabe que estoy aquí. ¿Qué haces?",
                opciones: [
                  { texto: "Le pregunto si quiere que alguien le avise algo a su familia.", bien: true, explica: "Es parte de la visita: preguntarle por su familia y si quiere que alguien le avise algo." },
                  { texto: "Le digo que no se preocupe, que su hija ya se enterará más adelante.", explica: "Se le pregunta por su familia y si quiere que alguien le avise algo." },
                  { texto: "Busco el teléfono de su hija en sus papeles y la llamo yo sin preguntarle.", explica: "Se le pregunta a él si quiere que alguien le avise algo: la visita escucha lo que el paciente necesita." },
                ],
                apoyo: "Paso 4, preguntarle por su familia y si quiere que alguien le avise algo",
                explica: "En la primera visita el capellán le pregunta al paciente por su familia y si quiere que alguien le avise algo.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, decirle cuándo volverá, y contarle a la enfermera lo que le preocupa a don Pedro",
                clave: {
                  id: "pr-capellania-2-1-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cómo terminarás tu visita a don Ramiro, y qué harás al salir del cuarto?",
                  ideas: [
                    { id: "orar", peso: 34, texto: "Ofrecerle una oración corta por su salud y por su familia.", formas: ["oracion (corta|breve)", "(ofrec*|hare|hago|haria) una oracion", "or* (por|con) (el|don|su)", "orar", "orare", "oraria", "oraremos"] },
                    { id: "volver", peso: 33, texto: "Decirle cuándo volverás a visitarlo.", formas: ["cuando (volvere|vuelvo|regresare|regreso|volveria|regresaria|vendre|vengo)", "(volver|regresar|venir) a (verlo|visitarlo|verle)", "volvere", "regresare", "otra visita"] },
                    { id: "enfermera", peso: 33, texto: "Contarle a la enfermera lo que le preocupa.", formas: ["enfermer*", "lo que le preocupa", "sus preocupaciones"] },
                  ],
                  modelo: "Le ofreceré una oración corta por su salud y por su hija. Después le diré cuándo volveré a visitarlo, y al salir le contaré a la enfermera lo que le preocupa a don Ramiro.",
                },
              },
            ],
          },
          {
            apoyo: "El capellán trabaja con el equipo del hospital, escucha, acompaña y guarda la confianza, sin dar noticias médicas ni opinar sobre el tratamiento",
            titulo: "Un joven que llegó solo",
            relato: [
              "Eres capellán del hospital. Esta mañana internaron a Andrés, de veinte años, después de un accidente en su trabajo. Nadie de su familia ha venido todavía.",
              "La trabajadora social te pide que pases a verlo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Al llegar al piso, la enfermera te dice que en este momento le están haciendo un estudio a Andrés. ¿Qué haces?",
                opciones: [
                  { texto: "Vuelvo más tarde, cuando la enfermera me diga que es un buen momento.", bien: true, explica: "La visita del capellán se coordina con el hospital y respeta sus horarios." },
                  { texto: "Entro igual, porque la trabajadora social me pidió que lo viera ahora.", explica: "La visita se coordina con el hospital: se pregunta a la enfermera si es un buen momento." },
                  { texto: "Espero junto a su cama mientras le hacen el estudio, para ganar tiempo.", explica: "La visita del capellán respeta los horarios del hospital: espera a que sea un buen momento." },
                ],
                apoyo: "La del capellán: se coordina con el hospital y respeta sus horarios",
                explica: "La visita del capellán se coordina con el hospital y respeta sus horarios: primero se pregunta a la enfermera si es un buen momento.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya con Andrés, él empieza a contarte, nervioso, lo que le pasó. ¿Qué haces?",
                opciones: [
                  { texto: "Lo escucho, y le pregunto cómo se siente ahora.", bien: true, explica: "Es lo que hace la visita: escuchar lo que vivió y cómo se siente ahora." },
                  { texto: "Le cambio el tema, para que no se ponga más nervioso.", explica: "El capellán escucha lo que el paciente necesita hablar." },
                  { texto: "Le explico por qué Dios permitió que le pasara esto.", explica: "El capellán escucha lo que el paciente necesita hablar: lo que vivió y cómo se siente ahora." },
                ],
                apoyo: "Paso 3, escuchar lo que vivió anoche y cómo se siente ahora",
                explica: "La visita del capellán escucha lo que el paciente necesita hablar: lo que vivió y cómo se siente ahora.",
              },
              {
                tipo: "situacion",
                pregunta: "Andrés te pregunta: ¿Usted cree que voy a poder volver a trabajar?",
                opciones: [
                  { texto: "Lo animo a preguntárselo a su médico, y me ofrezco a acompañarlo.", bien: true, explica: "Si el paciente pregunta por su diagnóstico, el capellán lo anima a hablar con su médico, y puede acompañarlo si él lo pide." },
                  { texto: "Le digo que seguro que sí, porque es joven y se va a recuperar pronto.", explica: "El capellán no da noticias médicas: lo anima a hablar con su médico." },
                  { texto: "Le digo que con un accidente así es difícil, por lo que he visto antes.", explica: "El capellán no da noticias médicas ni opina sobre el tratamiento." },
                ],
                apoyo: "Si el paciente pregunta por su diagnóstico, lo anima a hablar con su médico, y puede acompañarlo en esa conversación si él lo pide",
                explica: "El capellán no da noticias médicas: anima al paciente a hablar con su médico, y puede acompañarlo en esa conversación si él lo pide.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, preguntarle por su familia y si quiere que alguien le avise algo",
                clave: {
                  id: "pr-capellania-2-1-a6-2",
                  tipo: "corta",
                  pregunta: "Andrés te dice que nadie de su familia sabe que está aquí. ¿Qué le preguntas, y cómo terminas la visita?",
                  ideas: [
                    { id: "familia", peso: 40, texto: "Preguntarle si quiere que alguien le avise algo a su familia.", formas: ["avis* a su (familia|mama|papa|familiar|esposa|novia|hermano|hermana)", "avis* algo", "avis* a (sus|alguien)", "(llamar|llame|llamo|llamemos|llamaria) a su (familia|mama|papa|familiar)", "quiere que (alguien|yo) (le|les|llame|avise)"] },
                    { id: "orar", peso: 30, texto: "Ofrecerle una oración corta.", formas: ["oracion (corta|breve)", "(ofrec*|hare|hago|haria) una oracion", "or* (por|con) (el|andres|su)", "orar", "orare", "oraria"] },
                    { id: "volver", peso: 30, texto: "Decirle cuándo volverás a verlo.", formas: ["cuando (volvere|vuelvo|regresare|regreso|volveria|regresaria|vendre|vengo)", "(volver|regresar|venir) a (verlo|visitarlo|verle)", "volvere", "regresare", "otra visita"] },
                  ],
                  modelo: "Le pregunto si quiere que alguien le avise algo a su familia. Antes de irme le ofrezco una oración corta por su salud, y le digo cuándo volveré a visitarlo.",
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
            apoyo: "Entrar al hospital cambia la vida de golpe",
            clave: {
              id: "pr-capellania-2-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué vive una persona cuando la internan en el hospital, y qué le recuerda el capellán?",
              ideas: [
                { id: "pierde", peso: 35, texto: "Pierde su ropa, su horario, su intimidad y muchas veces el control de su cuerpo.", formas: ["pierd* su (ropa|horario|intimidad|control)", "pierd* el control", "perdida del control", "control de su cuerpo", "su intimidad", "otros deciden", "su horario"] },
                { id: "vive", peso: 30, texto: "Vive miedo, soledad, vergüenza y preguntas sobre Dios.", formas: ["miedo*", "soledad", "verguenza", "preguntas sobre dios", "por que a mi", "donde esta dios", "asustad*", "temor*"] },
                { id: "recuerda", peso: 35, texto: "El capellán le recuerda que no está solo y que vale más que su enfermedad.", formas: ["no esta solo", "no esta sola", "no estas solo", "vale mas que su enfermedad", "vale mas", "su valor"] },
              ],
              modelo: "Al internarse pierde su ropa, su horario, su intimidad y muchas veces el control de su cuerpo. Vive miedo, soledad y preguntas sobre Dios. El capellán le recuerda que no está solo y que vale más que su enfermedad.",
            },
          },
          {
            apoyo: "El enfermo necesita compasión y cercanía, no solo un diagnóstico",
            ref: "Marcos 1:40-41",
            clave: {
              id: "pr-capellania-2-1-a7-2",
              tipo: "corta",
              pregunta: "Un voluntario nuevo te pregunta qué aprende el capellán de Jesús y el leproso para visitar a los enfermos. ¿Qué le respondes?",
              ideas: [
                { id: "jesus", peso: 50, texto: "Jesús tuvo misericordia del leproso que todos evitaban: extendió la mano y lo tocó.", formas: ["misericordi*", "extendi* la mano", "(lo|le) toco", "toc* al leproso", "lo evitaban", "se acerco a el"] },
                { id: "necesita", peso: 50, texto: "El enfermo necesita compasión y cercanía, no solo un diagnóstico.", formas: ["compasion", "cercania", "cercano", "no solo un diagnostico", "mas que un diagnostico"] },
              ],
              modelo: "Que Jesús tuvo misericordia del leproso que todos evitaban: extendió la mano y lo tocó. Así el capellán aprende que el enfermo necesita compasión y cercanía, no solo un diagnóstico.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Orar por los enfermos
    "capellania-2-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Santiago 5, ¿a quiénes debe llamar el enfermo?", reverso: "A los ancianos de la iglesia, para que oren por él.", apoyo: "Santiago enseña: «Llame a los ancianos de la iglesia, y oren por él, ungiéndole con aceite en el nombre del Señor. Y la oración de fe salvará al enfermo, y el Señor lo levantará»" },
              { frente: "Según la declaración de fe, ¿en respuesta a qué sana Dios hoy?", reverso: "A la oración de fe.", apoyo: "La declaración de fe del ministerio enseña que Dios sana hoy en respuesta a la oración de fe" },
              { frente: "¿Se opone buscar la sanidad de Dios a recibir atención médica?", reverso: "No, no se opone: así lo enseña la declaración de fe.", apoyo: "buscar su sanidad no se opone a recibir atención médica" },
              { frente: "¿Qué le respondió Dios al rey Ezequías cuando estaba enfermo?", reverso: "Que había oído su oración y visto sus lágrimas, y que lo sanaba.", apoyo: "Cuando el rey Ezequías estaba enfermo, Dios le respondió" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuántas veces rogó Pablo que Dios le quitara su aguijón?", reverso: "Tres veces.", apoyo: "Pablo rogó tres veces que Dios le quitara su aguijón" },
              { frente: "¿Qué le respondió Dios a Pablo sobre su aguijón?", reverso: "«Bástate mi gracia; porque mi poder se perfecciona en la debilidad».", apoyo: "Pablo rogó tres veces que Dios le quitara su aguijón, y Dios le respondió" },
              { frente: "¿Qué le aconsejó Pablo a Timoteo por sus frecuentes enfermedades?", reverso: "Un remedio, por causa de su estómago.", apoyo: "Y Pablo le aconsejó a Timoteo un remedio" },
              { frente: "¿Por qué el capellán ora con humildad?", reverso: "Porque no sabe cómo responderá Dios.", apoyo: "con humildad, porque no sabe cómo responderá Dios" },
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
            consigna: "Completa lo que enseña la declaración de fe del ministerio sobre la sanidad divina.",
            texto: "La declaración de fe del ministerio enseña que Dios [[sana]] hoy en respuesta a la [[oración]] de fe, como enseña Santiago al pedir que los [[ancianos]] oren por el enfermo.",
            distractores: ["castiga", "ofrenda", "médicos"],
            errores: {
              castiga: "La declaración de fe enseña que Dios sana hoy en respuesta a la oración de fe.",
              ofrenda: "Dios sana hoy en respuesta a la oración de fe.",
              "médicos": "Santiago pide llamar a los ancianos de la iglesia para que oren por el enfermo.",
            },
            apoyo: "La declaración de fe del ministerio enseña que Dios sana hoy en respuesta a la oración de fe",
            ref: "Santiago 5:14-15",
            explica: "Santiago enseña: «Llame a los ancianos de la iglesia, y oren por él». La declaración de fe del ministerio enseña que Dios sana hoy en respuesta a la oración de fe, y que buscar su sanidad no se opone a recibir atención médica (artículo 11).",
          },
          {
            consigna: "Completa lo que muestran Ezequías y Pablo sobre la manera de responder de Dios.",
            texto: "A veces Dios [[sana]], y a veces da su [[gracia]] para sostenernos en la [[debilidad]].",
            distractores: ["olvida", "castigo", "comodidad"],
            errores: {
              olvida: "A veces Dios sana, como sanó a Ezequías.",
              castigo: "A Pablo, Dios le dio su gracia: «Bástate mi gracia».",
              comodidad: "El poder de Dios se perfecciona en la debilidad.",
            },
            apoyo: "A veces Dios sana, y a veces da su gracia para sostenernos en la debilidad",
            ref: "2 Corintios 12:8-9",
            explica: "Dios sanó a Ezequías, y a Pablo le dio su gracia en la debilidad: «Bástate mi gracia; porque mi poder se perfecciona en la debilidad».",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la sanidad, la fe y la medicina: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La declaración de fe enseña que buscar la sanidad de Dios no se opone a recibir atención médica.", verdad: true, explica: "Así lo enseña la declaración de fe del ministerio (artículo 11).", apoyo: "buscar su sanidad no se opone a recibir atención médica (artículo 11)", ref: "Santiago 5:14-15" },
              { texto: "Quien ora con fe por su sanidad ya no debería tomar remedios.", verdad: false, explica: "Pablo le aconsejó a Timoteo un remedio por sus frecuentes enfermedades: la fe y la medicina no se oponen.", apoyo: "La fe y la medicina no se oponen", ref: "1 Timoteo 5:23" },
              { texto: "Pablo le aconsejó a Timoteo un remedio por causa de su estómago.", verdad: true, explica: "Le aconsejó un remedio «por causa de tu estómago y de tus frecuentes enfermedades».", apoyo: "Y Pablo le aconsejó a Timoteo un remedio «por causa de tu estómago y de tus frecuentes enfermedades»", ref: "1 Timoteo 5:23" },
            ],
          },
          {
            consigna: "Sobre lo que Dios hizo con Ezequías y con Pablo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Dios le dijo a Ezequías que había oído su oración y visto sus lágrimas.", verdad: true, explica: "Dios le respondió: «Yo he oído tu oración, y he visto tus lágrimas; he aquí que yo te sano».", apoyo: "Cuando el rey Ezequías estaba enfermo, Dios le respondió", ref: "2 Reyes 20:5" },
              { texto: "Pablo pidió una sola vez que Dios le quitara su aguijón.", verdad: false, explica: "Pablo rogó tres veces que Dios le quitara su aguijón.", apoyo: "Pablo rogó tres veces que Dios le quitara su aguijón", ref: "2 Corintios 12:8-9" },
              { texto: "Dios siempre responde a la oración de la misma manera: sanando al enfermo.", verdad: false, explica: "A veces Dios sana, y a veces da su gracia para sostenernos en la debilidad, como a Pablo.", apoyo: "A veces Dios sana, y a veces da su gracia para sostenernos en la debilidad", ref: "2 Corintios 12:8-9" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una oración que sostiene al enfermo o una que lo hiere? Lleva cada frase a su grupo.",
            grupos: ["La oración que sostiene", "La oración que hiere"],
            frases: [
              { texto: "Pide la sanidad con fe y pone al enfermo en las manos de Dios", grupo: 0 },
              { texto: "Usa palabras sencillas y breves", grupo: 0 },
              { texto: "Pide permiso y respeta la fe del paciente", grupo: 0 },
              { texto: "Deja que Dios responda", grupo: 0 },
              { texto: "Promete que la persona se va a sanar", grupo: 1 },
              { texto: "Es tan larga que cansa al enfermo", grupo: 1 },
              { texto: "Se dice en voz alta sin preguntar", grupo: 1 },
              { texto: "Dice que el enfermo no sanó porque le faltó fe", grupo: 1 },
            ],
            apoyo: "Sostiene: pide la sanidad con fe y pone al enfermo en las manos de Dios",
            explica: "La oración que sostiene pide la sanidad con fe, es sencilla y breve, pide permiso y deja que Dios responda; la que hiere promete la sanidad, cansa al enfermo, ora sin preguntar o lo culpa por su fe.",
          },
          {
            consigna: "¿Esa manera de orar junto a la cama sostiene al paciente o lo hiere? Lleva cada frase a su grupo.",
            grupos: ["Lo sostiene", "Lo hiere"],
            frases: [
              { texto: "Preguntarle antes si quiere que oren juntos", grupo: 0 },
              { texto: "Orar unos minutos, con palabras sencillas", grupo: 0 },
              { texto: "Pedir su sanidad y dejarlo en las manos de Dios", grupo: 0 },
              { texto: "Asegurarle que mañana ya estará sano", grupo: 1 },
              { texto: "Seguir orando media hora aunque se esté durmiendo", grupo: 1 },
              { texto: "Decirle que sigue enfermo porque no tiene fe", grupo: 1 },
              { texto: "Orar en voz alta sin preguntarle si lo desea", grupo: 1 },
            ],
            apoyo: "Sostiene: ora con palabras sencillas y breves",
            explica: "Sostiene pedir permiso, orar con palabras sencillas y breves y pedir su sanidad dejándolo en las manos de Dios; hiere prometer la sanidad, cansar al enfermo, culparlo por su fe u orar sin preguntar.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Don Arturo, muy grave en su cama, te dice: Capellán, ore por mí y prométame que con su oración me voy a sanar.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Oro con fe por su sanidad y lo pongo en las manos de Dios, sin prometérsela.", bien: true, explica: "Así ora el capellán: pide la sanidad con fe y pone al enfermo en las manos de Dios, sin prometer lo que solo Dios decide." },
              { texto: "Le prometo que se va a sanar, porque si dudo delante de él, mi oración no va a servir.", explica: "La oración que hiere promete que la persona se va a sanar." },
              { texto: "Le digo que no pediré por su sanidad, para no darle falsas esperanzas.", explica: "El capellán ora con fe por la sanidad, porque Dios sana." },
              { texto: "Le digo que sanará solo si confiesa primero el pecado que lo enfermó.", explica: "El capellán nunca usa la oración para culpar al enfermo." },
            ],
            apoyo: "no prometer lo que solo Dios decide",
            explica: "El capellán ora con fe, porque Dios sana, y con humildad, porque no sabe cómo responderá Dios: pide la sanidad y pone al enfermo en las manos de Dios, sin prometer lo que solo Dios decide.",
          },
          {
            caso: "Una enfermera te dice: La señora del cuarto 312 pidió oración, pero está muy cansada y casi no puede hablar.",
            pregunta: "¿Cómo oras con ella?",
            opciones: [
              { texto: "Le pido permiso y oro con palabras sencillas y breves.", bien: true, explica: "La oración que sostiene pide permiso y usa palabras sencillas y breves." },
              { texto: "Le hago una oración larga, porque cuanto más ore, más fuerza tendrá ella.", explica: "La oración que hiere es larga y cansa al enfermo." },
              { texto: "Oro en voz alta desde la puerta, sin preguntarle nada, para no molestarla.", explica: "La oración que sostiene pide permiso y respeta la fe del paciente." },
              { texto: "Le prometo que mañana ya va a estar bien, para que descanse tranquila.", explica: "No se promete lo que solo Dios decide." },
            ],
            apoyo: "Sostiene: pide permiso y respeta la fe del paciente",
            explica: "La oración que sostiene pide permiso, respeta la fe del paciente y usa palabras sencillas y breves; una oración larga cansa al enfermo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Acompañar a una familia que pide un milagro",
            ref: "Santiago 5:14-15",
            situacion: "Eres capellán de turno. La familia de don Gilberto, que está muy grave, te pide que vayas a la sala de espera.",
            escenas: [
              {
                id: "e1",
                narra: "Su hija mayor llora y te dice: Capellán, ore por un milagro, y díganos que mi papá se va a sanar.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Escuchas su amor y su miedo, sin corregirla.", valor: 2, explica: "Así se empieza: escuchar su amor y su miedo, sin corregirlos.", siguiente: "e2" },
                  { texto: "Le explicas que tiene que aceptar que su papá se va a morir.", valor: 0, explica: "Primero se escucha su amor y su miedo, sin corregirlos; y el capellán no da noticias médicas.", siguiente: "e1b" },
                  { texto: "Empiezas a orar enseguida, sin dejar que te cuente más.", valor: 1, explica: "Orar con ellos está bien, pero primero se escucha su amor y su miedo.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La hija se molesta y te dice: ¡Usted no tiene fe!",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pides perdón, la escuchas y te ofreces a orar con ellos.", valor: 2, explica: "Se escucha su amor y su miedo, sin corregirlos, y se ora con ellos con fe.", siguiente: "e2" },
                  { texto: "Le repites que ya no hay nada que hacer, y te vas a visitar otro piso.", valor: 0, explica: "El capellán no da noticias médicas, y acompaña a la familia pase lo que pase.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "La familia se toma de las manos y te pide que ores.",
                pregunta: "¿Cómo oras?",
                opciones: [
                  { texto: "Pides con fe su sanidad y lo pones en las manos de Dios.", valor: 2, explica: "Se ora con fe, pidiendo la sanidad, y se pone al enfermo en las manos de Dios: que se haga su voluntad y que les dé su paz." },
                  { texto: "Declaras que don Gilberto se va a levantar mañana mismo, sin falta.", valor: 0, explica: "La oración que hiere promete que la persona se va a sanar." },
                  { texto: "Oras solo por la paz de la familia, sin pedir por su sanidad.", valor: 1, explica: "Pedir su paz está bien, pero el capellán también ora con fe por la sanidad." },
                ],
              },
              {
                id: "e3",
                narra: "Al terminar, el hijo menor te pregunta: Entonces, ¿mi papá se va a sanar?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que no prometes lo que solo Dios decide, pero que Dios está con ellos.", valor: 2, explica: "No se promete lo que solo Dios decide, pero se les recuerda que Dios está con ellos." },
                  { texto: "Que sí se va a sanar, porque todos ustedes oraron con mucha fe esta noche.", valor: 0, explica: "No se promete lo que solo Dios decide." },
                  { texto: "Que si no se sana, será porque a alguno de ustedes le faltó la fe suficiente.", valor: 0, explica: "El capellán nunca usa la oración para culpar a nadie: deja que Dios responda." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 5, animarlos a hablar con el médico de lo que está pasando, y ofrecerse a acompañarlos",
            ref: "2 Corintios 12:8-9",
            situacion: "Eres capellán del hospital. Doña Josefina, de setenta años, está muy grave. Su esposo y su nieta te piden que ores por un milagro.",
            escenas: [
              {
                id: "e1",
                narra: "El esposo te dice: Usted ore con fuerza, que Dios me la tiene que devolver sana.",
                pregunta: "¿Cómo oras con ellos?",
                opciones: [
                  { texto: "Con fe por su sanidad, y pidiendo que se haga la voluntad de Dios.", valor: 2, explica: "Se ora con fe, pidiendo la sanidad, y se pone a la enferma en las manos de Dios: que se haga su voluntad y que les dé su paz.", siguiente: "e2" },
                  { texto: "Con una oración larga y fuerte, prometiendo que ella saldrá caminando.", valor: 0, explica: "La oración que hiere promete que la persona se va a sanar, y una oración larga cansa.", siguiente: "e1b" },
                  { texto: "Con una oración breve, pero solo por la paz del esposo y de la nieta.", valor: 1, explica: "Está bien orar por su paz, pero el capellán también pide con fe la sanidad.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al día siguiente, doña Josefina sigue igual, y la nieta te dice: Usted nos prometió que se iba a sanar.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pides perdón por prometer lo que solo Dios decide, y oras con ellos.", valor: 2, explica: "No se promete lo que solo Dios decide; se ora con fe y se pone a la enferma en las manos de Dios.", siguiente: "e2" },
                  { texto: "Le dices que su abuela no se sanó porque a ustedes les faltó fe al orar ayer.", valor: 0, explica: "La oración que hiere dice que el enfermo no sanó porque le faltó fe.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El esposo te confiesa que no entendió bien lo que les dijo el médico esta mañana.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Que hablen con el médico de lo que pasa, y te ofreces a acompañarlos.", valor: 2, explica: "Se anima a la familia a hablar con el médico de lo que está pasando, y el capellán se ofrece a acompañarlos." },
                  { texto: "Que no le pregunten nada al médico, para que no les quite la fe.", valor: 0, explica: "La fe y la medicina no se oponen: se anima a la familia a hablar con el médico." },
                  { texto: "Que tú mismo le vas a explicar con tus palabras lo que quiso decir el médico.", valor: 0, explica: "El capellán no da noticias médicas: anima a la familia a hablar con el médico." },
                ],
              },
              {
                id: "e3",
                narra: "Te despides de la familia. No sabes cómo terminará la enfermedad de doña Josefina.",
                pregunta: "¿Qué harás en los próximos días?",
                opciones: [
                  { texto: "Volver a visitarlos, pase lo que pase.", valor: 2, explica: "El acompañamiento sigue: volver a visitarlos, pase lo que pase." },
                  { texto: "Volver solo si ella se sana, para celebrar con ellos el milagro.", valor: 0, explica: "El capellán vuelve a visitarlos, pase lo que pase." },
                  { texto: "Dejarlos tranquilos: ya oraste una vez, y con eso es suficiente.", valor: 0, explica: "El acompañamiento no termina con una oración: se vuelve a visitarlos, pase lo que pase." },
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
            apoyo: "El capellán ora con fe, porque Dios sana, y con humildad, porque no sabe cómo responderá Dios",
            ref: "2 Corintios 12:8-9",
            clave: {
              id: "pr-capellania-2-2-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el capellán ora por un enfermo con fe y también con humildad, y qué nunca hace con su oración?",
              ideas: [
                { id: "fe", peso: 35, texto: "Ora con fe, porque Dios sana.", formas: ["con fe", "dios sana", "dios (puede|si) sana*", "(pide|pedir|pido) (la|su) sanidad"] },
                { id: "humildad", peso: 35, texto: "Ora con humildad, porque no sabe cómo responderá Dios.", formas: ["humild*", "no sabe como", "no sabemos como", "no se sabe como", "como respondera dios", "manos de dios", "su voluntad"] },
                { id: "culpar", peso: 30, negativa: true, texto: "Nunca usa la oración para culpar al enfermo.", formas: ["nunca usa", "nunca la usa", "nunca culp*", "no culp*", "sin culpar", "no (lo|le|los|la) culp*", "nunca (lo|le|los|la) culp*"] },
              ],
              modelo: "Ora con fe, porque Dios sana, y con humildad, porque no sabe cómo responderá Dios. Por eso pide la sanidad y deja al enfermo en las manos de Dios, y nunca usa la oración para culpar al enfermo.",
            },
          },
          {
            apoyo: "Hiere: dice que el enfermo no sanó porque le faltó fe",
            clave: {
              id: "pr-capellania-2-2-a7-2",
              tipo: "corta",
              pregunta: "Un compañero le dijo a una paciente que seguía enferma porque le faltaba fe. ¿Qué error cometió, y cómo debe orar el capellán?",
              ideas: [
                { id: "error", peso: 50, negativa: true, texto: "Culpó a la paciente: eso hiere, y la oración nunca se usa para culpar al enfermo.", formas: ["la culp*", "culpo a", "culparla", "no culp*", "nunca culp*", "sin culpar", "culpar al enfermo", "culpar a la", "hiere", "herir", "la hirio", "lastim*"] },
                { id: "orar", peso: 50, texto: "El capellán ora con fe, pone a la enferma en las manos de Dios y deja que Dios responda.", formas: ["deja* que dios responda", "dios responda", "manos de dios", "con fe", "con humildad", "su voluntad", "(pide|pedir|pido) (la|su) sanidad"] },
              ],
              modelo: "Su error fue culpar a la paciente: la oración nunca se usa para culpar al enfermo, y eso hiere. El capellán ora con fe, pide su sanidad, la pone en las manos de Dios y deja que Dios responda.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Las normas del hospital
    "capellania-2-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué ley protege en los Estados Unidos la información de los pacientes?", reverso: "La ley de privacidad de la salud, llamada HIPAA.", apoyo: "En los Estados Unidos, la ley de privacidad de la salud (HIPAA) protege la información de los pacientes" },
              { frente: "¿Qué datos del paciente puede darle el hospital al clero?", reverso: "Su nombre, el lugar donde está, su estado general y su afiliación religiosa.", apoyo: "el hospital puede darle al clero el nombre del paciente, el lugar donde está, su estado general y su afiliación religiosa" },
              { frente: "¿Con qué condición puede el hospital darle esos datos al clero?", reverso: "Que el paciente haya sido informado y no se haya opuesto.", apoyo: "siempre que el paciente haya sido informado y no se haya opuesto" },
              { frente: "¿Qué hace el capellán con lo que ve y oye en el hospital?", reverso: "No lo cuenta: el de espíritu fiel lo guarda todo.", apoyo: "Lo que el capellán ve y oye en el hospital no se cuenta" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuánta información busca el capellán sobre un paciente?", reverso: "Solo la que necesita, y no la comparte.", apoyo: "El capellán no busca más información de la que necesita, y no la comparte" },
              { frente: "¿Puede el capellán publicar en las redes una foto del hospital para pedir oración?", reverso: "No: eso viola la privacidad del paciente.", apoyo: "Nunca publiques en las redes una foto, un nombre o una historia del hospital, aunque sea para pedir oración" },
              { frente: "¿Qué pidió Pablo para la iglesia, que vale también para el hospital?", reverso: "Que todo se haga decentemente y con orden.", apoyo: "Pablo lo pidió para la iglesia, y vale también para el hospital" },
              { frente: "¿En el bien de quién piensa primero el capellán?", reverso: "En el bien del paciente.", apoyo: "Y piensa primero en el bien del paciente" },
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
            consigna: "Completa lo que permite la ley de privacidad de la salud (HIPAA).",
            texto: "La ley de privacidad permite darle al clero el [[nombre]], el lugar, el [[estado]] general y la afiliación [[religiosa]] del paciente, si este no se opuso.",
            distractores: ["teléfono", "historial", "política"],
            errores: {
              "teléfono": "La ley permite darle al clero el nombre del paciente, no su teléfono.",
              historial: "Solo su estado general: el capellán no busca más información de la que necesita.",
              "política": "Lo que se le puede dar al clero es su afiliación religiosa.",
            },
            apoyo: "la ley de privacidad de la salud (HIPAA) permite darle al clero el nombre, el lugar, el estado general y la afiliación religiosa del paciente si este no se opuso",
            explica: "Según el Departamento de Salud y Servicios Humanos, el hospital puede darle al clero el nombre del paciente, el lugar donde está, su estado general y su afiliación religiosa, siempre que el paciente haya sido informado y no se haya opuesto.",
          },
          {
            consigna: "Completa cómo cuida el capellán la información de los pacientes.",
            texto: "El capellán busca solo la información que [[necesita]], y lo que ve y oye en el hospital lo [[guarda]] como el de espíritu [[fiel]].",
            distractores: ["quiere", "publica", "curioso"],
            errores: {
              quiere: "El capellán no busca más información de la que necesita.",
              publica: "Lo que el capellán ve y oye en el hospital no se cuenta.",
              curioso: "El de espíritu fiel lo guarda todo.",
            },
            apoyo: "El capellán no busca más información de la que necesita, y no la comparte",
            ref: "Proverbios 11:13",
            explica: "El capellán no busca más información de la que necesita, y no la comparte: lo que ve y oye en el hospital no se cuenta, porque «el de espíritu fiel lo guarda todo».",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Lo hace el capellán en sus visitas o no lo hace? Lleva cada frase a su grupo.",
            grupos: ["Lo hace el capellán", "No lo hace el capellán"],
            frases: [
              { texto: "Lavarse las manos o usar el gel antes y después", grupo: 0 },
              { texto: "Ponerse bata, guantes o mascarilla cuando se piden", grupo: 0 },
              { texto: "Preguntar al personal antes de darle comida al paciente", grupo: 0 },
              { texto: "Visitar con fiebre para no faltar a su turno", grupo: 1, explica: "No se visita cuando uno está enfermo o con fiebre, para no contagiar a nadie." },
              { texto: "Mover al paciente para acomodarlo mejor", grupo: 1, explica: "No se tocan los equipos médicos ni se mueve al paciente." },
              { texto: "Apagar un aparato que no deja de sonar", grupo: 1, explica: "No se tocan los equipos médicos." },
              { texto: "Sacarse una foto con el paciente para la iglesia", grupo: 1, explica: "No se sacan fotos ni se publica nada del hospital en las redes." },
            ],
            apoyo: "Lavarse las manos o usar el gel antes y después de cada visita",
            explica: "En cada visita el capellán se lava las manos o usa el gel, sigue las indicaciones de aislamiento y pregunta antes de dar comida; no visita enfermo, no toca los equipos ni mueve al paciente, y no saca fotos.",
          },
          {
            consigna: "¿Protege al paciente o lo pone en riesgo? Lleva cada frase a su grupo.",
            grupos: ["Protege al paciente", "Lo pone en riesgo"],
            frases: [
              { texto: "Usar el gel al entrar y al salir del cuarto", grupo: 0 },
              { texto: "Seguir el aviso de aislamiento de la puerta", grupo: 0 },
              { texto: "Quedarse en casa el día que amaneció con fiebre", grupo: 0 },
              { texto: "Llevarle un jugo al paciente sin preguntar a nadie", grupo: 1, explica: "No se da comida ni bebida sin preguntar al personal." },
              { texto: "Cambiar de posición al paciente sin llamar a nadie", grupo: 1, explica: "No se tocan los equipos médicos ni se mueve al paciente." },
              { texto: "Ajustar un aparato del paciente para ayudar a la enfermera", grupo: 1, explica: "No se tocan los equipos médicos." },
            ],
            apoyo: "Seguir las indicaciones de aislamiento: bata, guantes o mascarilla cuando se piden",
            explica: "Protege lavarse las manos o usar el gel, seguir las indicaciones de aislamiento y no visitar con fiebre; pone en riesgo dar comida sin preguntar al personal, mover al paciente o tocar los equipos médicos.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana de tu iglesia te escribe: Supe que eres capellán en el hospital. ¿Me dices qué tiene la vecina que internaron ayer?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que lo que veo en el hospital no lo comparto, y que puede orar por su vecina.", bien: true, explica: "Lo que el capellán ve y oye en el hospital no se cuenta: no comparte la información de los pacientes." },
              { texto: "Solo lo general de su estado, porque es su vecina y lo quiere saber para orar.", explica: "El hospital puede darle al clero el estado general del paciente, pero el capellán no comparte esa información." },
              { texto: "Lo que sé, pero le pido que no se lo cuente a nadie más del barrio.", explica: "El capellán no comparte la información de los pacientes, ni pidiendo secreto." },
              { texto: "Le mando una foto de la lista de pacientes para que vea su cuarto.", explica: "Nunca se publica ni se envía una foto, un nombre o una historia del hospital: eso viola la privacidad del paciente." },
            ],
            apoyo: "El capellán no busca más información de la que necesita, y no la comparte",
            ref: "Proverbios 11:13",
            explica: "Lo que el capellán ve y oye en el hospital no se cuenta: no busca más información de la que necesita, y no la comparte.",
          },
          {
            caso: "Un enfermero te dice: Capellán, si quiere le enseño el expediente completo del señor del 410, para que sepa todo lo que tiene.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que gracias, pero no busco más información de la que necesito.", bien: true, explica: "El capellán no busca más información de la que necesita." },
              { texto: "Que sí, porque así sabré mejor qué decirle al paciente en la visita.", explica: "El capellán no busca más información de la que necesita, y no la comparte." },
              { texto: "Que me lo mande por teléfono, para leerlo con calma en mi casa.", explica: "El capellán no busca más información de la que necesita, y no la lleva fuera del hospital." },
              { texto: "Que mejor me cuente él lo más importante, sin enseñarme los papeles.", explica: "Contado o escrito, el capellán no busca más información de la que necesita." },
            ],
            apoyo: "El capellán no busca más información de la que necesita",
            explica: "El hospital puede darle al clero el nombre, el lugar, el estado general y la afiliación religiosa del paciente; el capellán no busca más información de la que necesita, y no la comparte.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "en cuidados intensivos, coordina con la enfermera y visita poco tiempo",
            ref: "1 Corintios 14:40",
            titulo: "Doña Amalia, en cuidados intensivos",
            relato: [
              "Eres capellán del hospital. Doña Amalia, de sesenta años, está en cuidados intensivos, conectada a un respirador.",
              "Su esposo, don Simón, te pide que ores por ella.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces antes de entrar a la unidad?",
                opciones: [
                  { texto: "Hablo con la enfermera para saber si es buen momento y qué cuidados pide.", bien: true, explica: "Así empieza la visita en cuidados intensivos: hablar con la enfermera para saber si es un buen momento y qué cuidados pide." },
                  { texto: "Entro de prisa, porque en cuidados intensivos cada minuto cuenta para orar por ella.", explica: "En cuidados intensivos la visita se coordina con la enfermera." },
                  { texto: "Le pido a don Simón que me haga pasar él, para no molestar a la enfermera.", explica: "En cuidados intensivos la visita es corta y se coordina con la enfermera." },
                ],
                apoyo: "Paso 1, hablar con la enfermera para saber si es un buen momento y qué cuidados pide",
                explica: "En cuidados intensivos la visita es corta y se coordina con la enfermera.",
              },
              {
                tipo: "situacion",
                pregunta: "La enfermera te dice que doña Amalia está en aislamiento. ¿Qué haces?",
                opciones: [
                  { texto: "Me lavo las manos y me pongo lo que pide el aislamiento.", bien: true, explica: "Se siguen las indicaciones de aislamiento: bata, guantes o mascarilla cuando se piden." },
                  { texto: "Me pongo solo los guantes, porque la mascarilla me incomoda.", explica: "Se sigue todo lo que pide el aislamiento: bata, guantes o mascarilla cuando se piden." },
                  { texto: "Entro sin bata, porque solo voy a orar y no la voy a tocar.", explica: "Las indicaciones de aislamiento se siguen siempre que se piden." },
                ],
                apoyo: "Paso 2, lavarse las manos y ponerse lo que pide el aislamiento",
                explica: "Antes de acercarse, el capellán se lava las manos y se pone lo que pide el aislamiento.",
              },
              {
                tipo: "situacion",
                pregunta: "Junto a la cama, doña Amalia no puede responderte. ¿Qué haces?",
                opciones: [
                  { texto: "Le hablo con calma y le leo un salmo corto, sin tocar los equipos.", bien: true, explica: "Aunque no pueda responder, puede oír: el capellán le habla con calma y lee un salmo corto, sin tocar los equipos." },
                  { texto: "No le digo nada, porque si no puede responder tampoco me puede oír.", explica: "En cuidados intensivos muchas veces el paciente no puede hablar, pero puede oír." },
                  { texto: "Le acomodo los tubos para que esté más cómoda mientras oro por ella.", explica: "No se tocan los equipos médicos ni se mueve al paciente." },
                ],
                apoyo: "Paso 4, hablarle con calma, aunque no pueda responder, y leer un salmo corto",
                explica: "En cuidados intensivos muchas veces el paciente no puede hablar, pero puede oír, y el capellán le habla con calma.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, salir, lavarse las manos y acompañar un momento a la familia en la sala de espera",
                clave: {
                  id: "pr-capellania-2-3-a5-1",
                  tipo: "corta",
                  pregunta: "¿Cómo terminas tu visita en cuidados intensivos?",
                  ideas: [
                    { id: "orar", peso: 30, texto: "Orar con la familia, de manera breve.", formas: ["or* con (la|el|don|ellos|su)", "(oracion|orar|oro|orare|oramos) (breve|corta|corto)", "breve*", "brevemente"] },
                    { id: "manos", peso: 35, texto: "Salir y lavarse las manos.", formas: ["lav* las manos", "lav* (mis|sus) manos", "me lavo", "lavarme", "gel"] },
                    { id: "espera", peso: 35, texto: "Acompañar un momento a la familia en la sala de espera.", formas: ["sala de espera", "acompan* (familia|esposo|simon|momento|rato)", "(quedo|quedarme|quedare) con (el|familia|simon|esposo)"] },
                  ],
                  modelo: "Oro con don Simón de manera breve. Después salgo de la unidad, me lavo las manos y lo acompaño un momento en la sala de espera.",
                },
              },
            ],
          },
          {
            apoyo: "En cuidados intensivos: la visita es corta y se coordina con la enfermera",
            ref: "Filipenses 2:4",
            titulo: "Esteban, después de la operación",
            relato: [
              "Eres capellán del hospital. Esteban, de diecinueve años, está en cuidados intensivos después de una operación difícil.",
              "Sus padres esperan afuera y te piden que ores por él.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Al llegar a la unidad, ¿con quién hablas primero?",
                opciones: [
                  { texto: "Con la enfermera, para saber si es buen momento y qué cuidados pide.", bien: true, explica: "En cuidados intensivos la visita se coordina con la enfermera." },
                  { texto: "Con los padres, que me pueden hacer pasar sin avisarle a nadie del equipo.", explica: "En cuidados intensivos la visita es corta y se coordina con la enfermera." },
                  { texto: "Con nadie: entro directo, porque el capellán tiene permiso en todo el hospital.", explica: "El capellán respeta el orden del hospital: en cuidados intensivos se coordina con la enfermera." },
                ],
                apoyo: "Paso 1, hablar con la enfermera para saber si es un buen momento y qué cuidados pide",
                explica: "En cuidados intensivos la visita se coordina con la enfermera: ella dice si es un buen momento y qué cuidados pide.",
              },
              {
                tipo: "situacion",
                pregunta: "La enfermera te da permiso. ¿Cuánto tiempo te quedas junto a Esteban?",
                opciones: [
                  { texto: "Poco tiempo: en cuidados intensivos la visita es corta.", bien: true, explica: "En cuidados intensivos la visita es corta y se coordina con la enfermera." },
                  { texto: "Una hora por lo menos, para que sienta que no está solo.", explica: "En la sala común la visita puede ser más larga; en cuidados intensivos es corta." },
                  { texto: "Todo lo que quieran sus padres, sin avisarle a la enfermera.", explica: "En cuidados intensivos la visita es corta y se coordina con la enfermera." },
                ],
                apoyo: "En la sala común: la visita puede ser más larga. En cuidados intensivos: la visita es corta y se coordina con la enfermera",
                explica: "En la sala común la visita puede ser más larga; en cuidados intensivos es corta y se coordina con la enfermera.",
              },
              {
                tipo: "situacion",
                pregunta: "Esteban tiene los ojos cerrados y no responde. ¿Le hablas?",
                opciones: [
                  { texto: "Sí, con calma: aunque no pueda responder, puede oír.", bien: true, explica: "En cuidados intensivos muchas veces no puede hablar, pero puede oír, y el capellán le habla con calma." },
                  { texto: "No, porque si tiene los ojos cerrados no se entera de nada.", explica: "Aunque no pueda responder, puede oír: el capellán le habla con calma." },
                  { texto: "Sí, pero en voz muy alta, para que se despierte y te responda.", explica: "El capellán le habla con calma, aunque no pueda responder." },
                ],
                apoyo: "En cuidados intensivos: muchas veces no puede, pero puede oír, y el capellán le habla con calma",
                explica: "En cuidados intensivos el paciente muchas veces no puede hablar, pero puede oír, y el capellán le habla con calma.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, salir, lavarse las manos y acompañar un momento a la familia en la sala de espera",
                clave: {
                  id: "pr-capellania-2-3-a5-2",
                  tipo: "corta",
                  pregunta: "Al salir de la unidad, ¿qué harás, y cómo acompañarás a los padres de Esteban?",
                  ideas: [
                    { id: "manos", peso: 35, texto: "Lavarse las manos al salir.", formas: ["lav* las manos", "lav* (mis|sus) manos", "me lavo", "lavarme", "gel"] },
                    { id: "espera", peso: 35, texto: "Acompañar un momento a los padres en la sala de espera.", formas: ["sala de espera", "acompan* (padres|momento|rato)", "(quedo|quedarme|quedare|estare|estar) con (ellos|padres)"] },
                    { id: "orar", peso: 30, texto: "Orar con ellos, de manera breve.", formas: ["or* con (ellos|padres)", "(oracion|orar|oro|orare|oramos) (breve|corta|corto)", "breve*", "brevemente"] },
                  ],
                  modelo: "Al salir me lavaré las manos. Después acompañaré un momento a sus padres en la sala de espera y oraré con ellos de manera breve.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la visita en la sala común y en cuidados intensivos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En cuidados intensivos, la visita es corta y se coordina con la enfermera.", verdad: true, explica: "Así se visita en cuidados intensivos: poco tiempo y en coordinación con la enfermera.", apoyo: "En cuidados intensivos: la visita es corta y se coordina con la enfermera" },
              { texto: "En cuidados intensivos, al paciente que no puede responder es inútil hablarle.", verdad: false, explica: "Muchas veces no puede hablar, pero puede oír, y el capellán le habla con calma.", apoyo: "En cuidados intensivos: muchas veces no puede, pero puede oír, y el capellán le habla con calma" },
              { texto: "En la sala común, la visita puede ser más larga.", verdad: true, explica: "En la sala común la visita puede ser más larga, y el paciente suele poder hablar.", apoyo: "En la sala común: la visita puede ser más larga" },
            ],
          },
          {
            consigna: "Sobre el orden de una visita en el hospital: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En la sala común ya no hace falta cuidar la higiene ni la privacidad.", verdad: false, explica: "En las dos, la sala común y cuidados intensivos, se guarda la privacidad y se cuida la higiene.", apoyo: "En las dos: se guarda la privacidad y se cuida la higiene" },
              { texto: "En cuidados intensivos, el capellán se acerca al paciente sin tocar los equipos.", verdad: true, explica: "Saluda a la familia y se acerca al paciente sin tocar los equipos.", apoyo: "Paso 3, saludar a la familia y acercarse a Martín sin tocar los equipos" },
              { texto: "En cuidados intensivos, la visita es larga para que la familia no se sienta sola.", verdad: false, explica: "En cuidados intensivos la visita es corta; después el capellán acompaña un momento a la familia en la sala de espera.", apoyo: "Paso 6, salir, lavarse las manos y acompañar un momento a la familia en la sala de espera" },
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
            apoyo: "protege su salud y la propia",
            clave: {
              id: "pr-capellania-2-3-a7-1",
              tipo: "corta",
              pregunta: "¿Qué cuidados de higiene y de seguridad sigue el capellán en cada visita al hospital?",
              ideas: [
                { id: "manos", peso: 35, texto: "Se lava las manos o usa el gel antes y después de cada visita.", formas: ["lav* las manos", "lav* (mis|sus) manos", "gel", "antes y despues"] },
                { id: "aislamiento", peso: 35, texto: "Sigue las indicaciones de aislamiento: bata, guantes o mascarilla cuando se piden.", formas: ["aislamiento", "bata", "guantes", "mascarilla", "cubrebocas"] },
                {
                  id: "no",
                  peso: 30,
                  negativa: true,
                  texto: "No visita cuando está enfermo o con fiebre, no toca los equipos ni mueve al paciente, y no da comida sin preguntar.",
                  formas: [
                    "(no|nunca|sin) (visit*|ir|va|voy|vaya|ire) enferm*",
                    "(no|nunca|sin) (visit*|ir|va|voy|vaya|ire) (con|si|cuando) (fiebre|tiene|tengo|esta|estoy)",
                    "(no|nunca|ni|sin) (toc*|mov*|mueve|muevo) (equipos|aparatos|paciente|al)",
                    "(no|nunca|ni|sin) (da|dar|doy|dando|lleva|llevar|llevo) (comida|bebida|nada)",
                    "sin preguntar",
                    "(no|nunca|ni|sin) (saca*|tom*|publica*) fotos",
                    "para no contagiar",
                  ],
                },
              ],
              modelo: "Se lava las manos o usa el gel antes y después de cada visita, y se pone bata, guantes o mascarilla cuando se piden. No visita cuando está enfermo o con fiebre, y no toca los equipos médicos ni mueve al paciente.",
            },
          },
          {
            apoyo: "No visitar cuando uno está enfermo o con fiebre, para no contagiar a nadie",
            clave: {
              id: "pr-capellania-2-3-a7-2",
              tipo: "corta",
              pregunta: "Un voluntario nuevo dice: Aunque tenga fiebre voy igual, y le llevo al paciente el pan dulce que le gusta. ¿Qué le explicas?",
              ideas: [
                {
                  id: "fiebre",
                  peso: 50,
                  negativa: true,
                  texto: "Que no visite cuando está enfermo o con fiebre, para no contagiar a nadie.",
                  formas: [
                    "(no|nunca) (visit*|ir|vaya|va|venga|vengas|vayas) (con|si|cuando) (fiebre|tiene|tengas|este|estes|esta)",
                    "(no|nunca) (visit*|ir|vaya|va|venga|vengas|vayas) enferm*",
                    "para no contagiar",
                    "no contagi*",
                    "(puede|podria|puedes|podrias) contagiar",
                    "contagiar a",
                    "(quede|quedate|quedarse|quedese|quedar) en casa",
                  ],
                },
                {
                  id: "comida",
                  peso: 50,
                  negativa: true,
                  texto: "Que no le dé comida ni bebida al paciente sin preguntar al personal.",
                  formas: [
                    "sin preguntar",
                    "(pregunt*|consult*) (personal|enfermera|enfermero|medico|equipo)",
                    "(no|nunca) (de|da|lleve|des|lleves|dar|llevar|dele) (comida|pan|bebida|nada)",
                  ],
                },
              ],
              modelo: "Le explico que no visite cuando tiene fiebre, para no contagiar a nadie: que se quede en casa. Y que no le dé comida ni bebida al paciente sin preguntar al personal.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. El que muere y su familia
    "capellania-2-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué mejoran los cuidados paliativos, según la OMS?", reverso: "La calidad de vida de los pacientes y de sus familias.", apoyo: "Los cuidados paliativos, según la Organización Mundial de la Salud, mejoran la calidad de vida de los pacientes y de sus familias" },
              { frente: "¿Qué necesidades atienden los cuidados paliativos?", reverso: "Las físicas, las psicológicas, las sociales y las espirituales.", apoyo: "atienden sus necesidades físicas, psicológicas, sociales y espirituales" },
              { frente: "¿Cuándo se ofrece el hospicio de Medicare?", reverso: "Cuando el médico certifica que, si la enfermedad sigue su curso normal, quedan seis meses de vida o menos.", apoyo: "el hospicio de Medicare se ofrece cuando el médico certifica que, si la enfermedad sigue su curso normal, a la persona le quedan seis meses de vida o menos" },
              { frente: "¿Llena el capellán los papeles de las voluntades anticipadas?", reverso: "No: anima a la familia a hablar de ellos con el médico o con el trabajador social.", apoyo: "El capellán no llena esos papeles: anima a la familia a hablar de ellos con el médico o con el trabajador social" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Dónde está la Ley de Voluntades Anticipadas de Texas?", reverso: "En el Código de Salud y Seguridad, capítulo 166.", apoyo: "En Texas, la Ley de Voluntades Anticipadas (Código de Salud y Seguridad, capítulo 166)" },
              { frente: "¿Qué papeles reconoce esa ley de Texas?", reverso: "La directiva a los médicos, el poder médico y la orden de no reanimar fuera del hospital.", apoyo: "reconoce la directiva a los médicos, el poder médico y la orden de no reanimar fuera del hospital" },
              { frente: "Lo que la lección dice de las leyes, ¿es un consejo legal?", reverso: "No: es una guía general.", apoyo: "Lo legal es una guía general, no un consejo legal" },
              { frente: "¿Con quiénes anima el capellán a la familia a hablar de esos papeles?", reverso: "Con el médico o con el trabajador social.", apoyo: "anima a la familia a hablar de ellos con el médico o con el trabajador social" },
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
            consigna: "Completa lo que son los cuidados paliativos, según la Organización Mundial de la Salud.",
            texto: "Los cuidados paliativos mejoran la [[calidad]] de vida de los pacientes y de sus [[familias]] frente a una enfermedad potencialmente [[mortal]].",
            distractores: ["duración", "médicos", "pasajera"],
            errores: {
              "duración": "Según la OMS, los cuidados paliativos mejoran la calidad de vida.",
              "médicos": "Mejoran la calidad de vida de los pacientes y de sus familias.",
              pasajera: "Se dan frente a una enfermedad potencialmente mortal.",
            },
            apoyo: "Los cuidados paliativos, según la Organización Mundial de la Salud, mejoran la calidad de vida de los pacientes y de sus familias frente a una enfermedad potencialmente mortal",
            explica: "Según la OMS, los cuidados paliativos mejoran la calidad de vida de los pacientes y de sus familias frente a una enfermedad potencialmente mortal, y atienden sus necesidades físicas, psicológicas, sociales y espirituales.",
          },
          {
            consigna: "Completa qué cuidado de Medicare es para el final de la vida y cuándo se ofrece.",
            texto: "El [[hospicio]] de Medicare se ofrece cuando el [[médico]] certifica que, si la enfermedad sigue su curso normal, a la persona le quedan [[seis]] meses de vida o menos.",
            distractores: ["hospital", "capellán", "doce"],
            errores: {
              hospital: "Lo que ofrece Medicare en esos casos se llama el hospicio.",
              "capellán": "Quien lo certifica es el médico.",
              doce: "El hospicio se ofrece cuando quedan seis meses de vida o menos.",
            },
            apoyo: "En los Estados Unidos, el hospicio de Medicare se ofrece cuando el médico certifica que, si la enfermedad sigue su curso normal, a la persona le quedan seis meses de vida o menos",
            explica: "En los Estados Unidos, el hospicio de Medicare se ofrece cuando el médico certifica que, si la enfermedad sigue su curso normal, a la persona le quedan seis meses de vida o menos. Lo legal es una guía general, no un consejo legal.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "El hijo de doña Celia te dice en el pasillo: Capellán, el médico nos habló de un poder médico. ¿Usted nos ayuda a llenar ese papel?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no lleno esos papeles, y lo animo a hablarlos con el médico o el trabajador social.", bien: true, explica: "El capellán no llena esos papeles: anima a la familia a hablar de ellos con el médico o con el trabajador social." },
              { texto: "Que sí, que se lo lleno ahora mismo, porque ya he llenado muchos papeles como ese antes.", explica: "El capellán no llena esos papeles: anima a la familia a hablarlos con el médico o con el trabajador social." },
              { texto: "Que firme lo que el médico le diga, sin preguntar nada, porque él sabe más.", explica: "El capellán anima a la familia a hablar de esos papeles con el médico o con el trabajador social, y a preguntar lo que no entiende." },
              { texto: "Que yo le digo qué escoger, según lo que yo haría con mi propia mamá.", explica: "El capellán no llena esos papeles ni decide por la familia." },
            ],
            apoyo: "El capellán no llena esos papeles: anima a la familia a hablar de ellos con el médico o con el trabajador social",
            explica: "En Texas, la Ley de Voluntades Anticipadas reconoce la directiva a los médicos, el poder médico y la orden de no reanimar fuera del hospital. El capellán no llena esos papeles: anima a la familia a hablar de ellos con el médico o con el trabajador social.",
          },
          {
            caso: "La esposa de don Hilario te dice: Capellán, nos dieron un papel de directiva a los médicos. ¿Usted qué nos aconseja poner?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que lo hablen con el médico o con el trabajador social, porque no lleno esos papeles.", bien: true, explica: "El capellán no llena esos papeles: anima a la familia a hablar de ellos con el médico o con el trabajador social." },
              { texto: "Que ponga lo mismo que puso otra familia que acompañé en este hospital la semana pasada.", explica: "El capellán no llena esos papeles, y guarda lo que sabe de otras familias." },
              { texto: "Que lo deje en blanco, porque esos papeles no le sirven de nada a la familia.", explica: "La ley de Texas reconoce esos papeles; el capellán anima a la familia a hablar de ellos con el médico o con el trabajador social." },
              { texto: "Que yo se lo lleno, porque sé bien lo que su esposo habría querido.", explica: "El capellán no llena esos papeles: anima a hablar de ellos con el médico o con el trabajador social." },
            ],
            apoyo: "anima a la familia a hablar de ellos con el médico o con el trabajador social",
            explica: "La Ley de Voluntades Anticipadas de Texas reconoce la directiva a los médicos, el poder médico y la orden de no reanimar fuera del hospital. El capellán no llena esos papeles: anima a la familia a hablarlos con el médico o con el trabajador social.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "El capellán acompaña al que muere y a su familia: está, ora, lee la Palabra, ayuda a despedirse y se queda",
            ref: "Salmos 23:4",
            situacion: "Eres capellán del hospital. Don Eusebio, de noventa años, está muriendo, y su familia te llama a su cuarto.",
            escenas: [
              {
                id: "e1",
                narra: "Al entrar, ves a la familia reunida alrededor de la cama, en silencio.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Te presentas con calma y les preguntas cómo están y qué desean.", valor: 2, explica: "Así se empieza: llegar con calma, presentarse y preguntar a la familia cómo están y qué desean.", siguiente: "e2" },
                  { texto: "Empiezas a leer en voz alta un capítulo largo, sin saludar a nadie.", valor: 0, explica: "Primero se llega con calma, se presenta y se pregunta a la familia qué desean.", siguiente: "e1b" },
                  { texto: "Saludas rápido y te pones a orar en voz alta junto a la cama.", valor: 1, explica: "Orar es parte de la visita, pero primero se pregunta a la familia cómo están y qué desean.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La familia te mira incómoda, y una nieta te pide que esperes un momento.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te detienes, te presentas y les preguntas qué desean.", valor: 2, explica: "Se llega con calma, se presenta y se pregunta a la familia cómo están y qué desean.", siguiente: "e2" },
                  { texto: "Sigues leyendo hasta terminar, porque la Palabra no se interrumpe.", valor: 0, explica: "El capellán pregunta a la familia qué desean: está para acompañarlos.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "La familia te pide que te acerques a don Eusebio. Tiene los ojos cerrados.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Tomas su mano si la familia lo permite, y le hablas con suavidad.", valor: 2, explica: "Se toma su mano si la familia lo permite y se le habla con suavidad, porque muchas veces el que muere todavía oye." },
                  { texto: "Hablas de él con la familia como si ya no estuviera, porque no oye.", valor: 0, explica: "Muchas veces el que muere todavía oye: se le habla con suavidad." },
                  { texto: "Te quedas lejos de la cama, para no molestar a nadie de la familia.", valor: 1, explica: "Respetar es bueno, pero el capellán se acerca, toma su mano si la familia lo permite y le habla con suavidad." },
                ],
              },
              {
                id: "e3",
                narra: "Después de leer el Salmo 23 y orar, notas que la familia no sabe qué decirle.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Los invitas a despedirse: decirle que lo aman y darle gracias.", valor: 2, explica: "Se invita a la familia a despedirse: decirle que lo aman, darle gracias, pedirle perdón o perdonarlo." },
                  { texto: "Les pides que salgan, para que don Eusebio descanse sin nadie cerca.", valor: 0, explica: "El capellán ayuda a la familia a despedirse, y se queda con ellos." },
                  { texto: "Les recomiendas que ya no le hablen, porque así se va más tranquilo.", valor: 0, explica: "Muchas veces el que muere todavía oye: se invita a la familia a despedirse de él." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 6, cuando muera, acompañar a la familia, orar con ellos y ayudarles a dar los primeros pasos con el personal",
            ref: "Juan 14:1-3",
            situacion: "Eres capellán de turno. Doña Rebeca, de ochenta años, está en sus últimas horas, y sus dos hijos te piden que los acompañes.",
            escenas: [
              {
                id: "e1",
                narra: "Los hijos te dicen: No sabemos qué hacer ni qué decirle.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lees un salmo, como el 23, y oras con palabras sencillas de esperanza.", valor: 2, explica: "Se lee un salmo, como el 23, y se ora con palabras sencillas de entrega y de esperanza.", siguiente: "e2" },
                  { texto: "Les explicas con mucho detalle cómo van a ser las últimas horas de su mamá.", valor: 0, explica: "El capellán no da noticias médicas: lee la Palabra, ora y acompaña.", siguiente: "e1b" },
                  { texto: "Les dices que se vayan a descansar, que tú te quedas con ella.", valor: 1, explica: "Quedarse es bueno, pero el capellán invita a la familia a despedirse y acompaña a todos.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Los hijos se angustian todavía más con lo que les dijiste.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Te detienes, lees el Salmo 23 y oras con ellos con calma.", valor: 2, explica: "Se lee un salmo, como el 23, y se ora con palabras sencillas de entrega y de esperanza.", siguiente: "e2" },
                  { texto: "Sigues explicando, para que estén preparados para lo que viene.", valor: 0, explica: "El capellán no da noticias médicas: está, ora, lee la Palabra y acompaña.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Uno de los hijos te dice: Mamá y yo estuvimos peleados muchos años.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que puede despedirse: decirle que la ama, pedirle perdón o perdonarla.", valor: 2, explica: "Se invita a la familia a despedirse: decirle que la aman, darle gracias, pedirle perdón o perdonarla." },
                  { texto: "Que ya es tarde para eso, y que mejor no la moleste ahora.", valor: 0, explica: "Se invita a la familia a despedirse, también a pedir perdón o a perdonar." },
                  { texto: "Que hable de eso después del funeral, con algún consejero de la iglesia.", valor: 0, explica: "Las últimas horas son el tiempo de despedirse: decirle que la aman, pedirle perdón o perdonarla." },
                ],
              },
              {
                id: "e3",
                narra: "Doña Rebeca muere en paz, con sus hijos a su lado.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Acompañas a los hijos, oras con ellos y los ayudas con el personal.", valor: 2, explica: "Cuando muere, el capellán acompaña a la familia, ora con ellos y les ayuda a dar los primeros pasos con el personal." },
                  { texto: "Te despides enseguida, porque tu trabajo con la familia ya terminó.", valor: 0, explica: "El capellán se queda: acompaña a la familia y la ayuda a dar los primeros pasos con el personal." },
                  { texto: "Les dejas tu tarjeta y les pides que hablen ellos solos con el personal.", valor: 0, explica: "El capellán ayuda a la familia a dar los primeros pasos con el personal." },
                ],
              },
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
            consigna: "Una de estas frases sobre cómo acompañar las últimas horas tiene un error. Tócala.",
            frases: [
              "Llegar con calma, presentarse y preguntar a la familia qué desea.",
              "Hablarle con suavidad, porque muchas veces el que muere todavía oye.",
              "Llenar cada silencio con palabras, para que la familia no sienta el vacío.",
              "Invitar a la familia a despedirse: decirle que la aman y darle gracias.",
            ],
            malo: 2,
            correccion: "Quedarse en silencio con ellos el tiempo que haga falta.",
            apoyo: "Paso 5, quedarse en silencio con ellos el tiempo que haga falta",
            explica: "No se trata de tener las palabras perfectas, sino de estar: el capellán se queda en silencio con la familia el tiempo que haga falta.",
          },
          {
            consigna: "Una de estas frases sobre el final de la vida en el hospital tiene un error. Tócala.",
            frases: [
              "Llegar con calma y preguntar a la familia cómo están.",
              "Si la persona es de otra fe, insistirle en que deje su religión antes de morir.",
              "Si la familia lo pide, llamar a su líder religioso.",
              "Quedarse en silencio con ellos el tiempo que haga falta.",
            ],
            malo: 1,
            correccion: "Si la persona que muere es de otra fe, el capellán respeta sus ritos y llama a su líder religioso si la familia lo pide.",
            apoyo: "Si la persona que muere es de otra fe, el capellán respeta sus ritos y llama a su líder religioso si la familia lo pide",
            explica: "El capellán respeta los ritos de la persona de otra fe y llama a su líder religioso si la familia lo pide. Y si alguien quiere volverse a Cristo al final de su vida, lo acompaña con sencillez.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "En el Salmo 23, ¿por qué no temerá mal alguno el que anda en valle de sombra de muerte? Toca las palabras que lo dicen.",
            texto: "Aunque ande en valle de sombra de muerte, No temeré mal alguno, porque [[tú estarás conmigo]]",
            apoyo: "El salmo acompaña al que muere",
            ref: "Salmos 23:4",
            explica: "El salmo acompaña al que muere: «Aunque ande en valle de sombra de muerte, No temeré mal alguno, porque tú estarás conmigo».",
          },
          {
            consigna: "¿Qué le prometió Jesús al ladrón que le pidió que se acordara de él? Toca las palabras que lo dicen.",
            texto: "De cierto te digo que [[hoy estarás conmigo en el paraíso]]",
            apoyo: "Nunca es tarde para volverse a Cristo",
            ref: "Lucas 23:42-43",
            explica: "Jesús le respondió: «De cierto te digo que hoy estarás conmigo en el paraíso». Nunca es tarde para volverse a Cristo.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "No se trata de tener las palabras perfectas, sino de estar, orar, consolar a la familia y dejar que la esperanza de Cristo llene ese momento",
            ref: "Juan 14:1-3",
            clave: {
              id: "pr-capellania-2-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué esperanza lleva el capellán junto a la cama del que muere, y qué importa más que tener las palabras perfectas?",
              ideas: [
                { id: "promesa", peso: 50, texto: "La esperanza de Cristo: el Señor está con nosotros en el valle de sombra de muerte, y Jesús fue a preparar lugar.", formas: ["valle de sombra", "estaras conmigo", "(el|dios|senor|jesus|cristo) (esta|estara) con (nosotros|el|ella|ellos)", "preparar lugar", "prepara lugar", "no se turbe", "paraiso", "estar con cristo", "buena batalla", "esperanza de cristo", "esperanza cristiana"] },
                { id: "estar", peso: 50, texto: "Más que tener palabras perfectas: estar, orar y consolar a la familia.", formas: ["estar (con|ahi|presente|junto|alli)", "consol* a la familia", "consol*", "acompan*", "orar con", "quedarse con"] },
              ],
              modelo: "Lleva la esperanza de Cristo: en el valle de sombra de muerte el Señor está con nosotros, y Jesús fue a preparar lugar. No se trata de tener palabras perfectas, sino de estar, orar y consolar a la familia.",
            },
          },
          {
            apoyo: "Y si alguien quiere volverse a Cristo al final de su vida, el capellán lo acompaña con sencillez, como Jesús al ladrón en la cruz",
            ref: "Lucas 23:42-43",
            clave: {
              id: "pr-capellania-2-4-a7-2",
              tipo: "corta",
              pregunta: "Un paciente muy grave te dice: Nunca fui a la iglesia. ¿Será muy tarde para mí? ¿Qué le respondes, y cómo lo acompañas?",
              ideas: [
                { id: "tarde", peso: 50, negativa: true, texto: "Que nunca es tarde para volverse a Cristo.", formas: ["nunca es tarde", "no es tarde", "no es muy tarde", "no es demasiado tarde", "todavia (hay|esta) tiempo", "aun (hay|esta) tiempo", "aun no es tarde"] },
                { id: "ladron", peso: 25, texto: "Como al ladrón en la cruz, a quien Jesús le prometió el paraíso.", formas: ["ladron", "paraiso", "en la cruz", "acuerdate de mi"] },
                { id: "sencillez", peso: 25, texto: "Lo acompaña con sencillez.", formas: ["sencill*", "lo acompan*", "(oro|orar|orare|oraria|oramos) con el", "le acompan*"] },
              ],
              errores: [
                { id: "es-tarde", texto: "Nunca es tarde para volverse a Cristo.", formas: ["ya es tarde", "es muy tarde", "es demasiado tarde"], anula: "tarde" },
              ],
              modelo: "Le digo que nunca es tarde para volverse a Cristo: Jesús le prometió al ladrón en la cruz que ese mismo día estaría con él en el paraíso. Lo acompaño con sencillez y oro con él.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Las pérdidas de los niños y de las madres
    "capellania-2-5": [
      {
        id: "a1",
        objetivo: 1,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Ante unos padres que ven sufrir a su hijo, ¿qué hace el capellán?", reverso: "No explica nada: acompaña, ora y los ayuda a vivir ese momento con amor.", apoyo: "Allí el capellán no explica nada: acompaña, ora y ayuda a los padres a vivir ese momento con amor" },
              { frente: "Si los padres le pusieron nombre al bebé, ¿cómo lo llama el capellán?", reverso: "Por su nombre.", apoyo: "Llamar al bebé por su nombre, si se lo pusieron" },
              { frente: "¿Importa el tiempo de embarazo para reconocer la pérdida?", reverso: "No: es una pérdida verdadera, sin importar el tiempo de embarazo.", apoyo: "Reconocer la pérdida como una pérdida verdadera, sin importar el tiempo de embarazo" },
              { frente: "Además de los padres, ¿a quiénes cuida también el capellán?", reverso: "A los hermanos y a los abuelos.", apoyo: "Cuidar también a los hermanos y a los abuelos" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según el Salmo 139, ¿dónde formó Dios a cada persona?", reverso: "En el vientre de su madre.", apoyo: "Dios conoce y ama cada vida desde el vientre" },
              { frente: "¿Qué dice el Salmo 139 que vieron los ojos de Dios?", reverso: "«Mi embrión vieron tus ojos».", apoyo: "Por eso un bebé que murió antes de nacer no fue ignorado por Dios: «Mi embrión vieron tus ojos»" },
              { frente: "En Isaías 49, ¿dónde dice Dios que tiene esculpidos a los suyos?", reverso: "En las palmas de sus manos.", apoyo: "He aquí que en las palmas de las manos te tengo esculpida" },
              { frente: "¿Qué duelo pueden sufrir los padres que pierden un bebé?", reverso: "Un duelo largo y en silencio, porque muchos no lo reconocen.", apoyo: "Los padres que pierden un bebé pueden sufrir un duelo largo y en silencio, porque muchos no lo reconocen" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "La mamá de Tomás, un niño de seis años muy grave, te pregunta llorando: Capellán, ¿por qué Dios deja que mi hijo sufra así?",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Me quedo con ella, la escucho y le ofrezco orar, sin tratar de explicarle nada.", bien: true, explica: "Ante el dolor de unos padres, el capellán no explica nada: acompaña, ora y los ayuda a vivir ese momento con amor." },
              { texto: "Le explico que Dios permite el sufrimiento de los niños para enseñarnos algo importante.", explica: "Allí el capellán no explica nada: acompaña y ora." },
              { texto: "Le digo que su hijo está así porque a alguien de la familia le falta fe.", explica: "Allí el capellán no explica nada ni busca culpables: acompaña, ora y ayuda a los padres a vivir ese momento con amor." },
              { texto: "Le digo que no llore delante del niño, que tiene que ser fuerte por él.", explica: "El capellán acompaña a los padres y los ayuda a vivir ese momento con amor." },
            ],
            apoyo: "Allí el capellán no explica nada: acompaña, ora y ayuda a los padres a vivir ese momento con amor",
            ref: "Mateo 19:14",
            explica: "No hay dolor más grande en un hospital que el de unos padres que ven sufrir a su hijo. Allí el capellán no explica nada: acompaña, ora y ayuda a los padres a vivir ese momento con amor.",
          },
          {
            caso: "La abuela de Valentina, una niña internada muy grave, te dice: Aquí en la sala de espera todos preguntan por la niña y por sus papás, pero a mí nadie me pregunta nada.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Me siento con ella, la escucho y le ofrezco orar por ella y por la niña.", bien: true, explica: "Ante un hijo enfermo, el capellán cuida también a los hermanos y a los abuelos." },
              { texto: "Le digo que ahora lo importante son los papás, y voy a buscarlos a ellos.", explica: "Se acompaña a los padres, y se cuida también a los hermanos y a los abuelos." },
              { texto: "Le digo que no se preocupe, porque los abuelos sufren menos que los padres.", explica: "El capellán cuida también a los abuelos, y escucha su dolor." },
              { texto: "Le pido que se vaya a su casa a descansar, porque aquí no puede hacer nada.", explica: "El capellán cuida también a los hermanos y a los abuelos: se queda con ella y la escucha." },
            ],
            apoyo: "Cuidar también a los hermanos y a los abuelos",
            explica: "Ante un hijo enfermo, el capellán acompaña a los padres y cuida también a los hermanos y a los abuelos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Son palabras que acompañan a unos padres o que los hieren? Lleva cada frase a su grupo.",
            grupos: ["Acompañan", "Hieren"],
            frases: [
              { texto: "Siento mucho la muerte de Sara", grupo: 0 },
              { texto: "¿Quieren contarme de ella?", grupo: 0 },
              { texto: "Dios no se olvida de ella ni de ustedes", grupo: 0 },
              { texto: "Por lo menos era muy chiquita", grupo: 1 },
              { texto: "Ya tendrán otro", grupo: 1 },
              { texto: "Dios necesitaba otro angelito", grupo: 1 },
            ],
            apoyo: "Acompañan: siento mucho la muerte de Sara. Hieren: por lo menos era muy chiquita",
            ref: "Isaías 49:15-16",
            explica: "Acompañan las palabras que reconocen la pérdida, invitan a hablar de la bebé y recuerdan que Dios no se olvida; hieren las que la achican o la explican: por lo menos era muy chiquita, ya tendrán otro, Dios necesitaba otro angelito.",
          },
          {
            consigna: "¿Acompaña o hiere a unos padres que acaban de perder a su bebé, Daniel? Lleva cada frase a su grupo.",
            grupos: ["Acompaña", "Hiere"],
            frases: [
              { texto: "Llamar al bebé por su nombre, Daniel", grupo: 0 },
              { texto: "Decirles que fue una pérdida verdadera", grupo: 0 },
              { texto: "Preguntarles si desean cargarlo", grupo: 0 },
              { texto: "Ofrecerles una oración, respetando su fe", grupo: 0 },
              { texto: "Decirles que pronto tendrán otro hijo", grupo: 1 },
              { texto: "Decirles que fue la voluntad de Dios para algo mejor", grupo: 1 },
              { texto: "Decirles que no era tan grave, porque era muy pronto", grupo: 1 },
            ],
            apoyo: "No decirles que pronto tendrán otro hijo, ni que fue la voluntad de Dios para algo mejor",
            explica: "Acompaña llamar al bebé por su nombre, reconocer la pérdida sin importar el tiempo de embarazo, preguntar si desean cargarlo y ofrecer una oración respetando su fe; hiere decirles que pronto tendrán otro hijo, que fue la voluntad de Dios para algo mejor o achicar la pérdida.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que el capellán les pregunta a unos padres que perdieron a su bebé.",
            texto: "El capellán les pregunta si desean [[cargar]] al bebé, tomarle [[fotos]] o guardar sus huellas como [[recuerdo]], algo que ofrecen muchos hospitales.",
            distractores: ["olvidar", "exámenes", "garantía"],
            errores: {
              olvidar: "Se les pregunta si desean cargar al bebé: es una manera de despedirse.",
              "exámenes": "Lo que se ofrece es tomarle fotos, para guardar un recuerdo.",
              "garantía": "Las huellas se guardan como recuerdo: así la familia se despide y guarda recuerdos.",
            },
            apoyo: "Preguntarles si desean cargar al bebé, tomarle fotos o guardar sus huellas, como ofrecen muchos hospitales",
            explica: "El capellán ayuda a la familia a despedirse y a guardar recuerdos: les pregunta si desean cargar al bebé, tomarle fotos o guardar sus huellas, como ofrecen muchos hospitales.",
          },
          {
            consigna: "Completa cómo sigue acompañando el capellán a unos padres que perdieron a su bebé.",
            texto: "Después del alta, el capellán pide [[permiso]] para que la [[iglesia]] siga acompañando a los padres, y recuerda la [[fecha]] en que nació su bebé.",
            distractores: ["dinero", "policía", "causa"],
            errores: {
              dinero: "Se pide permiso para que la iglesia los siga acompañando.",
              "policía": "Es la iglesia la que los sigue acompañando.",
              causa: "Se recuerda la fecha en que nació el bebé.",
            },
            apoyo: "Paso 6, después del alta, pedirles permiso para que la iglesia los siga acompañando, y recordar la fecha en que nació Sara",
            explica: "Después del alta, el capellán pide permiso para que la iglesia los siga acompañando, y recuerda la fecha en que nació su bebé: ninguna vida es olvidada por Dios.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "ayuda a despedirse y a guardar recuerdos",
            ref: "Isaías 49:15-16",
            titulo: "La despedida de Gabriel",
            relato: [
              "Eres capellán del hospital. Ana y Jorge perdieron a su bebé antes de nacer. Le habían puesto el nombre de Gabriel.",
              "La enfermera te pide que los acompañes. Al entrar, Ana llora en silencio y Jorge mira por la ventana.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezas?",
                opciones: [
                  { texto: "Me siento con respeto y les digo: siento mucho la muerte de Gabriel.", bien: true, explica: "Se entra con respeto, se llama al bebé por su nombre y se reconoce la pérdida." },
                  { texto: "Les digo que por lo menos todavía son jóvenes y podrán tener otro hijo.", explica: "No se les dice que pronto tendrán otro hijo: eso hiere." },
                  { texto: "Les explico por qué a veces pasan estas cosas, para que lo entiendan.", explica: "Allí el capellán no explica nada: acompaña, ora y ayuda a los padres a vivir ese momento con amor." },
                ],
                apoyo: "Paso 1, entrar con respeto, sentarse y decir: siento mucho la muerte de Sara",
                explica: "El capellán entra con respeto, se sienta y reconoce la pérdida llamando al bebé por su nombre.",
              },
              {
                tipo: "situacion",
                pregunta: "Ana habla de su dolor, pero Jorge no dice nada. ¿Qué haces?",
                opciones: [
                  { texto: "Escucho a los dos, porque cada uno puede vivir el dolor a su manera.", bien: true, explica: "Se escucha a los dos, que pueden vivir el dolor de maneras distintas." },
                  { texto: "Le digo a Jorge que tiene que ser fuerte y no llorar delante de su esposa.", explica: "Se escucha a los dos: cada uno puede vivir el dolor de una manera distinta." },
                  { texto: "Hablo solo con Ana, porque los papás casi no sufren estas pérdidas.", explica: "Los dos sufren la pérdida, aunque la vivan de maneras distintas: se escucha a los dos." },
                ],
                apoyo: "Paso 2, escuchar a los dos, que pueden vivir el dolor de maneras distintas",
                explica: "El capellán escucha a los dos padres, que pueden vivir el dolor de maneras distintas.",
              },
              {
                tipo: "situacion",
                pregunta: "La enfermera te cuenta que el hospital ofrece a los padres guardar un recuerdo. ¿Qué haces?",
                opciones: [
                  { texto: "Les pregunto si quieren cargar a Gabriel o guardar un recuerdo.", bien: true, explica: "Se les pregunta si quieren cargar al bebé o guardar un recuerdo, como ofrece el hospital." },
                  { texto: "Decido por ellos que es mejor no verlo, para que no sufran más.", explica: "No se decide por ellos: se les pregunta si quieren cargar al bebé o guardar un recuerdo." },
                  { texto: "Le pido a la enfermera que guarde las fotos sin preguntarles nada.", explica: "Se les pregunta a los padres lo que desean: cargar al bebé, tomarle fotos o guardar sus huellas." },
                ],
                apoyo: "Paso 3, preguntarles si quieren cargar a Sara o guardar un recuerdo, como ofrece el hospital",
                explica: "El capellán ayuda a despedirse y a guardar recuerdos: pregunta a los padres si quieren cargar al bebé o guardar un recuerdo.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, después del alta, pedirles permiso para que la iglesia los siga acompañando, y recordar la fecha en que nació Sara",
                clave: {
                  id: "pr-capellania-2-5-a5-1",
                  tipo: "corta",
                  pregunta: "¿Cómo seguirás acompañando a Ana y Jorge cuando salgan del hospital?",
                  ideas: [
                    { id: "permiso", peso: 50, texto: "Pedirles permiso para que la iglesia los siga acompañando.", formas: ["permiso", "(la|su) iglesia (los|les) (siga|sigue|acompan*)", "seguir acompan*", "sigan acompan*", "siga acompan*"] },
                    { id: "fecha", peso: 50, texto: "Recordar la fecha en que nació Gabriel.", formas: ["fecha", "(el|su) (dia|cumpleanos|aniversario)", "cuando nacio", "en que nacio"] },
                  ],
                  modelo: "Después del alta, les pediré permiso para que la iglesia los siga acompañando. Y recordaré la fecha en que nació Gabriel, para estar con ellos ese día.",
                },
              },
            ],
          },
          {
            apoyo: "Ante un hijo enfermo o la pérdida de un embarazo o de un bebé, el capellán acompaña",
            ref: "Salmos 139:13",
            titulo: "Los padres de Camila",
            relato: [
              "Eres capellán del hospital. Rosa y Miguel tuvieron a su hija Camila antes de tiempo. Nació muy enferma y murió dos días después.",
              "Su hijo mayor, de ocho años, espera en la sala con sus abuelos.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Al acompañar a Rosa y Miguel, ¿cómo te refieres a su hija?",
                opciones: [
                  { texto: "La llamo por su nombre, Camila, y reconozco su pérdida.", bien: true, explica: "Se llama al bebé por su nombre, si se lo pusieron, y se reconoce la pérdida como una pérdida verdadera." },
                  { texto: "Evito decir su nombre, para que el dolor no sea tan fuerte.", explica: "Se llama al bebé por su nombre, si se lo pusieron." },
                  { texto: "Les digo que por lo menos alcanzaron a estar dos días con ella.", explica: "Las palabras que achican la pérdida hieren: se reconoce como una pérdida verdadera." },
                ],
                apoyo: "Llamar al bebé por su nombre, si se lo pusieron",
                explica: "El capellán llama al bebé por su nombre, si se lo pusieron, y reconoce la pérdida como una pérdida verdadera.",
              },
              {
                tipo: "situacion",
                pregunta: "Rosa te pregunta si estará mal querer cargar a Camila una vez más. ¿Qué le dices?",
                opciones: [
                  { texto: "Que si lo desean, pueden hacerlo, y les pregunto si quieren guardar un recuerdo.", bien: true, explica: "Se les pregunta si desean cargar al bebé, tomarle fotos o guardar sus huellas, como ofrecen muchos hospitales." },
                  { texto: "Que mejor no lo haga, porque eso solo le hará más difícil la despedida de su hija.", explica: "Cargar al bebé es una manera de despedirse: se les pregunta si lo desean." },
                  { texto: "Que eso no se acostumbra, y que el hospital no ofrece nada a los padres.", explica: "Muchos hospitales ofrecen cargar al bebé, tomarle fotos o guardar sus huellas." },
                ],
                apoyo: "Preguntarles si desean cargar al bebé, tomarle fotos o guardar sus huellas, como ofrecen muchos hospitales",
                explica: "El capellán ayuda a la familia a despedirse y a guardar recuerdos, como ofrecen muchos hospitales.",
              },
              {
                tipo: "situacion",
                pregunta: "Miguel te dice que su hijo mayor no entiende lo que pasa. ¿Qué haces?",
                opciones: [
                  { texto: "Me ofrezco a acompañar también al niño y a sus abuelos.", bien: true, explica: "Se cuida también a los hermanos y a los abuelos." },
                  { texto: "Le digo que a los niños es mejor no decirles nada de esto.", explica: "El capellán cuida también a los hermanos: no los deja fuera." },
                  { texto: "Le digo que ahora lo importante son ellos dos, no el niño.", explica: "Se acompaña a los padres, y se cuida también a los hermanos y a los abuelos." },
                ],
                apoyo: "Cuidar también a los hermanos y a los abuelos",
                explica: "Ante la pérdida de un bebé, el capellán cuida también a los hermanos y a los abuelos.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, preguntarles si quieren que avise a su pastor o a su familia",
                clave: {
                  id: "pr-capellania-2-5-a5-2",
                  tipo: "corta",
                  pregunta: "Antes de despedirte, ¿qué les ofreces a Rosa y Miguel, y cómo los seguirá acompañando la iglesia?",
                  ideas: [
                    { id: "orar", peso: 35, texto: "Ofrecerles orar por ellos, respetando su fe.", formas: ["or* por (ellos|ustedes)", "(ofrec*|ofrezco) orar", "(una|la) oracion", "bendicion", "respet* su fe", "isaias"] },
                    { id: "avisar", peso: 30, texto: "Preguntarles si quieren que avise a su pastor o a su familia.", formas: ["avis* a su (pastor|familia|sacerdote|iglesia)", "su pastor", "su sacerdote", "llam* a su (pastor|familia)"] },
                    { id: "permiso", peso: 35, texto: "Pedirles permiso para que la iglesia los siga acompañando.", formas: ["permiso", "(la|su) iglesia (los|les) (siga|sigue|acompan*)", "seguir acompan*", "sigan acompan*", "siga acompan*"] },
                  ],
                  modelo: "Les ofrezco orar por ellos, respetando su fe, y les pregunto si quieren que avise a su pastor o a su familia. Después del alta, les pido permiso para que la iglesia los siga acompañando.",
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
            apoyo: "Reconocer la pérdida como una pérdida verdadera, sin importar el tiempo de embarazo",
            ref: "Salmos 139:16",
            clave: {
              id: "pr-capellania-2-5-a6-1",
              tipo: "corta",
              pregunta: "¿Cómo acompaña el capellán a unos padres que perdieron un embarazo o un bebé, y qué frases evita?",
              ideas: [
                { id: "nombre", peso: 35, texto: "Llama al bebé por su nombre y reconoce la pérdida como una pérdida verdadera.", formas: ["por su nombre", "su nombre", "perdida verdadera", "reconoc* (la|su) perdida", "verdadera"] },
                { id: "orar", peso: 30, texto: "Los escucha y les ofrece una oración o una bendición, respetando su fe.", formas: ["oracion", "orar", "bendicion", "respet* su fe", "escuch*"] },
                { id: "evita", peso: 35, negativa: true, texto: "No les dice que pronto tendrán otro hijo ni que fue la voluntad de Dios para algo mejor.", formas: ["otro hijo", "tendran otro", "voluntad de dios", "algo mejor", "angelito", "muy chiquit*", "frases que hieren", "palabras que hieren"] },
              ],
              errores: [
                { id: "otro", texto: "No se les dice que pronto tendrán otro hijo.", formas: ["(les|le) (digo|dice|diria|dira|diremos) que (ya|pronto) tendran otro", "(les|le) (digo|dice|diria|dira) que tendran otro"], anula: "evita" },
                { id: "voluntad", texto: "No se les dice que fue la voluntad de Dios para algo mejor.", formas: ["(les|le) (digo|dice|diria|dira|explica|explico) que fue la voluntad", "(les|le) (digo|dice|diria|dira|explica|explico) que dios necesitaba"], anula: "evita" },
              ],
              modelo: "Llama al bebé por su nombre y reconoce la pérdida como una pérdida verdadera. Los escucha y les ofrece una oración, respetando su fe. Evita las frases que hieren, como ya tendrán otro hijo o fue la voluntad de Dios para algo mejor.",
            },
          },
          {
            apoyo: "No decirles que pronto tendrán otro hijo, ni que fue la voluntad de Dios para algo mejor",
            ref: "Isaías 49:15-16",
            clave: {
              id: "pr-capellania-2-5-a6-2",
              tipo: "corta",
              pregunta: "Un hermano quiere consolar a unos padres que perdieron a su bebé diciéndoles: Dios necesitaba otro angelito. ¿Qué le aconsejas decir en su lugar?",
              ideas: [
                { id: "hiere", peso: 30, texto: "Que esa frase hiere.", formas: ["hiere", "lastim*", "herir", "duele", "no (la|lo|se) diga", "no (decir|digas|diga) eso"] },
                { id: "siento", peso: 35, texto: "Decir: siento mucho la muerte de su bebé, llamándolo por su nombre.", formas: ["siento mucho", "lo siento", "lamento", "su nombre", "quieren contarme"] },
                { id: "olvida", peso: 35, negativa: true, texto: "Decir que Dios no se olvida del bebé ni de ellos.", formas: ["no se olvida", "nunca se olvida", "no (los|lo|la|les) olvida", "nunca (los|lo|la|les) olvida", "no (fue|es) olvidad*", "no es olvidad*"] },
              ],
              modelo: "Le aconsejo no decir esa frase, porque hiere. Mejor que les diga: siento mucho la muerte de su bebé, llamándolo por su nombre, y que Dios no se olvida de él ni de ustedes.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Las decisiones difíciles y el cuidado del personal
    "capellania-2-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué decisiones muy duras se toman a veces en el hospital?", reverso: "Seguir o no con un tratamiento, o conectar o desconectar un respirador.", apoyo: "En el hospital hay decisiones muy duras: seguir o no con un tratamiento, conectar o desconectar un respirador" },
              { frente: "¿Decide el capellán por la familia?", reverso: "No: ayuda a cada uno a pensar a la luz de su fe y a no quedarse solo.", apoyo: "El capellán no decide por nadie, pero ayuda a cada uno a pensar a la luz de su fe y a no quedarse solo" },
              { frente: "Según Proverbios 11:14, ¿dónde hay seguridad?", reverso: "En la multitud de consejeros.", apoyo: "Las decisiones difíciles se toman mejor acompañados" },
              { frente: "¿Con quiénes se piensan las decisiones difíciles?", reverso: "Con el equipo médico, con la familia y, si hace falta, con el comité de ética.", apoyo: "Por eso se piensan con el equipo médico, con la familia y, si hace falta, con el comité de ética del hospital" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué dice el Eclesiastés sobre el tiempo?", reverso: "Que todo tiene su tiempo: tiempo de nacer y tiempo de morir.", apoyo: "Todo tiene su tiempo, también el de morir" },
              { frente: "Para el creyente, ¿es la muerte el final?", reverso: "No: partir y estar con Cristo es muchísimo mejor.", apoyo: "Y para el creyente la muerte no es el final" },
              { frente: "Aunque un tratamiento ya no ayude, ¿qué sigue?", reverso: "El cuidado, el alivio del dolor y el amor.", apoyo: "Les recuerda que, aunque un tratamiento ya no ayude, el cuidado, el alivio del dolor y el amor siguen" },
              { frente: "Si la familia y los médicos están en grave desacuerdo, ¿qué puede sugerir el capellán?", reverso: "Que consulten el comité de ética del hospital.", apoyo: "muchos hospitales tienen un comité de ética que ayuda a pensar" },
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
            consigna: "¿Es un capellán que acompaña la decisión o uno que la impone? Lleva cada frase a su grupo.",
            grupos: ["Acompaña la decisión", "Impone la decisión"],
            frases: [
              { texto: "Escucha a todos", grupo: 0 },
              { texto: "Ayuda a entender lo que dijo el médico", grupo: 0 },
              { texto: "Respeta la fe y los valores de la familia", grupo: 0 },
              { texto: "Se queda después de la decisión", grupo: 0 },
              { texto: "Dice lo que hay que hacer", grupo: 1 },
              { texto: "Contradice al médico", grupo: 1 },
              { texto: "Pone sus propias opiniones", grupo: 1 },
              { texto: "Se va cuando ya dijo lo suyo", grupo: 1 },
            ],
            apoyo: "Acompaña: escucha a todos. Impone: dice lo que hay que hacer",
            ref: "Proverbios 11:14",
            explica: "El capellán que acompaña escucha a todos, ayuda a entender lo que dijo el médico, respeta la fe y los valores de la familia y se queda después; el que impone dice lo que hay que hacer, contradice al médico, pone sus opiniones y se va.",
          },
          {
            consigna: "¿El capellán acompaña o impone en una decisión difícil sobre el tratamiento? Lleva cada frase a su grupo.",
            grupos: ["Acompaña", "Impone"],
            frases: [
              { texto: "Ayudar a la familia a decir lo que su ser querido quería", grupo: 0 },
              { texto: "Ayudar a que pregunten al médico lo que no entienden", grupo: 0 },
              { texto: "Orar con ellos antes y después de decidir", grupo: 0 },
              { texto: "Decirles qué escoger, según lo que él haría", grupo: 1 },
              { texto: "Darles su opinión médica sobre el respirador", grupo: 1 },
              { texto: "Presionarlos para que decidan pronto", grupo: 1 },
            ],
            apoyo: "Ayuda a la familia a decir lo que su ser querido quería y lo que su fe les enseña",
            explica: "El capellán ayuda a la familia a decir lo que su ser querido quería, a preguntar al médico lo que no entienden y ora con ellos antes y después de decidir; no da opiniones médicas, no decide por la familia ni presiona a nadie.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "El capellán no decide por nadie, pero ayuda a cada uno a pensar a la luz de su fe y a no quedarse solo",
            ref: "Proverbios 11:14",
            situacion: "Eres capellán del hospital. Don Nicolás lleva semanas con un respirador, y los médicos dicen que el tratamiento ya no lo está ayudando. Su familia tiene que decidir con ellos.",
            escenas: [
              {
                id: "e1",
                narra: "Su esposa te dice: Capellán, usted decida por nosotros; nosotros no podemos.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que no decides por ellos, pero que los acompañarás a pensarlo.", valor: 2, explica: "El capellán no decide por nadie, pero ayuda a cada uno a pensar a la luz de su fe y a no quedarse solo.", siguiente: "e2" },
                  { texto: "Que decidan lo que tú harías con tu propio padre, y les dices qué es.", valor: 0, explica: "El capellán no decide por la familia ni pone sus propias opiniones.", siguiente: "e1b" },
                  { texto: "Que eso no es asunto tuyo, y que lo hablen solo con los médicos.", valor: 1, explica: "Es cierto que el capellán no decide, pero no los deja solos: los acompaña a pensar.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La familia se queda callada, y la hija mayor te dice que no se siente escuchada.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pides perdón y escuchas lo que cada uno piensa y siente.", valor: 2, explica: "El capellán que acompaña escucha a todos.", siguiente: "e2" },
                  { texto: "Le repites tu opinión con más fuerza, para que la entienda bien.", valor: 0, explica: "El capellán que impone dice lo que hay que hacer y pone sus propias opiniones.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Mientras conversan, la familia recuerda cómo era don Nicolás.",
                pregunta: "¿Cómo los ayudas a pensar?",
                opciones: [
                  { texto: "Les ayudas a decir lo que él quería y lo que su fe les enseña.", valor: 2, explica: "El capellán ayuda a la familia a decir lo que su ser querido quería y lo que su fe les enseña." },
                  { texto: "Les dices que lo que él quería ya no importa, sino lo que tú crees.", valor: 0, explica: "El capellán respeta la fe y los valores de la familia, y no pone sus propias opiniones." },
                  { texto: "Les cuentas lo que decidió otra familia que acompañaste antes.", valor: 0, explica: "El capellán guarda la confianza, y ayuda a esta familia a decir lo que su ser querido quería." },
                ],
              },
              {
                id: "e3",
                narra: "El hijo menor no entendió bien lo que les explicó el médico.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo ayudas a preguntarle al médico lo que no entiende.", valor: 2, explica: "El capellán ayuda a que pregunten al médico lo que no entienden." },
                  { texto: "Le explicas tú lo médico, aunque contradigas lo que dijo el doctor.", valor: 0, explica: "El capellán que impone contradice al médico; el que acompaña ayuda a entender lo que dijo el médico." },
                  { texto: "Le dices que no haga preguntas, para no hacer enojar a los médicos.", valor: 0, explica: "El capellán ayuda a que pregunten al médico lo que no entienden." },
                ],
              },
            ],
          },
          {
            apoyo: "Les recuerda que, aunque un tratamiento ya no ayude, el cuidado, el alivio del dolor y el amor siguen",
            ref: "Gálatas 6:2",
            situacion: "Eres capellán de turno. La familia de doña Leonor, de ochenta y ocho años, tiene que decidir con los médicos si siguen con un tratamiento que ya no la ayuda.",
            escenas: [
              {
                id: "e1",
                narra: "Antes de decidir, la familia te pide que ores con ellos.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Oras con ellos, y les dices que orarás también después de decidir.", valor: 2, explica: "El capellán ora con ellos, antes y después de decidir.", siguiente: "e2" },
                  { texto: "Oras pidiendo que escojan lo que tú crees que es lo mejor para ella.", valor: 0, explica: "El capellán no decide por la familia ni pone sus propias opiniones, tampoco en la oración.", siguiente: "e1b" },
                  { texto: "Les dices que primero decidan, y que después vendrás a orar con ellos.", valor: 1, explica: "Orar después está bien, pero el capellán ora con ellos antes y después de decidir.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al terminar, un nieto te dice: Parece que usted ya decidió por nosotros.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pides perdón, y oras de nuevo sin poner tus opiniones.", valor: 2, explica: "El capellán no decide por nadie: respeta la fe y los valores de la familia.", siguiente: "e2" },
                  { texto: "Le dices que así es mejor, porque tú conoces más casos como este.", valor: 0, explica: "El capellán que impone dice lo que hay que hacer y pone sus propias opiniones.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una hija llora y te dice: Si dejamos ese tratamiento, ¿la estamos abandonando?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que, aunque un tratamiento ya no ayude, el cuidado y el amor siguen.", valor: 2, explica: "El capellán les recuerda que, aunque un tratamiento ya no ayude, el cuidado, el alivio del dolor y el amor siguen." },
                  { texto: "Que tú en su lugar no lo dejarías, y que lo piense mejor antes de firmar.", valor: 0, explica: "El capellán no decide por la familia ni pone sus propias opiniones." },
                  { texto: "Que no puedes hablar de eso, y que se lo pregunte mejor a los médicos.", valor: 1, explica: "Preguntar al médico está bien, pero el capellán también les recuerda que el cuidado, el alivio del dolor y el amor siguen." },
                ],
              },
              {
                id: "e3",
                narra: "La familia ya decidió con los médicos.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Te quedas con ellos, oras con ellos y cuidas también al personal.", valor: 2, explica: "El capellán se queda con ellos después, y cuida también al personal que acompañó el caso." },
                  { texto: "Te vas enseguida, porque ya dijiste lo tuyo y la decisión está tomada.", valor: 0, explica: "El capellán que impone se va cuando ya dijo lo suyo; el que acompaña se queda después de la decisión." },
                  { texto: "Les dices si te parece bien o mal lo que decidieron, para que lo sepan.", valor: 0, explica: "El capellán respeta la fe y los valores de la familia, y no pone sus propias opiniones." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Los médicos le explicarán a la familia de don Luis que el respirador ya no lo va a curar. Ordena en el tiempo lo que hace el capellán, del primero al último.",
            eventos: [
              { texto: "Preguntarle a la familia qué sabe y qué teme", fecha: "Antes de la reunión" },
              { texto: "Sentarse con la familia y escuchar a los médicos", fecha: "En la reunión" },
              { texto: "Orar con la familia, si lo desea", fecha: "Antes de decidir" },
              { texto: "Quedarse con ellos y cuidar al personal que acompañó el caso", fecha: "Después" },
            ],
            apoyo: "Paso 1, antes de la reunión, preguntarle a la familia qué sabe y qué teme",
            explica: "Antes de la reunión, el capellán pregunta a la familia qué sabe y qué teme; en la reunión se sienta con ellos y escucha a los médicos; antes de decidir, ora con la familia si lo desea; y después se queda con ellos y cuida al personal.",
          },
          {
            consigna: "La familia de doña Aurora tiene una reunión con el equipo médico. Ordena en el tiempo lo que hace el capellán, del primero al último.",
            eventos: [
              { texto: "Escuchar qué sabe la familia y qué le da miedo", fecha: "Antes de la reunión" },
              { texto: "Ayudar a la familia a hacer sus preguntas a los médicos", fecha: "En la reunión" },
              { texto: "Orar con ellos, si lo desean, antes de que decidan", fecha: "Antes de decidir" },
              { texto: "Quedarse con la familia y cuidar también al personal", fecha: "Después" },
            ],
            apoyo: "Paso 6, quedarse con ellos después, y cuidar también al personal que acompañó el caso",
            explica: "Antes de la reunión, el capellán escucha qué sabe y qué teme la familia; en la reunión la ayuda a hacer sus preguntas; antes de decidir, ora con ellos si lo desean; y después se queda con ellos y cuida también al personal.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Cuál es el lugar del capellán en la reunión de la familia de don Luis con los médicos? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "capellan", texto: "El capellán", x: 50, y: 12 },
              { id: "familia", texto: "La familia", x: 15, y: 50 },
              { id: "medicos", texto: "Los médicos", x: 85, y: 50 },
              { id: "quiere", texto: "Lo que don Luis quería", x: 15, y: 90 },
              { id: "comite", texto: "El comité de ética", x: 85, y: 90 },
            ],
            enlaces: [
              { de: "capellan", a: "familia", relacion: "se sienta con" },
              { de: "capellan", a: "medicos", relacion: "escucha a" },
              { de: "familia", a: "quiere", relacion: "dice" },
              { de: "capellan", a: "comite", relacion: "puede sugerir" },
            ],
            distractores: ["decide por", "contradice a"],
            apoyo: "Paso 2, en la reunión, sentarse con la familia y escuchar a los médicos",
            ref: "Proverbios 11:14",
            explica: "En la reunión, el capellán se sienta con la familia y escucha a los médicos, y ayuda a la familia a decir lo que don Luis quería. Si hay un desacuerdo grave, puede sugerir que consulten el comité de ética. No decide por la familia ni contradice al médico.",
          },
          {
            consigna: "¿Qué hace cada uno cuando hay que tomar una decisión difícil en el hospital? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "familia", texto: "La familia", x: 15, y: 15 },
              { id: "medico", texto: "El médico", x: 85, y: 15 },
              { id: "capellan", texto: "El capellán", x: 50, y: 50 },
              { id: "asuntos", texto: "Los asuntos médicos", x: 15, y: 85 },
              { id: "comite", texto: "El comité de ética", x: 85, y: 70 },
              { id: "desacuerdo", texto: "Un desacuerdo grave", x: 60, y: 92 },
            ],
            enlaces: [
              { de: "familia", a: "medico", relacion: "le pregunta al" },
              { de: "capellan", a: "familia", relacion: "ora con" },
              { de: "capellan", a: "asuntos", relacion: "no opina sobre" },
              { de: "comite", a: "desacuerdo", relacion: "ayuda a pensar" },
            ],
            distractores: ["decide por", "presiona a"],
            apoyo: "Paso 4, no opinar sobre lo médico ni presionar a nadie",
            explica: "La familia le pregunta al médico lo que no entiende; el capellán ora con ellos y no opina sobre lo médico ni presiona a nadie; y si hay un desacuerdo grave, el comité de ética ayuda a pensar.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una enfermera joven te dice al terminar su turno: Hoy perdimos a un paciente que cuidé toda la semana. No puedo dejar de pensar en él.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "La escucho sin juzgarla, guardo su confianza y le ofrezco orar con ella.", bien: true, explica: "El capellán está atento al personal cansado o triste: escucha sin juzgar, guarda la confianza y puede ofrecer un momento para orar." },
              { texto: "Le digo que una buena enfermera no debería encariñarse tanto con sus pacientes.", explica: "El capellán escucha sin juzgar." },
              { texto: "Le cuento lo que me dijo a otros compañeros, para que la apoyen.", explica: "El capellán escucha sin juzgar y guarda la confianza." },
              { texto: "Le digo que no tengo tiempo, porque yo solo atiendo a los pacientes.", explica: "El capellán cuida también al personal: está atento a las enfermeras y a los médicos cansados o tristes." },
            ],
            apoyo: "Escuchar sin juzgar, y guardar la confianza",
            ref: "Gálatas 6:2",
            explica: "El capellán está atento a las enfermeras y a los médicos cansados o tristes: escucha sin juzgar, guarda la confianza y puede ofrecer un momento para orar.",
          },
          {
            caso: "El jefe de enfermeras te dice: Esta noche murió un paciente después de un caso muy difícil, y el equipo quedó muy afectado.",
            pregunta: "¿Qué le propones?",
            opciones: [
              { texto: "Ofrecerle al equipo un momento para orar o para conversar.", bien: true, explica: "Después de una muerte difícil, el capellán ofrece al equipo un momento para orar o para conversar." },
              { texto: "Dejar que cada uno lo supere en su casa, porque el trabajo tiene que seguir.", explica: "Nadie debe cargar solo: el capellán ofrece al equipo un momento para orar o para conversar." },
              { texto: "Contar el caso en la iglesia el domingo, para que oren por el equipo.", explica: "El capellán guarda la confianza: lo que vive el personal no se cuenta." },
              { texto: "Buscar de quién fue la culpa, para que el equipo aprenda de su error.", explica: "El capellán escucha sin juzgar y guarda la confianza." },
            ],
            apoyo: "Después de una muerte difícil, ofrecer al equipo un momento para orar o para conversar",
            explica: "Después de una muerte difícil, el capellán ofrece al equipo un momento para orar o para conversar, escucha sin juzgar y guarda la confianza.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Recordar que el capellán también necesita hablar con alguien de lo que vive",
            ref: "Gálatas 6:2",
            clave: {
              id: "pr-capellania-2-6-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo cuida el capellán al personal después de una muerte difícil, y quién cuida al capellán?",
              ideas: [
                { id: "equipo", peso: 35, texto: "Ofrece al equipo un momento para orar o para conversar.", formas: ["momento para (orar|conversar|hablar)", "(orar|conversar|hablar) con (el|los|las) (equipo|personal|enfermeras|medicos)", "ofrec* al (equipo|personal)", "orar o (conversar|hablar)", "orar o para conversar"] },
                { id: "escucha", peso: 30, texto: "Escucha sin juzgar y guarda la confianza.", formas: ["sin juzgar", "guard* la confianza", "escuch*"] },
                { id: "cuida", peso: 35, texto: "El capellán también necesita hablar con alguien de lo que vive.", formas: ["tambien necesita", "necesita hablar", "hablar con alguien", "alguien que (lo|le) (cuide|escuche|acompane)", "(su|un|a) (pastor|consejero|mentor|supervisor)", "otro capellan", "quien lo cuide"] },
              ],
              modelo: "Le ofrece al equipo un momento para orar o para conversar, escucha sin juzgar y guarda la confianza. Y recuerda que el capellán también necesita hablar con alguien de lo que vive.",
            },
          },
          {
            apoyo: "Y nadie debe cargarlas solo",
            ref: "Gálatas 6:2",
            clave: {
              id: "pr-capellania-2-6-a7-2",
              tipo: "corta",
              pregunta: "Después de varias muertes difíciles en la semana, un compañero capellán te dice que no le cuenta a nadie lo que vive. ¿Qué le aconsejas, y por qué?",
              ideas: [
                { id: "hablar", peso: 50, texto: "Que hable con alguien de lo que vive: el capellán también lo necesita.", formas: ["hable con alguien", "hablar con alguien", "habla con alguien", "busque a alguien", "buscar a alguien", "tambien necesita", "(su|un|a) (pastor|consejero|mentor|supervisor)", "otro capellan"] },
                { id: "cargas", peso: 50, texto: "Porque nadie debe cargar solo: sobrellevad los unos las cargas de los otros.", formas: ["cargas", "carg* solo", "nadie debe cargar", "sobrellev*", "ley de cristo"] },
              ],
              modelo: "Le aconsejo que hable con alguien de lo que vive, porque el capellán también lo necesita. Nadie debe cargar solo: la Biblia nos pide sobrellevar los unos las cargas de los otros.",
            },
          },
        ],
      },
    ],
  },
};
