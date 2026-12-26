/**
 * Las prácticas de la materia `intercesion-2` (especialidad Intercesión y oración): la intercesión bíblica. Hechas solo
 * con lo que dice cada lección (server/academia/contenido/intercesion-2.ts), con la guía de docs/academia-practicas.md.
 *
 * En las situaciones, quien decide dirige un grupo de intercesión o recibe los pedidos de oración, y las buenas opciones
 * son las de la lección: ponerse en la brecha por medio de Cristo, el único mediador; acercarse con humildad y
 * perseverancia, apoyado en el carácter, la obra y las promesas de Dios; incluirse en la confesión; orar y después
 * actuar; y guardar lo que se confía en oración (Proverbios 11:13), sin añadir otros límites que la lección no da.
 * Nada pregunta por la sanidad divina ni por la oración en lenguas (Pablo pide orar «en el Espíritu»): la lección los
 * deja para la declaración de fe por confirmar. De «Jehová se arrepintió» solo se pregunta lo que la lección afirma sin reservas: que
 * no significa que Dios cambie de carácter ni que se equivoque, y que Dios había decidido obrar por medio de la oración.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_INTERCESION_2: PracticasMateria = {
  materia: "intercesion-2",
  mision: {
    titulo: "En la brecha por los tuyos",
    intro:
      "Tu pastor te pidió dirigir el grupo de intercesión de la iglesia y recibir los pedidos de oración que llegan cada semana. Antes de empezar, vas a aprender de los intercesores de la Biblia: qué es ponerse en la brecha, cómo rogaron Abraham por Sodoma y Moisés por el pueblo, cómo oraron Samuel, Daniel y Nehemías, y cómo intercede Cristo, el único mediador. Repasa las seis lecciones para guiar al grupo: por quiénes orar, cómo orar y cómo cuidar lo que te confían.",
    cierre:
      "Ya puedes ponerte en la brecha: orar delante de Dios a favor de otros, apoyado en quién es Dios, con humildad y perseverancia, incluyéndote en la confesión y poniéndote a trabajar. No eres mediador: te unes a la intercesión de Cristo, que ya ora por los suyos. Y lo que te confían en oración, lo guardas con fidelidad. Dios todavía busca a alguien que se ponga en la brecha.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Ponerse en la brecha
    "intercesion-2-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué es interceder?", reverso: "Orar delante de Dios a favor de otros.", apoyo: "Interceder es orar delante de Dios a favor de otros" },
              { frente: "En tiempos de Ezequiel, ¿a quién buscó Dios?", reverso: "A alguien que se parara a favor de su pueblo.", apoyo: "En tiempos de Ezequiel, Dios buscó a alguien que se parara a favor de su pueblo" },
              { frente: "¿Qué pide Pablo que se haga por todos los hombres?", reverso: "Rogativas, oraciones, peticiones y acciones de gracias.", apoyo: "Pablo pide rogativas, oraciones, peticiones y acciones de gracias por todos los hombres" },
              { frente: "¿La intercesión es solo para los que tienen un don especial?", reverso: "No: es para todos los creyentes.", apoyo: "La intercesión no es solo para unos pocos con un don especial: es para todos los creyentes" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué significa ponerse en la brecha?", reverso: "Ponerse delante de Dios a favor de otros, como quien cubre el hueco de una muralla.", apoyo: "Interceder es eso: ponerse delante de Dios a favor de otros, como quien cubre el hueco de una muralla" },
              { frente: "¿Por qué pide Pablo orar por todos los hombres?", reverso: "Porque Dios quiere que todos los hombres sean salvos.", apoyo: "Nace del deseo de Dios de que todos sean salvos" },
              { frente: "¿Cuántos mediadores hay entre Dios y los hombres?", reverso: "Uno solo: Jesucristo hombre.", apoyo: "Descansa en Cristo, el único mediador" },
              { frente: "Además de todos los hombres, ¿por quiénes pide Pablo orar?", reverso: "Por las autoridades: los reyes y los que están en eminencia.", apoyo: "Es por todos los hombres, también por las autoridades" },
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
            consigna: "Completa qué es interceder.",
            texto: "Interceder es [[orar]] delante de Dios a favor de otros: es ponerse en la [[brecha]], como quien cubre el [[hueco]] de una muralla.",
            distractores: ["callar", "sombra", "adorno"],
            errores: {
              callar: "Interceder es orar delante de Dios a favor de otros.",
              sombra: "La imagen es la brecha: ponerse en la brecha, como quien cubre el hueco de una muralla.",
              adorno: "El que intercede es como quien cubre el hueco de una muralla.",
            },
            apoyo: "Es ponerse en la brecha, como quien cubre el hueco de una muralla",
            ref: "Ezequiel 22:30",
            explica: "Interceder es orar delante de Dios a favor de otros: ponerse en la brecha, como quien cubre el hueco de una muralla.",
          },
          {
            consigna: "Completa lo que pide Pablo, y por qué.",
            texto: "Pablo pide [[rogativas]], oraciones, peticiones y acciones de [[gracias]] por todos los hombres, porque Dios quiere que todos sean [[salvos]].",
            distractores: ["quejas", "reproches", "juzgados"],
            errores: {
              quejas: "Pablo pide rogativas, oraciones, peticiones y acciones de gracias, no quejas.",
              reproches: "La intercesión incluye pedir y también dar gracias.",
              juzgados: "Dios quiere que todos los hombres sean salvos y vengan al conocimiento de la verdad.",
            },
            apoyo: "Pablo pide rogativas, oraciones, peticiones y acciones de gracias por todos los hombres, porque Dios quiere que todos sean salvos",
            ref: "1 Timoteo 2:1-5",
            explica: "Pablo pide rogativas, oraciones, peticiones y acciones de gracias por todos los hombres, porque Dios quiere que todos sean salvos: el que intercede se une al deseo de Dios por el mundo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "En tiempos de Ezequiel, ¿qué buscaba Dios que hiciera un hombre? Toca las palabras que lo dicen.",
            texto: "Y busqué entre ellos hombre que [[hiciese vallado]] y que [[se pusiese en la brecha]] delante de mí, a favor de la tierra",
            apoyo: "En tiempos de Ezequiel, Dios buscó a alguien que se parara a favor de su pueblo",
            ref: "Ezequiel 22:30",
            explica: "Dios buscó un hombre que hiciese vallado y que se pusiese en la brecha delante de él, a favor de la tierra. Y añade con tristeza que no lo halló.",
          },
          {
            consigna: "¿Delante de quién y a favor de qué se pone en la brecha el que intercede? Toca las palabras que lo dicen.",
            texto: "y que se pusiese en la brecha [[delante de mí]], [[a favor de la tierra]]",
            apoyo: "Interceder es eso: ponerse delante de Dios a favor de otros, como quien cubre el hueco de una muralla",
            ref: "Ezequiel 22:30",
            explica: "Dios dice delante de mí, a favor de la tierra: el que se pone en la brecha está delante de Dios y a favor de otros.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una joven nueva en el grupo de intercesión te dice: Oigo que hay que ponerse en la brecha, pero no entiendo qué quiere decir.",
            pregunta: "¿Qué le explicas?",
            opciones: [
              { texto: "Que es orar delante de Dios por otros, como quien cubre el hueco de un muro.", bien: true, explica: "Interceder es ponerse delante de Dios a favor de otros, como quien cubre el hueco de una muralla." },
              { texto: "Que es pararse frente a los que pecan, para reprenderlos hasta que cambien de vida.", explica: "El que está en la brecha se pone delante de Dios a favor de otros, no frente a ellos para reprenderlos." },
              { texto: "Que es alejarse de los que viven mal, para que su pecado no nos alcance a nosotros.", explica: "Es lo contrario: el que se pone en la brecha se para a favor de otros, como quien cubre el hueco de una muralla." },
              { texto: "Que es una tarea para unos pocos con un don especial, y no para todo creyente.", explica: "La intercesión no es solo para unos pocos con un don especial: es para todos los creyentes." },
            ],
            apoyo: "Es ponerse en la brecha, como quien cubre el hueco de una muralla",
            ref: "Ezequiel 22:30",
            explica: "Cuando una muralla tenía un hueco, alguien tenía que pararse allí para defender la ciudad. Así el que intercede se pone delante de Dios a favor de otros.",
          },
          {
            caso: "Un hermano del grupo de intercesión te dice: Mi barrio está tan mal que ya no vale la pena orar por él; que Dios haga lo que quiera.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que Dios aún busca a alguien que se ponga en la brecha por su barrio.", bien: true, explica: "En tiempos de Ezequiel, Dios buscó a alguien que se pusiese en la brecha, y no lo halló. Dios todavía busca a alguien." },
              { texto: "Que tiene razón: hay lugares por los que ya no vale la pena interceder.", explica: "Dios buscó a alguien que se pusiese en la brecha a favor de la tierra: todavía lo busca." },
              { texto: "Que mejor ore solo por los de la iglesia, que sí quieren cambiar de vida.", explica: "La intercesión es por todos los hombres, porque Dios quiere que todos sean salvos." },
              { texto: "Que espere a que el barrio mejore un poco, y que entonces ore por él.", explica: "Cuando una muralla tenía un hueco, alguien tenía que pararse allí: la brecha se cubre cuando hay un hueco." },
            ],
            apoyo: "Dios todavía busca a alguien que se ponga en la brecha",
            ref: "Ezequiel 22:30",
            explica: "En tiempos de Ezequiel, Dios buscó a alguien que se pusiese en la brecha a favor de la tierra, y no lo halló. Dios todavía busca a alguien que se ponga en la brecha.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el intercesor y el único mediador: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Hay un solo mediador entre Dios y los hombres: Jesucristo hombre.", verdad: true, explica: "La Biblia es clara: «hay un solo Dios, y un solo mediador entre Dios y los hombres, Jesucristo hombre».", apoyo: "«hay un solo Dios, y un solo mediador entre Dios y los hombres, Jesucristo hombre»", ref: "1 Timoteo 2:5" },
              { texto: "Al orar por otros, el creyente se convierte en su mediador ante Dios.", verdad: false, explica: "Orar por otros no convierte al creyente en mediador: oramos por medio de Cristo, nunca en su lugar.", apoyo: "Orar por otros no convierte al creyente en mediador", ref: "1 Timoteo 2:5" },
              { texto: "El creyente intercede por otros por medio de Cristo.", verdad: true, explica: "El creyente no es mediador: intercede por medio de Cristo, el único mediador.", apoyo: "El creyente no es mediador: intercede por medio de Cristo, el único mediador" },
            ],
          },
          {
            consigna: "Sobre la intercesión que descansa en Cristo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El intercesor ora en lugar de Cristo cuando alguien no sabe orar.", verdad: false, explica: "Oramos por otros por medio de Cristo, nunca en su lugar.", apoyo: "Oramos por otros por medio de Cristo, nunca en su lugar" },
              { texto: "La intercesión del creyente descansa en Cristo, el único mediador.", verdad: true, explica: "Interceder es ponerse en la brecha, y esa intercesión descansa en Cristo, el único mediador.", apoyo: "Reconocer que Cristo es el único mediador y que la intercesión del creyente descansa en él" },
              { texto: "Los que oran mucho por otros llegan a ser mediadores entre Dios y los hombres.", verdad: false, explica: "Hay un solo mediador entre Dios y los hombres, Jesucristo hombre: el intercesor no es mediador, ore lo que ore.", apoyo: "El intercesor no es mediador", ref: "1 Timoteo 2:5" },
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
            apoyo: "Oramos por otros por medio de Cristo, nunca en su lugar",
            ref: "1 Timoteo 2:1-5",
            situacion: "Diriges el grupo de intercesión de tu iglesia. Esta noche llegan pedidos de oración, y también vienen algunos visitantes.",
            escenas: [
              {
                id: "e1",
                narra: "Una visitante te dice: Usted que es intercesor, hable con Dios en mi lugar, porque a mí no me escucha.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que orarás por ella por medio de Cristo, el único mediador.", valor: 2, explica: "Oramos por otros por medio de Cristo, nunca en su lugar: hay un solo mediador entre Dios y los hombres.", siguiente: "e2" },
                  { texto: "Que sí: tú hablarás con Dios en su lugar, porque a ti te escucha.", valor: 0, explica: "Orar por otros no convierte al creyente en mediador: hay un solo mediador, Jesucristo hombre.", siguiente: "e1b" },
                  { texto: "Que con gusto orarás por ella, y no le aclaras nada más.", valor: 1, explica: "Orar por ella está bien, pero conviene aclararle que el intercesor no es mediador: oramos por medio de Cristo.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Días después, la visitante te pide otra vez que hables tú con Dios por ella, porque cree que solo así la oye.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le explicas que hay un solo mediador, Jesucristo, y oras con ella.", valor: 2, explica: "Hay un solo mediador entre Dios y los hombres, Jesucristo hombre: el creyente intercede por medio de él.", siguiente: "e2" },
                  { texto: "Aceptas ese lugar, porque así ella sigue viniendo al grupo de oración.", valor: 0, explica: "El intercesor no es mediador: oramos por otros por medio de Cristo, nunca en su lugar.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un hermano del grupo pregunta: Si Cristo es el único mediador, ¿para qué oramos nosotros por otros?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que la Biblia manda orar unos por otros, siempre por medio de Cristo.", valor: 2, explica: "Santiago anima a toda la iglesia a orar unos por otros, y oramos por otros por medio de Cristo, nunca en su lugar." },
                  { texto: "Que tiene razón: si Cristo es el mediador, no hace falta orar por nadie.", valor: 0, explica: "Pablo pone la oración por otros en primer lugar, y Santiago anima a toda la iglesia a orar unos por otros." },
                  { texto: "Que oramos porque Pablo lo pide, aunque no sabes cómo se une con Cristo.", valor: 1, explica: "Es verdad que Pablo lo pide, y no choca con Cristo: oramos por otros por medio de él, nunca en su lugar." },
                ],
              },
              {
                id: "e3",
                narra: "Al cerrar la reunión, una hermana ora así: Señor, aquí estamos los mediadores de esta ciudad.",
                pregunta: "¿Qué le dices después, con amor?",
                opciones: [
                  { texto: "Que intercedemos por la ciudad, pero el único mediador es Cristo.", valor: 2, explica: "El creyente no es mediador: intercede por medio de Cristo, el único mediador." },
                  { texto: "Nada: un grupo que ora tanto bien puede llamarse mediador de la ciudad.", valor: 0, explica: "Orar por otros no convierte al creyente en mediador, por mucho que ore." },
                  { texto: "Que mejor no ore en voz alta, para no confundir a los visitantes.", valor: 1, explica: "Cuidar a los visitantes está bien, pero hace falta aclarar la verdad: el intercesor no es mediador." },
                ],
              },
            ],
          },
          {
            apoyo: "El creyente no es mediador: intercede por medio de Cristo, el único mediador",
            ref: "1 Timoteo 2:5",
            situacion: "Recibes los pedidos de oración que llegan a la iglesia por teléfono y los llevas al grupo de intercesión.",
            escenas: [
              {
                id: "e1",
                narra: "Un señor te escribe: Ore usted por mi hijo, que usted está más cerca de Dios y es mi mediador.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que orarás por su hijo por medio de Cristo, el único mediador.", valor: 2, explica: "El creyente no es mediador: intercede por medio de Cristo, el único mediador.", siguiente: "e2" },
                  { texto: "Que sí: con gusto serás su mediador delante de Dios por su hijo.", valor: 0, explica: "Orar por otros no convierte al creyente en mediador: hay un solo mediador entre Dios y los hombres.", siguiente: "e1b" },
                  { texto: "Que orarás por su hijo, y le pides que te avise cómo sigue.", valor: 1, explica: "Orar por su hijo está bien, pero conviene aclararle que no eres su mediador: lo es Cristo.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Una semana después, el señor te escribe otra vez: Gracias por ser mi mediador con Dios.",
                pregunta: "¿Qué le respondes ahora?",
                opciones: [
                  { texto: "Que hay un solo mediador entre Dios y los hombres: Jesucristo.", valor: 2, explica: "La Biblia es clara: hay un solo mediador entre Dios y los hombres, Jesucristo hombre.", siguiente: "e2" },
                  { texto: "Que de nada, y que siempre podrá contar contigo como su mediador.", valor: 0, explica: "El intercesor no es mediador: oramos por otros por medio de Cristo, nunca en su lugar.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En el grupo, una hermana nueva dice: Yo no sé orar como ustedes; la intercesión es para los que tienen el don.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que la intercesión es para todos los creyentes, por medio de Cristo.", valor: 2, explica: "La intercesión no es solo para unos pocos con un don especial: es para todos los creyentes." },
                  { texto: "Que tiene razón: deje la intercesión a los que tienen el don especial.", valor: 0, explica: "Santiago anima a toda la iglesia a orar unos por otros: la intercesión es para todos los creyentes." },
                  { texto: "Que por ahora solo escuche, y que ore cuando se sienta preparada.", valor: 1, explica: "Escuchar ayuda, pero la intercesión es para todos los creyentes: también ella puede orar por otros por medio de Cristo." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, una hermana del grupo comenta: Cuando oramos por alguien, tomamos el lugar de Cristo delante del Padre.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que oramos por otros por medio de Cristo, nunca en su lugar.", valor: 2, explica: "Oramos por otros por medio de Cristo, nunca en su lugar: él es el único mediador." },
                  { texto: "Que tiene razón: al orar por otros ocupamos el lugar de Cristo.", valor: 0, explica: "El intercesor no es mediador: oramos por medio de Cristo, nunca en su lugar." },
                  { texto: "Que no estás seguro, y que lo vean otro día con el pastor.", valor: 1, explica: "Consultar al pastor está bien, pero la Biblia es clara: oramos por medio de Cristo, nunca en su lugar." },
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
            apoyo: "Interceder es ponerse en la brecha: orar delante de Dios a favor de otros",
            ref: "Ezequiel 22:30; 1 Timoteo 2:5",
            clave: {
              id: "pr-intercesion-2-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es interceder, qué imagen usa la Biblia para explicarlo y por qué el intercesor no es mediador?",
              ideas: [
                { id: "orar", peso: 34, texto: "Interceder es orar delante de Dios a favor de otros.", formas: ["favor de (otros|otras|demas|alguien|gente|personas|ellos|hermanos)", "(orar|ora|oramos|orando|rogar|ruega|rogamos|rogarle|pedir|pide|pedimos|pedirle|pedirles|clamar) por (otros|otras|demas|alguien|gente|personas|ellos|hermanos)", "delante de dios"] },
                { id: "brecha", peso: 33, texto: "La Biblia lo llama ponerse en la brecha, como quien cubre el hueco de una muralla.", formas: ["brecha", "hueco", "muralla", "muro", "vallado"] },
                { id: "mediador", peso: 33, texto: "No es mediador: hay un solo mediador, Jesucristo, y oramos por medio de él.", formas: ["(solo|unico) mediador", "un mediador", "por medio de (cristo|jesus|jesucristo|senor|el)", "jesucristo hombre", "(cristo|jesus|jesucristo) es (el|nuestro) (mediador|unico)", "mediador es (cristo|jesus|jesucristo)", "solo (cristo|jesus|jesucristo)", "nunca en su lugar"] },
              ],
              errores: [
                { id: "es-mediador", texto: "Orar por otros no convierte al creyente en mediador.", formas: ["(intercesor|creyente|nosotros|uno) (es|somos|son|sea|seamos|se) mediador*", "(convierte|hace|vuelve) en mediador*", "(convierte|hace|vuelve) mediador*"], anula: "mediador" },
              ],
              modelo: "Interceder es orar delante de Dios a favor de otros. La Biblia lo llama ponerse en la brecha, como quien cubre el hueco de una muralla. Pero el intercesor no es mediador: oramos por medio de Cristo, el único mediador.",
            },
          },
          {
            apoyo: "El creyente no es mediador: intercede por medio de Cristo, el único mediador",
            ref: "1 Timoteo 2:1-5",
            clave: {
              id: "pr-intercesion-2-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano nuevo en el grupo te pregunta qué es interceder y si eso lo hace mediador entre Dios y su familia. ¿Qué le explicas?",
              ideas: [
                { id: "orar", peso: 50, texto: "Interceder es orar delante de Dios a favor de otros, ponerse en la brecha.", formas: ["favor de (otros|otras|demas|alguien|gente|personas|ellos|hermanos|familia|su|tu)", "(orar|ora|oramos|orando|rogar|ruega|rogamos|rogarle|pedir|pide|pedimos|pedirle|pedirles|clamar) por (otros|otras|demas|alguien|gente|personas|ellos|hermanos|familia|su|tu)", "delante de dios", "brecha"] },
                { id: "mediador", peso: 50, texto: "No lo hace mediador: hay un solo mediador, Jesucristo, y oramos por medio de él.", formas: ["(solo|unico) mediador", "un mediador", "por medio de (cristo|jesus|jesucristo|senor|el)", "jesucristo hombre", "(cristo|jesus|jesucristo) es (el|nuestro) (mediador|unico)", "mediador es (cristo|jesus|jesucristo)", "solo (cristo|jesus|jesucristo)", "nunca en su lugar"] },
              ],
              errores: [
                { id: "es-mediador", texto: "Orar por otros no convierte al creyente en mediador.", formas: ["(intercesor|creyente|nosotros|uno|usted|tu) (es|somos|son|sea|seamos|eres|se) mediador*", "(convierte|hace|vuelve) en mediador*", "(convierte|hace|vuelve) mediador*", "(si|claro) (lo|te) hace mediador*"], anula: "mediador" },
              ],
              modelo: "Le explico que interceder es orar delante de Dios a favor de otros, como ponerse en la brecha. Pero eso no lo hace mediador: hay un solo mediador entre Dios y los hombres, Jesucristo, y oramos por medio de él.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Abraham ruega por Sodoma
    "intercesion-2-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué supo Abraham sobre Sodoma?", reverso: "Que iba a ser juzgada.", apoyo: "Abraham supo que Sodoma iba a ser juzgada" },
              { frente: "¿Quién vivía en Sodoma?", reverso: "Lot, el sobrino de Abraham.", apoyo: "se acercó a Dios y habló a favor de la ciudad, donde vivía su sobrino Lot" },
              { frente: "¿De qué nace el ruego de Abraham?", reverso: "Del amor por los que estaban en peligro.", apoyo: "Su ruego nace del amor por los que estaban en peligro" },
              { frente: "¿Hasta cuántos justos bajó Abraham su pedido?", reverso: "Hasta diez.", apoyo: "de cincuenta justos baja a cuarenta y cinco, a cuarenta, a treinta, a veinte y a diez" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué hizo Abraham en vez de callar o alejarse?", reverso: "Se acercó a Dios y habló a favor de la ciudad.", apoyo: "Podía callar o alejarse; en cambio, se acercó a Dios y habló a favor de la ciudad" },
              { frente: "¿En qué apoyó Abraham su ruego?", reverso: "En el carácter de Dios: el Juez de toda la tierra hace lo que es justo.", apoyo: "Apoyó su ruego en el carácter de Dios: el Juez de toda la tierra hace lo que es justo" },
              { frente: "¿Cómo se veía Abraham delante de Dios?", reverso: "Como polvo y ceniza.", apoyo: "Oró con humildad: se sabía polvo y ceniza" },
              { frente: "Cuando la ciudad fue destruida, ¿qué hizo Dios con Lot?", reverso: "Se acordó de Abraham y lo sacó de en medio de la destrucción.", apoyo: "aunque la ciudad fue destruida, Dios se acordó de Abraham y sacó a Lot" },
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
            consigna: "Ordena lo que pasó cuando Abraham rogó por Sodoma, del primer paso al último.",
            pasos: [
              "Abraham supo que Sodoma iba a ser juzgada",
              "Abraham se acercó a Dios en vez de callar o alejarse",
              "Abraham pidió que Dios no destruyera Sodoma si había cincuenta justos",
              "Abraham siguió pidiendo, y bajó hasta diez justos",
              "No había ni diez: la ciudad fue destruida, pero Dios sacó a Lot",
            ],
            apoyo: "Abraham se acercó a Dios a favor de Sodoma",
            ref: "Génesis 18:23-33; Génesis 19:29",
            explica: "Abraham supo que Sodoma iba a ser juzgada y se acercó a Dios. Pidió por cincuenta justos y siguió hasta diez. No había ni diez justos y la ciudad fue destruida, pero Dios se acordó de Abraham y sacó a Lot.",
          },
          {
            consigna: "Ordena el ruego de Abraham y la respuesta de Dios, del principio al final.",
            pasos: [
              "Abraham se entera del juicio que viene sobre Sodoma",
              "Abraham pregunta si Dios destruirá también al justo con el impío",
              "Abraham baja el número de justos, y Dios le responde cada vez",
              "Dios le dice que no la destruirá por amor a los diez",
              "Dios se acuerda de Abraham y saca a Lot de la destrucción",
            ],
            apoyo: "Dios le responde cada vez, hasta la última",
            ref: "Génesis 18:23-33; Génesis 19:29",
            explica: "Abraham supo del juicio y se acercó a Dios con su pregunta. Bajó el número de justos y Dios le respondió cada vez, hasta la última: por amor a los diez no la destruiría. No los había, pero Dios se acordó de Abraham y sacó a Lot.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "¿En quién se apoyó Abraham? Toca las palabras con que nombra a Dios.",
            texto: "[[El Juez de toda la tierra]], ¿no ha de hacer lo que es justo?",
            apoyo: "El centro de su oración es quién es Dios",
            ref: "Génesis 18:23-33",
            explica: "El centro de la oración de Abraham es quién es Dios: el Juez de toda la tierra, que hace lo que es justo.",
          },
          {
            consigna: "Abraham se acercó a Dios con una pregunta sobre su justicia. Toca las palabras de su pregunta.",
            texto: "Y se acercó Abraham y dijo: [[¿Destruirás también al justo con el impío?]]",
            apoyo: "Se apoyó en el carácter justo de Dios",
            ref: "Génesis 18:23-33",
            explica: "Abraham preguntó si Dios destruiría también al justo con el impío: así se apoyó en el carácter justo de Dios.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El intercesor no trata de cambiar el carácter de Dios; se apoya en él",
            ref: "Génesis 18:23-33",
            titulo: "Un barrio sin remedio",
            relato: [
              "Diriges el grupo de intercesión de tu iglesia. En el barrio de al lado hay mucha violencia, y allí vive la familia de una hermana del grupo.",
              "Un hermano dice: Ese barrio no tiene remedio; que Dios lo juzgue y ya. Otros prefieren no tocar el tema.",
              "Tú propones orar por el barrio como oró Abraham por Sodoma.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué hace el grupo primero, como Abraham?",
                opciones: [
                  { texto: "Se acerca a Dios y ruega a favor del barrio.", bien: true, explica: "Abraham podía callar o alejarse; en cambio, se acercó a Dios y habló a favor de la ciudad." },
                  { texto: "Cambia de tema y ora solo por los de la iglesia.", explica: "Abraham no se quedó lejos ni callado: se acercó y habló a favor de la ciudad." },
                  { texto: "Le pide a Dios que juzgue pronto a ese barrio.", explica: "El ruego de Abraham nace del amor por los que estaban en peligro." },
                ],
                apoyo: "Se acercó: no se quedó lejos ni callado",
                explica: "Abraham no exige ni se esconde: se acerca. Su ruego nace del amor por los que estaban en peligro.",
              },
              {
                tipo: "situacion",
                pregunta: "¿En qué apoyan su ruego por el barrio?",
                opciones: [
                  { texto: "En quién es Dios: el Juez de toda la tierra hace lo justo.", bien: true, explica: "El centro de la oración de Abraham es quién es Dios: el Juez de toda la tierra hace lo que es justo." },
                  { texto: "En lo fieles que han sido los hermanos del grupo todo el año.", explica: "Abraham no se apoyó en sus méritos ni en los de nadie: se apoyó en el carácter justo de Dios." },
                  { texto: "En las muchas horas que el grupo ora y ayuna por el barrio.", explica: "El centro del ruego no es cuánto ora el grupo, sino quién es Dios." },
                ],
                apoyo: "El centro de su oración es quién es Dios",
                explica: "El centro de la oración de Abraham es quién es Dios: el Juez de toda la tierra hace lo que es justo.",
              },
              {
                tipo: "situacion",
                pregunta: "Una hermana ora como si tuviera que convencer a Dios de ser bueno. ¿Qué le explicas después?",
                opciones: [
                  { texto: "Que no le enseñamos a Dios a ser bueno: le pedimos que actúe como él es.", bien: true, explica: "El intercesor no le enseña a Dios a ser bueno: le pide que actúe conforme a lo que él es." },
                  { texto: "Que siga así: con ruegos muy fuertes, Dios termina cambiando su carácter.", explica: "El intercesor no trata de cambiar el carácter de Dios; se apoya en él." },
                  { texto: "Que mejor no ore por el barrio, porque Dios ya decidió todo lo que hará.", explica: "La oración de Abraham no fue en vano: Dios se acordó de él y sacó a Lot." },
                ],
                apoyo: "El intercesor no le enseña a Dios a ser bueno: le pide que actúe conforme a lo que él es",
                explica: "El intercesor no trata de cambiar el carácter de Dios; se apoya en él. Le pide que actúe conforme a lo que él es.",
              },
              {
                tipo: "explica",
                apoyo: "Le pide que actúe conforme a lo que él es",
                clave: {
                  id: "pr-intercesion-2-2-a4-1",
                  tipo: "corta",
                  pregunta: "¿Qué le dirías al hermano que dijo que el barrio no tiene remedio y que Dios lo juzgue?",
                  ideas: [
                    { id: "acercarse", peso: 50, texto: "Que, como Abraham, nos acercamos a Dios y rogamos a favor del barrio, en vez de callar o alejarnos.", formas: ["acerc*", "a favor (del|de) (barrio|ellos|gente|vecinos|ciudad|familias)", "(orar|oremos|oramos|rogar|roguemos|rogamos|interceder|intercedamos|intercedemos|pedir|pidamos|pedimos) por (el|ese|esa|esos|ellos|barrio|vecinos)", "interced*", "(no|sin) (callar|callarnos|alejarnos|alejarse|quedarnos)"] },
                    { id: "caracter", peso: 50, texto: "Que apoyamos el ruego en quién es Dios: el Juez de toda la tierra hace lo que es justo.", formas: ["juez de toda la tierra", "juez justo", "lo que es justo", "hace lo justo", "(dios|el) es justo", "caracter (de|justo)", "su caracter", "quien es dios", "lo que (dios|el) es"] },
                  ],
                  errores: [
                    { id: "no-vale", texto: "Abraham podía callar o alejarse; en cambio, se acercó a Dios y habló a favor de la ciudad.", formas: ["no vale la pena", "tiene razon", "(merece|merecen) (el|su) (castigo|juicio)"], anula: "acercarse" },
                  ],
                  modelo: "Le diría que, como Abraham, nos acercamos a Dios y rogamos a favor del barrio, en vez de callar o alejarnos. Y apoyamos el ruego en quién es Dios: el Juez de toda la tierra hace lo que es justo.",
                },
              },
            ],
          },
          {
            apoyo: "Le pide que actúe conforme a lo que él es",
            ref: "Génesis 18:23-33",
            titulo: "Los jóvenes de la esquina",
            relato: [
              "Tu iglesia está en un barrio donde muchos jóvenes se pierden en las drogas. El grupo de intercesión que diriges decide orar por ellos cada semana.",
              "Entre esos jóvenes está el hijo de un hermano del grupo. Algunos oran con enojo y otros, con miedo.",
              "Te piden que los guíes a orar como oró Abraham por Sodoma.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué actitud los animas a acercarse a Dios?",
                opciones: [
                  { texto: "Con humildad, como Abraham, que se sabía polvo y ceniza.", bien: true, explica: "Abraham ora con humildad: se sabía polvo y ceniza delante de su Señor." },
                  { texto: "Con exigencias, porque Dios tiene que responder ya mismo.", explica: "Abraham no exige ni se esconde: se acerca con humildad." },
                  { texto: "Con enojo, pidiendo que Dios castigue a los que venden drogas.", explica: "El ruego de Abraham nace del amor por los que estaban en peligro." },
                ],
                apoyo: "Oró con humildad: se sabía polvo y ceniza",
                explica: "Abraham se acercó con humildad: «He aquí ahora que he comenzado a hablar a mi Señor, aunque soy polvo y ceniza».",
              },
              {
                tipo: "situacion",
                pregunta: "¿En qué apoyan su ruego por esos jóvenes?",
                opciones: [
                  { texto: "En el carácter de Dios: el Juez de toda la tierra hace lo justo.", bien: true, explica: "Abraham se apoyó en el carácter justo de Dios: el Juez de toda la tierra hace lo que es justo." },
                  { texto: "En lo que el grupo merece por todo lo que ha orado durante este año.", explica: "El centro de la oración no es lo que merece el grupo, sino quién es Dios." },
                  { texto: "En las promesas que el grupo le hace a Dios si le responde pronto.", explica: "Abraham no negoció con promesas propias: se apoyó en quién es Dios." },
                ],
                apoyo: "Se apoyó en el carácter justo de Dios",
                explica: "El centro de la oración de Abraham es quién es Dios: le pide que actúe conforme a lo que él es.",
              },
              {
                tipo: "situacion",
                pregunta: "Pasan varias semanas y no ven cambios. ¿Qué haces con el grupo?",
                opciones: [
                  { texto: "Siguen pidiendo una y otra vez, como Abraham.", bien: true, explica: "Abraham perseveró: volvió a pedir una y otra vez, y Dios le respondió cada vez." },
                  { texto: "Dejan de orar: si Dios no respondió, es que no quiere.", explica: "Abraham no pidió una sola vez: bajó de cincuenta justos a cuarenta y cinco, a cuarenta, a treinta, a veinte y a diez." },
                  { texto: "Cambian de barrio, para orar por uno que responda más rápido.", explica: "Abraham perseveró por la misma ciudad: volvió a pedir una y otra vez." },
                ],
                apoyo: "Perseveró: volvió a pedir una y otra vez",
                explica: "Abraham oró con perseverancia, y Dios le respondió cada vez, hasta la última.",
              },
              {
                tipo: "explica",
                apoyo: "El intercesor no trata de cambiar el carácter de Dios; se apoya en él",
                clave: {
                  id: "pr-intercesion-2-2-a4-2",
                  tipo: "corta",
                  pregunta: "Un hermano del grupo pregunta si orar por esos jóvenes es tratar de convencer a Dios de ser bueno. ¿Qué le explicas con la oración de Abraham?",
                  ideas: [
                    { id: "apoya", peso: 50, texto: "Que nos apoyamos en el carácter de Dios: el Juez de toda la tierra hace lo que es justo.", formas: ["juez de toda la tierra", "juez justo", "lo que es justo", "hace lo justo", "(dios|el) es justo", "(apoy*|basa*|confia*) en (su|el) caracter", "caracter (de|justo)", "quien es dios", "conforme a lo que", "actue (como|conforme|segun)", "lo que (dios|el) es"] },
                    { id: "nocambia", peso: 50, negativa: true, texto: "Que no tratamos de cambiar su carácter ni de enseñarle a ser bueno.", formas: ["no (tratamos|trata|tratar|busca|buscamos|buscar|intentamos|intenta|queremos|quiere) cambiar", "(no|ni) ensen*", "no (convencemos|convence|convencer|convencerlo)", "no trata convencer*", "no es convencer*", "no es cambiar*", "no (cambia|cambiamos|cambiar) caracter", "sin cambiar caracter"] },
                  ],
                  errores: [
                    { id: "cambiar", texto: "El intercesor no trata de cambiar el carácter de Dios; se apoya en él.", formas: ["(cambiar|cambia|cambiamos) (su|el) caracter", "(convencer|convencemos|convence) a dios de ser bueno"], anula: "nocambia" },
                    { id: "cambiar-apoyo", texto: "Abraham no quiso cambiar a Dios: se apoyó en lo que Dios es.", formas: ["(cambiar|cambia|cambiamos) (su|el) caracter", "(convencer|convencemos|convence) a dios de ser bueno"], anula: "apoya" },
                  ],
                  modelo: "Le explico que no tratamos de cambiar el carácter de Dios ni de enseñarle a ser bueno. Como Abraham, nos apoyamos en quién es Dios: el Juez de toda la tierra hace lo que es justo, y le pedimos que actúe conforme a lo que él es.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana del grupo de intercesión te dice: Ya pedí tres veces por mi hijo y no veo nada; creo que voy a dejar de orar.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que siga pidiendo, como Abraham, que volvió a pedir una y otra vez.", bien: true, explica: "Abraham perseveró: volvió a pedir una y otra vez, y Dios le respondió cada vez." },
              { texto: "Que deje de pedir, porque insistir tantas veces es una falta de fe.", explica: "Abraham oró con perseverancia: de cincuenta justos bajó hasta diez, y Dios le respondió cada vez." },
              { texto: "Que le exija a Dios una respuesta, porque ya esperó más que suficiente.", explica: "Abraham no exige: se acerca con humildad, sabiéndose polvo y ceniza." },
              { texto: "Que pida una sola vez más y, si no ve nada, que lo deje para siempre.", explica: "Abraham no pidió una sola vez más: volvió a pedir una y otra vez." },
            ],
            apoyo: "Perseveró: volvió a pedir una y otra vez",
            ref: "Génesis 18:23-33",
            explica: "Abraham oró con perseverancia: de cincuenta justos bajó a cuarenta y cinco, a cuarenta, a treinta, a veinte y a diez, y Dios le respondió cada vez.",
          },
          {
            caso: "Un joven que guía la oración en el culto de jóvenes te dice: Cuando oro por otros, le exijo a Dios que haga lo que le pido.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que Abraham no exigía: oraba con humildad, sabiéndose polvo y ceniza.", bien: true, explica: "Abraham no exige ni se esconde: se acerca con humildad, sabiéndose polvo y ceniza." },
              { texto: "Que hace bien: el que intercede por otros tiene derecho a exigirle a Dios.", explica: "Abraham no exige: ora con humildad delante de su Señor." },
              { texto: "Que exija, pero solo cuando se trate de cosas muy importantes de la vida.", explica: "Abraham rogaba por una ciudad entera, y aun así no exigió: oró con humildad." },
              { texto: "Que ore una sola vez y no vuelva a insistir, para no molestar a Dios.", explica: "Abraham volvió a pedir una y otra vez, con humildad, y Dios le respondió cada vez." },
            ],
            apoyo: "Abraham ora con humildad",
            ref: "Génesis 18:23-33",
            explica: "Abraham no exige ni se esconde: se acerca. Ora con humildad: «He aquí ahora que he comenzado a hablar a mi Señor, aunque soy polvo y ceniza».",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la oración de Abraham por Sodoma: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En Sodoma vivía Lot, el sobrino de Abraham.", verdad: true, explica: "Abraham habló a favor de la ciudad, donde vivía su sobrino Lot.", apoyo: "habló a favor de la ciudad, donde vivía su sobrino Lot" },
              { texto: "Abraham pidió primero por diez justos y fue subiendo hasta cincuenta.", verdad: false, explica: "Fue al revés: de cincuenta justos bajó a cuarenta y cinco, a cuarenta, a treinta, a veinte y a diez.", apoyo: "de cincuenta justos baja a cuarenta y cinco, a cuarenta, a treinta, a veinte y a diez" },
              { texto: "Dios le respondió a Abraham cada vez que pidió.", verdad: true, explica: "Dios le respondió cada vez, hasta la última: no la destruiría por amor a los diez.", apoyo: "Dios le responde cada vez, hasta la última" },
            ],
          },
          {
            consigna: "Sobre la respuesta de Dios a Abraham: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Como no había diez justos, la oración de Abraham fue en vano.", verdad: false, explica: "La ciudad fue destruida, pero la oración no fue en vano: Dios se acordó de Abraham y sacó a Lot.", apoyo: "Pero la oración no fue en vano" },
              { texto: "Dios salvó a Lot, aunque no de la manera en que Abraham lo pidió.", verdad: true, explica: "Dios oyó a Abraham y salvó a Lot, aunque no de la manera en que Abraham lo había pedido.", apoyo: "Dios oyó a Abraham y salvó a Lot, aunque no de la manera en que Abraham lo había pedido" },
              { texto: "Al saber del juicio, Abraham se alejó y se quedó callado.", verdad: false, explica: "Abraham podía callar o alejarse; en cambio, se acercó a Dios y habló a favor de la ciudad.", apoyo: "Se acercó: no se quedó lejos ni callado" },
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
            apoyo: "Oró con humildad y con perseverancia",
            ref: "Génesis 18:23-33",
            clave: {
              id: "pr-intercesion-2-2-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se ven la humildad y la perseverancia en la oración de Abraham por Sodoma?",
              ideas: [
                { id: "humildad", peso: 50, texto: "Humildad: se sabía polvo y ceniza delante de su Señor.", formas: ["polvo", "ceniza", "humild*", "(sin|no) exig*"] },
                { id: "perseverancia", peso: 50, texto: "Perseverancia: volvió a pedir una y otra vez, de cincuenta justos hasta diez.", formas: ["persever*", "una y otra vez", "volvio a (pedir|rogar|orar|insistir)", "(siguio|seguia) (pidiendo|orando|rogando|insistiendo)", "insisti*", "de cincuenta", "hasta (diez|10)", "(bajo|bajando) (a|hasta|de)", "(varias|muchas) veces"] },
              ],
              modelo: "Abraham mostró humildad, porque se sabía polvo y ceniza delante de su Señor. Y mostró perseverancia: volvió a pedir una y otra vez, bajando de cincuenta justos hasta diez.",
            },
          },
          {
            apoyo: "Reconocer la humildad y la perseverancia del intercesor",
            ref: "Génesis 18:23-33",
            clave: {
              id: "pr-intercesion-2-2-a7-2",
              tipo: "corta",
              pregunta: "Un intercesor nuevo te pregunta cómo orar por su ciudad con el ejemplo de Abraham. ¿Qué le enseñas sobre la humildad y la perseverancia?",
              ideas: [
                { id: "humildad", peso: 50, texto: "Que ore con humildad, sin exigir: Abraham se sabía polvo y ceniza.", formas: ["polvo", "ceniza", "humild*", "(sin|no) exig*"] },
                { id: "perseverancia", peso: 50, texto: "Que ore con perseverancia: que pida una y otra vez, sin rendirse.", formas: ["persever*", "una y otra vez", "(vuelva|volver|volvio) a (pedir|rogar|orar|insistir)", "(siga|seguir|siguio) (pidiendo|orando|rogando|insistiendo)", "insist*", "de cincuenta", "hasta (diez|10)", "(sin|no) (rendirse|rendirte|cansarse|desanimarse)", "(no|sin) (deje|dejar|dejes) de (orar|pedir|rogar)", "(varias|muchas) veces"] },
              ],
              modelo: "Le enseño que ore con humildad, sin exigir, porque Abraham se sabía polvo y ceniza. Y que ore con perseverancia: que vuelva a pedir una y otra vez, como Abraham, que bajó de cincuenta justos hasta diez.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Moisés se interpone por el pueblo
    "intercesion-2-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hizo el pueblo mientras Moisés estaba en el monte con Dios?", reverso: "Se hizo un becerro de oro.", apoyo: "Mientras Moisés estaba en el monte con Dios, el pueblo se hizo un becerro de oro" },
              { frente: "¿Qué futuro propio le ofreció Dios a Moisés?", reverso: "Hacer de él una nación grande.", apoyo: "Dios anuncia su juicio y le ofrece a Moisés un futuro propio" },
              { frente: "¿Aceptó Moisés la oferta de ser una nación grande?", reverso: "No: oró por el pueblo.", apoyo: "Moisés no acepta la oferta; ora por el pueblo" },
              { frente: "Siglos después, ¿qué recordó el salmista que hizo Moisés?", reverso: "Que se interpuso delante de Dios para que no destruyera al pueblo.", apoyo: "Moisés se interpuso: se puso en medio" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué hizo Moisés al día siguiente?", reverso: "Volvió a subir a Jehová a pedir perdón por el pueblo.", apoyo: "Al día siguiente, Moisés volvió a subir" },
              { frente: "Antes de subir a Jehová, ¿qué le dijo Moisés al pueblo?", reverso: "Que había cometido un gran pecado.", apoyo: "No escondió el pecado del pueblo" },
              { frente: "¿Qué pidió Moisés a Dios si no perdonaba al pueblo?", reverso: "Que lo raera a él de su libro.", apoyo: "Y se puso él mismo en juego" },
              { frente: "Cuando el pueblo volvió a rebelarse, ¿qué le respondió Dios a Moisés?", reverso: "Que lo había perdonado conforme a su dicho.", apoyo: "Y Dios respondió: «Yo lo he perdonado conforme a tu dicho»" },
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
            consigna: "Ordena en el tiempo la intercesión de Moisés, del primer hecho al último.",
            eventos: [
              { texto: "El pueblo se hace un becerro de oro", fecha: "En el monte con Dios" },
              { texto: "Moisés no acepta la oferta de Dios y ora por el pueblo", fecha: "Éxodo 32:9-14" },
              { texto: "Moisés vuelve a subir y pide: perdónalos, y si no, ráeme de tu libro", fecha: "Al día siguiente" },
              { texto: "El pueblo vuelve a rebelarse, y Moisés vuelve a rogar", fecha: "Números 14:19-20" },
              { texto: "El salmista recuerda que Moisés se interpuso", fecha: "Siglos después" },
            ],
            apoyo: "Después del becerro de oro, Moisés se interpuso entre Dios y el pueblo",
            ref: "Éxodo 32:9-14; Éxodo 32:30-32",
            explica: "Mientras Moisés estaba en el monte, el pueblo se hizo un becerro de oro, y Moisés oró por el pueblo. Al día siguiente volvió a subir; cuando el pueblo volvió a rebelarse, volvió a rogar; y siglos después el salmista lo recordó.",
          },
          {
            consigna: "Ordena en el tiempo los ruegos de Moisés por el pueblo, del primero al último.",
            eventos: [
              { texto: "Dios anuncia su juicio contra el pueblo del becerro de oro", fecha: "En el monte con Dios" },
              { texto: "Moisés le recuerda a Dios su obra, su nombre y sus promesas", fecha: "Éxodo 32:9-14" },
              { texto: "Moisés reconoce el gran pecado del pueblo y vuelve a subir", fecha: "Al día siguiente" },
              { texto: "Moisés pide perdón según la grandeza de la misericordia de Dios", fecha: "Números 14:19-20" },
              { texto: "El salmista escribe que Moisés se puso en medio", fecha: "Siglos después" },
            ],
            apoyo: "Moisés se interpuso: se puso en medio",
            ref: "Salmos 106:23",
            explica: "Dios anunció su juicio y Moisés oró apoyado en la obra, el nombre y las promesas de Dios. Al día siguiente reconoció el gran pecado del pueblo. Cuando el pueblo volvió a rebelarse, pidió perdón según la grandeza de la misericordia de Dios. Siglos después, el salmista lo recordó.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿En qué apoyó Moisés su oración? Elige el argumento de cada enlace.",
            nodos: [
              { id: "oracion", texto: "La oración de Moisés", x: 50, y: 12 },
              { id: "egipto", texto: "El pueblo que Dios sacó de Egipto", x: 15, y: 75 },
              { id: "egipcios", texto: "Qué dirían los egipcios", x: 50, y: 92 },
              { id: "siervos", texto: "Abraham, Isaac e Israel, sus siervos", x: 85, y: 75 },
            ],
            enlaces: [
              { de: "oracion", a: "egipto", relacion: "la obra de Dios" },
              { de: "oracion", a: "egipcios", relacion: "el nombre de Dios" },
              { de: "oracion", a: "siervos", relacion: "las promesas de Dios" },
            ],
            distractores: ["los méritos del pueblo", "la fuerza de Moisés"],
            apoyo: "Oró apoyado en la obra, el nombre y las promesas de Dios",
            ref: "Éxodo 32:9-14",
            explica: "Moisés oró apoyado en la obra de Dios (es el pueblo que él sacó de Egipto), en su nombre (qué dirían los egipcios) y en sus promesas (acuérdate de Abraham, de Isaac y de Israel tus siervos).",
          },
          {
            consigna: "¿A qué apela Moisés en cada parte de su ruego? Elige la relación de cada enlace.",
            nodos: [
              { id: "ruego", texto: "Moisés ruega por el pueblo", x: 50, y: 12 },
              { id: "mano", texto: "Lo sacaste de Egipto con mano fuerte", x: 15, y: 75 },
              { id: "dirian", texto: "¿Qué dirán los egipcios?", x: 50, y: 92 },
              { id: "acuerdate", texto: "Acuérdate de tus siervos", x: 85, y: 75 },
            ],
            enlaces: [
              { de: "ruego", a: "mano", relacion: "apela a la obra de Dios" },
              { de: "ruego", a: "dirian", relacion: "apela al nombre de Dios" },
              { de: "ruego", a: "acuerdate", relacion: "apela a las promesas" },
            ],
            distractores: ["apela a sus propios méritos", "apela a la fuerza del pueblo"],
            apoyo: "Analizar los argumentos de su oración: la obra, el nombre y las promesas de Dios",
            ref: "Éxodo 32:9-14",
            explica: "Al recordar que Dios sacó al pueblo de Egipto con mano fuerte, Moisés apela a su obra; al pensar en qué dirían los egipcios, a su nombre; y al pedirle que se acuerde de Abraham, de Isaac y de Israel, a sus promesas.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la intercesión de Moisés: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Moisés no aceptó la oferta de que Dios hiciera de él una nación grande.", verdad: true, explica: "Dios le ofreció un futuro propio, pero Moisés no aceptó la oferta: oró por el pueblo.", apoyo: "Moisés no acepta la oferta; ora por el pueblo" },
              { texto: "Moisés escondió el pecado del pueblo para que Dios lo perdonara.", verdad: false, explica: "Moisés no escondió el pecado del pueblo: les dijo que habían cometido un gran pecado y subió a Jehová.", apoyo: "No escondió el pecado del pueblo" },
              { texto: "Moisés intercedió por el pueblo más de una vez.", verdad: true, explica: "No fue una sola vez: cuando el pueblo volvió a rebelarse, Moisés volvió a rogar.", apoyo: "No fue una sola vez" },
            ],
          },
          {
            consigna: "Sobre la respuesta de Dios a Moisés: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Que Jehová se arrepintiera significa que Dios cambió de carácter.", verdad: false, explica: "No significa que Dios cambie de carácter ni que se equivoque: «Dios no es hombre, para que mienta, Ni hijo de hombre para que se arrepienta».", apoyo: "No significa que Dios cambie de carácter ni que se equivoque", ref: "Números 23:19" },
              { texto: "Dios había decidido obrar por medio de la oración de Moisés.", verdad: true, explica: "Dios había decidido obrar por medio de la oración de su siervo.", apoyo: "Dios había decidido obrar por medio de la oración de su siervo" },
              { texto: "Siglos después, el salmista dijo que Moisés se apartó del pueblo.", verdad: false, explica: "El salmista recordó que Moisés se interpuso delante de Dios, a fin de apartar su indignación.", apoyo: "Moisés se interpuso: se puso en medio", ref: "Salmos 106:23" },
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
            consigna: "Completa cómo ama el intercesor, según el ejemplo de Moisés.",
            texto: "Moisés reconoció el [[pecado]] del pueblo y se puso él mismo en [[juego]]: así [[ama]] el intercesor, que se identifica con aquellos por quienes ora.",
            distractores: ["éxito", "reposo", "juzga"],
            errores: {
              "éxito": "Moisés reconoció el gran pecado del pueblo y subió a Jehová a pedir perdón.",
              reposo: "Moisés se puso él mismo en juego: pidió que, si Dios no perdonaba al pueblo, lo raera de su libro.",
              juzga: "Así ama el intercesor: se identifica con aquellos por quienes ora.",
            },
            apoyo: "Así ama el intercesor: se identifica con aquellos por quienes ora",
            ref: "Éxodo 32:30-32",
            explica: "Moisés no escondió el pecado del pueblo y se puso él mismo en juego: «que perdones ahora su pecado, y si no, ráeme ahora de tu libro que has escrito». Así ama el intercesor: se identifica con aquellos por quienes ora.",
          },
          {
            consigna: "Completa dónde se pone el intercesor, como hizo Moisés.",
            texto: "El intercesor se pone al [[lado]] de los que [[cayeron]] delante de Dios, como Moisés, que se [[interpuso]] por el pueblo.",
            distractores: ["margen", "triunfan", "apartó"],
            errores: {
              margen: "El intercesor no se aparta de los que cayeron: se pone a su lado delante de Dios.",
              triunfan: "Moisés se puso del lado del pueblo que había pecado con el becerro de oro.",
              "apartó": "Moisés se interpuso: se puso en medio.",
            },
            apoyo: "El intercesor no se aparta de los que cayeron: se pone a su lado delante de Dios",
            ref: "Salmos 106:23",
            explica: "El intercesor no se aparta de los que cayeron: se pone a su lado delante de Dios. Así lo hizo Moisés, que se interpuso por el pueblo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "El intercesor no se aparta de los que cayeron: se pone a su lado delante de Dios",
            ref: "Éxodo 32:30-32",
            situacion: "Diriges el grupo de intercesión. Esta semana se supo que el líder de jóvenes cayó en un pecado grave, y la iglesia está dolida.",
            escenas: [
              {
                id: "e1",
                narra: "En la reunión, varios hermanos critican al líder y dicen que ya no merece que oren por él.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Los guías a orar por él, a su lado delante de Dios.", valor: 2, explica: "El intercesor no se aparta de los que cayeron: se pone a su lado delante de Dios.", siguiente: "e2" },
                  { texto: "Dejas que sigan hablando de él, porque se lo buscó.", valor: 0, explica: "Moisés no se apartó del pueblo que pecó: se interpuso por él delante de Dios.", siguiente: "e1b" },
                  { texto: "Cambias de tema y oran por otros pedidos sin nombrarlo.", valor: 1, explica: "Cortar la crítica ayuda, pero el intercesor no se aparta de los que cayeron: ora por ellos.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La crítica crece, y algunos dicen que ni lo van a saludar cuando vuelva a la iglesia.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Les recuerdas que Moisés se interpuso por el pueblo, y oran por él.", valor: 2, explica: "Moisés se interpuso: se puso en medio, a favor del pueblo que había pecado.", siguiente: "e2" },
                  { texto: "Te unes a ellos, para que aprenda que el pecado tiene consecuencias.", valor: 0, explica: "El intercesor no se aparta de los que cayeron: se pone a su lado delante de Dios.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una hermana ora así: Señor, castígalo, porque él pecó y nosotros no.",
                pregunta: "¿Qué le enseñas después?",
                opciones: [
                  { texto: "Que, como Moisés, el intercesor se identifica con el que cayó.", valor: 2, explica: "Así ama el intercesor: se identifica con aquellos por quienes ora." },
                  { texto: "Que hizo bien: conviene separarse del que cayó para no mancharse.", valor: 0, explica: "Moisés no se separó del pueblo: se puso él mismo en juego por ellos." },
                  { texto: "Que no ore en voz alta, para que nadie del grupo se sienta ofendido.", valor: 1, explica: "Cuidar al grupo está bien, pero hace falta enseñarle a orar como Moisés, que se identificó con el pueblo." },
                ],
              },
              {
                id: "e3",
                narra: "Al orar por él, alguien propone decirle a Dios que su pecado no fue tan grave.",
                pregunta: "¿Qué propones tú?",
                opciones: [
                  { texto: "Reconocer su pecado delante de Dios, y pedir perdón por él.", valor: 2, explica: "Moisés no escondió el pecado del pueblo: dijo que era un gran pecado, y subió a pedir perdón." },
                  { texto: "Decir que no fue tan grave, para que Dios no se enoje con él.", valor: 0, explica: "Moisés no escondió el pecado del pueblo: lo reconoció delante de Dios." },
                  { texto: "No mencionar el pecado, y solo pedir que Dios lo bendiga mucho.", valor: 1, explica: "Pedir por él está bien, pero el intercesor no esconde el pecado: Moisés lo reconoció y pidió perdón." },
                ],
              },
            ],
          },
          {
            apoyo: "Así ama el intercesor: se identifica con aquellos por quienes ora",
            ref: "Números 14:19-20",
            situacion: "Recibes los pedidos de oración de tu iglesia. Un hermano que te ofendió mucho hace un tiempo te pide ahora que ores por él, porque está pasando por una prueba.",
            escenas: [
              {
                id: "e1",
                narra: "Al leer su pedido, recuerdas todo lo que te hizo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Oras por él y te pones a su lado delante de Dios.", valor: 2, explica: "El intercesor no se aparta de los que le fallaron: se pone a su lado delante de Dios, como Moisés.", siguiente: "e2" },
                  { texto: "No oras por él: que le pida a otro, después de lo que hizo.", valor: 0, explica: "Moisés oró por el pueblo que le había fallado: se interpuso por ellos.", siguiente: "e1b" },
                  { texto: "Lo anotas en la lista, pero lo dejas para el final.", valor: 1, explica: "Anotarlo es un paso, pero el intercesor no se aparta: se pone a su lado delante de Dios.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Pasan los días, y el hermano sigue en la prueba sin saber que no oraste por él.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pides perdón a Dios por tu rencor y oras por el hermano.", valor: 2, explica: "El intercesor no se aparta de los que cayeron: se pone a su lado delante de Dios.", siguiente: "e2" },
                  { texto: "Sigues sin orar por él, para que sepa lo que se siente estar solo.", valor: 0, explica: "Moisés no se apartó del pueblo que le falló: se puso él mismo en juego por ellos.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Mientras oras, piensas cómo presentarlo delante de Dios.",
                pregunta: "¿Cómo oras por él?",
                opciones: [
                  { texto: "Pides por él según la grandeza de la misericordia de Dios.", valor: 2, explica: "Así rogó Moisés por el pueblo: según la grandeza de la misericordia de Dios." },
                  { texto: "Le recuerdas a Dios todo lo malo que el hermano te hizo a ti.", valor: 0, explica: "El intercesor se pone a su lado delante de Dios, no en su contra." },
                  { texto: "Oras por él muy rápido, sin detenerte en lo que necesita.", valor: 1, explica: "Orar por él ya es bueno, pero el intercesor se identifica con aquel por quien ora." },
                ],
              },
              {
                id: "e3",
                narra: "Después, otro hermano te dice: Yo no oraría por alguien que me hizo eso.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que el intercesor se identifica con aquellos por quienes ora.", valor: 2, explica: "Así ama el intercesor: se identifica con aquellos por quienes ora, como Moisés." },
                  { texto: "Que tiene razón, y que desde ahora tú tampoco vas a orar por él.", valor: 0, explica: "El intercesor no se aparta de los que cayeron: se pone a su lado delante de Dios." },
                  { texto: "Que tú sí lo hiciste, pero que cada uno ore como mejor le parezca.", valor: 1, explica: "Orar por él estuvo bien; también puedes animar a otros a amar como Moisés, que se puso del lado del pueblo." },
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
            apoyo: "Oró apoyado en la obra, el nombre y las promesas de Dios",
            ref: "Éxodo 32:9-14",
            clave: {
              id: "pr-intercesion-2-3-a7-1",
              tipo: "corta",
              pregunta: "¿En qué tres argumentos apoyó Moisés su oración por el pueblo después del becerro de oro?",
              ideas: [
                { id: "obra", peso: 34, texto: "La obra de Dios: es el pueblo que él sacó de Egipto.", formas: ["obra", "(saco|sacaste|sacado|libero) (de|del)", "de egipto", "mano fuerte", "gran poder"] },
                { id: "nombre", peso: 33, texto: "El nombre de Dios: qué dirían los egipcios.", formas: ["nombre", "egipcios", "que (dirian|diran|dijeran|pensarian)", "su fama", "su reputacion"] },
                { id: "promesas", peso: 33, texto: "Las promesas de Dios: acuérdate de Abraham, de Isaac y de Israel.", formas: ["promes*", "abraham", "isaac", "acuerdate", "(sus|tus) siervos", "(lo|le) prometio"] },
              ],
              modelo: "Moisés se apoyó en la obra de Dios, porque era el pueblo que él sacó de Egipto; en su nombre, porque pensó en qué dirían los egipcios; y en sus promesas a Abraham, a Isaac y a Israel.",
            },
          },
          {
            apoyo: "Las promesas de Dios: acuérdate de Abraham, de Isaac y de Israel tus siervos",
            ref: "Éxodo 32:9-14",
            clave: {
              id: "pr-intercesion-2-3-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que Moisés convenció a Dios recordándole lo bueno que era el pueblo. ¿Qué le explicas sobre los argumentos de Moisés?",
              ideas: [
                { id: "pecado", peso: 30, texto: "Que Moisés no se apoyó en lo bueno del pueblo: reconoció su gran pecado.", formas: ["gran pecado", "(reconocio|reconoce|confeso|admitio) (el|su) pecado", "no escondio", "(habia|habian) pecado", "pecaron", "su pecado", "el pecado"] },
                { id: "obra", peso: 35, texto: "Que se apoyó en la obra de Dios: el pueblo que él sacó de Egipto.", formas: ["obra", "(saco|sacaste|sacado|libero) (de|del)", "de egipto", "mano fuerte", "gran poder"] },
                { id: "nombre", peso: 35, texto: "Y en su nombre ante los egipcios y en sus promesas a Abraham, Isaac e Israel.", formas: ["nombre", "egipcios", "que (dirian|diran|dijeran|pensarian)", "promes*", "abraham", "isaac", "acuerdate"] },
              ],
              modelo: "Le explico que Moisés no se apoyó en lo bueno del pueblo, porque reconoció su gran pecado. Se apoyó en la obra de Dios, que lo sacó de Egipto; en su nombre ante los egipcios, y en sus promesas a Abraham.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Samuel, Daniel y Nehemías: orar por el pueblo
    "intercesion-2-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué era para Samuel dejar de orar por el pueblo?", reverso: "Pecar contra Dios.", apoyo: "Para él, dejar de orar por el pueblo era pecar contra Dios" },
              { frente: "Junto a la oración, ¿qué más le daría Samuel al pueblo?", reverso: "La enseñanza del camino bueno y recto.", apoyo: "Y junto a la oración, la enseñanza" },
              { frente: "¿Qué leyó Daniel en el libro de Jeremías?", reverso: "Que las desolaciones de Jerusalén durarían setenta años.", apoyo: "Daniel leyó en el libro de Jeremías que las desolaciones de Jerusalén durarían setenta años" },
              { frente: "¿Qué hizo Nehemías al saber que el muro estaba derribado?", reverso: "Lloró, ayunó y oró.", apoyo: "Cuando Nehemías supo que el muro de Jerusalén estaba derribado, lloró, ayunó y oró" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué entendieron Samuel, Daniel y Nehemías sobre sus tareas?", reverso: "Que una de sus tareas principales era orar por los suyos.", apoyo: "entendieron que una de sus tareas principales era orar por los suyos" },
              { frente: "¿Cómo confiesa Daniel el pecado del pueblo?", reverso: "Dice hemos pecado: el intercesor se incluye.", apoyo: "El intercesor se incluye" },
              { frente: "¿En qué se apoya Daniel al rogar, en vez de sus justicias?", reverso: "En las muchas misericordias de Dios.", apoyo: "La intercesión descansa en la misericordia de Dios" },
              { frente: "¿Qué hizo Nehemías después de orar?", reverso: "Actuó: pidió al rey que lo enviara a reedificar la ciudad.", apoyo: "Después de orar, actuó" },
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
            consigna: "Según Samuel, ¿qué sería pecar contra Jehová? Toca las palabras que lo dicen.",
            texto: "lejos sea de mí que peque yo contra Jehová [[cesando de rogar por vosotros]]",
            apoyo: "Samuel: dejar de orar por el pueblo es pecar contra Dios",
            ref: "1 Samuel 12:23",
            explica: "Para Samuel, dejar de orar por el pueblo era pecar contra Dios: lejos estaba de él cesar de rogar por ellos.",
          },
          {
            consigna: "Si Samuel dejara de rogar por el pueblo, ¿contra quién pecaría? Toca las palabras que lo dicen.",
            texto: "lejos sea de mí que peque yo [[contra Jehová]] cesando de rogar por vosotros",
            apoyo: "Para él, dejar de orar por el pueblo era pecar contra Dios",
            ref: "1 Samuel 12:23",
            explica: "Samuel dice que cesar de rogar por el pueblo sería pecar contra Jehová: orar por los suyos era parte de su servicio, no un extra.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un líder de célula te dice: Ya les enseño cada semana; orar por los de mi grupo es un extra, para cuando me sobre tiempo.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que orar por los suyos es parte de su servicio, como para Samuel.", bien: true, explica: "Para Samuel, dejar de orar por el pueblo era pecar contra Dios; y junto a la oración, la enseñanza." },
              { texto: "Que tiene razón: enseñar bien ya es suficiente para un líder.", explica: "Samuel enseñaba y también oraba: dejar de rogar por el pueblo era pecar contra Dios." },
              { texto: "Que deje la oración a los intercesores y él siga con la enseñanza.", explica: "Samuel no dejó la oración a otros: orar por los suyos era una de sus tareas principales." },
              { texto: "Que ore por ellos solo cuando alguno le pida oración.", explica: "Samuel no esperaba que se lo pidieran: cesar de rogar por el pueblo era pecar contra Jehová." },
            ],
            apoyo: "Orar por los tuyos es parte de tu servicio, no un extra",
            ref: "1 Samuel 12:23",
            explica: "Samuel unió la oración y la enseñanza: para él, dejar de orar por el pueblo era pecar contra Dios. Orar por los tuyos es parte de tu servicio, no un extra.",
          },
          {
            caso: "Una hermana del grupo de intercesión te dice: La gente de mi iglesia me decepcionó; ya no voy a orar por ellos.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que no deje de orar: para Samuel, eso era pecar contra Dios.", bien: true, explica: "Samuel entendió que dejar de rogar por el pueblo era pecar contra Dios." },
              { texto: "Que tiene derecho a dejar de orar por los que la decepcionaron.", explica: "Para Samuel, dejar de orar por el pueblo era pecar contra Dios." },
              { texto: "Que ore solo por los hermanos que la tratan bien en la iglesia.", explica: "Samuel rogaba por todo el pueblo: orar por los suyos era una de sus tareas principales." },
              { texto: "Que se cambie a otra iglesia donde valga la pena orar por la gente.", explica: "Orar por los suyos es parte del servicio: Samuel no cesó de rogar por el pueblo." },
            ],
            apoyo: "Samuel entendió que dejar de rogar por el pueblo era pecar contra Dios",
            ref: "1 Samuel 12:23",
            explica: "Samuel entendió que dejar de rogar por el pueblo era pecar contra Dios. Orar por los tuyos es parte de tu servicio, no un extra.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una oración como la de Daniel y Nehemías, o no? Lleva cada frase a su grupo.",
            grupos: ["Ora como Daniel y Nehemías", "No ora como ellos"],
            frases: [
              { texto: "Señor, hemos pecado y hemos cometido iniquidad", grupo: 0, explica: "Daniel no dice que pecaron ellos; dice: hemos pecado." },
              { texto: "Yo y la casa de mi padre hemos pecado", grupo: 0, explica: "Así confesó Nehemías: se incluyó en el pecado del pueblo." },
              { texto: "Te rogamos confiados en tus muchas misericordias", grupo: 0, explica: "La intercesión descansa en la misericordia de Dios." },
              { texto: "Señor, ellos pecaron; nosotros siempre te fuimos fieles", grupo: 1, explica: "Daniel era fiel, pero no se puso aparte: dijo hemos pecado." },
              { texto: "Escúchanos por todo lo que hemos ayunado", grupo: 1, explica: "Daniel ayunó, pero no se apoyó en sus méritos sino en las misericordias de Dios." },
              { texto: "Perdónalos a ellos, que son los únicos culpables", grupo: 1, explica: "El intercesor se incluye en la confesión del pueblo." },
            ],
            apoyo: "Daniel y Nehemías se incluyeron en la confesión del pueblo y se apoyaron en la misericordia de Dios, no en sus justicias",
            ref: "Daniel 9:2-5; Daniel 9:18-19; Nehemías 1:4-6",
            explica: "Daniel no dice que pecaron ellos; dice: hemos pecado. Nehemías confesó: yo y la casa de mi padre hemos pecado. Y no se apoyaron en sus justicias, sino en las muchas misericordias de Dios.",
          },
          {
            consigna: "¿Se incluye en la confesión del pueblo, o se pone aparte? Lleva cada frase a su grupo.",
            grupos: ["Se incluye en la confesión", "Se pone aparte del pueblo"],
            frases: [
              { texto: "Perdónanos, Señor, porque todos hemos pecado", grupo: 0 },
              { texto: "Nosotros también te hemos fallado como iglesia", grupo: 0 },
              { texto: "Confesamos nuestro pecado, y no solo el de ellos", grupo: 0 },
              { texto: "Señor, mira cómo pecan los demás en esta iglesia", grupo: 1 },
              { texto: "Yo no tengo nada que confesar; ellos sí", grupo: 1 },
              { texto: "Te pido por ellos, que son peores que yo", grupo: 1 },
            ],
            apoyo: "Daniel: el intercesor confiesa con el pueblo y dice hemos pecado",
            ref: "Daniel 9:2-5",
            explica: "Daniel era un hombre fiel, pero no dice que pecaron ellos; dice: hemos pecado. El intercesor se incluye.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que hizo Nehemías y lo que enseña.",
            texto: "Nehemías lloró, ayunó y [[oró]] por el muro derribado, y después [[actuó]]: la intercesión verdadera [[prepara]] el trabajo.",
            distractores: ["huyó", "olvidó", "reemplaza"],
            errores: {
              "huyó": "Nehemías lloró, ayunó y oró delante del Dios de los cielos.",
              "olvidó": "Después de orar, Nehemías actuó: pidió al rey que lo enviara a reedificar la ciudad.",
              reemplaza: "La intercesión verdadera no reemplaza el trabajo: lo prepara.",
            },
            apoyo: "La intercesión verdadera no reemplaza el trabajo: lo prepara",
            ref: "Nehemías 1:4-6; Nehemías 2:4-5",
            explica: "Nehemías lloró, ayunó y oró, y después de orar actuó: pidió al rey que lo enviara a reedificar la ciudad. La intercesión verdadera no reemplaza el trabajo: lo prepara.",
          },
          {
            consigna: "Completa cómo unió Nehemías la oración y el trabajo.",
            texto: "Cuando el rey le preguntó qué pedía, Nehemías [[oró]] al Dios de los cielos y pidió que lo [[enviara]] a reedificar la [[ciudad]].",
            distractores: ["mintió", "olvidara", "fortuna"],
            errores: {
              "mintió": "Nehemías dice: «Entonces oré al Dios de los cielos».",
              olvidara: "Nehemías pidió al rey que lo enviara a reedificar la ciudad.",
              fortuna: "Nehemías pidió que lo enviara a reedificar la ciudad, porque el muro de Jerusalén estaba derribado.",
            },
            apoyo: "Después de orar, actuó",
            ref: "Nehemías 2:4-5",
            explica: "Nehemías oró al Dios de los cielos y pidió al rey que lo enviara a reedificar la ciudad: después de orar, actuó.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "La intercesión verdadera confiesa, confía y se pone a trabajar",
            ref: "Nehemías 1:4-6; Nehemías 2:4-5",
            titulo: "El parque frente al templo",
            relato: [
              "Diriges el grupo de intercesión de tu iglesia. El parque frente al templo se volvió un lugar peligroso: hay basura, peleas y jóvenes sin rumbo.",
              "El grupo ha orado por el barrio varias semanas. Un hermano dice: Ya oramos; lo demás no es asunto nuestro.",
              "Tú recuerdas lo que hizo Nehemías cuando supo que el muro estaba derribado.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Como Nehemías, ¿con qué empieza el grupo?",
                opciones: [
                  { texto: "Con oración por el barrio, confesando también su propia falta.", bien: true, explica: "Nehemías lloró, ayunó y oró, y también confesó: yo y la casa de mi padre hemos pecado." },
                  { texto: "Con quejas contra los vecinos que dejaron que el parque se dañara.", explica: "Nehemías no se quejó de otros: oró y se incluyó en la confesión." },
                  { texto: "Con un plan de trabajo listo, sin perder más tiempo en orar.", explica: "Nehemías primero lloró, ayunó y oró; después actuó." },
                ],
                apoyo: "Nehemías: llora, ayuna, ora y después actúa",
                explica: "Nehemías lloró, ayunó y oró delante del Dios de los cielos, y también confesó el pecado con el pueblo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes al hermano que dijo que lo demás no es asunto suyo?",
                opciones: [
                  { texto: "Que la intercesión no reemplaza el trabajo: lo prepara.", bien: true, explica: "La intercesión verdadera no reemplaza el trabajo: lo prepara." },
                  { texto: "Que tiene razón: si ya oraron, Dios lo arreglará sin ellos.", explica: "Nehemías, después de orar, actuó: la oración prepara el trabajo." },
                  { texto: "Que mejor dejen de orar y se dediquen solo a trabajar.", explica: "Nehemías no dejó de orar: oró y después actuó." },
                ],
                apoyo: "La intercesión verdadera no reemplaza el trabajo: lo prepara",
                explica: "Después de orar, Nehemías actuó: pidió al rey que lo enviara a reedificar la ciudad.",
              },
              {
                tipo: "situacion",
                pregunta: "Te toca pedirle al alcalde permiso para limpiar el parque. ¿Qué haces, como Nehemías ante el rey?",
                opciones: [
                  { texto: "Oras al Dios de los cielos y luego le haces tu pedido.", bien: true, explica: "Cuando el rey le preguntó qué pedía, Nehemías oró al Dios de los cielos, y pidió." },
                  { texto: "Le haces el pedido sin orar, porque ya oraron bastante.", explica: "Nehemías volvió a orar justo antes de hacer su pedido al rey." },
                  { texto: "No le pides nada: si Dios quiere, el alcalde se enterará solo.", explica: "Nehemías oró y también pidió: la intercesión prepara el trabajo." },
                ],
                apoyo: "Después de orar, actuó",
                explica: "Nehemías dice: «Entonces oré al Dios de los cielos», y pidió que lo enviara a reedificar la ciudad.",
              },
              {
                tipo: "explica",
                apoyo: "Nehemías: llora, ayuna, ora y después actúa",
                clave: {
                  id: "pr-intercesion-2-4-a6-1",
                  tipo: "corta",
                  pregunta: "¿Cómo le explicarías al grupo la relación entre orar y actuar, con el ejemplo de Nehemías?",
                  ideas: [
                    { id: "oro", peso: 50, texto: "Nehemías lloró, ayunó y oró por el muro derribado.", formas: ["llor*", "ayun*", "(oro|oramos|orar|ora|orando|oracion)"] },
                    { id: "actuo", peso: 50, texto: "Después de orar, actuó: la intercesión no reemplaza el trabajo, lo prepara.", formas: ["actu*", "trabaj*", "prepara*", "pidio que lo enviara", "reedific*", "(hizo|hacer|hacemos|haremos) algo", "manos a la obra"] },
                  ],
                  errores: [
                    { id: "solo-orar", texto: "La intercesión verdadera no reemplaza el trabajo: lo prepara.", formas: ["no hace falta (trabajar|actuar|hacer)", "(reemplaza|sustituye) (el|al) trabajo", "solo (debemos|hay|tenemos|vamos) orar"], anula: "actuo" },
                  ],
                  modelo: "Nehemías lloró, ayunó y oró por el muro derribado. Después de orar, actuó: pidió al rey que lo enviara a reedificar la ciudad. La intercesión no reemplaza el trabajo: lo prepara.",
                },
              },
            ],
          },
          {
            apoyo: "Nehemías: llora, ayuna, ora y después actúa",
            ref: "Nehemías 2:4-5",
            titulo: "La casa que se quemó",
            relato: [
              "Una familia de tu iglesia perdió su casa en un incendio. Esa noche, el grupo de intercesión que diriges se reúne a orar por ellos.",
              "Una hermana propone, además, reunir ropa y ayuda para la familia. Otro hermano dice: Si oramos, no hace falta más.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué hace el grupo esa noche?",
                opciones: [
                  { texto: "Ora por la familia, y después organiza la ayuda.", bien: true, explica: "Como Nehemías: primero oró y después actuó." },
                  { texto: "Solo ora, porque ayudar sería desconfiar de Dios.", explica: "La intercesión verdadera no reemplaza el trabajo: lo prepara." },
                  { texto: "Solo reúne la ayuda, porque orar no les da de comer.", explica: "Nehemías no dejó de orar: lloró, ayunó y oró, y después actuó." },
                ],
                apoyo: "Después de orar, actuó",
                explica: "Nehemías lloró, ayunó y oró, y después de orar, actuó.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes al hermano que dijo que no hace falta más?",
                opciones: [
                  { texto: "Que orar no reemplaza el trabajo, sino que lo prepara.", bien: true, explica: "La intercesión verdadera no reemplaza el trabajo: lo prepara." },
                  { texto: "Que tiene razón: el que ora de verdad no necesita hacer nada.", explica: "Nehemías oró de verdad, y después actuó." },
                  { texto: "Que la oración sirve poco, y que lo que importa es la ayuda.", explica: "Nehemías no puso la oración a un lado: oró y después actuó." },
                ],
                apoyo: "La intercesión verdadera no reemplaza el trabajo: lo prepara",
                explica: "La intercesión verdadera confiesa, confía y se pone a trabajar.",
              },
              {
                tipo: "situacion",
                pregunta: "Vas a pedirle al pastor el salón para guardar la ayuda. ¿Qué haces antes, como Nehemías ante el rey?",
                opciones: [
                  { texto: "Oras al Dios de los cielos y luego le haces el pedido.", bien: true, explica: "Cuando el rey le preguntó qué pedía, Nehemías oró al Dios de los cielos, y pidió." },
                  { texto: "Le haces el pedido sin orar, porque ya oraron la noche anterior.", explica: "Nehemías volvió a orar justo antes de hacer su pedido al rey." },
                  { texto: "No le pides nada: si Dios quiere, el pastor lo sabrá solo.", explica: "Nehemías oró y también pidió: la intercesión prepara el trabajo." },
                ],
                apoyo: "Después de orar, actuó",
                explica: "Nehemías dice: «Entonces oré al Dios de los cielos», y pidió al rey que lo enviara a reedificar la ciudad.",
              },
              {
                tipo: "explica",
                apoyo: "La intercesión verdadera no reemplaza el trabajo: lo prepara",
                clave: {
                  id: "pr-intercesion-2-4-a6-2",
                  tipo: "corta",
                  pregunta: "Escribe qué hará el grupo por la familia y por qué, con el ejemplo de Nehemías.",
                  ideas: [
                    { id: "orar", peso: 50, texto: "Orará por la familia, como Nehemías, que lloró, ayunó y oró.", formas: ["(orar|ora|oramos|oraremos|orara|oracion|orando|oro)", "llor*", "ayun*", "interced*"] },
                    { id: "ayudar", peso: 50, texto: "Y después la ayudará, porque la intercesión no reemplaza el trabajo: lo prepara.", formas: ["ayud*", "actu*", "trabaj*", "prepara*", "organiz*", "reun* (ropa|ayuda|comida|cosas)", "(daremos|dara|dar|llevar|llevaremos) (ropa|comida|ayuda)"] },
                  ],
                  errores: [
                    { id: "solo-orar", texto: "La intercesión verdadera no reemplaza el trabajo: lo prepara.", formas: ["no hace falta (ayudar|trabajar|actuar|hacer|mas)", "(reemplaza|sustituye) (el|al) trabajo"], anula: "ayudar" },
                  ],
                  modelo: "El grupo orará por la familia, como Nehemías, que lloró, ayunó y oró. Y después la ayudará con ropa y comida, porque la intercesión no reemplaza el trabajo: lo prepara.",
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
            apoyo: "Daniel y Nehemías se incluyeron en la confesión del pueblo y se apoyaron en la misericordia de Dios, no en sus justicias",
            ref: "Daniel 9:2-5; Daniel 9:18-19; Nehemías 1:4-6",
            clave: {
              id: "pr-intercesion-2-4-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo confesaron Daniel y Nehemías el pecado del pueblo, y en qué apoyaron su ruego?",
              ideas: [
                { id: "incluye", peso: 50, texto: "Se incluyeron en la confesión: dijeron hemos pecado, no pecaron ellos.", formas: ["hemos pecado", "se (incluy*|incluir*)", "nos incluimos", "incluyendo*", "la casa de mi padre", "pecamos", "nosotros (pecamos|hemos)", "(se|nos) (puso|pusieron|ponemos) (con|junto)"] },
                { id: "misericordia", peso: 50, texto: "Se apoyaron en la misericordia de Dios, no en sus justicias.", formas: ["misericordia*", "no en (sus|nuestras|su) (justicias|justicia|meritos)"] },
              ],
              errores: [
                { id: "justicias", texto: "No elevamos nuestros ruegos confiados en nuestras justicias, sino en las misericordias de Dios.", formas: ["(apoy*|confia*|confiados|basa*) en (sus|nuestras|su) (justicias|justicia|meritos)"], anula: "misericordia" },
              ],
              modelo: "Daniel y Nehemías se incluyeron en la confesión: no dijeron pecaron ellos, sino hemos pecado. Y no se apoyaron en sus justicias, sino en las muchas misericordias de Dios.",
            },
          },
          {
            apoyo: "Describir la confesión de Daniel y de Nehemías, que se incluyen en el pecado del pueblo",
            ref: "Daniel 9:2-5; Daniel 9:18-19",
            clave: {
              id: "pr-intercesion-2-4-a7-2",
              tipo: "corta",
              pregunta: "En el grupo de intercesión, un hermano ora: Señor, perdona a esa gente que peca tanto. ¿Qué le enseñarías con la oración de Daniel?",
              ideas: [
                { id: "incluye", peso: 50, texto: "Que el intercesor se incluye: Daniel, siendo fiel, dijo hemos pecado.", formas: ["hemos pecado", "se (incluy*|incluir*)", "nos incluimos", "incluirse", "incluyendo*", "pecamos", "nosotros (pecamos|hemos|tambien)", "(se|nos) (puso|pone|ponemos|pusieron) (con|junto)"] },
                { id: "misericordia", peso: 50, texto: "Que rogamos confiados en las muchas misericordias de Dios, no en nuestras justicias.", formas: ["misericordia*", "no en (sus|nuestras|su) (justicias|justicia|meritos)"] },
              ],
              errores: [
                { id: "justicias", texto: "No elevamos nuestros ruegos confiados en nuestras justicias, sino en las misericordias de Dios.", formas: ["(apoy*|confia*|confiados|basa*) en (sus|nuestras|su) (justicias|justicia|meritos)"], anula: "misericordia" },
              ],
              modelo: "Le enseñaría que el intercesor se incluye: Daniel era fiel, pero no dijo pecaron ellos, sino hemos pecado. Y que rogamos confiados en las muchas misericordias de Dios, no en nuestras justicias.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Cristo, nuestro intercesor
    "intercesion-2-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿A quién apunta toda la intercesión de la Biblia?", reverso: "A Jesucristo, que se puso en la brecha una vez y para siempre.", apoyo: "Toda la intercesión de la Biblia apunta a uno: Jesucristo, el que se puso en la brecha una vez y para siempre" },
              { frente: "¿Por quiénes oró Jesús en la cruz?", reverso: "Por los que lo crucificaban.", apoyo: "En la cruz, Jesús oró por los que lo crucificaban" },
              { frente: "¿Cuándo oró Jesús por Pedro?", reverso: "Antes de que Pedro lo negara.", apoyo: "Antes de que Pedro lo negara, Jesús ya había orado por él" },
              { frente: "¿Dejó Cristo de interceder al subir al cielo?", reverso: "No: hoy vive siempre para interceder por los suyos.", apoyo: "Cristo no dejó de interceder al subir al cielo" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Isaías, ¿por quiénes oraría el Siervo de Jehová?", reverso: "Por los transgresores.", apoyo: "Isaías anunció que oraría por los transgresores" },
              { frente: "En su oración antes de la cruz, ¿por quiénes más oró Jesús?", reverso: "Por los que habían de creer, también por nosotros.", apoyo: "Oró por los que habían de creer, también por nosotros" },
              { frente: "Según Romanos 8:34, ¿dónde está hoy Cristo?", reverso: "A la diestra de Dios, intercediendo por nosotros.", apoyo: "que ahora está a la diestra de Dios" },
              { frente: "Cuando caemos, ¿a quién tenemos para con el Padre?", reverso: "A un abogado: Jesucristo el justo.", apoyo: "Y cuando caemos, «abogado tenemos para con el Padre, a Jesucristo el justo»" },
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
            consigna: "Une cada pasaje con la intercesión de Cristo que muestra.",
            pares: [
              ["Isaías 53:12", "Anuncia que oraría por los transgresores"],
              ["Lucas 23:34", "Ora por los que lo crucificaban"],
              ["Lucas 22:31-32", "Ruega que la fe de Pedro no falte"],
              ["Juan 17:20-21", "Ora por los que han de creer"],
              ["Hebreos 7:25", "Vive siempre para interceder"],
            ],
            apoyo: "Cristo es el gran intercesor",
            explica: "Isaías anunció que oraría por los transgresores; en la cruz oró por los que lo crucificaban; rogó que la fe de Pedro no faltara; oró por los que habían de creer; y hoy vive siempre para interceder por los suyos.",
          },
          {
            consigna: "Une cada momento con lo que hizo Cristo por otros.",
            pares: [
              ["Siglos antes", "Isaías anuncia que intercedería"],
              ["En la cruz", "Pide perdón para los que lo crucifican"],
              ["Antes de que Pedro lo negara", "Ruega que su fe no falte"],
              ["Hoy, a la diestra de Dios", "Intercede por nosotros"],
            ],
            apoyo: "Explicar que Cristo intercedió en la tierra y sigue intercediendo en el cielo",
            explica: "Siglos antes, Isaías anunció que intercedería; en la cruz oró por los que lo crucificaban; antes de que Pedro lo negara, rogó que su fe no faltara; y hoy, a la diestra de Dios, intercede por nosotros.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Antes de que Pedro lo negara, ¿qué pidió Jesús por él? Toca las palabras que lo dicen.",
            texto: "pero yo he rogado por ti, [[que tu fe no falte]]",
            apoyo: "Antes de que Pedro lo negara, Jesús ya había orado por él",
            ref: "Lucas 22:31-32",
            explica: "Jesús rogó por Pedro que su fe no faltara. Pedro cayó, pero no se perdió.",
          },
          {
            consigna: "Según Hebreos 7:25, ¿qué puede hacer Cristo por los que por él se acercan a Dios? Toca las palabras que lo dicen.",
            texto: "puede también [[salvar perpetuamente]] a los que por él se acercan a Dios, viviendo siempre para interceder por ellos",
            apoyo: "Cristo no dejó de interceder al subir al cielo",
            ref: "Hebreos 7:25",
            explica: "Como sumo sacerdote, Cristo puede salvar perpetuamente a los que por él se acercan a Dios, porque vive siempre para interceder por ellos.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un intercesor del grupo te dice: Hablé mal de un hermano y ya no me siento digno de orar por nadie; mejor dejo el grupo.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que Jesús oró por Pedro antes de su caída y luego le dio una tarea.", bien: true, explica: "Pedro cayó, pero no se perdió; y Jesús le dio una tarea: una vez vuelto, confirmar a sus hermanos." },
              { texto: "Que tiene razón: el que cae ya no puede volver a orar por los demás.", explica: "Pedro cayó, pero no se perdió, y Jesús le dio una tarea: confirmar a sus hermanos." },
              { texto: "Que ore muchas horas más, para ganarse otra vez el favor de Dios.", explica: "No intercedemos para ganar el favor de Dios: nos unimos a la intercesión de Cristo." },
              { texto: "Que Cristo solo intercede por los que nunca le fallan en nada.", explica: "Jesús oró por Pedro antes de su caída; y cuando caemos, «abogado tenemos para con el Padre, a Jesucristo el justo»." },
            ],
            apoyo: "Pedro cayó, pero no se perdió",
            ref: "Lucas 22:31-32; 1 Juan 2:1",
            explica: "Antes de que Pedro lo negara, Jesús ya había orado por él. Pedro cayó, pero no se perdió; y cuando caemos, «abogado tenemos para con el Padre, a Jesucristo el justo».",
          },
          {
            caso: "Una intercesora cansada te dice: Yo oro por todos, pero siento que nadie ora por mí.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que Cristo ya ora por ella: vive siempre para interceder.", bien: true, explica: "Antes de que tú ores por otros, Cristo ya está orando por ti: vive siempre para interceder por los suyos." },
              { texto: "Que así es este ministerio: el intercesor ora y nadie ora por él.", explica: "Cristo no dejó de interceder al subir al cielo: hoy intercede por los suyos." },
              { texto: "Que ore todavía más, para que Dios por fin se fije en ella.", explica: "No intercedemos para ganar el favor de Dios: Cristo ya está orando por ella." },
              { texto: "Que deje de orar por otros hasta que alguien ore por ella.", explica: "Cristo ya ora por ella; nuestra intercesión se une a la suya." },
            ],
            apoyo: "Antes de que tú ores por otros, Cristo ya está orando por ti",
            ref: "Hebreos 7:25",
            explica: "Antes de que tú ores por otros, Cristo ya está orando por ti: hoy, a la diestra de Dios, vive siempre para interceder por los suyos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la intercesión de Cristo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Jesús oró por Pedro antes de que lo negara.", verdad: true, explica: "Antes de que Pedro lo negara, Jesús ya había orado por él.", apoyo: "Oró por Pedro antes de su caída" },
              { texto: "Cristo dejó de interceder cuando subió al cielo.", verdad: false, explica: "Cristo no dejó de interceder al subir al cielo: vive siempre para interceder por los suyos.", apoyo: "Cristo no dejó de interceder al subir al cielo", ref: "Hebreos 7:25" },
              { texto: "En la cruz, Jesús oró por los que lo crucificaban.", verdad: true, explica: "En la cruz se cumplió lo que anunció Isaías: Jesús oró por los que lo crucificaban.", apoyo: "En la cruz se cumplió" },
            ],
          },
          {
            consigna: "Sobre Cristo, el gran intercesor: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Jesús oró por Pedro después de que lo negó.", verdad: false, explica: "Jesús ya había orado por él antes de que lo negara.", apoyo: "Antes de que Pedro lo negara, Jesús ya había orado por él" },
              { texto: "Hoy Cristo vive siempre para interceder por los suyos.", verdad: true, explica: "Como sumo sacerdote, vive siempre para interceder por los que por él se acercan a Dios.", apoyo: "Hoy vive siempre para interceder por los suyos", ref: "Hebreos 7:25" },
              { texto: "En la cruz, Jesús pidió que castigaran a los que lo crucificaban.", verdad: false, explica: "Jesús oró por los que lo crucificaban: pidió al Padre que los perdonara.", apoyo: "Jesús oró por los que lo crucificaban", ref: "Lucas 23:34" },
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
            consigna: "¿Esta manera de interceder se une a la de Cristo, o no? Lleva cada frase a su grupo.",
            grupos: ["Se une a la intercesión de Cristo", "No se une a la de Cristo"],
            frases: [
              { texto: "Ora sabiendo que Cristo ya ora por los suyos", grupo: 0 },
              { texto: "Ora por otros, no como mediador, sino unido a Cristo", grupo: 0 },
              { texto: "Ora por el que cayó, confiando en nuestro abogado", grupo: 0 },
              { texto: "Ora para ganarse el favor de Dios", grupo: 1 },
              { texto: "Se presenta como mediador de aquellos por quienes ora", grupo: 1 },
              { texto: "Cree que, si él no ora, nadie intercede por ellos", grupo: 1 },
            ],
            apoyo: "No intercedemos para ganar el favor de Dios ni como mediadores: nos unimos a la intercesión de Cristo, que ya ora por los suyos",
            explica: "No intercedemos para ganar el favor de Dios ni como mediadores: nos unimos a la intercesión de Cristo, que ya ora por los suyos.",
          },
          {
            consigna: "¿Así es nuestra intercesión, según la lección, o no? Lleva cada frase a su grupo.",
            grupos: ["Así es nuestra intercesión", "Así no es nuestra intercesión"],
            frases: [
              { texto: "Se une a la intercesión de Cristo", grupo: 0 },
              { texto: "No reemplaza la intercesión de Cristo", grupo: 0 },
              { texto: "Se hace sabiendo que Cristo ya ora por los suyos", grupo: 0 },
              { texto: "Ocupa el lugar de Cristo, que ya no intercede", grupo: 1 },
              { texto: "Sirve para ganar el favor de Dios", grupo: 1 },
              { texto: "Hace del creyente un mediador", grupo: 1 },
            ],
            apoyo: "Nuestra intercesión no lo reemplaza: se une a la suya",
            explica: "Nuestra intercesión no reemplaza la de Cristo: se une a la suya. No intercedemos para ganar el favor de Dios ni como mediadores.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Esto cambia nuestra manera de orar por otros",
            ref: "Hebreos 7:25; Romanos 8:34",
            clave: {
              id: "pr-intercesion-2-5-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se relaciona nuestra intercesión con la intercesión de Cristo?",
              ideas: [
                { id: "une", peso: 50, texto: "Nuestra intercesión se une a la de Cristo, que ya ora por los suyos.", formas: ["(se|nos) (une|unen|unimos|unir|unirnos|unirse|unida|unido|unidos)", "unid* a", "junto (a|con) (cristo|el|jesus)", "nos sumamos", "se suma"] },
                { id: "noreemplaza", peso: 50, negativa: true, texto: "No lo reemplaza: no intercedemos como mediadores ni para ganar el favor de Dios.", formas: ["no (lo|la|le) (reemplaza|reemplazamos|sustituye|sustituimos)", "no reemplaz*", "(no|ni) (somos|como|seamos) mediador*", "(no|ni) para ganar*", "no (es|para) ganar*", "(sin|no|ni) (ocupar|ocupamos|tomar|tomamos) lugar"] },
              ],
              errores: [
                { id: "ganar", texto: "No intercedemos para ganar el favor de Dios.", formas: ["para ganar (el|su) favor", "(somos|ser) mediador*"], anula: "noreemplaza" },
              ],
              modelo: "Nuestra intercesión se une a la de Cristo, que ya ora por los suyos. No lo reemplaza: no intercedemos como mediadores ni para ganar el favor de Dios.",
            },
          },
          {
            apoyo: "Nuestra intercesión no lo reemplaza: se une a la suya",
            ref: "Hebreos 7:25",
            clave: {
              id: "pr-intercesion-2-5-a7-2",
              tipo: "corta",
              pregunta: "Un hermano del grupo dice: Si Cristo ya intercede por todos, nuestra oración sobra. ¿Qué le respondes?",
              ideas: [
                { id: "une", peso: 50, texto: "Que no sobra: nuestra intercesión se une a la de Cristo, que ya ora por los suyos.", formas: ["(se|nos) (une|unen|unimos|unir|unirnos|unirse|unida|unido|unidos)", "unid* a", "junto (a|con) (cristo|el|jesus)", "nos sumamos", "se suma"] },
                { id: "noreemplaza", peso: 50, negativa: true, texto: "Que no lo reemplaza ni nos hace mediadores: oramos unidos a él.", formas: ["no (lo|la|le) (reemplaza|reemplazamos|sustituye|sustituimos)", "no reemplaz*", "(no|ni) (somos|como|seamos) mediador*", "ni mediador*", "no hace mediador*", "(sin|no|ni) (ocupar|ocupamos|tomar|tomamos) lugar", "(no|ni) para ganar*"] },
              ],
              errores: [
                { id: "sobra", texto: "Nuestra intercesión no sobra: se une a la de Cristo.", formas: ["tiene razon", "(si|claro) sobra", "no hace falta orar"], anula: "une" },
              ],
              modelo: "Le respondo que nuestra oración no sobra: se une a la intercesión de Cristo, que ya ora por los suyos. No lo reemplaza ni nos hace mediadores; oramos unidos a él.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Interceder hoy: por quiénes y cómo
    "intercesion-2-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por quiénes manda Jesús orar en Mateo 5:44?", reverso: "Por los enemigos: los que nos ultrajan y persiguen.", apoyo: "Jesús manda orar aun por los enemigos" },
              { frente: "¿Qué vence la intercesión por los enemigos?", reverso: "El rencor.", apoyo: "La intercesión vence el rencor" },
              { frente: "¿Qué manda pedir Jesús al Señor de la mies?", reverso: "Que envíe obreros a su mies.", apoyo: "Y manda orar por la obra" },
              { frente: "¿Qué hacía la iglesia cuando Pedro estaba preso?", reverso: "Oraba sin cesar a Dios por él.", apoyo: "Y por los que sufren: cuando Pedro estaba preso" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Por quiénes oraba Pablo, según Romanos 10:1?", reverso: "Por Israel, para salvación: por los que no conocían a Cristo.", apoyo: "Pablo oraba por los que no conocían a Cristo" },
              { frente: "¿Qué pedía Pablo para los que predican?", reverso: "Que se les diera palabra para anunciar con denuedo el evangelio.", apoyo: "Pide también orar «por todos los santos», y por los que predican" },
              { frente: "¿Qué pedía Epafras para los colosenses?", reverso: "Que estuvieran firmes, perfectos y completos en todo lo que Dios quiere.", apoyo: "y pedía algo concreto" },
              { frente: "¿Para qué sirve una lista de oración o un cuaderno?", reverso: "Para no olvidar y para ver las respuestas.", apoyo: "Con una lista de oración o un cuaderno, para no olvidar y para ver las respuestas" },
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
            consigna: "Une a cada uno con lo que la Biblia manda pedir por él.",
            pares: [
              ["Los enemigos", "Orar por los que nos ultrajan y persiguen"],
              ["La obra", "Que el Señor de la mies envíe obreros"],
              ["Los que no conocen a Cristo", "Su salvación, como Pablo por Israel"],
              ["Los que predican", "Palabra para anunciar con denuedo"],
              ["Los que sufren", "Oración sin cesar, como por Pedro preso"],
            ],
            apoyo: "La Biblia manda interceder por todos",
            explica: "Jesús manda orar por los enemigos y por obreros para la mies; Pablo oraba por la salvación de Israel y pedía palabra para los que predican; y la iglesia oraba sin cesar por Pedro preso.",
          },
          {
            consigna: "Une cada pasaje con las personas por las que manda orar.",
            pares: [
              ["Mateo 5:44", "Los que nos ultrajan y persiguen"],
              ["Mateo 9:37-38", "Los obreros de la mies"],
              ["Romanos 10:1", "Israel, para salvación"],
              ["Efesios 6:18-19", "Los santos y los que predican"],
              ["Hechos 12:5", "Pedro, preso"],
            ],
            apoyo: "Enumerar por quiénes manda orar la Biblia",
            explica: "Mateo 5:44 manda orar por los que nos ultrajan y persiguen; Mateo 9:37-38, por obreros para la mies; en Romanos 10:1 Pablo ora por Israel, para salvación; Efesios 6:18-19 pide por los santos y los que predican; y en Hechos 12:5 la iglesia ora por Pedro preso.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una joven nueva en el grupo de intercesión te dice: Ya oré una vez por la salvación de mi papá. ¿Tengo que seguir pidiendo?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que siga orando por él: siempre, y no una sola vez.", bien: true, explica: "Se intercede con perseverancia: siempre, no una sola vez, como Epafras." },
              { texto: "Que no: pedir dos veces lo mismo es una forma de dudar de Dios.", explica: "Epafras estaba siempre rogando encarecidamente: se intercede con perseverancia." },
              { texto: "Que deje el pedido en manos del grupo y que ella no ore más.", explica: "Se puede orar en grupo, pero también solo, y con perseverancia." },
              { texto: "Que solo vuelva a orar si ve alguna señal de cambio en él.", explica: "La perseverancia no espera señales: se ora siempre, no una sola vez." },
            ],
            apoyo: "Con perseverancia: siempre, no una sola vez",
            ref: "Colosenses 4:12",
            explica: "Epafras estaba siempre rogando encarecidamente en sus oraciones: se intercede con perseverancia, siempre, no una sola vez.",
          },
          {
            caso: "Un hermano del grupo de intercesión te dice: Yo oro por todos así: Señor, bendícelos. No sé qué más pedir.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que pida cosas concretas por cada uno, conforme a lo que Dios quiere.", bien: true, explica: "Epafras pedía algo concreto: que estuvieran firmes, perfectos y completos en todo lo que Dios quiere." },
              { texto: "Que siga así, porque pedir cosas concretas es meterse en la vida ajena.", explica: "Epafras pedía algo concreto: se intercede con peticiones concretas." },
              { texto: "Que pida por cada uno lo que a él le parezca mejor, quiera Dios o no.", explica: "Las peticiones concretas van conforme a lo que Dios quiere." },
              { texto: "Que deje de orar por todos y ore solamente por su propia familia.", explica: "La Biblia manda interceder por todos." },
            ],
            apoyo: "Con peticiones concretas, conforme a lo que Dios quiere",
            ref: "Colosenses 4:12",
            explica: "Epafras pedía algo concreto: que estuvieran firmes, perfectos y completos en todo lo que Dios quiere.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo oraba Epafras por los colosenses.",
            texto: "Epafras oraba [[siempre]] por los colosenses y pedía algo [[concreto]]: que estuvieran [[firmes]] en todo lo que Dios quiere.",
            distractores: ["poco", "vago", "ricos"],
            errores: {
              poco: "Epafras estaba siempre rogando encarecidamente por ellos en sus oraciones.",
              vago: "Epafras pedía algo concreto: que estuvieran firmes, perfectos y completos.",
              ricos: "Epafras pedía que estuvieran firmes, perfectos y completos en todo lo que Dios quiere.",
            },
            apoyo: "Epafras es un modelo: estaba «siempre rogando encarecidamente por vosotros en sus oraciones», y pedía algo concreto",
            ref: "Colosenses 4:12",
            explica: "Epafras estaba siempre rogando encarecidamente por los colosenses, y pedía algo concreto: que estuvieran firmes, perfectos y completos en todo lo que Dios quiere.",
          },
          {
            consigna: "Completa cómo se intercede.",
            texto: "Se intercede con perseverancia, con peticiones [[concretas]] y con acción de [[gracias]], solo o en grupo, y con una [[lista]] para no olvidar.",
            distractores: ["vagas", "quejas", "excusa"],
            errores: {
              vagas: "Se intercede con peticiones concretas, conforme a lo que Dios quiere.",
              quejas: "Se intercede con acción de gracias por cada persona.",
              excusa: "Una lista de oración o un cuaderno ayudan a no olvidar y a ver las respuestas.",
            },
            apoyo: "Se intercede con perseverancia, con peticiones concretas y con acción de gracias, solo o en grupo",
            explica: "Se intercede con perseverancia, con peticiones concretas y con acción de gracias, solo o en grupo; y una lista de oración o un cuaderno ayuda a no olvidar y a ver las respuestas.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Así intercede un creyente, según la lección, o no? Lleva cada frase a su grupo.",
            grupos: ["Así se intercede", "Así no se intercede"],
            frases: [
              { texto: "Siempre, no una sola vez", grupo: 0 },
              { texto: "Con peticiones concretas, conforme a lo que Dios quiere", grupo: 0 },
              { texto: "Dando gracias por cada persona", grupo: 0 },
              { texto: "Con una lista para no olvidar y ver las respuestas", grupo: 0 },
              { texto: "Una sola vez, y después se olvida", grupo: 1 },
              { texto: "Pidiendo cosas vagas por todos a la vez", grupo: 1 },
              { texto: "Contando los secretos de otros para que oren mejor", grupo: 1 },
              { texto: "Solo por los amigos, nunca por los enemigos", grupo: 1 },
            ],
            apoyo: "Aplicar formas prácticas de interceder con perseverancia y peticiones concretas",
            explica: "Se intercede con perseverancia, con peticiones concretas y con acción de gracias, con una lista para no olvidar, y guardando lo que se confía. Y Jesús manda orar aun por los enemigos.",
          },
          {
            consigna: "¿Qué muestra cada ejemplo: perseverancia, una petición concreta o acción de gracias? Lleva cada frase a su grupo.",
            grupos: ["Perseverancia", "Una petición concreta", "Acción de gracias"],
            frases: [
              { texto: "Ora por su vecino cada mañana durante meses", grupo: 0 },
              { texto: "Sigue orando por su hijo aunque no ve cambios", grupo: 0 },
              { texto: "Vuelve a orar por su tío una y otra vez", grupo: 0 },
              { texto: "Pide que su amiga esté firme en lo que Dios quiere", grupo: 1 },
              { texto: "Pide al Señor de la mies que envíe obreros a su barrio", grupo: 1 },
              { texto: "Da gracias a Dios por cada hermano de su lista", grupo: 2 },
              { texto: "Agradece a Dios por la vida de su pastor", grupo: 2 },
            ],
            apoyo: "Con peticiones concretas, conforme a lo que Dios quiere",
            explica: "Orar siempre, no una sola vez, es perseverancia; pedir que alguien esté firme en lo que Dios quiere es una petición concreta; y dar gracias por cada persona es acción de gracias.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Lo que se confía en oración se cuida",
            ref: "Proverbios 11:13",
            situacion: "Diriges la reunión de intercesión de los viernes. Durante la semana te llegaron varios pedidos de oración, algunos en confianza.",
            escenas: [
              {
                id: "e1",
                narra: "Antes de la reunión, una hermana te cuenta en confianza un problema fuerte de su matrimonio y te pide que ores por ella.",
                pregunta: "¿Qué haces con lo que te contó?",
                opciones: [
                  { texto: "Lo guardas en secreto y sigues orando por ella con fidelidad.", valor: 2, explica: "El de espíritu fiel lo guarda todo: lo que se confía en oración se cuida.", siguiente: "e2" },
                  { texto: "Lo cuentas en el grupo con detalles, para que oren mejor por ella.", valor: 0, explica: "El intercesor recibe confidencias, y no las cuenta a otros con la excusa de pedir oración.", siguiente: "e1b" },
                  { texto: "Lo guardas, pero oras por ella esa noche y no vuelves a hacerlo.", valor: 1, explica: "Guardarlo está bien, pero se intercede con perseverancia: siempre, no una sola vez.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al día siguiente, la hermana se entera de que su problema se comentó en el grupo, y se siente traicionada.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pides perdón y desde ahora guardas lo que te confían.", valor: 2, explica: "Lo que se confía en oración se cuida: el de espíritu fiel lo guarda todo.", siguiente: "e2" },
                  { texto: "Le dices que fue para orar, y que no tiene por qué molestarse.", valor: 0, explica: "Contar una confidencia con la excusa de pedir oración es andar en chismes, que descubre el secreto.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "En la reunión, un hermano dice: Oremos por la familia Rojas; ya saben lo que les pasó… y empieza a dar detalles.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo detienes con amor y oran por ellos sin contar más.", valor: 2, explica: "El intercesor no cuenta confidencias con la excusa de pedir oración: lo que se confía en oración se cuida." },
                  { texto: "Lo dejas seguir: si es para orar, no es chisme.", valor: 0, explica: "Contar lo que otros confiaron, aunque sea para orar, descubre el secreto: eso es andar en chismes." },
                  { texto: "Lo dejas terminar y después le pides que no lo repita.", valor: 1, explica: "Hablar con él después ayuda, pero lo que se confía en oración se cuida desde el principio." },
                ],
              },
              {
                id: "e3",
                narra: "Al terminar, una joven del grupo te pregunta qué le pasa a la hermana por la que oraste en silencio.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que es algo que te confiaron, y que lo guardas.", valor: 2, explica: "El de espíritu fiel lo guarda todo." },
                  { texto: "Le cuentas un poco, porque ella también es intercesora.", valor: 0, explica: "Ser intercesora no le da derecho a saber lo que otro confió: lo que se confía en oración se cuida." },
                  { texto: "Cambias de tema sin explicarle nada, y la dejas confundida.", valor: 1, explica: "Guardas el secreto, que es lo importante; también puedes decirle con amor que es algo confiado." },
                ],
              },
            ],
          },
          {
            apoyo: "El intercesor recibe confidencias, y no las cuenta a otros con la excusa de pedir oración",
            ref: "Proverbios 11:13",
            situacion: "Recibes por mensaje los pedidos de oración de la iglesia y armas cada semana la lista del grupo de intercesión.",
            escenas: [
              {
                id: "e1",
                narra: "Un joven te escribe en confianza que está luchando con un pecado, y te pide que ores por él.",
                pregunta: "¿Qué haces con su pedido?",
                opciones: [
                  { texto: "Lo guardas para ti y oras por él con perseverancia.", valor: 2, explica: "El intercesor recibe confidencias y no las cuenta a otros; y ora con perseverancia.", siguiente: "e2" },
                  { texto: "Lo copias en el chat del grupo para que todos oren por él.", valor: 0, explica: "El intercesor no cuenta las confidencias con la excusa de pedir oración.", siguiente: "e1b" },
                  { texto: "Lo guardas, pero oras por él una sola vez y te olvidas.", valor: 1, explica: "Guardarlo está bien, pero se intercede con perseverancia: siempre, no una sola vez.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "En el chat, otro del grupo comenta sobre el joven, y la noticia empieza a correr por la iglesia.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Borras el mensaje y le pides perdón al joven.", valor: 2, explica: "Lo que se confía en oración se cuida: reconocer la falta y cuidarlo desde ahora es lo fiel.", siguiente: "e2" },
                  { texto: "Lo dejas así: lo importante es que muchos oren por él.", valor: 0, explica: "«El que anda en chismes descubre el secreto; Mas el de espíritu fiel lo guarda todo».", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una hermana del grupo te dice: Cuéntame de quién es ese pedido que no pusiste en la lista; yo también quiero orar.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que es un pedido que te confiaron, y que lo guardas.", valor: 2, explica: "Lo que se confía en oración se cuida: el de espíritu fiel lo guarda todo." },
                  { texto: "Le cuentas todo, porque ella lo quiere para orar por él.", valor: 0, explica: "El intercesor no cuenta las confidencias con la excusa de pedir oración." },
                  { texto: "Le dices que no puedes contarle, sin explicarle por qué.", valor: 1, explica: "Guardas el secreto, que es lo importante; puedes explicarle con amor que es algo que te confiaron." },
                ],
              },
              {
                id: "e3",
                narra: "Semanas después, el joven te cuenta que Dios le dio la victoria sobre ese pecado.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Das gracias a Dios con él y lo anotas en tu cuaderno.", valor: 2, explica: "Se intercede con acción de gracias, y el cuaderno sirve para ver las respuestas; lo confiado sigue guardado." },
                  { texto: "Lo cuentas en el grupo como testimonio, con su nombre.", valor: 0, explica: "Lo que se confía en oración se cuida, también después de la respuesta." },
                  { texto: "Te alegras con él, pero no das gracias ni lo anotas.", valor: 1, explica: "Alegrarte está bien; también se intercede con acción de gracias y se anotan las respuestas." },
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
            apoyo: "Lo que se confía en oración se cuida",
            ref: "Proverbios 11:13",
            clave: {
              id: "pr-intercesion-2-6-a7-1",
              tipo: "corta",
              pregunta: "¿Qué hace el intercesor con lo que le confían, y qué dice Proverbios 11:13?",
              ideas: [
                { id: "guarda", peso: 50, texto: "Lo guarda: no cuenta las confidencias a otros con la excusa de pedir oración.", formas: ["guard*", "no (las|lo|los) (cuenta|cuente|contamos|divulga|repite)", "no (contar|cuenta|cuente|divulga|divulgar|repite)", "(lo|las|los) cuida", "se cuida", "con fidelidad", "en secreto", "sin (decirlo|contarlo|contarlas|contar)", "no (decirlo|contarlo|contarlas)"] },
                { id: "proverbio", peso: 50, texto: "El que anda en chismes descubre el secreto; el de espíritu fiel lo guarda todo.", formas: ["chism*", "descubre el secreto", "espiritu fiel", "lo guarda todo", "el fiel"] },
              ],
              modelo: "El intercesor guarda lo que le confían y no lo cuenta a otros con la excusa de pedir oración. Proverbios dice que el que anda en chismes descubre el secreto, mas el de espíritu fiel lo guarda todo.",
            },
          },
          {
            apoyo: "Valorar la fidelidad con lo que se confía en oración",
            ref: "Proverbios 11:13",
            clave: {
              id: "pr-intercesion-2-6-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que contar en el grupo los problemas que otros le confían no es chisme si es para orar. ¿Qué le respondes?",
              ideas: [
                { id: "excusa", peso: 50, negativa: true, texto: "Que el intercesor no cuenta las confidencias a otros con la excusa de pedir oración.", formas: ["excusa", "pretexto", "no (las|lo|los) (cuenta|cuente|cuentes|contamos|contemos)", "no (debe|deben|debemos) contar", "no (contar|cuenta|cuente)", "aunque sea para orar", "aun para orar", "si es chisme", "sigue siendo chisme", "tambien es chisme"] },
                { id: "fiel", peso: 50, texto: "Que lo que se confía en oración se cuida: el de espíritu fiel lo guarda todo.", formas: ["se cuida", "(lo|las|los) cuid*", "guard*", "espiritu fiel", "fiel*", "descubre el secreto", "con fidelidad"] },
              ],
              errores: [
                { id: "razon", texto: "El intercesor no cuenta las confidencias con la excusa de pedir oración.", formas: ["tiene razon"], anula: "excusa" },
              ],
              modelo: "Le respondo que sí es chisme: el intercesor no cuenta las confidencias a otros con la excusa de pedir oración. Lo que se confía en oración se cuida, porque el de espíritu fiel lo guarda todo.",
            },
          },
        ],
      },
    ],
  },
};
