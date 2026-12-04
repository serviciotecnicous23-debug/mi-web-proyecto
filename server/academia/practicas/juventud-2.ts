/**
 * Las prácticas de la materia `juventud-2` (especialidad Juventud): cosmovisión cristiana y cultura. Hechas solo con lo
 * que dice cada lección (server/academia/contenido/juventud-2.ts), con la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien acompaña a jóvenes ante las ideas de su cultura. Donde los cristianos difieren, solo se
 * pregunta lo que la lección afirma: la idea de que el ser humano es solo un animal más, producto del azar (lección 1),
 * se mira únicamente con los cuatro actos de la lección, y sobre la ciencia (lección 6) solo va lo que dice la lección:
 * muchos científicos han sido creyentes, y la Biblia y la ciencia responden preguntas distintas. Ninguna actividad toca
 * la edad de la tierra, el origen de las especies ni la política. La lección 3 enseña el diseño de Dios para la sexualidad como lo dice el
 * artículo 14 de la declaración de fe (que no está por confirmar): se pregunta con las palabras de la lección y siempre
 * junto con el acompañamiento, sin burla y sin rechazo. El 988 (lección 3) y la imagen íntima de un menor, que nunca se
 * comparte ni se guarda y se avisa a los padres y a las autoridades (lección 4), van como los dice la lección.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_JUVENTUD_2: PracticasMateria = {
  materia: "juventud-2",
  mision: {
    titulo: "Pensar a la luz de Cristo: un retiro para tus jóvenes",
    intro:
      "Tu iglesia te pidió preparar un retiro para los jóvenes, que cada día escuchan ideas distintas en la escuela, en las canciones y en las redes. Vas a ayudarles a mirar el mundo con la historia de la Biblia en cuatro actos, a ver lo que tienen de verdad las cosmovisiones de hoy y lo que les falta, a recibir su identidad en Cristo, a usar la tecnología con sabiduría, a discernir lo que escuchan y miran, y a responder las preguntas difíciles con verdad y amor. Repasa las seis lecciones para tener listo cada taller.",
    cierre:
      "Ya puedes acompañar a tus jóvenes ante las ideas de su cultura: mirar cada idea con la creación, la caída, la redención y la consumación; reconocer lo que tiene de verdad y lo que le falta; recordarles que valen porque Dios los hizo y los ama; ayudarlos sin vergüenza en las redes; enseñarles a examinarlo todo y a crear; y responder con mansedumbre y reverencia. No se trata de no pensar, sino de pensar a la luz de Cristo.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Qué es una cosmovisión
    "juventud-2-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué es una cosmovisión?", reverso: "La manera en que alguien mira el mundo.", apoyo: "Una cosmovisión es la manera en que alguien mira el mundo" },
              { frente: "¿Por qué se dice que todos tienen una cosmovisión?", reverso: "Porque todos miramos el mundo con unos lentes, aunque no nos demos cuenta.", apoyo: "Todos miramos el mundo con unos lentes, aunque no nos demos cuenta" },
              { frente: "¿Qué cuatro preguntas responde una cosmovisión?", reverso: "De dónde venimos, qué salió mal, si hay solución y hacia dónde vamos.", apoyo: "Esos lentes responden preguntas grandes: de dónde venimos, qué salió mal, si hay solución y hacia dónde vamos" },
              { frente: "¿Cómo responde la Biblia esas cuatro preguntas?", reverso: "Con su historia en cuatro actos: creación, caída, redención y consumación.", apoyo: "La Biblia las responde con su historia en cuatro actos: creación, caída, redención y consumación" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pide Pablo en Romanos 12:2?", reverso: "Que no nos conformemos a este siglo, sino que renovemos nuestro entendimiento.", apoyo: "El creyente no se conforma a este siglo, sino que renueva su entendimiento" },
              { frente: "¿Qué cambia la fe, además de lo que hacemos los domingos?", reverso: "La manera de pensar sobre todo.", apoyo: "La fe no cambia solo lo que hacemos los domingos: cambia la manera de pensar sobre todo" },
              { frente: "Según 2 Corintios 10:5, ¿qué hace el creyente con todo pensamiento?", reverso: "Lo lleva cautivo a la obediencia a Cristo.", apoyo: "lleva cautivo todo pensamiento a la obediencia a Cristo" },
              { frente: "¿Pensar con la Biblia es dejar de pensar?", reverso: "No: se trata de pensar a la luz de Cristo.", apoyo: "No se trata de no pensar, sino de pensar a la luz de Cristo" },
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
            consigna: "Completa qué es una cosmovisión.",
            texto: "Una cosmovisión es la manera en que alguien [[mira]] el [[mundo]], y responde cuatro [[preguntas]]: de dónde venimos, qué salió mal, si hay solución y hacia dónde vamos.",
            distractores: ["ignora", "espejo", "leyes"],
            errores: {
              ignora: "Una cosmovisión es la manera en que alguien mira el mundo: todos lo miramos con unos lentes.",
              espejo: "Una cosmovisión es la manera de mirar el mundo, no un espejo para mirarse a uno mismo.",
              leyes: "Una cosmovisión responde cuatro preguntas grandes, como de dónde venimos y hacia dónde vamos.",
            },
            apoyo: "Una cosmovisión es la manera en que alguien mira el mundo, y responde cuatro preguntas: de dónde venimos, qué salió mal, si hay solución y hacia dónde vamos",
            ref: "Romanos 12:2",
            explica: "Una cosmovisión es la manera en que alguien mira el mundo, y responde cuatro preguntas grandes: de dónde venimos, qué salió mal, si hay solución y hacia dónde vamos.",
          },
          {
            consigna: "Completa por qué todos tienen una cosmovisión.",
            texto: "Todos tenemos una cosmovisión: miramos el mundo con unos [[lentes]] que responden preguntas [[grandes]], como de dónde [[venimos]] y hacia dónde vamos.",
            distractores: ["guantes", "pequeñas", "huimos"],
            errores: {
              guantes: "La lección habla de unos lentes: la manera de mirar el mundo.",
              "pequeñas": "Esos lentes responden preguntas grandes, como de dónde venimos y hacia dónde vamos.",
              huimos: "La primera pregunta es de dónde venimos, y la Biblia la responde con la creación.",
            },
            apoyo: "Todos miramos el mundo con unos lentes, aunque no nos demos cuenta",
            explica: "Todos tenemos una cosmovisión, aunque no nos demos cuenta: miramos el mundo con unos lentes que responden preguntas grandes, como de dónde venimos, qué salió mal, si hay solución y hacia dónde vamos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada pregunta grande con el acto de la historia bíblica que la responde.",
            pares: [
              ["¿De dónde venimos?", "La creación"],
              ["¿Qué salió mal?", "La caída"],
              ["¿Hay solución?", "La redención"],
              ["¿Hacia dónde vamos?", "La consumación"],
            ],
            apoyo: "La Biblia las responde con su historia en cuatro actos: creación, caída, redención y consumación",
            explica: "La creación responde de dónde venimos; la caída, qué salió mal; la redención, si hay solución; y la consumación, hacia dónde vamos.",
          },
          {
            consigna: "Une cada acto de la historia bíblica con lo que pasa en él.",
            pares: [
              ["La creación", "Dios hizo todo bueno, y al ser humano a su imagen"],
              ["La caída", "El pecado dañó la relación con Dios, con los demás y con la creación"],
              ["La redención", "Dios envió a su Hijo para rescatarnos"],
              ["La consumación", "Cristo volverá y la creación será libertada"],
            ],
            apoyo: "¿Qué salió mal? La caída: el pecado dañó la relación con Dios, con los demás y con la creación",
            ref: "Romanos 8:21",
            explica: "En la creación, Dios hizo todo bueno; en la caída, el pecado dañó la relación con Dios, con los demás y con la creación; en la redención, Dios envió a su Hijo; y en la consumación, Cristo volverá y la creación será libertada.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena los cuatro actos de la historia de la Biblia, del primero al último.",
            eventos: [
              { texto: "Dios hace todo bueno, y al ser humano a su imagen", fecha: "La creación" },
              { texto: "El ser humano cree otra historia sobre Dios y desobedece", fecha: "La caída" },
              { texto: "Dios envía a su Hijo para rescatarnos", fecha: "La redención" },
              { texto: "Cristo vuelve y la creación es libertada", fecha: "La consumación" },
            ],
            apoyo: "¿Hacia dónde vamos? La consumación: Cristo volverá y la creación será libertada",
            ref: "Génesis 3:6",
            explica: "Primero la creación: Dios hizo todo bueno. Después la caída: antes de desobedecer, el ser humano creyó otra historia sobre Dios. Luego la redención: Dios envió a su Hijo para rescatarnos. Y al final la consumación: Cristo volverá.",
          },
          {
            consigna: "Ordena en el tiempo lo que cuenta la historia de la Biblia, del primer acto al último.",
            eventos: [
              { texto: "Dios crea al ser humano a su imagen", fecha: "La creación" },
              { texto: "El pecado daña la relación con Dios y con los demás", fecha: "La caída" },
              { texto: "Cristo viene a restaurar la imagen de Dios en nosotros", fecha: "La redención" },
              { texto: "La creación es libertada y vivimos con Dios para siempre", fecha: "La consumación" },
            ],
            apoyo: "¿Hay solución? La redención: Dios envió a su Hijo para rescatarnos y hacer nuevas todas las cosas",
            ref: "Romanos 8:21",
            explica: "La historia de la Biblia va de la creación a la caída, de la caída a la redención en Cristo, y de la redención a la consumación, cuando «la creación misma será libertada de la esclavitud de corrupción».",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre cómo se mira con los cuatro actos la idea de que el ser humano es solo un animal más: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La creación enseña que cada persona tiene un valor que no depende de lo que haga.", verdad: true, explica: "La Biblia dice que Dios creó al ser humano a su imagen; por eso cada persona tiene un valor que no depende de lo que haga.", apoyo: "por eso cada persona tiene un valor que no depende de lo que haga" },
              { texto: "Si el ser humano a veces actúa como un animal, es porque ese es su diseño.", verdad: false, explica: "El ser humano puede actuar como un animal porque el pecado dañó su corazón, pero eso no es su diseño.", apoyo: "es verdad que el ser humano puede actuar como un animal, porque el pecado dañó su corazón, pero eso no es su diseño" },
              { texto: "La consumación enseña que nuestro destino es la vida con Dios para siempre.", verdad: true, explica: "Nuestro destino no es desaparecer, sino la vida con Dios para siempre.", apoyo: "nuestro destino no es desaparecer, sino la vida con Dios para siempre" },
            ],
          },
          {
            consigna: "Sobre lo que se concluye al mirar esa idea con los cuatro actos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La idea de que el ser humano es solo un animal más tiene algo de verdad sobre el pecado.", verdad: true, explica: "Tiene algo de verdad sobre el pecado, pero le falta lo más importante: Dios y su propósito.", apoyo: "Conclusión: la idea tiene algo de verdad sobre el pecado, pero le falta lo más importante: Dios y su propósito" },
              { texto: "La idea de que el ser humano es solo un animal más explica todo lo que somos.", verdad: false, explica: "A esa idea le falta lo más importante: Dios y su propósito.", apoyo: "le falta lo más importante: Dios y su propósito" },
              { texto: "La redención enseña que la imagen de Dios en nosotros ya no se puede restaurar.", verdad: false, explica: "Cristo vino a restaurar la imagen de Dios en nosotros.", apoyo: "Paso 3, la redención: Cristo vino a restaurar la imagen de Dios en nosotros" },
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
            apoyo: "Ejemplo resuelto: mirar una idea con los cuatro actos",
            titulo: "Solo un animal más",
            relato: [
              "Eres líder de jóvenes. Al terminar la reunión, Andrés, de dieciséis años, se acerca a hablar contigo.",
              "Te cuenta que un compañero le dijo que el ser humano es solo un animal más, producto del azar. Desde entonces se pregunta si su vida vale algo.",
              "Decides mirar esa idea con él, usando los cuatro actos de la historia de la Biblia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Primero, ¿qué le dices desde la creación?",
                opciones: [
                  { texto: "Que Dios lo creó a su imagen, y su valor no depende de lo que haga.", bien: true, explica: "La Biblia dice que Dios creó al ser humano a su imagen; por eso cada persona tiene un valor que no depende de lo que haga." },
                  { texto: "Que vale según lo que logre en la escuela, en el deporte y en el trabajo.", explica: "Cada persona tiene un valor que no depende de lo que haga: Dios la creó a su imagen." },
                  { texto: "Que la Biblia no dice nada sobre el valor que tiene cada persona.", explica: "La Biblia dice que Dios creó al ser humano a su imagen, y por eso cada persona tiene valor." },
                ],
                apoyo: "Paso 1, la creación: la Biblia dice que Dios creó al ser humano a su imagen; por eso cada persona tiene un valor que no depende de lo que haga",
                explica: "El primer acto responde de dónde venimos: Dios creó al ser humano a su imagen, y por eso cada persona tiene un valor que no depende de lo que haga.",
              },
              {
                tipo: "situacion",
                pregunta: "Andrés te dice: Pero es cierto que a veces actuamos como animales. ¿Qué le respondes desde la caída?",
                opciones: [
                  { texto: "Que es verdad, porque el pecado dañó el corazón, pero ese no es su diseño.", bien: true, explica: "Es verdad que el ser humano puede actuar como un animal, porque el pecado dañó su corazón, pero eso no es su diseño." },
                  { texto: "Que no es verdad: el ser humano nunca actúa mal, porque Dios lo hizo bueno.", explica: "El pecado dañó el corazón humano: por eso puede actuar como un animal." },
                  { texto: "Que tiene razón, y que eso muestra que fue diseñado para vivir siempre así.", explica: "El ser humano puede actuar como un animal por el pecado, pero eso no es su diseño." },
                ],
                apoyo: "Paso 2, la caída: es verdad que el ser humano puede actuar como un animal, porque el pecado dañó su corazón, pero eso no es su diseño",
                explica: "La caída explica qué salió mal: el pecado dañó el corazón humano, pero eso no es el diseño de Dios.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices desde la redención y la consumación?",
                opciones: [
                  { texto: "Que Cristo restaura en él la imagen de Dios, y lo espera la vida con Dios.", bien: true, explica: "Cristo vino a restaurar la imagen de Dios en nosotros, y nuestro destino es la vida con Dios para siempre." },
                  { texto: "Que al final todos vamos a desaparecer, así que importa solo vivir el presente.", explica: "Nuestro destino no es desaparecer, sino la vida con Dios para siempre." },
                  { texto: "Que tiene que restaurar la imagen de Dios en sí mismo con su propio esfuerzo.", explica: "Es Cristo quien vino a restaurar la imagen de Dios en nosotros." },
                ],
                apoyo: "Paso 4, la consumación: nuestro destino no es desaparecer, sino la vida con Dios para siempre",
                explica: "Cristo vino a restaurar la imagen de Dios en nosotros, y nuestro destino no es desaparecer, sino la vida con Dios para siempre.",
              },
              {
                tipo: "explica",
                apoyo: "Conclusión: la idea tiene algo de verdad sobre el pecado, pero le falta lo más importante: Dios y su propósito",
                clave: {
                  id: "pr-juventud-2-1-a6-1",
                  tipo: "corta",
                  pregunta: "Para terminar, ¿qué conclusión le das a Andrés sobre la idea que escuchó?",
                  ideas: [
                    { id: "verdad", peso: 50, texto: "La idea tiene algo de verdad sobre el pecado: el ser humano puede actuar como un animal, porque el pecado dañó su corazón.", formas: ["algo de verdad", "parte de verdad", "un poco de verdad", "verdad sobre el pecado", "tiene (razon|verdad) en", "pecado dan*", "actu* como (un|los) animal*", "como animal*", "cierto que el pecado", "algo cierto"] },
                    { id: "falta", peso: 50, texto: "Pero le falta lo más importante: Dios y su propósito.", formas: ["le falta", "falta dios", "lo mas importante", "sin dios", "olvida a dios", "deja (fuera|afuera) a dios", "dios y su proposito", "su proposito", "proposito de dios"] },
                  ],
                  errores: [
                    { id: "toda", texto: "La idea tiene algo de verdad, pero le falta lo más importante: Dios y su propósito.", formas: ["(es|esta) (toda|totalmente|completamente) (verdad|cierta|correcta)", "no le falta nada", "es toda verdad"], anula: "falta" },
                  ],
                  modelo: "Le digo que la idea tiene algo de verdad sobre el pecado, porque el ser humano puede actuar como un animal, pero le falta lo más importante: Dios y su propósito.",
                },
              },
            ],
          },
          {
            apoyo: "Enseña a los jóvenes a hacer las cuatro preguntas ellos mismos",
            titulo: "Una frase en la reunión",
            relato: [
              "Eres líder de jóvenes. En la reunión del viernes, Valeria lee una frase que vio en las redes: el ser humano es solo un animal más, producto del azar.",
              "Varios jóvenes se quedan callados y te miran, esperando que les digas qué pensar.",
              "Quieres que aprendan a mirar ellos mismos esa idea con la historia de la Biblia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Les propones hacer juntos las cuatro preguntas de la historia bíblica.", bien: true, explica: "Enseña a los jóvenes a hacer las cuatro preguntas ellos mismos." },
                  { texto: "Les dices tú qué pensar de esa frase y pasas enseguida a otro tema de la reunión.", explica: "Un joven que aprende a pensar con la historia de la Biblia no necesita que le digas qué pensar de cada cosa nueva que aparezca." },
                  { texto: "Les pides que no piensen en esas ideas, para que no les entren dudas.", explica: "No se trata de no pensar, sino de pensar a la luz de Cristo." },
                ],
                apoyo: "Enseña a los jóvenes a hacer las cuatro preguntas ellos mismos",
                explica: "El líder enseña a los jóvenes a hacer las cuatro preguntas ellos mismos: de dónde venimos, qué salió mal, si hay solución y hacia dónde vamos.",
              },
              {
                tipo: "situacion",
                pregunta: "Un joven pregunta: ¿De dónde venimos, según la Biblia? ¿Qué responden juntos con el primer acto?",
                opciones: [
                  { texto: "Que Dios creó al ser humano a su imagen e hizo todo bueno.", bien: true, explica: "La creación responde de dónde venimos: Dios hizo todo bueno, y al ser humano a su imagen." },
                  { texto: "Que venimos del azar, como dice la frase que leyó Valeria en las redes.", explica: "La Biblia responde de dónde venimos con la creación: Dios hizo al ser humano a su imagen." },
                  { texto: "Que eso no importa: lo único que cuenta es lo que hacemos hoy.", explica: "De dónde venimos es una de las cuatro preguntas grandes, y la Biblia la responde con la creación." },
                ],
                apoyo: "¿De dónde venimos? La creación: Dios hizo todo bueno, y al ser humano a su imagen",
                explica: "La creación responde de dónde venimos: Dios hizo todo bueno, y al ser humano a su imagen.",
              },
              {
                tipo: "situacion",
                pregunta: "Otra joven dice: Entonces esa frase no tiene nada de verdad. ¿Qué le ayudas a ver?",
                opciones: [
                  { texto: "Que dice algo verdadero sobre el pecado, pero le falta Dios y su propósito.", bien: true, explica: "La idea tiene algo de verdad sobre el pecado, pero le falta lo más importante: Dios y su propósito." },
                  { texto: "Que tiene razón: esa frase no tiene nada que ver con lo que vivimos los jóvenes.", explica: "Es verdad que el ser humano puede actuar como un animal, porque el pecado dañó su corazón." },
                  { texto: "Que la frase es verdad en todo, porque el pecado es el diseño del ser humano.", explica: "El pecado dañó el corazón humano, pero eso no es su diseño." },
                ],
                apoyo: "Conclusión: la idea tiene algo de verdad sobre el pecado, pero le falta lo más importante: Dios y su propósito",
                explica: "Es verdad que el ser humano puede actuar como un animal, porque el pecado dañó su corazón; pero a la idea le falta lo más importante: Dios y su propósito.",
              },
              {
                tipo: "explica",
                apoyo: "Un joven que aprende a pensar con la historia de la Biblia no necesita que le digas qué pensar de cada cosa nueva que aparezca",
                clave: {
                  id: "pr-juventud-2-1-a6-2",
                  tipo: "corta",
                  pregunta: "¿Por qué es mejor que tus jóvenes aprendan a hacer ellos mismos las cuatro preguntas?",
                  ideas: [
                    { id: "pensar", peso: 50, texto: "Porque así aprenden a pensar con la historia de la Biblia.", formas: ["pensar con la (historia|biblia)", "aprend* a pensar", "piens* con la (historia|biblia)", "pensar por (si|ellos) mismos", "pensar a la luz de cristo"] },
                    { id: "nueva", peso: 50, negativa: true, texto: "Y no necesitan que les digas qué pensar de cada cosa nueva que aparezca.", formas: ["cada cosa nueva", "cosas nuevas", "idea* nueva*", "lo que aparezca", "sin depender", "que (les|le) (digan|digas|diga) que pensar", "(les|le) (diga|digas|digan) que pensar"] },
                  ],
                  errores: [
                    { id: "decir", texto: "Un joven que aprende a pensar con la historia de la Biblia no necesita que le digas qué pensar.", formas: ["necesitan que (les|le) (digan|digas|diga) que pensar", "mejor (decirles|darles) que pensar"], anula: "nueva" },
                  ],
                  modelo: "Porque así aprenden a pensar con la historia de la Biblia, y no necesitan que les diga qué pensar de cada cosa nueva que aparezca en la escuela o en las redes.",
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
            apoyo: "Todos miramos el mundo con unos lentes, aunque no nos demos cuenta",
            ref: "Romanos 12:2",
            clave: {
              id: "pr-juventud-2-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es una cosmovisión, y por qué se dice que todos tienen una?",
              ideas: [
                { id: "mirar", peso: 40, texto: "Es la manera en que alguien mira el mundo.", formas: ["mira* el mundo", "ve* el mundo", "ver el mundo", "(manera|forma) de (mirar|ver|entender)", "(ver|mirar|entender) la vida", "mira* la vida", "como (vemos|miramos|ve|mira|ven|miran) el mundo"] },
                { id: "preguntas", peso: 30, texto: "Responde cuatro preguntas: de dónde venimos, qué salió mal, si hay solución y hacia dónde vamos.", formas: ["de donde venimos", "que salio mal", "hay solucion", "hacia donde vamos", "cuatro preguntas", "preguntas grandes"] },
                { id: "todos", peso: 30, texto: "Todos tienen una, porque todos miramos el mundo con unos lentes, aunque no nos demos cuenta.", formas: ["lentes", "todos (miramos|tenemos|vemos)", "todo el mundo (tiene|mira)", "aunque no (nos|se) (demos|den|damos) cuenta", "sin (darnos|darse) cuenta"] },
              ],
              modelo: "Una cosmovisión es la manera en que alguien mira el mundo, y responde cuatro preguntas: de dónde venimos, qué salió mal, si hay solución y hacia dónde vamos. Todos tenemos una, porque miramos el mundo con unos lentes, aunque no nos demos cuenta.",
            },
          },
          {
            apoyo: "La Biblia las responde con su historia en cuatro actos: creación, caída, redención y consumación",
            clave: {
              id: "pr-juventud-2-1-a7-2",
              tipo: "corta",
              pregunta: "Un joven te dice: Yo no tengo ninguna cosmovisión; solo vivo mi vida. ¿Qué le explicas?",
              ideas: [
                { id: "todos", peso: 40, texto: "Que todos miramos el mundo con unos lentes, aunque no nos demos cuenta: todos tenemos una cosmovisión.", formas: ["lentes", "todos (miramos|tenemos|vemos)", "todo el mundo (tiene|mira)", "aunque no (te|nos|se) (des|demos|den|damos) cuenta", "sin (darte|darnos|darse) cuenta", "tambien (tienes|tiene) una"] },
                { id: "preguntas", peso: 30, texto: "Esos lentes responden preguntas grandes: de dónde venimos, qué salió mal, si hay solución y hacia dónde vamos.", formas: ["de donde venimos", "que salio mal", "hay solucion", "hacia donde vamos", "cuatro preguntas", "preguntas grandes"] },
                { id: "biblia", peso: 30, texto: "La Biblia las responde con su historia en cuatro actos: creación, caída, redención y consumación.", formas: ["cuatro actos", "creacion caida", "la caida", "redencion", "consumacion", "historia de la biblia", "historia biblica"] },
              ],
              modelo: "Le explico que él también tiene una, porque todos miramos el mundo con unos lentes, aunque no nos demos cuenta. Esos lentes responden de dónde venimos, qué salió mal, si hay solución y hacia dónde vamos, y la Biblia lo responde con cuatro actos: creación, caída, redención y consumación.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Las cosmovisiones de hoy
    "juventud-2-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué cree el materialismo?", reverso: "Que solo existe lo que se ve y se mide.", apoyo: "El materialismo: solo existe lo que se ve y se mide" },
              { frente: "¿Con qué frase se resume el relativismo?", reverso: "Cada uno tiene su verdad.", apoyo: "El relativismo: cada uno tiene su verdad" },
              { frente: "¿Qué pide el individualismo?", reverso: "Sé fiel a ti mismo.", apoyo: "El individualismo: sé fiel a ti mismo" },
              { frente: "¿Qué dice el consumismo?", reverso: "Eres lo que tienes.", apoyo: "El consumismo: eres lo que tienes" },
              { frente: "¿Qué cree la espiritualidad sin Dios personal?", reverso: "Que todo es energía.", apoyo: "La espiritualidad sin Dios personal: todo es energía" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿De qué advierte Pablo en Colosenses 2:8?", reverso: "De que nadie nos engañe con filosofías que no son según Cristo.", apoyo: "Pablo advierte que nadie nos engañe con filosofías que no son según Cristo" },
              { frente: "Según la lección, ¿el problema es pensar en las ideas de la cultura?", reverso: "No: el problema es pensar sin Cristo.", apoyo: "El problema no es pensar, sino pensar sin Cristo" },
              { frente: "¿Dónde escuchan los jóvenes las ideas de otras cosmovisiones?", reverso: "En la escuela, en las canciones y en las redes.", apoyo: "Los jóvenes escuchan cada día ideas que vienen de cosmovisiones distintas, en la escuela, en las canciones y en las redes" },
              { frente: "¿Qué tienen en común las cosmovisiones de hoy?", reverso: "Tienen algo de verdad, pero les falta Dios y su propósito.", apoyo: "tienen algo de verdad, pero les falta Dios y su propósito" },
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
            consigna: "¿De qué cosmovisión habla cada frase? Lleva cada frase a su grupo.",
            grupos: ["El materialismo", "El relativismo", "El consumismo"],
            frases: [
              { texto: "Solo existe lo que se ve y se mide", grupo: 0 },
              { texto: "Valora la ciencia, pero le falta el sentido de la vida", grupo: 0 },
              { texto: "Cada uno tiene su verdad", grupo: 1 },
              { texto: "Pide humildad, pero si nada es verdad, esa frase tampoco lo es", grupo: 1 },
              { texto: "En Israel, «cada uno hacía lo que bien le parecía»", grupo: 1, explica: "La lección dice que el relativismo no es nuevo: en un tiempo oscuro de Israel, cada uno hacía lo que bien le parecía." },
              { texto: "Eres lo que tienes", grupo: 2 },
              { texto: "Ve que las cosas son buenas, pero promete una felicidad que no da", grupo: 2 },
            ],
            apoyo: "Las cosmovisiones de hoy, como el materialismo, el relativismo, el individualismo, el consumismo y la espiritualidad sin un Dios personal, tienen algo de verdad, pero les falta Dios y su propósito",
            ref: "Jueces 21:25",
            explica: "El materialismo dice que solo existe lo que se ve y se mide; el relativismo, que cada uno tiene su verdad, como cuando en Israel cada uno hacía lo que bien le parecía; y el consumismo, que eres lo que tienes.",
          },
          {
            consigna: "¿De qué cosmovisión habla cada frase? Lleva cada frase a su grupo.",
            grupos: ["El individualismo", "El consumismo", "La espiritualidad sin Dios personal"],
            frases: [
              { texto: "Sé fiel a ti mismo", grupo: 0 },
              { texto: "Recuerda que cada persona importa", grupo: 0 },
              { texto: "Pone al yo en el lugar de Dios", grupo: 0 },
              { texto: "Promete una felicidad que no puede dar", grupo: 1 },
              { texto: "Juan lo describe: «los deseos de los ojos, y la vanagloria de la vida»", grupo: 1, explica: "La lección dice que así describe Juan el corazón del consumismo y del orgullo." },
              { texto: "Todo es energía", grupo: 2 },
              { texto: "Ve algo más que la materia, pero no conoce al Dios que habla y ama", grupo: 2 },
            ],
            apoyo: "El individualismo: sé fiel a ti mismo. Tiene razón en que cada persona importa, pero pone al yo en el lugar de Dios",
            ref: "1 Juan 2:15-17",
            explica: "El individualismo dice sé fiel a ti mismo y pone al yo en el lugar de Dios; el consumismo promete una felicidad que no puede dar; y la espiritualidad sin Dios personal dice que todo es energía.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada cosmovisión con lo que tiene de verdad.",
            pares: [
              ["El materialismo", "Valora la ciencia"],
              ["El relativismo", "Pide humildad"],
              ["El individualismo", "Ve que cada persona importa"],
              ["El consumismo", "Ve que las cosas son buenas"],
              ["La espiritualidad sin Dios personal", "Ve que hay algo más que la materia"],
            ],
            apoyo: "Tiene razón en valorar la ciencia, pero le falta Dios y el sentido de la vida",
            explica: "Cada una tiene algo de verdad: el materialismo valora la ciencia; el relativismo pide humildad; el individualismo ve que cada persona importa; el consumismo, que las cosas son buenas; y la espiritualidad sin Dios personal, que hay algo más que la materia.",
          },
          {
            consigna: "Une cada cosmovisión con lo que le falta.",
            pares: [
              ["El materialismo", "Le faltan Dios y el sentido de la vida"],
              ["El relativismo", "Si nada es verdad, tampoco esa frase lo es"],
              ["El individualismo", "Pone al yo en el lugar de Dios"],
              ["El consumismo", "Promete una felicidad que no puede dar"],
              ["La espiritualidad sin Dios personal", "No conoce al Dios que habla y ama"],
            ],
            apoyo: "La espiritualidad sin Dios personal: todo es energía. Tiene razón en que hay algo más que la materia, pero no conoce al Dios que habla y ama",
            explica: "Al materialismo le faltan Dios y el sentido de la vida; el relativismo se contradice, porque si nada es verdad, tampoco su frase lo es; el individualismo pone al yo en el lugar de Dios; el consumismo promete una felicidad que no puede dar; y la espiritualidad sin Dios personal no conoce al Dios que habla y ama.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre lo que tienen de verdad las cosmovisiones de hoy tiene un error. Tócala.",
            frases: [
              "El materialismo tiene razón en valorar la ciencia.",
              "El individualismo tiene razón en que cada persona importa.",
              "El consumismo tiene razón: las cosas dan la felicidad que prometen.",
              "La espiritualidad sin Dios personal ve que hay algo más que la materia.",
            ],
            malo: 2,
            correccion: "El consumismo tiene razón en que las cosas son buenas, pero promete una felicidad que no puede dar.",
            apoyo: "El consumismo: eres lo que tienes. Tiene razón en que las cosas son buenas, pero promete una felicidad que no puede dar",
            ref: "1 Juan 2:15-17",
            explica: "Cada cosmovisión tiene algo de verdad, pero le falta Dios y su propósito: el consumismo ve que las cosas son buenas, pero promete una felicidad que no puede dar, y «el mundo pasa, y sus deseos».",
          },
          {
            consigna: "Una de estas frases sobre lo que les falta a las cosmovisiones de hoy tiene un error. Tócala.",
            frases: [
              "Al relativismo le falta algo: si nada es verdad, tampoco su frase lo es.",
              "El individualismo pone a Dios en el centro, por encima del yo.",
              "Al materialismo le falta Dios y el sentido de la vida.",
              "Juan recuerda que el mundo pasa, y sus deseos.",
            ],
            malo: 1,
            correccion: "El individualismo tiene razón en que cada persona importa, pero pone al yo en el lugar de Dios.",
            apoyo: "Tiene razón en que cada persona importa, pero pone al yo en el lugar de Dios",
            explica: "Al individualismo le falta Dios: dice sé fiel a ti mismo y pone al yo en el lugar de Dios.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Pablo primero observó la cultura de Atenas. ¿Qué estaba haciendo cuando halló el altar? Toca las palabras que lo dicen.",
            texto: "[[pasando y mirando vuestros santuarios]], hallé también un altar en el cual estaba esta inscripción: AL DIOS NO CONOCIDO",
            apoyo: "En Atenas, Pablo primero observó la cultura y después habló",
            ref: "Hechos 17:23",
            explica: "Pablo primero observó la cultura: pasó mirando sus santuarios y halló un altar AL DIOS NO CONOCIDO. Después habló, y empezó por lo que ellos conocían.",
          },
          {
            consigna: "¿Qué inscripción halló Pablo en un altar de Atenas? Toca las palabras que la dicen.",
            texto: "hallé también un altar en el cual estaba esta inscripción: [[AL DIOS NO CONOCIDO]]",
            apoyo: "Empezó por lo que ellos conocían y les anunció a Cristo",
            ref: "Hechos 17:23",
            explica: "Pablo halló un altar con la inscripción AL DIOS NO CONOCIDO: empezó por lo que ellos conocían y les anunció a Cristo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Como Pablo en Atenas, el joven observa la cultura, reconoce lo que tiene de verdad y anuncia a Cristo",
            ref: "Hechos 17:22-23",
            situacion: "Eres líder de jóvenes. En la reunión, Camila comparte su lema: Sigue a tu corazón; nadie me tiene que decir qué hacer.",
            escenas: [
              {
                id: "e1",
                narra: "Algunos jóvenes se ríen de lo que dijo Camila.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Pides respeto y propones mirar juntos la frase con calma.", valor: 2, explica: "Al hablar de otras cosmovisiones, no te burles de nadie: así los jóvenes aprenden a escuchar, y las personas que piensan distinto se sienten respetadas." },
                  { texto: "Te ríes con ellos y le dices que esa frase es una tontería.", valor: 0, explica: "Al hablar de otras cosmovisiones, no te burles de nadie: reconoce lo que tienen de verdad." },
                  { texto: "Cambias de tema enseguida, para que nadie se sienta incómodo.", valor: 1, explica: "Evitas la burla, pero pierdes la ocasión: como Pablo en Atenas, el joven observa la cultura, reconoce lo que tiene de verdad y anuncia a Cristo." },
                ],
              },
              {
                id: "e2",
                narra: "Miran juntos la frase con las preguntas del ejemplo de la lección.",
                pregunta: "¿Qué cree la frase sobre Dios y sobre el ser humano?",
                opciones: [
                  { texto: "Que Dios no hace falta y que el corazón siempre sabe lo bueno.", valor: 2, explica: "Sobre Dios, cree que no hace falta, porque la guía es uno mismo; sobre el ser humano, que su corazón siempre sabe lo que es bueno." },
                  { texto: "Que es una frase de la Biblia, así que no hace falta revisar nada.", valor: 0, explica: "La frase cree que Dios no hace falta, porque la guía es uno mismo: hay que mirarla con Cristo." },
                  { texto: "Que solo habla del corazón, y que sobre Dios no dice absolutamente nada.", valor: 1, explica: "Sí dice algo sobre Dios: que no hace falta, porque la guía es uno mismo." },
                ],
              },
              {
                id: "e3",
                narra: "Camila dice: Pero es verdad que nadie debe vivir una vida falsa.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que en eso tiene razón, pero el corazón también se equivoca.", valor: 2, explica: "La frase tiene de verdad que nadie debe vivir una vida falsa; le falta que el corazón también se equivoca y necesita ser cambiado por Dios." },
                  { texto: "Que eso tampoco es verdad: su frase está mal de principio a fin.", valor: 0, explica: "Reconoce lo que tiene de verdad: las decisiones importantes salen del corazón, y nadie debe vivir una vida falsa." },
                  { texto: "Que tiene razón, y que entonces su corazón nunca se va a equivocar.", valor: 0, explica: "El corazón también se equivoca y necesita ser cambiado por Dios." },
                ],
              },
              {
                id: "e4",
                narra: "Camila pregunta: Entonces, ¿a quién sigo, si mi corazón se equivoca?",
                pregunta: "¿Qué le ofreces?",
                opciones: [
                  { texto: "A Cristo: él da un corazón nuevo y es una guía mejor.", valor: 2, explica: "Lo que ofrece Cristo es un corazón nuevo y una guía mejor: seguirlo a él." },
                  { texto: "A nadie: que siga sola, pero que piense un poco más las cosas.", valor: 0, explica: "El corazón necesita ser cambiado por Dios: Cristo ofrece una guía mejor, seguirlo a él." },
                  { texto: "Una lista de reglas para que nunca más se vuelva a equivocar.", valor: 0, explica: "Lo que ofrece Cristo es un corazón nuevo y una guía mejor: seguirlo a él." },
                ],
              },
            ],
          },
          {
            apoyo: "El problema no es pensar, sino pensar sin Cristo",
            ref: "Colosenses 2:8",
            situacion: "Eres líder de jóvenes. Mateo, de diecisiete años, te cuenta que en su clase todos dicen: Cada uno tiene su verdad. Ya no sabe qué pensar.",
            escenas: [
              {
                id: "e1",
                narra: "Mateo te pregunta si debe dejar de escuchar a sus compañeros.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que los escuche y piense, pero que piense con Cristo.", valor: 2, explica: "El problema no es pensar, sino pensar sin Cristo.", siguiente: "e2" },
                  { texto: "Que no piense en esas ideas, para que no le hagan daño.", valor: 0, explica: "El problema no es pensar, sino pensar sin Cristo: Pablo advierte que nadie nos engañe con filosofías que no son según Cristo.", siguiente: "e1b" },
                  { texto: "Que te traiga cada idea, y tú le dirás qué pensar de ella.", valor: 1, explica: "Lo ayudas, pero el problema no es pensar, sino pensar sin Cristo: es mejor que él mire las ideas con Cristo.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Mateo intenta no pensar en eso, pero las dudas siguen.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le propones mirar juntos la frase, a la luz de Cristo.", valor: 2, explica: "El problema no es pensar, sino pensar sin Cristo.", siguiente: "e2" },
                  { texto: "Le pides que siga sin pensar en eso, hasta que se le pasen las dudas.", valor: 0, explica: "No pensar no quita las dudas: el problema no es pensar, sino pensar sin Cristo.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Miran juntos la frase cada uno tiene su verdad.",
                pregunta: "¿Qué tiene de verdad, y qué le falta?",
                opciones: [
                  { texto: "Pide humildad, pero si nada es verdad, tampoco esa frase lo es.", valor: 2, explica: "El relativismo tiene razón en pedir humildad, pero si nada es verdad, tampoco esa frase lo es." },
                  { texto: "Nada de verdad: es una frase tonta, y no merece ninguna respuesta.", valor: 0, explica: "Al hablar de otras cosmovisiones, no te burles de nadie: el relativismo tiene razón en pedir humildad." },
                  { texto: "Todo es verdad: lo que cada uno piensa es verdad para él, y basta.", valor: 0, explica: "Si nada es verdad, tampoco esa frase lo es; y cuando cada uno hacía lo que bien le parecía, el resultado fue mucho dolor." },
                ],
              },
              {
                id: "e3",
                narra: "Mateo pregunta: ¿Y cómo hablo de esto con mis compañeros?",
                pregunta: "¿Qué le aconsejas?",
                opciones: [
                  { texto: "Como Pablo: observar, reconocer lo verdadero y anunciar a Cristo.", valor: 2, explica: "Como Pablo en Atenas, el joven observa la cultura, reconoce lo que tiene de verdad y anuncia a Cristo." },
                  { texto: "Que les diga que están equivocados en todo, sin escuchar lo que piensan.", valor: 0, explica: "Pablo primero observó la cultura y después habló: empezó por lo que ellos conocían." },
                  { texto: "Que no hable del tema con ellos, para no tener problemas en la clase.", valor: 1, explica: "Evita un problema, pero como Pablo en Atenas, el joven observa la cultura, reconoce lo que tiene de verdad y anuncia a Cristo." },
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
            apoyo: "El consumismo: eres lo que tienes. Tiene razón en que las cosas son buenas, pero promete una felicidad que no puede dar",
            ref: "1 Juan 2:15-17",
            clave: {
              id: "pr-juventud-2-2-a7-1",
              tipo: "corta",
              pregunta: "Un joven repite: Eres lo que tienes. ¿Qué cosmovisión hay detrás de esa frase, qué tiene de verdad y qué le falta?",
              ideas: [
                { id: "consumismo", peso: 30, texto: "Es el consumismo.", formas: ["consumis*"] },
                { id: "buenas", peso: 35, texto: "Tiene razón en que las cosas son buenas.", formas: ["cosas son buenas", "cosas (buenas|bonitas)", "las cosas (son|estan) bien", "tener cosas (es|esta) (bien|bueno)", "lo material es bueno"] },
                { id: "felicidad", peso: 35, negativa: true, texto: "Pero promete una felicidad que no puede dar: el mundo pasa, y sus deseos.", formas: ["felicidad que no", "no (puede|pueden) dar", "no (da|dan) (felicidad|la)", "no (llena|llenan|satisface|satisfacen)", "el mundo pasa", "promet* felicidad", "felicidad no (esta|viene)", "no (te|nos) (hace|hacen|hara|haran) feliz", "no (hace|hacen) feliz"] },
              ],
              errores: [
                { id: "da-felicidad", texto: "El consumismo promete una felicidad que no puede dar.", formas: ["(da|dan) felicidad", "(da|dan) la felicidad", "(hace|hacen) feliz", "(tener|las) cosas (te|nos) (hace|hacen) feliz*"], anula: "felicidad" },
              ],
              modelo: "Detrás está el consumismo. Tiene razón en que las cosas son buenas, pero promete una felicidad que no puede dar, porque el mundo pasa, y sus deseos.",
            },
          },
          {
            apoyo: "El relativismo: cada uno tiene su verdad. Tiene razón en pedir humildad, pero si nada es verdad, tampoco esa frase lo es",
            ref: "Jueces 21:25",
            clave: {
              id: "pr-juventud-2-2-a7-2",
              tipo: "corta",
              pregunta: "Una joven te dice: Cada uno tiene su verdad. ¿Qué tiene de verdad esa frase, qué le falta, y qué pasó en Israel cuando se vivió así?",
              ideas: [
                { id: "humildad", peso: 35, texto: "Tiene razón en pedir humildad.", formas: ["humild*"] },
                { id: "contradice", peso: 35, negativa: true, texto: "Pero si nada es verdad, tampoco esa frase lo es.", formas: ["si nada es verdad", "si todo es relativo", "si no hay verdad", "no hay ninguna verdad", "ninguna verdad", "se cae sola", "frase (tampoco|no) es verdad*", "(esa|la|su) frase tampoco", "misma frase", "contradic*"] },
                { id: "dolor", peso: 30, texto: "Cuando cada uno hacía lo que bien le parecía, el resultado fue mucho dolor.", formas: ["dolor", "sufrimiento", "sufri*"] },
              ],
              modelo: "Tiene razón en pedir humildad, pero si nada es verdad, tampoco esa frase lo es. En Israel, cuando cada uno hacía lo que bien le parecía, el resultado fue mucho dolor.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La identidad del joven
    "juventud-2-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Salmos 139:13-14, ¿de dónde venía el valor del salmista?", reverso: "De Dios, que lo formó en el vientre de su madre.", apoyo: "El salmista sabía de dónde venía su valor" },
              { frente: "¿Qué recibe un joven cuando está en Cristo?", reverso: "Una identidad nueva: es una nueva criatura.", apoyo: "Y en Cristo recibe una identidad nueva" },
              { frente: "Según Efesios 2:10, ¿para qué fuimos creados en Cristo Jesús?", reverso: "Para buenas obras, que Dios preparó de antemano.", apoyo: "Su vida tiene propósito" },
              { frente: "¿Cuál es la pregunta de fondo de muchos jóvenes?", reverso: "¿Quién soy yo?", apoyo: "La pregunta de fondo es una sola: ¿quién soy yo?" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según la lección, ¿con qué miden su valor muchos jóvenes?", reverso: "Con los me gusta, con su cuerpo o con lo que logran.", apoyo: "Muchos jóvenes miden su valor por los me gusta, por su cuerpo o por lo que logran" },
              { frente: "¿Qué hacen muchos jóvenes todo el tiempo, según la lección?", reverso: "Se comparan con otros.", apoyo: "y se comparan todo el tiempo" },
              { frente: "Según Dios, ¿por qué vale un joven?", reverso: "Porque Dios lo hizo y lo ama.", apoyo: "Vales porque Dios te hizo y te ama, no por los me gusta" },
              { frente: "¿Qué es el cuerpo para el creyente?", reverso: "Un regalo para honrar a Dios, no un enemigo ni un objeto.", apoyo: "El cuerpo no es un enemigo ni un objeto: es un regalo para honrar a Dios" },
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
            consigna: "Completa lo que dice la Biblia sobre quién es cada joven.",
            texto: "Cada joven fue [[formado]] por Dios en el vientre de su madre, y en Cristo es una nueva [[criatura]], creada para buenas [[obras]].",
            distractores: ["olvidado", "excusa", "notas"],
            errores: {
              olvidado: "Cada joven fue formado por Dios en el vientre de su madre: es una obra de Dios.",
              excusa: "En Cristo, el joven es una nueva criatura: recibe una identidad nueva.",
              notas: "Fuimos creados en Cristo Jesús para buenas obras, que Dios preparó de antemano.",
            },
            apoyo: "Cada joven fue formado por Dios en el vientre de su madre, y en Cristo es una nueva criatura, creada para buenas obras",
            ref: "Salmos 139:13-14",
            explica: "El joven fue formado por Dios en el vientre de su madre, y en Cristo recibe una identidad nueva: es una nueva criatura, creada para buenas obras.",
          },
          {
            consigna: "Completa lo que dice la lección sobre el propósito de la vida del joven.",
            texto: "La vida del joven tiene [[propósito]]: es hechura de Dios, creado en Cristo Jesús para buenas [[obras]] que Dios [[preparó]] de antemano.",
            distractores: ["suerte", "excusas", "olvidó"],
            errores: {
              suerte: "La vida del joven tiene propósito, porque es hechura de Dios.",
              excusas: "Fuimos creados en Cristo Jesús para buenas obras.",
              "olvidó": "Dios preparó de antemano las buenas obras para que anduviésemos en ellas.",
            },
            apoyo: "Su vida tiene propósito",
            ref: "Efesios 2:10",
            explica: "La vida del joven tiene propósito: «somos hechura suya, creados en Cristo Jesús para buenas obras, las cuales Dios preparó de antemano para que anduviésemos en ellas».",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "¿Dónde formó Dios al salmista? Toca las palabras que lo dicen.",
            texto: "Porque tú formaste mis entrañas; Tú me hiciste [[en el vientre de mi madre]]. Te alabaré; porque formidables, maravillosas son tus obras",
            apoyo: "Cada joven es una obra de Dios",
            ref: "Salmos 139:13-14",
            explica: "El salmista sabía de dónde venía su valor: Dios lo formó en el vientre de su madre. Cada joven es una obra de Dios.",
          },
          {
            consigna: "¿Qué es el que está en Cristo? Toca las palabras que lo dicen.",
            texto: "si alguno está en Cristo, [[nueva criatura]] es; las cosas viejas pasaron; he aquí todas son hechas nuevas",
            apoyo: "Y en Cristo recibe una identidad nueva",
            ref: "2 Corintios 5:17",
            explica: "En Cristo, el joven recibe una identidad nueva: es una nueva criatura, y las cosas viejas pasaron.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada frase de la cultura con lo que dice Dios.",
            pares: [
              ["Vales por lo que logras o por cómo te ven", "Vales porque él te hizo y te ama"],
              ["Eres lo que sientes", "Eres quien él dice, aunque tus sentimientos cambien"],
              ["Tu identidad la construyes tú solo", "Tu identidad la recibes en Cristo"],
              ["Tu cuerpo es solo tuyo", "Tu cuerpo fue formado por él y es templo del Espíritu"],
            ],
            apoyo: "La cultura: tu identidad la construyes tú solo. Dios: tu identidad la recibes en Cristo",
            ref: "2 Corintios 5:17",
            explica: "La cultura dice que vales por lo que logras, que eres lo que sientes, que tu identidad la construyes tú solo y que tu cuerpo es solo tuyo. Dios dice que vales porque él te hizo y te ama, que eres quien él dice, que tu identidad la recibes en Cristo y que tu cuerpo es templo del Espíritu Santo.",
          },
          {
            consigna: "Une lo que piensa un joven por lo que oye en la cultura con la verdad de Dios que le responde.",
            pares: [
              ["Valgo según mis me gusta", "Valgo porque Dios me hizo y me ama"],
              ["Si hoy lo siento, eso soy", "Soy quien Dios dice, aunque cambie lo que siento"],
              ["Me tengo que inventar a mí mismo", "Mi identidad la recibo en Cristo"],
              ["Con mi cuerpo hago lo que quiero", "Mi cuerpo es templo del Espíritu Santo"],
            ],
            apoyo: "Vales porque Dios te hizo y te ama, no por los me gusta",
            ref: "1 Corintios 6:19-20",
            explica: "Dios dice que el joven vale porque él lo hizo y lo ama, que es quien él dice que es aunque sus sentimientos cambien, que su identidad la recibe en Cristo y que su cuerpo es templo del Espíritu Santo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿El líder acompaña con verdad y amor al joven que lucha con su identidad, o no? Lleva cada frase a su grupo.",
            grupos: ["Acompaña con verdad y amor", "No lo acompaña así"],
            frases: [
              { texto: "Lo escucha sin juzgar", grupo: 0 },
              { texto: "Guarda lo que le cuenta en confianza, salvo que corra peligro", grupo: 0 },
              { texto: "Ora con él y le pregunta la semana siguiente cómo le fue", grupo: 0 },
              { texto: "Le enseña con amor lo que dice la Biblia", grupo: 0 },
              { texto: "Habla de su identidad delante de otros jóvenes", grupo: 1, explica: "Nunca hables de la identidad de un joven delante de otros ni lo expongas." },
              { texto: "Deja que el grupo se burle de él", grupo: 1, explica: "La iglesia habla con la verdad y con amor: nadie es objeto de burla." },
              { texto: "Lo rechaza por la lucha que tiene", grupo: 1, explica: "El joven que lucha necesita acompañamiento, no rechazo." },
              { texto: "Le dice lo que quiere oír, aunque no sea lo que enseña la Biblia", grupo: 1, explica: "La iglesia habla de esto con la verdad y con amor." },
            ],
            apoyo: "La iglesia habla de esto con la verdad y con amor: nadie es objeto de burla, y el joven que lucha con su identidad o con su sexualidad necesita acompañamiento, no rechazo",
            explica: "El joven que lucha con su identidad necesita acompañamiento, no rechazo: se lo escucha sin juzgar, se guarda lo que cuenta en confianza (salvo que corra peligro), nunca se lo expone, nadie se burla de él y se le habla con la verdad y con amor.",
          },
          {
            consigna: "¿Lo que hace el líder ayuda al joven que se compara en las redes, o no? Lleva cada frase a su grupo.",
            grupos: ["Lo ayuda", "No lo ayuda"],
            frases: [
              { texto: "Le pregunta cómo se siente cuando mira las redes", grupo: 0 },
              { texto: "Lo ayuda a nombrar la mentira que está creyendo", grupo: 0 },
              { texto: "Leen juntos Salmos 139:13-14 y Efesios 2:10", grupo: 0 },
              { texto: "Le propone un tiempo sin redes cada día", grupo: 0 },
              { texto: "Lo regaña por pasar tanto tiempo en el teléfono", grupo: 1, explica: "El líder pregunta cómo se siente cuando mira las redes, sin juzgar." },
              { texto: "Le dice que su tristeza no tiene importancia", grupo: 1, explica: "Si hay señales de tristeza profunda, el líder avisa a sus padres y busca ayuda profesional." },
              { texto: "Cuenta su problema en la reunión de jóvenes", grupo: 1, explica: "Nunca hables de la identidad de un joven delante de otros ni lo expongas." },
            ],
            apoyo: "Paso 1, escuchar: el líder pregunta cómo se siente cuando mira las redes, sin juzgar",
            explica: "El líder escucha sin juzgar, nombra la mentira, opone la verdad con Salmos 139:13-14 y Efesios 2:10, propone un paso práctico y acompaña; nunca expone al joven delante de otros.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: un joven que se compara en las redes",
            ref: "Salmos 139:13-14",
            titulo: "Valgo menos que los demás",
            relato: [
              "Eres líder de jóvenes. Sebastián, de quince años, ya no quiere subir fotos y casi no habla en las reuniones.",
              "Un día te escribe: Cuando miro las redes siento que mi vida no vale nada. Todos se ven mejor que yo.",
              "Quedan en verse después de la reunión para conversar.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezas la conversación?",
                opciones: [
                  { texto: "Le preguntas cómo se siente cuando mira las redes, y lo escuchas sin juzgar.", bien: true, explica: "El primer paso es escuchar: el líder pregunta cómo se siente cuando mira las redes, sin juzgar." },
                  { texto: "Le dices que deje de quejarse, porque hay problemas mucho más graves que ese.", explica: "Primero se escucha, sin juzgar: el líder pregunta cómo se siente cuando mira las redes." },
                  { texto: "Le lees varios versículos antes de dejar que te cuente lo que le está pasando.", explica: "La Biblia llega en el paso 3; el primer paso es escuchar, sin juzgar." },
                ],
                apoyo: "Paso 1, escuchar: el líder pregunta cómo se siente cuando mira las redes, sin juzgar",
                explica: "El primer paso es escuchar: el líder pregunta cómo se siente cuando mira las redes, sin juzgar.",
              },
              {
                tipo: "situacion",
                pregunta: "Sebastián te dice: Valgo menos porque mi vida no se ve como la de otros. ¿Qué haces con esa frase?",
                opciones: [
                  { texto: "La nombras como una mentira y leen juntos Salmos 139:13-14 y Efesios 2:10.", bien: true, explica: "Se nombra la mentira y se le opone la verdad: leen juntos Salmos 139:13-14 y Efesios 2:10." },
                  { texto: "Le das la razón, y le aconsejas subir fotos más bonitas para que lo vean mejor.", explica: "Es una mentira: el joven vale porque Dios lo hizo y lo ama, no por los me gusta." },
                  { texto: "Le dices que no piense en eso, y cambias de tema para que se distraiga un rato.", explica: "La mentira se nombra, y se le opone la verdad de la Palabra." },
                ],
                apoyo: "Paso 2, nombrar la mentira: por ejemplo, valgo menos porque mi vida no se ve como la de otros",
                explica: "Después de escuchar, se nombra la mentira y se le opone la verdad: leen juntos Salmos 139:13-14 y Efesios 2:10.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué paso práctico le propones?",
                opciones: [
                  { texto: "Dejar de seguir las cuentas que lo hacen sentir menos y un tiempo sin redes.", bien: true, explica: "Un paso práctico: dejar de seguir las cuentas que lo hacen sentir menos y poner un tiempo sin redes cada día." },
                  { texto: "Pasar más horas en las redes, hasta que se acostumbre a mirar la vida de otros.", explica: "Mirar la vida que otros muestran lo hace sentir menos: conviene dejar de seguir esas cuentas." },
                  { texto: "Borrar su cuenta hoy mismo y no volver a usar el teléfono nunca más en su vida.", explica: "El paso práctico de la lección es concreto: dejar de seguir esas cuentas y poner un tiempo sin redes cada día." },
                ],
                apoyo: "Paso 4, un paso práctico: dejar de seguir las cuentas que lo hacen sentir menos y poner un tiempo sin redes cada día",
                explica: "Un paso práctico: dejar de seguir las cuentas que lo hacen sentir menos y poner un tiempo sin redes cada día.",
              },
              {
                tipo: "situacion",
                pregunta: "Mientras hablan, notas señales de tristeza profunda. ¿Qué haces?",
                opciones: [
                  { texto: "Avisas a sus padres y buscas ayuda profesional; en una crisis, se llama al 988.", bien: true, explica: "Si hay señales de tristeza profunda o de autolesiones, el líder avisa a sus padres y busca ayuda profesional; en una crisis, se llama al 988." },
                  { texto: "Lo guardas en secreto, porque te lo contó en confianza y no debes decir nada a nadie.", explica: "Lo que te cuente en confianza se guarda, salvo que corra peligro: entonces se avisa a sus padres y se busca ayuda profesional." },
                  { texto: "Esperas unas semanas a ver si se le pasa la tristeza, antes de hacer algo más por él.", explica: "Con señales de tristeza profunda no se espera: el líder avisa a sus padres y busca ayuda profesional." },
                ],
                apoyo: "Si hay señales de tristeza profunda o de autolesiones, el líder avisa a sus padres y busca ayuda profesional; en una crisis, se llama al 988",
                explica: "Lo que te cuente en confianza se guarda, salvo que corra peligro: con señales de tristeza profunda o de autolesiones, el líder avisa a sus padres y busca ayuda profesional; en una crisis, se llama al 988.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, acompañar: el líder ora con él y le pregunta la semana siguiente cómo le fue",
                clave: {
                  id: "pr-juventud-2-3-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cómo sigues acompañando a Sebastián después de esta conversación?",
                  ideas: [
                    { id: "ora", peso: 50, texto: "El líder ora con él.", formas: ["or* con el", "orar (con|por) el", "oracion", "oro (con|por)", "orando (con|por)", "orare", "oramos", "or* juntos"] },
                    { id: "pregunta", peso: 50, texto: "Y le pregunta la semana siguiente cómo le fue.", formas: ["semana siguiente", "proxima semana", "otra semana", "como le fue", "como (le|te) va", "como (le|te) ha ido", "le pregunt*", "segui* (cerca|acompan*)", "en contacto"] },
                  ],
                  modelo: "Oro con él antes de despedirnos, y la semana siguiente le pregunto cómo le fue con los pasos que decidimos, para seguir acompañándolo.",
                },
              },
            ],
          },
          {
            apoyo: "Nunca hables de la identidad de un joven delante de otros ni lo expongas",
            ref: "Génesis 1:27",
            titulo: "Lo que me contó en confianza",
            relato: [
              "Eres líder de jóvenes. Después de un ensayo, Daniel, de diecisiete años, te pide hablar a solas.",
              "Te cuenta que lucha con su identidad y con su sexualidad, y que tiene miedo de que en la iglesia lo rechacen.",
              "Ves que confía en ti, y quieres acompañarlo como enseña la lección.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes primero?",
                opciones: [
                  { texto: "Que no lo vas a rechazar: lo vas a acompañar, con la verdad y con amor.", bien: true, explica: "El joven que lucha con su identidad o con su sexualidad necesita acompañamiento, no rechazo." },
                  { texto: "Que se aparte del grupo de jóvenes hasta que ya no tenga esa lucha en su vida.", explica: "El joven que lucha necesita acompañamiento, no rechazo." },
                  { texto: "Que no hace falta hablar de eso, porque lo que él siente no le importa a nadie.", explica: "La iglesia habla de esto con la verdad y con amor, y acompaña al que lucha." },
                ],
                apoyo: "el joven que lucha con su identidad o con su sexualidad necesita acompañamiento, no rechazo",
                explica: "El joven que lucha con su identidad o con su sexualidad necesita acompañamiento, no rechazo.",
              },
              {
                tipo: "situacion",
                pregunta: "En la reunión de líderes, otro líder pregunta qué le pasa a Daniel. ¿Qué haces?",
                opciones: [
                  { texto: "No lo cuentas: lo que te dijo en confianza se guarda, salvo que corra peligro.", bien: true, explica: "Lo que te cuente en confianza se guarda, salvo que corra peligro." },
                  { texto: "Lo cuentas todo, para que los demás líderes oren por él con más fuerza esta semana.", explica: "Nunca hables de la identidad de un joven delante de otros ni lo expongas." },
                  { texto: "Lo cuentas sin decir su nombre, aunque todos en la reunión saben de quién hablas.", explica: "Así también se lo expone: lo que te cuente en confianza se guarda, salvo que corra peligro." },
                ],
                apoyo: "Lo que te cuente en confianza se guarda, salvo que corra peligro",
                explica: "Nunca hables de la identidad de un joven delante de otros ni lo expongas: lo que te cuente en confianza se guarda, salvo que corra peligro.",
              },
              {
                tipo: "situacion",
                pregunta: "Daniel te pregunta qué enseña la Biblia sobre la sexualidad. ¿Qué le dices, según la lección?",
                opciones: [
                  { texto: "Que Dios nos creó varón y hembra, y diseñó la sexualidad para el matrimonio de un hombre y una mujer.", bien: true, explica: "La Biblia enseña que Dios creó al ser humano varón y hembra y que su diseño para la sexualidad es el matrimonio entre un hombre y una mujer, como dice la declaración de fe del ministerio en su artículo 14." },
                  { texto: "Que la Biblia no dice nada sobre la sexualidad, y que cada uno decide lo que es verdad para su propia vida.", explica: "La Biblia enseña que Dios creó al ser humano varón y hembra (Génesis 1:27) y que su diseño para la sexualidad es el matrimonio entre un hombre y una mujer (Génesis 2:24)." },
                  { texto: "Que por esa lucha ya no tiene lugar en la iglesia, y que lo mejor es que se vaya del grupo de jóvenes.", explica: "La iglesia habla de esto con la verdad y con amor: el que lucha necesita acompañamiento, no rechazo." },
                ],
                apoyo: "La Biblia enseña que Dios creó al ser humano varón y hembra (Génesis 1:27) y que su diseño para la sexualidad es el matrimonio entre un hombre y una mujer (Génesis 2:24)",
                explica: "La iglesia habla de esto con la verdad y con amor: Dios creó al ser humano varón y hembra, y su diseño para la sexualidad es el matrimonio entre un hombre y una mujer; y el que lucha necesita acompañamiento, no rechazo.",
              },
              {
                tipo: "explica",
                apoyo: "La iglesia enseña el diseño de Dios para la sexualidad con la verdad y con amor, sin burla y acompañando al que lucha",
                clave: {
                  id: "pr-juventud-2-3-a6-2",
                  tipo: "corta",
                  pregunta: "¿Cómo vas a hablarle a Daniel y a acompañarlo en las próximas semanas?",
                  ideas: [
                    { id: "verdad-amor", peso: 50, texto: "Con la verdad y con amor, sin burla y sin rechazo.", formas: ["verdad y (con|el) amor", "verdad y amor", "con amor", "con la verdad", "sin (burla*|rechaz*|juzgar*)", "no lo (rechaz*|juzg*)"] },
                    { id: "acompanar", peso: 50, texto: "Lo acompaño sin exponerlo, y guardo lo que me cuenta en confianza, salvo que corra peligro.", formas: ["acompan*", "en confianza", "sin exponer*", "no lo expon*", "guard* (lo|su|el|sus) (que|secreto|confianza)", "lo escuch*", "segui* cerca", "estar cerca"] },
                  ],
                  errores: [
                    { id: "rechazo", texto: "El joven que lucha necesita acompañamiento, no rechazo.", formas: ["apart* del grupo", "sac* del grupo", "que se vaya del grupo", "contar* a todos", "contar* a los demas"], anula: "acompanar" },
                    { id: "rechazar", texto: "La iglesia habla de esto con la verdad y con amor: nadie es objeto de burla, y el que lucha no se rechaza.", formas: ["lo (rechazo|rechazare|rechazaria)", "voy a rechazar*", "rechazarlo", "(burlarme|reirme) de el"], anula: "verdad-amor" },
                  ],
                  modelo: "Le voy a hablar con la verdad y con amor, sin burla y sin rechazo. Lo voy a acompañar de cerca, sin exponerlo delante de otros, y guardaré lo que me cuente en confianza, salvo que corra peligro.",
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
            apoyo: "La cultura dice que vale por lo que logra, que es lo que siente y que su identidad la construye solo",
            ref: "2 Corintios 5:17",
            clave: {
              id: "pr-juventud-2-3-a7-1",
              tipo: "corta",
              pregunta: "¿Qué dice la cultura sobre el valor y la identidad de un joven, y qué dice Dios?",
              ideas: [
                { id: "cultura", peso: 50, texto: "La cultura dice que vale por lo que logra o por cómo lo ven, que es lo que siente y que su identidad la construye solo.", formas: ["por lo que logr*", "como (lo|te|la|nos) ven", "lo que (siente|sientes|sentimos)", "identidad la construye*", "construye* (su|tu|la|nuestra) identidad", "construye* solo", "me gusta"] },
                { id: "dios", peso: 50, texto: "Dios dice que vale porque él lo hizo y lo ama, que es quien él dice que es y que su identidad la recibe en Cristo.", formas: ["porque (dios|el) (lo|te|la|nos|me) (hizo|creo|formo)", "(lo|te|la|nos) ama", "(eres|es|soy|somos) quien (el|dios) dice", "recib* en cristo", "la recibe en cristo", "identidad en cristo"] },
              ],
              modelo: "La cultura dice que el joven vale por lo que logra o por cómo lo ven, que es lo que siente y que su identidad la construye solo. Dios dice que vale porque él lo hizo y lo ama, que es quien él dice que es y que su identidad la recibe en Cristo.",
            },
          },
          {
            apoyo: "El cuerpo no es un enemigo ni un objeto: es un regalo para honrar a Dios",
            ref: "1 Corintios 6:19-20",
            clave: {
              id: "pr-juventud-2-3-a7-2",
              tipo: "corta",
              pregunta: "Un joven repite lo que oye: Mi cuerpo es solo mío. ¿Qué dice Dios sobre el cuerpo?",
              ideas: [
                { id: "templo", peso: 50, texto: "El cuerpo fue formado por Dios y es templo del Espíritu Santo: fuimos comprados por precio.", formas: ["templo", "formado por (dios|el)", "dios (lo|te|nos) form*", "comprados por precio", "comprado por precio", "por precio"] },
                { id: "regalo", peso: 50, texto: "No es un enemigo ni un objeto: es un regalo para honrar a Dios.", formas: ["regalo", "honrar a dios", "glorific*", "honr*"] },
              ],
              modelo: "Dios dice que el cuerpo fue formado por él y es templo del Espíritu Santo, porque fuimos comprados por precio. No es un enemigo ni un objeto: es un regalo para honrar a Dios.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Las redes sociales y la tecnología
    "juventud-2-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Para qué puede servir el teléfono?", reverso: "Para leer la Biblia, aprender y estar en contacto con otros.", apoyo: "El teléfono puede servir para leer la Biblia, aprender y estar en contacto con otros" },
              { frente: "¿Qué cosas puede robar el teléfono?", reverso: "Horas, sueño y paz.", apoyo: "También puede robar horas, sueño y paz" },
              { frente: "¿De qué depende que la tecnología sea buena o mala?", reverso: "De cómo se use: por sí misma no es buena ni mala.", apoyo: "La tecnología no es buena ni mala por sí misma: depende de cómo se use" },
              { frente: "¿Qué decidió el salmista en Salmos 101:3?", reverso: "No poner delante de sus ojos cosa injusta.", apoyo: "el salmista decidió no poner delante de sus ojos cosa injusta" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿En qué consiste el riesgo de la comparación?", reverso: "En mirar la vida que otros muestran y sentirse menos.", apoyo: "La comparación: mirar la vida que otros muestran y sentirse menos" },
              { frente: "¿Qué es la huella digital?", reverso: "Lo que se publica queda, y otros lo pueden ver años después.", apoyo: "La huella digital: lo que se publica queda, y otros lo pueden ver años después" },
              { frente: "¿Qué es la desinformación?", reverso: "Noticias falsas que se comparten sin comprobar.", apoyo: "La desinformación: noticias falsas que se comparten sin comprobar" },
              { frente: "¿Qué es el uso sin control?", reverso: "Horas que se van sin darse cuenta, y el sueño que se pierde.", apoyo: "El uso sin control: horas que se van sin darse cuenta, y el sueño que se pierde" },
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
            consigna: "¿Es un beneficio o un riesgo del teléfono? Lleva cada frase a su grupo.",
            grupos: ["Un beneficio", "Un riesgo"],
            frases: [
              { texto: "Leer la Biblia", grupo: 0 },
              { texto: "Aprender algo nuevo", grupo: 0 },
              { texto: "Estar en contacto con otros", grupo: 0 },
              { texto: "Sentirse menos al mirar la vida que otros muestran", grupo: 1 },
              { texto: "Perder horas y sueño sin darse cuenta", grupo: 1 },
              { texto: "Compartir noticias falsas sin comprobar", grupo: 1 },
              { texto: "Dejar una huella que otros verán años después", grupo: 1 },
            ],
            apoyo: "El teléfono puede servir para leer la Biblia, aprender y estar en contacto con otros",
            ref: "Efesios 5:15-16",
            explica: "El teléfono puede servir para leer la Biblia, aprender y estar en contacto con otros; también trae riesgos, como la comparación, el uso sin control, la desinformación y la huella digital.",
          },
          {
            consigna: "¿Qué riesgo de las redes muestra cada ejemplo? Lleva cada frase a su grupo.",
            grupos: ["La comparación", "La huella digital", "La desinformación"],
            frases: [
              { texto: "Ver las fotos de otros y sentir que tu vida vale menos", grupo: 0 },
              { texto: "Pensar que todos viven mejor que tú por lo que muestran", grupo: 0 },
              { texto: "Una foto que se publica hoy y otros ven años después", grupo: 1 },
              { texto: "Un comentario que sigue en las redes aunque pasen los años", grupo: 1 },
              { texto: "Reenviar una noticia falsa sin comprobarla", grupo: 2 },
              { texto: "Compartir un rumor como si fuera una noticia verdadera", grupo: 2 },
              { texto: "Creer una noticia y pasarla sin ver si es cierta", grupo: 2 },
            ],
            apoyo: "Los riesgos más comunes son la comparación, el uso sin control, la pornografía, el ciberacoso, la huella digital y la desinformación",
            explica: "La comparación es mirar la vida que otros muestran y sentirse menos; la huella digital, que lo que se publica queda y otros lo pueden ver años después; y la desinformación, las noticias falsas que se comparten sin comprobar.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven de tu grupo te escribe: Tengo un problema con la pornografía y me da mucha vergüenza. No sé si contártelo.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que lo escucharás sin escandalizarte, que en Cristo hay perdón y que lo ayudarás.", bien: true, explica: "Con la pornografía: escucharlo sin escandalizarse, recordarle que en Cristo hay perdón y una vida nueva, y ayudarlo con pasos concretos." },
              { texto: "Que eso es tan grave que no vuelva al grupo de jóvenes hasta que lo haya dejado del todo.", explica: "La iglesia ayuda sin vergüenza y con pasos concretos: se escucha al que pide ayuda, sin escandalizarse." },
              { texto: "Que no se preocupe, porque eso no es para tanto y casi todos los jóvenes lo hacen igual.", explica: "La pornografía daña la mente, las relaciones y la manera de ver a las personas." },
              { texto: "Que lo cuente en la próxima reunión de jóvenes, para que todo el grupo ore por él.", explica: "Se lo escucha sin escandalizarse y se lo ayuda con pasos concretos: un filtro, el teléfono fuera del cuarto de noche y alguien con quien rendir cuentas." },
            ],
            apoyo: "Con la pornografía: escucharlo sin escandalizarse, recordarle que en Cristo hay perdón y una vida nueva, y ayudarlo con pasos concretos: un filtro, el teléfono fuera del cuarto de noche y alguien con quien rendir cuentas",
            ref: "Salmos 101:3",
            explica: "Con la pornografía, el líder escucha sin escandalizarse, recuerda que en Cristo hay perdón y una vida nueva, y ayuda con pasos concretos: un filtro, el teléfono fuera del cuarto de noche y alguien con quien rendir cuentas.",
          },
          {
            caso: "Una joven de quince años te dice: En un grupo de la escuela se burlan de mí, y ahora me están amenazando.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que no responda, guarde las pruebas y avise a sus padres y a las autoridades.", bien: true, explica: "Con el ciberacoso no se responde y se guardan las pruebas; si hay amenazas, se avisa a los padres y a las autoridades." },
              { texto: "Que les responda igual de fuerte, para que aprendan y la dejen en paz de una vez.", explica: "Con el ciberacoso, lo primero es no responder." },
              { texto: "Que borre todos los mensajes y no se lo cuente a nadie, para no agrandar el problema.", explica: "Con el ciberacoso se guardan las pruebas y se cuenta a un adulto de confianza." },
              { texto: "Que no le dé importancia, porque las amenazas en las redes nunca van en serio.", explica: "Si hay amenazas, se avisa a los padres y a las autoridades." },
            ],
            apoyo: "Con el ciberacoso: no responder, guardar las pruebas, contarlo a un adulto de confianza y reportar la cuenta; si hay amenazas, avisar a los padres y a las autoridades",
            explica: "Con el ciberacoso: no responder, guardar las pruebas, contarlo a un adulto de confianza y reportar la cuenta; y si hay amenazas, avisar a los padres y a las autoridades.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Ante cada uno, la iglesia ayuda sin vergüenza y con pasos concretos",
            situacion: "Eres líder de jóvenes. Lucas, de catorce años, te enseña su teléfono: en las redes circulan burlas y mentiras sobre él.",
            escenas: [
              {
                id: "e1",
                narra: "Lucas está furioso y quiere contestarles con insultos.",
                pregunta: "¿Qué le aconsejas?",
                opciones: [
                  { texto: "Que no responda y que guarde las pruebas.", valor: 2, explica: "Con el ciberacoso: no responder y guardar las pruebas.", siguiente: "e2" },
                  { texto: "Que les conteste, pero sin decir groserías.", valor: 1, explica: "Mejor no responder: con el ciberacoso se guardan las pruebas y se cuenta a un adulto de confianza.", siguiente: "e2" },
                  { texto: "Que les conteste con lo peor que se le ocurra.", valor: 0, explica: "Con el ciberacoso no se responde: se guardan las pruebas.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Lucas les contestó, y ahora las burlas son peores.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pides que no responda más y que guarde las pruebas.", valor: 2, explica: "Con el ciberacoso: no responder y guardar las pruebas.", siguiente: "e2" },
                  { texto: "Le dices que siga contestando hasta que se cansen de él.", valor: 0, explica: "Con el ciberacoso no se responde.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Lucas tiene miedo de que, si lo cuenta, todo sea peor.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Contarlo a un adulto de confianza y reportar la cuenta.", valor: 2, explica: "Con el ciberacoso: contarlo a un adulto de confianza y reportar la cuenta." },
                  { texto: "Contárselo solo a un amigo de su misma edad, y a nadie más.", valor: 1, explica: "Un amigo puede escuchar, pero el ciberacoso se cuenta a un adulto de confianza y se reporta la cuenta." },
                  { texto: "Guardar el secreto entre ustedes dos, para que no se sepa.", valor: 0, explica: "El ciberacoso se cuenta a un adulto de confianza y se reporta la cuenta." },
                ],
              },
              {
                id: "e3",
                narra: "Al día siguiente, a Lucas le llega un mensaje con una amenaza.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Avisan a sus padres y a las autoridades.", valor: 2, explica: "Si hay amenazas, se avisa a los padres y a las autoridades." },
                  { texto: "Esperan a ver si de verdad cumplen la amenaza.", valor: 0, explica: "Si hay amenazas no se espera: se avisa a los padres y a las autoridades." },
                  { texto: "Le escriben al que amenaza para que lo deje en paz.", valor: 0, explica: "Con el ciberacoso no se responde; si hay amenazas, se avisa a los padres y a las autoridades." },
                ],
              },
            ],
          },
          {
            apoyo: "Una imagen íntima de un menor nunca se comparte ni se guarda: es un delito, y se avisa a los padres y a las autoridades",
            situacion: "Eres líder de jóvenes. Martín, de dieciséis años, te busca preocupado: a un grupo de su clase llegó una imagen íntima de una compañera menor de edad.",
            escenas: [
              {
                id: "e1",
                narra: "Martín te dice que la imagen todavía está en su teléfono.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que no la comparta ni la guarde: es un delito.", valor: 2, explica: "Una imagen íntima de un menor nunca se comparte ni se guarda: es un delito." },
                  { texto: "Que la guarde en su teléfono, por si hace falta como prueba.", valor: 0, explica: "En el ciberacoso se guardan las pruebas, pero una imagen íntima de un menor nunca se guarda: es un delito." },
                  { texto: "Que se la reenvíe a la compañera, para que ella sepa.", valor: 0, explica: "Una imagen íntima de un menor nunca se comparte: es un delito." },
                ],
              },
              {
                id: "e2",
                narra: "Martín te pregunta si hace falta avisar a alguien.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que sí: se avisa a los padres y a las autoridades.", valor: 2, explica: "Una imagen íntima de un menor es un delito: se avisa a los padres y a las autoridades." },
                  { texto: "Que no, para no meter en problemas a los de la clase.", valor: 0, explica: "Es un delito: se avisa a los padres y a las autoridades." },
                  { texto: "Que basta con pedirle al que la mandó que la borre.", valor: 0, explica: "No basta: se avisa a los padres y a las autoridades." },
                ],
              },
              {
                id: "e3",
                narra: "Martín está avergonzado de haber estado en ese grupo, y le cuesta seguir hablando.",
                pregunta: "¿Cómo lo tratas?",
                opciones: [
                  { texto: "Lo ayudas sin avergonzarlo, y das con él cada paso.", valor: 2, explica: "Ante cada riesgo, la iglesia ayuda sin vergüenza y con pasos concretos." },
                  { texto: "Lo regañas delante de todos, para que no se repita.", valor: 0, explica: "La iglesia ayuda sin vergüenza y con pasos concretos." },
                  { texto: "Lo felicitas por avisar, pero ya no lo vuelves a buscar.", valor: 1, explica: "Hizo bien en contarlo, y la iglesia sigue ayudando con pasos concretos." },
                ],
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
            consigna: "Ordena los pasos del acuerdo familiar para la tecnología, como los presenta la lección.",
            pasos: [
              "Conversar: padres e hijos hablan de para qué usan el teléfono",
              "Horarios: sin pantallas en las comidas y una hora fija de noche",
              "Lugares: la computadora en un lugar común de la casa",
              "Seguridad: filtros, y los padres conocen las contraseñas",
              "Un día distinto: un descanso de las redes cada semana",
              "Revisar: cada mes se conversa cómo va el acuerdo",
            ],
            apoyo: "un acuerdo familiar con horarios, lugares, seguridad y descanso protege a todos",
            explica: "Primero se conversa; después se ponen horarios, lugares y seguridad; se guarda un día distinto de descanso de las redes; y cada mes se revisa el acuerdo y se ajusta.",
          },
          {
            consigna: "La familia Pérez arma su acuerdo para la tecnología. Ordena lo que hacen, del primer paso al último, como enseña la lección.",
            pasos: [
              "Hablan de para qué usan el teléfono y qué les preocupa",
              "Deciden que no habrá pantallas en las comidas",
              "Ponen la computadora en la sala, donde todos la ven",
              "Instalan filtros, y los padres conocen las contraseñas de los menores",
              "Separan un tiempo de descanso de las redes cada semana",
              "Al mes conversan cómo va el acuerdo y lo ajustan",
            ],
            apoyo: "Paso 6, revisar: cada mes se conversa cómo va el acuerdo, y se ajusta",
            explica: "La familia conversa primero; después pone horarios (sin pantallas en las comidas), lugares (la computadora en un lugar común) y seguridad (filtros y contraseñas); separa un descanso de las redes cada semana; y cada mes revisa el acuerdo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: un acuerdo familiar para la tecnología",
            ref: "Efesios 5:15-16",
            titulo: "Un acuerdo para la casa de Sofía",
            relato: [
              "Los padres de Sofía, de trece años, te piden ayuda: ella pasa horas en el teléfono de noche y casi no duerme.",
              "El papá te dice: Le voy a quitar el teléfono y listo. Tú les propones preparar juntos un acuerdo familiar.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Por dónde empiezan?",
                opciones: [
                  { texto: "Por conversar padres e hija sobre para qué usan el teléfono y qué les preocupa.", bien: true, explica: "El primer paso es conversar: padres e hijos hablan de para qué usan el teléfono y qué les preocupa." },
                  { texto: "Por escribir los padres solos todas las reglas y entregárselas a Sofía ya firmadas.", explica: "El acuerdo empieza con una conversación entre padres e hijos." },
                  { texto: "Por quitarle el teléfono a Sofía sin explicarle nada y sin hablar con ella.", explica: "El primer paso es conversar: para qué usan el teléfono y qué les preocupa." },
                ],
                apoyo: "Paso 1, conversar: padres e hijos hablan de para qué usan el teléfono y qué les preocupa",
                explica: "El acuerdo empieza con una conversación: padres e hijos hablan de para qué usan el teléfono y qué les preocupa.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué horario ayudaría a Sofía a dormir?",
                opciones: [
                  { texto: "Una hora fija para dejar el teléfono por la noche, fuera del cuarto.", bien: true, explica: "Los horarios del acuerdo: sin pantallas en las comidas y una hora fija para dejar el teléfono por la noche, fuera del cuarto." },
                  { texto: "Que use el teléfono en su cuarto todas las noches, hasta que le dé sueño.", explica: "El uso sin control roba horas y sueño: el teléfono se deja a una hora fija, fuera del cuarto." },
                  { texto: "Que lo apague solo los domingos, y el resto de la semana lo use libre.", explica: "El acuerdo pone una hora fija cada noche para dejar el teléfono fuera del cuarto." },
                ],
                apoyo: "Paso 2, horarios: sin pantallas en las comidas y una hora fija para dejar el teléfono por la noche, fuera del cuarto",
                explica: "Una hora fija para dejar el teléfono por la noche, fuera del cuarto, protege el sueño.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué medida de seguridad ponen?",
                opciones: [
                  { texto: "Filtros, y que los padres conozcan las contraseñas de Sofía.", bien: true, explica: "La seguridad del acuerdo: filtros, y las contraseñas de los menores las conocen los padres." },
                  { texto: "Que Sofía tenga contraseñas que nadie más en la casa conozca.", explica: "Las contraseñas de los menores las conocen los padres." },
                  { texto: "Ninguna: si Sofía ya duerme bien, no hace falta cuidar nada más.", explica: "El acuerdo también lleva seguridad: filtros y contraseñas que conocen los padres." },
                ],
                apoyo: "Paso 4, seguridad: filtros, y las contraseñas de los menores las conocen los padres",
                explica: "La seguridad del acuerdo lleva filtros, y las contraseñas de los menores las conocen los padres.",
              },
              {
                tipo: "explica",
                apoyo: "Los padres también son ejemplo. Un acuerdo que solo cumplen los hijos no dura; propón que lo firme toda la familia",
                clave: {
                  id: "pr-juventud-2-4-a6-1",
                  tipo: "corta",
                  pregunta: "El papá dice: El acuerdo es solo para Sofía; yo uso el teléfono como quiero. ¿Qué le respondes?",
                  ideas: [
                    { id: "ejemplo", peso: 50, texto: "Que los padres también son ejemplo: un acuerdo que solo cumplen los hijos no dura.", formas: ["ejemplo", "no dura", "no va a durar", "dar el ejemplo", "tambien cumpl*", "tambien lo cumpl*", "tambien (debe|deben|tiene|tienen) cumpl*", "si (el|usted) no cumple", "padres tambien"] },
                    { id: "familia", peso: 50, texto: "Que lo firme toda la familia, y que cada mes revisen cómo va.", formas: ["toda la familia", "firm*", "todos (en|de) la (casa|familia)", "cada mes", "revis*"] },
                  ],
                  modelo: "Le respondo que los padres también son ejemplo, y que un acuerdo que solo cumplen los hijos no dura. Le propongo que lo firme toda la familia y que cada mes revisen juntos cómo va.",
                },
              },
            ],
          },
          {
            apoyo: "Los padres también son ejemplo",
            ref: "Efesios 5:15-16",
            titulo: "Las pantallas en la mesa",
            relato: [
              "Una mamá de la iglesia te cuenta que en su casa todos comen mirando el teléfono, y que ya casi no conversan.",
              "Te pide ayuda para hacer un acuerdo con sus dos hijos adolescentes.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le propones para las comidas?",
                opciones: [
                  { texto: "Que no haya pantallas en las comidas, para nadie de la casa.", bien: true, explica: "Los horarios del acuerdo: sin pantallas en las comidas, y los padres también son ejemplo." },
                  { texto: "Que solo los hijos dejen el teléfono, y los padres lo sigan usando.", explica: "Los padres también son ejemplo: un acuerdo que solo cumplen los hijos no dura." },
                  { texto: "Que cada uno decida si usa el teléfono mientras comen, sin reglas.", explica: "El acuerdo pone horarios: sin pantallas en las comidas." },
                ],
                apoyo: "Paso 2, horarios: sin pantallas en las comidas y una hora fija para dejar el teléfono por la noche, fuera del cuarto",
                explica: "Sin pantallas en las comidas, para toda la familia: los padres también son ejemplo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Dónde conviene usar la computadora?",
                opciones: [
                  { texto: "En un lugar común de la casa, donde todos la ven.", bien: true, explica: "Los lugares del acuerdo: la computadora se usa en un lugar común de la casa." },
                  { texto: "En el cuarto de cada hijo, con la puerta bien cerrada.", explica: "La computadora se usa en un lugar común de la casa." },
                  { texto: "Donde cada uno quiera, sin que nadie sepa nunca dónde.", explica: "El acuerdo pone lugares: la computadora, en un lugar común de la casa." },
                ],
                apoyo: "Paso 3, lugares: la computadora se usa en un lugar común de la casa",
                explica: "La computadora se usa en un lugar común de la casa.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué día distinto pueden tener?",
                opciones: [
                  { texto: "Un tiempo de descanso de las redes cada semana, para la familia y para Dios.", bien: true, explica: "Un día distinto: un tiempo de descanso de las redes cada semana, para la familia y para Dios." },
                  { texto: "Un día al año para ver juntos todas las series que quieran, sin parar nunca.", explica: "El día distinto es un descanso de las redes cada semana, para la familia y para Dios." },
                  { texto: "Un día por semana para usar el teléfono todo lo que quieran, sin ningún límite.", explica: "El día distinto es para descansar de las redes, no para usarlas sin límite." },
                ],
                apoyo: "Paso 5, un día distinto: un tiempo de descanso de las redes cada semana, para la familia y para Dios",
                explica: "El acuerdo guarda un tiempo de descanso de las redes cada semana, para la familia y para Dios.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, revisar: cada mes se conversa cómo va el acuerdo, y se ajusta",
                clave: {
                  id: "pr-juventud-2-4-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué le aconsejas a la mamá para que el acuerdo dure?",
                  ideas: [
                    { id: "revisar", peso: 50, texto: "Que cada mes conversen cómo va el acuerdo, y lo ajusten.", formas: ["cada mes", "revis*", "ajust*", "evalu*", "conversa* como va", "convers* cada", "todos los meses", "una vez al mes", "cada cierto tiempo"] },
                    { id: "todos", peso: 50, texto: "Que lo firme toda la familia: los padres también son ejemplo.", formas: ["toda la familia", "firm*", "ejemplo", "no dura", "todos (en|de) la (casa|familia)", "todos cumpl*", "todos lo cumpl*", "tambien los padres", "padres tambien"] },
                  ],
                  modelo: "Le aconsejo que lo firme toda la familia, porque los padres también son ejemplo y un acuerdo que solo cumplen los hijos no dura. Y que cada mes conversen cómo va el acuerdo, y lo ajusten.",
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
            apoyo: "La tecnología no es buena ni mala por sí misma: depende de cómo se use",
            ref: "Efesios 5:15-16",
            clave: {
              id: "pr-juventud-2-4-a7-1",
              tipo: "corta",
              pregunta: "¿Es buena o mala la tecnología? Explica qué beneficios y qué riesgos tiene el teléfono.",
              ideas: [
                { id: "depende", peso: 30, negativa: true, texto: "No es buena ni mala por sí misma: depende de cómo se use.", formas: ["depende", "ni buena ni mala", "como se use", "como la (usemos|usamos|uses)", "por si misma"] },
                { id: "beneficios", peso: 35, texto: "Puede servir para leer la Biblia, aprender y estar en contacto con otros.", formas: ["leer la biblia", "aprend*", "contacto", "comunic*"] },
                { id: "riesgos", peso: 35, texto: "Puede robar horas, sueño y paz, y trae riesgos como la comparación o el ciberacoso.", formas: ["robar", "rob* (horas|sueno|paz|tiempo)", "sueno", "compar*", "ciberacoso", "acoso", "pornograf*", "huella", "desinform*", "noticias falsas", "sin control"] },
              ],
              modelo: "La tecnología no es buena ni mala por sí misma: depende de cómo se use. El teléfono puede servir para leer la Biblia, aprender y estar en contacto con otros, pero también puede robar horas, sueño y paz, y trae riesgos como la comparación y el ciberacoso.",
            },
          },
          {
            apoyo: "Si el teléfono manda, algo está mal",
            ref: "1 Corintios 6:12",
            clave: {
              id: "pr-juventud-2-4-a7-2",
              tipo: "corta",
              pregunta: "¿Qué criterio da Pablo para usar el teléfono, y cuándo sabes que algo está mal?",
              ideas: [
                { id: "conviene", peso: 35, texto: "Todas las cosas son lícitas, pero no todas convienen.", formas: ["no todas convienen", "no todo conviene", "conviene*", "licit*"] },
                { id: "dominar", peso: 35, negativa: true, texto: "Y no dejarse dominar de ninguna cosa.", formas: ["no me dejare dominar", "no (dejarse|dejarnos|dejarme|dejar) dominar", "no (nos|me|te) (domine|dominen|domina)", "sin que (nos|me|te) domine", "no dejarse", "dominar de ninguna", "nada (debe|puede) domin*", "que nada (me|nos|te) domin*", "ninguna cosa"] },
                { id: "manda", peso: 30, texto: "Si el teléfono manda, algo está mal.", formas: ["el telefono manda", "telefono (manda|controla|domina)", "algo esta mal", "manda (el|sobre)", "si manda"] },
              ],
              errores: [
                { id: "dejarse", texto: "Pablo dice: yo no me dejaré dominar de ninguna.", formas: ["(dejarse|dejarnos|dejemos|dejar) dominar", "que (nos|te|me) domine"], anula: "dominar" },
                { id: "todo-conviene", texto: "Todas las cosas son lícitas, pero no todas convienen.", formas: ["todo conviene", "todo nos conviene", "todas convienen", "cosas nos convienen", "todas las cosas convienen"], anula: "conviene" },
                { id: "que-mande", texto: "Si el teléfono manda, algo está mal.", formas: ["(debe|puede) mandar", "tiene que mandar", "que el telefono mande", "que nos mande"], anula: "manda" },
              ],
              modelo: "Pablo dice que todas las cosas son lícitas, pero no todas convienen, y que no se dejará dominar de ninguna. Si el teléfono manda en mi vida, algo está mal.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Discernir el arte y el entretenimiento
    "juventud-2-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué consejo corto da Pablo en 1 Tesalonicenses 5:21?", reverso: "«Examinadlo todo; retened lo bueno».", apoyo: "El consejo de Pablo es corto: «Examinadlo todo; retened lo bueno»" },
              { frente: "¿Qué hacen las canciones, las series y los videojuegos, aunque no lo parezca?", reverso: "Enseñan: cuentan historias sobre qué es bueno, qué es malo y qué da la felicidad.", apoyo: "Las canciones, las series y los videojuegos enseñan, aunque no lo parezca" },
              { frente: "¿Qué medida usa el joven discípulo para discernir?", reverso: "La Biblia.", apoyo: "Discernir: examinarlo todo y retener lo bueno, con la Biblia como medida" },
              { frente: "¿Qué no aprende el joven si se rechaza todo?", reverso: "A pensar y a hablar con los que no creen.", apoyo: "Rechazarlo todo: aleja al joven del mundo, pero no le enseña a pensar ni a hablar con los que no creen" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué le pasa al joven que lo acepta todo?", reverso: "Se adapta, pero termina pensando como el mundo.", apoyo: "Aceptarlo todo: el joven se adapta, pero termina pensando como el mundo" },
              { frente: "¿Qué hace el que crea, como manera de responder a la cultura?", reverso: "Hace canciones, historias, videos y juegos buenos, que muestren la verdad y la belleza de Dios.", apoyo: "Crear: hacer canciones, historias, videos y juegos buenos, que muestren la verdad y la belleza de Dios" },
              { frente: "Según Colosenses 3:17, ¿en el nombre de quién se hace todo?", reverso: "En el nombre del Señor Jesús.", apoyo: "hacerlo todo en el nombre del Señor Jesús" },
              { frente: "¿Qué propone la lección hacer en el grupo con una canción que los jóvenes conocen?", reverso: "Analizarla juntos, para enseñarles a pensar.", apoyo: "Analicen juntos, en el grupo, una canción o una película que los jóvenes conocen" },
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
            consigna: "¿Esta manera de responder a la cultura sirve o no sirve? Lleva cada frase a su grupo.",
            grupos: ["Sirve ante la cultura", "No sirve ante la cultura"],
            frases: [
              { texto: "Examinar una serie con la Biblia como medida", grupo: 0 },
              { texto: "Retener lo bueno de una canción", grupo: 0 },
              { texto: "Hacer un video que muestre la verdad de Dios", grupo: 0 },
              { texto: "Escribir una historia que muestre la belleza de Dios", grupo: 0 },
              { texto: "Prohibirlo todo sin enseñar a pensar", grupo: 1 },
              { texto: "Alejarse del mundo y no hablar con los que no creen", grupo: 1 },
              { texto: "Mirar todo lo que sale sin preguntarse nada", grupo: 1 },
              { texto: "Adaptarse hasta pensar como el mundo", grupo: 1 },
            ],
            apoyo: "Ante la cultura no sirve rechazarlo todo ni aceptarlo todo",
            ref: "1 Tesalonicenses 5:21",
            explica: "Ante la cultura no sirve rechazarlo todo ni aceptarlo todo: el joven discípulo discierne, examinándolo todo con la Biblia como medida, y también crea arte que muestre la verdad y la belleza de Dios.",
          },
          {
            consigna: "¿Qué manera de responder a la cultura describe cada frase? Lleva cada frase a su grupo.",
            grupos: ["Rechazarlo todo", "Aceptarlo todo", "Discernir"],
            frases: [
              { texto: "Aleja al joven del mundo", grupo: 0 },
              { texto: "No le enseña a hablar con los que no creen", grupo: 0 },
              { texto: "El joven se adapta a todo lo que ve", grupo: 1 },
              { texto: "Termina pensando como el mundo", grupo: 1 },
              { texto: "Examina todo y retiene lo bueno", grupo: 2 },
              { texto: "Usa la Biblia como medida", grupo: 2 },
              { texto: "Pregunta qué dice una canción sobre Dios", grupo: 2 },
            ],
            apoyo: "Rechazarlo todo: aleja al joven del mundo, pero no le enseña a pensar ni a hablar con los que no creen",
            ref: "1 Tesalonicenses 5:21",
            explica: "Rechazarlo todo aleja al joven del mundo, pero no le enseña a pensar; aceptarlo todo lo adapta hasta pensar como el mundo; discernir es examinarlo todo y retener lo bueno, con la Biblia como medida.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué responde cada pregunta sobre la canción vive el momento, nada importa mañana? Elige cómo se une la canción con cada respuesta.",
            nodos: [
              { id: "cancion", texto: "Vive el momento, nada importa mañana", x: 50, y: 12 },
              { id: "dios", texto: "No aparece", x: 12, y: 70 },
              { id: "feliz", texto: "El placer de hoy", x: 38, y: 90 },
              { id: "bueno", texto: "Sentirse bien", x: 62, y: 90 },
              { id: "provoca", texto: "Decidir sin pensar en el futuro", x: 88, y: 70 },
            ],
            enlaces: [
              { de: "cancion", a: "dios", relacion: "sobre Dios" },
              { de: "cancion", a: "feliz", relacion: "pone la felicidad en" },
              { de: "cancion", a: "bueno", relacion: "presenta como bueno" },
              { de: "cancion", a: "provoca", relacion: "provoca" },
            ],
            distractores: ["presenta como malo", "tiene de verdad"],
            apoyo: "Sobre Dios: no aparece; la vida se vive como si él no existiera",
            explica: "Sobre Dios, no aparece; sobre el ser humano, la felicidad está en el placer de hoy; lo bueno es sentirse bien; y lo que provoca es decidir sin pensar en el futuro ni en los demás.",
          },
          {
            consigna: "¿Qué dice el análisis de la canción vive el momento, nada importa mañana? Elige cómo se une la canción con cada idea.",
            nodos: [
              { id: "cancion", texto: "Vive el momento, nada importa mañana", x: 50, y: 12 },
              { id: "malo", texto: "Pensar en las consecuencias", x: 12, y: 70 },
              { id: "verdad", texto: "El presente es un regalo", x: 38, y: 90 },
              { id: "falta", texto: "El mañana importa", x: 62, y: 90 },
              { id: "decision", texto: "Aprender a no creerle", x: 88, y: 70 },
            ],
            enlaces: [
              { de: "cancion", a: "malo", relacion: "presenta como malo" },
              { de: "cancion", a: "verdad", relacion: "tiene de verdad" },
              { de: "cancion", a: "falta", relacion: "le falta" },
              { de: "cancion", a: "decision", relacion: "el joven decide" },
            ],
            distractores: ["sobre Dios", "pone la felicidad en"],
            apoyo: "Lo que le falta: que el mañana importa, que el mundo pasa y que el que hace la voluntad de Dios permanece",
            explica: "La canción presenta como malo pensar en las consecuencias; tiene de verdad que el presente es un regalo; le falta que el mañana importa y que el mundo pasa; y el joven decide si le conviene escucharla, y sobre todo aprende a no creerle.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: una canción que dice vive el momento, nada importa mañana",
            ref: "1 Tesalonicenses 5:21",
            titulo: "La canción del campamento",
            relato: [
              "Eres líder de jóvenes. En el campamento, todos cantan una canción de moda que dice vive el momento, nada importa mañana.",
              "Isabela, de catorce años, te pregunta: ¿Está mal escucharla? Tú le propones analizarla juntos con las cuatro preguntas.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué dice la canción de Dios, o qué calla sobre él?",
                opciones: [
                  { texto: "No aparece: la vida se vive como si él no existiera.", bien: true, explica: "Sobre Dios, la canción calla: la vida se vive como si él no existiera." },
                  { texto: "Habla de Dios en cada verso y lo pone en el centro de todo.", explica: "En la canción, Dios no aparece: la vida se vive como si él no existiera." },
                  { texto: "Dice que Dios quiere que vivamos sin pensar en el mañana.", explica: "La canción no habla de Dios: la vida se vive como si él no existiera." },
                ],
                apoyo: "Sobre Dios: no aparece; la vida se vive como si él no existiera",
                explica: "La primera pregunta es qué dice de Dios o qué calla sobre él: en esta canción, Dios no aparece.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué dice la canción del ser humano: qué lo hace feliz?",
                opciones: [
                  { texto: "Que la felicidad está en el placer de hoy.", bien: true, explica: "Sobre el ser humano, la canción dice que la felicidad está en el placer de hoy." },
                  { texto: "Que la felicidad está en servir a los demás.", explica: "La canción pone la felicidad en el placer de hoy." },
                  { texto: "Que la felicidad está en pensar bien en el futuro.", explica: "La canción dice que nada importa mañana: pone la felicidad en el placer de hoy." },
                ],
                apoyo: "Sobre el ser humano: la felicidad está en el placer de hoy",
                explica: "La segunda pregunta mira qué dice del ser humano: para la canción, la felicidad está en el placer de hoy.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué tiene de verdad la canción, y qué le falta?",
                opciones: [
                  { texto: "Tiene de verdad que el presente es un regalo; le falta que el mañana importa.", bien: true, explica: "Tiene de verdad que el presente es un regalo y hay que disfrutarlo; le falta que el mañana importa y que el mundo pasa." },
                  { texto: "No tiene nada de verdad, y tampoco le falta nada, porque es solo una canción más.", explica: "Las canciones enseñan, aunque no lo parezca: esta tiene algo de verdad, y le falta que el mañana importa." },
                  { texto: "Tiene de verdad que nada importa mañana; le falta disfrutar más el presente.", explica: "Lo que le falta es justamente que el mañana importa, que el mundo pasa y que el que hace la voluntad de Dios permanece." },
                ],
                apoyo: "Lo que tiene de verdad: que el presente es un regalo y hay que disfrutarlo",
                explica: "La canción tiene de verdad que el presente es un regalo; le falta que el mañana importa, que el mundo pasa y que el que hace la voluntad de Dios permanece.",
              },
              {
                tipo: "explica",
                apoyo: "La decisión: el joven decide si le conviene escucharla, y sobre todo aprende a no creerle",
                clave: {
                  id: "pr-juventud-2-5-a4-1",
                  tipo: "corta",
                  pregunta: "Isabela te pregunta: Entonces, ¿qué hago con la canción?",
                  ideas: [
                    { id: "decide", peso: 50, texto: "Ella decide si le conviene escucharla.", formas: ["si (le|me|te) conviene", "conviene*", "decid* si", "decide", "elegir si", "elig* si", "si la escucha", "si (escucharla|oirla)"] },
                    { id: "creer", peso: 50, negativa: true, texto: "Y sobre todo aprende a no creerle.", formas: ["no le (creas|crea|cree|creo|creamos)", "no (creerle|creer|creas|crea)", "aprend* a no", "no hacerle caso", "no le (hagas|hago|haga) caso"] },
                  ],
                  errores: [
                    { id: "creerle", texto: "Lo más importante es aprender a no creerle a la canción.", formas: ["le crea todo", "creerle todo", "que le crea", "tiene que creerle"], anula: "decide" },
                  ],
                  modelo: "Le digo que ella decide si le conviene escucharla, pero que sobre todo aprenda a no creerle: el mañana sí importa, y el que hace la voluntad de Dios permanece para siempre.",
                },
              },
            ],
          },
          {
            apoyo: "Analicen juntos, en el grupo, una canción o una película que los jóvenes conocen",
            ref: "Filipenses 4:8",
            titulo: "Analizar en el grupo",
            relato: [
              "Eres líder de jóvenes. En lugar de dar una lista de lo prohibido, decides analizar con el grupo una canción que todos conocen.",
              "La canción repite: vive el momento, nada importa mañana. Usan juntos las cuatro preguntas para discernir.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué presenta la canción como bueno y qué como malo?",
                opciones: [
                  { texto: "Lo bueno es sentirse bien; lo malo, pensar en las consecuencias.", bien: true, explica: "La canción presenta como bueno sentirse bien, y como malo pensar en las consecuencias." },
                  { texto: "Lo bueno es pensar en los demás; lo malo, decidir sin pensar en nada.", explica: "La canción presenta como bueno sentirse bien, y como malo, pensar en las consecuencias." },
                  { texto: "Lo bueno es obedecer a Dios; lo malo, buscar el placer de cada día.", explica: "En la canción Dios no aparece: lo bueno es sentirse bien." },
                ],
                apoyo: "Lo bueno y lo malo: lo bueno es sentirse bien; lo malo, pensar en las consecuencias",
                explica: "La tercera pregunta mira qué presenta como bueno y qué como malo: aquí, lo bueno es sentirse bien; lo malo, pensar en las consecuencias.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué les provoca pensar, sentir o hacer?",
                opciones: [
                  { texto: "Decidir sin pensar en el futuro ni en los demás.", bien: true, explica: "Lo que provoca la canción es decidir sin pensar en el futuro ni en los demás." },
                  { texto: "Pensar con calma antes de cada decisión importante.", explica: "La canción dice nada importa mañana: provoca decidir sin pensar en el futuro." },
                  { texto: "Buscar la voluntad de Dios en todo lo que hacen.", explica: "En la canción Dios no aparece: provoca decidir sin pensar en el futuro ni en los demás." },
                ],
                apoyo: "Lo que provoca: decidir sin pensar en el futuro ni en los demás",
                explica: "La cuarta pregunta es qué me provoca pensar, sentir o hacer: esta canción provoca decidir sin pensar en el futuro ni en los demás.",
              },
              {
                tipo: "situacion",
                pregunta: "Un joven dice: Entonces la canción está mal en todo. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que tiene algo de verdad: el presente es un regalo y hay que disfrutarlo.", bien: true, explica: "Lo que tiene de verdad es que el presente es un regalo y hay que disfrutarlo." },
                  { texto: "Que sí: no tiene nada bueno, y hay que prohibirla en el grupo desde hoy mismo.", explica: "Ni todo es malo ni todo es bueno: hay que examinar, y retener lo bueno." },
                  { texto: "Que no: todo lo que dice es verdad, y a la canción no le falta nada.", explica: "Le falta que el mañana importa, que el mundo pasa y que el que hace la voluntad de Dios permanece." },
                ],
                apoyo: "Lo que tiene de verdad: que el presente es un regalo y hay que disfrutarlo",
                explica: "Ni todo es malo ni todo es bueno: la canción tiene de verdad que el presente es un regalo, y le falta que el mañana importa.",
              },
              {
                tipo: "explica",
                apoyo: "Es mejor enseñarles a pensar que darles solo una lista de lo prohibido",
                clave: {
                  id: "pr-juventud-2-5-a4-2",
                  tipo: "corta",
                  pregunta: "¿Por qué es mejor analizar juntos la canción que dar solo una lista de lo prohibido?",
                  ideas: [
                    { id: "pensar", peso: 50, texto: "Porque es mejor enseñarles a pensar.", formas: ["ensenar* a pensar", "aprend* a pensar", "a pensar", "pensar por (si|ellos)", "discern*"] },
                    { id: "examinar", peso: 50, texto: "Así aprenden a examinarlo todo y a retener lo bueno.", formas: ["examin*", "retener lo bueno", "retien* lo bueno", "cuatro preguntas", "con la biblia", "con lo bueno", "revis* todo", "revisarlo todo"] },
                  ],
                  modelo: "Porque es mejor enseñarles a pensar que darles solo una lista de lo prohibido. Analizando juntos, aprenden a examinarlo todo con las cuatro preguntas y a retener lo bueno.",
                },
              },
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
            consigna: "Completa qué es crear, como manera de responder a la cultura.",
            texto: "Crear es hacer [[canciones]], historias, videos y juegos buenos, que muestren la [[verdad]] y la [[belleza]] de Dios.",
            distractores: ["excusas", "mentira", "fealdad"],
            errores: {
              excusas: "Crear es hacer canciones, historias, videos y juegos buenos.",
              mentira: "El arte que crea el joven muestra la verdad de Dios.",
              fealdad: "El arte que crea el joven muestra la belleza de Dios.",
            },
            apoyo: "Crear: hacer canciones, historias, videos y juegos buenos, que muestren la verdad y la belleza de Dios",
            explica: "Crear es una manera de responder a la cultura: hacer canciones, historias, videos y juegos buenos, que muestren la verdad y la belleza de Dios.",
          },
          {
            consigna: "Completa lo que hace también el joven discípulo, según la lección.",
            texto: "El joven discípulo también [[crea]] arte que muestre la verdad y la [[belleza]] de Dios, y lo hace todo en el [[nombre]] del Señor Jesús.",
            distractores: ["rechaza", "fealdad", "lugar"],
            errores: {
              rechaza: "El joven discípulo discierne y también crea arte que muestre la verdad y la belleza de Dios.",
              fealdad: "El arte que crea el joven muestra la verdad y la belleza de Dios.",
              lugar: "Todo se hace en el nombre del Señor Jesús.",
            },
            apoyo: "y también crea arte que muestre la verdad y la belleza de Dios",
            ref: "Colosenses 3:17",
            explica: "El joven discípulo discierne y también crea arte que muestre la verdad y la belleza de Dios: escuchar, mirar y crear también se hacen delante del Señor, «todo en el nombre del Señor Jesús».",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una joven del grupo te dice: Me encanta hacer videos, pero en la iglesia solo me dicen lo que no debo ver.",
            pregunta: "¿Cómo la animas?",
            opciones: [
              { texto: "Que haga videos buenos que muestren la verdad y la belleza de Dios.", bien: true, explica: "Crear es una manera de responder a la cultura: hacer videos buenos, que muestren la verdad y la belleza de Dios." },
              { texto: "Que deje los videos, porque eso no tiene nada que ver con servir a Dios.", explica: "Hacer canciones, historias, videos y juegos buenos también muestra la verdad y la belleza de Dios." },
              { texto: "Que haga cualquier video que le guste, porque crear no tiene que ver con Dios.", explica: "Todo lo que hacemos, también crear, se hace en el nombre del Señor Jesús." },
              { texto: "Que primero aprenda de memoria la lista de todo lo que no debe ver.", explica: "Es mejor enseñarles a pensar que darles solo una lista de lo prohibido." },
            ],
            apoyo: "Crear: hacer canciones, historias, videos y juegos buenos, que muestren la verdad y la belleza de Dios",
            ref: "Colosenses 3:17",
            explica: "Ante la cultura, el joven también crea: hace canciones, historias, videos y juegos buenos, que muestren la verdad y la belleza de Dios, y lo hace en el nombre del Señor Jesús.",
          },
          {
            caso: "Un joven que toca la guitarra te dice: Quiero escribir canciones, pero no sé si algo mío puede honrar a Dios.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que sí: puede hacer canciones buenas, en el nombre del Señor Jesús.", bien: true, explica: "Crear es hacer canciones buenas, que muestren la verdad y la belleza de Dios, y todo se hace en el nombre del Señor Jesús." },
              { texto: "Que no: solo los cantos de la iglesia pueden mostrar algo de Dios.", explica: "Crear canciones, historias, videos y juegos buenos es una manera de mostrar la verdad y la belleza de Dios." },
              { texto: "Que escriba lo que esté de moda, aunque no muestre nada verdadero.", explica: "Pablo pide pensar en todo lo verdadero, honesto, justo, puro y amable." },
              { texto: "Que no pierda el tiempo escribiendo, y mejor escuche lo que hacen otros.", explica: "El joven discípulo no solo escucha: también crea arte que muestre la verdad y la belleza de Dios." },
            ],
            apoyo: "Escuchar, mirar y crear también se hacen delante de él",
            ref: "Colosenses 3:17",
            explica: "Escuchar, mirar y crear también se hacen delante del Señor: el joven puede crear canciones buenas, que muestren la verdad y la belleza de Dios, en el nombre del Señor Jesús.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Ante la cultura no sirve rechazarlo todo ni aceptarlo todo",
            ref: "1 Tesalonicenses 5:21",
            clave: {
              id: "pr-juventud-2-5-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué no sirve rechazarlo todo ni aceptarlo todo ante la cultura, y qué hace el joven discípulo?",
              ideas: [
                { id: "rechazar", peso: 35, negativa: true, texto: "Rechazarlo todo aleja al joven del mundo, pero no le enseña a pensar ni a hablar con los que no creen.", formas: ["no le ensena a pensar", "no ensena a pensar", "no (sabe|aprende) a (pensar|hablar)", "aleja* del mundo", "alejarse del mundo", "hablar con los que no creen"] },
                { id: "aceptar", peso: 35, negativa: true, texto: "Aceptarlo todo lo adapta, y termina pensando como el mundo.", formas: ["pensando como el mundo", "pensar como el mundo", "piensa* como el mundo", "se adapta", "adapt*", "igual que el mundo", "como piensa el mundo"] },
                { id: "discernir", peso: 30, texto: "El joven discierne: examina todo y retiene lo bueno, con la Biblia como medida.", formas: ["discern*", "examin*", "retener lo bueno", "retien* lo bueno", "biblia como medida"] },
              ],
              modelo: "Rechazarlo todo aleja al joven del mundo, pero no le enseña a pensar ni a hablar con los que no creen; aceptarlo todo lo adapta y termina pensando como el mundo. El joven discípulo discierne: examina todo y retiene lo bueno, con la Biblia como medida.",
            },
          },
          {
            apoyo: "Discernir: examinarlo todo y retener lo bueno, con la Biblia como medida",
            ref: "1 Tesalonicenses 5:21",
            clave: {
              id: "pr-juventud-2-5-a7-2",
              tipo: "corta",
              pregunta: "Un papá te dice: A mi hijo le prohíbo toda la música, y así está protegido. ¿Qué le explicas?",
              ideas: [
                { id: "rechazar", peso: 40, negativa: true, texto: "Que rechazarlo todo aleja al joven del mundo, pero no le enseña a pensar ni a hablar con los que no creen.", formas: ["no le ensena a pensar", "no ensena a pensar", "no (sabe|aprende|aprendera) a (pensar|hablar)", "aleja* del mundo", "alejarse del mundo", "hablar con los que no creen"] },
                { id: "discernir", peso: 40, texto: "Que es mejor enseñarle a discernir: examinarlo todo y retener lo bueno, con la Biblia como medida.", formas: ["discern*", "examin*", "retener lo bueno", "retien* lo bueno", "ensenar* a pensar", "biblia como medida", "cuatro preguntas"] },
                { id: "crear", peso: 20, texto: "Y animarlo también a crear canciones buenas que muestren la verdad y la belleza de Dios.", formas: ["crear (canciones|musica|arte|algo|cosas)", "(componer|escribir|hacer) (canciones|musica)", "belleza de dios", "verdad y la belleza"] },
              ],
              modelo: "Le explico que rechazarlo todo aleja al joven del mundo, pero no le enseña a pensar ni a hablar con los que no creen. Es mejor enseñarle a discernir, examinarlo todo y retener lo bueno con la Biblia como medida, y animarlo a crear canciones buenas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Responder con verdad y amor
    "juventud-2-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué es el momento en que alguien le dice a un joven que su fe no tiene sentido?", reverso: "No una derrota, sino una oportunidad para dar razón de la esperanza.", apoyo: "Ese momento no es una derrota: es una oportunidad para dar razón de la esperanza" },
              { frente: "¿Con qué actitud pide Pedro presentar defensa de la fe?", reverso: "Con mansedumbre y reverencia.", apoyo: "Pedro pide estar siempre preparados para presentar defensa con mansedumbre y reverencia" },
              { frente: "¿Qué hace la verdad sin amor, y qué hace el amor sin verdad?", reverso: "La verdad sin amor hiere; el amor sin verdad engaña.", apoyo: "Verdad sin amor hiere; amor sin verdad engaña" },
              { frente: "¿Qué hizo Pablo en Atenas para hablar de Dios?", reverso: "Citó a los poetas de ellos: buscó un punto en común.", apoyo: "Buscó un punto en común para hablar de Dios" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Colosenses 4:6, ¿cómo debe ser siempre nuestra palabra?", reverso: "Con gracia, sazonada con sal.", apoyo: "la palabra, con gracia y sazonada con sal, para responder a cada uno" },
              { frente: "¿Qué necesita cada persona, según la lección?", reverso: "Una respuesta para ella.", apoyo: "Cada persona necesita una respuesta para ella" },
              { frente: "¿Qué responde la lección a quien dice que la ciencia contradice la Biblia?", reverso: "Que muchos científicos han sido creyentes, y que la Biblia y la ciencia responden preguntas distintas.", apoyo: "Muchos científicos han sido creyentes, y la Biblia y la ciencia responden preguntas distintas" },
              { frente: "¿Por qué Jesús es el único camino, según la lección?", reverso: "Porque él es el único que murió por nuestros pecados y resucitó.", apoyo: "Porque él es el único que murió por nuestros pecados y resucitó" },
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
            consigna: "Completa por qué la verdad y el amor van juntos.",
            texto: "La verdad y el amor van juntos: la verdad sin amor [[hiere]], y el amor sin verdad [[engaña]].",
            distractores: ["sana", "salva"],
            errores: {
              sana: "La verdad sin amor hiere.",
              salva: "El amor sin verdad engaña.",
            },
            apoyo: "La verdad y el amor van juntos",
            ref: "Efesios 4:15",
            explica: "La verdad y el amor van juntos, «siguiendo la verdad en amor»: la verdad sin amor hiere, y el amor sin verdad engaña.",
          },
          {
            consigna: "Completa cómo deben ser nuestras palabras al responder.",
            texto: "Nuestra palabra va siempre con [[gracia]] y sazonada con [[sal]], porque cada [[persona]] necesita una respuesta para ella.",
            distractores: ["enojo", "miel", "iglesia"],
            errores: {
              enojo: "La palabra va siempre con gracia.",
              miel: "La palabra va sazonada con sal.",
              iglesia: "Cada persona necesita una respuesta para ella.",
            },
            apoyo: "Cada persona necesita una respuesta para ella",
            ref: "Colosenses 4:6",
            explica: "Las palabras importan: «Sea vuestra palabra siempre con gracia, sazonada con sal, para que sepáis cómo debéis responder a cada uno». Cada persona necesita una respuesta para ella.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 2,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada pregunta que escuchan los jóvenes con lo que responde la lección.",
            pares: [
              ["¿La ciencia contradice la Biblia?", "La Biblia y la ciencia responden preguntas distintas"],
              ["¿Por qué Dios permite el sufrimiento?", "En la cruz Dios mismo sufrió por nosotros"],
              ["¿Por qué Jesús sería el único camino?", "Es el único que murió por nuestros pecados y resucitó"],
            ],
            apoyo: "Muchos científicos han sido creyentes, y la Biblia y la ciencia responden preguntas distintas",
            explica: "Muchos científicos han sido creyentes, y la Biblia y la ciencia responden preguntas distintas; la Biblia no esconde el dolor, y en la cruz Dios mismo sufrió por nosotros; y Jesús es el único que murió por nuestros pecados y resucitó.",
          },
          {
            consigna: "Une lo que le dicen a un joven en la escuela con la respuesta que da la lección.",
            pares: [
              ["Un compañero: La ciencia y la Biblia se contradicen", "Muchos científicos han sido creyentes"],
              ["Una amiga: Si Dios existe, ¿por qué hay tanto dolor?", "La Biblia no esconde el dolor, y Dios prometió hacer nuevas todas las cosas"],
              ["Un profesor: Hay muchos caminos para llegar a Dios", "Jesús es el único que murió por nuestros pecados y resucitó"],
              ["Otro compañero: Tu fe no tiene sentido", "Es una oportunidad para dar razón de la esperanza"],
            ],
            apoyo: "Tarde o temprano, un compañero o un profesor le dirá a un joven cristiano que su fe no tiene sentido",
            ref: "1 Pedro 3:15-16",
            explica: "Muchos científicos han sido creyentes; la Biblia no esconde el dolor, y Dios prometió hacer nuevas todas las cosas; Jesús es el único que murió por nuestros pecados y resucitó; y cuando alguien dice que la fe no tiene sentido, es una oportunidad para dar razón de la esperanza.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "En una conversación con alguien que piensa distinto escucha, pregunta, reconoce lo verdadero, muestra la diferencia, presenta a Cristo y deja la puerta abierta, sin perder la amistad",
            ref: "1 Pedro 3:15-16",
            situacion: "Eres líder de jóvenes. Kevin, amigo de uno de tus jóvenes, visita la reunión. Al final te dice: Para mí, todas las religiones son iguales.",
            escenas: [
              {
                id: "e1",
                narra: "Kevin empieza a explicarte por qué lo piensa.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo dejas explicar lo que piensa, sin interrumpirlo.", valor: 2, explica: "Paso 1, escuchar: deja que tu amigo explique lo que piensa, sin interrumpir." },
                  { texto: "Lo interrumpes enseguida para decirle que está equivocado.", valor: 0, explica: "El primer paso es escuchar: dejar que explique lo que piensa, sin interrumpir." },
                  { texto: "Lo escuchas un momento y enseguida le das tu respuesta.", valor: 1, explica: "Escuchar un poco no basta: deja que explique lo que piensa, sin interrumpir, y después pregunta." },
                ],
              },
              {
                id: "e2",
                narra: "Kevin termina de explicar su idea.",
                pregunta: "¿Qué le dices ahora?",
                opciones: [
                  { texto: "Le preguntas qué quiere decir con iguales.", valor: 2, explica: "Paso 2, preguntar: ¿qué quieres decir con iguales? ¿Que todas enseñan a ser buenos, o que todas dicen lo mismo de Dios?" },
                  { texto: "Le preguntas por qué no lee la Biblia, si es tan clara.", valor: 0, explica: "El paso 2 es preguntar qué quiere decir con iguales, para entenderlo." },
                  { texto: "Supones lo que quiso decir y pasas a responderle.", valor: 1, explica: "Antes de responder, pregunta: ¿qué quieres decir con iguales?" },
                ],
              },
              {
                id: "e3",
                narra: "Kevin responde: Quiero decir que todas enseñan a ser buenos.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que muchas enseñan cosas buenas, pero dicen cosas distintas de Dios.", valor: 2, explica: "Se reconoce lo verdadero, que muchas religiones enseñan cosas buenas, como el amor al prójimo, y se muestra la diferencia: dicen cosas distintas sobre Dios y sobre la salvación." },
                  { texto: "Que las otras religiones no enseñan nada bueno, y que todas están mal.", valor: 0, explica: "Es cierto que muchas religiones enseñan cosas buenas, como el amor al prójimo: se reconoce lo verdadero." },
                  { texto: "Que tiene razón, y que por eso da lo mismo cuál de todas se siga.", valor: 0, explica: "Las religiones dicen cosas distintas sobre Dios y sobre la salvación, y no todas pueden ser verdad a la vez." },
                ],
              },
              {
                id: "e4",
                narra: "Kevin se queda pensando y te pregunta qué tiene de distinto el cristianismo.",
                pregunta: "¿Cómo sigues?",
                opciones: [
                  { texto: "Le dices que Dios vino a buscarnos en Jesús y lo invitas a leer juntos.", valor: 2, explica: "El cristianismo no dice que nosotros llegamos a Dios por ser buenos, sino que Dios vino a buscarnos en Jesús. Y se deja la puerta abierta: leer juntos un evangelio, sin presión." },
                  { texto: "Le dices que, si no cree hoy mismo, ya no tienen nada más de qué hablar.", valor: 0, explica: "Se deja la puerta abierta: se lo invita a leer juntos un evangelio, sin presión, y se sigue siendo su amigo." },
                  { texto: "Le dices que se llega a Dios siendo bueno, y que lo siga intentando.", valor: 0, explica: "El cristianismo no dice que nosotros llegamos a Dios por ser buenos, sino que Dios vino a buscarnos en Jesús." },
                ],
              },
            ],
          },
          {
            apoyo: "Ensayen en el grupo: un joven hace de compañero que duda y otro responde con los seis pasos",
            ref: "Colosenses 4:6",
            situacion: "Eres líder de jóvenes. Andrea, de dieciséis años, mañana va a conversar con una compañera que le dijo: Todas las religiones son iguales. Le propones ensayar juntos.",
            escenas: [
              {
                id: "e1",
                narra: "Haces de compañera que duda, y Andrea empieza a responder sin dejarte terminar.",
                pregunta: "¿Qué le aconsejas?",
                opciones: [
                  { texto: "Que primero deje hablar a su compañera, sin interrumpir.", valor: 2, explica: "Paso 1, escuchar: deja que tu amigo explique lo que piensa, sin interrumpir.", siguiente: "e2" },
                  { texto: "Que le gane la discusión desde la primera frase que diga.", valor: 0, explica: "No se trata de ganar: primero se escucha, sin interrumpir.", siguiente: "e1b" },
                  { texto: "Que la escuche, pero que le lea enseguida varios versículos.", valor: 1, explica: "Antes de responder, se escucha y se pregunta qué quiere decir con iguales.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Andrea dice: Si no le gano rápido, va a pensar que ella tiene razón.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que escuchar no es perder: es el primer paso de la conversación.", valor: 2, explica: "Paso 1, escuchar: deja que tu amigo explique lo que piensa, sin interrumpir.", siguiente: "e2" },
                  { texto: "Que tiene razón, y que hable más fuerte para que no la interrumpan.", valor: 0, explica: "Pedro pide presentar defensa con mansedumbre y reverencia.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En el ensayo, Andrea dice: Las otras religiones son pura mentira.",
                pregunta: "¿Qué le propones decir en su lugar?",
                opciones: [
                  { texto: "Que muchas religiones enseñan cosas buenas, como el amor al prójimo.", valor: 2, explica: "Paso 3, reconocer lo verdadero: es cierto que muchas religiones enseñan cosas buenas, como el amor al prójimo." },
                  { texto: "Que lo repita todavía más fuerte, para que se note lo segura que está.", valor: 0, explica: "Verdad sin amor hiere: primero se reconoce lo verdadero." },
                  { texto: "Que no diga nada sobre las otras religiones, y hable solo de la suya.", valor: 1, explica: "Callar no basta: se reconoce lo verdadero y después se muestra la diferencia." },
                ],
              },
              {
                id: "e3",
                narra: "Ahora Andrea tiene que mostrar la diferencia y presentar a Cristo.",
                pregunta: "¿Qué le ayudas a decir?",
                opciones: [
                  { texto: "Que dicen cosas distintas, y que Dios vino a buscarnos en Jesús.", valor: 2, explica: "Las religiones dicen cosas distintas sobre Dios y sobre la salvación; el cristianismo no dice que llegamos a Dios por ser buenos, sino que Dios vino a buscarnos en Jesús." },
                  { texto: "Que los cristianos llegan a Dios porque son mejores personas que otros.", valor: 0, explica: "El cristianismo no dice que nosotros llegamos a Dios por ser buenos, sino que Dios vino a buscarnos en Jesús." },
                  { texto: "Que en el fondo todas dicen lo mismo de Dios, con otras palabras.", valor: 0, explica: "Las religiones dicen cosas distintas sobre Dios y sobre la salvación, y no todas pueden ser verdad a la vez." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los seis pasos de una conversación con alguien que piensa distinto, como los presenta la lección.",
            pasos: ["Escuchar sin interrumpir", "Preguntar qué quiere decir", "Reconocer lo verdadero", "Mostrar la diferencia", "Presentar a Cristo", "Dejar la puerta abierta"],
            apoyo: "En una conversación con alguien que piensa distinto escucha, pregunta, reconoce lo verdadero, muestra la diferencia, presenta a Cristo y deja la puerta abierta, sin perder la amistad",
            explica: "Primero se escucha y se pregunta; después se reconoce lo verdadero y se muestra la diferencia; al final se presenta a Cristo y se deja la puerta abierta, sin perder la amistad.",
          },
          {
            consigna: "Un amigo te dice que todas las religiones son iguales. Ordena lo que haces en la conversación, del primer paso al último.",
            pasos: [
              "Dejas que explique lo que piensa, sin interrumpir",
              "Le preguntas qué quiere decir con iguales",
              "Reconoces que muchas religiones enseñan cosas buenas",
              "Le muestras que dicen cosas distintas sobre Dios",
              "Le cuentas que Dios vino a buscarnos en Jesús",
              "Lo invitas a leer juntos un evangelio, sin presión",
            ],
            apoyo: "Paso 6, dejar la puerta abierta: invítalo a leer juntos un evangelio, sin presión, y sigue siendo su amigo",
            explica: "Escuchar, preguntar, reconocer lo verdadero, mostrar la diferencia, presentar a Cristo y dejar la puerta abierta: invitarlo a leer juntos un evangelio, sin presión, y seguir siendo su amigo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven del grupo te escribe: Publiqué un versículo y un compañero comentó que mi fe no tiene sentido. ¿Le contesto con todo?",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que lo vea como una oportunidad y le responda con gracia y mansedumbre.", bien: true, explica: "Ese momento no es una derrota: es una oportunidad para dar razón de la esperanza, con mansedumbre y reverencia." },
              { texto: "Que le conteste burlándose de él, para que aprenda a respetar su fe.", explica: "La palabra va siempre con gracia: la verdad sin amor hiere." },
              { texto: "Que borre su publicación y que no vuelva a hablar de su fe en las redes.", explica: "Ese momento no es una derrota: es una oportunidad para dar razón de la esperanza." },
              { texto: "Que le responda con muchos versículos, aunque lo haga con mucho enojo.", explica: "Pedro pide presentar defensa con mansedumbre y reverencia: preparados, pero con mansedumbre." },
            ],
            apoyo: "Ese momento no es una derrota: es una oportunidad para dar razón de la esperanza",
            ref: "1 Pedro 3:15-16",
            explica: "Un comentario así no es una derrota, sino una oportunidad para dar razón de la esperanza: se responde con mansedumbre y reverencia, y con una palabra llena de gracia.",
          },
          {
            caso: "Una líder que te ayuda con los jóvenes te dice: Mis chicos no saben qué responder cuando en la escuela se burlan de su fe. ¿Qué hago?",
            pregunta: "¿Qué le propones?",
            opciones: [
              { texto: "Que ensayen en el grupo: uno hace de compañero que duda y otro responde.", bien: true, explica: "Ensayen en el grupo: un joven hace de compañero que duda y otro responde con los seis pasos; después conversen qué salió bien y qué se puede decir con más gracia." },
              { texto: "Que les diga que eviten hablar de su fe, para que nadie se burle más de ellos.", explica: "Pedro pide estar siempre preparados para presentar defensa de la esperanza." },
              { texto: "Que les dé frases fuertes para que ganen cada discusión con sus compañeros.", explica: "Se responde con mansedumbre y reverencia, y con gracia: la verdad sin amor hiere." },
              { texto: "Que espere a que crezcan, porque esas preguntas son solo para los adultos.", explica: "Tarde o temprano, un compañero o un profesor le dirá a un joven cristiano que su fe no tiene sentido: hay que estar preparados." },
            ],
            apoyo: "Ensayen en el grupo: un joven hace de compañero que duda y otro responde con los seis pasos",
            ref: "1 Pedro 3:15-16",
            explica: "Para preparar a los jóvenes, se ensaya en el grupo: uno hace de compañero que duda y otro responde con los seis pasos; después conversan qué salió bien y qué se puede decir con más gracia.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Verdad sin amor hiere; amor sin verdad engaña",
            ref: "1 Pedro 3:15-16",
            clave: {
              id: "pr-juventud-2-6-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se responde a una pregunta difícil con verdad y amor, según lo que enseña la lección?",
              ideas: [
                { id: "preparados", peso: 35, texto: "Estar siempre preparados para presentar defensa, con mansedumbre y reverencia.", formas: ["preparad*", "mansedumbre", "reverencia", "presentar defensa", "dar razon"] },
                { id: "juntos", peso: 35, texto: "La verdad y el amor van juntos: verdad sin amor hiere; amor sin verdad engaña.", formas: ["verdad (en|con|y) amor", "verdad y el amor", "amor y (la|con) verdad", "sin amor hiere", "hiere", "engana", "van juntos"] },
                { id: "gracia", peso: 30, texto: "Con una palabra llena de gracia, sazonada con sal, porque cada persona necesita una respuesta para ella.", formas: ["gracia", "sazonada", "con sal", "cada persona", "cada uno"] },
              ],
              modelo: "Hay que estar siempre preparados para presentar defensa, con mansedumbre y reverencia. La verdad y el amor van juntos: verdad sin amor hiere, y amor sin verdad engaña. Y la palabra va siempre con gracia, porque cada persona necesita una respuesta para ella.",
            },
          },
          {
            apoyo: "Buscó un punto en común para hablar de Dios",
            ref: "Hechos 17:26-28",
            clave: {
              id: "pr-juventud-2-6-a7-2",
              tipo: "corta",
              pregunta: "Un joven te pregunta: ¿Cómo hago para que mis palabras ayuden a mi amigo que no cree, y no lo alejen?",
              ideas: [
                { id: "gracia", peso: 35, texto: "Que su palabra vaya siempre con gracia, sazonada con sal, porque cada persona necesita una respuesta para ella.", formas: ["gracia", "sazonada", "con sal", "cada persona", "mansedumbre"] },
                { id: "comun", peso: 35, texto: "Que busque un punto en común, como Pablo, que citó a los poetas de Atenas.", formas: ["punto en comun", "en comun", "poetas", "algo que (el|ellos) (conoce|conocen)", "lo que (el|ellos) (conoce|conocen)", "como pablo"] },
                { id: "amistad", peso: 30, negativa: true, texto: "Y que deje la puerta abierta, sin perder la amistad.", formas: ["puerta abierta", "perder la amistad", "su amistad", "siendo su amigo", "sigue siendo", "seguir siendo", "no deje de ser", "no dejar de ser", "nunca deje de ser", "sin presion"] },
              ],
              modelo: "Le digo que su palabra vaya siempre con gracia, porque cada persona necesita una respuesta para ella. Que busque un punto en común, como Pablo con los poetas de Atenas, y que deje la puerta abierta, sin perder la amistad.",
            },
          },
        ],
      },
    ],
  },
};
