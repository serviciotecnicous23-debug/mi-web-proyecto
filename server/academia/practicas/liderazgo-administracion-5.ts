/**
 * Las prácticas de la materia `liderazgo-administracion-5` (especialidad «Liderazgo y administración»), «Marco legal de
 * las organizaciones religiosas». Hechas solo con lo que dice cada lección
 * (server/academia/contenido/liderazgo-administracion-5.ts), con la guía de docs/academia-practicas.md.
 *
 * Todo se mira desde quien administra una iglesia o un ministerio (el administrador, el tesorero, el secretario del
 * consejo, el encargado del edificio): la iglesia y el Estado en tiempo de elecciones, la corporación y sus estatutos, las
 * exenciones y la nómina, la contratación por escrito, el deber de cuidado, el reporte del abuso de un menor y el
 * accidente en el templo, y la compra de un terreno. No se repiten las actividades de lo legal básico de «Administración y
 * gobierno de la iglesia» (n5-administracion), de «Marco legal y ético del capellán» (capellania-5) ni de «Ética y límites
 * del consejero» (familia-consejeria-5). El plazo para reportar un abuso en Texas se escribe como lo dice la lección: toda
 * persona, de inmediato; los profesionales, a más tardar en 24 horas. Lo legal es una guía general, no un consejo legal.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_LIDERAZGO_ADMINISTRACION_5: PracticasMateria = {
  materia: "liderazgo-administracion-5",
  mision: {
    titulo: "La iglesia en regla: a César lo de César, y a Dios lo de Dios",
    intro:
      "El consejo de tu iglesia te nombró administrador, y este año todo llega junto: se acerca una elección, los estatutos tienen veinte años sin revisarse, la iglesia compró su primer edificio, hay que contratar a una secretaria, una hermana se resbaló en el pasillo y encontraron un terreno para construir el templo. Antes de cada decisión, el consejo quiere saber qué protege la ley de los Estados Unidos y de Texas y qué le pide a la iglesia. Repasa las seis lecciones para tener cada respuesta lista.",
    cierre:
      "Ya conoces el marco legal de la iglesia: ora por todas las autoridades y no apoya ni ataca a candidatos; se forma como corporación, con estatutos completos y la propiedad a su nombre; tiene en regla sus exenciones y su nómina; contrata con justicia y por escrito; cuida que nadie sufra daño y reporta de inmediato la sospecha de abuso de un menor; y compra su propiedad con orden y a la luz. Lo legal es una guía general, no un consejo legal: ante una duda concreta, se consulta a un abogado.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La iglesia y el Estado
    "liderazgo-administracion-5-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué mandó Jesús sobre lo que se le debe a César?", reverso: "Dar a César lo que es de César, y a Dios lo que es de Dios.", apoyo: "Jesús mandó dar a César lo que es de César y a Dios lo que es de Dios" },
              { frente: "¿Qué dijeron los apóstoles cuando les prohibieron predicar?", reverso: "Que es necesario obedecer a Dios antes que a los hombres.", apoyo: "los apóstoles obedecieron a Dios antes que a los hombres" },
              { frente: "¿Para qué pidió Pablo orar por los reyes y por los que están en eminencia?", reverso: "Para que vivamos quieta y reposadamente en toda piedad y honestidad.", apoyo: "Pablo pidió orar «por los reyes y por todos los que están en eminencia, para que vivamos quieta y reposadamente en toda piedad y honestidad»" },
              { frente: "¿Qué protege la Primera Enmienda?", reverso: "El libre ejercicio de la religión; y prohíbe que el gobierno establezca una religión oficial.", apoyo: "La Primera Enmienda protege el libre ejercicio de la religión y prohíbe que el gobierno establezca una religión oficial" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿En cuántos reinos vive la iglesia, según la lección?", reverso: "En dos: obedece a Dios por encima de todo, y respeta a las autoridades que Dios estableció.", apoyo: "La iglesia vive en dos reinos: obedece a Dios por encima de todo, y respeta a las autoridades que Dios estableció" },
              { frente: "¿Qué libertad de la iglesia protege la ley en los Estados Unidos?", reverso: "La de creer, reunirse y enseñar.", apoyo: "En los Estados Unidos, la ley protege la libertad de la iglesia para creer, reunirse y enseñar" },
              { frente: "Además de proteger su libertad, ¿qué le pone la ley a la iglesia?", reverso: "Algunos límites, que conviene conocer para usar bien su libertad.", apoyo: "y también le pone algunos límites. Conocerlos ayuda a la iglesia a usar bien su libertad" },
              { frente: "¿Por qué autoridades ora la iglesia?", reverso: "Por todas, sean del partido que sean.", apoyo: "La iglesia ora por las autoridades, sean del partido que sean" },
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
            consigna: "Cuando les prohibieron predicar, ¿qué dijeron los apóstoles que es necesario? Toca las palabras que lo dicen.",
            texto: "Es necesario [[obedecer a Dios antes que a los hombres]]",
            apoyo: "La conciencia ante Dios va primero",
            ref: "Hechos 5:29",
            explica: "Cuando les prohibieron predicar, los apóstoles dijeron: «Es necesario obedecer a Dios antes que a los hombres». La conciencia ante Dios va primero.",
          },
          {
            consigna: "Pablo pidió orar por las autoridades. ¿Por quiénes, exactamente? Toca las palabras que lo dicen.",
            texto: "por [[los reyes]] y por [[todos los que están en eminencia]], para que vivamos quieta y reposadamente en toda piedad y honestidad",
            apoyo: "La iglesia ora por las autoridades, sean del partido que sean",
            ref: "1 Timoteo 2:1-2",
            explica: "Pablo pidió orar «por los reyes y por todos los que están en eminencia, para que vivamos quieta y reposadamente en toda piedad y honestidad». La iglesia ora por las autoridades, sean del partido que sean.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre lo que dice la ley de la libertad religiosa: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La Primera Enmienda protege el libre ejercicio de la religión.", verdad: true, explica: "Y además prohíbe que el gobierno establezca una religión oficial.", apoyo: "La Primera Enmienda protege el libre ejercicio de la religión y prohíbe que el gobierno establezca una religión oficial" },
              { texto: "La ley de libertad religiosa de Texas permite que el gobierno ordene el cierre de los lugares de culto.", verdad: false, explica: "Al contrario: desde 2021, la ley de Texas prohíbe ordenar el cierre de los lugares de culto.", apoyo: "y desde 2021 prohíbe ordenar el cierre de los lugares de culto" },
              { texto: "La enmienda Johnson prohíbe que una iglesia exenta apoye o ataque a candidatos en una campaña.", verdad: true, explica: "Y sigue vigente: un acuerdo de 2025 que la limitaba no llegó a tomar efecto.", apoyo: "La enmienda Johnson, del código de impuestos, prohíbe que una iglesia exenta apoye o ataque a candidatos en una campaña" },
            ],
          },
          {
            consigna: "Sobre la Primera Enmienda, la ley de Texas y la enmienda Johnson: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La Primera Enmienda permite que el gobierno establezca una religión oficial.", verdad: false, explica: "La Primera Enmienda prohíbe que el gobierno establezca una religión oficial, y protege el libre ejercicio de la religión.", apoyo: "La Primera Enmienda protege el libre ejercicio de la religión y prohíbe que el gobierno establezca una religión oficial" },
              { texto: "La ley de Texas de 1999 dice que una agencia del gobierno no puede imponer una carga sustancial al libre ejercicio de la religión.", verdad: true, explica: "Salvo en lo que la misma ley permite; y desde 2021 prohíbe ordenar el cierre de los lugares de culto.", apoyo: "una agencia del gobierno no puede imponer una carga sustancial al libre ejercicio de la religión de una persona" },
              { texto: "La enmienda Johnson ya no está vigente desde un acuerdo de 2025.", verdad: false, explica: "La enmienda Johnson sigue vigente: el acuerdo de 2025 que la limitaba no llegó a tomar efecto, y el caso sigue en los tribunales.", apoyo: "sigue vigente: un acuerdo de 2025 que la limitaba no llegó a tomar efecto, y el caso sigue en los tribunales" },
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
            consigna: "Completa lo que prohíbe la enmienda Johnson.",
            texto: "La enmienda Johnson, del código de [[impuestos]], prohíbe que una iglesia [[exenta]] apoye o [[ataque]] a candidatos en una campaña.",
            distractores: ["tránsito", "pequeña", "conozca"],
            errores: {
              "tránsito": "La enmienda Johnson es del código de impuestos.",
              "pequeña": "La regla es para la iglesia exenta: le prohíbe apoyar o atacar a candidatos en una campaña.",
              conozca: "Lo que prohíbe es que la iglesia exenta apoye o ataque a candidatos en una campaña.",
            },
            apoyo: "La enmienda Johnson, del código de impuestos, prohíbe que una iglesia exenta apoye o ataque a candidatos en una campaña",
            explica: "La enmienda Johnson, del código de impuestos, prohíbe que una iglesia exenta apoye o ataque a candidatos en una campaña, y sigue vigente.",
          },
          {
            consigna: "Completa lo que protegen la Primera Enmienda y la ley de Texas.",
            texto: "La Primera Enmienda protege el libre [[ejercicio]] de la religión, y la ley de Texas del capítulo 110 prohíbe desde 2021 ordenar el [[cierre]] de los lugares de [[culto]].",
            distractores: ["comercio", "apertura", "trabajo"],
            errores: {
              comercio: "La Primera Enmienda protege el libre ejercicio de la religión.",
              apertura: "Desde 2021, la ley de Texas prohíbe ordenar el cierre de los lugares de culto.",
              trabajo: "La ley de Texas habla del cierre de los lugares de culto.",
            },
            apoyo: "La Primera Enmienda y la ley de Texas del capítulo 110 protegen la libertad religiosa",
            explica: "La Primera Enmienda protege el libre ejercicio de la religión y prohíbe una religión oficial; y la ley de Texas del capítulo 110, de 1999, desde 2021 prohíbe ordenar el cierre de los lugares de culto.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "En tiempo de elecciones, ¿lo puede hacer la iglesia o no puede? Lleva cada frase a su grupo.",
            grupos: ["La iglesia puede", "La iglesia no puede"],
            frases: [
              { texto: "Enseñar lo que la Biblia dice de los temas morales", grupo: 0 },
              { texto: "Orar por las autoridades y por todos los candidatos", grupo: 0 },
              { texto: "Animar a votar, sin decir por quién", grupo: 0 },
              { texto: "Invitar a todos los candidatos por igual a un foro", grupo: 0 },
              { texto: "Apoyar o atacar a un candidato en sus cultos", grupo: 1 },
              { texto: "Usar su dinero o su templo para una campaña", grupo: 1 },
              { texto: "Decir por quién votar en nombre de la iglesia", grupo: 1 },
              { texto: "Prestar el templo solo a un candidato para su acto", grupo: 1 },
            ],
            apoyo: "La iglesia sí puede enseñar lo que la Biblia dice de los temas morales, orar por las autoridades y animar a votar sin decir por quién",
            explica: "La iglesia enseña los temas morales, ora por todos, anima a votar sin decir por quién e invita a todos los candidatos por igual; pero no apoya ni ataca a candidatos, ni usa su dinero, su templo o su boletín para una campaña.",
          },
          {
            consigna: "¿Es la voz de la iglesia o es la campaña de un partido? Lleva cada frase a su grupo.",
            grupos: ["Voz de la iglesia", "Campaña de un partido"],
            frases: [
              { texto: "Predicar sobre la vida, la justicia y la familia según la Biblia", grupo: 0 },
              { texto: "Orar en el culto por todos los candidatos", grupo: 0 },
              { texto: "Animar a la iglesia a votar con conciencia", grupo: 0 },
              { texto: "Decir desde el púlpito por qué candidato votar", grupo: 1 },
              { texto: "Poner en el boletín la propaganda de un candidato", grupo: 1 },
              { texto: "Usar el dinero de la iglesia para una campaña", grupo: 1 },
            ],
            apoyo: "Voz de la iglesia: orar por todos los candidatos. Campaña: poner en el boletín la propaganda de uno",
            explica: "La voz de la iglesia predica lo que la Biblia dice, ora por todos los candidatos y anima a votar con conciencia; la campaña dice desde el púlpito por quién votar o usa el boletín o el dinero de la iglesia para un candidato.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 2, explicarle que la iglesia exenta no puede apoyar ni atacar a candidatos en sus cultos, sus publicaciones o con sus recursos",
            situacion: "Eres el administrador de tu iglesia, y faltan tres semanas para las elecciones de la ciudad. Varias personas te buscan con preguntas.",
            escenas: [
              {
                id: "e1",
                narra: "Un candidato llama a la oficina y pide prestado el templo el sábado para un acto de su campaña.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Le explicas con respeto que el templo no se presta para actos de campaña.", valor: 2, explica: "La iglesia no usa su dinero, su templo o su boletín para una campaña: prestar el templo solo a uno para su acto es campaña.", siguiente: "e2" },
                  { texto: "Se lo prestas, porque sus ideas se parecen mucho a lo que enseña la iglesia.", valor: 0, explica: "La enmienda Johnson prohíbe que una iglesia exenta apoye o ataque a candidatos: prestar el templo solo a uno para su acto es campaña.", siguiente: "e1b" },
                  { texto: "Le dices que no, sin darle ninguna explicación, y cuelgas enseguida el teléfono.", valor: 1, explica: "La decisión es correcta, pero se responde con respeto y se explica la regla: el templo no se usa para una campaña.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "El sábado, el candidato hace su acto en el templo, y el domingo varios hermanos se quejan.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Reconoces el error y escribes la regla para las próximas elecciones.", valor: 2, explica: "Es el paso 6 del ejemplo de la lección: escribir esta regla en la política de comunicación de la iglesia para las próximas elecciones.", siguiente: "e2" },
                  { texto: "Les dices que la iglesia puede apoyar a cualquier candidato que le parezca bien.", valor: 0, explica: "La enmienda Johnson, que sigue vigente, prohíbe que una iglesia exenta apoye o ataque a candidatos en una campaña.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una hermana del equipo de comunicación quiere poner en el boletín una nota que pida votar por uno de los candidatos.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que el boletín puede animar a votar, sin decir por quién.", valor: 2, explica: "La iglesia sí puede animar a votar sin decir por quién; pero no usa su boletín para una campaña." },
                  { texto: "Que la publique, pero sin poner el nombre de la iglesia en la nota.", valor: 0, explica: "Aunque no lleve el nombre, el boletín es de la iglesia: la iglesia no usa su boletín para una campaña." },
                  { texto: "Que mejor no publique nada sobre las elecciones durante este mes.", valor: 1, explica: "No apoyar a nadie está bien, pero la iglesia sí puede animar a votar sin decir por quién." },
                ],
              },
              {
                id: "e3",
                narra: "El pastor te pregunta si puede decir en el culto del domingo por quién va a votar él.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que puede opinar como persona, pero no en el culto.", valor: 2, explica: "El pastor puede opinar como persona, aclarando que habla a título personal, pero no en los cultos, en las publicaciones ni con los recursos de la iglesia." },
                  { texto: "Que sí, siempre que aclare antes que habla a título personal.", valor: 0, explica: "Ni aun aclarándolo: en los cultos, no. El pastor no apoya a un candidato desde el púlpito." },
                  { texto: "Que mejor no hable con nadie de su voto, ni siquiera en su casa.", valor: 1, explica: "Evita el problema, pero el pastor sí puede opinar como persona, fuera de los cultos y de las publicaciones de la iglesia." },
                ],
              },
            ],
          },
          {
            apoyo: "Voz de la iglesia: invitar a todos los candidatos por igual a un foro. Campaña: prestar el templo solo a uno para su acto",
            situacion: "Eres el secretario del consejo de tu iglesia, y se acerca una elección muy reñida en tu condado.",
            escenas: [
              {
                id: "e1",
                narra: "Un hermano pide que el consejo apruebe un foro en el templo con los candidatos.",
                pregunta: "¿Qué propones al consejo?",
                opciones: [
                  { texto: "Invitar a todos los candidatos por igual a un foro.", valor: 2, explica: "Es la voz de la iglesia: invitar a todos los candidatos por igual a un foro. Prestar el templo solo a uno sería campaña.", siguiente: "e2" },
                  { texto: "Invitar solo al candidato que mejor defiende a la familia.", valor: 0, explica: "Campaña: prestar el templo solo a uno para su acto. La iglesia exenta no apoya ni ataca a candidatos.", siguiente: "e1b" },
                  { texto: "No hacer ningún foro, para no tener que hablar de la elección.", valor: 1, explica: "No hace falta evitarlo: invitar a todos los candidatos por igual a un foro es parte de la voz de la iglesia.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Otro miembro del consejo advierte que invitar a uno solo sería apoyarlo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Cambias la propuesta e invitas a todos los candidatos por igual.", valor: 2, explica: "Así el foro es voz de la iglesia y no campaña: todos los candidatos, por igual.", siguiente: "e2" },
                  { texto: "Sigues con tu idea, porque ese candidato es el que más le conviene a la iglesia.", valor: 0, explica: "La enmienda Johnson prohíbe que una iglesia exenta apoye o ataque a candidatos en una campaña.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un diácono quiere que el domingo se ore solo por el candidato que él prefiere.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que la iglesia ora por todos los candidatos, sean del partido que sean.", valor: 2, explica: "Voz de la iglesia: orar por todos los candidatos. La iglesia ora por las autoridades, sean del partido que sean." },
                  { texto: "Que está bien, porque orar por un candidato nunca es apoyarlo en una campaña.", valor: 0, explica: "La voz de la iglesia ora por todos los candidatos, no solo por el que alguien prefiere." },
                  { texto: "Que mejor no se ore por la elección, para evitar problemas.", valor: 1, explica: "Evita el problema, pero la iglesia sí ora por las autoridades y por todos los candidatos." },
                ],
              },
              {
                id: "e3",
                narra: "Después del culto, un joven te pregunta si él puede apoyar a su candidato.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que puede, como persona, fuera de las actividades de la iglesia.", valor: 2, explica: "Cada hermano puede apoyar a quien quiera como persona, fuera de las actividades de la iglesia." },
                  { texto: "Que puede repartir su propaganda en el templo, al salir del culto.", valor: 0, explica: "El apoyo de cada hermano es como persona, fuera de las actividades de la iglesia." },
                  { texto: "Que lo consulte primero con el pastor, por si acaso.", valor: 1, explica: "Consultar no está mal, pero la respuesta es clara: cada hermano puede apoyar a quien quiera como persona, fuera de las actividades de la iglesia." },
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
            apoyo: "Hay cosas que se le deben al Estado, y hay cosas que solo son de Dios",
            ref: "Mateo 22:21; Hechos 5:29",
            clave: {
              id: "pr-liderazgo-administracion-5-1-a7-1",
              tipo: "corta",
              pregunta: "Según Mateo 22:21 y Hechos 5:29, ¿cómo se relaciona la iglesia con el Estado?",
              ideas: [
                { id: "cesar", peso: 50, texto: "Jesús mandó dar a César lo que es de César y a Dios lo que es de Dios: hay cosas que se le deben al Estado.", formas: ["a cesar", "de cesar", "lo que se le debe", "lo que le (debe|debemos|deben|corresponde)", "cosas que se le deben", "respet* autoridad*", "obedec* (las|sus) leyes", "cumpl* (la|las) (ley|leyes)", "sujet* autoridad*"] },
                { id: "dios", peso: 50, texto: "Pero la conciencia ante Dios va primero: es necesario obedecer a Dios antes que a los hombres.", formas: ["obedec* dios antes", "obedec* dios primero", "dios antes que", "antes que a los hombres", "conciencia", "dios (va|esta|viene) primero", "primero (a|es) dios", "dios por encima"] },
              ],
              errores: [
                { id: "estado-primero", texto: "La conciencia ante Dios va primero: es necesario obedecer a Dios antes que a los hombres.", formas: ["obedec* hombres antes", "(estado|gobierno|autoridades) (va|van|esta|estan) primero", "(estado|gobierno|autoridades) por encima de dios"], anula: "dios" },
              ],
              modelo: "Jesús mandó dar a César lo que es de César y a Dios lo que es de Dios: hay cosas que se le deben al Estado. Pero la conciencia ante Dios va primero, porque es necesario obedecer a Dios antes que a los hombres.",
            },
          },
          {
            apoyo: "La iglesia vive en dos reinos: obedece a Dios por encima de todo, y respeta a las autoridades que Dios estableció",
            ref: "Mateo 22:21; Hechos 5:29",
            clave: {
              id: "pr-liderazgo-administracion-5-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que, si la iglesia obedece a Dios, no tiene por qué respetar a las autoridades. ¿Qué le respondes con Mateo 22:21 y Hechos 5:29?",
              ideas: [
                { id: "respeta", peso: 40, texto: "La iglesia respeta a las autoridades que Dios estableció: da a César lo que es de César.", formas: ["respet* autoridad*", "a cesar", "de cesar", "ora* por (las|todas) autoridades", "autoridades que dios establecio", "cosas que se le deben"] },
                { id: "primero", peso: 30, texto: "Obedece a Dios por encima de todo: es necesario obedecer a Dios antes que a los hombres.", formas: ["obedec* dios antes", "dios antes que", "antes que a los hombres", "dios por encima", "por encima de todo", "dios primero", "primero (a|es) dios", "conciencia"] },
                { id: "pecar", peso: 30, texto: "Solo si una ley mandara pecar, obedece a Dios con respeto y acepta las consecuencias.", formas: ["peca*", "acept* consecuencias"] },
              ],
              errores: [
                { id: "razon", texto: "La iglesia obedece a Dios por encima de todo, y respeta a las autoridades que Dios estableció.", formas: ["tiene razon"], anula: "respeta" },
              ],
              modelo: "Le respondo que la iglesia respeta a las autoridades que Dios estableció y da a César lo que es de César. Obedece a Dios por encima de todo, antes que a los hombres, y solo si una ley mandara pecar obedece a Dios con respeto y acepta las consecuencias.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La forma legal de la iglesia
    "liderazgo-administracion-5-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuándo necesita una iglesia una forma legal clara?", reverso: "Cuando compra un terreno, abre una cuenta, contrata a alguien o firma un contrato.", apoyo: "cuando compra un terreno, abre una cuenta, contrata a alguien o firma un contrato, necesita una forma legal clara" },
              { frente: "¿Qué protege la forma legal de la iglesia, y qué ordena?", reverso: "Protege los bienes de la iglesia y a sus líderes, y ordena cómo se toman las decisiones.", apoyo: "Esa forma protege los bienes de la iglesia y a sus líderes, y ordena cómo se toman las decisiones" },
              { frente: "¿A nombre de quién quedan la propiedad y las cuentas de la iglesia?", reverso: "A nombre de la iglesia, nunca del pastor ni de un miembro.", apoyo: "La propiedad y las cuentas quedan a nombre de la iglesia, nunca a nombre del pastor ni de un miembro" },
              { frente: "¿Qué incluye también el orden que pide 1 Corintios 14:40?", reverso: "La forma legal de la iglesia.", apoyo: "El orden también incluye la forma legal de la iglesia" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Ante quién se presenta el Formulario 202, y cuánto cobra?", reverso: "Ante la Secretaría de Estado de Texas, que cobra 25 dólares.", apoyo: "con el certificado de formación (Formulario 202) ante la Secretaría de Estado de Texas, que cobra 25 dólares" },
              { frente: "¿Qué código de Texas rige a las corporaciones sin fines de lucro?", reverso: "El Código de Organizaciones Comerciales, en su capítulo 22.", apoyo: "Esas corporaciones se rigen por el Código de Organizaciones Comerciales de Texas, cuyo capítulo 22 trata de las corporaciones sin fines de lucro" },
              { frente: "Si la corporación tiene junta directiva, ¿cuántos directores necesita como mínimo?", reverso: "Tres, según la sección 22.204.", apoyo: "Si la corporación tiene junta directiva, no puede tener menos de tres directores (sección 22.204)" },
              { frente: "¿Qué hace la corporación con las deudas de la iglesia?", reverso: "Las separa de las deudas de sus líderes.", apoyo: "La corporación protege los bienes de la iglesia y separa sus deudas de las de sus líderes" },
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
            consigna: "Proverbios habla de la dirección sabia. ¿Qué pasa donde no la hay? Toca las palabras que lo dicen.",
            texto: "Donde no hay dirección sabia, [[caerá el pueblo]]; Mas en la multitud de consejeros hay seguridad",
            apoyo: "Los estatutos dan esa dirección",
            ref: "Proverbios 11:14",
            explica: "«Donde no hay dirección sabia, caerá el pueblo; Mas en la multitud de consejeros hay seguridad». Los estatutos dan esa dirección.",
          },
          {
            consigna: "Pablo pide procurar lo bueno. ¿Delante de quiénes? Toca las palabras que lo dicen.",
            texto: "procurad lo bueno [[delante de todos los hombres]]",
            apoyo: "Cumplir bien la ley es parte del testimonio de la iglesia",
            ref: "Romanos 12:17",
            explica: "«procurad lo bueno delante de todos los hombres»: cumplir bien la ley es parte del testimonio de la iglesia.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo se forma una iglesia en Texas.",
            texto: "Muchas iglesias se forman como corporación sin fines de [[lucro]], con el certificado de [[formación]] ante la Secretaría de Estado de Texas, que cobra 25 dólares. Si tienen junta, son al menos [[tres]] directores.",
            distractores: ["impuestos", "bautismo", "dos"],
            errores: {
              impuestos: "Se forman como corporación sin fines de lucro.",
              bautismo: "Es el certificado de formación (Formulario 202), que se presenta ante la Secretaría de Estado de Texas.",
              dos: "Si la corporación tiene junta directiva, no puede tener menos de tres directores (sección 22.204).",
            },
            apoyo: "Muchas iglesias se forman como corporación sin fines de lucro, con el certificado de formación (Formulario 202) ante la Secretaría de Estado de Texas, que cobra 25 dólares",
            explica: "En Texas, muchas iglesias se forman como corporación sin fines de lucro con el certificado de formación (Formulario 202), que cuesta 25 dólares; si tienen junta, son al menos tres directores.",
          },
          {
            consigna: "Completa cómo se ven las cuentas con orden legal y sin él.",
            texto: "Con orden, la iglesia tiene su [[cuenta]] con su EIN; sin orden, las [[ofrendas]] van al banco de un [[hermano]].",
            distractores: ["deuda", "sillas", "templo"],
            errores: {
              deuda: "Con orden, la iglesia tiene su cuenta con su EIN.",
              sillas: "Sin orden, las ofrendas van a la cuenta de un hermano.",
              templo: "Sin orden, las ofrendas van a la cuenta de un hermano, y no a la de la iglesia.",
            },
            apoyo: "Con orden: hay una cuenta de la iglesia con su EIN. Sin orden: las ofrendas van a la cuenta de un hermano",
            explica: "Con orden hay una cuenta de la iglesia con su EIN, que da el IRS; sin orden, las ofrendas van a la cuenta de un hermano. La propiedad y las cuentas quedan a nombre de la iglesia, nunca a nombre del pastor ni de un miembro.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada parte de los estatutos con lo que debe decir.",
            pares: [
              ["La membresía", "Quiénes son miembros, cómo entran y cómo dejan de serlo"],
              ["El gobierno", "El pastor, el consejo o la junta, cómo se eligen y cuánto duran"],
              ["Las reuniones", "Cada cuánto, quién convoca, el quórum y cómo se vota"],
              ["Las finanzas", "Quién aprueba el presupuesto, las compras grandes y la venta de bienes"],
              ["La disolución", "Qué pasa con los bienes si la iglesia se disuelve"],
            ],
            apoyo: "Paso 2, revisar que estén la declaración de fe, la membresía, el gobierno, las reuniones, las finanzas y la disolución",
            explica: "Los estatutos dicen la fe y el propósito, quiénes son miembros, cómo se gobierna la iglesia, cómo son sus reuniones, quién aprueba las finanzas, los conflictos de interés, cómo se cambian y qué pasa con los bienes si la iglesia se disuelve.",
          },
          {
            consigna: "Une cada pregunta con la parte de los estatutos que la responde.",
            pares: [
              ["¿Quién convoca la asamblea y cuál es el quórum?", "Las reuniones"],
              ["¿Cómo se elige el consejo y cuánto dura?", "El gobierno"],
              ["¿Quién aprueba vender un terreno de la iglesia?", "Las finanzas"],
              ["¿Cómo deja alguien de ser miembro?", "La membresía"],
              ["¿Qué cree la iglesia y para qué existe?", "La declaración de fe y el propósito"],
            ],
            apoyo: "los estatutos dicen la fe, la membresía, el gobierno, las reuniones, las finanzas, los conflictos de interés y la disolución",
            explica: "Cada pregunta tiene su lugar en los estatutos: las reuniones (quién convoca y el quórum), el gobierno (cómo se elige y cuánto dura), las finanzas (la venta de bienes), la membresía (cómo se entra y se sale) y la declaración de fe y el propósito.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Los estatutos dan esa dirección",
            ref: "Proverbios 11:14",
            titulo: "Unos estatutos de quince años",
            relato: [
              "Eres miembro del consejo de una iglesia que creció mucho. Sus estatutos tienen quince años y nadie los ha revisado.",
              "El consejo te pone al frente de la comisión que los va a revisar. Al leerlos, ves que no dicen cómo se cambian ni qué hacer con los conflictos de interés.",
              "Un hermano propone: Cambiemos lo que haga falta esta misma noche, y listo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Por dónde empieza la comisión?",
                opciones: [
                  { texto: "Lee los estatutos vigentes y anota lo que falta o ya no se cumple.", bien: true, explica: "Paso 1: leer los estatutos vigentes y anotar lo que ya no se cumple o lo que falta." },
                  { texto: "Empieza por elegir un consejo nuevo, antes de leer los estatutos vigentes.", explica: "La revisión empieza por leer los estatutos vigentes y anotar lo que ya no se cumple o lo que falta." },
                  { texto: "Deja los estatutos como están, porque ya funcionaron durante quince años.", explica: "Unos estatutos sin revisar pueden tener cosas que ya no se cumplen o que faltan: por eso se leen con cuidado." },
                ],
                apoyo: "Paso 1, leer los estatutos vigentes y anotar lo que ya no se cumple o lo que falta",
                explica: "La revisión empieza por leer los estatutos vigentes y anotar lo que ya no se cumple o lo que falta.",
              },
              {
                tipo: "situacion",
                pregunta: "Por lo que viste al leerlos, ¿qué deben agregar?",
                opciones: [
                  { texto: "Una política de conflictos de interés y cómo se cambian los estatutos.", bien: true, explica: "Paso 3: agregar una política de conflictos de interés y la regla de cómo se cambian los estatutos." },
                  { texto: "Una lista con los nombres, los teléfonos y las direcciones de todos los miembros.", explica: "Los estatutos dicen quiénes son miembros y cómo entran y salen; lo que falta aquí es la política de conflictos de interés y la regla para cambiarlos." },
                  { texto: "El reglamento del grupo de alabanza, con el horario de todos sus ensayos.", explica: "Eso no es lo que falta: falta la política de conflictos de interés y la regla de cómo se cambian los estatutos." },
                ],
                apoyo: "Paso 3, agregar una política de conflictos de interés y la regla de cómo se cambian los estatutos",
                explica: "Los estatutos dicen también los conflictos de interés y cómo se cambian los estatutos.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya tienen el texto nuevo. ¿Qué hacen antes de presentarlo a la iglesia?",
                opciones: [
                  { texto: "Lo revisan con un abogado que conozca a las iglesias.", bien: true, explica: "Paso 4: revisar con un abogado que conozca a las iglesias que el texto cumpla la ley de Texas." },
                  { texto: "Lo aprueban esa misma noche en el consejo, sin consultar a nadie.", explica: "En la multitud de consejeros hay seguridad: antes se revisa con un abogado que conozca a las iglesias." },
                  { texto: "Lo publican en las redes para que cada uno opine lo que quiera.", explica: "La revisión del texto se hace con un abogado que conozca a las iglesias, para que cumpla la ley de Texas." },
                ],
                apoyo: "Paso 4, revisar con un abogado que conozca a las iglesias que el texto cumpla la ley de Texas",
                explica: "Un abogado que conozca a las iglesias revisa que el texto cumpla la ley de Texas. En la multitud de consejeros hay seguridad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo se aprueban los cambios?",
                opciones: [
                  { texto: "Se presentan a la iglesia y se aprueban como dicen los estatutos vigentes.", bien: true, explica: "Paso 5: presentar los cambios a la iglesia y aprobarlos como dicen los estatutos vigentes." },
                  { texto: "Los aprueba el pastor solo, porque él es quien mejor conoce a toda la iglesia.", explica: "Los cambios se aprueban como dicen los estatutos vigentes, no por la decisión de una persona." },
                  { texto: "Se aprueban como diga la mayoría del consejo, aunque los estatutos digan otra cosa.", explica: "Los cambios se aprueban como dicen los estatutos vigentes." },
                ],
                apoyo: "Paso 5, presentar los cambios a la iglesia y aprobarlos como dicen los estatutos vigentes",
                explica: "Los cambios se presentan a la iglesia y se aprueban como dicen los estatutos vigentes.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, guardar la versión aprobada en el archivo con el acta, y avisar a la Secretaría de Estado si cambió algo que deba informarse",
                clave: {
                  id: "pr-liderazgo-administracion-5-2-a5-1",
                  tipo: "corta",
                  pregunta: "Ya aprobaron los estatutos nuevos. ¿Qué hace la comisión con la versión aprobada, y a quién avisa?",
                  ideas: [
                    { id: "archivo", peso: 50, texto: "Guarda la versión aprobada en el archivo, con el acta.", formas: ["archiv*", "guard* archivo", "con el acta", "el acta"] },
                    { id: "secretaria", peso: 50, texto: "Avisa a la Secretaría de Estado si cambió algo que deba informarse.", formas: ["secretaria de estado", "secretaria del estado", "al estado", "estado de texas", "gobierno de texas"] },
                  ],
                  modelo: "Guardamos la versión aprobada en el archivo de la iglesia, junto con el acta de la reunión. Y avisamos a la Secretaría de Estado de Texas si cambió algo que deba informarse.",
                },
              },
            ],
          },
          {
            apoyo: "Con orden: los estatutos dicen cómo se elige el consejo. Sin orden: cada elección termina en discusión",
            titulo: "Unos estatutos que casi no dicen nada",
            relato: [
              "Eres el secretario del consejo. Al revisar los papeles de la iglesia, encuentras unos estatutos que solo dicen el nombre de la iglesia y su declaración de fe.",
              "Cada vez que se elige el consejo hay discusión, porque nadie sabe cuánto dura ni cómo se vota. Tampoco dicen qué pasa con los bienes si la iglesia se disuelve.",
              "El pastor te pide preparar la revisión con una comisión.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué partes deben revisar que estén en los estatutos?",
                opciones: [
                  { texto: "La fe, la membresía, el gobierno, las reuniones, las finanzas y la disolución.", bien: true, explica: "Paso 2: revisar que estén la declaración de fe, la membresía, el gobierno, las reuniones, las finanzas y la disolución." },
                  { texto: "Solo la declaración de fe, porque es lo único que de verdad importa a la iglesia.", explica: "La declaración de fe va, pero los estatutos dicen también la membresía, el gobierno, las reuniones, las finanzas y la disolución." },
                  { texto: "El nombre de la iglesia, su dirección, su teléfono y el horario de todos los cultos.", explica: "Lo que se revisa es que estén la declaración de fe, la membresía, el gobierno, las reuniones, las finanzas y la disolución." },
                ],
                apoyo: "Paso 2, revisar que estén la declaración de fe, la membresía, el gobierno, las reuniones, las finanzas y la disolución",
                explica: "Los estatutos dicen la fe, la membresía, el gobierno, las reuniones, las finanzas, los conflictos de interés y la disolución.",
              },
              {
                tipo: "situacion",
                pregunta: "Cada elección del consejo termina en discusión. ¿Qué deben decir los estatutos del gobierno?",
                opciones: [
                  { texto: "Quién gobierna, cómo se eligen y cuánto duran en su cargo.", bien: true, explica: "Cómo se gobierna: el pastor, el consejo o la junta, cómo se eligen y cuánto duran." },
                  { texto: "Que el consejo dura en su cargo hasta que el pastor decida cambiarlo.", explica: "Los estatutos dicen cómo se eligen y cuánto duran: así cada elección no termina en discusión." },
                  { texto: "Nada: es mejor decidir cada elección según lo que pase ese año.", explica: "Sin orden, cada elección termina en discusión: los estatutos dicen cómo se elige el consejo." },
                ],
                apoyo: "Cómo se gobierna: el pastor, el consejo o la junta, cómo se eligen y cuánto duran",
                explica: "Con orden, los estatutos dicen cómo se elige el consejo; sin orden, cada elección termina en discusión.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué deben decir de las reuniones?",
                opciones: [
                  { texto: "Cada cuánto, quién convoca, el quórum y cómo se vota.", bien: true, explica: "Es lo que los estatutos dicen de las reuniones." },
                  { texto: "Solo el lugar donde se hacen, para que nadie se pierda.", explica: "De las reuniones, los estatutos dicen cada cuánto, quién convoca, el quórum y cómo se vota." },
                  { texto: "Que se hacen cuando el tesorero tenga tiempo de reunirse.", explica: "Los estatutos dicen cada cuánto son las reuniones y quién convoca." },
                ],
                apoyo: "Las reuniones: cada cuánto, quién convoca, el quórum y cómo se vota",
                explica: "Las reuniones: cada cuánto, quién convoca, el quórum y cómo se vota.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué deben agregar sobre los bienes?",
                opciones: [
                  { texto: "Qué pasa con los bienes si la iglesia se disuelve.", bien: true, explica: "Los estatutos dicen qué pasa con los bienes si la iglesia se disuelve." },
                  { texto: "Nada: si la iglesia se disuelve, ya no importa lo que pase con ellos.", explica: "Los estatutos dicen qué pasa con los bienes si la iglesia se disuelve." },
                  { texto: "Que eso lo decida quien tenga las llaves del templo cuando pase.", explica: "No se deja al azar: los estatutos dicen qué pasa con los bienes si la iglesia se disuelve." },
                ],
                apoyo: "Los conflictos de interés, cómo se cambian los estatutos y qué pasa con los bienes si la iglesia se disuelve",
                explica: "Los estatutos dicen también qué pasa con los bienes si la iglesia se disuelve.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, revisar con un abogado que conozca a las iglesias que el texto cumpla la ley de Texas",
                clave: {
                  id: "pr-liderazgo-administracion-5-2-a5-2",
                  tipo: "corta",
                  pregunta: "¿Cómo terminará la comisión la revisión? Di quién revisa el texto antes y cómo se aprueban los cambios.",
                  ideas: [
                    { id: "abogado", peso: 50, texto: "Un abogado que conozca a las iglesias revisa que el texto cumpla la ley de Texas.", formas: ["abogad*", "ley de texas", "cumpl* la ley"] },
                    { id: "aprueba", peso: 50, texto: "Los cambios se presentan a la iglesia y se aprueban como dicen los estatutos vigentes.", formas: ["presenta* iglesia", "como (dicen|digan|dice|manda|mandan|piden) los estatutos", "estatutos vigentes", "segun (los|sus) estatutos", "asamblea", "congregacion"] },
                  ],
                  modelo: "Primero, un abogado que conozca a las iglesias revisará que el texto cumpla la ley de Texas. Después, la comisión presentará los cambios a la iglesia, y se aprobarán como dicen los estatutos vigentes.",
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
            consigna: "Una de estas frases sobre la forma legal de la iglesia en Texas tiene un error. Tócala.",
            frases: [
              "Muchas iglesias se forman como corporación sin fines de lucro con el Formulario 202.",
              "El certificado de formación se presenta ante la Secretaría de Estado de Texas.",
              "Si la corporación tiene junta directiva, basta con un solo director.",
              "La corporación protege los bienes de la iglesia.",
            ],
            malo: 2,
            correccion: "Si la corporación tiene junta directiva, no puede tener menos de tres directores (sección 22.204).",
            apoyo: "Si la corporación tiene junta directiva, no puede tener menos de tres directores (sección 22.204)",
            explica: "La sección 22.204 pide al menos tres directores si la corporación tiene junta directiva.",
          },
          {
            consigna: "Una de estas frases sobre los bienes y las cuentas de la iglesia tiene un error. Tócala.",
            frases: [
              "La corporación separa las deudas de la iglesia de las de sus líderes.",
              "El capítulo 22 del Código de Organizaciones Comerciales trata de las corporaciones sin fines de lucro.",
              "La propiedad de la iglesia puede quedar a nombre del pastor.",
              "La iglesia usa su EIN para su cuenta del banco y su nómina.",
            ],
            malo: 2,
            correccion: "La propiedad y las cuentas quedan a nombre de la iglesia, nunca a nombre del pastor ni de un miembro.",
            apoyo: "La propiedad y las cuentas quedan a nombre de la iglesia, nunca a nombre del pastor ni de un miembro",
            explica: "Con orden, el templo está a nombre de la corporación; sin orden, está a nombre del pastor, y al morir él la iglesia no sabe de quién es.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El orden también incluye la forma legal de la iglesia",
            ref: "1 Corintios 14:40; Proverbios 11:14",
            clave: {
              id: "pr-liderazgo-administracion-5-2-a7-1",
              tipo: "corta",
              pregunta: "Con 1 Corintios 14:40 y Proverbios 11:14, ¿por qué la iglesia se ordena también ante la ley?",
              ideas: [
                { id: "orden", peso: 50, texto: "Todo se hace decentemente y con orden, y ese orden incluye la forma legal de la iglesia.", formas: ["decentemente", "con orden", "en orden", "orden en todo", "(quiere|pide|pidio|manda) orden", "orden incluye", "forma legal"] },
                { id: "direccion", peso: 50, texto: "Donde no hay dirección sabia, caerá el pueblo: los estatutos dan esa dirección, y en la multitud de consejeros hay seguridad.", formas: ["direccion sabia", "direccion", "caera el pueblo", "cae el pueblo", "multitud de consejeros", "consejeros", "seguridad", "estatutos dan"] },
              ],
              modelo: "Porque todo se hace decentemente y con orden, y ese orden incluye la forma legal de la iglesia. Además, donde no hay dirección sabia cae el pueblo: los estatutos dan esa dirección, y en la multitud de consejeros hay seguridad.",
            },
          },
          {
            apoyo: "Una iglesia puede reunirse sin papeles, pero cuando compra un terreno, abre una cuenta, contrata a alguien o firma un contrato, necesita una forma legal clara",
            clave: {
              id: "pr-liderazgo-administracion-5-2-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que una iglesia espiritual no necesita papeles ni estatutos. ¿Qué le respondes, con lo que enseña la lección?",
              ideas: [
                { id: "necesita", peso: 35, texto: "Puede reunirse sin papeles, pero al comprar un terreno, abrir una cuenta, contratar o firmar un contrato necesita una forma legal clara.", formas: ["compr* terreno", "abr* cuenta", "contrat*", "firm* contrato", "forma legal"] },
                { id: "protege", peso: 35, texto: "Esa forma protege los bienes de la iglesia y a sus líderes, y ordena cómo se toman las decisiones.", formas: ["proteg*", "bienes", "decisiones", "deudas"] },
                { id: "orden", peso: 30, texto: "Todo se hace decentemente y con orden, y cumplir bien la ley es parte del testimonio.", formas: ["decentemente", "con orden", "en orden", "(quiere|pide|pidio|manda) orden", "testimonio", "procur* lo bueno", "direccion sabia", "consejeros"] },
              ],
              errores: [
                { id: "razon", texto: "Una iglesia puede reunirse sin papeles, pero cuando compra, abre una cuenta, contrata o firma un contrato necesita una forma legal clara.", formas: ["tiene razon"], anula: "necesita" },
              ],
              modelo: "Le respondo que una iglesia puede reunirse sin papeles, pero cuando compra un terreno, abre una cuenta o contrata a alguien necesita una forma legal clara. Esa forma protege los bienes de la iglesia y a sus líderes, y todo se hace decentemente y con orden.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Los impuestos de la iglesia
    "liderazgo-administracion-5-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué creen muchas personas sobre la iglesia y los impuestos?", reverso: "Que una iglesia no tiene nada que ver con los impuestos.", apoyo: "Muchas personas creen que una iglesia no tiene nada que ver con los impuestos" },
              { frente: "¿Qué impuesto pagó Jesús, según Mateo 17:27?", reverso: "El impuesto del templo.", apoyo: "Jesús pagó el impuesto del templo" },
              { frente: "En realidad, ¿qué pasa con la iglesia y los impuestos?", reverso: "Está exenta de varios, pero tiene que cumplir algunas reglas y pedir algunas exenciones.", apoyo: "En realidad, la iglesia está exenta de varios, pero tiene que cumplir algunas reglas y pedir algunas exenciones" },
              { frente: "¿Qué es, según la lección, cumplir bien con los impuestos?", reverso: "Dar a César lo que es de César.", apoyo: "Hacerlo bien es dar a César lo que es de César" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Tiene que pedir la exención federal sobre la renta una iglesia que cumple la 501(c)(3)?", reverso: "No: queda exenta automáticamente, aunque puede pedir la carta del IRS que lo reconoce.", apoyo: "queda exenta automáticamente, sin tener que pedirlo, aunque puede pedir la carta del IRS que lo reconoce" },
              { frente: "¿Qué declaración anual no tienen que presentar las iglesias?", reverso: "El Formulario 990.", apoyo: "La declaración anual: las iglesias no tienen que presentar el Formulario 990" },
              { frente: "En Texas, ¿con qué formulario se pide la exención de franquicia y de ventas?", reverso: "Con el Formulario AP-209, ante la Contraloría.", apoyo: "En Texas, la iglesia pide a la Contraloría la exención del impuesto de franquicia y del impuesto sobre las ventas con el Formulario AP-209" },
              { frente: "¿A quién se pide la exención del impuesto a la propiedad del templo?", reverso: "Al distrito de tasación del condado.", apoyo: "se pide al distrito de tasación del condado" },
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
            consigna: "¿A quiénes manda Pablo pagar lo que se debe? Toca las palabras que lo dicen.",
            texto: "Pagad [[a todos]] lo que debéis: al que tributo, tributo; al que impuesto, impuesto; al que respeto, respeto; al que honra, honra",
            apoyo: "La Biblia manda pagar a todos lo que se debe",
            ref: "Romanos 13:7",
            explica: "«Pagad a todos lo que debéis: al que tributo, tributo; al que impuesto, impuesto; al que respeto, respeto; al que honra, honra». Por eso la iglesia cumple sus obligaciones tributarias.",
          },
          {
            consigna: "Jesús pagó el impuesto del templo. ¿Por qué lo pagó, según sus palabras? Toca las palabras que lo dicen.",
            texto: "Sin embargo, [[para no ofenderles]]",
            apoyo: "La iglesia cumple también para no dar mal testimonio",
            ref: "Mateo 17:27",
            explica: "Jesús pagó el impuesto del templo y dijo: «Sin embargo, para no ofenderles». La iglesia cumple también para no dar mal testimonio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué pasa con la iglesia que cumple la 501(c)(3)? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "iglesia", texto: "La iglesia que cumple la 501(c)(3)", x: 50, y: 8 },
              { id: "renta", texto: "El impuesto federal sobre la renta", x: 16, y: 45 },
              { id: "f990", texto: "El Formulario 990", x: 84, y: 45 },
              { id: "carta", texto: "La carta del IRS", x: 50, y: 62 },
              { id: "fondos", texto: "Sus fondos", x: 22, y: 90 },
              { id: "personas", texto: "Personas en particular", x: 78, y: 90 },
            ],
            enlaces: [
              { de: "iglesia", a: "renta", relacion: "queda exenta sin pedirlo" },
              { de: "iglesia", a: "f990", relacion: "no tiene que presentar" },
              { de: "iglesia", a: "carta", relacion: "puede pedir si conviene" },
              { de: "fondos", a: "personas", relacion: "no pueden beneficiar a" },
            ],
            distractores: ["debe presentar cada año", "pide cada año"],
            apoyo: "La iglesia que cumple la 501(c)(3) está exenta del impuesto federal sobre la renta sin pedirlo y no presenta el Formulario 990, pero sus fondos no benefician a personas",
            explica: "La iglesia que cumple la 501(c)(3) queda exenta del impuesto federal sobre la renta sin pedirlo, no tiene que presentar el Formulario 990 y, si conviene, puede pedir la carta del IRS que lo reconoce; y sus fondos no pueden beneficiar a personas en particular.",
          },
          {
            consigna: "En Texas, ¿cómo pide y cumple la iglesia cada impuesto? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "iglesia", texto: "La iglesia en Texas", x: 50, y: 8 },
              { id: "ventas", texto: "La exención de franquicia y ventas", x: 16, y: 45 },
              { id: "vendedores", texto: "Los vendedores", x: 16, y: 90 },
              { id: "templo", texto: "La exención del templo", x: 84, y: 45 },
              { id: "nomina", texto: "Los impuestos de sus empleados", x: 84, y: 90 },
            ],
            enlaces: [
              { de: "iglesia", a: "ventas", relacion: "pide con el AP-209" },
              { de: "iglesia", a: "vendedores", relacion: "da el certificado a" },
              { de: "iglesia", a: "templo", relacion: "pide al distrito de tasación" },
              { de: "iglesia", a: "nomina", relacion: "retiene y paga" },
            ],
            distractores: ["no tiene nada que ver", "pide al IRS cada año"],
            apoyo: "En Texas, la iglesia pide a la Contraloría la exención del impuesto de franquicia y del impuesto sobre las ventas con el Formulario AP-209, y da el certificado de exención a los vendedores",
            explica: "En Texas, la iglesia pide a la Contraloría la exención de franquicia y ventas con el Formulario AP-209 y da el certificado de exención a los vendedores; pide la exención del templo al distrito de tasación; y retiene y paga los impuestos de sus empleados.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa qué ingresos de la iglesia pueden pagar impuesto.",
            texto: "Los ingresos de un [[negocio]] que no tiene que ver con el [[propósito]] de la iglesia pueden pagar [[impuesto]].",
            distractores: ["culto", "barrio", "diezmo"],
            errores: {
              culto: "Son los ingresos de un negocio que no tiene que ver con el propósito de la iglesia.",
              barrio: "Lo que cuenta es si el negocio tiene que ver con el propósito de la iglesia.",
              diezmo: "Esos ingresos pueden pagar impuesto: por eso se consulta a un contador.",
            },
            apoyo: "Los fondos: no pueden beneficiar a personas en particular; los ingresos de un negocio que no tiene que ver con su propósito pueden pagar impuesto",
            explica: "Los fondos de la iglesia no pueden beneficiar a personas en particular, y los ingresos de un negocio que no tiene que ver con su propósito pueden pagar impuesto: por eso se consulta a un contador.",
          },
          {
            consigna: "Completa cómo se pide la exención del impuesto a la propiedad.",
            texto: "El lugar de culto que es de la iglesia puede quedar exento del impuesto a la propiedad, y se pide al [[distrito]] de [[tasación]] del [[condado]].",
            distractores: ["comité", "bomberos", "IRS"],
            errores: {
              "comité": "La exención se pide al distrito de tasación del condado.",
              bomberos: "Es el distrito de tasación del condado.",
              IRS: "El IRS reconoce la exención federal sobre la renta; la del impuesto a la propiedad se pide al distrito de tasación del condado.",
            },
            apoyo: "El impuesto a la propiedad: el lugar de culto que es de la iglesia puede quedar exento (Código Tributario, sección 11.20); se pide al distrito de tasación del condado",
            explica: "El lugar de culto que es de la iglesia puede quedar exento del impuesto a la propiedad (Código Tributario, sección 11.20), pero la exención no llega sola: se pide al distrito de tasación del condado.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es creer que no hay nada que hacer o es tener todo en regla? Lleva cada frase a su grupo.",
            grupos: ["Creer que no hay nada que hacer", "Tener todo en regla"],
            frases: [
              { texto: "Pagar el impuesto de las ventas sin saber que podía estar exenta", grupo: 0 },
              { texto: "Que el templo pague impuesto a la propiedad porque nadie pidió la exención", grupo: 0 },
              { texto: "Rentar el estacionamiento todo el año sin preguntar", grupo: 0 },
              { texto: "Tener la exención de ventas y dar el certificado al vendedor", grupo: 1 },
              { texto: "Pedir al distrito de tasación la exención del templo", grupo: 1 },
              { texto: "Consultar a un contador si un ingreso paga impuesto", grupo: 1 },
            ],
            apoyo: "Creerlo: el templo nuevo paga impuesto a la propiedad porque nadie pidió la exención. En regla: se pidió al distrito de tasación",
            explica: "Con todo en regla, la iglesia tiene su exención de ventas y da el certificado, pide la exención del templo al distrito de tasación y consulta a un contador sus otros ingresos; creer que no hay nada que hacer le cuesta impuestos que podía no pagar.",
          },
          {
            consigna: "Revisas las exenciones de la iglesia. ¿Está en regla o falta algo? Lleva cada frase a su grupo.",
            grupos: ["Está en regla", "Falta algo"],
            frases: [
              { texto: "La iglesia tiene su EIN y cumple los requisitos de la 501(c)(3)", grupo: 0 },
              { texto: "La nómina de los empleados se paga y se presenta a tiempo", grupo: 0 },
              { texto: "Las cartas y aprobaciones están en el archivo, con su calendario", grupo: 0 },
              { texto: "Nadie pidió la exención del impuesto a la propiedad del templo", grupo: 1 },
              { texto: "La iglesia nunca presentó el Formulario AP-209 en Texas", grupo: 1 },
              { texto: "La renta del estacionamiento nunca se consultó con un contador", grupo: 1 },
            ],
            apoyo: "Paso 5, revisar que la nómina de los empleados se pague y se presente a tiempo",
            explica: "Está en regla la iglesia con su EIN y la 501(c)(3), la nómina a tiempo y las cartas en el archivo con su calendario. Falta algo si nadie pidió la exención del templo, si no se presentó el AP-209 o si un ingreso no se consultó con un contador.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Creerlo: la iglesia compra sillas y paga el impuesto de las ventas sin saber que podía estar exenta. En regla: tiene su exención y da el certificado",
            ref: "Romanos 13:7",
            titulo: "Las cuentas del primer año en el templo",
            relato: [
              "Eres el tesorero de una iglesia en Texas que compró su primer edificio hace un año.",
              "Al revisar las cuentas, ves que la iglesia pagó el impuesto de las ventas al comprar las sillas, y que llegó la cuenta del impuesto a la propiedad del templo.",
              "Además, desde hace meses la iglesia renta su estacionamiento a un negocio vecino, y nadie preguntó nada.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces para que la iglesia no siga pagando el impuesto de las ventas?",
                opciones: [
                  { texto: "Reviso si tiene la exención de Texas; si no, presento el Formulario AP-209.", bien: true, explica: "Paso 2: revisar si ya tiene la exención de Texas del impuesto de franquicia y de las ventas; si no, presentar el Formulario AP-209." },
                  { texto: "Nada: así es siempre, porque la iglesia paga los mismos impuestos que todos.", explica: "La iglesia puede estar exenta del impuesto sobre las ventas: se pide a la Contraloría con el Formulario AP-209." },
                  { texto: "Le pido al IRS su carta, porque con ella ya no se paga nada en las tiendas de Texas.", explica: "La carta del IRS reconoce la exención federal sobre la renta; la de las ventas de Texas se pide a la Contraloría con el Formulario AP-209." },
                ],
                apoyo: "Paso 2, revisar si ya tiene la exención de Texas del impuesto de franquicia y de las ventas; si no, presentar el Formulario AP-209",
                explica: "En Texas, la iglesia pide a la Contraloría la exención de franquicia y de ventas con el Formulario AP-209, y da el certificado de exención a los vendedores.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con la cuenta del impuesto a la propiedad del templo?",
                opciones: [
                  { texto: "Pido la exención del templo al distrito de tasación del condado.", bien: true, explica: "El lugar de culto que es de la iglesia puede quedar exento; se pide al distrito de tasación del condado." },
                  { texto: "La pago sin preguntar, porque los templos siempre pagan ese impuesto.", explica: "El lugar de culto puede quedar exento (Código Tributario, sección 11.20), pero la exención se pide." },
                  { texto: "La dejo sin pagar, porque una iglesia nunca paga ningún impuesto.", explica: "La exención no llega sola: se pide al distrito de tasación del condado." },
                ],
                apoyo: "Paso 3, pedir la exención del impuesto a la propiedad del templo al distrito de tasación del condado, con su formulario",
                explica: "Creerlo: el templo nuevo paga impuesto a la propiedad porque nadie pidió la exención. En regla: se pidió al distrito de tasación.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y qué haces con lo que paga el negocio por el estacionamiento?",
                opciones: [
                  { texto: "Consulto con un contador si ese ingreso paga impuesto.", bien: true, explica: "En regla: se consulta a un contador si ese ingreso paga impuesto." },
                  { texto: "No hago nada: todo lo que recibe una iglesia queda exento.", explica: "Los ingresos de un negocio que no tiene que ver con su propósito pueden pagar impuesto." },
                  { texto: "Dejo de anotar ese dinero en las cuentas de la iglesia.", explica: "Esconder un ingreso no lo pone en regla: se consulta a un contador si paga impuesto." },
                ],
                apoyo: "En regla: se consultó a un contador si ese ingreso paga impuesto",
                explica: "Los ingresos de un negocio que no tiene que ver con su propósito pueden pagar impuesto: se consulta a un contador.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, guardar todas las cartas y aprobaciones en el archivo de la iglesia, con un calendario de lo que hay que renovar",
                clave: {
                  id: "pr-liderazgo-administracion-5-3-a6-1",
                  tipo: "corta",
                  pregunta: "Cuando todo esté en regla, ¿qué harás con las cartas y aprobaciones de las exenciones?",
                  ideas: [
                    { id: "archivo", peso: 50, texto: "Guardarlas todas en el archivo de la iglesia.", formas: ["archiv*", "guard* archivo"] },
                    { id: "calendario", peso: 50, texto: "Con un calendario de lo que hay que renovar.", formas: ["calendario", "renov*", "fechas", "venc*", "agenda"] },
                  ],
                  modelo: "Guardaré todas las cartas y aprobaciones en el archivo de la iglesia, con un calendario de lo que hay que renovar, para que ninguna exención se pierda por descuido.",
                },
              },
            ],
          },
          {
            apoyo: "La iglesia que cumple la 501(c)(3) está exenta del impuesto federal sobre la renta sin pedirlo y no presenta el Formulario 990",
            titulo: "Una iglesia nueva y su primera secretaria",
            relato: [
              "Eres el administrador de una iglesia en Texas que se formó hace poco como corporación. Ya tiene su EIN.",
              "El consejo quiere saber si la iglesia tiene que pedir la exención del impuesto federal sobre la renta y presentar cada año el Formulario 990.",
              "Además, la iglesia acaba de contratar a una secretaria, y el pastor pregunta cómo paga él su Seguro Social.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices al consejo sobre el impuesto federal sobre la renta?",
                opciones: [
                  { texto: "Que, si cumple la 501(c)(3), queda exenta sin pedirlo, y puede pedir la carta del IRS.", bien: true, explica: "La iglesia que cumple los requisitos de la sección 501(c)(3) queda exenta automáticamente, sin tener que pedirlo, aunque puede pedir la carta del IRS que lo reconoce." },
                  { texto: "Que debe pedir la exención al IRS cada año, o tendrá que pagar todo el impuesto sobre la renta.", explica: "No tiene que pedirlo: si cumple los requisitos de la 501(c)(3), queda exenta automáticamente." },
                  { texto: "Que la exención federal se pide en Texas, con el Formulario AP-209, ante la Contraloría del estado.", explica: "El AP-209 es para la exención de Texas del impuesto de franquicia y de ventas; la federal sobre la renta es automática." },
                ],
                apoyo: "la iglesia que cumple los requisitos de la sección 501(c)(3) queda exenta automáticamente, sin tener que pedirlo",
                explica: "La exención federal sobre la renta es automática para la iglesia que cumple la 501(c)(3); si conviene, se pide la carta del IRS que lo reconoce.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y qué le dices sobre el Formulario 990?",
                opciones: [
                  { texto: "Que las iglesias no tienen que presentarlo.", bien: true, explica: "La declaración anual: las iglesias no tienen que presentar el Formulario 990." },
                  { texto: "Que lo presenta cada año, como cualquier organización.", explica: "Las iglesias no tienen que presentar el Formulario 990." },
                  { texto: "Que lo presenta solo cuando cambia de pastor.", explica: "Las iglesias no presentan el Formulario 990, tampoco cuando cambian de pastor." },
                ],
                apoyo: "La declaración anual: las iglesias no tienen que presentar el Formulario 990",
                explica: "La iglesia que cumple la 501(c)(3) no presenta el Formulario 990.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué pasa con los impuestos de la secretaria?",
                opciones: [
                  { texto: "La iglesia retiene y paga sus impuestos en la nómina.", bien: true, explica: "Si tiene empleados, la iglesia retiene y paga sus impuestos." },
                  { texto: "Ninguno: quien trabaja para una iglesia no paga impuestos.", explica: "La nómina: si tiene empleados, la iglesia retiene y paga sus impuestos." },
                  { texto: "Se le paga en efectivo, sin registros, para ahorrar trámites.", explica: "La nómina se paga y se presenta a tiempo, con sus impuestos." },
                ],
                apoyo: "La nómina: si tiene empleados, la iglesia retiene y paga sus impuestos",
                explica: "La iglesia cumple la nómina de sus empleados: retiene y paga sus impuestos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices al pastor sobre su Seguro Social?",
                opciones: [
                  { texto: "Que, por sus servicios de ministro, lo paga por cuenta propia.", bien: true, explica: "El pastor, por sus servicios de ministro, paga su Seguro Social por cuenta propia." },
                  { texto: "Que la iglesia se lo retiene y lo paga igual que a la secretaria.", explica: "Por sus servicios de ministro, el pastor paga su Seguro Social por cuenta propia." },
                  { texto: "Que los pastores nunca pagan Seguro Social en los Estados Unidos.", explica: "El pastor sí lo paga: por sus servicios de ministro, paga su Seguro Social por cuenta propia." },
                ],
                apoyo: "el pastor, por sus servicios de ministro, paga su Seguro Social por cuenta propia",
                explica: "Las reglas tienen detalles: cada iglesia debe tener un contador que conozca a las organizaciones religiosas.",
              },
              {
                tipo: "explica",
                apoyo: "y cumple la nómina de sus empleados",
                clave: {
                  id: "pr-liderazgo-administracion-5-3-a6-2",
                  tipo: "corta",
                  pregunta: "Resume para el consejo lo que la iglesia hace con el impuesto federal sobre la renta y con la nómina de la secretaria.",
                  ideas: [
                    { id: "renta", peso: 50, texto: "Si cumple la 501(c)(3), queda exenta sin pedirlo y no presenta el Formulario 990.", formas: ["automatic*", "sin pedir*", "501", "990", "exenta", "carta del irs"] },
                    { id: "nomina", peso: 50, texto: "Con la secretaria, retiene y paga sus impuestos en la nómina, a tiempo.", formas: ["retien*", "reten*", "paga* impuestos", "nomina a tiempo", "impuestos de (la|su) secretaria"] },
                  ],
                  modelo: "Si la iglesia cumple la 501(c)(3), queda exenta del impuesto federal sobre la renta sin pedirlo, y no presenta el Formulario 990. Con la secretaria, la iglesia retiene y paga sus impuestos en la nómina, a tiempo.",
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
            apoyo: "La Biblia manda pagar a todos lo que se debe, y Jesús pagó el impuesto para no ofender",
            ref: "Romanos 13:7; Mateo 17:27",
            clave: {
              id: "pr-liderazgo-administracion-5-3-a7-1",
              tipo: "corta",
              pregunta: "Con Romanos 13:7 y Mateo 17:27, ¿por qué la iglesia cumple sus obligaciones tributarias?",
              ideas: [
                { id: "pagar", peso: 50, texto: "La Biblia manda pagar a todos lo que se debe: al que tributo, tributo; al que impuesto, impuesto.", formas: ["pag* a todos", "lo que (debemos|debe|debeis|debo|deben)", "(manda|pide) pagar", "al que tributo", "tributo*", "al que impuesto"] },
                { id: "testimonio", peso: 50, texto: "Jesús pagó el impuesto del templo para no ofender: la iglesia cumple para no dar mal testimonio.", formas: ["no ofender*", "sin ofender*", "no dar mal testimonio", "buen testimonio", "testimonio", "impuesto del templo", "jesus pago", "pago el impuesto"] },
              ],
              modelo: "Porque la Biblia manda pagar a todos lo que se debe: al que tributo, tributo; al que impuesto, impuesto. Y Jesús pagó el impuesto del templo para no ofender: la iglesia cumple también para no dar mal testimonio.",
            },
          },
          {
            apoyo: "En realidad, la iglesia está exenta de varios, pero tiene que cumplir algunas reglas y pedir algunas exenciones",
            clave: {
              id: "pr-liderazgo-administracion-5-3-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que la iglesia es de Dios y que por eso no tiene nada que ver con los impuestos. ¿Qué le respondes?",
              ideas: [
                { id: "exenta", peso: 50, texto: "En realidad, la iglesia está exenta de varios impuestos, pero tiene que cumplir algunas reglas y pedir algunas exenciones.", formas: ["exenta de varios", "exenta*", "exencion*", "algunas reglas", "cumpl* reglas", "pedir algunas"] },
                { id: "biblia", peso: 50, texto: "Hacerlo bien es dar a César lo que es de César: la Biblia manda pagar a todos lo que se debe.", formas: ["a cesar", "de cesar", "pag* a todos", "lo que (debemos|debe|debeis|debo|deben)", "(manda|pide) pagar", "pagar lo que", "tributo*", "no ofender*", "testimonio", "jesus pago", "impuesto del templo"] },
              ],
              errores: [
                { id: "razon", texto: "La iglesia está exenta de varios impuestos, pero tiene que cumplir algunas reglas y pedir algunas exenciones.", formas: ["tiene razon"], anula: "exenta" },
              ],
              modelo: "Le respondo que la iglesia sí tiene que ver: está exenta de varios impuestos, pero tiene que cumplir algunas reglas y pedir algunas exenciones. Hacerlo bien es dar a César lo que es de César, y la Biblia manda pagar a todos lo que se debe.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. La iglesia como empleador
    "liderazgo-administracion-5-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿En qué se vuelve la iglesia cuando contrata a alguien?", reverso: "En empleadora.", apoyo: "Cuando la iglesia contrata a alguien, se vuelve empleadora" },
              { frente: "¿Qué pide Levítico 19:13 sobre el salario del jornalero?", reverso: "No retenerlo: el que trabaja recibe a tiempo lo que se le debe.", apoyo: "El que trabaja recibe a tiempo lo que se le debe" },
              { frente: "¿Qué advierte Santiago sobre el jornal que no se pagó?", reverso: "Que clama, y que sus clamores han entrado en los oídos del Señor.", apoyo: "advierte que el jornal no pagado clama a los oídos del Señor" },
              { frente: "¿Qué libertades especiales le da la ley a la iglesia?", reverso: "La de elegir a sus ministros.", apoyo: "La ley le da a la iglesia libertades especiales para elegir a sus ministros" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué reconoció la Corte Suprema en Hosanna-Tabor (2012)?", reverso: "Que la Primera Enmienda impide las demandas por discriminación laboral de los ministros contra su iglesia.", apoyo: "la Corte Suprema reconoció que la Primera Enmienda impide las demandas por discriminación laboral de los ministros contra su iglesia" },
              { frente: "¿Qué aclaró la Corte en Our Lady of Guadalupe (2020)?", reverso: "Que lo que más pesa son las funciones religiosas de la persona.", apoyo: "la Corte aclaró que lo que más pesa son las funciones religiosas de la persona" },
              { frente: "¿Qué permite la sección 702 del Título VII?", reverso: "Que una organización religiosa prefiera a personas de su misma fe al emplear.", apoyo: "La sección 702 del Título VII permite que una organización religiosa prefiera a personas de su misma fe al emplear" },
              { frente: "¿Qué verifica el Formulario I-9?", reverso: "Que la persona puede trabajar en el país.", apoyo: "como el Formulario I-9 que verifica que la persona puede trabajar en el país" },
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
            consigna: "Pablo les habla a los amos. ¿Qué deben hacer con sus siervos? Toca las palabras que lo dicen.",
            texto: "Amos, haced [[lo que es justo y recto]] con vuestros siervos, sabiendo que también vosotros tenéis un Amo en los cielos",
            apoyo: "La Biblia manda hacer lo justo y recto con los que trabajan para nosotros",
            ref: "Colosenses 4:1",
            explica: "«Amos, haced lo que es justo y recto con vuestros siervos, sabiendo que también vosotros tenéis un Amo en los cielos». La iglesia trata con justicia a los que trabajan para ella.",
          },
          {
            consigna: "La ley de Moisés habla del que trabaja por un jornal. ¿Qué no se debe retener? Toca las palabras que lo dicen.",
            texto: "No retendrás [[el salario del jornalero]] en tu casa hasta la mañana",
            apoyo: "El que trabaja recibe a tiempo lo que se le debe",
            ref: "Levítico 19:13",
            explica: "«No retendrás el salario del jornalero en tu casa hasta la mañana». El que trabaja recibe a tiempo lo que se le debe.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada caso o ley con lo que dice la lección.",
            pares: [
              ["Hosanna-Tabor (2012)", "Reconoció la excepción ministerial"],
              ["Our Lady of Guadalupe (2020)", "Pesan más las funciones religiosas de la persona"],
              ["La sección 702 del Título VII", "Preferir a personas de la misma fe al emplear"],
              ["El Formulario I-9", "Verifica que la persona puede trabajar en el país"],
              ["Sin seguro de compensación laboral en Texas", "Avisar a los empleados y presentar el aviso de no cobertura"],
            ],
            apoyo: "Hosanna-Tabor (2012) reconoció la excepción ministerial, Our Lady of Guadalupe (2020) aclaró que pesan las funciones religiosas, y la sección 702 del Título VII permite preferir a personas de la misma fe",
            explica: "Hosanna-Tabor (2012) reconoció la excepción ministerial; Our Lady of Guadalupe (2020) aclaró que pesan las funciones religiosas; la sección 702 permite preferir a personas de la misma fe; el I-9 verifica que la persona puede trabajar en el país; y en Texas, sin seguro de compensación laboral, se avisa a los empleados y se presenta el aviso de no cobertura.",
          },
          {
            consigna: "Une cada documento del empleador con lo que lleva o cuándo se usa.",
            pares: [
              ["La descripción del puesto", "Las tareas, el horario y a quién rinde cuentas"],
              ["La carta al contratar", "El salario, el horario, las vacaciones y las políticas"],
              ["La nómina", "El salario y sus impuestos, pagados a tiempo"],
              ["El expediente del empleado", "Se guarda en privado, con llave"],
              ["El aviso de no cobertura", "Si no hay seguro de compensación laboral en Texas"],
            ],
            apoyo: "Por escrito: la descripción del puesto, el salario, el horario, las vacaciones y las políticas que debe cumplir",
            explica: "La descripción del puesto dice las tareas, el horario y a quién rinde cuentas; la carta, el salario, el horario, las vacaciones y las políticas; la nómina paga a tiempo el salario y sus impuestos; el expediente se guarda en privado, con llave; y el aviso de no cobertura se presenta si no hay seguro de compensación laboral.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la iglesia como empleadora: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La sección 702 del Título VII permite que una organización religiosa prefiera a personas de su misma fe al emplear.", verdad: true, explica: "Así lo dice la lección: al emplear, una organización religiosa puede preferir a personas de su misma fe.", apoyo: "La sección 702 del Título VII permite que una organización religiosa prefiera a personas de su misma fe al emplear" },
              { texto: "La excepción ministerial le permite a la iglesia tratar mal a sus ministros.", verdad: false, explica: "La excepción ministerial no es permiso para tratar mal a nadie: la iglesia trata a sus ministros y a sus empleados con la justicia que pide la Palabra.", apoyo: "La excepción ministerial no es permiso para tratar mal a nadie" },
              { texto: "En Texas, un empleador privado puede no tener seguro de compensación laboral.", verdad: true, explica: "Pero entonces debe avisar a sus empleados y presentar el aviso de no cobertura.", apoyo: "En Texas, un empleador privado puede no tener seguro de compensación laboral" },
            ],
          },
          {
            consigna: "Sobre la excepción ministerial y las obligaciones del empleador: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Según Our Lady of Guadalupe, solo es ministro quien tiene título o estudios religiosos.", verdad: false, explica: "La Corte aclaró que lo que más pesa son las funciones religiosas de la persona, aunque no tenga título ni estudios religiosos.", apoyo: "la Corte aclaró que lo que más pesa son las funciones religiosas de la persona, aunque no tenga título ni estudios religiosos" },
              { texto: "Con todos los empleados, la iglesia cumple el Formulario I-9, la nómina y sus impuestos.", verdad: true, explica: "La ley lo pide al contratar: el I-9 verifica que la persona puede trabajar en el país.", apoyo: "Con todos los empleados, la iglesia cumple el Formulario I-9, la nómina y sus impuestos" },
              { texto: "Como la ley le da libertades a la iglesia, no tiene que cumplir con sus demás empleados.", verdad: false, explica: "La ley le da a la iglesia libertades especiales para elegir a sus ministros, pero también le pide cumplir con los demás empleados.", apoyo: "La ley le da a la iglesia libertades especiales para elegir a sus ministros, pero también le pide cumplir con los demás empleados" },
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
            consigna: "Ordena los pasos para contratar a una secretaria, como los enseña la lección, del primero al último.",
            pasos: [
              "Escribir la descripción del puesto",
              "Aprobar el salario en el presupuesto y en el consejo",
              "Entrevistar a las candidatas, pedir referencias y elegir con oración",
              "Darle la carta y completar los formularios, como el I-9",
              "Ponerla en la nómina y pagar a tiempo su salario y sus impuestos",
              "Guardar su expediente con llave y revisar su trabajo cada año",
            ],
            apoyo: "La iglesia va a contratar a una secretaria de medio tiempo para la oficina",
            explica: "Primero se escribe la descripción del puesto y se aprueba el salario; después se entrevista y se elige con oración; luego se da la carta y se completan los formularios, como el I-9; se pone en la nómina; y se guarda su expediente con llave y se revisa su trabajo cada año.",
          },
          {
            consigna: "La iglesia va a contratar a un conserje. Ordena lo que hace el administrador, del primer paso al último.",
            pasos: [
              "Escribir sus tareas, su horario y a quién rinde cuentas",
              "Aprobar su salario en el presupuesto y en el consejo",
              "Entrevistar a los candidatos y pedir sus referencias",
              "Darle la carta con el salario, el horario y las políticas",
              "Ponerlo en la nómina y pagarle a tiempo",
            ],
            apoyo: "Paso 1, escribir la descripción del puesto: las tareas, el horario, a quién rinde cuentas y si debe compartir la fe de la iglesia",
            explica: "Con orden: primero la descripción del puesto, después el salario aprobado, la entrevista con referencias, la carta con el salario, el horario y las políticas, y al final la nómina, pagada a tiempo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Con orden: hay una descripción del puesto y una carta con el salario y el horario. De palabra: cada uno recuerda algo distinto",
            situacion: "Eres el administrador de la iglesia, y el consejo aprobó contratar a una asistente de oficina de medio tiempo.",
            escenas: [
              {
                id: "e1",
                narra: "Una hermana muy querida necesita trabajo, y el pastor te dice: Contrátala de palabra; entre hermanos no hacen falta papeles.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Escribes la descripción del puesto y le das una carta con el salario.", valor: 2, explica: "Con orden: hay una descripción del puesto y una carta con el salario y el horario. De palabra, cada uno recuerda algo distinto.", siguiente: "e2" },
                  { texto: "La contratas de palabra, porque entre hermanos todo se arregla con amor.", valor: 0, explica: "De palabra, cada uno recuerda algo distinto: el puesto, el salario y las políticas se escriben.", siguiente: "e1b" },
                  { texto: "La contratas y le explicas de palabra sus tareas, con mucho cuidado.", valor: 1, explica: "Explicar está bien, pero de palabra cada uno recuerda algo distinto: el puesto, el salario y las políticas van por escrito.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "A los tres meses, ella dice que le prometieron vacaciones pagadas, y tú recuerdas otra cosa.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Hablan con calma y ponen por escrito el puesto, el salario y las vacaciones.", valor: 2, explica: "Por escrito: la descripción del puesto, el salario, el horario, las vacaciones y las políticas que debe cumplir.", siguiente: "e2" },
                  { texto: "Le dices que tu memoria vale más, porque tú eres el administrador de la iglesia.", valor: 0, explica: "De palabra, cada uno recuerda algo distinto: por eso todo se escribe.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Para ahorrar en trámites, el tesorero propone pagarle en efectivo y sin registros.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que se le paga por nómina, con sus impuestos, y a tiempo.", valor: 2, explica: "Con orden: se pagan la nómina y sus impuestos. De palabra: se le paga en efectivo sin registros." },
                  { texto: "Que está bien, porque así la iglesia ahorra para la obra de Dios.", valor: 0, explica: "La iglesia cumple lo que pide la ley al contratar: la nómina y sus impuestos." },
                  { texto: "Que le paguen en efectivo, pero que anoten cada pago en un cuaderno.", valor: 1, explica: "Anotar ayuda, pero con orden se pagan la nómina y sus impuestos." },
                ],
              },
              {
                id: "e3",
                narra: "El primer día de trabajo, ella te pregunta qué formularios tiene que llenar.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Completan los formularios de contratación, como el Formulario I-9.", valor: 2, explica: "Con todos los empleados, la iglesia cumple lo que pide la ley al contratar, como el Formulario I-9, que verifica que la persona puede trabajar en el país." },
                  { texto: "Le dices que en una iglesia no hacen falta formularios de ningún tipo.", valor: 0, explica: "Con todos los empleados, la iglesia cumple lo que pide la ley al contratar, como el Formulario I-9." },
                  { texto: "Llenan solo los datos de la nómina, y el resto lo dejan para después.", valor: 1, explica: "La nómina está bien, pero se completan todos los formularios de contratación, como el I-9." },
                ],
              },
            ],
          },
          {
            apoyo: "Con orden: el empleado conoce las políticas y la declaración de fe que debe seguir. De palabra: se le exige lo que nunca se le dijo",
            situacion: "Eres el administrador de la iglesia, y van a contratar a una persona de medio tiempo para la recepción de la oficina.",
            escenas: [
              {
                id: "e1",
                narra: "Al escribir la descripción del puesto, el consejo pide que la persona comparta la fe de la iglesia.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo escribes en la descripción del puesto, junto con sus tareas.", valor: 2, explica: "La descripción del puesto dice las tareas, el horario, a quién rinde cuentas y si debe compartir la fe de la iglesia. La sección 702 del Título VII permite preferir a personas de la misma fe.", siguiente: "e2" },
                  { texto: "No lo escribes, y se lo exiges después de contratarla, si hace falta.", valor: 0, explica: "Con orden, el empleado conoce las políticas y la declaración de fe que debe seguir; de palabra, se le exige lo que nunca se le dijo.", siguiente: "e1b" },
                  { texto: "Se lo dices en la entrevista, pero no lo pones por escrito.", valor: 1, explica: "Decirlo ayuda, pero va por escrito en la descripción del puesto.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Meses después, el consejo le pide que siga una política que nunca le explicaron, y ella se siente engañada.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Reconoces la falta y le das por escrito las políticas que debe seguir.", valor: 2, explica: "Por escrito van el puesto, el salario, el horario, las vacaciones y las políticas que debe cumplir.", siguiente: "e2" },
                  { texto: "Le dices que una empleada de la iglesia debía saberlo sin que se lo dijeran.", valor: 0, explica: "De palabra, se le exige lo que nunca se le dijo: con orden, el empleado conoce las políticas que debe seguir.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya eligieron a la persona, después de entrevistarla, pedir referencias y orar.",
                pregunta: "¿Qué le das antes de que empiece?",
                opciones: [
                  { texto: "Una carta con el salario, el horario, las vacaciones y las políticas.", valor: 2, explica: "Paso 4: darle una carta con el salario, el horario, las vacaciones y las políticas, y completar los formularios de contratación." },
                  { texto: "Solo las llaves de la oficina, porque los papeles pueden esperar un tiempo.", valor: 0, explica: "Antes de empezar, se le da la carta con el salario, el horario, las vacaciones y las políticas." },
                  { texto: "Una carta con el salario, y lo demás se lo explicas de palabra.", valor: 1, explica: "El salario va bien, pero la carta también lleva el horario, las vacaciones y las políticas." },
                ],
              },
              {
                id: "e3",
                narra: "Al cumplir un año, el pastor quiere hablar con ella sobre su trabajo.",
                pregunta: "¿Cómo lo hacen?",
                opciones: [
                  { texto: "Revisan su trabajo con amor, y su expediente sigue guardado en privado.", valor: 2, explica: "Paso 6: guardar su expediente en privado, con llave, y revisar su trabajo con amor cada año." },
                  { texto: "Leen su expediente en voz alta en la reunión del consejo, delante de todos.", valor: 0, explica: "Su expediente se guarda en privado, con llave." },
                  { texto: "Revisan su trabajo cada año, pero dejan su expediente en el escritorio.", valor: 1, explica: "Revisar su trabajo está bien, pero el expediente se guarda en privado, con llave." },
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
            apoyo: "La Biblia manda hacer lo justo y recto con los que trabajan para nosotros, no retener el salario del jornalero",
            ref: "Colosenses 4:1; Levítico 19:13",
            clave: {
              id: "pr-liderazgo-administracion-5-4-a7-1",
              tipo: "corta",
              pregunta: "Con Colosenses 4:1 y Levítico 19:13, ¿cómo trata la iglesia a los que trabajan para ella?",
              ideas: [
                { id: "justo", peso: 50, texto: "Hace lo que es justo y recto con ellos, sabiendo que también tiene un Amo en los cielos.", formas: ["justo y recto", "justo", "justicia", "recto", "rectitud", "justamente", "amo en los cielos", "un amo"] },
                { id: "salario", peso: 50, texto: "No retiene su salario: el que trabaja recibe a tiempo lo que se le debe.", formas: ["a tiempo", "no reten*", "sin reten*", "salario", "sueldo", "jornal*", "lo que se le debe", "pag* puntual*"] },
              ],
              errores: [
                { id: "retener", texto: "No se retiene el salario del jornalero: el que trabaja recibe a tiempo lo que se le debe.", formas: ["(puede|pueden|podemos|debe|deben) reten*", "reten* (el|su|sus) (salario|sueldo|pago|jornal)", "pag* tarde"], anula: "salario" },
              ],
              modelo: "La iglesia hace lo que es justo y recto con los que trabajan para ella, sabiendo que también tiene un Amo en los cielos. Y no retiene su salario: el que trabaja recibe a tiempo lo que se le debe.",
            },
          },
          {
            apoyo: "La excepción ministerial no es permiso para tratar mal a nadie: la iglesia trata a sus ministros y a sus empleados con la justicia que pide la Palabra",
            clave: {
              id: "pr-liderazgo-administracion-5-4-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que, como la excepción ministerial protege a la iglesia, ella puede tratar a sus trabajadores como quiera. ¿Qué le respondes?",
              ideas: [
                { id: "permiso", peso: 40, negativa: true, texto: "La excepción ministerial no es permiso para tratar mal a nadie.", formas: ["no es permiso", "no da permiso", "no es licencia", "no (permite|autoriza) tratar mal", "tratar mal a nadie", "solo protege", "(elegir|escoger) ministros"] },
                { id: "justicia", peso: 30, texto: "La iglesia trata a sus ministros y a sus empleados con la justicia que pide la Palabra.", formas: ["justicia", "justo", "recto", "rectitud", "justamente"] },
                { id: "clama", peso: 30, texto: "El que trabaja recibe a tiempo lo que se le debe: el jornal no pagado clama a los oídos del Señor.", formas: ["clama", "oidos del senor", "a tiempo", "no reten*", "sin reten*", "jornal*", "salario", "sueldo", "un amo", "amo en los cielos"] },
              ],
              errores: [
                { id: "razon", texto: "La excepción ministerial no es permiso para tratar mal a nadie.", formas: ["tiene razon"], anula: "permiso" },
              ],
              modelo: "Le respondo que la excepción ministerial no es permiso para tratar mal a nadie. La iglesia trata a sus ministros y a sus empleados con la justicia que pide la Palabra, y les paga a tiempo, porque el jornal no pagado clama a los oídos del Señor.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Responsabilidad, seguros y protección
    "liderazgo-administracion-5-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pedía la ley de Moisés al edificar una casa nueva?", reverso: "Hacer pretil al terrado, para que nadie cayera.", apoyo: "La ley de Moisés pedía hacer pretil al terrado para que nadie cayera" },
              { frente: "¿Contra quién advirtió Jesús en Lucas 17:1-2?", reverso: "Contra el que hace tropezar a los pequeños.", apoyo: "Jesús advirtió contra el que hace tropezar a los pequeños" },
              { frente: "¿Qué hace el avisado cuando ve el mal?", reverso: "Se esconde; los simples pasan y reciben el daño.", apoyo: "el avisado ve el mal y se esconde" },
              { frente: "Si alguien sufre un daño en el templo, ¿ante quién puede ser responsable la iglesia?", reverso: "Ante la ley, y sobre todo ante Dios.", apoyo: "la iglesia puede ser responsable ante la ley, y sobre todo ante Dios" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es el deber de cuidado de la iglesia?", reverso: "Cuidar que su edificio y sus actividades no pongan en peligro a nadie.", apoyo: "la iglesia cuida que su edificio y sus actividades no pongan en peligro a nadie" },
              { frente: "¿Cambian las leyes de los voluntarios la responsabilidad de la iglesia?", reverso: "No: protegen al voluntario, pero no cambian la responsabilidad de la iglesia.", apoyo: "Las leyes de los voluntarios protegen al voluntario, pero no cambian la responsabilidad de la iglesia" },
              { frente: "¿Qué seguros ayudan a la iglesia a responder?", reverso: "Los de la propiedad, de responsabilidad, de los vehículos y del abuso.", apoyo: "Los seguros de la propiedad, de responsabilidad, de los vehículos y del abuso ayudan a responder" },
              { frente: "¿Exceptúa al clero el Código de Familia de Texas?", reverso: "No: también los pastores reportan.", apoyo: "El Código de Familia (sección 261.101) no exceptúa al clero: también los pastores reportan" },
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
            consigna: "La ley de Moisés pedía algo al edificar una casa nueva. ¿Qué había que hacer? Toca las palabras que lo dicen.",
            texto: "Cuando edifiques casa nueva, [[harás pretil a tu terrado]], para que no eches culpa de sangre sobre tu casa, si de él cayere alguno",
            apoyo: "Prevenir el daño era parte de la justicia",
            ref: "Deuteronomio 22:8",
            explica: "La ley de Moisés pedía: «Cuando edifiques casa nueva, harás pretil a tu terrado, para que no eches culpa de sangre sobre tu casa, si de él cayere alguno». Prevenir el daño era parte de la justicia.",
          },
          {
            consigna: "Jesús dijo que vendrían tropiezos. ¿De quién dijo ¡ay!? Toca las palabras que lo dicen.",
            texto: "Imposible es que no vengan tropiezos; mas ¡ay de [[aquel por quien vienen]]!",
            apoyo: "Jesús advirtió contra el que hace tropezar a los pequeños",
            ref: "Lucas 17:1-2",
            explica: "Jesús dijo: «Imposible es que no vengan tropiezos; mas ¡ay de aquel por quien vienen!». La iglesia cuida de que nadie sufra daño en ella, y sobre todo los pequeños.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la responsabilidad y los seguros de la iglesia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Si la iglesia descuida un peligro que conocía, puede responder por el daño.", verdad: true, explica: "Es el deber de cuidado: la iglesia cuida que su edificio y sus actividades no pongan en peligro a nadie.", apoyo: "si descuida un peligro que conocía, puede responder por el daño" },
              { texto: "Las leyes de los voluntarios le quitan toda responsabilidad a la iglesia.", verdad: false, explica: "Protegen al voluntario, pero no cambian la responsabilidad de la iglesia.", apoyo: "Las leyes de los voluntarios protegen al voluntario, pero no cambian la responsabilidad de la iglesia" },
              { texto: "Los seguros de la iglesia se revisan con un agente.", verdad: true, explica: "Los seguros de la propiedad, de responsabilidad, de los vehículos y del abuso ayudan a responder, y se revisan con un agente.", apoyo: "ayudan a responder, y se revisan con un agente" },
            ],
          },
          {
            consigna: "Sobre el reporte del abuso de un menor en Texas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En Texas, toda persona que sospeche el abuso de un menor debe reportarlo de inmediato.", verdad: true, explica: "Así lo dice la lección: toda persona que sospeche el abuso o el descuido de un menor debe reportarlo de inmediato.", apoyo: "En Texas, toda persona que sospeche el abuso o el descuido de un menor debe reportarlo de inmediato" },
              { texto: "El Código de Familia de Texas exceptúa al clero del deber de reportar.", verdad: false, explica: "El Código de Familia (sección 261.101) no exceptúa al clero: también los pastores reportan.", apoyo: "El Código de Familia (sección 261.101) no exceptúa al clero: también los pastores reportan" },
              { texto: "En Texas, los profesionales, como las enfermeras, reportan a más tardar en 24 horas.", verdad: true, explica: "Los profesionales, como los maestros y las enfermeras, reportan a más tardar en 24 horas, y no pueden pedirle a otro que lo haga por ellos.", apoyo: "los profesionales, como los maestros y las enfermeras, a más tardar en 24 horas" },
              { texto: "Un profesional, como un maestro, puede pedirle a otro que reporte por él.", verdad: false, explica: "Los profesionales no pueden pedirle a otro que lo haga por ellos.", apoyo: "y no pueden pedirle a otro que lo haga por ellos" },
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
            caso: "Una maestra de escuela dominical te dice: Un niño de mi clase me contó que en su casa lo golpean. ¿Esperamos al domingo que viene para hablarlo con el pastor?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la sospecha se reporta de inmediato a las autoridades, sin esperar.", bien: true, explica: "En Texas, toda persona que sospeche el abuso o el descuido de un menor debe reportarlo de inmediato." },
              { texto: "Que esperen al domingo y lo arreglen en privado con la familia del niño, con calma.", explica: "Cubrir es arreglarlo en privado para cuidar la imagen de la iglesia; prevenir es reportarlo a las autoridades." },
              { texto: "Que primero averigüen bien si es cierto, antes de decirle algo a nadie.", explica: "La lección dice que toda persona que sospeche el abuso o el descuido de un menor debe reportarlo de inmediato." },
              { texto: "Que el pastor está exceptuado, así que lo mejor es que él lo decida.", explica: "El Código de Familia no exceptúa al clero: también los pastores reportan, y toda persona que sospeche debe reportarlo de inmediato." },
            ],
            apoyo: "En Texas, toda persona que sospeche el abuso o el descuido de un menor debe reportarlo de inmediato",
            explica: "En Texas, toda persona que sospeche el abuso o el descuido de un menor debe reportarlo de inmediato. Nunca se tapa un abuso para cuidar el nombre de la iglesia: se reporta a las autoridades y se cuida a la víctima.",
          },
          {
            caso: "Una hermana que es maestra en una escuela te dice: Un alumno mío me contó que lo maltratan. Tú, que eres el administrador de la iglesia, ¿puedes reportarlo por mí?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que ella misma lo reporte: un profesional no puede pedirle a otro que lo haga.", bien: true, explica: "Los profesionales, como los maestros y las enfermeras, reportan a más tardar en 24 horas, y no pueden pedirle a otro que lo haga por ellos." },
              { texto: "Que sí, que tú lo reportarás por ella cuando tengas un tiempo libre esta semana.", explica: "Ella es maestra: los profesionales no pueden pedirle a otro que lo haga por ellos." },
              { texto: "Que no lo reporte, porque lo que se cuenta en confianza no se le dice a nadie.", explica: "En Texas, toda persona que sospeche el abuso o el descuido de un menor debe reportarlo." },
              { texto: "Que lo hable primero con los padres del niño, en privado, para no exagerar.", explica: "Prevenir es reportar a las autoridades la sospecha de abuso; cubrir es arreglarlo en privado." },
            ],
            apoyo: "los profesionales, como los maestros y las enfermeras, a más tardar en 24 horas, y no pueden pedirle a otro que lo haga por ellos",
            explica: "Los profesionales, como los maestros y las enfermeras, reportan a más tardar en 24 horas, y no pueden pedirle a otro que lo haga por ellos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena lo que se hace después de un accidente en el templo, como lo enseña la lección, del primer paso al último.",
            pasos: [
              "Atender: primeros auxilios enseguida, y el 911 si hace falta",
              "Avisar a la familia y al pastor, acompañando a la persona",
              "Anotar el reporte del incidente, sin culpar a nadie",
              "Informar a la aseguradora y guardar el reporte en el archivo",
              "Seguir cuidando a la persona, sin prometer lo que decide la aseguradora",
              "Corregir la causa, para que no se repita",
            ],
            apoyo: "Después de un incidente se atiende, se anota con la verdad, se avisa a la aseguradora y se corrige la causa",
            explica: "Primero se atiende a la persona y se avisa a su familia y al pastor; después se anota el reporte y se informa a la aseguradora; y se sigue cuidando a la persona y se corrige la causa.",
          },
          {
            consigna: "Un niño se cayó en el patio de la iglesia. Ordena lo que hace el encargado, del primero al último.",
            pasos: [
              "Le da primeros auxilios enseguida",
              "Avisa a sus padres y al pastor",
              "Escribe qué pasó, cuándo, dónde y quiénes lo vieron",
              "Avisa a la aseguradora de la iglesia",
              "Arregla lo que provocó la caída",
            ],
            apoyo: "Paso 3, anotar en el reporte del incidente qué pasó, cuándo, dónde y quiénes lo vieron, con hechos y sin culpar a nadie",
            explica: "Se atiende enseguida, se avisa a la familia y al pastor, se anota el reporte con hechos y testigos, se avisa a la aseguradora y se corrige la causa para que no se repita.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Prevenir: se arregla la escalera floja. Cubrir: se pone un cartel y se espera que nadie se caiga",
            situacion: "Eres el encargado del edificio de tu iglesia. Al terminar el culto del domingo, un hermano mayor se cae en la escalera de la entrada, que tenía un escalón flojo.",
            escenas: [
              {
                id: "e1",
                narra: "El hermano está en el suelo, se queja de dolor en el tobillo y no puede levantarse.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Lo atiendes enseguida, le das primeros auxilios y llamas al 911 si hace falta.", valor: 2, explica: "Paso 1: atenderlo enseguida, darle primeros auxilios y llamar al 911 si hace falta. Después se avisa a su familia y al pastor.", siguiente: "e2" },
                  { texto: "Buscas primero un cuaderno para anotar quién tuvo la culpa de lo que pasó.", valor: 0, explica: "Primero se atiende a la persona; el reporte se escribe después, con hechos y sin culpar a nadie.", siguiente: "e1b" },
                  { texto: "Le ayudas a sentarse en una silla y sigues con la limpieza del templo como siempre.", valor: 1, explica: "Ayudarlo está bien, pero primero se le dan primeros auxilios, se llama al 911 si hace falta y se avisa a su familia y al pastor.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Mientras buscas el cuaderno, el hermano sigue en el suelo y su esposa te llama asustada.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Dejas el cuaderno, lo atiendes y llamas al 911 si hace falta.", valor: 2, explica: "Lo primero es atender a la persona: primeros auxilios enseguida, y el 911 si hace falta.", siguiente: "e2" },
                  { texto: "Terminas de anotar primero, porque el reporte no puede esperar.", valor: 0, explica: "El reporte va después: primero se atiende a la persona y se avisa a su familia y al pastor.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya lo atendieron, y su familia está con él. El lunes tienes que dejar constancia de lo que pasó.",
                pregunta: "¿Cómo escribes el reporte del incidente?",
                opciones: [
                  { texto: "Qué pasó, cuándo, dónde y quiénes lo vieron, con hechos y sin culpar a nadie.", valor: 2, explica: "Paso 3: anotar en el reporte del incidente qué pasó, cuándo, dónde y quiénes lo vieron, con hechos y sin culpar a nadie. Después se avisa a la aseguradora." },
                  { texto: "Escribes que fue culpa del hermano, porque no miró bien dónde ponía los pies al bajar.", valor: 0, explica: "El reporte se escribe con hechos y testigos, sin culpar a nadie." },
                  { texto: "Anotas solo lo que pasó, sin decir cuándo ni quiénes lo vieron.", valor: 1, explica: "Anotar ayuda, pero el reporte dice qué pasó, cuándo, dónde y quiénes lo vieron." },
                ],
              },
              {
                id: "e3",
                narra: "Después revisas la escalera donde se cayó el hermano.",
                pregunta: "¿Qué haces con el escalón flojo?",
                opciones: [
                  { texto: "Lo arreglas para que el accidente no se repita.", valor: 2, explica: "Paso 6: corregir la causa, arreglar lo que provocó el accidente para que no se repita. Prevenir es arreglar la escalera floja." },
                  { texto: "Pones un cartel de cuidado y esperas que nadie más se caiga.", valor: 0, explica: "Eso es cubrir: se pone un cartel y se espera que nadie se caiga. Prevenir es arreglar la escalera floja." },
                  { texto: "Pones un cartel hoy mismo y pides que lo arreglen el mes que viene.", valor: 1, explica: "El cartel avisa, pero el deber de cuidado pide corregir la causa: la iglesia cuida que su edificio no ponga en peligro a nadie." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 5, visitarla y seguir cuidándola, sin prometer nada que deba decidir la aseguradora",
            situacion: "Eres el administrador de la iglesia. Durante la escuela bíblica de verano, una niña se resbala en el baño mojado y se golpea la frente.",
            escenas: [
              {
                id: "e1",
                narra: "La niña llora, y le sangra un poco la frente.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "La atiendes enseguida con primeros auxilios, y llamas al 911 si hace falta.", valor: 2, explica: "Paso 1: atenderla enseguida, darle primeros auxilios y llamar al 911 si hace falta. Después se avisa a su familia y al pastor.", siguiente: "e2" },
                  { texto: "La sientas sola en un rincón y sigues con la clase, para no asustar a los demás niños.", valor: 0, explica: "Lo primero es atender a la niña enseguida, con primeros auxilios.", siguiente: "e1b" },
                  { texto: "Llamas primero a sus padres, y mientras tanto esperas a que lleguen.", valor: 1, explica: "Avisar a la familia es el paso 2: primero se atiende a la niña enseguida.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al rato, la maestra ve que la niña sigue sangrando y está mareada.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "La atiendes de inmediato, llamas al 911 y después avisas a sus padres.", valor: 2, explica: "Primeros auxilios enseguida, y el 911 si hace falta; después se avisa a la familia y al pastor.", siguiente: "e2" },
                  { texto: "Esperas a que termine la clase, porque ya falta muy poco para la hora de la salida.", valor: 0, explica: "No se espera: primero se atiende a la persona, enseguida.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya la atendieron, y sus padres llegaron por ella. Ahora toca dejar constancia de lo que pasó.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Escribes el reporte con hechos y testigos, y avisas a la aseguradora.", valor: 2, explica: "Después de un incidente se anota lo que pasó, con hechos y testigos, sin culpar a nadie, y se avisa a la aseguradora." },
                  { texto: "No escribes nada, para que no quede ningún papel que pueda dar problemas.", valor: 0, explica: "Eso es cubrir: se borra lo que pasó para que no haya problemas. Prevenir es anotar el incidente con la verdad." },
                  { texto: "Escribes el reporte, pero no le avisas a la aseguradora de la iglesia.", valor: 1, explica: "El reporte está bien, pero también se avisa a la aseguradora y se guarda el reporte en el archivo." },
                ],
              },
              {
                id: "e3",
                narra: "Al día siguiente, los padres te preguntan si la iglesia va a pagar el médico.",
                pregunta: "¿Qué les respondes?",
                opciones: [
                  { texto: "Que seguirás cuidando a la niña, sin prometer lo que decide la aseguradora.", valor: 2, explica: "Paso 5: visitarla y seguir cuidándola, sin prometer nada que deba decidir la aseguradora." },
                  { texto: "Les prometes que la iglesia pagará todo, para que no se quejen de lo que pasó.", valor: 0, explica: "No se promete nada que deba decidir la aseguradora." },
                  { texto: "Que eso lo decide la aseguradora, y ya no vuelves a llamarlos más.", valor: 1, explica: "Es verdad que lo decide la aseguradora, pero la iglesia sigue cuidando a la niña y a su familia." },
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
            apoyo: "La ley de Moisés pedía hacer pretil al terrado para que nadie cayera, Jesús advirtió contra el que hace tropezar a los pequeños",
            ref: "Deuteronomio 22:8; Lucas 17:1-2",
            clave: {
              id: "pr-liderazgo-administracion-5-5-a7-1",
              tipo: "corta",
              pregunta: "Con Deuteronomio 22:8 y Lucas 17:1-2, ¿por qué la iglesia cuida de que nadie sufra daño en ella?",
              ideas: [
                { id: "pretil", peso: 50, texto: "La ley de Moisés pedía hacer pretil al terrado para que nadie cayera: prevenir el daño era parte de la justicia.", formas: ["pretil", "terrado", "baranda*", "preven*", "previen*", "parte de la justicia", "culpa de sangre"] },
                { id: "tropiezo", peso: 50, texto: "Jesús advirtió contra el que hace tropezar a los pequeños: ¡ay de aquel por quien vienen los tropiezos!", formas: ["tropez*", "tropiez*", "pequenitos", "pequenos", "ay de aquel"] },
              ],
              modelo: "Porque la ley de Moisés pedía hacer pretil al terrado para que nadie cayera: prevenir el daño era parte de la justicia. Y Jesús advirtió contra el que hace tropezar a uno de estos pequeñitos.",
            },
          },
          {
            apoyo: "Prevenir el daño es amar al prójimo",
            ref: "Deuteronomio 22:8; Proverbios 22:3",
            clave: {
              id: "pr-liderazgo-administracion-5-5-a7-2",
              tipo: "corta",
              pregunta: "En tu iglesia hay una escalera floja, y alguien propone poner un cartel y esperar que nadie se caiga. ¿Qué le respondes con lo que enseña la lección?",
              ideas: [
                { id: "arreglar", peso: 50, texto: "Que eso es cubrir, no prevenir: prevenir es arreglar la escalera floja.", formas: ["arregl*", "repar*", "corregir", "corrig*", "cambiar el escalon"] },
                { id: "biblia", peso: 50, texto: "La ley de Moisés pedía hacer pretil al terrado, y el avisado ve el mal y se esconde: prevenir el daño es amar al prójimo.", formas: ["pretil", "terrado", "baranda*", "parte de la justicia", "deber de cuidado", "avisado", "ve el mal", "simples", "projimo", "culpa de sangre"] },
              ],
              errores: [
                { id: "cartel", texto: "Poner un cartel y esperar que nadie se caiga es cubrir, no prevenir.", formas: ["tiene razon", "basta con (un|el) cartel", "con (un|el) cartel basta", "con (un|el) cartel es suficiente"], anula: "arreglar" },
              ],
              modelo: "Le respondo que poner un cartel es cubrir el peligro, no prevenirlo: hay que arreglar la escalera floja. La ley de Moisés pedía hacer pretil al terrado, y el avisado ve el mal y se esconde; los simples pasan y reciben el daño.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. La propiedad y el uso del templo
    "liderazgo-administracion-5-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cómo hizo Jeremías la compra de su campo?", reverso: "Escribió la carta, la selló y la hizo certificar con testigos.", apoyo: "Jeremías compró su campo con una carta sellada, testigos y el dinero pesado en balanza" },
              { frente: "¿Cómo compró Abraham la cueva para sepultar a Sara?", reverso: "A la vista de todos, en presencia de los hijos de Het.", apoyo: "Abraham compró la cueva para sepultar a Sara a la vista de todos" },
              { frente: "¿Qué evita comprar con orden un terreno o un edificio?", reverso: "Conflictos, deudas que ahogan y propiedades a nombre de la persona equivocada.", apoyo: "Hacerlo con orden evita conflictos, deudas que ahogan y propiedades a nombre de la persona equivocada" },
              { frente: "¿Qué hace primero el que quiere edificar una torre?", reverso: "Se sienta y calcula los gastos.", apoyo: "el que edifica calcula primero los gastos" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿A nombre de quién se compra la propiedad de la iglesia?", reverso: "De la corporación de la iglesia, nunca del pastor ni de un miembro.", apoyo: "la propiedad se compra a nombre de la corporación de la iglesia, nunca a nombre del pastor ni de un miembro" },
              { frente: "Antes de comprar un terreno, ¿qué se averigua en la ciudad?", reverso: "Si ahí se permite una iglesia y qué permisos hacen falta.", apoyo: "antes de comprar, se averigua en la ciudad si en ese terreno se permite una iglesia y qué permisos hacen falta" },
              { frente: "¿Se aplica el título III de la ADA a los lugares de culto?", reverso: "No, pero el acceso para las personas con discapacidad sigue siendo un acto de amor.", apoyo: "pero el acceso para las personas con discapacidad sigue siendo un acto de amor" },
              { frente: "¿Quién aprueba la compra de una propiedad de la iglesia?", reverso: "Quien dicen los estatutos, con el acta y el presupuesto.", apoyo: "la aprueba quien dicen los estatutos, con el acta y el presupuesto" },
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
            consigna: "Jeremías compró un campo con todo orden. ¿Con quiénes hizo certificar la carta? Toca las palabras que lo dicen.",
            texto: "Y escribí la carta y la sellé, y la hice certificar [[con testigos]], y pesé el dinero en balanza",
            apoyo: "Jeremías compró un campo con todo orden",
            ref: "Jeremías 32:9-10",
            explica: "Jeremías compró un campo con todo orden: «Y escribí la carta y la sellé, y la hice certificar con testigos, y pesé el dinero en balanza».",
          },
          {
            consigna: "Abraham compró la cueva para sepultar a Sara. ¿Delante de quiénes pesó el dinero? Toca las palabras que lo dicen.",
            texto: "pesó Abraham a Efrón el dinero que dijo, [[en presencia de los hijos de Het]]",
            apoyo: "Las compras se hacen a la luz y con testigos",
            ref: "Génesis 23:16",
            explica: "«pesó Abraham a Efrón el dinero que dijo, en presencia de los hijos de Het». Las compras se hacen a la luz y con testigos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la ley RLUIPA y la zonificación: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La ley RLUIPA dice que el gobierno no puede tratar a una iglesia peor que a una asamblea no religiosa.", verdad: true, explica: "Y que no puede imponer una regla de zonificación que ponga una carga sustancial al ejercicio religioso, salvo que pruebe un interés apremiante.", apoyo: "y que no puede tratar a una iglesia peor que a una asamblea no religiosa" },
              { texto: "Por la ley RLUIPA, una ciudad puede poner cualquier carga a una iglesia sin dar razones.", verdad: false, explica: "El gobierno no puede imponer una regla de zonificación que ponga una carga sustancial al ejercicio religioso, salvo que pruebe un interés apremiante.", apoyo: "el gobierno no puede imponer una regla de zonificación que ponga una carga sustancial al ejercicio religioso, salvo que pruebe un interés apremiante" },
              { texto: "Antes de comprar un terreno, se averigua en la ciudad si ahí se permite una iglesia.", verdad: true, explica: "La zonificación: antes de comprar, se averigua si en ese terreno se permite una iglesia y qué permisos hacen falta.", apoyo: "La zonificación: antes de comprar, se averigua en la ciudad si en ese terreno se permite una iglesia y qué permisos hacen falta" },
            ],
          },
          {
            consigna: "Sobre la ADA y la propiedad de la iglesia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El título III de la ADA se aplica a todos los lugares de culto.", verdad: false, explica: "Su título III no se aplica a las organizaciones religiosas ni a sus lugares de culto (42 U.S.C. 12187).", apoyo: "su título III no se aplica a las organizaciones religiosas ni a sus lugares de culto" },
              { texto: "Aunque la ADA no la obligue, el acceso para las personas con discapacidad es un acto de amor.", verdad: true, explica: "Así lo dice la lección: el acceso para las personas con discapacidad sigue siendo un acto de amor.", apoyo: "pero el acceso para las personas con discapacidad sigue siendo un acto de amor" },
              { texto: "Si una ciudad niega un permiso de manera injusta, la iglesia se rinde sin consultar a nadie.", verdad: false, explica: "Se consulta a un abogado que conozca la ley RLUIPA antes de pelear o de rendirse.", apoyo: "se consulta a un abogado que conozca la ley RLUIPA antes de pelear o de rendirse" },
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
            consigna: "Completa qué hacer si una ciudad le pone trabas a la iglesia.",
            texto: "Si una ciudad niega un [[permiso]] a la iglesia de una manera que parezca injusta, se consulta a un [[abogado]] que conozca la ley RLUIPA antes de pelear o de [[rendirse]].",
            distractores: ["regalo", "vecino", "celebrar"],
            errores: {
              regalo: "Se trata de un permiso que la ciudad le niega a la iglesia.",
              vecino: "Se consulta a un abogado que conozca la ley RLUIPA.",
              celebrar: "Se consulta a un abogado antes de pelear o de rendirse.",
            },
            apoyo: "Si una ciudad niega un permiso a la iglesia de una manera que parezca injusta, se consulta a un abogado que conozca la ley RLUIPA antes de pelear o de rendirse",
            explica: "La ley RLUIPA protege a la iglesia: si una ciudad niega un permiso de una manera que parezca injusta, se consulta a un abogado que conozca esa ley antes de pelear o de rendirse.",
          },
          {
            consigna: "Completa lo que dice la lección de la ADA.",
            texto: "Aunque la ADA no se aplique a los lugares de culto, el [[acceso]] para las personas con discapacidad sigue siendo un acto de [[amor]].",
            distractores: ["cobro", "lujo"],
            errores: {
              cobro: "Lo que sigue siendo un acto de amor es el acceso para las personas con discapacidad.",
              lujo: "El acceso para las personas con discapacidad sigue siendo un acto de amor.",
            },
            apoyo: "La ADA: su título III no se aplica a las organizaciones religiosas ni a sus lugares de culto (42 U.S.C. 12187), pero el acceso para las personas con discapacidad sigue siendo un acto de amor",
            explica: "El título III de la ADA no se aplica a las organizaciones religiosas ni a sus lugares de culto, pero el acceso para las personas con discapacidad sigue siendo un acto de amor.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es comprar con orden o comprar con prisa? Lleva cada frase a su grupo.",
            grupos: ["Comprar con orden", "Comprar con prisa"],
            frases: [
              { texto: "Averiguar la zonificación antes de firmar", grupo: 0 },
              { texto: "Aprobar la compra como dicen los estatutos", grupo: 0 },
              { texto: "Que la deuda quepa en el presupuesto", grupo: 0 },
              { texto: "Comprar y después descubrir que la ciudad no da el permiso", grupo: 1 },
              { texto: "Que la compra la decida una sola persona", grupo: 1 },
              { texto: "Firmar una hipoteca que ahoga a la iglesia por años", grupo: 1 },
            ],
            apoyo: "Con orden: la iglesia aprueba la compra como dicen los estatutos. Con prisa: la decide una persona",
            explica: "Con orden se averigua la zonificación antes de firmar, la iglesia aprueba la compra como dicen los estatutos y la deuda cabe en el presupuesto; con prisa, la ciudad no da el permiso, decide una persona y la hipoteca ahoga a la iglesia.",
          },
          {
            consigna: "La iglesia prepara la compra de un terreno. ¿Es un paso con orden o un atajo con prisa? Lleva cada frase a su grupo.",
            grupos: ["Un paso con orden", "Un atajo con prisa"],
            frases: [
              { texto: "Orar y presentar al consejo el plan de pago", grupo: 0 },
              { texto: "Pedir la revisión del título y una inspección", grupo: 0 },
              { texto: "Registrar la escritura en el condado", grupo: 0 },
              { texto: "Pedir la exención del impuesto a la propiedad del templo", grupo: 0 },
              { texto: "Poner el terreno a nombre del pastor para ir más rápido", grupo: 1 },
              { texto: "Firmar sin preguntar a la ciudad por los permisos", grupo: 1 },
              { texto: "Comprar sin acta, porque todos están de acuerdo", grupo: 1 },
            ],
            apoyo: "Paso 3, pedir la revisión del título y una inspección del terreno, con un abogado y un agente de confianza",
            explica: "Con orden se ora y se presenta el plan, se revisa el título, se registra la escritura y se pide la exención; con prisa se pone el terreno a nombre del pastor, se firma sin averiguar los permisos o se compra sin acta.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Con orden: se averigua la zonificación antes de firmar. Con prisa: se compra y después la ciudad no da el permiso",
            ref: "Lucas 14:28",
            titulo: "El terreno junto a la carretera",
            relato: [
              "Eres el administrador de una iglesia que ha ahorrado durante años. Un hermano encontró un terreno barato junto a la carretera, y el dueño quiere vender esta semana.",
              "El hermano propone: Firmemos ya, a nombre del pastor, para no perder la oferta. Después vemos lo de los permisos.",
              "El consejo te pide preparar la compra con orden.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué averiguas antes de firmar nada?",
                opciones: [
                  { texto: "En la ciudad, si en ese terreno se permite una iglesia y qué permisos hacen falta.", bien: true, explica: "La zonificación: antes de comprar, se averigua en la ciudad si en ese terreno se permite una iglesia y qué permisos hacen falta." },
                  { texto: "Solo el precio del terreno, porque los permisos siempre se arreglan después de comprar.", explica: "Con prisa, se compra y después la ciudad no da el permiso: la zonificación se averigua antes de firmar." },
                  { texto: "Nada más: si el terreno es para Dios, la ciudad tendrá que dar el permiso de todos modos.", explica: "Antes de comprar, se averigua en la ciudad si en ese terreno se permite una iglesia y qué permisos hacen falta." },
                ],
                apoyo: "La zonificación: antes de comprar, se averigua en la ciudad si en ese terreno se permite una iglesia y qué permisos hacen falta",
                explica: "Con orden: se averigua la zonificación antes de firmar. Con prisa: se compra y después la ciudad no da el permiso.",
              },
              {
                tipo: "situacion",
                pregunta: "¿A nombre de quién se comprará el terreno?",
                opciones: [
                  { texto: "A nombre de la corporación de la iglesia, con la escritura registrada.", bien: true, explica: "Se compra a nombre de la corporación de la iglesia, con la escritura registrada en el condado." },
                  { texto: "A nombre del pastor, que es quien lleva más años sirviendo en la iglesia.", explica: "La propiedad se compra a nombre de la corporación de la iglesia, nunca a nombre del pastor." },
                  { texto: "A nombre del hermano que encontró el terreno, para agradecerle su esfuerzo.", explica: "Nunca a nombre de un miembro: la propiedad se compra a nombre de la corporación de la iglesia." },
                ],
                apoyo: "El título: la propiedad se compra a nombre de la corporación de la iglesia, nunca a nombre del pastor ni de un miembro",
                explica: "Comprar con orden evita propiedades a nombre de la persona equivocada.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Quién aprueba la compra?",
                opciones: [
                  { texto: "Quien dicen los estatutos, con el acta y el presupuesto.", bien: true, explica: "La decisión: la aprueba quien dicen los estatutos, con el acta y el presupuesto." },
                  { texto: "El hermano que la propuso, porque fue él quien la encontró.", explica: "Con prisa, la decide una persona; con orden, la iglesia la aprueba como dicen los estatutos." },
                  { texto: "El tesorero solo, porque él sabe cuánto dinero hay ahorrado.", explica: "La aprueba quien dicen los estatutos, no una sola persona." },
                ],
                apoyo: "La decisión: la aprueba quien dicen los estatutos, con el acta y el presupuesto",
                explica: "Con orden: la iglesia aprueba la compra como dicen los estatutos. Con prisa: la decide una persona.",
              },
              {
                tipo: "situacion",
                pregunta: "Antes de comprar, ¿qué más pides revisar?",
                opciones: [
                  { texto: "El título y una inspección del terreno, con un abogado de confianza.", bien: true, explica: "Paso 3: pedir la revisión del título y una inspección del terreno, con un abogado y un agente de confianza." },
                  { texto: "Nada más: si el dueño parece amable, seguro que todos sus papeles están en regla.", explica: "Se pide la revisión del título y una inspección del terreno, con un abogado y un agente de confianza." },
                  { texto: "Solo que el terreno se vea bien desde la carretera y tenga espacio para el templo.", explica: "Lo que se revisa es el título y el terreno, con un abogado y un agente de confianza." },
                ],
                apoyo: "Paso 3, pedir la revisión del título y una inspección del terreno, con un abogado y un agente de confianza",
                explica: "Antes de comprar se revisan el título y el terreno, con un abogado y un agente de confianza.",
              },
              {
                tipo: "explica",
                apoyo: "Con orden: la deuda cabe en el presupuesto. Con prisa: la hipoteca ahoga a la iglesia por años",
                clave: {
                  id: "pr-liderazgo-administracion-5-6-a6-1",
                  tipo: "corta",
                  pregunta: "El hermano insiste en firmar ya. Con Lucas 14:28, ¿qué le respondes sobre el costo de la compra?",
                  ideas: [
                    { id: "calcula", peso: 50, texto: "El que quiere edificar se sienta primero y calcula los gastos.", formas: ["calcul*", "los gastos", "se sienta primero", "sent* primero", "cuenta (el|los) (costo|costos|gastos)", "sacar cuentas"] },
                    { id: "presupuesto", peso: 50, texto: "Con orden, la deuda cabe en el presupuesto; con prisa, la hipoteca ahoga a la iglesia por años.", formas: ["presupuesto", "hipoteca", "deuda*", "ahog*"] },
                  ],
                  modelo: "Le respondo que el que quiere edificar se sienta primero y calcula los gastos. Con orden, la deuda cabe en el presupuesto; con prisa, la hipoteca puede ahogar a la iglesia por años.",
                },
              },
            ],
          },
          {
            apoyo: "La ley también protege a la iglesia cuando una ciudad le pone trabas para reunirse",
            titulo: "La bodega que la ciudad no aprueba",
            relato: [
              "Eres el secretario del consejo. La iglesia quiere comprar una bodega vieja para convertirla en su templo.",
              "La ciudad le niega a la iglesia el permiso de uso, aunque en esa misma calle acaba de aprobar el local de un club social.",
              "Algunos hermanos quieren protestar frente a la alcaldía; otros quieren olvidarse del edificio.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué dice la ley RLUIPA que puede servirle a la iglesia?",
                opciones: [
                  { texto: "Que el gobierno no puede tratar a una iglesia peor que a una asamblea no religiosa.", bien: true, explica: "La ley RLUIPA dice que el gobierno no puede tratar a una iglesia peor que a una asamblea no religiosa." },
                  { texto: "Que toda iglesia puede construir donde quiera, sin pedir ningún permiso a la ciudad.", explica: "La iglesia averigua en la ciudad qué permisos hacen falta; la ley RLUIPA la protege de una carga sustancial y de un trato peor." },
                  { texto: "Que la ciudad puede negar el permiso a cualquier iglesia siempre que quiera, sin razones.", explica: "La ley RLUIPA dice que el gobierno no puede poner una carga sustancial al ejercicio religioso, salvo que pruebe un interés apremiante." },
                ],
                apoyo: "y que no puede tratar a una iglesia peor que a una asamblea no religiosa",
                explica: "La ley RLUIPA dice que el gobierno no puede imponer una regla de zonificación que ponga una carga sustancial al ejercicio religioso, salvo que pruebe un interés apremiante, y que no puede tratar a una iglesia peor que a una asamblea no religiosa.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hace el consejo antes de pelear o de rendirse?",
                opciones: [
                  { texto: "Consulta a un abogado que conozca la ley RLUIPA.", bien: true, explica: "Si una ciudad niega un permiso de una manera que parezca injusta, se consulta a un abogado que conozca la ley RLUIPA." },
                  { texto: "Organiza una protesta frente a la alcaldía ese mismo día.", explica: "Antes de pelear o de rendirse, se consulta a un abogado que conozca la ley RLUIPA." },
                  { texto: "Se olvida del edificio, porque no se puede pelear con la ciudad.", explica: "La ley también protege a la iglesia: antes de rendirse, se consulta a un abogado que conozca la ley RLUIPA." },
                ],
                apoyo: "Si una ciudad niega un permiso a la iglesia de una manera que parezca injusta, se consulta a un abogado que conozca la ley RLUIPA antes de pelear o de rendirse",
                explica: "Se consulta a un abogado que conozca la ley RLUIPA antes de pelear o de rendirse.",
              },
              {
                tipo: "situacion",
                pregunta: "Un hermano pregunta si el título III de la ADA obliga a la iglesia a poner rampas. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que no se le aplica, pero dar acceso a todos sigue siendo un acto de amor.", bien: true, explica: "Su título III no se aplica a las organizaciones religiosas ni a sus lugares de culto, pero el acceso para las personas con discapacidad sigue siendo un acto de amor." },
                  { texto: "Que no se le aplica, así que el acceso de esas personas no es asunto de la iglesia.", explica: "Aunque la ADA no se aplique, el acceso para las personas con discapacidad sigue siendo un acto de amor." },
                  { texto: "Que la ADA obliga a todas las iglesias igual que a cualquier negocio del país.", explica: "El título III de la ADA no se aplica a las organizaciones religiosas ni a sus lugares de culto." },
                ],
                apoyo: "La ADA: su título III no se aplica a las organizaciones religiosas ni a sus lugares de culto (42 U.S.C. 12187), pero el acceso para las personas con discapacidad sigue siendo un acto de amor",
                explica: "La ADA no se aplica a los lugares de culto, pero el acceso para las personas con discapacidad sigue siendo un acto de amor.",
              },
              {
                tipo: "situacion",
                pregunta: "Si al final compran la bodega y la usan como templo, ¿qué pedirán para el impuesto a la propiedad?",
                opciones: [
                  { texto: "La exención, al distrito de tasación, cuando se use como lugar de culto.", bien: true, explica: "Paso 6: pedir la exención del impuesto a la propiedad cuando se use como lugar de culto." },
                  { texto: "Nada: un templo nunca paga impuesto a la propiedad, aunque nadie pida la exención.", explica: "El lugar de culto puede quedar exento si se pide al distrito de tasación: la exención se pide." },
                  { texto: "Que lo pague el pastor de su bolsillo, porque el edificio es para su ministerio.", explica: "El templo es de la iglesia: la exención del impuesto a la propiedad se pide al distrito de tasación." },
                ],
                apoyo: "El impuesto a la propiedad: el lugar de culto puede quedar exento si se pide al distrito de tasación",
                explica: "El lugar de culto puede quedar exento del impuesto a la propiedad si se pide al distrito de tasación.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, comprar a nombre de la corporación de la iglesia, con la escritura registrada en el condado",
                clave: {
                  id: "pr-liderazgo-administracion-5-6-a6-2",
                  tipo: "corta",
                  pregunta: "Escribe para el consejo los pasos que faltan antes de comprar la bodega: quién aprueba la compra y a nombre de quién se compra.",
                  ideas: [
                    { id: "aprueba", peso: 50, texto: "La compra se presenta a la iglesia y se aprueba como dicen los estatutos, con su acta.", formas: ["estatutos", "acta", "asamblea", "congregacion", "presenta* iglesia"] },
                    { id: "nombre", peso: 50, texto: "Se compra a nombre de la corporación de la iglesia, con la escritura registrada en el condado.", formas: ["corporacion", "escritura", "registrad*", "condado", "nombre de la iglesia"] },
                  ],
                  errores: [
                    { id: "pastor", texto: "La propiedad se compra a nombre de la corporación de la iglesia, nunca a nombre del pastor ni de un miembro.", formas: ["a nombre del pastor", "a nombre de un miembro", "a nombre del hermano", "a nombre del tesorero"], anula: "nombre" },
                  ],
                  modelo: "La compra se presenta a la iglesia y se aprueba como dicen los estatutos, con su acta. Después se compra a nombre de la corporación de la iglesia, nunca a nombre del pastor, con la escritura registrada en el condado.",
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
            apoyo: "Jeremías compró su campo con una carta sellada, testigos y el dinero pesado en balanza, Abraham compró a la vista de todos",
            ref: "Jeremías 32:9-10; Génesis 23:16",
            clave: {
              id: "pr-liderazgo-administracion-5-6-a7-1",
              tipo: "corta",
              pregunta: "Con Jeremías 32:9-10 y Génesis 23:16, ¿por qué la iglesia compra su propiedad con orden y a la luz?",
              ideas: [
                { id: "jeremias", peso: 50, texto: "Jeremías compró su campo con todo orden: escribió la carta, la selló, la hizo certificar con testigos y pesó el dinero en balanza.", formas: ["carta", "sell*", "balanza", "certific*"] },
                { id: "abraham", peso: 50, texto: "Abraham compró la cueva a la vista de todos, en presencia de los hijos de Het: las compras se hacen a la luz y con testigos.", formas: ["vista de todos", "hijos de het", "efron", "delante de todos", "en presencia de"] },
              ],
              modelo: "Porque Jeremías compró su campo con todo orden: escribió la carta, la selló, la hizo certificar con testigos y pesó el dinero en balanza. Y Abraham compró la cueva a la vista de todos, en presencia de los hijos de Het.",
            },
          },
          {
            apoyo: "Lo que es de Dios se compra y se cuida a la luz",
            ref: "Jeremías 32:9-10; Génesis 23:16",
            clave: {
              id: "pr-liderazgo-administracion-5-6-a7-2",
              tipo: "corta",
              pregunta: "Un hermano propone comprar el terreno en secreto, sin papeles, para que nadie se entere del precio. ¿Qué le respondes con Jeremías y Abraham?",
              ideas: [
                { id: "luz", peso: 50, texto: "Las compras se hacen a la luz y con testigos, como Abraham, que pagó a la vista de todos.", formas: ["a la luz", "con testigos", "testigo*", "vista de todos", "delante de todos", "en presencia de", "hijos de het"] },
                { id: "papeles", peso: 50, texto: "Jeremías escribió la carta, la selló y la hizo certificar: la compra queda por escrito.", formas: ["carta", "sell*", "certific*", "por escrito", "escritura", "balanza"] },
              ],
              errores: [
                { id: "razon", texto: "Las compras se hacen a la luz y con testigos.", formas: ["tiene razon"], anula: "luz" },
              ],
              modelo: "Le respondo que lo que es de Dios se compra a la luz y con testigos, como Abraham, que pagó a la vista de todos. Y Jeremías escribió la carta, la selló y la hizo certificar: la compra queda por escrito.",
            },
          },
        ],
      },
    ],
  },
};
