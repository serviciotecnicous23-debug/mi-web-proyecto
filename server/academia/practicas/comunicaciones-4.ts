/**
 * Las prácticas de la materia `comunicaciones-4` (especialidad «Comunicaciones y medios»), «Redacción y comunicación».
 * Hechas solo con lo que dice cada lección (server/academia/contenido/comunicaciones-4.ts), con la guía de
 * docs/academia-practicas.md.
 *
 * Materia práctica: las situaciones son de quien escribe los anuncios, el boletín, los mensajes, las publicaciones y los
 * comunicados de la iglesia, y las buenas opciones son los pasos que da la lección en sus ejemplos resueltos (la
 * presentación de la iglesia, el anuncio confuso de la limpieza, la noche de oración, la historia del bautismo, los
 * anuncios del domingo y el rumor en WhatsApp). Solo se pregunta lo que la lección enseña sobre cómo escribir y hablar:
 * ninguna regla de estilo ni de ortografía que la lección no dé. Lo legal (la Ley de Redacción Clara de 2010 y el reporte
 * del abuso de un menor, como pide la ley de Texas) va con las mismas palabras de la lección, sin plazos ni detalles
 * que ella no da.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_COMUNICACIONES_4: PracticasMateria = {
  materia: "comunicaciones-4",
  mision: {
    titulo: "Un año escribiendo para tu iglesia",
    intro:
      "Tu pastor te pidió que te encargues de lo que la iglesia escribe y anuncia: la presentación de la página de internet, los anuncios del boletín, los mensajes de WhatsApp y de las redes, las historias de lo que Dios hace, los anuncios del culto y, si llega una crisis, los mensajes a la iglesia. Cada escrito habla de Cristo, aunque tú no estés presente. Repasa las seis lecciones para tener listo cada paso.",
    cierre:
      "Ya sabes escribir con cuidado y con orden, como Lucas: averiguar antes de escribir, pensar en el lector, poner primero lo importante, responder qué, cuándo, dónde, para quién y por qué, adaptar el anuncio a cada lugar, contar lo que Dios hace con los datos comprobados y con permiso, hablar siguiendo la verdad en amor y, en una crisis, frenar el chisme con una sola voz. Lo que escribes también habla de Cristo.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La palabra escrita al servicio del evangelio
    "comunicaciones-4-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hizo Lucas antes de escribir su evangelio?", reverso: "Investigó con diligencia todas las cosas desde su origen.", apoyo: "Lucas investigó antes de escribir" },
              { frente: "¿Para qué escribió Lucas por orden?", reverso: "Para que se conociera la verdad.", apoyo: "Lucas investigó con diligencia y escribió por orden para que se conociera la verdad" },
              { frente: "¿Qué le dijo Dios al profeta en Jeremías 30:2?", reverso: "Que escribiera en un libro todas las palabras que le había hablado.", apoyo: "Dios le dijo al profeta: «Escríbete en un libro todas las palabras que te he hablado»" },
              { frente: "Según la lección, ¿qué pasa con lo bien escrito con los años?", reverso: "Sigue enseñando.", apoyo: "Lo bien escrito sigue enseñando con los años" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿De quién habla lo que escribe la iglesia?", reverso: "De Cristo y de la iglesia, aunque el que lo escribió no esté presente.", apoyo: "Lo que escribe habla de Cristo y de la iglesia, aunque el que lo escribió no esté presente" },
              { frente: "¿Con qué tres cosas se escribe en la iglesia?", reverso: "Con cuidado, con orden y con verdad.", apoyo: "Por eso se escribe con cuidado, con orden y con verdad" },
              { frente: "Dios mandó escribir sus palabras en un libro. ¿Qué enseña eso sobre lo escrito?", reverso: "Que lo escrito permanece.", apoyo: "Lo escrito permanece" },
              { frente: "¿Para qué se escribieron las cosas que se escribieron antes?", reverso: "Para nuestra enseñanza.", apoyo: "«Porque las cosas que se escribieron antes, para nuestra enseñanza se escribieron»" },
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
            consigna: "Lucas cuenta cómo preparó su relato. ¿Qué hizo antes de escribirlo? Toca las palabras que lo dicen.",
            texto: "después de haber [[investigado con diligencia]] todas las cosas desde su origen, escribírtelas por orden",
            apoyo: "Lucas investigó antes de escribir",
            ref: "Lucas 1:3",
            explica: "Lucas investigó con diligencia todas las cosas desde su origen, y solo después las escribió por orden: la iglesia también averigua antes de escribir.",
          },
          {
            consigna: "¿Para qué escribió Lucas su relato por orden? Toca las palabras que lo dicen.",
            texto: "para que [[conozcas bien la verdad]] de las cosas en las cuales has sido instruido",
            apoyo: "Lucas investigó con diligencia y escribió por orden para que se conociera la verdad",
            ref: "Lucas 1:4",
            explica: "Lucas escribió por orden «para que conozcas bien la verdad»: lo que la iglesia escribe con cuidado ayuda a conocer la verdad.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es escribir con cuidado o escribir con prisa? Lleva cada frase a su grupo.",
            grupos: ["Se escribe con cuidado", "Se escribe con prisa"],
            frases: [
              { texto: "Se averigua lo que pasó antes de escribir", grupo: 0 },
              { texto: "Va de lo más importante a lo menos importante", grupo: 0 },
              { texto: "Se revisan la ortografía y los datos", grupo: 0 },
              { texto: "Se le pide a otro que lo lea antes", grupo: 0 },
              { texto: "Se escribe lo que se cree que pasó", grupo: 1 },
              { texto: "Lo mezcla todo, sin ningún orden", grupo: 1 },
              { texto: "Sale con errores y con la hora equivocada", grupo: 1 },
            ],
            apoyo: "Con cuidado: se averigua antes de escribir. Con prisa: se escribe lo que se cree que pasó",
            explica: "Con cuidado se averigua antes, se ordena de lo más importante a lo menos importante, se revisan la ortografía y los datos y se pide que otro lo lea; con prisa se escribe lo que se cree que pasó, se mezcla todo y sale con errores.",
          },
          {
            consigna: "Preparas el boletín del domingo. ¿Lo haces con cuidado o con prisa? Lleva cada frase a su grupo.",
            grupos: ["Con cuidado", "Con prisa"],
            frases: [
              { texto: "Llamas al encargado para confirmar la hora del retiro", grupo: 0 },
              { texto: "Pones primero lo más importante de cada anuncio", grupo: 0 },
              { texto: "Revisas la dirección antes de imprimirlo", grupo: 0 },
              { texto: "Pones la hora que te parece que era", grupo: 1 },
              { texto: "Mezclas los anuncios sin ningún orden", grupo: 1 },
              { texto: "Lo imprimes sin que nadie lo lea", grupo: 1 },
            ],
            apoyo: "Con cuidado: se revisan la ortografía y los datos. Con prisa: sale con errores y con la hora equivocada",
            explica: "Escribir con cuidado es averiguar antes, ordenar de lo más importante a lo menos importante, revisar los datos y pedir que otro lo lea; con prisa se escribe lo que se cree, se mezcla todo y sale con errores.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada escrito de la iglesia con lo que dice de él la lección.",
            pares: [
              ["Los anuncios y el boletín", "Para que la iglesia sepa qué pasa y cómo participar"],
              ["La página de internet", "Para el que todavía no conoce a la iglesia"],
              ["Las cartas y los correos", "Para agradecer, invitar o informar con cuidado"],
              ["Las historias y los artículos", "Para contar lo que Dios está haciendo"],
              ["Los mensajes de WhatsApp y de las redes", "Breves, claros y amables"],
            ],
            apoyo: "La página de internet: para el que todavía no conoce a la iglesia",
            explica: "Los anuncios y el boletín sirven para que la iglesia sepa qué pasa y cómo participar; la página de internet, para el que todavía no la conoce; las cartas y los correos, para agradecer, invitar o informar; las historias, para contar lo que Dios está haciendo; y los mensajes van breves, claros y amables.",
          },
          {
            consigna: "¿Qué escrito de la iglesia sirve para cada necesidad? Une cada necesidad con su escrito.",
            pares: [
              ["Un vecino que nunca vino quiere saber cómo es la iglesia", "La página de internet"],
              ["La iglesia necesita saber cómo participar en la cena del mes", "Los anuncios y el boletín"],
              ["Quieres agradecer a la familia que prestó su casa para la célula", "Una carta o un correo"],
              ["El pastor quiere contar el bautismo del domingo", "Una historia o un artículo"],
              ["Hay que recordar por WhatsApp la reunión de esta noche", "Un mensaje breve, claro y amable"],
            ],
            apoyo: "Las cartas y los correos: para agradecer, invitar o informar con cuidado",
            explica: "Cada escrito sirve a alguien: la página de internet, al que todavía no conoce a la iglesia; los anuncios, a la iglesia que quiere participar; las cartas, para agradecer; las historias, para contar lo que Dios hace; y los mensajes, breves, claros y amables.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos para escribir la presentación de la iglesia, del primero al último.",
            pasos: [
              "Pensar en quién lo va a leer: alguien que nunca vino",
              "Escribir en una frase quiénes somos",
              "Contar lo que va a encontrar: horarios, niños y cómo es un culto",
              "Terminar con una invitación clara, con la dirección y el teléfono",
              "Pedir que dos personas lo lean y revisar la ortografía",
            ],
            apoyo: "Paso 1, pensar en quién lo va a leer: alguien que nunca vino y quiere saber cómo es la iglesia",
            explica: "Primero se piensa en quién lo va a leer; después se escribe en una frase quiénes somos y se cuenta lo que va a encontrar; se termina con una invitación clara, y al final dos personas lo leen y se corrige lo que no se entiende.",
          },
          {
            consigna: "Escribes la presentación de tu iglesia para su página de internet. Ordena tu trabajo, del primer paso al último.",
            pasos: [
              "Imaginar a un vecino que nunca vino y quiere saber cómo es la iglesia",
              "Escribir: somos una iglesia que ama a Dios y a su ciudad",
              "Contar los horarios, lo que hay para los niños y cómo es un culto",
              "Cerrar con la invitación, la dirección, el teléfono y el correo",
              "Pedir a dos personas que lo lean y corregir lo que no se entiende",
            ],
            apoyo: "Paso 6, pedir que dos personas lo lean, corregir lo que no se entiende y revisar la ortografía",
            explica: "Se piensa en el que nunca vino, se dice en una frase quiénes somos, se cuenta lo que va a encontrar, se cierra con una invitación clara y, antes de publicarlo, dos personas lo leen para corregir lo que no se entiende.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "La iglesia necesita un texto corto para su página de internet, para los que la buscan por primera vez",
            titulo: "La presentación para la página de internet",
            relato: [
              "Eres el encargado de comunicaciones de tu iglesia. El pastor te pide un texto corto para la página de internet, para los que la buscan por primera vez.",
              "Un hermano te pasa un borrador que empieza con la historia de la iglesia desde su fundación, en tres párrafos largos, y no dice los horarios.",
              "Decides escribirlo de nuevo, con los pasos de la lección.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿En quién piensas primero al escribirlo?",
                opciones: [
                  { texto: "En alguien que nunca vino y quiere saber cómo es la iglesia.", bien: true, explica: "Paso 1: se piensa en quién lo va a leer, y la página de internet es para el que todavía no conoce a la iglesia." },
                  { texto: "En los hermanos que ya conocen bien la historia de la iglesia.", explica: "La página de internet es para el que todavía no conoce a la iglesia." },
                  { texto: "En el pastor, para que el texto le guste a él antes que a nadie.", explica: "Paso 1: se piensa en quién lo va a leer: alguien que nunca vino y quiere saber cómo es la iglesia." },
                ],
                apoyo: "Paso 1, pensar en quién lo va a leer: alguien que nunca vino y quiere saber cómo es la iglesia",
                explica: "Se escribe pensando en quién lo va a leer: la página de internet es para el que todavía no conoce a la iglesia.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya dijiste en una frase quiénes son. ¿Qué pones después?",
                opciones: [
                  { texto: "Los horarios, lo que hay para los niños y cómo es un culto.", bien: true, explica: "Paso 3: contar lo que va a encontrar el que llega por primera vez." },
                  { texto: "La historia completa de la iglesia, año por año, desde el inicio.", explica: "El que nos busca quiere saber lo que va a encontrar: los horarios, lo que hay para los niños y cómo es un culto." },
                  { texto: "La lista de todos los ministerios, con el nombre de cada líder.", explica: "Paso 3: contar lo que va a encontrar: los horarios, lo que hay para los niños y cómo es un culto." },
                ],
                apoyo: "Paso 3, contar lo que va a encontrar: los horarios, lo que hay para los niños y cómo es un culto",
                explica: "Después de decir quiénes somos, se cuenta lo que va a encontrar el que llega por primera vez.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo terminas el texto?",
                opciones: [
                  { texto: "Con una invitación clara, con la dirección, el teléfono y el correo.", bien: true, explica: "Paso 5: terminar con una invitación clara, con la dirección, el teléfono y el correo." },
                  { texto: "Con un versículo largo, sin decir dónde queda la iglesia ni a qué hora.", explica: "El que nunca vino necesita saber cómo llegar: se termina con una invitación clara, con la dirección, el teléfono y el correo." },
                  { texto: "Con un pedido de que pregunte a cualquier hermano lo que quiera saber.", explica: "El que nunca vino no conoce a ningún hermano: la invitación lleva la dirección, el teléfono y el correo." },
                ],
                apoyo: "Paso 5, terminar con una invitación clara, con la dirección, el teléfono y el correo",
                explica: "La presentación termina con una invitación clara, con la dirección, el teléfono y el correo.",
              },
              {
                tipo: "explica",
                apoyo: "Un error en un dato, como una hora o una dirección, puede dejar afuera a una familia",
                clave: {
                  id: "pr-comunicaciones-4-1-a6-1",
                  tipo: "corta",
                  pregunta: "Antes de publicar la presentación, ¿qué haces para revisarla, y por qué tanto cuidado con los datos?",
                  ideas: [
                    { id: "revisar", peso: 50, texto: "Pido que dos personas la lean y que alguien con autoridad la revise antes de publicarla.", formas: ["dos personas", "otra persona", "otras personas", "alguien con autoridad", "con autoridad", "(el|al) pastor", "(la|lo) (revise|revisen|lean|lea) (alguien|otro|otra|otros|dos|el)", "(revis*|lea*|lee*) (alguien|otro|otra|otros|dos)"] },
                    { id: "datos", peso: 50, texto: "Porque un error en un dato, como una hora o una dirección, puede dejar afuera a una familia.", formas: ["dejar afuera", "deja* afuera", "dejar fuera", "deja* fuera", "queda* afuera", "queda* fuera", "(error|errores|equivoc*) en (un|el|la|los|las) (dato|datos|hora|horario|direccion)", "(hora|horario|direccion) (equivocad*|incorrect*)"] },
                  ],
                  modelo: "Reviso la ortografía y los datos, como la hora y la dirección, pido que dos personas la lean y que alguien con autoridad la revise antes de publicarla, porque un error en un dato puede dejar afuera a una familia.",
                },
              },
            ],
          },
          {
            apoyo: "Lo que se escribe en nombre de la iglesia lo revisa alguien con autoridad antes de publicarlo",
            titulo: "Una familia llegó tarde",
            relato: [
              "Una familia nueva llegó al culto cuando ya terminaba: la presentación de la página de internet tenía la hora vieja.",
              "El pastor te pide escribir otra vez la presentación, para los que buscan la iglesia por primera vez.",
              "Abres el texto viejo: es largo, no dice qué hay para los niños y nadie lo revisó antes de publicarlo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Ya pensaste en quién lo va a leer. ¿Qué escribes primero?",
                opciones: [
                  { texto: "En una frase, quiénes somos: una iglesia que ama a Dios y a su ciudad.", bien: true, explica: "Paso 2: escribir en una frase quiénes somos." },
                  { texto: "Tres párrafos con la historia de la iglesia, año por año, desde que se fundó.", explica: "El que nos busca por primera vez quiere saber cómo es la iglesia: primero, en una frase, quiénes somos." },
                  { texto: "Una disculpa larga por el error del horario que tenía la página vieja.", explica: "La presentación es para los que buscan la iglesia por primera vez: se dice en una frase quiénes somos y se cuenta lo que van a encontrar." },
                ],
                apoyo: "Paso 2, escribir en una frase quiénes somos: una iglesia que ama a Dios y a su ciudad",
                explica: "Después de pensar en quién lo va a leer, se escribe en una frase quiénes somos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le cuentas al que va a venir por primera vez?",
                opciones: [
                  { texto: "A qué hora son los cultos, qué hay para los niños y cómo es un culto.", bien: true, explica: "Paso 3: contar lo que va a encontrar: los horarios, lo que hay para los niños y cómo es un culto." },
                  { texto: "Las reglas de la iglesia, para que sepa bien qué no debe hacer al llegar.", explica: "Se cuenta lo que va a encontrar: los horarios, lo que hay para los niños y cómo es un culto." },
                  { texto: "Los problemas que hubo en la iglesia, para que no se sorprenda.", explica: "La presentación cuenta lo que va a encontrar el que llega: los horarios, lo que hay para los niños y cómo es un culto." },
                ],
                apoyo: "Paso 3, contar lo que va a encontrar: los horarios, lo que hay para los niños y cómo es un culto",
                explica: "El que nos busca por primera vez quiere saber lo que va a encontrar.",
              },
              {
                tipo: "situacion",
                pregunta: "Para hablar de lo que creen, ¿qué haces?",
                opciones: [
                  { texto: "Lo digo en pocas palabras, con un enlace a la declaración de fe.", bien: true, explica: "Paso 4: decir en pocas palabras en qué creemos, con un enlace a la declaración de fe." },
                  { texto: "Copio entera la declaración de fe en la presentación, punto por punto.", explica: "La presentación es un texto corto: se dice en pocas palabras en qué creemos, con un enlace a la declaración de fe." },
                  { texto: "No digo nada de lo que creemos, para no espantar a nadie que llegue.", explica: "La presentación dice en pocas palabras en qué creemos, con un enlace a la declaración de fe." },
                ],
                apoyo: "Paso 4, decir en pocas palabras en qué creemos, con un enlace a la declaración de fe",
                explica: "Se dice en pocas palabras en qué creemos, y el que quiera saber más tiene el enlace a la declaración de fe.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, terminar con una invitación clara, con la dirección, el teléfono y el correo",
                clave: {
                  id: "pr-comunicaciones-4-1-a6-2",
                  tipo: "corta",
                  pregunta: "¿Cómo termina la nueva presentación, y qué haces antes de publicarla?",
                  ideas: [
                    { id: "invitacion", peso: 50, texto: "Termina con una invitación clara, con la dirección, el teléfono y el correo.", formas: ["invitacion", "invit*", "direccion", "telefono", "correo"] },
                    { id: "revisar", peso: 50, texto: "Antes de publicarla, dos personas la leen, se corrige lo que no se entiende y la revisa alguien con autoridad.", formas: ["dos personas", "otra persona", "otras personas", "alguien con autoridad", "con autoridad", "(el|al) pastor", "ortografia", "corrij* lo que", "correg* lo que", "(revis*|lea*|lee*) (alguien|otro|otra|otros|dos)"] },
                  ],
                  modelo: "Termina con una invitación clara, con la dirección, el teléfono y el correo. Antes de publicarla pido que dos personas la lean, corrijo lo que no se entiende, reviso la ortografía y la hora, y el pastor la revisa.",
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
            apoyo: "Lucas investigó con diligencia y escribió por orden para que se conociera la verdad",
            ref: "Lucas 1:1-4",
            clave: {
              id: "pr-comunicaciones-4-1-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué la iglesia escribe con cuidado y con orden? Usa el ejemplo de Lucas.",
              ideas: [
                { id: "investigo", peso: 50, texto: "Lucas investigó con diligencia todas las cosas antes de escribir: la iglesia también averigua antes de escribir.", formas: ["investig*", "averigu*", "diligen*", "desde su origen", "comprob*", "confirm*"] },
                { id: "verdad", peso: 50, texto: "Escribió por orden para que se conociera bien la verdad; lo que escribe la iglesia habla de Cristo.", formas: ["verdad de", "conoc* verdad", "conozc* verdad", "conoc* bien", "conozc* bien", "sepa* verdad", "supier* verdad", "habla* de cristo", "habla* de (dios|jesus)"] },
              ],
              modelo: "Porque Lucas investigó con diligencia todas las cosas desde su origen antes de escribir, y las escribió por orden para que se conociera bien la verdad. Lo que escribe la iglesia también habla de Cristo.",
            },
          },
          {
            apoyo: "Lo que escribe habla de Cristo y de la iglesia, aunque el que lo escribió no esté presente",
            ref: "Lucas 1:1-4",
            clave: {
              id: "pr-comunicaciones-4-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que un anuncio de la iglesia se puede escribir de cualquier manera, con tal de que salga rápido. ¿Qué le respondes con Lucas 1:1-4?",
              ideas: [
                { id: "averiguar", peso: 50, texto: "Que Lucas investigó con diligencia antes de escribir, y escribió por orden.", formas: ["investig*", "averigu*", "diligen*", "por orden", "en orden", "ordenad*", "con cuidado"] },
                { id: "habla", peso: 50, texto: "Que lo que escribe la iglesia habla de Cristo y de la iglesia, y un error puede dejar afuera a alguien.", formas: ["habla* de cristo", "habla* de (dios|jesus|iglesia)", "dejar afuera", "deja* afuera", "deja* fuera", "conoc* verdad", "conozc* verdad", "sepa* verdad", "verdad de"] },
              ],
              modelo: "Le respondo que Lucas investigó con diligencia antes de escribir y escribió por orden, para que se conociera la verdad. Lo que escribe la iglesia habla de Cristo y de la iglesia, y un error en la hora puede dejar afuera a una familia.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Escribir claro
    "comunicaciones-4-2": [
      {
        id: "a1",
        objetivo: 1,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué prefería Pablo hablar en la iglesia?", reverso: "Cinco palabras con su entendimiento, para enseñar también a otros.", apoyo: "Pablo prefería cinco palabras que se entendieran a diez mil que no" },
              { frente: "¿Qué les pide la Ley de Redacción Clara de 2010 a las agencias federales?", reverso: "Escribir de manera clara, breve y bien ordenada, pensando en quien va a leer.", apoyo: "les pide a las agencias federales escribir de manera clara, breve y bien ordenada, pensando en quien va a leer" },
              { frente: "Al escribir un anuncio, ¿qué se pone primero?", reverso: "Lo más importante.", apoyo: "Poner primero lo más importante" },
              { frente: "¿Cómo son las frases de un texto claro?", reverso: "Cortas, con una idea en cada una.", apoyo: "Escribir frases cortas, con una idea en cada una" },
            ],
          },
          {
            tarjetas: [
              { frente: "Si escribir claro no es escribir pobre, ¿qué es?", reverso: "Es respetar al que lee.", apoyo: "Escribir claro no es escribir pobre: es respetar al que lee" },
              { frente: "¿Qué palabras se usan en un texto claro?", reverso: "Las de todos los días, y se explican las palabras propias de la iglesia.", apoyo: "Usar palabras de todos los días, y explicar las palabras propias de la iglesia" },
              { frente: "¿Qué ayuda a que un texto se lea fácil?", reverso: "Los títulos, las listas y los espacios.", apoyo: "Usar títulos, listas y espacios, para que el texto se lea fácil" },
              { frente: "¿Qué tres preguntas se hace quien piensa en el lector?", reverso: "Quién es, qué necesita saber y qué tiene que hacer.", apoyo: "Pensar en el lector: quién es, qué necesita saber y qué tiene que hacer" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre por qué se escribe para que el otro entienda: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Pablo prefería hablar cinco palabras con su entendimiento, para enseñar también a otros.", verdad: true, explica: "Así lo dijo: prefería cinco palabras con su entendimiento, para enseñar también a otros, antes que diez mil que no se entendieran.", apoyo: "Pablo prefería cinco palabras que se entendieran a diez mil que no", ref: "1 Corintios 14:19" },
              { texto: "Un anuncio largo y difícil respeta más al que lee que uno claro.", verdad: false, explica: "Escribir claro no es escribir pobre: es respetar al que lee.", apoyo: "Escribir claro no es escribir pobre: es respetar al que lee" },
              { texto: "Jesús enseñó a hablar sin rodeos.", verdad: true, explica: "Jesús dijo: «Pero sea vuestro hablar: Sí, sí; no, no».", apoyo: "Jesús enseñó a hablar sin rodeos", ref: "Mateo 5:37" },
            ],
          },
          {
            consigna: "Sobre la claridad al escribir: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Un texto confuso se lee hasta el final y se recuerda mejor que uno claro.", verdad: false, explica: "Un texto confuso cansa y se abandona; el texto claro es el que se lee hasta el final y se recuerda.", apoyo: "Un texto confuso cansa y se abandona; un texto claro se lee hasta el final y se recuerda" },
              { texto: "El sabio hace que lo bueno se entienda.", verdad: true, explica: "«La lengua de los sabios adornará la sabiduría»: el sabio hace que lo bueno se entienda.", apoyo: "El sabio hace que lo bueno se entienda", ref: "Proverbios 15:2" },
              { texto: "La Ley de Redacción Clara de 2010 pide escribir largo y con palabras difíciles.", verdad: false, explica: "La ley les pide a las agencias federales escribir de manera clara, breve y bien ordenada, pensando en quien va a leer.", apoyo: "les pide a las agencias federales escribir de manera clara, breve y bien ordenada, pensando en quien va a leer" },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa los principios del lenguaje claro.",
            texto: "Al escribir se piensa en el [[lector]], se pone primero lo más importante y se escriben frases [[cortas]], con una sola [[idea]] en cada una.",
            distractores: ["pastor", "largas", "pregunta"],
            errores: {
              pastor: "Se piensa en el lector: quién es, qué necesita saber y qué tiene que hacer.",
              largas: "Las frases de un texto claro son cortas.",
              pregunta: "Cada frase corta lleva una idea.",
            },
            apoyo: "Escribir frases cortas, con una idea en cada una",
            explica: "El lenguaje claro piensa en el lector, pone primero lo más importante y usa frases cortas, con una idea en cada una.",
          },
          {
            consigna: "Completa otros principios del lenguaje claro.",
            texto: "Se usan palabras de todos los [[días]], y se explican las palabras propias de la [[iglesia]]; se usan títulos, listas y [[espacios]] para que el texto se lea fácil.",
            distractores: ["sabios", "calle", "adornos"],
            errores: {
              sabios: "Se usan palabras de todos los días.",
              calle: "Lo que se explica son las palabras propias de la iglesia, como santificación.",
              adornos: "Se usan títulos, listas y espacios, para que el texto se lea fácil.",
            },
            apoyo: "Usar palabras de todos los días, y explicar las palabras propias de la iglesia",
            explica: "Un texto claro usa palabras de todos los días y explica las palabras propias de la iglesia, y usa títulos, listas y espacios para que se lea fácil.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un texto claro o un texto confuso? Lleva cada frase a su grupo.",
            grupos: ["Texto claro", "Texto confuso"],
            frases: [
              { texto: "Reunión para preparar el aniversario, el jueves a las 7 de la noche", grupo: 0 },
              { texto: "Tres frases cortas, con una idea en cada una", grupo: 0 },
              { texto: "La misma idea dicha con palabras de todos los días", grupo: 0 },
              { texto: "Los jóvenes servirán la cena", grupo: 0 },
              { texto: "Se estará llevando a cabo una reunión preparatoria", grupo: 1 },
              { texto: "Una sola frase de cinco líneas", grupo: 1 },
              { texto: "Palabras como santificación, sin explicar", grupo: 1 },
              { texto: "La cena será servida", grupo: 1 },
            ],
            apoyo: "Confuso: una sola frase de cinco líneas. Claro: tres frases cortas",
            explica: "Un texto claro usa frases cortas, palabras de todos los días y dice quién hace qué; uno confuso da rodeos, usa frases larguísimas y palabras sin explicar, y no dice quién lo hace.",
          },
          {
            consigna: "Lees el boletín de tu iglesia. ¿Cada frase está escrita claro o confuso? Lleva cada frase a su grupo.",
            grupos: ["Escrito claro", "Escrito confuso"],
            frases: [
              { texto: "Ensayo del coro: sábado a las 5 de la tarde, en el templo", grupo: 0 },
              { texto: "Las damas prepararán el desayuno del domingo", grupo: 0 },
              { texto: "Preguntas a la hermana Ana, al 555-0123", grupo: 0 },
              { texto: "Se les comunica que, en virtud de lo planificado, se efectuará un ensayo", grupo: 1 },
              { texto: "El desayuno del domingo será preparado", grupo: 1 },
              { texto: "Se invita a la membresía a hacerse presente con el fin de participar", grupo: 1 },
            ],
            apoyo: "Decir quién hace qué: por ejemplo, los jóvenes servirán la cena, en vez de la cena será servida",
            explica: "Lo claro dice qué, cuándo y dónde con frases cortas, palabras de todos los días y quién hace qué; lo confuso da rodeos y no dice quién lo hace.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 6, leerlo en voz alta y preguntarse si alguien nuevo lo entendería a la primera",
            situacion: "Escribes los anuncios de la iglesia. El ministerio de damas te pasa este anuncio para el boletín: se convoca a todas las hermanas a hacerse presentes con el fin de participar en el desayuno de oración que se efectuará el sábado venidero en horas de la mañana.",
            escenas: [
              {
                id: "e1",
                narra: "Lees el anuncio dos veces y te cuesta entenderlo.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Buscas lo más importante: hay un desayuno de oración para las hermanas.", valor: 2, explica: "Paso 1: buscar lo más importante. Después se sacan los datos.", siguiente: "e2" },
                  { texto: "Lo publicas tal como llegó, porque así lo escribió el ministerio de damas.", valor: 0, explica: "Un texto confuso cansa y se abandona: se reescribe para que se entienda a la primera.", siguiente: "e1b" },
                  { texto: "Le cambias algunas palabras difíciles y dejas la misma frase larga de antes.", valor: 1, explica: "Ayuda, pero falta lo demás: lo más importante primero y frases cortas, con una idea en cada una.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "El domingo, varias hermanas te preguntan a qué hora es el desayuno y dónde será.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Reescribir el anuncio con frases cortas, con el día, la hora y el lugar.", valor: 2, explica: "Un texto claro se lee hasta el final y se recuerda: se reescribe con frases cortas.", siguiente: "e2" },
                  { texto: "Decirles que lean otra vez el anuncio con más calma, porque ahí está todo.", valor: 0, explica: "Escribir claro es respetar al que lee: si no se entiende, se reescribe.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya sabes que es un desayuno de oración el sábado en la mañana, pero el anuncio no dice la hora exacta ni dónde será.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Averiguas con la líder de damas la hora exacta y el lugar.", valor: 2, explica: "Paso 3: averiguar lo que falta, como la hora exacta." },
                  { texto: "Pones a las 9 de la mañana, que es la hora en que suelen ser los desayunos.", valor: 0, explica: "Lo que falta se averigua antes de escribir: no se pone una hora supuesta." },
                  { texto: "Escribes en horas de la mañana, como decía el anuncio que te dieron.", valor: 1, explica: "No es falso, pero no basta: el lector necesita la hora exacta." },
                ],
              },
              {
                id: "e3",
                narra: "Escribes: Desayuno de oración para las hermanas. Sábado 14, de 8 a 10 de la mañana, en el salón.",
                pregunta: "¿Qué te falta antes de enviarlo al boletín?",
                opciones: [
                  { texto: "Agregar a quién llamar y leerlo en voz alta, como alguien nuevo.", valor: 2, explica: "Pasos 5 y 6: agregar a quién llamar y leerlo en voz alta para ver si alguien nuevo lo entendería a la primera." },
                  { texto: "Nada más: ya está claro, y leerlo en voz alta sería perder el tiempo.", valor: 0, explica: "Falta agregar a quién llamar y leerlo en voz alta: así se ve si alguien nuevo lo entendería a la primera." },
                  { texto: "Agregar al final una frase larga sobre lo bueno que es orar en grupo.", valor: 0, explica: "Un texto claro usa frases cortas, con una idea en cada una; lo que falta es a quién llamar." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 4, escribir con frases cortas: ayúdanos a limpiar el templo; sábado 14, de 8 a 11 de la mañana; trae guantes y una escoba",
            situacion: "Ayudas con los mensajes de la iglesia. El diácono te manda este aviso para el grupo de WhatsApp: se les informa a los hermanos que, en virtud de las obras de mantenimiento, el culto de oración será trasladado a otro lugar.",
            escenas: [
              {
                id: "e1",
                narra: "Lees el aviso y no sabes bien qué tiene que hacer la gente.",
                pregunta: "¿Qué buscas primero?",
                opciones: [
                  { texto: "Lo más importante: el culto de oración será en otro lugar.", valor: 2, explica: "Paso 1: buscar lo más importante; aquí, que el culto de oración cambia de lugar." },
                  { texto: "Las palabras más elegantes del aviso, para dejarlas tal cual en el mensaje.", valor: 0, explica: "Escribir claro es respetar al que lee: primero se busca lo más importante." },
                  { texto: "Cuántas personas van al culto de oración, para ponerlo al principio.", valor: 0, explica: "Lo primero es lo más importante para el lector: que el culto cambia de lugar." },
                ],
              },
              {
                id: "e2",
                narra: "El aviso no dice adónde se pasa el culto ni a qué hora.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le preguntas al diácono el lugar y la hora exactos.", valor: 2, explica: "Paso 3: averiguar lo que falta." },
                  { texto: "Escribes que será en otro lugar y que pregunten el día del culto.", valor: 0, explica: "El lector necesita saber qué tiene que hacer: lo que falta se averigua antes de escribir." },
                  { texto: "Pones el salón de siempre, porque seguro que es allí donde será.", valor: 0, explica: "Se averigua lo que falta; no se escribe lo que uno supone." },
                ],
              },
              {
                id: "e3",
                narra: "Ya tienes los datos: el jueves a las 7 de la noche, en la casa de la familia Pérez.",
                pregunta: "¿Cómo escribes el mensaje?",
                opciones: [
                  { texto: "Culto de oración: el jueves a las 7, en casa de la familia Pérez.", valor: 2, explica: "Frases cortas, con lo más importante primero: qué, cuándo y dónde." },
                  { texto: "El culto de oración será trasladado, en virtud de las obras, a otro sitio.", valor: 0, explica: "Sigue confuso: da rodeos y no dice ni el día, ni la hora, ni el lugar." },
                  { texto: "Culto de oración el jueves en casa de los Pérez; la hora, en el próximo aviso.", valor: 1, explica: "Va mejor, pero falta la hora: el lector necesita todos los datos en el mismo mensaje." },
                ],
              },
              {
                id: "e4",
                narra: "El mensaje ya está escrito.",
                pregunta: "¿Qué haces antes de enviarlo al grupo?",
                opciones: [
                  { texto: "Lo lees en voz alta y piensas si alguien nuevo lo entendería.", valor: 2, explica: "Paso 6: leerlo en voz alta y preguntarse si alguien nuevo lo entendería a la primera." },
                  { texto: "Lo envías enseguida, porque los avisos se tienen que mandar rápido.", valor: 0, explica: "Antes de enviarlo se lee en voz alta, para ver si alguien nuevo lo entendería a la primera." },
                  { texto: "Le agregas a quién llamar y lo envías sin volver a leerlo.", valor: 1, explica: "Agregar a quién llamar está bien; falta leerlo en voz alta." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un hermano del equipo de comunicaciones te dice: Escribir sencillo es escribir pobre; los anuncios de la iglesia tienen que sonar elevados.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que escribir claro no es escribir pobre: es respetar al que lee.", bien: true, explica: "Pablo prefería cinco palabras que se entendieran a diez mil que no: escribir claro es respetar al que lee." },
              { texto: "Que tiene razón: un anuncio elevado le da más autoridad a la iglesia.", explica: "Un texto confuso cansa y se abandona; Pablo prefería pocas palabras que se entendieran." },
              { texto: "Que da igual cómo suene, porque la gente igual se entera de todo.", explica: "No da igual: un texto confuso cansa y se abandona, y uno claro se lee hasta el final y se recuerda." },
              { texto: "Que escriba elevado en el boletín y sencillo solo en las redes.", explica: "En todo lugar se escribe para que el otro entienda: escribir claro es respetar al que lee." },
            ],
            apoyo: "Escribir claro no es escribir pobre: es respetar al que lee, como Pablo, que prefería pocas palabras que se entendieran",
            ref: "1 Corintios 14:19",
            explica: "Pablo prefería cinco palabras con su entendimiento, para enseñar también a otros: escribir claro es respetar al que lee.",
          },
          {
            caso: "Una hermana que escribe el boletín te dice: Mis anuncios son largos, pero así se nota que sé escribir. ¿Para qué los voy a acortar?",
            pregunta: "¿Qué le dices?",
            opciones: [
              { texto: "Que escriba para que la otra persona entienda, como pedía Pablo.", bien: true, explica: "Pablo prefería hablar cinco palabras con su entendimiento, para enseñar también a otros, antes que diez mil que no se entendieran." },
              { texto: "Que está bien: un texto largo y difícil muestra que la iglesia es seria.", explica: "Un texto confuso cansa y se abandona: escribir claro es respetar al que lee." },
              { texto: "Que los acorte solo cuando haya poco espacio en la hoja del boletín.", explica: "No es cuestión de espacio: se escribe claro para que el otro entienda a la primera." },
              { texto: "Que deje los anuncios largos, pero que los ponga con letra más chica.", explica: "Achicar la letra no los aclara: se usan frases cortas, con una idea en cada una." },
            ],
            apoyo: "Pablo prefería cinco palabras que se entendieran a diez mil que no",
            ref: "1 Corintios 14:19",
            explica: "Se escribe para que el otro entienda: Pablo prefería pocas palabras que se entendieran, para enseñar también a otros.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Paso 1, buscar lo más importante: hay una limpieza del templo, y se necesita ayuda",
            clave: {
              id: "pr-comunicaciones-4-2-a7-1",
              tipo: "corta",
              pregunta: "Te dan un anuncio confuso para el boletín. ¿Qué pasos sigues para reescribirlo?",
              ideas: [
                { id: "importante", peso: 35, texto: "Busco lo más importante y saco los datos.", formas: ["lo (mas|principal) importante", "lo principal", "lo esencial", "sac* los datos", "busc* (lo|los) (importante|datos|principal)"] },
                { id: "averiguar", peso: 30, texto: "Averiguo lo que falta, como la hora exacta.", formas: ["averigu*", "lo que falta", "hora exacta", "pregunt* (falta|hora|lugar)", "confirm*", "investig*"] },
                { id: "cortas", peso: 35, texto: "Lo escribo con frases cortas, agrego a quién llamar y lo leo en voz alta.", formas: ["frases cortas", "frase* (corta|cortas|breve|breves)", "oraciones cortas", "voz alta", "a quien llamar", "a quien preguntar", "a la primera"] },
              ],
              modelo: "Primero busco lo más importante y saco los datos. Después averiguo lo que falta, como la hora exacta. Lo escribo con frases cortas, agrego a quién llamar y lo leo en voz alta para ver si alguien nuevo lo entendería a la primera.",
            },
          },
          {
            apoyo: "Paso 5, agregar a quién llamar: preguntas a la hermana Ana, al 555-0123",
            clave: {
              id: "pr-comunicaciones-4-2-a7-2",
              tipo: "corta",
              pregunta: "Reescribes el anuncio de la limpieza del templo. ¿Qué debe decir el anuncio nuevo, y cómo compruebas que se entiende?",
              ideas: [
                { id: "datos", peso: 50, texto: "El día, la hora exacta, el lugar y qué hay que traer, con frases cortas.", formas: ["(el|que) dia", "sabado", "la hora", "hora exacta", "el lugar", "(traer|traigan|traiga|lleven|llevar)", "guantes", "escoba", "frases cortas", "frase* (corta|cortas)"] },
                { id: "llamar", peso: 20, texto: "A quién llamar si hay preguntas.", formas: ["a quien llamar", "a quien preguntar", "telefono", "(llamar|preguntar) a (la|el)", "hermana ana", "numero", "contacto"] },
                { id: "voz", peso: 30, texto: "Lo leo en voz alta y me pregunto si alguien nuevo lo entendería a la primera.", formas: ["voz alta", "en voz", "a la primera", "alguien nuevo", "(lo|la) (entenderia|entiende|entienda)"] },
              ],
              modelo: "Debe decir el día, la hora exacta, el lugar y qué hay que traer, como guantes y una escoba, con frases cortas, y a quién llamar si hay preguntas. Lo leo en voz alta y me pregunto si alguien nuevo lo entendería a la primera.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Los anuncios, los boletines y los mensajes
    "comunicaciones-4-3": [
      {
        id: "a1",
        objetivo: 1,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cómo recibieron en Antioquía la carta clara de Jerusalén?", reverso: "Se regocijaron por la consolación.", apoyo: "La iglesia de Jerusalén envió una carta clara a Antioquía, y al leerla, «se regocijaron por la consolación»" },
              { frente: "¿Qué dos cosas hace un buen mensaje?", reverso: "Informa y anima.", apoyo: "Un buen mensaje informa y anima" },
              { frente: "En un anuncio, ¿qué responde el cuándo?", reverso: "El día, la fecha y la hora de empezar y de terminar.", apoyo: "Cuándo: el día, la fecha y la hora de empezar y de terminar" },
              { frente: "En un anuncio, ¿qué responde el para quién?", reverso: "Si es para todos, para los jóvenes o para las familias, y si hay algo para los niños.", apoyo: "Para quién: si es para todos, para los jóvenes o para las familias, y si hay algo para los niños" },
            ],
          },
          {
            tarjetas: [
              { frente: "En la parábola del banquete, ¿adónde se lleva la invitación?", reverso: "A donde está la gente: por las plazas y las calles.", apoyo: "La invitación se lleva a donde está la gente" },
              { frente: "¿Qué hace una buena noticia bien dada?", reverso: "Refresca, como el agua fría al alma sedienta.", apoyo: "Una buena noticia bien dada refresca" },
              { frente: "En un anuncio, ¿qué responde el dónde?", reverso: "El lugar, con la dirección si es fuera del templo.", apoyo: "Dónde: el lugar, con la dirección si es fuera del templo" },
              { frente: "En un anuncio, ¿qué responde el por qué?", reverso: "El propósito, en una frase que invite.", apoyo: "Por qué: el propósito, en una frase que invite" },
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
            consigna: "Completa lo que enseña la carta de Jerusalén.",
            texto: "La iglesia de Jerusalén envió una carta [[clara]] a Antioquía, y al leerla se alegraron por la consolación: un buen mensaje [[informa]] y [[anima]].",
            distractores: ["larga", "asusta", "cansa"],
            errores: {
              larga: "La carta de Jerusalén era una carta clara.",
              asusta: "Un buen mensaje informa.",
              cansa: "Un buen mensaje anima: al leer la carta, se regocijaron por la consolación.",
            },
            apoyo: "Un buen mensaje informa y anima",
            ref: "Hechos 15:30-31",
            explica: "La carta clara de Jerusalén informó y consoló: al leerla, «se regocijaron por la consolación». Un buen mensaje informa y anima.",
          },
          {
            consigna: "Completa lo que pasó cuando llegó la carta de Jerusalén.",
            texto: "La carta clara de Jerusalén llegó a [[Antioquía]], y al leerla los hermanos recibieron [[consuelo]] y se [[alegraron]].",
            distractores: ["Roma", "castigo", "quejaron"],
            errores: {
              Roma: "La carta de Jerusalén fue enviada a Antioquía.",
              castigo: "La carta trajo consolación: un buen mensaje informa y anima.",
              quejaron: "Al leerla, «se regocijaron por la consolación»."
            },
            apoyo: "La iglesia de Jerusalén envió una carta clara a Antioquía",
            ref: "Hechos 15:30-31",
            explica: "La iglesia de Jerusalén envió una carta clara a Antioquía, y al leerla «se regocijaron por la consolación»: un buen mensaje informa y anima.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada pregunta de un anuncio con lo que responde.",
            pares: [
              ["Qué", "El nombre del evento y en qué consiste"],
              ["Cuándo", "El día, la fecha y la hora de empezar y de terminar"],
              ["Dónde", "El lugar, con la dirección si es fuera del templo"],
              ["Para quién", "Si es para todos, para los jóvenes o para las familias"],
              ["Por qué", "El propósito, en una frase que invite"],
            ],
            apoyo: "Qué: el nombre del evento y en qué consiste",
            explica: "Un buen anuncio responde qué, cuándo, dónde, para quién y por qué; si falta una de esas respuestas, alguien se queda en casa.",
          },
          {
            consigna: "Une cada dato del anuncio de la noche de oración con la pregunta que responde.",
            pares: [
              ["Noche de oración por las familias", "Qué"],
              ["Viernes 21, de 7 a 9 de la noche", "Cuándo"],
              ["En el templo", "Dónde"],
              ["Para toda la iglesia, con cuidado de niños", "Para quién"],
              ["Para orar juntos por nuestros hogares", "Por qué"],
            ],
            apoyo: "Un buen anuncio responde qué, cuándo, dónde, para quién y por qué",
            explica: "El nombre del evento responde qué; el día y la hora, cuándo; el lugar, dónde; si es para toda la iglesia y si hay cuidado de niños, para quién; y el propósito, por qué.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "La líder de jóvenes te escribe: Pon en el boletín Gran noche de jóvenes, el sábado. ¡No falten!",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que falta la hora, el lugar y por qué vale la pena ir.", bien: true, explica: "Un buen anuncio responde qué, cuándo, dónde, para quién y por qué: aquí faltan la hora, el lugar y el propósito." },
              { texto: "Que está perfecto: con el día ya basta, y así queda corto.", explica: "El cuándo es el día, la fecha y la hora de empezar y de terminar; y faltan el dónde y el por qué." },
              { texto: "Que le agregue muchos emojis para que llame más la atención.", explica: "Los emojis no responden las preguntas que la gente se hace antes de ir." },
              { texto: "Que le ponga solo el nombre del evento, sin el día ni la hora.", explica: "Si falta una de las respuestas, alguien se queda en casa: el anuncio responde qué, cuándo, dónde, para quién y por qué." },
            ],
            apoyo: "Si falta una de esas respuestas, alguien se queda en casa",
            explica: "Un buen anuncio responde las preguntas que la gente se hace antes de ir: qué es, cuándo, dónde, para quién y por qué vale la pena.",
          },
          {
            caso: "Un diácono te dice: Anuncia la cena de las familias, el domingo 9 a las 6 de la tarde, en el salón. Con eso basta, ¿no?",
            pregunta: "¿Qué le contestas?",
            opciones: [
              { texto: "Que falta la hora de terminar, para quién es y por qué vale la pena.", bien: true, explica: "El cuándo lleva la hora de empezar y de terminar; el para quién dice si es para las familias y si hay algo para los niños; y el por qué invita." },
              { texto: "Que sí: el qué, el cuándo y el dónde ya son todo lo que se necesita.", explica: "Faltan dos preguntas: para quién y por qué. Si falta una respuesta, alguien se queda en casa." },
              { texto: "Que falta poner el nombre de cada familia que va a ir a la cena.", explica: "El anuncio no lleva la lista de los que van: responde qué, cuándo, dónde, para quién y por qué." },
              { texto: "Que mejor no ponga la hora, para que la gente pregunte y se interese.", explica: "El cuándo dice el día, la fecha y la hora de empezar y de terminar." },
            ],
            apoyo: "Para quién: si es para todos, para los jóvenes o para las familias, y si hay algo para los niños",
            explica: "Al anuncio de la cena le faltan la hora de terminar, para quién es y por qué vale la pena: las cinco preguntas son qué, cuándo, dónde, para quién y por qué.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Va en el boletín, en WhatsApp o en las redes? Lleva cada frase a su grupo.",
            grupos: ["El boletín", "WhatsApp", "Las redes"],
            frases: [
              { texto: "El anuncio completo, con las cinco preguntas", grupo: 0 },
              { texto: "A quién preguntar si hay dudas", grupo: 0 },
              { texto: "Un mensaje corto con lo esencial", grupo: 1 },
              { texto: "Sin cadenas largas ni muchos emojis", grupo: 1 },
              { texto: "Sin datos privados de nadie", grupo: 1 },
              { texto: "Una imagen clara con la fecha y la hora", grupo: 2 },
              { texto: "Un texto breve que invite, junto a la imagen", grupo: 2 },
            ],
            apoyo: "En WhatsApp: un mensaje corto con lo esencial, sin cadenas largas ni muchos emojis, y sin datos privados",
            explica: "En el boletín va el anuncio completo, con las cinco preguntas y a quién preguntar; en WhatsApp, un mensaje corto con lo esencial, sin cadenas, sin muchos emojis y sin datos privados; y en las redes, una imagen clara con la fecha y la hora, y un texto breve que invite.",
          },
          {
            consigna: "Anuncias un retiro de matrimonios. ¿Dónde pones cada cosa: en el boletín, en WhatsApp o en las redes? Lleva cada frase a su grupo.",
            grupos: ["En el boletín", "En WhatsApp", "En las redes"],
            frases: [
              { texto: "Las cinco preguntas del retiro y a quién llamar", grupo: 0 },
              { texto: "El nombre de quien responde las preguntas", grupo: 0 },
              { texto: "Un mensaje de tres líneas con lo esencial y una invitación", grupo: 1 },
              { texto: "Nada de cadenas ni de noticias sin confirmar", grupo: 1 },
              { texto: "La fecha, la hora y el lugar bien grandes en una imagen", grupo: 2 },
              { texto: "Una imagen clara y un texto breve que invite", grupo: 2 },
              { texto: "Los mismos datos del boletín, puestos en la imagen", grupo: 2 },
            ],
            apoyo: "En las redes: una imagen clara con la fecha y la hora, y un texto breve que invite",
            explica: "El boletín lleva el anuncio completo y el nombre de quien responde las preguntas; WhatsApp, un mensaje corto con lo esencial, sin cadenas ni noticias sin confirmar; y las redes, una imagen clara con la fecha, la hora y el lugar, con los mismos datos que el boletín.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "El mismo anuncio se adapta: completo en el boletín, corto en WhatsApp y con una imagen clara en las redes",
            situacion: "Escribes los anuncios de la iglesia. Este mes hay un bautismo en el río, el domingo 16 a las 10 de la mañana, y el pastor quiere anunciarlo en el boletín, en WhatsApp y en las redes.",
            escenas: [
              {
                id: "e1",
                narra: "Empiezas por el boletín.",
                pregunta: "¿Qué escribes en el boletín?",
                opciones: [
                  { texto: "El anuncio completo: las cinco preguntas, la dirección y a quién preguntar.", valor: 2, explica: "En el boletín va el anuncio completo, con las cinco preguntas y a quién preguntar; como es fuera del templo, con la dirección." },
                  { texto: "Solo el día y la hora; la dirección del río, que la busque cada uno por su cuenta.", valor: 0, explica: "El dónde es el lugar, con la dirección si es fuera del templo; y el boletín lleva el anuncio completo." },
                  { texto: "Las cinco preguntas, pero sin la dirección, porque ocupa demasiado lugar.", valor: 1, explica: "Las cinco preguntas están bien, pero el dónde lleva la dirección si es fuera del templo." },
                ],
              },
              {
                id: "e2",
                narra: "Ahora toca el mensaje para el grupo de WhatsApp de la iglesia.",
                pregunta: "¿Cómo lo escribes?",
                opciones: [
                  { texto: "Corto: el bautismo, el día, la hora, el lugar y una invitación.", valor: 2, explica: "En WhatsApp va un mensaje corto con lo esencial y una invitación." },
                  { texto: "El boletín entero copiado, con muchos emojis y una cadena de oración.", valor: 0, explica: "En WhatsApp va lo esencial, sin cadenas largas ni muchos emojis." },
                  { texto: "Corto, y con los nombres de los que se bautizan y sus problemas.", valor: 0, explica: "En WhatsApp no se comparten datos privados de nadie." },
                ],
              },
              {
                id: "e3",
                narra: "Preparas la imagen para las redes. En el boletín pusiste las 10 de la mañana.",
                pregunta: "¿Qué cuidas en la imagen?",
                opciones: [
                  { texto: "Que la fecha, la hora y el lugar se vean grandes y sean iguales.", valor: 2, explica: "En las redes va una imagen clara con la fecha, la hora y el lugar, con los mismos datos que en el boletín." },
                  { texto: "Que sea muy bonita, aunque la fecha y la hora casi no se puedan leer.", valor: 0, explica: "La imagen tiene que ser clara: la fecha, la hora y el lugar bien grandes." },
                  { texto: "Que diga a las 10:30, por si alguien llega un poco tarde al río.", valor: 0, explica: "La fecha y la hora tienen que ser iguales en los tres lugares." },
                ],
              },
              {
                id: "e4",
                narra: "Llega el domingo del bautismo.",
                pregunta: "¿Cómo se lo recuerdas a la gente?",
                opciones: [
                  { texto: "Con un recordatorio el mismo día, uno solo.", valor: 2, explica: "Se envía un recordatorio el mismo día, sin llenar de mensajes a la gente." },
                  { texto: "Con un mensaje cada hora, desde temprano, para que nadie se olvide.", valor: 0, explica: "El recordatorio es uno solo: no se llena de mensajes a la gente." },
                  { texto: "Con un recordatorio el día antes y otro el mismo día en la mañana.", valor: 1, explica: "Está cerca, pero el recordatorio es uno solo, el mismo día, sin llenar de mensajes a la gente." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 5, revisar que la fecha y la hora sean iguales en los tres lugares",
            situacion: "Ayudas al ministerio de niños a anunciar una tarde de juegos para las familias, el sábado 22, de 3 a 5 de la tarde, en el parque de la ciudad.",
            escenas: [
              {
                id: "e1",
                narra: "La maestra de niños te dice: En el boletín pon solo Tarde de juegos, el sábado.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Poner las cinco preguntas, con la dirección del parque y a quién preguntar.", valor: 2, explica: "En el boletín va el anuncio completo: las cinco preguntas, la dirección si es fuera del templo y a quién preguntar." },
                  { texto: "Dejarlo así de corto, porque en el boletín la gente no lee más de una línea.", valor: 0, explica: "En el boletín va el anuncio completo; si falta una respuesta, alguien se queda en casa." },
                  { texto: "Agregar la hora, pero no la dirección, porque todos conocen el parque.", valor: 1, explica: "La hora ayuda, pero el dónde lleva la dirección si es fuera del templo, y falta a quién preguntar." },
                ],
              },
              {
                id: "e2",
                narra: "Escribes el mensaje para el grupo de WhatsApp.",
                pregunta: "¿Cuál envías?",
                opciones: [
                  { texto: "Sábado: tarde de juegos para las familias, de 3 a 5, en el parque. ¡Los esperamos!", valor: 2, explica: "Un mensaje corto con lo esencial y una invitación." },
                  { texto: "Reenvía esto a diez contactos y Dios te bendecirá: tarde de juegos el sábado en el parque.", valor: 0, explica: "En WhatsApp no se mandan cadenas." },
                  { texto: "Tarde de juegos el sábado. Oren por la familia Gómez, que pasa por un mal momento en casa.", valor: 0, explica: "En los grupos de WhatsApp no se comparten los problemas de familia de nadie sin su permiso." },
                ],
              },
              {
                id: "e3",
                narra: "El diseñador te manda la imagen para las redes, y dice de 3 a 6 de la tarde.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo corriges: la fecha y la hora tienen que ser iguales en los tres lugares.", valor: 2, explica: "Paso 5: revisar que la fecha y la hora sean iguales en los tres lugares." },
                  { texto: "Lo dejas así, porque una hora de diferencia en la imagen no confunde a nadie.", valor: 0, explica: "Las redes llevan los mismos datos que el boletín." },
                  { texto: "Cambias el boletín y el WhatsApp para que digan de 3 a 6 de la tarde.", valor: 0, explica: "Los datos se ponen iguales, pero los verdaderos: se corrige la imagen, no los otros anuncios." },
                ],
              },
              {
                id: "e4",
                narra: "Es el sábado de la tarde de juegos.",
                pregunta: "¿Qué envías ese día?",
                opciones: [
                  { texto: "Un recordatorio, uno solo, en la mañana.", valor: 2, explica: "Un recordatorio el mismo día, sin llenar de mensajes a la gente." },
                  { texto: "Un mensaje cada media hora hasta que empiecen los juegos.", valor: 0, explica: "El recordatorio es uno solo: no se llena de mensajes a la gente." },
                  { texto: "Nada: ya lo anunciaste en tres lugares, con eso alcanza.", valor: 1, explica: "No está mal, pero ayuda enviar un recordatorio el mismo día, sin llenar de mensajes a la gente." },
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
            apoyo: "La iglesia de Jerusalén envió una carta clara a Antioquía, y al leerla, «se regocijaron por la consolación»",
            ref: "Hechos 15:30-31",
            clave: {
              id: "pr-comunicaciones-4-3-a7-1",
              tipo: "corta",
              pregunta: "¿Qué enseña la carta que Jerusalén envió a Antioquía sobre los anuncios y mensajes de la iglesia?",
              ideas: [
                { id: "clara", peso: 50, texto: "Que un buen mensaje es claro e informa.", formas: ["mensaje clar*", "carta clar*", "(ser|sea|es|era|fue) clar*", "clar* (e|y) inform*", "claridad", "informa*", "entiend*"] },
                { id: "anima", peso: 50, texto: "Que un buen mensaje también anima y consuela: al leerla, se regocijaron por la consolación.", formas: ["anim*", "consol*", "consuel*", "regocij*", "alegr*", "refresc*"] },
              ],
              errores: [
                { id: "no-clara", texto: "La carta de Jerusalén era clara: un buen mensaje informa.", formas: ["no (tiene|debe|necesita) ser clar*", "no importa (que|si) (sea|es) clar*"], anula: "clara" },
                { id: "largo", texto: "La carta de Jerusalén era clara: un buen mensaje informa y anima.", formas: ["(anuncio|anuncios|mensaje|mensajes|carta|cartas) (largo|largos|larga|largas)", "(ser|sean|sea) (largo|largos|larga|largas)"], anula: "clara" },
                { id: "no-anima", texto: "Un buen mensaje también anima: al leerla, se regocijaron por la consolación.", formas: ["no (tiene|debe|necesita) animar", "animar no es"], anula: "anima" },
              ],
              modelo: "Enseña que un buen mensaje es claro e informa, y que además anima: al leer la carta, los de Antioquía se regocijaron por la consolación. Así deben ser los anuncios de la iglesia.",
            },
          },
          {
            apoyo: "Un buen mensaje informa y anima",
            ref: "Hechos 15:30-31",
            clave: {
              id: "pr-comunicaciones-4-3-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que un anuncio solo tiene que dar datos, y que animar no es su trabajo. ¿Qué le respondes con Hechos 15?",
              ideas: [
                { id: "informa", peso: 50, texto: "Que un buen mensaje informa, como la carta clara de Jerusalén.", formas: ["informa*", "mensaje clar*", "carta clar*", "datos clar*", "(ser|sea|es|era|fue) clar*", "da los datos", "dar los datos"] },
                { id: "anima", peso: 50, texto: "Y que además anima: al leerla, se regocijaron por la consolación.", formas: ["anim*", "consol*", "consuel*", "regocij*", "alegr*"] },
              ],
              errores: [
                { id: "solo-datos", texto: "Un buen mensaje informa y también anima.", formas: ["animar no es", "solo (tiene|debe) (dar|informar)", "solo datos", "no (tiene|debe|hace) animar"], anula: "anima" },
              ],
              modelo: "Le respondo que un buen mensaje informa, como la carta clara de Jerusalén, pero también anima: al leerla, los de Antioquía se regocijaron por la consolación. El anuncio da los datos y además anima.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Escribir una historia o un artículo
    "comunicaciones-4-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le pasa al que responde palabra antes de oír?", reverso: "Le es fatuidad y oprobio.", apoyo: "«Al que responde palabra antes de oír, Le es fatuidad y oprobio»" },
              { frente: "¿Qué enseña Proverbios 18:17 a quien va a escribir una historia?", reverso: "Que hay que oír a las dos partes.", apoyo: "Hay que oír a las dos partes" },
              { frente: "¿Qué manda la ley en Éxodo 23:1?", reverso: "No admitir falso rumor.", apoyo: "La ley es clara: «No admitirás falso rumor»" },
              { frente: "¿Qué va en la entrada de una historia?", reverso: "Lo más importante: qué pasó, a quién, cuándo y dónde.", apoyo: "La entrada: el primer párrafo, con lo más importante: qué pasó, a quién, cuándo y dónde" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué se hace primero, antes de escribir una historia?", reverso: "Se escucha y se averigua.", apoyo: "Primero se escucha y se averigua" },
              { frente: "¿Cómo es el título de una historia?", reverso: "Corto y verdadero, que diga de qué trata.", apoyo: "El título: corto y verdadero, que diga de qué trata" },
              { frente: "¿Qué lleva el cuerpo de una historia?", reverso: "Los detalles, las palabras de las personas, con su permiso, y lo que Dios hizo.", apoyo: "El cuerpo: los detalles, las palabras de las personas, con su permiso, y lo que Dios hizo" },
              { frente: "¿Con qué termina una historia?", reverso: "Con una frase que invite o que le dé la gloria a Dios.", apoyo: "El cierre: una frase que invite o que le dé la gloria a Dios" },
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
            consigna: "¿Qué enseña cada texto a quien va a escribir una historia? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "historia", texto: "Antes de escribir una historia", x: 50, y: 12 },
              { id: "p13", texto: "Proverbios 18:13", x: 15, y: 75 },
              { id: "p17", texto: "Proverbios 18:17", x: 50, y: 90 },
              { id: "ex", texto: "Éxodo 23:1", x: 85, y: 75 },
            ],
            enlaces: [
              { de: "historia", a: "p13", relacion: "primero se escucha" },
              { de: "historia", a: "p17", relacion: "se oye a las dos partes" },
              { de: "historia", a: "ex", relacion: "no se admite el rumor" },
            ],
            distractores: ["se escribe lo que se cree", "se exagera un poco"],
            apoyo: "El que responde antes de oír se avergüenza, hay que oír a las dos partes, y la ley manda no admitir falso rumor",
            explica: "Al que responde antes de oír le es fatuidad y oprobio (Proverbios 18:13); hay que oír a las dos partes (Proverbios 18:17); y la ley manda: «No admitirás falso rumor» (Éxodo 23:1).",
          },
          {
            consigna: "¿Qué hace quien escribe la historia, según cada texto? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "escritor", texto: "Quien escribe la historia", x: 50, y: 12 },
              { id: "p13", texto: "Proverbios 18:13", x: 15, y: 75 },
              { id: "p17", texto: "Proverbios 18:17", x: 50, y: 90 },
              { id: "ex", texto: "Éxodo 23:1", x: 85, y: 75 },
            ],
            enlaces: [
              { de: "escritor", a: "p13", relacion: "no responde antes de oír" },
              { de: "escritor", a: "p17", relacion: "oye también al otro" },
              { de: "escritor", a: "ex", relacion: "no da por cierto un rumor" },
            ],
            distractores: ["escribe con prisa", "adorna la verdad"],
            apoyo: "Primero se escucha y se averigua",
            explica: "Quien escribe no responde antes de oír, porque le es fatuidad y oprobio; oye a las dos partes, porque el primero parece justo hasta que viene el otro y le descubre; y no admite falso rumor.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada parte de una historia con lo que lleva.",
            pares: [
              ["El título", "Corto y verdadero, que diga de qué trata"],
              ["La entrada", "Qué pasó, a quién, cuándo y dónde"],
              ["El cuerpo", "Los detalles, las palabras de las personas y lo que Dios hizo"],
              ["El cierre", "Una frase que invite o que le dé la gloria a Dios"],
            ],
            apoyo: "Una historia tiene su título, su entrada con lo más importante, su cuerpo con los detalles y su cierre",
            explica: "El título es corto y verdadero; la entrada lleva lo más importante: qué pasó, a quién, cuándo y dónde; el cuerpo, los detalles, las palabras de las personas y lo que Dios hizo; y el cierre invita o le da la gloria a Dios.",
          },
          {
            consigna: "Escribes la historia de una misión en el barrio. Une cada parte con lo que escribes en ella.",
            pares: [
              ["El título", "Treinta familias del barrio recibieron ayuda"],
              ["La entrada", "El sábado, la iglesia llevó comida a treinta familias del barrio"],
              ["El cuerpo", "Lo que contó una familia, con su permiso, y lo que Dios hizo"],
              ["El cierre", "Una invitación a la próxima misión en el barrio"],
            ],
            apoyo: "El título: corto y verdadero, que diga de qué trata",
            explica: "El título dice en pocas palabras de qué trata; la entrada, qué pasó, a quién, cuándo y dónde; el cuerpo, las palabras de las personas con su permiso y lo que Dios hizo; y el cierre invita.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una historia comprobada o un rumor? Lleva cada frase a su grupo.",
            grupos: ["Historia comprobada", "Rumor"],
            frases: [
              { texto: "Se habló con las personas y se revisaron los datos", grupo: 0 },
              { texto: "Las citas son lo que la persona dijo", grupo: 0 },
              { texto: "Los números son exactos, o se dicen como aproximados", grupo: 0 },
              { texto: "Alguien lo contó y se dio por cierto", grupo: 1 },
              { texto: "Se le ponen palabras en la boca a la persona", grupo: 1 },
              { texto: "Los números se exageran", grupo: 1 },
            ],
            apoyo: "Comprobada: se habló con las personas y se revisaron los datos. Rumor: alguien lo contó y se dio por cierto",
            explica: "En una historia comprobada se habla con las personas, se citan sus palabras y los números son exactos o se dicen como aproximados; un rumor da por cierto lo que alguien contó, pone palabras en la boca y exagera.",
          },
          {
            consigna: "Preparas la historia de un bautismo. ¿Lo que haces la deja comprobada o la vuelve un rumor? Lleva cada frase a su grupo.",
            grupos: ["Queda comprobada", "Se vuelve un rumor"],
            frases: [
              { texto: "Confirmas con el pastor cuántas personas se bautizaron", grupo: 0 },
              { texto: "Pones las palabras que te dio cada bautizado", grupo: 0 },
              { texto: "Escribes cerca de cien personas, porque nadie las contó", grupo: 0 },
              { texto: "Pones el número que te dijo alguien en el pasillo", grupo: 1 },
              { texto: "Inventas una frase emotiva y se la pones a un bautizado", grupo: 1 },
              { texto: "Dices que llegaron mil personas, aunque fueron unas cien", grupo: 1 },
            ],
            apoyo: "Comprobada: los números son exactos, o se dicen como aproximados. Rumor: se exageran",
            explica: "Confirmar los datos, citar lo que dijeron y dar el número exacto o como aproximado deja la historia comprobada; dar por cierto lo que alguien contó, poner palabras en la boca y exagerar la vuelve un rumor.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El domingo se bautizaron siete personas, y el pastor te pide una historia corta para la página de la iglesia",
            titulo: "Siete bautismos para la página",
            relato: [
              "El domingo se bautizaron siete personas, y el pastor te pide una historia corta para la página de la iglesia.",
              "En el pasillo, una hermana te dice: Fueron como doce, y uno lloró porque dejó las drogas; ponlo, que eso conmueve.",
              "Antes de escribir, repasas lo que enseña la lección.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Confirmo con el pastor cuántas personas fueron, la fecha y el lugar.", bien: true, explica: "Paso 1: confirmar los datos con el pastor: cuántas personas, la fecha y el lugar." },
                  { texto: "Escribo que fueron doce, como dijo la hermana, porque ella estuvo allí.", explica: "Eso es un rumor: alguien lo contó y se dio por cierto." },
                  { texto: "Busco en las redes lo que otros publicaron y lo copio en la historia.", explica: "Se habla con las personas y se revisan los datos; no se copia lo que otros dijeron." },
                ],
                apoyo: "Paso 1, confirmar los datos con el pastor: cuántas personas, la fecha y el lugar",
                explica: "Primero se escucha y se averigua: los datos se confirman con el pastor.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con lo que te contó la hermana sobre uno de los bautizados?",
                opciones: [
                  { texto: "Le pregunto a él si quiere contar algo y le pido permiso para publicarlo.", bien: true, explica: "Paso 2: preguntarles a los bautizados si quieren contar algo, y pedirles permiso para publicar sus palabras y su foto." },
                  { texto: "Lo publico tal como me lo contó ella, porque así la historia conmueve más a todos.", explica: "No se publica nada de nadie sin su permiso, y no se le ponen palabras en la boca." },
                  { texto: "Lo cuento sin su nombre, pero con detalles que todos van a reconocer.", explica: "Si una historia toca a otras personas, se les pregunta antes, o se cuenta sin exponerlas." },
                ],
                apoyo: "Paso 2, preguntarles a dos de los bautizados si quieren contar algo, y pedirles permiso para publicar sus palabras y su foto",
                explica: "Las palabras de las personas van en la historia solo con su permiso.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cuál es la entrada de tu historia?",
                opciones: [
                  { texto: "Este domingo, siete personas fueron bautizadas en el culto de la mañana.", bien: true, explica: "La entrada lleva lo más importante: qué pasó, a quién, cuándo y dónde." },
                  { texto: "Fue un domingo hermoso y lleno de emoción, que ninguno de nosotros va a olvidar.", explica: "Es bonito, pero no dice qué pasó ni a quién: eso va en la entrada." },
                  { texto: "Cerca de doce personas se bautizaron, y una dejó las drogas ese día.", explica: "Los datos se confirman, y nada de nadie se publica sin su permiso." },
                ],
                apoyo: "Paso 4, escribir la entrada: este domingo, siete personas fueron bautizadas en el culto de la mañana, después de terminar las clases para nuevos creyentes",
                explica: "La entrada es el primer párrafo, con lo más importante: qué pasó, a quién, cuándo y dónde.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, cerrar con una invitación a las próximas clases, pedirle al pastor que la revise y publicarla",
                clave: {
                  id: "pr-comunicaciones-4-4-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué pones en el cuerpo y en el cierre de la historia del bautismo, y qué haces antes de publicarla?",
                  ideas: [
                    { id: "cuerpo", peso: 40, texto: "En el cuerpo, las palabras que ellos dieron, con su permiso, y un versículo, sin exagerar.", formas: ["sus palabras", "las palabras (que|de)", "lo que (dijeron|contaron|dieron)", "con su permiso", "con permiso", "sin exagerar", "versiculo", "testimonio*"] },
                    { id: "cierre", peso: 30, texto: "En el cierre, una invitación a las próximas clases o una frase que le dé la gloria a Dios.", formas: ["invitacion", "invit*", "gloria a dios", "proximas clases", "da* la gloria"] },
                    { id: "revisa", peso: 30, texto: "Antes de publicarla, le pido al pastor que la revise.", formas: ["(el|al) pastor", "que la revise", "(la|lo) revise", "revis* (el|la) (pastor|historia)"] },
                  ],
                  modelo: "En el cuerpo pongo las palabras que ellos dieron, con su permiso, y un versículo, sin exagerar. En el cierre, una invitación a las próximas clases para nuevos creyentes. Antes de publicarla le pido al pastor que la revise.",
                },
              },
            ],
          },
          {
            apoyo: "No se publica el nombre completo ni la foto de nadie sin su permiso, ni los de los niños sin el permiso escrito de sus padres",
            titulo: "El campamento de niños",
            relato: [
              "El ministerio de niños volvió del campamento, y el pastor te pide una historia para la página de la iglesia.",
              "La maestra te manda fotos de los niños con sus nombres completos y te dice: Dicen que se entregaron como cincuenta niños; pon cincuenta.",
              "Tú quieres contar lo que Dios hizo, con los datos comprobados y con permiso.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con el número que te dio la maestra?",
                opciones: [
                  { texto: "Lo confirmo con los responsables, y si no es exacto, digo que es aproximado.", bien: true, explica: "Los números son exactos, o se dicen como aproximados; y se revisan los datos con las personas." },
                  { texto: "Pongo cincuenta, porque ella estuvo en el campamento y seguro que no se equivoca.", explica: "Se averigua antes de escribir: lo que alguien contó no se da por cierto sin revisarlo." },
                  { texto: "Pongo cien, para que la historia anime más a los que la lean en la página.", explica: "Eso es exagerar: en un rumor, los números se exageran." },
                ],
                apoyo: "Comprobada: los números son exactos, o se dicen como aproximados",
                explica: "Una historia comprobada da números exactos, o los dice como aproximados; no se exageran.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con las fotos de los niños?",
                opciones: [
                  { texto: "Las publico solo con el permiso escrito de sus padres.", bien: true, explica: "El nombre completo y la foto de un niño no se publican sin el permiso escrito de sus padres." },
                  { texto: "Las publico con sus nombres completos, para que las familias se alegren.", explica: "No se publican el nombre completo ni la foto de los niños sin el permiso escrito de sus padres." },
                  { texto: "Las publico si los niños me dicen que sí, aunque los padres no sepan.", explica: "En el caso de los niños, el permiso es escrito y lo dan sus padres." },
                ],
                apoyo: "No se publica el nombre completo ni la foto de nadie sin su permiso, ni los de los niños sin el permiso escrito de sus padres",
                explica: "Para los niños, hace falta el permiso escrito de sus padres.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cuál será el título de la historia?",
                opciones: [
                  { texto: "Así fue el campamento de niños de este año", bien: true, explica: "El título es corto y verdadero, y dice de qué trata." },
                  { texto: "¡El campamento más grande de la historia de toda la ciudad!", explica: "El título es verdadero: no se exagera." },
                  { texto: "Un fin de semana que nadie se imagina, con un final sorprendente", explica: "El título dice de qué trata la historia." },
                ],
                apoyo: "El título: corto y verdadero, que diga de qué trata",
                explica: "El título es corto y verdadero, y dice de qué trata la historia.",
              },
              {
                tipo: "explica",
                apoyo: "Si una historia toca a otras personas, se les pregunta antes, o se cuenta sin exponerlas",
                clave: {
                  id: "pr-comunicaciones-4-4-a5-2",
                  tipo: "corta",
                  pregunta: "Una de las historias del campamento toca a la familia de un niño. ¿Qué haces antes de contarla, y cómo terminas la historia?",
                  ideas: [
                    { id: "permiso", peso: 50, texto: "Les pregunto antes a las personas que toca y les pido permiso, o la cuento sin exponerlas.", formas: ["pregunt* antes", "les pregunt*", "(pido|pedir|pedirles|pedimos|pedi|pidiendo) permiso", "con (su|el) permiso", "sin exponer*", "permiso"] },
                    { id: "cierre", peso: 50, texto: "Termino con una frase que invite o que le dé la gloria a Dios.", formas: ["gloria a dios", "da* la gloria", "invit*", "invitacion", "frase que invite"] },
                  ],
                  modelo: "Antes de contarla le pregunto a esa familia y le pido permiso, o la cuento sin exponerlos. Termino la historia con una frase que le dé la gloria a Dios por lo que hizo en el campamento.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre las partes de una historia tiene un error. Tócala.",
            frases: [
              "El título es corto y verdadero, y dice de qué trata.",
              "La entrada lleva lo más importante: qué pasó, a quién, cuándo y dónde.",
              "El cuerpo lleva las palabras de las personas, aunque no hayan dado su permiso.",
              "El cierre es una frase que invite o que le dé la gloria a Dios.",
            ],
            malo: 2,
            correccion: "El cuerpo lleva las palabras de las personas, con su permiso, y lo que Dios hizo.",
            apoyo: "El cuerpo: los detalles, las palabras de las personas, con su permiso, y lo que Dios hizo",
            explica: "Las palabras de las personas van en el cuerpo, pero siempre con su permiso.",
          },
          {
            consigna: "Una de estas partes de la historia del bautismo tiene un error. Tócala.",
            frases: [
              "Título: siete personas se bautizaron este domingo.",
              "Entrada: este domingo, siete personas fueron bautizadas en el culto de la mañana.",
              "Cuerpo: las palabras que dieron los bautizados y un versículo, sin exagerar.",
              "Cierre: el número exacto de personas que había en el culto.",
            ],
            malo: 3,
            correccion: "Cierre: una invitación a las próximas clases, o una frase que le dé la gloria a Dios.",
            apoyo: "Paso 6, cerrar con una invitación a las próximas clases, pedirle al pastor que la revise y publicarla",
            explica: "La historia del bautismo cierra con una invitación a las próximas clases: el cierre invita o le da la gloria a Dios.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Primero se escucha y se averigua",
            ref: "Proverbios 18:13",
            clave: {
              id: "pr-comunicaciones-4-4-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué se averiguan los hechos antes de escribir una historia? Usa Proverbios 18:13 o Éxodo 23:1.",
              ideas: [
                { id: "oir", peso: 50, negativa: true, texto: "Al que responde antes de oír le es fatuidad y oprobio: primero se escucha y se averigua.", formas: ["antes de oir", "fatuidad", "oprobio", "verguenza", "avergonz*", "primero (escucha|escucho|escuchar|escuchamos|oye|oir|oimos)", "escuch* (primero|antes)", "las dos partes"] },
                { id: "rumor", peso: 50, negativa: true, texto: "La ley manda no admitir falso rumor: se escribe con los datos comprobados.", formas: ["falso rumor", "rumor*", "datos comprobados", "comprob*", "chisme*"] },
              ],
              errores: [
                { id: "responder", texto: "Al que responde antes de oír le es fatuidad y oprobio.", formas: ["hay que responder antes", "(puede|puedo|podemos|hay) (escribir|publicar|responder) antes de oir", "(puede|puedo|podemos) escribir sin averiguar", "escrib* (rapido|enseguida) sin"], anula: "oir" },
                { id: "admitir", texto: "La ley manda no admitir falso rumor.", formas: ["admit* (el|un|los) rumor*", "public* (el|un|los) rumor*", "rumor esta bien", "rumor sirve"], anula: "rumor" },
              ],
              modelo: "Porque al que responde palabra antes de oír le es fatuidad y oprobio: primero se escucha y se averigua. Y la ley manda: no admitirás falso rumor. Por eso la historia se escribe con los datos comprobados.",
            },
          },
          {
            apoyo: "El que responde antes de oír se avergüenza, hay que oír a las dos partes, y la ley manda no admitir falso rumor",
            ref: "Éxodo 23:1",
            clave: {
              id: "pr-comunicaciones-4-4-a7-2",
              tipo: "corta",
              pregunta: "Un hermano te pide publicar ya una historia que le contaron, sin hablar con nadie. ¿Qué le respondes con la Biblia?",
              ideas: [
                { id: "averiguar", peso: 50, negativa: true, texto: "Que el que responde antes de oír se avergüenza: primero se escucha, se averigua y se oye a las dos partes.", formas: ["antes de oir", "fatuidad", "oprobio", "avergonz*", "verguenza", "primero (escucha|escucho|escuchar|averiguo|averiguar|averigua|averiguamos)", "las dos partes", "averigu*"] },
                { id: "rumor", peso: 50, negativa: true, texto: "Que la ley manda no admitir falso rumor: lo que alguien contó no se da por cierto.", formas: ["falso rumor", "rumor*", "dar por cierto", "da* por cierto", "chisme*", "comprob*"] },
              ],
              errores: [
                { id: "publicar", texto: "Lo que alguien contó no se publica sin averiguar.", formas: ["(esta|estaria) bien publicar*", "(se|lo|la) public* sin (averiguar|hablar|preguntar)", "public* (ya|enseguida)"], anula: "averiguar" },
              ],
              modelo: "Le respondo que al que responde antes de oír le es fatuidad y oprobio: primero se escucha y se oye a las dos partes. Y la ley dice: no admitirás falso rumor. Lo que alguien contó no se da por cierto.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Hablar en público
    "comunicaciones-4-5": [
      {
        id: "a1",
        objetivo: 1,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cómo pide Pablo que hablemos?", reverso: "Siguiendo la verdad en amor.", apoyo: "Pablo pide hablar «siguiendo la verdad en amor»" },
              { frente: "¿Qué hace la verdad cuando se dice sin amor?", reverso: "Hiere.", apoyo: "La verdad sin amor hiere, y el amor sin verdad engaña" },
              { frente: "Si tienes dos minutos para los anuncios del culto, ¿cuáles das?", reverso: "Los tres más importantes; los demás van en el boletín.", apoyo: "Paso 1, pedir los anuncios el jueves y elegir los tres más importantes; los demás van en el boletín" },
              { frente: "¿Para qué se ensayan los anuncios en voz alta con un reloj?", reverso: "Para no pasar de los dos minutos.", apoyo: "Paso 3, ensayar en voz alta con un reloj, para no pasar de los dos minutos" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué hace el amor cuando calla la verdad?", reverso: "Engaña.", apoyo: "La verdad sin amor hiere, y el amor sin verdad engaña" },
              { frente: "¿Cómo habló Pedro en Pentecostés?", reverso: "Con claridad y con valor.", apoyo: "Habló con claridad y con valor" },
              { frente: "¿Cómo se empieza bien al hablar en público?", reverso: "Saludando, diciendo quién eres y de qué vas a hablar.", apoyo: "Empezar bien: saludar, decir quién eres y de qué vas a hablar" },
              { frente: "¿Qué se dice al presentar a un predicador invitado?", reverso: "Su nombre bien pronunciado, de dónde viene y por qué está con nosotros.", apoyo: "Al presentar a un predicador invitado, se dice su nombre bien pronunciado, de dónde viene y por qué está con nosotros, en menos de un minuto" },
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
            consigna: "Completa cómo se habla con verdad y con amor.",
            texto: "La verdad sin amor [[hiere]], y el amor sin verdad [[engaña]]; por eso Pablo pide hablar siguiendo la verdad en amor.",
            distractores: ["sana", "protege"],
            errores: {
              sana: "La verdad sin amor hiere.",
              protege: "El amor sin verdad engaña.",
            },
            apoyo: "La verdad sin amor hiere, y el amor sin verdad engaña",
            ref: "Efesios 4:15",
            explica: "Pablo pide hablar «siguiendo la verdad en amor»: la verdad sin amor hiere, y el amor sin verdad engaña.",
          },
          {
            consigna: "Completa lo que enseñan Proverbios 16:24 y Hechos 2:14.",
            texto: "Los dichos [[suaves]] son medicina para el alma, y en Pentecostés Pedro alzó la [[voz]] y habló con claridad y con [[valor]].",
            distractores: ["ásperos", "mano", "miedo"],
            errores: {
              "ásperos": "Los dichos suaves son los que son medicina para el alma.",
              mano: "Pedro, «poniéndose en pie con los once, alzó la voz y les habló».",
              miedo: "Pedro habló con claridad y con valor.",
            },
            apoyo: "Se habla siguiendo la verdad en amor, los dichos suaves son medicina para el alma, y Pedro alzó la voz con claridad en Pentecostés",
            ref: "Proverbios 16:24",
            explica: "«Panal de miel son los dichos suaves; Suavidad al alma y medicina para los huesos», y Pedro alzó la voz y habló con claridad y con valor.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos para dar los anuncios del domingo, del primero al último.",
            pasos: [
              "Pedir los anuncios el jueves y elegir los tres más importantes",
              "Escribir para cada uno qué, cuándo y dónde, en una o dos frases",
              "Ensayar en voz alta con un reloj",
              "El domingo, llegar temprano y probar el micrófono",
              "Saludar y dar los tres anuncios mirando a la gente",
              "Terminar con una frase que invite y devolver el culto a tiempo",
            ],
            apoyo: "Los anuncios del culto se eligen, se escriben con qué, cuándo y dónde, se ensayan con un reloj y se dan con alegría",
            explica: "Primero se piden y se eligen los tres más importantes; después se escriben con qué, cuándo y dónde, y se ensayan con un reloj. El domingo se llega temprano, se dan mirando a la gente y se termina a tiempo.",
          },
          {
            consigna: "Este domingo das tres anuncios: el retiro, la cena y el bautismo. Ordena lo que haces, del primer paso al último.",
            pasos: [
              "El jueves, pides los anuncios y eliges el retiro, la cena y el bautismo",
              "Escribes de cada uno qué es, cuándo y dónde, en una o dos frases",
              "En casa, los dices en voz alta mirando el reloj",
              "El domingo llegas temprano y pruebas el micrófono",
              "Saludas, das los tres y dices dónde ver los demás",
              "Invitas con una frase y devuelves el culto a tiempo",
            ],
            apoyo: "Paso 5, saludar, dar los tres anuncios mirando a la gente y decir dónde ver los demás",
            explica: "Se eligen el jueves, se escriben con qué, cuándo y dónde, se ensayan con un reloj y, el domingo, se llega temprano, se dan mirando a la gente y se devuelve el culto a tiempo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Son anuncios preparados o improvisados? Lleva cada frase a su grupo.",
            grupos: ["Anuncios preparados", "Anuncios improvisados"],
            frases: [
              { texto: "Tres anuncios en dos minutos", grupo: 0 },
              { texto: "Se dicen la fecha, la hora y el lugar", grupo: 0 },
              { texto: "Se invita con alegría", grupo: 0 },
              { texto: "Diez anuncios en quince minutos", grupo: 1 },
              { texto: "Después les avisamos", grupo: 1 },
              { texto: "Se regaña a los que no vinieron la vez pasada", grupo: 1 },
            ],
            apoyo: "Preparados: tres anuncios en dos minutos. Improvisados: diez anuncios en quince minutos",
            explica: "Los anuncios preparados son pocos y breves, dicen la fecha, la hora y el lugar e invitan con alegría; los improvisados son muchos, dejan los datos para después y regañan a los que no vinieron.",
          },
          {
            consigna: "El domingo, ¿quién preparó los anuncios y quién los improvisó? Lleva cada frase a su grupo.",
            grupos: ["Los preparó", "Los improvisó"],
            frases: [
              { texto: "El retiro es el sábado a las 9, en el templo; ¡los esperamos!", grupo: 0 },
              { texto: "Termina a tiempo y dice dónde ver los demás anuncios", grupo: 0 },
              { texto: "Mira a la gente y no al papel", grupo: 0 },
              { texto: "El retiro es un día de estos; después les avisamos", grupo: 1 },
              { texto: "Lee los diez anuncios del boletín, uno por uno", grupo: 1 },
              { texto: "Ojalá esta vez vengan, no como en la reunión pasada", grupo: 1 },
            ],
            apoyo: "Preparados: se invita con alegría. Improvisados: se regaña a los que no vinieron la vez pasada",
            explica: "Quien preparó los anuncios da pocos, con la fecha, la hora y el lugar, mira a la gente, invita con alegría y termina a tiempo; quien improvisa deja los datos para después, lee todo y regaña.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "La presentación honra al invitado, pero la gloria es para Dios",
            situacion: "El domingo viene un predicador invitado, y el pastor te pide que lo presentes antes de su mensaje.",
            escenas: [
              {
                id: "e1",
                narra: "Es el sábado, y todavía no sabes bien cómo se pronuncia su apellido.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le preguntas cómo se pronuncia y lo practicas en voz alta.", valor: 2, explica: "Al presentar a un predicador invitado, se dice su nombre bien pronunciado." },
                  { texto: "Lo dices como te salga en el momento, porque nadie se fija en un apellido.", valor: 0, explica: "Se dice su nombre bien pronunciado: así se honra al invitado." },
                  { texto: "Evitas decir su apellido y lo presentas solo como el hermano.", valor: 1, explica: "Es mejor que equivocarse, pero se dice su nombre bien pronunciado." },
                ],
              },
              {
                id: "e2",
                narra: "Preparas lo que vas a decir.",
                pregunta: "¿Qué incluyes en la presentación?",
                opciones: [
                  { texto: "Su nombre, de dónde viene y por qué está con nosotros.", valor: 2, explica: "Se dice su nombre bien pronunciado, de dónde viene y por qué está con nosotros, en menos de un minuto." },
                  { texto: "Su vida entera, sus estudios y cada viaje, durante unos diez minutos.", valor: 0, explica: "La presentación dura menos de un minuto." },
                  { texto: "Solo su nombre, sin decir de dónde viene ni por qué está aquí.", valor: 1, explica: "El nombre está bien, pero falta de dónde viene y por qué está con nosotros." },
                ],
              },
              {
                id: "e3",
                narra: "Llega el momento y subes a presentarlo.",
                pregunta: "¿Cómo lo haces?",
                opciones: [
                  { texto: "Despacio, en voz alta, mirando a la gente, en menos de un minuto.", valor: 2, explica: "Hablar claro es hablar despacio, en voz alta, mirando a la gente y no al papel; y la presentación dura menos de un minuto." },
                  { texto: "Leyendo rápido tus notas, sin levantar la vista, para no equivocarte.", valor: 0, explica: "Se habla despacio, mirando a la gente y no al papel." },
                  { texto: "Contando chistes y jugando con el micrófono, para que todos se relajen.", valor: 0, explica: "Se cuida la voz y el cuerpo: no se juega con el micrófono, y se es breve." },
                ],
              },
              {
                id: "e4",
                narra: "Antes de darle el micrófono, quieres decir una última frase.",
                pregunta: "¿Qué dices?",
                opciones: [
                  { texto: "Que lo recibimos con gusto, y que la gloria es para Dios.", valor: 2, explica: "La presentación honra al invitado, pero la gloria es para Dios." },
                  { texto: "Que es el mejor predicador del país, y que nadie predica como él.", valor: 0, explica: "La presentación honra al invitado, pero la gloria es para Dios." },
                  { texto: "Que ojalá no se extienda mucho, porque ya es un poco tarde.", valor: 0, explica: "Se habla siguiendo la verdad en amor, y la presentación honra al invitado." },
                ],
              },
            ],
          },
          {
            apoyo: "Dar los anuncios, presentar a un predicador invitado o dirigir un evento también es comunicar",
            situacion: "Te piden dirigir la noche de alabanza de los jóvenes: dar la bienvenida, presentar a cada grupo y despedir a todos. Estás muy nervioso.",
            escenas: [
              {
                id: "e1",
                narra: "Faltan tres días, y los nervios no te dejan pensar.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Preparas qué vas a decir y en qué orden, con pocas notas, y oras.", valor: 2, explica: "Con preparación y con oración se puede hablar con claridad y con calidez." },
                  { texto: "Esperas hasta el día del evento, para ver qué te sale en el momento.", valor: 0, explica: "Preparar es saber qué se va a decir y en qué orden, con pocas notas." },
                  { texto: "Escribes todo lo que vas a decir, palabra por palabra, para leerlo.", valor: 1, explica: "Prepararte está bien, pero con pocas notas: se habla mirando a la gente y no al papel." },
                ],
              },
              {
                id: "e2",
                narra: "Empieza el evento y subes a la plataforma.",
                pregunta: "¿Cómo empiezas?",
                opciones: [
                  { texto: "Saludas, dices quién eres y de qué se trata la noche.", valor: 2, explica: "Empezar bien: saludar, decir quién eres y de qué vas a hablar." },
                  { texto: "Empiezas a leer la lista de grupos sin saludar, para ganar tiempo.", valor: 0, explica: "Se empieza bien: saludando y diciendo quién eres y de qué vas a hablar." },
                  { texto: "Pides perdón varias veces por los nervios antes de decir algo.", valor: 0, explica: "Empezar bien es saludar, decir quién eres y de qué vas a hablar; con preparación y con oración se puede hablar con claridad." },
                ],
              },
              {
                id: "e3",
                narra: "El tiempo se acaba y todavía te queda presentar al último grupo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo presentas en pocas palabras y terminas a tiempo.", valor: 2, explica: "Ser breve: decir lo importante y terminar a tiempo." },
                  { texto: "Cuentas una historia larga antes, aunque se pase la hora.", valor: 0, explica: "Ser breve es decir lo importante y terminar a tiempo." },
                  { texto: "Lo saltas sin decir nada, para terminar más temprano.", valor: 0, explica: "Lo importante se dice: se presenta en pocas palabras y se termina a tiempo." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "El hermano que da los anuncios te dice: Este domingo voy a regañar a los que no vinieron a la vigilia; la verdad es la verdad.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que diga la verdad con amor e invite con alegría a la próxima.", bien: true, explica: "Se habla siguiendo la verdad en amor, y en los anuncios se invita con alegría." },
              { texto: "Que tiene razón: si es la verdad, no importa la manera de decirla.", explica: "La verdad sin amor hiere: se habla siguiendo la verdad en amor." },
              { texto: "Que no diga nada de la vigilia, para no tener que hablar del tema.", explica: "No se trata de callar: se invita con alegría a la próxima." },
              { texto: "Que mejor elogie a todos, aunque la vigilia haya estado casi vacía.", explica: "El amor sin verdad engaña." },
            ],
            apoyo: "La verdad sin amor hiere, y el amor sin verdad engaña",
            ref: "Efesios 4:15",
            explica: "Pablo pide hablar «siguiendo la verdad en amor»: la verdad sin amor hiere, y el amor sin verdad engaña. Los anuncios invitan con alegría.",
          },
          {
            caso: "Una hermana que dará los anuncios te dice: Voy a decir que el campamento fue un éxito total, aunque fueron pocos; así nadie se desanima.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que diga la verdad con palabras suaves, sin engañar a nadie.", bien: true, explica: "Se habla siguiendo la verdad en amor: los dichos suaves son medicina, y el amor sin verdad engaña." },
              { texto: "Que está bien, porque un poco de exageración siempre anima a todos.", explica: "El amor sin verdad engaña." },
              { texto: "Que diga que fue un fracaso y que la culpa la tienen los que faltaron.", explica: "La verdad sin amor hiere; y en los anuncios se invita con alegría." },
              { texto: "Que regañe con cariño a los que no fueron al campamento.", explica: "En los anuncios se invita con alegría; no se regaña a los que no vinieron." },
            ],
            apoyo: "«Panal de miel son los dichos suaves; Suavidad al alma y medicina para los huesos»",
            ref: "Proverbios 16:24",
            explica: "La verdad se dice con amor y con dichos suaves, que son medicina para el alma: el amor sin verdad engaña, y la verdad sin amor hiere.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Se habla siguiendo la verdad en amor, los dichos suaves son medicina para el alma",
            ref: "Efesios 4:15",
            clave: {
              id: "pr-comunicaciones-4-5-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se habla con verdad y con amor? Usa Efesios 4:15 o Proverbios 16:24.",
              ideas: [
                { id: "verdad", peso: 50, texto: "Se habla siguiendo la verdad en amor: la verdad sin amor hiere, y el amor sin verdad engaña.", formas: ["verdad en amor", "verdad (con|y) amor", "con amor", "sin amor", "hiere*", "engan*"] },
                { id: "suaves", peso: 50, texto: "Los dichos suaves son medicina para el alma.", formas: ["dichos suaves", "palabras suaves", "suav*", "medicina", "panal de miel", "miel", "dulz*", "amabl*", "con calidez"] },
              ],
              errores: [
                { id: "sin-amor", texto: "La verdad sin amor hiere: se habla siguiendo la verdad en amor.", formas: ["verdad sin amor esta bien", "verdad sin amor es mejor", "no importa (como|manera|modo)", "da igual (como|manera)"], anula: "verdad" },
              ],
              modelo: "Se habla siguiendo la verdad en amor, como pide Pablo: la verdad sin amor hiere, y el amor sin verdad engaña. Los dichos suaves son como panal de miel, medicina para el alma.",
            },
          },
          {
            apoyo: "La verdad sin amor hiere, y el amor sin verdad engaña",
            ref: "Efesios 4:15",
            clave: {
              id: "pr-comunicaciones-4-5-a7-2",
              tipo: "corta",
              pregunta: "¿Por qué no basta con decir la verdad en los anuncios, y por qué tampoco basta con ser amable?",
              ideas: [
                { id: "hiere", peso: 50, texto: "Porque la verdad sin amor hiere.", formas: ["sin amor", "hiere*", "herir", "lastim*", "duele"] },
                { id: "engana", peso: 50, texto: "Y el amor sin verdad engaña.", formas: ["amor sin verdad", "sin verdad", "engan*", "mient*", "mentir*"] },
              ],
              modelo: "Porque la verdad sin amor hiere, y el amor sin verdad engaña. Por eso Pablo pide hablar siguiendo la verdad en amor, con dichos suaves que son medicina para el alma.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Comunicar en una crisis
    "comunicaciones-4-6": [
      {
        id: "a1",
        objetivo: 1,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En una crisis, ¿qué se hace antes de decir nada?", reverso: "Averiguar qué pasó de verdad.", apoyo: "Averiguar: qué pasó de verdad, antes de decir nada" },
              { frente: "¿Quién habla por la iglesia en una crisis?", reverso: "El pastor, o una sola persona que él elija.", apoyo: "Decidir quién habla: el pastor, o una sola persona que él elija, para que no haya muchas versiones" },
              { frente: "¿Con quién se habla primero en una crisis?", reverso: "Con los afectados, protegiendo su privacidad.", apoyo: "Cuidar a los afectados: hablar primero con ellos y proteger su privacidad" },
              { frente: "¿Qué alimenta el fuego de una contienda?", reverso: "El chisme.", apoyo: "El chisme alimenta el fuego" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pasa donde no hay chismoso?", reverso: "Cesa la contienda.", apoyo: "«Sin leña se apaga el fuego, Y donde no hay chismoso, cesa la contienda»" },
              { frente: "¿Qué quita la ira, según Proverbios 15:1?", reverso: "La blanda respuesta.", apoyo: "«La blanda respuesta quita la ira; Mas la palabra áspera hace subir el furor»" },
              { frente: "Si en una crisis hay abuso de un menor, ¿qué se hace?", reverso: "Se reporta a las autoridades, como pide la ley de Texas, y ningún delito se tapa.", apoyo: "Cumplir la ley: si hay abuso de un menor, se reporta a las autoridades, como pide la ley de Texas, y ningún delito se tapa" },
              { frente: "Después del primer mensaje a la iglesia, ¿qué sigue?", reverso: "Seguir informando: decir cuándo habrá más noticias, y cumplirlo.", apoyo: "Seguir informando: decir cuándo habrá más noticias, y cumplirlo" },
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
            consigna: "¿Qué hay que dejar, y qué hay que hablar con el prójimo? Toca las palabras que lo dicen.",
            texto: "[[desechando la mentira]], [[hablad verdad]] cada uno con su prójimo",
            apoyo: "En una crisis no se esconde la verdad, ni se inventa",
            ref: "Efesios 4:25",
            explica: "«desechando la mentira, hablad verdad cada uno con su prójimo»: en una crisis no se esconde la verdad, ni se inventa.",
          },
          {
            consigna: "¿Qué pasa donde no hay chismoso? Toca las palabras que lo dicen.",
            texto: "Sin leña se apaga el fuego, Y donde no hay chismoso, [[cesa la contienda]]",
            apoyo: "El chisme alimenta el fuego",
            ref: "Proverbios 26:20",
            explica: "«Sin leña se apaga el fuego, Y donde no hay chismoso, cesa la contienda»: el chisme alimenta el fuego, y sin él la contienda se apaga.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos para comunicar en una crisis como los presenta la lección, del primero al último.",
            pasos: [
              "Averiguar qué pasó de verdad, antes de decir nada",
              "Decidir quién habla: el pastor o una persona que él elija",
              "Cuidar a los afectados: hablar primero con ellos",
              "Decir la verdad a tiempo, con palabras sencillas",
              "Seguir informando: decir cuándo habrá más noticias",
            ],
            apoyo: "En una crisis, la iglesia averigua antes de hablar, decide una sola voz, cuida primero a los afectados, dice la verdad a tiempo sin esconder ni exagerar",
            explica: "Primero se averigua; después se decide una sola voz, se habla primero con los afectados, se dice la verdad a tiempo y se sigue informando.",
          },
          {
            consigna: "Corre por WhatsApp un rumor sobre alguien de la iglesia. Ordena lo que se hace, del primer paso al último.",
            pasos: [
              "No reenviarlo y avisarle enseguida al pastor",
              "Averiguar con los responsables qué pasó de verdad",
              "Hablar primero en privado con la persona afectada",
              "Que el pastor envíe a la iglesia un mensaje claro y breve",
              "Informar el resultado cuando esté listo, con la verdad",
            ],
            apoyo: "Paso 1, no reenviarlo ni responder con enojo, y avisarle enseguida al pastor",
            explica: "Primero no se reenvía y se avisa al pastor; después se averigua, se habla en privado con el afectado, el pastor envía un mensaje claro y breve y, al final, se informa el resultado.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre los pasos para comunicar en una crisis: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En una crisis, primero se averigua qué pasó de verdad, antes de decir nada.", verdad: true, explica: "El primer paso es averiguar qué pasó de verdad, antes de decir nada.", apoyo: "Averiguar: qué pasó de verdad, antes de decir nada" },
              { texto: "Conviene que cada líder cuente su versión, para que la iglesia escuche a todos.", verdad: false, explica: "Habla el pastor, o una sola persona que él elija, para que no haya muchas versiones.", apoyo: "Decidir quién habla: el pastor, o una sola persona que él elija, para que no haya muchas versiones" },
              { texto: "Si hay abuso de un menor, se reporta a las autoridades, como pide la ley de Texas.", verdad: true, explica: "Ningún delito se tapa: si hay abuso de un menor, se reporta a las autoridades, como pide la ley de Texas.", apoyo: "Cumplir la ley: si hay abuso de un menor, se reporta a las autoridades, como pide la ley de Texas, y ningún delito se tapa" },
            ],
          },
          {
            consigna: "Sobre cómo se dice la verdad en una crisis: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Para cuidar el buen nombre de la iglesia, un delito se puede tapar.", verdad: false, explica: "Ningún delito se tapa: si hay abuso de un menor, se reporta a las autoridades, como pide la ley de Texas.", apoyo: "Cumplir la ley: si hay abuso de un menor, se reporta a las autoridades, como pide la ley de Texas, y ningún delito se tapa" },
              { texto: "Se habla primero con los afectados y se protege su privacidad.", verdad: true, explica: "Cuidar a los afectados es hablar primero con ellos y proteger su privacidad.", apoyo: "Cuidar a los afectados: hablar primero con ellos y proteger su privacidad" },
              { texto: "Es mejor dar enseguida todos los datos, aunque después haya que corregirlos.", verdad: false, explica: "En una crisis, la prisa por hablar puede hacer daño: es mejor decir que se está averiguando y cuándo se informará.", apoyo: "Es mejor decir: estamos averiguando y les informaremos el jueves, que dar datos que después habrá que corregir" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ante un rumor, no lo reenvía, averigua, escucha a las partes y responde con calma",
            titulo: "Un mensaje sobre la salud de una hermana",
            relato: [
              "Eres quien maneja los grupos de WhatsApp de la iglesia. Corre un mensaje que dice que la hermana Marta, del equipo de alabanza, tiene una enfermedad grave.",
              "Varios hermanos ya lo reenviaron con oraciones y con detalles que nadie sabe de dónde salieron, y te preguntan qué pasa.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "No lo reenvío ni respondo con enojo, y le aviso enseguida al pastor.", bien: true, explica: "Paso 1: no reenviarlo ni responder con enojo, y avisarle enseguida al pastor." },
                  { texto: "Lo reenvío a los demás grupos de la iglesia, para que todos oren por ella.", explica: "Antes de reenviar, se pregunta si es verdad; y la privacidad de los afectados se protege." },
                  { texto: "Respondo en el grupo que es mentira, aunque todavía no lo sé.", explica: "Primero se averigua qué pasó de verdad, antes de decir nada." },
                ],
                apoyo: "Paso 1, no reenviarlo ni responder con enojo, y avisarle enseguida al pastor",
                explica: "Ante un rumor, no se reenvía ni se responde con enojo: se avisa enseguida al pastor.",
              },
              {
                tipo: "situacion",
                pregunta: "El pastor te pide ayuda. ¿Con quién se habla primero?",
                opciones: [
                  { texto: "Con la hermana Marta, en privado, cuidando su privacidad.", bien: true, explica: "Cuidar a los afectados: hablar primero con ellos y proteger su privacidad." },
                  { texto: "Con los que reenviaron el mensaje, para saber quién lo empezó.", explica: "Lo primero no es buscar culpables: se habla primero con la persona afectada." },
                  { texto: "Con toda la iglesia, en el culto, para aclarar el asunto de una vez.", explica: "Antes de hablarle a la iglesia se habla en privado con la afectada, y se protege su privacidad." },
                ],
                apoyo: "Cuidar a los afectados: hablar primero con ellos y proteger su privacidad",
                explica: "En una crisis se cuida primero a los afectados: se habla con ellos y se protege su privacidad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo debe ser el mensaje que el pastor envíe a la iglesia?",
                opciones: [
                  { texto: "Claro y breve: qué se sabe y cuándo se informará, sin dar detalles privados.", bien: true, explica: "Paso 4: un mensaje claro y breve: qué se sabe, qué se está revisando y cuándo se informará, sin dar detalles que no corresponden." },
                  { texto: "Largo, con todos los detalles de la salud de la hermana, para que no haya dudas.", explica: "Se dice la verdad sin dar detalles que no corresponden, y se protege la privacidad de los afectados." },
                  { texto: "Enojado con los que reenviaron, para que aprendan a no hablar de más.", explica: "«La blanda respuesta quita la ira; Mas la palabra áspera hace subir el furor»." },
                ],
                apoyo: "Paso 4, que el pastor le envíe a la iglesia un mensaje claro y breve: qué se sabe, qué se está revisando y cuándo se informará",
                explica: "La verdad se dice a tiempo, con palabras sencillas, sin esconder ni exagerar, y sin dar detalles que no corresponden.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, pedir con amor que no se reenvíen mensajes sin confirmar, porque donde no hay chismoso cesa la contienda",
                clave: {
                  id: "pr-comunicaciones-4-6-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué les pides a los hermanos sobre los mensajes que reenvían, y por qué?",
                  ideas: [
                    { id: "reenviar", peso: 50, negativa: true, texto: "Que no reenvíen mensajes sin confirmar: antes de reenviar, que pregunten si es verdad.", formas: ["no (reenvien|reenviar|reenvies|compartan|compartir|manden|mandar|pasen|pasar)", "sin confirmar", "antes de (reenviar|compartir|mandar)", "(preguntar|pregunten|confirmar|confirmen) si es verdad"] },
                    { id: "chisme", peso: 50, negativa: true, texto: "Porque donde no hay chismoso cesa la contienda: el chisme alimenta el fuego.", formas: ["chism*", "cesa la contienda", "contienda", "alimenta el fuego", "(apaga|apagar) el fuego", "sin lena"] },
                  ],
                  errores: [
                    { id: "reenviar-todo", texto: "Antes de reenviar se pregunta si es verdad: no se reenvían mensajes sin confirmar.", formas: ["que (reenvien|compartan|manden|pasen) (todo|todos|mensaje)", "reenvi* todo", "compart* todo"], anula: "reenviar" },
                  ],
                  modelo: "Les pido con amor que no reenvíen mensajes sin confirmar, porque donde no hay chismoso cesa la contienda: el chisme alimenta el fuego, y antes de reenviar hay que preguntar si es verdad.",
                },
              },
            ],
          },
          {
            apoyo: "Antes de reenviar, pregunto si es verdad",
            titulo: "¿Se va el pastor?",
            relato: [
              "Ayudas con los mensajes de la iglesia. Un hermano publica en el grupo de jóvenes que el pastor renunció y que se va de la ciudad.",
              "En una hora el mensaje ya está en varios grupos, y algunos responden con enojo contra los líderes.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con el mensaje?",
                opciones: [
                  { texto: "No lo reenvío ni discuto en el grupo, y le aviso al pastor.", bien: true, explica: "Ante un rumor: no reenviarlo ni responder con enojo, y avisarle enseguida al pastor." },
                  { texto: "Respondo en el grupo, con firmeza, a los que hablan contra los líderes.", explica: "La iglesia que comunica bien responde con calma, no con enojo en las redes." },
                  { texto: "Lo reenvío al grupo de líderes, para que todos se enteren pronto.", explica: "Antes de reenviar, se pregunta si es verdad: se avisa al pastor." },
                ],
                apoyo: "Bien: responde con calma. Mal: responde con enojo en las redes",
                explica: "Ante un rumor no se reenvía ni se responde con enojo: se avisa enseguida al pastor.",
              },
              {
                tipo: "situacion",
                pregunta: "Todavía no se sabe bien qué pasó. ¿Qué mensaje conviene que el pastor envíe hoy?",
                opciones: [
                  { texto: "Estamos averiguando lo que pasó, y les informaremos el jueves.", bien: true, explica: "Es mejor decir: estamos averiguando y les informaremos el jueves, que dar datos que después habrá que corregir." },
                  { texto: "Todo es mentira, y el que lo publicó va a tener que dar cuentas a todos.", explica: "En una crisis la prisa por hablar puede hacer daño: primero se averigua, y se responde con calma." },
                  { texto: "Mejor no decir nada por ahora, hasta que la gente se olvide.", explica: "En una crisis no se esconde la verdad: se dice cuándo habrá más noticias." },
                ],
                apoyo: "Es mejor decir: estamos averiguando y les informaremos el jueves, que dar datos que después habrá que corregir",
                explica: "Mientras se averigua, se dice qué se está haciendo y cuándo habrá más noticias.",
              },
              {
                tipo: "situacion",
                pregunta: "Llega el jueves. ¿Qué hace la iglesia?",
                opciones: [
                  { texto: "Informa lo que se sabe, con la verdad, como prometió.", bien: true, explica: "Seguir informando: decir cuándo habrá más noticias, y cumplirlo." },
                  { texto: "Lo deja para más adelante, porque el tema ya se calmó un poco.", explica: "Se dice cuándo habrá más noticias, y se cumple." },
                  { texto: "Deja que cada líder cuente en su grupo lo que sabe del asunto.", explica: "Habla una sola voz, con la verdad, para que no haya muchas versiones." },
                ],
                apoyo: "Seguir informando: decir cuándo habrá más noticias, y cumplirlo",
                explica: "La iglesia sigue informando: dice cuándo habrá más noticias, y lo cumple.",
              },
              {
                tipo: "explica",
                apoyo: "Decidir quién habla: el pastor, o una sola persona que él elija, para que no haya muchas versiones",
                clave: {
                  id: "pr-comunicaciones-4-6-a5-2",
                  tipo: "corta",
                  pregunta: "¿Por qué en una crisis habla una sola voz, y cómo debe ser ese mensaje?",
                  ideas: [
                    { id: "voz", peso: 50, texto: "Habla el pastor, o una sola persona que él elija, para que no haya muchas versiones.", formas: ["una sola voz", "una sola persona", "solo (el|un) pastor", "(el|al) pastor", "persona que (el|elija)", "(sola|unica) version", "una version"] },
                    { id: "mensaje", peso: 50, texto: "Un mensaje claro y breve, con la verdad, sin esconder ni exagerar, que diga cuándo habrá más noticias.", formas: ["claro y breve", "breve", "con la verdad", "dec* la verdad", "diga* la verdad", "sin esconder", "sin exagerar", "cuando habra", "mas noticias", "palabras sencillas"] },
                  ],
                  modelo: "Habla una sola voz, el pastor o una persona que él elija, para que no haya muchas versiones. El mensaje es claro y breve, con la verdad, sin esconder ni exagerar, y dice cuándo habrá más noticias.",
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
            caso: "Una hermana del grupo de oración te escribe: Me llegó que el hermano Tomás dejó a su esposa. ¿Lo comparto en el grupo para que oremos por ellos?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no lo comparta, y que primero se averigüe si es verdad.", bien: true, explica: "Antes de reenviar, se pregunta si es verdad; y a los afectados se les protege la privacidad." },
              { texto: "Que sí, porque pedir oración por ellos no le hace daño a nadie.", explica: "Ante un rumor no se reenvía: se averigua, y se protege la privacidad de los afectados." },
              { texto: "Que lo comparta, pero sin decir el nombre completo del hermano.", explica: "Sin el nombre, sigue siendo un rumor sin confirmar: donde no hay chismoso, cesa la contienda." },
              { texto: "Que se lo pregunte a otros hermanos, a ver si alguien sabe algo.", explica: "Preguntar a otros agranda el rumor: se avisa al pastor y se averigua con los responsables." },
            ],
            apoyo: "Antes de reenviar, pregunto si es verdad",
            explica: "Ante un rumor, la iglesia no lo reenvía: averigua, escucha a las partes y responde con calma. Antes de reenviar, se pregunta si es verdad.",
          },
          {
            caso: "Un hermano te escribe por WhatsApp: En el grupo dicen que el pastor va a cobrar por los bautismos. Ya les contesté a todos que son unos mentirosos.",
            pregunta: "¿Qué le dices?",
            opciones: [
              { texto: "Que no siga respondiendo con enojo y que avise al pastor.", bien: true, explica: "Ante un rumor no se responde con enojo y se avisa enseguida al pastor: «La blanda respuesta quita la ira»." },
              { texto: "Que siga, porque a los mentirosos hay que callarlos rápido.", explica: "«la palabra áspera hace subir el furor»: se responde con calma." },
              { texto: "Que reenvíe el rumor a otros grupos para desmentirlo allí también.", explica: "Ante un rumor, no se reenvía: se avisa al pastor y se averigua." },
              { texto: "Que publique su opinión en las redes, para que se sepa la verdad.", explica: "Habla una sola voz, y la iglesia que comunica bien responde con calma, no con enojo en las redes." },
            ],
            apoyo: "«La blanda respuesta quita la ira; Mas la palabra áspera hace subir el furor»",
            ref: "Proverbios 15:1",
            explica: "Ante un rumor, no se reenvía ni se responde con enojo: se avisa al pastor, porque la blanda respuesta quita la ira.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La Biblia manda desechar la mentira y hablar verdad, donde no hay chismoso cesa la contienda",
            ref: "Efesios 4:25",
            clave: {
              id: "pr-comunicaciones-4-6-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué la iglesia habla con verdad y frena el chisme en una crisis? Usa Efesios 4:25 o Proverbios 26:20.",
              ideas: [
                { id: "verdad", peso: 50, negativa: true, texto: "Porque la Biblia manda desechar la mentira y hablar verdad: en una crisis no se esconde la verdad, ni se inventa.", formas: ["desech* la mentira", "hablar verdad", "hablad verdad", "habla* verdad", "dec* la verdad", "(esconde|esconder|escondemos) la verdad", "sin mentir*"] },
                { id: "chisme", peso: 50, negativa: true, texto: "Porque el chisme alimenta el fuego, y donde no hay chismoso cesa la contienda.", formas: ["chism*", "cesa la contienda", "contienda", "alimenta el fuego", "(apaga|apagar) el fuego", "sin lena"] },
              ],
              errores: [
                { id: "ocultar", texto: "En una crisis no se esconde la verdad, ni se inventa.", formas: ["hay que esconder la verdad", "mejor esconder*", "mejor callar", "no (decir|digan|decimos|dice) la verdad"], anula: "verdad" },
              ],
              modelo: "Porque la Biblia manda desechar la mentira y hablar verdad con el prójimo: en una crisis no se esconde la verdad ni se inventa. Y el chisme alimenta el fuego: donde no hay chismoso, cesa la contienda.",
            },
          },
          {
            apoyo: "En una crisis no se esconde la verdad, ni se inventa",
            ref: "Proverbios 26:20",
            clave: {
              id: "pr-comunicaciones-4-6-a7-2",
              tipo: "corta",
              pregunta: "En una crisis, un líder propone no decir nada y dejar que la gente hable. ¿Qué le respondes con la Biblia?",
              ideas: [
                { id: "verdad", peso: 50, negativa: true, texto: "Que en una crisis no se esconde la verdad: hay que desechar la mentira y hablar verdad.", formas: ["desech* la mentira", "hablar verdad", "hablad verdad", "habla* verdad", "dec* la verdad", "(esconde|esconder|esconda|escondamos|escondemos) la verdad", "sin mentir*"] },
                { id: "chisme", peso: 50, negativa: true, texto: "Que el chisme alimenta el fuego: donde no hay chismoso, cesa la contienda.", formas: ["chism*", "cesa la contienda", "contienda", "alimenta el fuego", "(apaga|apagar) el fuego", "sin lena"] },
              ],
              errores: [
                { id: "callar", texto: "En una crisis no se esconde la verdad: se dice a tiempo, con una sola voz.", formas: ["mejor callar", "mejor no decir", "dejar que (gente|hablen)", "que hablen"], anula: "verdad" },
              ],
              modelo: "Le respondo que en una crisis no se esconde la verdad: la Biblia manda desechar la mentira y hablar verdad con el prójimo. Si la gente habla sin saber, el chisme alimenta el fuego; donde no hay chismoso, cesa la contienda.",
            },
          },
        ],
      },
    ],
  },
};
