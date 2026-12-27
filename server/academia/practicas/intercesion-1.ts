/**
 * Las prácticas de la materia `intercesion-1` («Teología de la oración», especialidad Intercesión y oración). Hechas solo
 * con lo que dice cada lección (server/academia/contenido/intercesion-1.ts), con la guía de docs/academia-practicas.md.
 *
 * Materia doctrinal: cada afirmación sigue la lección con sus mismas palabras. La lección 2 marca como punto de la
 * declaración de fe por confirmar lo que el ministerio enseña sobre la oración en lenguas, y la lección 5, lo que enseña
 * sobre la sanidad divina (como la sanidad en la expiación): ninguna actividad pregunta por esos puntos ni usa sus notas
 * como apoyo. La ayuda del Espíritu se practica solo con lo que afirma Romanos 8:26-27 (nos ayuda en la debilidad e
 * intercede conforme a la voluntad de Dios), y las respuestas que tardan o no llegan se practican con el aguijón de Pablo,
 * con Habacuc y con peticiones que no son de enfermedad. Las situaciones son de quien guía la oración en la iglesia o
 * enseña a orar. No se repiten las actividades de «La oración: hablar con Dios» (Nivel 1) ni de «Disciplinas
 * espirituales» (Nivel 2).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_INTERCESION_1: PracticasMateria = {
  materia: "intercesion-1",
  mision: {
    titulo: "Una escuela de oración para la iglesia",
    intro:
      "Tu pastor te pidió que abras una escuela de oración para los nuevos intercesores de la iglesia. Te van a preguntar a quién oramos y cómo nos acercamos a él, qué significa orar al Padre en el nombre de Jesús y con la ayuda del Espíritu, cómo se ora conforme a la voluntad de Dios, para qué orar si Dios ya sabe, qué hacer cuando Dios dice no o espera, y qué estorba la oración. Repasa las seis lecciones para tener cada respuesta lista.",
    cierre:
      "Ya puedes enseñar a orar con una base firme: la oración es una relación con un Dios personal que oye y que invita a clamar; se ora al Padre, por medio del Hijo, con la ayuda del Espíritu; se busca su voluntad en la Palabra; se pide bien y con insistencia; se persevera cuando Dios dice no o espera; y se ora con un corazón limpio, que confiesa, perdona y pide con fe.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El Dios que oye la oración
    "intercesion-1-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Salmos 65:2, ¿qué hace Dios con la oración?", reverso: "La oye: el salmista lo llama por lo que hace, «Tú oyes la oración».", apoyo: "El salmista llama a Dios por lo que hace: «Tú oyes la oración; A ti vendrá toda carne»" },
              { frente: "¿Qué dice la lección de los ídolos?", reverso: "Que tienen oídos y no oyen.", apoyo: "Los ídolos tienen oídos y no oyen; el Dios vivo escucha a los suyos" },
              { frente: "¿Dónde empieza la oración: en nuestra necesidad o en otra parte?", reverso: "En la invitación de Dios, no en nuestra necesidad.", apoyo: "La oración no empieza en nuestra necesidad, sino en la invitación de Dios" },
              { frente: "¿Qué busca Dios en quien ora?", reverso: "Sinceridad, no palabras perfectas.", apoyo: "Lo que Dios busca es sinceridad, no palabras perfectas" },
            ],
          },
          {
            tarjetas: [
              { frente: "Si la oración cristiana no es un ritual ni una fórmula, ¿qué es?", reverso: "Hablar con un Dios que oye.", apoyo: "La oración cristiana no es un ritual ni una fórmula: es hablar con un Dios que oye" },
              { frente: "¿Cuál es el versículo de memoria de esta materia?", reverso: "Jeremías 33:3: «Clama a mí, y yo te responderé».", apoyo: "Es el versículo de memoria de esta materia" },
              { frente: "Por Cristo, ¿cómo se acerca el creyente a Dios: con miedo o confiadamente?", reverso: "Confiadamente, al trono de la gracia.", apoyo: "Por Cristo, el creyente no se acerca con miedo: «Acerquémonos, pues, confiadamente al trono de la gracia, para alcanzar misericordia y hallar gracia para el oportuno socorro»" },
              { frente: "¿Qué promete Dios a los que le invocan de veras?", reverso: "Su cercanía: está cercano a ellos.", apoyo: "Y promete su cercanía: «Cercano está Jehová a todos los que le invocan, A todos los que le invocan de veras»" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "En Jeremías 33:3, ¿a qué invita Dios y qué promete hacer? Toca las palabras que lo dicen.",
            texto: "[[Clama a mí]], y [[yo te responderé]], y te enseñaré cosas grandes y ocultas que tú no conoces",
            apoyo: "Dios mismo invita a orar: «Clama a mí, y yo te responderé, y te enseñaré cosas grandes y ocultas que tú no conoces»",
            ref: "Jeremías 33:3",
            explica: "Dios mismo invita a orar: clama a mí; y promete: yo te responderé. La oración no empieza en nuestra necesidad, sino en la invitación de Dios.",
          },
          {
            consigna: "Según Jeremías 33:3, ¿qué promete enseñar Dios al que clama a él? Toca las palabras que lo dicen.",
            texto: "y te enseñaré [[cosas grandes y ocultas]] que tú no conoces",
            apoyo: "Él mismo invita: clama a mí, y yo te responderé",
            ref: "Jeremías 33:3",
            explica: "Al que clama, Dios le promete responder y enseñarle cosas grandes y ocultas que no conoce: la oración es su idea antes que la nuestra.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada verdad sobre Dios con lo que significa para la oración.",
            pares: [
              ["Dios es personal", "Oye, responde y se acerca"],
              ["Dios invita", "La oración es su idea antes que la nuestra"],
              ["Dios es Rey", "Se ora con reverencia"],
              ["Dios es Padre", "Se ora con confianza"],
              ["Dios busca sinceridad", "Se ora de veras, no para cumplir"],
            ],
            apoyo: "Dios es personal: oye, responde y se acerca",
            explica: "Dios es personal: oye, responde y se acerca. Él invita a orar; como es Rey, se le ora con reverencia; como es Padre, con confianza; y como busca sinceridad, se ora de veras, no para cumplir.",
          },
          {
            consigna: "Une cada pasaje con lo que enseña sobre el Dios que oye.",
            pares: [
              ["Salmos 65:2", "Llama a Dios por lo que hace: el que oye la oración"],
              ["Jeremías 33:3", "Dios invita a clamar y promete responder"],
              ["Salmos 145:18", "Jehová está cercano a los que le invocan de veras"],
              ["Hebreos 4:16", "Nos acercamos confiadamente al trono de la gracia"],
            ],
            apoyo: "La oración es una relación con un Dios personal que oye",
            ref: "Salmos 65:2; Jeremías 33:3",
            explica: "Salmos 65:2 llama a Dios el que oye la oración; en Jeremías 33:3 él invita a clamar y promete responder; Salmos 145:18 promete su cercanía; y Hebreos 4:16 nos invita a acercarnos confiadamente.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Así se acerca el creyente al trono de la gracia o así no? Lleva cada frase a su grupo.",
            grupos: ["Así se acerca al trono de la gracia", "Así no se acerca al trono de la gracia"],
            frases: [
              { texto: "Confiadamente, porque Dios lo recibe por Cristo", grupo: 0 },
              { texto: "Para alcanzar misericordia y hallar gracia", grupo: 0 },
              { texto: "Con la reverencia que merece el Rey", grupo: 0 },
              { texto: "Con miedo, como quien no será recibido", grupo: 1, explica: "Por Cristo, el creyente no se acerca con miedo." },
              { texto: "Sin reverencia, como si Dios no fuera Rey", grupo: 1, explica: "Es un trono, porque Dios es Rey: se ora con reverencia." },
              { texto: "Confiando en sus propios méritos y no en Cristo", grupo: 1, explica: "Es un trono de gracia, porque Dios nos recibe por Cristo." },
            ],
            apoyo: "Por Cristo nos acercamos confiadamente al trono de la gracia: con la reverencia que merece el Rey y la confianza de los hijos",
            ref: "Hebreos 4:16",
            explica: "Por Cristo, el creyente no se acerca con miedo: se acerca confiadamente al trono de la gracia, para alcanzar misericordia, con la reverencia que merece el Rey y la confianza de los hijos.",
          },
          {
            consigna: "Así empezaron a orar algunos hermanos. ¿Se acercan a Dios como enseña Hebreos 4:16 o no? Lleva cada frase a su grupo.",
            grupos: ["Se acerca como enseña Hebreos 4:16", "No se acerca como enseña Hebreos 4:16"],
            frases: [
              { texto: "Vengo con confianza, Señor, porque me recibes por Cristo", grupo: 0 },
              { texto: "Rey santo, me acerco a ti con reverencia y sin miedo", grupo: 0 },
              { texto: "Padre, vengo a pedirte misericordia y gracia para hoy", grupo: 0 },
              { texto: "No me atrevo a orar: Dios nunca me va a recibir", grupo: 1, explica: "Por Cristo, el creyente no se acerca con miedo: Dios lo recibe." },
              { texto: "Dios tiene que oírme, porque yo me lo he ganado", grupo: 1, explica: "Es un trono de gracia, porque Dios nos recibe por Cristo." },
              { texto: "Oye, Dios, dame esto ya, y no tardes", grupo: 1, explica: "Dios es Rey: se ora con reverencia." },
            ],
            apoyo: "Por Cristo, el creyente no se acerca con miedo: «Acerquémonos, pues, confiadamente al trono de la gracia, para alcanzar misericordia y hallar gracia para el oportuno socorro»",
            ref: "Hebreos 4:16",
            explica: "Por Cristo nos acercamos confiadamente al trono de la gracia, para alcanzar misericordia: no con miedo ni con exigencias, sino con la reverencia que merece el Rey y la confianza de los hijos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 0,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Lo que Dios busca es sinceridad, no palabras perfectas",
            ref: "Salmos 145:18",
            situacion: "Diriges la reunión de oración de los miércoles en tu iglesia. Hoy llegaron varios hermanos nuevos, y quieres que aprendan a orar al Dios que oye.",
            escenas: [
              {
                id: "e1",
                narra: "Al abrir el tiempo de oración, una hermana nueva te dice en voz baja que no se atreve a orar en voz alta, porque no sabe orar bonito.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que Dios busca sinceridad, no palabras perfectas, y que él la oye.", valor: 2, explica: "Lo que Dios busca es sinceridad, no palabras perfectas: la oración es hablar con un Dios que oye.", siguiente: "e2" },
                  { texto: "Que primero escuche cómo oran los demás y copie sus mejores frases.", valor: 0, explica: "La oración cristiana no es una fórmula: Dios busca sinceridad, no palabras perfectas.", siguiente: "e1b" },
                  { texto: "Que hoy solo escuche, y que otro día le explicarás cómo se ora.", valor: 1, explica: "Darle tiempo está bien, pero conviene decirle ya que Dios busca sinceridad, no palabras perfectas.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La hermana intenta repetir las frases de otros, se traba y se pone nerviosa.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le recuerdas que puede hablarle a Dios con sus propias palabras.", valor: 2, explica: "La oración cristiana no es un ritual ni una fórmula: es hablar con un Dios que oye.", siguiente: "e2" },
                  { texto: "Le pides que lo intente otra vez, con frases más elegantes que esas.", valor: 0, explica: "Lo que Dios busca es sinceridad, no palabras perfectas.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un hermano ora muy rápido una oración aprendida de memoria y, al terminar, dice: Listo, ya cumplí con orar.",
                pregunta: "¿Qué le enseñas después de la reunión?",
                opciones: [
                  { texto: "Que orar no es cumplir, sino encontrarse de veras con Dios.", valor: 2, explica: "Dios busca sinceridad: se ora de veras, no para cumplir. Orar no es informarle a Dios: es encontrarse con él." },
                  { texto: "Que lo hizo bien, porque lo importante es no saltarse la oración.", valor: 0, explica: "Dios busca sinceridad: se ora de veras, no para cumplir." },
                  { texto: "Que la próxima vez la diga más despacio, para que se entienda mejor.", valor: 1, explica: "Hablar más despacio ayuda, pero lo que Dios busca es sinceridad: se ora de veras, no para cumplir." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, un joven comenta: Siento que Dios está lejos y que mis oraciones no llegan a ninguna parte.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que Dios oye la oración y está cercano a los que le invocan.", valor: 2, explica: "El salmista llama a Dios por lo que hace: «Tú oyes la oración»; y «Cercano está Jehová a todos los que le invocan»." },
                  { texto: "Que a veces Dios no escucha, y que espere a sentirlo cerca otra vez.", valor: 0, explica: "Los ídolos tienen oídos y no oyen; el Dios vivo escucha a los suyos." },
                  { texto: "Que ore más fuerte y más largo, para que su oración llegue a Dios.", valor: 0, explica: "Lo que Dios busca es sinceridad, no palabras perfectas; y él está cercano a los que le invocan de veras." },
                ],
              },
            ],
          },
          {
            apoyo: "La oración cristiana no es un ritual ni una fórmula: es hablar con un Dios que oye",
            ref: "Salmos 65:2",
            situacion: "Enseñas la clase de los nuevos creyentes, y hoy el tema es a quién oramos. Quieres que todos entiendan que la oración es una relación con un Dios que oye.",
            escenas: [
              {
                id: "e1",
                narra: "Empiezas preguntando qué es orar. Un alumno responde: Es decir las palabras correctas para que funcione.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que no es una fórmula: es hablar con un Dios que oye.", valor: 2, explica: "La oración cristiana no es un ritual ni una fórmula: es hablar con un Dios que oye.", siguiente: "e2" },
                  { texto: "Que tiene razón, y que en la clase aprenderán las palabras exactas.", valor: 0, explica: "La oración cristiana no es un ritual ni una fórmula: lo que Dios busca es sinceridad.", siguiente: "e1b" },
                  { texto: "Que orar es pedirle a Dios lo que necesitamos cada día.", valor: 1, explica: "Pedir es parte de orar, pero la oración no empieza en nuestra necesidad, sino en la invitación de Dios.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al final de la clase, el mismo alumno te pide la fórmula que asegura que Dios lo oiga.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que no hay fórmula: Dios busca sinceridad, no palabras perfectas.", valor: 2, explica: "Lo que Dios busca es sinceridad, no palabras perfectas.", siguiente: "e2" },
                  { texto: "Que repita cada noche la misma oración, sin cambiarle ni una palabra.", valor: 0, explica: "La oración no es un ritual: se ora de veras, no para cumplir.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una alumna pregunta: ¿Para qué le cuento a Dios lo que me pasa, si ya lo sabe todo?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que orar no es informarle a Dios: es encontrarse con él.", valor: 2, explica: "Orar no es informarle a Dios: es encontrarse con él. La oración es una relación con un Dios personal que oye." },
                  { texto: "Que Dios no lo sabe todo, y por eso hay que contarle cada cosa.", valor: 0, explica: "Orar no es informarle a Dios: es encontrarse con él." },
                  { texto: "Que se lo cuente igual, aunque no sepa para qué sirve hacerlo.", valor: 1, explica: "Animarla a orar está bien, pero conviene explicarle que orar no es informarle a Dios: es encontrarse con él." },
                ],
              },
              {
                id: "e3",
                narra: "Para cerrar la clase, quieres que recuerden a qué Dios le oran.",
                pregunta: "¿Qué les dejas para recordar?",
                opciones: [
                  { texto: "Que el Dios vivo escucha a los suyos, no como los ídolos.", valor: 2, explica: "Los ídolos tienen oídos y no oyen; el Dios vivo escucha a los suyos." },
                  { texto: "Que Dios solo oye a los que oran con palabras muy bien escogidas.", valor: 0, explica: "Lo que Dios busca es sinceridad, no palabras perfectas." },
                  { texto: "Una lista de buenas costumbres para orar todos los días en casa.", valor: 1, explica: "Las costumbres ayudan, pero lo primero es saber a quién se ora: al Dios vivo, que escucha a los suyos." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña Jeremías 33:3 sobre la invitación de Dios.",
            texto: "Dios mismo nos invita a [[clamar]] a él y promete [[responder]]: la oración es su [[idea]] antes que la nuestra.",
            distractores: ["callar", "castigar", "carga"],
            errores: {
              callar: "Dios mismo invita a orar: «Clama a mí».",
              castigar: "Dios promete: «yo te responderé».",
              carga: "Dios invita: la oración es su idea antes que la nuestra.",
            },
            apoyo: "Dios invita: la oración es su idea antes que la nuestra",
            ref: "Jeremías 33:3",
            explica: "Dios mismo invita: «Clama a mí, y yo te responderé». La oración no empieza en nuestra necesidad, sino en la invitación de Dios.",
          },
          {
            consigna: "Completa lo que Dios les dice a los que oran, según Salmos 145:18.",
            texto: "Dios invita a orar y [[promete]] estar [[cercano]] a todos los que le [[invocan]] de veras.",
            distractores: ["niega", "lejano", "olvidan"],
            errores: {
              niega: "Dios promete su cercanía: está cercano a los que le invocan.",
              lejano: "«Cercano está Jehová a todos los que le invocan».",
              olvidan: "Jehová está cercano a los que le invocan de veras.",
            },
            apoyo: "Y promete su cercanía: «Cercano está Jehová a todos los que le invocan, A todos los que le invocan de veras»",
            ref: "Salmos 145:18",
            explica: "Dios invita a clamar y promete su cercanía: está cercano a todos los que le invocan de veras. Lo que busca es sinceridad, no palabras perfectas.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Por Cristo nos acercamos confiadamente al trono de la gracia: con la reverencia que merece el Rey y la confianza de los hijos",
            ref: "Hebreos 4:16",
            clave: {
              id: "pr-intercesion-1-1-a7-1",
              tipo: "corta",
              pregunta: "¿Con qué actitud se acerca el creyente al trono de la gracia, y por qué puede acercarse así?",
              ideas: [
                { id: "confianza", peso: 40, texto: "Se acerca confiadamente, sin miedo, con la confianza de los hijos.", formas: ["confiad*", "confianza", "sin miedo", "sin temor", "como (hijo|hijos|hija|hijas)", "(su|un|al|nuestro) padre"] },
                { id: "reverencia", peso: 30, texto: "Con la reverencia que merece el Rey, porque es un trono.", formas: ["reverencia", "reverente", "respeto", "dios es rey", "merece el rey", "es un trono", "porque es rey"] },
                { id: "cristo", peso: 30, texto: "Puede hacerlo por Cristo: es un trono de gracia porque Dios nos recibe por él.", formas: ["por cristo", "por medio de cristo", "gracias a cristo", "por jesus", "por medio de jesus", "gracias a jesus", "nos recibe"] },
              ],
              errores: [
                { id: "miedo", texto: "Por Cristo, el creyente no se acerca con miedo.", formas: ["(acerca|acercarse|acercamos|ora|oramos|orar) con miedo", "(debe|deben|hay) (tener|temer) miedo"], anula: "confianza" },
              ],
              modelo: "Se acerca confiadamente, sin miedo, como un hijo a su Padre, pero con la reverencia que merece el Rey. Puede hacerlo por Cristo: es un trono de gracia porque Dios nos recibe por él.",
            },
          },
          {
            apoyo: "Por Cristo, el creyente no se acerca con miedo: «Acerquémonos, pues, confiadamente al trono de la gracia, para alcanzar misericordia y hallar gracia para el oportuno socorro»",
            ref: "Hebreos 4:16",
            clave: {
              id: "pr-intercesion-1-1-a7-2",
              tipo: "corta",
              pregunta: "Una hermana del grupo de oración dice que le da miedo acercarse a Dios porque es santo y es Rey. ¿Qué le enseñas con Hebreos 4:16?",
              ideas: [
                { id: "confianza", peso: 50, texto: "Que podemos acercarnos confiadamente al trono, sin miedo.", formas: ["confiad*", "confianza", "sin miedo", "sin temor", "no (tengas|tenga|tener|debe|debes) miedo", "no (temas|tema)", "como (hijo|hijos|hija|hijas)"] },
                { id: "gracia", peso: 50, texto: "Que es un trono de gracia: Dios nos recibe por Cristo, para alcanzar misericordia y hallar gracia.", formas: ["nos recibe", "la recibe", "por cristo", "por medio de cristo", "gracias a cristo", "por jesus", "misericordia", "trono de (la|su) gracia", "oportuno socorro"] },
              ],
              errores: [
                { id: "miedo", texto: "Por Cristo, el creyente no se acerca con miedo.", formas: ["(acerque|acerca|acercarse|ore|orar) con miedo", "(debe|deben|hay) (tener|temer) miedo"], anula: "confianza" },
              ],
              modelo: "Le enseño que por Cristo podemos acercarnos confiadamente, sin miedo. Dios es Rey y merece reverencia, pero es un trono de gracia: nos recibe por Cristo para alcanzar misericordia y hallar gracia.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Al Padre, por el Hijo, en el Espíritu
    "intercesion-1-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué forma tiene la oración cristiana?", reverso: "Forma de Trinidad.", apoyo: "La oración cristiana tiene forma de Trinidad" },
              { frente: "¿Qué prometió Jesús a los que piden al Padre en su nombre?", reverso: "Que el Padre se lo dará, para que su gozo sea cumplido.", apoyo: "Jesús prometió: «todo cuanto pidiereis al Padre en mi nombre, os lo dará», y añadió: «pedid, y recibiréis, para que vuestro gozo sea cumplido»" },
              { frente: "Cuando nos faltan las palabras, ¿oramos solos?", reverso: "No: el Espíritu nos ayuda en nuestra debilidad.", apoyo: "Aun cuando nos faltan las palabras, no oramos solos" },
              { frente: "En la oración, ¿qué es el Hijo, según la lección?", reverso: "El camino y el mediador.", apoyo: "Por el Hijo: él es el camino y el mediador" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿A quién se dirige la oración, como enseñó Jesús?", reverso: "Al Padre.", apoyo: "Al Padre: a él se dirige la oración, como enseñó Jesús" },
              { frente: "Según Efesios 2:18, ¿de quién es la ayuda para orar?", reverso: "Del Espíritu.", apoyo: "La entrada es por Cristo, la ayuda es del Espíritu y el destino es el Padre" },
              { frente: "¿Es orar en el nombre de Jesús repetir una frase al final?", reverso: "No: es orar por medio de él, confiando en su obra.", apoyo: "Orar en su nombre no es repetir una frase al final como una fórmula: es orar por medio de él, confiando en su obra y pidiendo lo que él pediría" },
              { frente: "¿Conforme a qué intercede el Espíritu por nosotros?", reverso: "Conforme a la voluntad de Dios.", apoyo: "Y el Espíritu nos ayuda en nuestra debilidad e intercede conforme a la voluntad de Dios" },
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
            consigna: "¿Cómo se une la oración con el Padre, el Hijo y el Espíritu? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "oracion", texto: "La oración cristiana", x: 50, y: 12 },
              { id: "padre", texto: "El Padre", x: 15, y: 80 },
              { id: "hijo", texto: "El Hijo", x: 50, y: 90 },
              { id: "espiritu", texto: "El Espíritu Santo", x: 85, y: 80 },
            ],
            enlaces: [
              { de: "oracion", a: "padre", relacion: "se dirige al" },
              { de: "oracion", a: "hijo", relacion: "va por medio del" },
              { de: "oracion", a: "espiritu", relacion: "cuenta con la ayuda del" },
            ],
            distractores: ["reemplaza al", "se olvida del"],
            apoyo: "La oración cristiana tiene forma de Trinidad: oramos al Padre, por medio del Hijo, con la ayuda del Espíritu Santo",
            ref: "Efesios 2:18",
            explica: "Oramos al Padre, por medio del Hijo, con la ayuda del Espíritu Santo: la oración cristiana tiene forma de Trinidad.",
          },
          {
            consigna: "Según Efesios 2:18, ¿qué es Cristo, el Espíritu y el Padre para el que ora? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "creyente", texto: "El creyente que ora", x: 50, y: 12 },
              { id: "cristo", texto: "Cristo", x: 15, y: 80 },
              { id: "espiritu", texto: "El Espíritu", x: 50, y: 90 },
              { id: "padre", texto: "El Padre", x: 85, y: 80 },
            ],
            enlaces: [
              { de: "creyente", a: "cristo", relacion: "tiene la entrada por" },
              { de: "creyente", a: "espiritu", relacion: "recibe la ayuda del" },
              { de: "creyente", a: "padre", relacion: "tiene por destino al" },
            ],
            distractores: ["se aleja del", "ocupa el lugar del"],
            apoyo: "La entrada es por Cristo, la ayuda es del Espíritu y el destino es el Padre",
            ref: "Efesios 2:18",
            explica: "Pablo lo resume en Efesios 2:18: por medio de Cristo tenemos entrada por un mismo Espíritu al Padre. La entrada es por Cristo, la ayuda es del Espíritu y el destino es el Padre.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la forma de la oración cristiana: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La oración se dirige al Padre, como enseñó Jesús.", verdad: true, explica: "Al Padre se dirige la oración, como enseñó Jesús: por medio del Hijo y con la ayuda del Espíritu.", apoyo: "Al Padre: a él se dirige la oración, como enseñó Jesús" },
              { texto: "Según Efesios 2:18, tenemos entrada al Padre por nuestros propios méritos.", verdad: false, explica: "La entrada es por Cristo: por medio de él tenemos entrada por un mismo Espíritu al Padre.", apoyo: "Por medio de Cristo tenemos entrada por un mismo Espíritu al Padre", ref: "Efesios 2:18" },
              { texto: "En la oración, el Hijo es el camino y el mediador.", verdad: true, explica: "Por el Hijo: él es el camino y el mediador.", apoyo: "Por el Hijo: él es el camino y el mediador" },
            ],
          },
          {
            consigna: "Sobre el Padre, el Hijo y el Espíritu en la oración: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En la oración, la entrada es por el Espíritu y la ayuda es de Cristo.", verdad: false, explica: "Es al revés: la entrada es por Cristo, la ayuda es del Espíritu y el destino es el Padre.", apoyo: "La entrada es por Cristo, la ayuda es del Espíritu y el destino es el Padre", ref: "Efesios 2:18" },
              { texto: "El Espíritu nos ayuda en nuestra debilidad cuando oramos.", verdad: true, explica: "En el Espíritu: él nos ayuda en la debilidad. Aun cuando nos faltan las palabras, no oramos solos.", apoyo: "En el Espíritu: él nos ayuda en la debilidad" },
              { texto: "La oración cristiana no tiene nada que ver con la Trinidad.", verdad: false, explica: "La oración cristiana tiene forma de Trinidad: al Padre, por medio del Hijo, con la ayuda del Espíritu Santo.", apoyo: "La oración cristiana tiene forma de Trinidad" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Muchas veces no sabemos qué pedir. Según Romanos 8:26, ¿en qué nos ayuda el Espíritu? Toca las palabras que lo dicen.",
            texto: "el Espíritu nos ayuda en [[nuestra debilidad]]",
            apoyo: "Pablo consuela: «el Espíritu nos ayuda en nuestra debilidad», y «el Espíritu mismo intercede por nosotros», y lo hace «conforme a la voluntad de Dios»",
            ref: "Romanos 8:26",
            explica: "Muchas veces no sabemos qué pedir, pero el Espíritu nos ayuda en nuestra debilidad: aun cuando nos faltan las palabras, no oramos solos.",
          },
          {
            consigna: "Según Romanos 8:26, ¿qué hace el Espíritu mismo por nosotros? Toca las palabras que lo dicen.",
            texto: "el Espíritu mismo [[intercede por nosotros]]",
            apoyo: "Aun cuando nos faltan las palabras, no oramos solos",
            ref: "Romanos 8:26-27",
            explica: "El Espíritu mismo intercede por nosotros, y lo hace conforme a la voluntad de Dios: aun cuando nos faltan las palabras, no oramos solos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Orar en su nombre no es repetir una frase al final como una fórmula: es orar por medio de él, confiando en su obra y pidiendo lo que él pediría",
            ref: "Juan 16:23-24",
            titulo: "Una frase al final de cada oración",
            relato: [
              "Diriges el equipo de intercesión de tu iglesia. Mario, un hermano nuevo del equipo, termina cada oración diciendo muy rápido: En el nombre de Jesús, amén.",
              "Después de la reunión te cuenta que esa frase es como una llave: si se dice al final, Dios tiene que dar lo que se pidió, sea lo que sea.",
              "Quieres enseñarle qué significa orar en el nombre de Jesús.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué significa orar en el nombre de Jesús, según la lección?",
                opciones: [
                  { texto: "Orar por medio de él, confiando en su obra y pidiendo lo que él pediría.", bien: true, explica: "Orar en su nombre es orar por medio de él, confiando en su obra y pidiendo lo que él pediría." },
                  { texto: "Decir su nombre al final de cada oración, para que tenga efecto ante Dios.", explica: "Orar en su nombre no es repetir una frase al final como una fórmula." },
                  { texto: "Nombrar a Jesús muchas veces, para que el Padre nos preste más atención.", explica: "No es repetir su nombre como una fórmula: es orar por medio de él, confiando en su obra." },
                  { texto: "Pedir lo que uno quiera, porque decir su nombre al final lo garantiza todo.", explica: "Orar en su nombre es pedir lo que él pediría, no usar su nombre para cualquier deseo." },
                ],
                apoyo: "Orar en su nombre no es repetir una frase al final como una fórmula: es orar por medio de él, confiando en su obra y pidiendo lo que él pediría",
                explica: "Orar en el nombre de Jesús es orar por medio de él, confiando en su obra y pidiendo lo que él pediría, no repetir una fórmula.",
              },
              {
                tipo: "situacion",
                pregunta: "Mario te pregunta a quién se le piden las cosas en la promesa de Juan 16:23. ¿Qué le respondes?",
                opciones: [
                  { texto: "Al Padre, en el nombre de Jesús, como él mismo lo prometió.", bien: true, explica: "Jesús prometió: «todo cuanto pidiereis al Padre en mi nombre, os lo dará»." },
                  { texto: "A cualquiera, con tal de que al final se diga el nombre de Jesús.", explica: "La promesa es pedir al Padre en el nombre de Jesús, no decir una frase al final." },
                  { texto: "A nadie en especial: basta con desearlo con fuerza mientras se ora.", explica: "Jesús prometió: «todo cuanto pidiereis al Padre en mi nombre, os lo dará»: se le pide al Padre." },
                  { texto: "A la frase misma, que es la que hace que la oración funcione.", explica: "Orar en su nombre no es repetir una frase al final como una fórmula: se pide al Padre." },
                ],
                apoyo: "Jesús prometió: «todo cuanto pidiereis al Padre en mi nombre, os lo dará», y añadió: «pedid, y recibiréis, para que vuestro gozo sea cumplido»",
                explica: "Jesús prometió: «todo cuanto pidiereis al Padre en mi nombre, os lo dará». La oración se dirige al Padre, por medio del Hijo.",
              },
              {
                tipo: "situacion",
                pregunta: "Mario quiere pedir, en el nombre de Jesús, un carro caro para que todos lo admiren. ¿Qué le enseñas?",
                opciones: [
                  { texto: "Que orar en su nombre es pedir lo que Jesús pediría.", bien: true, explica: "Orar en su nombre es pedir lo que él pediría: su nombre no es una fórmula para cualquier deseo." },
                  { texto: "Que lo pida, porque con su nombre al final se lo darán.", explica: "Orar en su nombre no es repetir una frase al final como una fórmula." },
                  { texto: "Que lo pida en voz baja, para que nadie del equipo se entere.", explica: "El problema no es cómo lo dice: orar en su nombre es pedir lo que él pediría." },
                  { texto: "Que repita la frase tres veces, para que tenga más fuerza.", explica: "No es repetir una frase como una fórmula: es orar por medio de él, pidiendo lo que él pediría." },
                ],
                apoyo: "Orar en el nombre de Jesús es orar por medio de él, confiando en su obra y pidiendo lo que él pediría, no repetir una fórmula",
                explica: "Decir el nombre de Jesús no convierte cualquier deseo en una oración en su nombre: orar en su nombre es pedir lo que él pediría.",
              },
              {
                tipo: "explica",
                apoyo: "Orar en el nombre de Jesús es orar por medio de él, confiando en su obra y pidiendo lo que él pediría, no repetir una fórmula",
                clave: {
                  id: "pr-intercesion-1-2-a5-1",
                  tipo: "corta",
                  pregunta: "Escribe en pocas palabras lo que le dirías a Mario sobre la frase que dice al final de cada oración.",
                  ideas: [
                    { id: "formula", peso: 50, negativa: true, texto: "Que orar en el nombre de Jesús no es repetir una frase al final como una fórmula ni una llave.", formas: ["no es repetir", "no es decir", "no es una formula", "no es una frase", "no es una llave", "no es como una llave", "no es solo (una|la|decir|repetir)", "no es magia", "no (basta|alcanza|sirve) con (decir|repetir)", "ni una llave", "ni una formula", "no (funciona|sirve) como"] },
                    { id: "medio", peso: 50, texto: "Que es orar por medio de él, confiando en su obra y pidiendo lo que él pediría.", formas: ["por medio de (el|jesus|cristo)", "confia* en su obra", "en su obra", "lo que (el|jesus|cristo) pediria", "lo que (el|jesus|cristo) (quiere|quisiera|pide)", "pidiendo lo que"] },
                  ],
                  modelo: "Le diría que orar en el nombre de Jesús no es repetir una frase al final como una fórmula ni una llave. Es orar por medio de él, confiando en su obra y pidiendo lo que él pediría.",
                },
              },
            ],
          },
          {
            apoyo: "Por medio de Cristo tenemos entrada por un mismo Espíritu al Padre",
            ref: "Efesios 2:18",
            titulo: "La pregunta de Lucía",
            relato: [
              "Enseñas la clase de los nuevos creyentes, y hoy el tema es cómo orar. Lucía, que lleva un mes en la iglesia, levanta la mano.",
              "Pregunta por qué los hermanos oran al Padre y terminan diciendo en el nombre de Jesús. Ella pensaba que era solo una costumbre para cerrar la oración.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo le explicas primero la forma de la oración cristiana?",
                opciones: [
                  { texto: "Que oramos al Padre, por medio del Hijo, con la ayuda del Espíritu.", bien: true, explica: "La oración cristiana tiene forma de Trinidad: oramos al Padre, por medio del Hijo, con la ayuda del Espíritu Santo." },
                  { texto: "Que oramos por medio de nuestras buenas obras, que nos abren la entrada.", explica: "La entrada es por Cristo: por medio de él tenemos entrada por un mismo Espíritu al Padre." },
                  { texto: "Que la oración no tiene una forma: cada uno la arma como mejor le parece.", explica: "La oración cristiana tiene forma de Trinidad: al Padre, por medio del Hijo, con la ayuda del Espíritu." },
                  { texto: "Que el Espíritu nos da la entrada y Cristo nos ayuda cuando no sabemos orar.", explica: "Es al revés: la entrada es por Cristo y la ayuda es del Espíritu." },
                ],
                apoyo: "La oración cristiana tiene forma de Trinidad: oramos al Padre, por medio del Hijo, con la ayuda del Espíritu Santo",
                explica: "Pablo lo resume en Efesios 2:18: por medio de Cristo tenemos entrada por un mismo Espíritu al Padre.",
              },
              {
                tipo: "situacion",
                pregunta: "Lucía pregunta si decir en el nombre de Jesús es solo una costumbre para cerrar. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que no es una fórmula: es orar por medio de Jesús, confiando en su obra.", bien: true, explica: "Orar en su nombre no es repetir una frase al final como una fórmula: es orar por medio de él, confiando en su obra." },
                  { texto: "Que sí: es solo la manera de avisarles a todos que la oración ya se terminó.", explica: "No es una costumbre para cerrar: orar en su nombre es orar por medio de él, confiando en su obra y pidiendo lo que él pediría." },
                  { texto: "Que es una frase especial que hace que Dios ya no pueda negarse a nada.", explica: "Orar en su nombre no es repetir una frase al final como una fórmula." },
                  { texto: "Que da igual cómo se termine, porque Jesús no tiene nada que ver con orar.", explica: "Por el Hijo: él es el camino y el mediador de nuestra oración." },
                ],
                apoyo: "Orar en su nombre no es repetir una frase al final como una fórmula: es orar por medio de él, confiando en su obra y pidiendo lo que él pediría",
                explica: "Orar en el nombre de Jesús es orar por medio de él, confiando en su obra y pidiendo lo que él pediría, no repetir una fórmula.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué promesa de Jesús le lees a Lucía sobre pedir en su nombre?",
                opciones: [
                  { texto: "Que todo cuanto pidamos al Padre en su nombre, él nos lo dará.", bien: true, explica: "Jesús prometió: «todo cuanto pidiereis al Padre en mi nombre, os lo dará»." },
                  { texto: "Que solo los pastores pueden pedir al Padre en el nombre de Jesús.", explica: "La promesa es para todos los que piden al Padre en su nombre: «pedid, y recibiréis»." },
                  { texto: "Que pedir en su nombre es tan serio que nos quita todo el gozo.", explica: "Jesús añadió: «pedid, y recibiréis, para que vuestro gozo sea cumplido»." },
                  { texto: "Que nunca debemos pedirle nada al Padre, sino solo darle gracias.", explica: "Jesús dijo: «pedid, y recibiréis, para que vuestro gozo sea cumplido»." },
                ],
                apoyo: "Jesús prometió: «todo cuanto pidiereis al Padre en mi nombre, os lo dará», y añadió: «pedid, y recibiréis, para que vuestro gozo sea cumplido»",
                explica: "Jesús prometió: «todo cuanto pidiereis al Padre en mi nombre, os lo dará», y añadió: «pedid, y recibiréis, para que vuestro gozo sea cumplido».",
              },
              {
                tipo: "explica",
                apoyo: "Por medio de Cristo tenemos entrada por un mismo Espíritu al Padre",
                clave: {
                  id: "pr-intercesion-1-2-a5-2",
                  tipo: "corta",
                  pregunta: "Escribe en pocas palabras lo que le enseñas a Lucía sobre la forma de la oración y sobre el nombre de Jesús.",
                  ideas: [
                    { id: "forma", peso: 30, texto: "Que la oración se dirige al Padre, por medio del Hijo, con la ayuda del Espíritu.", formas: ["al padre", "por medio del hijo", "ayuda del espiritu", "trinidad", "entrada al padre"] },
                    { id: "medio", peso: 40, texto: "Que orar en el nombre de Jesús es orar por medio de él, confiando en su obra y pidiendo lo que él pediría.", formas: ["por medio de (el|jesus|cristo)", "confia* en su obra", "en su obra", "lo que (el|jesus|cristo) pediria", "pidiendo lo que"] },
                    { id: "costumbre", peso: 30, negativa: true, texto: "Que no es solo una costumbre para cerrar la oración ni una fórmula.", formas: ["no es (una|solo|solamente) (costumbre|formula|frase)", "no es solo una (costumbre|formula|frase)", "no es repetir", "no es decir", "ni una formula", "ni una costumbre", "no (es|son) (una|la) formula"] },
                  ],
                  modelo: "Le enseño que oramos al Padre, por medio del Hijo, con la ayuda del Espíritu. Y que orar en el nombre de Jesús no es una costumbre para cerrar: es orar por medio de él, confiando en su obra.",
                },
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
            caso: "Un hermano de la reunión de oración te dice: Quiero orar por mi hijo, pero a veces no sé ni qué pedir, y me quedo callado.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que el Espíritu nos ayuda en la debilidad, y que no ora solo.", bien: true, explica: "Muchas veces no sabemos qué pedir, pero el Espíritu nos ayuda en nuestra debilidad: aun cuando nos faltan las palabras, no oramos solos." },
              { texto: "Que no ore hasta que sepa con claridad qué tiene que pedir por él.", explica: "Muchas veces no sabemos qué pedir, y aun así no oramos solos: el Espíritu nos ayuda." },
              { texto: "Que copie la oración de otro hermano, aunque no la entienda bien.", explica: "No hace falta copiar a nadie: el Espíritu nos ayuda en nuestra debilidad." },
              { texto: "Que quedarse callado ante Dios es falta de fe, y que se esfuerce más.", explica: "Aun cuando nos faltan las palabras, no oramos solos: el Espíritu nos ayuda en nuestra debilidad." },
            ],
            apoyo: "Muchas veces no sabemos qué pedir",
            ref: "Romanos 8:26-27",
            explica: "Muchas veces no sabemos qué pedir, pero el Espíritu nos ayuda en nuestra debilidad e intercede conforme a la voluntad de Dios.",
          },
          {
            caso: "Una hermana del grupo de intercesión te dice: Desde que murió mi mamá no me salen las palabras para orar, y siento que oro sola.",
            pregunta: "¿Qué le dices?",
            opciones: [
              { texto: "Que aun cuando faltan las palabras, el Espíritu no la deja sola.", bien: true, explica: "Cuando no sabes qué decir, el Espíritu no te deja solo: él nos ayuda en nuestra debilidad e intercede por nosotros." },
              { texto: "Que deje de orar por un tiempo, hasta que vuelva a tener palabras.", explica: "Aun cuando nos faltan las palabras, no oramos solos: no hace falta dejar de orar." },
              { texto: "Que Dios solo oye las oraciones que se dicen con palabras claras.", explica: "Aun cuando nos faltan las palabras, no oramos solos: el Espíritu nos ayuda en la debilidad." },
              { texto: "Que otros oren por ella, porque ella ya no puede orar a Dios.", explica: "Ella sí puede orar: el Espíritu nos ayuda en nuestra debilidad." },
            ],
            apoyo: "Cuando no sabes qué decir, el Espíritu no te deja solo",
            ref: "Romanos 8:26",
            explica: "Aun cuando nos faltan las palabras, no oramos solos: el Espíritu nos ayuda en nuestra debilidad, y el Espíritu mismo intercede por nosotros.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Orar en su nombre no es repetir una frase al final como una fórmula: es orar por medio de él, confiando en su obra y pidiendo lo que él pediría",
            ref: "Juan 16:23-24",
            clave: {
              id: "pr-intercesion-1-2-a7-1",
              tipo: "corta",
              pregunta: "¿Qué significa orar en el nombre de Jesús, y qué no significa?",
              ideas: [
                { id: "medio", peso: 60, texto: "Orar por medio de él, confiando en su obra y pidiendo lo que él pediría.", formas: ["por medio de (el|jesus|cristo)", "confia* en su obra", "en su obra", "lo que (el|jesus|cristo) pediria", "lo que (el|jesus|cristo) (quiere|quisiera|pide)", "pidiendo lo que"] },
                { id: "formula", peso: 40, negativa: true, texto: "No es repetir una frase al final como una fórmula.", formas: ["no (es|significa) repetir", "no (es|significa) decir", "no es una formula", "no es una frase", "no (es|significa) solo (decir|repetir|una|la)", "ni una formula", "no (basta|alcanza|sirve) con (decir|repetir)"] },
              ],
              modelo: "Orar en el nombre de Jesús es orar por medio de él, confiando en su obra y pidiendo lo que él pediría. No significa repetir una frase al final como una fórmula.",
            },
          },
          {
            apoyo: "Jesús prometió: «todo cuanto pidiereis al Padre en mi nombre, os lo dará», y añadió: «pedid, y recibiréis, para que vuestro gozo sea cumplido»",
            ref: "Juan 16:23-24",
            clave: {
              id: "pr-intercesion-1-2-a7-2",
              tipo: "corta",
              pregunta: "Un intercesor dice: Si al final digo en el nombre de Jesús, Dios tiene que darme lo que pedí. ¿Qué le explicas?",
              ideas: [
                { id: "formula", peso: 50, negativa: true, texto: "Que el nombre de Jesús no es una fórmula para el final ni algo que se repite.", formas: ["no es (una|solo|solamente) (formula|frase|llave)", "no es repetir", "no es decir", "no (basta|alcanza|sirve) con (decir|repetir)", "ni una formula", "no (funciona|sirve) como", "no es magia"] },
                { id: "pediria", peso: 50, texto: "Que orar en su nombre es orar por medio de él, confiando en su obra y pidiendo lo que él pediría.", formas: ["por medio de (el|jesus|cristo)", "confia* en su obra", "en su obra", "lo que (el|jesus|cristo) pediria", "lo que (el|jesus|cristo) (quiere|quisiera|pide)", "pidiendo lo que"] },
              ],
              modelo: "Le explico que el nombre de Jesús no es una fórmula para decir al final. Orar en su nombre es orar por medio de él, confiando en su obra y pidiendo lo que él pediría, no cualquier cosa.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La oración y la voluntad de Dios
    "intercesion-1-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué busca una oración madura?", reverso: "Que la voluntad de Dios se haga en nosotros y en el mundo, no la nuestra.", apoyo: "Una oración madura no busca que Dios haga nuestra voluntad, sino que su voluntad se haga en nosotros y en el mundo" },
              { frente: "¿Qué hizo Jesús con su angustia en Getsemaní?", reverso: "La derramó con sinceridad ante el Padre, y después se rindió.", apoyo: "En Getsemaní, Jesús derramó su angustia con sinceridad: «Padre mío, si es posible, pase de mí esta copa», y se rindió: «pero no sea como yo quiero, sino como tú»" },
              { frente: "Según 1 Juan 5:14, ¿cuándo nos oye Dios?", reverso: "Cuando pedimos alguna cosa conforme a su voluntad.", apoyo: "Juan da una gran confianza: «si pedimos alguna cosa conforme a su voluntad, él nos oye», y «sabemos que tenemos las peticiones que le hayamos hecho»" },
              { frente: "¿Dónde busca el que ora la voluntad de Dios?", reverso: "En su Palabra.", apoyo: "Por eso el que ora busca conocer la voluntad de Dios en su Palabra" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuál es la oración más difícil y la más segura?", reverso: "Hágase tu voluntad.", apoyo: "Hágase tu voluntad es la oración más difícil y la más segura" },
              { frente: "¿Qué parte de la voluntad de Dios ya está revelada en la Biblia?", reverso: "La salvación de los perdidos, la santidad de los suyos y la unidad de la iglesia.", apoyo: "Dios ya reveló mucho de su voluntad en la Biblia: la salvación de los perdidos, la santidad de los suyos, la unidad de la iglesia" },
              { frente: "Según la lección, ¿qué no es orar conforme a la voluntad de Dios?", reverso: "Callar lo que sentimos.", apoyo: "Orar conforme a la voluntad de Dios no es callar lo que sentimos, sino confiar en él más que en nuestros deseos" },
              { frente: "Cuando la Biblia dice claro lo que Dios quiere, ¿cómo se ora?", reverso: "Con plena confianza.", apoyo: "Cuando la Biblia lo dice claro, se ora con plena confianza" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "En Getsemaní, Jesús derramó su angustia. ¿Qué le pidió al Padre? Toca las palabras que lo dicen.",
            texto: "Padre mío, si es posible, [[pase de mí esta copa]]",
            apoyo: "En Getsemaní, Jesús derramó su angustia con sinceridad: «Padre mío, si es posible, pase de mí esta copa», y se rindió: «pero no sea como yo quiero, sino como tú»",
            ref: "Mateo 26:39",
            explica: "Jesús derramó su angustia con sinceridad: pase de mí esta copa. Orar conforme a la voluntad de Dios no es callar lo que sentimos.",
          },
          {
            consigna: "Después de derramar su angustia, Jesús se rindió. ¿Cómo quiso que se hiciera? Toca las palabras que lo dicen.",
            texto: "pero no sea como yo quiero, sino [[como tú]]",
            apoyo: "Jesús en Getsemaní derramó su angustia y se rindió: no sea como yo quiero, sino como tú",
            ref: "Mateo 26:39",
            explica: "Jesús se rindió: no sea como yo quiero, sino como tú. Orar conforme a la voluntad de Dios es confiar en él más que en nuestros deseos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Lo dice claro la Biblia o no lo sabemos? Lleva cada petición a su grupo.",
            grupos: ["Lo dice la Biblia: plena confianza", "No lo sabemos: hágase tu voluntad"],
            frases: [
              { texto: "Que mi vecino conozca a Cristo y sea salvo", grupo: 0, explica: "Dios ya reveló en la Biblia que quiere la salvación de los perdidos." },
              { texto: "Que los jóvenes de la iglesia vivan en santidad", grupo: 0, explica: "La santidad de los suyos es parte de la voluntad que Dios ya reveló." },
              { texto: "Que los hermanos de la iglesia estén unidos", grupo: 0, explica: "La unidad de la iglesia es parte de la voluntad que Dios ya reveló." },
              { texto: "Que me den el trabajo que solicité", grupo: 1 },
              { texto: "Que nos mudemos a otra ciudad este año", grupo: 1 },
              { texto: "Que el viaje de la familia sea en diciembre", grupo: 1 },
            ],
            apoyo: "Dios ya reveló mucho de su voluntad en la Biblia: la salvación de los perdidos, la santidad de los suyos, la unidad de la iglesia",
            ref: "1 Juan 5:14-15",
            explica: "Dios ya reveló en la Biblia que quiere la salvación de los perdidos, la santidad de los suyos y la unidad de la iglesia: eso se pide con plena confianza. Cuando no sabemos, oramos con sinceridad y nos rendimos.",
          },
          {
            consigna: "Guías la oración del jueves. ¿Cómo orarás por cada petición: con plena confianza o rendido a lo que Dios quiera? Lleva cada petición a su grupo.",
            grupos: ["Con plena confianza: Dios ya lo dijo", "Rendidos: no sabemos qué quiere Dios"],
            frases: [
              { texto: "La salvación de los amigos que invitamos al culto", grupo: 0 },
              { texto: "La santidad de los nuevos creyentes", grupo: 0 },
              { texto: "La unidad entre los grupos de la iglesia", grupo: 0 },
              { texto: "Que el hermano Luis consiga la casa que vio", grupo: 1 },
              { texto: "Que la boda de Ana pueda ser en junio", grupo: 1 },
              { texto: "Que a la familia Ruiz le aprueben un préstamo", grupo: 1 },
            ],
            apoyo: "Cuando la Biblia lo dice claro, se ora con plena confianza",
            ref: "1 Juan 5:14-15",
            explica: "Cuando la Biblia lo dice claro, como la salvación de los perdidos, la santidad de los suyos y la unidad de la iglesia, se ora con plena confianza. Cuando no sabemos, oramos con sinceridad y nos rendimos: hágase tu voluntad.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña el Padre nuestro sobre Dios y su voluntad.",
            texto: "En el Padre nuestro, Jesús pone [[primero]] a Dios: antes de pedir por lo nuestro, pedimos que Dios sea [[honrado]] y que su voluntad se [[cumpla]].",
            distractores: ["último", "olvidado", "cambie"],
            errores: {
              "último": "En el Padre nuestro, Jesús pone primero a Dios.",
              olvidado: "Antes de pedir por lo nuestro, pedimos que Dios sea honrado.",
              cambie: "Pedimos que la voluntad de Dios se cumpla: hágase tu voluntad.",
            },
            apoyo: "Antes de pedir por lo nuestro, pedimos que Dios sea honrado y que su voluntad se cumpla",
            ref: "Mateo 6:9-10",
            explica: "En el Padre nuestro, Jesús pone primero a Dios: «santificado sea tu nombre. Venga tu reino. Hágase tu voluntad». Antes de pedir por lo nuestro, pedimos que Dios sea honrado.",
          },
          {
            consigna: "Completa dónde se conoce la voluntad de Dios y qué pasa al pedir conforme a ella.",
            texto: "Si pedimos conforme a su voluntad, Dios nos [[oye]]; por eso el que ora busca conocer esa voluntad en la [[Palabra]], donde Dios ya [[reveló]] mucho de ella.",
            distractores: ["olvida", "suerte", "ocultó"],
            errores: {
              olvida: "«si pedimos alguna cosa conforme a su voluntad, él nos oye».",
              suerte: "El que ora busca conocer la voluntad de Dios en su Palabra.",
              "ocultó": "Dios ya reveló mucho de su voluntad en la Biblia.",
            },
            apoyo: "Si pedimos conforme a su voluntad, él nos oye; por eso el que ora busca esa voluntad en la Palabra",
            ref: "1 Juan 5:14-15",
            explica: "Juan da una gran confianza: si pedimos alguna cosa conforme a su voluntad, él nos oye. Por eso el que ora busca conocer la voluntad de Dios en su Palabra.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Cuando la Biblia lo dice claro, se ora con plena confianza",
            ref: "1 Juan 5:14-15",
            situacion: "Guías la reunión de oración de los jueves. Hoy hay tres peticiones en la lista: la salvación de un vecino, una decisión de trabajo de la hermana Rosa y la unidad de dos ministerios que están peleados.",
            escenas: [
              {
                id: "e1",
                narra: "Empiezan por la salvación del vecino. Un hermano ora con dudas: Señor, si es tu voluntad, quizás algún día…",
                pregunta: "¿Qué enseñas al grupo antes de seguir?",
                opciones: [
                  { texto: "Que Dios ya reveló que quiere salvar a los perdidos: oren confiados.", valor: 2, explica: "Dios ya reveló mucho de su voluntad en la Biblia, como la salvación de los perdidos; cuando la Biblia lo dice claro, se ora con plena confianza.", siguiente: "e2" },
                  { texto: "Que nunca se sabe lo que Dios quiere, así que mejor orar sin esperar nada.", valor: 0, explica: "Dios ya reveló mucho de su voluntad en la Biblia: la salvación de los perdidos es parte de ella.", siguiente: "e1b" },
                  { texto: "Que oren por el vecino con fe, sin explicarles por qué pueden confiar.", valor: 1, explica: "Orar con fe está bien; conviene mostrarles que la Biblia ya dice que Dios quiere la salvación de los perdidos.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "El grupo ora sin ánimo por el vecino, y la reunión se enfría.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Les muestras que la salvación de los perdidos ya es voluntad de Dios.", valor: 2, explica: "Cuando la Biblia lo dice claro, se ora con plena confianza: si pedimos conforme a su voluntad, él nos oye.", siguiente: "e2" },
                  { texto: "Cambias de petición, porque esta no tiene ninguna respuesta segura de Dios.", valor: 0, explica: "La salvación de los perdidos es parte de la voluntad que Dios ya reveló: se ora con plena confianza.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Sigue la petición de la hermana Rosa: le ofrecieron un trabajo en otra ciudad y no sabe si aceptarlo.",
                pregunta: "¿Cómo guías la oración por ella?",
                opciones: [
                  { texto: "Oran con sinceridad por lo que ella siente, y se rinden: hágase tu voluntad.", valor: 2, explica: "Cuando no sabemos, oramos con sinceridad y nos rendimos: hágase tu voluntad." },
                  { texto: "Le declaran que acepte, como si ya supieran que esa es la voluntad de Dios.", valor: 0, explica: "Aquí no sabemos lo que Dios quiere: oramos con sinceridad y nos rendimos, hágase tu voluntad." },
                  { texto: "Oran para que Dios le muestre su voluntad, pero sin dejarla decir lo que siente.", valor: 1, explica: "Pedir que Dios muestre su voluntad está bien, pero orar conforme a su voluntad no es callar lo que sentimos." },
                ],
              },
              {
                id: "e3",
                narra: "Por último, oran por los dos ministerios peleados. Un hermano dice: Esto no va a cambiar; no sé para qué oramos.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que la unidad de la iglesia es voluntad de Dios, y él nos oye.", valor: 2, explica: "La unidad de la iglesia es parte de la voluntad que Dios ya reveló, y si pedimos conforme a su voluntad, él nos oye." },
                  { texto: "Que tiene razón, y que es mejor no meterse en los problemas ajenos.", valor: 0, explica: "La unidad de la iglesia es voluntad revelada de Dios: se ora por ella con plena confianza." },
                  { texto: "Que sigan orando, aunque nadie sepa si a Dios le importa la unidad.", valor: 1, explica: "Seguir orando está bien, pero sí lo sabemos: la unidad de la iglesia es parte de la voluntad que Dios reveló." },
                ],
              },
            ],
          },
          {
            apoyo: "Cuando no sabemos, oramos con sinceridad y nos rendimos: hágase tu voluntad",
            ref: "Mateo 26:39",
            situacion: "Enseñas a orar a un grupo de jóvenes en la escuela dominical. Hoy practican cómo orar conforme a la voluntad de Dios con peticiones reales del grupo.",
            escenas: [
              {
                id: "e1",
                narra: "Daniela dice: Quiero orar para que mi primo, que no cree, conozca a Cristo. Pero no sé si es la voluntad de Dios.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que la Biblia ya dice que Dios quiere salvar a los perdidos: que ore confiada.", valor: 2, explica: "Dios ya reveló mucho de su voluntad en la Biblia, como la salvación de los perdidos: se ora con plena confianza.", siguiente: "e2" },
                  { texto: "Que nadie puede saberlo, y que ore solo si siente en ese momento que debe hacerlo.", valor: 0, explica: "Dios ya reveló en la Biblia que quiere la salvación de los perdidos.", siguiente: "e1b" },
                  { texto: "Que ore por su primo y que al final agregue, por si acaso: si es tu voluntad.", valor: 1, explica: "No está mal rendirse, pero aquí la Biblia lo dice claro: Dios quiere la salvación de los perdidos, y se ora con plena confianza.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Daniela se queda dudando y no ora por su primo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le muestras que la salvación de los perdidos ya es voluntad revelada.", valor: 2, explica: "Cuando la Biblia lo dice claro, se ora con plena confianza.", siguiente: "e2" },
                  { texto: "La dejas así: si no siente orar por su primo, es mejor que no lo haga.", valor: 0, explica: "Dios ya reveló que quiere la salvación de los perdidos: eso se pide con plena confianza.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Pablo, otro joven, dice: Yo le pido a Dios que mi equipo gane el campeonato, y le digo que tiene que hacerlo.",
                pregunta: "¿Qué le enseñas?",
                opciones: [
                  { texto: "Que una oración madura no busca que Dios haga lo que queremos.", valor: 2, explica: "Una oración madura no busca que Dios haga nuestra voluntad, sino que su voluntad se haga en nosotros y en el mundo." },
                  { texto: "Que siga así: si lo pide con firmeza, Dios tiene que cumplírselo.", valor: 0, explica: "Una oración madura no busca que Dios haga nuestra voluntad." },
                  { texto: "Que le pida a Dios solo las cosas que esté seguro de que recibirá.", valor: 0, explica: "Cuando no sabemos, también oramos, pero con sinceridad y rindiéndonos: hágase tu voluntad." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, Marta cuenta que su papá perdió el trabajo y que tiene miedo, pero que le da vergüenza decírselo a Dios.",
                pregunta: "¿Qué le enseñas con Getsemaní?",
                opciones: [
                  { texto: "Que Jesús derramó su angustia con sinceridad, y después se rindió.", valor: 2, explica: "En Getsemaní, Jesús derramó su angustia con sinceridad y se rindió: no sea como yo quiero, sino como tú." },
                  { texto: "Que a Dios no se le cuentan los miedos: solo se le dice hágase tu voluntad.", valor: 0, explica: "Orar conforme a la voluntad de Dios no es callar lo que sentimos: Jesús derramó su angustia." },
                  { texto: "Que le diga a Dios lo que siente, sin hablarle de rendirse a su voluntad.", valor: 1, explica: "Derramar lo que sentimos está bien; Jesús también se rindió: no sea como yo quiero, sino como tú." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre la oración y la voluntad de Dios tiene un error. Tócala.",
            frases: [
              "En el Padre nuestro, Jesús pone primero a Dios.",
              "Una oración madura busca que Dios haga nuestra voluntad.",
              "Si pedimos conforme a su voluntad, Dios nos oye.",
              "El que ora busca conocer la voluntad de Dios en su Palabra.",
            ],
            malo: 1,
            correccion: "Una oración madura no busca que Dios haga nuestra voluntad, sino que su voluntad se haga en nosotros y en el mundo.",
            apoyo: "Una oración madura no busca que Dios haga nuestra voluntad, sino que su voluntad se haga en nosotros y en el mundo",
            explica: "La oración pone primero a Dios: hágase tu voluntad. Por eso el que ora busca esa voluntad en la Palabra.",
          },
          {
            consigna: "Una de estas frases sobre cómo se busca la voluntad de Dios al orar tiene un error. Tócala.",
            frases: [
              "Dios ya reveló mucho de su voluntad en la Biblia.",
              "Cuando la Biblia lo dice claro, se ora con plena confianza.",
              "Cuando no sabemos lo que Dios quiere, es mejor no orar.",
              "Hágase tu voluntad es la oración más difícil y la más segura.",
            ],
            malo: 2,
            correccion: "Cuando no sabemos, oramos con sinceridad y nos rendimos: hágase tu voluntad.",
            apoyo: "Cuando no sabemos, oramos con sinceridad y nos rendimos: hágase tu voluntad",
            explica: "Cuando la Biblia lo dice claro, se ora con plena confianza; cuando no sabemos, también oramos, con sinceridad, y nos rendimos.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Orar conforme a la voluntad de Dios no es callar lo que sentimos, sino confiar en él más que en nuestros deseos",
            ref: "Mateo 26:39",
            clave: {
              id: "pr-intercesion-1-3-a7-1",
              tipo: "corta",
              pregunta: "¿Qué enseña la oración de Jesús en Getsemaní sobre orar conforme a la voluntad de Dios?",
              ideas: [
                { id: "angustia", peso: 50, texto: "Que Jesús derramó su angustia con sinceridad: orar así no es callar lo que sentimos.", formas: ["derram*", "angustia", "con sinceridad", "lo que (sentimos|siente|sentia|siento)", "no es callar", "sin callar", "pase de mi", "esta copa"] },
                { id: "rindio", peso: 50, texto: "Que se rindió: no sea como yo quiero, sino como tú; confió en el Padre más que en sus deseos.", formas: ["se rindio", "rendi*", "rindio", "sino como tu", "no sea como yo", "como el padre (quiere|quiera|queria)", "lo que el padre (quiere|quiera|queria)", "lo que tu (quieres|quieras)", "acept* (la|su) voluntad", "se someti*", "confi* en (el|dios) mas", "confi* en el padre", "mas que en (sus|nuestros|mis) deseos"] },
              ],
              errores: [
                { id: "callar", texto: "Orar conforme a la voluntad de Dios no es callar lo que sentimos: Jesús derramó su angustia.", formas: ["callo lo que", "callar lo que (siente|sentimos|sentia|siento)", "hay que callar", "no se le (cuentan|cuenta|dice)", "sin decir nada"], anula: "angustia" },
              ],
              modelo: "Jesús derramó su angustia con sinceridad: pase de mí esta copa. Y se rindió: no sea como yo quiero, sino como tú. Orar así no es callar lo que sentimos, sino confiar en Dios más que en nuestros deseos.",
            },
          },
          {
            apoyo: "Jesús en Getsemaní derramó su angustia y se rindió: no sea como yo quiero, sino como tú",
            ref: "Mateo 26:39",
            clave: {
              id: "pr-intercesion-1-3-a7-2",
              tipo: "corta",
              pregunta: "Una joven del grupo de oración dice que, si se rinde a la voluntad de Dios, ya no puede contarle lo que siente. ¿Qué le enseñas con el ejemplo de Jesús en Getsemaní?",
              ideas: [
                { id: "sinceridad", peso: 50, texto: "Que Jesús derramó su angustia con sinceridad ante el Padre: le dijo pase de mí esta copa.", formas: ["derram*", "angustia", "sincer*", "pase de mi", "copa", "no es callar", "sin callar", "le dijo al padre", "le dijo lo que", "le conto lo que"] },
                { id: "rendirse", peso: 50, texto: "Que después se rindió: no sea como yo quiero, sino como tú.", formas: ["se rindio", "rindio", "sino como tu", "no sea como yo", "lo que tu (quieres|quieras)", "acept* (la|su) voluntad", "se someti*", "confi* en (el|dios) mas", "confi* en el padre", "mas que en (sus|nuestros|mis) deseos"] },
              ],
              modelo: "Le enseño que Jesús derramó su angustia con sinceridad y le dijo al Padre: pase de mí esta copa. Después se rindió: no sea como yo quiero, sino como tú. Rendirse no es callar lo que sentimos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. ¿Para qué orar si Dios ya sabe?
    "intercesion-1-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Después de decir que el Padre ya sabe, ¿qué hace Jesús en los versículos siguientes?", reverso: "Enseña a orar.", apoyo: "Y sin embargo, en los versículos siguientes, Jesús enseña a orar" },
              { frente: "¿Por qué no hacen falta vanas repeticiones?", reverso: "Porque el Padre ya sabe, y no se convence por la cantidad de palabras.", apoyo: "Por eso no hacen falta «vanas repeticiones», como si Dios se convenciera por la cantidad de palabras" },
              { frente: "Según Santiago, ¿por qué a veces no tenemos lo que deseamos?", reverso: "Porque no pedimos.", apoyo: "Santiago muestra que la oración cambia las cosas: «no tenéis lo que deseáis, porque no pedís»" },
              { frente: "¿Qué hace la oración en nosotros?", reverso: "Nos hace depender de Dios y conocerlo.", apoyo: "La oración nos cambia a nosotros: nos hace depender de Dios y conocerlo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué decidió Dios sobre la oración de su pueblo?", reverso: "Obrar por medio de ella.", apoyo: "Dios decidió obrar por medio de la oración de su pueblo" },
              { frente: "Según Santiago, ¿por qué algunos piden y no reciben?", reverso: "Porque piden mal, para gastar en sus deleites.", apoyo: "Pero también advierte: «Pedís, y no recibís, porque pedís mal, para gastar en vuestros deleites»" },
              { frente: "¿De qué hablan pedir, buscar y llamar?", reverso: "De una oración insistente y confiada.", apoyo: "Pedir, buscar y llamar hablan de una oración insistente y confiada" },
              { frente: "¿Qué es pedir bien?", reverso: "Pedir para la gloria de Dios y el bien de otros.", apoyo: "Pedir bien es pedir para la gloria de Dios y el bien de otros, no solo para los propios deleites" },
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
            consigna: "Si Dios ya sabe lo que necesitamos, ¿para qué orar? Une cada parte de la respuesta con lo que le corresponde.",
            pares: [
              ["Dios estableció la oración", "Como un medio para obrar"],
              ["La oración nos cambia", "Nos hace depender de Dios y conocerlo"],
              ["La oración nos une", "A la obra de Dios en el mundo"],
              ["Dios ya sabe lo que necesitamos", "Por eso no hacen falta vanas repeticiones"],
            ],
            apoyo: "La oración también nos cambia y nos une a su obra",
            explica: "Dios ya sabe lo que necesitamos, y por eso no hacen falta vanas repeticiones; pero él estableció la oración como medio para obrar, y la oración nos cambia y nos une a su obra.",
          },
          {
            consigna: "Une cada pasaje con lo que enseña sobre por qué orar.",
            pares: [
              ["Mateo 6:7-8", "El Padre ya sabe: no hacen falta vanas repeticiones"],
              ["Santiago 4:2", "No tenemos lo que deseamos porque no pedimos"],
              ["Santiago 4:3", "Se pide y no se recibe cuando se pide mal"],
              ["Lucas 11:9-10", "Pedir, buscar y llamar: una oración insistente"],
            ],
            apoyo: "Si Dios ya sabe lo que necesitamos, ¿para qué orar? Es una pregunta honesta, y la Biblia la responde",
            ref: "Mateo 6:7-8; Santiago 4:2-3",
            explica: "Jesús enseña que el Padre ya sabe lo que necesitamos, y aun así enseña a orar; Santiago muestra que no tenemos porque no pedimos, o porque pedimos mal; y Jesús anima a pedir, buscar y llamar.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Según Santiago 4:2, ¿por qué no tenemos lo que deseamos? Toca las palabras que lo dicen.",
            texto: "no tenéis lo que deseáis, [[porque no pedís]]",
            apoyo: "Dios estableció la oración como un medio para obrar: no tenemos porque no pedimos",
            ref: "Santiago 4:2",
            explica: "Santiago muestra que la oración cambia las cosas: no tenéis lo que deseáis, porque no pedís. Dios decidió obrar por medio de la oración de su pueblo.",
          },
          {
            consigna: "Jesús promete que al que pide se le dará. ¿Qué tres cosas manda hacer en Lucas 11:9? Toca las palabras que lo dicen.",
            texto: "[[Pedid]], y se os dará; [[buscad]], y hallaréis; [[llamad]], y se os abrirá",
            apoyo: "Pedir, buscar y llamar hablan de una oración insistente y confiada",
            ref: "Lucas 11:9-10",
            explica: "Jesús anima a pedir, buscar y llamar, con la promesa de que se nos dará: Dios decidió obrar por medio de la oración de su pueblo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Pide bien o pide mal? Lleva cada petición a su grupo.",
            grupos: ["Pide bien", "Pide mal"],
            frases: [
              { texto: "Pide trabajo para mantener a su familia y ayudar a otros", grupo: 0 },
              { texto: "Pide sabiduría para servir mejor a la iglesia", grupo: 0 },
              { texto: "Pide por un amigo que pasa necesidad", grupo: 0 },
              { texto: "Pide dinero solo para darse lujos", grupo: 1, explica: "Es pedir para gastar en los propios deleites." },
              { texto: "Pide un ascenso solo para presumir ante todos", grupo: 1, explica: "Es pedir solo para los propios deleites, no para la gloria de Dios." },
              { texto: "Pide cosas nada más para su propio gusto", grupo: 1 },
            ],
            apoyo: "Pedir bien es pedir para la gloria de Dios y el bien de otros, no solo para los propios deleites",
            ref: "Santiago 4:3",
            explica: "Pedir bien es pedir para la gloria de Dios y el bien de otros; pedir mal es pedir solo para gastar en los propios deleites.",
          },
          {
            consigna: "En la lista del grupo de oración hay de todo. ¿Cada petición busca la gloria de Dios y el bien de otros, o solo los propios deleites? Lleva cada petición a su grupo.",
            grupos: ["Gloria de Dios y bien de otros", "Solo para los propios deleites"],
            frases: [
              { texto: "Que Dios use el culto del sábado para salvar a muchos", grupo: 0 },
              { texto: "Que el hermano Pedro encuentre trabajo para su familia", grupo: 0 },
              { texto: "Que la iglesia tenga sabiduría para ayudar a los necesitados", grupo: 0 },
              { texto: "Que me toque el mejor carro, para que todos me envidien", grupo: 1 },
              { texto: "Que me suban el sueldo, para gastarlo todo en mis gustos", grupo: 1 },
              { texto: "Que Dios me dé dinero para fiestas y lujos", grupo: 1 },
            ],
            apoyo: "Se pide con insistencia y confianza, y se pide bien: para la gloria de Dios y no solo para los propios deleites",
            ref: "Santiago 4:3",
            explica: "Pedir bien es pedir para la gloria de Dios y el bien de otros, no solo para los propios deleites: Santiago advierte que se pide y no se recibe cuando se pide mal.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 0,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Dios ya sabe lo que necesitamos, y por eso no hacen falta vanas repeticiones; pero él mismo estableció la oración como medio para obrar: no tenemos porque no pedimos",
            ref: "Mateo 6:7-8; Santiago 4:2",
            titulo: "La lista de la cadena de oración",
            relato: [
              "Coordinas la cadena de oración de tu iglesia. Cada semana envías a los intercesores la lista de peticiones.",
              "Tomás, un intercesor nuevo, te escribe: Si Dios ya sabe lo que necesita cada familia, ¿para qué le mandamos la lista? Siento que solo le informamos lo que ya sabe.",
              "Otra hermana de la cadena, en cambio, cree que hay que repetir cada petición cien veces para que Dios la atienda.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes primero a Tomás?",
                opciones: [
                  { texto: "Que Dios ya sabe, pero él mismo estableció la oración como medio para obrar.", bien: true, explica: "Dios ya sabe lo que necesitamos, pero él mismo estableció la oración como medio para obrar: no tenemos porque no pedimos." },
                  { texto: "Que tiene razón: si Dios ya sabe todo, la cadena de oración no sirve para nada.", explica: "Dios estableció la oración como un medio para obrar: no tenemos porque no pedimos." },
                  { texto: "Que Dios no se entera de lo que pasa en cada familia hasta que se lo contamos.", explica: "Jesús lo dijo claro: el Padre sabe de qué cosas tenemos necesidad antes que le pidamos." },
                  { texto: "Que oramos solo por costumbre, aunque la oración no cambie nada en el mundo.", explica: "Santiago muestra que la oración cambia las cosas: Dios decidió obrar por medio de la oración de su pueblo." },
                ],
                apoyo: "Dios decidió obrar por medio de la oración de su pueblo",
                explica: "Jesús dijo que el Padre sabe lo que necesitamos y, en los versículos siguientes, enseñó a orar: Dios decidió obrar por medio de la oración de su pueblo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué otra razón le das a Tomás para seguir orando por la lista?",
                opciones: [
                  { texto: "Que la oración nos cambia: nos hace depender de Dios y conocerlo.", bien: true, explica: "La oración nos cambia a nosotros: nos hace depender de Dios y conocerlo, y nos une a su obra." },
                  { texto: "Que la oración sirve para que Dios se entere de lo que nos hace falta.", explica: "La oración no informa a Dios: lo honra y nos transforma." },
                  { texto: "Que orando mucho juntamos méritos para que Dios nos premie después.", explica: "La oración nos cambia a nosotros: nos hace depender de Dios y conocerlo." },
                  { texto: "Que la oración solo sirve para sentirnos mejor, pero no cambia nada.", explica: "La oración cambia las cosas: «no tenéis lo que deseáis, porque no pedís»." },
                ],
                apoyo: "La oración nos cambia a nosotros: nos hace depender de Dios y conocerlo",
                explica: "La oración no informa a Dios: lo honra y nos transforma, y nos une a la obra de Dios en el mundo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices a la hermana que quiere repetir cada petición cien veces?",
                opciones: [
                  { texto: "Que no hacen falta vanas repeticiones: Dios no se convence por cantidad.", bien: true, explica: "No hacen falta vanas repeticiones, como si Dios se convenciera por la cantidad de palabras." },
                  { texto: "Que hace bien: mientras más veces se repita, más seguro es que Dios oiga.", explica: "Dios no se convence por la cantidad de palabras: no hacen falta vanas repeticiones." },
                  { texto: "Que ya no ore por la lista, porque Dios lo sabe todo y no hace falta pedir.", explica: "Dios ya sabe, pero él mismo estableció la oración como medio para obrar: no tenemos porque no pedimos." },
                  { texto: "Que mejor la repita diez veces, porque cien ya es demasiado para un día.", explica: "No es cuestión de cuántas veces: no hacen falta vanas repeticiones." },
                ],
                apoyo: "Por eso no hacen falta «vanas repeticiones», como si Dios se convenciera por la cantidad de palabras",
                explica: "Dios ya sabe lo que necesitamos: por eso no hacen falta vanas repeticiones. Se pide con insistencia y confianza, no para convencerlo con muchas palabras.",
              },
              {
                tipo: "explica",
                apoyo: "Dios estableció la oración como un medio para obrar: no tenemos porque no pedimos",
                clave: {
                  id: "pr-intercesion-1-4-a5-1",
                  tipo: "corta",
                  pregunta: "Escribe en pocas palabras tu respuesta a Tomás: ¿para qué orar si Dios ya sabe lo que necesita cada familia?",
                  ideas: [
                    { id: "medio", peso: 50, texto: "Que Dios mismo estableció la oración como medio para obrar: no tenemos porque no pedimos.", formas: ["como medio", "como un medio", "es (el|un) medio", "el medio que", "medio para obrar", "obrar por medio", "decidio obrar", "establecio la oracion", "no tenemos porque no pedimos", "no tenemos lo que"] },
                    { id: "cambia", peso: 50, texto: "Que la oración nos cambia: nos hace depender de Dios y conocerlo, y nos une a su obra.", formas: ["nos cambia", "nos transforma", "depend* de dios", "depend* de el", "conocer* a dios", "conocerlo", "nos une a su obra", "a su obra", "lo honra"] },
                  ],
                  modelo: "Le diría que Dios ya sabe, pero él mismo estableció la oración como medio para obrar: no tenemos porque no pedimos. Además, la oración nos cambia, nos hace depender de Dios y nos une a su obra.",
                },
              },
            ],
          },
          {
            apoyo: "Y sin embargo, en los versículos siguientes, Jesús enseña a orar",
            ref: "Mateo 6:8; Santiago 4:2-3",
            titulo: "Una pregunta honesta en la clase",
            relato: [
              "Enseñas a orar en la clase de los nuevos creyentes. Hoy lees Mateo 6:8: el Padre sabe lo que necesitamos antes de que se lo pidamos.",
              "Andrés levanta la mano: Entonces no entiendo para qué orar. ¿No sería más humilde no pedirle nada a Dios?",
              "Después, Sara confiesa que ella sí pide mucho, pero casi siempre cosas para darse gustos.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le muestras a Andrés en los versículos que siguen en Mateo 6?",
                opciones: [
                  { texto: "Que, después de decir que el Padre sabe, Jesús enseña a orar.", bien: true, explica: "Jesús dijo que el Padre sabe lo que necesitamos y, sin embargo, en los versículos siguientes enseña a orar." },
                  { texto: "Que Jesús dice que, como el Padre ya sabe, no hace falta orar.", explica: "En los versículos siguientes, Jesús enseña a orar." },
                  { texto: "Que Jesús manda repetir mucho las peticiones para convencer al Padre.", explica: "No hacen falta vanas repeticiones, como si Dios se convenciera por la cantidad de palabras." },
                  { texto: "Que Jesús deja la oración solo para los que todavía no conocen a Dios.", explica: "Y sin embargo, en los versículos siguientes, Jesús enseña a orar." },
                ],
                apoyo: "Y sin embargo, en los versículos siguientes, Jesús enseña a orar",
                explica: "Jesús lo dijo claro: el Padre sabe lo que necesitamos; y sin embargo, en los versículos siguientes, enseña a orar.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué texto de Santiago le lees a Andrés?",
                opciones: [
                  { texto: "Santiago 4:2: no tenemos lo que deseamos porque no pedimos.", bien: true, explica: "Santiago muestra que la oración cambia las cosas: «no tenéis lo que deseáis, porque no pedís»." },
                  { texto: "Santiago 4:2: pedirle cosas a Dios es siempre una falta de humildad.", explica: "Santiago dice lo contrario: «no tenéis lo que deseáis, porque no pedís»." },
                  { texto: "Santiago 4:2: Dios da lo mismo, pidamos o no le pidamos nada.", explica: "Dios decidió obrar por medio de la oración de su pueblo: no tenemos porque no pedimos." },
                  { texto: "Santiago 4:2: solo reciben algo los que piden muchas horas al día.", explica: "Santiago no habla de horas: dice que no tenemos porque no pedimos." },
                ],
                apoyo: "Santiago muestra que la oración cambia las cosas: «no tenéis lo que deseáis, porque no pedís»",
                explica: "Santiago muestra que la oración cambia las cosas: Dios decidió obrar por medio de la oración de su pueblo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le enseñas a Sara sobre sus peticiones?",
                opciones: [
                  { texto: "Que pedir bien es pedir para la gloria de Dios y el bien de otros.", bien: true, explica: "Pedir bien es pedir para la gloria de Dios y el bien de otros, no solo para los propios deleites." },
                  { texto: "Que siga así: Dios le da todo lo que se le pide, sea para lo que sea.", explica: "Santiago advierte: «Pedís, y no recibís, porque pedís mal, para gastar en vuestros deleites»." },
                  { texto: "Que deje de pedirle cosas a Dios, porque todo pedido es egoísta.", explica: "Dios estableció la oración como un medio para obrar: el problema no es pedir, sino pedir mal." },
                  { texto: "Que pida lo mismo, pero con más fe, y así seguro que lo va a recibir.", explica: "El problema es para qué pide: se pide y no se recibe cuando se pide mal, para los propios deleites." },
                ],
                apoyo: "Pedir bien es pedir para la gloria de Dios y el bien de otros, no solo para los propios deleites",
                explica: "Santiago advierte que se pide y no se recibe cuando se pide mal, para gastar en los propios deleites: pedir bien es pedir para la gloria de Dios y el bien de otros.",
              },
              {
                tipo: "explica",
                apoyo: "La oración no informa a Dios: lo honra y nos transforma",
                clave: {
                  id: "pr-intercesion-1-4-a5-2",
                  tipo: "corta",
                  pregunta: "Escribe lo que le dirías a Andrés sobre si es más humilde no pedirle nada a Dios.",
                  ideas: [
                    { id: "medio", peso: 50, texto: "Que Dios mismo estableció la oración como medio para obrar: no tenemos porque no pedimos.", formas: ["como medio", "como un medio", "es (el|un) medio", "el medio que", "medio para obrar", "obrar por medio", "decidio obrar", "establecio la oracion", "no tenemos porque no pedimos", "no tenemos lo que"] },
                    { id: "honra", peso: 50, texto: "Que la oración no informa a Dios: lo honra y nos transforma, y nos hace depender de él.", formas: ["lo honra", "honra* a dios", "nos transforma", "nos cambia", "depend* de dios", "depend* de el", "conocer* a dios", "conocerlo"] },
                  ],
                  modelo: "Le diría que no es más humilde no pedir: Dios mismo estableció la oración como medio para obrar, y no tenemos porque no pedimos. La oración no informa a Dios: lo honra y nos hace depender de él.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la oración como medio que Dios estableció: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Dios decidió obrar por medio de la oración de su pueblo.", verdad: true, explica: "Por eso Santiago dice: no tenéis lo que deseáis, porque no pedís.", apoyo: "Dios decidió obrar por medio de la oración de su pueblo" },
              { texto: "Como Dios ya lo sabe todo, la oración no cambia nada.", verdad: false, explica: "Santiago muestra que la oración cambia las cosas: Dios decidió obrar por medio de la oración de su pueblo.", apoyo: "Santiago muestra que la oración cambia las cosas: «no tenéis lo que deseáis, porque no pedís»", ref: "Santiago 4:2" },
              { texto: "La oración nos une a la obra de Dios en el mundo.", verdad: true, explica: "La oración no solo pide: nos une a la obra de Dios en el mundo.", apoyo: "La oración nos une a la obra de Dios en el mundo" },
            ],
          },
          {
            consigna: "Sobre lo que hace la oración: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Dios obra igual, pida o no pida su pueblo.", verdad: false, explica: "Dios estableció la oración como un medio para obrar: no tenemos porque no pedimos.", apoyo: "Dios estableció la oración como un medio para obrar: no tenemos porque no pedimos" },
              { texto: "Según Santiago, a veces no tenemos lo que deseamos porque no pedimos.", verdad: true, explica: "Santiago lo dice así: «no tenéis lo que deseáis, porque no pedís».", apoyo: "Santiago muestra que la oración cambia las cosas: «no tenéis lo que deseáis, porque no pedís»", ref: "Santiago 4:2" },
              { texto: "La oración nos hace depender de Dios y conocerlo.", verdad: true, explica: "La oración nos cambia a nosotros: nos hace depender de Dios y conocerlo.", apoyo: "La oración nos cambia a nosotros: nos hace depender de Dios y conocerlo" },
              { texto: "Oramos para informarle a Dios lo que todavía no sabe.", verdad: false, explica: "El Padre sabe de qué cosas tenemos necesidad antes que le pidamos: la oración no informa a Dios, lo honra.", apoyo: "La oración no informa a Dios: lo honra y nos transforma" },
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
            apoyo: "Pedir bien es pedir para la gloria de Dios y el bien de otros, no solo para los propios deleites",
            ref: "Santiago 4:3",
            clave: {
              id: "pr-intercesion-1-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es pedir bien y qué es pedir mal, según Santiago 4:3 y la lección?",
              ideas: [
                { id: "bien", peso: 50, texto: "Pedir bien es pedir para la gloria de Dios y el bien de otros.", formas: ["gloria de dios", "para su gloria", "glorific*", "bien de otros", "bien de los demas", "bien de los otros", "por otros", "por los demas", "para otros", "para los demas", "ayudar a otros", "ayudar a los demas"] },
                { id: "mal", peso: 50, texto: "Pedir mal es pedir solo para gastar en los propios deleites.", formas: ["deleites", "deleite", "gustos", "placeres", "caprichos", "lujos", "egoism*", "egoist*", "para gastar", "solo para (mi|uno|si|mis|nuestros|sus|nosotros)"] },
              ],
              errores: [
                { id: "al-reves", texto: "Es al revés: pedir por otros y para la gloria de Dios es pedir bien; pedir solo para los propios deleites es pedir mal.", formas: ["mal es pedir por (otros|los)", "mal es pedir para otros", "mal es pedir para la gloria"], anula: "bien" },
              ],
              modelo: "Pedir bien es pedir para la gloria de Dios y el bien de otros. Pedir mal es pedir solo para gastar en los propios deleites, como advierte Santiago: pedís, y no recibís, porque pedís mal.",
            },
          },
          {
            apoyo: "Se pide con insistencia y confianza, y se pide bien: para la gloria de Dios y no solo para los propios deleites",
            ref: "Santiago 4:3",
            clave: {
              id: "pr-intercesion-1-4-a7-2",
              tipo: "corta",
              pregunta: "En el grupo de oración, una hermana pide un carro nuevo solo para que la envidien. ¿Qué le enseñas sobre pedir bien?",
              ideas: [
                { id: "mal", peso: 50, texto: "Que eso es pedir mal, solo para los propios deleites, y así se pide y no se recibe.", formas: ["pedir mal", "pide mal", "pedis mal", "deleites", "deleite", "gustos", "lujos", "egoism*", "egoist*", "para gastar", "no (recibe|recibis|recibimos|recibira|reciben)"] },
                { id: "bien", peso: 50, texto: "Que pedir bien es pedir para la gloria de Dios y el bien de otros.", formas: ["gloria de dios", "para su gloria", "glorific*", "bien de otros", "bien de los demas", "bien de los otros", "por otros", "por los demas", "para otros", "para los demas", "ayudar a otros", "ayudar a los demas"] },
              ],
              modelo: "Le enseño que eso es pedir mal, solo para sus propios deleites, y Santiago dice que así se pide y no se recibe. Pedir bien es pedir para la gloria de Dios y el bien de otros.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Cuando Dios dice no o espera
    "intercesion-1-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le pidió Pablo al Señor tres veces?", reverso: "Que le quitara el aguijón en la carne.", apoyo: "Pablo tuvo un aguijón en la carne y oró: «tres veces he rogado al Señor, que lo quite de mí»" },
              { frente: "¿Qué le dijo Dios a Habacuc, que esperaba una respuesta?", reverso: "Le dijo: «aunque tardare, espéralo, porque sin duda vendrá».", apoyo: "A Habacuc, que esperaba una respuesta, Dios le dijo: «aunque tardare, espéralo, porque sin duda vendrá, no tardará»" },
              { frente: "¿Qué es perseverar en la oración?", reverso: "Seguir confiando en Dios, no presionarlo.", apoyo: "Perseverar en la oración no es presionar a Dios: es seguir confiando en él" },
              { frente: "Cuando Dios dice no, ¿qué da?", reverso: "Algo mejor, como su gracia en la debilidad.", apoyo: "No: Dios da algo mejor, como su gracia en la debilidad" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué le respondió el Señor a Pablo?", reverso: "«Bástate mi gracia; porque mi poder se perfecciona en la debilidad».", apoyo: "La respuesta fue otra: «Bástate mi gracia; porque mi poder se perfecciona en la debilidad»" },
              { frente: "¿Son los tiempos de Dios como los nuestros?", reverso: "No, pero él cumple.", apoyo: "Los tiempos de Dios no son los nuestros, pero él cumple" },
              { frente: "Según Lucas 18:1, ¿sobre qué enseñó Jesús una parábola?", reverso: "Sobre la necesidad de orar siempre, y no desmayar.", apoyo: "Por eso Jesús enseñó una parábola «sobre la necesidad de orar siempre, y no desmayar»" },
              { frente: "¿Qué es un no de Dios?", reverso: "También una respuesta de amor.", apoyo: "Un no de Dios también es una respuesta de amor" },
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
            consigna: "Une cada respuesta de Dios con lo que significa.",
            pares: [
              ["Sí", "Dios concede lo que pedimos"],
              ["No", "Dios da algo mejor, como su gracia en la debilidad"],
              ["Espera", "Dios cumple a su tiempo"],
              ["En todos los casos", "Dios oyó"],
            ],
            apoyo: "En todos los casos, Dios oyó",
            explica: "Dios responde sí, no o espera: concede lo que pedimos, da algo mejor o cumple a su tiempo. En todos los casos, Dios oyó.",
          },
          {
            consigna: "Une cada uno con lo que enseña la lección sobre las respuestas de Dios.",
            pares: [
              ["Pablo", "Pidió que le quitara el aguijón y recibió gracia"],
              ["Habacuc", "Esperaba una respuesta y Dios le dijo: espéralo"],
              ["La parábola de Lucas 18:1", "Enseña a orar siempre y no desmayar"],
              ["Todo creyente", "Ha orado por algo que no llegó o que tardó"],
            ],
            apoyo: "Dios oye siempre, pero no siempre responde como pedimos",
            ref: "2 Corintios 12:8-9; Habacuc 2:3",
            explica: "A Pablo, Dios le dijo: bástate mi gracia; a Habacuc: aunque tardare, espéralo; y Jesús enseñó a orar siempre y no desmayar. Todo creyente ha orado por algo que no llegó o que tardó, pero Dios oye siempre.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Pablo oró por su aguijón en la carne. ¿Cuántas veces rogó al Señor? Toca las palabras que lo dicen.",
            texto: "[[tres veces]] he rogado al Señor, que lo quite de mí",
            apoyo: "Pablo tuvo un aguijón en la carne y oró: «tres veces he rogado al Señor, que lo quite de mí»",
            ref: "2 Corintios 12:8",
            explica: "Pablo tuvo un aguijón en la carne y rogó tres veces al Señor que lo quitara. Dios oyó, pero respondió con algo mejor que lo que Pablo pedía.",
          },
          {
            consigna: "¿Qué le respondió el Señor a Pablo, y dónde dijo que se perfecciona su poder? Toca las palabras que lo dicen.",
            texto: "[[Bástate mi gracia]]; porque mi poder se perfecciona [[en la debilidad]]",
            apoyo: "La respuesta fue otra: «Bástate mi gracia; porque mi poder se perfecciona en la debilidad»",
            ref: "2 Corintios 12:9",
            explica: "La respuesta fue otra: bástate mi gracia; porque mi poder se perfecciona en la debilidad. Dios oyó, pero respondió con algo mejor que lo que Pablo pedía.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Persevera en la oración como enseñó Jesús o no? Lleva cada frase a su grupo.",
            grupos: ["Persevera: sigue confiando en Dios", "No persevera como enseñó Jesús"],
            frases: [
              { texto: "Sigue orando aunque la respuesta tarde", grupo: 0 },
              { texto: "Ora siempre y no desmaya", grupo: 0 },
              { texto: "Espera, porque Dios cumple a su tiempo", grupo: 0 },
              { texto: "Le pone a Dios una fecha para responder", grupo: 1, explica: "Perseverar no es presionar a Dios: es seguir confiando en él." },
              { texto: "Insiste para obligar a Dios a cambiar", grupo: 1, explica: "Perseverar en la oración no es presionar a Dios." },
              { texto: "Deja de orar porque la respuesta tarda", grupo: 1, explica: "Jesús enseñó la necesidad de orar siempre, y no desmayar." },
            ],
            apoyo: "Perseverar en la oración no es presionar a Dios: es seguir confiando en él",
            ref: "Lucas 18:1",
            explica: "Jesús enseñó la necesidad de orar siempre, y no desmayar. Perseverar no es presionar a Dios: es seguir confiando en él, que cumple a su tiempo.",
          },
          {
            consigna: "En el grupo de intercesión, cada uno cuenta qué hace cuando la respuesta tarda. ¿Es perseverar en la oración o no? Lleva cada frase a su grupo.",
            grupos: ["Es perseverar en la oración", "No es perseverar en la oración"],
            frases: [
              { texto: "Llevo años orando por mi hermano y sigo confiando", grupo: 0 },
              { texto: "Cada mañana le vuelvo a presentar a Dios mi petición", grupo: 0 },
              { texto: "Aunque tarde, espero en Dios, porque él cumple", grupo: 0 },
              { texto: "Le dije a Dios que, si no responde este mes, me rindo", grupo: 1, explica: "Ponerle plazos a Dios es presionarlo, y perseverar no es presionar a Dios." },
              { texto: "Ya no oro por eso, porque Dios no contestó rápido", grupo: 1, explica: "Jesús enseñó a orar siempre, y no desmayar." },
              { texto: "Insisto para que Dios no tenga más remedio que dármelo", grupo: 1, explica: "Perseverar no es presionar a Dios: es seguir confiando en él." },
            ],
            apoyo: "Por eso hay que orar siempre y no desmayar, confiando en que Dios responde sí, no o espera, siempre para nuestro bien",
            ref: "Lucas 18:1",
            explica: "Perseverar es seguir confiando en Dios aunque la respuesta tarde: orar siempre y no desmayar. Ponerle plazos o presionarlo no es perseverar, y dejar de orar es desmayar.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Perseverar en la oración no es presionar a Dios: es seguir confiando en él",
            ref: "Lucas 18:1",
            situacion: "Diriges el grupo de intercesión de tu iglesia. Desde hace dos años, el grupo ora cada semana para que Carlos, el hijo de la hermana Elena, vuelva a los caminos de Dios.",
            escenas: [
              {
                id: "e1",
                narra: "Hoy la hermana Elena llega desanimada y dice: Ya no voy a orar más por Carlos; si Dios no me oyó en dos años, ya no me va a oír.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que Dios oye siempre, aunque no responda como ni cuando esperamos.", valor: 2, explica: "Dios oye siempre, pero no siempre responde como pedimos; los tiempos de Dios no son los nuestros, pero él cumple.", siguiente: "e2" },
                  { texto: "Que tiene razón: si en dos años no pasó nada, es porque Dios no la oyó.", valor: 0, explica: "En todos los casos, Dios oyó: él responde sí, no o espera.", siguiente: "e1b" },
                  { texto: "Que la entiendes, y que el grupo orará por Carlos aunque ella ya no ore.", valor: 1, explica: "Acompañarla está bien, pero también necesita oír que Dios oye siempre y que sus tiempos no son los nuestros.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La hermana Elena se va triste, y otros del grupo empiezan a dudar también.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Les recuerdas que Jesús enseñó a orar siempre, y no desmayar.", valor: 2, explica: "Jesús enseñó una parábola sobre la necesidad de orar siempre, y no desmayar.", siguiente: "e2" },
                  { texto: "Quitas la petición de la lista, para que nadie más se desanime.", valor: 0, explica: "Perseverar en la oración no es presionar a Dios: es seguir confiando en él.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un intercesor propone: Digámosle a Dios que, si no responde este mes, dejaremos de orar por Carlos.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que perseverar no es presionar a Dios: es seguir confiando en él.", valor: 2, explica: "Perseverar en la oración no es presionar a Dios: es seguir confiando en él." },
                  { texto: "Que es buena idea: así Dios tendrá que darse prisa para responder.", valor: 0, explica: "Ponerle plazos a Dios es presionarlo; los tiempos de Dios no son los nuestros, pero él cumple." },
                  { texto: "Que no le pongan plazos, pero que tampoco esperen mucho de esto.", valor: 1, explica: "No ponerle plazos está bien, pero perseverar es seguir confiando: Dios cumple a su tiempo." },
                ],
              },
              {
                id: "e3",
                narra: "Al cerrar la reunión, quieres animar al grupo a seguir orando por Carlos.",
                pregunta: "¿Qué texto les lees?",
                opciones: [
                  { texto: "Habacuc 2:3: «aunque tardare, espéralo, porque sin duda vendrá».", valor: 2, explica: "A Habacuc, que esperaba una respuesta, Dios le dijo: aunque tardare, espéralo. Los tiempos de Dios no son los nuestros, pero él cumple." },
                  { texto: "Ninguno: es mejor esperar en silencio a que Dios se acuerde de Carlos.", valor: 0, explica: "Los tiempos de Dios no son los nuestros, pero él cumple: por eso hay que orar siempre y no desmayar." },
                  { texto: "Un texto sobre la paciencia, sin hablarles de seguir orando por él.", valor: 1, explica: "La paciencia ayuda, pero Jesús enseñó la necesidad de orar siempre, y no desmayar." },
                ],
              },
            ],
          },
          {
            apoyo: "Los tiempos de Dios no son los nuestros, pero él cumple",
            ref: "Habacuc 2:3",
            situacion: "Enseñas una clase sobre la oración en la escuela dominical. Hoy el tema es qué hacer cuando la respuesta de Dios no llega o tarda.",
            escenas: [
              {
                id: "e1",
                narra: "Roberto cuenta que oró mucho por un trabajo y no se lo dieron, y pregunta: ¿Entonces Dios no me oyó?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que Dios sí lo oyó, y que cuando dice no, da algo mejor.", valor: 2, explica: "En todos los casos, Dios oyó; cuando dice no, da algo mejor, como su gracia en la debilidad.", siguiente: "e2" },
                  { texto: "Que seguramente Dios no lo oyó, porque no oró lo suficiente.", valor: 0, explica: "Dios oye siempre, pero no siempre responde como pedimos.", siguiente: "e1b" },
                  { texto: "Que no se preocupe, que pronto vendrán otros trabajos mejores.", valor: 1, explica: "Animarlo está bien, pero lo primero es que Dios oyó: en todos los casos, Dios oyó.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Roberto se queda pensando que tiene que orar más horas para que Dios lo escuche.",
                pregunta: "¿Qué le aclaras?",
                opciones: [
                  { texto: "Que Dios oye siempre: un no también es una respuesta de amor.", valor: 2, explica: "Dios oye siempre, y un no de Dios también es una respuesta de amor.", siguiente: "e2" },
                  { texto: "Que sí: Dios responde según la cantidad de horas que uno ora cada día.", valor: 0, explica: "Dios oye siempre: responde sí, no o espera, siempre para nuestro bien.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Lucía pregunta qué pasó cuando Pablo oró por su aguijón en la carne.",
                pregunta: "¿Qué les explicas?",
                opciones: [
                  { texto: "Que rogó tres veces, y Dios le respondió: «Bástate mi gracia».", valor: 2, explica: "Pablo rogó tres veces, y la respuesta fue otra: bástate mi gracia; porque mi poder se perfecciona en la debilidad." },
                  { texto: "Que Dios no le respondió nada, porque Pablo pidió sin suficiente fe.", valor: 0, explica: "Dios oyó a Pablo y le respondió: bástate mi gracia." },
                  { texto: "Que Pablo oró, pero que no se sabe si Dios le respondió algo.", valor: 1, explica: "Sí se sabe: la respuesta fue otra, bástate mi gracia; Dios respondió con algo mejor que lo que Pablo pedía." },
                ],
              },
              {
                id: "e3",
                narra: "Para terminar, quieres dejarles una enseñanza sobre las respuestas que tardan.",
                pregunta: "¿Qué les dejas?",
                opciones: [
                  { texto: "Que los tiempos de Dios no son los nuestros, pero él cumple.", valor: 2, explica: "A Habacuc, Dios le dijo: aunque tardare, espéralo. Los tiempos de Dios no son los nuestros, pero él cumple." },
                  { texto: "Que, si algo tarda mucho, es porque Dios ya se olvidó de esa petición.", valor: 0, explica: "Dios oye siempre: aunque tardare, espéralo, porque sin duda vendrá." },
                  { texto: "Que no pidan cosas que puedan tardar, para no desanimarse después.", valor: 0, explica: "Jesús enseñó la necesidad de orar siempre, y no desmayar: Dios cumple a su tiempo." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que pasó cuando Pablo oró por su aguijón en la carne.",
            texto: "Pablo rogó [[tres]] veces que le quitara el aguijón, y el Señor le respondió que su [[gracia]] le bastaba, porque su poder se perfecciona en la [[debilidad]].",
            distractores: ["siete", "ley", "fuerza"],
            errores: {
              siete: "Pablo dice: «tres veces he rogado al Señor».",
              ley: "El Señor le respondió: «Bástate mi gracia».",
              fuerza: "El Señor le dijo: «mi poder se perfecciona en la debilidad».",
            },
            apoyo: "Dios oyó, pero respondió con algo mejor que lo que Pablo pedía",
            ref: "2 Corintios 12:8-9",
            explica: "Pablo rogó tres veces, y la respuesta fue otra: «Bástate mi gracia; porque mi poder se perfecciona en la debilidad».",
          },
          {
            consigna: "Completa lo que enseña la respuesta que recibió Pablo.",
            texto: "Cuando Dios dice no, da algo [[mejor]], como su [[gracia]] en la debilidad; así le [[respondió]] a Pablo, que le pedía quitar el aguijón.",
            distractores: ["peor", "castigo", "ignoró"],
            errores: {
              peor: "Cuando Dios dice no, da algo mejor, como su gracia en la debilidad.",
              castigo: "El Señor le respondió a Pablo: «Bástate mi gracia».",
              "ignoró": "Dios oyó a Pablo, pero respondió con algo mejor que lo que pedía.",
            },
            apoyo: "No: Dios da algo mejor, como su gracia en la debilidad",
            ref: "2 Corintios 12:8-9",
            explica: "Pablo pidió tres veces que el Señor le quitara el aguijón, y la respuesta fue otra: bástate mi gracia. Dios oyó, pero respondió con algo mejor que lo que Pablo pedía.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Dios oye siempre, pero no siempre responde como pedimos",
            ref: "2 Corintios 12:9; Habacuc 2:3",
            clave: {
              id: "pr-intercesion-1-5-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo responde Dios cuando dice no y cuando dice espera? Da un ejemplo bíblico de cada uno.",
              ideas: [
                { id: "no", peso: 50, texto: "Cuando dice no, da algo mejor, como a Pablo: bástate mi gracia.", formas: ["algo mejor", "bastate mi gracia", "su gracia", "mi gracia", "pablo", "aguijon", "en la debilidad"] },
                { id: "espera", peso: 50, texto: "Cuando dice espera, cumple a su tiempo, como a Habacuc: aunque tardare, espéralo.", formas: ["a su tiempo", "su tiempo", "cumple", "habacuc", "aunque tardare", "esperalo", "tiempos de dios"] },
              ],
              errores: [
                { id: "no-oyo", texto: "Dios oye siempre, aunque no siempre responda como pedimos.", formas: ["dios no (oyo|oye|escucho|escucha)", "no (nos|me|le|lo|la) (oyo|oye|escucho|escucha)"] },
              ],
              modelo: "Cuando Dios dice no, da algo mejor: a Pablo le dijo bástate mi gracia. Cuando dice espera, cumple a su tiempo: a Habacuc le dijo aunque tardare, espéralo.",
            },
          },
          {
            apoyo: "En todos los casos, Dios oyó",
            ref: "2 Corintios 12:8-9; Habacuc 2:3",
            clave: {
              id: "pr-intercesion-1-5-a7-2",
              tipo: "corta",
              pregunta: "Una hermana dice que, como Dios no le dio lo que pidió, entonces no la oyó. ¿Qué le enseñas sobre las respuestas de Dios?",
              ideas: [
                { id: "oye", peso: 40, texto: "Que Dios oye siempre, aunque no siempre responde como pedimos.", formas: ["oye siempre", "siempre (oye|escucha)", "siempre nos oye", "(la|te|nos|le|lo) (oyo|oye|escucho|escucha)", "en todos los casos"] },
                { id: "respuestas", peso: 60, texto: "Que Dios responde sí, no o espera: cuando dice no, da algo mejor, y cuando dice espera, cumple a su tiempo.", formas: ["si no o espera", "algo mejor", "a su tiempo", "su tiempo", "dice espera", "respuesta de amor", "su gracia", "bastate mi gracia", "esperalo"] },
              ],
              modelo: "Le enseño que Dios oye siempre, aunque no siempre responde como pedimos. Dios responde sí, no o espera: cuando dice no, da algo mejor, como su gracia, y cuando dice espera, cumple a su tiempo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Lo que estorba la oración
    "intercesion-1-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Se ha acortado la mano de Jehová para salvar?", reverso: "No, ni se ha agravado su oído para oír: el problema nunca es Dios.", apoyo: "El problema nunca es Dios: «no se ha acortado la mano de Jehová para salvar, ni se ha agravado su oído para oír»" },
              { frente: "Según Isaías 59:2, ¿qué han hecho nuestras iniquidades?", reverso: "Han hecho división entre nosotros y nuestro Dios.", apoyo: "El problema es otro: «vuestras iniquidades han hecho división entre vosotros y vuestro Dios»" },
              { frente: "¿Qué reconoce el salmista en Salmos 66:18?", reverso: "Que, si hubiera mirado a la iniquidad, el Señor no lo habría escuchado.", apoyo: "El salmista lo reconoce: «Si en mi corazón hubiese yo mirado a la iniquidad, El Señor no me habría escuchado»" },
              { frente: "¿Qué afecta la manera de tratar a la familia?", reverso: "La vida de oración.", apoyo: "La manera de tratar a la familia afecta la vida de oración" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué hace con la oración el pecado que se guarda y no se confiesa?", reverso: "La enfría.", apoyo: "El pecado que se guarda y no se confiesa enfría la oración" },
              { frente: "¿Qué une Jesús en Marcos 11:24-25?", reverso: "La fe y el perdón.", apoyo: "Jesús une la fe y el perdón: «todo lo que pidiereis orando, creed que lo recibiréis», y en seguida: «cuando estéis orando, perdonad, si tenéis algo contra alguno»" },
              { frente: "¿Se puede pedir perdón a Dios guardando rencor contra otro?", reverso: "No: cuando estamos orando, hay que perdonar.", apoyo: "No se puede pedir perdón a Dios guardando rencor contra otro" },
              { frente: "Según Santiago, ¿a qué se parece el que duda?", reverso: "A «la onda del mar, que es arrastrada por el viento».", apoyo: "Santiago pide orar «con fe, no dudando nada», porque el que duda es como «la onda del mar, que es arrastrada por el viento»" },
              { frente: "Según 1 Pedro 3:7, ¿cómo deben vivir los maridos con su esposa?", reverso: "Sabiamente, honrándola, para que sus oraciones no tengan estorbo.", apoyo: "Pedro habla aun del hogar: los maridos deben vivir sabiamente con su esposa, honrándola, «para que vuestras oraciones no tengan estorbo»" },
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
            consigna: "¿Estorba la oración o ayuda a orar con un corazón limpio? Lleva cada frase a su grupo.",
            grupos: ["Estorba la oración", "Ayuda a orar con un corazón limpio"],
            frases: [
              { texto: "Guardar un pecado sin confesarlo", grupo: 0 },
              { texto: "Guardar rencor contra un hermano", grupo: 0 },
              { texto: "Pedir dudando, como la onda del mar", grupo: 0 },
              { texto: "Vivir peleado con la esposa y los hijos", grupo: 0 },
              { texto: "Confesar el pecado a Dios", grupo: 1 },
              { texto: "Perdonar al que nos ofendió", grupo: 1 },
              { texto: "Pedir con fe, sin dudar", grupo: 1 },
              { texto: "Honrar y cuidar a la familia", grupo: 1 },
            ],
            apoyo: "Por eso el que ora confiesa su pecado, perdona, pide con fe y cuida a su familia",
            explica: "Lo que estorba la oración está en nosotros: el pecado que se guarda, el rencor que no perdona, la duda y las malas relaciones en el hogar. Por eso el que ora confiesa su pecado, perdona, pide con fe y cuida a su familia.",
          },
          {
            consigna: "Estos casos los cuentan hermanos del grupo de oración. ¿Qué estorba su oración, según la lección? Lleva cada caso a su grupo.",
            grupos: ["El pecado que no se confiesa", "El rencor y la falta de perdón", "Las malas relaciones en el hogar"],
            frases: [
              { texto: "Sigue haciendo trampa en su negocio y no lo confiesa", grupo: 0 },
              { texto: "Esconde una mentira y no la quiere reconocer ante Dios", grupo: 0 },
              { texto: "Mira con gusto un pecado que no piensa dejar", grupo: 0, explica: "«Si en mi corazón hubiese yo mirado a la iniquidad, El Señor no me habría escuchado»." },
              { texto: "No le habla a su hermana desde hace un año por una ofensa", grupo: 1 },
              { texto: "Pide perdón a Dios, pero no perdona a su compañero", grupo: 1 },
              { texto: "Desprecia a su esposa y la trata con dureza en casa", grupo: 2 },
              { texto: "Vive peleado con su familia y no la cuida", grupo: 2 },
            ],
            apoyo: "Dios puede oír y salvar; lo que estorba la oración está en nosotros: el pecado que se guarda, el rencor que no perdona, la duda, las malas relaciones en el hogar y las peticiones egoístas",
            explica: "Lo que estorba la oración está en nosotros: el pecado que se guarda y no se confiesa, el rencor que no perdona y las malas relaciones en el hogar, entre otras cosas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Según Isaías 59:2, ¿qué han hecho nuestras iniquidades? Toca la palabra que lo dice.",
            texto: "vuestras iniquidades han hecho [[división]] entre vosotros y vuestro Dios",
            apoyo: "El problema es otro: «vuestras iniquidades han hecho división entre vosotros y vuestro Dios»",
            ref: "Isaías 59:2",
            explica: "El problema nunca es Dios, que puede oír y salvar: vuestras iniquidades han hecho división entre vosotros y vuestro Dios.",
          },
          {
            consigna: "El salmista reconoce qué le habría pasado si miraba a la iniquidad en su corazón. ¿Qué dice? Toca las palabras que lo dicen.",
            texto: "Si en mi corazón hubiese yo mirado a la iniquidad, [[El Señor no me habría escuchado]]",
            apoyo: "El pecado que se guarda y no se confiesa enfría la oración",
            ref: "Salmos 66:18",
            explica: "El salmista lo reconoce: si en mi corazón hubiese yo mirado a la iniquidad, el Señor no me habría escuchado. El pecado que se guarda y no se confiesa enfría la oración.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada pasaje con lo que estorba la oración según ese texto.",
            pares: [
              ["Isaías 59:2", "Las iniquidades hacen división con Dios"],
              ["Salmos 66:18", "Mirar a la iniquidad en el corazón"],
              ["Marcos 11:25", "Tener algo contra alguno y no perdonar"],
              ["Santiago 1:6", "Pedir dudando, como la onda del mar"],
              ["1 Pedro 3:7", "Las malas relaciones en el hogar"],
            ],
            apoyo: "Dios oye la oración, pero la Biblia también habla de cosas que la estorban",
            ref: "Isaías 59:1-2; Marcos 11:25",
            explica: "Isaías habla de las iniquidades que hacen división; el salmista, de mirar a la iniquidad; Jesús, de no perdonar; Santiago, de la duda; y Pedro, de las malas relaciones en el hogar.",
          },
          {
            consigna: "Une cada estorbo de la oración con lo que hace el que ora para quitarlo.",
            pares: [
              ["El pecado que se guarda", "Lo confiesa a Dios"],
              ["El rencor contra un hermano", "Perdona"],
              ["La duda", "Pide con fe"],
              ["Las malas relaciones en el hogar", "Cuida a su familia"],
            ],
            apoyo: "El rencor y la falta de perdón",
            explica: "Contra el pecado que se guarda, el que ora confiesa; contra el rencor, perdona; contra la duda, pide con fe; y contra las malas relaciones en el hogar, cuida a su familia.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "No se puede pedir perdón a Dios guardando rencor contra otro",
            ref: "Marcos 11:24-25; Santiago 1:6",
            titulo: "Dos intercesoras que no se hablan",
            relato: [
              "Diriges el grupo de intercesión de tu iglesia. Desde hace un mes, Marta y Silvia no se hablan por un malentendido en la cocina de la iglesia, y las dos siguen orando en el grupo.",
              "Marta te dice que siente su oración fría: le pide a Dios que la perdone por otras cosas, pero no piensa perdonar a Silvia.",
              "Además, cuando oran por la familia Gómez, Marta confiesa: Oro, pero en el fondo no creo que Dios lo haga.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le muestras primero a Marta?",
                opciones: [
                  { texto: "Que Jesús manda perdonar al orar, si tenemos algo contra alguno.", bien: true, explica: "Jesús une la fe y el perdón: «cuando estéis orando, perdonad, si tenéis algo contra alguno»." },
                  { texto: "Que su oración está fría porque Dios ya no la quiere escuchar.", explica: "El problema nunca es Dios: no se ha agravado su oído para oír." },
                  { texto: "Que puede seguir sin hablarle a Silvia, mientras ore mucho por otros.", explica: "No se puede pedir perdón a Dios guardando rencor contra otro." },
                  { texto: "Que espere a que Silvia le pida perdón primero, y después ore tranquila.", explica: "Jesús dice: «cuando estéis orando, perdonad, si tenéis algo contra alguno»." },
                ],
                apoyo: "No se puede pedir perdón a Dios guardando rencor contra otro",
                explica: "Jesús une la fe y el perdón: cuando estéis orando, perdonad, si tenéis algo contra alguno. No se puede pedir perdón a Dios guardando rencor contra otro.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices sobre su duda al orar por la familia Gómez?",
                opciones: [
                  { texto: "Que Santiago pide orar con fe: el que duda es como la onda del mar.", bien: true, explica: "Santiago pide orar «con fe, no dudando nada», porque el que duda es como «la onda del mar, que es arrastrada por el viento»." },
                  { texto: "Que dudar es normal, y que la duda no afecta en nada su oración.", explica: "La duda y la falta de fe estorban la oración." },
                  { texto: "Que deje de orar por los Gómez hasta que ya no le quede ninguna duda.", explica: "Santiago no dice que deje de orar: pide orar con fe, no dudando nada." },
                  { texto: "Que la fe consiste en repetir la misma petición muchas veces seguidas.", explica: "Santiago pide orar con fe, no dudando nada: el que duda es como la onda del mar." },
                ],
                apoyo: "Santiago pide orar «con fe, no dudando nada», porque el que duda es como «la onda del mar, que es arrastrada por el viento»",
                explica: "La duda y la falta de fe estorban la oración: Santiago pide orar con fe, no dudando nada.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le propones como primer paso para orar con un corazón limpio?",
                opciones: [
                  { texto: "Que perdone a Silvia y busque reconciliarse con ella.", bien: true, explica: "A veces lo primero que hay que hacer para orar es perdonar." },
                  { texto: "Que ore más horas en el grupo, para compensar lo que pasó con Silvia.", explica: "No se trata de orar más: a veces lo primero que hay que hacer para orar es perdonar." },
                  { texto: "Que se cambie a otro grupo de oración, para no ver más a Silvia.", explica: "Alejarse no quita el rencor: el que ora perdona." },
                  { texto: "Que le cuente al grupo lo que Silvia le hizo, para desahogarse.", explica: "El que ora perdona: no se puede pedir perdón a Dios guardando rencor contra otro." },
                ],
                apoyo: "A veces lo primero que hay que hacer para orar es perdonar",
                explica: "A veces lo primero que hay que hacer para orar es perdonar: el que ora confiesa su pecado, perdona, pide con fe y cuida a su familia.",
              },
              {
                tipo: "explica",
                apoyo: "Por eso el que ora confiesa su pecado, perdona, pide con fe y cuida a su familia",
                clave: {
                  id: "pr-intercesion-1-6-a5-1",
                  tipo: "corta",
                  pregunta: "Escribe en pocas palabras lo que le aconsejas a Marta para que su oración no tenga estorbo.",
                  ideas: [
                    { id: "perdonar", peso: 50, texto: "Que perdone a Silvia y se reconcilie: no se puede pedir perdón a Dios guardando rencor contra otro.", formas: ["perdone* a silvia", "perdonar*", "la perdone*", "perdonarla", "reconcili*", "sin rencor", "deje el rencor", "dejar el rencor", "quite el rencor", "haga las paces", "hacer las paces"] },
                    { id: "fe", peso: 50, texto: "Que pida con fe, no dudando nada, como enseña Santiago.", formas: ["con fe", "no dud*", "sin dud*", "crea que", "creer que", "creyendo", "confi* en dios", "confi* en que"] },
                  ],
                  modelo: "Le aconsejo que perdone a Silvia y busque reconciliarse, porque no se puede pedir perdón a Dios guardando rencor contra otro. Y que pida con fe, no dudando nada, como enseña Santiago.",
                },
              },
            ],
          },
          {
            apoyo: "La manera de tratar a la familia afecta la vida de oración",
            ref: "Isaías 59:1-2; 1 Pedro 3:7",
            titulo: "Un intercesor que se siente lejos de Dios",
            relato: [
              "Eres el mentor de Julio, un intercesor nuevo de tu iglesia. Julio ora con entusiasmo por todos, pero te confiesa que se siente lejos de Dios.",
              "Te cuenta que desde hace meses engaña a un cliente en su taller y no lo ha confesado, y que en casa trata con desprecio a su esposa.",
              "Te pregunta si Dios dejó de oír a los intercesores como él.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes a su pregunta de si Dios dejó de oírlo?",
                opciones: [
                  { texto: "Que el problema nunca es Dios: su oído no se ha agravado para oír.", bien: true, explica: "«no se ha acortado la mano de Jehová para salvar, ni se ha agravado su oído para oír»: lo que estorba la oración está en nosotros." },
                  { texto: "Que sí: Dios se cansa de oír a los que le fallan muchas veces seguidas.", explica: "No se ha agravado su oído para oír: el problema nunca es Dios." },
                  { texto: "Que Dios oye solo a los intercesores que llevan muchos años sirviendo.", explica: "El problema nunca es Dios: lo que estorba la oración está en nosotros." },
                  { texto: "Que no se preocupe: lo que hace en su taller no afecta su oración.", explica: "El pecado que se guarda y no se confiesa enfría la oración." },
                ],
                apoyo: "El problema nunca es Dios: «no se ha acortado la mano de Jehová para salvar, ni se ha agravado su oído para oír»",
                explica: "Dios puede oír y salvar; lo que estorba la oración está en nosotros.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le aconsejas sobre el engaño en su taller?",
                opciones: [
                  { texto: "Que confiese su pecado: el pecado que se guarda enfría la oración.", bien: true, explica: "El pecado que se guarda y no se confiesa enfría la oración: el que ora confiesa su pecado." },
                  { texto: "Que ore más fuerte por otros, y que así compense lo que hace en el taller.", explica: "El pecado que se guarda y no se confiesa enfría la oración." },
                  { texto: "Que lo guarde en secreto, porque a Dios solo le importa su servicio.", explica: "«Si en mi corazón hubiese yo mirado a la iniquidad, El Señor no me habría escuchado»." },
                  { texto: "Que lo deje para después, cuando tenga más tiempo para pensarlo bien.", explica: "El que ora confiesa su pecado: el pecado que se guarda enfría la oración." },
                ],
                apoyo: "El pecado que se guarda y no se confiesa enfría la oración",
                explica: "Por eso el que ora confiesa su pecado: las iniquidades hacen división entre nosotros y nuestro Dios.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices sobre cómo trata a su esposa?",
                opciones: [
                  { texto: "Que la honre: así sus oraciones no tendrán estorbo, como dice Pedro.", bien: true, explica: "Pedro dice que los maridos deben vivir sabiamente con su esposa, honrándola, para que sus oraciones no tengan estorbo." },
                  { texto: "Que eso es de su casa y no tiene nada que ver con su vida de oración.", explica: "La manera de tratar a la familia afecta la vida de oración." },
                  { texto: "Que ore mucho por ella, aunque la siga tratando con desprecio en casa.", explica: "Los maridos deben vivir sabiamente con su esposa, honrándola, para que sus oraciones no tengan estorbo." },
                  { texto: "Que primero cambie ella, y que después él cambiará su trato en casa.", explica: "Pedro habla a los maridos: deben vivir sabiamente con su esposa, honrándola." },
                ],
                apoyo: "Pedro habla aun del hogar: los maridos deben vivir sabiamente con su esposa, honrándola, «para que vuestras oraciones no tengan estorbo»",
                explica: "La manera de tratar a la familia afecta la vida de oración: el que ora cuida a su familia.",
              },
              {
                tipo: "explica",
                apoyo: "Dios puede oír y salvar; lo que estorba la oración está en nosotros: el pecado que se guarda, el rencor que no perdona, la duda, las malas relaciones en el hogar y las peticiones egoístas",
                clave: {
                  id: "pr-intercesion-1-6-a5-2",
                  tipo: "corta",
                  pregunta: "Escribe en pocas palabras qué debe hacer Julio para que su oración no tenga estorbo.",
                  ideas: [
                    { id: "confesar", peso: 50, texto: "Que confiese su pecado del taller, porque el pecado que se guarda enfría la oración.", formas: ["confies*", "confesar*", "confesa*", "reconoc* su pecado", "dej* de engan*", "arrepent*"] },
                    { id: "esposa", peso: 50, texto: "Que honre a su esposa y cuide a su familia, porque eso afecta su oración.", formas: ["honr* a su esposa", "honrar a su", "honre a su", "la honre", "honrarla", "honrandola", "cuid* a su (familia|esposa)", "trat* bien a su esposa", "trat* con (respeto|amor|carino)", "pid* perdon a su esposa", "reconcili*", "viv* sabiamente"] },
                  ],
                  modelo: "Julio debe confesar su pecado y dejar de engañar al cliente, porque el pecado que se guarda enfría la oración. Y debe honrar a su esposa y cuidar a su familia, para que su oración no tenga estorbo.",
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
            consigna: "Completa lo que Jesús une en Marcos 11:24-25.",
            texto: "Al orar, Jesús manda [[creer]] que lo recibiremos y [[perdonar]] si tenemos algo contra alguno: el [[rencor]] estorba la oración.",
            distractores: ["dudar", "acusar", "amor"],
            errores: {
              dudar: "Jesús dice: «todo lo que pidiereis orando, creed que lo recibiréis».",
              acusar: "Jesús dice: «cuando estéis orando, perdonad, si tenéis algo contra alguno».",
              amor: "Lo que estorba la oración es el rencor que no perdona.",
            },
            apoyo: "Jesús une la fe y el perdón: «todo lo que pidiereis orando, creed que lo recibiréis», y en seguida: «cuando estéis orando, perdonad, si tenéis algo contra alguno»",
            ref: "Marcos 11:24-25",
            explica: "Jesús une la fe y el perdón: «todo lo que pidiereis orando, creed que lo recibiréis», y «cuando estéis orando, perdonad». No se puede pedir perdón a Dios guardando rencor contra otro.",
          },
          {
            consigna: "Completa lo que pide Santiago al que ora.",
            texto: "Santiago pide orar con fe: el que [[duda]] se parece a una [[onda]] del mar que el [[viento]] arrastra.",
            distractores: ["cree", "roca", "sol"],
            errores: {
              cree: "Santiago dice que el que duda es como la onda del mar.",
              roca: "Santiago habla de «la onda del mar, que es arrastrada por el viento».",
              sol: "La onda del mar «es arrastrada por el viento».",
            },
            apoyo: "Santiago pide orar «con fe, no dudando nada», porque el que duda es como «la onda del mar, que es arrastrada por el viento»",
            ref: "Santiago 1:6-7",
            explica: "Santiago pide orar con fe, no dudando nada: el que duda es como la onda del mar, que es arrastrada por el viento. La duda y la falta de fe estorban la oración.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El pecado que se guarda y no se confiesa enfría la oración",
            ref: "Salmos 66:18; Marcos 11:25",
            clave: {
              id: "pr-intercesion-1-6-a7-1",
              tipo: "corta",
              pregunta: "¿Qué relación hay entre el pecado, el perdón y la oración, según la lección?",
              ideas: [
                { id: "pecado", peso: 50, texto: "El pecado que se guarda y no se confiesa enfría la oración: por eso el que ora confiesa su pecado.", formas: ["enfri*", "no se confiesa", "sin confesar", "se guarda", "confies*", "confesa*", "confesar*", "hace division", "han hecho division", "division entre"] },
                { id: "perdon", peso: 50, texto: "No se puede pedir perdón a Dios guardando rencor contra otro: al orar hay que perdonar.", formas: ["guardando rencor", "guardar rencor", "rencor", "perdonar*", "perdonad", "perdonamos", "perdonemos", "perdonan"] },
              ],
              errores: [
                { id: "pecado-no-importa", texto: "El pecado que se guarda y no se confiesa enfría la oración.", formas: ["pecado no importa", "pecado no (afecta|estorba)"], anula: "pecado" },
                { id: "rencor-no-importa", texto: "No se puede pedir perdón a Dios guardando rencor contra otro.", formas: ["rencor no importa", "rencor no (afecta|estorba)", "aunque (guardemos|guarde|tengamos|tenga) rencor"], anula: "perdon" },
              ],
              modelo: "El pecado que se guarda y no se confiesa enfría la oración, por eso el que ora confiesa su pecado. Y no se puede pedir perdón a Dios guardando rencor contra otro: al orar, hay que perdonar.",
            },
          },
          {
            apoyo: "A veces lo primero que hay que hacer para orar es perdonar",
            ref: "Marcos 11:25",
            clave: {
              id: "pr-intercesion-1-6-a7-2",
              tipo: "corta",
              pregunta: "Un intercesor dice que puede pedirle perdón a Dios aunque siga enojado con un hermano. ¿Qué le enseñas?",
              ideas: [
                { id: "perdonar", peso: 60, texto: "Que Jesús manda perdonar al orar: no se puede pedir perdón a Dios guardando rencor contra otro.", formas: ["perdonar*", "perdonad", "lo perdone*", "le perdone*", "perdone* a su", "perdone* al", "guardando rencor", "guardar rencor", "rencor", "reconcili*", "hacer las paces", "haga las paces"] },
                { id: "estorba", peso: 40, texto: "Que el rencor y la falta de perdón estorban la oración.", formas: ["estorb*", "enfri*", "falta de perdon", "impide*", "obstacul*", "division"] },
              ],
              errores: [
                { id: "rencor-no-importa", texto: "No se puede pedir perdón a Dios guardando rencor contra otro.", formas: ["rencor no importa", "rencor no (afecta|estorba)", "perdona igual"], anula: "perdonar" },
              ],
              modelo: "Le enseño que Jesús manda perdonar al orar, si tenemos algo contra alguno: no se puede pedir perdón a Dios guardando rencor contra otro. El rencor y la falta de perdón estorban la oración.",
            },
          },
        ],
      },
    ],
  },
};
