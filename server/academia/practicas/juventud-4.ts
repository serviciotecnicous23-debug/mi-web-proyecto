/**
 * Las prácticas de la materia `juventud-4` (especialidad «Juventud»), «Liderazgo juvenil». Hechas solo con lo que dice
 * cada lección (server/academia/contenido/juventud-4.ts), con la guía de docs/academia-practicas.md.
 *
 * Materia práctica: las situaciones son de quien dirige el ministerio juvenil o forma a los jóvenes que empiezan a
 * liderar, y las buenas opciones son los pasos que da la lección en sus ejemplos resueltos (el joven con potencial, el
 * que solo quiere el micrófono, el que tiene talento y poca humildad, la reunión mensual del equipo, la reunión del
 * viernes, la charla corta y el campamento con seguridad). Quién ejerce cada cargo en la iglesia no se pregunta: lo
 * deciden sus pastores, y es un punto de la declaración de fe por confirmar. No se repiten las actividades de
 * «Liderazgo cristiano I» (Nivel 3) ni de «Liderazgo II» (Nivel 5), que tocan el lavamiento de los pies, a Marcos y a
 * Josué: aquí se llevan al ministerio juvenil.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_JUVENTUD_4: PracticasMateria = {
  materia: "juventud-4",
  mision: {
    titulo: "Un año al frente del ministerio juvenil",
    intro:
      "Tu pastor te pidió que dirijas este año el ministerio juvenil de la iglesia y que formes a los jóvenes que empiezan a liderar. Te van a preguntar cómo usó Dios a jóvenes como David, Daniel y Ester, qué es liderar sirviendo, por qué el carácter vale más que el talento, cómo se arma un equipo y qué hacer con sus desacuerdos, cómo se planea la reunión del viernes y se prepara una charla, y cómo se cuida a los jóvenes en un campamento, se evalúa el ministerio y se pasa la posta. Repasa las seis lecciones para tener cada respuesta lista.",
    cierre:
      "Ya puedes liderar a los jóvenes como Jesús enseñó: mirar la fe y no la edad, tener la toalla en la mano, cuidar el carácter antes que el talento, trabajar en equipo con segundas oportunidades, preparar cada reunión para edificación, proteger a los menores y preparar a quienes vendrán después. Esfuérzate y sé valiente: Jehová tu Dios estará contigo.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Jóvenes que Dios usó para guiar
    "juventud-4-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le dijo Saúl a David cuando se ofreció para enfrentar a Goliat?", reverso: "Que no podría pelear con el filisteo, porque era muchacho.", apoyo: "Cuando David se ofreció para enfrentar a Goliat, Saúl le dijo: «No podrás tú ir contra aquel filisteo, para pelear con él; porque tú eres muchacho»" },
              { frente: "¿Qué miraron muchos en David, y qué miraba Dios?", reverso: "Muchos miraron su edad; Dios miraba su fe.", apoyo: "Muchos miraron su edad; Dios miraba su fe" },
              { frente: "¿Qué le dijeron a la joven Ester?", reverso: "Que quizá había llegado al reino para esa hora.", apoyo: "A la joven Ester le dijeron: «¿Y quién sabe si para esta hora has llegado al reino?»" },
              { frente: "¿Qué dos clases de líderes hay en el ministerio juvenil?", reverso: "Los adultos que acompañan y los jóvenes que empiezan a liderar.", apoyo: "En el ministerio juvenil hay dos clases de líderes: los adultos que acompañan y los jóvenes que empiezan a liderar a sus compañeros" },
            ],
          },
          {
            tarjetas: [
              { frente: "Cuando Dios llamó a guiar a muchos jóvenes, ¿esperó a que fueran mayores?", reverso: "No: los formó en el camino.", apoyo: "No esperó a que fueran mayores: los formó en el camino" },
              { frente: "¿En quién confía el líder joven, como David ante Goliat?", reverso: "No en sí mismo, sino en Dios.", apoyo: "El líder joven no confía en sí mismo, sino en Dios" },
              { frente: "Según el ejemplo de Daniel, ¿en qué prepara Dios también a sus líderes?", reverso: "En el estudio y en el trabajo.", apoyo: "Dios prepara a sus líderes también en el estudio y en el trabajo" },
              { frente: "Según la historia de Ester, ¿qué pueden hacer los jóvenes donde Dios los pone?", reverso: "Pueden hacer una diferencia.", apoyo: "Dios pone a los jóvenes en lugares donde pueden hacer una diferencia" },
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
            consigna: "Cuando David enfrentó a Goliat, ¿en nombre de quién dijo que iba? Toca las palabras que lo dicen.",
            texto: "yo vengo a ti en el nombre de [[Jehová de los ejércitos]]",
            apoyo: "Y David respondió con la razón de su valor: «yo vengo a ti en el nombre de Jehová de los ejércitos»",
            ref: "1 Samuel 17:45",
            explica: "David no fue contra Goliat confiado en sí mismo, sino en el nombre de Jehová de los ejércitos: el líder joven no confía en sí mismo, sino en Dios.",
          },
          {
            consigna: "¿Qué les dio Dios a Daniel y a sus amigos cuando eran muchachos? Toca las palabras que lo dicen.",
            texto: "Dios les dio [[conocimiento e inteligencia]] en todas las letras y ciencias",
            apoyo: "A Daniel y a sus amigos, siendo muchachos, «Dios les dio conocimiento e inteligencia en todas las letras y ciencias»",
            ref: "Daniel 1:17",
            explica: "Dios les dio a Daniel y a sus amigos conocimiento e inteligencia en todas las letras y ciencias: prepara a sus líderes también en el estudio y en el trabajo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada marca del liderazgo según la Biblia con lo que hace el líder.",
            pares: [
              ["Influencia", "Ayuda a otros a acercarse a Dios y a hacer su voluntad"],
              ["Servicio", "No busca mandar, sino servir"],
              ["Carácter", "Vive lo que enseña"],
              ["Dirección", "Sabe hacia dónde va, porque escucha a Dios y a sus pastores"],
            ],
            apoyo: "Según la Biblia, liderar es influir para que otros se acerquen a Dios, servir, vivir lo que se enseña y saber hacia dónde ir",
            explica: "Según la Biblia, el líder influye para que otros se acerquen a Dios, sirve en vez de mandar, vive lo que enseña y sabe hacia dónde va, porque escucha a Dios y a sus pastores.",
          },
          {
            consigna: "Une cada marca del liderazgo según la Biblia con un ejemplo en el grupo de jóvenes.",
            pares: [
              ["Influencia", "Una joven anima a su amiga a acercarse a Dios"],
              ["Servicio", "Un joven prefiere servir antes que mandar"],
              ["Carácter", "Un joven vive en la semana lo que enseña el viernes"],
              ["Dirección", "Una joven escucha a Dios y a sus pastores antes de decidir"],
            ],
            apoyo: "Dirección: el líder sabe hacia dónde va, porque escucha a Dios y a sus pastores",
            explica: "La influencia acerca a otros a Dios; el servicio no busca mandar, sino servir; el carácter vive lo que enseña; y la dirección sabe hacia dónde va, porque escucha a Dios y a sus pastores.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre lo que es el liderazgo según la Biblia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Según la Biblia, el líder ayuda a otros a acercarse a Dios y a hacer su voluntad.", verdad: true, explica: "Es la influencia del líder: ayuda a otros a acercarse a Dios y a hacer su voluntad.", apoyo: "Influencia: el líder ayuda a otros a acercarse a Dios y a hacer su voluntad" },
              { texto: "Según la Biblia, el buen líder busca mandar más que servir.", verdad: false, explica: "Es al revés: el líder no busca mandar, sino servir.", apoyo: "Servicio: el líder no busca mandar, sino servir" },
              { texto: "El líder sabe hacia dónde va, porque escucha a Dios y a sus pastores.", verdad: true, explica: "Esa es la dirección del líder: sabe hacia dónde va, porque escucha a Dios y a sus pastores.", apoyo: "Dirección: el líder sabe hacia dónde va, porque escucha a Dios y a sus pastores" },
            ],
          },
          {
            consigna: "Sobre los líderes del ministerio juvenil: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los jóvenes líderes trabajan por su cuenta, sin la guía de adultos.", verdad: false, explica: "Los jóvenes líderes siempre trabajan bajo la guía de adultos.", apoyo: "Los dos se necesitan, y los jóvenes líderes siempre trabajan bajo la guía de adultos" },
              { texto: "El ministerio juvenil necesita a los adultos que acompañan y a los jóvenes que empiezan a liderar.", verdad: true, explica: "Hay dos clases de líderes, los adultos que acompañan y los jóvenes que empiezan a liderar, y los dos se necesitan.", apoyo: "En el ministerio juvenil hay dos clases de líderes: los adultos que acompañan y los jóvenes que empiezan a liderar a sus compañeros" },
              { texto: "El líder puede enseñar una cosa y vivir otra.", verdad: false, explica: "El carácter del líder se ve en que vive lo que enseña.", apoyo: "Carácter: el líder vive lo que enseña" },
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
            consigna: "¿Qué señal de potencial para liderar muestra cada ejemplo? Lleva cada frase a su grupo.",
            grupos: ["Es fiel", "Sirve sin que se lo pidan", "Tiene hambre de Dios"],
            frases: [
              { texto: "Cumple con lo poco que se le encarga", grupo: 0 },
              { texto: "Hace bien su tarea aunque nadie lo vigile", grupo: 0 },
              { texto: "Acomoda las sillas sin que nadie se lo diga", grupo: 1 },
              { texto: "Recibe a los nuevos por su cuenta", grupo: 1 },
              { texto: "Se sienta con el joven que está solo", grupo: 1 },
              { texto: "Ora y lee la Biblia", grupo: 2 },
              { texto: "Hace preguntas sobre lo que lee", grupo: 2 },
            ],
            apoyo: "Un joven con potencial es fiel, sirve sin que se lo pidan, otros lo siguen, tiene hambre de Dios y buen testimonio",
            explica: "Es fiel quien cumple con lo poco que se le encarga, sin que nadie lo vigile; sirve sin que se lo pidan quien acomoda sillas, recibe a los nuevos y ayuda al que está solo; y tiene hambre de Dios quien ora, lee la Biblia y hace preguntas.",
          },
          {
            consigna: "Observas a los jóvenes de tu grupo. ¿Qué señal de un futuro líder muestra cada ejemplo? Lleva cada frase a su grupo.",
            grupos: ["Otros lo siguen", "Tiene buen testimonio", "Es fiel"],
            frases: [
              { texto: "Sus amigos lo escuchan", grupo: 0 },
              { texto: "Sus compañeros imitan lo que hace", grupo: 0 },
              { texto: "Sus padres hablan bien de él", grupo: 1 },
              { texto: "En la escuela hablan bien de él", grupo: 1 },
              { texto: "Los hermanos de la iglesia hablan bien de él", grupo: 1 },
              { texto: "Termina lo poco que se le encargó", grupo: 2 },
              { texto: "Cumple su tarea sin que nadie lo vigile", grupo: 2 },
            ],
            apoyo: "Señal 5, tiene buen testimonio: en su casa, en la escuela y en la iglesia hablan bien de él",
            explica: "Otros lo siguen cuando sus amigos lo escuchan y lo imitan; tiene buen testimonio cuando en su casa, en la escuela y en la iglesia hablan bien de él; y es fiel cuando cumple con lo poco que se le encarga, sin que nadie lo vigile.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "El paso siguiente: invitarlo a servir en algo pequeño y acompañarlo, como Jesús hizo con los suyos",
            situacion: "Diriges el ministerio juvenil de tu iglesia, y tu pastor te pide que busques a un joven que pueda empezar a liderar a sus compañeros.",
            escenas: [
              {
                id: "e1",
                narra: "Te recomiendan a dos. Andrés habla muy bien en público, pero en su casa y en la escuela no hablan bien de él. Camila acomoda las sillas y recibe a los nuevos sin que nadie se lo pida.",
                pregunta: "¿En quién te fijas?",
                opciones: [
                  { texto: "En Camila: sirve sin que se lo pidan, una señal de potencial.", valor: 2, explica: "Servir sin que se lo pidan es una señal de un joven con potencial para liderar: acomoda sillas, recibe a los nuevos, ayuda al que está solo.", siguiente: "e2" },
                  { texto: "En Andrés: hablar bien en público es lo que más necesita un líder.", valor: 0, explica: "Hablar bien no es una de las señales; y un joven con potencial tiene buen testimonio: en su casa, en la escuela y en la iglesia hablan bien de él.", siguiente: "e1b" },
                  { texto: "En los dos por igual, y esperas a conocerlos mejor.", valor: 1, explica: "Conocerlos ayuda, pero ya hay señales claras: Camila sirve sin que se lo pidan, y de Andrés no hablan bien en su casa ni en la escuela.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Le das a Andrés la enseñanza del viernes. Al mes, su mamá te cuenta que en casa sigue igual, y algunos jóvenes empiezan a imitarlo.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Miras también su testimonio, y buscas a quien lo tenga bueno.", valor: 2, explica: "Un joven con potencial tiene buen testimonio: en su casa, en la escuela y en la iglesia hablan bien de él.", siguiente: "e2" },
                  { texto: "Sigues igual: lo que pase en su casa no tiene nada que ver con el grupo.", valor: 0, explica: "Lo que pasa en su casa sí cuenta: un joven con potencial tiene buen testimonio en su casa, en la escuela y en la iglesia.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Camila te dice que le encantaría ayudar, pero que no sabe por dónde empezar.",
                pregunta: "¿Cuál es el paso siguiente?",
                opciones: [
                  { texto: "La invitas a servir en algo pequeño, y la acompañas de cerca.", valor: 2, explica: "El paso siguiente es invitarla a servir en algo pequeño y acompañarla, como Jesús hizo con los suyos." },
                  { texto: "Le das desde el viernes todo el grupo, para que lo dirija sola.", valor: 0, explica: "Se empieza por algo pequeño, y los jóvenes líderes siempre trabajan bajo la guía de adultos." },
                  { texto: "Le das una tarea pequeña y la dejas sola, para ver cómo le va.", valor: 1, explica: "Empezar por algo pequeño está bien, pero también se la acompaña, como Jesús hizo con los suyos." },
                ],
              },
              {
                id: "e3",
                narra: "Un hermano de la iglesia te dice: Camila es muy joven; mejor espera a que sea mayor.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que Dios llamó a muchos jóvenes y los formó en el camino.", valor: 2, explica: "En la Biblia, Dios llamó a guiar a muchos que eran jóvenes cuando empezaron: no esperó a que fueran mayores, los formó en el camino." },
                  { texto: "Que tiene razón: la dejarás servir cuando ya sea mayor de edad.", valor: 0, explica: "Dios no esperó a que fueran mayores: los formó en el camino. Muchos miraron la edad de David; Dios miraba su fe." },
                  { texto: "Que la dejarás servir, pero sin ningún adulto que la guíe.", valor: 0, explica: "Los jóvenes líderes siempre trabajan bajo la guía de adultos." },
                ],
              },
            ],
          },
          {
            apoyo: "Un joven con potencial es fiel, sirve sin que se lo pidan, otros lo siguen, tiene hambre de Dios y buen testimonio",
            situacion: "Eres el líder adulto de un grupo de jóvenes. Este año quieres formar a una joven para que empiece a liderar a sus compañeras.",
            escenas: [
              {
                id: "e1",
                narra: "Sofía, de dieciséis años, ora, lee la Biblia y hace preguntas después de cada enseñanza. Sus amigas la escuchan y la imitan.",
                pregunta: "¿Qué ves en ella?",
                opciones: [
                  { texto: "Dos señales de potencial: hambre de Dios, y otras la siguen.", valor: 2, explica: "Tener hambre de Dios (orar, leer la Biblia y hacer preguntas) y que otros la sigan son señales de un joven con potencial para liderar.", siguiente: "e2" },
                  { texto: "Nada especial: a su edad todavía es muy pronto para pensar en liderar.", valor: 0, explica: "Dios llamó a guiar a muchos que eran jóvenes cuando empezaron: no esperó a que fueran mayores.", siguiente: "e1b" },
                  { texto: "Una buena alumna; para saber si puede liderar, falta ver si es fiel.", valor: 1, explica: "También se mira si es fiel, pero ya muestra dos señales de potencial: hambre de Dios, y otras la siguen.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Pasa un año. Sofía sigue firme y sus amigas la siguen, pero nadie le ha pedido que sirva en nada.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Recuerdas que Dios miraba la fe de David, y la invitas a servir.", valor: 2, explica: "Muchos miraron la edad de David; Dios miraba su fe.", siguiente: "e2" },
                  { texto: "Esperas un año más, hasta que sea mayor de edad para poder servir.", valor: 0, explica: "Dios no esperó a que los jóvenes fueran mayores: los formó en el camino.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Antes de darle una tarea, quieres conocer mejor su vida.",
                pregunta: "¿Qué averiguas?",
                opciones: [
                  { texto: "Si en su casa, en la escuela y en la iglesia hablan bien de ella.", valor: 2, explica: "Un joven con potencial tiene buen testimonio: en su casa, en la escuela y en la iglesia hablan bien de él." },
                  { texto: "Si es la que mejor habla en público, para ponerla ya al frente del grupo.", valor: 0, explica: "Hablar bien no es una de las señales: es fiel, sirve sin que se lo pidan, otros lo siguen, tiene hambre de Dios y buen testimonio." },
                  { texto: "Si en la iglesia hablan bien de ella, sin preguntar nada más.", valor: 1, explica: "La iglesia cuenta, pero el buen testimonio se ve en su casa, en la escuela y en la iglesia." },
                ],
              },
              {
                id: "e3",
                narra: "Todo lo que oyes de Sofía es bueno, y ella quiere servir.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "La invitas a servir en algo pequeño, y la acompañas de cerca.", valor: 2, explica: "El paso siguiente: invitarla a servir en algo pequeño y acompañarla, como Jesús hizo con los suyos." },
                  { texto: "Le pides que dirija sola el grupo de jóvenes desde la semana próxima.", valor: 0, explica: "Se empieza por algo pequeño, y los jóvenes líderes siempre trabajan bajo la guía de adultos." },
                  { texto: "Le encargas algo pequeño, pero no te vuelves a ocupar de ella.", valor: 1, explica: "Empezar por algo pequeño está bien, pero también se la acompaña, como Jesús hizo con los suyos." },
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
            apoyo: "Muchos miraron la edad de David; Dios miraba su fe",
            ref: "1 Samuel 17:45",
            clave: {
              id: "pr-juventud-4-1-a7-1",
              tipo: "corta",
              pregunta: "Un joven de tu grupo te dice: Soy muy joven para que Dios me use. ¿Qué le respondes con el ejemplo de David?",
              ideas: [
                { id: "fe", peso: 50, texto: "A David le dijeron que era muchacho: muchos miraron su edad, pero Dios miraba su fe.", formas: ["su fe", "tu fe", "la fe de david", "(mira|miraba|miro|ve|veia|vio) (la|su|tu) fe", "no (mira|miraba|miro|importa|importaba) (la|su|tu) edad", "edad no import*", "aunque (era|eres) muchacho", "dijeron que era muchacho"] },
                { id: "dios", peso: 50, texto: "David no confió en sí mismo: fue en el nombre de Jehová de los ejércitos.", formas: ["nombre de (jehova|dios)", "confi* en dios", "confi* en jehova", "no confi* en si mismo", "confianza en dios", "no en si mismo"] },
              ],
              errores: [
                { id: "esperar", texto: "Dios no esperó a que los jóvenes fueran mayores: los formó en el camino.", formas: ["espera* a ser mayor", "espera* a que (seas|sea|crezcas|crezca)", "cuando (seas|sea) mayor", "dios (usa|llama) solo (adultos|mayores|grandes)"], anula: "fe" },
              ],
              modelo: "Le diría que a David le dijeron que era muchacho: muchos miraron su edad, pero Dios miraba su fe. David no confió en sí mismo, sino que fue contra Goliat en el nombre de Jehová de los ejércitos.",
            },
          },
          {
            apoyo: "Dios pone a los jóvenes en lugares donde pueden hacer una diferencia",
            ref: "Ester 4:14",
            clave: {
              id: "pr-juventud-4-1-a7-2",
              tipo: "corta",
              pregunta: "¿Cómo usó Dios a Daniel y a sus amigos, y a la joven Ester? ¿Qué enseña eso sobre los jóvenes que Dios usa?",
              ideas: [
                { id: "daniel", peso: 50, texto: "A Daniel y a sus amigos les dio conocimiento e inteligencia: Dios prepara a sus líderes también en el estudio y en el trabajo.", formas: ["conocimiento", "inteligencia", "en el estudio", "estudi*", "en el trabajo", "letras y ciencias"] },
                { id: "ester", peso: 50, texto: "A Ester la puso en el reino para esa hora: Dios pone a los jóvenes donde pueden hacer una diferencia.", formas: ["una diferencia", "hacer (la|una) diferencia", "para (esta|esa) hora", "llego al reino", "en el reino", "lugares donde", "(los|las|nos) pone (en|donde)"] },
              ],
              modelo: "A Daniel y a sus amigos, siendo muchachos, Dios les dio conocimiento e inteligencia: prepara a sus líderes también en el estudio y en el trabajo. A Ester la puso en el reino para esa hora: Dios pone a los jóvenes donde pueden hacer una diferencia.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Liderar sirviendo
    "juventud-4-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué piensan muchos jóvenes que es liderar?", reverso: "Estar al frente, tener el micrófono o dar órdenes.", apoyo: "Muchos jóvenes piensan que liderar es estar al frente, tener el micrófono o dar órdenes" },
              { frente: "¿Con qué mostró Jesús otra manera de liderar?", reverso: "Con una toalla en la mano.", apoyo: "Jesús enseñó otra cosa, y la mostró con una toalla en la mano" },
              { frente: "Según Jesús, ¿vino el Hijo del Hombre para ser servido?", reverso: "No: vino para servir y para dar su vida.", apoyo: "Y se puso de ejemplo: «el Hijo del Hombre no vino para ser servido, sino para servir, y para dar su vida en rescate por muchos»" },
              { frente: "Según Pablo, ¿cómo se estima a los demás?", reverso: "Como superiores a uno mismo.", apoyo: "Pablo pide no hacer nada por vanagloria, sino estimar a los demás como superiores" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pregunta el liderazgo de servicio?", reverso: "¿A quién puedo servir?", apoyo: "El liderazgo de poder pregunta quién me sirve; el de servicio, a quién puedo servir" },
              { frente: "Además de lo que todos ven, ¿qué hace el líder que sirve?", reverso: "También lo que nadie ve.", apoyo: "El de poder busca el micrófono; el de servicio hace también lo que nadie ve" },
              { frente: "¿Cómo aprenden a servir los jóvenes?", reverso: "Viendo a sus líderes servir.", apoyo: "Los jóvenes aprenden a servir viendo a sus líderes servir" },
              { frente: "Si liderar no es tener el micrófono, ¿qué es?", reverso: "Tener la toalla en la mano.", apoyo: "Liderar no es tener el micrófono: es tener la toalla en la mano" },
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
            consigna: "Completa lo que hizo Jesús con sus discípulos.",
            texto: "La noche antes de [[morir]], Jesús lavó los [[pies]] de sus discípulos y les dejó [[ejemplo]] para que hicieran lo mismo.",
            distractores: ["nacer", "platos", "dinero"],
            errores: {
              nacer: "Fue la noche antes de morir cuando Jesús lavó los pies de sus discípulos.",
              platos: "Jesús lavó los pies de sus discípulos, el trabajo de un siervo.",
              dinero: "Jesús les dejó ejemplo: «para que como yo os he hecho, vosotros también hagáis».",
            },
            apoyo: "La noche antes de morir, lavó los pies de sus discípulos y les dijo",
            ref: "Juan 13:14-15",
            explica: "La noche antes de morir, Jesús lavó los pies de sus discípulos y les dijo: «Porque ejemplo os he dado, para que como yo os he hecho, vosotros también hagáis».",
          },
          {
            consigna: "Completa lo que muchos jóvenes piensan y lo que enseñó Jesús.",
            texto: "Muchos jóvenes piensan que liderar es estar al [[frente]], tener el micrófono o dar [[órdenes]], pero Jesús mostró otra cosa con una [[toalla]] en la mano.",
            distractores: ["fondo", "abrazos", "corona"],
            errores: {
              fondo: "Muchos piensan que liderar es estar al frente, tener el micrófono o dar órdenes.",
              abrazos: "Lo que muchos piensan es que liderar es dar órdenes.",
              corona: "Jesús mostró otra manera de liderar con una toalla en la mano: lavó los pies de sus discípulos.",
            },
            apoyo: "Jesús enseñó otra cosa, y la mostró con una toalla en la mano",
            ref: "Juan 13:14-15",
            explica: "Muchos jóvenes piensan que liderar es estar al frente, tener el micrófono o dar órdenes; Jesús enseñó otra cosa, y la mostró con una toalla en la mano: lavó los pies de sus discípulos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es liderazgo de servicio o liderazgo de poder? Lleva cada frase a su grupo.",
            grupos: ["Liderazgo de servicio", "Liderazgo de poder"],
            frases: [
              { texto: "Pregunta a quién puede servir", grupo: 0 },
              { texto: "Hace también lo que nadie ve", grupo: 0 },
              { texto: "Forma a otros para que crezcan", grupo: 0 },
              { texto: "Escucha y aprende cuando lo corrigen", grupo: 0 },
              { texto: "Pregunta quién le sirve a él", grupo: 1 },
              { texto: "Busca siempre el micrófono", grupo: 1 },
              { texto: "Se rodea de los que lo aplauden", grupo: 1 },
              { texto: "Se ofende cuando lo corrigen", grupo: 1 },
            ],
            apoyo: "El liderazgo de servicio pregunta a quién puede servir, hace lo que nadie ve, forma a otros y escucha la corrección",
            explica: "El liderazgo de servicio pregunta a quién puede servir, hace lo que nadie ve, forma a otros y escucha la corrección; el de poder pregunta quién le sirve, busca el micrófono, se rodea de los que lo aplauden y se ofende cuando lo corrigen.",
          },
          {
            consigna: "En el equipo de jóvenes, ¿cada líder lidera sirviendo o con poder? Lleva cada frase a su grupo.",
            grupos: ["Lidera sirviendo", "Lidera con poder"],
            frases: [
              { texto: "Llega temprano para acomodar el salón", grupo: 0 },
              { texto: "Limpia después de la reunión, aunque nadie lo vea", grupo: 0 },
              { texto: "Enseña a otro joven a dirigir la alabanza", grupo: 0 },
              { texto: "Se acerca al joven que está solo", grupo: 0 },
              { texto: "Solo quiere cantar si le dan el micrófono", grupo: 1 },
              { texto: "Elige para su equipo solo a los que lo aplauden", grupo: 1 },
              { texto: "Se enoja cuando su líder lo corrige", grupo: 1 },
              { texto: "Espera que los demás le sirvan a él", grupo: 1 },
            ],
            apoyo: "Que te vean llegar temprano, limpiar después y acercarte al que está solo",
            explica: "Quien lidera sirviendo llega temprano, limpia después, forma a otros y se acerca al que está solo; quien lidera con poder busca el micrófono, se rodea de los que lo aplauden, se ofende cuando lo corrigen y espera que le sirvan.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre las dos maneras de liderar tiene un error. Tócala.",
            frases: [
              "El liderazgo de poder pregunta quién me sirve.",
              "El liderazgo de servicio hace también lo que nadie ve.",
              "El liderazgo de poder se ofende cuando lo corrigen.",
              "El liderazgo de servicio se rodea de los que lo aplauden.",
            ],
            malo: 3,
            correccion: "El de poder se rodea de los que lo aplauden; el de servicio forma a otros para que crezcan.",
            apoyo: "El de poder se rodea de los que lo aplauden; el de servicio forma a otros para que crezcan",
            explica: "Rodearse de los que aplauden es propio del liderazgo de poder; el de servicio forma a otros para que crezcan.",
          },
          {
            consigna: "Julián lidera a los jóvenes sirviendo, pero una de estas frases sobre él muestra liderazgo de poder. Tócala.",
            frases: [
              "Julián llega temprano para acomodar el salón.",
              "Julián se ofende cuando su pastor lo corrige.",
              "Julián recibe a los nuevos sin que se lo pidan.",
              "Julián enseña a otro joven a dirigir un grupo pequeño.",
            ],
            malo: 1,
            correccion: "El que lidera sirviendo escucha y aprende cuando lo corrigen; el de poder se ofende.",
            apoyo: "El de poder se ofende cuando lo corrigen; el de servicio escucha y aprende",
            explica: "Ofenderse cuando lo corrigen es propio del liderazgo de poder: el de servicio escucha y aprende.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: un joven líder que solo quiere el micrófono",
            ref: "Juan 13:14-15",
            titulo: "El joven que solo quiere el micrófono",
            relato: [
              "Diriges el ministerio juvenil de tu iglesia. Mateo, de diecisiete años, habla muy bien, y cuando dirige la reunión todos lo escuchan.",
              "Pero solo viene los viernes que le toca hablar. Si le pides otra cosa, dice que acomodar o recibir es para los demás.",
              "Quieres ayudarlo a liderar como Jesús enseñó.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Por dónde empiezas con Mateo?",
                opciones: [
                  { texto: "Reconozco primero su don: habla bien, y la gente lo escucha.", bien: true, explica: "El primer paso es reconocer su don: el joven habla bien y la gente lo escucha." },
                  { texto: "Le quito el micrófono delante de todos, para que aprenda la lección.", explica: "Lo que preocupa se habla en privado; y antes de corregir, se reconoce su don." },
                  { texto: "Lo dejo como está, porque es el que mejor habla de todo el grupo.", explica: "Reconocer su don no es dejarlo así: después se le enseña a liderar sirviendo." },
                ],
                apoyo: "Paso 1, reconocer su don: el joven habla bien y la gente lo escucha",
                explica: "Antes de corregir, el líder reconoce el don del joven: habla bien y la gente lo escucha.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo le hablas de lo que te preocupa?",
                opciones: [
                  { texto: "En privado: leemos Juan 13:14-15 y hablamos de liderar.", bien: true, explica: "Se conversa en privado: leen juntos Juan 13:14-15, donde Jesús lava los pies de sus discípulos y les deja ejemplo, y hablan de qué significa liderar." },
                  { texto: "Delante del grupo, para que todos aprendan de su error.", explica: "Esta conversación se tiene en privado, no delante de los demás." },
                  { texto: "Con una indirecta en la enseñanza del viernes, sin nombrarlo.", explica: "Se conversa en privado y con la Palabra: leen juntos Juan 13:14-15 y hablan de qué significa liderar." },
                ],
                apoyo: "Paso 2, conversar en privado: leen juntos Juan 13:14-15 y hablan de qué significa liderar",
                explica: "La conversación es en privado y con la Palabra: Juan 13:14-15.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué tarea le das a Mateo?",
                opciones: [
                  { texto: "Un mes recibiendo a los nuevos y acomodando el salón.", bien: true, explica: "Se le da una tarea de servicio: un mes recibiendo a los nuevos y acomodando el salón antes de la reunión." },
                  { texto: "Predicar todos los viernes, para que se sienta valorado.", explica: "Antes de volver al micrófono, se le da una tarea de servicio." },
                  { texto: "Ninguna: que mire desde atrás hasta que cambie él solo.", explica: "No se le deja solo ni sin tarea: se le da una tarea de servicio y se le acompaña." },
                ],
                apoyo: "Paso 3, darle una tarea de servicio: un mes recibiendo a los nuevos y acomodando el salón antes de la reunión",
                explica: "La tarea de servicio le enseña a hacer también lo que nadie ve.",
              },
              {
                tipo: "situacion",
                pregunta: "Durante ese mes, ¿qué haces tú?",
                opciones: [
                  { texto: "Sirvo junto a él, y le cuento por qué lo hago.", bien: true, explica: "El líder adulto lo acompaña: sirve junto a él y le cuenta por qué lo hace." },
                  { texto: "Lo vigilo desde lejos, para ver en qué se equivoca.", explica: "Se le acompaña de cerca: el líder adulto sirve junto a él." },
                  { texto: "Le dejo la tarea y me ocupo solo de dirigir la reunión.", explica: "Los jóvenes aprenden a servir viendo a sus líderes servir: el líder sirve junto a él." },
                ],
                apoyo: "Paso 4, acompañarlo: el líder adulto sirve junto a él y le cuenta por qué lo hace",
                explica: "Los jóvenes aprenden a servir viendo a sus líderes servir.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, volver a darle el micrófono: cuando sirve con gozo, se le da la oportunidad de hablar, y se celebra su crecimiento",
                clave: {
                  id: "pr-juventud-4-2-a5-1",
                  tipo: "corta",
                  pregunta: "Pasado el mes, Mateo sirve con gozo. ¿Qué haces ahora con él?",
                  ideas: [
                    { id: "hablar", peso: 50, texto: "Le vuelvo a dar el micrófono: la oportunidad de hablar.", formas: ["(dar|doy|darle|devuelvo|devolver|devolverle|paso|pasar|pasarle|entrego|entregar|entregarle) microfono", "(oportunidad|ocasion|chance) de (hablar|predicar|dirigir)", "(vuelvo|volvere|volveria) a (darle|dar|pasarle|pasar|entregarle)", "que (hable|predique|dirija) (otra|nuevo|nuevamente)"] },
                    { id: "celebrar", peso: 50, texto: "Y celebro su crecimiento.", formas: ["celebr*", "felicit*", "reconoc* (su|el) crecimiento", "su crecimiento", "lo que (crecio|cambio|aprendio)", "festej*"] },
                  ],
                  modelo: "Le vuelvo a dar el micrófono: como ahora sirve con gozo, le doy la oportunidad de hablar en la reunión. Y celebro su crecimiento, porque aprendió a liderar con la toalla en la mano.",
                },
              },
            ],
          },
          {
            apoyo: "Los jóvenes aprenden a servir viendo a sus líderes servir",
            ref: "Juan 13:14-15",
            titulo: "Un equipo que no quiere servir",
            relato: [
              "Eres el líder adulto del grupo de jóvenes. Tus jóvenes líderes dirigen la alabanza y los juegos, pero nadie quiere acomodar el salón ni limpiar después.",
              "Tú llegas justo a la hora de empezar, y te vas apenas termina la enseñanza.",
              "Un joven nuevo se sienta solo cada viernes, y nadie se le acerca.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué cambias primero?",
                opciones: [
                  { texto: "Mi ejemplo, porque así aprenden ellos a servir.", bien: true, explica: "Los jóvenes aprenden a servir viendo a sus líderes servir: el cambio empieza por el líder." },
                  { texto: "Las reglas: nadie dirige la alabanza si antes no limpia.", explica: "Una regla no reemplaza el ejemplo: los jóvenes aprenden a servir viendo a sus líderes servir." },
                  { texto: "Nada: acomodar y limpiar no es la tarea de un líder.", explica: "El liderazgo de servicio hace también lo que nadie ve." },
                ],
                apoyo: "Los jóvenes aprenden a servir viendo a sus líderes servir",
                explica: "El cambio empieza por el líder: los jóvenes aprenden a servir viendo a sus líderes servir.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo se ve ese cambio el viernes que viene?",
                opciones: [
                  { texto: "Llego temprano, limpio después y me acerco al que está solo.", bien: true, explica: "Que te vean llegar temprano, limpiar después y acercarte al que está solo." },
                  { texto: "Llego a tiempo para predicar, y le pido a otro joven que limpie.", explica: "Los jóvenes aprenden viendo: que te vean llegar temprano y limpiar después." },
                  { texto: "Me quedo en la puerta para anotar quién llega tarde.", explica: "Que te vean llegar temprano, limpiar después y acercarte al que está solo." },
                ],
                apoyo: "Que te vean llegar temprano, limpiar después y acercarte al que está solo",
                explica: "El líder que sirve llega temprano, limpia después y se acerca al que está solo, y los jóvenes lo ven.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué pasaje lees con tus jóvenes líderes?",
                opciones: [
                  { texto: "Juan 13:14-15: Jesús lavó los pies y nos dejó ejemplo.", bien: true, explica: "Jesús lavó los pies de sus discípulos y les dijo: «Porque ejemplo os he dado, para que como yo os he hecho, vosotros también hagáis»." },
                  { texto: "Uno sobre la autoridad, para que me obedezcan sin quejarse.", explica: "El pasaje que enseña a servir es Juan 13:14-15: Jesús lavó los pies de sus discípulos y les dejó ejemplo." },
                  { texto: "Ninguno: el servicio se aprende solo con reglas claras.", explica: "Jesús enseñó a servir con su ejemplo: lavó los pies de sus discípulos (Juan 13:14-15)." },
                ],
                apoyo: "«Porque ejemplo os he dado, para que como yo os he hecho, vosotros también hagáis»",
                explica: "Jesús lavó los pies de sus discípulos y les dejó ejemplo, para que hicieran como él.",
              },
              {
                tipo: "explica",
                apoyo: "Liderar no es tener el micrófono: es tener la toalla en la mano",
                clave: {
                  id: "pr-juventud-4-2-a5-2",
                  tipo: "corta",
                  pregunta: "¿Qué tareas que nadie ve vas a hacer con tus jóvenes esta semana, y por qué así?",
                  ideas: [
                    { id: "tareas", peso: 50, texto: "Tareas que nadie ve: llegar temprano a acomodar, limpiar después o acercarme al que está solo.", formas: ["temprano", "acomod*", "limpi*", "al que esta solo", "(acerc*|sent*) (al|con) (joven|nuevo)", "recib* a los nuevos", "barr*", "orden* (el|las)"] },
                    { id: "ejemplo", peso: 50, texto: "Porque los jóvenes aprenden a servir viendo a sus líderes servir, como Jesús nos dio ejemplo.", formas: ["viendo", "(me|nos) (ven|vean|miran|miren)", "ejemplo", "aprenden a servir", "como jesus", "jesus (lavo|sirvio)", "toalla"] },
                  ],
                  errores: [
                    { id: "otros", texto: "Las tareas que nadie ve las hace primero el líder: los jóvenes aprenden a servir viendo a sus líderes servir.", formas: ["que (limpien|acomoden|barran|ordenen)", "(otros|ellos) (limpien|acomoden|limpian|acomodan)"], anula: "tareas" },
                  ],
                  modelo: "Esta semana llegaré temprano a acomodar el salón, limpiaré después de la reunión y me acercaré al joven que está solo. Lo haré así porque los jóvenes aprenden a servir viendo a sus líderes servir, como Jesús nos dio ejemplo.",
                },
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
            caso: "Un joven de tu grupo te dice: Aquí el más grande es el que da las órdenes, y yo quiero ser grande.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que, según Jesús, el que quiere hacerse grande será servidor.", bien: true, explica: "Jesús dijo: «el que quiera hacerse grande entre vosotros será vuestro servidor»." },
              { texto: "Que tiene razón: el que manda es el más grande del grupo de jóvenes.", explica: "Jesús enseñó otra cosa: el que quiere hacerse grande será servidor." },
              { texto: "Que el más grande es el que tiene más años sirviendo en la iglesia.", explica: "Para Jesús, ser grande no depende de los años: el que quiere hacerse grande será servidor." },
              { texto: "Que el más grande es el que mejor habla delante de los demás.", explica: "Liderar no es tener el micrófono: el que quiere hacerse grande será servidor." },
            ],
            apoyo: "Jesús enseñó que el que quiere hacerse grande será servidor, porque él no vino para ser servido, sino para servir y dar su vida",
            ref: "Marcos 10:43-45",
            explica: "Jesús enseñó que el que quiere hacerse grande será servidor, porque él mismo no vino para ser servido, sino para servir y dar su vida.",
          },
          {
            caso: "Una joven te pregunta: Si Jesús era el Maestro, ¿por qué lavó los pies de sus discípulos?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Para darles ejemplo: él no vino a ser servido, sino a servir.", bien: true, explica: "Jesús les dijo: «Porque ejemplo os he dado, para que como yo os he hecho, vosotros también hagáis»." },
              { texto: "Porque esa noche no había ningún siervo que lo hiciera por él.", explica: "Jesús lo hizo para dejarles ejemplo: él no vino para ser servido, sino para servir." },
              { texto: "Para enseñar que hay que lavarse bien los pies antes de comer.", explica: "Jesús lo hizo para dejarles ejemplo de servicio: «para que como yo os he hecho, vosotros también hagáis»." },
              { texto: "Porque sus discípulos se lo pidieron como un favor especial.", explica: "Jesús lavó los pies de sus discípulos para dejarles ejemplo de servicio, no para hacerles un favor." },
            ],
            apoyo: "La noche antes de morir, lavó los pies de sus discípulos y les dijo",
            ref: "Juan 13:14-15",
            explica: "La noche antes de morir, Jesús lavó los pies de sus discípulos y les dejó ejemplo: él no vino para ser servido, sino para servir.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El liderazgo de poder pregunta quién me sirve; el de servicio, a quién puedo servir",
            ref: "Filipenses 2:3-4",
            clave: {
              id: "pr-juventud-4-2-a7-1",
              tipo: "corta",
              pregunta: "¿Qué pregunta el liderazgo de poder y qué pregunta el de servicio? ¿Y qué hace cada uno cuando lo corrigen?",
              ideas: [
                { id: "pregunta", peso: 50, texto: "El de poder pregunta quién me sirve; el de servicio, a quién puedo servir.", formas: ["a quien (puedo|puede|pueda|podemos|podria) servir", "a quien serv*", "en quien (puedo|puede) servir"] },
                { id: "corregir", peso: 50, texto: "El de poder se ofende cuando lo corrigen; el de servicio escucha y aprende.", formas: ["escucha y aprende", "escuch* aprend*", "aprende", "acept* (la|las) correccion*", "escucha la correccion", "escuch* cuando (lo|le|los) corrigen"] },
              ],
              errores: [
                { id: "servicio-ofende", texto: "El de servicio no se ofende: escucha y aprende cuando lo corrigen.", formas: ["servicio se ofende", "servicio se enoja"], anula: "corregir" },
                { id: "poder-escucha", texto: "El de poder se ofende cuando lo corrigen; el que escucha y aprende es el de servicio.", formas: ["poder escucha"], anula: "corregir" },
                { id: "poder-sirve", texto: "El de poder pregunta quién me sirve; el que pregunta a quién puede servir es el de servicio.", formas: ["poder pregunta a quien", "poder (busca|piensa) a quien"], anula: "pregunta" },
                { id: "servicio-quien", texto: "El de servicio no pregunta quién le sirve: pregunta a quién puede servir.", formas: ["servicio pregunta quien (me|le) sirve"], anula: "pregunta" },
                { id: "al-reves-servicio", texto: "Las dos maneras quedaron al revés: el de servicio escucha y aprende, y el de poder se ofende.", formas: ["servicio pregunta quien (me|le) sirve"], anula: "corregir" },
                { id: "al-reves-poder", texto: "Las dos maneras quedaron al revés: el de poder pregunta quién me sirve y se ofende cuando lo corrigen.", formas: ["poder pregunta a quien"], anula: "corregir" },
              ],
              modelo: "El liderazgo de poder pregunta quién me sirve, y se ofende cuando lo corrigen. El de servicio pregunta a quién puedo servir, y cuando lo corrigen escucha y aprende.",
            },
          },
          {
            apoyo: "El de poder busca el micrófono; el de servicio hace también lo que nadie ve",
            ref: "Filipenses 2:3-4",
            clave: {
              id: "pr-juventud-4-2-a7-2",
              tipo: "corta",
              pregunta: "El líder de poder busca el micrófono y se rodea de los que lo aplauden. ¿Qué hace, en cambio, el líder de servicio?",
              ideas: [
                { id: "nadie", peso: 50, texto: "El de poder busca el micrófono; el de servicio hace también lo que nadie ve.", formas: ["lo que nadie ve", "nadie (ve|mira|nota)", "lo que no se ve", "detras de escena"] },
                { id: "otros", peso: 50, texto: "El de poder se rodea de los que lo aplauden; el de servicio forma a otros para que crezcan.", formas: ["forma a otros", "(forma|formar|formando|formo) a (otros|nuevos|jovenes)", "para que crezcan", "que crezcan", "ayud* a crecer", "ensen* a otros", "otros a crecer", "otros crezcan", "nadie (ve|mira|nota) y (forma|ayuda|ensena|prepara)"] },
              ],
              errores: [
                { id: "servicio-microfono", texto: "El que busca el micrófono es el liderazgo de poder.", formas: ["servicio busca el microfono", "servicio (busca|quiere|pide) microfono"], anula: "nadie" },
                { id: "poder-forma", texto: "El de poder se rodea de los que lo aplauden; el que forma a otros es el de servicio.", formas: ["poder forma"], anula: "otros" },
              ],
              modelo: "El líder de servicio hace también lo que nadie ve, como acomodar el salón antes de la reunión, y forma a otros jóvenes para que crezcan, en vez de rodearse de los que lo aplauden.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. El carácter del líder joven
    "juventud-4-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hace el talento, y qué solo hace el carácter?", reverso: "El talento lleva a un lugar; solo el carácter sostiene allí.", apoyo: "El talento lleva a un lugar; solo el carácter sostiene allí" },
              { frente: "¿Les faltaban dones a muchos de los líderes que cayeron?", reverso: "No: les faltó carácter.", apoyo: "Muchos líderes cayeron no por falta de dones, sino por falta de carácter" },
              { frente: "¿Qué cuida primero el líder, y por qué?", reverso: "Su corazón, porque de él mana la vida.", apoyo: "Por eso el líder cuida primero su corazón" },
              { frente: "¿Cuál es el peligro más grande del líder?", reverso: "El orgullo.", apoyo: "El peligro más grande del líder es el orgullo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pidió Pablo a Tito para los jóvenes y para él mismo?", reverso: "Que los jóvenes fueran prudentes, y él, ejemplo de buenas obras.", apoyo: "Pablo pidió a los jóvenes ser prudentes y a Tito ser ejemplo de buenas obras" },
              { frente: "¿Cómo se disciplina el líder?", reverso: "Como un atleta.", apoyo: "Y el líder se disciplina, como un atleta" },
              { frente: "¿Qué vale más en un líder joven que su talento?", reverso: "Su carácter.", apoyo: "El carácter del líder joven se ve en la integridad, la humildad, la pureza, la disciplina y la fidelidad, y vale más que el talento" },
              { frente: "¿A quién lastima una plataforma grande sobre un carácter pequeño?", reverso: "Al joven y a los demás.", apoyo: "Una plataforma grande sobre un carácter pequeño termina lastimando al joven y a los demás" },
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
            consigna: "Cuando Samuel buscaba un rey, ¿qué le dijo Dios que mira Jehová? Toca las palabras que lo dicen.",
            texto: "Jehová no mira lo que mira el hombre; pues el hombre mira lo que está delante de sus ojos, pero Jehová mira [[el corazón]]",
            apoyo: "Cuando Samuel buscaba un rey, Dios le dijo",
            ref: "1 Samuel 16:7",
            explica: "El hombre mira lo que está delante de sus ojos, pero Jehová mira el corazón: por eso el carácter del líder vale más que su talento.",
          },
          {
            consigna: "¿Qué va antes del quebrantamiento, y qué va antes de la caída? Toca las palabras que lo dicen.",
            texto: "Antes del quebrantamiento es [[la soberbia]], Y antes de la caída [[la altivez de espíritu]]",
            apoyo: "El peligro más grande del líder es el orgullo",
            ref: "Proverbios 16:18",
            explica: "La soberbia va antes del quebrantamiento, y la altivez de espíritu, antes de la caída: el peligro más grande del líder es el orgullo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña la lección sobre el liderazgo de un joven.",
            texto: "El [[talento]] puede llevar a un joven a un lugar de liderazgo, pero solo el [[carácter]] lo [[sostiene]] allí.",
            distractores: ["orgullo", "aplauso", "derriba"],
            errores: {
              orgullo: "Lo que puede llevar a un joven a un lugar de liderazgo es el talento.",
              aplauso: "Solo el carácter sostiene al joven en un lugar de liderazgo.",
              derriba: "El carácter no derriba al líder: lo sostiene allí.",
            },
            apoyo: "El talento puede llevar a un joven a un lugar de liderazgo, pero solo el carácter lo sostiene allí",
            explica: "El talento puede llevar a un joven a un lugar de liderazgo, pero solo el carácter lo sostiene allí: muchos líderes cayeron no por falta de dones, sino por falta de carácter.",
          },
          {
            consigna: "Completa lo que Dios mira y lo que termina lastimando a un joven.",
            texto: "Dios mira el [[corazón]], y una plataforma [[grande]] sobre un carácter [[pequeño]] termina lastimando al joven y a los demás.",
            distractores: ["rostro", "baja", "maduro"],
            errores: {
              rostro: "Jehová no mira lo que mira el hombre: mira el corazón.",
              baja: "Lo que lastima es una plataforma grande sobre un carácter pequeño.",
              maduro: "Lo que termina lastimando es un carácter pequeño debajo de una plataforma grande.",
            },
            apoyo: "Una plataforma grande sobre un carácter pequeño termina lastimando al joven y a los demás",
            ref: "1 Samuel 16:7",
            explica: "Jehová no mira lo que mira el hombre: mira el corazón. Por eso no se pone al frente a un joven solo porque tiene talento: una plataforma grande sobre un carácter pequeño termina lastimando al joven y a los demás.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada área del carácter con lo que hace el líder joven.",
            pares: [
              ["La integridad", "Es el mismo en la iglesia, en la escuela, en casa y en las redes"],
              ["La humildad", "Reconoce sus errores y deja que otros brillen"],
              ["La pureza", "Cuida su mente, su cuerpo y sus relaciones"],
              ["La disciplina", "Ora, estudia, cumple lo que promete y llega a tiempo"],
              ["La fidelidad", "Sigue sirviendo aunque nadie lo vea ni lo aplauda"],
            ],
            apoyo: "Las áreas del carácter del líder joven",
            explica: "La integridad es ser el mismo en todas partes; la humildad reconoce sus errores y deja que otros brillen; la pureza cuida la mente, el cuerpo y las relaciones; la disciplina ora, estudia, cumple y llega a tiempo; y la fidelidad sigue sirviendo aunque nadie lo vea.",
          },
          {
            consigna: "Une cada palabra con lo que enseña la lección sobre el carácter del líder joven.",
            pares: [
              ["El corazón", "Se guarda, porque de él mana la vida"],
              ["La prudencia", "Pablo pidió a Tito que exhortara a los jóvenes a tenerla"],
              ["Las buenas obras", "Tito debía ser ejemplo de ellas en todo"],
              ["El orgullo", "Es el peligro más grande del líder"],
              ["La disciplina", "El líder la vive como un atleta"],
            ],
            apoyo: "Y el líder se disciplina, como un atleta",
            explica: "El líder guarda su corazón, porque de él mana la vida; Pablo pidió a Tito exhortar a los jóvenes a ser prudentes y ser él mismo ejemplo de buenas obras; el orgullo es el peligro más grande del líder; y el líder se disciplina como un atleta.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Qué área del carácter cuida cada joven líder? Lleva cada frase a su grupo.",
            grupos: ["La integridad", "La humildad", "La disciplina"],
            frases: [
              { texto: "Es el mismo en la escuela que en la iglesia", grupo: 0 },
              { texto: "En sus redes vive lo mismo que en su casa", grupo: 0 },
              { texto: "Reconoce sus errores cuando se equivoca", grupo: 1 },
              { texto: "Deja que otro joven brille en la alabanza", grupo: 1 },
              { texto: "Ora y estudia cada día", grupo: 2 },
              { texto: "Cumple lo que promete", grupo: 2 },
              { texto: "Llega a tiempo a los ensayos", grupo: 2 },
            ],
            apoyo: "El carácter del líder joven se ve en la integridad, la humildad, la pureza, la disciplina y la fidelidad, y vale más que el talento",
            explica: "La integridad es ser el mismo en la iglesia, en la escuela, en casa y en las redes; la humildad reconoce sus errores y deja que otros brillen; y la disciplina ora, estudia, cumple lo que promete y llega a tiempo.",
          },
          {
            consigna: "¿Qué área del carácter muestra cada ejemplo? Lleva cada frase a su grupo.",
            grupos: ["La pureza", "La fidelidad", "La humildad"],
            frases: [
              { texto: "Cuida su mente y lo que piensa", grupo: 0 },
              { texto: "Cuida su cuerpo", grupo: 0 },
              { texto: "Cuida sus relaciones", grupo: 0 },
              { texto: "Sigue sirviendo aunque nadie lo vea", grupo: 1 },
              { texto: "Sirve igual aunque nadie lo aplauda", grupo: 1 },
              { texto: "Reconoce sus errores", grupo: 2 },
              { texto: "Deja que otros brillen", grupo: 2 },
            ],
            apoyo: "La pureza: cuida su mente, su cuerpo y sus relaciones",
            explica: "La pureza cuida la mente, el cuerpo y las relaciones; la fidelidad sigue sirviendo aunque nadie lo vea ni lo aplauda; y la humildad reconoce sus errores y deja que otros brillen.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: un joven con mucho talento y poca humildad",
            ref: "1 Samuel 16:7",
            titulo: "La voz más linda del grupo",
            relato: [
              "Diriges el ministerio juvenil. Valeria canta muy bien, y dirige la alabanza de los viernes.",
              "Pero se burla de los que se equivocan en los ensayos, y cuando alguien le sugiere algo, no acepta correcciones.",
              "Algunos jóvenes del equipo ya no quieren cantar con ella.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué problema ves en Valeria?",
                opciones: [
                  { texto: "Tiene mucho talento, pero le falta crecer en humildad.", bien: true, explica: "Canta muy bien, pero se burla de los que se equivocan y no acepta correcciones: tiene talento y le falta humildad." },
                  { texto: "Le falta talento para dirigir bien la alabanza del grupo.", explica: "Valeria canta muy bien: su problema no es el talento, sino la humildad." },
                  { texto: "Ninguno: canta mejor que todos, y eso es lo que importa.", explica: "El carácter vale más que el talento, y burlarse de los demás muestra poca humildad." },
                ],
                apoyo: "Paso 1, ver el problema: canta muy bien, pero se burla de los que se equivocan y no acepta correcciones",
                explica: "El primer paso es ver el problema: tiene talento, pero le falta humildad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo le hablas de lo que pasa?",
                opciones: [
                  { texto: "A solas: lo que valoro en ella y lo que me preocupa.", bien: true, explica: "Se habla a solas, y el líder le dice lo que valora en ella y lo que le preocupa, con ejemplos concretos." },
                  { texto: "Delante del equipo, para que todos vean que la corriges.", explica: "Esta conversación es a solas, no delante de los demás." },
                  { texto: "Por mensaje, con una lista de todo lo que hace mal.", explica: "Se habla a solas, con lo que el líder valora en ella y lo que le preocupa, y con ejemplos concretos." },
                ],
                apoyo: "Paso 2, hablar a solas: el líder le dice lo que valora en él y lo que preocupa, con ejemplos concretos",
                explica: "La conversación es a solas, con lo que el líder valora y lo que le preocupa, y con ejemplos concretos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le muestras de la Palabra?",
                opciones: [
                  { texto: "Dios mira el corazón; la soberbia va antes de la caída.", bien: true, explica: "Leen 1 Samuel 16:7 y Proverbios 16:18: Jehová mira el corazón, y antes de la caída está la altivez de espíritu." },
                  { texto: "Que Dios da talentos para que todos admiren al que canta.", explica: "La lección enseña otra cosa: Jehová no mira lo que mira el hombre, mira el corazón (1 Samuel 16:7)." },
                  { texto: "Que el que canta mejor merece el primer lugar en la iglesia.", explica: "Jehová no mira lo que mira el hombre: mira el corazón." },
                ],
                apoyo: "Paso 3, la Palabra: leen 1 Samuel 16:7 y Proverbios 16:18",
                explica: "1 Samuel 16:7 enseña que Jehová mira el corazón, y Proverbios 16:18, que la soberbia va antes del quebrantamiento.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le propones por un tiempo?",
                opciones: [
                  { texto: "Servir detrás de escena y verse cada semana con un mentor.", bien: true, explica: "Durante un tiempo sirve detrás de escena y se reúne cada semana con un mentor." },
                  { texto: "Dejar el grupo hasta que aprenda ella sola a ser humilde.", explica: "No se la deja sola: sirve detrás de escena y se reúne cada semana con un mentor." },
                  { texto: "Seguir al frente igual, pero cantando menos canciones cada viernes.", explica: "No se pone al frente a un joven solo porque tiene talento: por un tiempo sirve detrás de escena." },
                ],
                apoyo: "Paso 4, un tiempo para crecer: durante un tiempo sirve detrás de escena y se reúne cada semana con un mentor",
                explica: "Es un tiempo para crecer: sirve detrás de escena y se reúne cada semana con un mentor.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, volver al frente: cuando se ven cambios en su trato con los demás, vuelve a cantar, y se le sigue acompañando",
                clave: {
                  id: "pr-juventud-4-3-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cuándo vuelve Valeria a dirigir la alabanza, y qué haces después?",
                  ideas: [
                    { id: "cambios", peso: 50, texto: "Cuando se ven cambios en su trato con los demás.", formas: ["cambios en su trato", "cambi* (su|el) trato", "trat* (mejor|bien) a los demas", "su trato", "dej* de burlarse", "ya no se burla", "acept* correcciones", "acept* (la|las) correccion*", "cuando (cambie|cambia|cambio)", "cuando haya cambiado", "se (vean|ven) cambios", "veamos cambios"] },
                    { id: "acompanar", peso: 50, texto: "Vuelve a cantar, y se la sigue acompañando.", formas: ["sigu* acompan*", "(sigo|seguire|seguiria|seguimos) acompan*", "acompan*", "segui* cerca", "segui* con (ella|mentor)", "no la (dejo|dejare|dejaria) sola", "con su mentor", "el mentor"] },
                  ],
                  modelo: "Vuelve a dirigir la alabanza cuando se ven cambios en su trato con los demás: deja de burlarse y acepta correcciones. Después la sigo acompañando con su mentor, para que siga creciendo en humildad.",
                },
              },
            ],
          },
          {
            apoyo: "No pongas al frente a un joven solo porque tiene talento",
            ref: "Proverbios 16:18",
            titulo: "El mejor baterista de la iglesia",
            relato: [
              "Bruno, de dieciocho años, toca la batería mejor que nadie en la iglesia, y este año dirige el equipo de música de los jóvenes.",
              "Pero no deja tocar a los más nuevos, se ríe cuando alguien falla y nunca reconoce sus propios errores.",
              "El pastor de jóvenes te pide que lo acompañes.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué área de su carácter necesita crecer?",
                opciones: [
                  { texto: "La humildad: reconocer sus errores y dejar brillar a otros.", bien: true, explica: "La humildad reconoce sus errores y deja que otros brillen: es lo que le falta a Bruno." },
                  { texto: "La disciplina: practicar más horas para tocar todavía mejor.", explica: "Su problema no es cuánto toca: no reconoce sus errores ni deja que otros brillen, y eso es humildad." },
                  { texto: "Ninguna: si toca tan bien, su carácter ya está bien así.", explica: "El talento no muestra el carácter: no reconocer sus errores ni dejar tocar a los nuevos es falta de humildad." },
                ],
                apoyo: "La humildad: reconoce sus errores y deja que otros brillen",
                explica: "No reconocer sus errores ni dejar tocar a los nuevos muestra que le falta humildad.",
              },
              {
                tipo: "situacion",
                pregunta: "El pastor de jóvenes duda: Como toca tan bien, mejor no le decimos nada. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que una plataforma grande sobre un carácter pequeño lastima.", bien: true, explica: "No se pone al frente a un joven solo porque tiene talento: una plataforma grande sobre un carácter pequeño termina lastimando al joven y a los demás." },
                  { texto: "Que tiene razón: con tanto talento, lo demás no importa tanto.", explica: "El carácter vale más que el talento: el talento lleva a un lugar; solo el carácter sostiene allí." },
                  { texto: "Que lo saquen del equipo para siempre, sin hablar antes con él.", explica: "Al joven con talento y poca humildad se le habla a solas y se le acompaña para que crezca." },
                ],
                apoyo: "Una plataforma grande sobre un carácter pequeño termina lastimando al joven y a los demás",
                explica: "No se pone al frente a un joven solo porque tiene talento, ni se deja de acompañarlo: se le ayuda a crecer en humildad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezas a acompañarlo?",
                opciones: [
                  { texto: "Hablo a solas con él, con ejemplos concretos de lo que pasa.", bien: true, explica: "Se habla a solas: lo que valoras en él y lo que te preocupa, con ejemplos concretos." },
                  { texto: "Le hablo delante de los músicos, para que aprenda la lección.", explica: "Esta conversación es a solas, no delante del equipo." },
                  { texto: "Le mando un mensaje con la lista de todo lo que hace mal.", explica: "Se habla a solas, con lo que valoras en él y lo que te preocupa, y con ejemplos concretos." },
                ],
                apoyo: "Paso 2, hablar a solas: el líder le dice lo que valora en él y lo que preocupa, con ejemplos concretos",
                explica: "Se empieza hablando a solas, con lo que el líder valora en él y lo que le preocupa, y con ejemplos concretos.",
              },
              {
                tipo: "situacion",
                pregunta: "Bruno te dice: Si no toco, ¿para qué voy a venir? ¿Qué le respondes?",
                opciones: [
                  { texto: "Que el fiel sirve aunque nadie lo vea ni lo aplauda.", bien: true, explica: "La fidelidad sigue sirviendo aunque nadie lo vea ni lo aplauda." },
                  { texto: "Que no venga hasta que lo vuelvan a poner a tocar al frente.", explica: "La fidelidad sigue sirviendo aunque nadie lo vea ni lo aplauda: por un tiempo, Bruno sirve detrás de escena." },
                  { texto: "Que tiene razón: el que no toca no le sirve de nada al grupo.", explica: "Servir no es solo estar al frente: la fidelidad sigue sirviendo aunque nadie lo vea ni lo aplauda." },
                ],
                apoyo: "La fidelidad: sigue sirviendo aunque nadie lo vea ni lo aplauda",
                explica: "La fidelidad sigue sirviendo aunque nadie lo vea ni lo aplauda; por un tiempo, Bruno sirve detrás de escena.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, un tiempo para crecer: durante un tiempo sirve detrás de escena y se reúne cada semana con un mentor",
                clave: {
                  id: "pr-juventud-4-3-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué hará Bruno durante un tiempo para crecer en humildad, y cuándo vuelve a tocar al frente?",
                  ideas: [
                    { id: "tiempo", peso: 50, texto: "Durante un tiempo sirve detrás de escena y se reúne cada semana con un mentor.", formas: ["detras de escena", "detras del escenario", "mentor", "cada semana", "reun* (con|cada)"] },
                    { id: "volver", peso: 50, texto: "Vuelve al frente cuando se ven cambios en su trato con los demás, y se le sigue acompañando.", formas: ["cambios", "cambi* (su|el) trato", "su trato", "trat* (mejor|bien)", "sigu* acompan*", "cuando (cambie|mejore|reconozca)", "dej* (brillar|tocar) (otros|nuevos)"] },
                  ],
                  modelo: "Durante un tiempo, Bruno sirve detrás de escena y se reúne cada semana con un mentor. Vuelve a tocar al frente cuando se ven cambios en su trato con los demás, y se le sigue acompañando.",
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
            apoyo: "El talento puede llevar a un joven a un lugar de liderazgo, pero solo el carácter lo sostiene allí",
            ref: "1 Samuel 16:7",
            clave: {
              id: "pr-juventud-4-3-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el carácter importa más que el talento en un líder joven? Da dos razones de la lección.",
              ideas: [
                { id: "sostiene", peso: 50, texto: "El talento lleva a un lugar, pero solo el carácter sostiene allí: muchos líderes cayeron por falta de carácter.", formas: ["sostien*", "solo el caracter", "falta de caracter", "lleva a un lugar", "mantien*"] },
                { id: "corazon", peso: 50, texto: "Dios no mira lo que mira el hombre: mira el corazón.", formas: ["(mira|ve|ver|mirar|miraba) (el|al) corazon", "el corazon", "lo que mira el hombre", "delante de (sus|los) ojos"] },
              ],
              errores: [
                { id: "talento", texto: "El carácter vale más que el talento.", formas: ["talento (vale|importa|cuenta) mas que", "solo importa el talento", "basta con el talento"], anula: "sostiene" },
                { id: "dones", texto: "Muchos líderes cayeron no por falta de dones, sino por falta de carácter.", formas: ["por falta de (dones|talento)"], anula: "sostiene" },
              ],
              modelo: "Porque el talento puede llevar a un joven a un lugar de liderazgo, pero solo el carácter lo sostiene allí: muchos líderes cayeron por falta de carácter. Además, Dios no mira lo que mira el hombre: mira el corazón.",
            },
          },
          {
            apoyo: "No pongas al frente a un joven solo porque tiene talento",
            ref: "Proverbios 16:18",
            clave: {
              id: "pr-juventud-4-3-a7-2",
              tipo: "corta",
              pregunta: "Un amigo dice que en el ministerio juvenil lo que más importa es el talento. ¿Qué le explicas con la lección?",
              ideas: [
                { id: "plataforma", peso: 50, texto: "Que una plataforma grande sobre un carácter pequeño termina lastimando al joven y a los demás.", formas: ["plataforma", "lastim*", "caracter pequeno", "hace dano", "dan* al joven", "sin caracter (lastim*|dana|hiere)"] },
                { id: "orgullo", peso: 50, texto: "Que el peligro más grande del líder es el orgullo: la soberbia va antes de la caída.", formas: ["orgull*", "soberbi*", "altivez", "antes de la caida", "quebrantamiento"] },
              ],
              errores: [
                { id: "razon", texto: "El talento no es lo que más importa: el carácter vale más que el talento.", formas: ["tiene razon", "tienes razon", "(doy|da) la razon"], anula: "orgullo" },
              ],
              modelo: "Le explico que no se pone al frente a un joven solo porque tiene talento: una plataforma grande sobre un carácter pequeño termina lastimando al joven y a los demás. Y que el peligro más grande del líder es el orgullo, porque la soberbia va antes de la caída.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. El equipo de liderazgo juvenil
    "juventud-4-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué puede hacer un equipo que no puede un líder solo?", reverso: "Hacer más, y por más tiempo.", apoyo: "Un líder solo puede hacer mucho, pero un equipo puede hacer más, y por más tiempo" },
              { frente: "¿Qué encuentra cada joven en un equipo de líderes?", reverso: "A alguien que lo conoce.", apoyo: "Además, en un equipo cada joven encuentra a alguien que lo conoce" },
              { frente: "Según el ejemplo de Nehemías, ¿de qué nace un equipo?", reverso: "De una visión compartida.", apoyo: "Un equipo nace de una visión compartida" },
              { frente: "¿Qué hacen los jóvenes líderes, y con quién?", reverso: "Ayudan en la alabanza, la bienvenida, los medios, los juegos y los grupos, siempre con un adulto.", apoyo: "Los jóvenes líderes: ayudan en la alabanza, la bienvenida, los medios, los juegos y los grupos, siempre con un adulto" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué actitud pide Pedro a los jóvenes?", reverso: "Estar sujetos a los mayores, y todos, revestirse de humildad.", apoyo: "Pedro pide a los jóvenes sujetarse a los mayores y a todos revestirse de humildad" },
              { frente: "¿Qué hace cada líder adulto del equipo?", reverso: "Acompaña un grupo pequeño de jóvenes.", apoyo: "Los líderes adultos: cada uno acompaña un grupo pequeño de jóvenes" },
              { frente: "¿Con qué ayudan los padres y los hermanos que apoyan?", reverso: "Con transporte, comida y oración.", apoyo: "El apoyo: los padres y los hermanos que ayudan con transporte, comida y oración" },
              { frente: "¿Tuvieron desacuerdos los grandes líderes de la Biblia?", reverso: "Sí: Pablo y Bernabé discutieron por Marcos.", apoyo: "Hasta los grandes líderes tuvieron desacuerdos" },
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
            consigna: "Completa lo que enseña la lección sobre trabajar juntos en el ministerio juvenil.",
            texto: "Un líder solo puede hacer mucho, pero un [[equipo]] puede hacer más, y por más [[tiempo]]; además, en él cada joven encuentra a alguien que lo [[conoce]].",
            distractores: ["solista", "dinero", "vigila"],
            errores: {
              solista: "Un líder solo puede hacer mucho, pero un equipo puede hacer más.",
              dinero: "Un equipo puede hacer más, y por más tiempo.",
              vigila: "En un equipo, cada joven encuentra a alguien que lo conoce.",
            },
            apoyo: "Un líder solo puede hacer mucho, pero un equipo puede hacer más, y por más tiempo",
            explica: "Un líder solo puede hacer mucho, pero un equipo puede hacer más, y por más tiempo; además, en un equipo cada joven encuentra a alguien que lo conoce.",
          },
          {
            consigna: "Completa cómo nace un equipo y qué se aprende en él.",
            texto: "Un equipo nace de una [[visión]] compartida; en él los jóvenes aprenden de los [[mayores]], y todos aprenden unos de otros con [[humildad]].",
            distractores: ["queja", "famosos", "orgullo"],
            errores: {
              queja: "Un equipo nace de una visión compartida, como cuando Nehemías compartió la visión con el pueblo.",
              famosos: "En el equipo, los jóvenes aprenden de los mayores.",
              orgullo: "Pedro pide a todos revestirse de humildad.",
            },
            apoyo: "En el equipo, los jóvenes aprenden de los mayores, y todos aprenden unos de otros",
            ref: "1 Pedro 5:5",
            explica: "Un equipo nace de una visión compartida, como cuando Nehemías compartió la visión con el pueblo; y Pedro pide a los jóvenes estar sujetos a los mayores y a todos revestirse de humildad.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre por qué el ministerio juvenil necesita un equipo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Un equipo puede hacer más que un líder solo, y por más tiempo.", verdad: true, explica: "Un líder solo puede hacer mucho, pero un equipo puede hacer más, y por más tiempo.", apoyo: "Un líder solo puede hacer mucho, pero un equipo puede hacer más, y por más tiempo" },
              { texto: "En un equipo de líderes, los jóvenes se pierden y nadie los conoce.", verdad: false, explica: "Es al revés: en un equipo cada joven encuentra a alguien que lo conoce.", apoyo: "Además, en un equipo cada joven encuentra a alguien que lo conoce" },
              { texto: "Nehemías compartió la visión, y el pueblo respondió: «Levantémonos y edifiquemos».", verdad: true, explica: "Así nació el trabajo en equipo: un equipo nace de una visión compartida.", apoyo: "Un equipo nace de una visión compartida", ref: "Nehemías 2:17-18" },
            ],
          },
          {
            consigna: "Sobre el equipo de liderazgo juvenil: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Lo mejor es que el líder de jóvenes lo haga todo solo.", verdad: false, explica: "Un líder solo puede hacer mucho, pero un equipo puede hacer más, y por más tiempo.", apoyo: "Un líder solo puede hacer mucho, pero un equipo puede hacer más, y por más tiempo" },
              { texto: "En el equipo, los jóvenes aprenden de los mayores, y todos aprenden unos de otros.", verdad: true, explica: "Así lo enseña la lección, con lo que Pedro pide a los jóvenes y a todos.", apoyo: "En el equipo, los jóvenes aprenden de los mayores, y todos aprenden unos de otros", ref: "1 Pedro 5:5" },
              { texto: "Pedro pide a los jóvenes que manden sobre los mayores.", verdad: false, explica: "Pedro pide a los jóvenes estar sujetos a los mayores, y a todos, revestirse de humildad.", apoyo: "Pedro pide a los jóvenes sujetarse a los mayores y a todos revestirse de humildad", ref: "1 Pedro 5:5" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Cómo se une cada parte del equipo de liderazgo juvenil? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "pastores", texto: "Los pastores de la iglesia", x: 50, y: 10 },
              { id: "lider", texto: "El líder de jóvenes", x: 50, y: 40 },
              { id: "vision", texto: "La visión", x: 12, y: 40 },
              { id: "adultos", texto: "Los líderes adultos", x: 25, y: 72 },
              { id: "grupo", texto: "Un grupo pequeño de jóvenes", x: 25, y: 95 },
              { id: "jovenes", texto: "Los jóvenes líderes", x: 80, y: 72 },
            ],
            enlaces: [
              { de: "lider", a: "pastores", relacion: "rinde cuentas a" },
              { de: "lider", a: "vision", relacion: "guía" },
              { de: "adultos", a: "grupo", relacion: "cada uno acompaña" },
              { de: "jovenes", a: "adultos", relacion: "sirven siempre con" },
            ],
            distractores: ["reemplaza a", "manda sin consultar a"],
            apoyo: "Un equipo de liderazgo juvenil tiene un líder que guía la visión, adultos que acompañan grupos, jóvenes líderes que sirven con un adulto y personas que apoyan",
            explica: "El líder o pastor de jóvenes guía la visión y rinde cuentas a los pastores de la iglesia; cada líder adulto acompaña un grupo pequeño de jóvenes; y los jóvenes líderes sirven siempre con un adulto.",
          },
          {
            consigna: "¿Qué hace cada parte del equipo? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "apoyo", texto: "Los padres y hermanos que apoyan", x: 18, y: 15 },
              { id: "ayuda", texto: "Transporte, comida y oración", x: 18, y: 85 },
              { id: "jovenes", texto: "Los jóvenes líderes", x: 50, y: 15 },
              { id: "tareas", texto: "La bienvenida, los medios y los juegos", x: 50, y: 85 },
              { id: "lider", texto: "El líder de jóvenes", x: 82, y: 15 },
              { id: "pastores", texto: "Los pastores de la iglesia", x: 82, y: 85 },
            ],
            enlaces: [
              { de: "apoyo", a: "ayuda", relacion: "ayudan con" },
              { de: "jovenes", a: "tareas", relacion: "ayudan, con un adulto, en" },
              { de: "lider", a: "pastores", relacion: "rinde cuentas a" },
            ],
            distractores: ["compite con", "no tiene que ver con"],
            apoyo: "El apoyo: los padres y los hermanos que ayudan con transporte, comida y oración",
            explica: "Los padres y los hermanos que apoyan ayudan con transporte, comida y oración; los jóvenes líderes ayudan en la bienvenida, los medios y los juegos, siempre con un adulto; y el líder de jóvenes rinde cuentas a los pastores de la iglesia.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena la reunión mensual del equipo de jóvenes, del primer paso al último.",
            pasos: [
              "Orar juntos y leer un pasaje corto",
              "Contar cómo está cada grupo pequeño y qué joven necesita atención",
              "Evaluar el mes: qué salió bien y qué hay que mejorar",
              "Planear el próximo mes: quién hace qué y para cuándo",
              "Formar: diez minutos de capacitación sobre un tema",
              "Cuidar al equipo: preguntar cómo está cada líder y orar",
            ],
            apoyo: "Ejemplo resuelto: la reunión mensual del equipo",
            explica: "Primero se ora y se lee un pasaje corto; segundo, se cuenta cómo está cada grupo pequeño; tercero, se evalúa el mes; cuarto, se planea el próximo; quinto, se forma con diez minutos de capacitación; y sexto, se cuida al equipo.",
          },
          {
            consigna: "Ordena lo que hace este mes el equipo de jóvenes en su reunión, del primer paso al último.",
            pasos: [
              "Oran juntos y leen un salmo corto",
              "Cuentan que en el grupo de Andrea hay un joven que necesita atención",
              "Ven qué salió bien en las reuniones del mes y qué hay que mejorar",
              "Deciden quién hace qué el mes que viene, y para cuándo",
              "Tienen diez minutos de capacitación sobre escuchar bien",
              "Preguntan cómo está cada líder y oran unos por otros",
            ],
            apoyo: "Sexto, cuidar al equipo: preguntar cómo está cada líder y orar unos por otros",
            explica: "La reunión empieza orando y leyendo un pasaje corto; sigue con cómo está cada grupo, la evaluación del mes y el plan del próximo; después, diez minutos de capacitación, como escuchar bien; y termina cuidando al equipo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Cuando hay un desacuerdo en el equipo, se habla en privado y con la verdad en amor, nunca delante de los jóvenes",
            ref: "Hechos 15:37-39",
            situacion: "Diriges el equipo de liderazgo juvenil. Un viernes, dos líderes adultos, Ricardo y Elena, discuten fuerte delante de los jóvenes por cómo organizar los juegos.",
            escenas: [
              {
                id: "e1",
                narra: "Los jóvenes dejan de jugar y se quedan mirando la discusión.",
                pregunta: "¿Qué haces en ese momento?",
                opciones: [
                  { texto: "Les pides seguir hablando en privado, cuando termine la reunión.", valor: 2, explica: "Un desacuerdo en el equipo se habla en privado y con la verdad en amor, nunca delante de los jóvenes.", siguiente: "e2" },
                  { texto: "Dejas que terminen de discutir: así los jóvenes ven cómo se resuelve.", valor: 0, explica: "Los desacuerdos del equipo nunca se hablan delante de los jóvenes.", siguiente: "e1b" },
                  { texto: "Calmas a los dos delante de todos, y das tú la solución allí mismo.", valor: 1, explica: "Calmar la discusión ayuda, pero el desacuerdo se habla en privado, nunca delante de los jóvenes.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al día siguiente, varios jóvenes comentan la discusión en sus redes y toman partido.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Hablas en privado con Ricardo y Elena, con la verdad en amor.", valor: 2, explica: "Cuando hay un desacuerdo en el equipo, se habla en privado y con la verdad en amor.", siguiente: "e2" },
                  { texto: "Publicas tu opinión en las redes, para dejar claro quién tenía razón.", valor: 0, explica: "Un desacuerdo del equipo nunca se habla delante de los jóvenes.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Después, a solas con ellos, ves que Ricardo y Elena siguen sin ponerse de acuerdo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Piden juntos ayuda al pastor, porque no se resuelve.", valor: 2, explica: "Si el desacuerdo no se resuelve, se pide ayuda al pastor." },
                  { texto: "Sacas a los dos del equipo, para no tener más problemas.", valor: 0, explica: "Hasta los grandes líderes tuvieron desacuerdos; si no se resuelve, se pide ayuda al pastor." },
                  { texto: "Decides tú por los dos, y les pides que no hablen más del tema.", valor: 1, explica: "Decidir puede calmar las cosas, pero si el desacuerdo no se resuelve, se pide ayuda al pastor." },
                ],
              },
              {
                id: "e3",
                narra: "Meses después, Tomás, un joven del equipo de medios, te pide volver. Hace un tiempo dejó la transmisión del culto sin terminar y se fue sin avisar.",
                pregunta: "¿Qué haces con Tomás?",
                opciones: [
                  { texto: "Hablas con él y le das una segunda oportunidad para servir.", valor: 2, explica: "Pablo y Bernabé se separaron por Marcos, pero años después Pablo dijo que Marcos le era útil: en un buen equipo hay segundas oportunidades." },
                  { texto: "Le dices que el que falla una vez ya no vuelve a servir.", valor: 0, explica: "El joven que falló una vez llegó a ser útil: en un buen equipo hay segundas oportunidades." },
                  { texto: "Lo dejas esperar sin respuesta, hasta que se canse de pedirlo.", valor: 0, explica: "En un buen equipo hay segundas oportunidades, como la que tuvo Marcos." },
                ],
              },
            ],
          },
          {
            apoyo: "En un buen equipo hay segundas oportunidades",
            ref: "2 Timoteo 4:11",
            situacion: "Eres el líder de jóvenes de tu iglesia. Diego, un joven del equipo de bienvenida, faltó tres viernes seguidos sin avisar, y los nuevos se quedaron sin quien los recibiera.",
            escenas: [
              {
                id: "e1",
                narra: "Diego vuelve y te pide perdón: tuvo problemas en su casa, y quiere seguir sirviendo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo escuchas y le das una segunda oportunidad para servir.", valor: 2, explica: "Pablo y Bernabé se separaron por Marcos, pero años después Pablo dijo que Marcos le era útil: en un buen equipo hay segundas oportunidades.", siguiente: "e2" },
                  { texto: "Le dices que el que falla una vez ya no sirve en el equipo.", valor: 0, explica: "El joven que falló una vez llegó a ser útil: en un buen equipo hay segundas oportunidades.", siguiente: "e1b" },
                  { texto: "Lo perdonas, pero le dices que espere un año entero para volver.", valor: 1, explica: "Perdonarlo está bien, pero en un buen equipo hay segundas oportunidades para servir.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Diego deja de venir a la iglesia. Su líder adulta te pregunta qué pasó.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Lo buscas y le ofreces otra oportunidad, como Pablo con Marcos.", valor: 2, explica: "Años después, Pablo escribió que Marcos le era «útil para el ministerio»: el joven que falló una vez llegó a ser útil.", siguiente: "e2" },
                  { texto: "Le dices que fue decisión de Diego, y que ya no hay nada que hacer.", valor: 0, explica: "En un buen equipo hay segundas oportunidades.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Rosa, una líder adulta, no está de acuerdo: cree que Diego no merece volver, y te lo dice delante de los jóvenes del equipo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pides hablarlo en privado, con la verdad en amor.", valor: 2, explica: "Cuando hay un desacuerdo en el equipo, se habla en privado y con la verdad en amor, nunca delante de los jóvenes." },
                  { texto: "Le respondes allí mismo, delante de todos, que el que decide eres tú.", valor: 0, explica: "Un desacuerdo del equipo nunca se habla delante de los jóvenes." },
                  { texto: "No le dices nada en ese momento, y esperas a que se olvide.", valor: 1, explica: "No discutir delante de los jóvenes está bien, pero el desacuerdo se habla después, en privado y con la verdad en amor." },
                ],
              },
              {
                id: "e3",
                narra: "Más tarde, Rosa y tú hablan del tema en privado, pero siguen sin ponerse de acuerdo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Buscan juntos la ayuda del pastor de la iglesia.", valor: 2, explica: "Si el desacuerdo no se resuelve, se pide ayuda al pastor." },
                  { texto: "Sacas a Rosa del equipo, para que no te vuelva a contradecir.", valor: 0, explica: "Hasta los grandes líderes tuvieron desacuerdos; si no se resuelve, se pide ayuda al pastor." },
                  { texto: "Dejas de hablarle a Rosa hasta que cambie de opinión.", valor: 0, explica: "El desacuerdo se habla con la verdad en amor, y si no se resuelve, se pide ayuda al pastor." },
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
            apoyo: "Si no se resuelve, se pide ayuda al pastor",
            ref: "Hechos 15:37-39",
            clave: {
              id: "pr-juventud-4-4-a7-1",
              tipo: "corta",
              pregunta: "Dos líderes de tu equipo no se ponen de acuerdo. ¿Cómo manejas el desacuerdo, según la lección?",
              ideas: [
                { id: "privado", peso: 50, texto: "Se habla en privado y con la verdad en amor, nunca delante de los jóvenes.", formas: ["privado", "a solas", "(hablo|hablamos|hablar|hablarles|llamo|reuno|reunirlos) aparte", "verdad en amor", "con amor", "no delante de los jovenes", "nunca delante", "lejos de los jovenes", "sin los jovenes"] },
                { id: "pastor", peso: 50, texto: "Si no se resuelve, se pide ayuda al pastor.", formas: ["ayuda al pastor", "(pedir|pido|pedimos|pediria|pide|pedire|pedirle|pedirian) ayuda", "al pastor", "con el pastor", "a los pastores"] },
              ],
              errores: [
                { id: "delante", texto: "Un desacuerdo del equipo nunca se habla delante de los jóvenes.", formas: ["delante de los jovenes", "frente a los jovenes", "en publico", "delante de todos"], anula: "privado" },
              ],
              modelo: "Hablo con ellos en privado y con la verdad en amor, nunca delante de los jóvenes. Si así no se resuelve el desacuerdo, pedimos ayuda al pastor.",
            },
          },
          {
            apoyo: "Pero años después, Pablo escribió sobre Marcos",
            ref: "2 Timoteo 4:11",
            clave: {
              id: "pr-juventud-4-4-a7-2",
              tipo: "corta",
              pregunta: "Un joven del equipo falló una vez y quiere volver a servir. ¿Qué haces, y qué ejemplo de la Biblia te guía?",
              ideas: [
                { id: "segunda", peso: 50, texto: "Le doy una segunda oportunidad: en un buen equipo hay segundas oportunidades.", formas: ["segunda* oportunidad*", "otra oportunidad", "nueva oportunidad", "(lo|le) (dejo|dejaria|dejare) (volver|servir)", "que vuelva a servir"] },
                { id: "marcos", peso: 50, texto: "Pablo y Bernabé se separaron por Marcos, pero años después Pablo dijo que Marcos le era útil.", formas: ["marcos (le|me) (era|es|fue) util", "util para el ministerio", "anos despues", "toma a marcos", "marcos llego ser util", "pablo (pidio|llamo|escribio|dijo) marcos"] },
              ],
              modelo: "Le doy una segunda oportunidad para servir, porque en un buen equipo hay segundas oportunidades. Me guía Marcos: Pablo y Bernabé se separaron por él, pero años después Pablo escribió que Marcos le era útil para el ministerio.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Planear y dirigir la reunión de jóvenes
    "juventud-4-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cómo se nota una reunión de jóvenes improvisada?", reverso: "Tiempos muertos, juegos que no terminan y una enseñanza sin rumbo.", apoyo: "Una reunión de jóvenes improvisada se nota: tiempos muertos, juegos que no terminan y una enseñanza sin rumbo" },
              { frente: "¿Qué regla da Pablo para las reuniones?", reverso: "Que todo se haga para edificación.", apoyo: "Pablo da la regla para las reuniones" },
              { frente: "¿Qué lugar tiene la Palabra en la reunión?", reverso: "Está en el centro.", apoyo: "Y la Palabra está en el centro" },
              { frente: "¿Cuántos mensajes lleva la enseñanza de la reunión?", reverso: "Uno solo, y claro.", apoyo: "La Palabra: una enseñanza clara, con un solo mensaje" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿De cuántas semanas son las series de enseñanza?", reverso: "De cuatro a seis semanas.", apoyo: "Planea las enseñanzas en series de cuatro a seis semanas" },
              { frente: "¿En qué ayuda una serie de enseñanza?", reverso: "A profundizar, y a que los jóvenes inviten a sus amigos.", apoyo: "Una serie ayuda a profundizar y a que los jóvenes inviten a sus amigos" },
              { frente: "¿Qué ayuda a que cada joven encuentre a Dios y a otros?", reverso: "Una reunión preparada con oración.", apoyo: "Una reunión preparada con oración ayuda a que cada joven encuentre a Dios y a otros" },
              { frente: "¿Frente a quién ensaya un joven su charla corta?", reverso: "Frente a su líder, que le da sugerencias.", apoyo: "Un ensayo: la practica en voz alta frente a su líder, que le da sugerencias" },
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
            consigna: "Une cada parte de la reunión de jóvenes con lo que se hace en ella.",
            pares: [
              ["La bienvenida", "Alguien recibe a cada joven por su nombre"],
              ["Un momento para conectar", "Un juego o una pregunta para romper el hielo"],
              ["La alabanza", "Canciones que los jóvenes puedan cantar y entender"],
              ["La Palabra", "Una enseñanza clara, con un solo mensaje"],
              ["Los grupos pequeños", "Conversar sobre lo que oyeron y orar unos por otros"],
            ],
            apoyo: "Las partes de una reunión de jóvenes",
            explica: "En la bienvenida alguien recibe a cada joven por su nombre; el momento para conectar rompe el hielo; la alabanza usa canciones que los jóvenes entienden; la Palabra trae un solo mensaje; y en los grupos pequeños se conversa y se ora.",
          },
          {
            consigna: "Une cada parte de la reunión con un ejemplo de la reunión de un viernes.",
            pares: [
              ["La bienvenida", "Recibir en la puerta a un joven nuevo por su nombre"],
              ["Un momento para conectar", "Diez minutos de un juego con reglas claras"],
              ["La Palabra", "Veinte minutos sobre un solo texto"],
              ["Los grupos pequeños", "Tres preguntas preparadas, y oración"],
              ["El cierre", "Anuncios breves y una despedida que invite a volver"],
            ],
            apoyo: "Una buena reunión de jóvenes tiene bienvenida, un momento para conectar, alabanza, la Palabra con un solo mensaje, grupos pequeños y un cierre, con tiempos claros",
            explica: "La bienvenida recibe a cada joven por su nombre; el juego para conectar dura diez minutos con reglas claras; la Palabra, veinte minutos sobre un solo texto; los grupos pequeños llevan tres preguntas preparadas; y el cierre, anuncios breves y una despedida que invite a volver.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena en el tiempo la reunión de un viernes, de noventa minutos, del primer momento al último.",
            eventos: [
              { texto: "El equipo de recepción saluda en la puerta y presenta a los nuevos", fecha: "7:00" },
              { texto: "Un juego para conectar, con reglas claras y un final a tiempo", fecha: "7:10" },
              { texto: "La alabanza, durante veinte minutos", fecha: "7:20" },
              { texto: "La Palabra: veinte minutos sobre un solo texto", fecha: "7:40" },
              { texto: "Los grupos pequeños, con tres preguntas preparadas", fecha: "8:00" },
              { texto: "Anuncios, oración y despedida", fecha: "8:20" },
            ],
            apoyo: "Ejemplo resuelto: una reunión de un viernes, de noventa minutos",
            explica: "A las 7:00, la bienvenida; a las 7:10, el juego para conectar; a las 7:20, la alabanza; a las 7:40, la Palabra; a las 8:00, los grupos pequeños; y a las 8:20, el cierre, con anuncios, oración y despedida.",
          },
          {
            consigna: "Planeas la reunión del viernes. Ordena en el tiempo lo que pasa, del primer momento al último.",
            eventos: [
              { texto: "Los de recepción reciben a cada joven por su nombre", fecha: "7:00, bienvenida" },
              { texto: "Todos juegan diez minutos para conectar", fecha: "7:10, juego" },
              { texto: "Los jóvenes cantan canciones que pueden entender", fecha: "7:20, alabanza" },
              { texto: "Un líder enseña un solo texto, con un solo mensaje", fecha: "7:40, la Palabra" },
              { texto: "Cada grupo conversa con tres preguntas y ora", fecha: "8:00, grupos pequeños" },
              { texto: "Los menores se van con quien los recoge", fecha: "8:20, cierre" },
            ],
            apoyo: "8:20, cierre: anuncios, oración y despedida; los menores se van con quien los recoge o con el permiso de sus padres",
            explica: "La reunión va de la bienvenida (7:00) al juego para conectar (7:10), la alabanza (7:20), la Palabra (7:40), los grupos pequeños (8:00) y el cierre (8:20), cuando los menores se van con quien los recoge o con el permiso de sus padres.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Planear una reunión de jóvenes y una serie de enseñanza",
            ref: "1 Corintios 14:26",
            titulo: "El mes que te toca planear",
            relato: [
              "El líder de jóvenes te encarga planear las reuniones de los viernes del próximo mes.",
              "La última reunión fue improvisada: hubo tiempos muertos, un juego que no terminaba y una enseñanza sin rumbo.",
              "Quieres que cada parte de la reunión ayude a crecer.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué regla guía tu plan?",
                opciones: [
                  { texto: "Que todo se haga para edificación: que ayude a crecer.", bien: true, explica: "Pablo da la regla: «Hágase todo para edificación». Cada parte de la reunión debe ayudar a crecer." },
                  { texto: "Que los jóvenes se diviertan, aunque no aprendan nada.", explica: "Cada parte de la reunión debe ayudar a crecer: «Hágase todo para edificación»." },
                  { texto: "Que la reunión dure lo más posible, sin ningún horario.", explica: "Una buena reunión tiene tiempos claros, y cada parte ayuda a crecer." },
                ],
                apoyo: "Pablo da la regla para las reuniones",
                explica: "La regla para las reuniones es «Hágase todo para edificación»: cada parte debe ayudar a crecer.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo planeas el juego para conectar?",
                opciones: [
                  { texto: "Diez minutos, con reglas claras y un final a tiempo.", bien: true, explica: "El juego para conectar dura diez minutos, con reglas claras y un final a tiempo." },
                  { texto: "Sin hora de terminar, hasta que los jóvenes se cansen.", explica: "Una reunión improvisada se nota en los juegos que no terminan: el juego tiene un final a tiempo." },
                  { texto: "Lo quitas: en una reunión de la iglesia no se juega.", explica: "La reunión tiene un momento para conectar: un juego o una pregunta para romper el hielo." },
                ],
                apoyo: "7:10, juego para conectar: diez minutos, con reglas claras y un final a tiempo",
                explica: "El juego para conectar dura diez minutos, con reglas claras y un final a tiempo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo planeas las enseñanzas del mes?",
                opciones: [
                  { texto: "Una serie de cuatro semanas, por ejemplo sobre la amistad.", bien: true, explica: "Las enseñanzas se planean en series de cuatro a seis semanas, por ejemplo sobre la amistad." },
                  { texto: "Un tema distinto cada viernes, el que se te ocurra ese día.", explica: "Una enseñanza sin rumbo se nota: las enseñanzas se planean en series de cuatro a seis semanas." },
                  { texto: "Que cada predicador traiga el tema que quiera, sin plan.", explica: "Las enseñanzas se planean en series, para profundizar." },
                ],
                apoyo: "Planea las enseñanzas en series de cuatro a seis semanas, por ejemplo sobre la identidad, la amistad o un libro de la Biblia",
                explica: "Una serie de cuatro a seis semanas, como una sobre la amistad, ayuda a profundizar.",
              },
              {
                tipo: "situacion",
                pregunta: "Al cierre, ¿cómo se van los menores?",
                opciones: [
                  { texto: "Con quien los recoge o con el permiso de sus padres.", bien: true, explica: "Al cierre, los menores se van con quien los recoge o con el permiso de sus padres." },
                  { texto: "Solos, si ya es tarde y nadie llegó a buscarlos.", explica: "Los menores se van con quien los recoge o con el permiso de sus padres." },
                  { texto: "Con cualquier joven mayor que se ofrezca a llevarlos.", explica: "Los menores se van con quien los recoge o con el permiso de sus padres." },
                ],
                apoyo: "8:20, cierre: anuncios, oración y despedida; los menores se van con quien los recoge o con el permiso de sus padres",
                explica: "El cierre lleva anuncios, oración y despedida, y los menores se van con quien los recoge o con el permiso de sus padres.",
              },
              {
                tipo: "explica",
                apoyo: "Una serie ayuda a profundizar y a que los jóvenes inviten a sus amigos",
                clave: {
                  id: "pr-juventud-4-5-a4-1",
                  tipo: "corta",
                  pregunta: "¿Por qué conviene planear las enseñanzas del mes en una serie, y no un tema suelto cada viernes?",
                  ideas: [
                    { id: "profundizar", peso: 50, texto: "Una serie ayuda a profundizar en un tema.", formas: ["profundiz*", "mas profundo", "a fondo", "mas hondo"] },
                    { id: "invitar", peso: 50, texto: "Y ayuda a que los jóvenes inviten a sus amigos.", formas: ["invit* amigos", "invit* otros", "traig* amigos", "trae* amigos", "invitar*", "inviten"] },
                  ],
                  modelo: "Porque una serie de cuatro a seis semanas, por ejemplo sobre la amistad, ayuda a profundizar en el tema. Además, una serie ayuda a que los jóvenes inviten a sus amigos.",
                },
              },
            ],
          },
          {
            apoyo: "Una buena reunión de jóvenes tiene bienvenida, un momento para conectar, alabanza, la Palabra con un solo mensaje, grupos pequeños y un cierre, con tiempos claros",
            ref: "Colosenses 3:16",
            titulo: "Una serie sobre la identidad",
            relato: [
              "Tu equipo quiere enseñar sobre la identidad en las reuniones de los viernes.",
              "Un joven líder propone que cada viernes hable alguien distinto sobre lo que quiera, sin preparar nada.",
              "Tú quieres que cada reunión tenga sus partes y sus tiempos claros.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo planeas las enseñanzas sobre la identidad?",
                opciones: [
                  { texto: "En una serie de cuatro a seis semanas seguidas.", bien: true, explica: "Las enseñanzas se planean en series de cuatro a seis semanas: una serie ayuda a profundizar y a que los jóvenes inviten a sus amigos." },
                  { texto: "Cada viernes, un tema libre que elija el que habla.", explica: "Las enseñanzas se planean en series de cuatro a seis semanas, por ejemplo sobre la identidad." },
                  { texto: "Un solo viernes sobre la identidad, y después otro tema.", explica: "Una serie de cuatro a seis semanas ayuda a profundizar en el tema." },
                ],
                apoyo: "Planea las enseñanzas en series de cuatro a seis semanas",
                explica: "Una serie ayuda a profundizar y a que los jóvenes inviten a sus amigos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo debe ser cada enseñanza de la serie?",
                opciones: [
                  { texto: "Clara, con un solo mensaje sobre un solo texto.", bien: true, explica: "La Palabra es una enseñanza clara, con un solo mensaje." },
                  { texto: "Con todos los mensajes que quepan en veinte minutos.", explica: "La enseñanza lleva un solo mensaje: veinte minutos sobre un solo texto." },
                  { texto: "Con muchos chistes, aunque no deje un mensaje claro.", explica: "La enseñanza de la reunión es clara, con un solo mensaje." },
                ],
                apoyo: "La Palabra: una enseñanza clara, con un solo mensaje",
                explica: "La Palabra es una enseñanza clara, con un solo mensaje: veinte minutos sobre un solo texto.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué preparas para los grupos pequeños?",
                opciones: [
                  { texto: "Tres preguntas preparadas, y tiempo para orar.", bien: true, explica: "En los grupos pequeños se conversa sobre lo que oyeron y se ora unos por otros, con tres preguntas preparadas." },
                  { texto: "Un examen escrito sobre la enseñanza de ese viernes.", explica: "Los grupos pequeños son para conversar sobre lo que oyeron y orar unos por otros." },
                  { texto: "Nada: que hablen de lo que quieran hasta que se vayan.", explica: "Los grupos pequeños llevan tres preguntas preparadas sobre lo que oyeron, y oración." },
                ],
                apoyo: "Los grupos pequeños: conversar sobre lo que oyeron y orar unos por otros",
                explica: "Los grupos pequeños duran veinte minutos, con tres preguntas preparadas, y en ellos se ora unos por otros.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo será la bienvenida de cada viernes?",
                opciones: [
                  { texto: "Alguien recibe a cada joven por su nombre, sobre todo a los nuevos.", bien: true, explica: "En la bienvenida alguien recibe a cada joven por su nombre, y sobre todo a los nuevos." },
                  { texto: "Los nuevos entran solos y se sientan donde puedan, sin que nadie los moleste.", explica: "En la bienvenida alguien recibe a cada joven por su nombre, y sobre todo a los nuevos." },
                  { texto: "Al entrar, se lee en voz alta la lista de los que faltaron.", explica: "La bienvenida recibe a cada joven por su nombre, y sobre todo a los nuevos." },
                ],
                apoyo: "La bienvenida: alguien recibe a cada joven por su nombre, y sobre todo a los nuevos",
                explica: "A las 7:00, el equipo de recepción saluda en la puerta y presenta a los nuevos.",
              },
              {
                tipo: "explica",
                apoyo: "Una reunión preparada con oración ayuda a que cada joven encuentre a Dios y a otros",
                clave: {
                  id: "pr-juventud-4-5-a4-2",
                  tipo: "corta",
                  pregunta: "¿Qué le dices al joven que propone no preparar nada? ¿Qué diferencia hay entre una reunión improvisada y una preparada?",
                  ideas: [
                    { id: "improvisada", peso: 50, texto: "Una reunión improvisada se nota: tiempos muertos, juegos que no terminan y una enseñanza sin rumbo.", formas: ["tiempos muertos", "juegos que no terminan", "sin rumbo", "improvis* se nota"] },
                    { id: "preparada", peso: 50, texto: "Una reunión preparada con oración ayuda a que cada joven encuentre a Dios y a otros.", formas: ["encuentr* a dios", "encontrar a dios", "a dios y a otros", "preparada con oracion", "con oracion"] },
                  ],
                  modelo: "Le digo que una reunión improvisada se nota: hay tiempos muertos, juegos que no terminan y una enseñanza sin rumbo. En cambio, una reunión preparada con oración ayuda a que cada joven encuentre a Dios y a otros.",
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
            consigna: "Ordena cómo prepara un joven una charla corta, del primer paso al último.",
            pasos: [
              "Elige un pasaje corto y lo estudia en su contexto",
              "Escribe en una frase lo que el texto enseña",
              "Busca un ejemplo de la vida real que haga entender la idea",
              "Dice qué puede hacer cada joven esta semana",
              "La practica en voz alta frente a su líder",
            ],
            apoyo: "Cómo prepara un joven una charla corta",
            explica: "Primero un texto, que estudia en su contexto; después una idea, escrita en una frase; luego una historia de la vida real; una aplicación para esta semana; y al final un ensayo en voz alta frente a su líder.",
          },
          {
            consigna: "Lucía prepara una charla corta sobre la amistad. Ordena lo que hace, del primer paso al último.",
            pasos: [
              "Elige un pasaje corto sobre la amistad y lo lee en su contexto",
              "Escribe en una frase lo que enseña ese pasaje",
              "Busca una historia real que haga entender la idea",
              "Piensa qué puede hacer cada joven esta semana",
              "Ensaya la charla en voz alta frente a su líder",
            ],
            apoyo: "Un joven prepara una charla corta con un texto, una idea, una historia, una aplicación y un ensayo",
            explica: "Lucía elige un texto y lo estudia en su contexto, escribe su idea en una frase, busca una historia de la vida real, dice qué puede hacer cada joven esta semana y ensaya frente a su líder, que le da sugerencias.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven que dará su primera charla te dice: Ya tengo un chiste buenísimo para empezar; lo demás lo improviso.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que elija un texto corto, lo estudie y escriba su idea en una frase.", bien: true, explica: "La charla corta se prepara con un texto, una idea, una historia, una aplicación y un ensayo." },
              { texto: "Que está bien: con un buen chiste, los jóvenes ya prestan atención a todo.", explica: "Un chiste no reemplaza la preparación: un texto, una idea, una historia, una aplicación y un ensayo." },
              { texto: "Que junte muchos pasajes distintos, para que la charla sea más completa.", explica: "Se elige un pasaje corto y se estudia en su contexto, y la enseñanza lleva un solo mensaje." },
              { texto: "Que lea en voz alta un sermón de internet, así no se equivoca.", explica: "Él mismo prepara su charla: elige un pasaje, escribe su idea, busca una historia y una aplicación, y la ensaya." },
            ],
            apoyo: "Un texto: elige un pasaje corto y lo estudia en su contexto",
            explica: "Una charla corta empieza por un texto: se elige un pasaje corto y se estudia en su contexto; después se escribe en una frase lo que enseña.",
          },
          {
            caso: "Una joven te dice: Ya tengo mi texto, mi idea, mi historia y mi aplicación. ¿Ya estoy lista para dar la charla el viernes?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que todavía le falta ensayarla en voz alta frente a su líder.", bien: true, explica: "El último paso es el ensayo: la practica en voz alta frente a su líder, que le da sugerencias." },
              { texto: "Que sí: el ensayo es solo para los que no tienen experiencia.", explica: "El ensayo es parte de preparar la charla: la practica en voz alta frente a su líder." },
              { texto: "Que le faltan otras cinco ideas, para no quedarse sin qué decir.", explica: "La charla lleva una idea: escribe en una frase lo que el texto enseña." },
              { texto: "Que le falta una segunda historia, porque una sola nunca alcanza.", explica: "La charla lleva una historia que haga entender la idea; lo que le falta es el ensayo." },
            ],
            apoyo: "Un ensayo: la practica en voz alta frente a su líder, que le da sugerencias",
            explica: "Una charla corta lleva un texto, una idea, una historia, una aplicación y un ensayo: la practica en voz alta frente a su líder, que le da sugerencias.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Una buena reunión de jóvenes tiene bienvenida, un momento para conectar, alabanza, la Palabra con un solo mensaje, grupos pequeños y un cierre, con tiempos claros",
            ref: "1 Corintios 14:26",
            clave: {
              id: "pr-juventud-4-5-a7-1",
              tipo: "corta",
              pregunta: "¿Qué partes tiene una buena reunión de jóvenes, de principio a fin?",
              ideas: [
                { id: "inicio", peso: 34, texto: "Empieza con la bienvenida y un momento para conectar.", formas: ["bienvenida", "recib*", "conectar", "romper el hielo", "un juego"] },
                { id: "centro", peso: 33, texto: "Sigue con la alabanza y la Palabra, con un solo mensaje.", formas: ["alabanza", "canciones", "la palabra", "ensenanza", "un solo mensaje"] },
                { id: "final", peso: 33, texto: "Termina con los grupos pequeños y el cierre.", formas: ["grupos pequenos", "grupo pequeno", "cierre", "anuncios", "despedida"] },
              ],
              modelo: "Tiene bienvenida, un momento para conectar, alabanza, la Palabra con un solo mensaje, grupos pequeños y un cierre, con tiempos claros para cada parte.",
            },
          },
          {
            apoyo: "Cada parte de la reunión debe ayudar a crecer",
            ref: "1 Corintios 14:26",
            clave: {
              id: "pr-juventud-4-5-a7-2",
              tipo: "corta",
              pregunta: "¿Qué regla da Pablo para las reuniones, y qué lugar tiene la Palabra en la reunión de jóvenes?",
              ideas: [
                { id: "edificacion", peso: 50, texto: "Hágase todo para edificación: cada parte de la reunión debe ayudar a crecer.", formas: ["edificacion", "edific*", "ayud* a crecer", "para crecer", "que crezcan"] },
                { id: "centro", peso: 50, texto: "La Palabra está en el centro: que la palabra de Cristo more en abundancia.", formas: ["en el centro", "centro", "more en abundancia", "abundancia", "palabra de cristo"] },
              ],
              modelo: "Pablo da la regla: hágase todo para edificación, porque cada parte de la reunión debe ayudar a crecer. Y la Palabra está en el centro: la palabra de Cristo debe morar en abundancia en nosotros.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Proteger, evaluar y pasar la posta
    "juventud-4-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hace un buen líder, además de dirigir bien hoy?", reverso: "Protege a los suyos, se pregunta si va bien y prepara a los que vendrán.", apoyo: "Un buen líder no solo dirige bien hoy: protege a los que tiene a su cargo, se pregunta si va por buen camino y prepara a quienes vendrán después" },
              { frente: "¿Qué lleva cada menor que va al campamento?", reverso: "El permiso firmado por sus padres y una ficha con su salud, sus alergias y los teléfonos.", apoyo: "Paso 1, los permisos: cada menor lleva el permiso firmado por sus padres y una ficha con su salud, sus alergias y los teléfonos de contacto" },
              { frente: "En un campamento, ¿puede un adulto quedarse a solas con un menor?", reverso: "Nunca.", apoyo: "Paso 2, los adultos: suficientes adultos seleccionados, de los dos sexos, y nunca un adulto a solas con un menor" },
              { frente: "¿Cómo son los dormitorios del campamento?", reverso: "Separados para varones y mujeres, con adultos del mismo sexo cerca.", apoyo: "Paso 4, los dormitorios: separados para varones y mujeres, con adultos del mismo sexo cerca" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué le dijo Moisés a Josué delante de todos?", reverso: "«Esfuérzate y anímate».", apoyo: "Moisés preparó a Josué para guiar al pueblo, y le dijo en presencia de todos: «Esfuérzate y anímate»" },
              { frente: "¿Qué tienen los conductores que llevan a los jóvenes?", reverso: "Licencia y seguro, y un adulto más en cada vehículo.", apoyo: "Paso 3, el transporte: conductores con licencia y seguro, y un adulto más en cada vehículo" },
              { frente: "¿Qué se lleva para las emergencias?", reverso: "Un botiquín, la dirección del hospital y un plan para hablar con los padres.", apoyo: "Paso 6, las emergencias: un botiquín, la dirección del hospital más cercano y un plan para comunicarse con los padres" },
              { frente: "¿Cuándo se dan las reglas del campamento?", reverso: "Desde el principio.", apoyo: "Paso 5, las reglas: claras desde el principio, sobre los horarios, los teléfonos y el trato entre todos" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: un campamento de jóvenes con seguridad",
            titulo: "El campamento de verano",
            relato: [
              "Organizas el campamento de jóvenes: tres días en una montaña, a dos horas de la iglesia.",
              "Van treinta jóvenes, varones y mujeres, y la mayoría son menores de edad.",
              "Faltan dos semanas, y todavía no tienes nada escrito.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué pides a cada menor antes de salir?",
                opciones: [
                  { texto: "El permiso de sus padres y una ficha de salud.", bien: true, explica: "Cada menor lleva el permiso firmado por sus padres y una ficha con su salud, sus alergias y los teléfonos de contacto." },
                  { texto: "Que les avise a sus padres por mensaje que se va.", explica: "Un mensaje no basta: cada menor lleva el permiso firmado por sus padres y una ficha con su salud." },
                  { texto: "Nada: si va con la iglesia, ya está bien cuidado.", explica: "Ir con la iglesia no reemplaza los permisos: cada menor lleva el permiso firmado y su ficha." },
                ],
                apoyo: "Paso 1, los permisos: cada menor lleva el permiso firmado por sus padres y una ficha con su salud, sus alergias y los teléfonos de contacto",
                explica: "Antes de salir, cada menor lleva el permiso firmado por sus padres y una ficha con su salud, sus alergias y los teléfonos de contacto.",
              },
              {
                tipo: "situacion",
                pregunta: "Hasta ahora solo tienes dos adultos, los dos varones. ¿Qué haces?",
                opciones: [
                  { texto: "Buscas más adultos seleccionados, también mujeres.", bien: true, explica: "Hacen falta suficientes adultos seleccionados, de los dos sexos." },
                  { texto: "Pides a los jóvenes mayores que cuiden a los más chicos.", explica: "Los que cuidan son adultos seleccionados, suficientes y de los dos sexos." },
                  { texto: "Sigues así: dos adultos bastan para treinta jóvenes.", explica: "Hacen falta suficientes adultos seleccionados, de los dos sexos." },
                ],
                apoyo: "Paso 2, los adultos: suficientes adultos seleccionados, de los dos sexos, y nunca un adulto a solas con un menor",
                explica: "Un campamento seguro tiene suficientes adultos seleccionados, de los dos sexos, y nunca un adulto a solas con un menor.",
              },
              {
                tipo: "situacion",
                pregunta: "Un hermano ofrece su camioneta, pero quiere que la maneje su hijo de diecisiete años, que no tiene licencia. ¿Qué haces?",
                opciones: [
                  { texto: "Solo manejan conductores con licencia y seguro.", bien: true, explica: "El transporte va con conductores con licencia y seguro, y un adulto más en cada vehículo." },
                  { texto: "Aceptas, porque el joven maneja bien y conoce el camino.", explica: "Solo manejan conductores con licencia y seguro." },
                  { texto: "Aceptas, si promete manejar despacio todo el camino.", explica: "Una promesa no reemplaza la licencia: los conductores tienen licencia y seguro." },
                ],
                apoyo: "Paso 3, el transporte: conductores con licencia y seguro, y un adulto más en cada vehículo",
                explica: "Los conductores tienen licencia y seguro, y en cada vehículo va un adulto más.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo organizas los dormitorios?",
                opciones: [
                  { texto: "Separados por sexo, con adultos del mismo sexo cerca.", bien: true, explica: "Los dormitorios son separados para varones y mujeres, con adultos del mismo sexo cerca." },
                  { texto: "Todos juntos en un salón grande, para que sea más divertido.", explica: "Los dormitorios son separados para varones y mujeres." },
                  { texto: "Separados, pero sin adultos cerca, para darles más confianza.", explica: "Los dormitorios separados llevan adultos del mismo sexo cerca." },
                ],
                apoyo: "Paso 4, los dormitorios: separados para varones y mujeres, con adultos del mismo sexo cerca",
                explica: "Los dormitorios son separados para varones y mujeres, con adultos del mismo sexo cerca.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, las emergencias: un botiquín, la dirección del hospital más cercano y un plan para comunicarse con los padres",
                clave: {
                  id: "pr-juventud-4-6-a2-1",
                  tipo: "corta",
                  pregunta: "¿Qué llevarás para las emergencias, y cómo darás las reglas del campamento?",
                  ideas: [
                    { id: "emergencias", peso: 50, texto: "Un botiquín, la dirección del hospital más cercano y un plan para comunicarse con los padres.", formas: ["botiquin", "hospital", "plan para (comunicar*|llamar|avisar|hablar)", "comunicar* con los padres", "(llamar|avisar) a los padres", "contacto con los padres"] },
                    { id: "reglas", peso: 50, texto: "Reglas claras desde el principio, sobre los horarios, los teléfonos y el trato entre todos.", formas: ["desde el principio", "desde el inicio", "desde el comienzo", "desde el primer dia", "al principio", "al llegar", "reglas claras", "horarios", "trato entre todos", "el trato"] },
                  ],
                  modelo: "Llevaré un botiquín, la dirección del hospital más cercano y un plan para comunicarme con los padres. Y daré las reglas claras desde el principio, sobre los horarios, los teléfonos y el trato entre todos.",
                },
              },
            ],
          },
          {
            apoyo: "El líder juvenil protege a sus jóvenes con permisos, adultos seleccionados, transporte seguro, dormitorios separados, reglas claras y un plan de emergencias",
            titulo: "Una salida al parque acuático",
            relato: [
              "El equipo de jóvenes planea una salida de un día a un parque acuático en otra ciudad.",
              "Irán veinte jóvenes en tres carros de hermanos de la iglesia.",
              "Una madre te pregunta cómo van a cuidar a su hija de catorce años.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le pides a la madre antes de la salida?",
                opciones: [
                  { texto: "Que firme el permiso y llene la ficha de salud.", bien: true, explica: "Cada menor lleva el permiso firmado por sus padres y una ficha con su salud, sus alergias y los teléfonos de contacto." },
                  { texto: "Que confíe en ustedes: no hace falta ningún papel.", explica: "Cada menor lleva el permiso firmado por sus padres y una ficha con su salud." },
                  { texto: "Que mande a su hija con dinero por si necesita algo.", explica: "Lo que se pide es el permiso firmado por los padres y la ficha con su salud, sus alergias y los teléfonos." },
                ],
                apoyo: "Paso 1, los permisos: cada menor lleva el permiso firmado por sus padres y una ficha con su salud, sus alergias y los teléfonos de contacto",
                explica: "El permiso firmado y la ficha con la salud, las alergias y los teléfonos de contacto van con cada menor.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Quiénes manejan los tres carros?",
                opciones: [
                  { texto: "Adultos con licencia y seguro, y otro adulto en cada carro.", bien: true, explica: "El transporte va con conductores con licencia y seguro, y un adulto más en cada vehículo." },
                  { texto: "Los jóvenes que ya cumplieron dieciocho, aunque no tengan seguro.", explica: "Los conductores tienen licencia y seguro." },
                  { texto: "Los primeros hermanos que lleguen, sin preguntarles si tienen licencia.", explica: "Los conductores tienen licencia y seguro, y va un adulto más en cada vehículo." },
                ],
                apoyo: "Paso 3, el transporte: conductores con licencia y seguro, y un adulto más en cada vehículo",
                explica: "Conductores con licencia y seguro, y un adulto más en cada vehículo.",
              },
              {
                tipo: "situacion",
                pregunta: "En el parque, un líder quiere llevar solo a una jovencita a la enfermería. ¿Qué le dices?",
                opciones: [
                  { texto: "Que vaya con otro adulto: nunca a solas con un menor.", bien: true, explica: "Nunca un adulto a solas con un menor, tampoco en un momento de apuro." },
                  { texto: "Que vaya solo, porque es urgente y no hay tiempo que perder.", explica: "Ni con prisa: nunca un adulto a solas con un menor." },
                  { texto: "Que vaya solo, pero con la puerta abierta y avisando por mensaje.", explica: "Con la puerta abierta o con un aviso, sigue a solas con ella: nunca un adulto a solas con un menor." },
                ],
                apoyo: "Paso 2, los adultos: suficientes adultos seleccionados, de los dos sexos, y nunca un adulto a solas con un menor",
                explica: "Nunca un adulto a solas con un menor: van dos adultos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cuándo das las reglas del día?",
                opciones: [
                  { texto: "Desde el principio: horarios, teléfonos y trato.", bien: true, explica: "Las reglas son claras desde el principio, sobre los horarios, los teléfonos y el trato entre todos." },
                  { texto: "Cuando alguien se porte mal, para que aprenda la lección.", explica: "Las reglas se dan claras desde el principio." },
                  { texto: "Nunca: es un paseo, y los jóvenes saben cómo portarse.", explica: "Las reglas son claras desde el principio, sobre los horarios, los teléfonos y el trato entre todos." },
                ],
                apoyo: "Paso 5, las reglas: claras desde el principio, sobre los horarios, los teléfonos y el trato entre todos",
                explica: "Las reglas van claras desde el principio, sobre los horarios, los teléfonos y el trato entre todos.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, las emergencias: un botiquín, la dirección del hospital más cercano y un plan para comunicarse con los padres",
                clave: {
                  id: "pr-juventud-4-6-a2-2",
                  tipo: "corta",
                  pregunta: "La madre te pregunta qué harán si su hija se enferma o se lastima. ¿Qué le respondes?",
                  ideas: [
                    { id: "botiquin", peso: 50, texto: "Llevamos un botiquín y sabemos la dirección del hospital más cercano.", formas: ["botiquin", "hospital", "primeros auxilios"] },
                    { id: "padres", peso: 50, texto: "Tenemos un plan para comunicarnos con los padres, y la ficha con su salud y sus alergias.", formas: ["comunicar* con (padres|usted|ustedes)", "plan para (comunicar*|llamar*|avisar*|hablar*)", "(llamar|llamaremos|llamamos|avisar|avisaremos|avisamos) (usted|padres)", "(le|les) (llamamos|llamaremos|avisamos|avisaremos)", "ficha", "alergias", "telefonos de contacto"] },
                  ],
                  modelo: "Le respondo que llevamos un botiquín y sabemos la dirección del hospital más cercano. Además, tenemos la ficha con la salud y las alergias de su hija, y un plan para comunicarnos con los padres.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un pastor de jóvenes te dice: Este año pasamos de veinte a cuarenta jóvenes los viernes. ¡El ministerio va excelente!",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que también pregunte si crecen en su fe, y no solo vienen.", bien: true, explica: "Al evaluar el ministerio se pregunta: ¿Los jóvenes están creciendo en su fe, y no solo viniendo?" },
              { texto: "Que tiene razón: el número de jóvenes muestra que todo va muy bien.", explica: "Que vengan más es bueno, pero se evalúa si crecen en su fe, y no solo vienen." },
              { texto: "Que ahora busque llegar a ochenta, porque eso es lo que más importa.", explica: "La evaluación no mira solo cuántos vienen: pregunta si crecen en su fe, si cada uno tiene un adulto que lo conoce y si sirven." },
              { texto: "Que deje de evaluar, porque el ministerio ya no lo necesita.", explica: "Un buen líder se pregunta si va por buen camino: evalúa el ministerio juvenil y su liderazgo." },
            ],
            apoyo: "¿Los jóvenes están creciendo en su fe, y no solo viniendo?",
            explica: "Evaluar el ministerio es preguntar si los jóvenes crecen en su fe, si cada uno tiene un adulto que lo conoce y ora por él, si sirven, si el equipo está sano y si se prepara a los que vendrán.",
          },
          {
            caso: "Una líder adulta te dice: Estoy agotada; hace meses que no descanso, pero el grupo crece, así que todo está bien.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que al evaluar se mira si el equipo descansa y se cuida.", bien: true, explica: "Una de las preguntas para evaluar el ministerio es: ¿El equipo de líderes está sano, descansa y se cuida?" },
              { texto: "Que siga así: el cansancio es parte de ser una buena líder.", explica: "Al evaluar se pregunta si el equipo de líderes está sano, descansa y se cuida." },
              { texto: "Que deje el ministerio, porque ya no sirve para liderar.", explica: "No se trata de dejarla: se pregunta si el equipo de líderes está sano, descansa y se cuida." },
              { texto: "Que no se lo cuente a nadie, para no desanimar al grupo.", explica: "El cuidado del equipo es parte de la evaluación: ¿está sano, descansa y se cuida?" },
            ],
            apoyo: "¿El equipo de líderes está sano, descansa y se cuida?",
            explica: "Que el grupo crezca no basta: la evaluación también pregunta si el equipo de líderes está sano, descansa y se cuida.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Dios mismo le habló a Josué. ¿Qué le mandó? Toca las palabras que lo dicen.",
            texto: "Mira que te mando [[que te esfuerces y seas valiente]]; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas",
            apoyo: "Y Dios mismo le repitió a Josué",
            ref: "Josué 1:9",
            explica: "Dios le mandó a Josué que se esforzara y fuera valiente, sin temer ni desmayar, porque Jehová su Dios estaría con él dondequiera que fuera.",
          },
          {
            consigna: "Moisés preparó a Josué para guiar al pueblo. ¿Dónde le dijo que va Jehová, y con quién estará? Toca las palabras que lo dicen.",
            texto: "Jehová [[va delante de ti]]; él [[estará contigo]], no te dejará, ni te desamparará",
            apoyo: "Moisés preparó a Josué para guiar al pueblo",
            ref: "Deuteronomio 31:7-8",
            explica: "Moisés preparó a Josué delante de todos y le recordó que Jehová iría delante de él y estaría con él: no lo dejaría ni lo desampararía.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena el camino de un joven líder, desde que empieza a servir hasta que termina su tiempo, del primer paso al último.",
            pasos: [
              "Ayuda al líder en lo que hace",
              "Dirige, con el apoyo del líder",
              "Dirige solo",
              "Al terminar su tiempo de servicio, se lo reconoce en público",
            ],
            apoyo: "Dar responsabilidades de a poco: primero ayudar, después dirigir con apoyo y al final dirigir solo",
            explica: "Las responsabilidades se dan de a poco: primero ayudar, después dirigir con apoyo y al final dirigir solo. Y al terminar su tiempo de servicio, se lo despide bien: se lo reconoce en público.",
          },
          {
            consigna: "Kevin se prepara para dirigir la alabanza de los jóvenes. Ordena su camino, del primer paso al último.",
            pasos: [
              "Ayuda a la líder de alabanza en los ensayos",
              "Dirige un canto, con la líder a su lado",
              "Dirige la alabanza solo",
              "Al terminar su tiempo, la iglesia lo reconoce en público",
            ],
            apoyo: "Despedir bien: reconocer en público a los líderes que terminan su tiempo de servicio",
            explica: "Kevin recibe responsabilidades de a poco: primero ayuda, después dirige con apoyo y al final dirige solo. Cuando termine su tiempo de servicio, se lo despide bien, reconociéndolo en público.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Acompañar a los que terminan la escuela: ayudarlos a encontrar una iglesia y un grupo si se mudan, y a seguir sirviendo si se quedan",
            situacion: "Diriges el ministerio juvenil de tu iglesia. Este año, varios jóvenes de tu grupo terminan la escuela.",
            escenas: [
              {
                id: "e1",
                narra: "Andrea se va a estudiar a otra ciudad el mes que viene.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "La ayudas a encontrar allá una iglesia y un grupo.", valor: 2, explica: "A los que terminan la escuela y se mudan, se los ayuda a encontrar una iglesia y un grupo.", siguiente: "e2" },
                  { texto: "La despides: desde que se va, ya no es tu responsabilidad.", valor: 0, explica: "Al que termina la escuela y se muda se lo acompaña: se lo ayuda a encontrar una iglesia y un grupo.", siguiente: "e1b" },
                  { texto: "Le deseas lo mejor, y le pides que te escriba cuando pueda.", valor: 1, explica: "Despedirla con cariño está bien, pero también se la ayuda a encontrar una iglesia y un grupo.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Meses después, la mamá de Andrea te cuenta que su hija no encontró iglesia y ya no va a ninguna.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "La llamas, y la ayudas a encontrar una iglesia y un grupo allá.", valor: 2, explica: "A los que terminan la escuela y se mudan, se los ayuda a encontrar una iglesia y un grupo.", siguiente: "e2" },
                  { texto: "Le dices a la mamá que eso ya no depende de ti, porque Andrea se fue.", valor: 0, explica: "Un buen líder acompaña a los que terminan la escuela, también si se mudan.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Julián se queda en la ciudad, pero dice que ya está grande para el grupo de jóvenes.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Que siga sirviendo, y lo ayudas a encontrar dónde hacerlo.", valor: 2, explica: "A los que terminan la escuela y se quedan, se los ayuda a seguir sirviendo." },
                  { texto: "Que descanse un tiempo de la iglesia, ya que terminó la escuela.", valor: 0, explica: "Al que se queda se lo ayuda a seguir sirviendo, no a apartarse." },
                  { texto: "Que siga viniendo a la reunión de jóvenes, solo para escuchar.", valor: 1, explica: "Que siga viniendo está bien, pero a los que se quedan se los ayuda a seguir sirviendo." },
                ],
              },
              {
                id: "e3",
                narra: "Camila, la líder de bienvenida, termina este año su tiempo de servicio.",
                pregunta: "¿Cómo la despides?",
                opciones: [
                  { texto: "La reconoces en público por su tiempo de servicio.", valor: 2, explica: "Despedir bien es reconocer en público a los líderes que terminan su tiempo de servicio." },
                  { texto: "Pones a otra persona en su lugar, sin decir nada a nadie.", valor: 0, explica: "Despedir bien es reconocer en público a los líderes que terminan su tiempo de servicio." },
                  { texto: "Le das las gracias en privado, sin que se entere nadie más.", valor: 1, explica: "Agradecerle está bien, pero despedir bien es reconocerla en público." },
                ],
              },
            ],
          },
          {
            apoyo: "Formar a otros: cada líder tiene a alguien a quien enseña lo que hace",
            situacion: "Eres un joven líder del equipo de medios, y este año terminas la escuela. En seis meses te mudas a otra ciudad.",
            escenas: [
              {
                id: "e1",
                narra: "Eres el único que sabe manejar la transmisión de los viernes.",
                pregunta: "¿Qué haces en estos seis meses?",
                opciones: [
                  { texto: "Le enseñas a otro joven todo lo que haces cada viernes.", valor: 2, explica: "Formar a otros: cada líder tiene a alguien a quien enseña lo que hace.", siguiente: "e2" },
                  { texto: "Lo sigues haciendo todo tú solo, hasta el último viernes.", valor: 0, explica: "Un buen líder prepara a quienes vendrán después: cada líder tiene a alguien a quien enseña lo que hace.", siguiente: "e1b" },
                  { texto: "Dejas escrita una lista con los pasos de la transmisión.", valor: 1, explica: "Una lista ayuda, pero lo mejor es tener a alguien a quien enseñarle lo que haces.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Faltan dos semanas para tu mudanza, y nadie más sabe hacer la transmisión.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Buscas ya a alguien, y le enseñas todo lo que haces.", valor: 2, explica: "Formar a otros: cada líder tiene a alguien a quien enseña lo que hace.", siguiente: "e2" },
                  { texto: "Te vas igual: el que venga después verá qué hace con eso.", valor: 0, explica: "Un buen líder prepara a quienes vendrán después.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Nicolás aprende contigo la transmisión.",
                pregunta: "¿Cómo se la vas pasando?",
                opciones: [
                  { texto: "De a poco: te ayuda, luego dirige contigo y al final solo.", valor: 2, explica: "Las responsabilidades se dan de a poco: primero ayudar, después dirigir con apoyo y al final dirigir solo." },
                  { texto: "Se la das entera desde el primer viernes, para que aprenda solo.", valor: 0, explica: "Las responsabilidades se dan de a poco: primero ayudar, después dirigir con apoyo y al final dirigir solo." },
                  { texto: "Lo dejas mirar cómo lo haces tú, hasta el día de tu mudanza.", valor: 1, explica: "Mirar ayuda, pero las responsabilidades se dan de a poco: primero ayudar, después dirigir con apoyo y al final dirigir solo." },
                ],
              },
              {
                id: "e3",
                narra: "Te mudas el mes que viene.",
                pregunta: "¿Qué le pides al líder de jóvenes?",
                opciones: [
                  { texto: "Que te ayude a encontrar una iglesia y un grupo allá.", valor: 2, explica: "A los que terminan la escuela y se mudan, se los ayuda a encontrar una iglesia y un grupo." },
                  { texto: "Nada: al terminar la escuela, ya no necesitas una iglesia.", valor: 0, explica: "Al que termina la escuela y se muda se lo ayuda a encontrar una iglesia y un grupo." },
                  { texto: "Que te mande las prédicas grabadas para escucharlas solo.", valor: 1, explica: "Escuchar las prédicas ayuda, pero lo que se busca es una iglesia y un grupo en la nueva ciudad." },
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
            apoyo: "Preguntas para evaluar el ministerio juvenil",
            clave: {
              id: "pr-juventud-4-6-a7-1",
              tipo: "corta",
              pregunta: "Para evaluar el ministerio juvenil, ¿qué te preguntas sobre los jóvenes, y qué te preguntas sobre el equipo de líderes?",
              ideas: [
                { id: "jovenes", peso: 50, texto: "Sobre los jóvenes: si crecen en su fe y no solo vienen, si cada uno tiene un adulto que lo conoce y ora por él, y si sirven y empiezan a liderar.", formas: ["crec* en (su|la) fe", "crec* espiritual*", "madur*", "su fe", "no solo (vienen|viniendo|asisten)", "un adulto", "adulto que (lo|los|le) conoce", "ora por (el|ellos|cada)", "oren por", "sirven", "empiezan a liderar"] },
                { id: "equipo", peso: 50, texto: "Sobre el equipo: si está sano, descansa y se cuida, y si prepara a los que vendrán después.", formas: ["sano", "sanos", "descans*", "se (cuida|cuidan)", "vendran", "preparando", "prepar* a los que", "los que vienen detras"] },
              ],
              modelo: "Sobre los jóvenes, me pregunto si están creciendo en su fe, y no solo viniendo, y si cada uno tiene un adulto que lo conoce y ora por él. Sobre el equipo, si está sano, descansa y se cuida, y si prepara a los que vendrán después.",
            },
          },
          {
            apoyo: "¿Cada joven tiene un adulto que lo conoce y ora por él?",
            clave: {
              id: "pr-juventud-4-6-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice que su ministerio va bien porque cada viernes vienen más jóvenes. ¿Qué otras preguntas le propones para evaluarlo?",
              ideas: [
                { id: "fe", peso: 50, texto: "Si los jóvenes están creciendo en su fe, y no solo viniendo.", formas: ["crec* en (su|la) fe", "crec* espiritual*", "madur*", "su fe", "no solo (vienen|viniendo|asisten)"] },
                { id: "otras", peso: 50, texto: "Otra de las preguntas de la lección: si cada joven tiene un adulto que lo conoce y ora por él, si los jóvenes sirven, si el equipo está sano o si se prepara a los que vendrán.", formas: ["un adulto", "adulto que (lo|los|le) conoce", "ora por (el|ellos|cada)", "lo conoce", "sirven", "empiezan a liderar", "equipo (esta|lideres) sano", "sano", "descans*", "se (cuida|cuidan)", "vendran", "preparando", "prepar* a los que"] },
              ],
              modelo: "Le propongo preguntar si los jóvenes están creciendo en su fe, y no solo viniendo. También, si cada joven tiene un adulto que lo conoce y ora por él, y si el equipo de líderes está sano, descansa y se cuida.",
            },
          },
        ],
      },
    ],
  },
};
