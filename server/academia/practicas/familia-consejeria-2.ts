/**
 * Las prácticas de la materia `familia-consejeria-2` (especialidad). Hechas solo con lo que dice cada lección
 * (server/academia/contenido/familia-consejeria-2.ts), con la guía de docs/academia-practicas.md.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_FAMILIA_CONSEJERIA_2: PracticasMateria = {
  materia: "familia-consejeria-2",
  mision: {
    titulo: "Un año acompañando a las familias de tu iglesia",
    intro: "Tu pastor te pidió servir como consejero de las familias de la iglesia durante este año. Llegarán padres cansados, adolescentes que discuten con sus padres, hijos adultos que se alejaron, familias ensambladas, madres y padres que crían solos, familias golpeadas por una crisis y hermanos que no se hablan desde hace años. Vas a acompañar a cada una como enseña esta materia: mirar a la familia entera sin buscar culpables, criar con amor y con límites, mediar con paciencia, organizar el apoyo de la iglesia, buscar una ayuda segura y preparar el camino de la reconciliación sin poner en peligro a nadie. Repasa las seis lecciones para tener listo cada paso.",
    cierre: "Ya sabes acompañar a una familia con la Palabra y con prudencia: mirar a la familia entera, escuchar a cada uno y nombrar lo bueno; ayudar a criar con amor y con límites, sabiendo que la disciplina nunca es maltrato y que el maltrato de un niño se reporta; mediar entre padres e hijos; unir con paciencia a una familia ensamblada y sostener a los que crían solos; estar presente en la crisis con una ayuda segura; y preparar el perdón y la reconciliación sin obligar a nadie y sin volver al peligro. Dios quiere volver el corazón de los padres hacia los hijos, y el de los hijos hacia los padres.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La familia según Dios y el consejero familiar
    "familia-consejeria-2-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿De quién es idea la familia, y quién puede sostenerla?", reverso: "Es idea de Dios, y solo él puede sostenerla.", apoyo: "La familia es idea de Dios, y solo él puede sostenerla" },
              { frente: "¿Qué tarea puso Dios en la familia?", reverso: "La tarea de pasar la fe a los hijos.", apoyo: "Dios puso en la familia la tarea de pasar la fe a los hijos" },
              { frente: "¿Dónde se aprende la fe, según la lección?", reverso: "En la vida diaria de la casa, no solo en el templo.", apoyo: "La fe se aprende en la vida diaria de la casa, no solo en el templo" },
              { frente: "¿Cuál es la base de una familia sana?", reverso: "La sabiduría de Dios.", apoyo: "La sabiduría de Dios es la base de una familia sana" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué decisión tomó Josué por su familia?", reverso: "Que él y su casa servirían a Jehová.", apoyo: "Josué tomó una decisión por su familia: «pero yo y mi casa serviremos a Jehová»" },
              { frente: "En una familia, ¿a quiénes afecta lo que le pasa a uno?", reverso: "A todos: lo que le pasa a uno les pasa a todos.", apoyo: "Pero en una familia lo que le pasa a uno les pasa a todos" },
              { frente: "En lugar de buscar a un culpable, ¿qué hace el consejero?", reverso: "Mira a la familia entera.", apoyo: "el consejero no busca a un culpable, sino que mira a la familia entera" },
              { frente: "Cuando el problema de una familia te supera, ¿a quién la derivas?", reverso: "A un terapeuta matrimonial y familiar con licencia.", apoyo: "Cuando el problema te supera, deriva a un terapeuta matrimonial y familiar con licencia" },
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
            consigna: "Según Proverbios 24:3, ¿con qué se edifica la casa y con qué se afirma? Toca las palabras que lo dicen.",
            texto: "Con [[sabiduría]] se edificará la casa, Y con [[prudencia]] se afirmará",
            apoyo: "La sabiduría de Dios es la base de una familia sana",
            ref: "Proverbios 24:3-4",
            explica: "El sabio lo dice así: «Con sabiduría se edificará la casa, Y con prudencia se afirmará». La sabiduría de Dios es la base de una familia sana.",
          },
          {
            consigna: "Dios puso en la familia la tarea de pasar la fe a los hijos. ¿Dónde se habla con ellos de sus palabras? Toca las palabras que lo dicen.",
            texto: "y las repetirás a tus hijos, y hablarás de ellas [[estando en tu casa]], y [[andando por el camino]]",
            apoyo: "La fe se aprende en la vida diaria de la casa, no solo en el templo",
            ref: "Deuteronomio 6:6-7",
            explica: "Se habla de ellas «estando en tu casa, y andando por el camino»: la fe se aprende en la vida diaria de la casa, no solo en el templo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿El consejero mira solo a una persona o mira a la familia entera? Lleva cada frase a su grupo.",
            grupos: ["Mira solo a una persona", "Mira a la familia entera"],
            frases: [
              { texto: "Busca al culpable de lo que pasa", grupo: 0 },
              { texto: "Corrige solo al que da problemas", grupo: 0 },
              { texto: "Escucha a uno solo", grupo: 0 },
              { texto: "Logra un cambio que dura poco", grupo: 0 },
              { texto: "Busca entender lo que les pasa a todos", grupo: 1 },
              { texto: "Pide que cada uno cambie su parte", grupo: 1 },
              { texto: "Escucha a cada uno", grupo: 1 },
              { texto: "Logra un cambio que dura más, porque cambia la casa", grupo: 1 },
            ],
            apoyo: "Mirar a una persona: se busca al culpable. Mirar a la familia: se busca entender lo que les pasa a todos",
            explica: "Mirar a una persona es buscar al culpable, corregir solo al que da problemas y escuchar a uno. Mirar a la familia es entender lo que les pasa a todos, que cada uno cambie su parte y escuchar a cada uno: así el cambio dura más, porque cambia la casa.",
          },
          {
            consigna: "La familia Ortiz pide ayuda por su hijo, que se rebeló. ¿Qué hace un consejero que mira solo al hijo, y qué hace uno que mira a la familia entera? Lleva cada frase a su grupo.",
            grupos: ["Mira solo al hijo", "Mira a la familia entera"],
            frases: [
              { texto: "Decide que el hijo es el culpable de todo", grupo: 0 },
              { texto: "Corrige solo al hijo que da problemas", grupo: 0 },
              { texto: "Escucha solo a uno de la familia", grupo: 0 },
              { texto: "Pregunta qué dolor de la casa puede estar mostrando el hijo", grupo: 1 },
              { texto: "Busca si hay un conflicto entre los padres", grupo: 1 },
              { texto: "Ayuda a que cada uno cambie lo que le toca", grupo: 1 },
              { texto: "Escucha a cada uno de los que viven en la casa", grupo: 1 },
            ],
            apoyo: "Cuando un hijo se mete en problemas, a veces está mostrando el dolor de toda la casa",
            explica: "Cuando un hijo se mete en problemas, a veces está mostrando el dolor de toda la casa: un conflicto entre los padres, una pérdida que nadie ha llorado o una presión de la que nadie habla. Por eso el consejero no busca a un culpable: escucha a cada uno, y cada uno cambia su parte.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada cosa que mira el consejero en una familia con el ejemplo que da la lección.",
            pares: [
              ["Quién vive en la casa y quién falta", "Los abuelos, el padre que se fue, el hijo que se casó"],
              ["Cómo se hablan", "Quién habla, quién calla y cómo resuelven los desacuerdos"],
              ["Las reglas que nadie dice", "Que al papá no se le contradice"],
              ["Las heridas del pasado", "Las pérdidas, los secretos, las adicciones o la violencia"],
              ["Lo bueno que tiene la familia", "Su fe, su cariño, sus tradiciones y su fuerza"],
            ],
            apoyo: "Las reglas que nadie dice, como que de cierto tema no se habla o que al papá no se le contradice",
            explica: "El consejero mira quién vive en la casa y quién falta, cómo se hablan, las reglas que nadie dice y las heridas del pasado, y también lo bueno que tiene la familia: su fe, su cariño, sus tradiciones y su fuerza para salir adelante.",
          },
          {
            consigna: "Visitas a la familia Ramos. Une cada cosa que notas con lo que mira el consejero.",
            pares: [
              ["La abuela está con ellos y el padre se fue", "Quién vive en la casa y quién falta"],
              ["Cuando no están de acuerdo, terminan gritándose", "Cómo se hablan"],
              ["De la muerte del tío no se habla", "Las reglas que nadie dice"],
              ["El padre tuvo una adicción hace años", "Las heridas del pasado"],
              ["Oran juntos y se ayudan en todo", "Lo bueno que tiene la familia"],
            ],
            apoyo: "Lo bueno que tiene la familia: su fe, su cariño, sus tradiciones y su fuerza para salir adelante",
            explica: "Que la abuela viva con ellos y el padre se haya ido es quién vive en la casa y quién falta; cómo resuelven los desacuerdos es cómo se hablan; que de cierto tema no se hable es una regla que nadie dice; una adicción es una herida del pasado; y su fe y su ayuda mutua son lo bueno de la familia.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos de la primera reunión con una familia, como los enseña la lección, del primero al último.",
            pasos: [
              "Invitar a todos los que viven en la casa, también a los hijos",
              "Explicar el marco: cuánto durará y que hablarán por turnos",
              "Escuchar a cada uno, sin que nadie interrumpa",
              "Nombrar lo bueno: lo que cada uno valora de su familia",
              "Nombrar el problema como un problema de todos",
              "Hacer un primer acuerdo pequeño para la semana, y orar juntos",
            ],
            apoyo: "Paso 2, explicar el marco: cuánto durará, que todos hablarán por turnos y qué queda en confianza y qué no",
            explica: "Primero se invita a todos los que viven en la casa; después se explica el marco, se escucha a cada uno, se nombra lo bueno y se nombra el problema como un problema de todos; al final, un primer acuerdo pequeño para la semana, y se ora juntos.",
          },
          {
            consigna: "La familia Méndez viene por primera vez. Ordena lo que haces en la reunión, como lo enseña la lección, del primer paso al último.",
            pasos: [
              "Invitas a los padres y a los tres hijos que viven en la casa",
              "Les dices cuánto durará y qué queda en confianza y qué no",
              "Preguntas a cada uno qué está pasando en la familia, según él",
              "Pides que cada uno diga lo que valora de su familia",
              "Presentas el problema como de todos, sin señalar culpables",
              "Acuerdan cenar juntos dos noches sin teléfonos, y oran",
            ],
            apoyo: "Paso 6, un primer acuerdo pequeño para la semana, como cenar juntos dos noches sin teléfonos, y orar juntos",
            explica: "La primera reunión empieza con todos los que viven en la casa y con el marco; después cada uno habla sin que nadie interrumpa, se nombra lo bueno y el problema se presenta como de todos; y termina con un primer acuerdo pequeño, como cenar juntos dos noches sin teléfonos, y con oración.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El consejero de la iglesia aprende a mirar a la familia entera, con la Palabra y con paciencia",
            titulo: "La primera reunión con la familia Castillo",
            relato: [
              "Eres consejero familiar de tu iglesia. La señora Castillo te pide ayuda: su hijo Daniel, de catorce años, se pelea en la escuela y ya no quiere venir a la iglesia.",
              "Ella cree que el problema es solo Daniel, y te pide que hables con él a solas para corregirlo.",
              "Preparas la primera reunión con la familia, como enseña la lección.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿A quiénes invitas a la primera reunión?",
                opciones: [
                  { texto: "A todos los que viven en la casa, también a los hijos, según su edad.", bien: true, explica: "En una familia lo que le pasa a uno les pasa a todos: por eso se invita a todos los que viven en la casa, también a los hijos, según su edad." },
                  { texto: "Solo a Daniel, y a solas, porque él es el que da los problemas en la casa.", explica: "El consejero no busca a un culpable, y a un niño no se le aconseja a solas: siempre con otro adulto presente o en un lugar visible." },
                  { texto: "Solo a los padres, para no poner incómodos a los hijos con el tema.", explica: "El paso 1 es invitar a todos los que viven en la casa, también a los hijos, según su edad." },
                ],
                apoyo: "Paso 1, invitar a todos los que viven en la casa, también a los hijos, según su edad",
                explica: "La primera reunión empieza invitando a todos los que viven en la casa, también a los hijos, según su edad: el consejero mira a la familia entera.",
              },
              {
                tipo: "situacion",
                pregunta: "Cuando le toca hablar, Daniel dice que sus papás discuten casi todas las noches. ¿Qué te muestra eso?",
                opciones: [
                  { texto: "Que su conducta puede estar mostrando el dolor de toda la casa.", bien: true, explica: "Cuando un hijo se mete en problemas, a veces está mostrando el dolor de toda la casa, como un conflicto entre los padres." },
                  { texto: "Que Daniel quiere cambiar de tema para no hablar de su conducta.", explica: "Lo que dice Daniel puede mostrar el dolor de toda la casa: por eso el consejero escucha a cada uno." },
                  { texto: "Que el culpable ya no es Daniel, sino solo sus padres, que discuten.", explica: "El consejero no busca a un culpable, sino que mira a la familia entera." },
                ],
                apoyo: "Cuando un hijo se mete en problemas, a veces está mostrando el dolor de toda la casa",
                explica: "En una familia, cada uno afecta a los demás: la conducta de un hijo puede mostrar un conflicto entre los padres, una pérdida que nadie ha llorado o una presión de la que nadie habla.",
              },
              {
                tipo: "situacion",
                pregunta: "Antes de hablar del problema, ¿qué pides a cada uno?",
                opciones: [
                  { texto: "Que diga lo que valora de su familia.", bien: true, explica: "El paso 4 es nombrar lo bueno: lo que cada uno valora de su familia." },
                  { texto: "Que diga qué hace mal cada uno de los demás.", explica: "Eso es buscar culpables; antes del problema se nombra lo bueno de la familia." },
                  { texto: "Que prometa que desde hoy se va a portar mejor.", explica: "Antes de nombrar el problema se nombra lo bueno: lo que cada uno valora de su familia." },
                ],
                apoyo: "Paso 4, nombrar lo bueno: lo que cada uno valora de su familia",
                explica: "El consejero también mira lo bueno que tiene la familia: su fe, su cariño, sus tradiciones y su fuerza para salir adelante.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo nombras el problema de la familia Castillo?",
                opciones: [
                  { texto: "Como un problema de todos, sin señalar a un culpable.", bien: true, explica: "El paso 5 es nombrar el problema como un problema de todos, sin señalar a un culpable." },
                  { texto: "Como el problema de Daniel, que tiene que cambiar su conducta.", explica: "Mirar a una persona es buscar al culpable; mirar a la familia es entender lo que les pasa a todos." },
                  { texto: "Como el problema de los padres, que tienen que dejar de discutir.", explica: "Tampoco se cambia de culpable: el problema se nombra como un problema de todos." },
                ],
                apoyo: "Paso 5, nombrar el problema como un problema de todos, sin señalar a un culpable",
                explica: "Cuando se mira a la familia, cada uno cambia su parte, y el cambio dura más, porque cambia la casa.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, un primer acuerdo pequeño para la semana, como cenar juntos dos noches sin teléfonos, y orar juntos",
                clave: {
                  id: "pr-familia-consejeria-2-1-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cómo terminas esta primera reunión con la familia Castillo?",
                  ideas: [
                    { id: "acuerdo", peso: 50, texto: "Con un primer acuerdo pequeño para la semana, como cenar juntos dos noches sin teléfonos.", formas: ["acuerdo", "acuerd*", "compromiso", "comprometen", "cenar juntos", "cena* juntos", "sin (telefonos|celulares|pantallas)", "para la semana", "esta semana", "dos noches"] },
                    { id: "orar", peso: 50, texto: "Y orando juntos.", formas: ["(orar|oramos|oran|orando|oraremos|oremos|oracion|ore)"] },
                  ],
                  modelo: "Termino con un primer acuerdo pequeño para la semana, como cenar juntos dos noches sin teléfonos. Y antes de despedirnos, oramos juntos por la familia.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 7, si aparece violencia, abuso o peligro, hablar con cada uno por separado y actuar, como se vio en Consejería matrimonial",
            titulo: "Lo que salió en la reunión con los Herrera",
            relato: [
              "Eres consejero familiar de tu iglesia. Los Herrera piden ayuda porque en su casa todos se gritan, y su hija Lucía, de doce años, casi no come.",
              "A la primera reunión llegan los padres, Lucía y su hermano Tomás, de diecisiete años.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Al empezar la reunión, ¿qué les explicas?",
                opciones: [
                  { texto: "Cuánto durará, que hablarán por turnos y qué queda en confianza y qué no.", bien: true, explica: "Ese es el marco del paso 2: cuánto durará, que todos hablarán por turnos y qué queda en confianza y qué no." },
                  { texto: "Que todo lo que digan aquí quedará en secreto, pase lo que pase en su casa.", explica: "El marco explica qué queda en confianza y qué no: no se promete un secreto para todo." },
                  { texto: "Que primero hablará el padre, y que los demás lo escucharán en silencio.", explica: "En la reunión todos hablan por turnos, y se escucha a cada uno." },
                ],
                apoyo: "Paso 2, explicar el marco: cuánto durará, que todos hablarán por turnos y qué queda en confianza y qué no",
                explica: "Al empezar se explica el marco: cuánto durará, que todos hablarán por turnos y qué queda en confianza y qué no.",
              },
              {
                tipo: "situacion",
                pregunta: "Mientras Lucía habla, su papá la interrumpe para corregirla. ¿Qué haces?",
                opciones: [
                  { texto: "Le pides con respeto que espere su turno, sin que nadie interrumpa.", bien: true, explica: "El paso 3 es escuchar a cada uno, sin que nadie interrumpa." },
                  { texto: "Lo dejas hablar a él, porque en esa casa al papá no se le contradice.", explica: "Que al papá no se le contradiga es una de las reglas que nadie dice, y el consejero la nota: se escucha a cada uno sin que nadie interrumpa." },
                  { texto: "Terminas ahí la reunión, porque así ya no se puede seguir hablando.", explica: "Se escucha a cada uno, sin que nadie interrumpa: el consejero cuida los turnos." },
                ],
                apoyo: "Paso 3, escuchar a cada uno: ¿qué está pasando en la familia, según tú?, sin que nadie interrumpa",
                explica: "Se escucha a cada uno sin que nadie interrumpa. El consejero también mira cómo se hablan: quién habla, quién calla y cómo resuelven los desacuerdos.",
              },
              {
                tipo: "situacion",
                pregunta: "Al final, Tomás dice en voz baja que su papá a veces golpea a su mamá. ¿Qué haces?",
                opciones: [
                  { texto: "Hablas con cada uno por separado y actúas para protegerlos.", bien: true, explica: "Si aparece violencia, abuso o peligro, se habla con cada uno por separado y se actúa." },
                  { texto: "Se lo preguntas ahí mismo al papá, delante de todos, para aclararlo.", explica: "Si aparece violencia, no se trata delante de todos: se habla con cada uno por separado y se actúa." },
                  { texto: "Sigues con el acuerdo de la semana, para no alargar la reunión.", explica: "Si aparece violencia, abuso o peligro, no se sigue como si nada: se habla con cada uno por separado y se actúa." },
                ],
                apoyo: "Paso 7, si aparece violencia, abuso o peligro, hablar con cada uno por separado y actuar, como se vio en Consejería matrimonial",
                explica: "Ante la violencia, el abuso o el peligro, el consejero habla con cada uno por separado y actúa, como se vio en Consejería matrimonial.",
              },
              {
                tipo: "explica",
                apoyo: "Y no aconsejes a un niño a solas: siempre con otro adulto presente o en un lugar visible",
                clave: {
                  id: "pr-familia-consejeria-2-1-a6-2",
                  tipo: "corta",
                  pregunta: "Vas a hablar por separado con Lucía, que tiene doce años. ¿Cómo lo haces?",
                  ideas: [
                    { id: "separado", peso: 40, texto: "La escuchas por separado, lejos de los demás, para que hable con libertad.", formas: ["por separado", "separad*", "aparte", "lejos de", "sin (sus|su|los|la) (padres|papas|papa|padre|demas|familia)", "con libertad", "libremente"] },
                    { id: "adulto", peso: 60, texto: "Pero nunca a solas: con otro adulto presente o en un lugar visible.", formas: ["otro adulto", "otra adulta", "adulto presente", "adultos presentes", "otra persona", "otra hermana", "otro hermano", "otra servidora", "otro servidor", "lugar visible", "a la vista", "visible"] },
                  ],
                  errores: [
                    { id: "solas", texto: "A un niño no se le aconseja a solas: siempre con otro adulto presente o en un lugar visible.", formas: ["(hablo|hablaria|hablare|atiendo|atenderia|aconsejo|aconsejaria|reuno|reuniria|escucho|escucharia|veo|veria) a solas", "(la|me) (quedo|quedaria|encierro) a solas", "(los|las) dos (solos|solas)"], anula: "adulto" },
                  ],
                  modelo: "La escucho por separado, para que hable con libertad lejos de los demás, pero no a solas: lo hago con otro adulto presente o en un lugar visible de la iglesia.",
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
            apoyo: "La familia es idea de Dios, y solo él puede sostenerla",
            ref: "Salmos 127:1",
            clave: {
              id: "pr-familia-consejeria-2-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué enseñan Salmos 127:1 y Deuteronomio 6:6-7 sobre el propósito de Dios para la familia?",
              ideas: [
                { id: "idea", peso: 50, texto: "La familia es idea de Dios, y solo él puede sostenerla: si Jehová no edifica la casa, en vano trabajan los que la edifican.", formas: ["idea de dios", "sosten*", "sostien*", "edific* la casa", "edific* (el|la) (hogar|familia)", "en vano", "jehova no edific*", "dios (la|lo) (creo|hizo|diseno|penso|edifica)"] },
                { id: "fe", peso: 50, texto: "Dios puso en la familia la tarea de pasar la fe a los hijos en la vida diaria de la casa.", formas: ["pasar la fe", "pas* la fe", "transmit* la fe", "ensen* la fe", "fe a (los|sus|tus) hijos", "vida diaria", "dia a dia", "repet* a (tus|sus|los) hijos"] },
              ],
              errores: [
                { id: "templo", texto: "La fe se aprende en la vida diaria de la casa, no solo en el templo.", formas: ["solo en (la|el) (iglesia|templo)", "no en (la|su) casa", "(tarea|trabajo|asunto) (de|del) (iglesia|pastor|templo)"], anula: "fe" },
              ],
              modelo: "Salmos 127:1 enseña que la familia es idea de Dios y que solo él puede sostenerla: si Jehová no edifica la casa, en vano trabajan. Deuteronomio 6:6-7 muestra que Dios puso en la familia la tarea de pasar la fe a los hijos en la vida diaria.",
            },
          },
          {
            apoyo: "Cada familia decide a quién servirá",
            ref: "Josué 24:15",
            clave: {
              id: "pr-familia-consejeria-2-1-a7-2",
              tipo: "corta",
              pregunta: "Josué dijo: «pero yo y mi casa serviremos a Jehová». ¿Qué decide cada familia, y qué tarea le dio Dios con los hijos?",
              ideas: [
                { id: "servir", peso: 50, texto: "Cada familia decide a quién servirá, como Josué decidió servir a Jehová con su casa.", formas: ["a quien servir*", "a quien sirve*", "decid* servir", "servir* (a|al) (dios|jehova|senor)", "servira", "serviran"] },
                { id: "fe", peso: 50, texto: "Dios le dio a la familia la tarea de pasar la fe a los hijos en la vida diaria de la casa.", formas: ["pasar la fe", "pas* la fe", "transmit* la fe", "ensen* la fe", "fe a (los|sus|tus) hijos", "vida diaria", "dia a dia", "no solo en el templo"] },
              ],
              errores: [
                { id: "templo", texto: "La fe se aprende en la vida diaria de la casa, no solo en el templo.", formas: ["solo en (la|el) (iglesia|templo)", "no en (la|su) casa", "(tarea|trabajo|asunto) (de|del) (iglesia|pastor|templo)"], anula: "fe" },
              ],
              modelo: "Cada familia decide a quién servirá, como Josué, que decidió servir a Jehová con toda su casa. Y Dios le dio a la familia la tarea de pasar la fe a los hijos en la vida diaria de la casa, no solo en el templo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Padres e hijos: criar con amor y con límites
    "familia-consejeria-2-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pide Dios a los padres, según Efesios 6:4?", reverso: "No exasperar a sus hijos, sino criarlos en disciplina y amonestación del Señor.", apoyo: "y a los padres no exasperar a sus hijos, sino criarlos en disciplina y amonestación del Señor" },
              { frente: "¿Qué hace con los hijos la dureza sin amor?", reverso: "Los desanima.", apoyo: "La dureza sin amor desanima a los hijos" },
              { frente: "¿Qué no da la Biblia a los padres, aunque sí les da un camino?", reverso: "Una receta para cada caso.", apoyo: "La Biblia no da una receta para cada caso, pero sí un camino: amor, enseñanza y límites claros" },
              { frente: "¿Cuál es la meta de la disciplina?", reverso: "Formar, no humillar.", apoyo: "Su meta es formar, no humillar" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué da la disciplina después, aunque al presente cause tristeza?", reverso: "Fruto apacible de justicia.", apoyo: "pero después da fruto apacible de justicia" },
              { frente: "¿Cómo llegan muchos padres a pedir ayuda?", reverso: "Cansados: no saben corregir sin gritar, o ya no ponen límites.", apoyo: "Muchos padres llegan cansados: no saben cómo corregir a sus hijos sin gritar, o se sienten culpables y ya no ponen límites" },
              { frente: "¿Qué manera de criar es la que más se parece a la de nuestro Padre?", reverso: "La crianza con amor y con límites.", apoyo: "La crianza con amor y con límites es la que más se parece a la de nuestro Padre" },
              { frente: "¿Qué se hace después de corregir a un hijo?", reverso: "Se restaura la relación: un abrazo, una conversación y una oración.", apoyo: "Después de corregir, se restaura la relación: un abrazo, una conversación y una oración" },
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
            consigna: "Sobre lo que enseña la Biblia de la crianza: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Pablo pide a los hijos obedecer en el Señor a sus padres, porque esto es justo.", verdad: true, explica: "Así lo dice: «Hijos, obedeced en el Señor a vuestros padres, porque esto es justo».", apoyo: "A los hijos: «Hijos, obedeced en el Señor a vuestros padres, porque esto es justo»", ref: "Efesios 6:1" },
              { texto: "Según Colosenses 3:21, la dureza de los padres anima a los hijos a mejorar.", verdad: false, explica: "Pablo escribe: «Padres, no exasperéis a vuestros hijos, para que no se desalienten». La dureza sin amor desanima a los hijos.", apoyo: "La dureza sin amor desanima a los hijos", ref: "Colosenses 3:21" },
              { texto: "La meta de la disciplina es formar al hijo, no humillarlo.", verdad: true, explica: "La disciplina no es agradable, pero su meta es formar, no humillar: después da fruto apacible de justicia.", apoyo: "Su meta es formar, no humillar", ref: "Hebreos 12:11" },
            ],
          },
          {
            consigna: "Sobre la crianza y la disciplina según la Biblia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Hebreos 12:11 dice que toda disciplina causa gozo en el momento.", verdad: false, explica: "Dice lo contrario: «ninguna disciplina al presente parece ser causa de gozo, sino de tristeza; pero después da fruto apacible de justicia».", apoyo: "La disciplina no es agradable", ref: "Hebreos 12:11" },
              { texto: "Criar es enseñar, con paciencia y con el ejemplo.", verdad: true, explica: "Proverbios lo dice así: «Instruye al niño en su camino, Y aun cuando fuere viejo no se apartará de él».", apoyo: "Criar es enseñar, con paciencia y con el ejemplo", ref: "Proverbios 22:6" },
              { texto: "La Biblia da a los padres una receta exacta para cada caso de crianza.", verdad: false, explica: "La Biblia no da una receta para cada caso, pero sí un camino: amor, enseñanza y límites claros.", apoyo: "La Biblia no da una receta para cada caso, pero sí un camino: amor, enseñanza y límites claros" },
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
            consigna: "Une cada manera de criar con el fruto que suele dar en los hijos.",
            pares: [
              ["Autoritaria", "Obedecen por miedo, y suelen rebelarse o esconderse"],
              ["Permisiva", "Crecen sin saber esperar ni respetar"],
              ["Ausente", "Se sienten solos y buscan afuera lo que no tienen en casa"],
              ["Con amor y con límites", "Es la que suele dar mejores frutos"],
            ],
            apoyo: "La psicóloga Diana Baumrind estudió estas maneras de criar, y la de amor con límites es la que suele dar mejores frutos",
            explica: "Con la autoritaria los hijos obedecen por miedo y suelen rebelarse o esconderse; con la permisiva crecen sin saber esperar ni respetar; con la ausente se sienten solos y buscan afuera lo que no tienen en casa; y la de amor con límites es la que suele dar mejores frutos.",
          },
          {
            consigna: "Une cada casa con la manera de criar que muestra.",
            pares: [
              ["En casa de los Peña hay muchas reglas y casi no hay abrazos", "Autoritaria"],
              ["La mamá de Iván le da todo y nunca le pone un límite", "Permisiva"],
              ["Los padres de Ana casi nunca están y no saben qué hace", "Ausente"],
              ["Los Soto explican sus reglas, las cumplen y abrazan a sus hijos", "Con amor y con límites"],
            ],
            apoyo: "Autoritaria: muchas reglas y poco cariño",
            explica: "Muchas reglas y poco cariño es la crianza autoritaria; mucho cariño y pocos límites, la permisiva; poco cariño y pocos límites, la ausente; y cariño, reglas claras y explicadas y consecuencias justas, la crianza con amor y con límites.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Así se disciplina a un hijo, o así no se disciplina? Lleva cada frase a su grupo.",
            grupos: ["Así se disciplina con amor", "Así no se disciplina"],
            frases: [
              { texto: "Si rompe algo, ayuda a repararlo", grupo: 0 },
              { texto: "Se avisa antes y se cumple después", grupo: 0 },
              { texto: "Después de corregir, hay un abrazo y una oración", grupo: 0 },
              { texto: "Los dos padres se ponen de acuerdo antes", grupo: 0 },
              { texto: "Solo descarga el enojo del padre", grupo: 1 },
              { texto: "Amenaza con cosas que nunca se cumplen", grupo: 1 },
              { texto: "Humilla o insulta al hijo", grupo: 1 },
              { texto: "Un padre desautoriza al otro delante del hijo", grupo: 1 },
            ],
            apoyo: "La disciplina enseña; el castigo con ira solo descarga el enojo del padre",
            explica: "La disciplina enseña: la consecuencia tiene que ver con la falta, se avisa antes y se cumple después, los padres se ponen de acuerdo y después se restaura la relación. El castigo con ira solo descarga el enojo del padre, y la disciplina nunca humilla ni insulta.",
          },
          {
            consigna: "Los padres de Sofía, de ocho años, quieren corregirla. ¿Lo que hacen es disciplinar con amor, o no lo es? Lleva cada frase a su grupo.",
            grupos: ["Disciplinan con amor", "No es disciplina con amor"],
            frases: [
              { texto: "Rompió un vaso, y ahora ayuda a limpiar y a reponerlo", grupo: 0 },
              { texto: "Le avisaron la regla antes, y ahora la cumplen con calma", grupo: 0 },
              { texto: "Después de corregirla, conversan con ella y oran", grupo: 0 },
              { texto: "Le gritan insultos delante de sus primos", grupo: 1 },
              { texto: "Le dicen que no verá televisión en un año, y no lo cumplen", grupo: 1 },
              { texto: "La mamá la corrige y el papá se lo quita delante de ella", grupo: 1 },
            ],
            apoyo: "La consecuencia tiene que ver con la falta: si rompe algo, ayuda a repararlo",
            explica: "Ayudar a reparar lo que rompió, avisar antes y cumplir con calma, y conversar y orar después es disciplinar con amor. Los insultos, las amenazas que nunca se cumplen y desautorizarse delante de los hijos no lo son.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, escuchar a los padres, y después al niño, sin juzgar",
            ref: "Efesios 6:4",
            situacion: "Eres consejero familiar de tu iglesia. Los esposos Vargas te piden ayuda: su hijo de ocho años no se acuesta a su hora y pelea con su hermanita, y ellos terminan gritando todas las noches.",
            escenas: [
              {
                id: "e1",
                narra: "En la primera cita, la mamá dice que el niño es imposible, y el papá dice que ella lo consiente.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Escuchas a los padres, y después al niño, sin juzgar a nadie.", valor: 2, explica: "El primer paso del plan es escuchar a los padres, y después al niño, sin juzgar.", siguiente: "e2" },
                  { texto: "Les das enseguida una lista de castigos para cada falta del niño.", valor: 0, explica: "Antes de armar un plan se escucha a los padres y al niño, sin juzgar; y la disciplina enseña, no solo castiga.", siguiente: "e1b" },
                  { texto: "Escuchas a los padres, y dejas para otro día escuchar al niño.", valor: 1, explica: "Escuchar a los padres está bien, pero el paso 1 es escuchar a los padres, y después al niño, sin juzgar.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Los padres prueban tu lista una semana, pero los gritos siguen.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Vuelves a empezar: escuchas a los padres y después al niño.", valor: 2, explica: "Escuchar sin juzgar es el primer paso de un plan de disciplina con amor.", siguiente: "e2" },
                  { texto: "Les das más castigos, porque los primeros no alcanzaron para nada.", valor: 0, explica: "Castigar más no es disciplinar: la disciplina enseña; el castigo con ira solo descarga el enojo del padre.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya escuchaste a todos. Cada padre tiene sus propias reglas, y a veces se contradicen delante del niño.",
                pregunta: "¿Qué les propones?",
                opciones: [
                  { texto: "Que se pongan de acuerdo en pocas reglas claras y no se desautoricen.", valor: 2, explica: "Los dos padres se ponen de acuerdo en pocas reglas claras, y no se desautorizan delante de los hijos." },
                  { texto: "Que cada uno ponga sus reglas cuando le toque cuidar al niño en la casa.", valor: 0, explica: "Los dos padres se ponen de acuerdo, y no se desautorizan delante de los hijos." },
                  { texto: "Que hagan juntos una lista larga de reglas para cada cosa que pase.", valor: 1, explica: "Ponerse de acuerdo está bien, pero el plan lleva pocas reglas claras." },
                ],
              },
              {
                id: "e3",
                narra: "Después de cumplir una consecuencia, el niño se va a su cuarto llorando.",
                pregunta: "¿Qué les aconsejas a los padres?",
                opciones: [
                  { texto: "Que vayan a abrazarlo, conversen con él y oren juntos.", valor: 2, explica: "Después de corregir, se restaura la relación: un abrazo, una conversación y una oración." },
                  { texto: "Que lo dejen solo un buen rato, para que sienta bien el castigo.", valor: 0, explica: "La meta de la disciplina es formar, no humillar: después de corregir se restaura la relación." },
                  { texto: "Que esperen hasta el otro día para hablar con él de lo que pasó.", valor: 1, explica: "Hablar con él está bien, pero después de corregir se restaura la relación: un abrazo, una conversación y una oración." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 4, cumplir con calma y sin gritos, todas las veces",
            ref: "Hebreos 12:11",
            situacion: "Eres consejero familiar de tu iglesia. Unos padres te cuentan que su hija de once años no ayuda en la casa y pasa todo el día con el teléfono. Ya se pusieron de acuerdo en una regla: primero las tareas de la casa y después el teléfono.",
            escenas: [
              {
                id: "e1",
                narra: "Los padres te preguntan cómo empezar a aplicar la regla.",
                pregunta: "¿Qué les aconsejas?",
                opciones: [
                  { texto: "Que le expliquen la regla y lo que pasará si no la cumple.", valor: 2, explica: "Las reglas se explican al hijo con sus consecuencias: se avisa antes y se cumple después.", siguiente: "e2" },
                  { texto: "Que le quiten el teléfono sin decirle nada, para que aprenda sola.", valor: 0, explica: "Las reglas claras se explican al hijo, con sus consecuencias: se avisa antes y se cumple después.", siguiente: "e1b" },
                  { texto: "Que le expliquen la regla, y que vean después qué hacer si no la cumple.", valor: 1, explica: "Explicar la regla está bien, pero también se explica antes su consecuencia.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La niña no entiende por qué le quitaron el teléfono, y llora enojada.",
                pregunta: "¿Qué les aconsejas ahora?",
                opciones: [
                  { texto: "Que le expliquen con calma la regla y lo que pasa si no la cumple.", valor: 2, explica: "Las reglas se explican al hijo, con sus consecuencias: la disciplina enseña.", siguiente: "e2" },
                  { texto: "Que le digan que así son las cosas en la casa, y que no hay nada que explicar.", valor: 0, explica: "Reglas claras y explicadas, y consecuencias justas: así es la crianza con amor y con límites.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un día la niña no hizo sus tareas, y la mamá está muy enojada.",
                pregunta: "¿Qué le aconsejas a la mamá?",
                opciones: [
                  { texto: "Que cumpla la consecuencia con calma y sin gritos, como cada vez.", valor: 2, explica: "El paso 4 es cumplir con calma y sin gritos, todas las veces: la disciplina no se hace con ira." },
                  { texto: "Que le grite fuerte una vez, para que entienda que esto va en serio.", valor: 0, explica: "La disciplina nunca se hace con ira: el castigo con ira solo descarga el enojo del padre." },
                  { texto: "Que espere a que llegue el papá, para que él cumpla la consecuencia.", valor: 1, explica: "Cumplir la consecuencia está bien, pero se cumple con calma todas las veces, sin dejarla para después." },
                ],
              },
              {
                id: "e3",
                narra: "Los padres notan que casi solo hablan con la niña para corregirla.",
                pregunta: "¿Qué les propones?",
                opciones: [
                  { texto: "Buscar cada día un tiempo de cariño: jugar, conversar y leer la Biblia.", valor: 2, explica: "El paso 5 es buscar cada día un tiempo de cariño: jugar, conversar y leer la Biblia juntos." },
                  { texto: "Corregirla menos, aunque no cumpla las reglas, para que no se enoje con ellos.", valor: 0, explica: "Mucho cariño y pocos límites es la crianza permisiva: los hijos crecen sin saber esperar ni respetar." },
                  { texto: "Conversar con ella los fines de semana, cuando tengan más tiempo.", valor: 1, explica: "Conversar está bien, pero el tiempo de cariño se busca cada día." },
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
            caso: "Un padre de tu iglesia te dice: A mi hijo lo corrijo a golpes, aunque le queden marcas. Así me criaron a mí.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que eso no es disciplina sino maltrato, y que el maltrato de un niño se reporta.", bien: true, explica: "La disciplina nunca deja marcas ni lesiones; cuando las hay, es maltrato, y el maltrato de un niño se reporta como pide la ley en Texas." },
              { texto: "Que está bien mientras lo haga con amor y sin enojo, como lo criaron a él.", explica: "Que lo haga sin enojo no cambia nada: la disciplina nunca deja marcas ni lesiones." },
              { texto: "Que eso es asunto de su familia, y que la iglesia no se mete en esas cosas.", explica: "El maltrato de un niño no es un asunto que se calla: se reporta." },
              { texto: "Que le pida perdón a su hijo, y que lo que te contó quedará solo entre ustedes dos.", explica: "El maltrato de un niño no se guarda entre dos: se reporta como pide la ley en Texas." },
            ],
            apoyo: "La disciplina nunca es maltrato: no deja marcas ni lesiones, no humilla ni insulta, y no se hace con ira",
            ref: "Colosenses 3:21",
            explica: "La disciplina nunca es maltrato: no deja marcas ni lesiones. El maltrato de un niño se reporta como pide la ley en Texas, a la línea 1-800-252-5400; lo legal es una guía general, no un consejo legal.",
          },
          {
            caso: "Una maestra de la escuela dominical te dice: Samuel, de siete años, llegó con marcas en los brazos y me contó que en su casa le pegan.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que se reporta como pide la ley en Texas, a la línea 1-800-252-5400.", bien: true, explica: "Si un niño tiene lesiones o cuenta que lo golpean, se reporta como pide la ley en Texas, a la línea 1-800-252-5400." },
              { texto: "Que primero hable ella con los padres, para ver si es cierto lo que dice.", explica: "No se espera a averiguarlo con los padres: si un niño tiene lesiones o cuenta que lo golpean, se reporta." },
              { texto: "Que oren por el niño, y que esperen a ver si vuelve a pasar otra vez.", explica: "Orar es bueno, pero el maltrato de un niño se reporta: no se espera a que vuelva a pasar." },
              { texto: "Que no digan nada, para no meter a esa familia en más problemas.", explica: "No se calla: el maltrato de un niño se reporta como pide la ley en Texas." },
            ],
            apoyo: "Si un niño tiene lesiones, cuenta que lo golpean o vive con miedo en su casa, se reporta como pide la ley en Texas, a la línea 1-800-252-5400",
            explica: "Si un niño tiene lesiones, cuenta que lo golpean o vive con miedo en su casa, se reporta como pide la ley en Texas (Código de Familia, sección 261.101). Lo legal es una guía general, no un consejo legal.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Con amor y con límites: cariño, reglas claras y explicadas, y consecuencias justas. Es la que más se parece a la de nuestro Padre",
            ref: "Efesios 6:4",
            clave: {
              id: "pr-familia-consejeria-2-2-a7-1",
              tipo: "corta",
              pregunta: "Compara la crianza autoritaria y la permisiva con la crianza con amor y con límites.",
              ideas: [
                { id: "autoritaria", peso: 35, texto: "La autoritaria tiene muchas reglas y poco cariño, y los hijos obedecen por miedo.", formas: ["muchas reglas", "poco cariño", "por miedo", "rebel*", "escond*"] },
                { id: "permisiva", peso: 30, texto: "La permisiva tiene mucho cariño y pocos límites, y los hijos crecen sin saber esperar ni respetar.", formas: ["mucho cariño", "pocos limites", "sin limites", "saber esperar", "ni respetar", "consient*", "les (dan|da) todo", "todo (les|le) permit*"] },
                { id: "amor", peso: 35, texto: "La de amor y límites une cariño, reglas claras y explicadas y consecuencias justas: es la que más se parece a la de nuestro Padre.", formas: ["reglas claras", "consecuencias justas", "amor y limites", "carino y limites", "carino (con|y) reglas", "nuestro padre", "mejores frutos", "explicad*"] },
              ],
              errores: [
                { id: "autoritaria-mejor", texto: "La que más se parece a la de nuestro Padre es la crianza con amor y con límites, no la autoritaria.", formas: ["autoritaria es la (mejor|buena|correcta)", "autoritaria (da|tiene) (mejores|buenos) frutos"], anula: "amor" },
              ],
              modelo: "La autoritaria tiene muchas reglas y poco cariño, y los hijos obedecen por miedo. La permisiva tiene mucho cariño y pocos límites, y crecen sin saber esperar ni respetar. La de amor y límites une cariño, reglas claras y consecuencias justas: se parece a la de nuestro Padre.",
            },
          },
          {
            apoyo: "La Biblia ya pedía las dos cosas: no exasperar a los hijos y criarlos en disciplina",
            ref: "Efesios 6:4",
            clave: {
              id: "pr-familia-consejeria-2-2-a7-2",
              tipo: "corta",
              pregunta: "¿Por qué la crianza con amor y con límites es la que más se parece a la de nuestro Padre, y qué dos cosas ya pedía la Biblia?",
              ideas: [
                { id: "une", peso: 50, texto: "Porque une el cariño con reglas claras y explicadas y con consecuencias justas.", formas: ["reglas claras", "consecuencias justas", "carino y (reglas|limites)", "carino con (reglas|limites)", "amor y limites", "explicad*"] },
                { id: "biblia", peso: 50, texto: "La Biblia ya pedía no exasperar a los hijos y criarlos en disciplina.", formas: ["no exasper*", "sin exasper*", "no provoc* a ira", "criarlos en disciplina", "criar* en disciplina", "en disciplina", "disciplina y amonestacion", "amonestacion"] },
              ],
              modelo: "Porque une el cariño con reglas claras y explicadas y con consecuencias justas, como nuestro Padre. Y la Biblia ya pedía las dos cosas: no exasperar a los hijos y criarlos en disciplina y amonestación del Señor.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Los adolescentes y los hijos adultos
    "familia-consejeria-2-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué tiene que hacer la familia cuando los hijos crecen?", reverso: "Cambiar con ellos.", apoyo: "Los hijos crecen, y la familia tiene que cambiar con ellos" },
              { frente: "¿De qué nacen muchos conflictos entre padres e hijos?", reverso: "De no dar a tiempo el paso de cambiar con los hijos.", apoyo: "Muchos conflictos nacen de no dar ese paso a tiempo" },
              { frente: "Cuando sus padres lo hallaron en el templo, ¿qué hizo Jesús?", reverso: "Volvió con ellos a Nazaret, y estaba sujeto a ellos.", apoyo: "pero Jesús «descendió con ellos, y volvió a Nazaret, y estaba sujeto a ellos»" },
              { frente: "¿Obedece el hijo adulto a sus padres como un niño?", reverso: "No, pero sigue honrando a sus padres.", apoyo: "El hijo adulto ya no obedece como un niño, pero sigue honrando a sus padres" },
            ],
          },
          {
            tarjetas: [
              { frente: "Con un niño, ¿qué hacen los padres?", reverso: "Deciden, enseñan y cuidan.", apoyo: "El niño: los padres deciden, enseñan y cuidan" },
              { frente: "Con un adolescente, ¿qué hacen los padres?", reverso: "Guían, conversan algunas reglas y dan más libertad a medida que crece la confianza.", apoyo: "El adolescente: los padres guían, conversan algunas reglas y dan más libertad a medida que crece la confianza" },
              { frente: "Con un joven adulto, ¿qué hacen los padres?", reverso: "Aconsejan cuando se les pide, y el hijo se hace cargo de su vida.", apoyo: "El joven adulto: los padres aconsejan cuando se les pide, y el hijo se hace cargo de su vida" },
              { frente: "¿Qué hizo el padre del hijo pródigo mientras el hijo estaba lejos?", reverso: "No lo persiguió, pero lo esperó.", apoyo: "El padre del hijo pródigo no lo persiguió, pero lo esperó" },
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
            consigna: "Ordena cómo cambia lo que hacen los padres a medida que el hijo crece, de la primera etapa a la última.",
            eventos: [
              { texto: "Los padres deciden, enseñan y cuidan", fecha: "El niño" },
              { texto: "Los padres guían y conversan algunas reglas", fecha: "El adolescente" },
              { texto: "Los padres aconsejan cuando se les pide", fecha: "El joven adulto" },
              { texto: "Los padres respetan el hogar que el hijo formó", fecha: "El hijo casado" },
            ],
            apoyo: "Los hijos crecen y la familia tiene que cambiar con ellos",
            explica: "Con el niño los padres deciden, enseñan y cuidan; con el adolescente guían y conversan algunas reglas; con el joven adulto aconsejan cuando se les pide; y con el hijo casado respetan el hogar que formó.",
          },
          {
            consigna: "Ordena lo que vive el hijo en cada etapa, de la primera a la última.",
            eventos: [
              { texto: "Sus padres deciden por él, le enseñan y lo cuidan", fecha: "El niño" },
              { texto: "Recibe más libertad a medida que crece la confianza", fecha: "El adolescente" },
              { texto: "Se hace cargo de su vida, y sus padres le aconsejan si lo pide", fecha: "El joven adulto" },
              { texto: "Deja a su padre y a su madre y forma su propio hogar", fecha: "El hijo casado" },
            ],
            apoyo: "El hijo casado: deja a su padre y a su madre y forma su propio hogar, y los padres respetan ese hogar",
            explica: "El niño vive con lo que sus padres deciden, enseñan y cuidan; el adolescente recibe más libertad a medida que crece la confianza; el joven adulto se hace cargo de su vida; y el hijo casado deja a su padre y a su madre y forma su propio hogar.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, escuchar por separado: primero a los padres y después a Andrea, para que cada uno hable con libertad",
            ref: "Lucas 2:48-52",
            situacion: "Eres consejero familiar de tu iglesia. Los padres de Jonatán, de quince años, discuten con él todos los días porque sale con sus amigos sin avisar y se encierra en su cuarto.",
            escenas: [
              {
                id: "e1",
                narra: "Los tres llegan a tu oficina, y cada uno culpa al otro.",
                pregunta: "¿Cómo empiezas?",
                opciones: [
                  { texto: "Escuchas por separado: primero a los padres y después a Jonatán.", valor: 2, explica: "El paso 1 es escuchar por separado, primero a los padres y después al hijo, para que cada uno hable con libertad.", siguiente: "e2" },
                  { texto: "Les pides que se calmen y les dices tú quién tiene la razón en esto.", valor: 0, explica: "El consejero no busca a un culpable: primero escucha por separado a cada uno, para que hable con libertad.", siguiente: "e1b" },
                  { texto: "Los escuchas a los tres juntos, aunque se interrumpan a cada rato.", valor: 1, explica: "Escucharlos está bien, pero primero se escucha por separado, para que cada uno hable con libertad.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Jonatán se cruza de brazos y dice que nadie lo entiende.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Hablas con él por separado, para que pueda hablar con libertad.", valor: 2, explica: "Escuchar por separado ayuda a que cada uno hable con libertad.", siguiente: "e2" },
                  { texto: "Le dices que con esa actitud nadie lo va a poder ayudar en nada.", valor: 0, explica: "Los padres no siempre entienden a sus hijos, pero el amor y el respeto siguen: se escucha a cada uno.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya escuchaste a cada uno por separado. Ahora los reúnes a los tres.",
                pregunta: "¿Qué les pides primero?",
                opciones: [
                  { texto: "Que cada uno diga lo que necesita del otro.", valor: 2, explica: "El paso 2 es reunirlos y pedir que cada uno diga lo que necesita." },
                  { texto: "Que cada uno diga todo lo que el otro hace mal.", valor: 0, explica: "No se buscan culpables: cada uno dice lo que necesita, como saber que está seguro o un poco más de confianza." },
                  { texto: "Que los padres digan lo que necesitan, y que Jonatán escuche.", valor: 1, explica: "Los padres dicen lo que necesitan, pero el hijo también: cada uno dice lo que necesita." },
                ],
              },
              {
                id: "e3",
                narra: "Los padres necesitan saber que está seguro, y Jonatán quiere un poco más de confianza.",
                pregunta: "¿Cómo siguen?",
                opciones: [
                  { texto: "Nombran lo que no se negocia, y negocian lo demás con un acuerdo.", valor: 2, explica: "Primero se nombra lo que no se negocia: la seguridad, el respeto y la fe de la casa. Lo demás se negocia." },
                  { texto: "Negocian todo, también la seguridad, el respeto y la fe de la casa.", valor: 0, explica: "La seguridad, el respeto y la fe de la casa no se negocian; se negocia lo demás." },
                  { texto: "Los padres ponen todas las reglas, y con él no se negocia nada más.", valor: 0, explica: "Con el adolescente, los padres guían y conversan algunas reglas: lo que no es la seguridad, el respeto y la fe de la casa se negocia." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 5, poner el acuerdo por escrito, con lo que pasa si se cumple, más libertad, y si no se cumple, menos",
            ref: "Éxodo 20:12",
            situacion: "Eres consejero familiar de tu iglesia. Mónica, de dieciséis años, y sus padres discuten todos los días por la hora de llegar los sábados. Ya escuchaste a cada uno por separado.",
            escenas: [
              {
                id: "e1",
                narra: "Los reúnes a los tres. Los padres dicen que Mónica no puede salir nunca, y ella dice que ya no es una niña.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Pides que cada uno diga lo que necesita: ellos, saber que está segura.", valor: 2, explica: "Se pide que cada uno diga lo que necesita: los padres, saber que está segura; ella, un poco más de confianza.", siguiente: "e2" },
                  { texto: "Le dices a Mónica que debe obedecer sin hablar, porque es menor de edad.", valor: 0, explica: "Con el adolescente, los padres guían y conversan algunas reglas: cada uno dice lo que necesita.", siguiente: "e1b" },
                  { texto: "Escuchas otra vez a Mónica, y después les dices tú qué hacer.", valor: 1, explica: "Escuchar está bien, pero en la reunión cada uno dice lo que necesita, y juntos llegan a un acuerdo.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Mónica se levanta enojada y dice que se va.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pides que se quede y que diga lo que necesita de sus padres.", valor: 2, explica: "Cada uno dice lo que necesita: los padres, saber que está segura; ella, un poco más de confianza.", siguiente: "e2" },
                  { texto: "La dejas ir: si no quiere obedecer, no hay nada más que hablar.", valor: 0, explica: "El amor y el respeto siguen, aunque los padres no siempre entiendan a sus hijos: se busca que cada uno diga lo que necesita.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Los padres necesitan saber que está segura, y Mónica quiere un poco más de confianza.",
                pregunta: "¿Qué negocian?",
                opciones: [
                  { texto: "Una hora de llegar para los sábados, sin tocar la seguridad ni el respeto.", valor: 2, explica: "Lo que no se negocia es la seguridad, el respeto y la fe de la casa; lo demás, como la hora de llegar, se negocia." },
                  { texto: "Que llegue a la hora que ella quiera, para que no haya más peleas en la casa.", valor: 0, explica: "La seguridad no se negocia: se negocia una hora de llegar, no que llegue cuando quiera." },
                  { texto: "Una hora de llegar que pongan los padres, sin que Mónica opine.", valor: 0, explica: "Con el adolescente, los padres conversan algunas reglas: lo que no es la seguridad, el respeto o la fe se negocia." },
                ],
              },
              {
                id: "e3",
                narra: "Ya tienen un acuerdo sobre la hora de llegar.",
                pregunta: "¿Qué hacen con él?",
                opciones: [
                  { texto: "Lo ponen por escrito: si se cumple, más libertad; si no, menos.", valor: 2, explica: "El acuerdo se pone por escrito, con lo que pasa si se cumple, más libertad, y si no se cumple, menos." },
                  { texto: "Lo dejan de palabra, y cada uno lo recuerda como mejor le parezca.", valor: 0, explica: "El acuerdo se pone por escrito, para que todos sepan lo que pasa si se cumple y si no." },
                  { texto: "Lo escriben, pero sin decir lo que pasa si se cumple o si no se cumple.", valor: 1, explica: "Escribirlo está bien, pero el acuerdo dice lo que pasa si se cumple, más libertad, y si no se cumple, menos." },
                ],
              },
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
            caso: "Valeria, de quince años, te dice cuando la escuchas por separado: A veces pienso en quitarme la vida. Prométeme que no se lo dirás a mis papás.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no puedes guardar ese secreto, y actúas con la línea 988 y el deber de reportar.", bien: true, explica: "No se guarda el secreto: se actúa enseguida, con la línea 988 y el deber de reportar." },
              { texto: "Que hable ella con sus papás cuando se sienta lista, y que tú esperarás a que lo haga.", explica: "No se espera: cuando un adolescente habla de quitarse la vida, se actúa, con la línea 988 y el deber de reportar." },
              { texto: "Que sigan con la mediación, porque hoy el tema es la hora de llegar a la casa.", explica: "Cuando un adolescente habla de quitarse la vida, no se sigue como si nada: se actúa, con la línea 988 y el deber de reportar." },
              { texto: "Que le prometes guardar el secreto, para que siga confiando en ti.", explica: "Cuando un adolescente habla de quitarse la vida, no se guarda el secreto." },
            ],
            apoyo: "Cuando un adolescente habla de quitarse la vida, de un abuso o de un peligro, no se guarda el secreto",
            explica: "Cuando un adolescente habla de quitarse la vida, de un abuso o de un peligro, no se guarda el secreto: se actúa como se vio en Consejería juvenil, con la línea 988 y el deber de reportar.",
          },
          {
            caso: "Bruno, de catorce años, te dice cuando lo escuchas por separado: Alguien me está haciendo daño en mi casa, pero no se lo digas a nadie.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no puedes guardar ese secreto, y que vas a cumplir con el deber de reportar.", bien: true, explica: "Ante un abuso o un peligro no se guarda el secreto: se actúa con el deber de reportar." },
              { texto: "Que le prometes no decir nada, para que él no se meta en más problemas en su casa.", explica: "No se promete el secreto: cuando un adolescente habla de un abuso, se actúa y se reporta." },
              { texto: "Que primero lo hable él con la persona que le hace daño, a ver si cambia.", explica: "No se le pide que lo resuelva solo con quien le hace daño: se actúa con el deber de reportar." },
              { texto: "Que lo van a hablar en la reunión con sus padres, para resolverlo juntos.", explica: "Si aparece un abuso, se habla con cada uno por separado y se actúa con el deber de reportar." },
            ],
            apoyo: "se actúa como se vio en Consejería juvenil, con la línea 988 y el deber de reportar",
            explica: "Cuando un adolescente habla de un abuso o de un peligro, no se guarda el secreto: se actúa con el deber de reportar.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre cómo acompañar a unos padres cuyo hijo adulto se alejó: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El padre del hijo pródigo no persiguió a su hijo, pero lo esperó.", verdad: true, explica: "Así fue: «cuando aún estaba lejos, lo vio su padre, y fue movido a misericordia, y corrió».", apoyo: "El padre del hijo pródigo no lo persiguió, pero lo esperó", ref: "Lucas 15:20" },
              { texto: "Amar a un hijo adulto que se alejó es pagar las deudas de su adicción.", verdad: false, explica: "No se paga su pecado: amar no es financiar una adicción ni cubrir sus mentiras.", apoyo: "No pagar su pecado: amar no es financiar una adicción ni cubrir sus mentiras" },
              { texto: "Los padres cuidan también su matrimonio y a los otros hijos, que también sufren.", verdad: true, explica: "Cuando un hijo adulto se aleja, se cuida el matrimonio y a los otros hijos, que también sufren.", apoyo: "Cuidar el matrimonio y a los otros hijos, que también sufren" },
            ],
          },
          {
            consigna: "Sobre el hijo adulto que se alejó y sus padres: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Lo mejor es darle un sermón en cada llamada, para que vuelva pronto.", verdad: false, explica: "Se mantiene la puerta abierta y el cariño, sin un sermón en cada llamada.", apoyo: "Mantener la puerta abierta y el cariño, sin un sermón en cada llamada" },
              { texto: "Un hijo que es violento o que consume drogas en la casa no puede seguir así.", verdad: true, explica: "Cuando hay peligro se ponen límites: un hijo violento o que consume drogas en la casa no puede seguir así.", apoyo: "Poner límites cuando hay peligro: un hijo que es violento o que consume drogas en la casa no puede seguir así" },
              { texto: "Cubrir las mentiras del hijo es una manera de amarlo.", verdad: false, explica: "Amar no es financiar una adicción ni cubrir sus mentiras.", apoyo: "amar no es financiar una adicción ni cubrir sus mentiras" },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "En la parábola, ¿qué hizo el padre cuando vio a su hijo que volvía? Toca las palabras que lo dicen.",
            texto: "cuando aún estaba lejos, lo vio su padre, y fue movido a misericordia, y [[corrió]], y [[se echó sobre su cuello]], y [[le besó]]",
            apoyo: "En la parábola del hijo pródigo, el padre no persiguió al hijo, pero lo esperó",
            ref: "Lucas 15:20",
            explica: "El padre no persiguió al hijo, pero lo esperó: «cuando aún estaba lejos, lo vio su padre, y fue movido a misericordia, y corrió, y se echó sobre su cuello, y le besó».",
          },
          {
            consigna: "¿Qué sintió el padre cuando vio de lejos a su hijo? Toca las palabras que lo dicen.",
            texto: "cuando aún estaba lejos, lo vio su padre, y [[fue movido a misericordia]], y corrió, y se echó sobre su cuello, y le besó",
            apoyo: "El padre del hijo pródigo no lo persiguió, pero lo esperó",
            ref: "Lucas 15:20",
            explica: "El padre esperaba a su hijo, y al verlo «fue movido a misericordia». Así esperan unos padres a un hijo que se alejó: oran y lo esperan con la puerta abierta.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "con el niño los padres deciden, con el adolescente guían y conversan las reglas, y con el hijo adulto aconsejan y respetan su hogar",
            ref: "Lucas 2:51-52",
            clave: {
              id: "pr-familia-consejeria-2-3-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo cambia lo que hacen los padres cuando el hijo pasa de niño a adolescente, y después a adulto?",
              ideas: [
                { id: "nino", peso: 34, texto: "Con el niño, los padres deciden, enseñan y cuidan.", formas: ["deciden", "decid* por (el|ellos|sus)", "ensen* y cuid*", "lo cuidan", "le ensenan"] },
                { id: "adolescente", peso: 33, texto: "Con el adolescente, guían, conversan algunas reglas y dan más libertad a medida que crece la confianza.", formas: ["guian", "guiar*", "conversan (algunas|las) reglas", "convers* (algunas|las) reglas", "negoci*", "mas libertad", "crece la confianza", "dan libertad"] },
                { id: "adulto", peso: 33, texto: "Con el hijo adulto, aconsejan cuando se les pide y respetan su hogar.", formas: ["aconsejan", "aconsej* cuando", "cuando se les pide", "cuando (les|le) pid*", "respet* (su|el) hogar", "se hace cargo", "su propio hogar"] },
              ],
              modelo: "Con el niño, los padres deciden, enseñan y cuidan. Con el adolescente, guían, conversan algunas reglas y le dan más libertad a medida que crece la confianza. Con el hijo adulto, aconsejan cuando se les pide y respetan su hogar.",
            },
          },
          {
            apoyo: "El hijo adulto ya no obedece como un niño, pero sigue honrando a sus padres",
            ref: "Éxodo 20:12",
            clave: {
              id: "pr-familia-consejeria-2-3-a7-2",
              tipo: "corta",
              pregunta: "Un hijo de treinta años dice que ya no tiene que honrar a sus padres porque ya no vive con ellos. ¿Qué le respondes?",
              ideas: [
                { id: "edad", peso: 50, texto: "Que el mandamiento de honrar a los padres no tiene edad: los sigue honrando toda la vida.", formas: ["no tiene edad", "sin edad", "toda la vida", "cualquier edad", "honra a tu padre", "sigue* honr*", "seguir honr*", "honr* (sus|tus|los) padres"] },
                { id: "obedece", peso: 50, texto: "Que el hijo adulto ya no obedece como un niño: se hace cargo de su vida.", formas: ["no obedece como", "obedece como (un|una) (nino|nina)", "como un nino", "ya no obedece", "no (tiene|debe) que obedecer", "se hace cargo", "hacerse cargo"] },
              ],
              modelo: "Le respondo que el mandamiento de honrar a los padres no tiene edad. Ya no obedece como un niño, porque es adulto y se hace cargo de su vida, pero sigue honrando a su padre y a su madre.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Las familias ensambladas y los que crían solos
    "familia-consejeria-2-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cómo mira Dios a las familias que no se parecen a la foto de siempre?", reverso: "No las mira como familias de segunda.", apoyo: "Dios no las mira como familias de segunda" },
              { frente: "¿Cómo se presenta Dios en Salmos 68:5?", reverso: "Como Padre de huérfanos y defensor de viudas.", apoyo: "Dios se presenta así: «Padre de huérfanos y defensor de viudas Es Dios en su santa morada»" },
              { frente: "¿Qué muestra Rut sobre cómo se forma una familia?", reverso: "Que también se forma con el amor y la lealtad.", apoyo: "Una familia también se forma con el amor y la lealtad" },
              { frente: "Según Santiago, ¿qué es parte de la fe verdadera?", reverso: "Cuidar a las familias que están solas.", apoyo: "Cuidar a las familias que están solas es parte de la fe verdadera" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué sienten a veces los hijos al querer al padrastro o a la madrastra?", reverso: "Que traicionan a su papá o a su mamá.", apoyo: "Los hijos sienten que querer al padrastro o a la madrastra es traicionar a su papá o a su mamá" },
              { frente: "¿Qué trae cada familia a una familia ensamblada?", reverso: "Sus costumbres, sus reglas y sus heridas.", apoyo: "Cada familia trae sus costumbres, sus reglas y sus heridas" },
              { frente: "¿Cuánto tiempo lleva unirse en una familia ensamblada?", reverso: "Años: por eso hay que dar tiempo.", apoyo: "Ayuda: dar tiempo, porque unirse lleva años" },
              { frente: "¿Con qué acompaña la iglesia a los que crían solos?", reverso: "Con ayuda práctica, un respiro y mentores.", apoyo: "La iglesia acompaña a los que crían solos con ayuda práctica, un respiro y mentores" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre los desafíos de una familia ensamblada tiene un error. Tócala.",
            frases: [
              "Los hijos pueden sentir que querer al padrastro es traicionar a su papá.",
              "Cada familia trae sus costumbres, sus reglas y sus heridas.",
              "El padrastro ya tiene la confianza de los hijos desde el primer día.",
              "El otro padre sigue presente, y a veces hay conflictos por las visitas.",
            ],
            malo: 2,
            correccion: "El padrastro o la madrastra tiene que ganarse la confianza: muchas veces quiere corregir antes de haberla ganado.",
            apoyo: "El padrastro o la madrastra quiere corregir antes de haberse ganado la confianza",
            explica: "Uno de los desafíos es que el padrastro o la madrastra quiere corregir antes de haberse ganado la confianza: la confianza de los hijos no llega el primer día.",
          },
          {
            consigna: "Una de estas frases sobre lo que vive una familia ensamblada tiene un error. Tócala.",
            frases: [
              "Con el otro padre nunca hay conflictos por los hijos ni por el dinero.",
              "La pareja tiene poco tiempo para sí misma.",
              "Los hijos a veces intentan dividir a la pareja.",
              "Cada familia llega con sus propias reglas y costumbres.",
            ],
            malo: 0,
            correccion: "El otro padre o la otra madre sigue presente, y a veces hay conflictos por los hijos, las visitas o el dinero.",
            apoyo: "El otro padre o la otra madre sigue presente, y a veces hay conflictos por los hijos, las visitas o el dinero",
            explica: "Un desafío de la familia ensamblada es que el otro padre o la otra madre sigue presente, y a veces hay conflictos por los hijos, las visitas o el dinero.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Ayuda o daña a que una familia ensamblada se una? Lleva cada frase a su grupo.",
            grupos: ["Ayuda a que se unan", "Daña a la familia"],
            frases: [
              { texto: "Que la pareja se una y decida junta", grupo: 0 },
              { texto: "Que el padrastro se gane la confianza antes de corregir", grupo: 0 },
              { texto: "Hablar con respeto del otro padre", grupo: 0 },
              { texto: "Crear tradiciones nuevas de la familia", grupo: 0 },
              { texto: "Que cada uno defienda solo a sus hijos", grupo: 1 },
              { texto: "Imponer la autoridad desde el primer día", grupo: 1 },
              { texto: "Criticar al otro padre delante de los hijos", grupo: 1 },
              { texto: "Borrar las costumbres de los hijos", grupo: 1 },
            ],
            apoyo: "Ayuda: que la pareja se una y decida junta. Daña: que cada uno defienda solo a sus hijos",
            explica: "Ayuda que la pareja se una y decida junta, que el padrastro se gane la confianza antes de corregir, hablar con respeto del otro padre y crear tradiciones nuevas. Daña que cada uno defienda solo a sus hijos, imponer la autoridad desde el primer día, criticar al otro padre delante de los hijos y borrar sus costumbres.",
          },
          {
            consigna: "Carlos y Elena se casaron y unieron a los hijos de los dos. ¿Lo que hacen ayuda o daña a que se unan? Lleva cada frase a su grupo.",
            grupos: ["Ayuda a que se unan", "Daña a la familia"],
            frases: [
              { texto: "Deciden juntos las reglas de la casa", grupo: 0 },
              { texto: "Carlos se gana la confianza de los hijos de Elena antes de corregirlos", grupo: 0 },
              { texto: "Elena habla con respeto del papá de sus hijos", grupo: 0 },
              { texto: "Empiezan juntos una tradición nueva: pizza los viernes", grupo: 0 },
              { texto: "Esperan que todos los hijos se quieran en un mes", grupo: 1 },
              { texto: "Cada uno defiende solo a sus propios hijos", grupo: 1 },
              { texto: "Le prohíben a un hijo las costumbres que trae de su otra casa", grupo: 1 },
            ],
            apoyo: "Ayuda: dar tiempo, porque unirse lleva años. Daña: esperar que todos se quieran enseguida",
            explica: "Decidir juntos, ganarse la confianza antes de corregir, hablar con respeto del otro padre y crear tradiciones nuevas ayuda. Esperar que todos se quieran enseguida, defender solo a los propios hijos y borrar sus costumbres daña: unirse lleva años.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un padrastro de tu iglesia te dice: Me casé hace dos meses y los hijos de mi esposa no me obedecen. Voy a imponer mi autoridad desde ya.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que primero se gane su confianza, y que decida junto con su esposa.", bien: true, explica: "Ayuda que el padrastro se gane la confianza antes de corregir, y que la pareja se una y decida junta." },
              { texto: "Que tiene razón: si no se impone desde ya, esos hijos nunca lo van a respetar.", explica: "Daña imponer la autoridad desde el primer día: primero se gana la confianza." },
              { texto: "Que no se meta con esos hijos y deje que su esposa se encargue sola de todo.", explica: "Ayuda que la pareja se una y decida junta, no que uno de los dos quede solo." },
              { texto: "Que les exija que lo llamen papá, para que lo vean como su padre desde ya.", explica: "Los hijos a veces sienten que querer al padrastro es traicionar a su papá: se da tiempo, porque unirse lleva años." },
            ],
            apoyo: "Ayuda: que el padrastro se gane la confianza antes de corregir. Daña: imponer la autoridad desde el primer día",
            explica: "Una familia ensamblada se une con paciencia: la pareja decide junta y el padrastro se gana la confianza antes de corregir.",
          },
          {
            caso: "Una madre de una familia ensamblada te escribe: Mis hijos y los de mi esposo todavía no se quieren, y ya pasó un año. Creo que fracasamos.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que unirse lleva años, y que sigan dando tiempo con paciencia.", bien: true, explica: "Ayuda dar tiempo, porque unirse lleva años; daña esperar que todos se quieran enseguida." },
              { texto: "Que es mejor separar a los hijos, porque así nunca se van a querer.", explica: "Una familia ensamblada se une con paciencia: la pareja decide junta y se crean tradiciones nuevas de la familia." },
              { texto: "Que obliguen a los hijos a quererse, porque ya tuvieron un año entero.", explica: "Daña esperar que todos se quieran enseguida: unirse lleva años." },
              { texto: "Que tiene razón: si no se quieren ya, es que la familia fracasó.", explica: "Un año es poco: unirse lleva años, y la familia ensamblada se une con paciencia." },
            ],
            apoyo: "Ayuda: dar tiempo, porque unirse lleva años",
            explica: "Una familia ensamblada se une con paciencia: unirse lleva años, y daña esperar que todos se quieran enseguida. Una familia también se forma con el amor y la lealtad.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña la lección sobre Dios y los que crían solos.",
            texto: "Dios es Padre de [[huérfanos]] y defensor de [[viudas]], y la iglesia acompaña a los que crían solos con ayuda práctica, un [[respiro]] y mentores.",
            distractores: ["ricos", "reyes", "sermón"],
            errores: {
              ricos: "Dios se presenta como Padre de huérfanos.",
              reyes: "Dios se presenta como defensor de viudas.",
              "sermón": "La iglesia acompaña a los que crían solos con ayuda práctica, un respiro y mentores.",
            },
            apoyo: "Dios es padre de huérfanos y defensor de viudas, y hace habitar en familia a los desamparados",
            ref: "Salmos 68:5-6",
            explica: "Dios es Padre de huérfanos y defensor de viudas, y la iglesia lo muestra acompañando a los que crían solos con ayuda práctica, un respiro y mentores.",
          },
          {
            consigna: "Completa lo que enseña la lección sobre cuidar a los que crían solos.",
            texto: "Cuidar a las familias que están [[solas]] es parte de la fe [[verdadera]], y el plan de la iglesia se [[revisa]] cada tres meses con quien recibe la ayuda.",
            distractores: ["felices", "aparente", "olvida"],
            errores: {
              felices: "Santiago habla de visitar a los huérfanos y a las viudas en sus tribulaciones: cuidar a las familias que están solas.",
              aparente: "Cuidar a las familias que están solas es parte de la fe verdadera.",
              olvida: "El plan se revisa cada tres meses: qué ayuda le sirve a la familia y qué le falta.",
            },
            apoyo: "Cuidar a las familias que están solas es parte de la fe verdadera",
            ref: "Santiago 1:27",
            explica: "Santiago lo lleva a la práctica: «Visitar a los huérfanos y a las viudas en sus tribulaciones». Y el plan se revisa cada tres meses con quien recibe la ayuda: qué le sirve y qué le falta.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 2, ayuda práctica: un grupo de la iglesia que lleve comida una vez por semana y ayude a los niños con las tareas",
            ref: "Santiago 1:27",
            titulo: "El plan para Ernesto y sus hijas",
            relato: [
              "Ernesto quedó viudo hace un año y cría solo a sus dos hijas, de seis y nueve años. Trabaja hasta tarde y casi no viene a las reuniones.",
              "El pastor te pide organizar el apoyo de la iglesia para esta familia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Escucho a Ernesto y le pregunto lo que necesita, sin suponer.", bien: true, explica: "Así empieza el plan: escuchar y preguntar lo que necesita, sin suponer." },
                  { texto: "Le armo un plan completo con lo que yo creo que le hace falta.", explica: "Sin escucharlo, el plan se hace suponiendo: primero se le pregunta lo que necesita." },
                  { texto: "Le pido que venga más a las reuniones, para que lo podamos ayudar mejor.", explica: "Cuidar a las familias que están solas es parte de la fe verdadera: primero se le pregunta lo que necesita." },
                ],
                apoyo: "Paso 1, escucharla: preguntarle lo que necesita, sin suponer",
                explica: "El plan de la iglesia empieza por escuchar: preguntar lo que necesita, sin suponer.",
              },
              {
                tipo: "situacion",
                pregunta: "Para acompañar a las niñas, ¿a quiénes buscas como mentores?",
                opciones: [
                  { texto: "A un matrimonio de confianza, que las acompañe en grupo y en lugares visibles.", bien: true, explica: "Así lo enseña la lección: un matrimonio de confianza que acompañe a los hijos, en grupo y en lugares visibles." },
                  { texto: "A un hermano de la iglesia, que las cuide a solas los sábados en su casa.", explica: "Los mentores son un matrimonio de confianza, y acompañan a los hijos en grupo y en lugares visibles, no a solas." },
                  { texto: "A cualquier hermano que se ofrezca, para no rechazar a nadie que quiera ayudar.", explica: "Los mentores son un matrimonio de confianza, no cualquiera que se ofrezca." },
                ],
                apoyo: "Paso 4, mentores: un matrimonio de confianza que acompañe a los hijos, en grupo y en lugares visibles",
                explica: "Los mentores son un matrimonio de confianza que acompaña a los hijos, en grupo y en lugares visibles.",
              },
              {
                tipo: "situacion",
                pregunta: "Tres meses después, un hermano dice: Ya ayudamos a Ernesto; el plan puede seguir igual para siempre. ¿Qué haces?",
                opciones: [
                  { texto: "Reviso con Ernesto qué ayuda le sirve y qué le falta.", bien: true, explica: "Cada tres meses se revisa con la familia qué ayuda le sirve y qué le falta." },
                  { texto: "Dejo el plan igual, porque ya funcionó bien los primeros meses.", explica: "El plan se revisa cada tres meses con quien recibe la ayuda: qué le sirve y qué le falta." },
                  { texto: "Termino el plan, porque Ernesto ya tuvo bastante ayuda de la iglesia.", explica: "La iglesia sigue acompañando: cada tres meses revisa con él qué ayuda le sirve y qué le falta." },
                ],
                apoyo: "Paso 6, revisar con ella cada tres meses qué ayuda le sirve y qué le falta",
                explica: "El plan no queda fijo: cada tres meses se revisa con la familia qué ayuda le sirve y qué le falta.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, un respiro: unas horas al mes en que otras familias cuidan a los niños para que ella descanse",
                clave: {
                  id: "pr-familia-consejeria-2-4-a6-1",
                  tipo: "corta",
                  pregunta: "Además de los mentores, ¿qué ayuda práctica y qué respiro le dará la iglesia a Ernesto?",
                  ideas: [
                    { id: "practica", peso: 50, texto: "Ayuda práctica: un grupo que lleve comida una vez por semana y ayude a las niñas con las tareas.", formas: ["comida", "comidas", "tareas", "una vez por semana", "cada semana"] },
                    { id: "respiro", peso: 50, texto: "Un respiro: unas horas al mes en que otras familias cuidan a las niñas para que él descanse.", formas: ["descans*", "cuid* a las (ninas|hijas)", "cuid* (sus|las) (ninas|hijas)", "otras familias", "unas horas", "horas al mes", "cada mes"] },
                  ],
                  modelo: "Un grupo de la iglesia le llevará comida una vez por semana y ayudará a las niñas con las tareas. Y tendrá un respiro: unas horas al mes en que otras familias cuidan a las niñas para que él descanse.",
                },
              },
            ],
          },
          {
            apoyo: "Si la madre o el padre que cría solo viene de una separación con violencia, cuida que la ayuda no revele dónde vive ni cómo encontrarlo",
            ref: "Salmos 68:5-6",
            titulo: "La ayuda para Lidia y sus hijos",
            relato: [
              "Lidia llegó a la iglesia con sus dos hijos después de separarse de un esposo violento. Cría sola, trabaja todo el día y tiene miedo.",
              "Varios hermanos quieren ayudarla, y el pastor te pide organizar el apoyo de la iglesia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Le pregunto a Lidia lo que necesita, sin suponer.", bien: true, explica: "Primero se escucha a quien cría sola: se le pregunta lo que necesita, sin suponer." },
                  { texto: "Hago una lista de ayudas y se la entrego ya decidida.", explica: "Decidir por ella es suponer: primero se le pregunta lo que necesita." },
                  { texto: "Le pido que cuente su historia en el culto para que la ayuden.", explica: "Primero se le pregunta lo que necesita, y se cuida que la ayuda no revele dónde vive ni cómo encontrarla." },
                ],
                apoyo: "Paso 1, escucharla: preguntarle lo que necesita, sin suponer",
                explica: "El plan empieza escuchándola: se le pregunta lo que necesita, sin suponer.",
              },
              {
                tipo: "situacion",
                pregunta: "Un hermano propone publicar en las redes de la iglesia una foto de la familia con su dirección, para recibir donaciones. ¿Qué haces?",
                opciones: [
                  { texto: "Lo impido: la ayuda no debe revelar dónde vive ni cómo encontrarla.", bien: true, explica: "Cuando la madre viene de una separación con violencia, la ayuda no revela dónde vive ni cómo encontrarla." },
                  { texto: "Lo publican, porque así le llegarán muchas más donaciones a la familia.", explica: "Aunque lleguen más donaciones, la ayuda no debe revelar dónde vive ni cómo encontrarla." },
                  { texto: "Lo publican sin la foto, pero con su dirección, para que le lleven la ayuda.", explica: "La dirección también revela dónde vive: la ayuda no debe revelar dónde vive ni cómo encontrarla." },
                ],
                apoyo: "Si la madre o el padre que cría solo viene de una separación con violencia, cuida que la ayuda no revele dónde vive ni cómo encontrarlo",
                explica: "Cuando quien cría solo viene de una separación con violencia, se cuida que la ayuda no revele dónde vive ni cómo encontrarlo.",
              },
              {
                tipo: "situacion",
                pregunta: "Lidia está agotada y no tiene un momento para descansar. ¿Qué le ofrece la iglesia?",
                opciones: [
                  { texto: "Un respiro: unas horas al mes en que otras familias cuidan a los niños.", bien: true, explica: "El respiro son unas horas al mes en que otras familias cuidan a los niños para que ella descanse." },
                  { texto: "Un consejo: que se organice mejor y que se acueste más temprano cada día.", explica: "La iglesia no solo aconseja: ofrece un respiro, unas horas al mes en que otras familias cuidan a los niños." },
                  { texto: "Que deje a los niños solos un rato en la casa para que pueda descansar.", explica: "El respiro es que otras familias cuiden a los niños unas horas al mes, para que ella descanse." },
                ],
                apoyo: "Paso 3, un respiro: unas horas al mes en que otras familias cuidan a los niños para que ella descanse",
                explica: "El respiro son unas horas al mes en que otras familias cuidan a los niños para que ella descanse.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Quién la acompañará cada semana?",
                opciones: [
                  { texto: "Una hermana de la iglesia que ore con ella y la llame cada semana.", bien: true, explica: "Así es el paso 5: una amiga, una hermana que ore con ella y la llame cada semana." },
                  { texto: "Nadie: es mejor no molestarla, porque ya tiene bastante con lo suyo.", explica: "Cuidar a las familias que están solas es parte de la fe verdadera: una hermana ora con ella y la llama cada semana." },
                  { texto: "Un grupo grande de hermanos que la visite en su casa todos los días.", explica: "La acompaña una hermana que ora con ella y la llama cada semana, y la ayuda cuida no revelar dónde vive." },
                ],
                apoyo: "Paso 5, una amiga: una hermana que ore con ella y la llame cada semana",
                explica: "Una amiga, una hermana que ore con ella y la llame cada semana, también es parte del plan.",
              },
              {
                tipo: "explica",
                apoyo: "cuida que la ayuda no revele dónde vive ni cómo encontrarlo",
                clave: {
                  id: "pr-familia-consejeria-2-4-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué cuidado tendrás con toda la ayuda para Lidia, y por qué?",
                  ideas: [
                    { id: "revelar", peso: 60, negativa: true, texto: "Que la ayuda no revele dónde vive ni cómo encontrarla.", formas: ["donde vive", "como encontrarla", "encontrarla", "su direccion", "revel*", "nadie sepa", "no se sepa", "ubicacion"] },
                    { id: "violencia", peso: 40, texto: "Porque viene de una separación con violencia.", formas: ["violen*", "separacion", "peligro", "la busque", "la encuentre", "hacerle dano", "le haga dano"] },
                  ],
                  errores: [
                    { id: "publicar", texto: "La ayuda no debe revelar dónde vive ni cómo encontrarla.", formas: ["public* (su|la) (direccion|foto|ubicacion)", "public* donde vive", "(dar|doy|daremos|compartir|comparto|compartiremos) (su|la) direccion", "(decir|digo|diremos|contar|contaremos) donde vive"], anula: "revelar" },
                  ],
                  modelo: "Cuidaré que ninguna ayuda revele dónde vive Lidia ni cómo encontrarla, porque viene de una separación con violencia. Así la ayuda de la iglesia la cuida a ella y a sus hijos.",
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
            apoyo: "Una familia ensamblada se une con paciencia: la pareja decide junta, el padrastro se gana la confianza antes de corregir y se habla con respeto del otro padre",
            ref: "Rut 1:16",
            clave: {
              id: "pr-familia-consejeria-2-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué le aconsejas a una pareja que formó una familia ensamblada para que se una con paciencia?",
              ideas: [
                { id: "pareja", peso: 34, texto: "Que la pareja se una y decida junta.", formas: ["decid* junt*", "decid* los dos", "se unan", "se una", "pareja unida", "de acuerdo"] },
                { id: "confianza", peso: 33, texto: "Que el padrastro se gane la confianza antes de corregir.", formas: ["gan* (la|su) confianza", "confianza antes", "antes de corregir", "no impon*", "sin impon*"] },
                { id: "tiempo", peso: 33, texto: "Que den tiempo, porque unirse lleva años, y hablen con respeto del otro padre.", formas: ["dar tiempo", "den tiempo", "dando tiempo", "tiempo", "lleva anos", "con respeto", "respet* al otro", "otro padre", "otra madre"] },
              ],
              modelo: "Les aconsejo que la pareja se una y decida junta, que el padrastro se gane la confianza de los hijos antes de corregir y que den tiempo, porque unirse lleva años, hablando siempre con respeto del otro padre.",
            },
          },
          {
            apoyo: "Rut no era de la sangre de Noemí",
            ref: "Rut 1:16",
            clave: {
              id: "pr-familia-consejeria-2-4-a7-2",
              tipo: "corta",
              pregunta: "Rut no era de la sangre de Noemí. ¿Qué enseña eso sobre una familia ensamblada, y cómo se une esa familia?",
              ideas: [
                { id: "lealtad", peso: 50, texto: "Que una familia también se forma con el amor y la lealtad.", formas: ["lealtad", "leal", "leales", "se forma con (el|amor)", "forma con (el|amor)"] },
                { id: "une", peso: 50, texto: "Se une con paciencia: la pareja decide junta y el padrastro se gana la confianza antes de corregir.", formas: ["paciencia", "decid* junt*", "gan* (la|su) confianza", "antes de corregir", "dar tiempo", "den tiempo", "lleva anos", "con respeto"] },
              ],
              modelo: "Enseña que una familia también se forma con el amor y la lealtad, no solo con la sangre. Esa familia se une con paciencia: la pareja decide junta, el padrastro se gana la confianza antes de corregir y se habla con respeto del otro padre.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Las crisis de la familia
    "familia-consejeria-2-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué tiene la familia en la tormenta, según Salmos 46:1?", reverso: "Un refugio: Dios es su amparo y fortaleza.", apoyo: "En la tormenta, la familia tiene un refugio" },
              { frente: "¿Con qué consuela la iglesia a una familia en crisis?", reverso: "Con el consuelo que recibió de Dios.", apoyo: "La iglesia consuela con el consuelo que recibió" },
              { frente: "¿Qué necesita la familia en la crisis?", reverso: "A Dios y a su iglesia, con consuelo y con ayuda práctica.", apoyo: "En la crisis, la familia necesita a Dios y necesita a su iglesia, con consuelo y con ayuda práctica" },
              { frente: "¿Qué familia de la Biblia tuvo que huir a Egipto?", reverso: "La familia de Jesús.", apoyo: "Y la familia de Jesús también tuvo que huir" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Conoce la Biblia la migración?", reverso: "Sí: por el hambre, una familia de Belén fue a morar en Moab.", apoyo: "La Biblia conoce la migración" },
              { frente: "¿Quiénes sufren el divorcio de los padres, aunque no lo digan?", reverso: "Los hijos.", apoyo: "El divorcio de los padres, que los hijos sufren aunque no lo digan" },
              { frente: "En Estados Unidos, ¿un notario público es un abogado?", reverso: "No: no está autorizado para dar servicios legales de inmigración.", apoyo: "En Estados Unidos, un notario público no es un abogado" },
              { frente: "¿Qué pierden muchas familias por las estafas de los notarios?", reverso: "Su dinero y su caso.", apoyo: "Muchas familias pierden su dinero y su caso por estas estafas" },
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
            consigna: "¿Qué crisis vive cada familia: la migración, la pérdida del trabajo o la enfermedad? Lleva cada frase a su grupo.",
            grupos: ["La migración", "La pérdida del trabajo y las deudas", "La enfermedad o la discapacidad"],
            frases: [
              { texto: "Los hijos crecen en otra cultura y otra lengua", grupo: 0 },
              { texto: "La familia vive con miedo a la deportación", grupo: 0 },
              { texto: "El padre está en otro país, lejos de sus hijos", grupo: 0 },
              { texto: "Despidieron al padre y no alcanza para la renta", grupo: 1 },
              { texto: "Deben dinero en todas partes y ya no duermen", grupo: 1 },
              { texto: "La madre pasa semanas enteras en el hospital", grupo: 2 },
              { texto: "Un hijo no puede caminar y necesita ayuda para todo", grupo: 2 },
            ],
            apoyo: "La migración: la separación de padres e hijos, el miedo a la deportación y los hijos que crecen en otra cultura y otra lengua",
            explica: "Entre las crisis más comunes están la migración, con la separación de padres e hijos, el miedo a la deportación y los hijos que crecen en otra cultura y otra lengua; la pérdida del trabajo y las deudas; y la enfermedad grave o la discapacidad de uno de la familia.",
          },
          {
            consigna: "¿Qué crisis vive cada familia: la migración, el divorcio o la muerte de uno de la familia? Lleva cada frase a su grupo.",
            grupos: ["La migración", "El divorcio de los padres", "La muerte de uno de la familia"],
            frases: [
              { texto: "La madre trabaja aquí y sus hijos se quedaron en su país", grupo: 0 },
              { texto: "La hija de once años ya casi no habla español", grupo: 0 },
              { texto: "Temen que un día detengan al papá por sus papeles", grupo: 0 },
              { texto: "Los papás se separaron, y el hijo calla su dolor", grupo: 1 },
              { texto: "Los niños viven una semana con papá y otra con mamá", grupo: 1 },
              { texto: "Murió la abuela, que vivía con ellos", grupo: 2 },
              { texto: "El papá falleció en un accidente", grupo: 2 },
            ],
            apoyo: "El divorcio de los padres, que los hijos sufren aunque no lo digan",
            explica: "Las crisis más comunes también incluyen la migración, el divorcio de los padres, que los hijos sufren aunque no lo digan, y la muerte de uno de la familia, que se estudia en Duelo y crisis.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, estar presentes: visitar a la familia, escuchar y orar, sin sermones",
            ref: "2 Corintios 1:3-4",
            situacion: "Eres consejero familiar de tu iglesia. A don Julio, padre de tres hijos, lo despidieron del trabajo, y una semana después le encontraron una enfermedad grave.",
            escenas: [
              {
                id: "e1",
                narra: "Vas a visitar a la familia. La esposa llora y los hijos están callados.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Escuchas a la familia y oras con ellos, sin sermones.", valor: 2, explica: "El paso 1 es estar presentes: visitar a la familia, escuchar y orar, sin sermones.", siguiente: "e2" },
                  { texto: "Les explicas por qué Dios permite el sufrimiento en la vida.", valor: 0, explica: "En la crisis no se dan sermones: se está presente, se escucha y se ora.", siguiente: "e1b" },
                  { texto: "Oras con ellos enseguida y te vas pronto, para no incomodar.", valor: 1, explica: "Orar está bien, pero estar presentes también es escuchar a la familia.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La esposa te dice: Ahora no necesitamos un sermón; necesitamos que alguien nos escuche.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pides perdón, te sientas a escuchar y oras con ellos.", valor: 2, explica: "Estar presentes es visitar, escuchar y orar, sin sermones.", siguiente: "e2" },
                  { texto: "Le dices que el sermón es para su bien, y sigues hablando.", valor: 0, explica: "La familia en crisis necesita consuelo: se escucha y se ora, sin sermones.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "La familia no tiene para la renta de este mes ni para la comida.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Organizas un grupo de la iglesia para cubrir lo urgente.", valor: 2, explica: "El paso 2 es lo urgente: la comida, la renta y quién cuida a los niños, con un grupo de la iglesia que se organiza." },
                  { texto: "Les dices que oren, porque Dios va a proveer a su tiempo.", valor: 0, explica: "En la crisis, la familia necesita a Dios y necesita a su iglesia, con consuelo y con ayuda práctica." },
                  { texto: "Les das tú algo de dinero una vez, sin decirle a nadie más.", valor: 1, explica: "Ayudar está bien, pero lo urgente se cubre con un grupo de la iglesia que se organiza." },
                ],
              },
              {
                id: "e3",
                narra: "Pasa un mes. Don Julio sigue en tratamiento, y la familia se siente olvidada.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Alguien de la iglesia los llama cada semana, y revisan qué ayuda falta.", valor: 2, explica: "El paso 6 es el seguimiento: alguien de la iglesia llama cada semana, y se revisa qué ayuda falta." },
                  { texto: "Nada más: ya los ayudaron el primer mes, y ahora les toca seguir solos.", valor: 0, explica: "La iglesia no deja sola a la familia: alguien llama cada semana y se revisa qué ayuda falta." },
                  { texto: "Los visitas cuando te acuerdas, aunque sin un plan fijo.", valor: 1, explica: "Visitarlos está bien, pero el seguimiento es fijo: alguien llama cada semana." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 4, los hijos: explicarles con palabras sencillas lo que pasa, darles rutina y cariño, y avisar a sus maestros si la madre está de acuerdo",
            ref: "Salmos 46:1",
            situacion: "Eres consejero familiar de tu iglesia. Detuvieron al padre de la familia Ruiz por su situación migratoria. La iglesia ya ayuda con la comida y la renta, pero sus tres hijos no entienden lo que pasa.",
            escenas: [
              {
                id: "e1",
                narra: "La madre te pregunta qué decirles a los niños.",
                pregunta: "¿Qué le aconsejas?",
                opciones: [
                  { texto: "Explicarles con palabras sencillas lo que pasa, según su edad.", valor: 2, explica: "A los hijos se les explica con palabras sencillas lo que pasa: la familia que se apoya habla de lo que pasa, según la edad de cada uno.", siguiente: "e2" },
                  { texto: "No decirles nada, para que no sufran, y seguir como si nada pasara.", valor: 0, explica: "Cuando la familia se encierra, cada uno sufre solo y en silencio: se les explica con palabras sencillas.", siguiente: "e1b" },
                  { texto: "Decirles solo que su papá no está, sin explicarles nada más.", valor: 1, explica: "Decirles algo es mejor que callar, pero se les explica con palabras sencillas lo que pasa.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Los niños notan que algo pasa: el mayor no quiere ir a la escuela y el menor llora de noche.",
                pregunta: "¿Qué le aconsejas ahora a la madre?",
                opciones: [
                  { texto: "Hablarles de lo que pasa, con palabras sencillas y con cariño.", valor: 2, explica: "La familia que se apoya habla de lo que pasa, según la edad de cada uno.", siguiente: "e2" },
                  { texto: "Seguir callando, porque con el tiempo a los niños se les va a pasar.", valor: 0, explica: "Callar es encerrarse: cada uno sufre solo y en silencio.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Los niños tienen que seguir yendo a la escuela.",
                pregunta: "¿Qué más le propones?",
                opciones: [
                  { texto: "Darles rutina y cariño, y avisar a sus maestros si ella está de acuerdo.", valor: 2, explica: "El paso 4: darles rutina y cariño, y avisar a sus maestros si la madre está de acuerdo." },
                  { texto: "Avisar a todos los maestros enseguida, aunque ella no quiera que se sepa.", valor: 0, explica: "A los maestros se les avisa si la madre está de acuerdo, no a sus espaldas." },
                  { texto: "Darles rutina y cariño, sin decirle nada a nadie de la escuela.", valor: 1, explica: "La rutina y el cariño ayudan, y también se puede avisar a sus maestros si la madre está de acuerdo." },
                ],
              },
              {
                id: "e3",
                narra: "Una noche, la madre te dice: Siento que Dios nos abandonó.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que Dios es su amparo, y que la iglesia no los dejará solos.", valor: 2, explica: "El paso 5, la fe: recordarles que Dios es su amparo y que la iglesia no los dejará solos." },
                  { texto: "Que eso pasa por falta de fe, y que tiene que orar más fuerte.", valor: 0, explica: "En la crisis se le recuerda a la familia que Dios es su amparo y que la iglesia no la dejará sola." },
                  { texto: "Que la entiendes, y que tú vas a orar por ella esta semana.", valor: 1, explica: "Orar por ella está bien, y también se le recuerda que Dios es su amparo y que la iglesia no los dejará solos." },
                ],
              },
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
            consigna: "Une lo que hace la familia que se encierra con lo que hace, en su lugar, la familia que se apoya.",
            pares: [
              ["Cada uno sufre solo y en silencio", "Hablan de lo que pasa, según la edad de cada uno"],
              ["Rechaza la ayuda por vergüenza", "Acepta la ayuda de la iglesia y de los profesionales"],
              ["Se culpan unos a otros", "Se unen contra el problema"],
              ["Deja de orar", "Ora unida, aunque no entienda todo"],
            ],
            apoyo: "Se encierra: se culpan unos a otros. Se apoya: se unen contra el problema",
            explica: "La familia que se encierra sufre en silencio, rechaza la ayuda por vergüenza, se culpa y deja de orar; la que se apoya habla de lo que pasa, acepta la ayuda de la iglesia y de los profesionales, se une contra el problema y ora unida, aunque no entienda todo.",
          },
          {
            consigna: "La familia Peña está en crisis y se está encerrando. Une cada cosa que hacen con lo que les ayudaría a apoyarse.",
            pares: [
              ["La madre no acepta la comida que trae la iglesia, por vergüenza", "Aceptar la ayuda de la iglesia y de los profesionales"],
              ["Los esposos se echan la culpa del despido", "Unirse contra el problema"],
              ["Nadie habla en la casa de la enfermedad del papá", "Hablar de lo que pasa, según la edad de cada uno"],
              ["Dejaron de orar porque no entienden lo que pasa", "Orar unidos, aunque no entiendan todo"],
            ],
            apoyo: "Se encierra: deja de orar. Se apoya: ora unida, aunque no entienda todo",
            explica: "En lugar de rechazar la ayuda por vergüenza, la familia que se apoya la acepta; en lugar de culparse, se une contra el problema; en lugar de callar, habla de lo que pasa según la edad de cada uno; y en lugar de dejar de orar, ora unida, aunque no entienda todo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "La señora Ríos te dice: Un notario del barrio me cobra mil dólares por arreglar el caso de mi esposo. ¿Lo contrato?",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que busque un abogado de inmigración con licencia o un representante acreditado.", bien: true, explica: "Una ayuda legal segura es un abogado de inmigración con licencia o un representante acreditado de una organización reconocida por el Departamento de Justicia." },
              { texto: "Que lo contrate, porque en Estados Unidos un notario es lo mismo que un abogado.", explica: "En Estados Unidos, un notario público no es un abogado." },
              { texto: "Que lo contrate solo si le cobra menos de lo que le pidió al principio.", explica: "El problema no es el precio: según USCIS, el notario no está autorizado para dar servicios legales de inmigración." },
              { texto: "Que espere sin hacer nada, porque el caso se va a arreglar solo con el tiempo.", explica: "Se busca una ayuda legal segura: un abogado de inmigración con licencia o un representante acreditado." },
            ],
            apoyo: "Paso 3, una ayuda legal segura: un abogado de inmigración con licencia o un representante acreditado de una organización reconocida por el Departamento de Justicia, nunca un notario",
            explica: "Según USCIS, el notario no está autorizado para dar servicios legales de inmigración: solo un abogado o un representante acreditado que trabaje para una organización reconocida por el Departamento de Justicia puede aconsejar y representar a alguien en su caso. Lo legal es una guía general, no un consejo legal.",
          },
          {
            caso: "Un hermano de la iglesia te dice: En la tienda de la esquina un notario ofrece arreglar papeles de inmigración. ¿Es seguro?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no: el notario no está autorizado para servicios legales de inmigración.", bien: true, explica: "Según USCIS, el notario no está autorizado para dar servicios legales de inmigración; muchas familias pierden su dinero y su caso por estas estafas." },
              { texto: "Que sí, porque en Estados Unidos un notario público es un abogado.", explica: "En Estados Unidos, un notario público no es un abogado." },
              { texto: "Que sí, si el notario habla español y atiende rápido a la gente del barrio.", explica: "Que hable español o atienda rápido no cambia nada: el notario no está autorizado para dar servicios legales de inmigración." },
              { texto: "Que pregunte en la tienda si ese notario ya ganó otros casos parecidos al suyo.", explica: "Solo un abogado o un representante acreditado puede aconsejar y representar a alguien en su caso." },
            ],
            apoyo: "Según USCIS, el notario no está autorizado para dar servicios legales de inmigración",
            explica: "Solo un abogado o un representante acreditado que trabaje para una organización reconocida por el Departamento de Justicia puede aconsejar y representar a alguien en su caso. Lo legal es una guía general, no un consejo legal.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cuál es la ayuda legal segura para una familia inmigrante.",
            texto: "Para un caso de inmigración, la ayuda segura es un [[abogado]] con [[licencia]] o un representante acreditado de una organización que reconoce el Departamento de [[Justicia]].",
            distractores: ["notario", "fama", "Estado"],
            errores: {
              notario: "Según USCIS, el notario no está autorizado para dar servicios legales de inmigración.",
              fama: "Lo que se busca es un abogado de inmigración con licencia.",
              Estado: "La organización del representante acreditado está reconocida por el Departamento de Justicia.",
            },
            apoyo: "Paso 3, una ayuda legal segura: un abogado de inmigración con licencia o un representante acreditado de una organización reconocida por el Departamento de Justicia, nunca un notario",
            explica: "La ayuda legal segura es un abogado de inmigración con licencia o un representante acreditado de una organización reconocida por el Departamento de Justicia, nunca un notario.",
          },
          {
            consigna: "Completa lo que pasa con muchas familias que buscan a un notario.",
            texto: "Muchas familias pierden su [[dinero]] y su [[caso]] por las estafas de notarios, y por eso el consejero las orienta a un [[abogado]] con licencia.",
            distractores: ["premio", "idioma", "notario"],
            errores: {
              premio: "Muchas familias pierden su dinero por estas estafas.",
              idioma: "Muchas familias pierden su caso por estas estafas.",
              notario: "Según USCIS, el notario no está autorizado para dar servicios legales de inmigración.",
            },
            apoyo: "Muchas familias pierden su dinero y su caso por estas estafas",
            explica: "En Estados Unidos, un notario público no es un abogado, y muchas familias pierden su dinero y su caso por estas estafas. Por eso se busca un abogado de inmigración con licencia o un representante acreditado.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Acompañar a una familia en crisis es estar presentes, cubrir lo urgente, buscar una ayuda segura",
            ref: "2 Corintios 1:3-4",
            clave: {
              id: "pr-familia-consejeria-2-5-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo acompaña la iglesia, paso a paso, a una familia en crisis?",
              ideas: [
                { id: "presentes", peso: 34, texto: "Está presente: visita a la familia, escucha y ora, sin sermones.", formas: ["presentes", "estar presente*", "visit*", "escuch*", "sin sermon*"] },
                { id: "urgente", peso: 33, texto: "Cubre lo urgente: la comida, la renta y quién cuida a los niños.", formas: ["urgente", "comida", "renta", "quien cuida", "cuid* a los (ninos|hijos)", "ayuda practica"] },
                { id: "solos", peso: 33, texto: "No la deja sola: alguien llama cada semana y se revisa qué ayuda falta.", formas: ["cada semana", "seguimiento", "no (los|la) dej*", "sin dejar*", "llam* cada", "ayuda falta", "no (estan|esta) (solos|sola)"] },
              ],
              modelo: "Primero está presente: visita a la familia, escucha y ora, sin sermones. Después cubre lo urgente, como la comida, la renta y quién cuida a los niños. Y no la deja sola: alguien llama cada semana y revisan qué ayuda falta.",
            },
          },
          {
            apoyo: "La iglesia consuela con el consuelo que recibió",
            ref: "2 Corintios 1:3-4",
            clave: {
              id: "pr-familia-consejeria-2-5-a7-2",
              tipo: "corta",
              pregunta: "Según 2 Corintios 1:3-4, ¿por qué puede la iglesia consolar a una familia en crisis, y con qué la consuela?",
              ideas: [
                { id: "consuelo", peso: 50, texto: "Porque Dios nos consuela para que consolemos a otros: la iglesia consuela con el consuelo que recibió.", formas: ["consuelo que recib*", "dios (nos|los) consuel*", "nos consuela", "consolemos", "consolar a (otros|los|quienes)", "toda consolacion", "padre de misericordias", "recibimos (consuelo|el)"] },
                { id: "practica", peso: 50, texto: "La consuela con palabras y con ayuda práctica, porque la familia necesita a Dios y a su iglesia.", formas: ["ayuda practica", "ayuda concreta", "comida", "renta", "con hechos", "a dios y a su iglesia", "necesita a dios"] },
              ],
              modelo: "Porque Dios es el Padre de misericordias y Dios de toda consolación, y nos consuela para que consolemos a otros: la iglesia consuela con el consuelo que recibió. Y la consuela con palabras y con ayuda práctica, porque en la crisis la familia necesita a Dios y a su iglesia.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. El perdón y la reconciliación en la familia
    "familia-consejeria-2-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hizo José con el mal que le hicieron sus hermanos?", reverso: "No lo negó: lo llamó por su nombre.", apoyo: "José no negó el mal: lo llamó por su nombre" },
              { frente: "Además del mal, ¿qué vio José en su historia?", reverso: "La mano de Dios, que lo encaminó a bien.", apoyo: "José llamó al mal por su nombre, pero vio que Dios lo encaminó a bien y consoló a sus hermanos" },
              { frente: "¿Qué decidió hacer José con los que lo habían herido?", reverso: "Bendecirlos.", apoyo: "Pero vio la mano de Dios y decidió bendecir a los que lo habían herido" },
              { frente: "¿Qué temieron los hermanos cuando murió su padre?", reverso: "Que José se vengara de ellos.", apoyo: "Cuando murió su padre, los hermanos temieron su venganza" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es el perdón, según la lección?", reverso: "Una decisión delante de Dios de soltar la deuda.", apoyo: "El perdón: una decisión delante de Dios de soltar la deuda" },
              { frente: "¿Cómo se reconstruye la confianza?", reverso: "Con el tiempo y con hechos.", apoyo: "La confianza: se reconstruye con el tiempo y con hechos" },
              { frente: "¿Qué necesita la reconciliación?", reverso: "A los dos, y que el que hizo daño reconozca su falta.", apoyo: "Necesita a los dos, y que el que hizo daño reconozca su falta" },
              { frente: "¿Obliga el consejero a alguien a perdonar en una reunión?", reverso: "No: prepara el camino, ora y deja que Dios obre.", apoyo: "El consejero no obliga a nadie a reconciliarse ni a perdonar en una reunión" },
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
            consigna: "Ordena el camino de José y sus hermanos, del primer hecho al último.",
            pasos: [
              "Sus hermanos venden a José para Egipto",
              "Años después, José se da a conocer a sus hermanos",
              "José les dice que Dios lo envió delante de ellos para preservar vida",
              "Muere su padre, y los hermanos temen la venganza de José",
              "José les dice que Dios encaminó a bien el mal, y promete sustentarlos",
            ],
            apoyo: "Sus hermanos habían vendido a José. Años después, él se dio a conocer",
            ref: "Génesis 45:4-5",
            explica: "Sus hermanos vendieron a José; años después él se dio a conocer y les dijo que Dios lo envió para preservación de vida. Cuando murió su padre, ellos temieron su venganza, pero José les dijo que Dios lo encaminó a bien, y prometió sustentarlos.",
          },
          {
            consigna: "Ordena lo que hizo José con sus hermanos, desde que se dio a conocer hasta que los consoló.",
            pasos: [
              "Les dice que es su hermano, el que vendieron para Egipto",
              "Les dice que Dios lo envió delante de ellos para preservar vida",
              "Al morir su padre, sabe que sus hermanos temen su venganza",
              "Les dice que ellos pensaron mal, pero Dios lo encaminó a bien",
              "Les promete sustentarlos, y los consuela hablándoles al corazón",
            ],
            apoyo: "José llamó al mal por su nombre, pero vio que Dios lo encaminó a bien y consoló a sus hermanos",
            ref: "Génesis 50:20-21",
            explica: "José se dio a conocer como el hermano que vendieron, y vio la mano de Dios: lo envió para preservación de vida. Cuando murió su padre y ellos temieron, les dijo que Dios lo encaminó a bien, prometió sustentarlos y los consoló.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "¿Qué hizo Dios con el mal que pensaron los hermanos de José? Toca las palabras que lo dicen.",
            texto: "Vosotros pensasteis mal contra mí, mas Dios [[lo encaminó a bien]]",
            apoyo: "José no negó el mal: lo llamó por su nombre. Pero vio la mano de Dios y decidió bendecir a los que lo habían herido",
            ref: "Génesis 50:20",
            explica: "José llamó al mal por su nombre, «Vosotros pensasteis mal contra mí», pero vio la mano de Dios: «mas Dios lo encaminó a bien».",
          },
          {
            consigna: "Después de prometer que los sustentaría, ¿qué hizo José con sus hermanos? Toca las palabras que lo dicen.",
            texto: "yo os sustentaré a vosotros y a vuestros hijos. Así [[los consoló]], y [[les habló al corazón]]",
            apoyo: "Pero vio la mano de Dios y decidió bendecir a los que lo habían herido",
            ref: "Génesis 50:21",
            explica: "José decidió bendecir a los que lo habían herido: prometió sustentarlos a ellos y a sus hijos, y «Así los consoló, y les habló al corazón».",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Cómo se relacionan el perdón, la confianza y la reconciliación? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "perdon", texto: "El perdón", x: 15, y: 15 },
              { id: "confianza", texto: "La confianza", x: 50, y: 15 },
              { id: "reconciliacion", texto: "La reconciliación", x: 85, y: 15 },
              { id: "uno", texto: "Uno, aunque el otro no cambie", x: 15, y: 85 },
              { id: "tiempo", texto: "El tiempo y los hechos", x: 50, y: 85 },
              { id: "dos", texto: "Los dos", x: 85, y: 85 },
            ],
            enlaces: [
              { de: "perdon", a: "uno", relacion: "lo hace" },
              { de: "confianza", a: "tiempo", relacion: "se reconstruye con" },
              { de: "reconciliacion", a: "dos", relacion: "necesita a" },
            ],
            distractores: ["no necesita a", "se pierde con"],
            apoyo: "El perdón lo hace uno, la confianza se reconstruye con hechos y la reconciliación necesita a los dos",
            explica: "El perdón es una decisión delante de Dios de soltar la deuda: lo hace uno, aunque el otro no cambie. La confianza se reconstruye con el tiempo y con hechos, y la reconciliación necesita a los dos, y que el que hizo daño reconozca su falta.",
          },
          {
            consigna: "Si hubo abuso o violencia en una familia, ¿cómo se relacionan estas ideas? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "perdonar", texto: "Se puede perdonar", x: 15, y: 15 },
              { id: "herida", texto: "La persona herida", x: 50, y: 15 },
              { id: "reconciliacion", texto: "La reconciliación, si llega", x: 85, y: 15 },
              { id: "peligro", texto: "Volver a ponerse en peligro", x: 15, y: 85 },
              { id: "solas", texto: "Reunirse a solas con quien le hizo daño", x: 50, y: 85 },
              { id: "limites", texto: "Límites, tiempo y un cambio de verdad", x: 85, y: 85 },
            ],
            enlaces: [
              { de: "perdonar", a: "peligro", relacion: "sin" },
              { de: "herida", a: "solas", relacion: "no tiene que" },
              { de: "reconciliacion", a: "limites", relacion: "llega con" },
            ],
            distractores: ["está obligada a", "llega sin"],
            apoyo: "Si hubo abuso o violencia, se puede perdonar sin volver a ponerse en peligro",
            explica: "Si hubo abuso o violencia, se puede perdonar sin volver a ponerse en peligro. La persona herida no tiene que reunirse a solas con quien le hizo daño, y la reconciliación, si llega, llega con límites, con tiempo y con un cambio de verdad.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una joven te dice: Mi tío abusó de mí cuando era niña. Ya lo perdoné, y mi familia dice que ahora tengo que reunirme a solas con él.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que puede perdonar sin volver al peligro: no tiene que verlo a solas.", bien: true, explica: "Si hubo abuso, se puede perdonar sin volver a ponerse en peligro: la persona herida no tiene que reunirse a solas con quien le hizo daño." },
              { texto: "Que su familia tiene razón: si perdonó, tiene que reunirse a solas con él.", explica: "El perdón lo hace uno; la reconciliación es otra cosa, y si hubo abuso, la persona herida no tiene que reunirse a solas con quien le hizo daño." },
              { texto: "Que todavía no perdonó de verdad, porque no quiere reunirse con su tío.", explica: "El perdón es una decisión delante de Dios de soltar la deuda; se puede perdonar sin volver a ponerse en peligro." },
              { texto: "Que se reúna con él a solas, pero que lleve su teléfono por si acaso.", explica: "Reunirse a solas, aun con el teléfono, es volver a ponerse en peligro: no tiene que reunirse a solas con quien le hizo daño." },
            ],
            apoyo: "La persona herida no tiene que reunirse a solas con quien le hizo daño",
            explica: "Si hubo abuso o violencia, se puede perdonar sin volver a ponerse en peligro. La reconciliación, si llega, llega con límites, con tiempo y con un cambio de verdad.",
          },
          {
            caso: "Un hombre que fue violento con su esposa te dice: Ya le pedí perdón a Dios y a ella. Quiero volver a la casa con ella y los niños esta semana.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la reconciliación, si llega, llega con límites, tiempo y un cambio de verdad.", bien: true, explica: "Pedir perdón es un paso, pero la reconciliación, si llega, llega con límites, con tiempo y con un cambio de verdad; y la seguridad de los niños va primero." },
              { texto: "Que si ya pidió perdón, su esposa está obligada a recibirlo en la casa esta semana.", explica: "La reconciliación necesita a los dos y no se impone: llega con límites, con tiempo y con un cambio de verdad." },
              { texto: "Que vuelva, y que tú vas a hablar con su esposa para convencerla de recibirlo.", explica: "El consejero no obliga a nadie a reconciliarse: si hubo violencia, la seguridad va primero." },
              { texto: "Que vuelva a la casa, pero que prometa delante de todos no volver a hacerlo.", explica: "Una promesa no basta: la confianza se reconstruye con el tiempo y con hechos, y la seguridad de los niños va primero." },
            ],
            apoyo: "La reconciliación, si llega, llega con límites, con tiempo y con un cambio de verdad",
            explica: "Si hubo violencia, se puede perdonar sin volver a ponerse en peligro, y la seguridad de los niños va primero. La confianza se reconstruye con el tiempo y con hechos, y la reconciliación, si llega, llega con límites, con tiempo y con un cambio de verdad.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 1, preparar a cada uno por separado: escuchar su dolor y preguntarle qué espera de la reunión",
            ref: "Malaquías 4:6",
            titulo: "Don Ramiro y su hijo Esteban",
            relato: [
              "Don Ramiro dejó a su familia cuando su hijo Esteban tenía ocho años. Hoy Esteban tiene treinta, y no se hablan desde hace años.",
              "Don Ramiro quiere pedirle perdón, y los dos aceptan reunirse con el consejero de la iglesia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces antes de la reunión?",
                opciones: [
                  { texto: "Preparo a cada uno por separado: escucho su dolor y lo que espera.", bien: true, explica: "El paso 1 es preparar a cada uno por separado: escuchar su dolor y preguntarle qué espera de la reunión." },
                  { texto: "Los cito a los dos juntos enseguida, para no perder tiempo en preparaciones.", explica: "Antes de reunirlos, se prepara a cada uno por separado." },
                  { texto: "Le pido a Esteban que llegue listo para perdonar a su padre ese día.", explica: "El consejero no obliga a nadie a perdonar en una reunión: prepara el camino." },
                ],
                apoyo: "Paso 1, preparar a cada uno por separado: escuchar su dolor y preguntarle qué espera de la reunión",
                explica: "Antes de la reunión se prepara a cada uno por separado: se escucha su dolor y se le pregunta qué espera de la reunión.",
              },
              {
                tipo: "situacion",
                pregunta: "Al empezar la reunión, ¿qué reglas acuerdan?",
                opciones: [
                  { texto: "Hablar por turnos, sin insultos ni gritos, y pedir una pausa si hace falta.", bien: true, explica: "El paso 2 es acordar las reglas: hablar por turnos, sin insultos ni gritos, y pedir una pausa si hace falta." },
                  { texto: "Que Esteban escuche callado todo lo que su padre le quiera decir en la reunión.", explica: "Los dos hablan por turnos: cada uno cuenta cómo vivió lo que pasó." },
                  { texto: "Que nadie hable del pasado, para no abrir otra vez las heridas viejas.", explica: "En la reunión cada uno cuenta cómo vivió lo que pasó: el pasado se habla, con reglas." },
                ],
                apoyo: "Paso 2, acordar las reglas: hablar por turnos, sin insultos ni gritos, y pedir una pausa si hace falta",
                explica: "Las reglas cuidan la reunión: hablar por turnos, sin insultos ni gritos, y pedir una pausa si hace falta.",
              },
              {
                tipo: "situacion",
                pregunta: "Esteban empieza diciendo: Tú siempre fuiste un mal padre. ¿Qué le pides con calma?",
                opciones: [
                  { texto: "Que cuente cómo vivió lo que pasó, hablando de sí mismo.", bien: true, explica: "El paso 3: que cada uno cuente cómo vivió lo que pasó, hablando de sí mismo y sin acusar." },
                  { texto: "Que siga así, porque necesita sacar todo lo que tiene adentro.", explica: "Se habla de lo que pasó, pero hablando de sí mismo y sin acusar." },
                  { texto: "Que se calle y deje hablar a su padre, que vino a pedir perdón.", explica: "Cada uno habla por turnos: también Esteban cuenta cómo vivió lo que pasó." },
                ],
                apoyo: "Paso 3, que cada uno cuente cómo vivió lo que pasó, hablando de sí mismo y sin acusar",
                explica: "Cada uno cuenta cómo vivió lo que pasó, hablando de sí mismo y sin acusar.",
              },
              {
                tipo: "situacion",
                pregunta: "Don Ramiro dice: Yo me fui, pero tu mamá también tuvo la culpa. ¿Qué le pides?",
                opciones: [
                  { texto: "Que reconozca su propia parte y pida perdón por ella.", bien: true, explica: "El paso 4: que cada uno reconozca su parte, aunque sea pequeña, y pida perdón por ella." },
                  { texto: "Que explique bien todas las culpas que tuvo la madre de Esteban.", explica: "Acusar al otro no ayuda: cada uno reconoce su propia parte." },
                  { texto: "Que no pida perdón, porque eso lo haría ver débil delante de su hijo.", explica: "La reconciliación necesita que el que hizo daño reconozca su falta." },
                ],
                apoyo: "Paso 4, que cada uno reconozca su parte, aunque sea pequeña, y pida perdón por ella",
                explica: "La reconciliación necesita a los dos, y que el que hizo daño reconozca su falta.",
              },
              {
                tipo: "explica",
                apoyo: "El consejero no obliga a nadie a reconciliarse ni a perdonar en una reunión. Prepara el camino, ora y deja que Dios obre en el corazón de cada uno",
                clave: {
                  id: "pr-familia-consejeria-2-6-a6-1",
                  tipo: "corta",
                  pregunta: "Al final, Esteban dice que todavía no está listo para perdonar a su padre. ¿Qué haces como consejero?",
                  ideas: [
                    { id: "obligar", peso: 50, negativa: true, texto: "No lo obligas a perdonar ni a reconciliarse en la reunión.", formas: ["no (lo|le|los) oblig*", "no oblig*", "sin oblig*", "no (lo|le) presion*", "sin presion*", "no (lo|le) fuerz*", "respet* (su|el) (tiempo|decision|proceso)"] },
                    { id: "dios", peso: 50, texto: "Preparas el camino, oras y dejas que Dios obre en su corazón.", formas: ["(orar|oro|ora|oramos|orando|oracion|orare)", "dios obre", "dios (obre|trabaje|actue|haga|toque)", "su corazon", "el corazon", "prepar* el camino"] },
                  ],
                  errores: [
                    { id: "obligar", texto: "El consejero no obliga a nadie a reconciliarse ni a perdonar en una reunión.", formas: ["(lo|le) (obligo|obligare|obligaria|exijo|exigire|exigiria)", "tiene que perdonar*", "debe perdonar*"], anula: "obligar" },
                  ],
                  modelo: "No lo obligo a perdonar ni a reconciliarse en la reunión. Respeto su tiempo, preparo el camino, oro por los dos y dejo que Dios obre en el corazón de cada uno.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 6, un primer paso juntos: una comida, una llamada o una visita a la tumba de su madre, y orar",
            ref: "Romanos 12:18",
            titulo: "Doña Elsa y su nuera Beatriz",
            relato: [
              "Doña Elsa y su nuera Beatriz no se hablan desde la boda, hace dos años. Gabriel, el esposo de Beatriz e hijo de doña Elsa, sufre en medio de las dos.",
              "Las dos aceptan reunirse con el consejero de la iglesia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo preparas la reunión?",
                opciones: [
                  { texto: "Hablo con cada una por separado, escucho su dolor y lo que espera.", bien: true, explica: "El paso 1 es preparar a cada uno por separado: escuchar su dolor y preguntarle qué espera de la reunión." },
                  { texto: "Las reúno de una vez a las dos, para que lo arreglen todo en la primera cita.", explica: "Antes de reunirlas, se prepara a cada una por separado." },
                  { texto: "Hablo solo con Gabriel, que las conoce bien a las dos y sabe lo que pasa.", explica: "Se escucha a cada una: su dolor y lo que espera de la reunión." },
                ],
                apoyo: "Paso 1, preparar a cada uno por separado: escuchar su dolor y preguntarle qué espera de la reunión",
                explica: "Antes de reunirlas, el consejero prepara a cada una por separado: escucha su dolor y le pregunta qué espera.",
              },
              {
                tipo: "situacion",
                pregunta: "En la reunión, Beatriz empieza a gritar. ¿Qué haces?",
                opciones: [
                  { texto: "Les recuerdo las reglas, sin gritos, y propongo una pausa.", bien: true, explica: "Las reglas son hablar por turnos, sin insultos ni gritos, y pedir una pausa si hace falta." },
                  { texto: "Dejo que grite todo lo que quiera, porque así se desahoga mejor.", explica: "Se acordó hablar sin insultos ni gritos: se pide una pausa si hace falta." },
                  { texto: "Termino la reunión y les digo que no hay nada que hacer con ellas.", explica: "Una pausa permite seguir: no hace falta terminar la reunión." },
                ],
                apoyo: "Paso 2, acordar las reglas: hablar por turnos, sin insultos ni gritos, y pedir una pausa si hace falta",
                explica: "Cuando la reunión se calienta, se recuerdan las reglas y se pide una pausa si hace falta.",
              },
              {
                tipo: "situacion",
                pregunta: "Doña Elsa reconoce que criticó a Beatriz delante de la familia. ¿Qué sigue?",
                opciones: [
                  { texto: "Que pida perdón por su parte, y que Beatriz también reconozca la suya.", bien: true, explica: "Cada uno reconoce su parte, aunque sea pequeña, y pide perdón por ella." },
                  { texto: "Que Beatriz aproveche para decirle que ella tiene toda la culpa de lo que pasó.", explica: "No se acusa: cada una reconoce su propia parte." },
                  { texto: "Que no hablen más de eso, porque reconocerlo ya fue suficiente por hoy.", explica: "Reconocer la falta es un paso, y cada una pide perdón por su parte." },
                ],
                apoyo: "Paso 4, que cada uno reconozca su parte, aunque sea pequeña, y pida perdón por ella",
                explica: "En la reunión cada uno reconoce su parte, aunque sea pequeña, y pide perdón por ella.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, un primer paso juntos: una comida, una llamada o una visita a la tumba de su madre, y orar",
                clave: {
                  id: "pr-familia-consejeria-2-6-a6-2",
                  tipo: "corta",
                  pregunta: "¿Cómo terminas la reunión entre doña Elsa y Beatriz?",
                  ideas: [
                    { id: "paso", peso: 50, texto: "Con un primer paso juntas, como una comida, una llamada o una visita.", formas: ["primer paso", "una comida", "comer juntas", "almorz*", "cenar", "una cena", "una llamada", "llamar*", "una visita", "visit*"] },
                    { id: "orar", peso: 50, texto: "Y orando juntos.", formas: ["(orar|oramos|oran|orando|oraremos|oremos|oracion|oro|ore)"] },
                  ],
                  modelo: "Les propongo un primer paso juntas, como una comida en familia, una llamada o una visita esta semana. Y antes de despedirnos, oramos juntos por la familia.",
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
            apoyo: "Paso 5, separar el asunto práctico: la casa se resuelve con un acuerdo justo y, si hace falta, con un abogado",
            ref: "Romanos 12:18",
            clave: {
              id: "pr-familia-consejeria-2-6-a7-1",
              tipo: "corta",
              pregunta: "Dos hermanos de tu iglesia están peleados por la herencia de su padre. ¿Cómo preparas y diriges su reunión de reconciliación?",
              ideas: [
                { id: "separado", peso: 35, texto: "Preparo a cada uno por separado: escucho su dolor y lo que espera de la reunión.", formas: ["por separado", "separad*", "su dolor", "que espera"] },
                { id: "reglas", peso: 30, texto: "Acordamos reglas: hablar por turnos, sin insultos ni gritos, y pedir una pausa si hace falta.", formas: ["reglas", "por turnos", "sin (insultos|gritos)", "pausa*"] },
                { id: "practico", peso: 35, texto: "Separo el asunto práctico: la herencia se resuelve con un acuerdo justo y, si hace falta, con un abogado.", formas: ["acuerdo justo", "abogado", "asunto practico", "separ* (el|la) (asunto|herencia|tema)", "herencia se (resuelve|arregla|reparte)"] },
              ],
              modelo: "Primero preparo a cada uno por separado: escucho su dolor y lo que espera. En la reunión acordamos reglas: hablar por turnos, sin insultos ni gritos, y pedir una pausa si hace falta. Y separo el asunto práctico: la herencia se resuelve con un acuerdo justo o con un abogado.",
            },
          },
          {
            apoyo: "El consejero no obliga a nadie a reconciliarse ni a perdonar en una reunión",
            ref: "Malaquías 4:6",
            clave: {
              id: "pr-familia-consejeria-2-6-a7-2",
              tipo: "corta",
              pregunta: "Un hermano te pide que obligues a su hermana a perdonarlo en la reunión. ¿Qué le explicas sobre lo que hace el consejero?",
              ideas: [
                { id: "obligar", peso: 50, negativa: true, texto: "Que el consejero no obliga a nadie a reconciliarse ni a perdonar en una reunión.", formas: ["no oblig*", "no (la|lo|le|los) oblig*", "a nadie", "sin oblig*", "no (la|lo|le) fuerz*", "no (la|lo|le) presion*"] },
                { id: "camino", peso: 50, texto: "Que prepara el camino, ora y deja que Dios obre en el corazón de cada uno.", formas: ["prepar* el camino", "dios obre", "dios (obre|trabaje|actue|haga|toque)", "corazon", "(orar|oro|ora|oramos|orando|oracion|orare)"] },
              ],
              errores: [
                { id: "obligar", texto: "El consejero no obliga a nadie a reconciliarse ni a perdonar en una reunión.", formas: ["(la|lo|le) (obligo|obligare|obligaria|voy) a perdon*", "tiene que perdonar*", "debe perdonar*", "(hay|habria) que obligar*"], anula: "obligar" },
              ],
              modelo: "Le explico que el consejero no obliga a nadie a reconciliarse ni a perdonar en una reunión. Prepara el camino, ora por los dos y deja que Dios obre en el corazón de cada uno.",
            },
          },
        ],
      },
    ],
  },
};
