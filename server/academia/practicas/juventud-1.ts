/**
 * Las prácticas de la materia `juventud-1` (especialidad «Juventud»): «Discipulado de jóvenes». Hechas solo con lo que
 * dice cada lección (server/academia/contenido/juventud-1.ts), con la guía de docs/academia-practicas.md.
 *
 * Las lecciones no marcan nada por confirmar. Los cuidados con los menores se practican solo como los dicen las notas de
 * las lecciones 2, 3 y 4 (a la vista de otros y con el conocimiento o el permiso de los padres, lugares visibles, un
 * mentor del mismo sexo, mensajes por un medio que los padres conocen, y la regla del grupo: lo que se cuenta queda en
 * el grupo salvo que alguien corra peligro, y entonces el líder lo dice a los responsables y busca ayuda de inmediato),
 * sin normas, plazos ni pasos de «Protección de menores» que estas lecciones no traen. En 2 Timoteo 2:2 se nombran las
 * cuatro generaciones con las palabras de la lección, sin preguntar quién puede enseñar. No se repiten el pasaje ni el
 * orden de las generaciones de 2 Timoteo 2:2 («Liderazgo II»), su mapa de ideas («Evangelismo personal avanzado»), los
 * pasajes de Filipenses 2:22 («El ministerio pastoral») y Colosenses 1:28 («Consejería pastoral») ni los de
 * «Disciplinas espirituales» (Nivel 2).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_JUVENTUD_1: PracticasMateria = {
  materia: "juventud-1",
  mision: {
    titulo: "Un ministerio juvenil que hace discípulos",
    intro:
      "Tu pastor te pidió que ayudes a renovar el ministerio de jóvenes de la iglesia, para que no se quede en entretener y forme discípulos. El equipo te va a preguntar por qué discipular a los jóvenes, cómo formó Jesús a los suyos con los ocho principios de Coleman, qué enseñan Pablo y Timoteo, cómo armar grupos pequeños y mentorías que cuiden a los menores, qué disciplinas sostienen la fe de un joven y cómo diseñar un camino en el que los jóvenes hagan otros discípulos. Repasa las seis lecciones para tener cada respuesta lista.",
    cierre:
      "Ya puedes ayudar a tu iglesia a formar discípulos entre sus jóvenes: acompañar de cerca a unos pocos, como Jesús; ser para ellos lo que Pablo fue para Timoteo; reunirlos en grupos pequeños y mentorías que los cuidan; ayudarlos a vivir las disciplinas de la fe, y llevarlos por un camino en el que cada uno ayude a otro a seguir a Jesús. «Ninguno tenga en poco tu juventud, sino sé ejemplo de los creyentes en palabra, conducta, amor, espíritu, fe y pureza».",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Por qué discipular a los jóvenes
    "juventud-1-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le pide el sabio al joven en Eclesiastés 12:1?", reverso: "Que se acuerde de su Creador en los días de su juventud, antes que vengan los días malos.", apoyo: "El sabio le habla al joven: «Acuérdate de tu Creador en los días de tu juventud, antes que vengan los días malos»" },
              { frente: "¿Es la juventud una sala de espera?", reverso: "No: es el mejor tiempo para poner a Dios en el centro.", apoyo: "La juventud no es una sala de espera: es el mejor tiempo para poner a Dios en el centro" },
              { frente: "Según Lamentaciones 3:27, ¿qué le es bueno al hombre?", reverso: "Llevar el yugo desde su juventud: lo que se aprende joven, se lleva toda la vida.", apoyo: "Y otro texto lo confirma: «Bueno le es al hombre llevar el yugo desde su juventud»" },
              { frente: "¿Qué decide un joven en pocos años?", reverso: "Qué va a creer, con quién se va a casar, a qué se va a dedicar y qué lugar tendrá Dios.", apoyo: "En pocos años, un joven decide qué va a creer, con quién se va a casar, a qué se va a dedicar y qué lugar tendrá Dios en su vida" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué le pidió Pablo a Timoteo, un líder joven?", reverso: "Que nadie tuviera en poco su juventud y que fuera ejemplo de los creyentes.", apoyo: "Pablo le pidió a Timoteo que nadie tuviera en poco su juventud y que fuera ejemplo" },
              { frente: "¿Son los jóvenes solo el futuro de la iglesia?", reverso: "No: son parte de la iglesia de hoy.", apoyo: "Los jóvenes no son solo el futuro de la iglesia: son parte de la iglesia de hoy" },
              { frente: "¿Qué le respondió Dios a Jeremías cuando dijo que era muy joven?", reverso: "«No digas: Soy un niño; porque a todo lo que te envíe irás tú».", apoyo: "Cuando Jeremías dijo que era muy joven para hablar, Dios le respondió: «No digas: Soy un niño; porque a todo lo que te envíe irás tú»" },
              { frente: "¿Con qué no puede conformarse la iglesia con sus jóvenes?", reverso: "Con entretenerlos: necesita formar discípulos.", apoyo: "Por eso la iglesia no puede conformarse con entretener a sus jóvenes: necesita formar discípulos" },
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
            consigna: "Pablo le escribió a Timoteo, un líder joven. ¿En qué debía ser ejemplo de los creyentes? Toca las seis palabras.",
            texto: "sé ejemplo de los creyentes en [[palabra]], [[conducta]], [[amor]], [[espíritu]], [[fe]] y [[pureza]]",
            apoyo: "Los jóvenes no son solo el futuro de la iglesia: son parte de la iglesia de hoy, y pueden ser ejemplo",
            ref: "1 Timoteo 4:12",
            explica: "Pablo le pidió a Timoteo: «sé ejemplo de los creyentes en palabra, conducta, amor, espíritu, fe y pureza». Los jóvenes son parte de la iglesia de hoy, y pueden ser ejemplo.",
          },
          {
            consigna: "El sabio le habla al joven. ¿Cuándo debe acordarse de su Creador? Toca las palabras que lo dicen.",
            texto: "Acuérdate de tu Creador [[en los días de tu juventud]], antes que vengan los días malos",
            apoyo: "La juventud no es una sala de espera: es el mejor tiempo para poner a Dios en el centro",
            ref: "Eclesiastés 12:1",
            explica: "El sabio le pide al joven que se acuerde de su Creador en los días de su juventud, antes que vengan los días malos: la juventud es el mejor tiempo para poner a Dios en el centro.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un ministerio juvenil que solo entretiene o uno que forma discípulos? Lleva cada frase a su grupo.",
            grupos: ["Solo entretiene", "Forma discípulos"],
            frases: [
              { texto: "Llena el salón con juegos y música, y nada más", grupo: 0 },
              { texto: "Mide el éxito solo por cuántos vinieron", grupo: 0 },
              { texto: "Depende de un líder que hace todo", grupo: 0 },
              { texto: "Pierde a los jóvenes cuando terminan la escuela", grupo: 0 },
              { texto: "Se divierte, pero lleva a cada joven a seguir a Jesús", grupo: 1 },
              { texto: "Mide también cuántos oran, leen la Biblia y sirven", grupo: 1 },
              { texto: "Tiene líderes que acompañan a pocos jóvenes de cerca", grupo: 1 },
              { texto: "Prepara a los jóvenes para seguir a Cristo al irse de casa", grupo: 1 },
            ],
            apoyo: "El que entretiene mide el éxito por cuántos vinieron",
            explica: "El que entretiene llena el salón, mide el éxito por cuántos vinieron, depende de un líder que hace todo y pierde a los jóvenes al terminar la escuela. El que forma discípulos también se divierte, pero lleva a cada joven a seguir a Jesús, con líderes que acompañan de cerca.",
          },
          {
            consigna: "En cada ejemplo, ¿el ministerio juvenil solo entretiene o forma discípulos? Lleva cada frase a su grupo.",
            grupos: ["Solo entretiene", "Forma discípulos"],
            frases: [
              { texto: "El líder cuenta cuántos llegaron el viernes, y con eso le basta", grupo: 0 },
              { texto: "Un solo líder predica, canta y dirige los juegos cada semana", grupo: 0 },
              { texto: "Los que terminan la escuela dejan de venir, y nadie los busca", grupo: 0 },
              { texto: "Después del juego, cada joven aprende a seguir a Jesús", grupo: 1 },
              { texto: "Cada líder acompaña de cerca a tres o cuatro jóvenes", grupo: 1 },
              { texto: "Se pregunta cuántos jóvenes oran y leen la Biblia en la semana", grupo: 1 },
              { texto: "Se prepara a los que se van de casa para seguir a Cristo", grupo: 1 },
            ],
            apoyo: "El que forma discípulos tiene líderes que acompañan a pocos jóvenes de cerca",
            explica: "Contar solo a los que llegaron, depender de un líder que hace todo y perder a los que terminan la escuela es entretener. Formar discípulos es llevar a cada joven a seguir a Jesús, con líderes que acompañan de cerca a pocos, y prepararlos para cuando se van de la casa.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Son para ver con honestidad si el ministerio está formando discípulos, y orar juntos por lo que hay que cambiar",
            situacion: "Eres el nuevo líder de jóvenes de tu iglesia. Cada viernes llegan unos cuarenta jóvenes, y el pastor te pide que mires con honestidad si el ministerio está formando discípulos.",
            escenas: [
              {
                id: "e1",
                narra: "Empiezas por contar.",
                pregunta: "¿Qué cuentas?",
                opciones: [
                  { texto: "Cuántos vienen y cuántos leen la Biblia por su cuenta en la semana.", valor: 2, explica: "Es el paso 1, contar: cuántos jóvenes vienen, y cuántos de ellos leen la Biblia por su cuenta durante la semana.", siguiente: "e2" },
                  { texto: "Solo cuántos llegan cada viernes, para mostrar que el salón se llena.", valor: 0, explica: "El que entretiene mide el éxito por cuántos vinieron; el que forma discípulos lo mide también por cuántos oran, leen la Biblia y sirven.", siguiente: "e1b" },
                  { texto: "Cuántos vienen, y además cuántos se quedan a los juegos del final.", valor: 1, explica: "Contar a los que vienen está bien, pero también se cuenta cuántos leen la Biblia por su cuenta durante la semana.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "El pastor te pregunta: De esos cuarenta, ¿cuántos leen la Biblia durante la semana?",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Cuentas de nuevo quiénes leen la Biblia por su cuenta.", valor: 2, explica: "Así se cuenta en el paso 1: cuántos vienen, y cuántos de ellos leen la Biblia por su cuenta durante la semana.", siguiente: "e2" },
                  { texto: "Le dices que eso no importa mientras el salón siga lleno.", valor: 0, explica: "El que forma discípulos mide el éxito también por cuántos oran, leen la Biblia y sirven.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ahora quieres saber cómo está acompañado cada joven.",
                pregunta: "¿Qué preguntas?",
                opciones: [
                  { texto: "Si cada joven tiene un líder que lo conoce y ora por él.", valor: 2, explica: "Es el paso 2, preguntar: ¿cada joven tiene un adulto o un líder que lo conoce por su nombre y ora por él?" },
                  { texto: "Si cada joven trae a un amigo nuevo, para llenar más el salón.", valor: 0, explica: "Llenar el salón no basta: el que forma discípulos tiene líderes que acompañan a pocos jóvenes de cerca." },
                  { texto: "Si hay un líder para todo el grupo que lleve la lista de todos.", valor: 1, explica: "Llevar la lista ayuda, pero la pregunta es si cada joven tiene un adulto o un líder que lo conoce por su nombre y ora por él." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, el equipo ve que muchos de los que terminaron la escuela ya no vienen, y un líder dice: Es culpa nuestra.",
                pregunta: "¿Cómo cierras la reunión del equipo?",
                opciones: [
                  { texto: "Oran juntos sin culpar a nadie y eligen un cambio concreto.", valor: 2, explica: "Las respuestas no son para culpar a nadie: son para ver con honestidad si el ministerio forma discípulos y orar juntos por lo que hay que cambiar. Después se elige un cambio concreto para empezar." },
                  { texto: "Buscan quién tuvo la culpa, para que no vuelva a pasar nunca más.", valor: 0, explica: "Las respuestas a estas preguntas no son para culpar a nadie." },
                  { texto: "Oran juntos, pero dejan el cambio para pensarlo el año que viene.", valor: 1, explica: "Orar juntos está bien, pero el paso 5 es decidir: elegir un cambio concreto para empezar." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 5, decidir: elegir un cambio concreto para empezar, como formar grupos pequeños con un líder cada uno",
            situacion: "Eres parte del equipo de jóvenes de una iglesia pequeña. El salón se llena los sábados con juegos y música, y el equipo quiere saber si el ministerio forma discípulos.",
            escenas: [
              {
                id: "e1",
                narra: "Una líder propone: Midamos el éxito por la asistencia; si vienen muchos, vamos bien.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que también miremos cuántos oran, leen la Biblia y sirven.", valor: 2, explica: "El que forma discípulos mide el éxito también por cuántos oran, leen la Biblia y sirven.", siguiente: "e2" },
                  { texto: "Que tiene razón: un salón lleno es la mejor señal de un buen ministerio.", valor: 0, explica: "El que entretiene mide el éxito por cuántos vinieron.", siguiente: "e1b" },
                  { texto: "Que contemos a los que vienen, y también a los que traen un amigo.", valor: 1, explica: "Invitar amigos es bueno, pero el que forma discípulos mide también cuántos oran, leen la Biblia y sirven.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes, la asistencia sigue alta, pero casi nadie lee la Biblia durante la semana.",
                pregunta: "¿Qué propones ahora?",
                opciones: [
                  { texto: "Mirar también cuántos leen la Biblia, oran y sirven.", valor: 2, explica: "El que forma discípulos mide el éxito también por cuántos oran, leen la Biblia y sirven.", siguiente: "e2" },
                  { texto: "Seguir igual, porque la asistencia sigue siendo muy buena.", valor: 0, explica: "Medir el éxito solo por cuántos vinieron es lo que hace el ministerio que entretiene.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Al mirar el servicio, ven que un solo líder hace todo: predica, canta y dirige los juegos.",
                pregunta: "¿Qué cambio buscan?",
                opciones: [
                  { texto: "Tener líderes que acompañen a pocos jóvenes de cerca.", valor: 2, explica: "El que entretiene depende de un líder que hace todo. El que forma discípulos tiene líderes que acompañan a pocos jóvenes de cerca." },
                  { texto: "Que ese líder trabaje más horas, para que pueda con todo.", valor: 0, explica: "Depender de un líder que hace todo es lo que hace el ministerio que entretiene." },
                  { texto: "Que algunos jóvenes ayuden con el sonido, y nada más que eso.", valor: 1, explica: "Que los jóvenes sirvan en algo es bueno, pero el cambio de fondo es tener líderes que acompañen a pocos jóvenes de cerca." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, tienen que decidir por dónde empezar.",
                pregunta: "¿Qué deciden?",
                opciones: [
                  { texto: "Un cambio concreto: formar grupos pequeños con un líder cada uno.", valor: 2, explica: "Es el paso 5, decidir: elegir un cambio concreto para empezar, como formar grupos pequeños con un líder cada uno." },
                  { texto: "Dejar de hacer juegos y música, porque eso es entretener.", valor: 0, explica: "El que forma discípulos también se divierte, pero lleva a cada joven a seguir a Jesús." },
                  { texto: "Cambiarlo todo a la vez el mismo mes, sin elegir por dónde empezar.", valor: 0, explica: "El paso 5 es decidir: elegir un cambio concreto para empezar." },
                ],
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
            consigna: "¿Qué quiere decir cada rasgo de un discípulo? Une cada uno con lo que le corresponde.",
            pares: [
              ["Es un aprendiz", "Está con Jesús y aprende de él"],
              ["Sigue a Jesús", "Obedece lo que él manda, aunque cueste"],
              ["Se va pareciendo a Jesús", "Su carácter cambia con el tiempo"],
              ["Hace otros discípulos", "Lo que recibe, lo pasa a otros"],
            ],
            apoyo: "Un discípulo es un aprendiz: alguien que está con Jesús y aprende de él",
            explica: "Un discípulo es un aprendiz que está con Jesús y aprende de él; lo sigue y obedece aunque cueste; se va pareciendo a él, porque su carácter cambia con el tiempo; y hace otros discípulos: lo que recibe, lo pasa a otros.",
          },
          {
            consigna: "¿Qué rasgo de un discípulo muestra cada joven? Une cada rasgo con su ejemplo.",
            pares: [
              ["Es un aprendiz", "Andrés pasa tiempo con Jesús y aprende de él"],
              ["Sigue a Jesús", "Sofía obedece a Jesús, aunque le cueste con sus amigos"],
              ["Se va pareciendo a Jesús", "Con los años, el carácter de Pedro ha cambiado"],
              ["Hace otros discípulos", "Lucía le pasa a una joven menor lo que ella recibió"],
            ],
            apoyo: "Hace otros discípulos: lo que recibe, lo pasa a otros",
            explica: "Estar con Jesús y aprender de él es ser aprendiz; obedecerlo aunque cueste es seguirlo; un carácter que cambia con el tiempo se va pareciendo a Jesús; y pasar a otros lo que uno recibió es hacer otros discípulos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa qué es un discípulo de Jesús.",
            texto: "Un discípulo es un [[aprendiz]] que está con Jesús, [[obedece]] lo que él manda aunque cueste y deja que su [[carácter]] cambie con el tiempo.",
            distractores: ["visitante", "olvida", "aspecto"],
            errores: {
              visitante: "Un discípulo no es un visitante: es un aprendiz que está con Jesús y aprende de él.",
              olvida: "El discípulo sigue a Jesús: obedece lo que él manda, aunque cueste.",
              aspecto: "Lo que cambia con el tiempo es su carácter: se va pareciendo a Jesús.",
            },
            apoyo: "Se va pareciendo a Jesús: su carácter cambia con el tiempo",
            explica: "Un discípulo es un aprendiz que está con Jesús y aprende de él; lo sigue y obedece lo que él manda, aunque cueste; y se va pareciendo a él: su carácter cambia con el tiempo.",
          },
          {
            consigna: "Completa a qué lleva un ministerio juvenil que forma discípulos.",
            texto: "Un ministerio que forma discípulos lleva a cada joven a estar con Jesús, [[seguirlo]], parecerse a él y hacer otros discípulos, con [[líderes]] que acompañan de [[cerca]].",
            distractores: ["olvidarlo", "juegos", "lejos"],
            errores: {
              olvidarlo: "El discípulo sigue a Jesús: obedece lo que él manda, aunque cueste.",
              juegos: "Los que acompañan de cerca son líderes, no los juegos ni la música.",
              lejos: "El ministerio que forma discípulos tiene líderes que acompañan a pocos jóvenes de cerca.",
            },
            apoyo: "Un ministerio juvenil que forma discípulos no se queda en entretener: lleva a cada joven a estar con Jesús, seguirlo, parecerse a él y hacer otros discípulos, con líderes que acompañan de cerca",
            explica: "Un ministerio juvenil que forma discípulos no se queda en entretener: lleva a cada joven a estar con Jesús, seguirlo, parecerse a él y hacer otros discípulos, con líderes que acompañan de cerca.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La juventud no es una sala de espera: es el mejor tiempo para poner a Dios en el centro",
            ref: "Eclesiastés 12:1",
            clave: {
              id: "pr-juventud-1-1-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué la juventud es un tiempo decisivo para seguir a Cristo?",
              ideas: [
                { id: "decide", peso: 40, texto: "Porque en pocos años un joven decide qué va a creer, con quién se va a casar, a qué se va a dedicar y qué lugar tendrá Dios en su vida.", formas: ["(decide|deciden|decidir|decidira|decidimos|decisiones|decision)", "va a creer", "se va a casar", "(casarse|casara|casar|casamos)", "se va a dedicar", "(dedicarse|dedicara|dedicar)", "que lugar tendra", "lugar (de|para) dios", "(profesion|carrera|matrimonio)"] },
                { id: "centro", peso: 30, texto: "Es el mejor tiempo para acordarse del Creador y poner a Dios en el centro: no es una sala de espera.", formas: ["mejor tiempo", "mejor momento", "mejor etapa", "(acuerd*|acord*) (de|del) (su|tu|el|nuestro) creador", "(acuerd*|acord*) creador", "dios en el centro", "(poner|pone|pongan|poniendo|ponga|ponemos) a dios", "no es (una|la) sala de espera"] },
                { id: "yugo", peso: 30, texto: "Lo que se aprende joven se lleva toda la vida: es bueno llevar el yugo desde la juventud.", formas: ["toda la vida", "(lleva|llevar|llevan|llevamos|llevara) (el|su) yugo", "yugo", "se aprende joven", "aprende* de joven*", "aprende* desde joven*", "aprende* en la juventud"] },
              ],
              modelo: "Porque en pocos años un joven decide qué va a creer, con quién se va a casar y qué lugar tendrá Dios. La juventud es el mejor tiempo para poner a Dios en el centro, y lo que se aprende joven se lleva toda la vida.",
            },
          },
          {
            apoyo: "Los jóvenes no son solo el futuro de la iglesia: son parte de la iglesia de hoy",
            ref: "1 Timoteo 4:12",
            clave: {
              id: "pr-juventud-1-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que los jóvenes son la iglesia de mañana y que ya servirán cuando crezcan. ¿Qué le respondes con la Biblia?",
              ideas: [
                { id: "hoy", peso: 50, texto: "Que los jóvenes no son solo el futuro: son parte de la iglesia de hoy y pueden ser ejemplo, como Timoteo.", formas: ["iglesia de hoy", "parte de la iglesia", "(son|somos|forman|formamos) parte", "desde (ya|ahora|hoy)", "ahora mismo", "(ser|sean|son|seamos|sea|fuera|fueran|fuese) ejemplo", "ejemplo de los creyentes", "tenga en poco", "en poco (tu|su) juventud", "(su|el) presente"] },
                { id: "llama", peso: 50, texto: "Que Dios llama a los jóvenes y los acompaña, como a Jeremías, y pide acordarse del Creador en la juventud.", formas: ["jeremias", "llam* a (los|las) jovenes", "llam* jovenes", "(los|nos|les) (llama|llamo|acompana|envia)", "soy un nino", "(era|es|eres) un nino", "a todo lo que te envie", "contigo estoy", "(acuerd*|acord*) (de|del) (su|tu|el|nuestro) creador", "(acuerd*|acord*) creador"] },
              ],
              errores: [
                { id: "manana", texto: "Los jóvenes no son solo el futuro de la iglesia: son parte de la iglesia de hoy.", formas: ["tiene razon", "(son|somos) solo el futuro", "solo (son|somos) el futuro", "(son|somos) la iglesia de manana"], anula: "hoy" },
              ],
              modelo: "Le respondo que los jóvenes no son solo el futuro: son parte de la iglesia de hoy y pueden ser ejemplo, como Timoteo. Además, Dios llama a los jóvenes y los acompaña, como a Jeremías, aunque él decía que era un niño.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Jesús, el que formó discípulos
    "juventud-1-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hizo Jesús antes de elegir a los doce?", reverso: "Fue al monte a orar y pasó la noche orando a Dios.", apoyo: "Antes de elegir a los doce, Jesús «fue al monte a orar, y pasó la noche orando a Dios»" },
              { frente: "Según Marcos 3:14, ¿para qué estableció Jesús a los doce?", reverso: "Para que estuvieran con él, y para enviarlos a predicar.", apoyo: "Marcos dice para qué los eligió: «Y estableció a doce, para que estuviesen con él, y para enviarlos a predicar»" },
              { frente: "¿Con quiénes pasó Jesús la mayor parte de su ministerio?", reverso: "Con unos pocos hombres: ese fue su plan para alcanzar al mundo.", apoyo: "Sin embargo, pasó la mayor parte de su ministerio con unos pocos hombres" },
              { frente: "¿A qué llamó Jesús a sus discípulos, además de creer?", reverso: "A seguirlo y a ser transformados.", apoyo: "Jesús no solo los llamó a creer, sino a seguirlo y a ser transformados" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué promesa tenía la invitación de Jesús en Mateo 4:19?", reverso: "«os haré pescadores de hombres».", apoyo: "La invitación tenía una promesa: «Venid en pos de mí, y os haré pescadores de hombres»" },
              { frente: "Según Juan 15:15, ¿cómo llamó Jesús a sus discípulos?", reverso: "Amigos: les dio a conocer todo lo que oyó de su Padre.", apoyo: "Y la relación se volvió amistad: «os he llamado amigos, porque todas las cosas que oí de mi Padre, os las he dado a conocer»" },
              { frente: "¿Es el discipulado una clase fría?", reverso: "No: es una relación.", apoyo: "El discipulado no es una clase fría: es una relación" },
              { frente: "¿Qué va primero: ser enviados o estar con Jesús?", reverso: "Primero estar con él; después ser enviados.", apoyo: "Primero estar con él; después ser enviados" },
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
            consigna: "Marcos dice para qué estableció Jesús a los doce. ¿Qué era lo primero? Toca las palabras que lo dicen.",
            texto: "Y estableció a doce, para que [[estuviesen con él]], y para enviarlos a predicar",
            apoyo: "Primero estar con él; después ser enviados",
            ref: "Marcos 3:14",
            explica: "Jesús estableció a doce «para que estuviesen con él, y para enviarlos a predicar»: primero estar con él; después ser enviados.",
          },
          {
            consigna: "Antes de elegir a los doce, ¿adónde fue Jesús a orar, y cuánto tiempo oró? Toca las dos palabras.",
            texto: "fue al [[monte]] a orar, y pasó la [[noche]] orando a Dios",
            apoyo: "Elegir a quiénes acompañar de cerca empieza con oración",
            ref: "Lucas 6:12-13",
            explica: "Antes de elegir a los doce, Jesús «fue al monte a orar, y pasó la noche orando a Dios»: elegir a quiénes acompañar de cerca empieza con oración.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo eligió y formó Jesús a los doce.",
            texto: "Jesús oró toda la [[noche]] antes de elegir a los doce, y los estableció para que estuvieran con él y para [[enviarlos]]; los llamó a seguirlo y los trató como [[amigos]].",
            distractores: ["semana", "dejarlos", "extraños"],
            errores: {
              semana: "Jesús pasó la noche orando a Dios antes de elegir a los doce.",
              dejarlos: "Los estableció para que estuvieran con él y para enviarlos a predicar.",
              "extraños": "La relación se volvió amistad: Jesús los llamó amigos.",
            },
            apoyo: "Jesús oró toda la noche antes de elegir a los doce, y los estableció para que estuvieran con él y para enviarlos; los llamó a seguirlo y los trató como amigos",
            ref: "Marcos 3:13-14",
            explica: "Jesús oró toda la noche antes de elegir a los doce; los estableció para que estuvieran con él y para enviarlos a predicar; los llamó a seguirlo y los trató como amigos.",
          },
          {
            consigna: "Completa con quiénes pasó Jesús la mayor parte de su ministerio y para qué.",
            texto: "Jesús pasó la mayor parte de su ministerio con unos [[pocos]] hombres: ese fue su [[plan]] para alcanzar al [[mundo]].",
            distractores: ["cien", "error", "templo"],
            errores: {
              cien: "Jesús pasó la mayor parte de su ministerio con unos pocos hombres.",
              error: "Pasar su tiempo con unos pocos fue el plan de Jesús, no un error.",
              templo: "Con unos pocos hombres, Jesús tenía un plan para alcanzar al mundo.",
            },
            apoyo: "Sin embargo, pasó la mayor parte de su ministerio con unos pocos hombres. Ese fue su plan para alcanzar al mundo",
            explica: "Jesús pudo haber dedicado su tiempo solo a las multitudes, pero pasó la mayor parte de su ministerio con unos pocos hombres: ese fue su plan para alcanzar al mundo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "¿Qué quiere decir cada principio de Coleman? Une cada uno con lo que hizo Jesús.",
            pares: [
              ["Selección", "Eligió a unos pocos para acompañarlos de cerca"],
              ["Asociación", "Pasó tiempo con ellos: estaban con él"],
              ["Consagración", "Les pidió obediencia"],
              ["Impartición", "Se dio a sí mismo y les dio su Espíritu"],
            ],
            apoyo: "Robert E. Coleman estudió en los evangelios cómo formó Jesús a sus discípulos, y lo resumió en ocho principios",
            explica: "Selección: Jesús eligió a unos pocos para acompañarlos de cerca; asociación: pasó tiempo con ellos; consagración: les pidió obediencia; impartición: se dio a sí mismo y les dio su Espíritu.",
          },
          {
            consigna: "¿Qué quiere decir cada principio de Coleman? Une cada uno con lo que hizo Jesús.",
            pares: [
              ["Demostración", "Les mostró cómo vivir, orar y servir"],
              ["Delegación", "Les dio tareas y los envió"],
              ["Supervisión", "Los escuchó al volver y los corrigió"],
              ["Reproducción", "Esperó que hicieran otros discípulos"],
            ],
            apoyo: "Robert E. Coleman resumió su método en ocho principios: selección, asociación, consagración, impartición, demostración, delegación, supervisión y reproducción",
            explica: "Demostración: Jesús les mostró cómo vivir, orar y servir; delegación: les dio tareas y los envió; supervisión: los escuchó al volver y los corrigió; reproducción: esperó que hicieran otros discípulos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre los principios de Coleman tiene un error. Tócala.",
            frases: [
              "Selección: Jesús eligió a unos pocos para acompañarlos de cerca.",
              "Consagración: Jesús les dio tareas y los envió.",
              "Demostración: les mostró cómo vivir, orar y servir.",
              "Reproducción: esperó que hicieran otros discípulos.",
            ],
            malo: 1,
            correccion: "Consagración: Jesús les pidió obediencia. Darles tareas y enviarlos es la delegación.",
            apoyo: "Consagración: les pidió obediencia",
            explica: "En la consagración, Jesús les pidió obediencia; en la delegación, les dio tareas y los envió.",
          },
          {
            consigna: "Una de estas frases sobre el método de Jesús tiene un error. Tócala.",
            frases: [
              "Asociación: Jesús pasó tiempo con ellos; estaban con él.",
              "Impartición: se dio a sí mismo y les dio su Espíritu.",
              "Supervisión: los dejó solos y nunca les preguntó cómo les fue.",
              "Delegación: les dio tareas y los envió.",
            ],
            malo: 2,
            correccion: "Supervisión: Jesús los escuchó al volver y los corrigió.",
            apoyo: "Supervisión: los escuchó al volver y los corrigió",
            explica: "En la supervisión, Jesús escuchó a sus discípulos al volver y los corrigió: no los dejó solos después de enviarlos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El líder juvenil los aplica acompañando de cerca a pocos jóvenes, que con el tiempo acompañan a otros",
            ref: "Marcos 3:14",
            titulo: "Tres jóvenes para este año",
            relato: [
              "Eres líder de jóvenes y quieres formar discípulos como lo hizo Jesús. En tu grupo hay treinta jóvenes, y sabes que no puedes acompañar a todos de cerca.",
              "Varios muestran hambre de Dios. Casi todos son menores de edad.",
              "Decides aplicar este año los ocho principios de Coleman.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo eliges a quiénes acompañar de cerca?",
                opciones: [
                  { texto: "Oro un mes y elijo a tres con hambre de Dios, de mi mismo sexo.", bien: true, explica: "Es la selección: elegir a quiénes acompañar de cerca empieza con oración, como Jesús, que pasó la noche orando antes de elegir a los doce." },
                  { texto: "Elijo a los más populares del grupo, para que los demás los imiten.", explica: "La selección empieza con oración, y en el ejemplo de la lección se elige a jóvenes con hambre de Dios." },
                  { texto: "Trato de acompañar de cerca a los treinta jóvenes a la vez, sin elegir.", explica: "Jesús eligió a unos pocos para acompañarlos de cerca: pasó la mayor parte de su ministerio con unos pocos hombres." },
                ],
                apoyo: "Selección: un líder ora un mes y elige a tres jóvenes con hambre de Dios, del mismo sexo que él",
                explica: "En la selección, el líder ora y elige a unos pocos para acompañarlos de cerca, como hizo Jesús.",
              },
              {
                tipo: "situacion",
                pregunta: "Los tres son menores de edad. ¿Cómo los acompañas?",
                opciones: [
                  { texto: "A la vista de otros y con el conocimiento de sus padres.", bien: true, explica: "Los jóvenes menores de edad se acompañan siempre a la vista de otros y con el conocimiento de sus padres." },
                  { texto: "A solas en mi carro, para que tengan confianza y hablen con libertad.", explica: "Los menores de edad se acompañan siempre a la vista de otros y con el conocimiento de sus padres." },
                  { texto: "Sin decirles nada a sus padres, para que no se metan en lo del grupo.", explica: "Los menores de edad se acompañan siempre con el conocimiento de sus padres." },
                ],
                apoyo: "Los jóvenes menores de edad se acompañan siempre a la vista de otros y con el conocimiento de sus padres",
                explica: "Así se cuida a los menores, como se estudia en la materia Protección de menores de la especialidad Niñez.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya se reúnen cada semana. ¿Qué más haces para la asociación?",
                opciones: [
                  { texto: "Compartimos la vida: un partido, una comida o un servicio juntos.", bien: true, explica: "Asociación: se reúne con ellos cada semana y, además, comparten la vida: un partido, una comida, un servicio." },
                  { texto: "Nada más: con la reunión de cada semana, la asociación ya está cumplida.", explica: "En la asociación, además de reunirse cada semana, el líder comparte la vida con ellos." },
                  { texto: "Les mando por mensaje una tarea larga, así no tengo que verlos tan seguido.", explica: "Asociación es pasar tiempo con ellos: los discípulos estaban con Jesús." },
                ],
                apoyo: "Asociación: se reúne con ellos cada semana y, además, comparten la vida: un partido, una comida, un servicio",
                explica: "Como Jesús, que pasó tiempo con los suyos, el líder comparte la vida con los jóvenes, no solo la reunión.",
              },
              {
                tipo: "situacion",
                pregunta: "Uno de ellos dirigió la oración en la reunión de jóvenes. ¿Qué haces después?",
                opciones: [
                  { texto: "Conversamos sobre cómo le fue y qué puede mejorar.", bien: true, explica: "Es la supervisión: después conversan sobre cómo les fue y qué pueden mejorar, como Jesús, que escuchó a los suyos al volver y los corrigió." },
                  { texto: "No le digo nada, para que no se sienta evaluado por mí.", explica: "En la supervisión, Jesús escuchó a los suyos al volver y los corrigió." },
                  { texto: "Le quito la tarea, porque yo lo haría mucho mejor que él.", explica: "En la delegación, Jesús les dio tareas y los envió; después, en la supervisión, los ayudó a mejorar." },
                ],
                apoyo: "Supervisión: después conversan sobre cómo les fue y qué pueden mejorar",
                explica: "Después de la delegación viene la supervisión: conversar sobre cómo les fue y qué pueden mejorar.",
              },
              {
                tipo: "explica",
                apoyo: "Reproducción: al año, cada uno empieza a acompañar a un joven menor que él",
                clave: {
                  id: "pr-juventud-1-2-a6-1",
                  tipo: "corta",
                  pregunta: "Al terminar el año, ¿qué esperas de estos tres jóvenes, y cuál de los principios de Coleman es ese?",
                  ideas: [
                    { id: "acompanar", peso: 60, texto: "Que cada uno empiece a acompañar a un joven menor que él: que hagan otros discípulos.", formas: ["acompan* joven*", "acompan* menor*", "acompan* (otro|otros|otra|otras|alguien)", "joven* menor*", "menor* que (el|ellos|ella)", "otros discipulos", "(hagan|hacer|formen|formar|haga|forme) discipulos", "(discipulen|discipular|formen|formar|ensenen|ensenar) (a|otros|otro)"] },
                    { id: "reproduccion", peso: 40, texto: "Ese principio es la reproducción: Jesús esperó que sus discípulos hicieran otros discípulos.", formas: ["reproduc*", "multiplic*"] },
                  ],
                  modelo: "Espero que al año cada uno empiece a acompañar a un joven menor que él, como Jesús, que esperó que los suyos hicieran otros discípulos. Ese principio de Coleman es la reproducción.",
                },
              },
            ],
          },
          {
            apoyo: "Delegación: les pide que dirijan la oración o un juego en la reunión de jóvenes",
            ref: "Lucas 6:12-13",
            titulo: "Un grupo de tres jóvenes",
            relato: [
              "Eres líder de jóvenes. Después de orar un mes, elegiste a tres jóvenes con hambre de Dios, del mismo sexo que tú, para acompañarlos de cerca este año.",
              "Ya se reúnen cada semana, a la vista de otros y con el conocimiento de sus padres. Quieres que crezcan como discípulos, y no solo que asistan.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué compromiso les pides al empezar?",
                opciones: [
                  { texto: "Uno sencillo: leer la Biblia cada día y llegar a la reunión.", bien: true, explica: "Es la consagración: les pide un compromiso sencillo: leer la Biblia cada día y llegar a la reunión." },
                  { texto: "Ninguno: así nadie se siente presionado a obedecer en el grupo.", explica: "En la consagración, Jesús les pidió obediencia." },
                  { texto: "Que lean la Biblia entera en un mes, o si no, que dejen el grupo.", explica: "El compromiso del ejemplo es sencillo: leer la Biblia cada día y llegar a la reunión." },
                ],
                apoyo: "Consagración: les pide un compromiso sencillo: leer la Biblia cada día y llegar a la reunión",
                explica: "Como Jesús, que les pidió obediencia a los suyos, el líder les pide un compromiso sencillo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo pones en práctica la impartición?",
                opciones: [
                  { texto: "Les cuento mi testimonio, también mis luchas, y oro por cada uno.", bien: true, explica: "Impartición: les cuenta su testimonio, también sus luchas, y ora por cada uno por su nombre." },
                  { texto: "Les hablo solo de mis éxitos, para que me vean como un modelo perfecto.", explica: "En la impartición, el líder les cuenta su testimonio, también sus luchas." },
                  { texto: "Les doy un libro de estudio y dejo que cada uno lo lea solo en su casa.", explica: "Como Jesús, que se dio a sí mismo, el líder se da: cuenta su testimonio y ora por cada uno por su nombre." },
                ],
                apoyo: "Impartición: les cuenta su testimonio, también sus luchas, y ora por cada uno por su nombre",
                explica: "Jesús se dio a sí mismo; así también el líder: cuenta su testimonio, también sus luchas, y ora por cada uno por su nombre.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo les muestras a vivir lo que les enseñas?",
                opciones: [
                  { texto: "Los llevo conmigo cuando visito a un enfermo o hablo de Jesús.", bien: true, explica: "Demostración: los lleva con él cuando visita a un enfermo o habla de Jesús con un amigo." },
                  { texto: "Les explico en la reunión cómo se visita a un enfermo, y nada más.", explica: "En la demostración, Jesús les mostró cómo vivir, orar y servir: el líder los lleva con él." },
                  { texto: "Les pido que visiten solos a un enfermo, sin haberme visto hacerlo.", explica: "Jesús les mostró cómo vivir, orar y servir: en la demostración, el líder los lleva con él." },
                ],
                apoyo: "Demostración: los lleva con él cuando visita a un enfermo o habla de Jesús con un amigo",
                explica: "Como Jesús, que les mostró cómo vivir, orar y servir, el líder los lleva con él cuando sirve.",
              },
              {
                tipo: "situacion",
                pregunta: "Pasan unos meses. ¿Qué tarea les das?",
                opciones: [
                  { texto: "Que dirijan la oración o un juego en la reunión de jóvenes.", bien: true, explica: "Es la delegación: les pide que dirijan la oración o un juego en la reunión de jóvenes." },
                  { texto: "Ninguna: yo dirijo todo, para que la reunión salga sin errores.", explica: "En la delegación, Jesús les dio tareas y los envió." },
                  { texto: "Que prediquen el domingo en el culto principal, sin ninguna ayuda.", explica: "En el ejemplo de la lección, la delegación es pedirles que dirijan la oración o un juego en la reunión de jóvenes." },
                ],
                apoyo: "Delegación: les pide que dirijan la oración o un juego en la reunión de jóvenes",
                explica: "Como Jesús, que les dio tareas y los envió, el líder les da tareas a su medida.",
              },
              {
                tipo: "explica",
                apoyo: "Supervisión: después conversan sobre cómo les fue y qué pueden mejorar",
                clave: {
                  id: "pr-juventud-1-2-a6-2",
                  tipo: "corta",
                  pregunta: "Después de la reunión en que dirigieron la oración, ¿qué haces con los tres, y qué principio aplicas?",
                  ideas: [
                    { id: "conversar", peso: 60, texto: "Conversar con ellos sobre cómo les fue y qué pueden mejorar.", formas: ["(como|que) les fue", "como (le|nos) fue", "(que|lo) (pueden|puede|podemos|podrian) mejorar", "mejorar", "convers*", "escuch*", "corrig*", "evalu*", "(les|los) (pregunto|preguntare|animo|felicito)"] },
                    { id: "supervision", peso: 40, texto: "Es la supervisión: Jesús escuchó a los suyos al volver y los corrigió.", formas: ["supervis*"] },
                  ],
                  modelo: "Me reúno con ellos y conversamos sobre cómo les fue y qué pueden mejorar, como Jesús, que escuchó a los suyos al volver y los corrigió. Ese principio es la supervisión.",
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
            apoyo: "Robert E. Coleman resumió su método en ocho principios: selección, asociación, consagración, impartición, demostración, delegación, supervisión y reproducción",
            ref: "Marcos 3:14",
            clave: {
              id: "pr-juventud-1-2-a7-1",
              tipo: "corta",
              pregunta: "Según Coleman, ¿qué hizo Jesús en la selección, en la asociación y en la reproducción?",
              ideas: [
                { id: "seleccion", peso: 34, texto: "Selección: eligió a unos pocos para acompañarlos de cerca.", formas: ["(eligio|escogio|selecciono|elige|escoge|elegir|escoger) pocos", "unos pocos", "(eligio|escogio|elige|escoge|elegir) doce", "a los doce"] },
                { id: "asociacion", peso: 33, texto: "Asociación: pasó tiempo con ellos; estaban con él.", formas: ["(paso|pasar|pasaba|pasa) tiempo", "tiempo con (ellos|los)", "estaban con (el|jesus)", "estar con (el|jesus)", "compart*", "(vivio|convivio|convivir) con"] },
                { id: "reproduccion", peso: 33, texto: "Reproducción: esperó que hicieran otros discípulos.", formas: ["otros discipulos", "(hicieran|hagan|hacer|formaran|formen|formar) discipulos", "(hicieran|hagan|formaran|formen|ensenaran|discipularan) otros", "multiplic*"] },
              ],
              modelo: "En la selección, Jesús eligió a unos pocos para acompañarlos de cerca. En la asociación, pasó tiempo con ellos: estaban con él. Y en la reproducción, esperó que hicieran otros discípulos.",
            },
          },
          {
            apoyo: "Demostración: les mostró cómo vivir, orar y servir",
            ref: "Lucas 6:12-13",
            clave: {
              id: "pr-juventud-1-2-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice que discipular es solo dar buenas clases. ¿Qué le enseñan la demostración, la delegación y la supervisión de Jesús?",
              ideas: [
                { id: "demostracion", peso: 34, texto: "Demostración: Jesús les mostró cómo vivir, orar y servir.", formas: ["(mostro|mostrar|muestra|mostraba|mostrando) (como|a)", "como vivir", "(vivir|vivia) orar", "(con|su|el|dio|da|daba) ejemplo"] },
                { id: "delegacion", peso: 33, texto: "Delegación: les dio tareas y los envió.", formas: ["(dio|dar|da|daba|dando) tareas", "tareas", "(los|les) (envio|enviaba|mando)", "envi*"] },
                { id: "supervision", peso: 33, texto: "Supervisión: los escuchó al volver y los corrigió.", formas: ["escuch*", "corrig*", "al volver", "cuando volvieron", "(como|que) les fue"] },
              ],
              errores: [
                { id: "clases", texto: "El discipulado no es una clase fría: es una relación.", formas: ["tiene razon", "(es|son) solo (dar|buenas) clases", "basta con (dar|buenas) clases"], anula: "demostracion" },
              ],
              modelo: "Que discipular no es solo dar clases. En la demostración, Jesús les mostró cómo vivir, orar y servir; en la delegación, les dio tareas y los envió; y en la supervisión, los escuchó al volver y los corrigió.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Pablo y Timoteo
    "juventud-1-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué decían los hermanos de Timoteo cuando Pablo lo conoció?", reverso: "Daban buen testimonio de él.", apoyo: "Timoteo era un joven creyente del que «daban buen testimonio» los hermanos" },
              { frente: "¿Qué hizo Pablo con Timoteo después de elegirlo?", reverso: "Lo llevó consigo: quiso que fuera con él.", apoyo: "Pablo no eligió a cualquiera: eligió a alguien con buen testimonio, y lo llevó consigo" },
              { frente: "¿Qué aprendió Timoteo viendo a Pablo, además de lo que enseñaba?", reverso: "Cómo vivía.", apoyo: "No solo aprendió lo que Pablo enseñaba, sino cómo vivía" },
              { frente: "Años después, ¿cómo llamaba Pablo a Timoteo?", reverso: "Su hijo amado.", apoyo: "Años después, Pablo lo llamaba su hijo amado" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según 1 Corintios 4:17, ¿por qué pudo Pablo enviar a Timoteo en su lugar?", reverso: "Porque era su hijo amado y fiel en el Señor: llegó a ser de confianza.", apoyo: "El discípulo llegó a ser de confianza" },
              { frente: "¿Cómo sirvió Timoteo con Pablo, según Filipenses 2:22?", reverso: "Como hijo a padre, en el evangelio.", apoyo: "Y Pablo dijo de él: «como hijo a padre ha servido conmigo en el evangelio»" },
              { frente: "¿Eligió Pablo a cualquier joven para llevarlo consigo?", reverso: "No: eligió a alguien con buen testimonio.", apoyo: "Pablo no eligió a cualquiera: eligió a alguien con buen testimonio, y lo llevó consigo" },
              { frente: "¿Qué muestra la historia de Pablo y Timoteo?", reverso: "Cómo crece un joven cuando alguien lo acompaña.", apoyo: "La historia de los dos muestra cómo crece un joven cuando alguien lo acompaña" },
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
            consigna: "¿Qué muestra cada texto sobre Pablo y Timoteo? Une cada cita con lo que enseña.",
            pares: [
              ["Hechos 16:1-3", "Pablo eligió a un joven de buen testimonio y lo llevó consigo"],
              ["2 Timoteo 3:10", "Timoteo aprendió lo que Pablo enseñaba y cómo vivía"],
              ["1 Corintios 4:17", "Pablo lo envió en su lugar: llegó a ser de confianza"],
              ["Filipenses 2:20-22", "Timoteo sirvió con Pablo como hijo a padre"],
            ],
            apoyo: "Pablo eligió a Timoteo porque daban buen testimonio de él, y lo llevó consigo",
            explica: "En Hechos 16, Pablo eligió a Timoteo por su buen testimonio y lo llevó consigo; en 2 Timoteo 3:10, Timoteo siguió su doctrina y su conducta; en 1 Corintios 4:17, Pablo lo envió en su lugar; y en Filipenses 2, Timoteo sirvió con él como hijo a padre.",
          },
          {
            consigna: "¿Qué enseña cada frase de la Biblia sobre Pablo y Timoteo? Une cada una con lo que muestra.",
            pares: [
              ["«daban buen testimonio»", "Pablo eligió a alguien con buen testimonio, no a cualquiera"],
              ["«Quiso Pablo que éste fuese con él»", "Pablo llevó consigo al joven"],
              ["«mi hijo amado y fiel en el Señor»", "El discípulo llegó a ser de confianza"],
              ["«como hijo a padre ha servido conmigo»", "El discipulado se parece más a una familia"],
            ],
            apoyo: "Timoteo siguió su doctrina y su conducta, llegó a ser su hijo amado y fiel y sirvió con él como hijo a padre",
            explica: "Los hermanos daban buen testimonio de Timoteo, y Pablo quiso que fuera con él; con el tiempo, Timoteo llegó a ser su hijo amado y fiel, y sirvió con él como hijo a padre: el discipulado se parece más a una familia que a una oficina.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué tres personas necesita cada joven? Elige cómo se une cada persona con el joven.",
            nodos: [
              { id: "joven", texto: "El joven", x: 50, y: 50 },
              { id: "mentor", texto: "Un mentor mayor", x: 50, y: 10 },
              { id: "companero", texto: "Un compañero de su edad", x: 16, y: 88 },
              { id: "menor", texto: "Alguien menor", x: 84, y: 88 },
            ],
            enlaces: [
              { de: "mentor", a: "joven", relacion: "le enseña con su vida" },
              { de: "joven", a: "companero", relacion: "rinde cuentas con él" },
              { de: "joven", a: "menor", relacion: "le pasa lo que recibe" },
            ],
            distractores: ["lo reemplaza", "compite con él"],
            apoyo: "Cada joven necesita alguien mayor que lo acompañe, un compañero de su edad y alguien menor a quien acompañar",
            explica: "El mentor ora por el joven, lo escucha y le enseña con su vida; con el compañero de su edad rinde cuentas; y al acompañar a alguien menor, lo que recibe no se queda en él.",
          },
          {
            consigna: "Daniel tiene a las tres personas que necesita un joven. Elige cómo se une cada persona con Daniel.",
            nodos: [
              { id: "daniel", texto: "Daniel, de 17 años", x: 50, y: 50 },
              { id: "ernesto", texto: "Don Ernesto, su mentor", x: 50, y: 10 },
              { id: "marcos", texto: "Marcos, de su misma edad", x: 16, y: 88 },
              { id: "tomas", texto: "Tomás, de 13 años", x: 84, y: 88 },
            ],
            enlaces: [
              { de: "ernesto", a: "daniel", relacion: "ora por él y lo escucha" },
              { de: "daniel", a: "marcos", relacion: "le rinde cuentas" },
              { de: "daniel", a: "tomas", relacion: "le pasa lo que recibió" },
            ],
            distractores: ["compite con él", "lo deja solo"],
            apoyo: "Un compañero de su edad, como lo fueron Pablo y Bernabé en el viaje: alguien que lo anima y con quien rinde cuentas",
            explica: "Don Ernesto es el mentor que ora por Daniel y lo escucha; Marcos es el compañero de su edad con quien rinde cuentas; y Tomás es el menor a quien Daniel acompaña, para que lo que recibe no se quede en él.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven de tu grupo te dice: Ya tengo un mentor que ora por mí y me escucha. No necesito a nadie más.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que también necesita un compañero de su edad y alguien menor a quien acompañar.", bien: true, explica: "Cada joven necesita tres personas: alguien mayor que lo acompañe, un compañero de su edad y alguien menor a quien acompañar." },
              { texto: "Que tiene razón: con un buen mentor ya tiene todo lo que necesita para crecer bien.", explica: "Además del mentor, cada joven necesita un compañero de su edad y alguien menor a quien acompañar." },
              { texto: "Que deje al mentor y busque solo amigos de su edad, que lo entienden mejor.", explica: "El joven necesita a las tres personas: también a alguien mayor que lo acompañe, como Pablo con Timoteo." },
              { texto: "Que se dedique a acompañar a otros, y que ya no necesita que nadie lo acompañe.", explica: "Cada joven necesita también alguien mayor que lo acompañe y un compañero de su edad." },
            ],
            apoyo: "Cada joven necesita alguien mayor que lo acompañe, un compañero de su edad y alguien menor a quien acompañar",
            explica: "Cada joven necesita tres personas: alguien mayor que lo acompañe, un compañero de su edad que lo anime y con quien rinda cuentas, y alguien menor a quien acompañar.",
          },
          {
            caso: "Una joven de 17 años te dice: Mi mentora me enseña mucho, pero todo lo que aprendo se queda en mí. ¿Qué más puedo hacer?",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que acompañe a alguien menor y le pase lo que recibe.", bien: true, explica: "Alguien menor a quien acompañar, como Timoteo con los hermanos que Pablo le encargó: así lo que recibe no se queda en ella." },
              { texto: "Que no se preocupe: lo que uno recibe de Dios es solo para uno mismo.", explica: "Lo que el joven recibe no se queda en él: lo pasa a alguien menor a quien acompaña." },
              { texto: "Que busque otra mentora, porque con esta ya aprendió todo lo que había.", explica: "El joven necesita a alguien mayor que lo acompañe, y también a alguien menor a quien acompañar." },
              { texto: "Que espere a ser adulta para empezar a enseñar a otros lo que aprende.", explica: "En el ejemplo de la lección, el joven mismo elige a alguien menor a quien empezar a acompañar." },
            ],
            apoyo: "Alguien menor a quien acompañar, como Timoteo con los hermanos que Pablo le encargó: así lo que recibe no se queda en él",
            explica: "Cada joven necesita también alguien menor a quien acompañar: así lo que recibe no se queda en él, como Timoteo con los hermanos que Pablo le encargó.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "linea",
        versiones: [
          {
            consigna: "Planeas una mentoría de seis meses con un joven. Ordena los pasos en el tiempo, del primer mes al último.",
            eventos: [
              { texto: "Conversan sobre su historia, su familia, su fe y sus metas", fecha: "Mes 1, conocerse" },
              { texto: "Leen juntos un evangelio, un capítulo por semana", fecha: "Mes 2, la Palabra" },
              { texto: "El mentor le enseña a orar con una lista", fecha: "Mes 3, la oración" },
              { texto: "Hablan con honestidad de una lucha del joven", fecha: "Mes 4, el carácter" },
              { texto: "El joven sirve junto al mentor en algo concreto", fecha: "Mes 5, el servicio" },
              { texto: "Miran cuánto creció, y el joven elige a alguien menor", fecha: "Mes 6, evaluar y enviar" },
            ],
            apoyo: "Una mentoría con un plan, en lugares visibles y con el permiso de los padres, ayuda a que el joven crezca en la Palabra, la oración, el carácter y el servicio",
            explica: "La mentoría del ejemplo empieza por conocerse; sigue con la Palabra, la oración, el carácter y el servicio; y en el sexto mes evalúan juntos, y el joven elige a alguien menor a quien acompañar.",
          },
          {
            consigna: "Ordena en el tiempo lo que harás con Samuel en su mentoría, del primer mes al último.",
            eventos: [
              { texto: "Le preguntas por su familia, su fe y sus metas", fecha: "Mes 1" },
              { texto: "Cada semana leen juntos un capítulo de un evangelio", fecha: "Mes 2" },
              { texto: "Oran juntos, con una lista, por los amigos de Samuel", fecha: "Mes 3" },
              { texto: "Buscan qué dice la Biblia sobre su lucha con el enojo", fecha: "Mes 4" },
              { texto: "Samuel sirve contigo en algo concreto de la iglesia", fecha: "Mes 5" },
              { texto: "Samuel elige a un joven menor para empezar a acompañarlo", fecha: "Mes 6" },
            ],
            apoyo: "Mes 6, evaluar y enviar: miran juntos cuánto creció, y el joven elige a alguien menor a quien empezar a acompañar",
            explica: "Así va la mentoría del ejemplo: conocerse, la Palabra, la oración, el carácter, el servicio y, al final, evaluar y enviar: el joven elige a alguien menor a quien empezar a acompañar.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Si el joven es menor de edad, la mentoría se hace en lugares visibles, con el permiso de sus padres y con un mentor del mismo sexo, y los mensajes se envían por un medio que los padres conocen",
            situacion: "Eres un líder de jóvenes, y Kevin, de 15 años, te pide que seas su mentor. Quieres planear con él una mentoría de seis meses.",
            escenas: [
              {
                id: "e1",
                narra: "Antes de empezar, piensas en cómo cuidarlo, porque es menor de edad.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Pides el permiso de sus padres y eligen un lugar visible.", valor: 2, explica: "Si el joven es menor de edad, la mentoría se hace en lugares visibles, con el permiso de sus padres y con un mentor del mismo sexo.", siguiente: "e2" },
                  { texto: "Empiezas ya, en tu casa y sin decirles nada a sus padres.", valor: 0, explica: "Con un menor de edad, la mentoría se hace con el permiso de sus padres y en lugares visibles.", siguiente: "e1b" },
                  { texto: "Pides el permiso de sus padres, pero el lugar lo decides después.", valor: 1, explica: "Pedir el permiso de los padres está bien; además, la mentoría se hace en lugares visibles.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La mamá de Kevin te llama preocupada: no sabía nada de esas reuniones.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pides perdón y permiso, y pasan a un lugar visible.", valor: 2, explica: "La mentoría de un menor de edad se hace con el permiso de sus padres y en lugares visibles.", siguiente: "e2" },
                  { texto: "Le dices que no se preocupe, y sigues igual que antes con él.", valor: 0, explica: "Con un menor de edad, la mentoría se hace con el permiso de sus padres y en lugares visibles.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En el mes 1 se conocen, y Kevin te pide que hablen por mensajes durante la semana.",
                pregunta: "¿Cómo lo hacen?",
                opciones: [
                  { texto: "Por mensajes, siempre por un medio que sus padres conocen.", valor: 2, explica: "Si el joven es menor de edad, los mensajes se envían por un medio que los padres conocen." },
                  { texto: "Por una aplicación secreta, para que nadie lea lo que hablan.", valor: 0, explica: "Con un menor de edad, los mensajes se envían por un medio que los padres conocen." },
                  { texto: "Por su teléfono, y a sus padres les cuentas de vez en cuando.", valor: 1, explica: "Contarles a los padres ayuda, pero los mensajes se envían por un medio que ellos conocen." },
                ],
              },
              {
                id: "e3",
                narra: "En el mes 4, Kevin te cuenta con honestidad que lucha con el enojo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Buscan juntos qué dice la Biblia sobre el enojo.", valor: 2, explica: "Mes 4, el carácter: hablan con honestidad de una lucha del joven, como el enojo o la pureza, y buscan qué dice la Biblia." },
                  { texto: "Le dices que eso no se habla en una mentoría, y cambias de tema.", valor: 0, explica: "En el mes del carácter se habla con honestidad de una lucha del joven, como el enojo." },
                  { texto: "Lo escuchas, pero lo dejas para cuando termine la mentoría.", valor: 1, explica: "Escucharlo está bien; en el mes del carácter, además, buscan juntos qué dice la Biblia." },
                ],
              },
            ],
          },
          {
            apoyo: "Mes 6, evaluar y enviar: miran juntos cuánto creció, y el joven elige a alguien menor a quien empezar a acompañar",
            situacion: "Eres mentora de Valeria, de 16 años, con el permiso de sus padres. Se reúnen cada semana en un salón de la iglesia, a la vista de otros.",
            escenas: [
              {
                id: "e1",
                narra: "Es el mes 2, el de la Palabra.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Leen juntas un capítulo por semana y comparten lo que aprenden.", valor: 2, explica: "Mes 2, la Palabra: leen juntos un evangelio, un capítulo por semana, y comparten lo que aprenden." },
                  { texto: "Le das una lista de cien versículos para que los lea ella sola en casa.", valor: 0, explica: "En el mes de la Palabra, el mentor y el joven leen juntos un evangelio y comparten lo que aprenden." },
                  { texto: "Le cuentas lo que dice el evangelio, pero sin leerlo junto con ella.", valor: 1, explica: "Contárselo ayuda, pero en el ejemplo leen juntos un capítulo por semana." },
                ],
              },
              {
                id: "e2",
                narra: "En el mes 3, Valeria te dice que no sabe cómo orar por sus amigas.",
                pregunta: "¿Cómo la ayudas?",
                opciones: [
                  { texto: "Le enseñas a orar con una lista y oran juntas por sus amigas.", valor: 2, explica: "Mes 3, la oración: el mentor le enseña a orar con una lista y oran juntos por sus amigos." },
                  { texto: "Le dices que orar es algo que cada una aprende sola, con los años.", valor: 0, explica: "En el mes de la oración, el mentor le enseña a orar con una lista." },
                  { texto: "Oras tú por sus amigas, pero sin enseñarle a ella cómo hacerlo.", valor: 1, explica: "Orar por ellas es bueno, pero el mentor también le enseña a orar con una lista." },
                ],
              },
              {
                id: "e3",
                narra: "En el mes 5, Valeria quiere servir en algo.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Que sirva junto a ti en algo concreto de la iglesia.", valor: 2, explica: "Mes 5, el servicio: el joven sirve junto al mentor en algo concreto de la iglesia." },
                  { texto: "Que espere a ser adulta, porque todavía es muy joven para servir.", valor: 0, explica: "Los jóvenes son parte de la iglesia de hoy: en el mes del servicio, el joven sirve junto al mentor." },
                  { texto: "Que sirva sola en lo que quiera, sin que nadie la acompañe.", valor: 1, explica: "Servir es bueno; en el ejemplo, el joven sirve junto al mentor en algo concreto." },
                ],
              },
              {
                id: "e4",
                narra: "Llega el mes 6.",
                pregunta: "¿Cómo terminan la mentoría?",
                opciones: [
                  { texto: "Ven cuánto creció, y ella elige a una menor a quien acompañar.", valor: 2, explica: "Mes 6, evaluar y enviar: miran juntos cuánto creció, y el joven elige a alguien menor a quien empezar a acompañar." },
                  { texto: "Le dices que ya terminó, y que desde ahora no necesita a nadie más.", valor: 0, explica: "Cada joven necesita alguien mayor que lo acompañe, un compañero de su edad y alguien menor a quien acompañar." },
                  { texto: "Miran juntas cuánto creció, y empiezan otros seis meses iguales.", valor: 1, explica: "Evaluar juntas está bien; en el mes 6, además, el joven elige a alguien menor a quien empezar a acompañar." },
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
            apoyo: "Pablo eligió a Timoteo porque daban buen testimonio de él, y lo llevó consigo",
            ref: "Hechos 16:1-3",
            clave: {
              id: "pr-juventud-1-3-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo fue la relación de discipulado entre Pablo y Timoteo?",
              ideas: [
                { id: "eligio", peso: 34, texto: "Pablo eligió a Timoteo, un joven de buen testimonio, y lo llevó consigo.", formas: ["buen testimonio", "(lo|le) (llevo|invito)", "(llevo|invito) (consigo|con el)", "(viajar|viajaba|viajo) con (el|pablo)", "(fuese|fuera) con el", "(eligio|escogio) a timoteo"] },
                { id: "aprendio", peso: 33, texto: "Timoteo aprendió viendo a Pablo: siguió su doctrina y su conducta, cómo vivía.", formas: ["doctrina", "conducta", "como vivia", "(lo|le) (veia|miraba|observaba)", "viendo", "(aprendio|aprendia) (de|con) (el|pablo|su)", "su ejemplo"] },
                { id: "familia", peso: 33, texto: "Llegó a ser su hijo amado y fiel, de confianza, y sirvió con él como hijo a padre.", formas: ["hijo amado", "hijo a padre", "(su|como) hijo", "de confianza", "(lo|le) envio", "en su lugar", "familia"] },
              ],
              modelo: "Pablo eligió a Timoteo, un joven de buen testimonio, y lo llevó consigo. Timoteo aprendió viendo cómo vivía Pablo y siguió su doctrina y su conducta. Con el tiempo llegó a ser su hijo amado y fiel, y sirvió con él como hijo a padre.",
            },
          },
          {
            apoyo: "El discipulado se parece más a una familia que a una oficina",
            ref: "Filipenses 2:20-22",
            clave: {
              id: "pr-juventud-1-3-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice que discipular es reunirse una hora por semana para dar un tema. ¿Qué le enseña la relación entre Pablo y Timoteo?",
              ideas: [
                { id: "vida", peso: 50, texto: "Que Timoteo aprendió viendo a Pablo: no solo lo que enseñaba, sino cómo vivía, porque lo llevó consigo.", formas: ["como vivia", "como vive", "conducta", "viendo", "(llevo|invito) (consigo|con el)", "(viajar|viajaba|viajo) con", "su ejemplo", "con su vida"] },
                { id: "familia", peso: 50, texto: "Que el discipulado se parece más a una familia que a una oficina: Timoteo sirvió con Pablo como hijo a padre.", formas: ["familia", "hijo a padre", "hijo amado", "(su|como) hijo", "no es una oficina", "no es como una oficina"] },
              ],
              errores: [
                { id: "tema", texto: "El discipulado no es solo dar un tema: Timoteo aprendió viendo cómo vivía Pablo.", formas: ["tiene razon", "basta con (dar|un) tema", "(es|son) solo (dar|un) tema"], anula: "vida" },
              ],
              modelo: "Que discipular no es solo dar un tema. Pablo llevó consigo a Timoteo, que aprendió viendo cómo vivía, y no solo lo que enseñaba. El discipulado se parece más a una familia que a una oficina: Timoteo sirvió con Pablo como hijo a padre.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Grupos pequeños y mentores
    "juventud-1-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En una reunión grande, ¿qué le puede pasar a un joven?", reverso: "Puede pasar meses sin que nadie sepa cómo está.", apoyo: "En una reunión grande un joven puede pasar meses sin que nadie sepa cómo está" },
              { frente: "En un grupo pequeño, ¿qué nota alguien de cada joven?", reverso: "Si falta, si está triste o si necesita oración.", apoyo: "En un grupo pequeño, alguien nota cuando falta, cuando está triste o cuando necesita oración" },
              { frente: "Según Eclesiastés 4:10, ¿cómo es el que está solo?", reverso: "Más débil: si cae, no habrá segundo que lo levante.", apoyo: "El que está solo es más débil" },
              { frente: "¿Cuándo se afilan los jóvenes unos a otros?", reverso: "Cuando se conocen de verdad.", apoyo: "Los jóvenes se afilan unos a otros cuando se conocen de verdad" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué dice el proverbio del hierro y del amigo?", reverso: "«Hierro con hierro se aguza; Y así el hombre aguza el rostro de su amigo».", apoyo: "El proverbio lo dice así: «Hierro con hierro se aguza; Y así el hombre aguza el rostro de su amigo»" },
              { frente: "¿Para qué pide Hebreos 10:24 que nos consideremos unos a otros?", reverso: "Para estimularnos al amor y a las buenas obras.", apoyo: "Por eso la Biblia nos pide: «considerémonos unos a otros para estimularnos al amor y a las buenas obras»" },
              { frente: "¿Qué no debemos dejar, según Hebreos 10:25?", reverso: "De congregarnos.", apoyo: "«no dejando de congregarnos»" },
              { frente: "¿De cuántos jóvenes es un grupo pequeño?", reverso: "De cuatro a ocho, con un líder.", apoyo: "El grupo pequeño: de cuatro a ocho jóvenes con un líder" },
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
            consigna: "Así como el hierro aguza al hierro, ¿qué aguza el hombre, según el proverbio? Toca las palabras que lo dicen.",
            texto: "Hierro con hierro se aguza; Y así el hombre aguza [[el rostro de su amigo]]",
            apoyo: "Los jóvenes se afilan unos a otros cuando se conocen de verdad",
            ref: "Proverbios 27:17",
            explica: "«Hierro con hierro se aguza; Y así el hombre aguza el rostro de su amigo»: los jóvenes se afilan unos a otros cuando se conocen de verdad.",
          },
          {
            consigna: "¿Para qué pide Hebreos que nos consideremos unos a otros? Toca las palabras que lo dicen.",
            texto: "considerémonos unos a otros para estimularnos [[al amor]] y [[a las buenas obras]]",
            apoyo: "En un grupo pequeño, alguien nota cuando falta, cuando está triste o cuando necesita oración",
            ref: "Hebreos 10:24",
            explica: "La Biblia nos pide: «considerémonos unos a otros para estimularnos al amor y a las buenas obras», «no dejando de congregarnos». En un grupo pequeño, alguien nota cuando un joven falta o está triste.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre por qué los jóvenes crecen mejor en grupos pequeños: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En una reunión grande, un joven puede pasar meses sin que nadie sepa cómo está.", verdad: true, explica: "Por eso hacen falta los grupos pequeños: allí alguien nota cuando falta, cuando está triste o cuando necesita oración.", apoyo: "En una reunión grande un joven puede pasar meses sin que nadie sepa cómo está" },
              { texto: "Según Eclesiastés, el que está solo es más fuerte, porque nadie lo distrae.", verdad: false, explica: "El que está solo es más débil: «¡ay del solo! que cuando cayere, no habrá segundo que lo levante».", apoyo: "El que está solo es más débil", ref: "Eclesiastés 4:9-10" },
              { texto: "Los jóvenes se afilan unos a otros cuando se conocen de verdad.", verdad: true, explica: "Así lo dice el proverbio: «Hierro con hierro se aguza; Y así el hombre aguza el rostro de su amigo».", apoyo: "Los jóvenes se afilan unos a otros cuando se conocen de verdad", ref: "Proverbios 27:17" },
            ],
          },
          {
            consigna: "Sobre la Biblia y los grupos pequeños: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Hebreos pide considerarnos unos a otros para estimularnos al amor y a las buenas obras.", verdad: true, explica: "«considerémonos unos a otros para estimularnos al amor y a las buenas obras», «no dejando de congregarnos».", apoyo: "Por eso la Biblia nos pide: «considerémonos unos a otros para estimularnos al amor y a las buenas obras»", ref: "Hebreos 10:24" },
              { texto: "El joven que va a un grupo pequeño ya puede dejar de congregarse con la iglesia.", verdad: false, explica: "La Biblia pide «no dejando de congregarnos», y un ministerio juvenil sano usa la reunión grande y también los grupos pequeños.", apoyo: "«no dejando de congregarnos»", ref: "Hebreos 10:25" },
              { texto: "En un grupo pequeño es difícil que alguien note cuando un joven falta.", verdad: false, explica: "Es al revés: en un grupo pequeño, alguien nota cuando falta, cuando está triste o cuando necesita oración.", apoyo: "En un grupo pequeño, alguien nota cuando falta, cuando está triste o cuando necesita oración" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos para organizar un grupo pequeño, como los da el ejemplo de la lección, del primero al último.",
            pasos: [
              "Formar el grupo: de cuatro a ocho jóvenes con un líder y un ayudante",
              "Elegir el lugar y la hora: siempre el mismo día y a la misma hora",
              "La bienvenida: comer algo y contar cómo les fue en la semana",
              "La Palabra: leer un pasaje y conversar con tres preguntas",
              "Rendir cuentas de lo que cada uno decidió la semana anterior",
              "Orar unos por otros, en voz alta los que quieran",
            ],
            apoyo: "El grupo pequeño tiene bienvenida, la Palabra con tres preguntas, rendición de cuentas, oración y misión",
            explica: "Primero se forma el grupo y se eligen el lugar y la hora; en cada reunión hay bienvenida, la Palabra con tres preguntas, rendición de cuentas y oración, y cada tanto, la misión.",
          },
          {
            consigna: "Ordena la reunión de un grupo pequeño como la arma el ejemplo de la lección, del principio al final.",
            pasos: [
              "Diez minutos para comer algo y contar cómo les fue",
              "Veinte minutos para leer un pasaje y conversar",
              "Cada uno cuenta cómo le fue con lo que decidió",
              "Oran unos por otros, en voz alta los que quieran",
            ],
            apoyo: "Paso 3, la bienvenida: diez minutos para comer algo y contar cómo les fue en la semana",
            explica: "La reunión empieza con la bienvenida; sigue la Palabra, con tres preguntas: qué dice, qué significa y qué voy a hacer; después cada uno rinde cuentas, y al final oran unos por otros.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Lo que se cuenta en el grupo queda en el grupo, salvo que alguien corra peligro: si un joven cuenta un abuso o piensa en quitarse la vida, el líder lo dice a los responsables y busca ayuda de inmediato",
            situacion: "Vas a empezar un grupo pequeño con seis jóvenes de quince y dieciséis años. Tienes un ayudante, y se reunirán cada semana.",
            escenas: [
              {
                id: "e1",
                narra: "Tienes que decidir dónde y cuándo se reúnen.",
                pregunta: "¿Qué eliges?",
                opciones: [
                  { texto: "Una casa con los padres presentes, o un salón de la iglesia.", valor: 2, explica: "Paso 2, el lugar y la hora: una casa con los padres presentes o un salón de la iglesia, siempre el mismo día y a la misma hora." },
                  { texto: "Tu cuarto, a solas con ellos, para que hablen con más confianza.", valor: 0, explica: "El grupo se reúne en una casa con los padres presentes o en un salón de la iglesia." },
                  { texto: "Un salón de la iglesia, pero cada semana un día y una hora distintos.", valor: 1, explica: "El salón está bien, pero el grupo se reúne siempre el mismo día y a la misma hora." },
                ],
              },
              {
                id: "e2",
                narra: "Es el primer día del grupo.",
                pregunta: "¿Qué regla les explicas desde el principio?",
                opciones: [
                  { texto: "Lo que se cuenta queda en el grupo, salvo que alguien corra peligro.", valor: 2, explica: "Es la regla de confidencialidad con sus límites, y se explica desde el primer día." },
                  { texto: "Todo lo que se cuente aquí será un secreto para siempre, pase lo que pase.", valor: 0, explica: "Lo que se cuenta queda en el grupo, salvo que alguien corra peligro: entonces el líder lo dice a los responsables y busca ayuda." },
                  { texto: "Ninguna: las reglas del grupo se explican cuando aparece un problema.", valor: 0, explica: "La regla de lo que queda en el grupo, con sus límites, se explica desde el primer día." },
                ],
              },
              {
                id: "e3",
                narra: "Semanas después, al terminar la reunión, una joven te dice en voz baja que piensa en quitarse la vida, y te pide: No se lo digas a nadie.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "No le prometes callar: avisas a los responsables y buscan ayuda ya.", valor: 2, explica: "Si un joven piensa en quitarse la vida, el líder lo dice a los responsables y busca ayuda de inmediato: corre peligro, y esa es la regla del primer día." },
                  { texto: "Le prometes que no se lo dirás a nadie, para que siga confiando en ti.", valor: 0, explica: "Lo que se cuenta queda en el grupo, salvo que alguien corra peligro: el líder lo dice a los responsables y busca ayuda de inmediato." },
                  { texto: "La escuchas, oras con ella y esperas a ver cómo sigue la otra semana.", valor: 0, explica: "Escuchar y orar no basta: el líder lo dice a los responsables y busca ayuda de inmediato, sin esperar." },
                ],
              },
              {
                id: "e4",
                narra: "Pasan unos meses, y el grupo ya se conoce bien.",
                pregunta: "¿Qué hacen cada tanto, como parte del grupo?",
                opciones: [
                  { texto: "Sirven juntos en algo o invitan a un amigo.", valor: 2, explica: "Paso 7, la misión: cada tanto, el grupo sirve junto en algo o invita a un amigo." },
                  { texto: "Se cierran, para que nadie de afuera cambie el grupo.", valor: 0, explica: "El grupo pequeño también tiene misión: cada tanto sirve junto en algo o invita a un amigo." },
                  { texto: "Solo comen y conversan, ya sin la Palabra ni la oración.", valor: 0, explica: "El grupo pequeño tiene bienvenida, la Palabra con tres preguntas, rendición de cuentas, oración y misión." },
                ],
              },
            ],
          },
          {
            apoyo: "Explica esa regla desde el primer día",
            situacion: "Eres el ayudante de un grupo pequeño de siete jóvenes. El líder te pidió que dirijas la reunión de esta semana.",
            escenas: [
              {
                id: "e1",
                narra: "Llegan los jóvenes.",
                pregunta: "¿Cómo empiezas?",
                opciones: [
                  { texto: "Con diez minutos para comer algo y contar cómo les fue.", valor: 2, explica: "Paso 3, la bienvenida: diez minutos para comer algo y contar cómo les fue en la semana." },
                  { texto: "Con una charla tuya de una hora, para aprovechar bien el tiempo.", valor: 0, explica: "La reunión empieza con la bienvenida, y la Palabra se conversa con tres preguntas." },
                  { texto: "Leyendo el pasaje de una vez, y la bienvenida la dejan para después.", valor: 1, explica: "Leer el pasaje es importante, pero la reunión empieza con la bienvenida." },
                ],
              },
              {
                id: "e2",
                narra: "Leen juntos un pasaje.",
                pregunta: "¿Cómo conversan sobre él?",
                opciones: [
                  { texto: "Con tres preguntas: qué dice, qué significa y qué voy a hacer.", valor: 2, explica: "Paso 4, la Palabra: leer un pasaje y conversar con tres preguntas: qué dice, qué significa y qué voy a hacer." },
                  { texto: "Tú explicas todo y ellos escuchan, sin preguntas ni conversación.", valor: 0, explica: "En el grupo pequeño se conversa sobre el pasaje con tres preguntas." },
                  { texto: "Preguntas qué dice y qué significa, y ahí termina la conversación.", valor: 1, explica: "Falta la tercera pregunta: qué voy a hacer." },
                ],
              },
              {
                id: "e3",
                narra: "Al terminar, un joven te cuenta a solas que sufre un abuso.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo dices a los responsables y buscan ayuda de inmediato.", valor: 2, explica: "Si un joven cuenta un abuso, el líder lo dice a los responsables y busca ayuda de inmediato: lo que se cuenta queda en el grupo, salvo que alguien corra peligro." },
                  { texto: "Lo guardas en secreto, porque lo que se cuenta queda en el grupo.", valor: 0, explica: "La regla tiene un límite: si alguien corre peligro, el líder lo dice a los responsables y busca ayuda de inmediato." },
                  { texto: "Le dices que lo hable con su familia, y tú no haces nada más.", valor: 0, explica: "Si un joven cuenta un abuso, el líder mismo lo dice a los responsables y busca ayuda de inmediato." },
                ],
              },
              {
                id: "e4",
                narra: "Antes de cerrar, falta un momento de la reunión.",
                pregunta: "¿Cómo terminan?",
                opciones: [
                  { texto: "Oran unos por otros, en voz alta los que quieran.", valor: 2, explica: "Paso 6, orar: oran unos por otros, en voz alta los que quieran." },
                  { texto: "Obligas a cada uno a orar en voz alta, aunque no quiera.", valor: 0, explica: "Oran unos por otros, en voz alta los que quieran." },
                  { texto: "Se van sin orar, porque ya es tarde y todos están cansados.", valor: 0, explica: "En el grupo pequeño, los jóvenes oran unos por otros." },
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
            consigna: "¿Es la reunión grande, el grupo pequeño o la mentoría uno a uno? Lleva cada frase a su grupo.",
            grupos: ["Reunión grande", "Grupo pequeño", "Mentoría uno a uno"],
            frases: [
              { texto: "Une a todos, celebra, adora y predica", grupo: 0 },
              { texto: "Es difícil conocer a cada uno", grupo: 0 },
              { texto: "De cuatro a ocho jóvenes con un líder", grupo: 1 },
              { texto: "Se preguntan cómo están y oran unos por otros", grupo: 1 },
              { texto: "Sirve para crecer juntos", grupo: 1 },
              { texto: "Un adulto con un joven", grupo: 2 },
              { texto: "Es la más personal, pero alcanza a pocos", grupo: 2 },
              { texto: "Acompaña de cerca a quien más lo necesita", grupo: 2 },
            ],
            apoyo: "Un ministerio juvenil sano usa las tres: la reunión grande para celebrar, los grupos pequeños para crecer y la mentoría para acompañar de cerca a quien más lo necesita",
            explica: "La reunión grande une a todos y celebra, pero es difícil conocer a cada uno; el grupo pequeño, de cuatro a ocho jóvenes con un líder, es para crecer; y la mentoría uno a uno es la más personal, pero alcanza a pocos.",
          },
          {
            consigna: "En cada ejemplo, ¿es la reunión grande, el grupo pequeño o la mentoría uno a uno? Lleva cada frase a su grupo.",
            grupos: ["Reunión grande", "Grupo pequeño", "Mentoría uno a uno"],
            frases: [
              { texto: "El sábado, cien jóvenes adoran juntos y oyen la predicación", grupo: 0 },
              { texto: "Todos celebran juntos, aunque no se conocen bien", grupo: 0 },
              { texto: "Seis jóvenes leen un pasaje y oran unos por otros", grupo: 1 },
              { texto: "Un líder les pregunta a sus siete jóvenes cómo están", grupo: 1 },
              { texto: "Cinco jóvenes cuentan cómo les fue con lo que decidieron", grupo: 1 },
              { texto: "Un adulto se reúne con un solo joven que pasa por un momento difícil", grupo: 2 },
              { texto: "Un mentor acompaña de cerca a un joven, aunque así alcanza a pocos", grupo: 2 },
            ],
            apoyo: "La mentoría uno a uno: un adulto con un joven; es la más personal, pero alcanza a pocos",
            explica: "Cuando todos adoran y celebran juntos, es la reunión grande; cuando de cuatro a ocho jóvenes leen la Palabra, rinden cuentas y oran unos por otros, es el grupo pequeño; y cuando un adulto acompaña de cerca a un solo joven, es la mentoría uno a uno.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Un ministerio juvenil sano usa las tres: la reunión grande para celebrar, los grupos pequeños para crecer y la mentoría para acompañar de cerca a quien más lo necesita",
            ref: "Hebreos 10:24-25",
            clave: {
              id: "pr-juventud-1-4-a7-1",
              tipo: "corta",
              pregunta: "¿Para qué usa un ministerio juvenil sano la reunión grande, el grupo pequeño y la mentoría uno a uno?",
              ideas: [
                { id: "grande", peso: 34, texto: "La reunión grande, para celebrar: une a todos, adora y predica.", formas: ["celebr*", "une a todos", "unir a todos", "(adora|adorar|adoran|adoramos)", "predic*", "todos juntos"] },
                { id: "pequeno", peso: 33, texto: "Los grupos pequeños, para crecer: se conocen y oran unos por otros.", formas: ["crec*", "se conocen", "conocerse", "oran unos por otros", "(orar|oran) (unos|juntos)", "como estan"] },
                { id: "mentoria", peso: 33, texto: "La mentoría, para acompañar de cerca a quien más lo necesita.", formas: ["acompan* de cerca", "de cerca", "quien mas lo necesita", "mas lo necesit*", "(mas|muy) personal"] },
              ],
              modelo: "La reunión grande sirve para celebrar: une a todos, adora y predica. Los grupos pequeños sirven para crecer, porque se conocen y oran unos por otros. Y la mentoría sirve para acompañar de cerca a quien más lo necesita.",
            },
          },
          {
            apoyo: "La reunión grande: une a todos, celebra, adora y predica; pero es difícil conocer a cada uno",
            ref: "Eclesiastés 4:9-10",
            clave: {
              id: "pr-juventud-1-4-a7-2",
              tipo: "corta",
              pregunta: "Un pastor dice que basta con la reunión grande del sábado, porque ahí están todos los jóvenes. ¿Qué le respondes?",
              ideas: [
                { id: "conocer", peso: 50, texto: "Que en la reunión grande es difícil conocer a cada uno: un joven puede pasar meses sin que nadie sepa cómo está.", formas: ["dificil conocer", "conocer a cada uno", "(nadie|ninguno) (sepa|sabe|nota|note)", "pasar meses", "sin que nadie", "no (se|lo) (conoce|conocen|nota|notan)", "pasa desapercibido"] },
                { id: "grupos", peso: 50, texto: "Que en un grupo pequeño alguien nota cuando falta, cuando está triste o cuando necesita oración: ahí crecen.", formas: ["(nota|notar|note|noten|notan) cuando", "cuando (falta|necesita)", "esta triste", "grupo* pequen*", "crec*", "se conocen", "oran unos por otros", "mentori*", "acompan* de cerca", "las tres"] },
              ],
              errores: [
                { id: "basta", texto: "La reunión grande no basta: allí es difícil conocer a cada uno.", formas: ["tiene razon", "basta con la reunion", "suficiente la reunion", "no hacen falta grupos", "no (hace|hacen) falta (el|los) grupo*"], anula: "conocer" },
                { id: "basta-grupos", texto: "Un ministerio juvenil sano usa también los grupos pequeños, para crecer.", formas: ["tiene razon", "basta con la reunion", "suficiente la reunion", "no hacen falta grupos", "no (hace|hacen) falta (el|los) grupo*"], anula: "grupos" },
              ],
              modelo: "Le respondo que en la reunión grande es difícil conocer a cada uno: un joven puede pasar meses sin que nadie sepa cómo está. En un grupo pequeño, alguien nota cuando falta, cuando está triste o cuando necesita oración.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Las disciplinas del joven discípulo
    "juventud-1-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué sostiene la fe de un joven en el tiempo?", reverso: "No las emociones, sino los hábitos que lo acercan a Dios cada día.", apoyo: "Lo que sostiene la fe en el tiempo no son las emociones, sino los hábitos que lo acercan a Dios cada día" },
              { frente: "Según Salmos 119:9, ¿con qué limpiará el joven su camino?", reverso: "Con guardar la palabra de Dios.", apoyo: "El salmista pregunta: «¿Con qué limpiará el joven su camino? Con guardar tu palabra»" },
              { frente: "¿Qué hace la Palabra guardada en el corazón?", reverso: "Protege al joven.", apoyo: "La Palabra guardada en el corazón protege al joven" },
              { frente: "¿Qué le pidió Pablo a Timoteo en 1 Timoteo 4:7?", reverso: "«Ejercítate para la piedad».", apoyo: "Pablo le dijo a Timoteo: «Ejercítate para la piedad»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué le pasa a veces a un joven después de un campamento?", reverso: "Se emociona mucho y lo olvida todo en dos semanas.", apoyo: "Un joven puede emocionarse mucho en un campamento y olvidarlo todo en dos semanas" },
              { frente: "Así como un deportista entrena su cuerpo, ¿qué entrena el joven?", reverso: "Su vida espiritual.", apoyo: "Así como un deportista entrena su cuerpo, el joven entrena su vida espiritual" },
              { frente: "¿Qué hacía Jesús muy de mañana, siendo aún muy oscuro?", reverso: "Salía a un lugar desierto, y allí oraba.", apoyo: "Jesús mismo tenía su tiempo con el Padre: «Levantándose muy de mañana, siendo aún muy oscuro, salió y se fue a un lugar desierto, y allí oraba»" },
              { frente: "¿Cuáles son las disciplinas del joven discípulo?", reverso: "Leer la Biblia, orar, memorizar, congregarse, servir y cuidar el teléfono y las redes.", apoyo: "Las disciplinas del joven discípulo son leer la Biblia, orar, memorizar, congregarse, servir y cuidar el uso del teléfono y las redes" },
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
            consigna: "El salmista pregunta cómo limpiará el joven su camino. ¿Qué responde? Toca las palabras que lo dicen.",
            texto: "¿Con qué limpiará el joven su camino? [[Con guardar tu palabra]]",
            apoyo: "La Palabra guardada en el corazón protege al joven",
            ref: "Salmos 119:9",
            explica: "«¿Con qué limpiará el joven su camino? Con guardar tu palabra»: la Palabra guardada en el corazón protege al joven.",
          },
          {
            consigna: "¿Dónde guardó el salmista los dichos de Dios, y para qué? Toca las palabras que lo dicen.",
            texto: "[[En mi corazón]] he guardado tus dichos, [[Para no pecar contra ti]]",
            apoyo: "Memorizar versículos para tenerlos en el corazón",
            ref: "Salmos 119:11",
            explica: "«En mi corazón he guardado tus dichos, Para no pecar contra ti»: por eso el joven discípulo memoriza versículos, para tenerlos en el corazón.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "¿Cómo se vive cada disciplina del joven discípulo? Une cada una con lo que le corresponde.",
            pares: [
              ["Leer la Biblia", "Cada día, con un plan sencillo"],
              ["Orar", "En un tiempo y un lugar fijos, y también durante el día"],
              ["Memorizar versículos", "Para tenerlos en el corazón"],
              ["Congregarse", "La reunión de la iglesia y el grupo pequeño"],
              ["Servir", "Usar sus dones en la iglesia y en el barrio"],
            ],
            apoyo: "Leer la Biblia cada día, con un plan sencillo",
            explica: "El joven discípulo lee la Biblia cada día, con un plan sencillo; ora en un tiempo y un lugar fijos, y también durante el día; memoriza versículos para tenerlos en el corazón; se congrega en la iglesia y en el grupo pequeño; y sirve con sus dones.",
          },
          {
            consigna: "¿Qué disciplina vive cada joven? Une cada ejemplo con su disciplina.",
            pares: [
              ["Ana deja el celular fuera del cuarto cada noche", "Cuidar el teléfono y las redes"],
              ["Luis aprende un versículo nuevo cada lunes", "Memorizar versículos"],
              ["Carla va al culto y a su grupo pequeño", "Congregarse"],
              ["Jorge ayuda en el barrio con lo que sabe hacer", "Servir con sus dones"],
              ["Marta habla con Dios cada mañana en la misma silla", "Orar en un tiempo y un lugar fijos"],
            ],
            apoyo: "Cuidar el teléfono y las redes: horarios sin pantalla, y nada que no haría delante de Jesús",
            explica: "Dejar el teléfono fuera del cuarto es cuidar el teléfono y las redes; aprender un versículo es memorizar; ir al culto y al grupo es congregarse; ayudar en el barrio es servir con sus dones; y hablar con Dios cada mañana en el mismo lugar es orar.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre Daniel tiene un error. Tócala.",
            frases: [
              "Daniel era joven y vivía lejos de su casa.",
              "Vivía en una cultura que no conocía a Dios.",
              "Daniel esperó a estar en medio de la tentación para decidir qué hacer.",
              "«Daniel propuso en su corazón no contaminarse».",
            ],
            malo: 2,
            correccion: "Daniel decidió antes: propuso en su corazón no contaminarse. Las decisiones importantes se toman antes de la tentación, no en medio de ella.",
            apoyo: "Las decisiones importantes se toman antes de la tentación, no en medio de ella",
            ref: "Daniel 1:8",
            explica: "Daniel era joven, vivía lejos de su casa, en una cultura que no conocía a Dios, y «propuso en su corazón no contaminarse»: decidió antes de la tentación.",
          },
          {
            consigna: "Una de estas frases sobre cómo aplica un joven el ejemplo de Daniel tiene un error. Tócala.",
            frases: [
              "Como Daniel, el joven decide qué va a hacer antes de la tentación.",
              "Las decisiones importantes se toman en medio de la tentación, cuando llega.",
              "Un plan semanal sencillo sostiene la fe más que las emociones.",
              "Daniel propuso no contaminarse, aunque era joven y vivía lejos de su casa.",
            ],
            malo: 1,
            correccion: "Las decisiones importantes se toman antes de la tentación, no en medio de ella.",
            apoyo: "Como Daniel, que propuso en su corazón no contaminarse, el joven decide antes de la tentación",
            ref: "Daniel 1:8",
            explica: "Como Daniel, que propuso en su corazón no contaminarse, el joven decide antes de la tentación, no en medio de ella.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un joven de tu grupo te dice: El viernes voy a una fiesta donde sé que me van a presionar a hacer cosas que no agradan a Dios. Allá veré qué hago.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que decida desde hoy qué hará, como Daniel, antes de la tentación.", bien: true, explica: "Como Daniel, que propuso en su corazón no contaminarse, el joven decide antes de la tentación, no en medio de ella." },
              { texto: "Que no se preocupe: allá, en el momento, sabrá qué es lo correcto.", explica: "Las decisiones importantes se toman antes de la tentación, no en medio de ella." },
              { texto: "Que vaya y haga lo que hagan todos, para no quedar mal con nadie.", explica: "Daniel vivía en una cultura que no conocía a Dios, y aun así propuso en su corazón no contaminarse." },
              { texto: "Que se emocione mucho en el próximo campamento, y eso lo protegerá.", explica: "Lo que sostiene la fe en el tiempo no son las emociones, sino los hábitos que lo acercan a Dios cada día." },
            ],
            apoyo: "Las decisiones importantes se toman antes de la tentación, no en medio de ella",
            ref: "Daniel 1:8",
            explica: "Como Daniel, que propuso en su corazón no contaminarse, el joven decide antes de la tentación, no en medio de ella.",
          },
          {
            caso: "Una joven de 16 años te dice: Por las noches me quedo en el teléfono hasta tarde, y veo cosas que no me hacen bien. Mañana veré qué hago.",
            pregunta: "¿Qué le propones?",
            opciones: [
              { texto: "Que decida hoy dejar el teléfono fuera del cuarto a una hora fija.", bien: true, explica: "Las decisiones importantes se toman antes de la tentación; y en el plan del ejemplo, cada noche se deja el teléfono fuera del cuarto a una hora fija." },
              { texto: "Que siga igual y, cuando aparezca algo malo, decida en ese momento.", explica: "Las decisiones importantes se toman antes de la tentación, no en medio de ella." },
              { texto: "Que no se preocupe: lo que ve en el teléfono no tiene que ver con su fe.", explica: "Cuidar el teléfono y las redes es una disciplina del joven discípulo: nada que no haría delante de Jesús." },
              { texto: "Que espere al próximo culto, a ver si siente ganas de cambiar.", explica: "La fe no se sostiene con emociones, sino con hábitos; y la decisión se toma antes de la tentación." },
            ],
            apoyo: "Cuidar el teléfono y las redes: horarios sin pantalla, y nada que no haría delante de Jesús",
            ref: "Daniel 1:8",
            explica: "Como Daniel, el joven decide antes de la tentación: cuidar el teléfono y las redes, con horarios sin pantalla y nada que no haría delante de Jesús, es una disciplina del joven discípulo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "No le des a un joven un plan que tú no vives. Arma el plan con él, empieza con poco y ve sumando, y celebra cada paso que da",
            ref: "1 Timoteo 4:7-8",
            titulo: "Después del campamento",
            relato: [
              "Eres mentor de Andrés, de dieciséis años. Volvió del campamento muy emocionado y te dice: Ahora sí voy a leer la Biblia tres horas cada día.",
              "Tú sabes que un joven puede emocionarse mucho en un campamento y olvidarlo todo en dos semanas.",
              "Le propones armar juntos un plan semanal de vida espiritual.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezan el plan?",
                opciones: [
                  { texto: "Lo arman juntos, empiezan con poco y van sumando.", bien: true, explica: "Así se arma el plan: con el joven, empezando con poco y sumando de a poco." },
                  { texto: "Le das tú un plan de tres horas diarias, ya listo y sin cambios.", explica: "No se le da al joven un plan hecho: se arma con él, se empieza con poco y se va sumando." },
                  { texto: "Le dices que no haga plan: con la emoción del campamento le basta.", explica: "Lo que sostiene la fe en el tiempo no son las emociones, sino los hábitos que lo acercan a Dios cada día." },
                ],
                apoyo: "Arma el plan con él, empieza con poco y ve sumando",
                explica: "No se le da al joven un plan hecho: se arma con él, se empieza con poco y se va sumando.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué ponen para cada mañana?",
                opciones: [
                  { texto: "Diez minutos: leer un capítulo de un evangelio y orar por el día.", bien: true, explica: "Cada mañana, diez minutos antes de la escuela: leer un capítulo de un evangelio y orar por el día." },
                  { texto: "Tres horas de lectura antes de la escuela, para empezar fuerte.", explica: "El plan empieza con poco y va sumando: diez minutos cada mañana." },
                  { texto: "Nada en la mañana: la fe se sostiene con lo que sintió en el campamento.", explica: "La fe no se sostiene con las emociones, sino con los hábitos de cada día." },
                ],
                apoyo: "Cada mañana, diez minutos antes de la escuela: leer un capítulo de un evangelio y orar por el día",
                explica: "En el plan del ejemplo, cada mañana hay diez minutos antes de la escuela para leer un capítulo de un evangelio y orar por el día.",
              },
              {
                tipo: "situacion",
                pregunta: "Andrés te cuenta que se acuesta tarde mirando el teléfono. ¿Qué agregan al plan?",
                opciones: [
                  { texto: "Dejar el teléfono fuera del cuarto cada noche, a una hora fija.", bien: true, explica: "Cada noche: dejar el teléfono fuera del cuarto a una hora fija." },
                  { texto: "Nada: el teléfono no tiene que ver con su vida espiritual.", explica: "Cuidar el teléfono y las redes es una de las disciplinas del joven discípulo." },
                  { texto: "Que lo use hasta tarde, pero que mire solo videos de la iglesia.", explica: "Cuidar el teléfono incluye horarios sin pantalla: cada noche, el teléfono queda fuera del cuarto a una hora fija." },
                ],
                apoyo: "Cada noche: dejar el teléfono fuera del cuarto a una hora fija",
                explica: "Cuidar el teléfono y las redes es una disciplina: horarios sin pantalla, y nada que no haría delante de Jesús.",
              },
              {
                tipo: "situacion",
                pregunta: "A las dos semanas, Andrés falla un día y te dice que ya no sirve para esto. ¿Qué le dices?",
                opciones: [
                  { texto: "Que no abandone: que empiece de nuevo al día siguiente.", bien: true, explica: "Si falla un día, no abandona: empieza de nuevo al día siguiente." },
                  { texto: "Que tiene razón: si ya falló un día, lo mejor es que deje el plan.", explica: "Si falla un día, no abandona: empieza de nuevo al día siguiente." },
                  { texto: "Que compense: mañana tendrá que leer el doble de capítulos.", explica: "El plan del ejemplo no pide compensar: si falla un día, empieza de nuevo al día siguiente." },
                ],
                apoyo: "Si falla un día, no abandona: empieza de nuevo al día siguiente",
                explica: "Si falla un día, no abandona: empieza de nuevo al día siguiente. Y el mentor celebra cada paso que da.",
              },
              {
                tipo: "explica",
                apoyo: "No le des a un joven un plan que tú no vives",
                clave: {
                  id: "pr-juventud-1-5-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué cuidados tienes tú, como mentor, al preparar el plan con Andrés?",
                  ideas: [
                    { id: "vives", peso: 50, negativa: true, texto: "No darle un plan que yo mismo no vivo.", formas: ["(vivo|vives|vive|viva|vivir) (yo|primero)", "que (yo|tu|el|uno) no (vivo|vives|vive|viva)", "no (vivo|vives|vive|viva)", "(dar|doy|dando|de|ser|soy) ejemplo"] },
                    { id: "poco", peso: 50, texto: "Armarlo con él, empezar con poco, ir sumando y celebrar cada paso.", formas: ["(armar|armarlo|armo|armamos|arme|hacer|hacerlo|hago|hacemos) con", "juntos", "con poco", "(empezar|empiezo|empieza|empezamos|empezar|comenzar|comenzamos|comienzo) poco", "(ir|voy|vamos|van) sumando", "sumando", "celebr*", "cada paso"] },
                  ],
                  modelo: "No le doy un plan que yo no vivo. Lo armamos juntos, empezamos con poco y vamos sumando, y celebro cada paso que da Andrés.",
                },
              },
            ],
          },
          {
            apoyo: "Un plan semanal sencillo, armado con su mentor, sostiene su fe más que las emociones",
            ref: "Marcos 1:35",
            titulo: "El plan de Camila",
            relato: [
              "Eres mentora de Camila, de dieciséis años. Ella quiere crecer en su fe, pero dice que nunca le duran los hábitos.",
              "Este domingo se reúnen después del culto, en un lugar visible de la iglesia, para armar juntas su plan semanal.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué ponen para los lunes?",
                opciones: [
                  { texto: "Aprender un versículo nuevo y repasar el de la semana anterior.", bien: true, explica: "Los lunes: aprender un versículo nuevo y repasar el de la semana anterior." },
                  { texto: "Memorizar un capítulo entero cada lunes, aunque le cueste mucho.", explica: "El plan empieza con poco y va sumando: un versículo nuevo cada lunes." },
                  { texto: "Nada: memorizar versículos no ayuda a una joven a crecer en su fe.", explica: "Memorizar versículos para tenerlos en el corazón es una de las disciplinas del joven discípulo." },
                ],
                apoyo: "Los lunes: aprender un versículo nuevo y repasar el de la semana anterior",
                explica: "Memorizar versículos para tenerlos en el corazón es una disciplina: en el plan del ejemplo, un versículo nuevo cada lunes.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo incluyen el congregarse en su semana?",
                opciones: [
                  { texto: "El grupo pequeño los miércoles y el culto con la iglesia el domingo.", bien: true, explica: "Congregarse es la reunión de la iglesia y el grupo pequeño: en el plan, los miércoles el grupo y los domingos el culto." },
                  { texto: "Solo el grupo pequeño, porque así ya no necesita ir al culto de la iglesia.", explica: "Congregarse es la reunión de la iglesia y también el grupo pequeño." },
                  { texto: "Que vea algún culto por internet cuando tenga tiempo, sin día fijo.", explica: "En el plan del ejemplo, congregarse tiene sus días: el grupo pequeño los miércoles y el culto los domingos." },
                ],
                apoyo: "Congregarse: la reunión de la iglesia y el grupo pequeño",
                explica: "En el plan del ejemplo, los miércoles son del grupo pequeño y los domingos, del culto con la iglesia.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué ponen para los sábados?",
                opciones: [
                  { texto: "Servir con el equipo de jóvenes o con su familia en algo concreto.", bien: true, explica: "Los sábados: servir con el equipo de jóvenes o con su familia en algo concreto." },
                  { texto: "Descansar de todo lo de la iglesia, porque ya fue durante la semana.", explica: "Servir, usar sus dones en la iglesia y en el barrio, es una de las disciplinas del joven discípulo." },
                  { texto: "Pensar en servir algún día, cuando sea más grande y tenga tiempo.", explica: "Los jóvenes son parte de la iglesia de hoy: en el plan, los sábados sirve en algo concreto." },
                ],
                apoyo: "Los sábados: servir con el equipo de jóvenes o con su familia en algo concreto",
                explica: "Servir es una disciplina del joven discípulo: en el plan del ejemplo, los sábados sirve en algo concreto.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hace Camila los domingos con su mentora?",
                opciones: [
                  { texto: "Le cuenta cómo le fue con el plan durante la semana.", bien: true, explica: "Los domingos: el culto con la iglesia, y contarle a su mentor cómo le fue con el plan." },
                  { texto: "Le muestra que cumplió todo, para no recibir un regaño.", explica: "El mentor no está para regañar: celebra cada paso que da el joven." },
                  { texto: "No le cuenta nada, porque el plan es un asunto solo de ella.", explica: "El plan se arma con el mentor, y los domingos el joven le cuenta cómo le fue." },
                ],
                apoyo: "Los domingos: el culto con la iglesia, y contarle a su mentor cómo le fue con el plan",
                explica: "Cada domingo, el joven le cuenta a su mentor cómo le fue con el plan, y el mentor celebra cada paso que da.",
              },
              {
                tipo: "explica",
                apoyo: "Lo que sostiene la fe en el tiempo no son las emociones, sino los hábitos que lo acercan a Dios cada día",
                clave: {
                  id: "pr-juventud-1-5-a6-2",
                  tipo: "corta",
                  pregunta: "Camila te pregunta para qué sirve un plan, si ella ya se siente cerca de Dios en el culto. ¿Qué le respondes?",
                  ideas: [
                    { id: "habitos", peso: 50, texto: "Que lo que sostiene la fe en el tiempo no son las emociones, sino los hábitos que la acercan a Dios cada día.", formas: ["habito*", "costumbre*", "cada dia", "todos los dias", "sostien* (la|su|mi|tu) fe", "(no|ni) (son|es|basta|bastan) (las|la) (emocion|emociones|sentimiento|sentimientos)"] },
                    { id: "entrenar", peso: 50, texto: "Que el joven entrena su vida espiritual, como un deportista su cuerpo: ejercitarse para la piedad aprovecha para todo.", formas: ["entren*", "ejercit*", "deportista", "atleta", "piedad"] },
                  ],
                  errores: [
                    { id: "emociones", texto: "Las emociones no sostienen la fe en el tiempo: la sostienen los hábitos de cada día.", formas: ["basta con sentir*", "basta con (la|las) emocion*", "(las|la) emocion* (sostiene|sostienen) (la|su) fe"], anula: "habitos" },
                  ],
                  modelo: "Que sentirse cerca de Dios es bueno, pero lo que sostiene la fe en el tiempo no son las emociones, sino los hábitos de cada día. Así como un deportista entrena su cuerpo, ella entrena su vida espiritual.",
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
            apoyo: "Las disciplinas del joven discípulo son leer la Biblia, orar, memorizar, congregarse, servir y cuidar el uso del teléfono y las redes",
            ref: "Salmos 119:9-11",
            clave: {
              id: "pr-juventud-1-5-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo vive un joven discípulo la lectura de la Biblia, la oración y la memorización de versículos?",
              ideas: [
                { id: "leer", peso: 34, texto: "Lee la Biblia cada día, con un plan sencillo.", formas: ["cada dia", "todos los dias", "diario", "diariamente", "plan sencillo", "con un plan", "un capitulo"] },
                { id: "orar", peso: 33, texto: "Ora en un tiempo y un lugar fijos, y también durante el día.", formas: ["lugar fijo*", "tiempo fijo*", "hora fija", "mismo lugar", "durante el dia", "todo el dia", "(hablar|habla|hablando) con dios", "muy de manana", "cada manana", "por la manana"] },
                { id: "memorizar", peso: 33, texto: "Memoriza versículos para tenerlos en el corazón.", formas: ["en el corazon", "(su|mi|tu) corazon", "de memoria", "para no pecar", "guardar* (la|tu|su) palabra", "(aprend*|repas*) (un|los|el) versiculo*"] },
              ],
              modelo: "Lee la Biblia cada día, con un plan sencillo. Ora en un tiempo y un lugar fijos, y también durante el día. Y memoriza versículos para tenerlos en el corazón, para no pecar contra Dios.",
            },
          },
          {
            apoyo: "Servir: usar sus dones en la iglesia y en el barrio",
            ref: "1 Timoteo 4:7-8",
            clave: {
              id: "pr-juventud-1-5-a7-2",
              tipo: "corta",
              pregunta: "¿Cómo vive un joven discípulo el congregarse, el servir y el cuidado del teléfono y las redes?",
              ideas: [
                { id: "congregarse", peso: 34, texto: "Se congrega en la reunión de la iglesia y en el grupo pequeño.", formas: ["grupo pequeno", "(culto|reunion) de la iglesia", "la reunion", "el culto", "(va|ir|asiste|asistir) (al|a) (culto|iglesia|reunion)"] },
                { id: "servir", peso: 33, texto: "Sirve con sus dones en la iglesia y en el barrio.", formas: ["(sus|los|mis|tus) dones", "en el barrio", "(usa|usar|usando) (sus|los) (dones|talentos)", "talento*"] },
                { id: "telefono", peso: 33, negativa: true, texto: "Cuida el teléfono y las redes: horarios sin pantalla y nada que no haría delante de Jesús.", formas: ["sin pantalla*", "horario*", "hora fija", "delante de jesus", "fuera del cuarto", "(nada|algo) que no (haria|hiciera)"] },
              ],
              modelo: "Se congrega en la reunión de la iglesia y en el grupo pequeño. Sirve con sus dones en la iglesia y en el barrio. Y cuida el teléfono y las redes, con horarios sin pantalla y nada que no haría delante de Jesús.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Del discípulo al que hace discípulos
    "juventud-1-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuándo termina el discipulado de un joven?", reverso: "Cuando ese joven ayuda a otro a seguir a Jesús.", apoyo: "Termina cuando ese joven ayuda a otro a seguir a Jesús" },
              { frente: "¿Qué mandó hacer Jesús: asistentes o discípulos?", reverso: "Discípulos: «id, y haced discípulos a todas las naciones».", apoyo: "Jesús no mandó hacer asistentes, sino discípulos: «id, y haced discípulos a todas las naciones»" },
              { frente: "¿Qué prometió Jesús en Mateo 28:20?", reverso: "«yo estoy con vosotros todos los días».", apoyo: "Y prometió: «yo estoy con vosotros todos los días»" },
              { frente: "¿Cuántas generaciones hay en 2 Timoteo 2:2?", reverso: "Cuatro: Pablo, Timoteo, los hombres fieles y los otros.", apoyo: "En un solo versículo hay cuatro generaciones: Pablo, Timoteo, los hombres fieles y los otros" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué les encarga Timoteo a los hombres fieles, según 2 Timoteo 2:2?", reverso: "Lo que oyó de Pablo, para que sean idóneos para enseñar también a otros.", apoyo: "Pablo pensó en una cadena: «Lo que has oído de mí ante muchos testigos, esto encarga a hombres fieles que sean idóneos para enseñar también a otros»" },
              { frente: "¿Cuál es la meta, según Colosenses 1:28?", reverso: "Presentar perfecto en Cristo Jesús a todo hombre: cada joven, maduro en Cristo.", apoyo: "La meta es clara: «a fin de presentar perfecto en Cristo Jesús a todo hombre»" },
              { frente: "Según Mateo 28:20, ¿qué se enseña a los discípulos?", reverso: "Que guarden todas las cosas que Jesús mandó.", apoyo: "«enseñándoles que guarden todas las cosas que os he mandado»" },
              { frente: "¿Qué pasa con la obra cuando un joven ayuda a otro a seguir a Jesús?", reverso: "Se multiplica.", apoyo: "Así se multiplica la obra" },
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
            consigna: "Completa cómo quería Pablo que siguiera el discipulado.",
            texto: "Pablo pensó en una [[cadena]]: lo que Timoteo oyó, lo encarga a hombres [[fieles]] que puedan enseñar también a [[otros]].",
            distractores: ["escalera", "famosos", "nadie"],
            errores: {
              escalera: "Pablo pensó en una cadena: cada generación enseña a la siguiente.",
              famosos: "Pablo pidió encargarlo a hombres fieles, que sean idóneos para enseñar también a otros.",
              nadie: "Los hombres fieles enseñan también a otros: así sigue la cadena.",
            },
            apoyo: "Pablo pensó en una cadena de cuatro generaciones y en presentar perfecto en Cristo a todo hombre",
            ref: "2 Timoteo 2:2",
            explica: "Pablo pensó en una cadena: lo que Timoteo oyó de él debía encargarlo a hombres fieles, idóneos para enseñar también a otros. En un solo versículo hay cuatro generaciones.",
          },
          {
            consigna: "Completa cuántas generaciones hay en 2 Timoteo 2:2, y cuáles son.",
            texto: "En un solo [[versículo]] hay cuatro generaciones: [[Pablo]], Timoteo, los hombres [[fieles]] y los otros.",
            distractores: ["capítulo", "Pedro", "ricos"],
            errores: {
              "capítulo": "Las cuatro generaciones están en un solo versículo: 2 Timoteo 2:2.",
              Pedro: "La cadena empieza con Pablo, que le escribe a Timoteo.",
              ricos: "Pablo pidió encargarlo a hombres fieles, idóneos para enseñar también a otros.",
            },
            apoyo: "En un solo versículo hay cuatro generaciones: Pablo, Timoteo, los hombres fieles y los otros",
            ref: "2 Timoteo 2:2",
            explica: "En 2 Timoteo 2:2 hay cuatro generaciones: Pablo, que enseñó a Timoteo; Timoteo, que lo encarga a hombres fieles; y los hombres fieles, que enseñarán también a otros.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la cadena de discipulado: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En 2 Timoteo 2:2 hay cuatro generaciones: Pablo, Timoteo, los hombres fieles y los otros.", verdad: true, explica: "«esto encarga a hombres fieles que sean idóneos para enseñar también a otros»: en un solo versículo hay cuatro generaciones.", apoyo: "En un solo versículo hay cuatro generaciones: Pablo, Timoteo, los hombres fieles y los otros", ref: "2 Timoteo 2:2" },
              { texto: "El discipulado de un joven termina cuando él crece en su fe.", verdad: false, explica: "El discipulado no termina cuando un joven crece en su fe: termina cuando ese joven ayuda a otro a seguir a Jesús.", apoyo: "El discipulado no termina cuando un joven crece en su fe" },
              { texto: "Jesús mandó hacer asistentes que llenen las reuniones.", verdad: false, explica: "Jesús no mandó hacer asistentes, sino discípulos: «id, y haced discípulos a todas las naciones».", apoyo: "Jesús no mandó hacer asistentes, sino discípulos", ref: "Mateo 28:19-20" },
            ],
          },
          {
            consigna: "Sobre la meta del discipulado: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La meta es presentar perfecto en Cristo a cada joven, uno por uno.", verdad: true, explica: "«a fin de presentar perfecto en Cristo Jesús a todo hombre»: cada joven, uno por uno, maduro en Cristo.", apoyo: "Cada joven, uno por uno, maduro en Cristo", ref: "Colosenses 1:28" },
              { texto: "Jesús prometió estar con los que hacen discípulos todos los días.", verdad: true, explica: "Jesús prometió: «yo estoy con vosotros todos los días».", apoyo: "Y prometió: «yo estoy con vosotros todos los días»", ref: "Mateo 28:20" },
              { texto: "Cuando un joven ayuda a otro a seguir a Jesús, la obra se detiene.", verdad: false, explica: "Es al revés: así se multiplica la obra. El discipulado se completa cuando el joven ayuda a otro a seguir a Jesús.", apoyo: "Así se multiplica la obra" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena las etapas del camino de discipulado, de la primera a la última.",
            pasos: [
              "Conocer: escucha el evangelio, recibe a Cristo y conoce a la iglesia",
              "Crecer: entra en un grupo pequeño, aprende las disciplinas y tiene un mentor",
              "Servir: usa sus dones en un equipo del ministerio",
              "Multiplicar: acompaña a otro joven o ayuda a dirigir un grupo",
            ],
            apoyo: "Un camino de discipulado ayuda a que cada joven avance: conocer, crecer, servir y multiplicar",
            explica: "El camino tiene cuatro etapas: conocer, crecer, servir y multiplicar. No es una escalera rígida: cada joven avanza a su ritmo.",
          },
          {
            consigna: "Ordena los pasos para armar el camino de discipulado en tu ministerio juvenil, como los da el ejemplo de la lección.",
            pasos: [
              "Nombrar cada etapa: conocer, crecer, servir y multiplicar",
              "Poner una puerta de entrada a cada etapa",
              "Hacer una lista de los jóvenes y anotar en qué etapa está cada uno",
              "Invitar a cada joven al paso que sigue, con una conversación personal",
              "Formar a los que multiplican con un taller cada trimestre",
              "Revisar cada seis meses cuántos avanzaron y quiénes se estancaron",
            ],
            apoyo: "Paso 6, revisar cada seis meses: cuántos avanzaron, quiénes se estancaron y por qué",
            explica: "Primero se nombran las etapas y se pone una puerta de entrada a cada una; después se hace la lista de los jóvenes, se invita a cada uno al paso que sigue, se forma a los que multiplican y, cada seis meses, se revisa.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "¿Cuál es la puerta de entrada de cada etapa del camino? Une cada etapa con su puerta.",
            pares: [
              ["Conocer", "La reunión grande"],
              ["Crecer", "El grupo pequeño"],
              ["Servir", "Un equipo de servicio"],
              ["Multiplicar", "Un taller para nuevos líderes"],
            ],
            apoyo: "Paso 2, poner una puerta de entrada a cada etapa: la reunión grande, el grupo pequeño, un equipo de servicio y un taller para nuevos líderes",
            explica: "Cada etapa tiene su puerta de entrada: para conocer, la reunión grande; para crecer, el grupo pequeño; para servir, un equipo de servicio; y para multiplicar, un taller para nuevos líderes.",
          },
          {
            consigna: "¿En qué etapa del camino está cada joven? Une a cada uno con su etapa.",
            pares: [
              ["Lucas acaba de recibir a Cristo y es nuevo en la iglesia", "Conocer"],
              ["Sara entró en un grupo pequeño y ya tiene una mentora", "Crecer"],
              ["Iván usa sus dones en un equipo del ministerio", "Servir"],
              ["Elena acompaña a una joven menor que ella", "Multiplicar"],
            ],
            apoyo: "Conocer: el joven escucha el evangelio, recibe a Cristo y empieza a conocer a la iglesia",
            explica: "Recibir a Cristo y empezar a conocer la iglesia es conocer; entrar en un grupo pequeño y tener un mentor es crecer; usar sus dones en un equipo es servir; y acompañar a otro joven es multiplicar.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 6, revisar cada seis meses: cuántos avanzaron, quiénes se estancaron y por qué",
            ref: "2 Timoteo 2:2",
            titulo: "La revisión de los seis meses",
            relato: [
              "Eres líder de jóvenes. Hace seis meses armaste el camino de discipulado e hiciste la lista de tus cuarenta jóvenes, con la etapa de cada uno.",
              "Hoy revisas la lista: doce pasaron de conocer a crecer, ocho sirven en un equipo y solo dos acompañan a otro joven. Quince siguen igual que hace seis meses, siempre sentados en la reunión.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué miras en la revisión?",
                opciones: [
                  { texto: "Cuántos avanzaron, quiénes se estancaron y por qué.", bien: true, explica: "Paso 6, revisar cada seis meses: cuántos avanzaron, quiénes se estancaron y por qué." },
                  { texto: "Solo cuántos jóvenes vinieron a la reunión cada semana.", explica: "Contar a los que vienen no basta: la revisión mira cuántos avanzaron, quiénes se estancaron y por qué." },
                  { texto: "Quién tiene la culpa de que algunos jóvenes no avanzaran.", explica: "La revisión no busca culpables: mira cuántos avanzaron, quiénes se estancaron y por qué." },
                ],
                apoyo: "Paso 6, revisar cada seis meses: cuántos avanzaron, quiénes se estancaron y por qué",
                explica: "Cada seis meses se revisa el camino: cuántos avanzaron, quiénes se estancaron y por qué.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con los quince que siguen sentados en la reunión?",
                opciones: [
                  { texto: "Invito a cada uno al paso que sigue, con una conversación personal.", bien: true, explica: "Paso 4, invitar a cada joven al paso que sigue, con una conversación personal." },
                  { texto: "Los dejo así: el camino es una escalera, y no todos sirven para subir.", explica: "El camino no es una escalera rígida: cada joven avanza a su ritmo, pero nadie debería quedarse siempre sentado." },
                  { texto: "Les anuncio en la reunión grande que todos tienen que avanzar ya.", explica: "A cada joven se lo invita al paso que sigue con una conversación personal." },
                ],
                apoyo: "Paso 4, invitar a cada joven al paso que sigue, con una conversación personal",
                explica: "El camino ayuda a que nadie se quede siempre sentado en la reunión, sin crecer ni servir: se invita a cada joven al paso que sigue, con una conversación personal.",
              },
              {
                tipo: "situacion",
                pregunta: "Solo dos jóvenes acompañan a otro. ¿Qué haces para que haya más que multipliquen?",
                opciones: [
                  { texto: "Un taller cada trimestre para los que acompañan a otros.", bien: true, explica: "Paso 5, formar a los que multiplican: un taller cada trimestre para los jóvenes que acompañan a otros." },
                  { texto: "Nada: con que sirvan en un equipo, el discipulado ya está completo.", explica: "El discipulado se completa cuando el joven ayuda a otro a seguir a Jesús." },
                  { texto: "Acompañar yo a todos los jóvenes, para no tener que formar a nadie.", explica: "Un líder juvenil deja un ministerio fuerte solo si formó a otros." },
                ],
                apoyo: "Paso 5, formar a los que multiplican: un taller cada trimestre para los jóvenes que acompañan a otros",
                explica: "El discipulado se completa cuando el joven ayuda a otro a seguir a Jesús: por eso se forma a los que multiplican.",
              },
              {
                tipo: "explica",
                apoyo: "El discipulado se completa cuando el joven ayuda a otro a seguir a Jesús",
                clave: {
                  id: "pr-juventud-1-6-a6-1",
                  tipo: "corta",
                  pregunta: "Según tu revisión, ¿está tu ministerio formando discípulos que hacen discípulos? Explica por qué.",
                  ideas: [
                    { id: "pocos", peso: 50, texto: "Todavía poco: solo dos acompañan a otro joven, y el discipulado se completa cuando el joven ayuda a otro a seguir a Jesús.", formas: ["solo dos", "(dos|pocos) (acompanan|multiplican)", "pocos multiplican", "todavia (no|poco)", "(ayuda|ayudan|ayude|ayuden) a otro", "acompan* a otro", "se completa", "multiplic*"] },
                    { id: "estancados", peso: 50, texto: "Y quince siguen sentados, sin crecer ni servir: hay que invitarlos al paso que sigue.", formas: ["quince", "estanc*", "sentados", "sin crecer", "(paso|etapa) que sigue", "siguiente (paso|etapa)", "invit*"] },
                  ],
                  modelo: "Todavía poco: solo dos jóvenes acompañan a otro, y el discipulado se completa cuando el joven ayuda a otro a seguir a Jesús. Además, quince siguen sentados en la reunión, sin crecer ni servir, y hay que invitarlos al paso que sigue.",
                },
              },
            ],
          },
          {
            apoyo: "Un líder juvenil que se va deja un ministerio fuerte solo si formó a otros",
            ref: "2 Timoteo 2:2",
            titulo: "¿Quién podría hacer lo que yo hago?",
            relato: [
              "Eres líder de jóvenes desde hace cinco años. Tú predicas, diriges los grupos pequeños y organizas todo, y el ministerio parece fuerte.",
              "El pastor te pregunta qué pasaría con los jóvenes si un día tuvieras que mudarte a otra ciudad.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué pregunta te haces, como pide la lección?",
                opciones: [
                  { texto: "¿Quién podría hacer lo que yo hago en el ministerio?", bien: true, explica: "Pregúntate cada año: ¿quién podría hacer lo que yo hago?" },
                  { texto: "¿Cómo consigo hacer todavía más cosas yo solo?", explica: "Un líder juvenil que se va deja un ministerio fuerte solo si formó a otros." },
                  { texto: "¿Cuántos jóvenes más vendrán a la reunión el año que viene?", explica: "La pregunta de cada año es quién podría hacer lo que yo hago." },
                ],
                apoyo: "Pregúntate cada año: ¿quién podría hacer lo que yo hago?",
                explica: "Un líder juvenil que se va deja un ministerio fuerte solo si formó a otros: por eso se pregunta cada año quién podría hacer lo que él hace.",
              },
              {
                tipo: "situacion",
                pregunta: "Te das cuenta de que nadie más podría dirigir los grupos. ¿Qué haces?",
                opciones: [
                  { texto: "Empiezo a formar a algunos jóvenes que acompañen y dirijan grupos.", bien: true, explica: "Multiplicar es acompañar a otro joven o ayudar a dirigir un grupo: el líder forma a otros que puedan hacerlo." },
                  { texto: "Sigo dirigiendo yo todos los grupos, porque así me salen mucho mejor.", explica: "El ministerio que depende de un líder que hace todo no forma discípulos que hacen discípulos." },
                  { texto: "Cierro los grupos pequeños, para que dependan solo de la reunión.", explica: "Los grupos pequeños son la puerta de entrada de la etapa de crecer." },
                ],
                apoyo: "Multiplicar: acompaña a otro joven o ayuda a dirigir un grupo",
                explica: "Multiplicar es acompañar a otro joven o ayudar a dirigir un grupo: el líder forma a otros que puedan hacerlo.",
              },
              {
                tipo: "situacion",
                pregunta: "Según 2 Timoteo 2:2, ¿a quiénes eliges para formar?",
                opciones: [
                  { texto: "A jóvenes fieles, que puedan enseñar también a otros.", bien: true, explica: "Pablo pidió encargarlo «a hombres fieles que sean idóneos para enseñar también a otros»." },
                  { texto: "A los que más hablan en el grupo, aunque no sean fieles en nada.", explica: "Pablo pidió encargarlo a fieles que sean idóneos para enseñar también a otros." },
                  { texto: "A nadie: mejor esperar a que llegue un líder de afuera.", explica: "Un líder juvenil que se va deja un ministerio fuerte solo si formó a otros." },
                ],
                apoyo: "esto encarga a hombres fieles que sean idóneos para enseñar también a otros",
                explica: "Como en la cadena de 2 Timoteo 2:2, el líder forma a fieles que puedan enseñar también a otros.",
              },
              {
                tipo: "explica",
                apoyo: "Un líder juvenil que se va deja un ministerio fuerte solo si formó a otros. Pregúntate cada año: ¿quién podría hacer lo que yo hago?",
                clave: {
                  id: "pr-juventud-1-6-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué le respondes al pastor sobre el futuro del ministerio, y qué vas a cambiar?",
                  ideas: [
                    { id: "formo", peso: 50, texto: "Que el ministerio queda fuerte solo si formé a otros: hoy depende de mí.", formas: ["form* otros", "depend* de mi", "(hacer|hagan|haga) lo que hago", "sin mi", "si me voy", "(se|lo) (cae|caeria|acaba|acabaria)"] },
                    { id: "cambio", peso: 50, texto: "Voy a formar a jóvenes fieles que acompañen a otros y ayuden a dirigir los grupos.", formas: ["dirij* grupo*", "dirig* grupo*", "ayud* a dirigir", "acompan* otro*", "taller", "fieles", "deleg*"] },
                  ],
                  modelo: "Que hoy el ministerio depende de mí, y solo quedará fuerte si formo a otros. Voy a formar a jóvenes fieles que acompañen a otros y ayuden a dirigir los grupos, para que alguien pueda hacer lo que yo hago.",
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
            apoyo: "En un solo versículo hay cuatro generaciones: Pablo, Timoteo, los hombres fieles y los otros",
            ref: "2 Timoteo 2:2",
            clave: {
              id: "pr-juventud-1-6-a7-1",
              tipo: "corta",
              pregunta: "Explica la cadena de discipulado de 2 Timoteo 2:2.",
              ideas: [
                { id: "cadena", peso: 50, texto: "Lo que Timoteo oyó de Pablo debía encargarlo a hombres fieles, idóneos para enseñar también a otros.", formas: ["fieles", "idone*", "ensen* tambien", "ensen* a otros", "encarg*", "lo que (oyo|escucho|aprendio)"] },
                { id: "generaciones", peso: 50, texto: "En un solo versículo hay cuatro generaciones: Pablo, Timoteo, los hombres fieles y los otros.", formas: ["generacion*", "cuatro", "(enseno|ensena|ensenaba|paso) a timoteo", "timoteo a (los|otros)", "y (ellos|estos) a otros"] },
              ],
              modelo: "Pablo le enseñó a Timoteo, y Timoteo debía encargar lo que oyó a hombres fieles, idóneos para enseñar también a otros. Así, en un solo versículo hay cuatro generaciones: Pablo, Timoteo, los fieles y los otros.",
            },
          },
          {
            apoyo: "El discipulado se completa cuando el joven ayuda a otro a seguir a Jesús",
            ref: "Mateo 28:19-20",
            clave: {
              id: "pr-juventud-1-6-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice que su meta es tener la reunión llena de jóvenes. ¿Qué le enseñan Mateo 28 y 2 Timoteo 2:2 sobre la meta del discipulado?",
              ideas: [
                { id: "discipulos", peso: 50, texto: "Que Jesús no mandó hacer asistentes, sino discípulos que guarden todo lo que él mandó.", formas: ["hacer discipulos", "haced discipulos", "sino discipulos", "(guarden|obedezcan|cumplan) todo", "que guarden", "maduro* en cristo", "perfecto en cristo"] },
                { id: "cadena", peso: 50, texto: "Que el discipulado se completa cuando el joven ayuda a otro a seguir a Jesús: así sigue la cadena y se multiplica la obra.", formas: ["(ayuda|ayudan|ayude|ayuden|ayudar) a otro", "ensen* tambien", "ensen* a otros", "multiplic*", "cadena", "generacion*", "se completa", "fieles"] },
              ],
              errores: [
                { id: "llena", texto: "Jesús no mandó hacer asistentes, sino discípulos.", formas: ["tiene razon", "basta con llenar", "basta con tener", "lo importante es llenar"], anula: "discipulos" },
              ],
              modelo: "Que Jesús no mandó hacer asistentes, sino discípulos que guarden todo lo que él mandó. Y el discipulado se completa cuando el joven ayuda a otro a seguir a Jesús, como en la cadena de 2 Timoteo 2:2.",
            },
          },
        ],
      },
    ],
  },
};
