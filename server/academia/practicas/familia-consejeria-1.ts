/**
 * Las prácticas de la materia `familia-consejeria-1` (especialidad Familia y consejería): consejería matrimonial. Hechas
 * solo con lo que dice cada lección (server/academia/contenido/familia-consejeria-1.ts), con la guía de
 * docs/academia-practicas.md. Las situaciones son de quien aconseja matrimonios en la iglesia.
 *
 * Lo que las iglesias entienden distinto se practica solo con lo que afirma la lección. Sobre el divorcio y el nuevo
 * matrimonio (lección 4): lo que dicen Jesús (Mateo 19:9) y Pablo (1 Corintios 7:15), que las iglesias evangélicas no
 * aplican esos textos del mismo modo (unas permiten un nuevo matrimonio en esos casos y otras no) y que cada caso lo
 * acompañan los pastores; ninguna actividad dice si alguien puede volver a casarse, y la buena es siempre no decidir solo
 * ni prometer. Los roles en el hogar solo aparecen con las palabras de la lección (Efesios 5:25 y 5:33, las expectativas
 * y los roles de la segunda conversación prematrimonial y que ningún texto sobre el respeto o la sujeción justifica el
 * maltrato). Ante la violencia (lección 5), las buenas opciones son las de la lección: creerle, la seguridad primero, el
 * 911, la Línea Nacional, el plan de seguridad, nunca confrontar solo al agresor ni proponer consejería de pareja mientras
 * haya violencia, reportar si los hijos sufren y acompañar; los casos no traen detalles. La lección no da un plazo en horas
 * para reportar el maltrato de un niño, y ninguna actividad lo pide.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_FAMILIA_CONSEJERIA_1: PracticasMateria = {
  materia: "familia-consejeria-1",
  mision: {
    titulo: "Cordón de tres dobleces: el ministerio con los matrimonios",
    intro:
      "Tu pastor te pidió servir en el equipo de consejería matrimonial de la iglesia. Recibirás a un matrimonio herido que pide ayuda, prepararás a unos novios para su boda, enseñarás a unos esposos a discutir sin herirse, acompañarás a un matrimonio después de una infidelidad, responderás con la seguridad primero ante la violencia en el hogar y organizarás matrimonios mentores para cada etapa. Repasa las seis lecciones para tener cada paso listo.",
    cierre:
      "Ya puedes acompañar a los matrimonios con la Palabra y con prudencia: escuchar a los dos sin tomar partido y saber cuándo derivar, preparar a los novios para empezar bien, enseñar a hablar con gracia, caminar con verdad y esperanza después de una infidelidad, poner primero la seguridad ante la violencia y cuidar a cada matrimonio en su etapa. Es más fácil cuidar un matrimonio sano que reparar uno roto.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El matrimonio según Dios y el consejero
    "familia-consejeria-1-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿De dónde nace el matrimonio, según la lección?", reverso: "Del corazón de Dios, no de una costumbre humana.", apoyo: "El matrimonio nace del corazón de Dios, no de una costumbre humana" },
              { frente: "¿Qué concluyó Jesús sobre lo que Dios juntó?", reverso: "Que no lo separe el hombre.", apoyo: "Jesús enseñó que lo que Dios juntó no lo separe el hombre" },
              { frente: "¿Cómo enseña la declaración de fe el matrimonio entre un hombre y una mujer?", reverso: "Como un pacto de amor y fidelidad para toda la vida (artículo 14).", apoyo: "La declaración de fe del ministerio enseña que el matrimonio entre un hombre y una mujer es un pacto de amor y fidelidad para toda la vida (artículo 14)" },
              { frente: "Según el modelo de Cristo, ¿qué clase de amor es el del matrimonio?", reverso: "Un amor que se entrega.", apoyo: "El amor del matrimonio es un amor que se entrega" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué vio Dios antes de crear el matrimonio?", reverso: "Que no era bueno que el hombre estuviera solo.", apoyo: "Dios vio que no era bueno que el hombre estuviera solo y creó el matrimonio" },
              { frente: "Según Efesios 5:33, ¿qué se necesitan uno al otro en el matrimonio?", reverso: "El amor y el respeto.", apoyo: "El amor y el respeto se necesitan uno al otro" },
              { frente: "Según Efesios 5:25, ¿quién es el modelo del amor en el matrimonio?", reverso: "Cristo, que amó a la iglesia y se entregó a sí mismo por ella.", apoyo: "El modelo es Cristo" },
              { frente: "¿Por cuánto tiempo es el pacto del matrimonio, según la declaración de fe?", reverso: "Para toda la vida.", apoyo: "un pacto de amor y fidelidad para toda la vida" },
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
            consigna: "Jesús volvió al principio y sacó una conclusión. ¿Qué dijo sobre lo que Dios juntó? Toca las palabras que lo dicen.",
            texto: "lo que Dios juntó, [[no lo separe el hombre]]",
            apoyo: "Jesús volvió al principio: «el que los hizo al principio, varón y hembra los hizo»",
            ref: "Mateo 19:6",
            explica: "Jesús concluyó: «lo que Dios juntó, no lo separe el hombre». Por eso la declaración de fe enseña el matrimonio como un pacto de amor y fidelidad para toda la vida.",
          },
          {
            consigna: "Pablo pone a Cristo como modelo del amor del esposo. ¿Qué hizo Cristo por la iglesia? Toca las palabras que lo dicen.",
            texto: "así como Cristo amó a la iglesia, y [[se entregó a sí mismo por ella]]",
            apoyo: "El modelo es Cristo",
            ref: "Efesios 5:25",
            explica: "«Maridos, amad a vuestras mujeres, así como Cristo amó a la iglesia, y se entregó a sí mismo por ella»: el amor del matrimonio es un amor que se entrega.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Así sirve el consejero de la iglesia o así no sirve? Lleva cada frase a su grupo.",
            grupos: ["Así sirve el consejero", "Así no sirve el consejero"],
            frases: [
              { texto: "Escucha a los dos y no toma partido", grupo: 0 },
              { texto: "Lleva a los dos a la Palabra y a la gracia de Dios", grupo: 0 },
              { texto: "Explica desde el principio los límites de la confianza", grupo: 0 },
              { texto: "Deriva a un profesional sin dejar de acompañar", grupo: 0 },
              { texto: "Da la razón al primero que le cuenta su versión", grupo: 1, explica: "El consejero escucha a los dos y no toma partido." },
              { texto: "Les da su propia opinión en lugar de la Palabra", grupo: 1, explica: "El consejero lleva a los dos a la Palabra y a la gracia de Dios, no a su propia opinión." },
              { texto: "Aconseja a solas a una persona del otro sexo en un lugar privado", grupo: 1, explica: "El consejero nunca aconseja a solas a una persona del otro sexo en un lugar privado." },
              { texto: "Deja de acompañarlos cuando los deriva a un terapeuta", grupo: 1, explica: "El consejero sabe cuándo derivar, sin dejar de acompañar." },
            ],
            apoyo: "El consejero de la iglesia escucha a los dos, no toma partido, los lleva a la Palabra, guarda la confianza con sus límites y sabe cuándo derivar",
            explica: "El consejero escucha a los dos sin tomar partido, los lleva a la Palabra y a la gracia de Dios, guarda la confianza con los límites que explica desde el principio y deriva sin dejar de acompañar. Nunca aconseja a solas a una persona del otro sexo en un lugar privado.",
          },
          {
            consigna: "¿Lo hace el consejero de la iglesia o no lo hace? Lleva cada frase a su grupo.",
            grupos: ["Lo hace el consejero", "No lo hace el consejero"],
            frases: [
              { texto: "Oye la versión de la esposa y también la del esposo", grupo: 0 },
              { texto: "Abre la Biblia con los dos y les recuerda la gracia de Dios", grupo: 0 },
              { texto: "Les dice al empezar qué no puede guardar en secreto", grupo: 0 },
              { texto: "Sigue orando por ellos después de derivarlos", grupo: 0 },
              { texto: "Decide en la primera cita quién tiene la culpa", grupo: 1, explica: "El consejero escucha a los dos y no toma partido." },
              { texto: "Les impone lo que él haría en su lugar", grupo: 1, explica: "El consejero los lleva a la Palabra y a la gracia de Dios, no a su propia opinión." },
              { texto: "Recibe a solas en su casa a una persona del otro sexo", grupo: 1, explica: "Nunca aconseja a solas a una persona del otro sexo en un lugar privado." },
              { texto: "Promete no contar nada, aunque haya violencia", grupo: 1, explica: "La confianza tiene límites que se explican desde el principio: el peligro para una vida, el abuso de un menor o la violencia." },
            ],
            apoyo: "Guarda la confianza, con los límites que se explican desde el principio: el peligro para una vida, el abuso de un menor o la violencia",
            explica: "El consejero escucha a los dos, los lleva a la Palabra y a la gracia de Dios y sigue acompañando aunque derive. Explica desde el principio los límites de la confianza: el peligro para una vida, el abuso de un menor o la violencia.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un esposo te dice: Mi esposa tiene una depresión grave y yo bebo cada noche para aguantar. Tú eres el único que nos puede ayudar.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que verán también a un profesional, y que tú seguirás a su lado.", bien: true, explica: "Cuando hay adicciones o depresión grave, se deriva a un profesional y se sigue acompañando con oración y con la comunidad de la iglesia." },
              { texto: "Que la consejería de la iglesia basta, y no hace falta ir a nadie más.", explica: "La consejería de la iglesia no reemplaza la terapia profesional." },
              { texto: "Que lo suyo es muy grave, así que desde hoy ya no los puedes atender.", explica: "El consejero sabe cuándo derivar, sin dejar de acompañar." },
              { texto: "Que oren con más fe, y que la depresión y la bebida se irán solas.", explica: "La oración acompaña, pero ante una depresión grave o una adicción se deriva a un profesional." },
            ],
            apoyo: "Cuando hay violencia, adicciones, depresión grave o problemas que te superan, deriva a un profesional y sigue acompañando con oración y con la comunidad de la iglesia",
            explica: "La consejería de la iglesia no reemplaza la terapia profesional: el consejero deriva y sigue acompañando con oración y con la comunidad de la iglesia.",
          },
          {
            caso: "Un esposo te dice antes de la cita: Tú me conoces hace años. Cuando venga mi esposa, dame la razón a mí, que tú sabes cómo es ella.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que vas a escuchar a los dos, sin tomar partido por ninguno.", bien: true, explica: "El consejero de la iglesia escucha a los dos y no toma partido." },
              { texto: "Que sí, porque a él lo conoces mejor y sabes que dice la verdad.", explica: "Conocer más a uno no cambia lo que enseña la lección: el consejero escucha a los dos y no toma partido." },
              { texto: "Que mejor les darás tu propia opinión, que es lo que más les sirve.", explica: "El consejero lleva a los dos a la Palabra y a la gracia de Dios, no a su propia opinión." },
              { texto: "Que antes hablarás a solas con ella en tu casa, para convencerla.", explica: "El consejero nunca aconseja a solas a una persona del otro sexo en un lugar privado, y no toma partido." },
            ],
            apoyo: "Escucha a los dos y no toma partido",
            explica: "El consejero escucha a los dos y no toma partido, y los lleva a la Palabra y a la gracia de Dios, no a su propia opinión.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos de la primera conversación con un matrimonio, como los enseña la lección.",
            pasos: [
              "Recibirlos juntos en un lugar tranquilo y visible",
              "Explicar el marco: cuánto durarán y qué queda en confianza",
              "Escuchar a cada uno, sin interrumpir",
              "Buscar lo bueno: qué los unió y qué siguen teniendo",
              "Nombrar el problema principal sin culpar a nadie",
              "Un pequeño compromiso para la semana, y orar juntos",
            ],
            apoyo: "Paso 2, explicar el marco: cuánto durarán las conversaciones, qué queda en confianza y qué no",
            explica: "Primero se los recibe juntos en un lugar tranquilo y visible; se explica el marco; cada uno cuenta su versión sin ser interrumpido; se busca lo bueno; se nombra el problema principal sin culpar a nadie; y se cierra con un pequeño compromiso y oración.",
          },
          {
            consigna: "Recibes por primera vez a Jorge y Raquel. Ordena lo que haces como enseña la lección, del primer paso al último.",
            pasos: [
              "Les explicas cuánto durarán las conversaciones y qué no queda en confianza",
              "Raquel y Jorge cuentan su versión, sin ser interrumpidos",
              "Les preguntas qué los unió y qué cosas buenas siguen teniendo",
              "Dices el problema principal con sus palabras, sin culpar a nadie",
              "Acuerdan un pequeño compromiso para esa semana y oran juntos",
              "Preguntas por la seguridad, por si hay violencia en la casa",
            ],
            apoyo: "Paso 7, preguntar por la seguridad: si hay violencia, se habla con cada uno por separado y se sigue lo que enseña la lección 5",
            explica: "Después de recibirlos, se explica el marco, cada uno cuenta su versión, se busca lo bueno, se nombra el problema sin culpar, se acuerda un pequeño compromiso con oración y se pregunta por la seguridad.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 1, recibirlos juntos: un lugar tranquilo y visible, y si es posible, el consejero con su esposa",
            titulo: "La primera cita de Rubén y Carla",
            relato: [
              "Sirves en el equipo de consejería matrimonial de tu iglesia. Rubén y Carla, casados hace ocho años, te piden ayuda: discuten por todo y ya casi no se hablan.",
              "Rubén propone que la primera cita sea de noche, en su carro. Carla prefiere contarte primero su versión a solas, en tu oficina.",
              "Ya en la cita, cada vez que Carla quiere decir algo, Rubén la interrumpe.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Dónde y cómo los recibes para la primera conversación?",
                opciones: [
                  { texto: "Juntos, en un lugar tranquilo y visible, si se puede con tu cónyuge.", bien: true, explica: "La primera conversación empieza recibiéndolos juntos, en un lugar tranquilo y visible, y si es posible, el consejero con su esposa." },
                  { texto: "En el carro de Rubén, en el estacionamiento, donde nadie los moleste.", explica: "Se los recibe en un lugar tranquilo y visible, no en un lugar privado." },
                  { texto: "Primero a Carla sola en tu oficina cerrada, y después a Rubén solo.", explica: "El primer paso es recibirlos juntos, en un lugar tranquilo y visible." },
                ],
                apoyo: "Paso 1, recibirlos juntos: un lugar tranquilo y visible, y si es posible, el consejero con su esposa",
                explica: "El primer paso es recibirlos juntos, en un lugar tranquilo y visible. Y el consejero nunca aconseja a solas a una persona del otro sexo en un lugar privado.",
              },
              {
                tipo: "situacion",
                pregunta: "Antes de que empiecen a contar, ¿qué les explicas?",
                opciones: [
                  { texto: "Cuánto durarán las conversaciones, qué queda en confianza y qué no.", bien: true, explica: "Es el segundo paso: explicar el marco." },
                  { texto: "Que todo lo que digan quedará en secreto, pase lo que pase entre ellos.", explica: "La confianza tiene límites que se explican desde el principio: el peligro para una vida, el abuso de un menor o la violencia." },
                  { texto: "Que al final de la cita tú decidirás quién de los dos tiene la culpa.", explica: "El consejero escucha a los dos y no toma partido." },
                ],
                apoyo: "Paso 2, explicar el marco: cuánto durarán las conversaciones, qué queda en confianza y qué no",
                explica: "Al empezar se explica el marco: cuánto durarán las conversaciones, qué queda en confianza y qué no.",
              },
              {
                tipo: "situacion",
                pregunta: "Rubén interrumpe a Carla cada vez que ella habla. ¿Qué haces?",
                opciones: [
                  { texto: "Le pides que espere: cada uno contará su versión sin interrupciones.", bien: true, explica: "En el tercer paso, los dos cuentan su versión sin ser interrumpidos." },
                  { texto: "Dejas que Rubén termine todo, y Carla hablará la próxima vez que vengan.", explica: "Se escucha a cada uno: los dos cuentan su versión en la misma conversación, sin ser interrumpidos." },
                  { texto: "Le das la razón a Carla, porque Rubén no la deja hablar en toda la cita.", explica: "El consejero no toma partido: ayuda a que cada uno cuente su versión sin ser interrumpido." },
                ],
                apoyo: "Paso 3, escuchar a cada uno: los dos cuentan su versión sin ser interrumpidos",
                explica: "Los dos cuentan su versión sin ser interrumpidos, y el consejero no toma partido.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, un primer paso: un pequeño compromiso para esa semana, y orar juntos",
                clave: {
                  id: "pr-familia-consejeria-1-1-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cómo terminas esta primera conversación con Rubén y Carla?",
                  ideas: [
                    { id: "compromiso", peso: 50, texto: "Con un primer paso: un pequeño compromiso para esa semana.", formas: ["pequeno compromiso", "compromiso", "compromet*", "primer paso", "esta semana", "esa semana", "para la semana", "durante la semana", "un acuerdo"] },
                    { id: "orar", peso: 50, texto: "Y orando juntos.", formas: ["orar*", "oramos", "oran", "orando", "oracion", "oremos", "orare", "ore"] },
                  ],
                  modelo: "Terminaría con un primer paso: un pequeño compromiso para esa semana, como avisarse si van a llegar tarde, y después oraríamos juntos por su matrimonio.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 4, buscar lo bueno: ¿qué los unió? ¿Qué cosas buenas siguen teniendo?",
            titulo: "Una pareja que llega cansada",
            relato: [
              "Hugo y Marta llevan quince años de casados y te piden una cita. Al llegar, los dos dicen que ya no ven nada bueno en su matrimonio.",
              "Mientras cuentan su versión, Hugo dice que el problema es Marta, y Marta dice que el problema es Hugo.",
              "Notas además que Marta mira asustada a Hugo cada vez que él levanta la voz.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Después de escuchar a cada uno, ¿qué les preguntas?",
                opciones: [
                  { texto: "Qué los unió y qué cosas buenas siguen teniendo.", bien: true, explica: "Es el cuarto paso: buscar lo bueno." },
                  { texto: "Cuál de los dos empezó primero con todos los problemas.", explica: "El problema se nombra sin culpar a nadie, y antes se busca lo bueno." },
                  { texto: "Si ya pensaron en separarse, para ir ganando tiempo.", explica: "Después de escuchar a cada uno se busca lo bueno: qué los unió y qué siguen teniendo." },
                ],
                apoyo: "Paso 4, buscar lo bueno: ¿qué los unió? ¿Qué cosas buenas siguen teniendo?",
                explica: "Después de escuchar a cada uno, se busca lo bueno: qué los unió y qué cosas buenas siguen teniendo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo nombras el problema principal?",
                opciones: [
                  { texto: "Con sus propias palabras, sin culpar a ninguno de los dos.", bien: true, explica: "Es el quinto paso: nombrar el problema principal con sus palabras, sin culpar a nadie." },
                  { texto: "Diciéndoles cuál de los dos tiene más culpa en el problema.", explica: "El problema se nombra sin culpar a nadie: el consejero no toma partido." },
                  { texto: "Con tus palabras, aunque ellos no se reconozcan en ellas.", explica: "El problema principal se nombra con sus palabras, las de ellos." },
                ],
                apoyo: "Paso 5, nombrar el problema principal con sus palabras, sin culpar a nadie",
                explica: "El problema principal se nombra con sus palabras, sin culpar a nadie.",
              },
              {
                tipo: "situacion",
                pregunta: "Te preocupa cómo Marta mira asustada a Hugo. ¿Qué haces?",
                opciones: [
                  { texto: "Preguntas por la seguridad y, si hay violencia, hablas con cada uno aparte.", bien: true, explica: "En la primera conversación se pregunta por la seguridad: si hay violencia, se habla con cada uno por separado." },
                  { texto: "No dices nada, porque en la primera cita no se tocan los temas tan difíciles.", explica: "Preguntar por la seguridad es parte de la primera conversación." },
                  { texto: "Le preguntas a Marta, delante de Hugo, si él la maltrata cuando se enoja.", explica: "Si hay violencia, se habla con cada uno por separado, no delante del otro." },
                ],
                apoyo: "Paso 7, preguntar por la seguridad: si hay violencia, se habla con cada uno por separado y se sigue lo que enseña la lección 5",
                explica: "Se pregunta por la seguridad: si hay violencia, se habla con cada uno por separado y se sigue lo que enseña la lección 5.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 2, explicar el marco: cuánto durarán las conversaciones, qué queda en confianza y qué no",
                clave: {
                  id: "pr-familia-consejeria-1-1-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué les explicas a Hugo y Marta al empezar, antes de que cuenten su versión?",
                  ideas: [
                    { id: "duracion", peso: 50, texto: "Cuánto durarán las conversaciones.", formas: ["cuanto (duraran|duran|durara|dura|durar)", "cuantas (citas|conversaciones|reuniones|sesiones|veces)", "cuanto tiempo", "duracion"] },
                    { id: "confianza", peso: 50, negativa: true, texto: "Qué queda en confianza y qué no: el peligro para una vida, el abuso de un menor o la violencia.", formas: ["en confianza", "confidencial*", "en secreto", "limites", "peligro para (una|la) vida", "abuso de un menor", "abuso de (menores|ninos)", "violencia"] },
                  ],
                  modelo: "Les explico el marco: cuánto durarán las conversaciones y qué queda en confianza y qué no, porque si hay peligro para una vida, abuso de un menor o violencia, eso no se guarda en secreto.",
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
            apoyo: "La declaración de fe del ministerio enseña que el matrimonio entre un hombre y una mujer es un pacto de amor y fidelidad para toda la vida (artículo 14)",
            ref: "Mateo 19:4-6",
            clave: {
              id: "pr-familia-consejeria-1-1-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo le explicarías a un matrimonio de tu iglesia el diseño de Dios para el matrimonio?",
              ideas: [
                { id: "origen", peso: 30, texto: "El matrimonio nace del corazón de Dios, no de una costumbre humana.", formas: ["corazon de dios", "(viene|sale|nace|surge) de dios", "idea de dios", "plan de dios", "dios (creo|hizo|diseno|instituyo|establecio|invento)", "(creado|creada|disenado|instituido|establecido) por dios", "no (era|es) bueno"] },
                { id: "pacto", peso: 40, texto: "Es un pacto de amor y fidelidad para toda la vida, entre un hombre y una mujer.", formas: ["pacto", "toda la vida", "para siempre", "fidelidad", "lo que dios junto", "no lo separe"] },
                { id: "cristo", peso: 30, texto: "Su modelo es Cristo: un amor que se entrega, con amor y respeto.", formas: ["se entrega", "entreg*", "como cristo", "modelo es cristo", "cristo amo", "amor y respeto", "amor y el respeto"] },
              ],
              modelo: "El matrimonio nace del corazón de Dios, no de una costumbre humana. Es un pacto de amor y fidelidad entre un hombre y una mujer para toda la vida, y su modelo es Cristo, con un amor que se entrega.",
            },
          },
          {
            apoyo: "Jesús enseñó que lo que Dios juntó no lo separe el hombre",
            ref: "Mateo 19:6",
            clave: {
              id: "pr-familia-consejeria-1-1-a7-2",
              tipo: "corta",
              pregunta: "Un esposo te dice: El matrimonio es solo un papel; si no funciona, se rompe y listo. ¿Qué le explicas según la lección?",
              ideas: [
                { id: "pacto", peso: 50, texto: "Que el matrimonio es un pacto de amor y fidelidad para toda la vida, no solo un papel.", formas: ["pacto", "toda la vida", "para siempre", "fidelidad"] },
                { id: "junto", peso: 50, texto: "Que lo que Dios juntó no lo separe el hombre: el matrimonio nace del corazón de Dios.", formas: ["lo que dios junto", "dios (junto|une|unio)", "no lo separe", "no (debe|puede) separar*", "corazon de dios", "(viene|sale|nace|surge) de dios", "idea de dios", "plan de dios", "dios (creo|hizo|diseno|instituyo)"] },
              ],
              errores: [
                { id: "papel", texto: "El matrimonio no es solo un papel: es un pacto de amor y fidelidad para toda la vida.", formas: ["es solo un papel", "es un contrato", "se rompe y listo", "se puede romper"], anula: "pacto" },
              ],
              modelo: "Le explico que el matrimonio no es solo un papel: es un pacto de amor y fidelidad para toda la vida. Jesús enseñó que lo que Dios juntó no lo separe el hombre.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La consejería prematrimonial
    "familia-consejeria-1-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pregunta el profeta Amós sobre andar juntos?", reverso: "«¿Andarán dos juntos, si no estuvieren de acuerdo?»", apoyo: "El profeta pregunta: «¿Andarán dos juntos, si no estuvieren de acuerdo?»" },
              { frente: "¿Cómo llega al camino la pareja que conversa antes de casarse?", reverso: "Más unida.", apoyo: "La pareja que conversa antes de casarse llega más unida al camino" },
              { frente: "Si no es un trámite, ¿qué es la consejería prematrimonial?", reverso: "Una oportunidad para empezar bien.", apoyo: "La consejería prematrimonial no es un trámite: es una oportunidad para empezar bien" },
              { frente: "¿Qué prepara la pureza antes de la boda?", reverso: "La fidelidad después.", apoyo: "La pureza antes de la boda prepara la fidelidad después" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuándo se podrían haber conversado muchos problemas del matrimonio?", reverso: "Antes de la boda.", apoyo: "Muchos problemas del matrimonio se podrían haber conversado antes de la boda" },
              { frente: "Según 2 Corintios 6:14, ¿qué es la base de la pareja?", reverso: "La fe compartida, sin yugo desigual.", apoyo: "La fe compartida es la base" },
              { frente: "¿Cómo pregunta el consejero por la fe de cada uno?", reverso: "Con amor y con claridad.", apoyo: "el consejero pregunta con amor y con claridad cómo vive cada uno su fe" },
              { frente: "Si no es el trámite, ¿cuál es el propósito de la consejería?", reverso: "El matrimonio.", apoyo: "Pero el propósito de la consejería no es el trámite, sino el matrimonio" },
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
            consigna: "Sobre para qué sirve la consejería prematrimonial: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La consejería prematrimonial es una oportunidad para empezar bien.", verdad: true, explica: "No es un trámite: es una oportunidad para empezar bien.", apoyo: "La consejería prematrimonial no es un trámite: es una oportunidad para empezar bien" },
              { texto: "La consejería prematrimonial sirve sobre todo para casarse sin esperar las 72 horas.", verdad: false, explica: "En Texas, un curso aprobado permite casarse sin esperar las 72 horas, pero el propósito de la consejería no es el trámite, sino el matrimonio.", apoyo: "Pero el propósito de la consejería no es el trámite, sino el matrimonio" },
              { texto: "La pareja que conversa antes de casarse llega más unida al camino.", verdad: true, explica: "Así lo dice la lección, a la luz de Amós 3:3: «¿Andarán dos juntos, si no estuvieren de acuerdo?».", apoyo: "La pareja que conversa antes de casarse llega más unida al camino", ref: "Amós 3:3" },
            ],
          },
          {
            consigna: "Sobre la consejería antes de la boda: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Muchos problemas del matrimonio se podrían haber conversado antes de la boda.", verdad: true, explica: "Por eso la consejería prematrimonial ayuda a la pareja a conversar antes de la boda.", apoyo: "Muchos problemas del matrimonio se podrían haber conversado antes de la boda" },
              { texto: "Si los novios se aman, no hace falta conversar de su fe antes de casarse.", verdad: false, explica: "La fe compartida es la base: el consejero pregunta con amor y con claridad cómo vive cada uno su fe.", apoyo: "La fe compartida es la base: el consejero pregunta con amor y con claridad cómo vive cada uno su fe", ref: "2 Corintios 6:14" },
              { texto: "La pureza antes de la boda es un asunto sin importancia para el matrimonio.", verdad: false, explica: "La lección recuerda la dignidad del pacto: la pureza antes de la boda prepara la fidelidad después.", apoyo: "La pureza antes de la boda prepara la fidelidad después", ref: "Hebreos 13:4" },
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
            consigna: "Une cada conversación del ciclo prematrimonial con lo que se habla en ella.",
            pares: [
              ["La historia y la fe", "Cómo se conocieron y cómo conocieron a Cristo"],
              ["Las expectativas y los roles", "Qué espera cada uno y cómo se reparten las tareas"],
              ["La comunicación y los conflictos", "Cómo discuten hoy y cómo pueden hacerlo mejor"],
              ["El dinero", "Deudas, presupuesto, ahorro y generosidad"],
              ["Las familias de origen", "Cómo dejarán padre y madre"],
            ],
            apoyo: "La consejería prematrimonial ayuda a la pareja a conversar antes de la boda: su historia y su fe, sin yugo desigual, sus expectativas, la comunicación, el dinero, la intimidad, las familias de origen y los hijos",
            explica: "La primera conversación trata de la historia y la fe; la segunda, de las expectativas y los roles; la tercera, de la comunicación y los conflictos; la cuarta, del dinero; la quinta, de la intimidad; y la sexta, de las familias de origen, los hijos y la boda.",
          },
          {
            consigna: "Une cada pregunta para los novios con la conversación del ciclo a la que pertenece.",
            pares: [
              ["¿Por qué quieren casarse?", "La historia y la fe"],
              ["¿Cómo se repartirán las tareas de la casa?", "Las expectativas y los roles"],
              ["¿Cómo discuten hoy?", "La comunicación y los conflictos"],
              ["¿Cuánto deben y cómo harán su presupuesto?", "El dinero"],
              ["¿Cómo será la ceremonia?", "Las familias de origen, los hijos y la boda"],
            ],
            apoyo: "Conversación 6, las familias de origen, los hijos y la boda: cómo dejarán padre y madre, y cómo será la ceremonia",
            explica: "Por qué quieren casarse va en la historia y la fe; cómo se reparten las tareas, en las expectativas y los roles; cómo discuten, en la comunicación; las deudas y el presupuesto, en el dinero; y la ceremonia, en las familias de origen, los hijos y la boda.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa de qué se habla en la cuarta conversación del ciclo.",
            texto: "En la cuarta conversación del ciclo se habla del [[dinero]]: las [[deudas]], el presupuesto, el [[ahorro]] y la generosidad.",
            distractores: ["fútbol", "fiestas", "chisme"],
            errores: {
              "fútbol": "La cuarta conversación es sobre el dinero.",
              fiestas: "En la conversación sobre el dinero se habla de las deudas.",
              chisme: "En la conversación sobre el dinero se habla del ahorro y de la generosidad.",
            },
            apoyo: "Conversación 4, el dinero: deudas, presupuesto, ahorro y generosidad",
            explica: "La cuarta conversación del ciclo es sobre el dinero: deudas, presupuesto, ahorro y generosidad.",
          },
          {
            consigna: "Completa cómo se tiene la quinta conversación del ciclo.",
            texto: "La quinta conversación, sobre la [[intimidad]] y la sexualidad, se tiene con [[respeto]], con la [[Biblia]] y con un matrimonio mentor del mismo sexo si hace falta.",
            distractores: ["herencia", "burlas", "novela"],
            errores: {
              herencia: "La quinta conversación es sobre la intimidad y la sexualidad.",
              burlas: "Esa conversación se tiene con respeto.",
              novela: "Esa conversación se tiene con la Biblia.",
            },
            apoyo: "Conversación 5, la intimidad y la sexualidad: con respeto, con la Biblia y con un matrimonio mentor del mismo sexo si hace falta",
            explica: "La conversación sobre la intimidad y la sexualidad se tiene con respeto, con la Biblia y, si hace falta, con un matrimonio mentor del mismo sexo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "El consejero ayuda a hablar de los temas que suelen evitarse y, ante señales de alarma como la violencia o una adicción, recomienda esperar y buscar ayuda",
            ref: "Amós 3:3",
            situacion: "Eres consejero prematrimonial en tu iglesia. Daniel y Sofía se casan en cuatro meses, y hoy les toca la conversación sobre el dinero.",
            escenas: [
              {
                id: "e1",
                narra: "Cuando preguntas por las deudas, Daniel cambia de tema y Sofía se ríe nerviosa.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vuelves al tema con amor: las deudas se conversan antes de la boda.", valor: 2, explica: "Las deudas y los hábitos de gasto son de los temas que las parejas suelen evitar, y el consejero los ayuda a hablarlos.", siguiente: "e2" },
                  { texto: "Pasas a otro tema enseguida, para que ninguno de los dos se incomode.", valor: 0, explica: "El consejero ayuda a hablar de los temas que suelen evitarse.", siguiente: "e1b" },
                  { texto: "Les pides que lo hablen ellos solos en su casa, cuando tengan tiempo.", valor: 1, explica: "Está bien que lo hablen, pero el consejero ayuda a la pareja a hablar de los temas que suelen evitar.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Semanas después, Sofía te cuenta que descubrió que Daniel tiene muchas deudas que no le había dicho.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Los ayudas a hablar de las deudas y de cómo gasta cada uno.", valor: 2, explica: "Las deudas y los hábitos de gasto se conversan antes de la boda.", siguiente: "e2" },
                  { texto: "Les dices que no se preocupen, que eso se arregla solo después de la boda.", valor: 0, explica: "Muchos problemas del matrimonio se podrían haber conversado antes de la boda.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En otra conversación, Sofía dice: De mi pasado no quiero hablar; eso ya pasó y no tiene que ver con Daniel.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que las heridas del pasado conviene hablarlas antes de casarse.", valor: 2, explica: "Las heridas del pasado, como un abuso o relaciones anteriores, son de los temas que las parejas suelen evitar, y el consejero ayuda a hablarlas." },
                  { texto: "Que tiene razón: lo que pasó antes de conocer a Daniel ya no importa.", valor: 0, explica: "Las heridas del pasado son de los temas que suelen evitarse; el consejero ayuda a hablarlas antes de la boda." },
                  { texto: "Que lo piense con calma, y que lo pueden hablar en otra cita.", valor: 1, explica: "Darle tiempo puede ayudar, pero el consejero no deja ese tema sin hablar antes de la boda." },
                ],
              },
              {
                id: "e3",
                narra: "Al hablar de la comunicación, notas que Daniel revisa el teléfono de Sofía y se enoja si ella sale con sus amigas. Sofía dice que son celos de amor.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo dices con claridad y amor, y recomiendas esperar y buscar ayuda.", valor: 2, explica: "Si aparecen control o celos que asustan, el consejero lo dice con claridad y con amor, y recomienda esperar y buscar ayuda antes de la boda." },
                  { texto: "Le das la razón a Sofía: esos celos son una prueba de que Daniel la ama.", valor: 0, explica: "El control y los celos que asustan son señales de alarma." },
                  { texto: "Lo dejas pasar, porque después de la boda Daniel se va a calmar él solo.", valor: 0, explica: "Ante una señal de alarma, el consejero recomienda esperar y buscar ayuda antes de la boda." },
                ],
              },
            ],
          },
          {
            apoyo: "Si en las conversaciones aparecen control, celos que asustan, violencia o una adicción sin tratar, el consejero lo dice con claridad y con amor, y recomienda esperar y buscar ayuda antes de la boda",
            ref: "2 Corintios 6:14",
            situacion: "Eres consejero prematrimonial en tu iglesia. Iván y Lorena se casan en tres meses y vienen a la consejería para no esperar las 72 horas de la licencia.",
            escenas: [
              {
                id: "e1",
                narra: "Iván te dice: Solo venimos por el certificado; hagamos todo en una cita.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que el propósito no es el trámite, sino su matrimonio.", valor: 2, explica: "La consejería prematrimonial no es un trámite: es una oportunidad para empezar bien.", siguiente: "e2" },
                  { texto: "Que está bien: harás una sola cita corta y les darás el certificado.", valor: 0, explica: "El propósito de la consejería no es el trámite, sino el matrimonio.", siguiente: "e1b" },
                  { texto: "Que harán el ciclo completo, aunque ellos no le vean sentido.", valor: 1, explica: "Hacer el ciclo completo está bien, pero conviene que entiendan para qué: es una oportunidad para empezar bien.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "En esa cita corta, Lorena quiere hablar de algo que le preocupa, pero ya no hay tiempo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le das tiempo y planeas con ellos las seis conversaciones.", valor: 2, explica: "La consejería prematrimonial es una oportunidad para empezar bien, con un ciclo de conversaciones.", siguiente: "e2" },
                  { texto: "Le dices que lo hable con Iván después de la boda, con más calma.", valor: 0, explica: "Muchos problemas del matrimonio se podrían haber conversado antes de la boda.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En la conversación sobre la fe, Lorena cuenta que no cree en Cristo y que va a la iglesia solo para acompañar a Iván.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Hablas con amor y con claridad de la fe compartida, que es la base.", valor: 2, explica: "Pablo pide: «No os unáis en yugo desigual con los incrédulos». La fe compartida es la base, y el consejero habla con amor y con claridad." },
                  { texto: "No dices nada, porque la fe de cada uno es un asunto solo de ellos dos.", valor: 0, explica: "La fe compartida es la base: el consejero pregunta con amor y con claridad cómo vive cada uno su fe." },
                  { texto: "Le dices a Iván que no importa, porque ella va a creer después de la boda.", valor: 0, explica: "La fe compartida es la base del matrimonio: se habla antes de la boda, sin yugo desigual." },
                ],
              },
              {
                id: "e3",
                narra: "Al hablar de los temas difíciles, Iván cuenta que no ha podido dejar la pornografía y que nunca buscó ayuda.",
                pregunta: "¿Qué les dices?",
                opciones: [
                  { texto: "Con claridad y con amor, que busquen ayuda y esperen antes de la boda.", valor: 2, explica: "Ante una adicción sin tratar, el consejero lo dice con claridad y con amor, y recomienda esperar y buscar ayuda antes de la boda." },
                  { texto: "Que busquen ayuda para la adicción, pero sin mover la fecha de la boda.", valor: 1, explica: "Buscar ayuda está bien, pero ante una adicción sin tratar el consejero también recomienda esperar antes de la boda." },
                  { texto: "Que no se preocupen, porque casarse lo va a resolver todo por sí solo.", valor: 0, explica: "Las adicciones, también la pornografía, se hablan antes; y ante una adicción sin tratar se recomienda esperar y buscar ayuda." },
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
            caso: "Una novia te dice: No quiero hablar de mis suegros ni de cuántos hijos tendremos; eso lo veremos después de la boda.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que son temas que las parejas suelen evitar, y conviene hablarlos ya.", bien: true, explica: "La relación con los padres y los suegros, y si quieren tener hijos, cuántos y cuándo, son temas que las parejas suelen evitar." },
              { texto: "Que tiene razón: esos temas se arreglan solos con los años de casados.", explica: "Muchos problemas del matrimonio se podrían haber conversado antes de la boda." },
              { texto: "Que tú les dirás cuántos hijos les conviene tener, para no discutir.", explica: "El consejero ayuda a la pareja a hablar de esos temas; no decide por ellos." },
              { texto: "Que los hablen solo si un día llegan a tener problemas con eso.", explica: "La consejería prematrimonial es una oportunidad para empezar bien: esos temas se conversan antes." },
            ],
            apoyo: "El consejero ayuda a hablar de los temas que suelen evitarse",
            explica: "La relación con los padres y los suegros, y si quieren tener hijos, cuántos y cuándo, son temas que las parejas suelen evitar; el consejero los ayuda a hablarlos antes de la boda.",
          },
          {
            caso: "Un novio te dice: De mis relaciones anteriores y de mis deudas no pienso hablar con ella; eso es cosa mía.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que son temas que suelen evitarse, y que conviene hablarlos antes.", bien: true, explica: "Las heridas del pasado, como las relaciones anteriores, y las deudas y los hábitos de gasto son temas que las parejas suelen evitar." },
              { texto: "Que está bien: lo que pasó antes de conocerse no le importa a ella.", explica: "Las relaciones anteriores son de los temas que suelen evitarse, y conviene hablarlos antes de la boda." },
              { texto: "Que se lo cuente a ella después de la boda, cuando ya estén casados.", explica: "Muchos problemas del matrimonio se podrían haber conversado antes de la boda." },
              { texto: "Que te lo cuente solo a ti, y tú decidirás si ella debe saberlo.", explica: "El consejero ayuda a la pareja a hablar entre ellos; no decide lo que el otro debe saber." },
            ],
            apoyo: "Las heridas del pasado, como un abuso o relaciones anteriores",
            explica: "Las deudas y los hábitos de gasto, y las heridas del pasado, como las relaciones anteriores, son temas que las parejas suelen evitar; el consejero los ayuda a hablarlos antes de la boda.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La consejería prematrimonial no es un trámite: es una oportunidad para empezar bien",
            ref: "Amós 3:3",
            clave: {
              id: "pr-familia-consejeria-1-2-a7-1",
              tipo: "corta",
              pregunta: "¿Para qué sirve la consejería prematrimonial? Explícalo con lo que enseña la lección.",
              ideas: [
                { id: "conversar", peso: 50, texto: "Ayuda a la pareja a conversar antes de la boda los temas importantes: su fe, sus expectativas, el dinero y la familia.", formas: ["antes de (la|su) boda", "antes de casarse", "antes de casarnos", "antes de que se casen", "convers*", "hablar antes", "de acuerdo", "temas (importantes|dificiles)"] },
                { id: "empezar", peso: 50, texto: "Es una oportunidad para empezar bien, no un trámite.", formas: ["empezar bien", "comenzar bien", "empiecen bien", "comiencen bien", "buen comienzo", "buen inicio", "oportunidad", "no es (un|solo) tramite", "sino el matrimonio"] },
              ],
              modelo: "Sirve para que la pareja converse antes de la boda sobre su fe, sus expectativas, el dinero y sus familias. No es un trámite: es una oportunidad para empezar bien el matrimonio.",
            },
          },
          {
            apoyo: "Pero el propósito de la consejería no es el trámite, sino el matrimonio",
            ref: "Amós 3:3",
            clave: {
              id: "pr-familia-consejeria-1-2-a7-2",
              tipo: "corta",
              pregunta: "Unos novios te dicen que solo quieren el curso para casarse sin esperar las 72 horas. ¿Qué les explicas?",
              ideas: [
                { id: "proposito", peso: 50, texto: "Que el propósito de la consejería no es el trámite, sino el matrimonio.", formas: ["no es el tramite", "no es (un|solo) tramite", "sino (el|su) matrimonio", "proposito", "para (el|su) matrimonio", "mas que un (tramite|papel|certificado)"] },
                { id: "empezar", peso: 50, texto: "Que es una oportunidad para empezar bien: conversar antes de la boda lo que suelen evitar.", formas: ["empezar bien", "comenzar bien", "empiecen bien", "comiencen bien", "oportunidad", "convers*", "hablar antes", "antes de (la|su) boda", "antes de casarse", "temas que (suelen|se)", "mas unid*"] },
              ],
              modelo: "Les explico que el propósito de la consejería no es el trámite, sino el matrimonio. Es una oportunidad para empezar bien: conversar antes de la boda los temas que suelen evitar y llegar más unidos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La comunicación y los conflictos
    "familia-consejeria-1-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Prohíbe la Biblia el enojo?", reverso: "No, pero le pone límites: no pecar y no dejar que el sol se ponga sobre el enojo.", apoyo: "La Biblia no prohíbe el enojo, pero le pone límites" },
              { frente: "¿Qué daña: la crítica que ataca a la persona o la queja que habla de un hecho?", reverso: "La crítica que ataca a la persona.", apoyo: "Daña la crítica que ataca a la persona; sana la queja que habla de un hecho: me dolió que no llamaras" },
              { frente: "¿Qué hábito sana en lugar del silencio que castiga?", reverso: "Pedir una pausa y volver a hablar cuando los dos estén calmados.", apoyo: "Daña el silencio que castiga; sana pedir una pausa y volver a hablar cuando los dos estén calmados" },
              { frente: "¿Qué hacen las palabras en un matrimonio?", reverso: "Construyen o destruyen.", apoyo: "Las palabras construyen o destruyen" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué hacen todos los matrimonios, sanos o heridos?", reverso: "Discuten: la diferencia está en cómo discuten y cómo se reconcilian.", apoyo: "La diferencia entre un matrimonio sano y uno herido no es que uno discuta y el otro no, sino cómo discuten y cómo se reconcilian" },
              { frente: "¿Cuáles son los cuatro hábitos que dañan la comunicación?", reverso: "La crítica, el desprecio, la defensiva y el silencio que castiga.", apoyo: "Dañan la crítica, el desprecio, la defensiva y el silencio que castiga" },
              { frente: "¿Cómo pide Pablo que se traten, en Efesios 4:32?", reverso: "«Antes sed benignos unos con otros, misericordiosos, perdonándoos unos a otros»", apoyo: "«Antes sed benignos unos con otros, misericordiosos, perdonándoos unos a otros»" },
              { frente: "En una conversación difícil, ¿qué hace el otro antes de responder?", reverso: "Repite lo que entendió.", apoyo: "Paso 3, escuchar y repetir: el otro repite lo que entendió antes de responder" },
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
            consigna: "¿Daña la comunicación o la sana? Lleva cada frase a su grupo.",
            grupos: ["Daña la comunicación", "Sana la comunicación"],
            frases: [
              { texto: "La crítica que ataca a la persona", grupo: 0 },
              { texto: "El desprecio, las burlas y los gestos de superioridad", grupo: 0 },
              { texto: "Ponerse a la defensiva", grupo: 0 },
              { texto: "El silencio que castiga", grupo: 0 },
              { texto: "La queja que habla de un hecho", grupo: 1 },
              { texto: "El respeto, aun en el desacuerdo", grupo: 1 },
              { texto: "Reconocer la parte de responsabilidad", grupo: 1 },
              { texto: "Pedir una pausa y volver a hablar con calma", grupo: 1 },
            ],
            apoyo: "Dañan la crítica, el desprecio, la defensiva y el silencio que castiga; sanan la queja sin ataque, el respeto, la responsabilidad y la pausa",
            explica: "Dañan la crítica que ataca a la persona, el desprecio, ponerse a la defensiva y el silencio que castiga; sanan la queja que habla de un hecho, el respeto, reconocer la propia responsabilidad y pedir una pausa.",
          },
          {
            consigna: "Una pareja discute. ¿Lo que dice o hace cada uno daña la comunicación o la sana? Lleva cada frase a su grupo.",
            grupos: ["Daña la comunicación", "Sana la comunicación"],
            frases: [
              { texto: "Eres un egoísta y siempre lo has sido", grupo: 0, explica: "Es una crítica que ataca a la persona." },
              { texto: "Poner los ojos en blanco mientras el otro habla", grupo: 0, explica: "Es desprecio, un gesto de superioridad." },
              { texto: "Yo no hice nada: la culpa es toda tuya", grupo: 0, explica: "Es ponerse a la defensiva." },
              { texto: "No hablarle en tres días para que aprenda", grupo: 0, explica: "Es el silencio que castiga." },
              { texto: "Me dolió que no llamaras", grupo: 1, explica: "Es la queja que habla de un hecho." },
              { texto: "Tienes razón en esto: yo también fallé", grupo: 1, explica: "Es reconocer la parte de responsabilidad." },
              { texto: "Necesito una pausa; hablemos cuando estemos calmados", grupo: 1, explica: "Es pedir una pausa y volver a hablar con calma." },
              { texto: "No estoy de acuerdo, pero te respeto", grupo: 1, explica: "Es el respeto, aun en el desacuerdo." },
            ],
            apoyo: "Daña la crítica que ataca a la persona; sana la queja que habla de un hecho: me dolió que no llamaras",
            explica: "Atacar a la persona, burlarse, ponerse a la defensiva y castigar con el silencio dañan; hablar de un hecho, reconocer la propia parte, pedir una pausa y respetar aun en el desacuerdo sanan.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los cinco pasos de una conversación difícil, como los enseña la lección.",
            pasos: [
              "Elegir el momento, cuando los dos estén calmados",
              "Hablar de uno mismo, sin acusar al otro",
              "Escuchar y repetir lo que se entendió",
              "Buscar un acuerdo pequeño",
              "Cerrar con perdón y oración",
            ],
            apoyo: "Una conversación difícil elige el momento, habla de uno mismo, escucha y repite, busca un acuerdo pequeño y cierra con perdón",
            explica: "Primero se elige el momento, cuando los dos estén calmados; después cada uno habla de sí mismo, el otro repite lo que entendió, se busca un acuerdo pequeño y se cierra con perdón y oración.",
          },
          {
            consigna: "Sandra se siente sola porque Felipe llega tarde sin avisar. Ordena cómo conversan, como enseña la lección.",
            pasos: [
              "Esperan a la noche, cuando los dos ya están calmados",
              "Sandra dice: yo me siento sola cuando llegas tarde y no avisas",
              "Felipe repite lo que entendió antes de responder",
              "Acuerdan que Felipe avisará con un mensaje si va a llegar tarde",
              "Se piden perdón por lo que cada uno hizo mal, y oran juntos",
            ],
            apoyo: "Paso 2, hablar de uno mismo: yo me siento solo cuando llegas tarde y no avisas, en lugar de tú nunca piensas en mí",
            explica: "Eligen el momento, cuando los dos están calmados; Sandra habla de sí misma; Felipe repite lo que entendió; acuerdan algo pequeño, como avisar con un mensaje; y cierran con perdón y oración.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "La Biblia no prohíbe el enojo, pero le pone un límite de tiempo. ¿Cuál es? Toca las palabras que lo dicen.",
            texto: "Airaos, pero no pequéis; [[no se ponga el sol sobre vuestro enojo]]",
            apoyo: "Los conflictos no se guardan para mañana",
            ref: "Efesios 4:26",
            explica: "«Airaos, pero no pequéis; no se ponga el sol sobre vuestro enojo»: los conflictos no se guardan para mañana.",
          },
          {
            consigna: "En una discusión, ¿qué palabras sí pueden salir de la boca, según Efesios 4:29? Toca las palabras que lo dicen.",
            texto: "Ninguna palabra corrompida salga de vuestra boca, sino [[la que sea buena para la necesaria edificación]]",
            apoyo: "Las palabras construyen o destruyen",
            ref: "Efesios 4:29",
            explica: "Las palabras construyen o destruyen: «Ninguna palabra corrompida salga de vuestra boca, sino la que sea buena para la necesaria edificación».",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa las maneras en que cada persona siente el amor, según Gary Chapman.",
            texto: "Cada persona siente el amor de una manera distinta: con palabras de afirmación, con tiempo de [[calidad]], con [[regalos]], con actos de [[servicio]] o con el contacto físico.",
            distractores: ["espera", "reproches", "castigo"],
            errores: {
              espera: "Chapman habla de tiempo de calidad.",
              reproches: "Uno de los lenguajes del amor son los regalos.",
              castigo: "Chapman habla de actos de servicio.",
            },
            apoyo: "cada persona siente el amor de una manera distinta: con palabras de afirmación, con tiempo de calidad, con regalos, con actos de servicio o con el contacto físico",
            explica: "Gary Chapman, en Los 5 lenguajes del amor, explica que cada persona siente el amor de una manera distinta: con palabras de afirmación, con tiempo de calidad, con regalos, con actos de servicio o con el contacto físico.",
          },
          {
            consigna: "Completa lo que pasa muchas veces en un matrimonio, según Chapman.",
            texto: "Muchas veces los dos se [[aman]], pero cada uno lo expresa en un [[idioma]] que el otro no entiende. Ayudarlos a descubrir el lenguaje del otro abre [[caminos]].",
            distractores: ["odian", "secreto", "heridas"],
            errores: {
              odian: "Muchas veces los dos se aman, pero no se entienden.",
              secreto: "Cada uno expresa el amor en un idioma que el otro no entiende.",
              heridas: "Ayudarlos a descubrir el lenguaje del otro abre caminos.",
            },
            apoyo: "Muchas veces los dos se aman, pero cada uno lo expresa en un idioma que el otro no entiende",
            explica: "Muchas veces los dos se aman, pero cada uno lo expresa en un idioma que el otro no entiende; ayudarlos a descubrir el lenguaje del otro abre caminos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un esposo te dice: Trabajo doble turno para que no le falte nada a mi esposa, y ella dice que no la amo porque nunca estamos juntos.",
            pregunta: "¿Cómo lo ayudas?",
            opciones: [
              { texto: "Le muestras que tal vez ella siente el amor con tiempo de calidad.", bien: true, explica: "Cada persona siente el amor de una manera distinta: él lo expresa con actos de servicio, y ella quizá lo siente con tiempo de calidad." },
              { texto: "Le dices que ella exagera, porque con su trabajo ya le muestra amor.", explica: "Muchas veces los dos se aman, pero cada uno lo expresa en un idioma que el otro no entiende." },
              { texto: "Le das la razón a él, y hablarás con ella para que deje de quejarse.", explica: "No te conviertas en juez de quién tiene la razón: tu tarea es ayudarlos a escucharse." },
              { texto: "Le pides que trabaje todavía más, para que a ella no le falte nada.", explica: "Más trabajo es el mismo idioma: ayudarlos a descubrir el lenguaje del otro abre caminos." },
            ],
            apoyo: "Ayudarlos a descubrir el lenguaje del otro abre caminos",
            explica: "Muchas veces los dos se aman, pero cada uno lo expresa en un idioma que el otro no entiende. Ayudarlos a descubrir el lenguaje del otro abre caminos.",
          },
          {
            caso: "Una esposa te dice: Le dejo notas de cariño cada día, pero mi esposo dice que se siente amado cuando lo abrazo o le tomo la mano.",
            pregunta: "¿Qué le explicas?",
            opciones: [
              { texto: "Que él siente el amor con el contacto físico, y ella con palabras.", bien: true, explica: "Cada persona siente el amor de una manera distinta: ella lo expresa con palabras de afirmación, y él lo siente con el contacto físico." },
              { texto: "Que su esposo no valora sus notas, y que ella deje ya de escribírselas.", explica: "Muchas veces los dos se aman, pero cada uno lo expresa en un idioma que el otro no entiende." },
              { texto: "Que las notas bastan: si él no las entiende, el problema es de él.", explica: "No se trata de quién tiene la culpa: ayudarlos a descubrir el lenguaje del otro abre caminos." },
              { texto: "Que tú le dirás a él que las notas son la única forma de amar.", explica: "No te conviertas en juez de quién tiene la razón: cada persona siente el amor de una manera distinta." },
            ],
            apoyo: "explica que cada persona siente el amor de una manera distinta",
            explica: "Cada persona siente el amor de una manera distinta. Ayudarlos a descubrir el lenguaje del otro abre caminos.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Una conversación difícil elige el momento, habla de uno mismo, escucha y repite, busca un acuerdo pequeño y cierra con perdón",
            ref: "Efesios 4:26",
            clave: {
              id: "pr-familia-consejeria-1-3-a7-1",
              tipo: "corta",
              pregunta: "Un matrimonio discute a gritos y después no se habla por días. ¿Cómo les enseñas a tener una conversación difícil sin herirse?",
              ideas: [
                { id: "momento", peso: 34, texto: "Elegir el momento, cuando los dos estén calmados, y hablar de uno mismo.", formas: ["el momento", "esten calmados", "estemos calmados", "estar calmados", "con calma", "tranquil*", "de uno mismo", "de si mismo", "de si misma", "yo me siento"] },
                { id: "escuchar", peso: 33, texto: "Escuchar y repetir lo que se entendió antes de responder.", formas: ["escuch*", "repet*", "repit*", "lo que entendi*"] },
                { id: "perdon", peso: 33, texto: "Buscar un acuerdo pequeño y cerrar con perdón y oración.", formas: ["acuerdo", "perdon*", "orar*", "oracion", "oren"] },
              ],
              modelo: "Les enseño a elegir el momento, cuando los dos estén calmados, y a hablar de uno mismo. El otro escucha y repite lo que entendió antes de responder. Después buscan un acuerdo pequeño y cierran con perdón y oración.",
            },
          },
          {
            apoyo: "Paso 1, elegir el momento: no en medio de la discusión, sino cuando los dos estén calmados",
            ref: "Efesios 4:26",
            clave: {
              id: "pr-familia-consejeria-1-3-a7-2",
              tipo: "corta",
              pregunta: "Una esposa te dice: Cuando mi esposo llega tarde, le grito apenas abre la puerta. ¿Qué le enseñas para hablar del tema sin herirse?",
              ideas: [
                { id: "momento", peso: 50, texto: "Elegir el momento: no en medio de la discusión, sino cuando los dos estén calmados.", formas: ["el momento", "esten calmados", "estemos calmados", "estar calmados", "con calma", "tranquil*", "pausa"] },
                { id: "uno", peso: 50, texto: "Hablar de sí misma, como yo me siento sola cuando llegas tarde, en lugar de acusarlo.", formas: ["de si misma", "de uno mismo", "de ella misma", "yo me siento", "me siento (sola|solo|triste|mal|herida)", "como se siente", "lo que siente", "sin acusar*", "sin atacar*", "en lugar de (acusar*|atacar*|gritar*)", "en vez de (acusar*|atacar*|gritar*)"] },
              ],
              modelo: "Le enseño a elegir el momento: no en medio de la discusión, sino cuando los dos estén calmados. Y a hablar de sí misma, diciendo yo me siento sola cuando llegas tarde, en lugar de acusarlo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. La infidelidad, el perdón y la restauración
    "familia-consejeria-1-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué es el perdón, según la lección?", reverso: "Una decisión delante de Dios de no cobrar la deuda.", apoyo: "El perdón: es una decisión delante de Dios de no cobrar la deuda; no depende de que el otro cambie" },
              { frente: "¿Cómo se reconstruye la confianza?", reverso: "Con el tiempo y con hechos.", apoyo: "La confianza: se reconstruye con el tiempo y con hechos; no se puede exigir de inmediato" },
              { frente: "¿A quiénes necesita la reconciliación?", reverso: "A los dos: el que falló se arrepiente y el herido vuelve a confiar poco a poco.", apoyo: "La reconciliación: necesita a los dos; el que falló se arrepiente de verdad y el herido decide volver a confiar poco a poco" },
              { frente: "¿Sana la herida en un día cuando alguien perdona?", reverso: "No: perdonar no significa que la herida sana en un día.", apoyo: "Perdonar no significa que la herida sana en un día" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué muestra la historia de Oseas?", reverso: "Que el amor de Dios puede restaurar lo que parecía perdido.", apoyo: "La historia de Oseas muestra que el amor de Dios puede restaurar lo que parecía perdido" },
              { frente: "¿Qué necesita escuchar la persona herida por una infidelidad?", reverso: "Que no tuvo la culpa de la infidelidad del otro.", apoyo: "La persona herida necesita escuchar que no tuvo la culpa de la infidelidad del otro" },
              { frente: "¿Qué necesita escuchar el que falló?", reverso: "Que hay perdón en Cristo, aunque las consecuencias no desaparezcan.", apoyo: "Y el que falló necesita escuchar que hay perdón en Cristo, aunque las consecuencias no desaparezcan" },
              { frente: "¿Con qué acompaña el consejero el camino de la restauración?", reverso: "Con verdad y con esperanza.", apoyo: "El consejero acompaña ese camino con verdad y con esperanza" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Habla del perdón, de la confianza o de la reconciliación? Lleva cada frase a su grupo.",
            grupos: ["El perdón", "La confianza", "La reconciliación"],
            frases: [
              { texto: "Es una decisión delante de Dios", grupo: 0 },
              { texto: "Es no cobrar la deuda", grupo: 0 },
              { texto: "No depende de que el otro cambie", grupo: 0 },
              { texto: "Se reconstruye con el tiempo y con hechos", grupo: 1 },
              { texto: "No se puede exigir de inmediato", grupo: 1 },
              { texto: "Necesita a los dos", grupo: 2 },
              { texto: "El que falló se arrepiente de verdad", grupo: 2 },
            ],
            apoyo: "El perdón es una decisión delante de Dios, la confianza se reconstruye con tiempo y hechos, y la reconciliación necesita a los dos",
            explica: "El perdón es una decisión delante de Dios de no cobrar la deuda y no depende de que el otro cambie; la confianza se reconstruye con el tiempo y con hechos; y la reconciliación necesita a los dos.",
          },
          {
            consigna: "Elena fue herida por la infidelidad de Raúl. ¿Cada frase habla del perdón, de la confianza o de la reconciliación? Lleva cada frase a su grupo.",
            grupos: ["El perdón", "La confianza", "La reconciliación"],
            frases: [
              { texto: "Elena decide delante de Dios no cobrarle la deuda", grupo: 0 },
              { texto: "Elena perdona aunque Raúl todavía no haya cambiado", grupo: 0 },
              { texto: "Elena perdona como Cristo la perdonó a ella", grupo: 0 },
              { texto: "Raúl muestra con hechos, mes tras mes, que dice la verdad", grupo: 1 },
              { texto: "Elena todavía no le cree, y Raúl no se lo exige", grupo: 1 },
              { texto: "Raúl se arrepiente de verdad y los dos quieren seguir juntos", grupo: 2 },
              { texto: "Los dos trabajan juntos para restaurar el matrimonio", grupo: 2 },
            ],
            apoyo: "La reconciliación: necesita a los dos; el que falló se arrepiente de verdad y el herido decide volver a confiar poco a poco",
            explica: "Perdonar es una decisión de Elena delante de Dios, aunque Raúl no haya cambiado; la confianza se reconstruye con el tiempo y con hechos, sin exigirla; y la reconciliación necesita a los dos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos del camino de la restauración después de una infidelidad, como los enseña la lección.",
            pasos: [
              "Terminar la otra relación del todo, sin contacto",
              "Confesar y pedir perdón, sin culpar a nadie",
              "Dejar a la vista el teléfono, las cuentas y los horarios",
              "Ir a consejería con el pastor y, muchas veces, con un profesional",
              "Dar tiempo, con paciencia en los días malos",
              "Renovar el pacto cuando los dos estén listos",
            ],
            apoyo: "La restauración pide terminar la relación, confesar, transparencia, consejería, tiempo y, al final, renovar el pacto",
            explica: "Primero se termina la relación, sin contacto; después se confiesa y se pide perdón; luego vienen la transparencia, la consejería y el tiempo; y al final, cuando los dos están listos, pueden renovar el pacto.",
          },
          {
            consigna: "Mario le fue infiel a Beatriz, y los dos quieren restaurar su matrimonio. Ordena su camino, como enseña la lección.",
            pasos: [
              "Mario corta la otra relación y no vuelve a tener contacto",
              "Mario confiesa y pide perdón, sin culpar a Beatriz",
              "Mario deja a la vista su teléfono, sus cuentas y sus horarios",
              "Los dos empiezan la consejería con el pastor",
              "Beatriz tiene días buenos y días malos, y Mario es paciente",
              "Los dos renuevan sus promesas delante de Dios",
            ],
            apoyo: "Paso 6, renovar el pacto: cuando los dos están listos, pueden renovar sus promesas delante de Dios",
            explica: "Mario corta la relación, confiesa sin culpar a nadie y deja todo a la vista; los dos van a consejería; Mario tiene paciencia con los días malos de Beatriz; y, cuando están listos, renuevan sus promesas delante de Dios.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El consejero acompaña ese camino con verdad y con esperanza",
            ref: "Oseas 3:1",
            titulo: "Después de la confesión",
            relato: [
              "Gustavo y Patricia llevan doce años casados. Hace un mes, Patricia descubrió que Gustavo tenía una relación con una compañera de trabajo.",
              "Gustavo dice que está arrepentido y quiere salvar su matrimonio. Patricia está muy herida, pero acepta venir a la consejería.",
              "En la primera cita, Gustavo dice: Voy a seguir hablando con ella, pero solo por el trabajo. Y si Patricia me hubiera atendido mejor, esto no habría pasado.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices a Gustavo sobre la otra relación?",
                opciones: [
                  { texto: "Que la restauración empieza por cortarla del todo, sin contacto.", bien: true, explica: "El primer paso es terminar la relación: el que fue infiel la corta del todo, sin contacto." },
                  { texto: "Que puede seguir en contacto con ella, mientras sea solo de trabajo.", explica: "El que fue infiel corta la relación del todo, sin contacto." },
                  { texto: "Que no se preocupe: con el tiempo, esa relación se va a apagar sola.", explica: "La restauración empieza por terminar la relación del todo, sin contacto." },
                ],
                apoyo: "Paso 1, terminar la relación: el que fue infiel la corta del todo, sin contacto",
                explica: "El primer paso del camino de la restauración es terminar la relación: el que fue infiel la corta del todo, sin contacto.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices a Gustavo cuando culpa a Patricia?",
                opciones: [
                  { texto: "Que confiese y pida perdón sin culpar a Patricia ni a nadie más.", bien: true, explica: "El que falló confiesa y pide perdón sin culpar al otro ni a las circunstancias." },
                  { texto: "Que tiene algo de razón, y que Patricia también debe pedirle perdón.", explica: "La persona herida necesita escuchar que no tuvo la culpa de la infidelidad del otro." },
                  { texto: "Que no hace falta confesar nada: basta con que no lo vuelva a hacer.", explica: "El segundo paso es confesar y pedir perdón, sin culpar a nadie." },
                ],
                apoyo: "Paso 2, confesar y pedir perdón: sin culpar al otro ni a las circunstancias",
                explica: "El que falló confiesa y pide perdón sin culpar al otro ni a las circunstancias. Y la persona herida necesita escuchar que no tuvo la culpa de la infidelidad del otro.",
              },
              {
                tipo: "situacion",
                pregunta: "Patricia te pregunta: ¿Tengo que confiar en él otra vez desde mañana?",
                opciones: [
                  { texto: "Que la confianza se reconstruye con el tiempo y con hechos.", bien: true, explica: "La confianza no se puede exigir de inmediato: se reconstruye con el tiempo y con hechos." },
                  { texto: "Que sí: si de verdad lo perdona, tiene que confiar en él desde ya.", explica: "Perdonar no significa que la herida sana en un día, y la confianza no se puede exigir de inmediato." },
                  { texto: "Que no: después de una infidelidad, ya nunca podrá volver a confiar.", explica: "La confianza se reconstruye con el tiempo y con hechos, y el amor de Dios puede restaurar lo que parecía perdido." },
                ],
                apoyo: "La confianza: se reconstruye con el tiempo y con hechos; no se puede exigir de inmediato",
                explica: "Perdonar no significa que la herida sana en un día: la confianza se reconstruye con el tiempo y con hechos, y no se puede exigir de inmediato.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, transparencia: el teléfono, las cuentas y los horarios quedan a la vista",
                clave: {
                  id: "pr-familia-consejeria-1-4-a4-1",
                  tipo: "corta",
                  pregunta: "Después de cortar la relación y confesar, ¿qué pasos siguen en el camino de Gustavo y Patricia?",
                  ideas: [
                    { id: "transparencia", peso: 34, texto: "Transparencia: el teléfono, las cuentas y los horarios quedan a la vista.", formas: ["transparen*", "a la vista", "telefono", "celular", "las cuentas", "horarios"] },
                    { id: "consejeria", peso: 33, texto: "Consejería con el pastor y, muchas veces, con un consejero profesional.", formas: ["consejer*", "pastor", "profesional", "terap*"] },
                    { id: "tiempo", peso: 33, texto: "Tiempo y paciencia, y al final renovar el pacto delante de Dios.", formas: ["tiempo", "pacien*", "renov*", "dias (buenos|malos)", "pacto", "promesas"] },
                  ],
                  modelo: "Sigue la transparencia, con el teléfono, las cuentas y los horarios a la vista, y la consejería con el pastor y un profesional. Después viene el tiempo, con paciencia en los días malos, y al final pueden renovar el pacto delante de Dios.",
                },
              },
            ],
          },
          {
            apoyo: "Algunos matrimonios se rompen; otros, con mucho trabajo y con la gracia de Dios, se restauran",
            ref: "Colosenses 3:13",
            titulo: "Una pareja que quiere volver a empezar",
            relato: [
              "Hace unos meses, Norma le fue infiel a su esposo, Ernesto. Ya cortó esa relación, le confesó todo y le pidió perdón sin excusas.",
              "Ernesto quiere seguir casado, pero hay días en que no puede dejar de pensar en lo que pasó. Norma se desespera: dice que él ya debería haberlo superado.",
              "Los dos te piden que los sigas acompañando.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices a Norma sobre los días malos de Ernesto?",
                opciones: [
                  { texto: "Que él puede tener días buenos y malos, y que ella tenga paciencia.", bien: true, explica: "En el camino de la restauración, el herido puede tener días buenos y días malos, y el que falló tiene paciencia." },
                  { texto: "Que tiene razón: si él la perdonó, ya no debería tener días malos.", explica: "Perdonar no significa que la herida sana en un día." },
                  { texto: "Que lo mejor es no hablar más del tema, para que él lo olvide pronto.", explica: "La restauración pide tiempo: el herido puede tener días buenos y días malos." },
                ],
                apoyo: "Paso 5, tiempo: el herido puede tener días buenos y días malos; el que falló tiene paciencia",
                explica: "Perdonar no significa que la herida sana en un día: el herido puede tener días buenos y días malos, y el que falló tiene paciencia.",
              },
              {
                tipo: "situacion",
                pregunta: "Ernesto te pregunta qué puede hacer Norma para que él vuelva a confiar. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que haya transparencia: teléfono, cuentas y horarios a la vista.", bien: true, explica: "La confianza se reconstruye con el tiempo y con hechos, y la transparencia deja todo a la vista." },
                  { texto: "Que ella le jure muchas veces, cada día, que nunca más lo volverá a hacer.", explica: "La confianza se reconstruye con el tiempo y con hechos, no con promesas que se repiten." },
                  { texto: "Que nada: después de una infidelidad la confianza ya no vuelve nunca más.", explica: "La confianza se reconstruye con el tiempo y con hechos." },
                ],
                apoyo: "Paso 3, transparencia: el teléfono, las cuentas y los horarios quedan a la vista",
                explica: "La confianza se reconstruye con el tiempo y con hechos: la transparencia deja a la vista el teléfono, las cuentas y los horarios.",
              },
              {
                tipo: "situacion",
                pregunta: "Pasa un año, y los dos se sienten listos para un nuevo comienzo. ¿Qué les propones?",
                opciones: [
                  { texto: "Que renueven sus promesas delante de Dios.", bien: true, explica: "Es el sexto paso: cuando los dos están listos, pueden renovar sus promesas delante de Dios." },
                  { texto: "Que hagan como si nada hubiera pasado, sin hablarlo.", explica: "La restauración termina con un paso claro: renovar el pacto delante de Dios." },
                  { texto: "Que esperen otros diez años antes de pensar en eso.", explica: "Cuando los dos están listos, pueden renovar sus promesas delante de Dios." },
                ],
                apoyo: "Paso 6, renovar el pacto: cuando los dos están listos, pueden renovar sus promesas delante de Dios",
                explica: "Cuando los dos están listos, pueden renovar sus promesas delante de Dios: es el último paso del camino de la restauración.",
              },
              {
                tipo: "explica",
                apoyo: "La historia de Oseas muestra que el amor de Dios puede restaurar lo que parecía perdido",
                clave: {
                  id: "pr-familia-consejeria-1-4-a4-2",
                  tipo: "corta",
                  pregunta: "¿Qué esperanza les das a Norma y Ernesto, según la historia de Oseas y el modelo del perdón?",
                  ideas: [
                    { id: "restaurar", peso: 50, texto: "Que el amor de Dios puede restaurar lo que parecía perdido, como en la historia de Oseas.", formas: ["restaur*", "parecia perdido", "lo que parecia", "volver a empezar"] },
                    { id: "perdon", peso: 50, texto: "Que pueden perdonarse como Cristo los perdonó, aunque la herida no sane en un día.", formas: ["como cristo", "cristo (nos|los|me|te|les|la|lo) perdon*", "perdon* como", "de la manera que cristo", "perdon* de cristo", "perdon* en cristo"] },
                  ],
                  modelo: "Les doy la esperanza de que el amor de Dios puede restaurar lo que parecía perdido, como en la historia de Oseas. Y que pueden perdonarse como Cristo los perdonó, aunque la herida no sane en un día.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une a cada uno con lo que dice la lección sobre el divorcio.",
            pares: [
              ["Dios", "Aborrece el repudio; su plan es un matrimonio para toda la vida"],
              ["Jesús", "Habló de una excepción: «salvo por causa de fornicación»"],
              ["Pablo", "Habló del creyente abandonado por un cónyuge que no cree"],
              ["Las iglesias evangélicas", "No aplican igual los textos sobre el divorcio"],
              ["Los pastores", "Acompañan cada caso, con la Biblia y con misericordia"],
            ],
            apoyo: "Sobre el divorcio, Jesús habló de la fornicación y Pablo del abandono del incrédulo; las iglesias no los aplican igual, y cada caso lo acompañan los pastores",
            explica: "Dios aborrece el repudio y su plan es un matrimonio para toda la vida; Jesús habló de una excepción, y Pablo, del creyente abandonado por un cónyuge que no cree. Las iglesias no aplican estos textos del mismo modo, y cada caso lo acompañan los pastores.",
          },
          {
            consigna: "Une cada texto o persona con lo que enseña la lección.",
            pares: [
              ["Mateo 19:9", "Jesús habló de una excepción"],
              ["1 Corintios 7:15", "El creyente abandonado por un cónyuge que no cree"],
              ["La declaración de fe (artículo 14)", "El matrimonio es un pacto para toda la vida"],
              ["El consejero", "No decide solo ni promete lo que no le corresponde"],
              ["Un nuevo matrimonio", "En los dos casos de Jesús y Pablo, unas iglesias lo permiten y otras no"],
            ],
            apoyo: "El consejero no decide solo ni promete lo que no le corresponde",
            explica: "En Mateo 19:9 Jesús habló de una excepción, y en 1 Corintios 7:15 Pablo habló del creyente abandonado. La declaración de fe enseña que el matrimonio es un pacto para toda la vida; sobre un nuevo matrimonio, unas iglesias lo permiten en esos casos y otras no, y el consejero no decide solo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un hermano divorciado te dice: Mi esposa me dejó porque no cree en Dios. Dime tú que ya me puedo volver a casar.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que cada caso lo acompañan los pastores, y lo llevarás a hablar con ellos.", bien: true, explica: "Cómo se aplica a cada caso de divorcio y de nuevo matrimonio lo acompañan los pastores, con la Biblia y con misericordia." },
              { texto: "Que sí puede, porque Pablo habló del creyente abandonado por el que no cree.", explica: "Pablo habló de ese caso, pero las iglesias no aplican estos textos del mismo modo: el consejero no promete lo que no le corresponde." },
              { texto: "Que no puede, porque ninguna iglesia evangélica permite un nuevo matrimonio.", explica: "No es así: sobre un nuevo matrimonio, unas iglesias lo permiten en esos casos y otras no." },
              { texto: "Que eso no le importa a la iglesia, y que decida él solo lo que quiera.", explica: "Cada caso lo acompañan los pastores, con la Biblia y con misericordia." },
            ],
            apoyo: "Cómo se aplica a cada caso de divorcio y de nuevo matrimonio lo acompañan los pastores, con la Biblia y con misericordia",
            explica: "El consejero no decide solo ni promete lo que no le corresponde: cada caso lo acompañan los pastores, con la Biblia y con misericordia.",
          },
          {
            caso: "Un joven del grupo de matrimonios te dice: En mi otra iglesia enseñaban distinto sobre el divorcio. ¿Cuál de las dos está equivocada?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que las iglesias no aplican igual los textos sobre el divorcio.", bien: true, explica: "Las iglesias evangélicas no aplican estos textos del mismo modo, sobre todo sobre un nuevo matrimonio; cada caso lo acompañan los pastores." },
              { texto: "Que su otra iglesia está equivocada, porque solo hay una posición.", explica: "La lección explica con respeto que las iglesias no aplican estos textos del mismo modo." },
              { texto: "Que la Biblia no dice nada del divorcio, y por eso cada uno opina.", explica: "La Biblia sí habla: Dios aborrece el repudio, Jesús habló de una excepción y Pablo, del creyente abandonado." },
              { texto: "Que en esto todas las iglesias evangélicas piensan exactamente igual.", explica: "No es así: sobre un nuevo matrimonio, unas iglesias lo permiten en esos casos y otras no." },
            ],
            apoyo: "Las iglesias evangélicas no aplican estos textos del mismo modo, sobre todo sobre un nuevo matrimonio: unas lo permiten en esos casos y otras no",
            explica: "La Biblia enseña que Dios aborrece el repudio, y Jesús y Pablo hablaron de dos casos; las iglesias evangélicas no aplican estos textos del mismo modo, y cada caso lo acompañan los pastores.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El perdón es una decisión delante de Dios, la confianza se reconstruye con tiempo y hechos, y la reconciliación necesita a los dos",
            ref: "Colosenses 3:13",
            clave: {
              id: "pr-familia-consejeria-1-4-a7-1",
              tipo: "corta",
              pregunta: "¿En qué se diferencian el perdón, la confianza y la reconciliación después de una infidelidad?",
              ideas: [
                { id: "perdon", peso: 34, texto: "El perdón es una decisión delante de Dios de no cobrar la deuda, y no depende de que el otro cambie.", formas: ["decision", "decid*", "no cobrar", "cobrar la deuda", "delante de dios", "no depende"] },
                { id: "confianza", peso: 33, texto: "La confianza se reconstruye con el tiempo y con hechos, y no se puede exigir de inmediato.", formas: ["reconstru*", "con el tiempo", "con tiempo", "con hechos", "no se puede exigir", "no se exige", "poco a poco"] },
                { id: "reconciliacion", peso: 33, texto: "La reconciliación necesita a los dos: el que falló se arrepiente de verdad.", formas: ["necesita a los dos", "necesita de los dos", "requiere a los dos", "de los dos", "los dos", "ambos", "arrepient*", "arrepent*"] },
              ],
              errores: [
                { id: "igual", texto: "Perdonar no es lo mismo que confiar: la confianza se reconstruye con el tiempo y con hechos.", formas: ["son lo mismo", "es lo mismo", "son iguales", "confiar de inmediato", "confiar enseguida"], anula: "confianza" },
              ],
              modelo: "El perdón es una decisión delante de Dios de no cobrar la deuda, y no depende de que el otro cambie. La confianza se reconstruye con el tiempo y con hechos. Y la reconciliación necesita a los dos: el que falló se arrepiente de verdad.",
            },
          },
          {
            apoyo: "Perdonar no significa que la herida sana en un día",
            ref: "Colosenses 3:13",
            clave: {
              id: "pr-familia-consejeria-1-4-a7-2",
              tipo: "corta",
              pregunta: "Una esposa herida te dice: Si lo perdono, tengo que confiar en él otra vez desde mañana. ¿Qué le explicas?",
              ideas: [
                { id: "perdon", peso: 50, texto: "Que perdonar es una decisión delante de Dios de no cobrar la deuda, y no significa que la herida sana en un día.", formas: ["decision", "decid*", "no cobrar", "cobrar la deuda", "delante de dios", "no significa", "en un dia", "no depende"] },
                { id: "confianza", peso: 50, texto: "Que la confianza se reconstruye con el tiempo y con hechos, y no se le puede exigir de inmediato.", formas: ["reconstru*", "con el tiempo", "con tiempo", "con hechos", "poco a poco", "no se (puede|debe) exigir", "no (tiene|tienes|tendra|debe|debes) que confiar", "no es lo mismo", "no son lo mismo"] },
              ],
              errores: [
                { id: "desde-ya", texto: "La confianza no se puede exigir de inmediato: se reconstruye con el tiempo y con hechos.", formas: ["(tiene|tienes|debe|debes) que confiar desde manana", "(debe|debes) confiar desde manana", "perdonar es confiar", "perdonar es lo mismo que confiar"], anula: "confianza" },
              ],
              modelo: "Le explico que perdonar es una decisión delante de Dios de no cobrar la deuda, pero no significa que la herida sana en un día. La confianza se reconstruye con el tiempo y con hechos, y no se le puede exigir de inmediato.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. La violencia en el hogar
    "familia-consejeria-1-5": [
      {
        id: "a1",
        objetivo: 1,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Ante la violencia en el hogar, ¿qué se pone primero?", reverso: "La seguridad de la víctima y la de sus hijos.", apoyo: "Primero, la seguridad de la víctima y la de sus hijos" },
              { frente: "¿Qué se le dice a la víctima al creerle y agradecerle?", reverso: "Que no es su culpa y que hizo bien en contarlo.", apoyo: "Paso 1, creerle y agradecerle: decirle que no es su culpa y que hizo bien en contarlo" },
              { frente: "¿Qué lleva un plan de seguridad?", reverso: "Un lugar adonde ir, documentos, dinero y un teléfono.", apoyo: "Paso 4, ayudarla con un plan de seguridad: un lugar adonde ir, documentos, dinero y un teléfono, con la ayuda de la línea o de un refugio" },
              { frente: "¿Qué no se propone mientras haya violencia?", reverso: "Una consejería de pareja, porque puede aumentar el peligro.", apoyo: "Paso 5, no confrontar solo al agresor ni proponer una consejería de pareja mientras haya violencia: eso puede aumentar el peligro" },
            ],
          },
          {
            tarjetas: [
              { frente: "Si hay peligro inmediato, ¿qué se hace?", reverso: "Se llama al 911.", apoyo: "Si hay peligro inmediato, se llama al 911" },
              { frente: "¿Qué línea, confidencial y también en español, se le da a la víctima?", reverso: "La Línea Nacional sobre la Violencia Doméstica, 1-800-799-7233.", apoyo: "Paso 3, darle la Línea Nacional sobre la Violencia Doméstica, 1-800-799-7233, que atiende las 24 horas, de manera confidencial y también en español; o escribir START al 88788" },
              { frente: "En Texas, ¿qué se hace si los hijos sufren maltrato?", reverso: "Se reporta como pide la ley, al 1-800-252-5400.", apoyo: "Paso 6, si los hijos sufren maltrato, reportarlo como pide la ley en Texas, a la línea 1-800-252-5400" },
              { frente: "¿Con qué rodea la iglesia a la víctima?", reverso: "Con oración, ayuda práctica y apoyo.", apoyo: "Paso 7, acompañarla: la iglesia la rodea con oración, ayuda práctica y apoyo, también si necesita una orden de protección de la corte" },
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
            consigna: "Une cada forma de la violencia en el hogar con lo que la lección dice de ella.",
            pares: [
              ["Física", "Golpes, empujones, encierros o amenazas con armas"],
              ["Emocional", "Insultos, humillaciones y aislamiento de la familia"],
              ["Sexual", "Obligar a la persona a lo que no quiere"],
              ["Económica", "Quitarle el dinero o prohibirle trabajar para dominarla"],
              ["El control", "Revisar el teléfono y decidir con quién habla y adónde va"],
            ],
            apoyo: "La violencia en el hogar puede ser física, emocional, sexual, económica o de control",
            explica: "La física son golpes, empujones, encierros o amenazas con armas; la emocional, insultos, humillaciones, amenazas y aislamiento; la sexual obliga a la persona a lo que no quiere; la económica le quita el dinero o le prohíbe trabajar; y el control decide con quién habla y adónde va.",
          },
          {
            consigna: "Une cada cosa que cuenta una víctima con la forma de violencia que es.",
            pares: [
              ["Me empuja y me encierra en el cuarto", "Física"],
              ["Me insulta y no me deja ver a mi familia", "Emocional"],
              ["Me quita el sueldo y controla cada gasto", "Económica"],
              ["Revisa mi teléfono y usa los celos para dominarme", "El control"],
            ],
            apoyo: "Emocional: insultos, humillaciones, amenazas y aislamiento de la familia y los amigos",
            explica: "Empujar y encerrar es violencia física; insultar y aislar de la familia es emocional; quitar el dinero y controlar cada gasto es económica; y revisar el teléfono y usar los celos para dominar es el control.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre las formas de la violencia en el hogar tiene un error. Tócala.",
            frases: [
              "La violencia física incluye golpes, empujones, encierros o amenazas con armas.",
              "Solo los golpes cuentan como violencia; los insultos y las humillaciones no.",
              "La violencia económica es quitarle el dinero o prohibirle trabajar para dominarla.",
              "El control es revisar el teléfono y decidir con quién habla y adónde va.",
            ],
            malo: 1,
            correccion: "Los insultos, las humillaciones, las amenazas y el aislamiento también son violencia: la violencia emocional.",
            apoyo: "Emocional: insultos, humillaciones, amenazas y aislamiento de la familia y los amigos",
            explica: "La violencia en el hogar puede ser física, emocional, sexual, económica o de control: no son solo los golpes.",
          },
          {
            consigna: "Una de estas frases sobre la violencia en el hogar tiene un error. Tócala.",
            frases: [
              "La violencia en el hogar también ocurre en familias que van a la iglesia.",
              "Muchas víctimas callan por miedo o por vergüenza.",
              "Usar los celos para dominar al cónyuge es una prueba de amor.",
              "Controlar cada gasto para dominar a la esposa es violencia económica.",
            ],
            malo: 2,
            correccion: "Usar los celos para dominar es una forma de violencia: el control.",
            apoyo: "El control: revisar el teléfono, decidir con quién habla y adónde va, y usar los celos para dominar",
            explica: "El control, que es revisar el teléfono, decidir con quién habla y adónde va, y usar los celos para dominar, es una de las formas de la violencia en el hogar.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ante una víctima, se le cree, se pregunta por su seguridad, se llama al 911 si hay peligro, se le da la Línea Nacional sobre la Violencia Doméstica, se arma un plan de seguridad",
            ref: "Colosenses 3:19",
            titulo: "Después del culto",
            relato: [
              "Al terminar el culto, Marisol se acerca a ti y a otra hermana del equipo de consejería de la iglesia.",
              "Con mucho miedo, les cuenta que su esposo la golpea cuando se enoja, y que esta noche no quiere volver a su casa. Tienen dos hijos pequeños.",
              "Les dice: Nadie me va a creer, porque él sirve en la iglesia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices primero?",
                opciones: [
                  { texto: "Que le crees, que no es su culpa y que hizo bien en contarlo.", bien: true, explica: "Lo primero es creerle y agradecerle: no es su culpa, e hizo bien en contarlo." },
                  { texto: "Que antes de creerle tienes que escuchar también la versión de su esposo.", explica: "Ante una víctima, se le cree: la iglesia debe ser un lugar seguro para decir la verdad." },
                  { texto: "Que piense qué hizo ella para que su esposo se enojara tanto.", explica: "Se le dice que no es su culpa y que hizo bien en contarlo." },
                ],
                apoyo: "Paso 1, creerle y agradecerle: decirle que no es su culpa y que hizo bien en contarlo",
                explica: "Lo primero es creerle y agradecerle: decirle que no es su culpa y que hizo bien en contarlo. La iglesia debe ser un lugar seguro para decir la verdad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le preguntas enseguida?",
                opciones: [
                  { texto: "Si ella o sus hijos corren peligro ahora.", bien: true, explica: "Se pregunta por su seguridad: ¿corre peligro ahora? ¿Y sus hijos? Si hay peligro inmediato, se llama al 911." },
                  { texto: "Desde cuándo no oran juntos como familia.", explica: "Lo primero es su seguridad y la de sus hijos." },
                  { texto: "Si se lo contó a alguien más de la iglesia.", explica: "Después de creerle, se pregunta por su seguridad y la de sus hijos." },
                ],
                apoyo: "Paso 2, preguntar por su seguridad: ¿corre peligro ahora? ¿Y sus hijos? Si hay peligro inmediato, se llama al 911",
                explica: "Se pregunta por su seguridad y la de sus hijos; si hay peligro inmediato, se llama al 911.",
              },
              {
                tipo: "situacion",
                pregunta: "Marisol te pide que hables con los dos juntos para arreglarlo. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que mientras haya violencia no se propone consejería de pareja.", bien: true, explica: "No se propone una consejería de pareja mientras haya violencia: eso puede aumentar el peligro." },
                  { texto: "Que sí, y que esta misma semana los reunirás a los dos en tu oficina.", explica: "Una consejería de pareja mientras haya violencia puede aumentar el peligro." },
                  { texto: "Que mejor irás tú solo a hablar con su esposo esta misma noche.", explica: "No se confronta solo al agresor: eso puede aumentar el peligro." },
                ],
                apoyo: "Paso 5, no confrontar solo al agresor ni proponer una consejería de pareja mientras haya violencia: eso puede aumentar el peligro",
                explica: "No se confronta solo al agresor ni se propone una consejería de pareja mientras haya violencia: eso puede aumentar el peligro.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, ayudarla con un plan de seguridad: un lugar adonde ir, documentos, dinero y un teléfono, con la ayuda de la línea o de un refugio",
                clave: {
                  id: "pr-familia-consejeria-1-5-a4-1",
                  tipo: "corta",
                  pregunta: "Marisol no quiere volver a su casa esta noche. ¿Cómo la ayudas, según la lección?",
                  ideas: [
                    { id: "linea", peso: 50, texto: "Le das la Línea Nacional sobre la Violencia Doméstica, 1-800-799-7233, que atiende las 24 horas y también en español.", formas: ["linea nacional", "violencia domestica", "799", "7233", "88788", "start", "24 horas"] },
                    { id: "plan", peso: 50, texto: "La ayudas con un plan de seguridad: un lugar adonde ir, documentos, dinero y un teléfono, con la línea o un refugio.", formas: ["plan de seguridad", "refugio", "lugar adonde", "lugar seguro", "lugar donde", "donde quedarse", "documentos"] },
                  ],
                  errores: [
                    { id: "volver", texto: "Primero, su seguridad y la de sus hijos: nunca se le pide que aguante por el bien del matrimonio.", formas: ["que (vuelva|regrese) a (su|la) casa", "que aguante", "que se sujete"], anula: "plan" },
                  ],
                  modelo: "Le doy la Línea Nacional sobre la Violencia Doméstica, 1-800-799-7233, que atiende las 24 horas y en español. Y la ayudo con un plan de seguridad: un lugar adonde ir, documentos, dinero y un teléfono, con la ayuda de un refugio.",
                },
              },
            ],
          },
          {
            apoyo: "Primero, la seguridad de la víctima y la de sus hijos",
            ref: "Salmos 11:5",
            titulo: "Un mensaje en la noche",
            relato: [
              "Sirves en la consejería de matrimonios de tu iglesia. Una noche, Lucía te escribe: Mi esposo me empujó y me amenazó; ahora salió, pero vuelve pronto. Los niños están conmigo.",
              "Lucía te cuenta que desde hace meses él le quita el dinero, le revisa el teléfono y no la deja ver a su familia. Y que también golpea a su hijo mayor.",
              "Te pide: No le digas a nadie; si él se entera, será peor.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Él vuelve pronto y Lucía tiene miedo. ¿Qué haces primero?",
                opciones: [
                  { texto: "Le preguntas si corre peligro ahora; si es así, se llama al 911.", bien: true, explica: "Se pregunta por su seguridad y la de sus hijos; si hay peligro inmediato, se llama al 911." },
                  { texto: "Le pides que espere a mañana para hablar con calma en la iglesia.", explica: "Primero, su seguridad y la de sus hijos: si hay peligro inmediato, se llama al 911." },
                  { texto: "Le aconsejas que ore para que su esposo llegue más tranquilo hoy.", explica: "Nunca se le dice a una víctima que ore para que el otro cambie mientras sigue en peligro." },
                ],
                apoyo: "Si hay peligro inmediato, se llama al 911",
                explica: "Se pregunta por su seguridad: ¿corre peligro ahora? ¿Y sus hijos? Si hay peligro inmediato, se llama al 911.",
              },
              {
                tipo: "situacion",
                pregunta: "Lucía te pide que no le digas a nadie, pero su hijo mayor también sufre golpes. ¿Qué haces?",
                opciones: [
                  { texto: "Le explicas que el maltrato del niño se reporta, como pide la ley.", bien: true, explica: "Si los hijos sufren maltrato, se reporta como pide la ley en Texas, a la línea 1-800-252-5400." },
                  { texto: "Le prometes que no se lo dirás a nadie, para que él no se enoje más.", explica: "Si los hijos sufren maltrato, se reporta como pide la ley en Texas." },
                  { texto: "Esperas a ver si el niño vuelve a recibir golpes antes de hacer algo.", explica: "Primero, la seguridad de la víctima y la de sus hijos: el maltrato de los hijos se reporta." },
                ],
                apoyo: "Paso 6, si los hijos sufren maltrato, reportarlo como pide la ley en Texas, a la línea 1-800-252-5400",
                explica: "Si los hijos sufren maltrato, se reporta como pide la ley en Texas, a la línea 1-800-252-5400.",
              },
              {
                tipo: "situacion",
                pregunta: "Al día siguiente, una hermana del equipo te dice que a Lucía hay que pedirle que aguante y se sujete más. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que eso nunca se dice: primero, su seguridad y la de sus hijos.", bien: true, explica: "Nunca se le dice a una víctima que aguante por el bien del matrimonio ni que se sujete más." },
                  { texto: "Que tiene razón, porque así se salva el matrimonio de los dos.", explica: "Nunca se le dice a una víctima que aguante por el bien del matrimonio." },
                  { texto: "Que mejor le diga que ore mucho, para que su esposo cambie pronto.", explica: "Nunca se le dice a una víctima que ore para que el otro cambie mientras sigue en peligro." },
                ],
                apoyo: "Nunca le digas a una víctima que aguante por el bien del matrimonio, que se sujete más o que ore para que el otro cambie mientras sigue en peligro",
                explica: "Nunca se le dice a una víctima que aguante por el bien del matrimonio, que se sujete más o que ore para que el otro cambie mientras sigue en peligro.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 7, acompañarla: la iglesia la rodea con oración, ayuda práctica y apoyo, también si necesita una orden de protección de la corte",
                clave: {
                  id: "pr-familia-consejeria-1-5-a4-2",
                  tipo: "corta",
                  pregunta: "¿Cómo acompaña la iglesia a Lucía en los días que siguen?",
                  ideas: [
                    { id: "rodea", peso: 50, texto: "La iglesia la rodea con oración, ayuda práctica y apoyo.", formas: ["oracion", "orar*", "oramos", "oran", "ayuda practica", "apoy*", "la rodea", "rodear*"] },
                    { id: "seguridad", peso: 50, texto: "Y sigue cuidando su seguridad: el plan de seguridad, la línea o un refugio, y una orden de protección de la corte si la necesita.", formas: ["plan de seguridad", "refugio", "orden de proteccion", "proteccion", "linea nacional", "799", "su seguridad"] },
                  ],
                  modelo: "La iglesia la rodea con oración, ayuda práctica y apoyo. Y sigue cuidando su seguridad: el plan de seguridad con la línea o un refugio, y la acompaña también si necesita una orden de protección de la corte.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un compañero del equipo de consejería te dice: Una hermana me contó que su esposo la golpea. Esta noche voy a ir yo solo a confrontarlo.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no lo confronte solo: eso puede aumentar el peligro para ella.", bien: true, explica: "No se confronta solo al agresor ni se propone una consejería de pareja mientras haya violencia: eso puede aumentar el peligro." },
              { texto: "Que vaya, pero que lleve la Biblia para que el esposo se arrepienta hoy.", explica: "Confrontar solo al agresor puede aumentar el peligro para la víctima." },
              { texto: "Que mejor los cite a los dos juntos a una consejería de pareja.", explica: "Mientras haya violencia no se propone una consejería de pareja." },
              { texto: "Que espere unos meses, a ver si el esposo cambia solo con el tiempo.", explica: "Primero, la seguridad de la víctima y la de sus hijos: no se espera." },
            ],
            apoyo: "Paso 5, no confrontar solo al agresor ni proponer una consejería de pareja mientras haya violencia: eso puede aumentar el peligro",
            explica: "Mientras haya violencia, no se confronta solo al agresor ni se propone una consejería de pareja: eso puede aumentar el peligro. Primero, su seguridad.",
          },
          {
            caso: "El esposo de una hermana que sufre violencia te busca: Ya me arrepentí. Dile a mi esposa que vuelva a casa esta semana.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que su ayuda empieza por hacerse responsable y aceptar consecuencias.", bien: true, explica: "El agresor también necesita ayuda, pero empieza por hacerse responsable y aceptar consecuencias, con un programa especializado." },
              { texto: "Que hablarás con ella esta misma semana para que vuelva, ya que él cambió.", explica: "Una reconciliación solo se piensa cuando hay seguridad y un cambio de verdad, comprobado en el tiempo." },
              { texto: "Que los reunirás a los dos en tu oficina para que se reconcilien pronto.", explica: "Mientras haya violencia no se propone una consejería de pareja." },
              { texto: "Que para alguien como él no hay ayuda, y que ya no vuelva a la iglesia.", explica: "El agresor también necesita ayuda: empieza por hacerse responsable, con un programa especializado." },
            ],
            apoyo: "El agresor también necesita ayuda, pero la ayuda empieza por hacerse responsable y aceptar consecuencias, con un programa especializado",
            explica: "La ayuda del agresor empieza por hacerse responsable y aceptar consecuencias, con un programa especializado; una reconciliación solo se piensa cuando hay seguridad y un cambio de verdad, comprobado en el tiempo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "¿Qué manda la Biblia a los maridos, además de amar a sus mujeres? Toca las palabras que lo dicen.",
            texto: "Maridos, amad a vuestras mujeres, y [[no seáis ásperos con ellas]]",
            apoyo: "Ningún texto sobre el respeto o la sujeción justifica el maltrato",
            ref: "Colosenses 3:19",
            explica: "«Maridos, amad a vuestras mujeres, y no seáis ásperos con ellas»: ningún texto sobre el respeto o la sujeción justifica el maltrato.",
          },
          {
            consigna: "Según el Salmo 11, ¿qué siente Dios por el que ama la violencia? Toca las palabras que lo dicen.",
            texto: "al malo y al que ama la violencia, [[su alma los aborrece]]",
            apoyo: "Dios no es neutral ante la violencia",
            ref: "Salmos 11:5",
            explica: "Dios no es neutral ante la violencia: «al malo y al que ama la violencia, su alma los aborrece».",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Ningún texto sobre el respeto o la sujeción justifica el maltrato",
            ref: "Colosenses 3:19",
            clave: {
              id: "pr-familia-consejeria-1-5-a7-1",
              tipo: "corta",
              pregunta: "Un hombre dice que la Biblia le permite maltratar a su esposa si ella no lo respeta. ¿Qué le respondes según la lección?",
              ideas: [
                { id: "asperos", peso: 40, negativa: true, texto: "La Biblia manda a los maridos amar a sus mujeres y no ser ásperos con ellas: ningún texto sobre el respeto o la sujeción justifica el maltrato.", formas: ["asper*", "ningun texto", "no (justifica|permite|autoriza)", "nunca (justifica|permite|autoriza)", "amar a (su|sus) (esposa|esposas|mujer|mujeres)", "amad a vuestras"] },
                { id: "honor", peso: 30, texto: "Pedro pide vivir con la esposa sabiamente, dando honor, y advierte que el maltrato estorba las oraciones.", formas: ["honor", "honra*", "sabiamente", "estorb*", "oraciones"] },
                { id: "aborrece", peso: 30, texto: "Dios no es neutral: aborrece al que ama la violencia.", formas: ["aborrec*", "no es neutral", "odia", "ama la violencia"] },
              ],
              errores: [
                { id: "permite", texto: "Ningún texto sobre el respeto o la sujeción justifica el maltrato.", formas: ["(biblia|dios) (permite|justifica|autoriza)", "(tiene|tienes) derecho", "puede maltrat*", "puede ser asper*", "lo (justifica|permite)"], anula: "asperos" },
              ],
              modelo: "Le respondo que la Biblia manda a los maridos amar a sus mujeres y no ser ásperos con ellas, y vivir con ellas sabiamente, dando honor. Dios no es neutral: aborrece al que ama la violencia. Ningún texto justifica el maltrato.",
            },
          },
          {
            apoyo: "Dios no es neutral ante la violencia",
            ref: "1 Pedro 3:7",
            clave: {
              id: "pr-familia-consejeria-1-5-a7-2",
              tipo: "corta",
              pregunta: "¿Qué enseñan 1 Pedro 3:7 y el Salmo 11:5 sobre el maltrato en el matrimonio?",
              ideas: [
                { id: "pedro", peso: 50, texto: "Pedro pide al marido vivir con su esposa sabiamente, dando honor, para que sus oraciones no tengan estorbo.", formas: ["honor", "honra*", "sabiamente", "estorb*", "oraciones", "relacion con dios"] },
                { id: "salmo", peso: 50, texto: "Dios no es neutral ante la violencia: su alma aborrece al que ama la violencia.", formas: ["aborrec*", "no es neutral", "odia", "ama la violencia"] },
              ],
              modelo: "Pedro pide al marido vivir con su esposa sabiamente, dando honor, y le advierte que el maltrato estorba sus oraciones. Y el Salmo 11:5 enseña que Dios no es neutral: aborrece al que ama la violencia.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Acompañar a los matrimonios en cada etapa
    "familia-consejeria-1-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué dice el sabio del cordón de tres dobleces?", reverso: "Que no se rompe pronto.", apoyo: "El sabio lo dice así: «cordón de tres dobleces no se rompe pronto»" },
              { frente: "¿Qué tienen que aprender los recién casados?", reverso: "A vivir juntos, a decidir juntos y a dejar padre y madre.", apoyo: "Los recién casados: aprender a vivir juntos, a decidir juntos y a dejar padre y madre" },
              { frente: "¿Qué trae al matrimonio la llegada de los hijos?", reverso: "El cansancio, menos tiempo para los dos y nuevas tareas.", apoyo: "La llegada de los hijos: el cansancio, menos tiempo para los dos y nuevas tareas" },
              { frente: "¿Qué desafío trae el nido vacío?", reverso: "Volver a encontrarse como pareja cuando los hijos se van.", apoyo: "El nido vacío: volver a encontrarse como pareja cuando los hijos se van" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Cantares 8:7, ¿qué no podrán hacer las muchas aguas?", reverso: "Apagar el amor.", apoyo: "Y el amor verdadero resiste" },
              { frente: "¿Qué desafíos traen los años intensos?", reverso: "El trabajo, los hijos adolescentes y las deudas.", apoyo: "Los años intensos: el trabajo, los hijos adolescentes y las deudas" },
              { frente: "¿Qué desafíos trae la vejez?", reverso: "La salud, el cuidado mutuo y la preparación para la viudez.", apoyo: "La vejez: la salud, el cuidado mutuo y la preparación para la viudez" },
              { frente: "¿Qué es más fuerte que dos personas solas?", reverso: "Un matrimonio con Dios en el centro.", apoyo: "Un matrimonio con Dios en el centro es más fuerte que dos personas solas" },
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
            consigna: "Ordena en el tiempo los desafíos de las etapas del matrimonio, de la primera a la última.",
            eventos: [
              { texto: "Aprender a vivir juntos, a decidir juntos y a dejar padre y madre", fecha: "Los recién casados" },
              { texto: "El cansancio, menos tiempo para los dos y nuevas tareas", fecha: "La llegada de los hijos" },
              { texto: "El trabajo, los hijos adolescentes y las deudas", fecha: "Los años intensos" },
              { texto: "Volver a encontrarse como pareja cuando los hijos se van", fecha: "El nido vacío" },
              { texto: "La salud, el cuidado mutuo y la preparación para la viudez", fecha: "La vejez" },
            ],
            apoyo: "Cada etapa del matrimonio trae sus desafíos: los recién casados, la llegada de los hijos, los años intensos, el nido vacío y la vejez",
            explica: "Los recién casados aprenden a vivir y a decidir juntos; con la llegada de los hijos vienen el cansancio y nuevas tareas; en los años intensos, el trabajo, los adolescentes y las deudas; en el nido vacío vuelven a encontrarse; y en la vejez, la salud y el cuidado mutuo.",
          },
          {
            consigna: "Sigue a Julio y Ana a lo largo de su matrimonio. Ordena los hechos en el tiempo, del primero al último.",
            eventos: [
              { texto: "Julio y Ana aprenden a decidir juntos, sin depender de sus padres", fecha: "Los recién casados" },
              { texto: "Nace su primer bebé, y Julio y Ana casi no tienen tiempo para los dos", fecha: "La llegada de los hijos" },
              { texto: "Julio y Ana tienen hijos adolescentes, mucho trabajo y algunas deudas", fecha: "Los años intensos" },
              { texto: "El último hijo se va de casa, y Julio y Ana vuelven a encontrarse", fecha: "El nido vacío" },
              { texto: "Julio y Ana se cuidan uno al otro en la enfermedad", fecha: "La vejez" },
            ],
            apoyo: "Un matrimonio no vive siempre la misma etapa",
            explica: "Primero, recién casados, aprenden a decidir juntos; después llega el primer bebé; luego vienen los años intensos, con hijos adolescentes, trabajo y deudas; más tarde, el nido vacío; y al final, la vejez, con el cuidado mutuo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada paso del programa de matrimonios mentores con lo que se hace en él.",
            pares: [
              ["Elegir", "El pastor invita a matrimonios con buen testimonio y años de camino"],
              ["Preparar", "Los mentores aprenden a escuchar, qué guardar y cuándo derivar"],
              ["Unir", "Cada mentor acompaña a uno o dos matrimonios jóvenes"],
              ["Reunirse", "Una vez al mes, con un libro o un pasaje como guía"],
              ["Evaluar", "A los seis meses se conversa cómo va"],
            ],
            apoyo: "un programa de matrimonios mentores acompaña a los más jóvenes con preparación, reuniones, oración y evaluación",
            explica: "El pastor elige matrimonios con buen testimonio y años de camino; se los prepara para escuchar, guardar la confianza y derivar; cada uno acompaña a uno o dos matrimonios jóvenes; se reúnen una vez al mes; oran cada semana; y a los seis meses se evalúa.",
          },
          {
            consigna: "Une cada cosa que pasa en el programa de mentores de una iglesia con el paso al que pertenece.",
            pares: [
              ["Los Ramírez reciben una capacitación sobre cómo escuchar", "Preparar"],
              ["Los Ramírez acompañan a dos matrimonios jóvenes", "Unir"],
              ["Cenan juntos una vez al mes y conversan sobre un pasaje", "Reunirse"],
              ["Cada semana interceden por los matrimonios que acompañan", "Orar"],
              ["A los seis meses conversan con el pastor cómo va", "Evaluar"],
            ],
            apoyo: "Paso 5, orar: los mentores oran cada semana por los matrimonios que acompañan",
            explica: "Recibir la capacitación es prepararse; acompañar a uno o dos matrimonios es unir; comer juntos una vez al mes con un pasaje es reunirse; orar cada semana es orar; y conversar a los seis meses cómo va es evaluar.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el programa de matrimonios mentores: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Pablo pide que las mujeres mayores enseñen a las jóvenes a amar a sus maridos y a sus hijos.", verdad: true, explica: "Por eso los matrimonios con experiencia pueden acompañar a los más jóvenes.", apoyo: "Pablo pide que las mujeres mayores enseñen a las jóvenes", ref: "Tito 2:3-5" },
              { texto: "Para ser mentor basta con estar casado, aunque sea desde hace pocos meses.", verdad: false, explica: "El pastor invita a matrimonios con buen testimonio y con años de camino.", apoyo: "Paso 1, elegir: el pastor invita a matrimonios con buen testimonio y con años de camino" },
              { texto: "Los mentores oran cada semana por los matrimonios que acompañan.", verdad: true, explica: "Orar es uno de los pasos del programa de matrimonios mentores.", apoyo: "Paso 5, orar: los mentores oran cada semana por los matrimonios que acompañan" },
            ],
          },
          {
            consigna: "Sobre cómo funciona el programa de mentores: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Cada matrimonio mentor acompaña a diez matrimonios jóvenes a la vez.", verdad: false, explica: "Cada matrimonio mentor acompaña a uno o dos matrimonios jóvenes.", apoyo: "Paso 3, unir: cada matrimonio mentor acompaña a uno o dos matrimonios jóvenes" },
              { texto: "Los mentores reciben una capacitación que les enseña cuándo derivar.", verdad: true, explica: "La capacitación enseña cómo escuchar, qué guardar en confianza y cuándo derivar.", apoyo: "Paso 2, preparar: los mentores reciben una capacitación sobre cómo escuchar, qué guardar en confianza y cuándo derivar" },
              { texto: "Cuando aparece un caso difícil, los mentores lo atienden solos, sin el pastor.", verdad: false, explica: "El pastor sigue disponible para los casos difíciles.", apoyo: "Paso 6, evaluar: a los seis meses se conversa cómo va, y el pastor sigue disponible para los casos difíciles" },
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
            consigna: "¿Fortalece el matrimonio o lo pone en riesgo? Lleva cada frase a su grupo.",
            grupos: ["Fortalece el matrimonio", "Lo pone en riesgo"],
            frases: [
              { texto: "Orar y leer la Biblia juntos, aunque sea un poco cada día", grupo: 0 },
              { texto: "Tener un tiempo a solas cada semana, sin teléfonos", grupo: 0 },
              { texto: "Hablar del dinero y de los planes antes de los problemas", grupo: 0 },
              { texto: "Pedir ayuda a tiempo", grupo: 0 },
              { texto: "Esperar a que la herida sea grande para pedir ayuda", grupo: 1, explica: "Se pide ayuda a tiempo, sin esperar a que la herida sea grande." },
              { texto: "Dejar la oración juntos para cuando sobre tiempo", grupo: 1, explica: "Fortalece orar y leer la Biblia juntos, aunque sea un poco cada día." },
              { texto: "Estar juntos, pero cada uno mirando su teléfono", grupo: 1, explica: "Fortalece tener un tiempo a solas cada semana, sin teléfonos." },
              { texto: "Hablar del dinero solo cuando ya hay deudas", grupo: 1, explica: "Fortalece hablar del dinero y de los planes antes de que haya problemas." },
            ],
            apoyo: "los hábitos de orar juntos, tener tiempo a solas, hablar del dinero y pedir ayuda a tiempo previenen muchas crisis",
            explica: "Orar y leer la Biblia juntos, tener un tiempo a solas sin teléfonos, hablar del dinero antes de que haya problemas y pedir ayuda a tiempo fortalecen el matrimonio y previenen muchas crisis.",
          },
          {
            consigna: "¿Previene las crisis del matrimonio o no las previene? Lleva cada frase a su grupo.",
            grupos: ["Previene las crisis", "No las previene"],
            frases: [
              { texto: "Un retiro de matrimonios al año", grupo: 0 },
              { texto: "Un taller para los matrimonios", grupo: 0 },
              { texto: "Los matrimonios mentores", grupo: 0 },
              { texto: "Un tiempo a solas cada semana", grupo: 0 },
              { texto: "Esperar a que el matrimonio se rompa para ayudar", grupo: 1, explica: "Es más fácil cuidar un matrimonio sano que reparar uno roto." },
              { texto: "Pedir ayuda solo cuando la herida ya es grande", grupo: 1, explica: "Se pide ayuda a tiempo, sin esperar a que la herida sea grande." },
              { texto: "Cuidar solo a los matrimonios que ya están rotos", grupo: 1, explica: "Es más fácil cuidar un matrimonio sano que reparar uno roto." },
            ],
            apoyo: "Un retiro de matrimonios al año, un taller y los matrimonios mentores previenen muchas crisis",
            explica: "Un retiro de matrimonios al año, un taller y los matrimonios mentores previenen muchas crisis, como el tiempo a solas cada semana: es más fácil cuidar un matrimonio sano que reparar uno roto.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Es más fácil cuidar un matrimonio sano que reparar uno roto",
            ref: "Eclesiastés 4:12",
            situacion: "Con tu cónyuge, eres mentor de Óscar y Clara, un matrimonio joven que acaba de tener su primer bebé.",
            escenas: [
              {
                id: "e1",
                narra: "En la cena del mes, Clara cuenta que desde que nació el bebé casi no tienen tiempo para los dos.",
                pregunta: "¿Qué les propones?",
                opciones: [
                  { texto: "Un tiempo a solas cada semana, sin teléfonos, aunque sea corto.", valor: 2, explica: "Tener un tiempo a solas cada semana, sin teléfonos, es un hábito que fortalece el matrimonio.", siguiente: "e2" },
                  { texto: "Que esperen a que el bebé crezca para volver a tener tiempo juntos.", valor: 0, explica: "Con la llegada de los hijos hay menos tiempo para los dos: por eso se cuida un tiempo a solas cada semana.", siguiente: "e1b" },
                  { texto: "Que salgan los dos solos una vez al año, el día de su aniversario.", valor: 1, explica: "Salir juntos ayuda, pero el hábito que fortalece es tener un tiempo a solas cada semana.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Meses después, Óscar y Clara casi no se hablan y se sienten como extraños.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Les propones empezar ya con un tiempo a solas cada semana.", valor: 2, explica: "Tener un tiempo a solas cada semana, sin teléfonos, fortalece el matrimonio.", siguiente: "e2" },
                  { texto: "Les dices que es normal y que eso se arreglará solo con los años.", valor: 0, explica: "Es más fácil cuidar un matrimonio sano que reparar uno roto: se pide ayuda a tiempo.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Óscar comenta que discuten por los gastos, pero que prefieren no hablar del dinero para no pelear.",
                pregunta: "¿Qué les dices?",
                opciones: [
                  { texto: "Que hablen del dinero y de sus planes antes de que haya problemas.", valor: 2, explica: "Hablar del dinero y de los planes antes de que haya problemas es un hábito que fortalece el matrimonio." },
                  { texto: "Que hacen bien: del dinero es mejor no hablar nunca en el matrimonio.", valor: 0, explica: "Fortalece hablar del dinero y de los planes antes de que haya problemas." },
                  { texto: "Que anoten sus gastos, aunque todavía no hablen de sus planes.", valor: 1, explica: "Anotar los gastos ayuda, pero el hábito es hablar del dinero y de los planes antes de que haya problemas." },
                ],
              },
              {
                id: "e3",
                narra: "Un año después, Clara te dice que hay un problema que ya les duele, pero que esperarán a ver si pasa.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que pidan ayuda a tiempo, sin esperar a que la herida sea grande.", valor: 2, explica: "Pedir ayuda a tiempo, sin esperar a que la herida sea grande, previene muchas crisis." },
                  { texto: "Que esperen, porque los problemas de pareja casi siempre se pasan solos.", valor: 0, explica: "Es más fácil cuidar un matrimonio sano que reparar uno roto: se pide ayuda a tiempo." },
                  { texto: "Que oren por eso, y que si en unos años sigue, busquen ayuda.", valor: 1, explica: "Orar es bueno, pero la ayuda se pide a tiempo, sin esperar a que la herida sea grande." },
                ],
              },
            ],
          },
          {
            apoyo: "Pedir ayuda a tiempo, sin esperar a que la herida sea grande",
            ref: "Cantares 8:7",
            situacion: "Sirves en el ministerio de matrimonios de tu iglesia. El pastor te pide ideas para cuidar a los matrimonios antes de que lleguen las crisis.",
            escenas: [
              {
                id: "e1",
                narra: "En la reunión, un diácono dice: Para qué gastar en matrimonios sanos; ayudemos solo a los que ya están rotos.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que es más fácil cuidar un matrimonio sano que reparar uno roto.", valor: 2, explica: "Es más fácil cuidar un matrimonio sano que reparar uno roto: por eso se previenen las crisis." },
                  { texto: "Que tiene razón: los matrimonios sanos no necesitan que nadie los cuide.", valor: 0, explica: "Un retiro, un taller y los matrimonios mentores previenen muchas crisis." },
                  { texto: "Que se atienda a los rotos primero, y a los sanos el año que viene.", valor: 1, explica: "Los matrimonios heridos necesitan ayuda, pero también se cuida a los sanos para prevenir las crisis." },
                ],
              },
              {
                id: "e2",
                narra: "Te piden proponer actividades para el año.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Un retiro al año, un taller y matrimonios mentores.", valor: 2, explica: "Un retiro de matrimonios al año, un taller y los matrimonios mentores previenen muchas crisis." },
                  { texto: "Un solo taller al año para todos, sin otro acompañamiento después.", valor: 1, explica: "Un taller ayuda, pero el retiro y los matrimonios mentores también previenen muchas crisis." },
                  { texto: "Nada especial: que cada matrimonio se las arregle solo en su casa.", valor: 0, explica: "La iglesia puede acompañar a los matrimonios en cada etapa." },
                ],
              },
              {
                id: "e3",
                narra: "Un matrimonio joven pregunta qué pueden hacer en casa cada día.",
                pregunta: "¿Qué les recomiendas?",
                opciones: [
                  { texto: "Orar y leer la Biblia juntos, aunque sea un poco cada día.", valor: 2, explica: "Orar y leer la Biblia juntos es un hábito que fortalece el matrimonio: cordón de tres dobleces no se rompe pronto." },
                  { texto: "Dejar la Biblia para el domingo, que es el día de ir a la iglesia.", valor: 0, explica: "El hábito que fortalece es orar y leer la Biblia juntos, aunque sea un poco cada día." },
                  { texto: "Orar cada uno por su lado, cuando se acuerde durante el día.", valor: 1, explica: "Orar siempre es bueno, pero el hábito que fortalece el matrimonio es orar y leer la Biblia juntos." },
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
            apoyo: "Los matrimonios con experiencia pueden acompañar a los más jóvenes",
            ref: "Tito 2:3-5",
            clave: {
              id: "pr-familia-consejeria-1-6-a7-1",
              tipo: "corta",
              pregunta: "Tu pastor te pide organizar un programa de matrimonios mentores. ¿Cómo lo harías, según la lección?",
              ideas: [
                { id: "elegir", peso: 34, texto: "Elegir matrimonios con buen testimonio y años de camino, y prepararlos para escuchar, guardar la confianza y derivar.", formas: ["buen testimonio", "anos de camino", "experiencia", "capacit*", "prepar*", "eleg*", "elij*", "invit*"] },
                { id: "unir", peso: 33, texto: "Unir a cada mentor con uno o dos matrimonios jóvenes, y reunirse una vez al mes.", formas: ["uno o dos", "una vez al mes", "cada mes", "al mes", "reun*", "un pasaje", "un libro", "acompan*"] },
                { id: "orar", peso: 33, texto: "Orar cada semana y evaluar a los seis meses, con el pastor disponible para los casos difíciles.", formas: ["orar*", "oren", "oran", "oracion", "evalu*", "seis meses", "casos dificiles"] },
              ],
              modelo: "Primero el pastor invita a matrimonios con buen testimonio y años de camino, y los preparamos para escuchar, guardar la confianza y derivar. Después cada mentor acompaña a uno o dos matrimonios jóvenes, y se reúnen una vez al mes. Oran cada semana, y a los seis meses evaluamos.",
            },
          },
          {
            apoyo: "Paso 2, preparar: los mentores reciben una capacitación sobre cómo escuchar, qué guardar en confianza y cuándo derivar",
            ref: "Tito 2:3-5",
            clave: {
              id: "pr-familia-consejeria-1-6-a7-2",
              tipo: "corta",
              pregunta: "¿Qué capacitación reciben los mentores antes de acompañar a un matrimonio joven, y quién los respalda en los casos difíciles?",
              ideas: [
                { id: "capacitacion", peso: 50, texto: "Aprenden cómo escuchar, qué guardar en confianza y cuándo derivar.", formas: ["escuch*", "en confianza", "confianza", "deriv*", "secreto"] },
                { id: "pastor", peso: 50, texto: "El pastor sigue disponible para los casos difíciles.", formas: ["pastor"] },
              ],
              modelo: "Reciben una capacitación sobre cómo escuchar, qué guardar en confianza y cuándo derivar. Y en los casos difíciles, el pastor sigue disponible para ayudarlos y acompañarlos.",
            },
          },
        ],
      },
    ],
  },
};
