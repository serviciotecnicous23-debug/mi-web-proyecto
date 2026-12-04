/**
 * Las prácticas de la materia `familia-consejeria-4` (especialidad Familia y consejería): adicciones y restauración.
 * Hechas solo con lo que dice cada lección (server/academia/contenido/familia-consejeria-4.ts), con la guía de
 * docs/academia-practicas.md.
 *
 * La adicción se practica solo como la describe la lección: NIDA la describe como una enfermedad crónica del cerebro y
 * la Biblia como algo que domina, como una esclavitud de la que Cristo libera; ninguna actividad pide decidir si es
 * pecado, enfermedad o las dos cosas. Los programas (Celebremos la recuperación, los grupos de doce pasos, Al-Anon y
 * Nar-Anon) y los tratamientos se nombran solo como los nombra la lección, sin preferir ninguno, y sobre medicamentos solo
 * se pregunta lo que ella dice: dejar de golpe el alcohol, las drogas o las pastillas puede ser peligroso y pide una
 * evaluación médica. Ante una emergencia, las opciones buenas son las de la lección: el 911, la naloxona siguiendo las
 * instrucciones del envase y quedarse con la persona hasta que llegue la ayuda; la línea de SAMHSA va siempre como la
 * escribe la lección (1-800-662-4357). La lección 5 no da detalles de la pornografía, y las prácticas tampoco.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_FAMILIA_CONSEJERIA_4: PracticasMateria = {
  materia: "familia-consejeria-4",
  mision: {
    titulo: "Que nadie camine solo",
    intro:
      "Tu pastor te pidió acompañar a los que luchan con una adicción y a sus familias. Un hermano te confiesa que bebe todas las noches, una madre agotada ya no sabe qué hacer con su hijo, alguien que dejó las pastillas tiene miedo de volver a caer, un joven vive atrapado por la pornografía y la iglesia quiere abrir un ministerio de recuperación. Vas a dirigir la primera conversación, ayudar a la familia a poner límites con amor, armar un plan de rendición de cuentas y otro de prevención de recaídas, y preparar a la iglesia para restaurar. Repasa las seis lecciones para tener listo cada paso.",
    cierre:
      "Ya sabes acompañar a los que luchan con una adicción: escuchar sin escandalizarte, cuidar la seguridad y derivar al médico, ayudar a la familia a dejar de pagar lo que destruye, caminar con la confesión, la rendición de cuentas y la comunidad, recibir con gracia al que cae y ayudar a la iglesia a ser un lugar donde se puede decir la verdad y empezar de nuevo. Cristo libera de verdad.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. ¿Qué es una adicción?
    "familia-consejeria-4-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Proverbios 23, ¿qué hace la adicción?", reverso: "Hace daño, y aun así se vuelve a buscar.", apoyo: "Así es la adicción: hace daño, y aun así se vuelve a buscar" },
              { frente: "¿Qué límite pone Pablo en 1 Corintios 6:12?", reverso: "No dejarse dominar de ninguna cosa.", apoyo: "Pablo pone un límite claro: «todas las cosas me son lícitas, mas yo no me dejaré dominar de ninguna»" },
              { frente: "Según NIDA, ¿qué clase de enfermedad es la adicción?", reverso: "Una enfermedad crónica del cerebro.", apoyo: "describe la adicción como una enfermedad crónica del cerebro" },
              { frente: "¿Qué prometió Jesús, según Juan 8?", reverso: "«si el Hijo os libertare, seréis verdaderamente libres».", apoyo: "Pero también prometió: «si el Hijo os libertare, seréis verdaderamente libres»" },
            ],
          },
          {
            tarjetas: [
              { frente: "En Romanos 7:15, ¿qué dice Pablo de su lucha?", reverso: "«no hago lo que quiero, sino lo que aborrezco, eso hago».", apoyo: "Pablo describe la lucha del que quiere y no puede: «no hago lo que quiero, sino lo que aborrezco, eso hago»" },
              { frente: "Según NIDA, ¿cómo busca y consume la droga la persona con una adicción?", reverso: "De manera compulsiva, aunque le haga daño.", apoyo: "la persona busca y consume la droga de manera compulsiva, aunque le haga daño" },
              { frente: "Según NIDA, ¿por qué es tan difícil dejar una adicción?", reverso: "Porque el cerebro cambia.", apoyo: "El cerebro cambia, y por eso dejarla es tan difícil y las recaídas son comunes" },
              { frente: "¿De qué esclavitud más honda habló Jesús?", reverso: "De la esclavitud del pecado.", apoyo: "Jesús habló de una esclavitud más honda, la del pecado" },
              { frente: "Si alguien está inconsciente o no respira bien después de consumir, ¿qué haces?", reverso: "Llamas al 911.", apoyo: "Y si alguien está inconsciente o no respira bien después de consumir, llama al 911" },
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
            consigna: "Une cada pasaje con lo que enseña sobre la adicción.",
            pares: [
              ["Proverbios 23:31-35", "Hace daño, y aun así se vuelve a buscar"],
              ["Romanos 7:15", "Quiere dejarla, pero no puede sola"],
              ["1 Corintios 6:12", "No dejarse dominar de ninguna cosa"],
              ["Juan 8:34-36", "Si el Hijo liberta, se es verdaderamente libre"],
            ],
            apoyo: "La adicción es algo que domina: hace daño y aun así se vuelve a buscar, como describe Proverbios, y la persona quiere dejarla y no puede sola, como dijo Pablo",
            ref: "Proverbios 23:31-35",
            explica: "Proverbios describe lo que hace daño y aun así se vuelve a buscar; en Romanos, Pablo habla del que quiere y no puede; en 1 Corintios, del límite de no dejarse dominar; y Jesús promete que si el Hijo liberta, se es verdaderamente libre.",
          },
          {
            consigna: "Une lo que ve la ciencia con lo que ve la Biblia, como los compara la lección.",
            pares: [
              ["El cerebro cambia y la persona pierde el control", "Algo que domina, como una esclavitud"],
              ["Necesita tratamiento, a veces médico", "Necesita libertad, y la libertad viene de Cristo"],
              ["Las recaídas son parte de la enfermedad", "El justo cae siete veces, y vuelve a levantarse"],
            ],
            apoyo: "Comparación: lo que ve la ciencia y lo que ve la Biblia",
            explica: "La lección compara el cerebro que cambia con algo que domina, como una esclavitud; el tratamiento con la libertad que viene de Cristo; y las recaídas con el justo que cae siete veces y vuelve a levantarse. Las dos juntas: la persona necesita a Dios, a su iglesia y, muchas veces, a los profesionales.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre las señales de una adicción tiene un error. Tócala.",
            frases: [
              "Necesita cada vez más para sentir lo mismo.",
              "Se siente mal cuando no consume, y vuelve a consumir para que se le pase.",
              "Cumple mejor que nunca en el trabajo, en la escuela y en la casa.",
              "Promete dejarlo y no puede.",
            ],
            malo: 2,
            correccion: "Una señal de una adicción es que deja de cumplir en el trabajo, en la escuela o en la casa.",
            apoyo: "Deja de cumplir en el trabajo, en la escuela o en la casa",
            explica: "Una de las señales de una adicción es que la persona deja de cumplir en el trabajo, en la escuela o en la casa.",
          },
          {
            consigna: "Una de estas frases sobre las señales de una adicción tiene un error. Tócala.",
            frases: [
              "Miente, esconde o pide dinero prestado sin decir para qué.",
              "Deja de consumir en cuanto pierde la salud, la familia o el trabajo.",
              "Necesita cada vez más para sentir lo mismo.",
              "Deja de cumplir en el trabajo, en la escuela o en la casa.",
            ],
            malo: 1,
            correccion: "Sigue consumiendo aunque haya perdido la salud, la familia o el trabajo.",
            apoyo: "Sigue consumiendo aunque haya perdido la salud, la familia o el trabajo",
            explica: "La persona con una adicción sigue consumiendo aunque haya perdido la salud, la familia o el trabajo: esa es una de las señales.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana de la iglesia te dice: Mi esposo promete cada semana que va a dejar de beber, y no puede. Además esconde las botellas y pide dinero prestado sin decir para qué.",
            pregunta: "¿Qué le dices de lo que está viendo?",
            opciones: [
              { texto: "Que son señales de una adicción, y que su esposo necesita ayuda.", bien: true, explica: "Prometer dejarlo y no poder, esconder y pedir dinero prestado sin decir para qué son señales de una adicción." },
              { texto: "Que no es una adicción mientras él siga cumpliendo en su trabajo.", explica: "Prometer dejarlo y no poder, y esconder o pedir dinero sin decir para qué, ya son señales de una adicción." },
              { texto: "Que si de verdad quisiera dejarlo, ya lo habría dejado él solito.", explica: "La persona con una adicción muchas veces sí quiere dejarla, pero no puede sola." },
              { texto: "Que es una mala racha, y que se le va a pasar sin hacer nada.", explica: "El consejero entiende qué es una adicción sin minimizarla: prometer dejarlo y no poder es una señal." },
            ],
            apoyo: "Promete dejarlo y no puede",
            explica: "Prometer dejarlo y no poder, esconder y pedir dinero prestado sin decir para qué son señales de una adicción. El consejero la entiende sin minimizarla y sin perder la esperanza.",
          },
          {
            caso: "Un joven de tu grupo te dice: Mi papá dice que controla la bebida, pero cada vez necesita más, se pone mal cuando no toma y ya perdió dos trabajos.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que esas son señales de una adicción, y que hay salida.", bien: true, explica: "Necesitar cada vez más, sentirse mal cuando no consume y seguir aunque haya perdido el trabajo son señales de una adicción. Y hay salida: Cristo libera de verdad." },
              { texto: "Que su papá controla la bebida, porque así lo dice él mismo.", explica: "Lo que cuenta muestra señales de una adicción: necesita cada vez más y se siente mal cuando no consume." },
              { texto: "Que perder dos trabajos no tiene que ver con lo que bebe.", explica: "Una señal de una adicción es seguir consumiendo aunque haya perdido la salud, la familia o el trabajo." },
              { texto: "Que necesitar cada vez más es normal en cualquiera que bebe.", explica: "Necesitar cada vez más para sentir lo mismo es una de las señales de una adicción." },
            ],
            apoyo: "Sigue consumiendo aunque haya perdido la salud, la familia o el trabajo",
            explica: "Necesitar cada vez más, sentirse mal cuando no consume y seguir consumiendo aunque haya perdido el trabajo son señales de una adicción.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos de la primera conversación con alguien que reconoce que tiene un problema, como los enseña la lección.",
            pasos: [
              "Agradecer su sinceridad: reconocerlo requiere valor",
              "Escuchar sin escandalizarse ni dar un sermón",
              "Preguntar por la seguridad",
              "Explicarle que dejarlo de golpe puede ser peligroso, y que lo vea un médico",
              "Ofrecerle el camino: el médico, la línea de SAMHSA, un grupo y la oración",
              "Un compromiso concreto: una cita con el médico esa misma semana",
            ],
            apoyo: "El consejero escucha sin escandalizarse, cuida la seguridad, deriva al médico y ofrece el camino de la libertad",
            explica: "Primero se agradece su sinceridad; después se escucha sin escandalizarse ni dar un sermón, se pregunta por la seguridad, se le explica que necesita que lo vea un médico, se le ofrece el camino y se acuerda un compromiso concreto.",
          },
          {
            consigna: "Un hermano te confiesa que bebe todas las noches y que no puede parar. Ordena lo que haces, como en el ejemplo de la lección.",
            pasos: [
              "Le agradeces que te lo cuente, porque reconocerlo requiere valor",
              "Le preguntas desde cuándo bebe, cuánto y qué ha perdido",
              "Le preguntas si maneja después de beber o si ha pensado en hacerse daño",
              "Le explicas que dejar el alcohol de golpe puede ser peligroso",
              "Le das la línea de SAMHSA, 1-800-662-4357, y le hablas de un grupo",
              "Acuerdan una cita con el médico esa semana y volver a reunirse",
            ],
            apoyo: "Paso 6, un compromiso concreto: una cita con el médico esa misma semana, y volver a reunirse",
            explica: "Así lo enseña la lección: agradecer su sinceridad, escuchar sin escandalizarse, preguntar por la seguridad, explicarle que necesita que lo vea un médico, ofrecerle el camino (el médico, la línea de SAMHSA, un grupo de recuperación y la oración) y un compromiso concreto.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 3, preguntar por la seguridad: si maneja después de beber, si hay violencia en la casa o si ha pensado en hacerse daño",
            situacion: "Eres consejero en tu iglesia. Al terminar el culto, un hermano te pide hablar a solas y te confiesa que bebe todas las noches y que no puede parar.",
            escenas: [
              {
                id: "e1",
                narra: "Te lo dice con la cabeza baja, muy avergonzado.",
                pregunta: "¿Qué le dices primero?",
                opciones: [
                  { texto: "Le agradeces su sinceridad: reconocerlo requiere valor.", valor: 2, explica: "Reconocer el problema es el primer paso, y requiere valor: por eso se empieza agradeciendo su sinceridad.", siguiente: "e2" },
                  { texto: "Le dices que estás muy sorprendido, que no lo esperabas de él.", valor: 0, explica: "Se escucha sin escandalizarse: reconocer el problema es el primer paso, y requiere valor.", siguiente: "e1b" },
                  { texto: "Le das un sermón para que entienda lo grave que es lo que hace.", valor: 0, explica: "Se escucha sin escandalizarse ni dar un sermón.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Se queda callado y parece arrepentido de haberte hablado.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le agradeces que te lo contara y lo escuchas con calma.", valor: 2, explica: "Reconocer el problema requiere valor: el consejero agradece su sinceridad y escucha sin escandalizarse.", siguiente: "e2" },
                  { texto: "Cambias de tema, para que ya no se sienta tan incómodo contigo.", valor: 0, explica: "Hace falta escucharlo: ¿desde cuándo?, ¿cuánto?, ¿qué ha perdido?", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Te cuenta que bebe desde hace años y que su esposa ya no aguanta.",
                pregunta: "¿Qué le preguntas ahora?",
                opciones: [
                  { texto: "Si maneja después de beber, si hay violencia o si ha pensado en hacerse daño.", valor: 2, explica: "Se pregunta por la seguridad: si maneja después de beber, si hay violencia en la casa o si ha pensado en hacerse daño." },
                  { texto: "Cuánto bebe y qué ha perdido, y con eso das por terminada la conversación.", valor: 1, explica: "Escuchar cuánto bebe y qué ha perdido está bien, pero también se pregunta por la seguridad." },
                  { texto: "Cuánto dinero gasta en alcohol cada semana, para que vea lo mal que lo está haciendo.", valor: 0, explica: "Se escucha sin dar un sermón, y se pregunta por la seguridad: si maneja después de beber, si hay violencia o si ha pensado en hacerse daño." },
                ],
              },
              {
                id: "e3",
                narra: "Al final te dice que va a dejar el alcohol esta misma noche, de golpe y sin ayuda.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que dejarlo de golpe puede ser peligroso, y que necesita que lo vea un médico.", valor: 2, explica: "Después de beber mucho tiempo, dejar el alcohol de golpe puede ser peligroso: necesita que lo vea un médico." },
                  { texto: "Que lo haga así: con fuerza de voluntad le basta, y que no necesita a nadie más.", valor: 0, explica: "El consejero no es médico: dejar el alcohol de golpe puede ser peligroso, y necesita que lo vea un médico." },
                  { texto: "Que lo deje de golpe esta noche, y que mañana te cuente cómo le fue con todo.", valor: 0, explica: "Dejar el alcohol de golpe, después de beber mucho tiempo, puede ser peligroso: necesita que lo vea un médico." },
                ],
              },
            ],
          },
          {
            apoyo: "Si la persona consume alcohol, drogas o pastillas todos los días, necesita una evaluación médica, porque dejarlos de golpe puede ser peligroso",
            situacion: "Una hermana de tu célula te pide hablar contigo. Al verse, te confiesa que toma pastillas todos los días, que ya no puede dejarlas y que tiene miedo.",
            escenas: [
              {
                id: "e1",
                narra: "Llora mientras te lo cuenta.",
                pregunta: "¿Cómo la escuchas?",
                opciones: [
                  { texto: "La escuchas con calma, sin escandalizarte ni darle un sermón.", valor: 2, explica: "Se escucha sin escandalizarse ni dar un sermón: ¿desde cuándo?, ¿cuánto?, ¿qué ha perdido?", siguiente: "e2" },
                  { texto: "Le dices que no puedes creer que ella sea capaz de hacer algo así.", valor: 0, explica: "El consejero escucha sin escandalizarse: reconocer el problema es el primer paso, y requiere valor.", siguiente: "e1b" },
                  { texto: "La oyes un momento y enseguida le das todos tus consejos.", valor: 1, explica: "Escucharla está bien, pero se escucha con calma: ¿desde cuándo?, ¿cuánto?, ¿qué ha perdido?", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Ella baja la mirada y dice que quizá no debió contarlo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le agradeces su sinceridad y la escuchas sin juzgarla.", valor: 2, explica: "Reconocer el problema es el primer paso, y requiere valor: se agradece su sinceridad.", siguiente: "e2" },
                  { texto: "Le dices que sí, que es mejor que nadie más se entere de esto.", valor: 0, explica: "Reconocer el problema es el primer paso: el consejero lo agradece y le ofrece el camino.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Te dice que mañana mismo va a dejar las pastillas, de golpe.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que dejarlas de golpe puede ser peligroso: necesita una evaluación médica.", valor: 2, explica: "Si la persona consume pastillas todos los días, necesita una evaluación médica, porque dejarlas de golpe puede ser peligroso." },
                  { texto: "Que es buena idea: lo mejor es cortar de raíz, de una vez y sin ayuda de nadie.", valor: 0, explica: "El consejero no es médico: dejarlas de golpe puede ser peligroso, y necesita una evaluación médica." },
                  { texto: "Que las deje mañana, y que tú la vas a estar acompañando en oración.", valor: 0, explica: "Orar con ella es parte del camino, pero dejarlas de golpe puede ser peligroso: necesita una evaluación médica." },
                ],
              },
              {
                id: "e3",
                narra: "Antes de despedirse, te pregunta dónde puede buscar ayuda.",
                pregunta: "¿Qué le ofreces?",
                opciones: [
                  { texto: "El médico, la línea de SAMHSA, un grupo de recuperación y la oración.", valor: 2, explica: "Ese es el camino: el médico, la línea nacional de ayuda de SAMHSA (1-800-662-4357), un grupo de recuperación y la oración." },
                  { texto: "Solo la oración: con eso ya no le hace falta ir a ver a ningún médico.", valor: 0, explica: "El consejero no es médico: el camino incluye el médico, la línea de SAMHSA, un grupo de recuperación y la oración." },
                  { texto: "Que lo piense sola unos meses, y que después vuelva a hablar contigo.", valor: 0, explica: "Se termina con un compromiso concreto: una cita con el médico esa misma semana, y volver a reunirse." },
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
            apoyo: "NIDA la describe como una enfermedad crónica del cerebro, con recaídas comunes, y la Biblia como una esclavitud de la que Cristo libera",
            ref: "Juan 8:34-36",
            clave: {
              id: "pr-familia-consejeria-4-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es una adicción según NIDA y según la Biblia?",
              ideas: [
                { id: "nida", peso: 50, texto: "NIDA la describe como una enfermedad crónica del cerebro: la persona busca y consume de manera compulsiva, aunque le haga daño.", formas: ["enfermedad cronica", "enfermedad del cerebro", "cronica del cerebro", "cerebro cambia", "cambia el cerebro", "compulsiv*", "aunque (le|les|nos|te) (haga|hace|cause|causa) dano"] },
                { id: "biblia", peso: 50, texto: "La Biblia la describe como algo que domina, como una esclavitud de la que Cristo libera.", formas: ["algo que domina", "algo que (lo|la|los|las|le|nos|te) domina", "que (lo|la|los|las|le) domina", "(esta|estan|estar|vive|viven|queda) (dominado|dominada|dominados|dominadas)", "dejarse dominar", "se deja dominar", "no (me|nos|te|se) (dejare|dejemos|dejes|deje|deja) dominar", "esclav*", "cristo (libera|liberta|libra|liberara)", "cristo (nos|los|lo|la|te) (libera|liberta|libra|hace)", "liber* cristo", "el hijo (os|nos|los|lo|te) (liberta|libera|libertare)", "verdaderamente libre*"] },
              ],
              modelo: "Según NIDA, la adicción es una enfermedad crónica del cerebro: la persona busca y consume la droga de manera compulsiva, aunque le haga daño. La Biblia la describe como algo que domina, como una esclavitud de la que Cristo libera.",
            },
          },
          {
            apoyo: "Las dos juntas: la persona es responsable de buscar ayuda, y necesita a Dios, a su iglesia y, muchas veces, a los profesionales",
            ref: "1 Corintios 6:12",
            clave: {
              id: "pr-familia-consejeria-4-1-a7-2",
              tipo: "corta",
              pregunta: "Según la lección, ¿qué dicen juntas la ciencia y la Biblia sobre lo que necesita la persona con una adicción?",
              ideas: [
                { id: "responsable", peso: 35, texto: "La persona es responsable de buscar ayuda.", formas: ["responsab*", "buscar ayuda", "busque ayuda", "busca ayuda", "pedir ayuda", "pida ayuda", "buscar la ayuda"] },
                { id: "dios", peso: 35, texto: "Necesita a Dios y a su iglesia: la libertad viene de Cristo.", formas: ["a dios", "de dios", "su iglesia", "la iglesia", "cristo", "jesus", "libertad"] },
                { id: "profesionales", peso: 30, texto: "Y, muchas veces, a los profesionales: necesita tratamiento, a veces médico.", formas: ["profesional*", "medic*", "tratamiento*", "doctor*"] },
              ],
              modelo: "Juntas dicen que la persona es responsable de buscar ayuda. Necesita a Dios y a su iglesia, porque la libertad viene de Cristo, y muchas veces a los profesionales, porque necesita tratamiento, a veces médico.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La familia del que lucha con una adicción
    "familia-consejeria-4-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Además del que consume, ¿quién sufre una adicción?", reverso: "Toda la familia, que se enferma alrededor de la adicción.", apoyo: "toda la familia se enferma alrededor de la adicción, y también necesita ayuda" },
              { frente: "En la parábola, ¿qué no hizo el padre del hijo pródigo?", reverso: "No fue al país lejano a pagarle la vida que llevaba.", apoyo: "El padre lo amaba, pero no fue al país lejano a pagarle la vida que llevaba" },
              { frente: "¿Cuándo volvió en sí el hijo menor?", reverso: "Cuando todo se acabó y nadie le daba.", apoyo: "Cuando todo se acabó, «nadie le daba»" },
              { frente: "Según Gálatas 6:5, ¿qué llevará cada uno?", reverso: "Su propia carga.", apoyo: "también dice: «porque cada uno llevará su propia carga»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué camino propone Efesios 4:15 para la familia?", reverso: "Seguir la verdad en amor: decir la verdad, sin dejar de amar.", apoyo: "El camino es «siguiendo la verdad en amor»: decir la verdad sobre la adicción, sin dejar de amar" },
              { frente: "¿Es amar cargar con las consecuencias que le tocan al otro?", reverso: "No: cada uno llevará su propia carga.", apoyo: "Amar no es cargar con las consecuencias que le tocan al otro" },
              { frente: "¿Qué hizo el hijo menor con sus bienes en el país lejano?", reverso: "Los desperdició viviendo perdidamente.", apoyo: "El hijo menor se fue y «desperdició sus bienes viviendo perdidamente»" },
              { frente: "Alrededor de una adicción, ¿quiénes se enferman también?", reverso: "La esposa, la madre y los hijos: toda la familia.", apoyo: "Una adicción enferma a toda la familia" },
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
            consigna: "Sobre cómo afecta una adicción a la familia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Una adicción la sufre solo el que consume.", verdad: false, explica: "Una adicción no la sufre solo el que consume: toda la familia se enferma alrededor de la adicción.", apoyo: "Una adicción no la sufre solo el que consume" },
              { texto: "La familia del que consume también necesita ayuda.", verdad: true, explica: "Toda la familia se enferma alrededor de la adicción, y también necesita ayuda.", apoyo: "toda la familia se enferma alrededor de la adicción, y también necesita ayuda" },
              { texto: "El padre del hijo pródigo fue al país lejano a pagarle la vida que llevaba.", verdad: false, explica: "El padre lo amaba, pero no fue al país lejano a pagarle la vida que llevaba.", apoyo: "El padre lo amaba, pero no fue al país lejano a pagarle la vida que llevaba", ref: "Lucas 15:13-17" },
            ],
          },
          {
            consigna: "Sobre la familia y el hijo pródigo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El hijo menor volvió en sí cuando todo se acabó y nadie le daba.", verdad: true, explica: "Cuando todo se acabó, «nadie le daba». Y fue ahí, en el fondo, donde «volviendo en sí», decidió regresar.", apoyo: "cuando nadie le daba, el hijo volvió en sí", ref: "Lucas 15:13-17" },
              { texto: "Los hijos que viven alrededor de una adicción pueden vivir con miedo.", verdad: true, explica: "La esposa que cubre las mentiras, la madre que paga las deudas, los hijos que viven con miedo: toda la familia se enferma alrededor de la adicción.", apoyo: "los hijos que viven con miedo" },
              { texto: "Amar a alguien con una adicción es rescatarlo de cada consecuencia.", verdad: false, explica: "Cada uno lleva su propia carga, y amar no es rescatar de cada consecuencia.", apoyo: "Cada uno lleva su propia carga, y amar no es rescatar de cada consecuencia" },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es ayuda que sana o ayuda que permite la adicción? Lleva cada frase a su grupo.",
            grupos: ["La ayuda que sana", "La ayuda que permite la adicción"],
            frases: [
              { texto: "Ayudarle a buscar tratamiento", grupo: 0 },
              { texto: "No cubrir sus mentiras", grupo: 0 },
              { texto: "Hablar con la verdad en un momento de calma", grupo: 0 },
              { texto: "Cuidar también la propia vida, la fe y a los hijos", grupo: 0 },
              { texto: "Pagar sus deudas una y otra vez", grupo: 1 },
              { texto: "Mentir por él en el trabajo o en la familia", grupo: 1 },
              { texto: "Callar para no provocar una pelea", grupo: 1 },
              { texto: "Rescatarlo de cada consecuencia", grupo: 1 },
            ],
            apoyo: "Permite: rescatarlo de cada consecuencia. Sana: dejar que las consecuencias lo hagan volver en sí",
            ref: "Gálatas 6:5",
            explica: "Pagar sus deudas, mentir por él, callar y rescatarlo de cada consecuencia permiten que la adicción siga. Sana ayudarle a buscar tratamiento, no cubrir sus mentiras, hablar con la verdad en calma y cuidar también la propia vida, la fe y a los hijos.",
          },
          {
            consigna: "¿Qué hace cada familiar: ayuda que sana o ayuda que permite la adicción? Lleva cada frase a su grupo.",
            grupos: ["Ayuda que sana", "Ayuda que permite la adicción"],
            frases: [
              { texto: "Una esposa le habla con la verdad en un momento de calma", grupo: 0 },
              { texto: "Un padre deja que su hijo enfrente sus deudas", grupo: 0 },
              { texto: "Una madre sigue cuidando su fe y a sus otros hijos", grupo: 0 },
              { texto: "Una familia le ayuda a buscar tratamiento", grupo: 0 },
              { texto: "Una esposa le miente al jefe para cubrir a su esposo", grupo: 1, explica: "Mentir por él en el trabajo permite que la adicción siga." },
              { texto: "Un padre le paga otra vez las deudas a su hijo", grupo: 1, explica: "Pagar sus deudas una y otra vez permite que la adicción siga." },
              { texto: "Una madre deja de vivir su vida para vigilar a su hijo", grupo: 1, explica: "Vivir solo para controlarlo permite que la adicción siga." },
              { texto: "Una hermana calla lo que ve, para no provocar una pelea", grupo: 1, explica: "Callar para no provocar una pelea permite que la adicción siga." },
            ],
            apoyo: "Permite: pagar sus deudas una y otra vez. Sana: ayudarle a buscar tratamiento y dejar que enfrente sus deudas",
            explica: "Hablar con la verdad en calma, dejar que enfrente sus deudas, cuidar la propia fe y a los hijos y ayudarle a buscar tratamiento sanan. Mentir por él, pagarle otra vez las deudas, vivir solo para controlarlo y callar para no pelear permiten la adicción.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Pablo pide sobrellevar las cargas de los otros, pero también dice algo más. ¿Qué llevará cada uno? Toca las palabras que lo dicen.",
            texto: "porque cada uno llevará [[su propia carga]]",
            ref: "Gálatas 6:5",
            apoyo: "Amar no es cargar con las consecuencias que le tocan al otro",
            explica: "Pablo dice: «porque cada uno llevará su propia carga». Amar no es cargar con las consecuencias que le tocan al otro.",
          },
          {
            consigna: "Efesios 4:15 muestra el camino para la familia. ¿Qué dos cosas van juntas en ese camino? Toca las dos palabras.",
            texto: "siguiendo la [[verdad]] en [[amor]]",
            ref: "Efesios 4:15",
            apoyo: "decir la verdad sobre la adicción, sin dejar de amar",
            explica: "El camino es «siguiendo la verdad en amor»: decir la verdad sobre la adicción, sin dejar de amar. Callar para no provocar una pelea permite la adicción; hablar con la verdad en un momento de calma sana.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que es un límite con amor.",
            texto: "Un límite es lo que yo voy a [[hacer]] para cuidar mi casa, y se dice con [[calma]] y se [[cumple]].",
            distractores: ["exigir", "gritos", "olvida"],
            errores: {
              exigir: "Un límite no se le exige al otro: es lo que yo voy a hacer para cuidar mi casa.",
              gritos: "El límite se dice con calma, y nunca se pone con amenazas.",
              olvida: "El límite se dice con calma y se cumple.",
            },
            apoyo: "Un límite no es un castigo ni una amenaza: es lo que yo voy a hacer para cuidar mi casa",
            explica: "Un límite no es un castigo ni una amenaza: es lo que yo voy a hacer para cuidar mi casa. No se puede controlar al otro, pero sí decidir lo que se permite en el hogar. Se dice con calma y se cumple.",
          },
          {
            consigna: "Completa cómo se dicen los límites, según el plan de la madre.",
            texto: "Los límites se dicen con [[calma]], en un buen [[momento]] y con otro [[familiar]] presente.",
            distractores: ["enojo", "apuro", "vecino"],
            errores: {
              enojo: "Los límites se dicen con calma: un límite nunca se pone con amenazas.",
              apuro: "Los límites se dicen en un buen momento.",
              vecino: "Los límites se dicen con otro familiar presente.",
            },
            apoyo: "Paso 4, decírselos con calma, en un buen momento y con otro familiar presente: te amo, y por eso no voy a seguir pagando lo que te está destruyendo",
            explica: "La madre le dice los límites con calma, en un buen momento y con otro familiar presente: te amo, y por eso no voy a seguir pagando lo que te está destruyendo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "La familia pone límites con amor, dice la verdad, ofrece el camino de la ayuda y cuida también su propia vida",
            ref: "Gálatas 6:5",
            titulo: "Una madre agotada",
            relato: [
              "Eres consejera de la iglesia. Doña Marta te busca llorando: su hijo de veinte años consume drogas, le ha pedido dinero muchas veces y la semana pasada le robó.",
              "Te dice: Es mi culpa, no supe criarlo. Ya no sé qué hacer, y no he dormido en días.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "La escucho y le quito la culpa: la adicción de su hijo no es culpa suya.", bien: true, explica: "Lo primero es escucharla y quitarle la culpa: la adicción de su hijo no es culpa suya." },
                  { texto: "Le digo que algo habrá hecho mal, y que ahora le toca a ella arreglarlo.", explica: "La adicción de su hijo no es culpa suya: primero se la escucha y se le quita la culpa." },
                  { texto: "Le explico enseguida los límites que tiene que ponerle hoy mismo a su hijo.", explica: "Los límites vienen después: lo primero es escucharla y quitarle la culpa." },
                ],
                apoyo: "Paso 1, escucharla y quitarle la culpa: la adicción de su hijo no es culpa suya",
                explica: "La madre está agotada y se culpa: primero se la escucha y se le quita la culpa, porque la adicción de su hijo no es culpa suya.",
              },
              {
                tipo: "situacion",
                pregunta: "Te cuenta que le sigue dando dinero para que no le falte nada. ¿Qué le ayudas a ver?",
                opciones: [
                  { texto: "Que ese dinero es parte de lo que permite que la adicción siga.", bien: true, explica: "Se nombra lo que permite la adicción: el dinero que le da y las mentiras que le cubre." },
                  { texto: "Que está bien, porque una buena madre le da a su hijo lo que le pida.", explica: "Amar no es pagar lo que destruye: el dinero que le da permite que la adicción siga." },
                  { texto: "Que le dé un poco más, para que ya no tenga que volver a robarle nada.", explica: "Darle más dinero es pagar lo que lo destruye: eso permite que la adicción siga." },
                ],
                apoyo: "Paso 2, nombrar lo que permite la adicción: el dinero que le da y las mentiras que le cubre",
                explica: "El dinero que le da y las mentiras que le cubre permiten que la adicción siga. Amar no es pagar lo que destruye.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué límites le ayudas a decidir?",
                opciones: [
                  { texto: "No darle más dinero en efectivo, no permitir drogas en la casa y dejar la puerta abierta para buscar ayuda.", bien: true, explica: "Esos son los límites: no más dinero en efectivo, no drogas en la casa, y la puerta abierta para buscar ayuda." },
                  { texto: "Echarlo de la casa hoy mismo, cambiar la cerradura y no volver a hablarle nunca más hasta que se cure del todo.", explica: "Un límite no es un castigo: es lo que ella va a hacer para cuidar su casa, con la puerta abierta para buscar ayuda." },
                  { texto: "Amenazarlo con llamar a la policía cada vez que llegue tarde a la casa, para que le tenga miedo.", explica: "Un límite nunca se pone con amenazas." },
                ],
                apoyo: "Paso 3, decidir los límites: no más dinero en efectivo, no drogas en la casa, y la puerta abierta para buscar ayuda",
                explica: "Un límite no es un castigo ni una amenaza: es lo que yo voy a hacer para cuidar mi casa.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo le dirá los límites a su hijo?",
                opciones: [
                  { texto: "Con calma, en un buen momento y con otro familiar presente.", bien: true, explica: "Los límites se dicen con calma, en un buen momento y con otro familiar presente." },
                  { texto: "En medio de la próxima pelea, para que vea que de verdad ya se cansó.", explica: "Los límites se dicen con calma y en un buen momento, no en medio de una pelea." },
                  { texto: "Por un mensaje lleno de amenazas, para que sepa que esta vez va en serio.", explica: "Un límite nunca se pone con amenazas: se dice con calma y se cumple." },
                ],
                apoyo: "Paso 4, decírselos con calma, en un buen momento y con otro familiar presente: te amo, y por eso no voy a seguir pagando lo que te está destruyendo",
                explica: "La madre le dice: te amo, y por eso no voy a seguir pagando lo que te está destruyendo.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, cuidarla a ella: un grupo de apoyo para familias, como Al-Anon o Nar-Anon, una hermana que ore con ella y su propia vida con Dios",
                clave: {
                  id: "pr-familia-consejeria-4-2-a6-1",
                  tipo: "corta",
                  pregunta: "Además de los límites, ¿qué camino le ofrece la madre a su hijo, y cómo la cuidas a ella?",
                  ideas: [
                    { id: "camino", peso: 50, texto: "Le ofrece al hijo el camino: el número de un centro de tratamiento, la línea de SAMHSA y el acompañamiento de la iglesia.", formas: ["centro de tratamiento", "tratamiento", "samhsa", "acompanamiento", "la iglesia (lo|le|los) acompan*", "linea de ayuda", "linea nacional"] },
                    { id: "madre", peso: 50, texto: "Cuidarla a ella: un grupo de apoyo para familias, como Al-Anon o Nar-Anon, una hermana que ore con ella y su propia vida con Dios.", formas: ["grupo de apoyo", "al anon", "alanon", "nar anon", "naranon", "una hermana", "(ore|oren|orar|oramos|orare) con ella", "su vida con dios", "su propia vida", "su relacion con dios"] },
                  ],
                  modelo: "Al hijo le ofrece el camino: el número de un centro de tratamiento, la línea de SAMHSA y el acompañamiento de la iglesia. A ella la cuido con un grupo de apoyo para familias, como Al-Anon, una hermana que ore con ella y su propia vida con Dios.",
                },
              },
            ],
          },
          {
            apoyo: "Si en la casa hay violencia o la familia corre peligro, la seguridad va primero",
            ref: "Efesios 4:15",
            titulo: "La esposa que lo cubre todo",
            relato: [
              "Rosa viene a verte después del culto. Su esposo bebe casi todos los días. Ella llama a su trabajo para inventar excusas y paga en secreto las deudas que él deja.",
              "Te dice: Si no lo cubro, lo despiden. Pero ya no tengo fuerzas, y me olvidé de mí y de los niños.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le ayudas a ver primero?",
                opciones: [
                  { texto: "Que cubrir sus mentiras y pagar sus deudas permite que la adicción siga.", bien: true, explica: "Mentir por él en el trabajo y pagar sus deudas una y otra vez permiten que la adicción siga." },
                  { texto: "Que lo está haciendo muy bien, porque una buena esposa siempre lo cubre.", explica: "Mentir por él en el trabajo permite la adicción; lo que sana es no cubrir sus mentiras." },
                  { texto: "Que tiene que cubrirlo mejor, para que en su trabajo nadie llegue a saberlo.", explica: "Cubrir sus mentiras permite que la adicción siga; lo que sana es no cubrirlas." },
                ],
                apoyo: "Permite: mentir por él en el trabajo o en la familia. Sana: no cubrir sus mentiras",
                explica: "Mentir por él en el trabajo o en la familia permite la adicción; lo que sana es no cubrir sus mentiras.",
              },
              {
                tipo: "situacion",
                pregunta: "Rosa te pregunta: ¿Entonces qué hago con sus deudas?",
                opciones: [
                  { texto: "Ayudarle a buscar tratamiento y dejar que él enfrente sus deudas.", bien: true, explica: "Eso es lo que sana: ayudarle a buscar tratamiento y dejar que enfrente sus deudas." },
                  { texto: "Seguir pagándolas en secreto, para que él no se angustie todavía más.", explica: "Pagar sus deudas una y otra vez permite que la adicción siga." },
                  { texto: "Pagarlas todas una última vez, y después ya verá él qué hace con su vida.", explica: "Pagar sus deudas una y otra vez permite la adicción; lo que sana es dejar que las enfrente." },
                ],
                apoyo: "Permite: pagar sus deudas una y otra vez. Sana: ayudarle a buscar tratamiento y dejar que enfrente sus deudas",
                explica: "Dejar que las consecuencias lo hagan volver en sí sana; rescatarlo de cada consecuencia permite la adicción.",
              },
              {
                tipo: "situacion",
                pregunta: "Antes de irse, te cuenta que cuando él bebe rompe cosas, y que ella tiene miedo por los niños. ¿Qué haces?",
                opciones: [
                  { texto: "Le digo que la seguridad va primero: el 911 si corren peligro.", bien: true, explica: "Si en la casa hay violencia o la familia corre peligro, la seguridad va primero: el 911 y lo que se vio sobre la violencia en el hogar." },
                  { texto: "Le pido que espere a que él deje de beber para hablar de eso conmigo.", explica: "Si en la casa hay violencia o la familia corre peligro, la seguridad va primero." },
                  { texto: "Le aconsejo que esa misma noche le ponga un límite lleno de amenazas.", explica: "Un límite nunca se pone con amenazas; y si hay violencia, la seguridad va primero: el 911." },
                ],
                apoyo: "Si en la casa hay violencia o la familia corre peligro, la seguridad va primero: el 911 y lo que se vio sobre la violencia en el hogar en Consejería matrimonial",
                explica: "Si en la casa hay violencia o la familia corre peligro, la seguridad va primero: el 911 y lo que se vio sobre la violencia en el hogar en Consejería matrimonial.",
              },
              {
                tipo: "explica",
                apoyo: "Permite: vivir solo para controlarlo. Sana: cuidar también la propia vida, la fe y a los hijos",
                clave: {
                  id: "pr-familia-consejeria-4-2-a6-2",
                  tipo: "corta",
                  pregunta: "Rosa dice que se olvidó de ella misma y de los niños. ¿Qué le aconsejas, y qué límite con amor puede poner?",
                  ideas: [
                    { id: "cuidar", peso: 50, texto: "Que cuide también su propia vida, su fe y a sus hijos, en vez de vivir solo para controlarlo.", formas: ["propia vida", "(cuide|cuidar|cuidara|cuida) (su|tambien) vida", "su fe", "(sus|los|a) (hijos|ninos)", "cuid* (de|a) (si|ella)", "cuidarse", "cuidar* ella", "grupo de apoyo"] },
                    { id: "limite", peso: 50, texto: "Que ponga un límite con amor: decidir con calma lo que se permite en su casa, sin amenazas, y no cubrir sus mentiras.", formas: ["lo que se permite", "lo que (permite|permitira|permitiran)", "con calma", "sin amenaza*", "no (cubrir|cubrirlo|cubra|cubrira|mentir|mienta|pagar|pague|pagarle)", "(dejar|deje) de (cubrir*|mentir|pagar*)", "no (seguir|siga|seguira) (cubriendo|mintiendo|pagando)"] },
                  ],
                  errores: [
                    { id: "amenaza", texto: "Un límite nunca se pone con amenazas.", formas: ["con amenaza*", "(amenazar*|amenace|amenazando)"], anula: "limite" },
                  ],
                  modelo: "Le aconsejo que cuide también su propia vida, su fe y a sus hijos, y que no viva solo para controlarlo. Y que ponga un límite con amor: decidir con calma lo que se permite en su casa, sin amenazas, y no cubrir sus mentiras.",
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
            apoyo: "Cada uno lleva su propia carga, y amar no es rescatar de cada consecuencia",
            ref: "Gálatas 6:5",
            clave: {
              id: "pr-familia-consejeria-4-2-a7-1",
              tipo: "corta",
              pregunta: "¿En qué se diferencia la ayuda que sana de la ayuda que permite que la adicción siga? Da un ejemplo.",
              ideas: [
                { id: "permite", peso: 50, texto: "La que permite lo rescata de cada consecuencia: le paga sus deudas, miente por él o calla para no pelear.", formas: ["rescat*", "pag* (sus|las|su) deuda*", "(darle|darles|dandole|da|dan|dar) dinero", "mentir por", "miente por", "mintiendo por", "cubr* mentiras", "(lo|le) cubr*", "callar*", "calla para", "controlarlo"] },
                { id: "sana", peso: 50, texto: "La que sana dice la verdad y deja que enfrente las consecuencias: le ayuda a buscar tratamiento.", formas: ["enfrent*", "consecuencias (lo|le) hagan", "(asumir|asuma|cargue|cargar|viva|vivir) (sus|las) consecuencias", "volver en si", "vuelva en si", "tratamiento", "con la verdad", "decir la verdad", "dice la verdad", "habla* la verdad"] },
              ],
              errores: [
                { id: "pagar-sana", texto: "Pagar sus deudas una y otra vez no sana: permite que la adicción siga.", formas: ["sana (pagar|pagarle|paga|pagando) (sus|las) deudas", "sana (darle|darles|dar|da|dandole) dinero", "sana (rescatar*|rescata)"], anula: "sana" },
                { id: "dejar-permite", texto: "Dejar que enfrente sus consecuencias no permite la adicción: es lo que sana.", formas: ["permite (dejarlo|dejarla|dejar) (solo|sola|que)"], anula: "permite" },
              ],
              modelo: "La ayuda que permite lo rescata de cada consecuencia: le paga sus deudas, miente por él o calla para no pelear. La que sana habla con la verdad, le ayuda a buscar tratamiento y deja que enfrente sus deudas.",
            },
          },
          {
            apoyo: "Amar no es pagar lo que destruye",
            ref: "Lucas 15:13-17",
            clave: {
              id: "pr-familia-consejeria-4-2-a7-2",
              tipo: "corta",
              pregunta: "Un padre te dice: Si de verdad amo a mi hijo, tengo que pagarle todo lo que debe. ¿Qué le respondes con lo que enseña la lección?",
              ideas: [
                { id: "amar", peso: 50, negativa: true, texto: "Que amar no es pagar lo que destruye: cada uno lleva su propia carga.", formas: ["amar no es", "no es amar*", "no es amor", "lo que (lo|le|te) destruye", "lo que (lo|le|te) esta destruyendo", "propia carga", "su carga", "cada uno (lleva|llevara)"] },
                { id: "sana", peso: 50, texto: "Que lo que sana es ayudarle a buscar tratamiento y dejar que enfrente sus deudas, como el padre del hijo pródigo, que no le pagó la vida en el país lejano.", formas: ["tratamiento", "enfrent*", "volver en si", "vuelva en si", "prodigo", "pais lejano", "consecuencias"] },
              ],
              errores: [
                { id: "pagar", texto: "Amar no es pagar lo que destruye.", formas: ["tiene razon", "debe (pagarle|pagar) todo", "tiene que (pagarle|pagar) todo", "pag* todo lo que debe"], anula: "amar" },
              ],
              modelo: "Le respondo que amar no es pagar lo que destruye: cada uno lleva su propia carga. Lo que sana es ayudarle a buscar tratamiento y dejar que enfrente sus deudas, como el padre del hijo pródigo, que no le pagó la vida en el país lejano.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. El camino de la restauración
    "familia-consejeria-4-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Salir de una adicción, ¿es un momento o un camino?", reverso: "Un camino, no un momento.", apoyo: "Salir de una adicción no es un momento, sino un camino" },
              { frente: "¿Con qué empieza el camino de la restauración?", reverso: "Con la verdad delante de Dios: la confesión.", apoyo: "El camino empieza con la verdad delante de Dios" },
              { frente: "Más que dejar algo, ¿cuál es la meta del camino?", reverso: "Una vida nueva en Cristo.", apoyo: "La meta no es solo dejar algo, sino una vida nueva" },
              { frente: "¿Qué pide el paso de reparar?", reverso: "Pedir perdón y reparar el daño, cuando hacerlo no causa más daño.", apoyo: "Reparar: pedir perdón y reparar el daño hecho, cuando hacerlo no causa más daño" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es reconocer, el primer paso del camino?", reverso: "Admitir que hay un problema y que solo no puede.", apoyo: "Reconocer: admitir que hay un problema y que solo no puede" },
              { frente: "¿Qué incluye volverse a Dios?", reverso: "Confesar, recibir su perdón y pedir su fuerza.", apoyo: "Volverse a Dios: confesar, recibir su perdón y pedir su fuerza" },
              { frente: "¿Qué ayuda se busca en el camino?", reverso: "El médico, un programa de tratamiento si hace falta y un grupo de recuperación.", apoyo: "Buscar ayuda: el médico, un programa de tratamiento si hace falta y un grupo de recuperación" },
              { frente: "¿Cómo se crece al final del camino?", reverso: "Con la Palabra, la oración, la iglesia y sirviendo a otros que luchan.", apoyo: "Crecer: la Palabra, la oración, la iglesia y servir a otros que luchan" },
              { frente: "¿Qué programa usan muchas iglesias?", reverso: "Celebremos la recuperación, de John Baker.", apoyo: "Muchas iglesias usan el programa Celebremos la recuperación, de John Baker" },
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
            consigna: "Ordena los pasos del camino de la restauración como los presenta la lección, del primero al último.",
            pasos: [
              "Reconocer: admitir que hay un problema",
              "Volverse a Dios: confesar y recibir su perdón",
              "Buscar ayuda: el médico y un grupo de recuperación",
              "Rendir cuentas a una o dos personas de confianza",
              "Reparar el daño hecho, cuando no causa más daño",
              "Crecer: la Palabra, la oración, la iglesia y servir",
            ],
            apoyo: "Los pasos son reconocer, volverse a Dios, buscar ayuda, rendir cuentas, reparar y crecer, hacia una vida nueva en Cristo",
            explica: "Los pasos son reconocer, volverse a Dios, buscar ayuda, rendir cuentas, reparar y crecer, hacia una vida nueva en Cristo.",
          },
          {
            consigna: "Mario quiere dejar las drogas. Ordena su camino de restauración como lo enseña la lección, del primer paso al último.",
            pasos: [
              "Admite que tiene un problema y que solo no puede",
              "Confiesa a Dios, recibe su perdón y le pide fuerza",
              "Va al médico y entra a un grupo de recuperación",
              "Elige a dos personas de confianza que le pregunten y oren",
              "Pide perdón y repara el daño que hizo, sin causar más",
              "Lee la Palabra, ora, va a la iglesia y sirve a otros",
            ],
            apoyo: "Reconocer: admitir que hay un problema y que solo no puede",
            explica: "Primero reconoce el problema; después se vuelve a Dios, busca ayuda, rinde cuentas, repara el daño y crece en la Palabra, la oración, la iglesia y el servicio a otros que luchan.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Santiago muestra la verdad delante de otros. ¿Qué dos cosas pide hacer unos con otros, para ser sanados? Toca las dos palabras.",
            texto: "[[Confesaos]] vuestras ofensas unos a otros, y [[orad]] unos por otros, para que seáis sanados",
            ref: "Santiago 5:16",
            apoyo: "La adicción crece en el secreto y pierde fuerza en la luz",
            explica: "Santiago pide: «Confesaos vuestras ofensas unos a otros, y orad unos por otros, para que seáis sanados». La adicción crece en el secreto y pierde fuerza en la luz.",
          },
          {
            consigna: "Eclesiastés muestra por qué nadie sale solo. ¿Qué hace el uno cuando su compañero cae? Toca las palabras que lo dicen.",
            texto: "si cayeren, el uno [[levantará a su compañero]]; pero ¡ay del solo! que cuando cayere, no habrá segundo que lo levante",
            ref: "Eclesiastés 4:9-10",
            apoyo: "Nadie sale solo: mejores son dos que uno",
            explica: "«si cayeren, el uno levantará a su compañero; pero ¡ay del solo! que cuando cayere, no habrá segundo que lo levante». Nadie sale solo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué es la rendición de cuentas, según la lección? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "cuentas", texto: "La rendición de cuentas", x: 50, y: 12 },
              { id: "amistad", texto: "Una amistad que dice la verdad", x: 15, y: 55 },
              { id: "personas", texto: "Una o dos personas de confianza", x: 85, y: 55 },
              { id: "secreto", texto: "Lo que se cuenta allí", x: 50, y: 90 },
            ],
            enlaces: [
              { de: "cuentas", a: "amistad", relacion: "es" },
              { de: "cuentas", a: "personas", relacion: "se vive con" },
              { de: "cuentas", a: "secreto", relacion: "guarda en confianza" },
            ],
            distractores: ["es vigilancia de", "castiga"],
            apoyo: "La rendición de cuentas no es vigilancia ni castigo: es una amistad que dice la verdad",
            explica: "La rendición de cuentas no es vigilancia ni castigo: es una amistad que dice la verdad, con una o dos personas de confianza que preguntan, oran y acompañan. Lo que se cuenta allí se guarda en confianza, salvo cuando hay peligro para una vida.",
          },
          {
            consigna: "¿Qué le pasa a la adicción en el secreto y en la luz, y qué hace el compañero? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "adiccion", texto: "La adicción", x: 50, y: 45 },
              { id: "secreto", texto: "El secreto", x: 12, y: 12 },
              { id: "luz", texto: "La luz", x: 88, y: 12 },
              { id: "companero", texto: "El compañero", x: 12, y: 88 },
              { id: "cae", texto: "El que cae", x: 88, y: 88 },
            ],
            enlaces: [
              { de: "adiccion", a: "secreto", relacion: "crece en" },
              { de: "adiccion", a: "luz", relacion: "pierde fuerza en" },
              { de: "companero", a: "cae", relacion: "levanta a" },
            ],
            distractores: ["deja solo a", "se fortalece en"],
            apoyo: "La adicción crece en el secreto y pierde fuerza en la luz",
            explica: "La adicción crece en el secreto y pierde fuerza en la luz: por eso se confiesa delante de Dios y delante de otros. Y nadie sale solo: si uno cae, el compañero lo levanta.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "La rendición de cuentas no es vigilancia ni castigo: es una amistad que dice la verdad",
            ref: "Eclesiastés 4:9-10",
            titulo: "Dos semanas sin beber",
            relato: [
              "Julio dejó el alcohol hace dos semanas, después de pasar por un programa médico. Te pide ayuda para no volver a caer.",
              "Vive con su esposa, y todos los viernes sus antiguos amigos lo invitan a beber.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿A quiénes eligen para acompañarlo?",
                opciones: [
                  { texto: "A dos hermanos maduros, del mismo sexo, que acepten acompañarlo un año.", bien: true, explica: "Se eligen dos hermanos maduros, del mismo sexo, que acepten acompañarlo durante un año." },
                  { texto: "A sus amigos de siempre, porque lo conocen bien y saben lo que pasa los viernes.", explica: "Los amigos de las borracheras son parte de las ocasiones que se quitan: se eligen dos hermanos maduros." },
                  { texto: "A cualquier hermano que tenga tiempo libre, aunque sea nuevo en la fe y en la iglesia.", explica: "Se eligen hermanos maduros, del mismo sexo, que acepten acompañarlo durante un año." },
                ],
                apoyo: "Paso 1, elegir a dos hermanos maduros, del mismo sexo, que acepten acompañarlo durante un año",
                explica: "La rendición de cuentas se vive con una o dos personas de confianza que preguntan, oran y acompañan.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué preguntas le harán cada semana?",
                opciones: [
                  { texto: "¿Bebiste?, ¿estuviste cerca de hacerlo?, ¿qué pasaba cuando sentiste ganas?", bien: true, explica: "Esas son las preguntas de cada semana que acuerdan con él." },
                  { texto: "Ninguna: es mejor no hablar nunca del alcohol, para que no le den más ganas de beber.", explica: "La rendición de cuentas es una amistad que dice la verdad: se acuerdan las preguntas de cada semana." },
                  { texto: "¿Cuánto ganaste y en qué gastaste cada peso?, ¿con quién hablaste y a qué hora llegaste?", explica: "La rendición de cuentas no es vigilancia: se acuerdan preguntas sobre la bebida y las ganas de beber." },
                ],
                apoyo: "Paso 2, acordar las preguntas de cada semana: ¿bebiste?, ¿estuviste cerca de hacerlo?, ¿qué pasaba cuando sentiste ganas?",
                explica: "Se acuerdan las preguntas de cada semana: ¿bebiste?, ¿estuviste cerca de hacerlo?, ¿qué pasaba cuando sentiste ganas?",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cada cuánto se comunican?",
                opciones: [
                  { texto: "Una llamada cada semana, una reunión al mes y permiso para llamar a cualquier hora.", bien: true, explica: "Así lo acuerdan: una llamada cada semana, una reunión al mes y permiso para llamar a cualquier hora si siente que va a caer." },
                  { texto: "Solo cuando él lo pida, para que nunca sienta que lo están vigilando ni presionando.", explica: "El plan acuerda una llamada cada semana y una reunión al mes, además de poder llamar a cualquier hora." },
                  { texto: "Todos los días a la misma hora, para revisar su teléfono y saber por dónde anduvo.", explica: "La rendición de cuentas no es vigilancia ni castigo: es una amistad que dice la verdad." },
                ],
                apoyo: "Paso 3, una llamada cada semana y una reunión al mes, y permiso para llamar a cualquier hora si siente que va a caer",
                explica: "Una llamada cada semana y una reunión al mes, y permiso para llamar a cualquier hora si siente que va a caer.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hace con los viernes y con sus antiguos amigos?",
                opciones: [
                  { texto: "Quita las ocasiones: deja a los amigos de las borracheras y llena ese tiempo.", bien: true, explica: "Se quitan las ocasiones: dejar a los amigos de las borracheras; y se llena el tiempo con un grupo y con una tarea para servir." },
                  { texto: "Sigue saliendo con ellos los viernes, pero les promete que solo va a tomar refresco.", explica: "Se quitan las ocasiones: no tener alcohol en la casa, cambiar el camino del trabajo y dejar a los amigos de las borracheras." },
                  { texto: "Se encierra solo en su casa los viernes, sin hablar con nadie hasta el lunes siguiente.", explica: "Nadie sale solo: se quitan las ocasiones y se llena el tiempo con un grupo de recuperación, el grupo de la iglesia y una tarea para servir." },
                ],
                apoyo: "Paso 4, quitar las ocasiones: no tener alcohol en la casa, cambiar el camino del trabajo y dejar a los amigos de las borracheras",
                explica: "Quitar las ocasiones es parte del plan: no tener alcohol en la casa, cambiar el camino del trabajo y dejar a los amigos de las borracheras.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, llenar el tiempo: un grupo de recuperación, el grupo de la iglesia y una tarea para servir",
                clave: {
                  id: "pr-familia-consejeria-4-3-a5-1",
                  tipo: "corta",
                  pregunta: "¿Con qué llenará Julio su tiempo, y qué logros celebrarán juntos?",
                  ideas: [
                    { id: "tiempo", peso: 50, texto: "Llenar el tiempo con un grupo de recuperación, el grupo de la iglesia y una tarea para servir.", formas: ["grupo de recuperacion", "recuperacion", "grupo de la iglesia", "en la iglesia", "una tarea", "servir", "sirviendo", "(servira|sirva|ayudara|ayude|ayudando) en", "celula", "ministerio"] },
                    { id: "logros", peso: 50, texto: "Celebrar los logros: el primer mes, los tres meses y el primer año, dando gracias a Dios.", formas: ["primer mes", "tres meses", "primer ano", "(celebrar|celebraran|celebramos|celebrar*) (el|los|su|sus|cada)", "dando gracias", "dar gracias"] },
                  ],
                  modelo: "Llenará su tiempo con un grupo de recuperación, el grupo de la iglesia y una tarea para servir. Celebrarán sus logros, el primer mes, los tres meses y el primer año, dando gracias a Dios.",
                },
              },
            ],
          },
          {
            apoyo: "Y lo que se cuenta allí se guarda en confianza, salvo cuando hay peligro para una vida",
            ref: "Santiago 5:16",
            titulo: "Un mes sin drogas",
            relato: [
              "Elena terminó un programa de tratamiento hace un mes y dejó las drogas. Te pide que la ayudes a armar un plan de rendición de cuentas.",
              "Te cuenta que, de camino al trabajo, pasa por la esquina donde compraba, y que tiene miedo de volver a caer.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Quiénes la acompañarán?",
                opciones: [
                  { texto: "Dos hermanas maduras que acepten acompañarla durante un año.", bien: true, explica: "Se eligen dos hermanas maduras, del mismo sexo, que acepten acompañarla durante un año." },
                  { texto: "Un hermano joven del grupo de alabanza, que tiene más tiempo libre.", explica: "Se eligen personas maduras y del mismo sexo, que acepten acompañarla durante un año." },
                  { texto: "Nadie por ahora: primero tiene que demostrar que de verdad cambió.", explica: "Nadie sale solo: desde el principio se eligen dos personas maduras que la acompañen." },
                ],
                apoyo: "Paso 1, elegir a dos hermanos maduros, del mismo sexo, que acepten acompañarlo durante un año",
                explica: "Se eligen dos personas maduras, del mismo sexo, que acepten acompañar durante un año.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hace con la esquina donde compraba?",
                opciones: [
                  { texto: "Cambia el camino del trabajo, para quitar la ocasión.", bien: true, explica: "Quitar las ocasiones es parte del plan: cambiar el camino del trabajo." },
                  { texto: "Sigue pasando por ahí, para probar que ya es más fuerte.", explica: "Se quitan las ocasiones: cambiar el camino del trabajo." },
                  { texto: "Pasa por ahí, pero siempre con el dinero justo en el bolsillo.", explica: "Lo que el plan pide es quitar la ocasión: cambiar el camino del trabajo." },
                ],
                apoyo: "Paso 4, quitar las ocasiones: no tener alcohol en la casa, cambiar el camino del trabajo y dejar a los amigos de las borracheras",
                explica: "Para no volver a caer se quitan las ocasiones, como cambiar el camino del trabajo.",
              },
              {
                tipo: "situacion",
                pregunta: "Una de sus compañeras te pregunta: ¿Tenemos que contar a otros todo lo que Elena nos dice?",
                opciones: [
                  { texto: "No: se guarda en confianza, salvo cuando hay peligro para una vida.", bien: true, explica: "Lo que se cuenta en la rendición de cuentas se guarda en confianza, salvo cuando hay peligro para una vida." },
                  { texto: "Sí: así toda la iglesia puede orar por cada cosa que ella les cuente.", explica: "Lo que se cuenta allí se guarda en confianza, salvo cuando hay peligro para una vida." },
                  { texto: "Sí, también a su familia, para que la vigilen mejor dentro de su casa.", explica: "La rendición de cuentas no es vigilancia ni castigo, y lo que se cuenta se guarda en confianza." },
                ],
                apoyo: "Y lo que se cuenta allí se guarda en confianza, salvo cuando hay peligro para una vida",
                explica: "La rendición de cuentas es una amistad que dice la verdad, y lo que se cuenta allí se guarda en confianza, salvo cuando hay peligro para una vida.",
              },
              {
                tipo: "explica",
                apoyo: "Rendir cuentas: una o dos personas de confianza que preguntan, oran y acompañan",
                clave: {
                  id: "pr-familia-consejeria-4-3-a5-2",
                  tipo: "corta",
                  pregunta: "¿Qué harán las compañeras de Elena, y cómo debe ser esa rendición de cuentas?",
                  ideas: [
                    { id: "semana", peso: 50, texto: "Le preguntarán, orarán con ella y la acompañarán, con una llamada cada semana y una reunión al mes.", formas: ["pregunt*", "(oraran|orar|oran|oren|ore|orando) (con|por) ella", "acompan*", "una llamada", "llamar*", "llamada*", "reunion al mes", "cada semana"] },
                    { id: "amistad", peso: 50, negativa: true, texto: "No es vigilancia ni castigo: es una amistad que dice la verdad.", formas: ["amistad", "dice la verdad", "decir la verdad", "digan la verdad", "no es vigilancia", "ni castigo", "sin (vigilar*|castigar*)", "no (vigilar*|castigar*|vigilan|castigan)"] },
                  ],
                  errores: [
                    { id: "vigilar", texto: "La rendición de cuentas no es vigilancia ni castigo.", formas: ["(vigilaran|vigilar|vigilarla|vigilen|vigilan|vigilando)", "es vigilancia", "(castigaran|castigar|castigarla|castiguen|castigan)"], anula: "amistad" },
                  ],
                  modelo: "Le preguntarán cómo va, orarán con ella y la acompañarán, con una llamada cada semana y una reunión al mes. No es vigilancia ni castigo: es una amistad que dice la verdad.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el plan de rendición de cuentas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En el plan se eligen dos hermanos maduros, del mismo sexo, que acepten acompañar durante un año.", verdad: true, explica: "Así empieza el plan: dos hermanos maduros, del mismo sexo, que acepten acompañarlo durante un año.", apoyo: "Paso 1, elegir a dos hermanos maduros, del mismo sexo, que acepten acompañarlo durante un año" },
              { texto: "Los compañeros de rendición de cuentas acompañan solo la primera semana.", verdad: false, explica: "Aceptan acompañarlo durante un año, con una llamada cada semana y una reunión al mes.", apoyo: "Paso 3, una llamada cada semana y una reunión al mes, y permiso para llamar a cualquier hora si siente que va a caer" },
              { texto: "El plan da permiso para llamar a cualquier hora si siente que va a caer.", verdad: true, explica: "Además de la llamada de cada semana y la reunión al mes, puede llamar a cualquier hora si siente que va a caer.", apoyo: "Paso 3, una llamada cada semana y una reunión al mes, y permiso para llamar a cualquier hora si siente que va a caer" },
            ],
          },
          {
            consigna: "Sobre el plan de rendición de cuentas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Para quitar las ocasiones conviene seguir con los amigos de las borracheras.", verdad: false, explica: "Quitar las ocasiones es no tener alcohol en la casa, cambiar el camino del trabajo y dejar a los amigos de las borracheras.", apoyo: "Paso 4, quitar las ocasiones: no tener alcohol en la casa, cambiar el camino del trabajo y dejar a los amigos de las borracheras" },
              { texto: "El plan celebra los logros: el primer mes, los tres meses y el primer año.", verdad: true, explica: "Se celebran los logros dando gracias a Dios: el primer mes, los tres meses y el primer año.", apoyo: "Paso 6, celebrar los logros: el primer mes, los tres meses y el primer año, dando gracias a Dios" },
              { texto: "Lo que se cuenta en la rendición de cuentas se comparte con toda la iglesia.", verdad: false, explica: "Lo que se cuenta allí se guarda en confianza, salvo cuando hay peligro para una vida.", apoyo: "Y lo que se cuenta allí se guarda en confianza, salvo cuando hay peligro para una vida" },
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
            apoyo: "El camino de la restauración empieza con la confesión delante de Dios, que es fiel para perdonar, y sigue con la verdad delante de otros, porque la adicción crece en el secreto",
            ref: "1 Juan 1:9",
            clave: {
              id: "pr-familia-consejeria-4-3-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el camino de la restauración pide confesar delante de Dios y también delante de otros?",
              ideas: [
                { id: "dios", peso: 50, texto: "Delante de Dios, porque él es fiel y justo para perdonar y limpiar.", formas: ["fiel", "dios (perdona|perdonara|nos|lo|la|le)", "perdonar* (nuestros|sus|los|el|nuestro|su)", "perdonarnos", "el perdon de dios", "limpi*"] },
                { id: "otros", peso: 50, texto: "Delante de otros, porque la adicción crece en el secreto y pierde fuerza en la luz.", formas: ["crece en (el|lo) secreto", "en el secreto", "en secreto", "secreto (la|lo) (hace|fortalece|alimenta|agranda)", "pierde fuerza", "en la luz", "a la luz", "sanados", "ser sanad*", "seamos sanad*"] },
              ],
              errores: [
                { id: "secreto", texto: "La adicción crece en el secreto: por eso se dice la verdad delante de otros.", formas: ["(guardar*|guardarlo|guardarla|mantener*|llevarlo|quede) en secreto", "mejor (en|el) secreto", "secreto es mejor", "nadie (lo|se) (sepa|entere)"], anula: "otros" },
              ],
              modelo: "Delante de Dios, porque él es fiel y justo para perdonar nuestros pecados y limpiarnos. Y delante de otros, porque la adicción crece en el secreto y pierde fuerza en la luz.",
            },
          },
          {
            apoyo: "Nadie sale solo: mejores son dos que uno",
            ref: "Eclesiastés 4:9-10",
            clave: {
              id: "pr-familia-consejeria-4-3-a7-2",
              tipo: "corta",
              pregunta: "¿Qué lugar tienen la comunidad y la rendición de cuentas en el camino de alguien que deja una adicción?",
              ideas: [
                { id: "solo", peso: 50, negativa: true, texto: "Nadie sale solo: si uno cae, el compañero lo levanta; mejores son dos que uno.", formas: ["nadie sale solo", "nadie (camine|camina|puede|sale) solo", "no (sale|camina|puede) solo", "dos que uno", "(lo|le|nos|te) levant*", "levantara", "companero"] },
                { id: "cuentas", peso: 50, texto: "La rendición de cuentas es una amistad que dice la verdad: una o dos personas de confianza que preguntan, oran y acompañan.", formas: ["amistad", "dice la verdad", "personas de confianza", "pregunt*", "acompan*"] },
              ],
              modelo: "Nadie sale solo: si uno cae, el compañero lo levanta, porque mejores son dos que uno. La rendición de cuentas es una amistad que dice la verdad: una o dos personas de confianza que preguntan, oran y acompañan.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Las recaídas y la gracia
    "familia-consejeria-4-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Proverbios 24:16, ¿qué hace el justo que cae siete veces?", reverso: "Vuelve a levantarse.", apoyo: "«siete veces cae el justo, y vuelve a levantarse»" },
              { frente: "¿Qué hizo Jesús con Pedro después de sus tres negaciones?", reverso: "Le preguntó tres veces si lo amaba y lo volvió a enviar.", apoyo: "Después de la resurrección, Jesús le preguntó tres veces: «Simón, hijo de Jonás, ¿me amas?», y lo volvió a enviar: «Apacienta mis ovejas»" },
              { frente: "Según NIDA, ¿qué tan frecuentes son las recaídas en las adicciones?", reverso: "Tan frecuentes como en otras enfermedades crónicas, como la diabetes.", apoyo: "Según NIDA, las recaídas en las adicciones son tan frecuentes como en otras enfermedades crónicas, como la diabetes, la presión alta o el asma" },
              { frente: "¿Qué es un tropiezo?", reverso: "Un consumo que se reconoce enseguida, y se vuelve al plan.", apoyo: "Un tropiezo: un consumo que se reconoce enseguida, y se vuelve al plan" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué distingue al justo, según la lección?", reverso: "No que no caiga, sino que se levanta.", apoyo: "Lo que distingue al justo no es que no caiga, sino que se levanta" },
              { frente: "Según NIDA, ¿qué significa una recaída?", reverso: "Una señal de que hay que retomar o ajustar el tratamiento.", apoyo: "Una recaída no significa que el tratamiento fracasó: es una señal de que hay que retomarlo o ajustarlo" },
              { frente: "¿Qué es una recaída, comparada con un tropiezo?", reverso: "Volver al consumo de antes.", apoyo: "Una recaída: se vuelve al consumo de antes" },
              { frente: "¿Cómo se recibe a alguien después de una recaída?", reverso: "Como Jesús recibió a Pedro: con la verdad y con la gracia.", apoyo: "no recibas a la persona con un sermón, sino como Jesús recibió a Pedro: con la verdad y con la gracia" },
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
            consigna: "¿Es propio de un tropiezo, de una recaída o de los dos? Lleva cada frase a su grupo.",
            grupos: ["Un tropiezo", "Una recaída", "Los dos"],
            frases: [
              { texto: "Un consumo que se reconoce enseguida", grupo: 0 },
              { texto: "Después del consumo, se vuelve al plan", grupo: 0 },
              { texto: "Se cuenta ese mismo día a la persona de confianza", grupo: 0 },
              { texto: "Se vuelve al consumo de antes", grupo: 1 },
              { texto: "Se esconde, y el secreto la hace crecer", grupo: 1 },
              { texto: "Se enfrenta con verdad y con gracia", grupo: 2 },
              { texto: "Se vuelve a pedir ayuda", grupo: 2 },
            ],
            apoyo: "Los dos: se enfrentan con verdad, con gracia y volviendo a pedir ayuda",
            explica: "Un tropiezo es un consumo que se reconoce enseguida, se cuenta ese mismo día y se vuelve al plan; en una recaída se vuelve al consumo de antes y se esconde. Los dos se enfrentan con verdad, con gracia y volviendo a pedir ayuda.",
          },
          {
            consigna: "¿Qué pasó en cada caso: un tropiezo o una recaída? Lleva cada frase a su grupo.",
            grupos: ["Un tropiezo", "Una recaída"],
            frases: [
              { texto: "Tomó una vez, lo reconoció enseguida y volvió a su plan", grupo: 0 },
              { texto: "Esa misma noche le contó a su compañero lo que pasó", grupo: 0 },
              { texto: "Consumió una vez, y al otro día ya estaba otra vez en su plan", grupo: 0 },
              { texto: "Volvió a consumir como antes, todos los días", grupo: 1 },
              { texto: "Lo escondió durante meses, y el secreto lo hizo crecer", grupo: 1 },
              { texto: "Dejó su plan y volvió a su consumo de antes", grupo: 1 },
            ],
            apoyo: "Un tropiezo: se cuenta ese mismo día a la persona de confianza. Una recaída: se esconde, y el secreto la hace crecer",
            explica: "Si el consumo se reconoce enseguida, se cuenta ese mismo día y se vuelve al plan, es un tropiezo; si se vuelve al consumo de antes y se esconde, es una recaída.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa las situaciones de riesgo que muchos grupos de recuperación recuerdan juntas.",
            texto: "El hambre, el [[enojo]], la [[soledad]] y el [[cansancio]] abren la puerta a la recaída.",
            distractores: ["perdón", "compañía", "descanso"],
            errores: {
              "perdón": "Lo que abre la puerta a la recaída es el enojo, junto con el hambre, la soledad y el cansancio.",
              "compañía": "Lo que abre la puerta a la recaída es la soledad; por eso el plan dice llamar a la compañera de rendición de cuentas.",
              descanso: "Lo que abre la puerta a la recaída es el cansancio.",
            },
            apoyo: "El hambre, el enojo, la soledad y el cansancio: muchos grupos de recuperación los recuerdan juntos, porque abren la puerta a la recaída",
            explica: "Muchos grupos de recuperación recuerdan juntos el hambre, el enojo, la soledad y el cansancio, porque abren la puerta a la recaída.",
          },
          {
            consigna: "Completa otra situación de riesgo que lleva a una recaída.",
            texto: "Dejar las [[reuniones]], la rendición de [[cuentas]] o la [[iglesia]] es una situación de riesgo de recaída.",
            distractores: ["excusas", "deudas", "botella"],
            errores: {
              excusas: "La situación de riesgo es dejar las reuniones.",
              deudas: "La situación de riesgo es dejar la rendición de cuentas.",
              botella: "La situación de riesgo es dejar la iglesia, las reuniones o la rendición de cuentas.",
            },
            apoyo: "Dejar las reuniones, la rendición de cuentas o la iglesia",
            explica: "Entre las situaciones de riesgo están dejar las reuniones, la rendición de cuentas o la iglesia, y creer que ya está curado y que puede consumir un poco.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un hermano que dejó el alcohol hace un año te dice: Ya estoy curado. Creo que puedo tomarme una cerveza en la fiesta de mi primo, sin pasarme.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que creer que ya está curado y que puede tomar un poco es un riesgo.", bien: true, explica: "Creer que ya está curado y que puede consumir un poco es una de las situaciones de riesgo." },
              { texto: "Que tiene razón: después de un año, una sola cerveza ya no le hace daño.", explica: "Creer que ya está curado y que puede consumir un poco abre la puerta a la recaída." },
              { texto: "Que vaya y beba, pero que después no se lo cuente a nadie de la iglesia.", explica: "Creer que puede consumir un poco es un riesgo, y el secreto hace crecer la recaída." },
              { texto: "Que lo decida él solo, sin hablarlo con su compañero de rendición de cuentas.", explica: "Dejar la rendición de cuentas también es una situación de riesgo." },
            ],
            apoyo: "Creer que ya está curado y que puede consumir un poco",
            explica: "Creer que ya está curado y que puede consumir un poco es una de las situaciones de riesgo que llevan a una recaída.",
          },
          {
            caso: "Una hermana que dejó las drogas te escribe: Esta semana no fui a mi grupo ni a la iglesia. Estoy sola, cansada y muy enojada con mi familia.",
            pregunta: "¿Qué ves en lo que te cuenta?",
            opciones: [
              { texto: "Situaciones de riesgo: dejó las reuniones y está sola, cansada y enojada.", bien: true, explica: "Dejar las reuniones o la iglesia, y la soledad, el cansancio y el enojo abren la puerta a la recaída." },
              { texto: "Nada de qué preocuparse: todos faltamos a la iglesia alguna semana del año.", explica: "Dejar las reuniones, la rendición de cuentas o la iglesia es una situación de riesgo." },
              { texto: "Que ya recayó, y que ya no vale la pena que siga con su plan de prevención.", explica: "No ha vuelto a consumir; y aun una recaída no es el final del camino." },
              { texto: "Que necesita estar más tiempo sola, lejos de todos, hasta que se le pase el enojo.", explica: "La soledad es una de las situaciones que abren la puerta a la recaída." },
            ],
            apoyo: "El hambre, el enojo, la soledad y el cansancio: muchos grupos de recuperación los recuerdan juntos, porque abren la puerta a la recaída",
            explica: "Dejar las reuniones o la iglesia, y el enojo, la soledad y el cansancio, son situaciones que abren la puerta a la recaída.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos de un plan de prevención de recaídas como los enseña la lección, del primero al último.",
            pasos: [
              "Anotar las situaciones de riesgo",
              "Anotar las señales tempranas",
              "Decidir qué hará en cada caso",
              "Quitar lo que facilita la caída",
              "Decidir qué hará si cae",
              "Revisar el plan cada mes y dar gracias por cada día",
            ],
            apoyo: "Un plan de prevención anota las situaciones de riesgo y las señales tempranas, decide qué hacer en cada caso y qué hacer si cae",
            explica: "El plan anota las situaciones de riesgo y las señales tempranas, decide qué hacer en cada caso, quita lo que facilita la caída, decide qué hacer si cae y se revisa cada mes, dando gracias por cada día.",
          },
          {
            consigna: "Tomás dejó el alcohol hace seis meses y arma su plan con su consejero. Ordena lo que hace, como en el ejemplo de la lección.",
            pasos: [
              "Anota sus riesgos: los amigos de antes, el día de pago y las noches solo",
              "Anota sus señales tempranas: dormir mal y aislarse",
              "Decide que en cada caso llamará a su compañero, orará y saldrá a caminar",
              "Quita lo que facilita la caída: no deja alcohol en la casa",
              "Decide que, si cae, lo contará ese mismo día y volverá a su grupo",
              "Revisa el plan cada mes y da gracias por cada día",
            ],
            apoyo: "Paso 5, decidir qué hará si cae: contarlo ese mismo día, volver a su grupo y a su médico, y no esconderse",
            explica: "Como en el plan de Lucía: primero las situaciones de riesgo y las señales tempranas, después qué hará en cada caso, quitar lo que facilita la caída, qué hará si cae y, al final, revisar el plan cada mes.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 5, decidir qué hará si cae: contarlo ese mismo día, volver a su grupo y a su médico, y no esconderse",
            ref: "Proverbios 24:16",
            situacion: "Eres compañero de rendición de cuentas de Carlos, que dejó el alcohol hace ocho meses. Una noche te llama avergonzado: volvió a beber.",
            escenas: [
              {
                id: "e1",
                narra: "Te dice: Ya lo arruiné todo. ¿Para qué sigo?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que una recaída duele, pero no es el final: el justo cae y se levanta.", valor: 2, explica: "La recaída duele y avergüenza, pero no es el final del camino: «siete veces cae el justo, y vuelve a levantarse».", siguiente: "e2" },
                  { texto: "Que ya te lo imaginabas, porque nunca se esforzó de verdad en su plan.", valor: 0, explica: "Después de una recaída, no se recibe a la persona con un sermón, sino con la verdad y con la gracia.", siguiente: "e1b" },
                  { texto: "Que no pasa nada, y que mejor no le dé importancia ni se lo cuente a nadie.", valor: 0, explica: "Una recaída se enfrenta con verdad: se cuenta ese mismo día y no se esconde.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Carlos se queda callado, y crees que va a colgar.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo recibes con la verdad y con la gracia, como Jesús recibió a Pedro.", valor: 2, explica: "Así se recibe después de una recaída: como Jesús recibió a Pedro, con la verdad y con la gracia.", siguiente: "e2" },
                  { texto: "Le das un sermón todavía más largo, para que entienda bien lo que hizo.", valor: 0, explica: "Después de una recaída, no recibas a la persona con un sermón.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya más tranquilo, te pregunta qué hace ahora.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Volver a su grupo y a su médico, y retomar o ajustar su plan.", valor: 2, explica: "Si cae, vuelve a su grupo y a su médico: una recaída es una señal de que hay que retomar o ajustar el tratamiento." },
                  { texto: "Volver a su grupo, y dejar para otro día lo de ir a ver a su médico.", valor: 1, explica: "Volver a su grupo está bien, pero el plan dice volver a su grupo y a su médico." },
                  { texto: "Esperar unas semanas sin decir nada, hasta que se le pase la vergüenza.", valor: 0, explica: "Si cae, lo cuenta ese mismo día y vuelve a pedir ayuda: el secreto hace crecer la recaída." },
                ],
              },
              {
                id: "e3",
                narra: "Al final te pregunta si debe esconderlo de su esposa y de su grupo.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que no se esconda: el secreto hace crecer la recaída.", valor: 2, explica: "Una recaída se esconde, y el secreto la hace crecer: por eso el plan dice no esconderse." },
                  { texto: "Que sí, porque si lo cuenta, ya nadie va a volver a confiar en él.", valor: 0, explica: "El plan dice contarlo ese mismo día y no esconderse: el secreto hace crecer la recaída." },
                  { texto: "Que lo cuente solo si alguien llega a enterarse por otro lado.", valor: 0, explica: "El secreto hace crecer la recaída: se cuenta enseguida y se vuelve a pedir ayuda." },
                ],
              },
            ],
          },
          {
            apoyo: "Y si la recaída fue con opioides, recuerda que el riesgo de una sobredosis es mayor, porque el cuerpo ya no está acostumbrado",
            ref: "Juan 21:15-17",
            situacion: "Eres consejera en tu iglesia. Ana dejó los opioides hace un año, y hoy te cuenta llorando que volvió a consumir.",
            escenas: [
              {
                id: "e1",
                narra: "Te dice que se siente sucia y que no merece volver a la iglesia.",
                pregunta: "¿Cómo la recibes?",
                opciones: [
                  { texto: "Como Jesús recibió a Pedro: con la verdad y con la gracia.", valor: 2, explica: "Después de una recaída, no se recibe a la persona con un sermón, sino como Jesús recibió a Pedro: con la verdad y con la gracia.", siguiente: "e2" },
                  { texto: "Con un sermón sobre lo grave que es lo que ella acaba de hacer.", valor: 0, explica: "Después de una recaída, no recibas a la persona con un sermón.", siguiente: "e1b" },
                  { texto: "La consuelas, pero evitas hablar de lo que pasó para no incomodarla.", valor: 1, explica: "La gracia está bien, pero también se la recibe con la verdad, como Jesús a Pedro.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Ella baja la cabeza y dice que mejor se va.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le recuerdas que Jesús restaura al que cayó, como a Pedro.", valor: 2, explica: "Jesús le preguntó a Pedro tres veces si lo amaba, y lo volvió a enviar: Jesús restaura al que cayó.", siguiente: "e2" },
                  { texto: "La dejas ir: si de verdad quiere cambiar, ya volverá ella sola.", valor: 0, explica: "Jesús restaura al que cayó: la recaída no es el final del camino.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Te cuenta que volvió a los mismos opioides que usaba antes.",
                pregunta: "¿Qué recuerdas en ese momento?",
                opciones: [
                  { texto: "Que el riesgo de una sobredosis es mayor, porque su cuerpo ya no está acostumbrado.", valor: 2, explica: "Si la recaída fue con opioides, el riesgo de una sobredosis es mayor, porque el cuerpo ya no está acostumbrado." },
                  { texto: "Que no hay ningún peligro nuevo, porque su cuerpo ya conocía esa droga de antes.", valor: 0, explica: "Al revés: el riesgo de una sobredosis es mayor, porque el cuerpo ya no está acostumbrado." },
                  { texto: "Que el riesgo es igual que antes, así que no hace falta hablar de eso con ella ahora.", valor: 0, explica: "Si la recaída fue con opioides, el riesgo de una sobredosis es mayor." },
                ],
              },
              {
                id: "e3",
                narra: "Ana te pregunta qué hace ahora.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Contarlo hoy mismo, volver a su grupo y a su médico, y no esconderse.", valor: 2, explica: "El plan dice qué hacer si cae: contarlo ese mismo día, volver a su grupo y a su médico, y no esconderse." },
                  { texto: "Esperar a sentirse mejor antes de contárselo a alguien más de la iglesia.", valor: 0, explica: "Se cuenta ese mismo día: el secreto hace crecer la recaída." },
                  { texto: "Volver a su grupo el mes que viene, cuando ya se le haya pasado la vergüenza.", valor: 0, explica: "Si cae, lo cuenta ese mismo día y vuelve a su grupo y a su médico." },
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
            apoyo: "Según NIDA, las recaídas son tan frecuentes como en otras enfermedades crónicas, y son una señal para retomar el tratamiento, no el final",
            ref: "Proverbios 24:16",
            clave: {
              id: "pr-familia-consejeria-4-4-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué una recaída no es el final del camino? Responde con lo que dicen NIDA y la Biblia.",
              ideas: [
                { id: "nida", peso: 50, texto: "Según NIDA, las recaídas son tan frecuentes como en otras enfermedades crónicas, y son una señal para retomar o ajustar el tratamiento.", formas: ["frecuent*", "enfermedades cronicas", "otras enfermedades", "diabetes", "presion alta", "asma", "retom*", "ajust*", "una senal", "no significa que fracas*", "no (significa|quiere) decir que fracas*"] },
                { id: "biblia", peso: 50, texto: "La Biblia dice que el justo cae siete veces y vuelve a levantarse, y Jesús restauró a Pedro.", formas: ["siete veces", "vuelve a levantar*", "se levanta", "levant*", "restaur*", "pedro"] },
              ],
              errores: [
                { id: "fracaso", texto: "Una recaída no significa que el tratamiento fracasó: es una señal de que hay que retomarlo o ajustarlo.", formas: ["(significa|demuestra|prueba) que (el|ya|todo) fracas*", "(significa|demuestra|prueba) que fracas*", "es el final del camino"], anula: "nida" },
              ],
              modelo: "Según NIDA, las recaídas son tan frecuentes como en otras enfermedades crónicas, como la diabetes, y son una señal para retomar o ajustar el tratamiento. La Biblia dice que el justo cae siete veces y vuelve a levantarse, y Jesús restauró a Pedro.",
            },
          },
          {
            apoyo: "Después de una recaída, no recibas a la persona con un sermón, sino como Jesús recibió a Pedro: con la verdad y con la gracia",
            ref: "Juan 21:15-17",
            clave: {
              id: "pr-familia-consejeria-4-4-a7-2",
              tipo: "corta",
              pregunta: "Un hermano que dejó las drogas recayó y viene a contártelo. ¿Cómo lo recibes, y qué le ayudas a hacer?",
              ideas: [
                { id: "recibir", peso: 50, texto: "Lo recibo sin sermón, como Jesús recibió a Pedro: con la verdad y con la gracia.", formas: ["con la verdad", "con gracia", "con la gracia", "como jesus (recibio|restauro|trato|recibe|restaura)", "a pedro", "sin (un|ningun) sermon", "sin sermon", "sin (regan*|juzgar*|reproche*)"] },
                { id: "volver", peso: 50, texto: "Le ayudo a no esconderse y a volver a pedir ayuda: su grupo, su médico y su plan.", formas: ["no (esconder*|esconda|escondan)", "no se esconda", "su grupo", "su medico", "al medico", "pedir ayuda", "retom*", "ajust*", "su plan", "el plan", "contarlo"] },
              ],
              modelo: "Lo recibo sin sermón, como Jesús recibió a Pedro: con la verdad y con la gracia. Le ayudo a no esconderse y a volver a pedir ayuda: a su grupo, a su médico y a su plan de prevención.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Las adicciones de hoy: la pornografía, el juego y las pantallas
    "familia-consejeria-4-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Además del alcohol y las drogas, ¿qué otras cosas atrapan, según la lección?", reverso: "La pornografía, el juego y las pantallas.", apoyo: "No todas las adicciones vienen en una botella: la pornografía, el juego y las pantallas también atrapan" },
              { frente: "¿Qué reconoce como adicción el manual de la Asociación Estadounidense de Psiquiatría?", reverso: "El trastorno por juego de apuestas.", apoyo: "El manual de diagnóstico de la Asociación Estadounidense de Psiquiatría reconoce el trastorno por juego de apuestas como una adicción" },
              { frente: "¿Cómo se viven muchas veces las luchas con la pornografía, las apuestas o el teléfono?", reverso: "En secreto y con mucha vergüenza.", apoyo: "Son luchas que se viven en secreto y con mucha vergüenza" },
              { frente: "¿Es adicto todo el que juega o usa el teléfono?", reverso: "No, pero hay señales de alarma.", apoyo: "No todo el que juega o usa el teléfono es adicto, pero hay señales de alarma" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué trastorno reconoce la Organización Mundial de la Salud?", reverso: "El trastorno por uso de videojuegos.", apoyo: "la Organización Mundial de la Salud reconoce el trastorno por uso de videojuegos" },
              { frente: "¿Qué señal de alarma tiene que ver con el tiempo o el dinero?", reverso: "Lo esconde y miente sobre el tiempo o el dinero que gasta.", apoyo: "Lo esconde y miente sobre el tiempo o el dinero que gasta" },
              { frente: "Una señal de alarma: ¿cómo se pone la persona cuando no puede jugar o usar el teléfono?", reverso: "Se pone irritable.", apoyo: "Se pone irritable cuando no puede hacerlo" },
              { frente: "¿Qué deja de hacer quien vive atrapado por el juego o las pantallas?", reverso: "Deja de dormir, de trabajar, de estudiar o de estar con su familia.", apoyo: "Deja de dormir, de trabajar, de estudiar o de estar con su familia" },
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
            consigna: "Sobre las adicciones a conductas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Hoy muchos, también en la iglesia, viven atrapados por la pornografía, las apuestas o el teléfono.", verdad: true, explica: "Así lo dice la lección: son luchas que se viven en secreto y con mucha vergüenza.", apoyo: "Hoy muchos, también en la iglesia, viven atrapados por la pornografía, las apuestas o el teléfono" },
              { texto: "Todo el que juega o usa el teléfono es adicto.", verdad: false, explica: "No todo el que juega o usa el teléfono es adicto, pero hay señales de alarma.", apoyo: "No todo el que juega o usa el teléfono es adicto, pero hay señales de alarma" },
              { texto: "Una señal de alarma es que necesita cada vez más para sentir lo mismo.", verdad: true, explica: "Necesitar cada vez más para sentir lo mismo es una de las señales de alarma.", apoyo: "Necesita cada vez más para sentir lo mismo" },
            ],
          },
          {
            consigna: "Sobre la pornografía y las apuestas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La pornografía es inofensiva si se mira a solas.", verdad: false, explica: "La pornografía no es inofensiva: hiere el corazón, el matrimonio y a las personas que aparecen en ella.", apoyo: "La pornografía no es inofensiva: hiere el corazón, el matrimonio y a las personas que aparecen en ella" },
              { texto: "Las apuestas prometen riqueza y dejan deudas y familias rotas.", verdad: true, explica: "Pablo advierte que los que quieren enriquecerse caen en tentación y lazo; las apuestas dejan deudas y familias rotas.", apoyo: "Las apuestas prometen riqueza y dejan deudas y familias rotas", ref: "1 Timoteo 6:9-10" },
              { texto: "Si un adulto mira imágenes de abuso sexual de menores, basta con la consejería.", verdad: false, explica: "Eso no es solo un pecado ni una adicción: es un delito grave. No basta con la consejería: el pastor busca consejo legal y se avisa a las autoridades.", apoyo: "Ahí no basta con la consejería: el pastor busca consejo legal y se avisa a las autoridades" },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una madre te dice: Mi hijo de quince años se pone irritable cuando le quito el teléfono, ya casi no duerme y me miente sobre las horas que pasa en él.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que son señales de alarma: se irrita, deja de dormir y miente sobre el tiempo.", bien: true, explica: "Ponerse irritable cuando no puede hacerlo, dejar de dormir y mentir sobre el tiempo que gasta son señales de alarma." },
              { texto: "Que no se preocupe: todos los jóvenes usan el teléfono, y eso nunca es un problema.", explica: "No todo el que usa el teléfono es adicto, pero hay señales de alarma, y su hijo muestra varias." },
              { texto: "Que solo el alcohol y las drogas son adicciones, así que no hay nada de qué preocuparse.", explica: "No todas las adicciones vienen en una botella: las pantallas también atrapan." },
              { texto: "Que dormir poco y mentir un poco es normal a esa edad, y que ya se le pasará solo.", explica: "Dejar de dormir y mentir sobre el tiempo que gasta son señales de alarma." },
            ],
            apoyo: "Se pone irritable cuando no puede hacerlo",
            explica: "Ponerse irritable cuando no puede hacerlo, dejar de dormir y mentir sobre el tiempo que gasta son señales de alarma. No todo el que usa el teléfono es adicto, pero hay señales.",
          },
          {
            caso: "Un hermano te dice en confianza: Apuesto en línea todas las noches. Le miento a mi esposa sobre el dinero, y aunque lo he intentado muchas veces, no puedo dejarlo.",
            pregunta: "¿Qué ves en lo que te cuenta?",
            opciones: [
              { texto: "Señales de alarma de una adicción al juego: miente y no puede dejarlo.", bien: true, explica: "No poder dejarlo aunque lo ha intentado muchas veces y mentir sobre el dinero son señales de alarma." },
              { texto: "Un pasatiempo como cualquier otro, mientras gane más de lo que pierde.", explica: "No poder dejarlo y mentir sobre el dinero son señales de alarma; las apuestas dejan deudas y familias rotas." },
              { texto: "Un simple problema de dinero, que se arregla con un segundo trabajo.", explica: "Lo que cuenta son señales de alarma de una adicción al juego, no solo un problema de dinero." },
              { texto: "Nada grave, porque las apuestas nunca llegan a ser una adicción de verdad.", explica: "El manual de la Asociación Estadounidense de Psiquiatría reconoce el trastorno por juego de apuestas como una adicción." },
            ],
            apoyo: "No puede dejar de hacerlo, aunque lo ha intentado muchas veces",
            explica: "No poder dejarlo aunque lo ha intentado muchas veces y mentir sobre el dinero son señales de alarma. El manual de la Asociación Estadounidense de Psiquiatría reconoce el trastorno por juego de apuestas como una adicción.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada pasaje con lo que enseña sobre los ojos, el dinero o el tiempo.",
            pares: [
              ["Job 31:1", "Hizo pacto con sus ojos"],
              ["Mateo 5:28", "Mirar para codiciar ya es adulterar en el corazón"],
              ["1 Timoteo 6:9-10", "El amor al dinero es raíz de todos los males"],
              ["Efesios 5:15-16", "Andar como sabios, aprovechando bien el tiempo"],
            ],
            apoyo: "Job hizo pacto con sus ojos, Jesús llevó el mandamiento al corazón, Pablo advirtió que el amor al dinero es raíz de todos los males y pide aprovechar bien el tiempo",
            explica: "Job hizo pacto con sus ojos; Jesús llevó el mandamiento al corazón: mirar para codiciar ya es adulterar en el corazón; Pablo advierte que el amor al dinero es raíz de todos los males, y pide andar como sabios, aprovechando bien el tiempo.",
          },
          {
            consigna: "Une cada uno con lo que dice la lección.",
            pares: [
              ["El pacto de Job", "Decidir a tiempo lo que se va a mirar"],
              ["La pornografía", "Hiere el corazón, el matrimonio y a quienes aparecen en ella"],
              ["Las apuestas", "Prometen riqueza y dejan deudas y familias rotas"],
              ["Las pantallas", "Pueden robar las horas de la familia, del descanso y de Dios"],
            ],
            apoyo: "Las pantallas pueden robar las horas de la familia, del descanso y de Dios",
            explica: "Job decidió a tiempo: la batalla contra la pornografía empieza en lo que se decide mirar. La pornografía hiere el corazón, el matrimonio y a las personas que aparecen en ella; las apuestas prometen riqueza y dejan deudas y familias rotas; y las pantallas pueden robar las horas de la familia, del descanso y de Dios.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "¿Cómo pide Pablo que andemos, y qué hacemos con el tiempo? Toca las palabras que lo dicen.",
            texto: "Mirad, pues, con diligencia cómo andéis, no como necios sino como [[sabios]], [[aprovechando bien el tiempo]]",
            ref: "Efesios 5:15-16",
            apoyo: "Las pantallas pueden robar las horas de la familia, del descanso y de Dios",
            explica: "Pablo pide andar «no como necios sino como sabios, aprovechando bien el tiempo». Las pantallas pueden robar las horas de la familia, del descanso y de Dios.",
          },
          {
            consigna: "Pablo advierte sobre el dinero fácil. ¿Qué es raíz de todos los males? Toca las palabras que lo dicen.",
            texto: "porque raíz de todos los males es [[el amor al dinero]]",
            ref: "1 Timoteo 6:9-10",
            apoyo: "Las apuestas prometen riqueza y dejan deudas y familias rotas",
            explica: "Pablo advierte: «porque raíz de todos los males es el amor al dinero». Las apuestas prometen riqueza y dejan deudas y familias rotas.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El camino de salida une la gracia, un pacto con los ojos, puertas cerradas, rendición de cuentas, un plan para los momentos de riesgo y la sanidad del corazón",
            ref: "Job 31:1",
            titulo: "Sin fuerzas desde hace años",
            relato: [
              "Eres consejero de jóvenes. Esteban, de veintitrés años, te pide hablar a solas y te confiesa que mira pornografía casi todas las noches desde hace años.",
              "Te dice que se siente sucio, que ya lo ha intentado muchas veces y que no tiene fuerzas.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo lo recibes?",
                opciones: [
                  { texto: "Con gracia: confesar ya es un paso de valor, y Cristo perdona.", bien: true, explica: "Se lo recibe con gracia: confesar ya es un paso de valor, y Cristo perdona." },
                  { texto: "Con un regaño firme, para que sienta todo el peso de lo que hace.", explica: "El primer paso es recibirlo con gracia: confesar ya es un paso de valor." },
                  { texto: "Le dices que no es para tanto, porque eso lo hacen casi todos hoy.", explica: "La pornografía no es inofensiva: hiere el corazón, el matrimonio y a las personas que aparecen en ella." },
                ],
                apoyo: "Paso 1, recibirlo con gracia: confesar ya es un paso de valor, y Cristo perdona",
                explica: "Confesar ya es un paso de valor, y Cristo perdona: por eso el plan empieza recibiéndolo con gracia.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le propones decidir delante de Dios?",
                opciones: [
                  { texto: "Un pacto con los ojos, como Job: lo que no va a mirar.", bien: true, explica: "Como Job, se hace un pacto con los ojos: decidir delante de Dios lo que no va a mirar." },
                  { texto: "Mirar un poco menos cada semana, hasta que ya no le haga falta.", explica: "La batalla empieza en lo que se decide mirar: un pacto con los ojos, como Job." },
                  { texto: "Prometer que nunca más va a caer, sin decírselo a nadie más.", explica: "Son luchas que se viven en secreto: el plan lleva un pacto con los ojos y un compañero de rendición de cuentas." },
                ],
                apoyo: "Paso 2, hacer un pacto con los ojos, como Job: decidir delante de Dios lo que no va a mirar",
                explica: "Job decidió a tiempo: «Hice pacto con mis ojos». La batalla empieza en lo que se decide mirar.",
              },
              {
                tipo: "situacion",
                pregunta: "Te dice que casi siempre cae de noche, con el teléfono en la cama. ¿Qué puertas cierra?",
                opciones: [
                  { texto: "Filtros en el teléfono y la computadora, y el teléfono fuera del cuarto de noche.", bien: true, explica: "Así se cierran las puertas: filtros en el teléfono y en la computadora, y el teléfono fuera del cuarto en la noche." },
                  { texto: "Ninguna: si de verdad tiene fe, ya no le hace falta poner filtros en nada de su vida.", explica: "El plan cierra las puertas: filtros en el teléfono y en la computadora, y el teléfono fuera del cuarto en la noche." },
                  { texto: "Cambia de teléfono, pero lo sigue dejando junto a su cama todas las noches.", explica: "La puerta se cierra sacando el teléfono del cuarto en la noche, y con filtros." },
                ],
                apoyo: "Paso 3, cerrar las puertas: filtros en el teléfono y en la computadora, y el teléfono fuera del cuarto en la noche",
                explica: "Cerrar las puertas es parte del plan: filtros en el teléfono y en la computadora, y el teléfono fuera del cuarto en la noche.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Quién le preguntará cada semana cómo va?",
                opciones: [
                  { texto: "Un compañero de rendición de cuentas, del mismo sexo.", bien: true, explica: "El plan lleva un compañero de rendición de cuentas, del mismo sexo, que le pregunte cada semana." },
                  { texto: "Su novia, porque es la persona que más lo quiere y lo conoce.", explica: "El compañero de rendición de cuentas es del mismo sexo." },
                  { texto: "Nadie: es mejor que lo lleve en secreto, solo entre él y Dios.", explica: "Son luchas que se viven en secreto: el plan lleva un compañero de rendición de cuentas que le pregunte cada semana." },
                ],
                apoyo: "Paso 4, un compañero de rendición de cuentas, del mismo sexo, que le pregunte cada semana",
                explica: "Un compañero de rendición de cuentas, del mismo sexo, le pregunta cada semana cómo va.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, sanar el corazón: la oración, la Palabra, amistades verdaderas y, si hay heridas profundas o abuso en su pasado, un consejero profesional",
                clave: {
                  id: "pr-familia-consejeria-4-5-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué más necesita el plan de Esteban para sus momentos de riesgo y para sanar su corazón?",
                  ideas: [
                    { id: "riesgo", peso: 50, texto: "Conocer sus momentos de riesgo, como la soledad, el aburrimiento o el estrés, y tener un plan para cada uno.", formas: ["momentos de riesgo", "soledad", "aburrimiento", "aburrido", "estres", "estresado", "un plan para cada"] },
                    { id: "corazon", peso: 50, texto: "Sanar el corazón: la oración, la Palabra, amistades verdaderas y, si hay heridas profundas, un consejero profesional.", formas: ["oracion", "orar", "la palabra", "la biblia", "amistades", "amigos verdaderos", "consejero profesional", "profesional", "heridas"] },
                  ],
                  modelo: "Necesita conocer sus momentos de riesgo, como la soledad, el aburrimiento o el estrés, y tener un plan para cada uno. Y sanar su corazón con la oración, la Palabra y amistades verdaderas y, si hay heridas profundas, con un consejero profesional.",
                },
              },
            ],
          },
          {
            apoyo: "Lo que se decide mirar decide el camino",
            ref: "Mateo 5:28",
            titulo: "Lo que escondía",
            relato: [
              "Raúl, de treinta años, le confiesa a su pastor que mira pornografía cuando está solo o estresado, y que lo esconde de su esposa desde hace tiempo.",
              "El pastor te pide que lo acompañes a armar un plan para salir.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices primero?",
                opciones: [
                  { texto: "Que confesar ya es un paso de valor, y que Cristo perdona.", bien: true, explica: "El plan empieza recibiéndolo con gracia: confesar ya es un paso de valor, y Cristo perdona." },
                  { texto: "Que primero tiene que demostrar que cambió para que lo perdonen.", explica: "Se lo recibe con gracia: Cristo perdona." },
                  { texto: "Que lo siga llevando en secreto, para no herir a su esposa con eso.", explica: "Son luchas que se viven en secreto y con vergüenza; confesar ya es un paso de valor." },
                ],
                apoyo: "Paso 1, recibirlo con gracia: confesar ya es un paso de valor, y Cristo perdona",
                explica: "Confesar ya es un paso de valor, y Cristo perdona.",
              },
              {
                tipo: "situacion",
                pregunta: "Te dice que cae cuando está solo o estresado. ¿Qué hacen con eso?",
                opciones: [
                  { texto: "Conocer esos momentos de riesgo y tener un plan para cada uno.", bien: true, explica: "El plan pide conocer los momentos de riesgo, como la soledad, el aburrimiento o el estrés, y tener un plan para cada uno." },
                  { texto: "Esperar a que esos momentos se le vayan pasando solos con el tiempo.", explica: "Los momentos de riesgo se conocen, y se tiene un plan para cada uno." },
                  { texto: "Llenar esos momentos con más trabajo, sin hablar nunca de ellos.", explica: "El plan pide conocer los momentos de riesgo y tener un plan para cada uno." },
                ],
                apoyo: "Paso 5, conocer sus momentos de riesgo, como la soledad, el aburrimiento o el estrés, y tener un plan para cada uno",
                explica: "La soledad, el aburrimiento o el estrés son momentos de riesgo: se conocen y se tiene un plan para cada uno.",
              },
              {
                tipo: "situacion",
                pregunta: "Te cuenta que trae heridas profundas de su pasado. ¿Qué le propones, además?",
                opciones: [
                  { texto: "Un consejero profesional, además de la oración, la Palabra y amistades verdaderas.", bien: true, explica: "Si hay heridas profundas o abuso en su pasado, el plan suma un consejero profesional." },
                  { texto: "Olvidar el pasado: con el pacto con los ojos ya tiene suficiente para salir adelante.", explica: "Sanar el corazón pide la oración, la Palabra, amistades verdaderas y, si hay heridas profundas, un consejero profesional." },
                  { texto: "Que no lo hable con nadie, porque eso ya pasó hace muchos años y no tiene arreglo.", explica: "Si hay heridas profundas en su pasado, el plan suma un consejero profesional." },
                ],
                apoyo: "Paso 6, sanar el corazón: la oración, la Palabra, amistades verdaderas y, si hay heridas profundas o abuso en su pasado, un consejero profesional",
                explica: "Sanar el corazón es parte del plan: la oración, la Palabra, amistades verdaderas y, si hay heridas profundas, un consejero profesional.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, cerrar las puertas: filtros en el teléfono y en la computadora, y el teléfono fuera del cuarto en la noche",
                clave: {
                  id: "pr-familia-consejeria-4-5-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué pacto le propones a Raúl, y qué puertas cerrará?",
                  ideas: [
                    { id: "pacto", peso: 50, texto: "Un pacto con los ojos, como Job: decidir delante de Dios lo que no va a mirar.", formas: ["pacto", "con (los|sus|mis|tus) ojos", "lo que no va a mirar", "(no|nunca) (va|vaya|vas|voy) a mirar", "decid* delante de dios", "como job"] },
                    { id: "puertas", peso: 50, texto: "Cerrar las puertas: filtros en el teléfono y en la computadora, y el teléfono fuera del cuarto en la noche.", formas: ["filtro*", "fuera del cuarto", "fuera de (su|la) (cuarto|habitacion|recamara)", "cerrar las puertas", "cerrara las puertas", "computadora"] },
                  ],
                  modelo: "Le propongo un pacto con los ojos, como Job: decidir delante de Dios lo que no va a mirar. Y cerrará las puertas con filtros en el teléfono y en la computadora, y el teléfono fuera del cuarto en la noche.",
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
            apoyo: "Job hizo pacto con sus ojos, Jesús llevó el mandamiento al corazón, Pablo advirtió que el amor al dinero es raíz de todos los males y pide aprovechar bien el tiempo",
            ref: "Efesios 5:15-16",
            clave: {
              id: "pr-familia-consejeria-4-5-a7-1",
              tipo: "corta",
              pregunta: "¿Qué enseña la Biblia sobre los ojos, el dinero y el tiempo?",
              ideas: [
                { id: "ojos", peso: 34, texto: "Los ojos: Job hizo pacto con sus ojos, y Jesús llevó el mandamiento al corazón.", formas: ["pacto", "lo que se decide mirar", "decid* mira*", "cuid* mira*", "cuid* (los|nuestros|sus|tus|mis) ojos", "codici*", "corazon", "adulter*"] },
                { id: "dinero", peso: 33, texto: "El dinero: el amor al dinero es raíz de todos los males.", formas: ["amor al dinero", "amar el dinero", "raiz de todos", "(quieren|quiere|querer) (enriquecerse|enriquecer|hacerse|ser)", "caen en tentacion", "tentacion y lazo"] },
                { id: "tiempo", peso: 33, texto: "El tiempo: hay que andar como sabios, aprovechando bien el tiempo.", formas: ["aprovech*", "como sabios", "con diligencia", "(usar|usemos|usamos|usa|administrar|administremos|cuidar|cuidemos) bien el tiempo", "no (perder|desperdiciar|malgastar) el tiempo"] },
              ],
              modelo: "Job hizo pacto con sus ojos, y Jesús llevó el mandamiento al corazón. Pablo advierte que el amor al dinero es raíz de todos los males. Y pide andar como sabios, aprovechando bien el tiempo.",
            },
          },
          {
            apoyo: "Lo que se decide mirar decide el camino",
            ref: "Mateo 5:28",
            clave: {
              id: "pr-familia-consejeria-4-5-a7-2",
              tipo: "corta",
              pregunta: "Un joven dice que mirar pornografía no le hace daño a nadie. ¿Qué le respondes con lo que enseñan Job y Jesús?",
              ideas: [
                { id: "job", peso: 50, texto: "Job hizo pacto con sus ojos: la batalla empieza en lo que se decide mirar.", formas: ["pacto", "con (sus|los|mis|tus) ojos", "lo que se decide mirar", "lo que decidimos mirar", "decid* mira*", "decid* mirar"] },
                { id: "jesus", peso: 50, texto: "Jesús enseñó que mirar para codiciar ya es adulterar en el corazón: la pornografía hiere el corazón, el matrimonio y a las personas que aparecen en ella.", formas: ["codici*", "adulter*", "en (el|su|tu) corazon", "hiere", "matrimonio", "personas que aparecen", "inofensiva"] },
              ],
              errores: [
                { id: "razon", texto: "La pornografía no es inofensiva: hiere el corazón, el matrimonio y a las personas que aparecen en ella.", formas: ["tiene razon", "es inofensiva"], anula: "jesus" },
              ],
              modelo: "Le respondo que Job hizo pacto con sus ojos: la batalla empieza en lo que se decide mirar. Y Jesús enseñó que mirar para codiciar ya es adulterar en el corazón: la pornografía hiere el corazón, el matrimonio y a las personas que aparecen en ella.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. La iglesia que restaura
    "familia-consejeria-4-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué muchos que luchan con una adicción no se acercan a la iglesia?", reverso: "Porque esperan rechazo.", apoyo: "Muchos que luchan con una adicción no se acercan a la iglesia porque esperan rechazo" },
              { frente: "¿De quiénes está llena la iglesia?", reverso: "De personas que Dios rescató.", apoyo: "La iglesia está llena de personas que Dios rescató" },
              { frente: "Según Gálatas 6:1, ¿cómo se restaura al que es sorprendido en una falta?", reverso: "Con mansedumbre y con humildad.", apoyo: "Se restaura con mansedumbre y con humildad" },
              { frente: "¿Cómo recibió el padre al hijo que volvió?", reverso: "No con reproches, sino con una fiesta.", apoyo: "el padre no lo recibió con reproches, sino con una fiesta" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es una iglesia que restaura?", reverso: "Un lugar donde se puede decir la verdad y empezar de nuevo.", apoyo: "Una iglesia que restaura es un lugar donde se puede decir la verdad y empezar de nuevo" },
              { frente: "¿Qué personas había en la iglesia de Corinto?", reverso: "Personas que Cristo había lavado de las borracheras.", apoyo: "en Corinto había personas que Cristo lavó de las borracheras" },
              { frente: "¿Qué misión leyó Jesús en la sinagoga de Nazaret?", reverso: "«a vendar a los quebrantados de corazón, a publicar libertad a los cautivos».", apoyo: "Jesús leyó en la sinagoga de Nazaret esta misión: «a vendar a los quebrantados de corazón, a publicar libertad a los cautivos»" },
              { frente: "En la iglesia que restaura, ¿qué pasa con lo que alguien confiesa?", reverso: "Se cuida en confianza.", apoyo: "Restaura: lo que se confiesa se cuida en confianza" },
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
            consigna: "¿Así obra la iglesia que restaura o la que rechaza? Lleva cada frase a su grupo.",
            grupos: ["La iglesia que restaura", "La iglesia que rechaza"],
            frases: [
              { texto: "Lo que se confiesa se cuida en confianza", grupo: 0 },
              { texto: "Recibe a la persona en el camino y la acompaña", grupo: 0 },
              { texto: "Predica la verdad y ofrece la gracia y un camino concreto", grupo: 0 },
              { texto: "Forma un equipo y trabaja con los médicos", grupo: 0 },
              { texto: "El que confiesa una adicción se vuelve un chisme", grupo: 1 },
              { texto: "Espera que la persona llegue ya limpia", grupo: 1 },
              { texto: "Solo predica contra el pecado", grupo: 1 },
              { texto: "Deja todo en manos del pastor", grupo: 1 },
            ],
            apoyo: "Una iglesia que restaura cuida la confianza, recibe a la persona en el camino, ofrece la gracia con un camino concreto y trabaja en red",
            ref: "Gálatas 6:1",
            explica: "La iglesia que restaura cuida en confianza lo que se confiesa, recibe a la persona en el camino, predica la verdad y ofrece la gracia y un camino concreto, y forma un equipo. La que rechaza vuelve un chisme lo que se confiesa, espera que la persona llegue limpia, solo predica contra el pecado y deja todo en manos del pastor.",
          },
          {
            consigna: "¿Qué muestra cada ejemplo: una iglesia que restaura o una que rechaza? Lleva cada frase a su grupo.",
            grupos: ["Una iglesia que restaura", "Una iglesia que rechaza"],
            frases: [
              { texto: "Un hermano confiesa que bebe, y nadie más se entera", grupo: 0 },
              { texto: "Reciben en el grupo a un joven que todavía lucha con las drogas", grupo: 0 },
              { texto: "El pastor predica la verdad y ofrece la gracia y un camino para salir", grupo: 0 },
              { texto: "Un equipo de hermanos trabaja junto a un centro de tratamiento", grupo: 0 },
              { texto: "Al otro día, media iglesia sabe lo que confesó una hermana", grupo: 1, explica: "En la iglesia que rechaza, el que confiesa una adicción se vuelve un chisme." },
              { texto: "Le dicen a un joven que vuelva cuando ya esté limpio", grupo: 1, explica: "La iglesia que rechaza espera que la persona llegue ya limpia." },
              { texto: "Todo queda en manos del pastor, y nadie más ayuda", grupo: 1, explica: "La iglesia que rechaza deja todo en manos del pastor." },
              { texto: "Solo se predica contra el pecado, sin ofrecer ningún camino", grupo: 1, explica: "La iglesia que rechaza solo predica contra el pecado." },
            ],
            apoyo: "Rechaza: espera que la persona llegue ya limpia. Restaura: la recibe en el camino y la acompaña",
            ref: "Lucas 15:22-24",
            explica: "La iglesia que restaura cuida la confianza, recibe a la persona en el camino, ofrece la gracia con un camino concreto y trabaja con los médicos y los programas de tratamiento. La que rechaza hace chisme, espera que lleguen limpios, solo predica contra el pecado y deja todo al pastor.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada recurso que la iglesia puede tener listo con lo que dice la lección.",
            pares: [
              ["La línea de SAMHSA", "1-800-662-4357: orienta gratis en inglés y en español"],
              ["La naloxona", "Puede revertir una sobredosis de opioides"],
              ["Una lista de la zona", "Médicos, centros de tratamiento y grupos de recuperación"],
              ["Un grupo de apoyo", "Para las familias"],
            ],
            apoyo: "La línea nacional de ayuda de SAMHSA, 1-800-662-4357, que orienta gratis en inglés y en español",
            explica: "La iglesia puede tener listos la línea de SAMHSA (1-800-662-4357), que orienta gratis en inglés y en español; una lista de médicos, centros de tratamiento y grupos de recuperación de la zona; la naloxona, que puede revertir una sobredosis de opioides; y un grupo de apoyo para las familias.",
          },
          {
            consigna: "Une cada uno con lo que dice la lección sobre la naloxona y la sobredosis.",
            pares: [
              ["Desde 2023", "La FDA permite vender Narcan sin receta"],
              ["Narcan", "Un aerosol nasal de naloxona"],
              ["Algunas iglesias", "Lo tienen a mano y enseñan a usarlo"],
              ["Ante una sobredosis", "El 911 y la naloxona"],
            ],
            apoyo: "La naloxona: desde 2023, la FDA permite vender sin receta el aerosol nasal Narcan, que puede revertir una sobredosis de opioides",
            explica: "Desde 2023, la FDA permite vender sin receta el aerosol nasal Narcan, que puede revertir una sobredosis de opioides. Algunas iglesias lo tienen a mano y enseñan a usarlo; y ante una sobredosis, la iglesia trabaja con el 911 y la naloxona.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Si alguien no responde, no respira bien o tiene los labios morados después de consumir, llama al 911 enseguida",
            situacion: "Terminó la reunión del ministerio de recuperación. Al salir, encuentras a un joven en el suelo junto a la puerta: no responde y tiene los labios morados.",
            escenas: [
              {
                id: "e1",
                narra: "Le hablas fuerte y no responde; no respira bien.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Llamas al 911 enseguida, sin esperar a ver si reacciona.", valor: 2, explica: "Si alguien no responde, no respira bien o tiene los labios morados después de consumir, se llama al 911 enseguida.", siguiente: "e2" },
                  { texto: "Esperas unos minutos a su lado, a ver si se despierta solo.", valor: 0, explica: "No se espera: se llama al 911 enseguida.", siguiente: "e1b" },
                  { texto: "Te quedas orando junto a él, sin llamar todavía a nadie.", valor: 0, explica: "Ante una sobredosis, primero se llama al 911 enseguida, y te quedas con la persona hasta que llegue la ayuda.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Pasa un minuto y sigue sin responder.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Llamas al 911 sin esperar más, y te quedas con él.", valor: 2, explica: "Se llama al 911 enseguida, y te quedas con la persona hasta que llegue la ayuda.", siguiente: "e2" },
                  { texto: "Sigues esperando, porque quizá solo se quedó dormido.", valor: 0, explica: "Si alguien no responde después de consumir, se llama al 911 enseguida.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya llamaste al 911, y la iglesia tiene naloxona en el botiquín.",
                pregunta: "¿Cómo la usas?",
                opciones: [
                  { texto: "La usas siguiendo las instrucciones del envase.", valor: 2, explica: "Si hay naloxona, se usa siguiendo las instrucciones del envase." },
                  { texto: "Como te parezca mejor, sin perder tiempo en leer el envase.", valor: 0, explica: "La naloxona se usa siguiendo las instrucciones del envase." },
                  { texto: "No la usas, porque no sabes qué fue lo que consumió.", valor: 0, explica: "Si hay naloxona, úsala siguiendo las instrucciones del envase: puede revertir una sobredosis de opioides." },
                ],
              },
              {
                id: "e3",
                narra: "Ya llamaste al 911 y usaste la naloxona.",
                pregunta: "¿Qué haces después?",
                opciones: [
                  { texto: "Te quedas con él hasta que llegue la ayuda.", valor: 2, explica: "Quédate con la persona hasta que llegue la ayuda." },
                  { texto: "Te vas, porque ya hiciste todo lo que te tocaba hacer.", valor: 0, explica: "Después de llamar y usar la naloxona, te quedas con la persona hasta que llegue la ayuda." },
                  { texto: "Lo dejas solo un rato para ir a buscar a su familia.", valor: 0, explica: "Te quedas con la persona hasta que llegue la ayuda." },
                ],
              },
            ],
          },
          {
            apoyo: "si hay naloxona, úsala siguiendo las instrucciones del envase, y quédate con la persona hasta que llegue la ayuda",
            situacion: "Eres parte del equipo del ministerio de recuperación. La iglesia quiere tener listos sus recursos, también para una emergencia.",
            escenas: [
              {
                id: "e1",
                narra: "Una madre llama a la iglesia: su hijo consume drogas, y ella no sabe a dónde acudir.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le das la línea de SAMHSA, 1-800-662-4357, que orienta gratis.", valor: 2, explica: "La línea nacional de ayuda de SAMHSA, 1-800-662-4357, orienta gratis en inglés y en español." },
                  { texto: "Le dices que espere a que su hijo toque fondo, sin buscar ninguna ayuda.", valor: 0, explica: "La iglesia que restaura tiene listos sus recursos: la línea de SAMHSA, una lista de médicos y centros de tratamiento, y un grupo para las familias." },
                  { texto: "Le dices que hable solo con el pastor, porque esas cosas le tocan a él.", valor: 0, explica: "La iglesia que rechaza deja todo en manos del pastor; la que restaura trabaja en red." },
                ],
              },
              {
                id: "e2",
                narra: "El equipo decide qué tener a mano por si alguien sufre una sobredosis de opioides.",
                pregunta: "¿Qué tienen listo?",
                opciones: [
                  { texto: "Naloxona, que se vende sin receta, y gente que sepa usarla.", valor: 2, explica: "Desde 2023 la FDA permite vender sin receta el aerosol nasal Narcan; algunas iglesias lo tienen a mano y enseñan a usarlo." },
                  { texto: "Nada: una sobredosis es asunto de los hospitales, no de la iglesia.", valor: 0, explica: "Algunas iglesias tienen la naloxona a mano y enseñan a usarla, porque puede revertir una sobredosis de opioides." },
                  { texto: "Naloxona guardada bajo llave, sin que nadie sepa cómo usarla.", valor: 1, explica: "Tenerla está bien, pero las iglesias que la tienen a mano también enseñan a usarla." },
                ],
              },
              {
                id: "e3",
                narra: "En un ensayo, un hermano pregunta qué hacer si alguien no responde después de consumir.",
                pregunta: "¿Qué le enseñas?",
                opciones: [
                  { texto: "Llamar al 911 enseguida, usar la naloxona y quedarse con la persona.", valor: 2, explica: "Así lo dice la lección: llamar al 911 enseguida; si hay naloxona, usarla siguiendo las instrucciones del envase; y quedarse con la persona hasta que llegue la ayuda." },
                  { texto: "Esperar un rato a ver si despierta, y llamar al 911 solo si no reacciona.", valor: 0, explica: "Si alguien no responde después de consumir, se llama al 911 enseguida." },
                  { texto: "Usar la naloxona y luego irse, sin llamar al 911 para no tener problemas.", valor: 0, explica: "Se llama al 911 enseguida, y te quedas con la persona hasta que llegue la ayuda." },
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
            consigna: "Ordena los pasos para empezar un ministerio de recuperación como los enseña la lección, del primero al último.",
            pasos: [
              "Orar y formar un equipo",
              "Elegir un programa probado y prepararse",
              "Preparar el lugar y las reglas",
              "Armar la lista de recursos y la red",
              "Anunciarlo con sencillez y sin señalar a nadie",
              "Cuidar al equipo y evaluar cada seis meses",
            ],
            apoyo: "Paso 1, orar y formar un equipo: el pastor, algunos hermanos con años de recuperación y un consejero capacitado",
            explica: "Primero se ora y se forma un equipo; después se elige un programa probado y se prepara, se preparan el lugar y las reglas, se arma la lista de recursos y la red, se anuncia con sencillez y se cuida al equipo, evaluando cada seis meses cómo va.",
          },
          {
            consigna: "Tu iglesia va a abrir un ministerio de recuperación. Ordena lo que hacen, como en el ejemplo de la lección.",
            pasos: [
              "Oran, y el pastor reúne a hermanos con años de recuperación y a un consejero",
              "Eligen un programa probado, como Celebremos la recuperación, y se preparan",
              "Fijan una reunión cada semana, la confidencialidad y grupos de hombres y de mujeres",
              "Arman la lista de médicos y centros de tratamiento de la zona",
              "Lo anuncian con sencillez, también en la comunidad",
              "Cuidan al equipo y evalúan cada seis meses cómo va",
            ],
            apoyo: "Paso 3, preparar el lugar y las reglas: una reunión cada semana, la confidencialidad y grupos de hombres y de mujeres",
            explica: "Así se abre el ministerio: un equipo que ora, un programa probado, el lugar y las reglas, la lista de recursos y la red, un anuncio sencillo y el cuidado del equipo, evaluando cada seis meses.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "El pastor te dice: Quiero abrir el ministerio de recuperación el mes que viene. Yo lo dirijo solo, y empezamos sin preparar nada.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que ore y forme un equipo, elija un programa probado y se prepare antes.", bien: true, explica: "El ministerio empieza orando y formando un equipo, con un programa probado y preparándose antes de empezar." },
              { texto: "Que lo haga así: un buen pastor puede llevar él solo todo un ministerio como ese.", explica: "La iglesia que rechaza deja todo en manos del pastor; la que restaura forma un equipo." },
              { texto: "Que empiece ya, y que las reglas y el programa los vayan viendo sobre la marcha.", explica: "Se elige un programa probado y se prepara antes de empezar, con el lugar y las reglas listos." },
            ],
            apoyo: "Rechaza: deja todo en manos del pastor. Restaura: forma un equipo y trabaja con los médicos y los programas de tratamiento",
            explica: "Lo primero es orar y formar un equipo: el pastor, algunos hermanos con años de recuperación y un consejero capacitado. Después se elige un programa probado y se prepara antes de empezar.",
          },
          {
            caso: "Un hermano del equipo te dice: Para anunciar el ministerio, pongamos en el boletín los nombres de los que tienen problemas con el alcohol.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que se anuncia con sencillez y sin señalar a nadie.", bien: true, explica: "El ministerio se anuncia con sencillez y sin señalar a nadie, también en la comunidad." },
              { texto: "Que es buena idea, para que toda la iglesia ore por ellos.", explica: "Lo que se confiesa se cuida en confianza: se anuncia sin señalar a nadie." },
              { texto: "Que sí, pero que pongan solo los nombres de los que ya lo saben.", explica: "Una de las reglas es la confidencialidad: se anuncia sin señalar a nadie." },
              { texto: "Que pongan también sus fotos, para que todos puedan reconocerlos.", explica: "En la iglesia que restaura, lo que se confiesa se cuida en confianza, y nadie se vuelve un chisme." },
            ],
            apoyo: "Paso 5, anunciarlo con sencillez y sin señalar a nadie, también en la comunidad",
            explica: "El ministerio se anuncia con sencillez y sin señalar a nadie, también en la comunidad; y una de sus reglas es la confidencialidad.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Se restaura con mansedumbre y con humildad",
            ref: "Gálatas 6:1",
            clave: {
              id: "pr-familia-consejeria-4-6-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo debe recibir la iglesia a los que luchan con una adicción, según Gálatas 6:1 y la parábola del hijo pródigo?",
              ideas: [
                { id: "manso", peso: 50, texto: "Con mansedumbre y con humildad, considerando que uno también puede ser tentado.", formas: ["mansedumbre", "manso*", "humild*", "tentado", "considerando*"] },
                { id: "fiesta", peso: 50, texto: "Como el padre del hijo pródigo: sin reproches, con una fiesta, y lo acompaña en el camino.", formas: ["sin reproche*", "sin regan*", "fiesta", "con alegria", "con gozo", "en el camino", "acompan*"] },
              ],
              modelo: "Con mansedumbre y con humildad, como pide Gálatas 6:1, considerando que uno también puede ser tentado. Y como el padre del hijo pródigo, que no lo recibió con reproches, sino con una fiesta.",
            },
          },
          {
            apoyo: "Una iglesia que restaura cuida la confianza, recibe a la persona en el camino, ofrece la gracia con un camino concreto y trabaja en red",
            ref: "Gálatas 6:1",
            clave: {
              id: "pr-familia-consejeria-4-6-a7-2",
              tipo: "corta",
              pregunta: "¿Qué diferencia hay entre una iglesia que rechaza y una que restaura? Menciona dos cosas.",
              ideas: [
                { id: "confianza", peso: 50, texto: "La que restaura cuida en confianza lo que se confiesa; la que rechaza lo vuelve un chisme.", formas: ["confianza", "chisme*", "confidencial*"] },
                { id: "camino", peso: 50, texto: "La que restaura recibe a la persona en el camino, sin esperar que llegue limpia, y le ofrece la gracia con un camino concreto.", formas: ["en el camino", "(sin|no) (esperar|espera|esperan) que (llegue|lleguen|venga|vengan|este|esten) limpi*", "camino concreto", "la gracia", "(la|lo|los|las) acompan*", "un equipo", "en red"] },
              ],
              errores: [
                { id: "chisme", texto: "La iglesia que restaura cuida en confianza lo que se confiesa; la que lo vuelve un chisme es la que rechaza.", formas: ["restaura (vuelve|hace|convierte|lo|la) chisme*", "restaura (vuelve|hace|convierte) (un|en) chisme*"], anula: "confianza" },
              ],
              modelo: "La iglesia que restaura cuida en confianza lo que se confiesa, mientras que la que rechaza lo vuelve un chisme. Y recibe a la persona en el camino, sin esperar que llegue ya limpia, y le ofrece la gracia con un camino concreto.",
            },
          },
        ],
      },
    ],
  },
};
