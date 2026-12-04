/**
 * Las prácticas de la materia `biblicos-avanzados-1` (especialidad «Estudios bíblicos avanzados»: Romanos, su teología y
 * su historia). Hechas solo con lo que dice cada lección (server/academia/contenido/biblicos-avanzados-1.ts), con la guía
 * de docs/academia-practicas.md.
 *
 * Materia de estudio bíblico y doctrina: cada afirmación sigue la lección con sus mismas palabras, y lo que la lección
 * atribuye a alguien (la lectura de la Reforma, la nueva perspectiva de Sanders, Dunn y Wright, la respuesta de muchos
 * evangélicos, los que leen Romanos 7 de una manera o de otra, Calvino) se pregunta con esa misma atribución, sin pedir
 * al alumno que escoja una postura. La lección 5 deja para la declaración de fe la postura del ministerio sobre la
 * elección y la perseverancia: ninguna actividad pregunta por esa postura ni por las lecturas de la elección en
 * Romanos 9. De Romanos 9 a 11 solo se pregunta lo que la lección afirma sin reservas: las lecturas de todo Israel con su
 * misma atribución, que el endurecimiento es en parte y por un tiempo, y en lo que todos coinciden. Febe aparece como la
 * hermana de Cencrea que probablemente llevó la carta; no se pregunta por su cargo. Las situaciones son de quien enseña
 * la Biblia en un grupo o una clase. No se repiten las actividades de «Epístolas y Apocalipsis» (Nivel 4) ni de
 * «Exégesis bíblica» (Nivel 5), que también tratan Romanos.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_BIBLICOS_AVANZADOS_1: PracticasMateria = {
  materia: "biblicos-avanzados-1",
  mision: {
    titulo: "Una carta que sigue viva",
    intro:
      "Tu pastor te pidió que prepares un estudio de Romanos para los maestros y los líderes de grupo de la iglesia. Te van a preguntar por qué y para quiénes se escribió la carta, qué es la justicia de Dios, qué significan las palabras de la salvación, cómo cambió la vida de Agustín, de Lutero y de Wesley, cómo presentar sus grandes debates sin dividir a nadie y cómo vivirla hoy en una iglesia de muchas culturas. Repasa las seis lecciones para tener cada respuesta lista.",
    cierre:
      "Ya puedes enseñar Romanos como lo que es: una carta a hermanos reales, judíos y gentiles, que anuncia la justicia que Dios regala por la fe. Sabes explicar sus palabras de la salvación, contar con datos ciertos cómo cambió vidas, presentar sus debates con respeto y llevar su doctrina a una vida de adoración, en la que nos recibimos unos a otros como Cristo nos recibió.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La ocasión de la carta
    "biblicos-avanzados-1-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Quién estaba con Pablo y escribió a mano la carta a los Romanos?", reverso: "Tercio.", apoyo: "Quién: Pablo, con Tercio, que la escribió a mano (Romanos 1:1; 16:22)" },
              { frente: "¿En casa de quién estaba Pablo cuando escribió la carta?", reverso: "En la de Gayo, que lo hospedaba en Corinto.", apoyo: "Desde dónde: casi seguro desde Corinto, donde lo hospedaba Gayo (Romanos 16:23; 1 Corintios 1:14)" },
              { frente: "¿Qué margen de años dan los estudiosos para la carta?", reverso: "Entre el 55 y el 58: hacia el año 57.", apoyo: "Cuándo: hacia el año 57 (los estudiosos dan entre el 55 y el 58)" },
              { frente: "¿Fundó Pablo la iglesia de Roma?", reverso: "No; quizá empezó con los romanos que estaban en Jerusalén el día de Pentecostés.", apoyo: "que Pablo no había fundado; quizá empezó con los romanos que estaban en Jerusalén el día de Pentecostés (Hechos 2:10)" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿En qué momento de sus viajes escribió Pablo la carta?", reverso: "Al final de su tercer viaje, antes de llevar la ofrenda a Jerusalén.", apoyo: "al final de su tercer viaje y antes de llevar la ofrenda a Jerusalén (Romanos 15:25-26; Hechos 20:2-3)" },
              { frente: "¿Cómo saluda Pablo a los creyentes de Roma, aunque no conocía a la mayoría?", reverso: "Como amados de Dios, llamados a ser santos.", apoyo: "No conocía en persona a la mayoría, pero los saluda como amados de Dios" },
              { frente: "Según muchos estudiosos, ¿quién llevó la carta a Roma?", reverso: "Febe, la hermana de la iglesia en Cencrea, el puerto de Corinto.", apoyo: "Muchos estudiosos piensan que ella llevó la carta a Roma" },
              { frente: "¿Cómo conviene decir las fechas de la vida de Pablo?", reverso: "Como aproximadas: los estudiosos dan un margen de uno o dos años.", apoyo: "Las fechas de la vida de Pablo son aproximadas: los estudiosos dan un margen de uno o dos años" },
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
            consigna: "¿Qué dato de la carta da cada pista? Une cada pista con su dato.",
            pares: [
              ["Pablo, con Tercio, que la escribió a mano", "Quién la escribió"],
              ["Casi seguro Corinto, donde lo hospedaba Gayo", "Desde dónde la escribió"],
              ["Hacia el año 57, al final del tercer viaje", "Cuándo la escribió"],
              ["Judíos y gentiles de la capital del imperio", "A quiénes la escribió"],
            ],
            apoyo: "Pablo escribió Romanos casi seguro desde Corinto, al final de su tercer viaje, a una iglesia de judíos y gentiles que no había fundado (Romanos 1:7)",
            ref: "Romanos 1:7",
            explica: "Quién: Pablo, con Tercio, que la escribió a mano. Desde dónde: casi seguro desde Corinto, donde lo hospedaba Gayo. Cuándo: hacia el año 57, al final de su tercer viaje. A quiénes: una iglesia de judíos y gentiles en la capital del imperio.",
          },
          {
            consigna: "Une cada persona con lo que dice de ella la lección.",
            pares: [
              ["Pablo", "Escribió a una iglesia que no había fundado"],
              ["Tercio", "Escribió la carta a mano"],
              ["Gayo", "Hospedaba a Pablo en Corinto"],
              ["Febe", "Muchos piensan que llevó la carta a Roma"],
            ],
            apoyo: "Desde dónde: casi seguro desde Corinto, donde lo hospedaba Gayo (Romanos 16:23; 1 Corintios 1:14)",
            ref: "Romanos 16:1-2",
            explica: "Pablo escribió a una iglesia que no había fundado; Tercio escribió la carta a mano; Gayo lo hospedaba en Corinto; y muchos estudiosos piensan que Febe, de la iglesia en Cencrea, llevó la carta a Roma.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la iglesia de Roma: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La iglesia de Roma tenía creyentes judíos y gentiles.", verdad: true, explica: "Era una iglesia de judíos y gentiles en la capital del imperio, y la carta los llama a todos a la misma fe.", apoyo: "Era una iglesia de judíos y gentiles que había pasado tiempos difíciles" },
              { texto: "Pablo fundó la iglesia de Roma, y por eso conocía a todos sus miembros.", verdad: false, explica: "Pablo no había fundado esa iglesia, y no conocía en persona a la mayoría.", apoyo: "una iglesia de judíos y gentiles en la capital del imperio, que Pablo no había fundado" },
              { texto: "Según Suetonio, el emperador Claudio expulsó de Roma a los judíos.", verdad: true, explica: "El historiador romano Suetonio lo cuenta: fue por unos alborotos en torno a un tal Cresto, y la fecha más citada es el año 49.", apoyo: "el historiador romano Suetonio cuenta que el emperador Claudio expulsó de Roma a los judíos" },
            ],
          },
          {
            consigna: "Sobre la expulsión de los judíos de Roma: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Aquila y Priscila salieron de Roma con la expulsión, y después volvieron.", verdad: true, explica: "Estaban entre los que salieron (Hechos 18:2), y cuando Pablo escribe ya han vuelto a Roma (Romanos 16:3).", apoyo: "Entre los que salieron estaban Aquila y Priscila (Hechos 18:2), que cuando Pablo escribe ya han vuelto a Roma (Romanos 16:3)", ref: "Hechos 18:2" },
              { texto: "La fecha más citada para la expulsión de los judíos es el año 57.", verdad: false, explica: "La fecha más citada es el año 49; hacia el año 57 es cuando Pablo escribe la carta.", apoyo: "la fecha más citada es el año 49" },
              { texto: "Claudio expulsó de Roma a los creyentes gentiles, y solo quedaron los judíos.", verdad: false, explica: "Suetonio cuenta que Claudio expulsó de Roma a los judíos; entre los que salieron estaban Aquila y Priscila.", apoyo: "Suetonio cuenta que el emperador Claudio expulsó de Roma a los judíos por unos alborotos en torno a un tal Cresto" },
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
            consigna: "¿Es uno de los propósitos de la carta o no lo es? Lleva cada frase a su grupo.",
            grupos: ["Es un propósito de la carta", "No es un propósito de la carta"],
            frases: [
              { texto: "Preparar su visita y pedir apoyo para llevar el evangelio a España", grupo: 0 },
              { texto: "Presentar con orden el evangelio que predicaba", grupo: 0 },
              { texto: "Unir a judíos y gentiles en una misma fe y una misma alabanza", grupo: 0 },
              { texto: "Pedir oración por la ofrenda para los pobres de Jerusalén", grupo: 0 },
              { texto: "Corregir a una iglesia que Pablo mismo había fundado", grupo: 1, explica: "Pablo no había fundado la iglesia de Roma." },
              { texto: "Escribir un tratado para cualquiera, sin nombres ni problemas", grupo: 1, explica: "Romanos se escribió a una iglesia concreta, con nombres y problemas." },
              { texto: "Pedir a los judíos que dejaran fuera a los gentiles", grupo: 1, explica: "La carta quiere unir a judíos y gentiles en una misma fe." },
            ],
            apoyo: "Presentar con orden el evangelio que predicaba (Romanos 1:15-17)",
            ref: "Romanos 15:24",
            explica: "Pablo escribió para preparar su visita y pedir apoyo para llevar el evangelio a España, presentar con orden el evangelio, unir a judíos y gentiles y pedir oración por la ofrenda para Jerusalén. No había fundado esa iglesia, y Romanos no es un tratado para cualquiera.",
          },
          {
            consigna: "¿Qué propósito de la carta muestra cada frase? Lleva cada frase a su grupo.",
            grupos: ["Preparar el viaje a España", "Unir a judíos y gentiles", "Pedir oración por la ofrenda"],
            frases: [
              { texto: "«cuando vaya a España, iré a vosotros»", grupo: 0 },
              { texto: "Pedir apoyo para llevar el evangelio hasta España", grupo: 0 },
              { texto: "Visitar a los creyentes de Roma camino a España", grupo: 0 },
              { texto: "Que todos tengan una misma fe y una misma alabanza", grupo: 1 },
              { texto: "Que judíos y gentiles se reciban unos a otros en Cristo", grupo: 1 },
              { texto: "Llamar a todos los creyentes de Roma a la misma fe", grupo: 1 },
              { texto: "Que oren por lo que Pablo lleva a los pobres de Jerusalén", grupo: 2 },
              { texto: "Que acompañen en oración el viaje de la ofrenda", grupo: 2 },
            ],
            apoyo: "Unir a los creyentes judíos y gentiles en una misma fe y una misma alabanza (Romanos 15:7-9)",
            ref: "Romanos 15:7-9",
            explica: "Pablo quería visitarlos camino a España y pedir su apoyo; unir a judíos y gentiles en una misma fe y una misma alabanza; y pedir oración por la ofrenda que llevaba a los pobres de Jerusalén.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Pablo no conocía en persona a la mayoría de los creyentes de Roma. ¿Qué dos cosas dice de ellos en su saludo? Toca las palabras que lo dicen.",
            texto: "a todos los que estáis en Roma, [[amados de Dios]], [[llamados a ser santos]]",
            apoyo: "No conocía en persona a la mayoría, pero los saluda como amados de Dios",
            ref: "Romanos 1:7",
            explica: "Pablo escribe «a todos los que estáis en Roma, amados de Dios, llamados a ser santos»: no conocía en persona a la mayoría, pero los saluda como amados de Dios.",
          },
          {
            consigna: "Muchos estudiosos piensan que Febe llevó la carta a Roma. ¿De qué iglesia era? Toca la palabra que lo dice.",
            texto: "Os recomiendo además nuestra hermana Febe, la cual es diaconisa de la iglesia en [[Cencrea]]",
            apoyo: "Muchos estudiosos piensan que ella llevó la carta a Roma",
            ref: "Romanos 16:1",
            explica: "Febe era de la iglesia en Cencrea, el puerto de Corinto, la ciudad desde donde Pablo escribió casi seguro. Muchos estudiosos piensan que ella llevó la carta a Roma.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 5, decir el propósito en una frase: el evangelio une a judíos y gentiles en Cristo y debe llegar hasta España",
            ref: "Romanos 15:23-24",
            situacion: "Eres maestro de la clase de adultos y hoy empiezas un estudio de Romanos. Tienes cinco minutos para presentar la ocasión de la carta.",
            escenas: [
              {
                id: "e1",
                narra: "Los alumnos ya abrieron su Biblia en el capítulo 1.",
                pregunta: "¿Cómo empiezas tu presentación?",
                opciones: [
                  { texto: "Ubicas a Pablo al final de su tercer viaje, en Corinto, antes de ir a Jerusalén.", valor: 2, explica: "Es el primer paso para presentar la ocasión: ubicar a Pablo al final de su tercer viaje, en Corinto, antes de ir a Jerusalén.", siguiente: "e2" },
                  { texto: "Muestras en un mapa Corinto, Roma, Jerusalén y España, sin decir todavía quién escribe.", valor: 1, explica: "El mapa ayuda, pero antes conviene ubicar a Pablo: al final de su tercer viaje, en Corinto.", siguiente: "e2" },
                  { texto: "Empiezas por la doctrina del capítulo 1 y dejas la ocasión de la carta para otro día.", valor: 0, explica: "Antes de estudiar lo que dice Romanos conviene saber por qué se escribió.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Un alumno levanta la mano: ¿Y por qué Pablo les escribió a los de Roma, si no los conocía?",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Te detienes a contar la ocasión: quería visitarlos camino a España.", valor: 2, explica: "Pablo no conocía en persona a la iglesia de Roma, pero quería visitarla camino a España.", siguiente: "e2" },
                  { texto: "Le dices que eso no importa, porque la doctrina vale igual en todas partes.", valor: 0, explica: "Romanos se entiende mejor cuando se conoce su situación: judíos y gentiles que debían recibirse unos a otros en Cristo.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una alumna pregunta: ¿En qué año exacto se escribió la carta?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Hacia el año 57; los estudiosos dan un margen entre el 55 y el 58.", valor: 2, explica: "Las fechas de la vida de Pablo son aproximadas: se dicen así, sin inventar una precisión que nadie tiene." },
                  { texto: "En marzo del año 57, porque esa fecha la conocen todos los estudiosos.", valor: 0, explica: "Las fechas de Pablo son aproximadas: los estudiosos dan un margen de uno o dos años." },
                  { texto: "Que fue al final del tercer viaje de Pablo, pero sin darle ningún año.", valor: 1, explica: "Es cierto, y además se puede dar el año aproximado: hacia el 57, entre el 55 y el 58." },
                ],
              },
              {
                id: "e3",
                narra: "Ya contaste cómo los judíos salieron de Roma con Claudio y después volvieron.",
                pregunta: "¿Cómo dices en una frase el propósito de la carta?",
                opciones: [
                  { texto: "El evangelio une a judíos y gentiles en Cristo y debe llegar hasta España.", valor: 2, explica: "Así lo dice la lección en una frase: el evangelio une a judíos y gentiles en Cristo y debe llegar hasta España." },
                  { texto: "Pablo quería corregir a una iglesia que él mismo había fundado años antes.", valor: 0, explica: "Pablo no había fundado la iglesia de Roma: le escribe a una iglesia que no conocía en persona." },
                  { texto: "Pablo quería visitarlos y pedirles apoyo para seguir su viaje hasta España.", valor: 1, explica: "Es uno de los propósitos, pero falta lo central: el evangelio une a judíos y gentiles en Cristo." },
                ],
              },
            ],
          },
          {
            apoyo: "Pedir oración por la ofrenda que llevaba a los pobres de Jerusalén (Romanos 15:25-31)",
            ref: "Romanos 15:25-31",
            situacion: "Diriges un grupo de estudio bíblico en una casa. Esta semana leen juntos Romanos 15, y quieres que el grupo descubra para qué se escribió la carta.",
            escenas: [
              {
                id: "e1",
                narra: "Un hermano dice: El capítulo 15 es pura despedida; mejor pasemos al 16.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que en el capítulo 15 Pablo cuenta varios propósitos de su carta.", valor: 2, explica: "En Romanos 15 están la visita camino a España, la unidad de judíos y gentiles y la ofrenda para Jerusalén.", siguiente: "e2" },
                  { texto: "Que tiene razón: lo que importa de Romanos está en los capítulos 1 al 11.", valor: 0, explica: "Romanos 15 muestra los propósitos de la carta; sin ellos su mensaje se entiende peor.", siguiente: "e1b" },
                  { texto: "Que lean solo el versículo de España y que después pasen al capítulo 16.", valor: 1, explica: "El viaje a España es un propósito, pero el capítulo trae otros: la unidad y la ofrenda.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al saltar el capítulo, una hermana pregunta por qué Pablo habla tanto de judíos y de gentiles.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vuelves a Romanos 15:7-9: Pablo quería unirlos en una misma fe.", valor: 2, explica: "Unir a los creyentes judíos y gentiles en una misma fe y una misma alabanza es uno de los propósitos de la carta.", siguiente: "e2" },
                  { texto: "Le dices que es un detalle de la época, que hoy no nos enseña nada.", valor: 0, explica: "La carta los llama a todos a la misma fe y a recibirse unos a otros, y eso también nos habla hoy.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Leen Romanos 15:25-31. Alguien pregunta qué les pedía Pablo a los romanos ahí.",
                pregunta: "¿A qué respuesta llevas al grupo?",
                opciones: [
                  { texto: "Que oraran por la ofrenda que llevaba a los pobres de Jerusalén.", valor: 2, explica: "Pablo pedía oración por la ofrenda que llevaba a los pobres de Jerusalén." },
                  { texto: "Que enviaran ellos una ofrenda para construir un gran templo en Roma.", valor: 0, explica: "La ofrenda era para los pobres de Jerusalén, y Pablo pedía oración por ella." },
                  { texto: "Que oraran por su viaje, aunque la lectura no dice para qué iba allá.", valor: 1, explica: "Pedía oración, sí, y el pasaje dice para qué: la ofrenda que llevaba a los pobres de Jerusalén." },
                ],
              },
              {
                id: "e3",
                narra: "Para terminar, un joven pide un resumen: ¿Para qué escribió Pablo esta carta?",
                pregunta: "¿Qué resumen das?",
                opciones: [
                  { texto: "Para preparar su visita, presentar el evangelio, unirlos y pedir oración.", valor: 2, explica: "Esos son los propósitos: preparar su visita, presentar con orden el evangelio, unir a judíos y gentiles y pedir oración por la ofrenda." },
                  { texto: "Para dejar un tratado de doctrina que le sirva a cualquier lector del mundo.", valor: 0, explica: "Un tratado se escribe para cualquiera; Romanos se escribió a una iglesia concreta, con nombres y problemas." },
                  { texto: "Solo para avisarles que pronto iría a verlos camino a España, y nada más.", valor: 1, explica: "Es un propósito, pero no el único: también quería presentar el evangelio, unirlos y pedir oración por la ofrenda." },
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
            apoyo: "Era una iglesia de judíos y gentiles que había pasado tiempos difíciles",
            ref: "Hechos 18:2",
            clave: {
              id: "pr-biblicos-avanzados-1-1-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo era la iglesia de Roma y qué vivió con la expulsión de los judíos bajo Claudio?",
              ideas: [
                { id: "mezcla", peso: 40, texto: "Era una iglesia de judíos y gentiles, en la capital del imperio, que Pablo no había fundado.", formas: ["judios y gentil*", "gentil* y judios", "judios y no judios", "judios y paganos", "de judios y de gentil*", "judios como gentil*"] },
                { id: "claudio", peso: 30, texto: "El emperador Claudio expulsó de Roma a los judíos; la fecha más citada es el año 49.", formas: ["claudio", "expuls*", "ech* a los judios", "sac* a los judios", "salieron de roma", "ano 49", "suetonio"] },
                { id: "volvieron", peso: 30, texto: "Entre los que salieron estaban Aquila y Priscila, que ya habían vuelto cuando Pablo escribió.", formas: ["aquila", "priscila", "volvieron", "regres*", "habian vuelto", "su regreso"] },
              ],
              errores: [
                { id: "gentiles", texto: "Claudio expulsó de Roma a los judíos, no a los gentiles.", formas: ["expuls* a los gentil*", "ech* a los gentil*", "sac* a los gentil*"], anula: "claudio" },
                { id: "neron", texto: "Según la lección, fue el emperador Claudio quien expulsó de Roma a los judíos.", formas: ["neron"], anula: "claudio" },
              ],
              modelo: "Era una iglesia de judíos y gentiles en la capital del imperio, que Pablo no había fundado. El emperador Claudio expulsó de Roma a los judíos (la fecha más citada es el año 49), y entre ellos salieron Aquila y Priscila, que después volvieron.",
            },
          },
          {
            apoyo: "Por eso Romanos se entiende mejor cuando se conoce su situación: judíos y gentiles que debían recibirse unos a otros en Cristo",
            ref: "Romanos 16:3",
            clave: {
              id: "pr-biblicos-avanzados-1-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que Romanos es un tratado de doctrina escrito para cualquiera. ¿Qué le explicas sobre la iglesia a la que se escribió?",
              ideas: [
                { id: "concreta", peso: 30, texto: "Se escribió a una iglesia concreta, con nombres y problemas.", formas: ["iglesia concreta", "concret*", "nombres y problemas", "con nombres", "hermanos reales", "personas reales", "iglesia real"] },
                { id: "mezcla", peso: 40, texto: "Era una iglesia de judíos y gentiles que debían recibirse unos a otros en Cristo.", formas: ["judios y gentil*", "gentil* y judios", "recib* unos a otros", "recibirse", "aceptarse unos a otros"] },
                { id: "claudio", peso: 30, texto: "Había pasado tiempos difíciles: Claudio expulsó de Roma a los judíos, y después volvieron.", formas: ["claudio", "expuls*", "tiempos dificiles", "volvieron", "regres*", "aquila", "priscila"] },
              ],
              errores: [
                { id: "tratado", texto: "Un tratado se escribe para cualquiera; Romanos se escribió a una iglesia concreta.", formas: ["romanos es un tratado", "si es un tratado"], anula: "concreta" },
              ],
              modelo: "Le explico que Romanos se escribió a una iglesia concreta, con nombres y problemas. Era una iglesia de judíos y gentiles que había pasado tiempos difíciles, porque Claudio expulsó de Roma a los judíos, y debían recibirse unos a otros en Cristo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La justicia de Dios, el tema de la carta
    "biblicos-avanzados-1-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué tema atraviesa toda la carta a los Romanos?", reverso: "Que en el evangelio se revela la justicia de Dios.", apoyo: "Romanos tiene un tema que atraviesa toda la carta: en el evangelio se revela la justicia de Dios" },
              { frente: "¿En qué profeta apoya Pablo el tema de la carta?", reverso: "En Habacuc.", apoyo: "el justo por la fe vivirá es una palabra del profeta Habacuc (Habacuc 2:4)" },
              { frente: "¿Qué fue primero para Martín Lutero oír de la justicia de Dios?", reverso: "Motivo de temor.", apoyo: "para Martín Lutero fue primero motivo de temor" },
              { frente: "¿Cómo presenta Pablo la justicia de Dios?", reverso: "Como la mejor noticia: el Dios justo actúa para salvar.", apoyo: "Pero Pablo la presenta como la mejor noticia: el Dios justo actúa para salvar y declara justo al que cree" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuándo vivió el profeta Habacuc?", reverso: "Cuando Babilonia amenazaba a Judá.", apoyo: "Habacuc vivió cuando Babilonia amenazaba a Judá" },
              { frente: "Según la palabra de Habacuc, ¿quién tiene vida aunque todo tiemble?", reverso: "El que confía en Dios.", apoyo: "el que confía en Dios tiene vida aunque todo tiemble" },
              { frente: "¿Para qué usa Pablo la palabra de Habacuc?", reverso: "Para mostrar que la vida viene por la fe, no por las obras.", apoyo: "Pablo usa esa palabra para mostrar que la vida viene por la fe, no por las obras" },
              { frente: "¿Es la justicia de Dios algo que el hombre fabrica cumpliendo la ley?", reverso: "No: viene por medio de la fe en Jesucristo, para todos los que creen.", apoyo: "No es una justicia que el hombre fabrica cumpliendo la ley" },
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
            consigna: "Completa lo que Dios le respondió a Habacuc.",
            texto: "Habacuc vivió cuando [[Babilonia]] amenazaba a Judá. Dios le respondió que el [[soberbio]] no permanecería, y que el que [[confía]] en Dios tiene vida aunque todo tiemble.",
            distractores: ["Egipto", "humilde", "duda"],
            errores: {
              Egipto: "Habacuc vivió cuando Babilonia amenazaba a Judá.",
              humilde: "Dios le respondió que el soberbio no permanecería.",
              duda: "El que confía en Dios tiene vida aunque todo tiemble: la vida viene por la fe.",
            },
            apoyo: "Dios le respondió que el soberbio no permanecería, «mas el justo por su fe vivirá»: el que confía en Dios tiene vida aunque todo tiemble",
            ref: "Habacuc 2:4",
            explica: "Habacuc vivió cuando Babilonia amenazaba a Judá. Dios le respondió que el soberbio no permanecería, «mas el justo por su fe vivirá»: el que confía en Dios tiene vida aunque todo tiemble. Pablo usa esa palabra para mostrar que la vida viene por la fe.",
          },
          {
            consigna: "Completa qué revela el evangelio, según el tema de Romanos.",
            texto: "En el [[evangelio]] se revela la justicia de Dios: el Dios justo actúa para [[salvar]] y [[declara]] justo al que cree.",
            distractores: ["templo", "castigar", "acusa"],
            errores: {
              templo: "En el evangelio se revela la justicia de Dios (Romanos 1:17).",
              castigar: "Para muchos la frase suena a castigo, pero Pablo la presenta como la mejor noticia: el Dios justo actúa para salvar.",
              acusa: "El Dios justo declara justo al que cree.",
            },
            apoyo: "Pero Pablo la presenta como la mejor noticia: el Dios justo actúa para salvar y declara justo al que cree",
            ref: "Romanos 1:17",
            explica: "El tema de Romanos es que en el evangelio se revela la justicia de Dios por la fe, como anunció Habacuc 2:4: el Dios justo actúa para salvar y declara justo al que cree.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada manera de entender la justicia de Dios con lo que dice la lección.",
            pares: [
              ["Lo que Dios es", "Justo: siempre hace lo recto y no pasa por alto el pecado"],
              ["Lo que Dios da", "La justicia que regala al que cree, que es declarado justo"],
              ["Lo que Dios hace", "Su acción fiel para salvar a su pueblo y cumplir sus promesas"],
              ["Las tres juntas", "El Dios justo actúa para salvar y regala su justicia"],
            ],
            apoyo: "Muchos maestros ven las tres juntas en Romanos: el Dios justo actúa para salvar y regala su justicia al que cree",
            ref: "Romanos 3:26",
            explica: "La justicia de Dios es lo que Dios es (justo, no pasa por alto el pecado), lo que da (la justicia que regala al que cree) y lo que hace (su acción fiel para salvar y cumplir sus promesas). Muchos maestros ven las tres juntas en Romanos.",
          },
          {
            consigna: "¿Qué manera de entender la justicia de Dios muestra cada frase? Une cada frase con su manera.",
            pares: [
              ["Dios no pasa por alto el pecado", "Lo que Dios es"],
              ["El que cree es declarado justo", "Lo que Dios da"],
              ["Dios cumple sus promesas, como anunció Isaías", "Lo que Dios hace"],
            ],
            apoyo: "Lo que Dios da: la justicia que Dios regala al que cree, por la que es declarado justo (Romanos 5:17; Filipenses 3:9)",
            ref: "Isaías 46:13",
            explica: "Que Dios no pasa por alto el pecado es lo que Dios es; que el que cree es declarado justo, lo que Dios da; y que cumple sus promesas, como anunció Isaías, lo que Dios hace.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Describe la justicia propia o la justicia de Dios? Lleva cada frase a su grupo.",
            grupos: ["La justicia propia", "La justicia de Dios"],
            frases: [
              { texto: "Se gana cumpliendo", grupo: 0 },
              { texto: "Deja al hombre orgulloso o desesperado", grupo: 0 },
              { texto: "Es para los que creen que la alcanzan", grupo: 0 },
              { texto: "Termina en jactancia", grupo: 0 },
              { texto: "Se recibe creyendo", grupo: 1 },
              { texto: "Deja al hombre en paz y agradecido", grupo: 1 },
              { texto: "Es para todos los que creen, judíos y gentiles", grupo: 1 },
              { texto: "Excluye la jactancia, porque todo es por gracia", grupo: 1 },
            ],
            apoyo: "La justicia propia se gana cumpliendo; la de Dios se recibe creyendo (Romanos 3:22)",
            ref: "Romanos 3:22-27",
            explica: "La justicia propia se gana cumpliendo, deja orgulloso o desesperado y termina en jactancia; la de Dios se recibe creyendo, deja en paz y agradecido, es para todos los que creen y excluye la jactancia, porque todo es por gracia.",
          },
          {
            consigna: "¿Confía en la justicia propia o en la justicia de Dios? Lleva cada frase a su grupo.",
            grupos: ["Confía en la justicia propia", "Confía en la justicia de Dios"],
            frases: [
              { texto: "Dios tiene que aceptarme, porque cumplo con todo", grupo: 0 },
              { texto: "Nunca voy a ser lo bastante bueno para Dios", grupo: 0, explica: "La justicia propia deja al hombre orgulloso o desesperado." },
              { texto: "Yo sí merezco el favor de Dios, no como otros", grupo: 0 },
              { texto: "Dios me declara justo cuando confío en Jesús", grupo: 1 },
              { texto: "Estoy en paz con Dios y le doy gracias", grupo: 1 },
              { texto: "No tengo de qué jactarme: todo es por gracia", grupo: 1 },
            ],
            apoyo: "La propia deja al hombre orgulloso o desesperado; la de Dios lo deja en paz y agradecido (Romanos 5:1)",
            ref: "Romanos 5:1",
            explica: "Quien confía en su propia justicia cree que la gana cumpliendo, y queda orgulloso o desesperado; quien confía en la justicia de Dios la recibe creyendo, vive en paz y agradecido, y no tiene de qué jactarse.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre la justicia y la gracia de Dios tiene un error. Tócala.",
            frases: [
              "Dios es justo, siempre hace lo recto y no pasa por alto el pecado.",
              "El Dios justo salva al que cree sin dejar de ser justo.",
              "Para salvar al que cree, Dios deja de lado su justicia.",
              "Dios es el justo y el que justifica.",
            ],
            malo: 2,
            correccion: "Dios salva al que cree sin dejar de ser justo: él es el justo y el que justifica (Romanos 3:26).",
            apoyo: "En Romanos es, sobre todo, la buena noticia de que el Dios justo salva al que cree sin dejar de ser justo: él es el justo y el que justifica (Romanos 3:26)",
            ref: "Romanos 3:26",
            explica: "En Romanos, la justicia de Dios es la buena noticia de que el Dios justo salva al que cree sin dejar de ser justo: él es el justo y el que justifica.",
          },
          {
            consigna: "Una de estas frases sobre Romanos 3:21-27 tiene un error. Tócala.",
            frases: [
              "La justicia de Dios se ha manifestado aparte de la ley.",
              "La justicia de Dios es solo para los judíos que cumplen la ley.",
              "Esa justicia viene por medio de la fe en Jesucristo.",
              "La jactancia queda excluida, porque todo es por gracia.",
            ],
            malo: 1,
            correccion: "La justicia de Dios es para todos los que creen, judíos y gentiles (Romanos 3:22-23).",
            apoyo: "La propia es para los que creen que la alcanzan; la de Dios es para todos los que creen, judíos y gentiles (Romanos 3:22-23)",
            ref: "Romanos 3:21-27",
            explica: "La justicia de Dios se ha manifestado aparte de la ley, viene por la fe en Jesucristo y es para todos los que creen, judíos y gentiles; por eso queda excluida la jactancia.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 5, decirlo con palabras sencillas: Dios, que es justo, nos declara justos cuando confiamos en Jesús, y así tenemos vida",
            ref: "Romanos 1:16-17",
            titulo: "Un nuevo creyente y Romanos 1:17",
            relato: [
              "Das un estudio bíblico a un grupo de nuevos creyentes, y esta semana leen Romanos 1:17.",
              "Un joven que se bautizó hace poco te dice: Cuando oigo la justicia de Dios, pienso en castigo, y me da miedo.",
              "Te propones explicarle el versículo paso a paso, como enseña la lección.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Por dónde empiezas?",
                opciones: [
                  { texto: "Leo el versículo en su lugar: Pablo no se avergüenza del evangelio.", bien: true, explica: "El primer paso es leer el versículo en su lugar: Pablo acaba de decir que no se avergüenza del evangelio, porque es poder de Dios para salvación." },
                  { texto: "Le explico la frase suelta, sin mirar lo que viene antes ni después.", explica: "Primero se lee el versículo en su lugar: Romanos 1:16 va justo antes." },
                  { texto: "Le digo que no se preocupe, porque ese versículo es demasiado difícil.", explica: "El versículo se puede explicar paso a paso, con palabras sencillas." },
                ],
                apoyo: "Paso 1, leer el versículo en su lugar: Pablo acaba de decir que no se avergüenza del evangelio, porque es poder de Dios para salvación (Romanos 1:16)",
                explica: "Se empieza por leer el versículo en su lugar: el evangelio es poder de Dios para salvación.",
              },
              {
                tipo: "situacion",
                pregunta: "El joven pregunta de dónde sale «Mas el justo por la fe vivirá». ¿Qué le respondes?",
                opciones: [
                  { texto: "Es una palabra del profeta Habacuc, que Pablo cita.", bien: true, explica: "El justo por la fe vivirá es una palabra del profeta Habacuc (Habacuc 2:4)." },
                  { texto: "Es una frase que escribió Lutero en uno de sus libros.", explica: "La frase es del profeta Habacuc; Pablo la cita para apoyar el tema de la carta." },
                  { texto: "Es un dicho popular de los judíos que vivían en Roma.", explica: "Es una palabra del profeta Habacuc, que vivió cuando Babilonia amenazaba a Judá." },
                ],
                apoyo: "Paso 2, buscar de dónde viene la cita: el justo por la fe vivirá es una palabra del profeta Habacuc (Habacuc 2:4)",
                explica: "Pablo apoya el tema de la carta en el profeta Habacuc: el que confía en Dios tiene vida aunque todo tiemble.",
              },
              {
                tipo: "situacion",
                pregunta: "Antes de mostrarle lo que Dios da, ¿qué le muestras?",
                opciones: [
                  { texto: "Lo que necesita el hombre: todos pecaron, judíos y gentiles.", bien: true, explica: "Romanos 1:18 a 3:20 muestra que todos pecaron, judíos y gentiles." },
                  { texto: "Que él ya es justo por haberse bautizado y por ir a la iglesia.", explica: "No es una justicia que el hombre fabrica: la justicia de Dios viene por la fe en Jesucristo." },
                  { texto: "Que solo pecaron los gentiles, porque los judíos cumplían la ley.", explica: "Romanos 1:18 a 3:20 muestra que todos pecaron, judíos y gentiles." },
                ],
                apoyo: "Paso 3, ver qué necesita el hombre: Romanos 1:18 a 3:20 muestra que todos pecaron, judíos y gentiles",
                explica: "Antes de ver qué da Dios, se ve qué necesita el hombre: todos pecaron.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, decirlo con palabras sencillas: Dios, que es justo, nos declara justos cuando confiamos en Jesús, y así tenemos vida",
                clave: {
                  id: "pr-biblicos-avanzados-1-2-a6-1",
                  tipo: "corta",
                  pregunta: "Dile al joven con palabras sencillas qué es la justicia de Dios que revela el evangelio, para que no piense solo en castigo.",
                  ideas: [
                    { id: "declara", peso: 40, texto: "Dios, que es justo, nos declara justos cuando confiamos en Jesús.", formas: ["declara justo*", "declar* justo*", "nos declara", "declarados justos", "regala su justicia", "justicia que (dios|el) regala"] },
                    { id: "fe", peso: 30, texto: "Se recibe por la fe, confiando en Jesús, no por las obras.", formas: ["confi* en (jesus|cristo|el|dios)", "por la fe", "por fe", "cre* en (jesus|cristo|jesucristo)", "no por (las|nuestras|sus) obras"] },
                    { id: "vida", peso: 30, texto: "Así tenemos vida: es la mejor noticia, no un castigo.", formas: ["tenemos vida", "tiene vida", "tendras vida", "(da|trae|regala) vida", "buena noticia", "mejor noticia", "no es (un|solo) castigo", "no es castigo", "no solo castigo"] },
                  ],
                  errores: [
                    { id: "castigo", texto: "No reduzcas la justicia de Dios a un castigo: es la buena noticia de que el Dios justo salva al que cree.", formas: ["solo es castigo", "es un castigo", "significa castigo"], anula: "vida" },
                    { id: "culpables", texto: "El Dios justo declara justo al que cree.", formas: ["declar* culpable*"], anula: "declara" },
                    { id: "miedo", texto: "Pablo presenta la justicia de Dios como la mejor noticia: el Dios justo declara justo al que cree.", formas: ["da miedo", "nos castiga"], anula: "declara" },
                  ],
                  modelo: "La justicia de Dios es una buena noticia, no solo un castigo. Dios, que es justo, nos declara justos cuando confiamos en Jesús, no por nuestras obras, y así tenemos vida.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 4, ver qué da Dios: su justicia, por la fe en Jesucristo, aparte de la ley (Romanos 3:21-22)",
            ref: "Romanos 3:21-22",
            titulo: "Una alumna que quiere ganarse a Dios",
            relato: [
              "Enseñas en la escuela dominical de adultos. Esta semana estudian Romanos 1:17 y Habacuc 2:4.",
              "Una alumna nueva te dice: Yo trato de ser buena persona y de cumplir los mandamientos; así espero que Dios me acepte.",
              "Quieres mostrarle qué es la justicia de Dios que revela el evangelio.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le muestras con Habacuc 2:4?",
                opciones: [
                  { texto: "Que el que confía en Dios tiene vida aunque todo tiemble.", bien: true, explica: "Es la respuesta de Dios a Habacuc: el que confía en Dios tiene vida aunque todo tiemble." },
                  { texto: "Que el que cumple todos los mandamientos tiene la vida asegurada.", explica: "Pablo usa la palabra de Habacuc para mostrar que la vida viene por la fe, no por las obras." },
                  { texto: "Que Habacuc solo habla de Babilonia, y no dice nada sobre la fe.", explica: "Dios le respondió a Habacuc que el justo por su fe vivirá." },
                ],
                apoyo: "el que confía en Dios tiene vida aunque todo tiemble",
                explica: "Pablo usa esa palabra para mostrar que la vida viene por la fe, no por las obras.",
              },
              {
                tipo: "situacion",
                pregunta: "Ella pregunta: ¿Entonces cumplir la ley no me hace justa? ¿Qué le respondes con Romanos 3:21-22?",
                opciones: [
                  { texto: "Que la justicia de Dios llega aparte de la ley, por la fe.", bien: true, explica: "«Pero ahora, aparte de la ley, se ha manifestado la justicia de Dios», por medio de la fe en Jesucristo." },
                  { texto: "Que sí: la justicia se va fabricando poco a poco al cumplir la ley.", explica: "No es una justicia que el hombre fabrica cumpliendo la ley." },
                  { texto: "Que la ley ya no importa, y por eso puede vivir como ella quiera.", explica: "La respuesta a la que se invita es creer en Cristo y vivir cada día confiando en él." },
                ],
                apoyo: "No es una justicia que el hombre fabrica cumpliendo la ley",
                explica: "La justicia de Dios no se fabrica cumpliendo la ley: viene por medio de la fe en Jesucristo, para todos los que creen en él.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Para quiénes es esa justicia?",
                opciones: [
                  { texto: "Para todos los que creen en Jesucristo, judíos o gentiles.", bien: true, explica: "El Dios justo declara justo al que cree en Jesucristo, judío o gentil." },
                  { texto: "Solo para los que ya eran buenas personas antes de creer en él.", explica: "La justicia de Dios no se gana: es para todos los que creen en él." },
                  { texto: "Solo para los judíos, que fueron los que recibieron la ley de Moisés.", explica: "Es para todos los que creen, judíos y gentiles, aparte de la ley." },
                ],
                apoyo: "el Dios justo actúa para salvar y declara justo al que cree en Jesucristo, judío o gentil, aparte de la ley (Romanos 3:21-22)",
                explica: "La justicia de Dios viene por la fe en Jesucristo, para todos los que creen en él, judíos o gentiles.",
              },
              {
                tipo: "explica",
                apoyo: "No se gana: se recibe por la fe, y así queda excluida la jactancia",
                clave: {
                  id: "pr-biblicos-avanzados-1-2-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué le dices para terminar, para que confíe en la justicia de Dios y no en la suya?",
                  ideas: [
                    { id: "recibe", peso: 50, texto: "La justicia de Dios no se gana: se recibe por la fe en Jesucristo.", formas: ["no se gana", "se recibe", "la recib*", "recib* por la fe", "recib* por fe", "por la fe en (jesucristo|jesus|cristo)", "regal*", "es un regalo"] },
                    { id: "invita", peso: 50, texto: "La invito a creer en Cristo y a vivir cada día confiando en él.", formas: ["cre* en (cristo|jesus|jesucristo|el)", "vivir cada dia", "cada dia confiando", "confiando en (el|cristo|jesus)", "confi* en (cristo|jesus|jesucristo|el)", "invit*"] },
                  ],
                  errores: [
                    { id: "ganar", texto: "La justicia de Dios no se gana cumpliendo: se recibe creyendo.", formas: ["se gana cumpliendo", "(ganar|ganarse|ganarte|ganarnos) (la|su) justicia", "la justicia se gana", "se gana (con|por) (las|sus|nuestras) obras"], anula: "recibe" },
                  ],
                  modelo: "Le digo que la justicia de Dios no se gana cumpliendo, sino que se recibe por la fe en Jesucristo. La invito a creer en Cristo y a vivir cada día confiando en él, no en su propia justicia.",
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
            apoyo: "Muchos maestros ven las tres juntas en Romanos: el Dios justo actúa para salvar y regala su justicia al que cree",
            ref: "Romanos 3:26",
            clave: {
              id: "pr-biblicos-avanzados-1-2-a7-1",
              tipo: "corta",
              pregunta: "¿Cuáles son las tres maneras de entender la justicia de Dios en Romanos?",
              ideas: [
                { id: "es", peso: 34, texto: "Lo que Dios es: justo, siempre hace lo recto y no pasa por alto el pecado.", formas: ["lo que dios es", "lo que es dios", "dios es justo", "hace lo recto", "no pasa por alto"] },
                { id: "da", peso: 33, texto: "Lo que Dios da: la justicia que regala al que cree, que es declarado justo.", formas: ["lo que dios da", "es lo que da", "regal*", "declarad* justo*", "declara justo*"] },
                { id: "hace", peso: 33, texto: "Lo que Dios hace: su acción fiel para salvar a su pueblo y cumplir sus promesas.", formas: ["lo que dios hace", "da y lo que hace", "accion fiel", "cumpl* sus promesas", "salvar a su pueblo", "salva a su pueblo", "actua para salvar", "actua fielmente"] },
              ],
              errores: [
                { id: "castigo", texto: "No reduzcas la justicia de Dios a un castigo.", formas: ["es solo (un|su) castigo", "solo castiga", "solo es castigo", "da miedo"], anula: "da" },
                { id: "hombre-hace", texto: "No es una justicia que el hombre fabrica: lo que Dios hace es actuar para salvar a su pueblo.", formas: ["lo que (el|un) (hombre|creyente) hace", "lo que hace el (hombre|creyente)", "lo que (hacemos|hago|hace) para (ganar*|agradar|merecer)"], anula: "hace" },
                { id: "hombre-da", texto: "La justicia de Dios es la que Dios regala al que cree, no lo que el hombre le da.", formas: ["lo que (el|un) (hombre|creyente) da", "lo que da el (hombre|creyente)", "lo que (damos|doy|da) (en|a) la iglesia", "lo que (le damos|le doy|le da) a dios"], anula: "da" },
              ],
              modelo: "La justicia de Dios es lo que Dios es, porque es justo y no pasa por alto el pecado; lo que da, la justicia que regala al que cree; y lo que hace, su acción fiel para salvar a su pueblo y cumplir sus promesas.",
            },
          },
          {
            apoyo: "Lo que Dios hace: su acción fiel para salvar a su pueblo y cumplir sus promesas, como anunció Isaías (Isaías 46:13)",
            ref: "Isaías 46:13",
            clave: {
              id: "pr-biblicos-avanzados-1-2-a7-2",
              tipo: "corta",
              pregunta: "Un alumno dice que la justicia de Dios es solo su castigo contra el pecado. ¿Qué le explicas con las tres maneras de entenderla?",
              ideas: [
                { id: "es", peso: 30, texto: "Dios es justo y no pasa por alto el pecado: eso es lo que Dios es.", formas: ["dios es justo", "lo que dios es", "no pasa por alto", "hace lo recto", "es justo"] },
                { id: "da", peso: 35, texto: "También es lo que Dios da: la justicia que regala al que cree.", formas: ["lo que dios da", "es lo que da", "regal*", "declar* justo*"] },
                { id: "hace", peso: 35, texto: "Y lo que Dios hace: actúa fielmente para salvar y cumplir sus promesas.", formas: ["lo que dios hace", "da y lo que hace", "accion fiel", "fielmente", "cumpl* sus promesas", "actua para salvar", "salvar a su pueblo", "salva a su pueblo"] },
              ],
              errores: [
                { id: "castigo", texto: "No reduzcas la justicia de Dios a un castigo.", formas: ["es solo (un|su) castigo", "solo castiga", "solo es castigo", "da miedo"], anula: "da" },
                { id: "hombre-hace", texto: "No es una justicia que el hombre fabrica: lo que Dios hace es actuar para salvar a su pueblo.", formas: ["lo que (el|un) (hombre|creyente) hace", "lo que hace el (hombre|creyente)", "lo que (hacemos|hago|hace) para (ganar*|agradar|merecer)"], anula: "hace" },
                { id: "hombre-da", texto: "La justicia de Dios es la que Dios regala al que cree, no lo que el hombre le da.", formas: ["lo que (el|un) (hombre|creyente) da", "lo que da el (hombre|creyente)", "lo que (damos|doy|da) (en|a) la iglesia", "lo que (le damos|le doy|le da) a dios"], anula: "da" },
                { id: "no-justo", texto: "Dios es justo: siempre hace lo recto y no pasa por alto el pecado.", formas: ["dios no es justo"], anula: "es" },
              ],
              modelo: "Le explico que no es solo castigo. Dios es justo y no pasa por alto el pecado, pero su justicia también es lo que da, la justicia que regala al que cree, y lo que hace: actúa fielmente para salvar y cumplir sus promesas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Las palabras de la salvación
    "biblicos-avanzados-1-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿De dónde toma Pablo las imágenes de la salvación?", reverso: "De la vida de su tiempo: el tribunal, el mercado, el templo, las relaciones rotas y la familia.", apoyo: "Toma imágenes de la vida de su tiempo: el tribunal, el mercado donde se compraban esclavos, el templo, las relaciones rotas y la familia" },
              { frente: "¿Qué tres palabras de la salvación hay en Romanos 3:24-25?", reverso: "Justificados, redención y propiciación.", apoyo: "En dos versículos hay tres palabras" },
              { frente: "¿Qué quiere decir Abba?", reverso: "Es la palabra aramea con que un hijo llamaba a su padre.", apoyo: "Abba es la palabra aramea con que un hijo llamaba a su padre" },
              { frente: "¿Qué muestran juntas las cinco imágenes?", reverso: "Que en Cristo somos declarados justos, libres, perdonados, amigos de Dios e hijos suyos.", apoyo: "Juntas muestran que en Cristo somos declarados justos, libres, perdonados, amigos de Dios e hijos suyos" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué éramos antes de ser reconciliados con Dios?", reverso: "Enemigos.", apoyo: "Éramos enemigos, y «fuimos reconciliados con Dios por la muerte de su Hijo»" },
              { frente: "¿Qué espíritu no recibimos, según Romanos 8:15?", reverso: "Un espíritu de esclavos para vivir con miedo.", apoyo: "No recibimos un espíritu de esclavos para vivir con miedo" },
              { frente: "¿Con qué objeto del arca comparte su palabra griega la propiciación?", reverso: "Con el propiciatorio: la palabra griega es la misma.", apoyo: "la palabra griega es la misma del propiciatorio del arca (Romanos 3:25; Hebreos 9:5)" },
              { frente: "¿Por qué no conviene quedarse con una sola imagen?", reverso: "Porque cada palabra muestra algo que las otras no muestran.", apoyo: "Cada palabra muestra algo que las otras no muestran" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada palabra de la salvación con el mundo del que viene su imagen.",
            pares: [
              ["Justificación", "El tribunal"],
              ["Redención", "El mercado de esclavos"],
              ["Propiciación", "El templo"],
              ["Reconciliación", "La amistad"],
              ["Adopción", "La familia"],
            ],
            apoyo: "Romanos describe la salvación con cinco imágenes: la justificación del tribunal, la redención del mercado, la propiciación del templo, la reconciliación de los enemigos y la adopción de la familia",
            ref: "Romanos 3:24-25",
            explica: "La justificación viene del tribunal; la redención, del mercado de esclavos; la propiciación, del templo; la reconciliación, de la amistad; y la adopción, de la familia.",
          },
          {
            consigna: "Une cada escena de la vida con la palabra de la salvación que la toma como imagen.",
            pares: [
              ["Un juez declara justo al culpable que cree", "Justificación"],
              ["Se paga el precio para dejar libre a un esclavo", "Redención"],
              ["Un sacrificio aparta la ira justa contra el pecado", "Propiciación"],
              ["Dos enemigos pasan a ser amigos", "Reconciliación"],
              ["Un esclavo pasa a ser hijo y heredero", "Adopción"],
            ],
            apoyo: "Redención, del mercado: pagar el precio para dejar libre a un esclavo; Cristo nos libró del pecado (Romanos 3:24; 6:18)",
            ref: "Romanos 8:15-17",
            explica: "En el tribunal, el juez declara justo (justificación); en el mercado, se paga para dejar libre a un esclavo (redención); en el templo, el sacrificio aparta la ira (propiciación); en la amistad, los enemigos se hacen amigos (reconciliación); y en la familia, el esclavo pasa a ser hijo (adopción).",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa qué significan tres de las palabras, según el cuadro de la lección.",
            texto: "En la justificación, Dios [[declara]] justo al que cree; en la redención, Cristo nos libra del pecado a un [[precio]]; y en la propiciación, Cristo aparta la [[ira]] justa de Dios.",
            distractores: ["vuelve", "castigo", "ley"],
            errores: {
              vuelve: "Dios declara justo al que cree; hacerse bueno poco a poco es la santificación.",
              castigo: "Cristo nos libra del pecado a un precio: es la imagen del mercado de esclavos.",
              ley: "La propiciación aparta la ira justa de Dios contra el pecado.",
            },
            apoyo: "Cristo nos libra del pecado a un precio",
            ref: "Romanos 3:24-25",
            explica: "La justificación: Dios declara justo al que cree. La redención: Cristo nos libra del pecado a un precio. La propiciación: Cristo aparta la ira justa de Dios.",
          },
          {
            consigna: "Completa lo que traen la reconciliación y la adopción.",
            texto: "En la reconciliación, los [[enemigos]] pasan a ser amigos y tienen paz con Dios; en la adopción, el que era esclavo pasa a ser [[hijo]] y [[heredero]].",
            distractores: ["vecinos", "siervo", "deudor"],
            errores: {
              vecinos: "Éramos enemigos, y fuimos reconciliados con Dios.",
              siervo: "En la adopción, el que era esclavo pasa a ser hijo.",
              deudor: "El que era esclavo pasa a ser hijo y heredero (Romanos 8:15-17).",
            },
            apoyo: "Adopción, de la familia: el que era esclavo pasa a ser hijo y heredero (Romanos 8:15-17)",
            ref: "Romanos 5:10-11",
            explica: "La reconciliación cambia a los enemigos en amigos que tienen paz con Dios; la adopción hace del que era esclavo un hijo y heredero.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es lo que dice la palabra o lo que no dice? Lleva cada frase a su grupo.",
            grupos: ["Lo que dice la palabra", "Lo que no dice"],
            frases: [
              { texto: "Justificación: ser declarado justo por la fe", grupo: 0 },
              { texto: "Redención: la libertad que Cristo nos ganó con su vida", grupo: 0 },
              { texto: "Propiciación: Dios mismo, por amor, puso a Cristo como propiciación", grupo: 0 },
              { texto: "Adopción: el Espíritu, llamar Padre a Dios y la herencia", grupo: 0 },
              { texto: "Justificación: hacerse bueno poco a poco", grupo: 1, explica: "Hacerse bueno poco a poco es la santificación." },
              { texto: "Redención: un pago al diablo", grupo: 1 },
              { texto: "Propiciación: convencer a un Dios de mal humor", grupo: 1 },
              { texto: "Adopción: solo un título, sin nada más", grupo: 1 },
            ],
            apoyo: "Justificación: no es hacerse bueno poco a poco, que es la santificación, sino ser declarado justo por la fe (Romanos 4:5)",
            ref: "Romanos 3:24-25",
            explica: "La justificación es ser declarado justo por la fe, no hacerse bueno poco a poco; la redención no es un pago al diablo, sino la libertad que Cristo nos ganó; en la propiciación es Dios mismo quien, por amor, puso a Cristo; y la adopción no es solo un título.",
          },
          {
            consigna: "¿Qué palabra de la salvación describe cada frase: justificación, redención o adopción? Lleva cada frase a su grupo.",
            grupos: ["Justificación", "Redención", "Adopción"],
            frases: [
              { texto: "El juez declara justo al culpable que cree", grupo: 0 },
              { texto: "No es hacerse bueno poco a poco", grupo: 0 },
              { texto: "Cristo cargó con la culpa del que cree", grupo: 0 },
              { texto: "Pagar el precio para dejar libre a un esclavo", grupo: 1 },
              { texto: "No es un pago al diablo", grupo: 1 },
              { texto: "Cristo nos libró del pecado", grupo: 1 },
              { texto: "El que era esclavo pasa a ser hijo y heredero", grupo: 2 },
              { texto: "Trae la confianza de llamar Padre a Dios", grupo: 2 },
            ],
            apoyo: "Cada palabra muestra algo que las otras no muestran: la culpa quitada, la esclavitud rota, la ira apartada, la enemistad terminada y la familia nueva",
            ref: "Romanos 8:15-17",
            explica: "La justificación declara justo al culpable que cree, porque Cristo cargó con su culpa; la redención paga el precio para dejar libre al esclavo, sin ser un pago al diablo; y la adopción hace del esclavo un hijo y heredero, que llama Padre a Dios.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el mundo de cada imagen: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La justificación toma su imagen del tribunal.", verdad: true, explica: "En el tribunal, el juez declara justo al culpable que cree, porque Cristo cargó con su culpa.", apoyo: "Justificación, del tribunal: el juez declara justo al culpable que cree, porque Cristo cargó con su culpa (Romanos 3:24; 5:1)" },
              { texto: "La propiciación toma su imagen del mercado de esclavos.", verdad: false, explica: "La propiciación viene del templo; la imagen del mercado de esclavos es la de la redención.", apoyo: "Propiciación, del templo: el sacrificio que aparta la ira justa de Dios contra el pecado" },
              { texto: "La adopción toma su imagen de la familia.", verdad: true, explica: "En la familia, el que era esclavo pasa a ser hijo y heredero.", apoyo: "Adopción, de la familia: el que era esclavo pasa a ser hijo y heredero (Romanos 8:15-17)" },
            ],
          },
          {
            consigna: "Sobre las imágenes de la salvación: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La reconciliación toma su imagen de la amistad entre los que eran enemigos.", verdad: true, explica: "En la reconciliación, los enemigos pasan a ser amigos y tienen paz con Dios.", apoyo: "Reconciliación, de la amistad: los enemigos pasan a ser amigos y tienen paz con Dios (Romanos 5:10-11)" },
              { texto: "La redención toma su imagen del templo y de sus sacrificios.", verdad: false, explica: "La redención viene del mercado: pagar el precio para dejar libre a un esclavo.", apoyo: "Redención, del mercado: pagar el precio para dejar libre a un esclavo" },
              { texto: "La justificación toma su imagen de la familia que recibe a un hijo.", verdad: false, explica: "La justificación viene del tribunal; la imagen de la familia es la de la adopción.", apoyo: "Justificación, del tribunal: el juez declara justo al culpable que cree" },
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
            apoyo: "Paso 3, explicar que en el mundo romano un hijo adoptado tenía los mismos derechos que un hijo de sangre y podía heredar",
            ref: "Romanos 8:15-17",
            titulo: "Un joven que creció sin papá",
            relato: [
              "Diriges el estudio bíblico de los jóvenes, y esta semana estudian Romanos 8:15.",
              "Al final, un muchacho se queda y te cuenta en voz baja que creció sin papá. Te dice: Eso de llamar Padre a Dios no me dice nada.",
              "Decides explicarle la adopción con calma, como enseña la lección.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Escucho su historia con respeto, sin prisa y sin juzgar a su familia.", bien: true, explica: "Antes de explicar nada, se escucha su historia con respeto, sin prisa y sin juzgar a su familia." },
                  { texto: "Le pido que no hable mal de su papá y paso rápido a leer el versículo.", explica: "Primero se escucha su historia sin prisa y sin juzgar a su familia." },
                  { texto: "Le explico enseguida la palabra adopción, para no perder más tiempo con eso.", explica: "Antes de explicar, se escucha su historia con respeto y sin prisa." },
                ],
                apoyo: "Paso 1, escuchar su historia con respeto, sin prisa y sin juzgar a su familia",
                explica: "El primer paso es escuchar su historia con respeto, sin prisa y sin juzgar a su familia.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le explicas del mundo romano?",
                opciones: [
                  { texto: "Que un hijo adoptado tenía los mismos derechos que un hijo de sangre.", bien: true, explica: "En el mundo romano, un hijo adoptado tenía los mismos derechos que un hijo de sangre y podía heredar." },
                  { texto: "Que un hijo adoptado servía en la casa como un esclavo más de la familia.", explica: "El adoptado no era un esclavo más: tenía los mismos derechos que un hijo de sangre." },
                  { texto: "Que un hijo adoptado nunca podía heredar nada de su nuevo padre romano.", explica: "El hijo adoptado podía heredar, como un hijo de sangre." },
                ],
                apoyo: "Paso 3, explicar que en el mundo romano un hijo adoptado tenía los mismos derechos que un hijo de sangre y podía heredar",
                explica: "Así entiende que, en la adopción, el que era esclavo pasa a ser hijo y heredero.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le muestras que Dios le da, según Romanos 8:16-17?",
                opciones: [
                  { texto: "El Espíritu que testifica que es hijo, llamarlo Padre y la herencia.", bien: true, explica: "Dios le da el Espíritu que testifica que es hijo, la confianza de llamarlo Padre y la herencia con Cristo." },
                  { texto: "Solo un título nuevo de hijo, que no cambia nada en su vida de cada día.", explica: "La adopción no es solo un título: trae el Espíritu, la confianza de llamar Padre a Dios y la herencia." },
                  { texto: "Un espíritu de esclavitud, para que obedezca a Dios con miedo y temblor.", explica: "No recibimos un espíritu de esclavitud, sino de adopción." },
                ],
                apoyo: "Paso 4, mostrar lo que Dios le da: el Espíritu que testifica que es hijo, la confianza de llamarlo Padre y la herencia con Cristo (Romanos 8:16-17)",
                explica: "La adopción trae el Espíritu, la confianza de llamar Padre a Dios y la herencia.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, acompañarlo con hermanos mayores en la fe que sean para él una familia en la iglesia (Marcos 10:29-30)",
                clave: {
                  id: "pr-biblicos-avanzados-1-3-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cómo terminas la conversación, y cómo lo vas a acompañar después?",
                  ideas: [
                    { id: "orar", peso: 50, texto: "Lo invito a orar llamando Padre a Dios.", formas: ["orar llamando", "llam* padre a dios", "llam* padre", "decirle padre", "orar con el", "orar juntos", "orar conmigo", "ore* juntos", "ore* conmigo", "abba"] },
                    { id: "familia", peso: 50, texto: "Lo acompaño con hermanos mayores en la fe que sean para él una familia en la iglesia.", formas: ["hermanos mayores", "una familia", "familia en la iglesia", "acompan*", "hermanos de la iglesia"] },
                  ],
                  modelo: "Lo invito a orar conmigo llamando Padre a Dios, como dice Romanos 8:15. Después lo acompaño con hermanos mayores en la fe que sean para él una familia en la iglesia.",
                },
              },
            ],
          },
          {
            apoyo: "Justificación, del tribunal: el juez declara justo al culpable que cree, porque Cristo cargó con su culpa (Romanos 3:24; 5:1)",
            ref: "Romanos 5:1",
            titulo: "Un hermano que vive como acusado",
            relato: [
              "Das la clase de adultos sobre las palabras de la salvación en Romanos.",
              "Después de la clase, un hermano te dice: Sé que creí en Cristo, pero vivo como un acusado que espera su sentencia.",
              "Quieres explicarle la justificación con un ejemplo sencillo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿De qué mundo tomas la imagen para explicarle la justificación?",
                opciones: [
                  { texto: "Del tribunal: el juez declara justo al culpable que cree.", bien: true, explica: "La justificación viene del tribunal: el juez declara justo al culpable que cree." },
                  { texto: "Del mercado: se paga el precio para dejar libre a un esclavo.", explica: "Esa es la imagen de la redención; la justificación viene del tribunal." },
                  { texto: "De la familia: el que era esclavo pasa a ser hijo y heredero.", explica: "Esa es la imagen de la adopción; la justificación viene del tribunal." },
                ],
                apoyo: "Justificación, del tribunal: el juez declara justo al culpable que cree",
                explica: "Cada palabra tiene su mundo: la justificación es la del tribunal.",
              },
              {
                tipo: "situacion",
                pregunta: "Él pregunta: ¿Entonces Dios me va a ir haciendo bueno poco a poco, hasta declararme justo?",
                opciones: [
                  { texto: "No: eso es la santificación; la justificación es ser declarado justo.", bien: true, explica: "La justificación no es hacerse bueno poco a poco, que es la santificación, sino ser declarado justo por la fe." },
                  { texto: "Sí: la justificación es hacerse bueno poco a poco, con mucho esfuerzo.", explica: "Hacerse bueno poco a poco es la santificación; la justificación es ser declarado justo por la fe." },
                  { texto: "Sí: primero tienes que ser bueno, y solo después Dios te declara justo.", explica: "El juez declara justo al culpable que cree: es por la fe." },
                ],
                apoyo: "Justificación: no es hacerse bueno poco a poco, que es la santificación, sino ser declarado justo por la fe (Romanos 4:5)",
                explica: "La justificación es ser declarado justo por la fe; la santificación es hacerse bueno poco a poco.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Por qué puede el juez declarar justo al culpable que cree?",
                opciones: [
                  { texto: "Porque Cristo cargó con su culpa.", bien: true, explica: "El juez declara justo al culpable que cree, porque Cristo cargó con su culpa." },
                  { texto: "Porque sus buenas obras pesan más que todos sus pecados.", explica: "No es por sus obras: Cristo cargó con su culpa." },
                  { texto: "Porque el juez decide pasar por alto la culpa sin más.", explica: "La culpa no se pasa por alto: Cristo cargó con ella." },
                ],
                apoyo: "el juez declara justo al culpable que cree, porque Cristo cargó con su culpa",
                explica: "La culpa quitada es lo que muestra la justificación: Cristo cargó con ella.",
              },
              {
                tipo: "explica",
                apoyo: "Juntas muestran que en Cristo somos declarados justos, libres, perdonados, amigos de Dios e hijos suyos",
                clave: {
                  id: "pr-biblicos-avanzados-1-3-a6-2",
                  tipo: "corta",
                  pregunta: "Explícale con un ejemplo sencillo qué es la justificación, para que deje de vivir como acusado.",
                  ideas: [
                    { id: "tribunal", peso: 50, texto: "Es como un tribunal: el juez declara justo al culpable que cree.", formas: ["tribunal", "juez", "declara justo*", "declar* justo*", "declarado justo"] },
                    { id: "culpa", peso: 50, texto: "Puede hacerlo porque Cristo cargó con su culpa.", formas: ["cargo con (su|tu|mi|nuestra|la) culpa", "cargo (su|tu|mi|nuestra|la) culpa", "llevo (su|tu|mi|nuestra|la) culpa", "pago por (su|tu|mi|nuestro|nuestros)", "en (su|tu|mi|nuestro) lugar", "cristo cargo"] },
                  ],
                  errores: [
                    { id: "poco", texto: "La justificación no es hacerse bueno poco a poco, que es la santificación.", formas: ["hacer* bueno poco a poco", "poco a poco (te|nos|lo) (hace|declara|vuelve)"], anula: "tribunal" },
                    { id: "condena", texto: "En la justificación, el juez declara justo al culpable que cree.", formas: ["(condena|castiga) al culpable", "(lo|te|nos|los) declara culpable*", "(lo|te|nos|los) condena"], anula: "tribunal" },
                  ],
                  modelo: "Es como un tribunal: el juez declara justo al culpable que cree, porque Cristo cargó con su culpa. No tienes que esperar la sentencia: ya fuiste declarado justo por la fe.",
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
            apoyo: "Reconciliación, de la amistad: los enemigos pasan a ser amigos y tienen paz con Dios (Romanos 5:10-11)",
            ref: "Romanos 5:10-11",
            clave: {
              id: "pr-biblicos-avanzados-1-3-a7-1",
              tipo: "corta",
              pregunta: "Explica a un nuevo creyente la palabra reconciliación con un ejemplo sencillo.",
              ideas: [
                { id: "enemigos", peso: 50, texto: "Éramos enemigos de Dios y pasamos a ser sus amigos.", formas: ["enemig*", "enemistad", "amigos de dios", "amistad", "peleados", "ser amigos"] },
                { id: "paz", peso: 50, texto: "Fuimos reconciliados por la muerte de su Hijo, y tenemos paz con Dios.", formas: ["paz con dios", "tenemos paz", "muerte de su hijo", "murio por", "por su muerte", "la muerte de (jesus|cristo)"] },
              ],
              modelo: "Es como dos amigos que se pelearon y vuelven a ser amigos. Nosotros éramos enemigos de Dios, y fuimos reconciliados con él por la muerte de su Hijo; ahora tenemos paz con Dios.",
            },
          },
          {
            apoyo: "Redención: no es un pago al diablo, sino la libertad que Cristo nos ganó con su vida (Romanos 3:24; Marcos 10:45)",
            ref: "Romanos 3:24",
            clave: {
              id: "pr-biblicos-avanzados-1-3-a7-2",
              tipo: "corta",
              pregunta: "Explica a un hermano la palabra redención con un ejemplo sencillo, y dile qué no significa.",
              ideas: [
                { id: "precio", peso: 40, texto: "Es como pagar el precio para dejar libre a un esclavo.", formas: ["precio", "pag* (el|un) precio", "dejar libre", "esclav*", "compr* (la|su) libertad"] },
                { id: "pecado", peso: 30, texto: "Cristo nos libró del pecado.", formas: ["libro del pecado", "libra del pecado", "libres del pecado", "libertad del pecado", "nos libr*"] },
                { id: "diablo", peso: 30, negativa: true, texto: "No es un pago al diablo, sino la libertad que Cristo nos ganó con su vida.", formas: ["no es un pago al diablo", "no (fue|es) (un|el) pago al diablo", "no se le pago al diablo", "nadie le pago al diablo", "nos gano con su vida", "con su vida"] },
              ],
              errores: [
                { id: "pago-diablo", texto: "La redención no es un pago al diablo.", formas: ["le pago al diablo", "pagarle al diablo", "es un pago al diablo", "fue un pago al diablo", "pago que (cristo|jesus|dios) le hizo al diablo"], anula: "diablo" },
              ],
              modelo: "La redención es como pagar el precio para dejar libre a un esclavo: Cristo nos libró del pecado. No es un pago al diablo, sino la libertad que Cristo nos ganó con su vida.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Romanos en la historia de la iglesia
    "biblicos-avanzados-1-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hizo Agustín al oír la voz que repetía: toma y lee?", reverso: "Abrió las cartas de Pablo y leyó Romanos 13:13-14.", apoyo: "Abrió las cartas de Pablo y leyó" },
              { frente: "¿Qué no entendía Martín Lutero antes de estudiar Romanos?", reverso: "Cómo un pecador podía estar en paz ante un Dios justo.", apoyo: "Martín Lutero no entendía cómo un pecador podía estar en paz ante un Dios justo" },
              { frente: "¿Qué se leía en la reunión de la calle Aldersgate, en Londres?", reverso: "El prefacio de Lutero a Romanos.", apoyo: "en una reunión en la calle Aldersgate de Londres, alguien leía el prefacio de Lutero a Romanos" },
              { frente: "¿Qué encendió la predicación de Wesley en Inglaterra?", reverso: "El avivamiento metodista.", apoyo: "su predicación encendió el avivamiento metodista en Inglaterra" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué cuenta Agustín en sus Confesiones sobre lo que leyó?", reverso: "Que con esas palabras se le fueron todas las dudas.", apoyo: "En sus Confesiones cuenta que con esas palabras se le fueron todas las dudas" },
              { frente: "¿Qué llegó a ser Agustín después de entregarse a Cristo?", reverso: "Obispo de Hipona y uno de los grandes maestros de la iglesia.", apoyo: "llegó a ser obispo de Hipona y uno de los grandes maestros de la iglesia" },
              { frente: "¿Cómo describió Lutero lo que sintió al entender Romanos?", reverso: "Se sintió nacido de nuevo, como si entrara al paraíso por puertas abiertas.", apoyo: "escribió que se sintió nacido de nuevo, como si entrara al paraíso por puertas abiertas" },
              { frente: "¿De dónde a dónde pasó Wesley al oír el prefacio de Lutero?", reverso: "De la duda a la seguridad de la salvación.", apoyo: "Wesley: de la duda a la seguridad de la salvación, al oír el prefacio de Lutero a Romanos" },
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
            consigna: "Ordena en el tiempo cómo Romanos marcó la historia de la iglesia, del primer hecho al último.",
            eventos: [
              { texto: "Agustín lee Romanos 13:13-14 en un jardín de Milán", fecha: "386" },
              { texto: "Lutero enseña Romanos en la Universidad de Wittenberg", fecha: "1515 a 1516" },
              { texto: "Lutero publica su prefacio a la carta a los Romanos", fecha: "1522" },
              { texto: "Wesley oye leer ese prefacio en la calle Aldersgate", fecha: "24 de mayo de 1738" },
              { texto: "Karl Barth publica su comentario a Romanos", fecha: "1919" },
            ],
            apoyo: "Romanos ha cambiado vidas y épocas",
            ref: "Romanos 1:17",
            explica: "Agustín leyó Romanos en el 386; Lutero lo enseñó en Wittenberg en 1515 y 1516 y publicó su prefacio en 1522; Wesley oyó leer ese prefacio el 24 de mayo de 1738; y Karl Barth publicó su comentario en 1919.",
          },
          {
            consigna: "Ordena estos hechos de la historia de Romanos, del más antiguo al más reciente.",
            eventos: [
              { texto: "Agustín entrega su vida a Cristo al leer Romanos", fecha: "386" },
              { texto: "Juan Calvino publica su comentario a Romanos", fecha: "1540" },
              { texto: "Lutero cuenta cómo Romanos 1:17 le abrió la puerta de la gracia", fecha: "1545" },
              { texto: "Wesley siente su corazón extrañamente ardiente en Londres", fecha: "24 de mayo de 1738" },
              { texto: "E. P. Sanders abre la llamada nueva perspectiva sobre Pablo", fecha: "1977" },
            ],
            apoyo: "La misma Palabra sigue obrando hoy",
            ref: "Romanos 8:16",
            explica: "Agustín se entregó a Cristo en el 386; Calvino publicó su comentario a Romanos en 1540; Lutero contó en 1545 cómo Romanos 1:17 le abrió la puerta de la gracia; Wesley recibió la seguridad en 1738; y Sanders abrió la nueva perspectiva en 1977.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une a cada uno con lo que, según la lección, encontró o hizo con Romanos.",
            pares: [
              ["Agustín", "Poder para dejar el pecado: vestirse de Cristo"],
              ["Lutero", "La justicia que Dios regala por la fe"],
              ["Wesley", "La seguridad de ser hijo de Dios"],
              ["Karl Barth", "Volver a poner a Dios y a su Palabra en el centro"],
            ],
            apoyo: "Agustín encontró poder para dejar el pecado: vestirse de Cristo (Romanos 13:14)",
            ref: "Romanos 13:14",
            explica: "Agustín encontró poder para dejar el pecado; Lutero, la justicia que Dios regala por la fe; Wesley, la seguridad de ser hijo de Dios; y Karl Barth publicó un comentario que volvía a poner a Dios y a su Palabra en el centro.",
          },
          {
            consigna: "Une cada lugar con lo que pasó allí, según la lección.",
            pares: [
              ["Un jardín de Milán", "Agustín leyó las cartas de Pablo"],
              ["La Universidad de Wittenberg", "Lutero enseñó Romanos en 1515 y 1516"],
              ["La calle Aldersgate de Londres", "Wesley oyó leer el prefacio de Lutero"],
              ["Hipona", "Agustín llegó a ser su obispo"],
            ],
            apoyo: "Lutero: enseñó Romanos en la Universidad de Wittenberg en 1515 y 1516",
            explica: "En un jardín de Milán Agustín leyó las cartas de Pablo, y después fue obispo de Hipona; en la Universidad de Wittenberg Lutero enseñó Romanos; y en la calle Aldersgate de Londres Wesley oyó leer el prefacio de Lutero.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que Lutero entendió al estudiar Romanos.",
            texto: "Lutero entendió que la justicia de Dios es la que él [[regala]] por la fe, y se sintió [[nacido]] de nuevo, como si entrara al [[paraíso]] por puertas abiertas.",
            distractores: ["exige", "perdido", "templo"],
            errores: {
              exige: "Lutero entendió que la justicia de Dios es la que él regala por la fe.",
              perdido: "Lutero escribió que se sintió nacido de nuevo.",
              templo: "Lutero dijo que fue como si entrara al paraíso por puertas abiertas.",
            },
            apoyo: "Al estudiar Romanos entendió que la justicia de Dios es la que él regala por la fe, y escribió que se sintió nacido de nuevo, como si entrara al paraíso por puertas abiertas",
            ref: "Romanos 1:17",
            explica: "Lutero no entendía cómo un pecador podía estar en paz ante un Dios justo; al estudiar Romanos entendió que la justicia de Dios es la que él regala por la fe, y se sintió nacido de nuevo.",
          },
          {
            consigna: "Completa por qué el descubrimiento de Lutero estuvo en el centro de la Reforma.",
            texto: "Romanos 3:28 enseña que el hombre es justificado por la fe, sin las [[obras]] de la ley; y [[Lutero]] contó que Romanos 1:17 le abrió la [[puerta]] de la gracia.",
            distractores: ["promesas", "Calvino", "deuda"],
            errores: {
              promesas: "El hombre es justificado por fe sin las obras de la ley (Romanos 3:28).",
              Calvino: "Fue Lutero quien contó, en 1545, cómo Romanos 1:17 le abrió la puerta de la gracia; Calvino publicó su comentario a Romanos en 1540.",
              deuda: "Lutero contó que Romanos 1:17 le abrió la puerta de la gracia.",
            },
            apoyo: "en 1545 contó cómo Romanos 1:17 le abrió la puerta de la gracia; su descubrimiento estuvo en el centro de la Reforma",
            ref: "Romanos 3:28",
            explica: "Pablo lo resume así: «el hombre es justificado por fe sin las obras de la ley». En 1545 Lutero contó cómo Romanos 1:17 le abrió la puerta de la gracia, y su descubrimiento estuvo en el centro de la Reforma.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Según Romanos 8:16, ¿quién da testimonio a nuestro espíritu? Toca las palabras que lo dicen.",
            texto: "[[El Espíritu mismo]] da testimonio a nuestro espíritu, de que somos hijos de Dios",
            apoyo: "Wesley encontró la seguridad de ser hijo de Dios (Romanos 8:16)",
            ref: "Romanos 8:16",
            explica: "«El Espíritu mismo da testimonio a nuestro espíritu, de que somos hijos de Dios»: la seguridad viene de confiar en Cristo y del testimonio del Espíritu.",
          },
          {
            consigna: "Según Romanos 8:16, ¿de qué da testimonio el Espíritu a nuestro espíritu? Toca las palabras que lo dicen.",
            texto: "El Espíritu mismo da testimonio a nuestro espíritu, de que [[somos hijos de Dios]]",
            apoyo: "Paso 2, explicar el texto primero: el Espíritu da testimonio a nuestro espíritu de que somos hijos (Romanos 8:14-16)",
            ref: "Romanos 8:16",
            explica: "El Espíritu da testimonio a nuestro espíritu de que somos hijos de Dios: es la seguridad que Wesley recibió en 1738.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 5, aplicar: la seguridad no viene de un sentimiento que se fabrica, sino de confiar en Cristo y del testimonio del Espíritu",
            ref: "Romanos 8:14-16",
            situacion: "Vas a dar una enseñanza sobre la seguridad de la salvación en la reunión de jóvenes, y quieres usar la historia de Juan Wesley.",
            escenas: [
              {
                id: "e1",
                narra: "Estás preparando tu bosquejo.",
                pregunta: "¿Con qué empiezas?",
                opciones: [
                  { texto: "Explicas primero Romanos 8:16: el Espíritu da testimonio a nuestro espíritu.", valor: 2, explica: "El texto va primero: el Espíritu da testimonio a nuestro espíritu de que somos hijos.", siguiente: "e2" },
                  { texto: "Abres con la historia de Wesley y lees el texto al final, si queda algo de tiempo.", valor: 0, explica: "Primero se escoge el texto y se explica; después se cuenta la historia.", siguiente: "e1b" },
                  { texto: "Lees Romanos 8:16 de pasada y te concentras en lo que sintió Wesley aquella noche.", valor: 1, explica: "Leíste el texto, pero falta explicarlo primero, antes de contar la historia.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al ensayar, notas que la historia de Wesley ocupa casi toda tu enseñanza.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Reordenas: primero explicas el texto, y después cuentas la historia.", valor: 2, explica: "Así lo enseña la lección: primero se explica el texto, y después se cuenta la historia con sus datos ciertos.", siguiente: "e2" },
                  { texto: "La dejas así, porque una buena historia siempre convence más que un texto.", valor: 0, explica: "Primero se explica el texto: el Espíritu da testimonio a nuestro espíritu de que somos hijos; después viene la historia.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Llegas a la historia y quieres que les llegue a los jóvenes.",
                pregunta: "¿Cómo la cuentas?",
                opciones: [
                  { texto: "Con sus datos ciertos: Londres, 24 de mayo de 1738, el prefacio de Lutero.", valor: 2, explica: "Se cuenta la historia con sus datos ciertos: Wesley, Londres, 24 de mayo de 1738, el prefacio de Lutero a Romanos." },
                  { texto: "Le agregas detalles que no están en su diario, para que emocione más a todos.", valor: 0, explica: "Estas historias se cuentan sin adornos: tenemos sus propios relatos, como el diario de Wesley." },
                  { texto: "Dices que Wesley sintió algo muy especial, sin usar sus propias palabras.", valor: 1, explica: "Mejor usar sus propias palabras, sin adornarlas: sintió su corazón extrañamente ardiente." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, una joven te dice: Yo nunca sentí el corazón ardiente; ¿entonces no soy salva?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que la seguridad viene de confiar en Cristo y del testimonio del Espíritu.", valor: 2, explica: "La seguridad no viene de un sentimiento que se fabrica, sino de confiar en Cristo y del testimonio del Espíritu." },
                  { texto: "Que tiene que buscar ese mismo sentimiento hasta que por fin lo pueda sentir.", valor: 0, explica: "La seguridad no viene de un sentimiento que se fabrica." },
                  { texto: "Que hable después con un líder y que oren juntos, sin explicarle nada más ahora.", valor: 1, explica: "Invitar a orar y a hablar con un líder es bueno, pero antes conviene decirle de dónde viene la seguridad." },
                ],
              },
            ],
          },
          {
            apoyo: "Wesley encontró la seguridad de ser hijo de Dios (Romanos 8:16)",
            ref: "Romanos 8:16",
            situacion: "Un hermano de tu grupo de estudio bíblico vive con dudas: no está seguro de que Dios lo haya perdonado, y te pide ayuda después de la reunión.",
            escenas: [
              {
                id: "e1",
                narra: "Quieres abrirle la Biblia en el texto justo.",
                pregunta: "¿Qué texto escoges para hablarle de la seguridad?",
                opciones: [
                  { texto: "Romanos 8:16: el Espíritu da testimonio de que somos hijos de Dios.", valor: 2, explica: "Wesley encontró la seguridad de ser hijo de Dios en Romanos 8:16.", siguiente: "e2" },
                  { texto: "Romanos 3:28: «el hombre es justificado por fe sin las obras de la ley».", valor: 1, explica: "Es verdad, pero el texto que la lección une a la seguridad de ser hijo de Dios es Romanos 8:16.", siguiente: "e2" },
                  { texto: "Romanos 13:13-14, el texto que Agustín leyó en un jardín de Milán.", valor: 0, explica: "En ese texto Agustín encontró poder para dejar el pecado; la seguridad de ser hijo de Dios está en Romanos 8:16.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Al leer Romanos 13, él te dice: Esto me habla de dejar el pecado, pero lo que no tengo es paz.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Pasas a Romanos 8:16 y le explicas el testimonio del Espíritu.", valor: 2, explica: "El Espíritu mismo da testimonio a nuestro espíritu de que somos hijos de Dios.", siguiente: "e2" },
                  { texto: "Le dices que la paz le llegará cuando deje de pecar por completo.", valor: 0, explica: "La seguridad viene de confiar en Cristo y del testimonio del Espíritu, que da testimonio a nuestro espíritu de que somos hijos de Dios.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Le cuentas que Wesley, en 1738, pasó de la duda a la seguridad.",
                pregunta: "¿Cómo le cuentas lo que vivió Wesley?",
                opciones: [
                  { texto: "Con sus propias palabras: sintió su corazón extrañamente ardiente.", valor: 2, explica: "Se usan sus propias palabras, sin adornarlas: sintió su corazón extrañamente ardiente." },
                  { texto: "Diciendo que Wesley vio una luz del cielo y oyó una voz que lo llamaba.", valor: 0, explica: "Eso no está en su diario: estas historias se cuentan sin adornos." },
                  { texto: "Diciendo solo que Wesley tuvo una experiencia muy bonita una noche.", valor: 1, explica: "Mejor con sus datos ciertos y sus propias palabras: sintió su corazón extrañamente ardiente." },
                ],
              },
              {
                id: "e3",
                narra: "Él te dice: Entonces necesito sentir lo mismo que Wesley para estar seguro.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que la seguridad no se fabrica: viene de confiar en Cristo y del Espíritu.", valor: 2, explica: "La seguridad no viene de un sentimiento que se fabrica, sino de confiar en Cristo y del testimonio del Espíritu." },
                  { texto: "Que sí: sin ese ardor en el corazón nadie puede estar seguro de su salvación.", valor: 0, explica: "La seguridad no viene de un sentimiento que se fabrica." },
                  { texto: "Que ore y hable con un líder, aunque no le expliques de dónde viene la seguridad.", valor: 1, explica: "Orar y hablar con un líder ayuda, pero conviene decirle de dónde viene la seguridad: de confiar en Cristo y del testimonio del Espíritu." },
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
            apoyo: "Lutero encontró la justicia que Dios regala por la fe (Romanos 1:17; 3:28)",
            ref: "Romanos 3:28",
            clave: {
              id: "pr-biblicos-avanzados-1-4-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué Romanos 1:17 y 3:28 estuvieron en el centro de la Reforma?",
              ideas: [
                { id: "regala", peso: 50, texto: "Lutero entendió en Romanos 1:17 que la justicia de Dios es la que él regala por la fe.", formas: ["regal*", "como un regalo", "puerta de la gracia", "justicia por la fe", "justicia por fe"] },
                { id: "obras", peso: 50, negativa: true, texto: "Romanos 3:28 lo resume: el hombre es justificado por fe sin las obras de la ley.", formas: ["sin las obras", "sin obras", "no por las obras", "no por obras", "no por sus obras", "justificad* por la fe", "justificad* por fe", "solo por la fe", "solo por fe"] },
              ],
              errores: [
                { id: "por-obras", texto: "Romanos 3:28 dice que el hombre es justificado por fe, sin las obras de la ley.", formas: ["justificad* por (sus|nuestras) obras", "por (sus|nuestras) buenas obras", "las obras (nos|lo|los|te) (justifican|salvan)", "se gana (con|por) (las|sus) obras"], anula: "obras" },
              ],
              modelo: "Porque Lutero entendió en Romanos 1:17 que la justicia de Dios es la que él regala por la fe. Y Romanos 3:28 lo resume: el hombre es justificado por fe sin las obras de la ley.",
            },
          },
          {
            apoyo: "en 1545 contó cómo Romanos 1:17 le abrió la puerta de la gracia; su descubrimiento estuvo en el centro de la Reforma",
            ref: "Romanos 1:17",
            clave: {
              id: "pr-biblicos-avanzados-1-4-a7-2",
              tipo: "corta",
              pregunta: "En 1545 Lutero contó cómo un versículo le abrió la puerta de la gracia. ¿Qué versículo fue, qué entendió con él y cómo lo resume Pablo en Romanos 3:28?",
              ideas: [
                { id: "verso", peso: 30, texto: "Fue Romanos 1:17.", formas: ["romanos 1 17", "1 17"] },
                { id: "regala", peso: 40, texto: "Entendió que la justicia de Dios es la que él regala por la fe.", formas: ["regal*", "como un regalo", "justicia por la fe", "justicia por fe"] },
                { id: "obras", peso: 30, negativa: true, texto: "Pablo lo resume: el hombre es justificado por fe sin las obras de la ley.", formas: ["sin las obras", "sin obras", "no por las obras", "no por obras", "justificad* por la fe", "justificad* por fe", "solo por la fe", "solo por fe"] },
              ],
              errores: [
                { id: "por-obras", texto: "Romanos 3:28 dice que el hombre es justificado por fe, sin las obras de la ley.", formas: ["justificad* por (sus|nuestras) obras", "por (sus|nuestras) buenas obras", "las obras (nos|lo|los|te) (justifican|salvan)", "se gana (con|por) (las|sus) obras"], anula: "obras" },
              ],
              modelo: "Fue Romanos 1:17. Lutero entendió que la justicia de Dios es la que él regala por la fe, y Pablo lo resume en Romanos 3:28: el hombre es justificado por fe sin las obras de la ley.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Los grandes debates sobre Romanos
    "biblicos-avanzados-1-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué frase de Romanos 3:20 aceptan todos en el debate de las obras de la ley?", reverso: "Que por las obras de la ley nadie será justificado delante de Dios.", apoyo: "Todos aceptan esta frase; la pregunta es qué quiere decir Pablo con las obras de la ley" },
              { frente: "¿Qué dijo E. P. Sanders en 1977 sobre el judaísmo del siglo primero?", reverso: "Que no enseñaba ganar la salvación por obras, sino vivir dentro del pacto que Dios dio por gracia.", apoyo: "E. P. Sanders dijo en 1977 que el judaísmo del siglo primero no enseñaba ganar la salvación por obras, sino vivir dentro del pacto que Dios dio por gracia" },
              { frente: "Para James Dunn y N. T. Wright, ¿qué son sobre todo las obras de la ley?", reverso: "Las señales que separaban a los judíos de los gentiles: la circuncisión, las comidas y el sábado.", apoyo: "James Dunn y N. T. Wright añadieron que las obras de la ley son sobre todo las señales que separaban a los judíos de los gentiles, como la circuncisión, las comidas y el sábado" },
              { frente: "Para la lectura de la Reforma, ¿cuál era el problema con las obras de la ley?", reverso: "Querer ser justo por los propios méritos.", apoyo: "el problema es querer ser justo por los propios méritos (Romanos 4:4-5)" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿En qué tiene razón la nueva perspectiva, según muchos evangélicos?", reverso: "En que Pablo quiere unir a judíos y gentiles.", apoyo: "la nueva perspectiva tiene razón en que Pablo quiere unir a judíos y gentiles" },
              { frente: "¿Qué texto muestra que Pablo también rechaza confiar en las obras para ser justificado?", reverso: "Romanos 4:4-5.", apoyo: "Romanos 4:4-5 muestra que también rechaza confiar en las obras para ser justificado" },
              { frente: "¿Qué subraya la lectura de la Reforma?", reverso: "La gracia ante el pecado de cada persona.", apoyo: "La gracia ante el pecado de cada persona" },
              { frente: "Para la Reforma, ¿qué son las obras de la ley?", reverso: "Todo lo que la ley manda, hecho para ganar el favor de Dios.", apoyo: "Todo lo que la ley manda, hecho para ganar el favor de Dios" },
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
            consigna: "¿Lo dice la lectura de la Reforma o la nueva perspectiva? Lleva cada frase a su grupo.",
            grupos: ["La lectura de la Reforma", "La nueva perspectiva"],
            frases: [
              { texto: "Las obras de la ley son todo lo que la ley manda", grupo: 0 },
              { texto: "El problema es querer ser justo por los propios méritos", grupo: 0 },
              { texto: "Subraya la gracia ante el pecado de cada persona", grupo: 0 },
              { texto: "Las obras de la ley son señales que separaban a judíos y gentiles", grupo: 1 },
              { texto: "El problema era dejar fuera a los gentiles", grupo: 1 },
              { texto: "Subraya la unidad de judíos y gentiles en Cristo", grupo: 1 },
              { texto: "Comenzó con un libro de E. P. Sanders en 1977", grupo: 1 },
            ],
            apoyo: "Romanos ha provocado grandes debates: qué son las obras de la ley, entre la lectura de la Reforma y la nueva perspectiva de Sanders, Dunn y Wright (Romanos 3:20)",
            ref: "Romanos 3:20",
            explica: "Para la Reforma, las obras de la ley son todo lo que la ley manda, hecho para ganar el favor de Dios, y el problema es querer ser justo por los propios méritos. La nueva perspectiva, que abrió Sanders en 1977, ve en ellas las señales que separaban a judíos y gentiles, y subraya su unidad en Cristo.",
          },
          {
            consigna: "¿Qué lectura responde así: la de la Reforma o la nueva perspectiva? Lleva cada frase a su grupo.",
            grupos: ["La lectura de la Reforma", "La nueva perspectiva"],
            frases: [
              { texto: "La justificación es ser declarado justo ante Dios por la fe", grupo: 0 },
              { texto: "Lo que la ley manda, hecho para ganar el favor de Dios", grupo: 0 },
              { texto: "Pablo rechaza los propios méritos para ser justo", grupo: 0 },
              { texto: "La circuncisión, las comidas y el sábado", grupo: 1 },
              { texto: "Ser reconocido como parte del pueblo de Dios por la fe", grupo: 1 },
              { texto: "El judaísmo vivía en el pacto que Dios dio por gracia", grupo: 1 },
              { texto: "La defienden James Dunn y N. T. Wright", grupo: 1 },
            ],
            apoyo: "James Dunn y N. T. Wright añadieron que las obras de la ley son sobre todo las señales que separaban a los judíos de los gentiles",
            ref: "Romanos 4:4-5",
            explica: "La Reforma ve en la justificación ser declarado justo ante Dios por la fe, y en las obras de la ley lo que la ley manda, hecho para ganar el favor de Dios. La nueva perspectiva habla del pacto dado por gracia, de señales como la circuncisión, las comidas y el sábado, y de ser reconocido como parte del pueblo de Dios.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un alumno de tu clase de Romanos te dice: Leí que Pablo solo rechazaba las señales judías, como la circuncisión; entonces confiar en mis obras no es ningún problema.",
            pregunta: "¿Qué le respondes, con la respuesta de muchos evangélicos?",
            opciones: [
              { texto: "Que Pablo une a judíos y gentiles, y también rechaza confiar en las obras.", bien: true, explica: "La nueva perspectiva tiene razón en que Pablo quiere unir a judíos y gentiles, pero Romanos 4:4-5 muestra que también rechaza confiar en las obras para ser justificado." },
              { texto: "Que tiene razón: desde Sanders ya nadie piensa que Pablo hable de las obras.", explica: "Romanos 4:4-5 muestra que Pablo también rechaza confiar en las obras para ser justificado." },
              { texto: "Que la nueva perspectiva es un engaño y no acierta en nada de lo que dice.", explica: "Muchos evangélicos reconocen que tiene razón en algo: Pablo quiere unir a judíos y gentiles." },
              { texto: "Que las obras de la ley eran solo las comidas, y por eso hoy no importan nada.", explica: "Pablo también rechaza confiar en las obras para ser justificado (Romanos 4:4-5)." },
            ],
            apoyo: "La respuesta de muchos evangélicos: la nueva perspectiva tiene razón en que Pablo quiere unir a judíos y gentiles, pero Romanos 4:4-5 muestra que también rechaza confiar en las obras para ser justificado",
            ref: "Romanos 4:4-5",
            explica: "Muchos evangélicos responden que la nueva perspectiva tiene razón en que Pablo quiere unir a judíos y gentiles, pero que Romanos 4:4-5 muestra que también rechaza confiar en las obras para ser justificado.",
          },
          {
            caso: "Una hermana que estudia contigo te dice: Un amigo dice que la nueva perspectiva no tiene nada bueno, y otro dice que corrige todo lo que enseñó la Reforma. ¿Quién tiene la razón?",
            pregunta: "¿Qué le respondes, según la lección?",
            opciones: [
              { texto: "Que acierta en la unidad, pero Pablo también rechaza confiar en las obras.", bien: true, explica: "Es la respuesta de muchos evangélicos: tiene razón en que Pablo quiere unir a judíos y gentiles, pero Romanos 4:4-5 muestra que también rechaza confiar en las obras." },
              { texto: "Que el segundo tiene razón: Pablo nunca habló de confiar en los propios méritos.", explica: "Romanos 4:4-5 muestra que Pablo rechaza confiar en las obras para ser justificado." },
              { texto: "Que el primero tiene razón: Pablo nunca quiso unir a judíos y gentiles en Cristo.", explica: "En eso la nueva perspectiva tiene razón: Pablo quiere unir a judíos y gentiles." },
              { texto: "Que nadie puede saber nada de ese debate, y por eso no vale la pena estudiarlo.", explica: "Un maestro maduro conoce las posturas, las presenta con justicia y se queda con lo que la Biblia afirma con claridad." },
            ],
            apoyo: "la nueva perspectiva tiene razón en que Pablo quiere unir a judíos y gentiles, pero Romanos 4:4-5 muestra que también rechaza confiar en las obras para ser justificado",
            ref: "Romanos 4:4-5",
            explica: "Muchos evangélicos responden que la nueva perspectiva tiene razón en que Pablo quiere unir a judíos y gentiles, pero no en todo: Romanos 4:4-5 muestra que también rechaza confiar en las obras para ser justificado.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre las lecturas de Romanos 7 tiene un error. Tócala.",
            frases: [
              "Agustín en sus últimos años, Lutero y Calvino leyeron en Romanos 7 al creyente que lucha.",
              "Juan Wesley y muchos intérpretes de hoy ven en Romanos 7 al hombre bajo la ley.",
              "Las dos lecturas dicen que la victoria viene de la fuerza propia.",
              "El hombre bajo la ley todavía no tiene la victoria de Romanos 8.",
            ],
            malo: 2,
            correccion: "Las dos lecturas coinciden en que la victoria no viene de la fuerza propia, sino de Cristo y del Espíritu.",
            apoyo: "En lo que coinciden: la victoria no viene de la fuerza propia, sino de Cristo y del Espíritu (Romanos 7:25; 8:1-4)",
            ref: "Romanos 7:24-25",
            explica: "Unos leen en Romanos 7 al creyente que lucha y otros al hombre bajo la ley, pero coinciden en que la victoria no viene de la fuerza propia, sino de Cristo y del Espíritu.",
          },
          {
            consigna: "Una de estas frases sobre Romanos 11 y todo Israel tiene un error. Tócala.",
            frases: [
              "Pablo habla de un misterio: a Israel le ha acontecido endurecimiento en parte.",
              "El endurecimiento de Israel es total y para siempre.",
              "Unos piensan que todo Israel es una gran conversión futura del pueblo judío.",
              "Otros piensan en todos los judíos escogidos a lo largo de la historia.",
            ],
            malo: 1,
            correccion: "El endurecimiento es en parte y por un tiempo.",
            apoyo: "El endurecimiento es en parte y por un tiempo",
            ref: "Romanos 11:25-26",
            explica: "Pablo habla de un endurecimiento en parte, «hasta que haya entrado la plenitud de los gentiles»: es en parte y por un tiempo. Sobre el todo Israel de Romanos 11:26 hay varias lecturas: una gran conversión futura, todo el pueblo de Dios o todos los judíos escogidos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre las lecturas de Romanos 7: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Unos leen en Romanos 7 al creyente que ama la ley de Dios, pero todavía siente el pecado.", verdad: true, explica: "Así lo leyeron Agustín en sus últimos años, Lutero y Calvino: al cristiano que ama la ley de Dios pero todavía siente el pecado.", apoyo: "Agustín en sus últimos años, Lutero y Calvino leyeron aquí al cristiano, que ama la ley de Dios pero todavía siente el pecado (Romanos 7:22-23)" },
              { texto: "Otros ven en Romanos 7 al que trata de agradar a Dios con la ley y sin el Espíritu.", verdad: true, explica: "Así lo ven muchos padres griegos, Juan Wesley y muchos intérpretes de hoy: el hombre bajo la ley, que todavía no tiene la victoria de Romanos 8.", apoyo: "muchos padres griegos, Juan Wesley y muchos intérpretes de hoy ven al que trata de agradar a Dios con la ley y sin el Espíritu" },
              { texto: "Juan Wesley leía en Romanos 7 al cristiano maduro que ya venció al pecado.", verdad: false, explica: "Wesley está entre los que ven en Romanos 7 al hombre bajo la ley, que trata de agradar a Dios sin el Espíritu.", apoyo: "El hombre bajo la ley: muchos padres griegos, Juan Wesley y muchos intérpretes de hoy ven al que trata de agradar a Dios con la ley y sin el Espíritu" },
            ],
          },
          {
            consigna: "Sobre Romanos 9 a 11: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Todos coinciden en que Dios es fiel a sus promesas.", verdad: true, explica: "En eso coinciden: Dios es fiel a sus promesas, la salvación es por su misericordia y todos deben oír el evangelio.", apoyo: "En lo que coinciden: Dios es fiel a sus promesas, la salvación es por su misericordia y todos deben oír el evangelio (Romanos 9:16; 10:13-14; 11:29)" },
              { texto: "Todos coinciden en que solo algunos pueblos deben oír el evangelio.", verdad: false, explica: "Coinciden en lo contrario: todos deben oír el evangelio (Romanos 10:13-14).", apoyo: "En lo que coinciden: Dios es fiel a sus promesas, la salvación es por su misericordia y todos deben oír el evangelio (Romanos 9:16; 10:13-14; 11:29)" },
              { texto: "Calvino leía el todo Israel de Romanos 11:26 como todo el pueblo de Dios, judíos y gentiles.", verdad: true, explica: "Es una de las lecturas: unos piensan en una gran conversión futura; otros, como Calvino, en todo el pueblo de Dios; y otros, en todos los judíos escogidos.", apoyo: "otros, como Calvino, en todo el pueblo de Dios, judíos y gentiles" },
              { texto: "Sobre el todo Israel de Romanos 11:26 hay una sola lectura, que nadie discute.", verdad: false, explica: "Hay varias lecturas: una gran conversión futura del pueblo judío, todo el pueblo de Dios o todos los judíos escogidos a lo largo de la historia.", apoyo: "Todo Israel: unos piensan en una gran conversión futura del pueblo judío; otros, como Calvino, en todo el pueblo de Dios, judíos y gentiles; y otros, en todos los judíos escogidos a lo largo de la historia" },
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
            apoyo: "En un debate, primero di lo que todos afirman, después presenta cada postura con sus mejores razones y termina en lo que la Biblia afirma con claridad",
            ref: "Romanos 3:20",
            situacion: "Eres maestro de la clase de Romanos en tu iglesia. Hoy toca el debate sobre las obras de la ley, y varios alumnos ya llegaron con su opinión.",
            escenas: [
              {
                id: "e1",
                narra: "Empiezas la clase.",
                pregunta: "¿Por dónde empiezas?",
                opciones: [
                  { texto: "Por lo que todos afirman: nadie es justificado por las obras de la ley.", valor: 2, explica: "Se empieza por lo que todos afirman: nadie es justificado por las obras de la ley (Romanos 3:20).", siguiente: "e2" },
                  { texto: "Por decir cuál de las dos lecturas es la verdadera, para no perder tiempo.", valor: 0, explica: "Primero se dice lo que todos afirman; después se presenta cada postura con sus mejores razones.", siguiente: "e1b" },
                  { texto: "Por presentar la nueva perspectiva, que es la más reciente de las dos lecturas.", valor: 1, explica: "Presentarla está bien, pero antes se dice lo que todos afirman: nadie es justificado por las obras de la ley.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Dos alumnos se molestan y empiezan a discutir entre ellos en voz alta.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vuelves al principio: lo que todos aceptan de Romanos 3:20.", valor: 2, explica: "Todos aceptan que por las obras de la ley ningún ser humano será justificado; la pregunta es qué quiere decir Pablo con las obras de la ley.", siguiente: "e2" },
                  { texto: "Dejas que discutan, porque así se verá quién sabe más de Romanos.", valor: 0, explica: "Un debate se presenta con respeto, sin dividir a la clase.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ahora presentas la nueva perspectiva, que tú no compartes del todo.",
                pregunta: "¿Cómo la presentas?",
                opciones: [
                  { texto: "Con sus mejores razones y textos, como la presentaría uno que la defiende.", valor: 2, explica: "Un buen maestro puede explicar una postura que no comparte tan bien que sus defensores estarían de acuerdo." },
                  { texto: "Con alguna broma sobre Sanders, para que la clase vea que está muy equivocado.", valor: 0, explica: "Cada postura se presenta con sus mejores razones, sin burlarse de nadie." },
                  { texto: "Con un resumen muy corto, porque al fin y al cabo no es la lectura que tú tienes.", valor: 1, explica: "Se presenta, pero sin justicia: cada postura merece sus mejores razones y sus textos." },
                ],
              },
              {
                id: "e3",
                narra: "Ya presentaste las dos lecturas.",
                pregunta: "¿Cómo terminas la clase?",
                opciones: [
                  { texto: "Muestras en qué acierta cada una y terminas en lo que la Biblia dice con claridad.", valor: 2, explica: "Se muestra en qué tiene razón cada una y qué textos le cuestan, y se termina en lo que la Biblia dice con claridad." },
                  { texto: "Pides que voten qué lectura les gustó más y declaras ganadora a la que más votos saque.", valor: 0, explica: "Un debate no se cierra por votos: se termina en lo que la Biblia dice con claridad." },
                  { texto: "Terminas sin ninguna conclusión, para que cada uno se quede con lo que ya pensaba.", valor: 1, explica: "Presentar las dos está bien, pero falta terminar en lo que la Biblia dice con claridad." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 3, presentar la segunda de la misma manera, sin burlarte de nadie",
            ref: "Romanos 7:24-25",
            situacion: "Diriges un grupo de estudio bíblico en una casa. Leen Romanos 7, y una hermana dice que ese capítulo habla de ella; un hermano le responde que entonces no es creyente.",
            escenas: [
              {
                id: "e1",
                narra: "La hermana se queda callada, y el grupo se pone tenso.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Empiezas por lo que todos afirman: la victoria viene de Cristo y del Espíritu.", valor: 2, explica: "Las dos lecturas coinciden en que la victoria no viene de la fuerza propia, sino de Cristo y del Espíritu.", siguiente: "e2" },
                  { texto: "Le das la razón al hermano, para que la hermana revise si de veras es creyente.", valor: 0, explica: "Hay dos lecturas de Romanos 7: unos ven ahí al creyente que todavía lucha con el pecado.", siguiente: "e1b" },
                  { texto: "Cambias de tema para que no discutan, y dejas Romanos 7 para otro día.", valor: 1, explica: "Evitas la pelea, pero un maestro maduro conoce las posturas y las presenta con justicia.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La hermana empieza a llorar y dice que ya no sabe si es salva.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le recuerdas lo que todos afirman: la victoria no viene de la fuerza propia.", valor: 2, explica: "En eso coinciden las dos lecturas: la victoria no viene de la fuerza propia, sino de Cristo y del Espíritu.", siguiente: "e2" },
                  { texto: "Le dices que eso tendrá que resolverlo ella sola, con Dios, cuando esté en su casa.", valor: 0, explica: "El maestro presenta las posturas con justicia y se queda con lo que la Biblia afirma con claridad.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ahora quieres mostrar las dos lecturas de Romanos 7.",
                pregunta: "¿Cómo las presentas?",
                opciones: [
                  { texto: "Las dos con sus mejores razones: el creyente que lucha y el hombre bajo la ley.", valor: 2, explica: "Cada postura se presenta con sus mejores razones y sus textos, sin burlarse de nadie." },
                  { texto: "Solo la lectura que tú prefieres, y te burlas un poco de la otra para que quede claro.", valor: 0, explica: "Las dos se presentan de la misma manera, sin burlarte de nadie." },
                  { texto: "Las dos, pero la que no compartes la cuentas tan rápido que casi nadie la entiende.", valor: 1, explica: "Un buen maestro puede explicar una postura que no comparte tan bien que sus defensores estarían de acuerdo." },
                ],
              },
              {
                id: "e3",
                narra: "Antes de orar, el hermano pregunta qué deben llevarse a la vida.",
                pregunta: "¿Con qué cierras?",
                opciones: [
                  { texto: "Con lo claro: la victoria no viene de la fuerza propia, sino de Cristo.", valor: 2, explica: "Se termina en lo que la Biblia dice con claridad: la victoria viene de Cristo y del Espíritu (Romanos 7:25; 8:1-4)." },
                  { texto: "Con la orden de que nadie vuelva a hablar de Romanos 7 en este grupo nunca más.", valor: 0, explica: "Los debates se estudian con humildad; no se prohíben." },
                  { texto: "Con una oración, sin decir nada más sobre el capítulo que acaban de leer.", valor: 1, explica: "Orar está bien, pero conviene terminar en lo que la Biblia dice con claridad y aplicarlo a la vida." },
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
            apoyo: "En un debate, primero di lo que todos afirman, después presenta cada postura con sus mejores razones y termina en lo que la Biblia afirma con claridad",
            ref: "Romanos 3:20",
            clave: {
              id: "pr-biblicos-avanzados-1-5-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo presentas en tu clase un debate sobre Romanos sin dividir al grupo?",
              ideas: [
                { id: "todos", peso: 35, texto: "Empiezo por lo que todos afirman.", formas: ["lo que todos (afirman|aceptan|creen|dicen)", "todos (afirman|aceptan|coinciden)", "en lo que coinciden", "lo que (tienen|hay) en comun", "en comun"] },
                { id: "posturas", peso: 35, texto: "Presento cada postura con sus mejores razones y sus textos, sin burlarme de nadie.", formas: ["mejores razones", "cada postura", "las dos posturas", "ambas posturas", "sin burl*", "sus textos", "(postura*|lectura*) con (respeto|justicia)"] },
                { id: "biblia", peso: 30, texto: "Termino en lo que la Biblia dice con claridad.", formas: ["biblia (dice|afirma|ensena) con claridad", "lo que (dice|afirma|ensena) la biblia", "lo que la biblia (dice|afirma|ensena)"] },
              ],
              modelo: "Empiezo por lo que todos afirman. Después presento cada postura con sus mejores razones y sus textos, sin burlarme de nadie, y termino en lo que la Biblia dice con claridad.",
            },
          },
          {
            apoyo: "Un buen maestro puede explicar una postura que no comparte tan bien que sus defensores estarían de acuerdo",
            clave: {
              id: "pr-biblicos-avanzados-1-5-a7-2",
              tipo: "corta",
              pregunta: "Un alumno te pregunta por qué presentas también la postura que tú no compartes. ¿Qué le respondes?",
              ideas: [
                { id: "justa", peso: 50, texto: "Un buen maestro puede explicar una postura que no comparte tan bien que sus defensores estarían de acuerdo.", formas: ["sus defensores", "estarian de acuerdo", "de manera justa", "con justicia", "mejores razones", "explic* bien (una|la|esa) postura"] },
                { id: "claro", peso: 50, texto: "Estudio los debates con humildad y me quedo firme en lo que la Biblia dice con claridad.", formas: ["con humildad", "humilde*", "firme en lo que", "me quedo firme", "lo que la biblia (dice|afirma|ensena)", "biblia (dice|afirma) con claridad"] },
              ],
              modelo: "Porque un buen maestro puede explicar una postura que no comparte tan bien que sus defensores estarían de acuerdo. Estudio los debates con humildad y me quedo firme en lo que la Biblia dice con claridad.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Romanos en la iglesia de hoy
    "biblicos-avanzados-1-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Termina Romanos en la doctrina?", reverso: "No: después de once capítulos sobre la gracia, Pablo pide una vida entregada.", apoyo: "Después de once capítulos sobre la gracia de Dios, Pablo pide una vida entregada" },
              { frente: "¿En qué se vuelve la doctrina de los capítulos 1 al 11?", reverso: "En adoración en la vida diaria: el cuerpo, la mente y las decisiones.", apoyo: "La doctrina de los capítulos 1 al 11 se vuelve adoración en la vida diaria: el cuerpo, la mente y las decisiones" },
              { frente: "¿Por qué motivo ruega Pablo que presentemos el cuerpo en sacrificio vivo?", reverso: "Por las misericordias de Dios.", apoyo: "por las misericordias de Dios presentamos el cuerpo en sacrificio vivo y renovamos la mente (Romanos 12:1-2)" },
              { frente: "¿Cuál es la medida para recibir a los hermanos?", reverso: "Cristo: él nos recibió cuando no lo merecíamos.", apoyo: "La medida es Cristo: él nos recibió cuando no lo merecíamos" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué problema muy actual trata buena parte de la carta?", reverso: "Cómo pueden vivir juntos creyentes de culturas, costumbres y opiniones distintas.", apoyo: "Y buena parte de la carta trata un problema muy actual: cómo pueden vivir juntos en una iglesia creyentes de culturas, costumbres y opiniones distintas" },
              { frente: "¿Cómo sirve una iglesia de Romanos?", reverso: "Con sus dones, cada uno según la gracia que recibió.", apoyo: "Sirve con sus dones, cada uno según la gracia que recibió (Romanos 12:6-8)" },
              { frente: "¿Qué es lo único que una iglesia de Romanos le debe a todos?", reverso: "El amor: no debe a nadie nada, sino el amor.", apoyo: "Respeta a las autoridades y no debe a nadie nada, sino el amor (Romanos 13:1, 8)" },
              { frente: "¿Adónde quería llegar Pablo con el evangelio?", reverso: "A España, donde Cristo no había sido nombrado.", apoyo: "Sigue en la misión: Pablo quería llegar a España, donde Cristo no había sido nombrado (Romanos 15:20, 24)" },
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
            consigna: "Completa cómo la doctrina de Romanos se vuelve adoración.",
            texto: "Por las misericordias de Dios presentamos el [[cuerpo]] en sacrificio [[vivo]] y renovamos la [[mente]].",
            distractores: ["dinero", "muerto", "ropa"],
            errores: {
              dinero: "Pablo ruega que presentemos el cuerpo en sacrificio vivo: la adoración abarca el cuerpo.",
              muerto: "Pablo pide un sacrificio vivo: la vida diaria entregada.",
              ropa: "Se renueva la mente: la doctrina se vuelve adoración en el cuerpo, la mente y las decisiones.",
            },
            apoyo: "Romanos lleva de la doctrina a la vida: por las misericordias de Dios presentamos el cuerpo en sacrificio vivo y renovamos la mente (Romanos 12:1-2)",
            ref: "Romanos 12:1-2",
            explica: "Por las misericordias de Dios presentamos el cuerpo en sacrificio vivo y renovamos la mente: la doctrina de los capítulos 1 al 11 se vuelve adoración en la vida diaria.",
          },
          {
            consigna: "Completa en qué se vuelve la doctrina de los capítulos 1 al 11.",
            texto: "La doctrina de los capítulos 1 al 11 se vuelve [[adoración]]: después de once capítulos sobre la [[gracia]] de Dios, Pablo pide una vida [[entregada]].",
            distractores: ["discusión", "fama", "cómoda"],
            errores: {
              fama: "Son once capítulos sobre la gracia de Dios.",
              "cómoda": "Pablo pide una vida entregada: presentar el cuerpo en sacrificio vivo.",
              "discusión": "La doctrina se vuelve adoración en la vida diaria.",
            },
            apoyo: "Después de once capítulos sobre la gracia de Dios, Pablo pide una vida entregada",
            ref: "Romanos 12:1",
            explica: "Romanos no termina en la doctrina: después de once capítulos sobre la gracia de Dios, Pablo pide una vida entregada, y la doctrina se vuelve adoración en la vida diaria: el cuerpo, la mente y las decisiones.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es algo esencial o algo discutible, según la lección? Lleva cada frase a su grupo.",
            grupos: ["Esencial: con firmeza", "Discutible: con libertad y amor"],
            frases: [
              { texto: "Que Cristo murió y resucitó", grupo: 0 },
              { texto: "La salvación por gracia", grupo: 0 },
              { texto: "La vida santa", grupo: 0 },
              { texto: "Qué se come", grupo: 1 },
              { texto: "Qué días se guardan", grupo: 1 },
              { texto: "El estilo de la música", grupo: 1 },
              { texto: "Las comidas de cada país", grupo: 1 },
              { texto: "La manera de celebrar", grupo: 1 },
            ],
            apoyo: "En lo esencial, firmeza; en lo discutible, libertad y amor; en todo, cuidar la conciencia del hermano (Romanos 14:15)",
            ref: "Romanos 14:5-6",
            explica: "Lo esencial es que Cristo murió y resucitó, la salvación por gracia y la vida santa; lo discutible, qué se come, qué días se guardan, el estilo de la música, las comidas de cada país o la manera de celebrar. En lo esencial, firmeza; en lo discutible, libertad y amor.",
          },
          {
            consigna: "¿Se responde con firmeza o con libertad y amor? Lleva cada frase a su grupo.",
            grupos: ["Se responde con firmeza", "Se responde con libertad y amor"],
            frases: [
              { texto: "Alguien enseña que Cristo no resucitó", grupo: 0 },
              { texto: "Alguien enseña que la salvación se gana con obras", grupo: 0 },
              { texto: "Un hermano defiende un pecado claro que la Biblia condena", grupo: 0, explica: "Romanos 14 no habla del pecado claro, que la Biblia condena, sino de asuntos de conciencia." },
              { texto: "Una familia guarda costumbres para el domingo y otra no", grupo: 1 },
              { texto: "Unos prefieren un estilo de música y otros otro", grupo: 1 },
              { texto: "Cada familia trae a la iglesia las comidas de su país", grupo: 1 },
              { texto: "Unos celebran de una manera y otros de otra", grupo: 1 },
            ],
            apoyo: "Romanos 14 no habla del pecado claro, que la Biblia condena, sino de asuntos de conciencia",
            ref: "Romanos 14:1",
            explica: "En lo esencial (la resurrección, la salvación por gracia, la vida santa) se responde con firmeza; en lo discutible, como las costumbres del domingo, la música o las comidas, con libertad y amor. Romanos 14 no sirve para dejar pasar el pecado claro.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 2, distinguir si el asunto es esencial o de conciencia: cada uno esté plenamente convencido en su propia mente (Romanos 14:5)",
            ref: "Romanos 14:1-13",
            titulo: "Dos familias que se critican",
            relato: [
              "Diriges el grupo de estudio bíblico de los matrimonios. Una familia llegada de un país guarda con cuidado ciertas costumbres para el domingo; otra, llegada de otro país, no las guarda.",
              "Empiezan a criticarse en los pasillos, y una de ellas te dice: Ellos no guardan lo que nosotros guardamos; deberías corregirlos.",
              "Quieres ayudarles con Romanos 14 y 15.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Oro y escucho a cada familia por separado, sin tomar partido.", bien: true, explica: "El primer paso es orar y escuchar a cada familia por separado, sin tomar partido." },
                  { texto: "Corrijo delante del grupo a la familia que no guarda las costumbres.", explica: "Antes de nada se ora y se escucha a cada familia por separado, sin tomar partido." },
                  { texto: "Les pido que dejen de venir al grupo hasta que se pongan de acuerdo.", explica: "La meta es que se reciban unos a otros, no apartarlas." },
                ],
                apoyo: "Paso 1, orar y escuchar a cada familia por separado, sin tomar partido",
                explica: "Se ora y se escucha a cada familia por separado, sin tomar partido.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué tienes que distinguir antes de aconsejarles?",
                opciones: [
                  { texto: "Si el asunto es esencial o es de conciencia.", bien: true, explica: "Se distingue si el asunto es esencial o de conciencia: cada uno esté plenamente convencido en su propia mente." },
                  { texto: "Cuál de los dos países tiene las costumbres más bonitas.", explica: "No se trata de qué costumbre es más bonita, sino de si el asunto es esencial o de conciencia." },
                  { texto: "Cuál de las dos familias lleva más años en la iglesia.", explica: "Lo que se distingue es si el asunto es esencial o de conciencia." },
                ],
                apoyo: "Paso 2, distinguir si el asunto es esencial o de conciencia: cada uno esté plenamente convencido en su propia mente (Romanos 14:5)",
                explica: "Las costumbres para el domingo son un asunto de conciencia: cada uno esté plenamente convencido en su propia mente.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya leyeron juntos Romanos 14:1-13 y 15:7. ¿Qué les pides a las dos familias?",
                opciones: [
                  { texto: "Que ninguna menosprecie ni juzgue a la otra.", bien: true, explica: "Se pide a cada uno que no menosprecie ni juzgue al otro (Romanos 14:3)." },
                  { texto: "Que las dos guarden las mismas costumbres desde ahora.", explica: "Pablo no pide que todos piensen igual en esas cosas, sino que se reciban." },
                  { texto: "Que sigan con sus críticas, pero sin que nadie se entere.", explica: "Se pide que no se menosprecien ni se juzguen, ni en público ni en privado." },
                ],
                apoyo: "Paso 4, pedir a cada uno que no menosprecie ni juzgue al otro (Romanos 14:3)",
                explica: "Pablo no pide que todos piensen igual en esas cosas, sino que se reciban y no se juzguen.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, darles una tarea en común, como servir en el mismo equipo, para que se reciban como Cristo los recibió",
                clave: {
                  id: "pr-biblicos-avanzados-1-6-a4-1",
                  tipo: "corta",
                  pregunta: "¿Qué harás para que las dos familias se reciban como Cristo las recibió?",
                  ideas: [
                    { id: "paz", peso: 50, texto: "Buscar juntos lo que contribuye a la paz y a la mutua edificación.", formas: ["la paz", "mutua edificacion", "edific*", "contribuye a la paz"] },
                    { id: "tarea", peso: 50, texto: "Darles una tarea en común, como servir en el mismo equipo.", formas: ["tarea en comun", "una tarea", "mismo equipo", "servir juntos", "sirvan juntos", "trabajar juntos", "trabajen juntos", "en comun"] },
                  ],
                  modelo: "Buscaré con ellas lo que contribuye a la paz y a la mutua edificación. Y les daré una tarea en común, como servir en el mismo equipo, para que se reciban como Cristo las recibió.",
                },
              },
            ],
          },
          {
            apoyo: "En una iglesia hispana de hoy pueden ser discutibles el estilo de la música, las comidas de cada país o la manera de celebrar; el evangelio no lo es",
            ref: "Romanos 15:7",
            titulo: "La música de las reuniones",
            relato: [
              "Eres maestro de una clase de Biblia en una iglesia hispana con hermanos de muchos países.",
              "Los mayores se quejan del estilo de música que usan los jóvenes en sus reuniones, y los jóvenes dicen que los mayores están atrasados.",
              "El pastor te pide que estudies con ellos Romanos 14 y 15.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Según la lección, ¿qué clase de asunto es el estilo de la música?",
                opciones: [
                  { texto: "Un asunto discutible, en el que hay libertad y amor.", bien: true, explica: "En una iglesia hispana de hoy puede ser discutible el estilo de la música; el evangelio no lo es." },
                  { texto: "Un asunto esencial, tan firme como la salvación por gracia.", explica: "Lo esencial es que Cristo murió y resucitó, la salvación por gracia y la vida santa." },
                  { texto: "Un pecado claro que la Biblia condena en muchos lugares.", explica: "El estilo de la música es un asunto discutible, no un pecado claro." },
                ],
                apoyo: "En una iglesia hispana de hoy pueden ser discutibles el estilo de la música, las comidas de cada país o la manera de celebrar; el evangelio no lo es",
                explica: "En lo discutible hay libertad y amor; en lo esencial, firmeza.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué cuidas en todo, según Romanos 14:15?",
                opciones: [
                  { texto: "La conciencia del hermano.", bien: true, explica: "En todo se cuida la conciencia del hermano (Romanos 14:15)." },
                  { texto: "Que gane el grupo que tenga más miembros en la iglesia.", explica: "No se trata de ganar: en todo se cuida la conciencia del hermano." },
                  { texto: "Que nadie vuelva a hablar nunca más de la música.", explica: "No se trata de callar el tema, sino de cuidar la conciencia del hermano." },
                ],
                apoyo: "En lo esencial, firmeza; en lo discutible, libertad y amor; en todo, cuidar la conciencia del hermano (Romanos 14:15)",
                explica: "En lo esencial, firmeza; en lo discutible, libertad y amor; en todo, cuidar la conciencia del hermano.",
              },
              {
                tipo: "situacion",
                pregunta: "Un joven dice: Entonces, con Romanos 14, cada uno puede hacer lo que quiera, aunque la Biblia lo condene. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que Romanos 14 habla de asuntos de conciencia, no del pecado claro.", bien: true, explica: "Romanos 14 no habla del pecado claro, que la Biblia condena, sino de asuntos de conciencia." },
                  { texto: "Que sí: por amor, Romanos 14 deja pasar cualquier cosa que hagamos.", explica: "Este capítulo no se usa para dejar pasar el pecado." },
                  { texto: "Que mejor no lean Romanos 14, porque a los jóvenes los confunde mucho.", explica: "Romanos 14 se lee bien cuando se distingue el pecado claro de los asuntos de conciencia." },
                ],
                apoyo: "No uses este capítulo para dejar pasar el pecado ni para imponer tus costumbres a los demás",
                explica: "Romanos 14 no sirve para dejar pasar el pecado ni para imponer las propias costumbres a los demás.",
              },
              {
                tipo: "explica",
                apoyo: "Recibo al hermano distinto como Cristo me recibió a mí",
                clave: {
                  id: "pr-biblicos-avanzados-1-6-a4-2",
                  tipo: "corta",
                  pregunta: "¿Qué les dices a los mayores y a los jóvenes para cerrar el estudio?",
                  ideas: [
                    { id: "recibir", peso: 50, texto: "Que se reciban unos a otros como Cristo nos recibió.", formas: ["recib* unos a otros", "se reciban", "recibirse", "como cristo nos recibio", "como cristo (los|nos) recibio", "acept* unos a otros"] },
                    { id: "libertad", peso: 50, texto: "Que en lo discutible haya libertad y amor, sin imponer las propias costumbres ni juzgarse.", formas: ["libertad y amor", "con libertad", "sin imponer", "no impon*", "sin juzgar*", "no (se|nos) juzg*", "no juzg*", "discutible"] },
                  ],
                  errores: [
                    { id: "imponer", texto: "Romanos 14 no se usa para imponer las propias costumbres a los demás.", formas: ["impong* (su|sus|nuestro|nuestros) (estilo|costumbres|musica)", "que todos (canten|usen|sigan) (la|el|su|sus) (musica|estilo)"], anula: "libertad" },
                  ],
                  modelo: "Les diría que se reciban unos a otros como Cristo nos recibió. En lo discutible, como el estilo de la música, hay libertad y amor: nadie impone sus costumbres ni juzga al otro.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Vas a estudiar Romanos con tu grupo pequeño. Ordena estos temas como van en el plan de la lección, del primero al último.",
            pasos: [
              "El evangelio y la justicia de Dios",
              "Todos pecaron",
              "Justificados por la fe, como Abraham",
              "La vida nueva en el Espíritu",
              "Israel y la fidelidad de Dios",
              "Recibirse unos a otros y la misión",
            ],
            apoyo: "Un plan para estudiar Romanos en ocho reuniones",
            explica: "El plan sigue la carta: el evangelio y la justicia de Dios (1:1-17), todos pecaron (1:18 a 3:20), justificados por la fe (3:21 a 4:25), la vida nueva en el Espíritu (6 a 8), Israel y la fidelidad de Dios (9 a 11) y recibirse unos a otros y la misión (14 a 16).",
          },
          {
            consigna: "Ordena estas reuniones del plan para estudiar Romanos, de la primera a la última.",
            pasos: [
              "Todos pecaron",
              "Adán y Cristo, y la paz con Dios",
              "La vida nueva en el Espíritu",
              "Israel y la fidelidad de Dios",
              "La vida transformada",
              "Recibirse unos a otros y la misión",
            ],
            apoyo: "8. Romanos 14 a 16: recibirse unos a otros y la misión",
            explica: "Todos pecaron (1:18 a 3:20); Adán y Cristo, y la paz con Dios (5); la vida nueva en el Espíritu (6 a 8); Israel y la fidelidad de Dios (9 a 11); la vida transformada (12 y 13); y recibirse unos a otros y la misión (14 a 16).",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada rasgo de una iglesia de Romanos con lo que hace.",
            pares: [
              ["Adora con todo", "Entrega el cuerpo y renueva la mente"],
              ["Sirve con sus dones", "Cada uno según la gracia que recibió"],
              ["Ama sin fingir", "Bendice al que la persigue"],
              ["Recibe al hermano distinto", "No lo juzga en lo que no es esencial"],
              ["Sigue en la misión", "Quiere llegar donde Cristo no ha sido nombrado"],
            ],
            apoyo: "Una iglesia de Romanos sirve con sus dones, ama, respeta a las autoridades, sigue en la misión y recibe al hermano distinto como Cristo nos recibió (Romanos 15:7)",
            ref: "Romanos 12:1-2",
            explica: "Una iglesia de Romanos adora con todo, entregando el cuerpo y renovando la mente; sirve con sus dones, cada uno según la gracia que recibió; ama sin fingir y bendice al que la persigue; recibe al hermano distinto sin juzgarlo en lo que no es esencial; y sigue en la misión.",
          },
          {
            consigna: "¿Qué hace una iglesia de Romanos en cada caso? Une cada caso con lo que hace.",
            pares: [
              ["Alguien persigue a los creyentes", "Lo bendice y ama sin fingir"],
              ["Llega un hermano con otras costumbres", "Lo recibe sin juzgarlo en lo que no es esencial"],
              ["Hay lugares donde Cristo no ha sido nombrado", "Sigue en la misión, como Pablo"],
              ["Cada miembro recibió una gracia distinta", "Sirve con sus dones"],
            ],
            apoyo: "Recibe al hermano distinto sin juzgarlo en lo que no es esencial (Romanos 14:1, 13)",
            ref: "Romanos 12:6-14",
            explica: "Una iglesia de Romanos bendice al que la persigue, recibe al hermano distinto sin juzgarlo en lo que no es esencial, sigue en la misión, como Pablo, que quería llegar a España, y sirve con sus dones, cada uno según la gracia que recibió.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "3. Romanos 3:21 a 4:25: justificados por la fe, como Abraham",
            clave: {
              id: "pr-biblicos-avanzados-1-6-a7-1",
              tipo: "corta",
              pregunta: "Vas a planear un estudio de Romanos en ocho reuniones para tu grupo pequeño. ¿Con qué empiezas, qué estudian en el centro de la carta y con qué terminas?",
              ideas: [
                { id: "inicio", peso: 34, texto: "Empiezo con el evangelio y la justicia de Dios, y con que todos pecaron.", formas: ["justicia de dios", "todos pecaron", "el evangelio", "romanos 1"] },
                { id: "centro", peso: 33, texto: "En el centro, la justificación por la fe, como Abraham, y la vida nueva en el Espíritu.", formas: ["justificad* por la fe", "justificacion por la fe", "abraham", "vida nueva", "en el espiritu", "adan y cristo"] },
                { id: "final", peso: 33, texto: "Termino con la vida transformada, recibirse unos a otros y la misión.", formas: ["vida transformada", "recib*", "unos a otros", "la mision"] },
              ],
              modelo: "Empiezo con el evangelio y la justicia de Dios, y con que todos pecaron. En el centro estudiamos la justificación por la fe, como Abraham, y la vida nueva en el Espíritu. Termino con la vida transformada, recibirse unos a otros y la misión.",
            },
          },
          {
            apoyo: "6. Romanos 9 a 11: Israel y la fidelidad de Dios",
            clave: {
              id: "pr-biblicos-avanzados-1-6-a7-2",
              tipo: "corta",
              pregunta: "Tu grupo pequeño va por la reunión 6 del plan de ocho. ¿Qué capítulos estudian, de qué tratan y qué viene en la reunión siguiente?",
              ideas: [
                { id: "caps", peso: 35, texto: "Estudian Romanos 9 a 11.", formas: ["9 a 11", "nueve a once", "romanos 9", "capitulos 9"] },
                { id: "israel", peso: 35, texto: "Tratan de Israel y la fidelidad de Dios.", formas: ["israel", "fidelidad de dios", "dios es fiel", "fiel a sus promesas"] },
                { id: "despues", peso: 30, texto: "Después viene Romanos 12 y 13: la vida transformada.", formas: ["12 y 13", "doce y trece", "vida transformada", "romanos 12", "transformad*"] },
              ],
              modelo: "En la reunión 6 estudian Romanos 9 a 11, que trata de Israel y la fidelidad de Dios. Después viene la reunión 7, con Romanos 12 y 13: la vida transformada.",
            },
          },
        ],
      },
    ],
  },
};
