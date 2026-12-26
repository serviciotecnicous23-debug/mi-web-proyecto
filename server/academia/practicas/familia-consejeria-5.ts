/**
 * Las prácticas de la materia `familia-consejeria-5` (especialidad «Familia y consejería»), «Ética y límites del
 * consejero». Hechas solo con lo que dice cada lección (server/academia/contenido/familia-consejeria-5.ts), con la guía
 * de docs/academia-practicas.md.
 *
 * Todo se mira desde quien aconseja en la iglesia: lo que le toca y lo que no, la confidencialidad y sus límites, el
 * reporte que pide la ley de Texas, los límites con el otro sexo, el poder del consejero y las relaciones dobles, derivar
 * sin abandonar y el cuidado del que cuida. No se repiten las actividades de «Cuidado y consejería básica» (Nivel 3),
 * de «Ética cristiana» (Nivel 4) ni de «Consejería pastoral» (pastoral-2). El plazo para reportar en Texas se escribe
 * como lo dice la lección: «enseguida». Lo legal es una guía general, no un consejo legal.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_FAMILIA_CONSEJERIA_5: PracticasMateria = {
  materia: "familia-consejeria-5",
  mision: {
    titulo: "Un equipo de consejería digno de confianza",
    intro:
      "Tu pastor te pidió ordenar el equipo de consejería de la iglesia antes de que empiece a atender a más familias. Vas a decidir qué le toca al consejero y qué no, explicar la confidencialidad y lo que en Texas se reporta enseguida, poner los límites con el otro sexo antes de necesitarlos, escribir una política que proteja a todos, armar la lista de recursos para derivar sin abandonar y cuidar al que cuida. Repasa las seis lecciones para tener lista cada respuesta.",
    cierre:
      "Ya sabes aconsejar con ética y con límites: escuchar, orar y acompañar sin hacer lo que no te corresponde; guardar la confianza y reportar enseguida lo que la ley pide; poner los límites antes de necesitarlos; usar el poder para servir y no para controlar; derivar sin abandonar y dejarte aconsejar. Conocer los límites hace al consejero digno de confianza.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El lugar y los límites del consejero
    "familia-consejeria-5-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hace el consejero de la iglesia?", reverso: "Escucha, ora, aconseja con la Palabra y acompaña.", apoyo: "El consejero de la iglesia hace un bien enorme: escucha, ora, aconseja con la Palabra y acompaña" },
              { frente: "¿Qué tres cosas no es el consejero de la iglesia?", reverso: "No es médico, ni psicólogo, ni abogado.", apoyo: "Pero no es médico, ni psicólogo, ni abogado" },
              { frente: "¿Le quita valor al consejero conocer sus límites?", reverso: "No: lo hace digno de confianza.", apoyo: "Conocer sus límites no le quita valor: lo hace digno de confianza" },
              { frente: "Según Santiago 3:1, ¿qué carga el que enseña y aconseja?", reverso: "Una responsabilidad mayor.", apoyo: "Y el que enseña y aconseja carga una responsabilidad mayor" },
            ],
          },
          {
            tarjetas: [
              { frente: "Ante una enfermedad mental, ¿qué no le corresponde al consejero?", reverso: "Diagnosticarla.", apoyo: "No le corresponde: diagnosticar una enfermedad mental" },
              { frente: "¿Qué hace el consejero con el tratamiento que da el médico?", reverso: "Anima a la persona a seguirlo.", apoyo: "Hace: animar a seguir el tratamiento" },
              { frente: "¿Qué título nunca usa el consejero de la iglesia si no lo tiene?", reverso: "El de consejero profesional con licencia.", apoyo: "Por eso el consejero de la iglesia nunca usa ese título si no lo tiene" },
              { frente: "Según la lección, ¿derivar es abandonar?", reverso: "No: el consejero que deriva sigue siendo pastor.", apoyo: "Derivar no es abandonar. El consejero que deriva sigue siendo pastor" },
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
            consigna: "¿Lo hace el consejero de la iglesia o no le corresponde? Lleva cada frase a su grupo.",
            grupos: ["Lo hace el consejero", "No le corresponde"],
            frases: [
              { texto: "Escuchar, orar y aconsejar con la Palabra", grupo: 0 },
              { texto: "Acompañar en las crisis y en el duelo", grupo: 0 },
              { texto: "Animar a seguir el tratamiento", grupo: 0 },
              { texto: "Derivar a tiempo y seguir acompañando", grupo: 0 },
              { texto: "Diagnosticar una enfermedad mental", grupo: 1 },
              { texto: "Recetar o quitar medicinas", grupo: 1 },
              { texto: "Dar consejo legal o de inmigración", grupo: 1 },
              { texto: "Quedarse con un caso que lo supera", grupo: 1 },
            ],
            apoyo: "Hace: escuchar, orar y aconsejar con la Palabra. No le corresponde: diagnosticar una enfermedad mental",
            explica: "El consejero de la iglesia escucha, ora, aconseja con la Palabra, acompaña en las crisis, anima a seguir el tratamiento y deriva a tiempo. No le corresponde diagnosticar, recetar o quitar medicinas, dar consejo legal ni quedarse con un caso que lo supera.",
          },
          {
            consigna: "Un hermano te pide ayuda. ¿Te toca a ti como consejero o no te corresponde? Lleva cada frase a su grupo.",
            grupos: ["Me toca como consejero", "No me corresponde"],
            frases: [
              { texto: "Orar con una madre que está de duelo", grupo: 0 },
              { texto: "Animar a un hermano a seguir el tratamiento de su médico", grupo: 0 },
              { texto: "Escuchar con calma a una pareja en crisis", grupo: 0 },
              { texto: "Buscar a tiempo un profesional para quien lo necesita", grupo: 0 },
              { texto: "Decirle a una joven qué enfermedad mental tiene", grupo: 1 },
              { texto: "Decirle a un hermano que ya puede dejar sus pastillas", grupo: 1 },
              { texto: "Explicarle a una familia cómo llevar su caso de inmigración", grupo: 1 },
              { texto: "Tratar yo solo una depresión grave", grupo: 1 },
            ],
            apoyo: "Hace: derivar a tiempo y seguir acompañando. No le corresponde: quedarse con un caso que lo supera",
            explica: "Orar, escuchar, acompañar en el duelo y en las crisis, animar a seguir el tratamiento y derivar a tiempo le tocan al consejero. Diagnosticar, quitar medicinas, dar consejo de inmigración o tratar una depresión grave no le corresponden.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Pablo dice de dónde viene la competencia del que sirve. Toca las palabras que lo dicen.",
            texto: "no que seamos competentes por nosotros mismos para pensar algo como de nosotros mismos, sino que nuestra competencia [[proviene de Dios]]",
            apoyo: "Pero nadie aconseja con sus propias fuerzas",
            ref: "2 Corintios 3:5",
            explica: "Nadie aconseja con sus propias fuerzas: «nuestra competencia proviene de Dios». Por eso el consejero sirve con responsabilidad.",
          },
          {
            consigna: "Pablo confiaba en los hermanos de Roma. ¿Qué podían hacer unos con otros? Toca las palabras que lo dicen.",
            texto: "estáis llenos de bondad, llenos de todo conocimiento, de tal manera que podéis [[amonestaros los unos a los otros]]",
            apoyo: "Aconsejar es parte de la vida de la iglesia",
            ref: "Romanos 15:14",
            explica: "Pablo confiaba en la iglesia: «podéis amonestaros los unos a los otros». Aconsejar es parte de la vida de la iglesia.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la consejería de la iglesia y la atención profesional: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En Texas, la ley de los consejeros con licencia no se aplica a los ministros religiosos reconocidos que no usan ese título.", verdad: true, explica: "Así lo dice el Código de Ocupaciones, sección 503.054: no se aplica a los ministros religiosos reconocidos, siempre que no se presenten con el título de consejero profesional con licencia.", apoyo: "siempre que no se presenten con el título de consejero profesional con licencia" },
              { texto: "El consejero de la iglesia puede presentarse como consejero profesional con licencia aunque no tenga ese título.", verdad: false, explica: "El consejero de la iglesia nunca usa ese título si no lo tiene.", apoyo: "Por eso el consejero de la iglesia nunca usa ese título si no lo tiene" },
              { texto: "Tratar un trauma profundo o una depresión grave le corresponde a la consejería pastoral.", verdad: false, explica: "Al consejero de la iglesia no le corresponde tratar un trauma profundo o una depresión grave: acompaña en las crisis y deriva a tiempo.", apoyo: "Hace: acompañar en las crisis y en el duelo. No le corresponde: tratar un trauma profundo o una depresión grave" },
            ],
          },
          {
            consigna: "Sobre lo que distingue al consejero de la iglesia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El consejero de la iglesia no es médico, ni psicólogo, ni abogado.", verdad: true, explica: "Hace un bien enorme: escucha, ora, aconseja con la Palabra y acompaña, pero no es médico, ni psicólogo, ni abogado.", apoyo: "Pero no es médico, ni psicólogo, ni abogado" },
              { texto: "Cuando el consejero deriva, el profesional hace su parte y el consejero sigue acompañando.", verdad: true, explica: "Derivar no es abandonar: el consejero que deriva sigue siendo pastor.", apoyo: "El consejero que deriva sigue siendo pastor: ora, llama y acompaña, mientras el profesional hace su parte" },
              { texto: "Una hermana que piensa que su familia estaría mejor sin ella necesita solo consejería pastoral.", verdad: false, explica: "Ese caso pide un médico o un profesional de la salud mental, no solo consejería pastoral.", apoyo: "Paso 4, reconocer el límite: esto pide un médico o un profesional de la salud mental, no solo consejería pastoral" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "El consejero de la iglesia escucha, ora, aconseja con la Palabra y acompaña, pero no diagnostica, no receta ni da consejo legal",
            situacion: "La iglesia te nombró consejero, y esta semana empiezas a atender a los hermanos que piden ayuda.",
            escenas: [
              {
                id: "e1",
                narra: "La secretaria prepara el boletín y te pregunta: ¿Te presento como consejero profesional con licencia? Suena mejor.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que no, porque no tienes ese título: eres consejero de la iglesia.", valor: 2, explica: "En Texas, la ley de los consejeros profesionales no se aplica a los ministros religiosos reconocidos que no se presentan con ese título. Por eso nunca se usa si no se tiene.", siguiente: "e2" },
                  { texto: "Que sí, porque así la gente va a confiar mucho más en tu consejería.", valor: 0, explica: "El consejero de la iglesia nunca usa el título de consejero profesional con licencia si no lo tiene.", siguiente: "e1b" },
                  { texto: "Que ponga solo consejero con licencia, que se ve más sencillo y corto.", valor: 0, explica: "Tampoco: el consejero de la iglesia no usa el título de consejero con licencia si no lo tiene.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "El boletín salió con ese título, y un hermano te busca porque cree que eres un profesional.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le aclaras que no tienes ese título y pides corregir el boletín.", valor: 2, explica: "El consejero de la iglesia nunca usa ese título si no lo tiene: conocer sus límites lo hace digno de confianza.", siguiente: "e2" },
                  { texto: "Lo dejas así, porque lo que importa es ayudarlo y no tanto el título.", valor: 0, explica: "Presentarse con un título que no se tiene no es un detalle: el consejero de la iglesia nunca lo usa si no lo tiene.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un hermano te pide que le digas qué pastillas tomar para los nervios, como las que toma un amigo suyo.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que recetar no te corresponde, y lo animas a ver a su médico.", valor: 2, explica: "Recetar o quitar medicinas no le corresponde al consejero; sí animar a seguir el tratamiento del médico." },
                  { texto: "Que tome las mismas pastillas de su amigo, pero solo la mitad.", valor: 0, explica: "Recetar medicinas no le corresponde al consejero de la iglesia." },
                  { texto: "Que no tome ninguna, porque con oración se le van a pasar los nervios.", valor: 0, explica: "Decir qué medicina tomar o dejar no le corresponde al consejero: no receta ni quita medicinas, y anima a seguir el tratamiento." },
                ],
              },
              {
                id: "e3",
                narra: "Una hermana te pide que le digas qué formularios llenar para arreglar su situación migratoria.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le dices que eso no te corresponde y la ayudas a buscar quien sí.", valor: 2, explica: "Dar consejo legal o de inmigración no le corresponde al consejero: deriva a tiempo y sigue acompañando." },
                  { texto: "Le dices cuáles llenar, porque una amiga tuya hizo lo mismo el año pasado.", valor: 0, explica: "Dar consejo legal o de inmigración no le corresponde al consejero de la iglesia." },
                  { texto: "Le dices que no se meta en esos papeles y que mejor solo ore por eso.", valor: 0, explica: "El consejero orienta en lo práctico, deriva a tiempo y sigue acompañando." },
                ],
              },
            ],
          },
          {
            apoyo: "Hace: acompañar en las crisis y en el duelo. No le corresponde: tratar un trauma profundo o una depresión grave",
            situacion: "Eres consejero de la iglesia. Esta semana te llegan tres pedidos de ayuda muy distintos.",
            escenas: [
              {
                id: "e1",
                narra: "Doña Aurora perdió a su esposo hace un mes y te pide que la acompañes.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "La acompañas en su duelo: la escuchas, oras con ella y la visitas.", valor: 2, explica: "Acompañar en las crisis y en el duelo es parte de lo que hace el consejero de la iglesia.", siguiente: "e2" },
                  { texto: "La mandas con un psicólogo, porque acompañar en el duelo no te toca.", valor: 0, explica: "Acompañar en el duelo sí le toca al consejero: escucha, ora y acompaña.", siguiente: "e2" },
                  { texto: "Le lees un versículo y le dices que muy pronto se le va a pasar.", valor: 0, explica: "Acompañar en el duelo es más que un versículo: el consejero escucha, ora, aconseja con la Palabra y acompaña.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un joven que sufrió una agresión hace años te pide que seas tú su terapeuta, y nadie más.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que tratar un trauma así no te toca, y lo ayudarás a buscar quien sí.", valor: 2, explica: "Tratar un trauma profundo no le corresponde al consejero: deriva a tiempo y sigue acompañando.", siguiente: "e3" },
                  { texto: "Que sí: con tus consejos ya no va a necesitar a ningún otro profesional.", valor: 0, explica: "Tratar un trauma profundo no le corresponde al consejero de la iglesia.", siguiente: "e2b" },
                  { texto: "Que no puedes ayudarlo en nada, y que busque ayuda en algún otro lugar.", valor: 0, explica: "Derivar no es abandonar: el consejero ayuda a buscar al profesional y sigue acompañando.", siguiente: "e3" },
                ],
              },
              {
                id: "e2b",
                narra: "Pasan los meses y el joven no mejora. Tú ya no sabes cómo ayudarlo.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Reconoces que el caso te supera, lo derivas y sigues a su lado.", valor: 2, explica: "Quedarse con un caso que lo supera no le corresponde al consejero: deriva a tiempo y sigue acompañando.", siguiente: "e3" },
                  { texto: "Sigues tú solo con él, para que no vaya a sentir que lo abandonas.", valor: 0, explica: "Derivar no es abandonar, y quedarse con un caso que lo supera no le corresponde al consejero.", siguiente: "e3" },
                ],
              },
              {
                id: "e3",
                narra: "Un hermano está en un pleito por la custodia de sus hijos y te pide que le digas qué decirle al juez.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo orientas en lo práctico y lo animas a buscar un abogado.", valor: 2, explica: "El consejero orienta en lo práctico, pero dar consejo legal no le corresponde: deriva a tiempo." },
                  { texto: "Le escribes tú lo que tiene que decirle al juez en el juicio.", valor: 0, explica: "Dar consejo legal no le corresponde al consejero de la iglesia." },
                  { texto: "Le dices que no busque abogados y que solo ore por el juicio.", valor: 0, explica: "El consejero ora y acompaña, y también deriva a tiempo a quien puede dar el consejo legal." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Una hermana te cuenta que no duerme, casi no come y piensa que su familia estaría mejor sin ella. Ordena los pasos como los enseña la lección, del primero al último.",
            pasos: [
              "Escucharla con calma y agradecerle que lo cuente",
              "Preguntarle directamente si ha pensado en quitarse la vida",
              "Si hay peligro, no dejarla sola y llamar con ella al 988",
              "Reconocer el límite: esto pide un profesional de la salud mental",
              "Ayudarla a conseguir la cita y, con permiso, avisar a su familia",
              "Seguir llamándola, orar con ella y ver que siga el tratamiento",
            ],
            apoyo: "Paso 4, reconocer el límite: esto pide un médico o un profesional de la salud mental, no solo consejería pastoral",
            explica: "Primero se escucha y se pregunta directamente por el riesgo; si hay peligro, no se la deja sola y se llama con ella al 988, o al 911 si el peligro es inmediato. Después se reconoce el límite, se la ayuda a conseguir la cita y se sigue acompañando.",
          },
          {
            consigna: "Un hermano te dice que hace meses llora todo el día y que su familia estaría mejor sin él. Ordena lo que haces, del primer paso al último.",
            pasos: [
              "Lo escuchas con calma y le agradeces que te lo cuente",
              "Le preguntas si piensa quitarse la vida y si tiene un plan",
              "Si hay peligro, no lo dejas solo y llaman juntos al 988 o al 911",
              "Reconoces que su caso pide un médico, no solo consejería pastoral",
              "Lo ayudas a conseguir la cita y, con su permiso, avisas a su familia",
              "Sigues a su lado: lo llamas, oras con él y ves que siga el tratamiento",
            ],
            apoyo: "Paso 6, seguir acompañando: llamarla, orar con ella y ver que siga el tratamiento",
            explica: "Se escucha, se pregunta directamente si ha pensado en quitarse la vida y si tiene un plan, y si hay peligro no se lo deja solo. Luego se reconoce el límite, se lo ayuda a conseguir la cita y se lo sigue acompañando: derivar no es abandonar.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El consejero de la iglesia escucha, ora, aconseja con la Palabra y acompaña, pero no diagnostica, no receta ni da consejo legal",
            ref: "Romanos 15:14",
            clave: {
              id: "pr-familia-consejeria-5-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué hace el consejero de la iglesia, y qué cosas no le corresponden?",
              ideas: [
                { id: "hace", peso: 40, texto: "Escucha, ora, aconseja con la Palabra y acompaña.", formas: ["escuch*", "(ora|orar|oracion|oramos|oro|orando) (con|por)", "aconsej* con la (palabra|biblia)", "acompan*"] },
                { id: "no", peso: 40, negativa: true, texto: "No diagnostica, no receta ni da consejo legal.", formas: ["no (le|les) (corresponde|corresponden|toca)", "no (diagnostic*|recet*)", "ni (diagnostic*|recet*|quita*)", "(no|ni) (da|dar|damos) consejo*", "no es (medico|psicologo|abogado)", "ni (medico|psicologo|abogado)", "sin (diagnostic*|recet*)"] },
                { id: "deriva", peso: 20, texto: "Cuando un caso lo supera, deriva y sigue acompañando.", formas: ["deriv*", "lo supera", "(busca|buscar|buscamos) ayuda", "(busca|buscar|buscamos) (un|una|otro) profesional", "(sigue|seguir) acompan*"] },
              ],
              errores: [
                { id: "diagnostica", texto: "Al consejero de la iglesia no le corresponde diagnosticar, recetar ni dar consejo legal.", formas: ["(puede|debe|sabe) (diagnostic*|recet*)", "(le|les) (receta|recetan|diagnostica|diagnostican)", "(puede|debe) dar consejo legal", "consejero (diagnostica|receta)"], anula: "no" },
              ],
              modelo: "El consejero de la iglesia escucha, ora con la persona, aconseja con la Palabra y acompaña. No le corresponde diagnosticar, recetar ni dar consejo legal. Cuando un caso lo supera, deriva y sigue acompañando.",
            },
          },
          {
            apoyo: "Conocer los límites hace al consejero digno de confianza",
            clave: {
              id: "pr-familia-consejeria-5-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que el consejero de la iglesia puede atender él solo cualquier problema. ¿Qué le explicas?",
              ideas: [
                { id: "limites", peso: 40, negativa: true, texto: "Que no es médico, ni psicólogo, ni abogado: no diagnostica, no receta ni da consejo legal.", formas: ["no es (medico|psicologo|abogado)", "ni (medico|psicologo|abogado)", "no (diagnostic*|recet*)", "ni (diagnostic*|recet*)", "no (da|dar|puede) (consejo*|recet*|diagnostic*)", "no (le|les) (corresponde|corresponden|toca)"] },
                { id: "deriva", peso: 40, texto: "Que cuando un caso lo supera, deriva a tiempo y sigue acompañando.", formas: ["deriv*", "lo supera", "(sigue|seguir) acompan*", "(busca|buscar|buscamos) ayuda", "(busca|buscar|buscamos) (un|una|otro) profesional", "(busca|buscar|buscamos) a otro"] },
                { id: "confianza", peso: 20, texto: "Que conocer sus límites lo hace digno de confianza.", formas: ["digno de confianza", "confianza", "(sus|los) limites"] },
              ],
              errores: [
                { id: "todo", texto: "El consejero de la iglesia no atiende cualquier problema él solo: cuando un caso lo supera, deriva.", formas: ["(tiene|tienes) razon", "(puede|pueden) (atender|resolver) (cualquier|todo|todos)"], anula: "deriva" },
              ],
              modelo: "Le explico que el consejero no es médico, ni psicólogo, ni abogado: no diagnostica ni receta. Cuando un caso lo supera, deriva a tiempo y sigue acompañando. Conocer sus límites lo hace digno de confianza.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La confidencialidad y sus límites
    "familia-consejeria-5-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuándo abre la gente su corazón al consejero?", reverso: "Cuando sabe que lo que dice no se va a contar.", apoyo: "La gente abre su corazón cuando sabe que lo que dice no se va a contar" },
              { frente: "¿Qué hace el consejero que cuenta lo que oye?", reverso: "Destruye la confianza y hiere a las personas.", apoyo: "Un consejero que cuenta lo que oye destruye la confianza y hiere a las personas" },
              { frente: "¿Qué es el consejero, ante todo?", reverso: "Una persona de espíritu fiel.", apoyo: "El consejero es, ante todo, una persona de espíritu fiel" },
              { frente: "Según Proverbios 25:9, ¿con quién se tratan los problemas?", reverso: "Con quien corresponde, sin descubrir el secreto a otro.", apoyo: "Los problemas se tratan con quien corresponde" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo se gana la confianza, según la lección?", reverso: "Callando lo que no es nuestro.", apoyo: "La confianza se gana callando lo que no es nuestro" },
              { frente: "¿En qué consejero no confía nadie?", reverso: "En el que cuenta las historias de otros.", apoyo: "Nadie confía en un consejero que cuenta las historias de otros" },
              { frente: "¿Se puede usar una historia de consejería en una predicación?", reverso: "Nunca, aunque se cambie el nombre.", apoyo: "Nunca uses una historia de consejería en una predicación ni en una petición de oración, aunque cambies el nombre" },
              { frente: "¿Qué pasa si la persona se reconoce en una historia contada?", reverso: "Se rompe la confianza para siempre.", apoyo: "Si la persona se reconoce, se rompe la confianza para siempre" },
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
            consigna: "El sabio advierte sobre el que habla de más. ¿Con quién no hay que entremeterse? Toca las palabras que lo dicen.",
            texto: "No te entremetas, pues, con el [[suelto de lengua]]",
            apoyo: "Nadie confía en un consejero que cuenta las historias de otros",
            ref: "Proverbios 20:19",
            explica: "«No te entremetas, pues, con el suelto de lengua»: nadie confía en un consejero que cuenta las historias de otros.",
          },
          {
            consigna: "Según Proverbios 25:9, ¿con quién se trata la causa? Toca las palabras que lo dicen.",
            texto: "Trata tu causa [[con tu compañero]], Y no descubras el secreto a otro",
            apoyo: "Los problemas se tratan con quien corresponde",
            ref: "Proverbios 25:9",
            explica: "«Trata tu causa con tu compañero, Y no descubras el secreto a otro»: los problemas se tratan con quien corresponde.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa por qué el consejero guarda lo que le confían.",
            texto: "El de espíritu [[fiel]] guarda el secreto, y el [[chisme]] destruye la [[confianza]].",
            distractores: ["suelto", "silencio", "mentira"],
            errores: {
              suelto: "Proverbios advierte contra el suelto de lengua: el que guarda el secreto es el de espíritu fiel.",
              silencio: "Lo que destruye la confianza es el chisme: el que anda en chismes descubre el secreto.",
              mentira: "El chisme destruye la confianza y hiere a las personas.",
            },
            apoyo: "El de espíritu fiel guarda el secreto, y el chisme destruye la confianza",
            ref: "Proverbios 11:13",
            explica: "«El que anda en chismes descubre el secreto; Mas el de espíritu fiel lo guarda todo»: el consejero guarda el secreto, porque el chisme destruye la confianza.",
          },
          {
            consigna: "Completa cómo se gana la confianza de los que piden consejo.",
            texto: "La gente abre su [[corazón]] cuando sabe que lo que dice no se va a contar, y la confianza se gana [[callando]] lo que no es nuestro.",
            distractores: ["bolsillo", "contando"],
            errores: {
              bolsillo: "La gente abre su corazón cuando sabe que lo que dice no se va a contar.",
              contando: "La confianza se gana callando lo que no es nuestro: el consejero que cuenta lo que oye la destruye.",
            },
            apoyo: "La confianza se gana callando lo que no es nuestro",
            explica: "La gente abre su corazón cuando sabe que lo que dice no se va a contar, y la confianza se gana callando lo que no es nuestro.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Qué límite de la confidencialidad es cada caso? Lleva cada frase a su grupo.",
            grupos: ["El peligro para una vida", "El abuso que se reporta", "La orden de un juez"],
            frases: [
              { texto: "Una joven dice que piensa quitarse la vida", grupo: 0 },
              { texto: "Un hombre dice que piensa hacerle daño a su vecino", grupo: 0 },
              { texto: "Un niño cuenta que en su casa lo golpean", grupo: 1 },
              { texto: "Una señora mayor dice que su hijo le quita su pensión", grupo: 1, explica: "Es la explotación de una persona mayor: en Texas se reporta enseguida (Código de Recursos Humanos, sección 48.051)." },
              { texto: "Un hombre con discapacidad no recibe comida ni cuidados", grupo: 1, explica: "Es la negligencia de una persona con discapacidad: en Texas se reporta enseguida (Código de Recursos Humanos, sección 48.051)." },
              { texto: "El tribunal te cita para contar lo que se habló en una consejería", grupo: 2 },
              { texto: "Llega un papel del tribunal que te obliga a entregar tus notas", grupo: 2 },
            ],
            apoyo: "El consejero guarda lo que le confían, pero la confidencialidad tiene límites",
            explica: "La confidencialidad tiene límites: el peligro para una vida, si la persona piensa quitarse la vida o dañar a otro; el abuso de un niño, de una persona mayor o de alguien con discapacidad, que en Texas se reporta enseguida; y la orden de un juez.",
          },
          {
            consigna: "En Texas, ¿qué ley pide reportar cada caso? Lleva cada frase a su grupo.",
            grupos: ["Código de Familia (261.101)", "Código de Recursos Humanos (48.051)"],
            frases: [
              { texto: "Una niña de 8 años cuenta que un adulto la toca", grupo: 0 },
              { texto: "Un niño llega a la clase con golpes que no puede explicar", grupo: 0 },
              { texto: "Unos niños pasan días solos y sin comer", grupo: 0, explica: "Es negligencia de unos niños: el Código de Familia pide reportarla enseguida." },
              { texto: "Un señor mayor tiene moretones y dice que lo empujan", grupo: 1 },
              { texto: "Una abuela cuenta que su nieto le saca el dinero del banco", grupo: 1, explica: "Es explotación de una persona mayor: el Código de Recursos Humanos pide reportarla enseguida." },
              { texto: "Una mujer con discapacidad vive encerrada y sin cuidados", grupo: 1 },
            ],
            apoyo: "El abuso de un niño: en Texas, toda persona que tenga motivos para creer que un niño sufre abuso o negligencia debe reportarlo enseguida, también el clero (Código de Familia, sección 261.101)",
            explica: "El abuso o la negligencia de un niño se reporta enseguida por el Código de Familia (sección 261.101); el abuso, la negligencia o la explotación de una persona mayor o con discapacidad, por el Código de Recursos Humanos (sección 48.051).",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre los límites de la confidencialidad en Texas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En Texas, también el clero debe reportar enseguida el abuso o la negligencia de un niño.", verdad: true, explica: "Toda persona que tenga motivos para creer que un niño sufre abuso o negligencia debe reportarlo enseguida, también el clero (Código de Familia, sección 261.101).", apoyo: "toda persona que tenga motivos para creer que un niño sufre abuso o negligencia debe reportarlo enseguida, también el clero" },
              { texto: "Si una persona mayor cuenta su abuso en una conversación confidencial, no se reporta.", verdad: false, explica: "Se reporta enseguida, aunque se haya sabido en una conversación confidencial (Código de Recursos Humanos, sección 48.051).", apoyo: "debe reportarlo enseguida, aunque lo haya sabido en una conversación confidencial" },
              { texto: "En Texas, el abuso se reporta a la línea 1-800-252-5400, y al 911 si hay un peligro inmediato.", verdad: true, explica: "Así lo dice la lección. Lo legal es una guía general, no un consejo legal.", apoyo: "se reporta a la línea 1-800-252-5400, y al 911 si hay un peligro inmediato" },
            ],
          },
          {
            consigna: "Sobre lo que el consejero no puede guardar: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La orden de un juez es uno de los límites de la confidencialidad.", verdad: true, explica: "Los límites son el peligro para una vida, el abuso de un niño, de una persona mayor o de alguien con discapacidad, y la orden de un juez.", apoyo: "y la orden de un juez" },
              { texto: "Lo que se dice en consejería se guarda siempre, aunque haya peligro para una vida.", verdad: false, explica: "El peligro para una vida es un límite: si la persona piensa quitarse la vida o hacerle daño a otro, no se guarda.", apoyo: "El peligro para una vida: si la persona piensa quitarse la vida o hacerle daño a otro" },
              { texto: "En Texas, solo los familiares deben reportar el abuso de una persona con discapacidad.", verdad: false, explica: "Quien tenga motivos para creer que una persona mayor o con discapacidad sufre abuso, negligencia o explotación debe reportarlo enseguida (Código de Recursos Humanos, sección 48.051).", apoyo: "quien tenga motivos para creer que sufre abuso, negligencia o explotación debe reportarlo enseguida" },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Esos límites se explican desde la primera reunión",
            titulo: "La primera reunión con Rebeca",
            relato: [
              "Eres consejera de tu iglesia. Rebeca, una hermana casada, pidió consejería porque su matrimonio pasa por un mal momento.",
              "Hoy es su primera reunión. Ya le diste la bienvenida y le explicaste para qué es la consejería.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué frase le explicas a Rebeca lo que se guarda?",
                opciones: [
                  { texto: "Lo que me cuentes queda entre nosotros, con algunas excepciones.", bien: true, explica: "Así lo enseña la lección: se dice con claridad que lo que cuente queda entre los dos, con algunas excepciones." },
                  { texto: "Lo que me cuentes nunca saldrá de aquí, pase lo que pase contigo.", explica: "La confidencialidad tiene límites, y se explican desde la primera reunión: no se promete guardarlo todo." },
                  { texto: "Lo que me cuentes lo sabrán también los hermanos del grupo de oración.", explica: "El nombre de la persona se guarda en las peticiones de oración si no dio permiso." },
                ],
                apoyo: "Paso 2, decir con claridad: lo que me cuentes queda entre nosotros, con algunas excepciones",
                explica: "Se dice con claridad que lo que cuente queda entre los dos, con algunas excepciones que se nombran enseguida.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué excepciones le nombras?",
                opciones: [
                  { texto: "Si hay peligro para una vida, un abuso o la orden de un juez.", bien: true, explica: "Esos son los límites: el peligro para su vida o la de otro, el abuso de un niño, de una persona mayor o de alguien con discapacidad, y la orden de un juez." },
                  { texto: "Si te cuenta un pecado grave o un problema fuerte de su matrimonio.", explica: "Los pecados y los problemas del matrimonio se guardan: no son excepciones." },
                  { texto: "Solo si ella misma te da permiso de contar algo de lo que te dice.", explica: "Las excepciones no dependen de su permiso: el peligro para una vida, el abuso y la orden de un juez no se guardan." },
                ],
                apoyo: "Paso 3, nombrar las excepciones: si hay peligro para tu vida o la de otro, si un niño, una persona mayor o alguien con discapacidad sufre abuso, o si un juez lo ordena",
                explica: "Las excepciones son el peligro para una vida, el abuso de un niño, de una persona mayor o de alguien con discapacidad, y la orden de un juez.",
              },
              {
                tipo: "situacion",
                pregunta: "Rebeca pregunta si el pastor se va a enterar de lo que hablen. ¿Qué le dices?",
                opciones: [
                  { texto: "Que solo si necesitas consejo, y solo lo necesario.", bien: true, explica: "Se explica quién más podría saber algo: el pastor, si el consejero necesita consejo, y solo lo necesario." },
                  { texto: "Que sí: al pastor le cuentas todo lo de cada reunión.", explica: "Al pastor se le cuenta solo lo necesario, y solo si el consejero necesita consejo." },
                  { texto: "Que nunca, aunque tú necesites consejo para ayudarla.", explica: "El pastor podría saber algo si el consejero necesita consejo, y solo lo necesario." },
                ],
                apoyo: "Paso 4, explicar quién más podría saber algo: por ejemplo, el pastor, si el consejero necesita consejo, y solo lo necesario",
                explica: "Desde la primera reunión se explica quién más podría saber algo: el pastor, si el consejero necesita consejo, y solo lo necesario.",
              },
              {
                tipo: "situacion",
                pregunta: "Quieres anotar en tu teléfono lo que hablaron. ¿Cómo lo haces?",
                opciones: [
                  { texto: "Pocas notas, sin detalles innecesarios y con contraseña.", bien: true, explica: "Las notas se cuidan: pocas, sin detalles innecesarios y guardadas bajo llave o con contraseña." },
                  { texto: "Todo con detalle, para no olvidar nada, y sin contraseña.", explica: "Las notas son pocas, sin detalles innecesarios, y se guardan bajo llave o con contraseña." },
                  { texto: "Le mandas a tu esposo un resumen, para que te ayude a recordar.", explica: "Contarle a otro lo que se oye destruye la confianza: las notas se guardan bajo llave o con contraseña." },
                ],
                apoyo: "Paso 6, cuidar las notas: pocas, sin detalles innecesarios y guardadas bajo llave o con contraseña",
                explica: "Las notas de consejería se cuidan: pocas, sin detalles innecesarios y guardadas bajo llave o con contraseña.",
              },
              {
                tipo: "explica",
                apoyo: "Esos límites se explican desde la primera reunión",
                clave: {
                  id: "pr-familia-consejeria-5-2-a6-1",
                  tipo: "corta",
                  pregunta: "Escribe en pocas palabras cómo le explicas a Rebeca los límites de la confidencialidad.",
                  ideas: [
                    { id: "guarda", peso: 40, texto: "Lo que cuente queda entre los dos, con algunas excepciones.", formas: ["entre (nosotros|ustedes)", "entre los dos", "queda entre", "(guardo|guardare|guardar|guardamos)", "se guarda*", "en confianza", "confidencial*"] },
                    { id: "excepciones", peso: 40, texto: "Salvo un peligro para su vida o la de otro, un abuso o la orden de un juez.", formas: ["peligro", "abus*", "juez", "quitar* la vida", "hacer* dano"] },
                    { id: "dudas", peso: 20, texto: "Le pregunto si tiene dudas y si está de acuerdo.", formas: ["dudas", "de acuerdo"] },
                  ],
                  errores: [
                    { id: "todo", texto: "La confidencialidad tiene límites: el peligro para una vida, el abuso y la orden de un juez no se guardan.", formas: ["aunque (haya|hay|exista)", "pase lo que pase", "(guardo|guardare|guardamos|guardar) todo", "sin (excepcion|excepciones|limites)", "nunca lo (voy|contare|dire|diremos)"], anula: "excepciones" },
                  ],
                  modelo: "Le diría que lo que me cuente queda entre nosotros, con algunas excepciones: si hay peligro para su vida o la de otro, si hay abuso de un niño o de una persona mayor, o si un juez lo ordena. Luego le pregunto si tiene dudas y si está de acuerdo.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 1, dar la bienvenida y explicar para qué es la consejería",
            titulo: "Joel llega a su primera reunión",
            relato: [
              "Eres consejero de la iglesia. Joel, un joven de 19 años, pidió hablar contigo porque se siente muy solo y tiene problemas con su papá.",
              "Es su primera reunión, y Joel llega nervioso.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezas la reunión?",
                opciones: [
                  { texto: "Le das la bienvenida y le explicas para qué es la consejería.", bien: true, explica: "Así empieza la primera reunión: se da la bienvenida y se explica para qué es la consejería." },
                  { texto: "Le pides que te cuente todo enseguida, sin explicarle nada antes.", explica: "Primero se da la bienvenida y se explica para qué es la consejería; después, sus límites." },
                  { texto: "Le dices que todo lo que hablen se lo contarás después a su papá.", explica: "Los problemas de la familia se guardan: lo que cuente queda entre los dos, con algunas excepciones." },
                ],
                apoyo: "Paso 1, dar la bienvenida y explicar para qué es la consejería",
                explica: "Primero se da la bienvenida y se explica para qué es la consejería; después se explican los límites de la confidencialidad.",
              },
              {
                tipo: "situacion",
                pregunta: "Joel pregunta: Si le cuento algo malo que hice, ¿usted lo va a contar? ¿Qué le respondes?",
                opciones: [
                  { texto: "Que sus pecados y sus luchas quedan entre ustedes dos.", bien: true, explica: "Se guardan los pecados, las luchas y las historias que la persona confía." },
                  { texto: "Que depende: si es un pecado grave, lo sabrá toda la iglesia.", explica: "Los pecados que la persona confía se guardan: el chisme destruye la confianza." },
                  { texto: "Que sí, porque el pastor debe saber los pecados de todos.", explica: "Los pecados y las luchas se guardan; el pastor sabe solo lo necesario, si el consejero necesita consejo." },
                ],
                apoyo: "Se guarda: los pecados, las luchas y las historias que la persona confía",
                explica: "Los pecados, las luchas y las historias que la persona confía se guardan; lo que no se guarda es el peligro para una vida, el abuso y la orden de un juez.",
              },
              {
                tipo: "situacion",
                pregunta: "Joel pregunta si pueden pedir oración por él en la célula. ¿Qué le dices?",
                opciones: [
                  { texto: "Que sí, si él da permiso, pero sin contar lo que habló contigo.", bien: true, explica: "Su nombre se guarda en las peticiones de oración si no da permiso, y nunca se usa una historia de consejería en una petición de oración." },
                  { texto: "Que sí, y que tú contarás toda su historia para que oren con más fe.", explica: "Nunca se usa una historia de consejería en una petición de oración." },
                  { texto: "Que sí, cambiando su nombre y contando lo que le pasa en su casa.", explica: "Nunca se usa una historia de consejería en una petición de oración, aunque se cambie el nombre." },
                ],
                apoyo: "Se guarda: el nombre de la persona en las peticiones de oración, si no dio permiso",
                explica: "El nombre se guarda en las peticiones de oración si la persona no dio permiso, y nunca se usa una historia de consejería en una petición de oración, aunque se cambie el nombre.",
              },
              {
                tipo: "situacion",
                pregunta: "Antes de terminar, ¿qué le preguntas a Joel?",
                opciones: [
                  { texto: "Si tiene dudas y si está de acuerdo con lo que le explicaste.", bien: true, explica: "Al explicar los límites, se le pregunta si tiene dudas y si está de acuerdo." },
                  { texto: "Si te deja contar su historia en tu próxima predicación del domingo.", explica: "Nunca se usa una historia de consejería en una predicación." },
                  { texto: "Si ya puedes llamar a su papá para contarle todo lo que te dijo.", explica: "Los problemas de la familia que la persona confía se guardan." },
                ],
                apoyo: "Paso 5, preguntarle si tiene dudas y si está de acuerdo",
                explica: "Al terminar de explicar los límites, se le pregunta si tiene dudas y si está de acuerdo.",
              },
              {
                tipo: "explica",
                apoyo: "Comparación: lo que se guarda y lo que no se guarda",
                clave: {
                  id: "pr-familia-consejeria-5-2-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué le explicaste a Joel sobre lo que se guarda y lo que no se guarda?",
                  ideas: [
                    { id: "guarda", peso: 40, texto: "Se guardan sus pecados, sus luchas y los problemas de su familia.", formas: ["pecados", "luchas", "problemas de (su|la) familia", "problemas familiares", "problemas del matrimonio", "queda* entre"] },
                    { id: "limites", peso: 40, negativa: true, texto: "No se guarda el peligro de quitarse la vida o de dañar a otro, el abuso ni la orden de un juez.", formas: ["peligro", "quitar* la vida", "dan* a otro", "abus*", "juez"] },
                    { id: "permiso", peso: 20, texto: "Su nombre va en una petición de oración solo con su permiso, y sin contar su historia.", formas: ["permiso", "peticion*", "(pedir|piden|pidan) oracion"] },
                  ],
                  errores: [
                    { id: "abuso-se-guarda", texto: "El abuso, el peligro para una vida y la orden de un juez no se guardan.", formas: ["(abuso|peligro) se (guarda|calla)", "se (guarda|calla) (el|un) (abuso|peligro)", "(guardar|guardo|guardare|callar) (el|un) (abuso|peligro)"], anula: "limites" },
                  ],
                  modelo: "Le expliqué que sus pecados, sus luchas y los problemas de su familia se guardan. No se guarda el peligro de quitarse la vida o de dañar a otro, un abuso ni la orden de un juez. Y su nombre va en una petición de oración solo con su permiso.",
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
            apoyo: "El de espíritu fiel guarda el secreto, y el chisme destruye la confianza",
            ref: "Proverbios 11:13",
            clave: {
              id: "pr-familia-consejeria-5-2-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el consejero guarda lo que le confían?",
              ideas: [
                { id: "fiel", peso: 50, texto: "Porque es una persona de espíritu fiel: «el de espíritu fiel lo guarda todo».", formas: ["espiritu fiel", "persona fiel", "(es|ser|sea|somos|seamos) fiel*", "fidelidad", "lo guarda todo"] },
                { id: "chisme", peso: 50, texto: "Porque el chisme destruye la confianza y hiere a las personas.", formas: ["chism* (destru*|romp*|hier*|lastim*|dan*|acaba*)", "(destru*|romp*|pierd*|acaba*) (la|su) confianza", "(hier*|lastim*) a (las|la) (personas|persona|gente)", "(no|ni|sin|nunca) (anda|andar|andes|andamos) en chism*", "(no|ni|sin|nunca) chism*"] },
              ],
              modelo: "Porque el consejero es una persona de espíritu fiel, que guarda el secreto. Contar lo que oye es chisme, y el chisme destruye la confianza y hiere a las personas.",
            },
          },
          {
            apoyo: "Nadie confía en un consejero que cuenta las historias de otros",
            clave: {
              id: "pr-familia-consejeria-5-2-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice que contar en la predicación lo que oyó en consejería ayuda a otros, si cambia el nombre. ¿Qué le respondes?",
              ideas: [
                { id: "nunca", peso: 50, negativa: true, texto: "Que nunca se usa una historia de consejería en una predicación, aunque se cambie el nombre.", formas: ["nunca (se|la|lo) (usa|use|usar|cuenta|cuente|contar|debe|puede|haga|hagas|hagan)", "nunca (use|uses|usen|usar|cuente|cuentes|cuenten|contar)", "no (se|la|lo) (debe|puede|usa|use|cuenta|cuente|haga|hagas)", "(no|ni|nunca) (usar|contar|usarla|contarla|usarlas|contarlas)", "no (use|uses|usen|cuente|cuentes|cuenten)", "ninguna historia"] },
                { id: "confianza", peso: 50, texto: "Que si la persona se reconoce, se rompe la confianza para siempre: nadie confía en un consejero que cuenta las historias de otros.", formas: ["se reconoce", "(puede|pueda|podria) (reconocer*|reconocerse)", "romp* (la|su) confianza", "se rompe", "para siempre", "nadie confia", "pierd* (la|su) confianza", "destru* (la|su) confianza"] },
              ],
              errores: [
                { id: "usar", texto: "Nunca se usa una historia de consejería en una predicación, aunque se cambie el nombre.", formas: ["(tiene|tienes) razon", "(si|se) puede (usar|contar)", "esta bien (usar|contar|usarla|contarla)", "no hay problema"], anula: "nunca" },
              ],
              modelo: "Le respondo que nunca se usa una historia de consejería en una predicación, aunque se cambie el nombre. Si la persona se reconoce, se rompe la confianza para siempre.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Los límites con el otro sexo
    "familia-consejeria-5-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué se han caído muchos ministerios, según la lección?", reverso: "Por una relación que empezó en la consejería.", apoyo: "Muchos ministerios se han caído por una relación que empezó en la consejería" },
              { frente: "¿Cuándo se ponen los límites con el otro sexo?", reverso: "Antes, cuando todo está bien, y no cuando ya hay un problema.", apoyo: "Por eso los límites se ponen antes, cuando todo está bien, y no cuando ya hay un problema" },
              { frente: "¿Qué hizo José cuando llegó la tentación?", reverso: "No se quedó a discutir: dejó su ropa y huyó.", apoyo: "José estaba solo en la casa cuando llegó la tentación, y no se quedó a discutir" },
              { frente: "¿Cómo trata la ley penal de Texas al ministro que se aprovecha de quien aconseja?", reverso: "Como agresión sexual, cuando se aprovecha de su dependencia emocional.", apoyo: "En Texas, la ley penal lo trata como agresión sexual cuando un ministro se aprovecha de la dependencia emocional de alguien que lo tiene como consejero espiritual" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué le pidió Pablo a Timoteo frente a la tentación?", reverso: "Que huyera, y no que la resistiera de cerca.", apoyo: "Pablo no le pidió a Timoteo que resistiera la tentación de cerca, sino que huyera" },
              { frente: "¿Qué pide cuidar también 1 Tesalonicenses 5:22?", reverso: "Lo que se ve: «Absteneos de toda especie de mal».", apoyo: "Y Pablo pide cuidar también lo que se ve" },
              { frente: "¿Qué hay que guardar sobre toda cosa, según Proverbios 4:23?", reverso: "El corazón, porque de él mana la vida.", apoyo: "Sobre toda cosa hay que guardar el corazón" },
              { frente: "Si un ministro lleva a quien aconseja a tener relaciones sexuales, ¿qué es?", reverso: "Un abuso de confianza y de poder, no una aventura.", apoyo: "es un abuso de confianza y de poder" },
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
            consigna: "José estaba solo en la casa cuando llegó la tentación. ¿Qué hizo? Toca las palabras que lo dicen.",
            texto: "él dejó su ropa en las manos de ella, y [[huyó y salió]]",
            apoyo: "José estaba solo en la casa cuando llegó la tentación, y no se quedó a discutir",
            ref: "Génesis 39:11-12",
            explica: "José no se quedó a discutir: «dejó su ropa en las manos de ella, y huyó y salió». Los límites se ponen antes de necesitarlos.",
          },
          {
            consigna: "Todo empieza adentro. ¿Qué hay que guardar sobre toda cosa? Toca las palabras que lo dicen.",
            texto: "Sobre toda cosa guardada, [[guarda tu corazón]]; Porque de él mana la vida",
            apoyo: "Sobre toda cosa hay que guardar el corazón",
            ref: "Proverbios 4:23",
            explica: "«Sobre toda cosa guardada, guarda tu corazón; Porque de él mana la vida»: todo empieza adentro, y por eso el consejero pone límites claros.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre por qué se ponen límites con el otro sexo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los límites con el otro sexo se ponen antes, cuando todo está bien.", verdad: true, explica: "Nadie piensa que le va a pasar: por eso los límites se ponen antes de necesitarlos.", apoyo: "Por eso los límites se ponen antes, cuando todo está bien, y no cuando ya hay un problema" },
              { texto: "Pablo le pidió a Timoteo que resistiera la tentación de cerca.", verdad: false, explica: "Le pidió que huyera: «Huye también de las pasiones juveniles».", apoyo: "Pablo no le pidió a Timoteo que resistiera la tentación de cerca, sino que huyera", ref: "2 Timoteo 2:22" },
              { texto: "Los límites se ponen cuando ya hay un problema en la consejería.", verdad: false, explica: "Los límites se ponen antes, cuando todo está bien, y no cuando ya hay un problema.", apoyo: "Los límites se ponen antes de necesitarlos" },
            ],
          },
          {
            consigna: "Sobre lo que nunca es una aventura: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Si un ministro lleva a quien aconseja a tener relaciones sexuales, es un abuso de confianza y de poder.", verdad: true, explica: "Eso no es una aventura ni un pecado entre dos adultos: es un abuso de confianza y de poder.", apoyo: "es un abuso de confianza y de poder" },
              { texto: "Una relación sexual entre un ministro y alguien que aconseja es solo un pecado entre dos adultos.", verdad: false, explica: "No es una aventura ni un pecado entre dos adultos: es un abuso de confianza y de poder.", apoyo: "eso no es una aventura ni un pecado entre dos adultos" },
              { texto: "En Texas, es agresión sexual que un ministro se aproveche de la dependencia emocional de quien lo tiene como consejero espiritual.", verdad: true, explica: "Así lo trata la ley penal de Texas (Código Penal, sección 22.011): que un ministro se aproveche de quien aconseja es un abuso, y un delito.", apoyo: "la ley penal lo trata como agresión sexual cuando un ministro se aprovecha de la dependencia emocional de alguien que lo tiene como consejero espiritual" },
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
            consigna: "¿Es una señal de un apego peligroso o es una regla que protege? Lleva cada frase a su grupo.",
            grupos: ["Señal de un apego peligroso", "Regla que protege"],
            frases: [
              { texto: "Las conversaciones se alargan y se vuelven personales", grupo: 0 },
              { texto: "La consejería pasa a los mensajes privados", grupo: 0 },
              { texto: "El aconsejado dice que nunca nadie lo había escuchado así", grupo: 0 },
              { texto: "El consejero se arregla de manera especial para las reuniones", grupo: 0 },
              { texto: "Aconsejar con una puerta con ventana u otra persona cerca", grupo: 1 },
              { texto: "Contarle al cónyuge con quién se aconseja, sin los detalles", grupo: 1 },
              { texto: "No escribirse mensajes personales de noche", grupo: 1 },
              { texto: "No tocar, salvo un saludo apropiado", grupo: 1 },
            ],
            apoyo: "Las conversaciones se alargan, se vuelven personales o pasan a los mensajes privados",
            explica: "Son señales de un apego peligroso que las conversaciones se alarguen o pasen a lo privado, que el aconsejado diga que nadie lo había escuchado así y que el consejero se arregle para las reuniones. Las reglas protegen: a la vista, con el cónyuge informado, sin mensajes de noche y sin tocar.",
          },
          {
            consigna: "Eres consejero. ¿Es una señal de un apego peligroso o es una regla que protege? Lleva cada frase a su grupo.",
            grupos: ["Señal de un apego peligroso", "Regla que protege"],
            frases: [
              { texto: "Esperas con ganas cada reunión con una hermana que aconsejas", grupo: 0 },
              { texto: "Una hermana te dice que solo tú la entiendes", grupo: 0 },
              { texto: "Le escondes a tu cónyuge cuánto duran tus reuniones", grupo: 0 },
              { texto: "Tus charlas de consejería ya siguen por mensajes privados", grupo: 0 },
              { texto: "Las reuniones largas y repetidas las haces con otro consejero", grupo: 1 },
              { texto: "Tu cónyuge sabe con quién aconsejas, sin los detalles", grupo: 1 },
              { texto: "Aconsejas con la puerta con ventana y otra persona cerca", grupo: 1 },
              { texto: "No hablas de tu propio matrimonio con quien aconsejas", grupo: 1 },
            ],
            apoyo: "El consejero empieza a esconderle algo de esas reuniones a su cónyuge",
            explica: "Esperar con ganas las reuniones, oír que solo tú la entiendes, esconderle algo al cónyuge o pasar a los mensajes privados son señales de un apego peligroso. Las reglas protegen: otro consejero en las reuniones largas, el cónyuge informado, la puerta con ventana y no hablar del propio matrimonio.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un compañero del equipo de consejería te dice: Ella me dijo que soy el único que la entiende, y yo ya espero con ganas los jueves.",
            pregunta: "¿Qué le dices?",
            opciones: [
              { texto: "Que son señales de un apego: que cambie el marco y rinda cuentas.", bien: true, explica: "Que el aconsejado diga que solo el consejero lo entiende y que el consejero espere con ganas esas reuniones son señales de un apego peligroso: se cambia el marco y se rinden cuentas." },
              { texto: "Que es un cumplido bonito, y que se nota que es un muy buen consejero.", explica: "Es una alerta, no un cumplido: se reconoce la señal sin halagarse." },
              { texto: "Que siga igual, pero que no le cuente a nadie lo que siente por ella.", explica: "Esconder lo que pasa es otra señal del apego: se cuenta al pastor o a otro líder, para rendir cuentas." },
              { texto: "Que deje de verla sin decirle nada, para no tener problemas después.", explica: "Se responde con respeto y con claridad, y se cambia el marco: que la consejería siga con una consejera, o con la esposa del consejero presente." },
            ],
            apoyo: "Cuando aparece la señal de un apego, se cambia el marco y se rinden cuentas",
            explica: "Las señales de un apego peligroso se reconocen sin halagarse: se responde con respeto y claridad, se cambia el marco y se rinden cuentas al pastor y al propio cónyuge.",
          },
          {
            caso: "Una consejera de la iglesia te escribe: El hermano que aconsejo me manda mensajes personales de noche, y ya no le cuento eso a mi esposo.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que son señales de un apego: que hable ya con el pastor y su esposo.", bien: true, explica: "Que la consejería pase a los mensajes privados y que se le esconda algo al cónyuge son señales de un apego peligroso: se rinden cuentas al pastor y al propio cónyuge." },
              { texto: "Que no pasa nada, porque ella sabe muy bien lo que está haciendo con él.", explica: "Nadie piensa que le va a pasar: por eso las señales de un apego se toman en serio." },
              { texto: "Que le conteste los mensajes más cortos, para no ser descortés con él.", explica: "No se escriben mensajes personales de noche ni fuera del propósito de la consejería." },
              { texto: "Que siga como hasta ahora, pero que borre los mensajes cada noche.", explica: "Esconderle algo de esas reuniones al cónyuge es una señal de un apego peligroso." },
            ],
            apoyo: "El consejero empieza a esconderle algo de esas reuniones a su cónyuge",
            explica: "Que las conversaciones pasen a los mensajes privados y que se le esconda algo al cónyuge son señales de un apego peligroso: se cuenta al pastor o a otro líder y al propio cónyuge, sin los detalles, y se cambia el marco.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "No aconsejar a solas a una persona del otro sexo en un lugar privado: una puerta con ventana, otra persona cerca o un consejero del mismo sexo",
            situacion: "Eres consejero de tu iglesia y estás casado. Mónica, una mujer casada, empezó a recibir consejería contigo por problemas en su matrimonio.",
            escenas: [
              {
                id: "e1",
                narra: "Mónica te pide que se reúnan en tu oficina con la puerta cerrada, para hablar con más libertad.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te reúnes con ella con la puerta con ventana y alguien cerca.", valor: 2, explica: "No se aconseja a solas a una persona del otro sexo en un lugar privado: una puerta con ventana, otra persona cerca o un consejero del mismo sexo.", siguiente: "e2" },
                  { texto: "Aceptas la puerta cerrada, porque tú sabes cuidarte muy bien.", valor: 0, explica: "Nadie piensa que le va a pasar: los límites se ponen antes, cuando todo está bien.", siguiente: "e1b" },
                  { texto: "Le propones verse en tu carro, donde nadie los va a interrumpir.", valor: 0, explica: "Un carro es un lugar privado: no se aconseja a solas a una persona del otro sexo en un lugar privado.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Después de esa reunión a solas, notas que la conversación se volvió muy personal.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Desde ahora la atiendes con la puerta con ventana y alguien cerca.", valor: 2, explica: "Que las conversaciones se vuelvan personales es una señal de un apego peligroso: se vuelve a las reglas que protegen.", siguiente: "e2" },
                  { texto: "Sigues así, porque una charla personal no le hace ningún daño a nadie.", valor: 0, explica: "Que las conversaciones se alarguen o se vuelvan personales es una señal de un apego peligroso.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En la siguiente reunión, Mónica te dice: Usted es el único hombre que me ha comprendido.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Ves la alerta y propones seguir con una consejera o con tu esposa.", valor: 2, explica: "Es una alerta, no un cumplido: se responde con respeto y claridad, y se cambia el marco." },
                  { texto: "Le agradeces el halago y le dices que tú también la comprendes bien.", valor: 0, explica: "Se reconoce la señal sin halagarse: es una alerta, no un cumplido." },
                  { texto: "Le dices que entonces les conviene verse más seguido y con más calma.", valor: 0, explica: "Ante la señal de un apego se cambia el marco y se rinden cuentas, no se alargan las reuniones." },
                ],
              },
              {
                id: "e3",
                narra: "Esa noche llegas a tu casa pensando en lo que te dijo Mónica.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Se lo cuentas al pastor y a tu esposa, sin dar detalles del caso.", valor: 2, explica: "Se le cuenta al pastor o a otro líder, para rendir cuentas, y al propio cónyuge, sin los detalles; y se revisa el propio corazón delante de Dios." },
                  { texto: "No le cuentas nada a nadie, para no hacer grande algo que es pequeño.", valor: 0, explica: "Esconderle algo de esas reuniones al cónyuge es una señal de un apego peligroso." },
                  { texto: "Se lo cuentas al pastor, pero a tu esposa no le dices ni una palabra.", valor: 1, explica: "Contárselo al pastor está bien, pero también se le cuenta al propio cónyuge, sin los detalles de la consejería." },
                ],
              },
            ],
          },
          {
            apoyo: "Las conversaciones largas y repetidas con alguien del otro sexo se hacen con el cónyuge o con otro consejero",
            situacion: "Eres consejera de tu iglesia y estás casada. Ricardo, un hombre casado, te pidió consejería porque está pasando por una crisis.",
            escenas: [
              {
                id: "e1",
                narra: "Ricardo necesita reunirse cada semana, y las conversaciones son largas.",
                pregunta: "¿Cómo organizas esas reuniones?",
                opciones: [
                  { texto: "Las tienes con tu esposo presente o con otro consejero.", valor: 2, explica: "Las conversaciones largas y repetidas con alguien del otro sexo se hacen con el cónyuge o con otro consejero." },
                  { texto: "Las tienes a solas en tu casa, para que él hable tranquilo.", valor: 0, explica: "No se aconseja a solas a una persona del otro sexo en un lugar privado." },
                  { texto: "Las tienes a solas en la iglesia, a la hora en que no hay nadie.", valor: 0, explica: "Sin nadie cerca, la iglesia también es un lugar privado: se aconseja con otra persona cerca o con el cónyuge presente." },
                ],
              },
              {
                id: "e2",
                narra: "Una noche, Ricardo te escribe: No puedo dormir. ¿Podemos seguir hablando por aquí?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que lo hablarán en la próxima reunión, y no sigues de noche.", valor: 2, explica: "No se escriben mensajes personales de noche ni fuera del propósito de la consejería." },
                  { texto: "Que sí, y siguen escribiéndose hasta que a él le dé sueño.", valor: 0, explica: "Que las conversaciones pasen a los mensajes privados es una señal de un apego peligroso." },
                  { texto: "Que sí, pero que borre los mensajes antes de que los vea su esposa.", valor: 0, explica: "No se escriben mensajes personales de noche ni fuera del propósito de la consejería, y esconder algo de esas conversaciones es una señal de un apego peligroso." },
                ],
              },
              {
                id: "e3",
                narra: "En una reunión, Ricardo te pregunta si tu matrimonio también tiene problemas.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "No hablas de tu matrimonio y vuelves a lo que él necesita.", valor: 2, explica: "No se habla de la propia vida íntima ni de los problemas del propio matrimonio con el aconsejado." },
                  { texto: "Le cuentas tus problemas, para que él se sienta acompañado.", valor: 0, explica: "No se habla de los problemas del propio matrimonio con el aconsejado." },
                  { texto: "Le cuentas un poco de tu vida íntima, para darle confianza.", valor: 0, explica: "No se habla de la propia vida íntima con el aconsejado." },
                ],
              },
              {
                id: "e4",
                narra: "Al despedirse, Ricardo quiere darte un abrazo largo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo despides con un saludo apropiado, sin el abrazo.", valor: 2, explica: "No se toca, salvo un saludo apropiado." },
                  { texto: "Aceptas el abrazo, porque él está pasando un mal momento.", valor: 0, explica: "No se toca, salvo un saludo apropiado: el límite se pone antes de necesitarlo." },
                  { texto: "Aceptas el abrazo, pero le pides que no se lo cuente a nadie.", valor: 0, explica: "No se toca, salvo un saludo apropiado, y esconder algo de esas reuniones es una señal de un apego." },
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
            apoyo: "Los límites se ponen antes de necesitarlos",
            ref: "Proverbios 4:23",
            clave: {
              id: "pr-familia-consejeria-5-3-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el consejero pone límites claros con el otro sexo, y cuándo los pone?",
              ideas: [
                { id: "corazon", peso: 35, texto: "Porque todo empieza adentro: sobre toda cosa hay que guardar el corazón, y huir de la tentación, como José.", formas: ["guard* (el|tu|su|mi|nuestro) corazon", "corazon", "huy*", "huir", "jose", "tentacion*"] },
                { id: "caidas", peso: 30, texto: "Porque muchos ministerios se han caído por una relación que empezó en la consejería.", formas: ["ministerios", "se han caido", "caid*", "nadie (piensa|cree)", "le (puede|va) pasar"] },
                { id: "antes", peso: 35, texto: "Los límites se ponen antes, cuando todo está bien, y no cuando ya hay un problema.", formas: ["(ponen|pone|poner|pongo|ponemos|ponerlos) antes", "antes de (necesitarlos|necesitarlas|tener|cualquier)", "antes de que (haya|ocurra|aparezca|exista)", "antes de un problema", "desde antes", "todo esta bien", "de antemano"] },
              ],
              errores: [
                { id: "despues", texto: "Los límites se ponen antes, cuando todo está bien, y no cuando ya hay un problema.", formas: ["(ponen|pone|pongo|ponemos|poner) despues", "cuando ya (hay|haya|aparece|paso)", "cuando (aparece|aparezca|hay|haya) (un|el) problema"], anula: "antes" },
              ],
              modelo: "Porque todo empieza adentro: hay que guardar el corazón y huir de la tentación, como José. Muchos ministerios se han caído por una relación que empezó en la consejería. Por eso los límites se ponen antes, cuando todo está bien.",
            },
          },
          {
            apoyo: "Nadie piensa que le va a pasar",
            ref: "Génesis 39:11-12",
            clave: {
              id: "pr-familia-consejeria-5-3-a7-2",
              tipo: "corta",
              pregunta: "Un consejero dice: A mí no me va a pasar, no necesito reglas con el otro sexo. ¿Qué le respondes?",
              ideas: [
                { id: "nadie", peso: 35, texto: "Que nadie piensa que le va a pasar, y muchos ministerios se han caído por una relación que empezó en la consejería.", formas: ["nadie (piensa|cree)", "ministerios", "se han caido", "caid*", "caer", "a (cualquiera|todos)"] },
                { id: "antes", peso: 35, texto: "Que los límites se ponen antes de necesitarlos, cuando todo está bien.", formas: ["(ponen|pone|poner|pongo|ponemos|ponerlos|ponga) antes", "antes de (necesitarlos|necesitarlas|tener|cualquier)", "antes de que (haya|ocurra|aparezca|exista)", "antes de un problema", "desde antes", "todo esta bien", "de antemano"] },
                { id: "huir", peso: 30, texto: "Que José huyó cuando llegó la tentación: hay que guardar el corazón.", formas: ["huy*", "huir", "jose", "de cerca", "guard* (el|tu|su) corazon", "corazon"] },
              ],
              errores: [
                { id: "razon", texto: "Nadie piensa que le va a pasar: todos necesitan límites claros.", formas: ["(tiene|tienes) razon", "(ponen|pone|pongo|ponemos|poner|ponga) despues", "cuando ya (hay|haya|aparece|paso|pase)", "cuando (aparece|aparezca|hay|haya) (un|el) problema", "cuando (le|me|nos|te) (pase|pasa|ocurra)"], anula: "antes" },
              ],
              modelo: "Le respondo que nadie piensa que le va a pasar, y muchos ministerios se han caído así. Los límites se ponen antes de necesitarlos, cuando todo está bien. José no se quedó a discutir: huyó.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. El poder del consejero y la política de consejería
    "familia-consejeria-5-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cómo llega el que viene a pedir consejo?", reverso: "Herido, y confía.", apoyo: "El que viene a pedir consejo llega herido y confía" },
              { frente: "¿Qué le da al consejero la confianza del que llega herido?", reverso: "Un poder grande sobre su vida.", apoyo: "Eso le da al consejero un poder grande sobre su vida" },
              { frente: "Según Jesús, ¿para qué es el poder del consejero?", reverso: "Para servir, nunca para dominar.", apoyo: "Jesús enseñó que ese poder es para servir, nunca para dominar" },
              { frente: "¿A quiénes protege una política de consejería escrita?", reverso: "A todos.", apoyo: "Una política escrita protege a todos" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿A qué pastores reprendió Dios en Ezequiel 34:4?", reverso: "A los que se servían de las ovejas y las dominaban con dureza.", apoyo: "Dios reprendió a los pastores que se servían de las ovejas" },
              { frente: "¿Cuándo hay una relación doble?", reverso: "Cuando el consejero es también el jefe, el socio o el prestamista del aconsejado.", apoyo: "Hay una relación doble cuando el consejero tiene otra relación con el aconsejado: es su jefe, su socio, su prestamista o algo más" },
              { frente: "¿Qué hacen las relaciones dobles?", reverso: "Mezclan intereses y pueden hacer daño.", apoyo: "Esas relaciones mezclan intereses y pueden hacer daño" },
              { frente: "¿Cómo servía Pablo, según 2 Corintios 4:2?", reverso: "A la luz: renunciaba a lo oculto y no andaba con astucia.", apoyo: "Pablo, en cambio, servía a la luz" },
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
            consigna: "Jesús comparó el poder entre los suyos con el del mundo. ¿Qué será el que quiera hacerse grande? Toca las palabras que lo dicen.",
            texto: "entre vosotros no será así, sino que el que quiera hacerse grande entre vosotros será [[vuestro servidor]]",
            apoyo: "Jesús enseñó que ese poder es para servir, nunca para dominar",
            ref: "Mateo 20:25-26",
            explica: "Los gobernantes de las naciones se enseñorean de ellas, pero entre los suyos «el que quiera hacerse grande entre vosotros será vuestro servidor»: el poder del consejero es para servir.",
          },
          {
            consigna: "Dios reprendió a los pastores que se servían de las ovejas. ¿Cómo se habían enseñoreado de ellas? Toca las palabras que lo dicen.",
            texto: "sino que os habéis enseñoreado de ellas [[con dureza y con violencia]]",
            apoyo: "Dios reprendió a los pastores que se servían de las ovejas",
            ref: "Ezequiel 34:4",
            explica: "Dios les dijo: «No fortalecisteis las débiles, ni curasteis la enferma», «sino que os habéis enseñoreado de ellas con dureza y con violencia». Así se abusa del poder sobre los débiles.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo llega el que pide consejo y qué recibe el consejero.",
            texto: "El que viene a pedir consejo llega [[herido]] y [[confía]]: eso le da al consejero un [[poder]] grande, que es para servir.",
            distractores: ["feliz", "manda", "miedo"],
            errores: {
              feliz: "El que viene a pedir consejo llega herido.",
              manda: "El que llega herido confía, y por eso el consejero tiene un poder grande sobre su vida.",
              miedo: "La confianza del que llega herido le da al consejero un poder grande sobre su vida.",
            },
            apoyo: "El que viene a pedir consejo llega herido y confía",
            explica: "El que viene a pedir consejo llega herido y confía: eso le da al consejero un poder grande sobre su vida, y Jesús enseñó que ese poder es para servir, nunca para dominar.",
          },
          {
            consigna: "Completa lo que enseña la lección sobre las relaciones dobles.",
            texto: "Las relaciones dobles mezclan [[intereses]] y pueden hacer [[daño]]: lo sano es [[evitarlas]] y, si no se puede, pasar la consejería a otro.",
            distractores: ["oraciones", "bien", "buscarlas"],
            errores: {
              oraciones: "Las relaciones dobles mezclan intereses: el consejero es también el jefe, el socio o el prestamista.",
              bien: "Las relaciones dobles pueden hacer daño.",
              buscarlas: "Lo sano es evitarlas y, si no se puede, pasar la consejería a otro.",
            },
            apoyo: "Esas relaciones mezclan intereses y pueden hacer daño",
            explica: "Hay una relación doble cuando el consejero es también el jefe, el socio o el prestamista del aconsejado: mezcla intereses y puede hacer daño, y lo sano es evitarla o pasar la consejería a otro.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es consejería que libera o que controla? Lleva cada frase a su grupo.",
            grupos: ["La consejería que libera", "La consejería que controla"],
            frases: [
              { texto: "Ayuda a la persona a decidir delante de Dios", grupo: 0 },
              { texto: "Usa la Biblia para sanar", grupo: 0 },
              { texto: "Anima a tener otras amistades y otros consejeros", grupo: 0 },
              { texto: "Se deja corregir y rinde cuentas", grupo: 0 },
              { texto: "Decide por la persona", grupo: 1 },
              { texto: "Usa la Biblia para callar o para culpar", grupo: 1 },
              { texto: "Aísla y crea dependencia", grupo: 1 },
              { texto: "Pide dinero, favores o lealtad", grupo: 1 },
            ],
            apoyo: "Libera: ayuda a la persona a decidir delante de Dios. Controla: decide por ella",
            explica: "La consejería que libera ayuda a decidir delante de Dios, usa la Biblia para sanar, anima a tener otras amistades y rinde cuentas; la que controla decide por el otro, usa la Biblia para callar o culpar, aísla y pide dinero, favores o lealtad.",
          },
          {
            consigna: "Lo que dice un consejero, ¿libera o controla? Lleva cada frase a su grupo.",
            grupos: ["La consejería que libera", "La consejería que controla"],
            frases: [
              { texto: "Oremos para que tú decidas qué hacer delante de Dios", grupo: 0 },
              { texto: "Te animo a hablar también con otros hermanos maduros", grupo: 0 },
              { texto: "Puedes preguntarle al pastor cómo te aconsejo", grupo: 0 },
              { texto: "No te cobro nada: esto es un servicio", grupo: 0 },
              { texto: "Haz lo que yo te digo y no preguntes", grupo: 1 },
              { texto: "Solo yo te entiendo; no necesitas a nadie más", grupo: 1 },
              { texto: "Con este versículo te callas y no te quejas más", grupo: 1 },
              { texto: "Si te ayudo, después me debes un favor", grupo: 1 },
            ],
            apoyo: "Libera: no pide nada a cambio. Controla: pide dinero, favores o lealtad",
            explica: "Libera la consejería que ayuda a decidir delante de Dios, anima a buscar otros consejeros, rinde cuentas y no pide nada a cambio; controla la que decide por el otro, aísla, usa la Biblia para callar y pide favores.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana te dice: Mi consejero decide todo por mí, no me deja hablar con nadie más y ahora me pide que le sea leal.",
            pregunta: "Eres líder de la iglesia. ¿Qué haces?",
            opciones: [
              { texto: "La escuchas, la proteges y no encubres lo que te cuenta.", bien: true, explica: "Así lo pide la lección: la iglesia escucha, protege a la persona y no encubre el abuso; y si es un delito, lo reporta a las autoridades." },
              { texto: "Le dices que obedezca, porque su consejero sabe lo que le conviene.", explica: "Decidir por la persona, aislarla y pedirle lealtad es consejería que controla." },
              { texto: "Le pides que no lo cuente, para cuidar el buen nombre del consejero.", explica: "La iglesia no encubre el abuso de un consejero: escucha y protege a la persona." },
              { texto: "Le dices que busque otro consejero, y tú ya no haces nada más.", explica: "Cuando alguien denuncia a un consejero, la iglesia lo escucha y protege a la persona; no basta con mandarla a otro lado." },
            ],
            apoyo: "Si alguien denuncia un abuso de un consejero o de un líder, la iglesia lo escucha, protege a la persona, no lo encubre y, si es un delito, lo reporta a las autoridades",
            explica: "Decidir por ella, aislarla y pedirle lealtad es consejería que controla. Cuando alguien denuncia el abuso de un consejero, la iglesia lo escucha, protege a la persona, no lo encubre y, si es un delito, lo reporta a las autoridades.",
          },
          {
            caso: "Un consejero nuevo te dice: Voy a cobrar un poco por cada reunión de consejería; así la gente la valora más.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la consejería de la iglesia es sin cobro: no pide nada a cambio.", bien: true, explica: "La política pide consejería sin cobro y sin relaciones dobles, y la que libera no pide nada a cambio." },
              { texto: "Que está bien, siempre que cobre menos que un profesional con licencia.", explica: "La política de consejería de la iglesia pide que sea sin cobro." },
              { texto: "Que cobre solo a los que vienen a la consejería más de una sola vez.", explica: "La consejería de la iglesia es sin cobro, para todos." },
              { texto: "Que en vez de cobrar dinero, les pida que le hagan favores en su casa.", explica: "Pedir dinero, favores o lealtad es propio de la consejería que controla." },
            ],
            apoyo: "Paso 4, sin cobro y sin relaciones dobles",
            explica: "La política de consejería pide que sea sin cobro y sin relaciones dobles, y la consejería que libera no pide nada a cambio: ni dinero, ni favores, ni lealtad.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Una política escrita protege a todos",
            titulo: "La política de consejería de tu iglesia",
            relato: [
              "Tu pastor te pidió escribir la política de consejería de la iglesia. Hasta ahora, cada uno aconseja como puede, donde puede y a quien quiere.",
              "Vas a proponer, paso a paso, lo que debe decir la política.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Quién podrá aconsejar en la iglesia?",
                opciones: [
                  { texto: "Los preparados y aprobados por los pastores, con antecedentes revisados.", bien: true, explica: "Quién aconseja: personas preparadas y aprobadas por los pastores, con sus antecedentes revisados." },
                  { texto: "Cualquier hermano que quiera ayudar, sin revisar nada, para que haya muchos.", explica: "La política pide personas preparadas y aprobadas por los pastores, con sus antecedentes revisados." },
                  { texto: "Solo los que llevan muchos años en la iglesia, aunque no estén preparados.", explica: "No basta con los años: se pide gente preparada y aprobada por los pastores, con sus antecedentes revisados." },
                ],
                apoyo: "Paso 1, quién aconseja: personas preparadas y aprobadas por los pastores, con sus antecedentes revisados",
                explica: "La política dice primero quién aconseja: personas preparadas y aprobadas por los pastores, con sus antecedentes revisados.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Dónde y cuándo se dará la consejería?",
                opciones: [
                  { texto: "En la iglesia, en horarios conocidos y con las reglas con el otro sexo.", bien: true, explica: "Dónde y cuándo: en la iglesia, en horarios conocidos y con las reglas de los límites con el otro sexo." },
                  { texto: "Donde cada consejero quiera y a cualquier hora, para darles más libertad.", explica: "La política pide la iglesia, horarios conocidos y las reglas de los límites con el otro sexo." },
                  { texto: "En la casa del consejero, de noche, cuando todos ya se fueron a dormir.", explica: "La consejería se da en la iglesia, en horarios conocidos y con las reglas de los límites con el otro sexo." },
                ],
                apoyo: "Paso 2, dónde y cuándo: en la iglesia, en horarios conocidos y con las reglas de los límites con el otro sexo",
                explica: "La política pide aconsejar en la iglesia, en horarios conocidos y con las reglas de los límites con el otro sexo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué dirá la política sobre los casos que pasan los límites del consejero?",
                opciones: [
                  { texto: "Cuándo derivar, con la lista de profesionales y de recursos.", bien: true, explica: "La política dice cuándo derivar, con la lista de profesionales y de recursos." },
                  { texto: "Que el consejero se queda con todos sus casos, pase lo que pase.", explica: "La política dice cuándo derivar, con la lista de profesionales y de recursos." },
                  { texto: "Que cada consejero busque en internet a quien pueda atender el caso.", explica: "La política lleva su propia lista de profesionales y de recursos para derivar." },
                ],
                apoyo: "Paso 5, cuándo derivar, con la lista de profesionales y de recursos",
                explica: "Una buena política dice cuándo derivar, con la lista de profesionales y de recursos.",
              },
              {
                tipo: "situacion",
                pregunta: "Una hermana pregunta qué podrá hacer si un consejero la trata mal. ¿Qué incluye la política?",
                opciones: [
                  { texto: "Ante quién presentar una queja, y que se atiende sin represalias.", bien: true, explica: "La política dice cómo presentar una queja: ante quién, y que se atiende sin represalias." },
                  { texto: "Que las quejas se hablan solo con el mismo consejero, a solas con él.", explica: "La política dice ante quién se presenta una queja, y que se atiende sin represalias." },
                  { texto: "Que no se reciben quejas, para cuidar el buen nombre del ministerio.", explica: "Una política que protege a todos dice cómo presentar una queja y que se atiende sin represalias." },
                ],
                apoyo: "Paso 6, cómo presentar una queja: ante quién, y que se atiende sin represalias",
                explica: "La política dice cómo presentar una queja: ante quién, y que se atiende sin represalias.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, la confidencialidad y sus límites, por escrito y explicados al empezar",
                clave: {
                  id: "pr-familia-consejeria-5-4-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué otras partes le faltan a tu política para que proteja a todos?",
                  ideas: [
                    { id: "confidencialidad", peso: 34, texto: "La confidencialidad y sus límites, por escrito y explicados al empezar.", formas: ["confidencial*", "por escrito", "al empezar", "sus limites"] },
                    { id: "cobro", peso: 33, negativa: true, texto: "Sin cobro y sin relaciones dobles.", formas: ["(sin|no) (cobro|cobrar|cobra|cobrara)", "relacion* doble*", "sin relaciones"] },
                    { id: "revision", peso: 33, texto: "La revisión de la política cada año.", formas: ["revis*", "cada ano", "todos los anos", "al ano", "anual*"] },
                  ],
                  errores: [
                    { id: "cobrar", texto: "La política pide consejería sin cobro y sin relaciones dobles.", formas: ["(se|puede|pueden|deben|debe) cobr*", "(pueda|puede|pueden|tener|tenga|haya|haber|con) relacion*"], anula: "cobro" },
                  ],
                  modelo: "Le faltan la confidencialidad y sus límites, por escrito y explicados al empezar; que la consejería sea sin cobro y sin relaciones dobles; y la revisión de la política cada año.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 7, la revisión de la política cada año",
            titulo: "Una política que nadie leía",
            relato: [
              "Tu iglesia escribió su política de consejería hace tres años, pero nadie la ha vuelto a leer.",
              "El pastor te pide revisar cómo se está aconsejando y proponer cambios.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Un hermano que llegó hace poco quiere empezar a aconsejar mañana. ¿Qué dice la política?",
                opciones: [
                  { texto: "Que primero se prepare, lo aprueben y se revisen sus antecedentes.", bien: true, explica: "Aconsejan personas preparadas y aprobadas por los pastores, con sus antecedentes revisados." },
                  { texto: "Que empiece mañana mismo, porque hacen falta consejeros en la iglesia.", explica: "Antes de aconsejar, se prepara, lo aprueban los pastores y se revisan sus antecedentes." },
                  { texto: "Que empiece con los casos más fáciles, y que después lo apruebe el pastor.", explica: "La aprobación de los pastores va antes, no después: con sus antecedentes revisados." },
                ],
                apoyo: "Paso 1, quién aconseja: personas preparadas y aprobadas por los pastores, con sus antecedentes revisados",
                explica: "Quien aconseja está preparado y aprobado por los pastores, con sus antecedentes revisados.",
              },
              {
                tipo: "situacion",
                pregunta: "Un consejero atiende en un café, de noche y a solas, a una persona del otro sexo. ¿Qué propones?",
                opciones: [
                  { texto: "Que aconseje en la iglesia, en horarios conocidos y con las reglas.", bien: true, explica: "La consejería se da en la iglesia, en horarios conocidos y con las reglas de los límites con el otro sexo." },
                  { texto: "Que siga así, porque en un café hay más confianza y nadie los molesta.", explica: "La política pide la iglesia, horarios conocidos y las reglas de los límites con el otro sexo." },
                  { texto: "Que siga en el café, pero que no se lo cuente a nadie para evitar comentarios.", explica: "Esconder las reuniones va contra las reglas: en la iglesia, en horarios conocidos y con los límites con el otro sexo." },
                ],
                apoyo: "Paso 2, dónde y cuándo: en la iglesia, en horarios conocidos y con las reglas de los límites con el otro sexo",
                explica: "La política pide aconsejar en la iglesia, en horarios conocidos y con las reglas de los límites con el otro sexo.",
              },
              {
                tipo: "situacion",
                pregunta: "Una joven quiere quejarse de un consejero, pero teme que la saquen del coro. ¿Qué le asegura la política?",
                opciones: [
                  { texto: "Ante quién presentar su queja, y que se atiende sin represalias.", bien: true, explica: "La política dice cómo presentar una queja: ante quién, y que se atiende sin represalias." },
                  { texto: "Que mejor no se queje, porque las quejas siempre traen problemas.", explica: "La política protege a todos: dice ante quién presentar una queja y que se atiende sin represalias." },
                  { texto: "Que hable primero a solas con ese consejero, y que lo arreglen entre ellos.", explica: "La política dice ante quién se presenta una queja, y que se atiende sin represalias." },
                ],
                apoyo: "Paso 6, cómo presentar una queja: ante quién, y que se atiende sin represalias",
                explica: "Una queja se presenta ante quien dice la política, y se atiende sin represalias.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le falta a una política escrita hace tres años y nunca revisada?",
                opciones: [
                  { texto: "Revisarla cada año, como pide la política misma.", bien: true, explica: "La política se revisa cada año." },
                  { texto: "Nada: una política bien escrita ya no necesita ningún cambio.", explica: "Una buena política incluye su revisión cada año." },
                  { texto: "Guardarla en un cajón, para que nadie la discuta más en la iglesia.", explica: "La política se revisa cada año, para que siga protegiendo a todos." },
                ],
                apoyo: "Paso 7, la revisión de la política cada año",
                explica: "La política de consejería se revisa cada año.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, la confidencialidad y sus límites, por escrito y explicados al empezar",
                clave: {
                  id: "pr-familia-consejeria-5-4-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué dirá la política sobre la confidencialidad, y cuándo se explica?",
                  ideas: [
                    { id: "escrito", peso: 35, texto: "La confidencialidad y sus límites van por escrito.", formas: ["por escrito", "escrit*"] },
                    { id: "empezar", peso: 35, texto: "Se explican al empezar la consejería.", formas: ["al (empezar|comenzar|principio|inicio)", "desde el (principio|inicio|comienzo)", "primera (reunion|vez|cita)", "antes de empezar"] },
                    { id: "limites", peso: 30, texto: "Tiene límites: el peligro para una vida, el abuso y la orden de un juez.", formas: ["limites", "excepcion*", "peligro", "abus*", "juez"] },
                  ],
                  modelo: "La política tendrá por escrito la confidencialidad y sus límites, como el peligro para una vida, el abuso o la orden de un juez, y se explicarán al empezar la consejería.",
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
            apoyo: "La consejería que libera ayuda a decidir delante de Dios, no aísla, rinde cuentas y no pide nada a cambio",
            ref: "1 Pedro 5:2-3",
            clave: {
              id: "pr-familia-consejeria-5-4-a7-1",
              tipo: "corta",
              pregunta: "¿En qué se diferencia la consejería que libera de la que controla?",
              ideas: [
                { id: "libera", peso: 50, texto: "La que libera ayuda a decidir delante de Dios, usa la Biblia para sanar, rinde cuentas y no pide nada a cambio.", formas: ["decid* delante de dios", "ayuda* a decidir", "para sanar", "rinde* cuentas", "rendir cuentas", "deja* corregir", "otras amistades", "otros consejeros", "nada a cambio"] },
                { id: "controla", peso: 50, texto: "La que controla decide por el otro, usa la Biblia para callar o culpar, aísla y pide dinero, favores o lealtad.", formas: ["decide* por (el|ella|la|otro|los|las)", "para callar", "para culpar", "aisla*", "crea* dependencia", "dependencia", "favores", "lealtad", "pide* dinero"] },
              ],
              errores: [
                { id: "libera-decide", texto: "La consejería que libera no decide por la persona: la ayuda a decidir delante de Dios.", formas: ["libera decide* por", "libera aisla*"], anula: "libera" },
                { id: "controla-sana", texto: "La consejería que controla decide por el otro y usa la Biblia para callar o culpar.", formas: ["controla ayuda* a decidir", "controla (deja|deje|anima*) decid*", "controla rinde* cuentas"], anula: "controla" },
              ],
              modelo: "La que libera ayuda a la persona a decidir delante de Dios, usa la Biblia para sanar y rinde cuentas. La que controla decide por ella, usa la Biblia para callar, aísla y pide favores o lealtad.",
            },
          },
          {
            apoyo: "la que controla decide por el otro y usa la Biblia para callar",
            clave: {
              id: "pr-familia-consejeria-5-4-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que su consejero lo ayuda mucho, pero que no lo deja hablar con nadie más y le pide lealtad. ¿Qué le explicas?",
              ideas: [
                { id: "controla", peso: 50, texto: "Que esa consejería controla: aísla, crea dependencia y pide lealtad.", formas: ["control*", "aisla*", "crea* dependencia", "dependencia"] },
                { id: "libera", peso: 50, texto: "Que la consejería que libera anima a tener otras amistades y otros consejeros, rinde cuentas y no pide nada a cambio.", formas: ["(la|una|consejeria) que libera", "libera (anima|ayuda|deja|acompana)", "otras amistades", "otros consejeros", "rinde* cuentas", "nada a cambio", "decid* delante de dios"] },
              ],
              modelo: "Le explico que esa consejería controla: lo aísla y crea dependencia. La consejería que libera lo anima a tener otras amistades y otros consejeros, rinde cuentas y no pide nada a cambio.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Derivar y trabajar en red
    "familia-consejeria-5-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hizo el buen samaritano después de curar al herido?", reverso: "Lo llevó al mesón y pagó para que lo cuidaran.", apoyo: "El buen samaritano curó al herido y, después, lo llevó al mesón y pagó para que lo cuidaran" },
              { frente: "Según Proverbios 15:22, ¿dónde se afirman los pensamientos?", reverso: "En la multitud de consejeros.", apoyo: "en la multitud de consejeros se afirman los planes" },
              { frente: "¿Qué le enseñó Jetró a Moisés?", reverso: "A repartir la carga: nadie puede atenderlo todo solo.", apoyo: "Jetró le enseñó a Moisés a repartir la carga" },
              { frente: "¿Qué es trabajar en red?", reverso: "No es debilidad: es sabiduría.", apoyo: "Trabajar en red no es debilidad: es sabiduría" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué riesgo pide derivar a un profesional?", reverso: "El riesgo de suicidio o de hacerle daño a otro.", apoyo: "Cuando hay riesgo de suicidio o de hacerle daño a otro" },
              { frente: "¿Qué señales de una enfermedad mental piden derivar?", reverso: "Una depresión grave, crisis de ansiedad, o ver o escuchar cosas que no están.", apoyo: "Cuando hay señales de una enfermedad mental: una depresión grave, crisis de ansiedad, o ver o escuchar cosas que no están" },
              { frente: "¿Qué clase de adicción pide derivar?", reverso: "La que necesita tratamiento médico.", apoyo: "Cuando hay una adicción que necesita tratamiento médico" },
              { frente: "Si después de varias conversaciones no hay avance, ¿qué se hace?", reverso: "Se deriva: el caso supera al consejero.", apoyo: "Cuando, después de varias conversaciones, no hay avance, o el caso supera al consejero" },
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
            caso: "Una consejera de la iglesia te dice: Hace seis meses que me reúno con una hermana por su enojo, y nada cambia; pero si la derivo, va a sentir que la abandono.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que la derive: no hay avance, y derivar no es abandonar.", bien: true, explica: "Se deriva cuando, después de varias conversaciones, no hay avance; y derivar no es abandonar." },
              { texto: "Que siga sola con ella otros seis meses, a ver si por fin cambia.", explica: "Después de varias conversaciones sin avance, se deriva: el caso supera a la consejera." },
              { texto: "Que deje de verla, porque ya hizo todo lo que podía por ella.", explica: "Derivar no es abandonar: se busca a otros que puedan hacer lo que falta y se sigue al lado de la persona." },
              { texto: "Que le diga que su enojo no tiene arreglo y que ore un poco más.", explica: "Cuando no hay avance se deriva a quien pueda ayudar mejor, y se sigue acompañando." },
            ],
            apoyo: "Cuando, después de varias conversaciones, no hay avance, o el caso supera al consejero",
            explica: "Se deriva cuando, después de varias conversaciones, no hay avance, o el caso supera al consejero. Y derivar no es abandonar.",
          },
          {
            caso: "Una madre de tu célula te dice: Mi hijo dice que escucha voces que nadie más oye. ¿Lo traigo para que lo aconsejes tú?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que es una señal de enfermedad mental: lo derivan a un profesional.", bien: true, explica: "Ver o escuchar cosas que no están es una señal de una enfermedad mental: se deriva a un profesional, y se sigue acompañando." },
              { texto: "Que sí, que con unas reuniones contigo se le van a quitar las voces.", explica: "Escuchar cosas que no están es una señal de una enfermedad mental: pide derivar a un profesional." },
              { texto: "Que no se preocupe, porque eso le pasa a cualquier joven de su edad.", explica: "Ver o escuchar cosas que no están es una señal de una enfermedad mental, y pide derivar." },
              { texto: "Que solo lo lleve a orar al altar, y que no lo lleve al médico por eso.", explica: "Se ora por él, y también se deriva: las señales de una enfermedad mental piden un profesional." },
            ],
            apoyo: "Cuando hay señales de una enfermedad mental: una depresión grave, crisis de ansiedad, o ver o escuchar cosas que no están",
            explica: "Ver o escuchar cosas que no están es una señal de una enfermedad mental: se deriva a un profesional, y derivar no es abandonar.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre cuándo derivar tiene un error. Tócala.",
            frases: [
              "Se deriva cuando hay riesgo de suicidio o de hacerle daño a otro.",
              "Se deriva cuando hay una adicción que necesita tratamiento médico.",
              "Un trauma profundo, como un abuso sexual, se atiende solo en la consejería.",
              "Se deriva cuando hace falta un abogado, un médico o un servicio social.",
            ],
            malo: 2,
            correccion: "Se deriva cuando hay un trauma profundo, como un abuso sexual.",
            apoyo: "Cuando hay un trauma profundo, como un abuso sexual",
            explica: "Un trauma profundo, como un abuso sexual, pide derivar a un profesional; el consejero sigue acompañando.",
          },
          {
            consigna: "Una de estas frases sobre las señales para derivar tiene un error. Tócala.",
            frases: [
              "Ver o escuchar cosas que no están es una señal de una enfermedad mental.",
              "Una crisis de ansiedad se atiende siempre solo con consejería pastoral.",
              "Si después de varias conversaciones no hay avance, conviene derivar.",
              "Cuando el caso supera al consejero, es tiempo de derivar.",
            ],
            malo: 1,
            correccion: "Las crisis de ansiedad son una señal de una enfermedad mental: piden derivar a un profesional.",
            apoyo: "Se deriva ante el riesgo, la enfermedad mental, la adicción, el trauma profundo o la falta de avance",
            explica: "Las crisis de ansiedad, la depresión grave o ver o escuchar cosas que no están son señales de una enfermedad mental: piden derivar.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada línea de la lista de recursos con su número.",
            pares: [
              ["SAMHSA", "1-800-662-4357"],
              ["La Línea Nacional sobre la Violencia Doméstica", "1-800-799-7233"],
              ["La línea de reportes de abuso de Texas", "1-800-252-5400"],
              ["Los números de emergencia", "El 911 y la línea 988"],
            ],
            apoyo: "Las líneas de ayuda: SAMHSA (1-800-662-4357), la Línea Nacional sobre la Violencia Doméstica (1-800-799-7233) y la línea de reportes de abuso de Texas (1-800-252-5400)",
            explica: "La lista de recursos lleva los números de emergencia, el 911 y la línea 988, y las líneas de ayuda: SAMHSA (1-800-662-4357), la Línea Nacional sobre la Violencia Doméstica (1-800-799-7233) y la línea de reportes de abuso de Texas (1-800-252-5400).",
          },
          {
            consigna: "¿Qué recurso de la lista corresponde a cada necesidad? Une cada necesidad con su recurso.",
            pares: [
              ["Un asunto de inmigración", "Un abogado con licencia o un representante acreditado"],
              ["Una familia sin comida ni vivienda", "Los servicios sociales de la zona"],
              ["Una mujer que sufre violencia en su casa", "La Línea Nacional sobre la Violencia Doméstica"],
              ["Un niño que sufre abuso en Texas", "La línea de reportes de abuso de Texas"],
              ["Un matrimonio que necesita terapia", "Un terapeuta matrimonial y familiar de confianza"],
            ],
            apoyo: "Abogados con licencia y representantes acreditados para los asuntos de inmigración",
            explica: "Para la inmigración, abogados con licencia o representantes acreditados; para la comida y la vivienda, los servicios sociales; para la violencia en el hogar, la Línea Nacional sobre la Violencia Doméstica; para el abuso de un niño, la línea de reportes de abuso de Texas; y para el matrimonio, terapeutas matrimoniales y familiares de confianza.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa qué profesionales lleva la lista de recursos de la iglesia.",
            texto: "La lista lleva profesionales de [[confianza]] que respeten la fe, de preferencia que atiendan en [[español]], y abogados con [[licencia]] para los asuntos de inmigración.",
            distractores: ["moda", "inglés", "deudas"],
            errores: {
              moda: "La lista lleva profesionales de confianza que respeten la fe.",
              "inglés": "De preferencia, profesionales que atiendan en español.",
              deudas: "Para la inmigración, la lista lleva abogados con licencia y representantes acreditados.",
            },
            apoyo: "Profesionales de confianza que respeten la fe: médicos, psicólogos, terapeutas matrimoniales y familiares, y consejeros con licencia, de preferencia que atiendan en español",
            explica: "La lista lleva profesionales de confianza que respeten la fe, de preferencia que atiendan en español, y abogados con licencia y representantes acreditados para los asuntos de inmigración.",
          },
          {
            consigna: "Completa qué servicios lleva la lista de recursos de la iglesia.",
            texto: "La lista de recursos de la iglesia incluye los servicios [[sociales]] de la zona: [[comida]], [[vivienda]] y ayuda para las familias.",
            distractores: ["secretos", "lujos", "fiestas"],
            errores: {
              secretos: "Son los servicios sociales de la zona.",
              lujos: "Los servicios sociales dan comida, vivienda y ayuda para las familias.",
              fiestas: "Los servicios sociales de la zona ayudan con la vivienda.",
            },
            apoyo: "Los servicios sociales de la zona: comida, vivienda y ayuda para las familias",
            explica: "La lista de recursos lleva también los servicios sociales de la zona, para la comida, la vivienda y la ayuda a las familias.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "deriva sin abandonar: con permiso, con nombres concretos y siguiendo al lado de la persona",
            titulo: "Derivar sin abandonar a Esteban",
            relato: [
              "Eres consejero de la iglesia. Esteban, un joven que recibe consejería contigo, te cuenta que sufrió abuso sexual cuando era niño.",
              "Te dice que tiene pesadillas cada noche y que nunca se lo había contado a nadie.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Le agradeces su confianza y le crees.", bien: true, explica: "Lo primero es agradecerle su confianza y creerle." },
                  { texto: "Le preguntas si está seguro de que fue así.", explica: "Primero se le agradece su confianza y se le cree." },
                  { texto: "Le dices que eso ya pasó y que mejor lo olvide.", explica: "Primero se le agradece su confianza y se le cree; un trauma profundo, como un abuso sexual, pide derivar." },
                ],
                apoyo: "Paso 1, agradecerle su confianza y creerle",
                explica: "Lo primero es agradecerle su confianza y creerle.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo le explicas por qué conviene un profesional?",
                opciones: [
                  { texto: "No es porque su caso sea demasiado: merece la mejor ayuda.", bien: true, explica: "Se le explica que conviene un profesional no porque su caso sea demasiado, sino porque merece la mejor ayuda." },
                  { texto: "Porque su caso es demasiado pesado, y tú ya no puedes con él.", explica: "No se le dice que su caso es demasiado: se le dice que merece la mejor ayuda." },
                  { texto: "Porque en la iglesia no se habla de temas tan feos como ese.", explica: "Se le agradece su confianza y se le explica que merece la mejor ayuda." },
                ],
                apoyo: "Paso 2, explicarle por qué conviene un profesional: no porque su caso sea demasiado, sino porque merece la mejor ayuda",
                explica: "Conviene un profesional no porque su caso sea demasiado, sino porque merece la mejor ayuda.",
              },
              {
                tipo: "situacion",
                pregunta: "Esteban acepta buscar ayuda. ¿Qué le das?",
                opciones: [
                  { texto: "Dos o tres nombres de la lista, y tu ayuda para llamar.", bien: true, explica: "Se le dan dos o tres nombres de la lista y se le ofrece ayuda para hacer la llamada." },
                  { texto: "El primer número que encuentres en internet, para que llame él.", explica: "La iglesia tiene lista su red de recursos: se le dan nombres concretos de la lista." },
                  { texto: "Nada todavía, para que busque él solo cuando se sienta listo.", explica: "Se deriva con nombres concretos y ofreciendo ayuda para hacer la llamada." },
                ],
                apoyo: "Paso 3, darle dos o tres nombres de la lista y ofrecerle ayuda para hacer la llamada",
                explica: "Se deriva con nombres concretos: dos o tres de la lista, y con ayuda para hacer la llamada.",
              },
              {
                tipo: "situacion",
                pregunta: "Esteban te dice que el que abusó de él sigue cerca de niños. ¿Qué haces?",
                opciones: [
                  { texto: "Consultas enseguida con el pastor cómo reportarlo.", bien: true, explica: "Si el que abusó sigue cerca de niños, se consulta enseguida con el pastor cómo reportarlo, para proteger a otros niños." },
                  { texto: "Lo guardas en secreto, porque Esteban te lo contó en confianza.", explica: "Para proteger a otros niños, se consulta enseguida con el pastor cómo reportarlo." },
                  { texto: "Esperas a que Esteban esté mejor para volver a hablar del tema.", explica: "No se espera: se consulta enseguida con el pastor cómo reportarlo, para proteger a otros niños." },
                ],
                apoyo: "Paso 4, preguntarle si el que abusó de él sigue cerca de niños: si es así, se consulta enseguida con el pastor cómo reportarlo, para proteger a otros niños",
                explica: "Si el que abusó sigue cerca de niños, se consulta enseguida con el pastor cómo reportarlo, para proteger a otros niños.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, con su permiso, mantener el contacto: seguir orando y viéndose, sin hacer la parte del terapeuta",
                clave: {
                  id: "pr-familia-consejeria-5-5-a6-1",
                  tipo: "corta",
                  pregunta: "Esteban ya empezó a ver a un profesional. ¿Cómo lo sigues acompañando sin abandonarlo?",
                  ideas: [
                    { id: "contacto", peso: 40, texto: "Con su permiso, mantengo el contacto: sigo orando con él y viéndolo.", formas: ["permiso", "contacto", "(orando|orar|oro|orare|oramos) (con|por) (el|esteban)", "segu* orando", "sigo orando", "viendo*", "visit*"] },
                    { id: "terapeuta", peso: 30, negativa: true, texto: "Sin hacer la parte del terapeuta.", formas: ["sin hacer la parte", "(no|sin|nunca) (hago|hacer|hare|hacemos) (la|el) (parte|papel|trabajo)", "parte del terapeuta", "papel del terapeuta"] },
                    { id: "semanas", peso: 30, texto: "En unas semanas le pregunto cómo le va con la ayuda.", formas: ["semanas", "como le va", "como (va|sigue) con"] },
                  ],
                  errores: [
                    { id: "terapia", texto: "El consejero sigue acompañando sin hacer la parte del terapeuta.", formas: ["(hago|hare|hacer|hacemos|tomo|tomar|tomare) (la|el) (parte|papel|trabajo) del terapeuta", "(sigo|seguir|seguire) (dandole|haciendo) terapia", "(le|lo) (doy|dare) terapia"], anula: "terapeuta" },
                  ],
                  modelo: "Con su permiso, mantengo el contacto: sigo orando con él y viéndolo, sin hacer la parte del terapeuta. En unas semanas le pregunto cómo le va con la ayuda, y sigo acompañándolo.",
                },
              },
            ],
          },
          {
            apoyo: "Antes de compartir información con un profesional, pide permiso a la persona, salvo en los casos en que la ley obliga a reportar",
            titulo: "Don Rogelio y la bebida",
            relato: [
              "Eres consejero de la iglesia. La esposa de don Rogelio te cuenta que él bebe todos los días y que ya no puede dejarlo, aunque lo ha intentado.",
              "Don Rogelio acepta hablar contigo, y después de escucharlo ves que su adicción necesita tratamiento médico.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Don Rogelio te pregunta: ¿Usted ya no me va a atender? ¿Qué le respondes?",
                opciones: [
                  { texto: "Que lo seguirás acompañando mientras recibe la mejor ayuda.", bien: true, explica: "Derivar no es abandonar: se busca a otros que puedan hacer lo que falta y se sigue al lado de la persona." },
                  { texto: "Que ya no, porque ahora su caso le toca a otro y no a ti para nada.", explica: "Derivar no es abandonar: se sigue al lado de la persona." },
                  { texto: "Que sí lo atenderás tú solo, y que no necesita ningún tratamiento.", explica: "Una adicción que necesita tratamiento médico pide derivar." },
                ],
                apoyo: "Derivar no es abandonar",
                explica: "Derivar no es abandonar: el consejero hace lo que puede, busca a otros que hagan lo que falta y sigue al lado de la persona.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le das para buscar el tratamiento?",
                opciones: [
                  { texto: "Nombres concretos de la lista, y te ofreces a llamar con él.", bien: true, explica: "Se deriva con nombres concretos de la lista y ofreciendo ayuda para hacer la llamada." },
                  { texto: "Le dices que busque por su cuenta cuando se sienta preparado.", explica: "La iglesia tiene lista su red de recursos: se dan nombres concretos y ayuda para llamar." },
                  { texto: "El nombre de un amigo tuyo que dejó la bebida solo con su fuerza.", explica: "Una adicción que necesita tratamiento médico se deriva a los profesionales de la lista." },
                ],
                apoyo: "Paso 3, darle dos o tres nombres de la lista y ofrecerle ayuda para hacer la llamada",
                explica: "Se deriva con nombres concretos de la lista y con ayuda para hacer la llamada.",
              },
              {
                tipo: "situacion",
                pregunta: "El centro de tratamiento te pide lo que sabes de don Rogelio. ¿Qué haces?",
                opciones: [
                  { texto: "Le pides permiso a don Rogelio antes de compartir nada.", bien: true, explica: "Antes de compartir información con un profesional se pide permiso a la persona, salvo en los casos en que la ley obliga a reportar." },
                  { texto: "Les cuentas todo, porque es para ayudarlo y no hace falta permiso.", explica: "Antes de compartir información con un profesional se pide permiso a la persona." },
                  { texto: "Les mandas tus notas completas de cada una de las reuniones con él.", explica: "Sin su permiso no se comparte información con un profesional." },
                ],
                apoyo: "Antes de compartir información con un profesional, pide permiso a la persona, salvo en los casos en que la ley obliga a reportar",
                explica: "Antes de compartir información con un profesional se pide permiso a la persona, salvo en los casos en que la ley obliga a reportar.",
              },
              {
                tipo: "explica",
                apoyo: "deriva sin abandonar: con permiso, con nombres concretos y siguiendo al lado de la persona",
                clave: {
                  id: "pr-familia-consejeria-5-5-a6-2",
                  tipo: "corta",
                  pregunta: "¿Cómo derivas a don Rogelio sin que se sienta abandonado?",
                  ideas: [
                    { id: "mejor", peso: 30, texto: "Le explico que no es porque su caso sea demasiado, sino porque merece la mejor ayuda.", formas: ["mejor ayuda", "merece*", "la mejor", "lo mejor"] },
                    { id: "nombres", peso: 35, texto: "Le doy nombres concretos de la lista y le ofrezco ayuda para llamar.", formas: ["nombres", "de la lista", "la llamada", "(llamar|llamo|llamare|llamamos) con el", "(ofrezco|ofrecerle|ofrecere) ayuda"] },
                    { id: "lado", peso: 35, texto: "Sigo a su lado, con su permiso: oro con él y le pregunto cómo le va.", formas: ["a su lado", "acompan*", "sigo cerca", "segu* cerca", "(orar|oro|orare|orando) (con|por) el", "como le va"] },
                  ],
                  modelo: "Le explico que no es porque su caso sea demasiado, sino porque merece la mejor ayuda. Le doy nombres concretos de la lista y le ofrezco ayuda para llamar. Y sigo a su lado: oro con él y le pregunto cómo le va.",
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
            apoyo: "Derivar no es abandonar",
            ref: "Lucas 10:33-35",
            clave: {
              id: "pr-familia-consejeria-5-5-a7-1",
              tipo: "corta",
              pregunta: "¿Qué hizo el buen samaritano, y qué enseña sobre derivar a una persona?",
              ideas: [
                { id: "samaritano", peso: 40, texto: "Hizo lo que pudo: vendó sus heridas, lo llevó al mesón y encargó a otro lo que faltaba.", formas: ["vend* (sus|las) heridas", "meson", "lo llevo", "encarg*", "pago", "cuidamele", "lo cuido"] },
                { id: "derivar", peso: 30, texto: "Derivar bien es hacer lo que uno puede y buscar a otros que hagan lo que falta.", formas: ["lo que (uno|pudo)", "lo que falta*", "busc* (a|otros)", "otros que (puedan|hagan)"] },
                { id: "abandonar", peso: 30, negativa: true, texto: "Derivar no es abandonar: se sigue al lado de la persona.", formas: ["no es abandonar", "(no|sin|nunca) (la|lo|se) (abandona|abandonar|abandonamos|deja|dejar)", "sin abandonar", "a su lado", "segu* acompan*", "sigue* acompan*"] },
              ],
              errores: [
                { id: "abandona", texto: "Derivar no es abandonar: el samaritano encargó a otro lo que faltaba y prometió volver.", formas: ["(lo|la) (abandono|abandona|abandonan|abandonamos)", "dejand* a (la|el) persona", "(lo|la) (deja|dejo) (solo|sola|alli|ahi)"], anula: "abandonar" },
              ],
              modelo: "El samaritano vendó sus heridas, lo llevó al mesón y encargó a otro lo que faltaba. Así es derivar bien: hacer lo que uno puede y buscar a otros que hagan lo que falta. Derivar no es abandonar.",
            },
          },
          {
            apoyo: "La iglesia tiene lista su red de recursos, y deriva sin abandonar",
            ref: "Proverbios 15:22",
            clave: {
              id: "pr-familia-consejeria-5-5-a7-2",
              tipo: "corta",
              pregunta: "Un consejero dice: Si mando a alguien a un profesional, ya no es asunto mío. ¿Qué le respondes?",
              ideas: [
                { id: "abandonar", peso: 40, negativa: true, texto: "Que derivar no es abandonar.", formas: ["no es abandonar", "(no|sin|nunca) (la|lo|se) (abandona|abandonar|deja|dejar|olvida)", "sin abandonar", "derivar no es"] },
                { id: "lado", peso: 30, texto: "Que se sigue al lado de la persona: orando, llamando y preguntando cómo le va.", formas: ["a su lado", "al lado", "acompan*", "(orar|orando|ora) (con|por)", "como le va", "segu* cerca", "sigue* cerca"] },
                { id: "permiso", peso: 30, texto: "Que se deriva con permiso y con nombres concretos de la lista.", formas: ["permiso", "nombres", "de la lista", "lista de recursos"] },
              ],
              errores: [
                { id: "razon", texto: "Derivar no es abandonar: el consejero sigue al lado de la persona.", formas: ["(tiene|tienes) razon"], anula: "abandonar" },
              ],
              modelo: "Le respondo que derivar no es abandonar. Se deriva con permiso y con nombres concretos de la lista, y se sigue al lado de la persona: orando por ella y preguntándole cómo le va.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. El cuidado del consejero
    "familia-consejeria-5-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le pasa al consejero que no cuida su alma, su familia y su descanso?", reverso: "Termina agotado, amargado o en peligro de caer.", apoyo: "Si no cuida su alma, su familia y su descanso, termina agotado, amargado o en peligro de caer" },
              { frente: "Para el consejero, ¿qué es cuidarse?", reverso: "Parte de su llamado.", apoyo: "Cuidarse es parte de su llamado" },
              { frente: "¿Qué es un consejero que no se deja aconsejar?", reverso: "Un peligro para sí mismo y para los demás.", apoyo: "Un consejero que no se deja aconsejar es un peligro para sí mismo y para los demás" },
              { frente: "¿Qué escucha el consejero, que lo puede desgastar?", reverso: "Muchas historias de dolor.", apoyo: "El consejero escucha muchas historias de dolor" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué enseña Proverbios 27:17 sobre el consejero?", reverso: "Que nadie se cuida solo: también necesita quien lo aconseje.", apoyo: "El consejero también necesita quien lo aconseje" },
              { frente: "Según 2 Corintios 8:21, ¿cuál es la meta del consejero?", reverso: "Una vida íntegra a la vista de todos.", apoyo: "La meta es una vida íntegra a la vista de todos" },
              { frente: "¿Cuántos casos atiende a la vez el consejero que se cuida?", reverso: "Pocos: no dice que sí a todos.", apoyo: "Se cuida: atiende pocos casos a la vez. No se cuida: dice que sí a todos" },
              { frente: "¿Qué guarda el consejero que se cuida?", reverso: "Un día de reposo y el tiempo con su familia.", apoyo: "Se cuida: guarda un día de reposo y el tiempo con su familia" },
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
            consigna: "¿Qué les pidió Pablo a los ancianos de Éfeso, junto con cuidar el rebaño? Toca las palabras que lo dicen.",
            texto: "Por tanto, [[mirad por vosotros]], y por todo el rebaño",
            apoyo: "Pablo les pidió a los ancianos de Éfeso que se cuidaran primero a sí mismos",
            ref: "Hechos 20:28",
            explica: "«Por tanto, mirad por vosotros, y por todo el rebaño»: el consejero también cuida su alma, su familia y su descanso.",
          },
          {
            consigna: "¿Qué le pidió Pablo a Timoteo, junto con cuidar la doctrina? Toca las palabras que lo dicen.",
            texto: "[[Ten cuidado de ti mismo]] y de la doctrina; persiste en ello, pues haciendo esto, te salvarás a ti mismo y a los que te oyeren",
            apoyo: "a Timoteo cuidar de sí mismo y de la doctrina",
            ref: "1 Timoteo 4:16",
            explica: "«Ten cuidado de ti mismo y de la doctrina»: cuidarse es parte del llamado del consejero.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una señal del consejero agotado o del que se cuida? Lleva cada frase a su grupo.",
            grupos: ["Señal de un consejero agotado", "Señal de un consejero que se cuida"],
            frases: [
              { texto: "Está irritable con las personas que aconseja", grupo: 0 },
              { texto: "No deja de pensar en los casos, ni siquiera en su casa", grupo: 0 },
              { texto: "Duerme mal y descuida su salud", grupo: 0 },
              { texto: "Deja de sentir compasión", grupo: 0 },
              { texto: "Se aísla, y las tentaciones se vuelven más fuertes", grupo: 0 },
              { texto: "Tiene a alguien que lo supervisa y le pregunta", grupo: 1 },
              { texto: "Atiende pocos casos a la vez", grupo: 1 },
              { texto: "Guarda un día de reposo y el tiempo con su familia", grupo: 1 },
            ],
            apoyo: "El consejero agotado se vuelve irritable, descuida a su familia y se aísla",
            explica: "El consejero agotado está irritable, no deja de pensar en los casos, duerme mal, deja de sentir compasión y se aísla; el que se cuida tiene supervisión, atiende pocos casos a la vez y guarda su día de reposo.",
          },
          {
            consigna: "Un consejero de tu iglesia, ¿muestra agotamiento o muestra que se cuida? Lleva cada frase a su grupo.",
            grupos: ["Muestra agotamiento", "Muestra que se cuida"],
            frases: [
              { texto: "Le contesta mal a una hermana que le pide una cita", grupo: 0 },
              { texto: "Piensa en los casos aun durante la cena en su casa", grupo: 0 },
              { texto: "Siente que nada de lo que hace sirve", grupo: 0 },
              { texto: "Hace semanas que no ora ni lee la Palabra", grupo: 0 },
              { texto: "Pasa a otros consejeros los casos que no puede atender bien", grupo: 1 },
              { texto: "Toma una capacitación cada año", grupo: 1 },
              { texto: "Un amigo le pregunta por su matrimonio y su descanso", grupo: 1 },
            ],
            apoyo: "Está irritable o impaciente con las personas que aconseja",
            explica: "Contestar mal, no dejar de pensar en los casos, sentir que nada sirve y descuidar la vida con Dios son señales de agotamiento; el que se cuida limita sus casos, sigue aprendiendo y rinde cuentas de su vida a un amigo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre las señales del consejero agotado: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El consejero agotado puede dejar de sentir compasión por los que aconseja.", verdad: true, explica: "Es una de las señales del consejero agotado: siente que nada de lo que hace sirve, o deja de sentir compasión.", apoyo: "Siente que nada de lo que hace sirve, o deja de sentir compasión" },
              { texto: "Cuando el consejero agotado se aísla, las tentaciones se vuelven más débiles.", verdad: false, explica: "Al revés: se aísla, y las tentaciones se vuelven más fuertes.", apoyo: "Se aísla, y las tentaciones se vuelven más fuertes" },
              { texto: "No poder dejar de pensar en los casos, ni siquiera en casa, es una señal de agotamiento.", verdad: true, explica: "Es una de las señales del consejero agotado.", apoyo: "No puede dejar de pensar en los casos, ni siquiera en su casa" },
            ],
          },
          {
            consigna: "Sobre el consejero que se cuida y el que no: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El consejero que se cuida dice que sí a todos los casos que le piden.", verdad: false, explica: "El que se cuida atiende pocos casos a la vez; el que no se cuida dice que sí a todos.", apoyo: "Se cuida: atiende pocos casos a la vez. No se cuida: dice que sí a todos" },
              { texto: "El consejero que no se cuida no le rinde cuentas a nadie.", verdad: true, explica: "El que se cuida tiene a alguien que lo supervisa y le pregunta; el que no se cuida no le rinde cuentas a nadie.", apoyo: "No se cuida: no le rinde cuentas a nadie" },
              { texto: "El consejero que se cuida cree que ya lo sabe todo.", verdad: false, explica: "El que se cuida sigue aprendiendo; el que no se cuida cree que ya lo sabe todo.", apoyo: "Se cuida: sigue aprendiendo. No se cuida: cree que ya lo sabe todo" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "El plan de cuidado de Mario: ¿cada cuánto hace cada parte? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "plan", texto: "El plan de Mario", x: 50, y: 10 },
              { id: "dios", texto: "Oración y lectura de la Palabra", x: 14, y: 48 },
              { id: "familia", texto: "Una noche sin consejería", x: 86, y: 48 },
              { id: "supervision", texto: "Reunión con el pastor", x: 18, y: 90 },
              { id: "capacitacion", texto: "Una capacitación", x: 82, y: 90 },
            ],
            enlaces: [
              { de: "plan", a: "dios", relacion: "cada día" },
              { de: "plan", a: "familia", relacion: "cada semana" },
              { de: "plan", a: "supervision", relacion: "cada mes" },
              { de: "plan", a: "capacitacion", relacion: "cada año" },
            ],
            distractores: ["cuando haya tiempo", "solo en las crisis"],
            apoyo: "Paso 4, la supervisión: una reunión al mes con el pastor o con un consejero con experiencia, para revisar los casos difíciles sin detalles innecesarios",
            explica: "El plan de Mario tiene un tiempo diario de oración y de lectura de la Palabra, una noche a la semana sin consejería, una reunión al mes con el pastor para la supervisión y una capacitación cada año.",
          },
          {
            consigna: "¿Quién hace qué en el plan de supervisión y de rendición de cuentas? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "consejero", texto: "El consejero", x: 50, y: 50 },
              { id: "pastor", texto: "El pastor o un consejero con experiencia", x: 50, y: 8 },
              { id: "amigo", texto: "Un amigo", x: 14, y: 88 },
              { id: "otros", texto: "Otros consejeros", x: 86, y: 88 },
            ],
            enlaces: [
              { de: "pastor", a: "consejero", relacion: "revisa con él los casos" },
              { de: "amigo", a: "consejero", relacion: "le pregunta por su vida" },
              { de: "otros", a: "consejero", relacion: "atienden los demás casos" },
            ],
            distractores: ["le guarda los secretos", "decide por él"],
            apoyo: "Paso 5, la rendición de cuentas de su vida: un amigo que le pregunte por su matrimonio, su descanso y sus tentaciones",
            explica: "En el plan, el pastor o un consejero con experiencia revisa con él los casos difíciles una vez al mes; un amigo le pregunta por su matrimonio, su descanso y sus tentaciones; y otros consejeros atienden los casos que él no puede atender bien.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "El que se cuida tiene supervisión y rendición de cuentas, atiende pocos casos a la vez, guarda su día de reposo y sigue aprendiendo",
            situacion: "Eres consejero de tu iglesia desde hace años. Últimamente estás cansado, y tu esposa te dice que nunca estás en casa.",
            escenas: [
              {
                id: "e1",
                narra: "El pastor te pide que atiendas tres casos nuevos este mes, además de los que ya tienes.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que tomarás los que puedas atender bien, y los demás irán a otros.", valor: 2, explica: "Un límite de casos: no más de los que puede atender bien, y los demás a otros consejeros.", siguiente: "e2" },
                  { texto: "Que sí a todos, porque un buen consejero nunca le dice que no a nadie.", valor: 0, explica: "El que no se cuida dice que sí a todos; el que se cuida atiende pocos casos a la vez.", siguiente: "e1b" },
                  { texto: "Que no tomarás ninguno más, y que ya no cuente contigo para nada.", valor: 1, explica: "Cuidar tu límite está bien, pero el plan pide atender los que puedas atender bien y pasar los demás a otros consejeros.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes, tienes tantos casos que duermes mal y estás impaciente con todos.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Ves las señales y pasas a otros los casos que no puedes atender.", valor: 2, explica: "Dormir mal y estar impaciente son señales de agotamiento: se limitan los casos y los demás van a otros consejeros.", siguiente: "e2" },
                  { texto: "Sigues igual, porque cansarse así es parte normal de servir a Dios.", valor: 0, explica: "Duerme mal y está impaciente: son señales del consejero agotado, y cuidarse es parte de su llamado.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Tu esposa te pide que pasen más tiempo juntos.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Una noche a la semana sin consejería y un día de reposo.", valor: 2, explica: "Su familia: una noche a la semana sin consejería y un día de reposo." },
                  { texto: "Contestar el teléfono a toda hora, pero quedarte en la casa.", valor: 0, explica: "El que no se cuida está disponible a toda hora." },
                  { texto: "Salir con ella cuando te quede algún tiempo libre de los casos.", valor: 1, explica: "Pasar tiempo juntos ayuda, pero el plan lo pone fijo: una noche a la semana sin consejería y un día de reposo." },
                ],
              },
              {
                id: "e3",
                narra: "Tienes un caso difícil y no sabes cómo seguir.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo revisas en la reunión del mes con el pastor, sin detalles de más.", valor: 2, explica: "La supervisión: una reunión al mes con el pastor o con un consejero con experiencia, para revisar los casos difíciles sin detalles innecesarios." },
                  { texto: "Lo cuentas con todos los detalles en tu grupo de amigos de la iglesia.", valor: 0, explica: "Los casos difíciles se revisan en la supervisión, sin detalles innecesarios." },
                  { texto: "Lo sigues tú solo, porque pedir ayuda mostraría que no sabes hacerlo.", valor: 0, explica: "El consejero también necesita quien lo aconseje: el que se cuida tiene supervisión." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 5, la rendición de cuentas de su vida: un amigo que le pregunte por su matrimonio, su descanso y sus tentaciones",
            situacion: "Eres consejera en tu iglesia y quieres armar tu plan de cuidado para este año.",
            escenas: [
              {
                id: "e1",
                narra: "Piensas cuándo tendrás tu tiempo con Dios.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Un tiempo diario de oración y de la Palabra que no se negocia.", valor: 2, explica: "Su vida con Dios: un tiempo diario de oración y de lectura de la Palabra que no se negocia." },
                  { texto: "Orar los días en que no tengas reuniones de consejería con nadie.", valor: 1, explica: "Orar está bien, pero el plan pide un tiempo diario que no se negocia." },
                  { texto: "Dejarlo por un tiempo, porque los casos de la iglesia son más urgentes.", valor: 0, explica: "Descuidar la vida con Dios es una señal del consejero agotado." },
                ],
              },
              {
                id: "e2",
                narra: "Buscas a alguien que te pida cuentas de tu vida.",
                pregunta: "¿A quién buscas?",
                opciones: [
                  { texto: "Una amiga que te pregunte por tu matrimonio y tus tentaciones.", valor: 2, explica: "La rendición de cuentas de su vida: alguien que le pregunte por su matrimonio, su descanso y sus tentaciones." },
                  { texto: "A nadie, porque una consejera con experiencia ya no lo necesita.", valor: 0, explica: "Un consejero que no se deja aconsejar es un peligro para sí mismo y para los demás." },
                  { texto: "A una de las hermanas que aconsejas, porque ya te conoce muy bien.", valor: 0, explica: "La rendición de cuentas se le pide a un amigo, no a una persona que aconsejas: eso sería una relación doble." },
                ],
              },
              {
                id: "e3",
                narra: "Una hermana con experiencia te ofrece revisar contigo los casos difíciles.",
                pregunta: "¿Cómo lo organizan?",
                opciones: [
                  { texto: "Una reunión al mes para revisar los casos, sin detalles de más.", valor: 2, explica: "La supervisión: una reunión al mes con un consejero con experiencia, para revisar los casos difíciles sin detalles innecesarios." },
                  { texto: "Le cuentas cada caso con nombres y detalles, cuando te acuerdes.", valor: 0, explica: "Los casos se revisan sin detalles innecesarios, y en una reunión fija al mes." },
                  { texto: "Solo la buscas si algún día un caso se te complica demasiado.", valor: 1, explica: "Buscarla en una crisis ayuda, pero la supervisión del plan es una reunión fija al mes." },
                ],
              },
              {
                id: "e4",
                narra: "Al final del año, sientes que ya sabes todo lo necesario.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Tomas una capacitación y, si la necesitas, tu propia consejería.", valor: 2, explica: "Seguir aprendiendo: una capacitación cada año y, si la necesita, su propia consejería." },
                  { texto: "Dejas de capacitarte, porque ya tienes muchos años de experiencia.", valor: 0, explica: "El que no se cuida cree que ya lo sabe todo; el que se cuida sigue aprendiendo." },
                  { texto: "Enseñas a otros, pero tú ya no necesitas aprender nada más nunca.", valor: 0, explica: "El que se cuida sigue aprendiendo." },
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
            apoyo: "Cuidarse es parte de su llamado",
            ref: "Hechos 20:28",
            clave: {
              id: "pr-familia-consejeria-5-6-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el consejero debe cuidar su vida con Dios y su familia?",
              ideas: [
                { id: "pablo", peso: 35, texto: "Porque Pablo pidió a los ancianos mirar primero por sí mismos, y a Timoteo cuidar de sí mismo y de la doctrina.", formas: ["mirad por vosotros", "mir* (primero|por) (si|ellos|uno)", "si mismo*", "ti mismo", "uno mismo", "cuidado de (si|ti)"] },
                { id: "peligro", peso: 35, texto: "Porque escucha muchas historias de dolor, y si no se cuida termina agotado, amargado o en peligro de caer.", formas: ["agotad*", "amargad*", "peligro de caer", "caer", "historias de dolor"] },
                { id: "llamado", peso: 30, texto: "Porque cuidarse es parte de su llamado: también necesita quien lo aconseje.", formas: ["parte de su llamado", "parte del llamado", "(cuidarse|cuidarnos|cuidarme) (es|tambien)", "quien lo aconseje", "necesita (quien|alguien)", "hierro con hierro"] },
              ],
              modelo: "Porque escucha muchas historias de dolor, y si no se cuida termina agotado, amargado o en peligro de caer. Pablo pidió a los ancianos mirar primero por sí mismos. Cuidarse es parte de su llamado.",
            },
          },
          {
            apoyo: "Un consejero que no se deja aconsejar es un peligro para sí mismo y para los demás",
            ref: "1 Timoteo 4:16",
            clave: {
              id: "pr-familia-consejeria-5-6-a7-2",
              tipo: "corta",
              pregunta: "Mario dice: No tengo tiempo para mí ni para mi familia; los casos de la iglesia son más importantes. ¿Qué le respondes?",
              ideas: [
                { id: "llamado", peso: 35, texto: "Que cuidarse es parte de su llamado: Pablo pidió mirar primero por sí mismos.", formas: ["parte de su llamado", "parte del llamado", "(cuidarse|cuidarnos|cuidarme) (es|tambien)", "mirad por vosotros", "mir* (primero|por) (si|ellos|uno)", "si mismo*", "ti mismo", "uno mismo"] },
                { id: "peligro", peso: 35, texto: "Que si no cuida su alma, su familia y su descanso, termina agotado, amargado o en peligro de caer.", formas: ["agotad*", "amargad*", "peligro", "caer"] },
                { id: "plan", peso: 30, texto: "Que necesita un día de reposo, una noche con su familia y quien lo aconseje.", formas: ["reposo", "descans*", "una noche", "quien lo aconseje", "supervis*", "rend* cuentas"] },
              ],
              errores: [
                { id: "razon", texto: "Cuidarse es parte del llamado: no se descuida la familia por los casos.", formas: ["(tiene|tienes) razon"], anula: "llamado" },
              ],
              modelo: "Le respondo que cuidarse es parte de su llamado: Pablo pidió a los ancianos mirar primero por sí mismos. Si no cuida su alma y su familia, termina agotado o en peligro de caer. Necesita un día de reposo y quien lo aconseje.",
            },
          },
        ],
      },
    ],
  },
};
