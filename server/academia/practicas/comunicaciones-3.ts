/**
 * Las prácticas de la materia `comunicaciones-3` (especialidad «Comunicaciones y medios»), «Video y transmisiones».
 * Hechas solo con lo que dice cada lección (server/academia/contenido/comunicaciones-3.ts), con la guía de
 * docs/academia-practicas.md.
 *
 * Todo se mira desde quien graba y transmite los cultos y los videos de un ministerio. El sonido se estudia en
 * alabanza-5 y no se pregunta aquí. Sobre los niños en cámara, los permisos de las personas, la licencia de CCLI y los
 * reclamos y las faltas de YouTube, las respuestas buenas son las de la lección, con sus mismas palabras (la lección
 * avisa que lo legal es una guía general, no un consejo legal).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_COMUNICACIONES_3: PracticasMateria = {
  materia: "comunicaciones-3",
  mision: {
    titulo: "El primer año del ministerio de video",
    intro:
      "Tu pastor te pidió formar y guiar el ministerio de video de la iglesia, con poco equipo y unos pocos voluntarios. Vas a escribir su propósito y empezar con una sola cosa bien hecha; grabar el testimonio de una hermana con su permiso y cuidando su dignidad; preparar un anuncio de un minuto con el teléfono; transmitir el culto con su prueba, su plan por si algo falla y su anfitrión en el chat; poner en regla la música, las imágenes y los permisos; y convertir una predicación en un video corto, claro y honesto. Repasa las seis lecciones para tener lista cada decisión.",
    cierre:
      "Ya sabes servir con el video como un ministerio: anunciar lo que has visto y oído de Cristo, contar historias verdaderas que lo ponen en el centro, cuidar lo básico de la imagen como para el Señor, transmitir sin reemplazar el congregarse, publicar en regla y editar con verdad. Lo que se ve en una pantalla también puede abrir una puerta para que alguien vea y oiga de Cristo.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El video al servicio del evangelio
    "comunicaciones-3-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según la lección, ¿qué es Juan cuando escribe su primera carta?", reverso: "Un testigo: anuncia lo que ha visto y oído.", apoyo: "Juan escribe como testigo" },
              { frente: "Según 1 Juan 1:3, ¿a qué quiere llevar Juan a sus lectores?", reverso: "A la comunión con Dios y con su iglesia, no solo a estar informados.", apoyo: "La meta no es solo informar, sino llevar a la comunión con Dios y con su iglesia" },
              { frente: "Según Juan 20:31, ¿para qué se escribió el evangelio de Juan?", reverso: "Para que creamos que Jesús es el Cristo, el Hijo de Dios.", apoyo: "El evangelio de Juan dice para qué se escribió" },
              { frente: "¿Cómo debe ser lo que se muestra en un video?", reverso: "Claro, como la visión que se escribe para que corra el que la lee.", apoyo: "Lo que se muestra debe ser claro" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo conoce hoy mucha gente una iglesia?", reverso: "Por un video, antes de pisar el templo.", apoyo: "Hoy mucha gente conoce una iglesia por un video antes de pisar el templo" },
              { frente: "¿Reemplaza el video la presencia en el templo?", reverso: "No, pero puede abrir una puerta para que alguien vea y oiga de Cristo.", apoyo: "El video no reemplaza la presencia, pero puede abrir una puerta para que alguien vea y oiga de Cristo" },
              { frente: "¿Para qué anunciaba Juan lo que había visto y oído?", reverso: "Para llevar a otros a la comunión con Dios.", apoyo: "Juan anunciaba lo que había visto y oído para llevar a otros a la comunión con Dios" },
              { frente: "¿Qué historia podrías mostrarle a otro, según la pregunta para la vida?", reverso: "Una historia de lo que Dios hizo en tu vida.", apoyo: "¿Qué historia de lo que Dios hizo en tu vida podrías mostrarle a otro?" },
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
            consigna: "Juan escribe como testigo. ¿Qué anunciaba? Toca las palabras que lo dicen.",
            texto: "lo que [[hemos visto y oído]], eso os anunciamos, para que también vosotros tengáis comunión con nosotros",
            apoyo: "Juan anunciaba lo que había visto y oído para llevar a otros a la comunión con Dios",
            ref: "1 Juan 1:3",
            explica: "Juan anunciaba lo que había visto y oído de Cristo. Así también la iglesia anuncia lo que ha visto y oído de él, también en un video.",
          },
          {
            consigna: "¿Para qué anunciaba Juan lo que había visto y oído? Toca las palabras que lo dicen.",
            texto: "lo que hemos visto y oído, eso os anunciamos, para que también vosotros [[tengáis comunión con nosotros]]",
            apoyo: "La meta no es solo informar, sino llevar a la comunión con Dios y con su iglesia",
            ref: "1 Juan 1:3",
            explica: "Juan anunciaba para que sus lectores tuvieran comunión con ellos: la meta no es solo informar, sino llevar a la comunión con Dios y con su iglesia.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada clase de video con lo que es o para qué sirve.",
            pares: [
              ["La transmisión del culto", "Para los enfermos, los que viajan y los que no se animan a venir"],
              ["El video corto", "Un testimonio, un versículo o una idea en menos de un minuto"],
              ["El video de enseñanza", "Un estudio bíblico o una serie para ver en casa"],
              ["El video de anuncio", "Una invitación clara a un evento, con fecha, hora y lugar"],
            ],
            apoyo: "La iglesia usa la transmisión del culto, el video corto, el video de enseñanza y el de anuncio, cada uno con su propósito",
            explica: "La transmisión sirve a los enfermos, a los que viajan y a los que todavía no se animan a venir; el video corto dura menos de un minuto; el de enseñanza es para ver en casa; y el de anuncio invita con la fecha, la hora y el lugar.",
          },
          {
            consigna: "Une cada video que quiere hacer la iglesia con la clase de video que es.",
            pares: [
              ["Un hermano cuenta en cuarenta segundos cómo Dios lo sanó", "Un video corto"],
              ["El domingo, en vivo, para la hermana que está en cama", "La transmisión del culto"],
              ["Una serie sobre la oración para estudiar en casa", "Un video de enseñanza"],
              ["La invitación a la vigilia: viernes, a las ocho, en el templo", "Un video de anuncio"],
            ],
            apoyo: "El video corto: un testimonio, un versículo o una idea en menos de un minuto",
            explica: "Un testimonio de menos de un minuto es un video corto; el culto en vivo para quien no puede venir es la transmisión; la serie para ver en casa es de enseñanza; y la invitación con fecha, hora y lugar es un video de anuncio.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un video con propósito o un video sin propósito? Lleva cada frase a su grupo.",
            grupos: ["Video con propósito", "Video sin propósito"],
            frases: [
              { texto: "Sabe a quién le habla y qué paso le pide", grupo: 0 },
              { texto: "Muestra a Cristo", grupo: 0 },
              { texto: "Es breve y claro", grupo: 0 },
              { texto: "Se graba porque sí", grupo: 1 },
              { texto: "Muestra solo el edificio o al predicador", grupo: 1 },
              { texto: "Es largo y confuso", grupo: 1 },
            ],
            apoyo: "Con propósito: sabe a quién le habla y qué paso le pide",
            explica: "Un video con propósito sabe a quién le habla y qué paso le pide, muestra a Cristo y es breve y claro; el que no tiene propósito se graba porque sí, muestra solo el edificio o al predicador y es largo y confuso.",
          },
          {
            consigna: "¿Este video tiene propósito o no lo tiene? Lleva cada frase a su grupo.",
            grupos: ["Tiene propósito", "No tiene propósito"],
            frases: [
              { texto: "Un minuto que invita a los vecinos al culto del domingo", grupo: 0 },
              { texto: "Un testimonio breve que termina hablando de Cristo", grupo: 0 },
              { texto: "Una invitación clara con la fecha, la hora y el lugar", grupo: 0 },
              { texto: "Veinte minutos del templo vacío, con música de fondo", grupo: 1 },
              { texto: "Un video que muestra solo al predicador, sin decir a qué invita", grupo: 1 },
              { texto: "Una grabación larga que nadie sabe para quién es", grupo: 1 },
            ],
            apoyo: "Con propósito: muestra a Cristo. Sin propósito: muestra solo el edificio o al predicador",
            explica: "Un video con propósito sabe a quién le habla, muestra a Cristo y es breve y claro. Grabar el templo vacío, mostrar solo al predicador o grabar sin saber para quién es no tiene propósito.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Tu iglesia empieza su ministerio de video. Ordena los pasos como en el ejemplo resuelto de la lección, del primero al último.",
            pasos: [
              "Orar y escribir el propósito",
              "Empezar con una sola cosa bien hecha",
              "Usar el equipo que ya tienen",
              "Capacitar a los voluntarios y escribir una lista de pasos",
              "Conseguir los permisos y las licencias",
              "Revisar cada mes qué funcionó",
            ],
            apoyo: "Paso 1, orar y escribir el propósito: anunciar a Cristo, servir a los que no pueden venir e invitar a la iglesia",
            explica: "Primero se ora y se escribe el propósito; después se empieza con una sola cosa bien hecha, con el equipo que ya tienen; se capacita a los voluntarios con una lista de pasos; se consiguen los permisos antes de publicar; y cada mes se revisa qué funcionó.",
          },
          {
            consigna: "La iglesia de Ana empieza con un video corto cada semana. Ordena lo que hacen, del primer paso al último.",
            pasos: [
              "Orar juntos y escribir para qué harán los videos",
              "Elegir una sola cosa: un video corto cada semana",
              "Grabar con un buen teléfono, un trípode y un micrófono sencillo",
              "Enseñar a los dos voluntarios y darles una lista de pasos",
              "Tener los permisos en regla antes de publicar",
              "Al mes, ver qué funcionó y crecer poco a poco",
            ],
            apoyo: "Empieza con una sola cosa bien hecha, con el equipo que tiene, voluntarios capacitados, los permisos en regla y una revisión cada mes",
            explica: "La iglesia ora y escribe su propósito, empieza con una sola cosa bien hecha, usa el equipo que tiene, capacita a sus voluntarios, pone en regla los permisos antes de publicar y revisa cada mes para crecer poco a poco.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 2, empezar con una sola cosa bien hecha: la transmisión del culto del domingo, o un video corto cada semana",
            situacion: "Tu pastor te pide empezar el ministerio de video de la iglesia. Tienen poco equipo y solo dos voluntarios.",
            escenas: [
              {
                id: "e1",
                narra: "En la primera reunión, todos traen ideas para grabar.",
                pregunta: "¿Cómo empiezan?",
                opciones: [
                  { texto: "Oran juntos y escriben el propósito de los videos.", valor: 2, explica: "Paso 1, orar y escribir el propósito: anunciar a Cristo, servir a los que no pueden venir e invitar a la iglesia.", siguiente: "e2" },
                  { texto: "Empiezan a grabar todo lo que pase en la iglesia.", valor: 0, explica: "Un video sin propósito se graba porque sí: primero se ora y se escribe el propósito.", siguiente: "e1b" },
                  { texto: "Hacen la lista del equipo, y el propósito lo ven después.", valor: 1, explica: "Revisar el equipo ayuda, pero el primer paso es orar y escribir el propósito.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes tienen muchos videos largos, y nadie sabe para quién son.",
                pregunta: "¿Qué hacen ahora?",
                opciones: [
                  { texto: "Se detienen a orar y a escribir para qué harán videos.", valor: 2, explica: "Un video con propósito sabe a quién le habla y qué paso le pide.", siguiente: "e2" },
                  { texto: "Siguen igual, porque con más videos alguno va a servir.", valor: 0, explica: "Sin propósito, el video se graba porque sí, y es largo y confuso.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya tienen el propósito escrito. Un voluntario propone hacer desde este domingo la transmisión, videos cortos, una serie y anuncios.",
                pregunta: "¿Qué deciden?",
                opciones: [
                  { texto: "Empezar con una sola cosa bien hecha, como la transmisión.", valor: 2, explica: "Paso 2, empezar con una sola cosa bien hecha: la transmisión del culto del domingo, o un video corto cada semana." },
                  { texto: "Hacer todo a la vez desde este domingo, aunque sean solo dos.", valor: 0, explica: "La iglesia empieza con una sola cosa bien hecha, y crece poco a poco." },
                  { texto: "Empezar con dos cosas, para ver cuál funciona mejor.", valor: 1, explica: "Probar ayuda, pero se empieza con una sola cosa bien hecha y se crece poco a poco." },
                ],
              },
              {
                id: "e3",
                narra: "Un voluntario dice: Sin una cámara cara no vale la pena empezar.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que empecemos con un buen teléfono, un trípode y un micrófono.", valor: 2, explica: "Paso 3, usar el equipo que ya tienen, como un buen teléfono, un trípode y un micrófono sencillo." },
                  { texto: "Que tiene razón, y que esperemos hasta juntar el dinero para la cámara.", valor: 0, explica: "No hace falta esperar: se usa el equipo que ya tienen, como un buen teléfono, un trípode y un micrófono sencillo." },
                  { texto: "Que grabemos con el teléfono en la mano, sin trípode ni micrófono.", valor: 1, explica: "Usar el teléfono está bien, pero el ejemplo de la lección suma un trípode y un micrófono sencillo." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 4, capacitar a los dos voluntarios y escribir una lista de pasos para cada transmisión",
            situacion: "Eres uno de los dos voluntarios del nuevo ministerio de video. La iglesia ya escribió su propósito y eligió transmitir el culto del domingo.",
            escenas: [
              {
                id: "e1",
                narra: "Tu compañero y tú nunca han transmitido un culto.",
                pregunta: "¿Qué hacen antes del primer domingo?",
                opciones: [
                  { texto: "Se capacitan y escriben una lista de pasos para transmitir.", valor: 2, explica: "Paso 4, capacitar a los dos voluntarios y escribir una lista de pasos para cada transmisión.", siguiente: "e2" },
                  { texto: "Esperan al domingo y aprenden sobre la marcha, frente a todos.", valor: 0, explica: "Los voluntarios se capacitan antes y escriben una lista de pasos para cada transmisión.", siguiente: "e1b" },
                  { texto: "Ven un video de ayuda, pero no escriben ninguna lista.", valor: 1, explica: "Aprender ayuda, pero también se escribe una lista de pasos para cada transmisión.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "El primer domingo olvidan un paso, y la transmisión empieza tarde.",
                pregunta: "¿Qué hacen para el próximo domingo?",
                opciones: [
                  { texto: "Escriben una lista de pasos y la siguen cada domingo.", valor: 2, explica: "Para cada transmisión hay una lista de pasos, y los voluntarios se capacitan para seguirla.", siguiente: "e2" },
                  { texto: "Se echan la culpa uno al otro y siguen igual que antes.", valor: 0, explica: "Lo que ayuda es capacitarse y escribir una lista de pasos para cada transmisión.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ahora quieren publicar también la grabación del culto, con la alabanza incluida.",
                pregunta: "¿Qué revisan antes de publicarla?",
                opciones: [
                  { texto: "Que tengan los permisos y las licencias que hagan falta.", valor: 2, explica: "Paso 5, conseguir los permisos y las licencias que hagan falta antes de publicar." },
                  { texto: "Nada, porque es una grabación de la iglesia y no hace falta permiso.", valor: 0, explica: "Antes de publicar se consiguen los permisos y las licencias que hagan falta." },
                  { texto: "Nada por ahora: si alguien reclama, ahí verán los permisos.", valor: 0, explica: "Los permisos y las licencias se consiguen antes de publicar, no después." },
                ],
              },
              {
                id: "e3",
                narra: "Pasa el primer mes de transmisiones.",
                pregunta: "¿Qué hacen ahora?",
                opciones: [
                  { texto: "Revisan qué funcionó, y crecen poco a poco.", valor: 2, explica: "Paso 6, revisar cada mes qué funcionó, y crecer poco a poco." },
                  { texto: "Agregan de golpe videos cortos, series y anuncios cada semana.", valor: 0, explica: "Se revisa cada mes qué funcionó, y se crece poco a poco." },
                  { texto: "Siguen igual cada domingo, sin revisar nada de lo que hacen.", valor: 1, explica: "Ser constantes ayuda, pero cada mes se revisa qué funcionó." },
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
            apoyo: "Juan anunciaba lo que había visto y oído para llevar a otros a la comunión con Dios",
            ref: "1 Juan 1:3",
            clave: {
              id: "pr-comunicaciones-3-1-a7-1",
              tipo: "corta",
              pregunta: "Según 1 Juan 1:3, ¿qué anuncia la iglesia cuando hace un video, y cuál es la meta de lo que anuncia?",
              ideas: [
                { id: "anuncia", peso: 50, texto: "La iglesia anuncia lo que ha visto y oído de Cristo, como Juan, que escribía como testigo.", formas: ["visto y oido", "(vio|vimos|vieron|visto) y (oyo|oimos|oyeron|oido)", "lo que (ha|hemos|han|he) visto", "lo que (vio|vimos|vieron)", "testigo*"] },
                { id: "comunion", peso: 50, texto: "La meta no es solo informar, sino llevar a la comunión con Dios y con su iglesia.", formas: ["comunion", "acerc* a dios", "(unirse|unan|unirlos) a la iglesia"] },
              ],
              errores: [
                { id: "informar", texto: "La meta no es solo informar, sino llevar a la comunión con Dios y con su iglesia.", formas: ["(meta|proposito) es solo informar", "solo (para|es) informar"], anula: "comunion" },
              ],
              modelo: "La iglesia anuncia lo que ha visto y oído de Cristo, como Juan, que escribía como testigo. La meta no es solo informar, sino llevar a otros a la comunión con Dios y con su iglesia.",
            },
          },
          {
            apoyo: "Lo que he visto y oído de Cristo, eso anuncio",
            ref: "Juan 20:31",
            clave: {
              id: "pr-comunicaciones-3-1-a7-2",
              tipo: "corta",
              pregunta: "Un joven del equipo dice que el video de la iglesia es para que la gente vea lo bonito que es el templo. ¿Qué le explicas con 1 Juan 1:3 y Juan 20:31?",
              ideas: [
                { id: "cristo", peso: 50, texto: "Se anuncia lo que hemos visto y oído de Cristo: el video muestra a Cristo, no solo el edificio.", formas: ["visto y oido", "(vio|vimos|vieron|visto) y (oyo|oimos|oyeron|oido)", "(muestr*|mostr*) a (cristo|jesus)", "anunci* a (cristo|jesus)", "habl* de (cristo|jesus)"] },
                { id: "creer", peso: 50, texto: "Para que crean que Jesús es el Cristo, el Hijo de Dios, y tengan comunión con Dios y con su iglesia.", formas: ["para que (crean|creamos|creais|creas|crea|conozcan)", "crea* en (jesus|cristo)", "hijo de dios", "es el cristo", "comunion"] },
              ],
              errores: [
                { id: "edificio", texto: "Un video con propósito muestra a Cristo, y no solo el edificio.", formas: ["(es|sirve) para (mostrar|ensenar) el (templo|edificio)", "(mostrar|ensenar) lo bonito", "lo bonito (del|que) templo"], anula: "cristo" },
              ],
              modelo: "Le explico que la iglesia anuncia lo que ha visto y oído de Cristo, y que el video muestra a Cristo, no solo el templo. Se hace para que crean que Jesús es el Cristo, el Hijo de Dios, y tengan comunión.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Contar historias: el testimonio en video
    "comunicaciones-3-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué le mandó Jesús al hombre que había sido libertado?", reverso: "Que fuera a su casa y les contara a los suyos lo que el Señor había hecho con él.", apoyo: "Jesús mandó contar cuán grandes cosas había hecho el Señor" },
              { frente: "¿Qué era el testimonio del hombre libertado de Marcos 5?", reverso: "Su propia historia.", apoyo: "Su testimonio era su historia" },
              { frente: "¿Cómo enseñaba Jesús a la gente?", reverso: "Con historias: sin parábolas no les hablaba.", apoyo: "Jesús enseñaba con historias" },
              { frente: "Según el Salmo 107:2, ¿quiénes tienen algo que contar?", reverso: "Los que Dios rescató, los redimidos de Jehová.", apoyo: "Los que Dios rescató tienen algo que contar" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según la lección, ¿por qué conviene contar historias?", reverso: "Porque se recuerdan más que una lista de ideas.", apoyo: "Las historias se recuerdan más que una lista de ideas" },
              { frente: "¿Qué cuenta casi siempre un buen video cristiano?", reverso: "Una historia verdadera de lo que Dios hizo.", apoyo: "Un buen video cristiano casi siempre cuenta una historia verdadera de lo que Dios hizo" },
              { frente: "¿Con qué historias enseñaba Jesús?", reverso: "Una semilla, una oveja perdida, un hijo que vuelve a casa.", apoyo: "Jesús enseñaba con historias: una semilla, una oveja perdida, un hijo que vuelve a casa" },
              { frente: "¿Qué dice de tu historia con Dios la frase para la vida?", reverso: "Que también es un mensaje.", apoyo: "Mi historia con Dios también es un mensaje" },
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
            consigna: "Completa lo que dice la lección sobre Jesús y las historias.",
            texto: "Jesús enseñaba con [[parábolas]], y al hombre libertado lo mandó a su [[casa]] para [[contar]] lo que el Señor había hecho con él.",
            distractores: ["listas", "templo", "callar"],
            errores: {
              listas: "Jesús enseñaba con historias: «sin parábolas no les hablaba».",
              templo: "Jesús le dijo: «Vete a tu casa, a los tuyos».",
              callar: "Jesús lo mandó a contar «cuán grandes cosas el Señor ha hecho contigo».",
            },
            apoyo: "Jesús mandó contar cuán grandes cosas había hecho el Señor, enseñaba con parábolas, y los redimidos tienen algo que decir",
            ref: "Marcos 5:19; Mateo 13:34",
            explica: "Jesús enseñaba con parábolas: «sin parábolas no les hablaba». Y al hombre libertado le dijo: «Vete a tu casa, a los tuyos, y cuéntales cuán grandes cosas el Señor ha hecho contigo».",
          },
          {
            consigna: "Completa lo que dice la lección sobre las historias.",
            texto: "Las historias se [[recuerdan]] más que una lista de ideas, y un buen video cristiano casi siempre cuenta una historia [[verdadera]] de lo que Dios hizo.",
            distractores: ["olvidan", "inventada"],
            errores: {
              olvidan: "Las historias se recuerdan más que una lista de ideas.",
              inventada: "Un buen video cristiano cuenta una historia verdadera de lo que Dios hizo.",
            },
            apoyo: "Un buen video cristiano casi siempre cuenta una historia verdadera de lo que Dios hizo",
            explica: "Las historias se recuerdan más que una lista de ideas; por eso un buen video cristiano casi siempre cuenta una historia verdadera de lo que Dios hizo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada parte del testimonio en video con lo que cuenta.",
            pares: [
              ["El antes", "Cómo era su vida y qué buscaba, sin detalles que avergüencen"],
              ["El encuentro", "Cómo conoció a Cristo y qué cambió"],
              ["El después", "Cómo vive hoy, con un ejemplo concreto"],
              ["La invitación", "Una frase sencilla para el que lo ve"],
            ],
            apoyo: "Un testimonio en video tiene su antes, su encuentro con Cristo, su después y una invitación",
            explica: "El antes cuenta cómo era su vida y qué buscaba, sin detalles que la avergüencen; el encuentro, cómo conoció a Cristo y qué cambió; el después, cómo vive hoy, con un ejemplo concreto; y la invitación es una frase sencilla para el que lo ve.",
          },
          {
            consigna: "Une cada frase del testimonio de Andrés con la parte del video a la que pertenece.",
            pares: [
              ["Vivía enojado y buscaba algo que llenara su vida", "El antes"],
              ["Un amigo me habló de Jesús y le entregué mi vida", "El encuentro"],
              ["Hoy oro con mis hijos cada noche antes de dormir", "El después"],
              ["Dios también puede hacerlo contigo", "La invitación"],
            ],
            apoyo: "El después: cómo vive hoy, con un ejemplo concreto",
            explica: "Cómo vivía y qué buscaba es el antes; cuando conoció a Cristo, el encuentro; orar con sus hijos cada noche es el ejemplo concreto del después; y la frase para el que lo ve es la invitación.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Este testimonio honra a Dios o no lo honra? Lleva cada frase a su grupo.",
            grupos: ["Honra a Dios", "No honra a Dios"],
            frases: [
              { texto: "Cristo es el centro de la historia", grupo: 0 },
              { texto: "Es verdadero y sencillo", grupo: 0 },
              { texto: "Cuida la dignidad de la persona y de su familia", grupo: 0 },
              { texto: "El centro es lo terrible que era el pasado", grupo: 1 },
              { texto: "Se exagera para que impresione", grupo: 1 },
              { texto: "Expone a otros o cuenta lo que no le toca", grupo: 1 },
            ],
            apoyo: "Honra a Dios cuando pone a Cristo en el centro, es verdadero y sencillo y cuida la dignidad de todos",
            explica: "Un testimonio honra a Dios cuando Cristo es el centro, es verdadero y sencillo y cuida la dignidad de la persona y de su familia; no lo honra cuando el centro es lo terrible del pasado, se exagera para que impresione o expone a otros.",
          },
          {
            consigna: "¿Honra a Dios este testimonio o no lo honra? Lleva cada frase a su grupo.",
            grupos: ["Honra a Dios", "No lo honra"],
            frases: [
              { texto: "Termina contando cómo Cristo la cambió", grupo: 0 },
              { texto: "Cuenta su pasado sin detalles que la avergüencen", grupo: 0 },
              { texto: "Habla de su esposo solo con lo que él aceptó contar", grupo: 0 },
              { texto: "Pasa cinco minutos describiendo sus vicios con detalle", grupo: 1 },
              { texto: "Le agrega milagros que no pasaron para que impresione", grupo: 1 },
              { texto: "Cuenta los pecados de su hermano sin preguntarle", grupo: 1 },
            ],
            apoyo: "Honra a Dios: cuida la dignidad de la persona y de su familia. No lo honra: expone a otros o cuenta lo que no le toca",
            explica: "Honra a Dios el testimonio que pone a Cristo en el centro, cuenta el pasado sin detalles que avergüencen y cuida a la familia; no lo honra el que se detiene en lo terrible del pasado, exagera o expone a otros.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "se graba con el permiso por escrito de la persona, se le muestra antes de publicarlo y se quita si ella lo pide",
            titulo: "El testimonio de Rosa",
            relato: [
              "Eres del equipo de video de tu iglesia. Rosa quiere contar en video cómo Dios la ayudó a perdonar a su papá.",
              "Ella está dispuesta, pero nunca ha hablado frente a una cámara, y en su historia aparece su papá, que todavía vive.",
              "Te toca preparar la grabación y editar un video de unos noventa segundos.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Converso con ella, escucho su historia completa y elegimos juntos lo principal.", bien: true, explica: "Paso 1, conversar antes con ella, escuchar su historia completa y elegir juntos lo principal." },
                  { texto: "Le escribo un guion completo para que lo lea frente a la cámara el domingo.", explica: "En vez de leerle un guion, se le hacen preguntas sencillas: cómo era su vida, qué pasó y cómo está hoy." },
                  { texto: "La grabo hoy mismo, antes de que cambie de idea, y después escucho su historia completa.", explica: "Primero se conversa con ella, se escucha su historia completa y se elige juntos lo principal." },
                ],
                apoyo: "Paso 1, conversar antes con ella, escuchar su historia completa y elegir juntos lo principal",
                explica: "Antes de grabar se conversa con la persona, se escucha su historia completa y se elige juntos lo principal.",
              },
              {
                tipo: "situacion",
                pregunta: "Antes de grabar, ¿qué le pides a Rosa?",
                opciones: [
                  { texto: "Su permiso por escrito para grabar y publicar, y le explico dónde se verá.", bien: true, explica: "Paso 2, pedirle por escrito su permiso para grabarla y publicar el video, y explicarle dónde se verá." },
                  { texto: "Nada: si ella vino a contar su historia, ya está dando su permiso para todo.", explica: "El permiso se pide por escrito, para grabarla y para publicar el video, y se le explica dónde se verá." },
                  { texto: "Que firme un permiso, pero sin contarle dónde se va a publicar el video después.", explica: "Además del permiso por escrito, se le explica dónde se verá el video." },
                ],
                apoyo: "Paso 2, pedirle por escrito su permiso para grabarla y publicar el video, y explicarle dónde se verá",
                explica: "Un testimonio se graba con el permiso por escrito de la persona, y se le explica dónde se verá.",
              },
              {
                tipo: "situacion",
                pregunta: "Rosa habla mucho de lo que le hizo su papá. ¿Qué cuidas al editar?",
                opciones: [
                  { texto: "Que Cristo sea el centro, y no publicar nada de su papá sin su permiso.", bien: true, explica: "Cristo es el centro del testimonio, y no se publica nada de otra persona sin su permiso." },
                  { texto: "Dejar todos los detalles de lo que hizo su papá, para que impresione más.", explica: "No honra a Dios exponer a otros o contar lo que no le toca, ni exagerar para que impresione." },
                  { texto: "Quitar la parte de su encuentro con Cristo, para que el video sea más corto.", explica: "El testimonio tiene su antes, su encuentro con Cristo y su después: Cristo es el centro." },
                ],
                apoyo: "En un testimonio no se graba ni se publica nada de otra persona sin su permiso",
                explica: "Un testimonio honra a Dios cuando Cristo es el centro y cuida la dignidad de la persona y de su familia.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, publicarlo con una invitación clara, y quitarlo si un día ella lo pide",
                clave: {
                  id: "pr-comunicaciones-3-2-a5-1",
                  tipo: "corta",
                  pregunta: "Ya editaste los noventa segundos. ¿Qué haces antes de publicar el video, y qué harás si un día Rosa pide quitarlo?",
                  ideas: [
                    { id: "mostrar", peso: 50, texto: "Mostrárselo a Rosa antes de publicarlo.", formas: ["(mostr*|muestr*|ensen*) (rosa|ella|antes|primero)", "se lo (muestro|mostrare|enseno|ensenare|paso|mando)", "mostrarselo", "ensenarselo", "que (lo|ella) (vea|revise|apruebe)", "lo (vea|revise|apruebe) antes", "este de acuerdo"] },
                    { id: "quitar", peso: 50, texto: "Quitarlo si un día ella lo pide.", formas: ["quit*", "borr*", "elimin*", "retir*", "baj* video"] },
                  ],
                  modelo: "Antes de publicarlo, se lo muestro a Rosa para que lo vea y esté de acuerdo. Después lo publico con una invitación clara, y si un día ella pide quitarlo, lo quito.",
                },
              },
            ],
          },
          {
            apoyo: "los niños solo salen con el permiso escrito de sus padres",
            titulo: "El testimonio de Julio",
            relato: [
              "Para el aniversario de la iglesia, el pastor quiere un video con el testimonio de Julio, que dejó el alcohol hace cinco años.",
              "Julio acepta. Quiere grabar en su casa, con su esposa y sus dos hijos pequeños a su lado.",
              "Tú vas a grabar y a editar el video.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo preparas la entrevista?",
                opciones: [
                  { texto: "Le hago preguntas sencillas: cómo era su vida, qué pasó y cómo está hoy.", bien: true, explica: "Paso 4, hacerle preguntas sencillas en vez de leerle un guion: cómo era su vida, qué pasó y cómo está hoy." },
                  { texto: "Le doy un guion escrito para que lo lea mirando a la cámara, sin equivocarse.", explica: "Se le hacen preguntas sencillas en vez de leerle un guion." },
                  { texto: "Le pido que hable todo lo que quiera, y después veremos qué sirve del video.", explica: "Se conversa antes, se elige juntos lo principal y se le hacen preguntas sencillas." },
                ],
                apoyo: "Paso 4, hacerle preguntas sencillas en vez de leerle un guion: cómo era su vida, qué pasó y cómo está hoy",
                explica: "Con preguntas sencillas, la persona cuenta su historia con sus palabras: cómo era su vida, qué pasó y cómo está hoy.",
              },
              {
                tipo: "situacion",
                pregunta: "Julio quiere que sus hijos pequeños salgan en el video. ¿Qué necesitas?",
                opciones: [
                  { texto: "El permiso escrito de sus padres para que los niños salgan.", bien: true, explica: "Los niños solo salen con el permiso escrito de sus padres." },
                  { texto: "Nada más: si los niños quieren salir en el video, eso basta.", explica: "Que los niños quieran no basta: solo salen con el permiso escrito de sus padres." },
                  { texto: "Que los padres den permiso de palabra, sin escribir nada.", explica: "El permiso de los padres para los niños es por escrito." },
                ],
                apoyo: "los niños solo salen con el permiso escrito de sus padres",
                explica: "En un testimonio, los niños solo salen con el permiso escrito de sus padres.",
              },
              {
                tipo: "situacion",
                pregunta: "Al contar el antes, Julio narra con detalle sus borracheras, y algunas parecen chistosas. ¿Qué haces al editar?",
                opciones: [
                  { texto: "Cuento el antes sin detalles que avergüencen ni hagan atractivo el pecado.", bien: true, explica: "El antes cuenta cómo era su vida y qué buscaba, sin detalles que lo avergüencen o que hagan ver el pecado como algo atractivo." },
                  { texto: "Dejo todos los detalles de sus borracheras, porque así el video impacta más.", explica: "No honra a Dios que el centro sea lo terrible que era el pasado." },
                  { texto: "Quito todo el antes y dejo solo cómo vive hoy, para no hablar de su pasado.", explica: "El testimonio tiene su antes, su encuentro con Cristo y su después; el antes se cuenta sin detalles que avergüencen." },
                ],
                apoyo: "El antes: cómo era la vida de la persona y qué buscaba, sin detalles que la avergüencen o que hagan ver el pecado como algo atractivo",
                explica: "Un testimonio honra a Dios cuando Cristo es el centro, y no lo terrible que era el pasado.",
              },
              {
                tipo: "explica",
                apoyo: "Un testimonio en video tiene su antes, su encuentro con Cristo, su después y una invitación",
                clave: {
                  id: "pr-comunicaciones-3-2-a5-2",
                  tipo: "corta",
                  pregunta: "¿Cómo armarás los noventa segundos del testimonio de Julio? Di qué partes llevará y qué cuenta cada una.",
                  ideas: [
                    { id: "antes", peso: 34, texto: "El antes: cómo era su vida y qué buscaba, sin detalles que avergüencen.", formas: ["el antes", "como era su vida", "como vivia", "su vida (antes|pasada)", "que buscaba"] },
                    { id: "encuentro", peso: 33, texto: "El encuentro: cómo conoció a Cristo y qué cambió.", formas: ["encuentro", "(conocio|encontro) a (cristo|jesus|dios)", "como (conocio|llego)", "que cambio"] },
                    { id: "despues", peso: 33, texto: "El después y la invitación: cómo vive hoy y una frase para el que lo ve.", formas: ["el despues", "como vive (hoy|ahora)", "vive hoy", "invitacion", "invit*", "dios tambien puede"] },
                  ],
                  modelo: "Lo armaré con el antes, cómo era su vida y qué buscaba, sin detalles que lo avergüencen; el encuentro, cómo conoció a Cristo y qué cambió; y el después, cómo vive hoy, con una invitación: Dios también puede hacerlo contigo.",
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
            caso: "Un joven del equipo de video te dice: Grabé a una hermana contando su historia en la reunión de oración; ¿lo subo hoy como testimonio?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que primero le pida permiso por escrito y le explique dónde se verá.", bien: true, explica: "Un testimonio se graba con el permiso por escrito de la persona, y se le explica dónde se verá." },
              { texto: "Que lo suba hoy mismo, porque un testimonio así puede tocar a muchos.", explica: "En un testimonio no se graba ni se publica nada de otra persona sin su permiso." },
              { texto: "Que lo suba, pero sin decir el nombre de la hermana en ninguna parte.", explica: "Aunque no se diga su nombre, no se publica nada de otra persona sin su permiso." },
              { texto: "Que lo guarde y lo suba dentro de un año, cuando nadie se acuerde.", explica: "No se trata de esperar: sin su permiso no se publica." },
            ],
            apoyo: "se graba con el permiso por escrito de la persona",
            explica: "En un testimonio no se graba ni se publica nada de otra persona sin su permiso: se le pide por escrito y se le explica dónde se verá.",
          },
          {
            caso: "Marisol, que dio su testimonio en video hace un año, te dice: Ya no quiero que mi video esté en el canal de la iglesia. ¿Lo pueden quitar?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que sí: el video se quita, porque ella lo pidió.", bien: true, explica: "El testimonio se publica con una invitación clara, y se quita si un día ella lo pide." },
              { texto: "Que no, porque ya firmó su permiso y el video ahora es de la iglesia.", explica: "Aunque haya firmado, el video se quita si un día ella lo pide." },
              { texto: "Que lo dejaremos, porque ya lo vio mucha gente y le hace bien a otros.", explica: "Aunque le haga bien a otros, el video se quita si ella lo pide." },
              { texto: "Que lo esconderemos un tiempo y después lo volveremos a subir.", explica: "El video se quita si un día ella lo pide; y sin su permiso no se publica." },
            ],
            apoyo: "Paso 6, publicarlo con una invitación clara, y quitarlo si un día ella lo pide",
            explica: "Un testimonio se graba con el permiso por escrito de la persona, se le muestra antes de publicarlo y se quita si ella lo pide.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Jesús enseñaba con historias",
            ref: "Marcos 5:19; Mateo 13:34",
            clave: {
              id: "pr-comunicaciones-3-2-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué un video cristiano cuenta historias? Usa lo que hizo Jesús en Marcos 5:19 y en sus parábolas.",
              ideas: [
                { id: "jesus", peso: 50, texto: "Jesús enseñaba con parábolas y mandó al hombre libertado a contar lo que el Señor había hecho con él.", formas: ["parabola*", "con historias", "ensenaba con", "cuentales", "cuan grandes cosas", "grandes cosas", "a su casa", "a los suyos", "a los tuyos", "a su familia", "contar lo que (senor|dios|jesus) (hizo|habia|ha)"] },
                { id: "recuerdan", peso: 50, texto: "Las historias se recuerdan más que una lista de ideas, y muestran lo que Dios hizo.", formas: ["se recuerda*", "recuerd* mas", "mas que una lista", "lista de ideas", "memoria", "no se olvida*", "historia verdadera", "lo que dios (hizo|hace|ha)"] },
              ],
              modelo: "Porque Jesús enseñaba con parábolas y mandó al hombre libertado a contar cuán grandes cosas el Señor había hecho con él. Las historias se recuerdan más que una lista de ideas y muestran lo que Dios hizo.",
            },
          },
          {
            apoyo: "Los que Dios rescató tienen algo que contar",
            ref: "Salmos 107:2; Marcos 5:19",
            clave: {
              id: "pr-comunicaciones-3-2-a7-2",
              tipo: "corta",
              pregunta: "Una hermana dice que su historia no sirve para un video y que mejor graben solo predicaciones. ¿Qué le respondes con lo que enseña la lección?",
              ideas: [
                { id: "redimidos", peso: 50, texto: "Los que Dios rescató tienen algo que contar: su historia con Dios también es un mensaje.", formas: ["redimidos", "rescat*", "es un mensaje", "algo que (contar|decir)", "diganlo"] },
                { id: "jesus", peso: 50, texto: "Jesús mandó contar lo que el Señor había hecho y enseñaba con historias, que se recuerdan más que una lista de ideas.", formas: ["parabola*", "con historias", "cuentales", "cuan grandes cosas", "grandes cosas", "a su casa", "a los suyos", "se recuerda*", "lista de ideas", "contar lo que (senor|dios|jesus) (hizo|habia|ha)"] },
              ],
              modelo: "Le respondo que los que Dios rescató tienen algo que contar, y que su historia con Dios también es un mensaje. Jesús mandó contar cuán grandes cosas había hecho el Señor y enseñaba con historias, que se recuerdan más que una lista de ideas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La cámara y la luz
    "comunicaciones-3-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cómo pide Colosenses 3:23 que hagamos todo?", reverso: "De corazón, como para el Señor y no para los hombres.", apoyo: "Todo se hace de corazón, como para el Señor" },
              { frente: "Según la lección, ¿qué es también grabar un video?", reverso: "Un servicio.", apoyo: "También grabar un video es servicio" },
              { frente: "Según Proverbios 22:29, ¿dónde estará el hombre solícito en su trabajo?", reverso: "Delante de los reyes.", apoyo: "«¿Has visto hombre solícito en su trabajo? Delante de los reyes estará»" },
              { frente: "Según Eclesiastés 9:10, ¿qué se hace según tus fuerzas?", reverso: "Todo lo que te viene a la mano para hacer.", apoyo: "lo que viene a la mano se hace según las fuerzas" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es lo que más se nota en un video?", reverso: "Lo básico, más que una cámara cara.", apoyo: "Lo que más se nota no es una cámara cara, sino lo básico" },
              { frente: "¿Qué puede grabar hoy un teléfono?", reverso: "Un video de buena calidad.", apoyo: "Hoy un teléfono puede grabar un video de buena calidad" },
              { frente: "¿Quién honra a Dios, según Proverbios 22:29?", reverso: "El que hace bien su trabajo.", apoyo: "El que hace bien su trabajo honra a Dios" },
              { frente: "¿Qué dice la frase para la vida sobre lo técnico?", reverso: "Que aun lo técnico lo hago para el Señor.", apoyo: "Aun lo técnico lo hago para el Señor" },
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
            consigna: "Sobre el trabajo técnico hecho para el Señor: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Colosenses 3:23 pide hacer todo de corazón, como para el Señor y no para los hombres.", verdad: true, explica: "«Y todo lo que hagáis, hacedlo de corazón, como para el Señor y no para los hombres». También grabar un video es servicio.", apoyo: "También grabar un video es servicio", ref: "Colosenses 3:23" },
              { texto: "Grabar un video es solo una tarea técnica, no un servicio para Dios.", verdad: false, explica: "Aun lo técnico se hace para el Señor: también grabar un video es servicio.", apoyo: "Aun lo técnico lo hago para el Señor" },
              { texto: "El que es solícito en su trabajo honra a Dios.", verdad: true, explica: "«¿Has visto hombre solícito en su trabajo? Delante de los reyes estará». El que hace bien su trabajo honra a Dios.", apoyo: "el que es solícito en su trabajo honra a Dios", ref: "Proverbios 22:29" },
            ],
          },
          {
            consigna: "Sobre por qué se cuida el trabajo técnico: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Como el video es para la iglesia, no importa si se graba con descuido.", verdad: false, explica: "Todo se hace de corazón, como para el Señor, y el que hace bien su trabajo honra a Dios.", apoyo: "Todo se hace de corazón, como para el Señor", ref: "Colosenses 3:23" },
              { texto: "Eclesiastés 9:10 pide hacer según tus fuerzas lo que te viene a la mano.", verdad: true, explica: "«Todo lo que te viniere a la mano para hacer, hazlo según tus fuerzas».", apoyo: "«Todo lo que te viniere a la mano para hacer, hazlo según tus fuerzas»", ref: "Eclesiastés 9:10" },
              { texto: "Para servir bien con el video, lo más importante es una cámara cara.", verdad: false, explica: "Lo que más se nota no es una cámara cara, sino lo básico: que la imagen esté quieta, que la persona se vea bien iluminada y que el encuadre sea agradable.", apoyo: "Lo que más se nota no es una cámara cara, sino lo básico" },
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
            consigna: "Una de estas frases sobre lo básico de la imagen tiene un error. Tócala.",
            frases: [
              "La cámara quieta: usa un trípode o apoya el teléfono.",
              "El encuadre: deja un poco de espacio sobre la cabeza.",
              "La luz: ponla a la espalda de la persona, para que brille.",
              "El fondo: sencillo y ordenado, que no distraiga.",
            ],
            malo: 2,
            correccion: "La luz va de frente o de lado a la persona, nunca a su espalda.",
            apoyo: "La luz: de frente o de lado a la persona, nunca a su espalda, y mejor la luz suave de una ventana que una luz dura",
            explica: "Con la luz a la espalda, la cara se ve oscura: la luz va de frente o de lado a la persona, y mejor la luz suave de una ventana que una luz dura.",
          },
          {
            consigna: "Una de estas frases sobre cómo se graba tiene un error. Tócala.",
            frases: [
              "Los ojos de la persona van cerca del tercio de arriba de la imagen.",
              "Es mejor una luz dura que la luz suave de una ventana.",
              "Para la transmisión se graba en horizontal.",
              "El sonido se graba cerca de la persona y en un lugar callado.",
            ],
            malo: 1,
            correccion: "Es mejor la luz suave de una ventana que una luz dura.",
            apoyo: "mejor la luz suave de una ventana que una luz dura",
            explica: "La lección lo dice al revés: es mejor la luz suave de una ventana que una luz dura, y la luz va de frente o de lado a la persona.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo se cuidan el encuadre y la luz.",
            texto: "Deja un poco de [[espacio]] sobre la cabeza, pon los [[ojos]] cerca del tercio de arriba y la luz de frente, nunca a la [[espalda]].",
            distractores: ["ruido", "pies", "cara"],
            errores: {
              ruido: "Sobre la cabeza se deja un poco de espacio.",
              pies: "Los ojos de la persona van cerca del tercio de arriba de la imagen.",
              cara: "La luz va de frente o de lado a la persona, nunca a su espalda.",
            },
            apoyo: "El encuadre: dejar un poco de espacio sobre la cabeza, y poner los ojos de la persona cerca del tercio de arriba de la imagen",
            explica: "El encuadre deja un poco de espacio sobre la cabeza y pone los ojos cerca del tercio de arriba; la luz va de frente o de lado, nunca a la espalda.",
          },
          {
            consigna: "Completa cómo se coloca la cámara y en qué posición se graba.",
            texto: "La cámara va [[quieta]] en un trípode, y se graba en horizontal para la transmisión y en [[vertical]] para los videos [[cortos]] de algunas redes.",
            distractores: ["movida", "diagonal", "largos"],
            errores: {
              movida: "La cámara va quieta: en un trípode o apoyando el teléfono.",
              diagonal: "Se graba en horizontal para la transmisión, y en vertical para los videos cortos de algunas redes.",
              largos: "En vertical se graban los videos cortos de algunas redes.",
            },
            apoyo: "La cámara quieta: usar un trípode o apoyar el teléfono, y grabar en horizontal para la transmisión, y en vertical para los videos cortos de algunas redes",
            explica: "La cámara va quieta, en un trípode o apoyando el teléfono; se graba en horizontal para la transmisión, y en vertical para los videos cortos de algunas redes.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Se planea el mensaje, se hace una prueba, se graba varias veces y se escoge la mejor toma",
            titulo: "El anuncio del retiro de jóvenes",
            relato: [
              "El líder de jóvenes quiere invitar al retiro de marzo con un video de un minuto, y te pide ayuda. Solo tienen su teléfono.",
              "Quiere grabarlo hoy en el salón, que tiene una ventana grande y a esta hora está lleno de gente ensayando.",
              "Tienes media hora para preparar todo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué hacen antes de grabar?",
                opciones: [
                  { texto: "Escribir el mensaje en pocas frases: qué, cuándo, dónde y por qué venir.", bien: true, explica: "Paso 1, escribir el mensaje en pocas frases: qué, cuándo, dónde y por qué venir." },
                  { texto: "Nada: grabar sin preparar, para que suene más natural y espontáneo.", explica: "Antes de grabar se planea el mensaje, en pocas frases." },
                  { texto: "Escribir un discurso largo con toda la historia de los retiros de la iglesia.", explica: "El video es de un minuto: el mensaje va en pocas frases." },
                ],
                apoyo: "Paso 1, escribir el mensaje en pocas frases: qué, cuándo, dónde y por qué venir",
                explica: "Se planea el mensaje: en pocas frases, qué, cuándo, dónde y por qué venir.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Dónde y cómo lo ponen para grabar?",
                opciones: [
                  { texto: "En un lugar callado, con la luz de una ventana de frente a él.", bien: true, explica: "Paso 2, buscar un lugar callado, con la luz de una ventana de frente." },
                  { texto: "Delante de la ventana grande, con toda la luz de afuera detrás de él.", explica: "Con una ventana detrás, la cara se ve oscura: la luz va de frente o de lado." },
                  { texto: "En el salón donde ensayan, para que se vea movimiento detrás.", explica: "Se busca un lugar callado, con un fondo sencillo que no distraiga." },
                ],
                apoyo: "Paso 2, buscar un lugar callado, con la luz de una ventana de frente al pastor",
                explica: "Un lugar callado, la luz de frente y un fondo sencillo que no distraiga.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Dónde ponen el teléfono?",
                opciones: [
                  { texto: "En un trípode, a la altura de sus ojos, con espacio sobre la cabeza.", bien: true, explica: "Paso 3, poner el teléfono en un trípode, a la altura de sus ojos, con espacio sobre la cabeza." },
                  { texto: "En la mano de un amigo, que lo mueve un poco para darle más vida.", explica: "Una imagen que tiembla es una toma descuidada: el teléfono va en un trípode." },
                  { texto: "En el suelo, apuntando hacia arriba, para que él se vea más grande y fuerte.", explica: "El teléfono va a la altura de sus ojos, con espacio sobre la cabeza." },
                ],
                apoyo: "Paso 3, poner el teléfono en un trípode, a la altura de sus ojos, con espacio sobre la cabeza",
                explica: "La cámara quieta y un buen encuadre: el teléfono en un trípode, a la altura de los ojos, con espacio sobre la cabeza.",
              },
              {
                tipo: "explica",
                apoyo: "Se planea el mensaje, se hace una prueba, se graba varias veces y se escoge la mejor toma",
                clave: {
                  id: "pr-comunicaciones-3-3-a5-1",
                  tipo: "corta",
                  pregunta: "Ya está todo listo. ¿Cómo graban el anuncio, desde la prueba hasta escoger la toma?",
                  ideas: [
                    { id: "prueba", peso: 50, texto: "Grabar primero una prueba de diez segundos y revisar la luz, el encuadre y el sonido.", formas: ["prueba", "probar", "probamos", "diez segundos", "10 segundos", "revis* luz", "revis* encuadre", "revis* sonido"] },
                    { id: "varias", peso: 50, texto: "Grabar el anuncio completo dos o tres veces y escoger la mejor toma.", formas: ["dos o tres veces", "varias veces", "(dos|tres|2|3) veces", "mejor toma", "(escog*|elig*|eleg*) la mejor", "la mejor"] },
                  ],
                  modelo: "Primero grabamos una prueba de diez segundos y revisamos la luz, el encuadre y el sonido. Después grabamos el anuncio completo dos o tres veces y escogemos la mejor toma.",
                },
              },
            ],
          },
          {
            apoyo: "Lo básico de la imagen es una cámara quieta, un buen encuadre, la luz de frente y un fondo sencillo",
            titulo: "La invitación a la cena de matrimonios",
            relato: [
              "La iglesia hará una cena para los matrimonios, y la hermana que dirige el ministerio de familias te pide un video de un minuto para invitar.",
              "Grabarán con un teléfono en la sala de su casa, donde hay una ventana, un sillón y, detrás, un estante lleno de cajas y cables.",
              "Ella está un poco nerviosa, porque nunca ha grabado un video.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Dónde la sientas para grabar?",
                opciones: [
                  { texto: "Con la luz de la ventana de frente y un fondo sencillo y ordenado.", bien: true, explica: "La luz va de frente, mejor la suave de una ventana, y el fondo es sencillo y ordenado." },
                  { texto: "Delante del estante, aunque se vean las cajas y los cables de atrás.", explica: "Una toma descuidada deja ver cajas, cables y gente pasando: el fondo es sencillo y ordenado." },
                  { texto: "De espaldas a la ventana, para que la luz de afuera la rodee toda.", explica: "La luz va de frente o de lado, nunca a su espalda: con una ventana detrás, la cara se ve oscura." },
                ],
                apoyo: "Cuidada: el fondo está ordenado. Descuidada: se ven cajas, cables y gente pasando",
                explica: "Una toma cuidada tiene la cara con luz y el fondo ordenado.",
              },
              {
                tipo: "situacion",
                pregunta: "Antes de grabar el anuncio completo, ¿qué hacen?",
                opciones: [
                  { texto: "Una prueba de diez segundos para revisar luz, encuadre y sonido.", bien: true, explica: "Paso 4, grabar una prueba de diez segundos y revisar la luz, el encuadre y el sonido." },
                  { texto: "Nada: graban todo de una vez, para no ponerla más nerviosa todavía.", explica: "Antes del anuncio completo se graba una prueba de diez segundos." },
                  { texto: "Una prueba sin sonido, porque el sonido se puede arreglar después.", explica: "En la prueba se revisan la luz, el encuadre y también el sonido." },
                ],
                apoyo: "Paso 4, grabar una prueba de diez segundos y revisar la luz, el encuadre y el sonido",
                explica: "Con una prueba corta se revisan la luz, el encuadre y el sonido antes de grabar el anuncio completo.",
              },
              {
                tipo: "situacion",
                pregunta: "La primera vez, ella se equivoca en la fecha. ¿Qué hacen?",
                opciones: [
                  { texto: "Graban el anuncio completo otra vez y escogen la mejor toma.", bien: true, explica: "Paso 5, grabar el anuncio completo dos o tres veces, y escoger la mejor toma." },
                  { texto: "Lo dejan así y lo publican, porque todos van a entender el error.", explica: "Se graba el anuncio completo dos o tres veces y se escoge la mejor toma." },
                  { texto: "Borran el video y cancelan el anuncio, para no invitar con errores.", explica: "No hace falta cancelar: se graba otra vez y se escoge la mejor toma." },
                ],
                apoyo: "Paso 5, grabar el anuncio completo dos o tres veces, y escoger la mejor toma",
                explica: "Se graba varias veces y se escoge la mejor toma.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, agregar en la pantalla la fecha y la hora escritas, y publicarlo con tiempo",
                clave: {
                  id: "pr-comunicaciones-3-3-a5-2",
                  tipo: "corta",
                  pregunta: "Ya tienen la mejor toma. ¿Qué le agregan al video antes de publicarlo, y cuándo lo publican?",
                  ideas: [
                    { id: "fecha", peso: 50, texto: "Agregar en la pantalla la fecha y la hora escritas.", formas: ["fecha", "dia y hora", "hora escrita", "en pantalla", "escrit*"] },
                    { id: "tiempo", peso: 50, texto: "Publicarlo con tiempo, antes de la cena.", formas: ["con tiempo", "anticipacion", "(dias|semanas|semana) antes", "antes de la cena", "temprano", "con tiempo suficiente"] },
                  ],
                  modelo: "Le agregamos en la pantalla la fecha y la hora escritas, para que nadie se confunda. Y lo publicamos con tiempo, varios días antes de la cena.",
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
            caso: "Un diácono te dice: Para el anuncio del aniversario, graba de cerca a los niños del coro mientras cantan; a los padres no hace falta preguntarles.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no se graba de cerca a los niños sin permiso de sus padres.", bien: true, explica: "A los niños no se les graba de cerca sin el permiso de sus padres." },
              { texto: "Que está bien, porque los niños cantando invitan mejor que nadie.", explica: "Aunque inviten bien, a los niños no se les graba de cerca sin el permiso de sus padres." },
              { texto: "Que los grabará de cerca, pero sin decir sus nombres en el video.", explica: "Sin decir sus nombres tampoco: a los niños no se les graba de cerca sin el permiso de sus padres." },
              { texto: "Que lo hará si el pastor lo autoriza, aunque los padres no lo sepan.", explica: "El permiso que hace falta para grabar de cerca a los niños es el de sus padres." },
            ],
            apoyo: "a los niños no se les graba de cerca sin el permiso de sus padres",
            explica: "Antes de grabar en el culto se avisa que habrá cámaras, y a los niños no se les graba de cerca sin el permiso de sus padres.",
          },
          {
            caso: "Una hermana te dice antes del culto: Vi que hoy van a grabar para el anuncio de la campaña; yo prefiero no salir en el video.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la respetaremos y cuidaremos que no salga en el video.", bien: true, explica: "A los que no quieren salir se les respeta." },
              { texto: "Que en el culto todos salen, y que no tiene de qué preocuparse.", explica: "No todos tienen que salir: a los que no quieren salir se les respeta." },
              { texto: "Que solo saldrá de lejos, y que casi no se va a notar que es ella.", explica: "Si no quiere salir, se la respeta: no sale, ni de lejos." },
              { texto: "Que se siente atrás, y si sale, no será culpa del equipo de video.", explica: "Respetarla es cuidar que no salga, no pasarle a ella la responsabilidad." },
            ],
            apoyo: "A los que no quieren salir se les respeta",
            explica: "Antes de grabar en el culto se avisa que habrá cámaras, y a los que no quieren salir se les respeta.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "También grabar un video es servicio",
            ref: "Colosenses 3:23",
            clave: {
              id: "pr-comunicaciones-3-3-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el que graba los videos de la iglesia hace su trabajo con cuidado? Usa Colosenses 3:23.",
              ideas: [
                { id: "corazon", peso: 50, texto: "Porque todo se hace de corazón, como para el Señor y no para los hombres.", formas: ["de corazon", "para el senor", "como para (senor|dios)", "no para los hombres", "para agradar a dios", "lo hago para dios"] },
                { id: "servicio", peso: 50, texto: "Porque grabar un video también es servicio, y el que hace bien su trabajo honra a Dios.", formas: ["servicio", "servir* (dios|senor)", "honra* a dios", "bien su trabajo", "trabajo bien", "hace bien", "solicito", "ministerio"] },
              ],
              modelo: "Porque todo lo que hacemos se hace de corazón, como para el Señor y no para los hombres. Grabar un video también es servicio, y el que hace bien su trabajo honra a Dios.",
            },
          },
          {
            apoyo: "Todo se hace de corazón, como para el Señor, el que es solícito en su trabajo honra a Dios, y lo que viene a la mano se hace según las fuerzas",
            ref: "Colosenses 3:23; Eclesiastés 9:10",
            clave: {
              id: "pr-comunicaciones-3-3-a7-2",
              tipo: "corta",
              pregunta: "Un voluntario dice: Total, es un video para la iglesia; no hace falta tanto cuidado. ¿Qué le respondes con lo que enseña la lección?",
              ideas: [
                { id: "corazon", peso: 50, texto: "Que todo se hace de corazón, como para el Señor y no para los hombres.", formas: ["de corazon", "para el senor", "como para (senor|dios)", "no para los hombres", "para agradar a dios", "lo hacemos para dios"] },
                { id: "fuerzas", peso: 50, texto: "Que lo que viene a la mano se hace según las fuerzas, y el que es solícito en su trabajo honra a Dios.", formas: ["fuerzas", "solicito", "honra* a dios", "bien su trabajo", "trabajo bien", "hace bien", "es servicio", "un servicio"] },
              ],
              modelo: "Le respondo que todo se hace de corazón, como para el Señor y no para los hombres. Lo que viene a la mano se hace según las fuerzas, y el que es solícito en su trabajo honra a Dios.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. La transmisión del culto
    "comunicaciones-3-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pide la Biblia en Hebreos 10:25?", reverso: "No dejar de congregarnos, como algunos tienen por costumbre.", apoyo: "La Biblia pide no dejar de congregarnos" },
              { frente: "¿A quién sirve la transmisión del culto?", reverso: "Al que no puede venir, y anima a todos a congregarse.", apoyo: "La transmisión sirve al que no puede venir, y anima a todos a congregarse" },
              { frente: "¿En qué perseveraban los primeros creyentes?", reverso: "En la doctrina de los apóstoles, la comunión, el partimiento del pan y las oraciones.", apoyo: "Los primeros creyentes «perseveraban en la doctrina de los apóstoles, en la comunión unos con otros, en el partimiento del pan y en las oraciones»" },
              { frente: "¿Cómo se vive la comunión?", reverso: "Juntos.", apoyo: "La comunión se vive juntos" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿A quiénes lleva el culto una transmisión en vivo?", reverso: "A los enfermos, a los que viajan y a los que no se animan a entrar a una iglesia.", apoyo: "Una transmisión en vivo lleva el culto a los enfermos, a los que viajan y a los que todavía no se animan a entrar a una iglesia" },
              { frente: "¿Reemplaza la transmisión el congregarse?", reverso: "No, no reemplaza el congregarse.", apoyo: "La transmisión sirve al que no puede venir, y no reemplaza el congregarse" },
              { frente: "Según el Salmo 22:22, ¿dónde se alaba a Dios?", reverso: "En medio de la congregación.", apoyo: "en medio de la congregación se alaba a Dios" },
              { frente: "¿Qué es transmitir bien, además de prender una cámara?", reverso: "Preparar, probar y cuidar a las personas.", apoyo: "transmitir bien no es solo prender una cámara: se prepara, se prueba y se cuida a las personas" },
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
            caso: "Un joven del equipo te dice: Hagamos una transmisión tan buena que ya nadie tenga que venir al templo.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la transmisión sirve al que no puede venir, y no reemplaza el congregarse.", bien: true, explica: "La transmisión sirve al que no puede venir, y no reemplaza el congregarse: la comunión se vive juntos." },
              { texto: "Que es buena idea: si la transmisión es buena, venir al templo ya no hace falta.", explica: "La Biblia pide no dejar de congregarnos: la transmisión no reemplaza el congregarse." },
              { texto: "Que mejor no transmitamos nada, para que la gente tenga que venir sí o sí al templo.", explica: "La transmisión lleva el culto a los enfermos, a los que viajan y a los que todavía no se animan a entrar a una iglesia." },
              { texto: "Que la hagamos buena, pero que se transmita solo la música y nunca la predicación.", explica: "La transmisión sirve al que no puede venir; lo que no hace es reemplazar el congregarse." },
            ],
            apoyo: "La transmisión sirve al que no puede venir, y no reemplaza el congregarse",
            ref: "Hebreos 10:25",
            explica: "La Biblia pide «no dejando de congregarnos, como algunos tienen por costumbre». La transmisión sirve al que no puede venir, y la comunión se vive juntos.",
          },
          {
            caso: "Un líder de la iglesia te dice: Desde que transmitimos, algunos ya no vienen. Mejor apagamos la transmisión para siempre.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que sirve al que no puede venir, y anima a congregarse.", bien: true, explica: "La transmisión sirve al que no puede venir, y anima a todos a congregarse." },
              { texto: "Que tiene razón: la transmisión solo vacía el templo.", explica: "La transmisión lleva el culto a los enfermos, a los que viajan y a los que todavía no se animan a entrar a una iglesia." },
              { texto: "Que no importa: si nos ven en línea, ya están en la iglesia.", explica: "La transmisión no reemplaza el congregarse: la comunión se vive juntos." },
              { texto: "Que transmitamos solo la música, para que vengan a la predicación.", explica: "La transmisión sirve al que no puede venir; a los que miran en línea se les invita con cariño a congregarse." },
            ],
            apoyo: "La transmisión sirve al que no puede venir, y anima a todos a congregarse",
            ref: "Hebreos 10:24-25",
            explica: "La transmisión lleva el culto a los que no pueden venir; no reemplaza el congregarse, y con ella se anima a todos a congregarse.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena en el tiempo la preparación de la primera transmisión, del primer momento al último.",
            eventos: [
              { texto: "Revisar el equipo, la conexión a internet y las licencias de la música", fecha: "El martes" },
              { texto: "Hacer una transmisión de prueba privada y corregir lo que falle", fecha: "El jueves" },
              { texto: "Llegar una hora antes, probar imagen y sonido y anunciar el enlace", fecha: "El domingo" },
              { texto: "Un voluntario cambia de cámara con calma y otro atiende el chat", fecha: "Durante el culto" },
              { texto: "Revisar la grabación, apuntar lo aprendido y agradecer al equipo", fecha: "Después del culto" },
            ],
            apoyo: "Se prepara con una prueba, una lista de pasos y un plan por si falla",
            explica: "El martes se revisan el equipo, la conexión y las licencias; el jueves, una prueba privada; el domingo se llega una hora antes; durante el culto se cambia de cámara con calma y se atiende el chat; y después se revisa la grabación.",
          },
          {
            consigna: "Ordena en el tiempo lo que hace el equipo de la transmisión, de la semana al domingo.",
            eventos: [
              { texto: "Revisa que la conexión tenga buena velocidad de subida", fecha: "El martes: revisar" },
              { texto: "Transmite en privado la alabanza y la predicación para probar", fecha: "El jueves: probar" },
              { texto: "Prueba el sonido de la consola una hora antes del culto", fecha: "El domingo: llegar antes" },
              { texto: "Atiende el chat y cambia de cámara con calma", fecha: "Durante el culto: cuidar" },
              { texto: "Ve la grabación e invita a congregarse a los que miraron", fecha: "Después: revisar" },
            ],
            apoyo: "Una transmisión de prueba privada, con la alabanza y la predicación, para corregir lo que falle",
            explica: "El martes se revisa la conexión; el jueves se prueba en privado; el domingo se llega antes y se prueba el sonido de la consola; durante el culto se cuida a todos; y después se revisa la grabación y se invita a congregarse.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada cosa que necesita una transmisión con lo que debe ser.",
            pares: [
              ["La imagen", "Un plano del púlpito y uno más abierto"],
              ["El sonido", "Una salida de la consola, no el micrófono de la cámara"],
              ["Internet", "Una conexión estable, probada antes del culto"],
              ["La plataforma", "El canal, con el título, la descripción y la hora anunciados"],
              ["El anfitrión del chat", "Alguien que salude, responda y ore con los que escriben"],
            ],
            apoyo: "Necesita imagen, el sonido de la consola, el programa de transmisión, una buena conexión, la plataforma y un anfitrión en el chat",
            explica: "La imagen lleva un plano del púlpito y uno más abierto; el sonido sale de la consola; internet es una conexión estable probada antes; la plataforma anuncia el título, la descripción y la hora; y el anfitrión saluda, responde y ora en el chat.",
          },
          {
            consigna: "Une cada problema de una transmisión con lo que lo evita.",
            pares: [
              ["El sonido sale del micrófono de la cámara", "Tomarlo de una salida de la consola del templo"],
              ["Internet falla y nadie lo había probado", "Una conexión estable, probada antes del culto"],
              ["Nadie sabe cuándo empieza el culto", "Anunciar en el canal el título, la descripción y la hora"],
              ["Nadie responde a los que escriben", "Un anfitrión que salude, responda y ore con ellos"],
            ],
            apoyo: "El sonido: una salida de la consola del templo, no el micrófono de la cámara",
            explica: "El sonido se toma de la consola y no de la cámara; la conexión se prueba antes del culto; en el canal se anuncian el título, la descripción y la hora; y un anfitrión atiende el chat.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Durante la transmisión no se enfoca de cerca, sin su permiso, a quien llora o pasa al altar, ni se transmite el salón de los niños",
            situacion: "Este domingo te toca manejar la cámara de la transmisión del culto, y otro voluntario atiende el chat.",
            escenas: [
              {
                id: "e1",
                narra: "Al final de la predicación, una joven pasa al altar llorando.",
                pregunta: "¿Qué haces con la cámara?",
                opciones: [
                  { texto: "Dejas un plano abierto y no la enfocas de cerca.", valor: 2, explica: "Durante la transmisión no se enfoca de cerca, sin su permiso, a quien llora o pasa al altar.", siguiente: "e2" },
                  { texto: "La enfocas de cerca: es el momento más fuerte del culto.", valor: 0, explica: "No se enfoca de cerca, sin su permiso, a quien llora o pasa al altar.", siguiente: "e1b" },
                  { texto: "Apagas la transmisión hasta que termine ese momento.", valor: 1, explica: "La cuidas, pero no hace falta cortar: basta con no enfocarla de cerca.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "En el chat, alguien escribe: ¿Quién es esa chica? Se ve muy mal.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Abres el plano y no vuelves a enfocarla de cerca.", valor: 2, explica: "Se cuida la intimidad de los que oran: no se los enfoca de cerca sin su permiso.", siguiente: "e2" },
                  { texto: "Sigues enfocándola de cerca, para que todos oren por ella.", valor: 0, explica: "No se enfoca de cerca, sin su permiso, a quien llora o pasa al altar.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Después, los niños salen a su salón, y la cámara 2 apunta a esa puerta.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Cambias de cámara: el salón de los niños no se transmite.", valor: 2, explica: "Durante la transmisión no se transmite el salón de los niños." },
                  { texto: "Dejas la cámara ahí, para que los padres vean a sus hijos.", valor: 0, explica: "No se transmite el salón de los niños: se cuida su intimidad." },
                ],
              },
              {
                id: "e3",
                narra: "En el chat, una señora escribe: Estoy en el hospital y veo el culto desde aquí. Oren por mí.",
                pregunta: "¿Qué debe hacer el anfitrión del chat?",
                opciones: [
                  { texto: "Saludarla, responderle y orar con ella.", valor: 2, explica: "El anfitrión del chat saluda, responde y ora con los que escriben." },
                  { texto: "No contestar, porque el chat no es para pedidos de oración.", valor: 0, explica: "El anfitrión del chat también ora con los que escriben." },
                  { texto: "Contestarle con un saludo automático, sin orar.", valor: 1, explica: "Saludar ayuda, pero el anfitrión también responde y ora con los que escriben." },
                ],
              },
            ],
          },
          {
            apoyo: "cuida la intimidad de los que oran y la de los niños",
            situacion: "Eres el anfitrión del chat en la transmisión del culto del domingo.",
            escenas: [
              {
                id: "e1",
                narra: "Empieza la transmisión, y van llegando mensajes al chat.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Saludas a los que escriben y les respondes.", valor: 2, explica: "El anfitrión del chat saluda, responde y ora con los que escriben.", siguiente: "e2" },
                  { texto: "Te pones a ver el culto y lees el chat cuando termine.", valor: 0, explica: "En una transmisión improvisada nadie responde a los que escriben.", siguiente: "e1b" },
                  { texto: "Escribes un saludo general y no lees los mensajes.", valor: 1, explica: "Saludar está bien, pero el anfitrión también responde y ora con los que escriben.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al final ves que un joven escribió tres veces pidiendo oración, y nadie le contestó.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le respondes, oras con él y desde ahora atiendes el chat.", valor: 2, explica: "En una transmisión preparada alguien atiende el chat, y ora con los que escriben.", siguiente: "e2" },
                  { texto: "Lo dejas así, porque el chat no es tan importante como el culto.", valor: 0, explica: "El anfitrión del chat saluda, responde y ora con los que escriben.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "La imagen se corta unos minutos, y una hermana escribe: ¡Qué mal lo hacen! ¿Quién tiene la culpa?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que pronto vuelve la imagen, con calma y sin culpar a nadie.", valor: 2, explica: "Si algo falla, calma: se vuelve a conectar sin culpar a nadie al aire." },
                  { texto: "Que la culpa es del técnico nuevo, que todavía no sabe hacer nada.", valor: 0, explica: "Si falla internet, se vuelve a conectar sin culpar a nadie al aire." },
                  { texto: "Nada: esperas a que vuelva la imagen sin escribir una palabra.", valor: 1, explica: "Esperar con calma está bien, pero el anfitrión responde a los que escriben." },
                ],
              },
              {
                id: "e3",
                narra: "Al terminar el culto, un visitante escribe: Es la primera vez que veo un culto. Me gustó.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Le agradeces y lo invitas con cariño a venir cuando pueda.", valor: 2, explica: "A los que miran en línea se les invita con cariño a congregarse cuando puedan." },
                  { texto: "Le dices que si no viene al templo, verlo en línea no le sirve.", valor: 0, explica: "A los que miran en línea se les invita con cariño, no se les reprocha." },
                  { texto: "Le das las gracias y cierras el chat sin decirle nada más a él.", valor: 1, explica: "Agradecer está bien, pero también se le invita con cariño a congregarse." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la preparación de una transmisión: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Una transmisión preparada se prueba media hora antes del culto.", verdad: true, explica: "En la improvisada, el problema se descubre cuando ya empezó el culto.", apoyo: "Preparada: se prueba media hora antes" },
              { texto: "El sonido de la transmisión se toma del micrófono de la cámara.", verdad: false, explica: "El sonido se toma de una salida de la consola del templo, no del micrófono de la cámara.", apoyo: "El sonido: una salida de la consola del templo, no el micrófono de la cámara" },
              { texto: "Una transmisión preparada tiene un plan por si falla internet.", verdad: true, explica: "Hay una lista de pasos y un plan por si falla internet; en la improvisada, todos corren cuando algo falla.", apoyo: "Preparada: hay una lista de pasos y un plan por si falla internet" },
            ],
          },
          {
            consigna: "Sobre la transmisión y los imprevistos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Si falla internet, se explica al aire de quién fue la culpa.", verdad: false, explica: "Si falla internet, se pone una imagen con un aviso y se vuelve a conectar, sin culpar a nadie al aire.", apoyo: "Paso 5, si falla internet, poner una imagen con un aviso y volver a conectar, sin culpar a nadie al aire" },
              { texto: "El programa de transmisión junta la imagen, el sonido y los textos en pantalla.", verdad: true, explica: "La computadora y el programa de transmisión juntan la imagen, el sonido y los textos en pantalla.", apoyo: "La computadora y el programa de transmisión, que juntan la imagen, el sonido y los textos en pantalla" },
              { texto: "La conexión a internet se prueba cuando el culto ya empezó.", verdad: false, explica: "Internet es una conexión estable, con buena velocidad de subida, probada antes del culto.", apoyo: "Internet: una conexión estable, con buena velocidad de subida, probada antes del culto" },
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
            apoyo: "La transmisión sirve al que no puede venir, y no reemplaza el congregarse",
            ref: "Hebreos 10:24-25",
            clave: {
              id: "pr-comunicaciones-3-4-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué la transmisión del culto no reemplaza el congregarse? Usa Hebreos 10:25 y lo que hacían los primeros creyentes.",
              ideas: [
                { id: "congregarse", peso: 50, texto: "La Biblia pide no dejar de congregarnos, y los primeros creyentes perseveraban en la comunión unos con otros.", formas: ["no dejando de congregar*", "no (dej*|dejemos|dejar) de congregar*", "persever*", "primeros creyentes", "primera iglesia", "comunion unos con otros"] },
                { id: "juntos", peso: 50, texto: "La comunión se vive juntos: la transmisión sirve al que no puede venir.", formas: ["se vive juntos", "vive* juntos", "juntos", "al que no puede venir", "los que no pueden (venir|ir|asistir)", "enfermos", "los que viajan"] },
              ],
              errores: [
                { id: "reemplaza", texto: "La transmisión no reemplaza el congregarse.", formas: ["transmision reemplaza", "(es|da) lo mismo", "es igual que (ir|estar|venir)", "ya no hace falta (ir|venir|congregar*)"], anula: "juntos" },
              ],
              modelo: "Porque la Biblia pide no dejar de congregarnos, y los primeros creyentes perseveraban en la comunión unos con otros. La comunión se vive juntos: la transmisión sirve al que no puede venir, pero no reemplaza el congregarse.",
            },
          },
          {
            apoyo: "La pantalla acerca, pero la iglesia se vive juntos",
            ref: "Hebreos 10:25; Hechos 2:42",
            clave: {
              id: "pr-comunicaciones-3-4-a7-2",
              tipo: "corta",
              pregunta: "El pastor te pide el mensaje que saldrá al final de cada transmisión para invitar a congregarse. ¿Qué escribirías, con Hebreos 10:25 y la comunión de la primera iglesia?",
              ideas: [
                { id: "congregarse", peso: 50, texto: "La Biblia pide no dejar de congregarnos, y la primera iglesia perseveraba en la comunión unos con otros.", formas: ["no dejando de congregar*", "no (dej*|dejemos|dejar|dejes) de congregar*", "persever*", "primeros creyentes", "primera iglesia", "comunion unos con otros"] },
                { id: "juntos", peso: 50, texto: "La pantalla acerca, pero la iglesia se vive juntos: se invita con cariño a congregarse cuando se pueda.", formas: ["se vive juntos", "vive* juntos", "juntos", "en medio de la congregacion", "(congregarte|congregarse|venir) cuando (puedas|puedan|pueda)", "te (esperamos|invitamos)"] },
              ],
              errores: [
                { id: "reemplaza", texto: "La transmisión no reemplaza el congregarse.", formas: ["transmision reemplaza", "(es|da) lo mismo", "es igual que (ir|estar|venir)", "ya no hace falta (ir|venir|congregar*)", "no hace falta que vengas", "no (tienes|necesitas) que venir"], anula: "juntos" },
              ],
              modelo: "Gracias por acompañarnos. La Biblia pide no dejar de congregarnos, y la primera iglesia perseveraba en la comunión unos con otros. La pantalla acerca, pero la iglesia se vive juntos: te invitamos con cariño a congregarte cuando puedas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Los derechos y los permisos
    "comunicaciones-3-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pide Romanos 12:17?", reverso: "Procurar lo bueno delante de todos los hombres.", apoyo: "La Biblia pide procurar lo bueno delante de todos" },
              { frente: "¿Qué cuida la iglesia, según la lección?", reverso: "Lo que publica.", apoyo: "La iglesia cuida lo que publica" },
              { frente: "Según 2 Corintios 8:21, ¿cómo procuraba Pablo hacer las cosas?", reverso: "Honradamente, delante del Señor y también delante de los hombres.", apoyo: "hacer las cosas honradamente delante del Señor y de los hombres" },
              { frente: "Según Proverbios 3:27, ¿qué también es hacer el bien?", reverso: "Darle a cada uno lo que le corresponde.", apoyo: "Darle a cada uno lo que le corresponde también es hacer el bien" },
              { frente: "Ante una duda legal, ¿qué se hace, según la lección?", reverso: "Se lee la ayuda de la plataforma o se le pregunta a un abogado.", apoyo: "ante una duda, se lee la ayuda de la plataforma o se le pregunta a un abogado" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué puede pasar si un video usa sin permiso música o imágenes ajenas?", reverso: "Que pierda el sonido, que salga de la red o que se cancele el canal.", apoyo: "Usarlas sin permiso puede quitarle el sonido a un video, sacarlo de la red o hasta hacer que se cancele el canal de la iglesia" },
              { frente: "Sobre todo, ¿qué daña usar sin permiso lo que no es nuestro?", reverso: "El testimonio.", apoyo: "Y sobre todo, daña el testimonio" },
              { frente: "¿Qué dice la frase para la vida sobre lo que publicas?", reverso: "Lo que publico, lo publico en regla.", apoyo: "Lo que publico, lo publico en regla" },
              { frente: "Según Proverbios 3:27, ¿qué no se le niega a quien es debido?", reverso: "El bien, cuando se tiene poder para hacerlo.", apoyo: "no negar el bien a quien es debido" },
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
            consigna: "Completa por qué la iglesia es cuidadosa con sus videos.",
            texto: "La iglesia cuida lo que [[publica]]: procura lo [[bueno]] delante de todos y hace las cosas honradamente, delante del Señor y de los [[hombres]].",
            distractores: ["esconde", "barato", "ángeles"],
            errores: {
              esconde: "La iglesia cuida lo que publica.",
              barato: "Romanos 12:17 pide procurar lo bueno delante de todos los hombres.",
              "ángeles": "Pablo procuraba hacer las cosas honradamente, no solo delante del Señor sino también delante de los hombres.",
            },
            apoyo: "La Biblia pide procurar lo bueno delante de todos, hacer las cosas honradamente delante del Señor y de los hombres",
            ref: "Romanos 12:17; 2 Corintios 8:21",
            explica: "«procurad lo bueno delante de todos los hombres»: la iglesia cuida lo que publica y hace las cosas honradamente, delante del Señor y de los hombres.",
          },
          {
            consigna: "Completa cómo se respeta el trabajo de otros al publicar un video.",
            texto: "Hacer el [[bien]] también es darle a cada uno lo que le corresponde, como nombrar al [[autor]] cuando la [[licencia]] lo pide.",
            distractores: ["daño", "pastor", "música"],
            errores: {
              "daño": "Darle a cada uno lo que le corresponde también es hacer el bien.",
              pastor: "El crédito: se nombra al autor cuando la licencia lo pide.",
              "música": "Se nombra al autor cuando la licencia lo pide.",
            },
            apoyo: "Darle a cada uno lo que le corresponde también es hacer el bien",
            ref: "Proverbios 3:27",
            explica: "«No te niegues a hacer el bien a quien es debido, Cuando tuvieres poder para hacerlo». Darle a cada uno lo que le corresponde, como nombrar al autor cuando la licencia lo pide, también es hacer el bien.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un reclamo de Content ID o una falta por derechos de autor? Lleva cada frase a su grupo.",
            grupos: ["Reclamo de Content ID", "Falta por derechos de autor"],
            frases: [
              { texto: "El sistema encuentra en el video algo de otro dueño", grupo: 0 },
              { texto: "Afecta a ese video: por ejemplo, lo bloquea o da sus ingresos al dueño", grupo: 0 },
              { texto: "Normalmente no es una falta", grupo: 0 },
              { texto: "Llega cuando el dueño pide quitar el video y YouTube lo acepta", grupo: 1 },
              { texto: "Cuenta contra el canal", grupo: 1 },
              { texto: "Tres en 90 días pueden hacer que se cancele el canal", grupo: 1 },
            ],
            apoyo: "En YouTube, un reclamo de Content ID afecta al video, y una falta por infracción de derechos de autor cuenta contra el canal",
            explica: "El reclamo de Content ID viene del sistema, afecta a ese video y normalmente no es una falta; la falta llega cuando el dueño pide quitar el video y YouTube lo acepta, cuenta contra el canal, y tres en 90 días pueden hacer que se cancele.",
          },
          {
            consigna: "¿Es de un reclamo de Content ID o de una falta por derechos de autor? Lleva cada frase a su grupo.",
            grupos: ["Reclamo de Content ID", "Falta por derechos de autor"],
            frases: [
              { texto: "Se resuelve quitando la canción o subiendo el video con música permitida", grupo: 0 },
              { texto: "Solo se impugna con un motivo válido", grupo: 0 },
              { texto: "Puede bloquear el video o darle sus ingresos al dueño", grupo: 0 },
              { texto: "Vence a los 90 días con el curso, si el canal tiene menos de tres", grupo: 1 },
              { texto: "Aunque se borre el video, sigue contando contra el canal", grupo: 1 },
            ],
            apoyo: "Vence a los 90 días con el Curso de Derechos de Autor, si el canal tiene menos de tres",
            explica: "El reclamo se resuelve quitando la canción o subiendo el video con música permitida, y no se impugna sin un motivo válido. La falta vence a los 90 días con el Curso de Derechos de Autor, si el canal tiene menos de tres, y borrar el video no la quita.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Un reclamo de Content ID: el sistema encuentra en el video algo de otro dueño; afecta a ese video, por ejemplo al bloquearlo o al darle sus ingresos al dueño, y normalmente no es una falta",
            titulo: "El video de los bautismos",
            relato: [
              "Tu iglesia subió a YouTube el video de los bautismos del domingo, con una canción famosa de fondo que nadie pidió permiso para usar.",
              "Al día siguiente, YouTube le puso un reclamo de Content ID. Un hermano del equipo dice: Impugnémoslo ya; seguro que no pasa nada.",
              "El pastor te pide que lo resuelvas.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Leo qué dice el reclamo y quién es el dueño de la canción.", bien: true, explica: "Paso 1, leer qué dice el reclamo y quién es el dueño de la canción." },
                  { texto: "Lo impugno enseguida, como dijo el hermano, para no perder tiempo.", explica: "No se impugna un reclamo sin un motivo válido: el dueño puede pedir que se quite el video, y eso sí puede terminar en una falta." },
                  { texto: "Borro el canal de la iglesia y abro otro nuevo, por si acaso.", explica: "Primero se lee qué dice el reclamo y quién es el dueño de la canción." },
                ],
                apoyo: "Paso 1, leer qué dice el reclamo y quién es el dueño de la canción",
                explica: "Antes de decidir nada, se lee qué dice el reclamo y quién es el dueño de la canción.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes al hermano que quiere impugnarlo?",
                opciones: [
                  { texto: "Que no se impugna si de verdad no teníamos permiso.", bien: true, explica: "Paso 2, no impugnarlo si de verdad no tenían permiso." },
                  { texto: "Que sí, porque los videos de una iglesia no pueden tener reclamos.", explica: "Impugnar sin un motivo válido puede hacer que el dueño pida quitar el video, y eso sí puede terminar en una falta." },
                  { texto: "Que sí, porque un reclamo siempre cuenta como una falta contra el canal.", explica: "Un reclamo de Content ID afecta a ese video y normalmente no es una falta." },
                ],
                apoyo: "Lo que no se hace: impugnar un reclamo sin un motivo válido, porque el dueño puede pedir que se quite el video, y eso sí puede terminar en una falta",
                explica: "Impugnar sin un motivo válido puede terminar en una falta, que cuenta contra el canal.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo pones en regla el video?",
                opciones: [
                  { texto: "Quito la canción o lo vuelvo a subir con música permitida.", bien: true, explica: "Paso 3, quitar la canción con las herramientas de YouTube, o volver a subir el video con música permitida." },
                  { texto: "Le bajo el volumen a la canción, para que casi no se oiga.", explica: "La canción se quita con las herramientas de YouTube, o se vuelve a subir el video con música permitida." },
                  { texto: "Lo dejo así, porque un reclamo no le hace nada a ese video.", explica: "Un reclamo afecta a ese video, por ejemplo al bloquearlo o al darle sus ingresos al dueño." },
                ],
                apoyo: "Paso 3, quitar la canción con las herramientas de YouTube, o volver a subir el video con música permitida",
                explica: "El reclamo se resuelve quitando la canción o subiendo el video con música permitida.",
              },
              {
                tipo: "explica",
                apoyo: "En YouTube, un reclamo de Content ID afecta al video, y una falta por infracción de derechos de autor cuenta contra el canal",
                clave: {
                  id: "pr-comunicaciones-3-5-a4-1",
                  tipo: "corta",
                  pregunta: "El hermano pregunta en qué se diferencia este reclamo de una falta por derechos de autor. ¿Qué le explicas?",
                  ideas: [
                    { id: "reclamo", peso: 50, texto: "El reclamo de Content ID afecta a ese video y normalmente no es una falta.", formas: ["reclamo afecta video", "afecta (ese|este) video", "normalmente no es falta", "no es una falta", "lo bloquea", "ingresos al dueno", "sus ingresos"] },
                    { id: "falta", peso: 50, texto: "La falta llega cuando el dueño pide quitar el video y YouTube lo acepta, y cuenta contra el canal.", formas: ["falta cuenta contra canal", "contra el canal", "dueno pide", "pide que quite", "pide quitar", "youtube acepta", "tres faltas", "90 dias"] },
                  ],
                  errores: [
                    { id: "reclamo-canal", texto: "El reclamo afecta a ese video; la que cuenta contra el canal es la falta.", formas: ["reclamo cuenta contra canal", "reclamo es falta", "reclamo cuenta como falta"], anula: "reclamo" },
                    { id: "falta-video", texto: "La falta cuenta contra el canal, no solo contra ese video.", formas: ["falta afecta video", "falta no cuenta contra canal"], anula: "falta" },
                    { id: "iguales", texto: "No son lo mismo: el reclamo afecta a ese video, y la falta cuenta contra el canal.", formas: ["son lo mismo", "es lo mismo", "son iguales"], anula: "falta" },
                  ],
                  modelo: "Le explico que el reclamo de Content ID afecta a ese video y normalmente no es una falta. La falta llega cuando el dueño pide que se quite el video y YouTube lo acepta, y cuenta contra el canal.",
                },
              },
            ],
          },
          {
            apoyo: "Una falta por infracción de derechos de autor: llega cuando el dueño pide que se quite el video y YouTube lo acepta; cuenta contra el canal",
            titulo: "Una falta en el canal de la iglesia",
            relato: [
              "Hace un mes, alguien del equipo impugnó sin motivo un reclamo de Content ID por una canción que no tenían permiso de usar.",
              "El dueño pidió que se quitara el video, YouTube lo aceptó, y hoy el canal de la iglesia tiene una falta por infracción de derechos de autor. Es la primera.",
              "Un voluntario propone: Borremos el video, y así se borra la falta.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué tiene ahora el canal?",
                opciones: [
                  { texto: "Una falta, que cuenta contra el canal.", bien: true, explica: "Cuando el dueño pide que se quite el video y YouTube lo acepta, llega una falta: cuenta contra el canal." },
                  { texto: "Un reclamo, que solo afecta a ese video y no al canal.", explica: "Esto ya no es un reclamo: el dueño pidió quitar el video y YouTube lo aceptó, y eso es una falta." },
                  { texto: "Nada, porque el video ya se quitó de YouTube.", explica: "La falta cuenta contra el canal, aunque el video ya no esté." },
                ],
                apoyo: "Una falta por infracción de derechos de autor: llega cuando el dueño pide que se quite el video y YouTube lo acepta; cuenta contra el canal",
                explica: "Impugnar sin un motivo válido llevó a que el dueño pidiera quitar el video: eso terminó en una falta.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes al voluntario que quiere borrar el video?",
                opciones: [
                  { texto: "Que borrar el video no hace que se quite la falta.", bien: true, explica: "Lo que no se hace con una falta: borrar el video creyendo que así se quita." },
                  { texto: "Que sí: al borrar el video, la falta desaparece del canal.", explica: "Borrar el video no quita la falta." },
                  { texto: "Que mejor borremos el canal entero y abramos uno nuevo.", explica: "Lo que se hace es completar el Curso de Derechos de Autor: la falta vence a los 90 días si el canal tiene menos de tres." },
                ],
                apoyo: "Borrar el video creyendo que así se quita la falta",
                explica: "Borrar el video creyendo que así se quita la falta es lo que no se hace.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué puede hacer la iglesia para que la falta venza?",
                opciones: [
                  { texto: "Completar el Curso de Derechos de Autor: vence a los 90 días.", bien: true, explica: "Una falta vence a los 90 días si se completa el Curso de Derechos de Autor y el canal tiene menos de tres." },
                  { texto: "Esperar una semana, porque las faltas vencen solas a los siete días.", explica: "La falta vence a los 90 días si se completa el Curso de Derechos de Autor." },
                  { texto: "Pedirle a YouTube que la quite, porque el canal es de una iglesia.", explica: "Lo que dice la lección es que la falta vence a los 90 días con el Curso de Derechos de Autor, si el canal tiene menos de tres." },
                ],
                apoyo: "Tres faltas en 90 días: YouTube puede cancelar el canal; una falta vence a los 90 días si se completa el Curso de Derechos de Autor y el canal tiene menos de tres",
                explica: "Con el Curso de Derechos de Autor, la falta vence a los 90 días, si el canal tiene menos de tres.",
              },
              {
                tipo: "explica",
                apoyo: "Lo que no se hace: impugnar un reclamo sin un motivo válido, porque el dueño puede pedir que se quite el video, y eso sí puede terminar en una falta",
                clave: {
                  id: "pr-comunicaciones-3-5-a4-2",
                  tipo: "corta",
                  pregunta: "¿Qué le explicas al equipo para que no vuelva a pasar, y por qué es grave llegar a tres faltas?",
                  ideas: [
                    { id: "impugnar", peso: 50, negativa: true, texto: "Que no se impugna un reclamo sin un motivo válido, porque el dueño puede pedir quitar el video y eso puede terminar en una falta.", formas: ["sin motivo", "motivo valido", "no impugn*", "no hay que impugnar*", "no (debemos|deben|debe) impugnar*", "impugn* solo (con|si)"] },
                    { id: "tres", peso: 50, texto: "Que tres faltas en 90 días pueden hacer que YouTube cancele el canal.", formas: ["tres faltas", "3 faltas", "90 dias", "noventa dias", "cancel*", "cerrar el canal", "perder el canal"] },
                  ],
                  errores: [
                    { id: "impugnar-siempre", texto: "No se impugna un reclamo sin un motivo válido.", formas: ["hay que impugnar*", "(conviene|debemos|podemos) impugnar*", "impugnar* siempre", "siempre impugn*"], anula: "impugnar" },
                  ],
                  modelo: "Les explico que no se impugna un reclamo sin un motivo válido, porque el dueño puede pedir que se quite el video, y eso puede terminar en una falta. Es grave porque tres faltas en 90 días pueden hacer que se cancele el canal.",
                },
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
            consigna: "Une cada cosa que se cuida en un video con lo que pide la lección.",
            pares: [
              ["La alabanza de un culto transmitido", "La licencia de transmisión de CCLI, si está en su catálogo"],
              ["Las imágenes y los videos ajenos", "Propios, comprados con licencia o que el autor permite usar"],
              ["Las personas que salen en el video", "Se les pide permiso para grabarlas y publicarlas"],
              ["Los niños que salen en el video", "El permiso escrito de sus padres"],
              ["El crédito", "Se nombra al autor cuando la licencia lo pide"],
            ],
            apoyo: "En un video se cuidan la música, con la licencia de transmisión de CCLI para la alabanza de su catálogo, las imágenes ajenas, el permiso de las personas y el de los padres de los niños, y el crédito",
            explica: "La alabanza de un culto transmitido se cubre con la licencia de transmisión de CCLI, si está en su catálogo; las imágenes ajenas, solo con licencia o permiso del autor; a las personas se les pide permiso; para los niños, el permiso escrito de sus padres; y se nombra al autor cuando la licencia lo pide.",
          },
          {
            consigna: "Une cada cosa que quieres usar en un video con el permiso que necesita, según la lección.",
            pares: [
              ["Una canción del catálogo de CCLI, cantada en el culto transmitido", "La licencia de transmisión de CCLI"],
              ["Las grabaciones originales y las pistas", "La versión ampliada de esa licencia"],
              ["Una canción que no es del catálogo de CCLI", "Otro permiso"],
              ["Una imagen ajena para el video", "Comprarla con licencia, o que el autor permita usarla"],
            ],
            apoyo: "La música: las canciones de la alabanza en un culto transmitido se cubren con la licencia de transmisión de CCLI, si están en su catálogo; las grabaciones originales y las pistas necesitan su versión ampliada; las canciones que no son de su catálogo necesitan otro permiso",
            explica: "Las canciones del catálogo de CCLI cantadas en un culto transmitido se cubren con la licencia de transmisión; las grabaciones originales y las pistas necesitan su versión ampliada; las canciones que no son de su catálogo necesitan otro permiso; y una imagen ajena se usa con licencia o con permiso del autor.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "El director de alabanza te dice: Ya tenemos la licencia de transmisión de CCLI, así que podemos transmitir el culto cantando sobre las pistas originales sin nada más.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que las grabaciones originales y las pistas necesitan su versión ampliada.", bien: true, explica: "La licencia de transmisión cubre las canciones de su catálogo; las grabaciones originales y las pistas necesitan su versión ampliada." },
              { texto: "Que tiene razón: con esa licencia ya está cubierto todo lo que suene en el culto.", explica: "La licencia de transmisión no cubre todo: las grabaciones originales y las pistas necesitan su versión ampliada." },
              { texto: "Que la licencia solo cubre las canciones que no están en el catálogo de CCLI.", explica: "Es al revés: cubre las de su catálogo, y las que no son de su catálogo necesitan otro permiso." },
              { texto: "Que para transmitir un culto no hace falta ninguna licencia ni permiso.", explica: "Las canciones de la alabanza en un culto transmitido se cubren con la licencia de transmisión de CCLI, si están en su catálogo." },
            ],
            apoyo: "las grabaciones originales y las pistas necesitan su versión ampliada",
            explica: "Las canciones de la alabanza en un culto transmitido se cubren con la licencia de transmisión de CCLI, si están en su catálogo; las grabaciones originales y las pistas necesitan su versión ampliada.",
          },
          {
            caso: "Una joven del equipo te dice: Para el video de la campaña encontré una foto preciosa en internet; la uso y ya, ¿verdad?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que solo si es propia, comprada con licencia o permitida por el autor.", bien: true, explica: "Las imágenes ajenas: solo las propias, las que se compran con licencia o las que el autor permite usar." },
              { texto: "Que sí: si la foto está en internet, cualquiera la puede usar en un video.", explica: "Estar en internet no la hace nuestra: se usa solo con licencia o con permiso del autor." },
              { texto: "Que la use, pero que le cambie un poco los colores para que no se note.", explica: "Cambiarle los colores no da permiso: se usa solo con licencia o con permiso del autor." },
              { texto: "Que la use sin miedo, porque un video de la iglesia no tiene esas reglas.", explica: "La iglesia procura lo bueno delante de todos: también en sus videos usa solo lo propio o lo permitido." },
            ],
            apoyo: "Las imágenes y los videos ajenos: solo los propios, los que se compran con licencia o los que el autor permite usar",
            explica: "Las imágenes ajenas se usan solo si son propias, si se compran con licencia o si el autor permite usarlas; y se nombra al autor cuando la licencia lo pide.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La Biblia pide procurar lo bueno delante de todos, hacer las cosas honradamente delante del Señor y de los hombres, y no negar el bien a quien es debido",
            ref: "Romanos 12:17; 2 Corintios 8:21",
            clave: {
              id: "pr-comunicaciones-3-5-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué la iglesia pone en regla la música, las imágenes y los permisos de sus videos? Usa Romanos 12:17.",
              ideas: [
                { id: "bueno", peso: 50, texto: "Porque la Biblia pide procurar lo bueno delante de todos y hacer las cosas honradamente, delante del Señor y de los hombres.", formas: ["lo bueno", "procura*", "honrad*", "delante de todos", "delante de los hombres", "delante del senor"] },
                { id: "testimonio", peso: 50, texto: "Porque usar sin permiso lo que no es nuestro daña el testimonio, y darle a cada uno lo que le corresponde es hacer el bien.", formas: ["testimonio", "lo que le corresponde", "a cada uno", "hacer el bien", "lo que es de otros", "lo ajeno"] },
              ],
              modelo: "Porque la Biblia pide procurar lo bueno delante de todos y hacer las cosas honradamente, delante del Señor y de los hombres. Usar sin permiso lo que no es nuestro daña el testimonio, y darle a cada uno lo que le corresponde es hacer el bien.",
            },
          },
          {
            apoyo: "Lo que publico, lo publico en regla",
            ref: "Romanos 12:17",
            clave: {
              id: "pr-comunicaciones-3-5-a7-2",
              tipo: "corta",
              pregunta: "Un voluntario nuevo pregunta por qué el equipo se toma tanto trabajo con las licencias y los permisos, si otros canales no lo hacen. ¿Qué le respondes con lo que enseña la lección?",
              ideas: [
                { id: "bueno", peso: 50, texto: "Que la iglesia procura lo bueno delante de todos y hace las cosas honradamente, no solo delante del Señor sino también delante de los hombres.", formas: ["lo bueno", "procura*", "honrad*", "delante de todos", "delante de los hombres", "tambien delante"] },
                { id: "testimonio", peso: 50, texto: "Que usar música sin permiso daña el testimonio: lo que se publica, se publica en regla.", formas: ["testimonio", "en regla", "lo que le corresponde", "a cada uno", "hacer el bien"] },
              ],
              modelo: "Le respondo que la iglesia procura lo bueno delante de todos y hace las cosas honradamente, no solo delante del Señor sino también delante de los hombres. Usar música sin permiso daña el testimonio: lo que publico, lo publico en regla.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Editar con propósito
    "comunicaciones-3-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pregunta Pablo en 1 Corintios 14:9?", reverso: "Cómo se entenderá lo que se dice, si no se da palabra bien comprensible.", apoyo: "Pablo pide palabras bien comprensibles" },
              { frente: "¿Qué dice la lección de un video claro, después de citar a Pablo?", reverso: "Que se entiende.", apoyo: "Un video claro se entiende" },
              { frente: "¿Cómo oyó cada uno a los discípulos en Pentecostés?", reverso: "En su propia lengua.", apoyo: "en Pentecostés cada uno oyó en su propia lengua" },
              { frente: "¿Para qué ayudan los subtítulos?", reverso: "Para que el mensaje llegue a más personas.", apoyo: "Los subtítulos ayudan a que el mensaje llegue a más personas" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es editar, en una sola palabra?", reverso: "Elegir.", apoyo: "Editar es elegir" },
              { frente: "¿Qué buscó el Predicador, según Eclesiastés 12:10?", reverso: "Palabras agradables y verdaderas.", apoyo: "el Predicador buscó palabras agradables y verdaderas" },
              { frente: "Además de elegir, ¿qué exige editar?", reverso: "Honestidad: no cambiar el sentido ni engañar con el título.", apoyo: "Pero editar también exige honestidad: no se cambia el sentido de lo que se dijo, ni se engaña con el título" },
              { frente: "¿Qué saca un buen editor de una hora de culto?", reverso: "El minuto que puede tocar a quien nunca vería el culto completo.", apoyo: "De una hora de culto, un buen editor saca el minuto que puede tocar a alguien que nunca vería el culto completo" },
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
            consigna: "Completa qué video se entiende y para qué sirven los subtítulos.",
            texto: "Un video [[claro]] se entiende, y los subtítulos ayudan a que el [[mensaje]] llegue a más [[personas]].",
            distractores: ["confuso", "precio", "edificios"],
            errores: {
              confuso: "Un video claro se entiende: Pablo pide palabra bien comprensible.",
              precio: "Los subtítulos ayudan a que el mensaje llegue a más personas.",
              edificios: "Los subtítulos ayudan a que el mensaje llegue a más personas: los que ven sin sonido, los que no oyen bien y los que hablan otro idioma.",
            },
            apoyo: "Los subtítulos ayudan a que el mensaje llegue a más personas",
            ref: "1 Corintios 14:9; Hechos 2:8",
            explica: "Un video claro se entiende, y los subtítulos ayudan a que el mensaje llegue a más personas: a los que ven sin sonido, a los que no oyen bien y a los que hablan otro idioma.",
          },
          {
            consigna: "Completa lo que piden 1 Corintios 14:9 y Pentecostés.",
            texto: "Pablo pide palabras que se [[entiendan]], y en Pentecostés cada uno oyó el mensaje en su propia [[lengua]].",
            distractores: ["aplaudan", "casa"],
            errores: {
              aplaudan: "Pablo pide palabra bien comprensible, para que se entienda lo que se dice.",
              casa: "En Pentecostés cada uno oyó «en nuestra lengua en la que hemos nacido».",
            },
            apoyo: "Pablo pide palabras bien comprensibles, en Pentecostés cada uno oyó en su propia lengua",
            ref: "1 Corintios 14:9; Hechos 2:8",
            explica: "Pablo pregunta: «si por la lengua no diereis palabra bien comprensible, ¿cómo se entenderá lo que decís?». Y en Pentecostés cada uno oyó a los discípulos «en nuestra lengua en la que hemos nacido».",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué hace cada parte de una edición honesta? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "corte", texto: "El corte", x: 18, y: 15 },
              { id: "sentido", texto: "Lo que el predicador quiso decir", x: 72, y: 15 },
              { id: "titulo", texto: "El título", x: 18, y: 50 },
              { id: "trata", texto: "De qué trata el video", x: 72, y: 50 },
              { id: "subtitulos", texto: "Los subtítulos", x: 18, y: 85 },
              { id: "sonido", texto: "Los que ven sin sonido", x: 72, y: 85 },
            ],
            enlaces: [
              { de: "corte", a: "sentido", relacion: "respeta" },
              { de: "titulo", a: "trata", relacion: "dice" },
              { de: "subtitulos", a: "sonido", relacion: "ayudan a" },
            ],
            distractores: ["promete", "cambia"],
            apoyo: "Honesta: el corte respeta lo que el predicador quiso decir",
            explica: "En una edición honesta, el corte respeta lo que el predicador quiso decir, el título dice de qué trata el video y los subtítulos ayudan a los que ven sin sonido.",
          },
          {
            consigna: "¿Qué hace cada paso de la edición? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "elegir", texto: "Elegir", x: 18, y: 15 },
              { id: "idea", texto: "Una sola idea clara", x: 72, y: 15 },
              { id: "cortar", texto: "Cortar", x: 18, y: 50 },
              { id: "sobra", texto: "Lo que sobra", x: 72, y: 50 },
              { id: "portada", texto: "La portada honesta", x: 18, y: 85 },
              { id: "hay", texto: "Lo que hay en el video", x: 72, y: 85 },
            ],
            enlaces: [
              { de: "elegir", a: "idea", relacion: "busca" },
              { de: "cortar", a: "sobra", relacion: "quita" },
              { de: "portada", a: "hay", relacion: "muestra" },
            ],
            distractores: ["inventa", "esconde"],
            apoyo: "Editar es elegir una idea clara, cortar lo que sobra sin cambiar el sentido, poner subtítulos, escribir un título y una portada honestos y pedir que otro lo revise",
            explica: "Elegir es buscar el momento con una sola idea clara; cortar es quitar lo que sobra, sin cambiar el sentido; y la portada honesta muestra lo que hay en el video.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Esta edición es honesta o engaña? Lleva cada frase a su grupo.",
            grupos: ["Es honesta", "Engaña"],
            frases: [
              { texto: "Corta el minuto de la ilustración, con su principio y su final", grupo: 0 },
              { texto: "Pone de título lo que de verdad enseña el video", grupo: 0 },
              { texto: "Usa de portada la cara del predicador", grupo: 0 },
              { texto: "Junta dos frases sueltas para que el pastor parezca decir otra cosa", grupo: 1 },
              { texto: "Promete en el título un milagro que el video no muestra", grupo: 1 },
              { texto: "Pone de portada una imagen escandalosa para ganar clics", grupo: 1 },
            ],
            apoyo: "Una edición honesta respeta lo que se dijo y no engaña para ganar vistas",
            explica: "Una edición honesta respeta lo que el predicador quiso decir, y su título y su portada dicen y muestran lo que hay; la que engaña une frases para que diga otra cosa, promete lo que el video no tiene o usa una imagen escandalosa para que hagan clic.",
          },
          {
            consigna: "¿Es una edición honesta o una edición que engaña? Lleva cada frase a su grupo.",
            grupos: ["Edición honesta", "Edición que engaña"],
            frases: [
              { texto: "Pone subtítulos revisados palabra por palabra", grupo: 0 },
              { texto: "Pide que otra persona lo vea antes de publicarlo", grupo: 0 },
              { texto: "Si usa la voz de alguien con inteligencia artificial, pide permiso y avisa", grupo: 0 },
              { texto: "Cambia con inteligencia artificial lo que dijo el pastor, sin avisar", grupo: 1 },
              { texto: "Corta la mitad de una frase y le cambia el sentido", grupo: 1 },
              { texto: "Pone un título que promete lo que el video no tiene", grupo: 1 },
            ],
            apoyo: "Nunca se edita a alguien para que parezca decir lo que no dijo",
            explica: "Nunca se edita a alguien para que parezca decir lo que no dijo. Si se usa su imagen o su voz de otra manera, por ejemplo con inteligencia artificial, se le pide permiso y se le avisa al que mira.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "El equipo saca un video de un minuto de la predicación del domingo. Ordena los pasos, del primero al último.",
            pasos: [
              "Elegir el momento con una idea clara y completa",
              "Cortar ese minuto, con principio y final, sin cambiar el sentido",
              "Poner los subtítulos, revisados palabra por palabra",
              "Pedirle al pastor que lo revise",
              "Publicarlo con el enlace a la predicación completa",
            ],
            apoyo: "Paso 2, cortar ese minuto, cuidando que tenga principio y final, y que no cambie el sentido",
            explica: "Primero se elige el momento con una idea clara; después se corta ese minuto sin cambiar el sentido; luego se ponen los subtítulos revisados; el pastor lo revisa y, al final, se publica con el enlace a la predicación completa.",
          },
          {
            consigna: "Vas a convertir en video corto la predicación sobre la fe. Ordena tu trabajo, del primer paso al último.",
            pasos: [
              "Ver la predicación completa y buscar una idea clara",
              "Cortar el minuto de esa idea, sin cambiarle el sentido",
              "Escribir un título honesto, que diga de qué trata",
              "Mostrárselo al pastor para que lo revise",
              "Publicarlo con la invitación al culto",
            ],
            apoyo: "Paso 5, pedirle al pastor que lo revise antes de publicarlo",
            explica: "Se ve la predicación y se elige una idea clara, se corta sin cambiar el sentido, se escribe un título honesto, el pastor lo revisa antes de publicarlo y se publica con la invitación al culto.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "el video corto lleva a la predicación completa y a la iglesia",
            situacion: "El pastor te pide sacar un video de un minuto de su predicación del domingo sobre la gratitud, para las redes de la iglesia.",
            escenas: [
              {
                id: "e1",
                narra: "Ves la predicación entera.",
                pregunta: "¿Qué momento eliges?",
                opciones: [
                  { texto: "Una ilustración con una idea clara y completa.", valor: 2, explica: "Paso 1: se elige el momento con una idea clara y completa, por ejemplo una ilustración.", siguiente: "e2" },
                  { texto: "El minuto donde empieza una idea, aunque se corte antes del final.", valor: 1, explica: "La idea es buena, pero el corte cuida que tenga principio y final.", siguiente: "e2" },
                  { texto: "Tres frases sueltas que, juntas, suenan más fuertes.", valor: 0, explica: "Unir frases puede hacer que diga otra cosa: se busca un momento con una sola idea clara.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Al juntar las tres frases, el pastor parece decir algo que él no enseñó.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vuelves a elegir un solo momento, sin cambiar el sentido.", valor: 2, explica: "Nunca se edita a alguien para que parezca decir lo que no dijo.", siguiente: "e2" },
                  { texto: "Lo dejas así, porque suena más fuerte y tendrá más vistas.", valor: 0, explica: "Una edición que engaña une frases para que diga otra cosa.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya tienes el minuto cortado. Muchos lo verán en el teléfono, sin sonido.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pones subtítulos, revisados palabra por palabra.", valor: 2, explica: "Los subtítulos son para los que ven sin sonido, para los que no oyen bien y para los que hablan otro idioma, y se revisan palabra por palabra." },
                  { texto: "Lo publicas así: el que quiera oírlo, que suba el volumen.", valor: 0, explica: "Los subtítulos ayudan a que el mensaje llegue a más personas." },
                  { texto: "Le pones subtítulos automáticos, sin revisarlos.", valor: 1, explica: "Poner subtítulos ayuda, pero se revisan palabra por palabra." },
                ],
              },
              {
                id: "e3",
                narra: "Llega la hora de publicarlo.",
                pregunta: "¿Cómo lo publicas?",
                opciones: [
                  { texto: "Con un título honesto y el enlace a la predicación completa.", valor: 2, explica: "Se escribe un título honesto, y se publica con el enlace a la predicación completa y la invitación al culto." },
                  { texto: "Con un título que promete un milagro, para que lo vean más.", valor: 0, explica: "El título es honesto: dice de qué trata el video, sin engañar para ganar vistas." },
                  { texto: "Con un título honesto, pero sin decir dónde ver la predicación.", valor: 1, explica: "El título está bien, pero el video corto lleva a la predicación completa y a la iglesia." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 3, poner los subtítulos en español, revisados palabra por palabra, y en inglés si hace falta",
            situacion: "En tu iglesia hay varias familias que hablan inglés, y te piden un video corto de la predicación del domingo sobre la esperanza.",
            escenas: [
              {
                id: "e1",
                narra: "Ya cortaste el minuto. Ahora toca poner los subtítulos.",
                pregunta: "¿Cómo los pones?",
                opciones: [
                  { texto: "En español y en inglés, revisados palabra por palabra.", valor: 2, explica: "Paso 3: los subtítulos en español, revisados palabra por palabra, y en inglés si hace falta.", siguiente: "e2" },
                  { texto: "Solo en español y sin revisarlos, porque es más rápido.", valor: 0, explica: "Los subtítulos se revisan palabra por palabra, y van en inglés si hace falta.", siguiente: "e1b" },
                  { texto: "En español y bien revisados, pero sin los de inglés.", valor: 1, explica: "Bien revisados, pero en tu iglesia también hace falta el inglés: los subtítulos son para los que hablan otro idioma.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al ver el avance, una hermana te avisa que los subtítulos tienen palabras mal escritas, y que las familias que hablan inglés no lo van a entender.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Los revisas palabra por palabra y agregas los de inglés.", valor: 2, explica: "Los subtítulos se revisan palabra por palabra, y van en inglés si hace falta.", siguiente: "e2" },
                  { texto: "Lo dejas así, porque con que se entienda un poco ya es suficiente.", valor: 0, explica: "Un video claro se entiende: los subtítulos ayudan a que el mensaje llegue a más personas.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un voluntario propone usar inteligencia artificial para que el pastor hable en inglés con su propia voz.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "Pedirle permiso al pastor y avisarle al que mira.", valor: 2, explica: "Si se usa la imagen o la voz de una persona de otra manera, por ejemplo con inteligencia artificial, se le pide permiso y se le avisa al que mira." },
                  { texto: "Hacerlo sin decir nada a nadie, para que parezca natural.", valor: 0, explica: "Se le pide permiso a la persona y se le avisa al que mira." },
                  { texto: "Hacerlo con permiso del pastor, pero sin avisar al que mira.", valor: 1, explica: "El permiso está bien, pero también se le avisa al que mira." },
                ],
              },
              {
                id: "e3",
                narra: "El video ya está listo, con su título y su portada.",
                pregunta: "¿Qué haces antes de publicarlo?",
                opciones: [
                  { texto: "Le pides al pastor que lo revise antes de publicarlo.", valor: 2, explica: "Paso 5, pedirle al pastor que lo revise antes de publicarlo." },
                  { texto: "Lo publicas ya: tú lo editaste y sabes que está bien.", valor: 0, explica: "La revisión: que otra persona lo vea antes de publicarlo." },
                  { texto: "Lo publicas y le mandas el enlace al pastor para que lo vea.", valor: 1, explica: "Que lo vea está bien, pero la revisión es antes de publicarlo." },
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
            apoyo: "Un video claro se entiende",
            ref: "1 Corintios 14:9",
            clave: {
              id: "pr-comunicaciones-3-6-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué un video de la iglesia debe ser claro para todos? Usa 1 Corintios 14:9 y lo que pasó en Pentecostés.",
              ideas: [
                { id: "claro", peso: 50, texto: "Pablo pregunta cómo se entenderá lo que se dice sin palabra bien comprensible: un video claro se entiende.", formas: ["bien comprensible", "comprensible*", "se entiend*", "se entender*", "entiendan", "como se entendera"] },
                { id: "lengua", peso: 50, texto: "En Pentecostés cada uno oyó en su propia lengua: los subtítulos ayudan a que el mensaje llegue a más personas.", formas: ["propia lengua", "su lengua", "su idioma", "otro idioma", "subtitulo*", "lengua en la que", "mas personas", "llegue a (mas|todos)"] },
              ],
              modelo: "Porque Pablo pregunta cómo se entenderá lo que decimos si no damos palabra bien comprensible: un video claro se entiende. En Pentecostés cada uno oyó en su propia lengua, y los subtítulos ayudan a que el mensaje llegue a más personas.",
            },
          },
          {
            apoyo: "Pablo pide palabras bien comprensibles",
            ref: "1 Corintios 14:9; Hechos 2:8",
            clave: {
              id: "pr-comunicaciones-3-6-a7-2",
              tipo: "corta",
              pregunta: "Un voluntario dice que poner subtítulos es perder el tiempo. ¿Qué le respondes con lo que enseña la lección?",
              ideas: [
                { id: "claro", peso: 50, texto: "Un video claro se entiende: Pablo pide palabra bien comprensible.", formas: ["bien comprensible", "comprensible*", "se entiend*", "se entender*", "entiendan", "claro"] },
                { id: "quienes", peso: 50, texto: "Los subtítulos sirven a los que ven sin sonido, a los que no oyen bien y a los que hablan otro idioma, como en Pentecostés.", formas: ["sin sonido", "no oyen bien", "oyen mal", "otro idioma", "otra lengua", "propia lengua", "pentecostes", "sordos", "mas personas"] },
              ],
              modelo: "Le respondo que un video claro se entiende, y que Pablo pide palabra bien comprensible. Los subtítulos sirven a los que ven sin sonido, a los que no oyen bien y a los que hablan otro idioma, como en Pentecostés.",
            },
          },
        ],
      },
    ],
  },
};
