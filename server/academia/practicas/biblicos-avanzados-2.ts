/**
 * Las prácticas de la materia `biblicos-avanzados-2` (especialidad Estudios bíblicos avanzados): Hechos, la misión de la
 * iglesia primitiva. Hechas solo con lo que dice cada lección (server/academia/contenido/biblicos-avanzados-2.ts), con la
 * guía de docs/academia-practicas.md.
 *
 * En las situaciones, quien decide enseña la Biblia en una clase o dirige un grupo de estudio, y las buenas opciones son
 * las de la lección. Las líneas del tiempo usan solo las fechas que da el texto de la lección; la de los resúmenes del
 * crecimiento, que no tienen fecha, usa sus citas. La postura del ministerio sobre las lenguas y el bautismo en el
 * Espíritu queda para su declaración de fe: nada pregunta por las dos lecturas (ni por las lenguas como señal inicial) y
 * el objetivo 3 de la lección 3 se practica solo con lo que la lección afirma sin reservas: lo que relatan los pasajes, en
 * qué coinciden las dos lecturas, presentarlas con respeto y sin burlarse de ninguna, distinguir lo que el texto dice de
 * lo que cada tradición concluye y no medir la espiritualidad de un hermano por una sola experiencia. No repite las
 * prácticas de n3-evangelios-hechos, evangelismo-misiones-3 ni n3-espiritu-santo.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_BIBLICOS_AVANZADOS_2: PracticasMateria = {
  materia: "biblicos-avanzados-2",
  mision: {
    titulo: "Hechos a fondo: un estudio para tu iglesia",
    intro:
      "Tu pastor te pidió dar un estudio a fondo del libro de los Hechos a los maestros y a los líderes de grupo de la iglesia. Vas a enseñarles a confiar en Lucas, historiador y teólogo; a seguir el plan de Hechos 1:8 y sus resúmenes del crecimiento; a comparar con respeto los relatos del Espíritu; a resolver los desacuerdos como el concilio de Jerusalén; a abrir grupos nuevos con el método de Pablo, y a ver en sus juicios y en el final abierto del libro la misión que sigue. Repasa las seis lecciones para tener lista cada clase.",
    cierre:
      "Ya puedes enseñar Hechos a fondo: confiar en la Palabra que Lucas investigó con cuidado, ser testigo en tu Jerusalén, tu Judea, tu Samaria y hasta lo último de la tierra, estudiar con respeto los relatos del Espíritu, resolver los desacuerdos con la Palabra, el Espíritu y el amor, servir en equipo formando a otros y dar testimonio también en las pruebas. La historia sigue abierta en la misión de la iglesia.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Lucas, historiador y teólogo
    "biblicos-avanzados-2-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿De qué obra es Hechos la segunda parte?", reverso: "De una obra en dos tomos: el primero es el evangelio de Lucas.", apoyo: "Hechos es la segunda parte de una obra en dos tomos" },
              { frente: "¿Qué cuenta Hechos, a diferencia del evangelio de Lucas?", reverso: "Lo que Jesús siguió haciendo por medio de su Espíritu y de su iglesia.", apoyo: "Hechos, lo que siguió haciendo por medio de su Espíritu y de su iglesia" },
              { frente: "¿Cómo llama Pablo a Lucas?", reverso: "El médico amado.", apoyo: "Un médico, compañero de Pablo, a quien él llama el médico amado" },
              { frente: "Cuando muchos dejaron a Pablo, ¿quién se quedó con él?", reverso: "Solo Lucas: fue fiel hasta el final.", apoyo: "cuando muchos dejaron a Pablo, solo Lucas estaba con él" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Con quiénes habló Lucas para escribir su obra?", reverso: "Con los que vieron los hechos con sus ojos.", apoyo: "Habló con los que vieron los hechos con sus ojos" },
              { frente: "¿Para qué escribió Lucas por orden?", reverso: "Para que Teófilo conociera bien la verdad.", apoyo: "para que Teófilo conociera bien la verdad" },
              { frente: "¿Quién era, quizá, Teófilo?", reverso: "Un hombre de posición que ya había sido instruido en la fe.", apoyo: "quizá un hombre de posición que ya había sido instruido en la fe" },
              { frente: "¿Desde cuándo la tradición atribuye a Lucas el tercer evangelio y Hechos?", reverso: "Desde Ireneo, en el siglo II.", apoyo: "La tradición antigua, desde Ireneo en el siglo II, le atribuye el tercer evangelio y Hechos" },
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
            consigna: "Hechos empieza mirando atrás. ¿Cómo llama Lucas a su primer libro, y a quién le escribe? Toca las palabras que lo dicen.",
            texto: "En el [[primer tratado]], oh [[Teófilo]], hablé acerca de todas las cosas que Jesús comenzó a hacer y a enseñar",
            apoyo: "Hechos es la segunda parte de una obra en dos tomos",
            ref: "Hechos 1:1",
            explica: "Lucas llama a su evangelio el primer tratado y le escribe a Teófilo: Hechos es la segunda parte de una obra en dos tomos.",
          },
          {
            consigna: "Lucas cuenta cómo preparó su obra. ¿Cómo investigó, y desde dónde? Toca las palabras que lo dicen.",
            texto: "[[con diligencia]] todas las cosas [[desde su origen]]",
            apoyo: "Lucas no inventó una historia",
            ref: "Lucas 1:3",
            explica: "Lucas no inventó una historia: investigó «con diligencia todas las cosas desde su origen» y escribió «por orden», para que Teófilo conociera bien la verdad.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre las huellas del historiador tiene un error. Tócala.",
            frases: [
              "En los pasajes en nosotros, el autor se cuenta dentro del grupo.",
              "Una carta de Claudio grabada en Delfos nombra procónsul a Galión.",
              "El título de politarcas aparece en inscripciones de Egipto.",
              "Lucas llama procónsul al gobernador de Chipre.",
            ],
            malo: 2,
            correccion: "El título de politarcas aparece en inscripciones de Tesalónica y de Macedonia.",
            apoyo: "Los politarcas: el título que Lucas da a las autoridades de Tesalónica (Hechos 17:6) aparece en inscripciones de esa ciudad y de Macedonia",
            ref: "Hechos 17:6",
            explica: "El título que Lucas da a las autoridades de Tesalónica, politarcas, aparece en inscripciones de esa ciudad y de Macedonia, algunas del tiempo de Augusto.",
          },
          {
            consigna: "Una de estas frases sobre los datos que confirman a Lucas tiene un error. Tócala.",
            frases: [
              "Galión fue procónsul de Acaya hacia el 51 y el 52.",
              "Galión es el punto más firme para fechar la vida de Pablo.",
              "Chipre y Acaya eran provincias gobernadas por el senado de Roma.",
              "En Hechos 16:10, el relato pasa de nosotros a ellos.",
            ],
            malo: 3,
            correccion: "En Hechos 16:10, el relato pasa de ellos a nosotros: «en seguida procuramos partir para Macedonia».",
            apoyo: "De pronto el relato pasa de ellos a nosotros",
            ref: "Hechos 16:10",
            explica: "En Hechos 16:10 el relato pasa de ellos a nosotros: es uno de los pasajes en primera persona del plural, donde el autor parece contar lo que vivió junto a Pablo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 4, explicar que la arqueología no prueba la fe, pero muestra que Lucas fue un historiador cuidadoso",
            ref: "Lucas 1:1-4",
            titulo: "¿Y si Hechos es una leyenda?",
            relato: [
              "Das una clase de Biblia para jóvenes, y esta semana empiezan el libro de los Hechos.",
              "Un joven levanta la mano: En la escuela me dijeron que Hechos es una leyenda bonita. ¿Por qué debería confiar en lo que cuenta?",
              "Decides responderle con calma y con la Biblia abierta, paso a paso.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué texto lees primero con él?",
                opciones: [
                  { texto: "Lucas 1:1-4, donde Lucas dice que investigó con diligencia.", bien: true, explica: "Es el primer paso: Lucas no inventó una historia; investigó con diligencia y escribió por orden." },
                  { texto: "Ninguno: le digo que la fe no necesita hacerse esas preguntas.", explica: "Lucas mismo cuenta lo que pasó para que el lector conozca bien la verdad (Lucas 1:4): se responde con la Biblia abierta." },
                  { texto: "Hechos 2, para que el poder de Pentecostés lo convenza de todo.", explica: "Para mostrar por qué confiar en Hechos se empieza por Lucas 1:1-4: Lucas investigó con diligencia y escribió por orden." },
                ],
                apoyo: "Paso 1, leer Lucas 1:1-4: Lucas investigó con diligencia y escribió por orden",
                explica: "Lucas no inventó una historia: investigó «con diligencia todas las cosas desde su origen» y escribió «por orden».",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le muestras después en el mismo libro de Hechos?",
                opciones: [
                  { texto: "Los pasajes en nosotros, donde el autor se cuenta en el grupo.", bien: true, explica: "Los pasajes en nosotros dejan ver que el autor estuvo en muchos de los viajes que cuenta." },
                  { texto: "Los milagros más grandes, para que se asombre y deje de dudar.", explica: "El paso que sigue es mostrar los pasajes en nosotros: el autor estuvo en muchos de los viajes que cuenta." },
                  { texto: "Un comentario moderno que diga que todo es cierto, sin abrir Hechos.", explica: "Se muestra en el mismo libro: en los pasajes en nosotros el autor se cuenta dentro del grupo." },
                ],
                apoyo: "Paso 2, mostrar los pasajes en nosotros: el autor estuvo en muchos de los viajes que cuenta",
                explica: "En pasajes como Hechos 16:10 el relato pasa de ellos a nosotros: el autor parece contar lo que vivió junto a Pablo.",
              },
              {
                tipo: "situacion",
                pregunta: "El joven pide un dato que confirme a Lucas fuera de la Biblia. ¿Cuál le das?",
                opciones: [
                  { texto: "Galión: una carta de Claudio grabada en Delfos lo nombra procónsul.", bien: true, explica: "Es un dato que confirma otra fuente, y el punto más firme para fechar la vida de Pablo." },
                  { texto: "Que todos los estudiosos aceptan, sin discusión, que el autor viajó con Pablo.", explica: "No exageres los datos: algunos estudiosos discuten si el autor viajó de verdad con Pablo." },
                  { texto: "Que la iglesia siempre lo ha creído, y que eso ya es una prueba histórica.", explica: "Lo que pide el joven es un dato de otra fuente, como Galión, nombrado en una carta grabada en Delfos." },
                ],
                apoyo: "Paso 3, mostrar un dato que confirma otra fuente: Galión, procónsul de Acaya, nombrado en una carta grabada en Delfos",
                explica: "Una carta del emperador Claudio grabada en Delfos nombra procónsul a Galión, y permite fechar su gobierno hacia el 51 y el 52.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, explicar que la arqueología no prueba la fe, pero muestra que Lucas fue un historiador cuidadoso",
                clave: {
                  id: "pr-biblicos-avanzados-2-1-a4-1",
                  tipo: "corta",
                  pregunta: "¿Qué le dirás al joven sobre lo que muestran esos datos, y a qué lo invitarás al final?",
                  ideas: [
                    { id: "noprueba", peso: 35, negativa: true, texto: "Que la arqueología no prueba la fe.", formas: ["no prueba* la fe", "no (demuestra|prueba|reemplaza) (la|nuestra) fe", "la fe no depende", "la fe no se prueba", "fe no se demuestra", "no (es|son) (una|la) prueba de la fe"] },
                    { id: "cuidadoso", peso: 35, texto: "Que esos datos muestran que Lucas fue un historiador cuidadoso.", formas: ["historiador cuidadoso", "cuidadoso", "con cuidado", "cuid* (los|sus) (datos|nombres|lugares|detalles)", "digno de confianza", "confiable", "se puede confiar", "podemos confiar"] },
                    { id: "leer", peso: 30, texto: "Que lo invitarás a leer Hechos completo, como Teófilo, para conocer bien la verdad.", formas: ["(leer|lea|leamos|leerlo) (hechos|todo|completo)", "(leer|lea|leamos) el libro", "hechos complet*", "libro complet*", "como teofilo", "conoc* bien la verdad", "conozca la verdad"] },
                  ],
                  errores: [
                    { id: "prueba", texto: "La arqueología no prueba la fe, pero muestra que Lucas fue un historiador cuidadoso.", formas: ["arqueologia prueba la fe", "(prueba|demuestra) toda (la|nuestra) fe", "prueba que todo es cierto"], anula: "noprueba" },
                  ],
                  modelo: "Le diré que la arqueología no prueba la fe, pero muestra que Lucas fue un historiador cuidadoso. Y lo invitaré a leer Hechos completo, como Teófilo, para conocer bien la verdad.",
                },
              },
            ],
          },
          {
            apoyo: "No exageres los datos: algunos estudiosos discuten si el autor viajó de verdad con Pablo",
            ref: "Hechos 16:10",
            titulo: "La alumna que estudia historia",
            relato: [
              "En el grupo de estudio bíblico que diriges hay una alumna que estudia historia en la universidad.",
              "Te dice: Me gusta Hechos, pero en mis clases dicen que no se puede confiar en él como historia. ¿Tú qué piensas?",
              "Le prometes una respuesta honesta para la próxima reunión.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué texto empiezas tu respuesta?",
                opciones: [
                  { texto: "Con Lucas 1:1-4: investigó con diligencia y escribió por orden.", bien: true, explica: "Lucas no inventó una historia: dice que investigó con diligencia y que escribió por orden." },
                  { texto: "Con un video que asegura que la arqueología ya probó toda la fe.", explica: "La arqueología no prueba la fe; además, conviene empezar por lo que dice Lucas en Lucas 1:1-4." },
                  { texto: "Con un versículo suelto que diga que toda la Biblia es verdad.", explica: "Para hablar de Hechos como historia, se empieza por Lucas 1:1-4: Lucas investigó con diligencia y escribió por orden." },
                ],
                apoyo: "Paso 1, leer Lucas 1:1-4: Lucas investigó con diligencia y escribió por orden",
                explica: "Lucas habló con los que vieron los hechos con sus ojos y escribió para que Teófilo conociera bien la verdad.",
              },
              {
                tipo: "situacion",
                pregunta: "Ella pregunta qué dato de Hechos confirman otras fuentes. ¿Qué le muestras?",
                opciones: [
                  { texto: "El título de politarcas, que aparece en inscripciones de Tesalónica.", bien: true, explica: "El título que Lucas da a las autoridades de Tesalónica aparece en inscripciones de esa ciudad y de Macedonia." },
                  { texto: "Que los milagros de Pablo quedaron grabados en inscripciones de Roma.", explica: "Lo que aparece en inscripciones de Tesalónica y Macedonia es el título de politarcas que Lucas da a sus autoridades." },
                  { texto: "Que Hechos trae muchos nombres, y que eso ya prueba todo lo que cuenta.", explica: "La arqueología no prueba la fe, pero muestra que Lucas fue un historiador cuidadoso, como con el título de politarcas." },
                ],
                apoyo: "Los politarcas: el título que Lucas da a las autoridades de Tesalónica (Hechos 17:6) aparece en inscripciones de esa ciudad y de Macedonia",
                explica: "Lucas usa el título correcto: los politarcas de Tesalónica aparecen en inscripciones de esa ciudad y de Macedonia, algunas del tiempo de Augusto.",
              },
              {
                tipo: "situacion",
                pregunta: "Ella te dice: Algunos estudiosos discuten si el autor viajó de verdad con Pablo. ¿Qué haces?",
                opciones: [
                  { texto: "Lo reconozco, y le presento las evidencias con honestidad.", bien: true, explica: "No exageres los datos: presenta las evidencias con honestidad; el cuidado de Lucas habla por sí mismo." },
                  { texto: "Le digo que eso es falso y que nadie serio lo pone en duda.", explica: "Algunos estudiosos discuten si el autor viajó de verdad con Pablo: no exageres los datos." },
                  { texto: "Cambio de tema, para que esas dudas no la hagan perder la fe.", explica: "Presenta las evidencias con honestidad; el cuidado de Lucas habla por sí mismo." },
                ],
                apoyo: "Presenta las evidencias con honestidad; el cuidado de Lucas habla por sí mismo",
                explica: "No exageres los datos: algunos estudiosos discuten si el autor viajó de verdad con Pablo. Presenta las evidencias con honestidad; el cuidado de Lucas habla por sí mismo.",
              },
              {
                tipo: "explica",
                apoyo: "Reconocer en Hechos las huellas de un historiador cuidadoso: los pasajes en nosotros y los datos que confirman otras fuentes",
                clave: {
                  id: "pr-biblicos-avanzados-2-1-a4-2",
                  tipo: "corta",
                  pregunta: "¿Qué dos huellas de un historiador cuidadoso le mostrarás en Hechos?",
                  ideas: [
                    { id: "nosotros", peso: 50, texto: "Los pasajes en nosotros, donde el autor se cuenta dentro del grupo.", formas: ["pasajes en nosotros", "en nosotros", "primera persona", "de ellos a nosotros", "dentro del grupo", "(viajo|estuvo|andaba) con pablo", "estuvo en (los|muchos) viajes"] },
                    { id: "fuentes", peso: 50, texto: "Los datos que confirman otras fuentes, como Galión en la carta de Delfos o los politarcas de las inscripciones.", formas: ["galion", "delfos", "politarcas", "inscripcion*", "proconsul", "carta de claudio", "otras fuentes", "titulos correctos"] },
                  ],
                  modelo: "Le mostraré los pasajes en nosotros, donde el autor se cuenta dentro del grupo. Y los datos que confirman otras fuentes: Galión, procónsul de Acaya, nombrado en una carta grabada en Delfos, y los politarcas de las inscripciones.",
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
            consigna: "¿Muestra a Lucas como historiador o como teólogo? Lleva cada frase a su grupo.",
            grupos: ["Lucas, historiador", "Lucas, teólogo"],
            frases: [
              { texto: "Cuida los nombres de las autoridades", grupo: 0 },
              { texto: "Cuida los lugares y los viajes", grupo: 0 },
              { texto: "Cuida los tiempos de lo que cuenta", grupo: 0 },
              { texto: "Escoge y ordena lo que cuenta para enseñar", grupo: 1 },
              { texto: "Muestra que el Espíritu guía la misión", grupo: 1 },
              { texto: "Enseña que el evangelio es para todos", grupo: 1 },
              { texto: "Muestra que nada puede detener el evangelio", grupo: 1 },
            ],
            apoyo: "Como teólogo, escoge y ordena lo que cuenta para enseñar",
            ref: "Hechos 1:8",
            explica: "Como historiador, Lucas cuida los lugares, los nombres, los viajes y los tiempos; como teólogo, escoge y ordena lo que cuenta para enseñar: el Espíritu guía la misión, el evangelio es para todos y nada lo puede detener.",
          },
          {
            consigna: "¿Es el cuidado del historiador o la enseñanza del teólogo? Lleva cada frase a su grupo.",
            grupos: ["El cuidado del historiador", "La enseñanza del teólogo"],
            frases: [
              { texto: "Llama procónsul al gobernador de Acaya", grupo: 0 },
              { texto: "Da su título correcto a las autoridades de Tesalónica", grupo: 0 },
              { texto: "Cuenta los viajes de Pablo con sus lugares", grupo: 0 },
              { texto: "Jesús resucitado sigue obrando en la iglesia", grupo: 1 },
              { texto: "El Espíritu guía la misión de la iglesia", grupo: 1 },
              { texto: "El evangelio avanza y nada lo puede detener", grupo: 1 },
            ],
            apoyo: "Como historiador, Lucas cuida los lugares, los nombres, los viajes y los tiempos",
            ref: "Hechos 28:31",
            explica: "Llamar procónsul al gobernador de Acaya o dar su título a las autoridades de Tesalónica es el cuidado del historiador; mostrar que Jesús sigue obrando por su Espíritu y que nada detiene el evangelio es la enseñanza del teólogo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre Lucas como teólogo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La palabra comenzó, en Hechos 1:1, deja ver la idea del libro.", verdad: true, explica: "Jesús comenzó a hacer y a enseñar, y sigue obrando por su Espíritu en la iglesia: esa es la idea del libro.", apoyo: "La palabra comenzó deja ver la idea del libro", ref: "Hechos 1:1" },
              { texto: "Lucas solo junta datos; no quiere enseñar nada con lo que cuenta.", verdad: false, explica: "Como teólogo, Lucas escoge y ordena lo que cuenta para enseñar.", apoyo: "Como teólogo, escoge y ordena lo que cuenta para enseñar" },
              { texto: "Hechos muestra a Jesús resucitado obrando por su Espíritu en la iglesia.", verdad: true, explica: "Como teólogo, Lucas muestra que Jesús sigue obrando por su Espíritu en la iglesia.", apoyo: "Jesús resucitado sigue obrando por su Espíritu en la iglesia", ref: "Hechos 1:1-3" },
            ],
          },
          {
            consigna: "Sobre el historiador y el teólogo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En Lucas, contar lo que pasó y enseñar la verdad van juntos.", verdad: true, explica: "Las dos cosas van juntas: Lucas cuenta lo que pasó para que el lector conozca bien la verdad.", apoyo: "Las dos cosas van juntas: Lucas cuenta lo que pasó para que el lector conozca bien la verdad", ref: "Lucas 1:4" },
              { texto: "Para enseñar mejor, Lucas descuida los nombres y los lugares.", verdad: false, explica: "Como historiador, Lucas cuida los lugares, los nombres, los viajes y los tiempos.", apoyo: "Como historiador, Lucas cuida los lugares, los nombres, los viajes y los tiempos" },
              { texto: "Según Hechos, la persecución logra detener el evangelio.", verdad: false, explica: "Como teólogo, Lucas muestra que el evangelio es para todos y que nada lo puede detener (Hechos 1:8; 28:31).", apoyo: "el Espíritu guía la misión, el evangelio es para todos y nada lo puede detener", ref: "Hechos 28:31" },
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
            apoyo: "Lucas, el médico amado y compañero de Pablo, escribió Hechos como segunda parte de su evangelio, después de investigar con diligencia",
            ref: "Lucas 1:1-4",
            clave: {
              id: "pr-biblicos-avanzados-2-1-a7-1",
              tipo: "corta",
              pregunta: "¿Quién escribió Hechos, y para qué lo escribió, según Lucas 1:1-4 y Hechos 1:1-3?",
              ideas: [
                { id: "autor", peso: 40, texto: "Lo escribió Lucas, el médico amado y compañero de Pablo, como segunda parte de su evangelio.", formas: ["medico amado", "companero de pablo", "acompan* a pablo", "segunda parte", "dos tomos", "segundo tomo", "primer tratado", "lo escribio lucas", "lucas lo escribio", "(fue|era) lucas"] },
                { id: "investigo", peso: 30, texto: "Investigó con diligencia, habló con los testigos y escribió por orden.", formas: ["investig*", "diligen*", "por orden", "testigos", "los que vieron", "con cuidado"] },
                { id: "verdad", peso: 30, texto: "Lo escribió para que Teófilo conociera bien la verdad.", formas: ["conoc* bien la verdad", "conoc* la verdad", "supiera la verdad", "sepa la verdad", "teofilo"] },
              ],
              modelo: "Lo escribió Lucas, el médico amado y compañero de Pablo, como segunda parte de su evangelio. Investigó con diligencia y escribió por orden, para que Teófilo conociera bien la verdad.",
            },
          },
          {
            apoyo: "Hechos es la segunda parte de una obra en dos tomos",
            ref: "Hechos 1:1-3",
            clave: {
              id: "pr-biblicos-avanzados-2-1-a7-2",
              tipo: "corta",
              pregunta: "Un alumno de tu clase cree que Hechos es un libro suelto, sin relación con los evangelios. ¿Qué le explicas sobre su autor y su propósito?",
              ideas: [
                { id: "tomos", peso: 40, texto: "Hechos es la segunda parte de una obra en dos tomos: el evangelio cuenta lo que Jesús comenzó a hacer, y Hechos, lo que siguió haciendo.", formas: ["segunda parte", "dos tomos", "segundo tomo", "primer tratado", "continua*", "(sigue|siguio) (haciendo|obrando)", "comenzo a hacer"] },
                { id: "lucas", peso: 30, texto: "Su autor es Lucas, el médico amado y compañero de Pablo.", formas: ["lucas", "medico amado", "companero de pablo", "acompan* a pablo"] },
                { id: "verdad", peso: 30, texto: "Lo escribió para que Teófilo conociera bien la verdad.", formas: ["conoc* bien la verdad", "conoc* la verdad", "supiera la verdad", "sepa la verdad", "teofilo"] },
              ],
              modelo: "Hechos es la segunda parte de una obra en dos tomos: el evangelio cuenta lo que Jesús comenzó a hacer, y Hechos, lo que siguió haciendo. Su autor es Lucas, compañero de Pablo, y escribió para que Teófilo conociera bien la verdad.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. El plan del libro: hasta lo último de la tierra
    "biblicos-avanzados-2-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué dio Jesús a sus discípulos antes de subir al cielo?", reverso: "Un mapa: Jerusalén, Judea, Samaria y lo último de la tierra.", apoyo: "Antes de subir al cielo, Jesús dio a sus discípulos un mapa" },
              { frente: "¿Qué tres cosas es Hechos 1:8 para el libro?", reverso: "La promesa, la tarea y el plan del libro.", apoyo: "Es la promesa, la tarea y el plan del libro" },
              { frente: "Según Hechos 1:8, ¿qué viene primero y qué viene después?", reverso: "Primero el poder del Espíritu, después el testimonio.", apoyo: "primero el poder del Espíritu, después el testimonio" },
              { frente: "¿Hasta qué ciudad sigue Hechos el mapa de Jesús?", reverso: "Hasta Roma, la capital del imperio.", apoyo: "Hechos sigue ese mapa paso a paso, desde Jerusalén hasta Roma, la capital del imperio" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué cuenta la primera parte de Hechos, la de Jerusalén?", reverso: "Pentecostés, la primera iglesia, la persecución y Esteban.", apoyo: "Jerusalén (capítulos 1 al 7): Pentecostés, la primera iglesia, la persecución y Esteban" },
              { frente: "¿Qué cuenta la segunda parte, la de Judea y Samaria?", reverso: "Felipe en Samaria, la conversión de Saulo, Cornelio y la iglesia de Antioquía.", apoyo: "Judea y Samaria (capítulos 8 al 12): Felipe en Samaria, la conversión de Saulo, Pedro en la casa de Cornelio y la iglesia de Antioquía" },
              { frente: "¿Qué cuenta la tercera parte, hasta lo último de la tierra?", reverso: "Los viajes de Pablo y su llegada a Roma.", apoyo: "Hasta lo último de la tierra (capítulos 13 al 28): los viajes de Pablo y su llegada a Roma" },
              { frente: "¿Quiénes son los personajes principales de la tercera parte?", reverso: "Pablo, Bernabé, Silas y Lucas.", apoyo: "Pablo, Bernabé, Silas y Lucas" },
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
            consigna: "¿En qué parte del plan de Hechos 1:8 se cuenta? Lleva cada frase a su grupo.",
            grupos: ["Jerusalén (capítulos 1 al 7)", "Judea y Samaria (8 al 12)", "Lo último de la tierra (13 al 28)"],
            frases: [
              { texto: "Pentecostés y la primera iglesia", grupo: 0 },
              { texto: "La persecución y Esteban", grupo: 0 },
              { texto: "Felipe sale a predicar a Cristo", grupo: 1 },
              { texto: "La conversión de Saulo", grupo: 1 },
              { texto: "Pedro en la casa de Cornelio", grupo: 1 },
              { texto: "La iglesia de Antioquía", grupo: 1 },
              { texto: "Los viajes de Pablo", grupo: 2 },
              { texto: "La llegada de Pablo a Roma", grupo: 2 },
            ],
            apoyo: "Hechos 1:8 es el plan del libro",
            ref: "Hechos 1:8",
            explica: "Jerusalén (capítulos 1 al 7) cuenta Pentecostés, la primera iglesia, la persecución y Esteban; Judea y Samaria (8 al 12), a Felipe, a Saulo, a Pedro con Cornelio y la iglesia de Antioquía; y lo último de la tierra (13 al 28), los viajes de Pablo y su llegada a Roma.",
          },
          {
            consigna: "¿En qué parte del libro es personaje principal? Lleva cada frase a su grupo.",
            grupos: ["Primera parte: Jerusalén", "Segunda parte: Judea y Samaria", "Tercera parte: lo último de la tierra"],
            frases: [
              { texto: "Esteban", grupo: 0 },
              { texto: "Juan, con Pedro", grupo: 0 },
              { texto: "Felipe", grupo: 1 },
              { texto: "Cornelio", grupo: 1 },
              { texto: "Saulo, recién convertido", grupo: 1 },
              { texto: "Silas", grupo: 2 },
              { texto: "Pablo, en sus viajes", grupo: 2 },
            ],
            apoyo: "El plan de Hechos según Hechos 1:8",
            ref: "Hechos 1:8",
            explica: "Según el cuadro de la lección, en la primera parte están Pedro, Juan y Esteban; en la segunda, Felipe, Saulo, Pedro y Cornelio; y en la tercera, Pablo, Bernabé, Silas y Lucas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena los seis resúmenes del crecimiento como aparecen en Hechos, del primero al último.",
            eventos: [
              { texto: "La palabra crece en Jerusalén", fecha: "Hechos 6:7" },
              { texto: "Las iglesias tienen paz en Judea, Galilea y Samaria", fecha: "Hechos 9:31" },
              { texto: "La palabra crece aun en medio de la persecución", fecha: "Hechos 12:24" },
              { texto: "Las iglesias se confirman en la fe y crecen cada día", fecha: "Hechos 16:5" },
              { texto: "La palabra prevalece poderosamente en Éfeso", fecha: "Hechos 19:20" },
              { texto: "Pablo predica en Roma sin impedimento", fecha: "Hechos 28:30-31" },
            ],
            apoyo: "Muchos estudiosos, siguiendo al inglés C. H. Turner, dividen Hechos en seis partes, cada una cerrada por un resumen del avance de la palabra",
            ref: "Hechos 6:7",
            explica: "Los seis resúmenes avanzan con el libro: Jerusalén (6:7); Judea, Galilea y Samaria (9:31); la persecución (12:24); las iglesias confirmadas (16:5); Éfeso (19:20), y Roma (28:30-31).",
          },
          {
            consigna: "Sigue el avance de la palabra en Hechos. Ordena los resúmenes del primero al último.",
            eventos: [
              { texto: "En Jerusalén, el número de los discípulos se multiplica", fecha: "Hechos 6:7" },
              { texto: "Hay paz en las iglesias de Judea, Galilea y Samaria", fecha: "Hechos 9:31" },
              { texto: "Herodes persigue, pero la palabra crece y se multiplica", fecha: "Hechos 12:24" },
              { texto: "Las iglesias se confirman en la fe", fecha: "Hechos 16:5" },
              { texto: "En Éfeso, la palabra prevalece con poder", fecha: "Hechos 19:20" },
              { texto: "En Roma, Pablo predica sin impedimento", fecha: "Hechos 28:30-31" },
            ],
            apoyo: "Es el primero de los resúmenes con que Lucas cierra cada etapa del libro",
            ref: "Hechos 12:24",
            explica: "Lucas cierra cada etapa con un resumen: en Jerusalén (6:7), en Judea, Galilea y Samaria (9:31), en medio de la persecución de Herodes (12:24), en las iglesias confirmadas (16:5), en Éfeso (19:20) y en Roma (28:30-31).",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Es el primero de los resúmenes del libro. ¿Qué crecía, y qué se multiplicaba? Toca las palabras que lo dicen.",
            texto: "Y crecía [[la palabra del Señor]], y [[el número de los discípulos]] se multiplicaba grandemente en Jerusalén",
            apoyo: "Es el primero de los resúmenes con que Lucas cierra cada etapa del libro",
            ref: "Hechos 6:7",
            explica: "«Y crecía la palabra del Señor, y el número de los discípulos se multiplicaba grandemente en Jerusalén»: así cierra Lucas la primera etapa del libro.",
          },
          {
            consigna: "Herodes persiguió a la iglesia y mató a Jacobo. ¿Qué pasó con la palabra del Señor? Toca las palabras que lo dicen.",
            texto: "la palabra del Señor [[crecía y se multiplicaba]]",
            apoyo: "Nada pudo detenerla",
            ref: "Hechos 12:24",
            explica: "Herodes murió poco después, y «la palabra del Señor crecía y se multiplicaba»: nada pudo detenerla.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 6, escribir una acción concreta para cada círculo este año, con sus responsables",
            ref: "Hechos 1:8",
            situacion: "Eres maestro de la clase bíblica de adultos. Terminaron de estudiar el plan de Hechos 1:8, y el pastor le pide a tu clase que prepare el plan de la iglesia para este año.",
            escenas: [
              {
                id: "e1",
                narra: "Es la primera reunión para preparar el plan.",
                pregunta: "¿Cómo empiezan?",
                opciones: [
                  { texto: "Leen Hechos 1:8 y oran por el poder del Espíritu para ser testigos.", valor: 2, explica: "Es el primer paso: primero el poder del Espíritu, después el testimonio.", siguiente: "e2" },
                  { texto: "Reparten tareas enseguida, porque ya saben bien todo lo que hay que hacer.", valor: 0, explica: "Hechos 1:8 pone primero el poder del Espíritu y después el testimonio: el plan empieza leyendo y orando.", siguiente: "e1b" },
                  { texto: "Leen Hechos 1:8 y pasan directo a planear, sin detenerse a orar.", valor: 1, explica: "Leer el versículo está bien, pero el primer paso es también orar por el poder del Espíritu para ser testigos.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes, la lista de tareas está llena, pero nadie se anima a hablar de Cristo.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Vuelven a Hechos 1:8 y oran juntos por el poder del Espíritu.", valor: 2, explica: "Primero el poder del Espíritu, después el testimonio: así lo enseña Hechos 1:8.", siguiente: "e2" },
                  { texto: "Añaden más tareas, para que todos estén ocupados y no se desanimen.", valor: 0, explica: "Hechos 1:8 es la promesa, la tarea y el plan: primero el poder del Espíritu, después el testimonio.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Llegan al círculo de Samaria.",
                pregunta: "¿A quiénes ponen en ese círculo?",
                opciones: [
                  { texto: "A los grupos cercanos con los que hay distancia o prejuicio.", valor: 2, explica: "Tu Samaria son los grupos cercanos con los que hay distancia o prejuicio." },
                  { texto: "A las familias de la iglesia y a los vecinos del mismo barrio.", valor: 0, explica: "El barrio y las familias de la iglesia son tu Jerusalén; tu Samaria son los cercanos con los que hay distancia." },
                  { texto: "A un pueblo de otro país que nunca ha oído hablar de Cristo.", valor: 0, explica: "Apoyar una misión en otro país o entre otro pueblo es lo último de la tierra; tu Samaria está cerca." },
                ],
              },
              {
                id: "e3",
                narra: "Al final de la reunión, hay que dejar el plan por escrito.",
                pregunta: "¿Cómo lo dejan?",
                opciones: [
                  { texto: "Con una acción concreta para cada círculo este año, y sus responsables.", valor: 2, explica: "Así termina el ejemplo de la lección: una acción concreta para cada círculo este año, con sus responsables." },
                  { texto: "Con una lista de buenos deseos, para cumplirlos cuando haya más tiempo.", valor: 0, explica: "Un plan pide acciones concretas para cada círculo este año, con sus responsables." },
                  { texto: "Con una acción para el barrio, y las de los otros círculos para otro año.", valor: 1, explica: "Empezar por el barrio está bien, pero el plan pide una acción concreta para cada círculo este año." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 4, tu Samaria: los grupos cercanos con los que hay distancia o prejuicio",
            ref: "Hechos 1:8",
            situacion: "Diriges un estudio bíblico en una casa. El grupo estudió Hechos 1:8, quiere ser testigo de Cristo y te pide ayuda para empezar.",
            escenas: [
              {
                id: "e1",
                narra: "Una hermana pregunta: ¿Cuál sería nuestra Jerusalén?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "El barrio y las familias de la iglesia.", valor: 2, explica: "Tu Jerusalén es el barrio y las familias de la iglesia." },
                  { texto: "La ciudad de Jerusalén, en Israel, adonde habría que viajar.", valor: 0, explica: "En el plan de tu iglesia, tu Jerusalén es el barrio y las familias de la iglesia." },
                  { texto: "La ciudad entera y toda la región donde vivimos.", valor: 0, explica: "La ciudad y la región son tu Judea; tu Jerusalén es el barrio y las familias de la iglesia." },
                ],
              },
              {
                id: "e2",
                narra: "Junto a la casa hay una cancha donde se juntan unos jóvenes, y muchos del grupo los miran con desconfianza.",
                pregunta: "¿Qué les enseñas con Hechos 1:8?",
                opciones: [
                  { texto: "Que esos jóvenes son parte de su Samaria, y también hay que alcanzarlos.", valor: 2, explica: "Tu Samaria son los grupos cercanos con los que hay distancia o prejuicio: también ellos están en el plan.", siguiente: "e3" },
                  { texto: "Que esperen a que esos jóvenes busquen la iglesia por su propia cuenta.", valor: 0, explica: "Hechos 1:8 manda ser testigos también en Samaria, con los cercanos con los que hay distancia o prejuicio.", siguiente: "e2b" },
                  { texto: "Que oren por ellos desde la casa, sin necesidad de acercarse a la cancha.", valor: 1, explica: "Orar está bien, pero el plan es ser testigos también en Samaria: acercarse a los cercanos con los que hay distancia.", siguiente: "e3" },
                ],
              },
              {
                id: "e2b",
                narra: "Pasan las semanas, nadie se acerca a la cancha y el grupo sigue hablando mal de esos jóvenes.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vuelves con el grupo a Hechos 1:8 y planean juntos cómo acercarse.", valor: 2, explica: "Tu Samaria son los grupos cercanos con los que hay distancia o prejuicio: también hay que alcanzarlos.", siguiente: "e3" },
                  { texto: "Lo dejas así, porque con esos jóvenes de la cancha ya no hay nada que hacer.", valor: 0, explica: "Hechos 1:8 incluye a Samaria: los cercanos con los que hay distancia o prejuicio.", siguiente: "e3" },
                ],
              },
              {
                id: "e3",
                narra: "Alguien dice: Lo último de la tierra no es para nosotros; somos un grupo pequeño.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que pueden apoyar una misión en otro país o entre otro pueblo.", valor: 2, explica: "Lo último de la tierra es apoyar una misión en otro país o entre otro pueblo: también un grupo pequeño puede hacerlo." },
                  { texto: "Que tiene razón: las misiones lejanas les tocan solo a las iglesias grandes.", valor: 0, explica: "El plan de Hechos 1:8 llega hasta lo último de la tierra: apoyar una misión en otro país o entre otro pueblo." },
                  { texto: "Que de eso se encargue el pastor, que es quien conoce a los misioneros.", valor: 0, explica: "Cada creyente es testigo de Cristo hasta lo último de la tierra: el grupo puede apoyar una misión en otro país o entre otro pueblo." },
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
            caso: "Un alumno de tu clase te dice: La iglesia de Jerusalén salió a predicar cuando la persecución la esparció. Si Dios quiere que salgamos, ya nos sacará.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que Dios usó los dos caminos, pero Hechos anima a enviar sin esperar la persecución.", bien: true, explica: "La iglesia de Antioquía oró, ayunó y envió a Bernabé y a Saulo, sin esperar a que llegara la persecución." },
              { texto: "Que tiene razón: una iglesia solo debe salir cuando la persecución la obliga a hacerlo.", explica: "Dios usó los dos caminos, pero Hechos anima a enviar sin esperar a que llegue la persecución." },
              { texto: "Que la persecución no tuvo nada que ver con el avance del evangelio en el libro de Hechos.", explica: "Los esparcidos por la persecución anunciaban el evangelio por todas partes (Hechos 8:1, 4)." },
              { texto: "Que el plan de Hechos 1:8 era solo para los apóstoles, y no para una iglesia de hoy.", explica: "Hechos 1:8 es también el plan de tu iglesia: tu Jerusalén, tu Judea, tu Samaria y lo último de la tierra." },
            ],
            apoyo: "Dios usó los dos caminos, pero Hechos anima a enviar sin esperar a que llegue la persecución",
            ref: "Hechos 13:1-3",
            explica: "La iglesia de Jerusalén se quedó en la ciudad hasta que la persecución la esparció; la de Antioquía oró, ayunó y envió a dos de sus mejores líderes. Dios usó los dos caminos, pero Hechos anima a enviar sin esperar a que llegue la persecución.",
          },
          {
            caso: "Una hermana de tu grupo de estudio te dice: Primero alcancemos todo el barrio; cuando terminemos, pensaremos en la ciudad y en las misiones.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que el plan no es una escalera: se puede trabajar en los cuatro círculos a la vez.", bien: true, explica: "Una iglesia puede trabajar en los cuatro círculos al mismo tiempo, como Antioquía, que servía en su ciudad mientras enviaba misioneros." },
              { texto: "Que tiene razón: el plan es una escalera que se sube un peldaño a la vez, en orden.", explica: "El plan de Hechos 1:8 no es una escalera que se sube un peldaño a la vez." },
              { texto: "Que mejor dejen el barrio y pongan todo en las misiones, que es lo más importante.", explica: "Una iglesia puede trabajar en los cuatro círculos al mismo tiempo: también en su barrio, que es su Jerusalén." },
              { texto: "Que el barrio no es parte del plan, porque Hechos 1:8 habla de lugares lejanos.", explica: "Tu Jerusalén es el barrio y las familias de la iglesia: el plan empieza cerca." },
            ],
            apoyo: "Una iglesia puede trabajar en los cuatro círculos al mismo tiempo",
            ref: "Hechos 1:8",
            explica: "El plan de Hechos 1:8 no es una escalera que se sube un peldaño a la vez: la iglesia de Antioquía seguía sirviendo en su ciudad mientras enviaba misioneros.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Seis resúmenes, como Hechos 6:7 y 12:24, cierran cada etapa diciendo que la palabra del Señor crecía",
            ref: "Hechos 12:24",
            clave: {
              id: "pr-biblicos-avanzados-2-2-a7-1",
              tipo: "corta",
              pregunta: "¿Qué son los resúmenes del crecimiento en Hechos, y qué enseñan sobre la palabra del Señor?",
              ideas: [
                { id: "etapas", peso: 50, texto: "Son seis resúmenes con que Lucas cierra cada etapa del libro: dividen Hechos en seis partes.", formas: ["seis (partes|resumenes|etapas)", "cierra* cada etapa", "cierra* (las|cada) (etapas|parte|partes)", "divid* (hechos|libro)", "divid* en seis", "final de cada (etapa|parte)", "termina* cada (etapa|parte)"] },
                { id: "crece", peso: 50, texto: "Dicen que la palabra del Señor crecía, aun en medio de la persecución: nada pudo detenerla.", formas: ["palabra crec*", "crec* la palabra", "palabra se multiplica*", "palabra preval*", "nada (pudo|puede|podia) detener*", "nadie (pudo|puede|podia) detener*", "(no|nunca) se (detuvo|detiene)", "en medio de la persecucion", "a pesar de la persecucion"] },
              ],
              modelo: "Son seis resúmenes con que Lucas cierra cada etapa del libro, como Hechos 6:7 y 12:24. Enseñan que la palabra del Señor crecía, aun en medio de la persecución: nada pudo detenerla.",
            },
          },
          {
            apoyo: "Y cada cierto tiempo Lucas se detiene para decir lo mismo: la palabra del Señor crecía",
            ref: "Hechos 6:7",
            clave: {
              id: "pr-biblicos-avanzados-2-2-a7-2",
              tipo: "corta",
              pregunta: "Un alumno pregunta por qué Lucas repite tantas veces que la palabra crecía. ¿Qué le respondes?",
              ideas: [
                { id: "etapas", peso: 50, texto: "Porque con esos resúmenes cierra cada etapa del libro: muchos estudiosos lo dividen en seis partes.", formas: ["seis (partes|resumenes|etapas)", "cierra* cada etapa", "cierra* (las|cada) (etapas|parte|partes)", "divid* (hechos|libro)", "divid* en seis", "final de cada (etapa|parte)", "termina* cada (etapa|parte)"] },
                { id: "detener", peso: 50, texto: "Para mostrar que nada pudo detener la palabra: Herodes persiguió a la iglesia, pero la palabra crecía y se multiplicaba.", formas: ["nada (pudo|puede|podia) detener*", "nadie (pudo|puede|podia) detener*", "no (pudo|pudieron|puede|pueden) detener*", "(no|nunca) se (detuvo|detiene)", "herodes", "persecucion", "persigu*", "a pesar de la persecucion"] },
              ],
              modelo: "Porque con esos resúmenes Lucas cierra cada etapa del libro, que muchos dividen en seis partes. Y muestra que nada pudo detener la palabra: Herodes persiguió a la iglesia, pero la palabra crecía y se multiplicaba.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Pentecostés y el Espíritu en Hechos
    "biblicos-avanzados-2-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿De qué era fiesta Pentecostés, y cuándo se celebraba?", reverso: "De la cosecha, cincuenta días después de la Pascua.", apoyo: "Pentecostés era la fiesta de la cosecha, cincuenta días después de la Pascua" },
              { frente: "¿Qué mandó Jesús a los discípulos antes de Pentecostés?", reverso: "Esperar en Jerusalén la promesa del Padre.", apoyo: "Jesús mandó a los discípulos esperar en Jerusalén la promesa del Padre" },
              { frente: "¿Qué señales hubo el día de Pentecostés?", reverso: "Un estruendo como de viento y lenguas como de fuego.", apoyo: "Ese día vino un estruendo como de viento, aparecieron lenguas como de fuego" },
              { frente: "¿Qué hizo la iglesia cuando vino el Espíritu con poder?", reverso: "Salió a dar testimonio.", apoyo: "En Pentecostés el Espíritu Santo vino con poder, y la iglesia salió a dar testimonio" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué predicó Pedro en Pentecostés, y a qué llamó?", reverso: "Predicó a Cristo resucitado y llamó al arrepentimiento.", apoyo: "Pedro predicó a Cristo resucitado y llamó al arrepentimiento" },
              { frente: "¿Qué recibirían los que se arrepintieran, según Pedro?", reverso: "El don del Espíritu Santo.", apoyo: "recibiréis el don del Espíritu Santo" },
              { frente: "¿Fue la promesa del Espíritu solo para los apóstoles?", reverso: "No: es para los que oían a Pedro, para sus hijos y para todos los que están lejos.", apoyo: "La promesa no fue solo para los apóstoles" },
              { frente: "¿Por qué algunos llaman al libro los Hechos del Espíritu Santo?", reverso: "Porque vuelve una y otra vez al Espíritu: él guía, da valor y abre puertas.", apoyo: "Hechos vuelve una y otra vez al Espíritu: él guía, da valor, abre puertas y llena a los creyentes" },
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
            consigna: "Pedro termina su sermón con una promesa. ¿Para quiénes es? Toca las palabras que lo dicen.",
            texto: "Porque para [[vosotros]] es la promesa, y para [[vuestros hijos]], y para [[todos los que están lejos]]",
            apoyo: "La promesa no fue solo para los apóstoles",
            ref: "Hechos 2:39",
            explica: "«Porque para vosotros es la promesa, y para vuestros hijos, y para todos los que están lejos»: la promesa no fue solo para los apóstoles.",
          },
          {
            consigna: "En Pentecostés, ¿quiénes fueron llenos, y de quién? Toca las palabras que lo dicen.",
            texto: "fueron [[todos]] llenos del [[Espíritu Santo]], y comenzaron a hablar en otras lenguas, según el Espíritu les daba que hablasen",
            apoyo: "En Pentecostés el Espíritu Santo vino con poder",
            ref: "Hechos 2:4",
            explica: "«fueron todos llenos del Espíritu Santo»: en Pentecostés el Espíritu vino con poder, y la iglesia salió a dar testimonio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada lugar con lo que cuenta Hechos de cómo vino el Espíritu.",
            pares: [
              ["Jerusalén", "En Pentecostés, con un estruendo como de viento"],
              ["Samaria", "Cuando Pedro y Juan les impusieron las manos"],
              ["Cesarea", "Sobre Cornelio y su casa, mientras Pedro predicaba"],
              ["Éfeso", "Sobre unos discípulos de Juan el Bautista"],
            ],
            apoyo: "Cesarea: el Espíritu cae sobre Cornelio y su casa mientras Pedro predica",
            ref: "Hechos 10:44-46",
            explica: "En Jerusalén vino en Pentecostés; en Samaria, cuando Pedro y Juan les impusieron las manos; en Cesarea, sobre Cornelio y su casa mientras Pedro predicaba; y en Éfeso, sobre unos discípulos de Juan el Bautista que creyeron en Jesús.",
          },
          {
            consigna: "Une cada relato de Hechos con quiénes recibieron el Espíritu.",
            pares: [
              ["Hechos 2", "Los discípulos, en la fiesta de Pentecostés"],
              ["Hechos 8", "Los samaritanos, por medio de Pedro y Juan"],
              ["Hechos 10", "Cornelio, un gentil, y su casa"],
              ["Hechos 19", "Unos discípulos de Juan que creyeron en Jesús"],
            ],
            apoyo: "Paso 1, leer en voz alta los cuatro relatos: Hechos 2, 8, 10 y 19",
            ref: "Hechos 19:1-6",
            explica: "Hechos 2 cuenta Pentecostés en Jerusalén; Hechos 8, a los de Samaria; Hechos 10, a Cornelio y su casa en Cesarea; y Hechos 19, a unos discípulos de Juan el Bautista en Éfeso.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Pasó en Samaria, en Cesarea o en Éfeso? Lleva cada frase a su grupo.",
            grupos: ["Samaria (Hechos 8)", "Cesarea (Hechos 10)", "Éfeso (Hechos 19)"],
            frases: [
              { texto: "Pedro y Juan les impusieron las manos", grupo: 0 },
              { texto: "Simón vio que algo pasaba", grupo: 0 },
              { texto: "El Espíritu cayó mientras Pedro predicaba", grupo: 1 },
              { texto: "Los creyentes judíos se asombraron", grupo: 1 },
              { texto: "Dios mostró que el evangelio era también para los gentiles", grupo: 1 },
              { texto: "Eran discípulos de Juan el Bautista", grupo: 2 },
              { texto: "Pablo les impuso las manos", grupo: 2 },
              { texto: "Creyeron en Jesús y profetizaron", grupo: 2 },
            ],
            apoyo: "Paso 2, hacer una tabla con lo que pasó antes, cómo vino el Espíritu y lo que pasó después en cada uno",
            ref: "Hechos 8:14-18",
            explica: "En Samaria, Pedro y Juan les impusieron las manos y Simón vio que algo pasaba; en Cesarea, el Espíritu cayó sobre Cornelio y su casa mientras Pedro predicaba, y Dios mostró que el evangelio era para los gentiles; en Éfeso, unos discípulos de Juan creyeron en Jesús, Pablo les impuso las manos y profetizaron.",
          },
          {
            consigna: "¿Pasó en Pentecostés o en la casa de Cornelio? Lleva cada frase a su grupo.",
            grupos: ["Jerusalén, en Pentecostés", "Cesarea, en casa de Cornelio"],
            frases: [
              { texto: "Era la fiesta de la cosecha", grupo: 0 },
              { texto: "Vino un estruendo como de viento", grupo: 0 },
              { texto: "Aparecieron lenguas como de fuego", grupo: 0 },
              { texto: "Los discípulos esperaban la promesa del Padre", grupo: 0 },
              { texto: "El Espíritu cayó sobre un gentil y los suyos", grupo: 1 },
              { texto: "El Espíritu cayó sobre los que oían el discurso", grupo: 1 },
              { texto: "Quedó claro que el evangelio también era para los gentiles", grupo: 1 },
            ],
            apoyo: "Así Dios mostró que el evangelio también era para los gentiles",
            ref: "Hechos 10:44-46",
            explica: "En Jerusalén, en la fiesta de la cosecha, vino un estruendo como de viento y aparecieron lenguas como de fuego; en Cesarea, el Espíritu cayó sobre Cornelio, un gentil, y su casa: así Dios mostró que el evangelio también era para los gentiles.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 5, explicar cómo leen estos relatos las distintas iglesias, sin burlarse de ninguna",
            ref: "Hechos 4:31",
            situacion: "Diriges un estudio bíblico al que vienen hermanos de varias iglesias. Esta semana estudian juntos cómo reciben el Espíritu los creyentes en Hechos.",
            escenas: [
              {
                id: "e1",
                narra: "Empieza la reunión, y todos tienen su Biblia abierta.",
                pregunta: "¿Cómo empiezas el estudio?",
                opciones: [
                  { texto: "Leen en voz alta los cuatro relatos: Hechos 2, 8, 10 y 19.", valor: 2, explica: "Es el primer paso: leer los cuatro relatos antes de sacar conclusiones." },
                  { texto: "Lees solo el relato que mejor apoya lo que enseña tu iglesia.", valor: 0, explica: "Distingue lo que el texto dice de lo que cada tradición concluye: se leen los cuatro relatos." },
                  { texto: "Explicas primero lo que concluye tu tradición, y después leen.", valor: 1, explica: "Explicar las lecturas tiene su lugar, pero después: primero se leen los cuatro relatos." },
                ],
              },
              {
                id: "e2",
                narra: "Al comparar los relatos, un hermano se burla de cómo los lee la iglesia de otro.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pides respeto y explicas cómo leen los relatos las iglesias.", valor: 2, explica: "Las lecturas se presentan con respeto: se explica cómo leen estos relatos las distintas iglesias, sin burlarse de ninguna.", siguiente: "e3" },
                  { texto: "Te ríes con él, para que el grupo esté alegre y no se ponga tenso.", valor: 0, explica: "Se explica cómo leen estos relatos las distintas iglesias, sin burlarse de ninguna.", siguiente: "e2b" },
                  { texto: "Te quedas callado, para no meterte en temas que dividen a las iglesias.", valor: 1, explica: "Evitar la pelea está bien, pero el estudio explica con respeto cómo leen estos relatos las distintas iglesias.", siguiente: "e3" },
                ],
              },
              {
                id: "e2b",
                narra: "El hermano del que se burlaron dice que no volverá al estudio.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Hablas con los dos, y el grupo se compromete a no burlarse de nadie.", valor: 2, explica: "Las lecturas de las iglesias se presentan con respeto, sin burlarse de ninguna.", siguiente: "e3" },
                  { texto: "Lo dejas ir, porque en un grupo de varias iglesias siempre habrá diferencias.", valor: 0, explica: "Las diferencias se tratan con respeto: se explica cómo leen estos relatos las distintas iglesias, sin burlarse de ninguna.", siguiente: "e3" },
                ],
              },
              {
                id: "e3",
                narra: "Al final, una hermana dice: El hermano que nunca tuvo la experiencia que yo tuve no es tan espiritual.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que no se mide la espiritualidad de un hermano por una sola experiencia.", valor: 2, explica: "Así enseña la lección: no midas la espiritualidad de un hermano por una sola experiencia." },
                  { texto: "Que tiene razón: esa experiencia muestra quién es más espiritual en el grupo.", valor: 0, explica: "No midas la espiritualidad de un hermano por una sola experiencia." },
                  { texto: "Que mejor no hable de experiencias, y terminan la reunión sin orar.", valor: 0, explica: "El estudio termina orando juntos por la llenura del Espíritu para ser testigos (Hechos 4:31)." },
                ],
              },
            ],
          },
          {
            apoyo: "distingue lo que el texto dice de lo que cada tradición concluye",
            ref: "Efesios 5:18",
            situacion: "Eres maestro de la escuela dominical de adultos. En tu clase hay hermanos que vienen de distintas iglesias, y van a estudiar los relatos del Espíritu en Hechos.",
            escenas: [
              {
                id: "e1",
                narra: "Un alumno pregunta: ¿Hechos es solo historia del pasado?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que también muestra lo que el Espíritu sigue haciendo hoy.", valor: 2, explica: "Hechos no es solo historia del pasado: muestra lo que el Espíritu sigue haciendo." },
                  { texto: "Que sí: lo que cuenta Hechos ya no tiene nada que ver con nosotros.", valor: 0, explica: "Hechos no es solo historia del pasado: muestra lo que el Espíritu sigue haciendo." },
                  { texto: "Que eso depende de la iglesia a la que asista cada uno de ustedes.", valor: 0, explica: "Las iglesias leen de distinta manera estos relatos, pero Hechos no es solo historia del pasado: muestra lo que el Espíritu sigue haciendo." },
                ],
              },
              {
                id: "e2",
                narra: "Al preparar la clase, notas que en tus apuntes se mezclan lo que dice el texto y lo que concluye tu tradición.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Separas lo que dice el texto de lo que concluye cada tradición.", valor: 2, explica: "Enseña con cuidado: distingue lo que el texto dice de lo que cada tradición concluye." },
                  { texto: "Lo dejas así, porque tu tradición siempre dice lo mismo que el texto.", valor: 0, explica: "Distingue lo que el texto dice de lo que cada tradición concluye." },
                  { texto: "Quitas las conclusiones de todas las tradiciones y no hablas de ellas.", valor: 1, explica: "Leer el texto está bien, pero la lección también pide explicar con respeto cómo leen estos relatos las distintas iglesias." },
                ],
              },
              {
                id: "e3",
                narra: "Dos alumnos de distintas iglesias empiezan a discutir sobre quién tiene más del Espíritu.",
                pregunta: "¿Qué les recuerdas?",
                opciones: [
                  { texto: "En qué coinciden: el Espíritu da poder para ser testigos.", valor: 2, explica: "Las dos lecturas coinciden en que el Espíritu es la promesa del Padre, en que da poder para ser testigos y en que la iglesia lo necesita cada día." },
                  { texto: "Que gane la discusión el que tenga más años en la iglesia.", valor: 0, explica: "Las lecturas se presentan con respeto, y las dos coinciden en que el Espíritu da poder para ser testigos." },
                  { texto: "Que se mide al hermano más espiritual por una sola experiencia.", valor: 0, explica: "No midas la espiritualidad de un hermano por una sola experiencia." },
                ],
              },
              {
                id: "e4",
                narra: "Llega el final de la clase.",
                pregunta: "¿Cómo terminan?",
                opciones: [
                  { texto: "Orando juntos por la llenura del Espíritu para ser testigos.", valor: 2, explica: "Así termina el estudio: orando juntos por la llenura del Espíritu para ser testigos (Hechos 4:31)." },
                  { texto: "Votando cuál de las iglesias del grupo lee mejor estos relatos.", valor: 0, explica: "Las lecturas se presentan con respeto; el estudio termina orando juntos por la llenura del Espíritu para ser testigos." },
                  { texto: "Cada uno se va con su opinión, sin orar juntos, para evitar roces.", valor: 1, explica: "Evitar roces está bien, pero el estudio termina orando juntos por la llenura del Espíritu para ser testigos." },
                ],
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
            consigna: "Completa en qué coinciden las dos lecturas de estos relatos.",
            texto: "Las dos lecturas coinciden en que el Espíritu es la [[promesa]] del Padre, en que da [[poder]] para ser testigos y en que la iglesia lo necesita cada [[día]].",
            distractores: ["amenaza", "miedo", "siglo"],
            errores: {
              amenaza: "Las dos lecturas coinciden en que el Espíritu es la promesa del Padre.",
              miedo: "Las dos coinciden en que el Espíritu da poder para ser testigos.",
              siglo: "Las dos coinciden en que la iglesia necesita al Espíritu cada día.",
            },
            apoyo: "Las dos coinciden en que el Espíritu es la promesa del Padre, en que da poder para ser testigos y en que la iglesia lo necesita cada día",
            ref: "Hechos 1:8",
            explica: "Aunque leen de distinta manera estos relatos, las dos lecturas coinciden en que el Espíritu es la promesa del Padre, en que da poder para ser testigos y en que la iglesia lo necesita cada día (Hechos 1:8; Efesios 5:18).",
          },
          {
            consigna: "Completa cómo enseña la lección a estudiar estos relatos con hermanos de varias iglesias.",
            texto: "Al enseñar, distingue lo que el [[texto]] dice de lo que cada [[tradición]] concluye, y explica las lecturas de las iglesias sin [[burlarte]] de ninguna.",
            distractores: ["maestro", "persona", "hablar"],
            errores: {
              maestro: "Se distingue lo que el texto dice de lo que cada tradición concluye.",
              persona: "Lo que se distingue del texto es lo que cada tradición concluye.",
              hablar: "Se explica cómo leen estos relatos las distintas iglesias, sin burlarse de ninguna.",
            },
            apoyo: "distingue lo que el texto dice de lo que cada tradición concluye",
            explica: "Enseña con cuidado: distingue lo que el texto dice de lo que cada tradición concluye, y explica cómo leen estos relatos las distintas iglesias, sin burlarte de ninguna.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "En Pentecostés el Espíritu Santo vino con poder, y la iglesia salió a dar testimonio",
            ref: "Hechos 2:1-4",
            clave: {
              id: "pr-biblicos-avanzados-2-3-a7-1",
              tipo: "corta",
              pregunta: "¿Qué pasó en Pentecostés, según Hechos 2:1-4, y por qué es el comienzo de la misión?",
              ideas: [
                { id: "vino", peso: 40, texto: "El Espíritu Santo vino con poder, y fueron todos llenos del Espíritu.", formas: ["vino el espiritu", "vino con poder", "llenos del espiritu", "lleno del espiritu", "llenura", "descendio el espiritu", "recibieron el espiritu", "estruendo", "lenguas como de fuego", "hablaron en otras lenguas"] },
                { id: "testimonio", peso: 30, texto: "La iglesia salió a dar testimonio: Pedro predicó a Cristo resucitado.", formas: ["testimonio", "testigos", "salio a (dar|predicar|anunciar)", "salieron a (dar|predicar|anunciar)", "pedro predico", "predico a cristo"] },
                { id: "todos", peso: 30, texto: "La promesa es para todos los que están lejos, no solo para los apóstoles.", formas: ["promesa (es|era|fue) para todos", "para todos los que", "los que estan lejos", "no solo para los apostoles", "no solamente para los apostoles", "vuestros hijos", "sus hijos", "todas las naciones"] },
              ],
              modelo: "En Pentecostés vino el Espíritu Santo con poder y fueron todos llenos del Espíritu. Es el comienzo de la misión porque la iglesia salió a dar testimonio, y la promesa es para todos los que están lejos.",
            },
          },
          {
            apoyo: "La promesa no fue solo para los apóstoles",
            ref: "Hechos 2:38-39",
            clave: {
              id: "pr-biblicos-avanzados-2-3-a7-2",
              tipo: "corta",
              pregunta: "Un alumno pregunta por qué Pentecostés se ve como el comienzo de la misión de la iglesia. ¿Qué le respondes?",
              ideas: [
                { id: "promesa", peso: 40, texto: "Jesús mandó esperar la promesa del Padre, y en Pentecostés el Espíritu Santo vino con poder.", formas: ["promesa del padre", "vino el espiritu", "vino con poder", "llenos del espiritu", "lleno del espiritu", "recibieron el espiritu", "descendio el espiritu"] },
                { id: "testimonio", peso: 30, texto: "Con ese poder, la iglesia salió a dar testimonio.", formas: ["testimonio", "testigos", "salio a (dar|predicar|anunciar)", "salieron a (dar|predicar|anunciar)", "pedro predico", "predico a cristo"] },
                { id: "todos", peso: 30, texto: "La promesa no fue solo para los apóstoles: es para todos los que están lejos.", formas: ["promesa (es|era|fue) para todos", "para todos los que", "los que estan lejos", "no solo para los apostoles", "no solamente para los apostoles", "vuestros hijos", "sus hijos", "todas las naciones"] },
              ],
              modelo: "Porque Jesús mandó esperar la promesa del Padre, y en Pentecostés el Espíritu Santo vino con poder. Desde ese día la iglesia salió a dar testimonio, y la promesa no fue solo para los apóstoles, sino para todos los que están lejos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. La iglesia de Jerusalén y el concilio
    "biblicos-avanzados-2-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Dónde se reunía la primera iglesia?", reverso: "En el templo y por las casas.", apoyo: "Se reunían en el templo y por las casas" },
              { frente: "¿Qué hacían los creyentes con lo que tenían?", reverso: "Lo compartían con los necesitados.", apoyo: "compartían lo que tenían con los necesitados" },
              { frente: "¿Qué problemas tuvo la iglesia, además de la gran pregunta sobre los gentiles?", reverso: "Quejas por las viudas y persecución.", apoyo: "quejas por las viudas, persecución y una pregunta que pudo dividirla" },
              { frente: "¿Qué pregunta pudo dividir a la iglesia de Jerusalén?", reverso: "Si los gentiles tenían que hacerse judíos para ser cristianos.", apoyo: "¿tenían los gentiles que hacerse judíos para ser cristianos?" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿En qué perseveraba la primera iglesia, según Hechos 2:42?", reverso: "En la doctrina de los apóstoles, la comunión, el partimiento del pan y las oraciones.", apoyo: "La iglesia de Jerusalén perseveraba en la doctrina de los apóstoles, la comunión, el partimiento del pan y las oraciones" },
              { frente: "¿Cuándo nació la iglesia de Jerusalén, y cómo creció?", reverso: "Nació en Pentecostés y creció rápido.", apoyo: "La iglesia de Jerusalén nació en Pentecostés y creció rápido" },
              { frente: "¿Qué hacía el amor de la primera iglesia?", reverso: "Compartía los bienes.", apoyo: "un amor que compartía los bienes" },
              { frente: "¿Por qué la iglesia de Jerusalén sigue enseñando hoy?", reverso: "Por la manera en que resolvió la pregunta que pudo dividirla.", apoyo: "La manera en que la resolvió sigue enseñando hoy" },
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
            consigna: "Sobre la vida de la primera iglesia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La primera iglesia se reunía en el templo y por las casas.", verdad: true, explica: "Se reunían en el templo y por las casas, y compartían lo que tenían con los necesitados (Hechos 2:44-46).", apoyo: "Se reunían en el templo y por las casas", ref: "Hechos 2:46" },
              { texto: "Los primeros creyentes guardaban sus bienes y no compartían con nadie.", verdad: false, explica: "Compartían lo que tenían con los necesitados: tenían un amor que compartía los bienes.", apoyo: "compartían lo que tenían con los necesitados", ref: "Hechos 2:44-45" },
              { texto: "La iglesia de Jerusalén nació en Pentecostés y creció rápido.", verdad: true, explica: "Nació en Pentecostés y creció rápido: enseñanza, comunión, oración y un amor que compartía los bienes.", apoyo: "La iglesia de Jerusalén nació en Pentecostés y creció rápido" },
            ],
          },
          {
            consigna: "Sobre la iglesia de Jerusalén: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La iglesia de Jerusalén nunca tuvo quejas ni problemas.", verdad: false, explica: "También tuvo problemas: quejas por las viudas, persecución y una pregunta que pudo dividirla.", apoyo: "Pero también tuvo problemas: quejas por las viudas, persecución y una pregunta que pudo dividirla" },
              { texto: "La primera iglesia perseveraba en el partimiento del pan y en las oraciones.", verdad: true, explica: "La primera iglesia «perseveraban en la doctrina de los apóstoles, en la comunión unos con otros, en el partimiento del pan y en las oraciones».", apoyo: "en el partimiento del pan y en las oraciones", ref: "Hechos 2:42" },
              { texto: "La primera iglesia dejaba de lado la enseñanza de los apóstoles.", verdad: false, explica: "Perseveraba en la doctrina de los apóstoles, la comunión, el partimiento del pan y las oraciones.", apoyo: "La iglesia de Jerusalén perseveraba en la doctrina de los apóstoles, la comunión, el partimiento del pan y las oraciones", ref: "Hechos 2:42" },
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
            consigna: "Une cada parte del concilio de Jerusalén con lo que dice la lección.",
            pares: [
              ["El problema", "Si los gentiles debían circuncidarse para ser salvos"],
              ["Lo esencial", "La salvación por la gracia del Señor Jesús, para todos"],
              ["Lo que no se impuso", "La circuncisión y la carga de la ley"],
              ["Lo que se pidió", "Apartarse de la idolatría y de la fornicación"],
            ],
            apoyo: "Lo esencial: la salvación es por la gracia del Señor Jesús, para judíos y gentiles por igual",
            ref: "Hechos 15:10-11",
            explica: "Algunos enseñaban que los gentiles debían circuncidarse para ser salvos. Lo esencial: la salvación es por la gracia del Señor Jesús, para judíos y gentiles por igual; no se impuso la circuncisión ni la carga de la ley, y se pidió apartarse de la idolatría y de la fornicación y cuidar la mesa compartida.",
          },
          {
            consigna: "Une a cada uno con lo que hizo en el concilio de Jerusalén.",
            pares: [
              ["Algunos, antes de la reunión", "Enseñaban que los gentiles debían circuncidarse"],
              ["Pedro", "Recordó lo que Dios hizo con Cornelio"],
              ["Bernabé y Pablo", "Contaron lo que Dios hacía entre los gentiles"],
              ["Jacobo", "Citó a los profetas sobre los gentiles"],
              ["La carta del concilio", "No impuso más carga que lo necesario"],
            ],
            apoyo: "Escucharon los hechos: Pedro, Bernabé y Pablo contaron lo que Dios hacía entre los gentiles",
            ref: "Hechos 15:7-17",
            explica: "Algunos enseñaban que los gentiles debían circuncidarse; en la reunión, Pedro recordó lo que Dios hizo con Cornelio, Bernabé y Pablo contaron lo que Dios hacía entre los gentiles, Jacobo citó a los profetas y la carta no impuso más carga que lo necesario.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Pedro recordó lo que Dios hizo con Cornelio. ¿Por medio de qué serían salvos, y de qué modo? Toca las palabras que lo dicen.",
            texto: "creemos que por [[la gracia del Señor Jesús]] seremos salvos, [[de igual modo que ellos]]",
            apoyo: "Lo esencial: la salvación es por la gracia del Señor Jesús, para judíos y gentiles por igual",
            ref: "Hechos 15:11",
            explica: "Pedro concluyó: «creemos que por la gracia del Señor Jesús seremos salvos, de igual modo que ellos». Judíos y gentiles se salvan por igual, por gracia.",
          },
          {
            consigna: "La carta del concilio cuenta cómo decidieron. ¿A quiénes les pareció bien la decisión? Toca las palabras que lo dicen.",
            texto: "ha parecido bien [[al Espíritu Santo]], y [[a nosotros]], no imponeros ninguna carga más que estas cosas necesarias",
            apoyo: "Decidieron juntos, buscando la dirección del Espíritu",
            ref: "Hechos 15:28",
            explica: "La carta dijo: «ha parecido bien al Espíritu Santo, y a nosotros»: decidieron juntos, buscando la dirección del Espíritu, sin imponer más carga que lo necesario.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 6, pedir a los dos grupos lo que cuida la comunión, como hizo el concilio",
            ref: "Hechos 15:11",
            titulo: "Los de siempre y los nuevos",
            relato: [
              "Das la clase bíblica de los domingos. Este año llegaron muchos nuevos creyentes, y la clase creció.",
              "Un grupo de alumnos antiguos dice que los nuevos deben vestirse y comportarse como ellos para ser aceptados de verdad. Los nuevos se sienten rechazados, y algunos ya no vienen.",
              "Decides guiar el desacuerdo como el concilio de Jerusalén.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero con el problema?",
                opciones: [
                  { texto: "Lo llevo a los líderes de la iglesia, sin esconderlo.", bien: true, explica: "El concilio no escondió el problema: subieron a Jerusalén a tratarlo con los apóstoles y los ancianos." },
                  { texto: "Lo dejo pasar: con el tiempo, los dos grupos se acostumbrarán.", explica: "El concilio no resolvió el conflicto con el silencio: no escondieron el problema." },
                  { texto: "Hago votar a la clase ese mismo día, para cerrar pronto el asunto.", explica: "El concilio no resolvió el conflicto con un voto apurado: escuchó, fue a la Palabra y buscó al Espíritu." },
                ],
                apoyo: "Paso 1, no esconder el problema: llevarlo a los líderes de la iglesia",
                explica: "El concilio no escondió el problema: subieron a Jerusalén a tratarlo con los apóstoles y los ancianos (Hechos 15:2).",
              },
              {
                tipo: "situacion",
                pregunta: "En la reunión con los líderes, ¿qué hacen antes de decidir?",
                opciones: [
                  { texto: "Escuchan a los dos grupos y lo que Dios hace entre los nuevos.", bien: true, explica: "Así lo hizo el concilio: escucharon los hechos, lo que Dios hacía entre los gentiles." },
                  { texto: "Escuchan solo a los antiguos, porque conocen mejor la iglesia.", explica: "El concilio escuchó los hechos: lo que Dios hacía entre los gentiles. Hay que escuchar a los dos grupos." },
                  { texto: "No escuchan a nadie, para no alargar más la discusión entre ellos.", explica: "El concilio escuchó antes de decidir: Pedro, Bernabé y Pablo contaron lo que Dios hacía entre los gentiles." },
                ],
                apoyo: "Paso 2, escuchar a los dos grupos y lo que Dios está haciendo entre los nuevos",
                explica: "Escucharon los hechos: Pedro, Bernabé y Pablo contaron lo que Dios hacía entre los gentiles (Hechos 15:7-12).",
              },
              {
                tipo: "situacion",
                pregunta: "Al volver a las Escrituras, ¿qué separan?",
                opciones: [
                  { texto: "Lo esencial, la fe en Cristo y la vida santa, de las costumbres.", bien: true, explica: "Lo esencial es la fe en Cristo y la vida santa; las costumbres que no son mandamiento no se imponen." },
                  { texto: "Nada: todas las costumbres de la iglesia valen como mandamientos.", explica: "La salvación es por gracia, no por costumbres: hay que separar lo esencial de las costumbres que no son mandamiento." },
                  { texto: "La fe en Cristo de la vida santa, que sería opcional para los nuevos.", explica: "Lo esencial es la fe en Cristo y la vida santa: las dos van juntas." },
                ],
                apoyo: "Paso 4, separar lo esencial, que es la fe en Cristo y la vida santa, de las costumbres que no son mandamiento",
                explica: "La salvación es por gracia, no por costumbres (Hechos 15:11): se separa lo esencial de las costumbres que no son mandamiento.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, decidir juntos, orando, y comunicar la decisión con claridad y con amor",
                clave: {
                  id: "pr-biblicos-avanzados-2-4-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué le dirás a la clase al comunicar la decisión, y qué les pedirás a los dos grupos?",
                  ideas: [
                    { id: "gracia", peso: 40, texto: "Que la salvación es por gracia, no por costumbres.", formas: ["salv* por gracia", "es por gracia", "solo por gracia", "por pura gracia", "gracia del senor", "no por costumbres", "no por la ropa", "no por como se visten", "(no|nadie) se salva por", "no (depende|dependemos) de costumbres", "no (depende|dependemos) de la ropa"] },
                    { id: "comunion", peso: 30, texto: "Que les pediré a los dos grupos lo que cuida la comunión.", formas: ["comunion", "unidad", "cuid* (la|nuestra) (comunion|unidad)", "amarse", "recib* a los nuevos", "recib* unos a otros", "aceptarse"] },
                    { id: "claridad", peso: 30, texto: "Que la comunicaré con claridad y con amor, después de decidir juntos orando.", formas: ["con claridad", "claramente", "con amor", "orando", "decid* juntos", "en oracion"] },
                  ],
                  errores: [
                    { id: "costumbres", texto: "La salvación es por gracia, no por costumbres.", formas: ["deben vestirse como", "tienen que vestirse como", "se salvan por las costumbres", "se salvan por la ropa", "salvacion es por las costumbres"], anula: "gracia" },
                  ],
                  modelo: "Les diré con claridad y con amor que la salvación es por gracia, no por costumbres, y que lo decidimos juntos orando. A los dos grupos les pediré lo que cuida la comunión.",
                },
              },
            ],
          },
          {
            apoyo: "El concilio no resolvió el conflicto con un voto apurado ni con el silencio",
            ref: "Hechos 15:28-29",
            titulo: "Las costumbres de la congregación",
            relato: [
              "Diriges el grupo de estudio bíblico de los miércoles, y llegan varias familias nuevas, recién convertidas.",
              "Unos hermanos antiguos dicen que los nuevos no pueden participar en el estudio hasta aprender todas las costumbres de la congregación. Los nuevos se sienten de segunda.",
              "Los dos grupos te piden que decidas.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Un hermano te propone: Votemos ahora mismo y se acabó el problema. ¿Qué haces?",
                opciones: [
                  { texto: "Prefiero escuchar, ir a la Palabra y orar antes de decidir.", bien: true, explica: "Así resolvió el concilio: escuchó, fue a la Palabra, buscó al Espíritu y comunicó bien." },
                  { texto: "Acepto, porque un voto rápido evita que la discusión crezca.", explica: "El concilio no resolvió el conflicto con un voto apurado." },
                  { texto: "No digo nada, y espero a que el problema se olvide solo.", explica: "El concilio no resolvió el conflicto con el silencio: no escondieron el problema." },
                ],
                apoyo: "El concilio no resolvió el conflicto con un voto apurado ni con el silencio",
                explica: "El concilio no resolvió el conflicto con un voto apurado ni con el silencio. Escuchó, fue a la Palabra, buscó al Espíritu y comunicó bien.",
              },
              {
                tipo: "situacion",
                pregunta: "Al ir a las Escrituras, ¿qué pasaje lees con los dos grupos?",
                opciones: [
                  { texto: "Hechos 15:11: somos salvos por la gracia del Señor Jesús.", bien: true, explica: "La salvación es por gracia, no por costumbres: así lo concluyó Pedro en el concilio." },
                  { texto: "Un versículo sobre el orden, para darles la razón a los antiguos.", explica: "Se vuelve a las Escrituras para ver lo esencial: la salvación es por gracia, no por costumbres (Hechos 15:11)." },
                  { texto: "Ninguno: cada grupo puede seguir pensando lo que quiera.", explica: "El concilio fue a las Escrituras: Jacobo citó a los profetas, y Pedro concluyó que somos salvos por gracia." },
                ],
                apoyo: "Paso 3, volver a las Escrituras: la salvación es por gracia, no por costumbres (Hechos 15:11)",
                explica: "Volver a las Escrituras: la salvación es por gracia, no por costumbres (Hechos 15:11).",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué les pides a los dos grupos, como hizo el concilio?",
                opciones: [
                  { texto: "Lo que cuida la comunión, sin cargas que no son mandamiento.", bien: true, explica: "El concilio no impuso más carga que lo necesario, y pidió lo que cuidaba la comunión con los hermanos judíos." },
                  { texto: "Que los nuevos cumplan todas las costumbres antes de participar.", explica: "La salvación es por gracia, no por costumbres: las costumbres que no son mandamiento no se imponen." },
                  { texto: "Que cada grupo se reúna aparte, para que no haya más roces entre ellos.", explica: "El concilio pidió a los gentiles lo que cuidaba la comunión con los hermanos judíos: no los separó." },
                ],
                apoyo: "Paso 6, pedir a los dos grupos lo que cuida la comunión, como hizo el concilio",
                explica: "A los gentiles no se les pidió la circuncisión, pero sí que cuidaran la comunión con los hermanos judíos: el concilio no impuso más carga que lo necesario.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, separar lo esencial, que es la fe en Cristo y la vida santa, de las costumbres que no son mandamiento",
                clave: {
                  id: "pr-biblicos-avanzados-2-4-a5-2",
                  tipo: "corta",
                  pregunta: "¿Cómo les explicas a los dos grupos qué es lo esencial y qué no se debe imponer?",
                  ideas: [
                    { id: "esencial", peso: 50, texto: "Lo esencial es la fe en Cristo y la vida santa, porque la salvación es por gracia.", formas: ["fe en cristo", "vida santa", "salv* por gracia", "es por gracia", "solo por gracia", "gracia del senor"] },
                    { id: "costumbres", peso: 50, negativa: true, texto: "Las costumbres que no son mandamiento no se imponen a los nuevos.", formas: ["costumbres que no son mandamiento", "no son mandamiento*", "no se (deben|debe|puede|pueden) imponer", "no (debemos|podemos) imponer*", "no hay que imponer*", "no impon*", "sin impon*", "no (son|es) un mandamiento", "no (son|es) necesari*"] },
                  ],
                  errores: [
                    { id: "imponer", texto: "Las costumbres que no son mandamiento no se imponen.", formas: ["deben cumplir las costumbres", "tienen que cumplir las costumbres", "costumbres son mandamientos"], anula: "costumbres" },
                  ],
                  modelo: "Les explico que lo esencial es la fe en Cristo y la vida santa, porque la salvación es por gracia. Las costumbres que no son mandamiento no se deben imponer a los nuevos.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Un desacuerdo divide a tu iglesia. Ordena los pasos para guiarlo como el concilio, del primero al último.",
            pasos: [
              "Llevar el problema a los líderes, sin esconderlo",
              "Escuchar a los dos grupos y lo que Dios hace entre los nuevos",
              "Volver a las Escrituras: la salvación es por gracia",
              "Separar lo esencial de las costumbres que no son mandamiento",
              "Decidir juntos, orando, y comunicarlo con claridad y amor",
              "Pedir a los dos grupos lo que cuida la comunión",
            ],
            apoyo: "Paso 5, decidir juntos, orando, y comunicar la decisión con claridad y con amor",
            ref: "Hechos 15:22-27",
            explica: "Como el concilio: no esconder el problema, escuchar a los dos grupos, volver a las Escrituras, separar lo esencial de las costumbres, decidir juntos orando y comunicarlo bien, y pedir a los dos grupos lo que cuida la comunión.",
          },
          {
            consigna: "Ordena cómo resolvió el concilio de Jerusalén su conflicto, del primer paso al último.",
            pasos: [
              "Subieron a Jerusalén a tratar el problema con los apóstoles",
              "Pedro, Bernabé y Pablo contaron lo que Dios hacía",
              "Jacobo citó a los profetas sobre los gentiles",
              "Decidieron juntos, buscando la dirección del Espíritu",
              "Enviaron una carta con hermanos de confianza",
              "Hubo gozo y consuelo en las iglesias",
            ],
            apoyo: "El resultado fue gozo y consuelo en las iglesias",
            ref: "Hechos 15:31",
            explica: "No escondieron el problema (15:2), escucharon los hechos (15:7-12), fueron a las Escrituras (15:15-17), decidieron juntos buscando al Espíritu (15:22, 28), lo comunicaron por carta y en persona (15:22-27), y hubo gozo y consuelo (15:31).",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Ante la pregunta de si los gentiles debían circuncidarse, el concilio escuchó, fue a las Escrituras, buscó al Espíritu y decidió que la salvación es por la gracia del Señor Jesús para todos",
            ref: "Hechos 15:11",
            clave: {
              id: "pr-biblicos-avanzados-2-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué problema trató el concilio de Jerusalén, y qué decidió?",
              ideas: [
                { id: "problema", peso: 30, texto: "Si los gentiles debían circuncidarse para ser salvos.", formas: ["circuncid*", "hacerse judios", "ley de moises", "carga de la ley"] },
                { id: "gracia", peso: 40, texto: "Decidió que la salvación es por la gracia del Señor Jesús, para judíos y gentiles por igual.", formas: ["salv* por gracia", "es por gracia", "solo por gracia", "por la gracia", "gracia del senor", "de igual modo", "por igual"] },
                { id: "carga", peso: 30, texto: "No les impuso más carga que lo necesario: apartarse de la idolatría y de la inmoralidad, y cuidar la comunión.", formas: ["ninguna carga", "mas carga", "no les impus*", "no impus*", "sin impon*", "idolatria", "inmoralidad", "fornicacion", "lo necesario", "cosas necesarias", "cuid* la comunion", "mesa compartida"] },
              ],
              errores: [
                { id: "circuncidar", texto: "No se les pidió la circuncisión: la salvación es por gracia.", formas: ["decidio que (debian|deben|tenian) circuncidarse", "decidieron que (debian|deben|tenian) circuncidarse", "se salvan por la (circuncision|ley)"], anula: "gracia" },
              ],
              modelo: "Trató si los gentiles debían circuncidarse para ser salvos. Decidió que la salvación es por la gracia del Señor Jesús, para judíos y gentiles por igual, sin imponerles más carga que lo necesario.",
            },
          },
          {
            apoyo: "Algunos enseñaban que los gentiles debían circuncidarse para ser salvos",
            ref: "Hechos 15:10-11",
            clave: {
              id: "pr-biblicos-avanzados-2-4-a7-2",
              tipo: "corta",
              pregunta: "Un alumno pregunta qué tiene que ver Hechos 15 con la salvación. ¿Qué le explicas?",
              ideas: [
                { id: "problema", peso: 30, texto: "Algunos enseñaban que los gentiles debían circuncidarse para ser salvos.", formas: ["circuncid*", "hacerse judios", "ley de moises", "carga de la ley"] },
                { id: "gracia", peso: 40, texto: "Pedro concluyó que somos salvos por la gracia del Señor Jesús, de igual modo que ellos.", formas: ["salv* por gracia", "es por gracia", "solo por gracia", "por la gracia", "gracia del senor", "de igual modo", "por igual"] },
                { id: "carga", peso: 30, negativa: true, texto: "El concilio no les impuso la circuncisión ni la carga de la ley.", formas: ["no se les impuso", "no les impus*", "no impus*", "ninguna carga", "sin impon*", "no (pidieron|exigieron) la circuncision", "no se (pidio|exigio) la circuncision", "no (tenian|tienen) que circuncidarse"] },
              ],
              errores: [
                { id: "circuncidar", texto: "No se les pidió la circuncisión: la salvación es por gracia.", formas: ["decidio que (debian|deben|tenian) circuncidarse", "decidieron que (debian|deben|tenian) circuncidarse", "se salvan por la (circuncision|ley)"], anula: "gracia" },
              ],
              modelo: "Algunos enseñaban que los gentiles debían circuncidarse para ser salvos. El concilio no les impuso esa carga, y Pedro concluyó que somos salvos por la gracia del Señor Jesús, de igual modo que ellos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Los viajes de Pablo y la plantación de iglesias
    "biblicos-avanzados-2-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿En cuántos años, más o menos, dejaron Pablo y sus compañeros iglesias en ciudades clave?", reverso: "En unos diez años, más o menos del 46 al 57.", apoyo: "En unos diez años, más o menos del 46 al 57, dejaron iglesias en ciudades clave del imperio" },
              { frente: "¿Qué viaje fue hacia el 46 al 48, por Chipre y el sur de Galacia?", reverso: "El primer viaje, con Bernabé.", apoyo: "Primer viaje, hacia el 46 al 48: con Bernabé, por Chipre y el sur de Galacia" },
              { frente: "¿En qué viaje llegó Pablo por primera vez a Europa?", reverso: "En el segundo, hacia el 49 al 52.", apoyo: "Segundo viaje, hacia el 49 al 52: con Silas, y después con Timoteo y Lucas; por primera vez en Europa" },
              { frente: "En el tercer viaje, ¿hasta dónde llegó la palabra desde Éfeso?", reverso: "A toda Asia.", apoyo: "casi tres años en Éfeso, desde donde la palabra llegó a toda Asia" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuánto tiempo se quedó Pablo en Corinto?", reverso: "Un año y seis meses.", apoyo: "Corinto, donde se quedó un año y seis meses" },
              { frente: "¿Quiénes acompañaron a Pablo en el segundo viaje?", reverso: "Silas, y después Timoteo y Lucas.", apoyo: "con Silas, y después con Timoteo y Lucas" },
              { frente: "¿Hacia qué años fue el tercer viaje?", reverso: "Hacia el 53 al 57.", apoyo: "Tercer viaje, hacia el 53 al 57" },
              { frente: "¿Qué ciudades principales visitó Pablo en el primer viaje, además de Chipre?", reverso: "Antioquía de Pisidia, Iconio, Listra y Derbe.", apoyo: "en Antioquía de Pisidia, Iconio, Listra y Derbe" },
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
            consigna: "Une cada viaje de Pablo con sus fechas aproximadas y su ruta.",
            pares: [
              ["Primer viaje", "Hacia el 46 al 48, por Chipre y el sur de Galacia"],
              ["Segundo viaje", "Hacia el 49 al 52, por primera vez en Europa"],
              ["Tercer viaje", "Hacia el 53 al 57, casi tres años en Éfeso"],
            ],
            apoyo: "Pablo hizo tres viajes, más o menos del 46 al 48, del 49 al 52 y del 53 al 57",
            explica: "El primer viaje fue hacia el 46 al 48, por Chipre y el sur de Galacia; el segundo, hacia el 49 al 52, llegó por primera vez a Europa; y el tercero, hacia el 53 al 57, pasó casi tres años en Éfeso.",
          },
          {
            consigna: "Une a los compañeros de Pablo con el viaje en que lo acompañaron.",
            pares: [
              ["Bernabé y Juan Marcos", "Primer viaje, hacia el 46 al 48"],
              ["Silas, Timoteo y Lucas", "Segundo viaje, hacia el 49 al 52"],
              ["Timoteo, Erasto y otros", "Tercer viaje, hacia el 53 al 57"],
            ],
            apoyo: "Los tres viajes de Pablo",
            explica: "Según el cuadro de la lección: en el primer viaje, Bernabé y Juan Marcos; en el segundo, Silas, Timoteo y Lucas; y en el tercero, Timoteo, Erasto y otros.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "En el viaje de regreso, Pablo y Bernabé volvieron a las iglesias nuevas. ¿Qué hicieron en cada iglesia, y a quién los encomendaron? Toca las palabras que lo dicen.",
            texto: "[[constituyeron ancianos]] en cada iglesia, y habiendo orado con ayunos, los encomendaron [[al Señor]]",
            apoyo: "No dejaron las iglesias sin líderes",
            ref: "Hechos 14:23",
            explica: "«constituyeron ancianos en cada iglesia, y habiendo orado con ayunos, los encomendaron al Señor»: no dejaron las iglesias sin líderes.",
          },
          {
            consigna: "La misión nació en una iglesia que oraba. ¿A quiénes apartó el Espíritu Santo, y para qué? Toca las palabras que lo dicen.",
            texto: "Ministrando éstos al Señor, y ayunando, dijo el Espíritu Santo: Apartadme a [[Bernabé y a Saulo]] para [[la obra a que los he llamado]]",
            apoyo: "La misión nació en una iglesia que oraba",
            ref: "Hechos 13:2",
            explica: "Mientras la iglesia ministraba al Señor y ayunaba, el Espíritu Santo dijo: «Apartadme a Bernabé y a Saulo para la obra a que los he llamado».",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué muestra cada pasaje del método de Pablo? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "metodo", texto: "El método de Pablo", x: 50, y: 12 },
              { id: "h13", texto: "Hechos 13:2-3", x: 15, y: 78 },
              { id: "h17", texto: "Hechos 17:2-3", x: 50, y: 90 },
              { id: "h14", texto: "Hechos 14:23", x: 85, y: 78 },
            ],
            enlaces: [
              { de: "h13", a: "metodo", relacion: "orar y seguir al Espíritu" },
              { de: "h17", a: "metodo", relacion: "empezar por la sinagoga" },
              { de: "h14", a: "metodo", relacion: "formar ancianos" },
            ],
            distractores: ["ir solo y al azar", "depender del misionero"],
            apoyo: "Su método fue claro: orar y seguir al Espíritu (Hechos 13:2-3), empezar por la sinagoga y explicar las Escrituras (Hechos 17:2-3), trabajar en equipo, formar ancianos en cada iglesia (Hechos 14:23) y volver a visitarlas",
            explica: "En Hechos 13:2-3, la iglesia ora y sigue al Espíritu; en Hechos 17:2-3, Pablo empieza por la sinagoga y explica las Escrituras; en Hechos 14:23, constituyen ancianos en cada iglesia.",
          },
          {
            consigna: "¿Cómo se unen las partes del método de Pablo? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "sinagoga", texto: "La sinagoga", x: 15, y: 15 },
              { id: "gentiles", texto: "Los gentiles", x: 85, y: 15 },
              { id: "ciudades", texto: "Las ciudades principales", x: 15, y: 50 },
              { id: "region", texto: "Toda la región", x: 85, y: 50 },
              { id: "iglesias", texto: "Cada iglesia nueva", x: 15, y: 85 },
              { id: "ancianos", texto: "Sus ancianos", x: 85, y: 85 },
            ],
            enlaces: [
              { de: "sinagoga", a: "gentiles", relacion: "primero, y luego a" },
              { de: "ciudades", a: "region", relacion: "desde allí llega a" },
              { de: "iglesias", a: "ancianos", relacion: "no queda sin" },
            ],
            distractores: ["en lugar de", "sin pasar por"],
            apoyo: "Empezar por la sinagoga y por los que temían a Dios, y luego ir a los gentiles",
            explica: "Pablo empezaba por la sinagoga y luego iba a los gentiles; iba a las ciudades principales, desde donde el evangelio se extendía por la región; y no dejaba las iglesias sin líderes: constituía ancianos en cada una.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 2, formar un equipo de dos o tres familias, en vez de enviar a una persona sola",
            ref: "Hechos 13:2-3",
            situacion: "Diriges un estudio bíblico en tu iglesia, y el pastor te pide abrir un grupo de estudio nuevo en otro barrio de la ciudad.",
            escenas: [
              {
                id: "e1",
                narra: "Antes de empezar, piensas cómo dar el primer paso.",
                pregunta: "¿Por dónde empiezas?",
                opciones: [
                  { texto: "Orando con la iglesia y buscando la dirección del Espíritu.", valor: 2, explica: "Como en Antioquía: la misión nació en una iglesia que oraba y seguía al Espíritu.", siguiente: "e2" },
                  { texto: "Alquilando un local grande, para que el grupo se vea importante.", valor: 0, explica: "El primer paso es orar con la iglesia y buscar la dirección del Espíritu, como en Antioquía.", siguiente: "e2" },
                  { texto: "Haciendo una lista de vecinos, y orando después si queda tiempo.", valor: 1, explica: "Conocer a los vecinos ayuda, pero el primer paso es orar con la iglesia y buscar la dirección del Espíritu.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Hay que decidir quiénes irán al barrio nuevo.",
                pregunta: "¿A quiénes envían?",
                opciones: [
                  { texto: "A un equipo de dos o tres familias de la iglesia.", valor: 2, explica: "Pablo trabajó en equipo: Bernabé, Silas, Timoteo, Lucas, Priscila y Aquila.", siguiente: "e3" },
                  { texto: "A ti solo, porque eres el que más sabe de la Biblia.", valor: 0, explica: "Se forma un equipo de dos o tres familias, en vez de enviar a una persona sola.", siguiente: "e2b" },
                  { texto: "A una sola familia, y las demás la ayudarán desde lejos.", valor: 1, explica: "Una familia es un buen comienzo, pero el ejemplo pide un equipo de dos o tres familias, como el equipo de Pablo.", siguiente: "e3" },
                ],
              },
              {
                id: "e2b",
                narra: "A los dos meses estás agotado: enseñas, visitas y organizas todo tú solo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Pides a la iglesia que se sumen dos o tres familias al trabajo.", valor: 2, explica: "Pablo no trabajaba solo: trabajar en equipo es parte de su método.", siguiente: "e3" },
                  { texto: "Sigues solo, aunque te canses, porque así nadie se equivoca en nada.", valor: 0, explica: "Se forma un equipo de dos o tres familias, en vez de enviar a una persona sola.", siguiente: "e3" },
                ],
              },
              {
                id: "e3",
                narra: "El equipo ya está en el barrio y busca con quién empezar.",
                pregunta: "¿Por dónde empiezan?",
                opciones: [
                  { texto: "Por las puertas abiertas: familiares, amigos y los que buscan a Dios.", valor: 2, explica: "Es el paso 3 del ejemplo, como Pablo, que empezaba por los que ya conocían las Escrituras." },
                  { texto: "Por las personas que más rechazan a la iglesia, para convencerlas primero.", valor: 0, explica: "Se empieza por las puertas abiertas: familiares, amigos y personas que buscan a Dios." },
                  { texto: "Por un gran evento público, sin conocer todavía a nadie del barrio.", valor: 0, explica: "Se empieza por las puertas abiertas: familiares, amigos y personas que buscan a Dios." },
                ],
              },
            ],
          },
          {
            apoyo: "Planta pensando en el día en que el grupo nuevo tenga sus propios líderes",
            ref: "Hechos 14:23",
            situacion: "Tu iglesia abrió un grupo de estudio bíblico en una casa de otro barrio, y tú lo diriges desde hace unos meses.",
            escenas: [
              {
                id: "e1",
                narra: "Llegan los primeros vecinos, con muchas preguntas sobre la fe.",
                pregunta: "¿Qué haces en cada reunión?",
                opciones: [
                  { texto: "Enseñas la Palabra con claridad, como Pablo en la casa de Justo.", valor: 2, explica: "Es el paso 4: enseñar la Palabra con claridad en una casa, como Pablo en la casa de Justo (Hechos 18:7)." },
                  { texto: "Solo conversan y comen juntos, para no espantar a nadie con la Biblia.", valor: 0, explica: "El ejemplo pide enseñar la Palabra con claridad en una casa, como Pablo en la casa de Justo." },
                  { texto: "Repites los temas que más le gustan al grupo, sin abrir mucho la Biblia.", valor: 0, explica: "Pablo mostraba por las Escrituras que el Cristo tenía que padecer y resucitar: se enseña la Palabra con claridad." },
                ],
              },
              {
                id: "e2",
                narra: "Algunos del grupo nuevo ya muestran fidelidad y ganas de servir.",
                pregunta: "¿Qué haces con ellos?",
                opciones: [
                  { texto: "Empiezas a formarlos desde ya como líderes del mismo grupo.", valor: 2, explica: "Es el paso 5: formar líderes del mismo grupo desde el principio. Pablo no dejó las iglesias sin líderes.", siguiente: "e3" },
                  { texto: "Esperas unos años, porque los líderes siempre deben venir de la iglesia madre.", valor: 0, explica: "Se forman líderes del mismo grupo desde el principio: Pablo constituyó ancianos en cada iglesia.", siguiente: "e2b" },
                  { texto: "Les das tareas pequeñas, pero sin pensar todavía en que lleguen a dirigir.", valor: 1, explica: "Darles tareas ayuda, pero el plan es formar líderes del mismo grupo desde el principio.", siguiente: "e3" },
                ],
              },
              {
                id: "e2b",
                narra: "La iglesia madre te pide dirigir otra obra, y nadie del grupo nuevo puede tomar tu lugar.",
                pregunta: "¿Qué aprendes?",
                opciones: [
                  { texto: "Que debiste formar líderes del grupo desde el principio, y empiezas ya.", valor: 2, explica: "Pablo no plantó iglesias para que dependieran de él: planta pensando en el día en que el grupo nuevo tenga sus propios líderes.", siguiente: "e3" },
                  { texto: "Que el grupo nunca podrá tener líderes propios, y que debes quedarte siempre.", valor: 0, explica: "Planta pensando en el día en que el grupo nuevo tenga sus propios líderes.", siguiente: "e3" },
                ],
              },
              {
                id: "e3",
                narra: "El grupo nuevo ya camina con sus propios líderes, pero se siente un poco solo.",
                pregunta: "¿Qué hace la iglesia madre?",
                opciones: [
                  { texto: "Sigue cerca: vuelve a visitarlos, los acompaña y mantiene el contacto.", valor: 2, explica: "Es el paso 6: volver, acompañar y mantener el contacto. Pablo volvía a visitar las iglesias y les escribía." },
                  { texto: "Se desentiende de ellos, porque el grupo ya tiene sus propios líderes.", valor: 0, explica: "La iglesia madre sigue cerca: Pablo volvía a visitar las iglesias y les escribía." },
                  { texto: "Les manda un saludo una vez al año, pero sin visitarlos ni acompañarlos.", valor: 1, explica: "Escribirles está bien, pero Pablo también volvía a visitar las iglesias: la iglesia madre sigue cerca." },
                ],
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
            consigna: "Completa lo que enseña la lección para abrir un grupo nuevo hoy.",
            texto: "Para abrir un grupo nuevo, empieza por las puertas [[abiertas]], forma líderes del mismo grupo desde el [[principio]] y recuerda que la iglesia madre sigue [[cerca]].",
            distractores: ["cerradas", "final", "lejos"],
            errores: {
              cerradas: "Se empieza por las puertas abiertas: familiares, amigos y personas que buscan a Dios.",
              final: "Se forman líderes del mismo grupo desde el principio.",
              lejos: "Hay que volver, acompañar y mantener el contacto: la iglesia madre sigue cerca.",
            },
            apoyo: "Paso 5, formar líderes del mismo grupo desde el principio",
            ref: "Hechos 14:23",
            explica: "El ejemplo de la lección: empezar por las puertas abiertas, formar líderes del mismo grupo desde el principio y mantener el contacto, porque la iglesia madre sigue cerca.",
          },
          {
            consigna: "Completa cómo sirve a la misión quien sigue el método de Pablo.",
            texto: "Sirvo a la misión en [[equipo]], formando a [[otros]] para que [[sigan]] la obra.",
            distractores: ["solitario", "nadie", "dejen"],
            errores: {
              solitario: "Pablo trabajó en equipo: Bernabé, Silas, Timoteo, Lucas, Priscila y Aquila.",
              nadie: "Pablo formó líderes: planta pensando en el día en que el grupo nuevo tenga sus propios líderes.",
              dejen: "Se forma a otros para que sigan la obra.",
            },
            apoyo: "Sirvo a la misión en equipo, formando a otros para que sigan la obra",
            ref: "Hechos 18:2-3",
            explica: "Como Pablo, que trabajó en equipo y formó ancianos en cada iglesia, se sirve a la misión en equipo, formando a otros para que sigan la obra.",
          },
        ],
      },
      // (en el mapa: se toca el lugar que responde; lo que se pregunta es lo que cuenta la lección)
      {
        id: "a8",
        objetivo: 0,
        pieza: "mapa",
        versiones: [
          {
            mapa: "viajes-de-pablo",
            lugares: ["antioquia", "listra", "corinto", "efeso", "filipos", "roma"],
            preguntas: [
              { texto: "¿Desde qué ciudad salían Pablo y sus compañeros a llevar el evangelio?", lugar: "antioquia", explica: "Desde Antioquía de Siria, Pablo y sus compañeros llevaron el evangelio por Chipre, Asia Menor, Macedonia y Grecia.", apoyo: "Desde Antioquía, Pablo y sus compañeros llevaron el evangelio por Chipre, Asia Menor, Macedonia y Grecia", ref: "Hechos 13:2-3" },
              { texto: "¿A cuál de estas ciudades llegó Pablo en el primer viaje, por el sur de Galacia?", lugar: "listra", explica: "El primer viaje fue por Chipre y el sur de Galacia: Antioquía de Pisidia, Iconio, Listra y Derbe.", apoyo: "con Bernabé, por Chipre y el sur de Galacia, en Antioquía de Pisidia, Iconio, Listra y Derbe", ref: "Hechos 14:6" },
              { texto: "¿En qué ciudad se quedó Pablo un año y seis meses, en el segundo viaje?", lugar: "corinto", explica: "En el segundo viaje, Pablo se quedó en Corinto un año y seis meses.", apoyo: "Corinto, donde se quedó un año y seis meses", ref: "Hechos 18:11" },
            ],
          },
          {
            mapa: "viajes-de-pablo",
            lugares: ["derbe", "filipos", "efeso", "antioquia", "jerusalen", "roma"],
            preguntas: [
              { texto: "¿A cuál de estas ciudades llegó Pablo en el primer viaje, por el sur de Galacia?", lugar: "derbe", explica: "El primer viaje, con Bernabé, pasó por Chipre y por las ciudades del sur de Galacia: Antioquía de Pisidia, Iconio, Listra y Derbe.", apoyo: "con Bernabé, por Chipre y el sur de Galacia, en Antioquía de Pisidia, Iconio, Listra y Derbe", ref: "Hechos 14:6" },
              { texto: "¿A qué ciudad llegó Pablo en el segundo viaje, por primera vez en Europa?", lugar: "filipos", explica: "En el segundo viaje, Pablo llegó por primera vez a Europa: Filipos, Tesalónica, Berea, Atenas y Corinto.", apoyo: "por primera vez en Europa: Filipos, Tesalónica, Berea, Atenas y Corinto", ref: "Hechos 16:11-12" },
              { texto: "¿Desde qué ciudad llegó la palabra a toda Asia, en el tercer viaje?", lugar: "efeso", explica: "En el tercer viaje, Pablo pasó casi tres años en Éfeso, y desde allí la palabra llegó a toda Asia.", apoyo: "casi tres años en Éfeso, desde donde la palabra llegó a toda Asia", ref: "Hechos 19:10" },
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
            apoyo: "No lo hicieron al azar: oraban, seguían al Espíritu, empezaban por la sinagoga, formaban líderes y volvían a visitar a las iglesias",
            ref: "Hechos 14:23",
            clave: {
              id: "pr-biblicos-avanzados-2-5-a7-1",
              tipo: "corta",
              pregunta: "¿Cuál fue el método de Pablo para plantar iglesias, según Hechos 13:2-3, 17:2-3 y 14:23?",
              ideas: [
                { id: "orar", peso: 35, texto: "Orar y seguir al Espíritu, como la iglesia de Antioquía (Hechos 13:2-3).", formas: ["ora*", "ayun*", "segu* al espiritu", "direccion del espiritu", "el espiritu (los|lo) (aparto|envio|guio|guiaba)"] },
                { id: "sinagoga", peso: 35, texto: "Empezar por la sinagoga y explicar las Escrituras (Hechos 17:2-3).", formas: ["sinagoga", "explic* las escrituras", "por las escrituras", "conocian las escrituras", "temian a dios"] },
                { id: "ancianos", peso: 30, texto: "Formar ancianos en cada iglesia y volver a visitarlas (Hechos 14:23).", formas: ["ancianos", "lideres", "volv* a visitar*", "visitarlas", "visitaba*"] },
              ],
              modelo: "Pablo oraba y seguía al Espíritu, como la iglesia de Antioquía; empezaba por la sinagoga y explicaba las Escrituras; y formaba ancianos en cada iglesia y volvía a visitarlas.",
            },
          },
          {
            apoyo: "Pablo no plantó iglesias para que dependieran de él",
            ref: "Hechos 17:2-3",
            clave: {
              id: "pr-biblicos-avanzados-2-5-a7-2",
              tipo: "corta",
              pregunta: "Un alumno dice que Pablo viajaba al azar, adonde lo llevara el camino. ¿Qué le explicas sobre su método?",
              ideas: [
                { id: "orar", peso: 35, texto: "No era al azar: oraba y seguía al Espíritu, que cerraba unas puertas y abría otras.", formas: ["ora*", "ayun*", "segu* al espiritu", "direccion del espiritu", "el espiritu (guiaba|abria|cerraba)", "puertas"] },
                { id: "sinagoga", peso: 35, texto: "Iba a las ciudades principales y empezaba por la sinagoga, explicando las Escrituras.", formas: ["sinagoga", "ciudades principales", "ciudades clave", "explic* las escrituras", "por las escrituras"] },
                { id: "equipo", peso: 30, texto: "Trabajaba en equipo, formaba ancianos y volvía a visitar las iglesias.", formas: ["equipo", "ancianos", "lideres", "volv* a visitar*", "visitaba*", "companeros"] },
              ],
              errores: [
                { id: "azar", texto: "Pablo no viajaba al azar: oraba, seguía al Espíritu y tenía un método claro.", formas: ["(viajaba|iba|andaba) al azar", "sin rumbo", "tiene razon"], anula: "orar" },
              ],
              modelo: "Le explico que no viajaba al azar: oraba y seguía al Espíritu. Iba a las ciudades principales y empezaba por la sinagoga, explicando las Escrituras. Trabajaba en equipo, formaba ancianos y volvía a visitar las iglesias.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Los juicios de Pablo y la llegada a Roma
    "biblicos-avanzados-2-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Dónde fue arrestado Pablo, hacia el año 57?", reverso: "En el templo de Jerusalén.", apoyo: "Pablo es arrestado en el templo de Jerusalén y se defiende ante el pueblo y ante el concilio" },
              { frente: "¿Cuánto tiempo pasó Pablo preso en Cesarea?", reverso: "Dos años.", apoyo: "Pasa dos años preso en Cesarea y se defiende ante el gobernador Félix" },
              { frente: "¿Ante qué gobernador apeló Pablo a César?", reverso: "Ante el gobernador Festo.", apoyo: "Ante el gobernador Festo apela a César, y da testimonio ante el rey Agripa" },
              { frente: "¿Qué hicieron los hermanos cuando Pablo llegaba a Roma?", reverso: "Salieron a recibirlo en el camino.", apoyo: "Llega a Roma, y los hermanos salen a recibirlo en el camino" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué parecen, a primera vista, los últimos capítulos de Hechos?", reverso: "El relato de un fracaso.", apoyo: "Los últimos capítulos de Hechos parecen el relato de un fracaso" },
              { frente: "¿Ante quiénes da testimonio Pablo en cada paso?", reverso: "Ante gobernadores y reyes.", apoyo: "en cada paso Pablo da testimonio ante gobernadores y reyes" },
              { frente: "¿Qué promesa cumple Dios en los últimos capítulos de Hechos?", reverso: "La de llevar a Pablo a Roma.", apoyo: "Dios cumple su promesa de llevarlo a Roma" },
              { frente: "¿Cómo termina el libro de Hechos?", reverso: "Con el evangelio predicado sin impedimento.", apoyo: "el libro termina con el evangelio predicado sin impedimento" },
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
            consigna: "Sigue a Pablo desde su arresto hasta Roma. Ordena los hechos del primero al último.",
            eventos: [
              { texto: "Es arrestado en el templo y se defiende ante el pueblo y el concilio", fecha: "Hacia el 57" },
              { texto: "Pasa dos años preso en Cesarea y se defiende ante Félix", fecha: "Hacia el 57 al 59" },
              { texto: "Apela a César ante Festo y da testimonio ante el rey Agripa", fecha: "Hacia el 59" },
              { texto: "Viaja preso a Roma, naufraga y pasa el invierno en Malta", fecha: "Hacia el 59 y el 60" },
              { texto: "Llega a Roma, y los hermanos salen a recibirlo", fecha: "Hacia el 60" },
              { texto: "Vive dos años en una casa alquilada, predicando sin impedimento", fecha: "Hacia el 60 al 62" },
            ],
            apoyo: "Desde su arresto en Jerusalén, hacia el año 57, hasta Roma, Pablo dio testimonio ante Félix, Festo y el rey Agripa",
            ref: "Hechos 21:27-33",
            explica: "Arrestado en el templo hacia el 57, Pablo pasa dos años preso en Cesarea (57 al 59), apela a César ante Festo hacia el 59, naufraga y pasa el invierno en Malta (59 y 60), llega a Roma hacia el 60 y vive dos años en una casa alquilada, predicando sin impedimento (60 al 62).",
          },
          {
            consigna: "Ordena en el tiempo el camino de Pablo hasta Roma, del primer hecho al último.",
            eventos: [
              { texto: "Se defiende ante el concilio, después de su arresto en Jerusalén", fecha: "Hacia el 57" },
              { texto: "El gobernador Félix lo oye, mientras está preso en Cesarea", fecha: "Hacia el 57 al 59" },
              { texto: "El rey Agripa escucha su testimonio", fecha: "Hacia el 59" },
              { texto: "Dios lo guarda en el naufragio, camino a Roma", fecha: "Hacia el 59 y el 60" },
              { texto: "Predica el reino de Dios en Roma, en una casa alquilada", fecha: "Hacia el 60 al 62" },
            ],
            apoyo: "Dios lo guardó en el naufragio y lo llevó a Roma, como le había prometido",
            ref: "Hechos 27:23-24",
            explica: "Después de su arresto, hacia el 57, Pablo se defiende ante el concilio; preso en Cesarea, ante Félix (57 al 59); hacia el 59, ante el rey Agripa; Dios lo guarda en el naufragio (59 y 60), y en Roma predica el reino de Dios en una casa alquilada (60 al 62).",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es lo que parecía o lo que era en realidad? Lleva cada frase a su grupo.",
            grupos: ["Lo que parecía", "Lo que era en realidad"],
            frases: [
              { texto: "Pablo estaba vencido, preso y encadenado", grupo: 0 },
              { texto: "La tormenta los hundiría", grupo: 0 },
              { texto: "El libro quedaba sin final", grupo: 0 },
              { texto: "El evangelio llegaba a gobernadores, reyes y soldados", grupo: 1 },
              { texto: "Dios salvó a las doscientas setenta y seis personas de la nave", grupo: 1 },
              { texto: "El final queda abierto para que la iglesia siga la misión", grupo: 1 },
            ],
            apoyo: "Pero Lucas muestra lo contrario",
            ref: "Filipenses 1:12-13",
            explica: "Parecía que Pablo estaba vencido, que la tormenta los hundiría y que el libro quedaba sin final; en realidad el evangelio llegaba a gobernadores, reyes y soldados, Dios salvó a las doscientas setenta y seis personas de la nave y el final queda abierto para que la iglesia siga la misión.",
          },
          {
            consigna: "¿Parece un fracaso o es lo que Lucas muestra en realidad? Lleva cada frase a su grupo.",
            grupos: ["Lo que parece un fracaso", "Lo que Lucas muestra"],
            frases: [
              { texto: "Pablo, arrestado en el templo", grupo: 0 },
              { texto: "Dos años preso en Cesarea", grupo: 0 },
              { texto: "Un naufragio en el viaje a Roma", grupo: 0 },
              { texto: "Pablo da testimonio ante gobernadores y reyes", grupo: 1 },
              { texto: "Dios cumple su promesa de llevarlo a Roma", grupo: 1 },
              { texto: "El evangelio, predicado sin impedimento", grupo: 1 },
            ],
            apoyo: "Los últimos capítulos de Hechos parecen el relato de un fracaso",
            ref: "Hechos 28:30-31",
            explica: "Los últimos capítulos parecen un fracaso: Pablo arrestado, dos años preso en Cesarea, en medio de un naufragio. Pero Lucas muestra lo contrario: Pablo da testimonio ante gobernadores y reyes, Dios cumple su promesa de llevarlo a Roma y el evangelio se predica sin impedimento.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada razón de Lucas para contar los juicios con lo que muestra Hechos.",
            pares: [
              ["Los cristianos no eran un peligro para Roma", "Varias autoridades no hallaron delito en Pablo"],
              ["Jesús cumplió su palabra", "Sus testigos hablaron ante gobernadores y reyes"],
              ["La fe en Cristo es la esperanza de Israel", "Pablo está preso por la esperanza de la resurrección"],
              ["Ánimo para los creyentes perseguidos", "Dios estaba con Pablo en la cárcel y en el mar"],
            ],
            apoyo: "Para mostrar que los cristianos no eran un peligro para Roma: varias autoridades no hallaron delito en Pablo",
            ref: "Hechos 26:31-32",
            explica: "Lucas cuenta los juicios para mostrar que los cristianos no eran un peligro para Roma, que Jesús cumplió su palabra, que la fe en Cristo es la esperanza de Israel y para animar a los creyentes perseguidos: Dios estaba con Pablo en la cárcel y en el mar.",
          },
          {
            consigna: "Une cada momento de los juicios con lo que Lucas quiere mostrar.",
            pares: [
              ["Pablo habla ante Félix, Festo y el rey Agripa", "Jesús dijo que sus testigos hablarían ante reyes"],
              ["Pablo, preso por la esperanza de la resurrección", "La fe en Cristo es la esperanza de Israel"],
              ["El Señor anima a Pablo de noche en la cárcel", "Dios está con los creyentes perseguidos"],
              ["Las autoridades no hallan delito en Pablo", "Los cristianos no son un peligro para Roma"],
            ],
            apoyo: "Para animar a los creyentes perseguidos: Dios estaba con Pablo en la cárcel y en el mar",
            ref: "Hechos 23:11",
            explica: "Cuando Pablo habla ante Félix, Festo y Agripa se cumple lo que Jesús dijo; preso por la esperanza de la resurrección, muestra que la fe en Cristo es la esperanza de Israel; el Señor lo anima en la cárcel, y las autoridades no hallan delito: los cristianos no son un peligro para Roma.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un alumno de tu clase te dice: Leí en un libro cómo murió Pablo. Enséñanos eso como el final del libro de Hechos.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que Hechos no cuenta el juicio final de Pablo ni su muerte: termina con el evangelio en marcha.", bien: true, explica: "Hechos 28 no cuenta el juicio final de Pablo ni su muerte: Lucas termina con el evangelio en marcha." },
              { texto: "Que sí: lo que viene de la tradición posterior se puede enseñar como si fuera la historia de Hechos.", explica: "No presentes como historia de Hechos lo que viene de la tradición posterior." },
              { texto: "Que Hechos sí cuenta la muerte de Pablo, pero en un capítulo que casi nadie lee en las iglesias.", explica: "Hechos 28 no cuenta el juicio final de Pablo ni su muerte." },
              { texto: "Que el final de Pablo no importa, porque los últimos capítulos de Hechos tampoco importan mucho.", explica: "Lucas no cuenta el final de Pablo porque el que no termina es el evangelio." },
            ],
            apoyo: "No presentes como historia de Hechos lo que viene de la tradición posterior",
            ref: "Hechos 28:30-31",
            explica: "Hechos 28 no cuenta el juicio final de Pablo ni su muerte: Lucas termina con el evangelio en marcha. No presentes como historia de Hechos lo que viene de la tradición posterior.",
          },
          {
            caso: "Una alumna de tu grupo de estudio te dice: Si Hechos termina sin contar el final de Pablo, el libro quedó incompleto y ya no nos dice nada.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que el que no termina es el evangelio: el final queda abierto para que la iglesia siga la misión.", bien: true, explica: "Lucas no cuenta el final de Pablo: el que no termina es el evangelio, y la historia sigue abierta en la misión de la iglesia." },
              { texto: "Que tiene razón: a Lucas se le acabó el tiempo, y por eso el libro se quedó sin terminar del todo.", explica: "Lucas termina con el evangelio en marcha: el final queda abierto para que la iglesia siga la misión." },
              { texto: "Que el final no importa, porque Hechos solo cuenta la historia de unos hombres de otro tiempo.", explica: "Hechos termina con el evangelio predicado sin impedimento, y la historia sigue abierta en la misión de la iglesia." },
              { texto: "Que la misión de la iglesia terminó cuando Pablo llegó a Roma, y hoy solo nos toca recordarla.", explica: "El final queda abierto para que la iglesia siga la misión: la historia sigue abierta en la misión de la iglesia." },
            ],
            apoyo: "Parecía que el libro quedaba sin final; en realidad el final queda abierto para que la iglesia siga la misión",
            ref: "Hechos 28:30-31",
            explica: "Lucas no cuenta el final de Pablo: el que no termina es el evangelio. El final queda abierto para que la iglesia siga la misión.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 5, ayudarlo a ver cómo puede dar testimonio donde está",
            ref: "Hechos 23:11",
            titulo: "Un alumno en la cárcel",
            relato: [
              "Eres maestro de la clase bíblica de adultos. Uno de tus alumnos está preso desde hace unos meses.",
              "Te manda decir con su familia: ¿Dios se olvidó de mí? Aquí no puedo hacer nada por él.",
              "Decides visitarlo con la Biblia, pensando en los últimos capítulos de Hechos.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero al llegar?",
                opciones: [
                  { texto: "Lo escucho, como si yo estuviera preso con él.", bien: true, explica: "Es el primer paso: visitarlo y escucharlo, acordándote de él como si estuvieras preso con él." },
                  { texto: "Le doy un sermón largo sobre por qué terminó en la cárcel.", explica: "Primero se visita y se escucha, acordándote de él como si estuvieras preso con él (Hebreos 13:3)." },
                  { texto: "Le digo enseguida que no tiene por qué sentirse así.", explica: "Antes de hablar, se escucha: acordándote de él como si estuvieras preso con él (Hebreos 13:3)." },
                ],
                apoyo: "Paso 1, visitarlo y escucharlo, acordándote de él como si estuvieras preso con él (Hebreos 13:3)",
                explica: "Visitarlo y escucharlo es el primer paso, acordándote de él como si estuvieras preso con él (Hebreos 13:3).",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué pasaje lees con él?",
                opciones: [
                  { texto: "Hechos 23:11: el Señor animó a Pablo de noche en la cárcel.", bien: true, explica: "El Señor se le presentó a Pablo de noche en la cárcel y le dijo que tuviera ánimo." },
                  { texto: "Uno que le promete que saldrá libre muy pronto, si tiene bastante fe.", explica: "El pasaje del ejemplo es Hechos 23:11: el Señor animó a Pablo de noche en la cárcel." },
                  { texto: "Ninguno: en la cárcel es mejor no hablar de la Biblia ni de Dios.", explica: "Se lee Hechos 23:11: el Señor se le presentó a Pablo de noche en la cárcel y le dijo que tuviera ánimo." },
                ],
                apoyo: "Paso 2, leer Hechos 23:11: el Señor se le presentó a Pablo de noche en la cárcel y le dijo que tuviera ánimo",
                explica: "Dios estaba con Pablo en la cárcel y en el mar: el Señor se le presentó de noche en la cárcel y le dijo que tuviera ánimo.",
              },
              {
                tipo: "situacion",
                pregunta: "Él insiste: Aquí no puedo hacer nada por Dios. ¿Qué le muestras?",
                opciones: [
                  { texto: "Que Pablo siguió dando testimonio preso, ante guardias y autoridades.", bien: true, explica: "Pablo siguió dando testimonio preso, ante los guardias y las autoridades: el evangelio llegaba a gobernadores, reyes y soldados." },
                  { texto: "Que tiene razón: preso no puede servir a Dios, y debe esperar a salir libre.", explica: "Pablo siguió dando testimonio preso: preso y encadenado, el evangelio llegaba a gobernadores, reyes y soldados." },
                  { texto: "Que Pablo nunca estuvo preso, así que su caso es muy distinto del suyo.", explica: "Pablo pasó dos años preso en Cesarea y llegó preso a Roma, y siguió dando testimonio." },
                ],
                apoyo: "Paso 3, mostrarle que Pablo siguió dando testimonio preso, ante los guardias y las autoridades",
                explica: "Parecía que Pablo estaba vencido, preso y encadenado; en realidad el evangelio llegaba a gobernadores, reyes y soldados (Filipenses 1:12-13).",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, animarlo a orar y a leer la Palabra cada día",
                clave: {
                  id: "pr-biblicos-avanzados-2-6-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cómo lo animarás a vivir su fe donde está, y qué harás después?",
                  ideas: [
                    { id: "orar", peso: 35, texto: "Lo animaré a orar y a leer la Palabra cada día.", formas: ["ora*", "leer la (palabra|biblia)", "lea la (palabra|biblia)", "la (palabra|biblia) cada dia"] },
                    { id: "testimonio", peso: 35, texto: "Lo ayudaré a ver cómo puede dar testimonio donde está.", formas: ["testimonio", "testigo", "hablar de (cristo|jesus|dios)", "hable de (cristo|jesus|dios)", "compartir su fe", "comparta su fe"] },
                    { id: "visitar", peso: 30, texto: "Seguiré visitándolo y acompañaré a su familia.", formas: ["visit*", "acompan*", "su familia", "volver a verlo", "volvere a verlo"] },
                  ],
                  modelo: "Lo animaré a orar y a leer la Palabra cada día, y lo ayudaré a ver cómo puede dar testimonio donde está. Después seguiré visitándolo y acompañaré a su familia.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 6, seguir visitándolo y acompañar a su familia",
            ref: "Hechos 27:23-24",
            titulo: "La carta desde la cárcel",
            relato: [
              "Diriges un grupo de estudio bíblico. La esposa de un hermano del grupo te cuenta que su esposo está preso y muy desanimado.",
              "Él te escribe una carta: Siento que Dios me abandonó. ¿De qué sirve ahora mi vida?",
              "Preparas tu respuesta y tu visita con lo que enseña Hechos 21 a 28.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Voy a visitarlo y lo escucho con calma.", bien: true, explica: "Es el primer paso: visitarlo y escucharlo, acordándote de él como si estuvieras preso con él." },
                  { texto: "Le mando un versículo por mensaje y no vuelvo a escribirle.", explica: "El ejemplo pide visitarlo y escucharlo, y seguir visitándolo y acompañar a su familia." },
                  { texto: "Espero a que salga libre para hablar con él de su fe.", explica: "Se lo visita y se lo escucha ahora, acordándote de él como si estuvieras preso con él (Hebreos 13:3)." },
                ],
                apoyo: "Paso 1, visitarlo y escucharlo, acordándote de él como si estuvieras preso con él (Hebreos 13:3)",
                explica: "Visitarlo y escucharlo es el primer paso, acordándote de él como si estuvieras preso con él (Hebreos 13:3).",
              },
              {
                tipo: "situacion",
                pregunta: "Él dice: Dios me abandonó. ¿Qué le cuentas de Pablo?",
                opciones: [
                  { texto: "Que en la tormenta un ángel de Dios le dijo que no temiera.", bien: true, explica: "En medio de la tormenta, el ángel de Dios le dijo: «Pablo, no temas; es necesario que comparezcas ante César». Y Dios lo llevó a Roma." },
                  { texto: "Que Pablo también se sintió abandonado y por eso dejó de creer en Dios.", explica: "Pablo dijo ante Agripa: «habiendo obtenido auxilio de Dios, persevero hasta el día de hoy»." },
                  { texto: "Que a Pablo nunca le pasó nada difícil, porque tenía mucha más fe que él.", explica: "Pablo fue arrestado, pasó dos años preso en Cesarea y naufragó; pero Dios estaba con él en la cárcel y en el mar." },
                ],
                apoyo: "La promesa de Dios estaba por encima del mar y de los hombres",
                explica: "En medio de la tormenta, el ángel de Dios le dijo: «Pablo, no temas; es necesario que comparezcas ante César». La promesa de Dios estaba por encima del mar y de los hombres.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué lo ayudas a ver sobre su vida en la cárcel?",
                opciones: [
                  { texto: "Cómo puede dar testimonio de Cristo donde está.", bien: true, explica: "Es el paso 5: ayudarlo a ver cómo puede dar testimonio donde está, como Pablo, que siguió dando testimonio preso." },
                  { texto: "Que su vida vale poco hasta que salga de la cárcel.", explica: "Pablo siguió dando testimonio preso: también él puede dar testimonio donde está." },
                  { texto: "Que debe guardar su fe en secreto para no tener problemas.", explica: "Se lo ayuda a ver cómo puede dar testimonio donde está, como Pablo, ante los guardias y las autoridades." },
                ],
                apoyo: "Paso 5, ayudarlo a ver cómo puede dar testimonio donde está",
                explica: "Pablo siguió dando testimonio preso, ante los guardias y las autoridades: también él puede dar testimonio donde está.",
              },
              {
                tipo: "explica",
                apoyo: "Para animar a los creyentes perseguidos: Dios estaba con Pablo en la cárcel y en el mar",
                clave: {
                  id: "pr-biblicos-avanzados-2-6-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué le escribirás, con lo que muestra Hechos sobre Pablo, para que vea que Dios no se olvidó de él?",
                  ideas: [
                    { id: "conpablo", peso: 50, texto: "Que Dios estaba con Pablo en la cárcel y en el mar: el Señor lo animó y cumplió su promesa.", formas: ["(estaba|estuvo) con pablo", "dios (estaba|estuvo) con el", "pablo en la carcel", "lo animo", "tuviera animo", "no temas", "no temiera", "cumplio su promesa", "lo guardo", "lo llevo a roma"] },
                    { id: "testimonio", peso: 50, texto: "Que Pablo siguió dando testimonio preso, y él también puede dar testimonio donde está.", formas: ["testimonio", "testigo", "siguio predicando", "hablar de (cristo|jesus)", "compartir su fe"] },
                  ],
                  modelo: "Le escribiré que Dios estaba con Pablo en la cárcel y en el mar: el Señor lo animó de noche y cumplió su promesa. Y que Pablo siguió dando testimonio preso; él también puede dar testimonio donde está.",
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
            apoyo: "Para mostrar que Jesús cumplió su palabra: sus testigos hablarían ante gobernadores y reyes",
            ref: "Hechos 26:22-23",
            clave: {
              id: "pr-biblicos-avanzados-2-6-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué Lucas dedica tanto espacio a las defensas de Pablo ante las autoridades? Da tres razones.",
              ideas: [
                { id: "peligro", peso: 35, negativa: true, texto: "Para mostrar que los cristianos no eran un peligro para Roma: varias autoridades no hallaron delito en Pablo.", formas: ["peligro*", "delito", "inocente", "culpable*", "nada malo"] },
                { id: "palabra", peso: 35, texto: "Para mostrar que Jesús cumplió su palabra: sus testigos hablarían ante gobernadores y reyes.", formas: ["cumplio su palabra", "cumplio lo que (dijo|prometio|anuncio)", "jesus lo (dijo|anuncio|prometio)", "gobernadores y reyes", "ante (reyes|gobernadores)", "testigos hablarian"] },
                { id: "animar", peso: 30, texto: "Para mostrar que la fe en Cristo es la esperanza de Israel y para animar a los creyentes perseguidos.", formas: ["anim*", "perseguidos", "persecucion", "esperanza de israel", "esperanza de la resurreccion", "dios (estaba|esta) con"] },
              ],
              errores: [
                { id: "peligro", texto: "Los cristianos no eran un peligro para Roma: varias autoridades no hallaron delito en Pablo.", formas: ["(eran|era|son|es) un peligro", "(eran|era|es) culpable*", "hallaron delito"], anula: "peligro" },
              ],
              modelo: "Para mostrar que los cristianos no eran un peligro para Roma, porque las autoridades no hallaron delito en Pablo; que Jesús cumplió su palabra, pues sus testigos hablaron ante gobernadores y reyes; y para animar a los creyentes perseguidos.",
            },
          },
          {
            apoyo: "Su defensa es, en realidad, la predicación de Cristo resucitado",
            ref: "Hechos 26:22-23",
            clave: {
              id: "pr-biblicos-avanzados-2-6-a7-2",
              tipo: "corta",
              pregunta: "Un alumno dice que los últimos capítulos de Hechos son aburridos: solo juicios y discursos. ¿Por qué los cuenta Lucas? Dale tres razones.",
              ideas: [
                { id: "peligro", peso: 35, negativa: true, texto: "Muestran que los cristianos no eran un peligro para Roma: varias autoridades no hallaron delito en Pablo.", formas: ["peligro*", "delito", "inocente", "culpable*", "nada malo"] },
                { id: "palabra", peso: 35, texto: "Muestran que Jesús cumplió su palabra: sus testigos hablaron ante gobernadores y reyes, y la defensa de Pablo es la predicación de Cristo resucitado.", formas: ["cumplio su palabra", "cumplio lo que (dijo|prometio|anuncio)", "jesus lo (dijo|anuncio|prometio)", "gobernadores y reyes", "ante (reyes|gobernadores)", "predicacion de cristo", "predica* a cristo"] },
                { id: "animar", peso: 30, texto: "Muestran que la fe en Cristo es la esperanza de Israel y animan a los creyentes perseguidos.", formas: ["anim*", "perseguidos", "persecucion", "esperanza de israel", "esperanza de la resurreccion", "dios (estaba|esta) con"] },
              ],
              errores: [
                { id: "peligro", texto: "Los cristianos no eran un peligro para Roma: varias autoridades no hallaron delito en Pablo.", formas: ["(eran|era|son|es) un peligro", "(eran|era|es) culpable*", "hallaron delito"], anula: "peligro" },
              ],
              modelo: "Le explico que no son aburridos: muestran que los cristianos no eran un peligro para Roma, que Jesús cumplió su palabra y sus testigos hablaron ante gobernadores y reyes, y animan a los creyentes perseguidos.",
            },
          },
        ],
      },
    ],
  },
};
