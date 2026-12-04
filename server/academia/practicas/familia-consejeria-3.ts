/**
 * Las prácticas de la materia `familia-consejeria-3` (especialidad Familia y consejería): duelo y crisis. Hechas solo con
 * lo que dice cada lección (server/academia/contenido/familia-consejeria-3.ts), con la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien acompaña a personas en duelo o en crisis (el equipo de consuelo, el líder de célula, el
 * maestro de la escuela dominical, el diácono y el pastor). Ante el riesgo de suicidio, las opciones buenas son las de la
 * lección: no dejar sola a la persona, llamar al 988 y, si está en peligro inmediato, al 911; no guardar lo dicho en
 * confianza cuando hay una vida en peligro; preguntar con cariño a los que quedan cómo están y derivar. Del destino eterno
 * solo se practica lo que la lección afirma sin reservas: no se juzga el destino del que murió, porque eso le corresponde
 * a Dios, que es justo y misericordioso. No se pregunta qué ven «muchos» en las palabras de David (2 Samuel 12:23), ni
 * ningún otro punto en que las iglesias difieren. Sin detalles de ninguna muerte. La lección no da un plazo para reportar
 * un abuso, así que ninguna actividad lo pide.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_FAMILIA_CONSEJERIA_3: PracticasMateria = {
  materia: "familia-consejeria-3",
  mision: {
    titulo: "Llorar con los que lloran",
    intro:
      "Tu pastor te pidió guiar el equipo de consuelo de la iglesia, y en pocas semanas llega todo junto: una familia que acaba de perder a su papá, una viuda que empieza su primer año sola, una familia que perdió a su hijo por suicidio, un niño que no sabe que murió su abuela, una inundación que deja a varias familias sin casa y un equipo que empieza a agotarse. Vas a acompañar cada duelo y cada crisis como enseña esta materia. Repasa las seis lecciones para tener listo cada paso.",
    cierre:
      "Ya sabes acompañar el duelo y las crisis: llorar con los que lloran, escuchar más que hablar y ayudar en lo práctico; seguir cerca todo el primer año; quitar la culpa y no juzgar después de un suicidio; notar las señales y derivar a tiempo; decirles la verdad a los niños con palabras sencillas; observar, escuchar y conectar en una emergencia; compartir la esperanza sin apurar el llanto, y cuidar también al que consuela. Estar ahí ya es un consuelo.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El duelo y sus reacciones
    "familia-consejeria-3-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué es el duelo, según la lección?", reverso: "El dolor que sigue a una pérdida.", apoyo: "El duelo es el dolor que sigue a una pérdida" },
              { frente: "Además de la muerte de un ser querido, ¿qué otras pérdidas traen duelo?", reverso: "Un divorcio, la salud, el trabajo o la tierra donde uno nació.", apoyo: "pero también un divorcio, la salud, el trabajo o la tierra donde uno nació" },
              { frente: "¿Qué hace la iglesia con el dolor del que está de duelo?", reverso: "No lo apura: lo acompaña con la esperanza de Cristo.", apoyo: "La iglesia no está para apurar ese dolor, sino para acompañarlo con la esperanza de Cristo" },
              { frente: "¿Con cuántas palabras cuenta el evangelio el llanto de Jesús por Lázaro?", reverso: "Con dos: «Jesús lloró».", apoyo: "El evangelio lo dice en dos palabras: «Jesús lloró»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo enseñan los salmos a llevar el dolor a Dios?", reverso: "Con palabras honestas: Dios no se ofende con la queja sincera.", apoyo: "Los salmos enseñan a llevar el dolor a Dios con palabras honestas" },
              { frente: "¿Qué describió la psiquiatra Elisabeth Kübler-Ross?", reverso: "Cinco etapas en las personas que se enfrentan a la muerte.", apoyo: "La psiquiatra Elisabeth Kübler-Ross describió cinco etapas en las personas que se enfrentan a la muerte" },
              { frente: "¿Qué hace Dios en medio del dolor, según Salmos 34:18?", reverso: "Se acerca: está cercano a los quebrantados de corazón.", apoyo: "Y en medio del dolor, Dios se acerca" },
              { frente: "¿Cómo van y vienen las emociones del duelo?", reverso: "Como olas, y cada persona tiene su tiempo.", apoyo: "las emociones van y vienen como olas, y cada persona tiene su tiempo" },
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
            consigna: "El creyente llora, pero con esperanza. ¿Qué creemos de Jesús, según Pablo? Toca las palabras que lo dicen.",
            texto: "si creemos que Jesús [[murió y resucitó]], así también traerá Dios con Jesús a los que durmieron en él",
            apoyo: "El creyente llora, pero con esperanza",
            ref: "1 Tesalonicenses 4:13-14",
            explica: "Pablo no prohíbe la tristeza: el creyente llora, pero con esperanza, porque cree que Jesús murió y resucitó, y que Dios traerá con Jesús a los que durmieron en él.",
          },
          {
            consigna: "En medio del dolor, Dios se acerca. ¿A quiénes está cercano Jehová? Toca las palabras que lo dicen.",
            texto: "Cercano está Jehová a los [[quebrantados de corazón]]; Y salva a los contritos de espíritu",
            apoyo: "Y en medio del dolor, Dios se acerca",
            ref: "Salmos 34:18",
            explica: "«Cercano está Jehová a los quebrantados de corazón»: el que llora a un ser querido no está lejos de Dios.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el duelo y el llanto: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Hay duelo también por la pérdida de un trabajo o de la salud.", verdad: true, explica: "El duelo sigue a la muerte de un ser querido, pero también a un divorcio, a la pérdida de la salud, del trabajo o de la tierra donde uno nació.", apoyo: "la muerte de un ser querido, pero también un divorcio, la salud, el trabajo o la tierra donde uno nació" },
              { texto: "Llorar por un ser querido muestra que a uno le falta fe.", verdad: false, explica: "Llorar no es falta de fe: el Hijo de Dios lloró, aunque iba a resucitar a su amigo.", apoyo: "Llorar no es falta de fe: el Hijo de Dios lloró, aunque iba a resucitar a su amigo", ref: "Juan 11:35" },
              { texto: "Dios se ofende cuando uno de sus hijos se le queja con sinceridad.", verdad: false, explica: "Los salmos enseñan a llevar el dolor a Dios con palabras honestas: Dios no se ofende con la queja sincera de sus hijos.", apoyo: "Dios no se ofende con la queja sincera de sus hijos", ref: "Salmos 13:1-2" },
            ],
          },
          {
            consigna: "Sobre el duelo y la esperanza: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Pablo les prohíbe a los creyentes estar tristes cuando muere un ser querido.", verdad: false, explica: "Pablo no prohíbe la tristeza: pide que no nos entristezcamos como los que no tienen esperanza.", apoyo: "Pablo no prohíbe la tristeza", ref: "1 Tesalonicenses 4:13" },
              { texto: "El duelo no es una enfermedad.", verdad: true, explica: "Casi siempre la familia lo atraviesa con la ayuda de Dios, de los suyos y de la iglesia.", apoyo: "El duelo no es una enfermedad, y casi siempre la familia lo atraviesa con la ayuda de Dios, de los suyos y de la iglesia" },
              { texto: "Dios está cerca de los quebrantados de corazón.", verdad: true, explica: "«Cercano está Jehová a los quebrantados de corazón; Y salva a los contritos de espíritu».", apoyo: "Dios está cerca de los quebrantados de corazón", ref: "Salmos 34:18" },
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
            consigna: "¿Qué reacción del duelo muestra cada caso: el enojo, la culpa o la confusión? Lleva cada frase a su grupo.",
            grupos: ["El enojo", "La culpa", "La confusión"],
            frases: [
              { texto: "Está molesta con los médicos que atendieron a su esposo", grupo: 0 },
              { texto: "Le reclama a Dios por lo que pasó", grupo: 0 },
              { texto: "Se enfada con su hermano por haberse muerto", grupo: 0 },
              { texto: "Lamenta lo que le dijo a su papá en la última pelea", grupo: 1 },
              { texto: "Piensa una y otra vez en lo que no hizo por él", grupo: 1 },
              { texto: "Cree que pudo hacer algo para evitarlo", grupo: 1 },
              { texto: "Olvida cosas y no puede concentrarse en nada", grupo: 2 },
              { texto: "Siente que nada de lo que pasa es real", grupo: 2 },
            ],
            apoyo: "La culpa: lo que se dijo, lo que no se hizo, lo que se pudo hacer",
            explica: "El enojo puede ir contra Dios, contra los médicos, contra uno mismo o contra el que murió; la culpa piensa en lo que se dijo, lo que no se hizo o lo que se pudo hacer; y la confusión hace olvidar cosas y sentir que nada es real.",
          },
          {
            consigna: "¿Qué reacción del duelo muestra cada caso: la tristeza, el cansancio del cuerpo o el alivio? Lleva cada frase a su grupo.",
            grupos: ["La tristeza", "El cansancio del cuerpo", "El alivio"],
            frases: [
              { texto: "Llora de repente en medio del supermercado", grupo: 0 },
              { texto: "Se le salen las lágrimas al ver una foto", grupo: 0 },
              { texto: "No duerme bien desde que murió su madre", grupo: 1 },
              { texto: "Ya no tiene hambre a la hora de comer", grupo: 1 },
              { texto: "Le duele el cuerpo y está agotada todo el día", grupo: 1 },
              { texto: "Siente paz porque su padre ya no sufre", grupo: 2 },
              { texto: "Su abuela sufrió mucho; ahora siente paz, y culpa por sentirla", grupo: 2 },
            ],
            apoyo: "El alivio, cuando la persona sufrió mucho, y la culpa por sentirlo",
            explica: "La tristeza profunda trae el llanto que llega de repente; el duelo también cansa el cuerpo, con falta de sueño o de hambre; y cuando la persona sufrió mucho puede llegar el alivio, y la culpa por sentirlo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre las etapas del duelo tiene un error. Tócala.",
            frases: [
              "La psiquiatra Elisabeth Kübler-Ross describió cinco etapas en quienes se enfrentan a la muerte.",
              "Esas etapas son la negación, la ira, la negociación, la depresión y la aceptación.",
              "Todo duelo pasa por esas cinco etapas, siempre en el mismo orden.",
              "Las etapas ayudan a nombrar lo que se siente.",
            ],
            malo: 2,
            correccion: "El duelo no sigue un orden fijo: las emociones van y vienen como olas, y cada persona tiene su tiempo.",
            apoyo: "Ayudan a nombrar lo que se siente, pero el duelo no sigue un orden fijo",
            explica: "Las etapas de Kübler-Ross ayudan a nombrar lo que se siente, pero el duelo no sigue un orden fijo: las emociones van y vienen como olas.",
          },
          {
            consigna: "Una de estas frases sobre las reacciones comunes del duelo tiene un error. Tócala.",
            frases: [
              "El enojo del duelo puede ir contra Dios, contra los médicos o contra uno mismo.",
              "Quien está de duelo debe sentir lo mismo, y por el mismo tiempo, que los demás.",
              "La culpa piensa en lo que se dijo, en lo que no se hizo o en lo que se pudo hacer.",
              "Cuando la persona sufrió mucho, puede llegar el alivio, y la culpa por sentirlo.",
            ],
            malo: 1,
            correccion: "Las emociones del duelo van y vienen como olas, y cada persona tiene su tiempo.",
            apoyo: "las emociones van y vienen como olas, y cada persona tiene su tiempo",
            explica: "Las reacciones del duelo son muchas y no siguen un orden fijo: cada persona tiene su tiempo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El que consuela escucha más que habla, evita las frases hechas, ayuda en lo práctico y vuelve",
            ref: "Salmos 34:18",
            titulo: "La mañana en que murió don Rafael",
            relato: [
              "Eres parte del equipo de consuelo de tu iglesia. Esta mañana murió de repente don Rafael, un hermano de la iglesia.",
              "Su esposa, doña Lucía, y sus tres hijos están en la casa, con algunos vecinos. El pastor te pide que vayas a verlos.",
              "Es tu primera visita a una familia en duelo, y quieres hacerla bien.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo organizas la primera visita?",
                opciones: [
                  { texto: "Voy pronto, con otro hermano, y me quedo poco tiempo.", bien: true, explica: "Paso 1: ir pronto y quedarse poco. La primera visita es corta, y el consejero va con otro hermano." },
                  { texto: "Espero una semana, para que la familia esté más tranquila.", explica: "La primera visita se hace pronto: ir pronto y quedarse poco." },
                  { texto: "Voy solo y me quedo toda la tarde, para que no estén solos.", explica: "La primera visita es corta, y el consejero no va solo: va con otro hermano." },
                ],
                apoyo: "Paso 1, ir pronto y quedarse poco: la primera visita es corta, y el consejero va con otro hermano",
                explica: "La primera visita se hace pronto y es corta, y el consejero va con otro hermano.",
              },
              {
                tipo: "situacion",
                pregunta: "Doña Lucía te abre la puerta llorando. ¿Qué le dices al saludarla?",
                opciones: [
                  { texto: "Lo siento mucho; estamos con ustedes.", bien: true, explica: "Paso 2: saludar con cariño y decir algo sencillo." },
                  { texto: "Ya está en un lugar mejor; no llore más.", explica: "Eso no ayuda. Ayuda decir: lo siento mucho; estoy aquí contigo." },
                  { texto: "Tiene que ser fuerte por sus hijos.", explica: "Eso no ayuda. Ayuda decir: está bien llorar; Jesús también lloró." },
                ],
                apoyo: "Paso 2, saludar con cariño y decir algo sencillo: lo siento mucho, estamos con ustedes",
                explica: "Al saludar se dice algo sencillo y con cariño, sin frases hechas.",
              },
              {
                tipo: "situacion",
                pregunta: "Doña Lucía empieza a contar lo que pasó, y a ratos se queda callada. ¿Qué haces?",
                opciones: [
                  { texto: "La escucho, y acepto sus silencios y su llanto.", bien: true, explica: "Paso 3: escuchar más que hablar, y aceptar los silencios y el llanto." },
                  { texto: "La animo a contarme todo, aunque no quiera seguir.", explica: "Se deja que cuenten lo que pasó, si quieren." },
                  { texto: "Lleno sus silencios con un sermón sobre la muerte.", explica: "Se escucha más que se habla y se aceptan los silencios: el consuelo no es un sermón." },
                ],
                apoyo: "Paso 3, escuchar más que hablar: dejar que cuenten lo que pasó, si quieren, y aceptar los silencios y el llanto",
                explica: "El que consuela escucha más que habla.",
              },
              {
                tipo: "situacion",
                pregunta: "Antes de irte, ¿qué más haces por la familia?",
                opciones: [
                  { texto: "Pregunto por lo práctico: la funeraria, la comida y los niños.", bien: true, explica: "Paso 4: preguntar por lo práctico." },
                  { texto: "Les digo que me llamen si necesitan algo, y me despido de todos.", explica: "Eso no ayuda: mejor ofrecer algo concreto, como: el jueves te traigo la cena, ¿te parece?" },
                  { texto: "Nada más: hablar de esas cosas en un día así sería de mal gusto.", explica: "Se pregunta por lo práctico: quién avisa a la familia, la funeraria, la comida y el cuidado de los niños." },
                ],
                apoyo: "Paso 4, preguntar por lo práctico: quién avisa a la familia, la funeraria, la comida y el cuidado de los niños",
                explica: "La ayuda práctica también es parte de la visita: quién avisa a la familia, la funeraria, la comida y los niños.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, acordar la próxima visita y anotar las fechas que vienen: el funeral, el primer mes y el primer aniversario",
                clave: {
                  id: "pr-familia-consejeria-3-1-a6-1",
                  tipo: "corta",
                  pregunta: "Antes de irte, ¿cómo orarás con la familia, y qué acordarás y anotarás para seguir acompañándola?",
                  ideas: [
                    { id: "orar", peso: 40, texto: "Orar brevemente, si la familia lo desea, con palabras de consuelo y no de sermón.", formas: ["brevemente", "oracion breve", "breve oracion", "si (lo|la) (desea|desean|quiere|quieren|pide|piden)", "palabras de consuelo", "no de sermon", "sin sermon*", "no (un|una|sea) sermon"] },
                    { id: "visita", peso: 30, texto: "Acordar la próxima visita.", formas: ["proxima visita", "otra visita", "siguiente visita", "nueva visita", "volver a (visitar*|ir|verlos|verlas)", "volvere", "regresar*", "acord* visita"] },
                    { id: "fechas", peso: 30, texto: "Anotar las fechas que vienen: el funeral, el primer mes y el primer aniversario.", formas: ["funeral", "primer mes", "aniversario", "anot* fechas", "fechas"] },
                  ],
                  modelo: "Si la familia lo desea, oraré brevemente, con palabras de consuelo y no de sermón. Después acordaré la próxima visita y anotaré las fechas que vienen: el funeral, el primer mes y el primer aniversario.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 1, ir pronto y quedarse poco: la primera visita es corta, y el consejero va con otro hermano",
            ref: "Juan 11:33-35",
            titulo: "Doña Inés murió esta madrugada",
            relato: [
              "Eres parte del equipo de consuelo. Esta madrugada murió en el hospital doña Inés, una hermana de ochenta años.",
              "Sus dos hijas y sus nietos están en la casa. Clara, una hermana nueva del equipo, va a acompañarte y quiere aprender.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Clara te propone ir esta tarde y quedarse hasta la noche. ¿Qué haces?",
                opciones: [
                  { texto: "Ir hoy con ella, pero hacer una primera visita corta.", bien: true, explica: "Se va pronto y se queda poco: la primera visita es corta, y el consejero va con otro hermano." },
                  { texto: "Esperar al funeral, para no molestar a la familia en su casa.", explica: "La primera visita se hace pronto: ir pronto y quedarse poco." },
                  { texto: "Dejar que vaya ella sola hoy, y tú ir otro día con calma.", explica: "El consejero va con otro hermano, y la primera visita se hace pronto." },
                ],
                apoyo: "Paso 1, ir pronto y quedarse poco: la primera visita es corta, y el consejero va con otro hermano",
                explica: "La primera visita es pronto y corta, y se hace de a dos.",
              },
              {
                tipo: "situacion",
                pregunta: "Una de las hijas empieza a contar los últimos días de su mamá. ¿Qué haces?",
                opciones: [
                  { texto: "La dejo hablar, y acepto sus silencios y su llanto.", bien: true, explica: "Paso 3: escuchar más que hablar, y aceptar los silencios y el llanto." },
                  { texto: "La interrumpo para explicarle por qué pasan estas cosas.", explica: "El que consuela escucha más que habla." },
                  { texto: "Le pido que sea fuerte delante de sus hijos pequeños.", explica: "No ayuda decir: tienes que ser fuerte. Ayuda: está bien llorar; Jesús también lloró." },
                ],
                apoyo: "Paso 3, escuchar más que hablar: dejar que cuenten lo que pasó, si quieren, y aceptar los silencios y el llanto",
                explica: "Se deja que cuenten lo que pasó, si quieren, y se aceptan los silencios y el llanto.",
              },
              {
                tipo: "situacion",
                pregunta: "Antes de irse, Clara no sabe qué preguntar. ¿Qué le sugieres?",
                opciones: [
                  { texto: "Quién avisa a la familia, la funeraria y la comida.", bien: true, explica: "Paso 4: preguntar por lo práctico." },
                  { texto: "Si ya pensaron qué van a hacer con la casa de su mamá.", explica: "Lo práctico de estos días es quién avisa a la familia, la funeraria, la comida y los niños." },
                  { texto: "Cuándo van a volver al culto, porque todos las extrañan.", explica: "Lo que se pregunta en la primera visita es lo práctico de estos días." },
                ],
                apoyo: "Paso 4, preguntar por lo práctico: quién avisa a la familia, la funeraria, la comida y el cuidado de los niños",
                explica: "En la primera visita se pregunta por lo práctico: quién avisa a la familia, la funeraria, la comida y el cuidado de los niños.",
              },
              {
                tipo: "situacion",
                pregunta: "Las hijas les piden que oren con ellas. ¿Cómo oran?",
                opciones: [
                  { texto: "Brevemente, con palabras de consuelo y no de sermón.", bien: true, explica: "Paso 5: orar brevemente, si la familia lo desea, con palabras de consuelo y no de sermón." },
                  { texto: "Con una oración larga que les explique por qué murió su mamá.", explica: "Se ora brevemente, con palabras de consuelo y no de sermón." },
                  { texto: "Les piden que oren ellas, porque ustedes no saben qué decir.", explica: "Si la familia lo desea, se ora brevemente, con palabras de consuelo." },
                ],
                apoyo: "Paso 5, orar brevemente, si la familia lo desea, con palabras de consuelo y no de sermón",
                explica: "La oración de la primera visita es breve y de consuelo.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 1, ir pronto y quedarse poco: la primera visita es corta, y el consejero va con otro hermano",
                clave: {
                  id: "pr-familia-consejeria-3-1-a6-2",
                  tipo: "corta",
                  pregunta: "Clara te pregunta cómo se hace la primera visita a una familia que acaba de perder a alguien. ¿Qué le explicas?",
                  ideas: [
                    { id: "corta", peso: 35, texto: "Se va pronto y se queda poco: la primera visita es corta.", formas: ["pronto", "corta", "quedarse poco", "quedar* poco", "poco tiempo", "no (quedarse|quedarnos|quedar) mucho"] },
                    { id: "hermano", peso: 30, texto: "El consejero va con otro hermano.", formas: ["otro hermano", "otra hermana", "otra persona", "acompanad*", "de dos en dos", "con alguien", "nunca sol*", "no (ir|va|vaya|vayas|vamos) sol*", "en pareja"] },
                    { id: "escuchar", peso: 35, texto: "Se escucha más que se habla, se pregunta por lo práctico y se ora brevemente si la familia lo desea.", formas: ["escuch*", "lo practico", "la funeraria", "la comida", "orar brevemente", "oracion breve", "ora brevemente"] },
                  ],
                  errores: [
                    { id: "solo", texto: "El consejero no va solo: va con otro hermano.", formas: ["(ir|va|vaya|voy|vayas) solo", "(ir|va|vaya|voy|vayas) sola"], anula: "hermano" },
                  ],
                  modelo: "Le explico que se va pronto y que la primera visita es corta. Se va con otro hermano, nunca solo. Allí se escucha más que se habla, se pregunta por lo práctico y se ora brevemente, si la familia lo desea.",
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
            apoyo: "El duelo es el dolor natural después de una pérdida, y llorar no es falta de fe",
            ref: "Juan 11:33-35",
            clave: {
              id: "pr-familia-consejeria-3-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es el duelo, y por qué llorar no es falta de fe?",
              ideas: [
                { id: "dolor", peso: 40, texto: "El duelo es el dolor que sigue a una pérdida: una muerte, un divorcio, la salud o el trabajo.", formas: ["dolor que sigue", "dolor natural", "dolor (despues|tras|por|ante|de) perd*", "perdida", "perder a", "perdemos a", "pierde a", "perdio a"] },
                { id: "jesus", peso: 60, texto: "Llorar no es falta de fe: Jesús lloró ante la tumba de Lázaro, aunque iba a resucitarlo.", formas: ["jesus lloro", "lloro jesus", "jesus (lloro|lloraba|tambien)", "hijo de dios lloro", "(cristo|senor) lloro", "lazaro"] },
              ],
              errores: [
                { id: "falta", texto: "Llorar no es falta de fe: el Hijo de Dios lloró.", formas: ["llorar es falta de fe", "(llorar|llora|lloran|llorando) (es|muestra|demuestra|significa) (falta|poca) fe"], anula: "jesus" },
              ],
              modelo: "El duelo es el dolor que sigue a una pérdida, como la muerte de un ser querido, un divorcio o el trabajo. Llorar no es falta de fe: Jesús lloró ante la tumba de Lázaro, aunque iba a resucitarlo.",
            },
          },
          {
            apoyo: "El creyente llora, pero no como los que no tienen esperanza, y Dios está cerca de los quebrantados de corazón",
            ref: "1 Tesalonicenses 4:13-14",
            clave: {
              id: "pr-familia-consejeria-3-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano te dice que un cristiano con fe no debería llorar en un funeral. ¿Qué le respondes con la lección?",
              ideas: [
                { id: "jesus", peso: 40, texto: "Que llorar no es falta de fe: Jesús lloró ante la tumba de Lázaro.", formas: ["jesus lloro", "lloro jesus", "jesus (lloro|lloraba|tambien)", "hijo de dios lloro", "(cristo|senor) lloro", "lazaro"] },
                { id: "esperanza", peso: 30, texto: "Que el creyente llora, pero con esperanza, no como los que no tienen esperanza.", formas: ["con esperanza", "tiene* esperanza", "tenemos esperanza", "no como los", "como los otros"] },
                { id: "dios", peso: 30, texto: "Que los salmos llevan a Dios la queja sincera, y Dios está cerca de los quebrantados de corazón.", formas: ["queja sincera", "palabras honestas", "salmo*", "quebrantad*", "cerca de (los|nosotros|el|ellos|ella)", "cercano", "se acerca"] },
              ],
              errores: [
                { id: "falta", texto: "Llorar no es falta de fe: el Hijo de Dios lloró.", formas: ["llorar es falta de fe", "(llorar|llora|lloran|llorando) (es|muestra|demuestra|significa) (falta|poca) fe"], anula: "jesus" },
                { id: "razon", texto: "Llorar no es falta de fe: Jesús lloró ante la tumba de Lázaro.", formas: ["(tiene|tienes) razon", "esta en lo cierto"], anula: "jesus" },
              ],
              modelo: "Le respondo que llorar no es falta de fe: Jesús lloró ante la tumba de Lázaro. El creyente llora, pero con esperanza. Los salmos llevan a Dios la queja sincera, y Dios está cerca de los quebrantados de corazón.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Acompañar al que sufre
    "familia-consejeria-3-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué muchos no visitan al que sufre?", reverso: "Porque no saben qué decir.", apoyo: "Muchos no visitan al que sufre porque no saben qué decir" },
              { frente: "¿Qué necesita la persona en duelo, en vez de discursos?", reverso: "Compañía.", apoyo: "la persona en duelo no necesita discursos, sino compañía" },
              { frente: "¿Para qué vinieron los amigos de Job cuando supieron de su desgracia?", reverso: "«para condolerse de él y para consolarle».", apoyo: "vinieron «para condolerse de él y para consolarle»" },
              { frente: "¿Cuánto tiempo se sentaron con Job en tierra?", reverso: "Siete días y siete noches.", apoyo: "se sentaron con él en tierra por siete días y siete noches" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pide Pablo en Romanos 12:15?", reverso: "«Gozaos con los que se gozan; llorad con los que lloran».", apoyo: "Pablo lo dice en pocas palabras: «Gozaos con los que se gozan; llorad con los que lloran»" },
              { frente: "¿Qué también es consuelo, según lo que enseña Gálatas 6:2?", reverso: "La ayuda práctica.", apoyo: "La ayuda práctica también es consuelo" },
              { frente: "¿Qué hicieron los amigos de Job mientras estuvieron en silencio?", reverso: "Vinieron, se sentaron con él y compartieron su dolor.", apoyo: "En silencio: vinieron, se sentaron con él y compartieron su dolor" },
              { frente: "¿Cómo llamó Job a sus amigos cuando quisieron explicarle por qué sufría?", reverso: "«Consoladores molestos».", apoyo: "Job les respondió: «Consoladores molestos sois todos vosotros»" },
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
            consigna: "¿Qué hicieron los amigos de Job: mientras estaban en silencio o cuando hablaron? Lleva cada frase a su grupo.",
            grupos: ["En silencio", "Cuando hablaron"],
            frases: [
              { texto: "Se sentaron con él en tierra", grupo: 0 },
              { texto: "Compartieron su dolor", grupo: 0 },
              { texto: "Vieron que su dolor era muy grande", grupo: 0 },
              { texto: "Fueron un consuelo para Job", grupo: 0 },
              { texto: "Le dieron explicaciones que no les pedía", grupo: 1 },
              { texto: "Le buscaron un pecado escondido", grupo: 1 },
              { texto: "Job los llamó consoladores molestos", grupo: 1 },
            ],
            apoyo: "Los amigos de Job consolaron mientras se sentaron con él en silencio, y lo hirieron cuando quisieron explicarle su dolor",
            ref: "Job 2:11-13",
            explica: "En silencio, los amigos de Job se sentaron con él, compartieron su dolor y fueron un consuelo; cuando hablaron, le dieron explicaciones que no pedía y le buscaron un pecado escondido.",
          },
          {
            consigna: "¿Consuela como los amigos de Job en silencio, o hiere como cuando hablaron? Lleva cada frase a su grupo.",
            grupos: ["Consuela, como en silencio", "Hiere, como cuando hablaron"],
            frases: [
              { texto: "Sentarse al lado de la viuda sin decir mucho", grupo: 0 },
              { texto: "Quedarse cerca, porque ve que su dolor es muy grande", grupo: 0 },
              { texto: "Acompañarla en su llanto, sin apurarla", grupo: 0 },
              { texto: "Explicarle por qué le llegó esta pérdida", grupo: 1 },
              { texto: "Preguntarle qué pecado le trajo esto", grupo: 1 },
              { texto: "Decirle que su pérdida es un castigo", grupo: 1 },
            ],
            apoyo: "A veces las palabras que buscan explicar el dolor hieren más que el silencio",
            ref: "Job 16:2",
            explica: "Los amigos de Job consolaron mientras se sentaron con él en silencio, y lo hirieron cuando quisieron explicarle su dolor y le buscaron un pecado escondido.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un hermano del equipo de consuelo te dice: Mañana visito a don Julio, que perdió a su esposa. Le voy a explicar que eso le pasó por algún pecado que tiene escondido.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que no le busque un pecado escondido, como los amigos de Job.", bien: true, explica: "Eso hicieron los amigos de Job, y al final Dios les dijo que no habían hablado de él lo recto." },
              { texto: "Que se lo diga, pero con mucho cariño y con varios versículos.", explica: "No se le dice al que sufre que su pérdida es un castigo, ni se le busca un pecado escondido." },
              { texto: "Que mejor no vaya, porque es muy difícil encontrar las palabras.", explica: "La persona en duelo no necesita discursos, sino compañía: estar ahí ya es un consuelo." },
              { texto: "Que antes le pregunte qué pecado cree que pudo haber cometido.", explica: "Buscar un pecado escondido que explicara su sufrimiento fue lo que hirió a Job." },
            ],
            apoyo: "No le digas al que sufre que su pérdida es un castigo, ni le busques un pecado escondido",
            ref: "Job 42:7",
            explica: "Los amigos de Job lo hirieron cuando quisieron explicarle su dolor, y al final Dios les dijo que no habían hablado de él lo recto.",
          },
          {
            caso: "Una hermana de tu célula te dice: Desde que murió el esposo de doña Amelia, voy cada día a su casa y le explico por qué Dios lo permitió. Pero ella llora más.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que la acompañe con su presencia, sin querer explicarle su dolor.", bien: true, explica: "A veces las palabras que buscan explicar el dolor hieren más que el silencio." },
              { texto: "Que le explique mejor, con más versículos, hasta que por fin lo entienda.", explica: "Las palabras que buscan explicar el dolor a veces hieren más que el silencio." },
              { texto: "Que deje de visitarla, porque así solo consigue que llore más.", explica: "La persona en duelo no necesita discursos, sino compañía." },
              { texto: "Que le pida que sea fuerte y que ya no llore delante de ella.", explica: "Consolar es acompañar el dolor, no apurarlo: «llorad con los que lloran»." },
            ],
            apoyo: "A veces las palabras que buscan explicar el dolor hieren más que el silencio",
            ref: "Job 16:2",
            explica: "Los amigos de Job consolaron mientras estuvieron en silencio, y lo hirieron cuando quisieron explicarle su dolor. Consolar es acompañar el dolor, no apurarlo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña la lección sobre el consuelo que ayuda.",
            texto: "Consolar es [[acompañar]] el dolor, no [[apurarlo]], y la ayuda [[práctica]] también es consuelo para el que sufre.",
            distractores: ["explicar", "escucharlo", "teórica"],
            errores: {
              explicar: "Las palabras que buscan explicar el dolor a veces hieren más que el silencio: consolar es acompañarlo.",
              escucharlo: "Consolar es acompañar el dolor sin apurarlo, y escuchar es parte de acompañar.",
              "teórica": "La ayuda práctica, como llevar comida o ayudar con los trámites, también es consuelo.",
            },
            apoyo: "Consolar es acompañar el dolor, no apurarlo",
            ref: "Romanos 12:15",
            explica: "Pablo dice: «llorad con los que lloran». Consolar es acompañar el dolor, no apurarlo, y la ayuda práctica también es consuelo.",
          },
          {
            consigna: "Completa lo que aprendemos de los amigos de Job.",
            texto: "A veces las [[palabras]] que buscan explicar el [[dolor]] hieren más que el [[silencio]].",
            distractores: ["visitas", "gozo", "insulto"],
            errores: {
              visitas: "Lo que a veces hiere más que el silencio son las palabras que buscan explicar el dolor.",
              gozo: "Las palabras que hieren son las que buscan explicar el dolor.",
              insulto: "Las palabras que buscan explicar el dolor a veces hieren más que el silencio.",
            },
            apoyo: "A veces las palabras que buscan explicar el dolor hieren más que el silencio",
            ref: "Job 16:2",
            explica: "Los amigos de Job quisieron explicarle por qué sufría, y él les respondió: «Consoladores molestos sois todos vosotros».",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena el plan del equipo de consuelo para el primer año de doña Marta, del primer paso al último.",
            eventos: [
              { texto: "Doña Marta enviuda", fecha: "En marzo" },
              { texto: "Visitas cortas, la comida organizada y ayuda con el funeral", fecha: "La primera semana" },
              { texto: "Una llamada cada semana y una visita para conversar y orar", fecha: "El primer mes" },
              { texto: "La invitan a almorzar y le preguntan cómo duerme y cómo come", fecha: "A los tres meses" },
              { texto: "La visitan, recuerdan juntos a su esposo y oran", fecha: "El primer aniversario" },
            ],
            apoyo: "Doña Marta enviudó en marzo. El equipo de consuelo de la iglesia arma un plan para acompañarla durante el primer año",
            explica: "Primero, visitas cortas y la comida organizada; el primer mes, una llamada cada semana; a los tres meses, un almuerzo; y en el primer aniversario, una visita para recordar a su esposo y orar.",
          },
          {
            consigna: "Don Andrés perdió a su esposa. Ordena cómo lo acompaña el equipo durante el primer año, del primer paso al último.",
            eventos: [
              { texto: "Le llevan comida con un calendario, para que no lleguen diez platos el mismo día", fecha: "La primera semana" },
              { texto: "Lo siguen llamando cada semana, cuando casi todos dejaron de venir", fecha: "El primer mes" },
              { texto: "Almuerzan con él después del culto y le preguntan cómo duerme", fecha: "A los tres meses" },
              { texto: "Recuerdan juntos a su esposa, por su nombre, y oran con él", fecha: "El primer aniversario" },
            ],
            apoyo: "Seguir llamando después del funeral, cuando casi todos dejan de venir",
            explica: "Consolar es seguir acompañando todo el primer año: la comida organizada la primera semana, las llamadas del primer mes, el almuerzo a los tres meses y la visita del primer aniversario.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Consolar es llorar con los que lloran y sobrellevar sus cargas: estar presentes, escuchar, ayudar en lo práctico y seguir acompañando todo el primer año, sobre todo en las fechas difíciles",
            ref: "Gálatas 6:2",
            situacion: "Coordinas el equipo de consuelo de tu iglesia. La semana pasada murió la esposa de don Ignacio, un hermano mayor de la iglesia, y te toca organizar cómo lo van a acompañar.",
            escenas: [
              {
                id: "e1",
                narra: "Varias hermanas quieren llevarle comida a don Ignacio esta semana.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Armas un calendario, para que no lleguen diez platos el mismo día.", valor: 2, explica: "Así se lleva la comida: con un calendario, para que no lleguen diez platos el mismo día.", siguiente: "e2" },
                  { texto: "Dejas que cada una le lleve lo que quiera, el día que quiera.", valor: 0, explica: "Se lleva comida con un calendario, para que no lleguen diez platos el mismo día.", siguiente: "e1b" },
                  { texto: "Le preguntas qué día prefiere, pero no le avisas al resto del equipo.", valor: 1, explica: "Preguntarle ayuda, pero el calendario del equipo es para que no lleguen diez platos el mismo día.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "El martes le llegan seis platos de comida, y el resto de la semana, ninguno.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Armas con las hermanas un calendario para los otros días.", valor: 2, explica: "La ayuda práctica también es consuelo, y el calendario la reparte bien.", siguiente: "e2" },
                  { texto: "Lo dejas así, porque lo importante es que la comida le llegó.", valor: 0, explica: "Se lleva comida con un calendario, para que no lleguen diez platos el mismo día.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya pasó el funeral, y casi nadie va a ver a don Ignacio.",
                pregunta: "¿Qué hace el equipo?",
                opciones: [
                  { texto: "Lo sigue llamando cada semana y lo visita para conversar y orar.", valor: 2, explica: "El primer mes: una llamada cada semana y una visita para conversar y orar. Se sigue llamando después del funeral, cuando casi todos dejan de venir." },
                  { texto: "Lo deja tranquilo, porque ya pasó lo más difícil del duelo.", valor: 0, explica: "Se sigue llamando después del funeral, cuando casi todos dejan de venir." },
                  { texto: "Le manda un mensaje de vez en cuando, pero ya no lo visita nunca.", valor: 1, explica: "Un mensaje ayuda, pero el plan del primer mes lleva una llamada cada semana y una visita para conversar y orar." },
                ],
              },
              {
                id: "e3",
                narra: "Se acerca el cumpleaños de su esposa, el primero sin ella.",
                pregunta: "¿Qué hace el equipo?",
                opciones: [
                  { texto: "Lo anota en el calendario y lo llama ese día difícil.", valor: 2, explica: "Las fechas difíciles se anotan, y se llama a la persona esos días." },
                  { texto: "No le recuerda nada, para no ponerlo más triste ese día.", valor: 0, explica: "Se acompaña en las fechas difíciles: el cumpleaños, el aniversario de la boda y las fiestas de fin de año." },
                  { texto: "Lo llama la semana siguiente, cuando ya pasó la fecha.", valor: 1, explica: "Llamarlo ayuda, pero las fechas difíciles se anotan para llamarlo esos mismos días." },
                ],
              },
            ],
          },
          {
            apoyo: "Todo el año: estar atentos a las señales de un duelo que se complica, y buscar ayuda si hace falta",
            ref: "Romanos 12:15",
            situacion: "Eres parte del equipo de consuelo. Doña Pilar enviudó hace una semana, y el equipo te pidió que organices cómo la van a acompañar durante su primer año.",
            escenas: [
              {
                id: "e1",
                narra: "Se reúnen para armar el plan del año.",
                pregunta: "¿Qué fechas anotan en el calendario?",
                opciones: [
                  { texto: "El cumpleaños de su esposo, su aniversario de boda y la Navidad.", valor: 2, explica: "Las fechas difíciles: el cumpleaños de su esposo, el aniversario de la boda y la Navidad, para llamarla esos días." },
                  { texto: "Solo la semana del funeral: después ya no hace falta anotar nada.", valor: 0, explica: "El plan acompaña todo el primer año, sobre todo en las fechas difíciles." },
                  { texto: "Los cultos especiales del año, para invitarla a cada uno de ellos.", valor: 1, explica: "Invitarla ayuda, pero el plan anota sobre todo las fechas difíciles." },
                ],
              },
              {
                id: "e2",
                narra: "Pasaron tres meses. Doña Pilar ya viene a los cultos.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "La invitan a almorzar y le preguntan cómo duerme y cómo come.", valor: 2, explica: "A los tres meses: invitarla a almorzar después del culto y preguntarle cómo duerme y cómo come." },
                  { texto: "Dejan de llamarla, porque ya se la ve mucho mejor en la iglesia.", valor: 0, explica: "El acompañamiento sigue todo el primer año." },
                  { texto: "La saludan con cariño después del culto, pero sin conversar.", valor: 1, explica: "Saludarla está bien, y a los tres meses también se le pregunta cómo duerme y cómo come." },
                ],
              },
              {
                id: "e3",
                narra: "Llega el primer aniversario de la muerte de su esposo.",
                pregunta: "¿Qué hacen ese día?",
                opciones: [
                  { texto: "La visitan, recuerdan juntos a su esposo y oran con ella.", valor: 2, explica: "El primer aniversario de la muerte: visitarla, recordar juntos a su esposo y orar." },
                  { texto: "Evitan nombrar a su esposo, para no abrirle la herida otra vez.", valor: 0, explica: "Ayuda recordar el nombre del que murió y hablar de él, si la familia quiere." },
                  { texto: "Le mandan flores con una tarjeta, pero nadie va a visitarla.", valor: 1, explica: "El detalle es bueno, pero ese día se la visita para recordar juntos a su esposo y orar." },
                ],
              },
              {
                id: "e4",
                narra: "En la visita notan que, después de un año, doña Pilar todavía no logra llevar su vida.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Buscan ayuda: pueden ser señales de un duelo que se complica.", valor: 2, explica: "Todo el año se está atento a las señales de un duelo que se complica, y se busca ayuda si hace falta." },
                  { texto: "Le dicen que ya pasó un año entero y que tiene que ser fuerte.", valor: 0, explica: "Consolar es acompañar el dolor, no apurarlo; y si el duelo se complica, se busca ayuda." },
                  { texto: "Oran por ella en el equipo y esperan a ver si mejora sola con el tiempo.", valor: 1, explica: "Orar por ella es bueno, y además se busca ayuda si hace falta." },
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
            apoyo: "Los amigos de Job consolaron mientras se sentaron con él en silencio, y lo hirieron cuando quisieron explicarle su dolor",
            ref: "Job 2:11-13",
            clave: {
              id: "pr-familia-consejeria-3-2-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es el ministerio de la presencia, y qué enseñan sobre él los amigos de Job?",
              ideas: [
                { id: "compania", peso: 40, texto: "Estar ahí, con amor y con paciencia, ya es un consuelo: el que sufre necesita compañía, no discursos.", formas: ["estar ahi", "estar alli", "compani*", "no (necesita|necesitan|necesitamos) discursos", "sin discursos", "estar con (el|ella|ellos|ellas)", "estar presente*", "acompan*"] },
                { id: "silencio", peso: 30, texto: "Los amigos de Job consolaron mientras se sentaron con él en silencio.", formas: ["silencio", "callad*", "a su lado", "se sentaron", "sentarse con", "sentaron con", "siete dias", "sin (hablar|decir)", "ninguno le hablaba"] },
                { id: "hirieron", peso: 30, texto: "Lo hirieron cuando quisieron explicarle su dolor y le buscaron un pecado escondido.", formas: ["quisieron explicar*", "explicarle", "explicaciones", "pecado escondido", "buscaron un pecado", "hirieron", "lo hirio", "consoladores molestos", "cuando hablaron", "lo culparon"] },
              ],
              errores: [
                { id: "bien", texto: "Los amigos de Job hirieron a Job cuando quisieron explicarle su dolor.", formas: ["(hicieron|hizo) bien explic*", "(hicieron|hizo) bien busc*"], anula: "hirieron" },
              ],
              modelo: "Es estar ahí, con amor y con paciencia: el que sufre necesita compañía, no discursos. Los amigos de Job consolaron mientras se sentaron con él en silencio, y lo hirieron cuando quisieron explicarle su dolor.",
            },
          },
          {
            apoyo: "Muchos no visitan al que sufre porque no saben qué decir. Pero la persona en duelo no necesita discursos, sino compañía",
            ref: "Romanos 12:15",
            clave: {
              id: "pr-familia-consejeria-3-2-a7-2",
              tipo: "corta",
              pregunta: "Una hermana te dice que no visita a una viuda de la iglesia porque no sabe qué decirle. ¿Qué le respondes con el ejemplo de los amigos de Job?",
              ideas: [
                { id: "compania", peso: 40, texto: "Que la persona en duelo no necesita discursos, sino compañía: estar ahí ya es un consuelo.", formas: ["estar ahi", "estar alli", "compani*", "no (necesita|necesitan|necesitamos) discursos", "sin discursos", "estar con (el|ella|ellos|ellas)", "estar presente*", "acompan*"] },
                { id: "silencio", peso: 30, texto: "Que los amigos de Job consolaron mientras se sentaron con él en silencio.", formas: ["silencio", "callad*", "a su lado", "se sentaron", "sentarse con", "sentaron con", "siete dias", "sin (hablar|decir)", "ninguno le hablaba"] },
                { id: "hirieron", peso: 30, texto: "Que las palabras que buscan explicar el dolor a veces hieren más que el silencio.", formas: ["hieren mas", "hiere* mas que", "explicar el dolor", "quisieron explicar*", "explicarle", "pecado escondido", "hirieron", "consoladores molestos", "cuando hablaron"] },
              ],
              errores: [
                { id: "razon", texto: "Aunque no sepa qué decir, conviene que vaya: la persona en duelo no necesita discursos, sino compañía.", formas: ["(tiene|tienes) razon", "esta en lo cierto"], anula: "compania" },
                { id: "bien", texto: "Los amigos de Job hirieron a Job cuando quisieron explicarle su dolor.", formas: ["(hicieron|hizo) bien explic*", "(hicieron|hizo) bien busc*"], anula: "hirieron" },
              ],
              modelo: "Le digo que la persona en duelo no necesita discursos, sino compañía: estar ahí ya es un consuelo. Los amigos de Job consolaron mientras se sentaron con él en silencio, y las palabras que buscan explicar el dolor hieren más.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Los duelos difíciles
    "familia-consejeria-3-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pérdidas parecen ir contra el orden de la vida?", reverso: "Un padre que entierra a su hijo, un suicidio o un accidente sin despedirse.", apoyo: "Hay pérdidas que parecen ir contra el orden de la vida" },
              { frente: "¿Cómo suele ser el dolor en los duelos que pesan más?", reverso: "Más intenso, y suele durar más.", apoyo: "En esos duelos el dolor suele ser más intenso y durar más" },
              { frente: "¿Qué deja el suicidio en la familia?", reverso: "Preguntas sin respuesta, culpa y, muchas veces, vergüenza.", apoyo: "El suicidio, que deja preguntas sin respuesta, culpa y, muchas veces, vergüenza" },
              { frente: "¿Qué muestra el llanto de David por Absalón, el hijo que se rebeló?", reverso: "Que el dolor de un padre no depende de lo que hizo el hijo.", apoyo: "El dolor de un padre no depende de lo que hizo el hijo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué recuerda Lamentaciones, el libro del llanto?", reverso: "Que las misericordias de Dios son nuevas cada mañana.", apoyo: "Las misericordias de Dios son nuevas cada mañana" },
              { frente: "¿Qué falta en una muerte repentina por un accidente, un crimen o un infarto?", reverso: "Poder despedirse.", apoyo: "La muerte repentina por un accidente, un crimen o un infarto, sin poder despedirse" },
              { frente: "¿Qué trae la muerte después de una larga enfermedad?", reverso: "El cansancio de los que cuidaron.", apoyo: "La muerte después de una larga enfermedad, con el cansancio de los que cuidaron" },
              { frente: "¿Qué pérdidas no ve nadie, según la lección?", reverso: "Un divorcio, un hijo en la cárcel o deportado, un sueño que se rompió.", apoyo: "Las pérdidas que nadie ve: un divorcio, un hijo en la cárcel o deportado, un sueño que se rompió" },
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
            consigna: "Une cada duelo que pesa más con lo que lo hace tan difícil.",
            pares: [
              ["La muerte de un hijo", "Pesa a cualquier edad, y también la pérdida de un embarazo"],
              ["El suicidio", "Deja preguntas sin respuesta, culpa y vergüenza"],
              ["La muerte repentina", "No da tiempo para despedirse"],
              ["La muerte tras una larga enfermedad", "Trae el cansancio de los que cuidaron"],
              ["Las pérdidas que nadie ve", "Un divorcio, un hijo deportado, un sueño roto"],
            ],
            apoyo: "Hay duelos que pesan más: la muerte de un hijo, el suicidio y la muerte repentina",
            explica: "La muerte de un hijo pesa a cualquier edad; el suicidio deja preguntas, culpa y vergüenza; la muerte repentina no deja despedirse; la larga enfermedad cansa a los que cuidaron; y hay pérdidas que nadie ve.",
          },
          {
            consigna: "Une a cada uno con lo que muestra la lección sobre los duelos que pesan más.",
            pares: [
              ["David, al morir el niño de Betsabé", "«Yo voy a él, mas él no volverá a mí»"],
              ["El llanto de David por Absalón", "El dolor de un padre no depende de lo que hizo el hijo"],
              ["Lamentaciones, el libro del llanto", "Las misericordias de Dios son nuevas cada mañana"],
              ["El dolor en los duelos que pesan más", "Suele ser más intenso y durar más"],
              ["La familia en estos duelos", "Necesita una compañía más cuidadosa"],
            ],
            apoyo: "David lloró a sus hijos, y Lamentaciones recuerda que las misericordias de Dios son nuevas cada mañana",
            ref: "2 Samuel 18:33",
            explica: "David lloró al niño de Betsabé y a Absalón, que se había rebelado: el dolor de un padre no depende de lo que hizo el hijo. En estos duelos el dolor suele ser más intenso y durar más, y en el libro del llanto también hay esperanza.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Después de un suicidio se quita la culpa a la familia, no se juzga el destino del que murió y se cuida a los que quedan",
            ref: "Lamentaciones 3:22-23",
            situacion: "Eres parte del equipo de consuelo. Ayer, Esteban, un joven de la iglesia, se quitó la vida. Hoy vas con otro hermano a la casa de sus padres.",
            escenas: [
              {
                id: "e1",
                narra: "Al llegar, la mamá de Esteban te abraza llorando.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te quedas con ellos, como en cualquier duelo, sin preguntar detalles.", valor: 2, explica: "Paso 1: estar presentes como en cualquier duelo, sin preguntar por los detalles." },
                  { texto: "Le preguntas cómo pasó, para entender qué vivió Esteban esos días.", valor: 0, explica: "Se está presente como en cualquier duelo, sin preguntar por los detalles." },
                  { texto: "Le dices unas palabras de ánimo y te vas enseguida, por si estás molestando.", valor: 1, explica: "Tu visita cuenta, pero en estos duelos la familia necesita una compañía más cuidadosa: estar presentes." },
                ],
              },
              {
                id: "e2",
                narra: "El papá te dice: Es mi culpa. Debí darme cuenta de lo que le pasaba.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que el suicidio nace de un dolor muy grande, y ellos no son culpables.", valor: 2, explica: "Paso 3: quitar la culpa. El suicidio nace de un dolor muy grande, y la familia no es la culpable." },
                  { texto: "Que quizá sí tuvo la culpa, por no haber estado más atento a su hijo.", valor: 0, explica: "Se quita la culpa: el suicidio nace de un dolor muy grande, y la familia no es la culpable." },
                  { texto: "Que no piense en eso ahora, y que trate de descansar un poco esta noche.", valor: 1, explica: "Es amable, pero falta quitarle la culpa: la familia no es la culpable." },
                ],
              },
              {
                id: "e3",
                narra: "En la iglesia, algunos hacen preguntas que lastiman y comentan lo que pasó.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Pides que no haya chismes y enseñas cómo acompañar a la familia.", valor: 2, explica: "Paso 5: cuidar a la iglesia, pedir que no haya chismes y enseñar cómo acompañar a la familia." },
                  { texto: "Les cuentas lo que sabes, para que dejen de inventar cosas.", valor: 0, explica: "Se cuida a la iglesia pidiendo que no haya chismes, no contando más." },
                  { texto: "Los dejas hablar, porque es normal que la gente quiera saber qué pasó.", valor: 0, explica: "Esas preguntas lastiman: se pide que no haya chismes y se enseña a acompañar a la familia." },
                ],
              },
              {
                id: "e4",
                narra: "Semanas después, la hermana de Esteban casi no habla y dice que está cansada de todo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le preguntas con cariño cómo está y tienes a mano la línea 988.", valor: 2, explica: "Paso 6: el dolor puede traer pensamientos de muerte, así que a los que quedan se les pregunta con cariño cómo están y se tiene a mano la línea 988." },
                  { texto: "Esperas a que se le pase sola, porque es parte normal del duelo.", valor: 0, explica: "Se cuida a los que quedan: se les pregunta con cariño cómo están y se tiene a mano la línea 988." },
                  { texto: "Les pides a sus padres que la vigilen, pero tú no hablas con ella.", valor: 1, explica: "Avisar a los padres puede ayudar, pero a los que quedan también se les pregunta con cariño cómo están." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 7, derivar a un consejero profesional o a un grupo de apoyo para las familias que perdieron a alguien por suicidio",
            ref: "Lamentaciones 3:22-23",
            situacion: "Eres líder de célula. Hace dos semanas, Gabriel, el hijo mayor de los Navarro, se quitó la vida. Hoy visitas a la familia con otro hermano del grupo.",
            escenas: [
              {
                id: "e1",
                narra: "La mamá saca unas fotos de Gabriel y empieza a hablar de él.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo nombras por su nombre y recuerdas con ella su vida.", valor: 2, explica: "Paso 2: nombrar al que murió por su nombre y recordar su vida, no solo su muerte." },
                  { texto: "Evitas decir su nombre, para no abrirle más la herida a la mamá.", valor: 0, explica: "Se nombra al que murió por su nombre y se recuerda su vida, no solo su muerte." },
                  { texto: "La escuchas en silencio, pero nunca dices el nombre de Gabriel.", valor: 1, explica: "Escuchar está bien, y ayuda también nombrarlo y recordar su vida, no solo su muerte." },
                ],
              },
              {
                id: "e2",
                narra: "Una tía de Gabriel te pregunta, llorando, si él está con Dios.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Le dices que eso le corresponde a Dios, justo y misericordioso.", valor: 2, explica: "Paso 4: no juzgar el destino eterno del que murió; eso le corresponde a Dios, que es justo y misericordioso." },
                  { texto: "Le das con seguridad tu propia opinión sobre el destino de Gabriel.", valor: 0, explica: "No se juzga el destino eterno del que murió: eso le corresponde a Dios, que es justo y misericordioso." },
                  { texto: "Le dices que no sabes qué responder, y la abrazas en silencio un rato.", valor: 1, explica: "Acompañarla ayuda, y también puedes decirle que eso le corresponde a Dios, que es justo y misericordioso." },
                ],
              },
              {
                id: "e3",
                narra: "El papá te cuenta que le da vergüenza volver a la iglesia por lo que dicen algunos.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Con el pastor, pides que no haya chismes y enseñas a acompañarlos.", valor: 2, explica: "Paso 5: cuidar a la iglesia, pedir que no haya chismes y enseñar cómo acompañar a la familia." },
                  { texto: "Le aconsejas que se quede en casa un tiempo, hasta que la gente olvide.", valor: 0, explica: "La familia necesita una compañía más cuidadosa, y la iglesia aprende a acompañarla." },
                  { texto: "Le dices que no haga caso, y no hablas con nadie de la iglesia.", valor: 1, explica: "Animarlo ayuda, pero también se cuida a la iglesia: se pide que no haya chismes." },
                ],
              },
              {
                id: "e4",
                narra: "Pasan los meses, y la familia sigue muy hundida en su dolor.",
                pregunta: "¿Qué les propones?",
                opciones: [
                  { texto: "Un consejero profesional o un grupo de apoyo para familias como la suya.", valor: 2, explica: "Paso 7: derivar a un consejero profesional o a un grupo de apoyo para las familias que perdieron a alguien por suicidio." },
                  { texto: "Que dejen el tema atrás de una vez y ya no hablen más de Gabriel en casa.", valor: 0, explica: "En estos duelos el dolor suele durar más, y se recuerda la vida del que murió; si no deja vivir, se deriva." },
                  { texto: "Que sigan con las visitas de la célula, sin buscar otra ayuda.", valor: 1, explica: "Las visitas ayudan, y además se los deriva a un consejero profesional o a un grupo de apoyo." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre las señales de un duelo que se complica: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Que alguien hable de irse con el que murió es una señal de que su duelo se complica.", verdad: true, explica: "Es una de las señales: hablar de que no quiere vivir o de irse con el que murió.", apoyo: "Habla de que no quiere vivir o de irse con el que murió" },
              { texto: "Aislarse de todos o empezar a beber para no sentir es parte normal de cualquier duelo.", verdad: false, explica: "Es una de las señales de un duelo que se complica: hay que notarla y derivar.", apoyo: "Se aísla de todos, o empieza a beber o a usar drogas para no sentir" },
              { texto: "En un adulto, el trastorno de duelo prolongado se reconoce pasado al menos un año de la muerte.", verdad: true, explica: "En un adulto, al menos un año; en un niño o un adolescente, seis meses.", apoyo: "pasado al menos un año de la muerte en un adulto, o seis meses en un niño o un adolescente" },
            ],
          },
          {
            consigna: "Sobre lo que se hace si alguien habla de quitarse la vida: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Si alguien habla de quitarse la vida, no se lo deja solo y se llama al 988.", verdad: true, explica: "Y si está en peligro inmediato, se llama al 911.", apoyo: "Si alguien habla de quitarse la vida, no lo dejes solo y llama al 988" },
              { texto: "Si alguien está en peligro inmediato, conviene esperar hasta el día siguiente para pedir ayuda.", verdad: false, explica: "Si está en peligro inmediato, se llama al 911.", apoyo: "si está en peligro inmediato, llama al 911" },
              { texto: "Lo que alguien te cuenta en confianza se guarda, aunque haya una vida en peligro.", verdad: false, explica: "Lo que te digan en confianza no se guarda cuando hay una vida en peligro.", apoyo: "Lo que te digan en confianza no se guarda cuando hay una vida en peligro" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que le toca al consejero cuando el duelo se complica.",
            texto: "No le toca al consejero diagnosticar, pero sí notar las [[señales]] y [[derivar]] a la persona.",
            distractores: ["culpas", "esperar"],
            errores: {
              culpas: "Lo que se nota son las señales de un duelo que se complica.",
              esperar: "Cuando se notan las señales, no se espera: se deriva.",
            },
            apoyo: "No le toca al consejero diagnosticar, pero sí notar las señales y derivar",
            explica: "El consejero no diagnostica, pero nota las señales, como no poder trabajar, comer ni cuidarse después de muchos meses, y deriva.",
          },
          {
            consigna: "Completa cuándo se reconoce el trastorno de duelo prolongado.",
            texto: "Se reconoce el trastorno de duelo prolongado si, pasado al menos un [[año]] en un adulto, o seis [[meses]] en un niño o adolescente, el [[dolor]] no deja vivir.",
            distractores: ["día", "horas", "gozo"],
            errores: {
              "día": "En un adulto, se habla de duelo prolongado pasado al menos un año de la muerte.",
              horas: "En un niño o un adolescente, el plazo es de seis meses.",
              gozo: "Lo que sigue tan intenso es el anhelo y el dolor.",
            },
            apoyo: "pasado al menos un año de la muerte en un adulto, o seis meses en un niño o un adolescente, el anhelo y el dolor siguen tan intensos que la persona no puede llevar su vida diaria",
            explica: "Desde 2022, el manual de diagnóstico de la Asociación Estadounidense de Psiquiatría reconoce el trastorno de duelo prolongado. No le toca al consejero diagnosticarlo, pero sí notar las señales y derivar.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana del equipo de consuelo te dice: Don Mario perdió a su esposa hace un año y medio, y todavía no puede trabajar ni cuidarse. Ya se le pasará.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que pueden ser señales de un duelo que se complica, y hay que derivar.", bien: true, explica: "No poder trabajar, comer ni cuidarse después de muchos meses es una señal: se nota y se deriva." },
              { texto: "Que lo diagnostique ella misma, para saber bien qué trastorno tiene.", explica: "No le toca al consejero diagnosticar, pero sí notar las señales y derivar." },
              { texto: "Que tiene razón: cada persona tiene su tiempo, y no hay nada que hacer.", explica: "Cada uno tiene su tiempo, pero no poder cuidarse después de muchos meses es una señal: se deriva." },
              { texto: "Que le diga que ya pasó mucho tiempo y que tiene que ser fuerte.", explica: "Eso no ayuda: si el dolor no deja vivir después de mucho tiempo, se deriva." },
            ],
            apoyo: "No le toca al consejero diagnosticar, pero sí notar las señales y derivar",
            explica: "Si el dolor no deja vivir después de mucho tiempo, o hay riesgo de suicidio, se deriva.",
          },
          {
            caso: "Un joven de tu célula te escribe: Desde que murió mi papá ya no quiero vivir. Solo quiero irme con él.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "No lo dejas solo y llamas al 988; si está en peligro inmediato, al 911.", bien: true, explica: "Es lo que pide la lección cuando alguien habla de quitarse la vida." },
              { texto: "Le prometes que no se lo contarás a nadie, porque te lo dijo en confianza.", explica: "Lo que te digan en confianza no se guarda cuando hay una vida en peligro." },
              { texto: "Le dices que eso es normal en el duelo, y que mañana se sentirá mejor.", explica: "Hablar de que no quiere vivir o de irse con el que murió es una señal: no se lo deja solo y se llama al 988." },
              { texto: "Le mandas un versículo de ánimo y esperas a que te vuelva a escribir.", explica: "No se espera: no se lo deja solo y se llama al 988; si está en peligro inmediato, al 911." },
            ],
            apoyo: "Si alguien habla de quitarse la vida, no lo dejes solo y llama al 988; si está en peligro inmediato, llama al 911",
            explica: "Si alguien habla de quitarse la vida, no lo dejes solo y llama al 988; si está en peligro inmediato, llama al 911. Lo que te digan en confianza no se guarda cuando hay una vida en peligro.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Después de un suicidio se quita la culpa a la familia, no se juzga el destino del que murió y se cuida a los que quedan",
            ref: "Lamentaciones 3:22-23",
            clave: {
              id: "pr-familia-consejeria-3-3-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo acompañarás a una familia después de un suicidio? Menciona tres cosas que harás.",
              ideas: [
                { id: "presentes", peso: 34, texto: "Estar presentes como en cualquier duelo, sin preguntar por los detalles, y nombrar al que murió por su nombre.", formas: ["presente*", "sin preguntar", "por su nombre", "nombrar*", "nombrare", "recordar su vida", "cualquier duelo", "estar con ellos", "estare con"] },
                { id: "culpa", peso: 33, texto: "Quitar la culpa: el suicidio nace de un dolor muy grande, y la familia no es la culpable.", formas: ["quit* culpa", "no (es|son|tiene|tienen|fue|fueron) culpa*", "dolor muy grande", "nace dolor", "sin culpa", "nadie (es|tiene) culpa*"] },
                { id: "cuidar", peso: 33, texto: "Cuidar a los que quedan, con la línea 988 a mano, y derivar a un consejero profesional o a un grupo de apoyo.", formas: ["988", "los que quedan", "profesional*", "grupo de apoyo", "deriv*", "consejero profesional"] },
              ],
              errores: [
                { id: "detalles", texto: "Se está presente sin preguntar por los detalles.", formas: ["pregunt* (los|por) detalles", "pedir* detalles"], anula: "presentes" },
              ],
              modelo: "Estaré presente como en cualquier duelo, sin preguntar por los detalles, y lo nombraré por su nombre. Les quitaré la culpa: el suicidio nace de un dolor muy grande. Y cuidaré a los que quedan, con la línea 988 a mano, y los derivaré a un grupo de apoyo.",
            },
          },
          {
            apoyo: "Paso 3, quitar la culpa: el suicidio nace de un dolor muy grande, y la familia no es la culpable",
            ref: "2 Samuel 18:33",
            clave: {
              id: "pr-familia-consejeria-3-3-a7-2",
              tipo: "corta",
              pregunta: "En la iglesia, un hermano comenta que los padres de un joven que se quitó la vida tuvieron la culpa. ¿Qué le respondes, y qué pides a la iglesia?",
              ideas: [
                { id: "dolor", peso: 35, texto: "El suicidio nace de un dolor muy grande.", formas: ["dolor muy grande", "gran dolor", "dolor (tan|muy) (grande|fuerte|profundo)", "nace dolor", "mucho dolor"] },
                { id: "noculpa", peso: 35, texto: "La familia no es la culpable.", formas: ["no (es|son|tiene|tienen|tuvieron|fue|fueron) culpa*", "sin culpa", "quit* culpa", "nadie (es|tiene|tuvo) culpa*", "no (es|son|fueron) culpables"] },
                { id: "chismes", peso: 30, texto: "Se pide que no haya chismes y se enseña a la iglesia cómo acompañar a la familia.", formas: ["chisme*", "acompan* familia", "ensen* acompan*", "no (comenten|hablen|juzguen)", "cuid* iglesia"] },
              ],
              errores: [
                { id: "razon", texto: "La familia no es la culpable: el suicidio nace de un dolor muy grande.", formas: ["(tiene|tienes) razon", "esta en lo cierto"], anula: "noculpa" },
              ],
              modelo: "Le respondo que el suicidio nace de un dolor muy grande, y que la familia no es la culpable. Le pido a la iglesia que no haya chismes y le enseño cómo acompañar a la familia, que necesita una compañía más cuidadosa.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Los niños y el duelo
    "familia-consejeria-3-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué creen a veces los adultos sobre los niños y la muerte?", reverso: "Que no se dan cuenta, y los apartan para que no sufran.", apoyo: "A veces los adultos creen que los niños no se dan cuenta, o los apartan para que no sufran" },
              { frente: "¿Qué necesitan los niños cuando sienten la pérdida?", reverso: "Que alguien les explique lo que pasa y los acompañe.", apoyo: "Pero los niños sienten la pérdida, y necesitan que alguien les explique lo que pasa y los acompañe" },
              { frente: "¿Qué dijo Jesús cuando los discípulos quisieron apartar a los niños?", reverso: "«Dejad a los niños venir a mí, y no se lo impidáis».", apoyo: "Jesús se indignó y dijo: «Dejad a los niños venir a mí, y no se lo impidáis»" },
              { frente: "¿Cómo consuela Dios, según Isaías 66:13?", reverso: "Como una madre.", apoyo: "Dios mismo consuela como una madre" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué confía el salmista, aunque lo dejaran su padre y su madre?", reverso: "Que Jehová lo recogerá.", apoyo: "El salmista confía: «Aunque mi padre y mi madre me dejaran, Con todo, Jehová me recogerá»" },
              { frente: "¿Por medio de quiénes llega también el consuelo de Dios?", reverso: "Por los abrazos de la familia y de la iglesia.", apoyo: "Su consuelo llega también por los abrazos de la familia y de la iglesia" },
              { frente: "¿Qué pueden llevar los niños a Jesús?", reverso: "También su dolor.", apoyo: "Los niños también pueden llevar su dolor a Jesús" },
              { frente: "¿De qué depende cómo viven el duelo los niños?", reverso: "De su edad.", apoyo: "Los niños viven el duelo según su edad" },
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
            consigna: "Une cada edad con cómo suelen vivir el duelo los niños.",
            pares: [
              ["Hasta los cinco años, más o menos", "Preguntan una y otra vez cuándo vuelve"],
              ["De los seis a los nueve años", "Pueden tener miedo de que mueran otros"],
              ["De los diez a los doce años", "A veces esconden lo que sienten para no preocupar"],
              ["Los adolescentes", "Lo viven con enojo, con silencio o con sus amigos"],
            ],
            apoyo: "Los niños viven el duelo según su edad",
            explica: "Los más pequeños preguntan cuándo vuelve; de seis a nueve pueden temer que mueran otros o culparse; de diez a doce a veces esconden lo que sienten; y los adolescentes lo viven a su manera.",
          },
          {
            consigna: "Une cada edad con lo que entiende o hace en el duelo.",
            pares: [
              ["Hasta los cinco años, más o menos", "Pueden portarse como si fueran más pequeños"],
              ["De los seis a los nueve años", "Empiezan a entender que la muerte es para siempre"],
              ["De los diez a los doce años", "Entienden la muerte casi como un adulto"],
              ["Los adolescentes", "Sienten como adultos, pero lo viven a su manera"],
            ],
            apoyo: "De los seis a los nueve años: empiezan a entender que la muerte es para siempre",
            explica: "Hasta los cinco no entienden que la muerte es para siempre; de seis a nueve empiezan a entenderlo; de diez a doce la entienden casi como un adulto; y los adolescentes sienten como adultos, a su manera.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo se le dice la verdad a un niño en duelo.",
            texto: "Al niño se le dice la verdad con palabras [[sencillas]]: [[murió]], su cuerpo dejó de funcionar y ya no va a volver.",
            distractores: ["difíciles", "durmió", "viajó"],
            errores: {
              "difíciles": "Al niño se le habla con palabras sencillas y verdaderas.",
              "durmió": "No se le dice que se durmió, porque puede tenerle miedo a dormir.",
              "viajó": "No se le dice que se fue de viaje, porque puede esperar que regrese.",
            },
            apoyo: "Decirle la verdad con palabras sencillas: murió, su cuerpo dejó de funcionar y ya no va a volver",
            ref: "Marcos 10:14",
            explica: "Los niños necesitan la verdad con palabras sencillas: murió y ya no va a volver, sin decir que se durmió o que se fue de viaje.",
          },
          {
            consigna: "Completa por qué no se le dice a un niño que el que murió se durmió o se fue de viaje.",
            texto: "Si le dicen que se durmió, el niño puede tenerle [[miedo]] a dormir; si le dicen que se fue de viaje, puede [[esperar]] que [[regrese]].",
            distractores: ["ganas", "dudar", "descanse"],
            errores: {
              ganas: "Si le dicen que se durmió, el niño puede tenerle miedo a dormir.",
              dudar: "Si le dicen que se fue de viaje, el niño puede esperar que regrese.",
              descanse: "El niño que oye que se fue de viaje puede esperar que regrese.",
            },
            apoyo: "No decirle que se durmió o que se fue de viaje, porque puede tenerle miedo a dormir o esperar que regrese",
            explica: "Por eso se le dice la verdad con palabras sencillas: murió, su cuerpo dejó de funcionar y ya no va a volver.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Decirle la verdad con palabras sencillas: murió, su cuerpo dejó de funcionar y ya no va a volver",
            ref: "Marcos 10:14",
            titulo: "Cómo decírselo a Mateo",
            relato: [
              "Eres maestro de la escuela dominical. La abuela de Mateo, de siete años, era una hermana de la iglesia que amaba a Jesús, y murió el martes en el hospital.",
              "Mateo vivía con ella. Sus padres no saben cómo decírselo y te piden que los ayudes a prepararse.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Quién se lo dice, y dónde?",
                opciones: [
                  { texto: "Uno de sus padres, en un lugar tranquilo y con tiempo, contigo al lado.", bien: true, explica: "Paso 1: uno de sus padres, en un lugar tranquilo y con tiempo, con alguien de confianza al lado." },
                  { texto: "Tú, a solas con él, en un salón cerrado de la iglesia, después de clase.", explica: "Se lo dice uno de sus padres; y nadie habla a solas con un niño en un lugar cerrado." },
                  { texto: "Un vecino de confianza, en el carro, mientras lo lleva a la escuela.", explica: "Se lo dice uno de sus padres, en un lugar tranquilo y con tiempo." },
                ],
                apoyo: "Paso 1, elegir quién y dónde: uno de sus padres, en un lugar tranquilo y con tiempo, con alguien de confianza al lado",
                explica: "Se elige quién y dónde: uno de sus padres, en un lugar tranquilo y con tiempo, con alguien de confianza al lado.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué palabras le recomiendas a la mamá?",
                opciones: [
                  { texto: "Mateo, la abuela estaba muy enferma y murió. Ya no va a volver.", bien: true, explica: "Paso 2: decirlo con palabras claras y verdaderas." },
                  { texto: "Mateo, la abuela se quedó dormida para siempre en el hospital.", explica: "No se le dice que se durmió, porque puede tenerle miedo a dormir." },
                  { texto: "Mateo, la abuela se fue de viaje muy lejos, por un tiempo largo.", explica: "No se le dice que se fue de viaje, porque puede esperar que regrese." },
                ],
                apoyo: "Decirle la verdad con palabras sencillas: murió, su cuerpo dejó de funcionar y ya no va a volver",
                explica: "El niño necesita la verdad con palabras sencillas: murió y ya no va a volver.",
              },
              {
                tipo: "situacion",
                pregunta: "Al oírlo, Mateo pide ir a jugar con sus carritos. ¿Qué hacen?",
                opciones: [
                  { texto: "Lo dejan ir: llorar, callarse o pedir jugar es normal.", bien: true, explica: "Paso 4: dejar que reaccione. Puede llorar, quedarse callado o pedir ir a jugar, y todo eso es normal." },
                  { texto: "Le piden que se quede y llore, porque jugar ahora no es normal.", explica: "Pedir ir a jugar también es una reacción normal." },
                  { texto: "Lo regañan un poco, porque parece que no le importa su abuela.", explica: "Se deja que reaccione a su manera: pedir ir a jugar es normal." },
                ],
                apoyo: "Paso 4, dejar que reaccione: puede llorar, quedarse callada o pedir ir a jugar, y todo eso es normal",
                explica: "Cada niño reacciona a su manera, y todo eso es normal.",
              },
              {
                tipo: "situacion",
                pregunta: "Mateo pregunta: ¿Y la abuela va a venir a mi cumpleaños? ¿Qué le responden?",
                opciones: [
                  { texto: "Con calma, que no, porque murió y ya no va a volver.", bien: true, explica: "Se responden sus preguntas con la verdad y con calma." },
                  { texto: "Que tal vez sí, si él se porta muy bien todos estos días.", explica: "Sus preguntas se responden con la verdad: murió y ya no va a volver." },
                  { texto: "Que ya no pregunte más, porque eso los pone tristes a todos.", explica: "Ayuda dejar que pregunte, aunque pregunte lo mismo muchas veces, y responder con calma." },
                ],
                apoyo: "Paso 5, responder sus preguntas con la verdad, sin dar más detalles de los que pide",
                explica: "Se responden sus preguntas con la verdad, sin dar más detalles de los que pide.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, decirle lo que va a pasar: cuándo es el funeral, quién la va a cuidar, y que puede preguntar todo lo que quiera",
                clave: {
                  id: "pr-familia-consejeria-3-4-a4-1",
                  tipo: "corta",
                  pregunta: "¿Cómo puede hablarle la mamá a Mateo de la esperanza, y qué más debe decirle sobre lo que va a pasar?",
                  ideas: [
                    { id: "esperanza", peso: 50, texto: "Con sencillez: la abuela amaba a Jesús, y Jesús prometió que los que creen en él vivirán.", formas: ["amaba a jesus", "jesus prometio", "los que creen", "creen en (el|jesus)", "viviran", "vivira", "con sencillez", "sencill*"] },
                    { id: "pasara", peso: 50, texto: "Decirle lo que va a pasar: cuándo es el funeral, quién lo va a cuidar y que puede preguntar todo lo que quiera.", formas: ["funeral", "quien (lo|la|le) (va|cuid*|cuidara)", "lo va a cuidar", "lo cuidara", "puede preguntar", "pregunt* todo", "todo lo que quiera"] },
                  ],
                  modelo: "Puede decirle con sencillez que la abuela amaba a Jesús, y que Jesús prometió que los que creen en él vivirán. Y debe decirle cuándo es el funeral, quién lo va a cuidar y que puede preguntar todo lo que quiera.",
                },
              },
            ],
          },
          {
            apoyo: "No decirle que se durmió o que se fue de viaje, porque puede tenerle miedo a dormir o esperar que regrese",
            ref: "Salmos 27:10",
            titulo: "Emiliano pregunta por su tía",
            relato: [
              "Eres parte del equipo de consuelo. La tía Rosario, que cuidaba a Emiliano por las tardes, murió ayer en el hospital. Ella amaba a Jesús.",
              "Emiliano tiene cinco años. Sus padres te piden consejo, porque no saben qué decirle y él pregunta por ella a cada rato.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Los padres piensan decirle que la tía se fue de viaje. ¿Qué les aconsejas?",
                opciones: [
                  { texto: "Que le digan la verdad con palabras sencillas: murió y no volverá.", bien: true, explica: "Los niños necesitan la verdad con palabras sencillas: murió y ya no va a volver." },
                  { texto: "Que está bien, porque a su edad todavía es mejor no decirle la verdad.", explica: "Los niños sienten la pérdida, y necesitan que alguien les explique lo que pasa." },
                  { texto: "Que mejor le digan que se quedó dormida, porque eso lo entiende más.", explica: "No se le dice que se durmió, porque puede tenerle miedo a dormir." },
                ],
                apoyo: "No decirle que se durmió o que se fue de viaje, porque puede tenerle miedo a dormir o esperar que regrese",
                explica: "Si le dicen que se fue de viaje, puede esperar que regrese.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya se lo dijeron, pero Emiliano pregunta una y otra vez cuándo vuelve su tía. ¿Qué les dices a los padres?",
                opciones: [
                  { texto: "Que a su edad es común, y que le respondan con calma cada vez.", bien: true, explica: "Hasta los cinco años no entienden que la muerte es para siempre, y preguntan una y otra vez cuándo vuelve." },
                  { texto: "Que lo regañen, para que entienda de una vez que no va a volver.", explica: "Ayuda dejar que pregunte, aunque pregunte lo mismo muchas veces, y responder con calma." },
                  { texto: "Que le digan que sí va a volver, para que deje de preguntar.", explica: "Al niño se le dice la verdad: murió y ya no va a volver." },
                ],
                apoyo: "Dejar que pregunte, aunque pregunte lo mismo muchas veces, y responder con calma",
                explica: "A su edad, preguntar una y otra vez cuándo vuelve es común: se le responde con calma.",
              },
              {
                tipo: "situacion",
                pregunta: "Los padres no saben si llevarlo al funeral. ¿Qué les recomiendas?",
                opciones: [
                  { texto: "Invitarlo, si quiere ir, y explicarle antes lo que va a ver.", bien: true, explica: "Ayuda invitarlo al funeral si quiere ir, explicándole antes lo que va a ver." },
                  { texto: "Llevarlo aunque no quiera ir, para que se despida de su tía Rosario.", explica: "Se le invita al funeral si quiere ir." },
                  { texto: "Dejarlo en casa sin decirle nada del funeral, para que no sufra.", explica: "A veces los adultos apartan a los niños para que no sufran, pero los niños sienten la pérdida." },
                ],
                apoyo: "Invitarlo al funeral si quiere ir, explicándole antes lo que va a ver",
                explica: "Se le invita al funeral si quiere ir, y antes se le explica lo que va a ver.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, hablar de la esperanza con sencillez: el abuelo amaba a Jesús, y Jesús prometió que los que creen en él vivirán",
                clave: {
                  id: "pr-familia-consejeria-3-4-a4-2",
                  tipo: "corta",
                  pregunta: "¿Cómo le hablarán sus padres a Emiliano de la esperanza, y cómo responderán a sus preguntas?",
                  ideas: [
                    { id: "esperanza", peso: 50, texto: "Con sencillez: la tía Rosario amaba a Jesús, y Jesús prometió que los que creen en él vivirán.", formas: ["amaba a jesus", "jesus prometio", "los que creen", "creen en (el|jesus)", "viviran", "vivira", "con sencillez", "sencill*"] },
                    { id: "verdad", peso: 50, texto: "Con calma y con la verdad, sin dar más detalles de los que pide.", formas: ["con la verdad", "la verdad", "verdad*", "con calma", "sin mas detalles", "detalles", "lo que pide"] },
                  ],
                  modelo: "Le dirán con sencillez que la tía Rosario amaba a Jesús, y que Jesús prometió que los que creen en él vivirán. Y responderán sus preguntas con calma y con la verdad, sin dar más detalles de los que pide.",
                },
              },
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
            consigna: "¿Ayuda a un niño en duelo o no lo ayuda? Lleva cada frase a su grupo.",
            grupos: ["Ayuda al niño en duelo", "No ayuda al niño en duelo"],
            frases: [
              { texto: "Mantener la escuela, las comidas y la hora de dormir", grupo: 0 },
              { texto: "Avisar a sus maestros lo que pasó", grupo: 0 },
              { texto: "Dejar que pregunte, aunque sea lo mismo muchas veces", grupo: 0 },
              { texto: "Estar atentos a los cambios en su conducta", grupo: 0 },
              { texto: "Cambiarle todos los horarios para que se distraiga", grupo: 1 },
              { texto: "Pedirle que no pregunte más por el que murió", grupo: 1 },
              { texto: "Apartarlo de todo para que no sufra", grupo: 1 },
              { texto: "Llevarlo al funeral aunque no quiera ir", grupo: 1 },
            ],
            apoyo: "Ayuda dejarlos preguntar, invitarlos al funeral si quieren, mantener la rutina y estar atentos a las señales de que necesitan más ayuda",
            explica: "Ayuda mantener la rutina, avisar a sus maestros, dejar que pregunte y estar atentos a su conducta; no ayuda cambiarle la rutina, callar sus preguntas, apartarlo de todo ni llevarlo al funeral si no quiere ir.",
          },
          {
            consigna: "¿Es una reacción normal del niño o una señal de que hace falta un profesional? Lleva cada frase a su grupo.",
            grupos: ["Una reacción normal del niño", "Hace falta un profesional de niños"],
            frases: [
              { texto: "Llora o se queda callado al saber la noticia", grupo: 0 },
              { texto: "Pide ir a jugar después de oír la noticia", grupo: 0 },
              { texto: "Pregunta muchas veces cuándo vuelve el que murió", grupo: 0 },
              { texto: "Después de un tiempo, no puede ir a la escuela", grupo: 1 },
              { texto: "Después de un tiempo, tiene miedo todo el tiempo", grupo: 1 },
              { texto: "Se lastima o habla de morirse", grupo: 1 },
            ],
            apoyo: "sus padres deben buscar a un profesional que atienda a niños",
            explica: "Llorar, callarse, pedir jugar o preguntar muchas veces es normal; pero si después de un tiempo no puede ir a la escuela, tiene miedo todo el tiempo, no duerme, se lastima o habla de morirse, sus padres deben buscar a un profesional que atienda a niños.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una maestra de la escuela dominical te dice: Quiero hablar con Joaquín, que perdió a su papá. Lo voy a llevar a mi salón, a solas y con la puerta cerrada, para que me cuente.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que hable con él con otro adulto presente o en un lugar visible.", bien: true, explica: "Así se protege al niño, y Joaquín igual tiene un adulto que lo escuche." },
              { texto: "Que está bien, porque a solas Joaquín le va a contar mucho más cosas.", explica: "Nadie habla a solas con un niño en un lugar cerrado." },
              { texto: "Que mejor no le hable del tema, para que no sufra más de la cuenta.", explica: "Los niños sienten la pérdida, y necesitan que alguien les explique lo que pasa y los acompañe." },
              { texto: "Que lo lleve a su casa, donde van a estar más tranquilos los dos.", explica: "Siempre con otro adulto presente o en un lugar visible." },
            ],
            apoyo: "Y nadie habla a solas con un niño en un lugar cerrado: siempre con otro adulto presente o en un lugar visible",
            explica: "Los niños necesitan que alguien los escuche y los acompañe, pero nadie habla a solas con un niño en un lugar cerrado.",
          },
          {
            caso: "La mamá de Camila te dice: Desde que murió su abuelita, Camila no quiere ir a la escuela. ¿La dejo en casa unas semanas, hasta que se le pase?",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que mantenga su rutina, también la escuela, y avise a sus maestros.", bien: true, explica: "Ayuda mantener la rutina y avisar a sus maestros, y estar atentos a los cambios en su conducta." },
              { texto: "Que sí, que la deje en casa hasta que ya no la vea triste.", explica: "Ayuda mantener la rutina: la escuela, las comidas y la hora de dormir." },
              { texto: "Que la cambie de escuela, para que empiece de nuevo y sin recuerdos.", explica: "Lo que ayuda es mantener la rutina y avisar a sus maestros." },
              { texto: "Que la mande a la escuela, pero que no le hable a nadie de lo que pasó.", explica: "Ayuda avisar a sus maestros y estar atentos a los cambios en su conducta." },
            ],
            apoyo: "Mantener la rutina: la escuela, las comidas y la hora de dormir",
            explica: "Ayuda mantener la rutina y avisar a sus maestros. Si después de un tiempo no puede ir a la escuela, sus padres deben buscar a un profesional que atienda a niños.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Hasta los cinco años, más o menos: no entienden que la muerte es para siempre; preguntan una y otra vez cuándo vuelve, y pueden portarse como si fueran más pequeños",
            ref: "Marcos 10:14",
            clave: {
              id: "pr-familia-consejeria-3-4-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo viven el duelo los niños de hasta cinco años, y los de seis a nueve?",
              ideas: [
                { id: "cinco", peso: 50, texto: "Hasta los cinco años no entienden que la muerte es para siempre: preguntan una y otra vez cuándo vuelve.", formas: ["no entienden", "no comprenden", "cuando vuelve", "cuando va a volver", "una y otra vez", "mas pequenos", "como si fueran", "cuando regresa"] },
                { id: "seis", peso: 50, texto: "De los seis a los nueve empiezan a entender que es para siempre, y pueden tener miedo de que mueran otros o culparse.", formas: ["empiez* entend*", "empiez* comprend*", "miedo de que", "mueran otros", "otros (mueran|muera)", "culpar*", "culpa"] },
              ],
              modelo: "Hasta los cinco años no entienden que la muerte es para siempre: preguntan una y otra vez cuándo vuelve. De los seis a los nueve empiezan a entender que es para siempre, y pueden tener miedo de que mueran otros o culparse.",
            },
          },
          {
            apoyo: "De los diez a los doce años: entienden la muerte casi como un adulto, pero a veces esconden lo que sienten para no preocupar a los demás",
            ref: "Isaías 66:13",
            clave: {
              id: "pr-familia-consejeria-3-4-a7-2",
              tipo: "corta",
              pregunta: "¿Cómo viven el duelo los niños de diez a doce años, y los adolescentes?",
              ideas: [
                { id: "diez", peso: 50, texto: "Entienden la muerte casi como un adulto, pero a veces esconden lo que sienten para no preocupar a los demás.", formas: ["casi como", "escond*", "no preocupar", "para no preocupar", "ocult*", "se guardan", "callan lo que sienten"] },
                { id: "adolescentes", peso: 50, texto: "Sienten como adultos, pero lo viven a su manera: con enojo, con silencio o apoyándose en sus amigos.", formas: ["a su manera", "enojo", "enojad*", "silencio", "callad*", "amigos", "apoy* amigos"] },
              ],
              modelo: "De los diez a los doce años entienden la muerte casi como un adulto, pero a veces esconden lo que sienten para no preocupar a los demás. Los adolescentes sienten como adultos, pero lo viven a su manera: con enojo, con silencio o con sus amigos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Las crisis y la primera ayuda psicológica
    "familia-consejeria-3-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué es una crisis, según la lección?", reverso: "Un golpe que supera, por un tiempo, las fuerzas con que uno suele salir adelante.", apoyo: "Una crisis es un golpe que supera, por un tiempo, las fuerzas con que la persona suele salir adelante" },
              { frente: "¿Qué es normal sentir en una crisis?", reverso: "Miedo, confusión, llanto o enojo, o no poder dormir.", apoyo: "Es normal sentir miedo, confusión, llanto o enojo, o no poder dormir" },
              { frente: "¿Cómo se recupera la mayoría de las personas de una crisis?", reverso: "Con el tiempo y con el apoyo de los suyos.", apoyo: "La mayoría de las personas se recupera con el tiempo y con el apoyo de los suyos" },
              { frente: "¿Qué promete Dios a los que pasan por la tormenta?", reverso: "Que no pasarán solos.", apoyo: "Dios no promete que no pasaremos por la tormenta, sino que no pasaremos solos" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuánto tarda un huracán o una inundación en cambiar una comunidad?", reverso: "Una hora puede bastar.", apoyo: "Un huracán, una inundación, un incendio, un tiroteo o un accidente pueden cambiar una comunidad en una hora" },
              { frente: "¿Cuándo puede ser un refugio la iglesia en esos momentos?", reverso: "Si sabe cómo ayudar sin hacer más daño.", apoyo: "En esos momentos la iglesia puede ser un refugio, si sabe cómo ayudar sin hacer más daño" },
              { frente: "¿Qué le dijo el ángel a Elías, agotado y con miedo?", reverso: "«Levántate, come», y no le dio primero un sermón.", apoyo: "el ángel no le dio primero un sermón: le dijo «Levántate, come»" },
              { frente: "¿Qué recuerda la tempestad en el mar a quien vive una crisis?", reverso: "Que el miedo es normal, y Jesús está en la barca.", apoyo: "En la crisis el miedo es normal, y Jesús está en la barca" },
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
            consigna: "Completa qué es una crisis.",
            texto: "Una crisis es un [[golpe]] que supera, por un [[tiempo]], las [[fuerzas]] con que la persona suele salir adelante.",
            distractores: ["premio", "segundo", "quejas"],
            errores: {
              premio: "Una crisis es un golpe, como un huracán, un incendio o un accidente.",
              segundo: "La crisis supera las fuerzas de la persona por un tiempo, y la mayoría se recupera con el tiempo y el apoyo de los suyos.",
              quejas: "Lo que la crisis supera son las fuerzas con que la persona suele salir adelante.",
            },
            apoyo: "Una crisis es un golpe que supera, por un tiempo, las fuerzas con que la persona suele salir adelante",
            explica: "Una crisis supera, por un tiempo, las fuerzas de la persona; la mayoría se recupera con el tiempo y con el apoyo de los suyos, y la iglesia ayuda a que no estén solas.",
          },
          {
            consigna: "Completa cómo suele reaccionar la gente en una crisis.",
            texto: "Es normal sentir [[miedo]], [[confusión]], llanto o enojo, y la mayoría de las personas se [[recupera]] con el apoyo de los suyos.",
            distractores: ["orgullo", "alegría", "hunde"],
            errores: {
              orgullo: "En una crisis es normal sentir miedo: en la tempestad, también los discípulos tuvieron miedo.",
              "alegría": "Es normal sentir miedo, confusión, llanto o enojo, o no poder dormir.",
              hunde: "La mayoría de las personas se recupera con el tiempo y con el apoyo de los suyos.",
            },
            apoyo: "Es normal sentir miedo, confusión, llanto o enojo, o no poder dormir",
            ref: "Marcos 4:38-39",
            explica: "En la crisis el miedo es normal, y Jesús está en la barca. La mayoría se recupera con el tiempo y con el apoyo de los suyos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Qué principio de la primera ayuda psicológica es cada acción: observar, escuchar o conectar? Lleva cada frase a su grupo.",
            grupos: ["Observar", "Escuchar", "Conectar"],
            frases: [
              { texto: "Ver si el lugar es seguro", grupo: 0 },
              { texto: "Fijarse en quién necesita ayuda urgente", grupo: 0 },
              { texto: "Notar quién está muy angustiado", grupo: 0 },
              { texto: "Acercarse con respeto y preguntar qué necesita", grupo: 1 },
              { texto: "Oír sin presionar a nadie a contar lo que vivió", grupo: 1 },
              { texto: "Ayudar a conseguir agua, comida y techo", grupo: 2 },
              { texto: "Ayudar a encontrar a los seres queridos", grupo: 2 },
              { texto: "Llevar a la persona a la ayuda que hace falta", grupo: 2 },
            ],
            apoyo: "La primera ayuda psicológica: observar, escuchar y conectar",
            explica: "Observar es ver si el lugar es seguro, quién necesita ayuda urgente y quién está muy angustiado; escuchar es acercarse con respeto y preguntar qué necesita, sin presionar; y conectar es ayudar con lo básico, con los seres queridos y con la ayuda que hace falta.",
          },
          {
            consigna: "Después de un incendio en el barrio, ¿qué principio aplica cada acción: observar, escuchar o conectar? Lleva cada frase a su grupo.",
            grupos: ["Observar", "Escuchar", "Conectar"],
            frases: [
              { texto: "Antes de acercarte, miras si el lugar ya es seguro", grupo: 0 },
              { texto: "Buscas con la vista a quien necesita ayuda urgente", grupo: 0 },
              { texto: "Le preguntas a una señora qué necesita", grupo: 1 },
              { texto: "Dejas que un vecino hable, sin obligarlo a contar", grupo: 1 },
              { texto: "Te acercas con respeto a un joven que quiere hablar", grupo: 1 },
              { texto: "Ayudas a una familia a encontrar a su abuela", grupo: 2 },
              { texto: "Llevas a una familia a pedir la ayuda oficial", grupo: 2 },
            ],
            apoyo: "Observar: ver si el lugar es seguro, quién necesita ayuda urgente y quién está muy angustiado",
            explica: "Mirar si el lugar es seguro y quién necesita ayuda urgente es observar; preguntar qué necesita y escuchar sin presionar es escuchar; y ayudar a encontrar a los suyos o a llegar a la ayuda es conectar.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven del equipo te dice: En el refugio le voy a pedir a cada familia que me cuente todo lo que vivió en el incendio, para que se desahoguen.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que escuche a quien quiera hablar, sin obligar a nadie a contar.", bien: true, explica: "Sirve escuchar si quiere hablar; hace daño obligarlo a contar lo que vivió." },
              { texto: "Que lo haga, porque contar todo siempre ayuda a sanar más rápido.", explica: "Hace daño obligar a alguien a contar lo que vivió." },
              { texto: "Que no hable con nadie y se dedique solo a repartir la comida.", explica: "Escuchar también es parte de la ayuda: acercarse con respeto y escuchar sin presionar." },
              { texto: "Que les diga a todos que muy pronto todo va a estar bien.", explica: "Sirve decir solo lo que se sabe; hace daño prometer lo que no se puede cumplir." },
            ],
            apoyo: "Sirve: escuchar si quiere hablar. Hace daño: obligarlo a contar lo que vivió",
            explica: "Escuchar es acercarse con respeto, preguntar qué necesita y escuchar sin presionar a nadie a contar lo que vivió.",
          },
          {
            caso: "Una hermana de la iglesia te dice: Les voy a llevar a las familias del refugio cajas con lo que yo creo que necesitan. No les voy a preguntar, para no molestar.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que primero les pregunte qué necesitan, y lleve eso.", bien: true, explica: "Sirve preguntar qué necesita; hace daño suponer y llevar lo que nadie pidió." },
              { texto: "Que lleve lo que ella crea, porque cualquier ayuda sirve.", explica: "Hace daño suponer y llevar lo que nadie pidió." },
              { texto: "Que vaya sola esa noche a la zona inundada a repartirlas.", explica: "Hace daño llegar por su cuenta a un lugar peligroso: sirve coordinarse con las autoridades y con los que ayudan." },
              { texto: "Que deje las cajas en la puerta del refugio, sin hablar con nadie.", explica: "Escuchar es acercarse con respeto y preguntar qué necesita." },
            ],
            apoyo: "Sirve: preguntar qué necesita. Hace daño: suponer y llevar lo que nadie pidió",
            explica: "La primera ayuda psicológica empieza por acercarse con respeto y preguntar qué necesita cada uno.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Una inundación sacó de sus casas a varias familias. Ordena la respuesta de la iglesia, del primer paso al último.",
            pasos: [
              "La seguridad: seguir a las autoridades y no entrar en las zonas de peligro",
              "Saber quién está bien: llamar a cada familia y anotar lo que necesita",
              "Lo básico: abrir el templo, si es seguro, con agua, comida y ropa seca",
              "Conectar: ayudar a las familias a pedir la ayuda oficial de emergencia",
              "Seguir después: visitas, limpieza y atención a los que siguen con miedo",
            ],
            apoyo: "Paso 1, la seguridad: seguir las indicaciones de las autoridades y no entrar en las zonas de peligro",
            explica: "Primero la seguridad; después saber quién está bien, cubrir lo básico y conectar con la ayuda oficial; y al final, seguir acompañando semanas después.",
          },
          {
            consigna: "Pasó un huracán por la ciudad. Ordena lo que hace la iglesia, del primer paso al último.",
            pasos: [
              "Esperar las indicaciones de las autoridades antes de salir",
              "Llamar a cada familia de la iglesia para saber si está bien",
              "Abrir el templo, si es seguro, con agua, comida y un lugar para descansar",
              "Ayudar a las familias a pedir la ayuda oficial de emergencia",
              "Visitar semanas después a los que siguen sin poder dormir",
            ],
            apoyo: "Paso 6, seguir después: las visitas, la limpieza de las casas y la atención a los que, semanas después, siguen sin poder dormir o con mucho miedo",
            explica: "La iglesia empieza por la seguridad, sabe quién está bien, cubre lo básico, conecta con la ayuda oficial y sigue acompañando semanas después.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Sirve: coordinarse con las autoridades y con los que ayudan. Hace daño: llegar por su cuenta a un lugar peligroso",
            ref: "Isaías 43:2",
            situacion: "Eres diácono de tu iglesia. Anoche, un incendio dañó un edificio del barrio, y dos familias de la iglesia viven allí.",
            escenas: [
              {
                id: "e1",
                narra: "Unos jóvenes de la iglesia quieren entrar ya al edificio a sacar las cosas de las familias.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Les pides que sigan las indicaciones de las autoridades y no entren.", valor: 2, explica: "La seguridad primero: se siguen las indicaciones de las autoridades y no se entra en las zonas de peligro." },
                  { texto: "Vas con ellos, para ayudar más rápido antes de que llegue la policía.", valor: 0, explica: "Hace daño llegar por su cuenta a un lugar peligroso." },
                  { texto: "Les dices que esperen, pero no averiguas qué dicen las autoridades.", valor: 1, explica: "Esperar está bien, y además la iglesia se coordina con las autoridades y con los que ayudan." },
                ],
              },
              {
                id: "e2",
                narra: "Las familias salieron bien, pero no tienen dónde pasar la noche.",
                pregunta: "¿Qué hace la iglesia?",
                opciones: [
                  { texto: "Abre el templo, si es seguro, con comida, ropa seca y lugar para descansar.", valor: 2, explica: "Lo básico: abrir el templo como centro de ayuda, si es seguro, con agua, comida, ropa seca y un lugar para descansar." },
                  { texto: "Les dice que busquen ayuda en otro lado, porque el templo no es un albergue.", valor: 0, explica: "La iglesia puede ser un refugio, si sabe cómo ayudar sin hacer más daño." },
                  { texto: "Les lleva comida, pero no les ofrece ningún lugar para descansar.", valor: 1, explica: "La comida ayuda, y lo básico también incluye un lugar para descansar." },
                ],
              },
              {
                id: "e3",
                narra: "Un señor que perdió su departamento te dice: ¿Por qué Dios nos castigó así?",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo escuchas con respeto, sin apurarlo, y oras con él si lo pide.", valor: 2, explica: "Sirve escuchar si quiere hablar y orar con quien lo pide." },
                  { texto: "Le respondes que sí, que el desastre fue un castigo de Dios por algo.", valor: 0, explica: "Hace daño decir que el desastre es un castigo de Dios." },
                  { texto: "Le prometes que la iglesia le va a conseguir una casa nueva pronto.", valor: 0, explica: "Hace daño prometer lo que no se puede cumplir: sirve decir solo lo que se sabe." },
                ],
              },
              {
                id: "e4",
                narra: "Ya van tres días, y el equipo de la iglesia está agotado.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Organizas turnos, cuidas que coman y descansen, y conversas con ellos.", valor: 2, explica: "Los que ayudan también se cansan y se afectan: turnos, comida, descanso y una conversación al terminar." },
                  { texto: "Les pides que sigan sin parar, porque las familias los necesitan mucho.", valor: 0, explica: "Los que ayudan también se cansan y se afectan: hay que organizar turnos y cuidar que coman y descansen." },
                  { texto: "Les das un día libre a todos a la vez, aunque nadie quede de turno.", valor: 1, explica: "El descanso es bueno, pero se organiza por turnos para que las familias no queden solas." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 2, saber quién está bien: llamar a cada familia de la iglesia y anotar lo que necesita",
            ref: "Marcos 4:38-39",
            situacion: "Coordinas el equipo de servicio de tu iglesia. Un huracán dejó sin luz y sin agua al barrio, y varias casas quedaron dañadas.",
            escenas: [
              {
                id: "e1",
                narra: "Ya pasó la tormenta, y todavía no sabes nada de las familias de la iglesia.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Llamas a cada familia y anotas lo que necesita.", valor: 2, explica: "Saber quién está bien: llamar a cada familia de la iglesia y anotar lo que necesita." },
                  { texto: "Esperas al domingo para ver quiénes llegan al culto.", valor: 0, explica: "Se llama a cada familia para saber quién está bien y qué necesita." },
                  { texto: "Pones un mensaje en el grupo de la iglesia y esperas respuestas.", valor: 1, explica: "El mensaje ayuda, pero se llama a cada familia y se anota lo que necesita." },
                ],
              },
              {
                id: "e2",
                narra: "Un hermano quiere ir en su camioneta a una zona que las autoridades cerraron, para llevar agua.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que se coordine con las autoridades y no entre en zonas de peligro.", valor: 2, explica: "Sirve coordinarse con las autoridades y con los que ayudan; hace daño llegar por su cuenta a un lugar peligroso." },
                  { texto: "Que vaya ya mismo, porque llevarle agua a la gente es lo más urgente.", valor: 0, explica: "Hace daño llegar por su cuenta a un lugar peligroso." },
                  { texto: "Que espere, aunque nadie averigüe con quién coordinar la ayuda.", valor: 1, explica: "Esperar es más seguro, y además se coordina con las autoridades y con los que ayudan." },
                ],
              },
              {
                id: "e3",
                narra: "En el templo, una familia te dice que perdió sus papeles y no sabe a quién pedir ayuda.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "La ayudas a pedir la ayuda oficial de emergencia que necesita.", valor: 2, explica: "Conectar: ayudar a las familias a pedir la ayuda oficial de emergencia y a llegar a los servicios que necesitan." },
                  { texto: "Le prometes que la iglesia le va a resolver todos sus problemas.", valor: 0, explica: "Hace daño prometer lo que no se puede cumplir." },
                  { texto: "Le das un número de teléfono y sigues con lo que estabas haciendo.", valor: 1, explica: "El número ayuda, pero conectar es acompañarla hasta la ayuda que hace falta." },
                ],
              },
              {
                id: "e4",
                narra: "Un mes después, una hermana te cuenta que su hijo todavía no duerme y tiene mucho miedo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo visitas y ayudas a la familia a llegar a la ayuda que necesita.", valor: 2, explica: "Seguir después: las visitas y la atención a los que, semanas después, siguen sin poder dormir o con mucho miedo." },
                  { texto: "Le dices que ya pasó un mes entero y que el niño tiene que olvidarlo.", valor: 0, explica: "La iglesia sigue después, con las visitas y la atención a los que siguen con mucho miedo." },
                  { texto: "Oras por él desde lejos, pero no vas a visitarlos.", valor: 1, explica: "Orar es bueno, y la iglesia también sigue después con las visitas." },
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
            apoyo: "la iglesia ayuda con los principios de la primera ayuda psicológica de la OMS: observar, escuchar y conectar",
            ref: "1 Reyes 19:5-7",
            clave: {
              id: "pr-familia-consejeria-3-5-a7-1",
              tipo: "corta",
              pregunta: "¿Qué se hace en cada principio de la primera ayuda psicológica: observar, escuchar y conectar?",
              ideas: [
                { id: "observar", peso: 34, texto: "Observar: ver si el lugar es seguro, quién necesita ayuda urgente y quién está muy angustiado.", formas: ["lugar (es|esta) seguro", "lugar seguro", "si es seguro", "ayuda urgente", "angustiad*", "quien necesita"] },
                { id: "escuchar", peso: 33, texto: "Escuchar: acercarse con respeto, preguntar qué necesita y no presionar a nadie a contar lo que vivió.", formas: ["con respeto", "pregunt* que necesita", "pregunt* necesita", "sin presionar", "no presionar", "sin obligar", "no obligar"] },
                { id: "conectar", peso: 33, texto: "Conectar: ayudar con lo básico, como el agua, la comida y el techo, a encontrar a los seres queridos y a llegar a la ayuda.", formas: ["lo basico", "agua", "comida", "techo", "seres queridos", "sus familiares", "llegar a la ayuda", "ayuda que hace falta"] },
              ],
              modelo: "Observar es ver si el lugar es seguro, quién necesita ayuda urgente y quién está muy angustiado. Escuchar es acercarse con respeto, preguntar qué necesita y no presionar a nadie. Conectar es ayudar con el agua, la comida y el techo, y a llegar a la ayuda que hace falta.",
            },
          },
          {
            apoyo: "En esos momentos la iglesia puede ser un refugio, si sabe cómo ayudar sin hacer más daño",
            ref: "Isaías 43:2",
            clave: {
              id: "pr-familia-consejeria-3-5-a7-2",
              tipo: "corta",
              pregunta: "Un hermano te pregunta qué ayuda sirve y cuál hace daño después de un desastre. ¿Qué le explicas? Da dos o tres ejemplos.",
              ideas: [
                { id: "preguntar", peso: 35, texto: "Sirve preguntar qué necesita, y no suponer ni llevar lo que nadie pidió.", formas: ["pregunt* necesit*", "pregunt* que (necesita|necesitan)", "supon*", "nadie pidio", "lo que (necesita|necesitan)"] },
                { id: "escuchar", peso: 35, texto: "Sirve escuchar si quiere hablar; hace daño obligarlo a contar lo que vivió.", formas: ["escuch*", "obligar*", "presion*", "si quiere hablar", "contar lo que vivio"] },
                { id: "prometer", peso: 30, texto: "Sirve decir solo lo que se sabe y coordinarse con las autoridades; hace daño prometer lo que no se puede cumplir o decir que el desastre es un castigo de Dios.", formas: ["promet*", "lo que se sabe", "autoridades", "coordin*", "castigo", "orar con quien", "lugar peligroso"] },
              ],
              modelo: "Le explico que sirve preguntar qué necesita la gente, y no suponer. Sirve escuchar si alguien quiere hablar, pero hace daño obligarlo a contar lo que vivió. Y hace daño prometer lo que no se puede cumplir o decir que el desastre es un castigo de Dios.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. La esperanza y el cuidado del que consuela
    "familia-consejeria-3-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le dijo Jesús a Marta ante la tumba de Lázaro?", reverso: "«Yo soy la resurrección y la vida».", apoyo: "Jesús le dijo a Marta: «Yo soy la resurrección y la vida; el que cree en mí, aunque esté muerto, vivirá»" },
              { frente: "Si no es un deseo bonito, ¿qué es la esperanza cristiana?", reverso: "Una persona que venció a la muerte.", apoyo: "La esperanza cristiana no es un deseo bonito: es una persona que venció a la muerte" },
              { frente: "¿Con qué promesa termina la Biblia?", reverso: "Dios enjugará toda lágrima, y ya no habrá muerte.", apoyo: "Y la Biblia termina con una promesa" },
              { frente: "¿Por medio de quién nos da Dios la victoria?", reverso: "Por medio de nuestro Señor Jesucristo.", apoyo: "que nos da la victoria por medio de nuestro Señor Jesucristo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo llora el creyente, según la lección?", reverso: "Llora, pero no llora sin esperanza.", apoyo: "El creyente llora, pero no llora sin esperanza" },
              { frente: "¿Qué le pregunta Pablo a la muerte en 1 Corintios 15:55?", reverso: "«¿Dónde está, oh muerte, tu aguijón?».", apoyo: "Pablo canta: «¿Dónde está, oh muerte, tu aguijón? ¿Dónde, oh sepulcro, tu victoria?»" },
              { frente: "¿Qué dos cosas mira esta lección?", reverso: "La esperanza que sostiene y el cuidado del que consuela.", apoyo: "Esta lección mira las dos cosas: la esperanza que sostiene y el cuidado del que consuela" },
              { frente: "¿Para qué es el funeral, según la lección?", reverso: "Para llorar y para anunciar la esperanza.", apoyo: "El funeral, que se estudia en Ordenanzas y ceremonias, es un lugar para llorar y para anunciar la esperanza" },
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
            consigna: "Ante la tumba de Lázaro, ¿qué dice Jesús que pasará con el que cree en él? Toca la palabra que lo dice.",
            texto: "el que cree en mí, aunque esté muerto, [[vivirá]]",
            apoyo: "La esperanza cristiana no es un deseo bonito: es una persona que venció a la muerte",
            ref: "Juan 11:25-26",
            explica: "Jesús le dijo a Marta: «Yo soy la resurrección y la vida; el que cree en mí, aunque esté muerto, vivirá».",
          },
          {
            consigna: "La Biblia termina con una promesa. ¿Qué hará Dios con las lágrimas de los suyos? Toca las palabras que lo dicen.",
            texto: "[[Enjugará Dios toda lágrima]] de los ojos de ellos; y ya no habrá muerte, ni habrá más llanto, ni clamor, ni dolor",
            apoyo: "Y la Biblia termina con una promesa",
            ref: "Apocalipsis 21:4",
            explica: "«Enjugará Dios toda lágrima de los ojos de ellos; y ya no habrá muerte, ni habrá más llanto, ni clamor, ni dolor».",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Así se comparte la esperanza o así no? Lleva cada frase a su grupo.",
            grupos: ["Así se comparte la esperanza", "Así no se comparte la esperanza"],
            frases: [
              { texto: "Llorar con la familia antes de hablar", grupo: 0 },
              { texto: "Ofrecer la esperanza, sin imponerla", grupo: 0 },
              { texto: "Hablar con sencillez de la resurrección", grupo: 0 },
              { texto: "Consolar a la familia, sin juzgar si el que murió creía", grupo: 0 },
              { texto: "Usar la esperanza para callar la tristeza", grupo: 1 },
              { texto: "Contar detalles del cielo que la Biblia no dice", grupo: 1 },
              { texto: "Hablar de la resurrección antes de dejar llorar", grupo: 1 },
              { texto: "Juzgar si el que murió creía, sin saberlo", grupo: 1 },
            ],
            apoyo: "La esperanza se comparte después del llanto, con sencillez y sin juzgar",
            explica: "Primero el llanto y después las palabras; la esperanza se ofrece, no se impone, y se habla con sencillez, sin inventar detalles ni juzgar.",
          },
          {
            consigna: "En el funeral de doña Consuelo, ¿así se comparte la esperanza o así no? Lleva cada frase a su grupo.",
            grupos: ["Así se comparte la esperanza", "Así no se comparte la esperanza"],
            frases: [
              { texto: "El predicador llora con la familia antes de hablar", grupo: 0 },
              { texto: "Se deja llorar, y también se anuncia la esperanza", grupo: 0 },
              { texto: "Se habla con sencillez de la resurrección y del cielo", grupo: 0 },
              { texto: "Se le pide a la familia que no llore, porque hay esperanza", grupo: 1 },
              { texto: "Se describe cómo es el cielo con detalles inventados", grupo: 1 },
              { texto: "Se habla tanto que nadie tiene tiempo de llorar", grupo: 1 },
            ],
            apoyo: "El funeral, que se estudia en Ordenanzas y ceremonias, es un lugar para llorar y para anunciar la esperanza",
            explica: "El funeral es un lugar para llorar y para anunciar la esperanza: la esperanza no se usa para callar la tristeza, y se habla con sencillez, sin inventar detalles.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana del equipo te dice: Mañana, en el velorio, les voy a describir a los hijos de don Álvaro cómo es el cielo, con todo detalle, para que dejen de llorar.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que primero llore con ellos y les hable con sencillez del cielo.", bien: true, explica: "Primero el llanto y después las palabras, y se habla con sencillez, sin inventar detalles que la Biblia no dice." },
              { texto: "Que lo haga, porque así la tristeza se les pasa mucho más rápido.", explica: "La esperanza se ofrece, no se impone: no se usa para callar la tristeza." },
              { texto: "Que mejor no hable de la esperanza en un velorio, porque es muy triste.", explica: "El funeral es un lugar para llorar y para anunciar la esperanza." },
              { texto: "Que les pida que sonrían, porque hay que celebrar la resurrección.", explica: "Primero el llanto y después las palabras: Jesús lloró antes de resucitar a Lázaro." },
            ],
            apoyo: "Se habla con sencillez de la resurrección y del cielo, sin inventar detalles que la Biblia no dice",
            explica: "La esperanza se comparte después del llanto, con sencillez y sin inventar detalles que la Biblia no dice.",
          },
          {
            caso: "Un joven del equipo te dice: No sé si el señor que murió creía en Dios. ¿Qué le digo a su familia en el funeral?",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que no juzgue: que consuele a la familia y confíe en Dios.", bien: true, explica: "Cuando no se sabe si el que murió creía, no se juzga: se consuela a la familia y se confía en Dios, que es justo y misericordioso." },
              { texto: "Que les diga lo que él piensa que pasó con el señor al morir.", explica: "Cuando no se sabe si el que murió creía, no se juzga." },
              { texto: "Que no les hable de la esperanza, porque no se sabe si creía.", explica: "El funeral es un lugar para llorar y para anunciar la esperanza." },
              { texto: "Que mejor no vaya al funeral, para no tener que decir nada.", explica: "Estar con la familia es parte del consuelo: se la consuela y se confía en Dios." },
            ],
            apoyo: "Cuando no se sabe si el que murió creía, no se juzga: se consuela a la familia y se confía en Dios, que es justo y misericordioso",
            explica: "No se juzga: se consuela a la familia y se confía en Dios, que es justo y misericordioso.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo se cansa por dentro el que acompaña a muchos que sufren.",
            texto: "El que acompaña a muchos que sufren puede cansarse por dentro: se vuelve [[irritable]], duerme [[mal]] y deja de sentir [[compasión]].",
            distractores: ["paciente", "bien", "cansancio"],
            errores: {
              paciente: "El que se cansa por dentro se vuelve irritable.",
              bien: "Una de las señales es que duerme mal.",
              cansancio: "Una de las señales es que deja de sentir compasión: por eso se llama fatiga por compasión.",
            },
            apoyo: "El que acompaña a muchos que sufren puede cansarse por dentro: se vuelve irritable, duerme mal, siente que nada de lo que hace sirve o deja de sentir compasión",
            explica: "Se llama fatiga por compasión, y se previene a tiempo.",
          },
          {
            consigna: "Completa qué necesita un equipo de consuelo para durar.",
            texto: "Un equipo que va de dos en dos, con [[límites]], [[oración]] y [[descanso]], puede consolar por mucho tiempo.",
            distractores: ["prisas", "chismes", "desvelos"],
            errores: {
              prisas: "Cada uno acompaña a pocas familias a la vez: el equipo tiene límites.",
              chismes: "El equipo se reúne al mes para orar, contar lo que viven y aprender juntos.",
              desvelos: "El equipo necesita descanso, sobre todo después de un caso muy duro.",
            },
            apoyo: "Un equipo que va de dos en dos, con límites, oración y descanso, puede consolar por mucho tiempo",
            ref: "Marcos 6:31",
            explica: "Jesús llevó a sus discípulos a descansar: un consolador agotado no puede consolar.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Un equipo que va de dos en dos, con límites, oración y descanso, puede consolar por mucho tiempo",
            ref: "Éxodo 18:17-18",
            titulo: "La hermana Irma está agotada",
            relato: [
              "Eres el pastor de una iglesia que formó un equipo de consuelo de seis hermanos. Este año murieron varios hermanos, y el equipo acompaña a muchas familias.",
              "La hermana Irma visita sola a cuatro familias cada semana. Desde hace días está irritable, duerme mal y te dice que siente que nada de lo que hace sirve.",
              "Quieres armar un plan para cuidar al equipo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le está pasando a la hermana Irma?",
                opciones: [
                  { texto: "Puede ser fatiga por compasión: se está cansando por dentro.", bien: true, explica: "Se vuelve irritable, duerme mal y siente que nada de lo que hace sirve: se llama fatiga por compasión." },
                  { texto: "Le falta fe, porque una sierva fiel de verdad nunca se cansa de servir.", explica: "El que acompaña a muchos que sufren también se cansa." },
                  { texto: "Es egoísmo: está pensando más en ella que en las familias.", explica: "Cuidarse no es egoísmo: un consolador agotado no puede consolar." },
                ],
                apoyo: "Se llama fatiga por compasión, y se previene a tiempo",
                explica: "El que acompaña a muchos que sufren puede cansarse por dentro, y eso se previene a tiempo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo organizas las visitas del equipo?",
                opciones: [
                  { texto: "De dos en dos, repartiendo los casos entre todos.", bien: true, explica: "Paso 1: nadie va solo; las visitas se hacen de dos en dos, y los casos se reparten." },
                  { texto: "Que cada uno vaya solo, para llegar a más familias.", explica: "Nadie va solo: las visitas se hacen de dos en dos." },
                  { texto: "Que las haga quien tenga más tiempo, aunque vaya solo.", explica: "Los casos se reparten, y nadie va solo." },
                ],
                apoyo: "Paso 1, nadie va solo: las visitas se hacen de dos en dos, y los casos se reparten",
                explica: "Como le dijo a Moisés su suegro, nadie puede hacerlo solo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cuántas familias acompaña cada hermano?",
                opciones: [
                  { texto: "Pocas a la vez: cada uno tiene un límite.", bien: true, explica: "Paso 2: un límite. Cada uno acompaña a pocas familias a la vez." },
                  { texto: "Todas las que pueda, porque las familias lo necesitan.", explica: "Cada uno acompaña a pocas familias a la vez: el equipo tiene límites." },
                  { texto: "Las mismas que el pastor, para que sea justo con todos.", explica: "El plan pone un límite: pocas familias a la vez para cada uno." },
                ],
                apoyo: "Paso 2, un límite: cada uno acompaña a pocas familias a la vez",
                explica: "Con límites, el equipo puede consolar por mucho tiempo.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, una reunión al mes para orar, contar lo que viven y aprender juntos",
                clave: {
                  id: "pr-familia-consejeria-3-6-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué más pondrás en el plan para cuidar al equipo de consuelo? Menciona tres cosas.",
                  ideas: [
                    { id: "reunion", peso: 34, texto: "Una reunión al mes para orar, contar lo que viven y aprender juntos.", formas: ["reunion*", "cada mes", "al mes", "aprender juntos", "contar lo que viven"] },
                    { id: "descanso", peso: 33, texto: "El descanso: un tiempo libre cada cierto tiempo, sobre todo después de un caso muy duro.", formas: ["descans*", "tiempo libre", "caso duro", "dias libres"] },
                    { id: "dios", peso: 33, texto: "Su propia vida con Dios: la oración, la Palabra y el día de reposo.", formas: ["vida con dios", "la palabra", "dia de reposo", "reposo", "biblia", "tiempo con dios", "oracion personal"] },
                  ],
                  modelo: "Pondré una reunión al mes para orar, contar lo que viven y aprender juntos. Daré a cada uno un tiempo libre, sobre todo después de un caso muy duro. Y cuidaré su propia vida con Dios: la oración, la Palabra y el día de reposo.",
                },
              },
            ],
          },
          {
            apoyo: "Cuidarte no es egoísmo. Jesús se apartaba a orar, y llevó a sus discípulos a descansar. Un consolador agotado no puede consolar",
            ref: "Marcos 6:31",
            titulo: "Después de un año difícil",
            relato: [
              "Coordinas el equipo de consuelo de tu iglesia. Este año acompañaron a muchas familias, y el mes pasado, a la familia de un joven que murió en un accidente.",
              "Don Félix, del equipo, ya no siente nada cuando visita a las familias y casi no ora. La hermana Nora te dice: Yo puedo con todo; no necesito descansar.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Don Félix dejó de sentir compasión. ¿Qué haces?",
                opciones: [
                  { texto: "Conversas con él y lo ayudas a descansar o a buscar ayuda.", bien: true, explica: "Paso 5: si alguien se ve agotado, el pastor conversa con él y lo ayuda a descansar o a buscar ayuda." },
                  { texto: "Le pides que se esfuerce más, porque el equipo lo necesita.", explica: "Dejar de sentir compasión es una señal de la fatiga por compasión: se lo ayuda a descansar." },
                  { texto: "Lo sacas del equipo sin decirle nada, para que no estorbe.", explica: "Se está atento a las señales, y se conversa con él." },
                ],
                apoyo: "Paso 5, atención a las señales: si alguien se ve agotado, el pastor conversa con él y lo ayuda a descansar o a buscar ayuda",
                explica: "Dejar de sentir compasión es una de las señales de la fatiga por compasión.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes a la hermana Nora?",
                opciones: [
                  { texto: "Que cuidarse no es egoísmo: Jesús llevó a sus discípulos a descansar.", bien: true, explica: "Cuidarte no es egoísmo: Jesús se apartaba a orar, y llevó a sus discípulos a descansar." },
                  { texto: "Que tiene razón: quien consuela de verdad nunca necesita descansar ni parar.", explica: "El que acompaña a muchos que sufren también se cansa, y un consolador agotado no puede consolar." },
                  { texto: "Que descanse solo cuando ya no aguante más, al final del año.", explica: "La fatiga por compasión se previene a tiempo." },
                ],
                apoyo: "Cuidarte no es egoísmo. Jesús se apartaba a orar, y llevó a sus discípulos a descansar",
                explica: "Jesús les dijo a sus discípulos cansados: «Venid vosotros aparte a un lugar desierto, y descansad un poco».",
              },
              {
                tipo: "situacion",
                pregunta: "Después de acompañar a la familia del joven, ¿qué le das al equipo?",
                opciones: [
                  { texto: "Un tiempo libre, porque fue un caso muy duro.", bien: true, explica: "Paso 4: el descanso, sobre todo después de un caso muy duro." },
                  { texto: "Más familias, para que no piensen tanto en lo que pasó.", explica: "Después de un caso muy duro, el equipo necesita descanso." },
                  { texto: "Nada: el descanso se da solo una vez, al final del año.", explica: "El descanso se da cada cierto tiempo, sobre todo después de un caso muy duro." },
                ],
                apoyo: "Paso 4, el descanso: un tiempo libre cada cierto tiempo, sobre todo después de un caso muy duro",
                explica: "El descanso se da cada cierto tiempo, y sobre todo después de un caso muy duro.",
              },
              {
                tipo: "explica",
                apoyo: "Moisés atendía solo a todo el pueblo, y su suegro le dijo: «No está bien lo que haces. Desfallecerás del todo», y añadió: «no podrás hacerlo tú solo»",
                clave: {
                  id: "pr-familia-consejeria-3-6-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué le dijo a Moisés su suegro sobre hacerlo todo solo, y qué pasa con un consolador agotado?",
                  ideas: [
                    { id: "solo", peso: 50, texto: "Que desfallecería del todo: no podría hacerlo solo.", formas: ["desfallec*", "no (podras|podra|podria|puede|puedes|pueden|podemos) (hacerlo|hacer)", "nadie puede (hacerlo|hacer)", "no esta bien", "tu solo"] },
                    { id: "agotado", peso: 50, texto: "Que un consolador agotado no puede consolar.", formas: ["no (puede|pueden|podra|podran|podria) consolar", "deja de consolar", "ya no consuela", "no consuela"] },
                  ],
                  modelo: "Le dijo que no estaba bien lo que hacía, que desfallecería del todo y que no podría hacerlo solo. Y un consolador agotado no puede consolar: por eso el que consuela también descansa.",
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
            apoyo: "Jesús es la resurrección y la vida, la muerte ya no tiene la victoria y Dios enjugará toda lágrima",
            ref: "Juan 11:25-26",
            clave: {
              id: "pr-familia-consejeria-3-6-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es la esperanza cristiana ante la muerte? Usa lo que Jesús le dijo a Marta y la promesa con que termina la Biblia.",
              ideas: [
                { id: "persona", peso: 40, texto: "No es un deseo bonito: es una persona que venció a la muerte; Jesús es la resurrección y la vida.", formas: ["resurreccion y la vida", "resurreccion", "una persona", "vencio a la muerte", "vencio la muerte", "no es un deseo", "aunque este muerto", "vivira"] },
                { id: "lagrima", peso: 30, texto: "Dios enjugará toda lágrima, y ya no habrá muerte ni llanto.", formas: ["enjugara", "toda lagrima", "lagrima*", "ya no habra", "no habra (muerte|llanto|dolor|mas)", "secara"] },
                { id: "victoria", peso: 30, texto: "La muerte ya no tiene la victoria: Dios nos la da por medio de Jesucristo.", formas: ["victoria", "aguijon", "vencio"] },
              ],
              modelo: "No es un deseo bonito: es una persona que venció a la muerte. Jesús le dijo a Marta que él es la resurrección y la vida. La muerte ya no tiene la victoria, y la Biblia termina con la promesa de que Dios enjugará toda lágrima.",
            },
          },
          {
            apoyo: "La esperanza cristiana no es un deseo bonito: es una persona que venció a la muerte",
            ref: "Apocalipsis 21:4",
            clave: {
              id: "pr-familia-consejeria-3-6-a7-2",
              tipo: "corta",
              pregunta: "Una vecina que perdió a su madre te pregunta qué esperanza tienen los cristianos ante la muerte. ¿Qué le respondes?",
              ideas: [
                { id: "jesus", peso: 50, texto: "Jesús es la resurrección y la vida: el que cree en él, aunque esté muerto, vivirá.", formas: ["resurreccion", "aunque (este|estes|estemos|esten) muert*", "vivira*", "el que cree", "vencio a la muerte", "una persona"] },
                { id: "promesa", peso: 50, texto: "Dios enjugará toda lágrima, y ya no habrá muerte, ni llanto, ni dolor.", formas: ["enjugara", "toda lagrima", "lagrima*", "ya no habra", "no habra (muerte|llanto|dolor|mas)", "victoria"] },
              ],
              modelo: "Le respondo que nuestra esperanza es Jesús, la resurrección y la vida: el que cree en él, aunque esté muerto, vivirá. Y la Biblia promete que Dios enjugará toda lágrima, y que ya no habrá muerte, ni llanto, ni dolor.",
            },
          },
        ],
      },
    ],
  },
};
