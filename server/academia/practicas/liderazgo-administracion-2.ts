/**
 * Las prácticas de la materia `liderazgo-administracion-2` (especialidad Liderazgo y administración): finanzas y
 * transparencia. Hechas solo con lo que dice cada lección (server/academia/contenido/liderazgo-administracion-2.ts), con
 * la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien maneja o supervisa el dinero de un ministerio: contar la ofrenda, armar el presupuesto,
 * preparar informes y constancias, y armar el paquete del pastor. Lo tributario y lo legal se preguntan solo con las
 * palabras de la lección (el reconocimiento escrito para una donación de 250 dólares o más de la Publicación 1771, el
 * Formulario 990 que las iglesias no presentan, la asignación para vivienda de la sección 107, el Seguro Social del
 * ministro por cuenta propia, el plan de reembolsos, los 4 años de los registros de la nómina y la Publicación 517), sin
 * plazos, cantidades ni trámites que la lección no da; «antes del 31 de enero» va como lo dice la lección (muchas
 * iglesias, y el ejemplo resuelto), no como una regla del IRS. En los casos no se usa «ministra»: quién puede ejercer
 * cada cargo es un punto de la declaración de fe por confirmar. No repite los casos de Administración y gobierno de la
 * iglesia (el tesorero que cuenta solo en su casa, el salón de los niños), ni el dinero que falta del Seminario de
 * liderazgo ministerial, ni las actividades de Mayordomía cristiana.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_LIDERAZGO_ADMINISTRACION_2: PracticasMateria = {
  materia: "liderazgo-administracion-2",
  mision: {
    titulo: "Las cuentas claras de la iglesia",
    intro:
      "El consejo de tu iglesia te pidió que ordenes sus finanzas durante un año. Nunca ha tenido reglas escritas para el dinero, el presupuesto se improvisa, la ofrenda la cuenta quien esté libre, los hermanos piden sus constancias y nadie les responde, la iglesia casi no recibe informes y al pastor se le da cada mes lo que sobra. Vas a escribir la política financiera, armar el presupuesto, organizar el conteo del domingo, preparar los estados anuales de donaciones, presentar el informe del trimestre y armar el paquete del pastor. Repasa las seis lecciones para tener listo cada paso.",
    cierre:
      "Ya sabes manejar el dinero de Dios a la luz: con una política escrita, un presupuesto real que se compara cada mes, dos personas que cuentan y firman, ofrendas que se usan para lo que se dieron y constancias a tiempo, informes claros con una revisión cada año y un sostén digno y ordenado para el pastor. Lo que es de Dios se maneja a la luz.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El dinero de Dios en manos de la iglesia
    "liderazgo-administracion-2-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Al llevar la ofrenda a Jerusalén, ¿cómo procuraba Pablo hacer las cosas?", reverso: "Honradamente, delante del Señor y también delante de los hombres.", apoyo: "procuraba hacer las cosas honradamente delante del Señor y de los hombres" },
              { frente: "¿De quién es el dinero de la iglesia?", reverso: "De Dios, confiado a la iglesia: no es de quien lo maneja.", apoyo: "El dinero de la iglesia no es de quien lo maneja: es de Dios, confiado a la iglesia" },
              { frente: "Aunque nadie haya robado nada, ¿a qué le abre la puerta el desorden?", reverso: "Al chisme y a la desconfianza.", apoyo: "Aunque nadie haya robado nada, el desorden abre la puerta al chisme y a la desconfianza" },
              { frente: "¿Qué protegen las finanzas claras?", reverso: "El testimonio de la iglesia y a los hermanos que sirven con el dinero.", apoyo: "Las finanzas claras protegen el testimonio de la iglesia y a los hermanos que sirven con el dinero" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según 1 Corintios 4:2, ¿qué se requiere de los administradores?", reverso: "«que cada uno sea hallado fiel».", apoyo: "«Ahora bien, se requiere de los administradores, que cada uno sea hallado fiel»" },
              { frente: "Según Jesús, ¿quién es fiel también en lo más?", reverso: "«El que es fiel en lo muy poco».", apoyo: "Jesús enseñó: «El que es fiel en lo muy poco, también en lo más es fiel»" },
              { frente: "¿Qué daña mucho a una iglesia, aunque nadie haya robado nada?", reverso: "Una sospecha sobre el dinero.", apoyo: "Pocas cosas dañan tanto a una iglesia como una sospecha sobre el dinero" },
              { frente: "¿Cómo se maneja lo que es de Dios?", reverso: "A la luz.", apoyo: "Lo que es de Dios se maneja a la luz" },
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
            consigna: "Pablo cuidaba la ofrenda abundante que llevaba a Jerusalén. ¿Delante de quiénes procuraba hacer las cosas honradamente? Toca las palabras que lo dicen.",
            texto: "procurando hacer las cosas honradamente, no sólo [[delante del Señor]] sino también [[delante de los hombres]]",
            apoyo: "procuraba hacer las cosas honradamente delante del Señor y de los hombres",
            ref: "2 Corintios 8:21",
            explica: "Pablo procuraba hacer las cosas honradamente «no sólo delante del Señor sino también delante de los hombres». Por eso la iglesia maneja el dinero a la luz: lo que es de Dios se maneja a la luz.",
          },
          {
            consigna: "Pablo dijo lo que se pide a los que administran lo que es de Dios. ¿Qué se requiere de cada uno? Toca las palabras que lo dicen.",
            texto: "se requiere de los administradores, que cada uno sea [[hallado fiel]]",
            apoyo: "a los administradores se les pide fidelidad",
            ref: "1 Corintios 4:2",
            explica: "«se requiere de los administradores, que cada uno sea hallado fiel». El dinero de la iglesia no es de quien lo maneja: es de Dios, confiado a la iglesia, y se maneja con fidelidad y a la luz.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada principio de las finanzas de una iglesia con lo que enseña la lección.",
            pares: [
              ["La mayordomía", "El dinero es de Dios, y la iglesia lo administra para su obra"],
              ["El propósito", "Cada ofrenda se usa para lo que se dio"],
              ["Los controles", "Ninguna persona maneja sola el dinero de principio a fin"],
              ["La rendición de cuentas", "Informes claros al consejo y a la iglesia, y una revisión cada año"],
              ["La transparencia sin exponer a nadie", "Se informan los números, no lo que da cada hermano"],
            ],
            apoyo: "Las finanzas de una iglesia se rigen por la mayordomía, el propósito de cada ofrenda, el presupuesto, los controles, la rendición de cuentas y una transparencia que informa los números sin exponer a nadie",
            explica: "La mayordomía dice que el dinero es de Dios; el propósito, que cada ofrenda se usa para lo que se dio; los controles, que nadie maneja solo el dinero de principio a fin; la rendición de cuentas pide informes claros y una revisión cada año; y la transparencia informa los números sin exponer a nadie.",
          },
          {
            consigna: "¿Qué principio se cumple en cada ejemplo? Une cada uno con su principio.",
            pares: [
              ["La ofrenda para las misiones va a las misiones", "El propósito"],
              ["El consejo planea los gastos del año antes de gastar", "El presupuesto"],
              ["Una persona cuenta, otra registra y otra deposita", "Los controles"],
              ["El informe dice cuánto entró, pero no quién dio cuánto", "La transparencia sin exponer a nadie"],
              ["Se recuerda que el dinero es de Dios, no del tesorero", "La mayordomía"],
            ],
            apoyo: "El propósito: cada ofrenda se usa para lo que se dio; lo designado para las misiones va a las misiones",
            explica: "Que la ofrenda de misiones vaya a las misiones es el propósito; planear antes de gastar es el presupuesto; repartir las tareas para que nadie maneje solo el dinero son los controles; informar los números sin decir lo que da cada uno es la transparencia; y recordar que el dinero es de Dios es la mayordomía.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Son unas finanzas claras o unas finanzas oscuras? Lleva cada frase a su grupo.",
            grupos: ["Finanzas claras", "Finanzas oscuras"],
            frases: [
              { texto: "Dos personas cuentan la ofrenda y la firman", grupo: 0 },
              { texto: "Cada gasto tiene su comprobante", grupo: 0 },
              { texto: "La iglesia recibe un informe cada trimestre", grupo: 0 },
              { texto: "Las cuentas tienen una revisión cada año", grupo: 0 },
              { texto: "El tesorero cuenta la ofrenda solo en su casa", grupo: 1 },
              { texto: "Se paga en efectivo sin recibo", grupo: 1 },
              { texto: "Nadie sabe cuánto hay ni en qué se gasta", grupo: 1 },
            ],
            apoyo: "Claras: dos personas cuentan la ofrenda y la firman. Oscuras: el tesorero la cuenta solo en su casa",
            explica: "En unas finanzas claras, dos personas cuentan y firman, cada gasto tiene su comprobante y la iglesia recibe informes; en unas oscuras, una persona cuenta sola en su casa, se paga sin recibo y nadie sabe cuánto hay ni en qué se gasta.",
          },
          {
            consigna: "¿Es una costumbre de unas finanzas claras o de unas oscuras? Lleva cada frase a su grupo.",
            grupos: ["Finanzas claras", "Finanzas oscuras"],
            frases: [
              { texto: "Los dos contadores firman la hoja con los totales", grupo: 0 },
              { texto: "El ministerio de jóvenes guarda la factura de la pizza", grupo: 0 },
              { texto: "En la reunión se muestra cuánto entró y cuánto se gastó", grupo: 0 },
              { texto: "Cada mes, el consejo recibe un informe claro", grupo: 0 },
              { texto: "El tesorero se lleva las bolsas a su casa para contarlas", grupo: 1 },
              { texto: "Al plomero se le paga en efectivo y nadie pide recibo", grupo: 1 },
              { texto: "Nadie sabe decir cuánto dinero tiene la iglesia", grupo: 1 },
            ],
            apoyo: "Claras: cada gasto tiene su comprobante. Oscuras: se paga en efectivo sin recibo",
            explica: "Firmar la hoja del conteo, guardar cada factura e informar cuánto entró y en qué se gastó son finanzas claras; contar solo en casa, pagar en efectivo sin recibo y no saber cuánto hay son finanzas oscuras.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos para escribir la política financiera de la iglesia, como los presenta la lección.",
            pasos: [
              "Escribir el propósito: administrar con fidelidad las ofrendas",
              "Decir quiénes manejan el dinero y qué hace cada uno",
              "Fijar las reglas del conteo, del depósito, de los pagos y de los comprobantes",
              "Poner los límites: cuánto aprueba el tesorero, el pastor y el consejo",
              "Fijar los informes: al consejo, a la iglesia y una revisión al año",
              "Aprobarla en el consejo, firmarla, entregarla y revisarla cada año",
            ],
            apoyo: "La política financiera escribe quién hace qué, las reglas, los límites y los informes",
            explica: "Primero se escribe el propósito; después se dice quién hace qué, se fijan las reglas, se ponen los límites y se fijan los informes; al final, el consejo la aprueba, se firma, se entrega a los que sirven con el dinero y se revisa cada año.",
          },
          {
            consigna: "La iglesia nunca ha tenido reglas escritas para el dinero. Ordena lo que hace el equipo que prepara la política, como lo presenta la lección.",
            pasos: [
              "Escriben: administraremos con fidelidad las ofrendas para la obra de Dios",
              "Anotan quiénes cuentan, quién registra, quién deposita y quiénes firman",
              "Fijan cómo se cuenta, cómo se deposita y cómo se paga, con comprobante",
              "Ponen cuánto aprueba el tesorero, cuánto el pastor y desde cuánto el consejo",
              "Fijan un informe al consejo cada mes y a la iglesia cada trimestre",
              "El consejo la aprueba y la entregan firmada a los que sirven con el dinero",
            ],
            apoyo: "El consejo le pide al tesorero y a otros dos hermanos que preparen una política financiera de dos páginas",
            explica: "El equipo empieza por el propósito, sigue con quién hace qué, las reglas, los límites y los informes, y termina cuando el consejo la aprueba y se entrega firmada a los que sirven con el dinero.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un diácono te dice: Ya escribimos la política financiera, pero la guardamos en un cajón; total, todos sabemos cómo se hace.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que el consejo la apruebe y la firme, que se entregue a los que sirven y se revise cada año.", bien: true, explica: "Es el paso 6: aprobarla en el consejo, firmarla, entregarla a los que sirven con el dinero y revisarla cada año." },
              { texto: "Que está bien así: si todos saben cómo se hace, no hace falta entregársela a ningún hermano.", explica: "Una política que nadie recibe no guía a nadie: se entrega a los que sirven con el dinero." },
              { texto: "Que la lea solo el tesorero, porque es el único que de verdad maneja el dinero de la iglesia.", explica: "La política es para todos los que sirven con el dinero: los que cuentan, el que registra, el que deposita y los que firman." },
              { texto: "Que la publiquen junto con la lista de lo que dio cada hermano, para que haya transparencia.", explica: "La transparencia no expone a nadie: se informan los números, no lo que da cada hermano." },
            ],
            apoyo: "Paso 6, aprobarla en el consejo, firmarla, entregarla a los que sirven con el dinero y revisarla cada año",
            explica: "La política se aprueba en el consejo, se firma, se entrega a los que sirven con el dinero y se revisa cada año.",
          },
          {
            caso: "El tesorero te dice: El pastor me pidió pagar hoy una compra grande para el templo. ¿Cuánto puedo aprobar yo solo?",
            pregunta: "¿Qué le respondes, según la política financiera?",
            opciones: [
              { texto: "Que mire los límites escritos: cuánto aprueba él, cuánto el pastor y desde cuánto el consejo.", bien: true, explica: "Es el paso 4 de la política: poner los límites; cuánto puede aprobar el tesorero, cuánto el pastor y desde cuánto decide el consejo." },
              { texto: "Que pague todo lo que el pastor le pida, porque el pastor puede aprobar cualquier cantidad que quiera.", explica: "La política pone límites también al pastor: desde cierta cantidad decide el consejo." },
              { texto: "Que pague y lo cuente después, porque con un buen comprobante cualquier gasto ya queda bien hecho.", explica: "El comprobante hace falta, pero no reemplaza los límites: desde cierta cantidad decide el consejo." },
              { texto: "Que decida él según lo que haya en la cuenta, porque el tesorero es el que conoce mejor los números.", explica: "Nadie decide sin límites: la política dice cuánto puede aprobar el tesorero, cuánto el pastor y desde cuánto decide el consejo." },
            ],
            apoyo: "Paso 4, poner los límites: cuánto puede aprobar el tesorero, cuánto el pastor y desde cuánto decide el consejo",
            explica: "La política financiera pone los límites: cuánto puede aprobar el tesorero, cuánto el pastor y desde cuánto decide el consejo.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "procuraba hacer las cosas honradamente delante del Señor y de los hombres",
            ref: "2 Corintios 8:20-21",
            clave: {
              id: "pr-liderazgo-administracion-2-1-a7-1",
              tipo: "corta",
              pregunta: "Según 2 Corintios 8:20-21, ¿por qué la iglesia maneja su dinero con transparencia?",
              ideas: [
                { id: "censura", peso: 30, negativa: true, texto: "Pablo cuidaba la ofrenda para que nadie los censurara.", formas: ["censur*", "nadie critic*", "nadie (los|nos|lo|le|les|pudiera|pueda|pudiese) (critic*|acus*|reproch*)", "(hable|hablen|hablara|hablaran) mal", "sin (critica*|reproche*|sospecha*)", "evit* (las|la|toda|cualquier) (critica*|sospecha*|chisme*)", "evit* que (los|nos|lo|le|les) (critic*|acus*)"] },
                { id: "honradez", peso: 40, texto: "Procuraba hacer las cosas honradamente, delante del Señor y delante de los hombres.", formas: ["honrad*", "honest*", "delante del senor", "delante de dios", "delante de los hombres", "ante (dios|el|los) (senor|hombres|demas)", "ante dios", "ante los hombres", "a la vista de (todos|dios|los hombres)"] },
                { id: "testimonio", peso: 30, texto: "Las finanzas claras protegen el testimonio de la iglesia y a los que sirven con el dinero.", formas: ["testimonio", "proteg*", "confianza", "buen nombre", "a la luz"] },
              ],
              modelo: "Porque Pablo cuidaba la ofrenda para que nadie los censurara, y procuraba hacer las cosas honradamente, no solo delante del Señor sino también delante de los hombres. Las finanzas claras protegen el testimonio de la iglesia y a los que sirven con el dinero.",
            },
          },
          {
            apoyo: "Lo que es de Dios se maneja a la luz",
            ref: "1 Corintios 4:2",
            clave: {
              id: "pr-liderazgo-administracion-2-1-a7-2",
              tipo: "corta",
              pregunta: "Un tesorero te dice: El dinero de la iglesia es asunto mío, y a nadie le tengo que mostrar las cuentas. ¿Qué le explicas con lo que enseña la lección?",
              ideas: [
                { id: "dios", peso: 40, texto: "El dinero de la iglesia no es de quien lo maneja: es de Dios, confiado a la iglesia.", formas: ["es de dios", "dinero de dios", "lo que es de dios", "pertenece a dios", "sino (a|de) dios", "(confiado|confiada|confio|confia) a la iglesia", "dios (lo|se) confio", "no es (suyo|tuyo|de usted|del tesorero)", "no es de quien lo maneja"] },
                { id: "fiel", peso: 30, texto: "A los administradores se les pide fidelidad: que cada uno sea hallado fiel.", formas: ["fiel", "fieles", "fidelidad", "hallado fiel"] },
                { id: "luz", peso: 30, texto: "Lo que es de Dios se maneja a la luz, con cuentas claras delante de los hombres.", formas: ["a la luz", "transparen*", "cuentas claras", "finanzas claras", "delante de los hombres", "rend* cuentas", "rinde cuentas", "inform*", "honrad*"] },
              ],
              errores: [
                { id: "suyo", texto: "El dinero de la iglesia no es de quien lo maneja: es de Dios, confiado a la iglesia.", formas: ["el dinero es suyo", "es asunto suyo", "es asunto del tesorero"], anula: "dios" },
              ],
              modelo: "Le explico que el dinero de la iglesia no es de quien lo maneja: es de Dios, confiado a la iglesia. A los administradores se les pide que cada uno sea hallado fiel, y lo que es de Dios se maneja a la luz, con cuentas claras.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. El presupuesto
    "liderazgo-administracion-2-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En Lucas 14:28, ¿qué hace antes de empezar el que quiere edificar una torre?", reverso: "Se sienta primero y calcula los gastos.", apoyo: "El que edifica se sienta primero y calcula los gastos" },
              { frente: "¿A dónde tienden los planes del diligente?", reverso: "A la abundancia.", apoyo: "los planes del diligente tienden a la abundancia" },
              { frente: "¿Cómo termina una iglesia que gasta más de lo que entra?", reverso: "Atada a sus deudas.", apoyo: "Una iglesia que gasta más de lo que entra termina atada a sus deudas" },
              { frente: "Sin presupuesto, ¿en qué gasta la iglesia?", reverso: "En lo que se pide primero, y se queda sin dinero para lo importante.", apoyo: "Sin presupuesto, la iglesia gasta en lo que se pide primero y se queda sin dinero para lo importante" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Proverbios 21:5, ¿a dónde va el que se apresura alocadamente?", reverso: "«de cierto va a la pobreza».", apoyo: "«Los pensamientos del diligente ciertamente tienden a la abundancia; Mas todo el que se apresura alocadamente, de cierto va a la pobreza»" },
              { frente: "Con presupuesto, ¿qué decide el consejo de antemano, con oración?", reverso: "Cómo servirá el dinero a la misión del año.", apoyo: "Con presupuesto, el consejo decide de antemano, con oración, cómo servirá el dinero a la misión del año" },
              { frente: "¿Qué es también planear el dinero?", reverso: "Un acto de fe.", apoyo: "Planear el dinero también es un acto de fe" },
              { frente: "¿Para qué calcula los gastos el que quiere edificar una torre?", reverso: "Para ver si tiene lo que necesita para acabarla.", apoyo: "a ver si tiene lo que necesita para acabarla" },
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
            consigna: "Completa por qué la iglesia planea su dinero antes de gastarlo.",
            texto: "Con presupuesto, el consejo decide de [[antemano]], con [[oración]], cómo servirá el dinero a la [[misión]] del año.",
            distractores: ["repente", "prisa", "deuda"],
            errores: {
              repente: "El consejo decide de antemano: el dinero se planea antes de gastarlo.",
              prisa: "Se decide con oración; el que se apresura alocadamente va a la pobreza.",
              deuda: "El presupuesto decide cómo servirá el dinero a la misión del año.",
            },
            apoyo: "Con presupuesto, el consejo decide de antemano, con oración, cómo servirá el dinero a la misión del año",
            explica: "Con presupuesto, el consejo decide de antemano, con oración, cómo servirá el dinero a la misión del año; sin presupuesto, la iglesia gasta en lo que se pide primero.",
          },
          {
            consigna: "Completa lo que enseña la lección sobre calcular los gastos y sobre las deudas.",
            texto: "El que edifica se sienta primero y [[calcula]] los gastos, y una iglesia que gasta más de lo que entra termina [[atada]] a sus [[deudas]].",
            distractores: ["olvida", "ajena", "ofrendas"],
            errores: {
              olvida: "El que edifica se sienta primero y calcula los gastos.",
              ajena: "Una iglesia que gasta más de lo que entra termina atada a sus deudas.",
              ofrendas: "Termina atada a sus deudas: el que toma prestado es siervo del que presta.",
            },
            apoyo: "Una iglesia que gasta más de lo que entra termina atada a sus deudas",
            ref: "Lucas 14:28",
            explica: "El que edifica se sienta primero y calcula los gastos; y una iglesia que gasta más de lo que entra termina atada a sus deudas, porque «el que toma prestado es siervo del que presta».",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada partida del presupuesto con el lugar de donde sale su número.",
            pares: [
              ["Los ingresos", "Lo que entró en los últimos doce meses"],
              ["Los gastos fijos", "Las facturas y los contratos del año"],
              ["Los ministerios", "El plan del año de cada uno"],
              ["Las misiones y la ayuda", "Lo que el consejo aparta desde el principio"],
              ["La reserva", "Una parte de cada mes, poco a poco"],
            ],
            apoyo: "Lo que entró en los últimos doce meses",
            explica: "Los ingresos salen de lo que entró en los últimos doce meses; los gastos fijos, de las facturas y los contratos del año; los ministerios, del plan del año de cada uno; las misiones y la ayuda, de lo que el consejo aparta desde el principio; y la reserva, de una parte de cada mes.",
          },
          {
            consigna: "¿En qué partida del presupuesto va cada cosa? Une cada una con su partida.",
            pares: [
              ["Los diezmos y las ofrendas del año", "Los ingresos"],
              ["El alquiler del local y la luz", "Los gastos fijos"],
              ["Los materiales de la clase de niños", "Los ministerios"],
              ["El sostén de un misionero", "Las misiones y la ayuda"],
              ["Lo que se guarda por si se rompe el techo", "La reserva"],
            ],
            apoyo: "Los gastos fijos: el alquiler o la hipoteca, la luz, el agua, el seguro y los salarios",
            explica: "Los diezmos y las ofrendas son los ingresos; el alquiler y la luz, gastos fijos; los materiales de niños, de los ministerios; el sostén de un misionero, de las misiones y la ayuda; y lo que se guarda para una emergencia, de la reserva.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos para armar el presupuesto del año, como los presenta la lección.",
            pasos: [
              "Orar juntos y repasar el plan del año de la iglesia y de cada ministerio",
              "Calcular los ingresos con lo que entró, sin inflarlos",
              "Poner primero los gastos fijos, y después las misiones y la ayuda",
              "Repartir lo que queda entre los ministerios y apartar para la reserva",
              "Si los gastos pasan de los ingresos, recortar o posponer",
              "Aprobarlo, informarlo a la iglesia y compararlo cada mes con lo gastado",
            ],
            apoyo: "Paso 6, aprobarlo según los estatutos, informarlo a la iglesia y compararlo cada mes con lo gastado de verdad",
            explica: "Primero se ora y se repasa el plan del año; después se calculan los ingresos, se ponen los gastos fijos, las misiones y la ayuda, se reparte lo que queda y se aparta la reserva; si no alcanza, se recorta o se pospone; al final se aprueba, se informa y se compara cada mes.",
          },
          {
            consigna: "En los últimos doce meses entraron 120,000 dólares. Ordena lo que hace el consejo para el presupuesto del año que viene, del primer paso al último.",
            pasos: [
              "Ora y repasa los planes del año de cada ministerio",
              "Calcula unos 120,000 dólares de ingresos, sin inflarlos",
              "Pone primero el local, la luz, el seguro y los salarios",
              "Aparta la parte de las misiones y de la ayuda a los necesitados",
              "Reparte lo que queda entre los ministerios y guarda una reserva",
              "Lo aprueba según los estatutos y lo compara cada mes con lo gastado",
            ],
            apoyo: "Paso 2, calcular los ingresos con lo que entró: unos 120,000 dólares, sin inflarlos",
            explica: "El consejo ora, calcula los ingresos con lo que entró, pone primero los gastos fijos, aparta las misiones y la ayuda, reparte lo que queda y guarda una reserva; al final lo aprueba según los estatutos y lo compara cada mes con lo gastado.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Si las ofrendas bajan a mitad de año, el consejo no espera a diciembre: revisa el presupuesto, pospone lo que puede esperar, protege lo esencial y lo informa con claridad a la iglesia",
            ref: "Proverbios 21:5",
            situacion: "Eres el tesorero de la iglesia. En junio, al comparar el presupuesto con lo gastado, ves que las ofrendas han bajado y que no alcanzarán para todo lo planeado.",
            escenas: [
              {
                id: "e1",
                narra: "Es la reunión del consejo de junio. Un hermano propone esperar a diciembre para ver cómo termina el año.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Revisar ya el presupuesto, sin esperar a diciembre.", valor: 2, explica: "Si las ofrendas bajan a mitad de año, el consejo no espera a diciembre: revisa el presupuesto.", siguiente: "e2" },
                  { texto: "Esperar a diciembre, porque seguro las ofrendas van a subir.", valor: 0, explica: "Un presupuesto de deseos se mira en diciembre, cuando ya no hay remedio.", siguiente: "e1b" },
                  { texto: "Revisarlo en septiembre, cuando haya más datos del año.", valor: 1, explica: "Es mejor que esperar a diciembre, pero el consejo no espera: revisa el presupuesto en cuanto ve que las ofrendas bajan.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "En septiembre la cuenta está casi vacía, y todavía faltan varios gastos fijos del año.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Propones revisar hoy el presupuesto y posponer lo que puede esperar.", valor: 2, explica: "El consejo revisa el presupuesto y pospone lo que puede esperar: mientras más se tarda, menos remedio hay.", siguiente: "e2" },
                  { texto: "Propones pedir un préstamo al banco para seguir gastando todo como estaba planeado.", valor: 0, explica: "Si los gastos pasan de los ingresos, se recorta o se pospone, en vez de presupuestar con deudas: el que toma prestado es siervo del que presta.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El consejo revisa el presupuesto. Ahora hay que decidir qué se recorta.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Posponer lo que puede esperar y proteger lo esencial.", valor: 2, explica: "Es lo que hace el consejo: pospone lo que puede esperar y protege lo esencial." },
                  { texto: "Posponer todos los planes de los ministerios, sin ver qué es esencial.", valor: 1, explica: "Posponer está bien, pero el consejo protege lo esencial y pospone solo lo que puede esperar." },
                  { texto: "Seguir gastando igual y cubrir lo que falte con la tarjeta de crédito.", valor: 0, explica: "Si los gastos pasan de los ingresos, se recorta o se pospone, en vez de presupuestar con deudas." },
                ],
              },
              {
                id: "e3",
                narra: "El presupuesto ya está ajustado. Falta decidir qué se le dice a la iglesia.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo informas con claridad a la iglesia.", valor: 2, explica: "El consejo no lo esconde: lo informa con claridad a la iglesia." },
                  { texto: "No dices nada, para que nadie se preocupe por el dinero.", valor: 0, explica: "El presupuesto se informa a la iglesia, y si se ajusta, el consejo lo informa con claridad." },
                  { texto: "Se lo cuentas solo a los líderes de cada ministerio.", valor: 1, explica: "Los líderes necesitan saberlo, pero el consejo lo informa con claridad a toda la iglesia." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 5, si los gastos pasan de los ingresos, recortar o posponer, en vez de presupuestar con deudas",
            ref: "Proverbios 22:7",
            situacion: "Sirves en el consejo de una iglesia. En agosto, la comparación de cada mes muestra que lo que entra ya no alcanza para todo lo presupuestado.",
            escenas: [
              {
                id: "e1",
                narra: "Un hermano del consejo dice: Pidamos un préstamo y sigamos con todo lo planeado.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que se recorte o se posponga, en vez de gastar con deudas.", valor: 2, explica: "Si los gastos pasan de los ingresos, se recorta o se pospone, en vez de presupuestar con deudas: el que toma prestado es siervo del que presta.", siguiente: "e2" },
                  { texto: "Que sí, porque con un préstamo el presupuesto ya queda resuelto.", valor: 0, explica: "Una iglesia que gasta más de lo que entra termina atada a sus deudas.", siguiente: "e1b" },
                  { texto: "Que mejor usen toda la reserva y no cambien nada del presupuesto.", valor: 1, explica: "No toma deudas, pero la reserva es para las emergencias: cuando las ofrendas bajan, el consejo revisa el presupuesto y pospone lo que puede esperar.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Tres meses después, hay que pagar el préstamo cada mes, y las ofrendas siguen bajas.",
                pregunta: "¿Qué propones ahora?",
                opciones: [
                  { texto: "Revisar el presupuesto, posponer lo que puede esperar y no pedir más.", valor: 2, explica: "El consejo revisa el presupuesto y pospone lo que puede esperar, en vez de presupuestar con más deudas.", siguiente: "e2" },
                  { texto: "Pedir un segundo préstamo para poder pagar el primero sin recortar nada.", valor: 0, explica: "El que toma prestado es siervo del que presta: una iglesia que gasta más de lo que entra termina atada a sus deudas.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Al revisar el presupuesto, hay que escoger qué se pospone.",
                pregunta: "¿Qué se pospone?",
                opciones: [
                  { texto: "Lo que puede esperar, como pintar el salón; lo esencial se protege.", valor: 2, explica: "El consejo pospone lo que puede esperar y protege lo esencial." },
                  { texto: "La luz, el agua y el seguro, para que los ministerios sigan igual que antes.", valor: 0, explica: "Los gastos fijos van primero en el presupuesto: se pospone lo que puede esperar y se protege lo esencial." },
                  { texto: "Un poco de cada partida por igual, sin mirar qué puede esperar y qué no.", valor: 1, explica: "Recortar puede hacer falta, pero el consejo pospone lo que puede esperar y protege lo esencial." },
                ],
              },
              {
                id: "e3",
                narra: "En la reunión de la iglesia, varios preguntan por qué se pospuso la pintura del salón.",
                pregunta: "¿Cómo lo informa el consejo?",
                opciones: [
                  { texto: "Con claridad: qué bajó, qué se ajustó y por qué.", valor: 2, explica: "Cuando las ofrendas bajan, el consejo informa con claridad a la iglesia lo que hizo con el presupuesto." },
                  { texto: "Diciendo que el dinero no es asunto de la congregación.", valor: 0, explica: "El presupuesto se informa a la iglesia, y si se ajusta, el consejo lo informa con claridad." },
                  { texto: "Con un aviso corto en el boletín, sin explicar nada más.", valor: 1, explica: "Avisar está bien, pero el consejo lo informa con claridad a la iglesia." },
                ],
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
            consigna: "Sobre un presupuesto real y uno de deseos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Un presupuesto real se basa en lo que entró el año pasado.", verdad: true, explica: "Real: se basa en lo que entró el año pasado. De deseos: cuenta con que las ofrendas se dupliquen.", apoyo: "Real: se basa en lo que entró el año pasado" },
              { texto: "Lo presupuestado se compara con lo gastado solo en diciembre.", verdad: false, explica: "Se compara cada mes lo presupuestado con lo gastado; mirarlo en diciembre, cuando ya no hay remedio, es de un presupuesto de deseos.", apoyo: "Real: se compara cada mes lo presupuestado con lo gastado" },
              { texto: "Los ingresos esperados se calculan contando con que las ofrendas se dupliquen.", verdad: false, explica: "Se calculan con lo que entró en los últimos doce meses, sin contar con lo que se espera de milagro.", apoyo: "Los ingresos esperados: se calculan con lo que entró en los últimos doce meses, sin contar con lo que se espera de milagro" },
            ],
          },
          {
            consigna: "Sobre cómo se arma y se aprueba el presupuesto: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El presupuesto lo aprueba quien piden los estatutos, y se informa a la iglesia.", verdad: true, explica: "La aprobación la da quien piden los estatutos, y el presupuesto se informa a la iglesia.", apoyo: "La aprobación: la da quien piden los estatutos, y se informa a la iglesia" },
              { texto: "Un presupuesto real deja una reserva para las emergencias.", verdad: true, explica: "Real: deja una reserva, que crece poco a poco. De deseos: gasta todo y pide prestado cuando algo se rompe.", apoyo: "Real: deja una reserva" },
              { texto: "Las misiones y la ayuda reciben solo lo que sobre al final del año.", verdad: false, explica: "Las misiones y la ayuda a los necesitados tienen su parte desde el principio.", apoyo: "Las misiones y la ayuda a los necesitados, con su parte desde el principio" },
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
            apoyo: "El que edifica se sienta primero y calcula los gastos",
            ref: "Lucas 14:28",
            clave: {
              id: "pr-liderazgo-administracion-2-2-a7-1",
              tipo: "corta",
              pregunta: "Con Lucas 14:28 y Proverbios 21:5, explica por qué la iglesia planea su dinero antes de gastarlo.",
              ideas: [
                { id: "calcular", peso: 50, texto: "Como el que edifica una torre, se sienta primero y calcula los gastos, a ver si tiene lo necesario para acabarla.", formas: ["calcul*", "torre", "sienta primero", "antes de (gastar|edificar|empezar|construir)", "si tiene lo que necesita", "para acabarla", "cuanto cuesta"] },
                { id: "diligente", peso: 50, texto: "Los planes del diligente tienden a la abundancia, pero el que se apresura alocadamente va a la pobreza.", formas: ["diligen*", "abundancia", "apresur*", "pobreza", "a la carrera", "de prisa", "sin pensar"] },
              ],
              modelo: "Porque Jesús enseñó que el que quiere edificar una torre se sienta primero y calcula los gastos, a ver si tiene lo que necesita para acabarla. Y los planes del diligente tienden a la abundancia, pero el que se apresura alocadamente va a la pobreza.",
            },
          },
          {
            apoyo: "Planear el dinero también es un acto de fe",
            ref: "Proverbios 21:5",
            clave: {
              id: "pr-liderazgo-administracion-2-2-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que hacer un presupuesto es falta de fe, porque Dios proveerá. ¿Qué le respondes con lo que enseña la lección?",
              ideas: [
                { id: "fe", peso: 30, texto: "Planear el dinero también es un acto de fe.", formas: ["acto de fe", "tambien es fe", "planear es (fe|confiar|obedecer)", "con oracion", "en oracion", "orando"] },
                { id: "calcular", peso: 40, texto: "Jesús enseñó que el que edifica se sienta primero y calcula los gastos.", formas: ["calcul*", "torre", "sienta primero", "antes de (gastar|edificar|empezar|construir)", "si tiene lo que necesita"] },
                { id: "diligente", peso: 30, texto: "Los planes del diligente tienden a la abundancia; el que toma prestado es siervo del que presta.", formas: ["diligen*", "abundancia", "apresur*", "pobreza", "siervo del que presta"] },
              ],
              modelo: "Le respondo que planear el dinero también es un acto de fe. Jesús enseñó que el que quiere edificar una torre se sienta primero y calcula los gastos, y los planes del diligente tienden a la abundancia.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Los controles internos
    "liderazgo-administracion-2-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En tiempos de Joás, ¿quiénes contaban el dinero del templo?", reverso: "El secretario del rey y el sumo sacerdote, juntos.", apoyo: "el secretario del rey y el sumo sacerdote contaban juntos el dinero" },
              { frente: "En el dinero, ¿qué ganan dos personas al manejarlo juntas?", reverso: "Que se protegen la una a la otra.", apoyo: "En el dinero, dos personas también se protegen la una a la otra" },
              { frente: "¿Qué son los controles internos?", reverso: "Reglas sencillas que hacen difícil equivocarse o robar, y fácil ver un error a tiempo.", apoyo: "Los controles internos son las reglas sencillas que hacen difícil equivocarse o robar, y fácil ver un error a tiempo" },
              { frente: "¿A quiénes protegen, sobre todo, los controles internos?", reverso: "A las personas honradas que manejan el dinero.", apoyo: "sobre todo, protegen a las personas honradas que lo manejan" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Para qué se usaba el dinero que contaban en tiempos de Joás?", reverso: "Para la obra.", apoyo: "Lo contaban dos responsables, y el dinero se usaba para la obra" },
              { frente: "¿Son desconfianza los controles internos?", reverso: "No: protegen al que sirve.", apoyo: "No son desconfianza: protegen al que sirve" },
              { frente: "Sin controles, ¿en qué se vuelve cualquier error?", reverso: "En un chisme.", apoyo: "Sin controles: cualquier error se vuelve un chisme" },
              { frente: "Con controles, ¿dónde se ve una diferencia en el dinero?", reverso: "En la conciliación del mes.", apoyo: "Con controles: si hay una diferencia, se ve en la conciliación del mes" },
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
            consigna: "En tiempos de Joás había mucho dinero en el arca. ¿Quiénes venían a contarlo? Toca las palabras que lo dicen.",
            texto: "venía [[el secretario del rey]] y [[el sumo sacerdote]], y contaban el dinero que hallaban en el templo de Jehová, y lo guardaban",
            apoyo: "Lo contaban dos responsables, y el dinero se usaba para la obra",
            ref: "2 Reyes 12:10",
            explica: "Venían «el secretario del rey y el sumo sacerdote» y contaban juntos el dinero: lo contaban dos responsables, y el dinero se usaba para la obra.",
          },
          {
            consigna: "La ley pedía más de un testigo. ¿Por el testimonio de cuántos se mantenía una acusación? Toca las palabras que lo dicen.",
            texto: "Sólo por el testimonio de [[dos o tres testigos]] se mantendrá la acusación",
            apoyo: "En el dinero, dos personas también se protegen la una a la otra",
            ref: "Deuteronomio 19:15",
            explica: "La ley pedía el testimonio de «dos o tres testigos». En el dinero, dos personas también se protegen la una a la otra.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada control interno con lo que pide.",
            pares: [
              ["La regla de los dos", "Dos personas sin parentesco recogen y cuentan la ofrenda"],
              ["La hoja de conteo", "Anota el efectivo, los cheques y las ofrendas designadas"],
              ["Las tareas separadas", "El que cuenta no es el que registra ni el que deposita"],
              ["La custodia", "La ofrenda queda en manos de dos hasta el depósito"],
              ["La conciliación", "Cada mes se compara el estado del banco con los registros"],
            ],
            apoyo: "Los controles internos son la regla de los dos para recoger y contar, la hoja de conteo firmada, las tareas separadas, la custodia de dos hasta el depósito, los pagos con comprobante y dos firmas, y la conciliación del banco cada mes",
            explica: "La regla de los dos pide dos personas sin parentesco; la hoja de conteo anota el efectivo, los cheques y las designadas; las tareas separadas reparten el contar, el registrar y el depositar; la custodia deja la ofrenda en manos de dos; y la conciliación compara el banco con los registros cada mes.",
          },
          {
            consigna: "¿Qué control se cumple en cada ejemplo? Une cada uno con su control.",
            pares: [
              ["Ana y Luis, que no son parientes, llevan juntos las bolsas", "La regla de los dos"],
              ["El tesorero registra los totales, pero no contó la ofrenda", "Las tareas separadas"],
              ["La factura de la imprenta se paga con cheque y dos firmas", "Los pagos"],
              ["La bolsa sellada pasa la noche en la caja fuerte", "La custodia"],
              ["Marta, que no firma cheques, compara el banco con los registros", "La conciliación"],
            ],
            apoyo: "Las tareas separadas: el que cuenta no es el que registra, ni el que deposita, ni el que firma los cheques",
            explica: "Dos personas sin parentesco que llevan juntas las bolsas cumplen la regla de los dos; el tesorero que registra sin haber contado, las tareas separadas; el pago con cheque y dos firmas, los pagos; la bolsa sellada en la caja fuerte, la custodia; y quien no firma cheques y compara el banco, la conciliación.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre los controles internos tiene un error. Tócala.",
            frases: [
              "Los pagos se hacen con cheque o transferencia, con su factura o recibo.",
              "Desde cierta cantidad, los pagos llevan dos firmas.",
              "La conciliación la hace cada mes la misma persona que firma los cheques.",
              "La ofrenda nunca se lleva a una casa para contarla.",
            ],
            malo: 2,
            correccion: "La conciliación la hace cada mes una persona que no firma los cheques: compara el estado del banco con los registros.",
            apoyo: "La conciliación: cada mes, una persona que no firma los cheques compara el estado del banco con los registros",
            explica: "La conciliación la hace alguien que no firma los cheques, para que las tareas queden separadas.",
          },
          {
            consigna: "Una de estas frases sobre lo que pasa en una iglesia con controles tiene un error. Tócala.",
            frases: [
              "Con controles, los equipos de conteo se rotan.",
              "Con controles, una diferencia se ve en la conciliación del mes.",
              "Con controles, la misma persona cuenta sola desde hace diez años.",
              "Con controles, el tesorero honrado nunca queda bajo sospecha.",
            ],
            malo: 2,
            correccion: "Que la misma persona cuente sola desde hace diez años es de una iglesia sin controles: con controles, los equipos de conteo se rotan.",
            apoyo: "Con controles: los equipos de conteo se rotan. Sin controles: la misma persona cuenta sola desde hace diez años",
            explica: "Con controles, los equipos se rotan, las diferencias se ven en la conciliación del mes y el tesorero honrado nunca queda bajo sospecha.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena el camino de la ofrenda, del culto al banco, del primer paso al último.",
            pasos: [
              "Recoger: dos ujieres sin parentesco la llevan juntos al cuarto de conteo",
              "Contar: dos contadores cuentan y separan las ofrendas designadas",
              "Firmar: llenan la hoja de conteo con los totales, y los dos la firman",
              "Guardar o depositar: la bolsa sellada va a la caja fuerte o al banco",
              "Registrar: el tesorero, que no contó, registra los totales",
              "Conciliar: cada mes se compara el banco con los registros",
            ],
            apoyo: "El camino de la ofrenda, del culto al banco",
            explica: "La ofrenda se recoge, se cuenta, se firma la hoja, se guarda o se deposita, el tesorero la registra y cada mes se concilia con el banco.",
          },
          {
            consigna: "Es domingo y termina la ofrenda. Ordena lo que pasa con ella, del primer paso al último.",
            pasos: [
              "Dos ujieres sin parentesco llevan juntos las bolsas al cuarto de conteo",
              "Los dos contadores de esa semana cuentan el efectivo y los cheques",
              "Los dos contadores firman la hoja de conteo con los totales",
              "Llevan juntos la bolsa sellada al depósito nocturno del banco",
              "El tesorero registra los totales con la hoja y el comprobante",
              "A fin de mes, otra persona compara los depósitos con las hojas",
            ],
            apoyo: "Paso 4, guardan el dinero en una bolsa sellada en la caja fuerte, o lo llevan juntos al depósito nocturno del banco",
            explica: "Los ujieres llevan las bolsas, los contadores cuentan y firman, la bolsa sellada va al depósito, el tesorero registra con la hoja y el comprobante, y cada mes otra persona compara el banco con las hojas.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "La iglesia recoge la ofrenda en el culto del domingo, y quiere un conteo ordenado",
            ref: "2 Reyes 12:10-11",
            titulo: "Un conteo ordenado",
            relato: [
              "Eres el nuevo coordinador de finanzas de una iglesia que crece. Hasta ahora, la ofrenda la contaba quien estuviera libre al terminar el culto.",
              "El pastor te pide organizar el conteo del domingo. Se ofrecen a ayudar los ujieres, un matrimonio que siempre llega temprano, el tesorero y dos hermanas del equipo de bienvenida.",
              "Quieres que el conteo proteja el dinero y a los que sirven.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Quiénes llevarán las bolsas de la ofrenda al cuarto de conteo?",
                opciones: [
                  { texto: "Dos ujieres sin parentesco, que las llevan juntos.", bien: true, explica: "Es la regla de los dos: dos personas sin parentesco llevan juntas la ofrenda." },
                  { texto: "El matrimonio, porque dos esposos se cuidan el uno al otro.", explica: "La regla de los dos pide dos personas sin parentesco entre sí." },
                  { texto: "Un solo ujier de confianza, para que todo sea más rápido.", explica: "Al menos dos personas recogen la ofrenda y la llevan juntas al lugar del conteo." },
                ],
                apoyo: "Paso 1, al terminar la ofrenda, dos ujieres sin parentesco llevan juntos las bolsas al cuarto de conteo",
                explica: "La regla de los dos: al menos dos personas, sin parentesco entre sí, recogen la ofrenda y la llevan juntas al lugar del conteo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Quiénes cuentan la ofrenda?",
                opciones: [
                  { texto: "Dos contadores del equipo de esa semana, que se rota.", bien: true, explica: "Cuentan dos contadores del equipo de esa semana, y los equipos de conteo se rotan." },
                  { texto: "El tesorero, que después también la registra en los libros.", explica: "El que cuenta no es el que registra: el tesorero registra, pero no cuenta." },
                  { texto: "La misma persona de siempre, porque ya conoce bien el trabajo.", explica: "Con controles, los equipos de conteo se rotan." },
                ],
                apoyo: "Paso 2, dos contadores del equipo de esa semana cuentan el efectivo y los cheques, separando las ofrendas designadas",
                explica: "Cuentan dos contadores del equipo de esa semana; los equipos se rotan, y el que cuenta no es el que registra.",
              },
              {
                tipo: "situacion",
                pregunta: "Terminado el conteo, ya es tarde. ¿Qué pasa con el dinero?",
                opciones: [
                  { texto: "Va en una bolsa sellada a la caja fuerte o, con los dos, al banco.", bien: true, explica: "La bolsa sellada va a la caja fuerte o, con los dos, al depósito nocturno del banco." },
                  { texto: "Un contador se lo lleva a su casa y lo deposita en el banco el lunes temprano.", explica: "La custodia: la ofrenda queda en manos de dos, y nunca se lleva a una casa." },
                  { texto: "Se deja en la bolsa abierta, sobre el escritorio, hasta el lunes.", explica: "La ofrenda queda en manos de dos hasta el depósito o la caja fuerte, en una bolsa sellada." },
                ],
                apoyo: "La custodia: la ofrenda queda en manos de dos hasta el depósito o la caja fuerte, y nunca se lleva a una casa para contarla",
                explica: "La bolsa sellada va a la caja fuerte o, con los dos, al depósito nocturno del banco; nunca a una casa.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, llenan la hoja de conteo con los totales, y los dos la firman",
                clave: {
                  id: "pr-liderazgo-administracion-2-3-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué anotarán los contadores en la hoja de conteo, y qué hacen con ella al terminar?",
                  ideas: [
                    { id: "anota", peso: 50, texto: "Anotan el efectivo, los cheques y las ofrendas designadas, con los totales.", formas: ["efectivo", "cheques", "designad*", "totales", "total"] },
                    { id: "firman", peso: 50, texto: "Los dos que contaron la firman, y el tesorero registra los totales con una copia.", formas: ["firm*", "copia", "registr*"] },
                  ],
                  modelo: "Anotarán el efectivo, los cheques y las ofrendas designadas, con los totales de cada cosa. Al terminar, los dos contadores firman la hoja, y el tesorero registra los totales con una copia.",
                },
              },
            ],
          },
          {
            apoyo: "Las tareas separadas: el que cuenta no es el que registra, ni el que deposita, ni el que firma los cheques",
            ref: "Deuteronomio 19:15",
            titulo: "El tesorero que lo hacía todo",
            relato: [
              "En tu iglesia, el tesorero es un hermano honrado que lleva años sirviendo. Él recoge la ofrenda, la cuenta, la registra, la deposita y firma los cheques.",
              "Nadie ha dudado nunca de él, pero el consejo te pide que ordenes el manejo del dinero según los controles internos.",
              "El tesorero está de acuerdo, y te dice: Quiero que nadie pueda dudar de lo que hago.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué cambias primero en sus tareas?",
                opciones: [
                  { texto: "Que otros cuenten, y que él registre los totales sin haber contado.", bien: true, explica: "El que cuenta no es el que registra: el tesorero registra los totales con la copia de la hoja, pero no cuenta." },
                  { texto: "Nada: si él es honrado, puede seguir haciéndolo todo como hasta ahora.", explica: "Las tareas separadas: el que cuenta no es el que registra, ni el que deposita, ni el que firma los cheques." },
                  { texto: "Que su esposa cuente con él, para que sean dos personas en el conteo.", explica: "La regla de los dos pide dos personas sin parentesco entre sí." },
                ],
                apoyo: "Paso 5, el tesorero, que no contó, registra los totales con la copia de la hoja y el comprobante del depósito",
                explica: "El que cuenta no es el que registra: el tesorero registra los totales con la copia de la hoja y el comprobante del depósito, pero no cuenta.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo se harán los pagos de la iglesia?",
                opciones: [
                  { texto: "Con cheque o transferencia, con factura, y dos firmas desde cierta cantidad.", bien: true, explica: "Los pagos se hacen con cheque o transferencia, con su factura o recibo, y con dos firmas desde cierta cantidad." },
                  { texto: "En efectivo, que es más rápido, y el recibo se pide solo si el monto es grande.", explica: "Los pagos se hacen con cheque o transferencia, con su factura o recibo." },
                  { texto: "Con cheques que firma solo el tesorero, sin importar la cantidad que se pague.", explica: "Desde cierta cantidad, los pagos llevan dos firmas." },
                ],
                apoyo: "Los pagos: con cheque o transferencia, con su factura o recibo, y dos firmas desde cierta cantidad",
                explica: "Los pagos se hacen con cheque o transferencia, con su factura o recibo, y con dos firmas desde cierta cantidad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Quién hará la conciliación de cada mes?",
                opciones: [
                  { texto: "Alguien que no firma los cheques compara el banco con los registros.", bien: true, explica: "La conciliación la hace cada mes una persona que no firma los cheques." },
                  { texto: "El tesorero, que firma los cheques y por eso conoce mejor cada movimiento.", explica: "La conciliación la hace una persona que no firma los cheques." },
                  { texto: "Nadie: con la hoja de conteo firmada ya no hace falta mirar el banco cada mes.", explica: "Cada mes se compara el estado del banco con los registros: así una diferencia se ve a tiempo." },
                ],
                apoyo: "La conciliación: cada mes, una persona que no firma los cheques compara el estado del banco con los registros",
                explica: "Cada mes, una persona que no firma los cheques compara el estado del banco con los registros: así, si hay una diferencia, se ve en la conciliación del mes.",
              },
              {
                tipo: "explica",
                apoyo: "Las tareas separadas: el que cuenta no es el que registra, ni el que deposita, ni el que firma los cheques",
                clave: {
                  id: "pr-liderazgo-administracion-2-3-a6-2",
                  tipo: "corta",
                  pregunta: "Escribe cómo quedarán repartidas las tareas del dinero entre varias personas: quién cuenta, quién registra y quién concilia.",
                  ideas: [
                    { id: "cuentan", peso: 34, texto: "Cuentan dos personas sin parentesco, de un equipo que se rota.", formas: ["dos (personas|contadores|hermanos|hermanas|ujieres)", "sin parentesco", "no (son|sean) parientes", "equipo*", "rot*"] },
                    { id: "registra", peso: 33, texto: "El tesorero registra los totales, pero no cuenta.", formas: ["tesorero registr*", "registr*", "anot* los totales", "no cuenta (solo|solamente|sino|pero|y) registr*", "registr* (pero|y) no cont*", "registr* sin (contar|haber)"] },
                    { id: "concilia", peso: 33, texto: "Alguien que no firma los cheques hace la conciliación de cada mes.", formas: ["concilia*", "compar* (el|los|con) (banco|estado|registros|depositos)", "estado del banco", "que no firm*"] },
                  ],
                  errores: [
                    { id: "todo", texto: "El que cuenta no es el que registra: el tesorero registra, pero no cuenta.", formas: ["tesorero cuenta", "tesorero (la|lo) cuenta", "tesorero (cuenta|contara) y registr*"], anula: "registra" },
                  ],
                  modelo: "Dos personas sin parentesco, de un equipo que se rota, contarán la ofrenda y firmarán la hoja. El tesorero registrará los totales sin haber contado, y cada mes otra persona, que no firma los cheques, hará la conciliación con el banco.",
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
            apoyo: "En el templo de Joás, el secretario del rey y el sumo sacerdote contaban juntos el dinero, la ley pedía dos o tres testigos",
            ref: "2 Reyes 12:10",
            clave: {
              id: "pr-liderazgo-administracion-2-3-a7-1",
              tipo: "corta",
              pregunta: "Con 2 Reyes 12:10 y Deuteronomio 19:15, explica por qué el dinero de la iglesia lo manejan siempre dos o más personas.",
              ideas: [
                { id: "joas", peso: 35, texto: "En tiempos de Joás, el secretario del rey y el sumo sacerdote contaban juntos el dinero del templo.", formas: ["secretario", "sumo sacerdote", "joas", "contaban juntos", "dos responsables"] },
                { id: "testigos", peso: 30, texto: "La ley pedía dos o tres testigos.", formas: ["dos o tres testigos", "testigo*", "testimonio"] },
                { id: "protegen", peso: 35, texto: "Dos personas se protegen la una a la otra: los controles protegen al que sirve.", formas: ["proteg*", "se cuidan", "se cubren", "cuidan (el|la|uno|una) (uno|una|al|a)", "evit* sospecha*", "evit* (las|la|toda|cualquier) sospecha*"] },
              ],
              modelo: "Porque en tiempos de Joás el secretario del rey y el sumo sacerdote contaban juntos el dinero del templo, y la ley pedía dos o tres testigos. Así, dos personas se protegen la una a la otra, y los controles protegen al que sirve.",
            },
          },
          {
            apoyo: "Dos que cuentan se protegen el uno al otro",
            ref: "Deuteronomio 19:15",
            clave: {
              id: "pr-liderazgo-administracion-2-3-a7-2",
              tipo: "corta",
              pregunta: "Una hermana del equipo de conteo te pregunta: ¿Por qué no puedo contar sola, si nadie duda de mí? ¿Qué le explicas con la Biblia?",
              ideas: [
                { id: "biblia", peso: 50, texto: "La Biblia muestra que el dinero lo cuentan dos: en tiempos de Joás lo contaban el secretario del rey y el sumo sacerdote, y la ley pedía dos o tres testigos.", formas: ["secretario", "sumo sacerdote", "joas", "dos o tres testigos", "testigo*", "testimonio", "contaban juntos"] },
                { id: "protege", peso: 50, texto: "No es desconfianza: dos que cuentan se protegen el uno al otro.", formas: ["proteg*", "no es desconfianza", "no es por desconfianza", "no es porque (dudemos|dudamos|duden|desconfiemos)", "se cuidan"] },
              ],
              errores: [
                { id: "desconfianza", texto: "Los controles no son desconfianza: protegen al que sirve.", formas: ["es (por|porque) desconfi*", "desconfiamos de (ti|usted)"], anula: "protege" },
              ],
              modelo: "Le explico que no es desconfianza: dos que cuentan se protegen el uno al otro. En tiempos de Joás, el secretario del rey y el sumo sacerdote contaban juntos el dinero, y la ley pedía dos o tres testigos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Las ofrendas y sus recibos
    "liderazgo-administracion-2-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué dijo Jesús de la viuda pobre que echó dinero en el arca?", reverso: "Que echó más que todos los que habían echado en el arca.", apoyo: "Jesús vio que la viuda pobre dio más que todos" },
              { frente: "Según la lección, ¿por qué cosa no mide Dios la ofrenda?", reverso: "Por su tamaño.", apoyo: "Dios no mide la ofrenda por su tamaño" },
              { frente: "¿A quién ama Dios, según 2 Corintios 9:7?", reverso: "Al dador alegre.", apoyo: "Dios ama al dador alegre" },
              { frente: "¿Qué hay detrás de cada ofrenda?", reverso: "Una persona que confía en la iglesia.", apoyo: "Detrás de cada ofrenda hay una persona que confía en la iglesia" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo debe dar cada uno, según 2 Corintios 9:7?", reverso: "Como propuso en su corazón: no con tristeza, ni por necesidad.", apoyo: "«Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque Dios ama al dador alegre»" },
              { frente: "¿Quiénes llevaban la ofrenda de Corinto a Jerusalén?", reverso: "Personas designadas por la iglesia.", apoyo: "la ofrenda de Corinto se apartaba con orden y la llevaban personas designadas" },
              { frente: "¿Cómo se honra la confianza del que ofrenda?", reverso: "Usando cada ofrenda para lo que se dio y dándole la constancia que necesita.", apoyo: "Esa confianza se honra usando cada ofrenda para lo que se dio y dando a cada donante la constancia que necesita" },
              { frente: "¿Qué es cada ofrenda, según la lección?", reverso: "Confianza que se honra.", apoyo: "Cada ofrenda es confianza que se honra" },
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
            consigna: "Sobre el valor de cada ofrenda: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Jesús dijo que la viuda pobre echó más que todos en el arca.", verdad: true, explica: "Jesús dijo: «esta viuda pobre echó más que todos los que han echado en el arca».", apoyo: "Jesús vio que la viuda pobre dio más que todos", ref: "Marcos 12:43" },
              { texto: "Dios mide cada ofrenda por su tamaño.", verdad: false, explica: "Dios no mide la ofrenda por su tamaño: la viuda pobre echó más que todos.", apoyo: "Dios no mide la ofrenda por su tamaño", ref: "Marcos 12:43" },
              { texto: "Quien sirve en las finanzas puede juzgar cuánto da cada hermano.", verdad: false, explica: "La confianza del donante se honra sin juzgar cuánto da cada uno.", apoyo: "dando a cada donante la constancia que necesita, sin juzgar cuánto da cada uno" },
            ],
          },
          {
            consigna: "Sobre el dador alegre: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Dios ama al dador alegre.", verdad: true, explica: "«Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque Dios ama al dador alegre».", apoyo: "Dios ama al dador alegre", ref: "2 Corintios 9:7" },
              { texto: "Cada uno da como propuso en su corazón, no con tristeza.", verdad: true, explica: "«Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad».", apoyo: "«Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque Dios ama al dador alegre»", ref: "2 Corintios 9:7" },
              { texto: "Dios pide que cada uno dé con tristeza o por necesidad.", verdad: false, explica: "Cada uno da como propuso en su corazón: «no con tristeza, ni por necesidad».", apoyo: "«Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, porque Dios ama al dador alegre»", ref: "2 Corintios 9:7" },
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
            consigna: "Completa lo que lleva el reconocimiento escrito de una donación.",
            texto: "El reconocimiento lleva el nombre de la iglesia, la [[cantidad]] y la [[fecha]], y dice si se dio algo a [[cambio]].",
            distractores: ["opinión", "hora", "crédito"],
            errores: {
              "opinión": "El reconocimiento lleva el nombre de la iglesia, la cantidad y la fecha.",
              hora: "El reconocimiento lleva la fecha de la donación.",
              "crédito": "Dice si se dio algo a cambio; si solo hubo beneficios religiosos, lo dice así.",
            },
            apoyo: "Ese reconocimiento lleva el nombre de la iglesia, la cantidad y la fecha, y dice si se dio algo a cambio",
            explica: "Para deducir una sola donación de 250 dólares o más, el donante necesita un reconocimiento escrito de la iglesia: con el nombre de la iglesia, la cantidad y la fecha, que diga si se dio algo a cambio.",
          },
          {
            consigna: "Completa cómo se usan las ofrendas designadas y cómo se da la ayuda a los necesitados.",
            texto: "Las ofrendas designadas se usan para lo que se [[dieron]], y la ayuda a los necesitados se da por medio de un [[fondo]] con [[criterios]] que decide la iglesia.",
            distractores: ["prefiera", "amigo", "secretos"],
            errores: {
              prefiera: "Las ofrendas designadas se usan para lo que se dieron.",
              amigo: "La ayuda a los necesitados se da por medio de un fondo.",
              secretos: "El fondo tiene criterios que decide la iglesia.",
            },
            apoyo: "Las ofrendas designadas, como las de las misiones o el edificio, se usan para lo que se dieron",
            explica: "Las ofrendas designadas se usan para lo que se dieron; lo que se da señalado para una persona en particular no se deduce como donación, y la ayuda a los necesitados se da por medio de un fondo con criterios que decide la iglesia.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Honra la confianza del donante o la traiciona? Lleva cada frase a su grupo.",
            grupos: ["Honra la confianza", "Traiciona la confianza"],
            frases: [
              { texto: "La ofrenda para las misiones llega a las misiones", grupo: 0 },
              { texto: "El estado anual llega a tiempo y sin errores", grupo: 0 },
              { texto: "Lo que da cada uno es privado", grupo: 0 },
              { texto: "La ofrenda del edificio se usa para el edificio", grupo: 0 },
              { texto: "La ofrenda de misiones paga la luz sin avisar", grupo: 1 },
              { texto: "Nadie responde cuando un hermano pide su estado", grupo: 1 },
              { texto: "Se comenta quién da poco o mucho", grupo: 1 },
            ],
            apoyo: "Honrarla: lo que da cada uno es privado. Traicionarla: se comenta quién da poco o mucho",
            explica: "Se honra la confianza cuando cada ofrenda llega a lo que se dio, el estado anual llega a tiempo y lo que da cada uno es privado; se traiciona cuando una ofrenda se usa para otra cosa sin avisar, nadie responde o se comenta quién da poco o mucho.",
          },
          {
            consigna: "¿Lo hace bien la iglesia, según la lección? Lleva cada frase a su grupo.",
            grupos: ["Así se hace bien", "Así no se hace"],
            frases: [
              { texto: "El reconocimiento dice si se dio algo a cambio", grupo: 0 },
              { texto: "La carta lleva el nombre de la iglesia, la cantidad y la fecha", grupo: 0 },
              { texto: "Si solo hubo beneficios religiosos, la carta lo dice así", grupo: 0 },
              { texto: "La ayuda a los necesitados se da por medio de un fondo", grupo: 0 },
              { texto: "La iglesia le pone el valor al carro que le donaron", grupo: 1 },
              { texto: "Se da un recibo deducible por lo señalado para una persona", grupo: 1 },
              { texto: "La lista de lo que dio cada hermano se pega en la puerta", grupo: 1 },
            ],
            apoyo: "Lo que se da señalado para una persona en particular no se deduce como donación",
            explica: "El reconocimiento lleva el nombre de la iglesia, la cantidad y la fecha, y dice si se dio algo a cambio; la ayuda se da por medio de un fondo. La iglesia no le pone valor a una donación de bienes, lo señalado para una persona no se deduce y lo que da cada hermano es privado.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana te dice: Quiero dar 300 dólares para pagar la renta de la familia Gómez, y que me den el recibo para mis impuestos.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que lo señalado para una persona no se deduce; la ayuda va por el fondo de la iglesia.", bien: true, explica: "Lo que se da señalado para una persona en particular no se deduce como donación; la ayuda a los necesitados se da por medio de un fondo con criterios que decide la iglesia." },
              { texto: "Que con gusto le das el recibo, porque toda ayuda a un necesitado se puede deducir siempre.", explica: "Lo que se da señalado para una persona en particular no se deduce como donación." },
              { texto: "Que le das el recibo solo porque la cantidad pasa de 250 dólares, como lo pide el IRS.", explica: "Los 250 dólares son para el reconocimiento escrito de una donación; lo señalado para una persona en particular no se deduce como donación." },
              { texto: "Que no ayude a esa familia, porque la iglesia no se mete en las necesidades de nadie.", explica: "La iglesia sí ayuda a los necesitados: lo hace por medio de un fondo con criterios que decide la iglesia." },
            ],
            apoyo: "la ayuda a los necesitados se da por medio de un fondo con criterios que decide la iglesia",
            explica: "Lo señalado para una persona no se deduce como donación; la ayuda a los necesitados se da por medio de un fondo con criterios que decide la iglesia.",
          },
          {
            caso: "Un hermano te dice: Le doné a la iglesia mi carro viejo. ¿Me pueden poner en el recibo cuánto vale?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la iglesia describe el carro, y el valor lo calcula él con su contador.", bien: true, explica: "La iglesia no le pone valor a una donación de bienes: describe lo que recibió, y el valor lo calcula el donante con su contador." },
              { texto: "Que sí: el tesorero le pondrá en el recibo un valor alto para que pueda deducir más.", explica: "La iglesia no le pone valor a una donación de bienes, como un carro o un terreno." },
              { texto: "Que la iglesia no da ninguna constancia por las donaciones de bienes como un carro.", explica: "La iglesia sí describe lo que recibió; lo que no hace es ponerle valor." },
              { texto: "Que le pongan el valor que salga en internet, y así ya no le hace falta un contador.", explica: "El valor lo calcula el donante con su contador; ante una duda, se consulta a un contador." },
            ],
            apoyo: "La iglesia no le pone valor a una donación de bienes, como un carro o un terreno: describe lo que recibió, y el valor lo calcula el donante con su contador",
            explica: "La iglesia describe lo que recibió, y el valor lo calcula el donante con su contador. Es una guía general, no un consejo contable.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Un hermano dio durante el año sus diezmos y una ofrenda de 500 dólares para el edificio, y en enero pide su constancia para sus impuestos",
            ref: "2 Corintios 9:7",
            titulo: "La constancia de enero",
            relato: [
              "Sirves en el equipo de finanzas. Es enero, y un hermano te pide su constancia de donaciones para sus impuestos.",
              "Durante el año dio sus diezmos cada semana y una ofrenda de 500 dólares para el edificio.",
              "El tesorero te pide que prepares su estado anual.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Por dónde empiezas?",
                opciones: [
                  { texto: "Busco en los registros todas sus ofrendas del año, con fechas y cantidades.", bien: true, explica: "Es el primer paso: buscar en los registros todas sus ofrendas del año, con sus fechas y cantidades." },
                  { texto: "Le pregunto al hermano cuánto cree que dio en el año, y pongo esa cantidad en la carta.", explica: "El estado se hace con los registros: se buscan todas sus ofrendas del año, con sus fechas y cantidades." },
                  { texto: "Calculo lo que suelen dar los hermanos de la iglesia y le pongo un promedio parecido.", explica: "Cada constancia sale de los registros de ese hermano: todas sus ofrendas del año, con sus fechas y cantidades." },
                ],
                apoyo: "Paso 1, buscar en los registros todas sus ofrendas del año, con sus fechas y cantidades",
                explica: "El primer paso es buscar en los registros todas sus ofrendas del año, con sus fechas y cantidades.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con la ofrenda de 500 dólares para el edificio?",
                opciones: [
                  { texto: "La separo de las ofrendas generales, porque es una ofrenda designada.", bien: true, explica: "Se separan las ofrendas generales de las designadas, como la del edificio." },
                  { texto: "La sumo con los diezmos sin separarla, porque al final todo es ofrenda.", explica: "Se separan las ofrendas generales de las designadas, como la del edificio." },
                  { texto: "No la pongo, porque las ofrendas designadas no van en la constancia.", explica: "La ofrenda designada también va en la carta: se separa de las generales, con su cantidad y su fecha." },
                ],
                apoyo: "Paso 2, separar las ofrendas generales de las designadas, como la del edificio",
                explica: "Se separan las ofrendas generales de las designadas, como la del edificio, y en la carta va cada cantidad con su fecha.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué frase agregas a la carta?",
                opciones: [
                  { texto: "Que no recibió bienes ni servicios a cambio, fuera de los beneficios religiosos.", bien: true, explica: "Se agrega la frase de que la iglesia no le dio bienes ni servicios a cambio, fuera de los beneficios religiosos." },
                  { texto: "Que el hermano dio más que la mayoría de los miembros, para animarlo a seguir dando.", explica: "Lo que cada hermano da es privado: lo saben solo los que llevan los registros." },
                  { texto: "Que el IRS ya aprobó su deducción del año, y que no tiene que guardar nada más.", explica: "La carta es el reconocimiento escrito de la iglesia: lleva el nombre de la iglesia, la cantidad y la fecha, y dice si se dio algo a cambio." },
                ],
                apoyo: "Paso 4, agregar la frase de que la iglesia no le dio bienes ni servicios a cambio, fuera de los beneficios religiosos",
                explica: "El reconocimiento dice si se dio algo a cambio; si solo hubo beneficios religiosos, lo dice así.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, que la revise otra persona del equipo de finanzas y la firme el tesorero",
                clave: {
                  id: "pr-liderazgo-administracion-2-4-a6-1",
                  tipo: "corta",
                  pregunta: "La carta ya está escrita. ¿Qué falta antes de enviársela al hermano, y qué haces después?",
                  ideas: [
                    { id: "revisa", peso: 50, texto: "Que la revise otra persona del equipo de finanzas y la firme el tesorero.", formas: ["revis*", "otra persona", "firm*"] },
                    { id: "envia", peso: 50, texto: "Enviársela antes del 31 de enero y guardar una copia en el archivo.", formas: ["31 de enero", "copia", "archiv*", "guard*"] },
                  ],
                  modelo: "Falta que la revise otra persona del equipo de finanzas y que la firme el tesorero. Después se la enviamos antes del 31 de enero y guardamos una copia en el archivo.",
                },
              },
            ],
          },
          {
            apoyo: "Honrarla: el estado anual llega a tiempo y sin errores. Traicionarla: nadie responde cuando un hermano lo pide",
            ref: "1 Corintios 16:2-3",
            titulo: "Una ofrenda para las misiones",
            relato: [
              "Una hermana dio este año sus diezmos y una ofrenda de 400 dólares para las misiones.",
              "En enero escribe al equipo de finanzas: Necesito mi constancia para mis impuestos. ¿Me la pueden mandar?",
              "El año pasado nadie le respondió, y esta vez te toca a ti preparar su estado anual.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con su mensaje?",
                opciones: [
                  { texto: "Le respondo pronto y preparo su estado anual con los registros.", bien: true, explica: "Así se honra su confianza: el estado anual llega a tiempo y sin errores." },
                  { texto: "Lo dejo para después, porque las constancias no son urgentes en enero.", explica: "Traicionar la confianza es que nadie responda cuando un hermano lo pide; muchas iglesias lo envían antes del 31 de enero." },
                  { texto: "Le pido que calcule ella lo que dio, porque es su asunto con el IRS.", explica: "La iglesia le da la constancia que necesita: busca en los registros todas sus ofrendas del año." },
                ],
                apoyo: "Honrarla: el estado anual llega a tiempo y sin errores",
                explica: "Honrar la confianza del donante es que el estado anual llegue a tiempo y sin errores.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué pones en la carta?",
                opciones: [
                  { texto: "El nombre de la iglesia y el suyo, cada cantidad con su fecha, y el total.", bien: true, explica: "La carta lleva el nombre de la iglesia, el nombre de la hermana, cada cantidad y su fecha, y el total." },
                  { texto: "Lo que dio ella comparado con lo que dieron los demás miembros de la iglesia.", explica: "Lo que cada hermano da es privado: lo saben solo los que llevan los registros." },
                  { texto: "Solo el total del año, sin fechas ni cantidades, para que la carta sea corta.", explica: "El reconocimiento lleva la cantidad y la fecha: en la carta va cada cantidad con su fecha, y el total." },
                ],
                apoyo: "Paso 3, preparar la carta con el nombre de la iglesia, el nombre del hermano, cada cantidad y su fecha, y el total",
                explica: "La carta lleva el nombre de la iglesia, el nombre de quien dio, cada cantidad y su fecha, y el total.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo anotas la ofrenda de 400 dólares para las misiones?",
                opciones: [
                  { texto: "Aparte de las generales, como ofrenda designada para las misiones.", bien: true, explica: "Se separan las ofrendas generales de las designadas, y la ofrenda para las misiones se usa para las misiones." },
                  { texto: "No la anoto: lo que se da para las misiones no cuenta como donación.", explica: "Las ofrendas designadas también van en la carta: se separan de las generales." },
                  { texto: "La sumo a sus diezmos y la uso para pagar la luz, que hacía falta.", explica: "La ofrenda para las misiones llega a las misiones: usarla para pagar la luz sin avisar traiciona la confianza." },
                ],
                apoyo: "Las ofrendas designadas, como las de las misiones o el edificio, se usan para lo que se dieron",
                explica: "Se separan las ofrendas generales de las designadas, y la ofrenda para las misiones se usa para las misiones.",
              },
              {
                tipo: "explica",
                apoyo: "Lo que cada hermano da es privado: lo saben solo los que llevan los registros",
                clave: {
                  id: "pr-liderazgo-administracion-2-4-a6-2",
                  tipo: "corta",
                  pregunta: "Un hermano del coro te pregunta cuánto dio esa hermana este año. ¿Qué le respondes, y por qué?",
                  ideas: [
                    { id: "privado", peso: 50, texto: "Que lo que da cada hermano es privado.", formas: ["privad*", "confidencial*", "no se lo (puedo|podemos) decir", "no (le|te) (puedo|podemos) decir", "no (puedo|podemos) decir*", "no se (comenta|dice|cuenta)", "no es (asunto|cosa) (suyo|tuyo)"] },
                    { id: "registros", peso: 50, texto: "Lo saben solo los que llevan los registros.", formas: ["los que llevan los registros", "llevan los registros", "registros", "equipo de finanzas"] },
                  ],
                  errores: [
                    { id: "decirlo", texto: "Lo que cada hermano da es privado: no se comenta quién da poco o mucho.", formas: ["(le|te) digo cuanto dio", "(le|te) digo lo que dio"], anula: "privado" },
                  ],
                  modelo: "Le respondo con amor que no se lo puedo decir, porque lo que da cada hermano es privado. Lo saben solo los que llevan los registros, y así se honra la confianza del que ofrenda.",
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
            apoyo: "Para deducir una sola donación de 250 dólares o más, el donante necesita un reconocimiento escrito de la iglesia (IRS, Publicación 1771)",
            clave: {
              id: "pr-liderazgo-administracion-2-4-a7-1",
              tipo: "corta",
              pregunta: "Según la lección, ¿qué necesita un donante para deducir una donación de 250 dólares o más, y qué lleva ese documento?",
              ideas: [
                { id: "escrito", peso: 40, texto: "Un reconocimiento escrito de la iglesia, que puede ser una carta o un resumen anual.", formas: ["reconocimiento", "constancia escrita", "por escrito", "carta", "resumen anual", "recibo escrito"] },
                { id: "datos", peso: 30, texto: "Lleva el nombre de la iglesia, la cantidad y la fecha.", formas: ["nombre de la iglesia", "cantidad", "fecha", "monto"] },
                { id: "cambio", peso: 30, texto: "Y dice si se dio algo a cambio; si solo hubo beneficios religiosos, lo dice así.", formas: ["a cambio", "beneficios religiosos", "bienes (ni|o) servicios"] },
              ],
              modelo: "Necesita un reconocimiento escrito de la iglesia, que puede ser una carta o un resumen anual. Lleva el nombre de la iglesia, la cantidad y la fecha, y dice si se dio algo a cambio o si solo hubo beneficios religiosos.",
            },
          },
          {
            apoyo: "Las ofrendas designadas se usan para lo que se dieron, lo señalado para una persona no se deduce, y lo que da cada hermano es privado",
            clave: {
              id: "pr-liderazgo-administracion-2-4-a7-2",
              tipo: "corta",
              pregunta: "¿Cómo maneja la iglesia las ofrendas designadas, y lo que alguien da señalado para una persona en particular?",
              ideas: [
                { id: "designadas", peso: 50, texto: "Las ofrendas designadas se usan para lo que se dieron: la de las misiones llega a las misiones.", formas: ["para lo que se (dieron|dio|dan|da)", "para lo que (fueron|fue) (dadas|dada|dados|dado)", "llega* a las misiones", "va* a las misiones", "para (las|el) (misiones|edificio)", "su proposito"] },
                { id: "persona", peso: 50, texto: "Lo señalado para una persona en particular no se deduce; la ayuda se da por medio de un fondo con criterios de la iglesia.", formas: ["no se deduce", "no es deducible", "no se puede deducir", "fondo", "criterios"] },
              ],
              errores: [
                { id: "deduce", texto: "Lo que se da señalado para una persona en particular no se deduce como donación.", formas: ["se puede deducir", "es deducible", "lo pueden deducir"], anula: "persona" },
              ],
              modelo: "Las ofrendas designadas se usan para lo que se dieron: la de las misiones llega a las misiones. Lo que se da señalado para una persona en particular no se deduce como donación, y la ayuda se da por medio de un fondo con criterios de la iglesia.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Los informes y la revisión
    "liderazgo-administracion-2-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué escogió Nehemías a los mayordomos de los almacenes del templo?", reverso: "Porque eran tenidos por fieles.", apoyo: "Nehemías eligió mayordomos tenidos por fieles" },
              { frente: "¿Qué le pidió el señor de la parábola al mayordomo?", reverso: "«Da cuenta de tu mayordomía».", apoyo: "En la parábola, el señor le pidió al mayordomo: «Da cuenta de tu mayordomía»" },
              { frente: "Si rendir cuentas no es un trámite, ¿qué es?", reverso: "La manera en que la iglesia ve que su dinero sirve a la obra.", apoyo: "Rendir cuentas no es un trámite: es la manera en que la iglesia ve que su dinero sirve a la obra" },
              { frente: "¿Qué hace un informe claro antes de que nazcan las sospechas?", reverso: "Responde las preguntas.", apoyo: "Un informe claro responde las preguntas antes de que nazcan las sospechas" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Por qué eran conocidos los que Nehemías eligió para el dinero?", reverso: "Por su fidelidad.", apoyo: "Los elegidos para el dinero eran conocidos por su fidelidad" },
              { frente: "Según la parábola del mayordomo, ¿quién da cuentas?", reverso: "Todo el que administra.", apoyo: "Todo el que administra da cuentas" },
              { frente: "Además de las entradas y los gastos, ¿qué muestran también los informes?", reverso: "Si la iglesia paga a tiempo lo que debe.", apoyo: "Los informes muestran también si la iglesia paga a tiempo lo que debe" },
              { frente: "¿Qué edifica rendir cuentas?", reverso: "La confianza.", apoyo: "Rendir cuentas edifica la confianza" },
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
            consigna: "Sobre por qué la iglesia rinde cuentas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Nehemías puso sobre los almacenes a mayordomos tenidos por fieles.", verdad: true, explica: "Los puso «porque eran tenidos por fieles, y ellos tenían que repartir a sus hermanos».", apoyo: "Nehemías eligió mayordomos tenidos por fieles", ref: "Nehemías 13:13" },
              { texto: "Solo el tesorero da cuentas; los demás que administran no tienen que hacerlo.", verdad: false, explica: "En la parábola, el señor le pidió al mayordomo: «Da cuenta de tu mayordomía». Todo el que administra da cuentas.", apoyo: "Todo el que administra da cuentas", ref: "Lucas 16:2" },
              { texto: "Rendir cuentas es solo un trámite que se cumple una vez al año.", verdad: false, explica: "Rendir cuentas no es un trámite: es la manera en que la iglesia ve que su dinero sirve a la obra.", apoyo: "Rendir cuentas no es un trámite: es la manera en que la iglesia ve que su dinero sirve a la obra" },
            ],
          },
          {
            consigna: "Sobre los informes y lo que enseña la Biblia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los informes muestran también si la iglesia paga a tiempo lo que debe.", verdad: true, explica: "«No debáis a nadie nada, sino el amaros unos a otros»: los informes muestran también si la iglesia paga a tiempo lo que debe.", apoyo: "Los informes muestran también si la iglesia paga a tiempo lo que debe", ref: "Romanos 13:8" },
              { texto: "Un informe claro responde las preguntas antes de que nazcan las sospechas.", verdad: true, explica: "Así es: un informe claro responde las preguntas antes de que nazcan las sospechas.", apoyo: "Un informe claro responde las preguntas antes de que nazcan las sospechas" },
              { texto: "Los que Nehemías eligió para el dinero eran conocidos por ser ricos.", verdad: false, explica: "Eran conocidos por su fidelidad: «porque eran tenidos por fieles».", apoyo: "Los elegidos para el dinero eran conocidos por su fidelidad", ref: "Nehemías 13:13" },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada informe con quién lo recibe y qué lleva.",
            pares: [
              ["El informe mensual", "Al consejo: entradas, gastos, saldos y la comparación con el presupuesto"],
              ["El informe trimestral o anual", "A la iglesia: un resumen claro, con gráficas y sin lo que da cada uno"],
              ["El informe de los fondos designados", "Cuánto entró para cada fondo y cuánto se usó"],
              ["La revisión anual", "Lo que encontraron los revisores y el plan para corregirlo"],
            ],
            apoyo: "Quién recibe cada informe y qué lleva",
            explica: "El mensual va al consejo, con entradas, gastos, saldos y la comparación con el presupuesto; el trimestral o anual, a la iglesia, con un resumen claro y sin lo que da cada uno; el de los fondos designados dice cuánto entró y cuánto se usó; y la revisión anual, lo que encontraron los revisores y el plan para corregirlo.",
          },
          {
            consigna: "Une cada parte del trabajo de rendir cuentas con lo que pide la lección.",
            pares: [
              ["Los fondos designados", "Se informan aparte: cuánto entró y cuánto se usó"],
              ["La revisión anual", "La hacen personas que no manejan el dinero, o un contador"],
              ["Los hallazgos", "Se informan al consejo con un plan para corregirlos"],
              ["El resumen a la iglesia", "Claro, con gráficas sencillas y sin lo que da cada uno"],
            ],
            apoyo: "Los hallazgos: lo que se encuentra se informa al consejo con un plan para corregirlo",
            explica: "Los fondos designados se informan aparte; la revisión anual la hacen personas que no manejan el dinero o un contador independiente; los hallazgos se informan al consejo con un plan para corregirlos; y el resumen a la iglesia es claro, con gráficas sencillas y sin lo que da cada uno.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa qué se hace con lo que encuentra la revisión anual.",
            texto: "Lo que encuentran los [[revisores]] se informa al [[consejo]] con un [[plan]] para corregirlo.",
            distractores: ["vecinos", "periódico", "castigo"],
            errores: {
              vecinos: "La revisión la hacen personas que no manejan el dinero, o un contador independiente.",
              "periódico": "Los hallazgos se informan al consejo.",
              castigo: "Se informa con un plan para corregirlo: la revisión anual no es para buscar culpables, sino para mejorar los controles.",
            },
            apoyo: "Lo que encontraron los revisores y el plan para corregirlo",
            explica: "Lo que encuentran los revisores se informa al consejo con un plan para corregirlo. La revisión anual no es para buscar culpables, sino para mejorar los controles.",
          },
          {
            consigna: "Completa cómo se le informa a la iglesia.",
            texto: "Cada [[trimestre]] o cada año, la iglesia recibe un [[resumen]] claro, con [[gráficas]] sencillas y sin datos de lo que da cada uno.",
            distractores: ["domingo", "sermón", "deudas"],
            errores: {
              domingo: "A la iglesia se le informa cada trimestre o cada año.",
              "sermón": "La iglesia recibe un resumen claro de los números.",
              deudas: "El resumen lleva gráficas sencillas y no dice lo que da cada uno.",
            },
            apoyo: "Cada trimestre o cada año, a la iglesia: un resumen claro, con gráficas sencillas y sin datos de lo que da cada uno",
            explica: "A la iglesia se le informa cada trimestre o cada año con un resumen claro, con gráficas sencillas y sin datos de lo que da cada uno; al consejo, cada mes.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre los informes y la revisión tiene un error. Tócala.",
            frases: [
              "Cada mes, el consejo recibe lo que entró, lo que se gastó y los saldos.",
              "Los fondos designados se informan aparte: cuánto entró y cuánto se usó.",
              "La revisión anual la hace el mismo tesorero que maneja el dinero.",
              "Las iglesias no tienen que presentar al IRS el Formulario 990.",
            ],
            malo: 2,
            correccion: "La revisión anual la hacen personas que no manejan el dinero, o un contador independiente.",
            apoyo: "La revisión anual: personas que no manejan el dinero revisan los registros, o un contador independiente hace una revisión o una auditoría",
            explica: "La revisión anual la hacen personas que no manejan el dinero, o un contador independiente que hace una revisión o una auditoría. Y como las iglesias no presentan el Formulario 990, los informes a la iglesia importan todavía más.",
          },
          {
            consigna: "Una de estas frases sobre un informe que aclara tiene un error. Tócala.",
            frases: [
              "Un informe que aclara cabe en una página con los totales.",
              "Un informe que aclara explica por qué un gasto subió.",
              "Un informe que aclara trae veinte páginas de números sin explicar.",
              "Un informe que aclara compara los totales con el presupuesto.",
            ],
            malo: 2,
            correccion: "Veinte páginas de números sin explicar confunden: un informe que aclara es una página con los totales y la comparación con el presupuesto.",
            apoyo: "Aclara: una página con los totales y la comparación con el presupuesto. Confunde: veinte páginas de números sin explicar",
            explica: "Un informe que aclara es una página con los totales y la comparación con el presupuesto, y explica por qué un gasto subió.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 6, presentarlo con una página sencilla, responder las preguntas con calma y guardar el informe en el archivo",
            ref: "Lucas 16:2",
            situacion: "Eres el tesorero de la iglesia, y te toca presentar el informe del segundo trimestre en la reunión de la iglesia.",
            escenas: [
              {
                id: "e1",
                narra: "Tienes todos los movimientos del trimestre. Debes decidir cómo preparar el informe.",
                pregunta: "¿Qué preparas?",
                opciones: [
                  { texto: "Una página con los totales y la comparación con el presupuesto.", valor: 2, explica: "Un informe que aclara es una página con los totales y la comparación con el presupuesto.", siguiente: "e2" },
                  { texto: "Las veinte páginas de movimientos, para que nadie diga que escondes algo.", valor: 0, explica: "Veinte páginas de números sin explicar confunden.", siguiente: "e1b" },
                  { texto: "Una página con los totales del trimestre, sin compararlos con nada más.", valor: 1, explica: "Los totales ayudan, pero se comparan con el presupuesto y se marcan las diferencias grandes.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al repartir las veinte páginas, los hermanos se miran confundidos y nadie entiende los números.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Resumes en una página los totales y la comparación con el presupuesto.", valor: 2, explica: "Un informe que aclara es una página con los totales y la comparación con el presupuesto.", siguiente: "e2" },
                  { texto: "Les dices que, si leen con calma las veinte páginas, lo entenderán todo solos.", valor: 0, explica: "Veinte páginas de números sin explicar confunden: el informe que aclara explica.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El gasto del local subió mucho este trimestre: el aire acondicionado se reparó y costó más de lo previsto.",
                pregunta: "¿Cómo lo presentas?",
                opciones: [
                  { texto: "Explicas en una frase por qué subió ese gasto.", valor: 2, explica: "Se explica cada diferencia en una frase: un informe que aclara explica por qué un gasto subió." },
                  { texto: "No lo mencionas, y dejas que cada uno saque sus conclusiones.", valor: 0, explica: "Un informe que confunde deja que cada uno adivine." },
                  { texto: "Lo marcas en rojo en la página, pero sin decir a qué se debe.", valor: 1, explica: "Marcar las diferencias grandes está bien, pero también se explica cada una en una frase." },
                ],
              },
              {
                id: "e3",
                narra: "Al terminar, un hermano pregunta con tono fuerte por qué se gastó tanto en el aire acondicionado.",
                pregunta: "¿Cómo respondes?",
                opciones: [
                  { texto: "Con calma, explicando otra vez la reparación.", valor: 2, explica: "Un informe que aclara responde las preguntas con calma." },
                  { texto: "Te molestas y le dices que confíe, sin hacer tantas preguntas.", valor: 0, explica: "Un informe que confunde se molesta cuando alguien pregunta." },
                  { texto: "Le dices que lo hablarán otro día, sin responder su pregunta ahora.", valor: 1, explica: "No respondes de mala manera, pero el que presenta responde las preguntas con calma, y la respuesta ya la tienes." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 5, revisarlo con el pastor y con otra persona del equipo de finanzas antes de presentarlo",
            ref: "Nehemías 13:13",
            situacion: "Eres el tesorero, y el domingo presentarás el informe del trimestre a la iglesia. Ya sacaste los totales y los comparaste con el presupuesto.",
            escenas: [
              {
                id: "e1",
                narra: "Faltan dos días para la reunión, y el informe ya está escrito.",
                pregunta: "¿Qué haces antes de presentarlo?",
                opciones: [
                  { texto: "Lo revisas con el pastor y con otra persona del equipo de finanzas.", valor: 2, explica: "Antes de presentarlo, el informe se revisa con el pastor y con otra persona del equipo de finanzas.", siguiente: "e2" },
                  { texto: "Lo presentas así, sin que nadie más lo vea, porque tú conoces los números.", valor: 0, explica: "El informe se revisa con el pastor y con otra persona del equipo de finanzas antes de presentarlo.", siguiente: "e1b" },
                  { texto: "Se lo mandas al pastor para que lo lea, sin repasarlo con nadie más.", valor: 1, explica: "El pastor sí lo revisa, y también otra persona del equipo de finanzas.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "En la reunión, un hermano descubre que una suma del informe está mal, y se arma un murmullo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Reconoces el error, lo corriges y desde ahora lo revisas antes con otros.", valor: 2, explica: "El informe se revisa con el pastor y con otra persona del equipo de finanzas antes de presentarlo: así se evitan errores.", siguiente: "e2" },
                  { texto: "Le dices al hermano que seguro sumó mal él, y sigues adelante con la reunión.", valor: 0, explica: "El que presenta responde las preguntas con calma; y revisar el informe antes con otros evita los errores.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En el informe también están el fondo del edificio y el de las misiones.",
                pregunta: "¿Cómo los muestras?",
                opciones: [
                  { texto: "Aparte: cuánto entró para cada fondo y cuánto se usó.", valor: 2, explica: "Los fondos designados se muestran aparte: cuánto entró para cada uno y cuánto se usó." },
                  { texto: "Sumados con las ofrendas generales, para que el informe sea más corto.", valor: 0, explica: "Los fondos designados van aparte, como el del edificio y el de las misiones." },
                  { texto: "Solo con lo que queda en cada fondo, sin decir cuánto se usó.", valor: 1, explica: "Se dice cuánto entró para cada fondo y cuánto se usó." },
                ],
              },
              {
                id: "e3",
                narra: "Una hermana pregunta si en el informe se puede ver cuánto dio cada familia.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que no: el informe no lleva lo que da cada uno.", valor: 2, explica: "El resumen a la iglesia es claro, con gráficas sencillas y sin datos de lo que da cada uno." },
                  { texto: "Que sí, y lees en voz alta la lista de lo que dio cada familia.", valor: 0, explica: "El informe a la iglesia va sin datos de lo que da cada uno." },
                  { texto: "Que sí, pero solo los nombres de las familias que dieron más.", valor: 0, explica: "El informe a la iglesia va sin datos de lo que da cada uno: tampoco los de quienes dieron más." },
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
            apoyo: "Nehemías eligió mayordomos tenidos por fieles, el señor de la parábola pidió que el mayordomo diera cuenta de su mayordomía",
            ref: "Nehemías 13:13",
            clave: {
              id: "pr-liderazgo-administracion-2-5-a7-1",
              tipo: "corta",
              pregunta: "Con Nehemías 13:13 y la parábola del mayordomo, explica por qué la iglesia rinde cuentas de su dinero.",
              ideas: [
                { id: "fieles", peso: 35, texto: "Nehemías puso sobre los almacenes a mayordomos tenidos por fieles.", formas: ["fiel*", "fidelidad", "tenidos por fieles"] },
                { id: "cuenta", peso: 35, texto: "Todo el que administra da cuentas: el señor le pidió al mayordomo que diera cuenta de su mayordomía.", formas: ["da* cuenta*", "dar cuenta*", "diera cuenta*", "rend* cuenta*", "rind* cuenta*", "todo el que administra"] },
                { id: "obra", peso: 30, texto: "Rendir cuentas es la manera en que la iglesia ve que su dinero sirve a la obra, y edifica la confianza.", formas: ["sirve a la obra", "la obra", "confianza", "sospecha*", "preguntas"] },
              ],
              modelo: "Porque Nehemías puso sobre los almacenes a mayordomos tenidos por fieles, y en la parábola el señor le pidió al mayordomo que diera cuenta de su mayordomía: todo el que administra da cuentas. Así la iglesia ve que su dinero sirve a la obra.",
            },
          },
          {
            apoyo: "Rendir cuentas edifica la confianza",
            ref: "Lucas 16:2",
            clave: {
              id: "pr-liderazgo-administracion-2-5-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que rendir cuentas a la iglesia es solo un trámite. ¿Qué le respondes?",
              ideas: [
                { id: "tramite", peso: 40, texto: "Rendir cuentas no es un trámite: es la manera en que la iglesia ve que su dinero sirve a la obra.", formas: ["sirve a la obra", "a la obra", "no es (un|solo|solamente) (tramite|requisito)", "la manera en que"] },
                { id: "administra", peso: 30, texto: "Todo el que administra da cuentas.", formas: ["todo el que administra", "da* cuenta*", "mayordom*", "administr*"] },
                { id: "confianza", peso: 30, texto: "Un informe claro responde las preguntas antes de que nazcan las sospechas, y edifica la confianza.", formas: ["confianza", "sospecha*", "preguntas"] },
              ],
              errores: [
                { id: "es-tramite", texto: "Rendir cuentas no es un trámite: es la manera en que la iglesia ve que su dinero sirve a la obra.", formas: ["es (solo|solamente) un tramite"], anula: "tramite" },
              ],
              modelo: "Le respondo que rendir cuentas no es un trámite: es la manera en que la iglesia ve que su dinero sirve a la obra. Todo el que administra da cuentas, y un informe claro responde las preguntas y edifica la confianza.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. El sostén del pastor y de los empleados
    "liderazgo-administracion-2-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿De qué son dignos los que trabajan en predicar y enseñar?", reverso: "De doble honor.", apoyo: "Los que trabajan en predicar y enseñar son dignos de doble honor" },
              { frente: "¿De qué es digno el obrero, según Jesús y Pablo?", reverso: "De su salario.", apoyo: "el obrero es digno de su salario" },
              { frente: "¿Qué hace el que es enseñado en la palabra con el que lo instruye?", reverso: "Lo hace partícipe de toda cosa buena.", apoyo: "el que es enseñado comparte lo bueno con el que lo instruye" },
              { frente: "¿Cómo deja a su pastor una iglesia que no lo cuida?", reverso: "Con deudas y preocupaciones.", apoyo: "Una iglesia que no cuida a su pastor lo deja con deudas y preocupaciones" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿A qué expone al pastor una iglesia que le paga sin orden?", reverso: "A problemas con los impuestos.", apoyo: "una que lo paga sin orden lo expone a problemas con los impuestos" },
              { frente: "¿Qué piden la Biblia y la ley sobre el sostén del pastor?", reverso: "La Biblia, sostenerlo con dignidad; la ley, hacerlo bien.", apoyo: "La Biblia pide sostener con dignidad al que trabaja en la Palabra, y la ley pide hacerlo bien" },
              { frente: "¿Qué es también cuidar al que nos enseña?", reverso: "Obedecer a Dios.", apoyo: "Cuidar al que nos enseña también es obedecer a Dios" },
              { frente: "¿A quiénes les dijo Jesús que el obrero es digno de su salario?", reverso: "A los que enviaba.", apoyo: "Jesús dijo a los que enviaba: «el obrero es digno de su salario»" },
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
            consigna: "Pablo habló de los ancianos que gobiernan bien. ¿De qué son dignos, sobre todo los que predican y enseñan? Toca las palabras que lo dicen.",
            texto: "Los ancianos que gobiernan bien, sean tenidos por dignos de [[doble honor]], mayormente los que trabajan en predicar y enseñar",
            apoyo: "Los que trabajan en predicar y enseñar son dignos de doble honor",
            ref: "1 Timoteo 5:17",
            explica: "Pablo enseñó que los ancianos que gobiernan bien «sean tenidos por dignos de doble honor, mayormente los que trabajan en predicar y enseñar», porque «Digno es el obrero de su salario».",
          },
          {
            consigna: "Pablo dijo qué hace el que es enseñado en la palabra. ¿Qué hace con el que lo instruye? Toca las palabras que lo dicen.",
            texto: "El que es enseñado en la palabra, [[haga partícipe de toda cosa buena]] al que lo instruye",
            apoyo: "el que es enseñado comparte lo bueno con el que lo instruye",
            ref: "Gálatas 6:6",
            explica: "«El que es enseñado en la palabra, haga partícipe de toda cosa buena al que lo instruye»: cuidar al que nos enseña también es obedecer a Dios.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada regla con lo que dice la lección.",
            pares: [
              ["La asignación para vivienda", "No paga impuesto sobre la renta; se designa por escrito antes de pagarla"],
              ["El Seguro Social del pastor", "Lo paga como trabajador por cuenta propia, no por la nómina"],
              ["Los reembolsos con un plan", "Lo reembolsado no es salario"],
              ["Los empleados que no son ministros", "La iglesia retiene sus impuestos y guarda los registros"],
              ["Los conflictos de interés", "Nadie decide su propio salario, ni el de un familiar"],
            ],
            apoyo: "La asignación para vivienda (sección 107): la parte del pago del pastor designada para su vivienda no paga impuesto sobre la renta, pero la iglesia debe designarla por escrito antes de pagarla",
            explica: "La asignación para vivienda no paga impuesto sobre la renta, y la iglesia la designa por escrito antes de pagarla; el Seguro Social del pastor lo paga él como trabajador por cuenta propia; lo reembolsado con un plan no es salario; a los empleados que no son ministros la iglesia les retiene sus impuestos; y nadie decide su propio salario.",
          },
          {
            consigna: "¿Qué regla se cumple en cada ejemplo? Une cada uno con su regla.",
            pares: [
              ["El consejo designa por escrito la vivienda antes de pagarla", "La asignación para vivienda"],
              ["El pastor guarda el recibo del viaje y devuelve lo que sobró", "Los reembolsos de gastos"],
              ["La iglesia retiene los impuestos del conserje", "Los empleados que no son ministros"],
              ["El pastor no vota cuando el consejo aprueba su salario", "Los conflictos de interés"],
              ["El pastor paga el SECA como trabajador por cuenta propia", "El Seguro Social del pastor"],
            ],
            apoyo: "Los reembolsos de gastos: con un plan que pida que el gasto sea del ministerio, que tenga su comprobante y que se devuelva lo que sobre, lo reembolsado no es salario",
            explica: "Designar la vivienda por escrito antes de pagarla es la regla de la asignación para vivienda; guardar el recibo y devolver lo que sobra, la de los reembolsos; retener los impuestos del conserje, la de los empleados que no son ministros; que el pastor no vote su salario, la de los conflictos de interés; y pagar el SECA por cuenta propia, la del Seguro Social del pastor.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre las reglas del IRS para el pastor, según la lección: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La asignación para vivienda se puede designar en abril, cuando ya se pagó todo el año.", verdad: false, explica: "La iglesia debe designarla por escrito antes de pagarla; decidirla en abril, cuando ya se pagó todo el año, es un sostén improvisado.", apoyo: "Ordenado: la asignación para vivienda se designa antes de pagarla. Improvisado: se decide en abril, cuando ya se pagó todo el año" },
              { texto: "La asignación para vivienda sí entra en el cálculo del Seguro Social del pastor.", verdad: true, explica: "No paga impuesto sobre la renta, pero sí entra en el cálculo del Seguro Social del ministro.", apoyo: "y la asignación para vivienda sí entra en ese cálculo" },
              { texto: "Con un plan de reembolsos, lo reembolsado no es salario.", verdad: true, explica: "Con un plan que pida que el gasto sea del ministerio, que tenga su comprobante y que se devuelva lo que sobre, lo reembolsado no es salario.", apoyo: "lo reembolsado no es salario" },
            ],
          },
          {
            consigna: "Sobre el sostén del pastor y de los empleados: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Por sus servicios de ministro, el pastor paga su Seguro Social por la nómina de la iglesia.", verdad: false, explica: "Lo paga como trabajador por cuenta propia (SECA), no por la nómina, salvo que haya pedido a tiempo la exención.", apoyo: "por sus servicios de ministro lo paga como trabajador por cuenta propia (SECA), no por la nómina" },
              { texto: "De sus empleados que no son ministros, la iglesia guarda los registros de la nómina al menos 4 años.", verdad: true, explica: "La iglesia retiene sus impuestos, presenta sus formularios de la nómina y guarda esos registros al menos 4 años.", apoyo: "la iglesia retiene sus impuestos, presenta sus formularios de la nómina y guarda esos registros al menos 4 años" },
              { texto: "Las reglas de los ministros no cambian, así que basta con revisarlas una sola vez.", verdad: false, explica: "Los detalles cambian con los años: se revisan cada año en la Publicación 517 del IRS o con un contador.", apoyo: "Los detalles cambian con los años: se revisan cada año en la Publicación 517 del IRS o con un contador" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un sostén ordenado o un sostén improvisado? Lleva cada frase a su grupo.",
            grupos: ["Un sostén ordenado", "Un sostén improvisado"],
            frases: [
              { texto: "El consejo aprueba cada año el paquete por escrito", grupo: 0 },
              { texto: "La vivienda se designa antes de pagarla", grupo: 0 },
              { texto: "Los gastos del ministerio se reembolsan con comprobantes", grupo: 0 },
              { texto: "El paquete se escribe en el acta y se revisa cada año", grupo: 0 },
              { texto: "Se le da al pastor lo que sobra cada mes", grupo: 1 },
              { texto: "La vivienda se decide en abril, cuando ya se pagó el año", grupo: 1 },
              { texto: "Se le da una cantidad fija sin cuentas", grupo: 1 },
            ],
            apoyo: "Ordenado: el consejo aprueba cada año el paquete del pastor por escrito. Improvisado: se le da lo que sobra cada mes",
            explica: "Un sostén ordenado se aprueba cada año por escrito, designa la vivienda antes de pagarla y reembolsa con comprobantes; uno improvisado da lo que sobra, decide la vivienda cuando ya se pagó y da una cantidad fija sin cuentas.",
          },
          {
            consigna: "¿Así se arma bien el paquete del pastor, o no? Lleva cada frase a su grupo.",
            grupos: ["Así se arma bien", "Así no se arma"],
            frases: [
              { texto: "Mirar lo que la iglesia puede dar según su presupuesto", grupo: 0 },
              { texto: "Agregar el ahorro para el retiro y las vacaciones", grupo: 0 },
              { texto: "Sugerirle al pastor un contador que conozca las reglas", grupo: 0 },
              { texto: "Escribir en el acta lo que se aprobó", grupo: 0 },
              { texto: "Que el pastor vote su propio salario en el consejo", grupo: 1 },
              { texto: "Pagar todo el año y designar la vivienda después", grupo: 1 },
              { texto: "Darle una cantidad fija para gastos, sin comprobantes", grupo: 1 },
            ],
            apoyo: "Paso 6, aprobar todo en el consejo sin que el pastor vote su propio salario, escribirlo en el acta y revisarlo cada año",
            explica: "El consejo mira el presupuesto, agrega el retiro y las vacaciones, le sugiere un contador al pastor y escribe todo en el acta; el pastor no vota su propio salario, la vivienda se designa antes de pagarla y los gastos se reembolsan con comprobantes.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "La iglesia va a tener su primer pastor con un salario de tiempo completo, y el consejo prepara su paquete de compensación",
            ref: "1 Timoteo 5:17-18",
            titulo: "El primer pastor de tiempo completo",
            relato: [
              "Tu iglesia va a tener, por primera vez, un pastor de tiempo completo. Eres parte del consejo que prepara su paquete de compensación.",
              "Un hermano propone: Démosle cada mes lo que sobre, y ya veremos lo demás.",
              "El pastor, por su parte, pregunta cómo funcionará lo de la vivienda y lo de sus gastos del ministerio.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezan a decidir cuánto darle?",
                opciones: [
                  { texto: "Orando y mirando lo que la iglesia puede dar según su presupuesto.", bien: true, explica: "El primer paso es orar y mirar lo que la iglesia puede dar según su presupuesto, sin olvidar las demás partidas." },
                  { texto: "Dándole cada mes lo que sobre, como propuso el hermano, y ver después.", explica: "Darle lo que sobra cada mes es un sostén improvisado: el consejo aprueba cada año el paquete por escrito." },
                  { texto: "Copiando el salario más alto que paguen otras iglesias de la ciudad.", explica: "Se mira lo que la iglesia puede dar según su presupuesto, sin olvidar las demás partidas." },
                ],
                apoyo: "Paso 1, orar y mirar lo que la iglesia puede dar según su presupuesto, sin olvidar las demás partidas",
                explica: "El primer paso es orar y mirar lo que la iglesia puede dar según su presupuesto, sin olvidar las demás partidas.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hacen con la asignación para vivienda?",
                opciones: [
                  { texto: "La designan por escrito antes de pagarla, junto con el salario.", bien: true, explica: "Se define el salario y, por escrito y antes de pagar, la parte designada como asignación para vivienda." },
                  { texto: "La deciden en abril del año siguiente, cuando ya se le haya pagado todo.", explica: "La asignación para vivienda se designa antes de pagarla; decidirla cuando ya se pagó todo el año es un sostén improvisado." },
                  { texto: "Le dicen al pastor que la decida él solo, cuando quiera y sin papeles.", explica: "La iglesia debe designarla por escrito antes de pagarla, y nadie decide su propio salario." },
                ],
                apoyo: "Paso 2, definir el salario y, por escrito y antes de pagar, la parte designada como asignación para vivienda",
                explica: "La parte designada para su vivienda no paga impuesto sobre la renta, pero la iglesia debe designarla por escrito antes de pagarla.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo se manejarán sus gastos del ministerio?",
                opciones: [
                  { texto: "Con un plan de reembolsos: comprobantes y devolución de lo que sobre.", bien: true, explica: "La iglesia aprueba un plan de reembolsos para los gastos del ministerio, con comprobantes y devolución de lo que sobre." },
                  { texto: "Con una cantidad fija cada mes, sin pedirle nunca cuentas de en qué la usa.", explica: "Darle una cantidad fija sin cuentas es un sostén improvisado: los gastos del ministerio se reembolsan con comprobantes." },
                  { texto: "Que los pague él de su salario, porque los gastos del ministerio son suyos.", explica: "La iglesia aprueba un plan de reembolsos para los gastos del ministerio." },
                ],
                apoyo: "Paso 4, aprobar un plan de reembolsos para los gastos del ministerio, con comprobantes y devolución de lo que sobre",
                explica: "Con un plan que pida que el gasto sea del ministerio, que tenga su comprobante y que se devuelva lo que sobre, lo reembolsado no es salario.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, aprobar todo en el consejo sin que el pastor vote su propio salario, escribirlo en el acta y revisarlo cada año",
                clave: {
                  id: "pr-liderazgo-administracion-2-6-a6-1",
                  tipo: "corta",
                  pregunta: "El paquete ya está listo. ¿Cómo lo aprueba el consejo, y qué hace con él después?",
                  ideas: [
                    { id: "voto", peso: 40, texto: "Lo aprueba el consejo sin que el pastor vote su propio salario.", formas: ["sin que el pastor vote", "sin que vote", "sin el voto del pastor", "no vot*", "propio salario", "conflicto* de interes"] },
                    { id: "acta", peso: 30, texto: "Se escribe en el acta.", formas: ["acta", "por escrito", "escrib*"] },
                    { id: "revisa", peso: 30, texto: "Se revisa cada año, con un contador que conozca las reglas de los ministros.", formas: ["cada ano", "revis*", "contador*"] },
                  ],
                  modelo: "El consejo lo aprueba sin que el pastor vote su propio salario, y lo escribe en el acta. Después lo revisa cada año, con la ayuda de un contador que conozca las reglas de los ministros.",
                },
              },
            ],
          },
          {
            apoyo: "Los conflictos de interés: nadie decide su propio salario, ni el de un familiar",
            ref: "Gálatas 6:6",
            titulo: "La revisión del paquete",
            relato: [
              "Es diciembre, y el consejo revisa el paquete del pastor para el año que viene, como hace cada año.",
              "En el consejo está el hermano del pastor. El pastor pide un aumento, y el tesorero no sabe bien cómo se paga el Seguro Social de un ministro.",
              "Además, la iglesia acaba de contratar a un hermano para la limpieza y el mantenimiento, que no es ministro.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Quiénes votan el nuevo salario del pastor?",
                opciones: [
                  { texto: "El consejo, sin el pastor y sin su hermano.", bien: true, explica: "Nadie decide su propio salario, ni el de un familiar: ni el pastor ni su hermano votan ese salario." },
                  { texto: "Todo el consejo, también el pastor, que conoce mejor sus necesidades.", explica: "Nadie decide su propio salario: el pastor no vota su propio salario." },
                  { texto: "El hermano del pastor, que es el que mejor sabe lo que él necesita.", explica: "Nadie decide su propio salario, ni el de un familiar." },
                ],
                apoyo: "Los conflictos de interés: nadie decide su propio salario, ni el de un familiar",
                explica: "Nadie decide su propio salario, ni el de un familiar: ni el pastor ni su hermano votan ese salario.",
              },
              {
                tipo: "situacion",
                pregunta: "El tesorero pregunta cómo paga el pastor su Seguro Social por sus servicios de ministro. ¿Qué le dices?",
                opciones: [
                  { texto: "Que él lo paga por cuenta propia, salvo que pidiera a tiempo la exención.", bien: true, explica: "Por sus servicios de ministro lo paga como trabajador por cuenta propia (SECA), no por la nómina, salvo que haya pedido a tiempo la exención." },
                  { texto: "Que la iglesia se lo descuenta por la nómina, como a cualquier otro empleado.", explica: "Por sus servicios de ministro lo paga como trabajador por cuenta propia (SECA), no por la nómina." },
                  { texto: "Que la asignación para vivienda no cuenta para su Seguro Social, y se deja fuera.", explica: "La asignación para vivienda sí entra en el cálculo del Seguro Social del ministro." },
                ],
                apoyo: "El Seguro Social del pastor: por sus servicios de ministro lo paga como trabajador por cuenta propia (SECA), no por la nómina, salvo que haya pedido a tiempo la exención; y la asignación para vivienda sí entra en ese cálculo",
                explica: "Lo paga como trabajador por cuenta propia (SECA), no por la nómina, salvo que haya pedido a tiempo la exención; y la asignación para vivienda sí entra en ese cálculo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hace la iglesia con el pago del hermano de la limpieza?",
                opciones: [
                  { texto: "Retiene sus impuestos, presenta sus formularios y guarda los registros.", bien: true, explica: "De los empleados que no son ministros, la iglesia retiene sus impuestos, presenta sus formularios de la nómina y guarda esos registros al menos 4 años." },
                  { texto: "Le paga en efectivo, sin papeles ni impuestos, porque no es un ministro.", explica: "De los empleados que no son ministros, la iglesia retiene sus impuestos y presenta sus formularios de la nómina." },
                  { texto: "Le pide que pague su Seguro Social por cuenta propia, igual que el pastor.", explica: "Lo de la cuenta propia es para los servicios de ministro; a los empleados que no son ministros la iglesia les retiene sus impuestos." },
                ],
                apoyo: "Los empleados que no son ministros: la iglesia retiene sus impuestos, presenta sus formularios de la nómina y guarda esos registros al menos 4 años",
                explica: "De los empleados que no son ministros, la iglesia retiene sus impuestos, presenta sus formularios de la nómina y guarda esos registros al menos 4 años.",
              },
              {
                tipo: "explica",
                apoyo: "Los detalles cambian con los años: se revisan cada año en la Publicación 517 del IRS o con un contador",
                clave: {
                  id: "pr-liderazgo-administracion-2-6-a6-2",
                  tipo: "corta",
                  pregunta: "El tesorero quiere usar las mismas reglas de hace cinco años. ¿Qué le aconsejas, según la lección?",
                  ideas: [
                    { id: "cambian", peso: 50, texto: "Que los detalles cambian con los años: las reglas de los ministros son especiales y cambian.", formas: ["cambian", "cambia*", "son especiales", "especiales"] },
                    { id: "revisar", peso: 50, texto: "Que se revisan cada año en la Publicación 517 del IRS o con un contador que las conozca.", formas: ["517", "publicacion", "contador*", "cada ano", "revis*"] },
                  ],
                  modelo: "Le aconsejo no usar las reglas viejas, porque los detalles cambian con los años y las reglas de los ministros son especiales. Hay que revisarlas cada año en la Publicación 517 del IRS o con un contador que las conozca.",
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
            apoyo: "Los que trabajan en predicar y enseñar son dignos de doble honor, el obrero es digno de su salario, y el que es enseñado comparte lo bueno con el que lo instruye",
            ref: "1 Timoteo 5:17-18",
            clave: {
              id: "pr-liderazgo-administracion-2-6-a7-1",
              tipo: "corta",
              pregunta: "Con 1 Timoteo 5:17-18 y Gálatas 6:6, explica por qué la iglesia sostiene con dignidad a su pastor.",
              ideas: [
                { id: "honor", peso: 35, texto: "Los que trabajan en predicar y enseñar son dignos de doble honor.", formas: ["doble honor", "honor", "dignos de"] },
                { id: "salario", peso: 35, texto: "El obrero es digno de su salario.", formas: ["digno de su salario", "obrero", "salario", "su paga", "su sueldo"] },
                { id: "comparte", peso: 30, texto: "El que es enseñado comparte lo bueno con el que lo instruye.", formas: ["compart*", "haga participe", "participe", "toda cosa buena", "lo bueno", "lo instruye", "le ensena"] },
              ],
              modelo: "Porque los que trabajan en predicar y enseñar son dignos de doble honor, y el obrero es digno de su salario. Además, el que es enseñado en la palabra comparte toda cosa buena con el que lo instruye.",
            },
          },
          {
            apoyo: "Cuidar al que nos enseña también es obedecer a Dios",
            ref: "Gálatas 6:6",
            clave: {
              id: "pr-liderazgo-administracion-2-6-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que el pastor debería servir sin recibir nada de la iglesia. ¿Qué le respondes con la Biblia?",
              ideas: [
                { id: "salario", peso: 40, texto: "El obrero es digno de su salario, y los que predican y enseñan son dignos de doble honor.", formas: ["digno de su salario", "salario", "doble honor", "honor", "obrero"] },
                { id: "comparte", peso: 30, texto: "El que es enseñado comparte toda cosa buena con el que lo instruye.", formas: ["compart*", "haga participe", "participe", "toda cosa buena", "lo bueno", "lo instruye", "le ensena"] },
                { id: "obedecer", peso: 30, texto: "Cuidar al que nos enseña también es obedecer a Dios.", formas: ["obedec*", "obediencia", "cuidar al que nos ensena", "la biblia pide", "con dignidad"] },
              ],
              modelo: "Le respondo que el obrero es digno de su salario, y que los que trabajan en predicar y enseñar son dignos de doble honor. El que es enseñado comparte toda cosa buena con el que lo instruye, y cuidar al que nos enseña también es obedecer a Dios.",
            },
          },
        ],
      },
    ],
  },
};
