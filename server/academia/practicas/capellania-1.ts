/**
 * Las prácticas de la materia `capellania-1` («Fundamentos de la capellanía», especialidad Capellanía). Hechas solo con
 * lo que dice cada lección (server/academia/contenido/capellania-1.ts), con la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien sirve como capellán (en el hospital, la cárcel, las emergencias, la escuela o el trabajo).
 * En el respeto a las personas de otra fe o sin fe, en las normas de la institución y en lo que el capellán puede y no
 * puede hacer, las opciones buenas son las de la lección: escuchar primero, hablar de la fe cuando la persona lo pide o
 * lo permite, ofrecer la oración sin imponerla ni aprovechar el dolor, avisar a su propio líder religioso si lo pide,
 * facilitar lo que su fe le pide si la institución lo permite, no fingir otra fe, seguir las normas, ofrecer el camino
 * permitido y no meterse en el tratamiento médico, las decisiones legales ni la disciplina de la cárcel. No se repiten
 * las actividades de «Cuidado y consejería básica» (Nivel 3), «Teología pastoral» (Nivel 5) ni de Ministerio pastoral.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_CAPELLANIA_1: PracticasMateria = {
  materia: "capellania-1",
  mision: {
    titulo: "Enviado a donde está la gente: tu primer mes como capellán",
    intro: "Tu iglesia confirmó tu llamado y te envía como capellán voluntario al hospital de tu ciudad; después te tocará también la cárcel del condado. Antes de empezar vas a recorrer todo el camino: qué es un capellán y en qué palabras de Jesús se basa, el ministerio de la presencia, cómo servir con respeto a personas de todas las creencias, el aval y la formación que te piden, cada paso de una visita y cómo trabajar dentro de la institución, con sus normas y su personal. Repasa las seis lecciones para estar listo.",
    cierre: "Ya conoces los fundamentos de la capellanía: ir a donde está la gente, estar y escuchar sin apurar, servir a todos con el amor de Cristo y sin aprovecharte del dolor, prepararte con el respaldo de tu iglesia, visitar con un camino claro y servir con integridad dentro de la institución. En el enfermo y en el preso, servimos a Cristo.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Qué es la capellanía
    "capellania-1-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué es un capellán?", reverso: "El ministro que la iglesia envía para estar con las personas donde ellas están.", apoyo: "El capellán es el ministro que la iglesia envía a esos lugares, para estar con las personas donde ellas están" },
              { frente: "¿De qué palabras de Jesús nace la capellanía?", reverso: "De Mateo 25:35-36, donde Jesús habla de visitar al enfermo y al que está en la cárcel.", apoyo: "La capellanía nace de estas palabras" },
              { frente: "Además de hospitales y cárceles, ¿dónde más sirve un capellán?", reverso: "Con la policía y los bomberos, en las fuerzas armadas, en las escuelas y en las empresas.", apoyo: "Con la policía, los bomberos y los servicios de emergencia" },
              { frente: "¿Va el capellán a la institución a llenar su iglesia?", reverso: "No: va a servir. Muchas veces sembrará, y otro cosechará.", apoyo: "El capellán no va a la institución a llenar su iglesia, sino a servir" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Por qué hacen falta capellanes en los hospitales y las cárceles?", reverso: "Porque muchas personas nunca entrarán a una iglesia, pero un día estarán allí.", apoyo: "Muchas personas nunca entrarán a una iglesia, pero un día estarán en un hospital, en una cárcel, en una estación de policía o en medio de un desastre" },
              { frente: "Según Mateo 25:40, ¿a quién sirve el capellán en el enfermo y en el preso?", reverso: "A Cristo mismo.", apoyo: "En el enfermo y en el preso, el capellán sirve a Cristo" },
              { frente: "¿Qué pidió Dios a su pueblo cuando estaba en el exilio?", reverso: "Procurar la paz de la ciudad donde vivía y orar por ella.", apoyo: "Dios pidió a su pueblo procurar la paz de la ciudad donde vivía" },
              { frente: "¿Sirve el capellán solo a los que comparten su fe?", reverso: "No: sirve a personas de muchas creencias, y también a las que no creen.", apoyo: "El capellán: sirve a personas de muchas creencias, y también a las que no creen" },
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
            consigna: "Completa qué es un capellán.",
            texto: "El capellán es el [[ministro]] que la [[iglesia]] envía a los hospitales, las cárceles y las emergencias, para estar con las personas donde ellas están.",
            distractores: ["médico", "familia"],
            errores: {
              "médico": "El capellán no es el médico: es el ministro que la iglesia envía.",
              familia: "Al capellán lo envía la iglesia, no su familia.",
            },
            apoyo: "El capellán es el ministro que la iglesia envía a los hospitales, las cárceles, las emergencias y otras instituciones",
            explica: "El capellán es el ministro que la iglesia envía a los hospitales, las cárceles, las emergencias y otras instituciones, para estar con las personas donde ellas están.",
          },
          {
            consigna: "Completa dónde sirve el capellán.",
            texto: "El capellán sirve en lugares que no son de la [[iglesia]]; por ejemplo, visita a los [[presos]] en las cárceles y a los [[ancianos]] en los centros de cuidado.",
            distractores: ["ciudad", "jueces", "turistas"],
            errores: {
              ciudad: "El capellán sirve en lugares que no son de la iglesia, y busca el bien de la ciudad.",
              jueces: "En las cárceles, el capellán visita a los presos.",
              turistas: "En los centros de cuidado, el capellán visita a los ancianos.",
            },
            apoyo: "En los hospitales y en los centros de cuidado de ancianos",
            explica: "El capellán sirve en instituciones que no son de la iglesia: en los hospitales y en los centros de cuidado de ancianos, en las cárceles y en los centros de detención de menores, con la policía y los bomberos, en las fuerzas armadas, en las escuelas y en las empresas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Jesús describió a los que heredan el reino. ¿Qué hicieron con él cuando estuvo enfermo y en la cárcel? Toca las palabras que lo dicen.",
            texto: "fui forastero, y me recogisteis; estuve desnudo, y me cubristeis; enfermo, y [[me visitasteis]]; en la cárcel, y [[vinisteis a mí]]",
            apoyo: "La capellanía nace de estas palabras",
            ref: "Mateo 25:35-36",
            explica: "Jesús dijo: «enfermo, y me visitasteis; en la cárcel, y vinisteis a mí». La capellanía nace de estas palabras.",
          },
          {
            consigna: "Dios habló a su pueblo en el exilio. ¿Qué le pidió procurar en la ciudad, y qué hacer por ella? Toca las palabras que lo dicen.",
            texto: "procurad [[la paz]] de la ciudad a la cual os hice transportar, y [[rogad por ella]] a Jehová",
            apoyo: "El capellán sirve en instituciones que no son de la iglesia, buscando el bien de todos",
            ref: "Jeremías 29:7",
            explica: "Dios pidió: «procurad la paz de la ciudad a la cual os hice transportar, y rogad por ella a Jehová». Así el capellán sirve en instituciones que no son de la iglesia, buscando el bien de todos.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada enseñanza sobre la capellanía con el texto de donde sale.",
            pares: [
              ["De estas palabras de Jesús nace la capellanía", "Mateo 25:35-36: los que heredan el reino"],
              ["En el enfermo y en el preso se sirve a Cristo", "Mateo 25:40: lo hecho al más pequeño"],
              ["Se sirve en lugares que no son de la iglesia", "Jeremías 29:7: la paz de una ciudad ajena"],
            ],
            apoyo: "En el enfermo y en el preso, el capellán sirve a Cristo",
            ref: "Mateo 25:40",
            explica: "La capellanía nace de Mateo 25:35-36; Mateo 25:40 enseña que en el enfermo y en el preso se sirve a Cristo; y Jeremías 29:7, que se sirve en tierra ajena buscando el bien de todos.",
          },
          {
            consigna: "Une cada cita con lo que dice.",
            pares: [
              ["Mateo 25:35-36", "Visitar al enfermo y al que está en la cárcel"],
              ["Mateo 25:40", "Lo que se hace al más pequeño, se le hace a Cristo"],
              ["Jeremías 29:7", "Procurar la paz de la ciudad y orar por ella"],
            ],
            apoyo: "Jesús dijo que, cuando visitamos al enfermo y al preso, lo visitamos a él",
            ref: "Mateo 25:35-40",
            explica: "Jesús dijo que, cuando visitamos al enfermo y al preso, lo visitamos a él, y Dios pidió a su pueblo procurar la paz de la ciudad donde vivía: de ahí nace la capellanía.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es propio del pastor de una iglesia o del capellán? Lleva cada frase a su grupo.",
            grupos: ["El pastor de una iglesia", "El capellán"],
            frases: [
              { texto: "Cuida a una congregación que viene a la iglesia", grupo: 0 },
              { texto: "La mayoría de los que cuida comparte su fe", grupo: 0 },
              { texto: "Va a donde está la gente, a un lugar que no es de la iglesia", grupo: 1 },
              { texto: "Sirve a personas de muchas creencias", grupo: 1 },
              { texto: "Atiende también a las personas que no creen", grupo: 1 },
              { texto: "Sigue las normas de su iglesia y las de la institución", grupo: 1 },
            ],
            apoyo: "El capellán: va a donde está la gente, a un lugar que no es de la iglesia",
            explica: "El pastor cuida a una congregación que viene a la iglesia, y la mayoría comparte su fe. El capellán va a donde está la gente, sirve a personas de muchas creencias, y también a las que no creen, y sigue también las normas de la institución.",
          },
          {
            consigna: "¿Quién lo hace: el pastor de una iglesia o el capellán? Lleva cada frase a su grupo.",
            grupos: ["El pastor de una iglesia", "El capellán"],
            frases: [
              { texto: "Cuida a los hermanos que llegan a su iglesia", grupo: 0 },
              { texto: "Casi todos los que atiende comparten su fe", grupo: 0 },
              { texto: "Visita a los presos en la cárcel del condado", grupo: 1 },
              { texto: "Acompaña a un paciente musulmán en el hospital", grupo: 1 },
              { texto: "Cumple los horarios y las reglas del hospital donde sirve", grupo: 1 },
              { texto: "Acompaña a los bomberos después de un incendio", grupo: 1 },
            ],
            apoyo: "El capellán: sirve a personas de muchas creencias, y también a las que no creen",
            explica: "El pastor cuida a la congregación que viene a la iglesia, y casi todos comparten su fe. El capellán va a donde está la gente, como la cárcel, el hospital o una emergencia, sirve a personas de muchas creencias y sigue también las normas de la institución.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un hermano de tu iglesia te dice: Ahora que vas a ser capellán del hospital, aprovecha para invitar a todos los pacientes a nuestra iglesia.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que el capellán no va a llenar su iglesia, sino a servir a todos.", bien: true, explica: "El capellán no va a la institución a llenar su iglesia, sino a servir. Muchas veces sembrará, y otro cosechará." },
              { texto: "Que tiene razón: el capellán va al hospital para llenar su iglesia.", explica: "Llenar su iglesia no es la meta del capellán: va a servir, y muchas veces sembrará, y otro cosechará." },
              { texto: "Que solo visitará a los pacientes que ya son de su iglesia.", explica: "El capellán sirve a personas de muchas creencias, y también a las que no creen." },
              { texto: "Que a cada paciente le pedirá primero que se cambie a su iglesia.", explica: "El capellán va a servir a todos, de muchas creencias, y no a llenar su iglesia." },
            ],
            apoyo: "El capellán no va a la institución a llenar su iglesia, sino a servir",
            explica: "A diferencia del pastor, que cuida a una congregación que viene a la iglesia, el capellán va a donde está la gente para servir a todos: muchas veces sembrará, y otro cosechará.",
          },
          {
            caso: "Una compañera del ministerio te dice: Si eres capellán de la cárcel, ya no tienes que seguir las reglas de nadie más que las de tu iglesia.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que el capellán sigue también las normas de la institución donde sirve.", bien: true, explica: "El pastor sigue las normas de su iglesia; el capellán sigue también las normas de la institución donde sirve." },
              { texto: "Que tiene razón: en la cárcel solo valen las normas de su iglesia.", explica: "El capellán sirve en un lugar que no es de la iglesia, y sigue también las normas de la institución." },
              { texto: "Que el capellán no sigue ninguna norma, porque lo envía Dios.", explica: "Ser enviado por Dios y por su iglesia no lo libra de las normas: sigue también las de la institución." },
              { texto: "Que en la cárcel las reglas solo valen para los presos, no para el capellán.", explica: "Las normas de la institución también las sigue el capellán." },
            ],
            apoyo: "El capellán: sigue también las normas de la institución donde sirve",
            explica: "El capellán y el pastor son enviados por Dios y por su iglesia, pero el capellán sirve en un lugar que no es de la iglesia: sigue también las normas de la institución.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El capellán es el ministro que la iglesia envía a los hospitales, las cárceles, las emergencias y otras instituciones",
            clave: {
              id: "pr-capellania-1-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es un capellán, y en qué lugares sirve?",
              ideas: [
                { id: "ministro", peso: 50, texto: "Es el ministro que la iglesia envía para estar con las personas donde ellas están.", formas: ["ministro", "iglesia (envia|manda)", "(enviado|mandado) (por|de) (la|su) iglesia", "(envia|enviar|enviando|manda|mandar|mandando) capellan*", "donde (ellas|ellos) (estan|esta)", "donde esta la gente", "estar con (las|la) (personas|gente)", "acompanar a (las|la) (personas|gente)", "va a donde", "va donde"] },
                { id: "lugares", peso: 50, texto: "Sirve en lugares que no son de la iglesia: hospitales, cárceles y emergencias, fuerzas armadas, escuelas o empresas.", formas: ["hospital*", "carcel*", "emergencia*", "bomber*", "policia*", "fuerzas armadas", "ejercito", "escuela*", "universidad*", "empresa*", "aeropuerto*", "ancianos", "instituciones", "no (son|es) de la iglesia", "fuera de la iglesia", "fuera del templo"] },
              ],
              errores: [
                { id: "solo-hospital", texto: "El capellán no sirve solo en los hospitales: también en cárceles, emergencias, fuerzas armadas, escuelas y empresas.", formas: ["solo (en|a) (los|el) hospital*", "unicamente (en|a) (los|el) hospital*"], anula: "lugares" },
              ],
              modelo: "Un capellán es el ministro que la iglesia envía para estar con las personas donde ellas están, en lugares que no son de la iglesia: hospitales, cárceles, emergencias, fuerzas armadas, escuelas y empresas.",
            },
          },
          {
            apoyo: "Muchas personas nunca entrarán a una iglesia, pero un día estarán en un hospital, en una cárcel, en una estación de policía o en medio de un desastre",
            clave: {
              id: "pr-capellania-1-1-a7-2",
              tipo: "corta",
              pregunta: "Un amigo te pregunta para qué la iglesia envía capellanes, si ya tiene templos. ¿Qué le explicas?",
              ideas: [
                { id: "nunca", peso: 40, negativa: true, texto: "Muchas personas nunca entrarán a una iglesia, pero un día estarán en un hospital, una cárcel o un desastre.", formas: ["nunca (entraran|entran|van|va|iran|ira|vendran|vienen|llegaran|pisaran|pisan|pisa)", "no (entraran|entran|van|va|iran|vendran|vienen|llegan) a (una|la|ninguna) iglesia", "no (entraran|entran|van|va|vienen|llegan) al templo", "(estaran|estan|terminan|llegan) en (un|una|el|la) (hospital|carcel|desastre)"] },
                { id: "envia", peso: 35, texto: "El capellán es el ministro que la iglesia envía, para estar con las personas donde ellas están.", formas: ["ministro", "estar con (las|la|los|ellos|ellas)", "estar (alli|ahi)", "donde (ellas|ellos|estan) (estan|esta)", "donde esta la gente", "va a donde", "ir a donde", "va donde", "(acompanar|acompana|acompanarlos|acompanarlas|visitar|visitarlos|visitarlas|alcanzar|alcanzarlos|buscarlos) (a|alli)", "(los|las) (alcanza|busca|acompana|visita)"] },
                { id: "servir", peso: 25, texto: "Va a servir a todos, no a llenar su iglesia.", formas: ["a servir*", "para servir*", "servir a (todos|las|la|cristo)", "sirve a (todos|las|la|cristo)", "servirles", "servirlas"] },
              ],
              errores: [
                { id: "llenar", texto: "El capellán no va a la institución a llenar su iglesia, sino a servir.", formas: ["(para|a) llenar (su|la) iglesia", "llen* (su|la) iglesia", "traer* (gente|personas) a (su|la) iglesia"], anula: "envia" },
              ],
              modelo: "Muchas personas nunca entrarán a una iglesia, pero un día estarán en un hospital o en una cárcel. Por eso la iglesia envía al capellán, su ministro, para estar con las personas donde ellas están y servir a todos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. El ministerio de la presencia
    "capellania-1-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Aunque no pueda cambiar nada, ¿qué puede hacer siempre el capellán?", reverso: "Estar, escuchar y llevar la presencia de Dios.", apoyo: "Pero puede estar, escuchar y llevar la presencia de Dios" },
              { frente: "Según Juan 1:14, ¿cómo nos ayudó Dios?", reverso: "No desde lejos: el Verbo se hizo carne y habitó entre nosotros.", apoyo: "Dios no nos ayudó desde lejos" },
              { frente: "¿Qué hizo Jesús primero con los dos discípulos tristes de Emaús?", reverso: "Los acompañó: caminó con ellos, les preguntó y los escuchó.", apoyo: "A los dos discípulos tristes que iban a Emaús, Jesús primero los acompañó" },
              { frente: "¿Por qué el capellán no va solo a sus visitas?", reverso: "Porque Cristo está con él y con la persona que visita.", apoyo: "Cristo está con él y con la persona que visita" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué no puede hacer muchas veces el capellán?", reverso: "Cambiar la situación: no cura al enfermo ni saca al preso de la cárcel.", apoyo: "no cura al enfermo ni saca al preso de la cárcel" },
              { frente: "¿Qué camino sigue el capellán, como el Verbo que habitó entre nosotros?", reverso: "Va y se queda con las personas.", apoyo: "El capellán sigue ese camino: va y se queda con las personas" },
              { frente: "¿Qué hizo Jesús con los de Emaús después de escucharlos?", reverso: "Les explicó las Escrituras.", apoyo: "Les preguntó y los escuchó, y después les explicó las Escrituras" },
              { frente: "¿Qué prometió Jesús en Mateo 28:20?", reverso: "Estar con nosotros todos los días, hasta el fin del mundo.", apoyo: "y prometió estar con nosotros todos los días" },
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
            consigna: "¿Qué hace el capellán en el ministerio de la presencia? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "capellan", texto: "El capellán", x: 50, y: 45 },
              { id: "verbo", texto: "El Verbo hecho carne", x: 15, y: 10 },
              { id: "persona", texto: "La persona que visita", x: 15, y: 88 },
              { id: "presencia", texto: "La presencia de Dios", x: 85, y: 88 },
            ],
            enlaces: [
              { de: "capellan", a: "verbo", relacion: "sigue el camino de" },
              { de: "capellan", a: "persona", relacion: "va y se queda con" },
              { de: "capellan", a: "presencia", relacion: "lleva" },
            ],
            distractores: ["ayuda desde lejos a", "apura a"],
            apoyo: "El capellán sigue ese camino: va y se queda con las personas",
            ref: "Juan 1:14",
            explica: "Dios no nos ayudó desde lejos: el Verbo fue hecho carne y habitó entre nosotros. El capellán sigue ese camino: va y se queda con las personas, y lleva la presencia de Dios.",
          },
          {
            consigna: "¿Qué enseñan el camino a Emaús y la promesa de Jesús? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "jesus", texto: "Jesús", x: 50, y: 10 },
              { id: "tristes", texto: "Los discípulos tristes de Emaús", x: 15, y: 80 },
              { id: "escrituras", texto: "Las Escrituras", x: 50, y: 92 },
              { id: "capellan", texto: "El capellán", x: 85, y: 80 },
            ],
            enlaces: [
              { de: "jesus", a: "tristes", relacion: "primero acompañó a" },
              { de: "jesus", a: "escrituras", relacion: "después explicó" },
              { de: "jesus", a: "capellan", relacion: "está todos los días con" },
            ],
            distractores: ["corrigió enseguida a", "ayudó desde lejos a"],
            apoyo: "Les preguntó y los escuchó, y después les explicó las Escrituras",
            ref: "Lucas 24:15",
            explica: "Jesús primero acompañó a los discípulos tristes: caminó con ellos, les preguntó y los escuchó, y después les explicó las Escrituras. Y prometió estar con nosotros todos los días: el capellán no va solo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Está presente o está de paso? Lleva cada frase a su grupo.",
            grupos: ["Está presente", "Está de paso"],
            frases: [
              { texto: "Da su tiempo completo, aunque sea poco", grupo: 0 },
              { texto: "Deja que la persona hable de lo que vive", grupo: 0 },
              { texto: "Acepta que hay preguntas sin respuesta", grupo: 0 },
              { texto: "Se deja tocar por el dolor del otro", grupo: 0 },
              { texto: "Mira el reloj", grupo: 1 },
              { texto: "Habla de sí mismo", grupo: 1 },
              { texto: "Da respuestas rápidas", grupo: 1 },
              { texto: "Se va igual que llegó", grupo: 1 },
            ],
            apoyo: "Presente: da su tiempo completo, aunque sea poco",
            explica: "El que está presente da su tiempo completo, deja que la persona hable, acepta que hay preguntas sin respuesta y se deja tocar por el dolor del otro. El que está de paso mira el reloj, habla de sí mismo, da respuestas rápidas y se va igual que llegó.",
          },
          {
            consigna: "¿Esta manera de escuchar acompaña o no acompaña? Lleva cada frase a su grupo.",
            grupos: ["Escucha que acompaña", "Escucha que no acompaña"],
            frases: [
              { texto: "Se sienta a la altura de la persona", grupo: 0 },
              { texto: "Pregunta: ¿cómo está viviendo esto?", grupo: 0 },
              { texto: "Deja silencios sin llenarlos de consejos", grupo: 0 },
              { texto: "Repite con otras palabras lo que la persona dijo", grupo: 0 },
              { texto: "Llena cada silencio con un consejo", grupo: 1 },
              { texto: "Corrige el enojo de la persona", grupo: 1 },
              { texto: "Impone la oración aunque la persona no quiera", grupo: 1 },
              { texto: "Le pide a la persona que deje de llorar", grupo: 1 },
            ],
            apoyo: "Dejar silencios, sin llenarlos de consejos",
            explica: "La escucha que acompaña mira a la persona y se sienta a su altura, hace preguntas abiertas, deja silencios sin llenarlos de consejos, repite con otras palabras lo que la persona dijo, respeta sus lágrimas, su enojo y sus dudas, y ofrece la oración sin imponerla.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "En el hospital, una paciente te dice: ¿Por qué Dios permitió que me pasara esto? Yo siempre lo he servido.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "La escuchas y aceptas que hay preguntas sin respuesta.", bien: true, explica: "El que está presente acepta que hay preguntas sin respuesta, y la escucha que acompaña respeta sus dudas." },
              { texto: "Le das enseguida tres razones por las que Dios lo permitió.", explica: "Dar respuestas rápidas es estar de paso: el que está presente acepta que hay preguntas sin respuesta." },
              { texto: "Le cuentas con detalle cómo fue cuando tú estuviste enfermo.", explica: "El que está de paso habla de sí mismo; el que está presente deja que la persona hable de lo que vive." },
              { texto: "Le dices que no debe dudar, porque dudar es falta de fe.", explica: "La escucha que acompaña respeta sus lágrimas, su enojo y sus dudas." },
            ],
            apoyo: "Presente: acepta que hay preguntas sin respuesta",
            explica: "La escucha que acompaña respeta las lágrimas, el enojo y las dudas, y el que está presente acepta que hay preguntas sin respuesta, en lugar de dar respuestas rápidas.",
          },
          {
            caso: "En la sala de espera, una madre te dice: A mi hijo lo están operando ahora mismo. Nadie me dice nada y no sé qué hacer.",
            pregunta: "¿Qué haces primero?",
            opciones: [
              { texto: "Te sientas a su lado y le preguntas cómo está viviendo esto.", bien: true, explica: "La escucha que acompaña se sienta a la altura de la persona y hace preguntas abiertas, como ¿cómo está viviendo esto?" },
              { texto: "Le dices enseguida que todo saldrá bien y que no se preocupe por nada.", explica: "Dar respuestas rápidas es estar de paso: el que está presente deja que la persona hable de lo que vive." },
              { texto: "Le das un consejo tras otro, para que no haya silencios.", explica: "La escucha que acompaña deja silencios, sin llenarlos de consejos." },
              { texto: "Miras el reloj y le dices que tienes otras visitas que hacer.", explica: "El que está de paso mira el reloj; el que está presente da su tiempo completo, aunque sea poco." },
            ],
            apoyo: "Hacer preguntas abiertas, como ¿cómo está viviendo esto?",
            explica: "La escucha que acompaña mira a la persona, se sienta a su altura si es posible y hace preguntas abiertas; después deja silencios, sin llenarlos de consejos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Don Julio acaba de saber que tiene cáncer y no quiere hablar. Ordena los pasos para acompañarlo, del primero al último.",
            pasos: [
              "Presentarte con sencillez y preguntar si puedes quedarte un momento",
              "Si acepta, sentarte y acompañarlo en silencio, sin apurarlo",
              "Hacer una pregunta abierta y suave: ¿cómo se siente hoy?",
              "Escuchar lo que diga, aunque sea enojo o miedo, sin corregirlo",
              "Ofrecerle una oración corta, y respetar si dice que no",
              "Despedirte diciéndole cuándo puedes volver, y cumplirlo",
            ],
            apoyo: "Paso 2, si acepta, sentarse y acompañarlo en silencio, sin apurarlo",
            explica: "Primero se presenta y pregunta si puede quedarse; si acepta, lo acompaña en silencio, sin apurarlo; después hace una pregunta abierta y suave, escucha sin corregir, ofrece una oración corta y se despide diciendo cuándo puede volver.",
          },
          {
            consigna: "En la cárcel, un preso acaba de recibir una mala noticia y no quiere hablar. Ordena cómo lo acompañas, del primer paso al último.",
            pasos: [
              "Saludarlo con sencillez y pedirle permiso para quedarte un rato",
              "Si acepta, sentarte con él en silencio, sin prisa por que hable",
              "Después de un rato, preguntarle con suavidad cómo se siente hoy",
              "Escuchar su enojo o su miedo sin corregirlo",
              "Ofrecerle una oración corta y aceptar si dice que no",
              "Decirle cuándo volverás, y volver ese día",
            ],
            apoyo: "Paso 6, despedirse diciéndole cuándo puede volver, y cumplirlo",
            explica: "Se presenta y pide permiso; lo acompaña en silencio, sin apurarlo; hace una pregunta abierta y suave; escucha sin corregir; ofrece una oración corta, respetando si dice que no; y se despide diciendo cuándo volverá, y lo cumple.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Si el paciente no quiere la visita, el capellán lo respeta con gusto y se despide con amabilidad",
            situacion: "Sirves como capellán voluntario en un hospital. Entras a visitar a Marta, una paciente que acaba de recibir una mala noticia sobre su salud.",
            escenas: [
              {
                id: "e1",
                narra: "Marta mira hacia la pared y no dice nada.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te presentas con sencillez y le preguntas si puedes quedarte un momento.", valor: 2, explica: "Así se empieza: presentarse con sencillez y preguntar si puede quedarse un momento.", siguiente: "e2" },
                  { texto: "Le hablas sin parar de tus propias experiencias, para llenar el silencio.", valor: 0, explica: "El que está de paso habla de sí mismo; la escucha que acompaña deja silencios, sin llenarlos de consejos.", siguiente: "e1b" },
                  { texto: "Te sientas sin presentarte y esperas a que ella hable.", valor: 1, explica: "Acompañar en silencio está bien, pero primero hay que presentarse con sencillez y preguntar si puede quedarse.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Marta te interrumpe, cansada: Por favor, ahora no quiero visitas.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Respetas su decisión con gusto y te despides con amabilidad.", valor: 2, explica: "Si el paciente no quiere la visita, el capellán lo respeta con gusto y se despide con amabilidad. Respetar su decisión también es una forma de amor.", siguiente: "fin" },
                  { texto: "Te quedas igual, porque sabes que en el fondo ella te necesita mucho.", valor: 0, explica: "Respetar su decisión también es una forma de amor: si no quiere la visita, el capellán se despide con amabilidad.", siguiente: "fin" },
                ],
              },
              {
                id: "e2",
                narra: "Marta acepta. Después de un rato en silencio, te dice que tiene miedo y que está enojada con Dios.",
                pregunta: "¿Cómo respondes?",
                opciones: [
                  { texto: "La escuchas sin corregirla, aunque lo que diga sea enojo o miedo.", valor: 2, explica: "Se escucha lo que diga, aunque sea enojo o miedo, sin corregirlo: la escucha que acompaña respeta sus lágrimas, su enojo y sus dudas." },
                  { texto: "Le dices que no debe enojarse con Dios y le explicas por qué está mal.", valor: 0, explica: "La escucha que acompaña respeta su enojo y sus dudas: escucha sin corregir." },
                  { texto: "La escuchas un poco, pero enseguida le das un consejo para que no tenga miedo.", valor: 1, explica: "Escuchar está bien, pero la escucha que acompaña deja silencios, sin llenarlos de consejos." },
                ],
              },
              {
                id: "e3",
                narra: "Antes de irte, Marta se ve un poco más tranquila.",
                pregunta: "¿Cómo cierras la visita?",
                opciones: [
                  { texto: "Le ofreces una oración corta y le dices cuándo volverás.", valor: 2, explica: "Se ofrece una oración corta, respetando si dice que no, y al despedirse se le dice cuándo puede volver, y se cumple." },
                  { texto: "Oras por ella en voz alta, sin preguntarle antes si ella quiere.", valor: 0, explica: "La oración se ofrece, sin imponerla." },
                  { texto: "Te despides con prisa, sin decirle si vas a volver.", valor: 1, explica: "Despedirse está bien, pero conviene decirle cuándo puede volver, y cumplirlo." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 4, escuchar lo que diga, aunque sea enojo o miedo, sin corregirlo",
            situacion: "Sirves como capellán voluntario en una cárcel. Andrés, un preso, acaba de saber que murió su madre, y no podrá ir al funeral.",
            escenas: [
              {
                id: "e1",
                narra: "Andrés está sentado con la cabeza baja y no dice nada.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te presentas con sencillez y le preguntas si puedes quedarte con él.", valor: 2, explica: "Se empieza presentándose con sencillez y preguntando si puede quedarse un momento.", siguiente: "e2" },
                  { texto: "Le dices que tienes poco tiempo y que, si quiere hablar, hable rápido.", valor: 0, explica: "El que está de paso mira el reloj; el que está presente da su tiempo completo, aunque sea poco, sin apurar a la persona.", siguiente: "e1b" },
                  { texto: "Te quedas de pie en la puerta, mirándolo en silencio.", valor: 1, explica: "El silencio acompaña, pero conviene presentarse, preguntar si puede quedarse y, si es posible, sentarse a su altura.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Andrés levanta la vista y te dice: Así no, capellán. Mejor venga otro día.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Respetas su decisión y te despides con amabilidad.", valor: 2, explica: "Si la persona no quiere la visita, el capellán lo respeta con gusto y se despide con amabilidad: respetar su decisión también es una forma de amor.", siguiente: "fin" },
                  { texto: "Le dices que no te vas a ir de aquí hasta que hable contigo un rato.", valor: 0, explica: "Respetar su decisión también es una forma de amor: el capellán no lo obliga a hablar.", siguiente: "fin" },
                ],
              },
              {
                id: "e2",
                narra: "Andrés acepta. Te sientas a su lado y, después de un rato, te pregunta: ¿Por qué Dios se llevó a mi madre ahora?",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo escuchas y aceptas con él que hay preguntas sin respuesta.", valor: 2, explica: "El que está presente acepta que hay preguntas sin respuesta y respeta las dudas de la persona." },
                  { texto: "Le explicas enseguida por qué Dios hizo lo que hizo con su madre.", valor: 0, explica: "Dar respuestas rápidas es estar de paso: el que está presente acepta que hay preguntas sin respuesta." },
                  { texto: "Lo escuchas, pero le pides que no se enoje con Dios por esto.", valor: 1, explica: "Escuchar está bien, pero se escucha aunque sea enojo o miedo, sin corregirlo." },
                ],
              },
              {
                id: "e3",
                narra: "Antes de irte, Andrés se ve un poco más tranquilo.",
                pregunta: "¿Cómo cierras la visita?",
                opciones: [
                  { texto: "Le ofreces orar un momento con él y le dices qué día volverás.", valor: 2, explica: "Se ofrece una oración corta, respetando si dice que no, y se le dice cuándo volverá, y se cumple." },
                  { texto: "Oras por él en voz alta, aunque no te lo pidió ni se lo ofreciste.", valor: 0, explica: "La oración se ofrece, sin imponerla." },
                  { texto: "Te despides rápido, sin decirle si vas a volver a verlo.", valor: 1, explica: "Despedirse está bien, pero conviene decirle cuándo volverá, y cumplirlo." },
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
            apoyo: "El ministerio de la presencia es estar, escuchar y llevar la presencia de Dios",
            ref: "Juan 1:14",
            clave: {
              id: "pr-capellania-1-2-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es el ministerio de la presencia, y qué tiene que ver con la encarnación de Cristo?",
              ideas: [
                { id: "estar", peso: 40, texto: "Es estar, escuchar y llevar la presencia de Dios.", formas: ["estar escuchar", "estar y escuchar", "escuch*", "presencia de dios", "llevar la presencia", "lleva la presencia", "estar con (la|las|el|los) (persona|personas|gente|enfermo|enfermos|preso|presos)"] },
                { id: "verbo", peso: 35, texto: "El Verbo se hizo carne y habitó entre nosotros: Dios no nos ayudó desde lejos.", formas: ["verbo (fue|se|hecho|habito|vino|hizo)", "se hizo (carne|hombre)", "fue hecho carne", "hecho carne", "habito entre", "vivio entre", "no nos ayudo desde lejos", "no ayudo desde lejos", "vino a (estar|vivir)"] },
                { id: "queda", peso: 25, texto: "El capellán sigue ese camino: va y se queda con las personas.", formas: ["se queda", "quedarse", "queda con", "va y se queda", "sigue ese camino", "mismo camino", "camin* con", "acompan*"] },
              ],
              modelo: "El ministerio de la presencia es estar, escuchar y llevar la presencia de Dios. Nace de la encarnación: el Verbo se hizo carne y habitó entre nosotros, y Dios no nos ayudó desde lejos. Por eso el capellán va y se queda con las personas.",
            },
          },
          {
            apoyo: "A veces lo único que puedes hacer es estar, y eso basta",
            ref: "Mateo 28:20",
            clave: {
              id: "pr-capellania-1-2-a7-2",
              tipo: "corta",
              pregunta: "Un voluntario nuevo te dice: Si no puedo curar al enfermo ni sacar al preso de la cárcel, mi visita no sirve de nada. ¿Qué le explicas?",
              ideas: [
                { id: "estar", peso: 40, texto: "Puede estar, escuchar y llevar la presencia de Dios: ese es el centro de su ministerio, y eso basta.", formas: ["estar escuchar", "estar y escuchar", "escuch*", "presencia de dios", "llevar la presencia", "el centro", "basta", "es suficiente", "estar con (la|las|el|los) (persona|personas|gente|enfermo|enfermos|preso|presos)"] },
                { id: "verbo", peso: 30, texto: "Así hizo Dios: el Verbo habitó entre nosotros y no nos ayudó desde lejos.", formas: ["verbo (fue|se|hecho|habito|vino|hizo)", "se hizo (carne|hombre)", "hecho carne", "habito entre", "vivio entre", "no nos ayudo desde lejos", "no ayudo desde lejos", "vino a (estar|vivir)", "encarnacion"] },
                { id: "cristo", peso: 30, texto: "Cristo está con él y con la persona que visita, todos los días.", formas: ["(cristo|dios|jesus|jesucristo) (esta|va|estara) con", "todos los dias", "no (va|esta) solo", "con nosotros", "con el y con"] },
              ],
              modelo: "Le explico que, aunque no pueda curar ni sacar a nadie de la cárcel, puede estar, escuchar y llevar la presencia de Dios. Así hizo Dios: el Verbo habitó entre nosotros, no nos ayudó desde lejos. Y Cristo está con él todos los días.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Servir a personas de todas las creencias
    "capellania-1-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Con quiénes se encuentra el capellán en un hospital o en una cárcel?", reverso: "Con evangélicos, católicos, judíos, musulmanes, personas de otras religiones y personas que no creen.", apoyo: "el capellán se encuentra con evangélicos, católicos, judíos, musulmanes, personas de otras religiones y personas que no creen" },
              { frente: "¿Cómo sirve el capellán a todas esas personas?", reverso: "Con el amor de Cristo, y sin aprovecharse de su debilidad.", apoyo: "A todas las sirve con el amor de Cristo, y sin aprovecharse de su debilidad" },
              { frente: "¿Qué reconoció Pablo en la gente de Atenas antes de anunciarles al Dios verdadero?", reverso: "Que eran muy religiosos.", apoyo: "En Atenas, Pablo empezó con respeto" },
              { frente: "¿Cuándo habla el capellán de su fe?", reverso: "Cuando la persona se lo pide o se lo permite.", apoyo: "habla de su fe cuando se lo piden o lo permiten" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo pide Pablo andar con los de afuera?", reverso: "Sabiamente, con una palabra siempre llena de gracia.", apoyo: "Y Pablo añade: «Andad sabiamente para con los de afuera»" },
              { frente: "¿Finge el capellán otra fe para agradar a la persona que visita?", reverso: "Nunca: no miente sobre su propia fe ni finge otra.", apoyo: "El capellán nunca miente sobre su propia fe ni finge otra" },
              { frente: "Si una persona de otra fe necesita algo de su fe, ¿qué hace el capellán?", reverso: "Facilita los recursos de su fe, si la institución lo permite.", apoyo: "facilita los recursos de la fe de cada persona" },
              { frente: "¿Qué abre puertas que la presión cierra?", reverso: "El respeto.", apoyo: "El respeto abre puertas que la presión cierra" },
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
            consigna: "En Atenas, Pablo empezó con respeto. ¿Qué reconoció en la gente? Toca las palabras que lo dicen.",
            texto: "en todo observo que [[sois muy religiosos]]",
            apoyo: "En Atenas, Pablo empezó con respeto",
            ref: "Hechos 17:22",
            explica: "Pablo empezó reconociendo lo que la gente creía: «en todo observo que sois muy religiosos». Y desde allí les anunció al Dios verdadero.",
          },
          {
            consigna: "Pablo pide una manera de tratar a los que no son de la iglesia. ¿Cómo hay que andar con ellos? Toca la palabra que lo dice.",
            texto: "Andad [[sabiamente]] para con los de afuera",
            apoyo: "Y Pablo añade: «Andad sabiamente para con los de afuera»",
            ref: "Colosenses 4:5",
            explica: "Pablo pide: «Andad sabiamente para con los de afuera», y que la palabra sea «siempre con gracia, sazonada con sal». Así sirve el capellán a personas de todas las creencias.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es testimonio respetuoso o es presión? Lleva cada frase a su grupo.",
            grupos: ["Testimonio respetuoso", "Presión"],
            frases: [
              { texto: "Escucha primero lo que la persona cree", grupo: 0 },
              { texto: "Habla de su fe cuando la persona lo pide o lo permite", grupo: 0 },
              { texto: "Ofrece la oración", grupo: 0 },
              { texto: "Ayuda igual a todos", grupo: 0 },
              { texto: "Habla sin escuchar", grupo: 1 },
              { texto: "Insiste aunque la persona diga que no", grupo: 1 },
              { texto: "Aprovecha el miedo o el dolor para arrancar una decisión", grupo: 1 },
              { texto: "Condiciona la ayuda a que la persona crea", grupo: 1 },
            ],
            apoyo: "Respetuoso: escucha primero lo que la persona cree",
            explica: "El testimonio respetuoso escucha primero, habla de su fe cuando se lo piden o lo permiten, ofrece la oración y ayuda igual a todos. La presión habla sin escuchar, insiste, aprovecha el miedo o el dolor y condiciona la ayuda.",
          },
          {
            consigna: "¿Este capellán da testimonio con respeto o presiona? Lleva cada frase a su grupo.",
            grupos: ["Da testimonio con respeto", "Presiona"],
            frases: [
              { texto: "Pregunta al paciente qué cree antes de hablar de su fe", grupo: 0 },
              { texto: "Cuenta su esperanza en Cristo porque el preso se lo preguntó", grupo: 0 },
              { texto: "Ofrece orar y acepta con gusto si le dicen que no", grupo: 0 },
              { texto: "Atiende igual al preso que cree y al que no cree", grupo: 0 },
              { texto: "Le dice a un enfermo grave que decida hoy, por si muere", grupo: 1 },
              { texto: "Solo ayuda a los presos que aceptan su fe", grupo: 1 },
              { texto: "Sigue predicando aunque el paciente le pidió que parara", grupo: 1 },
              { texto: "Habla de su iglesia sin preguntarle nada a la persona", grupo: 1 },
            ],
            apoyo: "Respetuoso: ayuda igual a todos. Presión: condiciona la ayuda a que la persona crea",
            explica: "Preguntar primero, hablar de la fe cuando la persona lo pide, ofrecer la oración y ayudar igual a todos es testimonio respetuoso. Insistir, hablar sin escuchar, aprovechar el miedo o condicionar la ayuda es presión.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un voluntario nuevo te dice: Ese paciente está muy grave. Es el momento de apretarlo para que se decida por Cristo antes de que sea tarde.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que le ofrezca la oración, sin usar su miedo para arrancarle una decisión.", bien: true, explica: "El testimonio respetuoso ofrece la oración; la presión aprovecha el miedo o el dolor para arrancar una decisión." },
              { texto: "Que tiene razón: con el miedo que tiene, ahora sí se va a decidir.", explica: "Aprovechar el miedo o el dolor para arrancar una decisión es presión, no testimonio respetuoso." },
              { texto: "Que le hable de Cristo aunque el paciente le diga que no quiere oír nada.", explica: "Insistir aunque la persona diga que no es presión: se habla de la fe cuando la persona lo pide o lo permite." },
              { texto: "Que no le ofrezca nada, porque a un enfermo grave nunca se le habla de la fe.", explica: "El testimonio respetuoso ofrece la oración, y habla de la fe cuando la persona lo pide o lo permite." },
            ],
            apoyo: "Respetuoso: ofrece la oración. Presión: aprovecha el miedo o el dolor para arrancar una decisión",
            explica: "El capellán sirve a todos con el amor de Cristo, sin aprovecharse de su debilidad: ofrece la oración y habla de su esperanza cuando se la piden o se lo permiten.",
          },
          {
            caso: "Un preso te dice: Capellán, ¿y usted por qué cree en Jesús? Cuénteme, de verdad quiero saber.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Le cuentas con sencillez y mansedumbre la esperanza que tienes en Cristo.", bien: true, explica: "Pedro pide estar preparados para presentar defensa con mansedumbre y reverencia ante todo el que demande razón de la esperanza." },
              { texto: "Le dices que de tu fe no puedes hablarle, aunque él mismo te lo pida.", explica: "Cuando la persona lo pide, el capellán habla de su esperanza, y lo hace con mansedumbre." },
              { texto: "Le dices que se lo contarás solo si promete ir a tu culto el domingo.", explica: "Condicionar la ayuda a que la persona crea es presión, no testimonio respetuoso." },
              { texto: "Aprovechas su pregunta para presionarlo a decidirse hoy mismo, sin escucharlo.", explica: "La presión habla sin escuchar e insiste; el testimonio respetuoso escucha primero y habla con mansedumbre." },
            ],
            apoyo: "El capellán habla de su esperanza cuando se la piden, y lo hace con mansedumbre",
            explica: "Pedro pide estar «siempre preparados para presentar defensa con mansedumbre y reverencia ante todo el que os demande razón de la esperanza que hay en vosotros».",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ayudarle a tener lo que su fe le pide, como un tiempo de oración o una comida especial, si la institución lo permite",
            ref: "1 Pedro 3:15-16",
            titulo: "La paciente de la habitación doce",
            relato: [
              "Sirves como capellán voluntario en un hospital. La enfermera te pide visitar a Raquel, una paciente judía que está internada desde hace una semana.",
              "Raquel te cuenta que extraña a su comunidad y que su fe le pide una comida especial que en el hospital todavía no le han dado.",
              "Antes de que te vayas, te pregunta con curiosidad: ¿Y usted en qué cree?",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezas la conversación con Raquel?",
                opciones: [
                  { texto: "La saludas con respeto y le preguntas qué le da fuerza y qué necesita.", bien: true, explica: "Con una persona de otra fe, el capellán empieza preguntando qué le da fuerza y qué necesita en este momento." },
                  { texto: "Le explicas primero en qué se equivoca su fe, para poder ayudarla mejor.", explica: "El testimonio respetuoso escucha primero lo que la persona cree; la presión habla sin escuchar." },
                  { texto: "Le dices que no puedes atenderla, porque ella no es de tu misma fe.", explica: "El capellán sirve a personas de todas las creencias, con el amor de Cristo." },
                ],
                apoyo: "Preguntarle qué le da fuerza y qué necesita en este momento",
                explica: "Con una persona de otra fe, el capellán empieza preguntando qué le da fuerza y qué necesita en este momento.",
              },
              {
                tipo: "situacion",
                pregunta: "Raquel quiere que alguien de su comunidad venga a verla. ¿Qué haces?",
                opciones: [
                  { texto: "Le preguntas a quién quiere que avises, y lo haces como ella lo pide.", bien: true, explica: "El capellán puede avisar a su propio líder religioso, si lo pide." },
                  { texto: "Le dices que mejor la visite tu pastor, que también es un líder de fe.", explica: "Lo que pide es alguien de su comunidad: el capellán avisa a su propio líder religioso, si lo pide." },
                  { texto: "No haces nada: avisar a un líder de otra fe no es tarea del capellán.", explica: "Avisar a su propio líder religioso, si lo pide, es parte de lo que puede hacer el capellán." },
                ],
                apoyo: "Avisar a su propio líder religioso, si lo pide",
                explica: "Si la persona lo pide, el capellán avisa a su propio líder religioso.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con la comida especial que le pide su fe?",
                opciones: [
                  { texto: "Preguntas al personal si lo permite y, si es así, la ayudas a tenerla.", bien: true, explica: "El capellán ayuda a la persona a tener lo que su fe le pide, si la institución lo permite." },
                  { texto: "Le traes la comida a escondidas, sin decirle nada a nadie del personal.", explica: "El capellán ayuda a tener lo que su fe le pide solo si la institución lo permite." },
                  { texto: "Le dices que la comida de su fe no importa mientras siga internada aquí.", explica: "El capellán facilita los recursos de la fe de cada persona, como una comida especial, si la institución lo permite." },
                ],
                apoyo: "Ayudarle a tener lo que su fe le pide, como un tiempo de oración o una comida especial, si la institución lo permite",
                explica: "El capellán facilita los recursos de la fe de cada persona, siempre que la institución lo permita.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, si Omar le pregunta por su fe, contarle con sencillez y con mansedumbre la esperanza que tiene en Cristo",
                clave: {
                  id: "pr-capellania-1-3-a5-1",
                  tipo: "corta",
                  pregunta: "Raquel te pregunta en qué crees. ¿Qué le respondes, y cómo lo haces?",
                  ideas: [
                    { id: "cuenta", peso: 40, texto: "Le cuento la esperanza que tengo en Cristo.", formas: ["(mi|la|su) esperanza", "creo en (cristo|jesus|jesucristo)", "mi fe en (cristo|jesus)", "en cristo", "en jesucristo", "en jesus"] },
                    { id: "manso", peso: 40, texto: "Con sencillez y con mansedumbre, sin presionarla.", formas: ["mansedumbre", "sencill*", "con respeto", "respetuos*", "reverencia", "sin presion*", "sin presionar*", "humild*", "con gracia"] },
                    { id: "fingir", peso: 20, negativa: true, texto: "Sin fingir otra fe ni mentir sobre la mía.", formas: ["sin fingir", "no (finjo|fingir|fingiria|miento|mentir|mentiria)", "nunca (finjo|fingir|miento|mentir)", "sin mentir", "ni (finjo|miento)", "honest*", "sincer*"] },
                  ],
                  errores: [
                    { id: "presion", texto: "La presión aprovecha el miedo o el dolor para arrancar una decisión; el capellán habla con mansedumbre.", formas: ["la presiono", "presionarla", "obligarla", "la obligo", "que deje su (fe|religion)", "que se convierta"], anula: "manso" },
                  ],
                  modelo: "Le cuento con sencillez y con mansedumbre la esperanza que tengo en Cristo, porque ella me lo preguntó. No finjo otra fe ni la presiono: la respeto y dejo que mi vida y mi respeto hablen.",
                },
              },
            ],
          },
          {
            apoyo: "Lo que puede hacer el capellán por una persona de otra fe",
            ref: "Colosenses 4:5-6",
            titulo: "Martín pide a su sacerdote",
            relato: [
              "Sirves como capellán voluntario en la cárcel del condado. Martín, un preso católico, te pide hablar contigo un momento.",
              "Te cuenta que hace meses que no ve a un sacerdote y que le gustaría verlo. También te dice que necesita un tiempo tranquilo para orar.",
              "Martín sabe que tú no eres de su iglesia, y te observa para ver cómo lo tratas.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Lo escuchas y le preguntas qué le da fuerza y qué necesita ahora.", bien: true, explica: "Con una persona de otra fe, el capellán empieza preguntando qué le da fuerza y qué necesita en este momento." },
                  { texto: "Le explicas en qué piensa distinto tu iglesia de la suya, antes de nada.", explica: "El testimonio respetuoso escucha primero lo que la persona cree; la presión habla sin escuchar." },
                  { texto: "Le dices que hable con otro capellán, porque tú no eres de su iglesia.", explica: "El capellán sirve a personas de todas las creencias, con el amor de Cristo." },
                ],
                apoyo: "Preguntarle qué le da fuerza y qué necesita en este momento",
                explica: "El capellán empieza escuchando: le pregunta qué le da fuerza y qué necesita en este momento.",
              },
              {
                tipo: "situacion",
                pregunta: "Martín quiere ver a un sacerdote. ¿Qué haces?",
                opciones: [
                  { texto: "Le ayudas a avisar a un sacerdote, como él te lo pide.", bien: true, explica: "El capellán puede avisar a su propio líder religioso, si lo pide." },
                  { texto: "Le dices que no hace falta un sacerdote, porque tú puedes atenderlo igual.", explica: "Si la persona lo pide, el capellán avisa a su propio líder religioso." },
                  { texto: "Le dices que primero venga a tu culto, y después verás si lo avisas.", explica: "Condicionar la ayuda a que la persona crea es presión, no testimonio respetuoso." },
                ],
                apoyo: "Avisar a su propio líder religioso, si lo pide",
                explica: "Si lo pide, el capellán avisa a su propio líder religioso, como en el ejemplo de Omar, a quien le preguntó si quería que avisara a alguien de su comunidad.",
              },
              {
                tipo: "situacion",
                pregunta: "Martín necesita un tiempo tranquilo para orar. ¿Qué haces?",
                opciones: [
                  { texto: "Preguntas al personal si la cárcel lo permite, y lo ayudas a tenerlo.", bien: true, explica: "El capellán ayuda a tener lo que su fe le pide, como un tiempo de oración, si la institución lo permite." },
                  { texto: "Le consigues un salón vacío a escondidas, sin pedirle permiso a nadie del personal.", explica: "Se ayuda a tener lo que su fe le pide solo si la institución lo permite." },
                  { texto: "Le dices que ore como lo hacen en tu iglesia, y no como lo hace él.", explica: "El capellán facilita los recursos de la fe de cada persona, y la acompaña con respeto." },
                ],
                apoyo: "Ayudarle a tener lo que su fe le pide, como un tiempo de oración o una comida especial, si la institución lo permite",
                explica: "El capellán facilita los recursos de la fe de cada persona, como un tiempo de oración, si la institución lo permite.",
              },
              {
                tipo: "explica",
                apoyo: "Acompañarla con respeto, sin fingir que cree lo que no cree",
                clave: {
                  id: "pr-capellania-1-3-a5-2",
                  tipo: "corta",
                  pregunta: "Escribe qué puedes hacer por Martín como capellán, y qué cuidas al hacerlo.",
                  ideas: [
                    { id: "avisar", peso: 35, texto: "Avisar a su sacerdote, su propio líder religioso, porque él lo pide.", formas: ["avis*", "sacerdote", "llam* al (sacerdote|padre)", "llam* a (un|su) (sacerdote|lider|padre)", "lider religioso", "su lider"] },
                    { id: "orar", peso: 35, texto: "Ayudarle a tener un tiempo de oración, si la cárcel lo permite.", formas: ["tiempo de oracion", "tiempo para orar", "tiempo tranquilo", "lugar tranquilo", "lugar para orar", "(espacio|sitio|momento|rato|tiempo) (para|de) (orar|oracion|rezar)", "para que ore", "para que pueda orar", "si (la|el) (carcel|institucion|personal) lo permit*", "si lo permit*", "pedir permiso", "con permiso"] },
                    { id: "respeto", peso: 30, texto: "Acompañarlo con respeto, sin fingir que creo lo que no creo.", formas: ["con respeto", "respet*", "sin fingir", "no (finjo|fingir|fingiria)", "sin mentir", "amor de cristo", "con amor"] },
                  ],
                  modelo: "Puedo avisar a un sacerdote, su propio líder religioso, porque él lo pide, y ayudarle a tener un tiempo tranquilo para orar, si la cárcel lo permite. Lo acompaño con respeto, sin fingir que creo lo que no creo.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre lo que puede hacer el capellán por una persona de otra fe tiene un error. Tócala.",
            frases: [
              "Le pregunta qué le da fuerza y qué necesita en este momento.",
              "Avisa a su propio líder religioso, si la persona lo pide.",
              "Le ayuda a tener lo que su fe le pide, aunque la institución no lo permita.",
              "La acompaña con respeto, sin fingir que cree lo que no cree.",
            ],
            malo: 2,
            correccion: "Le ayuda a tener lo que su fe le pide, si la institución lo permite.",
            apoyo: "Ayudarle a tener lo que su fe le pide, como un tiempo de oración o una comida especial, si la institución lo permite",
            explica: "El capellán facilita los recursos de la fe de cada persona, como un tiempo de oración o una comida especial, pero siempre si la institución lo permite.",
          },
          {
            consigna: "Una de estas frases sobre cómo atendió el capellán a Omar, un paciente musulmán, tiene un error. Tócala.",
            frases: [
              "Lo saludó con respeto y le preguntó cómo se sentía.",
              "Escuchó lo que su fe significaba para él en ese momento.",
              "Para que se sintiera cómodo, le dijo que él también era musulmán.",
              "Preguntó al personal si se podía facilitar un lugar tranquilo para que orara.",
            ],
            malo: 2,
            correccion: "El capellán nunca miente sobre su propia fe ni finge otra: lo acompañó con respeto, sin fingir que creía lo que no creía.",
            apoyo: "El capellán nunca miente sobre su propia fe ni finge otra",
            explica: "El capellán acompaña con respeto, sin fingir que cree lo que no cree: sirve a todos con el amor de Cristo, y deja que su vida y su respeto hablen.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "A todas las sirve con el amor de Cristo, y sin aprovecharse de su debilidad",
            ref: "Hechos 17:22-23",
            clave: {
              id: "pr-capellania-1-3-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el capellán sirve a personas de todas las creencias, y cómo lo hace?",
              ideas: [
                { id: "todas", peso: 35, texto: "En el hospital o en la cárcel se encuentra con personas de muchas religiones, y con personas que no creen.", formas: ["(muchas|distintas|diferentes|otras|varias) (creencias|religiones)", "no creen", "no son creyentes", "evangelic*", "catolic*", "judio*", "musulman*", "de otra fe", "otras fes"] },
                { id: "amor", peso: 35, texto: "A todas las sirve con el amor de Cristo.", formas: ["amor de (cristo|dios|jesus)", "con amor", "ama a todos", "ayuda igual", "ayuda a todos", "atiende igual", "por igual"] },
                { id: "debilidad", peso: 30, texto: "Sin aprovecharse de su debilidad: escucha primero y habla de su fe cuando se lo piden o lo permiten.", formas: ["sin aprovechar*", "no se aprovecha", "no aprovecha", "escucha primero", "con respeto", "con mansedumbre", "cuando (se|le) lo (piden|pide|permiten|permite)", "cuando lo (piden|pide|permiten|permite)", "sin presion*", "sin presionar*"] },
              ],
              errores: [
                { id: "aprovecha", texto: "El capellán sirve sin aprovecharse de la debilidad, del miedo ni del dolor de la persona.", formas: ["se aprovecha de su debilidad", "aprovech* de su debilidad", "aprovech* su debilidad", "aprovech* (el|su) (miedo|dolor)"], anula: "amor" },
              ],
              modelo: "Porque en el hospital o en la cárcel se encuentra con personas de muchas religiones y con personas que no creen. A todas las sirve con el amor de Cristo, sin aprovecharse de su debilidad: escucha primero y habla de su fe cuando se lo piden.",
            },
          },
          {
            apoyo: "El capellán sirve a personas de todas las creencias",
            ref: "1 Pedro 3:15-16",
            clave: {
              id: "pr-capellania-1-3-a7-2",
              tipo: "corta",
              pregunta: "Un hermano te dice: Si un paciente no es cristiano, el capellán no tiene por qué visitarlo. ¿Qué le respondes?",
              ideas: [
                { id: "todas", peso: 40, texto: "El capellán sirve a personas de todas las creencias, y también a las que no creen.", formas: ["(muchas|todas|distintas|diferentes|otras) (creencias|religiones)", "no creen", "no son creyentes", "a todos", "a todas", "sin importar", "de otra fe", "otras fes"] },
                { id: "amor", peso: 30, texto: "Las sirve con el amor de Cristo.", formas: ["amor de (cristo|dios|jesus)", "con amor", "como (cristo|jesus)", "ama a todos", "por igual", "ayuda igual"] },
                { id: "respeto", peso: 30, texto: "Con respeto y sin aprovecharse de su debilidad, como Pablo en Atenas.", formas: ["con respeto", "respet*", "sin aprovechar*", "no se aprovecha", "pablo", "atenas", "mansedumbre", "sin presion*", "sin presionar*"] },
              ],
              errores: [
                { id: "solo", texto: "El capellán sirve a personas de todas las creencias, no solo a los cristianos.", formas: ["solo a (los|las) (cristianos|creyentes|evangelicos|hermanos)", "solo (visita|atiende|sirve) a (los|las) (cristianos|creyentes|evangelicos)"], anula: "todas" },
                { id: "aprovecha", texto: "El capellán sirve sin aprovecharse de la debilidad, del miedo ni del dolor de la persona.", formas: ["se aprovecha de su debilidad", "aprovech* de su debilidad", "aprovech* su debilidad", "aprovech* (el|su) (miedo|dolor)"], anula: "respeto" },
              ],
              modelo: "Le respondo que el capellán sirve a personas de todas las creencias, y también a las que no creen. A todas las sirve con el amor de Cristo, con respeto y sin aprovecharse de su debilidad, como Pablo en Atenas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. El llamado y la formación del capellán
    "capellania-1-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Basta con tener buen corazón para ser capellán?", reverso: "No: hace falta un llamado de Dios, el respaldo de la iglesia y una buena preparación.", apoyo: "Para ser capellán no basta con tener buen corazón" },
              { frente: "En Hechos 13, ¿quién llamó a Bernabé y a Saulo, y quién los envió?", reverso: "Los llamó el Espíritu Santo, y la iglesia los apartó y los envió.", apoyo: "El Espíritu Santo llamó a Bernabé y a Saulo, y la iglesia los apartó y los envió" },
              { frente: "¿Qué es el aval de la iglesia?", reverso: "Una carta que confirma que es un ministro en buen orden y que la iglesia lo envía.", apoyo: "una carta que confirma que es un ministro en buen orden y que la iglesia lo envía" },
              { frente: "¿Por qué cuenta tanto el testimonio del capellán?", reverso: "Porque en una institución todos lo miran.", apoyo: "En una institución, todos miran al capellán" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pasa si el capellán no tiene el respaldo de su iglesia?", reverso: "Sirve solo.", apoyo: "Sin ese respaldo, el capellán sirve solo" },
              { frente: "Según 2 Timoteo 2:15, ¿es la preparación parte del llamado?", reverso: "Sí: el obrero se prepara con diligencia para presentarse aprobado ante Dios.", apoyo: "La preparación también es parte del llamado" },
              { frente: "¿Qué necesitan los dos, el capellán voluntario y el profesional?", reverso: "El llamado, el aval de su iglesia y un buen testimonio.", apoyo: "Los dos: necesitan el llamado, el aval de su iglesia y un buen testimonio" },
              { frente: "¿Dónde se confirma el llamado, y cómo se prepara?", reverso: "Se confirma en la iglesia y se prepara con diligencia.", apoyo: "El llamado se confirma en la iglesia y se prepara con diligencia" },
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
            consigna: "Completa qué hace Dios y qué hace la iglesia, según Hechos 13.",
            texto: "El [[llamado]] es de Dios, y la iglesia lo [[confirma]] y lo [[envía]].",
            distractores: ["título", "inventa", "detiene"],
            errores: {
              "título": "Lo que viene de Dios es el llamado; la iglesia lo confirma.",
              inventa: "El llamado es de Dios: la iglesia no lo inventa, lo confirma.",
              detiene: "La iglesia confirma el llamado y envía al capellán, como hizo con Bernabé y Saulo.",
            },
            apoyo: "El llamado es de Dios, y la iglesia lo confirma y envía",
            ref: "Hechos 13:2-3",
            explica: "El Espíritu Santo dijo: «Apartadme a Bernabé y a Saulo para la obra a que los he llamado», y la iglesia, después de ayunar y orar, les impuso las manos y los despidió. El llamado es de Dios, y la iglesia lo confirma y envía.",
          },
          {
            consigna: "Completa qué documento de la iglesia piden muchas instituciones.",
            texto: "Muchas instituciones piden el [[aval]] de la iglesia: una [[carta]] que confirma que el capellán es un [[ministro]] en buen orden y que la iglesia lo envía.",
            distractores: ["dinero", "foto", "paciente"],
            errores: {
              dinero: "Lo que piden muchas instituciones es el aval de la iglesia.",
              foto: "El aval es una carta que confirma que es un ministro en buen orden.",
              paciente: "La carta confirma que el capellán es un ministro en buen orden y que la iglesia lo envía.",
            },
            apoyo: "Muchas instituciones piden que el capellán tenga el aval de su iglesia o de su organización religiosa",
            explica: "El aval es una carta que confirma que el capellán es un ministro en buen orden y que la iglesia lo envía. Sin ese respaldo, el capellán sirve solo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es del capellán voluntario o del profesional? Lleva cada frase a su grupo.",
            grupos: ["Capellán voluntario", "Capellán profesional"],
            frases: [
              { texto: "Sirve algunas horas", grupo: 0 },
              { texto: "Tiene la capacitación que le da la institución", grupo: 0 },
              { texto: "Suele visitar a los que lo piden", grupo: 0 },
              { texto: "Trabaja como parte del equipo", grupo: 1 },
              { texto: "Tiene una formación larga y supervisada", grupo: 1 },
              { texto: "Atiende las crisis y asesora al personal", grupo: 1 },
              { texto: "Coordina a los voluntarios", grupo: 1 },
            ],
            apoyo: "El voluntario: sirve algunas horas, con la capacitación de la institución",
            explica: "El voluntario sirve algunas horas, con la capacitación de la institución, y suele visitar a los que lo piden. El profesional trabaja como parte del equipo, con una formación larga y supervisada: atiende las crisis, asesora al personal y coordina a los voluntarios.",
          },
          {
            consigna: "¿Se le pide al voluntario o es para la certificación de la APC? Lleva cada frase a su grupo.",
            grupos: ["Al capellán voluntario", "Para la certificación de la APC"],
            frases: [
              { texto: "La capacitación que pide cada hospital o cárcel", grupo: 0 },
              { texto: "Una revisión de antecedentes", grupo: 0 },
              { texto: "Una maestría", grupo: 1 },
              { texto: "Cuatro unidades de educación pastoral clínica", grupo: 1 },
              { texto: "2,000 horas de experiencia como capellán", grupo: 1 },
            ],
            apoyo: "Los capellanes voluntarios reciben la capacitación que pide cada hospital o cárcel, y pasan una revisión de antecedentes",
            explica: "A los voluntarios se les pide la capacitación de cada hospital o cárcel y una revisión de antecedentes. Para la certificación profesional de la APC se pide una maestría, cuatro unidades de educación pastoral clínica, el aval de su grupo de fe y 2,000 horas de experiencia.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la formación del capellán: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La educación pastoral clínica une la práctica en un hospital con la reflexión supervisada.", verdad: true, explica: "Muchos capellanes se forman con la educación pastoral clínica (CPE), que une la práctica en un hospital con la reflexión supervisada.", apoyo: "Muchos capellanes se forman con la educación pastoral clínica (CPE), que une la práctica en un hospital con la reflexión supervisada" },
              { texto: "Para la certificación de la APC bastan dos unidades de educación pastoral clínica.", verdad: false, explica: "Para la certificación profesional de la APC se piden cuatro unidades de educación pastoral clínica, además de una maestría, el aval de su grupo de fe y 2,000 horas de experiencia.", apoyo: "Para la certificación profesional de la Asociación de Capellanes Profesionales (APC) se pide una maestría, cuatro unidades de educación pastoral clínica, el aval de su grupo de fe y 2,000 horas de experiencia como capellán" },
              { texto: "Una vez que termina su formación, el capellán ya no necesita seguir aprendiendo.", verdad: false, explica: "En todos los casos, el capellán sigue aprendiendo: sobre el duelo, las crisis, las otras religiones y las normas de su institución.", apoyo: "En todos los casos, el capellán sigue aprendiendo: sobre el duelo, las crisis, las otras religiones y las normas de su institución" },
            ],
          },
          {
            consigna: "Sobre lo que piden las instituciones: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los capellanes voluntarios pasan una revisión de antecedentes.", verdad: true, explica: "Los voluntarios reciben la capacitación que pide cada hospital o cárcel, y pasan una revisión de antecedentes.", apoyo: "Los capellanes voluntarios reciben la capacitación que pide cada hospital o cárcel, y pasan una revisión de antecedentes" },
              { texto: "La certificación profesional de la APC pide 2,000 horas de experiencia como capellán.", verdad: true, explica: "Además de las 2,000 horas, pide una maestría, cuatro unidades de educación pastoral clínica y el aval de su grupo de fe.", apoyo: "Para la certificación profesional de la Asociación de Capellanes Profesionales (APC) se pide una maestría, cuatro unidades de educación pastoral clínica, el aval de su grupo de fe y 2,000 horas de experiencia como capellán" },
              { texto: "El capellán voluntario no necesita el aval de su iglesia; solo el profesional.", verdad: false, explica: "Los dos, el voluntario y el profesional, necesitan el llamado, el aval de su iglesia y un buen testimonio.", apoyo: "Los dos: necesitan el llamado, el aval de su iglesia y un buen testimonio" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, orar y confirmar el llamado con su pastor y con los líderes de la iglesia",
            situacion: "Sientes el llamado a servir como capellán voluntario en el hospital de tu ciudad, y quieres armar tu plan para prepararte.",
            escenas: [
              {
                id: "e1",
                narra: "Todavía no has hablado con nadie del llamado que sientes.",
                pregunta: "¿Cuál es tu primer paso?",
                opciones: [
                  { texto: "Orar y confirmar el llamado con tu pastor y los líderes de la iglesia.", valor: 2, explica: "El llamado es de Dios, y la iglesia lo confirma y envía: el primer paso es orar y confirmarlo con el pastor y los líderes.", siguiente: "e2" },
                  { texto: "Ir mañana mismo al hospital y visitar a los pacientes por tu propia cuenta.", valor: 0, explica: "Sin el respaldo de la iglesia, el capellán sirve solo; y el hospital pide su capacitación y una revisión de antecedentes.", siguiente: "e1b" },
                  { texto: "Inscribirte de una vez en una maestría, sin hablar con nadie.", valor: 1, explica: "Prepararse es parte del llamado, pero primero se confirma el llamado con el pastor y los líderes de la iglesia.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "En el hospital te dicen que no puedes visitar pacientes si no entras por su programa de voluntarios.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vuelves a tu iglesia y confirmas el llamado con tu pastor.", valor: 2, explica: "El llamado se confirma en la iglesia y se prepara con diligencia.", siguiente: "e2" },
                  { texto: "Buscas la manera de entrar igual, aunque el hospital no te deje.", valor: 0, explica: "En una institución todos miran al capellán: el que busca atajos pierde su buen testimonio.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Tu pastor confirma tu llamado. En el hospital te piden una carta de tu iglesia.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Pides a tu iglesia la carta de aval.", valor: 2, explica: "Muchas instituciones piden el aval de la iglesia: una carta que confirma que es un ministro en buen orden y que la iglesia lo envía." },
                  { texto: "Escribes tú mismo una carta que diga que eres ministro.", valor: 0, explica: "El aval lo da la iglesia: confirma que es un ministro en buen orden y que la iglesia lo envía." },
                  { texto: "Le dices al hospital que en tu caso esa carta no hace falta.", valor: 0, explica: "Sin ese respaldo, el capellán sirve solo." },
                ],
              },
              {
                id: "e3",
                narra: "Ya tienes el aval. El hospital te pide hacer su capacitación y una revisión de antecedentes.",
                pregunta: "¿Cómo sigues?",
                opciones: [
                  { texto: "Haces las dos y empiezas con pocas horas, junto a un capellán con experiencia.", valor: 2, explica: "Se hace la capacitación y la revisión de antecedentes, y se empieza con pocas horas, acompañado por un capellán con experiencia." },
                  { texto: "Pides empezar ya mismo, y dejas la capacitación y la revisión para más adelante.", valor: 0, explica: "Los capellanes voluntarios reciben la capacitación que pide cada hospital y pasan una revisión de antecedentes antes de servir." },
                  { texto: "Haces las dos, pero empiezas solo y con muchas horas cada semana.", valor: 1, explica: "La capacitación está bien, pero conviene empezar con pocas horas, acompañado por un capellán con experiencia." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 6, empezar con pocas horas, acompañada por un capellán con experiencia, y evaluar con su pastor",
            situacion: "Javier, un hermano de tu iglesia, siente el llamado a ser capellán voluntario en la cárcel del condado, y te pide ayuda con su plan.",
            escenas: [
              {
                id: "e1",
                narra: "Javier te dice: Ya oré, y creo que Dios me llama. ¿Qué hago ahora?",
                pregunta: "¿Qué le aconsejas primero?",
                opciones: [
                  { texto: "Que confirme el llamado con su pastor y con los líderes de la iglesia.", valor: 2, explica: "El llamado es de Dios, y la iglesia lo confirma y envía.", siguiente: "e2" },
                  { texto: "Que no le diga nada a la iglesia, porque el llamado es algo solo suyo y de Dios.", valor: 0, explica: "El llamado se confirma en la iglesia: sin su respaldo, el capellán sirve solo.", siguiente: "e1b" },
                  { texto: "Que empiece a estudiar, y que hable con su pastor más adelante.", valor: 1, explica: "Prepararse es parte del llamado, pero primero se confirma con el pastor y con los líderes de la iglesia.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Un mes después, Javier te cuenta que en la cárcel le pidieron el aval de su iglesia.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que hable con su pastor, confirme el llamado y pida la carta de aval.", valor: 2, explica: "El llamado se confirma en la iglesia, y muchas instituciones piden el aval de su iglesia.", siguiente: "e3" },
                  { texto: "Que busque otra cárcel donde no le pidan ninguna carta ni nada de la iglesia.", valor: 0, explica: "Sin el respaldo de su iglesia, el capellán sirve solo.", siguiente: "e3" },
                ],
              },
              {
                id: "e2",
                narra: "El pastor confirma su llamado. Javier quiere saber qué formación le pedirán.",
                pregunta: "¿Qué le aconsejas?",
                opciones: [
                  { texto: "Que pida información al departamento de capellanía de la cárcel.", valor: 2, explica: "Se pide información al departamento de capellanía sobre su programa de voluntarios, y cada institución da su capacitación." },
                  { texto: "Que no se prepare, porque con buen corazón basta para servir en la cárcel.", valor: 0, explica: "Para ser capellán no basta con tener buen corazón: hace falta también una buena preparación." },
                  { texto: "Que lea mucho por su cuenta, sin preguntarle nada a la cárcel.", valor: 1, explica: "Leer ayuda, pero cada cárcel pide su propia capacitación: conviene preguntar al departamento de capellanía." },
                ],
              },
              {
                id: "e3",
                narra: "Javier terminó la capacitación y pasó la revisión de antecedentes.",
                pregunta: "¿Cómo le aconsejas empezar?",
                opciones: [
                  { texto: "Con pocas horas, junto a un capellán experimentado, y evaluando con su pastor.", valor: 2, explica: "Se empieza con pocas horas, acompañado por un capellán con experiencia, y se evalúa con el pastor." },
                  { texto: "Solo y con muchas horas desde el primer día, para aprender todo más rápido.", valor: 0, explica: "Conviene empezar con pocas horas, acompañado por un capellán con experiencia, y evaluar con el pastor." },
                  { texto: "Con pocas horas, pero sin contarle nunca a su pastor cómo le va con los presos.", valor: 1, explica: "Empezar con pocas horas está bien, pero también se evalúa con el pastor." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El llamado es de Dios, y la iglesia lo confirma y envía",
            ref: "Hechos 13:2-3",
            clave: {
              id: "pr-capellania-1-4-a6-1",
              tipo: "corta",
              pregunta: "¿Qué papel tienen Dios y la iglesia en el llamado del capellán?",
              ideas: [
                { id: "dios", peso: 40, texto: "El llamado es de Dios, como cuando el Espíritu Santo llamó a Bernabé y a Saulo.", formas: ["llamado (es|viene) de dios", "llamado de dios", "dios (llama|llamo)", "dios (lo|nos|los) llama", "dios es quien llama", "espiritu santo", "bernabe", "saulo"] },
                { id: "confirma", peso: 40, texto: "La iglesia confirma el llamado y envía al capellán.", formas: ["confirm*", "iglesia (lo|los) envia", "iglesia envia", "(lo|los) envia", "(lo|los) aparta", "aparto", "impus* las manos", "despid*"] },
                { id: "aval", peso: 20, texto: "Muchas instituciones piden el aval de la iglesia; sin ese respaldo, el capellán sirve solo.", formas: ["aval", "carta", "respaldo", "sirve solo", "servir solo", "serviria solo", "estaria solo", "queda solo", "quedaria solo", "buen orden"] },
              ],
              modelo: "El llamado es de Dios: el Espíritu Santo llamó a Bernabé y a Saulo. La iglesia confirma ese llamado y envía al capellán, y le da su aval, porque sin ese respaldo el capellán sirve solo.",
            },
          },
          {
            apoyo: "Para ser capellán no basta con tener buen corazón",
            ref: "Hechos 13:2-3",
            clave: {
              id: "pr-capellania-1-4-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice: Tengo buen corazón; no necesito que mi iglesia me envíe para ser capellán. ¿Qué le respondes?",
              ideas: [
                { id: "basta", peso: 30, negativa: true, texto: "No basta con tener buen corazón.", formas: ["no basta", "no es suficiente", "no alcanza", "no es solo", "no solo", "mas que (buen|un) corazon"] },
                { id: "llamado", peso: 35, texto: "Hace falta un llamado de Dios, y la iglesia lo confirma y lo envía.", formas: ["llamado de dios", "dios (lo|te|nos) llama", "dios (llama|llamo)", "llamado (es|viene) de dios", "confirm*", "espiritu santo"] },
                { id: "aval", peso: 35, texto: "Las instituciones piden el aval de su iglesia: sin ese respaldo, el capellán sirve solo.", formas: ["aval", "carta", "respaldo", "sirve solo", "servir solo", "serviria solo", "estaria solo", "queda solo", "quedaria solo", "sirviendo solo"] },
              ],
              modelo: "Le respondo que no basta con tener buen corazón. Hace falta un llamado de Dios, que la iglesia confirma y envía. Además, muchas instituciones piden el aval de su iglesia, y sin ese respaldo el capellán sirve solo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. La visita del capellán paso a paso
    "capellania-1-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuál es la regla de oro de la visita, según Santiago?", reverso: "Ser pronto para oír, tardo para hablar y tardo para airarse.", apoyo: "La regla de oro de la visita es de Santiago" },
              { frente: "¿Qué hace el capellán para prepararse antes de entrar?", reverso: "Ora, revisa la información que da la institución y se lava las manos.", apoyo: "Prepararse: orar, revisar la información que da la institución y lavarse las manos" },
              { frente: "¿Cómo entra el capellán a ver a la persona?", reverso: "Toca la puerta, dice su nombre y su función, y pregunta si es un buen momento.", apoyo: "Entrar: tocar la puerta, presentarse por su nombre y su función, y preguntar si es un buen momento" },
              { frente: "Si al llegar el paciente duerme o tiene visitas, ¿qué hace el capellán?", reverso: "Vuelve más tarde.", apoyo: "Si al llegar ve que el paciente duerme, recibe un tratamiento o tiene visitas, el capellán vuelve más tarde" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuánto puede durar una visita del capellán?", reverso: "Diez minutos o una hora.", apoyo: "Una visita del capellán puede durar diez minutos o una hora" },
              { frente: "¿Cómo debe sentirse la persona durante la visita?", reverso: "Respetada, escuchada y acompañada.", apoyo: "En ese tiempo, la persona debe sentirse respetada, escuchada y acompañada" },
              { frente: "¿Qué hace el capellán si hay una señal de aislamiento en la puerta?", reverso: "Sigue las indicaciones del personal antes de entrar.", apoyo: "si hay una señal de aislamiento en la puerta, sigue las indicaciones del personal antes de entrar" },
              { frente: "¿Qué pide Hebreos 13:3 sobre los presos?", reverso: "Acordarse de ellos como si estuviéramos presos con ellos.", apoyo: "Hebreos pide acordarse del preso como si estuviéramos con él" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos de una visita de capellanía, del primero al último.",
            pasos: [
              "Prepararse: orar, revisar la información y lavarse las manos",
              "Entrar: tocar, presentarse y preguntar si es un buen momento",
              "Escuchar: dejar que la persona cuente lo que vive",
              "Conocer sus necesidades espirituales",
              "Ofrecer una oración, una lectura o avisar a su pastor",
              "Cerrar y registrar según las reglas de la institución",
            ],
            apoyo: "La visita del capellán sigue un camino",
            explica: "La visita sigue un camino: prepararse, entrar con respeto, escuchar, conocer las necesidades espirituales de la persona, ofrecer sin imponer, cerrar y registrar según las reglas de la institución.",
          },
          {
            consigna: "Una enfermera te pide visitar a don Pedro, que está muy triste desde que lo internaron. Ordena tu visita, del primer paso al último.",
            pasos: [
              "Orar en el pasillo, leer la lista y lavarte las manos",
              "Tocar la puerta, decir tu nombre y preguntar si puedes pasar",
              "Dejar que don Pedro cuente lo que está viviendo",
              "Preguntarle qué le ha dado fuerza en otros momentos difíciles",
              "Ofrecerle una oración o la lectura de un salmo",
              "Despedirte, lavarte las manos y anotar lo que pide el hospital",
            ],
            apoyo: "Paso 1, prepararse: orar en el pasillo, leer lo que dice la lista y lavarse las manos",
            explica: "Primero te preparas; después entras con respeto, escuchas, preguntas por sus necesidades espirituales, ofreces una oración o una lectura según lo que él quiera, y al final cierras y registras según las reglas del hospital.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une lo que quieres conocer de la persona con la pregunta que te ayuda.",
            pares: [
              ["En qué se apoya cuando la vida se pone dura", "¿Qué le ha dado fuerza en los momentos difíciles de su vida?"],
              ["Si Dios cuenta para él en este momento", "¿La fe es importante para usted en este momento?"],
              ["Si tiene hermanos o un grupo que lo sostengan", "¿Tiene una iglesia o una comunidad que lo acompañe?"],
              ["Qué le quita la paz", "¿Hay algo que le preocupe y de lo que quiera hablar?"],
              ["Qué espera de tu visita", "¿Cómo le gustaría que lo acompañe hoy?"],
            ],
            apoyo: "Conocer sus necesidades espirituales: qué le da fuerza, si tiene una fe o una comunidad, y qué le gustaría recibir del capellán",
            explica: "Para conocer sus necesidades espirituales, el capellán pregunta con respeto qué le da fuerza, si la fe le importa, si tiene una iglesia o una comunidad, qué le preocupa y qué le gustaría recibir del capellán.",
          },
          {
            consigna: "Une cada pregunta con lo que te ayuda a descubrir de la persona.",
            pares: [
              ["¿Qué le ha dado fuerza en los momentos difíciles?", "En qué se apoya cuando sufre"],
              ["¿La fe es importante para usted ahora?", "Si la fe cuenta para él en este momento"],
              ["¿Tiene una iglesia que lo acompañe?", "Si tiene una comunidad que lo sostiene"],
              ["¿Hay algo que le preocupe?", "Lo que le pesa y quiere conversar"],
              ["¿Cómo le gustaría que lo acompañe?", "Qué quiere recibir del capellán"],
            ],
            apoyo: "¿Cómo le gustaría que lo acompañe hoy?",
            explica: "Cada pregunta ayuda a conocer una necesidad espiritual: lo que le da fuerza, si la fe le importa, si tiene una comunidad, lo que le preocupa y lo que le gustaría recibir del capellán.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "En el hospital, un paciente te dice: No sé si creo en algo, capellán. Pero esta noche tengo mucho miedo.",
            pregunta: "¿Qué le preguntas?",
            opciones: [
              { texto: "¿Qué le ha dado fuerza en los momentos difíciles de su vida?", bien: true, explica: "Es una de las preguntas que ayudan: conocer qué le da fuerza a la persona, crea o no." },
              { texto: "¿Por qué no cree en Dios, si ya está tan enfermo y tiene tanto miedo?", explica: "Esa pregunta no respeta a la persona: el capellán pregunta con respeto por sus necesidades espirituales." },
              { texto: "¿Quiere aceptar a Cristo ahora mismo, antes de que sea tarde?", explica: "El capellán ofrece sin imponer, según lo que la persona quiera, y no usa su miedo." },
              { texto: "¿Ya le preguntó al médico si se va a curar pronto?", explica: "Esa pregunta no ayuda a conocer sus necesidades espirituales: qué le da fuerza, si tiene una fe o una comunidad." },
            ],
            apoyo: "¿Qué le ha dado fuerza en los momentos difíciles de su vida?",
            explica: "Para conocer sus necesidades espirituales, el capellán pregunta con respeto qué le da fuerza, si tiene una fe o una comunidad y qué le gustaría recibir.",
          },
          {
            caso: "En un centro de cuidado de ancianos, una señora te dice: Mi familia ya casi no viene, y mi iglesia me queda muy lejos.",
            pregunta: "¿Qué pregunta te ayuda a conocer su necesidad espiritual?",
            opciones: [
              { texto: "¿Tiene una iglesia o una comunidad que la acompañe?", bien: true, explica: "Es una de las preguntas que ayudan: saber si tiene una fe o una comunidad que la acompañe." },
              { texto: "¿Por qué su familia ya no la visita? ¿Qué pasó con ellos?", explica: "El capellán pregunta con respeto por sus necesidades espirituales, no por los asuntos de su familia." },
              { texto: "¿Quiere cambiarse a mi iglesia, que queda más cerca de aquí?", explica: "El capellán ofrece avisar a su propio pastor, según lo que la persona quiera; no la lleva a su iglesia." },
              { texto: "¿Cuánto tiempo más piensa quedarse en este lugar?", explica: "Esa pregunta no ayuda a conocer sus necesidades espirituales." },
            ],
            apoyo: "¿Tiene una iglesia o una comunidad que lo acompañe?",
            explica: "Las preguntas que ayudan buscan conocer sus necesidades espirituales: qué le da fuerza, si la fe es importante, si tiene una iglesia o una comunidad, qué le preocupa y cómo le gustaría que la acompañen.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 0,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Si al llegar ve que el paciente duerme, recibe un tratamiento o tiene visitas, el capellán vuelve más tarde",
            situacion: "Sirves como capellán voluntario en un hospital. En tu lista tienes a varios pacientes que pidieron una visita.",
            escenas: [
              {
                id: "e1",
                narra: "Antes de empezar, estás en el pasillo con tu lista.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Oras, revisas la información que te dio el hospital y te lavas las manos.", valor: 2, explica: "Prepararse es orar, revisar la información que da la institución y lavarse las manos.", siguiente: "e2" },
                  { texto: "Entras directo a la primera habitación de la lista, para no perder tiempo.", valor: 0, explica: "Antes de entrar, el capellán se prepara: ora, revisa la información y se lava las manos.", siguiente: "e2" },
                  { texto: "Oras un momento y entras, sin revisar la información de la lista.", valor: 1, explica: "Orar está bien, pero prepararse también es revisar la información que da la institución y lavarse las manos.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En la primera habitación, el paciente está dormido.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vuelves más tarde y pasas a la siguiente habitación.", valor: 2, explica: "Si el paciente duerme, recibe un tratamiento o tiene visitas, el capellán vuelve más tarde.", siguiente: "e3" },
                  { texto: "Lo despiertas con cuidado, porque está en tu lista de visitas del día.", valor: 0, explica: "Si el paciente duerme, el capellán vuelve más tarde.", siguiente: "e2b" },
                  { texto: "Te sientas a su lado y esperas a que se despierte solo.", valor: 1, explica: "Quedarse a esperar no es lo mejor: si el paciente duerme, el capellán vuelve más tarde.", siguiente: "e3" },
                ],
              },
              {
                id: "e2b",
                narra: "El paciente se despierta sobresaltado y te dice que estaba descansando.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te disculpas y le dices que volverás más tarde.", valor: 2, explica: "La persona debe sentirse respetada: si duerme o descansa, el capellán vuelve más tarde.", siguiente: "e3" },
                  { texto: "Aprovechas que ya se despertó y empiezas la visita igual.", valor: 0, explica: "En la visita, la persona debe sentirse respetada, escuchada y acompañada.", siguiente: "e3" },
                ],
              },
              {
                id: "e3",
                narra: "En la siguiente habitación, la paciente está despierta y sola. Tocas la puerta.",
                pregunta: "¿Cómo entras?",
                opciones: [
                  { texto: "Dices tu nombre y tu función, y preguntas si es un buen momento.", valor: 2, explica: "Entrar es tocar la puerta, presentarse por su nombre y su función, y preguntar si es un buen momento." },
                  { texto: "Entras y empiezas a orar por ella en voz alta, sin presentarte antes.", valor: 0, explica: "Primero se presenta y pregunta si es un buen momento; la oración se ofrece, según lo que la persona quiera." },
                  { texto: "Entras, te sientas y después le dices quién eres.", valor: 1, explica: "Presentarse está bien, pero antes de pasar se pregunta si es un buen momento." },
                ],
              },
            ],
          },
          {
            apoyo: "Y si hay una señal de aislamiento en la puerta, sigue las indicaciones del personal antes de entrar",
            situacion: "Sirves como capellán voluntario en un hospital. La enfermera te pide visitar a don Alberto, que pidió hablar con un capellán.",
            escenas: [
              {
                id: "e1",
                narra: "Llegas a la puerta de don Alberto y ves una señal de aislamiento.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Sigues las indicaciones del personal antes de entrar.", valor: 2, explica: "Si hay una señal de aislamiento en la puerta, el capellán sigue las indicaciones del personal antes de entrar.", siguiente: "e2" },
                  { texto: "Entras igual, porque fue don Alberto quien pidió tu visita.", valor: 0, explica: "Con una señal de aislamiento, primero se siguen las indicaciones del personal.", siguiente: "e1b" },
                  { texto: "Le preguntas desde la puerta si puedes pasar a verlo.", valor: 1, explica: "Pedir permiso está bien, pero con una señal de aislamiento primero se siguen las indicaciones del personal.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Una enfermera te detiene: Antes de entrar, tiene que seguir las indicaciones.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pides disculpas y sigues sus indicaciones antes de entrar.", valor: 2, explica: "El capellán sigue las indicaciones del personal antes de entrar.", siguiente: "e2" },
                  { texto: "Le dices que eres el capellán y que esas reglas no son para ti.", valor: 0, explica: "Las indicaciones del personal también son para el capellán.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya preparado, entras. Don Alberto tiene a su hija de visita.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Saludas con amabilidad y le dices que volverás más tarde.", valor: 2, explica: "Si el paciente tiene visitas, el capellán vuelve más tarde." },
                  { texto: "Le pides a la hija que salga, porque tú vienes a orar con él.", valor: 0, explica: "Si tiene visitas, el capellán vuelve más tarde; no hace salir a la familia." },
                  { texto: "Te quedas y empiezas la visita delante de su hija.", valor: 1, explica: "No es lo peor, pero si el paciente tiene visitas, el capellán vuelve más tarde." },
                ],
              },
              {
                id: "e3",
                narra: "Más tarde vuelves. Don Alberto está solo y te cuenta que tiene miedo de la operación.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo escuchas y le preguntas cómo le gustaría que lo acompañes hoy.", valor: 2, explica: "Escuchar y preguntar qué le gustaría recibir del capellán ayuda a conocer sus necesidades espirituales." },
                  { texto: "Le aseguras que la operación saldrá bien y cambias enseguida de tema.", valor: 0, explica: "La regla de oro es ser pronto para oír y tardo para hablar: primero se deja que la persona cuente lo que vive." },
                  { texto: "Le lees un salmo enseguida, sin preguntarle qué prefiere.", valor: 1, explica: "Una lectura es buena, pero se ofrece según lo que la persona quiera." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre cómo se cierra y se registra una visita tiene un error. Tócala.",
            frases: [
              "Al cerrar, el capellán se despide y dice si va a volver.",
              "Antes de salir, se lava las manos otra vez.",
              "En el registro anota todo lo que la persona le contó, con detalle.",
              "Si algo le preocupa, avisa al personal.",
            ],
            malo: 2,
            correccion: "En el registro anota solo lo que pide la institución.",
            apoyo: "Registrar: anotar solo lo que pide la institución, y avisar al personal si algo le preocupa",
            explica: "Al registrar, el capellán anota solo lo que pide la institución, y avisa al personal si algo le preocupa.",
          },
          {
            consigna: "Una de estas frases sobre cómo cerró el capellán su visita a don Tomás tiene un error. Tócala.",
            frases: [
              "Le dijo a don Tomás que volvería el jueves.",
              "Se lavó las manos al salir de la habitación.",
              "Anotó solo lo que pide el hospital.",
              "Como don Tomás estaba muy angustiado, no se lo dijo a nadie.",
            ],
            malo: 3,
            correccion: "Como don Tomás estaba muy angustiado, se lo contó a la enfermera.",
            apoyo: "Paso 6, cerrar y registrar: despedirse, lavarse las manos, anotar lo que pide el hospital y contarle a la enfermera que doña Rosa está muy angustiada",
            explica: "Al cerrar y registrar, el capellán avisa al personal si algo le preocupa, como contó a la enfermera que doña Rosa estaba muy angustiada.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Cerrar: despedirse, decir si va a volver y lavarse las manos otra vez",
            clave: {
              id: "pr-capellania-1-5-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se cierra y se registra una visita de capellanía?",
              ideas: [
                { id: "cerrar", peso: 35, texto: "Se despide, dice si va a volver y se lava las manos otra vez.", formas: ["(despide|despido|despedirse|despedirme|despedir|despidio|despedi|despedida)", "si va a volver", "si (voy|vuelve|volvera|volvere) a", "cuando (vuelve|volvera|volvere|regresa)", "lav* las manos", "las manos"] },
                { id: "anotar", peso: 35, texto: "Anota solo lo que pide la institución.", formas: ["solo lo que pide*", "lo que pide (la|el)", "lo que piden", "anot* lo que", "anot* solo", "registr* lo que", "registr* solo"] },
                { id: "avisar", peso: 30, texto: "Avisa al personal si algo le preocupa.", formas: ["avis* al (personal|medico|equipo)", "avis* a la (enfermera|enfermeria)", "avis* a los (enfermeros|medicos)", "(cuenta|cuento|conto|dice|digo) a la enfermera", "(cuenta|cuento|dice|digo) al personal", "le preocupa", "si algo preocupa"] },
              ],
              errores: [
                { id: "todo", texto: "El capellán anota solo lo que pide la institución, no todo lo que le contaron.", formas: ["anot* todo", "registr* todo", "escrib* todo"], anula: "anotar" },
              ],
              modelo: "Al cerrar, el capellán se despide, dice si va a volver y se lava las manos otra vez. Después registra: anota solo lo que pide la institución, y avisa al personal si algo le preocupa.",
            },
          },
          {
            apoyo: "Registrar: anotar solo lo que pide la institución, y avisar al personal si algo le preocupa",
            clave: {
              id: "pr-capellania-1-5-a7-2",
              tipo: "corta",
              pregunta: "Acabas de visitar a un paciente que está muy angustiado. ¿Qué haces al terminar la visita?",
              ideas: [
                { id: "cerrar", peso: 35, texto: "Me despido, le digo si voy a volver y me lavo las manos otra vez.", formas: ["(despide|despido|despedirse|despedirme|despedir|despidio|despedi|despedida)", "si (voy|vuelvo|volvere|va) a volver", "si (voy|vuelvo|volvere|regreso)", "cuando (vuelvo|volvere|regreso|regresare)", "lav* las manos", "las manos"] },
                { id: "anotar", peso: 35, texto: "Anoto solo lo que pide el hospital.", formas: ["solo lo que pide*", "lo que pide (la|el)", "lo que piden", "anot* lo que", "anot* solo", "registr* lo que", "registr* solo"] },
                { id: "avisar", peso: 30, texto: "Le cuento a la enfermera que el paciente está muy angustiado.", formas: ["avis* al (personal|medico|equipo)", "avis* a la (enfermera|enfermeria)", "avis* a los (enfermeros|medicos)", "(cuento|cuenta|digo|dice|aviso) a la enfermera", "(cuento|digo|aviso) al personal", "le (cuento|digo|aviso) a"] },
              ],
              errores: [
                { id: "todo", texto: "El capellán anota solo lo que pide la institución, no todo lo que le contaron.", formas: ["anot* todo", "registr* todo", "escrib* todo"], anula: "anotar" },
              ],
              modelo: "Me despido, le digo si voy a volver y me lavo las manos otra vez. Luego anoto solo lo que pide el hospital y le cuento a la enfermera que el paciente está muy angustiado.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. El capellán dentro de la institución
    "capellania-1-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué es el capellán dentro de la institución donde sirve?", reverso: "Un invitado en una casa ajena.", apoyo: "El capellán es un invitado en una casa ajena" },
              { frente: "¿Cómo se gana el capellán la confianza de todos?", reverso: "Sirviendo con humildad y con integridad.", apoyo: "Un buen capellán se gana la confianza de todos sirviendo con humildad y con integridad" },
              { frente: "¿Por qué los enemigos de Daniel no le hallaban falta?", reverso: "Porque él era fiel.", apoyo: "porque él era fiel, y ningún vicio ni falta fue hallado en él" },
              { frente: "¿En qué asuntos no se mete el capellán?", reverso: "En el tratamiento médico, las decisiones legales o la disciplina de la cárcel.", apoyo: "No se mete en lo que no le toca: el tratamiento médico, las decisiones legales o la disciplina de la cárcel" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué normas de la institución conoce y respeta el capellán?", reverso: "Los horarios, la seguridad, la privacidad y lo que puede llevar o no.", apoyo: "Conoce y respeta las normas: los horarios, la seguridad, la privacidad y lo que puede llevar o no" },
              { frente: "¿Por qué el capellán cuida también al personal?", reverso: "Porque las enfermeras, los guardias y los médicos también sufren.", apoyo: "Cuida también al personal: las enfermeras, los guardias y los médicos también sufren" },
              { frente: "¿Para quién trabaja el capellán, aunque nadie lo vea?", reverso: "Para el Señor, y no para los hombres.", apoyo: "Y el capellán trabaja para el Señor, aunque nadie lo vea" },
              { frente: "Si una norma le pidiera algo contra su conciencia, ¿qué hace el capellán?", reverso: "Lo habla con respeto con su supervisor y con su iglesia, sin desobedecer a escondidas.", apoyo: "Si una norma de la institución le pidiera algo contra su conciencia, el capellán lo habla con respeto con su supervisor y con su iglesia, en lugar de desobedecer a escondidas" },
              { frente: "¿Qué abre más puertas que el carisma?", reverso: "La integridad.", apoyo: "La integridad abre más puertas que el carisma" },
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
            consigna: "¿Este capellán se gana la confianza o la pierde? Lleva cada frase a su grupo.",
            grupos: ["Se gana la confianza", "Pierde la confianza"],
            frases: [
              { texto: "Cumple las normas aunque nadie lo vea", grupo: 0 },
              { texto: "Sirve a todos por igual", grupo: 0 },
              { texto: "Habla bien del personal", grupo: 0 },
              { texto: "Avisa cuando no puede venir", grupo: 0 },
              { texto: "Busca atajos", grupo: 1 },
              { texto: "Solo atiende a los de su iglesia", grupo: 1 },
              { texto: "Critica a la institución delante de los presos", grupo: 1 },
              { texto: "Falta sin avisar", grupo: 1 },
            ],
            apoyo: "Se la gana: cumple las normas aunque nadie lo vea. La pierde: busca atajos",
            explica: "Se gana la confianza el que cumple las normas aunque nadie lo vea, sirve a todos por igual, habla bien del personal y avisa cuando no puede venir. La pierde el que busca atajos, solo atiende a los de su iglesia, critica a la institución y falta sin avisar.",
          },
          {
            consigna: "¿Así trabaja el capellán dentro de la institución, o así no trabaja? Lleva cada frase a su grupo.",
            grupos: ["Así trabaja el capellán", "Así no trabaja el capellán"],
            frases: [
              { texto: "Respeta los horarios y la seguridad de la cárcel", grupo: 0 },
              { texto: "Avisa al personal lo que necesita saber", grupo: 0 },
              { texto: "Pide ayuda al personal cuando hace falta", grupo: 0 },
              { texto: "Cuida a los guardias y a las enfermeras", grupo: 0 },
              { texto: "Le dice al médico qué tratamiento debe dar", grupo: 1 },
              { texto: "Se mete en las decisiones legales de un preso", grupo: 1 },
              { texto: "Decide cómo disciplinar a un preso", grupo: 1 },
              { texto: "Entra objetos que la cárcel no permite", grupo: 1 },
            ],
            apoyo: "Trabaja en equipo con el personal: avisa lo que necesitan saber y pide ayuda cuando hace falta",
            explica: "El capellán respeta las normas, trabaja en equipo con el personal y cuida también al personal; no se mete en lo que no le toca: el tratamiento médico, las decisiones legales o la disciplina de la cárcel.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Daniel servía en la corte de un rey extranjero. ¿Por qué sus enemigos no le hallaban falta? Toca las palabras que lo dicen.",
            texto: "no podían hallar ocasión alguna o falta, porque [[él era fiel]], y ningún vicio ni falta fue hallado en él",
            apoyo: "Daniel servía en la corte de un rey extranjero",
            ref: "Daniel 6:4",
            explica: "Daniel sirvió con tanta fidelidad que sus enemigos «no podían hallar ocasión alguna o falta, porque él era fiel». Así sirve el capellán en una casa ajena.",
          },
          {
            consigna: "Pablo pide una actitud ante las autoridades. ¿A qué deben estar dispuestos los creyentes? Toca las palabras que lo dicen.",
            texto: "que se sujeten a los gobernantes y autoridades, que obedezcan, que estén dispuestos [[a toda buena obra]]",
            apoyo: "Pablo pide sujetarse a las autoridades, estar dispuestos a toda buena obra y ser mansos con todos",
            ref: "Tito 3:1",
            explica: "Pablo pide «que se sujeten a los gobernantes y autoridades, que obedezcan, que estén dispuestos a toda buena obra». El capellán respeta las normas de la institución y está dispuesto a servir.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "En el hospital, una enfermera te dice: Hoy murió un paciente que cuidé durante semanas. No sé si puedo seguir con el turno.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Te detienes a escucharla un momento: el personal también sufre.", bien: true, explica: "El capellán cuida también al personal: las enfermeras, los guardias y los médicos también sufren." },
              { texto: "Le dices que tú solo atiendes a los pacientes y a sus familias, no a ella.", explica: "El capellán no atiende solo a los pacientes: cuida también al personal." },
              { texto: "Le recuerdas que es su trabajo y que tiene que acostumbrarse.", explica: "Las enfermeras también sufren, y el capellán las cuida." },
              { texto: "Le das un consejo rápido y sigues con tu lista de visitas.", explica: "Un consejo rápido no es cuidar: el capellán cuida también al personal, que también sufre." },
            ],
            apoyo: "Cuida también al personal: las enfermeras, los guardias y los médicos también sufren",
            explica: "El capellán cuida también al personal de la institución: las enfermeras, los guardias y los médicos también sufren.",
          },
          {
            caso: "En la cárcel, un guardia te dice: Capellán, usted viene por los presos, pero a nosotros también nos pesa lo que vemos aquí.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que también lo cuidas a él, y le preguntas cómo está.", bien: true, explica: "El capellán cuida también al personal: los guardias también sufren." },
              { texto: "Que tu trabajo es solo con los presos, y que hable con su jefe.", explica: "El capellán no sirve solo a los presos: cuida también al personal de la institución." },
              { texto: "Que tiene razón en quejarse, y criticas con él a la cárcel.", explica: "Criticar a la institución hace perder la confianza; el capellán habla bien del personal y lo cuida." },
              { texto: "Que hoy no tienes tiempo, y te vas sin escucharlo.", explica: "Los guardias también sufren: el capellán los cuida también a ellos." },
            ],
            apoyo: "las enfermeras, los guardias y los médicos también sufren",
            explica: "El capellán sirve a todos en la institución, y cuida también al personal: los guardias también sufren.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el cuidado del personal: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Las enfermeras, los guardias y los médicos también sufren.", verdad: true, explica: "Por eso el capellán cuida también al personal de la institución.", apoyo: "Cuida también al personal: las enfermeras, los guardias y los médicos también sufren" },
              { texto: "El capellán trabaja en equipo con el personal y le pide ayuda cuando hace falta.", verdad: true, explica: "Trabaja en equipo con el personal: avisa lo que necesitan saber y pide ayuda cuando hace falta.", apoyo: "Trabaja en equipo con el personal: avisa lo que necesitan saber y pide ayuda cuando hace falta" },
              { texto: "El capellán solo cuida a los pacientes y a los presos, no al personal.", verdad: false, explica: "El capellán cuida también al personal: las enfermeras, los guardias y los médicos también sufren.", apoyo: "cuida también al personal y no se mete en lo que no le toca" },
            ],
          },
          {
            consigna: "Sobre el capellán y el personal: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El capellán que habla bien del personal se gana la confianza.", verdad: true, explica: "Se gana la confianza el que habla bien del personal; la pierde el que critica a la institución.", apoyo: "Se la gana: habla bien del personal" },
              { texto: "Criticar a la institución delante de los presos ayuda a ganar su confianza.", verdad: false, explica: "El capellán que critica a la institución delante de los pacientes o de los presos pierde la confianza.", apoyo: "La pierde: critica a la institución delante de los pacientes o de los presos" },
              { texto: "Como el personal tiene mucho trabajo, el capellán nunca le avisa nada.", verdad: false, explica: "El capellán trabaja en equipo con el personal: avisa lo que necesitan saber.", apoyo: "Trabaja en equipo con el personal: avisa lo que necesitan saber y pide ayuda cuando hace falta" },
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
            apoyo: "Paso 3, ofrecerle el camino permitido: ayudarlo a escribir la carta y enviarla por el medio oficial",
            ref: "Tito 3:1-2",
            titulo: "Un sobre para la hija de Gabriel",
            relato: [
              "Sirves como capellán voluntario en la cárcel del condado. Gabriel, un preso al que visitas cada semana, te espera con un sobre en la mano.",
              "Te dice: Capellán, es una carta y un dibujo para mi hija. Lléveselos usted, sin pasarlos por la revisión; así le llegan más rápido.",
              "Sabes que en la cárcel todo lo que sale debe pasar por la revisión.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Lo escuchas y tratas de entender por qué te lo pide.", bien: true, explica: "El primer paso es escuchar al preso y entender por qué lo pide." },
                  { texto: "Le dices de inmediato que eso es un delito y que lo vas a reportar.", explica: "Antes de poner el límite, el capellán escucha al preso y trata de entender por qué lo pide." },
                  { texto: "Tomas el sobre sin decir nada, para no hacerlo sentir mal.", explica: "El capellán sigue las normas de la cárcel y no puede llevar nada a escondidas." },
                ],
                apoyo: "Paso 1, escuchar al preso y entender por qué lo pide",
                explica: "Ante una petición fuera de las normas, el capellán primero escucha y trata de entender por qué se lo piden.",
              },
              {
                tipo: "situacion",
                pregunta: "Gabriel extraña mucho a su hija. ¿Qué le dices sobre el sobre?",
                opciones: [
                  { texto: "Que sigues las normas de la cárcel y no puedes llevar nada a escondidas.", bien: true, explica: "El capellán le explica con amabilidad que sigue las normas de la cárcel y no puede llevar nada a escondidas." },
                  { texto: "Que esta vez sí lo llevas, porque es para una niña y nadie se va a enterar.", explica: "El capellán cumple las normas aunque nadie lo vea: no lleva nada a escondidas." },
                  { texto: "Que lo llevarás si te promete que no se lo contará a nadie.", explica: "El capellán que busca atajos pierde la confianza: sigue las normas de la cárcel." },
                ],
                apoyo: "Paso 2, explicarle con amabilidad que el capellán sigue las normas de la cárcel y no puede llevar nada a escondidas",
                explica: "El capellán le explica con amabilidad que sigue las normas de la cárcel y no puede llevar nada a escondidas.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué camino le ofreces?",
                opciones: [
                  { texto: "Ayudarlo a enviar la carta y el dibujo por el medio oficial.", bien: true, explica: "El capellán le ofrece el camino permitido: enviar la carta por el medio oficial." },
                  { texto: "Esconder el sobre entre tu Biblia y tus papeles, solo por esta vez.", explica: "El capellán no puede llevar nada a escondidas: le ofrece el camino permitido." },
                  { texto: "Ninguno: si no se puede, ya no hay nada más que hacer por él.", explica: "Hay un camino permitido: ayudarlo a escribir la carta y enviarla por el medio oficial." },
                ],
                apoyo: "Paso 3, ofrecerle el camino permitido: ayudarlo a escribir la carta y enviarla por el medio oficial",
                explica: "El capellán le ofrece el camino permitido: ayudarlo a escribir la carta y enviarla por el medio oficial.",
              },
              {
                tipo: "situacion",
                pregunta: "Gabriel se enoja e insiste: Pensé que usted era mi amigo. ¿Qué haces?",
                opciones: [
                  { texto: "Pones el límite con calma y sigues sirviéndole con el mismo amor.", bien: true, explica: "Si el preso insiste o lo presiona, el capellán pone el límite con calma y sigue sirviéndole con el mismo amor, sin rencor." },
                  { texto: "Cedes por esta vez, para no perder su amistad ni su confianza en ti.", explica: "Si el preso insiste o lo presiona, el capellán pone el límite con calma." },
                  { texto: "Dejas de visitarlo, porque te faltó al respeto delante de todos.", explica: "El capellán sigue sirviéndole con el mismo amor, sin rencor." },
                ],
                apoyo: "Paso 4, si el preso insiste o lo presiona, poner el límite con calma",
                explica: "Si el preso insiste o lo presiona, el capellán pone el límite con calma, y sigue sirviéndole con el mismo amor, sin rencor.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, contarle el caso a su supervisor de capellanía, para que sepa lo que pasó",
                clave: {
                  id: "pr-capellania-1-6-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué haces después de esa visita, y cómo sigues con Gabriel?",
                  ideas: [
                    { id: "supervisor", peso: 50, texto: "Le cuento el caso a mi supervisor de capellanía, para que sepa lo que pasó.", formas: ["supervisor*", "(cuento|conte|informo|aviso|avise|informe) a mi (jefe|encargado|coordinador)", "jefe de capellan*", "encargado de capellan*", "coordinador*"] },
                    { id: "amor", peso: 50, texto: "Sigo sirviéndole con el mismo amor, sin rencor.", formas: ["mismo amor", "sin rencor", "con amor", "sigo (sirviendo|visitando|sirviendole)", "seguir (sirviendo|visitando|sirviendole)", "no le guardo rencor", "no guardo rencor", "lo sigo visitando", "lo seguire visitando", "sigo (yendo|viniendo|visitandolo|atendiendolo)", "(lo|le) sigo (viendo|visitando|atendiendo|sirviendo)", "como siempre", "igual que antes"] },
                  ],
                  errores: [
                    { id: "dejar", texto: "El capellán sigue sirviéndole con el mismo amor, sin rencor: no deja de visitarlo.", formas: ["dej* de (visitarlo|visitar|verlo|atenderlo|servirle|servirlo|ir)", "no (lo|le) (visito|visitare|atiendo|atendere) mas", "ya no (lo|le) (visito|visitare|atiendo)"], anula: "amor" },
                  ],
                  modelo: "Le cuento el caso a mi supervisor de capellanía, para que sepa lo que pasó. Y sigo sirviéndole a Gabriel con el mismo amor, sin rencor, en las próximas visitas.",
                },
              },
            ],
          },
          {
            apoyo: "No se mete en lo que no le toca: el tratamiento médico, las decisiones legales o la disciplina de la cárcel",
            ref: "Colosenses 3:23",
            titulo: "Los dulces que pidió don Ramiro",
            relato: [
              "Sirves como capellán voluntario en un hospital. Don Ramiro, un paciente al que visitas desde hace días, te pide en voz baja un favor.",
              "Te dice: Capellán, tráigame mañana unos dulces de la calle. La comida de aquí no tiene sabor, y nadie se va a enterar.",
              "La enfermera te contó que el médico le dio una dieta especial, y que esa dieta es parte de su tratamiento.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Lo escuchas y tratas de entender qué le pasa.", bien: true, explica: "Ante una petición fuera de las normas, el capellán primero escucha y trata de entender por qué se lo piden." },
                  { texto: "Le prometes traer los dulces, para que se sienta mejor.", explica: "El capellán conoce y respeta las normas, también lo que puede llevar o no." },
                  { texto: "Le das un sermón sobre la obediencia y te vas enseguida.", explica: "El capellán primero escucha y trata de entender por qué se lo piden." },
                ],
                apoyo: "Paso 1, escuchar al preso y entender por qué lo pide",
                explica: "Como con el preso de la carta, el capellán primero escucha y trata de entender por qué se lo piden.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices sobre los dulces?",
                opciones: [
                  { texto: "Que no puedes traérselos: su dieta es parte del tratamiento médico.", bien: true, explica: "El capellán sigue las normas y no se mete en lo que no le toca, como el tratamiento médico." },
                  { texto: "Que se los traerás, porque un capellán debe darles el gusto a los enfermos.", explica: "El capellán no se mete en lo que no le toca: el tratamiento médico." },
                  { texto: "Que le traerás pocos, y que los esconda bien de la enfermera.", explica: "El capellán cumple las normas aunque nadie lo vea, y no busca atajos." },
                ],
                apoyo: "No se mete en lo que no le toca: el tratamiento médico, las decisiones legales o la disciplina de la cárcel",
                explica: "El capellán respeta las normas, también lo que puede llevar o no, y no se mete en el tratamiento médico.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué camino permitido le ofreces?",
                opciones: [
                  { texto: "Avisar a la enfermera de su pedido, para que el equipo lo atienda.", bien: true, explica: "El capellán trabaja en equipo con el personal: avisa lo que necesitan saber y pide ayuda cuando hace falta." },
                  { texto: "Decirle que le pida a su familia que se los traiga a escondidas mañana.", explica: "El capellán no busca atajos ni ayuda a romper las normas." },
                  { texto: "Cambiar tú mismo su dieta, con el permiso de su familia.", explica: "El capellán no se mete en lo que no le toca: el tratamiento médico." },
                ],
                apoyo: "Trabaja en equipo con el personal: avisa lo que necesitan saber y pide ayuda cuando hace falta",
                explica: "El capellán trabaja en equipo con el personal: avisa lo que necesitan saber y pide ayuda cuando hace falta.",
              },
              {
                tipo: "situacion",
                pregunta: "Don Ramiro se molesta: Pensé que usted estaba de mi lado. ¿Qué haces?",
                opciones: [
                  { texto: "Pones el límite con calma y sigues visitándolo con el mismo amor.", bien: true, explica: "El capellán pone el límite con calma y sigue sirviendo con el mismo amor, sin rencor." },
                  { texto: "Le traes los dulces al día siguiente, para que no se enoje contigo.", explica: "El capellán pone el límite con calma: cumple las normas aunque nadie lo vea." },
                  { texto: "Le dices que, si se pone así, ya no lo vas a visitar más.", explica: "El capellán sigue sirviéndole con el mismo amor, sin rencor." },
                ],
                apoyo: "Paso 5, seguir sirviéndole con el mismo amor, sin rencor",
                explica: "El capellán pone el límite con calma y sigue sirviendo con el mismo amor, sin rencor.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, si el preso insiste o lo presiona, poner el límite con calma",
                clave: {
                  id: "pr-capellania-1-6-a6-2",
                  tipo: "corta",
                  pregunta: "Explica en dos o tres frases cómo resolviste el pedido de don Ramiro.",
                  ideas: [
                    { id: "norma", peso: 40, texto: "Le expliqué con amabilidad que sigo las normas y no le traigo nada a escondidas.", formas: ["(sigo|segui|respeto|respete|cumplo|cumpli) (las|sus) (normas|reglas)", "(las|sus|esas) normas", "normas (de|del)", "(las|sus) reglas", "a escondidas", "no (puedo|pude|podia) (traer|traerle|traerselos|llevar)", "no se los (traje|traigo|traeria)", "tratamiento", "dieta"] },
                    { id: "camino", peso: 30, texto: "Le ofrecí el camino permitido: avisar al personal.", formas: ["camino permitido", "avis* al (personal|medico|equipo)", "avis* a la enfermera", "(conte|dije|cuento|digo) a la enfermera", "al personal", "a la enfermera", "al equipo"] },
                    { id: "calma", peso: 30, texto: "Puse el límite con calma y lo seguí sirviendo con amor.", formas: ["con calma", "limite", "mismo amor", "sin rencor", "con amor", "con amabilidad", "con paciencia", "con carino", "sin enojarme", "no me enoje"] },
                  ],
                  modelo: "Lo escuché y le expliqué con amabilidad que sigo las normas y no puedo traer nada a escondidas. Le ofrecí el camino permitido: avisar a la enfermera. Y puse el límite con calma, sirviéndole con el mismo amor.",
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
            apoyo: "El capellán es un invitado en una casa ajena: respeta las normas, trabaja en equipo, guarda la confianza con sus límites, cuida también al personal y no se mete en lo que no le toca",
            ref: "Tito 3:1-2",
            clave: {
              id: "pr-capellania-1-6-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo trabaja el capellán dentro de una institución, como un hospital o una cárcel?",
              ideas: [
                { id: "normas", peso: 35, texto: "Conoce y respeta las normas: los horarios, la seguridad, la privacidad y lo que puede llevar.", formas: ["(respeta|cumple|sigue|conoce) (las|sus) (normas|reglas)", "(las|sus|esas) normas", "normas (de|del)", "(las|sus) reglas", "horario*", "segurid*", "privacid*"] },
                { id: "equipo", peso: 35, texto: "Trabaja en equipo con el personal y lo cuida también.", formas: ["en equipo", "con el personal", "al personal", "avis* lo que", "pide ayuda", "colabor*", "trabaja (con|junto) (el|los|las|ellos)", "junto (con|al|a) (el|los|las|personal)", "(cuida|apoya|ayuda) a (los|las) (enfermeras|enfermeros|guardias|medicos|empleados)"] },
                { id: "toca", peso: 30, texto: "No se mete en lo que no le toca: el tratamiento médico, las decisiones legales o la disciplina.", formas: ["no se mete", "no le toca", "lo que no le (toca|corresponde)", "no le corresponde", "tratamiento", "decisiones legales", "disciplina"] },
              ],
              errores: [
                { id: "mete", texto: "El capellán no se mete en el tratamiento médico, las decisiones legales ni la disciplina de la cárcel.", formas: ["(decide|decidir|decido|decidia|decidiendo) (el|la|su|sus|los) (tratamiento|tratamientos|disciplina|castigo|castigos)", "(decide|decidir|decido|decidia|decidiendo) sobre (el|la|su|sus|los) (tratamiento|tratamientos|disciplina|castigo|castigos)", "se mete en (el|las|la|su|sus) (tratamiento|decisiones|disciplina)", "opina en (el|las|la|su|sus) (tratamiento|decisiones|disciplina)"], anula: "toca" },
              ],
              modelo: "El capellán es un invitado en una casa ajena: conoce y respeta las normas, como los horarios y la seguridad. Trabaja en equipo con el personal y lo cuida también. Y no se mete en lo que no le toca: el tratamiento médico, las decisiones legales o la disciplina.",
            },
          },
          {
            apoyo: "El capellán es un invitado en una casa ajena",
            ref: "Daniel 6:3-4",
            clave: {
              id: "pr-capellania-1-6-a7-2",
              tipo: "corta",
              pregunta: "Un voluntario nuevo te pregunta qué significa que el capellán es un invitado en una casa ajena. ¿Qué le explicas?",
              ideas: [
                { id: "normas", peso: 35, texto: "Que la institución tiene sus normas, su personal y sus horarios, y el capellán los respeta.", formas: ["(respeta|cumple|sigue|conoce) (las|sus) (normas|reglas)", "(las|sus|esas) normas", "normas (de|del)", "(las|sus) reglas", "horario*", "segurid*"] },
                { id: "confianza", peso: 35, texto: "Que se gana la confianza de todos sirviendo con humildad y con integridad.", formas: ["confianza", "humild*", "integridad", "aunque nadie lo vea", "sin atajos", "con fidelidad", "fiel"] },
                { id: "toca", peso: 30, texto: "Que no se mete en lo que no le toca.", formas: ["no se mete", "no le toca", "lo que no le (toca|corresponde)", "no le corresponde", "tratamiento", "decisiones legales", "disciplina"] },
              ],
              errores: [
                { id: "mete", texto: "El capellán no se mete en el tratamiento médico, las decisiones legales ni la disciplina de la cárcel.", formas: ["(decide|decidir|decido|decidia|decidiendo) (el|la|su|sus|los) (tratamiento|tratamientos|disciplina|castigo|castigos)", "(decide|decidir|decido|decidia|decidiendo) sobre (el|la|su|sus|los) (tratamiento|tratamientos|disciplina|castigo|castigos)", "se mete en (el|las|la|su|sus) (tratamiento|decisiones|disciplina)", "opina en (el|las|la|su|sus) (tratamiento|decisiones|disciplina)"], anula: "toca" },
              ],
              modelo: "Le explico que el hospital o la cárcel tienen sus normas, su personal y sus horarios, y el capellán los respeta. Se gana la confianza de todos sirviendo con humildad y con integridad, y no se mete en lo que no le toca.",
            },
          },
        ],
      },
    ],
  },
};
