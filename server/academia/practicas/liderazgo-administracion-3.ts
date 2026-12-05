/**
 * Las prácticas de la materia `liderazgo-administracion-3` (especialidad «Liderazgo y administración»), «Equipos y
 * voluntarios». Hechas solo con lo que dice cada lección (server/academia/contenido/liderazgo-administracion-3.ts), con
 * la guía de docs/academia-practicas.md.
 *
 * Materia práctica: las situaciones son de quien recluta, forma y cuida a los equipos de voluntarios de la iglesia, y las
 * buenas opciones son los pasos que da la lección en sus ejemplos resueltos (el mapa de servicio, la descripción de un
 * puesto, la selección para un puesto delicado, el plan de capacitación, la conversación anual y la revisión legal). En
 * la selección de los que sirven con menores y cuando un voluntario falla, la opción buena es la de la lección. El plazo
 * de Texas para reportar el abuso de un menor va como lo dice la lección: toda persona, de inmediato; los profesionales,
 * a más tardar en 24 horas. Lo legal es una guía general, no un consejo legal. No se repiten las actividades de
 * «Liderazgo II» (Nivel 5), «Liderazgo juvenil» (Juventud) ni «Protección de menores» y «Organizar el ministerio
 * infantil» (Niñez).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_LIDERAZGO_ADMINISTRACION_3: PracticasMateria = {
  materia: "liderazgo-administracion-3",
  mision: {
    titulo: "Cada uno en su lugar: los voluntarios de tu iglesia",
    intro:
      "El consejo de tu iglesia te nombró coordinador de voluntarios: pocos hermanos hacen casi todo, y muchos no saben dónde servir. Te toca hacer el mapa de servicio, invitar en persona con la descripción de cada puesto, ubicar a cada uno según sus dones, seleccionar con cuidado a los que sirven con niños, con el dinero o al volante, capacitar y acompañar a los nuevos, cuidar a los que se cansan y revisar que el programa esté en regla con la ley. Repasa las seis lecciones para tener cada paso listo.",
    cierre:
      "Ya sabes organizar a los que sirven: ver a cada hermano como un miembro con un don, invitar en persona, cuidar la puerta del servicio, preparar y acompañar, servir al que sirve y servir en regla. En el cuerpo de Cristo nadie sobra: «Cada uno según el don que ha recibido, minístrelo a los otros, como buenos administradores de la multiforme gracia de Dios».",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El cuerpo que sirve
    "liderazgo-administracion-3-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según 1 Corintios 12, ¿cómo colocó Dios a los miembros en el cuerpo?", reverso: "Cada uno de ellos, como él quiso.", apoyo: "Dios colocó cada miembro en el cuerpo como él quiso" },
              { frente: "¿Puede un miembro del cuerpo decirle a otro que no lo necesita?", reverso: "No: ni el ojo puede decirle a la mano que no la necesita.", apoyo: "ninguno puede decirle al otro que no lo necesita" },
              { frente: "Según Pedro, ¿qué es servir?", reverso: "Administrar lo que Dios nos dio.", apoyo: "Servir es administrar lo que Dios nos dio" },
              { frente: "Donde pocos hermanos hacen casi todo, ¿qué es lo que falta?", reverso: "No faltan manos: falta un camino claro para que cada uno encuentre su lugar.", apoyo: "No es que falten manos: falta un camino claro para que cada uno encuentre su lugar" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es organizar a los voluntarios?", reverso: "Ayudar al cuerpo de Cristo a funcionar como Dios lo diseñó.", apoyo: "Organizar a los voluntarios es ayudar al cuerpo de Cristo a funcionar como Dios lo diseñó" },
              { frente: "Según Romanos 12, ¿qué hacen los que tienen dones diferentes?", reverso: "Unos sirven, otros enseñan y otros reparten.", apoyo: "unos sirven, otros enseñan, otros reparten, y el que hace misericordia" },
              { frente: "¿Quién sobra en el cuerpo de Cristo?", reverso: "Nadie: en el cuerpo de Cristo nadie sobra.", apoyo: "En el cuerpo de Cristo nadie sobra" },
              { frente: "¿Según qué sirve cada uno, como buen administrador de la gracia de Dios?", reverso: "Según el don que recibió.", apoyo: "cada uno sirve según el don que recibió, como buen administrador de la gracia de Dios" },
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
            consigna: "Según 1 Corintios 12, ¿quién colocó a los miembros en el cuerpo, y cómo los colocó? Toca las palabras que lo dicen.",
            texto: "Mas ahora [[Dios]] ha colocado los miembros cada uno de ellos en el cuerpo, [[como él quiso]]",
            apoyo: "Dios colocó cada miembro en el cuerpo como él quiso",
            ref: "1 Corintios 12:18",
            explica: "Dios colocó a los miembros en el cuerpo, cada uno de ellos, como él quiso. Por eso cada creyente tiene un lugar para servir, y ninguno sobra.",
          },
          {
            consigna: "Según Pedro, ¿qué hace cada uno con el don que ha recibido, y como quiénes lo hace? Toca las palabras que lo dicen.",
            texto: "Cada uno según el don que ha recibido, [[minístrelo a los otros]], como [[buenos administradores]] de la multiforme gracia de Dios",
            apoyo: "Servir es administrar lo que Dios nos dio",
            ref: "1 Pedro 4:10",
            explica: "Cada uno sirve a los otros con el don que ha recibido, como buen administrador de la gracia de Dios: servir es administrar lo que Dios nos dio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre el cuerpo que sirve tiene un error. Tócala.",
            frases: [
              "Dios colocó a cada miembro en el cuerpo como él quiso.",
              "Ningún miembro puede decirle a otro que no lo necesita.",
              "En el cuerpo de Cristo hay miembros que sobran.",
              "Cada uno sirve según el don que recibió.",
            ],
            malo: 2,
            correccion: "En el cuerpo de Cristo nadie sobra: ni el ojo puede decirle a la mano que no la necesita.",
            apoyo: "En el cuerpo de Cristo nadie sobra",
            ref: "1 Corintios 12:21",
            explica: "Dios colocó cada miembro en el cuerpo como él quiso, y ninguno sobra: «Ni el ojo puede decir a la mano: No te necesito».",
          },
          {
            consigna: "Una de estas frases sobre los dones y el servicio tiene un error. Tócala.",
            frases: [
              "Según Pedro, servir es administrar lo que Dios nos dio.",
              "Según Romanos 12, todos tenemos el mismo don y servimos igual.",
              "Organizar a los voluntarios ayuda al cuerpo de Cristo a funcionar como Dios lo diseñó.",
              "El que acomoda las sillas también es parte de los que sirven.",
            ],
            malo: 1,
            correccion: "Tenemos «diferentes dones, según la gracia que nos es dada»: unos sirven, otros enseñan, otros reparten.",
            apoyo: "Tenemos «diferentes dones, según la gracia que nos es dada»: unos sirven, otros enseñan, otros reparten",
            ref: "Romanos 12:6-8",
            explica: "Romanos 12 enseña que tenemos dones diferentes: unos sirven, otros enseñan, otros reparten. Cada uno sirve según el don que recibió.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena el ciclo del voluntario, del primer paso al último.",
            pasos: [
              "Invitar en persona, con una tarea concreta",
              "Ubicar según sus dones, su gusto y su tiempo",
              "Preparar con una orientación y una capacitación",
              "Acompañar: un líder lo conoce y le avisa a tiempo",
              "Reconocer: dar las gracias en persona y celebrar",
              "Renovar: cada año, conversar si sigue, cambia o descansa",
            ],
            apoyo: "Reconocer el ciclo del voluntario: invitar, ubicar, preparar, acompañar, reconocer y renovar",
            explica: "El ciclo empieza al invitar en persona; sigue al ubicar según los dones, preparar y acompañar; después se reconoce el trabajo, y cada año se renueva: si sigue, si cambia de lugar o si descansa.",
          },
          {
            consigna: "Gloria acaba de entrar al equipo de la limpieza. Ordena lo que vive en el ciclo del voluntario, del primer paso al último.",
            pasos: [
              "El coordinador la invita en persona, con una tarea concreta",
              "La ubican según su don, su gusto y su tiempo",
              "Recibe la orientación y la capacitación para su tarea",
              "Su líder le avisa los turnos a tiempo y le pregunta cómo está",
              "Le dan las gracias en persona y celebran con el equipo",
              "Al año, conversan si sigue, si cambia de lugar o si descansa",
            ],
            apoyo: "Por eso la iglesia organiza a sus voluntarios con un ciclo: invitar en persona, ubicar según los dones, preparar, acompañar, reconocer y renovar cada año",
            explica: "Gloria vive el ciclo en su orden: la invitan en persona, la ubican, la preparan, la acompañan, le dan las gracias y, al año, conversan si sigue, si cambia de lugar o si descansa.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿En qué paso del ciclo del voluntario va cada acción: invitar, ubicar o preparar? Lleva cada frase a su grupo.",
            grupos: ["Invitar", "Ubicar", "Preparar"],
            frases: [
              { texto: "Hablarle en persona, con una tarea concreta", grupo: 0 },
              { texto: "Decirle qué tarea es y el tiempo que pide", grupo: 0 },
              { texto: "Pedírselo cara a cara, no solo con un anuncio general", grupo: 0 },
              { texto: "Mirar sus dones, su gusto y su tiempo", grupo: 1 },
              { texto: "Empezar con un paso pequeño, según sus dones", grupo: 1 },
              { texto: "Darle una orientación con la visión y las políticas", grupo: 2 },
              { texto: "Capacitarlo para la tarea que va a hacer", grupo: 2 },
            ],
            apoyo: "Invitar: en persona, con una tarea concreta, y no solo con un anuncio general",
            explica: "Invitar es hablar en persona, con una tarea concreta y el tiempo que pide; ubicar es mirar los dones, el gusto y el tiempo, empezando con un paso pequeño; y preparar es dar una orientación y una capacitación para su tarea.",
          },
          {
            consigna: "¿En qué paso del ciclo del voluntario va cada acción: acompañar, reconocer o renovar? Lleva cada frase a su grupo.",
            grupos: ["Acompañar", "Reconocer", "Renovar"],
            frases: [
              { texto: "Tener un líder que lo conoce", grupo: 0 },
              { texto: "Avisarle a tiempo cuándo le toca", grupo: 0 },
              { texto: "Preguntarle cómo está", grupo: 0 },
              { texto: "Darle las gracias en persona", grupo: 1 },
              { texto: "Celebrar lo que Dios hizo por medio del equipo", grupo: 1 },
              { texto: "Conversar cada año si sigue en su lugar", grupo: 2 },
              { texto: "Ver con él si cambia de lugar o si descansa", grupo: 2 },
            ],
            apoyo: "Acompañar: un líder que lo conoce, le avisa a tiempo y pregunta cómo está",
            explica: "Acompañar es tener un líder que lo conoce, le avisa a tiempo y pregunta cómo está; reconocer es dar las gracias en persona y celebrar lo que Dios hizo; y renovar es conversar cada año si sigue, si cambia de lugar o si descansa.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, hacer la lista de los ministerios: la bienvenida, la alabanza, el sonido, los niños, los jóvenes, la limpieza y los demás",
            situacion: "En los cultos de tu iglesia, los mismos cinco hermanos hacen casi todo. El consejo te encarga hacer el mapa de servicio, para saber cuántos voluntarios se necesitan y dónde.",
            escenas: [
              {
                id: "e1",
                narra: "Empiezas el trabajo esta semana.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Haces la lista de los ministerios de la iglesia.", valor: 2, explica: "Paso 1: hacer la lista de los ministerios: la bienvenida, la alabanza, el sonido, los niños, los jóvenes, la limpieza y los demás.", siguiente: "e2" },
                  { texto: "Pides en el culto que se anoten los que quieran ayudar.", valor: 0, explica: "Invitar es en persona, con una tarea concreta, y no solo con un anuncio general; y el mapa empieza por la lista de los ministerios.", siguiente: "e1b" },
                  { texto: "Anotas solo el ministerio de niños, que es el que más falta.", valor: 1, explica: "Los niños piden cuidado especial, pero el mapa empieza con la lista de todos los ministerios.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Se anotan pocos, y nadie sabe todavía dónde hace falta cada uno.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Vuelves al primer paso: la lista de los ministerios.", valor: 2, explica: "El mapa de servicio empieza con la lista de los ministerios, para saber cuántos se necesitan y dónde.", siguiente: "e2" },
                  { texto: "Repites el anuncio el domingo, con más fuerza que antes.", valor: 0, explica: "Un anuncio general no basta: el mapa muestra cuántos se necesitan y dónde, para invitar con orden.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya tienes la lista: la bienvenida, la alabanza, el sonido, los niños, los jóvenes y la limpieza.",
                pregunta: "¿Qué escribes en cada ministerio?",
                opciones: [
                  { texto: "Sus puestos y cuántos necesita cada domingo y cada mes.", valor: 2, explica: "Paso 2: escribir en cada uno los puestos que tiene y cuántas personas necesita cada domingo y cada mes." },
                  { texto: "El nombre de su líder, y nada más, para que él se encargue.", valor: 0, explica: "En cada ministerio se escriben los puestos que tiene y cuántas personas necesita cada domingo y cada mes." },
                  { texto: "Cuántas personas necesita, sin separar los puestos que tiene.", valor: 1, explica: "Contar a las personas ayuda, pero se escriben también los puestos que tiene cada ministerio." },
                ],
              },
              {
                id: "e3",
                narra: "Al comparar, ves cuántos voluntarios hay hoy y cuántos faltan en cada puesto.",
                pregunta: "¿Qué marcas en el mapa antes de invitar?",
                opciones: [
                  { texto: "Los puestos que piden cuidado especial: niños, dinero y transporte.", valor: 2, explica: "Paso 4: marcar los puestos que piden cuidado especial, como los niños, el dinero y el transporte." },
                  { texto: "Los puestos más fáciles, para llenarlos primero con cualquiera.", valor: 0, explica: "Se marcan los puestos que piden cuidado especial, como los niños, el dinero y el transporte." },
                  { texto: "Solo el puesto de los niños, aunque también haya dinero y transporte.", valor: 1, explica: "Los niños piden cuidado especial, y también el dinero y el transporte." },
                ],
              },
            ],
          },
          {
            apoyo: "El mapa de servicio muestra cuántos se necesitan, dónde y cuáles puestos piden cuidado especial",
            situacion: "Una iglesia vecina te pide ayuda: ya tiene la lista de sus ministerios y sus puestos, pero los mismos cinco hacen todo hasta cansarse.",
            escenas: [
              {
                id: "e1",
                narra: "Revisas el borrador del mapa: tiene los ministerios y sus puestos, pero no dice quiénes sirven hoy.",
                pregunta: "¿Qué le falta anotar?",
                opciones: [
                  { texto: "Cuántos voluntarios hay hoy y cuántos faltan.", valor: 2, explica: "Paso 3: anotar cuántos voluntarios hay hoy y cuántos faltan." },
                  { texto: "Los nombres de los que nunca han servido, para llamarles la atención.", valor: 0, explica: "Se anota cuántos voluntarios hay hoy y cuántos faltan, para invitar con orden." },
                  { texto: "Cuántos sirven hoy, pero no cuántos faltan en cada puesto.", valor: 1, explica: "Contar a los que sirven ayuda, pero también se anota cuántos faltan." },
                ],
              },
              {
                id: "e2",
                narra: "Ya saben cuántos faltan. Algunos puestos son con los niños, con el dinero de las ofrendas y con la camioneta.",
                pregunta: "¿Qué hacen con esos puestos en el mapa?",
                opciones: [
                  { texto: "Los marcan como puestos que piden cuidado especial.", valor: 2, explica: "Paso 4: marcar los puestos que piden cuidado especial, como los niños, el dinero y el transporte.", siguiente: "e3" },
                  { texto: "Los llenan primero, con los primeros que se ofrezcan.", valor: 0, explica: "Esos puestos piden cuidado especial: se marcan en el mapa, y no se llenan con el primero que llegue.", siguiente: "e2b" },
                  { texto: "Marcan los de los niños, y los del dinero los dejan igual.", valor: 1, explica: "Los niños piden cuidado especial, y también el dinero y el transporte.", siguiente: "e3" },
                ],
              },
              {
                id: "e2b",
                narra: "Un hermano que llegó hace poco se ofrece para manejar la camioneta, y otro para contar las ofrendas.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Recuerdan que el mapa marca esos puestos con cuidado especial.", valor: 2, explica: "El transporte y el dinero son puestos que piden cuidado especial: se marcan en el mapa.", siguiente: "e3" },
                  { texto: "Les dan las llaves de la camioneta y la caja de las ofrendas ese domingo.", valor: 0, explica: "Los puestos del dinero y del transporte piden cuidado especial.", siguiente: "e3" },
                ],
              },
              {
                id: "e3",
                narra: "El mapa está completo, y el consejo pregunta quién lo cuidará y cómo se usará.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Un coordinador que lo lleve al día e invite en persona por lo urgente.", valor: 2, explica: "Pasos 5 y 6: nombrar a un coordinador de voluntarios que lleve el mapa al día, y usar el mapa para invitar en persona a los que faltan, empezando por lo más urgente." },
                  { texto: "Guardarlo en un cajón del consejo y revisarlo otra vez dentro de unos años.", valor: 0, explica: "Un coordinador de voluntarios lleva el mapa al día, y el mapa se usa para invitar en persona a los que faltan." },
                  { texto: "Que el pastor lo lleve al día, e invite a los que faltan por orden alfabético.", valor: 1, explica: "Que alguien lo lleve al día ayuda, pero se nombra a un coordinador de voluntarios y se invita empezando por lo más urgente." },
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
            apoyo: "Dios colocó cada miembro en el cuerpo como él quiso, ninguno puede decirle al otro que no lo necesita, y cada uno sirve según el don que recibió, como buen administrador de la gracia de Dios",
            ref: "1 Corintios 12:18-21",
            clave: {
              id: "pr-liderazgo-administracion-3-1-a7-1",
              tipo: "corta",
              pregunta: "Con 1 Corintios 12:18-21 y 1 Pedro 4:10, explica por qué cada creyente tiene un lugar para servir.",
              ideas: [
                { id: "coloco", peso: 35, texto: "Dios colocó a cada miembro en el cuerpo como él quiso.", formas: ["dios (coloco|puso|ubico|eligio)", "como el quiso", "como quiso", "(coloco|puso|ubico) a cada", "(coloco|puso|ubico) cada", "cada miembro"] },
                { id: "sobra", peso: 30, negativa: true, texto: "Ninguno sobra: nadie puede decirle a otro que no lo necesita.", formas: ["ninguno sobra", "nadie sobra", "no sobra", "no sobran", "ninguno puede decir*", "nadie puede decir*", "no te necesito", "no (lo|la|los|las) necesit*", "(todos|todas) (somos|son) necesari*", "nos necesit*"] },
                { id: "don", peso: 35, texto: "Cada uno sirve según el don que recibió, como buen administrador de la gracia de Dios.", formas: ["segun el don", "segun su don", "con (el|su) don", "el don que", "su don", "un don", "sus dones", "los dones", "administrador*", "administr* (lo|la|el|los|su|sus)", "(ministrelo|ministrar|ministra) a los otros"] },
              ],
              errores: [
                { id: "sobran", texto: "En el cuerpo de Cristo nadie sobra.", formas: ["(algunos|unos|varios|muchos) sobran", "hay (miembros|hermanos|creyentes) que sobran"], anula: "sobra" },
              ],
              modelo: "Porque Dios colocó a cada miembro en el cuerpo como él quiso, y ninguno sobra: nadie puede decirle a otro que no lo necesita. Y cada uno sirve según el don que recibió, como buen administrador de la gracia de Dios.",
            },
          },
          {
            apoyo: "En el cuerpo de Cristo nadie sobra",
            ref: "1 Pedro 4:10",
            clave: {
              id: "pr-liderazgo-administracion-3-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano te dice que él no sirve porque en la iglesia ya hay quien lo haga todo. ¿Qué le respondes con 1 Corintios 12:18-21 y 1 Pedro 4:10?",
              ideas: [
                { id: "coloco", peso: 35, texto: "Dios lo colocó en el cuerpo como él quiso: tiene un lugar.", formas: ["dios (lo|te|me|nos|los) (coloco|puso|ubico|eligio)", "dios (coloco|puso|ubico|eligio)", "como el quiso", "como quiso", "(tiene|tienes|tenemos) un lugar", "su lugar", "tu lugar", "cada miembro"] },
                { id: "sobra", peso: 30, negativa: true, texto: "Nadie sobra: ningún miembro puede decir a otro que no lo necesita.", formas: ["ninguno sobra", "nadie sobra", "no sobra", "no sobran", "ninguno puede decir*", "nadie puede decir*", "no te necesito", "no (lo|la|los|las) necesit*", "(todos|todas) (somos|son) necesari*", "nos necesit*"] },
                { id: "don", peso: 35, texto: "Él también recibió un don, y sirve a los otros como buen administrador de la gracia de Dios.", formas: ["segun el don", "segun su don", "con (el|su) don", "el don que", "su don", "un don", "sus dones", "los dones", "administrador*", "administr* (lo|la|el|los|su|sus)", "(ministrelo|ministrar|ministra) a los otros"] },
              ],
              errores: [
                { id: "sobran", texto: "En el cuerpo de Cristo nadie sobra.", formas: ["(algunos|unos|varios|muchos) sobran", "hay (miembros|hermanos|creyentes) que sobran"], anula: "sobra" },
              ],
              modelo: "Le respondo que Dios lo colocó en el cuerpo como él quiso, y que nadie sobra: ninguno puede decir a otro que no lo necesita. Él también recibió un don, y debe servir a los otros como buen administrador de la gracia de Dios.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Invitar y ubicar
    "liderazgo-administracion-3-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En Éxodo 35, ¿quiénes vinieron a trabajar para el tabernáculo?", reverso: "Todo aquel a quien su corazón estimuló.", apoyo: "Para el tabernáculo vino todo aquel a quien su corazón estimuló" },
              { frente: "¿De dónde nace el servicio?", reverso: "De un corazón dispuesto.", apoyo: "El servicio nace de un corazón dispuesto" },
              { frente: "Según Marcos 3:14, ¿para qué estableció Jesús a los doce?", reverso: "Para que estuvieran con él, y para enviarlos a predicar.", apoyo: "Jesús llamó a los doce para que estuvieran con él y para enviarlos" },
              { frente: "En Hechos 6, ¿a quiénes buscó la iglesia para una tarea concreta?", reverso: "A personas de buen testimonio.", apoyo: "la iglesia buscó a personas de buen testimonio para una tarea concreta" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué funciona mejor que un anuncio general?", reverso: "La invitación personal, con una tarea clara y un primer paso pequeño.", apoyo: "La invitación personal, con una tarea clara y un primer paso pequeño, funciona mejor que un anuncio general" },
              { frente: "¿Qué es invitar en persona?", reverso: "Reconocer el don del otro.", apoyo: "Invitar en persona es reconocer el don del otro" },
              { frente: "¿Qué hizo Jesús primero con los doce, y qué después?", reverso: "Primero los llamó a estar con él, y después los envió.", apoyo: "Primero los llamó a estar con él, y después los envió" },
              { frente: "¿Qué se hace con quien no tiene el don para un puesto?", reverso: "Se le ayuda a encontrar otro lugar con cariño.", apoyo: "se le ayuda a encontrar otro lugar con cariño" },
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
            consigna: "Completa cómo Dios mueve y llama a los que sirven.",
            texto: "El servicio nace de un corazón [[dispuesto]], y Jesús primero llamó a los doce a [[estar]] con él, y después los [[envió]].",
            distractores: ["obligado", "pelear", "olvidó"],
            errores: {
              obligado: "El servicio nace de un corazón dispuesto: vino todo aquel a quien su corazón estimuló.",
              pelear: "Jesús llamó a los doce primero a estar con él.",
              "olvidó": "Después de estar con él, Jesús los envió a predicar.",
            },
            apoyo: "El servicio nace de un corazón dispuesto",
            ref: "Éxodo 35:21",
            explica: "Para el tabernáculo vino todo aquel a quien su corazón estimuló: el servicio nace de un corazón dispuesto. Y Jesús llamó a los doce primero a estar con él, y después los envió.",
          },
          {
            consigna: "Completa lo que hicieron Jesús y la iglesia con los que iban a servir.",
            texto: "Jesús [[llamó]] a los doce para que estuvieran con él y para [[enviarlos]], y la iglesia buscó personas de buen testimonio para una [[tarea]] concreta.",
            distractores: ["echó", "dejarlos", "fiesta"],
            errores: {
              "echó": "Jesús llamó a los doce y los estableció para que estuvieran con él.",
              dejarlos: "Jesús los estableció para que estuvieran con él y para enviarlos a predicar.",
              fiesta: "La iglesia buscó personas de buen testimonio para una tarea concreta.",
            },
            apoyo: "Jesús llamó a los doce para que estuvieran con él y para enviarlos, y la iglesia buscó a personas de buen testimonio para una tarea concreta",
            ref: "Marcos 3:14",
            explica: "Jesús «estableció a doce, para que estuviesen con él, y para enviarlos a predicar», y la iglesia buscó personas de buen testimonio para una tarea concreta (Hechos 6:2-4).",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una invitación personal o un anuncio general? Lleva cada frase a su grupo.",
            grupos: ["Invitación personal", "Anuncio general"],
            frases: [
              { texto: "Te vi servir el café con alegría; ¿te gustaría probar en la bienvenida?", grupo: 0 },
              { texto: "Dice qué hará, cuánto tiempo y quién lo acompañará", grupo: 0 },
              { texto: "Empieza con un paso pequeño: una prueba de un mes", grupo: 0 },
              { texto: "Se necesitan voluntarios", grupo: 1 },
              { texto: "No dice qué hará, ni cuánto tiempo, ni con quién", grupo: 1 },
              { texto: "Pide un compromiso para siempre", grupo: 1 },
            ],
            apoyo: "La invitación personal, con una tarea clara y un primer paso pequeño, funciona mejor que un anuncio general",
            explica: "La invitación personal dice qué hará, cuánto tiempo y quién lo acompañará, y empieza con un paso pequeño; el anuncio general solo dice que se necesitan voluntarios y pide un compromiso para siempre.",
          },
          {
            consigna: "Quieres sumar hermanos al equipo de sonido. ¿Es una invitación personal o un anuncio general? Lleva cada frase a su grupo.",
            grupos: ["Invitación personal", "Anuncio general"],
            frases: [
              { texto: "Ernesto, vi cómo ayudas con los cables; ¿quieres probar un mes?", grupo: 0 },
              { texto: "Le dices la tarea, los domingos que pide y quién estará con él", grupo: 0 },
              { texto: "Lo miras a los ojos y le dices qué don ves en él", grupo: 0 },
              { texto: "Un aviso en la pantalla: se buscan voluntarios para el sonido", grupo: 1 },
              { texto: "Una hoja en la puerta para que se anote el que quiera", grupo: 1 },
              { texto: "Pedir que se comprometan con el sonido para siempre", grupo: 1 },
            ],
            apoyo: "Lo que funciona es que alguien te mire a los ojos y te diga: creo que Dios te dio un don para esto, ¿te gustaría probar un mes?",
            explica: "Invitar en persona es mirar al otro, reconocer su don y decirle la tarea, el tiempo y quién lo acompañará, con una prueba de un mes; un aviso o una hoja para todos es un anuncio general, que casi nunca funciona.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada parte de la descripción del puesto de bienvenida con lo que escribió la coordinadora.",
            pares: [
              ["El propósito", "Que cada persona que llegue se sienta esperada y amada"],
              ["Las tareas", "Saludar en la puerta y acompañar a los nuevos a un asiento"],
              ["El tiempo", "Un domingo al mes, de 9:30 a 11:30, por seis meses"],
              ["Los requisitos", "Asistir a la iglesia, ser amable y tomar la orientación"],
              ["A quién rinde cuentas", "A la coordinadora, que avisa los turnos con un mes de anticipación"],
            ],
            apoyo: "La descripción de un puesto dice su propósito, las tareas, el tiempo, los requisitos, a quién rinde cuentas y la capacitación",
            explica: "El propósito dice para qué sirve el puesto; las tareas, qué hace; el tiempo, cuántas horas, cada cuánto y por cuánto tiempo; los requisitos, lo que se pide; y también a quién rinde cuentas.",
          },
          {
            consigna: "La coordinadora de la limpieza escribe la descripción de su puesto. Une cada parte con lo que escribió.",
            pares: [
              ["El propósito", "Que el templo esté limpio y listo para recibir a todos"],
              ["Las tareas", "Barrer, limpiar los baños y sacar la basura"],
              ["El tiempo", "Un sábado al mes, dos horas, por seis meses"],
              ["Los requisitos", "Ser miembro de la iglesia"],
              ["La capacitación", "Una hora para aprender dónde está cada cosa y cómo se usa"],
            ],
            apoyo: "El tiempo: cuántas horas, cada cuánto y por cuánto tiempo se compromete",
            explica: "La descripción dice el propósito (para qué sirve el puesto), las tareas con palabras sencillas, el tiempo (cuántas horas, cada cuánto y por cuánto tiempo), los requisitos y la capacitación que va a recibir.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un líder del ministerio de jóvenes te dice: Voy a anunciar en el culto que se necesitan voluntarios; el que quiera, que se anote.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que invite en persona, con una tarea clara y un paso pequeño.", bien: true, explica: "La invitación personal, con una tarea clara y un primer paso pequeño, funciona mejor que un anuncio general." },
              { texto: "Que lo anuncie dos veces, en cada culto, para que se entere más gente.", explica: "Un anuncio que dice se necesitan voluntarios casi nunca funciona, aunque se repita." },
              { texto: "Que pida a cada uno un compromiso para siempre desde el principio.", explica: "La invitación personal empieza con un paso pequeño, una prueba de un mes; el anuncio general pide un compromiso para siempre." },
              { texto: "Que espere a que alguien se ofrezca solo, sin invitar a nadie.", explica: "Una invitación clara y personal abre la puerta al servicio." },
            ],
            apoyo: "Un anuncio que dice se necesitan voluntarios casi nunca funciona",
            explica: "Lo que funciona es que alguien mire a los ojos al otro y le diga: creo que Dios te dio un don para esto, ¿te gustaría probar un mes?",
          },
          {
            caso: "La coordinadora de la bienvenida te dice: Ya escribí la descripción del puesto. ¿Ahora la pego en la puerta para que la lean todos?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la use para invitar en persona a los que tienen ese don.", bien: true, explica: "La descripción del puesto se usa para invitar en persona a los hermanos que tienen ese don." },
              { texto: "Que sí: con la descripción pegada, ya no hace falta invitar a nadie.", explica: "Un anuncio general casi nunca funciona: la descripción se usa para invitar en persona." },
              { texto: "Que la guarde, porque una descripción no le sirve a nadie para invitar.", explica: "La descripción sí sirve: se usa para invitar en persona a los hermanos que tienen ese don." },
              { texto: "Que la lea desde el púlpito y pida que se anote quien quiera.", explica: "Leerla para todos sigue siendo un anuncio general; se invita en persona." },
            ],
            apoyo: "Paso 6, usar la descripción para invitar en persona a los hermanos que tienen ese don",
            explica: "La descripción del puesto se usa para invitar en persona a los hermanos que tienen ese don: invitar en persona es reconocer el don del otro.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "No se pone a nadie en un puesto solo porque falta gente",
            situacion: "Coordinas a los voluntarios de tu iglesia. Tomás, que llegó hace un año, te dice que quiere servir, pero que no sabe dónde.",
            escenas: [
              {
                id: "e1",
                narra: "En el ministerio de alabanza falta un músico, y Tomás no toca ningún instrumento.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Conversas con él sobre sus dones, su gusto y su tiempo.", valor: 2, explica: "Al voluntario se le ubica según sus dones, su gusto y su tiempo, y no solo según lo que falta.", siguiente: "e2" },
                  { texto: "Lo pones en la alabanza, porque es donde más falta gente.", valor: 0, explica: "No se pone a nadie en un puesto solo porque falta gente.", siguiente: "e1b" },
                  { texto: "Le das la lista de todos los puestos y que elija él solo.", valor: 1, explica: "Que elija está bien, pero se le ayuda a ver sus dones, su gusto y su tiempo.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes, Tomás llega triste a los ensayos y dice que no sirve para la música.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le ayudas con cariño a encontrar otro lugar.", valor: 2, explica: "Si alguien no tiene el don para un puesto, se le ayuda a encontrar otro lugar con cariño.", siguiente: "e2" },
                  { texto: "Le pides que aguante, porque no hay nadie más para ese puesto.", valor: 0, explica: "No se pone a nadie en un puesto solo porque falta gente.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Tomás te cuenta que le encanta recibir a la gente, y que tiene libre un domingo al mes.",
                pregunta: "¿Dónde lo ubicas?",
                opciones: [
                  { texto: "En la bienvenida, un domingo al mes, con una prueba.", valor: 2, explica: "Se le ubica según sus dones, su gusto y su tiempo, y se empieza con un paso pequeño, una prueba de un mes." },
                  { texto: "En la bienvenida todos los domingos, ya que le gusta tanto.", valor: 1, explica: "Su don y su gusto encajan, pero también se mira su tiempo: tiene libre un domingo al mes." },
                  { texto: "En el sonido, que es lo que te urge llenar este mes.", valor: 0, explica: "No se pone a nadie en un puesto solo porque falta gente: se mira su don, su gusto y su tiempo." },
                ],
              },
              {
                id: "e3",
                narra: "Un líder te dice: Ya que Tomás es tan amable, ponlo con los niños, que ahí faltan maestros.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que a nadie se le pone en un puesto solo porque falta gente.", valor: 2, explica: "No se pone a nadie en un puesto solo porque falta gente: se mira su don, su gusto y su tiempo." },
                  { texto: "Que tiene razón, y que lo pasarás a los niños desde el domingo.", valor: 0, explica: "Faltar gente no basta para mover a alguien: se mira su don, su gusto y su tiempo." },
                  { texto: "Que lo mandarás con los niños, aunque no le preguntes si quiere.", valor: 0, explica: "Al voluntario se le ubica según sus dones, su gusto y su tiempo: se le pregunta." },
                ],
              },
            ],
          },
          {
            apoyo: "Si alguien no tiene el don, el tiempo o el testimonio para un puesto, se le ayuda a encontrar otro lugar con cariño",
            situacion: "Eres la coordinadora de voluntarios. Beatriz, que trabaja de noche en una fábrica, te dice que quiere servir, pero que solo tiene libres dos domingos al mes.",
            escenas: [
              {
                id: "e1",
                narra: "En la iglesia faltan maestros para los niños todos los domingos.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Le preguntas por sus dones, por su gusto y por su tiempo.", valor: 2, explica: "Se ubica a cada voluntario según sus dones, su gusto y su tiempo.", siguiente: "e2" },
                  { texto: "La pones en la clase de niños todos los domingos, porque faltan.", valor: 0, explica: "No se pone a nadie en un puesto solo porque falta gente, ni más allá del tiempo que tiene.", siguiente: "e1b" },
                  { texto: "Le preguntas su horario, pero no lo que le gusta hacer.", valor: 1, explica: "Su tiempo importa, y también sus dones y su gusto.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al segundo mes, Beatriz falta a varios domingos y se siente culpable.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Ajustas su lugar a su tiempo, a sus dones y a su gusto.", valor: 2, explica: "Si alguien no tiene el tiempo para un puesto, se le ayuda a encontrar otro lugar con cariño.", siguiente: "e2" },
                  { texto: "Le reclamas delante del equipo que no tiene compromiso con los niños.", valor: 0, explica: "El problema no es su compromiso: se la ubica según su tiempo, y se le ayuda con cariño a encontrar otro lugar.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Beatriz te cuenta que le gusta cocinar y atender a la gente, y que los niños la ponen nerviosa.",
                pregunta: "¿Dónde la ubicas?",
                opciones: [
                  { texto: "En el café de la bienvenida, dos domingos al mes, como prueba.", valor: 2, explica: "Se la ubica según sus dones, su gusto y su tiempo, empezando con una prueba." },
                  { texto: "Con los niños de todos modos, para que se le quiten los nervios con el tiempo.", valor: 0, explica: "No se pone a nadie en un puesto solo porque falta gente: se miran sus dones y su gusto." },
                  { texto: "En la cocina de la iglesia, todos los domingos del año.", valor: 1, explica: "Su don y su gusto encajan, pero no su tiempo: tiene libres dos domingos al mes." },
                ],
              },
              {
                id: "e3",
                narra: "Un hermano que discute con todos y no tiene buen testimonio quiere servir también en la bienvenida.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le ayudas con cariño a encontrar otro lugar.", valor: 2, explica: "Si alguien no tiene el testimonio para un puesto, se le ayuda a encontrar otro lugar con cariño." },
                  { texto: "Lo pones en la bienvenida, porque ahí siempre falta gente.", valor: 0, explica: "No se pone a nadie en un puesto solo porque falta gente." },
                  { texto: "Le dices delante de todos que no puede servir en nada.", valor: 0, explica: "Se le ayuda a encontrar otro lugar, con cariño." },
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
            apoyo: "El servicio nace de un corazón dispuesto",
            ref: "Éxodo 35:21",
            clave: {
              id: "pr-liderazgo-administracion-3-2-a7-1",
              tipo: "corta",
              pregunta: "Con Éxodo 35:21 y Marcos 3:14, explica cómo mueve y llama Dios a los que sirven.",
              ideas: [
                { id: "corazon", peso: 50, texto: "Dios mueve el corazón: el servicio nace de un corazón dispuesto, como los que vinieron a trabajar para el tabernáculo.", formas: ["corazon dispuesto", "corazon (estimulo|movio|mueve|motiva|impulsa|estimula)", "su corazon", "el corazon", "de corazon", "dispuest*", "voluntad", "con gusto", "con ganas"] },
                { id: "estar", peso: 50, texto: "Jesús llamó a los doce primero a estar con él, y después los envió.", formas: ["estar con (el|jesus)", "estuvieran con", "estuviesen con", "esten con (el|jesus)", "primero a estar", "despues los envio", "los envio", "los envia", "enviarlos"] },
              ],
              errores: [
                { id: "obligacion", texto: "El servicio nace de un corazón dispuesto, no de la obligación.", formas: ["por obligacion", "a la fuerza", "nace de la obligacion"], anula: "corazon" },
              ],
              modelo: "Dios mueve el corazón: para el tabernáculo vino todo aquel a quien su corazón estimuló, porque el servicio nace de un corazón dispuesto. Y Jesús llamó a los doce primero a estar con él, y después los envió a predicar.",
            },
          },
          {
            apoyo: "Primero los llamó a estar con él, y después los envió",
            ref: "Marcos 3:14",
            clave: {
              id: "pr-liderazgo-administracion-3-2-a7-2",
              tipo: "corta",
              pregunta: "Un hermano piensa que servir es solo trabajar mucho para Dios. ¿Qué le enseñan Éxodo 35:21 y Marcos 3:14 sobre cómo Dios mueve y llama a los que sirven?",
              ideas: [
                { id: "corazon", peso: 50, texto: "El servicio nace de un corazón dispuesto: vino todo aquel a quien su corazón estimuló.", formas: ["corazon dispuesto", "corazon (estimulo|movio|mueve|motiva|impulsa|estimula)", "su corazon", "el corazon", "de corazon", "dispuest*", "voluntad", "con gusto", "con ganas"] },
                { id: "estar", peso: 50, texto: "Jesús llamó a los doce primero a estar con él, y después los envió.", formas: ["estar con (el|jesus)", "estuvieran con", "estuviesen con", "esten con (el|jesus)", "primero a estar", "despues los envio", "los envio", "los envia", "enviarlos"] },
              ],
              errores: [
                { id: "obligacion", texto: "El servicio nace de un corazón dispuesto, no de la obligación.", formas: ["por obligacion", "a la fuerza", "nace de la obligacion"], anula: "corazon" },
              ],
              modelo: "Le enseñan que el servicio nace de un corazón dispuesto: vino todo aquel a quien su corazón estimuló. Y que Jesús llamó a los doce primero para que estuvieran con él, y después los envió a predicar.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Seleccionar con cuidado
    "liderazgo-administracion-3-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pidió Pablo de los diáconos antes de que sirvieran?", reverso: "Que fueran sometidos a prueba primero.", apoyo: "Pablo pidió que los diáconos fueran sometidos a prueba primero" },
              { frente: "Según la lección, ¿qué es confiar una tarea sin conocer a la persona?", reverso: "Una ligereza.", apoyo: "Confiar una tarea sin conocer a la persona es una ligereza" },
              { frente: "¿Basta con lo que alguien dice de sí mismo?", reverso: "No: muchos proclaman su propia bondad.", apoyo: "No basta con lo que alguien dice de sí mismo" },
              { frente: "Si seleccionar con cuidado no es desconfiar, ¿qué es?", reverso: "Proteger a los más débiles y al mismo voluntario.", apoyo: "Seleccionar con cuidado no es desconfiar: es proteger a los más débiles y al mismo voluntario" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Para qué tarea basta un corazón dispuesto?", reverso: "Para acomodar sillas.", apoyo: "Para acomodar sillas basta un corazón dispuesto" },
              { frente: "¿Qué le advirtió Pablo a Timoteo sobre imponer las manos?", reverso: "Que no las impusiera con ligereza a nadie.", apoyo: "advirtió no imponer con ligereza las manos a nadie" },
              { frente: "Cuidar la puerta del servicio, ¿es cuidar a quiénes?", reverso: "A los pequeños.", apoyo: "Cuidar la puerta del servicio es cuidar a los pequeños" },
              { frente: "¿En qué servicios se pide más que un corazón dispuesto?", reverso: "Con niños, con el dinero o al volante de la camioneta de la iglesia.", apoyo: "para servir con niños, con el dinero o al volante de la camioneta de la iglesia, se pide más" },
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
            consigna: "¿Qué pidió Pablo de los diáconos antes de que ejercieran el diaconado? Toca las palabras que lo dicen.",
            texto: "Y éstos también [[sean sometidos a prueba primero]], y entonces ejerzan el diaconado, si son irreprensibles",
            apoyo: "Pablo pidió que los diáconos fueran sometidos a prueba primero",
            ref: "1 Timoteo 3:10",
            explica: "Pablo pidió que fueran sometidos a prueba primero, y entonces sirvieran. Por eso se selecciona con cuidado a los que sirven.",
          },
          {
            consigna: "¿Qué no debía hacer Timoteo con ligereza a ninguno? Toca las palabras que lo dicen.",
            texto: "No [[impongas]] con ligereza [[las manos]] a ninguno, ni participes en pecados ajenos",
            apoyo: "Confiar una tarea sin conocer a la persona es una ligereza",
            ref: "1 Timoteo 5:22",
            explica: "Pablo advirtió: «No impongas con ligereza las manos a ninguno». Confiar una tarea sin conocer a la persona es una ligereza.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Lidia llegó hace poco de otra iglesia y quiere servir con los jóvenes. Ordena los pasos de su selección, del primero al último.",
            pasos: [
              "Agradecerle su deseo y explicarle que todos siguen los mismos pasos",
              "Darle la solicitud y pedirle su permiso por escrito",
              "Entrevistarla sobre su fe, su experiencia y su iglesia anterior",
              "Llamar a su pastor anterior y a otras dos referencias",
              "Darle la capacitación de protección y ponerla junto a alguien con experiencia",
            ],
            apoyo: "Paso 2, darle la solicitud y pedirle su permiso por escrito para la revisión de antecedentes",
            explica: "Primero se le agradece y se le explica que todos siguen los mismos pasos; después, la solicitud con su permiso por escrito, la entrevista y las referencias; y si todo está bien, la capacitación de protección y servir junto a alguien con experiencia.",
          },
          {
            consigna: "Ordena los pasos de la selección como los presenta la lección, del primero al último.",
            pasos: [
              "La solicitud, con su permiso para revisar referencias y antecedentes",
              "El tiempo en la iglesia, por ejemplo unos seis meses",
              "La entrevista sobre su fe, su experiencia y por qué quiere servir",
              "Las referencias: dos o tres personas que lo conozcan",
              "La revisión de antecedentes",
              "La capacitación de protección y la prueba con un líder cerca",
            ],
            apoyo: "La selección sigue pasos según el puesto: la solicitud, el tiempo en la iglesia, la entrevista, las referencias, la revisión de antecedentes para los que sirven con niños, con el dinero o al volante, y la capacitación de protección",
            explica: "La selección va así: la solicitud, el tiempo en la iglesia, la entrevista, las referencias, la revisión de antecedentes y la capacitación de protección, con la prueba de un tiempo con un líder cerca.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada lugar de servicio con lo que se pide al voluntario.",
            pares: [
              ["La bienvenida o la limpieza", "Un corazón dispuesto y una orientación breve"],
              ["La alabanza o el sonido", "La entrevista, una prueba y el compromiso con los ensayos"],
              ["Los niños y los jóvenes", "La solicitud, las referencias, los antecedentes y la capacitación de protección"],
              ["El dinero", "Las referencias, los antecedentes y la regla de los dos"],
              ["El transporte", "La licencia vigente, el seguro y un buen historial de manejo"],
            ],
            apoyo: "Lo que se pide según dónde sirve el voluntario",
            explica: "Para la bienvenida o la limpieza basta un corazón dispuesto y una orientación breve; la alabanza y el sonido piden entrevista, prueba y compromiso con los ensayos; los niños y los jóvenes, la solicitud, las referencias, la revisión de antecedentes y la capacitación de protección; el dinero, la regla de los dos; y el transporte, la licencia vigente, el seguro y un buen historial de manejo.",
          },
          {
            consigna: "Une cada lugar de servicio con la razón de lo que se le pide al voluntario.",
            pares: [
              ["La bienvenida o la limpieza", "Son puertas de entrada para servir"],
              ["La alabanza o el sonido", "Sirven frente a toda la iglesia"],
              ["Los niños y los jóvenes", "Cuidan a los más vulnerables"],
              ["El dinero", "Manejan lo que es de Dios"],
              ["El transporte", "Llevan la vida de otros en sus manos"],
            ],
            apoyo: "Cuidan a los más vulnerables",
            explica: "La bienvenida y la limpieza son puertas de entrada para servir; la alabanza y el sonido sirven frente a toda la iglesia; los que sirven con niños y jóvenes cuidan a los más vulnerables; el dinero es lo que es de Dios; y el transporte lleva la vida de otros en sus manos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Seleccionar con cuidado no es desconfiar: es proteger a los más débiles y al mismo voluntario",
            ref: "1 Timoteo 5:22",
            titulo: "La camioneta de los domingos",
            relato: [
              "Eres el coordinador de voluntarios. Los domingos, la camioneta de la iglesia recoge a los hermanos que no tienen carro, y el chofer de siempre se mudó.",
              "Rubén, que asiste hace un año, se ofrece para manejarla. Te dice: Manejo hace veinte años; no hace falta revisar nada.",
              "En el mapa de servicio, el transporte está marcado como un puesto que pide cuidado especial.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes a Rubén?",
                opciones: [
                  { texto: "Le agradezco, y le digo que todos los choferes siguen los mismos pasos.", bien: true, explica: "Seleccionar con cuidado no es desconfiar: todos los que sirven en un puesto delicado siguen los mismos pasos." },
                  { texto: "Le doy las llaves este mismo domingo, porque veinte años manejando ya bastan.", explica: "No basta con lo que alguien dice de sí mismo: el transporte pide la licencia vigente, el seguro y un buen historial de manejo." },
                  { texto: "Le digo que no puede manejar, porque no conozco bien su vida ni su familia.", explica: "No se le cierra la puerta: se le explica que todos siguen los mismos pasos, y se le selecciona con cuidado." },
                ],
                apoyo: "Seleccionar con cuidado no es desconfiar: es proteger a los más débiles y al mismo voluntario",
                explica: "Al que quiere servir se le agradece, y se le explica que todos siguen los mismos pasos: así se protege a los hermanos y al mismo voluntario.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le pides para el puesto de chofer?",
                opciones: [
                  { texto: "La licencia vigente, el seguro y un buen historial de manejo.", bien: true, explica: "El transporte pide la licencia vigente, el seguro y un buen historial de manejo, porque lleva la vida de otros en sus manos." },
                  { texto: "Una carta suya que diga que es un buen chofer y que nunca ha fallado.", explica: "Muchos proclaman su propia bondad: se piden la licencia vigente, el seguro y un buen historial de manejo." },
                  { texto: "Que toque un mes en la alabanza, para ver si es puntual con todo.", explica: "La alabanza pide otras cosas; el transporte pide la licencia vigente, el seguro y un buen historial de manejo." },
                ],
                apoyo: "La licencia vigente, el seguro y un buen historial de manejo",
                explica: "Los que llevan la vida de otros en sus manos presentan la licencia vigente, el seguro y un buen historial de manejo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué más pide la selección, porque Rubén va a manejar un vehículo de la iglesia?",
                opciones: [
                  { texto: "La revisión de antecedentes, con su permiso por escrito.", bien: true, explica: "La revisión de antecedentes es para los que sirven con niños, con el dinero o manejan vehículos, y se pide su permiso para hacerla." },
                  { texto: "Nada más: con la licencia al día ya se revisó todo lo que hacía falta.", explica: "Además de la licencia, la revisión de antecedentes es para los que manejan vehículos." },
                  { texto: "Que el pastor diga en el culto que Rubén es un buen hermano.", explica: "No basta con lo que se dice de alguien: la revisión de antecedentes es para los que manejan vehículos." },
                  { texto: "Preguntarles a los hermanos si les cae bien Rubén como chofer.", explica: "La selección no depende de la simpatía: se revisan sus antecedentes, con su permiso." },
                ],
                apoyo: "La revisión de antecedentes: para los que sirven con niños, con el dinero o manejan vehículos",
                explica: "La solicitud incluye su permiso para revisar sus referencias y sus antecedentes, y la revisión de antecedentes es para los que manejan vehículos.",
              },
              {
                tipo: "explica",
                apoyo: "La información de la selección es privada y la guarda solo el coordinador",
                clave: {
                  id: "pr-liderazgo-administracion-3-3-a5-1",
                  tipo: "corta",
                  pregunta: "Un líder te pregunta en el pasillo qué salió en la revisión de Rubén. ¿Qué haces con esa información, y quién la guarda?",
                  ideas: [
                    { id: "privada", peso: 50, texto: "La información de la selección es privada: no se comenta en el pasillo.", formas: ["privad*", "en privado", "confidencial*", "reservad*", "no se comenta", "no se cuenta", "no se dice", "no la comento", "no lo comento", "no puedo (decir|contar|comentar)", "secreto"] },
                    { id: "coordinador", peso: 50, texto: "La guarda solo el coordinador de voluntarios.", formas: ["solo el coordinador", "guarda el coordinador", "el coordinador la guarda", "el coordinador lo guarda", "la guardo", "lo guardo", "solo yo", "la tengo yo", "la guarda solo"] },
                  ],
                  modelo: "Le digo con amabilidad que esa información es privada y no se comenta en el pasillo. La guardo solo yo, como coordinador de voluntarios, para cuidar a Rubén y a los hermanos que lleva.",
                },
              },
            ],
          },
          {
            apoyo: "No basta con lo que alguien dice de sí mismo",
            ref: "Proverbios 20:6",
            titulo: "Una mano más para contar las ofrendas",
            relato: [
              "Eres la coordinadora de voluntarios. El equipo que cuenta las ofrendas cada domingo necesita una persona más.",
              "Olga llegó hace tres meses, es contadora en una empresa y se ofrece. El tesorero te dice: Es contadora; con eso basta.",
              "En el mapa de servicio, el dinero está marcado como un puesto que pide cuidado especial.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes al tesorero?",
                opciones: [
                  { texto: "Que todos los que manejan el dinero siguen los mismos pasos.", bien: true, explica: "Seleccionar con cuidado no es desconfiar: el dinero es un puesto que pide cuidado especial, y todos siguen los mismos pasos." },
                  { texto: "Que tiene razón: si es contadora, ya puede contar desde el domingo.", explica: "Un título no basta: el dinero pide las referencias, la revisión de antecedentes y la regla de los dos." },
                  { texto: "Que nunca podrá servir con el dinero, porque llegó hace poco.", explica: "No se le cierra la puerta: se la selecciona con cuidado, con los pasos que pide el puesto." },
                ],
                apoyo: "Seleccionar con cuidado no es desconfiar: es proteger a los más débiles y al mismo voluntario",
                explica: "El dinero es un puesto que pide cuidado especial: todos los que lo manejan siguen los mismos pasos, y eso no es desconfiar.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué pide la selección para servir con el dinero?",
                opciones: [
                  { texto: "Las referencias, la revisión de antecedentes y la regla de los dos.", bien: true, explica: "El dinero pide las referencias, la revisión de antecedentes y la regla de los dos, porque se maneja lo que es de Dios." },
                  { texto: "Su título de contadora y una carta de la empresa donde trabaja.", explica: "Un título no basta: el dinero pide las referencias, la revisión de antecedentes y la regla de los dos." },
                  { texto: "La licencia vigente, el seguro y un buen historial de manejo.", explica: "Eso es lo que pide el transporte; el dinero pide las referencias, la revisión de antecedentes y la regla de los dos." },
                  { texto: "Un corazón dispuesto y una orientación breve, igual que en la limpieza.", explica: "Eso basta para la bienvenida o la limpieza; el dinero pide más, porque se maneja lo que es de Dios." },
                ],
                apoyo: "Las referencias, la revisión de antecedentes y la regla de los dos",
                explica: "Los que manejan el dinero pasan por las referencias, la revisión de antecedentes y la regla de los dos, porque manejan lo que es de Dios.",
              },
              {
                tipo: "situacion",
                pregunta: "¿A quiénes llamas como referencias de Olga?",
                opciones: [
                  { texto: "A dos o tres personas que la conozcan, de otra iglesia o de su trabajo.", bien: true, explica: "Las referencias son dos o tres personas que la conozcan, de preferencia de otra iglesia o de su trabajo." },
                  { texto: "A nadie: ella ya contó en la entrevista dónde trabajó antes y cómo le fue.", explica: "No basta con lo que alguien dice de sí mismo: se llaman las referencias." },
                  { texto: "Solo a su mamá y a su hermana, que son las que mejor la conocen de todos.", explica: "Las referencias se buscan, de preferencia, en otra iglesia o en su trabajo." },
                  { texto: "A sus amigas de esta iglesia, que la conocen desde hace tres meses.", explica: "Las referencias son de preferencia de otra iglesia o de su trabajo, de personas que la conozcan." },
                ],
                apoyo: "Las referencias: llamar a dos o tres personas que lo conozcan, de preferencia de otra iglesia o de su trabajo",
                explica: "Con cuidado, se llaman las referencias; llenar huecos es confiar en lo que la persona dice.",
              },
              {
                tipo: "explica",
                apoyo: "Confiar una tarea sin conocer a la persona es una ligereza",
                clave: {
                  id: "pr-liderazgo-administracion-3-3-a5-2",
                  tipo: "corta",
                  pregunta: "El tesorero insiste: ¿para qué tanto cuidado, si Olga parece una buena hermana? ¿Qué le explicas?",
                  ideas: [
                    { id: "ligereza", peso: 50, texto: "Confiar una tarea sin conocer a la persona es una ligereza: no basta con lo que alguien dice de sí mismo.", formas: ["ligereza", "a la ligera", "sin conocer*", "conocer a la persona", "conocerla", "conocer bien", "no basta", "propia bondad", "lo que dice de si", "lo que diga de si"] },
                    { id: "proteger", peso: 50, texto: "Seleccionar con cuidado no es desconfiar: protege lo que es de Dios, a los más débiles y a la misma voluntaria.", formas: ["proteg*", "no es desconfi*", "no desconfi*", "mas debiles", "lo que es de dios", "a ella misma", "misma voluntaria"] },
                  ],
                  modelo: "Le explico que confiar una tarea sin conocer a la persona es una ligereza, y no basta con lo que alguien dice de sí mismo. Seleccionar con cuidado no es desconfiar de Olga: protege lo que es de Dios y también a ella misma.",
                },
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
            caso: "La maestra de los niños te dice por teléfono: Mañana no puedo ir. El hermano que llegó la semana pasada se ofreció a dar la clase; ¿lo dejo?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no: el nuevo sirve primero en otra área, como la bienvenida.", bien: true, explica: "Con cuidado, el nuevo sirve primero en la bienvenida y después, si se ve su testimonio, con los niños." },
              { texto: "Que sí, porque se ofreció con alegría y no hay nadie más para mañana.", explica: "Eso es llenar huecos: que el que llegó ayer enseñe a los niños el domingo." },
              { texto: "Que sí, y que las referencias las llame él mismo la semana que viene.", explica: "Las referencias se llaman antes de que sirva con niños, y las llama el que selecciona." },
              { texto: "Que sí, si él le asegura que tiene mucha experiencia con niños.", explica: "No basta con lo que alguien dice de sí mismo: muchos proclaman su propia bondad." },
            ],
            apoyo: "Con cuidado: el nuevo sirve primero en la bienvenida y después, si se ve su testimonio, con los niños",
            explica: "Mientras sigue los pasos de la selección, al nuevo se le invita a servir en otra área, como la bienvenida, hasta cumplir el tiempo que pide la política.",
          },
          {
            caso: "La líder de jóvenes te dice: Un señor que visita la iglesia hace dos semanas se ofreció como consejero del retiro de jóvenes. ¿Le digo que sí?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que primero pase por la solicitud, las referencias, los antecedentes y la capacitación de protección.", bien: true, explica: "Los que sirven con los jóvenes pasan por la solicitud, las referencias, la revisión de antecedentes y la capacitación de protección: cuidan a los más vulnerables." },
              { texto: "Que sí, porque en un retiro siempre hacen falta adultos, y él se ofreció con mucha alegría y buena voluntad.", explica: "Eso es llenar huecos: se pone a alguien con los jóvenes sin seleccionarlo con cuidado." },
              { texto: "Que sí, si el pastor lo saluda el domingo y le parece una persona amable y de confianza para los jóvenes.", explica: "No basta con una buena impresión: se llaman las referencias y se revisan los antecedentes." },
              { texto: "Que lo acepte, y que la revisión de sus antecedentes la hagan después del retiro, cuando haya más tiempo.", explica: "La revisión de antecedentes y la capacitación de protección van antes de empezar, no después." },
            ],
            apoyo: "La solicitud, las referencias, la revisión de antecedentes y la capacitación de protección",
            explica: "Los niños y los jóvenes son los más vulnerables: los que sirven con ellos pasan primero por la solicitud, las referencias, la revisión de antecedentes y la capacitación de protección.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Pablo pidió que los diáconos fueran sometidos a prueba primero, advirtió no imponer con ligereza las manos a nadie",
            ref: "1 Timoteo 3:10",
            clave: {
              id: "pr-liderazgo-administracion-3-3-a7-1",
              tipo: "corta",
              pregunta: "Con 1 Timoteo 3:10 y 1 Timoteo 5:22, explica por qué se selecciona con cuidado a los que sirven.",
              ideas: [
                { id: "prueba", peso: 35, texto: "Pablo pidió que fueran sometidos a prueba primero, y después sirvieran.", formas: ["sometidos a prueba", "sometid*", "a prueba", "prueba primero", "probarlos", "probarlo", "probarla", "probados", "probado"] },
                { id: "ligereza", peso: 35, texto: "No se imponen las manos con ligereza: confiar una tarea sin conocer a la persona es una ligereza.", formas: ["ligereza", "a la ligera", "sin conocer*", "conocer a la persona", "conocerlos", "conocerla", "conocerlo", "conocer bien", "no basta con lo que"] },
                { id: "proteger", peso: 30, texto: "Seleccionar con cuidado no es desconfiar: protege a los más débiles y al mismo voluntario.", formas: ["proteg*", "mas debiles", "los pequenos", "mismo voluntario", "no es desconfi*", "cuid* a los (ninos|pequenos|debiles)"] },
              ],
              errores: [
                { id: "desconfiar", texto: "Seleccionar con cuidado no es desconfiar: es proteger.", formas: ["es desconfiar", "por desconfianza", "porque desconfiamos"], anula: "proteger" },
              ],
              modelo: "Pablo pidió que los que sirven fueran sometidos a prueba primero, y advirtió no imponer las manos con ligereza: confiar una tarea sin conocer a la persona es una ligereza. Seleccionar con cuidado no es desconfiar, sino proteger a los más débiles y al mismo voluntario.",
            },
          },
          {
            apoyo: "Seleccionar con cuidado no es desconfiar: es proteger a los más débiles y al mismo voluntario",
            ref: "1 Timoteo 5:22",
            clave: {
              id: "pr-liderazgo-administracion-3-3-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que pedir referencias y antecedentes es tratar a los voluntarios como sospechosos. ¿Qué le explicas con 1 Timoteo 3:10 y 1 Timoteo 5:22?",
              ideas: [
                { id: "prueba", peso: 35, texto: "Pablo pidió que fueran sometidos a prueba primero, y después sirvieran.", formas: ["sometidos a prueba", "sometid*", "a prueba", "prueba primero", "probarlos", "probarlo", "probarla", "probados", "probado"] },
                { id: "ligereza", peso: 35, texto: "No se imponen las manos con ligereza: confiar una tarea sin conocer a la persona es una ligereza.", formas: ["ligereza", "a la ligera", "sin conocer*", "conocer a la persona", "conocerlos", "conocerla", "conocerlo", "conocer bien", "no basta con lo que"] },
                { id: "proteger", peso: 30, texto: "No es tratarlos como sospechosos: seleccionar con cuidado protege a los más débiles y al mismo voluntario.", formas: ["proteg*", "mas debiles", "los pequenos", "mismo voluntario", "no es desconfi*", "cuid* a los (ninos|pequenos|debiles)"] },
              ],
              errores: [
                { id: "desconfiar", texto: "Seleccionar con cuidado no es desconfiar: es proteger.", formas: ["es desconfiar", "por desconfianza", "porque desconfiamos"], anula: "proteger" },
              ],
              modelo: "Le explico que no es tratarlos como sospechosos: Pablo pidió que fueran sometidos a prueba primero y que no se impusieran las manos con ligereza, porque confiar una tarea sin conocer a la persona es una ligereza. Así se protege a los más débiles y al mismo voluntario.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Capacitar y acompañar
    "liderazgo-administracion-3-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cómo envió Jesús a los doce, según Marcos 6:7?", reverso: "De dos en dos, y con autoridad.", apoyo: "Jesús envió a los doce de dos en dos y con autoridad" },
              { frente: "¿Qué hicieron los setenta al volver?", reverso: "Le contaron a Jesús lo que pasó.", apoyo: "«Volvieron los setenta con gozo», y le contaron a Jesús lo que pasó" },
              { frente: "Según Hebreos 10:24, ¿qué hace el equipo?", reverso: "Se anima mutuamente al amor y a las buenas obras.", apoyo: "El equipo se anima mutuamente" },
              { frente: "¿Cómo se siente un voluntario sin preparación?", reverso: "Perdido, y comete errores que lo desaniman.", apoyo: "Un voluntario sin preparación se siente perdido y comete errores que lo desaniman" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Envió Jesús a sus discípulos sin enseñarles?", reverso: "No, y tampoco los dejó solos después.", apoyo: "Jesús no envió a sus discípulos sin enseñarles, y tampoco los dejó solos después" },
              { frente: "¿Qué se hace después de servir, como hicieron los setenta?", reverso: "Se vuelve a conversar con el líder.", apoyo: "Después de servir, se vuelve a conversar con el líder" },
              { frente: "¿Cómo sirve un voluntario bien preparado?", reverso: "Con confianza y alegría.", apoyo: "Uno bien preparado sirve con confianza y alegría" },
              { frente: "¿Quién debería servir solo y sin preparación?", reverso: "Nadie.", apoyo: "Nadie debería servir solo y sin preparación" },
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
            consigna: "Sobre cómo Jesús preparó y acompañó a los que envió: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Jesús envió a los doce de dos en dos, y les dio autoridad.", verdad: true, explica: "Jesús «llamó a los doce, y comenzó a enviarlos de dos en dos; y les dio autoridad»: los envió acompañados y con lo que necesitaban.", apoyo: "Los envió acompañados y con lo que necesitaban", ref: "Marcos 6:7" },
              { texto: "Jesús envió a los doce uno por uno, cada uno por su cuenta.", verdad: false, explica: "Los envió de dos en dos: acompañados y con lo que necesitaban.", apoyo: "Jesús envió a los doce de dos en dos y con autoridad", ref: "Marcos 6:7" },
              { texto: "Los setenta volvieron con gozo y le contaron a Jesús lo que pasó.", verdad: true, explica: "Después de servir, se vuelve a conversar con el líder.", apoyo: "Después de servir, se vuelve a conversar con el líder", ref: "Lucas 10:17" },
            ],
          },
          {
            consigna: "Sobre el ejemplo de Jesús y del equipo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Después de enviarlos, Jesús dejó solos a sus discípulos.", verdad: false, explica: "Jesús no envió a sus discípulos sin enseñarles, y tampoco los dejó solos después.", apoyo: "Jesús no envió a sus discípulos sin enseñarles, y tampoco los dejó solos después" },
              { texto: "Hebreos 10:24 pide estimularnos unos a otros al amor y a las buenas obras.", verdad: true, explica: "«Y considerémonos unos a otros para estimularnos al amor y a las buenas obras»: el equipo se anima mutuamente.", apoyo: "la Biblia pide estimularnos unos a otros al amor y a las buenas obras", ref: "Hebreos 10:24" },
              { texto: "Los setenta volvieron tristes y se fueron sin hablar con Jesús.", verdad: false, explica: "«Volvieron los setenta con gozo», y le contaron a Jesús lo que pasó.", apoyo: "«Volvieron los setenta con gozo», y le contaron a Jesús lo que pasó", ref: "Lucas 10:17" },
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
            consigna: "Une cada parte de la preparación con lo que incluye.",
            pares: [
              ["La orientación", "La visión de la iglesia, las políticas y el manual del ministerio"],
              ["La capacitación práctica", "Ve cómo se hace, lo hace con ayuda, luego solo y enseña a otro"],
              ["Los recursos", "Las listas, los materiales y a quién llamar"],
              ["El acompañamiento", "Un líder que pregunta cómo está y no solo qué hizo"],
              ["La comunicación", "Los turnos con tiempo y los cambios avisados"],
            ],
            apoyo: "Organizar la orientación, la capacitación práctica y el acompañamiento de los voluntarios",
            explica: "La orientación da la visión, las políticas y el manual; la capacitación práctica va de ver cómo se hace a enseñar a otro; los recursos son lo que necesita a mano; el acompañamiento es un líder que pregunta cómo está; y la comunicación avisa los turnos y los cambios con tiempo.",
          },
          {
            consigna: "Esteban entra al equipo de sonido. Une cada parte de su preparación con lo que recibe.",
            pares: [
              ["La orientación", "Le explican la visión, las políticas y el manual del sonido"],
              ["La capacitación práctica", "Primero mira cómo se hace, y después lo hace con ayuda"],
              ["Los recursos", "Tiene a mano la lista de los cables y a quién llamar"],
              ["El acompañamiento", "Su líder le pregunta cómo está, y no solo qué hizo"],
              ["La conversación después de servir", "Hablan de qué salió bien, qué fue difícil y qué aprendieron"],
            ],
            apoyo: "La conversación después de servir: qué salió bien, qué fue difícil y qué aprendimos",
            explica: "En la orientación recibe la visión, las políticas y el manual; en la capacitación práctica, primero mira y después hace con ayuda; tiene los recursos a mano; su líder lo acompaña; y después de servir conversan qué salió bien, qué fue difícil y qué aprendieron.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo es la capacitación práctica del voluntario.",
            texto: "En la capacitación práctica, el voluntario primero observa cómo se hace, después lo hace con [[ayuda]], luego [[solo]], y al final [[enseña]] a otro.",
            distractores: ["prisa", "nadie", "critica"],
            errores: {
              prisa: "Después de ver cómo se hace, lo hace con ayuda: alguien con experiencia a su lado.",
              nadie: "Después de hacerlo con ayuda, lo hace solo.",
              critica: "Al final, el voluntario enseña a otro.",
            },
            apoyo: "La capacitación práctica: primero ve cómo se hace, después lo hace con ayuda, luego solo, y al final enseña a otro",
            explica: "La capacitación práctica tiene cuatro momentos: primero ve cómo se hace, después lo hace con ayuda, luego solo, y al final enseña a otro.",
          },
          {
            consigna: "Completa lo que recibe el voluntario en su orientación.",
            texto: "Al voluntario se le da una orientación con la [[visión]] de la iglesia, las [[políticas]] y el [[manual]], y un líder que lo acompaña.",
            distractores: ["fama", "chismes", "sueldo"],
            errores: {
              fama: "La orientación da la visión de la iglesia.",
              chismes: "La orientación da las políticas que debe conocer.",
              sueldo: "La orientación da el manual de su ministerio.",
            },
            apoyo: "La orientación: la visión de la iglesia, las políticas que debe conocer y el manual de su ministerio",
            explica: "Al voluntario se le da una orientación con la visión de la iglesia, las políticas que debe conocer y el manual de su ministerio, y un líder que lo acompaña.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "linea",
        versiones: [
          {
            consigna: "Cuatro hermanos nuevos entran al equipo de bienvenida. Ordena su plan de capacitación en el tiempo, del primero al último.",
            eventos: [
              { texto: "Una orientación de una hora: la visión, la privacidad de los datos y el manual", fecha: "Paso 1" },
              { texto: "Cada uno acompaña a un voluntario con experiencia y solo observa", fecha: "El primer domingo" },
              { texto: "Saludan y acompañan a los nuevos con su compañero al lado", fecha: "El segundo domingo" },
              { texto: "Sirven solos, con la coordinadora cerca para cualquier pregunta", fecha: "El tercer domingo" },
              { texto: "La coordinadora le pregunta a cada uno si quiere seguir", fecha: "Al mes" },
              { texto: "Repasan las políticas de protección y de seguridad", fecha: "Un repaso al año" },
            ],
            apoyo: "Paso 2, el primer domingo, que cada uno acompañe a un voluntario con experiencia y solo observe",
            explica: "Primero, una orientación de una hora; el primer domingo, solo observan; el segundo, sirven con ayuda; el tercero, solos y con la coordinadora cerca; al mes, se les pregunta si quieren seguir; y cada año, un repaso de las políticas.",
          },
          {
            consigna: "Tres jóvenes entran al equipo de sonido, y tú preparas su capacitación. Ordena el plan en el tiempo, del primero al último.",
            eventos: [
              { texto: "Les das la visión de la iglesia, las políticas y el manual del sonido", fecha: "Paso 1" },
              { texto: "Cada uno mira cómo trabaja un voluntario con experiencia", fecha: "El primer domingo" },
              { texto: "Manejan la consola con su compañero al lado", fecha: "El segundo domingo" },
              { texto: "Manejan la consola solos, contigo cerca", fecha: "El tercer domingo" },
              { texto: "Les preguntas a cada uno si quiere seguir", fecha: "Al mes" },
              { texto: "Repasan las políticas de seguridad del equipo", fecha: "Un repaso al año" },
            ],
            apoyo: "La capacitación no termina el primer mes: un repaso al año, sobre todo de las políticas de protección y de seguridad, mantiene al equipo al día",
            explica: "El plan sigue la capacitación práctica: primero la orientación, después mira, hace con ayuda y luego solo; al mes se les pregunta si siguen, y cada año hay un repaso, porque la capacitación no termina el primer mes.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Nadie debería servir solo y sin preparación",
            situacion: "Coordinas el equipo de ujieres. Cinco hermanos nuevos se unieron este mes, y te toca prepararlos para servir en los cultos.",
            escenas: [
              {
                id: "e1",
                narra: "El primer culto con ellos es en una semana.",
                pregunta: "¿Cómo empiezas?",
                opciones: [
                  { texto: "Con una orientación: la visión, las políticas y el manual.", valor: 2, explica: "La orientación da la visión de la iglesia, las políticas que debe conocer y el manual de su ministerio.", siguiente: "e2" },
                  { texto: "Los pones a servir el domingo y que aprendan sobre la marcha.", valor: 0, explica: "El voluntario improvisado descubre las políticas cuando ya se equivocó: nadie debería servir solo y sin preparación.", siguiente: "e1b" },
                  { texto: "Les mandas el manual por mensaje, sin reunirte con ellos.", valor: 1, explica: "El manual ayuda, pero la orientación también da la visión y las políticas, y nadie debería servir solo.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "En su primer culto, un ujier nuevo no sabe qué hacer cuando una señora se desmaya.",
                pregunta: "¿Qué cambias?",
                opciones: [
                  { texto: "Les das la orientación y les dices a quién llamar si algo falla.", valor: 2, explica: "El voluntario preparado sabe a quién llamar si algo falla; el improvisado no sabe qué hacer.", siguiente: "e2" },
                  { texto: "Lo regañas delante de todos, para que el próximo domingo ponga más atención.", valor: 0, explica: "No sabía qué hacer porque nadie lo preparó: se le da la orientación y los recursos, como a quién llamar.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya tuvieron su orientación, y llega su primer domingo.",
                pregunta: "¿Qué hacen ese día?",
                opciones: [
                  { texto: "Cada uno acompaña a un ujier con experiencia y solo observa.", valor: 2, explica: "El primer domingo, cada uno acompaña a un voluntario con experiencia y solo observa." },
                  { texto: "Cada uno sirve solo en una puerta distinta, para ganar tiempo.", valor: 0, explica: "El voluntario preparado sirvió junto a alguien con experiencia; al improvisado lo dejaron solo el primer día." },
                  { texto: "Sirven en pareja entre ellos, los cinco nuevos, sin nadie con experiencia.", valor: 1, explica: "Ir de dos en dos ayuda, pero el primer día se acompaña a alguien con experiencia y solo se observa." },
                ],
              },
              {
                id: "e3",
                narra: "Después del segundo domingo, en el que sirvieron con ayuda, todos se van rápido a sus casas.",
                pregunta: "¿Qué haces la próxima vez?",
                opciones: [
                  { texto: "Conversan diez minutos: qué salió bien y qué fue difícil.", valor: 2, explica: "Al terminar cada domingo se conversa diez minutos: qué salió bien y qué fue difícil. Los setenta volvieron a contarle a Jesús lo que pasó." },
                  { texto: "Les mandas por mensaje una lista con todos los errores que viste.", valor: 0, explica: "La conversación después de servir mira qué salió bien, qué fue difícil y qué aprendieron, y no solo los errores." },
                  { texto: "Solo les preguntas si vendrán el próximo domingo.", valor: 0, explica: "El acompañamiento pregunta cómo está, y no solo qué hizo: después de servir se conversa." },
                ],
              },
            ],
          },
          {
            apoyo: "Preparado: sirvió dos veces junto a alguien con experiencia. Improvisado: lo dejaron solo el primer día",
            situacion: "Diriges el equipo de transporte. Dos choferes ya seleccionados empiezan este mes a recoger a los hermanos mayores para el culto.",
            escenas: [
              {
                id: "e1",
                narra: "Antes de su primer recorrido, quieres que conozcan la visión y las políticas.",
                pregunta: "¿Qué les das?",
                opciones: [
                  { texto: "Una orientación con la visión, las políticas y el manual.", valor: 2, explica: "La orientación: la visión de la iglesia, las políticas que debe conocer y el manual de su ministerio.", siguiente: "e2" },
                  { texto: "Las llaves de la camioneta y la lista de direcciones, y que se arreglen.", valor: 0, explica: "Un voluntario sin preparación se siente perdido y comete errores que lo desaniman.", siguiente: "e1b" },
                  { texto: "Un mensaje con las políticas, pero sin la visión ni el manual.", valor: 1, explica: "Las políticas ayudan, pero la orientación también da la visión y el manual.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "En su primer recorrido, uno de ellos se pierde y no sabe a quién llamar.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le das los recursos: la lista de direcciones y a quién llamar.", valor: 2, explica: "Los recursos son lo que necesita a mano, como las listas, los materiales y a quién llamar.", siguiente: "e2" },
                  { texto: "Le dices que la próxima vez se fije mejor en el camino y no se pierda.", valor: 0, explica: "El voluntario preparado sabe a quién llamar si algo falla; el improvisado no sabe qué hacer.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Llega el primer domingo de recorridos.",
                pregunta: "¿Cómo lo organizas?",
                opciones: [
                  { texto: "Cada uno va con un chofer con experiencia y solo observa.", valor: 2, explica: "Primero ve cómo se hace, junto a alguien con experiencia; después lo hace con ayuda, y luego solo." },
                  { texto: "Cada uno maneja solo su propia ruta desde el primer domingo, sin ayuda.", valor: 0, explica: "Al improvisado lo dejaron solo el primer día; el preparado sirvió junto a alguien con experiencia." },
                  { texto: "Los dos nuevos van juntos, sin ningún chofer con experiencia.", valor: 1, explica: "Ir acompañados ayuda, pero el primer día se va junto a alguien con experiencia." },
                ],
              },
              {
                id: "e3",
                narra: "Ya llevan un mes manejando solos, y lo hacen bien.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Les preguntas si quieren seguir, y luego que enseñen a otro.", valor: 2, explica: "Al mes, se le pregunta a cada uno si quiere seguir y, más adelante, se le invita a enseñar a otro nuevo." },
                  { texto: "Dejas de hablar con ellos, porque ya no necesitan a nadie que los guíe.", valor: 0, explica: "La capacitación no termina el primer mes, y el líder sigue preguntando cómo está cada uno." },
                  { texto: "Les das más rutas, sin preguntarles si quieren o pueden seguir.", valor: 0, explica: "Al mes se le pregunta a cada uno si quiere seguir." },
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
            apoyo: "Jesús envió a los doce de dos en dos y con autoridad, los setenta volvieron a contarle lo que pasó",
            ref: "Marcos 6:7",
            clave: {
              id: "pr-liderazgo-administracion-3-4-a7-1",
              tipo: "corta",
              pregunta: "Con Marcos 6:7 y Lucas 10:17, explica cómo preparó y acompañó Jesús a los que envió.",
              ideas: [
                { id: "dos", peso: 50, texto: "Los envió de dos en dos y con autoridad: acompañados y con lo que necesitaban.", formas: ["dos en dos", "en parejas", "de a dos", "acompanad*", "con autoridad", "les dio autoridad", "dio autoridad", "lo que necesitaban"] },
                { id: "volver", peso: 50, texto: "Los setenta volvieron y le contaron lo que pasó: después de servir se conversa con el líder.", formas: ["le contaron", "contarle", "contaron lo que", "volvieron", "regresaron", "conversa* con el lider", "conversa* con su lider", "lo que paso", "lo que hicieron"] },
              ],
              modelo: "Jesús los envió de dos en dos y les dio autoridad: fueron acompañados y con lo que necesitaban. Cuando los setenta volvieron con gozo, le contaron lo que pasó; así, después de servir, se vuelve a conversar con el líder.",
            },
          },
          {
            apoyo: "Jesús no envió a sus discípulos sin enseñarles, y tampoco los dejó solos después",
            ref: "Lucas 10:17",
            clave: {
              id: "pr-liderazgo-administracion-3-4-a7-2",
              tipo: "corta",
              pregunta: "Un líder quiere mandar a servir a los nuevos sin prepararlos ni volver a hablar con ellos. ¿Qué le enseña el ejemplo de Jesús en Marcos 6:7 y Lucas 10:17?",
              ideas: [
                { id: "dos", peso: 50, texto: "Jesús no los mandó solos ni sin nada: los envió de dos en dos y con autoridad.", formas: ["dos en dos", "en parejas", "de a dos", "acompanad*", "con autoridad", "les dio autoridad", "dio autoridad", "lo que necesitaban"] },
                { id: "volver", peso: 50, texto: "Al volver, los setenta le contaron lo que pasó: después de servir se conversa con el líder.", formas: ["le contaron", "contarle", "contaron lo que", "volvieron", "regresaron", "conversa* con el lider", "conversa* con su lider", "lo que paso", "lo que hicieron"] },
              ],
              modelo: "Le enseña que Jesús no los mandó solos ni sin nada: envió a los doce de dos en dos y con autoridad. Y cuando los setenta regresaron, le contaron lo que pasó, porque después de servir se conversa con el líder.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Cuidar, reconocer y renovar
    "liderazgo-administracion-3-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le advirtió Jetro a Moisés si seguía solo?", reverso: "Que desfallecería.", apoyo: "Jetro le advirtió a Moisés que desfallecería si seguía solo" },
              { frente: "Según la lección, ¿a quién cansa el exceso de trabajo?", reverso: "Al que sirve y al pueblo.", apoyo: "El exceso de trabajo cansa al que sirve y al pueblo" },
              { frente: "¿Qué dijo Pablo de Febe?", reverso: "Que había ayudado a muchos, y a él mismo.", apoyo: "de Febe dijo que «ella ha ayudado a muchos, y a mí mismo»" },
              { frente: "¿Por qué dejan de servir muchos voluntarios?", reverso: "Porque se cansaron sin que nadie lo notara.", apoyo: "Muchos voluntarios no dejan de servir porque se enojaron, sino porque se cansaron sin que nadie lo notara" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo reconocía Pablo a los que servían?", reverso: "En público.", apoyo: "Pablo reconocía en público a los que servían" },
              { frente: "¿Quiénes daban gracias por Priscila y Aquila, además de Pablo?", reverso: "Todas las iglesias de los gentiles.", apoyo: "de Priscila y Aquila, que «no sólo yo doy gracias, sino también todas las iglesias de los gentiles»" },
              { frente: "¿Qué pidió Pablo hacer con los que son como Epafrodito?", reverso: "Tenerlos en estima.", apoyo: "pidió tener en estima a los que sirven como Epafrodito" },
              { frente: "¿Qué le pasa a un equipo descuidado?", reverso: "Se quema y se va en silencio.", apoyo: "uno descuidado se quema y se va en silencio" },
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
            consigna: "Pablo daba gracias por Priscila y Aquila. ¿Quiénes más daban gracias por ellos? Toca las palabras que lo dicen.",
            texto: "no sólo yo doy gracias, sino también [[todas las iglesias de los gentiles]]",
            apoyo: "Pablo reconocía en público a los que servían",
            ref: "Romanos 16:3-4",
            explica: "De Priscila y Aquila, Pablo dijo: «no sólo yo doy gracias, sino también todas las iglesias de los gentiles». Así se reconoce en público el trabajo de los que sirven.",
          },
          {
            consigna: "Jetro vio a Moisés con todo el trabajo. ¿Qué le dijo que le pasaría a él y al pueblo? Toca las palabras que lo dicen.",
            texto: "No está bien lo que haces. [[Desfallecerás del todo]], tú, y también este pueblo que está contigo",
            apoyo: "El exceso de trabajo cansa al que sirve y al pueblo",
            ref: "Éxodo 18:17-18",
            explica: "Jetro le dijo a Moisés: «Desfallecerás del todo, tú, y también este pueblo que está contigo». El exceso de trabajo cansa al que sirve y al pueblo: por eso se cuida al que sirve.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un equipo que se cuida o uno que se quema? Lleva cada frase a su grupo.",
            grupos: ["Se cuida", "Se quema"],
            frases: [
              { texto: "El líder pregunta cómo está su familia", grupo: 0 },
              { texto: "Se celebra lo que Dios hizo", grupo: 0 },
              { texto: "El que necesita descansar, descansa sin culpa", grupo: 0 },
              { texto: "Los turnos rotan para que nadie sirva siempre", grupo: 0 },
              { texto: "El líder solo pregunta si vendrá el domingo", grupo: 1 },
              { texto: "Solo se habla de lo que salió mal", grupo: 1 },
              { texto: "El que descansa es visto como poco comprometido", grupo: 1 },
              { texto: "Una misma persona carga con muchos ministerios", grupo: 1 },
            ],
            apoyo: "Se cuida: el líder pregunta cómo está su familia. Se quema: solo pregunta si vendrá el domingo",
            explica: "Un equipo se cuida cuando el líder pregunta por la familia, se celebra lo que Dios hizo, se descansa sin culpa y se reparte la carga; se quema cuando solo importa si vendrá el domingo, se habla solo de lo malo y descansar se ve como poco compromiso.",
          },
          {
            consigna: "¿Qué hace el líder en cada caso: reparte la carga, reconoce o escucha? Lleva cada frase a su grupo.",
            grupos: ["Reparte la carga", "Reconoce", "Escucha"],
            frases: [
              { texto: "Arma turnos rotativos en el equipo", grupo: 0 },
              { texto: "Cuida que nadie sirva todos los domingos sin descanso", grupo: 0 },
              { texto: "Le da las gracias en persona", grupo: 1 },
              { texto: "Le escribe una nota de gratitud", grupo: 1 },
              { texto: "Organiza una celebración al año", grupo: 1 },
              { texto: "Le pregunta qué le ayuda", grupo: 2 },
              { texto: "Le pregunta qué le pesa", grupo: 2 },
            ],
            apoyo: "Reconocer: dar las gracias en persona, una nota escrita y una celebración al año",
            explica: "Repartir la carga es armar turnos rotativos, para que nadie sirva todos los domingos sin descanso; reconocer es dar las gracias en persona, una nota escrita y una celebración al año; y escuchar es preguntar qué le ayuda y qué le pesa.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa las señales del cansancio de un voluntario.",
            texto: "Las señales del cansancio son llegar [[tarde]], [[faltar]], perder la alegría o contestar con [[enojo]].",
            distractores: ["temprano", "ayudar", "cariño"],
            errores: {
              temprano: "Llegar tarde es una señal del cansancio, no llegar temprano.",
              ayudar: "Faltar es una señal del cansancio.",
              "cariño": "Contestar con enojo es una señal del cansancio.",
            },
            apoyo: "Notar las señales del cansancio: llegar tarde, faltar, perder la alegría o contestar con enojo",
            explica: "Para prevenir el cansancio, el líder nota sus señales: llegar tarde, faltar, perder la alegría o contestar con enojo.",
          },
          {
            consigna: "Completa cómo se renueva el compromiso de un voluntario.",
            texto: "El compromiso se hace por un tiempo, por ejemplo un [[año]], y al terminar se conversa si sigue, cambia o [[descansa]], y si se va, se le despide con [[gratitud]].",
            distractores: ["siglo", "huye", "reproche"],
            errores: {
              siglo: "El compromiso es por un tiempo, por ejemplo un año.",
              huye: "Al terminar se conversa si sigue, cambia o descansa.",
              reproche: "Si se va, se le despide con gratitud.",
            },
            apoyo: "Renovar: un compromiso por un tiempo, por ejemplo un año, y al terminar conversar si sigue, cambia o descansa, y despedirlo con gratitud si se va",
            explica: "Renovar es hacer un compromiso por un tiempo, por ejemplo un año; al terminar se conversa si sigue, cambia o descansa, y si se va, se le despide con gratitud.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Cuidar al que sirve es tan importante como invitarlo",
            ref: "Éxodo 18:17-18",
            titulo: "El técnico de sonido de siempre",
            relato: [
              "Eres el coordinador de voluntarios. Héctor maneja el sonido todos los domingos desde hace tres años, y nadie más sabe hacerlo.",
              "Últimamente llega tarde, contesta con enojo cuando algo falla y ya no se queda a conversar después del culto.",
              "Se acerca el fin de su compromiso del año, y te toca la conversación anual con él.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué ves en lo que le pasa a Héctor?",
                opciones: [
                  { texto: "Señales del cansancio: llega tarde y contesta con enojo.", bien: true, explica: "Llegar tarde, faltar, perder la alegría o contestar con enojo son señales del cansancio." },
                  { texto: "Un mal carácter que hay que corregirle delante del equipo.", explica: "Si un voluntario falla, se habla con él en privado y con mansedumbre, no delante del equipo; y aquí hay señales del cansancio." },
                  { texto: "Que ya no ama a Dios como antes, y por eso sirve de mala gana.", explica: "Muchos no dejan de servir porque se enojaron, sino porque se cansaron sin que nadie lo notara." },
                ],
                apoyo: "Notar las señales del cansancio: llegar tarde, faltar, perder la alegría o contestar con enojo",
                explica: "Héctor sirve todos los domingos sin descanso: llegar tarde y contestar con enojo son señales del cansancio.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezas la conversación?",
                opciones: [
                  { texto: "A solas y sin prisa, dándole las gracias por sus años de servicio.", bien: true, explica: "Paso 1: invitarlo a conversar a solas, sin prisa, y empezar dándole las gracias por sus años de servicio." },
                  { texto: "Al final del culto, de pie en el pasillo, preguntándole por qué llega tarde.", explica: "La conversación es a solas y sin prisa, y empieza con las gracias." },
                  { texto: "Delante de todo el equipo, para que vean que en el sonido se habla de frente.", explica: "Se habla con él a solas, no delante del equipo." },
                  { texto: "Por mensaje, con la lista de todas las veces que llegó tarde este año.", explica: "Se empieza dándole las gracias, a solas y sin prisa, no con una lista de sus fallas." },
                ],
                apoyo: "Paso 1, invitarla a conversar a solas, sin prisa, y empezar dándole las gracias por sus años de servicio",
                explica: "La conversación anual se tiene a solas, sin prisa, y empieza dándole las gracias por sus años de servicio.",
              },
              {
                tipo: "situacion",
                pregunta: "Héctor te cuenta que su papá está enfermo y que no descansa nunca. ¿Qué haces?",
                opciones: [
                  { texto: "Lo escucho sin juzgar, y le pregunto qué le pesa y qué le ayudaría.", bien: true, explica: "Pasos 2 y 3: preguntarle cómo está él y su familia, escucharlo sin juzgar, y preguntarle qué le pesa y qué le ayudaría." },
                  { texto: "Le digo que todos tenemos problemas, y que el sonido no se puede parar ningún domingo.", explica: "Al que sirve también hay que servirle: se le escucha sin juzgar." },
                  { texto: "Le doy un sermón sobre el compromiso, para que no vuelva a llegar tarde.", explica: "Se le escucha sin juzgar: en un equipo que se quema, el que descansa es visto como poco comprometido." },
                  { texto: "Cambio de tema, porque lo de su familia no tiene que ver con el ministerio.", explica: "Un equipo que se cuida pregunta cómo está su familia, y no solo si vendrá el domingo." },
                ],
                apoyo: "Paso 3, preguntarle qué le pesa y qué le ayudaría",
                explica: "Se le pregunta cómo está él y su familia, se le escucha sin juzgar, y se le pregunta qué le pesa y qué le ayudaría.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le ofreces?",
                opciones: [
                  { texto: "Servir dos domingos al mes, cambiar de lugar o descansar unos meses.", bien: true, explica: "Paso 4: ofrecerle opciones: servir dos domingos al mes, cambiar de lugar o tomar un descanso de unos meses." },
                  { texto: "Que siga todos los domingos como siempre, pero que llegue media hora antes.", explica: "Así seguiría sirviendo todos los domingos sin descanso: se le ofrecen opciones." },
                  { texto: "Que deje el ministerio para siempre, porque ya no sirve para el sonido.", explica: "Se le ofrecen opciones, con la libertad de seguir, cambiar o descansar." },
                  { texto: "Más tareas en el equipo, para que se sienta más importante que antes.", explica: "Repartir la carga es que nadie sirva todos los domingos sin descanso, no darle más." },
                ],
                apoyo: "Paso 4, ofrecerle opciones: servir dos domingos al mes, cambiar de lugar o tomar un descanso de unos meses",
                explica: "Al voluntario cansado se le ofrecen opciones: servir dos domingos al mes, cambiar de lugar o tomar un descanso de unos meses.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, volver a conversar en unos meses, y reconocer su servicio delante del equipo",
                clave: {
                  id: "pr-liderazgo-administracion-3-5-a5-1",
                  tipo: "corta",
                  pregunta: "Héctor elige descansar dos meses. ¿Qué haces después de acordarlo con él?",
                  ideas: [
                    { id: "turnos", peso: 50, texto: "Ajustar los turnos del equipo y orar juntos.", formas: ["ajust* turnos", "ajust* los turnos", "reorganiz* turnos", "reorganiz* los turnos", "cambi* los turnos", "turnos del equipo", "cubr* sus domingos", "cubr* su lugar", "otro hermano", "otro tecnico", "oramos juntos", "orar juntos", "oraremos juntos", "orar con el", "orare con el", "oro con el"] },
                    { id: "volver", peso: 50, texto: "Volver a conversar en unos meses y reconocer su servicio delante del equipo.", formas: ["volv* a conversar", "volv* a hablar", "en unos meses", "despues de los dos meses", "despues de esos meses", "al volver", "cuando vuelva", "reconoc* su servicio", "delante del equipo", "frente al equipo", "agradec* delante", "agradec* frente"] },
                  ],
                  modelo: "Ajusto los turnos del equipo para cubrir sus domingos, y oramos juntos. En unos meses vuelvo a conversar con él, y reconozco su servicio delante del equipo, sin que se sienta culpable por descansar.",
                },
              },
            ],
          },
          {
            apoyo: "Un equipo cuidado sirve por años; uno descuidado se quema y se va en silencio",
            ref: "Romanos 16:1-4",
            titulo: "El café de cada domingo",
            relato: [
              "Eres la coordinadora de voluntarios. Noemí prepara el café de la bienvenida todos los domingos desde hace cinco años, y además ayuda en la limpieza y en el coro.",
              "Este mes faltó dos domingos, y las demás dicen que ya no sonríe como antes.",
              "Llega el fin de su compromiso del año, y te toca conversar con ella.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Una hermana del equipo te dice que a Noemí le falta compromiso y que hay que llamarle la atención. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que faltar y perder la alegría pueden ser señales del cansancio.", bien: true, explica: "Notar las señales del cansancio: llegar tarde, faltar, perder la alegría o contestar con enojo." },
                  { texto: "Que tiene razón, y que se lo dirás a Noemí delante de todas el domingo.", explica: "Si un voluntario falla, se habla con él en privado y con mansedumbre." },
                  { texto: "Que lo mejor es sacarla del equipo, porque ya no le interesa servir.", explica: "Muchos dejan de servir porque se cansaron sin que nadie lo notara: primero se la escucha." },
                  { texto: "Que no importa, porque mientras haya café, lo demás no es asunto tuyo.", explica: "Cuidar al que sirve es tan importante como invitarlo." },
                ],
                apoyo: "Notar las señales del cansancio: llegar tarde, faltar, perder la alegría o contestar con enojo",
                explica: "Faltar y perder la alegría son señales del cansancio: un equipo descuidado se quema y se va en silencio.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué ves en la carga de Noemí?",
                opciones: [
                  { texto: "Que carga con muchos ministerios a la vez, y sin descanso.", bien: true, explica: "Poner límites es que una persona no cargue con muchos ministerios a la vez, y repartir la carga es que nadie sirva todos los domingos sin descanso." },
                  { texto: "Que tiene poca carga, y que podría ayudar también con los niños.", explica: "Poner límites es que una persona no cargue con muchos ministerios a la vez." },
                  { texto: "Que su carga está bien, porque a ella siempre le gustó servir.", explica: "El exceso de trabajo cansa al que sirve, aunque le guste servir." },
                  { texto: "Que la carga no importa si uno sirve a Dios con buena voluntad.", explica: "Jetro le dijo a Moisés: «No está bien lo que haces»: el exceso de trabajo cansa al que sirve." },
                ],
                apoyo: "Poner límites: que una persona no cargue con muchos ministerios a la vez",
                explica: "Noemí sirve en tres lugares todos los domingos: al voluntario se le cuida repartiendo la carga y poniendo límites.",
              },
              {
                tipo: "situacion",
                pregunta: "En la conversación, después de darle las gracias, ¿qué haces?",
                opciones: [
                  { texto: "Le pregunto cómo está ella y su familia, y la escucho sin juzgar.", bien: true, explica: "Paso 2: preguntarle cómo está ella y su familia, y escucharla sin juzgar." },
                  { texto: "Le leo la lista de los domingos que faltó y le pido una explicación.", explica: "Se le pregunta cómo está ella y su familia, y se la escucha sin juzgar." },
                  { texto: "Le digo que el equipo está molesto con ella, para que reaccione.", explica: "La conversación anual escucha sin juzgar: pregunta cómo está ella y su familia." },
                  { texto: "Le cuento mis propios problemas, para que vea que no es la única.", explica: "La conversación es para escucharla a ella: cómo está, qué le pesa y qué le ayudaría." },
                ],
                apoyo: "Paso 2, preguntarle cómo está ella y su familia, y escucharla sin juzgar",
                explica: "Después de las gracias, se le pregunta cómo está ella y su familia, y se la escucha sin juzgar.",
              },
              {
                tipo: "situacion",
                pregunta: "Noemí te dice que quiere seguir con el café, pero no con lo demás. ¿Qué haces?",
                opciones: [
                  { texto: "Acordamos lo que ella elige, ajusto los turnos y oramos juntas.", bien: true, explica: "Paso 5: acordar lo que ella elija, ajustar los turnos del equipo y orar juntas." },
                  { texto: "Le pido que siga con todo un año más, porque no hay nadie que la reemplace.", explica: "Renovar es conversar si sigue, cambia o descansa, con libertad: se acuerda lo que ella elija." },
                  { texto: "Le acepto que deje lo demás, pero le digo que la ven poco comprometida.", explica: "En un equipo que se cuida, el que necesita descansar descansa sin culpa." },
                  { texto: "Le quito también el café, para que descanse del todo aunque no quiera.", explica: "Se acuerda lo que ella elija: la libertad de seguir, cambiar o descansar." },
                ],
                apoyo: "Paso 5, acordar lo que ella elija, ajustar los turnos del equipo y orar juntas",
                explica: "Se acuerda lo que ella elija, se ajustan los turnos del equipo y se ora juntos.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, volver a conversar en unos meses, y reconocer su servicio delante del equipo",
                clave: {
                  id: "pr-liderazgo-administracion-3-5-a5-2",
                  tipo: "corta",
                  pregunta: "¿Qué harás en los próximos meses para seguir cuidando a Noemí?",
                  ideas: [
                    { id: "volver", peso: 50, texto: "Volver a conversar con ella en unos meses.", formas: ["volv* a conversar", "volv* a hablar", "en unos meses", "en (dos|tres|cuatro|seis|algunos|pocos) meses", "conversar otra vez", "conversar de nuevo", "hablar otra vez", "hablar de nuevo", "otra conversacion"] },
                    { id: "reconocer", peso: 50, texto: "Reconocer su servicio delante del equipo, con las gracias en persona o una nota escrita.", formas: ["reconoc*", "delante del equipo", "frente al equipo", "agradec*", "las gracias", "nota escrita", "una nota", "celebr*"] },
                  ],
                  modelo: "Volveré a conversar con Noemí en unos meses para ver cómo está. Y reconoceré su servicio delante del equipo, con las gracias en persona y una nota escrita por sus cinco años preparando el café.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "El líder de los ujieres te dice: Mario otra vez dejó su puerta sola en medio del culto. Mejor no le digo nada y le quito el puesto.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que hable con él en privado y con mansedumbre, como enseña Gálatas 6:1.", bien: true, explica: "Si un voluntario no cumple o falla, se habla con él en privado y con mansedumbre, como enseña Gálatas 6:1." },
              { texto: "Que le quite el puesto sin hablar con él, así nadie tiene que pasar un mal rato.", explica: "Antes de decidir nada, se habla con él en privado y con mansedumbre." },
              { texto: "Que lo corrija delante de todos los ujieres, para que a los demás les sirva de lección.", explica: "La corrección es en privado, no delante del equipo." },
              { texto: "Que espere sin decirle nada, a ver si Mario se da cuenta solo de lo que hizo mal.", explica: "No se espera en silencio: se habla con él en privado y con mansedumbre." },
            ],
            apoyo: "Si un voluntario no cumple o falla, se habla con él en privado y con mansedumbre, como enseña Gálatas 6:1",
            ref: "Gálatas 6:1",
            explica: "Cuando un voluntario falla, el líder habla con él en privado y con mansedumbre. Así se cuida también al que sirve.",
          },
          {
            caso: "Una mamá te dice: El voluntario de la sala de los niños los dejó solos media hora durante el culto. ¿Qué van a hacer?",
            pregunta: "¿Qué haces, según la lección?",
            opciones: [
              { texto: "Apartarlo del puesto mientras se aclara, como dice la política.", bien: true, explica: "Si el problema es serio o toca a los niños, se aparta del puesto mientras se aclara, como dice la política." },
              { texto: "Esperar a ver si vuelve a pasar, y mientras tanto dejarlo en la misma sala.", explica: "Si el problema toca a los niños, no se espera: se aparta del puesto mientras se aclara." },
              { texto: "Decirle a la mamá que no exagere, porque el voluntario es de confianza.", explica: "Si el problema toca a los niños, se aparta del puesto mientras se aclara, aunque sea de confianza." },
              { texto: "Contarlo en el grupo de avisos del equipo, para que todos estén alerta.", explica: "No se expone en el grupo: si toca a los niños, se aparta del puesto mientras se aclara, como dice la política." },
            ],
            apoyo: "Si el problema es serio o toca a los niños, se aparta del puesto mientras se aclara, como dice la política",
            explica: "Cuando el problema es serio o toca a los niños, el voluntario se aparta del puesto mientras se aclara, como dice la política.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Jetro le advirtió a Moisés que desfallecería si seguía solo, Pablo reconocía en público a Febe, a Priscila y a Aquila",
            ref: "Romanos 16:1-4",
            clave: {
              id: "pr-liderazgo-administracion-3-5-a7-1",
              tipo: "corta",
              pregunta: "Con Éxodo 18:17-18 y Romanos 16:1-4, explica por qué se cuida y se reconoce a los que sirven.",
              ideas: [
                { id: "cansa", peso: 50, texto: "El exceso de trabajo cansa al que sirve y al pueblo: Jetro le advirtió a Moisés que desfallecería.", formas: ["desfallec*", "exceso de trabajo", "mucho trabajo", "demasiado trabajo", "se cansa*", "no se cans*", "cansa al", "cansancio", "agota*", "se quema*", "no esta bien lo que"] },
                { id: "reconoce", peso: 50, texto: "Pablo reconocía en público a los que servían, como Febe, Priscila y Aquila, y daba gracias por ellos.", formas: ["reconoc*", "en publico", "daba gracias", "doy gracias", "dio gracias", "dar gracias", "agradec*", "febe", "priscila", "aquila"] },
              ],
              modelo: "Porque el exceso de trabajo cansa: Jetro le advirtió a Moisés que desfallecería, él y también el pueblo. Y Pablo reconocía en público a los que servían, como Febe, Priscila y Aquila, y daba gracias por ellos.",
            },
          },
          {
            apoyo: "Al que sirve también hay que servirle",
            ref: "Éxodo 18:17-18",
            clave: {
              id: "pr-liderazgo-administracion-3-5-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice que a los voluntarios no hay que cuidarlos ni darles las gracias, porque sirven a Dios. ¿Qué le respondes con Éxodo 18:17-18 y Romanos 16:1-4?",
              ideas: [
                { id: "cansa", peso: 50, texto: "El exceso de trabajo cansa al que sirve: Jetro le advirtió a Moisés que desfallecería.", formas: ["desfallec*", "exceso de trabajo", "mucho trabajo", "demasiado trabajo", "se cansa*", "no se cans*", "cansa al", "cansancio", "agota*", "se quema*", "no esta bien lo que"] },
                { id: "reconoce", peso: 50, texto: "Pablo reconocía en público a los que servían, como Febe, Priscila y Aquila, y daba gracias por ellos.", formas: ["reconoc*", "en publico", "daba gracias", "doy gracias", "dio gracias", "agradec*", "febe", "priscila", "aquila"] },
              ],
              modelo: "Le respondo que el exceso de trabajo cansa al que sirve: Jetro le advirtió a Moisés que desfallecería. Y Pablo reconocía en público a los que servían, como Febe, Priscila y Aquila, y daba gracias por ellos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. La ley y los voluntarios
    "liderazgo-administracion-3-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Tito 3:1, ¿a quiénes deben sujetarse los creyentes?", reverso: "A los gobernantes y autoridades.", apoyo: "La Biblia manda sujetarse a las autoridades" },
              { frente: "Según Romanos 13:1, ¿de parte de quién es toda autoridad?", reverso: "De parte de Dios.", apoyo: "«Sométase toda persona a las autoridades superiores; porque no hay autoridad sino de parte de Dios»" },
              { frente: "Según la lección, ¿qué es conocer la ley?", reverso: "Parte de ver el mal a tiempo.", apoyo: "Conocer la ley es parte de ver el mal a tiempo" },
              { frente: "Conocer las leyes, ¿a qué ayuda a la iglesia?", reverso: "A proteger a sus voluntarios y a las personas a las que sirven.", apoyo: "Conocerlas ayuda a la iglesia a protegerlos, a proteger a las personas a las que sirven y a no pensar que todo está cubierto cuando no lo está" },
            ],
          },
          {
            tarjetas: [
              { frente: "Aunque sirven por amor, ¿bajo qué están también los voluntarios?", reverso: "Bajo las leyes del país.", apoyo: "Los voluntarios sirven por amor, pero también están bajo las leyes del país" },
              { frente: "Según la lección, servir con amor ¿qué es también?", reverso: "Servir en regla.", apoyo: "Servir con amor también es servir en regla" },
              { frente: "Según Tito 3:1, ¿a qué deben estar dispuestos los creyentes?", reverso: "A toda buena obra.", apoyo: "estar dispuestos a toda buena obra" },
              { frente: "¿Qué es lo legal de esta lección?", reverso: "Una guía general, no un consejo legal.", apoyo: "Lo legal de esta lección es una guía general, no un consejo legal" },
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
            consigna: "Completa por qué la iglesia cumple las leyes que tocan a sus voluntarios.",
            texto: "La Biblia manda [[sujetarse]] a las autoridades, estar dispuestos a toda buena [[obra]] y ver el [[mal]] a tiempo.",
            distractores: ["rebelarse", "excusa", "bien"],
            errores: {
              rebelarse: "La Biblia manda sujetarse a las autoridades: no hay autoridad sino de parte de Dios.",
              excusa: "Tito 3:1 pide estar dispuestos a toda buena obra.",
              bien: "El avisado ve el mal y se esconde: conocer la ley es parte de ver el mal a tiempo.",
            },
            apoyo: "La Biblia manda sujetarse a las autoridades, estar dispuestos a toda buena obra y ver el mal a tiempo",
            ref: "Tito 3:1",
            explica: "La Biblia manda sujetarse a las autoridades, estar dispuestos a toda buena obra y ver el mal a tiempo: por eso la iglesia cumple las leyes que tocan a sus voluntarios.",
          },
          {
            consigna: "Completa por qué la iglesia conoce las leyes que tocan a sus voluntarios.",
            texto: "Los voluntarios sirven por [[amor]], pero también están bajo las [[leyes]] del país, y conocerlas ayuda a la iglesia a [[proteger]] a los que sirven.",
            distractores: ["fuerza", "modas", "castigar"],
            errores: {
              fuerza: "Los voluntarios sirven por amor.",
              modas: "Los voluntarios también están bajo las leyes del país.",
              castigar: "Conocer las leyes ayuda a la iglesia a proteger a sus voluntarios y a las personas a las que sirven.",
            },
            apoyo: "Los voluntarios sirven por amor, pero también están bajo las leyes del país",
            ref: "Romanos 13:1",
            explica: "Los voluntarios sirven por amor, pero también están bajo las leyes del país; conocerlas ayuda a la iglesia a protegerlos y a proteger a las personas a las que sirven.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué protege la ley del voluntario de 1997, y qué no cubre? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "ley", texto: "La ley del voluntario de 1997", x: 30, y: 12 },
              { id: "vol", texto: "El voluntario en sus funciones", x: 12, y: 82 },
              { id: "carro", texto: "Manejar un vehículo que pide licencia", x: 50, y: 55 },
              { id: "iglesia", texto: "La iglesia", x: 82, y: 15 },
              { id: "seguro", texto: "Su propio seguro de responsabilidad", x: 85, y: 85 },
            ],
            enlaces: [
              { de: "ley", a: "vol", relacion: "protege" },
              { de: "ley", a: "carro", relacion: "no cubre" },
              { de: "iglesia", a: "seguro", relacion: "tiene" },
            ],
            distractores: ["reemplaza", "prohíbe"],
            apoyo: "La Ley de Protección del Voluntario de 1997 protege al voluntario que actúa en sus funciones y sin negligencia grave, pero no cubre el manejo de vehículos que piden licencia o seguro ni la responsabilidad de la iglesia",
            explica: "La ley de 1997 protege al voluntario que actúa en sus funciones y sin negligencia grave, pero no cubre el manejo de vehículos que piden licencia o seguro; por eso la iglesia tiene su propio seguro de responsabilidad.",
          },
          {
            consigna: "¿Qué protege la ley de Texas del capítulo 84, y de qué depende la protección de la iglesia? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "texas", texto: "La ley de Texas, capítulo 84", x: 30, y: 12 },
              { id: "vol", texto: "Voluntario de organización benéfica", x: 12, y: 82 },
              { id: "equipo", texto: "Manejar equipo motorizado", x: 50, y: 55 },
              { id: "org", texto: "La protección de la organización", x: 82, y: 15 },
              { id: "seguro", texto: "El seguro que pide la ley", x: 85, y: 85 },
            ],
            enlaces: [
              { de: "texas", a: "vol", relacion: "protege" },
              { de: "texas", a: "equipo", relacion: "tiene una excepción en" },
              { de: "org", a: "seguro", relacion: "depende de" },
            ],
            distractores: ["prohíbe", "reemplaza"],
            apoyo: "La ley de Texas (Código de Práctica y Remedios Civiles, capítulo 84): también protege al voluntario de una organización benéfica que actúa en sus funciones, con excepciones como manejar equipo motorizado; la protección de la organización depende de tener el seguro que pide la ley",
            explica: "La ley de Texas también protege al voluntario de una organización benéfica que actúa en sus funciones, con excepciones como manejar equipo motorizado; y la protección de la organización depende de tener el seguro que pide la ley.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre lo que protege la Ley de Protección del Voluntario: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La Ley de Protección del Voluntario de 1997 también protege a la iglesia.", verdad: false, explica: "Esa ley no cambia la responsabilidad de la organización: por eso la iglesia tiene su propio seguro de responsabilidad.", apoyo: "Creerlo: la ley del voluntario protege también a la iglesia. Saberlo: la iglesia tiene su propio seguro de responsabilidad" },
              { texto: "La ley de 1997 protege al voluntario que actúa en sus funciones y sin negligencia grave.", verdad: true, explica: "Protege al voluntario que actuaba dentro de sus funciones, tenía la licencia que hiciera falta, y cuyo daño no vino de una conducta dolosa, de una negligencia grave o de una imprudencia temeraria.", apoyo: "Al voluntario que actúa en sus funciones y sin negligencia grave" },
              { texto: "La ley de 1997 cubre el daño causado al manejar un vehículo que pide licencia o seguro.", verdad: false, explica: "Eso es justamente lo que no cubre: el daño causado al manejar un vehículo para el que el estado pide licencia o seguro.", apoyo: "Manejar un vehículo que pide licencia o seguro; la responsabilidad de la iglesia" },
            ],
          },
          {
            consigna: "Sobre las millas y el reporte del abuso en Texas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El voluntario que usa su carro para servir puede deducir 14 centavos por milla que no le reembolsaron.", verdad: true, explica: "Puede hacerlo si detalla sus deducciones; y la iglesia puede reembolsarle hasta esa cantidad sin que pague impuesto.", apoyo: "Las millas se deducen a 14 centavos" },
              { texto: "En Texas, toda persona que sospeche el abuso de un menor debe reportarlo de inmediato.", verdad: true, explica: "Toda persona lo reporta de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro; y los profesionales, como los maestros o las enfermeras, a más tardar en 24 horas.", apoyo: "en Texas toda persona reporta de inmediato la sospecha de abuso de un menor, y los profesionales, a más tardar en 24 horas" },
              { texto: "Si un voluntario sospecha un abuso, basta con que se lo cuente al pastor.", verdad: false, explica: "Se reporta a la línea de Texas, como pide la ley: nunca se tapa ni se deja solo en manos del pastor.", apoyo: "Nunca se tapa ni se deja solo en manos del pastor" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Servir con amor también es servir en regla",
            ref: "Proverbios 22:3",
            titulo: "Antes del campamento de jóvenes",
            relato: [
              "Eres el coordinador de voluntarios. En un mes, la iglesia lleva a cuarenta jóvenes a un campamento, con diez voluntarios adultos y tres jóvenes de 16 años que servirán en la cocina.",
              "Cuatro voluntarios llevarán a los jóvenes en sus propios carros, y una de las consejeras es maestra de escuela.",
              "El consejo te pide revisar si el programa está en regla antes de salir.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué revisas de los voluntarios que van a manejar?",
                opciones: [
                  { texto: "Su licencia vigente y su seguro, con una copia en su expediente.", bien: true, explica: "Paso 2: pedir la licencia vigente y el seguro de cada voluntario que maneja, y guardar una copia en su expediente." },
                  { texto: "Nada, porque la ley del voluntario ya los cubre si manejan con mucho cuidado.", explica: "La ley de 1997 no cubre el daño causado al manejar un vehículo para el que el estado pide licencia o seguro." },
                  { texto: "Solo que el carro esté limpio y que tenga espacio para todos los jóvenes.", explica: "Saberlo es revisar la licencia y el seguro de cada chofer." },
                  { texto: "Que cada uno firme que sabe manejar bien, y con eso queda todo cubierto.", explica: "No basta con creer que todo está cubierto: se revisa la licencia y el seguro de cada chofer." },
                ],
                apoyo: "Paso 2, pedir la licencia vigente y el seguro de cada voluntario que maneja, y guardar una copia en su expediente",
                explica: "La ley del voluntario no cubre el manejo de vehículos que piden licencia o seguro: por eso se revisa la licencia y el seguro de cada chofer.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué pides para los tres jóvenes de 16 años que servirán en la cocina?",
                opciones: [
                  { texto: "El permiso de sus padres, y un adulto responsable cerca.", bien: true, explica: "Los menores que sirven lo hacen con el permiso de sus padres y con un adulto responsable cerca." },
                  { texto: "Nada, porque ya son casi adultos y saben cocinar mejor que muchos.", explica: "Siguen siendo menores: sirven con el permiso de sus padres y con un adulto responsable cerca." },
                  { texto: "Que firmen ellos mismos su permiso, para no molestar a sus padres.", explica: "El permiso es de sus padres." },
                  { texto: "Que trabajen solos en la cocina, para que aprendan a ser responsables.", explica: "Los menores que sirven tienen un adulto responsable cerca." },
                ],
                apoyo: "Los menores que sirven: con el permiso de sus padres y con un adulto responsable cerca",
                explica: "Paso 5: pedir el permiso de los padres para los menores que sirven en el campamento, que también sirven con un adulto responsable cerca.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué confirmas de los adultos que servirán con los jóvenes?",
                opciones: [
                  { texto: "Que tienen su selección completa y su capacitación de protección.", bien: true, explica: "Paso 3: confirmar que los que sirven con niños tienen su selección completa y su capacitación de protección." },
                  { texto: "Que son simpáticos, y que los jóvenes los conocen y los quieren mucho.", explica: "La simpatía no basta: se confirma su selección completa y su capacitación de protección." },
                  { texto: "Que ya fueron a otros campamentos, aunque nadie los haya seleccionado.", explica: "Haber ido antes no basta: se confirma su selección completa." },
                  { texto: "Que firmaron la lista de voluntarios, aunque les falten algunos pasos.", explica: "La selección tiene que estar completa, con su capacitación de protección." },
                ],
                apoyo: "Paso 3, confirmar que los que sirven con niños tienen su selección completa y su capacitación de protección, con el reporte de 24 horas para los profesionales",
                explica: "Los que sirven con menores tienen su selección completa y su capacitación de protección.",
              },
              {
                tipo: "situacion",
                pregunta: "La consejera que es maestra de escuela te pregunta qué haría si sospechara un abuso. ¿Qué le dices?",
                opciones: [
                  { texto: "Que lo reporte de inmediato a la línea de Texas, y como maestra, a más tardar en 24 horas.", bien: true, explica: "En Texas, toda persona que sospeche el abuso de un menor lo reporta de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro; y los profesionales, como los maestros, a más tardar en 24 horas." },
                  { texto: "Que se lo cuente primero al pastor y deje que él decida, porque es un asunto de la iglesia.", explica: "Creerlo es contárselo al pastor y listo; saberlo es reportarlo a la línea de Texas, como pide la ley." },
                  { texto: "Que espere a tener pruebas seguras, aunque pasen varias semanas, antes de reportar algo.", explica: "No se esperan pruebas: toda persona que lo sospeche lo reporta de inmediato." },
                  { texto: "Que lo hable con la familia del joven en el campamento, antes de llamar a nadie más.", explica: "La sospecha se reporta de inmediato a la línea de Texas: nunca se tapa." },
                ],
                apoyo: "El reporte del abuso de un menor en Texas: toda persona que lo sospeche debe reportarlo de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro; y los profesionales, como los maestros o las enfermeras, a más tardar en 24 horas",
                explica: "Toda persona que sospeche el abuso de un menor lo reporta de inmediato; los profesionales, como los maestros, a más tardar en 24 horas.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, escribir lo revisado en un informe para el consejo, y consultar a un abogado lo que no esté claro",
                clave: {
                  id: "pr-liderazgo-administracion-3-6-a5-1",
                  tipo: "corta",
                  pregunta: "Terminaste de revisar todo. ¿Qué haces con lo que revisaste, y qué haces con lo que no está claro?",
                  ideas: [
                    { id: "informe", peso: 50, texto: "Escribir lo revisado en un informe para el consejo.", formas: ["informe", "por escrito", "escrib* lo revisado", "present* al consejo", "entreg* al consejo", "inform* al consejo", "para el consejo"] },
                    { id: "abogado", peso: 50, texto: "Consultar a un abogado lo que no esté claro.", formas: ["abogad*", "asesor* legal", "consejero legal"] },
                  ],
                  modelo: "Escribo lo revisado en un informe para el consejo. Y lo que no esté claro, como el seguro de algún chofer, lo consulto con un abogado, porque lo legal de la lección es una guía general.",
                },
              },
            ],
          },
          {
            apoyo: "Conocer la ley es parte de ver el mal a tiempo",
            ref: "Proverbios 22:3",
            titulo: "La revisión que nadie había hecho",
            relato: [
              "Eres la coordinadora de voluntarios. El consejo te pide revisar la protección legal del programa, porque nadie lo ha hecho en años.",
              "Varios voluntarios usan su carro cada semana para llevar comida a los enfermos, y ninguno ha pedido nada por sus millas.",
              "Un diácono te dice: No te preocupes; la ley del voluntario nos protege a todos, también a la iglesia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes al diácono?",
                opciones: [
                  { texto: "Que esa ley no cambia la responsabilidad de la iglesia.", bien: true, explica: "La ley de 1997 no cambia la responsabilidad de la organización: por eso la iglesia tiene su propio seguro de responsabilidad." },
                  { texto: "Que tiene razón, y que entonces no hace falta revisar nada.", explica: "Creerlo es pensar que la ley protege también a la iglesia; saberlo es tener su propio seguro." },
                  { texto: "Que la ley protege a la iglesia, pero solo si es muy grande.", explica: "La ley no cambia la responsabilidad de la organización, sea grande o pequeña." },
                  { texto: "Que la ley del voluntario cubre todo, también el manejo de carros.", explica: "Esa ley no cubre el daño causado al manejar un vehículo que pide licencia o seguro." },
                ],
                apoyo: "Creerlo: la ley del voluntario protege también a la iglesia. Saberlo: la iglesia tiene su propio seguro de responsabilidad",
                explica: "La ley de 1997 protege al voluntario, pero no cambia la responsabilidad de la iglesia: por eso la iglesia tiene su propio seguro de responsabilidad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Con quién revisas el seguro de la iglesia, y qué revisas?",
                opciones: [
                  { texto: "Con el agente de seguros, que la póliza cubra a los voluntarios.", bien: true, explica: "Paso 1: revisar con el agente de seguros que la póliza de responsabilidad de la iglesia cubra las actividades de los voluntarios." },
                  { texto: "Con el tesorero, que haya dinero guardado por si alguien demanda a la iglesia.", explica: "La póliza de responsabilidad se revisa con el agente de seguros." },
                  { texto: "Con nadie: si la iglesia nunca tuvo problemas, ya está bien cubierta.", explica: "No se cree que todo está cubierto: se revisa con el agente de seguros." },
                  { texto: "Con los voluntarios, que cada uno prometa que va a tener mucho cuidado.", explica: "Prometer cuidado no es un seguro: se revisa la póliza con el agente de seguros." },
                ],
                apoyo: "Paso 1, revisar con el agente de seguros que la póliza de responsabilidad de la iglesia cubra las actividades de los voluntarios",
                explica: "La póliza de responsabilidad de la iglesia se revisa con el agente de seguros, para que cubra las actividades de los voluntarios.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con las millas de los voluntarios que llevan comida a los enfermos?",
                opciones: [
                  { texto: "Preparo un formulario para anotarlas, y el consejo decide si las reembolsa.", bien: true, explica: "Paso 4: preparar un formulario para que los voluntarios anoten sus millas, y decidir si la iglesia las reembolsa." },
                  { texto: "Nada, porque las millas de un voluntario no cuentan para los impuestos ni para la iglesia.", explica: "El que usa su carro para servir puede deducir 14 centavos por milla que no le reembolsaron, si detalla sus deducciones." },
                  { texto: "Le pido al tesorero que les pague un sueldo fijo por cada viaje que hagan al mes.", explica: "Si a un voluntario se le empieza a pagar por su servicio, puede dejar de ser voluntario ante la ley: se consulta a un contador." },
                  { texto: "Les digo que cada uno deduzca las millas que quiera, porque nadie lo va a revisar.", explica: "Se deducen 14 centavos por milla que no le reembolsaron, si detalla sus deducciones." },
                ],
                apoyo: "Paso 4, preparar un formulario para que los voluntarios anoten sus millas, y decidir si la iglesia las reembolsa",
                explica: "Las millas se anotan en un formulario, y la iglesia decide si las reembolsa.",
              },
              {
                tipo: "explica",
                apoyo: "Las millas del voluntario: el que usa su carro para servir puede deducir 14 centavos por milla que no le reembolsaron, si detalla sus deducciones, y la iglesia puede reembolsarle hasta esa cantidad sin que pague impuesto",
                clave: {
                  id: "pr-liderazgo-administracion-3-6-a5-2",
                  tipo: "corta",
                  pregunta: "Un voluntario te pregunta cuánto puede deducir por las millas que maneja para servir, y hasta cuánto le puede reembolsar la iglesia. ¿Qué le respondes?",
                  ideas: [
                    { id: "catorce", peso: 50, texto: "Puede deducir 14 centavos por milla que no le reembolsaron, si detalla sus deducciones.", formas: ["14 centavos", "catorce centavos", "14", "catorce"] },
                    { id: "reembolso", peso: 50, texto: "La iglesia puede reembolsarle hasta esa cantidad sin que pague impuesto.", formas: ["hasta esa cantidad", "hasta ese monto", "hasta 14", "hasta catorce", "sin pagar impuesto", "sin que pague impuesto", "sin impuesto", "sin impuestos", "libre de impuesto", "libre de impuestos", "no paga impuesto", "no pague impuesto"] },
                  ],
                  modelo: "Le respondo que puede deducir 14 centavos por cada milla que no le reembolsaron, si detalla sus deducciones. Y la iglesia puede reembolsarle hasta esa cantidad sin que pague impuesto.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un voluntario del transporte te dice: Sospecho que a uno de los niños que llevo le hacen daño en su casa. Ya se lo conté al pastor; ¿con eso basta?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no basta: debe reportarlo de inmediato a la línea de Texas.", bien: true, explica: "Toda persona que sospeche el abuso de un menor debe reportarlo de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro." },
              { texto: "Que sí: ahora el pastor decidirá con calma si conviene hacer algo más.", explica: "Creerlo es contárselo al pastor y listo; saberlo es reportarlo a la línea de Texas, como pide la ley." },
              { texto: "Que espere a tener pruebas seguras, aunque tarde, antes de reportar algo.", explica: "No se esperan pruebas: la sospecha se reporta de inmediato." },
              { texto: "Que hable primero con los padres del niño, para salir de dudas sin molestar.", explica: "La ley pide reportar la sospecha de inmediato a la línea de Texas: nunca se tapa." },
            ],
            apoyo: "Creerlo: si alguien sospecha un abuso, se lo cuenta al pastor y listo. Saberlo: se reporta a la línea de Texas, como pide la ley",
            explica: "En Texas, toda persona que sospeche el abuso de un menor lo reporta de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro: nunca se tapa ni se deja solo en manos del pastor.",
          },
          {
            caso: "Una enfermera que sirve en la clase de los niños te dice: Vi marcas en el brazo de una niña y sospecho que la maltratan. ¿Tengo una semana para reportarlo?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no: lo reporta de inmediato, y como enfermera, a más tardar en 24 horas.", bien: true, explica: "Toda persona que lo sospeche debe reportarlo de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro; y los profesionales, como los maestros o las enfermeras, a más tardar en 24 horas." },
              { texto: "Que sí, que tiene una semana, siempre que primero lo hable con el pastor de la iglesia.", explica: "No hay una semana: los profesionales, como las enfermeras, lo reportan a más tardar en 24 horas, y nunca se deja solo en manos del pastor." },
              { texto: "Que no lo reporte ella, porque llamar le toca solamente a la familia de la niña.", explica: "Toda persona que lo sospeche debe reportarlo de inmediato; los profesionales, como las enfermeras, a más tardar en 24 horas." },
              { texto: "Que espere a que la niña le cuente todo, para tener pruebas antes de llamar.", explica: "No se esperan pruebas: la sospecha se reporta de inmediato." },
            ],
            apoyo: "Toda persona reporta de inmediato; los profesionales, en 24 horas",
            explica: "En Texas, toda persona que sospeche el abuso de un menor lo reporta de inmediato, y los profesionales, como los maestros o las enfermeras, a más tardar en 24 horas.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La Biblia manda sujetarse a las autoridades, estar dispuestos a toda buena obra y ver el mal a tiempo",
            ref: "Tito 3:1",
            clave: {
              id: "pr-liderazgo-administracion-3-6-a7-1",
              tipo: "corta",
              pregunta: "Con Tito 3:1 y Romanos 13:1, explica por qué la iglesia cumple las leyes que tocan a sus voluntarios.",
              ideas: [
                { id: "sujetarse", peso: 50, texto: "La Biblia manda sujetarse a las autoridades y obedecer, porque no hay autoridad sino de parte de Dios.", formas: ["sujet*", "somet*", "obedec*", "de parte de dios", "autoridad viene de dios", "autoridades vienen de dios", "puestas por dios"] },
                { id: "proteger", peso: 50, texto: "Cumplirlas es estar dispuestos a toda buena obra y ver el mal a tiempo: así se protege a los voluntarios y a las personas a las que sirven.", formas: ["proteg*", "buena obra", "buenas obras", "ver el mal", "el mal a tiempo", "en regla", "cuid* a los voluntarios", "cuid* a sus voluntarios"] },
              ],
              modelo: "Porque la Biblia manda sujetarse a las autoridades: no hay autoridad sino de parte de Dios, y hay que estar dispuestos a toda buena obra. Además, conocer las leyes protege a los voluntarios y a las personas a las que sirven.",
            },
          },
          {
            apoyo: "Servir con amor también es servir en regla",
            ref: "Romanos 13:1",
            clave: {
              id: "pr-liderazgo-administracion-3-6-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que la iglesia sirve a Dios y que las leyes del país no tienen que ver con sus voluntarios. ¿Qué le respondes con Tito 3:1 y Romanos 13:1?",
              ideas: [
                { id: "sujetarse", peso: 50, texto: "La Biblia manda sujetarse a las autoridades y obedecer, porque no hay autoridad sino de parte de Dios.", formas: ["sujet*", "somet*", "obedec*", "de parte de dios", "autoridad viene de dios", "autoridades vienen de dios", "puestas por dios"] },
                { id: "proteger", peso: 50, texto: "Servir con amor también es servir en regla: conocer las leyes protege a los voluntarios y a los que sirven.", formas: ["proteg*", "buena obra", "buenas obras", "ver el mal", "el mal a tiempo", "en regla", "cuid* a los voluntarios", "cuid* a sus voluntarios"] },
              ],
              modelo: "Le respondo que la Biblia manda sujetarse a las autoridades y obedecer, porque no hay autoridad sino de parte de Dios. Servir con amor también es servir en regla, y conocer las leyes protege a los voluntarios y a quienes sirven.",
            },
          },
        ],
      },
    ],
  },
};
