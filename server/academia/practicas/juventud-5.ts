/**
 * Las prácticas de la materia `juventud-5` (especialidad). Hechas solo con lo que dice cada lección
 * (server/academia/contenido/juventud-5.ts), con la guía de docs/academia-practicas.md.
 *
 * «Evangelismo entre jóvenes» lleva al mundo de los jóvenes lo de «Compartir mi fe» (Nivel 1), «Evangelismo personal»
 * (Nivel 2) y «Evangelismo personal avanzado» (evangelismo-misiones-1): no repite sus actividades (el embajador, el
 * resumen de 1 Corintios 15, la samaritana, la lista de oración del equipo, las tres partes del testimonio de Pablo),
 * sino que practica lo propio de cada lección con situaciones de quien evangeliza a jóvenes: el mapa de amigos, el
 * evangelio en cuatro partes y el testimonio de dos minutos, la conversación con un compañero, la escuela, el club
 * cristiano y las redes, la noche de amigos y su seguimiento, y el amigo que duda o dice que no.
 * Las lecciones no marcan nada por confirmar. Lo de la Ley de Igualdad de Acceso se pregunta solo con las palabras de la
 * lección (que se presenta como una guía general, no como un consejo legal).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_JUVENTUD_5: PracticasMateria = {
  materia: "juventud-5",
  mision: {
    titulo: "Amigos que traen amigos a Jesús",
    intro: "Tu pastor te encargó el evangelismo del grupo de jóvenes este año. Quieres que cada joven vea a sus compañeros como su campo misionero: que haga su mapa de amigos, que sepa explicar el evangelio en cuatro partes y contar su testimonio en dos minutos, que lleve sus conversaciones hacia la fe sin manipular, que sea luz en la escuela y en las redes, que el grupo prepare una noche de amigos con su seguimiento y que nadie se rinda ante las dudas y el rechazo. Repasa las seis lecciones para tener cada paso listo.",
    cierre: "Ya sabes guiar a los jóvenes a ser misioneros entre sus compañeros: cambiar la manera sin cambiar el mensaje, explicar el evangelio de la gracia, ser buenos amigos, vivir la fe con valor y con respeto, invitar sin presión, dar raíces a cada decisión y seguir sembrando, porque sembrar también es fruto. Como Pablo: «a todos me he hecho de todo, para que de todos modos salve a algunos».",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Por qué alcanzar a los jóvenes
    "juventud-5-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué los jóvenes creyentes son los mejores misioneros entre sus compañeros?", reverso: "Porque muchos jóvenes nunca entrarían solos a una iglesia, pero sí escucharían a un amigo.", apoyo: "Muchos jóvenes nunca entrarían solos a una iglesia, pero sí escucharían a un amigo" },
              { frente: "¿Qué necesitan los jóvenes que no conocen a Cristo?", reverso: "Que alguien les hable de él.", apoyo: "Los jóvenes que no conocen a Cristo necesitan que alguien les hable de él" },
              { frente: "¿Qué hizo Andrés después de conocer a Jesús?", reverso: "Halló primero a su hermano Simón y lo trajo a Jesús.", apoyo: "Andrés halló primero a su hermano y lo trajo a Jesús" },
              { frente: "Al acercarse a cada persona, ¿qué cambiaba Pablo y qué no cambiaba?", reverso: "Cambiaba la manera, no el mensaje.", apoyo: "Cambiaba la manera, no el mensaje" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pregunta de Pablo, en Romanos 10:14, sigue vigente?", reverso: "«¿Y cómo creerán en aquel de quien no han oído?»", apoyo: "Pablo hace una pregunta que sigue vigente" },
              { frente: "Según el ejemplo de Andrés, ¿cómo empieza muchas veces el evangelismo?", reverso: "Uno que encontró a Cristo trae a otro.", apoyo: "Así empieza muchas veces el evangelismo: uno que encontró a Cristo trae a otro" },
              { frente: "¿Qué pide el líder a cada joven de su grupo?", reverso: "Que haga su mapa de amigos, y que oren juntos cada semana por esos nombres.", apoyo: "Pide a cada joven de tu grupo que haga su mapa de amigos, y oren juntos cada semana por esos nombres" },
              { frente: "¿Qué empieza a ver un ministerio que ora por nombres concretos?", reverso: "Nombres concretos que llegan.", apoyo: "Un ministerio que ora por nombres concretos empieza a ver nombres concretos llegar" },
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
            consigna: "Sobre por qué alcanzar a los jóvenes que no conocen a Cristo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Muchos jóvenes nunca entrarían solos a una iglesia, pero sí escucharían a un amigo.", verdad: true, explica: "Por eso los jóvenes creyentes son los mejores misioneros entre sus compañeros.", apoyo: "Muchos jóvenes nunca entrarían solos a una iglesia, pero sí escucharían a un amigo" },
              { texto: "Los jóvenes que no conocen a Cristo lo van a encontrar solos, aunque nadie les hable de él.", verdad: false, explica: "Pablo pregunta: «¿Y cómo oirán sin haber quien les predique?». Los jóvenes que no conocen a Cristo necesitan que alguien les hable de él.", apoyo: "Los jóvenes que no conocen a Cristo necesitan que alguien les hable de él", ref: "Romanos 10:14" },
              { texto: "Los jóvenes creyentes son los mejores misioneros entre sus compañeros.", verdad: true, explica: "Muchos jóvenes nunca entrarían solos a una iglesia, pero sí escucharían a un amigo.", apoyo: "Por eso los jóvenes creyentes son los mejores misioneros entre sus compañeros" },
            ],
          },
          {
            consigna: "Sobre la pregunta de Romanos 10:14 y los jóvenes: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Pablo pregunta cómo creerán en aquel de quien no han oído.", verdad: true, explica: "Es su pregunta: «¿Y cómo creerán en aquel de quien no han oído? ¿Y cómo oirán sin haber quien les predique?».", apoyo: "«¿Y cómo creerán en aquel de quien no han oído? ¿Y cómo oirán sin haber quien les predique?»", ref: "Romanos 10:14" },
              { texto: "La pregunta de Pablo en Romanos 10:14 ya no vale para los jóvenes de hoy.", verdad: false, explica: "Es una pregunta que sigue vigente: los jóvenes que no conocen a Cristo necesitan que alguien les hable de él.", apoyo: "Pablo hace una pregunta que sigue vigente", ref: "Romanos 10:14" },
              { texto: "Los mejores misioneros entre los jóvenes son los adultos, no sus compañeros.", verdad: false, explica: "La lección dice que los jóvenes creyentes son los mejores misioneros entre sus compañeros, porque muchos sí escucharían a un amigo.", apoyo: "Los jóvenes creyentes son los mejores misioneros entre sus compañeros" },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos del mapa de amigos, del primero al último.",
            pasos: [
              "Escribir los nombres de las personas con las que pasa más tiempo",
              "Marcar a tres que no conocen a Cristo",
              "Orar cada día por esos tres por su nombre",
              "Pasar tiempo con ellos y ayudarlos cuando lo necesitan",
              "Contarles lo que Jesús hizo en su vida, cuando llegue la oportunidad",
              "Invitarlos a una actividad de jóvenes o a leer juntos un evangelio",
            ],
            apoyo: "con un mapa de amigos eligen a tres, oran por ellos, se acercan, les cuentan lo que Jesús hizo y los invitan",
            explica: "Primero escribe los nombres y marca a tres que no conocen a Cristo; después ora por ellos cada día y se acerca; cuando llega la oportunidad, les cuenta lo que Jesús hizo, y al final los invita.",
          },
          {
            consigna: "Josué hace su mapa de amigos. Ordena lo que hace, del primer paso al último.",
            pasos: [
              "Anota a los de su casa, su escuela, su equipo y su trabajo",
              "Marca a Brian, a Itzel y a Omar, que no conocen a Cristo",
              "Cada día ora por Brian, por Itzel y por Omar, por su nombre",
              "Ayuda a Omar con una tarea y juega con Brian en la cancha",
              "Cuando llega la oportunidad, les cuenta lo que Jesús hizo en su vida",
              "Los invita a la actividad de jóvenes del sábado",
            ],
            apoyo: "Paso 3, orar: ora cada día por esos tres por su nombre",
            explica: "Josué sigue el mapa de amigos: escribe los nombres, elige a tres, ora por ellos cada día, se acerca y los ayuda, les cuenta lo que Jesús hizo y los invita.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Brianna, una joven de tu grupo, te escribe: Quiero que mis amigos conozcan a Jesús, pero no sé por dónde empezar.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Haz tu mapa de amigos: marca a tres que no conocen a Cristo y ora por ellos.", bien: true, explica: "Así empieza el mapa de amigos: elige a tres que no conocen a Cristo y ora cada día por ellos por su nombre." },
              { texto: "Espera a que tus amigos lleguen solos a la iglesia; si quieren a Dios, vendrán.", explica: "Muchos jóvenes nunca entrarían solos a una iglesia, pero sí escucharían a un amigo." },
              { texto: "Habla de Cristo con todos los de tu escuela a la vez, aunque no los conozcas.", explica: "El mapa empieza con las personas con las que pasa más tiempo, y de ellas se marca a tres que no conocen a Cristo." },
              { texto: "Invítalos ya al grupo, y deja la oración por ellos para cuando vengan.", explica: "En el mapa de amigos se ora cada día por esos tres por su nombre, antes de acercarse, hablar e invitar." },
            ],
            apoyo: "Paso 2, elegir: marca a tres que no conocen a Cristo",
            explica: "Uno que encontró a Cristo trae a otro: con su mapa de amigos, Brianna elige a tres, ora por ellos, se acerca, les cuenta lo que Jesús hizo y los invita.",
          },
          {
            caso: "Kevin, que recibió a Cristo hace un mes, te dice: Ya conocí a Jesús, pero no sé qué hacer con mis amigos del equipo.",
            pregunta: "¿Qué le respondes, con el ejemplo de Andrés?",
            opciones: [
              { texto: "Haz como Andrés: cuéntales lo que hallaste y tráelos a Jesús.", bien: true, explica: "Andrés halló primero a su hermano y lo trajo a Jesús: uno que encontró a Cristo trae a otro." },
              { texto: "Aléjate de tus amigos del equipo, para que no te aparten de Cristo.", explica: "Andrés no se alejó de los suyos: halló primero a su hermano y lo trajo a Jesús." },
              { texto: "Guarda tu fe en secreto hasta que lleves varios años en la iglesia.", explica: "Andrés conoció a Jesús e hizo lo primero que le salió: buscó a su hermano Simón y lo trajo a Jesús." },
              { texto: "Deja ese trabajo al pastor, que sabe explicar la Biblia mejor que tú.", explica: "Los jóvenes creyentes son los mejores misioneros entre sus compañeros: muchos sí escucharían a un amigo." },
            ],
            apoyo: "Así empieza muchas veces el evangelismo: uno que encontró a Cristo trae a otro",
            ref: "Juan 1:40-42",
            explica: "Andrés halló primero a su hermano y lo trajo a Jesús. Así empieza muchas veces el evangelismo: uno que encontró a Cristo trae a otro.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "Al compartir la fe con los jóvenes, ¿esto puede cambiar o no cambia nunca? Lleva cada frase a su grupo.",
            grupos: ["Cambia: la manera", "No cambia: el mensaje"],
            frases: [
              { texto: "El lenguaje y los ejemplos", grupo: 0 },
              { texto: "Los lugares, como la cancha o la escuela", grupo: 0 },
              { texto: "Los medios, como las redes", grupo: 0 },
              { texto: "La música, los juegos y la forma de las reuniones", grupo: 0 },
              { texto: "Que Jesucristo murió por nuestros pecados", grupo: 1 },
              { texto: "Que Jesucristo resucitó", grupo: 1 },
              { texto: "El llamado al arrepentimiento y a la fe", grupo: 1 },
            ],
            apoyo: "Cambiaba la manera, no el mensaje",
            ref: "1 Corintios 9:22",
            explica: "Pablo se hacía de todo para salvar a algunos: cambian el lenguaje, los ejemplos, los lugares, los medios, la música y la forma de las reuniones; no cambian el evangelio de Jesucristo, que murió por nuestros pecados y resucitó, ni el llamado al arrepentimiento y a la fe.",
          },
          {
            consigna: "Preparas una noche para los jóvenes de tu barrio. ¿Esto se puede adaptar o debe quedar igual? Lleva cada frase a su grupo.",
            grupos: ["Se puede adaptar", "Debe quedar igual"],
            frases: [
              { texto: "Reunirse en la cancha del barrio", grupo: 0 },
              { texto: "Usar ejemplos de la escuela y de las redes", grupo: 0 },
              { texto: "Hacer la reunión con juegos", grupo: 0 },
              { texto: "Escoger música que conozcan los jóvenes", grupo: 0 },
              { texto: "Anunciar que Jesús murió por nuestros pecados", grupo: 1 },
              { texto: "Anunciar que Jesús resucitó", grupo: 1 },
              { texto: "Llamar a arrepentirse y a creer en él", grupo: 1 },
            ],
            apoyo: "Cambia: la música, los juegos y la forma de las reuniones",
            ref: "1 Corintios 9:22",
            explica: "Se adaptan el lugar, los ejemplos, los juegos y la música; quedan igual el evangelio de Jesucristo, que murió por nuestros pecados y resucitó, y el llamado al arrepentimiento y a la fe.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Pablo se hacía de todo para salvar a algunos, cambiando la manera pero no el mensaje",
            ref: "1 Corintios 9:22",
            situacion: "Eres líder de jóvenes. Tu grupo quiere alcanzar a los chicos que juegan básquetbol cada viernes en la cancha del parque, y que nunca han ido a una iglesia.",
            escenas: [
              {
                id: "e1",
                narra: "El equipo se reúne para decidir cómo acercarse a ellos.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Ir a la cancha, jugar con ellos y hablarles en su lenguaje.", valor: 2, explica: "Pablo se acercaba a cada persona donde estaba: cambian los lugares, el lenguaje y los ejemplos, como la cancha.", siguiente: "e2" },
                  { texto: "Invitarlos al culto del domingo, igual que a todos los demás.", valor: 1, explica: "Invitar está bien, pero muchos jóvenes nunca entrarían solos a una iglesia: Pablo se acercaba a cada persona donde estaba.", siguiente: "e2" },
                  { texto: "Esperar a que un día ellos entren solos a la iglesia del barrio.", valor: 0, explica: "Muchos jóvenes nunca entrarían solos a una iglesia, pero sí escucharían a un amigo.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Pasan dos meses y ninguno de los chicos de la cancha ha llegado.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Vas con tu grupo a la cancha, a buscarlos donde están.", valor: 2, explica: "Así hacía Pablo: se acercaba a cada persona donde estaba.", siguiente: "e2" },
                  { texto: "Sigues esperando: si de verdad quieren, algún día van a llegar.", valor: 0, explica: "Los jóvenes que no conocen a Cristo necesitan que alguien les hable de él.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya juegan con ellos cada viernes. Un joven del equipo dice: Para no espantarlos, no hablemos del pecado ni de la cruz.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que cambia la manera, no el mensaje: Cristo murió y resucitó.", valor: 2, explica: "No cambia: el evangelio de Jesucristo, que murió por nuestros pecados y resucitó." },
                  { texto: "Que sí hablaremos de la cruz, pero sin llamarlos al arrepentimiento.", valor: 1, explica: "Hablar de la cruz es el centro, pero tampoco cambia el llamado al arrepentimiento y a la fe." },
                  { texto: "Que tiene razón: basta con ser amables y jugar bien con ellos.", valor: 0, explica: "Ser amables abre la puerta, pero no cambia el evangelio de Jesucristo, que murió por nuestros pecados y resucitó." },
                ],
              },
              {
                id: "e3",
                narra: "Llega la noche en que vas a contarles el evangelio.",
                pregunta: "¿Cómo lo cuentas?",
                opciones: [
                  { texto: "Con palabras y ejemplos de la cancha, sin quitar nada del evangelio.", valor: 2, explica: "Cambian el lenguaje y los ejemplos; el evangelio y el llamado al arrepentimiento y a la fe quedan iguales." },
                  { texto: "Con todo el evangelio, pero con palabras de iglesia que no entienden.", valor: 1, explica: "El mensaje está completo, pero el lenguaje y los ejemplos pueden cambiar para que lo entiendan." },
                  { texto: "Con un mensaje nuevo y moderno, que no hable de arrepentirse.", valor: 0, explica: "No cambia: el llamado al arrepentimiento y a la fe." },
                ],
              },
            ],
          },
          {
            apoyo: "Cambia: el lenguaje, los ejemplos, los lugares y los medios, como la cancha, la escuela o las redes",
            ref: "1 Corintios 9:22",
            situacion: "Tu grupo de jóvenes va a servir en un torneo de fútbol del barrio. Quieren compartir la fe con los jugadores, que casi nunca van a una iglesia.",
            escenas: [
              {
                id: "e1",
                narra: "Un joven propone invitarlos a escuchar un sermón largo en el templo, en vez de ir al torneo.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Ir al torneo, convivir con ellos y hablarles con ejemplos del fútbol.", valor: 2, explica: "Pablo se acercaba a cada persona donde estaba: cambian el lugar, el lenguaje y los ejemplos." },
                  { texto: "Invitarlos al templo esa semana, sin pasar antes ningún tiempo con ellos.", valor: 1, explica: "Invitar es bueno, pero muchos jóvenes nunca entrarían solos a una iglesia: primero hay que acercarse a ellos donde están." },
                  { texto: "Repartirles folletos con palabras de iglesia que no van a entender.", valor: 0, explica: "Pablo cambiaba la manera para llegar a cada persona: palabras que no entienden no les hablan del evangelio." },
                ],
              },
              {
                id: "e2",
                narra: "En el descanso, un jugador te pregunta: ¿Y qué es eso del evangelio?",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que Jesús murió por nuestros pecados y resucitó, y nos llama a creer.", valor: 2, explica: "Ese es el mensaje que no cambia: el evangelio de Jesucristo y el llamado al arrepentimiento y a la fe." },
                  { texto: "Que Jesús murió por nuestros pecados, y que mejor te pregunte en el templo.", valor: 1, explica: "El mensaje está bien, pero Pablo se acercaba a cada persona donde estaba: la cancha también es lugar para hablar." },
                  { texto: "Que el evangelio es ser buena persona y jugar limpio en la cancha.", valor: 0, explica: "No cambia: el evangelio de Jesucristo, que murió por nuestros pecados y resucitó." },
                ],
              },
              {
                id: "e3",
                narra: "El grupo quiere organizar una noche de música para los jugadores.",
                pregunta: "¿Qué cuidan?",
                opciones: [
                  { texto: "Que cambien la música y la forma, pero no el evangelio.", valor: 2, explica: "Cambian la música, los juegos y la forma de las reuniones; el evangelio no cambia." },
                  { texto: "Que la música sea la de siempre, para no cambiar nada.", valor: 1, explica: "La música y la forma de las reuniones pueden cambiar; lo que no cambia es el evangelio." },
                  { texto: "Que no se hable de arrepentirse, para que sea una noche alegre.", valor: 0, explica: "No cambia: el llamado al arrepentimiento y a la fe." },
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
            apoyo: "Los jóvenes que no conocen a Cristo necesitan que alguien les hable de él",
            ref: "Romanos 10:14",
            clave: {
              id: "pr-juventud-5-1-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué hay que alcanzar a los jóvenes que no conocen a Cristo, y quiénes son los mejores misioneros entre ellos?",
              ideas: [
                { id: "oir", peso: 50, texto: "Necesitan que alguien les hable de Cristo: ¿cómo creerán en aquel de quien no han oído?", formas: ["(alguien|quien|nadie) les (habla|hable|hablen|predica|predique|prediquen|cuenta|cuente|cuenten|dice|diga|digan|anuncia|anuncie|anuncien)", "no (han|ha|hayan|haya) oido", "sin haber quien", "como (creeran|oiran)", "necesitan (oir|escuchar|que)", "(hablarles|predicarles|contarles|anunciarles) de (el|cristo|jesus)", "(oir|oigan|escuchen|escuchar|oido|escuchado) (de|del|hablar) (el|cristo|jesus|evangelio)", "no (pueden|podrian|podran|puede) creer", "nadie (puede|podra) creer"] },
                { id: "amigos", peso: 50, texto: "Los jóvenes creyentes, porque muchos jóvenes nunca entrarían solos a una iglesia, pero sí escucharían a un amigo.", formas: ["(escuchan|escucharian|oyen|oirian|escuchen|escucharan) a (un|sus|su|los|tu) (amigo|amigos|companero|companeros)", "jovenes (creyentes|cristianos)", "un amigo", "(sus|su) (amigos|companeros|amigo|companero)", "solos a (una|la) iglesia"] },
              ],
              errores: [
                { id: "solos", texto: "Muchos jóvenes nunca entrarían solos a una iglesia: necesitan que alguien les hable de Cristo.", formas: ["(lo|la) (encontraran|encuentran|buscaran|buscan) solos", "(llegaran|vendran|iran|llegan|vienen|buscarlo|encontrarlo) solos", "no necesitan que (alguien|nadie)", "no hace falta"], anula: "oir" },
                { id: "adultos", texto: "Los mejores misioneros entre los jóvenes son los jóvenes creyentes, sus compañeros.", formas: ["(misioneros|misionero) (son|es) (el|los) (pastor|pastores|adultos)", "mejores misioneros son los adultos"], anula: "amigos" },
              ],
              modelo: "Porque necesitan que alguien les hable de Cristo: ¿cómo creerán en aquel de quien no han oído? Los mejores misioneros son los jóvenes creyentes, porque muchos nunca entrarían solos a una iglesia, pero sí escucharían a un amigo.",
            },
          },
          {
            apoyo: "Muchos jóvenes nunca entrarían solos a una iglesia, pero sí escucharían a un amigo",
            ref: "Romanos 10:14",
            clave: {
              id: "pr-juventud-5-1-a7-2",
              tipo: "corta",
              pregunta: "Un joven de tu grupo dice: Mis compañeros ya saben dónde está la iglesia; si quieren a Dios, que vayan solos. ¿Qué le respondes?",
              ideas: [
                { id: "oir", peso: 50, texto: "Que necesitan que alguien les hable de Cristo, como pregunta Romanos 10:14.", formas: ["(alguien|quien|nadie) les (habla|hable|hablen|predica|predique|prediquen|cuenta|cuente|cuenten|dice|diga|digan|anuncia|anuncie|anuncien)", "no (han|ha|hayan|haya) oido", "sin haber quien", "como (creeran|oiran)", "necesitan (oir|escuchar|que)", "(hablarles|predicarles|contarles|anunciarles) de (el|cristo|jesus)", "(oir|oigan|escuchen|escuchar|oido|escuchado) (de|del|hablar) (el|cristo|jesus|evangelio)", "no (pueden|podrian|podran|puede) creer", "nadie (puede|podra) creer"] },
                { id: "amigo", peso: 50, texto: "Que muchos nunca entrarían solos a una iglesia, pero sí escucharían a un amigo como él.", formas: ["(escuchan|escucharian|oyen|oirian|escuchen|escucharan) a (un|sus|su|los|tu) (amigo|amigos|companero|companeros)", "un amigo", "(su|sus|tu|tus) amigo*", "jovenes (creyentes|cristianos)", "mejores misioneros"] },
              ],
              errores: [
                { id: "solos", texto: "Muchos jóvenes nunca entrarían solos a una iglesia: necesitan que alguien les hable de Cristo.", formas: ["(lo|la) (encontraran|encuentran|buscaran|buscan) solos", "(llegaran|vendran|iran|llegan|vienen|buscarlo|encontrarlo) solos", "no necesitan que (alguien|nadie)", "no hace falta", "tiene razon"], anula: "oir" },
              ],
              modelo: "Le respondo que muchos jóvenes nunca entrarían solos a una iglesia, pero sí escucharían a un amigo como él. Además, necesitan que alguien les hable de Cristo, porque ¿cómo creerán en aquel de quien no han oído?",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. El evangelio claro y el testimonio
    "juventud-5-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuáles son las cuatro partes del evangelio que puede explicar un joven?", reverso: "Dios, el problema, Cristo y la respuesta.", apoyo: "El joven puede explicarlo en cuatro partes, Dios, el problema, Cristo y la respuesta" },
              { frente: "En la parte del problema, ¿qué trae el pecado?", reverso: "Muerte: todos pecamos y nos apartamos de Dios.", apoyo: "El problema: todos pecamos y nos apartamos de él, y el pecado trae muerte" },
              { frente: "¿Qué les da a los jóvenes saber explicar el evangelio con claridad?", reverso: "Confianza para hablar cuando llegue la oportunidad.", apoyo: "Saberlo con claridad les da confianza para hablar cuando llegue la oportunidad" },
              { frente: "En la parte de la respuesta, ¿cómo se recibe la vida eterna?", reverso: "Por gracia, al arrepentirnos y creer en Cristo.", apoyo: "La respuesta: arrepentirnos y creer en él, y recibir por gracia la vida eterna" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué dice de Dios la primera parte del evangelio?", reverso: "Que nos creó y nos ama, y quiere que lo conozcamos.", apoyo: "Dios: nos creó y nos ama, y quiere que lo conozcamos" },
              { frente: "¿Cuánto dura el testimonio que prepara el joven?", reverso: "Dos minutos.", apoyo: "Preparar un testimonio personal de dos minutos" },
              { frente: "¿Con qué termina el testimonio, para que la conversación siga?", reverso: "Con una pregunta: ¿alguna vez pensaste en esto?", apoyo: "Una pregunta para terminar: ¿alguna vez pensaste en esto? Así la conversación sigue" },
              { frente: "¿Es el evangelio una lista de reglas para ser bueno?", reverso: "No: es un regalo que se recibe.", apoyo: "El evangelio no es una lista de reglas: es un regalo que se recibe" },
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
            consigna: "Completa el evangelio en cuatro partes.",
            texto: "El evangelio en cuatro partes dice que [[Dios]] nos creó y nos ama, que todos [[pecamos]], que Cristo murió y [[resucitó]], y que la respuesta es arrepentirnos y creer.",
            distractores: ["Moisés", "cumplimos", "descansó"],
            errores: {
              "Moisés": "La primera parte es Dios: nos creó y nos ama, y quiere que lo conozcamos.",
              cumplimos: "La parte del problema dice que todos pecamos y nos apartamos de Dios.",
              "descansó": "Cristo murió por nuestros pecados y resucitó al tercer día.",
            },
            apoyo: "El joven puede explicarlo en cuatro partes, Dios, el problema, Cristo y la respuesta",
            ref: "1 Corintios 15:3-4",
            explica: "Las cuatro partes son Dios, que nos creó y nos ama; el problema, que todos pecamos; Cristo, que murió por nuestros pecados y resucitó; y la respuesta: arrepentirnos y creer en él.",
          },
          {
            consigna: "Completa el problema y la respuesta del evangelio.",
            texto: "En la parte del problema, el [[pecado]] trae muerte; y en la respuesta, nos arrepentimos, [[creemos]] en Cristo y recibimos por [[gracia]] la vida eterna.",
            distractores: ["descanso", "dudamos", "méritos"],
            errores: {
              descanso: "En la parte del problema, el pecado trae muerte: todos pecamos y nos apartamos de Dios.",
              dudamos: "La respuesta es arrepentirnos y creer en él.",
              "méritos": "La vida eterna se recibe por gracia: la salvación no se gana.",
            },
            apoyo: "La respuesta: arrepentirnos y creer en él, y recibir por gracia la vida eterna",
            ref: "Romanos 6:23",
            explica: "El problema: todos pecamos y el pecado trae muerte. La respuesta: arrepentirnos y creer en él, y recibir por gracia la vida eterna, que es la dádiva de Dios.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada parte del evangelio con lo que dice.",
            pares: [
              ["Dios", "Nos creó y nos ama, y quiere que lo conozcamos"],
              ["El problema", "Todos pecamos, y el pecado trae muerte"],
              ["Cristo", "Murió por nuestros pecados y resucitó al tercer día"],
              ["La respuesta", "Arrepentirnos, creer en él y recibir la vida eterna"],
            ],
            apoyo: "El evangelio en cuatro partes",
            ref: "1 Corintios 15:3-4",
            explica: "Dios nos creó y nos ama; el problema es que todos pecamos y el pecado trae muerte; Cristo murió por nuestros pecados y resucitó; y la respuesta es arrepentirnos, creer en él y recibir por gracia la vida eterna.",
          },
          {
            consigna: "Une cada parte del evangelio con las palabras de la Biblia que la muestran.",
            pares: [
              ["El problema", "«la paga del pecado es muerte»"],
              ["Cristo", "«Que Cristo murió por nuestros pecados»"],
              ["La respuesta", "«por gracia sois salvos por medio de la fe»"],
            ],
            apoyo: "Y muestra el problema y el regalo",
            ref: "Romanos 6:23",
            explica: "Romanos 6:23 muestra el problema: «la paga del pecado es muerte»; 1 Corintios 15:3 muestra a Cristo, que murió por nuestros pecados; y Efesios 2:8 muestra la respuesta: «por gracia sois salvos por medio de la fe».",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Lo que se evita: palabras que solo entienden los de la iglesia, detalles que exageran el pasado y un tono de superioridad",
            titulo: "El testimonio de Ashley",
            relato: [
              "Eres líder de jóvenes. Este viernes, cada joven del grupo va a escribir su testimonio en tres partes y a contarlo a otro en dos minutos.",
              "Ashley te enseña su borrador: pasa diez minutos contando todo lo malo que hizo antes, usa palabras como santificación y unción, y termina diciendo: Por eso yo ya no soy como ustedes.",
              "Quieres ayudarla a dejarlo listo para contárselo a sus amigas de la escuela.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le aconsejas sobre la parte del antes?",
                opciones: [
                  { texto: "Que cuente cómo era su vida sin Cristo en una o dos frases.", bien: true, explica: "La parte 1, el antes, cuenta cómo era su vida sin Cristo en una o dos frases." },
                  { texto: "Que cuente todavía más detalles, para que se vea lo mal que estaba.", explica: "Lo que se evita: detalles que exageran el pasado." },
                  { texto: "Que quite el antes, porque esa parte no le interesa a nadie.", explica: "El testimonio tiene tres partes, y la primera cuenta cómo era su vida sin Cristo: no se quita." },
                ],
                apoyo: "Parte 1, antes: cómo era tu vida sin Cristo, en una o dos frases",
                explica: "El antes se cuenta en una o dos frases y sin detalles que exageran el pasado: así el testimonio cabe en dos minutos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hace con palabras como santificación y unción?",
                opciones: [
                  { texto: "Las cambia por palabras sencillas, que sus amigas entiendan.", bien: true, explica: "El testimonio se cuenta con palabras sencillas: se evitan las que solo entienden los de la iglesia." },
                  { texto: "Las deja tal cual, porque así su testimonio suena más espiritual.", explica: "Lo que se evita: palabras que solo entienden los de la iglesia." },
                  { texto: "Las explica una por una, aunque tarde mucho más de dos minutos.", explica: "El testimonio dura dos minutos y usa palabras sencillas desde el principio." },
                ],
                apoyo: "con palabras sencillas y una pregunta al final",
                explica: "Se evitan las palabras que solo entienden los de la iglesia: el testimonio se cuenta con palabras sencillas.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo puede terminar su testimonio, en lugar de esa última frase?",
                opciones: [
                  { texto: "Con una pregunta, como: ¿alguna vez pensaste en esto?", bien: true, explica: "Una pregunta para terminar hace que la conversación siga." },
                  { texto: "Con la misma frase, pero dicha con una sonrisa amable.", explica: "Lo que se evita es el tono de superioridad, aunque se diga con una sonrisa." },
                  { texto: "Con una lista de las cosas que sus amigas deben dejar.", explica: "El evangelio no es una lista de reglas para ser bueno; el testimonio termina con una pregunta." },
                ],
                apoyo: "Una pregunta para terminar: ¿alguna vez pensaste en esto? Así la conversación sigue",
                explica: "Terminar con una pregunta hace que la conversación siga, y evita el tono de superioridad.",
              },
              {
                tipo: "explica",
                apoyo: "Practiquen en el grupo: cada joven escribe su testimonio en tres partes y lo cuenta a otro en dos minutos",
                clave: {
                  id: "pr-juventud-5-2-a4-1",
                  tipo: "corta",
                  pregunta: "¿Qué le aconsejas a Ashley para que su testimonio quede listo? Di qué lleva y qué evita.",
                  ideas: [
                    { id: "partes", peso: 40, texto: "Que lo cuente en tres partes, antes, el encuentro y después, en dos minutos.", formas: ["tres partes", "antes (el|su) encuentro", "el encuentro", "encuentro con (jesus|cristo)", "(el|su) despues", "antes y despues", "que cambio", "dos minutos"] },
                    { id: "pregunta", peso: 30, texto: "Que termine con una pregunta, para que la conversación siga.", formas: ["(una|con|la) pregunta", "pregunt*", "alguna vez pensaste", "conversacion (siga|sigue|continue)", "(siga|continue) la conversacion"] },
                    { id: "evita", peso: 30, negativa: true, texto: "Que evite las palabras de iglesia, los detalles que exageran el pasado y el tono de superioridad.", formas: ["palabras (sencillas|simples|faciles|claras)", "palabras (que|de) (solo|la|iglesia)", "solo entienden", "exager*", "superioridad", "(creerse|sentirse|mostrarse|creer) (mejor|superior)", "detalles"] },
                  ],
                  errores: [
                    { id: "detalles", texto: "Se evitan los detalles que exageran el pasado.", formas: ["(cuente|contar|cuenta|diga|decir|ponga|poner) (todos|mas) (los|lo|detalles)", "todos los detalles", "mas detalles", "todo lo malo"], anula: "evita" },
                    { id: "superior", texto: "Se evita el tono de superioridad.", formas: ["ya no (soy|es) como (ustedes|ellas|ellos)", "(es|soy|somos) (mejor|mejores) que"], anula: "evita" },
                  ],
                  modelo: "Le aconsejo contarlo en tres partes, antes, el encuentro y después, en dos minutos, y terminar con una pregunta para que la conversación siga. Que evite las palabras de iglesia, exagerar el pasado y el tono de superioridad.",
                },
              },
            ],
          },
          {
            apoyo: "Lo que se ensaya, se dice con más naturalidad cuando llega el momento",
            titulo: "Dos minutos en el autobús",
            relato: [
              "Jonathan, un joven de tu grupo, va cada mañana en el autobús de la escuela con Ángel, un compañero que no conoce a Cristo.",
              "Ayer Ángel le preguntó: ¿Por qué vas a ese grupo de jóvenes? Jonathan no supo qué decir y se quedó callado.",
              "Esta noche Jonathan te pide ayuda para estar listo la próxima vez.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le propones primero?",
                opciones: [
                  { texto: "Que escriba su testimonio en tres partes y lo ensaye en dos minutos.", bien: true, explica: "Lo que se ensaya, se dice con más naturalidad cuando llega el momento." },
                  { texto: "Que se aprenda un sermón largo, para poder contestarle cualquier cosa.", explica: "No hace falta un sermón: el testimonio se cuenta en dos minutos, en tres partes." },
                  { texto: "Que la próxima vez le diga que eso es privado y cambie de tema.", explica: "El joven prepara su testimonio para hablar cuando llegue la oportunidad, no para esquivarla." },
                ],
                apoyo: "Lo que se ensaya, se dice con más naturalidad cuando llega el momento",
                explica: "Cada joven escribe su testimonio en tres partes y lo cuenta en dos minutos: lo que se ensaya, se dice con más naturalidad.",
              },
              {
                tipo: "situacion",
                pregunta: "Para la parte del encuentro, ¿qué puede contar Jonathan?",
                opciones: [
                  { texto: "Cómo conoció a Jesús; por ejemplo, quién lo invitó y qué entendió.", bien: true, explica: "El encuentro cuenta cómo conoció a Jesús." },
                  { texto: "Cuántos años lleva en la iglesia y todo lo que hace allí cada semana.", explica: "El encuentro cuenta cómo conoció a Jesús, no todo lo que hace en la iglesia." },
                  { texto: "Qué reglas cumple ahora, para que Dios lo acepte y lo quiera más.", explica: "El evangelio no es una lista de reglas para ser bueno, sino un regalo que se recibe." },
                ],
                apoyo: "Parte 2, el encuentro: cómo conociste a Jesús",
                explica: "El encuentro cuenta cómo conoció a Jesús; por ejemplo, un amigo lo invitó al grupo y allí entendió que Jesús murió por él.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y qué puede contar en la parte del después?",
                opciones: [
                  { texto: "Qué cambió; por ejemplo, que ahora sabe que Dios lo ama.", bien: true, explica: "El después cuenta qué cambió: ahora sabe que Dios lo ama y tiene paz aunque haya problemas." },
                  { texto: "Que desde que cree en Jesús ya no tiene ni un solo problema.", explica: "El ejemplo de la lección habla de paz aunque haya problemas." },
                  { texto: "Que ahora es mucho mejor que los demás chicos del autobús.", explica: "Lo que se evita: un tono de superioridad." },
                ],
                apoyo: "Parte 3, después: qué cambió; por ejemplo, ahora sé que Dios me ama y tengo paz aunque haya problemas",
                explica: "El después cuenta qué cambió, sin tono de superioridad: por ejemplo, ahora sabe que Dios lo ama y tiene paz aunque haya problemas.",
              },
              {
                tipo: "explica",
                apoyo: "contar su testimonio en dos minutos: antes, el encuentro y después, con palabras sencillas y una pregunta al final",
                clave: {
                  id: "pr-juventud-5-2-a4-2",
                  tipo: "corta",
                  pregunta: "Escribe lo que Jonathan le puede decir a Ángel en el autobús: su testimonio en tres partes, con una pregunta al final.",
                  ideas: [
                    { id: "antes", peso: 35, texto: "El antes: cómo era su vida sin Cristo, en una o dos frases.", formas: ["antes", "sin (cristo|jesus|dios)", "me sentia", "vacio", "(estaba|me sentia|vivia) (solo|triste|perdido|vacio|enojado|confundido)"] },
                    { id: "encuentro", peso: 35, texto: "El encuentro: cómo conoció a Jesús.", formas: ["(conoci|conocio|encontre|encontro) a (jesus|cristo|dios)", "me invito", "lo invito", "me llevo", "(entendi|entendio|supe|descubri) que", "murio por (mi|el|nosotros)", "encuentro"] },
                    { id: "despues", peso: 30, texto: "El después y la pregunta: qué cambió, y ¿alguna vez pensaste en esto?", formas: ["ahora (se|tengo|siento|soy|estoy|vivo)", "cambi*", "alguna vez", "(has|habias) pensado", "pensaste", "que piensas", "despues"] },
                  ],
                  errores: [
                    { id: "superior", texto: "Se evita el tono de superioridad.", formas: ["(soy|es|somos) (mejor|mejores) que"], anula: "despues" },
                  ],
                  modelo: "Antes me sentía solo y buscaba llenar ese vacío con las redes. Un amigo me invitó al grupo, y allí entendí que Jesús murió por mí. Ahora sé que Dios me ama y tengo paz. ¿Alguna vez pensaste en esto?",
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
            consigna: "¿Es el evangelio de la gracia o una religión de obras? Lleva cada frase a su grupo.",
            grupos: ["Evangelio de la gracia", "Religión de obras"],
            frases: [
              { texto: "La salvación es un regalo que se recibe", grupo: 0 },
              { texto: "Somos salvos por gracia, por medio de la fe", grupo: 0 },
              { texto: "La vida eterna es la dádiva de Dios", grupo: 0 },
              { texto: "Hay que portarse bien para ganarse el cielo", grupo: 1 },
              { texto: "Ser cristiano es cumplir una lista de reglas", grupo: 1 },
              { texto: "Si cumples lo suficiente, Dios te salva", grupo: 1 },
            ],
            apoyo: "La salvación no se gana",
            ref: "Efesios 2:8-9",
            explica: "La salvación no se gana: «por gracia sois salvos por medio de la fe; y esto no de vosotros, pues es don de Dios; no por obras». El evangelio no es una lista de reglas, sino un regalo que se recibe.",
          },
          {
            consigna: "Tus compañeros de la escuela dicen estas frases sobre Dios. ¿Suenan al evangelio de la gracia o a una religión de obras? Lleva cada frase a su grupo.",
            grupos: ["Evangelio de la gracia", "Religión de obras"],
            frases: [
              { texto: "La salvación es don de Dios, no de nosotros", grupo: 0 },
              { texto: "La vida eterna es un regalo que no me gané", grupo: 0 },
              { texto: "Cristo murió por mis pecados y resucitó", grupo: 0 },
              { texto: "Voy al cielo porque ayudo a mucha gente", grupo: 1 },
              { texto: "Me salvo si cumplo todas las reglas", grupo: 1 },
              { texto: "Lo bueno que hago paga mis pecados", grupo: 1 },
            ],
            apoyo: "la salvación es por gracia, por medio de la fe, no por obras",
            ref: "Efesios 2:8-9",
            explica: "El evangelio de la gracia dice que la salvación es don de Dios y se recibe por la fe en Cristo, que murió y resucitó; una religión de obras dice que uno se salva por lo que hace.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Ximena, una compañera de la escuela, te escribe: Quiero acercarme a Dios, pero primero tengo que portarme bien para que me acepte.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "La salvación no se gana: es un regalo de Dios que se recibe por la fe.", bien: true, explica: "Por gracia somos salvos por medio de la fe: es don de Dios, no por obras." },
              { texto: "Tienes razón: primero cambia tu vida y después ya puedes buscar a Dios.", explica: "La salvación no se gana: el evangelio no es una lista de reglas para ser bueno." },
              { texto: "Haz una lista de reglas y cúmplelas, y así Dios te va a aceptar.", explica: "El evangelio no es una lista de reglas para ser bueno, sino un regalo que se recibe." },
              { texto: "Ven a la iglesia cada domingo, y con eso ya te ganas la salvación.", explica: "La salvación no se gana con nada que hagamos: es por gracia, por medio de la fe." },
            ],
            apoyo: "La salvación no se gana",
            ref: "Efesios 2:8-9",
            explica: "El evangelio no es una lista de reglas para ser bueno, sino un regalo que se recibe: por gracia somos salvos por medio de la fe.",
          },
          {
            caso: "Bryan, un amigo de tu equipo, te dice: Yo creo que voy al cielo, porque soy más bueno que casi todos en mi escuela.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Todos pecamos; la vida eterna es un regalo por gracia, no por obras.", bien: true, explica: "Todos pecamos y el pecado trae muerte; la dádiva de Dios es vida eterna, y se recibe por gracia." },
              { texto: "Qué bien: si eres más bueno que los demás, ya tienes ganado el cielo.", explica: "Nadie gana el cielo por ser más bueno que otros: la salvación es por gracia, no por obras." },
              { texto: "Esfuérzate todavía más; cuando seas el mejor, Dios te va a salvar.", explica: "La salvación no se gana: es don de Dios, no por obras, para que nadie se gloríe." },
              { texto: "Eso depende de cada uno; cualquier camino de buenas obras sirve.", explica: "El evangelio no es una religión de obras: la salvación es por gracia, por medio de la fe." },
            ],
            apoyo: "la salvación es por gracia, por medio de la fe, no por obras",
            ref: "Romanos 6:23",
            explica: "El problema es que todos pecamos y el pecado trae muerte; la dádiva de Dios es vida eterna, y la salvación es por gracia, por medio de la fe, no por obras.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "El evangelio no es una lista de reglas para ser bueno, sino un regalo que se recibe",
            ref: "Efesios 2:8-9",
            clave: {
              id: "pr-juventud-5-2-a7-1",
              tipo: "corta",
              pregunta: "Tu amigo dice que, para ir al cielo, hay que portarse bien. ¿Qué le explicas sobre el evangelio de la gracia? Usa Efesios 2:8-9.",
              ideas: [
                { id: "regalo", peso: 50, texto: "La salvación es un regalo que se recibe: somos salvos por gracia, por medio de la fe; es don de Dios.", formas: ["regalo", "don de dios", "es un don", "dadiva", "por gracia", "por medio de la fe", "se recibe", "(recibir|recibimos|recibe|recibes|recibirla|recibirlo)"] },
                { id: "obras", peso: 50, negativa: true, texto: "La salvación no se gana portándose bien: no es por obras, para que nadie se gloríe.", formas: ["no se gana", "no (es|son) por (obras|portarse|portarnos|portarte)", "no por obras", "ni por obras", "sin obras", "no (es|son) una lista", "no se merece", "nadie se glori*", "no (podemos|puede|pueden|puedes) ganar*", "no la (ganamos|ganas|gana)", "no (depende|viene) de (nuestras|tus|sus|las|lo|nosotros)", "no de (vosotros|nosotros)"] },
              ],
              errores: [
                { id: "portarse", texto: "La salvación no se gana portándose bien: no es por obras.", formas: ["tiene razon", "hay que portarse bien", "(se|la) gana (con|por|portandose|haciendo|siendo)", "es por obras", "(ganar|ganarse|ganamos|ganas|ganan) (la salvacion|el cielo)"], anula: "obras" },
              ],
              modelo: "Le explico que la salvación no se gana portándose bien: es un regalo, porque por gracia somos salvos por medio de la fe, y es don de Dios. No es por obras, para que nadie se gloríe.",
            },
          },
          {
            apoyo: "El evangelio no es una lista de reglas: es un regalo que se recibe",
            ref: "Efesios 2:8-9",
            clave: {
              id: "pr-juventud-5-2-a7-2",
              tipo: "corta",
              pregunta: "Una compañera te dice que ser cristiano es cumplir muchas reglas para que Dios te salve. ¿Qué le respondes con Efesios 2:8-9?",
              ideas: [
                { id: "regalo", peso: 50, texto: "La salvación es un regalo que se recibe: somos salvos por gracia, por medio de la fe; es don de Dios.", formas: ["regalo", "don de dios", "es un don", "dadiva", "por gracia", "por medio de la fe", "se recibe", "(recibir|recibimos|recibe|recibes|recibirla|recibirlo)"] },
                { id: "obras", peso: 50, negativa: true, texto: "El evangelio no es una lista de reglas para ser bueno: no es por obras.", formas: ["no se gana", "no (es|son) por (obras|reglas|cumplir)", "no por obras", "ni por obras", "sin obras", "no (es|son) (una|un) (lista|monton)", "no (es|son|se trata de) (cumplir|reglas)", "no se merece", "nadie se glori*", "no (podemos|puede|pueden|puedes) ganar*", "no (depende|viene) de (nuestras|tus|sus|las|lo|nosotros)", "no de (vosotros|nosotros)"] },
              ],
              errores: [
                { id: "reglas", texto: "El evangelio no es una lista de reglas para ser bueno: no es por obras.", formas: ["tiene razon", "hay que cumplir", "es por obras", "(ganar|ganarse|ganamos|ganas|ganan) (la salvacion|el cielo)"], anula: "obras" },
              ],
              modelo: "Le respondo que el evangelio no es una lista de reglas: es un regalo que se recibe. Por gracia somos salvos por medio de la fe, y esto es don de Dios, no por obras.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Amistad y conversaciones sobre la fe
    "juventud-5-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué criticaron a Jesús los fariseos en el banquete de Leví?", reverso: "Porque comía y bebía con publicanos y pecadores.", apoyo: "Jesús fue criticado porque comía con publicanos y pecadores" },
              { frente: "¿Qué respondió Jesús a los que murmuraban?", reverso: "«Los que están sanos no tienen necesidad de médico, sino los enfermos».", apoyo: "Jesús respondió: «Los que están sanos no tienen necesidad de médico, sino los enfermos»" },
              { frente: "Para Jesús, ¿qué era la amistad con los que estaban lejos?", reverso: "No un riesgo, sino su misión.", apoyo: "Para él, la amistad con los que estaban lejos no era un riesgo: era su misión" },
              { frente: "¿Qué es primero el joven que quiere ganar a sus amigos?", reverso: "Un buen amigo.", apoyo: "El joven que quiere ganar a sus amigos primero es un buen amigo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué dice Proverbios 18:24 del hombre que tiene amigos?", reverso: "«El hombre que tiene amigos ha de mostrarse amigo».", apoyo: "La amistad se cultiva" },
              { frente: "Según Colosenses 4:5, ¿cómo anda el creyente con los de afuera?", reverso: "Sabiamente, redimiendo el tiempo.", apoyo: "Y lo hace con sabiduría: «Andad sabiamente para con los de afuera, redimiendo el tiempo»" },
              { frente: "Según la lección, ¿qué abre la puerta al evangelio?", reverso: "La amistad.", apoyo: "La amistad abre la puerta al evangelio" },
              { frente: "¿Es la amistad una trampa para convertir a alguien?", reverso: "Nunca: si el amigo no quiere hablar de Dios, se respeta y la amistad sigue.", apoyo: "La amistad nunca es una trampa para convertir a alguien" },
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
            consigna: "Los fariseos murmuraron porque Jesús comía con publicanos y pecadores. ¿Quiénes tienen necesidad de médico, según Jesús? Toca la palabra que lo dice.",
            texto: "Los que están sanos no tienen necesidad de médico, sino los [[enfermos]]",
            apoyo: "Jesús comía con publicanos y pecadores, porque los enfermos necesitan médico",
            ref: "Lucas 5:31",
            explica: "Jesús respondió: «Los que están sanos no tienen necesidad de médico, sino los enfermos». Por eso comía con publicanos y pecadores: la amistad con los que estaban lejos era su misión.",
          },
          {
            consigna: "¿Qué ha de hacer el hombre que tiene amigos, según Proverbios 18:24? Toca las palabras que lo dicen.",
            texto: "El hombre que tiene amigos ha de [[mostrarse amigo]]",
            apoyo: "El joven que quiere ganar a sus amigos primero es un buen amigo",
            ref: "Proverbios 18:24",
            explica: "«El hombre que tiene amigos ha de mostrarse amigo». La amistad se cultiva: el joven que quiere ganar a sus amigos primero es un buen amigo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 2, escuchar: el joven creyente lo escucha sin apurarse a dar consejos",
            ref: "Colosenses 4:5",
            situacion: "Eres líder de jóvenes. Leo, un chico del barrio que no conoce a Cristo, juega fútbol con tu grupo los sábados. Hoy, al terminar, se queda callado en la banca.",
            escenas: [
              {
                id: "e1",
                narra: "Le preguntas cómo está, y te cuenta que sus padres se están separando y que se siente mal.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo escuchas con calma, sin apurarte a darle consejos.", valor: 2, explica: "El joven creyente escucha sin apurarse a dar consejos." },
                  { texto: "Lo escuchas un poco y enseguida le das tres consejos para su casa.", valor: 1, explica: "Escuchar está bien, pero sin apurarse a dar consejos." },
                  { texto: "Le dices que eso pasa en muchas familias y cambias de tema.", valor: 0, explica: "Primero se escucha: cambiar de tema cierra la puerta que la amistad abre." },
                ],
              },
              {
                id: "e2",
                narra: "Leo termina de contarte cómo se siente.",
                pregunta: "¿Qué le preguntas?",
                opciones: [
                  { texto: "¿Y qué es lo que te ayuda cuando te sientes así?", valor: 2, explica: "Es la pregunta del ejemplo: lleva la conversación de su vida hacia lo que lo ayuda." },
                  { texto: "¿Por qué ya no has venido a las reuniones del grupo?", valor: 1, explica: "Invitar al grupo viene después; ahora la pregunta es sobre su vida: ¿qué te ayuda cuando te sientes así?" },
                  { texto: "¿Ves que eso te pasa por no conocer todavía a Dios?", valor: 0, explica: "Esa pregunta juzga y presiona; las preguntas sencillas sobre la vida abren la conversación." },
                ],
              },
              {
                id: "e3",
                narra: "Leo te dice que nada lo ayuda, y te pregunta qué te ayuda a ti.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que a ti te ayuda saber que Dios te ama y que puedes orar.", valor: 2, explica: "Le cuentas con sencillez lo que Dios hace en ti." },
                  { texto: "Le explicas con un sermón largo todo lo que la Biblia dice de la familia.", valor: 1, explica: "Compartir está bien, pero con sencillez: a ti te ayuda saber que Dios te ama y que puedes orar." },
                  { texto: "Que mejor no hablen de Dios, porque eso es algo muy personal.", valor: 0, explica: "Él te preguntó: la amistad abre la puerta, y se comparte con naturalidad lo que Dios hace en ti." },
                ],
              },
              {
                id: "e4",
                narra: "Antes de irse, Leo te da las gracias por escucharlo.",
                pregunta: "¿Qué haces esa noche y en los días siguientes?",
                opciones: [
                  { texto: "Le ofreces orar por él, y unos días después le escribes para saber cómo está.", valor: 2, explica: "Ofrecer orar y seguir en contacto: así sigue la amistad que abre la puerta al evangelio." },
                  { texto: "Oras por él en tu casa, pero ya no vuelves a buscarlo ni a escribirle en la semana.", valor: 1, explica: "Orar por él es bueno, pero el ejemplo pide también ofrecerle orar y escribirle unos días después." },
                  { texto: "Desde esa noche le mandas cada día un versículo y le pides que venga a la iglesia.", valor: 0, explica: "Eso es presionar: la amistad sigue con naturalidad, sin manipular." },
                ],
              },
            ],
          },
          {
            apoyo: "La amistad abre la puerta al evangelio: el joven escucha, hace preguntas sencillas sobre la vida y sobre Dios, comparte con naturalidad lo que Dios hace en él, ofrece orar y sigue en contacto",
            ref: "Colosenses 4:5",
            situacion: "Cada miércoles juegas fútbol con Iker, un vecino de 16 años que no conoce a Cristo. Hoy, al terminar, se sientan a descansar en la banca.",
            escenas: [
              {
                id: "e1",
                narra: "Iker te dice que anda muy estresado, pero no te cuenta por qué.",
                pregunta: "¿Qué le preguntas?",
                opciones: [
                  { texto: "¿Qué es lo que más te preocupa en estos días?", valor: 2, explica: "Es una de las preguntas que abren una conversación sobre la fe." },
                  { texto: "¿Quieres venir el viernes al grupo de jóvenes?", valor: 1, explica: "Invitar al grupo es bueno, pero primero se escucha y se pregunta por su vida." },
                  { texto: "¿Sabes que, si no te arrepientes, te vas a perder?", valor: 0, explica: "Eso presiona; una pregunta sencilla sobre su vida abre la conversación." },
                ],
              },
              {
                id: "e2",
                narra: "Iker te cuenta que no sabe qué hacer con su vida cuando termine la escuela.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo escuchas y le preguntas si ha pensado para qué estamos aquí.", valor: 2, explica: "Escuchar y hacer una pregunta sencilla: ¿alguna vez has pensado de dónde venimos o para qué estamos aquí?" },
                  { texto: "Le das enseguida una lista de consejos para escoger una carrera.", valor: 1, explica: "Se escucha sin apurarse a dar consejos." },
                  { texto: "Le dices que a ti eso no te pasa, porque tú sí tienes a Dios.", valor: 0, explica: "Lo que Dios hace en ti se comparte con sencillez y naturalidad, no para ponerte por encima de tu amigo." },
                ],
              },
              {
                id: "e3",
                narra: "Iker te pregunta: ¿Y a ti qué te ayuda cuando no sabes qué hacer?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Le cuentas con sencillez que te ayuda saber que Dios te ama y orar.", valor: 2, explica: "Así se comparte con naturalidad lo que Dios hace en ti." },
                  { texto: "Le dices que te ayuda Dios, y cambias rápido de tema para no incomodarlo.", valor: 1, explica: "Hablar de Dios está bien; se comparte con naturalidad lo que Dios hace en ti, sin esconderlo." },
                  { texto: "Le dices que la iglesia tiene la respuesta y que debe ir este domingo.", valor: 0, explica: "Él preguntó por ti: se comparte lo que Dios hace en ti, sin presionar." },
                ],
              },
              {
                id: "e4",
                narra: "Pasan unos días desde esa conversación.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le escribes para saber cómo está y lo invitas al grupo de jóvenes.", valor: 2, explica: "Así es el paso de seguir: escribirle para saber cómo está e invitarlo al grupo de jóvenes." },
                  { texto: "Esperas a que él te busque para volver a hablar de Dios.", valor: 1, explica: "La amistad sigue en contacto: el joven le escribe unos días después." },
                  { texto: "Le mandas diez mensajes seguidos con versículos, para convencerlo ya.", valor: 0, explica: "Eso es presionar: la amistad nunca es una trampa para convertir a alguien." },
                ],
              },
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
            consigna: "Completa cómo la amistad abre la puerta al evangelio.",
            texto: "El joven [[escucha]], hace preguntas [[sencillas]] sobre la vida y sobre Dios, comparte con naturalidad lo que Dios hace en él y [[ofrece]] orar.",
            distractores: ["discute", "difíciles", "exige"],
            errores: {
              discute: "El joven primero escucha, sin apurarse a dar consejos.",
              "difíciles": "Las preguntas que abren una conversación sobre la fe son sencillas.",
              exige: "El joven ofrece orar: le pregunta si puede orar por él.",
            },
            apoyo: "el joven escucha, hace preguntas sencillas sobre la vida y sobre Dios, comparte con naturalidad lo que Dios hace en él, ofrece orar y sigue en contacto",
            ref: "Colosenses 4:5",
            explica: "La amistad abre la puerta al evangelio: el joven escucha, hace preguntas sencillas, comparte con naturalidad lo que Dios hace en él, ofrece orar y sigue en contacto.",
          },
          {
            consigna: "Completa dos preguntas que abren una conversación sobre la fe.",
            texto: "Para llevar la charla hacia la fe, puedes preguntar qué es lo que más le [[preocupa]] en estos días o si su [[familia]] es religiosa.",
            distractores: ["aburre", "música"],
            errores: {
              aburre: "Una de las preguntas es: ¿qué es lo que más te preocupa en estos días?",
              "música": "Otra pregunta es: ¿tu familia es religiosa? ¿Tú qué piensas de Dios?",
            },
            apoyo: "Preguntas que abren una conversación sobre la fe",
            explica: "Preguntas sencillas como ¿qué es lo que más te preocupa en estos días? o ¿tu familia es religiosa? llevan la conversación hacia la fe.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Dylan, un joven de tu grupo, te dice: Me hice amigo de un chico nuevo solo para convertirlo; si no acepta pronto, lo dejo.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "La amistad nunca es una trampa: amamos aunque no crean, como Cristo nos amó.", bien: true, explica: "La amistad nunca es una trampa para convertir a alguien: amamos a las personas aunque no crean, porque Cristo nos amó primero." },
              { texto: "Bien pensado: si en un mes no acepta a Cristo, mejor búscate a otro que sí quiera.", explica: "Si el amigo no quiere hablar de Dios, se respeta y la amistad sigue." },
              { texto: "Mejor no le digas que eres cristiano hasta que ya sea tu mejor amigo de verdad.", explica: "La amistad no es una trampa: el joven comparte con naturalidad lo que Dios hace en él." },
              { texto: "Dale un regalo cada semana, para que se sienta obligado a venir al grupo.", explica: "Eso es manipular: la amistad nunca es una trampa para convertir a alguien." },
            ],
            apoyo: "La amistad nunca es una trampa para convertir a alguien",
            explica: "Amamos a las personas aunque no crean, porque Cristo nos amó primero: la amistad sigue, crea o no crea.",
          },
          {
            caso: "Abigail, una chica de tu grupo, te escribe: Mi amiga me pidió que ya no le hable de Dios. ¿Tengo que dejar de ser su amiga?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "No: respeta lo que te pidió y sigue siendo su amiga.", bien: true, explica: "Si el amigo no quiere hablar de Dios, se respeta y la amistad sigue." },
              { texto: "Sí: si no quiere oír de Dios, esa amistad ya no te sirve de nada.", explica: "Amamos a las personas aunque no crean, porque Cristo nos amó primero." },
              { texto: "No, pero sigue hablándole de Dios en cada mensaje hasta que acepte.", explica: "Eso es presionar: si no quiere hablar de Dios, se respeta." },
              { texto: "No, pero dile que si no va al grupo, ya no le vas a hablar más.", explica: "Eso es manipular: la amistad nunca es una trampa para convertir a alguien." },
            ],
            apoyo: "Si el amigo no quiere hablar de Dios, se respeta y la amistad sigue",
            explica: "La amistad sigue aunque el amigo no quiera hablar de Dios: lo amamos aunque no crea, porque Cristo nos amó primero.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre Jesús y sus amigos de lejos tiene un error. Tócala.",
            frases: [
              "Leví invitó a Jesús a un banquete con sus amigos publicanos.",
              "Los fariseos murmuraron porque Jesús comía con publicanos y pecadores.",
              "Para Jesús, la amistad con los que estaban lejos era un riesgo.",
              "Jesús dijo que los enfermos son los que tienen necesidad de médico.",
            ],
            malo: 2,
            correccion: "Para Jesús, la amistad con los que estaban lejos no era un riesgo: era su misión.",
            apoyo: "Para él, la amistad con los que estaban lejos no era un riesgo: era su misión",
            ref: "Lucas 5:29-32",
            explica: "Jesús comía con publicanos y pecadores, porque los enfermos necesitan médico: para él, la amistad con los que estaban lejos era su misión.",
          },
          {
            consigna: "Una de estas frases sobre la amistad y el evangelio tiene un error. Tócala.",
            frases: [
              "Según la lección, la amistad abre la puerta al evangelio.",
              "Proverbios dice que el hombre que tiene amigos ha de mostrarse amigo.",
              "Colosenses pide andar sabiamente para con los de afuera.",
              "Para ganar a sus amigos, el joven primero gana discusiones.",
            ],
            malo: 3,
            correccion: "El joven que quiere ganar a sus amigos primero es un buen amigo.",
            apoyo: "El joven que quiere ganar a sus amigos primero es un buen amigo",
            ref: "Proverbios 18:24",
            explica: "La amistad se cultiva: el que tiene amigos ha de mostrarse amigo, y el joven que quiere ganar a sus amigos primero es un buen amigo.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La amistad nunca es una trampa para convertir a alguien",
            clave: {
              id: "pr-juventud-5-3-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo mantiene el joven la amistad sin presionar ni manipular, según la lección?",
              ideas: [
                { id: "trampa", peso: 50, negativa: true, texto: "La amistad nunca es una trampa para convertir a alguien: no se presiona ni se manipula.", formas: ["trampa", "manipul*", "presion*", "(sin|no|nunca) (obligar|forzar|obliga|fuerza|obligarlo|forzarlo)", "sincer*"] },
                { id: "respeta", peso: 50, texto: "Si el amigo no quiere hablar de Dios, se respeta y la amistad sigue: lo amamos aunque no crea.", formas: ["se respeta", "respet*", "la amistad sigue", "sigue (siendo|la amistad|su amigo|igual)", "seguir (siendo|la amistad)", "aunque no (crea|crean)", "nos amo primero", "(amamos|ama|amar) (a las personas|aunque)"] },
              ],
              errores: [
                { id: "presiona", texto: "La amistad nunca es una trampa: no se presiona ni se manipula.", formas: ["(debe|puede|deben|pueden) (presionar*|manipular*|insistir)", "que (presione|manipule|insista)", "(lo|la|los|las) (presiona|presione|manipula|manipule)"], anula: "trampa" },
                { id: "deja", texto: "Si el amigo no quiere hablar de Dios, la amistad sigue.", formas: ["(deja|dejar|dejo|termina|terminar|corta|cortar) (la|su) amistad", "(deja|dejar|dejo) de ser su amigo", "(aleja|alejarse|alejate|alejo) de (el|ella|su)"], anula: "respeta" },
              ],
              modelo: "Nunca usa la amistad como una trampa para convertir a alguien: no presiona ni manipula. Si el amigo no quiere hablar de Dios, lo respeta y la amistad sigue, porque lo ama aunque no crea, como Cristo nos amó primero.",
            },
          },
          {
            apoyo: "Si el amigo no quiere hablar de Dios, se respeta y la amistad sigue",
            clave: {
              id: "pr-juventud-5-3-a7-2",
              tipo: "corta",
              pregunta: "Un amigo te dice que no quiere que le hables de Dios. ¿Qué haces con la amistad, y por qué?",
              ideas: [
                { id: "respeta", peso: 50, texto: "Lo respeto, y la amistad sigue.", formas: ["se respeta", "respet*", "la amistad sigue", "sigue (siendo|la amistad|su amigo|igual)", "seguir (siendo|la amistad|igual)", "sigo (siendo|igual)", "(no|sin|nunca) (dejo|dejar|dejaria) (de|la|mi|nuestra)"] },
                { id: "amor", peso: 50, texto: "Porque amamos a las personas aunque no crean, como Cristo nos amó primero.", formas: ["cristo nos amo", "nos amo primero", "(amamos|amo|amar|quiero|queremos|ama) (a las personas|a mi amigo|al amigo|aunque|a todos)", "aunque no (crea|crean|cree)", "lo (amo|quiero|sigo)", "amor"] },
              ],
              errores: [
                { id: "deja", texto: "Si el amigo no quiere hablar de Dios, la amistad sigue.", formas: ["(deja|dejar|dejo|termina|terminar|corta|cortar) (la|su) amistad", "(deja|dejar|dejo) de ser su amigo", "(aleja|alejarse|alejate|alejo) de (el|ella|su)", "ya no (seria|seguiria|sere|soy) su amigo"], anula: "respeta" },
                { id: "insiste", texto: "Si no quiere hablar de Dios, se respeta: no se insiste.", formas: ["(sigo|seguir|seguiria) (hablandole|insistiendo|predicandole)", "(le|lo) (insisto|insistiria)"], anula: "respeta" },
              ],
              modelo: "Respeto lo que me pidió, y la amistad sigue igual, porque amamos a las personas aunque no crean, como Cristo nos amó primero.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Luz en la escuela y en las redes
    "juventud-5-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué la escuela es el campo misionero del joven?", reverso: "Porque pasa allí muchas horas por semana, más que en cualquier otro lugar fuera de su casa.", apoyo: "Un joven pasa muchas horas por semana en la escuela, más que en cualquier otro lugar fuera de su casa" },
              { frente: "¿Cómo llamó Jesús a los suyos en Mateo 5:14?", reverso: "«Vosotros sois la luz del mundo».", apoyo: "Jesús llamó a los suyos la luz del mundo, que no se puede esconder" },
              { frente: "¿Dónde se ve primero la luz, según la lección?", reverso: "En la conducta.", apoyo: "La luz se ve primero en la conducta" },
              { frente: "¿Cómo vivió Daniel su fe, aunque había una ley en contra?", reverso: "Con valor y con respeto.", apoyo: "Vivió su fe con valor y con respeto" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Jesús, ¿qué no se puede esconder?", reverso: "Una ciudad asentada sobre un monte.", apoyo: "«Vosotros sois la luz del mundo; una ciudad asentada sobre un monte no se puede esconder»" },
              { frente: "¿Dónde no se pone una luz?", reverso: "Debajo de un almud: alumbra a todos los que están en casa.", apoyo: "Y añadió que una luz no se pone debajo de un almud" },
              { frente: "¿Cuántas veces al día oraba Daniel con las ventanas abiertas?", reverso: "Tres veces al día.", apoyo: "Daniel no escondió su fe aunque había una ley en contra" },
              { frente: "¿Cómo pide Pablo que resplandezcan los hijos de Dios?", reverso: "Como luminares en el mundo, en medio de una generación perversa.", apoyo: "Pablo pide resplandecer como luminares en medio de una generación perversa" },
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
            consigna: "¿Cómo es luz el joven en la escuela? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "escuela", texto: "La escuela", x: 15, y: 15 },
              { id: "joven", texto: "El joven creyente", x: 50, y: 45 },
              { id: "luz", texto: "Luz del mundo", x: 85, y: 70 },
              { id: "conducta", texto: "La conducta", x: 35, y: 90 },
            ],
            enlaces: [
              { de: "escuela", a: "joven", relacion: "es el campo misionero de" },
              { de: "joven", a: "luz", relacion: "es llamado" },
              { de: "luz", a: "conducta", relacion: "se ve primero en" },
            ],
            distractores: ["se esconde de", "no tiene que ver con"],
            apoyo: "La escuela es el campo misionero del joven",
            ref: "Mateo 5:14-15",
            explica: "La escuela es el campo misionero del joven; Jesús llamó a los suyos la luz del mundo, y la luz se ve primero en la conducta.",
          },
          {
            consigna: "¿Cómo vivió Daniel su fe? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "daniel", texto: "Daniel", x: 50, y: 12 },
              { id: "ley", texto: "Una ley en contra", x: 15, y: 55 },
              { id: "ventanas", texto: "Las ventanas abiertas", x: 85, y: 55 },
              { id: "fe", texto: "Su fe", x: 50, y: 90 },
            ],
            enlaces: [
              { de: "daniel", a: "ley", relacion: "no escondió su fe ante" },
              { de: "daniel", a: "ventanas", relacion: "oraba con" },
              { de: "daniel", a: "fe", relacion: "la vivió con valor y respeto" },
            ],
            distractores: ["la escondió por miedo a", "dejó de orar por"],
            apoyo: "Vivió su fe con valor y con respeto",
            ref: "Daniel 6:10",
            explica: "Daniel no escondió su fe aunque había una ley en contra: con las ventanas abiertas, se arrodillaba tres veces al día y oraba. Vivió su fe con valor y con respeto.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Camila, una joven de tu grupo, te escribe: En mi escuela se burlan de los cristianos. Mejor escondo mi fe hasta que me gradúe.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Eres luz y no se esconde: que se vea en tu conducta, con valor y respeto.", bien: true, explica: "Una luz no se pone debajo de un almud: se ve primero en la conducta, con valor y con respeto, como Daniel." },
              { texto: "Sí, escóndela por ahora: la luz se puede guardar hasta que llegue un mejor momento.", explica: "Jesús dijo que una luz no se pone debajo de un almud, sino que alumbra a todos los que están en casa." },
              { texto: "Enfréntalos en el patio y diles que se van a condenar por burlarse de ti.", explica: "Daniel vivió su fe con valor, pero también con respeto." },
              { texto: "Cámbiate a una escuela donde todos tus compañeros sean cristianos.", explica: "La escuela es el campo misionero del joven: allí resplandece como luminar." },
            ],
            apoyo: "La luz se ve primero en la conducta",
            ref: "Mateo 5:14-15",
            explica: "La escuela es el campo misionero del joven: la luz no se esconde, y se ve primero en la conducta, con valor y con respeto.",
          },
          {
            caso: "Emiliano, un chico de tu grupo, te dice: En la escuela hablo de Jesús, pero copio en los exámenes y me burlo de los demás, como todos.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "La luz se ve primero en la conducta: tu vida también tiene que hablar.", bien: true, explica: "Pablo pide ser irreprensibles y sencillos, sin mancha: la luz se ve primero en la conducta." },
              { texto: "No pasa nada: lo que importa es que hables de Jesús, no cómo te portas tú.", explica: "La luz se ve primero en la conducta: la vida también habla." },
              { texto: "Deja de hablar de Jesús en la escuela, para que nadie note la diferencia.", explica: "La luz no se esconde: lo que tiene que cambiar es la conducta, no el hablar de Jesús." },
              { texto: "Haz como todos, pero en la iglesia pórtate bien para que no se note.", explica: "Pablo pide ser hijos de Dios sin mancha en medio de una generación perversa, no imitarla." },
            ],
            apoyo: "Pablo pide ser «irreprensibles y sencillos, hijos de Dios sin mancha en medio de una generación maligna y perversa, en medio de la cual resplandecéis como luminares en el mundo»",
            ref: "Filipenses 2:15",
            explica: "Pablo pide ser irreprensibles y sencillos, y resplandecer como luminares: la luz se ve primero en la conducta.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre lo que pueden hacer los estudiantes en las escuelas públicas de los Estados Unidos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los estudiantes pueden orar, leer la Biblia y hablar de su fe, sin interrumpir las clases.", verdad: true, explica: "Pueden hacerlo mientras no interrumpan las clases ni molesten a nadie.", apoyo: "Orar, leer la Biblia y hablar de su fe con sus compañeros, mientras no interrumpan las clases ni molesten a nadie" },
              { texto: "Pueden hablar de su fe en cualquier momento, aunque interrumpan la clase.", verdad: false, explica: "Pueden hablar de su fe mientras no interrumpan las clases ni molesten a nadie.", apoyo: "los estudiantes pueden orar, leer la Biblia y hablar de su fe sin interrumpir las clases" },
              { texto: "La Corte Suprema confirmó la Ley de Igualdad de Acceso en 1990.", verdad: true, explica: "La ley es de 1984, y la Corte Suprema la confirmó en 1990.", apoyo: "La Corte Suprema confirmó esa ley en 1990" },
            ],
          },
          {
            consigna: "Sobre los clubes cristianos en las escuelas secundarias públicas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El club cristiano lo dirige un maestro de la escuela.", verdad: false, explica: "El club lo dirigen los estudiantes; un maestro puede estar presente para supervisar, sin dirigirlo.", apoyo: "El club lo dirigen los estudiantes y es voluntario" },
              { texto: "El club es voluntario y se reúne en un horario que no es de clases.", verdad: true, explica: "Lo dirigen los estudiantes, es voluntario y se reúne en un horario que no es de clases.", apoyo: "se reúne en un horario que no es de clases, y un maestro puede estar presente para supervisar, sin dirigirlo" },
              { texto: "Una escuela que permite otros clubes puede ponerle más condiciones al club religioso.", verdad: false, explica: "La Ley de Igualdad de Acceso de 1984 pide que se permitan los clubes religiosos con las mismas condiciones que los demás.", apoyo: "debe permitir también clubes religiosos, con las mismas condiciones" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El club lo dirigen los estudiantes y es voluntario",
            titulo: "Un club en la secundaria",
            relato: [
              "Valeria y dos amigos de tu grupo de jóvenes estudian en una secundaria pública que recibe fondos federales. Allí hay clubes de ajedrez y de fotografía, que no son parte de las clases.",
              "Quieren empezar un club cristiano para orar juntos cada semana, y te piden ayuda como líder de jóvenes.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Por dónde les aconsejas empezar?",
                opciones: [
                  { texto: "Que oren juntos y averigüen cómo se registra un club, igual que los demás.", bien: true, explica: "Primero oran juntos y deciden empezar; después averiguan cómo se registra un club, igual que los demás." },
                  { texto: "Que se reúnan en el salón durante la clase de matemáticas, sin avisar a nadie.", explica: "El club se reúne en un horario que no es de clases." },
                  { texto: "Que pidan al director un permiso especial que no les piden a los otros clubes.", explica: "El club religioso tiene las mismas condiciones que los demás: se registra igual que los otros." },
                ],
                apoyo: "Paso 2, preguntar: averiguan en la escuela cómo se registra un club, igual que los demás",
                explica: "Primero oran juntos y deciden empezar; después averiguan en la escuela cómo se registra un club, igual que los demás.",
              },
              {
                tipo: "situacion",
                pregunta: "La secretaria les dice: Aquí hay clubes de ajedrez y de fotografía, pero religiosos no. ¿Qué les aconsejas?",
                opciones: [
                  { texto: "Que hablen con respeto con la escuela, junto con sus padres.", bien: true, explica: "Si surge un problema, que el joven hable con respeto con la escuela, junto con sus padres." },
                  { texto: "Que hagan el club a escondidas en el baño, para que nadie se entere.", explica: "El club se registra igual que los demás clubes; no se hace a escondidas." },
                  { texto: "Que hagan una protesta en el patio y acusen a la secretaria en las redes.", explica: "El testimonio se cuida sin peleas ni burlas, y respetando a los que piensan distinto." },
                  { texto: "Que se rindan: si la secretaria dijo que no, ya no hay nada que hacer.", explica: "La Ley de Igualdad de Acceso de 1984 dice que una escuela así debe permitir también clubes religiosos, con las mismas condiciones." },
                ],
                apoyo: "Si surge un problema, que el joven hable con respeto con la escuela, junto con sus padres",
                explica: "La lección es una guía general, no un consejo legal: si surge un problema, el joven habla con respeto con la escuela, junto con sus padres.",
              },
              {
                tipo: "situacion",
                pregunta: "La escuela registra el club. ¿Quién lo dirige?",
                opciones: [
                  { texto: "Los estudiantes; un maestro puede estar presente para supervisar.", bien: true, explica: "El club lo dirigen los estudiantes y es voluntario; un maestro puede estar presente para supervisar, sin dirigirlo." },
                  { texto: "El maestro que los supervisa, que decide todo lo que se hace en cada reunión.", explica: "Un maestro puede estar presente para supervisar, sin dirigirlo." },
                  { texto: "Tú, como líder de jóvenes, que vas a dirigir cada una de las reuniones.", explica: "El club lo dirigen los estudiantes." },
                ],
                apoyo: "El club lo dirigen los estudiantes y es voluntario; se reúne en un horario que no es de clases, y un maestro puede estar presente para supervisar, sin dirigirlo",
                explica: "El club lo dirigen los estudiantes y es voluntario; el maestro supervisa, sin dirigirlo.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, planear: una reunión por semana con un tiempo de oración, un pasaje corto y una conversación",
                clave: {
                  id: "pr-juventud-5-4-a5-1",
                  tipo: "corta",
                  pregunta: "Valeria te pide ayuda para planear las reuniones del club y la invitación. ¿Qué le propones, según la lección?",
                  ideas: [
                    { id: "reunion", peso: 40, texto: "Una reunión por semana con un tiempo de oración, un pasaje corto y una conversación.", formas: ["oracion", "orar", "(un|una) pasaje", "pasaje corto", "(una|la) conversacion", "conversar", "por semana", "cada semana", "(leer|lean|leemos) (un|la|una) (pasaje|biblia|versiculo)"] },
                    { id: "invitar", peso: 30, texto: "Invitar a sus compañeros con respeto, usando los mismos medios que los otros clubes.", formas: ["invit*", "mismos medios", "como los otros clubes", "igual que los (otros|demas)"] },
                    { id: "testimonio", peso: 30, negativa: true, texto: "Cuidar el testimonio: sin peleas ni burlas, respetando a los que piensan distinto.", formas: ["sin (peleas|burlas|pelear|burlarse)", "(no|ni) (pelear|peleen|pelearse|burlarse|burlen|burlas)", "respet*", "piensan distinto", "testimonio"] },
                  ],
                  errores: [
                    { id: "obligar", texto: "El club es voluntario: se invita con respeto, sin obligar a nadie.", formas: ["(obligar*|obligu*|obligatori*)"], anula: "invitar" },
                  ],
                  modelo: "Le propongo una reunión por semana con un tiempo de oración, un pasaje corto y una conversación. Que inviten a sus compañeros con respeto, con los mismos medios que los otros clubes, y cuiden el testimonio, sin peleas ni burlas.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 6, cuidar el testimonio: sin peleas ni burlas, y respetando a los que piensan distinto",
            titulo: "El club ya empezó",
            relato: [
              "Eres líder de jóvenes. Diego y Nayeli ya tienen su club cristiano registrado en la secundaria pública donde estudian, y una maestra está presente como supervisora.",
              "Te cuentan cómo les va y te piden consejo para que el club alcance a más compañeros.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo pueden invitar a sus compañeros?",
                opciones: [
                  { texto: "Con respeto, usando los mismos medios que los otros clubes.", bien: true, explica: "Invitan a sus compañeros con respeto, usando los mismos medios que los otros clubes." },
                  { texto: "Interrumpiendo cada una de las clases para anunciar el club en voz alta.", explica: "Pueden hablar de su fe mientras no interrumpan las clases ni molesten a nadie." },
                  { texto: "Diciendo a todos que el que no vaya al club se va a condenar.", explica: "Se invita con respeto, sin presionar: el club es voluntario." },
                ],
                apoyo: "Paso 5, invitar: invitan a sus compañeros con respeto, usando los mismos medios que los otros clubes",
                explica: "Invitan a sus compañeros con respeto, usando los mismos medios que los otros clubes, y sin interrumpir las clases.",
              },
              {
                tipo: "situacion",
                pregunta: "Un compañero se burla del club en el pasillo. ¿Qué hacen?",
                opciones: [
                  { texto: "Le responden con respeto, sin pelear ni burlarse de él.", bien: true, explica: "Cuidan el testimonio: sin peleas ni burlas, y respetando a los que piensan distinto." },
                  { texto: "Se burlan de él delante de todos, para que no lo vuelva a hacer.", explica: "El testimonio se cuida sin burlas." },
                  { texto: "Se pelean con él a la salida, para defender el nombre de Dios.", explica: "El testimonio se cuida sin peleas." },
                ],
                apoyo: "Paso 6, cuidar el testimonio: sin peleas ni burlas, y respetando a los que piensan distinto",
                explica: "Como Daniel, viven su fe con valor y con respeto: el club cuida su testimonio sin peleas ni burlas.",
              },
              {
                tipo: "situacion",
                pregunta: "La maestra que los supervisa quiere preparar ella misma los temas de cada reunión. ¿Qué dice la lección?",
                opciones: [
                  { texto: "Que el club lo dirigen los estudiantes; la maestra puede supervisar.", bien: true, explica: "El club lo dirigen los estudiantes; un maestro puede estar presente para supervisar, sin dirigirlo." },
                  { texto: "Que la maestra puede dirigir el club, porque ella es la supervisora.", explica: "Un maestro puede estar presente para supervisar, sin dirigirlo." },
                  { texto: "Que el club ya no puede seguir, porque ninguna maestra puede estar presente.", explica: "Un maestro puede estar presente para supervisar." },
                ],
                apoyo: "un maestro puede estar presente para supervisar, sin dirigirlo",
                explica: "El club lo dirigen los estudiantes. Si surge un problema, hablan con respeto con la escuela, junto con sus padres.",
              },
              {
                tipo: "explica",
                apoyo: "Lo que pueden hacer los estudiantes en las escuelas públicas de los Estados Unidos",
                clave: {
                  id: "pr-juventud-5-4-a5-2",
                  tipo: "corta",
                  pregunta: "Un papá de tu iglesia te pregunta qué pueden hacer los estudiantes creyentes en una escuela pública de los Estados Unidos. ¿Qué le explicas?",
                  ideas: [
                    { id: "fe", peso: 50, texto: "Pueden orar, leer la Biblia y hablar de su fe, sin interrumpir las clases ni molestar a nadie.", formas: ["orar", "leer la biblia", "(hablar|compartir) de (su|la) fe", "compartir su fe", "sin interrumpir", "no interrump*", "mientras no"] },
                    { id: "club", peso: 50, texto: "Y formar un club cristiano: la Ley de Igualdad de Acceso de 1984 pide las mismas condiciones que a los demás clubes.", formas: ["club*", "igualdad de acceso", "1984", "mismas condiciones", "1990"] },
                  ],
                  errores: [
                    { id: "interrumpir", texto: "Pueden hablar de su fe mientras no interrumpan las clases ni molesten a nadie.", formas: ["aunque interrump*", "(pueden|puede) interrump*"], anula: "fe" },
                  ],
                  modelo: "Le explico que pueden orar, leer la Biblia y hablar de su fe, mientras no interrumpan las clases ni molesten a nadie. También pueden formar un club cristiano con las mismas condiciones que los demás, por la Ley de Igualdad de Acceso de 1984.",
                },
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
            consigna: "En las redes, ¿así se comparte la fe con respeto y sabiduría, o así no? Lleva cada frase a su grupo.",
            grupos: ["Así sí se comparte la fe", "Así no se comparte la fe"],
            frases: [
              { texto: "Publicar un versículo", grupo: 0 },
              { texto: "Subir un testimonio corto", grupo: 0 },
              { texto: "Enviar una invitación al grupo", grupo: 0 },
              { texto: "Ser el mismo en las redes que en la vida", grupo: 0 },
              { texto: "Discutir con insultos", grupo: 1 },
              { texto: "Responder a las provocaciones", grupo: 1 },
              { texto: "Publicar fotos de otros sin su permiso", grupo: 1 },
            ],
            apoyo: "Compartir con sencillez: un versículo, un testimonio corto o una invitación",
            explica: "En las redes se comparte con sencillez: un versículo, un testimonio corto o una invitación, y se es el mismo que en la vida; no se discute con insultos, no se responde a las provocaciones y no se publican fotos ni datos de otros sin su permiso.",
          },
          {
            consigna: "Los jóvenes de tu grupo te cuentan lo que hacen en sus redes. ¿Comparten la fe con respeto y sabiduría, o no? Lleva cada frase a su grupo.",
            grupos: ["Con respeto y sabiduría", "Sin respeto ni sabiduría"],
            frases: [
              { texto: "Subo una foto de un versículo con una frase sencilla", grupo: 0 },
              { texto: "Cuento en un video corto lo que Jesús hizo en mí", grupo: 0 },
              { texto: "Invito a mis seguidores a la noche de jóvenes", grupo: 0 },
              { texto: "Contesto con burlas a quien se ríe de mi fe", grupo: 1 },
              { texto: "Publico los datos de un amigo que pidió oración, sin preguntarle", grupo: 1 },
              { texto: "Soy amable en las redes y grosero en la escuela", grupo: 1 },
            ],
            apoyo: "No publicar fotos ni datos de otros sin su permiso",
            explica: "Se comparte con sencillez y respeto; no se responde a las provocaciones, no se publican fotos ni datos de otros sin su permiso, y se es el mismo en las redes que en la vida.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "En las redes, el joven comparte con sencillez y respeto, y es el mismo que en la vida",
            clave: {
              id: "pr-juventud-5-4-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo puede un joven compartir su fe en las redes con respeto y sabiduría?",
              ideas: [
                { id: "sencillez", peso: 34, texto: "Compartiendo con sencillez: un versículo, un testimonio corto o una invitación.", formas: ["sencill*", "versiculo*", "testimonio*", "invitacion*", "invit*"] },
                { id: "respeto", peso: 33, negativa: true, texto: "Sin discutir con insultos ni responder a las provocaciones, y sin publicar fotos ni datos de otros sin su permiso.", formas: ["insult*", "provoca*", "sin (su|el) permiso", "(fotos|datos) de otros", "sin (discutir|pelear|pelearse)", "(no|ni) (discutir|discute|pelear|pelea)"] },
                { id: "mismo", peso: 33, texto: "Siendo el mismo en las redes que en la vida.", formas: ["el mismo", "la misma", "(misma|mismo) persona", "(igual|mismo|misma) que en", "(igual|mismo|misma) en (las|la) (redes|vida)", "redes (y|que) en la vida", "notan la diferencia", "coheren*"] },
              ],
              errores: [
                { id: "provoca", texto: "No se discute con insultos ni se responde a las provocaciones.", formas: ["(responder|responde|contestar|contesta) (con|a) (insultos|las|burlas)"], anula: "respeto" },
              ],
              modelo: "Compartiendo con sencillez un versículo, un testimonio corto o una invitación. Sin discutir con insultos ni responder a las provocaciones, y sin publicar fotos de otros sin su permiso. Y siendo el mismo en las redes que en la vida.",
            },
          },
          {
            apoyo: "No discutir con insultos ni responder a las provocaciones",
            clave: {
              id: "pr-juventud-5-4-a7-2",
              tipo: "corta",
              pregunta: "Un compañero se burla de tu fe en los comentarios de tu publicación. ¿Qué haces, según la lección?",
              ideas: [
                { id: "provoca", peso: 50, negativa: true, texto: "No discuto con insultos ni respondo a la provocación.", formas: ["insult*", "provoca*", "(no|sin|ni) (discut*|pele*|respond*|contest*)", "no (le|lo) (respondo|contesto|sigo)"] },
                { id: "mismo", peso: 50, texto: "Sigo compartiendo con sencillez y soy el mismo en las redes que en la vida.", formas: ["el mismo", "la misma", "(misma|mismo) persona", "(igual|mismo|misma) que en", "(igual|mismo|misma) en (las|la) (redes|vida)", "redes (y|que) en la vida", "notan la diferencia", "sencill*", "(sigo|seguir) (compartiendo|publicando)"] },
              ],
              errores: [
                { id: "insulta", texto: "No se discute con insultos ni se responde a las provocaciones.", formas: ["(respondo|contesto|respondere|contestare|respondo) con (insultos|burlas)", "(le|lo) (insulto|insultaria)", "me burlo"], anula: "provoca" },
              ],
              modelo: "No discuto con insultos ni respondo a su provocación. Sigo compartiendo mi fe con sencillez y respeto, y soy el mismo en las redes que en la vida, porque los compañeros notan la diferencia.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Eventos, campamentos y seguimiento
    "juventud-5-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué puede abrir un evento para jóvenes?", reverso: "La puerta a muchos jóvenes que nunca vendrían a una reunión común.", apoyo: "Un evento puede abrir la puerta a muchos jóvenes que nunca vendrían a una reunión común" },
              { frente: "¿Qué importa tanto como el evento mismo?", reverso: "Lo que pasa después del evento.", apoyo: "Pero lo que pasa después del evento importa tanto como el evento mismo" },
              { frente: "¿Qué hace el equipo un mes antes de la noche de amigos?", reverso: "Ora por la lista de amigos de cada joven y elige la actividad.", apoyo: "Un mes antes: el equipo ora por la lista de amigos de cada joven y elige la actividad, como un torneo, una comida o un concierto" },
              { frente: "¿Cómo se invita a los amigos, tres semanas antes?", reverso: "Cada joven los invita en persona, y se piden los permisos de los padres de los menores.", apoyo: "Tres semanas antes: cada joven invita en persona a sus amigos, y se piden los permisos de los padres de los menores" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué necesita una decisión, según la lección?", reverso: "Raíces.", apoyo: "Una decisión necesita raíces" },
              { frente: "¿Qué mensaje lleva la noche de amigos el día del evento?", reverso: "Un mensaje breve y claro del evangelio.", apoyo: "El día: una bienvenida cálida, la actividad, un mensaje breve y claro del evangelio y un tiempo para conversar en grupos" },
              { frente: "¿Con quién conversa esa misma noche el joven que toma una decisión?", reverso: "Con un líder de su mismo sexo, y recibe un evangelio.", apoyo: "La misma noche: cada joven que toma una decisión recibe un evangelio y conversa con un líder de su mismo sexo" },
              { frente: "Al invitar a recibir a Cristo, ¿quién es el que convence?", reverso: "El Espíritu Santo.", apoyo: "Se confía en que el Espíritu Santo es quien convence" },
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
            consigna: "Ordena la noche de amigos en el tiempo, de lo primero a lo último.",
            eventos: [
              { texto: "El equipo ora por la lista de amigos de cada joven y elige la actividad", fecha: "Un mes antes" },
              { texto: "Cada joven invita en persona, y se piden permisos a los padres de los menores", fecha: "Tres semanas antes" },
              { texto: "Bienvenida, actividad, mensaje breve del evangelio y conversación en grupos", fecha: "El día" },
              { texto: "Quien toma una decisión recibe un evangelio y habla con un líder de su mismo sexo", fecha: "La misma noche" },
              { texto: "El que lo invitó le escribe, y un líder lo llama para el grupo pequeño", fecha: "Esa semana" },
              { texto: "Un mentor lo acompaña en los primeros pasos de la fe", fecha: "Las semanas siguientes" },
            ],
            apoyo: "Ejemplo resuelto: una noche de amigos, paso a paso",
            explica: "Un mes antes se ora y se elige la actividad; tres semanas antes se invita en persona; el día hay un mensaje breve y claro; la misma noche, quien decide habla con un líder; esa semana lo llaman, y las semanas siguientes lo acompaña un mentor.",
          },
          {
            consigna: "Tu grupo prepara un torneo de fútbol para los amigos. Ordena lo que pasa en el tiempo, de lo primero a lo último.",
            eventos: [
              { texto: "Oran por los amigos de cada joven y deciden hacer un torneo de fútbol", fecha: "Un mes antes" },
              { texto: "Renata invita en persona a dos amigas de 15 años, y se pide permiso a sus padres", fecha: "Tres semanas antes" },
              { texto: "Después de los partidos, un mensaje breve y claro del evangelio", fecha: "El día" },
              { texto: "Una de sus amigas decide seguir a Cristo y conversa con una líder", fecha: "La misma noche" },
              { texto: "Renata le escribe, y una líder la llama para invitarla al grupo pequeño", fecha: "Esa semana" },
              { texto: "Una mentora la acompaña en los primeros pasos de la fe", fecha: "Las semanas siguientes" },
            ],
            apoyo: "Esa semana: el joven que lo invitó le escribe, y un líder lo llama para invitarlo al grupo pequeño",
            explica: "Primero se ora y se elige la actividad; después se invita en persona; el día del torneo se da un mensaje claro; esa noche la amiga habla con una líder; esa semana la llaman, y después la acompaña una mentora.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Así se invita a recibir a Cristo, o así no se invita? Lleva cada frase a su grupo.",
            grupos: ["Invitar con claridad, sin presión", "Presionar o presumir"],
            frases: [
              { texto: "Explicar con palabras sencillas lo que es seguir a Cristo", grupo: 0 },
              { texto: "Hablar también del costo de seguirlo", grupo: 0 },
              { texto: "Ofrecer a quien quiera una charla con un líder", grupo: 0 },
              { texto: "Confiar en que el Espíritu Santo es quien convence", grupo: 0 },
              { texto: "Usar la música y las emociones para forzar una decisión", grupo: 1 },
              { texto: "Contar las manos levantadas para quedar bien", grupo: 1 },
              { texto: "Insistir hasta que todos pasen al frente", grupo: 1 },
            ],
            apoyo: "Invitar sin presionar",
            explica: "Se explica con claridad lo que significa seguir a Cristo, también su costo, y se confía en el Espíritu Santo; no se usan la música ni las emociones para forzar una decisión, ni se cuentan manos para presumir.",
          },
          {
            consigna: "El equipo propone ideas para la invitación de la noche de amigos. ¿Invitan con claridad y sin presión, o no? Lleva cada frase a su grupo.",
            grupos: ["Con claridad y sin presión", "Con presión o para presumir"],
            frases: [
              { texto: "Decir que seguir a Cristo también tiene un costo", grupo: 0 },
              { texto: "Ofrecer hablar con un líder al que quiera", grupo: 0 },
              { texto: "Orar y dejar que el Espíritu Santo convenza", grupo: 0 },
              { texto: "Subir la música triste hasta que todos lloren", grupo: 1 },
              { texto: "Publicar cuántas manos se levantaron, para impresionar", grupo: 1 },
              { texto: "Decir que nadie se va hasta que alguien pase al frente", grupo: 1 },
            ],
            apoyo: "No se usa la música ni las emociones para forzar una decisión",
            explica: "La invitación explica con claridad, también el costo, ofrece hablar con un líder y confía en el Espíritu Santo; no fuerza con la música ni con las emociones, ni presume de las manos levantadas.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Santiago, del equipo de la noche de amigos, te dice: Pongamos música triste al final y no paremos hasta que todos levanten la mano.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "No forzamos decisiones: explicamos con claridad y el Espíritu convence.", bien: true, explica: "No se usa la música ni las emociones para forzar una decisión; se confía en que el Espíritu Santo es quien convence." },
              { texto: "¡Buena idea! Así tendremos muchas manos levantadas para el informe del mes.", explica: "No se cuentan manos levantadas para presumir." },
              { texto: "Mejor no hagamos ninguna invitación, para que nadie se sienta presionado.", explica: "La invitación sí se hace: se explica cómo recibir a Cristo y se invita a quien quiera a hablar con un líder, sin presión." },
              { texto: "Sí, pero pongamos la música triste solo para los que se ven más callados.", explica: "Forzar una decisión con la música es presión, sea con quien sea." },
            ],
            apoyo: "No se usa la música ni las emociones para forzar una decisión",
            explica: "La invitación se hace con claridad, sin presión: no se usa la música ni las emociones para forzar una decisión, y se confía en que el Espíritu Santo es quien convence.",
          },
          {
            caso: "Paola, que va a dar el mensaje en la noche de amigos, te dice: Voy a decir que seguir a Cristo es fácil y que no cuesta nada, así aceptan más.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que explique con claridad lo que es seguir a Cristo, también su costo.", bien: true, explica: "Se explica con claridad lo que significa seguir a Cristo, también su costo." },
              { texto: "Que está bien: si suena fácil, al final van a pasar más jóvenes al frente.", explica: "Seguir a Cristo tiene un costo, y se dice con claridad; el que convence es el Espíritu Santo." },
              { texto: "Que no hable de Cristo, sino solo de lo divertida que es la iglesia.", explica: "El día del evento hay un mensaje breve y claro del evangelio." },
              { texto: "Que lo diga, y que al final cuente cuántos aceptaron para presumir.", explica: "No se cuentan manos levantadas para presumir." },
            ],
            apoyo: "Se explica con claridad lo que significa seguir a Cristo, también su costo",
            explica: "La invitación es clara: se explica lo que significa seguir a Cristo, también su costo, y se confía en que el Espíritu Santo es quien convence.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Lo que pasa después del evento importa tanto como el evento",
            ref: "Colosenses 2:6-7",
            situacion: "Eres líder de jóvenes. En la noche de amigos, Daniela, una amiga que invitó Brianna, escucha el evangelio por primera vez.",
            escenas: [
              {
                id: "e1",
                narra: "Al terminar la invitación, Daniela se acerca y te dice que quiere seguir a Cristo.",
                pregunta: "¿Qué haces esa misma noche?",
                opciones: [
                  { texto: "Le das un evangelio, y una líder conversa con ella esa noche.", valor: 2, explica: "La misma noche, cada joven que toma una decisión recibe un evangelio y conversa con un líder de su mismo sexo.", siguiente: "e2" },
                  { texto: "La felicitas y le dices que el domingo hablan con más calma en la iglesia.", valor: 1, explica: "Alegrarse está bien, pero la conversación es la misma noche, con un líder de su mismo sexo, y recibe un evangelio.", siguiente: "e2" },
                  { texto: "Le pides que suba al frente para que todos vean el fruto del evento.", valor: 0, explica: "No se cuentan manos levantadas para presumir: la decisión se cuida.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Daniela se siente incómoda frente a todos y se va sin hablar con nadie.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Brianna le escribe con cariño, y una líder la busca para conversar.", valor: 2, explica: "El fruto se cuida: el que la invitó le escribe, y una líder conversa con ella.", siguiente: "e2" },
                  { texto: "Nada: ya pasó al frente, y eso es lo único que cuenta en un evento así.", valor: 0, explica: "Lo que pasa después del evento importa tanto como el evento mismo.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Pasan dos días desde la noche de amigos.",
                pregunta: "¿Qué hacen esa semana?",
                opciones: [
                  { texto: "Brianna le escribe, y una líder la llama para invitarla al grupo pequeño.", valor: 2, explica: "Esa semana, el joven que la invitó le escribe, y un líder la llama para invitarla al grupo pequeño." },
                  { texto: "Le mandan el mismo mensaje general que a todos los que fueron a la noche de amigos.", valor: 1, explica: "Un mensaje está bien, pero esa semana le escribe quien la invitó y un líder la llama para el grupo pequeño." },
                  { texto: "Esperan a que ella vuelva sola a la iglesia algún día, si de verdad quiere.", valor: 0, explica: "Una decisión necesita raíces: el fruto se cuida." },
                ],
              },
              {
                id: "e3",
                narra: "Daniela ya va al grupo pequeño.",
                pregunta: "¿Qué sigue en las semanas siguientes?",
                opciones: [
                  { texto: "Una mentora la acompaña en los primeros pasos de la fe.", valor: 2, explica: "Las semanas siguientes, un mentor acompaña en los primeros pasos de la fe: una decisión necesita raíces." },
                  { texto: "Que aprenda sola, con los mensajes que se mandan en el grupo.", valor: 1, explica: "El grupo ayuda, pero un mentor la acompaña en los primeros pasos de la fe." },
                  { texto: "Nada: el trabajo terminó cuando ella tomó su decisión.", valor: 0, explica: "Lo que pasa después del evento importa tanto como el evento: el fruto se cuida." },
                ],
              },
            ],
          },
          {
            apoyo: "Antes de volver a casa, cada uno debe saber quién lo va a acompañar, y sus padres deben enterarse, para que la decisión tenga raíces",
            ref: "Colosenses 2:6-7",
            situacion: "Eres líder de jóvenes en el campamento de la iglesia. La última noche, Matías, de 14 años, toma la decisión de seguir a Cristo.",
            escenas: [
              {
                id: "e1",
                narra: "Matías te busca después de la reunión para contarte su decisión.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Un líder de su mismo sexo conversa con él y le da un evangelio.", valor: 2, explica: "Cada joven que toma una decisión recibe un evangelio y conversa con un líder de su mismo sexo." },
                  { texto: "Le das un abrazo y le dices que ya está todo listo, sin más.", valor: 1, explica: "Alegrarse está bien, pero la decisión necesita raíces: un evangelio y una conversación con un líder de su mismo sexo." },
                  { texto: "Lo anotas en la lista de manos levantadas para el informe del campamento.", valor: 0, explica: "No se cuentan manos levantadas para presumir." },
                ],
              },
              {
                id: "e2",
                narra: "Es el último día, y todos se preparan para volver a casa.",
                pregunta: "¿Qué cuidas antes de que Matías se vaya?",
                opciones: [
                  { texto: "Que sepa quién lo va a acompañar y que sus padres se enteren.", valor: 2, explica: "Antes de volver a casa, cada uno debe saber quién lo va a acompañar, y sus padres deben enterarse." },
                  { texto: "Que se lleve tu número de teléfono, por si algún día quiere escribirte.", valor: 1, explica: "Dar tu número está bien, pero debe saber quién lo va a acompañar, y sus padres deben enterarse." },
                  { texto: "Nada: lo que vivió en el campamento le va a durar para siempre.", valor: 0, explica: "Una decisión necesita raíces: el fruto se cuida." },
                ],
              },
              {
                id: "e3",
                narra: "Ya en casa, pasa la primera semana.",
                pregunta: "¿Qué hacen con Matías?",
                opciones: [
                  { texto: "Un líder lo llama para invitarlo a su grupo pequeño.", valor: 2, explica: "Esa semana, un líder lo llama para invitarlo al grupo pequeño; después, un mentor lo acompaña." },
                  { texto: "Lo saludan con cariño cuando vuelva a venir a la iglesia.", valor: 1, explica: "Saludarlo es bueno, pero esa semana un líder lo llama para invitarlo al grupo pequeño." },
                  { texto: "Lo dejan tranquilo hasta el campamento del año que viene.", valor: 0, explica: "Lo que pasa después del evento importa tanto como el evento." },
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
            consigna: "Completa lo que hacían los que recibieron la palabra en Pentecostés.",
            texto: "Los que recibieron la palabra fueron bautizados y perseveraban en la [[doctrina]], la [[comunión]], el partimiento del pan y la [[oración]].",
            distractores: ["emoción", "música", "diversión"],
            errores: {
              "emoción": "No perseveraban en la emoción del momento, sino en la doctrina de los apóstoles.",
              "música": "Perseveraban en la comunión unos con otros.",
              "diversión": "Perseveraban en el partimiento del pan y en las oraciones.",
            },
            apoyo: "En Pentecostés los que recibieron la palabra fueron bautizados y perseveraban en la doctrina, la comunión, el partimiento del pan y la oración",
            ref: "Hechos 2:41-42",
            explica: "En Pentecostés, «los que recibieron su palabra fueron bautizados» y perseveraban en la doctrina de los apóstoles, en la comunión, en el partimiento del pan y en las oraciones: el fruto se cuida.",
          },
          {
            consigna: "Completa lo que necesita un joven después de tomar una decisión.",
            texto: "Una decisión necesita [[raíces]]: el contacto en la semana, el grupo [[pequeño]] y un [[mentor]] que acompañe.",
            distractores: ["aplausos", "grande", "extraño"],
            errores: {
              aplausos: "Una decisión necesita raíces: el fruto se cuida.",
              grande: "Esa semana, un líder lo llama para invitarlo al grupo pequeño.",
              "extraño": "Un mentor lo acompaña en los primeros pasos de la fe.",
            },
            apoyo: "sigue con el contacto en la semana, el grupo pequeño y un mentor, porque una decisión necesita raíces",
            ref: "Colosenses 2:6-7",
            explica: "Pablo pide andar en Cristo, arraigados en él: por eso, después del evento siguen el contacto en la semana, el grupo pequeño y un mentor.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Lo que pasa después del evento importa tanto como el evento",
            clave: {
              id: "pr-juventud-5-5-a7-1",
              tipo: "corta",
              pregunta: "Un joven recibió a Cristo en la noche de amigos. ¿Qué seguimiento le das esa noche, esa semana y en las semanas siguientes?",
              ideas: [
                { id: "noche", peso: 34, texto: "Esa noche recibe un evangelio y conversa con un líder de su mismo sexo.", formas: ["(un|el) evangelio", "mismo sexo", "(conversa|habla|platica|hablar|conversar) con (un|una|el|la) (lider|lideres)", "misma noche"] },
                { id: "semana", peso: 33, texto: "Esa semana, el que lo invitó le escribe y un líder lo llama para invitarlo al grupo pequeño.", formas: ["grupo pequeno", "(le|lo|la) (escribe|llama|escribo|llamo|llamamos|escribimos)", "(le|lo|la) (escriba|llame)", "esa semana", "en la semana"] },
                { id: "mentor", peso: 33, texto: "Las semanas siguientes, un mentor lo acompaña en los primeros pasos de la fe.", formas: ["(un|una|el|la|su|sus|los|las) (mentor|mentora|mentores|mentoras)", "mentoria", "primeros pasos", "(lo|la) acompan*", "acompanar*"] },
              ],
              modelo: "Esa misma noche le doy un evangelio, y conversa con un líder de su mismo sexo. Esa semana, el que lo invitó le escribe y un líder lo llama para el grupo pequeño. Después, un mentor lo acompaña en sus primeros pasos.",
            },
          },
          {
            apoyo: "Pablo pide al que creyó: «de la manera que habéis recibido al Señor Jesucristo, andad en él; arraigados y sobreedificados en él»",
            ref: "Colosenses 2:6-7",
            clave: {
              id: "pr-juventud-5-5-a7-2",
              tipo: "corta",
              pregunta: "¿Por qué lo que pasa después del evento importa tanto como el evento mismo? Usa Hechos 2:41-42 o Colosenses 2:6-7.",
              ideas: [
                { id: "texto", peso: 50, texto: "Los que recibieron la palabra perseveraban en la doctrina, la comunión, el partimiento del pan y la oración; y Pablo pide andar en Cristo, arraigados en él.", formas: ["persever*", "doctrina", "comunion", "partimiento", "bautiz*", "arraigad*", "sobreedificad*", "andad en el", "andar en (el|cristo)"] },
                { id: "raices", peso: 50, texto: "Una decisión necesita raíces: el fruto se cuida con el contacto, el grupo pequeño y un mentor.", formas: ["raices", "raiz", "el fruto se cuida", "cuid* (el|la|al) (fruto|decision|joven|nuevo)", "grupo pequeno", "(un|una|el|la|su|sus|los|las) (mentor|mentora|mentores|mentoras)", "mentoria", "acompan*", "seguimiento"] },
              ],
              errores: [
                { id: "termina", texto: "Lo que pasa después del evento importa tanto como el evento: el fruto se cuida.", formas: ["(termina|terminaba|acaba|acabo) (con|en) (la|el) (decision|evento)", "ya (esta|estaba) (listo|todo)"], anula: "raices" },
              ],
              modelo: "Porque una decisión necesita raíces. En Pentecostés, los que recibieron la palabra fueron bautizados y perseveraban en la doctrina, la comunión y la oración. Por eso el fruto se cuida con el grupo pequeño y un mentor.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Las dudas, el rechazo y la perseverancia
    "juventud-5-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pide Judas 1:22 con los que dudan?", reverso: "«A algunos que dudan, convencedlos».", apoyo: "Judas lo dice en pocas palabras: «A algunos que dudan, convencedlos»" },
              { frente: "¿Cómo se acompañan las dudas, según la lección?", reverso: "Con paciencia y con razones: no se desprecian.", apoyo: "Las dudas no se desprecian: se acompañan con paciencia y con razones" },
              { frente: "¿Rechazó Jesús a Tomás por dudar?", reverso: "No: le mostró sus manos, y Tomás terminó diciendo: «¡Señor mío, y Dios mío!».", apoyo: "Jesús no rechazó a Tomás por dudar" },
              { frente: "¿Quién da el crecimiento, según Pablo?", reverso: "Dios: uno planta y otro riega.", apoyo: "Pablo lo vivió así: «Yo planté, Apolos regó; pero el crecimiento lo ha dado Dios»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué responderán al evangelio algunos amigos, según la lección?", reverso: "Algunos dudarán, otros se burlarán y otros dirán que no.", apoyo: "Algunos dudarán, otros se burlarán y otros dirán que no" },
              { frente: "¿Quién convence al mundo de pecado, de justicia y de juicio?", reverso: "El Espíritu Santo, no nosotros.", apoyo: "No somos nosotros los que cambiamos los corazones" },
              { frente: "¿Qué necesita aprender el joven que evangeliza?", reverso: "A perseverar.", apoyo: "El joven que evangeliza necesita aprender a perseverar" },
              { frente: "¿Qué celebra el líder en el grupo, además de cada decisión?", reverso: "Cada conversación sobre la fe.", apoyo: "Celebra en el grupo cada conversación sobre la fe, no solo cada decisión" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Alexa, una joven de tu grupo, te escribe: Tengo dudas de que Dios exista. ¿Me van a sacar del grupo por pensar así?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "No: las dudas no se desprecian; hablemos con calma y busquemos razones.", bien: true, explica: "Las dudas no se desprecian: se acompañan con paciencia y con razones, como Jesús con Tomás." },
              { texto: "Si dudas, es que no tienes nada de fe; mejor no lo digas delante de los demás.", explica: "Jesús no rechazó a Tomás por dudar." },
              { texto: "Las dudas son pecado: ora mucho y deja ya de pensar en esas cosas raras.", explica: "A algunos que dudan, se los convence con paciencia: las dudas no se desprecian." },
              { texto: "No hace falta dar razones de nada: la fe no se piensa, deja de preguntar.", explica: "Las dudas se acompañan con paciencia y con razones." },
            ],
            apoyo: "Las dudas no se desprecian: se acompañan con paciencia y con razones",
            ref: "Judas 1:22",
            explica: "Judas pide: «A algunos que dudan, convencedlos». Las dudas se acompañan con paciencia y con razones, como Jesús con Tomás.",
          },
          {
            caso: "Adrián, un compañero de la escuela, te dice: Si Jesús resucitó, ¿por qué nadie lo ha visto? Yo necesito pruebas para creer.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Lo escuchas con paciencia y le das razones, como Jesús con Tomás.", bien: true, explica: "Jesús no rechazó a Tomás por dudar: le dijo «Pon aquí tu dedo, y mira mis manos», y Tomás terminó diciendo «¡Señor mío, y Dios mío!»." },
              { texto: "Le dices que su pregunta es una falta de respeto a Dios y a la iglesia.", explica: "Las dudas no se desprecian: se acompañan con paciencia." },
              { texto: "Le dices que la fe no tiene ninguna razón y que mejor no pregunte más.", explica: "Las dudas se acompañan con paciencia y con razones." },
              { texto: "Cambias de tema, porque con los que dudan no vale la pena hablar de Dios.", explica: "«A algunos que dudan, convencedlos»: a los que dudan se los acompaña, no se los deja." },
            ],
            apoyo: "Jesús no rechazó a Tomás por dudar",
            ref: "Juan 20:27-28",
            explica: "A los que dudan se los convence con paciencia, como Jesús con Tomás, que terminó diciendo Señor mío y Dios mío.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Tu amigo dijo que no al evangelio. Ordena los pasos de la lección, del primero al último.",
            pasos: [
              "Le agradeces que haya escuchado y no insistes ese día",
              "Recuerdas que dijo que no al mensaje, no a ti",
              "Sigues siendo su amigo y lo invitas a las cosas de siempre",
              "Sigues orando por él cada día por su nombre",
              "Tu vida sigue mostrando a Cristo, sobre todo en los momentos difíciles",
              "Más adelante, cuando haya una oportunidad, lo invitas otra vez, sin presión",
            ],
            apoyo: "Ejemplo resuelto: un amigo que dice que no",
            explica: "Primero respetas y no insistes; no lo tomas como algo personal; sigues siendo su amigo; oras por él cada día; tu vida sigue mostrando a Cristo; y más adelante lo invitas otra vez, sin presión.",
          },
          {
            consigna: "Ivanna le habló de Jesús a su amiga Karla, y Karla le dijo que no. Ordena lo que hace Ivanna, del primer paso al último.",
            pasos: [
              "Le da las gracias por escucharla y ese día no insiste",
              "Piensa: Karla dijo que no al mensaje, no a mí",
              "La sigue invitando al cine y a estudiar, como siempre",
              "Cada día ora por Karla por su nombre",
              "Cuando Karla pasa un momento difícil, Ivanna le muestra a Cristo con su vida",
              "Meses después, en la noche de amigos, la invita otra vez, sin presión",
            ],
            apoyo: "Ante un amigo que dice que no, respeta, no lo toma como algo personal, sigue siendo su amigo, ora por él, vive su fe y lo vuelve a invitar más adelante",
            explica: "Ivanna respeta y no insiste, no lo toma como algo personal, sigue siendo su amiga, ora por ella cada día, vive su fe en los momentos difíciles y, más adelante, la vuelve a invitar sin presión.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 2, no tomarlo como algo personal: dice que no al mensaje, no a ti",
            ref: "Gálatas 6:9",
            situacion: "Eres líder de jóvenes. Alan, un amigo del equipo de fútbol al que le hablaste de Jesús, te dice delante de otros: No me interesa tu religión.",
            escenas: [
              {
                id: "e1",
                narra: "Los demás se quedan mirando qué vas a responder.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le agradeces que te haya escuchado y no insistes ese día.", valor: 2, explica: "Paso 1, respetar: le agradeces que haya escuchado y no insistes ese día.", siguiente: "e2" },
                  { texto: "Le insistes un poco más, con calma, para ver si cambia de idea.", valor: 1, explica: "Hablarle con calma está bien, pero ese día no se insiste: se le agradece que haya escuchado.", siguiente: "e2" },
                  { texto: "Te enojas y le dices que se va a arrepentir de lo que dijo.", valor: 0, explica: "No se toma como algo personal: dice que no al mensaje, no a ti.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Alan se aleja molesto, y en los días siguientes ya no te saluda.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pides perdón por tu enojo y sigues siendo su amigo.", valor: 2, explica: "Su no era al mensaje, no a ti: sigues siendo su amigo.", siguiente: "e2" },
                  { texto: "Te alejas tú también: si no quiere a Cristo, tampoco a ti.", valor: 0, explica: "Dice que no al mensaje, no a ti: la amistad sigue.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Pasan unas semanas. El equipo organiza una comida después del partido.",
                pregunta: "¿Qué haces con Alan?",
                opciones: [
                  { texto: "Lo invitas, como siempre, y sigues orando por él cada día.", valor: 2, explica: "Sigues siendo su amigo, lo invitas a las cosas de siempre y oras por él cada día por su nombre." },
                  { texto: "No lo invitas, pero sigues orando por él cada día en tu casa.", valor: 1, explica: "Orar es bueno, pero también sigues siendo su amigo y lo invitas a las cosas de siempre." },
                  { texto: "No lo invitas: ya dijo que no y no vale la pena seguir con él.", valor: 0, explica: "Ante un amigo que dice que no, sigues siendo su amigo y oras por él." },
                ],
              },
              {
                id: "e3",
                narra: "Meses después, Alan pasa por un momento difícil en su familia, y se acerca a ti.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo acompañas, y cuando hay una oportunidad, lo invitas otra vez, sin presión.", valor: 2, explica: "Tu vida sigue mostrando a Cristo, sobre todo en los momentos difíciles, y más adelante lo invitas otra vez, sin presión." },
                  { texto: "Lo acompañas en todo, pero ya nunca más le vuelves a hablar de Cristo ni lo invitas.", valor: 1, explica: "Acompañarlo es bueno, y cuando haya una oportunidad, lo invitas otra vez, sin presión." },
                  { texto: "Le recuerdas que te dijo que no, y que todo eso le pasa por no creer en Jesús.", valor: 0, explica: "Eso juzga y presiona; tu vida muestra a Cristo sobre todo en los momentos difíciles." },
                ],
              },
            ],
          },
          {
            apoyo: "Ante un amigo que dice que no, respeta, no lo toma como algo personal, sigue siendo su amigo, ora por él, vive su fe y lo vuelve a invitar más adelante",
            ref: "Juan 16:8",
            situacion: "Eres líder de jóvenes. Jimena, una chica nueva, vino tres veces al grupo y hoy te escribe: Ya no voy a ir; no creo en nada de eso.",
            escenas: [
              {
                id: "e1",
                narra: "Lees su mensaje y te duele, porque oraste mucho por ella.",
                pregunta: "¿Qué piensas?",
                opciones: [
                  { texto: "Que dijo que no al mensaje, no a ti, y que el Espíritu Santo es quien convence.", valor: 2, explica: "No somos nosotros los que cambiamos los corazones: el Espíritu Santo convence, y su no es al mensaje, no a ti." },
                  { texto: "Que no es nada personal, aunque ya no tiene caso seguir orando por ella.", valor: 1, explica: "No tomarlo como algo personal está bien, pero sigues orando por ella cada día por su nombre." },
                  { texto: "Que fallaste del todo, porque cambiar su corazón dependía solo de lo que tú le dijeras.", valor: 0, explica: "No somos nosotros los que cambiamos los corazones: el Espíritu Santo es el que convence." },
                ],
              },
              {
                id: "e2",
                narra: "Decides responderle.",
                pregunta: "¿Qué le escribes?",
                opciones: [
                  { texto: "Gracias por venir y escuchar; aquí sigo como tu amigo para lo que necesites.", valor: 2, explica: "Respetas: le agradeces que haya escuchado y no insistes ese día; la amistad sigue." },
                  { texto: "Está bien, pero piénsalo mejor y vuelve el viernes, que te estamos esperando.", valor: 1, explica: "Ese día no se insiste: más adelante, cuando haya una oportunidad, se la invita otra vez." },
                  { texto: "Si no vuelves, te vas a perder, y luego no digas que nadie te lo advirtió.", valor: 0, explica: "Eso presiona: se respeta y no se insiste ese día." },
                ],
              },
              {
                id: "e3",
                narra: "Meses después, el grupo prepara una noche de amigos.",
                pregunta: "¿Qué haces con Jimena?",
                opciones: [
                  { texto: "La invitas otra vez, sin presión, y sigues orando por ella.", valor: 2, explica: "Más adelante, cuando haya una oportunidad, se la invita otra vez, sin presión, y se sigue orando por ella." },
                  { texto: "Le mandas solo la invitación general del grupo, sin escribirle nada.", valor: 1, explica: "Invitarla está bien, pero como amigo, con un mensaje para ella y sin presión." },
                  { texto: "No la invitas: ya dijo que no y es mejor no molestarla nunca más.", valor: 0, explica: "Ante un amigo que dice que no, más adelante se lo vuelve a invitar, sin presión." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Pablo plantó y Apolos regó. ¿Quién dio el crecimiento? Toca la palabra que lo dice.",
            texto: "Yo planté, Apolos regó; pero el crecimiento lo ha dado [[Dios]]",
            apoyo: "Dios da el crecimiento aunque uno plante y otro riegue",
            ref: "1 Corintios 3:6",
            explica: "«Yo planté, Apolos regó; pero el crecimiento lo ha dado Dios». A veces uno siembra y otro cosecha.",
          },
          {
            consigna: "¿Qué pasará a su tiempo, si no desmayamos? Toca la palabra que lo dice.",
            texto: "No nos cansemos, pues, de hacer bien; porque a su tiempo [[segaremos]], si no desmayamos",
            apoyo: "El joven no se cansa de hacer bien, porque a su tiempo segará",
            ref: "Gálatas 6:9",
            explica: "«No nos cansemos, pues, de hacer bien; porque a su tiempo segaremos, si no desmayamos». Por eso el joven no se rinde.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la obra de Dios cuando evangelizamos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "No somos nosotros los que cambiamos los corazones.", verdad: true, explica: "Jesús dijo que el Espíritu Santo convencerá al mundo de pecado, de justicia y de juicio.", apoyo: "No somos nosotros los que cambiamos los corazones", ref: "Juan 16:8" },
              { texto: "Si un amigo no cree, es porque no supimos convencerlo con buenos argumentos.", verdad: false, explica: "No somos nosotros los que cambiamos los corazones: el Espíritu Santo es el que convence de pecado.", apoyo: "el Espíritu Santo es el que convence de pecado", ref: "Juan 16:8" },
              { texto: "A veces uno siembra y otro cosecha.", verdad: true, explica: "Pablo plantó, Apolos regó, pero el crecimiento lo dio Dios.", apoyo: "A veces uno siembra y otro cosecha", ref: "1 Corintios 3:6" },
            ],
          },
          {
            consigna: "Sobre perseverar en el evangelismo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Solo cuenta como fruto cuando un amigo toma una decisión.", verdad: false, explica: "Sembrar también es fruto: por eso se celebra cada conversación sobre la fe, no solo cada decisión.", apoyo: "Sembrar también es fruto" },
              { texto: "El líder celebra en el grupo cada conversación sobre la fe.", verdad: true, explica: "Así los jóvenes aprenden que sembrar también es fruto, y no se desaniman.", apoyo: "Celebra en el grupo cada conversación sobre la fe, no solo cada decisión" },
              { texto: "Si en un mes nadie cree, lo mejor es dejar de evangelizar.", verdad: false, explica: "No nos cansemos de hacer bien: a su tiempo segaremos, si no desmayamos.", apoyo: "Por eso no se rinde", ref: "Gálatas 6:9" },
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
            apoyo: "El joven no se cansa de hacer bien, porque a su tiempo segará",
            ref: "Gálatas 6:9",
            clave: {
              id: "pr-juventud-5-6-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el joven puede seguir evangelizando aunque sus amigos no crean enseguida? Usa 1 Corintios 3:6 o Gálatas 6:9.",
              ideas: [
                { id: "dios", peso: 50, texto: "Porque el crecimiento lo da Dios, y el Espíritu Santo es el que convence: no somos nosotros los que cambiamos los corazones.", formas: ["crecimiento", "(da|dio|dara) el crecimiento", "espiritu santo", "(el|quien|que) convence", "convencera al mundo", "cambia* (los|el) corazon*", "planto", "rego", "apolos", "obra de dios"] },
                { id: "segar", peso: 50, texto: "Porque a su tiempo segaremos, si no desmayamos; y sembrar también es fruto.", formas: ["(segaremos|segara|segaran|segar|segamos)", "a su tiempo", "desmay*", "no (nos|me|se) cans*", "sembrar (tambien|es)", "es fruto", "cosech*"] },
              ],
              errores: [
                { id: "nosotros", texto: "No somos nosotros los que cambiamos los corazones: el Espíritu Santo es el que convence.", formas: ["(vamos|podemos|puedo|voy|puede) a convencer*", "(nosotros|yo) (cambiamos|cambio) (los|el|su|sus) corazon*", "convencer* nosotros"], anula: "dios" },
                { id: "rendirse", texto: "No nos cansemos de hacer bien: a su tiempo segaremos.", formas: ["(dejar|dejo|deja|dejamos|dejen) de evangelizar", "(rendirse|rendirme|rendirnos|rindo|rinde)"], anula: "segar" },
              ],
              modelo: "Porque no somos nosotros los que cambiamos los corazones: uno planta, otro riega, pero el crecimiento lo da Dios. Por eso no nos cansamos de hacer bien, porque a su tiempo segaremos, si no desmayamos.",
            },
          },
          {
            apoyo: "Sembrar también es fruto",
            ref: "1 Corintios 3:6",
            clave: {
              id: "pr-juventud-5-6-a7-2",
              tipo: "corta",
              pregunta: "Un joven de tu grupo está desanimado porque nadie aceptó a Cristo este mes. ¿Qué le dices para que persevere?",
              ideas: [
                { id: "sembrar", peso: 50, texto: "Que sembrar también es fruto: cada conversación sobre la fe cuenta, no solo cada decisión.", formas: ["sembrar (tambien|es)", "es fruto", "(sembr*|siembr*)", "cada conversacion", "(no|ni) solo (cada|las) decision*", "semilla*"] },
                { id: "dios", peso: 50, texto: "Que el crecimiento lo da Dios y a su tiempo segaremos, si no desmayamos.", formas: ["crecimiento", "(da|dio|dara) el crecimiento", "espiritu santo", "(el|quien|que) convence", "a su tiempo", "(segaremos|segara|segaran|segar|segamos)", "desmay*", "no (nos|te|se) cans*", "cosech*"] },
              ],
              errores: [
                { id: "rendirse", texto: "No nos cansemos de hacer bien: a su tiempo segaremos.", formas: ["(dejar|deja|dejes|dejamos|dejen) de evangelizar", "(rendirse|rendirte|rendirnos|rindete)"], anula: "dios" },
              ],
              modelo: "Le digo que sembrar también es fruto: cada conversación sobre la fe cuenta, no solo cada decisión. Uno planta y otro riega, pero el crecimiento lo da Dios, y a su tiempo segaremos si no desmayamos.",
            },
          },
        ],
      },
    ],
  },
};
