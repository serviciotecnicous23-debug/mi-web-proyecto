/**
 * Las prácticas de la materia `capellania-4` (especialidad Capellanía): emergencias y desastres. Hechas solo con lo que
 * dice cada lección (server/academia/contenido/capellania-4.ts), con la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien sirve como capellán en una emergencia o un desastre: el capellán voluntario de los bomberos
 * o de la policía, en los albergues, en los centros de ayuda a las familias y en los hospitales. En la seguridad, en la
 * primera ayuda psicológica, en obedecer a los equipos de emergencia y en cuidarse a sí mismo, las opciones buenas son las
 * de la lección: unirse antes a una organización, llegar cuando lo llaman y no por su cuenta, reportarse con quien está a
 * cargo y no entrar nunca en la zona de peligro; observar, escuchar y conectar, atendiendo primero lo básico, sin presionar
 * a contar lo que vivió y sin prometer lo que no se sabe; si alguien habla de quitarse la vida, no dejarlo solo, buscar
 * ayuda enseguida y el 988; dar la noticia de una muerte solo junto con la autoridad que la confirmó; no quedarse nunca a
 * solas con un niño que no es suyo; descansar, no servir solo, buscar a un profesional de la salud mental si las señales
 * siguen y la línea de SAMHSA (1-800-985-5990, y el 2 para español). Del desastre solo se practica lo que la lección
 * afirma: los que murieron en Siloé no eran más culpables que los demás, y el capellán no dice que el desastre fue un
 * castigo; ninguna actividad pide explicar por qué Dios permite un desastre. Sin detalles crudos de ninguna muerte ni de
 * ningún desastre. No repite las actividades de Duelo y crisis (familia-consejeria-3): sigue su estilo con las situaciones
 * propias del capellán de emergencias.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_CAPELLANIA_4: PracticasMateria = {
  materia: "capellania-4",
  mision: {
    titulo: "Pronto auxilio en las tribulaciones",
    intro:
      "Tu iglesia se unió a una organización de ayuda en los desastres, y tú sirves como capellán voluntario del departamento de bomberos. Llega un huracán a la ciudad, y en pocos días te toca todo: llegar con el equipo y reportarte con quien está a cargo, dar la primera ayuda psicológica en un albergue, acompañar al que pregunta si Dios lo castigó, ir con el oficial que avisa una muerte, cuidar a los niños y a los más vulnerables, y cuidar tu propia vida mientras preparas a la iglesia para lo que viene. Repasa las seis lecciones para tener listo cada paso.",
    cierre:
      "Ya sabes servir como capellán en las emergencias y los desastres: llegar con un equipo y nunca por tu cuenta; observar, escuchar y conectar, atendiendo primero lo básico; acompañar sin culpar a las víctimas; avisar una muerte en persona, a tiempo, en pareja, con palabras claras y con compasión; buscar a los más vulnerables; descansar, no servir solo y preparar a la iglesia antes del desastre. Dios es nuestro amparo y fortaleza, nuestro pronto auxilio en las tribulaciones.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El capellán en las emergencias
    "capellania-4-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Con quiénes sirve el capellán de emergencias como capellán de su departamento?", reverso: "Con los bomberos, la policía y los paramédicos.", apoyo: "Con los bomberos, la policía y los paramédicos, como capellán de su departamento" },
              { frente: "En los desastres, ¿dónde sirve el capellán con una organización de ayuda?", reverso: "En los albergues, en los centros de comida y en los centros de ayuda a las familias.", apoyo: "En los desastres, con una organización de ayuda: en los albergues, en los centros de comida y en los centros de ayuda a las familias" },
              { frente: "¿Cuándo sirve el capellán de emergencias en los hospitales?", reverso: "Cuando llegan los heridos de un accidente o de una tragedia.", apoyo: "En los hospitales, cuando llegan los heridos de un accidente o de una tragedia" },
              { frente: "¿Qué hace la iglesia cuando el capellán sirve en su propia comunidad?", reverso: "Abre sus puertas para ayudar.", apoyo: "En su propia comunidad, cuando la iglesia abre sus puertas para ayudar" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué cambia en minutos la vida de una comunidad?", reverso: "Un incendio, una inundación, un huracán, un accidente grave o un tiroteo.", apoyo: "Un incendio, una inundación, un huracán, un accidente grave o un tiroteo cambian la vida de una comunidad en minutos" },
              { frente: "Además de los rescatistas, ¿quiénes hacen falta en una emergencia?", reverso: "Personas que acompañen el dolor.", apoyo: "también hacen falta personas que acompañen el dolor" },
              { frente: "¿Qué hizo el samaritano con el herido?", reverso: "No pasó de largo: se acercó, vendó sus heridas y cuidó de él.", apoyo: "El samaritano no pasó de largo: se acercó al herido, vendó sus heridas y «cuidó de él»" },
              { frente: "¿Qué es National VOAD?", reverso: "La red nacional de organizaciones voluntarias que sirven en los desastres.", apoyo: "Muchas de esas organizaciones trabajan juntas en National VOAD, la red nacional de organizaciones voluntarias que sirven en los desastres" },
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
            consigna: "Une cada lugar con la manera en que sirve allí el capellán de emergencias.",
            pares: [
              ["Con los bomberos, la policía y los paramédicos", "Como capellán de su departamento"],
              ["En los desastres", "Con una organización de ayuda, en los albergues"],
              ["En los hospitales", "Cuando llegan los heridos de un accidente"],
              ["En su propia comunidad", "Cuando la iglesia abre sus puertas para ayudar"],
            ],
            apoyo: "El capellán de emergencias sirve con los bomberos, la policía y los paramédicos, en los desastres y en su comunidad",
            ref: "Lucas 10:33-34",
            explica: "El capellán sirve con los bomberos, la policía y los paramédicos como capellán de su departamento; en los desastres, con una organización de ayuda; en los hospitales, cuando llegan los heridos; y en su comunidad, cuando la iglesia abre sus puertas.",
          },
          {
            consigna: "¿Dónde sirve el capellán en cada caso? Une cada situación con el lugar donde sirve.",
            pares: [
              ["Un huracán deja a muchas familias sin casa", "En un albergue, con una organización de ayuda"],
              ["Llegan al hospital los heridos de un choque grave", "En el hospital que recibe a los heridos"],
              ["Los bomberos de su ciudad apagan un incendio", "Con su departamento, como capellán de los bomberos"],
              ["La iglesia abre sus puertas para ayudar al barrio", "En su propia comunidad"],
            ],
            apoyo: "En los desastres, con una organización de ayuda: en los albergues, en los centros de comida y en los centros de ayuda a las familias",
            explica: "En los desastres sirve con una organización de ayuda, por ejemplo en los albergues; en los hospitales, cuando llegan los heridos de un accidente; con los bomberos, como capellán de su departamento; y en su comunidad, cuando la iglesia abre sus puertas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "El salmo empieza con una confesión de fe. ¿Qué es Dios para los suyos? Toca las palabras que lo dicen.",
            texto: "Dios es nuestro [[amparo]] y [[fortaleza]], Nuestro [[pronto auxilio]] en las tribulaciones",
            apoyo: "El salmo empieza con una confesión de fe: «Dios es nuestro amparo y fortaleza, Nuestro pronto auxilio en las tribulaciones»",
            ref: "Salmos 46:1",
            explica: "El salmo confiesa que Dios es nuestro amparo y fortaleza, nuestro pronto auxilio en las tribulaciones. Por eso puede decir: «no temeremos, aunque la tierra sea removida».",
          },
          {
            consigna: "Dios no promete que nunca pasaremos por el agua. ¿Qué promete al que pasa por las aguas? Toca las palabras que lo dicen.",
            texto: "Cuando pases por las aguas, [[yo estaré contigo]]",
            apoyo: "Dios no promete que nunca pasaremos por el agua o por el fuego, sino que estará con nosotros",
            ref: "Isaías 43:2",
            explica: "Dios no promete que nunca pasaremos por el agua o por el fuego, sino que estará con nosotros: «Cuando pases por las aguas, yo estaré contigo».",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre Dios en medio de la tribulación: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El salmo 46 confiesa que Dios es nuestro pronto auxilio en las tribulaciones.", verdad: true, explica: "Así empieza el salmo: «Dios es nuestro amparo y fortaleza, Nuestro pronto auxilio en las tribulaciones».", apoyo: "Dios es nuestro pronto auxilio en las tribulaciones", ref: "Salmos 46:1" },
              { texto: "Dios promete que los suyos nunca pasarán por el agua ni por el fuego.", verdad: false, explica: "Dios no promete que nunca pasaremos por el agua o por el fuego, sino que estará con nosotros.", apoyo: "Dios no promete que nunca pasaremos por el agua o por el fuego, sino que estará con nosotros", ref: "Isaías 43:2" },
              { texto: "Porque Dios es su amparo, el salmista puede decir que no temerá aunque la tierra sea removida.", verdad: true, explica: "Por eso puede decir: «no temeremos, aunque la tierra sea removida».", apoyo: "Por eso puede decir: «no temeremos, aunque la tierra sea removida»", ref: "Salmos 46:2" },
            ],
          },
          {
            consigna: "Sobre Dios y los suyos en el agua y en el fuego: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Dios está con los suyos en el agua y en el fuego.", verdad: true, explica: "Dios es nuestro amparo y fortaleza, y está con los suyos en el agua y en el fuego: «Cuando pases por las aguas, yo estaré contigo».", apoyo: "y está con los suyos en el agua y en el fuego", ref: "Isaías 43:2" },
              { texto: "Si un creyente pasa por un desastre, es señal de que Dios lo dejó solo.", verdad: false, explica: "Dios no promete que nunca pasaremos por el agua o por el fuego, sino que estará con nosotros.", apoyo: "«Cuando pases por las aguas, yo estaré contigo»", ref: "Isaías 43:2" },
              { texto: "El salmista dice que, si la tierra es removida, tendrá que temer.", verdad: false, explica: "Dice lo contrario: «no temeremos, aunque la tierra sea removida», porque Dios es nuestro amparo y fortaleza.", apoyo: "Por eso puede decir: «no temeremos, aunque la tierra sea removida»", ref: "Salmos 46:2" },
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
            consigna: "Los bomberos te llaman por el incendio de un edificio. Ordena lo que haces como capellán, del primer paso al último.",
            pasos: [
              "Orar y salir con tu identificación y tu chaleco de capellán",
              "Presentarte con el jefe a cargo y esperar a que te asigne una tarea",
              "Acercarte a las familias que salieron: su nombre, si hay heridos y qué necesitan",
              "Ayudarles a conseguir agua, una manta y un lugar seguro, y a llamar a los suyos",
              "Ofrecer una oración a quien la quiera y reportarte con el jefe antes de irte",
            ],
            apoyo: "Paso 2, presentarte con el jefe a cargo y esperar a que te asigne una tarea",
            explica: "Primero oras y sales con tu identificación y tu chaleco; te presentas con el jefe a cargo y esperas tu tarea; te acercas a las familias y les preguntas qué necesitan; les ayudas con agua, una manta y un lugar seguro; y al final ofreces una oración y te reportas antes de irte.",
          },
          {
            consigna: "Quieres servir como capellán cuando llegue un desastre. Ordena cómo lo haces como parte de un equipo, del primer paso al último.",
            pasos: [
              "Unirte antes del desastre a una organización reconocida",
              "Esperar a que te llamen, sin ir por tu cuenta a la zona",
              "Llegar y reportarte con quien está a cargo",
              "Recibir una tarea y saber a quién rendirle cuentas",
              "Trabajar por turnos, con compañeros, y descansar",
            ],
            apoyo: "que se unan antes del desastre a una organización reconocida",
            explica: "FEMA pide unirse antes del desastre a una organización reconocida y no ir por su cuenta. Con un equipo, el capellán llega cuando lo llaman, se reporta con quien está a cargo, recibe una tarea y trabaja por turnos, con compañeros y con descanso.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "No llega por su cuenta: se une antes a una organización, llega cuando lo llaman, se reporta con quien está a cargo y cuida a las personas como el samaritano",
            ref: "Lucas 10:33-34",
            situacion: "Eres capellán voluntario de una organización de ayuda en los desastres. Un tornado pasó por un pueblo cercano, y en las noticias ves muchas casas dañadas.",
            escenas: [
              {
                id: "e1",
                narra: "Un amigo de la iglesia te escribe: Salgamos ahora mismo para allá. No conocemos a nadie, pero algo podremos hacer.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que esperen a que su organización los llame y les dé una tarea.", valor: 2, explica: "FEMA pide a los voluntarios que no vayan por su cuenta a la zona de un desastre: con un equipo, el capellán llega cuando lo llaman.", siguiente: "e2" },
                  { texto: "Que salgan ya, porque en un desastre cualquier ayuda llega a tiempo.", valor: 0, explica: "Llegar sin aviso es una carga más para los rescatistas: por su cuenta, estorba y se pone en peligro.", siguiente: "e1b" },
                  { texto: "Que vayan, y que al llegar busquen solos dónde hacen falta.", valor: 0, explica: "Por su cuenta, no sabe a dónde ir ni qué se necesita; con un equipo, recibe una tarea.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Tu amigo insiste: Si esperamos a que nos llamen, vamos a llegar tarde.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le explicas que llegar sin aviso es una carga para los rescatistas.", valor: 2, explica: "Así lo dice FEMA: llegar sin aviso es una carga más para los rescatistas.", siguiente: "e2" },
                  { texto: "Vas con él, para cuidarlo y que no se meta en problemas en el pueblo.", valor: 0, explica: "Por su cuenta, el capellán estorba a los rescatistas y se pone en peligro, y nadie lo cuida a él.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Dos días después, tu organización te llama y te asigna a un centro de ayuda a las familias del pueblo.",
                pregunta: "¿Qué haces al llegar?",
                opciones: [
                  { texto: "Te reportas con quien está a cargo y recibes tu tarea.", valor: 2, explica: "Con un equipo, el capellán se reporta con quien está a cargo, recibe una tarea y sabe a quién rendirle cuentas." },
                  { texto: "Buscas por tu cuenta a las familias que más te necesitan.", valor: 0, explica: "Por su cuenta, no sabe a dónde ir ni qué se necesita: con un equipo, recibe una tarea." },
                  { texto: "Empiezas a ayudar donde ves gente, y al final te reportas.", valor: 1, explica: "Ayudar está bien, pero primero se reporta con quien está a cargo y recibe una tarea." },
                ],
              },
              {
                id: "e3",
                narra: "Un oficial te pide que no pases de una cinta, porque del otro lado hay peligro. Allí, un señor llora sentado en la calle.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te quedas fuera y avisas al oficial que el señor necesita ayuda.", valor: 2, explica: "En una emergencia, la seguridad va primero: el capellán nunca entra a una zona de peligro y sirve bajo la autoridad de quien está a cargo." },
                  { texto: "Pasas la cinta solo un momento, para consolar al señor que llora.", valor: 0, explica: "El capellán nunca entra a una zona de peligro, ni siquiera un momento." },
                  { texto: "Le pides al señor que cruce la cinta para poder hablar con él.", valor: 0, explica: "Al capellán no le tocan las decisiones de los rescatistas: sirve dentro del equipo y bajo la autoridad de quien está a cargo." },
                ],
              },
            ],
          },
          {
            apoyo: "Por su cuenta: llega sin que lo llamen, estorba a los rescatistas y se pone en peligro. Con un equipo: llega cuando lo llaman y se reporta con quien está a cargo",
            situacion: "Sirves como capellán voluntario del departamento de policía de tu ciudad. Una noche, mientras cenas en casa, empiezan a sonar las sirenas.",
            escenas: [
              {
                id: "e1",
                narra: "Oyes en las noticias que hubo un accidente grave cerca de tu casa, pero nadie del departamento te ha llamado.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Esperas a que te llamen, listo por si te necesitan.", valor: 2, explica: "Con un equipo, el capellán llega cuando lo llaman y se reporta con quien está a cargo.", siguiente: "e2" },
                  { texto: "Vas de inmediato al lugar, porque te queda muy cerca.", valor: 0, explica: "Por su cuenta, llega sin que lo llamen, estorba a los rescatistas y se pone en peligro.", siguiente: "e1b" },
                  { texto: "Vas al lugar, pero solo a mirar desde lejos qué pasa.", valor: 0, explica: "Llegar sin aviso es una carga más para los rescatistas, aunque sea solo para mirar.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Al llegar, un policía te pide que te retires, porque estorbas el paso de las ambulancias.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te retiras y esperas a que te llame tu departamento.", valor: 2, explica: "El capellán sirve bajo la autoridad de quien está a cargo, y llega cuando lo llaman.", siguiente: "e2" },
                  { texto: "Le explicas que eres capellán y le pides que te deje pasar.", valor: 0, explica: "Llegar sin aviso es una carga más para los rescatistas: el capellán no toma las decisiones que les tocan a ellos.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Media hora después te llama el departamento: te piden ir al hospital, adonde llevan a los heridos del accidente.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Oras y sales con tu identificación y tu chaleco.", valor: 2, explica: "Es el primer paso del ejemplo de la lección: orar y salir con tu identificación y tu chaleco de capellán." },
                  { texto: "Sales corriendo sin nada, para no perder tiempo.", valor: 1, explica: "Ir cuando te llaman está bien, pero primero se ora y se sale con la identificación y el chaleco de capellán." },
                  { texto: "Llamas a tus amigos para que vayan a ayudar contigo.", valor: 0, explica: "Nadie va por su cuenta: FEMA pide a los voluntarios unirse antes del desastre a una organización reconocida." },
                ],
              },
              {
                id: "e3",
                narra: "Ya de madrugada, no llegan más heridos y las familias se fueron a descansar.",
                pregunta: "¿Qué haces antes de volver a casa?",
                opciones: [
                  { texto: "Te reportas con quien está a cargo antes de irte.", valor: 2, explica: "Al terminar, el capellán se reporta con quien está a cargo antes de irse: sabe a quién rendirle cuentas." },
                  { texto: "Te vas sin avisar, porque ya nadie te necesita.", valor: 0, explica: "Con un equipo, el capellán sabe a quién rendirle cuentas y se reporta antes de irse." },
                  { texto: "Te vas, y mañana le cuentas al jefe lo que hiciste.", valor: 1, explica: "Contarle está bien, pero el capellán se reporta con quien está a cargo antes de irse." },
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
            apoyo: "FEMA, la agencia federal para el manejo de emergencias, pide a los voluntarios que no vayan por su cuenta a la zona de un desastre",
            clave: {
              id: "pr-capellania-4-1-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el capellán no va por su cuenta a la zona de un desastre, y cómo llega en cambio?",
              ideas: [
                { id: "carga", peso: 40, texto: "Porque llegar sin aviso es una carga más para los rescatistas: estorba y se pone en peligro.", formas: ["carga", "estorb*", "se pone en peligro", "ponerse en peligro", "(lo|le|nos|me|te) pone en peligro", "sin aviso", "sin avisar"] },
                { id: "organizacion", peso: 30, texto: "Se une antes del desastre a una organización reconocida y llega cuando lo llaman.", formas: ["organizacion*", "cuando (lo|le|nos|me|te) (llaman|llamen|llama|llame|piden|pidan)", "se une antes", "unirse antes", "con (un|su) equipo", "en equipo", "parte de un equipo"] },
                { id: "cargo", peso: 30, texto: "Se reporta con quien está a cargo y recibe una tarea.", formas: ["a cargo", "encargad*", "report*", "una tarea", "su tarea", "rend* cuentas", "jefe"] },
              ],
              modelo: "Porque llegar sin aviso es una carga más para los rescatistas: estorba y se pone en peligro. En cambio, se une antes a una organización reconocida, llega cuando lo llaman y se reporta con quien está a cargo para recibir una tarea.",
            },
          },
          {
            apoyo: "Con un equipo: recibe una tarea y sabe a quién rendirle cuentas",
            clave: {
              id: "pr-capellania-4-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano quiere servir como capellán cuando llegue un desastre. ¿Qué le aconsejas para que llegue como parte de un equipo?",
              ideas: [
                { id: "unirse", peso: 40, texto: "Que se una antes del desastre a una organización reconocida.", formas: ["organizacion*", "se una antes", "unirse antes", "se una a", "unirse a", "unete a", "antes del desastre"] },
                { id: "llamen", peso: 30, texto: "Que no vaya por su cuenta: que llegue cuando lo llamen y se reporte con quien está a cargo.", formas: ["cuando (lo|le|te) (llamen|llaman|llame|pidan)", "no (vaya|ir|vayas|llegue|llegar) por su cuenta", "a cargo", "report*", "encargad*"] },
                { id: "turnos", peso: 30, texto: "Que trabaje por turnos, con compañeros y con descanso.", formas: ["turno*", "companer*", "descans*"] },
              ],
              modelo: "Le aconsejo que se una antes del desastre a una organización reconocida, que no vaya por su cuenta sino cuando lo llamen, que se reporte con quien está a cargo y que trabaje por turnos, con compañeros y con descanso.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La primera ayuda psicológica
    "capellania-4-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Justo después de una tragedia, ¿qué necesita una persona en vez de un sermón largo?", reverso: "Alguien que la ayude a estar a salvo, a calmarse y a encontrar a los suyos.", apoyo: "necesita a alguien que la ayude a estar a salvo, a calmarse y a encontrar a los suyos" },
              { frente: "¿Quién publicó una guía de primera ayuda psicológica para los que ayudan en las crisis?", reverso: "La Organización Mundial de la Salud.", apoyo: "La Organización Mundial de la Salud publicó una guía de primera ayuda psicológica para los que ayudan en las crisis" },
              { frente: "¿Cuáles son los tres pasos de la primera ayuda psicológica?", reverso: "Observar, escuchar y conectar.", apoyo: "La primera ayuda psicológica de la OMS tiene tres pasos: observar, escuchar y conectar" },
              { frente: "¿Es una terapia la primera ayuda psicológica?", reverso: "No, y no obliga a nadie a contar lo que vivió.", apoyo: "La primera ayuda psicológica no es una terapia, y no obliga a nadie a contar lo que vivió" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo puede estar una persona justo después de una tragedia?", reverso: "En shock, llorando sin parar, temblando o sin sentir nada.", apoyo: "Después de una tragedia, una persona puede estar en shock, llorar sin parar, temblar o no sentir nada" },
              { frente: "¿Cómo se escucha a una persona en crisis?", reverso: "Con respeto y con calma, sin presionarla a contar lo que vivió.", apoyo: "Escuchar: acercarse con respeto, preguntar qué necesita la persona y escucharla con calma, sin presionarla a contar lo que vivió" },
              { frente: "¿A qué ayuda el capellán en el paso de conectar?", reverso: "A conseguir lo básico, a encontrar a la familia y a recibir otros servicios.", apoyo: "Conectar: ayudarla a conseguir lo básico, como agua, comida, abrigo o un médico, a encontrar a su familia y a recibir otros servicios" },
              { frente: "Si alguien habla de quitarse la vida, ¿a qué número se puede llamar o escribir?", reverso: "Al 988, sin dejar sola a la persona.", apoyo: "Si alguien habla de quitarse la vida, no se le deja solo: se busca ayuda enseguida, y en los Estados Unidos se puede llamar o enviar un mensaje de texto al 988" },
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
            consigna: "¿Qué paso de la primera ayuda psicológica lleva a cada tarea? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "pap", texto: "La primera ayuda psicológica", x: 50, y: 12 },
              { id: "seguro", texto: "Revisar si el lugar es seguro", x: 15, y: 78 },
              { id: "necesita", texto: "Preguntar qué necesita la persona", x: 50, y: 92 },
              { id: "basico", texto: "Conseguir agua, abrigo o un médico", x: 85, y: 78 },
            ],
            enlaces: [
              { de: "pap", a: "seguro", relacion: "observar" },
              { de: "pap", a: "necesita", relacion: "escuchar" },
              { de: "pap", a: "basico", relacion: "conectar" },
            ],
            distractores: ["predicar", "prometer"],
            apoyo: "La primera ayuda psicológica de la OMS tiene tres pasos: observar, escuchar y conectar",
            explica: "Al observar, el capellán revisa si el lugar es seguro; al escuchar, pregunta con respeto qué necesita la persona; y al conectar, la ayuda a conseguir lo básico, como agua, comida, abrigo o un médico.",
          },
          {
            consigna: "¿Qué hizo el capellán con Rosa en el albergue? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "capellan", texto: "El capellán", x: 50, y: 12 },
              { id: "frio", texto: "Rosa y sus hijos tienen frío", x: 15, y: 78 },
              { id: "primero", texto: "Qué necesita Rosa primero", x: 50, y: 92 },
              { id: "personal", texto: "El personal que busca familiares", x: 85, y: 78 },
            ],
            enlaces: [
              { de: "capellan", a: "frio", relacion: "observa que" },
              { de: "capellan", a: "primero", relacion: "le pregunta" },
              { de: "capellan", a: "personal", relacion: "la conecta con" },
            ],
            distractores: ["le promete", "le predica"],
            apoyo: "Paso 5, conectarla con el personal del albergue que ayuda a encontrar a los familiares",
            explica: "El capellán observó que Rosa y sus hijos tenían frío, le preguntó qué necesitaba primero y la conectó con el personal del albergue que ayuda a encontrar a los familiares.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que hizo el ángel con Elías antes de hablarle de su misión.",
            texto: "Elías estaba [[agotado]] y desanimado. Antes de hablarle de su misión, el ángel lo dejó [[dormir]] y le dio [[comida]].",
            distractores: ["animado", "predicar", "consejos"],
            errores: {
              animado: "Elías estaba agotado y desanimado.",
              predicar: "Antes de hablarle de su misión, el ángel lo dejó dormir.",
              consejos: "Antes de hablarle de su misión, el ángel le dio de comer: atendió primero lo básico.",
            },
            apoyo: "Elías estaba agotado y desanimado",
            ref: "1 Reyes 19:5-7",
            explica: "Elías estaba agotado y desanimado; antes de hablarle de su misión, el ángel lo dejó dormir y le dio de comer. Así el capellán atiende primero lo básico.",
          },
          {
            consigna: "Completa lo que enseñan Pablo y Santiago sobre atender primero lo básico.",
            texto: "En el naufragio, Pablo animó a todos a [[comer]], y la fe da lo que el [[cuerpo]] necesita: no se queda en [[palabras]].",
            distractores: ["ayunar", "orgullo", "obras"],
            errores: {
              ayunar: "En medio del naufragio, Pablo animó a todos a comer: «os ruego que comáis por vuestra salud».",
              orgullo: "La fe da lo que el cuerpo necesita.",
              obras: "La fe no se queda en palabras: Santiago pregunta de qué sirve decir «Id en paz, calentaos y saciaos», si no damos lo que el cuerpo necesita.",
            },
            apoyo: "en el naufragio, Pablo animó a todos a comer; y la fe da lo que el cuerpo necesita",
            ref: "Hechos 27:33-36",
            explica: "En medio del naufragio, Pablo animó a todos a comer. Y Santiago enseña que la fe no se queda en palabras: da lo que el cuerpo necesita.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre atender primero lo básico tiene un error. Tócala.",
            frases: [
              "Antes de hablarle de su misión, el ángel dejó dormir a Elías y le dio de comer.",
              "En medio del naufragio, Pablo animó a todos a comer por su salud.",
              "Santiago enseña que basta con desearle paz al que tiene frío y hambre.",
              "A veces la mejor ayuda empieza con un vaso de agua y una manta.",
            ],
            malo: 2,
            correccion: "Santiago pregunta de qué sirve decir «Id en paz, calentaos y saciaos», si no damos lo que el cuerpo necesita: la fe no se queda en palabras.",
            apoyo: "La fe no se queda en palabras",
            ref: "Santiago 2:15-16",
            explica: "La fe no se queda en palabras: da lo que el cuerpo necesita. Por eso el capellán atiende primero lo básico.",
          },
          {
            consigna: "Una de estas frases sobre Elías y Pablo tiene un error. Tócala.",
            frases: [
              "Elías estaba agotado y desanimado.",
              "El ángel le habló a Elías de su misión antes de dejarlo dormir y comer.",
              "En el naufragio, Pablo dio gracias a Dios y comió delante de todos.",
              "Después de ver comer a Pablo, todos tuvieron mejor ánimo y comieron.",
            ],
            malo: 1,
            correccion: "Antes de hablarle de su misión, el ángel lo dejó dormir y le dio de comer.",
            apoyo: "Antes de hablarle de su misión, el ángel lo dejó dormir y le dio de comer",
            ref: "1 Reyes 19:5-7",
            explica: "El ángel atendió primero lo básico: antes de hablarle de su misión, lo dejó dormir y le dio de comer. Así también el capellán atiende primero lo básico.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Ayuda o no ayuda a una persona en crisis? Lleva cada frase a su grupo.",
            grupos: ["Ayuda", "No ayuda"],
            frases: [
              { texto: "Preguntarle qué necesita", grupo: 0 },
              { texto: "Dejar que cuente lo que quiera, cuando quiera", grupo: 0 },
              { texto: "Darle información verdadera", grupo: 0 },
              { texto: "Ofrecerle una oración, si la quiere", grupo: 0 },
              { texto: "Decirle lo que tiene que sentir", grupo: 1 },
              { texto: "Presionarla a contar todos los detalles", grupo: 1 },
              { texto: "Prometerle que todos están bien, sin saberlo", grupo: 1 },
              { texto: "Aprovechar su dolor para que cambie de religión", grupo: 1 },
            ],
            apoyo: "Ayuda: dejar que cuente lo que quiera, cuando quiera. No ayuda: presionarla a contar todos los detalles",
            explica: "Ayuda preguntar qué necesita, dejar que cuente lo que quiera, dar información verdadera y ofrecer una oración si la quiere. No ayuda decirle lo que tiene que sentir, presionarla a contar los detalles, prometer lo que no sabemos ni aprovechar su dolor.",
          },
          {
            consigna: "En el albergue, ¿lo que dice el capellán ayuda o no ayuda? Lleva cada frase a su grupo.",
            grupos: ["Ayuda", "No ayuda"],
            frases: [
              { texto: "¿Qué es lo que más necesitas ahora?", grupo: 0 },
              { texto: "Si quieres contarme algo, aquí estoy", grupo: 0 },
              { texto: "Todavía no sé dónde está tu hermano; preguntemos al personal", grupo: 0 },
              { texto: "¿Quieres que oremos juntos?", grupo: 0 },
              { texto: "No llores; tienes que estar agradecido", grupo: 1 },
              { texto: "Cuéntame todo lo que viste, paso por paso", grupo: 1 },
              { texto: "Tranquilo, seguro que todos están bien", grupo: 1 },
              { texto: "Si te conviertes, Dios te devolverá tu casa", grupo: 1 },
            ],
            apoyo: "Ayuda: preguntar qué necesita. No ayuda: decirle lo que tiene que sentir",
            explica: "Ayuda preguntar qué necesita, dejar que cuente lo que quiera, dar información verdadera y ofrecer una oración si la quiere. No ayuda decirle lo que tiene que sentir, presionarla a contar los detalles, prometer lo que no sabemos ni presionarla a cambiar de religión.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El capellán atiende primero lo básico, escucha sin presionar, no promete lo que no sabe y ayuda a la persona a encontrar a los suyos",
            ref: "1 Reyes 19:5-7",
            titulo: "Don Ernesto en el centro de ayuda",
            relato: [
              "Un tornado dañó muchas casas de tu ciudad. Sirves como capellán en el centro de ayuda a las familias que abrió tu organización.",
              "Don Ernesto, de sesenta años, está sentado solo en un rincón. Tiene la ropa mojada, no ha comido desde ayer y mira al piso sin hablar.",
              "Su esposa estaba de visita con su hermana cuando pasó el tornado, y él no sabe nada de ella.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Antes de acercarte, ¿qué haces primero?",
                opciones: [
                  { texto: "Observo si está a salvo y qué necesita con más urgencia.", bien: true, explica: "Lo primero es observar: revisar si el lugar es seguro y quién necesita ayuda con más urgencia." },
                  { texto: "Le llevo un folleto con versículos para que lea mientras espera.", explica: "En ese momento no necesita un sermón largo: necesita a alguien que lo ayude a estar a salvo y a calmarse." },
                  { texto: "Le pido que me cuente todo lo que vivió durante el tornado.", explica: "Escuchar es preguntar qué necesita, sin presionarlo a contar lo que vivió." },
                ],
                apoyo: "Observar: ver si el lugar es seguro, quién necesita ayuda urgente y quién está muy angustiado",
                explica: "La primera ayuda psicológica empieza por observar: revisar si el lugar es seguro y quién necesita ayuda urgente.",
              },
              {
                tipo: "situacion",
                pregunta: "Don Ernesto tiembla y tiene la ropa mojada. ¿Qué haces?",
                opciones: [
                  { texto: "Le pregunto qué necesita y le consigo una manta y algo de comer.", bien: true, explica: "Se atiende primero lo básico: el ángel dejó dormir a Elías y le dio de comer antes de hablarle de su misión." },
                  { texto: "Le predico primero, porque lo que más necesita en este momento es Dios.", explica: "En ese momento no necesita un sermón largo: la fe no se queda en palabras, da lo que el cuerpo necesita." },
                  { texto: "Le digo que se caliente y se calme, porque Dios está con él.", explica: "Santiago pregunta de qué sirve decir «Id en paz, calentaos y saciaos», si no damos lo que el cuerpo necesita." },
                ],
                apoyo: "A veces la mejor ayuda empieza con un vaso de agua y una manta",
                explica: "Antes de hablarle de su misión, el ángel le dio de comer a Elías; y la fe da lo que el cuerpo necesita.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya más tranquilo, don Ernesto te pregunta si su esposa está bien. ¿Qué le respondes?",
                opciones: [
                  { texto: "Le digo que no lo sé, y lo llevo con quien busca familiares.", bien: true, explica: "Ayuda dar información verdadera, y conectar: ayudarlo a encontrar a su familia." },
                  { texto: "Le digo que seguro está bien, y que ya no se preocupe por ella.", explica: "No ayuda prometer lo que no sabemos, como que todos están bien." },
                  { texto: "Le digo que se distraiga con otra cosa y que intente dormir.", explica: "No se le dice lo que tiene que sentir: se le da información verdadera y se le ayuda a encontrar a los suyos." },
                ],
                apoyo: "Ayuda: dar información verdadera. No ayuda: prometer lo que no sabemos, como que todos están bien",
                explica: "El capellán no promete lo que no sabe: da información verdadera y conecta a la persona con quien ayuda a encontrar a los suyos.",
              },
              {
                tipo: "explica",
                apoyo: "La primera ayuda psicológica no es una terapia, y no obliga a nadie a contar lo que vivió",
                clave: {
                  id: "pr-capellania-4-2-a6-1",
                  tipo: "corta",
                  pregunta: "Don Ernesto no quiere hablar de lo que vivió en el tornado. ¿Cómo lo acompañas, según la primera ayuda psicológica?",
                  ideas: [
                    { id: "presionar", peso: 40, negativa: true, texto: "Sin presionarlo a contar lo que vivió: que cuente lo que quiera, cuando quiera.", formas: ["sin presion*", "no (lo|le) presion*", "no (presionarlo|presionar|presiono|obligarlo|obligo)", "no (lo|le) oblig*", "sin oblig*", "lo que quiera", "cuando quiera", "cuando (el|este) quiera", "cuando este listo", "respet* su silencio", "si quiere hablar", "no le pido"] },
                    { id: "escuchar", peso: 30, texto: "Me quedo cerca y lo escucho con calma y con respeto.", formas: ["escuch*", "con calma", "con respeto", "a su lado", "me quedo", "quedarme", "acompan*"] },
                    { id: "orar", peso: 30, texto: "Le ofrezco orar juntos, si quiere, y le digo cuándo volveré a verlo.", formas: ["orar", "oremos", "oracion", "volver* a verlo", "volvere", "cuando volver*", "regresar*"] },
                  ],
                  errores: [
                    { id: "contar", texto: "La primera ayuda psicológica no obliga a nadie a contar lo que vivió.", formas: ["(pido|pedirle|pedir|insisto|insistir) que cuente", "(pido|pedirle|pedir|insisto|insistir) que me cuente", "(obligarlo|obligo|presionarlo|presiono) a contar", "que me cuente todo"], anula: "presionar" },
                  ],
                  modelo: "Lo acompaño sin presionarlo a contar lo que vivió: que cuente lo que quiera, cuando quiera. Me quedo cerca, lo escucho con calma y con respeto, le ofrezco orar juntos si quiere y le digo cuándo volveré a verlo.",
                },
              },
            ],
          },
          {
            apoyo: "Acompañar a una persona en crisis sin presionarla a contar lo que vivió",
            ref: "Santiago 2:15-16",
            titulo: "Lucía en el albergue",
            relato: [
              "Un incendio forestal obligó a evacuar un barrio entero. Sirves como capellán en un albergue de la organización de ayuda con la que sirve tu iglesia.",
              "Lucía, una joven de veinte años, llegó sola con su perrito en brazos. No para de llorar y no sabe dónde está su mamá.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces al acercarte a Lucía?",
                opciones: [
                  { texto: "Me acerco con calma y le digo mi nombre y que soy capellán.", bien: true, explica: "Así empieza el ejemplo de la lección: acercarte con calma, decirle tu nombre y que eres capellán del albergue." },
                  { texto: "Le digo que deje de llorar, porque ya está a salvo en el albergue.", explica: "No ayuda decirle lo que tiene que sentir." },
                  { texto: "Le leo un salmo largo en voz alta, para que se calme y se sienta mejor.", explica: "En ese momento no necesita un sermón largo: necesita a alguien que la ayude a estar a salvo, a calmarse y a encontrar a los suyos." },
                ],
                apoyo: "Paso 2, acercarte con calma, decirle tu nombre y que eres capellán del albergue",
                explica: "El capellán se acerca con calma, le dice su nombre y que es capellán del albergue: escuchar empieza por acercarse con respeto.",
              },
              {
                tipo: "situacion",
                pregunta: "Lucía empieza a contarte lo que pasó, pero se detiene y dice que no quiere seguir. ¿Qué haces?",
                opciones: [
                  { texto: "Respeto su silencio y le digo que puede contarme cuando quiera.", bien: true, explica: "Ayuda dejar que cuente lo que quiera, cuando quiera." },
                  { texto: "Le pido que siga, porque contarlo todo la va a hacer sentir mejor.", explica: "No ayuda presionarla a contar todos los detalles: la primera ayuda psicológica no obliga a nadie a contar lo que vivió." },
                  { texto: "Le digo que, si no lo cuenta, no va a poder sanar.", explica: "La primera ayuda psicológica no es una terapia, y no obliga a nadie a contar lo que vivió." },
                ],
                apoyo: "Ayuda: dejar que cuente lo que quiera, cuando quiera. No ayuda: presionarla a contar todos los detalles",
                explica: "Se escucha con calma, sin presionar a contar lo que vivió: que cuente lo que quiera, cuando quiera.",
              },
              {
                tipo: "situacion",
                pregunta: "Lucía te pregunta si su mamá está en otro albergue. ¿Qué le respondes?",
                opciones: [
                  { texto: "Le digo que aún no lo sé, y buscamos a quien ayuda a hallar familiares.", bien: true, explica: "Se da información verdadera, y se conecta a la persona con quien ayuda a encontrar a su familia." },
                  { texto: "Le digo que seguro su mamá está bien en otro albergue, y que ya no llore.", explica: "No ayuda prometer lo que no sabemos, como que todos están bien." },
                  { texto: "Le digo que ore con mucha fe, y que así su mamá va a aparecer muy pronto.", explica: "No se promete lo que no sabemos: se da información verdadera y se ayuda a encontrar a la familia." },
                ],
                apoyo: "Paso 4, escucharla sin presionarla, y no prometerle que su esposo está bien",
                explica: "El capellán no promete lo que no sabe: da información verdadera y conecta a la persona con el personal que ayuda a encontrar a los familiares.",
              },
              {
                tipo: "situacion",
                pregunta: "Más tarde, Lucía te dice en voz baja que ya no quiere seguir viviendo. ¿Qué haces?",
                opciones: [
                  { texto: "No la dejo sola, busco ayuda enseguida y llamamos al 988.", bien: true, explica: "Si alguien habla de quitarse la vida, no se le deja solo: se busca ayuda enseguida, y se puede llamar o enviar un mensaje de texto al 988." },
                  { texto: "Le digo que no piense así, y la dejo descansar sola un rato.", explica: "Si alguien habla de quitarse la vida, no se le deja solo: se busca ayuda enseguida." },
                  { texto: "Lo anoto para contárselo al equipo cuando termine mi turno.", explica: "No se espera: se busca ayuda enseguida, y no se la deja sola." },
                ],
                apoyo: "Si alguien habla de quitarse la vida, no se le deja solo: se busca ayuda enseguida, y en los Estados Unidos se puede llamar o enviar un mensaje de texto al 988",
                explica: "Si alguien habla de quitarse la vida, no se le deja solo: se busca ayuda enseguida, y en los Estados Unidos se puede llamar o enviar un mensaje de texto al 988.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, preguntarle si quiere que oren juntos, y decirle cuándo volverás a verla",
                clave: {
                  id: "pr-capellania-4-2-a6-2",
                  tipo: "corta",
                  pregunta: "Ya con ayuda a su lado, ¿qué le ofreces a Lucía antes de despedirte, y qué le dices?",
                  ideas: [
                    { id: "orar", peso: 50, texto: "Le pregunto si quiere que oremos juntos.", formas: ["orar", "oremos", "oracion", "orare", "ore con"] },
                    { id: "volver", peso: 50, texto: "Le digo cuándo volveré a verla.", formas: ["cuando volver*", "volver* a verla", "vuelv* a (verla|visitarla|pasar)", "volvere", "regresar*", "la vere", "vendre", "pasare", "otra visita", "visitarla"] },
                  ],
                  modelo: "Le pregunto si quiere que oremos juntos, sin obligarla, y le digo cuándo volveré a verla: mañana por la mañana pasaré otra vez por el albergue.",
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
            apoyo: "La primera ayuda psicológica de la OMS tiene tres pasos: observar, escuchar y conectar",
            clave: {
              id: "pr-capellania-4-2-a7-1",
              tipo: "corta",
              pregunta: "¿Cuáles son los tres pasos de la primera ayuda psicológica de la OMS, y qué hace el capellán en cada uno?",
              ideas: [
                { id: "observar", peso: 34, texto: "Observar: ver si el lugar es seguro, quién necesita ayuda urgente y quién está muy angustiado.", formas: ["observ*", "(lugar|sitio|zona) es seguro", "si hay peligro", "urgente", "angustiad*"] },
                { id: "escuchar", peso: 33, texto: "Escuchar: acercarse con respeto, preguntar qué necesita y escucharla con calma, sin presionarla.", formas: ["escuch*", "con respeto", "que necesita", "con calma", "sin presion*"] },
                { id: "conectar", peso: 33, texto: "Conectar: ayudarla a conseguir lo básico, a encontrar a su familia y a recibir otros servicios.", formas: ["conect*", "lo basico", "agua", "comida", "abrigo", "un medico", "su familia", "otros servicios", "los suyos"] },
              ],
              modelo: "Primero observa si el lugar es seguro y quién necesita ayuda urgente. Después escucha: se acerca con respeto, pregunta qué necesita y escucha con calma. Al final conecta: ayuda a conseguir agua, comida o abrigo y a encontrar a la familia.",
            },
          },
          {
            apoyo: "La primera ayuda psicológica no es una terapia, y no obliga a nadie a contar lo que vivió",
            clave: {
              id: "pr-capellania-4-2-a7-2",
              tipo: "corta",
              pregunta: "Una voluntaria cree que la primera ayuda psicológica es una terapia para que cada persona cuente todo lo que vivió. ¿Qué le explicas?",
              ideas: [
                { id: "terapia", peso: 40, negativa: true, texto: "Que no es una terapia: es una guía de la OMS para los que ayudan en las crisis.", formas: ["no es una terapia", "no es terapia", "no se trata de una terapia", "guia", "organizacion mundial", "oms"] },
                { id: "contar", peso: 30, negativa: true, texto: "Que no obliga a nadie a contar lo que vivió: se escucha sin presionar.", formas: ["no obliga", "no (se|la|lo|los|les) obliga", "sin obligar", "sin presion*", "no (presiona|presionar|presionamos|presionarla|presionarlo)", "nadie (esta|tiene|debe)", "no (tiene|tienen|debe|deben) que contar", "no (esta|estan) obligad*", "lo que quiera", "cuando quiera"] },
                { id: "pasos", peso: 30, texto: "Que tiene tres pasos: observar, escuchar y conectar.", formas: ["observ* escuch* conect*"] },
              ],
              errores: [
                { id: "es-terapia", texto: "La primera ayuda psicológica no es una terapia.", formas: ["es una terapia", "(tiene|tienes) razon"], anula: "terapia" },
                { id: "contar-todo", texto: "La primera ayuda psicológica no obliga a nadie a contar lo que vivió.", formas: ["(tiene|tienen) que contar", "(debe|deben) contar"], anula: "contar" },
              ],
              modelo: "Le explico que no es una terapia: es una guía de la OMS para los que ayudan en las crisis. No obliga a nadie a contar lo que vivió; se escucha sin presionar. Tiene tres pasos: observar, escuchar y conectar.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La fe en medio del desastre
    "capellania-4-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué preguntan muchos después de un desastre?", reverso: "Por qué pasó, o si Dios los castigó.", apoyo: "Después de un desastre, muchos preguntan por qué pasó, o si Dios los castigó" },
              { frente: "¿Cuántos murieron cuando cayó la torre de Siloé?", reverso: "Dieciocho.", apoyo: "Jesús habló de los dieciocho que murieron cuando cayó la torre de Siloé" },
              { frente: "¿Qué respondió Jesús cuando preguntó si los de Siloé eran más culpables?", reverso: "«Os digo: No».", apoyo: "Él mismo respondió: «Os digo: No»" },
              { frente: "Aunque no tenga todas las respuestas, ¿con qué puede acompañar el capellán?", reverso: "Con fe, con humildad y con amor.", apoyo: "El capellán no tiene todas las respuestas, pero puede acompañar con fe, con humildad y con amor" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Dónde lloró Jeremías?", reverso: "Sobre las ruinas de Jerusalén.", apoyo: "Jeremías lloró sobre las ruinas de Jerusalén" },
              { frente: "¿Qué pudo decir Jeremías aun sobre las ruinas?", reverso: "«Nuevas son cada mañana; grande es tu fidelidad».", apoyo: "y aun allí pudo decir: «Nuevas son cada mañana; grande es tu fidelidad»" },
              { frente: "¿Qué permite la Biblia ante el dolor?", reverso: "El lamento: decirle a Dios lo que duele.", apoyo: "La Biblia permite el lamento: los salmos y las Lamentaciones le dicen a Dios lo que duele" },
              { frente: "¿Tiene que explicar el capellán por qué pasó un desastre?", reverso: "No: a veces lo más sabio es acompañar en silencio.", apoyo: "El capellán no tiene que explicar por qué pasó un desastre" },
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
            consigna: "Jesús habló de los dieciocho que murieron cuando cayó la torre de Siloé. ¿Qué preguntó si eran, comparados con todos los de Jerusalén? Toca las palabras que lo dicen.",
            texto: "¿pensáis que eran [[más culpables]] que todos los hombres que habitan en Jerusalén?",
            apoyo: "Jesús habló de los dieciocho que murieron cuando cayó la torre de Siloé",
            ref: "Lucas 13:4-5",
            explica: "Jesús preguntó si eran más culpables que todos los que habitaban en Jerusalén, y él mismo respondió: «Os digo: No». Un desastre no prueba que sus víctimas fueran más culpables.",
          },
          {
            consigna: "¿Con quiénes comparó Jesús a los que murieron en Siloé? Toca las palabras que lo dicen.",
            texto: "¿pensáis que eran más culpables que [[todos los hombres que habitan en Jerusalén]]?",
            apoyo: "Jesús enseñó que los que murieron cuando cayó la torre de Siloé no eran más culpables que los demás",
            ref: "Lucas 13:4-5",
            explica: "Jesús los comparó con todos los que habitaban en Jerusalén, y respondió: «Os digo: No». Los que murieron en Siloé no eran más culpables que los demás.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une lo que hicieron los amigos de Job al principio con lo que hicieron al final.",
            pares: [
              ["Al principio, vinieron juntos a consolarlo", "Al final, lo acusaron"],
              ["Al principio, se sentaron con él en silencio", "Al final, hablaron mucho y no lo escucharon"],
              ["Al principio, vieron que su dolor era muy grande", "Al final, quisieron explicar todo su dolor"],
            ],
            apoyo: "Al principio: lloraron con él y se sentaron en silencio. Al final: hablaron mucho y no lo escucharon",
            ref: "Job 2:11-13",
            explica: "Al principio vinieron a consolarlo, lloraron con él, se sentaron en silencio y vieron que su dolor era muy grande. Al final lo acusaron, hablaron mucho sin escucharlo y quisieron explicarlo todo.",
          },
          {
            consigna: "Los amigos de Job empezaron bien y terminaron mal. Une cada cosa que hicieron primero con lo que hicieron después.",
            pares: [
              ["Vinieron a acompañarlo y a consolarlo", "Terminaron acusándolo"],
              ["Lloraron con él y callaron siete días", "Hablaron mucho, sin escucharlo"],
              ["Vieron cuánto le dolía", "Quisieron explicar su dolor como un castigo"],
            ],
            apoyo: "Los amigos de Job empezaron bien",
            ref: "Job 2:11-13",
            explica: "Mientras se sentaron con él en silencio, los amigos de Job consolaron bien; se equivocaron cuando hablaron mucho sin escucharlo, lo acusaron y quisieron explicar su sufrimiento como un castigo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que a veces conviene hacer ante el dolor.",
            texto: "A veces lo más [[sabio]] es [[acompañar]] en silencio, como los amigos de Job los primeros siete [[días]].",
            distractores: ["inútil", "discutir", "años"],
            errores: {
              "inútil": "A veces lo más sabio es acompañar en silencio.",
              discutir: "A veces lo más sabio es acompañar en silencio, sin querer explicarlo todo.",
              "años": "Los amigos de Job se sentaron con él siete días en silencio.",
            },
            apoyo: "A veces lo más sabio es acompañar en silencio, como los amigos de Job los primeros siete días",
            ref: "Job 2:13",
            explica: "El capellán no tiene que explicar por qué pasó un desastre: a veces lo más sabio es acompañar en silencio, como los amigos de Job los primeros siete días.",
          },
          {
            consigna: "Completa en qué acertaron y en qué se equivocaron los amigos de Job.",
            texto: "Al principio, los amigos de Job se [[sentaron]] con él en silencio; al final quisieron [[explicar]] su dolor como un [[castigo]].",
            distractores: ["pelearon", "celebrar", "premio"],
            errores: {
              pelearon: "Al principio se sentaron con él siete días en silencio, porque veían que su dolor era muy grande.",
              celebrar: "Al final se equivocaron, cuando quisieron explicar su sufrimiento como un castigo.",
              premio: "Quisieron explicar su sufrimiento como un castigo.",
            },
            apoyo: "Los amigos de Job consolaron bien mientras se sentaron con él en silencio, y se equivocaron cuando quisieron explicar su dolor como un castigo",
            ref: "Job 2:11-13",
            explica: "Los amigos de Job consolaron bien mientras se sentaron con él en silencio, y se equivocaron cuando quisieron explicar su dolor como un castigo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "Ante el que pregunta si Dios lo castigó, ¿lo dice el capellán o no lo dice? Lleva cada frase a su grupo.",
            grupos: ["Lo dice el capellán", "No lo dice el capellán"],
            frases: [
              { texto: "Perder tu casa a esta edad es muy duro", grupo: 0 },
              { texto: "Jesús enseñó que las víctimas de una tragedia no eran más culpables", grupo: 0 },
              { texto: "Dios no te abandona; está cerca de los que sufren", grupo: 0 },
              { texto: "¿Quieres que oremos juntos?", grupo: 0 },
              { texto: "Este desastre fue un castigo por tus pecados", grupo: 1 },
              { texto: "Dios necesitaba otro ángel en el cielo", grupo: 1 },
              { texto: "Todo pasa por algo", grupo: 1, explica: "El capellán no lo dice cuando la persona todavía está en shock." },
              { texto: "No llores ni te enojes; eso es falta de fe", grupo: 1 },
            ],
            apoyo: "El capellán no culpa a las víctimas ni usa frases que lastiman",
            explica: "El capellán reconoce el dolor, recuerda lo que enseñó Jesús con la torre de Siloé y que Dios no abandona, y ofrece orar. No dice que fue un castigo, que Dios necesitaba otro ángel, que todo pasa por algo ni que llorar es falta de fe.",
          },
          {
            consigna: "¿Acompaña con compasión o lastima al que sufre? Lleva cada frase a su grupo.",
            grupos: ["Acompaña con compasión", "Lastima al que sufre"],
            frases: [
              { texto: "Quedarse a su lado y escuchar lo que siente", grupo: 0 },
              { texto: "Reconocer que su pérdida es muy dura", grupo: 0 },
              { texto: "Dejar que le diga a Dios lo que le duele", grupo: 0 },
              { texto: "Conectarlo con la ayuda práctica y volver a visitarlo", grupo: 0 },
              { texto: "Apurarse a responder antes de escucharlo", grupo: 1 },
              { texto: "Querer explicarle todo lo que pasó", grupo: 1 },
              { texto: "Hablar mucho y no escucharlo", grupo: 1 },
              { texto: "Decirle que su enojo con Dios es falta de fe", grupo: 1 },
            ],
            apoyo: "Paso 1, quedarte a su lado y escuchar lo que siente, sin apurarte a responder",
            explica: "Acompaña quedarse a su lado y escuchar, reconocer su dolor, permitir el lamento y conectarlo con la ayuda práctica. Lastima apurarse a responder, querer explicarlo todo, hablar mucho sin escuchar y llamar falta de fe a su enojo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Responder con compasión al que pregunta si Dios lo castigó",
            ref: "Lamentaciones 3:22-23",
            situacion: "Sirves como capellán en un albergue después de una inundación. Doña Carmen, de sesenta y cinco años, perdió su casa y casi todo lo que tenía.",
            escenas: [
              {
                id: "e1",
                narra: "Doña Carmen te mira y te pregunta: ¿Dios me castigó?",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Te quedas a su lado y escuchas lo que siente, sin apurarte.", valor: 2, explica: "Primero se queda a su lado y escucha lo que siente, sin apurarse a responder.", siguiente: "e2" },
                  { texto: "Le explicas de inmediato por qué Dios permite los desastres.", valor: 0, explica: "El capellán no tiene que explicar por qué pasó un desastre: primero se queda a su lado y escucha.", siguiente: "e1b" },
                  { texto: "Le dices que no piense en eso, y le das una manta.", valor: 1, explica: "La manta ayuda, pero no se apura la respuesta: primero se escucha lo que siente.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Doña Carmen baja la mirada y se queda callada. Ves que tu explicación no la consoló.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Dejas de explicar y te quedas con ella en silencio.", valor: 2, explica: "A veces lo más sabio es acompañar en silencio, como los amigos de Job los primeros siete días.", siguiente: "e2" },
                  { texto: "Sigues hablando, porque el silencio la va a poner más triste.", valor: 0, explica: "Al principio, los amigos de Job callaron siete días a su lado; al final hablaron mucho y no lo escucharon.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Después de un rato, doña Carmen vuelve a preguntar: Entonces, ¿esto me pasó por mis pecados?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que Jesús enseñó que los de Siloé no eran más culpables.", valor: 2, explica: "Se le dice con amor que Jesús enseñó que los que mueren en una tragedia no eran más culpables que los demás." },
                  { texto: "Que quizá sí, y que debe revisar qué pecado cometió.", valor: 0, explica: "El capellán no dice que el desastre fue un castigo por los pecados de las víctimas." },
                  { texto: "Que todo pasa por algo, y que algún día lo va a entender.", valor: 0, explica: "Decir que todo pasa por algo cuando la persona todavía está en shock lastima." },
                ],
              },
              {
                id: "e3",
                narra: "Doña Carmen te dice: Estoy enojada con Dios, y me da vergüenza decirlo.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que puede decirle a Dios lo que le duele; la Biblia lo permite.", valor: 2, explica: "La Biblia permite el lamento: los salmos y las Lamentaciones le dicen a Dios lo que duele." },
                  { texto: "Que no debe enojarse con Dios, porque enojarse así es falta de fe.", valor: 0, explica: "El capellán no dice que llorar o enojarse sea falta de fe." },
                  { texto: "Que la entiendes, pero que mejor oren cuando ya esté calmada.", valor: 1, explica: "Orar juntos es bueno, aunque quiera decirle a Dios lo que le duele: no hace falta esperar a que esté calmada." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 3, decirle con amor que Jesús enseñó que los que mueren en una tragedia no eran más culpables que los demás",
            ref: "Lucas 13:4-5",
            situacion: "Eres capellán voluntario de los bomberos. Ayer un incendio destruyó varias casas de un barrio, y hoy visitas a las familias en el centro de ayuda.",
            escenas: [
              {
                id: "e1",
                narra: "Un joven, Andrés, te dice muy enojado: Mi abuela dice que esto es un castigo de Dios. ¿Es verdad?",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Lo escuchas sin apurarte y reconoces lo duro que es esto.", valor: 2, explica: "Primero se queda a su lado y escucha lo que siente, sin apurarse a responder, y reconoce su dolor.", siguiente: "e2" },
                  { texto: "Le dices que su abuela tiene razón: el incendio fue un castigo.", valor: 0, explica: "El capellán no dice que el desastre fue un castigo por los pecados de las víctimas.", siguiente: "e1b" },
                  { texto: "Le respondes rápido que no, y pasas a ver a otra familia.", valor: 1, explica: "La respuesta va bien, pero primero se escucha lo que siente, sin apurarse a responder.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Andrés se enoja todavía más y se aleja de ti.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vuelves a su lado y escuchas lo que siente, sin apurarte.", valor: 2, explica: "Se queda a su lado y escucha lo que siente, sin apurarse a responder.", siguiente: "e2" },
                  { texto: "Lo dejas ir: si no acepta lo que le dijiste, no puedes hacer más.", valor: 0, explica: "El capellán no culpa a las víctimas, y acompaña con fe, con humildad y con amor.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Andrés pregunta: Entonces, ¿los que perdieron su casa eran peores que los demás?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que Jesús enseñó que no eran más culpables que los demás.", valor: 2, explica: "Jesús enseñó que los que murieron cuando cayó la torre de Siloé no eran más culpables que los demás." },
                  { texto: "Que algo malo habrán hecho, porque las cosas no pasan porque sí.", valor: 0, explica: "Un desastre no prueba que sus víctimas fueran más culpables: así lo enseñó Jesús con la torre de Siloé." },
                  { texto: "Que nadie lo sabe, y que mejor no hablen de eso ahora.", valor: 1, explica: "No apurarse está bien, pero puedes decirle con amor lo que Jesús enseñó con la torre de Siloé." },
                ],
              },
              {
                id: "e3",
                narra: "Antes de irte, Andrés te cuenta que su familia no tiene dónde dormir esta noche.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo llevas a la ayuda que necesita y le dices cuándo volverás.", valor: 2, explica: "Después de escuchar y orar, el capellán lo conecta con la ayuda práctica que necesita y vuelve a visitarlo." },
                  { texto: "Le dices que Dios proveerá, y te despides con una oración larga.", valor: 0, explica: "El capellán lo conecta con la ayuda práctica que necesita, y vuelve a visitarlo." },
                  { texto: "Le das tu número de teléfono para que te llame si necesita algo.", valor: 1, explica: "El número ayuda, pero el capellán lo conecta con la ayuda práctica y vuelve a visitarlo." },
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
            apoyo: "Jesús enseñó que los que murieron cuando cayó la torre de Siloé no eran más culpables que los demás",
            ref: "Lucas 13:4-5",
            clave: {
              id: "pr-capellania-4-3-a7-1",
              tipo: "corta",
              pregunta: "¿Qué enseñó Jesús con la torre de Siloé, y qué no les dice el capellán a las víctimas de un desastre?",
              ideas: [
                { id: "culpables", peso: 50, negativa: true, texto: "Que los que murieron cuando cayó la torre no eran más culpables que los demás.", formas: ["no eran mas culpables", "no (eran|son|fueron|era|es) mas (culpables|culpable|pecadores|pecadoras|malos)", "no (eran|son|fueron) peores", "ni (eran|son|fueron) mas", "no prueba"] },
                { id: "castigo", peso: 50, negativa: true, texto: "Que el capellán no dice que el desastre fue un castigo por los pecados de las víctimas: no las culpa.", formas: ["(no|nunca) (dice|digo|decir|decirles|decirle|diga|decimos) que (fue|es|era) un castigo", "(no|nunca) les (dice|digo|decimos) que (fue|es|era) un castigo", "no (culpa|culpar|culpamos|culpes) a", "no (las|los) culpa", "sin culpar", "no fue un castigo", "no es un castigo", "no era un castigo"] },
              ],
              errores: [
                { id: "mas-culpables", texto: "Jesús enseñó que no eran más culpables que los demás.", formas: ["(eran|son) mas culpables", "(eran|son) mas pecadores"], anula: "culpables" },
              ],
              modelo: "Jesús enseñó que los dieciocho que murieron cuando cayó la torre de Siloé no eran más culpables que los demás. Por eso el capellán no dice que el desastre fue un castigo por los pecados de las víctimas: no las culpa.",
            },
          },
          {
            apoyo: "Explicar, con la torre de Siloé, que un desastre no prueba que sus víctimas fueran más culpables",
            ref: "Lucas 13:4-5",
            clave: {
              id: "pr-capellania-4-3-a7-2",
              tipo: "corta",
              pregunta: "En el albergue, una señora dice que los que perdieron su casa en el tornado eran más pecadores que los demás. ¿Qué le respondes con lo que enseñó Jesús?",
              ideas: [
                { id: "siloe", peso: 40, texto: "Que Jesús habló de los dieciocho que murieron cuando cayó la torre de Siloé.", formas: ["siloe", "la torre", "dieciocho", "18"] },
                { id: "culpables", peso: 60, negativa: true, texto: "Que no eran más culpables que los demás: un desastre no prueba que sus víctimas fueran más culpables.", formas: ["no eran mas culpables", "no (eran|son|fueron|era|es|sea|sean) mas (culpables|culpable|pecadores|pecador|pecadoras|malos)", "no (eran|son|fueron) peores", "ni (eran|son|fueron) mas", "no prueba"] },
              ],
              errores: [
                { id: "mas-culpables", texto: "Jesús enseñó que no eran más culpables que los demás.", formas: ["(eran|son) mas culpables", "(eran|son) mas pecadores", "(tiene|tienes) razon", "esta en lo cierto"], anula: "culpables" },
                { id: "siloe-mal", texto: "Jesús habló de los dieciocho de Siloé para enseñar que no eran más culpables que los demás.", formas: ["(eran|son) mas culpables", "(eran|son) mas pecadores"], anula: "siloe" },
              ],
              modelo: "Le respondo con amor que Jesús habló de los dieciocho que murieron cuando cayó la torre de Siloé, y enseñó que no eran más culpables que los demás. Un desastre no prueba que sus víctimas fueran más culpables.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Avisar una muerte y acompañar a la familia
    "capellania-4-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué tarea muy difícil tiene el capellán de la policía o de los bomberos?", reverso: "Acompañar al oficial que le avisa a una familia que uno de los suyos murió.", apoyo: "Una de las tareas más difíciles del capellán de la policía o de los bomberos es acompañar al oficial que le avisa a una familia que uno de los suyos murió" },
              { frente: "¿Por qué el aviso de una muerte se hace con mucho cuidado?", reverso: "Porque ese momento quedará grabado para siempre en la memoria de la familia.", apoyo: "Ese momento quedará grabado para siempre en su memoria, y por eso se hace con mucho cuidado" },
              { frente: "¿Dónde y cuándo se publicó el manual de los cinco principios?", reverso: "En Iowa, en 1992.", apoyo: "Un manual publicado en Iowa en 1992, que hoy usan muchos departamentos de policía y de bomberos" },
              { frente: "¿Cuáles son los cinco principios para avisar una muerte?", reverso: "En persona, a tiempo, en pareja, con palabras claras y con compasión.", apoyo: "Una muerte se avisa en persona, a tiempo, en pareja, con palabras claras y con compasión" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuándo se avisa una muerte por teléfono?", reverso: "Nunca, salvo que no haya otra opción.", apoyo: "En persona: nunca por teléfono, salvo que no haya otra opción" },
              { frente: "¿Antes de qué hay que avisar a la familia?", reverso: "Antes de que se entere por las noticias o por las redes.", apoyo: "A tiempo: pronto, antes de que la familia se entere por las noticias o por las redes" },
              { frente: "¿Por qué van dos personas a dar la noticia?", reverso: "Para que uno hable y el otro acompañe.", apoyo: "En pareja: van dos personas, como un oficial y un capellán, para que uno hable y el otro acompañe" },
              { frente: "¿Qué hace el que da la noticia, en vez de irse?", reverso: "Se queda a acompañar.", apoyo: "Con compasión: nadie da la noticia y se va; se queda a acompañar" },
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
            consigna: "Une cada principio para avisar una muerte con lo que pide.",
            pares: [
              ["En persona", "Nunca por teléfono, salvo que no haya otra opción"],
              ["A tiempo", "Antes de que la familia se entere por las noticias"],
              ["En pareja", "Uno habla y el otro acompaña"],
              ["Con palabras claras", "Se dice que la persona murió"],
              ["Con compasión", "Nadie da la noticia y se va"],
            ],
            apoyo: "resume la manera correcta de avisar una muerte en cinco principios",
            explica: "En persona: nunca por teléfono, salvo que no haya otra opción; a tiempo: antes de que la familia se entere por las noticias o por las redes; en pareja: uno habla y el otro acompaña; con palabras claras: se dice que murió; con compasión: nadie da la noticia y se va.",
          },
          {
            consigna: "¿Qué principio cumple cada decisión? Une cada decisión con su principio.",
            pares: [
              ["Van a la casa de la familia en vez de llamar", "En persona"],
              ["Salen pronto, antes de que la noticia llegue a las redes", "A tiempo"],
              ["El oficial habla y el capellán acompaña", "En pareja"],
              ["Dicen que murió, sin decir que se les fue", "Con palabras claras"],
              ["Se quedan con la madre después de la noticia", "Con compasión"],
            ],
            apoyo: "Explicar los cinco principios para avisar una muerte: en persona, a tiempo, en pareja, con palabras claras y con compasión",
            explica: "Ir a la casa es avisar en persona; salir pronto es a tiempo; que uno hable y el otro acompañe es en pareja; decir que murió es con palabras claras; y quedarse es con compasión.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que hizo Jesús ante la tumba de Lázaro.",
            texto: "Jesús sabía que iba a [[resucitar]] a Lázaro, y aun así, al ver a María, se [[conmovió]] y [[lloró]].",
            distractores: ["olvidar", "alegró", "sonrió"],
            errores: {
              olvidar: "Jesús sabía que iba a resucitar a Lázaro.",
              "alegró": "Al ver llorar a María, Jesús «se estremeció en espíritu y se conmovió».",
              "sonrió": "Dice el versículo más corto de la Biblia: «Jesús lloró».",
            },
            apoyo: "Jesús sabía que iba a resucitar a Lázaro, y aun así, al ver llorar a María, «se estremeció en espíritu y se conmovió»",
            ref: "Juan 11:33-35",
            explica: "Jesús sabía que iba a resucitar a Lázaro, y aun así se conmovió y lloró: «Jesús lloró». Así acompaña el dolor de los que lloran.",
          },
          {
            consigna: "Completa por qué no se le cantan canciones al que sufre.",
            texto: "Las palabras [[alegres]] a destiempo [[lastiman]] al corazón [[afligido]]: la Biblia nos pide llorar con los que lloran.",
            distractores: ["tristes", "consuelan", "contento"],
            errores: {
              tristes: "Las palabras alegres a destiempo lastiman: «El que canta canciones al corazón afligido Es como el que quita la ropa en tiempo de frío».",
              consuelan: "Las palabras alegres a destiempo lastiman.",
              contento: "Lastiman al corazón afligido, al que está sufriendo.",
            },
            apoyo: "Las palabras alegres a destiempo lastiman",
            ref: "Proverbios 25:20",
            explica: "Las palabras alegres a destiempo lastiman al corazón afligido. Por eso la Biblia nos pide llorar con los que lloran, sin cantar canciones al corazón afligido.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "Al dar la noticia, ¿la frase confunde o es clara? Lleva cada frase a su grupo.",
            grupos: ["Confunde", "Es clara"],
            frases: [
              { texto: "Se nos fue", grupo: 0 },
              { texto: "Tuvo un problema en la carretera", grupo: 0 },
              { texto: "Hicimos todo lo posible, pero…", grupo: 0 },
              { texto: "Murió", grupo: 1 },
              { texto: "Tuvo un accidente de auto y murió en el lugar", grupo: 1 },
              { texto: "Los médicos trataron de salvarlo, pero murió", grupo: 1 },
            ],
            apoyo: "Con palabras claras: se dice que la persona murió, sin frases que confunden",
            explica: "Se nos fue, tuvo un problema en la carretera o hicimos todo lo posible confunden. Es claro decir que murió: tuvo un accidente de auto y murió en el lugar, o los médicos trataron de salvarlo, pero murió.",
          },
          {
            consigna: "¿Cumple los cinco principios para avisar una muerte o no los cumple? Lleva cada frase a su grupo.",
            grupos: ["Los cumple", "No los cumple"],
            frases: [
              { texto: "Avisar en la casa de la familia, en persona", grupo: 0 },
              { texto: "Ir pronto, antes de que lo sepan por las redes", grupo: 0 },
              { texto: "Ir un oficial y un capellán juntos", grupo: 0 },
              { texto: "Quedarse a acompañar después de dar la noticia", grupo: 0 },
              { texto: "Llamar por teléfono, aunque se podía ir a la casa", grupo: 1 },
              { texto: "Esperar al otro día, aunque ya salió en las noticias", grupo: 1 },
              { texto: "Ir el capellán solo, sin la autoridad que confirmó la muerte", grupo: 1 },
              { texto: "Dar la noticia e irse enseguida", grupo: 1 },
            ],
            apoyo: "Con compasión: nadie da la noticia y se va; se queda a acompañar",
            explica: "Se cumplen los principios al avisar en persona, a tiempo, en pareja y con compasión. No se cumplen al llamar por teléfono sin necesidad, esperar hasta que se sepa por las noticias, ir el capellán por su cuenta o dar la noticia e irse.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "La policía te pide acompañar al oficial a avisar a una madre que su hijo murió. Ordena los pasos, del primero al último.",
            pasos: [
              "Confirmar quién murió, qué pasó y que la identificación es segura",
              "Orar antes de tocar la puerta y decidir quién de los dos hablará",
              "Presentarse, confirmar que hablan con la madre y pedir sentarse",
              "Darle la noticia con palabras claras",
              "Quedarse con ella, permitir el llanto y responder con la verdad",
              "Ayudarla a llamar a alguien de confianza y explicarle lo que sigue",
            ],
            apoyo: "Paso 1, confirmar con el oficial quién murió, qué pasó y que la identificación es segura",
            explica: "Primero se confirma quién murió y que la identificación es segura; se ora y se decide quién hablará; se presentan y piden sentarse; se da la noticia con palabras claras; se quedan con ella; y la ayudan a llamar a alguien de confianza.",
          },
          {
            consigna: "Murió un bombero de tu departamento, y el jefe te pide acompañarlo a avisar a la esposa. Ordena los pasos, del primero al último.",
            pasos: [
              "Confirmar con el jefe qué pasó y que la identificación es segura",
              "Orar juntos antes de llegar y decidir quién va a hablar",
              "Presentarse, confirmar que hablan con la esposa y pedir sentarse",
              "Decirle con palabras claras que su esposo murió",
              "Quedarse con ella, permitir el llanto y no decir frases hechas",
              "Acompañar a la familia y a sus compañeros en los días que siguen",
            ],
            apoyo: "Si el que murió es un bombero o un policía, el capellán acompaña también a su familia y a sus compañeros en los días que siguen",
            explica: "Se confirma qué pasó y que la identificación es segura, se ora y se decide quién hablará, se presentan y piden sentarse, se da la noticia con palabras claras y se quedan con ella. Si murió un bombero, el capellán acompaña a su familia y a sus compañeros en los días que siguen.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El capellán nunca da por su cuenta la noticia de una muerte: la da junto con la autoridad que la confirmó",
            ref: "Romanos 12:15",
            titulo: "La noticia en la sala de espera",
            relato: [
              "Eres capellán voluntario del departamento de policía. Teresa espera en un hospital noticias de su esposo, que tuvo un accidente de auto en la carretera.",
              "El oficial a cargo ya confirmó que su esposo murió, y te pide que lo acompañes a darle la noticia.",
              "Teresa todavía no sabe nada, pero un primo le acaba de escribir que vio algo en las redes.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué hacen antes de hablar con Teresa?",
                opciones: [
                  { texto: "Confirman que la identificación es segura y deciden quién hablará.", bien: true, explica: "Así empieza el ejemplo de la lección: confirmar quién murió y que la identificación es segura, orar y decidir quién de los dos hablará." },
                  { texto: "Esperan a que llegue más familia, aunque ella ya está leyendo las redes.", explica: "A tiempo: pronto, antes de que la familia se entere por las noticias o por las redes." },
                  { texto: "Le pides al oficial que te deje darle la noticia a ti solo.", explica: "El capellán nunca da por su cuenta la noticia de una muerte: la da junto con la autoridad que la confirmó." },
                ],
                apoyo: "Paso 2, orar antes de tocar la puerta, y decidir quién de los dos hablará",
                explica: "Antes de hablar se confirma que la identificación es segura, se ora y se decide quién de los dos hablará; y se avisa pronto, antes de que la familia se entere por las redes.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Con qué palabras le dan la noticia?",
                opciones: [
                  { texto: "Su esposo tuvo un accidente de auto y murió en el lugar.", bien: true, explica: "Es claro: tuvo un accidente de auto y murió en el lugar." },
                  { texto: "Su esposo tuvo un problema serio en la carretera; lo sentimos.", explica: "Confunde decir que tuvo un problema en la carretera: se dice que murió." },
                  { texto: "Lo sentimos mucho, señora: su esposo ya se nos fue.", explica: "Confunde decir se nos fue; es claro decir murió." },
                ],
                apoyo: "Confunde: tuvo un problema en la carretera. Es claro: tuvo un accidente de auto y murió en el lugar",
                explica: "La noticia se da con palabras claras: se dice que la persona murió, sin frases que confunden.",
              },
              {
                tipo: "situacion",
                pregunta: "Teresa llora sin parar. ¿Qué hacen ustedes?",
                opciones: [
                  { texto: "Se quedan con ella, permiten el llanto y no dicen frases hechas.", bien: true, explica: "Con compasión: nadie da la noticia y se va; se queda a acompañar, permite el llanto y no dice frases hechas." },
                  { texto: "Le dicen que sea fuerte, y se van enseguida para no molestarla más.", explica: "Con compasión: nadie da la noticia y se va; se queda a acompañar." },
                  { texto: "Le cantan un coro alegre, para levantarle el ánimo en ese momento.", explica: "Las palabras alegres a destiempo lastiman: «El que canta canciones al corazón afligido Es como el que quita la ropa en tiempo de frío»." },
                ],
                apoyo: "Paso 5, quedarse con ella, permitir el llanto, responder sus preguntas con la verdad y no decir frases hechas",
                explica: "Después de la noticia, el capellán se queda, permite el llanto y llora con los que lloran, sin frases hechas.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, ayudarla a llamar a alguien de confianza, no dejarla sola y explicarle los pasos que siguen",
                clave: {
                  id: "pr-capellania-4-4-a6-1",
                  tipo: "corta",
                  pregunta: "Antes de irse del hospital, ¿qué hacen el oficial y tú por Teresa?",
                  ideas: [
                    { id: "confianza", peso: 40, texto: "La ayudan a llamar a alguien de confianza.", formas: ["alguien de confianza", "de confianza", "llam* a (alguien|su|un|una|sus)", "familiar*"] },
                    { id: "sola", peso: 30, negativa: true, texto: "No la dejan sola.", formas: ["no la (dejamos|dejan|dejo|dejaremos|dejare)", "no (dejarla|dejarle) sola", "sin dejarla sola", "nunca la (dejamos|dejan|dejo)", "no se queda sola", "no (este|quede|estara|quedara) sola", "no se quede sola", "acompanarla"] },
                    { id: "pasos", peso: 30, texto: "Le explican los pasos que siguen.", formas: ["pasos que siguen", "lo que sigue", "los pasos", "que va a pasar", "lo que viene"] },
                  ],
                  modelo: "Antes de irnos, la ayudamos a llamar a alguien de confianza, no la dejamos sola en ningún momento y le explicamos los pasos que siguen.",
                },
              },
            ],
          },
          {
            apoyo: "Acompañar a una familia que recibe la noticia de una muerte repentina",
            ref: "Juan 11:33-35",
            titulo: "Los padres de Miguel",
            relato: [
              "Eres capellán voluntario de la policía. Miguel, un trabajador de la construcción, murió en un accidente en la obra donde trabajaba.",
              "La policía ya confirmó su identidad, y el oficial te pide que lo acompañes a la casa de sus padres, que todavía no saben nada.",
              "Un compañero del oficial sugiere avisarles por teléfono, porque la casa queda lejos.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le responden al compañero que sugiere llamar por teléfono?",
                opciones: [
                  { texto: "Que se avisa en persona, salvo que no haya otra opción.", bien: true, explica: "En persona: nunca por teléfono, salvo que no haya otra opción." },
                  { texto: "Que tiene razón, porque así la familia se entera más rápido.", explica: "La noticia se da en persona: por teléfono, solo si no hay otra opción." },
                  { texto: "Que mejor les manden un mensaje de texto a los dos padres.", explica: "Una muerte se avisa en persona, a tiempo, en pareja, con palabras claras y con compasión." },
                ],
                apoyo: "En persona: nunca por teléfono, salvo que no haya otra opción",
                explica: "Una muerte se avisa en persona: nunca por teléfono, salvo que no haya otra opción.",
              },
              {
                tipo: "situacion",
                pregunta: "Llegan a la casa. ¿Qué hacen antes de dar la noticia?",
                opciones: [
                  { texto: "Se presentan, confirman que son los padres y piden sentarse.", bien: true, explica: "Así lo hace el ejemplo de la lección: presentarse, confirmar con quién hablan y pedir entrar y sentarse." },
                  { texto: "Les dan la noticia en la misma puerta, para no hacerlos esperar.", explica: "Primero se presentan, confirman con quién hablan y piden entrar y sentarse." },
                  { texto: "Les preguntan si ya vieron algo en las noticias o en las redes.", explica: "Primero se presentan, confirman con quién hablan y piden entrar y sentarse; después se da la noticia con palabras claras." },
                ],
                apoyo: "Paso 3, presentarse, confirmar que hablan con la madre y pedirle entrar y sentarse",
                explica: "Antes de dar la noticia, se presentan, confirman que hablan con la familia y piden entrar y sentarse.",
              },
              {
                tipo: "situacion",
                pregunta: "El padre pregunta qué le pasó a su hijo. ¿Qué le responde el oficial?",
                opciones: [
                  { texto: "Su hijo tuvo un accidente en la obra y murió.", bien: true, explica: "Con palabras claras: se dice que la persona murió, sin frases que confunden." },
                  { texto: "Hicimos todo lo posible, pero… lo sentimos mucho.", explica: "Confunde decir hicimos todo lo posible, pero…: se dice que murió." },
                  { texto: "Su hijo tuvo un problema en el trabajo y ya no está.", explica: "Confunde: se dice que la persona murió, sin frases que confunden." },
                ],
                apoyo: "Paso 4, darle la noticia con palabras claras: su hijo tuvo un accidente de auto y murió",
                explica: "La noticia se da con palabras claras: se dice que la persona murió.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, quedarse con ella, permitir el llanto, responder sus preguntas con la verdad y no decir frases hechas",
                clave: {
                  id: "pr-capellania-4-4-a6-2",
                  tipo: "corta",
                  pregunta: "Después de que el oficial les da la noticia, ¿cómo acompañas a los padres de Miguel?",
                  ideas: [
                    { id: "quedarse", peso: 40, texto: "Me quedo con ellos y permito el llanto, sin decir frases hechas.", formas: ["me quedo", "quedarme", "nos quedamos", "quedarnos", "permit* (el|su) llanto", "permit* que llor*", "dej* que llor*", "llant*"] },
                    { id: "verdad", peso: 30, texto: "Respondo sus preguntas con la verdad.", formas: ["con la verdad", "la verdad", "verdader*", "honest*", "sincer*"] },
                    { id: "confianza", peso: 30, texto: "Los ayudo a llamar a alguien de confianza y les explico los pasos que siguen.", formas: ["alguien de confianza", "de confianza", "pasos que siguen", "lo que sigue", "familiar*"] },
                  ],
                  modelo: "Me quedo con ellos, permito el llanto y no digo frases hechas. Respondo sus preguntas con la verdad, los ayudo a llamar a alguien de confianza y les explico los pasos que siguen.",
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
            apoyo: "Jesús lloró ante la tumba de Lázaro, y la Biblia nos pide llorar con los que lloran, sin cantar canciones al corazón afligido",
            ref: "Juan 11:33-35",
            clave: {
              id: "pr-capellania-4-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué nos enseña Jesús ante la tumba de Lázaro sobre acompañar a una familia que llora?",
              ideas: [
                { id: "jesus", peso: 40, texto: "Jesús sabía que iba a resucitar a Lázaro, y aun así se conmovió y lloró.", formas: ["jesus lloro", "(jesus|cristo|senor) (lloro|lloraba)", "lloro (con|ante|al|por|cuando|delante)", "se conmovio", "se estremecio"] },
                { id: "llorar", peso: 40, texto: "La Biblia nos pide llorar con los que lloran.", formas: ["llorar con", "llorad con", "llor* con los que", "con los que lloran", "acompan* (el|su) dolor"] },
                { id: "canciones", peso: 20, negativa: true, texto: "Sin palabras alegres a destiempo: no se cantan canciones al corazón afligido.", formas: ["sin palabras alegres", "sin cantar", "sin canciones", "ni canciones", "no (cantar|cantarle|cantarles|cantamos|canta|cantes|cantemos)", "no se cantan", "a destiempo", "lastiman", "sin frases hechas"] },
              ],
              errores: [
                { id: "no-lloro", texto: "Jesús sabía que iba a resucitar a Lázaro, y aun así lloró.", formas: ["(jesus|cristo|senor) (no|nunca|jamas) lloro", "no (debemos|debe|deben|hay|tiene) llorar"], anula: "jesus" },
                { id: "no-llorar", texto: "La Biblia nos pide llorar con los que lloran.", formas: ["(jesus|cristo|senor) (no|nunca|jamas) lloro", "no (debemos|debe|deben|hay|tiene) llorar"], anula: "llorar" },
                { id: "cantar", texto: "Las palabras alegres a destiempo lastiman al corazón afligido.", formas: ["(cantar|cantarle|cantarles|cantemos) (canciones|coros)", "(cantar|cantarle|cantarles) algo alegre"], anula: "canciones" },
              ],
              modelo: "Jesús sabía que iba a resucitar a Lázaro, y aun así se conmovió y lloró. La Biblia nos pide llorar con los que lloran, sin palabras alegres a destiempo ni canciones al corazón afligido.",
            },
          },
          {
            apoyo: "Llorar con los que lloran, como Jesús ante la tumba de Lázaro",
            ref: "Romanos 12:15",
            clave: {
              id: "pr-capellania-4-4-a7-2",
              tipo: "corta",
              pregunta: "Un oficial nuevo te dice que un capellán no debería conmoverse al dar una mala noticia. ¿Qué le respondes con el ejemplo de Jesús?",
              ideas: [
                { id: "jesus", peso: 50, texto: "Que Jesús sabía que iba a resucitar a Lázaro, y aun así se conmovió y lloró al ver llorar a María.", formas: ["jesus lloro", "(jesus|cristo|senor) (lloro|lloraba)", "lloro (con|ante|al|por|cuando|delante)", "se conmovio", "se estremecio"] },
                { id: "llorar", peso: 50, texto: "Que la Biblia nos pide llorar con los que lloran.", formas: ["llorar con", "llorad con", "llor* con los que", "con los que lloran", "acompan* (el|su) dolor"] },
              ],
              errores: [
                { id: "razon", texto: "Jesús lloró, y la Biblia nos pide llorar con los que lloran.", formas: ["(tiene|tienes) razon", "esta en lo cierto"], anula: "llorar" },
                { id: "no-lloro", texto: "Jesús sabía que iba a resucitar a Lázaro, y aun así lloró.", formas: ["(jesus|cristo|senor) (no|nunca|jamas) lloro", "no (debemos|debe|deben|hay|tiene) llorar"], anula: "jesus" },
              ],
              modelo: "Le respondo que Jesús sabía que iba a resucitar a Lázaro, y aun así se conmovió y lloró al ver llorar a María. La Biblia nos pide llorar con los que lloran.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Los niños y los más vulnerables
    "capellania-4-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Quiénes sufren más y piden menos en un desastre?", reverso: "Los niños, los ancianos, las personas con discapacidad y los que no hablan inglés.", apoyo: "En un desastre, los niños, los ancianos, las personas con discapacidad y los que no hablan inglés sufren más y piden menos" },
              { frente: "Según los CDC, ¿de qué depende cómo reacciona cada niño?", reverso: "De su edad y de lo que ha vivido.", apoyo: "Los Centros para el Control y la Prevención de Enfermedades (CDC) explican que cada niño reacciona según su edad y lo que ha vivido" },
              { frente: "¿Qué necesitan todos los niños después de un desastre?", reverso: "Sentirse seguros, cuidados y amados, y volver poco a poco a sus rutinas.", apoyo: "Todos: necesitan sentirse seguros, cuidados y amados, y volver poco a poco a sus rutinas" },
              { frente: "¿Con quién nunca se queda a solas el capellán?", reverso: "Con un niño que no es suyo, ni siquiera en un albergue.", apoyo: "El capellán nunca se queda a solas con un niño que no es suyo, ni siquiera en un albergue" },
            ],
          },
          {
            tarjetas: [
              { frente: "Cuando los discípulos quisieron alejar a los niños, ¿cómo se puso Jesús?", reverso: "Se indignó.", apoyo: "Cuando los discípulos quisieron alejar a los niños, Jesús se indignó" },
              { frente: "¿A quiénes lleva Dios en su brazo, según Isaías 40:11?", reverso: "A los corderos.", apoyo: "Dios cuida a los más débiles" },
              { frente: "¿Cómo pide Dios amar al extranjero?", reverso: "Como a uno mismo, porque Israel fue extranjero en Egipto.", apoyo: "Y pide amar al extranjero" },
              { frente: "¿Qué necesitan en un desastre los que no hablan inglés?", reverso: "Alguien que les explique en su idioma qué ayuda hay y cómo pedirla.", apoyo: "Los que no hablan inglés: necesitan a alguien que les explique en su idioma qué ayuda hay y cómo pedirla" },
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
            consigna: "Según los CDC, ¿qué edad muestra cada reacción ante un desastre? Lleva cada frase a su grupo.",
            grupos: ["Los más pequeños", "Los de primaria", "Los adolescentes"],
            frases: [
              { texto: "Se pegan a sus padres", grupo: 0 },
              { texto: "Tienen miedo de separarse", grupo: 0 },
              { texto: "Vuelven a conductas de cuando eran más chicos", grupo: 0 },
              { texto: "Tienen pesadillas", grupo: 1 },
              { texto: "Les cuesta poner atención en la escuela", grupo: 1 },
              { texto: "Se aíslan", grupo: 2 },
              { texto: "Se arriesgan sin pensar", grupo: 2 },
            ],
            apoyo: "Describir cómo reaccionan los niños ante un desastre según su edad",
            explica: "Los más pequeños se pegan a sus padres, tienen miedo de separarse o vuelven a conductas de cuando eran más chicos; los de primaria tienen pesadillas o les cuesta poner atención; y los adolescentes se aíslan o se arriesgan sin pensar.",
          },
          {
            consigna: "¿A qué edad corresponde cada reacción ante un desastre? Lleva cada frase a su grupo.",
            grupos: ["Los más pequeños", "Los de primaria", "Los adolescentes"],
            frases: [
              { texto: "Lloran más que antes", grupo: 0 },
              { texto: "Vuelven a conductas de cuando eran más chicos", grupo: 0 },
              { texto: "Tienen miedo de que vuelva a pasar", grupo: 1 },
              { texto: "Les duele el estómago o la cabeza", grupo: 1 },
              { texto: "Tienen pesadillas", grupo: 1 },
              { texto: "Se enojan", grupo: 2 },
              { texto: "Se sienten culpables", grupo: 2 },
              { texto: "Se aíslan", grupo: 2 },
            ],
            apoyo: "Los adolescentes: se enojan, se aíslan, se sienten culpables o se arriesgan sin pensar",
            explica: "Los más pequeños lloran más o vuelven a conductas de cuando eran más chicos; los de primaria tienen miedo de que vuelva a pasar, dolores de estómago o de cabeza y pesadillas; los adolescentes se enojan, se sienten culpables o se aíslan.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Jesús no solo dejó venir a los niños. ¿Qué hizo con ellos? Toca las tres acciones.",
            texto: "[[tomándolos]] en los brazos, [[poniendo]] las manos sobre ellos, los [[bendecía]]",
            apoyo: "Jesús recibió a los niños en sus brazos",
            ref: "Marcos 10:16",
            explica: "Jesús, «tomándolos en los brazos, poniendo las manos sobre ellos, los bendecía». Por eso el capellán cuida a los niños de una manera especial.",
          },
          {
            consigna: "Dios cuida a los más débiles. ¿A quiénes nombra Isaías? Toca las palabras que nombran a los dos grupos.",
            texto: "en su brazo llevará los [[corderos]], y en su seno los llevará; pastoreará suavemente a las [[recién paridas]]",
            apoyo: "Dios cuida a los más débiles",
            ref: "Isaías 40:11",
            explica: "Dios cuida a los más débiles: en su brazo llevará los corderos y pastoreará suavemente a las recién paridas.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une a cada uno de los más vulnerables con lo que puede necesitar en un desastre.",
            pares: [
              ["Los ancianos y las personas con discapacidad", "Sus medicinas, sus aparatos o ayuda para moverse"],
              ["Los que no hablan inglés", "Alguien que les explique en su idioma qué ayuda hay"],
              ["Las familias que tienen miedo de pedir ayuda", "Alguien de confianza que las acompañe a buscarla"],
              ["Los niños", "Sentirse seguros, cuidados y amados"],
            ],
            apoyo: "El capellán los busca y los cuida de una manera especial",
            explica: "Los ancianos y las personas con discapacidad pueden necesitar sus medicinas, sus aparatos o ayuda para moverse; los que no hablan inglés, alguien que les explique en su idioma; las familias con miedo, alguien de confianza que las acompañe; y los niños, sentirse seguros, cuidados y amados.",
          },
          {
            consigna: "En el albergue, ¿qué necesita cada persona? Une cada caso con lo que necesita.",
            pares: [
              ["Don Pedro usa silla de ruedas y no puede salir solo", "Ayuda para moverse"],
              ["Una familia recién llegada solo habla español", "Que alguien le explique en su idioma qué ayuda hay"],
              ["Una madre tiene miedo de pedir ayuda en la oficina", "Alguien de confianza que la acompañe a buscarla"],
              ["Una abuela dejó sus medicinas en la casa inundada", "Conseguir sus medicinas"],
            ],
            apoyo: "Los ancianos y las personas con discapacidad: pueden necesitar sus medicinas, sus aparatos o ayuda para moverse",
            explica: "Los ancianos y las personas con discapacidad pueden necesitar sus medicinas o ayuda para moverse; los que no hablan inglés, alguien que les explique en su idioma; y las familias con miedo, alguien de confianza que las acompañe a buscar ayuda.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre cómo ayudar a un niño después de un desastre: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Al niño le ayuda que le digan la verdad con palabras sencillas.", verdad: true, explica: "Ayuda decirle la verdad con palabras sencillas; no ayuda mentirle o callarlo todo.", apoyo: "Ayuda: decirle la verdad con palabras sencillas. No ayuda: mentirle o callarlo todo" },
              { texto: "Conviene dejar al niño frente a las noticias del desastre todo el día, para que entienda lo que pasó.", verdad: false, explica: "No ayuda dejarlo frente a las noticias del desastre todo el día; ayuda volver a las rutinas de comer, dormir y estudiar.", apoyo: "Ayuda: volver a las rutinas de comer, dormir y estudiar. No ayuda: dejarlo frente a las noticias del desastre todo el día" },
              { texto: "Ayuda que los padres cuiden su propia calma delante del niño.", verdad: true, explica: "Ayuda que los padres cuiden su propia calma; no ayuda que vea a los adultos perder el control a cada rato.", apoyo: "Ayuda: que los padres cuiden su propia calma. No ayuda: que vea a los adultos perder el control a cada rato" },
            ],
          },
          {
            consigna: "Sobre cómo cuidar a los niños después de un desastre: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Lo mejor para un niño asustado es que no le digan nada de lo que pasó.", verdad: false, explica: "No ayuda mentirle o callarlo todo: ayuda decirle la verdad con palabras sencillas.", apoyo: "Ayuda: decirle la verdad con palabras sencillas. No ayuda: mentirle o callarlo todo" },
              { texto: "Volver a las rutinas de comer, dormir y estudiar ayuda a los niños.", verdad: true, explica: "Todos los niños necesitan volver poco a poco a sus rutinas.", apoyo: "Todos: necesitan sentirse seguros, cuidados y amados, y volver poco a poco a sus rutinas" },
              { texto: "Si un niño no mejora después de varias semanas, conviene buscar a un profesional de la salud mental para niños.", verdad: true, explica: "Si después de varias semanas no mejora, se ayuda a la familia a buscar a un profesional de la salud mental para niños.", apoyo: "Paso 6, si después de varias semanas no mejora, ayudar a Ana a buscar a un profesional de la salud mental para niños" },
              { texto: "El capellán puede quedarse a solas con un niño en el albergue si los padres están ocupados.", verdad: false, explica: "El capellán nunca se queda a solas con un niño que no es suyo, ni siquiera en un albergue.", apoyo: "El capellán nunca se queda a solas con un niño que no es suyo, ni siquiera en un albergue" },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Ayudar a una familia a cuidar a sus hijos después de un desastre",
            ref: "Marcos 10:14-16",
            situacion: "Sirves como capellán en un albergue después de un tornado. Julio, un padre de familia, se acerca a hablar contigo.",
            escenas: [
              {
                id: "e1",
                narra: "Julio te cuenta que su hija Valeria, de nueve años, tiene pesadillas, le duele el estómago y pregunta si el tornado va a volver.",
                pregunta: "¿Qué le dices primero?",
                opciones: [
                  { texto: "Que esas reacciones son comunes en los niños tras un desastre.", valor: 2, explica: "Primero se escucha al padre y se le dice que esas reacciones son comunes en los niños después de un desastre.", siguiente: "e2" },
                  { texto: "Que su hija exagera, y que pronto se le va a pasar a ella sola.", valor: 0, explica: "Las pesadillas, el miedo de que vuelva a pasar y los dolores de estómago son reacciones comunes de los niños de primaria.", siguiente: "e1b" },
                  { texto: "Que eso no es normal, y que la lleve hoy mismo a un especialista.", valor: 0, explica: "Son reacciones comunes después de un desastre; si después de varias semanas no mejora, se busca a un profesional.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Julio se queda preocupado y te dice que no sabe qué hacer con Valeria por las noches.",
                pregunta: "¿Qué le aconsejas?",
                opciones: [
                  { texto: "Que esté cerca de ella en la noche y le diga que ya están a salvo.", valor: 2, explica: "Se le anima a darle seguridad: estar cerca de ella en la noche y explicarle con palabras sencillas que ahora están a salvo.", siguiente: "e2" },
                  { texto: "Que la deje dormir sola, para que aprenda de una vez a ser valiente.", valor: 0, explica: "Todos los niños necesitan sentirse seguros, cuidados y amados.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Julio te cuenta que Valeria pasa horas viendo en el teléfono los videos del tornado.",
                pregunta: "¿Qué le sugieres?",
                opciones: [
                  { texto: "Que la aleje de esos videos y la deje dibujar o jugar.", valor: 2, explica: "Se aleja al niño de las noticias del desastre, y se le deja dibujar o jugar lo que siente." },
                  { texto: "Que la deje verlos todos, para que entienda bien lo que pasó.", valor: 0, explica: "No ayuda dejarlo frente a las noticias del desastre todo el día." },
                  { texto: "Que le quite el teléfono, sin darle otra cosa que hacer.", valor: 1, explica: "Alejarla de las noticias ayuda; también conviene dejarla dibujar o jugar lo que siente y volver a las rutinas." },
                ],
              },
              {
                id: "e3",
                narra: "Julio te pide que cuides a Valeria a solas en un salón del albergue mientras él llena unos papeles.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le dices que no te quedas a solas con niños, y llaman al equipo.", valor: 2, explica: "El capellán nunca se queda a solas con un niño que no es suyo, ni siquiera en un albergue: trabaja con los padres y con el equipo." },
                  { texto: "Aceptas, porque el padre te dio permiso y solo será un momento corto.", valor: 0, explica: "El capellán nunca se queda a solas con un niño que no es suyo, ni siquiera en un albergue." },
                  { texto: "Aceptas, pero dejas la puerta del salón un poco abierta para que vean.", valor: 0, explica: "Sigue las reglas de protección de menores: nunca se queda a solas con un niño que no es suyo." },
                ],
              },
            ],
          },
          {
            apoyo: "El capellán busca a los más vulnerables, ayuda a los padres a cuidar a sus hijos y nunca se queda a solas con un niño",
            ref: "Isaías 40:11",
            situacion: "Tres semanas después de una inundación, visitas a la familia Ramírez en el albergue. La mamá, Elena, te pide consejo sobre sus dos hijos.",
            escenas: [
              {
                id: "e1",
                narra: "Elena te cuenta que Tomás, de cuatro años, llora más que antes, no se despega de ella y volvió a portarse como cuando era más chico.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que son reacciones comunes en los más pequeños tras un desastre.", valor: 2, explica: "Los más pequeños lloran más, se pegan a sus padres, tienen miedo de separarse o vuelven a conductas de cuando eran más chicos.", siguiente: "e2" },
                  { texto: "Que lo regañe, porque ya está muy grande para portarse de esa manera.", valor: 0, explica: "Son reacciones comunes de los más pequeños; todos necesitan sentirse seguros, cuidados y amados.", siguiente: "e1b" },
                  { texto: "Que lo deje solo un rato cada día, para que se acostumbre a estar sin ella.", valor: 0, explica: "Los más pequeños tienen miedo de separarse: necesitan sentirse seguros, cuidados y amados.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Elena te dice que regañarlo no sirvió: Tomás llora todavía más.",
                pregunta: "¿Qué le aconsejas ahora?",
                opciones: [
                  { texto: "Que le dé seguridad y cariño, y vuelvan poco a poco a sus rutinas.", valor: 2, explica: "Todos necesitan sentirse seguros, cuidados y amados, y volver poco a poco a sus rutinas.", siguiente: "e2" },
                  { texto: "Que lo castigue con más fuerza, hasta que de una vez deje de llorar.", valor: 0, explica: "Todos los niños necesitan sentirse seguros, cuidados y amados.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Elena te cuenta que Sara, de catorce años, casi no habla, pasa el día encerrada y dice que todo fue culpa suya.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que los adolescentes pueden aislarse o sentirse culpables, y que la acompañe.", valor: 2, explica: "Los adolescentes se enojan, se aíslan, se sienten culpables o se arriesgan sin pensar; todos necesitan sentirse seguros, cuidados y amados." },
                  { texto: "Que la deje en paz, porque a esa edad todos los jóvenes son así y no hay nada que hacer.", valor: 0, explica: "Los adolescentes pueden aislarse o sentirse culpables, y también necesitan sentirse seguros, cuidados y amados." },
                  { texto: "Que le diga que no sea dramática y que ayude más en las tareas de la casa.", valor: 0, explica: "Son reacciones comunes de los adolescentes: necesita sentirse segura, cuidada y amada." },
                ],
              },
              {
                id: "e3",
                narra: "Elena te confiesa que está muy nerviosa y que a veces grita delante de sus hijos.",
                pregunta: "¿Qué le aconsejas?",
                opciones: [
                  { texto: "Que cuide su propia calma, porque sus hijos la están mirando.", valor: 2, explica: "Ayuda que los padres cuiden su propia calma; no ayuda que el niño vea a los adultos perder el control a cada rato." },
                  { texto: "Que no se preocupe, porque los niños no se fijan en esas cosas.", valor: 0, explica: "No ayuda que vea a los adultos perder el control a cada rato: los padres cuidan su propia calma." },
                  { texto: "Que salga a desahogarse y te deje a los niños a solas un rato.", valor: 0, explica: "El capellán nunca se queda a solas con un niño que no es suyo; y ayuda que los padres cuiden su propia calma." },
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
            apoyo: "Cada niño reacciona al desastre según su edad, y todos necesitan sentirse seguros, cuidados y amados, y volver a sus rutinas",
            clave: {
              id: "pr-capellania-4-5-a7-1",
              tipo: "corta",
              pregunta: "Según los CDC, ¿cómo pueden reaccionar los niños ante un desastre según su edad, y qué necesitan todos?",
              ideas: [
                { id: "pequenos", peso: 35, texto: "Los más pequeños lloran más, se pegan a sus padres o tienen miedo de separarse.", formas: ["pequen*", "se pegan", "pegad*", "miedo de separarse", "separ*", "lloran mas", "mas chicos"] },
                { id: "mayores", peso: 30, texto: "Los de primaria tienen pesadillas o dolores; los adolescentes se enojan, se aíslan o se sienten culpables.", formas: ["pesadilla*", "dolor* de (estomago|cabeza)", "poner atencion", "adolescent*", "se enojan", "aisl*", "culpabl*", "arriesg*"] },
                { id: "todos", peso: 35, texto: "Todos necesitan sentirse seguros, cuidados y amados, y volver a sus rutinas.", formas: ["segur*", "cuidados", "amados", "rutina*"] },
              ],
              modelo: "Los más pequeños lloran más y se pegan a sus padres; los de primaria tienen pesadillas y dolores de estómago; los adolescentes se enojan o se aíslan. Todos necesitan sentirse seguros, cuidados y amados, y volver a sus rutinas.",
            },
          },
          {
            apoyo: "Los Centros para el Control y la Prevención de Enfermedades (CDC) explican que cada niño reacciona según su edad y lo que ha vivido",
            clave: {
              id: "pr-capellania-4-5-a7-2",
              tipo: "corta",
              pregunta: "Una madre te cuenta que, desde el huracán, su hijo de quince años se enoja por todo y su hija de cinco no se despega de ella. ¿Qué le explicas?",
              ideas: [
                { id: "comunes", peso: 40, texto: "Que son reacciones comunes: cada niño reacciona según su edad y lo que ha vivido.", formas: ["comun*", "normal*", "segun su edad", "su edad", "lo que ha vivido"] },
                { id: "edades", peso: 30, texto: "Que los adolescentes pueden enojarse, y los más pequeños pegarse a sus padres.", formas: ["adolescent*", "pequen*", "se pegan", "pegarse", "separ*"] },
                { id: "todos", peso: 30, texto: "Que los dos necesitan sentirse seguros, cuidados y amados, y volver a sus rutinas.", formas: ["segur*", "cuidados", "amados", "rutina*"] },
              ],
              modelo: "Le explico que son reacciones comunes: cada niño reacciona según su edad y lo que ha vivido. Los adolescentes pueden enojarse y los más pequeños pegarse a sus padres. Los dos necesitan sentirse seguros, cuidados y amados, y volver a sus rutinas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Cuidar al que cuida y preparar a la iglesia
    "capellania-4-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué les pasa a los que ayudan en una emergencia si no se cuidan?", reverso: "Se agotan, se enferman o dejan de servir.", apoyo: "Si no se cuidan, se agotan, se enferman o dejan de servir" },
              { frente: "¿Para qué nos consuela Dios en nuestras tribulaciones?", reverso: "Para que podamos consolar a otros.", apoyo: "Dios nos consuela para que podamos consolar a otros" },
              { frente: "¿Qué hizo Jesús con sus discípulos después de servir?", reverso: "Los llevó aparte a descansar.", apoyo: "Después de servir, Jesús llevó a sus discípulos a descansar" },
              { frente: "¿Qué le advirtió Jetro a Moisés?", reverso: "Que el trabajo era demasiado pesado y no podría hacerlo solo.", apoyo: "Jetro le advirtió a Moisés que no podría hacerlo solo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué ven en poco tiempo los que ayudan en una emergencia?", reverso: "Mucho dolor.", apoyo: "Los que ayudan en una emergencia ven mucho dolor en poco tiempo" },
              { frente: "Según Proverbios 22:3, ¿qué hace el avisado cuando ve el mal?", reverso: "Se esconde: la sabiduría se prepara antes.", apoyo: "Y la sabiduría se prepara antes" },
              { frente: "¿Cuántas horas atiende la Línea de Ayuda para los Afectados por Catástrofes?", reverso: "Las 24 horas.", apoyo: "la Línea de Ayuda para los Afectados por Catástrofes, de SAMHSA, atiende las 24 horas a quien sufre por un desastre" },
              { frente: "¿A qué número llama o escribe en Estados Unidos quien sufre por un desastre?", reverso: "Al 1-800-985-5990; y se marca el 2 para español.", apoyo: "se llama o se envía un mensaje de texto al 1-800-985-5990, y se marca el 2 para español" },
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
            consigna: "¿Es una señal del cansancio del que ayuda o es una manera de cuidarse a tiempo? Lleva cada frase a su grupo.",
            grupos: ["Señal de cansancio", "Cuidarse a tiempo"],
            frases: [
              { texto: "No puede dormir, o duerme y no descansa", grupo: 0 },
              { texto: "Se irrita fácilmente o se siente vacío", grupo: 0 },
              { texto: "Lo que vio vuelve a su mente una y otra vez", grupo: 0 },
              { texto: "Siente que solo él puede ayudar", grupo: 0 },
              { texto: "Trabaja por turnos y descansa", grupo: 1 },
              { texto: "Habla con su supervisor y con un compañero", grupo: 1 },
              { texto: "Vuelve a sus rutinas de sueño, comida y ejercicio", grupo: 1 },
              { texto: "Cuida su vida con Dios y con su familia", grupo: 1 },
            ],
            apoyo: "El que ayuda en los desastres reconoce las señales de su cansancio, trabaja en equipo, descansa y pide ayuda",
            explica: "No poder dormir, irritarse, ver una y otra vez lo que vio o sentir que solo él puede ayudar son señales de cansancio. Trabajar por turnos, hablar con su supervisor, volver a sus rutinas y cuidar su vida con Dios son maneras de cuidarse.",
          },
          {
            consigna: "En el hermano que sirve en el albergue, ¿es una señal de alarma o se está cuidando a tiempo? Lleva cada frase a su grupo.",
            grupos: ["Señal de alarma", "Se cuida a tiempo"],
            frases: [
              { texto: "Desde hace días duerme, pero no descansa", grupo: 0 },
              { texto: "Se enoja con todos por cualquier cosa", grupo: 0 },
              { texto: "Ya no siente compasión por nadie", grupo: 0 },
              { texto: "Ve en su mente lo que vio, una y otra vez", grupo: 0 },
              { texto: "Toma unos días de descanso", grupo: 1 },
              { texto: "Le cuenta a su pastor lo que está viviendo", grupo: 1 },
              { texto: "Lleva a Dios su carga en oración", grupo: 1 },
              { texto: "Busca a un profesional si las señales siguen", grupo: 1 },
            ],
            apoyo: "Paso 1, reconocer las señales: el cansancio y las imágenes que vuelven son una alarma",
            explica: "Dormir sin descansar, enojarse con todos, ya no sentir compasión y ver una y otra vez lo que vio son señales de alarma. Descansar, contárselo a su pastor, orar y buscar a un profesional si las señales siguen es cuidarse a tiempo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre por qué nadie debe servir solo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Jetro vio a Moisés atender solo al pueblo de la mañana a la tarde.", verdad: true, explica: "Y le advirtió: «el trabajo es demasiado pesado para ti; no podrás hacerlo tú solo».", apoyo: "Jetro vio a Moisés atender solo al pueblo de la mañana a la tarde", ref: "Éxodo 18:17-18" },
              { texto: "Jetro le dijo a Moisés que él solo podía hacer todo el trabajo.", verdad: false, explica: "Jetro le advirtió: «el trabajo es demasiado pesado para ti; no podrás hacerlo tú solo».", apoyo: "Jetro le advirtió a Moisés que no podría hacerlo solo", ref: "Éxodo 18:18" },
              { texto: "El que sirve en equipo habla con su supervisor y con un compañero de confianza.", verdad: true, explica: "El que sirve solo se guarda lo que vio; en equipo habla con su supervisor y con un compañero de confianza.", apoyo: "Solo: se guarda lo que vio. En equipo: habla con su supervisor y con un compañero de confianza" },
            ],
          },
          {
            consigna: "Sobre el que sirve solo y el que sirve en equipo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El capellán no necesita ser consolado, porque es él quien consuela a los demás.", verdad: false, explica: "Dios nos consuela para que podamos consolar a otros: el capellán también necesita ser consolado.", apoyo: "El capellán también necesita ser consolado", ref: "2 Corintios 1:3-4" },
              { texto: "El que sirve solo trabaja sin descanso hasta que se agota.", verdad: true, explica: "En cambio, el que sirve en equipo trabaja por turnos y descansa.", apoyo: "Solo: trabaja sin descanso hasta que se agota. En equipo: trabaja por turnos y descansa" },
              { texto: "Servir en equipo significa dejar de orar y de congregarse por falta de tiempo.", verdad: false, explica: "El que sirve solo deja de orar y de congregarse; en equipo, cuida su vida con Dios y con su familia.", apoyo: "Solo: deja de orar y de congregarse. En equipo: cuida su vida con Dios y con su familia" },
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
            caso: "Un capellán voluntario te escribe: Llevo diez días en el albergue sin descansar. No me voy, porque nadie más puede ayudar como yo.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que nadie puede hacerlo solo: que trabaje por turnos y descanse.", bien: true, explica: "Jetro le advirtió a Moisés: no podrás hacerlo tú solo. En equipo se trabaja por turnos y se descansa." },
              { texto: "Que tiene razón, y que Dios le dará fuerzas para seguir sin parar.", explica: "Sentir que solo él puede ayudar es una señal del cansancio del que ayuda; Jesús llevó a sus discípulos a descansar." },
              { texto: "Que se vaya a su casa sin avisar, porque ya hizo bastante.", explica: "Se habla con el supervisor y se toman unos días de descanso, dentro del equipo." },
              { texto: "Que siga, pero que duerma un poco más en el mismo albergue.", explica: "Dormir ayuda, pero sentir que solo él puede ayudar es una señal: nadie debe servir solo." },
            ],
            apoyo: "Ya no siente compasión, o siente que solo él puede ayudar",
            ref: "Éxodo 18:17-18",
            explica: "Sentir que solo él puede ayudar es una señal del cansancio del que ayuda. Como Jetro le advirtió a Moisés, nadie puede hacerlo solo: en equipo se trabaja por turnos y se descansa.",
          },
          {
            caso: "La coordinadora del centro de comida de tu iglesia te dice: Desde el huracán atiendo todo yo, de la mañana a la noche. No quiero molestar a nadie pidiendo ayuda.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que sirva en equipo: como Moisés, no podrá hacerlo ella sola.", bien: true, explica: "Jetro vio a Moisés atender solo al pueblo de la mañana a la tarde, y le advirtió que no podría hacerlo solo." },
              { texto: "Que siga sola, porque así las cosas salen como ella quiere hacerlas.", explica: "El trabajo es demasiado pesado para hacerlo solo: el que sirve solo trabaja sin descanso hasta que se agota." },
              { texto: "Que ore más temprano, para tener fuerzas durante todo el día.", explica: "Orar es bueno, pero nadie debe servir solo: el que sirve en equipo trabaja por turnos y descansa." },
              { texto: "Que cierre el centro de comida hasta que se sienta mucho mejor.", explica: "Lo que hace falta es no servir sola: en equipo se trabaja por turnos y se descansa." },
            ],
            apoyo: "Jetro vio a Moisés atender solo al pueblo de la mañana a la tarde, y le advirtió: «el trabajo es demasiado pesado para ti; no podrás hacerlo tú solo»",
            ref: "Éxodo 18:17-18",
            explica: "Jetro le advirtió a Moisés que el trabajo era demasiado pesado para hacerlo solo. El que sirve en equipo trabaja por turnos, descansa y habla con su supervisor y con un compañero de confianza.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 0,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Reconocer el cansancio del que ayuda en los desastres, y cuidarse a tiempo",
            ref: "Marcos 6:31",
            titulo: "Patricia después de las inundaciones",
            relato: [
              "Patricia sirve como capellana voluntaria en un centro de ayuda a las familias desde las inundaciones, hace tres semanas.",
              "Últimamente duerme poco, se irrita con todos por cualquier cosa y ya no siente compasión cuando escucha a las familias.",
              "Una noche te dice: Estoy vacía por dentro, pero si me voy, ¿quién va a ayudar?",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué ves en lo que te cuenta Patricia?",
                opciones: [
                  { texto: "Señales del cansancio del que ayuda: son una alarma.", bien: true, explica: "No poder dormir, irritarse, sentirse vacía y ya no sentir compasión son señales del cansancio del que ayuda." },
                  { texto: "Que le falta fe, y que debe orar más para seguir sirviendo.", explica: "Son señales del cansancio del que ayuda: no poder dormir, irritarse, sentirse vacío y ya no sentir compasión." },
                  { texto: "Que así se siente todo el que sirve, y que ya se le pasará.", explica: "No se espera a que pase: las señales son una alarma, y el que ayuda se cuida a tiempo." },
                ],
                apoyo: "Se irrita fácilmente, o se siente vacío por dentro",
                explica: "No poder dormir, irritarse, sentirse vacío por dentro y ya no sentir compasión son señales del cansancio del que ayuda: hay que cuidarse a tiempo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le aconsejas hacer primero?",
                opciones: [
                  { texto: "Hablar con su supervisor y tomar unos días de descanso.", bien: true, explica: "Después de reconocer las señales, se habla con el supervisor y se toman unos días de descanso." },
                  { texto: "Trabajar más horas, para no pensar en lo que siente.", explica: "El que sirve solo trabaja sin descanso hasta que se agota; en equipo trabaja por turnos y descansa." },
                  { texto: "Esperar a que termine la emergencia para pensar en descansar.", explica: "El cansancio se cuida a tiempo: se habla con el supervisor y se toman unos días de descanso." },
                ],
                apoyo: "Paso 2, hablar con su supervisor y tomar unos días de descanso",
                explica: "Lo primero, después de reconocer las señales, es hablar con su supervisor y tomar unos días de descanso, como Jesús llevó a sus discípulos a descansar.",
              },
              {
                tipo: "situacion",
                pregunta: "Patricia no quiere contarle a nadie lo que vivió en el centro de ayuda. ¿Qué le dices?",
                opciones: [
                  { texto: "Que le cuente a un compañero de confianza o a su pastor.", bien: true, explica: "El que sirve en equipo habla con su supervisor y con un compañero de confianza; también puede contárselo a su pastor." },
                  { texto: "Que se lo guarde, para no cargar a otros con su dolor.", explica: "El que sirve solo se guarda lo que vio; en equipo habla con su supervisor y con un compañero de confianza." },
                  { texto: "Que lo publique en las redes, para desahogarse con todos.", explica: "Lo que está viviendo se lo cuenta a un compañero de confianza o a su pastor." },
                ],
                apoyo: "Paso 3, contarle a un compañero de confianza o a su pastor lo que está viviendo",
                explica: "El que sirve en equipo no se guarda lo que vio: se lo cuenta a un compañero de confianza o a su pastor.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, si las señales siguen, buscar a un profesional de la salud mental, y volver a servir cuando esté listo",
                clave: {
                  id: "pr-capellania-4-6-a5-1",
                  tipo: "corta",
                  pregunta: "Si después del descanso las señales de Patricia siguen, ¿qué le aconsejas, y a qué línea puede llamar en los Estados Unidos?",
                  ideas: [
                    { id: "profesional", peso: 50, texto: "Que busque a un profesional de la salud mental y vuelva a servir cuando esté lista.", formas: ["profesional*", "salud mental", "psicolog*", "consejer*", "terapeut*"] },
                    { id: "linea", peso: 50, texto: "Que puede llamar o escribir al 1-800-985-5990, la línea de SAMHSA, que atiende las 24 horas.", formas: ["800 985 5990", "985 5990", "samhsa", "afectados por catastrofes"] },
                  ],
                  modelo: "Le aconsejo que busque a un profesional de la salud mental y que vuelva a servir cuando esté lista. También puede llamar o enviar un mensaje de texto al 1-800-985-5990, la línea de SAMHSA, que atiende las 24 horas.",
                },
              },
            ],
          },
          {
            apoyo: "El que ayuda en los desastres reconoce las señales de su cansancio, trabaja en equipo, descansa y pide ayuda",
            ref: "2 Corintios 1:3-4",
            titulo: "Óscar después del incendio forestal",
            relato: [
              "Óscar es capellán voluntario de los bomberos. Desde el incendio forestal de hace un mes, ha acompañado a muchas familias que perdieron todo.",
              "Ahora no puede dormir, las imágenes de lo que vio vuelven a su mente una y otra vez, y dejó de ir a los cultos de su iglesia.",
              "Su esposa te llama preocupada y te pide que hables con él.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices a Óscar sobre lo que le pasa?",
                opciones: [
                  { texto: "Que son señales del cansancio del que ayuda: una alarma.", bien: true, explica: "No poder dormir y que las imágenes de lo que vio vuelvan una y otra vez son señales del cansancio del que ayuda." },
                  { texto: "Que eso le pasa por no tener suficiente fe en Dios ni orar.", explica: "No es falta de fe: son señales del cansancio del que ayuda, y hay que cuidarse a tiempo." },
                  { texto: "Que no se preocupe: es normal y se le pasará sin hacer nada.", explica: "Las señales son una alarma: el que ayuda se cuida a tiempo." },
                ],
                apoyo: "Las imágenes de lo que vio vuelven a su mente una y otra vez",
                explica: "Que las imágenes de lo que vio vuelvan una y otra vez es una de las señales del cansancio del que ayuda.",
              },
              {
                tipo: "situacion",
                pregunta: "Óscar dejó de orar y de congregarse. ¿Qué le aconsejas?",
                opciones: [
                  { texto: "Que cuide su vida con Dios y con su familia.", bien: true, explica: "El que sirve en equipo cuida su vida con Dios y con su familia." },
                  { texto: "Que espere a sentirse mejor para volver a la iglesia.", explica: "El que sirve solo deja de orar y de congregarse; en equipo cuida su vida con Dios y con su familia." },
                  { texto: "Que se dedique solo a servir, porque eso también es orar.", explica: "El que sirve solo deja de orar y de congregarse: hay que cuidar la vida con Dios." },
                ],
                apoyo: "Solo: deja de orar y de congregarse. En equipo: cuida su vida con Dios y con su familia",
                explica: "Dejar de orar y de congregarse es lo que le pasa al que sirve solo; el que sirve en equipo cuida su vida con Dios y con su familia.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué otra cosa le ayudará a recuperarse?",
                opciones: [
                  { texto: "Volver a sus rutinas de sueño, comida y ejercicio.", bien: true, explica: "Ayuda volver a sus rutinas de sueño, comida y ejercicio, y pasar tiempo con su familia." },
                  { texto: "Pasar más horas en el centro de ayuda, para distraerse.", explica: "Lo que ayuda es descansar y volver a sus rutinas de sueño, comida y ejercicio." },
                  { texto: "Ver otra vez los videos del incendio, para superarlo.", explica: "Lo que ayuda es volver a sus rutinas de sueño, comida y ejercicio, y pasar tiempo con su familia." },
                ],
                apoyo: "Paso 4, volver a sus rutinas de sueño, comida y ejercicio, y pasar tiempo con su familia",
                explica: "El que ayuda se recupera volviendo a sus rutinas de sueño, comida y ejercicio, y pasando tiempo con su familia.",
              },
              {
                tipo: "explica",
                apoyo: "En los Estados Unidos, la Línea de Ayuda para los Afectados por Catástrofes, de SAMHSA, atiende las 24 horas a quien sufre por un desastre, también a los rescatistas y a los que ayudan",
                clave: {
                  id: "pr-capellania-4-6-a5-2",
                  tipo: "corta",
                  pregunta: "Óscar te pregunta si la línea de ayuda de los desastres es solo para las familias que lo perdieron todo. ¿Qué le dices?",
                  ideas: [
                    { id: "ayudan", peso: 50, texto: "Que la línea de SAMHSA atiende las 24 horas también a los rescatistas y a los que ayudan.", formas: ["rescatistas", "los que ayudan", "el que ayuda", "tambien a ti", "a ti tambien", "tambien (es|a) para", "24 horas", "veinticuatro horas"] },
                    { id: "numero", peso: 50, texto: "Que se llama o se envía un mensaje de texto al 1-800-985-5990, y se marca el 2 para español.", formas: ["800 985 5990", "985 5990", "marc* el 2", "el 2 para", "2 para espanol", "dos para espanol"] },
                  ],
                  modelo: "Le digo que no: la Línea de Ayuda para los Afectados por Catástrofes, de SAMHSA, atiende las 24 horas también a los rescatistas y a los que ayudan. Se llama o se envía un mensaje de texto al 1-800-985-5990, y se marca el 2 para español.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Y una iglesia que se prepara antes puede ayudar mucho mejor cuando llega el desastre",
            ref: "Proverbios 22:3",
            situacion: "Tu pastor te pide preparar a la iglesia para servir cuando llegue un desastre a la ciudad. Hoy no hay ninguna emergencia.",
            escenas: [
              {
                id: "e1",
                narra: "En la primera reunión, un diácono dice: ¿Para qué prepararnos ahora, si no pasa nada?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que el avisado ve el mal y se prepara antes de que llegue.", valor: 2, explica: "La sabiduría se prepara antes: «El avisado ve el mal y se esconde; Mas los simples pasan y reciben el daño».", siguiente: "e2" },
                  { texto: "Que tiene razón: cuando llegue el desastre, ya verán qué hacer.", valor: 0, explica: "Los simples pasan y reciben el daño: una iglesia que se prepara antes puede ayudar mucho mejor cuando llega el desastre.", siguiente: "e1b" },
                  { texto: "Que se prepararán, pero solo si el pronóstico anuncia un huracán.", valor: 1, explica: "Prepararse está bien, pero la iglesia se prepara antes, no a última hora.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Meses después, una tormenta deja sin luz al barrio, y la iglesia no sabe cómo ayudar.",
                pregunta: "¿Qué propones ahora?",
                opciones: [
                  { texto: "Hacer ya un plan de emergencia para el templo y las familias.", valor: 2, explica: "Antes del próximo desastre, la iglesia hace un plan de emergencia para el templo y para las familias.", siguiente: "e2" },
                  { texto: "Esperar a la próxima tormenta, a ver si esta vez todo sale mejor.", valor: 0, explica: "El avisado ve el mal y se esconde; los simples pasan y reciben el daño.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una hermana pregunta cuánta agua debe guardar cada familia en su casa para una emergencia.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Agua para al menos tres días, un galón por persona por día.", valor: 2, explica: "Así lo recomienda la guía Listo del gobierno: agua para al menos tres días, un galón por persona por día." },
                  { texto: "Un galón de agua para toda la familia y para toda la semana.", valor: 0, explica: "La guía Listo recomienda agua para al menos tres días, un galón por persona por día." },
                  { texto: "Agua para un día; lo demás lo traerá el gobierno enseguida.", valor: 0, explica: "La guía Listo recomienda guardar agua para al menos tres días, un galón por persona por día." },
                ],
              },
              {
                id: "e3",
                narra: "La iglesia quiere servir en el próximo desastre.",
                pregunta: "¿Qué hace antes de que llegue?",
                opciones: [
                  { texto: "Se une a una organización de ayuda y capacita a sus voluntarios.", valor: 2, explica: "Antes: unirse a una organización de ayuda en los desastres y capacitar a sus voluntarios." },
                  { texto: "Espera al desastre y manda a cada hermano por su cuenta a ayudar.", valor: 0, explica: "Nadie va por su cuenta a la zona de un desastre: la iglesia se une antes a una organización de ayuda." },
                  { texto: "Prepara el templo como albergue, sin hablar con nadie más.", valor: 1, explica: "Prepararse ayuda, pero la iglesia se une antes a una organización de ayuda y sirve cuando se lo piden." },
                ],
              },
            ],
          },
          {
            apoyo: "La iglesia se prepara antes, sirve durante el desastre cuando se lo piden y acompaña a las familias en la larga recuperación",
            ref: "2 Corintios 1:3-4",
            situacion: "Un huracán acaba de pasar por tu ciudad. Tu iglesia ya se había unido a una organización de ayuda en los desastres, y tú coordinas a sus voluntarios.",
            escenas: [
              {
                id: "e1",
                narra: "Varios hermanos quieren abrir hoy mismo el templo como albergue, sin esperar a nadie.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Abrirlo cuando lo pidan las autoridades o la organización.", valor: 2, explica: "Durante el desastre, la iglesia sirve cuando lo pidan las autoridades o la organización.", siguiente: "e2" },
                  { texto: "Abrirlo ya, porque la gente no puede esperar a los permisos.", valor: 0, explica: "Durante el desastre, la iglesia sirve cuando lo pidan las autoridades o la organización.", siguiente: "e1b" },
                  { texto: "Preguntar a la organización, pero abrirlo antes de su respuesta.", valor: 1, explica: "Preguntar está bien, pero la iglesia sirve cuando lo pidan las autoridades o la organización.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al otro día, la organización les pide que el templo sea centro de comida, y no albergue.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Sirven como centro de comida, como pidió la organización.", valor: 2, explica: "La iglesia sirve cuando lo pidan las autoridades o la organización, por ejemplo como albergue o como centro de comida.", siguiente: "e2" },
                  { texto: "Siguen como albergue, porque eso ya lo habían decidido ellos.", valor: 0, explica: "La iglesia sirve como lo pidan las autoridades o la organización.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Pasaron tres semanas. Las noticias ya no hablan del huracán, y algunos hermanos quieren volver a la rutina de siempre.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Seguir acompañando a las familias durante meses.", valor: 2, explica: "Después: acompañar a las familias durante meses, porque la recuperación tarda." },
                  { texto: "Dar por terminado el servicio, porque lo peor ya pasó.", valor: 0, explica: "La recuperación tarda: la iglesia acompaña a las familias durante meses." },
                  { texto: "Visitar a las familias una última vez para despedirse.", valor: 1, explica: "La visita es buena, pero la iglesia acompaña a las familias durante meses, porque la recuperación tarda." },
                ],
              },
              {
                id: "e3",
                narra: "Ya pasó lo peor, y el pastor pregunta qué harán antes del próximo huracán.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Revisar el plan de emergencia y capacitar más voluntarios.", valor: 2, explica: "El avisado ve el mal y se prepara: antes del próximo desastre, la iglesia tiene su plan y capacita a sus voluntarios." },
                  { texto: "Nada más: un huracán así no va a volver a pasar muy pronto.", valor: 0, explica: "«El avisado ve el mal y se esconde; Mas los simples pasan y reciben el daño»: la iglesia se prepara antes." },
                  { texto: "Guardar en el templo el agua que sobró, sin hacer otro plan.", valor: 1, explica: "Guardar agua ayuda, pero la iglesia también hace un plan de emergencia y capacita a sus voluntarios." },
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
            apoyo: "La iglesia se prepara antes, sirve durante el desastre cuando se lo piden y acompaña a las familias en la larga recuperación",
            ref: "Proverbios 22:3",
            clave: {
              id: "pr-capellania-4-6-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se prepara la iglesia para servir antes, durante y después de un desastre?",
              ideas: [
                { id: "antes", peso: 40, texto: "Antes: hace un plan de emergencia, anima a guardar agua y se une a una organización de ayuda.", formas: ["plan de emergencia", "un plan", "guard* agua", "organizacion*", "capacit*"] },
                { id: "durante", peso: 30, texto: "Durante: sirve cuando lo pidan las autoridades o la organización, como albergue o centro de comida.", formas: ["cuando (lo|se lo|le) (pidan|piden)", "autoridades", "albergue", "centro de comida"] },
                { id: "despues", peso: 30, texto: "Después: acompaña a las familias durante meses, porque la recuperación tarda.", formas: ["durante meses", "por meses", "meses", "recuperacion"] },
              ],
              modelo: "Antes, la iglesia hace un plan de emergencia, anima a cada casa a guardar agua y se une a una organización de ayuda. Durante el desastre, sirve cuando lo pidan las autoridades, por ejemplo como albergue. Después, acompaña a las familias durante meses.",
            },
          },
          {
            apoyo: "como recomienda la guía Listo del gobierno",
            ref: "Proverbios 22:3",
            clave: {
              id: "pr-capellania-4-6-a7-2",
              tipo: "corta",
              pregunta: "Tu iglesia quiere estar lista para el próximo huracán. ¿Qué harán antes de que llegue, y cuánta agua recomienda guardar la guía Listo?",
              ideas: [
                { id: "plan", peso: 40, texto: "Hacer un plan de emergencia para el templo y para las familias, y unirse a una organización de ayuda.", formas: ["plan de emergencia", "un plan", "organizacion*", "capacit*"] },
                { id: "dias", peso: 30, texto: "Guardar agua para al menos tres días.", formas: ["tres dias", "3 dias"] },
                { id: "galon", peso: 30, texto: "Un galón por persona por día.", formas: ["galon por persona", "un galon", "1 galon", "galon (diario|cada)"] },
              ],
              modelo: "Antes del huracán haremos un plan de emergencia para el templo y para las familias, y nos uniremos a una organización de ayuda. La guía Listo recomienda guardar agua para al menos tres días, un galón por persona por día.",
            },
          },
        ],
      },
    ],
  },
};
