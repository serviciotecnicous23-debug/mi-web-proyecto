/**
 * Las prácticas de la materia `intercesion-5` (especialidad Intercesión y oración): «La oración en los avivamientos».
 * Hechas solo con lo que dice cada lección (server/academia/contenido/intercesion-5.ts), con la guía de
 * docs/academia-practicas.md. Todo se mira desde quien sirve en la intercesión: el grupo de oración, la cadena de oración
 * y la reunión de oración de la iglesia. No repite las actividades de «Teología del avivamiento» (Nivel 5), de
 * «Historia de la iglesia II» (Nivel 4) ni de «La música en la historia de la iglesia» (alabanza-4), que tocan los mismos
 * avivamientos: aquí se practica el lugar de la oración en cada uno.
 *
 * Cuidado doctrinal: la lección 1 deja para la declaración de fe lo que el ministerio enseña sobre las manifestaciones del
 * Espíritu y su doctrina del avivamiento, y las lecciones 2 y 5, lo que enseña sobre las lenguas como señal del bautismo
 * en el Espíritu. Ninguna actividad pregunta por esos puntos ni por las lenguas. El primer objetivo de la lección 1
 * (definir el avivamiento) se practica solo con lo que la lección afirma sin reservas: Habacuc 3:2, Salmos 85:6 y su
 * frase «Dios mismo renovando su obra en su pueblo, con una fuerza poco común». Pentecostés se practica con la oración
 * unánime, los discípulos llenos del Espíritu Santo, los tres mil añadidos y la iglesia que siguió orando; de la calle
 * Azusa y de Chile, solo las reuniones de oración, la iglesia de muchas razas, las fechas y el nacimiento de la Iglesia
 * Metodista Pentecostal. De cada avivamiento se cuenta solo lo que dice la lección, sin juzgar manifestaciones (de las
 * emociones solo se dice lo que afirma la lección: no fabrican un avivamiento ni son su medida). Las cifras van con la
 * cautela de la lección (la vigilia de los moravos duró muchos años y la mayoría de las fuentes habla de unos cien; en
 * Gales se calcula que unas cien mil personas se convirtieron), y las líneas del tiempo usan solo las fechas y las
 * palabras del texto de la lección.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_INTERCESION_5: PracticasMateria = {
  materia: "intercesion-5",
  mision: {
    titulo: "Antes del fuego, rodillas",
    intro:
      "Tu pastor te pidió que guíes al grupo de intercesión en una temporada de oración por avivamiento. Los hermanos te van a preguntar qué es un avivamiento y por qué no se fabrica, qué enseñan 2 Crónicas 7:14 y los avivamientos de la Biblia, cómo oraron los moravos de Herrnhut, qué hizo Dios con la oración unida de Edwards, Carey, el pajar y la calle Fulton, qué pasó en Gales, en la calle Azusa, en Corea y en Chile, y cómo orar hoy y reconocer un avivamiento verdadero. Repasa las seis lecciones para tener lista cada respuesta.",
    cierre:
      "Ya puedes guiar a tu iglesia a orar por avivamiento como lo hizo el pueblo de Dios en la historia: con humildad y confesión, con oración unida y constante, pidiendo valor para anunciar a Cristo y orando por la ciudad y por las naciones, sin fabricar nada y examinándolo todo por sus frutos. Dios puede empezar algo grande con seis personas que oran, y el avivamiento que pedimos para la iglesia empieza en nuestro propio corazón.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. ¿Qué es un avivamiento?
    "intercesion-5-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Es lo mismo un avivamiento que una campaña o un culto emotivo?", reverso: "No: en la historia de la iglesia significa algo más profundo.", apoyo: "En la historia de la iglesia, sin embargo, significa algo más profundo" },
              { frente: "Según la lección, ¿qué es un avivamiento?", reverso: "Dios mismo renovando su obra en su pueblo, con una fuerza poco común.", apoyo: "Un avivamiento es eso: Dios mismo renovando su obra en su pueblo, con una fuerza poco común" },
              { frente: "En un avivamiento, ¿quiénes vuelven primero a la vida espiritual?", reverso: "Los creyentes, el pueblo de Dios; después el mundo lo nota.", apoyo: "El avivamiento empieza en el pueblo de Dios: los creyentes vuelven a la vida espiritual, y después el mundo lo nota" },
              { frente: "¿Con qué empiezan casi siempre los avivamientos?", reverso: "Con humildad y quebranto.", apoyo: "Por eso los avivamientos empiezan casi siempre con humildad y quebranto" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Se puede poner un avivamiento en el calendario de la iglesia?", reverso: "No: un avivamiento no es algo que se pone en un calendario.", apoyo: "No es algo que se pone en un calendario" },
              { frente: "En el Salmo 85:6, ¿para qué pide el salmista que Dios vuelva a darles vida?", reverso: "Para que su pueblo se regocije en Dios.", apoyo: "El salmista ora: «¿No volverás a darnos vida, Para que tu pueblo se regocije en ti?»" },
              { frente: "Según Isaías 57:15, ¿para qué habita Dios con el quebrantado y humilde?", reverso: "Para «hacer vivir el espíritu de los humildes».", apoyo: "Dios promete habitar «con el quebrantado y humilde de espíritu, para hacer vivir el espíritu de los humildes»" },
              { frente: "¿Qué dice el corazón humilde con el que empieza el avivamiento?", reverso: "Aviva tu obra en mí.", apoyo: "El avivamiento empieza con un corazón humilde que dice: aviva tu obra en mí" },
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
            consigna: "Completa qué es un avivamiento, según la lección.",
            texto: "En un avivamiento, Dios mismo [[renueva]] su obra en su [[pueblo]] con una [[fuerza]] poco común, y eso no es algo que se pone en un calendario.",
            distractores: ["olvida", "mundo", "rutina"],
            errores: {
              olvida: "En un avivamiento, Dios mismo renueva su obra, como pidió Habacuc: «Oh Jehová, aviva tu obra en medio de los tiempos».",
              mundo: "El avivamiento empieza en el pueblo de Dios; después el mundo lo nota.",
              rutina: "Dios renueva su obra con una fuerza poco común: no es algo que se pone en un calendario.",
            },
            apoyo: "Un avivamiento es eso: Dios mismo renovando su obra en su pueblo, con una fuerza poco común",
            ref: "Habacuc 3:2",
            explica: "Un avivamiento es Dios mismo renovando su obra en su pueblo, con una fuerza poco común, como pidió Habacuc: «Oh Jehová, aviva tu obra en medio de los tiempos». No es algo que se pone en un calendario.",
          },
          {
            consigna: "Completa a quiénes alcanza primero el avivamiento, según la lección.",
            texto: "El avivamiento [[empieza]] en el pueblo de Dios: los [[creyentes]] vuelven a la [[vida]] espiritual, y después el mundo lo nota.",
            distractores: ["termina", "vecinos", "fama"],
            errores: {
              termina: "El avivamiento empieza en el pueblo de Dios, y después el mundo lo nota.",
              vecinos: "Los que vuelven a la vida espiritual son los creyentes: el avivamiento empieza en el pueblo de Dios.",
              fama: "Los creyentes vuelven a la vida espiritual, como pide el salmista: «¿No volverás a darnos vida, Para que tu pueblo se regocije en ti?».",
            },
            apoyo: "El avivamiento empieza en el pueblo de Dios: los creyentes vuelven a la vida espiritual, y después el mundo lo nota",
            ref: "Salmos 85:6",
            explica: "El salmista ora: «¿No volverás a darnos vida, Para que tu pueblo se regocije en ti?». El avivamiento empieza en el pueblo de Dios: los creyentes vuelven a la vida espiritual, y después el mundo lo nota.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Habacuc oró ante tiempos difíciles. ¿Qué le pidió a Jehová que hiciera con su obra? Toca las palabras que lo dicen.",
            texto: "Oh Jehová, [[aviva tu obra]] en medio de los tiempos",
            apoyo: "Un avivamiento es eso: Dios mismo renovando su obra en su pueblo, con una fuerza poco común",
            ref: "Habacuc 3:2",
            explica: "Habacuc pidió: «Oh Jehová, aviva tu obra en medio de los tiempos». Un avivamiento es eso: Dios mismo renovando su obra en su pueblo, con una fuerza poco común.",
          },
          {
            consigna: "Según el salmista, cuando Dios vuelve a dar vida, ¿quién se regocija en él? Toca la palabra que lo dice.",
            texto: "¿No volverás a darnos vida, Para que tu [[pueblo]] se regocije en ti?",
            apoyo: "El avivamiento empieza en el pueblo de Dios: los creyentes vuelven a la vida espiritual, y después el mundo lo nota",
            ref: "Salmos 85:6",
            explica: "El salmista ora: «¿No volverás a darnos vida, Para que tu pueblo se regocije en ti?». El avivamiento empieza en el pueblo de Dios, y después el mundo lo nota.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada señal que se repite en los avivamientos con lo que se ve en una iglesia.",
            pares: [
              ["Una conciencia fuerte del pecado", "Un hermano ve su pecado delante de un Dios santo"],
              ["Confesión y arrepentimiento sinceros", "Una hermana confiesa su mentira y la deja"],
              ["Hambre de oración y de la Palabra", "La reunión de oración se llena y todos abren su Biblia"],
              ["Amor renovado entre los hermanos", "Dos hermanos que estaban peleados se perdonan"],
              ["Un nuevo celo por la misión", "Los jóvenes salen al barrio a hablar de Cristo"],
            ],
            apoyo: "En los avivamientos de la historia se repiten algunas señales",
            ref: "Juan 16:8",
            explica: "En los avivamientos se repiten una conciencia fuerte del pecado y de la santidad de Dios, la confesión y el arrepentimiento sinceros, el hambre de oración y de la Palabra, el amor renovado entre los hermanos y muchos que se convierten, con un nuevo celo por la misión.",
          },
          {
            consigna: "Une cada señal del avivamiento con un ejemplo de lo que pasa cuando llega.",
            pares: [
              ["Convicción de pecado", "Alguien reconoce que su orgullo ofende a Dios"],
              ["Arrepentimiento", "Un padre deja la bebida que dañaba a su familia"],
              ["Hambre de la Palabra", "Los hermanos piden más estudios de la Biblia"],
              ["Amor entre los hermanos", "La iglesia ayuda unida a una familia que lo perdió todo"],
              ["Celo por la misión", "Varios hermanos se ofrecen para ir como misioneros"],
            ],
            apoyo: "trae convicción de pecado, arrepentimiento, hambre de oración y de la Palabra, amor entre los hermanos y celo por la misión",
            ref: "Juan 16:8",
            explica: "Un avivamiento trae convicción de pecado, arrepentimiento, hambre de oración y de la Palabra, amor entre los hermanos y celo por la misión. Jesús dijo que el Espíritu Santo «convencerá al mundo de pecado, de justicia y de juicio».",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre las señales que se repiten en los avivamientos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En los avivamientos se repite una conciencia fuerte del pecado y de la santidad de Dios.", verdad: true, explica: "Es una de las señales que se repiten: una conciencia fuerte del pecado y de la santidad de Dios.", apoyo: "Una conciencia fuerte del pecado y de la santidad de Dios" },
              { texto: "Cuando llega un avivamiento, el amor entre los hermanos se enfría.", verdad: false, explica: "Al contrario: una de las señales que se repiten es el amor renovado entre los hermanos.", apoyo: "Amor renovado entre los hermanos" },
              { texto: "En los avivamientos muchos se convierten y nace un nuevo celo por la misión.", verdad: true, explica: "Es otra de las señales que se repiten: muchos que se convierten y un nuevo celo por la misión.", apoyo: "Muchos que se convierten y un nuevo celo por la misión" },
            ],
          },
          {
            consigna: "Sobre la obra de Dios en los avivamientos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Jesús dijo que el Espíritu Santo convencerá al mundo de pecado, de justicia y de juicio.", verdad: true, explica: "Así lo dijo Jesús: el Espíritu Santo «convencerá al mundo de pecado, de justicia y de juicio».", apoyo: "Jesús dijo que el Espíritu Santo «convencerá al mundo de pecado, de justicia y de juicio»", ref: "Juan 16:8" },
              { texto: "En un avivamiento, la gente pierde el hambre de oración y de la Palabra.", verdad: false, explica: "Al contrario: una de las señales que se repiten es el hambre de oración y de la Palabra.", apoyo: "Hambre de oración y de la Palabra" },
              { texto: "Los avivamientos empiezan casi siempre con orgullo y con fama.", verdad: false, explica: "Los avivamientos empiezan casi siempre con humildad y quebranto: Dios habita «con el quebrantado y humilde de espíritu».", apoyo: "Por eso los avivamientos empiezan casi siempre con humildad y quebranto", ref: "Isaías 57:15" },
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
            apoyo: "Los avivamientos no se fabrican con música, emociones ni técnicas: Dios los da, y su pueblo los busca con humildad y oración",
            ref: "Isaías 57:15",
            situacion: "Diriges el grupo de intercesión de tu iglesia. El pastor anunció que quiere ver un avivamiento este año, y algunos líderes ya tienen ideas para lograrlo.",
            escenas: [
              {
                id: "e1",
                narra: "El encargado de la música propone subir el volumen y repetir los coros hasta que la gente se emocione.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que el avivamiento no se fabrica con música ni emociones: Dios lo da.", valor: 2, explica: "Los avivamientos no se fabrican con música, emociones ni técnicas: Dios los da, y su pueblo los busca con humildad y oración.", siguiente: "e2" },
                  { texto: "Que es buena idea: con la música adecuada, el avivamiento tiene que llegar.", valor: 0, explica: "Los avivamientos no se fabrican con música, emociones ni técnicas: Dios los da.", siguiente: "e1b" },
                  { texto: "Que lo pruebe, pero que el grupo también ore un rato antes del culto.", valor: 1, explica: "Orar está bien, pero el avivamiento no se fabrica con música ni emociones: Dios lo da, y su pueblo lo busca con humildad y oración.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Pasan varios domingos de música fuerte. La gente sale emocionada, pero nadie confiesa su pecado ni busca más a Dios.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Reconoces que eso no se fabrica, y llamas a buscar a Dios con humildad.", valor: 2, explica: "Dios da el avivamiento, y su pueblo lo busca con humildad y oración: no se fabrica con música ni emociones.", siguiente: "e2" },
                  { texto: "Pides todavía más volumen y más coros, hasta que por fin pase algo nuevo.", valor: 0, explica: "Los avivamientos no se fabrican con música, emociones ni técnicas.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una líder propone contar historias muy tristes al final de cada culto, para conmover a todos y que pase algo.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que mover las emociones no fabrica un avivamiento: lo da Dios.", valor: 2, explica: "Los avivamientos no se fabrican con música, emociones ni técnicas: Dios los da." },
                  { texto: "Que lo haga, porque si la gente se conmueve, ya hay un avivamiento.", valor: 0, explica: "Un avivamiento es Dios mismo renovando su obra en su pueblo; no se fabrica con emociones." },
                  { texto: "Que lo haga solo de vez en cuando, para que nadie note el plan.", valor: 0, explica: "Los avivamientos no se fabrican con emociones ni con técnicas, tampoco de vez en cuando." },
                ],
              },
              {
                id: "e3",
                narra: "En la reunión de intercesión, una hermana pregunta qué puede hacer el grupo si el avivamiento solo lo da Dios.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que su pueblo lo busca con humildad y oración, empezando por uno mismo.", valor: 2, explica: "Dios lo da, y su pueblo lo busca orando. El avivamiento empieza con un corazón humilde que dice: aviva tu obra en mí." },
                  { texto: "Que no hay nada que hacer: solo esperar sentados a ver si algún día pasa.", valor: 0, explica: "Dios da el avivamiento, y su pueblo lo busca con humildad y oración." },
                  { texto: "Que se organicen mejor, porque con buenas técnicas sí se puede lograr.", valor: 0, explica: "Los avivamientos no se fabrican con técnicas: Dios los da." },
                ],
              },
            ],
          },
          {
            apoyo: "No se fabrica: Dios lo da, y su pueblo lo busca orando",
            ref: "Isaías 57:15",
            situacion: "Coordinas la cadena de oración de tu iglesia. Un hermano llega muy animado con un libro que promete un método de cinco pasos para tener un avivamiento en treinta días.",
            escenas: [
              {
                id: "e1",
                narra: "El hermano te pide que la cadena deje de orar por un tiempo y siga solo los pasos del libro.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Seguir orando: el avivamiento no se fabrica con técnicas; Dios lo da.", valor: 2, explica: "Los avivamientos no se fabrican con música, emociones ni técnicas: Dios los da, y su pueblo los busca con humildad y oración.", siguiente: "e2" },
                  { texto: "Dejar de orar y seguir el método, para que llegue en los treinta días.", valor: 0, explica: "El avivamiento no se fabrica con técnicas: su pueblo lo busca orando.", siguiente: "e1b" },
                  { texto: "Hacer las dos cosas a la vez, por si acaso el método sí funciona.", valor: 1, explica: "Seguir orando está bien, pero el avivamiento no se fabrica con técnicas: Dios lo da.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Pasan los treinta días. Se cumplieron los cinco pasos, pero nada cambió en los corazones.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Llamas a la cadena a buscar a Dios otra vez con humildad y oración.", valor: 2, explica: "No se fabrica: Dios lo da, y su pueblo lo busca orando.", siguiente: "e2" },
                  { texto: "Buscas otro libro con un método más rápido, que esta vez sí funcione.", valor: 0, explica: "Los avivamientos no se fabrican con técnicas, por más rápidas que sean.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una intercesora joven te pregunta por qué los avivamientos empiezan casi siempre con gente humilde y quebrantada.",
                pregunta: "¿Qué le explicas?",
                opciones: [
                  { texto: "Que Dios habita con el quebrantado y humilde, para hacerlo vivir.", valor: 2, explica: "Dios promete habitar «con el quebrantado y humilde de espíritu, para hacer vivir el espíritu de los humildes». Por eso los avivamientos empiezan con humildad y quebranto." },
                  { texto: "Que es casualidad: la humildad no tiene nada que ver con el avivamiento.", valor: 0, explica: "Los avivamientos empiezan casi siempre con humildad y quebranto, porque Dios habita con el humilde de espíritu." },
                  { texto: "Que los humildes conocen mejor las técnicas para que llegue el fuego.", valor: 0, explica: "Los avivamientos no se fabrican con técnicas: Dios habita con el quebrantado y humilde de espíritu." },
                ],
              },
              {
                id: "e3",
                narra: "Al final del mes, el grupo te pregunta con qué oración empezar cada turno de la cadena.",
                pregunta: "¿Qué les propones?",
                opciones: [
                  { texto: "Que cada uno empiece pidiendo con humildad: aviva tu obra en mí.", valor: 2, explica: "El avivamiento empieza con un corazón humilde que dice: aviva tu obra en mí." },
                  { texto: "Que pidan avivamiento para los demás, sin mirar su propio corazón.", valor: 1, explica: "Orar por otros está bien, pero el avivamiento empieza con un corazón humilde que dice: aviva tu obra en mí." },
                  { texto: "Que repitan una frase muchas veces, porque así el fuego llega solo.", valor: 0, explica: "Los avivamientos no se fabrican con técnicas: Dios los da, y su pueblo los busca con humildad y oración." },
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
            apoyo: "Los avivamientos no se fabrican con música, emociones ni técnicas: Dios los da, y su pueblo los busca con humildad y oración",
            ref: "Isaías 57:15",
            clave: {
              id: "pr-intercesion-5-1-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el avivamiento es obra de Dios y no un producto humano? ¿Qué hace entonces su pueblo?",
              ideas: [
                { id: "fabrica", peso: 40, negativa: true, texto: "No se fabrica con música, emociones ni técnicas.", formas: ["no se fabrica*", "no (lo|los) fabrica*", "nadie fabrica*", "nadie (lo|los) fabrica*", "sin fabricar*", "no es (un|una) producto*", "no (lo|los) produc*"] },
                { id: "dios", peso: 30, negativa: true, texto: "Dios lo da: es su obra.", formas: ["dios (lo|los) da", "(lo|los) da dios", "obra de dios", "dios (lo|los) (envia|manda|hace|regala)", "viene de dios"] },
                { id: "busca", peso: 30, texto: "Su pueblo lo busca con humildad y oración.", formas: ["humild*", "humill*", "orac*", "orand*", "oramos", "orar", "buscarlo", "(lo|los) busca*"] },
              ],
              errores: [
                { id: "fabricar", texto: "Los avivamientos no se fabrican con música, emociones ni técnicas.", formas: ["se (puede|pueden) fabricar", "(lo|los) (podemos|pueden|puede) fabricar", "(se|lo|los) (fabrica|fabrican|logra|logran) con (la|las|los|buena|buenas|buenos)"], anula: "fabrica" },
                { id: "niega-dios", texto: "El avivamiento es obra de Dios: Dios lo da.", formas: ["no (lo|los) da dios", "dios no (lo|los) da", "no es obra de dios", "no viene de dios"], anula: "dios" },
              ],
              modelo: "Porque no se fabrica con música, emociones ni técnicas: es obra de Dios, y Dios lo da. Su pueblo lo busca con humildad y oración, empezando por su propio corazón.",
            },
          },
          {
            apoyo: "No se fabrica: Dios lo da, y su pueblo lo busca orando",
            ref: "Isaías 57:15",
            clave: {
              id: "pr-intercesion-5-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano te dice: Con buena música y las técnicas correctas, cualquier iglesia puede tener un avivamiento. ¿Qué le respondes?",
              ideas: [
                { id: "fabrica", peso: 40, negativa: true, texto: "Que un avivamiento no se fabrica con música, emociones ni técnicas.", formas: ["no se fabrica*", "no (lo|los) fabrica*", "nadie fabrica*", "nadie (lo|los) fabrica*", "sin fabricar*", "no es (un|una) producto*", "no (lo|los) produc*"] },
                { id: "dios", peso: 30, negativa: true, texto: "Que es obra de Dios: Dios lo da.", formas: ["dios (lo|los) da", "(lo|los) da dios", "obra de dios", "dios (lo|los) (envia|manda|hace|regala)", "viene de dios"] },
                { id: "busca", peso: 30, texto: "Que su pueblo lo busca con humildad y oración.", formas: ["humild*", "humill*", "orac*", "orand*", "oramos", "orar", "buscarlo", "(lo|los) busca*"] },
              ],
              errores: [
                { id: "razon", texto: "Los avivamientos no se fabrican con música, emociones ni técnicas.", formas: ["tiene razon", "tienes razon", "esta en lo cierto"], anula: "fabrica" },
                { id: "niega-dios", texto: "El avivamiento es obra de Dios: Dios lo da.", formas: ["no (lo|los) da dios", "dios no (lo|los) da", "no es obra de dios", "no viene de dios"], anula: "dios" },
              ],
              modelo: "Le respondo que no tiene razón: un avivamiento no se fabrica con música ni con técnicas. Es obra de Dios, Dios lo da, y su pueblo lo busca con humildad y oración.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Avivamientos en la Biblia
    "intercesion-5-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuándo le dio Dios a Salomón la promesa de 2 Crónicas 7:14?", reverso: "En la dedicación del templo.", apoyo: "En la dedicación del templo, Dios le respondió a Salomón con una promesa" },
              { frente: "¿A quién fue dada la promesa de 2 Crónicas 7:14?", reverso: "A Israel, en el contexto del templo y de su tierra.", apoyo: "Esta promesa fue dada a Israel, en el contexto del templo y de su tierra" },
              { frente: "¿Qué tres cosas promete Dios si su pueblo se humilla, ora, lo busca y se convierte?", reverso: "Oír desde los cielos, perdonar sus pecados y sanar su tierra.", apoyo: "entonces yo oiré desde los cielos, y perdonaré sus pecados, y sanaré su tierra" },
              { frente: "¿Cuál es el versículo de memoria de esta materia?", reverso: "2 Crónicas 7:14.", apoyo: "Es el versículo de memoria de esta materia" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo aplican hoy los creyentes la promesa de 2 Crónicas 7:14?", reverso: "Como un principio que la Biblia repite.", apoyo: "Los creyentes la aplican como un principio que la Biblia repite" },
              { frente: "Según ese principio, ¿cuándo responde Dios?", reverso: "Cuando su pueblo se humilla, ora, lo busca y se aparta del pecado.", apoyo: "Dios responde cuando su pueblo se humilla, ora, lo busca y se aparta del pecado" },
              { frente: "¿Qué aparece en todos los momentos en que Dios renovó a su pueblo?", reverso: "La Palabra, la humildad y la oración.", apoyo: "En todos aparece lo mismo: la Palabra, la humildad y la oración" },
              { frente: "En la promesa, ¿de qué tiene que convertirse el pueblo de Dios?", reverso: "De sus malos caminos.", apoyo: "y se convirtieren de sus malos caminos" },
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
            consigna: "En 2 Crónicas 7:14, ¿qué cuatro cosas hace el pueblo de Dios? Toca las cuatro palabras que lo dicen.",
            texto: "Si se [[humillare]] mi pueblo, sobre el cual mi nombre es invocado, y [[oraren]], y [[buscaren]] mi rostro, y se [[convirtieren]] de sus malos caminos",
            apoyo: "Dios responde cuando su pueblo se humilla, ora, lo busca y se aparta del pecado",
            ref: "2 Crónicas 7:14",
            explica: "El pueblo de Dios se humilla, ora, busca su rostro y se convierte de sus malos caminos: «Si se humillare mi pueblo, sobre el cual mi nombre es invocado, y oraren, y buscaren mi rostro, y se convirtieren de sus malos caminos».",
          },
          {
            consigna: "Cuando su pueblo se humilla y lo busca, ¿qué tres cosas promete hacer Dios? Toca las tres palabras que lo dicen.",
            texto: "entonces yo [[oiré]] desde los cielos, y [[perdonaré]] sus pecados, y [[sanaré]] su tierra",
            apoyo: "En la dedicación del templo, Dios le respondió a Salomón con una promesa",
            ref: "2 Crónicas 7:14",
            explica: "Dios promete: «entonces yo oiré desde los cielos, y perdonaré sus pecados, y sanaré su tierra». Los creyentes lo aplican como un principio: Dios responde cuando su pueblo se humilla, ora, lo busca y se aparta del pecado.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la promesa de 2 Crónicas 7:14: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Dios le dio esta promesa a Salomón en la dedicación del templo.", verdad: true, explica: "En la dedicación del templo, Dios le respondió a Salomón con esta promesa.", apoyo: "En la dedicación del templo, Dios le respondió a Salomón con una promesa", ref: "2 Crónicas 7:13-14" },
              { texto: "La promesa pide solo orar, aunque el pueblo no deje sus malos caminos.", verdad: false, explica: "La promesa pide que el pueblo se humille, ore, busque el rostro de Dios y se convierta de sus malos caminos.", apoyo: "Dios responde cuando su pueblo se humilla, ora, lo busca y se aparta del pecado", ref: "2 Crónicas 7:14" },
              { texto: "La promesa fue dada a Israel, en el contexto del templo y de su tierra.", verdad: true, explica: "Así lo explica la lección: fue dada a Israel, en el contexto del templo y de su tierra.", apoyo: "Esta promesa fue dada a Israel, en el contexto del templo y de su tierra" },
            ],
          },
          {
            consigna: "Sobre cómo se aplica hoy 2 Crónicas 7:14: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los creyentes aplican esta promesa como un principio que la Biblia repite.", verdad: true, explica: "Los creyentes la aplican como un principio que la Biblia repite: Dios responde cuando su pueblo se humilla, ora, lo busca y se aparta del pecado.", apoyo: "Los creyentes la aplican como un principio que la Biblia repite" },
              { texto: "Según la promesa, Dios sana la tierra aunque su pueblo no se humille ni lo busque.", verdad: false, explica: "Dios responde cuando su pueblo se humilla, ora, lo busca y se aparta del pecado.", apoyo: "Dios responde cuando su pueblo se humilla, ora, lo busca y se aparta del pecado" },
              { texto: "Dios le dio la promesa de 2 Crónicas 7:14 a Esdras, después del exilio.", verdad: false, explica: "Dios se la dio a Salomón, en la dedicación del templo. Esdras abrió el libro de la ley después del exilio.", apoyo: "En la dedicación del templo, Dios le respondió a Salomón con una promesa" },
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
            consigna: "¿Pasó en tiempos de Ezequías o con Esdras y Nehemías? Lleva cada frase a su grupo.",
            grupos: ["En tiempos de Ezequías", "Con Esdras y Nehemías"],
            frases: [
              { texto: "El pueblo volvió a celebrar la Pascua", grupo: 0 },
              { texto: "Al final del relato, una oración llega hasta el cielo", grupo: 0 },
              { texto: "Esdras abrió el libro de la ley delante del pueblo", grupo: 1 },
              { texto: "El pueblo leyó la ley después del exilio", grupo: 1 },
              { texto: "Se reunieron en ayuno y confesaron sus pecados", grupo: 1 },
              { texto: "Una cuarta parte del día confesaron y adoraron", grupo: 1 },
            ],
            apoyo: "En tiempos del rey Ezequías, el pueblo volvió a celebrar la Pascua después de años de abandono",
            ref: "2 Crónicas 30:27; Nehemías 8:5-6",
            explica: "En tiempos de Ezequías, el pueblo volvió a celebrar la Pascua después de años de abandono, y el relato termina con una oración que llegó hasta el cielo. Después del exilio, Esdras abrió el libro de la ley, y el pueblo se reunió en ayuno, leyó la ley y confesó sus pecados.",
          },
          {
            consigna: "¿Es del avivamiento con Ezequías o del que hubo con Esdras y Nehemías? Lleva cada frase a su grupo.",
            grupos: ["Con Ezequías", "Con Esdras y Nehemías"],
            frases: [
              { texto: "La Pascua, abandonada por años, se celebró otra vez", grupo: 0 },
              { texto: "El relato termina con una oración que llega al cielo", grupo: 0 },
              { texto: "El pueblo dijo amén alzando sus manos", grupo: 1 },
              { texto: "Se humillaron y adoraron inclinados a tierra", grupo: 1 },
              { texto: "Confesaron sus pecados y las iniquidades de sus padres", grupo: 1 },
              { texto: "La Palabra llevó a la confesión, y la confesión a la adoración", grupo: 1 },
            ],
            apoyo: "La Palabra llevó a la confesión, y la confesión a la adoración",
            ref: "2 Crónicas 30:27; Nehemías 9:1-3",
            explica: "Con Ezequías, el pueblo volvió a celebrar la Pascua después de años de abandono, y «su oración llegó a la habitación de su santuario, al cielo». Con Esdras y Nehemías, el pueblo respondió a la ley, confesó sus pecados y adoró: la Palabra llevó a la confesión, y la confesión a la adoración.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que hizo el pueblo con Esdras y Nehemías.",
            texto: "Una cuarta parte del día leyeron la [[ley]], y otra cuarta parte confesaron sus [[pecados]] y [[adoraron]].",
            distractores: ["carta", "logros", "pelearon"],
            errores: {
              carta: "Esdras abrió el libro de la ley delante del pueblo: leyeron la ley.",
              logros: "Se reunieron en ayuno y confesaron sus pecados, y las iniquidades de sus padres.",
              pelearon: "La confesión llevó a la adoración: confesaron sus pecados y adoraron.",
            },
            apoyo: "Una cuarta parte del día leyeron la ley, y otra cuarta parte confesaron sus pecados y adoraron",
            ref: "Nehemías 9:1-3",
            explica: "Una cuarta parte del día leyeron la ley, y otra cuarta parte confesaron sus pecados y adoraron. La Palabra llevó a la confesión, y la confesión a la adoración.",
          },
          {
            consigna: "Completa el camino del avivamiento con Esdras y Nehemías.",
            texto: "Con Esdras y Nehemías, la [[Palabra]] llevó a confesar el [[pecado]], y la confesión llevó a la [[adoración]].",
            distractores: ["música", "éxito", "tristeza"],
            errores: {
              "música": "Esdras abrió el libro de la ley: fue la Palabra la que llevó a la confesión.",
              "éxito": "Se reunieron en ayuno y confesaron sus pecados.",
              tristeza: "La confesión llevó a la adoración: se humillaron y adoraron a Jehová.",
            },
            apoyo: "La Palabra llevó a la confesión, y la confesión a la adoración",
            ref: "Nehemías 8:5-6; Nehemías 9:1-3",
            explica: "Después del exilio, Esdras abrió el libro de la ley delante del pueblo. La Palabra llevó a la confesión, y la confesión a la adoración.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena lo que pasó en Pentecostés, como lo cuenta la lección, del primer hecho al último.",
            pasos: [
              "Los discípulos esperaron orando, unánimes en oración y ruego",
              "El día de Pentecostés estaban todos unánimes juntos",
              "Todos fueron llenos del Espíritu Santo",
              "Se añadieron aquel día como tres mil personas",
              "La iglesia siguió perseverando en las oraciones",
            ],
            apoyo: "El avivamiento no terminó en un día: siguió en una iglesia que oraba",
            ref: "Hechos 1:14; Hechos 2:1-4; Hechos 2:41-42",
            explica: "Antes de Pentecostés, los discípulos esperaron orando; el día de Pentecostés, mientras estaban todos unánimes juntos, fueron todos llenos del Espíritu Santo; aquel día se añadieron como tres mil personas, y la iglesia siguió perseverando en las oraciones.",
          },
          {
            consigna: "Ordena la historia de la oración de la iglesia en Pentecostés, del primer hecho al último.",
            pasos: [
              "Los discípulos perseveran unánimes en oración y ruego",
              "Están todos unánimes juntos el día de Pentecostés",
              "Todos son llenos del Espíritu Santo",
              "Se añaden como tres mil personas a la iglesia",
              "La iglesia sigue perseverando en las oraciones",
            ],
            apoyo: "Antes de Pentecostés, los discípulos esperaron orando",
            ref: "Hechos 1:14; Hechos 2:41-42",
            explica: "«Todos éstos perseveraban unánimes en oración y ruego». El día de Pentecostés, mientras «estaban todos unánimes juntos», «fueron todos llenos del Espíritu Santo»; «se añadieron aquel día como tres mil personas», y la iglesia siguió perseverando «en las oraciones».",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "cuando la iglesia esperó orando y fue llena del Espíritu Santo",
            ref: "Hechos 1:14",
            clave: {
              id: "pr-intercesion-5-2-a7-1",
              tipo: "corta",
              pregunta: "¿Qué relación hay entre Pentecostés y la oración perseverante de la iglesia? Di qué pasó antes, ese día y después.",
              ideas: [
                { id: "antes", peso: 40, texto: "Antes de Pentecostés, los discípulos esperaron orando, unánimes en oración y ruego.", formas: ["esperaron orando", "esper* orando", "perseverab*", "unanimes en oracion", "oracion y ruego", "dias de oracion", "oraban (juntos|unidos|unanimes)", "orando (juntos|unidos|unanimes)", "estaban orando"] },
                { id: "llenos", peso: 30, texto: "Mientras estaban unánimes juntos, fueron todos llenos del Espíritu Santo.", formas: ["llen* espiritu", "llen* del espiritu", "recibieron (el|al) espiritu", "espiritu santo (vino|descendio|llego)"] },
                { id: "despues", peso: 30, texto: "Después, la iglesia siguió perseverando en las oraciones: el avivamiento no terminó en un día.", formas: ["sigui* persever*", "sigui* orando", "continu* (orando|perseverando)", "no termino en un dia", "una iglesia que oraba", "persever* en las oraciones", "despues (siguio|siguieron|seguia|seguian|continuo|continuaron)"] },
              ],
              modelo: "Antes de Pentecostés, los discípulos esperaron orando, unánimes en oración y ruego. Ese día, mientras estaban juntos, fueron todos llenos del Espíritu Santo, y después la iglesia siguió perseverando en las oraciones.",
            },
          },
          {
            apoyo: "Antes de Pentecostés hubo días de oración unánime",
            ref: "Hechos 1:14; Hechos 2:42",
            clave: {
              id: "pr-intercesion-5-2-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que Pentecostés llegó de repente, sin que la iglesia orara. ¿Qué le explicas?",
              ideas: [
                { id: "antes", peso: 50, texto: "Que antes de Pentecostés hubo días de oración unánime: perseveraban unánimes en oración y ruego.", formas: ["esperaron orando", "esper* orando", "perseverab*", "unanimes en oracion", "oracion y ruego", "dias de oracion", "oraban (juntos|unidos|unanimes)", "orando (juntos|unidos|unanimes)", "estaban orando"] },
                { id: "despues", peso: 50, texto: "Que después la iglesia siguió perseverando en las oraciones: el avivamiento no terminó en un día.", formas: ["sigui* persever*", "sigui* orando", "continu* (orando|perseverando)", "no termino en un dia", "una iglesia que oraba", "persever* en las oraciones", "despues (siguio|siguieron|seguia|seguian|continuo|continuaron)"] },
              ],
              errores: [{ id: "razon", texto: "Antes de Pentecostés hubo días de oración unánime.", formas: ["tiene razon", "tienes razon", "esta en lo cierto"], anula: "antes" }],
              modelo: "Le explico que antes de Pentecostés hubo días de oración unánime: los discípulos perseveraban unánimes en oración y ruego. Y después la iglesia siguió perseverando en las oraciones, porque el avivamiento no terminó en un día.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Los moravos: una oración que no se apagó
    "intercesion-5-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Quién recibió en sus tierras de Sajonia a los creyentes perseguidos de Moravia?", reverso: "El conde Nicolás de Zinzendorf.", apoyo: "el conde Nicolás de Zinzendorf recibió en sus tierras de Sajonia a creyentes perseguidos que venían de Moravia" },
              { frente: "¿Qué hubo al principio en la aldea de Herrnhut?", reverso: "Divisiones y discusiones.", apoyo: "Al principio hubo divisiones y discusiones" },
              { frente: "¿Cómo llaman muchos al avivamiento del 13 de agosto de 1727?", reverso: "El Pentecostés moravo.", apoyo: "vivieron un avivamiento que muchos llaman el Pentecostés moravo" },
              { frente: "¿En qué clase de culto vivieron los moravos ese avivamiento?", reverso: "En un culto de Santa Cena.", apoyo: "el 13 de agosto de 1727, en un culto de Santa Cena" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué sanó las divisiones de los creyentes de Herrnhut?", reverso: "La oración y la reconciliación.", apoyo: "Divisiones sanadas por la oración y la reconciliación" },
              { frente: "¿Quiénes se comprometieron el 27 de agosto a orar por turnos?", reverso: "Veinticuatro hombres y veinticuatro mujeres.", apoyo: "el 27 de agosto, veinticuatro hombres y veinticuatro mujeres se comprometieron a orar por turnos" },
              { frente: "¿Cuánto tiempo oraba cada uno en la vigilia de los moravos?", reverso: "Una hora cada uno, para que la oración no se detuviera.", apoyo: "se comprometieron a orar por turnos, una hora cada uno, para que la oración no se detuviera ni de día ni de noche" },
              { frente: "¿Cuánto duró la vigilia de oración de los moravos?", reverso: "Muchos años: la mayoría de las fuentes habla de unos cien.", apoyo: "Las fuentes coinciden en que esa vigilia duró muchos años, y la mayoría habla de unos cien" },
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
            consigna: "Ordena en el tiempo la historia de Herrnhut, del primer hecho al último.",
            eventos: [
              { texto: "Zinzendorf recibe en Sajonia a creyentes perseguidos que vienen de Moravia", fecha: "A principios del siglo XVIII" },
              { texto: "En un culto de Santa Cena, los moravos viven un avivamiento", fecha: "13 de agosto de 1727" },
              { texto: "Veinticuatro hombres y veinticuatro mujeres empiezan a orar por turnos", fecha: "27 de agosto" },
              { texto: "Salen los primeros misioneros moravos hacia las islas del Caribe", fecha: "1732" },
              { texto: "En la calle Aldersgate, Wesley vive la experiencia que cambió su vida", fecha: "1738" },
            ],
            apoyo: "En Herrnhut, creyentes divididos se reconciliaron, y en agosto de 1727 Dios los avivó",
            explica: "A principios del siglo XVIII, Zinzendorf recibió a los creyentes de Moravia y fundaron Herrnhut. El 13 de agosto de 1727 vivieron el Pentecostés moravo; el 27 de agosto empezó la vigilia por turnos; en 1732 salieron los primeros misioneros, y en 1738 Wesley vivió en Aldersgate la experiencia que cambió su vida.",
          },
          {
            consigna: "Ordena en el tiempo cómo la oración de Herrnhut llegó lejos, del primer hecho al último.",
            eventos: [
              { texto: "Creyentes de Moravia fundan con Zinzendorf la aldea de Herrnhut", fecha: "A principios del siglo XVIII" },
              { texto: "Después de oración y reconciliación, viven el Pentecostés moravo", fecha: "13 de agosto de 1727" },
              { texto: "Comienza una vigilia: una hora cada uno, de día y de noche", fecha: "27 de agosto" },
              { texto: "Los moravos envían a sus primeros misioneros al Caribe", fecha: "1732" },
              { texto: "Wesley, que conoció a los moravos, tiene en Londres la experiencia que cambió su vida", fecha: "1738" },
            ],
            apoyo: "Su influencia llegó lejos",
            explica: "Herrnhut se fundó a principios del siglo XVIII. Después de un tiempo de oración y reconciliación, el 13 de agosto de 1727 vivieron el Pentecostés moravo, y el 27 de agosto empezó la vigilia. En 1732 salieron sus primeros misioneros, y en 1738 Wesley, que había aprendido de ellos, tuvo en Londres la experiencia que cambió su vida.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo se organizó la vigilia de los moravos.",
            texto: "En Herrnhut, veinticuatro hombres y veinticuatro mujeres se comprometieron a orar por [[turnos]], una [[hora]] cada uno, para que la [[oración]] siguiera de día y de noche.",
            distractores: ["dinero", "semana", "fiesta"],
            errores: {
              dinero: "Oraban por turnos: una hora cada uno, para que la oración no se detuviera.",
              semana: "Cada uno oraba una hora: una hora de oración, multiplicada por muchos, sostiene una obra entera.",
              fiesta: "Era una vigilia de oración por turnos, de día y de noche.",
            },
            apoyo: "veinticuatro hombres y veinticuatro mujeres se comprometieron a orar por turnos, una hora cada uno",
            ref: "Isaías 62:6-7",
            explica: "Pocos días después del avivamiento, veinticuatro hombres y veinticuatro mujeres se comprometieron a orar por turnos, una hora cada uno, para que la oración no se detuviera ni de día ni de noche.",
          },
          {
            consigna: "Completa lo que pasó en Herrnhut en agosto de 1727.",
            texto: "En Herrnhut, creyentes [[divididos]] se reconciliaron, y en un [[culto]] de Santa Cena vivieron un avivamiento que muchos llaman el Pentecostés [[moravo]].",
            distractores: ["famosos", "partido", "romano"],
            errores: {
              famosos: "Eran creyentes divididos por sus desacuerdos, que se reconciliaron.",
              partido: "Fue el 13 de agosto de 1727, en un culto de Santa Cena.",
              romano: "Muchos lo llaman el Pentecostés moravo: los creyentes venían de Moravia.",
            },
            apoyo: "Pero después de un tiempo de oración y reconciliación, el 13 de agosto de 1727, en un culto de Santa Cena, vivieron un avivamiento que muchos llaman el Pentecostés moravo",
            explica: "Al principio hubo divisiones y discusiones. Pero después de un tiempo de oración y reconciliación, el 13 de agosto de 1727, en un culto de Santa Cena, vivieron un avivamiento que muchos llaman el Pentecostés moravo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "Según la lección, ¿cómo llevó la oración de los moravos a la misión? Elige la relación de cada enlace.",
            nodos: [
              { id: "oracion", texto: "La oración de los moravos", x: 20, y: 15 },
              { id: "mision", texto: "La misión", x: 80, y: 15 },
              { id: "senor", texto: "El Señor de la mies", x: 20, y: 55 },
              { id: "obreros", texto: "Obreros para su mies", x: 80, y: 55 },
              { id: "misioneros", texto: "Los primeros misioneros", x: 20, y: 90 },
              { id: "caribe", texto: "Las islas del Caribe", x: 80, y: 90 },
            ],
            enlaces: [
              { de: "oracion", a: "mision", relacion: "llevó a" },
              { de: "senor", a: "obreros", relacion: "envía" },
              { de: "misioneros", a: "caribe", relacion: "salieron en 1732 hacia" },
            ],
            distractores: ["apagó", "impidió"],
            apoyo: "La oración llevó a la misión",
            ref: "Mateo 9:37-38",
            explica: "La oración llevó a la misión: los moravos pedían al Señor de la mies que enviara obreros a su mies, y ellos mismos fueron. En 1732 salieron sus primeros misioneros hacia las islas del Caribe.",
          },
          {
            consigna: "¿Qué une la vigilia de los moravos con las misiones, según la lección? Elige la relación de cada enlace.",
            nodos: [
              { id: "vigilia", texto: "La vigilia de oración", x: 20, y: 12 },
              { id: "envio", texto: "El envío de misioneros", x: 80, y: 12 },
              { id: "moravos", texto: "Los moravos", x: 50, y: 45 },
              { id: "senor", texto: "El Señor de la mies", x: 15, y: 85 },
              { id: "mies", texto: "La mies", x: 50, y: 92 },
              { id: "cientos", texto: "Cientos de misioneros", x: 85, y: 85 },
            ],
            enlaces: [
              { de: "vigilia", a: "envio", relacion: "llevó al" },
              { de: "moravos", a: "senor", relacion: "pedían obreros al" },
              { de: "moravos", a: "mies", relacion: "fueron ellos mismos a" },
              { de: "moravos", a: "cientos", relacion: "enviaron con los años a" },
            ],
            distractores: ["detuvo el", "se olvidaron de"],
            apoyo: "y con los años los moravos enviaron a cientos a muchas partes del mundo",
            ref: "Mateo 9:37-38",
            explica: "La oración llevó al envío de misioneros. Los moravos pedían: «Rogad, pues, al Señor de la mies, que envíe obreros a su mies», y ellos mismos fueron; con los años enviaron a cientos a muchas partes del mundo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "La lección compara la vigilia de los moravos con los guardas sobre los muros. ¿En qué momentos no callarán jamás? Toca las dos palabras que lo dicen.",
            texto: "todo el [[día]] y toda la [[noche]] no callarán jamás",
            apoyo: "La imagen bíblica de los guardas sobre los muros describe bien esa oración",
            ref: "Isaías 62:6-7",
            explica: "Los guardas sobre los muros «todo el día y toda la noche no callarán jamás». Así oraban los moravos, por turnos, de día y de noche: la oración perseverante no cansa a Dios, responde a su invitación.",
          },
          {
            consigna: "Los moravos oraban juntos. Según Jesús, ¿cuántos congregados en su nombre bastan para que él esté en medio de ellos? Toca las palabras que lo dicen.",
            texto: "donde están [[dos o tres]] congregados en mi nombre, allí estoy yo en medio de ellos",
            apoyo: "Los moravos oraban juntos, organizados y con fidelidad",
            ref: "Mateo 18:19-20",
            explica: "Los moravos oraban juntos, organizados y con fidelidad, y Jesús prometió: «donde están dos o tres congregados en mi nombre, allí estoy yo en medio de ellos».",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "La oración perseverante y organizada lleva a la misión",
            ref: "Isaías 62:6-7",
            titulo: "Una cadena que no se corte",
            relato: [
              "Eres el coordinador de intercesión de tu iglesia. El pastor quiere que la iglesia ore sin parar, de día y de noche, durante todo el mes de las misiones.",
              "Pero el grupo de intercesión está dividido: hace poco dos líderes discutieron, y varios hermanos ya no se hablan.",
              "Te toca preparar la cadena de oración y animar a los hermanos a sostenerla.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero con el grupo dividido?",
                opciones: [
                  { texto: "Los llamo a orar juntos y a reconciliarse, como en Herrnhut.", bien: true, explica: "En Herrnhut, las divisiones fueron sanadas por la oración y la reconciliación, y después vino el avivamiento." },
                  { texto: "Armo la cadena igual, y que cada uno ore en su turno sin hablar con nadie.", explica: "En Herrnhut, primero hubo un tiempo de oración y reconciliación: las divisiones fueron sanadas por la oración y la reconciliación." },
                  { texto: "Dejo fuera de la cadena a los que discutieron, para que no estorben.", explica: "Los moravos estaban divididos por sus desacuerdos, y se reconciliaron: la oración y la reconciliación sanaron sus divisiones." },
                ],
                apoyo: "Divisiones sanadas por la oración y la reconciliación",
                explica: "Al principio, en Herrnhut hubo divisiones y discusiones; después de un tiempo de oración y reconciliación, Dios los avivó.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo organizas la cadena para que la oración no se detenga?",
                opciones: [
                  { texto: "Por turnos: una hora cada hermano, para cubrir el día y la noche.", bien: true, explica: "Así lo hicieron los moravos: oraron por turnos, una hora cada uno, para que la oración no se detuviera ni de día ni de noche." },
                  { texto: "Que todos oren juntos una sola noche, y que el resto del mes descansen.", explica: "Los moravos organizaron una vigilia por turnos, de día y de noche, que duró muchos años." },
                  { texto: "Que cada uno ore cuando se acuerde, sin horario y sin que nadie lo sepa.", explica: "Los moravos oraban juntos, organizados y con fidelidad: por turnos, una hora cada uno." },
                ],
                apoyo: "Una vigilia de oración por turnos, de día y de noche",
                explica: "Una hora de oración, multiplicada por muchos, sostiene una obra entera.",
              },
              {
                tipo: "situacion",
                pregunta: "A la tercera semana, un hermano te dice: Ya oramos bastante; si seguimos, vamos a cansar a Dios. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que la oración perseverante no cansa a Dios: responde a su invitación.", bien: true, explica: "La oración perseverante no cansa a Dios: responde a su invitación. Como dice Isaías: «no reposéis, ni le deis tregua»." },
                  { texto: "Que tiene razón: a Dios se le pide una vez, y después hay que dejarlo tranquilo.", explica: "Los guardas sobre los muros «todo el día y toda la noche no callarán jamás»: la oración perseverante no cansa a Dios." },
                  { texto: "Que sigan, pero solo hasta ver una respuesta, y después cierren la cadena.", explica: "La vigilia de los moravos duró muchos años: la oración perseverante responde a la invitación de Dios." },
                ],
                apoyo: "La oración perseverante no cansa a Dios: responde a su invitación",
                explica: "La imagen bíblica de los guardas sobre los muros describe esa oración: «todo el día y toda la noche no callarán jamás». Y añade: «no reposéis, ni le deis tregua».",
              },
              {
                tipo: "explica",
                apoyo: "Una hora de oración, multiplicada por muchos, sostiene una obra entera",
                clave: {
                  id: "pr-intercesion-5-3-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué les dirás a los hermanos para animarlos a dar su hora en la cadena de oración?",
                  ideas: [
                    { id: "hora", peso: 50, texto: "Que una hora de oración, multiplicada por muchos, sostiene una obra entera.", formas: ["multiplic*", "sostien*", "sosten*", "obra entera", "entre muchos", "entre todos", "por turnos"] },
                    { id: "mision", peso: 50, texto: "Que la oración perseverante y organizada lleva a la misión, como en Herrnhut.", formas: ["lleva a la mision", "llev* a la mision", "a la mision", "(salen|salieron|salgan|envia*|enviaron|envio) misioner*", "misioneros (salieron|salen)", "obreros", "herrnhut", "moravos"] },
                  ],
                  modelo: "Les diré que una hora de oración, multiplicada por muchos, sostiene una obra entera. Y que la oración perseverante y organizada lleva a la misión: de la vigilia de los moravos en Herrnhut salieron misioneros a muchas partes del mundo.",
                },
              },
            ],
          },
          {
            apoyo: "Los moravos oraban juntos, organizados y con fidelidad",
            ref: "Mateo 9:37-38",
            titulo: "Orar por los que van",
            relato: [
              "Tu iglesia va a enviar a una familia como misionera a otro país, y el pastor te pide que el grupo de intercesión la sostenga en oración.",
              "Son pocos intercesores, y cada uno ora a su manera, cuando puede.",
              "Quieres aprender de los moravos de Herrnhut para organizar al grupo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué aprendes de cómo oraban los moravos?",
                opciones: [
                  { texto: "Que oraban juntos, organizados y con fidelidad.", bien: true, explica: "Los moravos oraban juntos, organizados y con fidelidad: por turnos, de día y de noche." },
                  { texto: "Que cada uno oraba solo, cuando sentía ganas de hacerlo.", explica: "Los moravos oraban juntos, organizados y con fidelidad, por turnos." },
                  { texto: "Que oraban una sola vez al año, en el culto de Santa Cena.", explica: "Su vigilia de oración por turnos, de día y de noche, duró muchos años." },
                ],
                apoyo: "Los moravos oraban juntos, organizados y con fidelidad",
                explica: "Los moravos oraban juntos, organizados y con fidelidad, y Jesús prometió: «donde están dos o tres congregados en mi nombre, allí estoy yo en medio de ellos».",
              },
              {
                tipo: "situacion",
                pregunta: "Un intercesor dice: Somos muy pocos; así no vale la pena reunirnos. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que Jesús está en medio de dos o tres congregados en su nombre.", bien: true, explica: "Jesús prometió: «donde están dos o tres congregados en mi nombre, allí estoy yo en medio de ellos»." },
                  { texto: "Que tiene razón: hay que esperar a ser muchos para empezar a orar.", explica: "Jesús prometió estar en medio de dos o tres congregados en su nombre." },
                  { texto: "Que mejor ore cada uno en su casa, porque en grupo no se ora mejor.", explica: "Los moravos oraban juntos, organizados y con fidelidad." },
                ],
                apoyo: "Jesús prometió: «donde están dos o tres congregados en mi nombre, allí estoy yo en medio de ellos»",
                explica: "Los moravos oraban juntos, y Jesús prometió estar en medio de dos o tres congregados en su nombre.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué pueden pedirle al Señor por la obra misionera, como los moravos?",
                opciones: [
                  { texto: "Que envíe obreros a su mies, y estar dispuestos a ir ellos también.", bien: true, explica: "Pedían: «Rogad, pues, al Señor de la mies, que envíe obreros a su mies», y ellos mismos fueron." },
                  { texto: "Que la familia misionera vuelva pronto, porque allá no hay mucho que hacer.", explica: "Los moravos pedían que el Señor enviara obreros a su mies, y con los años enviaron a cientos." },
                  { texto: "Nada: orar por las misiones no tiene que ver con que salgan misioneros.", explica: "La oración llevó a la misión: de la oración de los moravos salieron misioneros a muchas partes del mundo." },
                ],
                apoyo: "Pedían: «Rogad, pues, al Señor de la mies, que envíe obreros a su mies», y ellos mismos fueron",
                explica: "La oración llevó a la misión: los moravos pedían obreros, y ellos mismos fueron.",
              },
              {
                tipo: "explica",
                apoyo: "La oración perseverante y organizada lleva a la misión",
                clave: {
                  id: "pr-intercesion-5-3-a6-2",
                  tipo: "corta",
                  pregunta: "¿Cómo organizarás al grupo para sostener a la familia misionera, y por qué vale la pena, según el ejemplo de los moravos?",
                  ideas: [
                    { id: "organizar", peso: 50, texto: "Orar juntos, organizados y con fidelidad, por turnos, sin dejar que la oración se detenga.", formas: ["por turnos", "turno*", "horario*", "juntos", "fidelidad", "fieles", "constan*", "cada semana", "cada dia", "una hora"] },
                    { id: "mision", peso: 50, texto: "Porque la oración perseverante y organizada lleva a la misión: los moravos oraban y enviaron misioneros.", formas: ["lleva a la mision", "llev* a la mision", "a la mision", "(salen|salieron|salgan|envia*|enviaron|envio) misioner*", "misioneros (salieron|salen)", "obreros", "su mies", "la mies"] },
                  ],
                  modelo: "Los voy a organizar por turnos, para orar juntos y con fidelidad cada semana, sin que la oración se detenga. Vale la pena porque la oración perseverante y organizada lleva a la misión: de la oración de los moravos salieron misioneros.",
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
            apoyo: "La oración llevó a la misión",
            ref: "Mateo 9:37-38",
            clave: {
              id: "pr-intercesion-5-3-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo llevó la oración de los moravos al envío de misioneros?",
              ideas: [
                { id: "rogaban", peso: 50, texto: "Pedían al Señor de la mies que enviara obreros a su mies, y ellos mismos fueron.", formas: ["senor de la mies", "obreros", "su mies", "la mies", "ellos mismos (fueron|iban|salieron)", "(fueron|salieron) ellos mismos"] },
                { id: "salieron", peso: 50, texto: "En 1732 salieron sus primeros misioneros hacia las islas del Caribe, y con los años enviaron a cientos a muchas partes del mundo.", formas: ["1732", "caribe", "cientos", "partes del mundo", "salieron misioneros", "primeros misioneros"] },
              ],
              modelo: "Los moravos pedían al Señor de la mies que enviara obreros a su mies, y ellos mismos fueron. En 1732 salieron sus primeros misioneros hacia las islas del Caribe, y con los años enviaron a cientos a muchas partes del mundo.",
            },
          },
          {
            apoyo: "y de esa oración salieron misioneros a muchas partes del mundo",
            ref: "Mateo 9:37-38",
            clave: {
              id: "pr-intercesion-5-3-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que orar por las misiones no tiene nada que ver con que salgan misioneros. ¿Qué le respondes con el ejemplo de Herrnhut?",
              ideas: [
                { id: "llevo", peso: 50, texto: "Que en Herrnhut la oración llevó a la misión: de esa oración salieron misioneros a muchas partes del mundo.", formas: ["llev* a la mision", "lleva a la mision", "salieron misioneros", "primeros misioneros", "1732", "caribe", "cientos", "partes del mundo"] },
                { id: "rogaban", peso: 50, texto: "Que los moravos pedían al Señor de la mies que enviara obreros, y ellos mismos fueron.", formas: ["senor de la mies", "obreros", "su mies", "la mies", "ellos mismos (fueron|iban|salieron)", "(fueron|salieron) ellos mismos"] },
              ],
              errores: [{ id: "razon", texto: "La oración llevó a la misión.", formas: ["tiene razon", "tienes razon", "esta en lo cierto"], anula: "llevo" }],
              modelo: "Le respondo que en Herrnhut la oración llevó a la misión: los moravos pedían al Señor de la mies que enviara obreros, y ellos mismos fueron. De esa oración salieron misioneros a muchas partes del mundo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Los despertares: oración unida y misiones
    "intercesion-5-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Dónde era pastor Jonathan Edwards?", reverso: "En Northampton, en Nueva Inglaterra.", apoyo: "Jonathan Edwards, pastor en Northampton, en Nueva Inglaterra" },
              { frente: "¿Qué publicó Edwards en 1747?", reverso: "Un llamado a que los cristianos de distintos lugares oraran juntos.", apoyo: "En 1747 publicó un llamado a que los cristianos de distintos lugares se pusieran de acuerdo para orar juntos por un derramamiento del Espíritu" },
              { frente: "¿Por qué pedía Edwards que los cristianos oraran unidos?", reverso: "Por un derramamiento del Espíritu.", apoyo: "Edwards llamó a orar unidos por un derramamiento del Espíritu" },
              { frente: "¿Quién predicó también en el Gran Despertar?", reverso: "Jorge Whitefield.", apoyo: "después el Gran Despertar de la década de 1740, en el que también predicó Jorge Whitefield" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿En qué profecía basó Edwards su llamado a orar juntos?", reverso: "En una donde los habitantes de una ciudad invitan a los de otra.", apoyo: "Edwards basó su llamado en esta profecía, en la que los habitantes de una ciudad invitan a los de otra" },
              { frente: "¿Cuál fue el anhelo de Edwards?", reverso: "La oración unida de muchas ciudades.", apoyo: "La oración unida de muchas ciudades fue su anhelo" },
              { frente: "¿Qué hicieron los pastores bautistas de Inglaterra que leyeron el llamado?", reverso: "Organizaron reuniones mensuales de oración por el avivamiento y por las naciones.", apoyo: "Pastores bautistas de Inglaterra lo leyeron y organizaron reuniones mensuales de oración por el avivamiento y por las naciones" },
              { frente: "En la profecía, ¿qué responde el que es invitado a buscar a Jehová?", reverso: "«Yo también iré».", apoyo: "«Vamos a implorar el favor de Jehová, y a buscar a Jehová de los ejércitos. Yo también iré»" },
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
            consigna: "Completa lo que publicó Jonathan Edwards en 1747 y para qué.",
            texto: "Edwards publicó un [[llamado]] a que los cristianos de distintos lugares se pusieran de [[acuerdo]] para [[orar]] juntos por un derramamiento del Espíritu.",
            distractores: ["rechazo", "espaldas", "pelear"],
            errores: {
              rechazo: "Edwards publicó un llamado a orar juntos.",
              espaldas: "Pidió que los cristianos de distintos lugares se pusieran de acuerdo.",
              pelear: "El llamado era a orar juntos por un derramamiento del Espíritu.",
            },
            apoyo: "En 1747 publicó un llamado a que los cristianos de distintos lugares se pusieran de acuerdo para orar juntos por un derramamiento del Espíritu",
            ref: "Zacarías 8:20-22",
            explica: "En 1747, Jonathan Edwards publicó un llamado a que los cristianos de distintos lugares se pusieran de acuerdo para orar juntos por un derramamiento del Espíritu.",
          },
          {
            consigna: "Completa en qué se basó Edwards y qué deseaba ver.",
            texto: "Edwards basó su llamado en una [[profecía]] en la que los habitantes de una ciudad invitan a los de otra, porque la oración [[unida]] de muchas ciudades fue su [[anhelo]].",
            distractores: ["leyenda", "dividida", "temor"],
            errores: {
              leyenda: "Edwards basó su llamado en una profecía de la Biblia (Zacarías 8:20-22).",
              dividida: "Su anhelo fue la oración unida de muchas ciudades.",
              temor: "La oración unida de muchas ciudades fue su anhelo.",
            },
            apoyo: "Edwards basó su llamado en esta profecía, en la que los habitantes de una ciudad invitan a los de otra",
            ref: "Zacarías 8:20-22",
            explica: "Edwards basó su llamado en una profecía donde los habitantes de una ciudad invitan a los de otra: «Vamos a implorar el favor de Jehová, y a buscar a Jehová de los ejércitos. Yo también iré». La oración unida de muchas ciudades fue su anhelo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena en el tiempo estos hechos de los despertares, del primero al último.",
            eventos: [
              { texto: "Edwards ve un avivamiento en su iglesia de Northampton", fecha: "1734 y 1735" },
              { texto: "Edwards llama a los cristianos a orar juntos por un derramamiento del Espíritu", fecha: "1747" },
              { texto: "Guillermo Carey parte como misionero a la India", fecha: "1793" },
              { texto: "Cinco estudiantes se refugian de una tormenta junto a un pajar y oran", fecha: "1806" },
              { texto: "Nace la primera gran sociedad de misiones al extranjero de los Estados Unidos", fecha: "Pocos años después" },
              { texto: "Un comerciante invita a orar al mediodía en la calle Fulton", fecha: "Septiembre de 1857" },
            ],
            apoyo: "Detrás de los grandes despertares hubo oración unida, muchas veces pequeña y sencilla",
            explica: "Edwards vio un avivamiento en 1734 y 1735 y publicó su llamado en 1747; Carey partió a la India en 1793; en 1806 fue la reunión del pajar, y pocos años después nació la primera gran sociedad de misiones al extranjero de los Estados Unidos; en septiembre de 1857 empezó la oración de la calle Fulton.",
          },
          {
            consigna: "Ordena en el tiempo la oración de pastores, estudiantes y comerciantes, del primer hecho al último.",
            eventos: [
              { texto: "Un avivamiento en la iglesia del pastor Edwards, en Nueva Inglaterra", fecha: "1734 y 1735" },
              { texto: "El llamado de Edwards a la oración unida de muchas ciudades", fecha: "1747" },
              { texto: "Después de las reuniones mensuales de oración, Carey parte a la India", fecha: "1793" },
              { texto: "La reunión del pajar, en Massachusetts", fecha: "1806" },
              { texto: "El primer día de la oración del mediodía llegan solo seis personas", fecha: "Septiembre de 1857" },
              { texto: "Miles oran al mediodía en muchas ciudades", fecha: "Pocos meses después" },
            ],
            apoyo: "Narrar cómo la oración de unos pastores, de unos estudiantes y de unos comerciantes precedió grandes movimientos",
            explica: "Edwards vio un avivamiento en 1734 y 1735 y llamó a la oración unida en 1747. Las reuniones de oración en Inglaterra prepararon la misión de Carey, que partió en 1793; en 1806 fue la reunión del pajar; en septiembre de 1857 llegaron seis personas a orar al mediodía, y pocos meses después oraban miles en muchas ciudades.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une a cada uno con lo que hizo o con lo que vino de su oración.",
            pares: [
              ["Jonathan Edwards", "Llamó a orar unidos por un derramamiento del Espíritu"],
              ["Pastores bautistas de Inglaterra", "Sus reuniones de oración prepararon la misión de Carey"],
              ["Cinco estudiantes del Williams College", "Su reunión impulsó las misiones de los Estados Unidos"],
              ["Jeremías Lanphier", "Invitó a orar al mediodía en la calle Fulton"],
            ],
            apoyo: "Reuniones de oración en Inglaterra prepararon la misión de Carey",
            explica: "Edwards llamó a orar unidos por un derramamiento del Espíritu; las reuniones de oración de los pastores bautistas de Inglaterra prepararon la misión de Carey; la reunión del pajar impulsó las misiones de los Estados Unidos, y Jeremías Lanphier invitó a orar al mediodía en la calle Fulton.",
          },
          {
            consigna: "Une cada lugar con lo que pasó allí, según la lección.",
            pares: [
              ["Northampton, en Nueva Inglaterra", "Edwards vio un avivamiento en su iglesia"],
              ["Inglaterra", "Pastores bautistas oraron cada mes por el avivamiento"],
              ["Un pajar en Massachusetts", "Cinco estudiantes oraron por las naciones"],
              ["La calle Fulton, en Nueva York", "El primer día llegaron solo seis personas a orar"],
              ["La India", "Carey partió allí como misionero en 1793"],
            ],
            apoyo: "En 1806, en Massachusetts, cinco estudiantes del Williams College se refugiaron de una tormenta junto a un pajar y oraron por las naciones",
            explica: "En Northampton, Edwards vio un avivamiento; en Inglaterra, pastores bautistas organizaron reuniones mensuales de oración; junto a un pajar en Massachusetts, cinco estudiantes oraron por las naciones; en la calle Fulton, el primer día llegaron solo seis personas; y a la India partió Carey en 1793.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la oración unida que preparó los despertares: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Detrás de los grandes despertares hubo reuniones de oración, muchas veces pequeñas y sencillas.", verdad: true, explica: "Detrás de los grandes despertares hubo oración unida, muchas veces pequeña y sencilla.", apoyo: "Detrás de ellos hubo reuniones de oración, muchas veces pequeñas y sencillas" },
              { texto: "El primer día de la oración en la calle Fulton llegaron miles de personas.", verdad: false, explica: "El primer día llegaron solo seis personas; pocos meses después, miles oraban al mediodía en muchas ciudades.", apoyo: "El primer día llegaron solo seis personas" },
              { texto: "La reunión del pajar impulsó las misiones de los Estados Unidos.", verdad: true, explica: "De la reunión del pajar salió pocos años después la primera gran sociedad de misiones al extranjero de los Estados Unidos.", apoyo: "La reunión del pajar impulsó las misiones de los Estados Unidos" },
            ],
          },
          {
            consigna: "Sobre la renovación de la iglesia y la conversión de otros: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La renovación del pueblo de Dios lleva a la conversión de otros.", verdad: true, explica: "Es el orden del Salmo 51, que se ve en los despertares: la renovación del pueblo de Dios lleva a la conversión de otros.", apoyo: "La renovación del pueblo de Dios lleva a la conversión de otros", ref: "Salmos 51:10-13" },
              { texto: "Según el Salmo 51, primero se enseña a los transgresores y después se pide un corazón limpio.", verdad: false, explica: "El orden es el contrario: primero «Crea en mí, oh Dios, un corazón limpio», y después «Entonces enseñaré a los transgresores tus caminos, Y los pecadores se convertirán a ti».", apoyo: "El orden del Salmo 51 se ve en los despertares", ref: "Salmos 51:10-13" },
              { texto: "Dios solo empieza algo grande cuando ora una multitud.", verdad: false, explica: "Dios puede empezar algo grande con seis personas que oran, como en la calle Fulton.", apoyo: "Dios puede empezar algo grande con seis personas que oran" },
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
            apoyo: "Dios puede empezar algo grande con seis personas que oran",
            ref: "Zacarías 8:20-22",
            situacion: "Sirves en el ministerio de intercesión de tu iglesia, y sientes que Dios te pide empezar una reunión de oración por un despertar en tu ciudad.",
            escenas: [
              {
                id: "e1",
                narra: "Vas a invitar a orar un día a la semana, al mediodía, en un salón cerca del centro.",
                pregunta: "¿A quiénes invitas?",
                opciones: [
                  { texto: "A hermanos de tu iglesia y de otras iglesias de la ciudad.", valor: 2, explica: "Edwards llamó a los cristianos de distintos lugares a ponerse de acuerdo para orar juntos: la oración unida de muchas ciudades fue su anhelo.", siguiente: "e2" },
                  { texto: "Solo a los de tu grupo, para que nadie de afuera cambie nada.", valor: 0, explica: "Edwards llamó a que los cristianos de distintos lugares se pusieran de acuerdo para orar juntos.", siguiente: "e1b" },
                  { texto: "A tu grupo, y si sobra lugar, quizás a alguien de otra iglesia.", valor: 1, explica: "Es un comienzo, pero el llamado de Edwards era a que los cristianos de distintos lugares oraran juntos.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes, una hermana de otra iglesia te pregunta si puede venir a orar con ustedes.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que sí, y que invite también a otros de su iglesia.", valor: 2, explica: "En la profecía que usó Edwards, los de una ciudad invitan a los de otra, y el invitado responde: «Yo también iré».", siguiente: "e2" },
                  { texto: "Que no, porque la reunión es solo para los de tu iglesia.", valor: 0, explica: "Edwards llamó a que los cristianos de distintos lugares se pusieran de acuerdo para orar juntos.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El primer día llegan solo seis personas, y una de ellas te dice que así no vale la pena seguir.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que Dios puede empezar algo grande con seis personas que oran.", valor: 2, explica: "En la calle Fulton, el primer día llegaron solo seis personas; pocos meses después, miles oraban al mediodía en muchas ciudades." },
                  { texto: "Que tiene razón: si no llegan muchos, la reunión no sirve.", valor: 0, explica: "Detrás de los grandes despertares hubo reuniones de oración, muchas veces pequeñas y sencillas." },
                  { texto: "Que sigan, pero que hagan más anuncios para que se llene el salón.", valor: 1, explica: "Invitar está bien, pero la clave es seguir orando: Dios puede empezar algo grande con seis personas que oran." },
                ],
              },
              {
                id: "e3",
                narra: "Al orar juntos, el grupo se pregunta por qué pedir primero por la propia iglesia y no solo por los que no creen.",
                pregunta: "¿Qué les explicas con el Salmo 51?",
                opciones: [
                  { texto: "Que la renovación del pueblo de Dios lleva a la conversión de otros.", valor: 2, explica: "Primero «Crea en mí, oh Dios, un corazón limpio», y después «Entonces enseñaré a los transgresores tus caminos, Y los pecadores se convertirán a ti»." },
                  { texto: "Que la iglesia no necesita cambiar: solo los de afuera tienen que hacerlo.", valor: 0, explica: "El Salmo 51 empieza pidiendo un corazón limpio: la renovación del pueblo de Dios lleva a la conversión de otros." },
                  { texto: "Que da igual el orden: los de afuera se convierten aunque la iglesia siga igual.", valor: 0, explica: "El orden del Salmo 51 se ve en los despertares: primero un corazón limpio, y después los pecadores se convierten." },
                ],
              },
            ],
          },
          {
            apoyo: "Reconocer que la oración unida prepara el avivamiento y la misión",
            ref: "Salmos 51:10-13",
            situacion: "Diriges la reunión mensual de oración de tu iglesia. Los hermanos quieren saber por qué orar juntos por el avivamiento y por las naciones, si no ven resultados pronto.",
            escenas: [
              {
                id: "e1",
                narra: "Un hermano propone dejar la reunión mensual, porque casi nadie viene y no se ve fruto.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que unas reuniones así en Inglaterra prepararon la misión de Carey.", valor: 2, explica: "Pastores bautistas de Inglaterra organizaron reuniones mensuales de oración por el avivamiento y por las naciones; entre ellos estaba Guillermo Carey, que en 1793 partió a la India.", siguiente: "e2" },
                  { texto: "Que tiene razón: si no se ve fruto pronto, orar juntos no sirve de nada.", valor: 0, explica: "Las reuniones mensuales de oración en Inglaterra prepararon la misión de Carey.", siguiente: "e1b" },
                  { texto: "Que la dejen, y que cada uno ore por las naciones en su propia casa.", valor: 1, explica: "Orar en casa es bueno, pero la oración unida prepara el avivamiento y la misión, como en Inglaterra.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La reunión se cancela. Meses después, nadie en la iglesia ora por las naciones.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vuelves a convocar la oración unida por el avivamiento y las naciones.", valor: 2, explica: "Detrás de los grandes despertares hubo oración unida, muchas veces pequeña y sencilla.", siguiente: "e2" },
                  { texto: "Nada: si Dios quiere enviar misioneros, ya los enviará sin que nadie ore.", valor: 0, explica: "La reunión del pajar impulsó las misiones de los Estados Unidos: la oración unida prepara la misión.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Unos jóvenes de la iglesia quieren reunirse a orar por las naciones, pero son solo cinco.",
                pregunta: "¿Qué les dices?",
                opciones: [
                  { texto: "Que la oración de cinco estudiantes junto a un pajar impulsó las misiones.", valor: 2, explica: "En 1806, cinco estudiantes oraron junto a un pajar, y pocos años después salió la primera gran sociedad de misiones al extranjero de los Estados Unidos." },
                  { texto: "Que esperen a ser muchos más, porque cinco jóvenes solos no pueden lograr nada.", valor: 0, explica: "Cinco estudiantes oraron junto a un pajar, y su reunión impulsó las misiones de los Estados Unidos." },
                  { texto: "Que oren, pero solo por su barrio, porque las naciones quedan muy lejos.", valor: 1, explica: "Orar por el barrio está bien, pero en el pajar los estudiantes oraron por las naciones." },
                ],
              },
              {
                id: "e3",
                narra: "Al terminar el año, alguien pregunta qué tiene que ver la oración del grupo con un despertar en la ciudad.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que la oración unida prepara el avivamiento y la misión.", valor: 2, explica: "Detrás de los grandes despertares hubo oración unida: Edwards llamó a orar juntos, en Inglaterra la oración preparó la misión de Carey y en la calle Fulton se multiplicó." },
                  { texto: "Que nada: los despertares llegan de golpe, sin que nadie ore antes por ellos.", valor: 0, explica: "Detrás de los grandes despertares hubo reuniones de oración, muchas veces pequeñas y sencillas." },
                  { texto: "Que los despertares dependen de que llegue un predicador muy famoso.", valor: 0, explica: "Detrás de los grandes despertares hubo oración unida, muchas veces pequeña y sencilla." },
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
            apoyo: "Edwards llamó a orar unidos por un derramamiento del Espíritu",
            ref: "Zacarías 8:20-22",
            clave: {
              id: "pr-intercesion-5-4-a7-1",
              tipo: "corta",
              pregunta: "¿A qué llamó Jonathan Edwards en 1747, y en qué profecía basó su llamado?",
              ideas: [
                { id: "juntos", peso: 40, texto: "Llamó a los cristianos de distintos lugares a ponerse de acuerdo para orar juntos.", formas: ["orar juntos", "oraran juntos", "orasen juntos", "orar unidos", "oraran unidos", "oracion unida", "de acuerdo", "distintos lugares"] },
                { id: "espiritu", peso: 30, texto: "Por un derramamiento del Espíritu.", formas: ["derramamiento", "derram* espiritu"] },
                { id: "profecia", peso: 30, texto: "La basó en la profecía de Zacarías, donde los habitantes de una ciudad invitan a los de otra a buscar a Jehová.", formas: ["zacarias", "una ciudad invit*", "invitan a los de otra", "los de otra", "otra ciudad", "yo tambien ire", "implorar el favor", "buscar a jehova"] },
              ],
              modelo: "En 1747, Edwards llamó a los cristianos de distintos lugares a ponerse de acuerdo para orar juntos por un derramamiento del Espíritu. Lo basó en la profecía de Zacarías, donde los de una ciudad invitan a los de otra a buscar a Jehová.",
            },
          },
          {
            apoyo: "La oración unida de muchas ciudades fue su anhelo",
            ref: "Zacarías 8:20-22",
            clave: {
              id: "pr-intercesion-5-4-a7-2",
              tipo: "corta",
              pregunta: "Explícale a tu grupo de intercesión qué pidió Edwards en su llamado y cuál era su anhelo.",
              ideas: [
                { id: "juntos", peso: 35, texto: "Pidió que los cristianos de distintos lugares se pusieran de acuerdo para orar juntos.", formas: ["orar juntos", "oraran juntos", "orasen juntos", "orar unidos", "oraran unidos", "de acuerdo", "distintos lugares"] },
                { id: "espiritu", peso: 30, texto: "Por un derramamiento del Espíritu.", formas: ["derramamiento", "derram* espiritu"] },
                { id: "anhelo", peso: 35, texto: "Su anhelo fue la oración unida de muchas ciudades, como en la profecía donde una ciudad invita a otra.", formas: ["muchas ciudades", "oracion unida", "una ciudad invit*", "invitan a los de otra", "otra ciudad", "otras ciudades", "yo tambien ire", "zacarias"] },
              ],
              modelo: "Edwards pidió que los cristianos de distintos lugares se pusieran de acuerdo para orar juntos por un derramamiento del Espíritu. Su anhelo era la oración unida de muchas ciudades, como en la profecía donde una ciudad invita a otra.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Gales, Azusa, Corea y Chile
    "intercesion-5-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿En qué había trabajado Evan Roberts antes del avivamiento de Gales?", reverso: "En las minas de carbón, y se preparaba para el ministerio.", apoyo: "un joven llamado Evan Roberts, que había trabajado en las minas de carbón y se preparaba para el ministerio" },
              { frente: "¿Qué empezó en Gales en 1904?", reverso: "Reuniones de oración y confesión que se extendieron por todo el país.", apoyo: "En 1904 empezaron reuniones de oración y confesión que se extendieron por todo el país" },
              { frente: "¿Dónde dirigía William J. Seymour reuniones de oración?", reverso: "En una casa de la calle Bonnie Brae, en Los Ángeles.", apoyo: "un predicador afroamericano llamado William J. Seymour dirigía reuniones de oración en una casa de la calle Bonnie Brae" },
              { frente: "¿Quiénes se reunieron en el viejo edificio de la calle Azusa?", reverso: "Personas de muchas razas y naciones.", apoyo: "un viejo edificio de la calle Azusa, donde se reunieron personas de muchas razas y naciones" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿En qué iglesia de Pyongyang empezó el avivamiento de 1907?", reverso: "En la iglesia de Jangdaehyun.", apoyo: "En enero de 1907, en la iglesia de Jangdaehyun, en Pyongyang" },
              { frente: "¿Qué costumbre conserva hasta hoy la iglesia coreana?", reverso: "Orar juntos de madrugada.", apoyo: "la iglesia coreana conserva hasta hoy la costumbre de orar juntos de madrugada" },
              { frente: "¿Qué leyó la iglesia de Willis C. Hoover antes de empezar a orar?", reverso: "Un folleto sobre un avivamiento en la India.", apoyo: "después de leer un folleto sobre un avivamiento en la India" },
              { frente: "¿Qué iglesia nació en Chile en 1909?", reverso: "La Iglesia Metodista Pentecostal.", apoyo: "ese mismo año nació la Iglesia Metodista Pentecostal" },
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
            consigna: "Ordena en el tiempo estos avivamientos de comienzos del siglo XX, del primero al último.",
            eventos: [
              { texto: "En Gales empiezan reuniones de oración y confesión que llenan el país", fecha: "1904" },
              { texto: "En una casa de la calle Bonnie Brae, en Los Ángeles, comienza un avivamiento", fecha: "Abril de 1906" },
              { texto: "En Pyongyang, los creyentes empiezan a confesar sus pecados en público", fecha: "Enero de 1907" },
              { texto: "En Valparaíso llega un avivamiento que se extiende a Santiago", fecha: "1909" },
            ],
            apoyo: "A comienzos del siglo XX, en pocos años y en lugares muy distintos, Dios avivó a su iglesia",
            explica: "En 1904 empezaron en Gales las reuniones de oración y confesión; en abril de 1906 comenzó en Los Ángeles el avivamiento que pasó a la calle Azusa; en enero de 1907, el de Pyongyang; y en 1909, el de Valparaíso.",
          },
          {
            consigna: "Ordena en el tiempo estos hechos de comienzos del siglo XX, del primero al último.",
            eventos: [
              { texto: "En Gales, reuniones de oración y confesión se extienden por todo el país", fecha: "1904" },
              { texto: "Comienza en Los Ángeles el avivamiento que pasará a la calle Azusa", fecha: "Abril de 1906" },
              { texto: "En Valparaíso, la iglesia de Hoover empieza a orar por un derramamiento del Espíritu", fecha: "1907" },
              { texto: "Llega a Valparaíso el avivamiento, y nace la Iglesia Metodista Pentecostal", fecha: "1909" },
            ],
            apoyo: "En todos esos lugares hubo oración antes del fuego",
            explica: "En 1904 empezaron las reuniones de oración y confesión en Gales; en abril de 1906, el avivamiento de Los Ángeles que pasó a la calle Azusa; desde 1907 oraba la iglesia de Hoover en Valparaíso, y en 1909 llegó el avivamiento y nació la Iglesia Metodista Pentecostal.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿De qué avivamiento se dice: de Gales, de Corea o de Chile? Lleva cada frase a su grupo.",
            grupos: ["Gales, 1904", "Corea, 1907", "Chile, 1909"],
            frases: [
              { texto: "Evan Roberts había trabajado en las minas de carbón", grupo: 0 },
              { texto: "Roberts insistía en obedecer pronto al Espíritu", grupo: 0 },
              { texto: "Se calcula que unas cien mil personas se convirtieron", grupo: 0 },
              { texto: "Gil Seon-ju llegó a ser uno de los primeros pastores coreanos", grupo: 1 },
              { texto: "La iglesia conserva la costumbre de orar juntos de madrugada", grupo: 1 },
              { texto: "La iglesia del pastor Willis C. Hoover oraba desde 1907", grupo: 2 },
              { texto: "Leyeron un folleto sobre un avivamiento en la India", grupo: 2 },
            ],
            apoyo: "Narrar los avivamientos de Gales, de la calle Azusa, de Corea y de Chile a comienzos del siglo XX",
            explica: "En Gales, Evan Roberts, que había trabajado en las minas, insistía en obedecer pronto al Espíritu, y se calcula que unas cien mil personas se convirtieron. En Corea, Gil Seon-ju llegó a ser pastor, y la iglesia conserva la oración de madrugada. En Chile, la iglesia de Hoover oraba desde 1907, después de leer un folleto sobre un avivamiento en la India.",
          },
          {
            consigna: "¿De qué avivamiento se dice: de Gales, de la calle Azusa o de Corea? Lleva cada frase a su grupo.",
            grupos: ["Gales", "La calle Azusa", "Corea"],
            frases: [
              { texto: "Confesar a Dios todo pecado conocido", grupo: 0 },
              { texto: "Apartarse de lo dudoso", grupo: 0 },
              { texto: "Confesar a Cristo en público", grupo: 0 },
              { texto: "William J. Seymour dirigía reuniones de oración", grupo: 1 },
              { texto: "Se reunieron personas de muchas razas y naciones", grupo: 1 },
              { texto: "La iglesia de Jangdaehyun, en Pyongyang", grupo: 2 },
              { texto: "Unas reuniones de estudio bíblico en enero de 1907", grupo: 2 },
            ],
            apoyo: "Roberts insistía en cosas sencillas: confesar a Dios todo pecado conocido, apartarse de lo dudoso, obedecer pronto al Espíritu y confesar a Cristo en público",
            explica: "En Gales, Roberts insistía en confesar a Dios todo pecado conocido, apartarse de lo dudoso y confesar a Cristo en público. En la calle Azusa, Seymour dirigía reuniones de oración, y allí se reunieron personas de muchas razas y naciones. En Corea, todo empezó en la iglesia de Jangdaehyun, en unas reuniones de estudio bíblico.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Santiago une dos cosas que se repitieron en estos avivamientos. ¿Cuáles son? Toca las dos palabras que lo dicen.",
            texto: "[[Confesaos]] vuestras ofensas unos a otros, y [[orad]] unos por otros",
            apoyo: "Santiago une la confesión con la oración",
            ref: "Santiago 5:16-18",
            explica: "Santiago une la confesión con la oración: «Confesaos vuestras ofensas unos a otros, y orad unos por otros». En Gales, en Corea y en Chile hubo oración perseverante y confesión sincera antes del fuego.",
          },
          {
            consigna: "En Éfeso pasó lo mismo que en estos avivamientos. ¿Qué dos cosas hacían muchos de los que habían creído? Toca las palabras que lo dicen.",
            texto: "muchos de los que habían creído venían, [[confesando]] y [[dando cuenta]] de sus hechos",
            apoyo: "La confesión sincera abrió paso a la renovación",
            ref: "Hechos 19:18",
            explica: "En todos estos avivamientos se repitió lo que pasó en Éfeso: «muchos de los que habían creído venían, confesando y dando cuenta de sus hechos». La confesión sincera abrió paso a la renovación.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre la oración en estos avivamientos tiene un error. Tócala.",
            frases: [
              "Evan Roberts oró durante años por un avivamiento.",
              "En Pyongyang, los creyentes confesaron sus pecados en público.",
              "La iglesia de Hoover oró solo una noche antes del avivamiento de Chile.",
              "Santiago recuerda a Elías, que oró fervientemente, y Dios respondió.",
            ],
            malo: 2,
            correccion: "La iglesia de Hoover oraba desde 1907: hubo años de oración antes del avivamiento de 1909.",
            apoyo: "Chile: años de oración antes del avivamiento de 1909",
            ref: "Santiago 5:16-18",
            explica: "En Gales, Roberts oró durante años; en Pyongyang los creyentes confesaron en público; y en Valparaíso la iglesia de Hoover oraba desde 1907, y en 1909 llegó el avivamiento. Antes del fuego, siempre hubo rodillas.",
          },
          {
            consigna: "Una de estas frases sobre la confesión en estos avivamientos tiene un error. Tócala.",
            frases: [
              "Roberts insistía en confesar a Dios todo pecado conocido.",
              "En Gales, las reuniones eran de oración y confesión.",
              "Santiago une la confesión con la oración.",
              "En Corea, el avivamiento empezó durante un concierto de música.",
            ],
            malo: 3,
            correccion: "En Pyongyang empezó durante unas reuniones de estudio bíblico, cuando los creyentes empezaron a confesar sus pecados en público.",
            apoyo: "durante unas reuniones de estudio bíblico, los creyentes empezaron a confesar sus pecados en público",
            ref: "Hechos 19:18",
            explica: "En Gales hubo reuniones de oración y confesión, y Roberts insistía en confesar todo pecado conocido. En Pyongyang, durante unas reuniones de estudio bíblico, los creyentes confesaron sus pecados en público. La confesión sincera abrió paso a la renovación.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven de tu grupo de intercesión te dice: Los avivamientos pasaron en Gales o en Estados Unidos; en América Latina nunca hubo uno.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que en Valparaíso hubo uno en 1909, después de años de oración de una iglesia.", bien: true, explica: "En Valparaíso, la iglesia de Willis C. Hoover oraba desde 1907, y en 1909 llegó un avivamiento que se extendió a Santiago." },
              { texto: "Que tiene razón: Dios solo avivó a su iglesia en los países del norte del mundo.", explica: "A comienzos del siglo XX, Dios avivó a su iglesia en lugares muy distintos, también en Chile." },
              { texto: "Que en Chile hubo uno, pero que llegó sin que la iglesia hubiera orado antes.", explica: "La iglesia de Hoover oraba desde 1907: hubo años de oración antes del avivamiento de 1909." },
              { texto: "Que sí hubo uno en América Latina: el de Evan Roberts, que empezó en Brasil.", explica: "Evan Roberts fue parte del avivamiento de Gales; en América Latina, el avivamiento llegó a Valparaíso en 1909." },
            ],
            apoyo: "En 1909 llegó un avivamiento que se extendió a Santiago, y ese mismo año nació la Iglesia Metodista Pentecostal, una de las raíces del pentecostalismo de América Latina",
            explica: "En Valparaíso, la iglesia de Hoover oraba desde 1907; en 1909 llegó un avivamiento que se extendió a Santiago, y ese mismo año nació la Iglesia Metodista Pentecostal, una de las raíces del pentecostalismo de América Latina.",
          },
          {
            caso: "Una hermana que dirige la oración de los jueves te pregunta: ¿Qué podemos aprender de lo que pasó en Chile?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que oraron por años pidiendo un derramamiento del Espíritu antes de 1909.", bien: true, explica: "La iglesia de Hoover oraba desde 1907 pidiendo un derramamiento del Espíritu, y en 1909 llegó el avivamiento." },
              { texto: "Que un avivamiento llega rápido: basta con orar una sola noche para verlo.", explica: "En Chile hubo años de oración antes del avivamiento de 1909." },
              { texto: "Que lo que contó fue el folleto que leyeron, y no la oración de la iglesia.", explica: "Después de leer el folleto, la iglesia oró desde 1907 pidiendo un derramamiento del Espíritu." },
              { texto: "Que no hace falta orar, porque Dios aviva cuando quiere, sin su pueblo.", explica: "En todos esos lugares hubo oración antes del fuego: en Valparaíso oraron por años." },
            ],
            apoyo: "Chile: años de oración antes del avivamiento de 1909",
            explica: "En Valparaíso, la iglesia de Hoover oraba desde 1907 pidiendo un derramamiento del Espíritu, después de leer un folleto sobre un avivamiento en la India. En 1909 llegó el avivamiento: antes del fuego, siempre hubo rodillas.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "En todos hubo oración perseverante y confesión sincera antes del fuego",
            ref: "Santiago 5:16-18",
            clave: {
              id: "pr-intercesion-5-5-a7-1",
              tipo: "corta",
              pregunta: "¿Qué lugar tuvieron la oración y la confesión en los avivamientos de Gales, Corea y Chile? Da dos ejemplos.",
              ideas: [
                { id: "antes", peso: 40, texto: "En todos hubo oración perseverante y confesión sincera antes del fuego: abren paso a la renovación.", formas: ["antes del fuego", "antes del avivamiento", "abren paso", "abrio paso", "abrieron paso", "orac* persever*", "confesion sincera", "primero (oraron|hubo)"] },
                { id: "gales", peso: 30, texto: "En Gales, Evan Roberts oró por años e insistía en confesar todo pecado y obedecer pronto al Espíritu.", formas: ["roberts", "gales", "todo pecado", "obedec* pronto"] },
                { id: "corea", peso: 30, texto: "En Pyongyang, los creyentes confesaron sus pecados en público.", formas: ["pyongyang", "corea*", "jangdaehyun", "madrugada"] },
                { id: "chile", peso: 30, texto: "En Valparaíso, la iglesia de Hoover oró por años, desde 1907.", formas: ["valparaiso", "chile", "hoover", "desde 1907"] },
              ],
              basta: 100,
              modelo: "En todos hubo oración perseverante y confesión sincera antes del fuego. En Gales, Evan Roberts oró por años e insistía en confesar todo pecado; en Pyongyang los creyentes confesaron en público, y en Valparaíso oraron por años.",
            },
          },
          {
            apoyo: "Antes del fuego, siempre hubo rodillas",
            ref: "Hechos 19:18",
            clave: {
              id: "pr-intercesion-5-5-a7-2",
              tipo: "corta",
              pregunta: "La lección dice: Antes del fuego, siempre hubo rodillas. ¿Qué quiere decir eso en los avivamientos de comienzos del siglo XX?",
              ideas: [
                { id: "oracion", peso: 50, texto: "Que en todos esos lugares hubo oración perseverante antes del avivamiento.", formas: ["(oracion|oraciones) (antes|persever*|constante)", "(oro|oraron|oraban|oraba|orar|orando) (antes|por|durante|mucho|anos|primero|desde)", "hubo oracion", "primero (oraron|oraban|oraba|orar|oracion)", "antes (oraron|oraban|oraba|oracion)", "oraba desde"] },
                { id: "confesion", peso: 50, texto: "Que también hubo confesión sincera, que abrió paso a la renovación.", formas: ["confes*"] },
              ],
              modelo: "Quiere decir que en todos esos lugares hubo oración perseverante antes del avivamiento: Evan Roberts oró durante años y en Valparaíso oraron desde 1907. También hubo confesión sincera, como en Pyongyang, y eso abrió paso a la renovación.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Orar por avivamiento hoy
    "intercesion-5-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Isaías 64:1, ¿cómo ora el profeta?", reverso: "Con anhelo: «¡Oh, si rompieses los cielos, y descendieras!».", apoyo: "El profeta ora con anhelo: «¡Oh, si rompieses los cielos, y descendieras!»" },
              { frente: "¿Qué es orar por avivamiento, según la lección?", reverso: "Anhelar la presencia de Dios más que cualquier otra cosa.", apoyo: "Orar por avivamiento es anhelar la presencia de Dios más que cualquier otra cosa" },
              { frente: "Cuando la iglesia fue amenazada en Hechos 4, ¿qué no pidió?", reverso: "Comodidad.", apoyo: "Cuando la iglesia fue amenazada, no pidió comodidad: pidió valor" },
              { frente: "¿Qué pidió la iglesia amenazada en Hechos 4?", reverso: "Valor: «que con todo denuedo hablen tu palabra».", apoyo: "pidió valor, «que con todo denuedo hablen tu palabra»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Por dónde se empieza a orar hoy por avivamiento?", reverso: "Por uno mismo: humillarse, confesar y buscar el rostro de Dios.", apoyo: "Empezar por uno mismo: humillarse, confesar y buscar el rostro de Dios" },
              { frente: "Al orar por avivamiento, ¿por qué clase de iglesia se ora?", reverso: "Por una iglesia que habla de Cristo con valor.", apoyo: "Orar por avivamiento es orar por una iglesia que habla de Cristo con valor" },
              { frente: "¿Qué pasó cuando la iglesia de Hechos 4 terminó de orar?", reverso: "Todos fueron llenos del Espíritu Santo y hablaban con denuedo la palabra de Dios.", apoyo: "y todos fueron llenos del Espíritu Santo, y hablaban con denuedo la palabra de Dios" },
              { frente: "¿Dónde empieza el avivamiento que pedimos para la iglesia?", reverso: "En nuestro propio corazón.", apoyo: "El avivamiento que pedimos para la iglesia empieza en nuestro propio corazón" },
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
            consigna: "Cuando la iglesia fue amenazada, no pidió comodidad. ¿Cómo pidió hablar la palabra de Dios? Toca las palabras que lo dicen.",
            texto: "que [[con todo denuedo]] hablen tu palabra",
            apoyo: "Orar por avivamiento es orar por una iglesia que habla de Cristo con valor",
            ref: "Hechos 4:29-31",
            explica: "La iglesia amenazada pidió valor: «que con todo denuedo hablen tu palabra». Orar por avivamiento es orar por una iglesia que habla de Cristo con valor.",
          },
          {
            consigna: "En Hechos 4, ¿qué hizo la iglesia antes de ser llena del Espíritu Santo? Toca las palabras que lo dicen.",
            texto: "Cuando [[hubieron orado]], el lugar en que estaban congregados tembló; y todos fueron llenos del Espíritu Santo",
            apoyo: "Pedir valor para anunciar a Cristo, como en Hechos 4",
            ref: "Hechos 4:29-31",
            explica: "«Cuando hubieron orado, el lugar en que estaban congregados tembló; y todos fueron llenos del Espíritu Santo, y hablaban con denuedo la palabra de Dios». Primero oraron, pidiendo valor para hablar la palabra.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana del grupo de intercesión te dice: En el barrio se burlan de nosotros; pidamos a Dios que nos deje vivir tranquilos, sin problemas.",
            pregunta: "¿Qué le propones pedir, como la iglesia de Hechos 4?",
            opciones: [
              { texto: "Valor para seguir hablando de Cristo, aunque haya burlas.", bien: true, explica: "Cuando la iglesia fue amenazada, no pidió comodidad: pidió valor, «que con todo denuedo hablen tu palabra»." },
              { texto: "Que Dios castigue pronto a los vecinos que se burlan de la iglesia.", explica: "La iglesia amenazada no pidió castigo ni comodidad: pidió valor para hablar la palabra." },
              { texto: "Que la iglesia deje de hablar de Cristo en el barrio para no tener problemas.", explica: "Orar por avivamiento es orar por una iglesia que habla de Cristo con valor." },
              { texto: "Solo comodidad y tranquilidad, porque eso es lo que más necesita la iglesia.", explica: "Cuando la iglesia fue amenazada, no pidió comodidad: pidió valor." },
            ],
            apoyo: "Cuando la iglesia fue amenazada, no pidió comodidad: pidió valor",
            ref: "Hechos 4:29-31",
            explica: "Cuando la iglesia fue amenazada, no pidió comodidad: pidió valor, «que con todo denuedo hablen tu palabra». Orar por avivamiento es orar por una iglesia que habla de Cristo con valor.",
          },
          {
            caso: "Un líder de la reunión de oración te dice: Oremos por avivamiento para los otros; nosotros ya estamos bien con Dios.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que empecemos por nosotros: humillarnos, confesar y buscar el rostro de Dios.", bien: true, explica: "Orar hoy por avivamiento es empezar por uno mismo: humillarse, confesar y buscar el rostro de Dios, como pide 2 Crónicas 7:14." },
              { texto: "Que tiene razón: el avivamiento lo necesitan los de afuera, no los que oramos.", explica: "El avivamiento que pedimos para la iglesia empieza en nuestro propio corazón." },
              { texto: "Que oremos por los otros sin confesar nada, porque confesar es para los nuevos.", explica: "Se empieza por uno mismo: humillarse, confesar y buscar el rostro de Dios." },
              { texto: "Que mejor no oremos por avivamiento hasta que todos los otros cambien primero.", explica: "Orar por avivamiento empieza por la propia humillación y confesión." },
            ],
            apoyo: "Empezar por uno mismo: humillarse, confesar y buscar el rostro de Dios",
            ref: "2 Crónicas 7:14",
            explica: "Orar por avivamiento hoy es empezar por la propia humillación y confesión, como pide 2 Crónicas 7:14: que su pueblo se humille, ore y busque el rostro de Dios. El avivamiento que pedimos para la iglesia empieza en nuestro propio corazón.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es fruto de un avivamiento verdadero, o no es la medida de un avivamiento? Lleva cada frase a su grupo.",
            grupos: ["Fruto de un avivamiento verdadero", "No es la medida de un avivamiento"],
            frases: [
              { texto: "Crece la santidad en la vida de los hermanos", grupo: 0 },
              { texto: "Hay más amor y unidad en la iglesia", grupo: 0 },
              { texto: "La iglesia sale a la misión", grupo: 0 },
              { texto: "Se ve más paciencia, bondad y templanza", grupo: 0 },
              { texto: "Mucho ruido en las reuniones", grupo: 1 },
              { texto: "Emociones muy fuertes en el culto", grupo: 1 },
              { texto: "La fama del lugar o del predicador", grupo: 1 },
            ],
            apoyo: "Un avivamiento verdadero no se mide por el ruido, las emociones o la fama, sino por el fruto",
            ref: "Mateo 7:16-20",
            explica: "Un avivamiento verdadero no se mide por el ruido, las emociones o la fama, sino por el fruto: donde hay un avivamiento verdadero crecen la santidad, el amor, la unidad y la misión, y se ve el fruto del Espíritu.",
          },
          {
            consigna: "En una iglesia que dice vivir un avivamiento, ¿esto muestra su fruto o no sirve para medirlo? Lleva cada frase a su grupo.",
            grupos: ["Muestra su fruto", "No sirve para medirlo"],
            frases: [
              { texto: "Dos familias peleadas se reconcilian y viven en paz", grupo: 0 },
              { texto: "Los hermanos dejan el pecado y buscan la santidad", grupo: 0 },
              { texto: "Varios jóvenes salen a anunciar a Cristo", grupo: 0 },
              { texto: "Sus videos tienen miles de vistas en las redes", grupo: 1 },
              { texto: "El sonido de las reuniones se oye a tres cuadras", grupo: 1 },
              { texto: "Todos salen muy emocionados de cada culto", grupo: 1 },
            ],
            apoyo: "Donde hay un avivamiento verdadero crecen la santidad, el amor, la unidad y la misión",
            ref: "Gálatas 5:22-23",
            explica: "Donde hay un avivamiento verdadero crecen la santidad, el amor, la unidad y la misión. Un avivamiento verdadero no se mide por el ruido, las emociones o la fama, sino por el fruto.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "No todo lo que se llama avivamiento lo es",
            ref: "Mateo 7:16-20",
            titulo: "Las reuniones de las que todos hablan",
            relato: [
              "Eres líder de intercesión. En una ciudad cercana empezaron unas reuniones que muchos llaman avivamiento, y sus videos circulan por todas las redes.",
              "Varios hermanos de tu grupo quieren ir y te piden tu opinión. Uno dice que debe ser de Dios porque es muy famoso; otro dice que todo lo nuevo es peligroso.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué prueba empiezas a evaluar esas reuniones?",
                opciones: [
                  { texto: "Con la que dio Jesús: por sus frutos los conoceréis.", bien: true, explica: "No todo lo que se llama avivamiento lo es. Jesús dio la prueba: «Por sus frutos los conoceréis»." },
                  { texto: "Con el número de vistas que tienen sus videos en las redes.", explica: "Un avivamiento verdadero no se mide por el ruido, las emociones o la fama, sino por el fruto." },
                  { texto: "Con cuánto ruido y cuánta emoción hay en cada reunión.", explica: "Un avivamiento verdadero no se mide por el ruido ni por las emociones, sino por el fruto." },
                ],
                apoyo: "Jesús dio la prueba: «Por sus frutos los conoceréis»",
                explica: "No todo lo que se llama avivamiento lo es: la prueba que dio Jesús es el fruto.",
              },
              {
                tipo: "situacion",
                pregunta: "Un hermano te pregunta qué fruto buscar. ¿Qué le dices?",
                opciones: [
                  { texto: "Que crezcan la santidad, el amor, la unidad y la misión.", bien: true, explica: "Donde hay un avivamiento verdadero crecen la santidad, el amor, la unidad y la misión, y se ve el fruto del Espíritu." },
                  { texto: "Que haya muchas personas famosas que vayan a las reuniones.", explica: "Un avivamiento verdadero no se mide por la fama, sino por el fruto." },
                  { texto: "Que las reuniones duren muchas horas y terminen muy tarde.", explica: "La prueba de un avivamiento verdadero es su fruto: santidad, amor, unidad y misión." },
                ],
                apoyo: "Donde hay un avivamiento verdadero crecen la santidad, el amor, la unidad y la misión",
                explica: "El fruto del Espíritu es claro: «amor, gozo, paz, paciencia, benignidad, bondad, fe, mansedumbre, templanza».",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué les dices a los dos hermanos que opinan tan distinto?",
                opciones: [
                  { texto: "Que no apaguemos lo que Dios hace, pero que lo examinemos todo.", bien: true, explica: "La iglesia evita dos extremos: apagar lo que Dios hace, o aceptarlo todo sin examinarlo. «No apaguéis al Espíritu», y «Examinadlo todo; retened lo bueno»." },
                  { texto: "Que lo acepten todo sin examinar, porque si es famoso, tiene que ser de Dios.", explica: "Aceptarlo todo sin examinarlo es uno de los dos extremos que la iglesia evita." },
                  { texto: "Que lo rechacen todo sin examinar, porque todo lo nuevo es peligroso.", explica: "Apagar lo que Dios hace es el otro extremo: «No apaguéis al Espíritu»." },
                ],
                apoyo: "La iglesia evita dos extremos: apagar lo que Dios hace, o aceptarlo todo sin examinarlo",
                explica: "Pablo dice: «No apaguéis al Espíritu», y también: «Examinadlo todo; retened lo bueno». Y pide orden: «hágase todo decentemente y con orden».",
              },
              {
                tipo: "explica",
                apoyo: "Examinarlo todo por la Escritura y por el fruto",
                clave: {
                  id: "pr-intercesion-5-6-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué le responderás al grupo sobre esas reuniones de las que todos hablan?",
                  ideas: [
                    { id: "fruto", peso: 50, texto: "Que se conocen por sus frutos: santidad, amor, unidad y misión, no por el ruido, las emociones o la fama.", formas: ["fruto*", "santid*", "unidad", "por sus frutos"] },
                    { id: "examinar", peso: 50, texto: "Que no apaguemos lo que Dios hace ni lo aceptemos todo: examinarlo todo por la Escritura y retener lo bueno.", formas: ["examin*", "retene*", "reteng*", "lo bueno", "escritura", "la biblia", "la palabra", "no apag*", "ni apag*", "sin apagar"] },
                  ],
                  modelo: "Les diré que no apaguemos lo que Dios hace, pero que tampoco lo aceptemos todo: hay que examinarlo todo por la Escritura y retener lo bueno. Y que se conoce por sus frutos: santidad, amor, unidad y misión, no por la fama.",
                },
              },
            ],
          },
          {
            apoyo: "Un avivamiento verdadero no se mide por el ruido, las emociones o la fama, sino por el fruto",
            ref: "Gálatas 5:22-23",
            titulo: "Un año después",
            relato: [
              "Hace un año, después de meses de oración unida, tu iglesia empezó a vivir algo nuevo: reuniones llenas, cantos hasta tarde y muchos visitantes.",
              "El pastor te pide que, como líder de intercesión, lo ayudes a ver con los hermanos si de verdad fue un avivamiento.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué miras primero para saberlo?",
                opciones: [
                  { texto: "El fruto que quedó en la vida de los hermanos y de la iglesia.", bien: true, explica: "Jesús dio la prueba: «Por sus frutos los conoceréis». Un avivamiento verdadero se mide por el fruto." },
                  { texto: "Qué tan fuerte sonaban los cantos y hasta qué hora duraban las reuniones.", explica: "Un avivamiento verdadero no se mide por el ruido, sino por el fruto." },
                  { texto: "Lo famosa que se hizo la iglesia en toda la ciudad y en las redes.", explica: "Un avivamiento verdadero no se mide por la fama, sino por el fruto." },
                ],
                apoyo: "Jesús dio la prueba: «Por sus frutos los conoceréis»",
                explica: "No todo lo que se llama avivamiento lo es: Jesús dio la prueba, «Por sus frutos los conoceréis».",
              },
              {
                tipo: "situacion",
                pregunta: "Una hermana cuenta que su esposo, que era muy violento, ahora es paciente y manso. ¿Qué te muestra eso?",
                opciones: [
                  { texto: "El fruto del Espíritu: paciencia, mansedumbre, templanza.", bien: true, explica: "El fruto del Espíritu es claro: «amor, gozo, paz, paciencia, benignidad, bondad, fe, mansedumbre, templanza»." },
                  { texto: "Nada importante: lo que cuenta es lo que se sintió en las reuniones.", explica: "Un avivamiento verdadero no se mide por las emociones, sino por el fruto." },
                  { texto: "Solo un cambio de carácter, que no tiene que ver con un avivamiento.", explica: "Donde hay un avivamiento verdadero crecen la santidad y el amor: es el fruto del Espíritu." },
                ],
                apoyo: "Y el fruto del Espíritu es claro",
                explica: "Donde hay un avivamiento verdadero crecen la santidad, el amor, la unidad y la misión, y se ve el fruto del Espíritu.",
              },
              {
                tipo: "situacion",
                pregunta: "Un líder propone apagar las luces, subir la música y repetir los coros hasta que la gente sienta algo, para que vuelva lo de antes. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que no fabriquemos emociones ni busquemos espectáculo: oremos y examinemos.", bien: true, explica: "Para orar hoy por avivamiento: no fabricar emociones ni buscar espectáculo, y examinarlo todo por la Escritura y por el fruto." },
                  { texto: "Que es buena idea: si la gente vuelve a sentir algo, el avivamiento ya volvió.", explica: "Un avivamiento verdadero no se mide por las emociones: no se fabrican emociones ni se busca espectáculo." },
                  { texto: "Que lo hagan, pero solo en las reuniones de jóvenes, que necesitan más emoción.", explica: "No fabricar emociones ni buscar espectáculo vale para toda la iglesia." },
                ],
                apoyo: "No fabricar emociones ni buscar espectáculo",
                explica: "Para orar hoy por avivamiento: no fabricar emociones ni buscar espectáculo, y examinarlo todo por la Escritura y por el fruto.",
              },
              {
                tipo: "explica",
                apoyo: "Un avivamiento verdadero se reconoce por sus frutos: amor, santidad, unidad y misión",
                clave: {
                  id: "pr-intercesion-5-6-a5-2",
                  tipo: "corta",
                  pregunta: "¿Cómo le dirás al pastor que evalúen lo que vivió la iglesia este año?",
                  ideas: [
                    { id: "fruto", peso: 50, texto: "Por sus frutos: si crecieron el amor, la santidad, la unidad y la misión.", formas: ["fruto*", "santid*", "unidad", "por sus frutos"] },
                    { id: "medida", peso: 50, negativa: true, texto: "No por el ruido, las emociones o la fama.", formas: ["no por (el|la|las|los) (ruido|emociones|fama|redes|gente)", "ni (el|la|las|los) (ruido|emociones|fama)", "ni por (el|la|las|los) (ruido|emociones|fama)", "no se mide por", "sin (ruido|fama|emociones)", "no (importa|cuenta) (el|la|las) (ruido|fama|emociones)"] },
                  ],
                  modelo: "Le diré que lo evaluemos por sus frutos: si crecieron el amor, la santidad, la unidad y la misión. No por el ruido, las emociones o la fama, porque un avivamiento verdadero no se mide así.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo se ora hoy por avivamiento, según la lección.",
            texto: "Orar por avivamiento hoy es [[anhelar]] la presencia de Dios, empezar por la propia humillación y [[confesión]], orar con otros con constancia y pedir [[valor]] para anunciar a Cristo.",
            distractores: ["evitar", "fama", "permiso"],
            errores: {
              evitar: "Orar por avivamiento es anhelar la presencia de Dios más que cualquier otra cosa.",
              fama: "Se empieza por la propia humillación y confesión.",
              permiso: "Como la iglesia de Hechos 4, se pide valor para anunciar a Cristo.",
            },
            apoyo: "Orar por avivamiento hoy es anhelar la presencia de Dios, empezar por la propia humillación y confesión, orar con otros con constancia y pedir valor para anunciar a Cristo",
            ref: "Isaías 64:1; Hechos 4:29-31",
            explica: "Orar por avivamiento hoy es anhelar la presencia de Dios, empezar por la propia humillación y confesión, orar con otros con constancia y pedir valor para anunciar a Cristo.",
          },
          {
            consigna: "Completa qué más incluye una vida de oración por avivamiento.",
            texto: "Una vida de oración por avivamiento ora por la [[ciudad]] y por las [[naciones]], y lo examina todo por la [[Escritura]] y por el fruto.",
            distractores: ["comodidad", "riquezas", "emoción"],
            errores: {
              comodidad: "Se ora por la ciudad y por las naciones.",
              riquezas: "Se ora por la ciudad y por las naciones.",
              "emoción": "Se examina todo por la Escritura y por el fruto, sin fabricar emociones.",
            },
            apoyo: "Orar por la ciudad y por las naciones",
            explica: "Para orar hoy por avivamiento, se ora por la ciudad y por las naciones, no se fabrican emociones ni se busca espectáculo, y se examina todo por la Escritura y por el fruto.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El avivamiento que pedimos para la iglesia empieza en nuestro propio corazón",
            ref: "Hechos 4:29-31",
            clave: {
              id: "pr-intercesion-5-6-a7-1",
              tipo: "corta",
              pregunta: "Planea tu vida de oración por avivamiento: ¿qué harás tú solo y qué harás con tu iglesia?",
              ideas: [
                { id: "personal", peso: 35, texto: "Empezar por uno mismo: humillarse, confesar y buscar el rostro de Dios.", formas: ["humill*", "confes*", "rostro", "por mi mismo", "mi propio corazon", "mi corazon", "empezar por mi"] },
                { id: "otros", peso: 35, texto: "Orar con otros, con constancia, como los moravos y la calle Fulton.", formas: ["con otros", "con (mi|la) (iglesia|grupo|celula)", "con los hermanos", "juntos", "constan*", "cada semana", "cadena", "reunion de oracion", "turno*"] },
                { id: "pedir", peso: 30, texto: "Pedir valor para anunciar a Cristo y orar por la ciudad y por las naciones.", formas: ["valor", "denuedo", "valentia", "anunciar a cristo", "la ciudad", "mi ciudad", "naciones"] },
              ],
              modelo: "Yo voy a empezar por mí mismo: cada mañana me humillaré, confesaré mi pecado y buscaré el rostro de Dios. Con mi iglesia oraré cada semana en la reunión de oración, pidiendo valor para anunciar a Cristo y orando por la ciudad y las naciones.",
            },
          },
          {
            apoyo: "Orar por avivamiento hoy es anhelar la presencia de Dios, empezar por la propia humillación y confesión, orar con otros con constancia y pedir valor para anunciar a Cristo",
            ref: "Hechos 4:29-31",
            clave: {
              id: "pr-intercesion-5-6-a7-2",
              tipo: "corta",
              pregunta: "Tu pastor te pide un plan para que la iglesia ore por avivamiento este año. ¿Qué le propones?",
              ideas: [
                { id: "humildad", peso: 35, texto: "Que cada uno empiece por su propio corazón: humillarse, confesar y buscar el rostro de Dios.", formas: ["humill*", "confes*", "rostro", "propio corazon", "su corazon"] },
                { id: "constancia", peso: 35, texto: "Orar juntos, con constancia, como los moravos y la calle Fulton.", formas: ["juntos", "con otros", "constan*", "cada semana", "cadena", "turno*", "reunion* de oracion", "moravos", "fulton"] },
                { id: "valor", peso: 30, texto: "Pedir valor para anunciar a Cristo, orar por la ciudad y las naciones, sin fabricar emociones.", formas: ["valor", "denuedo", "valentia", "anunciar a cristo", "la ciudad", "naciones", "sin fabricar", "no fabric*", "espectaculo"] },
              ],
              modelo: "Le propongo que cada uno empiece por su propio corazón, humillándose y confesando su pecado. Que oremos juntos cada semana, con constancia, como los moravos, pidiendo valor para anunciar a Cristo y orando por la ciudad y las naciones.",
            },
          },
        ],
      },
    ],
  },
};
