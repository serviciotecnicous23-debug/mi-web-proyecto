/**
 * Las prácticas de la materia `comunicaciones-5` (especialidad «Comunicaciones y medios»), «Ética y seguridad digital».
 * Hechas solo con lo que dice cada lección (server/academia/contenido/comunicaciones-5.ts), con la guía de
 * docs/academia-practicas.md.
 *
 * Todo se mira desde quien administra las cuentas, la página y los datos de un ministerio. En las contraseñas, los datos
 * personales, los menores, las estafas y los derechos, las opciones buenas son las que da la lección, y lo legal va como
 * ella lo dice (una guía general, no un consejo legal): la FTC, la ley COPPA, los cuatro pasos de la CISA, la alerta del
 * Fiscal General de Texas, la aclaración de la FCC de febrero de 2024, la línea de Texas 1-800-252-5400 y la
 * CyberTipline. Ninguna actividad da un plazo para reportar, porque la lección no lo da. No se repiten las actividades de
 * «Evangelismo en redes» (comunicaciones-1: la política de redes), de «Cosmovisión cristiana y cultura» (juventud-2: el
 * ciberacoso, la imagen íntima y el acuerdo familiar) ni de «Protección de menores» (ninez-4).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_COMUNICACIONES_5: PracticasMateria = {
  materia: "comunicaciones-5",
  mision: {
    titulo: "Las redes de la iglesia, en manos fieles",
    intro:
      "El pastor te encargó las cuentas, la página de internet y los datos de la iglesia. Te tocará revisar cada publicación para que diga la verdad, guardar la información que te confían, proteger las cuentas con los cuatro pasos de la CISA, avisar a la iglesia de la estafa del pastor falso, usar la inteligencia artificial con la verdad y moderar las redes con paz, protegiendo a los pequeños. Repasa las seis lecciones para tener cada respuesta lista.",
    cierre:
      "Ya sabes servir en las comunicaciones con ética: no anunciar la verdad con engaños, guardar lo que te confían, orar y también poner guarda en las cuentas, ser prudente y sencillo ante las estafas, examinar antes de compartir y moderar con paz, protegiendo a los pequeños. Así se sirve como pidió Jesús: prudentes como serpientes y sencillos como palomas.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La ética del comunicador cristiano
    "comunicaciones-5-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según 2 Corintios 4:2, ¿a qué renunció Pablo?", reverso: "A lo oculto y vergonzoso: no anduvo con astucia ni adulteró la palabra de Dios.", apoyo: "Pablo renunció a lo oculto y vergonzoso y no anduvo con astucia" },
              { frente: "¿A quién buscaba agradar Pablo cuando hablaba?", reverso: "A Dios, que prueba los corazones, y no a los hombres.", apoyo: "no como para agradar a los hombres, sino a Dios, que prueba nuestros corazones" },
              { frente: "¿Qué es un número inflado, según la lección?", reverso: "Un peso falso, y el peso falso es abominación a Dios.", apoyo: "Un número inflado es un peso falso" },
              { frente: "¿Por qué el que comunica en nombre de Cristo no puede usar el engaño?", reverso: "Porque anuncia al que es la verdad.", apoyo: "el que comunica en nombre de Cristo no puede usar el engaño para anunciar al que es la verdad" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es comprar seguidores para que la cuenta parezca más grande?", reverso: "Un peso falso, que engaña a los que miran la cuenta.", apoyo: "Comprar seguidores o reacciones para que la cuenta parezca más grande es un peso falso" },
              { frente: "Según 2 Corintios 4:2, ¿por medio de qué anunciaba Pablo la palabra?", reverso: "Por la manifestación de la verdad, sin adulterarla.", apoyo: "sino por la manifestación de la verdad" },
              { frente: "¿Qué le agrada a Jehová, según Proverbios 11:1?", reverso: "La pesa cabal.", apoyo: "El peso falso es abominación a Jehová; Mas la pesa cabal le agrada" },
              { frente: "¿Qué frase de esta lección es para la vida?", reverso: "No anuncio la verdad con engaños.", apoyo: "No anuncio la verdad con engaños" },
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
            consigna: "Según 2 Corintios 4:2, ¿a qué renunció Pablo? Toca las palabras que lo dicen.",
            texto: "renunciamos a [[lo oculto y vergonzoso]], no andando con astucia, ni adulterando la palabra de Dios, sino por la manifestación de la verdad",
            apoyo: "Pablo renunció a lo oculto y vergonzoso y no anduvo con astucia",
            ref: "2 Corintios 4:2",
            explica: "Pablo renunció a lo oculto y vergonzoso: no anduvo con astucia ni adulteró la palabra de Dios, sino que habló por la manifestación de la verdad. Así comunica el que sirve en nombre de Cristo.",
          },
          {
            consigna: "Según 1 Tesalonicenses 2:3-5, ¿qué clase de palabras nunca usó Pablo? Toca las palabras que lo dicen.",
            texto: "nunca usamos de [[palabras lisonjeras]], como sabéis, ni encubrimos avaricia",
            apoyo: "no habló para agradar a los hombres ni usó palabras lisonjeras",
            ref: "1 Tesalonicenses 2:3-5",
            explica: "Pablo no habló para agradar a los hombres, sino a Dios, y nunca usó palabras lisonjeras ni encubrió avaricia. Por eso el comunicador cristiano no engaña ni manipula.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada compromiso del comunicador cristiano con lo que pide.",
            pares: [
              ["La verdad", "Lo que se publica pasó, y como pasó"],
              ["Sin manipular", "No se presiona con miedo o con culpa"],
              ["El crédito", "Se nombra al autor de una foto, un texto o una canción"],
              ["La transparencia", "Se dice si alguien recibe un pago o un regalo por recomendar algo"],
              ["La dignidad", "Se muestra a las personas con respeto"],
            ],
            apoyo: "Reconocer los cinco compromisos del comunicador cristiano: la verdad, sin manipular, el crédito, la transparencia y la dignidad",
            explica: "La verdad publica lo que pasó, y como pasó; sin manipular no presiona con miedo ni con culpa; el crédito nombra al autor; la transparencia dice cuándo hay un pago o un regalo; y la dignidad muestra a las personas con respeto.",
          },
          {
            consigna: "Une cada compromiso con la decisión del equipo que lo cumple.",
            pares: [
              ["La verdad", "Publicar que vinieron unas doscientas personas, y no miles"],
              ["Sin manipular", "Anunciar la ofrenda sin prometer que Dios devolverá el doble"],
              ["El crédito", "Poner el nombre del fotógrafo junto a su foto"],
              ["La transparencia", "Decir con claridad que la tienda regaló lo que se recomienda"],
              ["La dignidad", "No usar la foto de una familia para dar lástima"],
            ],
            apoyo: "Los cinco compromisos del comunicador cristiano",
            explica: "Contar el número verdadero es la verdad; no prometer bendiciones a cambio de dinero es no manipular; nombrar al autor es dar el crédito; decir que hubo un regalo es la transparencia que pide la FTC; y no usar a nadie para dar lástima es la dignidad.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿La publicación cumple los compromisos del comunicador cristiano o los rompe? Lleva cada frase a su grupo.",
            grupos: ["Cumple los compromisos", "Rompe los compromisos"],
            frases: [
              { texto: "Treinta jóvenes sirvieron en el barrio este sábado", grupo: 0 },
              { texto: "Un video que nombra al autor de la canción que se oye", grupo: 0 },
              { texto: "Una recomendación que aclara que la tienda pagó por ella", grupo: 0 },
              { texto: "La foto de otro evento, porque se ve con más gente", grupo: 1, explica: "Lo que se publica pasó, y como pasó, sin fotos de otro evento." },
              { texto: "Un anuncio que presiona con culpa a los que no dieron", grupo: 1, explica: "Sin manipular: no se presiona con miedo o con culpa." },
              { texto: "Seguidores comprados para que la cuenta parezca más grande", grupo: 1, explica: "Comprar seguidores es un peso falso, y engaña a los que miran la cuenta." },
              { texto: "La foto de un enfermo, puesta para dar lástima", grupo: 1, explica: "Se muestra a las personas con respeto, nunca para dar lástima." },
              { texto: "Una foto de internet usada sin permiso de su autor", grupo: 1, explica: "Se usa solo lo que se tiene permiso de usar." },
            ],
            apoyo: "El comunicador cristiano tiene cinco compromisos: la verdad, sin títulos engañosos ni números inflados",
            explica: "Se cumplen los compromisos cuando se publica lo que pasó, se nombra al autor y se dice si hubo un pago. Se rompen con fotos de otro evento, con presión y culpa, con seguidores comprados, con fotos para dar lástima y usando lo que no se tiene permiso de usar.",
          },
          {
            consigna: "¿Es un título honesto o un título engañoso? Lleva cada frase a su grupo.",
            grupos: ["Título honesto", "Título engañoso"],
            frases: [
              { texto: "Unas doscientas personas vinieron al culto de Navidad", grupo: 0 },
              { texto: "Ochenta y cinco familias recibieron alimentos este sábado", grupo: 0 },
              { texto: "Una ofrenda para la misión, con su propósito y su informe", grupo: 0 },
              { texto: "No vas a creer lo que pasó en nuestra iglesia", grupo: 1, explica: "Es un título que promete lo que no hay." },
              { texto: "Miles llenaron el templo", grupo: 1, explica: "Si vinieron unas doscientas personas, decir miles es un número inflado." },
              { texto: "Cientos de familias rescatadas del hambre", grupo: 1, explica: "Se repartieron 85 bolsas, no cientos: es un número inflado." },
              { texto: "Si das hoy, Dios te devolverá el doble", grupo: 1, explica: "No se prometen bendiciones a cambio de dinero." },
            ],
            apoyo: "Comparación: un título honesto y uno engañoso",
            explica: "Un título honesto cuenta lo que pasó, y como pasó. Uno engañoso promete lo que no hay, infla los números o promete bendiciones a cambio de dinero.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "El equipo preparó la publicación de la campaña de alimentos. Ordena su revisión como en el ejemplo de la lección, del primer paso al último.",
            pasos: [
              "Preguntar si es verdad: se repartieron 85 bolsas, no cientos",
              "Corregir el título: 85 familias recibieron alimentos este sábado",
              "Revisar la foto: la familia no dio permiso y podría avergonzarla",
              "Cambiar la foto por una de los voluntarios, o pedir permiso",
              "Revisar que el texto no presione ni prometa nada por una ofrenda",
              "Pedir que otro lo revise y publicarlo, dándole la gloria a Dios",
            ],
            apoyo: "Ejemplo resuelto: revisar una publicación antes de subirla",
            explica: "Primero se pregunta si es verdad y se corrige el título; después se revisa la foto y se cambia o se pide permiso; luego se revisa que el texto no presione ni prometa nada; y al final otro lo revisa y se publica, dándole la gloria a Dios.",
          },
          {
            consigna: "El equipo preparó la publicación del retiro de matrimonios. Ordena su revisión como enseña la lección, del primer paso al último.",
            pasos: [
              "Preguntar si es verdad que vinieron cientos de parejas",
              "Corregir el título con el número que de verdad hubo",
              "Revisar si las personas de la foto dieron permiso",
              "Cambiar la foto, o pedir el permiso que falta",
              "Revisar que el texto no presione ni prometa nada a cambio",
              "Pedir que otro lo revise antes de publicarlo",
            ],
            apoyo: "Revisar una publicación antes de subirla, con preguntas de ética",
            explica: "La revisión empieza por la verdad: se pregunta si el número es verdad y se corrige el título. Después se revisa la foto y se cambia o se pide permiso, se revisa que el texto no presione ni prometa nada, y otro lo revisa antes de publicarlo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Revisar una publicación antes de subirla, con preguntas de ética",
            titulo: "El video del aniversario",
            relato: [
              "Eres parte del equipo de comunicaciones de tu iglesia, que cumple veinticinco años. Un compañero preparó la publicación del aniversario para subirla esta noche.",
              "El título dice: miles de vidas transformadas en una noche. Al culto vinieron unas trescientas personas.",
              "El video usa una canción bajada de internet, sin el nombre de su autor, y muestra de cerca a una hermana anciana que llora y que no sabe que la grabaron. Al final dice: si das hoy, Dios te devolverá el doble.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero con el título?",
                opciones: [
                  { texto: "Pregunto si es verdad y lo cambio por lo que pasó, y como pasó.", bien: true, explica: "Lo primero es preguntar si es verdad: lo que se publica pasó, y como pasó, sin números inflados." },
                  { texto: "Lo dejo así, porque un título grande atrae a más personas al video.", explica: "Un número inflado es un peso falso, y engaña a los que lo miran." },
                  { texto: "Le agrego más emoción y signos, para que nadie deje de abrir el video.", explica: "El que comunica en nombre de Cristo no puede usar el engaño para anunciar al que es la verdad." },
                ],
                apoyo: "La verdad: lo que se publica pasó, y como pasó, sin títulos engañosos, fotos de otro evento ni números inflados",
                explica: "Primero se pregunta si es verdad, y después se corrige el título con lo que pasó, y como pasó.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con la canción del video?",
                opciones: [
                  { texto: "Busco a su autor y la uso solo si tenemos permiso de usarla.", bien: true, explica: "El crédito pide nombrar al autor y usar solo lo que se tiene permiso de usar." },
                  { texto: "La dejo así: si está en internet, cualquiera la puede usar sin más.", explica: "Se usa solo lo que se tiene permiso de usar, aunque esté en internet." },
                  { texto: "Le quito el nombre del autor, para que el video se vea más limpio.", explica: "El crédito pide nombrar al autor de una foto, un texto o una canción." },
                ],
                apoyo: "El crédito: se nombra al autor de una foto, un texto o una canción, y se usa solo lo que se tiene permiso de usar",
                explica: "Dar el crédito es nombrar al autor y usar solo lo que se tiene permiso de usar.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con la toma de la hermana anciana que llora?",
                opciones: [
                  { texto: "La quito, o le pido permiso, y la muestro con respeto.", bien: true, explica: "Se muestra a las personas con respeto; si no dio permiso, se cambia la toma o se le pide permiso." },
                  { texto: "La dejo como está, porque así el video conmueve más a la gente.", explica: "A las personas nunca se las muestra para dar lástima." },
                  { texto: "La pongo al principio, para que todos vean cuánto lloraba.", explica: "La dignidad pide mostrar a las personas con respeto, nunca para dar lástima ni como un adorno." },
                ],
                apoyo: "La dignidad: se muestra a las personas con respeto, nunca para dar lástima ni como un adorno",
                explica: "Como en el ejemplo de la lección, se cambia la imagen o se pide permiso, y se muestra a las personas con respeto.",
              },
              {
                tipo: "explica",
                apoyo: "Sin manipular: no se presiona con miedo o con culpa, ni se prometen bendiciones a cambio de dinero",
                clave: {
                  id: "pr-comunicaciones-5-1-a6-1",
                  tipo: "corta",
                  pregunta: "El video termina diciendo: si das hoy, Dios te devolverá el doble. ¿Qué haces con ese final, y por qué?",
                  ideas: [
                    { id: "quitar", peso: 50, texto: "Quitar esa frase del final.", formas: ["quit*", "borr*", "elimin*", "sac* (la|esa|esta|ese|este) (frase|final|parte)", "cambi* (la|esa|esta|ese|este) (frase|final|parte)"] },
                    { id: "razon", peso: 50, texto: "Porque no se prometen bendiciones a cambio de dinero, ni se presiona con miedo o con culpa: la ofrenda se anuncia con su propósito.", formas: ["no (se|debe*|puede*|hay) promet*", "no promet*", "nunca promet*", "sin promet*", "bendiciones a cambio", "no (se|debe*|hay) presion*", "sin presion*", "(sin|no|ni) (miedo|culpa)", "no manipul*", "sin manipul*", "es manipul*", "(eso|esto) manipula", "su proposito", "(el|un|con) informe"] },
                  ],
                  errores: [
                    { id: "dejar", texto: "Ese final promete bendiciones a cambio de dinero: no se deja.", formas: ["lo dejo", "la dejo", "lo dejaria", "la dejaria", "lo dejamos", "la dejamos"], anula: "quitar" },
                  ],
                  modelo: "Quito esa frase, porque no se prometen bendiciones a cambio de dinero. La ofrenda se anuncia con su propósito y con el informe de lo que se recogió, sin presionar con miedo ni con culpa.",
                },
              },
            ],
          },
          {
            apoyo: "Revisar una publicación antes de subirla, con preguntas de ética",
            titulo: "La campaña de abrigos",
            relato: [
              "Tu iglesia repartió cuarenta abrigos este invierno, y el equipo prepara la publicación de la campaña.",
              "Un compañero escribió el título: cientos de familias rescatadas del frío. Puso la foto de un hombre que duerme en la calle, tomada de cerca sin que él lo supiera.",
              "Una tienda regaló los abrigos y pidió que la iglesia la recomiende en sus redes.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué preguntas primero sobre el título?",
                opciones: [
                  { texto: "Si es verdad: se repartieron cuarenta abrigos, no cientos.", bien: true, explica: "Lo primero es preguntar si es verdad, como en el ejemplo de las 85 bolsas." },
                  { texto: "Si es lo bastante llamativo para que lo compartan mucho.", explica: "Un título llamativo que infla los números es un peso falso." },
                  { texto: "Si suena más fuerte con miles en vez de cientos de familias.", explica: "Un número inflado es un peso falso, y engaña a los que lo miran." },
                ],
                apoyo: "Paso 1, preguntar si es verdad: se repartieron 85 bolsas, no cientos",
                explica: "La revisión empieza por la verdad: lo que se publica pasó, y como pasó.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con la foto del hombre que duerme en la calle?",
                opciones: [
                  { texto: "La cambio por una de los voluntarios trabajando, o le pido permiso.", bien: true, explica: "Es lo que hace el ejemplo de la lección: cambiar la foto por una de los voluntarios trabajando, o pedir permiso." },
                  { texto: "La dejo como está, porque así la gente siente lástima y ayuda mucho más.", explica: "A las personas se las muestra con respeto, nunca para dar lástima." },
                  { texto: "La pongo más grande en la publicación, para que se vea bien su necesidad.", explica: "Él no dio permiso, y la foto podría avergonzarlo: se muestra a las personas con respeto." },
                ],
                apoyo: "Paso 4, cambiar la foto por una de los voluntarios trabajando, o pedirle permiso a la familia",
                explica: "Sin permiso, y con una foto que podría avergonzarlo, se cambia la foto o se pide permiso: la dignidad muestra a las personas con respeto.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo recomiendas a la tienda que regaló los abrigos?",
                opciones: [
                  { texto: "Digo con claridad que la tienda regaló los abrigos.", bien: true, explica: "Si alguien recibe un regalo por recomendar algo, se dice con claridad, como pide la FTC." },
                  { texto: "La recomiendo como si fuera mi opinión, sin decir lo del regalo.", explica: "La transparencia pide decir cuándo hay un pago o un regalo por recomendar algo." },
                  { texto: "No digo nada del regalo, porque eso no le importa a nadie.", explica: "En los Estados Unidos, la FTC pide que esa relación se diga con claridad." },
                ],
                apoyo: "La transparencia: si alguien recibe un pago o un regalo por recomendar algo, se dice; en los Estados Unidos, la Comisión Federal de Comercio (FTC) pide que esa relación se diga con claridad",
                explica: "La transparencia pide decir el regalo con claridad: así lo pide la FTC en los Estados Unidos.",
              },
              {
                tipo: "explica",
                apoyo: "Un número inflado es un peso falso",
                clave: {
                  id: "pr-comunicaciones-5-1-a6-2",
                  tipo: "corta",
                  pregunta: "Tu compañero dice que el título de los cientos de familias no es grave, porque mueve a la gente a ayudar. ¿Qué le respondes?",
                  ideas: [
                    { id: "verdad", peso: 50, texto: "Que lo que se publica pasó, y como pasó: se repartieron cuarenta abrigos, no cientos.", formas: ["como paso", "lo que paso", "no es verdad", "es mentira", "es falso", "cuarenta", "40", "no fueron cientos", "no cientos", "numero (verdadero|real|correcto|exacto)", "decir la verdad"] },
                    { id: "peso", peso: 50, texto: "Que un número inflado es un peso falso, y el peso falso es abominación a Dios: engaña a los que lo miran.", formas: ["peso falso", "pesa cabal", "abominacion", "inflad*", "engan*"] },
                  ],
                  modelo: "Le respondo que lo que se publica pasó, y como pasó: se repartieron cuarenta abrigos, no cientos. Un número inflado es un peso falso, y el peso falso es abominación a Dios, porque engaña a los que lo miran.",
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
            apoyo: "Pablo dijo: «renunciamos a lo oculto y vergonzoso, no andando con astucia, ni adulterando la palabra de Dios, sino por la manifestación de la verdad»",
            ref: "2 Corintios 4:2",
            clave: {
              id: "pr-comunicaciones-5-1-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el comunicador cristiano no engaña ni manipula? Usa 2 Corintios 4:2.",
              ideas: [
                { id: "renuncia", peso: 50, negativa: true, texto: "Pablo renunció a lo oculto y vergonzoso: no anduvo con astucia ni adulteró la palabra de Dios, sino que habló por la manifestación de la verdad.", formas: ["renunci*", "lo oculto", "vergonzoso", "(no|ni|sin|nunca) astucia", "(no|ni|sin|nunca) adulter*", "manifestacion de la verdad"] },
                { id: "verdad", peso: 50, negativa: true, texto: "El que comunica en nombre de Cristo anuncia al que es la verdad, y no puede usar el engaño.", formas: ["al que es la verdad", "(cristo|jesus|dios) es la verdad", "no (puede|debe|podemos|debemos) (usar|enganar|mentir)", "sin engan*", "no engan*", "verdad con engan*"] },
              ],
              modelo: "Porque Pablo renunció a lo oculto y vergonzoso: no anduvo con astucia ni adulteró la palabra de Dios, sino que habló por la manifestación de la verdad. El que comunica en nombre de Cristo anuncia al que es la verdad, y no puede usar el engaño.",
            },
          },
          {
            apoyo: "Pero el que comunica en nombre de Cristo no puede usar el engaño para anunciar al que es la verdad",
            ref: "Proverbios 11:1",
            clave: {
              id: "pr-comunicaciones-5-1-a7-2",
              tipo: "corta",
              pregunta: "Un compañero dice que exagerar un poco un título no es grave si atrae gente a la iglesia. ¿Qué le respondes con lo que enseña la lección?",
              ideas: [
                { id: "verdad", peso: 50, negativa: true, texto: "El que comunica en nombre de Cristo no puede usar el engaño para anunciar al que es la verdad.", formas: ["al que es la verdad", "(cristo|jesus|dios) es la verdad", "no (puede|debe|podemos|debemos) (usar|enganar|mentir|exagerar)", "sin engan*", "no engan*", "verdad con engan*", "no exager*"] },
                { id: "peso", peso: 50, texto: "Un número inflado es un peso falso, y el peso falso es abominación a Dios.", formas: ["peso falso", "pesa cabal", "abominacion", "inflad*"] },
              ],
              modelo: "Le respondo que el que comunica en nombre de Cristo no puede usar el engaño para anunciar al que es la verdad. Un número inflado es un peso falso, y el peso falso es abominación a Dios.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La privacidad y la dignidad de las personas
    "comunicaciones-5-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Proverbios 11:13, ¿qué hace con el secreto el de espíritu fiel?", reverso: "Lo guarda todo; el que anda en chismes lo descubre.", apoyo: "Mas el de espíritu fiel lo guarda todo" },
              { frente: "Antes de publicar algo de alguien, ¿qué se pregunta uno?", reverso: "Si quisiera que lo publicaran de uno.", apoyo: "Antes de publicar algo de alguien, uno se pregunta si quisiera que lo publicaran de uno" },
              { frente: "Según Proverbios 22:1, ¿qué vale más que las muchas riquezas?", reverso: "El buen nombre: por eso, cuidar los datos es cuidar el buen nombre de las personas.", apoyo: "Cuidar los datos es cuidar el buen nombre de las personas" },
              { frente: "¿Qué es la información que la iglesia sabe de su gente?", reverso: "Es confianza que se nos da.", apoyo: "Esa información es confianza que se nos da" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué guarda el que sirve en las comunicaciones?", reverso: "Lo que le confían.", apoyo: "El que sirve en las comunicaciones guarda lo que le confían" },
              { frente: "¿Qué manda Jesús en Mateo 7:12?", reverso: "Tratar a los demás como queremos que nos traten.", apoyo: "Jesús manda tratar a los demás como queremos que nos traten" },
              { frente: "¿Qué puede hacer en internet una sola publicación descuidada?", reverso: "Exponer a una persona para siempre.", apoyo: "En internet, una sola publicación descuidada puede exponer a una persona para siempre" },
              { frente: "¿En qué nunca se convierte una petición de oración?", reverso: "En un chisme disfrazado de oración, ni en una historia para las redes sin permiso.", apoyo: "Una petición de oración nunca se convierte en un chisme disfrazado de oración" },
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
            consigna: "Completa por qué la iglesia guarda la información de las personas.",
            texto: "El de espíritu [[fiel]] guarda el [[secreto]], y Jesús manda tratar a los demás como queremos que nos traten. Cuidar los datos es cuidar el buen [[nombre]] de las personas.",
            distractores: ["chismoso", "dinero", "precio"],
            errores: {
              chismoso: "El que anda en chismes descubre el secreto; el de espíritu fiel lo guarda todo.",
              dinero: "Lo que guarda el de espíritu fiel es el secreto que le confían.",
              precio: "Cuidar los datos es cuidar el buen nombre de las personas, que vale más que las riquezas.",
            },
            apoyo: "El de espíritu fiel guarda el secreto, Jesús manda tratar a los demás como queremos que nos traten, y el buen nombre vale más que las riquezas",
            ref: "Proverbios 11:13",
            explica: "El de espíritu fiel guarda el secreto, Jesús manda tratar a los demás como queremos que nos traten, y cuidar los datos es cuidar el buen nombre de las personas.",
          },
          {
            consigna: "Completa lo que hace con la información el que sirve en las comunicaciones.",
            texto: "El que anda en [[chismes]] descubre el secreto, pero el que sirve en las comunicaciones [[guarda]] lo que le [[confían]].",
            distractores: ["oraciones", "publica", "sobra"],
            errores: {
              oraciones: "Proverbios 11:13 dice que el que anda en chismes descubre el secreto.",
              publica: "El que sirve en las comunicaciones guarda lo que le confían; no lo publica.",
              sobra: "Lo que se guarda es lo que le confían: esa información es confianza que se nos da.",
            },
            apoyo: "El que sirve en las comunicaciones guarda lo que le confían",
            ref: "Proverbios 11:13",
            explica: "El que anda en chismes descubre el secreto, pero el de espíritu fiel lo guarda todo: el que sirve en las comunicaciones guarda lo que le confían.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada dato que la iglesia cuida con la manera de cuidarlo.",
            pares: [
              ["Los datos de contacto", "No se publican ni se comparten"],
              ["Las peticiones de oración", "Se pregunta si se pueden compartir, y con quién"],
              ["Las fotos y los videos", "Con permiso, y se quitan si alguien lo pide"],
              ["Los datos de los menores de 13 años", "La ley COPPA pide el permiso verificable de los padres"],
              ["Los registros", "Se guardan bajo llave o con contraseña"],
            ],
            apoyo: "Lo que la iglesia cuida",
            explica: "Los datos de contacto no se publican ni se comparten; las peticiones de oración se comparten solo con permiso; las fotos, con permiso, y se quitan si alguien lo pide; los datos de los niños, como pide la ley COPPA; y los registros, bajo llave o con contraseña.",
          },
          {
            consigna: "¿Qué dato se cuida en cada caso? Une cada decisión con el dato que protege.",
            pares: [
              ["Orar en privado porque la persona no dio permiso", "Las peticiones de oración"],
              ["Quitar una foto porque alguien lo pidió", "Las fotos y los videos"],
              ["No publicar la dirección de un miembro", "Los datos de contacto"],
              ["Que la lista de consejería solo la vea quien la necesita", "Los registros"],
              ["Que un sitio para niños pida el permiso verificable de los padres", "Los datos de los niños"],
            ],
            apoyo: "Reconocer los datos que la iglesia cuida: los de contacto, las peticiones de oración, las fotos, los datos de los niños y los registros",
            explica: "Sin permiso, una petición se ora en privado; una foto se quita si alguien lo pide; las direcciones de los miembros no se publican; los registros solo los ve quien los necesita; y la ley COPPA pide el permiso verificable de los padres para los datos de los niños.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre los datos que cuida la iglesia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los teléfonos, los correos y las direcciones de los miembros no se publican ni se comparten.", verdad: true, explica: "Así se cuidan los datos de contacto.", apoyo: "Los datos de contacto: los teléfonos, los correos y las direcciones de los miembros no se publican ni se comparten" },
              { texto: "Una petición de oración se puede compartir con toda la iglesia sin preguntarle a la persona.", verdad: false, explica: "Se pregunta si se puede compartir, y con quién; sin permiso, se ora en privado.", apoyo: "Las peticiones de oración: se pregunta si se pueden compartir, y con quién; sin permiso, se ora en privado" },
              { texto: "La mayoría de las redes piden al menos 13 años.", verdad: true, explica: "La ley COPPA pide el permiso verificable de los padres antes de que un sitio dirigido a menores de 13 años recoja sus datos, y la mayoría de las redes piden al menos 13 años.", apoyo: "la mayoría de las redes piden al menos 13 años" },
            ],
          },
          {
            consigna: "Sobre los registros y las fotos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Las listas de miembros, de ofrendas y de consejería las puede ver cualquier voluntario.", verdad: false, explica: "Se guardan bajo llave o con contraseña, y solo los ve quien los necesita.", apoyo: "Los registros: las listas de miembros, de ofrendas y de consejería se guardan bajo llave o con contraseña, y solo los ve quien los necesita" },
              { texto: "La foto de un niño se publica con el permiso escrito de sus padres y sin su nombre junto a la foto.", verdad: true, explica: "Así se cuidan las fotos de los niños.", apoyo: "los de los niños, con el permiso escrito de sus padres y sin sus nombres junto a la foto" },
              { texto: "Una foto ya publicada no se quita, aunque la persona lo pida.", verdad: false, explica: "Las fotos y los videos se publican con permiso, y se quitan si alguien lo pide.", apoyo: "y se quitan si alguien lo pide" },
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
            apoyo: "Ejemplo resuelto: el formulario de peticiones de oración",
            situacion: "Administras la página de internet de tu iglesia, y el pastor te pide armar un formulario para recibir peticiones de oración.",
            escenas: [
              {
                id: "e1",
                narra: "Empiezas por decidir qué datos va a pedir el formulario.",
                pregunta: "¿Qué datos pides?",
                opciones: [
                  { texto: "El nombre, la petición y, si la persona quiere, cómo contactarla.", valor: 2, explica: "Se pide solo lo necesario: el nombre, la petición y, si la persona quiere, cómo contactarla.", siguiente: "e2" },
                  { texto: "El nombre, la petición, la dirección, la fecha de nacimiento y el trabajo.", valor: 0, explica: "Cuidar la privacidad es pedir solo los datos que hacen falta.", siguiente: "e1b" },
                  { texto: "El nombre, la petición y un teléfono que todos deben dejar.", valor: 1, explica: "Va bien, pero cómo contactarla se pide solo si la persona quiere.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Un hermano del equipo te dice que tantos datos pueden asustar a la gente, y que no hacen falta.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Dejas solo el nombre, la petición y un contacto si la persona quiere.", valor: 2, explica: "Así el formulario pide solo lo necesario." },
                  { texto: "Los dejas todos, porque así la iglesia conoce mucho mejor a cada persona.", valor: 0, explica: "Cuidar la privacidad es pedir solo los datos que hacen falta." },
                ],
              },
              {
                id: "e2",
                narra: "Ahora piensas qué pasará con cada petición que llegue.",
                pregunta: "¿Cómo preguntas si se puede compartir?",
                opciones: [
                  { texto: "Con una casilla para el grupo de oración y otra para la iglesia.", valor: 2, explica: "Así se pregunta si la petición se puede compartir, y con quién." },
                  { texto: "No preguntas nada: todas las peticiones se leen en el culto del domingo.", valor: 0, explica: "Las peticiones se comparten solo con permiso; sin permiso, se ora en privado." },
                  { texto: "Con una sola casilla: compartirla con todos, o con nadie.", valor: 1, explica: "Se pregunta si se puede compartir y también con quién: por eso van dos casillas." },
                ],
              },
              {
                id: "e3",
                narra: "Falta decidir dónde se guardan las peticiones que lleguen.",
                pregunta: "¿Dónde las guardas?",
                opciones: [
                  { texto: "En una cuenta con contraseña fuerte y verificación en dos pasos.", valor: 2, explica: "Se guardan en una cuenta con una contraseña fuerte y la verificación en dos pasos, y no más tiempo del necesario." },
                  { texto: "En una hoja abierta, que puede ver cualquiera del equipo de la iglesia.", valor: 0, explica: "Lo que se guarda va con contraseña, y solo lo ve quien lo necesita." },
                  { texto: "Con contraseña, pero sin borrarlas nunca, por si hacen falta.", valor: 1, explica: "Están bien guardadas, pero las peticiones no se guardan más tiempo del necesario." },
                ],
              },
            ],
          },
          {
            apoyo: "Armar un formulario de peticiones de oración que cuide la privacidad",
            situacion: "Eres el encargado de la página de internet de tu iglesia. El formulario de peticiones de oración ya funciona, y te toca revisarlo.",
            escenas: [
              {
                id: "e1",
                narra: "Ves que el formulario no dice quién va a leer las peticiones.",
                pregunta: "¿Qué agregas?",
                opciones: [
                  { texto: "Que las leen el pastor y el equipo de intercesión.", valor: 2, explica: "El formulario dice quién va a leer la petición: el pastor y el equipo de intercesión.", siguiente: "e2" },
                  { texto: "Nada: la gente no necesita saber quién las va a leer.", valor: 0, explica: "Se dice quién la va a leer, y la nota de privacidad dice quién lo ve.", siguiente: "e1b" },
                  { texto: "Que las puede leer cualquiera que sirva en la iglesia.", valor: 0, explica: "Las leen el pastor y el equipo de intercesión, no cualquiera.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Una hermana te escribe: Como no sé quién va a leer lo que pongo, no me animo a pedir oración.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Agregas que las leen el pastor y el equipo de intercesión.", valor: 2, explica: "Decir quién la va a leer es uno de los pasos del formulario que cuida la privacidad." },
                  { texto: "Le dices que no se preocupe por eso, y dejas el formulario igual.", valor: 0, explica: "Esa información es confianza que se nos da: el formulario dice quién la va a leer." },
                ],
              },
              {
                id: "e2",
                narra: "Llega una petición escrita por un niño de once años, sin que sus padres lo sepan.",
                pregunta: "¿Qué cambias en el formulario?",
                opciones: [
                  { texto: "Que no se reciben peticiones de niños: la envían sus padres.", valor: 2, explica: "No se reciben peticiones de niños por su cuenta: si es por un menor, que la envíen sus padres." },
                  { texto: "Nada: los niños también pueden mandar solos sus peticiones por internet.", valor: 0, explica: "No se reciben peticiones de niños por su cuenta: si es por un menor, que la envíen sus padres." },
                  { texto: "Que los niños dejen también su correo, para responderles.", valor: 0, explica: "No se reciben peticiones de niños por su cuenta, y se pide solo lo necesario." },
                ],
              },
              {
                id: "e3",
                narra: "Por último, el formulario necesita su nota de privacidad.",
                pregunta: "¿Qué escribes en ella?",
                opciones: [
                  { texto: "Qué se pide, para qué, quién lo ve y cómo pedir que se borre.", valor: 2, explica: "Así es la nota corta de privacidad: qué se pide, para qué, quién lo ve y cómo pedir que se borre." },
                  { texto: "Que la iglesia puede usar las peticiones como mejor le parezca.", valor: 0, explica: "Una petición nunca se convierte en una historia para las redes sin el permiso de la persona." },
                  { texto: "Solo para qué se piden los datos, sin dar ningún otro detalle.", valor: 1, explica: "Va bien, pero la nota dice también qué se pide, quién lo ve y cómo pedir que se borre." },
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
            apoyo: "El de espíritu fiel guarda el secreto, Jesús manda tratar a los demás como queremos que nos traten",
            ref: "Mateo 7:12",
            clave: {
              id: "pr-comunicaciones-5-2-a6-1",
              tipo: "corta",
              pregunta: "¿Por qué la iglesia guarda la información de las personas? Usa Proverbios 11:13 y Mateo 7:12.",
              ideas: [
                { id: "fiel", peso: 50, texto: "El que anda en chismes descubre el secreto, pero el de espíritu fiel lo guarda todo.", formas: ["espiritu fiel", "fiel", "guard* (el|los|lo|su|sus) secreto*", "chism*", "descubr* el secreto", "lo guarda todo"] },
                { id: "trato", peso: 50, texto: "Jesús manda tratar a los demás como queremos que nos traten: antes de publicar algo de alguien, uno se pregunta si quisiera que lo publicaran de uno.", formas: ["como (queremos|quisieramos|quiero|quisiera) que nos (traten|trate|tratan)", "trat* a los demas", "lo que (queremos|quisieramos|quiero|quisiera) que", "(quisiera|quisieramos|querria|quisieras) que (lo|me|nos|te) (publicaran|publiquen|hicieran|hagan)", "haced vosotros", "hagan con (nosotros|vosotros|uno)", "trat* a (otros|demas)", "(gustaria|gusta) que (nos|me) (traten|trate|hagan|hicieran)"] },
              ],
              modelo: "Porque el que anda en chismes descubre el secreto, pero el de espíritu fiel lo guarda todo. Y Jesús manda tratar a los demás como queremos que nos traten: antes de publicar algo de alguien, me pregunto si quisiera que lo publicaran de mí.",
            },
          },
          {
            apoyo: "Una petición de oración nunca se convierte en un chisme disfrazado de oración, ni en una historia para las redes sin el permiso de la persona",
            ref: "Proverbios 11:13",
            clave: {
              id: "pr-comunicaciones-5-2-a6-2",
              tipo: "corta",
              pregunta: "Un voluntario quiere publicar en las redes el problema de un hermano para que todos oren. ¿Qué le dices, con lo que enseña la lección?",
              ideas: [
                { id: "permiso", peso: 50, negativa: true, texto: "Que sin el permiso de la persona no se publica: se le pregunta, y sin permiso se ora en privado.", formas: ["permiso", "pregunt* (si|antes|primero|hermano|persona)", "en privado"] },
                { id: "razon", peso: 50, texto: "Que el de espíritu fiel guarda lo que le confían, y Jesús manda tratar a los demás como queremos que nos traten.", formas: ["espiritu fiel", "fiel", "guard* lo que", "lo que (le|nos|te|me) confi*", "chism*", "buen nombre", "como (queremos|quisieramos|quiero|quisiera|quisieras) que nos (traten|trate)", "(quisiera|quisieras|quisieramos|querria) que (lo|te|me|nos) (publicaran|publiquen|hicieran|hagan)"] },
              ],
              errores: [
                { id: "sin-permiso", texto: "Sin el permiso de la persona, no se publica: se ora en privado.", formas: ["no (hace|hacen) falta permiso", "no (necesita|necesitas|necesitamos) permiso", "public* sin (preguntar|pedir|permiso)"], anula: "permiso" },
              ],
              modelo: "Le digo que sin el permiso del hermano no se publica: primero se le pregunta, y si no quiere, se ora en privado. El de espíritu fiel guarda lo que le confían, y una petición nunca se vuelve un chisme disfrazado de oración.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Cuentas y contraseñas seguras
    "comunicaciones-5-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué dos cosas hizo el pueblo de Nehemías cuando amenazaban el muro?", reverso: "Oró a Dios y también puso guarda de día y de noche.", apoyo: "El pueblo de Nehemías oró y también puso guarda de día y de noche" },
              { frente: "¿Es falta de fe cuidar las cuentas de la iglesia?", reverso: "No: es ser fieles con lo que Dios nos confió.", apoyo: "Cuidar las cuentas no es falta de fe: es ser fieles con lo que Dios nos confió" },
              { frente: "¿Qué puede hacer alguien que roba la cuenta de la iglesia?", reverso: "Publicar en su nombre, engañar a sus seguidores o borrar años de trabajo.", apoyo: "Si alguien roba la cuenta de la iglesia, puede publicar en su nombre, engañar a sus seguidores o borrar años de trabajo" },
              { frente: "Según Lucas 16:10, ¿qué es también una contraseña?", reverso: "Una mayordomía: el que es fiel en lo muy poco, también en lo más es fiel.", apoyo: "Una contraseña también es una mayordomía" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Proverbios 27:12, ¿qué hace el avisado?", reverso: "Ve el mal y se esconde; los simples pasan y llevan el daño.", apoyo: "el avisado ve el mal y se esconde" },
              { frente: "¿Qué es la CISA?", reverso: "La Agencia de Ciberseguridad y Seguridad de Infraestructura de los Estados Unidos.", apoyo: "La Agencia de Ciberseguridad y Seguridad de Infraestructura de los Estados Unidos (CISA)" },
              { frente: "¿Para quiénes son los pasos que recomienda la CISA?", reverso: "Para todos: son cuatro pasos para estar seguros en línea.", apoyo: "recomienda cuatro pasos para todos" },
              { frente: "¿Qué frase de esta lección es para la vida?", reverso: "Oro y también pongo guarda.", apoyo: "Oro y también pongo guarda" },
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
            consigna: "Según Nehemías 4:9, ¿qué dos cosas hizo el pueblo cuando amenazaban el muro? Toca las palabras que lo dicen.",
            texto: "[[oramos a nuestro Dios]], y por causa de ellos [[pusimos guarda]] contra ellos de día y de noche",
            apoyo: "Cuando los enemigos amenazaban el muro, el pueblo hizo dos cosas",
            ref: "Nehemías 4:9",
            explica: "El pueblo oró a su Dios y también puso guarda de día y de noche. Así la iglesia ora y también protege sus cuentas.",
          },
          {
            consigna: "Según Proverbios 27:12, ¿qué hace el avisado cuando ve el mal? Toca las palabras que lo dicen.",
            texto: "El avisado ve el mal y [[se esconde]]; Mas los simples pasan y llevan el daño",
            apoyo: "el avisado ve el mal y se esconde",
            ref: "Proverbios 27:12",
            explica: "El avisado ve el mal y se esconde, y los simples pasan y llevan el daño. Por eso la iglesia ora y también pone guarda en sus cuentas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una contraseña fuerte, como la pide la CISA, o no lo es? Lleva cada frase a su grupo.",
            grupos: ["Fuerte, como pide la CISA", "No es una contraseña fuerte"],
            frases: [
              { texto: "Una frase de cinco palabras sin relación entre sí", grupo: 0 },
              { texto: "Dieciséis caracteres o más, elegidos al azar", grupo: 0 },
              { texto: "Una contraseña distinta para cada cuenta de la iglesia", grupo: 0 },
              { texto: "Una contraseña de solo ocho caracteres", grupo: 1, explica: "Las contraseñas fuertes son largas, de al menos 16 caracteres." },
              { texto: "La misma contraseña larga para todas las cuentas", grupo: 1, explica: "Aunque sea larga, la CISA pide una distinta para cada cuenta." },
              { texto: "Una frase de solo dos palabras", grupo: 1, explica: "La frase que pide la CISA es de 4 a 7 palabras sin relación." },
            ],
            apoyo: "Usar contraseñas fuertes: largas, de al menos 16 caracteres; al azar, o una frase de 4 a 7 palabras sin relación; y una distinta para cada cuenta",
            explica: "La CISA pide contraseñas largas, de al menos 16 caracteres; al azar, o una frase de 4 a 7 palabras sin relación; y una distinta para cada cuenta.",
          },
          {
            consigna: "¿La cuenta queda segura o insegura? Lleva cada frase a su grupo.",
            grupos: ["Así la cuenta queda segura", "Así la cuenta queda insegura"],
            frases: [
              { texto: "Una contraseña larga y única, guardada en el administrador", grupo: 0 },
              { texto: "La verificación en dos pasos, con un código además de la contraseña", grupo: 0 },
              { texto: "Los programas y el teléfono, actualizados de forma automática", grupo: 0 },
              { texto: "Un administrador de contraseñas que las crea, las guarda y las llena", grupo: 0 },
              { texto: "Solo la contraseña, sin la verificación en dos pasos", grupo: 1 },
              { texto: "La misma contraseña corta en todas las cuentas", grupo: 1 },
              { texto: "Un teléfono que nunca se actualiza", grupo: 1, explica: "La CISA pide actualizar los programas y los teléfonos, mejor de forma automática." },
              { texto: "Hacer clic en un enlace que pide el código de la cuenta", grupo: 1, explica: "Ante el phishing no se hace clic: se reporta y se borra." },
            ],
            apoyo: "Comparación: una cuenta segura y una insegura",
            explica: "Una cuenta segura tiene una contraseña larga y única en el administrador, la verificación en dos pasos y los programas al día. Es insegura con solo la contraseña, con la misma contraseña corta en todo, sin actualizar o cayendo en el phishing.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un hermano del equipo de redes te dice: Me llegó un mensaje urgente que dice que la cuenta de la iglesia se cierra hoy si no mando el código que me llegó.",
            pregunta: "¿Qué le dices?",
            opciones: [
              { texto: "Que no haga clic ni mande el código: que lo reporte y lo borre.", bien: true, explica: "Es phishing: se desconfía de la prisa y de los pedidos de códigos; no se hace clic, se reporta y se borra." },
              { texto: "Que mande el código rápido, para que no cierren la cuenta.", explica: "Pedir un código con prisa es una señal de phishing, los mensajes que engañan para robar datos." },
              { texto: "Que responda primero preguntando quién es, y después decida qué hacer.", explica: "Ante el phishing no se responde: no se hace clic, se reporta y se borra." },
              { texto: "Que mande solo la mitad del código, por si acaso es falso.", explica: "Los códigos no se mandan: se desconfía de los pedidos de datos o de códigos." },
            ],
            apoyo: "Desconfiar de la prisa y de los pedidos de datos o de códigos; no hacer clic, reportarlo y borrarlo",
            explica: "Reconocer el phishing es desconfiar de la prisa y de los pedidos de datos o de códigos: no se hace clic, se reporta y se borra.",
          },
          {
            caso: "La secretaria de la iglesia te dice: La contraseña de la cuenta de la iglesia es la misma de mi correo personal, y la tengo anotada en un papel. ¿Está bien así?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que use una distinta para cada cuenta, guardada en un administrador.", bien: true, explica: "La CISA pide una contraseña distinta para cada cuenta, y un administrador de contraseñas para recordar una sola." },
              { texto: "Que está bien así, porque de esa forma no se le olvida ninguna de las dos.", explica: "La CISA pide una contraseña distinta para cada cuenta." },
              { texto: "Que le agregue un número al final, y la siga usando en las dos.", explica: "Sigue siendo la misma en dos cuentas: la CISA pide una distinta para cada cuenta." },
              { texto: "Que la cambie por una corta y fácil, para no tener que anotarla en papel.", explica: "Las contraseñas fuertes son largas, de al menos 16 caracteres." },
            ],
            apoyo: "un administrador de contraseñas, que las crea, las guarda y las llena, para recordar una sola",
            explica: "La CISA pide una contraseña distinta para cada cuenta, y un administrador de contraseñas, que las crea, las guarda y las llena, para recordar una sola.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Un voluntario que manejaba las redes se muda y deja el equipo. Ordena lo que hace la iglesia, como en la lección, del primer paso al último.",
            pasos: [
              "Agradecerle su servicio y explicarle con amor que se le quitará el acceso",
              "Quitar su acceso en cada red y en la página, ese mismo día",
              "Cambiar las contraseñas que conocía por otras largas y nuevas",
              "Revisar quiénes son administradores, y que queden al menos dos",
              "Pasar la verificación en dos pasos a un teléfono de la iglesia",
              "Anotar el cambio en la lista de accesos",
            ],
            apoyo: "Ejemplo resuelto: cuando un voluntario deja el equipo de redes",
            explica: "Primero se le agradece y se le explica con amor; ese mismo día se quita su acceso; después se cambian las contraseñas, se revisa que queden al menos dos administradores, se pasa la verificación en dos pasos a la iglesia y se anota en la lista de accesos.",
          },
          {
            consigna: "La hermana que manejaba la página de la iglesia deja el equipo para cuidar a su madre. Ordena lo que haces, como enseña la lección, del primer paso al último.",
            pasos: [
              "Darle las gracias y explicarle que, como a todos, se le quita el acceso",
              "Ese mismo día, quitarle el acceso a la página y a cada red",
              "Cambiar por otras nuevas las contraseñas que ella conocía",
              "Comprobar que queden al menos dos administradores",
              "Revisar que el código de la verificación ya no llegue a su teléfono",
              "Anotarlo en la lista de accesos, que se revisa cada pocos meses",
            ],
            apoyo: "Cuando alguien deja el equipo, se le quita el acceso ese mismo día y se cambian las contraseñas que conocía",
            explica: "Se le agradece con amor, se le quita el acceso ese mismo día y se cambian las contraseñas que conocía; después se revisan los administradores y la verificación en dos pasos, y se anota en la lista de accesos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ordenar las cuentas de la iglesia y quitar el acceso a quien deja el equipo",
            titulo: "Las cuentas de la iglesia, en desorden",
            relato: [
              "El pastor te nombró coordinador de las redes de la iglesia. Al revisar las cuentas, descubres varias cosas.",
              "La página de la iglesia en una red se abrió con el correo personal de un joven que ya no asiste, y solo él era administrador.",
              "Las contraseñas se mandan por mensaje al grupo del equipo, y nadie sabe dónde están los códigos de respaldo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué correo deben quedar las cuentas?",
                opciones: [
                  { texto: "Con un correo de la iglesia, porque las cuentas son de la iglesia.", bien: true, explica: "Las cuentas son de la iglesia: se abren con un correo de la iglesia, no con el de un voluntario." },
                  { texto: "Con tu correo personal, ya que ahora tú eres el nuevo coordinador del equipo.", explica: "Las cuentas no se abren con el correo de un voluntario, tampoco con el del coordinador." },
                  { texto: "Con el correo del joven, porque fue él quien abrió las cuentas al principio.", explica: "Las cuentas son de la iglesia, no de quien las abrió." },
                ],
                apoyo: "Las cuentas son de la iglesia: se abren con un correo de la iglesia, no con el de un voluntario",
                explica: "Las cuentas son de la iglesia, y por eso usan un correo de la iglesia.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cuántos administradores debe tener cada cuenta?",
                opciones: [
                  { texto: "Al menos dos de confianza, aprobados por el pastor.", bien: true, explica: "Siempre hay al menos dos administradores de confianza, aprobados por el pastor." },
                  { texto: "Uno solo, para que nadie más pueda cambiar nada.", explica: "Con un solo administrador pasa lo del joven que se fue y se llevó la contraseña." },
                  { texto: "Todos los del equipo, para que cualquiera pueda entrar.", explica: "Los administradores son al menos dos de confianza, aprobados por el pastor." },
                ],
                apoyo: "Siempre hay al menos dos administradores de confianza, aprobados por el pastor",
                explica: "Con al menos dos administradores de confianza, la cuenta no depende de una sola persona.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo compartes las contraseñas con el equipo?",
                opciones: [
                  { texto: "Con el administrador de contraseñas, o cada uno con su acceso.", bien: true, explica: "Las contraseñas no se mandan por mensaje: se comparten con el administrador de contraseñas, o cada uno recibe su propio acceso." },
                  { texto: "Por mensaje en el grupo del equipo, como siempre, para que todos las tengan.", explica: "Las contraseñas no se mandan por mensaje." },
                  { texto: "Las escribes en un papel pegado en la computadora del templo.", explica: "Se comparten con el administrador de contraseñas, o cada uno recibe su propio acceso." },
                ],
                apoyo: "Las contraseñas no se mandan por mensaje: se comparten con el administrador de contraseñas, o cada uno recibe su propio acceso",
                explica: "Las contraseñas se comparten con el administrador de contraseñas, o cada uno recibe su propio acceso.",
              },
              {
                tipo: "explica",
                apoyo: "Los códigos de respaldo de la verificación en dos pasos se guardan en un lugar seguro",
                clave: {
                  id: "pr-comunicaciones-5-3-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué harás con los códigos de respaldo, y con el acceso de los que dejen el equipo?",
                  ideas: [
                    { id: "respaldo", peso: 50, texto: "Los códigos de respaldo de la verificación en dos pasos se guardan en un lugar seguro.", formas: ["lugar seguro", "sitio seguro", "guard* (los|esos|estos|sus) codigos", "codigos (guardados|seguros)", "bajo llave"] },
                    { id: "acceso", peso: 50, texto: "Al que deja el equipo se le quita el acceso ese mismo día, y se cambian las contraseñas que conocía.", formas: ["mismo dia", "ese dia", "(quit*|retir*|sac*|elimin*|borr*) (el|su|los|sus) acceso*", "cambi* (las|sus) contrasenas", "contrasenas que conocia", "contrasenas nuevas", "nuevas contrasenas"] },
                  ],
                  modelo: "Guardaré los códigos de respaldo en un lugar seguro. Y cuando alguien deje el equipo, le quitaré el acceso ese mismo día y cambiaré las contraseñas que conocía.",
                },
              },
            ],
          },
          {
            apoyo: "Las cuentas son de la iglesia, tienen al menos dos administradores, las contraseñas no se mandan por mensaje y el acceso se quita el mismo día en que alguien deja el equipo",
            titulo: "El equipo de redes crece",
            relato: [
              "Llegaron tres voluntarios nuevos al equipo de redes, y el pastor te pide que les des acceso a las cuentas de la iglesia.",
              "Un voluntario propone abrir una cuenta nueva para los jóvenes con su propio correo, y otro te pide que le mandes la contraseña por mensaje.",
              "Además, uno de los voluntarios de antes acaba de dejar el equipo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué correo se abre la cuenta nueva de los jóvenes?",
                opciones: [
                  { texto: "Con un correo de la iglesia, no con el de un voluntario.", bien: true, explica: "Las cuentas son de la iglesia: se abren con un correo de la iglesia." },
                  { texto: "Con el correo del voluntario, que ya lo tiene abierto y le es cómodo.", explica: "Las cuentas no se abren con el correo de un voluntario." },
                  { texto: "Con un correo nuevo, que solo conozca ese voluntario.", explica: "Las cuentas son de la iglesia, y tienen al menos dos administradores." },
                ],
                apoyo: "Las cuentas son de la iglesia: se abren con un correo de la iglesia, no con el de un voluntario",
                explica: "Toda cuenta de la iglesia, también la de los jóvenes, se abre con un correo de la iglesia.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo les das el acceso a los voluntarios nuevos?",
                opciones: [
                  { texto: "Cada uno recibe su propio acceso, o se usa el administrador.", bien: true, explica: "Cada uno recibe su propio acceso, o las contraseñas se comparten con el administrador de contraseñas." },
                  { texto: "Les mando la contraseña por mensaje, porque así es mucho más rápido.", explica: "Las contraseñas no se mandan por mensaje." },
                  { texto: "Les doy a todos la misma contraseña, anotada en una hoja.", explica: "Se comparten con el administrador de contraseñas, o cada uno recibe su propio acceso." },
                ],
                apoyo: "Las contraseñas no se mandan por mensaje: se comparten con el administrador de contraseñas, o cada uno recibe su propio acceso",
                explica: "Las contraseñas no se mandan por mensaje: cada uno recibe su propio acceso, o se comparten con el administrador.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con el voluntario que dejó el equipo?",
                opciones: [
                  { texto: "Le quito el acceso ese mismo día y cambio las contraseñas.", bien: true, explica: "Cuando alguien deja el equipo, se le quita el acceso ese mismo día y se cambian las contraseñas que conocía." },
                  { texto: "Le dejo el acceso unos meses, por si quiere volver al equipo.", explica: "El acceso se quita ese mismo día." },
                  { texto: "Le quito el acceso cuando tenga tiempo, sin ningún apuro.", explica: "El acceso se quita el mismo día en que alguien deja el equipo." },
                ],
                apoyo: "Cuando alguien deja el equipo, se le quita el acceso ese mismo día y se cambian las contraseñas que conocía",
                explica: "El acceso se quita el mismo día, y se cambian las contraseñas que conocía.",
              },
              {
                tipo: "explica",
                apoyo: "Siempre hay al menos dos administradores de confianza, aprobados por el pastor",
                clave: {
                  id: "pr-comunicaciones-5-3-a6-2",
                  tipo: "corta",
                  pregunta: "¿Cómo dejas los administradores de cada cuenta, y a dónde debe llegar la verificación en dos pasos?",
                  ideas: [
                    { id: "dos", peso: 50, texto: "Siempre hay al menos dos administradores de confianza, aprobados por el pastor.", formas: ["al menos dos", "dos administradores", "minimo dos", "(dos|2) de confianza", "aprobad* por el pastor"] },
                    { id: "iglesia", peso: 50, texto: "La verificación en dos pasos llega a un teléfono o un correo de la iglesia, y sus códigos de respaldo se guardan en un lugar seguro.", formas: ["(telefono|correo|numero|celular|email) de la iglesia", "lugar seguro"] },
                  ],
                  modelo: "Dejo al menos dos administradores de confianza, aprobados por el pastor. Y paso la verificación en dos pasos a un teléfono o un correo de la iglesia, con los códigos de respaldo en un lugar seguro.",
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
            apoyo: "La CISA recomienda cuatro pasos: contraseñas fuertes, largas, al azar y únicas; la verificación en dos pasos y un administrador de contraseñas",
            clave: {
              id: "pr-comunicaciones-5-3-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo debe ser una contraseña fuerte según la CISA, y qué dos herramientas ayudan a cuidar las cuentas?",
              ideas: [
                { id: "larga", peso: 40, texto: "Larga, de al menos 16 caracteres: al azar, o una frase de 4 a 7 palabras sin relación.", formas: ["16", "dieciseis", "larg*", "al azar", "palabras sin relacion", "frase de (4|cuatro)", "(4|cuatro) a (7|siete) palabras"] },
                { id: "distinta", peso: 20, texto: "Una distinta para cada cuenta.", formas: ["distint*", "diferente*", "unica*", "para cada cuenta", "en cada cuenta", "por cuenta"] },
                { id: "herramientas", peso: 40, texto: "La verificación en dos pasos, que pide un código además de la contraseña, y un administrador de contraseñas, que las crea, las guarda y las llena.", formas: ["verificacion en dos pasos", "dos pasos", "un codigo", "administrador de contrasenas", "administrador"] },
              ],
              modelo: "Una contraseña fuerte es larga, de al menos 16 caracteres, al azar o una frase de 4 a 7 palabras sin relación, y distinta para cada cuenta. Ayudan la verificación en dos pasos, que pide un código, y un administrador de contraseñas.",
            },
          },
          {
            apoyo: "reconocer y reportar el phishing; y actualizar los programas",
            clave: {
              id: "pr-comunicaciones-5-3-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que para cuidar las cuentas basta una buena contraseña. ¿Qué otros pasos de la CISA le explicas?",
              ideas: [
                { id: "verificacion", peso: 35, texto: "Usar la verificación en dos pasos y un administrador de contraseñas.", formas: ["verificacion en dos pasos", "dos pasos", "un codigo", "administrador de contrasenas"] },
                { id: "phishing", peso: 35, texto: "Reconocer y reportar el phishing, los mensajes que engañan para robar datos.", formas: ["phishing", "fishing", "mensajes que engan*", "robar datos", "report*", "no hacer clic"] },
                { id: "actualizar", peso: 30, texto: "Actualizar los programas y los teléfonos, mejor de forma automática.", formas: ["actualiz*", "forma automatica", "automatic*"] },
              ],
              modelo: "Le explico que la CISA también pide usar la verificación en dos pasos y un administrador de contraseñas, reconocer y reportar el phishing, que son mensajes que engañan para robar datos, y actualizar los programas y los teléfonos, mejor de forma automática.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Las estafas y el engaño en línea
    "comunicaciones-5-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Mateo 10:16, ¿en medio de quiénes nos envió Jesús?", reverso: "En medio de lobos, como a ovejas.", apoyo: "Jesús nos envió como ovejas en medio de lobos" },
              { frente: "¿Qué dos cosas nos pidió Jesús al enviarnos?", reverso: "Ser prudentes como serpientes y sencillos como palomas.", apoyo: "nos pidió ser prudentes como serpientes y sencillos como palomas" },
              { frente: "¿Por qué los estafadores se hacen pasar por el pastor?", reverso: "Porque saben que los hermanos confían en su pastor y quieren ayudar.", apoyo: "Los estafadores saben que los hermanos confían en su pastor y quieren ayudar" },
              { frente: "Según Proverbios 14:15, ¿qué hace el simple?", reverso: "Todo lo cree; el avisado mira bien sus pasos.", apoyo: "El simple todo lo cree; Mas el avisado mira bien sus pasos" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según 2 Corintios 11:14, ¿cómo se disfraza Satanás, y qué enseña eso?", reverso: "Como ángel de luz: el engaño muchas veces llega con cara de bondad.", apoyo: "El engaño muchas veces llega con cara de bondad" },
              { frente: "¿De dónde sacan los estafadores los nombres de los pastores?", reverso: "De las páginas de internet y de los boletines de las iglesias.", apoyo: "Sacan los nombres de las páginas de internet y de los boletines de las iglesias" },
              { frente: "¿Es todo mensaje lo que parece?", reverso: "No: el avisado mira bien sus pasos antes de creer.", apoyo: "No todo mensaje es lo que parece" },
              { frente: "¿Qué frase de esta lección es para la vida?", reverso: "Soy prudente y sencillo a la vez.", apoyo: "Soy prudente y sencillo a la vez" },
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
            consigna: "Une cada texto bíblico con lo que enseña para la vida en internet.",
            pares: [
              ["Mateo 10:16", "Prudentes como serpientes y sencillos como palomas"],
              ["Proverbios 14:15", "No todo mensaje es lo que parece"],
              ["2 Corintios 11:14", "El engaño muchas veces llega con cara de bondad"],
            ],
            apoyo: "Jesús nos envió como ovejas en medio de lobos y nos pidió ser prudentes como serpientes y sencillos como palomas; el simple todo lo cree, y el engaño se disfraza de luz",
            explica: "Jesús nos envió como ovejas en medio de lobos y nos pidió ser prudentes y sencillos; el simple todo lo cree, pero no todo mensaje es lo que parece; y como Satanás se disfraza como ángel de luz, el engaño llega muchas veces con cara de bondad.",
          },
          {
            consigna: "Une a cada uno con lo que dice de él la Biblia en esta lección.",
            pares: [
              ["El simple", "Todo lo cree"],
              ["El avisado", "Mira bien sus pasos"],
              ["Satanás", "Se disfraza como ángel de luz"],
              ["Los enviados de Jesús", "Van como ovejas en medio de lobos"],
            ],
            apoyo: "«El simple todo lo cree; Mas el avisado mira bien sus pasos». No todo mensaje es lo que parece",
            explica: "El simple todo lo cree, pero el avisado mira bien sus pasos; Satanás se disfraza como ángel de luz; y Jesús nos envía como ovejas en medio de lobos, prudentes como serpientes y sencillos como palomas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una señal de engaño o un pedido verdadero? Lleva cada frase a su grupo.",
            grupos: ["Señal de engaño", "Pedido verdadero"],
            frases: [
              { texto: "Un mensaje urgente que dice que algo grave pasará si no respondes", grupo: 0 },
              { texto: "Un enlace acortado que no conoces", grupo: 0 },
              { texto: "Un premio que pide pagar un cargo para recibirlo", grupo: 0 },
              { texto: "Un mensaje privado que pide los códigos de unas tarjetas", grupo: 0 },
              { texto: "El pastor anuncia una ofrenda en el culto, con su propósito", grupo: 1 },
              { texto: "Llamas al pastor al número de siempre y él te lo confirma", grupo: 1 },
              { texto: "La ofrenda se entrega a la iglesia", grupo: 1 },
            ],
            apoyo: "Las señales de un engaño son la prisa o la emoción, los pedidos de datos, de dinero o de códigos, los enlaces raros y las ofertas demasiado buenas",
            explica: "La prisa, los enlaces raros, lo demasiado bueno y los pedidos de códigos son señales de engaño. Un pedido verdadero se anuncia en el culto con su propósito, se confirma al número de siempre y la ofrenda se entrega a la iglesia.",
          },
          {
            consigna: "¿Qué señal de engaño muestra cada mensaje? Lleva cada frase a su grupo.",
            grupos: ["La prisa o la emoción", "Piden datos, dinero o códigos", "Enlaces raros"],
            frases: [
              { texto: "Hay que actuar ya, o la cuenta se cierra hoy", grupo: 0 },
              { texto: "Si no respondes en una hora, pasará algo grave", grupo: 0 },
              { texto: "Mándame la contraseña de tu correo", grupo: 1 },
              { texto: "Pásame los códigos de las tarjetas que compraste", grupo: 1 },
              { texto: "Dime el número de tu cuenta del banco", grupo: 1 },
              { texto: "Una dirección de internet con letras cambiadas", grupo: 2 },
              { texto: "Un enlace acortado que no conoces", grupo: 2 },
            ],
            apoyo: "Reconocer las señales de un engaño en línea y la estafa del pastor falso",
            explica: "Actuar ya o que algo grave pasará es la prisa o la emoción; pedir contraseñas, códigos o datos del banco es pedir datos o dinero; y las direcciones con letras cambiadas o los enlaces acortados que no conoces son enlaces raros.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo actúa el pastor falso del que alertó el Fiscal General de Texas.",
            texto: "Los estafadores se hacen pasar por [[pastores]], piden a los miembros comprar tarjetas de [[regalo]] para una causa y después piden los [[códigos]] por mensaje.",
            distractores: ["bomberos", "crédito", "recibos"],
            errores: {
              bomberos: "El Fiscal General de Texas alertó sobre estafadores que se hacen pasar por pastores o sacerdotes.",
              "crédito": "Piden comprar tarjetas de regalo para una causa.",
              recibos: "Después de que las compran, piden los códigos de las tarjetas por mensaje.",
            },
            apoyo: "El Fiscal General de Texas alertó sobre estafadores que se hacen pasar por pastores o sacerdotes",
            explica: "El Fiscal General de Texas alertó sobre estafadores que se hacen pasar por pastores o sacerdotes: piden comprar tarjetas de regalo para una causa y después piden los códigos por mensaje.",
          },
          {
            consigna: "Completa las señales que delatan al pastor falso.",
            texto: "El pastor falso escribe desde un número [[nuevo]], no quiere hablar por [[teléfono]], dice que no puede comprar las tarjetas él mismo y promete [[devolver]] el dinero.",
            distractores: ["conocido", "mensaje", "duplicar"],
            errores: {
              conocido: "El pastor falso viene de un número nuevo: por eso se llama al número de siempre.",
              mensaje: "El pastor falso escribe por mensaje y no quiere hablar por teléfono.",
              duplicar: "Dicen que no pueden comprarlas ellos mismos y prometen devolver el dinero.",
            },
            apoyo: "viene de un número nuevo y no quiere hablar por teléfono",
            explica: "La estafa viene de un número nuevo y no quiere hablar por teléfono; dicen que no pueden comprar las tarjetas ellos mismos y prometen devolver el dinero.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Ante el pastor falso que pide tarjetas de regalo, no se responde, se llama al número que ya se conoce, se bloquea, se reporta, y la iglesia avisa que el pastor nunca pide eso por mensaje",
            situacion: "Administras las redes y la página de tu iglesia. Un sábado, una hermana te reenvía un mensaje que le llegó de un número nuevo: soy el pastor, estoy en una reunión; compra tres tarjetas de regalo para una familia necesitada y mándame los códigos.",
            escenas: [
              {
                id: "e1",
                narra: "La hermana te pregunta si debe comprar las tarjetas.",
                pregunta: "¿Qué le dices primero?",
                opciones: [
                  { texto: "Que no responda, no haga clic en nada y no compre nada.", valor: 2, explica: "Es el primer paso ante el pastor falso: no responder, no hacer clic en nada y no comprar nada.", siguiente: "e2" },
                  { texto: "Que las compre rápido, porque es para una familia necesitada.", valor: 0, explica: "Un mensaje privado y urgente que pide tarjetas de regalo es una estafa.", siguiente: "e1b" },
                  { texto: "Que no compre nada y espere al domingo para contárselo al pastor.", valor: 1, explica: "No comprar está bien, pero el paso siguiente es llamar al pastor al número que ya se conoce, o al teléfono de la iglesia.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La hermana ya está en la tienda y te escribe: Me da pena decirle que no al pastor.",
                pregunta: "¿Qué le dices ahora?",
                opciones: [
                  { texto: "Que no compre nada y llame al pastor al número que ya conoce.", valor: 2, explica: "Se llama al pastor al número que ya se conoce, o al teléfono de la iglesia." },
                  { texto: "Que compre solo una tarjeta, para no quedar mal con el pastor ni con nadie.", valor: 0, explica: "Ante el pastor falso no se compra nada." },
                ],
              },
              {
                id: "e2",
                narra: "La hermana llama al pastor al número de siempre, y él le dice que no envió ningún mensaje.",
                pregunta: "¿Qué le aconsejas hacer con ese número?",
                opciones: [
                  { texto: "Bloquearlo y reportarlo a la FTC y al FBI.", valor: 2, explica: "Cuando el pastor confirma que no lo envió, se bloquea el número y se reporta a la FTC, en reportfraud.ftc.gov, y al FBI, en ic3.gov." },
                  { texto: "Responderle con un regaño, para que deje de molestar a la iglesia.", valor: 0, explica: "Al estafador no se le responde: se le bloquea y se le reporta." },
                  { texto: "Bloquearlo, sin reportarlo, porque no se perdió dinero.", valor: 1, explica: "Bloquearlo está bien, pero también se reporta a la FTC y al FBI." },
                ],
              },
              {
                id: "e3",
                narra: "Ya se reportó. Ahora te toca actuar como encargado de las redes de la iglesia.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Avisas a todos que el pastor nunca pide tarjetas ni dinero por mensaje.", valor: 2, explica: "La iglesia avisa a todos que el pastor nunca pide tarjetas de regalo ni dinero por mensaje." },
                  { texto: "No dices nada a nadie, para que ninguno piense mal de la iglesia ni del pastor.", valor: 0, explica: "La iglesia avisa a todos, para que otros no caigan en la estafa." },
                  { texto: "Publicas el teléfono personal del pastor en la página, para que todos lo llamen.", valor: 0, explica: "En la página se deja el teléfono de la iglesia en vez de los personales." },
                ],
              },
            ],
          },
          {
            apoyo: "Responder a un mensaje falso que pide tarjetas de regalo en nombre del pastor",
            situacion: "Eres el encargado de las comunicaciones de tu iglesia. Un domingo, tres hermanos te cuentan que recibieron mensajes de un número nuevo que dice ser el pastor y que pide tarjetas de regalo.",
            escenas: [
              {
                id: "e1",
                narra: "Uno de ellos te muestra que el mensaje promete devolverle el dinero el domingo.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que es una estafa: que no responda ni compre, y llame al pastor.", valor: 2, explica: "No se responde ni se compra nada, y se llama al pastor al número que ya se conoce." },
                  { texto: "Que compre las tarjetas, porque el pastor siempre cumple lo que promete.", valor: 0, explica: "Prometer devolver el dinero es parte de la estafa del pastor falso." },
                  { texto: "Que le responda pidiendo más datos, para saber si es el pastor.", valor: 0, explica: "Al mensaje falso no se le responde: se llama al número de siempre." },
                ],
              },
              {
                id: "e2",
                narra: "El pastor confirma que él no envió esos mensajes.",
                pregunta: "¿Qué hace la iglesia?",
                opciones: [
                  { texto: "Avisa a todos que el pastor nunca pide tarjetas de regalo por mensaje.", valor: 2, explica: "La iglesia avisa a todos que el pastor nunca pide tarjetas de regalo ni dinero por mensaje." },
                  { texto: "Espera a ver si a alguien más le llega el mensaje antes de avisar a todos.", valor: 1, explica: "Ya hubo tres mensajes: la iglesia avisa a todos que el pastor nunca pide tarjetas de regalo ni dinero por mensaje." },
                  { texto: "Le pide a cada hermano que conteste a ese número con un versículo.", valor: 0, explica: "Al estafador no se le responde: se bloquea el número y se reporta." },
                ],
              },
              {
                id: "e3",
                narra: "Te preguntas cómo consiguieron los estafadores el nombre del pastor.",
                pregunta: "¿Qué revisa el equipo?",
                opciones: [
                  { texto: "Qué datos de los líderes están publicados en la página.", valor: 2, explica: "Sacan los nombres de las páginas y los boletines: el equipo revisa qué datos de los líderes están publicados y deja el teléfono de la iglesia en vez de los personales." },
                  { texto: "Nada, porque los nombres de los pastores no le sirven a nadie.", valor: 0, explica: "Los estafadores sacan los nombres de las páginas de internet y de los boletines de las iglesias." },
                  { texto: "Pone en la página los teléfonos personales de todos los líderes.", valor: 0, explica: "En la página se deja el teléfono de la iglesia en vez de los personales." },
                ],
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
            caso: "Un joven del grupo te dice: El pastor me escribió desde otro número; quiere que compre tarjetas de regalo para una misión y que le mande una foto de los códigos. ¿Lo hago?",
            pregunta: "¿Qué le dices?",
            opciones: [
              { texto: "Que no responda ni compre, y llame al pastor al número que ya conoce.", bien: true, explica: "Ante el pastor falso no se responde ni se compra nada: se llama al pastor al número que ya se conoce." },
              { texto: "Que le mande la foto de los códigos, porque es para una misión.", explica: "Pedir los códigos de las tarjetas por mensaje es la estafa del pastor falso." },
              { texto: "Que compre solo una tarjeta primero, para probar si de verdad es el pastor.", explica: "No se compra nada: se llama al pastor al número que ya se conoce." },
              { texto: "Que le conteste pidiendo una prueba de que es el pastor de verdad.", explica: "Al mensaje falso no se le responde." },
            ],
            apoyo: "Paso 2, llamar al pastor al número que ya conoce, o al teléfono de la iglesia",
            explica: "Ante el pastor falso no se responde ni se compra nada: se llama al pastor al número que ya se conoce, o al teléfono de la iglesia.",
          },
          {
            caso: "Un hermano mayor te dice, avergonzado: Ya compré las tarjetas y le mandé los códigos al que decía ser el pastor.",
            pregunta: "¿Qué le dices?",
            opciones: [
              { texto: "Que avise enseguida a la compañía de la tarjeta o al banco, y lo reporte.", bien: true, explica: "Si alguien ya envió los códigos o el dinero, avisa enseguida a la compañía de la tarjeta o al banco, y lo reporta." },
              { texto: "Que no le diga nada a nadie, porque de todos modos ya no hay nada que hacer.", explica: "Se avisa enseguida a la compañía de la tarjeta o al banco, y se reporta." },
              { texto: "Que debió darse cuenta antes, porque todas las señales eran muy claras.", explica: "No se le avergüenza: se le acompaña." },
              { texto: "Que espere al domingo, por si el estafador le devuelve el dinero.", explica: "Hay que avisar enseguida a la compañía de la tarjeta o al banco." },
            ],
            apoyo: "Si alguien ya envió los códigos o el dinero, que avise enseguida a la compañía de la tarjeta o al banco, y que lo reporte",
            explica: "Se avisa enseguida a la compañía de la tarjeta o al banco, y se reporta. No se le avergüenza: se le acompaña.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Jesús nos envió a un mundo con lobos, y nos pidió ser prudentes como serpientes y sencillos como palomas",
            ref: "Mateo 10:16",
            clave: {
              id: "pr-comunicaciones-5-4-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el creyente es prudente en internet sin perder la sencillez? Usa Mateo 10:16.",
              ideas: [
                { id: "lobos", peso: 30, texto: "Jesús nos envió como ovejas en medio de lobos.", formas: ["ovejas", "lobos"] },
                { id: "prudentes", peso: 40, texto: "Nos pidió ser prudentes como serpientes y sencillos como palomas.", formas: ["prudentes como serpientes", "prudente*", "serpiente*", "sencillos como palomas"] },
                { id: "engano", peso: 30, texto: "El simple todo lo cree, y el engaño muchas veces llega con cara de bondad: no todo mensaje es lo que parece.", formas: ["todo lo cree", "cara de bondad", "angel de luz", "disfraz*", "no todo mensaje", "lo que parece", "mira bien sus pasos", "avisado"] },
              ],
              modelo: "Porque Jesús nos envió como ovejas en medio de lobos, y nos pidió ser prudentes como serpientes y sencillos como palomas. El simple todo lo cree, pero no todo mensaje es lo que parece: el engaño muchas veces llega con cara de bondad.",
            },
          },
          {
            apoyo: "Soy prudente y sencillo a la vez",
            ref: "Mateo 10:16",
            clave: {
              id: "pr-comunicaciones-5-4-a7-2",
              tipo: "corta",
              pregunta: "Una hermana dice que desconfiar de los mensajes que piden dinero es falta de amor. ¿Qué le respondes con Mateo 10:16 y lo que enseña la lección?",
              ideas: [
                { id: "prudentes", peso: 50, texto: "Jesús nos pidió ser prudentes como serpientes y sencillos como palomas: se puede ser prudente y sencillo a la vez.", formas: ["prudente*", "serpiente*", "sencill* como palomas", "sencill* a la vez", "palomas"] },
                { id: "engano", peso: 50, texto: "Los estafadores saben que los hermanos quieren ayudar, y el engaño muchas veces llega con cara de bondad.", formas: ["cara de bondad", "angel de luz", "disfraz*", "estafador*", "lobos", "se hacen pasar", "no todo mensaje", "lo que parece", "todo lo cree"] },
              ],
              modelo: "Le respondo que Jesús nos pidió ser prudentes como serpientes y sencillos como palomas, a la vez. Los estafadores saben que los hermanos quieren ayudar, y el engaño muchas veces llega con cara de bondad.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. La inteligencia artificial y la verdad
    "comunicaciones-5-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué dice el mandamiento de Éxodo 20:16?", reverso: "«No hablarás contra tu prójimo falso testimonio».", apoyo: "El mandamiento es claro: «No hablarás contra tu prójimo falso testimonio»" },
              { frente: "¿Qué es un video falso de alguien?", reverso: "También es un falso testimonio.", apoyo: "Un video falso de alguien también es un falso testimonio" },
              { frente: "¿Qué manda Pablo en Colosenses 3:9?", reverso: "No mentir los unos a los otros.", apoyo: "Pablo manda no mentir" },
              { frente: "Mal usada, ¿qué puede hacer la inteligencia artificial?", reverso: "Poner en boca de alguien lo que nunca dijo.", apoyo: "mal usada, puede poner en boca de alguien lo que nunca dijo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pide la Biblia en 1 Tesalonicenses 5:21?", reverso: "Examinarlo todo y retener lo bueno.", apoyo: "la Biblia pide examinarlo todo y retener lo bueno" },
              { frente: "¿Qué puede hacer hoy una máquina?", reverso: "Escribir un texto, hacer una foto de algo que nunca pasó o imitar la voz de una persona.", apoyo: "Hoy una máquina puede escribir un texto, hacer una foto de algo que nunca pasó o imitar la voz de una persona" },
              { frente: "¿Cómo usa la iglesia la inteligencia artificial?", reverso: "Con la verdad: como una ayuda y no como un reemplazo.", apoyo: "La iglesia la usa con la verdad" },
              { frente: "¿Qué avisa la iglesia sobre las imágenes que publica?", reverso: "Cuándo una imagen fue hecha con inteligencia artificial.", apoyo: "Se dice cuándo una imagen fue hecha con inteligencia artificial" },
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
            consigna: "Sobre la verdad y la inteligencia artificial: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Un video falso de alguien también es un falso testimonio.", verdad: true, explica: "El mandamiento dice: «No hablarás contra tu prójimo falso testimonio», y un video falso de alguien también lo es.", apoyo: "Un video falso de alguien también es un falso testimonio", ref: "Éxodo 20:16" },
              { texto: "Si lo hizo una máquina, poner en boca de alguien lo que nunca dijo no es mentir.", verdad: false, explica: "Pablo manda no mentir; mal usada, la inteligencia artificial puede poner en boca de alguien lo que nunca dijo.", apoyo: "Pablo manda no mentir", ref: "Colosenses 3:9" },
              { texto: "En 2024, la FCC aclaró que las voces hechas con inteligencia artificial cuentan como voces artificiales en las llamadas automáticas.", verdad: true, explica: "Lo aclaró en febrero de 2024, y esas llamadas siguen las mismas reglas de consentimiento.", apoyo: "En 2024 la FCC aclaró que las voces hechas con inteligencia artificial cuentan como voces artificiales en las llamadas automáticas" },
            ],
          },
          {
            consigna: "Sobre la mentira y las voces falsas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Colosenses 3:9 manda no mentir los unos a los otros.", verdad: true, explica: "Pablo manda: «No mintáis los unos a los otros, habiéndoos despojado del viejo hombre con sus hechos».", apoyo: "No mintáis los unos a los otros, habiéndoos despojado del viejo hombre con sus hechos", ref: "Colosenses 3:9" },
              { texto: "Las llamadas con voces hechas con inteligencia artificial no siguen ninguna regla de consentimiento.", verdad: false, explica: "La FCC aclaró que esas llamadas siguen las mismas reglas de consentimiento.", apoyo: "esas llamadas siguen las mismas reglas de consentimiento" },
              { texto: "La FCC lo aclaró después de unas llamadas que imitaban la voz del presidente.", verdad: true, explica: "Lo aclaró después de unas llamadas que imitaban la voz del presidente antes de unas elecciones primarias.", apoyo: "Lo aclaró después de unas llamadas que imitaban la voz del presidente antes de unas elecciones primarias" },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases de la guía de la iglesia para usar la inteligencia artificial tiene un error. Tócala.",
            frases: [
              "Se usa como una ayuda, no como un reemplazo: una persona revisa todo.",
              "Se revisa cada dato, cada versículo y cada cita.",
              "Se puede inventar un testimonio si ayuda a que la gente crea.",
              "Se dice cuándo una imagen fue hecha con inteligencia artificial.",
            ],
            malo: 2,
            correccion: "Nunca se inventan testimonios, citas ni fotos de cosas que no pasaron.",
            apoyo: "Nunca se inventan testimonios, citas ni fotos de cosas que no pasaron",
            explica: "La guía de la iglesia nunca permite inventar testimonios, citas ni fotos de cosas que no pasaron, aunque la intención parezca buena.",
          },
          {
            consigna: "Una de estas frases sobre cómo usa la iglesia la inteligencia artificial tiene un error. Tócala.",
            frases: [
              "No se ponen en esas herramientas los datos privados de las personas.",
              "Se puede imitar la voz del pastor sin su permiso, si el mensaje es bueno.",
              "Se revisa cada versículo, porque la inteligencia artificial puede inventar.",
              "La iglesia revisa su guía cada año, porque estas herramientas cambian rápido.",
            ],
            malo: 1,
            correccion: "No se imita la voz ni la cara de nadie sin su permiso, y nunca para que parezca decir lo que no dijo.",
            apoyo: "No se imita la voz ni la cara de nadie sin su permiso, y nunca para que parezca decir lo que no dijo",
            explica: "No se imita la voz ni la cara de nadie sin su permiso, aunque el mensaje sea bueno, y nunca para que parezca decir lo que no dijo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Seguir una guía para usar la inteligencia artificial con verdad en las comunicaciones de la iglesia",
            titulo: "La campaña de Navidad",
            relato: [
              "Eres parte del equipo de comunicaciones, y preparan la campaña de Navidad de la iglesia. Un compañero propone usar la inteligencia artificial para todo.",
              "Quiere que la máquina escriba los textos y se publiquen sin revisarlos, que invente el testimonio de una familia y que haga una imagen del pesebre para el anuncio.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo usarán la inteligencia artificial para los textos?",
                opciones: [
                  { texto: "Como una ayuda para ordenar ideas, y una persona revisa todo.", bien: true, explica: "Se usa como una ayuda, no como un reemplazo: una persona revisa todo." },
                  { texto: "Como un reemplazo: la máquina escribe y publica sin revisión.", explica: "La inteligencia artificial es una ayuda, no un reemplazo: una persona revisa todo." },
                  { texto: "No la usarán para nada, porque toda inteligencia artificial es mentira.", explica: "Bien usada, la inteligencia artificial puede ayudar; la iglesia la usa con la verdad." },
                ],
                apoyo: "Como una ayuda, no como un reemplazo: puede ayudar a ordenar ideas, corregir la ortografía o traducir, pero una persona revisa todo",
                explica: "La inteligencia artificial puede ayudar a ordenar ideas, corregir la ortografía o traducir, pero una persona revisa todo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con el testimonio que propone inventar?",
                opciones: [
                  { texto: "No se publica: nunca se inventan testimonios.", bien: true, explica: "Nunca se inventan testimonios, citas ni fotos de cosas que no pasaron." },
                  { texto: "Se publica igual, porque ayuda a que más gente venga en Navidad.", explica: "Publicar un testimonio que nadie vivió es usar la inteligencia artificial con engaño." },
                  { texto: "Se publica con otros nombres, para que nadie lo pueda comprobar.", explica: "Nunca se inventan testimonios: sería un testimonio que nadie vivió." },
                ],
                apoyo: "Nunca se inventan testimonios, citas ni fotos de cosas que no pasaron",
                explica: "Un testimonio que nadie vivió es un engaño, aunque lo escriba una máquina.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo publican la imagen del pesebre hecha con inteligencia artificial?",
                opciones: [
                  { texto: "Diciendo que fue hecha con inteligencia artificial.", bien: true, explica: "Se dice cuándo una imagen fue hecha con inteligencia artificial." },
                  { texto: "Como si fuera una foto real del pesebre de la iglesia.", explica: "Así sería una foto falsa: se dice cuándo una imagen fue hecha con inteligencia artificial." },
                  { texto: "Sin decir nada, porque una imagen no necesita ningún aviso.", explica: "Usarla con verdad es decir que fue hecha con inteligencia artificial." },
                ],
                apoyo: "Con verdad: una imagen hecha con inteligencia artificial para un anuncio, diciendo que lo es",
                explica: "Una imagen hecha con inteligencia artificial para un anuncio se usa con verdad cuando se dice que lo es.",
              },
              {
                tipo: "explica",
                apoyo: "Se revisa cada dato, cada versículo y cada cita, porque la inteligencia artificial puede inventar",
                clave: {
                  id: "pr-comunicaciones-5-5-a4-1",
                  tipo: "corta",
                  pregunta: "La máquina también escribió un versículo y unos datos para el anuncio. ¿Qué hace el equipo con ellos antes de publicar, y por qué?",
                  ideas: [
                    { id: "revisa", peso: 50, texto: "Se revisa cada dato, cada versículo y cada cita.", formas: ["revis*", "comprob*", "compru*", "verific*", "chequ*", "confirm*"] },
                    { id: "inventar", peso: 50, texto: "Porque la inteligencia artificial puede inventar.", formas: ["puede inventar", "invent*", "equivoc*", "errores", "error"] },
                  ],
                  modelo: "El equipo revisa cada dato, cada versículo y cada cita antes de publicar, porque la inteligencia artificial puede inventar. Una persona revisa todo.",
                },
              },
            ],
          },
          {
            apoyo: "La iglesia usa la inteligencia artificial como una ayuda y no como un reemplazo",
            titulo: "El anuncio en dos idiomas",
            relato: [
              "Tu iglesia prepara un anuncio para invitar a sus vecinos, en español y en inglés, y el equipo usará la inteligencia artificial.",
              "Alguien propone traducirlo con la máquina y publicarlo así, hacer sin preguntarle un video en el que el pastor parezca invitar en inglés, y poner una cita de un predicador famoso que la máquina sugirió.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo hacen la traducción del anuncio?",
                opciones: [
                  { texto: "La traduce la máquina, y alguien que sabe el idioma la revisa.", bien: true, explica: "Con verdad: traducir un anuncio y pedirle a alguien que sabe el idioma que lo revise." },
                  { texto: "La traduce la máquina y se publica tal cual, sin que nadie la revise.", explica: "Una persona revisa todo: la inteligencia artificial es una ayuda, no un reemplazo." },
                  { texto: "No se traduce, porque usar la máquina para traducir es un engaño.", explica: "La inteligencia artificial puede ayudar a traducir, si una persona lo revisa." },
                ],
                apoyo: "Con verdad: traducir un anuncio y pedirle a alguien que sabe el idioma que lo revise",
                explica: "Traducir con la máquina es usarla con verdad, si alguien que sabe el idioma lo revisa.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hacen con el video del pastor hablando en inglés?",
                opciones: [
                  { texto: "No lo hacen: no se imita la voz ni la cara de nadie sin permiso.", bien: true, explica: "No se imita la voz ni la cara de nadie sin su permiso, y nunca para que parezca decir lo que no dijo." },
                  { texto: "Lo hacen, porque el pastor seguro estaría de acuerdo con el mensaje.", explica: "Sin su permiso no se imita su voz ni su cara." },
                  { texto: "Lo hacen y no dicen nada, porque nadie va a notar la diferencia.", explica: "Hacer que el pastor parezca decir algo que no dijo es usar la inteligencia artificial con engaño." },
                ],
                apoyo: "No se imita la voz ni la cara de nadie sin su permiso, y nunca para que parezca decir lo que no dijo",
                explica: "Sin su permiso, no se imita la voz ni la cara de nadie.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hacen con la cita del predicador famoso que sugirió la máquina?",
                opciones: [
                  { texto: "La revisan antes, porque la máquina puede inventar citas.", bien: true, explica: "Se revisa cada dato, cada versículo y cada cita, porque la inteligencia artificial puede inventar." },
                  { texto: "La publican tal cual, porque si la dio la máquina, es verdad.", explica: "La inteligencia artificial puede inventar: se revisa cada cita." },
                  { texto: "La publican con otro nombre, por si acaso la cita no fuera de él.", explica: "Nunca se inventan citas: se revisa cada una antes de publicar." },
                ],
                apoyo: "Se revisa cada dato, cada versículo y cada cita, porque la inteligencia artificial puede inventar",
                explica: "Antes de publicar una cita, se revisa: la inteligencia artificial puede inventar.",
              },
              {
                tipo: "explica",
                apoyo: "Como una ayuda, no como un reemplazo: puede ayudar a ordenar ideas, corregir la ortografía o traducir, pero una persona revisa todo",
                clave: {
                  id: "pr-comunicaciones-5-5-a4-2",
                  tipo: "corta",
                  pregunta: "¿Por qué la iglesia usa la inteligencia artificial como una ayuda y no como un reemplazo?",
                  ideas: [
                    { id: "revisa", peso: 50, texto: "Una persona revisa todo: cada dato, cada versículo y cada cita.", formas: ["(una|alguien|persona*) revis*", "revis* (todo|cada)", "comprob*", "compru*", "verific*"] },
                    { id: "inventar", peso: 50, texto: "Porque la inteligencia artificial puede inventar, y la iglesia comunica con la verdad.", formas: ["puede inventar", "invent*", "equivoc*", "con la verdad"] },
                  ],
                  modelo: "Porque la inteligencia artificial puede inventar, y la iglesia comunica con la verdad. Por eso una persona revisa todo: cada dato, cada versículo y cada cita, antes de publicar.",
                },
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
            consigna: "Llega por WhatsApp un video en el que un predicador conocido parece decir algo escandaloso. Ordena lo que haces, como enseña la lección, del primer paso al último.",
            pasos: [
              "No compartirlo todavía: primero se examina",
              "Buscar de dónde viene y quién lo publicó primero",
              "Mirar los detalles: la boca, las manos y el fondo",
              "Buscar el video completo o la fuente original",
              "Si no se puede confirmar, no reenviarlo y avisar con amor",
              "Si la iglesia ya lo compartió, borrarlo y decirlo con humildad",
            ],
            apoyo: "Ejemplo resuelto: un video que parece real",
            explica: "Primero no se comparte; después se busca de dónde viene, se miran los detalles y se busca la fuente original. Si es falso o no se puede confirmar, no se reenvía y se avisa con amor; y si la iglesia ya lo compartió, se borra y se dice con humildad.",
          },
          {
            consigna: "Circula una foto del templo de otra iglesia lleno de gente, y dicen que es de anoche. Ordena cómo la examinas, como enseña la lección, del primer paso al último.",
            pasos: [
              "Esperar antes de compartirla: primero se examina",
              "Averiguar quién la publicó primero",
              "Mirar si hay manos raras o un fondo que cambia",
              "Buscar la foto original en la página de esa iglesia",
              "Si es falsa, no reenviarla y avisar con amor al que la mandó",
              "Si la iglesia ya la compartió, borrarla y decirlo con humildad",
            ],
            apoyo: "Examinar un video o una imagen antes de compartirlos",
            explica: "Antes de compartir, se examina: de dónde viene, los detalles y la fuente original. Si es falsa, no se reenvía y se avisa con amor; y si la iglesia ya la compartió, se borra y se dice con humildad que no estaba confirmada.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "La secretaria de la iglesia te dice: Ayer compartimos en la página de la iglesia el video del predicador, y ahora dicen que lo hicieron con inteligencia artificial.",
            pregunta: "¿Qué hacen?",
            opciones: [
              { texto: "Borrarlo y decir con humildad que no estaba confirmado.", bien: true, explica: "Si la iglesia ya lo había compartido, se borra y se dice con humildad que no estaba confirmado." },
              { texto: "Dejarlo publicado, porque ya lo vio mucha gente y no cambia nada.", explica: "Si es falso o no se puede confirmar, no se sigue compartiendo." },
              { texto: "Borrarlo en silencio, sin decir nada, para que nadie se dé cuenta.", explica: "Se borra y se dice con humildad que no estaba confirmado." },
              { texto: "Publicar otro mensaje que diga que la culpa fue de los que lo mandaron.", explica: "Se dice con humildad que no estaba confirmado, sin culpar a otros." },
            ],
            apoyo: "Paso 6, si la iglesia ya lo había compartido, borrarlo y decir con humildad que no estaba confirmado",
            explica: "Si la iglesia ya había compartido un video que no estaba confirmado, lo borra y lo dice con humildad.",
          },
          {
            caso: "Un hermano del grupo de jóvenes te dice: Me llegó un video de un predicador famoso diciendo algo escandaloso. ¡Hay que mandarlo a todos ya!",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no lo comparta todavía: primero hay que examinarlo.", bien: true, explica: "Antes de creer y de compartir, se examina." },
              { texto: "Que lo mande rápido a todos, porque si se ve tan real, es que es real.", explica: "Hoy una máquina puede hacer una foto de algo que nunca pasó: antes de compartir, se examina." },
              { texto: "Que lo comparta con una nota que diga que tal vez es falso.", explica: "Si no se puede confirmar, no se reenvía." },
              { texto: "Que lo mande solo a los grupos de la iglesia, no a otros.", explica: "Primero se examina; si es falso o no se puede confirmar, no se reenvía a nadie." },
            ],
            apoyo: "Paso 1, no compartirlo todavía: primero se examina",
            ref: "1 Tesalonicenses 5:21",
            explica: "La Biblia pide: «Examinadlo todo; retened lo bueno». Antes de creer y de compartir, se examina.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La ley de Dios prohíbe el falso testimonio, Pablo manda no mentir",
            ref: "Éxodo 20:16",
            clave: {
              id: "pr-comunicaciones-5-5-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué la iglesia no usa la inteligencia artificial para engañar? Usa Éxodo 20:16 y Colosenses 3:9.",
              ideas: [
                { id: "testimonio", peso: 50, texto: "La ley de Dios prohíbe el falso testimonio, y un video falso de alguien también es un falso testimonio.", formas: ["falso testimonio", "testimonio falso", "video falso", "contra (tu|el|su|nuestro) projimo"] },
                { id: "mentir", peso: 50, negativa: true, texto: "Pablo manda no mentir los unos a los otros: la iglesia usa la inteligencia artificial con la verdad.", formas: ["no mint*", "no ment*", "no (debemos|debe|podemos|puede) mentir", "con la verdad", "viejo hombre", "despoj*"] },
              ],
              modelo: "Porque la ley de Dios prohíbe el falso testimonio, y un video falso de alguien también es un falso testimonio. Pablo manda no mentir los unos a los otros, y por eso la iglesia usa la inteligencia artificial con la verdad.",
            },
          },
          {
            apoyo: "Un video falso de alguien también es un falso testimonio",
            ref: "Éxodo 20:16",
            clave: {
              id: "pr-comunicaciones-5-5-a7-2",
              tipo: "corta",
              pregunta: "Un joven quiere hacer con inteligencia artificial un video en el que el pastor parezca decir un chiste que nunca dijo. ¿Qué le dices con lo que enseña la lección?",
              ideas: [
                { id: "testimonio", peso: 50, texto: "Un video falso de alguien también es un falso testimonio: pone en su boca lo que nunca dijo.", formas: ["falso testimonio", "testimonio falso", "video falso", "en (su|la) boca", "en boca de", "no mint*", "no ment*"] },
                { id: "permiso", peso: 50, negativa: true, texto: "No se imita la voz ni la cara de nadie sin su permiso, y nunca para que parezca decir lo que no dijo.", formas: ["sin (su|el) permiso", "con (su|el) permiso", "permiso", "no (se|debe*|puede*) imit*", "no imit*"] },
              ],
              errores: [
                { id: "sin-permiso", texto: "No se imita la voz ni la cara de nadie sin su permiso, y nunca para que parezca decir lo que no dijo.", formas: ["no (necesita|necesitas|necesitamos|hace|hacen) permiso", "(hazlo|hagalo|hacerlo) sin permiso"], anula: "permiso" },
              ],
              modelo: "Le digo que no lo haga: un video falso de alguien también es un falso testimonio, porque pone en boca del pastor lo que nunca dijo. No se imita la voz ni la cara de nadie sin su permiso.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Moderar y proteger en las redes de la iglesia
    "comunicaciones-5-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pide Romanos 12:18?", reverso: "Estar en paz con todos, en cuanto dependa de nosotros.", apoyo: "La Biblia pide estar en paz con todos en cuanto dependa de nosotros" },
              { frente: "Según Proverbios 26:4, ¿qué se hace con el que solo quiere pelear?", reverso: "No se le sigue el juego: no se le responde según su necedad.", apoyo: "Al que solo quiere pelear no se le sigue el juego" },
              { frente: "Además de borrar, ¿qué hace el que modera?", reverso: "Cuida la paz, responde con sabiduría y protege a los más vulnerables.", apoyo: "El que modera no está solo para borrar: cuida la paz, responde con sabiduría y protege a los más vulnerables" },
              { frente: "Según Mateo 18:6, ¿contra quién advirtió Jesús con dureza?", reverso: "Contra el que haga tropezar a alguno de estos pequeños.", apoyo: "Jesús advierte contra el que hace tropezar a los pequeños" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pasa si respondes al necio de acuerdo con su necedad?", reverso: "Te vuelves como él.", apoyo: "Para que no seas tú también como él" },
              { frente: "¿De quién también es tarea proteger a los niños?", reverso: "De los que manejan las redes.", apoyo: "Proteger a los niños también es tarea de los que manejan las redes" },
              { frente: "¿Por qué el equipo modera por turnos?", reverso: "Porque moderar cansa y pesa en el corazón: nadie carga solo con lo difícil.", apoyo: "Se modera por turnos, se ora por el equipo y nadie carga solo con lo difícil" },
              { frente: "¿Qué frase de esta lección es para la vida?", reverso: "Modero con paz y protejo a los pequeños.", apoyo: "Modero con paz y protejo a los pequeños" },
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
            consigna: "Según Proverbios 26:4, ¿qué no se hace con el necio? Toca las palabras que lo dicen.",
            texto: "[[Nunca respondas al necio de acuerdo con su necedad]], Para que no seas tú también como él",
            apoyo: "Al que solo quiere pelear no se le sigue el juego",
            ref: "Proverbios 26:4",
            explica: "Al necio no se le responde de acuerdo con su necedad, para no volverse como él: al que solo quiere pelear no se le sigue el juego.",
          },
          {
            consigna: "Según Romanos 12:18, ¿con quiénes pide la Biblia estar en paz? Toca las palabras que lo dicen.",
            texto: "Si es posible, en cuanto dependa de vosotros, estad en paz con [[todos los hombres]]",
            apoyo: "La Biblia pide estar en paz con todos en cuanto dependa de nosotros",
            ref: "Romanos 12:18",
            explica: "La Biblia pide estar en paz con todos los hombres, en cuanto dependa de nosotros: el que modera cuida la paz.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué hace el equipo con cada cosa que llega a las redes? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "equipo", texto: "El equipo que modera", x: 50, y: 50 },
              { id: "insultos", texto: "Los insultos y el spam", x: 15, y: 15 },
              { id: "critica", texto: "Una crítica honesta", x: 85, y: 15 },
              { id: "pelear", texto: "El que solo quiere pelear", x: 15, y: 85 },
              { id: "amenaza", texto: "Una amenaza de violencia", x: 85, y: 85 },
            ],
            enlaces: [
              { de: "equipo", a: "insultos", relacion: "los borra" },
              { de: "equipo", a: "critica", relacion: "la responde con calma" },
              { de: "equipo", a: "pelear", relacion: "lo oculta o lo bloquea" },
              { de: "equipo", a: "amenaza", relacion: "guarda la prueba y avisa" },
            ],
            distractores: ["la borra para que no se vea", "discute con él en público"],
            apoyo: "Aplicar las normas de la comunidad: qué se borra, qué se responde y qué se reporta",
            explica: "Los insultos y el spam se borran; la crítica honesta se responde con calma; al que solo quiere pelear se le oculta, se le bloquea o se le reporta; y ante una amenaza de violencia se guarda la prueba, se avisa al pastor y se llama a la policía.",
          },
          {
            consigna: "¿Qué hace el equipo en cada caso, según las normas de la comunidad? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "equipo", texto: "El equipo que modera", x: 50, y: 50 },
              { id: "datos", texto: "Los datos privados de otros", x: 15, y: 15 },
              { id: "insulta", texto: "El que solo insulta", x: 85, y: 15 },
              { id: "amenaza", texto: "Una amenaza de violencia", x: 15, y: 85 },
              { id: "menor", texto: "Un adulto que busca a un menor", x: 85, y: 85 },
            ],
            enlaces: [
              { de: "equipo", a: "datos", relacion: "los borra" },
              { de: "equipo", a: "insulta", relacion: "no le sigue el juego" },
              { de: "equipo", a: "amenaza", relacion: "llama a la policía" },
              { de: "equipo", a: "menor", relacion: "lo reporta a la CyberTipline" },
            ],
            distractores: ["discute con él en público", "los comparte en el grupo"],
            apoyo: "Qué se borra, qué se responde y qué se reporta",
            explica: "Los datos privados de otros se borran; al que solo insulta no se le sigue el juego; ante una amenaza de violencia se llama a la policía; y el adulto que busca en privado a un menor se reporta a la policía y a la CyberTipline.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un moderador del equipo te dice: Alguien escribió en la página que vendrá al culto a hacer daño. ¿Lo borro y ya está?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que guarde la prueba, avise al pastor y llame a la policía.", bien: true, explica: "Ante una amenaza de violencia se guarda la prueba, se avisa al pastor y se llama a la policía, o al 911 si hay peligro." },
              { texto: "Que lo borre ya y no diga nada a nadie, para no asustar a la iglesia.", explica: "Borrar todo y no decir nada es moderar mal: se guardan las pruebas y se avisa." },
              { texto: "Que le conteste en público para que vea que no le tienen miedo.", explica: "No se discute en público: se guarda la prueba, se avisa al pastor y se llama a la policía." },
              { texto: "Que lo deje publicado, para que todos sepan lo que escribió.", explica: "Las amenazas no se dejan: se guarda la prueba y se avisa." },
            ],
            apoyo: "Si hay una amenaza de violencia, se guarda la prueba, se avisa al pastor y se llama a la policía, o al 911 si hay peligro",
            explica: "Ante una amenaza de violencia se guarda la prueba, se avisa al pastor y se llama a la policía, o al 911 si hay peligro. Borrar todo y no decir nada es moderar mal.",
          },
          {
            caso: "Una hermana del equipo te dice: Un señor criticó en la página que el culto empieza tarde. Lo escribió con respeto, pero me molesta. ¿Lo borro?",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que no lo borre: que responda con calma y, si hace falta, en privado.", bien: true, explica: "Las críticas honestas no se borran: se responden con calma y, si hace falta, en privado." },
              { texto: "Que lo borre enseguida, para que nadie más en las redes vea la crítica.", explica: "Borrar una crítica honesta para que nadie la vea es moderar mal." },
              { texto: "Que lo bloquee de la página, porque criticar a la iglesia ya es querer pelear.", explica: "Una crítica honesta no es lo mismo que el que solo quiere pelear: se responde con calma." },
              { texto: "Que le conteste con firmeza en público, para que aprenda.", explica: "La crítica honesta se responde con calma y, si hace falta, en privado." },
            ],
            apoyo: "No se borran las críticas honestas: se responden con calma y, si hace falta, en privado",
            explica: "Una crítica honesta no se borra: se responde con calma y, si hace falta, en privado.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa la regla para los mensajes con los menores.",
            texto: "Ningún adulto se escribe en [[privado]] con un menor: los mensajes van a los [[padres]] o a un [[grupo]] con otro adulto.",
            distractores: ["público", "vecinos", "correo"],
            errores: {
              "público": "La regla es que ningún adulto se escribe en privado con un menor.",
              vecinos: "Los mensajes para un menor van a sus padres o a un grupo con otro adulto.",
              correo: "Los mensajes van a los padres o a un grupo con otro adulto.",
            },
            apoyo: "Ningún adulto se escribe en privado con un menor: los mensajes van a los padres o a un grupo con otro adulto",
            explica: "Ningún adulto se escribe en privado con un menor: los mensajes van a los padres o a un grupo con otro adulto, como se estudia en Protección de menores.",
          },
          {
            consigna: "Completa a dónde se reporta lo que la ley pide.",
            texto: "La sospecha de [[abuso]] de un menor se reporta a la línea de [[Texas]], o al 911 si hay peligro; si es en [[internet]], también a la CyberTipline.",
            distractores: ["chisme", "oración", "secreto"],
            errores: {
              chisme: "Lo que se reporta es la sospecha de abuso de un menor, como pide la ley de Texas.",
              "oración": "La sospecha de abuso se reporta a la línea de Texas, 1-800-252-5400, como pide la ley.",
              secreto: "La explotación de menores en internet se reporta también a la CyberTipline.",
            },
            apoyo: "la sospecha de abuso se reporta a la línea de Texas, al 911 si hay peligro y, si es en internet, a la CyberTipline",
            explica: "La sospecha de abuso de un menor se reporta como pide la ley de Texas, a la línea 1-800-252-5400, o al 911 si hay peligro; y la explotación de menores en internet, también a la CyberTipline, en report.cybertip.org.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Proteger a los menores en los canales de la iglesia y reportar lo que la ley pide",
            situacion: "Administras las redes de tu iglesia. Una madre te cuenta que su hija de catorce años recibe mensajes privados de una cuenta que dice ser de un maestro nuevo de la iglesia, y que le pide fotos.",
            escenas: [
              {
                id: "e1",
                narra: "La madre te enseña el teléfono de su hija con los mensajes.",
                pregunta: "¿Qué le dices primero?",
                opciones: [
                  { texto: "Que la joven no responda ni mande nada, y que no borre los mensajes.", valor: 2, explica: "Es el primer paso: no responder ni mandar nada, y no borrar los mensajes.", siguiente: "e2" },
                  { texto: "Que borre todo enseguida, para que la joven olvide pronto lo que pasó.", valor: 0, explica: "Los mensajes no se borran: hacen falta para reportarlo.", siguiente: "e1b" },
                  { texto: "Que no le responda, y que bloquee esa cuenta ahora mismo, antes de nada.", valor: 1, explica: "No responder está bien; la cuenta se bloquea después, cuando ya se guardaron las pruebas y se reportó.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "La madre ya iba a borrar los mensajes, pero te pregunta si es mejor guardarlos.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que no los borre: hacen falta como prueba.", valor: 2, explica: "Se les dice a los jóvenes que no borren los mensajes, y se guardan capturas como prueba." },
                  { texto: "Que los borre, porque guardarlos solo hace más daño.", valor: 0, explica: "Sin los mensajes no hay prueba para reportarlo." },
                ],
              },
              {
                id: "e2",
                narra: "Avisas enseguida al pastor. Juntos confirman que ese maestro no existe.",
                pregunta: "¿Qué guardas como prueba?",
                opciones: [
                  { texto: "Capturas de los mensajes y del perfil, sin copiar imágenes del menor.", valor: 2, explica: "Se guardan capturas de pantalla de los mensajes y del perfil, sin reenviar ni copiar ninguna imagen de un menor." },
                  { texto: "Las fotos que la joven haya mandado, reenviadas a tu teléfono por si acaso.", valor: 0, explica: "Nunca se reenvía ni se copia ninguna imagen de un menor." },
                  { texto: "Nada: con lo que contó la madre ya es suficiente.", valor: 0, explica: "Se guardan capturas de pantalla de los mensajes y del perfil." },
                ],
              },
              {
                id: "e3",
                narra: "Ya tienes las capturas.",
                pregunta: "¿A dónde lo reportas?",
                opciones: [
                  { texto: "A la CyberTipline y a la policía; si hay sospecha de abuso, a la línea de Texas.", valor: 2, explica: "Se reporta a la CyberTipline, en report.cybertip.org, y a la policía; y si hay sospecha de abuso, a la línea de Texas, al 1-800-252-5400." },
                  { texto: "Solo lo reportas a la red social, para que borre esa cuenta, y das todo por cerrado.", valor: 0, explica: "El perfil se reporta a la red social, pero también a la CyberTipline y a la policía." },
                  { texto: "A nadie de afuera: el pastor lo resuelve en privado con la familia de la joven.", valor: 0, explica: "Esto se reporta a la CyberTipline y a la policía, y la sospecha de abuso, a la línea de Texas." },
                ],
              },
            ],
          },
          {
            apoyo: "Ningún adulto se escribe en privado con un menor, y la sospecha de abuso se reporta a la línea de Texas, al 911 si hay peligro y, si es en internet, a la CyberTipline",
            situacion: "Coordinas los canales de comunicación del grupo de jóvenes de tu iglesia, con chicos de 12 a 17 años.",
            escenas: [
              {
                id: "e1",
                narra: "Un voluntario nuevo quiere escribirle en privado a cada joven para recordarle el retiro.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que escriba a los padres o al grupo, donde hay otro adulto.", valor: 2, explica: "Ningún adulto se escribe en privado con un menor: los mensajes van a los padres o a un grupo con otro adulto." },
                  { texto: "Que está bien, siempre que los mensajes sean solo sobre el retiro.", valor: 0, explica: "Ningún adulto se escribe en privado con un menor, sea cual sea el tema." },
                  { texto: "Que lo haga, pero que borre los mensajes después.", valor: 0, explica: "Los mensajes no van en privado: van a los padres o a un grupo con otro adulto." },
                ],
              },
              {
                id: "e2",
                narra: "Un joven te cuenta que un perfil desconocido le escribe en privado y le pide fotos.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Le dices que no responda ni mande nada, y avisas al pastor y a sus padres.", valor: 2, explica: "No se responde ni se manda nada, y se avisa enseguida al pastor y a los padres del joven." },
                  { texto: "Le dices que bloquee ese perfil y que mejor no se lo cuente a nadie de su casa.", valor: 0, explica: "Se avisa enseguida al pastor y a los padres, y los mensajes no se borran." },
                  { texto: "Le escribes tú al perfil para pedirle que deje en paz al joven.", valor: 0, explica: "Al perfil no se le responde: se guardan las pruebas y se reporta." },
                ],
              },
              {
                id: "e3",
                narra: "El pastor y los padres ya lo saben, y guardaste capturas de los mensajes y del perfil.",
                pregunta: "¿A dónde lo reportan?",
                opciones: [
                  { texto: "A la CyberTipline y a la policía, y el perfil, a la red social.", valor: 2, explica: "Se reporta a la CyberTipline y a la policía; si hay sospecha de abuso, a la línea de Texas; y el perfil, a la red social, y se bloquea." },
                  { texto: "Solo a la red social, porque todo lo demás ya no le toca a la iglesia.", valor: 0, explica: "También se reporta a la CyberTipline y a la policía." },
                  { texto: "A ningún lado, para no meter a la iglesia ni al joven en más problemas.", valor: 0, explica: "Se reporta como pide la ley: a la CyberTipline y a la policía." },
                ],
              },
              {
                id: "e4",
                narra: "Al día siguiente, otras familias del grupo preguntan qué pasó.",
                pregunta: "¿Qué hace la iglesia?",
                opciones: [
                  { texto: "Avisa a las familias sin exponer a los jóvenes, y recuerda la regla.", valor: 2, explica: "Se avisa a las familias del grupo, sin exponer a los jóvenes, y se recuerda que ningún líder le escribe en privado a un menor." },
                  { texto: "Cuenta el nombre del joven, para que todos sepan bien a quién le pasó esto.", valor: 0, explica: "Se avisa a las familias sin exponer a los jóvenes." },
                  { texto: "No les dice nada a las familias, para que nadie se asuste ni piense mal.", valor: 0, explica: "Se avisa a las familias del grupo, para que estén atentas, sin exponer a nadie." },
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
            apoyo: "La Biblia pide estar en paz con todos en cuanto dependa de nosotros, no responderle al necio según su necedad",
            ref: "Romanos 12:18",
            clave: {
              id: "pr-comunicaciones-5-6-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se modera con paz en las redes de la iglesia? Usa Romanos 12:18 y Proverbios 26:4.",
              ideas: [
                { id: "paz", peso: 50, texto: "Se busca estar en paz con todos, en cuanto dependa de nosotros: las críticas honestas se responden con calma.", formas: ["en paz", "paz con todos", "dependa de (nosotros|vosotros|mi|uno)", "con calma", "critica* honesta*"] },
                { id: "necio", peso: 50, negativa: true, texto: "Al que solo quiere pelear no se le responde según su necedad: se le oculta, se le bloquea o se le reporta.", formas: ["necedad", "no (se|le) (responde|responda|contesta|conteste|sigue|siga)", "no (responderle|contestarle|seguirle|discutir)", "no le (respondas|contestes|sigas)", "nunca (respondas|responder|responderle|contestarle)", "(se|lo|le) (oculta|ocultan|bloquea|bloquean|reporta|reportan)", "(ocultarlo|bloquearlo|reportarlo)"] },
              ],
              errores: [
                { id: "discutir", texto: "Al que solo quiere pelear no se le sigue el juego: no se discute con él en público.", formas: ["hay que (responderle|contestarle|ganarle)", "(debemos|debe|debes) (responderle|contestarle|ganarle)"], anula: "necio" },
              ],
              modelo: "Se modera buscando estar en paz con todos, en cuanto dependa de nosotros: las críticas honestas se responden con calma. Y al necio no se le responde según su necedad: al que solo quiere pelear se le oculta, se le bloquea o se le reporta.",
            },
          },
          {
            apoyo: "Al que solo quiere pelear no se le responde según su necedad: se le oculta, se le bloquea o se le reporta",
            ref: "Proverbios 26:4",
            clave: {
              id: "pr-comunicaciones-5-6-a7-2",
              tipo: "corta",
              pregunta: "Un hombre insulta a la iglesia en cada publicación y busca pelea. Un moderador quiere contestarle en público. ¿Qué le aconsejas, con lo que enseña la lección?",
              ideas: [
                { id: "necio", peso: 50, negativa: true, texto: "Que no le conteste según su necedad, para no volverse como él: al que solo quiere pelear no se le sigue el juego.", formas: ["necedad", "no (contestarle|responderle|discutir|discutas|discuta|seguirle)", "no le (contestes|conteste|respondas|responda|sigas|siga)", "no (se|le) (responde|contesta|sigue)", "nunca (respondas|responder|responderle|contestarle)"] },
                { id: "ocultar", peso: 50, texto: "Que lo oculte, lo bloquee o lo reporte, y que se borren sus insultos.", formas: ["ocult*", "bloque*", "report*", "borr* (los|sus|el|esos) insulto*"] },
              ],
              errores: [
                { id: "contestar", texto: "Al que solo quiere pelear no se le responde según su necedad: no se discute con él en público.", formas: ["hay que (contestarle|responderle)", "(debe|debes|debemos) (contestarle|responderle)"], anula: "necio" },
              ],
              modelo: "Le aconsejo que no le conteste en público, porque al necio no se le responde según su necedad, para no ser como él. Se borran sus insultos, y a él se le oculta, se le bloquea o se le reporta.",
            },
          },
        ],
      },
    ],
  },
};
