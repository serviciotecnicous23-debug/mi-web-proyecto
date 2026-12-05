/**
 * Las prácticas de la materia `obra-social-3` (especialidad Obra social y misericordia). Hechas solo con lo que dice
 * cada lección (server/academia/contenido/obra-social-3.ts), con la guía de docs/academia-practicas.md.
 * «Proyectos comunitarios»: buscar el bien de la ciudad (Jeremías 29:7), conocer las necesidades y los recursos del
 * barrio, diseñar con la comunidad, los proyectos concretos con sus cuidados (la ley Bill Emerson y la Ley del Donante
 * de Buena Fe de Texas; con los niños, el reporte del abuso: toda persona de inmediato y los profesionales a más tardar
 * en 24 horas), los recursos y la sostenibilidad, y medir y celebrar el cambio. Las situaciones son de quien organiza
 * un proyecto de la iglesia para su comunidad; no repite «Planificación y proyectos ministeriales»
 * (liderazgo-administracion-4), que mira los proyectos del ministerio por dentro.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_OBRA_SOCIAL_3: PracticasMateria = {
  materia: "obra-social-3",
  mision: {
    titulo: "El proyecto del barrio: de la oración a la celebración",
    intro: "Tu iglesia te pidió coordinar su primer proyecto comunitario. Vas a recorrer todo el camino: orar por la ciudad y buscar su bien, conocer el barrio con sus necesidades y sus recursos, diseñar el proyecto con los vecinos, organizarlo con los cuidados que pide la ley, cuidar sus recursos para que dure y medir con honestidad lo que cambió. Repasa las seis lecciones para tener listo cada paso.",
    cierre: "Ya sabes llevar adelante un proyecto comunitario: procurar la paz de la ciudad y orar por ella, escuchar a los vecinos y ver los dones del barrio, planear con muchos consejeros, servir con los cuidados que pide la ley, cuidar lo que Dios provee y celebrar con humildad, porque el crecimiento lo da Dios.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Buscar el bien de la ciudad
    "obra-social-3-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le mandó Dios a su pueblo cuando vivía desterrado en Babilonia?", reverso: "Buscar la paz de esa ciudad y orar por ella.", apoyo: "Dios le mandó buscar la paz de esa ciudad y orar por ella" },
              { frente: "¿Qué es el shalom, la paz de la Biblia?", reverso: "El bienestar completo: con Dios, con los demás y en la vida diaria.", apoyo: "La paz de la Biblia, el shalom, es el bienestar completo: con Dios, con los demás y en la vida diaria" },
              { frente: "¿Con qué alumbra la iglesia a su barrio?", reverso: "Con buenas obras y con el evangelio.", apoyo: "La iglesia no se esconde de su barrio: lo alumbra con buenas obras y con el evangelio" },
              { frente: "¿Quién sale ganando cuando los creyentes viven con justicia y sirven?", reverso: "Todo el barrio.", apoyo: "Cuando los creyentes viven con justicia y sirven, todo el barrio sale ganando" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Por qué les convenía a los desterrados buscar la paz de Babilonia?", reverso: "Porque en la paz de la ciudad ellos también tendrían paz.", apoyo: "Dios mandó a su pueblo procurar la paz de la ciudad y orar por ella, porque en su paz tendrían paz" },
              { frente: "¿Dónde vive la iglesia de hoy?", reverso: "En un barrio y en una ciudad.", apoyo: "La iglesia de hoy también vive en un barrio y en una ciudad" },
              { frente: "¿Cuándo se ve la luz de la iglesia?", reverso: "Cuando trabaja por el bien de todos.", apoyo: "su luz se ve cuando trabaja por el bien de todos" },
              { frente: "¿Qué es un proyecto comunitario, según la lección?", reverso: "Una manera ordenada de buscar el bien del barrio.", apoyo: "Un proyecto comunitario es una manera ordenada de hacerlo" },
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
            consigna: "Dios escribió a los desterrados en Babilonia. ¿Qué les mandó hacer por esa ciudad? Toca las palabras que lo dicen.",
            texto: "[[procurad la paz de la ciudad]] a la cual os hice transportar, y [[rogad por ella]] a Jehová",
            apoyo: "Dios mandó a su pueblo procurar la paz de la ciudad y orar por ella",
            ref: "Jeremías 29:7",
            explica: "Dios les mandó procurar la paz de la ciudad adonde los había llevado y rogar por ella a Jehová, aunque estaban lejos de su tierra.",
          },
          {
            consigna: "¿Por qué les convenía a los desterrados buscar el bien de Babilonia? Toca las palabras que dan la razón.",
            texto: "rogad por ella a Jehová; porque [[en su paz tendréis vosotros paz]]",
            apoyo: "porque en su paz tendrían paz",
            ref: "Jeremías 29:7",
            explica: "El mismo versículo da la razón: en la paz de la ciudad, ellos también tendrían paz.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una actividad suelta o un proyecto comunitario? Lleva cada frase a su grupo.",
            grupos: ["Actividad suelta", "Proyecto comunitario"],
            frases: [
              { texto: "Repartir comida un sábado", grupo: 0 },
              { texto: "Un líder lo decide todo, sin escuchar a los vecinos", grupo: 0 },
              { texto: "No se mide lo que cambió", grupo: 0 },
              { texto: "Una despensa cada mes, con familias inscritas", grupo: 1 },
              { texto: "Se diseña escuchando a los vecinos", grupo: 1 },
              { texto: "Se evalúa qué cambió y se mejora", grupo: 1 },
              { texto: "Tiene propósito, tiempo y responsables", grupo: 1 },
            ],
            apoyo: "Actividad suelta: repartir comida un sábado. Proyecto: una despensa cada mes, con familias inscritas y un camino hacia el trabajo",
            ref: "Jeremías 29:7",
            explica: "La actividad suelta se hace una vez, la decide un líder y no se mide. El proyecto tiene propósito, tiempo y responsables, se diseña escuchando a los vecinos y se evalúa qué cambió.",
          },
          {
            consigna: "¿Así es un proyecto comunitario o así no lo es? Lleva cada frase a su grupo.",
            grupos: ["Así es un proyecto comunitario", "Así no es un proyecto comunitario"],
            frases: [
              { texto: "Responde a una necesidad que los vecinos reconocen", grupo: 0 },
              { texto: "Los vecinos opinan, deciden y participan", grupo: 0 },
              { texto: "Usa los recursos del barrio y de la iglesia", grupo: 0 },
              { texto: "Se sostiene en el tiempo", grupo: 0 },
              { texto: "Se hace para los vecinos, sin preguntarles nada", grupo: 1 },
              { texto: "Depende solo del dinero que viene de afuera", grupo: 1 },
              { texto: "Se abandona a los pocos meses", grupo: 1 },
              { texto: "Nadie mide lo que cambia", grupo: 1 },
            ],
            apoyo: "Se hace con la comunidad y no solo para ella: los vecinos opinan, deciden y participan",
            explica: "Un proyecto comunitario responde a una necesidad real, se hace con la comunidad, usa los recursos del barrio y de la iglesia, se mide y se sostiene en el tiempo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre qué es un proyecto comunitario: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Un proyecto comunitario tiene un propósito claro, un tiempo, responsables y una manera de medir lo que cambia.", verdad: true, explica: "Así lo describe la lección: propósito, tiempo, responsables y una manera de medir lo que cambia.", apoyo: "Tiene un propósito claro, un tiempo, responsables y una manera de medir lo que cambia" },
              { texto: "Un proyecto comunitario ayuda solo a las familias que aceptan ir a la iglesia.", verdad: false, explica: "Busca el bien de todos, sin importar su religión, y ofrece el evangelio con respeto, sin condicionar la ayuda.", apoyo: "Busca el bien de todos, sin importar su religión, y ofrece el evangelio con respeto, sin condicionar la ayuda" },
              { texto: "Un proyecto comunitario ofrece el evangelio con respeto, sin condicionar la ayuda.", verdad: true, explica: "Busca el bien de todos, sin importar su religión, y ofrece el evangelio sin poner la ayuda como condición.", apoyo: "ofrece el evangelio con respeto, sin condicionar la ayuda" },
            ],
          },
          {
            consigna: "Sobre el proyecto comunitario y la actividad suelta: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Un proyecto comunitario lo diseñan los líderes de la iglesia sin preguntar a los vecinos.", verdad: false, explica: "Se hace con la comunidad y no solo para ella: los vecinos opinan, deciden y participan.", apoyo: "Se hace con la comunidad y no solo para ella: los vecinos opinan, deciden y participan" },
              { texto: "Un proyecto comunitario responde a una necesidad que la comunidad misma reconoce.", verdad: true, explica: "Responde a una necesidad real del barrio, que la comunidad misma reconoce.", apoyo: "Responde a una necesidad real del barrio, que la comunidad misma reconoce" },
              { texto: "Muchas actividades sueltas alumbran más que un solo proyecto sostenido.", verdad: false, explica: "Es al revés: un solo proyecto sostenido, hecho con los vecinos, alumbra más que muchas actividades sueltas que se olvidan.", apoyo: "Un solo proyecto sostenido, hecho con los vecinos, alumbra más que muchas actividades sueltas que se olvidan" },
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
            apoyo: "Paso 5, escoger una sola necesidad para empezar, la que la iglesia puede atender bien",
            ref: "Jeremías 29:7",
            situacion: "Coordinas el nuevo equipo comunitario de tu iglesia. En el barrio hay muchas familias recién llegadas, y la iglesia quiere hacer algo por ellas, pero no sabe por dónde empezar.",
            escenas: [
              {
                id: "e1",
                narra: "En la primera reunión, todos quieren empezar ya.",
                pregunta: "¿Qué hacen primero?",
                opciones: [
                  { texto: "Orar por la ciudad y reunir un equipo con hermanos del barrio.", valor: 2, explica: "Así empieza el ejemplo de la lección: orar por la ciudad con Jeremías 29:7 y reunir un equipo pequeño con hermanos que viven en el barrio.", siguiente: "e2" },
                  { texto: "Comprar comida y repartirla el sábado, para hacer algo cuanto antes.", valor: 0, explica: "Repartir comida un sábado es una actividad suelta: un proyecto empieza orando por la ciudad y escuchando al barrio.", siguiente: "e1b" },
                  { texto: "Orar por la ciudad y empezar enseguida, sin formar ningún equipo.", valor: 1, explica: "Orar por la ciudad es el primer paso; después se reúne un equipo pequeño con hermanos que viven en el barrio.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Reparten la comida, y a la semana siguiente nadie sabe qué hacer después.",
                pregunta: "¿Qué hacen ahora?",
                opciones: [
                  { texto: "Orar por la ciudad y salir a escuchar a los vecinos.", valor: 2, explica: "Un proyecto responde a una necesidad real del barrio, que la comunidad misma reconoce: se empieza orando y escuchando.", siguiente: "e2" },
                  { texto: "Repetir el reparto cada sábado, aunque nadie sepa si ayuda en algo.", valor: 0, explica: "Repetir una actividad suelta no la vuelve proyecto: un proyecto se diseña escuchando a los vecinos y se evalúa qué cambió.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El equipo sale a conversar con vecinos, maestros de la escuela y dueños de negocios.",
                pregunta: "¿Qué les preguntan?",
                opciones: [
                  { texto: "Qué les preocupa y qué sueñan para el barrio.", valor: 2, explica: "Así lo hace el ejemplo: preguntar qué les preocupa y qué sueñan para el barrio." },
                  { texto: "Qué opinan del proyecto que el equipo ya decidió.", valor: 1, explica: "Su opinión ayuda, pero primero se pregunta qué les preocupa y qué sueñan, antes de decidir el proyecto." },
                  { texto: "Si vendrán al culto, y solo a ellos se les ayudará.", valor: 0, explica: "Un proyecto busca el bien de todos, sin importar su religión, y no condiciona la ayuda." },
                ],
              },
              {
                id: "e3",
                narra: "Al juntar lo que oyeron, se repiten el inglés, las tareas de los niños y el trabajo.",
                pregunta: "¿Qué hacen con esa lista?",
                opciones: [
                  { texto: "Escoger una sola necesidad, la que pueden atender bien.", valor: 2, explica: "Paso 5: escoger una sola necesidad para empezar, la que la iglesia puede atender bien. Empieza pequeño y hazlo bien." },
                  { texto: "Escoger la que más se repite, sin ver si la pueden atender.", valor: 1, explica: "Escoger una sola está bien, pero se escoge la que la iglesia puede atender bien." },
                  { texto: "Empezar tres proyectos a la vez, para atender todo lo que oyeron.", valor: 0, explica: "Un solo proyecto sostenido, hecho con los vecinos, alumbra más que muchas actividades sueltas que se olvidan." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 3, salir a conversar con vecinos, maestros de la escuela y dueños de negocios: qué les preocupa y qué sueñan para el barrio",
            ref: "Jeremías 29:7",
            situacion: "Eres parte del equipo comunitario de tu iglesia, que está a dos cuadras de una escuela. El pastor les pide un proyecto para el barrio.",
            escenas: [
              {
                id: "e1",
                narra: "Un hermano propone: Hagamos lo mismo que hizo otra iglesia en su ciudad; a ellos les fue muy bien.",
                pregunta: "¿Qué respondes?",
                opciones: [
                  { texto: "Que primero escuchen a los vecinos de este barrio.", valor: 2, explica: "Un proyecto responde a una necesidad real del barrio, que la comunidad misma reconoce." },
                  { texto: "Que sí: si funcionó allá, va a funcionar igual en este barrio.", valor: 0, explica: "Un proyecto responde a una necesidad real de este barrio, que la comunidad misma reconoce: se diseña escuchando a los vecinos." },
                  { texto: "Que lo copien, pero que después pregunten a los vecinos si les gustó.", valor: 1, explica: "Preguntar después ayuda, pero el proyecto se diseña escuchando a los vecinos desde el principio." },
                ],
              },
              {
                id: "e2",
                narra: "Deciden salir a conversar con la gente del barrio.",
                pregunta: "¿Con quiénes conversan?",
                opciones: [
                  { texto: "Con vecinos, maestros de la escuela y dueños de negocios.", valor: 2, explica: "Paso 3: salir a conversar con vecinos, maestros de la escuela y dueños de negocios." },
                  { texto: "Solo con los hermanos de la iglesia, que ya conocen el barrio.", valor: 1, explica: "Los hermanos que viven en el barrio forman el equipo, pero la necesidad se descubre conversando también con vecinos, maestros y dueños de negocios." },
                  { texto: "Con nadie: el pastor ya sabe lo que el barrio necesita.", valor: 0, explica: "Actividad suelta: la decide un líder. Proyecto: se diseña escuchando a los vecinos." },
                ],
              },
              {
                id: "e3",
                narra: "Al juntar lo que oyeron, lo que más se repite son las tareas de los niños, y en la iglesia hay hermanos que enseñan.",
                pregunta: "¿Qué deciden?",
                opciones: [
                  { texto: "Empezar solo con las tareas de los niños, y hacerlo bien.", valor: 2, explica: "Se escoge una sola necesidad para empezar, la que la iglesia puede atender bien: empieza pequeño y hazlo bien." },
                  { texto: "Atender a la vez todas las necesidades que oyeron en el barrio.", valor: 0, explica: "Un solo proyecto sostenido alumbra más que muchas actividades sueltas que se olvidan." },
                  { texto: "Empezar con las tareas y, al mes siguiente, abrir otros dos proyectos.", valor: 1, explica: "Empezar con las tareas está bien, pero empieza pequeño y hazlo bien: un solo proyecto sostenido alumbra más." },
                ],
              },
              {
                id: "e4",
                narra: "Ya escogieron la necesidad con la que van a empezar.",
                pregunta: "¿Cuál es el paso siguiente?",
                opciones: [
                  { texto: "Invitar a los vecinos a diseñarlo juntos.", valor: 2, explica: "Paso 6: invitar a los vecinos a diseñar juntos el proyecto en una reunión." },
                  { texto: "Diseñarlo el equipo solo y anunciarlo después en el barrio.", valor: 0, explica: "Se hace con la comunidad y no solo para ella: los vecinos opinan, deciden y participan." },
                  { texto: "Diseñarlo el equipo y pedirle su opinión a un solo vecino.", valor: 1, explica: "Escuchar a un vecino ayuda, pero el ejemplo invita a los vecinos a diseñar juntos el proyecto." },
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
            apoyo: "Dios mandó a su pueblo procurar la paz de la ciudad y orar por ella, porque en su paz tendrían paz (Jeremías 29:7)",
            ref: "Jeremías 29:7",
            clave: {
              id: "pr-obra-social-3-1-a6-1",
              tipo: "corta",
              pregunta: "Según Jeremías 29:7, ¿qué mandó Dios a su pueblo en Babilonia, y por qué eso lleva a la iglesia a buscar el bien de su ciudad?",
              ideas: [
                { id: "mandato", peso: 50, texto: "Dios mandó a su pueblo procurar la paz de la ciudad y orar por ella.", formas: ["procur* (la|el) (paz|bien)", "(busca*|busqu*) la paz", "paz de (la|esa|su|nuestra) ciudad", "paz de babilonia", "(orar|ore|oren|oramos|orando|orara|oraran|rogar|rogad|rogaran|rueguen|rogando|interceder|intercedan) por (ella|ciudad|babilonia)", "(orar|ore|oren|orara|oraran|rogar|rogaran|rueguen) a (dios|jehova)"] },
                { id: "razon", peso: 50, texto: "Porque en la paz de la ciudad, ellos también tendrían paz.", formas: ["en su paz", "tendr* (paz|bienestar)", "(ellos|nosotros|iglesia) tambien (tendr*|tiene*|esta*|vivi*|gana*)", "paz para (ellos|nosotros|todos|iglesia)", "(bien|paz|bienestar) de (ellos|nosotros|iglesia)", "(si|cuando) la ciudad (tiene|esta|estaba|vive|va|iba) (paz|bien)", "(les|nos) (iria|va|ira|iba) bien"] },
              ],
              modelo: "Dios mandó a su pueblo en Babilonia procurar la paz de la ciudad y orar por ella, porque en su paz ellos también tendrían paz. Por eso la iglesia busca el bien de su ciudad.",
            },
          },
          {
            apoyo: "La iglesia es la luz del mundo (Mateo 5:14), y en el bien de los justos la ciudad se alegra (Proverbios 11:10)",
            ref: "Jeremías 29:7",
            clave: {
              id: "pr-obra-social-3-1-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice que la iglesia solo debe ocuparse de sus miembros, no del barrio. ¿Qué le respondes con Jeremías 29:7 y Mateo 5:14?",
              ideas: [
                { id: "mandato", peso: 50, texto: "Dios mandó a su pueblo procurar la paz de la ciudad y orar por ella, aun lejos de su tierra.", formas: ["procur* (la|el) (paz|bien)", "(busca*|busqu*) (la|el) (paz|bien)", "paz de (la|esa|su|nuestra) (ciudad|babilonia)", "paz de babilonia", "bien de (la|su|nuestra) ciudad", "(orar|ore|oren|oramos|orando|orara|oraran|rogar|rogad|rogaran|rueguen|rogando|interceder|intercedan) por (ella|ciudad|babilonia|barrio)"] },
                { id: "luz", peso: 50, texto: "La iglesia es la luz del mundo: no se esconde de su barrio, lo alumbra con buenas obras y con el evangelio.", formas: ["luz del mundo", "(somos|es|son|ser) (la|una) luz", "somos luz", "alumbr*", "ilumin*", "no se esconde", "no (esconder*|escondernos|esconderse)", "ciudad asentada", "buenas obras"] },
              ],
              errores: [
                { id: "esconderse", texto: "La iglesia no se esconde de su barrio: lo alumbra con buenas obras y con el evangelio.", formas: ["(esconderse|escondernos|encerrarse|encerrarnos|aislarse|aislarnos)", "lejos del barrio", "(quedarse|quedarnos) (dentro|adentro)"], anula: "luz" },
              ],
              modelo: "Le respondo que Dios mandó a su pueblo procurar la paz de la ciudad y orar por ella, aun lejos de su tierra. Y Jesús dijo que somos la luz del mundo: la iglesia no se esconde, alumbra su barrio con buenas obras y con el evangelio.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Conocer la comunidad: recursos y necesidades
    "obra-social-3-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hizo Nehemías antes de reconstruir el muro?", reverso: "Salió de noche a ver cómo estaba.", apoyo: "Antes de reconstruir el muro, Nehemías salió de noche a ver cómo estaba" },
              { frente: "¿Qué hizo Jesús antes de alimentar a la multitud?", reverso: "Preguntó qué había.", apoyo: "Y antes de alimentar a la multitud, Jesús preguntó qué había" },
              { frente: "¿Qué es conocer bien la comunidad?", reverso: "Ver sus necesidades y también todo lo bueno que ya tiene.", apoyo: "Conocer bien la comunidad es ver sus necesidades y también todo lo bueno que ya tiene" },
              { frente: "¿Quién descubre lo que los vecinos saben de su propia realidad?", reverso: "El que escucha con paciencia.", apoyo: "Los vecinos saben mucho de su propia realidad, y el que escucha con paciencia lo descubre" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿En qué orden actuó Nehemías?", reverso: "Primero miró con sus propios ojos, y después habló con el pueblo.", apoyo: "Primero miró con sus propios ojos, y después habló con el pueblo" },
              { frente: "¿Con qué empezó Jesús a alimentar a todos?", reverso: "Con lo que había: los cinco panes y los dos peces de un muchacho.", apoyo: "Parecía poco, pero Jesús empezó con lo que había, dio gracias y alimentó a todos" },
              { frente: "¿Qué enseñaron Kretzmann y McKnight?", reverso: "A desarrollar la comunidad a partir de sus recursos.", apoyo: "Kretzmann y McKnight llamaron a esto desarrollar la comunidad a partir de sus recursos" },
              { frente: "¿Qué le devuelves a un vecino cuando le preguntas qué sabe hacer?", reverso: "La dignidad de ser parte de la solución.", apoyo: "Cuando le preguntas a un vecino qué sabe hacer, le devuelves la dignidad de ser parte de la solución y no solo alguien que necesita" },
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
            consigna: "Completa lo que hizo Nehemías antes de actuar.",
            texto: "Nehemías subió de [[noche]] y observó el muro: primero miró con sus propios [[ojos]], y después habló con el [[pueblo]].",
            distractores: ["mañana", "manos", "alcalde"],
            errores: {
              "mañana": "Nehemías cuenta que subió de noche por el torrente.",
              manos: "Nehemías miró con sus propios ojos antes de actuar.",
              alcalde: "Después de mirar, Nehemías habló con el pueblo.",
            },
            apoyo: "Primero miró con sus propios ojos, y después habló con el pueblo",
            ref: "Nehemías 2:15",
            explica: "Nehemías subió de noche por el torrente y observó el muro: primero miró con sus propios ojos y después habló con el pueblo. Se conoce la realidad antes de actuar.",
          },
          {
            consigna: "Completa lo que hizo Jesús antes de alimentar a la multitud.",
            texto: "Antes de alimentar a la multitud, Jesús [[preguntó]] qué había, y con los cinco [[panes]] de un [[muchacho]] alimentó a todos.",
            distractores: ["calculó", "monedas", "discípulo"],
            errores: {
              "calculó": "Jesús preguntó qué había y empezó con lo que había.",
              monedas: "El muchacho tenía cinco panes de cebada y dos pececillos.",
              "discípulo": "Andrés dijo: «Aquí está un muchacho, que tiene cinco panes de cebada y dos pececillos».",
            },
            apoyo: "Parecía poco, pero Jesús empezó con lo que había, dio gracias y alimentó a todos",
            ref: "Juan 6:9",
            explica: "Jesús preguntó qué había y empezó con lo que había: los cinco panes y los dos peces de un muchacho. Parecía poco, pero alimentó a todos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada recurso del barrio con un ejemplo.",
            pares: [
              ["Las personas", "Una vecina que cocina y un señor que repara carros"],
              ["Las asociaciones", "Las ligas deportivas y los comités de vecinos"],
              ["Las instituciones", "La escuela, la biblioteca y la clínica"],
              ["Los lugares", "El salón de la iglesia o un patio"],
              ["La economía del barrio", "Los negocios, los oficios y los mercados"],
            ],
            apoyo: "Conocer la comunidad es ver sus necesidades y también sus recursos: las personas y sus dones, las asociaciones, las instituciones, los lugares y la economía del barrio",
            ref: "Juan 6:9",
            explica: "El mapa de los recursos tiene cinco partes: las personas y lo que saben hacer, las asociaciones, las instituciones, los lugares y la economía del barrio.",
          },
          {
            consigna: "Une cada recurso del barrio con otro ejemplo que da la lección.",
            pares: [
              ["Las personas", "Un joven que sabe de computadoras"],
              ["Las asociaciones", "Otras iglesias del barrio"],
              ["Las instituciones", "Las oficinas de la ciudad"],
              ["Los lugares", "Un patio donde reunirse"],
              ["La economía del barrio", "Los mercados y los oficios"],
            ],
            apoyo: "Las asociaciones: los grupos que ya existen, como las ligas deportivas, los comités de vecinos y otras iglesias",
            explica: "Un joven que sabe de computadoras es una persona con un don; otras iglesias son asociaciones; las oficinas de la ciudad, instituciones; un patio, un lugar; y los mercados y los oficios, la economía del barrio.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena cómo el equipo conoce el barrio antes de escoger un proyecto, del primer paso al último.",
            pasos: [
              "Caminar el barrio a distintas horas y anotar lo que se ve",
              "Conversar con veinte vecinos con tres preguntas",
              "Juntar lo que se oyó y ver qué necesidades y dones se repiten",
              "Dibujar el mapa con las necesidades y los recursos",
              "Compartir el mapa con los vecinos",
            ],
            apoyo: "Paso 5, dibujar el mapa con las necesidades y los recursos, y compartirlo con los vecinos",
            ref: "Nehemías 2:15",
            explica: "Primero se camina el barrio, como Nehemías; después se conversa con los vecinos y se junta lo que se oyó; y al final se dibuja el mapa y se comparte con ellos.",
          },
          {
            consigna: "El equipo sigue el orden de Nehemías: primero mirar y después hablar. Ordena estos pasos, del primero al último.",
            pasos: [
              "Mirar el barrio con los propios ojos",
              "Preguntar a cada vecino qué le gusta, qué le preocupa y qué sabe hacer",
              "Ver qué necesidades y qué dones se repiten",
              "Mostrar a los vecinos el mapa de las necesidades y los recursos",
            ],
            apoyo: "Primero miró con sus propios ojos, y después habló con el pueblo",
            ref: "Nehemías 2:15",
            explica: "Como Nehemías, primero se mira con los propios ojos y después se habla con la gente; luego se ve qué se repite y se comparte el mapa con los vecinos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una vecina que conociste al caminar el barrio te dice: Yo no tengo nada que dar; solo sé cocinar.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que cocinar es un don que puede ayudar a otros en el barrio.", bien: true, explica: "Lo que saben hacer los vecinos, como cocinar, enseñar, reparar o cuidar niños, es un recurso del barrio." },
              { texto: "Que no se preocupe, que la iglesia le va a llevar todo lo que necesite.", explica: "Así solo se ve su necesidad: los vecinos se vuelven parte de la solución cuando se ven también sus dones." },
              { texto: "Que está bien, y pasas a otra casa a buscar a alguien que sepa algo más.", explica: "Cocinar es uno de los dones del mapa de los recursos: lo que saben hacer los vecinos." },
              { texto: "Que mejor te cuente qué le falta, porque eso es lo que vas a anotar.", explica: "Se anotan las necesidades y también los recursos: qué le gusta del barrio, qué le preocupa y qué sabe hacer." },
            ],
            apoyo: "Las personas: lo que saben hacer los vecinos, como cocinar, enseñar, reparar o cuidar niños",
            ref: "Proverbios 20:5",
            explica: "Escuchar ya es una forma de servir. Cuando le preguntas a un vecino qué sabe hacer, le devuelves la dignidad de ser parte de la solución.",
          },
          {
            caso: "Un hermano del equipo te dice: Para conocer el barrio, con preguntarles a los vecinos qué les falta ya basta.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que también les pregunte qué les gusta del barrio y qué saben hacer.", bien: true, explica: "El ejemplo conversa con veinte vecinos con tres preguntas: qué le gusta del barrio, qué le preocupa y qué sabe hacer." },
              { texto: "Que tiene razón: los vecinos solo saben decir lo que les hace falta.", explica: "Los vecinos saben mucho de su propia realidad, y el que escucha con paciencia lo descubre." },
              { texto: "Que no pregunte nada, porque con caminar el barrio ya se ve todo lo que hay.", explica: "Caminar el barrio es el primer paso, pero después se conversa con los vecinos." },
              { texto: "Que solo hable con los líderes del barrio, que saben más que los demás.", explica: "Se conversa con los vecinos: lo que sabe hacer cada uno es parte de los recursos del barrio." },
            ],
            apoyo: "Paso 3, conversar con veinte vecinos con tres preguntas: qué le gusta del barrio, qué le preocupa y qué sabe hacer",
            ref: "Proverbios 20:5",
            explica: "Para conocer el barrio se pregunta qué les gusta, qué les preocupa y qué saben hacer: así se ven las necesidades y también los dones.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Kretzmann y McKnight enseñaron a desarrollar la comunidad a partir de lo que tiene, escuchando a los vecinos, que así se vuelven parte de la solución",
            ref: "Juan 6:9",
            clave: {
              id: "pr-obra-social-3-2-a6-1",
              tipo: "corta",
              pregunta: "¿Por qué se hace el mapa de los recursos del barrio, y no solo el de sus necesidades?",
              ideas: [
                { id: "tiene", peso: 50, texto: "Para empezar por lo que el barrio tiene, y no solo por lo que le falta, como enseñaron Kretzmann y McKnight.", formas: ["lo que (tiene|tienen)", "lo que ya (hay|tiene|tienen)", "lo que hay en", "a partir de (sus|los|lo) (recursos|que)", "(sus|los) dones", "lo bueno que (ya|tiene|hay)", "kretzmann", "mcknight", "(personas|vecinos) con dones", "(empezar|empieza|empezamos|empezando|comenzar|comienza) (por|con) (lo|los|sus)"] },
                { id: "solucion", peso: 50, texto: "Así los vecinos se vuelven parte de la solución, y el proyecto se sostiene con la comunidad.", formas: ["parte de la solucion", "(vuelven|son|sean|forman|hacen|ser) parte", "sostien*", "sosten*", "con la comunidad", "(vecinos|comunidad) (participan|ayudan|aportan|colaboran)", "no (esperan|espera|esperen) que (alguien|otros)"] },
              ],
              modelo: "Porque así se empieza por lo que el barrio tiene y no solo por lo que le falta, como enseñaron Kretzmann y McKnight. Los vecinos se vuelven parte de la solución, y el proyecto se sostiene con la comunidad.",
            },
          },
          {
            apoyo: "Conocer bien la comunidad es ver sus necesidades y también todo lo bueno que ya tiene",
            ref: "Juan 6:9",
            clave: {
              id: "pr-obra-social-3-2-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice que el barrio de la iglesia es tan pobre que no tiene nada que aportar. ¿Qué le respondes?",
              ideas: [
                { id: "recursos", peso: 50, texto: "Que el barrio también tiene recursos: personas con dones, asociaciones, instituciones, lugares y negocios.", formas: ["recursos", "dones", "(sabe|saben|sepa|sepan) (hacer|cocinar|ensenar|reparar|cuidar)", "asociacion*", "institucion*", "(escuela|escuelas|biblioteca|bibliotecas|clinica|clinicas|parque|parques)", "negocios", "lugares", "lo bueno que (ya|tiene|hay)"] },
                { id: "solucion", peso: 50, texto: "Que, al ver también sus recursos, los vecinos se vuelven parte de la solución.", formas: ["parte de la solucion", "(vuelven|son|sean|forman|hacen|ser) parte", "(vecinos|comunidad) (participan|ayudan|aportan|colaboran|pueden)", "con la comunidad", "sosten*", "dignidad"] },
              ],
              modelo: "Le respondo que el barrio también tiene recursos: personas con dones, asociaciones, instituciones, lugares y negocios. Si los vemos, los vecinos se vuelven parte de la solución y no solo alguien que necesita.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Diseñar un proyecto con la comunidad
    "obra-social-3-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le pasa a un proyecto pensado por una sola persona?", reverso: "Se frustra; uno pensado con muchos se afirma.", apoyo: "Un proyecto pensado por una sola persona se frustra; uno pensado con muchos se afirma" },
              { frente: "En tiempos de Nehemías, ¿dónde trabajó cada uno en el muro?", reverso: "Enfrente de su casa, en lo que tenía cerca.", apoyo: "Cada uno trabajó en lo que tenía cerca, y entre todos terminaron la obra" },
              { frente: "¿Por qué el muro avanzó hasta la mitad de su altura?", reverso: "Porque el pueblo tuvo ánimo para trabajar.", apoyo: "El muro avanzó hasta la mitad de su altura «porque el pueblo tuvo ánimo para trabajar»" },
              { frente: "¿Cómo se diseña un buen proyecto comunitario?", reverso: "Con los vecinos, con una meta clara y con el trabajo repartido.", apoyo: "Un buen proyecto comunitario se diseña así: con los vecinos, con una meta clara y con el trabajo repartido" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Proverbios 15:22, ¿dónde se afirman los pensamientos?", reverso: "En la multitud de consejeros.", apoyo: "En la multitud de consejeros los pensamientos se afirman" },
              { frente: "¿Qué restauraron los sacerdotes en tiempos de Nehemías?", reverso: "El muro, cada uno enfrente de su casa.", apoyo: "Los sacerdotes restauraron el muro, «cada uno enfrente de su casa»" },
              { frente: "¿Qué se decide en el último paso del diseño de un proyecto?", reverso: "Cómo medir: qué se contará y cómo se sabrá lo que cambió.", apoyo: "Acordar qué se contará y cómo se sabrá lo que cambió" },
              { frente: "¿Cuándo trabaja la gente con ánimo en un proyecto?", reverso: "Cuando siente el proyecto como suyo.", apoyo: "Cuando la gente siente el proyecto como suyo, trabaja con ánimo" },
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
            consigna: "Según Proverbios 15:22, ¿dónde se afirman los pensamientos? Toca las palabras que lo dicen.",
            texto: "Los pensamientos son frustrados donde no hay consejo; Mas [[en la multitud de consejeros]] se afirman",
            apoyo: "Un proyecto pensado por una sola persona se frustra; uno pensado con muchos se afirma",
            ref: "Proverbios 15:22",
            explica: "Los pensamientos se afirman en la multitud de consejeros: un proyecto pensado con muchos se afirma.",
          },
          {
            consigna: "Según Proverbios 15:22, ¿dónde se frustran los pensamientos? Toca las palabras que lo dicen.",
            texto: "Los pensamientos son frustrados [[donde no hay consejo]]; Mas en la multitud de consejeros se afirman",
            apoyo: "En la multitud de consejeros los pensamientos se afirman",
            ref: "Proverbios 15:22",
            explica: "Los pensamientos se frustran donde no hay consejo: por eso un proyecto no lo piensa una sola persona, sino muchos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada parte del proyecto con lo que dice en la tutoría del barrio.",
            pares: [
              ["El propósito", "Que los niños mejoren en lectura y en matemáticas"],
              ["Las actividades", "Tutoría dos tardes por semana, con merienda"],
              ["Los recursos", "Maestros jubilados, jóvenes voluntarios y libros"],
              ["Los responsables", "Quién coordina, quién enseña y quién lleva las cuentas"],
              ["Los resultados", "La asistencia, las notas y lo que digan los padres"],
            ],
            apoyo: "Un proyecto se diseña con la comunidad: el propósito, las personas, las actividades, los recursos, los responsables y los resultados",
            ref: "Proverbios 15:22",
            explica: "En la tutoría, el propósito es que los niños mejoren en lectura y en matemáticas; las actividades, la tutoría dos tardes por semana; los recursos, los maestros, los voluntarios y los libros; los responsables, quién coordina, enseña y lleva las cuentas; y los resultados se miden con la asistencia, las notas y lo que dicen los padres y los maestros.",
          },
          {
            consigna: "Une cada parte de un proyecto con la pregunta que responde.",
            pares: [
              ["El propósito", "¿Qué cambio queremos ver?"],
              ["Las personas", "¿A quiénes sirve y cómo se inscriben?"],
              ["Las actividades", "¿Qué se hará, cuándo y dónde?"],
              ["Los recursos", "¿Qué voluntarios, lugar, materiales y dinero hacen falta?"],
              ["Los responsables", "¿Quién coordina, quién enseña y quién lleva las cuentas?"],
            ],
            apoyo: "El propósito: qué cambio queremos ver, como que los niños del barrio mejoren en la escuela",
            explica: "El propósito dice qué cambio queremos ver; las personas, a quiénes sirve; las actividades, qué se hará, cuándo y dónde; los recursos, lo que hace falta; y los responsables, quién hace cada cosa.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es lo que hacemos o lo que cambia? Lleva cada frase a su grupo.",
            grupos: ["Lo que hacemos", "Lo que cambia"],
            frases: [
              { texto: "Repartimos 200 despensas", grupo: 0 },
              { texto: "Dimos 30 clases de inglés", grupo: 0 },
              { texto: "Abrimos la tutoría", grupo: 0 },
              { texto: "15 familias consiguieron trabajo", grupo: 1 },
              { texto: "Los padres ya hablan con los maestros de sus hijos", grupo: 1 },
              { texto: "Los niños pasan de grado y leen mejor", grupo: 1 },
            ],
            apoyo: "Y se distingue lo que hacemos, como las despensas que repartimos, de lo que cambia en la vida de las personas",
            explica: "Lo que hacemos son las despensas, las clases y la tutoría; lo que cambia es la vida de las personas: el trabajo de las familias, los padres que hablan con los maestros y los niños que leen mejor.",
          },
          {
            consigna: "¿Cuenta lo que hicimos o lo que cambió en las personas? Lleva cada frase a su grupo.",
            grupos: ["Lo que hicimos", "Lo que cambió en las personas"],
            frases: [
              { texto: "Dimos 40 tardes de tutoría", grupo: 0 },
              { texto: "Inscribimos a 25 niños en la tutoría", grupo: 0 },
              { texto: "Repartimos libros de la biblioteca", grupo: 0 },
              { texto: "Los niños mejoraron sus notas", grupo: 1 },
              { texto: "Los niños tienen más confianza", grupo: 1 },
              { texto: "Las familias ya no necesitan la despensa", grupo: 1 },
            ],
            apoyo: "Los resultados: lo que hacemos, como 40 tardes de tutoría, y lo que cambia, como las notas y la confianza de los niños",
            explica: "Las tardes de tutoría, los niños inscritos y los libros repartidos son lo que hicimos; las notas, la confianza de los niños y las familias que ya no necesitan la despensa son lo que cambió.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Los vecinos dijeron que su mayor preocupación es que los niños se quedan solos por la tarde y van mal en la escuela",
            ref: "Proverbios 15:22",
            titulo: "La tutoría que pidieron los vecinos",
            relato: [
              "Coordinas el equipo comunitario de tu iglesia. Al conversar con el barrio, los vecinos dijeron que su mayor preocupación es que los niños se quedan solos por la tarde y van mal en la escuela.",
              "El equipo quiere responder con una tutoría en el salón de la iglesia, y te toca guiar el diseño del proyecto.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezas el diseño del proyecto?",
                opciones: [
                  { texto: "Invito a padres, maestros y hermanos a una reunión para pensar juntos.", bien: true, explica: "Es el primer paso del ejemplo: en la multitud de consejeros los pensamientos se afirman." },
                  { texto: "Escribo yo solo el plan esta semana, para no perder tiempo en reuniones.", explica: "Un proyecto pensado por una sola persona se frustra; uno pensado con muchos se afirma." },
                  { texto: "Copio el plan de otra iglesia y se lo anuncio a los padres el domingo.", explica: "Un buen proyecto comunitario se diseña con los vecinos, con una meta clara y con el trabajo repartido." },
                ],
                apoyo: "Paso 1, invitar a padres, maestros y hermanos a una reunión para pensar juntos",
                explica: "El proyecto se diseña con la comunidad: cuando la gente siente el proyecto como suyo, trabaja con ánimo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cuál es un buen propósito para el proyecto?",
                opciones: [
                  { texto: "Que los niños mejoren en lectura y en matemáticas este año.", bien: true, explica: "El propósito dice qué cambio queremos ver, para quiénes y en cuánto tiempo." },
                  { texto: "Dar tutoría dos tardes por semana en el salón de la iglesia, con merienda.", explica: "Eso es una actividad: lo que se hará, cuándo y dónde. El propósito es el cambio que queremos ver." },
                  { texto: "Conseguir maestros jubilados, jóvenes voluntarios y libros de la biblioteca.", explica: "Eso son los recursos. El propósito es el cambio que queremos ver en los niños." },
                ],
                apoyo: "Escribir qué cambio se quiere ver, para quiénes y en cuánto tiempo",
                explica: "El propósito no es lo que haremos, sino el cambio que queremos ver: que los niños mejoren en lectura y en matemáticas este año.",
              },
              {
                tipo: "situacion",
                pregunta: "Los voluntarios estarán con niños. ¿Qué cuidados acuerdan?",
                opciones: [
                  { texto: "Voluntarios revisados y capacitados, siempre dos adultos, el permiso de los padres y el reporte de cualquier sospecha de abuso.", bien: true, explica: "Son los cuidados especiales que piden los proyectos con niños." },
                  { texto: "Cualquier hermano que quiera ayudar, aunque a veces se quede solo con un niño, y el permiso de los padres solo si ellos lo piden.", explica: "Con los niños hacen falta voluntarios revisados y capacitados, siempre dos adultos y el permiso de los padres." },
                  { texto: "Voluntarios de buena voluntad, el permiso de los padres aunque sea de palabra, y contar cualquier sospecha solo al pastor, sin reportarla.", explica: "Se pide el permiso escrito de los padres, y toda sospecha de abuso se reporta: en Texas toda persona lo hace de inmediato, y los profesionales a más tardar en 24 horas." },
                ],
                apoyo: "Los proyectos con niños piden cuidados especiales: voluntarios revisados y capacitados, siempre dos adultos, el permiso de los padres y el reporte de cualquier sospecha de abuso",
                explica: "Con los niños: voluntarios revisados y capacitados, siempre dos adultos, el permiso de los padres y el reporte de cualquier sospecha de abuso, que en Texas toda persona hace de inmediato y los profesionales a más tardar en 24 horas.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, acordar cómo medir: la asistencia, las notas de la escuela y lo que digan los padres y los maestros",
                clave: {
                  id: "pr-obra-social-3-3-a5-1",
                  tipo: "corta",
                  pregunta: "¿Cómo van a medir los resultados de la tutoría? Di qué contarán y qué cambio buscarán en los niños.",
                  ideas: [
                    { id: "hacemos", peso: 50, texto: "Contarán lo que hacemos: la asistencia y las tardes de tutoría.", formas: ["asistencia", "(cuantos|cuantas) (ninos|tardes|clases|vienen|vinieron)", "tardes de tutoria", "lo que hacemos", "(lista|listas|registro) de (asistencia|ninos)"] },
                    { id: "cambia", peso: 50, texto: "Y buscarán lo que cambia: las notas de la escuela y lo que digan los padres y los maestros.", formas: ["notas", "calificaciones", "(leen|lean|leer) mejor", "(mejor*|mejoren) en (lectura|matematicas|la)", "confianza", "lo que (digan|dicen|opinen|opinan)", "(preguntar|preguntaremos|preguntamos|pregunto|preguntare) a (los|sus) (padres|maestros)", "(padres|maestros) (digan|dicen|opinen|opinan)", "(pasan|pasen|pasar) de grado"] },
                  ],
                  modelo: "Contaremos la asistencia y las tardes de tutoría, que es lo que hacemos. Y para ver lo que cambia, miraremos las notas de la escuela y preguntaremos a los padres y a los maestros si los niños leen mejor.",
                },
              },
            ],
          },
          {
            apoyo: "Un buen proyecto comunitario se diseña así: con los vecinos, con una meta clara y con el trabajo repartido",
            ref: "Nehemías 4:6",
            titulo: "Clases de inglés para los padres",
            relato: [
              "En las conversaciones con el barrio, muchos padres dijeron que no pueden hablar con los maestros de sus hijos porque no saben inglés.",
              "Tu iglesia quiere abrir clases de inglés, y el pastor te pide diseñar el proyecto con la comunidad.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Quiénes diseñan el proyecto?",
                opciones: [
                  { texto: "Padres del barrio, maestros y hermanos, reunidos para pensar juntos.", bien: true, explica: "En la multitud de consejeros los pensamientos se afirman: un proyecto pensado con muchos se afirma." },
                  { texto: "El pastor, que conoce bien a la iglesia y puede decidirlo sin reuniones.", explica: "Un proyecto pensado por una sola persona se frustra; uno pensado con muchos se afirma." },
                  { texto: "Solo los hermanos que saben inglés, porque ellos van a dar las clases.", explica: "Los que enseñarán son parte del equipo, pero el proyecto se diseña con los vecinos." },
                ],
                apoyo: "Un proyecto pensado por una sola persona se frustra; uno pensado con muchos se afirma",
                explica: "El proyecto se diseña con muchos: con los vecinos, con una meta clara y con el trabajo repartido.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cuál de estos resultados muestra lo que cambia?",
                opciones: [
                  { texto: "Los padres ya hablan con los maestros de sus hijos.", bien: true, explica: "Es lo que cambia en la vida de las personas." },
                  { texto: "Dimos 30 clases de inglés en el salón de la iglesia.", explica: "Eso es lo que hacemos; lo que cambia es que los padres ya hablan con los maestros." },
                  { texto: "Inscribimos a todos los padres que vinieron a preguntar.", explica: "Inscribir es parte de lo que hacemos; lo que cambia se ve en la vida de los padres." },
                ],
                apoyo: "Lo que hacemos: dimos 30 clases de inglés. Lo que cambia: los padres ya hablan con los maestros de sus hijos",
                explica: "Los resultados incluyen lo que hacemos, como las clases, y lo que cambia, como que los padres ya hablan con los maestros de sus hijos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo reparten el trabajo del proyecto?",
                opciones: [
                  { texto: "Nombran quién coordina, quién enseña y quién lleva las cuentas.", bien: true, explica: "Así se nombra a los responsables y se reparte el trabajo, como en tiempos de Nehemías." },
                  { texto: "Dejan que todo lo haga el hermano que más sabe inglés en la iglesia.", explica: "El muro se levantó porque cada uno trabajó en la parte que estaba frente a su casa: el trabajo se reparte." },
                  { texto: "No nombran a nadie: cada uno ayudará cuando pueda y como quiera.", explica: "Se nombra a los responsables: quién coordina, quién enseña y quién lleva las cuentas." },
                ],
                apoyo: "Los responsables: quién coordina, quién enseña y quién lleva las cuentas",
                explica: "Se reparte el trabajo nombrando a los responsables, como cada familia trabajó frente a su casa en tiempos de Nehemías.",
              },
              {
                tipo: "explica",
                apoyo: "Las actividades: lo que se hará, cuándo y dónde, como una tutoría dos tardes por semana",
                clave: {
                  id: "pr-obra-social-3-3-a5-2",
                  tipo: "corta",
                  pregunta: "Escribe el propósito y una actividad de las clases de inglés: qué cambio quieren ver, y qué harán, cuándo y dónde.",
                  ideas: [
                    { id: "proposito", peso: 50, texto: "El propósito es un cambio: que los padres puedan hablar con los maestros de sus hijos.", formas: ["(hablar|hablen|conversar|conversen|comunicarse|comuniquen|entenderse|entiendan) con (los|sus) maestros", "(aprendan|aprender|sepan|hablen|hablar|entiendan|entender) ingles", "que los padres (puedan|logren|aprendan|hablen|sepan)"] },
                    { id: "cuando", peso: 25, texto: "Cuándo: por ejemplo, dos noches por semana.", formas: ["por semana", "cada semana", "a la semana", "(lunes|martes|miercoles|jueves|viernes|sabado|sabados|domingo|domingos)", "(noche|noches|tarde|tardes|manana|mananas)", "(horario|hora|horas)"] },
                    { id: "donde", peso: 25, texto: "Dónde: por ejemplo, en el salón de la iglesia.", formas: ["salon", "en la iglesia", "templo", "(escuela|biblioteca|parque|patio|casa)", "en el (salon|templo|local)", "lugar"] },
                  ],
                  modelo: "El propósito: que los padres aprendan inglés y puedan hablar con los maestros de sus hijos este año. Una actividad: clases de inglés dos noches por semana en el salón de la iglesia.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Lo que hacemos: repartimos 200 despensas. Lo que cambia: 15 familias dejaron de necesitarlas porque consiguieron trabajo",
            ref: "Proverbios 15:22",
            clave: {
              id: "pr-obra-social-3-3-a6-1",
              tipo: "corta",
              pregunta: "¿Por qué no basta con contar cuántas despensas repartimos para saber si un proyecto sirve?",
              ideas: [
                { id: "hacemos", peso: 50, texto: "Porque las despensas son solo lo que hacemos.", formas: ["lo que hacemos", "lo que (hicimos|damos|dimos|repartimos|hace|hizo)", "nuestro trabajo", "la actividad", "actividades", "solo (es|son|muestra|dice|cuenta|mide) (lo|la|el|nuestro|nuestra)"] },
                { id: "cambia", peso: 50, texto: "Hay que ver lo que cambia en la vida de las personas, como las familias que consiguen trabajo.", formas: ["lo que cambia", "lo que (cambio|cambian|cambiaron)", "cambi* (en|su|sus|la) (vida|vidas|familias|personas)", "vida de (las|los) (personas|familias|vecinos)", "(dejan|dejaron|dejen|deje|deja) de necesitar*", "consig* (trabajo|empleo)", "(encontr*|tengan|tienen|tener) (trabajo|empleo)"] },
              ],
              modelo: "Porque contar despensas solo muestra lo que hacemos. Para saber si el proyecto sirve hay que ver lo que cambia en la vida de las personas, como las familias que dejaron de necesitarlas porque consiguieron trabajo.",
            },
          },
          {
            apoyo: "Lo que hacemos: abrimos la tutoría. Lo que cambia: los niños pasan de grado y leen mejor",
            ref: "Proverbios 15:22",
            clave: {
              id: "pr-obra-social-3-3-a6-2",
              tipo: "corta",
              pregunta: "La tutoría ya dio 40 tardes de clases. ¿Basta con ese número para saber si sirve? Explica qué más se mira.",
              ideas: [
                { id: "hacemos", peso: 50, texto: "Las 40 tardes de tutoría son lo que hacemos.", formas: ["lo que hacemos", "lo que (hicimos|damos|dimos|hace|hizo)", "nuestro trabajo", "la actividad", "solo (es|son|muestra|dice|cuenta|mide) (lo|la|el|nuestro|nuestra)"] },
                { id: "cambia", peso: 50, texto: "También hay que mirar lo que cambia en los niños: sus notas, su confianza, si leen mejor o pasan de grado.", formas: ["lo que cambia", "lo que (cambio|cambian|cambiaron)", "cambi* (en|de) (los|la|su|sus) (ninos|vida|vidas)", "notas", "calificaciones", "(leen|lean|leer) mejor", "confianza", "(pasan|pasen|pasar|pasaron) de grado"] },
              ],
              modelo: "No basta: las 40 tardes de tutoría son lo que hacemos. También hay que mirar lo que cambia en los niños, como sus notas, su confianza y si leen mejor o pasan de grado.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Proyectos que sirven: la despensa, las tutorías, las clases y la salud
    "obra-social-3-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué les dijo Jesús a los discípulos que querían despedir a la multitud con hambre?", reverso: "Dadles vosotros de comer.", apoyo: "Cuando los discípulos quisieron despedir a la multitud con hambre, Jesús les dijo: Dadles vosotros de comer" },
              { frente: "¿En qué pensaron los discípulos cuando Jesús les pidió dar de comer?", reverso: "En cuánto costaría.", apoyo: "Los discípulos pensaron en cuánto costaría" },
              { frente: "¿Qué les mostró Jesús con lo que había?", reverso: "Que con lo que había, y con su bendición, alcanzaba para todos.", apoyo: "Jesús les mostró que con lo que había, y con su bendición, alcanzaba para todos" },
              { frente: "¿A quién bendice Dios, según Proverbios 22:9?", reverso: "Al que comparte su pan.", apoyo: "Dios bendice al que comparte su pan" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿A quién servimos en cada proyecto, según Mateo 25:35?", reverso: "A Cristo.", apoyo: "En cada proyecto servimos a Cristo" },
              { frente: "¿Con qué responden hoy muchas iglesias al llamado a dar de comer?", reverso: "Con una despensa, una tutoría, clases de inglés o una feria de salud.", apoyo: "Hoy muchas iglesias responden con una despensa, una tutoría, clases de inglés o una feria de salud" },
              { frente: "¿Cuándo hace mucho bien un proyecto?", reverso: "Cuando se organiza con amor y con los cuidados que pide la ley.", apoyo: "Cada proyecto hace mucho bien si se organiza con amor y con los cuidados que pide la ley" },
              { frente: "¿Por qué es bendito el ojo misericordioso?", reverso: "Porque dio de su pan al indigente.", apoyo: "«El ojo misericordioso será bendito, Porque dio de su pan al indigente»" },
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
            consigna: "Completa lo que Jesús les mostró a los discípulos.",
            texto: "Los discípulos pensaron en cuánto [[costaría]], pero Jesús les mostró que con lo que había, y con su [[bendición]], alcanzaba para [[todos]].",
            distractores: ["sobraría", "dinero", "pocos"],
            errores: {
              "sobraría": "Los discípulos pensaron en cuánto costaría dar de comer a la multitud.",
              dinero: "Jesús les mostró que con lo que había, y con su bendición, alcanzaba para todos.",
              pocos: "Con lo que había, y con la bendición de Jesús, alcanzaba para todos.",
            },
            apoyo: "Jesús les mostró que con lo que había, y con su bendición, alcanzaba para todos",
            ref: "Marcos 6:37",
            explica: "Los discípulos pensaron en cuánto costaría; Jesús les mostró que con lo que había, y con su bendición, alcanzaba para todos. Servimos con lo que tenemos.",
          },
          {
            consigna: "Completa lo que enseñan Proverbios 22:9 y Mateo 25:35.",
            texto: "El ojo misericordioso es [[bendito]] porque comparte su [[pan]], y en cada proyecto servimos a [[Cristo]].",
            distractores: ["temido", "fama", "nosotros"],
            errores: {
              temido: "El ojo misericordioso será bendito: Dios bendice al que comparte su pan.",
              fama: "Proverbios 22:9 habla del que dio de su pan al indigente.",
              nosotros: "En cada proyecto servimos a Cristo: «tuve hambre, y me disteis de comer».",
            },
            apoyo: "el ojo misericordioso es bendito porque comparte su pan",
            ref: "Proverbios 22:9",
            explica: "Dios bendice al que comparte su pan, y en cada proyecto servimos a Cristo, que dijo: «Porque tuve hambre, y me disteis de comer».",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la ley federal Bill Emerson: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La ley Bill Emerson protege a quien dona de buena fe alimentos aparentemente sanos a una organización sin fines de lucro.", verdad: true, explica: "Así lo dice la ley federal Bill Emerson (42 U.S.C. 1791), también si la organización es religiosa.", apoyo: "La ley federal Bill Emerson del Buen Samaritano para la donación de alimentos (42 U.S.C. 1791) protege a quien dona de buena fe alimentos aparentemente sanos a una organización sin fines de lucro, también religiosa" },
              { texto: "La ley Bill Emerson protege a quien dona, aunque haya negligencia grave o mala conducta intencional.", verdad: false, explica: "Protege salvo negligencia grave o mala conducta intencional.", apoyo: "salvo negligencia grave o mala conducta intencional" },
              { texto: "La ley Bill Emerson también protege a la organización que recibe los alimentos y los reparte.", verdad: true, explica: "Protege a quien dona y a la organización que los recibe y los reparte, salvo negligencia grave o mala conducta intencional.", apoyo: "y a la organización que los recibe y los reparte, salvo negligencia grave o mala conducta intencional" },
            ],
          },
          {
            consigna: "Sobre las leyes de la donación de alimentos, también en Texas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En Texas, la Ley del Donante de Buena Fe protege al que dona alimentos aparentemente sanos a una iglesia para los necesitados.", verdad: true, explica: "Protege al que dona alimentos aparentemente sanos a una iglesia o a una organización sin fines de lucro para repartirlos entre los necesitados, salvo negligencia grave, imprudencia temeraria o mala conducta intencional.", apoyo: "En Texas, la Ley del Donante de Buena Fe (Código de Prácticas y Remedios Civiles, capítulo 76) protege al que dona alimentos aparentemente sanos a una iglesia o a una organización sin fines de lucro para repartirlos entre los necesitados" },
              { texto: "Una lata que gotea o que ya no cierra bien sigue siendo un alimento aparentemente sano.", verdad: false, explica: "Una lata que gotea, que está hinchada o abollada en la costura, o que ya no cierra bien, no es un alimento aparentemente sano: no se reparte.", apoyo: "Una lata que gotea, que está hinchada o abollada en la costura, o que ya no cierra bien, no es un alimento aparentemente sano: no se reparte" },
              { texto: "Lo que dice la lección sobre estas leyes es un consejo legal para cada caso.", verdad: false, explica: "Lo legal es una guía general, no un consejo legal; ante una duda se consulta al banco de alimentos o a un abogado.", apoyo: "Lo legal es una guía general, no un consejo legal; ante una duda se consulta al banco de alimentos o a un abogado" },
              { texto: "La Ley Pública 117-362, de enero de 2023, agregó la protección cuando se entregan a un precio reducido que solo cubre los costos.", verdad: true, explica: "Esa ley de enero de 2023 agregó la protección cuando la organización entrega los alimentos a un precio reducido que solo cubre los costos.", apoyo: "Una ley de enero de 2023 (Ley Pública 117-362) agregó la protección cuando la organización los entrega a un precio reducido que solo cubre los costos" },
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
            caso: "El dueño de una panadería del barrio te dice: Me sobra pan bueno cada día y quiero donarlo a la despensa, pero me da miedo que me traiga problemas.",
            pregunta: "¿Qué le explicas?",
            opciones: [
              { texto: "Que la ley protege al que dona de buena fe alimentos aparentemente sanos.", bien: true, explica: "La ley Bill Emerson y la Ley del Donante de Buena Fe de Texas lo protegen, salvo negligencia grave y otras faltas graves." },
              { texto: "Que la ley protege al que dona cualquier alimento, aunque esté en mal estado.", explica: "La protección es para alimentos aparentemente sanos donados de buena fe, salvo negligencia grave o mala conducta intencional." },
              { texto: "Que no done: ninguna ley protege a los negocios que donan alimentos a una iglesia.", explica: "La ley Bill Emerson y la Ley del Donante de Buena Fe de Texas protegen a los que donan de buena fe alimentos aparentemente sanos." },
              { texto: "Que done sin miedo, porque la iglesia le da un consejo legal que vale para su caso.", explica: "Lo legal es una guía general, no un consejo legal; ante una duda se consulta al banco de alimentos o a un abogado." },
            ],
            apoyo: "La ley Bill Emerson y la Ley del Donante de Buena Fe de Texas protegen a los que donan y reparten de buena fe alimentos aparentemente sanos",
            ref: "Proverbios 22:9",
            explica: "La ley Bill Emerson y la Ley del Donante de Buena Fe de Texas protegen a los que donan de buena fe alimentos aparentemente sanos, salvo la negligencia grave y otras faltas graves. Ante una duda, se consulta al banco de alimentos o a un abogado.",
          },
          {
            caso: "Una voluntaria de la despensa te dice: Llegaron unas latas abolladas en la costura, pero todavía no han vencido. ¿Las ponemos en las cajas?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no: una lata abollada en la costura no se reparte.", bien: true, explica: "No es un alimento aparentemente sano: no se reparte, aunque no haya vencido." },
              { texto: "Que sí: si la fecha no ha vencido, la lata se puede repartir.", explica: "Una lata abollada en la costura no es un alimento aparentemente sano: no se reparte." },
              { texto: "Que sí, pero que las pongan al fondo de la caja, debajo de lo demás.", explica: "Una lata abollada en la costura no se reparte, esté donde esté en la caja." },
              { texto: "Que las reparta solo a las familias que acepten llevárselas así.", explica: "No es un alimento aparentemente sano: no se reparte a nadie." },
            ],
            apoyo: "Una lata que gotea, que está hinchada o abollada en la costura, o que ya no cierra bien, no es un alimento aparentemente sano: no se reparte",
            explica: "Los voluntarios revisan las fechas y apartan las latas hinchadas, abolladas en la costura o que gotean: no son alimentos aparentemente sanos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada proyecto con su cuidado principal.",
            pares: [
              ["La despensa", "Revisar los alimentos y guardarlos bien"],
              ["La tutoría", "Voluntarios revisados, dos adultos y el permiso de los padres"],
              ["Las clases de inglés", "Maestros preparados y grupos por nivel"],
              ["La feria de salud", "Profesionales con licencia, junto a una clínica"],
              ["La bolsa de trabajo", "Ofertas serias y sin cobrar a los que buscan"],
            ],
            apoyo: "Cada proyecto tiene sus cuidados",
            ref: "Mateo 25:35",
            explica: "Cada proyecto tiene sus cuidados: en la despensa, revisar y guardar bien los alimentos; en la tutoría, voluntarios revisados, dos adultos y el permiso de los padres; en las clases, maestros preparados; en la feria, profesionales con licencia; y en la bolsa de trabajo, ofertas serias y sin cobrar.",
          },
          {
            consigna: "Une cada proyecto con la razón de su cuidado principal.",
            pares: [
              ["La despensa", "La ley protege al que reparte cumpliendo las reglas de manejo"],
              ["La tutoría", "Para proteger a los niños"],
              ["Las clases de inglés", "Para que los alumnos de inglés aprendan de verdad"],
              ["La feria de salud", "La iglesia no da consejos médicos"],
              ["La bolsa de trabajo", "Para no exponer a abusos a los que buscan trabajo"],
            ],
            apoyo: "La ley protege al que reparte cumpliendo las reglas de manejo",
            explica: "La despensa cumple las reglas de manejo porque la ley protege así al que reparte; la tutoría cuida a los niños; las clases buscan que los alumnos aprendan de verdad; en la feria, la iglesia no da consejos médicos; y la bolsa de trabajo no expone a nadie a abusos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Una iglesia quiere abrir una despensa cada mes para las familias del barrio",
            ref: "Marcos 6:37",
            titulo: "La despensa del mes",
            relato: [
              "Tu iglesia quiere abrir una despensa cada mes para las familias del barrio, y el pastor te pide organizarla.",
              "Tienen un salón, varios voluntarios con muchas ganas y el deseo de empezar pronto.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero para conseguir los alimentos?",
                opciones: [
                  { texto: "Hablo con el banco de alimentos de la zona para conocer sus requisitos.", bien: true, explica: "Es el primer paso del ejemplo: conocer sus requisitos y recibir alimentos." },
                  { texto: "Pido a los hermanos que traigan lo que tengan en casa, aunque esté abierto.", explica: "Se reparten alimentos aparentemente sanos y bien guardados; el ejemplo empieza hablando con el banco de alimentos." },
                  { texto: "Compro todo en el mercado, para no tener que cumplir ningún requisito.", explica: "El ejemplo empieza hablando con el banco de alimentos de la zona para conocer sus requisitos." },
                ],
                apoyo: "Paso 1, hablar con el banco de alimentos de la zona para conocer sus requisitos y recibir alimentos",
                explica: "El ejemplo empieza hablando con el banco de alimentos de la zona; a él también se lo consulta ante una duda sobre la ley.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Dónde y cómo guardan los alimentos?",
                opciones: [
                  { texto: "En un lugar limpio y seco, con los fríos en refrigeración.", bien: true, explica: "Así lo pide el ejemplo: un lugar limpio y seco, con los alimentos fríos en refrigeración." },
                  { texto: "En el patio, bajo un techo, para que se aireen y no ocupen el salón.", explica: "Los alimentos se guardan en un lugar limpio y seco." },
                  { texto: "Todos juntos en el salón, los fríos también, porque se reparten pronto.", explica: "Los alimentos fríos van en refrigeración." },
                ],
                apoyo: "Paso 2, preparar un lugar limpio y seco para guardarlos, con los alimentos fríos en refrigeración",
                explica: "En Texas, la Ley del Donante de Buena Fe protege a la iglesia que los reparte gratis si cumple en lo sustancial las reglas para guardar y manejar los alimentos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo reparten los alimentos el día de la despensa?",
                opciones: [
                  { texto: "Gratis, por horarios, con un trato digno y oración para quien la quiera.", bien: true, explica: "Es el paso 5 del ejemplo: repartir gratis, por horarios, con un trato digno y con oración para quien la quiera." },
                  { texto: "En una sola fila en la calle, para que todo el barrio vea cuánto ayudamos.", explica: "Las filas que humillan son una despensa mal hecha; la bien hecha da citas por horario y un trato digno." },
                  { texto: "Solo a las familias que se queden al culto después de recibir su caja.", explica: "Se reparte con un trato digno y con oración para quien la quiera, sin obligar a nadie." },
                ],
                apoyo: "Paso 5, repartir gratis, por horarios, con un trato digno y con oración para quien la quiera",
                explica: "Despensa bien hecha: alimentos revisados, citas por horario y un trato digno.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, capacitar a los voluntarios para revisar las fechas y apartar las latas hinchadas, abolladas en la costura o que gotean",
                clave: {
                  id: "pr-obra-social-3-4-a6-1",
                  tipo: "corta",
                  pregunta: "Capacitas a los voluntarios que revisan los alimentos. ¿Qué deben revisar, y qué latas deben apartar?",
                  ideas: [
                    { id: "fechas", peso: 40, negativa: true, texto: "Revisar las fechas de los alimentos.", formas: ["fecha", "fechas", "vencimiento", "caducidad", "vencid*", "caducad*"] },
                    { id: "latas", peso: 60, texto: "Apartar las latas hinchadas, abolladas en la costura o que gotean.", formas: ["hinchad*", "abollad*", "gote*", "costura", "no cierr*"] },
                  ],
                  modelo: "Deben revisar las fechas de los alimentos y apartar las latas hinchadas, abolladas en la costura o que gotean, porque no son alimentos aparentemente sanos y no se reparten.",
                },
              },
            ],
          },
          {
            apoyo: "Cada proyecto hace mucho bien si se organiza con amor y con los cuidados que pide la ley",
            ref: "Mateo 25:35",
            titulo: "Un sábado de servicio al barrio",
            relato: [
              "Tu iglesia va a abrir sus puertas un sábado para servir al barrio: habrá una feria de salud, una bolsa de trabajo y la inscripción para unas clases de inglés.",
              "El pastor te pide coordinar todo, con los cuidados que pide cada proyecto.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "En la feria de salud, ¿quiénes atenderán a los vecinos?",
                opciones: [
                  { texto: "Profesionales con licencia, junto a una clínica, y la iglesia de anfitriona.", bien: true, explica: "Feria de salud bien hecha: una clínica con profesionales con licencia y la iglesia como anfitriona." },
                  { texto: "Los hermanos que saben de remedios caseros, que darán consejos a cada vecino.", explica: "Feria de salud mal hecha: consejos médicos de quien no sabe." },
                  { texto: "El pastor y los líderes, que darán consejos sobre las medicinas de cada uno.", explica: "La iglesia no da consejos médicos: la feria se hace con profesionales con licencia, junto a una clínica." },
                ],
                apoyo: "Feria de salud mal hecha: consejos médicos de quien no sabe. Bien hecha: una clínica con profesionales con licencia y la iglesia como anfitriona",
                explica: "La iglesia no da consejos médicos: la feria se hace con profesionales con licencia, junto a una clínica, y la iglesia es la anfitriona.",
              },
              {
                tipo: "situacion",
                pregunta: "En la bolsa de trabajo, ¿qué cuidado tienen?",
                opciones: [
                  { texto: "Ofertas serias y sin cobrar a los que buscan trabajo.", bien: true, explica: "Es el cuidado de la bolsa de trabajo, para no exponer a nadie a abusos." },
                  { texto: "Cobrar una cuota pequeña a cada persona que busca trabajo.", explica: "Una bolsa de trabajo no cobra a los que buscan: así no se exponen a abusos." },
                  { texto: "Anunciar cualquier oferta que llegue, sin revisar si es seria.", explica: "Las ofertas deben ser serias, para no exponer a los que buscan a abusos." },
                ],
                apoyo: "Ofertas serias y sin cobrar a los que buscan",
                explica: "La bolsa de trabajo ofrece ofertas serias y no cobra a los que buscan, para no exponerlos a abusos.",
              },
              {
                tipo: "situacion",
                pregunta: "Muchos vecinos se inscriben para las clases de inglés. ¿Cómo las organizan?",
                opciones: [
                  { texto: "Con maestros preparados y grupos por nivel.", bien: true, explica: "Así los alumnos aprenden de verdad." },
                  { texto: "Todos en un solo grupo, con el hermano que tenga más tiempo libre.", explica: "Las clases de inglés llevan maestros preparados y grupos por nivel." },
                  { texto: "Con quien quiera enseñar, aunque no esté preparado, y todos juntos.", explica: "Hacen falta maestros preparados y grupos por nivel, para que los alumnos aprendan de verdad." },
                ],
                apoyo: "Maestros preparados y grupos por nivel",
                explica: "Las clases de inglés llevan maestros preparados y grupos por nivel, para que los alumnos aprendan de verdad.",
              },
              {
                tipo: "explica",
                apoyo: "con los niños, voluntarios revisados, dos adultos y el reporte de cualquier sospecha de abuso, de inmediato, y en 24 horas los profesionales",
                clave: {
                  id: "pr-obra-social-3-4-a6-2",
                  tipo: "corta",
                  pregunta: "Un hermano quiere dar tutoría a los niños del barrio durante ese sábado. ¿Qué cuidados le pides?",
                  ideas: [
                    { id: "revisados", peso: 35, texto: "Voluntarios revisados.", formas: ["revisad*", "(revisar|revisen|revise|revisamos|revisemos) (los|sus|cada|a) (voluntarios|maestros|hermanos|tutores)", "antecedentes"] },
                    { id: "dos", peso: 35, texto: "Siempre dos adultos con los niños.", formas: ["dos adultos", "dos (personas|voluntarios|maestros|hermanos|tutores)", "nunca (solo|sola|solos|solas)", "(no|sin) (quede|queden|quedarse|este|esten|estar) (solo|sola|solos|solas)"] },
                    { id: "permiso", peso: 30, texto: "El permiso de los padres y el reporte de cualquier sospecha de abuso.", formas: ["permiso", "autoriz*", "report*", "denunci*"] },
                  ],
                  modelo: "Le pido voluntarios revisados, siempre dos adultos con los niños y el permiso de los padres. Y cualquier sospecha de abuso se reporta de inmediato, y en 24 horas los profesionales.",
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
            apoyo: "Jesús dijo: Dadles vosotros de comer (Marcos 6:37)",
            ref: "Marcos 6:37",
            clave: {
              id: "pr-obra-social-3-4-a7-1",
              tipo: "corta",
              pregunta: "Jesús dijo a sus discípulos: «Dadles vosotros de comer». ¿Qué nos enseña ese llamado para servir hoy en el barrio?",
              ideas: [
                { id: "llamado", peso: 50, texto: "Jesús nos llama a nosotros a dar de comer a los que tienen hambre, y no a despedirlos.", formas: ["dar de comer", "demos de comer", "damos de comer", "alimentar*", "(podemos|debemos|tenemos) (servir|ayudar|dar|alimentar|compartir)", "nos (llama|pide|manda|toca|dice)", "no (despedir*|despachar*)", "(compartir|comparte|compartamos|compartimos) (el|su|nuestro|mi) pan"] },
                { id: "conlo", peso: 50, texto: "Con lo que tenemos y con la bendición de Jesús alcanza para todos.", formas: ["con lo que (hay|habia|tenemos|tengo|tienen|tiene)", "lo que (hay|habia|tenemos|tengo)", "(su|la) bendicion", "alcanz*", "(parece|parecia|aunque) poco", "cuanto costaria"] },
              ],
              modelo: "Jesús nos llama a nosotros a dar de comer a los que tienen hambre, no a despedirlos. Aunque parezca poco, con lo que tenemos y con su bendición alcanza para todos.",
            },
          },
          {
            apoyo: "Los discípulos pensaron en cuánto costaría; Jesús les mostró que con lo que había, y con su bendición, alcanzaba para todos",
            ref: "Marcos 6:37",
            clave: {
              id: "pr-obra-social-3-4-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que la iglesia es muy pequeña para ayudar a las familias con hambre del barrio. ¿Qué le respondes con Marcos 6:37?",
              ideas: [
                { id: "llamado", peso: 50, texto: "Que Jesús nos llama a nosotros a dar de comer: Dadles vosotros de comer.", formas: ["dar de comer", "demos de comer", "damos de comer", "dadles de comer", "vosotros de comer", "alimentar*", "(podemos|debemos|tenemos) (servir|ayudar|dar|alimentar|compartir)", "nos (llama|pide|manda|toca|dice)"] },
                { id: "conlo", peso: 50, texto: "Que con lo que hay, y con la bendición de Jesús, alcanza para todos, aunque parezca poco.", formas: ["con lo que (hay|habia|tenemos|tengo|tienen|tiene)", "lo que (hay|habia|tenemos|tengo)", "(su|la) bendicion", "alcanz*", "(parece|parecia|aunque) poco", "cuanto costaria"] },
              ],
              modelo: "Le respondo que Jesús nos dice: Dadles vosotros de comer. Los discípulos pensaron en cuánto costaría, pero con lo que había y con la bendición de Jesús alcanzó para todos. Podemos servir con lo que tenemos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Los recursos y la sostenibilidad
    "obra-social-3-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según 2 Corintios 9:8, ¿para qué hace Dios que abunde en nosotros toda gracia?", reverso: "Para que, teniendo lo suficiente, abundemos para toda buena obra.", apoyo: "para que, teniendo lo suficiente, abundemos «para toda buena obra»" },
              { frente: "¿De dónde viene la provisión para un proyecto?", reverso: "De Dios.", apoyo: "La provisión viene de Dios" },
              { frente: "¿Qué mandó Jesús después de alimentar a la multitud?", reverso: "Recoger lo que sobró, para que no se pierda nada.", apoyo: "después de alimentar a la multitud, Jesús mandó recoger lo que sobró" },
              { frente: "¿Qué hace con lo que recibe el que confía en la provisión de Dios?", reverso: "También lo cuida.", apoyo: "El que confía en la provisión de Dios también cuida lo que recibe" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué recursos necesita un proyecto?", reverso: "Personas, un lugar, materiales y dinero.", apoyo: "Un proyecto necesita recursos: personas, un lugar, materiales y dinero" },
              { frente: "Según Lucas 14:28, ¿qué se calcula antes de empezar un proyecto?", reverso: "Lo que costará sostenerlo.", apoyo: "Antes de empezar un proyecto se calcula lo que costará sostenerlo" },
              { frente: "¿Cuánto puede durar un proyecto bien cuidado?", reverso: "Años.", apoyo: "Un proyecto bien cuidado puede durar años" },
              { frente: "¿Qué es mejor que un proyecto grande que se abandona?", reverso: "Un proyecto pequeño que dura.", apoyo: "Es mejor un proyecto pequeño que dura que uno grande que se abandona y deja a las familias decepcionadas" },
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
            consigna: "Une cada versículo con lo que enseña sobre los recursos de un proyecto.",
            pares: [
              ["2 Corintios 9:8", "La provisión para toda buena obra viene de Dios"],
              ["Juan 6:12", "Quien confía en Dios también cuida lo que recibe"],
              ["Lucas 14:28", "Antes de empezar se calcula lo que costará"],
            ],
            apoyo: "Dios es poderoso para que tengamos lo suficiente para toda buena obra (2 Corintios 9:8), y nos pide cuidar lo que da",
            ref: "2 Corintios 9:8",
            explica: "2 Corintios 9:8 enseña que la provisión viene de Dios; Juan 6:12, que el que confía en esa provisión cuida lo que recibe; y Lucas 14:28, que antes de empezar se calculan los gastos.",
          },
          {
            consigna: "Une cada frase de la Biblia con lo que nos pide hacer con un proyecto.",
            pares: [
              ["Abundemos para toda buena obra", "Confiar en que Dios da lo suficiente"],
              ["Que no se pierda nada", "Cuidar lo que Dios provee"],
              ["Se sienta primero y calcula los gastos", "Calcular lo que costará sostenerlo"],
            ],
            apoyo: "El que confía en la provisión de Dios también cuida lo que recibe",
            ref: "Juan 6:12",
            explica: "Dios es poderoso para que tengamos lo suficiente para toda buena obra; Jesús mandó recoger lo que sobró para que no se pierda nada; y antes de edificar se calculan los gastos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un recurso de personas, una donación en especie o dinero? Lleva cada frase a su grupo.",
            grupos: ["Personas", "Donaciones en especie", "Dinero"],
            frases: [
              { texto: "Voluntarios de la iglesia y del barrio", grupo: 0 },
              { texto: "Cada voluntario, con una tarea clara", grupo: 0 },
              { texto: "Alimentos y libros donados", grupo: 1 },
              { texto: "Un salón prestado", grupo: 1 },
              { texto: "El trabajo donado de un profesional", grupo: 1 },
              { texto: "La ofrenda de la iglesia", grupo: 2 },
              { texto: "El dinero que donan los vecinos y los negocios", grupo: 2 },
              { texto: "Los fondos de otras organizaciones", grupo: 2 },
            ],
            apoyo: "Un proyecto usa personas, donaciones en especie y dinero, con un presupuesto y cuentas claras",
            ref: "2 Corintios 9:8",
            explica: "Las personas son los voluntarios, cada uno con una tarea clara; las donaciones en especie, los alimentos, los libros, un salón prestado o el trabajo de un profesional; y el dinero, la ofrenda, las donaciones de vecinos y negocios y los fondos de otras organizaciones.",
          },
          {
            consigna: "La tutoría arma su presupuesto. ¿Cada recurso es de personas, en especie o dinero? Lleva cada frase a su grupo.",
            grupos: ["Personas", "Donaciones en especie", "Dinero"],
            frases: [
              { texto: "Padres y jóvenes del barrio que sirven", grupo: 0 },
              { texto: "Un coordinador para cada día", grupo: 0 },
              { texto: "La merienda que regalan los negocios", grupo: 1 },
              { texto: "Libros y materiales donados", grupo: 1 },
              { texto: "Un patio prestado para las clases", grupo: 1 },
              { texto: "La ofrenda dada para el proyecto", grupo: 2 },
              { texto: "Las donaciones de dinero de los vecinos", grupo: 2 },
              { texto: "Los fondos de otra organización", grupo: 2 },
            ],
            apoyo: "Las donaciones en especie: alimentos, libros, un salón prestado o el trabajo de un profesional",
            explica: "Los padres, los jóvenes y los coordinadores son personas; la merienda, los libros y un lugar prestado son donaciones en especie; y la ofrenda, las donaciones de dinero y los fondos de otra organización son dinero.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre el presupuesto y las cuentas tiene un error. Tócala.",
            frases: [
              "El presupuesto dice lo que costará cada actividad.",
              "El presupuesto deja un margen para lo imprevisto.",
              "Una sola persona registra lo que entra y lo que sale.",
              "Se informa a la iglesia y a los que donaron.",
            ],
            malo: 2,
            correccion: "Dos personas registran lo que entra y lo que sale.",
            apoyo: "Las cuentas claras: dos personas registran lo que entra y lo que sale, y se informa a la iglesia y a los que donaron",
            explica: "Las cuentas claras las llevan dos personas, que registran lo que entra y lo que sale; y se informa a la iglesia y a los que donaron.",
          },
          {
            consigna: "Una de estas frases sobre los recursos de un proyecto tiene un error. Tócala.",
            frases: [
              "Cada voluntario tiene una tarea clara.",
              "Un salón prestado es una donación en especie.",
              "Las ofrendas dadas para el proyecto pueden usarse en otros gastos.",
              "Se informa a los que donaron lo que se logró.",
            ],
            malo: 2,
            correccion: "Las ofrendas dadas para el proyecto se usan solo para el proyecto.",
            apoyo: "Las ofrendas dadas para el proyecto se usan solo para el proyecto",
            explica: "Las ofrendas dadas para el proyecto se usan solo para el proyecto, y se informa a la iglesia y a los que donaron.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Se acaba: depende de una sola persona. Dura: tiene un equipo y forma a nuevos líderes, también del barrio",
            ref: "Juan 6:12",
            situacion: "Coordinas la tutoría del barrio, que cumple un año. Los dos maestros jubilados que la sostienen están cansados, y el dinero de la merienda se acabó.",
            escenas: [
              {
                id: "e1",
                narra: "Los maestros te dicen que ya no pueden con todo.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Reúno al equipo y a los padres para mirar juntos cómo va.", valor: 2, explica: "Paso 1: reunir al equipo y a los padres para mirar juntos cómo va el proyecto.", siguiente: "e2" },
                  { texto: "Cierro la tutoría: si los maestros se cansaron, ya cumplió su tiempo.", valor: 0, explica: "Es mejor un proyecto pequeño que dura que uno grande que se abandona y deja a las familias decepcionadas.", siguiente: "e1b" },
                  { texto: "Les pido a los maestros un último esfuerzo, mientras pienso qué hacer.", valor: 1, explica: "Animarlos está bien, pero hay que mirar juntos cómo va: el proyecto que dura tiene un equipo y forma a nuevos líderes.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al saber que la tutoría se cierra, varias madres se ofrecen a ayudar.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Abro otra vez la tutoría y las capacito con los maestros.", valor: 2, explica: "Paso 2: invitar a padres y jóvenes del barrio a servir, y capacitarlos con los maestros.", siguiente: "e2" },
                  { texto: "Les agradezco, pero no: los vecinos solo deben recibir la ayuda.", valor: 0, explica: "Se acaba: los vecinos solo reciben. Dura: los vecinos participan y lo sienten suyo.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ahora hay padres y jóvenes del barrio dispuestos a servir.",
                pregunta: "¿Cómo organizan el trabajo?",
                opciones: [
                  { texto: "Un coordinador por día y un calendario de voluntarios.", valor: 2, explica: "Paso 3: repartir la carga, con un coordinador por día y un calendario de voluntarios." },
                  { texto: "Que todos vengan cuando puedan, sin un calendario fijo.", valor: 1, explica: "Que vengan es bueno, pero la carga se reparte con un coordinador por día y un calendario de voluntarios." },
                  { texto: "Que los dos maestros sigan a cargo de todo, y los demás miren.", valor: 0, explica: "Dura el proyecto que tiene un equipo y forma a nuevos líderes, también del barrio; si todo queda en manos de los mismos, se acaba." },
                ],
              },
              {
                id: "e3",
                narra: "Falta resolver la merienda.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Pedirla a varios negocios del barrio, no a uno solo.", valor: 2, explica: "Paso 4: pedir la merienda a varios negocios del barrio. Dura: tiene varias fuentes pequeñas y gasta con cuidado." },
                  { texto: "Buscar una sola donación grande que la pague para siempre.", valor: 0, explica: "Se acaba: depende de una donación grande. Dura: tiene varias fuentes pequeñas." },
                  { texto: "Pedirla a un solo negocio del barrio, el que más puede dar.", valor: 1, explica: "Pedir en el barrio está bien, pero se pide a varios negocios, en vez de depender de uno solo." },
                ],
              },
            ],
          },
          {
            apoyo: "Se acaba: los vecinos solo reciben. Dura: los vecinos participan y lo sienten suyo",
            ref: "Juan 6:12",
            situacion: "Una hermana empezó hace un año unas clases de inglés para los vecinos, y ella sola las sostiene. En tres meses se muda a otra ciudad, y el pastor te pide que las clases sigan.",
            escenas: [
              {
                id: "e1",
                narra: "La hermana te pregunta qué hacer antes de mudarse.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Formar un equipo con nuevos líderes, también del barrio.", valor: 2, explica: "Dura: tiene un equipo y forma a nuevos líderes, también del barrio." },
                  { texto: "Buscar a otra persona que las dé sola, igual que ella.", valor: 1, explica: "Así las clases siguen, pero otra vez dependen de una sola persona: se forma un equipo." },
                  { texto: "Cerrar las clases cuando se mude, y avisar a los alumnos.", valor: 0, explica: "Es mejor un proyecto pequeño que dura que uno grande que se abandona y deja a las familias decepcionadas." },
                ],
              },
              {
                id: "e2",
                narra: "Dos alumnos del barrio que ya hablan bien inglés quieren ayudar.",
                pregunta: "¿Qué haces con ellos?",
                opciones: [
                  { texto: "Invitarlos a servir y capacitarlos con la hermana.", valor: 2, explica: "Los vecinos participan y lo sienten suyo: se los invita a servir y se los capacita." },
                  { texto: "Agradecerles y decirles que mejor sigan como alumnos.", valor: 0, explica: "Se acaba: los vecinos solo reciben. Dura: los vecinos participan y lo sienten suyo." },
                  { texto: "Dejarlos ayudar a veces, sin prepararlos ni darles tareas.", valor: 1, explica: "Que ayuden es bueno, pero cada voluntario necesita una tarea clara y capacitación." },
                ],
              },
              {
                id: "e3",
                narra: "Para los libros y las copias, una empresa ofrece pagarlo todo, pero solo por este año.",
                pregunta: "¿Qué deciden?",
                opciones: [
                  { texto: "Aceptar, y buscar también otras fuentes pequeñas.", valor: 2, explica: "Dura: tiene varias fuentes pequeñas y gasta con cuidado; no depende de una sola donación grande." },
                  { texto: "Depender solo de esa empresa, y ver qué pasa el año próximo.", valor: 0, explica: "Se acaba: depende de una donación grande." },
                  { texto: "Rechazar la oferta y pagar todo con la ofrenda de la iglesia.", valor: 1, explica: "La ofrenda ayuda, pero el proyecto dura con varias fuentes pequeñas, no con una sola." },
                ],
              },
              {
                id: "e4",
                narra: "Ya hay un equipo y varias fuentes de apoyo.",
                pregunta: "¿Qué hacen antes del año siguiente?",
                opciones: [
                  { texto: "Hacer un presupuesto con margen y presentarlo a la iglesia.", valor: 2, explica: "Es el paso 5 del ejemplo: el presupuesto del año siguiente con un margen, presentado a la iglesia." },
                  { texto: "Gastar según vayan llegando las donaciones, sin presupuesto.", valor: 0, explica: "El presupuesto dice lo que costará cada actividad, con un margen para lo imprevisto." },
                  { texto: "Hacer el presupuesto justo, sin margen, para no pedir de más.", valor: 1, explica: "Hacer el presupuesto está bien, pero con un margen para lo imprevisto." },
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
            apoyo: "Dios es poderoso para que tengamos lo suficiente para toda buena obra, y nos pide cuidar lo que da",
            ref: "2 Corintios 9:8",
            clave: {
              id: "pr-obra-social-3-5-a6-1",
              tipo: "corta",
              pregunta: "¿Cómo provee Dios para un proyecto, y cómo cuidamos lo que provee? Usa 2 Corintios 9:8 y Juan 6:12.",
              ideas: [
                { id: "provee", peso: 50, texto: "Dios es poderoso para que tengamos lo suficiente para toda buena obra: la provisión viene de Dios.", formas: ["lo suficiente", "suficiente", "toda buena obra", "toda gracia", "abund*", "poderoso", "viene de dios", "de dios viene"] },
                { id: "cuida", peso: 50, texto: "Cuidamos lo que provee, como Jesús mandó recoger lo que sobró para que no se pierda nada.", formas: ["recog*", "lo que sobr*", "pedazos", "no se pierda", "no (desperdici*|malgast*)", "sin (desperdici*|malgast*)", "cuentas claras", "gast* con cuidado"] },
              ],
              errores: [
                { id: "sin-cuidar", texto: "El que confía en la provisión de Dios también cuida lo que recibe.", formas: ["(gastar|gastarlo|gastarla|gastamos|gastemos|gaste|gasten) como (queramos|queremos|quieran|quiera)", "sin cuidar"], anula: "cuida" },
              ],
              modelo: "Dios es poderoso para hacer que tengamos lo suficiente para toda buena obra: la provisión viene de él. Y cuidamos lo que da, como Jesús mandó recoger los pedazos que sobraron para que no se pierda nada.",
            },
          },
          {
            apoyo: "Jesús dijo: «Recoged los pedazos que sobraron, para que no se pierda nada»",
            ref: "Juan 6:12",
            clave: {
              id: "pr-obra-social-3-5-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice: Si Dios provee, no hace falta llevar cuentas ni cuidar los gastos del proyecto. ¿Qué le respondes con 2 Corintios 9:8 y Juan 6:12?",
              ideas: [
                { id: "provee", peso: 50, texto: "Que Dios es poderoso para darnos lo suficiente para toda buena obra.", formas: ["lo suficiente", "suficiente", "toda buena obra", "toda gracia", "abund*", "poderoso", "viene de dios", "de dios viene"] },
                { id: "cuida", peso: 50, texto: "Que el que confía en la provisión también cuida lo que recibe: Jesús mandó recoger lo que sobró.", formas: ["recog*", "lo que sobr*", "pedazos", "no se pierda", "tambien cuida", "cuida lo que recib*", "no (desperdici*|malgast*)", "sin (desperdici*|malgast*)"] },
              ],
              errores: [
                { id: "sin-cuidar", texto: "El que confía en la provisión de Dios también cuida lo que recibe.", formas: ["(gastar|gastarlo|gastarla|gastamos|gastemos|gaste|gasten) como (queramos|queremos|quieran|quiera)", "sin cuidar"], anula: "cuida" },
              ],
              modelo: "Le respondo que Dios es poderoso para darnos lo suficiente para toda buena obra. Pero el que confía en su provisión también cuida lo que recibe: Jesús mandó recoger los pedazos que sobraron, para que no se pierda nada.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Medir y celebrar el cambio
    "obra-social-3-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Con Hageo 1:5, ¿a qué invitó Dios a su pueblo?", reverso: "A mirar lo que estaba haciendo y lo que resultaba de ello.", apoyo: "Dios invitó a su pueblo a mirar lo que estaba haciendo y lo que resultaba de ello" },
              { frente: "¿Evaluar un proyecto es desconfiar?", reverso: "No: es mirar con honestidad qué está pasando, aprender y mejorar.", apoyo: "Evaluar un proyecto no es desconfiar: es mirar con honestidad qué está pasando, aprender y mejorar" },
              { frente: "¿Por qué celebramos y damos gracias cuando vemos el cambio?", reverso: "Porque es Dios quien da el crecimiento.", apoyo: "Y cuando vemos el cambio, celebramos y damos gracias, porque es Dios quien da el crecimiento" },
              { frente: "¿Qué se hace con lo que no funciona en el plan de un proyecto?", reverso: "Se ajusta; y lo que funciona se fortalece.", apoyo: "Los cambios en el plan: lo que no funciona se ajusta, y lo que funciona se fortalece" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿De qué es parte medir con honestidad?", reverso: "De la mayordomía.", apoyo: "Medir con honestidad es parte de la mayordomía" },
              { frente: "¿Para qué sirven los números de un proyecto?", reverso: "Para aprender, no para presumir.", apoyo: "Los números sirven para aprender, no para presumir" },
              { frente: "Según 1 Corintios 3:6, ¿quién dio el crecimiento?", reverso: "Dios: Pablo plantó y Apolos regó.", apoyo: "«Yo planté, Apolos regó; pero el crecimiento lo ha dado Dios»" },
              { frente: "Según Salmos 126:3, ¿qué hacemos cuando vemos el cambio?", reverso: "Lo celebramos y damos gracias.", apoyo: "Cuando vemos el cambio, lo celebramos y damos gracias" },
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
            consigna: "Completa por qué se evalúa un proyecto.",
            texto: "Evaluar un proyecto es mirar con honestidad qué está pasando, [[aprender]] y [[mejorar]], como pidió Dios: Meditad bien sobre vuestros [[caminos]].",
            distractores: ["presumir", "castigar", "enemigos"],
            errores: {
              presumir: "Los números sirven para aprender, no para presumir.",
              castigar: "Evaluar no es desconfiar: es mirar con honestidad, aprender y mejorar.",
              enemigos: "Dios le dijo a su pueblo: Meditad bien sobre vuestros caminos.",
            },
            apoyo: "Evaluar un proyecto no es desconfiar: es mirar con honestidad qué está pasando, aprender y mejorar",
            ref: "Hageo 1:5",
            explica: "Dios invitó a su pueblo a mirar lo que estaba haciendo y lo que resultaba de ello. Evaluar no es desconfiar: es mirar con honestidad, aprender y mejorar.",
          },
          {
            consigna: "Completa a qué invitó Dios a su pueblo con Hageo 1:5.",
            texto: "Dios invitó a su pueblo a [[mirar]] lo que estaba [[haciendo]], y lo que [[resultaba]] de ello.",
            distractores: ["olvidar", "soñando", "sobraba"],
            errores: {
              olvidar: "Dios pidió a su pueblo meditar bien sobre sus caminos: mirar lo que hacía.",
              "soñando": "Dios invitó a su pueblo a mirar lo que estaba haciendo.",
              sobraba: "Dios invitó a mirar lo que estaba haciendo y lo que resultaba de ello.",
            },
            apoyo: "Dios invitó a su pueblo a mirar lo que estaba haciendo y lo que resultaba de ello",
            ref: "Hageo 1:5",
            explica: "Con «Meditad bien sobre vuestros caminos», Dios invitó a su pueblo a mirar lo que estaba haciendo y lo que resultaba de ello. Por eso se evalúa un proyecto.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una voluntaria te dice: Hice una lista con los nombres, las direcciones y los problemas de cada familia, y la pegué en el salón para que todos oren.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la quite: los datos de las familias se guardan con cuidado.", bien: true, explica: "Los datos de las familias se guardan con cuidado, también cuando se ora por ellas." },
              { texto: "Que está bien, porque es para orar y nadie va a hacer mal uso de ella.", explica: "Aunque sea para orar, los datos de las familias se guardan con cuidado." },
              { texto: "Que la deje, pero que tache los problemas y deje los nombres y direcciones.", explica: "Los nombres y las direcciones también son datos de las familias: se guardan con cuidado." },
              { texto: "Que mejor la suba al grupo de la iglesia, para que la vean más hermanos.", explica: "Así se expone más a las familias: sus datos se guardan con cuidado." },
            ],
            apoyo: "La privacidad: los datos de las familias se guardan con cuidado, y sus historias y sus fotos solo se usan con su permiso",
            ref: "Hageo 1:5",
            explica: "Medir lleva cuidar la privacidad: los datos de las familias se guardan con cuidado, y sus historias y sus fotos solo se usan con su permiso.",
          },
          {
            caso: "El coordinador de la despensa te dice: Este año repartimos mil cajas; con ese número ya sabemos que el proyecto funciona.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que también vean lo que cambia y escuchen a las familias.", bien: true, explica: "Las cajas son lo que hacemos; también se mide lo que cambia y se escuchan las voces de las personas servidas." },
              { texto: "Que tiene razón: con mil cajas ya se sabe que el proyecto funciona.", explica: "Mil cajas es lo que hacemos; falta ver lo que cambia, como si las familias consiguieron trabajo." },
              { texto: "Que publique ese número con fotos de las familias, para animar a todos.", explica: "Las fotos de las familias solo se usan con su permiso; y además del número, se mide lo que cambia." },
              { texto: "Que deje de contar, porque medir un proyecto es desconfiar de Dios.", explica: "Evaluar un proyecto no es desconfiar: es mirar con honestidad qué está pasando, aprender y mejorar." },
            ],
            apoyo: "Se mide lo que hacemos y lo que cambia, se escuchan las voces de las personas y se cuida su privacidad",
            ref: "Hageo 1:5",
            explica: "Las cajas son lo que hacemos. También se mide lo que cambia, como si las familias consiguieron trabajo, y se escuchan las voces de las personas servidas.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Las clases de inglés de la iglesia cumplen seis meses. El equipo quiere saber si están sirviendo de verdad",
            ref: "Hageo 1:5",
            titulo: "Las clases de inglés a los seis meses",
            relato: [
              "Coordinas las clases de inglés que la iglesia da a los vecinos. Ya cumplen seis meses, y el equipo quiere saber si están sirviendo de verdad.",
              "Tienes las listas de asistencia de cada mes y la prueba sencilla que los alumnos hicieron al principio.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo sabrán lo que aprendieron los alumnos?",
                opciones: [
                  { texto: "Con la misma prueba sencilla, ahora a los seis meses.", bien: true, explica: "Se hace una prueba sencilla al principio y a los seis meses, para ver lo que aprendieron." },
                  { texto: "Preguntando a los maestros si creen que los alumnos aprendieron.", explica: "Lo que digan los maestros ayuda, pero lo que aprendieron se ve con una prueba al principio y a los seis meses." },
                  { texto: "Contando cuántas clases se dieron: con eso ya se sabe todo.", explica: "Las clases son lo que hacemos; lo que aprendieron se mide con la prueba al principio y a los seis meses." },
                ],
                apoyo: "Paso 2, hacer una prueba sencilla al principio y a los seis meses, para ver lo que aprendieron",
                explica: "Se hace una prueba sencilla al principio y a los seis meses, para ver lo que aprendieron.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué les preguntan a los alumnos para ver lo que cambia?",
                opciones: [
                  { texto: "Qué cambió en su vida, como hablar con el médico o con la escuela.", bien: true, explica: "Lo que cambia se ve en la vida de las personas." },
                  { texto: "Cuántas clases faltaron este semestre y por qué no vinieron a todas.", explica: "La asistencia es lo que hacemos; lo que cambia se ve en su vida, como hablar con el médico o con la escuela." },
                  { texto: "Si conocen a otras personas que quieran entrar a las clases.", explica: "Eso puede servir para invitar, pero no mide lo que cambia en su vida." },
                ],
                apoyo: "Paso 3, preguntar a los alumnos qué cambió en su vida, como hablar con el médico o con la escuela",
                explica: "Lo que cambia se ve en la vida de las personas: si ya pueden hablar con el médico o con la escuela.",
              },
              {
                tipo: "situacion",
                pregunta: "Los maestros dicen que los grupos están muy mezclados y que el horario no les sirve a muchos. ¿Qué hacen?",
                opciones: [
                  { texto: "Ajustan los horarios o los grupos, y fortalecen lo que funciona.", bien: true, explica: "Lo que no funciona se ajusta, y lo que funciona se fortalece." },
                  { texto: "Dejan todo igual, porque cambiar el plan sería reconocer un error.", explica: "Evaluar es aprender y mejorar: lo que no funciona se ajusta." },
                  { texto: "Cierran las clases, porque si algo no funciona ya no tienen arreglo.", explica: "Lo que no funciona se ajusta, y lo que funciona se fortalece." },
                ],
                apoyo: "Los cambios en el plan: lo que no funciona se ajusta, y lo que funciona se fortalece",
                explica: "Es el paso 4 del ejemplo: preguntar a los maestros qué mejorarían, y ajustar los horarios o los grupos.",
              },
              {
                tipo: "explica",
                apoyo: "La privacidad: los datos de las familias se guardan con cuidado",
                clave: {
                  id: "pr-obra-social-3-6-a4-1",
                  tipo: "corta",
                  pregunta: "Vas a presentar al equipo los resultados de las clases. ¿Qué medirás, y qué cuidado tendrás con los datos de los alumnos?",
                  ideas: [
                    { id: "mide", peso: 50, texto: "Medir lo que hacemos, como la asistencia, y lo que cambia, como lo que aprendieron y lo que cambió en su vida.", formas: ["asistencia", "(cuantos|cuantas) (alumnos|vienen|siguen|vinieron|clases)", "prueba", "lo que aprendieron", "lo que (cambia|cambio)", "cambi* en su vida", "hablar con el medico", "con la escuela", "lo que hacemos"] },
                    { id: "privacidad", peso: 50, texto: "Guardar con cuidado sus datos y contar sus historias solo con su permiso.", formas: ["privacidad", "con (su|sus) permiso", "permiso", "datos (privados|personales)", "sin datos", "(guardar|guardo|guardare|guardamos|guardaremos) (con|bien|sus|los)", "(sus|los) datos (se guardan|con cuidado|guardados)", "confidencial*"] },
                  ],
                  modelo: "Mediré lo que hacemos, como la asistencia de cada mes, y lo que cambia: lo que aprendieron en la prueba y lo que cambió en su vida. Guardaré sus datos con cuidado y contaré sus historias solo con su permiso.",
                },
              },
            ],
          },
          {
            apoyo: "Lo que cambia: si los niños leen mejor, si las familias consiguieron trabajo, si los vecinos se conocen más",
            ref: "Hageo 1:5",
            titulo: "La tutoría al final del año escolar",
            relato: [
              "La tutoría del barrio termina su primer año escolar. El equipo quiere evaluarla antes de planear el año siguiente.",
              "Tienen las listas de asistencia, y los padres trajeron las notas de la escuela de sus hijos.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué muestran las listas de asistencia?",
                opciones: [
                  { texto: "Lo que hacemos: cuántos niños vinieron y cuántas tardes hubo.", bien: true, explica: "La asistencia muestra lo que hacemos." },
                  { texto: "Lo que cambia: si los niños leen mejor que al principio del año.", explica: "La asistencia muestra lo que hacemos; si leen mejor es lo que cambia, y se ve en otras cosas, como sus notas." },
                  { texto: "Todo lo que hace falta saber: con la asistencia ya se evalúa el año.", explica: "Se mide lo que hacemos y también lo que cambia, y se escuchan las voces de las personas." },
                ],
                apoyo: "Lo que hacemos: cuántas personas vinieron y cuántas clases o despensas se dieron",
                explica: "La asistencia es lo que hacemos. Lo que cambia se ve en la vida de los niños.",
              },
              {
                tipo: "situacion",
                pregunta: "¿A quiénes escuchan para evaluar la tutoría?",
                opciones: [
                  { texto: "A los niños, a los padres, a los voluntarios y a los maestros.", bien: true, explica: "Se escuchan las voces de las personas servidas, de los voluntarios, de los maestros y de los vecinos." },
                  { texto: "Solo a los voluntarios, que son los que conocen bien la tutoría.", explica: "También se escucha a las personas servidas, a los maestros y a los vecinos." },
                  { texto: "A nadie: los números de la asistencia y las notas ya lo dicen todo.", explica: "Las voces también se miden: lo que dicen las personas servidas, los voluntarios, los maestros y los vecinos." },
                ],
                apoyo: "Las voces: lo que dicen las personas servidas, los voluntarios, los maestros y los vecinos",
                explica: "Se escuchan las voces de las personas servidas, de los voluntarios, de los maestros y de los vecinos.",
              },
              {
                tipo: "situacion",
                pregunta: "Un voluntario quiere pegar en la entrada las notas de cada niño, para que todos vean el avance. ¿Qué haces?",
                opciones: [
                  { texto: "Le digo que no: los datos de las familias se guardan con cuidado.", bien: true, explica: "Las notas de los niños son datos de las familias: se guardan con cuidado." },
                  { texto: "Le digo que sí, pero solo las notas de los niños que mejoraron mucho.", explica: "También esas notas son datos de las familias: se guardan con cuidado." },
                  { texto: "Le digo que sí, porque las notas buenas animan a todos los niños del barrio.", explica: "Los datos de las familias se guardan con cuidado, aunque la intención sea animar." },
                ],
                apoyo: "La privacidad: los datos de las familias se guardan con cuidado, y sus historias y sus fotos solo se usan con su permiso",
                explica: "Las notas de los niños son datos de las familias: se guardan con cuidado.",
              },
              {
                tipo: "explica",
                apoyo: "Los cambios en el plan: lo que no funciona se ajusta, y lo que funciona se fortalece",
                clave: {
                  id: "pr-obra-social-3-6-a4-2",
                  tipo: "corta",
                  pregunta: "Al evaluar el año, el equipo ve que los martes vienen muy pocos niños, pero los jueves la tutoría va muy bien. ¿Qué hacen con el plan?",
                  ideas: [
                    { id: "ajusta", peso: 50, texto: "Ajustar lo que no funciona, como el día de los martes.", formas: ["ajust*", "cambi* (el|los|de) (dia|martes|horario)", "otro dia", "(mover|movemos|moveremos|pasar|pasamos) (el|los) martes", "mejor* (el|los) martes", "(quitar|quitamos|quitaremos) (el|los) martes"] },
                    { id: "fortalece", peso: 50, texto: "Fortalecer lo que funciona, como los jueves.", formas: ["fortalec*", "refuerz*", "reforz*", "(seguir|seguimos|seguiremos|sigue|siga|mantener|mantenemos|mantendremos) con (el|los) jueves", "(mantener|mantenemos|mantendremos|cuidar|cuidamos|cuidaremos) (el|los) jueves", "(mas|otro|otros) jueves"] },
                  ],
                  modelo: "Ajustamos lo que no funciona: cambiamos el día de los martes o vemos por qué vienen pocos niños. Y fortalecemos lo que funciona: seguimos con los jueves y los cuidamos.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre cómo contar lo que Dios hizo en un proyecto: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Las historias de las personas son suyas: se cuentan solo con su permiso.", verdad: true, explica: "Así lo dice la lección: las historias de las personas son suyas, y se cuentan solo con su permiso.", apoyo: "las historias de las personas son suyas: se cuentan solo con su permiso" },
              { texto: "Para animar a la iglesia, se pueden publicar fotos de las familias sin preguntarles.", verdad: false, explica: "Publicar fotos sin preguntar es medir para presumir; para aprender y celebrar, se cuentan historias con permiso, cuidando su dignidad.", apoyo: "Para presumir: se publican fotos de las familias sin preguntar" },
              { texto: "Al celebrar, se cuenta a la iglesia y al barrio lo que Dios hizo, y se da gracias a los que ayudaron.", verdad: true, explica: "Es la celebración: se cuenta lo que Dios hizo y se da gracias a los que ayudaron.", apoyo: "La celebración: se cuenta a la iglesia y al barrio lo que Dios hizo, y se da gracias a los que ayudaron" },
            ],
          },
          {
            consigna: "Sobre la humildad y el permiso al celebrar el cambio: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Cuando el proyecto sale bien, el mérito es del equipo que trabajó.", verdad: false, explica: "Así se mide para presumir; para aprender, se dan gracias a Dios, que da el crecimiento.", apoyo: "Para presumir: el mérito es del equipo. Para aprender: se dan gracias a Dios, que da el crecimiento" },
              { texto: "Medimos con humildad: hacemos nuestra parte y reconocemos que el fruto viene de Dios.", verdad: true, explica: "«Yo planté, Apolos regó; pero el crecimiento lo ha dado Dios».", apoyo: "Medimos con humildad: hacemos nuestra parte y reconocemos que el fruto viene de Dios" },
              { texto: "Para contar en el culto la historia de un alumno sin su permiso, basta con quitarle el apellido.", verdad: false, explica: "Se le pide permiso para contar su historia, y se cuenta sin datos privados.", apoyo: "Paso 5, pedir permiso a dos alumnos para contar su historia en el culto, sin datos privados" },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Contar a la iglesia y al barrio lo que Dios hizo, con humildad y con permiso",
            ref: "Salmos 126:3",
            clave: {
              id: "pr-obra-social-3-6-a6-1",
              tipo: "corta",
              pregunta: "Las clases de inglés van bien. ¿Cómo contarías en el culto lo que Dios hizo, y qué cuidado tendrías con las historias de los alumnos?",
              ideas: [
                { id: "gracias", peso: 50, texto: "Con humildad: dando gracias a Dios, que da el crecimiento, y a los que ayudaron.", formas: ["gracias a dios", "(dar|doy|damos|daria|dariamos|dando|dare|daremos) gracias", "dios (da|dio|ha) (el|dado)", "el crecimiento", "grandes cosas", "fruto viene de dios", "sin presumir", "no (presumir|presumo|presumimos|presumiria)", "gloria a dios", "con humildad"] },
                { id: "permiso", peso: 50, texto: "Con permiso: contando solo las historias que los alumnos dejaron contar, sin datos privados.", formas: ["permiso", "sin datos", "datos privados", "(cuid*|respet*) (su|sus) (dignidad|privacidad|datos)", "privacidad", "dignidad"] },
              ],
              modelo: "Daría gracias a Dios, porque el crecimiento lo da él, y también a los voluntarios. Contaría la historia de dos alumnos solo con su permiso y sin datos privados, sin presumir del equipo.",
            },
          },
          {
            apoyo: "Para presumir: se publican fotos de las familias sin preguntar. Para aprender y celebrar: se cuentan historias con permiso, cuidando su dignidad",
            ref: "1 Corintios 3:6",
            clave: {
              id: "pr-obra-social-3-6-a6-2",
              tipo: "corta",
              pregunta: "Un voluntario quiere grabar un video para las redes con las familias de la despensa, para mostrar lo que logró el equipo. ¿Qué le aconsejas?",
              ideas: [
                { id: "permiso", peso: 50, texto: "Que solo use sus historias y sus fotos con su permiso, cuidando su dignidad.", formas: ["permiso", "(pregunt*|pedir*|pida|pidan|pide) (a|primero|antes)", "dignidad", "privacidad", "sin datos"] },
                { id: "dios", peso: 50, texto: "Que el mérito no es del equipo: se dan gracias a Dios, que da el crecimiento.", formas: ["gracias a dios", "(dar|demos|damos|den|de|dando) gracias", "dios (da|dio|ha) (el|dado)", "el crecimiento", "merito es de dios", "merito no es del equipo", "no es del equipo", "fruto viene de dios", "grandes cosas", "sin presumir", "no (presumir|presuma|presuman)"] },
              ],
              modelo: "Le aconsejo que solo grabe a las familias que den su permiso, cuidando su dignidad. Y que el mérito no es del equipo: damos gracias a Dios, que da el crecimiento.",
            },
          },
        ],
      },
    ],
  },
};
