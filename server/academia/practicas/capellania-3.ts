/**
 * Las prácticas de la materia `capellania-3` (especialidad Capellanía): capellanía penitenciaria. Hechas solo con lo que
 * dice cada lección (server/academia/contenido/capellania-3.ts), con la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien sirve como capellán o como voluntario en una cárcel o en una prisión. En las reglas del
 * lugar, la manipulación, los límites y el acompañamiento a la familia, las opciones buenas son las de la lección: seguir
 * el procedimiento y llevar solo lo permitido; no entrar ni sacar nada sin permiso; no dar datos personales ni hacer
 * favores a escondidas; avisar enseguida al capellán supervisor y a la institución un plan de fuga o de violencia; no dar
 * consejos sobre el caso legal ni prometer nada sobre la sentencia; nunca contar que un niño tiene a su papá o a su mamá
 * en la cárcel; y, si hubo un delito contra niños, recibir a la persona con amor y con reglas claras. Sin detalles de
 * ningún delito. Lo legal (RLUIPA, Cutter v. Wilkinson y los voluntarios del TDCJ) se pregunta solo como lo dice la
 * lección. La lección no da un plazo para reportar un abuso, así que ninguna actividad lo pide.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_CAPELLANIA_3: PracticasMateria = {
  materia: "capellania-3",
  mision: {
    titulo: "Tras las rejas, la Palabra no está presa",
    intro:
      "El capellán de una cárcel cercana invitó a tu iglesia a servir con él y te pidió coordinar el equipo de voluntarios. Vas a visitar por primera vez a un preso que pidió hablar con el capellán, organizar un estudio bíblico dentro de las reglas, acompañar a un preso que reconoce su culpa sin olvidar a las víctimas, cuidar a las familias y a los hijos de los presos, poner límites cuando alguien quiera manipularte y preparar a tu iglesia para recibir a quien sale libre. Repasa las seis lecciones para tener listo cada paso.",
    cierre:
      "Ya sabes servir tras las rejas: visitar siguiendo las reglas y escuchar sin juzgar, llevar la Palabra respetando la fe de cada preso, mostrar el perdón de Cristo sin borrar las consecuencias, acompañar a las familias, amar sin ser ingenuo y recibir al que sale con amor y con prudencia. Dios no se olvida de los que están tras las rejas.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La cárcel y el preso
    "capellania-3-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En la cárcel, ¿en qué se vuelve el nombre de una persona?", reverso: "En un número.", apoyo: "En la cárcel, una persona pierde su libertad, su nombre se vuelve un número y muchas veces su familia se aleja" },
              { frente: "¿Para qué entra el capellán a la cárcel?", reverso: "Para recordarles a los presos que Dios no se olvidó de ellos.", apoyo: "El capellán entra allí para recordarles que Dios no se olvidó de ellos" },
              { frente: "¿Qué búsqueda se despierta muchas veces en la cárcel?", reverso: "La búsqueda de Dios.", apoyo: "La búsqueda de Dios, que en la cárcel muchas veces se despierta" },
              { frente: "¿Qué siente, en lugar de culpa, el preso que se cree tratado injustamente?", reverso: "Enojo.", apoyo: "La culpa por lo que hizo, o el enojo si se siente tratado injustamente" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pierde el preso, además de su libertad?", reverso: "Su intimidad.", apoyo: "La pérdida de la libertad y de la intimidad" },
              { frente: "Separado de su familia, ¿qué miedo carga el preso?", reverso: "El miedo de perderla.", apoyo: "La separación de su familia y el miedo de perderla" },
              { frente: "¿Qué sensación acompaña a la vergüenza del preso?", reverso: "Que su vida ya no vale nada.", apoyo: "La vergüenza y la sensación de que su vida ya no vale nada" },
              { frente: "¿Qué rodea al preso dentro de la cárcel?", reverso: "El peligro y la desconfianza.", apoyo: "El peligro y la desconfianza dentro de la cárcel" },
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
            consigna: "¿Es de la cárcel del condado o de la prisión del estado? Lleva cada frase a su grupo.",
            grupos: ["La cárcel del condado", "La prisión del estado"],
            frases: [
              { texto: "Muchos esperan su juicio", grupo: 0 },
              { texto: "Hay quienes cumplen penas cortas, y entran y salen", grupo: 0 },
              { texto: "El capellán acompaña la angustia de no saber qué pasará", grupo: 0 },
              { texto: "Los ya condenados cumplen penas más largas", grupo: 1 },
              { texto: "El capellán acompaña el largo tiempo de la condena", grupo: 1 },
            ],
            apoyo: "En la cárcel del condado: el capellán acompaña la angustia de no saber qué pasará. En la prisión: acompaña el largo tiempo de la condena",
            explica: "En la cárcel del condado muchos esperan su juicio o cumplen penas cortas, y el capellán acompaña la angustia de no saber qué pasará. En la prisión del estado, los ya condenados cumplen penas más largas, y el capellán acompaña el largo tiempo de la condena.",
          },
          {
            consigna: "¿Dónde está cada preso: en la cárcel del condado o en la prisión del estado? Lleva cada frase a su grupo.",
            grupos: ["La cárcel del condado", "La prisión del estado"],
            frases: [
              { texto: "Lleva un mes encerrado, esperando su juicio", grupo: 0 },
              { texto: "Cumple una pena corta y pronto saldrá", grupo: 0 },
              { texto: "Vive con la angustia de no saber qué pasará en su juicio", grupo: 0 },
              { texto: "Ya fue condenado y cumple una pena larga", grupo: 1 },
              { texto: "Le quedan muchos años de condena por delante", grupo: 1 },
            ],
            apoyo: "La cárcel del condado: muchos esperan su juicio o cumplen penas cortas, y entran y salen. La prisión del estado: los ya condenados cumplen penas más largas",
            explica: "En la cárcel del condado muchos esperan su juicio o cumplen penas cortas, con la angustia de no saber qué pasará. En la prisión del estado, los ya condenados cumplen penas más largas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que vive una persona en la cárcel.",
            texto: "En la cárcel, una persona pierde su [[libertad]], su nombre se vuelve un [[número]] y muchas veces su [[familia]] se aleja.",
            distractores: ["culpa", "título", "condena"],
            errores: {
              culpa: "El preso no pierde la culpa: muchos la cargan. Lo que pierde es su libertad.",
              "título": "En la cárcel, el nombre de una persona se vuelve un número.",
              condena: "Lo que muchas veces se aleja es su familia.",
            },
            apoyo: "En la cárcel, una persona pierde su libertad, su nombre se vuelve un número y muchas veces su familia se aleja",
            explica: "En la cárcel, una persona pierde su libertad, su nombre se vuelve un número y muchas veces su familia se aleja.",
          },
          {
            consigna: "Completa lo que cargan muchos presos.",
            texto: "Muchos presos cargan [[culpa]], enojo o [[miedo]], y sienten [[vergüenza]], como si su vida ya no valiera nada.",
            distractores: ["premios", "alegría", "orgullo"],
            errores: {
              premios: "Muchos presos cargan culpa por lo que hicieron.",
              "alegría": "Junto con el enojo, muchos presos cargan miedo.",
              orgullo: "Muchos presos sienten vergüenza y que su vida ya no vale nada.",
            },
            apoyo: "Muchos cargan culpa, enojo o miedo",
            explica: "Muchos presos cargan culpa, enojo o miedo, y viven la vergüenza y la sensación de que su vida ya no vale nada.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "José fue puesto en la cárcel sin haber hecho mal. ¿Qué palabras dicen que Dios estaba con él allí? Tócalas.",
            texto: "[[Jehová estaba con José]] y le extendió su misericordia",
            apoyo: "José fue puesto en la cárcel sin haber hecho mal, y aun allí «Jehová estaba con José y le extendió su misericordia»",
            ref: "Génesis 39:20-23",
            explica: "Aun en la cárcel, «Jehová estaba con José y le extendió su misericordia»: Dios está también tras las rejas.",
          },
          {
            consigna: "El salmo dice que Dios mira hacia abajo. ¿Para oír qué miró Jehová desde los cielos? Toca las palabras que lo dicen.",
            texto: "Jehová miró desde los cielos a la tierra, Para oír [[el gemido de los presos]]",
            apoyo: "El salmo dice que Dios mira hacia abajo: «Jehová miró desde los cielos a la tierra, Para oír el gemido de los presos»",
            ref: "Salmos 102:19-20",
            explica: "Dios mira desde los cielos para oír el gemido de los presos: no se olvida de los que están tras las rejas.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, seguir el procedimiento de la cárcel: registrarse, pasar la revisión y llevar solo lo permitido",
            ref: "Hebreos 13:3",
            situacion: "Sirves como voluntario de la capellanía en la cárcel del condado. Andrés, un preso que espera su juicio, pidió hablar con el capellán, y hoy te toca visitarlo por primera vez.",
            escenas: [
              {
                id: "e1",
                narra: "Llegas a la entrada con tu Biblia y una bolsa de dulces que compraste para Andrés.",
                pregunta: "¿Qué haces en la entrada?",
                opciones: [
                  { texto: "Te registras, pasas la revisión y dejas afuera lo que no está permitido.", valor: 2, explica: "Es el primer paso: seguir el procedimiento de la cárcel, registrarse, pasar la revisión y llevar solo lo permitido.", siguiente: "e2" },
                  { texto: "Guardas los dulces en el bolsillo: son un regalo pequeño y nadie lo notará.", valor: 0, explica: "En la cárcel se lleva solo lo permitido: esconder algo rompe el procedimiento.", siguiente: "e1b" },
                  { texto: "Le pides a un guardia que le pase los dulces a Andrés cuando tú te vayas.", valor: 0, explica: "Se lleva solo lo permitido, y nada se hace llegar por otro camino.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "El encargado de la entrada te recuerda que solo se puede llevar lo permitido.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le das la razón, dejas los dulces afuera y sigues el procedimiento.", valor: 2, explica: "El capellán sigue las reglas de la institución: registrarse, pasar la revisión y llevar solo lo permitido.", siguiente: "e2" },
                  { texto: "Insistes en pasar los dulces, porque tú vienes de parte de una iglesia.", valor: 0, explica: "En la cárcel, el capellán y los voluntarios siguen las reglas de la institución.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Andrés se sienta frente a ti. Al rato te cuenta que extraña a sus hijos, pero no dice nada de por qué está preso.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo escuchas y le preguntas por su familia y por lo que necesita.", valor: 2, explica: "Se escucha lo que vive, sin preguntarle por su delito, y se le pregunta por su familia y por lo que necesita." },
                  { texto: "Lo escuchas un rato, pero enseguida pasas a hablarle de tu iglesia.", valor: 1, explica: "Escuchar está bien; el paso siguiente es preguntarle por su familia y por lo que necesita." },
                  { texto: "Le preguntas qué delito cometió, para saber cómo ayudarlo mejor.", valor: 0, explica: "No se le pregunta por su delito si él no quiere hablar de eso." },
                ],
              },
              {
                id: "e3",
                narra: "Se acaba el tiempo de la visita, y Andrés te pregunta si vas a volver.",
                pregunta: "¿Cómo terminas la visita?",
                opciones: [
                  { texto: "Le ofreces orar y le dices cuándo volverás, sin prometerle favores.", valor: 2, explica: "Se le ofrece una oración y se le dice cuándo volverá, sin prometerle favores ni ayuda en su caso." },
                  { texto: "Oras con él y te despides, sin decirle cuándo vas a volver a verlo.", valor: 1, explica: "Orar es bueno, pero también se le dice cuándo volverá." },
                  { texto: "Le prometes conseguirle todo lo que necesite y ayudarlo con su caso.", valor: 0, explica: "No se le prometen favores ni ayuda en su caso: el capellán no es abogado ni juez." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 2, presentarse con respeto y preguntarle cómo quiere que lo llame",
            ref: "Hebreos 13:3",
            situacion: "Eres capellán voluntario en una prisión del estado. Mateo, un preso que cumple una condena larga, pidió hablar con el capellán, y hoy lo visitas por primera vez.",
            escenas: [
              {
                id: "e1",
                narra: "Mateo entra al salón de visitas y se sienta frente a ti sin decir nada.",
                pregunta: "¿Cómo empiezas?",
                opciones: [
                  { texto: "Te presentas con respeto y le preguntas cómo quiere que lo llames.", valor: 2, explica: "Es el segundo paso: presentarse con respeto y preguntarle cómo quiere que lo llame.", siguiente: "e2" },
                  { texto: "Le lees un pasaje largo de la Biblia antes de preguntarle nada a él.", valor: 1, explica: "La Palabra es buena, pero primero te presentas con respeto y escuchas lo que vive.", siguiente: "e2" },
                  { texto: "Lo llamas por su número de preso, como lo llaman todos en la prisión.", valor: 0, explica: "En la cárcel el nombre de una persona se vuelve un número; por eso se le pregunta con respeto cómo quiere que lo llame.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Mateo baja la mirada y no te contesta.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pides disculpas y le preguntas cómo quiere que lo llames.", valor: 2, explica: "Presentarse con respeto es también preguntarle cómo quiere que lo llame.", siguiente: "e2" },
                  { texto: "Sigues hablando como si nada, porque así lo llaman todos los días.", valor: 0, explica: "El preso carga la vergüenza y la sensación de que su vida ya no vale nada: el respeto empieza por su nombre.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Mateo te dice que siente mucha vergüenza y que su familia ya casi no lo visita.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Escuchas lo que vive y le preguntas por su familia y lo que necesita.", valor: 2, explica: "Se escucha lo que vive, sin juzgar, y se le pregunta por su familia y por lo que necesita." },
                  { texto: "Le preguntas qué hizo para que su familia ya no quiera venir a verlo.", valor: 0, explica: "No se le pregunta por su delito si él no quiere hablar de eso: se escucha lo que vive." },
                  { texto: "Le dices que no se queje, porque en la prisión todos están igual que él.", valor: 0, explica: "El capellán escucha sin juzgar lo que vive el preso: la vergüenza y la separación de su familia." },
                ],
              },
              {
                id: "e3",
                narra: "Antes de que te vayas, Mateo te pide una Biblia y te pregunta si puedes conseguir que le rebajen la condena.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que la Biblia irá por el medio permitido, y que hable con su abogado.", valor: 2, explica: "La Biblia se le da por el medio que permite la cárcel, y el capellán no promete nada sobre la sentencia: lo anima a hablar con su abogado." },
                  { texto: "Le das tu propia Biblia en la mano y le prometes que hablarás con el juez.", valor: 0, explica: "La Biblia va por el medio que permite la cárcel, y el capellán no le promete nada sobre su sentencia." },
                  { texto: "Que le traerás una Biblia, pero que de su condena no quieres saber nada.", valor: 1, explica: "No se mete en su caso legal, pero lo anima a hablar con su abogado; y la Biblia va por el medio permitido." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un preso de la cárcel del condado te dice: Capellán, ¿usted cree que me conviene declararme culpable? Dígame qué hago.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que eso lo hable con su abogado, porque tú no das consejos legales.", bien: true, explica: "El capellán no es abogado ni juez: no da consejos sobre el caso legal del preso y lo anima a hablar con su abogado." },
              { texto: "Que le conviene declararse culpable, porque así le darán menos años.", explica: "Eso es un consejo sobre su caso legal, y el capellán no da consejos sobre el caso legal del preso." },
              { texto: "Que no se preocupe, porque vas a hablar con el juez para que salga.", explica: "El capellán no le promete nada sobre su sentencia." },
              { texto: "Que primero te cuente lo que hizo y después le dices qué le conviene.", explica: "No se le pregunta por su delito si él no quiere hablar de eso, ni se le dan consejos sobre su caso." },
            ],
            apoyo: "El capellán no es abogado ni juez. No da consejos sobre el caso legal del preso ni le promete nada sobre su sentencia: lo anima a hablar con su abogado",
            explica: "El capellán no es abogado ni juez: no da consejos sobre el caso legal ni promete nada sobre la sentencia, y anima al preso a hablar con su abogado.",
          },
          {
            caso: "Un preso al que visitas por primera vez te dice: Usted que es de la iglesia, ¿me puede ayudar a que me rebajen la sentencia?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no puedes prometerle nada de eso, y lo animas a hablar con su abogado.", bien: true, explica: "El capellán no le promete nada sobre su sentencia: lo anima a hablar con su abogado." },
              { texto: "Que sí, que conoces a un juez en tu iglesia y le vas a pedir ese favor.", explica: "No se le prometen favores ni ayuda en su caso." },
              { texto: "Que si se porta bien en la cárcel, le aseguras que Dios lo va a sacar pronto.", explica: "El capellán no le promete nada sobre su sentencia." },
              { texto: "Que eso no te importa, porque tú solo vienes a hablarle de la Biblia.", explica: "El capellán no se mete en su caso legal, pero tampoco lo desprecia: lo anima a hablar con su abogado." },
            ],
            apoyo: "Paso 6, decirle cuándo volverá, sin prometerle favores ni ayuda en su caso",
            explica: "En la primera visita, el capellán no le promete favores ni ayuda en su caso, ni nada sobre su sentencia: lo anima a hablar con su abogado.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "José fue puesto en la cárcel sin haber hecho mal, y aun allí «Jehová estaba con José y le extendió su misericordia»",
            ref: "Génesis 39:20-23",
            clave: {
              id: "pr-capellania-3-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué enseña el ejemplo de José sobre Dios y los presos?",
              ideas: [
                { id: "jose", peso: 50, texto: "José estuvo preso sin haber hecho mal, y aun allí Jehová estaba con él y le extendió su misericordia.", formas: ["(jehova|dios|senor) estaba con", "estaba con jose", "(estuvo|estaba) con (jose|el)", "extendio su misericordia", "le extendio", "(mostro|tuvo|dio) misericordia", "su misericordia", "(no|nunca) (lo|le) (abandono|dejo|olvido)"] },
                { id: "rejas", peso: 50, texto: "Dios está también tras las rejas: no se olvida de los presos.", formas: ["rejas", "(no|nunca) (los|les|se|nos) (olvida|olvido|olvidara|olvidad*|abandona|abandono|abandonad*)", "(esta|estara|sigue) con los presos", "(esta|estara|sigue) junto a los presos", "(esta|estara) tambien (con|en)"] },
              ],
              errores: [
                { id: "abandona", texto: "Dios está también tras las rejas: no abandona a los presos.", formas: ["(dios|jehova) (abandona|olvida|deja) a los presos", "(dios|jehova) se olvida de (los|ellos)"], anula: "rejas" },
              ],
              modelo: "José fue puesto en la cárcel sin haber hecho mal, y aun allí Jehová estaba con él y le extendió su misericordia. Eso enseña que Dios está también tras las rejas y no se olvida de los presos.",
            },
          },
          {
            apoyo: "José estuvo preso, y Jehová estaba con él; Dios mira desde los cielos para oír el gemido de los presos",
            ref: "Salmos 102:19-20",
            clave: {
              id: "pr-capellania-3-1-a7-2",
              tipo: "corta",
              pregunta: "Un preso te dice: Aquí adentro, Dios ya se olvidó de mí. ¿Qué le respondes con el ejemplo de José y con el salmo?",
              ideas: [
                { id: "jose", peso: 40, texto: "José estuvo preso sin haber hecho mal, y aun allí Jehová estaba con él.", formas: ["(jehova|dios|senor) estaba con", "estaba con jose", "(estuvo|estaba) con (jose|el)", "extendio su misericordia", "le extendio", "su misericordia"] },
                { id: "salmo", peso: 30, texto: "Dios mira desde los cielos para oír el gemido de los presos.", formas: ["gemido*", "desde los cielos", "desde el cielo", "(oye|escucha|oyo|escucho|mira|miro) (el|tu|su|sus|los|nuestro)"] },
                { id: "olvida", peso: 30, texto: "Dios no se olvida de los que están tras las rejas.", formas: ["(no|nunca) (te|lo|le|los|nos|se) (olvida|olvido|olvidara|olvidad*|abandona|abandono|abandonad*|deja)", "tras las rejas", "(esta|estara|sigue) contigo"] },
              ],
              errores: [
                { id: "olvido", texto: "Dios no se olvida de los que están tras las rejas.", formas: ["(dios|jehova) se olvido de (ti|usted)", "tiene razon"], anula: "olvida" },
              ],
              modelo: "Le respondo que José estuvo preso sin haber hecho mal, y aun allí Jehová estaba con él. El salmo dice que Dios mira desde los cielos para oír el gemido de los presos. Dios no se olvida de él.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. El evangelio tras las rejas
    "capellania-3-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En la cárcel de Filipos, ¿quiénes oían cantar a Pablo y Silas?", reverso: "Los presos.", apoyo: "En la cárcel de Filipos, «a medianoche, orando Pablo y Silas, cantaban himnos a Dios; y los presos los oían»" },
              { frente: "¿Qué preguntó el carcelero de Filipos?", reverso: "Qué debía hacer para ser salvo.", apoyo: "Y el carcelero preguntó: «Señores, ¿qué debo hacer para ser salvo?»" },
              { frente: "¿Qué le respondieron Pablo y Silas al carcelero?", reverso: "Que creyera en el Señor Jesucristo, y sería salvo él y su casa.", apoyo: "Ellos respondieron: «Cree en el Señor Jesucristo, y serás salvo, tú y tu casa»" },
              { frente: "Pablo sufría cadenas. ¿Qué no está presa, según él?", reverso: "La palabra de Dios.", apoyo: "Él sufría cadenas, «mas la palabra de Dios no está presa»" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Pablo, ¿para qué sirvió lo que le pasó en la prisión?", reverso: "Para el progreso del evangelio.", apoyo: "Desde la prisión, Pablo escribió que lo que le había pasado «han redundado más bien para el progreso del evangelio»" },
              { frente: "¿Qué llevan a la cárcel el capellán y los voluntarios?", reverso: "La Palabra, la adoración y el discipulado.", apoyo: "El capellán y los voluntarios llevan la Palabra, la adoración y el discipulado, siempre dentro de las reglas y respetando la fe de cada preso" },
              { frente: "En la cárcel, ¿qué hacen muchos por primera vez?", reverso: "Buscan a Dios.", apoyo: "En la cárcel, muchos buscan a Dios por primera vez" },
              { frente: "En Filipos, ¿quién creyó con su casa?", reverso: "El carcelero.", apoyo: "el carcelero creyó con su casa" },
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
            consigna: "Pablo y Silas oraban y cantaban en la cárcel de Filipos. ¿Quiénes los oían? Toca las palabras que lo dicen.",
            texto: "a medianoche, orando Pablo y Silas, cantaban himnos a Dios; y [[los presos]] los oían",
            apoyo: "En la cárcel de Filipos, «a medianoche, orando Pablo y Silas, cantaban himnos a Dios; y los presos los oían»",
            ref: "Hechos 16:25-26",
            explica: "A medianoche, Pablo y Silas oraban y cantaban himnos a Dios, y los presos los oían: el evangelio avanzó dentro de la cárcel.",
          },
          {
            consigna: "Pablo sufría cadenas en la prisión. ¿Qué no estaba presa? Toca las palabras que lo dicen.",
            texto: "mas [[la palabra de Dios]] no está presa",
            apoyo: "Él sufría cadenas, «mas la palabra de Dios no está presa»",
            ref: "2 Timoteo 2:9",
            explica: "Aunque Pablo sufría cadenas, la palabra de Dios no está presa: sus prisiones hicieron avanzar el evangelio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la libertad religiosa en la cárcel: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "RLUIPA es una ley federal de los Estados Unidos del año 2000.", verdad: true, explica: "En los Estados Unidos, una ley federal del año 2000, conocida como RLUIPA, protege la práctica religiosa de los presos.", apoyo: "En los Estados Unidos, una ley federal del año 2000, conocida como RLUIPA" },
              { texto: "En 2005, la Corte Suprema anuló la ley RLUIPA.", verdad: false, explica: "En 2005, la Corte Suprema confirmó esa ley (Cutter v. Wilkinson).", apoyo: "En 2005, la Corte Suprema confirmó esa ley (Cutter v. Wilkinson)" },
              { texto: "El capellán sirve a presos de todas las creencias.", verdad: true, explica: "El capellán sirve a presos de todas las creencias y facilita que cada uno practique su fe dentro de las reglas.", apoyo: "Por eso el capellán sirve a presos de todas las creencias y facilita que cada uno practique su fe dentro de las reglas" },
            ],
          },
          {
            consigna: "Sobre la ley RLUIPA y el capellán: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "RLUIPA permite que una cárcel ponga cualquier carga a la fe de un preso.", verdad: false, explica: "No permite poner una carga sustancial a la práctica religiosa de un preso, salvo que haya un interés apremiante, como la seguridad, y se use el medio menos restrictivo.", apoyo: "no permite que una cárcel o una prisión que recibe fondos federales ponga una carga sustancial a la práctica religiosa de un preso" },
              { texto: "La ley RLUIPA se aplica a las cárceles y prisiones que reciben fondos federales.", verdad: true, explica: "La ley habla de una cárcel o una prisión que recibe fondos federales.", apoyo: "no permite que una cárcel o una prisión que recibe fondos federales ponga una carga sustancial a la práctica religiosa de un preso" },
              { texto: "El capellán atiende solo a los presos que comparten su misma fe.", verdad: false, explica: "El capellán sirve a presos de todas las creencias y facilita que cada uno practique su fe dentro de las reglas.", apoyo: "Por eso el capellán sirve a presos de todas las creencias y facilita que cada uno practique su fe dentro de las reglas" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un preso de otra religión te dice: Yo no soy cristiano; ¿usted también me va a ayudar a practicar mi fe?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que sí: el capellán sirve a presos de todas las creencias.", bien: true, explica: "El capellán sirve a presos de todas las creencias y facilita que cada uno practique su fe dentro de las reglas." },
              { texto: "Que no: tú solo atiendes a los que quieren hacerse cristianos.", explica: "El capellán sirve a presos de todas las creencias, no solo a los cristianos." },
              { texto: "Que sí, pero solo si antes viene tres veces al culto cristiano.", explica: "Se respeta la fe de cada preso: el capellán facilita que cada uno practique su fe, sin ponerle condiciones." },
              { texto: "Que eso le toca a la cárcel, y tú no puedes hacer nada por él.", explica: "El capellán facilita que cada uno practique su fe dentro de las reglas." },
            ],
            apoyo: "Por eso el capellán sirve a presos de todas las creencias y facilita que cada uno practique su fe dentro de las reglas",
            ref: "Hechos 16:25-26",
            explica: "La libertad religiosa de los presos, que protege la ley federal RLUIPA, lleva al capellán a servir a presos de todas las creencias y a facilitar que cada uno practique su fe dentro de las reglas.",
          },
          {
            caso: "Un voluntario de tu equipo te dice: Si un preso no es cristiano, mejor no le avisemos el horario de su servicio religioso.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no: el capellán facilita que cada preso practique su fe.", bien: true, explica: "El capellán sirve a presos de todas las creencias y facilita que cada uno practique su fe dentro de las reglas." },
              { texto: "Que tiene razón: así más presos vendrán a nuestro estudio bíblico.", explica: "Se lleva la Palabra respetando la fe de cada preso, no estorbando su práctica religiosa." },
              { texto: "Que está bien, mientras ningún guardia se entere de lo que hacemos.", explica: "Eso no es respetar la libertad religiosa, y además se hace a escondidas de la institución." },
              { texto: "Que se lo diga, pero solo después de invitarlo varias veces al culto.", explica: "Facilitar que cada uno practique su fe no se condiciona a que venga al culto." },
            ],
            apoyo: "El capellán y los voluntarios llevan la Palabra, la adoración y el discipulado, siempre dentro de las reglas y respetando la fe de cada preso",
            explica: "El capellán y los voluntarios llevan la Palabra respetando la fe de cada preso: el capellán facilita que cada uno practique su fe dentro de las reglas.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "En un culto dentro de la cárcel, ¿cómo es cada cosa? Une cada una con lo que dice la lección.",
            pares: [
              ["El horario", "Lo pone la institución, y puede cambiar por la seguridad"],
              ["Lo que se lleva", "Solo lo permitido, revisado antes"],
              ["Los que llegan al culto", "Los que la institución deja pasar"],
              ["Lo que transforma vidas", "La Palabra, la oración y la adoración"],
            ],
            apoyo: "En la cárcel: lo pone la institución, y puede cambiar por la seguridad",
            explica: "En la cárcel, el horario lo pone la institución y puede cambiar por la seguridad; solo se lleva lo permitido, revisado antes; llegan los que la institución deja pasar; y, como en la iglesia, la Palabra, la oración y la adoración transforman vidas.",
          },
          {
            consigna: "En Texas, ¿qué pide el sistema penitenciario del estado (TDCJ) a sus voluntarios? Une cada pregunta con su respuesta.",
            pares: [
              ["¿Qué edad deben tener?", "Al menos 18 años"],
              ["¿Qué deben pasar antes de entrar?", "Una revisión de antecedentes"],
              ["¿Cómo puede ser la capacitación?", "En línea o presencial"],
              ["¿Cada cuánto se renueva la capacitación?", "Cada dos años"],
              ["¿Qué hacen además los mentores?", "Un curso propio, bajo la dirección del capellán"],
            ],
            apoyo: "Los voluntarios del sistema penitenciario del estado (TDCJ) deben tener al menos 18 años, pasar una revisión de antecedentes, hacer una capacitación en línea o presencial y renovarla cada dos años",
            explica: "En Texas, los voluntarios del TDCJ deben tener al menos 18 años, pasar una revisión de antecedentes, hacer una capacitación en línea o presencial y renovarla cada dos años; los mentores hacen además un curso propio y sirven bajo la dirección del capellán de la unidad.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "El capellán de una prisión invita a tu iglesia a dar un estudio bíblico cada semana. Ordena los pasos como los enseña la lección, del primero al último.",
            pasos: [
              "Hacer la capacitación y la revisión de antecedentes que pide el sistema",
              "Acordar con el capellán el día, la hora, el lugar y los materiales",
              "Preparar un estudio sencillo, con preguntas, sobre un evangelio",
              "Llegar a tiempo, seguir cada regla y no entrar ni sacar nada sin permiso",
              "Terminar con una oración y con un tiempo para escuchar",
              "Informar al capellán y preparar el seguimiento",
            ],
            apoyo: "Paso 1, que los voluntarios hagan la capacitación y la revisión de antecedentes que pide el sistema penitenciario",
            explica: "Primero, la capacitación y la revisión de antecedentes; después, acordar con el capellán el día, la hora, el lugar y los materiales permitidos; preparar un estudio sencillo; llegar a tiempo y seguir cada regla; terminar con una oración y un tiempo para escuchar; e informar al capellán y preparar el seguimiento.",
          },
          {
            consigna: "Tu equipo empezará un estudio bíblico en la cárcel del condado. Ordena lo que hacen, como lo enseña la lección, del primer paso al último.",
            pasos: [
              "Pasan la revisión de antecedentes y la capacitación del sistema",
              "Fijan con el capellán qué día van y qué materiales se permiten",
              "Escriben preguntas sencillas sobre un pasaje de un evangelio",
              "Entran a la hora acordada, sin llevar nada sin permiso",
              "Cierran con una oración y un tiempo para escuchar",
              "Le cuentan al capellán cómo les fue y ofrecen un curso por correspondencia",
            ],
            apoyo: "Paso 6, informar al capellán y preparar el seguimiento: un curso por correspondencia o el estudio de la semana siguiente",
            explica: "El orden es el de la lección: la revisión y la capacitación, el acuerdo con el capellán sobre el día y los materiales, un estudio sencillo con preguntas, llegar a tiempo siguiendo cada regla, terminar con oración y escucha, e informar al capellán y preparar el seguimiento, como un curso por correspondencia.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Pablo y Silas cantaban a medianoche en la cárcel y los presos los oían, y el carcelero creyó con su casa",
            ref: "Hechos 16:25-31",
            clave: {
              id: "pr-capellania-3-2-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo avanzó el evangelio en la cárcel de Filipos con Pablo y Silas, y qué muestra eso?",
              ideas: [
                { id: "cantaban", peso: 35, texto: "A medianoche, Pablo y Silas oraban y cantaban himnos a Dios, y los presos los oían.", formas: ["cantab*", "cantar*", "himnos", "medianoche", "(los|otros) presos (los|les) (oian|escuchaban|oyeron|escucharon)", "oraban"] },
                { id: "carcelero", peso: 35, texto: "El carcelero preguntó qué debía hacer para ser salvo, y creyó con su casa.", formas: ["carcelero*", "ser salvo", "con su casa", "con toda su casa", "con su familia"] },
                { id: "presa", peso: 30, texto: "La palabra de Dios no está presa: lo que le pasó a Pablo sirvió para el progreso del evangelio.", formas: ["(no|nunca) (esta|estaba|queda) (presa|encadenada|atada)", "progreso del evangelio", "(hizo|hicieron|hace|hacen) avanzar", "avanz* el evangelio", "el evangelio avanz*"] },
              ],
              modelo: "A medianoche, Pablo y Silas oraban y cantaban himnos a Dios, y los presos los oían. El carcelero preguntó qué debía hacer para ser salvo y creyó con su casa. Eso muestra que la palabra de Dios no está presa.",
            },
          },
          {
            apoyo: "La palabra de Dios no está presa",
            ref: "2 Timoteo 2:9",
            clave: {
              id: "pr-capellania-3-2-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice: En la cárcel no vale la pena predicar, porque nadie cambia. ¿Qué le respondes?",
              ideas: [
                { id: "buscan", peso: 30, texto: "En la cárcel, muchos buscan a Dios por primera vez.", formas: ["(buscan|busca|buscar|buscaron|buscando) a dios", "primera vez"] },
                { id: "filipos", peso: 40, texto: "En Filipos, los presos oían cantar a Pablo y Silas, y el carcelero creyó con su casa.", formas: ["carcelero*", "con su casa", "ser salvo", "los presos (los|les) (oian|escuchaban|oyeron|escucharon)", "cantab*", "himnos", "filipos"] },
                { id: "presa", peso: 30, texto: "La palabra de Dios no está presa.", formas: ["(no|nunca) (esta|estaba|queda) (presa|encadenada|atada)", "progreso del evangelio", "(hizo|hicieron|hace|hacen) avanzar", "avanz* el evangelio", "el evangelio avanz*"] },
              ],
              errores: [
                { id: "razon", texto: "En la cárcel muchos buscan a Dios por primera vez, y la palabra de Dios no está presa.", formas: ["tiene razon", "le doy la razon"], anula: "filipos" },
              ],
              modelo: "Le respondo que en la cárcel muchos buscan a Dios por primera vez. En Filipos, los presos oían cantar a Pablo y Silas, y el carcelero creyó con su casa. La palabra de Dios no está presa.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La culpa, el perdón y la justicia
    "capellania-3-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué reconoció uno de los ladrones en la cruz?", reverso: "Que padecía con justicia, porque recibía lo que merecían sus hechos.", apoyo: "En la cruz, uno de los ladrones reconoció su culpa: «Nosotros, a la verdad, justamente padecemos, porque recibimos lo que merecieron nuestros hechos»" },
              { frente: "¿Qué le prometió Jesús al ladrón que le pidió que se acordara de él?", reverso: "Que ese mismo día estaría con él en el paraíso.", apoyo: "y Jesús le respondió: «De cierto te digo que hoy estarás conmigo en el paraíso»" },
              { frente: "¿Le quitó el perdón de Cristo la cruz al ladrón?", reverso: "No: siguió en la cruz, porque el perdón no siempre quita las consecuencias.", apoyo: "El perdón de Cristo llegó al ladrón aunque siguió en la cruz: el perdón no siempre quita las consecuencias" },
              { frente: "¿Qué hace el capellán con el delito y con la persona?", reverso: "Ni minimiza el delito ni condena a la persona.", apoyo: "El capellán no minimiza el delito ni condena a la persona" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo se recibe el perdón de Dios?", reverso: "Por la fe en Cristo, con arrepentimiento.", apoyo: "El perdón de Dios: se recibe por la fe en Cristo, con arrepentimiento" },
              { frente: "¿Qué limpia el perdón de Dios?", reverso: "La culpa delante de Dios.", apoyo: "El perdón de Dios: limpia la culpa delante de Dios" },
              { frente: "¿Qué pasa con la sentencia cuando un preso recibe el perdón de Dios?", reverso: "Sigue su curso.", apoyo: "Las consecuencias: la sentencia sigue su curso" },
              { frente: "¿Qué cosas pide Dios juntas en Miqueas 6:8?", reverso: "Hacer justicia, amar misericordia y humillarse ante él.", apoyo: "Dios pide las dos cosas juntas: «solamente hacer justicia, y amar misericordia, y humillarte ante tu Dios»" },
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
            consigna: "¿Es parte del perdón de Dios o de las consecuencias del delito? Lleva cada frase a su grupo.",
            grupos: ["El perdón de Dios", "Las consecuencias del delito"],
            frases: [
              { texto: "Se recibe por la fe en Cristo, con arrepentimiento", grupo: 0 },
              { texto: "Limpia la culpa delante de Dios", grupo: 0 },
              { texto: "Nadie lo puede ganar", grupo: 0 },
              { texto: "La sentencia sigue su curso", grupo: 1 },
              { texto: "El daño a las víctimas sigue presente", grupo: 1 },
            ],
            apoyo: "El perdón de Dios: se recibe por la fe en Cristo, con arrepentimiento. Las consecuencias: la sentencia sigue su curso",
            explica: "El perdón de Dios se recibe por la fe en Cristo, con arrepentimiento, limpia la culpa delante de Dios y no se gana; pero la sentencia sigue su curso y el daño a las víctimas sigue presente.",
          },
          {
            consigna: "Héctor se arrepintió y recibió a Cristo en la prisión. ¿Es parte del perdón de Dios o de las consecuencias del delito? Lleva cada frase a su grupo.",
            grupos: ["El perdón de Dios", "Las consecuencias del delito"],
            frases: [
              { texto: "Su culpa queda limpia delante de Dios", grupo: 0 },
              { texto: "Lo recibió por la fe, sin ganárselo", grupo: 0 },
              { texto: "Cristo lo perdonó, como al ladrón en la cruz", grupo: 0 },
              { texto: "Tiene que cumplir los años de su sentencia", grupo: 1 },
              { texto: "La familia a la que dañó todavía sufre", grupo: 1 },
            ],
            apoyo: "El perdón de Dios: limpia la culpa delante de Dios. Las consecuencias: el daño a las víctimas sigue presente",
            explica: "Por la fe en Cristo, la culpa de Héctor queda limpia delante de Dios, sin que se lo gane; pero su sentencia sigue su curso y el daño a las víctimas sigue presente.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre el perdón y las consecuencias tiene un error. Tócala.",
            frases: [
              "El perdón de Dios se recibe por la fe en Cristo, con arrepentimiento.",
              "El perdón de Dios limpia la culpa delante de Dios.",
              "El perdón de Dios quita la sentencia que dio el tribunal.",
              "La reparación se busca cuando es posible y no hace más daño.",
            ],
            malo: 2,
            correccion: "El perdón de Dios no quita la sentencia: las consecuencias siguen su curso.",
            apoyo: "El perdón de Dios se recibe por la fe y limpia la culpa delante de él, pero no quita las consecuencias del delito",
            explica: "El perdón de Dios es real, aunque las consecuencias sigan: la sentencia sigue su curso.",
          },
          {
            consigna: "Una de estas frases sobre el ladrón en la cruz tiene un error. Tócala.",
            frases: [
              "Uno de los ladrones reconoció que padecía justamente.",
              "Le pidió a Jesús que se acordara de él cuando viniera en su reino.",
              "Jesús le prometió que ese mismo día estaría con él en el paraíso.",
              "Al ser perdonado, el ladrón bajó de la cruz y quedó en libertad.",
            ],
            malo: 3,
            correccion: "El perdón de Cristo llegó al ladrón aunque siguió en la cruz: el perdón no siempre quita las consecuencias.",
            apoyo: "El perdón de Cristo llegó al ladrón aunque siguió en la cruz: el perdón no siempre quita las consecuencias",
            ref: "Lucas 23:42-43",
            explica: "El ladrón recibió el perdón de Cristo, pero siguió en la cruz: el perdón no siempre quita las consecuencias.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El capellán acompaña al preso sin justificarlo ni condenarlo, y tiene presentes a las víctimas",
            ref: "Lucas 23:40-43",
            titulo: "Ernesto no puede dormir",
            relato: [
              "Sirves como capellán voluntario en una prisión del estado. Ernesto cumple una condena larga por un delito que dañó a otra familia.",
              "Una tarde te dice que no puede dormir pensando en el daño que hizo, y que no sabe si Dios lo puede perdonar.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Lo escuchas, sin justificar lo que hizo ni condenarlo como persona.", bien: true, explica: "Es el primer paso: escucharlo sin justificar el delito ni condenarlo como persona." },
                  { texto: "Le dices que no se preocupe tanto, porque cualquiera habría hecho lo mismo.", explica: "Eso justifica el delito, y el capellán no minimiza el delito." },
                  { texto: "Le recuerdas que lo que hizo fue terrible y que merece sentirse así.", explica: "El capellán no minimiza el delito, pero tampoco condena a la persona." },
                ],
                apoyo: "Paso 1, escucharlo sin justificar el delito ni condenarlo como persona",
                explica: "El capellán no minimiza el delito ni condena a la persona: escucha sin justificar ni condenar.",
              },
              {
                tipo: "situacion",
                pregunta: "Ernesto te pregunta: ¿Hay perdón para alguien como yo? ¿Qué le muestras?",
                opciones: [
                  { texto: "Que Cristo perdona al que se arrepiente, como al ladrón en la cruz.", bien: true, explica: "En Cristo hay perdón para el que se arrepiente, como el ladrón en la cruz." },
                  { texto: "Que primero debe pagar su condena, y después Dios lo podrá perdonar.", explica: "El perdón de Dios no se gana: se recibe por la fe en Cristo, con arrepentimiento." },
                  { texto: "Que el perdón de Dios es solo para los que nunca cometieron un delito.", explica: "El ladrón en la cruz reconoció su culpa, y Cristo le prometió el paraíso." },
                ],
                apoyo: "Paso 2, mostrarle que en Cristo hay perdón para el que se arrepiente, como el ladrón en la cruz",
                explica: "El perdón de Dios se recibe por la fe en Cristo, con arrepentimiento; no se gana.",
              },
              {
                tipo: "situacion",
                pregunta: "Ernesto quiere arreglar las cosas con Dios. ¿Qué haces con él?",
                opciones: [
                  { texto: "Oras con él, para que confiese su pecado a Dios y reciba su perdón.", bien: true, explica: "Es el tercer paso: orar con él, para que confiese su pecado a Dios y reciba su perdón." },
                  { texto: "Le das una lista de buenas obras para ganarse el perdón de Dios.", explica: "El perdón de Dios no se gana." },
                  { texto: "Le pides que espere a sentirse digno antes de hablar con Dios de esto.", explica: "El perdón se recibe por la fe en Cristo, con arrepentimiento: no hay que esperar a ser digno." },
                ],
                apoyo: "Paso 3, orar con él, para que confiese su pecado a Dios y reciba su perdón",
                explica: "El capellán ora con el preso para que confiese su pecado a Dios y reciba su perdón.",
              },
              {
                tipo: "situacion",
                pregunta: "Después de orar, Ernesto te pregunta si ahora lo van a dejar salir antes. ¿Qué le explicas?",
                opciones: [
                  { texto: "Que el perdón no quita la sentencia: que la cumpla con un corazón nuevo.", bien: true, explica: "El perdón de Dios no quita la sentencia; se le anima a cumplirla con un corazón nuevo." },
                  { texto: "Que sí: como ya fue perdonado, Dios lo va a sacar pronto de la prisión.", explica: "El perdón no siempre quita las consecuencias: la sentencia sigue su curso." },
                  { texto: "Que vas a pedirle al juez que lo deje salir, porque ya es un hombre nuevo.", explica: "El capellán no promete nada sobre la sentencia: eso lo deciden los tribunales." },
                ],
                apoyo: "Paso 4, explicarle que el perdón de Dios no quita la sentencia, y animarlo a cumplirla con un corazón nuevo",
                explica: "El perdón de Dios es real, aunque las consecuencias sigan: la sentencia sigue su curso, y se cumple con un corazón nuevo.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, acompañarlo en el discipulado, para que crezca en su fe",
                clave: {
                  id: "pr-capellania-3-3-a4-1",
                  tipo: "corta",
                  pregunta: "Después de esa oración, ¿cómo seguirás acompañando a Ernesto?",
                  ideas: [
                    { id: "discipulado", peso: 50, texto: "Acompañarlo en el discipulado, para que crezca en su fe.", formas: ["discipul*", "crezc* en (su|la)", "crec* en (su|la)", "(estudi*|leer|leemos|lee) la biblia", "estudio* biblico*"] },
                    { id: "sentencia", peso: 50, texto: "Animarlo a cumplir su sentencia con un corazón nuevo.", formas: ["corazon nuevo", "nuevo corazon", "(cumpl*|termin*) (su|la) (sentencia|condena)"] },
                  ],
                  errores: [
                    { id: "salir", texto: "El perdón de Dios no quita la sentencia: la cumple con un corazón nuevo.", formas: ["(sacarlo|sacar|liberarlo|librarlo) de la (prision|carcel)", "(ayudarlo|ayudar) a salir"], anula: "sentencia" },
                  ],
                  modelo: "Lo seguiré acompañando en el discipulado, para que crezca en su fe, y lo animaré a cumplir su sentencia con un corazón nuevo.",
                },
              },
            ],
          },
          {
            apoyo: "El capellán no le dice a un preso que es inocente o culpable en su caso legal: eso lo deciden los tribunales",
            ref: "Lucas 23:40-43",
            titulo: "Iván se siente culpable",
            relato: [
              "En la cárcel del condado, después del estudio bíblico, Iván se queda a hablar contigo. Todavía espera su juicio.",
              "Te dice que se siente muy culpable delante de Dios por la vida que llevaba, y te pide que le digas qué hacer.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo lo recibes?",
                opciones: [
                  { texto: "Lo escuchas sin justificar lo que hizo y sin condenarlo como persona.", bien: true, explica: "El capellán no minimiza el delito ni condena a la persona." },
                  { texto: "Le dices que no exagere, que seguro lo que hizo no fue para tanto.", explica: "Eso minimiza la culpa, y el capellán no minimiza el delito." },
                  { texto: "Le dices que ya sabías que era culpable, y que Dios está enojado con él.", explica: "El capellán no condena a la persona: le muestra la verdad y la gracia de Cristo." },
                ],
                apoyo: "El capellán no minimiza el delito ni condena a la persona: le muestra la verdad y la gracia de Cristo",
                explica: "El capellán escucha sin justificar el delito ni condenar a la persona: le muestra la verdad y la gracia de Cristo.",
              },
              {
                tipo: "situacion",
                pregunta: "Iván te pregunta: ¿Usted cree que soy culpable de lo que me acusan?",
                opciones: [
                  { texto: "Que eso lo deciden los tribunales; tú lo acompañas delante de Dios.", bien: true, explica: "El capellán no le dice a un preso que es inocente o culpable en su caso legal: eso lo deciden los tribunales." },
                  { texto: "Que sí: por lo que te contó, seguro que el juez lo va a declarar culpable.", explica: "El capellán no le dice a un preso que es culpable en su caso legal." },
                  { texto: "Que no: tú crees que es inocente, y se lo vas a decir a su abogado.", explica: "El capellán no le dice a un preso que es inocente en su caso legal." },
                ],
                apoyo: "El capellán no le dice a un preso que es inocente o culpable en su caso legal: eso lo deciden los tribunales",
                explica: "Si es inocente o culpable en su caso legal lo deciden los tribunales; el capellán lo acompaña como persona delante de Dios.",
              },
              {
                tipo: "situacion",
                pregunta: "Iván quiere confesar su pecado a Dios. ¿Qué haces?",
                opciones: [
                  { texto: "Oras con él para que confiese su pecado a Dios y reciba su perdón.", bien: true, explica: "Se ora con él para que confiese su pecado a Dios y reciba su perdón." },
                  { texto: "Le dices que primero tiene que contarte a ti todo lo que hizo, sin callar nada.", explica: "Su confesión es a Dios; el capellán ora con él para que confiese su pecado a Dios." },
                  { texto: "Le dices que eso puede esperar hasta que salga libre de la cárcel.", explica: "En Cristo hay perdón para el que se arrepiente: el ladrón en la cruz lo recibió allí mismo." },
                ],
                apoyo: "Paso 3, orar con él, para que confiese su pecado a Dios y reciba su perdón",
                explica: "El capellán ora con el preso para que confiese su pecado a Dios y reciba su perdón.",
              },
              {
                tipo: "explica",
                apoyo: "Lo acompaña como persona delante de Dios",
                clave: {
                  id: "pr-capellania-3-3-a4-2",
                  tipo: "corta",
                  pregunta: "¿Qué le explicas a Iván sobre el perdón de Dios y sobre su caso legal?",
                  ideas: [
                    { id: "perdon", peso: 50, texto: "Que en Cristo hay perdón para el que se arrepiente, como el ladrón en la cruz.", formas: ["arrepient*", "arrepent*", "ladron", "por la fe", "hay perdon", "perdon para"] },
                    { id: "tribunales", peso: 50, texto: "Que si es inocente o culpable en su caso legal lo deciden los tribunales.", formas: ["tribunal*", "lo (decide|deciden|decidira|decidiran|decidan)", "(juez|jueces|corte) (decide*|deciden)", "no (me|le|te) toca decir"] },
                  ],
                  errores: [
                    { id: "veredicto", texto: "El capellán no le dice a un preso que es inocente o culpable en su caso legal: eso lo deciden los tribunales.", formas: ["(digo|dire|creo|pienso) que (es|eres) (culpable|inocente)", "(declarese|declararse|declare|declares) culpable", "carta al juez"], anula: "tribunales" },
                  ],
                  modelo: "Le explico que en Cristo hay perdón para el que se arrepiente, como el ladrón en la cruz. Y que si es inocente o culpable en su caso lo deciden los tribunales; yo lo acompaño como persona delante de Dios.",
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
            caso: "Un preso te dice: Quiero pedirle perdón a la familia que dañé. ¿Me ayuda a conseguir su dirección para escribirles?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que lo haga solo por los caminos de la ley, sin buscar a la víctima.", bien: true, explica: "Si quiere reparar el daño, lo hace solo por los caminos que permite la ley y sin volver a herir a la víctima, nunca buscándola por su cuenta." },
              { texto: "Que sí: le consigues la dirección, porque pedir perdón siempre es bueno.", explica: "Nunca se busca a la víctima por su cuenta: eso puede volver a herirla." },
              { texto: "Que no piense más en esa familia, porque ahora lo importante es él.", explica: "El capellán tiene presentes a las víctimas sin dejar de servir al preso." },
              { texto: "Que les escriba por su cuenta y les pida que lo perdonen pronto.", explica: "No se busca a la víctima por su cuenta, y no se le pide que perdone pronto." },
            ],
            apoyo: "Si el preso quiere reparar el daño, lo hace solo por los caminos que permite la ley y sin volver a herir a la víctima, nunca buscándola por su cuenta",
            explica: "Si el preso quiere reparar el daño, lo hace solo por los caminos que permite la ley y sin volver a herir a la víctima, nunca buscándola por su cuenta.",
          },
          {
            caso: "Un voluntario de tu equipo te dice: Las víctimas de estos hombres son unos rencorosos si no los perdonan ya.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que de las víctimas no se habla con desprecio ni se las apura a perdonar.", bien: true, explica: "El capellán no habla de las víctimas con desprecio ni pide que perdonen pronto." },
              { texto: "Que tiene razón: las víctimas deben perdonar pronto si son cristianas.", explica: "El capellán no pide que perdonen pronto: detrás de muchos delitos hay víctimas que sufren." },
              { texto: "Que mejor no se hable nunca del daño, para no incomodar a los presos.", explica: "El capellán no minimiza el delito: tiene presentes a las víctimas." },
              { texto: "Que es verdad, pero que no lo diga en voz tan alta delante de los guardias.", explica: "No se habla de las víctimas con desprecio, ni en voz alta ni en voz baja." },
            ],
            apoyo: "El capellán no habla de ellas con desprecio ni pide que perdonen pronto",
            explica: "Detrás de muchos delitos hay víctimas que sufren: el capellán no habla de ellas con desprecio ni pide que perdonen pronto.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre las víctimas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Detrás de muchos delitos hay víctimas que sufren.", verdad: true, explica: "Por eso el capellán tiene presentes a las víctimas sin dejar de servir al preso.", apoyo: "Detrás de muchos delitos hay víctimas que sufren" },
              { texto: "El capellán les pide a las víctimas que perdonen pronto al preso.", verdad: false, explica: "El capellán no habla de las víctimas con desprecio ni pide que perdonen pronto.", apoyo: "El capellán no habla de ellas con desprecio ni pide que perdonen pronto" },
              { texto: "Al interceder por Onésimo, Pablo también pensó en el que había sido dañado.", verdad: true, explica: "Pablo escribió: «Y si en algo te dañó, o te debe, ponlo a mi cuenta».", apoyo: "Cuando Pablo intercedió por Onésimo, también pensó en el que había sido dañado", ref: "Filemón 1:15-18" },
            ],
          },
          {
            consigna: "Sobre la justicia y la misericordia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Si el preso quiere reparar el daño, puede buscar a la víctima por su cuenta.", verdad: false, explica: "Lo hace solo por los caminos que permite la ley y sin volver a herir a la víctima, nunca buscándola por su cuenta.", apoyo: "Si el preso quiere reparar el daño, lo hace solo por los caminos que permite la ley y sin volver a herir a la víctima, nunca buscándola por su cuenta" },
              { texto: "En Miqueas 6:8, Dios pide hacer justicia y amar misericordia.", verdad: true, explica: "Dios pide las dos cosas juntas: hacer justicia, amar misericordia y humillarse ante él.", apoyo: "Dios pide las dos cosas juntas: «solamente hacer justicia, y amar misericordia, y humillarte ante tu Dios»", ref: "Miqueas 6:8" },
              { texto: "Para servir bien al preso, el capellán tiene que olvidarse de las víctimas.", verdad: false, explica: "El capellán acompaña al preso sin justificarlo ni condenarlo, y tiene presentes a las víctimas.", apoyo: "El capellán acompaña al preso sin justificarlo ni condenarlo, y tiene presentes a las víctimas" },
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
            apoyo: "El perdón de Cristo llegó al ladrón aunque siguió en la cruz: el perdón no siempre quita las consecuencias",
            ref: "Lucas 23:40-43",
            clave: {
              id: "pr-capellania-3-3-a7-1",
              tipo: "corta",
              pregunta: "¿En qué se diferencia el perdón de Dios de las consecuencias de un delito? Usa el ejemplo del ladrón en la cruz.",
              ideas: [
                { id: "perdon", peso: 50, texto: "El perdón de Dios se recibe por la fe en Cristo, con arrepentimiento, y limpia la culpa delante de él: Jesús le prometió el paraíso al ladrón.", formas: ["por la fe", "arrepent*", "arrepient*", "limpia (la|su|nuestra) culpa", "paraiso", "(lo|le) perdono", "(recibe|recibio|recibimos) (el|su) perdon"] },
                { id: "consecuencias", peso: 50, texto: "Pero el perdón no siempre quita las consecuencias: el ladrón siguió en la cruz, y la sentencia sigue su curso.", formas: ["siguio en la cruz", "quedo en la cruz", "murio en la cruz", "(no|nunca) (quita|quito|borra|borro|elimina|elimino) (las|la|su|sus)", "sigue su curso", "(las|sus) consecuencias (siguen|continuan|quedan)", "(cumplir|cumple|cumplio|pagar|paga|pago) (la|su) (sentencia|condena|castigo)"] },
              ],
              errores: [
                { id: "quita", texto: "El perdón de Dios no quita las consecuencias: la sentencia sigue su curso.", formas: ["(perdon|dios|cristo) (quita|quito|borra|borro|elimina) (la|las|su|sus) (sentencia|consecuencias|condena|castigo)", "(bajo|salio) de la cruz"], anula: "consecuencias" },
              ],
              modelo: "El perdón de Dios se recibe por la fe en Cristo, con arrepentimiento, y limpia la culpa delante de él: Jesús le prometió el paraíso al ladrón. Pero el perdón no quita las consecuencias: el ladrón siguió en la cruz.",
            },
          },
          {
            apoyo: "El perdón de Dios es real, aunque las consecuencias sigan",
            ref: "Lucas 23:40-43",
            clave: {
              id: "pr-capellania-3-3-a7-2",
              tipo: "corta",
              pregunta: "Un preso te dice: Si Dios ya me perdonó, ¿por qué sigo preso? ¿Qué le explicas?",
              ideas: [
                { id: "real", peso: 40, texto: "Que el perdón de Dios es real: limpia su culpa delante de Dios.", formas: ["es real", "(dios|cristo|jesus) (si|ya) (te|lo|le) perdono", "(limpia|limpio) (la|tu|su) culpa", "(estas|esta) perdonado", "delante de dios"] },
                { id: "consecuencias", peso: 60, texto: "Pero el perdón no quita las consecuencias: la sentencia sigue su curso, como el ladrón que siguió en la cruz.", formas: ["siguio en la cruz", "quedo en la cruz", "murio en la cruz", "(no|nunca) (quita|quito|borra|borro|elimina|elimino) (las|la|su|sus)", "sigue su curso", "(las|sus) consecuencias (siguen|continuan|quedan)", "(cumplir|cumple|cumplio|pagar|paga|pago) (la|su|tu) (sentencia|condena|castigo)"] },
              ],
              errores: [
                { id: "quita", texto: "El perdón de Dios no quita las consecuencias: la sentencia sigue su curso.", formas: ["(perdon|dios|cristo) (quita|quito|borra|borro|elimina) (la|las|su|sus|tu|tus) (sentencia|consecuencias|condena|castigo)", "(dios|cristo) (te|lo) (sacara|sacar)"], anula: "consecuencias" },
              ],
              modelo: "Le explico que el perdón de Dios es real y limpia su culpa delante de Dios. Pero el perdón no quita las consecuencias: la sentencia sigue su curso, como el ladrón que siguió en la cruz aunque Jesús lo perdonó.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Las familias de los presos
    "capellania-3-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Cuando alguien entra a la cárcel, ¿qué pierde también su familia?", reverso: "El sueldo, la compañía y, a veces, la casa.", apoyo: "Cuando alguien entra a la cárcel, su familia también pierde: el sueldo, la compañía, a veces la casa, y muchas veces carga con la vergüenza" },
              { frente: "¿Cómo sufren muchas veces los hijos de los presos?", reverso: "En silencio.", apoyo: "Los hijos sufren en silencio" },
              { frente: "En ese tiempo difícil, ¿qué puede ser la iglesia para la familia de un preso?", reverso: "Su familia.", apoyo: "La iglesia puede ser su familia en ese tiempo" },
              { frente: "Según el Salmo 68, ¿de quiénes es padre Dios?", reverso: "De los huérfanos; y es defensor de las viudas.", apoyo: "Dios se presenta así: «Padre de huérfanos y defensor de viudas Es Dios en su santa morada»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué le cuestan a la familia las visitas, las llamadas y las cuentas de la cárcel?", reverso: "Tiempo y dinero.", apoyo: "Las visitas, las llamadas y las cuentas de la cárcel, que cuestan tiempo y dinero" },
              { frente: "¿Qué hacen a veces los hijos que extrañan a su papá o a su mamá presos?", reverso: "Se culpan o se enojan.", apoyo: "Los hijos que extrañan a su papá o a su mamá, y a veces se culpan o se enojan" },
              { frente: "¿Qué incertidumbre vive la familia de un preso?", reverso: "No saber cómo terminará el juicio ni cuándo será la salida.", apoyo: "La incertidumbre sobre el juicio o sobre la fecha de salida" },
              { frente: "¿Qué miedo acompaña a la vergüenza de la familia?", reverso: "El miedo de que otros se enteren.", apoyo: "La vergüenza y el miedo de que otros se enteren" },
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
            consigna: "Completa lo que pierde la familia de un preso.",
            texto: "Cuando alguien entra a la cárcel, su familia pierde el [[sueldo]], la [[compañía]] y a veces la casa, y los [[hijos]] sufren en silencio.",
            distractores: ["miedo", "vergüenza", "jueces"],
            errores: {
              miedo: "La familia no pierde el miedo: carga con el miedo de que otros se enteren. Lo que pierde es el sueldo.",
              "vergüenza": "La familia carga con la vergüenza; lo que pierde es la compañía.",
              jueces: "Los que sufren en silencio son los hijos.",
            },
            apoyo: "Cuando alguien entra a la cárcel, su familia también pierde: el sueldo, la compañía, a veces la casa, y muchas veces carga con la vergüenza",
            explica: "Cuando alguien entra a la cárcel, su familia pierde el sueldo, la compañía y a veces la casa, y los hijos sufren en silencio.",
          },
          {
            consigna: "Completa lo que viven los hijos de un preso.",
            texto: "Los hijos [[extrañan]] a su papá o a su mamá, y a veces se [[culpan]] o se [[enojan]].",
            distractores: ["olvidan", "alegran", "calman"],
            errores: {
              olvidan: "Los hijos extrañan a su papá o a su mamá.",
              alegran: "A veces los hijos se culpan por lo que pasó.",
              calman: "A veces los hijos se enojan.",
            },
            apoyo: "Los hijos que extrañan a su papá o a su mamá, y a veces se culpan o se enojan",
            explica: "Los hijos de los presos extrañan a su papá o a su mamá, y a veces se culpan o se enojan; muchas veces sufren en silencio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre lo que vive la familia de un preso: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Las visitas, las llamadas y las cuentas de la cárcel cuestan tiempo y dinero.", verdad: true, explica: "Es una de las cargas que vive la familia de un preso.", apoyo: "Las visitas, las llamadas y las cuentas de la cárcel, que cuestan tiempo y dinero" },
              { texto: "La familia de un preso vive tranquila, sin miedo de que otros se enteren.", verdad: false, explica: "La familia vive la vergüenza y el miedo de que otros se enteren.", apoyo: "La vergüenza y el miedo de que otros se enteren" },
              { texto: "Los hijos de los presos muchas veces sufren en silencio.", verdad: true, explica: "Los hijos sufren en silencio: extrañan a su papá o a su mamá.", apoyo: "Los hijos sufren en silencio" },
            ],
          },
          {
            consigna: "Sobre la familia de un preso: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La familia de un preso siempre sabe cuándo saldrá su ser querido.", verdad: false, explica: "La familia vive la incertidumbre sobre el juicio o sobre la fecha de salida.", apoyo: "La incertidumbre sobre el juicio o sobre la fecha de salida" },
              { texto: "Cuando alguien entra a la cárcel, su familia también pierde.", verdad: true, explica: "Pierde el sueldo, la compañía, a veces la casa, y muchas veces carga con la vergüenza.", apoyo: "Cuando alguien entra a la cárcel, su familia también pierde: el sueldo, la compañía, a veces la casa, y muchas veces carga con la vergüenza" },
              { texto: "Los hijos de un preso nunca se culpan por lo que pasó.", verdad: false, explica: "Los hijos extrañan a su papá o a su mamá, y a veces se culpan o se enojan.", apoyo: "Los hijos que extrañan a su papá o a su mamá, y a veces se culpan o se enojan" },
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
            consigna: "¿Así es la iglesia que juzga o la iglesia que acompaña? Lleva cada frase a su grupo.",
            grupos: ["La iglesia que juzga", "La iglesia que acompaña"],
            frases: [
              { texto: "Habla del delito a escondidas", grupo: 0 },
              { texto: "Aparta a los hijos del preso", grupo: 0 },
              { texto: "Deja sola a la esposa o al esposo", grupo: 0 },
              { texto: "Calla lo que no le toca y ayuda", grupo: 1 },
              { texto: "Recibe a los hijos con cariño y les busca mentores", grupo: 1 },
              { texto: "Ayuda en lo práctico y ora con la familia", grupo: 1 },
            ],
            apoyo: "Juzga: aparta a los hijos del preso. Acompaña: los recibe con cariño y les busca mentores",
            explica: "La iglesia que juzga habla del delito a escondidas, aparta a los hijos y deja sola a la esposa o al esposo; la que acompaña calla lo que no le toca, recibe a los hijos con cariño, les busca mentores, ayuda en lo práctico y ora con la familia.",
          },
          {
            consigna: "El esposo de la hermana Rosa está preso. ¿La iglesia la juzga o la acompaña? Lleva cada frase a su grupo.",
            grupos: ["La juzga", "La acompaña"],
            frases: [
              { texto: "En el pasillo, unos hermanos comentan el delito de su esposo", grupo: 0 },
              { texto: "No dejan que sus hijos jueguen con los otros niños", grupo: 0 },
              { texto: "Desde que pasó, nadie la llama ni la visita", grupo: 0 },
              { texto: "Le ayudan a pagar una cuenta y oran con ella", grupo: 1 },
              { texto: "Un hermano maduro es mentor de su hijo mayor", grupo: 1 },
              { texto: "Nadie le pregunta por el delito; solo le ofrecen ayuda", grupo: 1 },
            ],
            apoyo: "Juzga: deja sola a la esposa o al esposo. Acompaña: ayuda en lo práctico y ora con la familia",
            explica: "Comentar el delito, apartar a los hijos o dejarla sola es juzgar; acompañar es callar lo que no le toca, ayudar en lo práctico, orar con la familia y buscar mentores para los niños.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "La esposa de un preso te dice: Me da vergüenza volver a la iglesia; todos van a hablar de mi esposo.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la iglesia la acompaña: la ayuda en lo práctico y ora con ella.", bien: true, explica: "La iglesia que acompaña no deja sola a la esposa del preso: ayuda en lo práctico y ora con la familia." },
              { texto: "Que tiene razón, y que mejor espere a que su esposo salga para volver.", explica: "Así se queda sola, y la iglesia que acompaña no deja sola a la esposa o al esposo." },
              { texto: "Que no le importe lo que digan, porque su esposo es el culpable y no ella.", explica: "La iglesia no juzga ni habla del delito: calla lo que no le toca y ayuda." },
              { texto: "Que les cuente a todos lo que pasó, así ya no tendrán de qué hablar.", explica: "Lo que pasó le pertenece a la familia; la iglesia calla lo que no le toca." },
            ],
            apoyo: "Juzga: deja sola a la esposa o al esposo. Acompaña: ayuda en lo práctico y ora con la familia",
            ref: "Isaías 1:17",
            explica: "La iglesia que acompaña no deja sola a la esposa o al esposo del preso: calla lo que no le toca, ayuda en lo práctico y ora con la familia.",
          },
          {
            caso: "Una maestra de la escuela dominical te dice: El papá de Daniel está preso; ¿lo cuento en la clase para que oren por él?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no lo cuente: esa información le pertenece a la familia.", bien: true, explica: "Nunca se cuenta a otros que un niño tiene a su papá o a su mamá en la cárcel." },
              { texto: "Que sí, pero que no diga el delito: solo que su papá está preso.", explica: "Nunca se cuenta a otros que un niño tiene a su papá o a su mamá en la cárcel." },
              { texto: "Que lo cuente, porque así los niños entenderán por qué Daniel está triste.", explica: "Esa información le pertenece a la familia, no a la clase." },
              { texto: "Que lo cuente solo a las otras maestras, para que oren en secreto.", explica: "Tampoco se cuenta a otras maestras: esa información le pertenece a la familia." },
            ],
            apoyo: "Nunca cuentes a otros que un niño tiene a su papá o a su mamá en la cárcel. Esa información le pertenece a la familia",
            explica: "Nunca se cuenta a otros que un niño tiene a su papá o a su mamá en la cárcel: esa información le pertenece a la familia.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, informarse en el programa Angel Tree y seguir sus reglas, o coordinar con el capellán de la cárcel",
            situacion: "Tu iglesia quiere que los hijos de los presos de tu ciudad reciban un regalo en Navidad, y te piden organizarlo.",
            escenas: [
              {
                id: "e1",
                narra: "Es noviembre y en la iglesia hay muchas ganas de ayudar.",
                pregunta: "¿Por dónde empiezas?",
                opciones: [
                  { texto: "Te informas en Angel Tree y sigues sus reglas, o hablas con el capellán.", valor: 2, explica: "Es el primer paso: informarse en el programa Angel Tree y seguir sus reglas, o coordinar con el capellán de la cárcel.", siguiente: "e2" },
                  { texto: "Vas a la cárcel a pedirles a los presos los nombres de sus hijos y sus casas.", valor: 0, explica: "Se empieza por el programa Angel Tree o coordinando con el capellán de la cárcel, que sigue las reglas de la institución.", siguiente: "e1b" },
                  { texto: "Compras regalos de todo tipo y los llevas a la cárcel para repartirlos.", valor: 0, explica: "En la cárcel solo entra lo permitido; los regalos llegan a los niños por el programa o con el capellán.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "El capellán de la cárcel te explica que para esto hay un camino ordenado.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Sigues las reglas de Angel Tree o lo que coordine el capellán.", valor: 2, explica: "La ayuda de Navidad se hace con el programa Angel Tree y sus reglas, o coordinando con el capellán.", siguiente: "e2" },
                  { texto: "Sigues por tu cuenta, porque así los regalos llegan más rápido.", valor: 0, explica: "Se siguen las reglas del programa o se coordina con el capellán de la cárcel.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Recibes los nombres de los niños y lo que sus padres desean regalarles.",
                pregunta: "¿Qué regalos compras?",
                opciones: [
                  { texto: "Lo que desean sus padres, con una tarjeta en nombre de su papá o mamá.", valor: 2, explica: "Se compran y se envuelven los regalos, con una tarjeta en nombre de su papá o de su mamá." },
                  { texto: "Lo que tú crees que les gustará más, aunque no sea lo que pidieron.", valor: 1, explica: "Regalar es bueno, pero el programa hace llegar lo que sus padres desean regalarles." },
                  { texto: "Los mismos juguetes para todos los niños, con una tarjeta de la iglesia.", valor: 0, explica: "El regalo llega en nombre de su papá o de su mamá: son los padres presos los que hacen llegar un regalo a sus hijos." },
                ],
              },
              {
                id: "e3",
                narra: "Los regalos ya están envueltos y con su tarjeta.",
                pregunta: "¿Cómo los entregas?",
                opciones: [
                  { texto: "En una fiesta en la iglesia o en las casas, con el permiso de la familia.", valor: 2, explica: "Se entregan en una fiesta en la iglesia o en las casas, con el permiso de la familia." },
                  { texto: "En una fiesta en la iglesia, y les pides a las familias que se queden al culto.", valor: 1, explica: "La fiesta está bien, pero a las familias se las invita sin presión." },
                  { texto: "Llegas sin avisar a la escuela de cada niño, para darle la sorpresa allí.", valor: 0, explica: "Se entregan con el permiso de la familia; y que un niño tiene a su papá o a su mamá en la cárcel no se cuenta a otros." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 2, recibir los nombres de los niños y lo que sus padres desean regalarles",
            situacion: "El capellán de la cárcel del condado te pide ayuda para que los presos hagan llegar un regalo de Navidad a sus hijos.",
            escenas: [
              {
                id: "e1",
                narra: "El capellán va a darte una lista para preparar los regalos.",
                pregunta: "¿Qué necesitas que traiga la lista?",
                opciones: [
                  { texto: "Los nombres de los niños y lo que sus padres desean regalarles.", valor: 2, explica: "Es el segundo paso: recibir los nombres de los niños y lo que sus padres desean regalarles." },
                  { texto: "El delito de cada padre, para saber a qué familias ayudar primero.", valor: 0, explica: "El delito no hace falta ni le toca a la iglesia: se reciben los nombres y lo que los padres desean regalar." },
                  { texto: "Solo los nombres de los niños, y tú decides qué regalarle a cada uno.", valor: 1, explica: "Faltan los deseos de los padres: el regalo es de su papá o de su mamá." },
                ],
              },
              {
                id: "e2",
                narra: "Una hermana del equipo propone anunciar en el culto los nombres de los niños y de sus padres presos.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que no: esa información le pertenece a cada familia.", valor: 2, explica: "Nunca se cuenta a otros que un niño tiene a su papá o a su mamá en la cárcel." },
                  { texto: "Que sí, para que toda la iglesia ore por cada familia.", valor: 0, explica: "Que un niño tiene a su papá o a su mamá en la cárcel no se cuenta: esa información le pertenece a la familia." },
                  { texto: "Que solo diga los nombres de los niños y el de la cárcel.", valor: 0, explica: "Tampoco así: esa información le pertenece a la familia." },
                ],
              },
              {
                id: "e3",
                narra: "Llega el día de entregar los regalos.",
                pregunta: "¿Qué tarjeta lleva cada regalo?",
                opciones: [
                  { texto: "Una tarjeta en nombre de su papá o de su mamá, que se lo envía.", valor: 2, explica: "Cada regalo lleva una tarjeta en nombre de su papá o de su mamá." },
                  { texto: "Una tarjeta que diga que es un regalo de la iglesia para los pobres.", valor: 0, explica: "El regalo es de su papá o de su mamá: la tarjeta va en su nombre." },
                  { texto: "Una tarjeta con un versículo, sin decir de parte de quién es el regalo.", valor: 1, explica: "Un versículo es bueno, pero la tarjeta va en nombre de su papá o de su mamá." },
                ],
              },
              {
                id: "e4",
                narra: "En la entrega conoces a la abuela que cría a dos de los niños.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "La invitas a la iglesia sin presión y le ofreces acompañamiento.", valor: 2, explica: "Se invita a las familias a la iglesia, sin presión, y se les ofrece acompañamiento durante el año." },
                  { texto: "Le dices que los regalos del año que viene dependen de que vengan.", valor: 0, explica: "Se las invita sin presión: la ayuda no se condiciona." },
                  { texto: "La invitas al culto, y luego no vuelves a llamarla en todo el año.", valor: 1, explica: "Invitarla está bien, pero se sigue en contacto durante el año, con mentores y apoyo." },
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
            apoyo: "La iglesia la acompaña sin juzgar: ayuda en lo práctico, da mentores a los niños",
            ref: "Isaías 1:17",
            clave: {
              id: "pr-capellania-3-4-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo acompaña la iglesia a la familia de un preso, en vez de juzgarla?",
              ideas: [
                { id: "calla", peso: 34, texto: "Calla lo que no le toca: no habla del delito a escondidas.", formas: ["calla*", "lo que no le toca", "(no|sin|nunca) (habla|hablar|hablamos|comenta|comentar|comentamos|chismea|chismear|cuenta|contar|contamos) (del|de|el|sobre|lo)"] },
                { id: "hijos", peso: 33, texto: "Recibe a los hijos con cariño y les busca mentores.", formas: ["mentores", "(un|una|su|sus) (mentor|mentora)", "con carino", "(recibe|recibir|recibimos|acoge|acoger|acogemos|abraza|abrazar|cuida|cuidar|cuidamos) a (los|sus) (hijos|ninos)"] },
                { id: "practico", peso: 33, texto: "Ayuda en lo práctico y ora con la familia.", formas: ["en lo practico", "ayuda practica", "(ora|orar|oramos|orando) (con|por) (la|ellos|ella|el|su|sus)"] },
              ],
              errores: [
                { id: "escondidas", texto: "La iglesia que acompaña no habla del delito a escondidas: calla lo que no le toca.", formas: ["(habla|hablar|hablan|comenta|comentan|comentar) del delito", "chismea*"], anula: "calla" },
              ],
              modelo: "La iglesia calla lo que no le toca y no habla del delito a escondidas. Recibe a los hijos con cariño y les busca mentores, ayuda en lo práctico y ora con la familia.",
            },
          },
          {
            apoyo: "Dios es padre de huérfanos y defensor de viudas, nos pide hacer justicia al huérfano y amparar a la viuda",
            ref: "Salmos 68:5-6",
            clave: {
              id: "pr-capellania-3-4-a7-2",
              tipo: "corta",
              pregunta: "¿Por qué la iglesia acompaña a las familias de los presos? Responde con la Biblia.",
              ideas: [
                { id: "huerfanos", peso: 50, texto: "Dios es padre de huérfanos y defensor de viudas, y pide hacer justicia al huérfano y amparar a la viuda.", formas: ["huerfano*", "viuda*", "ampar*", "defensor"] },
                { id: "familia", peso: 50, texto: "Los hijos sufren en silencio, y la iglesia puede ser su familia: también son nuestros niños.", formas: ["(ser|es|sea|somos|como) (su|una) familia", "nuestros (ninos|hijos)", "(sufren|sufre) en silencio", "tambien son (nuestros|de)"] },
              ],
              modelo: "Porque Dios es padre de huérfanos y defensor de viudas, y nos pide hacer justicia al huérfano y amparar a la viuda. Los hijos de los presos sufren en silencio: la iglesia puede ser su familia, porque también son nuestros niños.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. La prudencia y los límites
    "capellania-3-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Enviados como ovejas en medio de lobos, ¿cómo pidió Jesús que fueran los suyos?", reverso: "Prudentes como serpientes y sencillos como palomas.", apoyo: "Jesús envió a los suyos sabiendo el peligro: «yo os envío como a ovejas en medio de lobos; sed, pues, prudentes como serpientes, y sencillos como palomas»" },
              { frente: "En la cárcel, ¿qué buscan algunos presos en lugar de buscar a Dios?", reverso: "Favores.", apoyo: "Algunos presos buscan sinceramente a Dios; otros buscan favores" },
              { frente: "¿Qué es la cárcel, además de un lugar de mucha necesidad?", reverso: "Un lugar de peligro y de manipulación.", apoyo: "La cárcel es un lugar de mucha necesidad, pero también de peligro y de manipulación" },
              { frente: "Según 2 Corintios 8:21, ¿cómo hace todo el capellán?", reverso: "Honradamente, delante del Señor y delante de los hombres.", apoyo: "Y el capellán hace todo a la luz: «procurando hacer las cosas honradamente, no sólo delante del Señor sino también delante de los hombres»" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Proverbios 14:15, ¿qué hace el avisado?", reverso: "Mira bien sus pasos.", apoyo: "El sabio advierte: «El simple todo lo cree; Mas el avisado mira bien sus pasos»" },
              { frente: "El capellán ama a todos, pero ¿qué no es?", reverso: "Ingenuo.", apoyo: "El capellán ama a todos, pero no es ingenuo" },
              { frente: "¿Qué puede costar una regla rota en la cárcel?", reverso: "La seguridad de todos y el programa de la iglesia en esa cárcel.", apoyo: "Una regla rota puede costar la seguridad de todos y el programa de la iglesia en esa cárcel" },
              { frente: "¿Qué se puede entrar o sacar de la cárcel sin permiso?", reverso: "Nada: ni una carta, ni un dulce, ni un mensaje.", apoyo: "Nunca entres ni saques nada sin permiso: ni una carta, ni un dulce, ni un mensaje" },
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
            consigna: "¿Es compasión prudente o es ingenuidad? Lleva cada frase a su grupo.",
            grupos: ["Compasión prudente", "Ingenuidad"],
            frases: [
              { texto: "Escucha, ora y sigue las reglas", grupo: 0 },
              { texto: "No da sus datos personales", grupo: 0 },
              { texto: "Avisa al capellán cuando algo la incomoda", grupo: 0 },
              { texto: "Ama al preso diciéndole que no", grupo: 0 },
              { texto: "Cree todo y hace favores a escondidas", grupo: 1 },
              { texto: "Da su teléfono y su dirección", grupo: 1 },
              { texto: "Se guarda lo que la incomoda para no quedar mal", grupo: 1 },
              { texto: "Cree que amar es decir siempre que sí", grupo: 1 },
            ],
            apoyo: "Prudente: escucha, ora y sigue las reglas. Ingenua: cree todo y hace favores a escondidas",
            explica: "La compasión prudente escucha, ora, sigue las reglas, no da sus datos, avisa al capellán y ama diciendo que no; la ingenuidad cree todo, hace favores a escondidas, da su teléfono, se guarda lo que la incomoda y cree que amar es decir siempre que sí.",
          },
          {
            consigna: "Lucía es voluntaria en una prisión. ¿Lo que hace es compasión prudente o ingenuidad? Lleva cada frase a su grupo.",
            grupos: ["Compasión prudente", "Ingenuidad"],
            frases: [
              { texto: "Ora con un preso triste y respeta el horario de la visita", grupo: 0 },
              { texto: "Cuando un preso le pide su número, le dice que no con amabilidad", grupo: 0 },
              { texto: "Le cuenta al capellán un pedido que la dejó incómoda", grupo: 0 },
              { texto: "Le pasa a un preso una carta de su novia, a escondidas", grupo: 1 },
              { texto: "Le da su dirección a un preso para que le escriba", grupo: 1 },
              { texto: "No cuenta un pedido extraño, para no quedar mal", grupo: 1 },
            ],
            apoyo: "Prudente: avisa al capellán cuando algo la incomoda. Ingenua: se lo guarda para no quedar mal",
            explica: "Orar, decir que no con amabilidad y avisar al capellán es compasión prudente; pasar cartas a escondidas, dar sus datos o guardarse lo que la incomoda es ingenuidad.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa las señales de manipulación que enseña la lección.",
            texto: "Son señales de manipulación los [[halagos]], las historias de [[urgencia]] y los pedidos de [[dinero]] o de contacto fuera de la cárcel.",
            distractores: ["saludos", "fe", "oración"],
            errores: {
              saludos: "La señal es el halago, como decir: usted es el único que me entiende.",
              fe: "La señal son las historias de urgencia para que el voluntario rompa una regla.",
              "oración": "Pedir oración no es una señal de manipulación; los pedidos de dinero sí lo son.",
            },
            apoyo: "Los pedidos de dinero, de datos personales o de contacto fuera de la cárcel",
            explica: "Los halagos, las historias de urgencia para que el voluntario rompa una regla y los pedidos de dinero, de datos personales o de contacto fuera de la cárcel son señales de manipulación.",
          },
          {
            consigna: "Completa dos maneras en que un preso puede intentar manipular a un voluntario.",
            texto: "Un preso puede intentar [[separar]] al voluntario de su capellán o de su equipo, y pedirle [[favores]] pequeños que después [[crecen]].",
            distractores: ["acercar", "consejos", "terminan"],
            errores: {
              acercar: "La señal es intentar separar al voluntario de su capellán o de su equipo.",
              consejos: "La señal son los pequeños favores: primero una estampilla, después una llamada.",
              terminan: "Los pequeños favores crecen: primero una estampilla, después una llamada, después un paquete.",
            },
            apoyo: "Los intentos de separar al voluntario de su capellán o de su equipo",
            explica: "Separar al voluntario de su capellán o de su equipo, y pedirle pequeños favores que crecen (primero una estampilla, después una llamada, después un paquete), son señales de manipulación.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada frase de un preso con la señal de manipulación que muestra.",
            pares: [
              ["Usted es el único que me entiende", "Los halagos"],
              ["Ya me dio una estampilla; ahora solo una llamada", "Los pequeños favores que crecen"],
              ["Es urgente: por esta vez, rompa la regla", "Una historia de urgencia"],
              ["Deme su teléfono para escribirle afuera", "Un pedido de contacto fuera de la cárcel"],
              ["No le cuente al capellán; él no entiende", "Separar al voluntario de su capellán"],
            ],
            apoyo: "Los pequeños favores que crecen: primero una estampilla, después una llamada, después un paquete",
            explica: "Los halagos, los pequeños favores que crecen, las historias de urgencia, los pedidos de dinero, de datos o de contacto fuera de la cárcel y los intentos de separar al voluntario de su capellán son señales de manipulación.",
          },
          {
            consigna: "¿Qué señal de manipulación hay en cada pedido? Une cada uno con su señal.",
            pares: [
              ["Nadie en su iglesia me trata como usted", "Un halago"],
              ["Mi hijo está grave: pásele este papel a mi esposa hoy", "Una historia de urgencia para romper una regla"],
              ["Mándele algo a mi familia; yo se lo pago al salir", "Un pedido de dinero"],
              ["Esto queda entre usted y yo; no se lo cuente a nadie", "Un intento de separarlo de su equipo"],
            ],
            apoyo: "Las historias de urgencia para que el voluntario rompa una regla",
            explica: "El halago, la historia de urgencia para romper una regla, el pedido de dinero y el intento de separar al voluntario de su equipo son señales de manipulación.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Ama a cada preso sin ser ingenuo: conoce las señales de la manipulación, no hace favores a escondidas, no da sus datos, avisa a su supervisor y guarda la confianza con sus límites",
            ref: "Mateo 10:16",
            situacion: "Sirves como voluntario en el estudio bíblico de una prisión. Desde hace unas semanas, un preso llamado Rubén se te acerca al terminar.",
            escenas: [
              {
                id: "e1",
                narra: "Rubén te dice: Usted es el único que me entiende. ¿Me regala una estampilla para escribirle a mi mamá?",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le agradeces, pero le dices que no puedes darle nada sin permiso.", valor: 2, explica: "Nunca se entra ni se saca nada sin permiso, y el halago es una de las señales de la manipulación.", siguiente: "e2" },
                  { texto: "Le das la estampilla a escondidas: es algo pequeño y es para su mamá.", valor: 0, explica: "Los pequeños favores crecen: primero una estampilla, después una llamada, después un paquete.", siguiente: "e1b" },
                  { texto: "Le dices que no, pero no le cuentas al capellán lo que te pidió.", valor: 1, explica: "Decir que no está bien, pero también se avisa al capellán supervisor.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "A la semana, Rubén te pide algo más: que llames a su hermano y le des un mensaje.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le dices que no, y le cuentas al capellán supervisor los dos pedidos.", valor: 2, explica: "Se dice que no con amabilidad y se avisa al capellán supervisor.", siguiente: "e2" },
                  { texto: "Haces la llamada, porque ya le ayudaste una vez y no quieres fallarle.", valor: 0, explica: "Así crecen los pequeños favores: primero una estampilla, después una llamada.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Otro día, Rubén te dice en voz baja: No le cuente nada al capellán; esto es entre usted y yo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le dices con amabilidad que no, y le avisas a tu capellán.", valor: 2, explica: "Separar al voluntario de su capellán o de su equipo es una señal de manipulación." },
                  { texto: "Le prometes guardar el secreto, para que siga confiando en ti.", valor: 0, explica: "La compasión prudente avisa al capellán cuando algo la incomoda." },
                  { texto: "Dejas de ir al estudio sin decirle nada a nadie, por miedo.", valor: 0, explica: "Se avisa al capellán supervisor, y se sigue sirviendo con el mismo amor." },
                ],
              },
              {
                id: "e3",
                narra: "Después de todo esto, Rubén sigue viniendo al estudio bíblico.",
                pregunta: "¿Cómo lo tratas?",
                opciones: [
                  { texto: "Con el mismo amor de siempre, sin desconfianza ni rencor.", valor: 2, explica: "Se sigue sirviendo a ese preso con el mismo amor, sin desconfianza ni rencor." },
                  { texto: "Lo ignoras, para que aprenda que no se juega con los voluntarios.", valor: 0, explica: "El capellán ama a todos: sigue sirviendo sin desconfianza ni rencor." },
                  { texto: "Le pides al capellán que lo saque del estudio para no volver a verlo.", valor: 0, explica: "Se sigue sirviendo a ese preso con el mismo amor, sin desconfianza ni rencor." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 4, ofrecerle el camino oficial: que hable con el capellán de la unidad, que puede ayudarlo a recibir noticias de su familia",
            ref: "2 Corintios 8:21",
            situacion: "Eres voluntaria de la capellanía en la cárcel del condado. Al final de la reunión, un preso se te acerca muy angustiado.",
            escenas: [
              {
                id: "e1",
                narra: "Te dice que su hija está en el hospital y te pide que hoy mismo le lleves un mensaje a su esposa.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Lo escuchas con compasión y oras con él por su hija.", valor: 2, explica: "Es el primer paso: escucharlo con compasión y orar por su familia." },
                  { texto: "Le prometes llevar el mensaje, porque es una emergencia.", valor: 0, explica: "Las historias de urgencia para que el voluntario rompa una regla son una señal de manipulación." },
                  { texto: "Le dices que seguro está mintiendo para conseguir algo.", valor: 0, explica: "Se le escucha con compasión: el capellán ama a todos, aunque no es ingenuo." },
                ],
              },
              {
                id: "e2",
                narra: "Después de orar, te insiste: Por favor, lléveselo usted; aquí nadie me ayuda.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que las reglas no lo permiten, y que lo hable con el capellán.", valor: 2, explica: "Se le explica con amabilidad que las reglas no lo permiten y se le ofrece el camino oficial: el capellán de la unidad." },
                  { texto: "Que está bien, pero que no se lo cuente a nadie en la cárcel.", valor: 0, explica: "Nunca se saca nada sin permiso: ni una carta, ni un mensaje." },
                  { texto: "Que sí, que esta vez se lo llevas, porque es una emergencia de verdad.", valor: 0, explica: "Una regla rota puede costar la seguridad de todos y el programa de la iglesia en esa cárcel." },
                ],
              },
              {
                id: "e3",
                narra: "Ya en tu casa, piensas en lo que pasó con ese preso.",
                pregunta: "¿Qué haces con su pedido?",
                opciones: [
                  { texto: "Se lo cuentas al capellán supervisor, como pide la regla.", valor: 2, explica: "Se le cuenta el pedido al capellán supervisor." },
                  { texto: "No se lo cuentas a nadie, para que no piensen que hiciste algo mal.", valor: 0, explica: "La compasión prudente avisa al capellán cuando algo la incomoda; la ingenua se lo guarda para no quedar mal." },
                  { texto: "Llamas tú misma a su esposa, para quedarte tranquila.", valor: 0, explica: "No se saca ningún mensaje sin permiso: se le cuenta al capellán supervisor." },
                ],
              },
              {
                id: "e4",
                narra: "La semana siguiente vuelves, y ese preso viene otra vez a la reunión.",
                pregunta: "¿Cómo lo tratas?",
                opciones: [
                  { texto: "Con el mismo amor, sin desconfianza ni rencor.", valor: 2, explica: "Se sigue sirviendo a ese preso con el mismo amor, sin desconfianza ni rencor." },
                  { texto: "Con frialdad, para que no vuelva a pedirte nada.", valor: 0, explica: "Amar también es saber decir que no, sin dejar de amar." },
                  { texto: "Le reclamas delante de todos por lo que te pidió.", valor: 0, explica: "Se sigue sirviendo con el mismo amor, sin rencor." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un preso te dice: Le cuento algo si me jura no decirlo: unos compañeros planean escaparse esta semana.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Avisas enseguida al capellán supervisor y a la institución.", bien: true, explica: "Un plan de fuga o de violencia no se guarda: se avisa enseguida al capellán supervisor y a la institución, según sus reglas." },
              { texto: "Le juras guardar el secreto, porque lo que te cuenta es confidencial.", explica: "La confianza tiene límites: en la cárcel, un plan de fuga se avisa enseguida." },
              { texto: "Investigas tú mismo si es verdad antes de decírselo a alguien.", explica: "No se investiga por cuenta propia: se avisa enseguida al capellán supervisor y a la institución." },
              { texto: "Se lo cuentas solo a tu pastor, para que ore por la situación.", explica: "Un plan de fuga se avisa al capellán supervisor y a la institución, según sus reglas." },
            ],
            apoyo: "en la cárcel, también un plan de fuga o de violencia, que se avisa enseguida al capellán supervisor y a la institución, según sus reglas",
            ref: "2 Corintios 8:21",
            explica: "Lo que un preso cuenta se guarda en confianza, con límites: en la cárcel, un plan de fuga o de violencia se avisa enseguida al capellán supervisor y a la institución, según sus reglas.",
          },
          {
            caso: "Una voluntaria de tu equipo te dice: Un preso me contó que van a golpear a otro en el patio, pero me pidió silencio.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que se avisa enseguida al capellán supervisor y a la institución.", bien: true, explica: "Un plan de violencia se avisa enseguida al capellán supervisor y a la institución, según sus reglas." },
              { texto: "Que guarde silencio, porque si no, el preso no volverá a confiar en ella.", explica: "La confianza tiene límites: el peligro para una vida y un plan de violencia no se guardan." },
              { texto: "Que hable ella misma con el que van a golpear, para que se cuide.", explica: "No se resuelve por cuenta propia: se avisa enseguida al capellán supervisor y a la institución." },
              { texto: "Que espere a ver si de verdad pasa algo antes de decírselo a alguien.", explica: "Un plan de violencia se avisa enseguida, no después." },
            ],
            apoyo: "el peligro para una vida, el abuso de un niño o de una persona mayor y, en la cárcel, también un plan de fuga o de violencia",
            explica: "Lo que un preso cuenta se guarda en confianza, pero no el peligro para una vida, el abuso de un niño o de una persona mayor ni, en la cárcel, un plan de fuga o de violencia: eso se avisa enseguida al capellán supervisor y a la institución.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La cárcel es un lugar de mucha necesidad, pero también de peligro y de manipulación",
            ref: "Mateo 10:16",
            clave: {
              id: "pr-capellania-3-5-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el capellán penitenciario necesita prudencia?",
              ideas: [
                { id: "lugar", peso: 35, texto: "La cárcel es un lugar de mucha necesidad, pero también de peligro y de manipulación: algunos presos buscan favores.", formas: ["peligro*", "manipul*", "(buscan|busca|piden|pide) favores"] },
                { id: "jesus", peso: 35, texto: "Jesús nos envía como ovejas en medio de lobos, prudentes como serpientes y sencillos como palomas: el simple todo lo cree.", formas: ["ovejas", "lobos", "serpiente*", "paloma*", "el simple", "todo lo cree", "mira bien sus pasos"] },
                { id: "regla", peso: 30, texto: "Una regla rota puede costar la seguridad de todos y el programa de la iglesia en esa cárcel.", formas: ["seguridad de todos", "regla rota", "(romper|rompe|rompen|rota|rotas) (una|las|la|alguna) regla*", "(el|su) programa", "la seguridad"] },
              ],
              modelo: "Porque la cárcel es un lugar de mucha necesidad, pero también de peligro y de manipulación. Jesús nos envía como ovejas en medio de lobos, prudentes y sencillos. Además, una regla rota puede costar la seguridad de todos y el programa de la iglesia.",
            },
          },
          {
            apoyo: "Amar también es saber decir que no",
            ref: "Proverbios 14:15",
            clave: {
              id: "pr-capellania-3-5-a7-2",
              tipo: "corta",
              pregunta: "Un voluntario dice: Si amo a los presos, tengo que decirles que sí a todo. ¿Qué le respondes?",
              ideas: [
                { id: "no", peso: 40, texto: "Amar también es saber decir que no: la compasión prudente ama al preso diciéndole que no.", formas: ["decir que no", "decirles que no", "decirle que no", "diciendo que no", "diciendole que no", "diciendoles que no", "saber decir", "no es decir (siempre|que)", "no (significa|es) decir que si"] },
                { id: "reglas", peso: 30, texto: "La compasión prudente escucha, ora y sigue las reglas, sin hacer favores a escondidas.", formas: ["(sigue|seguir|siga|seguimos|sigo|respeta|respetar|respetamos|cumple|cumplir|cumplimos) (las|cada) regla*", "escucha*"] },
                { id: "avisa", peso: 30, texto: "Avisa al capellán cuando algo lo incomoda, en vez de guardárselo.", formas: ["avis*", "(cuenta|contar|contarle|decirle|dile|habla|hablar|consulta|consultar) al (capellan|supervisor)", "(habla|hablar|consulta|consultar) con (el|su) (capellan|supervisor)"] },
              ],
              errores: [
                { id: "si", texto: "Amar también es saber decir que no: la ingenuidad cree que amar es decir siempre que sí.", formas: ["tiene razon", "(decir|decirles|decirle) que si a todo"], anula: "no" },
              ],
              modelo: "Le respondo que amar también es saber decir que no. La compasión prudente escucha, ora y sigue las reglas, y avisa al capellán cuando algo la incomoda, en vez de hacer favores a escondidas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. El regreso a la comunidad
    "capellania-3-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Es salir de la cárcel el final del camino?", reverso: "No: es el comienzo de otro camino muy difícil.", apoyo: "Salir de la cárcel no es el final del camino, sino el comienzo de otro muy difícil" },
              { frente: "¿Con qué peso sale muchas veces una persona de la cárcel?", reverso: "Con el peso del pasado, sin documentos, sin trabajo y sin casa.", apoyo: "Sin documentos, sin trabajo, sin casa y con el peso del pasado, muchos vuelven a caer" },
              { frente: "¿Qué hizo Bernabé cuando todos le tenían miedo a Saulo?", reverso: "Lo tomó y lo trajo a los apóstoles.", apoyo: "«Entonces Bernabé, tomándole, lo trajo a los apóstoles»" },
              { frente: "¿Qué asusta a muchos cuando quien salió busca casa y trabajo?", reverso: "Su antecedente.", apoyo: "Encontrar un lugar para vivir y un trabajo, con un antecedente que asusta a muchos" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué papeles tiene que sacar quien sale de la cárcel?", reverso: "La identificación, la tarjeta del seguro social y otros papeles.", apoyo: "Sacar los documentos: la identificación, la tarjeta del seguro social y otros papeles" },
              { frente: "¿De qué tiene que alejarse quien sale de la cárcel?", reverso: "De los amigos y de los lugares que lo llevaron al delito.", apoyo: "Alejarse de los amigos y de los lugares que lo llevaron al delito" },
              { frente: "¿Cómo encuentra a su familia quien vuelve de la cárcel?", reverso: "Cambiada: cambió mientras él no estaba.", apoyo: "Volver a la familia, que cambió mientras no estaba" },
              { frente: "Si tiene libertad condicional o supervisada, ¿qué debe hacer?", reverso: "Cumplir sus condiciones.", apoyo: "Cumplir las condiciones de su libertad condicional o supervisada, si las tiene" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué tiene que hacer con cada cosa una persona que sale de la cárcel? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "sale", texto: "La persona que sale", x: 50, y: 50 },
              { id: "docs", texto: "Sus documentos", x: 15, y: 12 },
              { id: "trabajo", texto: "Un lugar para vivir y un trabajo", x: 85, y: 12 },
              { id: "condiciones", texto: "Las condiciones de su libertad", x: 15, y: 88 },
              { id: "amigos", texto: "Los amigos que lo llevaron al delito", x: 85, y: 88 },
            ],
            enlaces: [
              { de: "sale", a: "docs", relacion: "tiene que sacar" },
              { de: "sale", a: "trabajo", relacion: "tiene que encontrar" },
              { de: "sale", a: "condiciones", relacion: "tiene que cumplir" },
              { de: "sale", a: "amigos", relacion: "tiene que alejarse de" },
            ],
            distractores: ["puede olvidar", "debe esconder"],
            apoyo: "Salir de la cárcel trae desafíos: los documentos, la casa, el trabajo, la familia y las viejas amistades",
            explica: "Quien sale de la cárcel tiene que sacar sus documentos, encontrar un lugar para vivir y un trabajo, cumplir las condiciones de su libertad, si las tiene, y alejarse de los amigos y de los lugares que lo llevaron al delito.",
          },
          {
            consigna: "Tomás sale mañana de prisión. ¿Qué hará con cada cosa? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "tomas", texto: "Tomás", x: 50, y: 50 },
              { id: "seguro", texto: "Su tarjeta del seguro social", x: 15, y: 12 },
              { id: "condiciones", texto: "Las condiciones de su libertad", x: 85, y: 12 },
              { id: "lugares", texto: "Los lugares que lo llevaron al delito", x: 15, y: 88 },
              { id: "familia", texto: "Su familia, que cambió", x: 85, y: 88 },
            ],
            enlaces: [
              { de: "tomas", a: "seguro", relacion: "saca" },
              { de: "tomas", a: "condiciones", relacion: "cumple" },
              { de: "tomas", a: "lugares", relacion: "se aleja de" },
              { de: "tomas", a: "familia", relacion: "vuelve a" },
            ],
            distractores: ["olvida", "esconde"],
            apoyo: "Volver a la familia, que cambió mientras no estaba",
            explica: "Al salir, Tomás saca sus documentos, como la tarjeta del seguro social, cumple las condiciones de su libertad, se aleja de los lugares que lo llevaron al delito y vuelve a su familia, que cambió mientras no estaba.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la salida de la cárcel: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Salir de la cárcel es el final de un camino difícil.", verdad: false, explica: "Salir de la cárcel no es el final del camino, sino el comienzo de otro muy difícil.", apoyo: "Salir de la cárcel no es el final del camino, sino el comienzo de otro muy difícil" },
              { texto: "Sin documentos, sin trabajo y sin casa, muchos de los que salen vuelven a caer.", verdad: true, explica: "Sin documentos, sin trabajo, sin casa y con el peso del pasado, muchos vuelven a caer.", apoyo: "Sin documentos, sin trabajo, sin casa y con el peso del pasado, muchos vuelven a caer" },
              { texto: "Un antecedente asusta a muchos cuando el que salió busca casa y trabajo.", verdad: true, explica: "Encontrar un lugar para vivir y un trabajo es difícil con un antecedente que asusta a muchos.", apoyo: "Encontrar un lugar para vivir y un trabajo, con un antecedente que asusta a muchos" },
            ],
          },
          {
            consigna: "Sobre los desafíos del que sale de la cárcel: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Al salir, encuentra a su familia igual que cuando entró a la cárcel.", verdad: false, explica: "Vuelve a una familia que cambió mientras no estaba.", apoyo: "Volver a la familia, que cambió mientras no estaba" },
              { texto: "Quien sale debe cumplir las condiciones de su libertad, si las tiene.", verdad: true, explica: "Es uno de los desafíos de la salida: cumplir las condiciones de su libertad condicional o supervisada.", apoyo: "Cumplir las condiciones de su libertad condicional o supervisada, si las tiene" },
              { texto: "Al salir, le conviene volver con los amigos de antes para no estar solo.", verdad: false, explica: "Necesita alejarse de los amigos y de los lugares que lo llevaron al delito.", apoyo: "Alejarse de los amigos y de los lugares que lo llevaron al delito" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa quién le dio una oportunidad a Saulo y cómo lo hizo.",
            texto: "Cuando todos le tenían [[miedo]] a Saulo, [[Bernabé]] lo tomó y lo llevó a los [[apóstoles]].",
            distractores: ["cariño", "Pedro", "soldados"],
            errores: {
              "cariño": "Todos le tenían miedo a Saulo, porque no creían que fuese discípulo.",
              Pedro: "Fue Bernabé quien tomó a Saulo y lo llevó a los apóstoles.",
              soldados: "Bernabé llevó a Saulo a los apóstoles.",
            },
            apoyo: "Cuando todos le tenían miedo a Saulo, Bernabé lo tomó y lo llevó a los apóstoles",
            ref: "Hechos 9:26-27",
            explica: "Cuando todos le tenían miedo a Saulo, Bernabé lo tomó y lo llevó a los apóstoles: alguien tiene que dar la cara por el que viene de un pasado difícil.",
          },
          {
            consigna: "Completa a quién le escribió Pablo por uno que había huido y qué le pidió.",
            texto: "Pablo le pidió a [[Filemón]] que recibiera de nuevo a [[Onésimo]] como a un [[hermano]] amado, como a él mismo.",
            distractores: ["Timoteo", "Bernabé", "esclavo"],
            errores: {
              Timoteo: "Pablo le escribió a Filemón sobre Onésimo.",
              "Bernabé": "El que había huido y debía ser recibido era Onésimo.",
              esclavo: "Pablo pidió recibirlo no ya como esclavo, sino como hermano amado.",
            },
            apoyo: "Pablo pidió recibir a Onésimo como a él mismo, porque el que antes fue inútil ahora era útil",
            ref: "Filemón 1:15-18",
            explica: "Pablo le pidió a Filemón que recibiera a Onésimo, que había huido, como hermano amado y como a él mismo: el que antes fue inútil ahora era útil.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana de tu iglesia te dice: Ese hombre acaba de salir de la cárcel; yo no quiero que venga a nuestra iglesia.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la iglesia lo recibe con amor y con prudencia, como Bernabé a Saulo.", bien: true, explica: "La iglesia que recibe lo acoge, como Bernabé a Saulo, y cree en su vida nueva, con prudencia." },
              { texto: "Que tiene razón: es mejor que él busque una iglesia lejos de aquí.", explica: "Esa es la iglesia que cierra la puerta: le tiene miedo y no lo deja acercarse." },
              { texto: "Que puede venir, pero que nadie se le acerque hasta que pasen varios años.", explica: "La iglesia que recibe lo acoge y le da un mentor; no lo deja solo." },
              { texto: "Que lo dejaremos venir, pero le recordaremos siempre lo que hizo.", explica: "La iglesia que cierra le recuerda su pasado; la que recibe cree en su vida nueva." },
            ],
            apoyo: "Cierra: le tiene miedo y no lo deja acercarse. Recibe: lo acoge, como Bernabé a Saulo",
            ref: "Hechos 9:26-27",
            explica: "La iglesia que recibe acoge al que sale, como Bernabé a Saulo, y cree en su vida nueva, con prudencia.",
          },
          {
            caso: "Un diácono te dice: El hermano que salió de prisión tuvo un delito contra niños; ¿lo ponemos a ayudar en la escuela dominical?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no: con amor, pero nunca a solas con menores ni en ministerios de niños.", bien: true, explica: "La iglesia lo recibe con amor, pero con reglas claras: nunca a solas con menores ni en los ministerios de niños, y cumpliendo lo que pida la ley." },
              { texto: "Que sí: si ya se arrepintió, puede servir en cualquier ministerio de la iglesia.", explica: "Si hubo un delito contra niños, hay reglas claras: nunca en los ministerios de niños." },
              { texto: "Que no puede venir a la iglesia, porque es un peligro para todos.", explica: "La iglesia lo recibe con amor, pero con reglas claras." },
              { texto: "Que ayude en la escuela dominical, pero siempre con otra maestra al lado.", explica: "Si hubo un delito contra niños, no sirve en los ministerios de niños, ni siquiera acompañado." },
            ],
            apoyo: "Si la persona cometió un delito contra niños, la iglesia la recibe con amor, pero con reglas claras: nunca a solas con menores ni en los ministerios de niños, como se vio en la especialidad Niñez, y cumpliendo lo que pida la ley",
            explica: "Si la persona cometió un delito contra niños, la iglesia la recibe con amor, pero con reglas claras: nunca a solas con menores ni en los ministerios de niños, y cumpliendo lo que pida la ley.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "La iglesia recibe al que sale con amor y con prudencia, con un mentor, ayuda práctica y un grupo pequeño",
            ref: "Hechos 9:26-27",
            titulo: "El regreso de Martín",
            relato: [
              "Martín sale de prisión en dos meses, después de varios años. Conoció a Cristo en la cárcel por medio del estudio bíblico.",
              "El capellán de la prisión te cuenta que Martín quiere congregarse en tu iglesia, y tu pastor te pide organizar su acompañamiento.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces antes de que Martín salga?",
                opciones: [
                  { texto: "Lo conoces antes de su salida, con el capellán de la prisión.", bien: true, explica: "Es el primer paso: conocerlo antes de su salida, con el capellán de la prisión, si se puede." },
                  { texto: "Esperas a que salga y llegue solo a la iglesia, para ver si es sincero.", explica: "El plan empieza antes: conocerlo antes de su salida, con el capellán de la prisión." },
                  { texto: "Le escribes por tu cuenta, sin decirle nada al capellán de la prisión.", explica: "Se lo conoce con el capellán de la prisión, siguiendo sus reglas." },
                ],
                apoyo: "Paso 1, conocerlo antes de su salida, con el capellán de la prisión, si se puede",
                explica: "El plan de acompañamiento empieza antes de la salida: conocerlo con el capellán de la prisión, si se puede.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Quién será su mentor?",
                opciones: [
                  { texto: "Un hermano maduro, del mismo sexo, que lo acompañe el primer año.", bien: true, explica: "Se le asigna un mentor maduro, del mismo sexo, que lo acompañe el primer año." },
                  { texto: "Una hermana joven y alegre, para que lo anime en sus primeros días.", explica: "El mentor es maduro y del mismo sexo, y lo acompaña el primer año." },
                  { texto: "Nadie en especial: todos los hermanos lo saludarán en el culto.", explica: "La iglesia que recibe le da un mentor: no lo deja solo con sus problemas." },
                ],
                apoyo: "Paso 2, asignarle un mentor maduro, del mismo sexo, que lo acompañe el primer año",
                explica: "Un mentor maduro, del mismo sexo, acompaña al que sale durante el primer año.",
              },
              {
                tipo: "situacion",
                pregunta: "Martín ya salió y no tiene identificación ni trabajo. ¿Cómo lo ayudan?",
                opciones: [
                  { texto: "Con lo práctico: sacar sus documentos y buscar casa y trabajo.", bien: true, explica: "Se lo ayuda con lo práctico: sacar sus documentos y buscar un lugar donde vivir y un trabajo." },
                  { texto: "Le dan una ofrenda grande y lo dejan resolver lo demás él solo.", explica: "La iglesia que recibe lo ayuda en lo práctico: no lo deja solo con sus problemas." },
                  { texto: "Le dicen que primero se congregue un año, y que después verán eso.", explica: "La ayuda práctica es parte del plan desde el principio: documentos, casa y trabajo." },
                ],
                apoyo: "Paso 3, ayudarlo con lo práctico: sacar sus documentos y buscar un lugar donde vivir y un trabajo",
                explica: "La iglesia ayuda con lo práctico: los documentos, un lugar donde vivir y un trabajo.",
              },
              {
                tipo: "situacion",
                pregunta: "Martín tiene condiciones de libertad supervisada. ¿Qué haces?",
                opciones: [
                  { texto: "Le recuerdas sus condiciones y lo animas a cumplirlas.", bien: true, explica: "Se le recuerdan sus condiciones de libertad y se lo anima a cumplirlas." },
                  { texto: "Le dices que esas condiciones ya no importan, porque ahora es libre.", explica: "Cumplir las condiciones de su libertad es uno de los desafíos de la salida." },
                  { texto: "Lo ayudas a encontrar la manera de saltarse las más difíciles.", explica: "Se lo anima a cumplir sus condiciones, no a saltárselas." },
                ],
                apoyo: "Paso 4, recordarle sus condiciones de libertad, si las tiene, y animarlo a cumplirlas",
                explica: "Si tiene condiciones de libertad, se le recuerdan y se lo anima a cumplirlas.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, revisar cada mes con él y con su mentor cómo va, y celebrar sus avances",
                clave: {
                  id: "pr-capellania-3-6-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cómo recibirá la iglesia a Martín, y cómo seguirán su avance?",
                  ideas: [
                    { id: "grupo", peso: 50, texto: "Recibirlo en un grupo pequeño de la iglesia, con amor y con la prudencia que pida su historia.", formas: ["grupo pequeno", "grupo de (la|hogar|celula)", "celula", "con amor", "prudencia", "prudente*"] },
                    { id: "mes", peso: 50, texto: "Revisar cada mes con él y con su mentor cómo va, y celebrar sus avances.", formas: ["cada mes", "mensual*", "celebr*", "sus avances", "(revis*|evalu*) (con|como|su)"] },
                  ],
                  modelo: "Lo recibiremos en un grupo pequeño de la iglesia, con amor y con la prudencia que pida su historia. Cada mes revisaremos con él y con su mentor cómo va, y celebraremos sus avances.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 5, recibirlo en un grupo pequeño de la iglesia, con amor y con la prudencia que pida su historia",
            ref: "Filemón 1:10-11",
            titulo: "Raquel vuelve a empezar",
            relato: [
              "Raquel sale de la prisión del estado el mes que viene. En la cárcel empezó a seguir a Cristo y quiere volver a empezar.",
              "Su mamá, que cuida a sus hijos, ya se congrega en tu iglesia, y el pastor te pide preparar un plan para su regreso.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Quién la acompañará como mentora?",
                opciones: [
                  { texto: "Una hermana madura, que la acompañe durante el primer año.", bien: true, explica: "El mentor es maduro, del mismo sexo, y acompaña el primer año." },
                  { texto: "Un hermano soltero de su edad, para que la anime los domingos.", explica: "El mentor es del mismo sexo y maduro." },
                  { texto: "Su mamá, porque ya la conoce y no hace falta nadie más.", explica: "El plan le asigna un mentor maduro de la iglesia, que la acompañe el primer año." },
                ],
                apoyo: "Paso 2, asignarle un mentor maduro, del mismo sexo, que lo acompañe el primer año",
                explica: "Se le asigna un mentor maduro, del mismo sexo, que la acompañe el primer año.",
              },
              {
                tipo: "situacion",
                pregunta: "Raquel no tiene sus documentos y necesita un trabajo. ¿Qué hace la iglesia?",
                opciones: [
                  { texto: "La ayuda a sacar sus documentos y a buscar un trabajo.", bien: true, explica: "Se la ayuda con lo práctico: sacar sus documentos y buscar un lugar donde vivir y un trabajo." },
                  { texto: "Le dice que ore mucho, y que Dios le dará trabajo sin papeles.", explica: "La iglesia que recibe ora y también ayuda en lo práctico." },
                  { texto: "Le dice que eso le toca al gobierno y no a la iglesia de su mamá.", explica: "La iglesia que recibe le da un mentor y la ayuda en lo práctico." },
                ],
                apoyo: "Paso 3, ayudarlo con lo práctico: sacar sus documentos y buscar un lugar donde vivir y un trabajo",
                explica: "La iglesia ayuda con lo práctico: los documentos, un lugar donde vivir y un trabajo.",
              },
              {
                tipo: "situacion",
                pregunta: "Raquel te cuenta que sus amigas de antes quieren verla en su barrio. ¿Qué le aconsejas?",
                opciones: [
                  { texto: "Que se aleje de las amigas y de los lugares que la llevaron al delito.", bien: true, explica: "Alejarse de los amigos y de los lugares que la llevaron al delito es uno de los desafíos de la salida." },
                  { texto: "Que vaya a verlas una vez, para despedirse bien de todas y de su barrio.", explica: "Se aleja de los amigos y de los lugares que la llevaron al delito." },
                  { texto: "Que las invite a vivir con ella, para ayudarlas a cambiar de vida.", explica: "Necesita alejarse de las amistades que la llevaron al delito." },
                ],
                apoyo: "Alejarse de los amigos y de los lugares que lo llevaron al delito",
                explica: "Quien sale necesita alejarse de los amigos y de los lugares que lo llevaron al delito.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya pasó un mes desde su salida. ¿Qué hacen Raquel, su mentora y tú?",
                opciones: [
                  { texto: "Se reúnen para revisar cómo va y para celebrar sus avances.", bien: true, explica: "Cada mes se revisa con ella y con su mentora cómo va, y se celebran sus avances." },
                  { texto: "Nada: si ya viene a la iglesia, el plan está cumplido.", explica: "El plan sigue: cada mes se revisa cómo va y se celebran sus avances." },
                  { texto: "Le piden cuentas de todo lo que hizo cada día, para ver si cambió.", explica: "Se revisa con ella cómo va y se celebran sus avances: la iglesia cree en su vida nueva." },
                ],
                apoyo: "Paso 6, revisar cada mes con él y con su mentor cómo va, y celebrar sus avances",
                explica: "Cada mes se revisa con ella y con su mentora cómo va, y se celebran sus avances.",
              },
              {
                tipo: "explica",
                apoyo: "La iglesia recibe al que sale con amor y con prudencia, con un mentor, ayuda práctica y un grupo pequeño",
                clave: {
                  id: "pr-capellania-3-6-a6-2",
                  tipo: "corta",
                  pregunta: "Resume el plan de la iglesia para el regreso de Raquel: ¿qué recibe de la iglesia?",
                  ideas: [
                    { id: "mentora", peso: 34, texto: "Una mentora madura, del mismo sexo, que la acompañe el primer año.", formas: ["mentores", "(un|una|su) (mentor|mentora)", "hermana madura", "mismo sexo", "primer ano"] },
                    { id: "practico", peso: 33, texto: "Ayuda práctica: sus documentos, un lugar donde vivir y un trabajo.", formas: ["documento*", "trabajo", "donde vivir", "en lo practico", "ayuda practica", "identificacion"] },
                    { id: "grupo", peso: 33, texto: "Un grupo pequeño que la recibe con amor y con prudencia, y una revisión cada mes de cómo va.", formas: ["grupo pequeno", "celula", "cada mes", "celebr*", "con amor", "prudencia"] },
                  ],
                  modelo: "Raquel tendrá una mentora madura que la acompañe el primer año, ayuda práctica con sus documentos, un lugar donde vivir y un trabajo, y un grupo pequeño que la reciba con amor y con prudencia, revisando cada mes cómo va.",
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
            apoyo: "Alguien tiene que dar la cara por el que viene de un pasado difícil",
            ref: "Hechos 9:26-27",
            clave: {
              id: "pr-capellania-3-6-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo recibe la iglesia a alguien que sale de la cárcel? Usa el ejemplo de Bernabé.",
              ideas: [
                { id: "bernabe", peso: 35, texto: "Como Bernabé con Saulo, alguien da la cara por el que viene de un pasado difícil.", formas: ["bernabe", "dar la cara", "da la cara", "saulo"] },
                { id: "prudencia", peso: 35, texto: "Lo recibe con amor y con prudencia, y cree en su vida nueva.", formas: ["prudencia", "prudente*", "vida nueva", "nueva vida", "sin miedo", "sin ingenuidad"] },
                { id: "mentor", peso: 30, texto: "Le da un mentor y lo ayuda en lo práctico.", formas: ["mentores", "(un|una|su) (mentor|mentora)", "en lo practico", "ayuda practica", "documento*", "trabajo"] },
              ],
              errores: [
                { id: "cierra", texto: "La iglesia que recibe no le recuerda su pasado: cree en su vida nueva, con prudencia.", formas: ["(recordarle|recuerda|recordamos|recordarles) (su|el) pasado", "cerrarle la puerta"], anula: "prudencia" },
              ],
              modelo: "Como Bernabé, que tomó a Saulo cuando todos le tenían miedo, alguien da la cara por el que sale. La iglesia lo recibe con amor y con prudencia, cree en su vida nueva, le da un mentor y lo ayuda en lo práctico.",
            },
          },
          {
            apoyo: "Y le pidió que lo recibiera de nuevo, «no ya como esclavo, sino como más que esclavo, como hermano amado»: «recíbele como a mí mismo»",
            ref: "Filemón 1:15-18",
            clave: {
              id: "pr-capellania-3-6-a7-2",
              tipo: "corta",
              pregunta: "Una hermana teme recibir en la iglesia a un hombre que salió de la cárcel. ¿Qué le explicas con el ejemplo de Onésimo?",
              ideas: [
                { id: "hermano", peso: 40, texto: "Pablo pidió recibir de nuevo a Onésimo como hermano amado y como a él mismo.", formas: ["hermano amado", "como (un|a) hermano", "como hermano", "como a (el|pablo|mi) mismo", "recibele", "(recibir|reciba|recibio|recibiera|recibe|recibieran) a onesimo"] },
                { id: "util", peso: 30, texto: "El que antes fue inútil ahora era útil: la iglesia cree en su vida nueva.", formas: ["inutil", "ahora (era|es) util", "vida nueva", "nueva vida"] },
                { id: "prudencia", peso: 30, texto: "La iglesia lo recibe con amor y con prudencia, sin miedo y sin ingenuidad.", formas: ["prudencia", "prudente*", "sin miedo", "sin ingenuidad", "con amor"] },
              ],
              modelo: "Le explico que Pablo pidió recibir a Onésimo, que había huido, como hermano amado y como a él mismo, porque el que antes fue inútil ahora era útil. La iglesia lo recibe con amor y con prudencia.",
            },
          },
        ],
      },
    ],
  },
};
