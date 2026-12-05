/**
 * Las prácticas de la materia `liderazgo-administracion-4` (especialidad Liderazgo y administración · Planificación y
 * proyectos ministeriales). Hechas solo con lo que dice cada lección (server/academia/contenido/liderazgo-administracion-4.ts),
 * con la guía de docs/academia-practicas.md. Las situaciones son de quien planifica y lleva adelante un proyecto en un
 * ministerio. No repite las de «Administración y gobierno de la iglesia» (Nivel 5), «Liderazgo II» (Nivel 5) ni
 * «Plantación de iglesias» (evangelismo-misiones-5): aquí se baja a la práctica de las metas y los proyectos.
 *
 * Ninguna lección marca puntos por confirmar. Las metas SMART (George T. Doran, 1981) y las etapas de un proyecto (guía
 * PMBOK) se preguntan solo como las presenta la lección, sin métodos de gestión que la lección no da.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_LIDERAZGO_ADMINISTRACION_4: PracticasMateria = {
  materia: "liderazgo-administracion-4",
  mision: {
    titulo: "Un año de proyectos que sí se terminan",
    intro: "El consejo de tu iglesia te pidió coordinar la planificación del año que viene y llevar adelante su proyecto más grande. Vas a recorrer todo el camino: planear con fe y en oración, escribir con el equipo la misión, la visión y los valores, convertir los deseos en metas claras y en un plan del año, llevar el proyecto por sus etapas, hacer su cronograma, su lista de riesgos y su presupuesto, y al final evaluarlo y contar a la iglesia lo que Dios hizo. Repasa las seis lecciones para tener listo cada paso.",
    cierre: "Ya sabes planear con fe y llevar un proyecto hasta el final: orar antes de escribir nada, decir si el Señor quiere, escribir una visión clara, poner pocas metas con nombre, número y fecha, cuidar el alcance, calcular antes de empezar, ajustar con el consejo cuando algo cambia y evaluar con números honestos. El corazón del hombre piensa su camino, pero es Jehová quien endereza sus pasos.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Planificar con fe
    "liderazgo-administracion-4-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Con qué corazón se planea con fe?", reverso: "Dispuesto a que Dios cambie el rumbo.", apoyo: "con los pies en la tierra y el corazón dispuesto a que él cambie el rumbo" },
              { frente: "¿Prohíbe Santiago hacer planes?", reverso: "No: corrige el orgullo del que planea sin Dios.", apoyo: "Santiago no prohíbe planear: corrige el orgullo del que planea sin Dios" },
              { frente: "¿Qué enseña Santiago a decir al hacer planes?", reverso: "«Si el Señor quiere, viviremos y haremos esto o aquello».", apoyo: "enseña a decir: «Si el Señor quiere, viviremos y haremos esto o aquello»" },
              { frente: "¿A quién alaba Jesús en Lucas 14:28?", reverso: "Al que calcula los gastos antes de edificar.", apoyo: "Jesús alaba al que calcula los gastos antes de edificar" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Planear es controlar el futuro?", reverso: "No: es poner delante de Dios lo que creemos que él quiere.", apoyo: "Planear no es controlar el futuro: es poner delante de Dios lo que creemos que él quiere" },
              { frente: "¿A quién guía Dios, según la Biblia?", reverso: "Al que planea con humildad.", apoyo: "la Biblia muestra a un Dios que guía al que planea con humildad" },
              { frente: "¿Qué corrige Santiago en el que planea sin Dios?", reverso: "Su orgullo.", apoyo: "corrige el orgullo del que planea sin Dios" },
              { frente: "¿Con quién y de qué manera se planea?", reverso: "Con el equipo y en oración, no a solas ni sin Dios.", apoyo: "Se planea con el equipo y en oración, no a solas ni sin Dios" },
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
            ref: "Santiago 4:15",
            consigna: "Santiago corrige al que planea sin Dios. ¿Qué enseña a decir antes de hacer planes? Toca las palabras que lo dicen.",
            texto: "[[Si el Señor quiere]], viviremos y haremos esto o aquello",
            apoyo: "Santiago no prohíbe planear: corrige el orgullo del que planea sin Dios",
            explica: "Santiago no prohíbe planear: enseña a decir «Si el Señor quiere, viviremos y haremos esto o aquello», y así se planea con humildad.",
          },
          {
            ref: "Proverbios 16:9",
            consigna: "El hombre piensa su camino. ¿Qué hace Jehová con él? Toca las palabras que lo dicen.",
            texto: "El corazón del hombre piensa su camino; Mas [[Jehová endereza sus pasos]]",
            apoyo: "Nosotros pensamos el camino, y Dios guía cada paso",
            explica: "Nosotros pensamos el camino, y Dios guía cada paso: por eso se planea con fe y con el corazón dispuesto a que él cambie el rumbo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es planear con fe o planear sin Dios? Lleva cada frase a su grupo.",
            grupos: ["Planear con fe", "Planear sin Dios"],
            frases: [
              { texto: "Se empieza orando", grupo: 0 },
              { texto: "Se dice si el Señor quiere, y se ajusta", grupo: 0 },
              { texto: "Se planea con el equipo", grupo: 0 },
              { texto: "Se empieza por lo que nos gusta", grupo: 1 },
              { texto: "El plan se vuelve más importante que la obediencia", grupo: 1 },
              { texto: "Uno solo decide y los demás se enteran", grupo: 1 },
            ],
            apoyo: "Se planea con el equipo y en oración, no a solas ni sin Dios",
            explica: "Con fe se empieza orando, se dice si el Señor quiere y se ajusta, y se planea con el equipo. Sin Dios se empieza por lo que nos gusta, el plan se vuelve más importante que la obediencia y uno solo decide.",
          },
          {
            consigna: "¿Este consejo planea con fe o planea sin Dios? Lleva cada frase a su grupo.",
            grupos: ["Planea con fe", "Planea sin Dios"],
            frases: [
              { texto: "Abren la reunión buscando juntos la voluntad de Dios", grupo: 0 },
              { texto: "Cambian una fecha cuando Dios les muestra otro rumbo", grupo: 0 },
              { texto: "Cada ministerio da su parecer antes de decidir", grupo: 0 },
              { texto: "Arman el año con las actividades que más les gustan", grupo: 1 },
              { texto: "Defienden el plan aunque los aleje de obedecer a Dios", grupo: 1 },
              { texto: "Uno arma el calendario y los demás se enteran después", grupo: 1 },
            ],
            apoyo: "Con fe: se planea con el equipo. Sin Dios: uno solo decide y los demás se enteran",
            explica: "Planear con fe es empezar orando, decir si el Señor quiere y ajustar, y planear con el equipo. Sin Dios se empieza por lo que nos gusta, el plan pesa más que la obediencia y uno solo decide.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada paso del ciclo de la planificación con lo que se hace en él.",
            pares: [
              ["Orar", "Buscar juntos la voluntad de Dios antes de escribir nada"],
              ["Mirar dónde estamos", "Ver qué funciona, qué no y qué necesidades hay"],
              ["Decidir adónde vamos", "La visión de lo que queremos ver en unos años"],
              ["Cómo llegar", "Pocas metas para el año y los proyectos que las cumplen"],
              ["Con qué", "Las personas, el tiempo y el dinero de cada proyecto"],
            ],
            apoyo: "El ciclo de la planificación es orar, mirar dónde estamos, decidir adónde vamos, decidir cómo llegar con pocas metas y proyectos, ver con qué recursos y revisar con humildad",
            explica: "El ciclo empieza orando; después se mira dónde estamos, se decide adónde vamos, cómo llegar con pocas metas y proyectos y con qué personas, tiempo y dinero; y cada cierto tiempo se revisa con humildad.",
          },
          {
            consigna: "El consejo planea su año. Une cada cosa que hace con el paso del ciclo que le corresponde.",
            pares: [
              ["Escriben lo que quieren ver en la iglesia dentro de unos años", "Decidir adónde vamos"],
              ["Anotan qué funciona y qué necesidades ven en el barrio", "Mirar dónde estamos"],
              ["Calculan las personas y el dinero que pide cada proyecto", "Con qué"],
              ["Cada cierto tiempo ajustan con humildad lo que Dios muestra", "Revisar"],
              ["Eligen pocas metas y los proyectos que las cumplen", "Cómo llegar"],
            ],
            apoyo: "Revisar: cada cierto tiempo, ajustar con humildad lo que Dios va mostrando",
            explica: "Ver qué funciona y qué necesidades hay es mirar dónde estamos; escribir lo que queremos ver en unos años es decidir adónde vamos; elegir pocas metas y proyectos es cómo llegar; las personas y el dinero son el con qué; y ajustar cada cierto tiempo es revisar.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El consejo quiere dedicar un sábado a planear el año que viene",
            titulo: "El sábado de planificación",
            relato: [
              "El consejo de tu iglesia va a dedicar un sábado a planear el año que viene, y el pastor te pide preparar el programa del día.",
              "Un hermano te dice: Empecemos directo con las metas; orar tanto nos quita tiempo.",
              "Tienes una hoja en blanco y todo el sábado por delante.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué empiezas el sábado?",
                opciones: [
                  { texto: "Con una hora de oración y de lectura de la Palabra.", bien: true, explica: "El retiro empieza con una hora de oración y de lectura de la Palabra: es buscar juntos la voluntad de Dios antes de escribir nada." },
                  { texto: "Con la lista de las metas, para no perder la mañana.", explica: "Sin Dios se empieza por lo que nos gusta; con fe se empieza orando." },
                  { texto: "Con una oración muy corta y luego con las metas de cada uno.", explica: "La lección propone empezar con una hora de oración y de lectura de la Palabra, antes de escribir nada." },
                ],
                apoyo: "Paso 1, empezar con una hora de oración y de lectura de la Palabra",
                explica: "Con fe se empieza orando: buscar juntos la voluntad de Dios antes de escribir nada.",
              },
              {
                tipo: "situacion",
                pregunta: "Después de orar, ¿qué hace el consejo antes de hablar de metas?",
                opciones: [
                  { texto: "Repasa el año que termina: qué se logró, qué no y qué aprendió.", bien: true, explica: "Antes de decidir adónde vamos se mira dónde estamos: qué se logró, qué no y qué aprendimos." },
                  { texto: "Escribe de una vez las metas que cada uno trajo pensadas desde su casa.", explica: "Primero se repasa el año que termina; las metas vienen después." },
                  { texto: "Deja atrás el año que termina, para empezar el nuevo sin ninguna carga.", explica: "Repasar el año que termina enseña qué se logró, qué no y qué aprendimos." },
                ],
                apoyo: "Paso 2, repasar el año que termina: qué se logró, qué no y qué aprendimos",
                explica: "Mirar dónde estamos viene antes de decidir adónde vamos: qué funciona, qué no y qué necesidades hay.",
              },
              {
                tipo: "situacion",
                pregunta: "La encargada de niños y el de jóvenes traen necesidades distintas del barrio. ¿Qué haces?",
                opciones: [
                  { texto: "Escuchas las necesidades que ve cada ministerio.", bien: true, explica: "En el retiro se escuchan las necesidades que ve cada ministerio en la iglesia y en el barrio." },
                  { texto: "Escuchas solo al ministerio que tiene más gente.", explica: "Se escucha a cada ministerio, no solo al más grande: con fe se planea con el equipo." },
                  { texto: "Dejas las necesidades para otra reunión del consejo.", explica: "Escuchar las necesidades es parte del retiro, antes de elegir las metas." },
                ],
                apoyo: "Paso 3, escuchar las necesidades que ve cada ministerio en la iglesia y en el barrio",
                explica: "Se escuchan las necesidades que ve cada ministerio en la iglesia y en el barrio, y después se eligen las metas.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, para cada meta, nombrar un responsable que traiga un plan en un mes",
                clave: {
                  id: "pr-liderazgo-administracion-4-1-a5-1",
                  tipo: "corta",
                  pregunta: "Ya recordaron la visión de la iglesia y eligieron tres metas para el año. ¿Qué hacen al final del sábado?",
                  ideas: [
                    { id: "responsable", peso: 40, texto: "Para cada meta, nombrar un responsable que traiga un plan en un mes.", formas: ["un responsable", "su responsable", "responsable* (de|para|por) cada", "encargad* (de|para|por) cada", "un encargado", "plan en un mes", "traiga* un plan", "en un mes"] },
                    { id: "orar", peso: 30, texto: "Terminar orando.", formas: ["termin* orando", "termin* (en|con) oracion", "termin* (en|con) una oracion", "cerr* orando", "cerr* (en|con) oracion", "orando", "una oracion", "en oracion", "oramos", "oremos", "orar juntos"] },
                    { id: "fechas", peso: 30, texto: "Fijar las fechas en que se revisará el avance.", formas: ["fij* fechas", "fij* (la|las) fecha*", "fecha* (para|de) revis*", "revis* (el|del|su) avance", "cuando (se|lo|las) revis*", "pon* fechas", "dia* (para|de) revis*"] },
                  ],
                  modelo: "Para cada meta nombramos un responsable que traiga un plan en un mes. Después terminamos orando juntos y fijamos las fechas en que se revisará el avance.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 4, recordar la visión de la iglesia y elegir tres metas para el año",
            titulo: "Un retiro con demasiadas ideas",
            relato: [
              "Coordinas el retiro de planificación del consejo de tu iglesia. Ya oraron juntos, repasaron el año que termina y escucharon a cada ministerio.",
              "Ahora hay quince ideas en la pizarra, y cada ministerio quiere que la suya quede para el año que viene.",
              "Faltan dos horas para terminar el retiro.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué hacen con las quince ideas de la pizarra?",
                opciones: [
                  { texto: "Recuerdan la visión de la iglesia y eligen tres metas.", bien: true, explica: "El paso 4 del retiro es recordar la visión de la iglesia y elegir tres metas para el año." },
                  { texto: "Las aprueban todas, para que ningún ministerio se sienta mal.", explica: "Cómo llegar se decide con pocas metas para el año, no con todas las ideas." },
                  { texto: "Eligen las tres ideas que traiga el ministerio con más gente.", explica: "Las metas se eligen recordando la visión de la iglesia, no por el tamaño de un ministerio." },
                ],
                apoyo: "Paso 4, recordar la visión de la iglesia y elegir tres metas para el año",
                explica: "Antes de elegir se recuerda la visión de la iglesia, y se eligen pocas metas: tres para el año.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya eligieron las tres metas. ¿Quién preparará el plan de cada una?",
                opciones: [
                  { texto: "Un responsable por meta, que traiga su plan en un mes.", bien: true, explica: "Para cada meta se nombra un responsable que traiga un plan en un mes." },
                  { texto: "El pastor solo, que hará los tres planes durante el año.", explica: "Con fe se planea con el equipo: para cada meta se nombra un responsable." },
                  { texto: "Nadie todavía: los planes se verán cuando llegue la fecha.", explica: "Para cada meta se nombra un responsable que traiga un plan en un mes." },
                ],
                apoyo: "Paso 5, para cada meta, nombrar un responsable que traiga un plan en un mes",
                explica: "Cada meta tiene su responsable, y el plan llega en un mes.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, terminar orando y fijar las fechas en que se revisará el avance",
                clave: {
                  id: "pr-liderazgo-administracion-4-1-a5-2",
                  tipo: "corta",
                  pregunta: "¿Cómo cierras el retiro, y por qué es importante dejar fechas para revisar?",
                  ideas: [
                    { id: "orar", peso: 30, texto: "Terminar orando.", formas: ["termin* orando", "termin* (en|con) oracion", "termin* (en|con) una oracion", "cerr* orando", "cerr* (en|con) oracion", "orando", "una oracion", "en oracion", "oramos", "oremos", "orar juntos"] },
                    { id: "fechas", peso: 35, texto: "Fijar las fechas en que se revisará el avance.", formas: ["fij* fechas", "fij* (la|las) fecha*", "fecha* (para|de) revis*", "revis* (el|del|su) avance", "cuando (se|lo|las) revis*", "pon* fechas", "dia* (para|de) revis*"] },
                    { id: "ajustar", peso: 35, texto: "Revisar es ajustar con humildad lo que Dios va mostrando.", formas: ["ajust*", "humild*", "dios mostr*", "cambi* el rumbo", "correg*"] },
                  ],
                  modelo: "Cierro el retiro orando y fijando las fechas en que se revisará el avance. Es importante porque revisar cada cierto tiempo nos deja ajustar con humildad lo que Dios va mostrando.",
                },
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
            apoyo: "Santiago enseña a planear diciendo si el Señor quiere",
            clave: {
              id: "pr-liderazgo-administracion-4-1-a6-1",
              tipo: "corta",
              pregunta: "¿Cómo se planea con fe y con humildad, según Proverbios 16:9 y Santiago 4:13-15?",
              ideas: [
                { id: "camino", peso: 50, texto: "Nosotros pensamos el camino, pero Jehová endereza nuestros pasos.", formas: ["enderez*", "guia (cada|nuestros|los|mis|sus) paso*", "dios guia", "jehova guia", "pensamos el camino", "piensa su camino", "dios dirige", "cambi* el rumbo"] },
                { id: "senor", peso: 50, texto: "Se planea diciendo si el Señor quiere, sin orgullo, y se ajusta.", formas: ["si el senor quiere", "si dios quiere", "senor quiere", "sin orgullo", "humild*", "(se|lo) ajust*", "ajustar"] },
              ],
              errores: [
                { id: "prohibe", texto: "Santiago no prohíbe planear: corrige el orgullo del que planea sin Dios.", formas: ["prohibe planear", "prohibe hacer planes", "planear es no confiar", "planear es desconfiar"], anula: "senor" },
              ],
              modelo: "Nosotros pensamos el camino, pero Jehová endereza nuestros pasos. Por eso planeamos con humildad, diciendo si el Señor quiere, y ajustamos el plan cuando él cambia el rumbo.",
            },
          },
          {
            apoyo: "Algunos creen que planear es no confiar en Dios",
            clave: {
              id: "pr-liderazgo-administracion-4-1-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice que planear es no confiar en Dios. ¿Qué le respondes con Proverbios 16:9 y Santiago 4:13-15?",
              ideas: [
                { id: "guia", peso: 40, texto: "Dios guía al que planea con humildad: el hombre piensa su camino y Jehová endereza sus pasos.", formas: ["enderez*", "guia al que", "dios guia", "jehova guia", "guia (cada|nuestros|los|sus|mis) paso*", "pensamos el camino", "piensa su camino"] },
                { id: "santiago", peso: 30, texto: "Santiago no prohíbe planear: corrige el orgullo del que planea sin Dios.", formas: ["no prohibe", "corrige el orgullo", "orgullo", "no esta prohibido"] },
                { id: "senor", peso: 30, texto: "Se planea diciendo si el Señor quiere, y se ajusta con humildad.", formas: ["si el senor quiere", "si dios quiere", "senor quiere", "humild*", "ajust*"] },
              ],
              errores: [
                { id: "prohibe", texto: "Santiago no prohíbe planear: corrige el orgullo del que planea sin Dios.", formas: ["prohibe planear", "prohibe hacer planes", "tiene razon"], anula: "santiago" },
              ],
              modelo: "Le respondo que la Biblia muestra a un Dios que guía al que planea con humildad: nosotros pensamos el camino y Jehová endereza nuestros pasos. Santiago no prohíbe planear; corrige el orgullo y enseña a decir si el Señor quiere.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La visión, la misión y los valores
    "liderazgo-administracion-4-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué dice la misión de un ministerio?", reverso: "Para qué existe, dentro de la Gran Comisión.", apoyo: "La misión: para qué existe el ministerio, dentro de la Gran Comisión" },
              { frente: "¿Qué muestra la visión de un ministerio?", reverso: "Cómo se verá en unos años si Dios bendice.", apoyo: "La visión: cómo se verá en unos años si Dios bendice" },
              { frente: "¿Qué dicen los valores?", reverso: "Lo que guía cómo se trabaja.", apoyo: "Los valores: lo que guía cómo se trabaja" },
              { frente: "¿Quién dio ya la misión de la iglesia?", reverso: "Jesús: hacer discípulos y enseñarles a guardar lo que él mandó.", apoyo: "Jesús ya dio la misión de la iglesia: hacer discípulos y enseñarles a guardar lo que él mandó" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué hace lo que se ve con claridad?", reverso: "Mueve a actuar.", apoyo: "Lo que se ve con claridad mueve a actuar" },
              { frente: "¿Qué pasa en una iglesia sin una dirección clara?", reverso: "Cada ministerio jala para su lado.", apoyo: "Sin una dirección clara, cada ministerio jala para su lado" },
              { frente: "Cuando el equipo conoce la misión, la visión y los valores, ¿qué se vuelve más fácil?", reverso: "Tomar las decisiones.", apoyo: "Cuando el equipo los conoce, las decisiones se vuelven más fáciles" },
              { frente: "¿Con qué se alinea la visión de un ministerio?", reverso: "Con la visión de la iglesia y con la misión que dio Jesús.", apoyo: "La visión de un ministerio se alinea con la de la iglesia y con la misión que dio Jesús" },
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
            consigna: "¿Es la misión, la visión o un valor del ministerio? Lleva cada frase a su grupo.",
            grupos: ["La misión", "La visión", "Un valor"],
            frases: [
              { texto: "Para qué existe el ministerio", grupo: 0 },
              { texto: "Llevar a los niños a conocer y seguir a Jesús", grupo: 0 },
              { texto: "Cómo se verá el ministerio en unos años si Dios bendice", grupo: 1 },
              { texto: "Que cada familia del barrio tenga un niño en la escuela bíblica", grupo: 1 },
              { texto: "La protección de los niños", grupo: 2 },
              { texto: "El trabajo en equipo", grupo: 2 },
              { texto: "Lo que guía cómo se trabaja", grupo: 2 },
            ],
            apoyo: "La misión dice para qué existe el ministerio, la visión cómo se verá en unos años y los valores cómo se trabaja",
            explica: "La misión dice para qué existe el ministerio, dentro de la Gran Comisión; la visión, cómo se verá en unos años si Dios bendice; y los valores, lo que guía cómo se trabaja.",
          },
          {
            consigna: "El equipo de jóvenes escribió sus frases. ¿Cada una es su misión, su visión o uno de sus valores? Lleva cada frase a su grupo.",
            grupos: ["La misión", "La visión", "Un valor"],
            frases: [
              { texto: "Que cada joven conozca a Jesús, crezca en él y sirva a otros", grupo: 0 },
              { texto: "Hacer discípulos entre los jóvenes, dentro de la Gran Comisión", grupo: 0 },
              { texto: "Que en tres años cada joven tenga un mentor", grupo: 1 },
              { texto: "Que en tres años cada joven sirva en un ministerio", grupo: 1 },
              { texto: "La amistad verdadera", grupo: 2 },
              { texto: "La Palabra", grupo: 2 },
              { texto: "La protección", grupo: 2 },
            ],
            apoyo: "Paso 4, elegir tres o cuatro valores que guiarán el trabajo: la Palabra, la amistad verdadera, el servicio y la protección",
            explica: "La misión de los jóvenes dice para qué existe el ministerio: que cada joven conozca a Jesús, crezca en él y sirva a otros. La visión dice cómo se verá en tres años, y los valores guían el trabajo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            ref: "Habacuc 2:2",
            consigna: "Dios le pidió al profeta escribir la visión con claridad. ¿Para qué? Toca las palabras que lo dicen.",
            texto: "Escribe la visión, y declárala en tablas, [[para que corra el que leyere en ella]]",
            apoyo: "Lo que se ve con claridad mueve a actuar",
            explica: "La visión se escribe con claridad «para que corra el que leyere en ella»: lo que se ve con claridad mueve a actuar.",
          },
          {
            ref: "Mateo 28:19-20",
            consigna: "La misión de la iglesia ya la dio Jesús. ¿Qué mandó hacer a todas las naciones? Toca las palabras que lo dicen.",
            texto: "id, y [[haced discípulos]] a todas las naciones",
            apoyo: "La misión de la iglesia ya la dio Jesús",
            explica: "La misión de la iglesia ya la dio Jesús: «id, y haced discípulos a todas las naciones». Cada ministerio la vive en su lugar.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo se escriben la misión, la visión y los valores.",
            texto: "La misión, la visión y los valores se escriben [[cortas]], para decirlas de [[memoria]], y se [[repiten]] en las reuniones, en los anuncios y al tomar decisiones.",
            distractores: ["largas", "papel", "esconden"],
            errores: {
              largas: "Se escriben cortas: que se puedan decir de memoria, en una o dos frases.",
              papel: "Se escriben para poder decirlas de memoria, no para dejarlas en un papel.",
              esconden: "Se repiten en las reuniones, en los anuncios y al tomar decisiones.",
            },
            apoyo: "Cortas: que se puedan decir de memoria, en una o dos frases",
            explica: "Se escriben cortas, que se puedan decir de memoria en una o dos frases, y se repiten en las reuniones, en los anuncios y al tomar decisiones.",
          },
          {
            consigna: "Completa lo que enseña la lección sobre una visión bien escrita.",
            texto: "Una visión [[clara]] ayuda a decir que no a lo que no sirve, y el [[equipo]] la escribe junto con el [[pastor]].",
            distractores: ["borrosa", "visitante", "vecino"],
            errores: {
              borrosa: "Con una visión borrosa se hace todo lo que se propone; la clara ayuda a decir que no.",
              visitante: "La visión es compartida: el equipo la escribe junto con el pastor.",
              vecino: "El equipo escribe la visión junto con el pastor, no que la dicte uno solo.",
            },
            apoyo: "Compartidas: que el equipo las escriba junto con el pastor, no que las dicte uno solo",
            explica: "Una visión clara ayuda a decir que no a lo que no sirve a la visión, y es compartida: el equipo la escribe junto con el pastor, no la dicta uno solo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "La líder del ministerio de alabanza te dice: Ya tenemos visión: queremos ser un ministerio de impacto. Está en un cuadro a la entrada del templo.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que la hagan clara: cómo se verá en unos años, dicha de memoria por el equipo.", bien: true, explica: "Una visión clara dice cómo se verá el ministerio en unos años, y el equipo la puede decir de memoria." },
              { texto: "Que está muy bien así: una visión grande y general sirve para todo lo que se proponga.", explica: "Queremos ser un ministerio de impacto es una visión borrosa: con ella se hace todo lo que se propone." },
              { texto: "Que la cambien por una lista larga con todo lo que el ministerio quiere hacer este año.", explica: "La visión se escribe corta, que se pueda decir de memoria, en una o dos frases." },
              { texto: "Que la dejen en el cuadro, porque una visión no necesita repetirse en las reuniones.", explica: "Una visión borrosa está en un cuadro que nadie lee; la clara se repite en las reuniones." },
            ],
            apoyo: "Clara: que cada joven de la iglesia tenga un mentor en dos años. Borrosa: queremos ser un ministerio de impacto",
            explica: "Una visión clara dice cómo se verá el ministerio en unos años, como que cada joven de la iglesia tenga un mentor en dos años. Clara, el equipo la puede decir de memoria; borrosa, está en un cuadro que nadie lee.",
          },
          {
            caso: "Un maestro de la escuela dominical te escribe: Cada mes nos piden una actividad nueva y decimos que sí a todo. Ya no damos abasto.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que una visión clara les ayuda a decir que no a lo que no sirve a la visión.", bien: true, explica: "Una visión clara ayuda a decir que no a lo que no sirve a la visión." },
              { texto: "Que sigan diciendo que sí, porque un ministerio fiel hace todo lo que se propone.", explica: "Hacer todo lo que se propone es señal de una visión borrosa." },
              { texto: "Que escriban una visión general, como ser de impacto, para que todo quepa en ella.", explica: "Queremos ser un ministerio de impacto es una visión borrosa, y con ella se hace todo lo que se propone." },
              { texto: "Que dejen de tener visión, porque solo les trae más trabajo y más reuniones.", explica: "Sin una dirección clara, cada ministerio jala para su lado: la visión clara ayuda a decidir." },
            ],
            apoyo: "Clara: ayuda a decir que no a lo que no sirve a la visión. Borrosa: se hace todo lo que se propone",
            explica: "Una visión clara ayuda a decir que no a lo que no sirve a la visión; con una visión borrosa se hace todo lo que se propone.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 6, compartirlas con todos los jóvenes con una historia que las ilustre, y repetirlas en cada reunión del equipo",
            situacion: "Eres el nuevo líder de jóvenes. Con tu equipo ya escribieron la misión, la visión y los valores del ministerio, y quieres que todos se unan a ellos.",
            escenas: [
              {
                id: "e1",
                narra: "Tienes listo el borrador que escribiste con tu equipo.",
                pregunta: "¿Qué haces antes de anunciarlo a los jóvenes?",
                opciones: [
                  { texto: "Lo presentas al pastor y lo ajustas con su consejo.", valor: 2, explica: "El paso 5 es presentarlas al pastor y ajustarlas con su consejo: la visión del ministerio se alinea con la de la iglesia.", siguiente: "e2" },
                  { texto: "Lo anuncias tú mismo el viernes, sin consultar a nadie.", valor: 0, explica: "Antes de compartirlas, se presentan al pastor y se ajustan con su consejo.", siguiente: "e1b" },
                  { texto: "Se lo mandas al pastor, pero lo anuncias sin esperar su consejo.", valor: 1, explica: "Avisar al pastor está bien, pero el paso es ajustarlas con su consejo antes de compartirlas.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "El pastor se entera por los jóvenes, y te dice que esa visión va en otra dirección que la de la iglesia.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Conversas con él y la alineas con la visión de la iglesia.", valor: 2, explica: "La visión de un ministerio se alinea con la de la iglesia; si quiere ir en otra dirección, se conversa con el pastor.", siguiente: "e2" },
                  { texto: "Sigues con tu visión, porque el ministerio de jóvenes lo diriges tú.", valor: 0, explica: "La visión de un ministerio no compite con la de la iglesia ni con la misión que dio Jesús.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Llega la reunión en la que presentas la visión a todos los jóvenes.",
                pregunta: "¿Cómo la compartes?",
                opciones: [
                  { texto: "Con una historia que la ilustre, en pocas palabras.", valor: 2, explica: "Se comparten con todos los jóvenes con una historia que las ilustre, y cortas, para que se puedan decir de memoria." },
                  { texto: "Leyendo un documento de diez páginas con todos los detalles.", valor: 0, explica: "Se escriben cortas: que se puedan decir de memoria, en una o dos frases." },
                  { texto: "Diciéndola una vez y pegándola después en la pared del salón.", valor: 1, explica: "Decirla ayuda, pero una visión que solo queda en la pared es como un cuadro que nadie lee." },
                ],
              },
              {
                id: "e3",
                narra: "Pasan tres meses, y algunos jóvenes ya no recuerdan la visión.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "La repites en cada reunión y al tomar decisiones.", valor: 2, explica: "Se repiten en las reuniones, en los anuncios y al tomar decisiones, hasta que todos las sepan de memoria." },
                  { texto: "Escribes una visión nueva, porque esa ya no sirve.", valor: 0, explica: "La visión no se cambia porque se olvide: se repite hasta que todos la sepan de memoria." },
                  { texto: "La pones en los anuncios, pero no hablas de ella en las reuniones.", valor: 1, explica: "Los anuncios ayudan, pero también se repite en las reuniones y al tomar decisiones." },
                ],
              },
            ],
          },
          {
            apoyo: "Clara: ayuda a decir que no a lo que no sirve a la visión",
            situacion: "Coordinas el ministerio de niños. Su visión es que cada familia del barrio tenga un niño en la escuela bíblica, pero casi ningún maestro la conoce.",
            escenas: [
              {
                id: "e1",
                narra: "La visión la escribió hace años la coordinadora anterior, ella sola.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "La repasan juntos el equipo y el pastor, y la ajustan.", valor: 2, explica: "Compartidas: que el equipo las escriba junto con el pastor, no que las dicte uno solo.", siguiente: "e2" },
                  { texto: "La mandas a todos por mensaje y das el tema por cerrado.", valor: 0, explica: "Una visión compartida la escribe el equipo junto con el pastor; no basta con enviarla.", siguiente: "e1b" },
                  { texto: "La reescribes tú sola, con palabras más claras y actuales.", valor: 1, explica: "Hacerla más clara ayuda, pero no la dicta uno solo: el equipo la escribe junto con el pastor.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Un mes después, los maestros siguen sin saber cuál es la visión.",
                pregunta: "¿Qué aprendes de esto?",
                opciones: [
                  { texto: "Que la visión se escribe y se repite con el equipo.", valor: 2, explica: "Se escriben con el equipo y el pastor, y se repiten hasta que todos las sepan de memoria.", siguiente: "e2" },
                  { texto: "Que a los maestros no les interesa, y no vale la pena insistir.", valor: 0, explica: "Una visión que nadie conoce es como un cuadro que nadie lee: se comparte y se repite.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Presentas la visión a los maestros y a los voluntarios en una reunión.",
                pregunta: "¿Cómo la presentas?",
                opciones: [
                  { texto: "Muestras la necesidad y cuentas lo que Dios ya hizo.", valor: 2, explica: "Nehemías mostró la necesidad y contó lo que Dios había hecho, y el pueblo respondió: «Levantémonos y edifiquemos»." },
                  { texto: "Les exiges que trabajen más, porque la visión es una orden.", valor: 0, explica: "Nehemías mostró la necesidad y contó lo que Dios había hecho, y así el pueblo se unió a la obra." },
                  { texto: "Lees la visión en voz alta y pasas enseguida a otros asuntos.", valor: 1, explica: "Leerla ayuda, pero Nehemías además mostró la necesidad y contó lo que Dios había hecho." },
                ],
              },
              {
                id: "e3",
                narra: "Un hermano propone que el ministerio de niños organice cada sábado un torneo de fútbol para adultos.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Le muestras que no sirve a la visión, y le dices que no.", valor: 2, explica: "Una visión clara ayuda a decir que no a lo que no sirve a la visión." },
                  { texto: "Aceptas: un buen ministerio hace todo lo que se le propone.", valor: 0, explica: "Con una visión borrosa se hace todo lo que se propone; la clara ayuda a decir que no." },
                  { texto: "Aceptas por esta vez, y después ves si sirve a la visión.", valor: 1, explica: "Primero se mira si sirve a la visión: una visión clara ayuda a decir que no a lo que no sirve." },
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
            apoyo: "La misión dice para qué existe el ministerio, la visión cómo se verá en unos años y los valores cómo se trabaja",
            clave: {
              id: "pr-liderazgo-administracion-4-2-a7-1",
              tipo: "corta",
              pregunta: "¿Qué diferencia hay entre la misión y la visión de un ministerio? Usa Mateo 28:19-20 y Habacuc 2:2.",
              ideas: [
                { id: "mision", peso: 50, texto: "La misión dice para qué existe el ministerio, dentro de la Gran Comisión que dio Jesús: hacer discípulos.", formas: ["para que exist*", "por que existe", "razon de ser", "gran comision", "haced discipulos", "hacer discipulos", "discipul*"] },
                { id: "vision", peso: 50, texto: "La visión dice cómo se verá en unos años si Dios bendice, y se escribe con claridad para que corra el que la lea.", formas: ["unos anos", "en (tres|dos|cinco|varios|pocos) anos", "como se vera", "adonde vamos", "a donde vamos", "si dios bendice", "para que corra", "con claridad", "escrib* la vision", "futuro"] },
              ],
              errores: [
                { id: "iguales", texto: "La misión y la visión no son lo mismo: la misión dice para qué existimos; la visión, adónde vamos.", formas: ["son lo mismo", "son iguales", "es lo mismo"], anula: "vision" },
                { id: "vision-existe", texto: "La que dice para qué existe el ministerio es la misión; la visión dice cómo se verá en unos años.", formas: ["vision (dice|es|muestra) para que exist*", "vision (dice|es|muestra) por que exist*", "vision (dice|es) la razon"], anula: "mision" },
                { id: "mision-anos", texto: "La que dice cómo se verá en unos años es la visión; la misión dice para qué existe el ministerio.", formas: ["mision (dice|es|muestra) como se vera", "mision (dice|es|muestra) (adonde|donde) vamos", "mision (dice|es) (el|lo) futuro"], anula: "vision" },
              ],
              modelo: "La misión dice para qué existe el ministerio, dentro de la Gran Comisión: Jesús mandó hacer discípulos. La visión dice cómo se verá en unos años si Dios bendice, y se escribe con claridad para que corra el que la lea.",
            },
          },
          {
            apoyo: "Sin una dirección clara, cada ministerio jala para su lado",
            clave: {
              id: "pr-liderazgo-administracion-4-2-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice que su ministerio no necesita misión ni visión, porque ya tiene mucho trabajo. ¿Qué le explicas con Mateo 28:19-20 y Habacuc 2:2?",
              ideas: [
                { id: "lado", peso: 30, texto: "Sin una dirección clara, cada ministerio jala para su lado.", formas: ["jala* para su lado", "(tira|tiran|van|va) para su lado", "su lado", "direccion clara", "sin direccion", "decisiones (mas|se) facil*", "facil* decid*"] },
                { id: "mision", peso: 35, texto: "La misión ya la dio Jesús: hacer discípulos; dice para qué existe el ministerio.", formas: ["para que exist*", "por que existe", "gran comision", "haced discipulos", "hacer discipulos", "discipul*"] },
                { id: "vision", peso: 35, texto: "La visión, escrita con claridad, muestra adónde vamos y mueve a actuar.", formas: ["para que corra", "con claridad", "adonde vamos", "a donde vamos", "mueve a actuar", "unos anos", "como se vera", "escrib* la vision"] },
              ],
              errores: [
                { id: "vision-existe", texto: "La que dice para qué existe el ministerio es la misión; la visión muestra adónde vamos.", formas: ["vision (dice|es|muestra) para que exist*", "vision (dice|es|muestra) por que exist*", "vision (dice|es) la razon"], anula: "mision" },
                { id: "mision-anos", texto: "La que muestra adónde vamos es la visión; la misión dice para qué existe el ministerio.", formas: ["mision (dice|es|muestra) como se vera", "mision (dice|es|muestra) (adonde|donde) vamos", "mision (dice|es) (el|lo) futuro"], anula: "vision" },
              ],
              modelo: "Le explico que sin una dirección clara cada ministerio jala para su lado. La misión ya la dio Jesús: hacer discípulos, y dice para qué existimos. La visión, escrita con claridad para que corra el que la lea, muestra adónde vamos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Las metas y el plan del año
    "liderazgo-administracion-4-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hacía Pablo con lo que quedaba atrás y con lo que estaba delante?", reverso: "Olvidaba lo de atrás y se extendía a lo que está delante.", apoyo: "Pablo dijo: «olvidando ciertamente lo que queda atrás, y extendiéndome a lo que está delante, prosigo a la meta»" },
              { frente: "¿Tenía claro Pablo hacia dónde corría?", reverso: "Sí: proseguía a la meta.", apoyo: "Tenía claro hacia dónde corría" },
              { frente: "Según 1 Corintios 9:26, ¿cómo no corría Pablo?", reverso: "No como a la ventura, ni como quien golpea el aire.", apoyo: "Pablo proseguía a la meta, no corría a la ventura" },
              { frente: "¿Adónde tienden los pensamientos del diligente?", reverso: "A la abundancia.", apoyo: "los planes del diligente tienden a la abundancia" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué dice una meta clara?", reverso: "Qué se quiere lograr, cómo se sabrá, quién se encarga y para cuándo.", apoyo: "Una meta clara dice qué se quiere lograr, cómo se sabrá si se logró, quién se encarga y para cuándo" },
              { frente: "Queremos crecer, queremos servir al barrio: ¿son metas?", reverso: "No: son buenos deseos, pero no son metas.", apoyo: "son buenos deseos, pero no son metas" },
              { frente: "¿Qué sabe el equipo cuando tiene una meta clara?", reverso: "Hacia dónde corre.", apoyo: "Así el equipo sabe hacia dónde corre" },
              { frente: "¿Cuándo se vuelve meta un deseo?", reverso: "Cuando tiene nombre, número y fecha.", apoyo: "Un deseo se vuelve meta cuando tiene nombre, número y fecha" },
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
            ref: "Filipenses 3:13-14",
            consigna: "Pablo olvidaba lo que quedaba atrás. ¿Hacia dónde avanzaba? Toca las palabras que lo dicen.",
            texto: "olvidando ciertamente lo que queda atrás, y extendiéndome a lo que está delante, [[prosigo a la meta]]",
            apoyo: "Tenía claro hacia dónde corría",
            explica: "Pablo dijo: «prosigo a la meta». Tenía claro hacia dónde corría, y así también un ministerio corre hacia una meta clara.",
          },
          {
            ref: "1 Corintios 9:26",
            consigna: "Pablo corría y peleaba con un rumbo claro. ¿Cómo dice que no corría ni peleaba? Toca las palabras que lo dicen.",
            texto: "Así que, yo de esta manera corro, [[no como a la ventura]]; de esta manera peleo, [[no como quien golpea el aire]]",
            apoyo: "Pablo proseguía a la meta, no corría a la ventura",
            explica: "Pablo corría «no como a la ventura» y peleaba «no como quien golpea el aire»: tenía una meta clara.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada rasgo de una meta SMART con lo que pide.",
            pares: [
              ["Específica", "Dice con claridad qué se quiere lograr"],
              ["Medible", "Se puede saber si se logró, con un número o un hecho"],
              ["Asignable", "Tiene un responsable"],
              ["Realista", "Se puede lograr con las personas y los recursos que hay"],
              ["Con tiempo", "Tiene una fecha"],
            ],
            apoyo: "Una meta SMART, como propuso George T. Doran en 1981, es específica, medible, asignable, realista y con tiempo",
            explica: "Específica dice qué se quiere lograr; medible, cómo se sabrá si se logró; asignable, quién es el responsable; realista, que se puede lograr con lo que hay; y con tiempo, para cuándo.",
          },
          {
            consigna: "El ministerio de niños convirtió un deseo en una meta. Une cada parte de la meta con el rasgo que cumple.",
            pares: [
              ["Que los niños de 6 a 11 años memoricen versículos clave", "Específica"],
              ["Veinte versículos por niño", "Medible"],
              ["La maestra Carmen coordina, con un maestro por clase", "Asignable"],
              ["Un versículo cada dos semanas, con la ayuda de los padres", "Realista"],
              ["De enero a noviembre, con una celebración en diciembre", "Con tiempo"],
            ],
            apoyo: "Paso 3, asignarla: la maestra Carmen coordina, con un maestro por clase",
            explica: "Que los niños de 6 a 11 años memoricen versículos clave la hace específica; veinte versículos, medible; la maestra Carmen, asignable; un versículo cada dos semanas, realista; y de enero a noviembre, con tiempo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un deseo o es una meta clara? Lleva cada frase a su grupo.",
            grupos: ["Un deseo", "Una meta clara"],
            frases: [
              { texto: "Queremos más jóvenes", grupo: 0 },
              { texto: "Hay que leer más la Biblia", grupo: 0 },
              { texto: "Queremos servir al barrio", grupo: 0 },
              { texto: "Que 40 hermanos terminen el plan de lectura del Nuevo Testamento antes de diciembre", grupo: 1 },
              { texto: "Repartir 100 despensas en noviembre, con un equipo de 12 voluntarios", grupo: 1 },
              { texto: "Que cada joven invite a un amigo al campamento de julio, con la meta de 15 nuevos", grupo: 1 },
            ],
            apoyo: "Queremos crecer, queremos más jóvenes, queremos servir al barrio: son buenos deseos, pero no son metas",
            explica: "Queremos más jóvenes, hay que leer más la Biblia o servir al barrio son buenos deseos. Una meta clara dice qué se quiere lograr, cómo se sabrá si se logró, quién se encarga y para cuándo.",
          },
          {
            consigna: "¿Este ministerio escribió un deseo o una meta clara? Lleva cada frase a su grupo.",
            grupos: ["Un deseo", "Una meta clara"],
            frases: [
              { texto: "Queremos que los niños conozcan mejor la Biblia", grupo: 0 },
              { texto: "Queremos crecer", grupo: 0 },
              { texto: "Ojalá que la iglesia ore más", grupo: 0 },
              { texto: "Que cada niño de 6 a 11 años aprenda 20 versículos antes de noviembre", grupo: 1 },
              { texto: "Que el coro prepare cuatro cantos nuevos para Navidad, a cargo de su director", grupo: 1 },
              { texto: "Visitar a 30 familias nuevas antes de junio, con 6 parejas de visitadores", grupo: 1 },
            ],
            apoyo: "Un deseo se vuelve meta cuando tiene nombre, número y fecha",
            explica: "Un deseo se vuelve meta cuando tiene nombre, número y fecha: dice qué se quiere lograr, cómo se sabrá si se logró, quién se encarga y para cuándo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 6, ponerla en el plan del año: el calendario, el material que hace falta, su costo en el presupuesto y una revisión cada trimestre",
            titulo: "La meta de las despensas",
            relato: [
              "Diriges el ministerio de servicio de tu iglesia. En el retiro de planificación dijeron: queremos servir al barrio.",
              "Tu equipo te pide convertir ese deseo en una meta y ponerla en el plan del año.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cuál de estas frases ya es una meta clara?",
                opciones: [
                  { texto: "Repartir 100 despensas en noviembre, con un equipo de 12 voluntarios.", bien: true, explica: "Es una meta: dice qué se hará, cuántas despensas, cuándo y con quién." },
                  { texto: "Servir más al barrio este año, con todo el amor y la entrega que haga falta.", explica: "Es un buen deseo, pero no es una meta: no dice cuánto, quién ni para cuándo." },
                  { texto: "Ayudar a todas las familias necesitadas de la ciudad, sin importar el costo.", explica: "No es realista: una meta se puede lograr con las personas y los recursos que hay, con fe y sin fantasía." },
                ],
                apoyo: "Deseo: servir al barrio. Meta: repartir 100 despensas en noviembre, con un equipo de 12 voluntarios",
                explica: "Una meta clara dice qué se quiere lograr, cómo se sabrá si se logró, quién se encarga y para cuándo.",
              },
              {
                tipo: "situacion",
                pregunta: "Alguien propone cambiar la meta a mil despensas en noviembre, con los mismos 12 voluntarios. ¿Qué rasgo le faltaría?",
                opciones: [
                  { texto: "Ser realista: que se pueda lograr con los que hay.", bien: true, explica: "Realista: se puede lograr con las personas y los recursos que hay, con fe y sin fantasía." },
                  { texto: "Ser medible: no tiene ningún número que se pueda contar al final.", explica: "Sí es medible: mil despensas es un número que se puede contar." },
                  { texto: "Tener tiempo: no dice en qué mes del año se hará el reparto.", explica: "Sí tiene tiempo: dice que será en noviembre." },
                  { texto: "Ser específica: no dice con claridad qué se va a repartir.", explica: "Sí es específica: dice que se repartirán despensas." },
                ],
                apoyo: "Realista: se puede lograr con las personas y los recursos que hay, con fe y sin fantasía",
                explica: "Una meta SMART es realista: se puede lograr con las personas y los recursos que hay, con fe y sin fantasía.",
              },
              {
                tipo: "situacion",
                pregunta: "La meta ya está escrita. ¿Qué pones en el plan del año?",
                opciones: [
                  { texto: "Calendario, material, costo en el presupuesto y revisión cada trimestre.", bien: true, explica: "La meta se pone en el plan del año con el calendario, el material que hace falta, su costo en el presupuesto y una revisión cada trimestre." },
                  { texto: "Solo la fecha del reparto; todo lo demás se resolverá cuando llegue noviembre.", explica: "El plan del año lleva también el material, su costo en el presupuesto y una revisión cada trimestre." },
                  { texto: "La meta escrita en grande en el templo, para que todos la vean y la recuerden.", explica: "Que la vean ayuda, pero el plan del año lleva el calendario, el material, el costo y una revisión cada trimestre." },
                ],
                apoyo: "Paso 6, ponerla en el plan del año: el calendario, el material que hace falta, su costo en el presupuesto y una revisión cada trimestre",
                explica: "Un ministerio pone sus metas en el plan del año con el calendario, los materiales, el costo y una revisión cada trimestre.",
              },
              {
                tipo: "explica",
                apoyo: "Las metas miden lo que podemos hacer; el fruto espiritual lo da Dios",
                clave: {
                  id: "pr-liderazgo-administracion-4-3-a5-1",
                  tipo: "corta",
                  pregunta: "Un voluntario pregunta por qué la iglesia pone metas con números, si el fruto lo da Dios. ¿Qué le respondes?",
                  ideas: [
                    { id: "miden", peso: 50, texto: "Las metas miden lo que podemos hacer; el fruto espiritual lo da Dios.", formas: ["miden lo que", "lo que podemos hacer", "lo que nos toca", "nuestra parte", "fruto lo da", "dios da el fruto", "fruto (es|viene) de dios"] },
                    { id: "mision", peso: 50, texto: "En la iglesia cada meta sirve a la misión y se pone delante de Dios.", formas: ["sirve* a la mision", "servir a la mision", "delante de dios", "pone* delante", "en oracion", "con humildad"] },
                  ],
                  errores: [
                    { id: "garantiza", texto: "Las metas miden lo que podemos hacer; el fruto espiritual lo da Dios.", formas: ["garantiz*", "aseguran el fruto", "damos el fruto", "producimos el fruto"], anula: "miden" },
                  ],
                  modelo: "Le respondo que las metas miden lo que podemos hacer, pero el fruto espiritual lo da Dios. En la iglesia cada meta sirve a la misión y se pone delante de Dios con humildad.",
                },
              },
            ],
          },
          {
            apoyo: "Pocas metas, bien cumplidas, valen más que muchas que nadie recuerda",
            titulo: "Doce metas para el año",
            relato: [
              "Eres el nuevo líder del ministerio de jóvenes. El líder anterior te deja una lista de doce metas para el año.",
              "Algunas dicen: crecer, tener más jóvenes, servir más. Nadie recuerda quién se encargaba de cada una.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con las doce metas?",
                opciones: [
                  { texto: "Eliges con el equipo pocas metas, de tres a cinco.", bien: true, explica: "Pocas metas, bien cumplidas, valen más que muchas que nadie recuerda: tres a cinco por año suelen ser suficientes." },
                  { texto: "Las cumples todas, aunque el equipo termine agotado.", explica: "Pocas metas, bien cumplidas, valen más que muchas que nadie recuerda." },
                  { texto: "Agregas tres más, para que el año sea más completo.", explica: "Un ministerio elige pocas metas, de tres a cinco por año." },
                ],
                apoyo: "tres a cinco por año suelen ser suficientes para un ministerio",
                explica: "Un ministerio elige pocas metas, de tres a cinco por año, y las cumple bien.",
              },
              {
                tipo: "situacion",
                pregunta: "Una de las metas dice: tener más jóvenes. ¿Cómo la conviertes en una meta clara?",
                opciones: [
                  { texto: "Que cada joven invite a un amigo al campamento de julio: 15 nuevos.", bien: true, explica: "Es una meta clara: dice qué se hará, cuántos nuevos se esperan y para cuándo." },
                  { texto: "Orar más por los jóvenes, para que Dios mande a muchos más este año.", explica: "Orar es bueno, pero así sigue siendo un deseo: no dice cuántos, quién ni para cuándo." },
                  { texto: "Invitar a los jóvenes del barrio cada vez que haya tiempo durante el año.", explica: "Sin número ni fecha sigue siendo un deseo: una meta tiene nombre, número y fecha." },
                ],
                apoyo: "Deseo: queremos más jóvenes. Meta: que cada joven del grupo invite a un amigo al campamento de julio, con la meta de 15 nuevos, a cargo del líder de jóvenes",
                explica: "Un deseo se vuelve meta cuando tiene nombre, número y fecha.",
              },
              {
                tipo: "explica",
                apoyo: "Una meta clara dice qué se quiere lograr, cómo se sabrá si se logró, quién se encarga y para cuándo",
                clave: {
                  id: "pr-liderazgo-administracion-4-3-a5-2",
                  tipo: "corta",
                  pregunta: "Nadie recuerda quién se encargaba de cada meta. ¿Qué dice una meta clara, y qué rasgo de las metas SMART resuelve ese problema?",
                  ideas: [
                    { id: "clara", peso: 50, texto: "Una meta clara dice qué se quiere lograr, cómo se sabrá si se logró, quién se encarga y para cuándo.", formas: ["que se quiere lograr", "como se sabra", "para cuando", "numero y fecha", "nombre numero", "una fecha", "cuando se (logra|cumple|hara)"] },
                    { id: "asignable", peso: 50, texto: "Asignable: tiene un responsable.", formas: ["asignable", "un responsable", "su responsable", "responsable*", "encargad*", "quien se encarga"] },
                  ],
                  modelo: "Una meta clara dice qué se quiere lograr, cómo se sabrá si se logró, quién se encarga y para cuándo. El rasgo que resuelve ese problema es que sea asignable: cada meta tiene un responsable.",
                },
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
            consigna: "Completa cómo arma un ministerio su plan del año.",
            texto: "Un ministerio elige [[pocas]] metas, de tres a cinco por año, y en su plan anota los materiales, el [[costo]] y una revisión cada [[trimestre]].",
            distractores: ["muchas", "color", "década"],
            errores: {
              muchas: "Pocas metas, bien cumplidas, valen más que muchas que nadie recuerda.",
              color: "El plan del año anota el costo de cada meta en el presupuesto.",
              "década": "El plan del año lleva una revisión cada trimestre.",
            },
            apoyo: "Un ministerio elige pocas metas, de tres a cinco por año, y las pone en su plan del año con el calendario, los materiales, el costo y una revisión cada trimestre",
            explica: "Un ministerio elige pocas metas, de tres a cinco por año, y las pone en su plan del año con el calendario, los materiales, el costo y una revisión cada trimestre.",
          },
          {
            consigna: "Completa el consejo de la lección para el plan del año.",
            texto: "Pocas metas, bien [[cumplidas]], valen más que muchas que nadie [[recuerda]]; las metas miden lo que podemos hacer, y el [[fruto]] espiritual lo da Dios.",
            distractores: ["olvidadas", "aplaude", "salario"],
            errores: {
              olvidadas: "Valen más pocas metas, bien cumplidas.",
              aplaude: "Valen más que muchas que nadie recuerda.",
              salario: "Las metas miden lo que podemos hacer; el fruto espiritual lo da Dios.",
            },
            apoyo: "Pocas metas, bien cumplidas, valen más que muchas que nadie recuerda",
            explica: "Tres a cinco metas por año suelen ser suficientes para un ministerio: pocas, bien cumplidas, valen más que muchas que nadie recuerda. Las metas miden lo que podemos hacer; el fruto espiritual lo da Dios.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Pablo proseguía a la meta, no corría a la ventura, y los planes del diligente tienden a la abundancia",
            clave: {
              id: "pr-liderazgo-administracion-4-3-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué un ministerio corre hacia una meta clara? Usa Filipenses 3:13-14 y 1 Corintios 9:26.",
              ideas: [
                { id: "prosigo", peso: 50, texto: "Pablo proseguía a la meta: tenía claro hacia dónde corría.", formas: ["prosig* a la meta", "prosegu* a la meta", "prosigo", "proseguia", "hacia donde corr*", "a donde corr*", "adonde corr*", "extendiendo*", "lo que esta delante"] },
                { id: "ventura", peso: 50, negativa: true, texto: "No corría a la ventura ni como quien golpea el aire.", formas: ["a la ventura", "golpea* el aire", "golpe* al aire", "sin rumbo", "al azar", "sin direccion"] },
              ],
              errores: [
                { id: "ventura", texto: "Pablo no corría a la ventura: tenía claro hacia dónde corría.", formas: ["corr* a la ventura", "corr* sin rumbo"], anula: "ventura" },
              ],
              modelo: "Porque Pablo proseguía a la meta: tenía claro hacia dónde corría. No corría a la ventura ni peleaba como quien golpea el aire; así el equipo sabe hacia dónde corre.",
            },
          },
          {
            apoyo: "Así el equipo sabe hacia dónde corre",
            clave: {
              id: "pr-liderazgo-administracion-4-3-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice: Nosotros solo queremos crecer; no hacen falta metas. ¿Qué le respondes con Filipenses 3:13-14 y 1 Corintios 9:26?",
              ideas: [
                { id: "deseo", peso: 35, texto: "Querer crecer es un buen deseo, pero no es una meta.", formas: ["buen deseo", "un deseo", "es un deseo", "son deseos", "solo un deseo"] },
                { id: "clara", peso: 30, texto: "Una meta clara dice qué, cómo se sabrá, quién se encarga y para cuándo, y el equipo sabe hacia dónde corre.", formas: ["que se quiere lograr", "como se sabra", "quien se encarga", "para cuando", "hacia donde corre", "numero y fecha", "nombre numero"] },
                { id: "pablo", peso: 35, negativa: true, texto: "Pablo proseguía a la meta y no corría a la ventura.", formas: ["prosig*", "prosegu*", "a la ventura", "golpea* el aire", "sin rumbo"] },
              ],
              errores: [
                { id: "ventura", texto: "Pablo no corría a la ventura: proseguía a la meta.", formas: ["corr* a la ventura", "corr* sin rumbo"], anula: "pablo" },
              ],
              modelo: "Le respondo que crecer es un buen deseo, pero no es una meta. Pablo proseguía a la meta y no corría a la ventura. Una meta clara dice qué, cómo se sabrá, quién se encarga y para cuándo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Un proyecto de principio a fin
    "liderazgo-administracion-4-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué tienen una escuela bíblica de vacaciones o una campaña en el barrio?", reverso: "Un comienzo, un final y un resultado concreto: son proyectos.", apoyo: "Tienen un comienzo, un final y un resultado concreto" },
              { frente: "¿Cómo define la guía PMBOK un proyecto?", reverso: "Un esfuerzo temporal para crear un producto, un servicio o un resultado único.", apoyo: "un esfuerzo temporal para crear un producto, un servicio o un resultado único" },
              { frente: "¿Un proyecto es siempre corto?", reverso: "No: tiene un comienzo y un final definidos, aunque no siempre sea corto.", apoyo: "tiene un comienzo y un final definidos, aunque no siempre sea corto" },
              { frente: "¿Qué se evita al llevar bien un proyecto?", reverso: "El cansancio, los gastos de más y las obras que se quedan a medias.", apoyo: "Llevarlos bien evita el cansancio, los gastos de más y las obras que se quedan a medias" },
            ],
          },
          {
            tarjetas: [
              { frente: "Además de su pedido claro, ¿qué le pidió Nehemías al rey?", reverso: "Tiempo, cartas y madera: un plan con recursos.", apoyo: "Pidió tiempo, cartas y madera: un plan con recursos" },
              { frente: "¿Qué hace el responsable del proyecto?", reverso: "Coordina todo y rinde cuentas al consejo.", apoyo: "Un responsable del proyecto que coordina todo y rinde cuentas al consejo" },
              { frente: "¿Qué es el alcance de un proyecto?", reverso: "Lo que entra en el proyecto y lo que no.", apoyo: "el alcance, es decir, lo que entra y lo que no" },
              { frente: "¿Qué necesita además un proyecto grande, como una construcción?", reverso: "Permisos de la ciudad, contratistas con licencia y la aprobación de la iglesia.", apoyo: "Un proyecto grande, como una construcción, necesita además los permisos de la ciudad, contratistas con licencia y la aprobación de la iglesia según sus estatutos" },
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
            ref: "Nehemías 2:5",
            consigna: "Nehemías oró y presentó al rey un pedido claro. ¿Qué le pidió? Toca las palabras que lo dicen.",
            texto: "[[envíame a Judá]], a la ciudad de los sepulcros de mis padres, y [[la reedificaré]]",
            apoyo: "Nehemías oró y presentó un pedido claro con tiempo y recursos",
            explica: "Después de orar, Nehemías presentó un pedido claro: que el rey lo enviara a Judá para reedificar la ciudad. Pidió también tiempo, cartas y madera: un plan con recursos.",
          },
          {
            ref: "Nehemías 3:1",
            consigna: "El trabajo del muro se repartió por tramos. ¿Qué tramo edificaron el sumo sacerdote Eliasib y los sacerdotes? Toca las palabras que lo dicen.",
            texto: "se levantó el sumo sacerdote Eliasib con sus hermanos los sacerdotes, y edificaron [[la puerta de las Ovejas]]",
            apoyo: "Cada grupo sabía qué parte le tocaba",
            explica: "El trabajo se repartió por tramos: Eliasib y los sacerdotes edificaron la puerta de las Ovejas. Cada grupo sabía qué parte le tocaba.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena las etapas de un proyecto, de la primera a la última.",
            pasos: [
              "Iniciar: el propósito, el resultado que se espera y el alcance",
              "Planear: las tareas, el cronograma, el presupuesto, los riesgos y el equipo",
              "Ejecutar: hacer el trabajo según el plan",
              "Controlar: revisar cada semana el avance, el tiempo y el dinero",
              "Cerrar: entregar el resultado, agradecer, evaluar y guardar lo aprendido",
            ],
            apoyo: "Sus etapas son iniciar, con el propósito y el alcance; planear, con las tareas, el cronograma, el presupuesto, los riesgos y el equipo; ejecutar; controlar cada semana; y cerrar, agradeciendo, evaluando y guardando lo aprendido",
            explica: "Primero se inicia con el propósito y el alcance; después se planea; luego se ejecuta según el plan; se controla cada semana; y al final se cierra, agradeciendo, evaluando y guardando lo aprendido.",
          },
          {
            consigna: "La iglesia hará una escuela bíblica de vacaciones en julio. Ordena lo que hacen, del primer paso al último.",
            pasos: [
              "Definir el propósito, el resultado y el alcance de la escuela bíblica",
              "Nombrar a la responsable y a los encargados de cada parte",
              "Planear las tareas con sus fechas desde marzo, el presupuesto y los riesgos",
              "Cada encargado prepara su parte, y se reúnen cada semana",
              "Revisar el avance y el gasto, y decidir con el consejo los cambios",
              "Dar las gracias, seguir a las familias nuevas y guardar lo aprendido",
            ],
            apoyo: "Paso 1, iniciar: el propósito, que los niños del barrio conozcan a Jesús; el resultado, cinco mañanas con 80 niños; y el alcance, sin viajes ni comidas completas",
            explica: "Primero se inicia con el propósito, el resultado y el alcance; se nombra a la responsable y a los encargados; se planean las tareas, el presupuesto y los riesgos; se ejecuta; se controla con el consejo; y al final se cierra.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre qué es un proyecto y cómo se cierra: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Un proyecto tiene un comienzo y un final definidos.", verdad: true, explica: "La guía PMBOK lo define como un esfuerzo temporal: tiene un comienzo y un final definidos.", apoyo: "tiene un comienzo y un final definidos, aunque no siempre sea corto" },
              { texto: "Un proyecto siempre es corto: si dura mucho, ya no es un proyecto.", verdad: false, explica: "Tiene un comienzo y un final definidos, aunque no siempre sea corto.", apoyo: "aunque no siempre sea corto" },
              { texto: "Al cerrar un proyecto se agradece, se evalúa y se guarda lo aprendido.", verdad: true, explica: "Cerrar es entregar el resultado, agradecer, evaluar y guardar lo aprendido.", apoyo: "Cerrar: entregar el resultado, agradecer, evaluar y guardar lo aprendido" },
            ],
          },
          {
            consigna: "Sobre las etapas de un proyecto: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Controlar es revisar el avance, el tiempo y el dinero solo cuando el proyecto ya terminó.", verdad: false, explica: "Controlar es revisar cada semana el avance, el tiempo y el dinero, y corregir a tiempo.", apoyo: "Controlar: revisar cada semana el avance, el tiempo y el dinero, y corregir a tiempo" },
              { texto: "Al iniciar se define el alcance: lo que entra en el proyecto y lo que no.", verdad: true, explica: "Iniciar es definir el propósito, el resultado que se espera y el alcance, es decir, lo que entra y lo que no.", apoyo: "Iniciar: el propósito, el resultado que se espera y el alcance, es decir, lo que entra y lo que no" },
              { texto: "El responsable del proyecto coordina todo, sin rendir cuentas a nadie.", verdad: false, explica: "El responsable del proyecto coordina todo y rinde cuentas al consejo.", apoyo: "Un responsable del proyecto que coordina todo y rinde cuentas al consejo" },
              { texto: "Ejecutar es hacer el trabajo según el plan, con cada responsable en su parte.", verdad: true, explica: "Al ejecutar se hace el trabajo según el plan, con cada responsable en su parte.", apoyo: "Ejecutar: hacer el trabajo según el plan, con cada responsable en su parte" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "Así se inició la escuela bíblica de vacaciones. Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "escuela", texto: "La escuela bíblica de vacaciones", x: 50, y: 50 },
              { id: "proposito", texto: "Que los niños conozcan a Jesús", x: 22, y: 12 },
              { id: "resultado", texto: "Cinco mañanas con 80 niños", x: 80, y: 12 },
              { id: "alcance", texto: "Sin viajes ni comidas completas", x: 20, y: 88 },
              { id: "equipo", texto: "Una responsable y sus encargados", x: 80, y: 88 },
            ],
            enlaces: [
              { de: "escuela", a: "proposito", relacion: "su propósito" },
              { de: "escuela", a: "resultado", relacion: "su resultado" },
              { de: "escuela", a: "alcance", relacion: "su alcance" },
              { de: "escuela", a: "equipo", relacion: "su equipo" },
            ],
            distractores: ["su riesgo", "su presupuesto"],
            apoyo: "Paso 1, iniciar: el propósito, que los niños del barrio conozcan a Jesús; el resultado, cinco mañanas con 80 niños; y el alcance, sin viajes ni comidas completas",
            explica: "Al iniciar la escuela bíblica se definen su propósito, que los niños del barrio conozcan a Jesús; su resultado, cinco mañanas con 80 niños; y su alcance, sin viajes ni comidas completas. Su equipo es una responsable con sus encargados.",
          },
          {
            consigna: "¿Cómo se organiza el equipo de un proyecto? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "consejo", texto: "El consejo", x: 60, y: 10 },
              { id: "responsable", texto: "La responsable del proyecto", x: 28, y: 42 },
              { id: "cambio", texto: "Un cambio del alcance", x: 85, y: 48 },
              { id: "encargados", texto: "Los encargados", x: 25, y: 88 },
              { id: "parte", texto: "Su parte del trabajo", x: 75, y: 88 },
            ],
            enlaces: [
              { de: "responsable", a: "consejo", relacion: "rinde cuentas al" },
              { de: "responsable", a: "encargados", relacion: "se reúne cada semana con" },
              { de: "encargados", a: "parte", relacion: "preparan" },
              { de: "cambio", a: "consejo", relacion: "se decide con" },
            ],
            distractores: ["ignora", "compite con"],
            apoyo: "Un responsable del proyecto que coordina todo y rinde cuentas al consejo",
            explica: "La responsable del proyecto coordina todo, rinde cuentas al consejo y se reúne cada semana con los encargados; cada encargado prepara su parte; y cualquier cambio del alcance se decide con el consejo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Alcance claro: cada cambio se aprueba con su costo. Sin control: los gastos crecen sin que nadie lo decida",
            titulo: "La campaña en el barrio",
            relato: [
              "El consejo te nombró responsable de una campaña de tres sábados en el barrio, con música, oración por los vecinos y la entrega de Biblias.",
              "En la primera reunión todos traen ideas, y alguien dice: Ya que estamos, agreguemos un concierto grande y una cena para todo el barrio.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero con tu equipo?",
                opciones: [
                  { texto: "Definir el propósito, el resultado y el alcance: lo que entra y lo que no.", bien: true, explica: "Iniciar es definir el propósito, el resultado que se espera y el alcance, es decir, lo que entra y lo que no." },
                  { texto: "Repartir las tareas enseguida, para no perder el entusiasmo que hay en la reunión.", explica: "Las tareas se reparten al planear; primero se inicia con el propósito y el alcance." },
                  { texto: "Aceptar todas las ideas, para que ninguno del equipo se quede sin su parte en la campaña.", explica: "Sin un alcance claro, el proyecto crece sin control." },
                ],
                apoyo: "Iniciar: el propósito, el resultado que se espera y el alcance, es decir, lo que entra y lo que no",
                explica: "Un proyecto empieza por iniciar: el propósito, el resultado que se espera y el alcance.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con la idea del concierto grande y la cena para todo el barrio?",
                opciones: [
                  { texto: "La dejo fuera del alcance, o la llevo al consejo con su costo.", bien: true, explica: "Cada cambio del alcance se aprueba con su costo y se decide con el consejo." },
                  { texto: "La agrego enseguida, ya que estamos, y después veremos cómo se paga todo.", explica: "Ya que estamos, cambiemos todo: así crece sin control un proyecto, y los gastos crecen sin que nadie lo decida." },
                  { texto: "La acepto sin decir nada, para que el hermano que la propuso no se ofenda.", explica: "Cada cambio se aprueba con su costo; si no, los gastos crecen sin que nadie lo decida." },
                ],
                apoyo: "Alcance claro: cada cambio se aprueba con su costo. Sin control: los gastos crecen sin que nadie lo decida",
                explica: "Con un alcance claro, cada cambio se aprueba con su costo y se sabe cuándo termina el proyecto.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya tienes encargados de la música, de la oración y de las Biblias. ¿Cómo los acompañas mientras preparan su parte?",
                opciones: [
                  { texto: "Me reúno con ellos cada semana para ver cómo va cada parte.", bien: true, explica: "Al ejecutar, cada encargado prepara su parte, y la responsable se reúne con ellos cada semana." },
                  { texto: "Los dejo trabajar solos, y los veo recién el día de la campaña, sin reuniones.", explica: "Controlar es revisar cada semana el avance, el tiempo y el dinero, y corregir a tiempo." },
                  { texto: "Hago yo mismo todas sus tareas, para que todo salga tal como lo pensé.", explica: "Ejecutar es hacer el trabajo según el plan, con cada responsable en su parte." },
                ],
                apoyo: "Paso 4, ejecutar: cada encargado prepara su parte, y la responsable se reúne con ellos cada semana",
                explica: "Cada encargado prepara su parte, y el responsable del proyecto se reúne con ellos cada semana.",
              },
              {
                tipo: "explica",
                apoyo: "Cerrar: entregar el resultado, agradecer, evaluar y guardar lo aprendido",
                clave: {
                  id: "pr-liderazgo-administracion-4-4-a6-1",
                  tipo: "corta",
                  pregunta: "Terminó el tercer sábado de la campaña. ¿Qué hace el equipo para cerrar bien el proyecto?",
                  ideas: [
                    { id: "gracias", peso: 35, texto: "Dar las gracias a los voluntarios.", formas: ["gracias", "agradec*"] },
                    { id: "seguir", peso: 30, texto: "Seguir a las familias nuevas.", formas: ["(sigue|siguen|seguir|seguimos|seguiremos|seguira|seguiran) a (las|los)", "seguimiento", "familias nuevas", "nuevas familias", "vecinos nuevos", "visit* a (las|los)"] },
                    { id: "evaluar", peso: 35, texto: "Evaluar y guardar lo aprendido.", formas: ["evalu*", "lo aprendido", "lo que aprendimos", "aprendid*", "guard* (lo|las|el)"] },
                  ],
                  modelo: "Para cerrar, el equipo entrega el resultado y da las gracias a los voluntarios. Después sigue a las familias nuevas que conoció, evalúa la campaña y guarda lo aprendido para la próxima vez.",
                },
              },
            ],
          },
          {
            apoyo: "Alcance claro: se sabe cuándo termina. Sin control: lleva dos años abierto",
            titulo: "El campamento de jóvenes",
            relato: [
              "El consejo te pide coordinar el campamento de jóvenes de agosto: tres días, para 40 jóvenes, sin salir del estado.",
              "Todavía no hay nadie encargado de nada, y el pastor te recuerda que rindes cuentas al consejo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Te nombran responsable del proyecto. ¿Qué te toca hacer?",
                opciones: [
                  { texto: "Coordinar todo y rendir cuentas al consejo.", bien: true, explica: "Un responsable del proyecto coordina todo y rinde cuentas al consejo." },
                  { texto: "Hacer solo todo el trabajo del campamento, de principio a fin.", explica: "El responsable coordina; cada encargado hace su parte." },
                  { texto: "Decidir todo sin consultar a nadie, porque el proyecto es tuyo.", explica: "El responsable del proyecto rinde cuentas al consejo." },
                ],
                apoyo: "Un responsable del proyecto que coordina todo y rinde cuentas al consejo",
                explica: "El responsable del proyecto coordina todo y rinde cuentas al consejo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces para organizar el equipo?",
                opciones: [
                  { texto: "Nombro un encargado para cada parte: enseñanza, música, comida y seguridad.", bien: true, explica: "Como en la escuela bíblica, se nombran encargados de cada parte: así cada grupo sabe qué parte le toca." },
                  { texto: "Pido que cada uno ayude en lo que quiera, cuando pueda, sin repartir ninguna parte.", explica: "En un proyecto cada grupo sabe qué parte le toca: se nombran encargados." },
                  { texto: "Me encargo yo de todo, y solo llamo a otros cuando el trabajo ya no me alcance.", explica: "El responsable coordina, y cada encargado prepara su parte." },
                ],
                apoyo: "Paso 2, nombrar a una responsable del proyecto y a los encargados de la enseñanza, la música, las manualidades, la seguridad y la inscripción",
                explica: "El proyecto tiene su equipo: un responsable que coordina y encargados de cada parte.",
              },
              {
                tipo: "situacion",
                pregunta: "Un hermano propone: Ya que estamos, llevemos también a los niños y a sus padres. ¿Qué haces?",
                opciones: [
                  { texto: "Recuerdo el alcance acordado y llevo el cambio al consejo con su costo.", bien: true, explica: "Cualquier cambio del alcance se decide con el consejo, y cada cambio se aprueba con su costo." },
                  { texto: "Acepto enseguida, porque mientras más gente vaya, mejor será el campamento.", explica: "Ya que estamos, cambiemos todo: así crece sin control un proyecto." },
                  { texto: "Lo agrego al plan sin decir nada, y veo después cómo se paga lo que falte.", explica: "Sin control, los gastos crecen sin que nadie lo decida." },
                ],
                apoyo: "Paso 5, controlar: revisar el avance y el gasto, y decidir con el consejo cualquier cambio del alcance",
                explica: "Con un alcance claro, cada cambio se aprueba con su costo y se decide con el consejo.",
              },
              {
                tipo: "explica",
                apoyo: "Alcance claro: se sabe cuándo termina. Sin control: lleva dos años abierto",
                clave: {
                  id: "pr-liderazgo-administracion-4-4-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué es el alcance de un proyecto, y por qué se define al iniciar? Usa el campamento como ejemplo.",
                  ideas: [
                    { id: "definicion", peso: 50, texto: "El alcance es lo que entra en el proyecto y lo que no.", formas: ["lo que entra", "lo que no entra", "que entra", "que incluye", "lo que no incluye", "que abarca", "que se hace y que no", "lo que no se hace"] },
                    { id: "porque", peso: 50, negativa: true, texto: "Así se sabe cuándo termina, y los gastos no crecen sin que nadie lo decida.", formas: ["cuando termina", "sin control", "no crec*", "gastos crecen", "anos abierto", "se sabe cuando", "aprueb* (cada|el|los) cambio*", "gastos de mas", "a medias"] },
                  ],
                  modelo: "El alcance es lo que entra en el proyecto y lo que no: en el campamento, tres días para 40 jóvenes, sin salir del estado. Se define al iniciar para que se sepa cuándo termina y los gastos no crezcan sin control.",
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
            apoyo: "Nehemías oró y presentó un pedido claro con tiempo y recursos, repartió el trabajo por tramos y terminó el muro en cincuenta y dos días",
            clave: {
              id: "pr-liderazgo-administracion-4-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué enseña Nehemías, en los capítulos 2 a 6, sobre llevar un proyecto de principio a fin?",
              ideas: [
                { id: "pedido", peso: 35, texto: "Oró y presentó un pedido claro, con tiempo y recursos.", formas: ["oro", "oracion", "pedido claro", "pidio tiempo", "cartas y madera", "recursos", "un plan"] },
                { id: "tramos", peso: 35, texto: "Repartió el trabajo por tramos: cada grupo sabía qué parte le tocaba.", formas: ["tramos", "tramo", "repart* el trabajo", "cada grupo", "su parte", "parte le tocaba"] },
                { id: "termino", peso: 30, texto: "Terminó el muro en cincuenta y dos días.", formas: ["cincuenta y dos", "52 dias", "termin* el muro", "lo termino", "termino la obra", "hasta el final", "de principio a fin"] },
              ],
              modelo: "Nehemías oró y presentó un pedido claro, con tiempo, cartas y madera. Después repartió el trabajo por tramos, y cada grupo sabía qué parte le tocaba. Así terminó el muro en cincuenta y dos días.",
            },
          },
          {
            apoyo: "Lo que empieza con oración y orden, se puede terminar",
            clave: {
              id: "pr-liderazgo-administracion-4-4-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que en la iglesia las obras siempre se quedan a medias. ¿Qué le enseñas con el ejemplo de Nehemías?",
              ideas: [
                { id: "oracion", peso: 35, texto: "Lo que empieza con oración y orden se puede terminar: Nehemías oró antes de pedir.", formas: ["oracion y orden", "oro", "oracion", "orando", "oramos"] },
                { id: "plan", peso: 35, texto: "Presentó un pedido claro con tiempo y recursos, y repartió el trabajo por tramos.", formas: ["pedido claro", "cartas y madera", "recursos", "tramos", "repart* el trabajo", "cada grupo", "su parte"] },
                { id: "termino", peso: 30, texto: "Y terminó el muro en cincuenta y dos días.", formas: ["cincuenta y dos", "52 dias", "termin*"] },
              ],
              modelo: "Le enseño que lo que empieza con oración y orden se puede terminar. Nehemías oró, presentó un pedido claro con tiempo y recursos y repartió el trabajo por tramos. Así terminó el muro en cincuenta y dos días.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. El cronograma, los riesgos y el presupuesto
    "liderazgo-administracion-4-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿De quién advirtió Jesús en Lucas 14:28-30?", reverso: "Del que comenzó a edificar y no pudo acabar.", apoyo: "Jesús advirtió del que comenzó a edificar y no pudo acabar" },
              { frente: "¿Qué hizo Nehemías ante el peligro de los enemigos?", reverso: "Ajustó el plan: la mitad trabajaba y la otra mitad vigilaba.", apoyo: "Nehemías ajustó el plan ante el peligro poniendo a la mitad a trabajar y a la otra mitad a vigilar" },
              { frente: "Según Proverbios 24:6, ¿dónde está la victoria?", reverso: "En la multitud de consejeros.", apoyo: "en la multitud de consejeros está la victoria" },
              { frente: "¿Cuál es la mejor manera de terminar una obra?", reverso: "Calcular antes.", apoyo: "Calcular antes es la mejor manera de terminar" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Por qué se atascan a la mitad muchos proyectos de iglesia?", reverso: "Se acaba el dinero, nadie sabe qué sigue o un imprevisto lo detiene todo.", apoyo: "se acabó el dinero, nadie sabía qué seguía o un imprevisto lo detuvo todo" },
              { frente: "¿Qué herramientas ayudan a terminar lo que se empieza?", reverso: "El cronograma, la lista de riesgos y el presupuesto.", apoyo: "El cronograma, la lista de riesgos y el presupuesto son las herramientas que ayudan a terminar lo que se empieza" },
              { frente: "Si un proyecto se atrasa o cuesta más, ¿se esconde?", reverso: "No: se informa con tiempo y se decide con el consejo.", apoyo: "Si un proyecto se atrasa o cuesta más, no se esconde: se informa con tiempo y se decide con el consejo" },
              { frente: "¿Qué es mejor que dejar la obra a medias?", reverso: "Ajustar el proyecto.", apoyo: "Es mejor ajustar que dejar la obra a medias" },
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
            ref: "Lucas 14:29-30",
            consigna: "Jesús advirtió del que empieza a edificar sin calcular. ¿Qué dirán de él los que lo vean? Toca las palabras que lo dicen.",
            texto: "todos los que lo vean comiencen a hacer burla de él, diciendo: [[Este hombre comenzó a edificar, y no pudo acabar]]",
            apoyo: "Jesús advirtió del que empieza sin calcular",
            explica: "El que empieza sin calcular deja la obra a medias, y dicen de él: «Este hombre comenzó a edificar, y no pudo acabar». Calcular antes es la mejor manera de terminar.",
          },
          {
            ref: "Nehemías 4:16",
            consigna: "Ante el peligro de los enemigos, Nehemías ajustó el plan. ¿Cómo repartió a sus siervos? Toca las palabras que lo dicen.",
            texto: "[[la mitad de mis siervos trabajaba en la obra]], y [[la otra mitad tenía lanzas, escudos, arcos y corazas]]",
            apoyo: "Ante el peligro de los enemigos, Nehemías ajustó el plan",
            explica: "Nehemías ajustó el plan ante el peligro: la mitad trabajaba en la obra y la otra mitad vigilaba. Así se prevén los riesgos y se ajusta a tiempo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada herramienta del proyecto con lo que lleva.",
            pares: [
              ["El cronograma", "Las tareas con su responsable, sus fechas y las que dependen de otras"],
              ["La lista de riesgos", "Lo que puede retrasar o encarecer el proyecto, y su plan B"],
              ["El presupuesto del proyecto", "Cada costo, de dónde sale el dinero y un margen para imprevistos"],
              ["El seguimiento", "Una revisión cada semana de lo hecho, lo que falta y lo gastado"],
            ],
            apoyo: "Un proyecto se lleva con un cronograma de tareas con fechas, responsables y dependencias; una lista de riesgos con su plan B; un presupuesto con un margen para los imprevistos; un seguimiento cada semana",
            explica: "El cronograma lleva las tareas con su responsable, sus fechas y sus dependencias; la lista de riesgos, lo que puede retrasar o encarecer el proyecto y su plan B; el presupuesto, cada costo, de dónde sale el dinero y un margen; y el seguimiento, una revisión cada semana.",
          },
          {
            consigna: "La iglesia remodela el salón. Une cada cosa que hacen con la herramienta del proyecto que usan.",
            pares: [
              ["No se pinta antes de mover los muebles", "El cronograma"],
              ["Que llueva o que el electricista se atrase, con un plan B", "La lista de riesgos"],
              ["Un margen de unos 400 dólares para imprevistos", "El presupuesto del proyecto"],
              ["Cada sábado se revisa el avance y lo gastado", "El seguimiento"],
              ["La iglesia sabe cómo va la obra y cómo puede ayudar", "La comunicación"],
            ],
            apoyo: "Paso 2, ponerles fecha y responsable, y marcar las que dependen de otras: no se pinta antes de mover los muebles",
            explica: "Marcar que no se pinta antes de mover los muebles es parte del cronograma; la lluvia o el atraso del electricista, de la lista de riesgos; el margen de 400 dólares, del presupuesto; revisar cada sábado, del seguimiento; y que la iglesia sepa cómo va la obra, de la comunicación.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Arma el cronograma de la remodelación del salón. Ordena las tareas en el tiempo, de la primera a la última.",
            eventos: [
              { texto: "Pedir los presupuestos", fecha: "Semana 1" },
              { texto: "Comprar los materiales", fecha: "Semana 2" },
              { texto: "Mover los muebles", fecha: "Semana 3" },
              { texto: "Pintar el salón", fecha: "Semanas 3 y 4" },
              { texto: "Cambiar las luces", fecha: "Semana 5" },
              { texto: "Limpiar y acomodar", fecha: "Semana 6" },
            ],
            apoyo: "El cronograma: la lista de tareas, con su responsable, su fecha de inicio y de fin, y las que dependen de otras",
            explica: "Cada tarea depende de la anterior: se compran los materiales con los presupuestos aprobados, se mueven los muebles con los materiales listos, se pinta con los muebles movidos, se cambian las luces con la pintura terminada y al final se limpia.",
          },
          {
            consigna: "Cada responsable de la remodelación tiene su semana. Ordena en el tiempo lo que hace cada uno, del primero al último.",
            eventos: [
              { texto: "El encargado del edificio pide los presupuestos", fecha: "Semana 1" },
              { texto: "El tesorero y el encargado compran los materiales", fecha: "Semana 2" },
              { texto: "Los voluntarios del sábado mueven los muebles", fecha: "Semana 3" },
              { texto: "El equipo de pintura pinta el salón", fecha: "Semanas 3 y 4" },
              { texto: "Un electricista con licencia cambia las luces", fecha: "Semana 5" },
              { texto: "Todos los voluntarios limpian y acomodan", fecha: "Semana 6" },
            ],
            apoyo: "Paso 2, ponerles fecha y responsable, y marcar las que dependen de otras: no se pinta antes de mover los muebles",
            explica: "Cada tarea tiene su responsable y su semana, y depende de la anterior: no se pinta antes de mover los muebles, y las luces se cambian con la pintura terminada.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Si un proyecto se atrasa o cuesta más, no se esconde: se informa con tiempo y se decide con el consejo si se recorta el alcance, se mueve la fecha o se busca más dinero",
            situacion: "Coordinas la remodelación del salón: seis semanas y 4,000 dólares. Vas por la cuarta semana.",
            escenas: [
              {
                id: "e1",
                narra: "En la revisión del sábado ves que los materiales subieron, y ya usaste casi todo el margen para imprevistos.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Avisas al consejo con tiempo y le muestras los números.", valor: 2, explica: "Si un proyecto cuesta más, no se esconde: se informa con tiempo y se decide con el consejo.", siguiente: "e2" },
                  { texto: "No dices nada y sigues, a ver si al final alcanza.", valor: 0, explica: "Si un proyecto se atrasa o cuesta más, no se esconde: se informa con tiempo.", siguiente: "e1b" },
                  { texto: "Se lo cuentas al tesorero, pero no al consejo, para no alarmar.", valor: 1, explica: "Hablar con el tesorero ayuda, pero los cambios del costo se deciden con el consejo.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Dos semanas después se acaba el dinero, y todavía falta cambiar las luces.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Informas enseguida al consejo y deciden juntos cómo seguir.", valor: 2, explica: "Aunque sea tarde, se informa y se decide con el consejo: es mejor ajustar que dejar la obra a medias.", siguiente: "e2" },
                  { texto: "Dejas la obra así y esperas a que alguien ofrende algún día.", valor: 0, explica: "Es mejor ajustar que dejar la obra a medias.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El consejo se reúne para decidir cómo seguir con la remodelación.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Elegir juntos: recortar el alcance, mover la fecha o buscar más dinero.", valor: 2, explica: "Se decide con el consejo si se recorta el alcance, se mueve la fecha o se busca más dinero." },
                  { texto: "Parar la obra y dejarla a medias hasta que sobre el dinero el año que viene.", valor: 0, explica: "Es mejor ajustar que dejar la obra a medias." },
                  { texto: "Pedir más dinero a la iglesia, sin pensar en ninguna otra opción posible.", valor: 1, explica: "Buscar más dinero es una opción, pero también se puede recortar el alcance o mover la fecha." },
                ],
              },
              {
                id: "e3",
                narra: "Ya decidieron el ajuste, y en la iglesia preguntan por qué se atrasó la obra.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Informas a la iglesia cómo va la obra y cómo puede ayudar.", valor: 2, explica: "La comunicación: la iglesia sabe cómo va el proyecto y cómo puede ayudar." },
                  { texto: "Guardas silencio: la iglesia no necesita saber esos detalles.", valor: 0, explica: "Si un proyecto se atrasa o cuesta más, no se esconde." },
                  { texto: "Lo cuentas solo a los que preguntan, para no dar una mala imagen.", valor: 1, explica: "Responder ayuda, pero toda la iglesia sabe cómo va el proyecto y cómo puede ayudar." },
                ],
              },
            ],
          },
          {
            apoyo: "Se sigue: el plan B ya está pensado. Se deja correr: se improvisa en la crisis",
            situacion: "Eres responsable de la escuela bíblica de vacaciones. Faltan tres semanas, y en la revisión semanal aparecen problemas.",
            escenas: [
              {
                id: "e1",
                narra: "El encargado de la música avisa que no podrá estar, y el material de las manualidades se atrasó.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Usas el plan B que ya estaba en la lista de riesgos.", valor: 2, explica: "Cuando el proyecto se sigue, el plan B ya está pensado; cuando se deja correr, se improvisa en la crisis.", siguiente: "e2" },
                  { texto: "Improvisas algo distinto cada día de la escuela.", valor: 0, explica: "Se deja correr: se improvisa en la crisis. Se sigue: el plan B ya está pensado.", siguiente: "e1b" },
                  { texto: "Buscas otro músico, pero dejas el material sin resolver.", valor: 1, explica: "Resolver una parte ayuda, pero la revisión de cada semana mira todo lo que se atrasó.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Una semana después nadie sabe qué hacer: falta la música y el material sigue sin llegar.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Escribes los riesgos con un plan B para cada uno y lo usas.", valor: 2, explica: "La lista de riesgos dice qué puede retrasar el proyecto, cómo se previene y cuál es el plan B.", siguiente: "e2" },
                  { texto: "Esperas a que todo se arregle solo antes de que empiece la escuela.", valor: 0, explica: "Cuando se deja correr, se improvisa en la crisis.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Al revisar el presupuesto, ves que las camisetas costarán más de lo previsto.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Usas el margen para imprevistos y avisas al consejo.", valor: 2, explica: "El presupuesto lleva un margen para los imprevistos, y si algo cambia se avisa al consejo." },
                  { texto: "Compras igual y pagas la diferencia con el dinero de otro ministerio.", valor: 0, explica: "Cualquier cambio del costo se decide con el consejo." },
                  { texto: "Cancelas las camisetas sin consultar con nadie del equipo.", valor: 1, explica: "Recortar el alcance puede ser una salida, pero se decide con el consejo." },
                ],
              },
              {
                id: "e3",
                narra: "Un voluntario pregunta para qué sirve revisar cada semana, si al final todo sale.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que así los atrasos se ven a tiempo, no a días de la fecha.", valor: 2, explica: "Se sigue: cada semana se mira qué tareas se atrasaron. Se deja correr: el atraso se descubre a días de la fecha." },
                  { texto: "Que no sirve de mucho, y que desde ahora pueden dejar de revisar.", valor: 0, explica: "El seguimiento es una revisión cada semana de lo hecho, lo que falta y lo gastado." },
                  { texto: "Que basta con revisar una vez al mes, cuando haya un poco de tiempo.", valor: 1, explica: "Revisar ayuda, pero el seguimiento es una revisión cada semana." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿El proyecto se sigue o se deja correr? Lleva cada frase a su grupo.",
            grupos: ["El proyecto se sigue", "El proyecto se deja correr"],
            frases: [
              { texto: "Cada semana se mira qué tareas se atrasaron", grupo: 0 },
              { texto: "Hay un margen para los imprevistos", grupo: 0 },
              { texto: "El plan B ya está pensado", grupo: 0 },
              { texto: "El atraso se descubre a días de la fecha", grupo: 1 },
              { texto: "El primer imprevisto lo detiene todo", grupo: 1 },
              { texto: "Se improvisa en la crisis", grupo: 1 },
            ],
            apoyo: "Se sigue: cada semana se mira qué tareas se atrasaron. Se deja correr: el atraso se descubre a días de la fecha",
            explica: "Cuando el proyecto se sigue, cada semana se mira qué se atrasó, hay un margen para los imprevistos y el plan B ya está pensado. Cuando se deja correr, el atraso se descubre tarde, el primer imprevisto lo detiene todo y se improvisa en la crisis.",
          },
          {
            consigna: "En la remodelación del salón, ¿el equipo sigue el proyecto o lo deja correr? Lleva cada frase a su grupo.",
            grupos: ["El equipo sigue el proyecto", "El equipo deja correr el proyecto"],
            frases: [
              { texto: "Cada sábado revisan el avance y lo gastado", grupo: 0 },
              { texto: "Guardan unos 400 dólares para imprevistos", grupo: 0 },
              { texto: "Ya tienen pensado qué hacer si llueve", grupo: 0 },
              { texto: "Se enteran del atraso del electricista el día antes", grupo: 1 },
              { texto: "Gastan todo el dinero y no queda nada para imprevistos", grupo: 1 },
              { texto: "Cuando suben los materiales, nadie sabe qué hacer", grupo: 1 },
            ],
            apoyo: "Se sigue: hay un margen para los imprevistos. Se deja correr: el primer imprevisto lo detiene todo",
            explica: "Revisar cada sábado, guardar un margen para imprevistos y tener un plan B es seguir el proyecto. Descubrir el atraso a última hora, gastarlo todo y no saber qué hacer ante un imprevisto es dejarlo correr.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Jesús advirtió del que comenzó a edificar y no pudo acabar",
            clave: {
              id: "pr-liderazgo-administracion-4-5-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué un proyecto prevé el tiempo, los riesgos y el dinero? Usa Lucas 14:28-30 y Nehemías 4:16.",
              ideas: [
                { id: "calcular", peso: 50, texto: "Jesús advirtió del que comenzó a edificar sin calcular y no pudo acabar.", formas: ["no pudo acabar", "no pudo terminar", "no puede acabar", "sin calcular", "calcul* (los|el|sus) (gastos|costo|costos)", "calcul* antes", "calcul* primero", "comenzo a edificar", "empez* a edificar", "burla", "a medias", "cimiento"] },
                { id: "ajustar", peso: 50, texto: "Nehemías ajustó el plan ante el peligro: la mitad trabajaba y la otra mitad vigilaba.", formas: ["ajust*", "la mitad", "otra mitad", "vigil*", "peligro", "lanzas", "enemigos"] },
              ],
              modelo: "Porque Jesús advirtió del que comenzó a edificar sin calcular y no pudo acabar. Y Nehemías ajustó el plan ante el peligro: la mitad trabajaba en la obra y la otra mitad vigilaba.",
            },
          },
          {
            apoyo: "Calcular antes es la mejor manera de terminar",
            clave: {
              id: "pr-liderazgo-administracion-4-5-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice: Empecemos la obra con fe; los cálculos y los planes B sobran. ¿Qué le respondes con Lucas 14:28-30 y Nehemías 4:16?",
              ideas: [
                { id: "calcular", peso: 40, texto: "Calcular antes es la mejor manera de terminar: el que no calcula comienza a edificar y no puede acabar.", formas: ["calcul* antes", "calcul* primero", "sin calcular", "calcul* (los|el|sus) (gastos|costo|costos)", "mejor manera de terminar", "no pudo acabar", "no puede acabar", "no pudo terminar", "comenzo a edificar", "burla", "a medias"] },
                { id: "plan", peso: 35, texto: "Nehemías ajustó el plan ante el peligro: la mitad trabajaba y la otra mitad vigilaba.", formas: ["ajust*", "la mitad", "otra mitad", "vigil*", "peligro"] },
                { id: "consejo", peso: 25, texto: "En la multitud de consejeros está la victoria.", formas: ["consejeros", "consejo", "multitud"] },
              ],
              errores: [
                { id: "sobran", texto: "Prever no es falta de fe: calcular antes es la mejor manera de terminar.", formas: ["sobran", "tiene razon"], anula: "calcular" },
              ],
              modelo: "Le respondo que calcular antes es la mejor manera de terminar: Jesús advirtió del que comenzó a edificar y no pudo acabar. Nehemías ajustó el plan ante el peligro, y en la multitud de consejeros está la victoria.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Evaluar y aprender
    "liderazgo-administracion-4-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuál es la tentación al terminar un proyecto?", reverso: "Pasar enseguida al siguiente.", apoyo: "Al terminar un proyecto, la tentación es pasar enseguida al siguiente" },
              { frente: "Según Lamentaciones 3:40, ¿qué hacemos con nuestros caminos?", reverso: "Los escudriñamos, y nos volvemos a Jehová.", apoyo: "La Biblia pide escudriñar nuestros caminos y volvernos a Jehová" },
              { frente: "Según 2 Corintios 13:5, ¿por dónde empieza el examen?", reverso: "Por casa: examinarnos a nosotros mismos.", apoyo: "El examen empieza por casa" },
              { frente: "¿Qué hicieron Pablo y Bernabé al volver de su viaje?", reverso: "Reunieron a la iglesia y contaron lo que Dios había hecho con ellos.", apoyo: "Al volver de su viaje, Pablo y Bernabé reunieron a la iglesia" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Para qué sirve evaluar un proyecto?", reverso: "Para aprender, dar gracias a Dios y planear mejor la próxima vez.", apoyo: "evaluar es la manera de aprender de los aciertos y de los errores, de dar gracias a Dios por lo que hizo y de planear mejor la próxima vez" },
              { frente: "¿Qué es revisar lo que hicimos?", reverso: "Parte de la vida con Dios.", apoyo: "Revisar lo que hicimos es parte de la vida con Dios" },
              { frente: "¿Contar lo que Dios hizo es parte de la evaluación?", reverso: "Sí: también es parte de la evaluación.", apoyo: "Contar lo que Dios hizo también es parte de la evaluación" },
              { frente: "¿Miden los números todo lo que Dios hace en un corazón?", reverso: "No: ayudan a ver, pero no lo miden todo.", apoyo: "Los números ayudan a ver, pero no miden todo lo que Dios hace en un corazón" },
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
            ref: "Lamentaciones 3:40",
            consigna: "Revisar lo que hicimos es parte de la vida con Dios. ¿Qué pide hacer este versículo con nuestros caminos? Toca las palabras que lo dicen.",
            texto: "[[Escudriñemos nuestros caminos]], y busquemos, y volvámonos a Jehová",
            apoyo: "Revisar lo que hicimos es parte de la vida con Dios",
            explica: "«Escudriñemos nuestros caminos, y busquemos, y volvámonos a Jehová»: revisar lo que hicimos es parte de la vida con Dios.",
          },
          {
            ref: "Hechos 14:27",
            consigna: "Al volver de su viaje, Pablo y Bernabé reunieron a la iglesia. ¿Qué le contaron? Toca las palabras que lo dicen.",
            texto: "refirieron [[cuán grandes cosas había hecho Dios con ellos]]",
            apoyo: "Contar lo que Dios hizo también es parte de la evaluación",
            explica: "Pablo y Bernabé «refirieron cuán grandes cosas había hecho Dios con ellos»: contar lo que Dios hizo también es parte de la evaluación.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una evaluación que enseña, o una que culpa o calla? Lleva cada frase a su grupo.",
            grupos: ["Una evaluación que enseña", "Una evaluación que culpa o calla"],
            frases: [
              { texto: "Busca qué mejorar", grupo: 0 },
              { texto: "Dice la verdad de los números", grupo: 0 },
              { texto: "Cuenta lo que Dios hizo", grupo: 0 },
              { texto: "Busca a quién echarle la culpa", grupo: 1 },
              { texto: "Infla los números para quedar bien", grupo: 1 },
              { texto: "Se olvida de dar gracias", grupo: 1 },
            ],
            apoyo: "Enseña: busca qué mejorar. Culpa: busca a quién echarle la culpa",
            explica: "La evaluación que enseña busca qué mejorar, dice la verdad de los números y cuenta lo que Dios hizo. La que culpa o calla busca a quién echarle la culpa, infla los números para quedar bien y se olvida de dar gracias.",
          },
          {
            consigna: "El equipo evalúa la escuela bíblica. ¿Su evaluación enseña, o culpa o calla? Lleva cada frase a su grupo.",
            grupos: ["La evaluación enseña", "La evaluación culpa o calla"],
            frases: [
              { texto: "Dicen que vinieron 65 de los 80 niños esperados", grupo: 0 },
              { texto: "Preguntan qué pueden cambiar en la inscripción", grupo: 0 },
              { texto: "Dan gracias a Dios por las familias nuevas", grupo: 0 },
              { texto: "Buscan qué voluntario tuvo la culpa de la inscripción tardía", grupo: 1 },
              { texto: "Anuncian que vinieron 100 niños, para quedar bien", grupo: 1 },
              { texto: "Pasan al siguiente proyecto sin dar gracias a nadie", grupo: 1 },
            ],
            apoyo: "Enseña: dice la verdad de los números. Calla: los infla para quedar bien",
            explica: "Decir que vinieron 65 de 80, buscar qué cambiar y dar gracias a Dios es una evaluación que enseña. Culpar a un voluntario, inflar los números o no dar gracias es una evaluación que culpa o calla.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Al evaluar la escuela bíblica, el equipo respondió las cuatro preguntas. Une cada tema con la pregunta en la que lo puso.",
            pares: [
              ["La música", "¿Qué funcionó?"],
              ["Anunciar solo dentro de la iglesia", "¿Qué no funcionó?"],
              ["Invitar en el barrio", "¿Qué aprendimos?"],
              ["Las fechas de la inscripción", "¿Qué cambiaremos?"],
            ],
            apoyo: "Paso 4, responder las cuatro preguntas: funcionó la música, no funcionó anunciar solo dentro de la iglesia, aprendimos a invitar en el barrio, y cambiaremos las fechas de la inscripción",
            explica: "Las cuatro preguntas son qué funcionó, qué no, qué aprendimos y qué cambiaremos: funcionó la música, no funcionó anunciar solo dentro de la iglesia, aprendieron a invitar en el barrio y cambiarán las fechas de la inscripción.",
          },
          {
            consigna: "Une cada paso de la evaluación de un proyecto con lo que se hace en él.",
            pares: [
              ["Volver a las metas", "Qué nos propusimos y qué se logró, con números honestos"],
              ["Mirar el proceso", "El tiempo, el dinero y el trabajo del equipo"],
              ["Escuchar a todos", "Los voluntarios, los participantes y, si se puede, los de afuera"],
              ["Responder cuatro preguntas", "Qué funcionó, qué no, qué aprendimos y qué cambiaremos"],
            ],
            apoyo: "Volver a las metas: qué nos propusimos y qué se logró, con números honestos",
            explica: "Se vuelve a las metas con números honestos, se mira el tiempo, el dinero y el trabajo del equipo, se escucha a todos y se responde qué funcionó, qué no, qué aprendimos y qué cambiaremos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Un proyecto se evalúa volviendo a sus metas con números honestos",
            titulo: "La evaluación del campamento",
            relato: [
              "Coordinaste el campamento de jóvenes. La meta eran 50 jóvenes, y fueron 38, de los cuales 10 eran nuevos.",
              "El campamento terminó el domingo, y el lunes ya te preguntan por el próximo proyecto.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Reúno al equipo una semana después, con oración y gratitud.", bien: true, explica: "El primer paso es reunir al equipo una semana después, con oración y gratitud." },
                  { texto: "Paso enseguida al siguiente proyecto, porque ya me lo están pidiendo.", explica: "Al terminar un proyecto, la tentación es pasar enseguida al siguiente; evaluar es la manera de aprender." },
                  { texto: "Evalúo yo solo en mi casa, para no tener que molestar a nadie del equipo.", explica: "Para evaluar se escucha a todos: los voluntarios, los participantes y, si se puede, a los de afuera." },
                ],
                apoyo: "Paso 1, reunir al equipo una semana después, con oración y gratitud",
                explica: "Evaluar es la manera de aprender de los aciertos y de los errores y de dar gracias a Dios por lo que hizo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo presentas los números al consejo?",
                opciones: [
                  { texto: "Fueron 38 de los 50 jóvenes, y 10 eran nuevos.", bien: true, explica: "Se vuelve a las metas con números honestos: qué nos propusimos y qué se logró." },
                  { texto: "Fueron casi 50 jóvenes, que es lo mismo que la meta.", explica: "Una evaluación que calla infla los números para quedar bien." },
                  { texto: "Mejor no dar números, para no desanimar a nadie del equipo.", explica: "Los números ayudan a ver: se cuentan con verdad, sin inflarlos." },
                ],
                apoyo: "Enseña: dice la verdad de los números. Calla: los infla para quedar bien",
                explica: "Los números se cuentan con verdad, sin inflarlos, y se ponen delante de Dios con humildad.",
              },
              {
                tipo: "situacion",
                pregunta: "Un voluntario dice: Fueron pocos porque el encargado de los anuncios no hizo bien su trabajo. ¿Qué haces?",
                opciones: [
                  { texto: "Llevo la conversación a qué podemos mejorar la próxima vez.", bien: true, explica: "Una evaluación que enseña busca qué mejorar, no a quién echarle la culpa." },
                  { texto: "Busco con todo el equipo a quién echarle la culpa de este resultado.", explica: "Culpa: busca a quién echarle la culpa. Enseña: busca qué mejorar." },
                  { texto: "Le doy la razón y le quito los anuncios al encargado desde hoy.", explica: "La evaluación que enseña busca qué mejorar: qué funcionó, qué no, qué aprendimos y qué cambiaremos." },
                ],
                apoyo: "Enseña: busca qué mejorar. Culpa: busca a quién echarle la culpa",
                explica: "La evaluación que enseña busca qué mejorar.",
              },
              {
                tipo: "explica",
                apoyo: "Responder cuatro preguntas: qué funcionó, qué no, qué aprendimos y qué cambiaremos",
                clave: {
                  id: "pr-liderazgo-administracion-4-6-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué cuatro preguntas responde el equipo al evaluar el campamento?",
                  ideas: [
                    { id: "funciono", peso: 50, texto: "Qué funcionó y qué no funcionó.", formas: ["que funciono", "que no funciono", "lo que funciono", "lo que no funciono", "funciono"] },
                    { id: "aprendimos", peso: 50, texto: "Qué aprendimos y qué cambiaremos.", formas: ["que aprendimos", "lo que aprendimos", "aprendi*", "que cambiaremos", "que vamos a cambiar", "cambiar*", "mejorar*"] },
                  ],
                  modelo: "El equipo responde cuatro preguntas: qué funcionó en el campamento, qué no funcionó, qué aprendimos y qué cambiaremos para el próximo campamento.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 2, repasar las metas con números honestos: 65 de 80 niños, 30 del barrio y 12 familias nuevas que dieron sus datos para el seguimiento",
            titulo: "Los números de la escuela bíblica",
            relato: [
              "La escuela bíblica de vacaciones terminó. La meta eran 80 niños, y vinieron 65, de los cuales 30 eran del barrio.",
              "Además, 12 familias nuevas dieron sus datos para el seguimiento. El equipo se reúne para evaluar.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo repasa el equipo la meta de los 80 niños?",
                opciones: [
                  { texto: "Con números honestos: vinieron 65 de los 80 niños.", bien: true, explica: "Se repasan las metas con números honestos: 65 de 80 niños, 30 del barrio y 12 familias nuevas." },
                  { texto: "Dice que vinieron unos 80, porque 65 es casi lo mismo.", explica: "Una evaluación que calla infla los números para quedar bien." },
                  { texto: "No habla de la meta, para que nadie se sienta mal.", explica: "Evaluar es volver a las metas: qué nos propusimos y qué se logró." },
                ],
                apoyo: "Volver a las metas: qué nos propusimos y qué se logró, con números honestos",
                explica: "Se vuelve a las metas con números honestos: qué nos propusimos y qué se logró.",
              },
              {
                tipo: "situacion",
                pregunta: "Al mirar el tiempo y el dinero, ¿qué anota el equipo?",
                opciones: [
                  { texto: "Que se gastó un poco menos, pero la inscripción empezó tarde.", bien: true, explica: "Se mira el tiempo y el dinero: se gastó un poco menos de lo previsto, pero las inscripciones empezaron tarde." },
                  { texto: "Solo que sobró dinero, sin decir nada de las cosas que salieron mal.", explica: "Una evaluación que enseña dice la verdad, también lo que no funcionó." },
                  { texto: "Nada, porque el tiempo y el dinero no tienen que ver con la evaluación.", explica: "Evaluar es también mirar el proceso: el tiempo, el dinero y el trabajo del equipo." },
                ],
                apoyo: "Paso 3, mirar el tiempo y el dinero: se gastó un poco menos de lo previsto, pero las inscripciones empezaron tarde",
                explica: "Se mira el proceso: el tiempo, el dinero y el trabajo del equipo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿A quién escucha el equipo antes de escribir el informe?",
                opciones: [
                  { texto: "A los voluntarios, a los participantes y a los de afuera.", bien: true, explica: "Se escucha a todos: los voluntarios, los participantes y, si se puede, a los de afuera." },
                  { texto: "Solo al coordinador del proyecto, que es el que más sabe de todo.", explica: "Se escucha a todos, no solo al que coordina." },
                  { texto: "A nadie: con los números ya alcanza para saber cómo salió todo.", explica: "Los números ayudan a ver, pero no lo miden todo: se escucha a todos." },
                ],
                apoyo: "Escuchar a todos: los voluntarios, los participantes y, si se puede, a los de afuera",
                explica: "La evaluación escucha a todos los que participaron.",
              },
              {
                tipo: "explica",
                apoyo: "Los números ayudan a ver, pero no miden todo lo que Dios hace en un corazón",
                clave: {
                  id: "pr-liderazgo-administracion-4-6-a5-2",
                  tipo: "corta",
                  pregunta: "Un hermano dice: Si no llegamos a los 80 niños, la escuela bíblica fracasó. ¿Qué le respondes?",
                  ideas: [
                    { id: "honestos", peso: 50, texto: "Los números se cuentan con verdad, sin inflarlos: vinieron 65 de 80, 30 del barrio y 12 familias nuevas.", formas: ["con verdad", "numeros honestos", "honest*", "sin inflar*", "65", "sesenta y cinco", "12 familias", "doce familias", "familias nuevas", "30 del barrio"] },
                    { id: "nomiden", peso: 50, negativa: true, texto: "Los números ayudan a ver, pero no miden todo lo que Dios hace en un corazón.", formas: ["no miden todo", "no lo miden todo", "no miden", "ayudan a ver", "en un corazon", "lo que dios hace", "dios hizo"] },
                  ],
                  errores: [
                    { id: "fracaso", texto: "Los números no miden todo lo que Dios hace en un corazón.", formas: ["fracaso", "tiene razon"], anula: "nomiden" },
                  ],
                  modelo: "Le respondo que los números ayudan a ver, pero no miden todo lo que Dios hace en un corazón. Los contamos con verdad: vinieron 65 de 80 niños, 30 del barrio, y 12 familias nuevas dieron sus datos.",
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
            consigna: "Una de estas frases sobre cómo se cierra la evaluación tiene un error. Tócala.",
            frases: [
              "Se escribe un informe breve para el consejo.",
              "Lo aprendido se guarda en el archivo del ministerio.",
              "En el culto se cuenta cualquier historia de las familias, sin pedirles permiso.",
              "Se da gracias a los voluntarios que sirvieron.",
            ],
            malo: 2,
            correccion: "En el culto se cuenta lo que Dios hizo, con el permiso de las familias para cualquier historia.",
            apoyo: "Paso 6, contar en el culto lo que Dios hizo, con el permiso de las familias para cualquier historia, y dar gracias a los voluntarios",
            explica: "Lo aprendido se guarda en un informe breve, y se celebra con la iglesia lo que Dios hizo, siempre con el permiso de las familias para cualquier historia.",
          },
          {
            consigna: "Una de estas frases sobre guardar lo aprendido y celebrar tiene un error. Tócala.",
            frases: [
              "El informe para el consejo es de una página.",
              "El informe se guarda junto con el plan del proyecto.",
              "Al terminar, se pasa enseguida al siguiente proyecto, sin celebrar.",
              "Se cuenta a la iglesia lo que Dios hizo.",
            ],
            malo: 2,
            correccion: "Al terminar se evalúa y se celebra: se cuenta a la iglesia lo que Dios hizo y se da gracias a los que sirvieron.",
            apoyo: "Celebrar: contar a la iglesia lo que Dios hizo y dar gracias a los que sirvieron",
            explica: "La tentación es pasar enseguida al siguiente proyecto; pero lo aprendido se guarda en un informe breve, y se celebra con la iglesia lo que Dios hizo.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La Biblia pide escudriñar nuestros caminos y volvernos a Jehová, examinarnos a nosotros mismos, y contar a la iglesia cuán grandes cosas hizo Dios",
            clave: {
              id: "pr-liderazgo-administracion-4-6-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué la iglesia evalúa lo que hace y cuenta lo que Dios hizo? Usa Lamentaciones 3:40 y Hechos 14:27.",
              ideas: [
                { id: "escudrinar", peso: 50, texto: "La Biblia pide escudriñar nuestros caminos y volvernos a Jehová: revisar lo que hicimos es parte de la vida con Dios.", formas: ["escudrin*", "examin*", "revis* (lo|nuestros|nuestro)", "nuestros caminos", "volv* a jehova", "volv* a dios", "vida con dios"] },
                { id: "contar", peso: 50, texto: "Pablo y Bernabé contaron a la iglesia cuán grandes cosas había hecho Dios: contarlo también es parte de la evaluación.", formas: ["grandes cosas", "lo que dios hizo", "dios habia hecho", "dios ha hecho", "refirieron", "contaron", "cont* a la iglesia", "dar gracias", "agradec*"] },
              ],
              modelo: "Porque la Biblia pide escudriñar nuestros caminos y volvernos a Jehová: revisar lo que hicimos es parte de la vida con Dios. Y Pablo y Bernabé contaron a la iglesia cuán grandes cosas había hecho Dios con ellos.",
            },
          },
          {
            apoyo: "Evaluar es aprender y también dar gracias",
            clave: {
              id: "pr-liderazgo-administracion-4-6-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice: Evaluar es perder el tiempo; mejor pasemos al próximo proyecto. ¿Qué le respondes con Lamentaciones 3:40 y Hechos 14:27?",
              ideas: [
                { id: "aprender", peso: 35, texto: "Evaluar es aprender de los aciertos y de los errores, y planear mejor la próxima vez.", formas: ["aprend*", "aciertos", "errores", "planear mejor", "mejorar"] },
                { id: "escudrinar", peso: 35, texto: "La Biblia pide escudriñar nuestros caminos y volvernos a Jehová.", formas: ["escudrin*", "examin*", "nuestros caminos", "volv* a jehova", "volv* a dios", "vida con dios"] },
                { id: "gracias", peso: 30, texto: "Contar lo que Dios hizo y dar gracias, como Pablo y Bernabé.", formas: ["gracias", "agradec*", "grandes cosas", "lo que dios hizo", "dios habia hecho", "contaron", "refirieron"] },
              ],
              errores: [
                { id: "perder", texto: "Evaluar no es perder el tiempo: es aprender y también dar gracias.", formas: ["perder el tiempo", "tiene razon"], anula: "aprender" },
              ],
              modelo: "Le respondo que evaluar es aprender de los aciertos y de los errores para planear mejor la próxima vez. La Biblia pide escudriñar nuestros caminos, y Pablo y Bernabé contaron cuán grandes cosas había hecho Dios: evaluar también es dar gracias.",
            },
          },
        ],
      },
    ],
  },
};
