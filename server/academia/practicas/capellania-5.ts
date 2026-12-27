/**
 * Las prácticas de la materia `capellania-5` (especialidad «Capellanía»), «Marco legal y ético del capellán». Hechas
 * solo con lo que dice cada lección (server/academia/contenido/capellania-5.ts), con la guía de docs/academia-practicas.md.
 *
 * Todo se mira desde quien sirve como capellán en una institución (el hospital, la cárcel, el ejército, el albergue): la
 * libertad religiosa y la regla de realizar o facilitar, lo que se guarda y lo que se reporta (la regla 505 y sus
 * límites), la integridad con el dinero y los regalos, los registros, la privacidad y las redes, el aval, la supervisión y
 * el código de ética, y la norma que limita frente a la orden de pecar. No se repiten las actividades de «Ética y límites
 * del consejero» (familia-consejeria-5). El plazo para reportar un abuso en Texas se escribe como lo dice la lección:
 * enseguida. Lo legal es una guía general, no un consejo legal.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_CAPELLANIA_5: PracticasMateria = {
  materia: "capellania-5",
  mision: {
    titulo: "Tu primer turno como capellán del condado",
    intro:
      "El hospital del condado te aceptó como capellán voluntario, y la cárcel te pidió ayudar los fines de semana. Antes de tu primer turno, la supervisora quiere ver que conoces el marco legal y ético del capellán: por qué hay capellanes en las instituciones públicas y cómo servir a todos sin presionar a nadie, qué se guarda y qué se reporta enseguida, cómo responder cuando te ofrecen dinero o regalos, qué se escribe y qué se publica, a quién le rindes cuentas y qué hacer cuando la ley y la conciencia chocan. Repasa las seis lecciones para tener lista cada respuesta.",
    cierre:
      "Ya conoces el marco legal y ético del capellán: sirves a todos sin presionar a nadie, realizas lo que tu fe te permite y facilitas lo demás; guardas la confianza y reportas enseguida el abuso; no recibes dinero ni regalos de valor; escribes solo lo necesario y no cuentas la historia de nadie sin su permiso; rindes cuentas a tu iglesia, a tu supervisor y a tu código de ética; y obedeces a Dios antes que a los hombres, con respeto. Lo legal es una guía general, no un consejo legal: ante la duda, pregunta.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La libertad religiosa y el lugar del capellán
    "capellania-5-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿En qué instituciones de los Estados Unidos hay capellanes?", reverso: "En el ejército, las prisiones, los hospitales, la policía y el Congreso.", apoyo: "En los Estados Unidos hay capellanes en el ejército, en las prisiones, en los hospitales, en la policía y en el Congreso" },
              { frente: "¿Qué dos cosas dice la Primera Enmienda sobre la religión?", reverso: "Que el gobierno no puede establecer una religión oficial ni impedir que las personas practiquen libremente su fe.", apoyo: "La Primera Enmienda de la Constitución dice dos cosas sobre la religión" },
              { frente: "¿Por qué hay capellanes en las instituciones públicas?", reverso: "Porque el soldado lejos de casa, el preso y el enfermo internado no pueden ir a su iglesia.", apoyo: "el soldado lejos de casa, el preso y el enfermo internado no pueden ir a su iglesia, y el capellán lleva hasta ellos la atención espiritual" },
              { frente: "¿Qué rechazó en 1985 un tribunal federal de apelaciones, en el caso Katcoff v. Marsh?", reverso: "Una demanda contra los capellanes del ejército.", apoyo: "En 1985, en el caso Katcoff v. Marsh, un tribunal federal de apelaciones rechazó una demanda contra los capellanes del ejército" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Por qué rechazó el tribunal la demanda contra los capellanes del ejército?", reverso: "Porque sin ellos muchos soldados no podrían practicar su fe.", apoyo: "porque sin ellos muchos soldados no podrían practicar su fe" },
              { frente: "Según la Primera Enmienda, ¿qué no puede establecer el gobierno?", reverso: "Una religión oficial.", apoyo: "el gobierno no puede establecer una religión oficial" },
              { frente: "¿A quiénes sirve el capellán en una institución pública?", reverso: "A todos, de todas las creencias o de ninguna.", apoyo: "En la institución: sirve a todos, de todas las creencias o de ninguna" },
              { frente: "¿Qué hace el capellán con la atención religiosa que no puede dar?", reverso: "La facilita: busca a otro capellán o a una persona de la fe de quien la pide.", apoyo: "facilitan la que no pueden dar, buscando a otro capellán o a una persona de la fe de quien la pide" },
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
            consigna: "Sobre la Primera Enmienda y los capellanes: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La Primera Enmienda no permite que el gobierno establezca una religión oficial.", verdad: true, explica: "Es una de las dos cosas que dice sobre la religión: el gobierno no puede establecer una religión oficial.", apoyo: "La Primera Enmienda no permite una religión oficial y protege la libre práctica de la fe" },
              { texto: "Los capellanes de las instituciones públicas existen para darle al gobierno una religión oficial.", verdad: false, explica: "El gobierno no puede tener una religión oficial: los capellanes existen porque tampoco puede impedir que las personas practiquen libremente su fe.", apoyo: "Los capellanes de las instituciones públicas existen por lo segundo" },
              { texto: "En 1985, un tribunal federal de apelaciones rechazó una demanda contra los capellanes del ejército.", verdad: true, explica: "Fue el caso Katcoff v. Marsh: el tribunal rechazó la demanda porque sin los capellanes muchos soldados no podrían practicar su fe.", apoyo: "En 1985, en el caso Katcoff v. Marsh, un tribunal federal de apelaciones rechazó una demanda contra los capellanes del ejército" },
            ],
          },
          {
            consigna: "Sobre por qué hay capellanes en las instituciones públicas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El capellán lleva la atención espiritual al soldado lejos de casa, al preso y al enfermo internado.", verdad: true, explica: "Ellos no pueden ir a su iglesia, y el capellán lleva hasta ellos la atención espiritual.", apoyo: "el capellán lleva hasta ellos la atención espiritual" },
              { texto: "En el caso Katcoff v. Marsh, el tribunal ordenó sacar a los capellanes del ejército.", verdad: false, explica: "Al revés: el tribunal rechazó la demanda contra los capellanes del ejército, porque sin ellos muchos soldados no podrían practicar su fe.", apoyo: "un tribunal federal de apelaciones rechazó una demanda contra los capellanes del ejército, porque sin ellos muchos soldados no podrían practicar su fe" },
              { texto: "La Primera Enmienda le permite al gobierno impedir que las personas practiquen su fe.", verdad: false, explica: "Al contrario: el gobierno no puede impedir que las personas practiquen libremente su fe.", apoyo: "no puede impedir que las personas practiquen libremente su fe" },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Jesús enseñó a distinguir. ¿Qué hay que darle a Dios? Toca las palabras que lo dicen.",
            texto: "Dad, pues, a César lo que es de César, y a Dios [[lo que es de Dios]]",
            apoyo: "El creyente respeta a las autoridades, pero su conciencia le pertenece a Dios",
            ref: "Mateo 22:21",
            explica: "Jesús enseñó: «Dad, pues, a César lo que es de César, y a Dios lo que es de Dios». El creyente respeta a las autoridades, pero su conciencia le pertenece a Dios.",
          },
          {
            consigna: "Pablo le pide algo a toda persona. ¿A quiénes hay que someterse? Toca las palabras que lo dicen.",
            texto: "Sométase toda persona [[a las autoridades superiores]]; porque no hay autoridad sino de parte de Dios",
            apoyo: "la Biblia pide someterse a las autoridades y orar por ellas",
            ref: "Romanos 13:1",
            explica: "Pablo pide: «Sométase toda persona a las autoridades superiores; porque no hay autoridad sino de parte de Dios». Y pide también orar por los que gobiernan.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre el creyente y las autoridades tiene un error. Tócala.",
            frases: [
              "Jesús enseñó a dar a César lo que es de César, y a Dios lo que es de Dios.",
              "Pablo pide que toda persona se someta a las autoridades superiores.",
              "La Biblia pide orar por los que gobiernan.",
              "El creyente le entrega su conciencia a las autoridades.",
            ],
            malo: 3,
            correccion: "El creyente respeta a las autoridades, pero su conciencia le pertenece a Dios.",
            apoyo: "El creyente respeta a las autoridades, pero su conciencia le pertenece a Dios",
            ref: "Mateo 22:21",
            explica: "El creyente respeta a las autoridades, se somete a ellas y ora por ellas, pero su conciencia le pertenece a Dios.",
          },
          {
            consigna: "Una de estas frases sobre lo que pide la Biblia tiene un error. Tócala.",
            frases: [
              "Según Pablo, no hay autoridad sino de parte de Dios.",
              "Jesús enseñó que al César también hay que darle lo que es de Dios.",
              "Pablo pide orar por los que gobiernan, para vivir quieta y reposadamente.",
              "El creyente respeta a las autoridades.",
            ],
            malo: 1,
            correccion: "Jesús enseñó a dar a César lo que es de César, y a Dios lo que es de Dios.",
            apoyo: "Jesús enseñó a dar a César lo que es de César y a Dios lo que es de Dios",
            ref: "Mateo 22:21",
            explica: "Jesús enseñó a distinguir: a César lo que es de César, y a Dios lo que es de Dios. La conciencia del creyente le pertenece a Dios.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es servir en una iglesia o servir en una institución pública? Lleva cada frase a su grupo.",
            grupos: ["En una iglesia", "En una institución pública"],
            frases: [
              { texto: "Sirve a los que comparten su fe", grupo: 0 },
              { texto: "Predica e invita a la fe", grupo: 0 },
              { texto: "Sirve a todos, de todas las creencias o de ninguna", grupo: 1 },
              { texto: "Ofrece su ayuda, y habla de su fe cuando se lo piden", grupo: 1 },
              { texto: "Rinde cuentas también a las normas del lugar", grupo: 1, explica: "En la institución rinde cuentas a su pastor y a su iglesia, y también a las normas y a la autoridad de la institución." },
            ],
            apoyo: "En la iglesia: sirve a los que comparten su fe. En la institución: sirve a todos, de todas las creencias o de ninguna",
            explica: "En la iglesia sirve a los que comparten su fe, y predica e invita a la fe. En la institución sirve a todos, de todas las creencias o de ninguna: ofrece su ayuda, habla de su fe cuando se lo piden y rinde cuentas también a las normas y a la autoridad de la institución.",
          },
          {
            consigna: "El hermano Andrés es pastor de una iglesia y también capellán de la cárcel. ¿Lo hace como pastor o como capellán? Lleva cada frase a su grupo.",
            grupos: ["Como pastor en su iglesia", "Como capellán en la cárcel"],
            frases: [
              { texto: "Predica el domingo e invita a todos a la fe", grupo: 0 },
              { texto: "Atiende a los hermanos que comparten su fe", grupo: 0 },
              { texto: "Hace un llamado a la fe al final del culto", grupo: 0 },
              { texto: "Visita a un preso que no tiene ninguna religión", grupo: 1 },
              { texto: "Le habla de Cristo a un preso que se lo pide", grupo: 1 },
              { texto: "Sigue las normas y la autoridad del director del lugar", grupo: 1 },
              { texto: "Busca un líder de su fe para un preso de otra religión", grupo: 1, explica: "Es la regla de realizar o facilitar: lo que no puede dar, lo facilita buscando a una persona de la fe de quien la pide." },
            ],
            apoyo: "En la iglesia: predica e invita a la fe. En la institución: ofrece su ayuda, y habla de su fe cuando se lo piden",
            explica: "Como pastor sirve a los que comparten su fe, y predica e invita a la fe. Como capellán sirve a todos, de todas las creencias o de ninguna: habla de Cristo cuando se lo piden, sigue las normas de la institución y facilita la atención que no puede dar.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "En una institución pública, el capellán sirve a todos, realiza lo que su fe le permite y facilita lo demás, sin presionar a nadie",
            situacion: "Eres capellán voluntario en la cárcel del condado, y esta semana te toca visitar el pabellón de los hombres.",
            escenas: [
              {
                id: "e1",
                narra: "Un preso de otra religión te pide que un líder de su fe venga a visitarlo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Buscas con la cárcel, por sus medios, a un líder de su fe que lo visite.", valor: 2, explica: "El capellán facilita la atención que no puede dar, buscando a una persona de la fe de quien la pide: así nadie se queda sin atención.", siguiente: "e2" },
                  { texto: "Le dices que mejor hable contigo, porque tú le vas a mostrar la única verdad.", valor: 0, explica: "En la institución, el capellán no usa su cargo para presionar a nadie: facilita la atención que no puede dar.", siguiente: "e1b" },
                  { texto: "Le dices que eso no te toca a ti, y sigues tu visita con los demás presos.", valor: 0, explica: "Así alguien se queda sin atención: el capellán sirve a todos y facilita la atención que no puede dar.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "El preso se molesta y te dice que ya no quiere más visitas del capellán.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pides disculpas y buscas con la cárcel a un líder de su fe.", valor: 2, explica: "Respetar la fe de otro no es negar la propia: el capellán facilita la atención que no puede dar.", siguiente: "e2" },
                  { texto: "Vuelves cada día a insistirle, hasta que acepte cambiar de religión.", valor: 0, explica: "El capellán no presiona a nadie a cambiar de religión: en la institución no usa su cargo para presionar a nadie.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Otro preso, que no tiene ninguna religión, está muy triste porque murió su madre.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le ofreces tu compañía y tu ayuda, sin presionarlo con tu fe.", valor: 2, explica: "En la institución, el capellán sirve a todos, de todas las creencias o de ninguna: ofrece su ayuda, y habla de su fe cuando se lo piden." },
                  { texto: "No lo visitas, porque el capellán solo atiende a los que tienen alguna fe.", valor: 0, explica: "En la institución, el capellán sirve a todos, de todas las creencias o de ninguna." },
                  { texto: "Aprovechas su dolor para decirle que se arrepienta antes de que sea tarde.", valor: 0, explica: "El capellán no aprovecha el dolor de nadie para que cambie de religión: en la institución no usa su cargo para presionar a nadie." },
                ],
              },
              {
                id: "e3",
                narra: "Días después, ese mismo preso te pregunta por qué tú tienes tanta paz.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le respondes con mansedumbre y respeto, y le hablas de Cristo.", valor: 2, explica: "El capellán sigue siendo cristiano y habla de Cristo cuando se lo piden, con mansedumbre y respeto." },
                  { texto: "Le dices que en una cárcel del gobierno no puedes hablar de tu fe.", valor: 0, explica: "Respetar la fe de otro no es negar la propia: el capellán habla de Cristo cuando se lo piden." },
                  { texto: "Le dices que solo le contarás más si promete ir a tu iglesia al salir.", valor: 0, explica: "En la institución, el capellán ofrece su ayuda y no usa su cargo para presionar a nadie." },
                ],
              },
            ],
          },
          {
            apoyo: "Así nadie se queda sin atención, y nadie tiene que actuar contra su conciencia",
            situacion: "Eres capellana del hospital del condado, y estás de turno el fin de semana.",
            escenas: [
              {
                id: "e1",
                narra: "Una paciente de otra religión te pide un lugar tranquilo para orar a su hora.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "La ayudas a conseguirlo, según las normas del hospital.", valor: 2, explica: "Así se respeta su fe: el capellán ayuda a cada persona a practicar su fe, según las normas de la institución." },
                  { texto: "Le dices que la capilla es solo para los que oran a Cristo.", valor: 0, explica: "En la institución, el capellán sirve a todos, de todas las creencias o de ninguna." },
                  { texto: "Le consigues el lugar solo si antes te deja orar por ella a tu manera.", valor: 0, explica: "Poner esa condición es presionarla: en la institución, el capellán no usa su cargo para presionar a nadie." },
                ],
              },
              {
                id: "e2",
                narra: "La familia de un paciente te pide un rito de su religión que tu fe no te permite realizar.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Buscas a otro capellán o a una persona de su fe que lo realice.", valor: 2, explica: "Los capellanes realizan la atención que su fe y su conciencia les permiten, y facilitan la que no pueden dar." },
                  { texto: "Lo realizas igual, aunque vaya contra tu conciencia, para no quedar mal.", valor: 0, explica: "Nadie tiene que actuar contra su conciencia: lo que el capellán no puede dar, lo facilita." },
                  { texto: "Les dices que no puedes, y te vas sin ofrecerles ninguna otra ayuda.", valor: 0, explica: "Así se quedan sin atención: el capellán facilita la que no puede dar, buscando a otro capellán o a una persona de su fe." },
                ],
              },
              {
                id: "e3",
                narra: "Un enfermero te dice: Aprovecha que los pacientes están débiles para que se conviertan.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que en el hospital no usas tu cargo para presionar a nadie.", valor: 2, explica: "Respetar la fe de otro no es negar la propia, pero en la institución el capellán no usa su cargo para presionar a nadie." },
                  { texto: "Que tiene razón, y que por eso visitarás primero a los más graves.", valor: 0, explica: "El capellán no aprovecha la enfermedad de nadie para que cambie de religión." },
                  { texto: "Que nunca más hablarás de tu fe, aunque un paciente te lo pida.", valor: 0, explica: "El capellán sigue siendo cristiano y habla de Cristo cuando se lo piden." },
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
            apoyo: "La Primera Enmienda no permite una religión oficial y protege la libre práctica de la fe",
            clave: {
              id: "pr-capellania-5-1-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo protege la Primera Enmienda la libertad religiosa, y por qué hay capellanes en las instituciones públicas?",
              ideas: [
                { id: "oficial", peso: 35, negativa: true, texto: "El gobierno no puede establecer una religión oficial.", formas: ["(no|ni) (puede|pueda|debe|permite|deja) (establecer|establezca|tener|tenga|imponer|imponga|crear|cree) (una|la|ninguna) religion", "religion oficial", "religion del (gobierno|estado)"] },
                { id: "practica", peso: 35, texto: "Y no puede impedir que las personas practiquen libremente su fe.", formas: ["practi* libremente", "libre* (practica|practicar)", "libertad (de|para) (practicar|creer|vivir)", "(practi*|viv*) (su|la|sus) (fe|religion|creencia*)", "(fe|religion) con libertad", "(no|ni) (puede|pueda|debe) (impedir|prohibir|impedirles|prohibirles)"] },
                { id: "capellanes", peso: 30, negativa: true, texto: "Hay capellanes porque el soldado lejos de casa, el preso y el enfermo internado no pueden ir a su iglesia.", formas: ["(no|ni) (pueden|puede|podrian|podria) ir a (su|la|una) iglesia", "lejos de casa", "soldado*", "(preso|presos|presa|presas)", "enferm*", "internad*", "atencion espiritual"] },
              ],
              errores: [
                { id: "religion-oficial", texto: "La Primera Enmienda no permite que el gobierno establezca una religión oficial.", formas: ["(puede|pueden|debe|deben|deberia|tiene|tienen) (establecer|tener|imponer|crear) (una|la) religion"], anula: "oficial" },
              ],
              modelo: "La Primera Enmienda dice que el gobierno no puede establecer una religión oficial ni impedir que las personas practiquen libremente su fe. Por eso hay capellanes: el soldado lejos de casa, el preso y el enfermo internado no pueden ir a su iglesia.",
            },
          },
          {
            apoyo: "por eso hay capellanes donde las personas no pueden ir a su iglesia, como reconoció el caso Katcoff v. Marsh en 1985",
            clave: {
              id: "pr-capellania-5-1-a7-2",
              tipo: "corta",
              pregunta: "Un amigo dice que, si el gobierno no puede tener una religión oficial, no debería haber capellanes en el ejército. ¿Qué le respondes?",
              ideas: [
                { id: "libre", peso: 35, texto: "Que la Primera Enmienda también protege la libre práctica de la fe: el gobierno no puede impedirla.", formas: ["libre* (practica|practicar)", "practi* libremente", "libertad (de|para) (practicar|creer)", "(no|ni) (puede|pueda|debe) (impedir|impedirla|impedirles|prohibir|prohibirles)", "(protege|defiende|garantiza|cuida) la (libre|libertad)", "practi* (su|la|sus) (fe|religion|creencia*)"] },
                { id: "soldados", peso: 35, negativa: true, texto: "Que el soldado lejos de casa no puede ir a su iglesia, y el capellán le lleva la atención espiritual.", formas: ["lejos de casa", "(no|ni) (pueden|puede|podrian|podria) ir a (su|la|una) iglesia", "atencion espiritual", "(no|ni) (podrian|podria|pueden|puede) practicar", "soldado*"] },
                { id: "katcoff", peso: 30, texto: "Que en 1985, en el caso Katcoff v. Marsh, un tribunal rechazó una demanda contra los capellanes del ejército.", formas: ["katcoff", "marsh", "1985", "tribunal*", "demanda*", "corte"] },
              ],
              errores: [
                { id: "razon", texto: "La Primera Enmienda también protege la libre práctica de la fe: por eso hay capellanes en el ejército.", formas: ["(tiene|tienes) razon", "(quitar|quiten|sacar|saquen|eliminar|eliminen) (los|a) capellanes"], anula: "libre" },
              ],
              modelo: "Le respondo que la Primera Enmienda también protege la libre práctica de la fe. El soldado lejos de casa no puede ir a su iglesia, y el capellán le lleva la atención espiritual. En 1985, en el caso Katcoff v. Marsh, un tribunal rechazó una demanda contra los capellanes del ejército.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Lo que se le cuenta al capellán
    "capellania-5-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le cuentan las personas al capellán?", reverso: "Lo que no le cuentan a nadie: pecados, miedos, secretos de familia.", apoyo: "Las personas le cuentan al capellán lo que no le cuentan a nadie: pecados, miedos, secretos de familia" },
              { frente: "¿Qué protege la regla 505 de las Reglas de Evidencia de Texas?", reverso: "Lo que una persona le dice en confianza a un ministro que la atiende como consejero espiritual.", apoyo: "La regla 505 de las Reglas de Evidencia de Texas protege lo que una persona le dice en confianza a un ministro que la atiende como consejero espiritual" },
              { frente: "Por la regla 505, ¿qué puede impedir la persona que habló en confianza?", reverso: "Que se revele en un juicio lo que dijo.", apoyo: "esa persona puede impedir que se revele en un juicio" },
              { frente: "¿Cuándo tiene límites la confianza que protege la ley?", reverso: "Cuando hay una vida en peligro o un niño que sufre.", apoyo: "pero tiene límites cuando hay una vida en peligro o un niño que sufre" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué conversaciones no cubre la regla 505, según los tribunales?", reverso: "Las que no buscaban consejo espiritual, como una reunión administrativa.", apoyo: "los tribunales han dicho que no cubre las conversaciones que no buscaban consejo espiritual, como una reunión administrativa" },
              { frente: "¿Qué hace con el secreto el de espíritu fiel?", reverso: "Lo guarda: el capellán es de espíritu fiel.", apoyo: "El capellán es de espíritu fiel" },
              { frente: "¿Para qué anima la Biblia a confesar las faltas?", reverso: "Para recibir oración.", apoyo: "La Biblia anima a confesar las faltas para recibir oración" },
              { frente: "Por la regla 505, ¿qué puede reclamar el ministro a favor de quien se le confió?", reverso: "El privilegio de impedir que se revele en un juicio.", apoyo: "el ministro puede reclamar ese privilegio a su favor" },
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
            consigna: "Completa lo que protege la regla 505 de Texas.",
            texto: "La regla 505 protege lo dicho en [[confianza]] a un ministro que atiende como [[consejero]] espiritual, y la persona puede [[impedir]] que se revele en un juicio.",
            distractores: ["público", "juez", "exigir"],
            errores: {
              "público": "La regla protege lo que se dice en confianza, no lo que se dice en público.",
              juez: "La regla protege lo que se le dice a un ministro que atiende como consejero espiritual.",
              exigir: "La persona puede impedir que se revele en un juicio, y el ministro puede reclamar ese privilegio a su favor.",
            },
            apoyo: "La regla 505 de las Reglas de Evidencia de Texas protege lo que una persona le dice en confianza a un ministro que la atiende como consejero espiritual",
            explica: "La regla 505 de las Reglas de Evidencia de Texas protege lo que una persona le dice en confianza a un ministro que la atiende como consejero espiritual: esa persona puede impedir que se revele en un juicio.",
          },
          {
            consigna: "Completa qué cubre la regla 505 y qué queda fuera.",
            texto: "La regla 505 cubre lo que una persona dice cuando busca [[consejo]] espiritual de un [[ministro]]; una [[reunión]] administrativa queda fuera.",
            distractores: ["permiso", "abogado", "confesión"],
            errores: {
              permiso: "La regla cubre lo que se dice cuando se busca consejo espiritual.",
              abogado: "La regla 505 protege lo que se le dice a un ministro que atiende como consejero espiritual.",
              "confesión": "Lo que se confiesa buscando consejo espiritual sí está protegido; lo que queda fuera es, por ejemplo, una reunión administrativa.",
            },
            apoyo: "No lo protege todo: los tribunales han dicho que no cubre las conversaciones que no buscaban consejo espiritual, como una reunión administrativa",
            explica: "La regla 505 no lo protege todo: los tribunales han dicho que no cubre las conversaciones que no buscaban consejo espiritual, como una reunión administrativa.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre los límites de lo que se guarda: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Si un capellán tiene motivos para creer que un niño sufre abuso, en Texas debe reportarlo enseguida.", verdad: true, explica: "En Texas, toda persona que tenga motivos para creer que un niño sufre abuso o negligencia debe reportarlo enseguida, también el clero (Código de Familia, sección 261.101).", apoyo: "toda persona que tenga motivos para creer que un niño sufre abuso o negligencia debe reportarlo enseguida, también el clero" },
              { texto: "El privilegio del clero le permite al capellán callar el abuso de un niño.", verdad: false, explica: "Los tribunales han dicho que el privilegio del clero no impide reportar el abuso de un niño.", apoyo: "los tribunales han dicho que el privilegio del clero no lo impide" },
              { texto: "En una prisión, el capellán reporta lo que la institución pide, como un plan de fuga.", verdad: true, explica: "Las reglas de la institución son uno de los límites: en un hospital o en una prisión, el capellán reporta lo que la institución pide, como un plan de fuga o de violencia.", apoyo: "en un hospital o en una prisión, el capellán reporta lo que la institución pide, como un plan de fuga o de violencia" },
            ],
          },
          {
            consigna: "Sobre el deber de defender al que no puede defenderse: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Proverbios manda defender al que no puede hablar por sí mismo.", verdad: true, explica: "«Abre tu boca por el mudo En el juicio de todos los desvalidos».", apoyo: "Pero también manda defender al que no puede hablar por sí mismo", ref: "Proverbios 31:8-9" },
              { texto: "Si una persona mayor sufre explotación, el capellán espera a que ella misma lo denuncie.", verdad: false, explica: "Quien tenga motivos para creer que una persona mayor o con discapacidad sufre abuso, negligencia o explotación debe reportarlo enseguida (Código de Recursos Humanos, sección 48.051).", apoyo: "quien tenga motivos para creer que sufre abuso, negligencia o explotación debe reportarlo enseguida" },
              { texto: "Si alguien piensa quitarse la vida, el capellán guarda el secreto y solo ora en silencio.", verdad: false, explica: "El peligro para una vida es un límite: si la persona piensa quitarse la vida o hacerle daño a otro, se busca ayuda de inmediato.", apoyo: "si la persona piensa quitarse la vida o hacerle daño a otro, se busca ayuda de inmediato" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "¿Qué regla de la lección se aplica a cada caso? Une cada caso con su regla.",
            pares: [
              ["El abuso o la negligencia de un niño", "Código de Familia, sección 261.101"],
              ["El abuso de una persona mayor o con discapacidad", "Código de Recursos Humanos, sección 48.051"],
              ["Lo que se le dice en confianza a un ministro", "Regla 505 de las Reglas de Evidencia de Texas"],
              ["Un plan de fuga o de violencia en una prisión", "Las reglas de la institución"],
            ],
            apoyo: "quien tenga motivos para creer que sufre abuso, negligencia o explotación debe reportarlo enseguida (Código de Recursos Humanos, sección 48.051)",
            explica: "Lo que se dice en confianza a un ministro lo protege la regla 505. Pero el abuso o la negligencia de un niño se reporta enseguida (Código de Familia, sección 261.101), el abuso de una persona mayor o con discapacidad también (Código de Recursos Humanos, sección 48.051), y un plan de fuga o de violencia se reporta según las reglas de la institución.",
          },
          {
            consigna: "Eres capellán en Texas. ¿Qué regla se aplica a cada caso? Une cada caso con su regla.",
            pares: [
              ["Una niña cuenta que un adulto de su casa la toca", "Código de Familia, sección 261.101"],
              ["Un anciano dice que su hijo le quita su pensión", "Código de Recursos Humanos, sección 48.051"],
              ["Una enfermera busca tu consejo espiritual en confianza", "Regla 505 de las Reglas de Evidencia de Texas"],
              ["Un preso te cuenta su plan para fugarse", "Las reglas de la institución"],
            ],
            apoyo: "y los tribunales han dicho que el privilegio del clero no lo impide (Código de Familia, sección 261.101)",
            explica: "El abuso de la niña se reporta enseguida (Código de Familia, sección 261.101), y la explotación del anciano también (Código de Recursos Humanos, sección 48.051). Lo que la enfermera dice buscando consejo espiritual lo protege la regla 505, y el plan de fuga se reporta según las reglas de la institución.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿El capellán lo guarda o no lo guarda? Lleva cada frase a su grupo.",
            grupos: ["Se guarda", "No se guarda"],
            frases: [
              { texto: "El pecado que la persona confiesa y del que se arrepiente", grupo: 0 },
              { texto: "Sus dudas de fe", grupo: 0 },
              { texto: "Sus problemas de familia", grupo: 0 },
              { texto: "Lo que no pone a nadie en peligro", grupo: 0 },
              { texto: "El abuso que está sufriendo un niño", grupo: 1 },
              { texto: "El plan de quitarse la vida", grupo: 1 },
              { texto: "El plan de hacerle daño a alguien", grupo: 1 },
              { texto: "Lo que la ley o la institución obligan a reportar", grupo: 1 },
            ],
            apoyo: "Se guarda: lo que no pone a nadie en peligro. No se guarda: lo que la ley o la institución obligan a reportar",
            explica: "Se guarda el pecado que la persona confiesa y del que se arrepiente, sus dudas de fe, sus problemas de familia y todo lo que no pone a nadie en peligro. No se guarda el abuso de un niño, el plan de quitarse la vida o de dañar a alguien, ni lo que la ley o la institución obligan a reportar.",
          },
          {
            consigna: "Eres capellán. ¿Lo guardas o no lo guardas? Lleva cada frase a su grupo.",
            grupos: ["Lo guardo", "No lo guardo"],
            frases: [
              { texto: "Un preso confiesa que robó hace años y se arrepiente", grupo: 0 },
              { texto: "Una enfermera te cuenta sus dudas de fe", grupo: 0 },
              { texto: "Un soldado te cuenta que pelea mucho con su esposa", grupo: 0 },
              { texto: "Un niño te cuenta que en su casa le pegan", grupo: 1 },
              { texto: "Un paciente te dice que esta noche se va a quitar la vida", grupo: 1 },
              { texto: "Un preso te cuenta su plan para escaparse", grupo: 1, explica: "En una prisión, el capellán reporta lo que la institución pide, como un plan de fuga o de violencia." },
              { texto: "Una señora mayor te dice que su hijo le quita su dinero", grupo: 1, explica: "Es la explotación de una persona mayor: se reporta enseguida (Código de Recursos Humanos, sección 48.051)." },
            ],
            apoyo: "Se guarda: sus dudas de fe y sus problemas de familia. No se guarda: el plan de quitarse la vida o de hacerle daño a alguien",
            explica: "Se guardan el pecado del que la persona se arrepiente, sus dudas de fe y sus problemas de familia. No se guardan el abuso de un niño o de una persona mayor, el plan de quitarse la vida ni lo que la institución pide reportar, como un plan de fuga.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El capellán guarda lo que no pone a nadie en peligro, y reporta lo que la ley y la institución piden",
            titulo: "Dos secretos en la cárcel",
            relato: [
              "Eres capellán voluntario en la cárcel del condado. Ramiro, un preso, te pide hablar contigo en confianza.",
              "Te cuenta que durante años le mintió a su esposa, y que se siente culpable y arrepentido. Luego, casi al despedirse, te dice que su hijo de diez años le contó por teléfono que el novio de su mamá le pega.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con lo que Ramiro te confesó de su esposa?",
                opciones: [
                  { texto: "Lo escuchas sin juzgarlo y guardas su confesión.", bien: true, explica: "El pecado que la persona confiesa y del que se arrepiente se guarda: no pone a nadie en peligro hoy, y le pertenece a él." },
                  { texto: "Se lo cuentas a su esposa, para que ella sepa toda la verdad.", explica: "La confesión de Ramiro no pone a nadie en peligro y le pertenece a él: se guarda." },
                  { texto: "Lo anotas con todo detalle en el informe de la cárcel, para que conste.", explica: "El pecado que la persona confiesa se guarda; en el informe se anota solo lo que pide la institución." },
                ],
                apoyo: "Se guarda: el pecado que la persona confiesa y del que se arrepiente",
                explica: "Se escucha sin juzgar y se acompaña en el arrepentimiento; la confesión se guarda, porque no pone a nadie en peligro hoy y le pertenece a él.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices a Ramiro sobre lo que le pasa a su hijo?",
                opciones: [
                  { texto: "Que eso no se puede callar, porque un niño está en peligro.", bien: true, explica: "Se le explica con calma que eso no se puede callar, porque un niño está en peligro." },
                  { texto: "Que no se preocupe, porque todo lo que te contó va a quedar en secreto.", explica: "El abuso que está sufriendo un niño no se guarda." },
                  { texto: "Que mejor esperen a ver si el niño vuelve a decir lo mismo otro día.", explica: "No se espera: el abuso de un niño se reporta enseguida." },
                ],
                apoyo: "No se guarda: el abuso que está sufriendo un niño",
                explica: "El abuso de un niño no se guarda: en Texas, toda persona que tenga motivos para creer que un niño sufre abuso debe reportarlo enseguida, también el clero.",
              },
              {
                tipo: "situacion",
                pregunta: "Terminada la visita, ¿qué haces?",
                opciones: [
                  { texto: "Lo reportas enseguida a la línea de abuso y avisas a tu supervisor.", bien: true, explica: "Se reporta enseguida a la línea de abuso de Texas y se avisa al supervisor, según las normas de la institución." },
                  { texto: "Vas a buscar al novio de la mamá para hablar con él y averiguar qué pasa.", explica: "El capellán no investiga por su cuenta ni enfrenta al adulto de la casa." },
                  { texto: "Lo reportas el mes que viene, cuando vuelvas a ver a Ramiro en la cárcel.", explica: "El abuso de un niño se reporta enseguida, no después." },
                ],
                apoyo: "Paso 5, no investigar por su cuenta ni enfrentar al adulto de la casa",
                explica: "Se reporta enseguida a la línea de abuso de Texas y se avisa al supervisor; el capellán no investiga por su cuenta ni enfrenta al adulto de la casa.",
              },
              {
                tipo: "explica",
                apoyo: "Se guarda: el pecado que la persona confiesa y del que se arrepiente. No se guarda: el abuso que está sufriendo un niño",
                clave: {
                  id: "pr-capellania-5-2-a6-1",
                  tipo: "corta",
                  pregunta: "Ramiro te pregunta por qué guardaste lo de su esposa, pero no lo de su hijo. ¿Qué le respondes?",
                  ideas: [
                    { id: "guarda", peso: 40, texto: "Lo de su esposa se guarda: es un pecado que confesó y del que se arrepiente, y no pone a nadie en peligro.", formas: ["(no|ni) (pone|ponia|ponen) a nadie en peligro", "(no|ni) (pone|ponia) en peligro a nadie", "pecado", "confes*", "arrepent*", "(te|le) pertenece"] },
                    { id: "nino", peso: 40, texto: "Lo de su hijo no se puede callar: un niño está en peligro, y su abuso se reporta enseguida.", formas: ["peligro", "abus*", "maltrat*", "(reporta*|report*|denuncia*) enseguida", "(no|ni) se puede callar", "(le|lo) (pega|pegan|golpea|golpean)"] },
                    { id: "ley", peso: 20, texto: "En Texas, toda persona debe reportarlo, también el clero.", formas: ["clero", "(la|una) ley", "texas", "toda persona", "todos (deben|debemos)", "(debo|debia|deber|debe|tengo) (reportar*|denunciar*)"] },
                  ],
                  errores: [
                    { id: "callar", texto: "El abuso de un niño no se guarda: se reporta enseguida.", formas: ["(debi|deberia|debo|debia) (guardarlo|callarlo|guardar|callar)", "(abuso|abusos) se (guarda|calla)"], anula: "nino" },
                  ],
                  modelo: "Le respondo que lo de su esposa lo guardé porque es un pecado que confesó y no pone a nadie en peligro. Lo de su hijo no se puede callar: un niño está en peligro, y en Texas también el clero debe reportarlo enseguida.",
                },
              },
            ],
          },
          {
            apoyo: "Se guarda: lo que no pone a nadie en peligro. No se guarda: lo que la ley o la institución obligan a reportar",
            titulo: "Lo que contó doña Carmen",
            relato: [
              "Eres capellana del hospital del condado. Doña Carmen, de ochenta años, te pide hablar a solas porque quiere contarte algo en secreto.",
              "Te cuenta que tiene dudas de fe desde que murió su esposo. Después, llorando, te dice que su nieto le saca el dinero de su pensión y que, si ella se queja, la deja sin comer.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Antes de que doña Carmen te cuente su secreto, ¿qué le dices?",
                opciones: [
                  { texto: "Que guardas lo que te cuenta, salvo una vida en peligro o un abuso.", bien: true, explica: "Así se lo dice el capellán con sencillez antes de que alguien le confíe algo, y nadie se siente traicionado después." },
                  { texto: "Que todo lo que te cuente quedará en secreto, pase lo que pase con ella.", explica: "No se promete guardarlo todo: el peligro para una vida y el abuso no se guardan." },
                  { texto: "Que todo lo que te cuente se lo vas a contar también hoy a su familia.", explica: "Se guarda lo que no pone a nadie en peligro, como sus dudas de fe y sus problemas de familia." },
                ],
                apoyo: "Antes de que alguien le confíe algo, el capellán puede decirle con sencillez que guarda lo que le cuentan, salvo cuando hay una vida en peligro o un niño, un anciano o una persona con discapacidad que sufre abuso",
                explica: "Antes de que alguien le confíe algo, el capellán puede decirle que guarda lo que le cuentan, salvo cuando hay una vida en peligro o un abuso. Así nadie se siente traicionado después.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con sus dudas de fe?",
                opciones: [
                  { texto: "Las guardas y la acompañas, porque no ponen a nadie en peligro.", bien: true, explica: "Sus dudas de fe y sus problemas de familia se guardan." },
                  { texto: "Las cuentas en el grupo de oración, para que todos oren por su fe.", explica: "Las dudas de fe se guardan: no ponen a nadie en peligro." },
                  { texto: "Las anotas en el expediente, para que las lean los médicos y las enfermeras.", explica: "Sus dudas de fe se guardan; en el expediente se anota solo lo que pide el hospital." },
                ],
                apoyo: "Se guarda: sus dudas de fe y sus problemas de familia",
                explica: "Sus dudas de fe se guardan, porque no ponen a nadie en peligro; el capellán la acompaña.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y lo que te contó de su nieto?",
                opciones: [
                  { texto: "Le explicas con calma que eso no se calla, y lo reportas enseguida.", bien: true, explica: "Es explotación y negligencia de una persona mayor: quien tenga motivos para creerlo debe reportarlo enseguida." },
                  { texto: "Lo guardas, porque doña Carmen te lo contó como un secreto y confía en ti.", explica: "El abuso de una persona mayor no se guarda, aunque lo cuente en secreto." },
                  { texto: "Llamas al nieto para decirle que deje de quitarle el dinero a su abuela.", explica: "El capellán no investiga por su cuenta ni enfrenta al que abusa: lo reporta." },
                ],
                apoyo: "quien tenga motivos para creer que sufre abuso, negligencia o explotación debe reportarlo enseguida",
                explica: "Que el nieto le quite su pensión y la deje sin comer es explotación y negligencia de una persona mayor: se reporta enseguida (Código de Recursos Humanos, sección 48.051).",
              },
              {
                tipo: "explica",
                apoyo: "Se guarda: lo que no pone a nadie en peligro. No se guarda: lo que la ley o la institución obligan a reportar",
                clave: {
                  id: "pr-capellania-5-2-a6-2",
                  tipo: "corta",
                  pregunta: "¿Por qué guardaste las dudas de fe de doña Carmen, pero no lo que te contó de su nieto?",
                  ideas: [
                    { id: "dudas", peso: 40, texto: "Sus dudas de fe se guardan, porque no ponen a nadie en peligro.", formas: ["(no|ni) (ponen|pone|ponian|ponia) a nadie en peligro", "(no|ni) (ponen|pone) en peligro", "(no|ni) (danan|dana|lastiman|lastima) a nadie", "(le|te) pertenece*", "(no|ni) (hay|habia) peligro"] },
                    { id: "abuso", peso: 40, texto: "Lo de su nieto es explotación y negligencia de una persona mayor, y se reporta enseguida.", formas: ["explota*", "abus*", "maltrat*", "negligencia", "(reporta*|report*|denuncia*) enseguida", "persona mayor", "sin comer", "(le|la) (quita|saca|roba|quitaba|sacaba|robaba)"] },
                    { id: "ley", peso: 20, texto: "Lo pide la ley de Texas (Código de Recursos Humanos, sección 48.051).", formas: ["(la|una) ley", "texas", "codigo", "recursos humanos", "obliga*", "(debo|debia|deber|debe|tengo) (reportar*|denunciar*)"] },
                  ],
                  errores: [
                    { id: "guardar", texto: "El abuso de una persona mayor no se guarda: se reporta enseguida.", formas: ["(debi|deberia|debo|debia) (guardarlo|callarlo|guardar|callar)", "(abuso|explotacion) se (guarda|calla)"], anula: "abuso" },
                  ],
                  modelo: "Sus dudas de fe las guardé porque no ponen a nadie en peligro. Lo de su nieto es explotación de una persona mayor, y la ley de Texas pide reportarlo enseguida.",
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
            apoyo: "también manda abrir la boca por el que no puede defenderse",
            ref: "Proverbios 31:8-9",
            clave: {
              id: "pr-capellania-5-2-a7-1",
              tipo: "corta",
              pregunta: "¿Cuáles son los límites de la confidencialidad del capellán, y por qué los apoya la Biblia?",
              ideas: [
                { id: "abuso", peso: 40, negativa: true, texto: "El abuso de un niño, de una persona mayor o de alguien con discapacidad se reporta enseguida.", formas: ["abus*", "negligencia", "explotacion", "maltrat*"] },
                { id: "vida", peso: 30, texto: "Si alguien piensa quitarse la vida o dañar a otro, se busca ayuda de inmediato; y se reporta lo que pide la institución.", formas: ["quitar* la vida", "suicid*", "hacer* dano", "(danar|dane|danara|danen) a (otro|otros|otra|alguien)", "vida en peligro", "peligro para (una|la|su) vida", "ayuda de inmediato", "plan de fuga", "fuga", "violencia", "(reglas|normas) de la institucion"] },
                { id: "boca", peso: 30, texto: "La Biblia manda abrir la boca por el que no puede defenderse.", formas: ["abr* (tu|la|su|nuestra|mi) boca", "mudo", "desvalidos", "(no|ni) (puede|pueden|podia) (defenderse|hablar)", "(defender|defenderlo|defenderla|defenderlos|defiende|defendemos) (al|a|los|las)"] },
              ],
              errores: [
                { id: "abuso-guarda", texto: "El abuso no se guarda: se reporta enseguida.", formas: ["(abuso|abusos) se (guarda|guardan|calla|callan)", "(callar|calla|callo|guardar|guarda|guardo) (el|un|los|ese) abus*"], anula: "abuso" },
              ],
              modelo: "El abuso de un niño o de una persona mayor se reporta enseguida. Si alguien piensa quitarse la vida o dañar a otro, se busca ayuda de inmediato. La Biblia manda abrir la boca por el que no puede defenderse.",
            },
          },
          {
            apoyo: "La confianza se guarda; la vida se defiende",
            clave: {
              id: "pr-capellania-5-2-a7-2",
              tipo: "corta",
              pregunta: "Un capellán dice: Lo que me cuentan en confianza no lo cuento nunca, pase lo que pase. ¿Qué le respondes?",
              ideas: [
                { id: "limites", peso: 40, negativa: true, texto: "Que la confidencialidad tiene límites: el abuso de un niño, de un anciano o de una persona con discapacidad se reporta enseguida.", formas: ["abus*", "negligencia", "explotacion", "maltrat*", "limites", "(reporta*|report*|denuncia*) enseguida"] },
                { id: "vida", peso: 30, texto: "Que si hay una vida en peligro, se busca ayuda de inmediato.", formas: ["quitar* la vida", "suicid*", "hacer* dano", "vida en peligro", "peligro", "ayuda de inmediato", "se defiende"] },
                { id: "privilegio", peso: 30, texto: "Que el privilegio del clero no impide reportar el abuso de un niño: también el clero debe reportarlo.", formas: ["privilegio", "clero", "(la|una) ley (pide|obliga|manda|dice)", "texas", "(tambien|aun) (el|los|un) (capellan|capellanes|ministro|ministros|pastor|pastores)", "(debe|deben|debemos) (reportar*|denunciar*)"] },
              ],
              errores: [
                { id: "razon", texto: "La confianza se guarda, pero la vida se defiende: el abuso y el peligro para una vida no se callan.", formas: ["(tiene|tienes) razon", "(esta|estas) bien (asi|eso)"], anula: "limites" },
                { id: "abuso-guarda", texto: "El abuso de un niño o de una persona mayor no se guarda: se reporta enseguida.", formas: ["(abuso|abusos) se (guarda|guardan|calla|callan)", "(callar|calla|callo|guardar|guarda|guardo) (el|un|los|ese) abus*"], anula: "limites" },
              ],
              modelo: "Le respondo que la confianza se guarda, pero tiene límites. El abuso de un niño o de una persona mayor se reporta enseguida, porque el privilegio del clero no lo impide. Y si hay una vida en peligro, se busca ayuda de inmediato.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La integridad del capellán
    "capellania-5-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué tiene que cuidar mucho su integridad el capellán?", reverso: "Porque atiende a las personas en su momento más débil.", apoyo: "El capellán atiende a las personas en su momento más débil" },
              { frente: "¿Qué cosas pueden convertirse en un abuso de confianza?", reverso: "Un regalo, un préstamo o una amistad mal llevada.", apoyo: "un regalo, un préstamo o una amistad mal llevada pueden convertirse en un abuso de confianza" },
              { frente: "¿Qué les dijo Pablo a los ancianos de Éfeso que nunca había codiciado?", reverso: "Ni la plata, ni el oro, ni el vestido de nadie.", apoyo: "Pablo no codició plata ni oro de nadie" },
              { frente: "¿Qué palabras de Jesús les recordó Pablo a los ancianos de Éfeso?", reverso: "Más bienaventurado es dar que recibir.", apoyo: "Más bienaventurado es dar que recibir" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo pide Pedro que se cuide al rebaño?", reverso: "No por ganancia deshonesta, sino con ánimo pronto.", apoyo: "Pedro pide servir sin ganancia deshonesta ni señorío" },
              { frente: "¿Cómo se manejaban las ofrendas, según 2 Corintios 8:20-21?", reverso: "Sin dar lugar a censura.", apoyo: "las ofrendas se manejaban sin dar lugar a censura" },
              { frente: "¿Qué detalle pequeño puede recibir el capellán, y cómo?", reverso: "Una tarjeta, según las normas de la institución.", apoyo: "un detalle pequeño, como una tarjeta, se recibe según las normas de la institución" },
              { frente: "¿Cómo se mide la integridad, según la lección?", reverso: "Por lo que se hace cuando nadie mira.", apoyo: "La integridad no se mide por lo que se ve, sino por lo que se hace cuando nadie mira" },
              { frente: "En Texas, ¿qué comete el ministro que se aprovecha de quien lo tiene como consejero?", reverso: "Un delito, si se aprovecha de su dependencia emocional (Código Penal, sección 22.011).", apoyo: "en Texas, el ministro que se aprovecha de la dependencia emocional de alguien que lo tiene como consejero espiritual comete un delito (Código Penal, sección 22.011)" },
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
            consigna: "Pablo se despidió de los ancianos de Éfeso. ¿Qué no había codiciado de nadie? Toca las palabras que lo dicen.",
            texto: "[[Ni plata ni oro ni vestido]] de nadie he codiciado",
            apoyo: "Pablo no codició plata ni oro de nadie",
            ref: "Hechos 20:33-35",
            explica: "Pablo dijo: «Ni plata ni oro ni vestido de nadie he codiciado». Por eso el capellán no recibe dinero ni regalos de valor de los que atiende.",
          },
          {
            consigna: "Pedro pide cuidar al rebaño. ¿Qué motivo no debe tener el que lo cuida? Toca las palabras que lo dicen.",
            texto: "no por [[ganancia deshonesta]], sino con ánimo pronto; no como teniendo señorío sobre los que están a vuestro cuidado",
            apoyo: "Pedro pide servir sin ganancia deshonesta ni señorío",
            ref: "1 Pedro 5:2-3",
            explica: "Pedro pide cuidar al rebaño «no por ganancia deshonesta, sino con ánimo pronto». El capellán da su tiempo sin esperar nada a cambio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada límite con lo que el capellán cuida en él.",
            pares: [
              ["El dinero", "No recibe préstamos ni regalos de valor de los que atiende"],
              ["Los favores", "No usa su cargo para conseguir votos o miembros para su iglesia"],
              ["El trato", "No tiene relaciones románticas con los que atiende"],
              ["El contacto físico", "Solo con permiso, y nunca a solas con un menor"],
              ["Los papeles dobles", "No es a la vez su capellán y su abogado, su médico o su socio"],
            ],
            apoyo: "Los límites que protegen a todos",
            explica: "El dinero: no recibe dinero, préstamos ni regalos de valor. Los favores: no usa su cargo para conseguir clientes, votos, donaciones o miembros. El trato: no tiene relaciones románticas con los que atiende. El contacto físico: solo con permiso, y nunca a solas con un menor. Los papeles dobles: no es a la vez el capellán y el abogado, el médico o el socio.",
          },
          {
            consigna: "¿Qué límite cuida el capellán en cada caso? Une cada caso con su límite.",
            pares: [
              ["No les vende productos a las familias que atiende", "El dinero"],
              ["No le pide a un preso que vote por su candidato", "Los favores"],
              ["No acepta una cita romántica con una paciente", "El trato"],
              ["Pide permiso antes de poner una mano en el hombro", "El contacto físico"],
              ["No se hace socio del negocio de un paciente", "Los papeles dobles"],
            ],
            apoyo: "El contacto físico: un apretón de manos o una mano en el hombro, solo con permiso, y nunca a solas con un menor",
            explica: "No vender nada cuida el dinero; no pedir votos cuida los favores; no tener relaciones románticas con los que atiende cuida el trato; pedir permiso cuida el contacto físico; y no hacerse socio de un paciente cuida los papeles dobles.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es servicio o es aprovechamiento? Lleva cada frase a su grupo.",
            grupos: ["Servicio", "Aprovechamiento"],
            frases: [
              { texto: "Da su tiempo sin esperar nada", grupo: 0 },
              { texto: "Invita a la fe con respeto", grupo: 0 },
              { texto: "Cuida que todo sea transparente", grupo: 0 },
              { texto: "Le cuenta a su supervisor el regalo que le ofrecieron", grupo: 0 },
              { texto: "Espera algo a cambio de su ayuda", grupo: 1 },
              { texto: "Usa el dolor de la persona para presionarla", grupo: 1 },
              { texto: "Hace las cosas a escondidas", grupo: 1 },
              { texto: "Le pide a un paciente una donación para su iglesia", grupo: 1, explica: "El capellán no usa su cargo para conseguir clientes, votos, donaciones o miembros para su iglesia." },
            ],
            apoyo: "Servicio: da su tiempo sin esperar nada. Aprovechamiento: espera algo a cambio de su ayuda",
            explica: "El servicio da su tiempo sin esperar nada, invita a la fe con respeto y cuida que todo sea transparente; el aprovechamiento espera algo a cambio, usa el dolor de la persona para presionarla y hace las cosas a escondidas.",
          },
          {
            consigna: "Lo que hace un capellán del hospital, ¿es servicio o aprovechamiento? Lleva cada frase a su grupo.",
            grupos: ["Servicio", "Aprovechamiento"],
            frases: [
              { texto: "Acompaña a una familia toda la noche sin pedir nada", grupo: 0 },
              { texto: "Habla de su fe con respeto a un paciente que le pregunta", grupo: 0 },
              { texto: "Deja que su supervisor sepa todo lo que recibe", grupo: 0 },
              { texto: "Le dice a un paciente grave que se convierta o se perderá", grupo: 1 },
              { texto: "Le pide un préstamo al hijo de un paciente", grupo: 1 },
              { texto: "Visita más a los pacientes que le dan regalos", grupo: 1 },
              { texto: "Recibe dinero de una familia sin que nadie lo sepa", grupo: 1 },
            ],
            apoyo: "Servicio: cuida que todo sea transparente. Aprovechamiento: hace las cosas a escondidas",
            explica: "Acompañar sin pedir nada, invitar a la fe con respeto y cuidar que todo sea transparente es servicio. Presionar con el dolor, pedir un préstamo, esperar regalos a cambio y recibir dinero a escondidas es aprovechamiento.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "La familia de un paciente que murió quiere darte un sobre con dinero. Ordena lo que haces, del primer paso al último.",
            pasos: [
              "Agradecerles con cariño el gesto",
              "Explicarles que el capellán no recibe dinero de las familias",
              "Mencionarles que pueden donar al programa de capellanía",
              "Contarle a tu supervisor lo que pasó",
              "Seguir acompañando a la familia en su duelo",
            ],
            apoyo: "Paso 2, explicarles con amabilidad que el capellán no recibe dinero de las familias que atiende",
            explica: "Primero se agradece el gesto y se explica con amabilidad que el capellán no recibe dinero; si desean dar, se les menciona que pueden donar al programa de capellanía o a una obra de ayuda. Después se le cuenta al supervisor y se sigue acompañando a la familia, sin que el dinero cambie nada.",
          },
          {
            consigna: "Un paciente que sigue internado quiere regalarte un reloj muy caro. Ordena lo que haces, del primer paso al último.",
            pasos: [
              "Le agradeces con cariño su gesto",
              "Le explicas que no recibes regalos de valor de los que atiendes",
              "Si desea dar, le mencionas una obra de ayuda o el programa de capellanía",
              "Le cuentas a tu supervisor lo que pasó",
              "Lo sigues visitando como a todos, sin que el regalo cambie nada",
            ],
            apoyo: "Paso 3, si desean dar, mencionarles que pueden donar al programa de capellanía o a una obra de ayuda, según las normas del hospital",
            explica: "Se agradece el gesto, se explica que el capellán no recibe regalos de valor, se menciona la obra de ayuda o el programa de capellanía, se le cuenta al supervisor y se sigue sirviendo como a todos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "La integridad no se mide por lo que se ve, sino por lo que se hace cuando nadie mira",
            situacion: "Eres capellán de la cárcel del condado desde hace un año, y los presos y sus familias te tienen mucho cariño.",
            escenas: [
              {
                id: "e1",
                narra: "A la salida, la esposa de un preso quiere darte un sobre con doscientos dólares, sin que nadie se entere.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le agradeces el gesto y le explicas que no recibes dinero.", valor: 2, explica: "El capellán no recibe dinero de los que atiende ni acepta un sobre en privado: la integridad se ve en lo que se hace cuando nadie mira.", siguiente: "e2" },
                  { texto: "Lo aceptas, porque nadie se va a enterar y lo vas a usar para bien.", valor: 0, explica: "La integridad no se mide por lo que se ve, sino por lo que se hace cuando nadie mira.", siguiente: "e1b" },
                  { texto: "Le dices que te lo guarde y que te lo dé otro día, fuera de la cárcel.", valor: 0, explica: "No se acepta el sobre en privado ni se guarda para después.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Al día siguiente te sientes incómodo, y piensas si debes contarlo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Devuelves el dinero y le cuentas a tu supervisor lo que pasó.", valor: 2, explica: "Si el capellán no se sentiría cómodo con que su supervisor o su iglesia lo supieran, no lo hace; y le cuenta a su supervisor lo que pasó.", siguiente: "e2" },
                  { texto: "No dices nada, porque si se sabe podrías perder tu puesto de capellán.", valor: 0, explica: "El servicio cuida que todo sea transparente; el aprovechamiento hace las cosas a escondidas.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un preso que era mecánico te ofrece arreglarte el carro gratis cuando salga, en agradecimiento.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que le agradeces, pero que no puedes aceptar un regalo así.", valor: 2, explica: "El capellán no recibe regalos de valor de los que atiende: da su tiempo sin esperar nada." },
                  { texto: "Que sí, porque un favor no es dinero y nadie te lo podría criticar.", valor: 0, explica: "Un arreglo gratis es un regalo de valor: el capellán no lo recibe de los que atiende." },
                  { texto: "Que sí, y que a cambio lo vas a visitar más que a los otros presos.", valor: 0, explica: "El servicio da su tiempo sin esperar nada; el aprovechamiento espera algo a cambio." },
                ],
              },
              {
                id: "e3",
                narra: "Un candidato a alcalde te pide que recomiendes su nombre a las familias de los presos.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le dices con respeto que no usas tu cargo para conseguir votos.", valor: 2, explica: "Los favores: el capellán no usa su cargo para conseguir clientes, votos, donaciones o miembros para su iglesia." },
                  { texto: "Aceptas, porque es cristiano y te prometió ayudar a la capellanía.", valor: 0, explica: "Aunque prometa ayudar, el capellán no usa su cargo para conseguir votos." },
                  { texto: "Aceptas, pero solo se lo recomiendas a las familias que más te quieren.", valor: 0, explica: "El capellán no usa su cargo para conseguir votos, ni con unos ni con otros." },
                ],
              },
            ],
          },
          {
            apoyo: "Una regla sencilla ayuda: si el capellán no se sentiría cómodo con que su supervisor o su iglesia lo supieran, no lo hace",
            situacion: "Eres capellana del hospital y llevas semanas acompañando a don Julio, un paciente con una enfermedad larga.",
            escenas: [
              {
                id: "e1",
                narra: "El hijo de don Julio vende seguros, y te ofrece uno con un gran descuento por cuidar a su papá.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le agradeces, pero le explicas que no aceptas ese trato especial.", valor: 2, explica: "Un descuento así es un regalo de valor: el capellán no lo recibe de los que atiende, y todo lo hace con transparencia." },
                  { texto: "Lo aceptas, porque un descuento no es dinero y te ayuda con tus gastos.", valor: 0, explica: "El capellán no recibe regalos de valor de los que atiende: da su tiempo sin esperar nada." },
                  { texto: "Lo aceptas, pero le pides que no se lo cuente a nadie en el hospital.", valor: 0, explica: "Si no se sentiría cómodo con que su supervisor lo supiera, no lo hace: el aprovechamiento hace las cosas a escondidas." },
                ],
              },
              {
                id: "e2",
                narra: "Don Julio te dice que le dejará una donación a tu iglesia si lo visitas más que a los otros.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que lo seguirás visitando, pero no usas tu cargo para pedir donaciones.", valor: 2, explica: "El capellán no usa su cargo para conseguir clientes, votos, donaciones o miembros para su iglesia." },
                  { texto: "Que sí, y le das enseguida el número de cuenta de tu iglesia.", valor: 0, explica: "Así usaría su cargo para conseguir donaciones para su iglesia." },
                  { texto: "Que con gusto, y que desde hoy lo visitarás dos veces más que a los otros.", valor: 0, explica: "El servicio da su tiempo sin esperar nada; el aprovechamiento espera algo a cambio de su ayuda." },
                ],
              },
              {
                id: "e3",
                narra: "Un día, don Julio te toma la mano y te dice que se ha enamorado de ti.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le aclaras con respeto que eres su capellana, y avisas a tu supervisor.", valor: 2, explica: "El capellán no tiene relaciones románticas con los que atiende; en Texas, aprovecharse de la dependencia emocional de quien lo tiene como consejero espiritual es un delito. Todo se hace con transparencia." },
                  { texto: "Le dices que tú también sientes algo por él, pero que lo guarden en secreto.", valor: 0, explica: "El capellán no tiene relaciones románticas con los que atiende, y no hace las cosas a escondidas." },
                  { texto: "Dejas de visitarlo sin decirle nada a él ni a tu supervisor.", valor: 1, explica: "Poner distancia ayuda, pero el capellán cuida que todo sea transparente: le habla con respeto y se lo cuenta a su supervisor." },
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
            apoyo: "El capellán no recibe dinero ni regalos de valor, no usa su cargo para conseguir beneficios",
            ref: "Hechos 20:33-35",
            clave: {
              id: "pr-capellania-5-3-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el capellán no recibe dinero ni regalos de valor de los que atiende?",
              ideas: [
                { id: "debil", peso: 35, texto: "Porque atiende a las personas en su momento más débil, y un regalo o un préstamo puede convertirse en un abuso de confianza.", formas: ["momento mas debil", "(mas|muy) debil*", "debilidad", "abuso de confianza", "vulnerable*", "aprovech*"] },
                { id: "biblia", peso: 35, negativa: true, texto: "Porque Pablo no codició plata ni oro de nadie, y Pedro pide servir sin ganancia deshonesta.", formas: ["plata", "codici*", "ganancia deshonesta", "deshonest*", "dar que recibir", "bienaventurado"] },
                { id: "transparencia", peso: 30, texto: "Porque todo lo hace con transparencia, sin dar lugar a censura.", formas: ["transparen*", "censur*", "a escondidas", "nadie mira", "integridad"] },
              ],
              modelo: "Porque atiende a las personas en su momento más débil, y un regalo o un préstamo puede convertirse en un abuso de confianza. Pablo no codició plata ni oro de nadie, y el capellán hace todo con transparencia.",
            },
          },
          {
            apoyo: "Paso 2, explicarles con amabilidad que el capellán no recibe dinero de las familias que atiende",
            clave: {
              id: "pr-capellania-5-3-a7-2",
              tipo: "corta",
              pregunta: "Un compañero capellán dice que aceptar dinero de las familias no tiene nada de malo si lo agradecen de corazón. ¿Qué le respondes?",
              ideas: [
                { id: "no", peso: 40, negativa: true, texto: "Que el capellán no recibe dinero ni regalos de valor de los que atiende.", formas: ["(no|nunca|ni) (recibe|recibimos|recibir|recibo|acepta|aceptamos|aceptar|acepto) (dinero|regalos|nada|sobres|ese)", "(no|nunca|ni) (debe|puede|podemos|debemos|deberia) (recibir|aceptar|recibirlo|aceptarlo)", "(no|nunca) se (recibe|acepta)", "regalos de valor"] },
                { id: "debil", peso: 30, texto: "Que atiende a las personas en su momento más débil, y el dinero puede volverse un abuso de confianza.", formas: ["momento mas debil", "(mas|muy) debil*", "debilidad", "abuso de confianza", "vulnerable*", "aprovech*"] },
                { id: "donar", peso: 30, texto: "Que, si desean dar, pueden donar al programa de capellanía o a una obra de ayuda.", formas: ["donar", "donen", "donacion*", "programa de capellania", "obra de ayuda"] },
              ],
              errores: [
                { id: "razon", texto: "El capellán no recibe dinero de las familias que atiende, aunque lo den de corazón.", formas: ["(tiene|tienes) razon", "esta bien (aceptar|recibir|aceptarlo|recibirlo)", "(si|se) puede (aceptar|recibir)"], anula: "no" },
              ],
              modelo: "Le respondo que el capellán no recibe dinero ni regalos de valor de los que atiende, porque los atiende en su momento más débil y podría ser un abuso de confianza. Si desean dar, pueden donar al programa de capellanía.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Los registros, la privacidad y las redes
    "capellania-5-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué escribe el capellán en un registro?", reverso: "Que hizo la visita, a petición de quién, y lo necesario para el cuidado.", apoyo: "Escribe: que hizo la visita, a petición de quién, y lo necesario para el cuidado" },
              { frente: "¿Qué no escribe nunca el capellán en un registro?", reverso: "Lo que le confesaron, los detalles de su vida privada y sus opiniones personales.", apoyo: "No escribe: lo que le confesaron, los detalles de su vida privada ni sus opiniones personales" },
              { frente: "En un hospital, ¿quiénes leen las notas del capellán?", reverso: "Otros del equipo: sus notas forman parte del expediente.", apoyo: "en un hospital, sus notas forman parte del expediente que leen otros del equipo" },
              { frente: "¿Qué puede romper el capellán que cuenta en las redes la historia de un paciente?", reverso: "Su privacidad y la confianza de toda una institución.", apoyo: "puede romper su privacidad y la confianza de toda una institución" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Dónde se ve también la fidelidad del capellán?", reverso: "En los detalles: un papel, una foto, un comentario.", apoyo: "La fidelidad del capellán se ve también en los detalles: un papel, una foto, un comentario" },
              { frente: "Según Proverbios 10:19, ¿quién es prudente?", reverso: "El que refrena sus labios.", apoyo: "el que refrena sus labios es prudente" },
              { frente: "¿Qué ley protege la información de los pacientes?", reverso: "La ley de privacidad de la salud (HIPAA).", apoyo: "La ley de privacidad de la salud (HIPAA), que se estudia en Capellanía hospitalaria, protege la información de los pacientes" },
              { frente: "Ante la duda, ¿qué hace el capellán antes de publicar algo?", reverso: "No publica: pregunta primero.", apoyo: "Ante la duda, el capellán no publica: pregunta primero" },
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
            consigna: "¿Lo escribe el capellán en el registro o no lo escribe? Lleva cada frase a su grupo.",
            grupos: ["Lo escribe", "No lo escribe"],
            frases: [
              { texto: "Que hizo la visita", grupo: 0 },
              { texto: "A petición de quién hizo la visita", grupo: 0 },
              { texto: "Que la persona pidió oración", grupo: 0 },
              { texto: "Que pidió la Santa Cena o la visita de su pastor", grupo: 0 },
              { texto: "Lo que le confesaron", grupo: 1 },
              { texto: "Los detalles de su vida privada", grupo: 1 },
              { texto: "Sus opiniones personales", grupo: 1 },
            ],
            apoyo: "Escribe: que hizo la visita, a petición de quién, y lo necesario para el cuidado, como si la persona pidió oración, la Santa Cena o la visita de su pastor",
            explica: "En el registro escribe que hizo la visita, a petición de quién y lo necesario para el cuidado, como si la persona pidió oración, la Santa Cena o la visita de su pastor. No escribe lo que le confesaron, los detalles de su vida privada ni sus opiniones personales.",
          },
          {
            consigna: "Visitaste a don Ernesto en el hospital. ¿Lo anotas en el registro o no lo anotas? Lleva cada frase a su grupo.",
            grupos: ["Lo anoto", "No lo anoto"],
            frases: [
              { texto: "Lo visité el martes por la tarde", grupo: 0 },
              { texto: "La enfermera me pidió visitarlo", grupo: 0 },
              { texto: "Pidió que lo visite su pastor", grupo: 0 },
              { texto: "Pidió la Santa Cena para el domingo", grupo: 0 },
              { texto: "Me confesó un pecado de su juventud", grupo: 1 },
              { texto: "Me contó que tiene deudas con su hermano", grupo: 1, explica: "Es un detalle de su vida privada: no se escribe." },
              { texto: "Me pareció un hombre orgulloso", grupo: 1, explica: "Es una opinión personal: no se escribe." },
            ],
            apoyo: "No escribe: lo que le confesaron, los detalles de su vida privada ni sus opiniones personales",
            explica: "Se anota que hizo la visita, quién la pidió y lo necesario para el cuidado, como la visita de su pastor o la Santa Cena. No se anota lo que le confesaron, los detalles de su vida privada ni las opiniones personales del capellán.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "¿Quién es prudente, según Proverbios? Toca las palabras que lo dicen.",
            texto: "En las muchas palabras no falta pecado; Mas [[el que refrena sus labios]] es prudente",
            apoyo: "el que refrena sus labios es prudente",
            ref: "Proverbios 10:19",
            explica: "«En las muchas palabras no falta pecado; Mas el que refrena sus labios es prudente»: el capellán cuida la privacidad de las personas en lo que dice.",
          },
          {
            consigna: "Pablo pide que de nuestra boca salga solo la palabra que edifica. ¿A fin de qué? Toca las palabras que lo dicen.",
            texto: "la que sea buena para la necesaria edificación, a fin de [[dar gracia a los oyentes]]",
            apoyo: "Pablo pide que de nuestra boca salga solo la palabra que edifica",
            ref: "Efesios 4:29",
            explica: "Pablo pide que de nuestra boca salga solo «la que sea buena para la necesaria edificación, a fin de dar gracia a los oyentes». Por eso el capellán cuida lo que dice de los que atiende.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una voluntaria del hospital te dice: Escribe en el grupo de la iglesia que oren por el señor del cuarto 302, que tiene cáncer.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Pides oración por un paciente que lo necesita, sin dar datos.", bien: true, explica: "Con cuidado, se pide oración sin dar datos: así se cuida la privacidad del paciente." },
              { texto: "Escribes el pedido tal cual, con el cuarto y la enfermedad del señor.", explica: "Sin cuidado, se pide oración por el paciente del cuarto 302: el cuarto y la enfermedad lo identifican." },
              { texto: "Escribes su nombre completo, para que la iglesia ore con más fe por él.", explica: "Se pide oración sin dar datos: el nombre rompe su privacidad." },
              { texto: "No pides oración por nadie, porque pedirla siempre rompe la privacidad.", explica: "Sí se pide oración, pero sin dar datos." },
            ],
            apoyo: "Con cuidado: pide oración sin dar datos. Sin cuidado: pide oración por el paciente del cuarto 302",
            explica: "Con cuidado se pide oración sin dar datos; sin cuidado, se pide oración por el paciente del cuarto 302. Así se cuida la privacidad de las personas.",
          },
          {
            caso: "El pastor de tu iglesia te dice: El domingo cuenta en el sermón la historia de la presa que conociste, con su nombre; va a impactar a la gente.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que solo con su permiso por escrito, y cambiando los detalles.", bien: true, explica: "Con cuidado, se pide permiso por escrito antes de contar una historia, y se cambian los detalles para que nadie reconozca a la persona." },
              { texto: "Que sí, porque una historia tan hermosa se tiene que contar tal como pasó.", explica: "Sin cuidado, se cuenta la historia porque parece hermosa." },
              { texto: "Que sí, pero que dirás el nombre de la cárcel en lugar del nombre de ella.", explica: "Sin cuidado, se dice el nombre, el cuarto o el lugar: el lugar también la identifica." },
              { texto: "Que la contarás sin su nombre, aunque ella no te haya dado su permiso.", explica: "Cambiar los detalles no basta: antes se pide permiso por escrito." },
            ],
            apoyo: "Con cuidado: pide permiso por escrito antes de contar una historia. Sin cuidado: la cuenta porque le parece hermosa",
            explica: "Con cuidado, se pide permiso por escrito antes de contar una historia y se cambian los detalles para que nadie reconozca a la persona; sin cuidado, se cuenta porque parece hermosa, o se dice el nombre o el lugar.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que hace el capellán antes de contar la historia de alguien.",
            texto: "Antes de contar una historia, el capellán pide [[permiso]] por escrito y [[cambia]] los detalles para que nadie reconozca a la persona.",
            distractores: ["dinero", "agrega"],
            errores: {
              dinero: "Antes de contar una historia, el capellán pide permiso por escrito.",
              agrega: "El capellán cambia los detalles que identifican a la persona, para que nadie la reconozca.",
            },
            apoyo: "Con cuidado: cambia los detalles para que nadie reconozca a la persona",
            explica: "Con cuidado, el capellán pide permiso por escrito antes de contar una historia y cambia los detalles para que nadie reconozca a la persona.",
          },
          {
            consigna: "Completa de quién es la historia y qué se pide antes de contarla.",
            texto: "La historia le pertenece al [[paciente]]: si quiere contarla, que la cuente él mismo; y si se cuenta en la iglesia, se le pide [[permiso]] por escrito.",
            distractores: ["capellán", "perdón"],
            errores: {
              "capellán": "La historia le pertenece al paciente, no al capellán.",
              "perdón": "Si se cuenta en la iglesia, se le pide permiso por escrito.",
            },
            apoyo: "Paso 1, recordar que la historia le pertenece al paciente, y que el hospital tiene sus normas",
            explica: "La historia le pertenece al paciente: si quiere dar su testimonio, lo cuenta él mismo cuando esté listo; y si se cuenta en la iglesia, se le pide permiso por escrito y se cambian los detalles que lo identifican.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "No cuenta ni publica la historia de nadie sin su permiso, cambia los detalles que lo identifican, no publica fotos de los que atiende y pide oración sin dar datos",
            titulo: "El bautismo en la cárcel",
            relato: [
              "Eres capellán de la cárcel del condado. Esta semana, un preso aceptó a Cristo y pidió bautizarse.",
              "Tu iglesia te pide fotos del bautismo y la historia del preso para publicarlas en sus redes, porque será de mucha bendición.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes a tu iglesia sobre las fotos?",
                opciones: [
                  { texto: "Que no publicas fotos de los presos que atiendes.", bien: true, explica: "Con cuidado, el capellán no publica fotos de pacientes, presos o víctimas; en una prisión también hay reglas." },
                  { texto: "Que tomarás varias fotos, pero sin que se vea la cara del preso.", explica: "No se toman ni se publican fotos de los que atiende." },
                  { texto: "Que les mandarás las fotos, para que ellos decidan si las publican.", explica: "El capellán no publica fotos de pacientes, presos o víctimas, ni las manda para que otros las publiquen." },
                ],
                apoyo: "Con cuidado: no publica fotos de pacientes, presos o víctimas",
                explica: "Con cuidado, el capellán no publica fotos de pacientes, presos o víctimas; en una prisión también hay reglas.",
              },
              {
                tipo: "situacion",
                pregunta: "El preso quiere que otros sepan lo que Dios hizo en su vida. ¿Qué haces?",
                opciones: [
                  { texto: "Dejas que él mismo dé su testimonio cuando esté listo.", bien: true, explica: "Si quiere dar su testimonio, se deja que lo cuente él mismo cuando esté listo." },
                  { texto: "Escribes tú su historia completa con su nombre, y la publicas hoy.", explica: "La historia le pertenece a él: no se cuenta ni se publica sin su permiso." },
                  { texto: "Cuentas su historia en tu iglesia sin pedirle permiso, porque ya aceptó.", explica: "Si se cuenta en la iglesia, se le pide permiso por escrito y se cambian los detalles que lo identifican." },
                ],
                apoyo: "Paso 3, si el paciente quiere dar su testimonio, dejar que lo cuente él mismo cuando esté listo",
                explica: "La historia le pertenece a él: si quiere dar su testimonio, se deja que lo cuente él mismo cuando esté listo.",
              },
              {
                tipo: "situacion",
                pregunta: "Tu pastor quiere que cuentes en el culto lo que pasó. ¿Qué haces?",
                opciones: [
                  { texto: "Le pides permiso por escrito al preso y cambias los detalles.", bien: true, explica: "Antes de contar una historia se pide permiso por escrito, y se cambian los detalles para que nadie reconozca a la persona." },
                  { texto: "Lo cuentas tal cual, con su nombre y con el nombre de la cárcel.", explica: "Sin cuidado, se dice el nombre, el cuarto o el lugar." },
                  { texto: "Lo cuentas sin su nombre, aunque él no te haya dado ningún permiso.", explica: "Antes de contar una historia se pide permiso por escrito." },
                ],
                apoyo: "Con cuidado: pide permiso por escrito antes de contar una historia",
                explica: "Con cuidado, se pide permiso por escrito antes de contar una historia y se cambian los detalles para que nadie reconozca a la persona.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, dar gracias a Dios en oración, aunque nadie más se entere",
                clave: {
                  id: "pr-capellania-5-4-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué harás con la historia y las fotos del preso para cuidar su privacidad?",
                  ideas: [
                    { id: "permiso", peso: 40, texto: "Solo cuento su historia con su permiso por escrito, cambiando los detalles que lo identifican.", formas: ["permiso", "por escrito", "cambi* (los|el|sus|su) (detalles|nombre|datos)", "detalles"] },
                    { id: "fotos", peso: 30, negativa: true, texto: "No publico fotos de él.", formas: ["(no|ni|sin|nunca) (publico|publicar|publicare|publicaria|subo|subir|subire|tomo|tomar|tomare|mando|mandare) (fotos|foto|nada|ninguna|sus|su)", "(no|ni|sin|nunca) (fotos|foto)", "ninguna foto"] },
                    { id: "gracias", peso: 30, texto: "Dejo que él mismo dé su testimonio, y doy gracias a Dios en oración, aunque nadie más se entere.", formas: ["(doy|dar|dare|damos|daria) gracias", "(oro|orar|orare|oracion)", "nadie mas se entere", "aunque nadie", "(el|ella) mismo", "su testimonio", "cuando este listo"] },
                  ],
                  errores: [
                    { id: "publicar", texto: "El capellán no publica fotos de los que atiende.", formas: ["(publico|publicare|subo|subire|mando|mandare|publicar|subir) (las|una|sus|la) (fotos|foto)"], anula: "fotos" },
                  ],
                  modelo: "Solo contaré su historia con su permiso por escrito, cambiando los detalles que lo identifican. No publicaré fotos de él. Dejaré que él mismo dé su testimonio, y daré gracias a Dios en oración, aunque nadie más se entere.",
                },
              },
            ],
          },
          {
            apoyo: "Con cuidado: no publica fotos de pacientes, presos o víctimas. Sin cuidado: sube una foto tomada en el hospital o en el albergue",
            titulo: "La foto en el albergue",
            relato: [
              "Eres capellana voluntaria en un albergue para mujeres que huyeron de la violencia en su casa.",
              "Lucía, una de ellas, te cuenta que volvió a orar y que tiene esperanza. Una hermana de tu iglesia, que te acompaña, quiere tomarle una foto para subirla a las redes.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices a la hermana de tu iglesia?",
                opciones: [
                  { texto: "Que no se toman fotos de las mujeres del albergue.", bien: true, explica: "No se publican fotos de pacientes, presos o víctimas; en un albergue también hay reglas." },
                  { texto: "Que tome la foto, pero de espaldas, para que no se le vea la cara.", explica: "Sin cuidado, se sube una foto tomada en el hospital o en el albergue." },
                  { texto: "Que la tome, porque Lucía está contenta y seguro que no le molesta.", explica: "No se publican fotos de víctimas: la historia de otro no es nuestra para contarla." },
                ],
                apoyo: "Con cuidado: no publica fotos de pacientes, presos o víctimas",
                explica: "Con cuidado, no se publican fotos de pacientes, presos o víctimas; en un albergue también hay reglas.",
              },
              {
                tipo: "situacion",
                pregunta: "Esa noche, en el grupo de oración de tu iglesia, ¿cómo pides oración por Lucía?",
                opciones: [
                  { texto: "Pides oración por una mujer que atiendes, sin dar datos.", bien: true, explica: "Con cuidado, se pide oración sin dar datos." },
                  { texto: "Pides oración por Lucía, la del albergue que está cerca de la iglesia.", explica: "Sin cuidado, se dice el nombre o el lugar: eso la identifica." },
                  { texto: "Cuentas la historia de Lucía, para que todos oren con más fe por ella.", explica: "Se pide oración sin dar datos: su historia no es nuestra para contarla." },
                ],
                apoyo: "Con cuidado: pide oración sin dar datos",
                explica: "Con cuidado, se pide oración sin dar datos.",
              },
              {
                tipo: "situacion",
                pregunta: "Lucía quiere contar su testimonio en tu iglesia algún día. ¿Qué haces?",
                opciones: [
                  { texto: "Dejas que lo cuente ella misma cuando esté lista.", bien: true, explica: "Si quiere dar su testimonio, se deja que lo cuente ella misma cuando esté lista." },
                  { texto: "Lo cuentas tú este mismo domingo, para que nadie se lo pierda.", explica: "La historia le pertenece a ella: se deja que la cuente ella misma cuando esté lista." },
                  { texto: "Le pides que lo cuente mañana, aunque ella todavía no se sienta lista.", explica: "Se deja que lo cuente ella misma cuando esté lista." },
                ],
                apoyo: "Paso 3, si el paciente quiere dar su testimonio, dejar que lo cuente él mismo cuando esté listo",
                explica: "Si quiere dar su testimonio, se deja que lo cuente ella misma cuando esté lista.",
              },
              {
                tipo: "explica",
                apoyo: "La historia de otro no es mía para contarla",
                clave: {
                  id: "pr-capellania-5-4-a6-2",
                  tipo: "corta",
                  pregunta: "La hermana te pregunta por qué no puede contar la historia de Lucía, si es para la gloria de Dios. ¿Qué le respondes?",
                  ideas: [
                    { id: "pertenece", peso: 40, texto: "Que la historia le pertenece a Lucía: no es nuestra para contarla.", formas: ["pertenec*", "no es (nuestra|mia|tuya|nuestro|tu)", "es suya", "es de (ella|lucia)"] },
                    { id: "permiso", peso: 40, texto: "Que solo se cuenta con su permiso por escrito y cambiando los detalles.", formas: ["permiso", "por escrito", "cambi* (los|el|sus|su) (detalles|nombre|datos)", "detalles"] },
                    { id: "privacidad", peso: 20, negativa: true, texto: "Que contarla sin cuidado puede romper su privacidad y la confianza del albergue.", formas: ["privacidad", "romp*", "confianza", "reglas"] },
                  ],
                  errores: [
                    { id: "gloria", texto: "Aunque sea para dar gloria a Dios, la historia de otro no se cuenta sin su permiso.", formas: ["(tiene|tienes) razon", "(si|se) puede contar"], anula: "permiso" },
                  ],
                  modelo: "Le respondo que la historia le pertenece a Lucía: no es nuestra para contarla. Solo se cuenta con su permiso por escrito y cambiando los detalles. Contarla sin cuidado puede romper su privacidad y la confianza del albergue.",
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
            apoyo: "El capellán escribe en los registros solo lo necesario para el cuidado, nunca lo que le confesaron, y sigue las normas de la institución",
            clave: {
              id: "pr-capellania-5-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué escribe el capellán en el registro de una visita, y qué no escribe?",
              ideas: [
                { id: "escribe", peso: 40, texto: "Escribe que hizo la visita, a petición de quién y lo necesario para el cuidado, como si la persona pidió oración.", formas: ["hizo la visita", "peticion de quien", "a peticion", "quien (la|lo) pidio", "necesario para el cuidado", "lo necesario", "(pidio|pide|pidieron) (oracion|cena|pastor)"] },
                { id: "no", peso: 40, negativa: true, texto: "No escribe lo que le confesaron, ni los detalles de su vida privada ni sus opiniones personales.", formas: ["confes*", "vida privada", "opiniones", "(no|nunca|ni) (escribe|anota|escribo|anoto) (detalles|sus|secretos|pecados)"] },
                { id: "normas", peso: 20, texto: "Sigue las normas de la institución: en un hospital, sus notas forman parte del expediente que leen otros del equipo.", formas: ["normas", "expediente", "otros del equipo", "equipo", "institucion"] },
              ],
              errores: [
                { id: "confesion", texto: "El capellán no escribe lo que le confesaron.", formas: ["(escribe|anota|escribo|anoto|escribir|anotar) lo que (le|me) confes*", "(escribe|anota|escribo|anoto|escribir|anotar) (su|sus|la|las) (confesion*|pecados|vida|opiniones|secretos)"], anula: "no" },
              ],
              modelo: "El capellán escribe que hizo la visita, a petición de quién y lo necesario para el cuidado, como si pidió oración. No escribe lo que le confesaron, ni su vida privada ni sus opiniones, y sigue las normas del hospital.",
            },
          },
          {
            apoyo: "Sigue las normas de la institución: en un hospital, sus notas forman parte del expediente que leen otros del equipo",
            clave: {
              id: "pr-capellania-5-4-a7-2",
              tipo: "corta",
              pregunta: "Un capellán nuevo quiere anotar en el expediente del hospital todo lo que le cuenta cada paciente, para no olvidarlo. ¿Qué le explicas?",
              ideas: [
                { id: "necesario", peso: 35, texto: "Que solo se escribe lo necesario para el cuidado: que hizo la visita, a petición de quién y si pidió oración.", formas: ["lo necesario", "necesario para el cuidado", "hizo la visita", "peticion de quien", "a peticion", "(pidio|pide) (oracion|cena|pastor)"] },
                { id: "no", peso: 35, negativa: true, texto: "Que no se escribe lo que le confesaron, ni su vida privada ni sus opiniones.", formas: ["confes*", "vida privada", "opiniones", "(no|nunca|ni) se (escribe|anota|pone)", "(no|nunca|ni) (escriba|anote|escribir|anotar|escribe|anota) (todo|eso|sus|su|secretos)"] },
                { id: "equipo", peso: 30, texto: "Que sus notas forman parte del expediente que leen otros del equipo.", formas: ["otros del equipo", "(lo|las|los|la) (leen|lee)", "equipo", "normas", "medicos", "enfermer*"] },
              ],
              errores: [
                { id: "todo", texto: "En el registro se escribe solo lo necesario para el cuidado, nunca lo que le confesaron.", formas: ["(tiene|tienes) razon", "(anote|anota|anotar|escriba|escribe|escribir) todo", "(anote|anota|anotar|escriba|escribe|escribir) (su|sus|la|las) (vida|opiniones|confesion*|pecados|secretos)", "(anote|anota|anotar|escriba|escribe|escribir) lo que (le|me) confes*"], anula: "no" },
              ],
              modelo: "Le explico que solo se escribe lo necesario para el cuidado: que hizo la visita y si el paciente pidió oración. No se escribe lo que le confesaron ni su vida privada, porque otros del equipo leen esas notas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. El aval, la supervisión y el código de ética
    "capellania-5-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Quién envía, quién supervisa y quién guía al capellán?", reverso: "Lo envía su iglesia, lo supervisa la institución y lo guía un código de ética.", apoyo: "Lo envía su iglesia, lo supervisa la institución y lo guía un código de ética" },
              { frente: "¿Qué certifica el aval de la iglesia?", reverso: "Que es un ministro en regla, y su grupo de fe lo envía.", apoyo: "su grupo de fe certifica que es un ministro en regla y lo envía" },
              { frente: "¿Quiénes piden el aval de la iglesia?", reverso: "Las fuerzas armadas, muchos hospitales y la certificación profesional.", apoyo: "Lo piden las fuerzas armadas, muchos hospitales y la certificación profesional" },
              { frente: "¿Qué pierde el capellán si su iglesia le retira el aval?", reverso: "Ese respaldo y, muchas veces, su puesto de capellán.", apoyo: "si su iglesia le retira el aval, pierde ese respaldo y muchas veces su puesto de capellán" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Es desconfianza rendir cuentas?", reverso: "No: es lo que protege a las personas y al mismo capellán.", apoyo: "Rendir cuentas no es desconfianza: es lo que protege a las personas y al mismo capellán" },
              { frente: "¿Cómo velan los pastores por las almas, según Hebreos 13:17?", reverso: "Como quienes han de dar cuenta.", apoyo: "Los pastores velan por las almas como quienes han de dar cuenta" },
              { frente: "En la supervisión de la institución, ¿qué hace el capellán con su supervisor?", reverso: "Sigue sus normas y le informa lo que pasa.", apoyo: "La supervisión de la institución: tiene un supervisor, sigue sus normas y le informa lo que pasa" },
              { frente: "Además de su código de ética, ¿qué tienen las asociaciones de capellanes?", reverso: "Un proceso para atender las quejas.", apoyo: "tienen un código de ética que sus miembros se comprometen a cumplir, y un proceso para atender las quejas" },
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
            consigna: "Completa qué es el aval de la iglesia.",
            texto: "Con el aval, su grupo de fe [[certifica]] que el capellán es un [[ministro]] en regla y lo [[envía]].",
            distractores: ["niega", "cliente", "despide"],
            errores: {
              niega: "Con el aval, su grupo de fe certifica que es un ministro en regla.",
              cliente: "El aval certifica que es un ministro en regla.",
              despide: "Con el aval, su iglesia lo envía; si se lo retira, pierde ese respaldo.",
            },
            apoyo: "El aval de su iglesia: su grupo de fe certifica que es un ministro en regla y lo envía",
            explica: "El aval de su iglesia es el respaldo de su grupo de fe: certifica que es un ministro en regla y lo envía.",
          },
          {
            consigna: "Completa lo que el capellán necesita de su iglesia y qué pasa si le falta.",
            texto: "Las fuerzas armadas, muchos hospitales y la certificación profesional piden el [[aval]], y si la iglesia se lo [[retira]], el capellán muchas veces pierde su [[puesto]].",
            distractores: ["sueldo", "renueva", "bautismo"],
            errores: {
              sueldo: "Lo que piden las fuerzas armadas, muchos hospitales y la certificación profesional es el aval de su iglesia.",
              renueva: "Si su iglesia le retira el aval, pierde ese respaldo.",
              bautismo: "Si su iglesia le retira el aval, muchas veces pierde su puesto de capellán.",
            },
            apoyo: "Lo piden las fuerzas armadas, muchos hospitales y la certificación profesional, y si su iglesia le retira el aval, pierde ese respaldo y muchas veces su puesto de capellán",
            explica: "Las fuerzas armadas, muchos hospitales y la certificación profesional piden el aval de su iglesia; si su iglesia se lo retira, pierde ese respaldo y muchas veces su puesto de capellán.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "Las tres maneras de rendir cuentas: ¿qué hace cada una con el capellán? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "capellan", texto: "El capellán", x: 50, y: 50 },
              { id: "iglesia", texto: "Su iglesia", x: 50, y: 8 },
              { id: "institucion", texto: "La institución", x: 14, y: 90 },
              { id: "asociacion", texto: "Su asociación de capellanes", x: 86, y: 90 },
            ],
            enlaces: [
              { de: "iglesia", a: "capellan", relacion: "lo avala y lo envía" },
              { de: "institucion", a: "capellan", relacion: "lo supervisa" },
              { de: "asociacion", a: "capellan", relacion: "le da un código de ética" },
            ],
            distractores: ["lo deja por su cuenta", "lo acusa sin pruebas"],
            apoyo: "Ningún capellán trabaja por su cuenta. Lo envía su iglesia, lo supervisa la institución y lo guía un código de ética",
            explica: "Ningún capellán trabaja por su cuenta: su iglesia lo avala y lo envía, la institución lo supervisa, y su asociación le da un código de ética que se compromete a cumplir.",
          },
          {
            consigna: "¿Qué une al capellán con cada una de las tres maneras de rendir cuentas? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "capellan", texto: "El capellán", x: 50, y: 50 },
              { id: "supervisor", texto: "Su supervisor", x: 14, y: 10 },
              { id: "codigo", texto: "El código de ética", x: 86, y: 10 },
              { id: "iglesia", texto: "Su iglesia", x: 50, y: 92 },
            ],
            enlaces: [
              { de: "capellan", a: "supervisor", relacion: "le informa lo que pasa" },
              { de: "capellan", a: "codigo", relacion: "se compromete a cumplirlo" },
              { de: "iglesia", a: "capellan", relacion: "certifica que está en regla" },
            ],
            distractores: ["decide solo y lo esconde", "se defiende de todo"],
            apoyo: "La supervisión de la institución: tiene un supervisor, sigue sus normas y le informa lo que pasa",
            explica: "El capellán le informa a su supervisor lo que pasa y sigue sus normas; se compromete a cumplir el código de ética de su asociación; y su iglesia certifica que es un ministro en regla.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es la supervisión que ayuda o la que se evita? Lleva cada frase a su grupo.",
            grupos: ["La supervisión que ayuda", "La supervisión que se evita"],
            frases: [
              { texto: "Le cuenta a su supervisor los casos difíciles", grupo: 0 },
              { texto: "Recibe la corrección con humildad", grupo: 0 },
              { texto: "Sigue aprendiendo con cursos y lecturas", grupo: 0 },
              { texto: "Decide solo y lo esconde", grupo: 1 },
              { texto: "Se defiende de todo", grupo: 1 },
              { texto: "Cree que ya lo sabe todo", grupo: 1 },
            ],
            apoyo: "Ayuda: le cuenta a su supervisor los casos difíciles. Se evita: decide solo y lo esconde",
            explica: "La supervisión ayuda cuando el capellán le cuenta a su supervisor los casos difíciles, recibe la corrección con humildad y sigue aprendiendo; se evita cuando decide solo y lo esconde, se defiende de todo o cree que ya lo sabe todo.",
          },
          {
            consigna: "Lo que hacen estos capellanes, ¿muestra la supervisión que ayuda o la que se evita? Lleva cada frase a su grupo.",
            grupos: ["La supervisión que ayuda", "La supervisión que se evita"],
            frases: [
              { texto: "Le pregunta a su supervisora cómo atender un caso difícil", grupo: 0 },
              { texto: "Acepta con humildad que su supervisor le corrija un informe", grupo: 0 },
              { texto: "Toma cursos y lee para seguir aprendiendo", grupo: 0 },
              { texto: "Le informa a su supervisor lo que pasó en su turno", grupo: 0 },
              { texto: "Resuelve solo un caso grave y no se lo cuenta a nadie", grupo: 1 },
              { texto: "Se enoja y se justifica cada vez que lo corrigen", grupo: 1 },
              { texto: "Dice que, con sus años, ya no necesita aprender nada", grupo: 1 },
            ],
            apoyo: "Ayuda: recibe la corrección con humildad. Se evita: se defiende de todo",
            explica: "Preguntar en los casos difíciles, recibir la corrección con humildad, seguir aprendiendo e informar lo que pasa es la supervisión que ayuda. Decidir solo y esconderlo, defenderse de todo y creer que ya lo sabe todo es la que se evita.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Cuando alguien cae en una falta, ¿con qué espíritu se le restaura? Toca las palabras que lo dicen.",
            texto: "restauradle [[con espíritu de mansedumbre]], considerándote a ti mismo, no sea que tú también seas tentado",
            apoyo: "al que cae se le restaura con mansedumbre",
            ref: "Gálatas 6:1",
            explica: "La Biblia pide: «restauradle con espíritu de mansedumbre». Por eso el capellán no acusa sin pruebas, pero tampoco calla lo que pone en peligro a alguien.",
          },
          {
            consigna: "Al restaurar al que cae, ¿a quién hay que mirar también, para no caer? Toca las palabras que lo dicen.",
            texto: "restauradle con espíritu de mansedumbre, [[considerándote a ti mismo]], no sea que tú también seas tentado",
            apoyo: "Paso 6, orar por los dos y cuidar su propio corazón, considerándose a sí misma",
            ref: "Gálatas 6:1",
            explica: "La Biblia pide restaurar al que cae «considerándote a ti mismo, no sea que tú también seas tentado»: el capellán ora por los dos y cuida su propio corazón.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Cuando un compañero cruza un límite, no lo calla ni lo divulga: avisa a su supervisor, protege a la persona y deja que la institución siga su proceso",
            situacion: "Eres capellana voluntaria en un centro de detención de menores. Ignacio, otro voluntario, sirve contigo desde hace meses.",
            escenas: [
              {
                id: "e1",
                narra: "Notas que Ignacio se encierra a solas con un muchacho de quince años, y que le regala dinero.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Avisas enseguida a tu supervisor: la seguridad del muchacho va primero.", valor: 2, explica: "No se ignora ni se cuenta como chisme: se avisa enseguida al supervisor, porque la seguridad de la persona va primero.", siguiente: "e2" },
                  { texto: "Se lo cuentas a los demás voluntarios, para que todos estén atentos a él.", valor: 0, explica: "No se cuenta como chisme a otros voluntarios: cuando un compañero cruza un límite, no se calla ni se divulga.", siguiente: "e1b" },
                  { texto: "No dices nada, porque Ignacio es un buen hermano y no te toca juzgarlo.", valor: 0, explica: "No se ignora: el capellán no acusa sin pruebas, pero tampoco calla lo que pone en peligro a alguien.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Una semana después, ves que Ignacio vuelve a encerrarse a solas con el muchacho.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le avisas a tu supervisor lo que viste, sin esperar más.", valor: 2, explica: "Se avisa enseguida al supervisor: la seguridad de la persona va primero.", siguiente: "e2" },
                  { texto: "Sigues esperando, para estar del todo segura antes de decir algo.", valor: 0, explica: "El capellán no calla lo que pone en peligro a alguien: avisa enseguida a su supervisor.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Tu supervisor te agradece el aviso. El muchacho es menor de edad.",
                pregunta: "¿Qué más haces?",
                opciones: [
                  { texto: "Lo reportas también como pide la ley, según las normas del centro.", valor: 2, explica: "Si la persona es menor de edad, se reporta también como pide la ley." },
                  { texto: "Nada más: ya avisaste a tu supervisor, y con eso basta para cuidarlo.", valor: 1, explica: "Avisar al supervisor está bien, pero si es menor de edad, también se reporta como pide la ley." },
                  { texto: "Buscas a Ignacio para decirle que ya sabes todo y que lo vas a denunciar.", valor: 0, explica: "No se enfrenta al compañero con acusaciones: la institución sigue su proceso." },
                ],
              },
              {
                id: "e3",
                narra: "La institución empieza su proceso y te pide contar lo que viste.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Cuentas con verdad solo lo que viste, sin agregar nada más.", valor: 2, explica: "Si se lo piden, cuenta con verdad solo lo que vio: el capellán no acusa sin pruebas." },
                  { texto: "Agregas lo que otros dicen de él, para que el caso quede más fuerte.", valor: 0, explica: "Se cuenta con verdad solo lo que se vio: el capellán no acusa sin pruebas." },
                  { texto: "Investigas por tu cuenta la vida de Ignacio, para tener más pruebas.", valor: 0, explica: "No se investiga por cuenta propia: la institución sigue su proceso." },
                ],
              },
            ],
          },
          {
            apoyo: "La Biblia pide que una acusación contra un líder tenga dos o tres testigos, y también pide restaurar con mansedumbre al que cae",
            situacion: "Eres capellán del hospital. Rubén, otro capellán, es tu amigo desde hace muchos años.",
            escenas: [
              {
                id: "e1",
                narra: "Ves que Rubén le está vendiendo un terreno a un paciente que él mismo atiende.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le avisas a tu supervisor lo que viste, aunque Rubén sea tu amigo.", valor: 2, explica: "Cuando un compañero cruza un límite, no se calla ni se divulga: se avisa al supervisor y se protege a la persona." },
                  { texto: "Lo callas, porque Rubén es tu amigo y no quieres meterlo en problemas.", valor: 0, explica: "Cuando un compañero cruza un límite, no se calla: se avisa al supervisor y se protege a la persona." },
                  { texto: "Se lo cuentas a los demás capellanes, para que todos sepan cómo es él.", valor: 0, explica: "No se cuenta como chisme a otros: se avisa al supervisor, y la institución sigue su proceso." },
                ],
              },
              {
                id: "e2",
                narra: "Rubén se entera, y te reclama enojado por qué lo acusaste.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que solo contaste lo que viste, y que la institución sigue su proceso.", valor: 2, explica: "El capellán no enfrenta a su compañero con acusaciones: cuenta con verdad solo lo que vio, y la institución sigue su proceso." },
                  { texto: "Que es un aprovechado y que se merece perder su puesto de capellán.", valor: 0, explica: "No se enfrenta al compañero con acusaciones: la Biblia pide restaurar con mansedumbre al que cae." },
                  { texto: "Que lo sientes mucho, y que vas a decir que todo fue una confusión tuya.", valor: 0, explica: "El capellán cuenta con verdad lo que vio, y no calla lo que pone en peligro a alguien." },
                ],
              },
              {
                id: "e3",
                narra: "Esa noche piensas en Rubén y en el paciente.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Oras por los dos y cuidas tu propio corazón.", valor: 2, explica: "Se ora por los dos y se cuida el propio corazón, considerándose a sí mismo, no sea que también sea tentado." },
                  { texto: "Te alegras, porque por fin Rubén va a pagar por todo lo que hizo.", valor: 0, explica: "La Biblia pide restaurar con mansedumbre al que cae, considerándose a sí mismo." },
                  { texto: "Piensas que tú nunca caerías en algo así, porque eres más fuerte.", valor: 0, explica: "Al que cae se le restaura considerándose a sí mismo, no sea que uno también sea tentado." },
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
            apoyo: "Rendir cuentas no es desconfianza: es lo que protege a las personas y al mismo capellán",
            ref: "Hebreos 13:17",
            clave: {
              id: "pr-capellania-5-5-a7-1",
              tipo: "corta",
              pregunta: "¿Para qué sirven la supervisión de la institución y el código de ética de los capellanes?",
              ideas: [
                { id: "supervision", peso: 35, texto: "En la supervisión, el capellán tiene un supervisor, sigue sus normas y le informa lo que pasa.", formas: ["inform* lo que pasa", "le informa*", "(sigue|seguir|sigo|siga|siguen) (sus|las) normas", "casos dificiles", "(cuenta|contar|cuento|cuente|cuentan) (los|sus) casos", "correccion"] },
                { id: "codigo", peso: 35, texto: "El código de ética es lo que sus miembros se comprometen a cumplir, y tiene un proceso para atender las quejas.", formas: ["compromet*", "cumplir*", "quejas", "asociacion*"] },
                { id: "protege", peso: 30, texto: "Rendir cuentas no es desconfianza: protege a las personas y al mismo capellán.", formas: ["proteg*", "no es desconfianza", "desconfianza", "(cuida|cuidan) a (las|los)", "rend* cuentas", "dar cuenta"] },
              ],
              modelo: "En la supervisión, el capellán sigue las normas de su supervisor y le informa lo que pasa. El código de ética de su asociación es lo que se compromete a cumplir, y tiene un proceso para atender las quejas. Rendir cuentas protege a las personas y al mismo capellán.",
            },
          },
          {
            apoyo: "Rendir cuentas me protege",
            clave: {
              id: "pr-capellania-5-5-a7-2",
              tipo: "corta",
              pregunta: "Un capellán dice: Yo no necesito supervisor ni código de ética; con mi iglesia me basta. ¿Qué le respondes?",
              ideas: [
                { id: "nadie", peso: 35, negativa: true, texto: "Que ningún capellán trabaja por su cuenta: lo envía su iglesia, lo supervisa la institución y lo guía un código de ética.", formas: ["ningun capellan", "(no|nadie|ningun) (trabaja|trabajamos|trabajar) (por|solo)", "por su cuenta", "tres maneras", "lo supervisa", "lo guia", "(tambien|ademas) (la|una|su) (institucion|supervision)"] },
                { id: "protege", peso: 35, texto: "Que rendir cuentas no es desconfianza: protege a las personas y al mismo capellán.", formas: ["proteg*", "no es desconfianza", "desconfianza", "(cuida|cuidan) a (las|los)"] },
                { id: "ayuda", peso: 30, texto: "Que la supervisión que ayuda le permite contar los casos difíciles, recibir corrección y seguir aprendiendo.", formas: ["casos dificiles", "correccion", "(lo|le|te|nos) corrig*", "humildad", "segu* aprendiendo", "sigue* aprendiendo", "hierro", "aguza*", "quejas"] },
              ],
              errores: [
                { id: "razon", texto: "Ningún capellán trabaja por su cuenta: también rinde cuentas a la institución y a un código de ética.", formas: ["(tiene|tienes) razon", "basta con (su|la|mi|tu) iglesia"], anula: "nadie" },
              ],
              modelo: "Le respondo que ningún capellán trabaja por su cuenta: lo envía su iglesia, lo supervisa la institución y lo guía un código de ética. Rendir cuentas no es desconfianza: lo protege a él y a las personas, y le ayuda a recibir corrección con humildad.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Cuando la ley y la conciencia chocan
    "capellania-5-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hicieron Pedro y Juan cuando les prohibieron predicar?", reverso: "Obedecieron a Dios antes que a los hombres.", apoyo: "Pedro y Juan obedecieron a Dios antes que a los hombres" },
              { frente: "¿Qué hizo Daniel cuando el rey prohibió orar?", reverso: "Siguió orando tres veces al día, como lo solía hacer antes.", apoyo: "Cuando el rey prohibió orar, Daniel siguió orando" },
              { frente: "¿Armó Daniel un escándalo contra el rey?", reverso: "No: siguió siendo fiel y aceptó las consecuencias.", apoyo: "No armó un escándalo: siguió siendo fiel y aceptó las consecuencias" },
              { frente: "¿De dónde nace el servicio, según 1 Timoteo 1:5?", reverso: "De corazón limpio, de buena conciencia y de fe no fingida.", apoyo: "el servicio nace de buena conciencia" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué distingue el capellán sabio?", reverso: "Una norma que lo limita de una orden que lo obliga a pecar.", apoyo: "El capellán distingue una norma que lo limita, que obedece aunque le incomode, de una orden que lo obliga a pecar, que no cumple" },
              { frente: "Ante una norma que lo limita, ¿qué hace el capellán?", reverso: "La obedece aunque le incomode.", apoyo: "Ante una norma que lo limita, el capellán obedece aunque le incomode" },
              { frente: "Ante una orden de pecar, ¿a quién obedece el capellán?", reverso: "A Dios antes que a los hombres.", apoyo: "Ante una orden de pecar, obedece a Dios antes que a los hombres, con respeto y aceptando las consecuencias, como Daniel" },
              { frente: "¿Cómo le responde el capellán sabio a la institución?", reverso: "Con respeto y con firmeza.", apoyo: "El capellán sabio distingue una cosa de la otra, y responde con respeto y con firmeza" },
              { frente: "Cuando tiene una duda legal, ¿a quién le pregunta el capellán?", reverso: "Al departamento legal de la institución o a un abogado.", apoyo: "Cuando tiene una duda legal, el capellán pregunta al departamento legal de la institución o a un abogado, y no decide solo" },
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
            consigna: "A Pedro y Juan les prohibieron predicar. ¿Qué pusieron a juicio delante de Dios? Toca las palabras que lo dicen.",
            texto: "Juzgad si es justo delante de Dios [[obedecer a vosotros antes que a Dios]]",
            apoyo: "Pedro y Juan obedecieron a Dios antes que a los hombres",
            ref: "Hechos 4:19-20",
            explica: "Pedro y Juan respondieron: «Juzgad si es justo delante de Dios obedecer a vosotros antes que a Dios». Ante una orden de pecar, se obedece a Dios antes que a los hombres.",
          },
          {
            consigna: "El rey prohibió orar. ¿Qué siguió haciendo Daniel delante de su Dios? Toca las palabras que lo dicen.",
            texto: "se arrodillaba tres veces al día, y [[oraba y daba gracias]] delante de su Dios, como lo solía hacer antes",
            apoyo: "Daniel siguió orando aunque el rey lo prohibió",
            ref: "Daniel 6:10",
            explica: "Daniel «se arrodillaba tres veces al día, y oraba y daba gracias delante de su Dios, como lo solía hacer antes». No armó un escándalo: siguió siendo fiel y aceptó las consecuencias.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una norma que limita al capellán o una orden que lo obliga a pecar? Lleva cada frase a su grupo.",
            grupos: ["Una norma que lo limita", "Una orden que lo obliga a pecar"],
            frases: [
              { texto: "No predicar en los pasillos", grupo: 0 },
              { texto: "No repartir folletos sin permiso", grupo: 0 },
              { texto: "Visitar solo a los que aceptan la visita del capellán", grupo: 0 },
              { texto: "No entrar a ciertas áreas o a ciertas horas", grupo: 0 },
              { texto: "Negar a Cristo", grupo: 1 },
              { texto: "Dejar de orar", grupo: 1 },
              { texto: "Dirigir el culto de otra religión", grupo: 1 },
              { texto: "Mentir en un informe o esconder un abuso", grupo: 1 },
            ],
            apoyo: "Limita: no predicar en los pasillos ni repartir folletos sin permiso. Obliga a pecar: pedirle que niegue a Cristo o que deje de orar",
            explica: "Limitan al capellán no predicar en los pasillos ni repartir folletos sin permiso, visitar solo a los que aceptan su visita y no entrar a ciertas áreas o a ciertas horas. Lo obligan a pecar pedirle que niegue a Cristo, que deje de orar, que dirija el culto de otra religión, que mienta en un informe o que esconda un abuso.",
          },
          {
            consigna: "La cárcel le pide estas cosas al capellán. ¿Es una norma que lo limita o una orden de pecar? Lleva cada frase a su grupo.",
            grupos: ["Una norma que lo limita", "Una orden de pecar"],
            frases: [
              { texto: "Visite el pabellón solo los martes por la tarde", grupo: 0 },
              { texto: "No reparta folletos sin permiso del director", grupo: 0 },
              { texto: "Visite solo a los presos que aceptan su visita", grupo: 0 },
              { texto: "No entre al área de máxima seguridad", grupo: 0 },
              { texto: "Escriba que el preso no tenía golpes, aunque sí los tenía", grupo: 1 },
              { texto: "Dirija usted el culto de otra religión este viernes", grupo: 1 },
              { texto: "Deje de orar, aunque sea en privado", grupo: 1 },
              { texto: "Diga que usted no es cristiano", grupo: 1 },
            ],
            apoyo: "Limita: no entrar a ciertas áreas o a ciertas horas. Obliga a pecar: pedirle que mienta en un informe o que esconda un abuso",
            explica: "Las horas de visita, los folletos con permiso, visitar solo a quien acepta y no entrar a ciertas áreas son normas que lo limitan: las obedece aunque le incomoden. Mentir en un informe, dirigir el culto de otra religión, dejar de orar y negar a Cristo son órdenes de pecar: no las cumple.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la norma que limita y la orden de pecar: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Ante una norma que lo limita, el capellán obedece aunque le incomode.", verdad: true, explica: "Dios pide someterse a las autoridades: por eso obedece la norma que lo limita, aunque le incomode.", apoyo: "Ante una norma que lo limita, el capellán obedece aunque le incomode" },
              { texto: "Si una norma le incomoda, el capellán puede desobedecerla, porque obedece a Dios.", verdad: false, explica: "Una norma que lo limita se obedece aunque incomode; solo ante una orden de pecar se obedece a Dios antes que a los hombres.", apoyo: "porque Dios pide someterse a las autoridades" },
              { texto: "Pedirle al capellán que mienta en un informe es una orden de pecar.", verdad: true, explica: "Pedirle que mienta en un informe o que esconda un abuso lo obliga a pecar: no lo cumple.", apoyo: "Obliga a pecar: pedirle que mienta en un informe o que esconda un abuso" },
            ],
          },
          {
            consigna: "Sobre cómo responde el capellán: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Ante una orden de pecar, el capellán obedece a Dios con respeto y acepta las consecuencias.", verdad: true, explica: "Ante una orden de pecar, obedece a Dios antes que a los hombres, con respeto y aceptando las consecuencias, como Daniel.", apoyo: "Ante una orden de pecar, obedece a Dios antes que a los hombres, con respeto y aceptando las consecuencias, como Daniel" },
              { texto: "Visitar solo a los que aceptan su visita es una orden que obliga al capellán a pecar.", verdad: false, explica: "Es una norma que lo limita, y la obedece aunque le incomode.", apoyo: "Limita: visitar solo a los que aceptan la visita del capellán" },
              { texto: "Cuando el rey prohibió orar, Daniel armó un escándalo contra el rey.", verdad: false, explica: "Daniel no armó un escándalo: siguió siendo fiel y aceptó las consecuencias.", apoyo: "No armó un escándalo: siguió siendo fiel y aceptó las consecuencias", ref: "Daniel 6:10" },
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
            caso: "Un oficial nuevo de la cárcel te dice: Aquí no queremos fanáticos; si un preso te pregunta, di que no eres cristiano.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no puedes negar a Cristo, y se lo dices con respeto.", bien: true, explica: "Pedirle que niegue a Cristo es una orden de pecar: el capellán obedece a Dios antes que a los hombres, con respeto y aceptando las consecuencias." },
              { texto: "Que está bien: dirás que no eres cristiano para no tener problemas.", explica: "Negar a Cristo es pecar: ante una orden así, se obedece a Dios antes que a los hombres." },
              { texto: "Que lo vas a denunciar en las redes para que todo el mundo sepa cómo es.", explica: "Daniel no armó un escándalo: el capellán responde con respeto y con firmeza." },
              { texto: "Que dejarás de ir a la cárcel, porque ahí ya no te dejan ser cristiano.", explica: "Ante una orden de pecar, el capellán responde con respeto y con firmeza, y acepta las consecuencias, como Daniel." },
            ],
            apoyo: "Obliga a pecar: pedirle que niegue a Cristo o que deje de orar",
            explica: "Pedirle que niegue a Cristo es una orden de pecar. El capellán no la cumple: responde con respeto y con firmeza, y acepta las consecuencias, como Daniel.",
          },
          {
            caso: "Un guardia de la cárcel te dice: Si el director te pregunta, di que el preso se cayó solo; no fue nada.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no puedes mentir ni esconder un abuso, y se lo dices con respeto.", bien: true, explica: "Pedirle que mienta o que esconda un abuso es una orden de pecar: el capellán obedece a Dios antes que a los hombres, con respeto." },
              { texto: "Que dirás lo que él quiera, porque no quieres problemas con los guardias.", explica: "Mentir o esconder un abuso es pecar: ante esa orden, se obedece a Dios antes que a los hombres." },
              { texto: "Que vas a publicar lo que pasó en las redes, para que todos se enteren.", explica: "Daniel no armó un escándalo: el capellán responde con respeto y con firmeza." },
              { texto: "Que no dirás nada, ni lo que viste, para no meterte en ningún problema.", explica: "Callar para esconder un abuso también es pecar: el capellán no esconde un abuso." },
            ],
            apoyo: "Obliga a pecar: pedirle que mienta en un informe o que esconda un abuso",
            explica: "Mentir o esconder un abuso es una orden de pecar: el capellán obedece a Dios antes que a los hombres, con respeto, sin armar un escándalo y aceptando las consecuencias.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El capellán distingue una norma que lo limita, que obedece aunque le incomode, de una orden que lo obliga a pecar, que no cumple",
            titulo: "Un mes difícil en el hospital",
            relato: [
              "Eres capellán del hospital. Este mes llegó una directora nueva, y con ella vinieron varias normas y pedidos.",
              "Algunas cosas te incomodan, y otra te parece que va contra tu fe. Quieres responder con respeto y con firmeza.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "La directora pide que nadie reparta folletos en los pasillos sin permiso. ¿Qué haces?",
                opciones: [
                  { texto: "La obedeces aunque te incomode: es una norma que te limita.", bien: true, explica: "No repartir folletos sin permiso es una norma que limita: se obedece aunque incomode." },
                  { texto: "Sigues repartiendo, porque hay que obedecer a Dios antes que a los hombres.", explica: "Una norma que limita no es una orden de pecar: se obedece aunque incomode." },
                  { texto: "Renuncias, porque no puedes servir donde no te dejan repartir folletos.", explica: "Es una norma que lo limita: el capellán la obedece aunque le incomode, porque Dios pide someterse a las autoridades." },
                ],
                apoyo: "Ante una norma que lo limita, el capellán obedece aunque le incomode, porque Dios pide someterse a las autoridades",
                explica: "No repartir folletos sin permiso es una norma que limita: se obedece aunque incomode, porque Dios pide someterse a las autoridades.",
              },
              {
                tipo: "situacion",
                pregunta: "Te piden que firmes que visitaste a un paciente que no alcanzaste a ver. ¿Qué haces?",
                opciones: [
                  { texto: "Dices con respeto que no puedes mentir en un informe.", bien: true, explica: "Pedirle que mienta en un informe lo obliga a pecar: no lo cumple, y lo dice con respeto." },
                  { texto: "Firmas, porque es solo un papel y nadie lo va a revisar nunca.", explica: "Mentir en un informe es pecar, aunque nadie lo revise." },
                  { texto: "Firmas, pero prometes visitarlo mañana para que sea verdad.", explica: "Firmar algo que no pasó es mentir en un informe: una orden de pecar." },
                ],
                apoyo: "Obliga a pecar: pedirle que mienta en un informe o que esconda un abuso",
                explica: "Pedirle que mienta en un informe es una orden de pecar: el capellán no la cumple, y lo dice con respeto.",
              },
              {
                tipo: "situacion",
                pregunta: "La directora se molesta y te dice que eso tendrá consecuencias. ¿Qué haces?",
                opciones: [
                  { texto: "Aceptas las consecuencias con respeto, como Daniel.", bien: true, explica: "Ante una orden de pecar, se obedece a Dios antes que a los hombres, con respeto y aceptando las consecuencias, como Daniel." },
                  { texto: "Le contestas a gritos y amenazas con denunciarla en las redes.", explica: "Daniel no armó un escándalo: el capellán responde con respeto y con firmeza." },
                  { texto: "Firmas al fin, para no perder tu puesto de capellán en el hospital.", explica: "Ante una orden de pecar se obedece a Dios, aunque haya consecuencias." },
                ],
                apoyo: "Ante una orden de pecar, obedece a Dios antes que a los hombres, con respeto y aceptando las consecuencias, como Daniel",
                explica: "Ante una orden de pecar, el capellán obedece a Dios antes que a los hombres, con respeto y aceptando las consecuencias, como Daniel.",
              },
              {
                tipo: "explica",
                apoyo: "El capellán distingue una norma que lo limita, que obedece aunque le incomode, de una orden que lo obliga a pecar, que no cumple",
                clave: {
                  id: "pr-capellania-5-6-a6-1",
                  tipo: "corta",
                  pregunta: "¿En qué se diferencian la norma de los folletos y el pedido de firmar, y cómo respondiste a cada uno?",
                  ideas: [
                    { id: "norma", peso: 35, texto: "La de los folletos es una norma que me limita, y la obedezco aunque me incomode.", formas: ["(norma|regla) que (me|lo|te|nos) limita", "limit*", "obedez* aunque", "aunque (me|le|te|nos) incomod*", "incomod*", "la (obedezco|obedeci|cumplo|cumpli|obedeceria)"] },
                    { id: "pecar", peso: 35, texto: "Firmar algo falso es mentir en un informe: una orden de pecar.", formas: ["(orden|pedido) de pecar", "pecar", "pecado", "mentir*", "mentira", "falso", "falsa"] },
                    { id: "respeto", peso: 30, texto: "Ante la orden de pecar, obedezco a Dios, con respeto y aceptando las consecuencias.", formas: ["con respeto", "respet*", "consecuencias", "obedec* a dios", "antes que a los hombres", "daniel"] },
                  ],
                  errores: [
                    { id: "firmar", texto: "Firmar algo falso es mentir en un informe: el capellán no lo hace.", formas: ["(firmo|firmaria|firmare|firme) (el|ese|la|esa) (papel|informe|hoja)"], anula: "pecar" },
                    { id: "desobedecer", texto: "Una norma que lo limita se obedece aunque incomode.", formas: ["(desobedezco|desobedecer|desobedeceria|desobedeci) la norma", "(sigo|seguiria|seguire) repartiendo"], anula: "norma" },
                  ],
                  modelo: "La norma de los folletos me limita, y la obedezco aunque me incomode. Firmar que visité a un paciente que no vi es mentir en un informe: una orden de pecar. No la cumplo; respondo con respeto y acepto las consecuencias.",
                },
              },
            ],
          },
          {
            apoyo: "Cuando su conciencia no le permite algo, lo dice con respeto, facilita que otro atienda a la persona y acepta las consecuencias",
            titulo: "La ceremonia en la cárcel",
            relato: [
              "Eres capellana cristiana en la cárcel del condado. Murió la madre de un preso de otra religión, y él pide una ceremonia de despedida.",
              "El director te pide que tú dirijas la ceremonia con los ritos de la religión del preso, porque su líder no puede venir hoy.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Agradeces la confianza y escuchas qué necesita el preso.", bien: true, explica: "Lo primero es agradecer la confianza y escuchar qué necesita la persona." },
                  { texto: "Le dices al director que no, y te vas sin escuchar al preso.", explica: "Primero se agradece la confianza y se escucha qué necesita la persona." },
                  { texto: "Empiezas enseguida la ceremonia con sus ritos, para no hacerlo esperar.", explica: "Dirigir los ritos de otra religión va contra la conciencia del capellán: primero se agradece y se escucha." },
                ],
                apoyo: "Paso 1, agradecer la confianza y escuchar qué necesita la familia",
                explica: "Lo primero es agradecer la confianza y escuchar qué necesita la persona.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo le respondes al director?",
                opciones: [
                  { texto: "Le dices con respeto que tu conciencia no te deja dirigir esos ritos.", bien: true, explica: "Se explica con respeto que la conciencia no le permite dirigir los ritos de otra religión." },
                  { texto: "Le dices que esa religión está equivocada y que no la vas a apoyar en nada.", explica: "El capellán sigue sirviendo con el mismo amor, sin criticar la fe de la persona." },
                  { texto: "Le dices que sí, porque el director manda y hay que obedecerle en todo.", explica: "Dirigir el culto de otra religión obliga al capellán a pecar: no lo cumple." },
                ],
                apoyo: "Paso 2, explicar con respeto que su conciencia no le permite dirigir los ritos de otra religión",
                explica: "Se explica con respeto que la conciencia no le permite dirigir los ritos de otra religión.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces para que el preso no se quede sin atención?",
                opciones: [
                  { texto: "Buscas con la cárcel a un líder de su fe en la comunidad.", bien: true, explica: "Se facilita la atención: se busca con la institución a un líder de esa fe en la comunidad." },
                  { texto: "Le dices que se conforme con una oración tuya, hecha a tu manera.", explica: "El capellán facilita que otro atienda a la persona según su fe." },
                  { texto: "Le dices que espere a que vuelva su líder, sin buscar a nadie más.", explica: "Se facilita la atención: se busca a un líder de esa fe en la comunidad." },
                ],
                apoyo: "Paso 3, facilitar la atención: buscar con el hospital a un líder de esa fe en la comunidad",
                explica: "Se facilita la atención buscando con la institución a un líder de esa fe en la comunidad, y se ofrece compañía y ayuda en lo que sí puede hacer.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, seguir sirviendo a esa familia con el mismo amor, sin criticar su fe",
                clave: {
                  id: "pr-capellania-5-6-a6-2",
                  tipo: "corta",
                  pregunta: "El preso te pregunta por qué no dirigiste la ceremonia. ¿Qué le respondes, y qué haces después?",
                  ideas: [
                    { id: "conciencia", peso: 35, texto: "Que mi conciencia no me permite dirigir los ritos de otra religión.", formas: ["conciencia", "ritos de otra religion", "(mi|su) fe (no|me)"] },
                    { id: "ayuda", peso: 35, texto: "Que busqué a un líder de su fe, y le ofrezco mi compañía y mi ayuda en lo que sí puedo hacer.", formas: ["lider de su fe", "(busque|buscar|busco|buscamos|buscare) (a|un) (lider|otro|alguien)", "compania", "acompan*", "(mi|la|mis) ayuda", "lo que si (puedo|puede)"] },
                    { id: "amor", peso: 30, texto: "Que sigo sirviéndole con el mismo amor, sin criticar su fe.", formas: ["mismo amor", "con amor", "(sin|no|ni) (criticar|critico|critique|criticare) su fe", "respet* su fe", "segu* sirvi*", "sigo sirvi*"] },
                  ],
                  errores: [
                    { id: "criticar", texto: "El capellán sigue sirviendo con el mismo amor, sin criticar la fe de la persona.", formas: ["(su|esa|tu) religion (esta|es) (equivocada|falsa|mala)"], anula: "amor" },
                  ],
                  modelo: "Le respondo con respeto que mi conciencia no me permite dirigir los ritos de otra religión, pero busqué a un líder de su fe. Le ofrezco mi compañía y mi ayuda, y sigo sirviéndole con el mismo amor, sin criticar su fe.",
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
            apoyo: "Pedro y Juan obedecieron a Dios antes que a los hombres, Daniel siguió orando aunque el rey lo prohibió, y el servicio nace de buena conciencia",
            ref: "Hechos 4:19-20",
            clave: {
              id: "pr-capellania-5-6-a7-1",
              tipo: "corta",
              pregunta: "¿Cuándo se obedece a Dios antes que a los hombres? Explícalo con lo que hicieron Daniel y los apóstoles.",
              ideas: [
                { id: "orden", peso: 40, texto: "Cuando una autoridad da una orden de pecar, como prohibir orar o predicar.", formas: ["orden de pecar", "(obliga|obligan|obligue|obligaba) a pecar", "pecar", "pecado", "prohib*", "contra (su|la|mi|nuestra) (fe|conciencia)"] },
                { id: "ejemplos", peso: 30, texto: "A Pedro y Juan les prohibieron predicar, y Daniel siguió orando aunque el rey lo prohibió.", formas: ["sigui* orando", "(siguio|seguia|siguieron|seguian) (orando|predicando|fiel|fieles)", "tres veces al dia", "(el|un) rey", "predicar", "juzgad"] },
                { id: "respeto", peso: 30, texto: "Lo hicieron con respeto, sin armar un escándalo, aceptando las consecuencias.", formas: ["con respeto", "respet*", "consecuencias", "(sin|no|ni) arm* (un|ningun) escandalo"] },
              ],
              modelo: "Se obedece a Dios antes que a los hombres cuando una autoridad da una orden de pecar. A Pedro y Juan les prohibieron predicar, y Daniel siguió orando aunque el rey lo prohibió. Lo hicieron con respeto, sin armar un escándalo y aceptando las consecuencias.",
            },
          },
          {
            apoyo: "Ante una norma que lo limita, el capellán obedece aunque le incomode, porque Dios pide someterse a las autoridades",
            clave: {
              id: "pr-capellania-5-6-a7-2",
              tipo: "corta",
              pregunta: "Un capellán dice: Si una norma de la institución no me gusta, obedezco a Dios antes que a los hombres y no la cumplo. ¿Qué le respondes?",
              ideas: [
                { id: "limita", peso: 40, texto: "Que una norma que lo limita se obedece aunque incomode, porque Dios pide someterse a las autoridades.", formas: ["aunque (le|te|me|nos|les) incomod*", "incomod*", "(se|la) (obedece|obedecen|cumple|cumplen)", "someter*", "autoridades", "(norma|regla) que (lo|te|me|nos|les) limita", "limit*"] },
                { id: "pecar", peso: 35, texto: "Que solo ante una orden de pecar se obedece a Dios antes que a los hombres.", formas: ["orden de pecar", "(obliga|obligue|obligan) a pecar", "pecar", "pecado"] },
                { id: "distingue", peso: 25, texto: "Que el capellán sabio distingue una cosa de la otra.", formas: ["distingu*", "no es lo mismo", "diferen*", "sabio"] },
              ],
              errores: [
                { id: "razon", texto: "Una norma que lo limita se obedece aunque incomode; solo una orden de pecar no se cumple.", formas: ["(tiene|tienes) razon"], anula: "limita" },
              ],
              modelo: "Le respondo que una norma que lo limita se obedece aunque le incomode, porque Dios pide someterse a las autoridades. Solo ante una orden de pecar se obedece a Dios antes que a los hombres. El capellán sabio distingue una cosa de la otra.",
            },
          },
        ],
      },
    ],
  },
};
