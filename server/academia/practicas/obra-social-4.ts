/**
 * Las prácticas de la materia `obra-social-4` (especialidad Obra social y misericordia): Ayuda humanitaria y desastres.
 * Hechas solo con lo que dice cada lección (server/academia/contenido/obra-social-4.ts), con la guía de
 * docs/academia-practicas.md.
 *
 * Las situaciones son de quien organiza la ayuda de la iglesia ante un desastre o una crisis humanitaria (el que coordina
 * la ayuda, el albergue, el reparto, el fondo o la bienvenida). En la seguridad, en coordinarse con las autoridades y las
 * organizaciones, en la dignidad de quien recibe y en las donaciones, las opciones buenas son las de la lección: no viajar
 * al lugar por cuenta propia mientras dura el rescate e inscribir a los voluntarios con una organización que coordina;
 * dar según la necesidad, primero a los más vulnerables, sin preguntar la religión ni los papeles y sin condicionar la
 * ayuda a la fe ni usarla para la política; al menos 15 litros de agua por persona y por día (un mínimo, nunca un máximo),
 * voluntarios identificados, nunca un adulto a solas con un niño, nada de fotos sin permiso, y ante la sospecha de abuso
 * de un menor, en Texas, toda persona lo reporta de inmediato y los profesionales a más tardar en 24 horas, a la línea
 * 1-800-252-5400 o al 911 si hay peligro; dinero a organizaciones reconocidas y solo los artículos que piden (FEMA); un
 * fondo con criterios según la necesidad, registros y un equipo, sin señalar la ofrenda para una persona en particular
 * (Publicación 3833 del IRS); y para los trámites de inmigración, solo un abogado o un representante acreditado, nunca un
 * notario (la iglesia orienta, pero no da consejos legales). Lo legal es una guía general, no un consejo legal. Sin
 * detalles crudos de ningún desastre. No repite las actividades de Emergencias y desastres (capellania-4): sigue su estilo
 * con las situaciones propias de quien organiza la ayuda de la iglesia.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_OBRA_SOCIAL_4: PracticasMateria = {
  materia: "obra-social-4",
  mision: {
    titulo: "Con orden y con misericordia en el desastre",
    intro:
      "Un huracán golpeó la costa, y tu pastor te pidió coordinar la respuesta de la iglesia. En los meses que vienen te tocará todo: animar a los hermanos con las misericordias de Dios y servir con orden en cada etapa, repartir la ayuda sin acepción de personas, abrir el salón como albergue con dignidad y protección, recoger y enviar una ofrenda con sabiduría, sumarte a la coordinación de la ciudad y a la larga recuperación, y preparar a la iglesia mientras recibes a las familias que llegan huyendo. Repasa las seis lecciones para tener listo cada paso.",
    cierre:
      "Ya sabes responder a un desastre como enseñan las lecciones: confiar en las misericordias de Dios, que nunca decaen, y servir con orden en cada etapa; ayudar a todos según su necesidad, sin acepción de personas; honrar y proteger a cada persona; dar con generosidad y con sabiduría; sumarte a los demás y quedarte en la recuperación; y prepararte antes, recibiendo al que llega como a un prójimo. Como la iglesia de Antioquía, cada uno según lo que tiene.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Dios en medio del desastre
    "obra-social-4-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según el profeta, ¿por qué el pueblo no fue consumido en la ruina de Jerusalén?", reverso: "Por la misericordia de Jehová: sus misericordias nunca decayeron.", apoyo: "En medio de la ruina de Jerusalén, el profeta escribió" },
              { frente: "¿Qué desastres nombra la lección que golpean a ricos y a pobres?", reverso: "Huracanes, inundaciones, incendios, sequías y hambres.", apoyo: "Huracanes, inundaciones, incendios, sequías y hambres: los desastres golpean a ricos y a pobres" },
              { frente: "¿Promete Dios que no habrá aguas en la vida de su pueblo?", reverso: "No: promete que no estaremos solos en ellas.", apoyo: "No promete que no habrá aguas, sino que no estaremos solos en ellas" },
              { frente: "Después de un desastre, ¿quiénes son los que más tardan en levantarse?", reverso: "Los más pobres.", apoyo: "los más pobres son los que más tardan en levantarse" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué no promete la Biblia sobre los desastres?", reverso: "Que no vendrán; sí promete que Dios estará con su pueblo en medio de ellos.", apoyo: "La Biblia no promete que no vendrán, pero sí que Dios estará con su pueblo en medio de ellos" },
              { frente: "¿Qué anunció Agabo?", reverso: "Una gran hambre.", apoyo: "Cuando Agabo anunció una gran hambre" },
              { frente: "¿Cómo dieron los discípulos de Antioquía para los hermanos de Judea?", reverso: "Cada uno conforme a lo que tenía.", apoyo: "cada uno conforme a lo que tenía, determinaron enviar socorro a los hermanos que habitaban en Judea" },
              { frente: "En un desastre, ¿qué necesita el amor?", reverso: "Orden.", apoyo: "En un desastre, el amor necesita orden" },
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
            consigna: "En medio de la ruina de Jerusalén, ¿qué es lo que nunca decayó? Toca las palabras que lo dicen.",
            texto: "Por la misericordia de Jehová no hemos sido consumidos, porque nunca decayeron [[sus misericordias]]",
            apoyo: "Aun en el desastre, la fidelidad de Dios sigue en pie",
            ref: "Lamentaciones 3:22",
            explica: "El profeta escribió que por la misericordia de Jehová no fueron consumidos, porque nunca decayeron sus misericordias. Aun en el desastre, la fidelidad de Dios sigue en pie.",
          },
          {
            consigna: "Dios no promete que no habrá aguas. ¿Qué promete que no harán los ríos? Toca las palabras que lo dicen.",
            texto: "Cuando pases por las aguas, yo estaré contigo; y si por los ríos, [[no te anegarán]]",
            apoyo: "No promete que no habrá aguas, sino que no estaremos solos en ellas",
            ref: "Isaías 43:2",
            explica: "Dios promete estar con su pueblo en las aguas, y que los ríos no lo anegarán. No promete que no habrá aguas, sino que no estaremos solos en ellas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "¿Qué hace la iglesia en cada etapa de un desastre? Ordena los hechos en el tiempo, de la primera etapa a la última.",
            eventos: [
              { texto: "Prepara el plan, la lista de los más vulnerables y lo necesario guardado", fecha: "Antes" },
              { texto: "Ora, avisa a los suyos y se pone a disposición, sin estorbar el rescate", fecha: "Las primeras horas" },
              { texto: "Lleva alivio: refugio, agua, comida, ropa y compañía", fecha: "Los primeros días" },
              { texto: "Limpia las casas con seguridad y repone lo básico", fecha: "Las semanas después" },
              { texto: "Acompaña la recuperación junto al grupo de recuperación a largo plazo", fecha: "Los meses siguientes" },
              { texto: "Evalúa, da gracias y se prepara mejor para el próximo desastre", fecha: "Después" },
            ],
            apoyo: "Un desastre tiene etapas, la preparación, el rescate, el alivio y la recuperación",
            explica: "Antes, la iglesia se prepara; en las primeras horas, el rescate es de los profesionales y la iglesia ora y se pone a disposición; en los primeros días lleva alivio; en las semanas después limpia y repone lo básico; en los meses siguientes acompaña la recuperación; y después evalúa y se prepara mejor.",
          },
          {
            consigna: "Un huracán golpea tu ciudad. ¿Cuándo pasa cada cosa? Ordena los hechos en el tiempo, de la primera etapa a la última.",
            eventos: [
              { texto: "La iglesia hace un plan y guarda lo necesario", fecha: "Antes" },
              { texto: "Los bomberos, la policía y los equipos de emergencia hacen el rescate", fecha: "Las primeras horas" },
              { texto: "Las familias reciben refugio, agua, comida, ropa y compañía", fecha: "Los primeros días" },
              { texto: "Los hermanos limpian casas y acompañan a las familias", fecha: "Las semanas siguientes" },
              { texto: "Se reconstruye y se prepara mejor, con otras organizaciones", fecha: "Los meses siguientes" },
            ],
            apoyo: "Las primeras horas: el rescate lo hacen los bomberos, la policía y los equipos de emergencia",
            explica: "Antes se hace el plan; en las primeras horas, el rescate lo hacen los bomberos, la policía y los equipos de emergencia; en los primeros días viene el alivio; en las semanas siguientes se limpia y se acompaña; y en los meses siguientes se reconstruye con otras organizaciones.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre lo que hace la iglesia en cada etapa de un desastre: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En las primeras horas, el rescate lo hacen los bomberos, la policía y los equipos de emergencia.", verdad: true, explica: "Así es: en las primeras horas, el rescate es de los profesionales, y la iglesia ora y se pone a disposición.", apoyo: "Las primeras horas: el rescate lo hacen los bomberos, la policía y los equipos de emergencia" },
              { texto: "La recuperación termina en la primera semana, cuando pasa la noticia.", verdad: false, explica: "La recuperación dura meses y años: reconstruir y prepararse mejor, con otras organizaciones. La iglesia no abandona a las familias cuando pasa la noticia.", apoyo: "Los meses y los años siguientes: la recuperación, reconstruir y prepararse mejor, con otras organizaciones" },
              { texto: "En todas las etapas, la iglesia no culpa a las víctimas y llora con los que lloran.", verdad: true, explica: "En todas las etapas: no culpar a las víctimas, llorar con los que lloran y servir con orden.", apoyo: "En todas: no culpar a las víctimas, llorar con los que lloran (Romanos 12:15) y servir con orden", ref: "Romanos 12:15" },
            ],
          },
          {
            consigna: "Sobre las etapas de un desastre: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En los primeros días, el alivio es refugio, agua, comida, ropa y compañía.", verdad: true, explica: "Los primeros días son los del alivio: refugio, agua, comida, ropa y compañía, por medio de las organizaciones que coordinan.", apoyo: "Los primeros días: el alivio, con refugio, agua, comida, ropa y compañía" },
              { texto: "La preparación de la iglesia empieza cuando el desastre ya llegó.", verdad: false, explica: "La preparación es antes: con un plan, una lista de las personas más vulnerables y lo necesario guardado.", apoyo: "Antes: la preparación, con un plan, una lista de las personas más vulnerables y lo necesario guardado" },
              { texto: "En las primeras horas, la iglesia manda a sus hermanos a rescatar a las personas.", verdad: false, explica: "El rescate lo hacen los bomberos, la policía y los equipos de emergencia; la iglesia ora y se pone a disposición.", apoyo: "la iglesia ora y se pone a disposición" },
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
            consigna: "¿Es responder por impulso o responder con orden? Lleva cada frase a su grupo.",
            grupos: ["Responder por impulso", "Responder con orden"],
            frases: [
              { texto: "Todos corren al lugar el primer día y estorban el rescate", grupo: 0 },
              { texto: "Se ayuda mucho la primera semana y luego nadie vuelve", grupo: 0 },
              { texto: "Se manda lo que sobra en las casas", grupo: 0 },
              { texto: "La iglesia se pone a disposición de las organizaciones que coordinan", grupo: 1 },
              { texto: "Se acompaña también en los meses de la recuperación", grupo: 1 },
              { texto: "Se da lo que de verdad se necesita, sobre todo dinero", grupo: 1 },
            ],
            apoyo: "Comparación: responder por impulso y responder con orden",
            explica: "Por impulso, todos corren al lugar el primer día, se ayuda solo la primera semana y se manda lo que sobra. Con orden, la iglesia se pone a disposición de las organizaciones que coordinan, acompaña en la recuperación y da lo que de verdad se necesita.",
          },
          {
            consigna: "¿Es responder con orden, como Antioquía, o responder por impulso? Lleva cada frase a su grupo.",
            grupos: ["Con orden, como Antioquía", "Por impulso"],
            frases: [
              { texto: "Llamar al pastor de la iglesia hermana para saber qué necesitan", grupo: 0 },
              { texto: "Recoger una ofrenda especial, cada uno según lo que tiene", grupo: 0 },
              { texto: "Inscribir a los voluntarios con una organización que coordina", grupo: 0 },
              { texto: "Seguir en contacto cuando empiece la reconstrucción", grupo: 0 },
              { texto: "Viajar al lugar por cuenta propia mientras dura el rescate", grupo: 1 },
              { texto: "Llenar un camión con lo que sobra en las casas", grupo: 1 },
              { texto: "Ayudar la primera semana y no volver nunca más", grupo: 1 },
            ],
            apoyo: "Paso 3, recoger una ofrenda especial, cada uno según lo que tiene, como la iglesia de Antioquía",
            ref: "Hechos 11:29",
            explica: "Como la iglesia de Antioquía, que se preparó y ayudó, se pregunta qué se necesita, cada uno da según lo que tiene, se inscribe a los voluntarios con una organización y se sigue en contacto. Por impulso, se viaja por cuenta propia, se manda lo que sobra y no se vuelve.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "En un desastre, el amor necesita orden",
            ref: "Hechos 11:29",
            situacion: "Coordinas la ayuda de tu iglesia. Una inundación destruyó cientos de casas en una ciudad a tres horas de distancia, donde hay una iglesia hermana.",
            escenas: [
              {
                id: "e1",
                narra: "El domingo, los hermanos quieren ayudar enseguida y te preguntan qué hacer primero.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Orar por la ciudad y llamar al pastor de la iglesia hermana.", valor: 2, explica: "Es el primer paso: orar por la ciudad y llamar al pastor para saber cómo están y qué necesitan. Antes de mover a la iglesia, se pregunta qué se necesita y quién coordina.", siguiente: "e2" },
                  { texto: "Juntar ropa y cobijas en las casas y salir mañana muy temprano.", valor: 0, explica: "Por impulso se manda lo que sobra en las casas y se corre al lugar; con orden, primero se pregunta qué se necesita y quién coordina.", siguiente: "e1b" },
                  { texto: "Orar por la ciudad y esperar a ver qué dicen las noticias del lugar.", valor: 1, explica: "Orar está muy bien, pero también se llama al pastor de la iglesia hermana para saber cómo están y qué necesitan.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Un hermano ya llenó su camioneta con bolsas de ropa usada y quiere salir hoy mismo.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que espere: primero hay que saber qué necesitan y quién coordina.", valor: 2, explica: "En un desastre, el amor necesita orden: antes de moverse, se pregunta qué se necesita y quién coordina. Y no se viaja al lugar por cuenta propia mientras dura el rescate.", siguiente: "e2" },
                  { texto: "Que vaya, y que al llegar busque a alguien que le reciba las bolsas.", valor: 0, explica: "Viajar por cuenta propia mientras dura el rescate estorba, y por impulso se manda lo que sobra en las casas.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya juntaron una ofrenda especial para la iglesia hermana.",
                pregunta: "¿Cómo la envían?",
                opciones: [
                  { texto: "A la iglesia hermana o a una organización reconocida, con cuentas claras.", valor: 2, explica: "Paso 4: enviar el dinero a la iglesia hermana o a una organización reconocida que trabaja en el lugar, con cuentas claras." },
                  { texto: "En efectivo, con el primer hermano que pueda viajar allá, sin pedir recibo.", valor: 0, explica: "El dinero se envía a la iglesia hermana o a una organización reconocida que trabaja en el lugar, con cuentas claras." },
                  { texto: "A la primera persona que la pida en las redes, para que llegue más rápido.", valor: 0, explica: "Con orden, se da por medio de la iglesia hermana o de una organización reconocida que trabaja en el lugar, con cuentas claras." },
                ],
              },
              {
                id: "e3",
                narra: "Pasan cuatro meses. La inundación ya no sale en las noticias, y empieza la reconstrucción.",
                pregunta: "¿Qué hace tu iglesia?",
                opciones: [
                  { texto: "Sigue en contacto con la iglesia hermana mientras reconstruyen.", valor: 2, explica: "Paso 6: seguir en contacto en los meses siguientes, cuando empiece la reconstrucción. La recuperación dura meses, cuando ya nadie habla del desastre." },
                  { texto: "Da por terminada la ayuda, porque la ofrenda ya se envió hace meses.", valor: 0, explica: "Por impulso, se ayuda mucho la primera semana y luego nadie vuelve; con orden, se acompaña también en los meses de la recuperación." },
                  { texto: "Les escribe de vez en cuando, pero ya no pregunta qué necesitan.", valor: 1, explica: "Escribirles está bien, pero con orden se sigue en contacto y se acompaña en la reconstrucción, preguntando qué se necesita." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 3, recoger una ofrenda especial, cada uno según lo que tiene, como la iglesia de Antioquía",
            ref: "Hechos 11:28-29",
            situacion: "Coordinas la ayuda de tu iglesia. Un incendio destruyó un barrio entero en otra ciudad, donde hay una iglesia hermana. Los bomberos todavía trabajan.",
            escenas: [
              {
                id: "e1",
                narra: "Unos jóvenes de la iglesia quieren salir esta noche a ayudar en lo que puedan.",
                pregunta: "¿Qué les dices?",
                opciones: [
                  { texto: "Que se inscriban con una organización y vayan cuando ella los llame.", valor: 2, explica: "Paso 5: inscribir a los voluntarios con una organización que coordina, para ir cuando ella los llame. Mientras dura el rescate, nadie viaja al lugar por cuenta propia.", siguiente: "e2" },
                  { texto: "Que vayan esta misma noche, porque allá la gente necesita muchas manos.", valor: 0, explica: "Por impulso, todos corren al lugar el primer día y estorban el rescate.", siguiente: "e1b" },
                  { texto: "Que vayan, pero que se queden lejos del fuego y no se metan en nada.", valor: 0, explica: "No se viaja al lugar por cuenta propia mientras dura el rescate: los voluntarios se inscriben con una organización que coordina.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Los jóvenes insisten: Si esperamos a que nos llamen, vamos a llegar tarde.",
                pregunta: "¿Qué les respondes?",
                opciones: [
                  { texto: "Que si todos corren al lugar el primer día, estorban el rescate.", valor: 2, explica: "Es lo que pasa cuando se responde por impulso: todos corren al lugar el primer día y estorban el rescate. Con orden, la iglesia se pone a disposición de las organizaciones que coordinan.", siguiente: "e2" },
                  { texto: "Que vayan, y que tú los alcanzas mañana con más hermanos de la iglesia.", valor: 0, explica: "Viajar por cuenta propia mientras dura el rescate estorba; se va cuando la organización que coordina los llame.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El pastor de la iglesia hermana cuenta que muchas familias lo perdieron todo. En tu iglesia, algunos hermanos tienen muy poco dinero.",
                pregunta: "¿Cómo organizas la ofrenda?",
                opciones: [
                  { texto: "Que cada uno dé según lo que tiene, como en Antioquía.", valor: 2, explica: "Los discípulos de Antioquía, cada uno conforme a lo que tenía, determinaron enviar socorro a los hermanos de Judea." },
                  { texto: "Que cada familia dé la misma cantidad, aunque no le alcance.", valor: 0, explica: "En Antioquía cada uno dio conforme a lo que tenía, no una cantidad igual para todos." },
                  { texto: "Que den solo los que tienen más, y los demás solo oren por ellos.", valor: 1, explica: "Orar es parte de la ayuda, pero en Antioquía cada uno dio conforme a lo que tenía, también el que tenía poco." },
                ],
              },
              {
                id: "e3",
                narra: "Seis meses después, ya nadie habla del incendio, y en el barrio empieza la reconstrucción.",
                pregunta: "¿Qué hace tu iglesia?",
                opciones: [
                  { texto: "Sigue en contacto con la iglesia hermana durante la reconstrucción.", valor: 2, explica: "Paso 6: seguir en contacto en los meses siguientes, cuando empiece la reconstrucción. La recuperación dura meses, cuando ya nadie habla del desastre." },
                  { texto: "Nada más: la ayuda ya se mandó en la primera semana, cuando hacía falta.", valor: 0, explica: "Por impulso, se ayuda mucho la primera semana y luego nadie vuelve; con orden, se acompaña también en los meses de la recuperación." },
                  { texto: "Manda otra ofrenda, pero sin preguntar qué necesitan ahora.", valor: 1, explica: "Dar está bien, pero antes se pregunta qué se necesita: el amor necesita orden." },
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
            apoyo: "Las misericordias de Dios nunca decaen, aun en el desastre (Lamentaciones 3:22-23), y él promete estar con nosotros en las aguas (Isaías 43:2)",
            ref: "Lamentaciones 3:22-23",
            clave: {
              id: "pr-obra-social-4-1-a7-1",
              tipo: "corta",
              pregunta: "Según Lamentaciones 3:22-23 e Isaías 43:2, ¿cómo acompaña Dios a su pueblo en un desastre?",
              ideas: [
                { id: "misericordia", peso: 50, texto: "Sus misericordias nunca decaen: aun en el desastre, su fidelidad sigue en pie.", formas: ["misericordia*", "fidelidad", "es fiel", "sigue fiel", "sigue en pie", "no (decaen|decayeron|se acaban|se agotan|fallan)", "nunca (decaen|decayeron|acaban|fallan|faltan)", "no (hemos|fuimos|somos|seremos) consumidos"] },
                { id: "aguas", peso: 50, texto: "Promete estar con su pueblo en las aguas: no promete que no habrá desastres, sino que no estaremos solos.", formas: ["(esta|estara|estare|estar|estaria) con (nosotros|ellos|su|sus|los|el)", "no (estaremos|estamos|estan|estaran|esta|estara) solos", "no (nos|los|lo) (deja|dejara|abandona|abandonara)", "(nos|los|lo) acompana", "acompana a su pueblo", "en las aguas", "por las aguas", "en medio de las aguas", "no (te|nos|los) anegaran"] },
              ],
              errores: [
                { id: "sin-desastres", texto: "Dios no promete que no habrá aguas, sino que no estaremos solos en ellas.", formas: ["promete que no (habra|vendran|llegaran|pasaremos|tendremos|sufriremos)", "(nunca|no) (pasaremos|sufriremos|tendremos) (desastres|aguas)"], anula: "aguas" },
                { id: "se-acabo", texto: "Las misericordias de Dios nunca decaen: aun en el desastre, su fidelidad sigue en pie.", formas: ["misericordia* se (acabo|acaba|acabaron|termino|agoto)", "(dejo|deja) de ser fiel", "ya no (es|tiene) (fiel|misericordia)"], anula: "misericordia" },
              ],
              modelo: "Dios acompaña a su pueblo con sus misericordias, que nunca decaen: aun en el desastre, su fidelidad sigue en pie. No promete que no habrá aguas, sino que estará con nosotros en ellas: no estaremos solos.",
            },
          },
          {
            apoyo: "La Biblia no promete que no vendrán, pero sí que Dios estará con su pueblo en medio de ellos",
            ref: "Isaías 43:2",
            clave: {
              id: "pr-obra-social-4-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice: Si Dios fuera fiel, a los creyentes no les llegarían los desastres. ¿Qué le respondes con Lamentaciones 3:22-23 e Isaías 43:2?",
              ideas: [
                { id: "novendran", peso: 50, texto: "La Biblia no promete que no vendrán los desastres, sino que Dios estará con su pueblo en medio de ellos.", formas: ["no promete que no", "no (dice|asegura|garantiza) que no", "(esta|estara|estar|estaria) con (nosotros|ellos|su|sus|los|el)", "en medio de ellos", "en medio del desastre", "en medio de los desastres", "en medio de las aguas", "no (estaremos|estamos|estan|estaran) solos", "no (nos|los|lo) (deja|dejara|abandona|abandonara)", "no (te|nos|los) anegaran"] },
                { id: "misericordia", peso: 50, texto: "Sus misericordias nunca decaen: aun en el desastre, su fidelidad sigue en pie.", formas: ["misericordia*", "fidelidad", "es fiel", "sigue fiel", "sigue en pie", "no (decaen|decayeron|se acaban|se agotan|fallan)", "nunca (decaen|decayeron|acaban|fallan|faltan)", "no (hemos|fuimos|somos|seremos) consumidos"] },
              ],
              errores: [
                { id: "no-llegan", texto: "La Biblia no promete que los desastres no vendrán.", formas: ["promete que no (vendran|llegaran|habra|pasaremos|sufriremos|tendremos)"], anula: "novendran" },
                { id: "se-acabo", texto: "Las misericordias de Dios nunca decaen: aun en el desastre, su fidelidad sigue en pie.", formas: ["misericordia* se (acabo|acaba|acabaron|termino|agoto)", "(dejo|deja) de ser fiel", "ya no (es|tiene) (fiel|misericordia)"], anula: "misericordia" },
              ],
              modelo: "Le respondo que la Biblia no promete que no vendrán los desastres, sino que Dios estará con su pueblo en medio de ellos, como en las aguas. Y sus misericordias nunca decaen: su fidelidad sigue en pie.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Los principios humanitarios
    "obra-social-4-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué principio pide atender el sufrimiento humano dondequiera que esté?", reverso: "La humanidad.", apoyo: "Humanidad: el sufrimiento humano debe atenderse dondequiera que esté, protegiendo la vida y la dignidad" },
              { frente: "¿Qué principio pide no tomar partido en los conflictos ni en las peleas políticas?", reverso: "La neutralidad.", apoyo: "Neutralidad: los que ayudan no toman partido en los conflictos ni en las peleas políticas" },
              { frente: "¿Qué principio pide dar la ayuda según la necesidad, primero a los más urgentes?", reverso: "La imparcialidad.", apoyo: "Imparcialidad: la ayuda se da según la necesidad, primero a los más urgentes" },
              { frente: "¿Qué principio pide que la ayuda no sirva a fines políticos, económicos o militares?", reverso: "La independencia.", apoyo: "Independencia: la ayuda no se pone al servicio de fines políticos, económicos o militares" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Quién reconoció los cuatro principios humanitarios?", reverso: "La Asamblea General de la ONU.", apoyo: "siguen cuatro principios que la Asamblea General de la ONU reconoció" },
              { frente: "¿Qué tres principios se reconocieron en 1991?", reverso: "La humanidad, la neutralidad y la imparcialidad.", apoyo: "la humanidad, la neutralidad y la imparcialidad, en 1991" },
              { frente: "¿Qué principio se agregó en 2004?", reverso: "La independencia.", apoyo: "y la independencia, agregada en 2004" },
              { frente: "Para la iglesia, ¿a qué no se condiciona la ayuda?", reverso: "A la fe; y tampoco se usa para ganar votos o fama.", apoyo: "Para la iglesia: la ayuda no se condiciona a la fe ni se usa para ganar votos o fama" },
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
            consigna: "Une cada principio humanitario con lo que significa.",
            pares: [
              ["Humanidad", "Atender el sufrimiento dondequiera que esté, con dignidad"],
              ["Neutralidad", "No tomar partido en los conflictos"],
              ["Imparcialidad", "Dar según la necesidad, sin distinguir raza, religión ni opinión"],
              ["Independencia", "No servir a fines políticos, económicos o militares"],
            ],
            apoyo: "Los cuatro principios humanitarios, reconocidos por la ONU en 1991 y en 2004, son la humanidad, la neutralidad, la imparcialidad y la independencia",
            explica: "La humanidad atiende el sufrimiento dondequiera que esté, con dignidad; la neutralidad no toma partido en los conflictos; la imparcialidad da según la necesidad, sin distinguir raza, religión ni opinión; y la independencia no sirve a fines políticos, económicos o militares.",
          },
          {
            consigna: "Une cada principio con lo que significa en la iglesia.",
            pares: [
              ["Humanidad", "Servir a cada persona como imagen de Dios"],
              ["Neutralidad", "No usar la ayuda para la política"],
              ["Imparcialidad", "Primero los más graves, sin acepción de personas"],
              ["Independencia", "No condicionar la ayuda a la fe ni a los votos"],
            ],
            apoyo: "Servir a cada persona como imagen de Dios",
            explica: "En la iglesia, la humanidad es servir a cada persona como imagen de Dios; la neutralidad, no usar la ayuda para la política; la imparcialidad, atender primero a los más graves, sin acepción de personas; y la independencia, no condicionar la ayuda a la fe ni a los votos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre los cuatro principios humanitarios: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La Asamblea General de la ONU reconoció la humanidad, la neutralidad y la imparcialidad en 1991.", verdad: true, explica: "Así es: la OCHA recuerda que los tres primeros están en la resolución 46/182, de 1991.", apoyo: "los tres primeros están en la resolución 46/182, de 1991" },
              { texto: "Según la neutralidad, los que ayudan toman partido por el lado que les parece justo.", verdad: false, explica: "La neutralidad pide lo contrario: los que ayudan no toman partido en los conflictos ni en las peleas políticas.", apoyo: "Neutralidad: los que ayudan no toman partido en los conflictos ni en las peleas políticas" },
              { texto: "La independencia se agregó en 2004, con la resolución 58/114.", verdad: true, explica: "El cuarto principio, la independencia, se agregó con la resolución 58/114, de 2004.", apoyo: "el cuarto se agregó con la resolución 58/114, de 2004" },
            ],
          },
          {
            consigna: "Sobre lo que piden los principios humanitarios: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Según la imparcialidad, la ayuda va primero a los más urgentes.", verdad: true, explica: "La ayuda se da según la necesidad, primero a los más urgentes, sin distinguir raza, religión, nacionalidad ni opinión.", apoyo: "Imparcialidad: la ayuda se da según la necesidad, primero a los más urgentes" },
              { texto: "Según la independencia, la ayuda puede servir a fines políticos si son buenos.", verdad: false, explica: "La independencia dice que la ayuda no se pone al servicio de fines políticos, económicos o militares.", apoyo: "Independencia: la ayuda no se pone al servicio de fines políticos, económicos o militares" },
              { texto: "Según la humanidad, solo se atiende el sufrimiento de los que viven cerca.", verdad: false, explica: "El sufrimiento humano debe atenderse dondequiera que esté, protegiendo la vida y la dignidad.", apoyo: "Humanidad: el sufrimiento humano debe atenderse dondequiera que esté" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "En la casa de Cornelio, ¿qué comprendió Pedro que Dios no hace? Toca las palabras que lo dicen.",
            texto: "En verdad comprendo que Dios no hace [[acepción de personas]]",
            apoyo: "Dios no mira la raza ni la nación para amar",
            ref: "Hechos 10:34",
            explica: "Pedro dijo: «En verdad comprendo que Dios no hace acepción de personas». Dios no mira la raza ni la nación para amar, y la ayuda de la iglesia tampoco.",
          },
          {
            consigna: "¿Sobre quiénes hace llover el Padre? Toca las palabras que lo dicen.",
            texto: "hace salir su sol sobre malos y buenos, y que hace llover sobre [[justos e injustos]]",
            apoyo: "Su bondad llega a todos, y así debe llegar la ayuda de sus hijos",
            ref: "Mateo 5:45",
            explica: "El Padre «hace salir su sol sobre malos y buenos, y que hace llover sobre justos e injustos». Su bondad llega a todos, y así debe llegar la ayuda de sus hijos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es ayuda con acepción de personas o ayuda imparcial? Lleva cada frase a su grupo.",
            grupos: ["Ayuda con acepción de personas", "Ayuda imparcial"],
            frases: [
              { texto: "Primero los hermanos de la iglesia, aunque otros estén peor", grupo: 0 },
              { texto: "Más ayuda a los que votan por el candidato del pastor", grupo: 0 },
              { texto: "Ayuda solo para los que oyen el sermón", grupo: 0 },
              { texto: "Primero los que están más graves, sean quienes sean", grupo: 1 },
              { texto: "Una ayuda que no tiene partido", grupo: 1 },
              { texto: "Ayuda para todos, y el sermón para quien quiera oírlo", grupo: 1 },
            ],
            apoyo: "Comparación: la ayuda con acepción de personas y la ayuda imparcial",
            ref: "Santiago 2:1",
            explica: "Con acepción de personas se da primero a los de la iglesia, a los del candidato del pastor o a los que oyen el sermón. La ayuda imparcial va primero a los más graves, sean quienes sean, no tiene partido y es para todos.",
          },
          {
            consigna: "Después de una tormenta, ¿es ayuda imparcial o con acepción de personas? Lleva cada frase a su grupo.",
            grupos: ["Ayuda imparcial", "Ayuda con acepción de personas"],
            frases: [
              { texto: "Dar primero a la anciana enferma, aunque no sea de la iglesia", grupo: 0 },
              { texto: "Ayudar por igual a las familias de cualquier religión", grupo: 0 },
              { texto: "Atender primero al vecino más grave, sea quien sea", grupo: 0 },
              { texto: "Guardar las mejores cobijas para los hermanos de la iglesia", grupo: 1 },
              { texto: "Dar más comida a las familias conocidas del pastor", grupo: 1 },
              { texto: "Pedir que vengan al culto para recibir la despensa", grupo: 1 },
            ],
            apoyo: "La iglesia no trata mejor al rico ni al conocido",
            ref: "Hechos 10:34",
            explica: "La ayuda imparcial se da según la necesidad, sin distinguir raza, religión, nacionalidad ni opinión. La iglesia no trata mejor al rico ni al conocido, y no condiciona la ayuda a la fe.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Para la iglesia: la ayuda no se condiciona a la fe ni se usa para ganar votos o fama, y el evangelio se ofrece con respeto, sin presionar a nadie",
            ref: "Santiago 2:1",
            titulo: "El albergue en el salón de la iglesia",
            relato: [
              "Después de un huracán, tu iglesia abrió su salón como albergue junto con la organización que coordina la ayuda en la ciudad. Tú diriges a los voluntarios.",
              "Esta noche llegan familias de varias religiones, y algunas no tienen papeles. Entre ellas vienen una señora embarazada, varios niños y un abuelo enfermo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Un voluntario quiere preguntar en la entrada la religión y los papeles de cada familia. ¿Qué le dices?",
                opciones: [
                  { texto: "Que reciba a todos con el mismo respeto, sin preguntar eso para dar la ayuda.", bien: true, explica: "Paso 1: recibir a todos con el mismo respeto, sin preguntar la religión ni la situación de sus papeles para darles ayuda." },
                  { texto: "Que pregunte la religión, para dar primero a los que son de la iglesia.", explica: "Eso es ayuda con acepción de personas: primero los de la iglesia, aunque otros estén peor." },
                  { texto: "Que pida los papeles a todos, para que la iglesia no tenga problemas más adelante.", explica: "No se pregunta la situación de los papeles para dar la ayuda: se da según la necesidad, sin distinguir nacionalidad." },
                ],
                apoyo: "Paso 1, recibir a todos con el mismo respeto, sin preguntar la religión ni la situación de sus papeles para darles ayuda",
                explica: "La imparcialidad da la ayuda según la necesidad, sin distinguir raza, religión, nacionalidad ni opinión.",
              },
              {
                tipo: "situacion",
                pregunta: "Hay pocas camas y muchas familias. ¿A quiénes atiendes primero?",
                opciones: [
                  { texto: "A los más vulnerables: niños, ancianos, enfermos y embarazadas.", bien: true, explica: "Paso 2: atender primero a los más vulnerables: niños, ancianos, enfermos y embarazadas." },
                  { texto: "A las familias de la iglesia, que siempre han ayudado al templo.", explica: "Dar primero a los hermanos de la iglesia, aunque otros estén peor, es acepción de personas." },
                  { texto: "A los que llegaron primero a la puerta, sin mirar cómo están.", explica: "La imparcialidad atiende primero a los más urgentes, no a los que llegaron primero." },
                ],
                apoyo: "Paso 2, atender primero a los más vulnerables: niños, ancianos, enfermos y embarazadas",
                explica: "La ayuda va primero a los más urgentes: los más vulnerables.",
              },
              {
                tipo: "situacion",
                pregunta: "El pastor quiere aprovechar para compartir el evangelio. ¿Cómo lo hacen?",
                opciones: [
                  { texto: "Ofrecen oración y un culto en un horario aparte, para quien quiera.", bien: true, explica: "Paso 4: ofrecer oración y un culto en un horario aparte, para quien quiera, sin obligar a nadie." },
                  { texto: "Dan la cena solo después del sermón, para que todos tengan que oírlo.", explica: "Ayudar solo a los que oyen el sermón es acepción de personas: la ayuda es para todos, y el sermón es para quien quiera oírlo." },
                  { texto: "No hablan de Dios en el albergue, ni siquiera con quien lo pida.", explica: "El evangelio se ofrece con respeto, sin presionar a nadie: se ofrece oración y un culto aparte para quien quiera." },
                ],
                apoyo: "Paso 4, ofrecer oración y un culto en un horario aparte, para quien quiera, sin obligar a nadie",
                explica: "La ayuda es para todos, y el sermón es para quien quiera oírlo: el evangelio se ofrece con respeto, sin presionar a nadie.",
              },
              {
                tipo: "situacion",
                pregunta: "Un candidato de la ciudad quiere visitar el albergue y tomarse fotos con las familias. ¿Qué decides?",
                opciones: [
                  { texto: "Que no: el albergue no se usa para campaña ni para fotos sin permiso.", bien: true, explica: "Paso 5: no usar el albergue para hacer campaña política ni para tomar fotos de las familias sin su permiso." },
                  { texto: "Que sí, porque así la iglesia se hace más conocida y recibe más ayuda.", explica: "La ayuda no se usa para ganar votos o fama." },
                  { texto: "Que sí, siempre que el candidato traiga comida para las familias.", explica: "La ayuda no se pone al servicio de fines políticos, ni se toman fotos de las familias sin su permiso." },
                ],
                apoyo: "Paso 5, no usar el albergue para hacer campaña política ni para tomar fotos de las familias sin su permiso",
                explica: "La neutralidad y la independencia piden que la ayuda no se use para la política ni para ganar votos o fama.",
              },
              {
                tipo: "explica",
                apoyo: "Imparcialidad: la ayuda se da según la necesidad, primero a los más urgentes, sin distinguir raza, religión, nacionalidad ni opinión",
                clave: {
                  id: "pr-obra-social-4-2-a6-1",
                  tipo: "corta",
                  pregunta: "Llegan voluntarios nuevos al albergue. ¿Qué les explicas sobre cómo se reparten aquí el agua, la comida y las cobijas?",
                  ideas: [
                    { id: "necesidad", peso: 50, texto: "Se reparten según la necesidad, primero a los más vulnerables, con un registro sencillo.", formas: ["segun la necesidad", "segun (su|sus|las) necesidad*", "(mas|muy) (vulnerables|graves|urgentes|necesitados)", "primero (a|los|las) (ninos|ancianos|enfermos|embarazadas)", "primero a los (ninos|ancianos|enfermos)", "registr*"] },
                    { id: "todos", peso: 50, texto: "A todos por igual, sin preguntar su religión ni sus papeles.", formas: ["a todos", "todos por igual", "(sin|no) (preguntar|pedir|mirar|importar|distinguir|condicionar)", "sea quien sea", "sean quienes sean", "cualquier (religion|persona|familia)", "sin acepcion"] },
                  ],
                  errores: [
                    { id: "hermanos-primero", texto: "La ayuda imparcial no da primero a los hermanos de la iglesia: va primero a los más graves, sean quienes sean.", formas: ["primero (los|a) (hermanos|miembros|creyentes)", "primero a los (hermanos|miembros|creyentes)", "solo a los (hermanos|miembros|creyentes|cristianos)", "solo para los (hermanos|miembros|creyentes|cristianos)"], anula: "todos" },
                  ],
                  modelo: "Aquí el agua, la comida y las cobijas se reparten según la necesidad, primero a los más vulnerables, con un registro sencillo. Se da a todos por igual, sin preguntar su religión ni sus papeles.",
                },
              },
            ],
          },
          {
            apoyo: "Los cuatro principios humanitarios, reconocidos por la ONU en 1991 y en 2004, son la humanidad, la neutralidad, la imparcialidad y la independencia",
            ref: "Mateo 5:45",
            titulo: "La despensa después de la inundación",
            relato: [
              "Una inundación dañó muchas casas de tu barrio. Tu iglesia reparte despensas cada sábado, junto con la organización que coordina la ayuda en la ciudad.",
              "Tú organizas el reparto. Hay hermanos de la iglesia que perdieron poco y vecinos de otras religiones que lo perdieron todo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Un diácono propone dar las primeras despensas a los hermanos de la iglesia. ¿Qué haces?",
                opciones: [
                  { texto: "Dar primero a los que están más graves, sean quienes sean.", bien: true, explica: "La ayuda imparcial va primero a los que están más graves, sean quienes sean." },
                  { texto: "Aceptar: primero los de la casa, y después los demás vecinos.", explica: "Dar primero a los hermanos de la iglesia, aunque otros estén peor, es ayuda con acepción de personas." },
                  { texto: "Repartir por sorteo, para que nadie diga que hubo preferencias.", explica: "La imparcialidad da según la necesidad: primero a los más urgentes, no al azar." },
                ],
                apoyo: "Imparcial: primero los que están más graves, sean quienes sean",
                explica: "Con acepción de personas se da primero a los hermanos de la iglesia, aunque otros estén peor; la ayuda imparcial va primero a los más graves.",
              },
              {
                tipo: "situacion",
                pregunta: "Un candidato ofrece mucha comida si reparten sus volantes con cada despensa. ¿Qué le respondes?",
                opciones: [
                  { texto: "Gracias, pero no: la ayuda no tiene partido ni sirve para ganar votos.", bien: true, explica: "La ayuda imparcial no tiene partido, y no se usa para ganar votos o fama." },
                  { texto: "Que sí: lo que importa es la comida, y los volantes no hacen daño a nadie.", explica: "La independencia pide que la ayuda no se ponga al servicio de fines políticos." },
                  { texto: "Que sí, pero que los volantes se den solo a los que no son de la iglesia.", explica: "La ayuda no se usa para la política con nadie: no tiene partido." },
                ],
                apoyo: "Independencia: la ayuda no se pone al servicio de fines políticos, económicos o militares",
                explica: "La neutralidad y la independencia piden que la ayuda no tenga partido ni se use para ganar votos o fama.",
              },
              {
                tipo: "situacion",
                pregunta: "Una vecina de otra religión pregunta si tiene que ir al culto para recibir la despensa. ¿Qué le dices?",
                opciones: [
                  { texto: "Que no: la ayuda es para todos, y el culto es para quien quiera ir.", bien: true, explica: "La ayuda es para todos, y el sermón es para quien quiera oírlo." },
                  { texto: "Que sí: la despensa es solo para los que oyen el sermón del domingo.", explica: "Ayudar solo a los que oyen el sermón es acepción de personas." },
                  { texto: "Que no, pero que la anotarán para visitarla y llevarla a la iglesia.", explica: "El evangelio se ofrece con respeto, sin presionar a nadie." },
                ],
                apoyo: "Imparcial: la ayuda es para todos, y el sermón es para quien quiera oírlo",
                explica: "La ayuda no se condiciona a la fe, y el evangelio se ofrece con respeto, sin presionar a nadie.",
              },
              {
                tipo: "explica",
                apoyo: "la ayuda se da según la necesidad, a todos, sin condicionarla a la fe y sin usarla para la política",
                clave: {
                  id: "pr-obra-social-4-2-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué principios humanitarios aplicó tu iglesia en este reparto, y cómo los aplicó?",
                  ideas: [
                    { id: "imparcial", peso: 40, texto: "La imparcialidad: dio según la necesidad, primero a los más graves, sin distinguir religión.", formas: ["imparcial*", "segun la necesidad", "segun (su|sus|las) necesidad*", "(mas|muy) (graves|urgentes|necesitados|vulnerables)", "sin (distinguir|importar|mirar) religion", "sin (distinguir|importar|mirar) (la|su) religion"] },
                    { id: "partido", peso: 30, texto: "La neutralidad y la independencia: la ayuda no tuvo partido ni sirvió para ganar votos.", formas: ["neutral*", "independ*", "no (tiene|tuvo|tomo|toma) partido", "sin partido", "rechaz* (los|sus) volantes", "no (acepto|aceptamos|aceptaron|aceptar) (los|sus) volantes", "sin (politica|votos)"] },
                    { id: "fe", peso: 30, texto: "La ayuda no se condicionó a la fe: fue para todos, y el culto para quien quisiera.", formas: ["sin condicion*", "no (condiciono|condicionamos|condicionar|condiciona|condicionaron)", "(fue|era|es) para todos", "quien (quiera|quisiera) (ir|oir|venir)", "sin (obligar|presionar|exigir)", "no (obligamos|obligo|obligaron|exigimos|pedimos) (a|que|ir)"] },
                  ],
                  modelo: "Aplicó la imparcialidad: dio según la necesidad, primero a los más graves, sin distinguir religión. Aplicó la neutralidad y la independencia: la ayuda no tuvo partido y rechazamos los volantes. Y no condicionamos la ayuda a la fe: fue para todos.",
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
            apoyo: "Dios no hace acepción de personas (Hechos 10:34) y hace llover sobre justos e injustos (Mateo 5:45)",
            ref: "Hechos 10:34",
            clave: {
              id: "pr-obra-social-4-2-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué la iglesia ayuda sin acepción de personas? Usa lo que enseñan Hechos 10:34 y Mateo 5:45.",
              ideas: [
                { id: "acepcion", peso: 50, texto: "Dios no hace acepción de personas: no mira la raza ni la nación para amar.", formas: ["no hace acepcion", "no (mira|ve|distingue|importa) (la|su) raza", "no (mira|ve|distingue) (raza|razas|nacion|naciones)", "ni la nacion", "raza ni"] },
                { id: "todos", peso: 50, texto: "Hace llover sobre justos e injustos: su bondad llega a todos, y así debe llegar la ayuda.", formas: ["justos e injustos", "malos y buenos", "buenos y malos", "llover sobre", "salir su sol", "llega a todos", "llegar a todos", "bondad (llega|alcanza|es) (a|para) todos"] },
              ],
              modelo: "Porque Dios no hace acepción de personas: no mira la raza ni la nación para amar. Y hace llover sobre justos e injustos: su bondad llega a todos, y así debe llegar la ayuda de sus hijos.",
            },
          },
          {
            apoyo: "La imparcialidad es amor sin acepción de personas",
            ref: "Santiago 2:1",
            clave: {
              id: "pr-obra-social-4-2-a7-2",
              tipo: "corta",
              pregunta: "¿Qué tiene que ver el principio de imparcialidad con lo que enseña la Biblia sobre la acepción de personas?",
              ideas: [
                { id: "necesidad", peso: 50, texto: "La imparcialidad da la ayuda según la necesidad, sin distinguir raza, religión, nacionalidad ni opinión.", formas: ["segun la necesidad", "segun (su|sus|las) necesidad*", "(mas|muy) (graves|urgentes|necesitados)", "cada (uno|una|familia|persona) (necesita|necesite)", "lo que (necesita|necesitan|necesite)", "sin distinguir", "sin (mirar|importar) (raza|religion|nacionalidad)", "sin fijar* en", "sean quienes sean", "sea quien sea"] },
                { id: "biblia", peso: 50, texto: "La Biblia enseña que Dios no hace acepción de personas y pide una fe sin acepción: la imparcialidad es amor sin acepción de personas.", formas: ["no hace acepcion", "fe sin acepcion", "amor sin acepcion", "sin acepcion", "no trata mejor", "llover sobre", "justos e injustos"] },
              ],
              modelo: "La imparcialidad da la ayuda según la necesidad, sin distinguir raza, religión ni opinión. Es lo mismo que enseña la Biblia: Dios no hace acepción de personas, y la fe de la iglesia debe ser sin acepción de personas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Las normas Esfera: ayudar con dignidad
    "obra-social-4-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué reúne el Manual Esfera?", reverso: "Las normas mínimas para ayudar bien en un desastre.", apoyo: "El Manual Esfera, que usan miles de organizaciones, reúne las normas mínimas para hacerlo bien" },
              { frente: "¿De qué año es la cuarta edición del Manual Esfera?", reverso: "De 2018.", apoyo: "su cuarta edición es de 2018" },
              { frente: "¿Qué piden los principios de protección de Esfera?", reverso: "No exponer a las personas a más daño y cuidar a los más vulnerables.", apoyo: "Tiene cuatro principios de protección: no exponer a las personas a más daño y cuidar a los más vulnerables" },
              { frente: "¿Cuántos compromisos tiene la Norma Humanitaria Esencial?", reverso: "Nueve, sobre la calidad de la ayuda.", apoyo: "Incluye la Norma Humanitaria Esencial, con nueve compromisos sobre la calidad de la ayuda" },
            ],
          },
          {
            tarjetas: [
              { frente: "Además de repartir cosas, ¿qué es ayudar en un desastre?", reverso: "Cuidar que las personas vivan con dignidad mientras se recuperan.", apoyo: "es cuidar que las personas vivan con dignidad mientras se recuperan" },
              { frente: "¿Qué tres cosas básicas para vivir pide dar Isaías 58:7?", reverso: "Comida, techo y ropa.", apoyo: "Comida, techo y ropa: lo básico para vivir" },
              { frente: "En un desastre, ¿quiénes corren más peligro?", reverso: "Los más débiles, y alguien tiene que defenderlos.", apoyo: "En un desastre, los más débiles corren más peligro, y alguien tiene que defenderlos" },
              { frente: "¿Cuántas organizaciones usan el Manual Esfera?", reverso: "Miles.", apoyo: "El Manual Esfera, que usan miles de organizaciones" },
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
            consigna: "Completa cómo honra la ayuda a la persona.",
            texto: "La ayuda honra a la persona: la trata con respeto, le [[explica]], la [[escucha]] y la deja [[decidir]].",
            distractores: ["grita", "ignora", "sola"],
            errores: {
              grita: "La ayuda trata a la persona con respeto: le explica.",
              ignora: "La ayuda honra a la persona: la escucha.",
              sola: "La ayuda deja decidir a la persona; no decide por ella.",
            },
            apoyo: "La ayuda honra a la persona: la trata con respeto, le explica, la escucha y la deja decidir",
            ref: "1 Pedro 2:17",
            explica: "«Honrad a todos»: la ayuda honra a la persona cuando la trata con respeto, le explica, la escucha y la deja decidir.",
          },
          {
            consigna: "Completa lo que dice la Carta Humanitaria del Manual Esfera.",
            texto: "Toda persona afectada por un desastre tiene [[derecho]] a vivir con [[dignidad]] y a recibir [[ayuda]].",
            distractores: ["miedo", "lujo", "castigo"],
            errores: {
              miedo: "Toda persona afectada por un desastre tiene derecho a vivir con dignidad.",
              lujo: "La Carta Humanitaria habla de vivir con dignidad: Esfera reúne normas mínimas.",
              castigo: "Toda persona afectada tiene derecho a recibir ayuda.",
            },
            apoyo: "Parte de la Carta Humanitaria: toda persona afectada por un desastre tiene derecho a vivir con dignidad y a recibir ayuda",
            explica: "El Manual Esfera parte de la Carta Humanitaria: toda persona afectada por un desastre tiene derecho a vivir con dignidad y a recibir ayuda.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es ayuda que humilla o ayuda que honra? Lleva cada frase a su grupo.",
            grupos: ["La ayuda que humilla", "La ayuda que honra"],
            frases: [
              { texto: "Tirar las cajas desde un camión", grupo: 0 },
              { texto: "Decidir por la familia lo que necesita", grupo: 0 },
              { texto: "Un albergue sin baños separados ni luz de noche", grupo: 0 },
              { texto: "Repartir con orden, en un lugar seguro y con explicación", grupo: 1 },
              { texto: "Preguntar a la familia y dejarla escoger cuando se puede", grupo: 1 },
              { texto: "Un lugar que cuida la privacidad de las mujeres y los niños", grupo: 1 },
            ],
            apoyo: "Comparación: la ayuda que humilla y la ayuda que honra",
            ref: "1 Pedro 2:17",
            explica: "Humilla tirar las cajas desde un camión, decidir por la familia y un albergue sin baños separados ni luz de noche. Honra repartir con orden y con explicación, preguntar y dejar escoger, y cuidar la privacidad y la seguridad de las mujeres y los niños.",
          },
          {
            consigna: "En el albergue de la iglesia, ¿esto humilla o honra a las familias? Lleva cada frase a su grupo.",
            grupos: ["Humilla a las familias", "Honra a las familias"],
            frases: [
              { texto: "Tomarles fotos sin pedirles permiso", grupo: 0 },
              { texto: "Hacerles preguntas innecesarias", grupo: 0 },
              { texto: "No decirles los horarios ni a quién pedir ayuda", grupo: 0 },
              { texto: "Explicarles lo que hay y los horarios", grupo: 1 },
              { texto: "Escuchar sus quejas", grupo: 1 },
              { texto: "Respetar su intimidad", grupo: 1 },
            ],
            apoyo: "Paso 6, respetar su intimidad: nada de fotos sin permiso ni de preguntas innecesarias",
            explica: "Las fotos sin permiso, las preguntas innecesarias y no informar humillan. Informar a las familias de lo que hay y de los horarios, escuchar sus quejas y respetar su intimidad las honra.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada área técnica de Esfera con lo que cuida.",
            pares: [
              ["Agua, saneamiento e higiene", "El agua segura, los baños y la limpieza"],
              ["Seguridad alimentaria y nutrición", "Que haya comida suficiente y adecuada"],
              ["Alojamiento y asentamiento", "Un techo seguro y digno"],
              ["Salud", "La atención médica y la prevención"],
            ],
            apoyo: "Sus cuatro capítulos técnicos son el agua, el saneamiento y la higiene; la seguridad alimentaria y la nutrición; el alojamiento y el asentamiento; y la salud",
            explica: "El agua, el saneamiento y la higiene cuidan el agua segura, los baños y la limpieza; la seguridad alimentaria y la nutrición, que haya comida suficiente y adecuada; el alojamiento y el asentamiento, un techo seguro y digno; y la salud, la atención médica y la prevención.",
          },
          {
            consigna: "Une cada área técnica de Esfera con un ejemplo para el albergue de la iglesia.",
            pares: [
              ["Agua, saneamiento e higiene", "Al menos 15 litros de agua por persona y día"],
              ["Seguridad alimentaria y nutrición", "Comidas a sus horas y atención a los niños pequeños"],
              ["Alojamiento y asentamiento", "Espacios para las familias y privacidad para las mujeres"],
              ["Salud", "Coordinar con los equipos de salud, sin dar consejos médicos"],
            ],
            apoyo: "Las cuatro áreas técnicas de Esfera",
            explica: "En el albergue, el agua, el saneamiento y la higiene piden al menos 15 litros por persona y día; la seguridad alimentaria, comidas a sus horas; el alojamiento, espacios para las familias y privacidad; y la salud, coordinar con los equipos de salud, sin dar consejos médicos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre las normas mínimas de Esfera tiene un error. Tócala.",
            frases: [
              "La cuarta edición del Manual Esfera es de 2018.",
              "Esfera pide al menos 15 litros de agua por persona y por día.",
              "Esos 15 litros son para beber y para la higiene.",
              "Los 15 litros son un máximo que no se debe pasar.",
            ],
            malo: 3,
            correccion: "Los 15 litros de agua por persona y por día son un mínimo, nunca un máximo.",
            apoyo: "es un mínimo, nunca un máximo",
            explica: "Esfera pide al menos 15 litros de agua por persona y por día para beber y para la higiene, según el lugar y la etapa: es un mínimo, nunca un máximo.",
          },
          {
            consigna: "Una de estas frases sobre las áreas técnicas de Esfera tiene un error. Tócala.",
            frases: [
              "El agua, el saneamiento y la higiene cuidan el agua segura, los baños y la limpieza.",
              "El alojamiento y el asentamiento cuidan un techo seguro y digno.",
              "En el área de salud, los voluntarios de la iglesia dan consejos médicos.",
              "La seguridad alimentaria cuida que haya comida suficiente y adecuada.",
            ],
            malo: 2,
            correccion: "En el área de salud, la iglesia coordina con los equipos de salud, sin dar consejos médicos.",
            apoyo: "Coordinar con los equipos de salud, sin dar consejos médicos",
            explica: "La salud cuida la atención médica y la prevención; la iglesia coordina con los equipos de salud, sin dar consejos médicos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "En un albergue, la protección es tan importante como la comida",
            ref: "Proverbios 31:8",
            situacion: "Coordinas el albergue de tu iglesia, de acuerdo con la organización que coordina la ayuda en la ciudad. Durante una semana recibirán en el salón a treinta personas que perdieron su casa en un incendio forestal.",
            escenas: [
              {
                id: "e1",
                narra: "Falta un día para que lleguen las familias, y revisas el salón con la organización.",
                pregunta: "¿Qué preparas primero?",
                opciones: [
                  { texto: "Camas, baños limpios, luz de noche y un lugar para las familias con niños.", valor: 2, explica: "Paso 1: preparar el lugar con la organización: camas, baños limpios, luz de noche y un espacio para las familias con niños.", siguiente: "e2" },
                  { texto: "Muchas sillas juntas en un solo cuarto, para que quepa la mayor cantidad de gente.", valor: 0, explica: "Un albergue sin baños separados ni luz de noche humilla; el que honra cuida la privacidad y la seguridad de las mujeres y los niños.", siguiente: "e1b" },
                  { texto: "Las camas primero; los baños y la luz se arreglan cuando haya más tiempo.", valor: 0, explica: "Los baños limpios y la luz de noche son parte de la seguridad y la dignidad desde el primer día: un albergue sin baños separados ni luz de noche humilla.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "La primera noche, unas madres te dicen que no se sienten seguras: no hay luz de noche ni baños separados.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Arreglas con la organización la luz de noche y los baños separados.", valor: 2, explica: "Un lugar que honra cuida la privacidad y la seguridad de las mujeres y los niños.", siguiente: "e2" },
                  { texto: "Les pides paciencia, porque en una emergencia no se puede pedir tanto.", valor: 0, explica: "Un albergue sin baños separados ni luz de noche humilla: la protección es tan importante como la comida.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un voluntario te pregunta cuánta agua hay que asegurar en el albergue.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Por lo menos 15 litros por persona y por día, para beber y para la higiene.", valor: 2, explica: "Paso 2: asegurar el agua para beber y para la higiene, por lo menos los 15 litros por persona y por día de Esfera. Es un mínimo, nunca un máximo." },
                  { texto: "Hasta 15 litros por persona y por día, y que nadie pase nunca de esa cantidad.", valor: 0, explica: "Los 15 litros son un mínimo, nunca un máximo." },
                  { texto: "Solo el agua para beber; para bañarse y lavar, que usen lo que sobre.", valor: 0, explica: "Los 15 litros por persona y por día son para beber y para la higiene." },
                ],
              },
              {
                id: "e3",
                narra: "Un señor que llegó ayer al albergue se ofrece a cuidar a los niños a solas en un cuarto, para que sus padres descansen.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Le agradeces, pero ningún adulto se queda a solas con un niño.", valor: 2, explica: "Paso 4: cuidar la protección: voluntarios identificados, nunca un adulto a solas con un niño y un lugar para reportar cualquier abuso." },
                  { texto: "Aceptas, porque los padres están muy cansados y él solo quiere ayudar.", valor: 0, explica: "En un albergue, la protección es tan importante como la comida: nunca un adulto a solas con un niño, y los voluntarios van identificados." },
                  { texto: "Aceptas, si deja abierta la puerta del cuarto mientras cuida a los niños.", valor: 0, explica: "Nunca un adulto a solas con un niño, y los voluntarios van identificados." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 4, cuidar la protección: voluntarios identificados, nunca un adulto a solas con un niño y un lugar para reportar cualquier abuso",
            ref: "Isaías 58:7",
            situacion: "Tu iglesia, en Texas, recibe en su salón por una semana a varias familias que perdieron su casa en un incendio, de acuerdo con la organización que coordina la ayuda. Tú diriges a los voluntarios.",
            escenas: [
              {
                id: "e1",
                narra: "El primer día, varias familias no saben a qué hora es la comida ni a quién pedir ayuda.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Les informas lo que hay, los horarios y a quién pedir ayuda.", valor: 2, explica: "Paso 5: informar a las familias de lo que hay, de los horarios y de a quién pedir ayuda, y escuchar sus quejas.", siguiente: "e2" },
                  { texto: "Nada: si les falta algo, ya lo pedirán ellas mismas en la cocina.", valor: 0, explica: "La ayuda que honra informa y explica; dejar a las familias sin saber nada las humilla.", siguiente: "e1b" },
                  { texto: "Pegas los horarios en la puerta, sin hablar con ninguna familia.", valor: 1, explica: "Los horarios ayudan, pero también se explica a las familias a quién pedir ayuda y se escuchan sus quejas.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al día siguiente, una madre se queja de que nadie le explica nada.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "La escuchas y le explicas lo que hay y a quién pedir ayuda.", valor: 2, explica: "Se informa a las familias y se escuchan sus quejas: la ayuda honra a la persona.", siguiente: "e2" },
                  { texto: "Le dices que en una emergencia no hay tiempo para atender quejas.", valor: 0, explica: "Escuchar sus quejas es parte de ayudar con dignidad.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un periodista quiere tomar fotos de las familias para una nota sobre la iglesia.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Nada de fotos sin el permiso de cada familia.", valor: 2, explica: "Paso 6: respetar su intimidad: nada de fotos sin permiso ni de preguntas innecesarias." },
                  { texto: "Que tome las fotos que quiera: así la iglesia se da a conocer.", valor: 0, explica: "Las fotos sin permiso no respetan la intimidad de las familias." },
                  { texto: "Que tome fotos solo de los niños, porque ellos no se dan cuenta.", valor: 0, explica: "Nada de fotos sin permiso: los niños también tienen su intimidad y su protección." },
                ],
              },
              {
                id: "e3",
                narra: "Una voluntaria te dice en privado que sospecha que un niño del albergue sufre abuso.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Lo reportan de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro.", valor: 2, explica: "En Texas, toda persona lo reporta de inmediato, y los profesionales a más tardar en 24 horas, a la línea 1-800-252-5400 o al 911 si hay peligro." },
                  { texto: "Esperan unos días, hasta tener pruebas bien seguras, antes de avisar a alguien.", valor: 0, explica: "Si alguien sospecha que un menor sufre abuso, en Texas toda persona lo reporta de inmediato." },
                  { texto: "Lo hablan solo con los padres del niño, para no hacer un escándalo en el albergue.", valor: 0, explica: "La sospecha de abuso se reporta de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro." },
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
            apoyo: "Paso 4, cuidar la protección: voluntarios identificados, nunca un adulto a solas con un niño y un lugar para reportar cualquier abuso",
            ref: "Isaías 58:7",
            clave: {
              id: "pr-obra-social-4-3-a7-1",
              tipo: "corta",
              pregunta: "Tu iglesia abrirá su salón como albergue. ¿Qué harás para cuidar la dignidad y la protección de las familias?",
              ideas: [
                { id: "lugar", peso: 30, texto: "Preparar el lugar: camas, baños limpios, luz de noche y al menos 15 litros de agua por persona y por día.", formas: ["cama*", "bano*", "luz de noche", "15 litros", "quince litros", "agua para beber"] },
                { id: "proteccion", peso: 40, texto: "Cuidar la protección: voluntarios identificados, nunca un adulto a solas con un niño y un lugar para reportar cualquier abuso.", formas: ["identificad*", "a solas", "solo con un nino", "abuso*"] },
                { id: "dignidad", peso: 30, texto: "Respetar su dignidad: informarles, escuchar sus quejas y nada de fotos sin permiso ni preguntas innecesarias.", formas: ["inform*", "explic*", "quejas", "escuch*", "sin fotos", "nada de fotos", "no (tomar|tomaremos|tomare|habra) fotos", "fotos sin permiso", "intimidad", "privacidad", "preguntas innecesarias", "dejar* (escoger|decidir)"] },
              ],
              modelo: "Prepararé camas, baños limpios, luz de noche y al menos 15 litros de agua por persona y por día. Los voluntarios irán identificados, nunca un adulto a solas con un niño, y habrá dónde reportar un abuso. Informaré a las familias, escucharé sus quejas y no habrá fotos sin permiso.",
            },
          },
          {
            apoyo: "En un albergue, la protección es tan importante como la comida",
            ref: "Proverbios 31:8",
            clave: {
              id: "pr-obra-social-4-3-a7-2",
              tipo: "corta",
              pregunta: "Una voluntaria del albergue sospecha que un niño sufre abuso. ¿Qué deben hacer, según la lección, y por qué la protección importa tanto en un albergue?",
              ideas: [
                { id: "reportar", peso: 60, texto: "Reportarlo de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro: en Texas toda persona lo reporta de inmediato.", formas: ["de inmediato", "inmediatamente", "enseguida", "en seguida", "800 252 5400", "252 5400", "911"] },
                { id: "importante", peso: 40, texto: "Porque la protección es tan importante como la comida: los más débiles corren más peligro.", formas: ["tan importante como la comida", "como la comida", "mas debiles", "mas vulnerables", "corren mas peligro", "defender*"] },
              ],
              errores: [
                { id: "esperar", texto: "No se espera a tener pruebas: la sospecha se reporta de inmediato.", formas: ["esper* (a|hasta) tener pruebas", "esper* pruebas", "primero (investigar|averiguar|confirmar)"], anula: "reportar" },
              ],
              modelo: "Deben reportarlo de inmediato a la línea 1-800-252-5400, o al 911 si hay peligro, porque en Texas toda persona lo reporta de inmediato. En un albergue, la protección es tan importante como la comida: los más débiles corren más peligro.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Las donaciones que ayudan
    "obra-social-4-4": [
      {
        id: "a1",
        objetivo: 1,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según FEMA, ¿cuál es la forma de donar más rápida, flexible y eficaz?", reverso: "El dinero en efectivo a organizaciones reconocidas de ayuda en desastres.", apoyo: "FEMA enseña que el dinero en efectivo a organizaciones reconocidas de ayuda en desastres es la forma de donar más rápida, flexible y eficaz" },
              { frente: "Además del dinero, ¿qué artículos se donan en un desastre?", reverso: "Solo los que piden las organizaciones de ayuda.", apoyo: "Solo se donan los artículos que piden las organizaciones de ayuda" },
              { frente: "¿Qué hacen las cosas que nadie pidió?", reverso: "Llenan los almacenes y quitan tiempo a los voluntarios.", apoyo: "las cosas que nadie pidió llenan los almacenes y quitan tiempo a los voluntarios" },
              { frente: "Además de comprar lo que falta, ¿a quiénes ayuda a levantarse el dinero?", reverso: "A los negocios de la zona.", apoyo: "y además ayudan a los negocios de la zona a levantarse" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según 2 Corintios 8:12, ¿cómo recibe Dios la ofrenda?", reverso: "Según lo que cada uno puede dar.", apoyo: "Dios recibe la ofrenda según lo que cada uno puede dar" },
              { frente: "Según Proverbios 14:15, ¿qué hace el avisado?", reverso: "Mira bien sus pasos.", apoyo: "Mas el avisado mira bien sus pasos" },
              { frente: "¿Qué aparece también después de un desastre?", reverso: "Los engaños.", apoyo: "Después de un desastre aparecen también los engaños" },
              { frente: "Antes de dar, ¿qué se revisa de la organización?", reverso: "Que sea conocida y confiable.", apoyo: "Antes de dar, se revisa que la organización sea conocida y confiable" },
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
            consigna: "¿Qué tiene que haber primero para que la ofrenda sea acepta? Toca las palabras que lo dicen.",
            texto: "Porque si primero hay [[la voluntad dispuesta]], será acepta según lo que uno tiene, no según lo que no tiene",
            apoyo: "Dios recibe la ofrenda según lo que cada uno puede dar",
            ref: "2 Corintios 8:12",
            explica: "Si primero hay la voluntad dispuesta, la ofrenda «será acepta según lo que uno tiene, no según lo que no tiene»: Dios recibe la ofrenda según lo que cada uno puede dar.",
          },
          {
            consigna: "¿Qué hicieron Macedonia y Acaya para los pobres de Jerusalén? Toca las palabras que lo dicen.",
            texto: "Macedonia y Acaya tuvieron a bien [[hacer una ofrenda]] para los pobres que hay entre los santos que están en Jerusalén",
            apoyo: "La ayuda viajó en forma de ofrenda, llevada por hermanos de confianza",
            ref: "Romanos 15:26",
            explica: "Macedonia y Acaya tuvieron a bien hacer una ofrenda para los pobres de Jerusalén: la ayuda viajó en forma de ofrenda, llevada por hermanos de confianza.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una donación que estorba o una donación que ayuda? Lleva cada frase a su grupo.",
            grupos: ["La donación que estorba", "La donación que ayuda"],
            frases: [
              { texto: "Un camión de ropa usada que nadie pidió", grupo: 0 },
              { texto: "Dinero a un desconocido que llama pidiendo ayuda urgente", grupo: 0 },
              { texto: "Un fondo sin reglas en el que decide uno solo", grupo: 0 },
              { texto: "Una ofrenda enviada a una organización que trabaja en el lugar", grupo: 1 },
              { texto: "Dar por medio de la iglesia hermana", grupo: 1 },
              { texto: "Un fondo con criterios, registros y un equipo que decide", grupo: 1 },
            ],
            apoyo: "Comparación: la donación que estorba y la donación que ayuda",
            explica: "Estorban la ropa que nadie pidió, el dinero a desconocidos y un fondo sin reglas. Ayudan una ofrenda enviada a una organización que trabaja en el lugar, dar por medio de la iglesia hermana o de una organización reconocida y un fondo con criterios, registros y un equipo.",
          },
          {
            consigna: "Después de un huracán, ¿esta donación ayuda de verdad o estorba? Lleva cada frase a su grupo.",
            grupos: ["Ayuda de verdad", "Estorba"],
            frases: [
              { texto: "Dinero a una organización reconocida que trabaja en la zona", grupo: 0 },
              { texto: "Los artículos que pidió la organización de ayuda", grupo: 0 },
              { texto: "Una ofrenda con la que se compra lo que de verdad falta", grupo: 0 },
              { texto: "Cajas de cosas que nadie pidió", grupo: 1 },
              { texto: "Bolsas de ropa usada que llenan el almacén", grupo: 1 },
              { texto: "Dinero a un desconocido que pide ayuda urgente por teléfono", grupo: 1 },
            ],
            apoyo: "Solo se donan los artículos que piden las organizaciones de ayuda: las cosas que nadie pidió llenan los almacenes y quitan tiempo a los voluntarios",
            explica: "Ayudan el dinero a organizaciones reconocidas, los artículos que piden las organizaciones y lo que se compra en el lugar. Estorban las cosas que nadie pidió, que llenan los almacenes, y el dinero a desconocidos.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana te dice: Junté cinco cajas de ropa usada y zapatos para la zona del huracán. ¿Me ayudas a mandarlas?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que primero pregunte qué artículos piden; si no los piden, mejor dar dinero.", bien: true, explica: "Solo se donan los artículos que piden las organizaciones de ayuda, y FEMA enseña que el dinero a organizaciones reconocidas es la forma de donar más rápida, flexible y eficaz." },
              { texto: "Que sí, porque en un desastre cualquier cosa que llegue le sirve a alguien.", explica: "Las cosas que nadie pidió llenan los almacenes y quitan tiempo a los voluntarios." },
              { texto: "Que las lleve ella misma a la zona del huracán, para que lleguen sin intermediarios.", explica: "Las cosas que nadie pidió estorban; la ayuda que más sirve es una ofrenda enviada a una organización que trabaja en el lugar." },
              { texto: "Que mejor las guarde todas para el próximo desastre, por si acaso.", explica: "La ayuda que más sirve suele ser otra: dinero a organizaciones reconocidas, y solo los artículos que se piden." },
            ],
            apoyo: "Solo se donan los artículos que piden las organizaciones de ayuda",
            explica: "Después de un desastre muchos mandan cosas que nadie pidió, pero la ayuda que más sirve suele ser otra: dinero a organizaciones reconocidas y solo los artículos que piden.",
          },
          {
            caso: "Un hermano te escribe: Me llamó un desconocido que junta dinero urgente para las víctimas del huracán. ¿Le mando la ofrenda de la iglesia?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no: se da por medio de la iglesia hermana o de una organización reconocida.", bien: true, explica: "Dar por medio de la iglesia hermana o de una organización reconocida ayuda; darle dinero a un desconocido que llama pidiendo ayuda urgente estorba." },
              { texto: "Que sí: si la necesidad es tan urgente, no hay tiempo para revisar a quién se le da.", explica: "El que da con sabiduría revisa a quién le da, y se desconfía de los pedidos urgentes de desconocidos." },
              { texto: "Que le mande solo un poco, por si es un engaño, y que después le mande más.", explica: "Después de un desastre aparecen también los engaños: no se da dinero a desconocidos." },
              { texto: "Que le pase los datos de la cuenta de la iglesia, para que él retire lo que haga falta.", explica: "No se dan datos ni dinero a desconocidos que llaman en nombre de las víctimas." },
            ],
            apoyo: "Antes de dar, se revisa que la organización sea conocida y confiable, y se desconfía de los pedidos urgentes de desconocidos",
            ref: "Proverbios 14:15",
            explica: "«El simple todo lo cree; Mas el avisado mira bien sus pasos». Se desconfía de los pedidos urgentes de desconocidos y se da por medio de la iglesia hermana o de una organización reconocida.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre el fondo para un desastre tiene un error. Tócala.",
            frases: [
              "La ofrenda especial se anuncia para la ayuda en el huracán, no para personas en particular.",
              "Los criterios dicen que se ayuda según la necesidad, sean o no de la iglesia.",
              "El donante puede señalar su ofrenda para una familia en particular.",
              "Si la iglesia ayuda directamente, registra a quién se ayudó, por qué y con cuánto.",
            ],
            malo: 2,
            correccion: "Según la Publicación 3833 del IRS, el donante puede dar para la ayuda en un desastre, pero no puede señalar su ofrenda para una persona o una familia en particular.",
            apoyo: "el donante puede dar para la ayuda en un desastre, pero no puede señalar su ofrenda para una persona o una familia en particular",
            explica: "La Publicación 3833 del IRS dice que el donante puede dar para la ayuda en un desastre, pero no puede señalar su ofrenda para una persona o una familia en particular.",
          },
          {
            consigna: "Una de estas frases sobre cómo se maneja un fondo para un desastre tiene un error. Tócala.",
            frases: [
              "Una organización caritativa ayuda según la necesidad, con criterios objetivos y con registros.",
              "Puede dar ayuda inmediata, como cobijas o comidas calientes, sin pedir pruebas de la necesidad.",
              "Un fondo ayuda más cuando decide uno solo, sin reglas escritas.",
              "Al final, se informa a la iglesia en qué se usó la ofrenda.",
            ],
            malo: 2,
            correccion: "Un fondo sin reglas en el que decide uno solo estorba; el que ayuda tiene criterios, registros y un equipo que decide.",
            apoyo: "Estorba: un fondo sin reglas en el que decide uno solo. Ayuda: un fondo con criterios, registros y un equipo que decide",
            explica: "Según la Publicación 3833 del IRS, se ayuda según la necesidad, con criterios objetivos y con registros. Un fondo sin reglas en el que decide uno solo estorba.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Según la Publicación 3833 del IRS, la ayuda se da según la necesidad, con criterios y registros, y no se señala para una persona en particular",
            titulo: "La ofrenda para la costa",
            relato: [
              "Un huracán golpeó la costa, y tu iglesia quiere recoger dinero para ayudar a las familias afectadas. Entre ellas hay algunas de la iglesia hermana de la zona.",
              "El pastor te pide organizar el fondo con un equipo. Un hermano quiere dar una ofrenda grande, pero solo para la familia de su primo, que perdió su casa.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo anuncias la ofrenda a la iglesia?",
                opciones: [
                  { texto: "Como una ofrenda especial para la ayuda en el huracán.", bien: true, explica: "Paso 1: anunciar una ofrenda especial para la ayuda en el huracán, no para personas en particular." },
                  { texto: "Como una ofrenda para la familia del primo del hermano.", explica: "La ofrenda se anuncia para la ayuda en el huracán, no para personas en particular." },
                  { texto: "Como una colecta para cada familia que nombre un hermano.", explica: "La ofrenda especial es para la ayuda en el huracán, no para personas en particular." },
                ],
                apoyo: "Paso 1, anunciar una ofrenda especial para la ayuda en el huracán, no para personas en particular",
                explica: "La ofrenda se anuncia para la ayuda en el desastre, no para personas en particular.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices al hermano que quiere dar solo para la familia de su primo?",
                opciones: [
                  { texto: "Que puede dar para la ayuda del huracán, pero no señalarla para una familia.", bien: true, explica: "El donante puede dar para la ayuda en un desastre, pero no puede señalar su ofrenda para una persona o una familia en particular." },
                  { texto: "Que sí, y que la iglesia le entregará todo a esa familia, con su recibo y todo.", explica: "Según la Publicación 3833 del IRS, el donante no puede señalar su ofrenda para una persona o una familia en particular." },
                  { texto: "Que mejor no dé nada, porque la iglesia no recibe ofrendas de ese tipo.", explica: "Puede dar para la ayuda en el desastre: lo que no puede es señalarla para una familia en particular." },
                ],
                apoyo: "La misma publicación dice que el donante puede dar para la ayuda en un desastre, pero no puede señalar su ofrenda para una persona o una familia en particular",
                explica: "Según la Publicación 3833 del IRS, el donante puede dar para la ayuda en un desastre, pero no puede señalar su ofrenda para una persona o una familia en particular.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué criterios escribe el equipo para el fondo?",
                opciones: [
                  { texto: "Ayudar según la necesidad a las familias afectadas, sean o no de la iglesia.", bien: true, explica: "Paso 2: escribir los criterios: ayudar según la necesidad a las familias afectadas, sean o no de la iglesia." },
                  { texto: "Ayudar primero a los hermanos de la iglesia y, si sobra algo, a los demás vecinos.", explica: "La ayuda se da según la necesidad, con criterios objetivos: a las familias afectadas, sean o no de la iglesia." },
                  { texto: "Que el pastor decida solo a quién ayudar, según lo que él vea mejor.", explica: "Un fondo sin reglas en el que decide uno solo estorba: ayuda un fondo con criterios, registros y un equipo que decide." },
                ],
                apoyo: "Paso 2, escribir los criterios: ayudar según la necesidad a las familias afectadas, sean o no de la iglesia",
                explica: "La Publicación 3833 pide ayudar según la necesidad, con criterios objetivos y con registros.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, si la iglesia ayuda directamente, registrar a quién se ayudó, por qué y con cuánto",
                clave: {
                  id: "pr-obra-social-4-4-a6-1",
                  tipo: "corta",
                  pregunta: "La iglesia también ayudará directamente a algunas familias. ¿Qué datos guarda de esa ayuda, y qué hace al final con la iglesia que dio?",
                  ideas: [
                    { id: "registro", peso: 50, texto: "Registrar a quién se ayudó, por qué y con cuánto.", formas: ["registr*", "anot*", "con cuanto", "cuanto se (dio|entrego)", "por que se (ayudo|dio)"] },
                    { id: "informar", peso: 50, texto: "Informar a la iglesia en qué se usó la ofrenda y dar gracias a los que dieron.", formas: ["inform*", "en que se (uso|gasto|invirtio)", "dar gracias", "da gracias", "dara gracias", "agradec*", "rend* cuentas", "cuentas claras", "cuentas a la iglesia"] },
                  ],
                  modelo: "Guarda un registro de a quién se ayudó, por qué y con cuánto. Al final, informa a la iglesia en qué se usó la ofrenda y da gracias a los que dieron.",
                },
              },
            ],
          },
          {
            apoyo: "puede dar ayuda inmediata, como cobijas o comidas calientes, sin pedir pruebas de la necesidad",
            ref: "Proverbios 14:15",
            titulo: "El fondo después de la inundación",
            relato: [
              "Una inundación dejó sin casa a muchas familias de tu ciudad. Tu iglesia abrió un fondo para ayudarlas, y tú estás en el equipo que lo maneja.",
              "Esa misma noche llega al templo una familia que lo perdió todo, con los niños mojados y sin ningún papel.",
              "Al día siguiente, varios hermanos reciben llamadas de desconocidos que piden dinero en nombre de las víctimas.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué hacen con la familia que llegó esa noche?",
                opciones: [
                  { texto: "Darle cobijas y comida caliente, sin pedirle pruebas de su necesidad.", bien: true, explica: "Según la Publicación 3833 del IRS, se puede dar ayuda inmediata, como cobijas o comidas calientes, sin pedir pruebas de la necesidad." },
                  { texto: "Pedirle primero papeles que prueben que perdió su casa en la inundación.", explica: "La ayuda inmediata, como cobijas o comidas calientes, se da sin pedir pruebas de la necesidad." },
                  { texto: "Decirle que vuelva la próxima semana, cuando el equipo se reúna a decidir.", explica: "La ayuda inmediata no espera: cobijas o comidas calientes, sin pedir pruebas de la necesidad." },
                ],
                apoyo: "puede dar ayuda inmediata, como cobijas o comidas calientes, sin pedir pruebas de la necesidad",
                explica: "Una organización caritativa puede dar ayuda inmediata, como cobijas o comidas calientes, sin pedir pruebas de la necesidad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Quién decide a qué familias se ayuda con el fondo?",
                opciones: [
                  { texto: "Un equipo, con criterios escritos y registros.", bien: true, explica: "Ayuda un fondo con criterios, registros y un equipo que decide." },
                  { texto: "El tesorero solo, porque conoce mejor que nadie a las familias.", explica: "Un fondo sin reglas en el que decide uno solo estorba." },
                  { texto: "El primero que llegue a pedir, sin importar cómo esté su casa.", explica: "La ayuda se da según la necesidad, con criterios objetivos." },
                ],
                apoyo: "Ayuda: un fondo con criterios, registros y un equipo que decide",
                explica: "Un fondo sin reglas en el que decide uno solo estorba; ayuda un fondo con criterios, registros y un equipo que decide.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué les avisas a los hermanos sobre las llamadas?",
                opciones: [
                  { texto: "Que no den datos ni dinero a desconocidos que llamen por las víctimas.", bien: true, explica: "Paso 6: avisar a los hermanos que no den datos ni dinero a desconocidos que llamen en nombre de las víctimas." },
                  { texto: "Que den algo a cada uno que llame, porque es mejor ayudar de más que de menos.", explica: "Después de un desastre aparecen también los engaños: el que da con sabiduría revisa a quién le da." },
                  { texto: "Que les pasen los datos de la cuenta del fondo, para que les depositen.", explica: "No se dan datos ni dinero a desconocidos que llaman en nombre de las víctimas." },
                ],
                apoyo: "Paso 6, avisar a los hermanos que no den datos ni dinero a desconocidos que llamen en nombre de las víctimas",
                explica: "Después de un desastre aparecen también los engaños: se desconfía de los pedidos urgentes de desconocidos.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, enviar el dinero a la iglesia hermana o a una organización reconocida en el lugar, con un recibo",
                clave: {
                  id: "pr-obra-social-4-4-a6-2",
                  tipo: "corta",
                  pregunta: "Parte del fondo se enviará a la zona más afectada. ¿A quién se envía el dinero y cómo, según la lección?",
                  ideas: [
                    { id: "quien", peso: 50, texto: "A la iglesia hermana o a una organización reconocida que trabaja en el lugar.", formas: ["iglesia hermana", "organizacion* reconocida*", "organizacion* (conocida*|confiable*)", "organizacion* que trabaja"] },
                    { id: "recibo", peso: 50, texto: "Con un recibo.", formas: ["un recibo", "su recibo", "con recibo", "recibos", "comprobante*", "cuentas claras", "factura*"] },
                  ],
                  errores: [
                    { id: "desconocido", texto: "No se envía a desconocidos que piden ayuda urgente.", formas: ["(a|al) (un|una|cualquier) desconocido", "(envia|envian|enviar|envio|enviamos|manda|mandan|mandar|mando|mandamos) a quien (llame|pida|lo pida)"], anula: "quien" },
                  ],
                  modelo: "Se envía a la iglesia hermana o a una organización reconocida que trabaja en el lugar, y siempre con un recibo, para que la iglesia sepa en qué se usó.",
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
            apoyo: "FEMA enseña que el dinero en efectivo a organizaciones reconocidas de ayuda en desastres es la forma de donar más rápida, flexible y eficaz",
            clave: {
              id: "pr-obra-social-4-4-a7-1",
              tipo: "corta",
              pregunta: "Después de un desastre, ¿por qué suele ayudar más una ofrenda en dinero que un camión de cosas?",
              ideas: [
                { id: "fema", peso: 40, texto: "FEMA enseña que el dinero a organizaciones reconocidas es la forma de donar más rápida, flexible y eficaz.", formas: ["rapid*", "flexibl*", "eficaz*", "eficien*"] },
                { id: "compran", peso: 30, texto: "Con dinero, los que están en el lugar compran lo que de verdad falta y ayudan a los negocios de la zona.", formas: ["(compra|compran|comprar|compren|compramos|comprara|compraran)", "lo que (falta|necesitan|hace|realmente)", "de verdad falta", "negocios"] },
                { id: "almacen", peso: 30, texto: "Las cosas que nadie pidió llenan los almacenes y quitan tiempo a los voluntarios.", formas: ["almacen*", "bodega*", "quitan tiempo", "tiempo a los voluntarios", "nadie pidio", "no (pidieron|piden|pidio)"] },
              ],
              modelo: "Porque FEMA enseña que el dinero a organizaciones reconocidas es la forma de donar más rápida, flexible y eficaz: los que están en el lugar compran lo que de verdad falta. Y las cosas que nadie pidió llenan los almacenes y quitan tiempo a los voluntarios.",
            },
          },
          {
            apoyo: "Solo se donan los artículos que piden las organizaciones de ayuda",
            clave: {
              id: "pr-obra-social-4-4-a7-2",
              tipo: "corta",
              pregunta: "Tu vecino quiere llenar su camioneta con ropa usada para la zona del desastre. ¿Qué le explicas sobre las donaciones que ayudan?",
              ideas: [
                { id: "articulos", peso: 50, texto: "Solo se donan los artículos que piden las organizaciones: lo que nadie pidió llena los almacenes y quita tiempo a los voluntarios.", formas: ["solo (los|lo) que (piden|pidan|pidieron)", "articulos que (piden|pidan)", "lo que (piden|pidan) las organizaciones", "almacen*", "quit* tiempo", "nadie pidio", "no (pidieron|piden|pidio)"] },
                { id: "dinero", peso: 50, texto: "Lo mejor suele ser dinero a una organización reconocida: es más rápido, flexible y eficaz, y compra lo que de verdad falta.", formas: ["dinero", "efectivo", "ofrenda", "organizacion* reconocida*", "rapid*", "flexibl*", "eficaz*"] },
              ],
              modelo: "Le explico que solo se donan los artículos que piden las organizaciones: la ropa que nadie pidió llena los almacenes y quita tiempo a los voluntarios. Lo mejor suele ser dinero a una organización reconocida, que es más rápido, flexible y eficaz.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Responder juntos: la coordinación y la recuperación
    "obra-social-4-5": [
      {
        id: "a1",
        objetivo: 1,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuáles son las cuatro C que promueve National VOAD?", reverso: "Cooperación, comunicación, coordinación y colaboración.", apoyo: "promueve sus cuatro C: cooperación, comunicación, coordinación y colaboración" },
              { frente: "¿Con quiénes coordina la oficina de manejo de emergencias del estado?", reverso: "Con la red de organizaciones voluntarias activas en desastres de su estado.", apoyo: "Cada estado tiene su propia red de organizaciones voluntarias activas en desastres, y la oficina de manejo de emergencias del estado coordina con ellas" },
              { frente: "¿Qué pide FEMA a los voluntarios para una zona de desastre?", reverso: "Que se inscriban con una organización y esperen a que ella los envíe.", apoyo: "los voluntarios se inscriben con una organización y esperan a que ella los envíe" },
              { frente: "En la recuperación, ¿qué hace la iglesia que se queda?", reverso: "Acompaña cuando los demás ya se fueron.", apoyo: "la iglesia que se queda acompaña cuando los demás ya se fueron" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿A quiénes reúne un grupo de recuperación a largo plazo?", reverso: "A organizaciones de fe, sin fines de lucro, del gobierno, de los negocios y otras.", apoyo: "un grupo de recuperación a largo plazo reúne a representantes de organizaciones de fe, sin fines de lucro, del gobierno, de los negocios y otras" },
              { frente: "¿Para qué se forma un grupo de recuperación a largo plazo?", reverso: "Para ayudar a las familias a recuperarse.", apoyo: "para ayudar a las familias a recuperarse" },
              { frente: "¿Qué aporta la iglesia a la respuesta coordinada?", reverso: "Voluntarios, un salón, cocinas, conocimiento del barrio y la confianza de los vecinos.", apoyo: "La iglesia aporta lo que tiene: voluntarios, un salón, cocinas, conocimiento del barrio y la confianza de los vecinos" },
              { frente: "¿Cuánto dura la recuperación después de un desastre?", reverso: "Meses o años.", apoyo: "La recuperación dura meses o años" },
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
            consigna: "Completa por qué en la ayuda conviene trabajar juntos.",
            texto: "En la ayuda, trabajar juntos es más [[fuerte]] y más [[seguro]], porque si uno cae, el otro lo [[levanta]].",
            distractores: ["lento", "caro", "olvida"],
            errores: {
              lento: "Trabajar juntos es más fuerte: «Mejores son dos que uno».",
              caro: "Trabajar juntos es más seguro, porque si uno cae, el otro lo levanta.",
              olvida: "Si uno cae, el otro lo levanta: «si cayeren, el uno levantará a su compañero».",
            },
            apoyo: "En la ayuda, trabajar juntos es más fuerte y más seguro",
            ref: "Eclesiastés 4:9-10",
            explica: "«Mejores son dos que uno», porque «si cayeren, el uno levantará a su compañero». En la ayuda, trabajar juntos es más fuerte y más seguro.",
          },
          {
            consigna: "Completa lo que enseña Romanos 12:4-5 para la ayuda en un desastre.",
            texto: "En un desastre, cada iglesia y cada organización aporta lo [[suyo]], porque somos un [[cuerpo]] con muchas [[funciones]].",
            distractores: ["mismo", "edificio", "peleas"],
            errores: {
              mismo: "No todos los miembros tienen la misma función: cada uno aporta lo suyo.",
              edificio: "Romanos 12:5 dice que somos un cuerpo en Cristo.",
              peleas: "Somos un cuerpo con muchas funciones: cada iglesia y cada organización aporta lo suyo.",
            },
            apoyo: "En un desastre, cada iglesia y cada organización aporta lo suyo",
            ref: "Romanos 12:4-5",
            explica: "«No todos los miembros tienen la misma función», pero «somos un cuerpo en Cristo». En un desastre, cada iglesia y cada organización aporta lo suyo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une a cada uno con lo que hace en la respuesta a un desastre.",
            pares: [
              ["National VOAD", "Promueve las cuatro C"],
              ["La oficina de manejo de emergencias del estado", "Coordina con la red de organizaciones del estado"],
              ["FEMA", "Pide a los voluntarios no ir por cuenta propia"],
              ["El grupo de recuperación a largo plazo", "Ayuda a las familias a recuperarse"],
            ],
            apoyo: "National VOAD promueve sus cuatro C, cooperación, comunicación, coordinación y colaboración; FEMA pide no ir por cuenta propia, sino con una organización",
            explica: "National VOAD promueve las cuatro C; la oficina de manejo de emergencias del estado coordina con la red de organizaciones voluntarias de su estado; FEMA pide no ir por cuenta propia, sino con una organización; y el grupo de recuperación a largo plazo ayuda a las familias a recuperarse.",
          },
          {
            consigna: "Une cada uno con lo que dice de él la lección.",
            pares: [
              ["National VOAD", "La red de organizaciones voluntarias de los Estados Unidos"],
              ["Cada estado", "Tiene su propia red de organizaciones voluntarias"],
              ["La guía de National VOAD de 2023", "Explica qué reúne un grupo de recuperación a largo plazo"],
              ["La recuperación", "Dura meses o años"],
            ],
            apoyo: "National VOAD, la red de organizaciones voluntarias activas en desastres de los Estados Unidos",
            explica: "National VOAD es la red de organizaciones voluntarias activas en desastres de los Estados Unidos; cada estado tiene su propia red; según la guía de National VOAD de 2023, el grupo de recuperación a largo plazo reúne a muchas organizaciones; y la recuperación dura meses o años.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un diácono te dice: Nuestra iglesia puede sola con esto. No necesitamos a nadie para ayudar en la inundación.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que mejores son dos que uno, y que cada iglesia aporta lo suyo.", bien: true, explica: "«Mejores son dos que uno», porque «si cayeren, el uno levantará a su compañero»; y en un desastre cada iglesia y cada organización aporta lo suyo." },
              { texto: "Que tiene razón: si la iglesia trabaja sola, no tiene que rendirle cuentas a nadie.", explica: "En un desastre nadie puede hacerlo todo solo, ni siquiera el gobierno." },
              { texto: "Que sí, pero que pidan ayuda solo si se les acaban las provisiones.", explica: "Trabajar juntos es más fuerte y más seguro desde el principio, no solo cuando todo se acaba." },
              { texto: "Que mejor deje la ayuda al gobierno, que es el que sabe hacerlo todo.", explica: "En un desastre nadie puede hacerlo todo solo, ni siquiera el gobierno: cada uno aporta lo suyo." },
            ],
            apoyo: "En un desastre nadie puede hacerlo todo solo, ni siquiera el gobierno",
            ref: "Eclesiastés 4:9-10",
            explica: "En un desastre nadie puede hacerlo todo solo. Trabajar juntos es más fuerte y más seguro, y somos un cuerpo con muchas funciones.",
          },
          {
            caso: "Una líder de jóvenes te escribe: ¿Para qué juntarnos con otras iglesias y organizaciones? Cada una tiene su manera de ayudar.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que somos un cuerpo con muchas funciones: juntas, cada una aporta lo suyo.", bien: true, explica: "«No todos los miembros tienen la misma función», pero «somos un cuerpo en Cristo»: en un desastre, cada iglesia y cada organización aporta lo suyo." },
              { texto: "Que tiene razón: cada iglesia debe ayudar por su lado, sin mezclarse con nadie.", explica: "Las iglesias que se suman a la coordinación sirven mejor y por más tiempo." },
              { texto: "Que se junten, pero solo para que todas ayuden siempre de la misma manera.", explica: "No todos los miembros tienen la misma función: cada uno aporta lo suyo." },
              { texto: "Que se junten solo con las iglesias que piensan igual que la suya.", explica: "El grupo de recuperación reúne a organizaciones de fe, sin fines de lucro, del gobierno y de los negocios: cada una aporta lo suyo." },
            ],
            apoyo: "En un desastre, cada iglesia y cada organización aporta lo suyo",
            ref: "Romanos 12:4-5",
            explica: "Somos un cuerpo con muchas funciones: en un desastre, cada iglesia y cada organización aporta lo suyo, y las iglesias que se suman a la coordinación sirven mejor y por más tiempo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "Tres meses después de una inundación se forma un grupo de recuperación a largo plazo. ¿Qué hace la iglesia en él? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "iglesia", texto: "La iglesia", x: 50, y: 12 },
              { id: "reunion", texto: "La reunión del grupo", x: 14, y: 50 },
              { id: "salon", texto: "Su salón", x: 86, y: 50 },
              { id: "voluntarios", texto: "Voluntarios capacitados", x: 25, y: 90 },
              { id: "familias", texto: "Las familias del barrio", x: 75, y: 90 },
            ],
            enlaces: [
              { de: "iglesia", a: "reunion", relacion: "asiste a" },
              { de: "iglesia", a: "salon", relacion: "ofrece" },
              { de: "iglesia", a: "voluntarios", relacion: "forma un equipo de" },
              { de: "iglesia", a: "familias", relacion: "conecta con el grupo a" },
            ],
            distractores: ["compite con", "reemplaza a"],
            apoyo: "Paso 4, conectar a las familias del barrio con el grupo, para que reciban el acompañamiento de un caso",
            explica: "La iglesia asiste a la reunión del grupo y presenta lo que puede aportar, ofrece su salón, forma un equipo de voluntarios capacitados y conecta con el grupo a las familias del barrio. No compite con otras organizaciones: suma.",
          },
          {
            consigna: "¿Qué hace la iglesia que se suma a la respuesta coordinada? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "iglesia", texto: "La iglesia coordinada", x: 50, y: 12 },
              { id: "falta", texto: "Qué hace falta en la ciudad", x: 14, y: 50 },
              { id: "proteccion", texto: "El equipo de protección", x: 86, y: 50 },
              { id: "carga", texto: "La carga con otros", x: 25, y: 90 },
              { id: "recuperacion", texto: "La recuperación", x: 75, y: 90 },
            ],
            enlaces: [
              { de: "iglesia", a: "falta", relacion: "pregunta" },
              { de: "iglesia", a: "proteccion", relacion: "da a sus voluntarios" },
              { de: "iglesia", a: "carga", relacion: "comparte" },
              { de: "iglesia", a: "recuperacion", relacion: "sigue en" },
            ],
            distractores: ["abandona", "repite lo que dan otros"],
            apoyo: "Coordinada: pregunta qué falta y cubre ese hueco",
            explica: "La iglesia coordinada pregunta qué falta y cubre ese hueco, manda a sus voluntarios capacitados y con el equipo de protección, comparte la carga y sigue en la recuperación.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "La iglesia no compite con otras organizaciones: suma",
            ref: "Nehemías 4:19-20",
            situacion: "Tres meses después de una inundación en tu ciudad, se forma un grupo de recuperación a largo plazo. El pastor quiere que la iglesia participe, y te pide representarla.",
            escenas: [
              {
                id: "e1",
                narra: "Llega la primera reunión del grupo, con organizaciones de fe, del gobierno y de los negocios.",
                pregunta: "¿Qué haces en la reunión?",
                opciones: [
                  { texto: "Presentas lo que la iglesia puede aportar al grupo.", valor: 2, explica: "Paso 1: asistir a la reunión del grupo y presentar lo que la iglesia puede aportar.", siguiente: "e2" },
                  { texto: "Escuchas en silencio y no ofreces nada, para no comprometer a la iglesia.", valor: 1, explica: "Asistir está bien, pero se presenta lo que la iglesia puede aportar: voluntarios, un salón, cocinas y conocimiento del barrio.", siguiente: "e2" },
                  { texto: "Dices que la iglesia prefiere abrir su propio centro, sin avisar a nadie.", valor: 0, explica: "La iglesia sola abre un centro de ayuda sin avisar a nadie y repite lo que otros ya dan; la coordinada pregunta qué falta y cubre ese hueco.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes, tu iglesia nota que en su centro da lo mismo que otras dos organizaciones de la cuadra.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Preguntan en el grupo qué falta y cubren ese hueco.", valor: 2, explica: "Coordinada, la iglesia pregunta qué falta y cubre ese hueco: no compite, suma.", siguiente: "e2" },
                  { texto: "Siguen igual, porque la gente puede escoger adónde ir a buscar ayuda.", valor: 0, explica: "La iglesia sola repite lo que otros ya dan; coordinada, cubre lo que falta.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El grupo necesita voluntarios para limpiar y reparar casas dañadas por el agua.",
                pregunta: "¿Cómo responde tu iglesia?",
                opciones: [
                  { texto: "Forma un equipo capacitado y con el equipo de protección.", valor: 2, explica: "Paso 3: formar un equipo de voluntarios capacitados para la limpieza y las reparaciones, con el equipo de protección." },
                  { texto: "Manda a los primeros hermanos que puedan ir, aunque no sepan cómo hacerlo.", valor: 0, explica: "La iglesia sola manda voluntarios sin preparación a casas inseguras; la coordinada los manda capacitados y con el equipo de protección." },
                  { texto: "Manda voluntarios capacitados, pero sin el equipo de protección.", valor: 0, explica: "La capacitación no basta: los voluntarios van capacitados y también con el equipo de protección." },
                ],
              },
              {
                id: "e3",
                narra: "Pasan los meses. Una familia del barrio te cuenta en confianza lo que todavía necesita.",
                pregunta: "¿Qué haces con lo que sabes?",
                opciones: [
                  { texto: "Lo compartes con el grupo, con el permiso de la familia.", valor: 2, explica: "Paso 5: compartir con el grupo, con permiso, las necesidades que la iglesia conoce de primera mano." },
                  { texto: "Lo cuentas en la reunión con todos los detalles, sin preguntarle a la familia.", valor: 0, explica: "Las necesidades que la iglesia conoce de primera mano se comparten con el grupo con permiso." },
                  { texto: "No dices nada a nadie, aunque el grupo podría ayudar a esa familia.", valor: 1, explica: "Cuidar la confianza está bien, pero con permiso se comparte con el grupo y se conecta a la familia para que reciba el acompañamiento de un caso." },
                ],
              },
            ],
          },
          {
            apoyo: "La recuperación dura meses o años: la iglesia que se queda acompaña cuando los demás ya se fueron",
            ref: "Eclesiastés 4:9-10",
            situacion: "Una tormenta fuerte dañó muchas casas de tu ciudad. Tu iglesia quiere ayudar, y en la ciudad ya trabajan varias organizaciones que se coordinan entre sí.",
            escenas: [
              {
                id: "e1",
                narra: "Los hermanos quieren abrir enseguida en el templo un centro de ayuda con ropa y comida.",
                pregunta: "¿Qué propones primero?",
                opciones: [
                  { texto: "Preguntar a las organizaciones qué falta, para cubrir ese hueco.", valor: 2, explica: "Coordinada, la iglesia pregunta qué falta y cubre ese hueco, en vez de repetir lo que otros ya dan.", siguiente: "e2" },
                  { texto: "Abrirlo hoy mismo sin avisar a nadie, porque la gente no puede esperar.", valor: 0, explica: "La iglesia sola abre un centro de ayuda sin avisar a nadie y repite lo que otros ya dan.", siguiente: "e1b" },
                  { texto: "Abrirlo, y avisar a las organizaciones cuando ya esté funcionando.", valor: 1, explica: "Avisar está bien, pero primero se pregunta qué falta, para cubrir ese hueco.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "A la semana, el centro de la iglesia tiene ropa de sobra, y en el barrio faltan otras cosas.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Te sumas a la coordinación y preguntas qué hace falta.", valor: 2, explica: "Las iglesias que se suman a la coordinación sirven mejor y por más tiempo.", siguiente: "e2" },
                  { texto: "Pides más ropa a los hermanos, para que el centro se vea lleno.", valor: 0, explica: "La iglesia sola repite lo que otros ya dan; la coordinada pregunta qué falta y cubre ese hueco.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un mes después, tu equipo está muy cansado de atender el centro solo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Compartes la carga con las otras organizaciones del grupo.", valor: 2, explica: "Sola, la iglesia se cansa en un mes; coordinada, comparte la carga y sigue en la recuperación." },
                  { texto: "Cierras el centro: ya se hizo lo que se pudo en este primer mes.", valor: 0, explica: "La recuperación dura meses o años; coordinada, la iglesia comparte la carga y sigue." },
                  { texto: "Sigues con el mismo equipo, aunque todos estén agotados.", valor: 0, explica: "Sola, la iglesia se cansa en un mes: coordinada, comparte la carga." },
                ],
              },
              {
                id: "e3",
                narra: "Ya pasó un año. Las noticias no hablan de la tormenta, y algunas organizaciones dejaron el grupo de recuperación.",
                pregunta: "¿Qué hace tu iglesia?",
                opciones: [
                  { texto: "Sigue en las reuniones hasta que la recuperación termine.", valor: 2, explica: "Paso 6: seguir participando en las reuniones hasta que la recuperación termine. La iglesia que se queda acompaña cuando los demás ya se fueron." },
                  { texto: "Se retira también, porque si otros se van, ya no hace falta quedarse.", valor: 0, explica: "La recuperación dura meses o años: la iglesia que se queda acompaña cuando los demás ya se fueron." },
                  { texto: "Va a una reunión de vez en cuando, si no tiene otras actividades.", valor: 1, explica: "Ir a veces ayuda, pero la iglesia sigue participando en las reuniones hasta que la recuperación termine." },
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
            apoyo: "National VOAD promueve sus cuatro C, cooperación, comunicación, coordinación y colaboración",
            clave: {
              id: "pr-obra-social-4-5-a7-1",
              tipo: "corta",
              pregunta: "¿Qué promueve National VOAD, y qué es un grupo de recuperación a largo plazo?",
              ideas: [
                { id: "cuatroc", peso: 50, texto: "Promueve sus cuatro C: cooperación, comunicación, coordinación y colaboración.", formas: ["cooperacion comunicacion", "cooperacion coordinacion", "cooperacion colaboracion", "comunicacion coordinacion", "comunicacion colaboracion", "coordinacion colaboracion", "cuatro c"] },
                { id: "grupo", peso: 50, texto: "El grupo de recuperación a largo plazo reúne a organizaciones de fe, sin fines de lucro, del gobierno y de los negocios para ayudar a las familias a recuperarse.", formas: ["reune a (organizaciones|representantes|iglesias|muchas|varias)", "junta a (organizaciones|representantes|iglesias|muchas|varias)", "organizaciones de fe", "sin fines de lucro", "ayudar a las familias", "familias a recuperarse", "acompan* a las familias", "hasta que se recuperen"] },
              ],
              modelo: "National VOAD promueve sus cuatro C: cooperación, comunicación, coordinación y colaboración. Un grupo de recuperación a largo plazo reúne a organizaciones de fe, sin fines de lucro, del gobierno y de los negocios para ayudar a las familias a recuperarse.",
            },
          },
          {
            apoyo: "el grupo de recuperación a largo plazo reúne a las organizaciones de fe, sin fines de lucro, del gobierno y de los negocios para acompañar a las familias hasta que se recuperen",
            clave: {
              id: "pr-obra-social-4-5-a7-2",
              tipo: "corta",
              pregunta: "Un hermano pregunta qué es un grupo de recuperación a largo plazo y por qué la iglesia debería seguir en él. ¿Qué le explicas?",
              ideas: [
                { id: "grupo", peso: 50, texto: "Reúne a organizaciones de fe, sin fines de lucro, del gobierno y de los negocios para acompañar a las familias hasta que se recuperen.", formas: ["reune a (organizaciones|representantes|iglesias|muchas|varias)", "junta a (organizaciones|representantes|iglesias|muchas|varias)", "organizaciones de fe", "sin fines de lucro", "ayudar a las familias", "familias a recuperarse", "acompan* a las familias", "hasta que se recuperen"] },
                { id: "quedarse", peso: 50, texto: "La recuperación dura meses o años: la iglesia que se queda acompaña cuando los demás ya se fueron.", formas: ["meses o anos", "meses y anos", "dura (meses|anos|mucho)", "cuando los demas (ya|se) (se|fueron|van)", "cuando (otros|todos) se (van|fueron)", "se queda acompan*", "los demas ya se fueron"] },
              ],
              modelo: "Le explico que reúne a organizaciones de fe, sin fines de lucro, del gobierno y de los negocios para acompañar a las familias hasta que se recuperen. La recuperación dura meses o años, y la iglesia que se queda acompaña cuando los demás ya se fueron.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Prepararse y recibir al que huye
    "obra-social-4-6": [
      {
        id: "a1",
        objetivo: 1,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Para qué sirve la cadena de llamadas de la iglesia?", reverso: "Para saber cómo está cada familia de la iglesia.", apoyo: "Un equipo responsable y una cadena de llamadas para saber cómo está cada familia de la iglesia" },
              { frente: "¿Quiénes van en la lista de los más vulnerables?", reverso: "Ancianos solos, enfermos, personas con discapacidad y familias sin carro.", apoyo: "La lista de los más vulnerables: ancianos solos, enfermos, personas con discapacidad y familias sin carro" },
              { frente: "¿Cuándo se busca el contacto con las organizaciones de ayuda de la ciudad?", reverso: "Antes de que llegue el desastre.", apoyo: "El contacto con las organizaciones de ayuda de la ciudad antes de que llegue el desastre" },
              { frente: "¿Qué guía propone que cada familia prepare su propio plan?", reverso: "Cómo prepararnos para los desastres, de Tearfund.", apoyo: "como lo propone la guía Cómo prepararnos para los desastres, de Tearfund" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué guardó José en los años buenos?", reverso: "El trigo, para los años de hambre.", apoyo: "José guardó el trigo en los años buenos para los años de hambre" },
              { frente: "Según la ley, ¿cómo se tenía al extranjero que vivía entre el pueblo?", reverso: "Como a un natural, y se le amaba como a uno mismo.", apoyo: "Como a un natural de vosotros tendréis al extranjero que more entre vosotros, y lo amarás como a ti mismo" },
              { frente: "Prepararse es mayordomía. ¿Y qué es recibir al que huye?", reverso: "Obediencia.", apoyo: "Prepararse es mayordomía, y recibir al que huye es obediencia" },
              { frente: "Para los trámites de inmigración, ¿a quién se orienta a las familias?", reverso: "Solo a un abogado o a un representante acreditado, nunca a un notario.", apoyo: "para los trámites de inmigración, solo a un abogado o a un representante acreditado, nunca a un notario" },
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
            consigna: "José aconsejó juntar la provisión de los años buenos. ¿Para cuándo debía estar en depósito? Toca las palabras que lo dicen.",
            texto: "en depósito para el país, para [[los siete años de hambre]]",
            apoyo: "José aconsejó que se juntara la provisión de los años buenos",
            ref: "Génesis 41:36",
            explica: "José aconsejó juntar la provisión de los años buenos para que estuviera «en depósito para el país, para los siete años de hambre». Prepararse no es falta de fe: es mayordomía.",
          },
          {
            consigna: "Por haberse preparado, ¿qué dijo José que pasaría con el país? Toca las palabras que lo dicen.",
            texto: "el país [[no perecerá de hambre]]",
            apoyo: "Prepararse no es falta de fe: es mayordomía",
            ref: "Génesis 41:36",
            explica: "Por haberse preparado, «el país no perecerá de hambre». José guardó en los años buenos para los de hambre: prepararse es mayordomía.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es la iglesia que improvisa o la iglesia preparada? Lleva cada frase a su grupo.",
            grupos: ["La iglesia que improvisa", "La iglesia preparada"],
            frases: [
              { texto: "Después del desastre, nadie sabe cómo están los ancianos", grupo: 0 },
              { texto: "Busca agua cuando ya no hay", grupo: 0 },
              { texto: "Recibe a las familias que llegan sin saber qué hacer", grupo: 0 },
              { texto: "Su cadena de llamadas encuentra a los ancianos en una hora", grupo: 1 },
              { texto: "Tiene lo necesario guardado", grupo: 1 },
              { texto: "Tiene un equipo de bienvenida y una lista de recursos", grupo: 1 },
            ],
            apoyo: "Comparación: la iglesia que improvisa y la iglesia preparada",
            explica: "La iglesia que improvisa no sabe cómo están los ancianos, busca agua cuando ya no hay y no sabe qué hacer con las familias que llegan. La preparada tiene una cadena de llamadas, lo necesario guardado y un equipo de bienvenida con una lista de recursos.",
          },
          {
            consigna: "¿En qué parte del plan de la iglesia va cada cosa? Lleva cada frase a su grupo.",
            grupos: ["La lista de los más vulnerables", "Lo necesario guardado", "El plan para el templo"],
            frases: [
              { texto: "Los ancianos solos", grupo: 0 },
              { texto: "Las personas con discapacidad", grupo: 0 },
              { texto: "Las familias sin carro", grupo: 0 },
              { texto: "Linternas y un botiquín", grupo: 1 },
              { texto: "Copias de los documentos importantes", grupo: 1 },
              { texto: "Qué se protege del edificio", grupo: 2 },
              { texto: "Quién revisa el edificio después del desastre", grupo: 2 },
              { texto: "Cómo se usaría el salón como albergue", grupo: 2 },
            ],
            apoyo: "La iglesia preparada tiene un equipo, una cadena de llamadas, la lista de los más vulnerables, lo necesario guardado, un plan para el templo y el contacto con las organizaciones de la ciudad",
            explica: "En la lista de los más vulnerables van los ancianos solos, los enfermos, las personas con discapacidad y las familias sin carro; lo necesario guardado es agua, alimentos, linternas, un botiquín y copias de los documentos; y el plan para el templo dice qué se protege, quién lo revisa y cómo se usaría como albergue.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana te dice: Guardar agua y linternas en la iglesia es falta de fe. Si confiamos en Dios, él nos cuidará.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que prepararse no es falta de fe, sino mayordomía, como hizo José.", bien: true, explica: "José guardó el trigo en los años buenos para los años de hambre, y Egipto no pereció. Prepararse no es falta de fe: es mayordomía." },
              { texto: "Que tiene razón: el que confía en Dios no necesita guardar nada para mañana.", explica: "Prepararse no es falta de fe: José guardó en los años buenos, y el país no pereció de hambre." },
              { texto: "Que es mejor esperar al desastre y buscar el agua cuando haga falta.", explica: "La iglesia que improvisa busca agua cuando ya no hay; la preparada tiene lo necesario guardado." },
              { texto: "Que guarde solo lo suyo en su casa, y que la iglesia no se prepare.", explica: "La iglesia también se prepara: con un equipo, una lista de los más vulnerables y lo necesario guardado." },
            ],
            apoyo: "Prepararse no es falta de fe: es mayordomía",
            ref: "Génesis 41:35-36",
            explica: "Prepararse es mayordomía: José guardó la provisión de los años buenos, y el país no pereció de hambre.",
          },
          {
            caso: "Un joven de tu grupo te pregunta: Si en Egipto había abundancia, ¿por qué José guardaba el trigo?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Porque en los años buenos se preparó para los años de hambre.", bien: true, explica: "José guardó el trigo en los años buenos para los años de hambre, y Egipto no pereció." },
              { texto: "Porque quería hacerse rico vendiendo el trigo a los demás pueblos.", explica: "José aconsejó que la provisión estuviera en depósito para el país, para los siete años de hambre." },
              { texto: "Porque le faltaba fe en que Dios mandaría la lluvia al año siguiente.", explica: "Prepararse no es falta de fe: es mayordomía." },
              { texto: "Porque el faraón no le dejaba repartir el trigo entre la gente.", explica: "La provisión se guardó en depósito para el país, para los siete años de hambre: por eso el país no pereció." },
            ],
            apoyo: "José guardó el trigo en los años buenos para los años de hambre, y Egipto no pereció",
            ref: "Génesis 41:35-36",
            explica: "José aconsejó juntar la provisión de los años buenos para los siete años de hambre; por haberse preparado, el país no pereció. Prepararse es mayordomía.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña la lección sobre el que llega huyendo.",
            texto: "El que llega huyendo es un [[prójimo]], y la iglesia lo [[recibe]] con amor, recordando que Jesús también fue llevado a [[Egipto]] cuando era niño.",
            distractores: ["estorbo", "rechaza", "Roma"],
            errores: {
              estorbo: "El que llega huyendo no es una carga: es un prójimo.",
              rechaza: "La Biblia pide amar al extranjero como a uno mismo: la iglesia lo recibe con amor.",
              Roma: "José tomó de noche al niño y a su madre, y se fue a Egipto.",
            },
            apoyo: "El que llega huyendo no es una carga: es un prójimo",
            ref: "Levítico 19:34",
            explica: "La ley pedía amar al extranjero como a uno mismo: el que llega huyendo no es una carga, es un prójimo. Y Jesús también fue llevado a Egipto cuando era niño.",
          },
          {
            consigna: "Completa lo que enseña Mateo 2:14 sobre Jesús.",
            texto: "Jesús conoció en su [[infancia]] lo que es [[huir]] para salvar la [[vida]].",
            distractores: ["vejez", "pecar", "riqueza"],
            errores: {
              vejez: "Jesús conoció en su infancia lo que es huir: José lo llevó a Egipto cuando era niño.",
              pecar: "José tomó de noche al niño y a su madre, y se fue a Egipto: Jesús conoció lo que es huir.",
              riqueza: "Jesús conoció lo que es huir para salvar la vida.",
            },
            apoyo: "Jesús conoció en su infancia lo que es huir para salvar la vida",
            ref: "Mateo 2:14",
            explica: "José, el esposo de María, «tomó de noche al niño y a su madre, y se fue a Egipto». Jesús conoció en su infancia lo que es huir para salvar la vida.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El que llega huyendo no es una carga: es un prójimo",
            ref: "Levítico 19:34",
            titulo: "La familia Morales llega a la iglesia",
            relato: [
              "Varias familias llegaron a tu ciudad huyendo de un desastre en su país y de la violencia. Un domingo, la familia Morales entra por primera vez a tu iglesia y no conoce a nadie.",
              "Tú coordinas el equipo de bienvenida. Los niños todavía no van a la escuela, y el papá pregunta adónde puede ir para arreglar sus papeles de inmigración.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo los recibes ese domingo?",
                opciones: [
                  { texto: "Con calidez, por su nombre, y escuchando sin forzarlos a contar su historia.", bien: true, explica: "Paso 1: recibirlas con calidez, por su nombre, y escuchar su historia sin forzarlas a contarla." },
                  { texto: "Pidiéndoles que cuenten todo lo que vivieron, para saber bien cómo ayudarlos.", explica: "Se escucha su historia sin forzarlas a contarla." },
                  { texto: "Dándoles una lista de requisitos que deben cumplir para recibir ayuda.", explica: "Se las recibe con calidez, por su nombre: el que llega huyendo no es una carga, es un prójimo." },
                ],
                apoyo: "Paso 1, recibirlas con calidez, por su nombre, y escuchar su historia sin forzarlas a contarla",
                explica: "Se recibe a las familias con calidez, por su nombre, y se escucha su historia sin forzarlas a contarla.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Con qué los ayudas primero?",
                opciones: [
                  { texto: "Con comida, ropa de temporada y orientación sobre la escuela y las clínicas.", bien: true, explica: "Paso 2: ayudarlas con lo urgente: comida, ropa de temporada y orientación sobre la escuela de los niños y las clínicas." },
                  { texto: "Con un curso bíblico de varias semanas, y solo después con lo que les haga falta.", explica: "Primero se ayuda con lo urgente, y la fe no se pone como condición de la ayuda." },
                  { texto: "Con dinero en efectivo cada semana, sin preguntarles qué necesitan.", explica: "Primero se ayuda con lo urgente: comida, ropa de temporada y orientación sobre la escuela y las clínicas." },
                ],
                apoyo: "Paso 2, ayudarlas con lo urgente: comida, ropa de temporada y orientación sobre la escuela de los niños y las clínicas",
                explica: "Primero se ayuda con lo urgente: comida, ropa de temporada y orientación sobre la escuela de los niños y las clínicas.",
              },
              {
                tipo: "situacion",
                pregunta: "El papá pregunta adónde ir para sus trámites de inmigración. ¿Qué le dices?",
                opciones: [
                  { texto: "Que vaya solo con un abogado o con un representante acreditado, nunca con un notario.", bien: true, explica: "Para los trámites de inmigración se orienta solo a un abogado o a un representante acreditado, nunca a un notario." },
                  { texto: "Que un notario del barrio se los arregla rápido y barato, como a muchas otras familias.", explica: "Para los trámites de inmigración, nunca a un notario: solo a un abogado o a un representante acreditado." },
                  { texto: "Que el pastor le dirá qué hacer con su caso, porque conoce bien esos trámites.", explica: "En los temas de inmigración, la iglesia orienta, pero no da consejos legales." },
                ],
                apoyo: "Paso 4, orientarlas a las organizaciones que ayudan a los recién llegados y, para los trámites de inmigración, solo a un abogado o a un representante acreditado, nunca a un notario",
                explica: "Para los trámites de inmigración se orienta solo a un abogado o a un representante acreditado, nunca a un notario. La iglesia orienta, pero no da consejos legales.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Quién acompañará a los Morales en los primeros meses?",
                opciones: [
                  { texto: "Una familia de la iglesia que los acompañe durante los primeros meses.", bien: true, explica: "Paso 3: presentarles a una familia de la iglesia que las acompañe durante los primeros meses." },
                  { texto: "Nadie: ya recibieron la ayuda urgente y ahora deben arreglárselas solos.", explica: "Se les presenta una familia de la iglesia que las acompañe durante los primeros meses." },
                  { texto: "Cualquier hermano que tenga un rato libre, cuando se acuerde de ellos.", explica: "Una familia de la iglesia las acompaña durante los primeros meses." },
                ],
                apoyo: "Paso 3, presentarles a una familia de la iglesia que las acompañe durante los primeros meses",
                explica: "Se les presenta una familia de la iglesia que las acompañe durante los primeros meses.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, invitarlas con amor a la vida de la iglesia, sin poner la fe como condición de la ayuda",
                clave: {
                  id: "pr-obra-social-4-6-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cómo invitas a los Morales a la vida de la iglesia, y por qué los recibe la iglesia así?",
                  ideas: [
                    { id: "condicion", peso: 50, texto: "Con amor, sin poner la fe como condición de la ayuda.", formas: ["sin (poner|exigir|pedir) (la|su) fe", "sin condicion*", "no (es|sea|como) condicion", "no (depende|dependera) de", "no (tienen|tendran|tiene) que (venir|creer|asistir|ir)", "aunque no (vengan|crean|quieran)", "sin obligar*", "sin presion*", "sin presionar*"] },
                    { id: "projimo", peso: 50, texto: "Porque la Biblia manda amar al extranjero como a uno mismo: el que llega huyendo no es una carga, es un prójimo.", formas: ["projimo", "como a uno mismo", "como a si mismo", "como a si misma", "como a nosotros mismos", "como a ti mismo", "ama* al extranjero", "no (es|son) una carga", "fue llevado a egipto", "huir para salvar"] },
                  ],
                  errores: [
                    { id: "condicionar", texto: "La ayuda no pone la fe como condición.", formas: ["solo si (vienen|creen|van|asisten)", "a cambio de (venir|ir|asistir|creer)", "tienen que (venir|ir|asistir|creer)"], anula: "condicion" },
                  ],
                  modelo: "Los invito con amor a la vida de la iglesia, sin poner la fe como condición de la ayuda. La iglesia los recibe así porque la ley manda amar al extranjero como a uno mismo: el que llega huyendo no es una carga, es un prójimo.",
                },
              },
            ],
          },
          {
            apoyo: "Recibir con amor y con prudencia a las personas que llegan huyendo de un desastre o de la violencia",
            ref: "Mateo 2:14",
            titulo: "Una madre que llega huyendo",
            relato: [
              "Una madre llega con sus tres hijos a tu ciudad, huyendo de la violencia después de un desastre en su país. Una vecina la trae a la iglesia un miércoles.",
              "Necesita trabajo, no habla inglés y está muy cansada. Un hermano le promete que, si viene al culto cada semana, la iglesia le pagará la renta.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "La señora no quiere hablar de lo que vivió. ¿Qué haces?",
                opciones: [
                  { texto: "Respetas su silencio y la escuchas cuando ella quiera contar.", bien: true, explica: "Se escucha su historia sin forzarla a contarla." },
                  { texto: "Insistes con cariño, porque hablar de todo le hará bien enseguida.", explica: "Se escucha su historia sin forzarla a contarla." },
                  { texto: "Le pides que lo cuente en el culto, para que la iglesia ore por ella.", explica: "Su historia se escucha sin forzarla a contarla, y menos delante de todos." },
                ],
                apoyo: "escuchar su historia sin forzarlas a contarla",
                explica: "Se recibe con calidez, por su nombre, y se escucha su historia sin forzarla a contarla.",
              },
              {
                tipo: "situacion",
                pregunta: "Para que salga adelante con dignidad, ¿qué le ofrece la iglesia?",
                opciones: [
                  { texto: "Clases de inglés y una bolsa de trabajo.", bien: true, explica: "Paso 5: ofrecer clases de inglés y una bolsa de trabajo, para que salgan adelante con dignidad." },
                  { texto: "Una despensa cada semana, para siempre, sin buscar nada más.", explica: "La ayuda urgente es el comienzo: las clases de inglés y la bolsa de trabajo ayudan a salir adelante con dignidad." },
                  { texto: "Que se quede en el templo mientras otros resuelven todo por ella.", explica: "Las clases de inglés y la bolsa de trabajo la ayudan a salir adelante con dignidad." },
                ],
                apoyo: "Paso 5, ofrecer clases de inglés y una bolsa de trabajo, para que salgan adelante con dignidad",
                explica: "Las clases de inglés y la bolsa de trabajo ayudan a que salgan adelante con dignidad.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con lo que el hermano le prometió sobre la renta?",
                opciones: [
                  { texto: "Le explicas al hermano que la ayuda no tiene la fe como condición.", bien: true, explica: "Paso 6: invitarlas con amor a la vida de la iglesia, sin poner la fe como condición de la ayuda." },
                  { texto: "Lo apoyas, porque así ella viene al culto cada semana y la iglesia la ayuda.", explica: "La fe no se pone como condición de la ayuda." },
                  { texto: "Le dices a la señora que la ayuda depende de que se bautice pronto.", explica: "Se la invita con amor a la vida de la iglesia, sin poner la fe como condición de la ayuda." },
                ],
                apoyo: "Paso 6, invitarlas con amor a la vida de la iglesia, sin poner la fe como condición de la ayuda",
                explica: "Se invita con amor a la vida de la iglesia, sin poner la fe como condición de la ayuda.",
              },
              {
                tipo: "explica",
                apoyo: "Jesús conoció en su infancia lo que es huir para salvar la vida",
                clave: {
                  id: "pr-obra-social-4-6-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué te recuerdan Mateo 2:14 y Levítico 19:34 para recibir a esta madre y a sus hijos?",
                  ideas: [
                    { id: "egipto", peso: 50, texto: "Que Jesús también fue llevado a Egipto cuando era niño: conoció lo que es huir para salvar la vida.", formas: ["egipto", "huir para salvar", "salvar la vida", "jesus (tambien|huyo|tuvo)", "jesus de nino", "cuando era nino"] },
                    { id: "amor", peso: 50, texto: "Que al extranjero se le ama como a uno mismo: no es una carga, es un prójimo.", formas: ["como a uno mismo", "como a si mismo", "como a si misma", "como a mi mismo", "como a ti mismo", "como a nosotros mismos", "projimo", "no (es|son) una carga", "como a un natural", "ama* al extranjero"] },
                  ],
                  modelo: "Mateo 2:14 me recuerda que Jesús también fue llevado a Egipto cuando era niño: conoció lo que es huir para salvar la vida. Y Levítico 19:34 manda amar al extranjero como a uno mismo: esta madre no es una carga, es un prójimo.",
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
            apoyo: "La iglesia preparada tiene un equipo, una cadena de llamadas, la lista de los más vulnerables, lo necesario guardado, un plan para el templo y el contacto con las organizaciones de la ciudad",
            ref: "Génesis 41:35-36",
            clave: {
              id: "pr-obra-social-4-6-a7-1",
              tipo: "corta",
              pregunta: "Escribe los puntos principales del plan de tu iglesia para un desastre.",
              ideas: [
                { id: "equipo", peso: 35, texto: "Un equipo responsable y una cadena de llamadas para saber cómo está cada familia.", formas: ["cadena de llamadas", "llamadas", "equipo responsable", "un equipo"] },
                { id: "lista", peso: 35, texto: "La lista de los más vulnerables y lo necesario guardado: agua, alimentos, linternas y un botiquín.", formas: ["vulnerables", "ancianos", "discapacidad", "sin carro", "guardad*", "linternas", "botiquin", "provisiones"] },
                { id: "templo", peso: 30, texto: "El plan para el templo y el contacto con las organizaciones de ayuda de la ciudad antes del desastre.", formas: ["templo", "albergue", "organizaciones", "contacto"] },
              ],
              modelo: "Nuestro plan tendrá un equipo responsable y una cadena de llamadas, la lista de los más vulnerables, agua, alimentos, linternas y un botiquín guardados, un plan para el templo y el contacto con las organizaciones de ayuda de la ciudad.",
            },
          },
          {
            apoyo: "El plan para el templo: qué se protege, quién lo revisa después y cómo se usaría como albergue, de acuerdo con la organización que coordina",
            clave: {
              id: "pr-obra-social-4-6-a7-2",
              tipo: "corta",
              pregunta: "Tu pastor te pide un plan para que la iglesia no tenga que improvisar en el próximo desastre. ¿Qué pondrás en él?",
              ideas: [
                { id: "personas", peso: 40, texto: "Un equipo con una cadena de llamadas y la lista de los más vulnerables, para saber cómo está cada familia.", formas: ["cadena de llamadas", "llamadas", "vulnerables", "ancianos", "discapacidad", "sin carro", "un equipo"] },
                { id: "guardado", peso: 30, texto: "Lo necesario guardado: agua, alimentos, linternas, un botiquín y copias de los documentos.", formas: ["guardad*", "linternas", "botiquin", "documentos", "provisiones"] },
                { id: "templo", peso: 30, texto: "El plan para el templo, el contacto con las organizaciones de la ciudad y enseñar a las familias a hacer su plan.", formas: ["templo", "albergue", "organizaciones", "contacto", "su propio plan", "plan familiar", "tearfund"] },
              ],
              modelo: "Pondré un equipo con una cadena de llamadas y la lista de los más vulnerables; agua, alimentos, linternas y un botiquín guardados; el plan para el templo; el contacto con las organizaciones de la ciudad, y enseñaremos a cada familia a hacer su plan.",
            },
          },
        ],
      },
    ],
  },
};
