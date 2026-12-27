/**
 * Las prácticas de la materia `comunicaciones-1` (especialidad). Hechas solo con lo que dice cada lección
 * (server/academia/contenido/comunicaciones-1.ts), con la guía de docs/academia-practicas.md.
 *
 * «Evangelismo en redes» no repite las actividades de «Evangelismo personal» (Nivel 2), de «Evangelismo y
 * consolidación» (Nivel 3) ni de «Evangelismo personal avanzado»: aquí la samaritana, el Areópago y el etíope se
 * practican solo desde lo que la lección enseña para las redes, en situaciones de quien lleva las redes de un ministerio
 * o evangeliza en ellas. Las lecciones no marcan nada por confirmar. La privacidad, las fotos de los niños, los permisos,
 * la ley COPPA, el 988 y el reporte de un abuso a las autoridades, como pide la ley de Texas (la lección no da un plazo en
 * horas), se preguntan solo con las palabras de la lección, sin nombrar plataformas ni herramientas que la lección no
 * nombra. No repite los ejemplos de comunicaciones-5 (COPPA, fotos, contraseñas y administradores de las cuentas).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_COMUNICACIONES_1: PracticasMateria = {
  materia: "comunicaciones-1",
  mision: {
    titulo: "La plaza de hoy: del teléfono a la mesa",
    intro: "Tu pastor te pidió formar el equipo de redes de la iglesia para anunciar a Cristo donde está la gente. Vas a recorrer todo el camino: ver por qué las redes son una plaza, conocer y escuchar a las personas antes de hablarles, publicar lo que edifica en el formato que conviene, responder con amor y acompañar a cada persona hasta la iglesia, cuidar a los niños y la privacidad con una política de redes, y medir los números con sabiduría. Repasa las seis lecciones para tener listo cada paso.",
    cierre: "Ya sabes evangelizar en las redes: hablar donde está la gente sin cambiar el mensaje, escuchar antes de hablar, publicar con gracia lo que edifica, llevar a cada persona de la pantalla a la mesa, hacerlo todo decentemente y con orden, y seguir sembrando con paciencia. Nosotros plantamos y regamos, pero Dios da el crecimiento.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. El evangelio en el mundo digital
    "comunicaciones-1-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Dónde pasa hoy mucha gente horas cada día?", reverso: "En el teléfono: ve videos, lee mensajes y conversa en las redes.", apoyo: "Hoy mucha gente pasa horas cada día en el teléfono: ve videos, lee mensajes y conversa en las redes" },
              { frente: "¿Reemplaza la iglesia el templo con una pantalla?", reverso: "No, pero puede llevar el evangelio a donde está la gente.", apoyo: "La iglesia no reemplaza el templo con una pantalla, pero puede llevar el evangelio a donde está la gente" },
              { frente: "¿Qué eran las azoteas en tiempos de Jesús?", reverso: "El lugar desde donde se anunciaba algo a todo el pueblo.", apoyo: "Las azoteas eran el lugar desde donde se anunciaba algo a todo el pueblo" },
              { frente: "En la encuesta de Pew de 2023, ¿qué plataformas usaban más los adultos?", reverso: "YouTube y Facebook.", apoyo: "YouTube y Facebook eran las plataformas más usadas por los adultos" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué era la plaza en la ciudad de Atenas?", reverso: "El lugar donde la gente se encontraba y conversaba.", apoyo: "La plaza era el lugar donde la gente se encontraba y conversaba" },
              { frente: "En la encuesta de Pew de 2023, ¿qué usaba el 54 % de los adultos hispanos?", reverso: "WhatsApp.", apoyo: "entre los adultos hispanos el 54 % usaba WhatsApp y el 49 % TikTok" },
              { frente: "¿Se comparte igual en un grupo de WhatsApp que en un video corto?", reverso: "No: cada red tiene su manera de hablar.", apoyo: "Cada red tiene su manera de hablar: no se comparte igual en un grupo de WhatsApp que en un video corto" },
              { frente: "¿Qué hacen las redes con la iglesia reunida?", reverso: "No la reemplazan: ayudan a que más personas lleguen a ella.", apoyo: "Las redes no reemplazan a la iglesia reunida: ayudan a que más personas lleguen a ella" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa el llamado a hablar donde está la gente.",
            texto: "Jesús mandó [[proclamar]] desde las [[azoteas]] lo que oímos de él, y Pablo hablaba en la plaza cada día con los que [[pasaban]].",
            distractores: ["esconder", "cuevas", "dormían"],
            errores: {
              esconder: "Jesús no mandó esconder lo que oímos de él: mandó proclamarlo desde las azoteas.",
              cuevas: "Jesús habló de las azoteas: el lugar desde donde se anunciaba algo a todo el pueblo.",
              "dormían": "Pablo hablaba en la plaza con los que pasaban: allí la gente se encontraba y conversaba.",
            },
            apoyo: "Jesús mandó proclamar desde las azoteas lo que oímos de él, y Pablo hablaba en la plaza cada día con los que pasaban",
            ref: "Mateo 10:27",
            explica: "Jesús mandó proclamar desde las azoteas lo que oímos de él, y Pablo hablaba «en la plaza cada día con los que concurrían»: los dos hablaron donde estaba la gente.",
          },
          {
            consigna: "Completa lo que hacía Pablo en Atenas.",
            texto: "Pablo [[hablaba]] cada día en la [[plaza]] con los que pasaban, y se acercaba a cada persona sin cambiar el [[mensaje]].",
            distractores: ["callaba", "azotea", "estilo"],
            errores: {
              callaba: "Pablo no se quedó callado: hablaba en la plaza cada día con los que pasaban.",
              azotea: "Las azoteas son la imagen de Jesús en Mateo 10:27; Pablo hablaba en la plaza, donde la gente se encontraba y conversaba.",
              estilo: "Pablo dijo: «a todos me he hecho de todo»; se acercaba a cada persona, pero sin cambiar el mensaje.",
            },
            apoyo: "Pablo se acercaba a cada persona sin cambiar el mensaje",
            ref: "Hechos 17:17",
            explica: "En Atenas, Pablo no se quedó solo en la sinagoga: hablaba en la plaza cada día con los que pasaban, y se acercaba a cada persona sin cambiar el mensaje.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Jesús habló de lo que dice en tinieblas y de lo que se oye al oído. ¿Dónde mandó decirlo y proclamarlo? Toca las palabras que lo dicen.",
            texto: "Lo que os digo en tinieblas, decidlo [[en la luz]]; y lo que oís al oído, proclamadlo [[desde las azoteas]]",
            apoyo: "Las azoteas eran el lugar desde donde se anunciaba algo a todo el pueblo",
            ref: "Mateo 10:27",
            explica: "Jesús mandó decir en la luz lo que dice en tinieblas, y proclamar desde las azoteas lo que se oye al oído: desde allí se anunciaba algo a todo el pueblo.",
          },
          {
            consigna: "En Atenas, Pablo no se quedó solo en la sinagoga. ¿Con quiénes hablaba en la plaza cada día? Toca las palabras que lo dicen.",
            texto: "en la plaza cada día [[con los que concurrían]]",
            apoyo: "La plaza era el lugar donde la gente se encontraba y conversaba",
            ref: "Hechos 17:17",
            explica: "Pablo hablaba «en la plaza cada día con los que concurrían»: la plaza era el lugar donde la gente se encontraba y conversaba.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une lo que pasaba en la plaza de Atenas con lo que pasa hoy en las redes.",
            pares: [
              ["Pablo hablaba con los que pasaban", "Cada publicación la ven personas que no van a la iglesia"],
              ["Había muchas voces y muchas ideas", "El evangelio compite con miles de mensajes cada día"],
              ["Unos se burlaron, otros quisieron oír más y algunos creyeron", "También habrá burlas, preguntas y personas que buscan a Dios"],
            ],
            apoyo: "En Atenas: unos se burlaron, otros quisieron oír más y algunos creyeron",
            ref: "Hechos 17:17",
            explica: "Las redes se parecen a la plaza de Atenas: cada publicación la ven personas que no van a la iglesia, el evangelio compite con miles de mensajes, y habrá burlas, preguntas y personas que buscan a Dios.",
          },
          {
            consigna: "Une cada uno con lo que dice la lección sobre las redes de hoy.",
            pares: [
              ["Mucha gente hoy", "Pasa horas cada día en el teléfono"],
              ["YouTube y Facebook", "Las más usadas por los adultos, según Pew en 2023"],
              ["WhatsApp", "La usaba el 54 % de los adultos hispanos"],
              ["Cada red", "Tiene su manera de hablar"],
            ],
            apoyo: "Hoy las redes son una plaza donde está la gente, y cada red tiene su manera de hablar",
            explica: "Mucha gente pasa horas cada día en el teléfono; según el Centro de Investigaciones Pew (2023), YouTube y Facebook eran las más usadas por los adultos, y el 54 % de los adultos hispanos usaba WhatsApp. Cada red tiene su manera de hablar.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "La iglesia El Buen Pastor quiere empezar en las redes. Ordena sus primeros pasos como enseña la lección, del primero al último.",
            pasos: [
              "Orar y escribir para qué estarán en las redes",
              "Preguntarse a quién quieren alcanzar",
              "Elegir una o dos redes donde esa gente ya está",
              "Formar un equipo pequeño con el permiso del pastor",
              "Empezar con algo sencillo y constante cada semana",
              "Responder a cada persona y, después de unos meses, revisar",
            ],
            apoyo: "La iglesia empieza con un propósito claro, sabe a quién quiere alcanzar, elige pocas redes, trabaja en equipo, publica con constancia y responde a las personas",
            explica: "Primero se ora y se escribe el propósito; después se piensa a quién alcanzar y se eligen una o dos redes; luego se forma un equipo, se publica algo sencillo y constante, y se responde a cada persona.",
          },
          {
            consigna: "Tu iglesia va a abrir sus redes. Ordena lo que hace, según la lección, del primer paso al último.",
            pasos: [
              "Escribir el propósito: anunciar a Cristo, invitar y acompañar",
              "Decidir a quién alcanzar: vecinos, familias jóvenes o quienes no hablan inglés",
              "Abrir cuenta solo en las redes donde ya está esa gente",
              "Repartir las cuentas en un equipo, y no en una sola persona",
              "Publicar cada semana un versículo y una reflexión corta",
            ],
            apoyo: "Paso 1, orar y escribir para qué estarán en las redes: anunciar a Cristo, invitar a la iglesia y acompañar a las personas",
            explica: "El propósito va primero; después, a quién se quiere alcanzar y en qué redes está esa gente; luego, un equipo con acceso a las cuentas y, al final, algo sencillo y constante cada semana.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 4, formar un equipo pequeño con el permiso del pastor, sin dejar las cuentas en manos de una sola persona",
            situacion: "Tu pastor te pide empezar las redes de la iglesia. Nadie lo ha hecho antes, y no saben por dónde empezar.",
            escenas: [
              {
                id: "e1",
                narra: "Un joven entusiasta propone: Abramos hoy mismo cuentas en todas las redes, así llegamos a todos.",
                pregunta: "¿Qué propones tú?",
                opciones: [
                  { texto: "Orar primero y escribir para qué estarán en las redes.", valor: 2, explica: "El primer paso es orar y escribir para qué estarán en las redes: anunciar a Cristo, invitar a la iglesia y acompañar a las personas.", siguiente: "e2" },
                  { texto: "Abrir todas las cuentas hoy y pensar el propósito después.", valor: 0, explica: "La iglesia empieza con un propósito claro, y elige una o dos redes en vez de abrir cuentas en todas.", siguiente: "e1b" },
                  { texto: "Abrir una sola cuenta hoy y ver después para qué servirá.", valor: 1, explica: "Elegir pocas redes está bien, pero antes se ora y se escribe para qué estarán en las redes.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes tienen cuentas en cinco redes, y nadie sabe qué publicar en cada una.",
                pregunta: "¿Qué hacen ahora?",
                opciones: [
                  { texto: "Escriben su propósito y se quedan con una o dos redes.", valor: 2, explica: "Con un propósito claro, se eligen una o dos redes donde esa gente ya está, en vez de tener cuentas en todas.", siguiente: "e2" },
                  { texto: "Publican lo mismo en las cinco redes, aunque nadie lo lea.", valor: 0, explica: "Cada red tiene su manera de hablar, y la iglesia elige pocas redes con un propósito claro.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya tienen claro para qué estarán en las redes. Ahora toca elegir dónde.",
                pregunta: "¿Cómo eligen las redes?",
                opciones: [
                  { texto: "Ven a quién quieren alcanzar y dónde está esa gente.", valor: 2, explica: "Se preguntan a quién quieren alcanzar, y eligen una o dos redes donde esa gente ya está." },
                  { texto: "Eligen la red que más le gusta a quien maneja las cuentas.", valor: 0, explica: "No se elige por gusto: se eligen las redes donde ya está la gente que se quiere alcanzar." },
                  { texto: "Eligen las dos redes con más usuarios, sin pensar en nadie.", valor: 1, explica: "Elegir pocas redes está bien, pero se eligen donde está la gente que la iglesia quiere alcanzar." },
                ],
              },
              {
                id: "e3",
                narra: "El mismo joven pide manejar él solo todas las cuentas de la iglesia.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que formarán un equipo pequeño, con el permiso del pastor.", valor: 2, explica: "Se forma un equipo pequeño con el permiso del pastor, sin dejar las cuentas en manos de una sola persona." },
                  { texto: "Que sí: así es más rápido y nadie se confunde al publicar.", valor: 0, explica: "Las cuentas no se dejan en manos de una sola persona: se forma un equipo pequeño." },
                  { texto: "Que las maneje solo, pero que le informe al pastor cada mes.", valor: 1, explica: "Informar al pastor ayuda, pero las cuentas no se dejan en manos de una sola persona." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 5, empezar con algo sencillo y constante, como un versículo y una reflexión corta cada semana",
            situacion: "Formas parte del equipo de redes de tu iglesia, con el permiso del pastor. Ya tienen su propósito escrito y una red elegida.",
            escenas: [
              {
                id: "e1",
                narra: "En la primera reunión, alguien propone publicar diez veces al día durante el primer mes.",
                pregunta: "¿Qué propones tú?",
                opciones: [
                  { texto: "Empezar con algo sencillo y constante cada semana.", valor: 2, explica: "Se empieza con algo sencillo y constante, como un versículo y una reflexión corta cada semana.", siguiente: "e2" },
                  { texto: "Publicar diez veces al día, y ver después qué pasa.", valor: 0, explica: "La lección enseña a empezar con algo sencillo y constante, como un versículo y una reflexión corta cada semana.", siguiente: "e1b" },
                  { texto: "Algo sencillo, pero solo cuando alguien tenga tiempo.", valor: 1, explica: "Sencillo está bien, pero también constante: por ejemplo, un versículo y una reflexión corta cada semana.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "A la segunda semana, el equipo está agotado y ya no sabe qué publicar.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Pasan a algo sencillo: un versículo cada semana.", valor: 2, explica: "Se empieza con algo sencillo y constante, como un versículo y una reflexión corta cada semana.", siguiente: "e2" },
                  { texto: "Dejan las redes, porque ya no tienen tiempo para tanto.", valor: 0, explica: "No hace falta dejarlas: la iglesia publica con constancia algo sencillo.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un muchacho escribe a la cuenta de la iglesia con una pregunta sobre Dios.",
                pregunta: "¿Qué hacen con su mensaje?",
                opciones: [
                  { texto: "Le responden, como a cada persona que escriba.", valor: 2, explica: "Parte de los primeros pasos es responder a cada persona que escriba." },
                  { texto: "No le responden: la cuenta es solo para publicar.", valor: 0, explica: "La iglesia publica con constancia y responde a las personas." },
                  { texto: "Le responden solo si la pregunta es fácil de contestar.", valor: 0, explica: "Se responde a cada persona que escriba, no solo a algunas." },
                ],
              },
              {
                id: "e3",
                narra: "Pasaron unos meses publicando cada semana y respondiendo a cada persona.",
                pregunta: "¿Qué hacen ahora?",
                opciones: [
                  { texto: "Revisan juntos qué aprendieron en estos meses.", valor: 2, explica: "Después de unos meses se revisa qué se aprendió." },
                  { texto: "Siguen igual, sin revisar nada de lo que ha pasado.", valor: 0, explica: "Después de unos meses, la iglesia revisa qué se aprendió." },
                  { texto: "Abren cuentas en tres redes más, para crecer rápido.", valor: 0, explica: "La iglesia elige pocas redes: una o dos donde esa gente ya está." },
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
            apoyo: "Jesús mandó proclamar desde las azoteas lo que oímos de él, y Pablo hablaba en la plaza cada día con los que pasaban",
            ref: "Mateo 10:27",
            clave: {
              id: "pr-comunicaciones-1-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué enseñan Mateo 10:27 y el ejemplo de Pablo en Atenas sobre dónde anunciar el evangelio?",
              ideas: [
                { id: "azoteas", peso: 35, texto: "Jesús mandó proclamar desde las azoteas lo que oímos de él, para que lo oiga todo el pueblo.", formas: ["azotea*", "techo*", "a todo el pueblo", "proclam*", "decidlo en la luz", "decirlo en la luz", "al oido"] },
                { id: "plaza", peso: 35, texto: "Pablo hablaba en la plaza cada día con los que pasaban, donde la gente se encontraba.", formas: ["plaza*", "los que (pasaban|pasan|concurrian)", "se encontraba y conversaba", "no se quedo solo", "fuera de la sinagoga", "mercado"] },
                { id: "gente", peso: 30, texto: "Hay que hablar donde está la gente, y hoy la gente está en las redes.", formas: ["donde (esta|estan|anda|andan|vive|viven) la gente", "donde (esta|estan) las personas", "(esta|estan|pasa|pasan|anda|andan) en las redes", "(hablar|anunciar|proclamar|predicar|compartir) en las redes", "plaza de hoy", "plaza digital", "redes son una plaza"] },
              ],
              errores: [
                { id: "sinagoga", texto: "Pablo no se quedó solo en la sinagoga: hablaba en la plaza cada día con los que pasaban.", formas: ["(hablaba|predicaba|hablo|predico|estaba) solo en la sinagoga", "solamente en la sinagoga", "nunca (salio|salia) de la sinagoga"], anula: "plaza" },
              ],
              modelo: "Jesús mandó proclamar desde las azoteas lo que oímos de él, y Pablo hablaba en la plaza cada día con los que pasaban. Hay que anunciar el evangelio donde está la gente, y hoy la gente está en las redes.",
            },
          },
          {
            apoyo: "En Atenas, Pablo no se quedó solo en la sinagoga",
            ref: "Hechos 17:17",
            clave: {
              id: "pr-comunicaciones-1-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice: El evangelio se anuncia solo dentro del templo. ¿Qué le respondes con Mateo 10:27 y con el ejemplo de Pablo en Atenas?",
              ideas: [
                { id: "azoteas", peso: 40, texto: "Jesús mandó proclamar desde las azoteas lo que oímos de él, para que lo oiga todo el pueblo.", formas: ["azotea*", "techo*", "a todo el pueblo", "proclam*", "decidlo en la luz", "decirlo en la luz", "al oido"] },
                { id: "sinagoga", peso: 40, texto: "Pablo no se quedó solo en la sinagoga: hablaba en la plaza cada día con los que pasaban.", formas: ["no se quedo", "fuera de la sinagoga", "plaza*", "los que (pasaban|pasan|concurrian)", "mercado"] },
                { id: "pantalla", peso: 20, texto: "La iglesia no reemplaza el templo, pero lleva el evangelio a donde está la gente.", formas: ["no reemplaza*", "no (sustituye|cambia) el templo", "donde (esta|estan|anda|andan) la gente", "donde (esta|estan) las personas", "llev* el evangelio"] },
              ],
              errores: [
                { id: "solo-sinagoga", texto: "Pablo no se quedó solo en la sinagoga: hablaba en la plaza cada día con los que pasaban.", formas: ["(hablaba|predicaba|hablo|predico|estaba) solo en la sinagoga", "solamente en la sinagoga", "nunca (salio|salia) de la sinagoga"], anula: "sinagoga" },
              ],
              modelo: "Le respondo que Jesús mandó proclamar desde las azoteas lo que oímos de él, y que Pablo no se quedó solo en la sinagoga: hablaba en la plaza cada día con los que pasaban. La iglesia no reemplaza el templo, pero lleva el evangelio a donde está la gente.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Conocer a la gente que está en las redes
    "comunicaciones-1-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hizo Pablo antes de hablar en el Areópago?", reverso: "Observó la ciudad.", apoyo: "Antes de hablar en el Areópago, Pablo observó la ciudad" },
              { frente: "¿De qué partió Pablo para anunciarles al Dios que no conocían?", reverso: "De lo que ellos conocían.", apoyo: "Partió de lo que ellos conocían para anunciarles al Dios que no conocían" },
              { frente: "¿Qué le pasa al que no conoce a la gente?", reverso: "Termina contestando preguntas que nadie hizo.", apoyo: "el que no conoce a la gente termina contestando preguntas que nadie hizo" },
              { frente: "¿Qué necesita conocer la iglesia de las personas antes de publicar?", reverso: "Qué viven, qué preguntan y qué les duele.", apoyo: "Antes de publicar, la iglesia necesita conocer a las personas: qué viven, qué preguntan y qué les duele" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Con qué empezó Jesús la conversación con la samaritana?", reverso: "Con algo de todos los días: «Dame de beber».", apoyo: "Jesús empezó la conversación con la samaritana por algo de todos los días: «Dame de beber»" },
              { frente: "¿Cómo pide la Biblia presentar defensa de nuestra esperanza?", reverso: "Con mansedumbre y reverencia.", apoyo: "presentar defensa con mansedumbre y reverencia" },
              { frente: "¿Para qué hace la iglesia el retrato de una persona?", reverso: "Para no olvidar a quién quiere alcanzar.", apoyo: "hace el retrato de una persona para no olvidar a quién quiere alcanzar" },
              { frente: "¿Qué hace con los comentarios el que habla con la gente?", reverso: "Los escucha, pregunta y responde.", apoyo: "Hablar con: escucha, pregunta y responde" },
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
            consigna: "Antes de hablar en el Areópago, Pablo observó la ciudad. ¿Qué hizo al recorrerla? Toca las palabras que lo dicen.",
            texto: "[[pasando y mirando]] vuestros santuarios, hallé también un altar",
            apoyo: "Antes de hablar en el Areópago, Pablo observó la ciudad",
            ref: "Hechos 17:23",
            explica: "Pablo dijo: «pasando y mirando vuestros santuarios, hallé también un altar». Observó la ciudad antes de hablar.",
          },
          {
            consigna: "Pablo partió de algo que los atenienses conocían. ¿Qué halló al mirar sus santuarios? Toca las palabras que lo dicen.",
            texto: "pasando y mirando vuestros santuarios, hallé también [[un altar]]",
            apoyo: "Partió de lo que ellos conocían para anunciarles al Dios que no conocían",
            ref: "Hechos 17:23",
            explica: "Pablo halló un altar en la ciudad, y partió de lo que ellos conocían para anunciarles al Dios que no conocían.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Le habla a la gente o habla con la gente? Lleva cada frase a su grupo.",
            grupos: ["Le habla a la gente", "Habla con la gente"],
            frases: [
              { texto: "Publica lo que quiere decir", grupo: 0 },
              { texto: "Usa palabras de la iglesia sin explicarlas", grupo: 0 },
              { texto: "No lee los comentarios", grupo: 0 },
              { texto: "Contesta preguntas que nadie hizo", grupo: 0 },
              { texto: "Publica lo que responde a lo que la gente pregunta", grupo: 1 },
              { texto: "Usa palabras de todos los días", grupo: 1 },
              { texto: "Escucha, pregunta y responde", grupo: 1 },
            ],
            apoyo: "Habla con la gente y no solo le habla",
            ref: "Juan 4:7-10",
            explica: "Hablarle a la gente es publicar lo que uno quiere decir, con palabras de la iglesia y sin leer los comentarios. Hablar con la gente es responder a lo que pregunta, con palabras de todos los días: escuchar, preguntar y responder.",
          },
          {
            consigna: "Tu equipo revisa cómo trabaja en las redes. ¿Cada costumbre es hablarle a la gente o hablar con la gente? Lleva cada frase a su grupo.",
            grupos: ["Hablarle a la gente", "Hablar con la gente"],
            frases: [
              { texto: "Publicar solo los avisos que el equipo quiere dar", grupo: 0 },
              { texto: "Escribir santificación y unción sin decir qué significan", grupo: 0 },
              { texto: "Nunca abrir los comentarios de las publicaciones", grupo: 0 },
              { texto: "Preguntar a los seguidores qué les preocupa", grupo: 1 },
              { texto: "Contestar en un video lo que la gente pregunta sobre Dios", grupo: 1 },
              { texto: "Explicar la fe con palabras de todos los días", grupo: 1 },
              { texto: "Leer los comentarios y responder a cada uno", grupo: 1 },
            ],
            apoyo: "Hablar con: publica lo que responde a lo que la gente pregunta",
            ref: "Juan 4:7-10",
            explica: "Publicar solo lo que uno quiere decir, usar palabras de la iglesia sin explicarlas y no leer los comentarios es hablarle a la gente. Preguntar, responder lo que la gente pregunta y usar palabras de todos los días es hablar con ella.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una mujer comenta en una publicación de la iglesia: Desde que llegué a este país me siento muy sola.",
            pregunta: "¿Cómo le respondes, como Jesús con la samaritana?",
            opciones: [
              { texto: "Le preguntas qué vive, la escuchas y de ahí le hablas de Cristo.", bien: true, explica: "Jesús empezó por algo de todos los días y de ahí llevó a la samaritana a hablar del agua viva: hablar con la gente es escuchar, preguntar y responder." },
              { texto: "Le copias un versículo largo, sin detenerte en lo que te contó.", explica: "El que no escucha termina contestando preguntas que nadie hizo; Jesús empezó por lo que la samaritana vivía cada día." },
              { texto: "Le explicas la santificación y la unción, sin decir qué significan.", explica: "Esas son palabras de la iglesia: hablar con la gente es usar palabras de todos los días." },
              { texto: "No le contestas: lo tuyo es publicar, no leer los comentarios ajenos.", explica: "Hablarle a la gente es no leer los comentarios; hablar con ella es escuchar, preguntar y responder." },
            ],
            apoyo: "Jesús empezó la conversación con la samaritana por algo de todos los días: «Dame de beber»",
            ref: "Juan 4:7-10",
            explica: "Como Jesús con la samaritana, se empieza por lo que la persona vive cada día, se la escucha y de ahí se le habla de Cristo.",
          },
          {
            caso: "Un joven escribe en el chat de la transmisión: ¿Para qué sirve orar, si Dios ya lo sabe todo?",
            pregunta: "¿Qué haces, si quieres hablar con la gente y no solo hablarle?",
            opciones: [
              { texto: "Le respondes lo que preguntó, con mansedumbre y palabras sencillas.", bien: true, explica: "Hablar con la gente es responder a lo que pregunta, con palabras de todos los días, y la Biblia pide responder con mansedumbre." },
              { texto: "Sigues con lo que el equipo planeó decir, sin detenerte en su pregunta.", explica: "Eso es hablarle a la gente: publicar lo que uno quiere decir, no lo que la gente pregunta." },
              { texto: "Le dices que esa pregunta no se hace, que solo crea y no discuta.", explica: "La Biblia pide estar siempre preparados para responder con mansedumbre a todo el que demande razón de nuestra esperanza." },
              { texto: "Le contestas con palabras de la iglesia que él seguramente no entiende.", explica: "Hablar con la gente es usar palabras de todos los días." },
            ],
            apoyo: "Hablar con: publica lo que responde a lo que la gente pregunta",
            ref: "1 Pedro 3:15",
            explica: "La Biblia pide estar preparados para responder con mansedumbre, y hablar con la gente es responder lo que pregunta, con palabras de todos los días.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El equipo de redes de la iglesia quiere alcanzar a las madres jóvenes del barrio, y hace el retrato de una persona para pensar en ella cada vez que publique",
            titulo: "El retrato de Carlos",
            relato: [
              "El equipo de redes de tu iglesia quiere alcanzar a los hombres del barrio que llegaron hace poco de otro país y no hablan inglés.",
              "El pastor te pide que hagas el retrato de una persona, para que el equipo piense en ella cada vez que publique.",
              "Te sientas con dos hermanos del equipo a prepararlo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Por dónde empiezas el retrato?",
                opciones: [
                  { texto: "Le das un nombre y una historia: Carlos, de 35 años, albañil.", bien: true, explica: "El retrato empieza por darle un nombre y una historia a la persona." },
                  { texto: "Copias los datos de un vecino real que le escribió a la iglesia.", explica: "Nunca se usan los datos privados de alguien para armar el retrato." },
                  { texto: "Escribes primero lo que el equipo quiere decir este mes.", explica: "Eso es hablarle a la gente: el retrato empieza por darle un nombre y una historia a la persona." },
                ],
                apoyo: "Paso 1, darle un nombre y una historia",
                explica: "Con un nombre y una historia, el equipo piensa en una persona real cada vez que publica.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué escribes después en el retrato?",
                opciones: [
                  { texto: "Lo que vive y lo que pregunta sobre Dios y sobre la vida.", bien: true, explica: "El retrato dice lo que vive la persona y lo que pregunta sobre Dios, sobre la vida y sobre la iglesia." },
                  { texto: "Las palabras de la iglesia que tendría que aprender pronto.", explica: "El retrato no es para enseñarle palabras de la iglesia: dice lo que vive y lo que pregunta." },
                  { texto: "Los defectos que el equipo cree que él tendría que corregir.", explica: "El retrato sirve para pensar en personas reales, no para encasillarlas." },
                ],
                apoyo: "¿Qué vive esa persona: el trabajo, la familia, la soledad, la migración, las deudas, una enfermedad?",
                explica: "Después se escribe lo que vive, como el trabajo, la soledad o la migración, y lo que pregunta sobre Dios y sobre la vida.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué anotas sobre sus redes?",
                opciones: [
                  { texto: "Qué red usa y a qué hora del día suele mirarla.", bien: true, explica: "El retrato anota qué red usa la persona y a qué hora la mira." },
                  { texto: "Cuántos seguidores tiene en cada una de sus cuentas.", explica: "El retrato no cuenta seguidores: anota qué red usa la persona y a qué hora la mira." },
                  { texto: "Su usuario y su número, para escribirle sin que lo sepa.", explica: "Nunca se usan los datos privados de alguien para armar el retrato." },
                ],
                apoyo: "¿Qué red usa, y a qué hora la mira?",
                explica: "Saber qué red usa y a qué hora la mira ayuda a publicar donde y cuando esa persona está.",
              },
              {
                tipo: "situacion",
                pregunta: "El retrato ya está escrito. ¿Qué haces antes de usarlo?",
                opciones: [
                  { texto: "Preguntas a hombres de la iglesia si se parece a lo que viven.", bien: true, explica: "Se pregunta a personas reales de la iglesia si el retrato se parece a lo que viven, y se corrige." },
                  { texto: "Lo usan tal cual, porque el equipo ya sabe cómo son esos hombres.", explica: "El retrato se revisa con personas reales: se les pregunta si se parece a lo que viven, y se corrige." },
                  { texto: "Lo publican en las redes, para que Carlos se reconozca en él.", explica: "El retrato es una ayuda del equipo para pensar en personas reales cuando publica." },
                ],
                apoyo: "si el retrato se parece a lo que viven, y corregirlo",
                explica: "Antes de usarlo, se pregunta a personas reales de la iglesia si el retrato se parece a lo que viven, y se corrige.",
              },
              {
                tipo: "explica",
                apoyo: "El retrato sirve para pensar en personas reales, no para encasillarlas",
                clave: {
                  id: "pr-comunicaciones-1-2-a5-1",
                  tipo: "corta",
                  pregunta: "¿Para qué le servirá el retrato de Carlos al equipo, y qué cuidados tendrán al armarlo?",
                  ideas: [
                    { id: "pensar", peso: 50, texto: "Sirve para pensar en él cada vez que publican, sin olvidar a quién quieren alcanzar.", formas: ["pensar en (el|ella|ellos|carlos|personas|persona|hombres)", "cada vez que (publica|publicamos|publican|publique|publiquen|publiquemos)", "no olvidar", "sin olvidar", "a quien (quiere|queremos|quieren) alcanzar", "personas reales"] },
                    { id: "cuidado", peso: 50, negativa: true, texto: "No es para encasillarlo: nunca se usan los datos privados de nadie, y se escucha también a los que piensan distinto.", formas: ["(no|sin|nunca) encasill*", "no para encasill*", "(no|sin|nunca) (usar|usamos|usaremos|usan|usa|uso|tomar|tomamos|tomaremos|copiar|copiamos) (los|sus) datos", "(no|sin|nunca) (usar|usamos|usaremos|usan|usa|uso|tomar|tomamos|tomaremos|copiar|copiamos) datos", "datos privados de nadie", "ningun dato privado", "piensan distinto", "piensan diferente", "piensan de otra manera"] },
                  ],
                  errores: [
                    { id: "encasillar", texto: "El retrato sirve para pensar en personas reales, no para encasillarlas.", formas: ["(sirve|usa|usar|usamos|usaremos) para encasill*"], anula: "cuidado" },
                    { id: "datos", texto: "Nunca se usan los datos privados de alguien para armar el retrato.", formas: ["(usar|usamos|usaremos|usan|copiar|copiamos|tomar|tomamos) (sus|los) datos privados"], anula: "cuidado" },
                  ],
                  modelo: "Nos servirá para pensar en Carlos cada vez que publiquemos, sin olvidar a quién queremos alcanzar. No es para encasillarlo: nunca usaremos los datos privados de nadie y escucharemos también a los que piensan distinto.",
                },
              },
            ],
          },
          {
            apoyo: "Nunca se usan los datos privados de alguien para armarlo",
            titulo: "El retrato de doña Marta",
            relato: [
              "Tu iglesia quiere alcanzar en las redes a las personas mayores del barrio que viven solas.",
              "El equipo de redes te pide hacer el retrato de una persona antes de planear las publicaciones del mes.",
              "Una hermana del equipo trae una idea para empezar.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "La hermana propone: Usemos los mensajes privados que nos mandó una vecina; ahí está todo. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que nunca se usan los datos privados de nadie para armarlo.", bien: true, explica: "Nunca se usan los datos privados de alguien para armar el retrato." },
                  { texto: "Que sí: así el retrato se parecerá mucho a una persona de verdad.", explica: "El retrato se parece a personas reales porque se pregunta a personas de la iglesia, no porque use datos privados." },
                  { texto: "Que está bien si la vecina nunca llega a enterarse de nada.", explica: "Nunca se usan los datos privados de alguien para armarlo, aunque nadie se entere." },
                ],
                apoyo: "Nunca se usan los datos privados de alguien para armarlo",
                explica: "El retrato se arma con un nombre y una historia, nunca con los datos privados de alguien.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezas entonces el retrato?",
                opciones: [
                  { texto: "Le das un nombre y una historia: Marta, de 70 años, viuda.", bien: true, explica: "El retrato empieza por darle un nombre y una historia a la persona." },
                  { texto: "Escribes los temas que la iglesia quiere publicar este mes.", explica: "Eso es hablarle a la gente: el retrato empieza por darle un nombre y una historia." },
                  { texto: "Anotas cuántos seguidores nuevos tuvo la página de la iglesia.", explica: "El retrato no mira a la iglesia, sino a la persona: su nombre, su historia, lo que vive y lo que pregunta." },
                ],
                apoyo: "Paso 1, darle un nombre y una historia",
                explica: "Con un nombre y una historia, el equipo piensa en una persona real cada vez que publica.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué palabras usarás en las publicaciones pensadas para Marta?",
                opciones: [
                  { texto: "Palabras de todos los días, que ella entienda.", bien: true, explica: "Hablar con la gente es usar palabras de todos los días." },
                  { texto: "Palabras como santificación y unción, sin explicarlas.", explica: "Esas son palabras de la iglesia: hablar con la gente es usar palabras de todos los días." },
                  { texto: "Las palabras del equipo, aunque ella no las entienda.", explica: "Antes de publicar, la iglesia se pregunta qué palabras entiende la persona y cuáles son solo de la iglesia." },
                ],
                apoyo: "¿Qué palabras entiende, y cuáles son solo de la iglesia?",
                explica: "Antes de publicar, la iglesia se pregunta qué palabras entiende la persona, y le habla con palabras de todos los días.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué planeas publicar pensando en ella?",
                opciones: [
                  { texto: "Lo que le serviría: un versículo de ánimo y una invitación.", bien: true, explica: "Con el retrato se planea lo que le serviría a la persona." },
                  { texto: "Lo que más vistas tuvo en otras páginas, aunque no le sirva.", explica: "No se planea por las vistas: se planea lo que le serviría a la persona del retrato." },
                  { texto: "Lo que el equipo quiera decir, sin pensar en lo que ella vive.", explica: "Eso es hablarle a la gente; el retrato sirve para pensar en lo que vive la persona." },
                ],
                apoyo: "Paso 5, planear lo que le serviría",
                explica: "Con el retrato se planea lo que le serviría a la persona, como un versículo de ánimo y una invitación.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, preguntarles a madres reales de la iglesia si el retrato se parece a lo que viven, y corregirlo",
                clave: {
                  id: "pr-comunicaciones-1-2-a5-2",
                  tipo: "corta",
                  pregunta: "¿Cómo sabrás si el retrato de Marta se parece a la realidad, y para qué no se usa nunca un retrato?",
                  ideas: [
                    { id: "preguntar", peso: 50, texto: "Preguntando a personas mayores reales de la iglesia si se parece a lo que viven, y corrigiéndolo.", formas: ["pregunt* a (personas|hermanas|hermanos|mayores|abuelos|abuelas|ancianos|ancianas|gente|otras|otros|ellas|ellos|alguien|varias|varios|mujeres|hombres)", "si se parece", "corregi*", "corrijo", "corrijan", "corrigiendo"] },
                    { id: "encasillar", peso: 50, negativa: true, texto: "No se usa para encasillar a las personas: sirve para pensar en personas reales.", formas: ["(no|nunca|sin) encasill*", "no para encasill*", "(no|nunca) (usa|sirve) para encasill*", "pensar en personas reales", "personas reales"] },
                  ],
                  errores: [
                    { id: "para-encasillar", texto: "El retrato sirve para pensar en personas reales, no para encasillarlas.", formas: ["(sirve|usa|usar|usamos|usaremos) para encasill*"], anula: "encasillar" },
                  ],
                  modelo: "Preguntaré a hermanas mayores de la iglesia si el retrato se parece a lo que viven, y lo corregiré. Un retrato nunca se usa para encasillar a nadie: sirve para pensar en personas reales.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre Pablo en Atenas tiene un error. Tócala.",
            frases: [
              "Antes de hablar en el Areópago, Pablo observó la ciudad.",
              "Al mirar sus santuarios, Pablo halló un altar.",
              "Pablo partió de una idea suya, sin mirar lo que ellos conocían.",
              "Pablo les anunció al Dios que ellos no conocían.",
            ],
            malo: 2,
            correccion: "Pablo partió de lo que ellos conocían para anunciarles al Dios que no conocían.",
            apoyo: "Partió de lo que ellos conocían para anunciarles al Dios que no conocían",
            ref: "Hechos 17:22-23",
            explica: "Pablo observó la ciudad antes de hablar, halló un altar y partió de lo que ellos conocían para anunciarles al Dios que no conocían.",
          },
          {
            consigna: "Una de estas frases sobre lo que la iglesia se pregunta antes de publicar tiene un error. Tócala.",
            frases: [
              "Se pregunta a quién le habla: qué edad tiene, dónde vive y qué idioma habla.",
              "Se pregunta qué vive esa persona: el trabajo, la familia o la soledad.",
              "Se pregunta qué red usa esa persona y a qué hora la mira.",
              "Se pregunta cómo usar más palabras de la iglesia, como unción.",
            ],
            malo: 3,
            correccion: "Se pregunta qué palabras entiende la persona y cuáles son solo de la iglesia, para hablarle con palabras de todos los días.",
            apoyo: "Antes de publicar, la iglesia se pregunta a quién le habla, qué vive, qué pregunta, qué red usa y qué palabras entiende",
            explica: "Antes de publicar, la iglesia se pregunta a quién le habla, qué vive, qué pregunta, qué red usa y qué palabras entiende: no busca usar más palabras de la iglesia.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Antes de hablar en el Areópago, Pablo observó la ciudad",
            ref: "Hechos 17:22-23",
            clave: {
              id: "pr-comunicaciones-1-2-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué hay que conocer a las personas antes de publicar? Usa lo que hizo Pablo antes de hablar en el Areópago.",
              ideas: [
                { id: "observo", peso: 50, texto: "Pablo observó la ciudad antes de hablar y partió de lo que ellos conocían, un altar, para anunciarles al Dios que no conocían.", formas: ["observ*", "mir* la ciudad", "mir* (sus|los) santuarios", "recorri* la ciudad", "un altar", "el altar", "lo que conocian", "lo que ellos conocian", "parti* de lo que", "dios que no conocian", "dios no conocido"] },
                { id: "preguntas", peso: 50, texto: "Si no conocemos a la gente, contestamos preguntas que nadie hizo: hay que saber qué viven, qué preguntan y qué les duele.", formas: ["preguntas que nadie hizo", "nadie (hizo|pregunto|hace)", "(viven|vive) (preguntan|pregunta|duele)", "que les duele", "que le duele", "les duele", "lo que (sienten|necesitan|preguntan)"] },
              ],
              modelo: "Antes de hablar en el Areópago, Pablo observó la ciudad y partió de lo que ellos conocían, un altar, para anunciarles al Dios que no conocían. Si no conocemos a la gente, contestamos preguntas que nadie hizo: hay que saber qué viven, qué preguntan y qué les duele.",
            },
          },
          {
            apoyo: "Partió de lo que ellos conocían para anunciarles al Dios que no conocían",
            ref: "Hechos 17:22-23",
            clave: {
              id: "pr-comunicaciones-1-2-a7-2",
              tipo: "corta",
              pregunta: "Un hermano del equipo dice: Publiquemos lo que queremos decir; no hace falta conocer a nadie. ¿Qué le respondes con el ejemplo de Pablo en Atenas?",
              ideas: [
                { id: "observo", peso: 50, texto: "Pablo observó la ciudad antes de hablar y partió de lo que ellos conocían, un altar.", formas: ["observ*", "mir* la ciudad", "mir* (sus|los) santuarios", "recorri* la ciudad", "un altar", "el altar", "lo que conocian", "lo que ellos conocian", "parti* de lo que", "dios que no conocian"] },
                { id: "hablar", peso: 50, texto: "Hay que hablar con la gente y no solo hablarle: responder a lo que pregunta, sabiendo qué vive y qué le duele.", formas: ["(hablar|habla|hablemos|hablamos) con (gente|personas|ellos|ellas)", "no solo (hablarle|hablarles|habla)", "responde* a lo que", "lo que (gente|ellos|personas) (pregunta|preguntan)", "preguntas que nadie hizo", "que les duele", "que le duele", "(viven|vive) (preguntan|pregunta|duele)"] },
              ],
              modelo: "Le respondo que Pablo observó la ciudad antes de hablar y partió de lo que ellos conocían, un altar. Hay que hablar con la gente y no solo hablarle: publicar lo que responde a lo que pregunta, sabiendo qué vive y qué le duele.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. El contenido que edifica
    "comunicaciones-1-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿A qué se parece la palabra dicha como conviene?", reverso: "A una manzana de oro con figuras de plata.", apoyo: "La palabra dicha como conviene es una manzana de oro" },
              { frente: "Según Colosenses 4:6, ¿cómo debe ser siempre nuestra palabra?", reverso: "Con gracia, sazonada con sal.", apoyo: "la Biblia pide que hablemos siempre con gracia" },
              { frente: "¿Qué medida da Filipenses 4:8 para todo lo que publicamos?", reverso: "Lo verdadero, lo honesto, lo justo, lo puro y lo amable.", apoyo: "Filipenses 4:8 da la medida: lo verdadero, lo honesto, lo justo, lo puro y lo amable" },
              { frente: "¿Para qué sirve un video corto?", reverso: "Para contar un testimonio o explicar una idea en menos de un minuto.", apoyo: "Un video corto: para contar un testimonio o explicar una idea en menos de un minuto" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es la palabra correcta, dicha en el momento justo?", reverso: "Un regalo.", apoyo: "La palabra correcta, en el momento justo, es un regalo" },
              { frente: "¿Cómo tiene que ser lo que la iglesia comparte?", reverso: "Verdadero, claro y útil para la vida.", apoyo: "Lo que la iglesia comparte tiene que ser verdadero, claro y útil para la vida" },
              { frente: "¿Para qué sirve una transmisión en vivo?", reverso: "Para el culto o un estudio bíblico, con alguien que conversa en el chat.", apoyo: "Una transmisión en vivo: para el culto o un estudio bíblico, con alguien que conversa en el chat" },
              { frente: "¿Qué hace falta para usar una foto o una canción ajena?", reverso: "Permiso: la música, las fotos y los videos tienen dueño.", apoyo: "para usar una foto o una canción ajena hace falta permiso" },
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
            consigna: "Pablo pide cómo debe ser siempre nuestra palabra. ¿Con qué debe ir, y sazonada con qué? Toca las palabras que lo dicen.",
            texto: "Sea vuestra palabra siempre [[con gracia]], sazonada [[con sal]], para que sepáis cómo debéis responder a cada uno",
            apoyo: "la Biblia pide que hablemos siempre con gracia",
            ref: "Colosenses 4:6",
            explica: "Pablo pide: «Sea vuestra palabra siempre con gracia, sazonada con sal», para que sepamos cómo responder a cada uno.",
          },
          {
            consigna: "¿A qué se parece la palabra dicha como conviene? Toca las palabras que lo dicen.",
            texto: "[[Manzana de oro con figuras de plata]] Es la palabra dicha como conviene",
            apoyo: "La palabra correcta, en el momento justo, es un regalo",
            ref: "Proverbios 25:11",
            explica: "«Manzana de oro con figuras de plata Es la palabra dicha como conviene»: la palabra correcta, en el momento justo, es un regalo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Edifica o solo llama la atención? Lleva cada frase a su grupo.",
            grupos: ["Edifica", "Solo llama la atención"],
            frases: [
              { texto: "Dice la verdad completa", grupo: 0 },
              { texto: "Muestra a Cristo", grupo: 0 },
              { texto: "Anima y enseña", grupo: 0 },
              { texto: "Da crédito y respeta los derechos de autor", grupo: 0 },
              { texto: "Exagera o promete milagros para ganar vistas", grupo: 1 },
              { texto: "Muestra al predicador o a la iglesia", grupo: 1 },
              { texto: "Busca pelea con otros para que lo compartan", grupo: 1 },
              { texto: "Usa música o imágenes ajenas sin permiso", grupo: 1 },
            ],
            apoyo: "La iglesia publica lo que edifica y no lo que solo llama la atención",
            ref: "Filipenses 4:8",
            explica: "Lo que edifica dice la verdad completa, muestra a Cristo, anima y enseña, y respeta los derechos de autor. Lo que solo llama la atención exagera, muestra al predicador, busca pelea o usa lo ajeno sin permiso.",
          },
          {
            consigna: "Tu equipo revisa unas publicaciones. ¿Cada una edifica o solo llama la atención? Lleva cada frase a su grupo.",
            grupos: ["Edifica", "Solo llama la atención"],
            frases: [
              { texto: "Un testimonio en video, grabado con el permiso del hermano", grupo: 0 },
              { texto: "Una imagen con un versículo que anima en un día difícil", grupo: 0 },
              { texto: "Una foto ajena, usada con permiso y con su crédito", grupo: 0 },
              { texto: "Un estudio corto que enseña la fe y muestra a Cristo", grupo: 0 },
              { texto: "Un título que promete un milagro a quien comparta", grupo: 1 },
              { texto: "Un video que se burla de otra iglesia para que lo compartan", grupo: 1 },
              { texto: "Una publicación que solo muestra lo grande que es el predicador", grupo: 1 },
              { texto: "Una canción famosa de fondo, sin permiso de su dueño", grupo: 1 },
            ],
            apoyo: "Edifica: da crédito y respeta los derechos de autor",
            ref: "Filipenses 4:8",
            explica: "Edifica lo que anima y enseña, muestra a Cristo, dice la verdad y usa lo ajeno con permiso y crédito. Prometer milagros, burlarse de otros, mostrar al predicador o usar música ajena sin permiso solo llama la atención.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada formato con aquello para lo que sirve.",
            pares: [
              ["Un texto corto o una imagen con un versículo", "Para animar, y para que se comparta"],
              ["Un video corto", "Para contar un testimonio en menos de un minuto"],
              ["Una transmisión en vivo", "Para el culto o un estudio bíblico, con alguien en el chat"],
              ["Un mensaje en un grupo de WhatsApp", "Para avisar, orar juntos y cuidar a los que ya conocemos"],
            ],
            apoyo: "Cada formato sirve para algo: el texto y la imagen animan, el video corto cuenta, la transmisión reúne y el grupo de WhatsApp cuida",
            explica: "El texto y la imagen animan, el video corto cuenta, la transmisión reúne y el grupo de WhatsApp cuida a los que ya conocemos.",
          },
          {
            consigna: "Une cada mensaje con el formato que mejor le conviene.",
            pares: [
              ["Avisar que cambió la hora de la oración", "Un mensaje en el grupo de WhatsApp"],
              ["Un hermano cuenta cómo Dios lo sostuvo", "Un video corto"],
              ["El estudio bíblico del jueves", "Una transmisión en vivo"],
              ["Unas palabras de la Biblia para animar en la mañana", "Una imagen con un versículo"],
            ],
            apoyo: "Un mensaje en un grupo de WhatsApp: para avisar, orar juntos y cuidar a los que ya conocemos",
            explica: "Para avisar, el grupo de WhatsApp; para un testimonio, un video corto; para un estudio bíblico, la transmisión en vivo; y para animar, una imagen con un versículo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "El pastor te dice: Quiero que un hermano cuente en las redes cómo Dios lo sostuvo cuando perdió su trabajo.",
            pregunta: "¿Qué formato le propones?",
            opciones: [
              { texto: "Un video corto, con el permiso del hermano, de menos de un minuto.", bien: true, explica: "Un video corto sirve para contar un testimonio en menos de un minuto, y se publica con el permiso del hermano." },
              { texto: "Una transmisión en vivo de dos horas, solo con su historia.", explica: "La transmisión en vivo es para el culto o un estudio bíblico; un testimonio se cuenta en un video corto." },
              { texto: "Un mensaje en el grupo de WhatsApp de los que ya están en la iglesia.", explica: "El grupo de WhatsApp sirve para avisar, orar juntos y cuidar a los que ya conocemos; un testimonio se cuenta en un video corto." },
              { texto: "Un video con su testimonio, grabado y subido sin preguntarle nada.", explica: "El video corto conviene, pero el testimonio de un hermano se publica con su permiso." },
            ],
            apoyo: "Un video corto: para contar un testimonio o explicar una idea en menos de un minuto",
            explica: "Cada formato sirve para algo: el video corto cuenta un testimonio en menos de un minuto, y se publica con el permiso de quien lo cuenta.",
          },
          {
            caso: "Una hermana del equipo te dice: Hay que avisar a los hermanos que la oración del martes cambió de hora.",
            pregunta: "¿Qué formato conviene para ese mensaje?",
            opciones: [
              { texto: "Un mensaje en el grupo de WhatsApp de la iglesia.", bien: true, explica: "El grupo de WhatsApp sirve para avisar, orar juntos y cuidar a los que ya conocemos." },
              { texto: "Una transmisión en vivo solo para dar el nuevo horario.", explica: "La transmisión en vivo es para el culto o un estudio bíblico, con alguien que conversa en el chat." },
              { texto: "Una imagen con un versículo bonito, sin decir la nueva hora.", explica: "La imagen con un versículo sirve para animar; para avisar, conviene el grupo de WhatsApp." },
              { texto: "Un video corto con música de fondo, aunque no tenga permiso.", explica: "Para avisar conviene el grupo de WhatsApp; y la música ajena se usa solo con permiso." },
            ],
            apoyo: "Un mensaje en un grupo de WhatsApp: para avisar, orar juntos y cuidar a los que ya conocemos",
            explica: "Para avisar a los que ya conocemos conviene un mensaje en el grupo de WhatsApp: cada formato sirve para algo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "linea",
        versiones: [
          {
            consigna: "El equipo planea una semana de la serie sobre el cuidado de Dios. Ordena las publicaciones en el tiempo, de la primera a la última.",
            eventos: [
              { texto: "Una imagen con Mateo 6:26 y una pregunta: ¿qué te preocupa hoy?", fecha: "El lunes" },
              { texto: "Un video corto de un hermano que cuenta cómo Dios lo sostuvo", fecha: "El miércoles" },
              { texto: "Una invitación al culto con la hora, la dirección y una foto", fecha: "El viernes" },
              { texto: "La transmisión del culto, con alguien que responde en el chat", fecha: "El domingo" },
            ],
            apoyo: "El equipo de redes planea una semana para la serie del mes, sobre el cuidado de Dios",
            explica: "El lunes, una imagen con Mateo 6:26 y una pregunta; el miércoles, un video corto con un testimonio; el viernes, la invitación al culto; y el domingo, la transmisión con alguien que responde en el chat.",
          },
          {
            consigna: "¿Qué toca cada día en la semana de publicaciones? Ordena los hechos en el tiempo, del primero al último.",
            eventos: [
              { texto: "Se publica una pregunta, ¿qué te preocupa hoy?, con Mateo 6:26", fecha: "El lunes" },
              { texto: "Un hermano cuenta en video, con su permiso, cómo Dios lo sostuvo", fecha: "El miércoles" },
              { texto: "Se invita al culto del domingo con la hora y la dirección", fecha: "El viernes" },
              { texto: "Alguien del equipo saluda y responde en el chat del culto", fecha: "El domingo" },
            ],
            apoyo: "planea su semana con propósito y revisa cada publicación antes de subirla",
            explica: "La semana va con propósito: una pregunta el lunes, un testimonio el miércoles, la invitación el viernes y el culto en vivo el domingo, con alguien que saluda y responde en el chat.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "planea su semana con propósito y revisa cada publicación antes de subirla",
            clave: {
              id: "pr-comunicaciones-1-3-a7-1",
              tipo: "corta",
              pregunta: "Te toca planear una semana de publicaciones para la serie del mes. ¿Qué publicarías, y qué harías antes y después de publicar?",
              ideas: [
                { id: "formatos", peso: 40, texto: "Un formato para cada propósito: una imagen con un versículo, un video corto con un testimonio, una invitación y la transmisión del culto.", formas: ["imagen*", "video*", "testimonio*", "invitacion*", "invitar*", "transmision*", "transmitir", "en vivo"] },
                { id: "revisar", peso: 30, texto: "Revisar cada publicación antes de subirla: que sea verdadera, clara, con gracia y sin errores.", formas: ["revis*", "verdader*", "sin errores", "con gracia", "clara*"] },
                { id: "responder", peso: 30, texto: "Al final de la semana, leer los comentarios y los mensajes, y responder a cada persona.", formas: ["respond*", "contest*", "comentarios", "los mensajes"] },
              ],
              modelo: "El lunes, una imagen con un versículo y una pregunta; el miércoles, un video corto con un testimonio; el viernes, una invitación al culto; y el domingo, la transmisión. Revisaría cada publicación antes de subirla, y al final leería los comentarios y respondería a cada persona.",
            },
          },
          {
            apoyo: "Paso 5, revisar cada publicación antes de subirla: que sea verdadera, clara, con gracia y sin errores",
            clave: {
              id: "pr-comunicaciones-1-3-a7-2",
              tipo: "corta",
              pregunta: "Antes de subir el video del miércoles, ¿qué revisa el equipo, y qué hará al final de la semana con lo que escriba la gente?",
              ideas: [
                { id: "permiso", peso: 30, texto: "Que el hermano dio su permiso para publicar su testimonio.", formas: ["permiso", "autoriz*", "consentimiento"] },
                { id: "revisar", peso: 40, texto: "Que el video sea verdadero, claro, con gracia y sin errores.", formas: ["verdader*", "claro", "clara", "con gracia", "sin errores", "honest*", "amable"] },
                { id: "responder", peso: 30, texto: "Al final de la semana lee los comentarios y los mensajes, y responde a cada persona.", formas: ["respond*", "contest*", "comentarios", "los mensajes"] },
              ],
              modelo: "Revisa que el hermano haya dado su permiso y que el video sea verdadero, claro, con gracia y sin errores. Al final de la semana, el equipo lee los comentarios y los mensajes, y responde a cada persona.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. De la pantalla a la mesa
    "comunicaciones-1-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué les respondió Jesús a los que querían saber dónde vivía?", reverso: "«Venid y ved».", apoyo: "él les respondió: «Venid y ved»" },
              { frente: "Una publicación puede despertar una pregunta. ¿En qué crece la fe?", reverso: "En las relaciones.", apoyo: "Una publicación puede despertar una pregunta, pero la fe crece en las relaciones" },
              { frente: "¿Qué busca el evangelismo en redes, además de un me gusta?", reverso: "Una conversación, una visita y un lugar en la mesa de la iglesia.", apoyo: "busca una conversación, una visita y un lugar en la mesa de la iglesia" },
              { frente: "¿Qué le preguntó Felipe al etíope que leía a Isaías?", reverso: "«Pero ¿entiendes lo que lees?».", apoyo: "Felipe se acercó y le preguntó: «Pero ¿entiendes lo que lees?»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué hicieron los dos discípulos después de ir a ver dónde vivía Jesús?", reverso: "Se quedaron con él aquel día.", apoyo: "Fueron, y «se quedaron con él aquel día»" },
              { frente: "¿Qué necesitan muchos que leen algo de la Biblia en las redes?", reverso: "A alguien que les explique.", apoyo: "Muchos que leen algo de la Biblia en las redes también necesitan a alguien que les explique" },
              { frente: "¿Dónde se reunía la primera iglesia?", reverso: "En el templo y en las casas.", apoyo: "La primera iglesia se reunía en el templo y en las casas" },
              { frente: "¿Qué abre una publicación, y qué invita a entrar?", reverso: "La publicación abre la puerta; la relación invita a entrar.", apoyo: "Una publicación abre la puerta; una relación invita a entrar" },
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
            consigna: "Jesús les dijo a los dos discípulos: Venid y ved. Ellos fueron. ¿Qué hicieron con él aquel día? Toca las palabras que lo dicen.",
            texto: "[[se quedaron]] con él aquel día",
            apoyo: "pero la fe crece en las relaciones",
            ref: "Juan 1:39",
            explica: "Jesús les dijo «Venid y ved», y ellos «se quedaron con él aquel día»: el encuentro fue personal.",
          },
          {
            consigna: "El etíope leía a Isaías. Al acercarse, ¿qué le preguntó Felipe si hacía con lo que leía? Toca la palabra que lo dice.",
            texto: "Pero ¿[[entiendes]] lo que lees?",
            apoyo: "Muchos que leen algo de la Biblia en las redes también necesitan a alguien que les explique",
            ref: "Hechos 8:30-31",
            explica: "Felipe se acercó al etíope y le preguntó: «Pero ¿entiendes lo que lees?». Muchos que leen algo de la Biblia en las redes también necesitan a alguien que les explique.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Así se responde en las redes o así no se responde? Lleva cada frase a su grupo.",
            grupos: ["Así se responde en las redes", "Así no se responde"],
            frases: [
              { texto: "Responder los mensajes en uno o dos días", grupo: 0 },
              { texto: "Saludar por su nombre y agradecer que escribió", grupo: 0 },
              { texto: "Responder una vez con mansedumbre a quien ataca", grupo: 0 },
              { texto: "Publicar un pedido de oración solo con permiso", grupo: 0 },
              { texto: "Discutir en los comentarios hasta ganar", grupo: 1 },
              { texto: "Publicar un pedido de oración con el nombre y los detalles", grupo: 1 },
              { texto: "Conversar en privado con un menor de edad", grupo: 1 },
              { texto: "Dejar un mensaje sin respuesta durante semanas", grupo: 1 },
            ],
            apoyo: "En las redes se responde a tiempo, con amor, con paciencia, con cuidado y con prudencia, sin conversar en privado con menores",
            explica: "Se responde a tiempo, con amor, con paciencia, con cuidado y con prudencia: sin discutir en los comentarios, sin publicar pedidos de oración sin permiso y sin conversar en privado con menores.",
          },
          {
            consigna: "¿Qué manera de responder muestra cada frase: a tiempo, con paciencia o con prudencia? Lleva cada frase a su grupo.",
            grupos: ["Responder a tiempo", "Responder con paciencia", "Responder con prudencia"],
            frases: [
              { texto: "Contestar los mensajes en uno o dos días", grupo: 0 },
              { texto: "Avisar si se va a tardar más en responder", grupo: 0 },
              { texto: "No discutir en los comentarios", grupo: 1 },
              { texto: "Invitar a conversar en privado a quien ataca", grupo: 1 },
              { texto: "No conversar en privado con un menor de edad", grupo: 2 },
              { texto: "Animar a un menor a hablar con sus padres", grupo: 2 },
              { texto: "Avisar a un líder cuando escribe un menor", grupo: 2 },
            ],
            apoyo: "Con prudencia: con los menores de edad no se conversa en privado; se los anima a hablar con sus padres y se avisa a un líder",
            explica: "A tiempo es responder en uno o dos días y avisar si se va a tardar; con paciencia, no discutir y, si alguien ataca, invitarlo a conversar en privado; con prudencia, no conversar en privado con menores, animarlos a hablar con sus padres y avisar a un líder.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un usuario escribe con burla en el chat de la transmisión: Ustedes solo quieren dinero, y Dios no existe.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Le respondes una vez con mansedumbre, o lo invitas a conversar en privado.", bien: true, explica: "Con paciencia: no se discute en los comentarios; si alguien ataca, se responde una vez con mansedumbre o se lo invita a conversar en privado." },
              { texto: "Discutes con él en los comentarios hasta que acepte que no tiene razón.", explica: "En las redes no se discute en los comentarios: se responde una vez con mansedumbre." },
              { texto: "Le contestas con dureza, para que todos vean que se equivoca y se calle.", explica: "Al que ataca se le responde con mansedumbre, no con dureza." },
              { texto: "Le respondes muchas veces, cada vez con más versículos, hasta que se canse.", explica: "Con paciencia: se responde una vez con mansedumbre, sin discutir en los comentarios." },
            ],
            apoyo: "Con paciencia: no discutir en los comentarios; si alguien ataca, responder una vez con mansedumbre o invitarlo a conversar en privado",
            explica: "Con paciencia: no se discute en los comentarios; a quien ataca se le responde una vez con mansedumbre, o se le invita a conversar en privado.",
          },
          {
            caso: "Un muchacho de 13 años escribe por mensaje privado a la página de la iglesia: Quiero saber más de Jesús. ¿Me pueden escribir a solas por aquí?",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "No conversas a solas con él: lo animas a hablar con sus padres y avisas a un líder.", bien: true, explica: "Con prudencia: con los menores de edad no se conversa en privado; se los anima a hablar con sus padres y se avisa a un líder." },
              { texto: "Le escribes a solas cada noche, para que poco a poco vaya tomando confianza contigo.", explica: "Con los menores de edad no se conversa en privado." },
              { texto: "Le pides su número de teléfono para seguir hablando con él en privado y con calma.", explica: "Con los menores no se conversa en privado: se los anima a hablar con sus padres y se avisa a un líder." },
              { texto: "Le dices que vuelva cuando sea mayor de edad, y no le cuentas a nadie lo que escribió.", explica: "No se lo deja solo ni se calla: se lo anima a hablar con sus padres y se avisa a un líder." },
            ],
            apoyo: "Con prudencia: con los menores de edad no se conversa en privado; se los anima a hablar con sus padres y se avisa a un líder",
            explica: "Con prudencia: con los menores de edad no se conversa en privado; se los anima a hablar con sus padres y se avisa a un líder.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena el camino de una conversación en las redes, de la pantalla a la mesa, del primer paso al último.",
            pasos: [
              "Responder a tiempo, con su nombre y con cariño",
              "Escuchar qué le llamó la atención y qué está viviendo",
              "Contarle con sencillez quién es Jesús y ofrecerle orar",
              "Invitarla a un paso fácil: un estudio, un café o el culto",
              "Presentarla con un hermano de su edad o de su barrio",
              "Escribirle después de la primera visita y seguir a su lado",
            ],
            apoyo: "De la pantalla a la mesa: el camino de una conversación",
            explica: "El camino va así: responder a tiempo, escuchar, compartir y orar, invitar a un paso fácil, presentarla con alguien y seguir acompañando después de la primera visita.",
          },
          {
            consigna: "Un hombre escribe a las once de la noche: Vi su video y quiero saber más de Dios, pero me da vergüenza ir a una iglesia. Ordena lo que haces, del primer paso al último.",
            pasos: [
              "Responderle esa misma noche o a la mañana siguiente",
              "Preguntarle qué le llamó la atención del video, y escucharlo",
              "Compartirle quién es Jesús y ofrecerle orar por él",
              "Invitarlo a un estudio en línea, a un café con un hermano o al culto",
              "Pedirle a un hermano de su edad que le escriba antes del domingo",
              "Escribirle después de la primera visita para saber cómo le fue",
            ],
            apoyo: "Paso 6, después de la primera visita, escribirle para saber cómo le fue, y seguir acompañándolo",
            explica: "Primero se le responde a tiempo y se lo escucha; después se le comparte quién es Jesús y se lo invita a un paso fácil; un hermano de su edad le escribe antes del domingo, y después de la visita se le vuelve a escribir.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Las conversaciones con hombres las atienden hombres, y las de mujeres, mujeres, siempre desde las cuentas de la iglesia y no desde cuentas personales",
            titulo: "Un mensaje a medianoche",
            relato: [
              "Llevas las redes de tu iglesia con un equipo de hermanos y hermanas. Un jueves, cerca de la medianoche, llega un mensaje privado a la página de la iglesia.",
              "Es de Rosa, una mujer del barrio: Vi su video sobre el cuidado de Dios. Estoy pasando un tiempo difícil y quiero conocer a Dios, pero nunca he ido a una iglesia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Quién le responde a Rosa, y desde qué cuenta?",
                opciones: [
                  { texto: "Una hermana del equipo, desde la cuenta de la iglesia.", bien: true, explica: "Las conversaciones con mujeres las atienden mujeres, siempre desde las cuentas de la iglesia." },
                  { texto: "Quien la vio primero, desde su propia cuenta personal.", explica: "Se responde siempre desde las cuentas de la iglesia, y las conversaciones con mujeres las atienden mujeres." },
                  { texto: "Un hermano del equipo, desde su cuenta, para darle confianza.", explica: "Las de mujeres las atienden mujeres, y siempre desde las cuentas de la iglesia, no desde cuentas personales." },
                ],
                apoyo: "Las conversaciones con hombres las atienden hombres, y las de mujeres, mujeres",
                explica: "Las conversaciones con mujeres las atienden mujeres, siempre desde las cuentas de la iglesia y no desde cuentas personales.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cuándo y cómo le responden?",
                opciones: [
                  { texto: "Esa misma noche o a la mañana siguiente, con su nombre y con cariño.", bien: true, explica: "Se responde a tiempo y con amor: con su nombre, agradeciendo que escribió." },
                  { texto: "El domingo, cuando el equipo se reúna a revisar todos los mensajes juntos.", explica: "Se responde a tiempo: esa misma noche o a la mañana siguiente, y a más tardar en uno o dos días." },
                  { texto: "Con un mensaje automático, igual para todos, sin decir su nombre.", explica: "Con amor: se saluda a la persona por su nombre y se le agradece que escribió." },
                ],
                apoyo: "Paso 1, responderle esa misma noche o a la mañana siguiente, con su nombre y con cariño",
                explica: "Se responde a tiempo y con amor: esa misma noche o a la mañana siguiente, con su nombre y con cariño.",
              },
              {
                tipo: "situacion",
                pregunta: "Rosa contesta enseguida. ¿Qué hace ahora la hermana?",
                opciones: [
                  { texto: "Le pregunta qué le llamó la atención y qué está viviendo, y la escucha.", bien: true, explica: "Como Felipe, que se acercó al que leía sin entender, primero se pregunta y se escucha." },
                  { texto: "Le manda la dirección de la iglesia y espera que llegue sola el domingo.", explica: "Así es el seguimiento que se olvida: le manda la dirección y espera que llegue sola." },
                  { texto: "Le explica de una vez toda la doctrina, sin preguntarle nada de su vida.", explica: "Primero se escucha: se le pregunta qué le llamó la atención y qué está viviendo." },
                ],
                apoyo: "Paso 2, preguntarle qué le llamó la atención del video y qué está viviendo, y escucharlo",
                explica: "Después de responder, se le pregunta qué le llamó la atención y qué está viviendo, y se la escucha.",
              },
              {
                tipo: "situacion",
                pregunta: "Después de contarle quién es Jesús y orar por ella, ¿a qué la invitan?",
                opciones: [
                  { texto: "A un paso fácil: un café con una hermana o el culto, con alguien en la puerta.", bien: true, explica: "Se invita a un paso fácil: un estudio bíblico en línea, un café o el culto, con alguien que la reciba en la puerta." },
                  { texto: "A predicar el domingo frente a toda la iglesia, para que así pierda la vergüenza.", explica: "Se la invita a un paso fácil: un estudio bíblico en línea, un café con una hermana o el culto." },
                  { texto: "A que se una a todos los ministerios de la iglesia desde la primera semana.", explica: "Se la invita a un paso fácil, como un estudio bíblico en línea, un café o el culto, con alguien que la reciba." },
                ],
                apoyo: "Paso 4, invitarlo a un paso fácil: un estudio bíblico en línea, un café con un hermano o el culto, con alguien que lo reciba en la puerta",
                explica: "Jesús dijo venid y ved: se invita a un paso fácil, con alguien que reciba a la persona en la puerta.",
              },
              {
                tipo: "explica",
                apoyo: "Acompaña: presenta a la persona con alguien de la iglesia de su edad o de su barrio",
                clave: {
                  id: "pr-comunicaciones-1-4-a6-1",
                  tipo: "corta",
                  pregunta: "Rosa irá al culto el domingo. ¿Qué harán antes y después de su primera visita, para que pase de la pantalla a la mesa?",
                  ideas: [
                    { id: "presentar", peso: 50, texto: "Antes, presentarla con una hermana de su edad o de su barrio que le escriba antes del domingo y la espere.", formas: ["present*", "de su edad", "de su barrio", "le escriba antes", "antes del domingo", "la (espere|esperen|esperara|reciba|reciban|recibira)", "en la puerta"] },
                    { id: "seguir", peso: 50, texto: "Después, escribirle para saber cómo le fue y seguir acompañándola.", formas: ["como le fue", "segui* acompan*", "acompan*", "escribirle despues", "a su lado"] },
                  ],
                  errores: [
                    { id: "sola", texto: "El seguimiento que se olvida le manda la dirección y espera que llegue sola.", formas: ["mand* la direccion", "envi* la direccion", "llegue sola"], anula: "presentar" },
                  ],
                  modelo: "Antes del domingo la presentaremos con una hermana de su edad que le escriba y la espere en la puerta. Después de su primera visita, le escribiremos para saber cómo le fue y seguiremos acompañándola.",
                },
              },
            ],
          },
          {
            apoyo: "Si alguien habla de quitarse la vida, se busca ayuda enseguida: en los Estados Unidos se puede llamar o enviar un mensaje de texto al 988",
            titulo: "Un comentario que pide ayuda",
            relato: [
              "Llevas las redes de tu iglesia. Bajo un video corto, Julián, un joven del barrio, comenta: ¿Cómo sé si Dios me escucha? Nadie me escucha a mí.",
              "Un hermano del equipo le escribe desde la cuenta de la iglesia, y Julián empieza a contarle lo que vive.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué hace primero el hermano en la conversación?",
                opciones: [
                  { texto: "Le pregunta qué está viviendo y lo escucha con paciencia.", bien: true, explica: "Como Felipe, que se acercó al que leía sin entender, primero se pregunta y se escucha." },
                  { texto: "Le manda un estudio largo y le pide que lo lea antes de seguir.", explica: "Primero se escucha: se le pregunta qué le llamó la atención y qué está viviendo." },
                  { texto: "Le dice que esas preguntas se hacen solo dentro del templo.", explica: "Con amor: se responde lo que la persona preguntó, y se la escucha." },
                ],
                apoyo: "Preguntarle qué le llamó la atención y qué está viviendo, como Felipe, que se acercó al que leía sin entender",
                explica: "Muchos que leen algo en las redes necesitan a alguien que se acerque, les pregunte qué viven y los escuche.",
              },
              {
                tipo: "situacion",
                pregunta: "Julián escribe que a veces piensa en quitarse la vida. ¿Qué hace el hermano?",
                opciones: [
                  { texto: "Busca ayuda enseguida, llamando o enviando un texto al 988.", bien: true, explica: "Si alguien habla de quitarse la vida, se busca ayuda enseguida: en los Estados Unidos se puede llamar o enviar un mensaje de texto al 988." },
                  { texto: "Espera unos días a ver si Julián lo vuelve a decir, antes de hacer algo.", explica: "No se espera: si alguien habla de quitarse la vida, se busca ayuda enseguida." },
                  { texto: "Cambia de tema enseguida, para que Julián no se ponga más triste.", explica: "Si alguien habla de quitarse la vida, se busca ayuda enseguida; en los Estados Unidos, al 988." },
                  { texto: "Le dice que ore más, que mañana seguro se va a sentir mejor.", explica: "Si alguien habla de quitarse la vida, se busca ayuda enseguida: en los Estados Unidos se puede llamar o enviar un mensaje de texto al 988." },
                ],
                apoyo: "se busca ayuda enseguida: en los Estados Unidos se puede llamar o enviar un mensaje de texto al 988",
                explica: "Si alguien habla de quitarse la vida, se busca ayuda enseguida: en los Estados Unidos se puede llamar o enviar un mensaje de texto al 988.",
              },
              {
                tipo: "situacion",
                pregunta: "Días después, Julián dice que quiere conocer a Dios, pero le da vergüenza ir a la iglesia. ¿A qué lo invitan?",
                opciones: [
                  { texto: "A un paso fácil, como un estudio bíblico en línea o un café con un hermano.", bien: true, explica: "Se invita a un paso fácil: un estudio bíblico en línea, un café con un hermano o el culto." },
                  { texto: "A pasar al frente el próximo domingo y contar toda su historia delante de todos.", explica: "Se invita a un paso fácil: un estudio bíblico en línea, un café con un hermano o el culto." },
                  { texto: "A nada: si le da vergüenza, mejor esperar a que llegue él solo algún día.", explica: "Así es el seguimiento que se olvida; el que acompaña invita a un paso fácil." },
                ],
                apoyo: "Paso 4, invitarlo a un paso fácil",
                explica: "Al que siente vergüenza se lo invita a un paso fácil, como un estudio bíblico en línea, un café con un hermano o el culto.",
              },
              {
                tipo: "situacion",
                pregunta: "Julián acepta ir al culto el domingo. ¿Qué hacen antes de ese día?",
                opciones: [
                  { texto: "Le presentan a un hermano de su edad que le escriba y lo espere.", bien: true, explica: "Se lo presenta con un hermano de su edad que le escriba antes del domingo y lo espere." },
                  { texto: "Le mandan la dirección de la iglesia y esperan que llegue él solo.", explica: "Ese es el seguimiento que se olvida: le manda la dirección y espera que llegue sola la persona." },
                  { texto: "Le piden que llegue temprano y busque a alguien que lo atienda.", explica: "El que acompaña no lo deja buscar solo: lo presenta con un hermano de su edad que le escriba y lo espere." },
                ],
                apoyo: "Paso 5, presentarlo con un hermano de su edad que le escriba antes del domingo y lo espere",
                explica: "Antes del domingo se lo presenta con un hermano de su edad que le escriba y lo espere.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, después de la primera visita, escribirle para saber cómo le fue, y seguir acompañándolo",
                clave: {
                  id: "pr-comunicaciones-1-4-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué harán después de la primera visita de Julián, y por qué el evangelismo en redes no termina ahí?",
                  ideas: [
                    { id: "escribir", peso: 50, texto: "Escribirle después de la visita para saber cómo le fue, y seguir acompañándolo.", formas: ["como le fue", "segui* acompan*", "acompan*", "a su lado"] },
                    { id: "mesa", peso: 50, texto: "Porque la fe crece en las relaciones: se busca que pase de la pantalla a la mesa de la iglesia.", formas: ["relaciones", "relacion", "la mesa", "comunidad", "anadia cada dia", "lugar en la iglesia"] },
                  ],
                  modelo: "Le escribiremos después de su primera visita para saber cómo le fue, y seguiremos acompañándolo. El evangelismo en redes no termina ahí, porque la fe crece en las relaciones: buscamos que pase de la pantalla a la mesa de la iglesia.",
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
            apoyo: "El evangelismo en redes no termina con un me gusta: busca una conversación, una visita y un lugar en la mesa de la iglesia",
            ref: "Juan 1:39",
            clave: {
              id: "pr-comunicaciones-1-4-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el evangelismo en redes no termina con un me gusta? Usa el venid y ved de Jesús.",
              ideas: [
                { id: "relacion", peso: 50, texto: "La fe crece en las relaciones: el evangelismo en redes busca una conversación, una visita y un lugar en la mesa de la iglesia.", formas: ["relaciones", "relacion", "conversacion*", "una visita", "visit* iglesia", "la mesa", "encuentro", "en persona", "cara a cara", "comunidad"] },
                { id: "venid", peso: 50, texto: "Jesús dijo venid y ved, y los discípulos fueron y se quedaron con él aquel día.", formas: ["se quedaron", "quedarse con", "fueron con", "fueron a ver", "fueron y", "vengan y vean", "ven y ve", "ven y mira", "invit* a (ir|venir|ver|estar|conocer)", "(ir|venir) a ver", "estar con (el|jesus)", "donde vivia"] },
              ],
              modelo: "Porque la fe crece en las relaciones: el evangelismo en redes busca una conversación, una visita y un lugar en la mesa de la iglesia. Jesús dijo venid y ved, y los discípulos fueron y se quedaron con él aquel día.",
            },
          },
          {
            apoyo: "Jesús dijo venid y ved, Felipe se acercó al que leía sin entender, y el Señor añadía a la iglesia a los que se salvaban",
            ref: "Hechos 8:30-31",
            clave: {
              id: "pr-comunicaciones-1-4-a7-2",
              tipo: "corta",
              pregunta: "Un hermano del equipo dice: Si la gente ve nuestros videos, ya cumplimos. ¿Qué le respondes con Jesús y con Felipe?",
              ideas: [
                { id: "venid", peso: 40, texto: "Jesús dijo venid y ved, y los discípulos fueron y se quedaron con él.", formas: ["venid y ved", "vengan y vean", "ven y ve", "ven y mira", "se quedaron", "quedarse con", "los invito a ir"] },
                { id: "felipe", peso: 30, texto: "Felipe se acercó al etíope que leía sin entender: muchos necesitan a alguien que les explique.", formas: ["se acerco", "acercarse", "acercarnos", "acercar*", "alguien que (les|le) explique", "explic*", "entiendes lo que lees", "sin entender", "no entend*"] },
                { id: "relacion", peso: 30, texto: "Un video despierta una pregunta, pero la fe crece en las relaciones: se busca una conversación y una visita.", formas: ["relaciones", "relacion", "conversacion*", "una visita", "visit* iglesia", "la mesa", "encuentro", "en persona", "cara a cara"] },
              ],
              modelo: "Le respondo que no basta: Jesús dijo venid y ved, y Felipe se acercó al etíope que leía sin entender. Un video despierta una pregunta, pero la fe crece en las relaciones: buscamos una conversación y una visita.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Las redes de la iglesia y su política
    "comunicaciones-1-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿En nombre de quién hablan las cuentas de la iglesia?", reverso: "De toda la congregación.", apoyo: "Las cuentas de la iglesia hablan en nombre de toda la congregación" },
              { frente: "¿Con qué regla cierra Pablo su enseñanza sobre el culto?", reverso: "«pero hágase todo decentemente y con orden».", apoyo: "Pablo cierra su enseñanza sobre el culto con una regla para todo: «pero hágase todo decentemente y con orden»" },
              { frente: "¿Qué hace el avisado cuando ve el mal?", reverso: "Se esconde: prevenir también es sabiduría.", apoyo: "Prevenir también es sabiduría" },
              { frente: "En unas redes con orden, ¿qué se hace antes de publicar?", reverso: "Se revisa lo que se va a publicar.", apoyo: "Con orden: se revisa antes de publicar" },
            ],
          },
          {
            tarjetas: [
              { frente: "Sin reglas claras, ¿qué puede hacer la foto de un niño sin permiso?", reverso: "Mucho daño.", apoyo: "Si no hay reglas claras, una publicación descuidada, la foto de un niño sin permiso o una cuenta robada pueden hacer mucho daño" },
              { frente: "¿Qué pidió Jesús sobre los niños?", reverso: "«Mirad que no menospreciéis a uno de estos pequeños».", apoyo: "Jesús pidió cuidar a los niños: «Mirad que no menospreciéis a uno de estos pequeños»" },
              { frente: "¿Cómo se cuidan las cuentas de la iglesia?", reverso: "Con contraseñas largas y distintas, en un lugar seguro, y la verificación en dos pasos.", apoyo: "Cómo se cuidan las cuentas: contraseñas largas y distintas, guardadas en un lugar seguro, y la verificación en dos pasos" },
              { frente: "¿Qué no hace la iglesia con los niños en internet?", reverso: "No les abre cuentas ni les pide sus datos sin sus padres.", apoyo: "La iglesia no abre cuentas para los niños ni les pide sus datos por internet sin sus padres" },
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
            consigna: "Completa los principios bíblicos para cuidar las redes de la iglesia.",
            texto: "Todo se hace decentemente y con [[orden]], el [[avisado]] ve el mal y se [[previene]], y Jesús pide no menospreciar a los pequeños.",
            distractores: ["prisa", "simple", "descuida"],
            errores: {
              prisa: "Pablo pide que todo se haga decentemente y con orden; publicar con prisa es señal de unas redes sin orden.",
              simple: "Es el avisado el que ve el mal y se previene; los simples pasan y reciben el daño.",
              descuida: "El avisado ve el mal y se previene: prevenir también es sabiduría.",
            },
            apoyo: "Todo se hace decentemente y con orden, el avisado ve el mal y se previene",
            ref: "1 Corintios 14:40",
            explica: "Pablo pide «pero hágase todo decentemente y con orden», el avisado ve el mal y se previene, y Jesús pide no menospreciar a los pequeños: por eso las redes de la iglesia necesitan orden.",
          },
          {
            consigna: "Completa la diferencia entre unas redes sin orden y unas redes con orden.",
            texto: "En unas redes sin orden se publica con [[enojo]] o con [[prisa]]; con orden, todo se [[revisa]] antes de publicar.",
            distractores: ["calma", "cuidado", "borra"],
            errores: {
              calma: "Sin orden no se publica con calma, sino con enojo o con prisa.",
              cuidado: "Publicar con cuidado es lo de unas redes con orden; sin orden se publica con enojo o con prisa.",
              borra: "Con orden, cada publicación se revisa antes de publicarla.",
            },
            apoyo: "Con orden: se revisa antes de publicar. Sin orden: se publica con enojo o con prisa",
            ref: "1 Corintios 14:40",
            explica: "Con orden se revisa antes de publicar; sin orden se publica con enojo o con prisa. Pablo pide que todo se haga decentemente y con orden.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 2,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada tema de la política de redes con lo que dice.",
            pares: [
              ["Quién publica", "Un equipo con permiso del pastor; dos o más con acceso a cada cuenta"],
              ["Las cuentas", "Contraseñas largas y distintas, y la verificación en dos pasos"],
              ["Los niños", "Sus fotos, solo con permiso escrito de sus padres y sin su nombre"],
              ["Los adultos", "Se respeta a quien no quiere salir en una foto"],
              ["Las respuestas", "Con amor y sin discutir; lo delicado, en privado"],
            ],
            apoyo: "La política de redes de la iglesia en una mirada",
            explica: "La política dice quién publica y quién tiene acceso, cómo se cuidan las cuentas, el permiso escrito de los padres para las fotos de los niños, el respeto a quien no quiere salir y cómo se responde.",
          },
          {
            consigna: "Une cada tema de la política con la razón que da la lección.",
            pares: [
              ["Quién publica", "Para que haya orden y nadie se lleve la cuenta"],
              ["Las cuentas", "El avisado ve el mal y se previene"],
              ["Los niños", "Jesús pide no menospreciar a los pequeños"],
              ["Los pedidos de oración", "Para guardar la confianza de cada uno"],
              ["Las respuestas", "Para que las redes muestren el amor de Cristo"],
            ],
            apoyo: "Para guardar la confianza de cada uno",
            explica: "Cada regla tiene su porqué: el orden de 1 Corintios 14:40, la prudencia de Proverbios 22:3, el cuidado de los pequeños de Mateo 18:10, la confianza de cada uno y el amor de Cristo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre las fotos de los niños: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Las fotos del campamento se suben todas, con los nombres de los niños.", verdad: false, explica: "Así son unas redes sin orden; con orden, cada foto de un niño tiene el permiso de sus padres y no lleva su nombre.", apoyo: "Sin orden: se suben todas las fotos del campamento con los nombres" },
              { texto: "La foto de un niño nunca va con datos de dónde estudia o vive.", verdad: true, explica: "Sus fotos van solo con el permiso escrito de sus padres, y nunca con su nombre completo ni con datos de dónde estudian o viven.", apoyo: "nunca con su nombre completo ni con datos de dónde estudian o viven" },
              { texto: "La iglesia no abre cuentas en las redes para los niños.", verdad: true, explica: "La ley COPPA protege a los menores de 13 años, y la iglesia no abre cuentas para los niños ni les pide sus datos por internet sin sus padres.", apoyo: "La iglesia no abre cuentas para los niños ni les pide sus datos por internet sin sus padres" },
            ],
          },
          {
            consigna: "Sobre la privacidad de todos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "A quien no quiere salir en una foto, se le insiste hasta que acepte.", verdad: false, explica: "Se respeta a quien no quiere salir en una foto.", apoyo: "se respeta a quien no quiere salir en una foto" },
              { texto: "Un testimonio se publica solo con permiso, y sin detalles que expongan a nadie.", verdad: true, explica: "Los pedidos de oración y los testimonios se publican solo con permiso, y sin detalles que expongan a nadie.", apoyo: "Los pedidos de oración y los testimonios: solo con permiso, y sin detalles que expongan a nadie" },
              { texto: "La iglesia les pide a los niños sus datos por internet, sin sus padres, para mandarles avisos.", verdad: false, explica: "La iglesia no recoge datos de los niños sin sus padres: la ley COPPA protege a los menores de 13 años.", apoyo: "la iglesia no recoge datos de los niños sin sus padres" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana del ministerio de niños te dice: Subí a la página todas las fotos del campamento con los nombres de los niños, para que los papás las encuentren.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Las quitas: solo van con permiso escrito de los padres, y sin nombres.", bien: true, explica: "No se publican fotos de menores sin el permiso escrito de sus padres, y nunca con su nombre completo." },
              { texto: "Las dejas: los papás ya saben que sus hijos fueron al campamento.", explica: "Saber que fueron no es un permiso: cada foto de un niño necesita el permiso escrito de sus padres." },
              { texto: "Dejas las fotos y solo quitas los apellidos de los niños más pequeños.", explica: "Las fotos de todos los menores necesitan el permiso escrito de sus padres, y no llevan sus nombres." },
              { texto: "Agregas la escuela de cada niño, para que las familias los ubiquen mejor.", explica: "Nunca se publican datos de dónde estudian o viven los niños." },
            ],
            apoyo: "Los niños: no se publican fotos de menores sin el permiso escrito de sus padres, y nunca con su nombre completo ni con datos de dónde estudian o viven",
            explica: "Con orden, cada foto de un niño tiene el permiso escrito de sus padres, y nunca lleva su nombre completo ni datos de dónde estudia o vive.",
          },
          {
            caso: "Una hermana te dice antes del bautismo: Por favor, no quiero salir en las fotos que suban a las redes.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "Respetas lo que pide y no publicas fotos donde ella aparezca.", bien: true, explica: "Se respeta a quien no quiere salir en una foto." },
              { texto: "Le dices que en los bautismos todos salen en las fotos, sin excepción.", explica: "Se respeta a quien no quiere salir en una foto, también en un bautismo." },
              { texto: "La fotografías igual, pero de espaldas, y no le dices nada a ella.", explica: "Se respeta a quien no quiere salir en una foto: no se busca la manera de publicarla igual." },
              { texto: "Le pides que lo piense mejor, porque la foto va a quedar muy bonita.", explica: "Se respeta a quien no quiere salir en una foto, sin insistirle." },
            ],
            apoyo: "Los adultos: se respeta a quien no quiere salir en una foto, y se quita una foto si alguien lo pide",
            explica: "La política lo dice: se respeta a quien no quiere salir en una foto.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El pastor le pide al equipo de comunicaciones que escriba una política de redes de una página para presentarla a los líderes",
            titulo: "La política de una página",
            relato: [
              "Tu pastor te pide escribir, con el equipo de comunicaciones, una política de redes de una página para presentarla a los líderes.",
              "Hasta hoy, cada uno del equipo sube lo que quiere a la página, y nunca se ha hablado de las fotos de los niños.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué empieza la política?",
                opciones: [
                  { texto: "Con el propósito: anunciar a Cristo, invitar a la iglesia y cuidar a la congregación.", bien: true, explica: "La política empieza por el propósito de estar en las redes." },
                  { texto: "Con una lista de todas las redes que existen hoy y de cómo funciona cada una de ellas.", explica: "La política empieza por el propósito: anunciar a Cristo, invitar a la iglesia y cuidar a la congregación." },
                  { texto: "Con las reglas para castigar al que se equivoque al publicar algo.", explica: "La política no empieza por castigos, sino por el propósito: anunciar a Cristo, invitar y cuidar." },
                ],
                apoyo: "Paso 1, escribir el propósito: anunciar a Cristo, invitar a la iglesia y cuidar a la congregación",
                explica: "El primer paso es escribir el propósito: anunciar a Cristo, invitar a la iglesia y cuidar a la congregación.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué escribes sobre lo que se publica en la página?",
                opciones: [
                  { texto: "Quién aprueba lo que se publica y quiénes forman el equipo.", bien: true, explica: "La política nombra el equipo y quién aprueba lo que se publica: con orden, se revisa antes de publicar." },
                  { texto: "Que cada uno suba lo que quiera, sin que nadie lo revise antes.", explica: "Con orden se revisa antes de publicar: la política nombra quién aprueba lo que se publica." },
                  { texto: "Que si algo es urgente, se publique con prisa y sin aprobarlo.", explica: "Sin orden se publica con enojo o con prisa; con orden, se revisa antes de publicar." },
                  { texto: "Que lo apruebe quien tenga más seguidores en sus propias redes.", explica: "Publica un equipo con el permiso del pastor, y la política nombra quién aprueba lo que se publica." },
                ],
                apoyo: "Paso 2, nombrar el equipo, quién aprueba lo que se publica y quiénes tienen acceso a cada cuenta",
                explica: "La política nombra el equipo, quién aprueba lo que se publica y quiénes tienen acceso a cada cuenta.",
              },
              {
                tipo: "situacion",
                pregunta: "En las reglas de seguridad, ¿qué escribes además de cómo son las contraseñas?",
                opciones: [
                  { texto: "La verificación en dos pasos, y qué hacer si alguien roba una cuenta.", bien: true, explica: "Las reglas de seguridad escriben las contraseñas, la verificación en dos pasos y qué hacer si roban una cuenta." },
                  { texto: "Nada más: a una iglesia nadie le va a querer robar una cuenta.", explica: "El avisado ve el mal y se previene: la política dice qué hacer si roban una cuenta." },
                  { texto: "Que, si roban una cuenta, se abre otra nueva y no se le avisa a nadie.", explica: "La política escribe de antemano qué hacer si roban una cuenta: prevenir también es sabiduría." },
                  { texto: "Que cada uno cuide las cuentas a su manera, como mejor le parezca.", explica: "Con orden, la política escribe las reglas de seguridad para todos." },
                ],
                apoyo: "Paso 3, escribir las reglas de seguridad: las contraseñas, la verificación en dos pasos y qué hacer si roban una cuenta",
                explica: "Las reglas de seguridad dicen cómo son las contraseñas, que se usa la verificación en dos pasos y qué hacer si roban una cuenta: el avisado ve el mal y se previene.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué regla escribes para las fotos de los niños?",
                opciones: [
                  { texto: "Solo con permiso escrito de los padres, sin nombres, y se quitan si alguien lo pide.", bien: true, explica: "Es la regla de las fotos: el permiso escrito para los niños, sin nombres, y quitar una foto cuando alguien lo pida." },
                  { texto: "Se pueden subir todas las fotos, con sus nombres, para que sus familias las encuentren.", explica: "Sin orden se suben todas las fotos del campamento con los nombres; con orden, cada foto tiene el permiso escrito de los padres." },
                  { texto: "Basta con que el niño diga que sí, aunque sus padres no lo sepan.", explica: "Hace falta el permiso escrito de sus padres." },
                ],
                apoyo: "Paso 4, escribir las reglas de las fotos: el permiso escrito para los niños, sin nombres, y quitar una foto cuando alguien lo pida",
                explica: "Jesús pide no menospreciar a los pequeños: sus fotos van solo con el permiso escrito de sus padres y sin sus nombres.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, presentarla a los líderes, firmarla, guardarla y revisarla cada año",
                clave: {
                  id: "pr-comunicaciones-1-5-a6-1",
                  tipo: "corta",
                  pregunta: "La política ya está escrita. ¿Qué harán con ella ahora y en los años que vienen?",
                  ideas: [
                    { id: "lideres", peso: 50, texto: "Presentarla a los líderes y firmarla.", formas: ["present* a los lideres", "a los lideres", "lideres", "firm*"] },
                    { id: "anual", peso: 50, texto: "Guardarla y revisarla cada año.", formas: ["cada ano", "todos los anos", "una vez al ano", "anual*", "guard* y revis*"] },
                  ],
                  modelo: "Primero la presentaremos a los líderes y la firmaremos. Después la guardaremos en un lugar seguro y la revisaremos cada año, para que siga sirviendo.",
                },
              },
            ],
          },
          {
            apoyo: "Paso 5, escribir cómo se responde y qué se hace con los temas delicados, como un abuso o un pedido de ayuda urgente",
            titulo: "Un comentario delicado",
            relato: [
              "Tu iglesia ya tiene su política de redes, y tú estás en el equipo que la cumple.",
              "Un sábado, en una publicación de la iglesia, una persona escribe en público que un niño del barrio sufre abuso, y otros empiezan a comentar y a discutir.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué hace el equipo con lo que se escribió?",
                opciones: [
                  { texto: "No lo discute en público: lo reporta enseguida a las autoridades y avisa al pastor.", bien: true, explica: "Si alguien cuenta en las redes que un niño sufre abuso, no se discute en público: se reporta enseguida a las autoridades, como pide la ley de Texas, y se avisa al pastor." },
                  { texto: "Lo discute ahí mismo en los comentarios, hasta averiguar entre todos si es verdad o no.", explica: "No se discute en público: se reporta enseguida a las autoridades, como pide la ley de Texas." },
                  { texto: "Lo deja pasar, porque es un tema delicado y no le toca a la iglesia.", explica: "Se reporta enseguida a las autoridades, como pide la ley de Texas, y se avisa al pastor." },
                  { texto: "Espera al lunes para comentarlo en la reunión del equipo, con calma.", explica: "No se espera: se reporta enseguida a las autoridades y se avisa al pastor." },
                ],
                apoyo: "Si alguien cuenta en las redes que un niño sufre abuso, no se discute en público: se reporta enseguida a las autoridades, como pide la ley de Texas, y se avisa al pastor",
                explica: "Si alguien cuenta en las redes que un niño sufre abuso, no se discute en público: se reporta enseguida a las autoridades, como pide la ley de Texas, y se avisa al pastor.",
              },
              {
                tipo: "situacion",
                pregunta: "Un líder pregunta por qué el equipo reportó el caso enseguida. ¿Qué le responden?",
                opciones: [
                  { texto: "Porque así lo pide la ley de Texas, y Jesús pide no menospreciar a los pequeños.", bien: true, explica: "Se reporta enseguida, como pide la ley de Texas; y Jesús pide no menospreciar a los pequeños." },
                  { texto: "Porque la política de redes de la iglesia es un consejo legal que lo decide todo.", explica: "La política es una guía general, no un consejo legal: el reporte lo pide la ley de Texas." },
                  { texto: "Porque así nadie más va a comentar el tema en la página de la iglesia.", explica: "Se reporta porque lo pide la ley de Texas y porque Jesús pide cuidar a los niños, no para callar los comentarios." },
                ],
                apoyo: "La política es una guía general, no un consejo legal",
                explica: "El reporte lo pide la ley de Texas, y la política es una guía general, no un consejo legal.",
              },
              {
                tipo: "situacion",
                pregunta: "Esa semana, una madre pide en privado oración por su hija y quiere que la iglesia lo comparta. ¿Cómo lo publican?",
                opciones: [
                  { texto: "Con su permiso, y sin detalles que expongan a nadie.", bien: true, explica: "Los pedidos de oración se publican solo con permiso, y sin detalles que expongan a nadie." },
                  { texto: "Con el nombre de la niña y todo lo que contó, para que oren mejor.", explica: "Los pedidos de oración van sin detalles que expongan a nadie." },
                  { texto: "Con el nombre de la madre, aunque no haya dicho si se puede.", explica: "Los pedidos de oración se publican solo con permiso." },
                ],
                apoyo: "Los pedidos de oración y los testimonios: solo con permiso, y sin detalles que expongan a nadie",
                explica: "Así se guarda la confianza de cada uno: solo con permiso, y sin detalles que expongan a nadie.",
              },
              {
                tipo: "explica",
                apoyo: "Las respuestas: con amor y sin discutir; los temas delicados, en privado",
                clave: {
                  id: "pr-comunicaciones-1-5-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué dice la política de redes sobre cómo se responde y sobre los temas delicados, como un abuso?",
                  ideas: [
                    { id: "responder", peso: 50, texto: "Se responde con amor y sin discutir, y los temas delicados se tratan en privado.", formas: ["con amor", "sin discutir", "no discut*", "en privado", "privad*"] },
                    { id: "reportar", peso: 50, texto: "Si se trata de un abuso, se reporta enseguida a las autoridades y se avisa al pastor.", formas: ["report*", "autoridades", "avis* al pastor", "denunci*"] },
                  ],
                  modelo: "Se responde con amor y sin discutir, y los temas delicados se tratan en privado. Si alguien cuenta que un niño sufre abuso, se reporta enseguida a las autoridades y se avisa al pastor, para cuidar a los pequeños.",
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
            apoyo: "Las cuentas de la iglesia hablan en nombre de toda la congregación",
            ref: "1 Corintios 14:40",
            clave: {
              id: "pr-comunicaciones-1-5-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué las redes de la iglesia necesitan reglas claras? Usa 1 Corintios 14:40.",
              ideas: [
                { id: "decentemente", peso: 50, texto: "Pablo pide que todo se haga decentemente y con orden, y las cuentas hablan en nombre de toda la congregación.", formas: ["decentemente", "decencia", "con orden", "en orden", "hablan en nombre", "nombre de toda", "toda la congregacion"] },
                { id: "dano", peso: 50, texto: "Sin reglas claras, una publicación descuidada, la foto de un niño sin permiso o una cuenta robada pueden hacer mucho daño.", formas: ["dano", "danos", "cuenta robada", "robada", "roban", "(nino|ninos|menor|menores) sin permiso", "descuidad*", "se pierde"] },
              ],
              modelo: "Porque Pablo pide que todo se haga decentemente y con orden, y las cuentas hablan en nombre de toda la congregación. Sin reglas claras, una publicación descuidada, la foto de un niño sin permiso o una cuenta robada hacen mucho daño.",
            },
          },
          {
            apoyo: "Prevenir también es sabiduría",
            ref: "Proverbios 22:3",
            clave: {
              id: "pr-comunicaciones-1-5-a7-2",
              tipo: "corta",
              pregunta: "Un líder dice: Las redes son algo informal; no necesitan reglas. ¿Qué le respondes con 1 Corintios 14:40 y Proverbios 22:3?",
              ideas: [
                { id: "orden", peso: 50, texto: "Pablo pide que todo se haga decentemente y con orden: también las redes, que hablan en nombre de la congregación.", formas: ["decentemente", "decencia", "con orden", "en orden", "hablan en nombre", "toda la congregacion"] },
                { id: "avisado", peso: 50, texto: "El avisado ve el mal y se previene: prevenir también es sabiduría.", formas: ["avisado", "prevenir", "previene", "prevenc*", "se esconde", "ve el mal", "sabiduria"] },
              ],
              modelo: "Le respondo que Pablo pide que todo se haga decentemente y con orden, también las redes, que hablan en nombre de la congregación. Y el avisado ve el mal y se previene: prevenir también es sabiduría.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Medir con sabiduría
    "comunicaciones-1-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué explicó Pablo sobre lo que hicieron él, Apolos y Dios?", reverso: "«Yo planté, Apolos regó; pero el crecimiento lo ha dado Dios».", apoyo: "Pablo explicó: «Yo planté, Apolos regó; pero el crecimiento lo ha dado Dios»" },
              { frente: "¿Qué pueden volverse los números de las redes?", reverso: "Un ídolo o un desánimo.", apoyo: "también pueden volverse un ídolo o un desánimo" },
              { frente: "¿Qué necesita el que siembra en las redes?", reverso: "Sabiduría para medir y paciencia para perseverar.", apoyo: "El que siembra en las redes necesita sabiduría para medir y paciencia para perseverar" },
              { frente: "¿Qué promete Dios de su palabra?", reverso: "Que no volverá a él vacía, sino que hará lo que él quiere.", apoyo: "Dios promete que su palabra «no volverá a mí vacía, sino que hará lo que yo quiero»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué números muestran las redes todo el tiempo?", reverso: "Vistas, me gusta y seguidores.", apoyo: "Las redes muestran números todo el tiempo: vistas, me gusta, seguidores" },
              { frente: "¿A qué anima Gálatas 6:9?", reverso: "A no cansarnos de hacer bien: a su tiempo segaremos.", apoyo: "Y anima a no rendirse" },
              { frente: "¿Qué no miden los números?", reverso: "Ni la fidelidad de un equipo ni el valor de una persona.", apoyo: "Los números no miden la fidelidad de un equipo ni el valor de una persona" },
              { frente: "¿Qué hace más que una cuenta con miles de seguidores que nadie atiende?", reverso: "Una iglesia pequeña que acompaña bien a cinco personas.", apoyo: "Una iglesia pequeña que acompaña bien a cinco personas hace más que una cuenta con miles de seguidores que nadie atiende" },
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
            consigna: "Dios habla de su palabra. ¿Cómo no volverá a él, y qué hará? Toca las palabras que lo dicen.",
            texto: "no volverá a mí [[vacía]], sino que [[hará lo que yo quiero]]",
            apoyo: "y su palabra no vuelve vacía",
            ref: "Isaías 55:11",
            explica: "Dios promete que su palabra «no volverá a mí vacía, sino que hará lo que yo quiero»: por eso se siembra aunque no se vea el fruto enseguida.",
          },
          {
            consigna: "Pablo cuenta lo que hicieron él y Apolos antes de que Dios diera el crecimiento. ¿Qué hizo cada uno? Toca las palabras que lo dicen.",
            texto: "Yo [[planté]], Apolos [[regó]]; pero el crecimiento lo ha dado Dios",
            apoyo: "Nosotros plantamos y regamos, pero Dios da el crecimiento",
            ref: "1 Corintios 3:6",
            explica: "Pablo plantó y Apolos regó, pero el crecimiento lo dio Dios: nosotros sembramos y regamos en las redes, y Dios da el crecimiento.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre quién da el crecimiento: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Pablo dijo que él plantó y Apolos regó, pero que el crecimiento lo dio Dios.", verdad: true, explica: "«Yo planté, Apolos regó; pero el crecimiento lo ha dado Dios».", apoyo: "Nosotros plantamos y regamos, pero Dios da el crecimiento", ref: "1 Corintios 3:6" },
              { texto: "Según la lección, el crecimiento depende de cuántos seguidores tenga la cuenta.", verdad: false, explica: "Dios da el crecimiento, y los números no miden la fidelidad de un equipo ni el valor de una persona.", apoyo: "Los números no miden la fidelidad de un equipo ni el valor de una persona" },
              { texto: "Dios promete que su palabra no volverá a él vacía.", verdad: true, explica: "Su palabra «no volverá a mí vacía, sino que hará lo que yo quiero».", apoyo: "Dios promete que su palabra «no volverá a mí vacía, sino que hará lo que yo quiero»", ref: "Isaías 55:11" },
            ],
          },
          {
            consigna: "Sobre sembrar y medir en las redes: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El que siembra en las redes necesita paciencia para perseverar.", verdad: true, explica: "Necesita sabiduría para medir y paciencia para perseverar: no nos cansemos de hacer bien.", apoyo: "El que siembra en las redes necesita sabiduría para medir y paciencia para perseverar", ref: "Gálatas 6:9" },
              { texto: "Si el equipo siembra y riega bien, el crecimiento es obra del equipo.", verdad: false, explica: "Nosotros plantamos y regamos, pero el crecimiento lo da Dios.", apoyo: "pero el crecimiento lo ha dado Dios", ref: "1 Corintios 3:6-7" },
              { texto: "Los números de las redes pueden volverse un ídolo o un desánimo.", verdad: true, explica: "Pueden ayudar a mejorar, pero también pueden volverse un ídolo o un desánimo.", apoyo: "Esos números pueden ayudar a mejorar, pero también pueden volverse un ídolo o un desánimo" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada número que importa con lo que muestra.",
            pares: [
              ["El alcance y las vistas", "Si el mensaje llega"],
              ["Las conversaciones", "Si el mensaje toca a la gente"],
              ["Los pasos", "Quiénes pidieron oración, fueron a un estudio o visitaron la iglesia"],
              ["El fruto", "Quiénes siguen viniendo, crecen en su fe y sirven"],
            ],
            apoyo: "Los números que importan son el alcance, las conversaciones, los pasos y el fruto",
            explica: "El alcance dice si el mensaje llega; las conversaciones, si toca a la gente; los pasos, quiénes pidieron oración, fueron a un estudio o visitaron; y el fruto, quiénes siguen, crecen y sirven, que es lo que Dios hace con el tiempo.",
          },
          {
            consigna: "Une cada dato del mes con el número que importa al que pertenece.",
            pares: [
              ["Mil personas vieron el video del miércoles", "El alcance y las vistas"],
              ["Doce personas escribieron por mensaje privado", "Las conversaciones"],
              ["Tres personas visitaron la iglesia", "Los pasos"],
              ["Una mujer sigue viniendo y ya sirve en la iglesia", "El fruto"],
            ],
            apoyo: "Los pasos: cuántas personas pidieron oración, vinieron a un estudio o visitaron la iglesia",
            explica: "Cuántos vieron algo es el alcance; cuántos escribieron, las conversaciones; cuántos visitaron, los pasos; y quien sigue viniendo, crece y sirve, el fruto.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Mide con sabiduría o con vanidad? Lleva cada frase a su grupo.",
            grupos: ["Mide con sabiduría", "Mide con vanidad"],
            frases: [
              { texto: "Mira las conversaciones y los pasos", grupo: 0 },
              { texto: "Aprende de lo que no funcionó", grupo: 0 },
              { texto: "Le da la gloria a Dios por el fruto", grupo: 0 },
              { texto: "Nunca compra seguidores ni infla los números", grupo: 0 },
              { texto: "Solo mira los me gusta", grupo: 1 },
              { texto: "Se desanima o se compara con otras iglesias", grupo: 1 },
              { texto: "Se queda la gloria para sí", grupo: 1 },
              { texto: "Busca parecer más grande de lo que es", grupo: 1 },
            ],
            apoyo: "Se mide con sabiduría y no con vanidad",
            explica: "Con sabiduría se miran las conversaciones y los pasos, se aprende de lo que no funcionó, se da la gloria a Dios y nunca se inflan los números. Con vanidad se miran solo los me gusta, se compara, se queda la gloria y busca parecer más grande.",
          },
          {
            consigna: "Tu equipo revisa el mes. ¿Cada actitud mide con sabiduría o con vanidad? Lleva cada frase a su grupo.",
            grupos: ["Con sabiduría", "Con vanidad"],
            frases: [
              { texto: "Preguntar qué pasó con los que escribieron y no llegaron", grupo: 0 },
              { texto: "Acortar los textos largos que casi nadie leyó", grupo: 0 },
              { texto: "Dar gracias a Dios por cada persona, no solo por los números", grupo: 0 },
              { texto: "Cuidar bien a cinco personas, aunque haya pocos seguidores", grupo: 0 },
              { texto: "Presumir en el culto cuántos me gusta tuvo el mes", grupo: 1 },
              { texto: "Desanimarse porque otra iglesia tiene más seguidores", grupo: 1 },
              { texto: "Decir que el crecimiento fue gracias al talento del equipo", grupo: 1 },
            ],
            apoyo: "Con sabiduría: aprende de lo que no funcionó",
            explica: "Preguntar por el seguimiento, aprender de lo que no funcionó, dar gracias por cada persona y acompañar bien es medir con sabiduría. Presumir los me gusta, compararse y quedarse la gloria es medir con vanidad.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Cada mes se revisan los números, se decide un cambio y se sigue sembrando",
            ref: "1 Corintios 3:6-7",
            situacion: "Tu equipo lleva tres meses en las redes y se reúne con el pastor para revisar octubre: muchas vistas en los videos cortos, pocas en los textos largos, doce mensajes privados y tres visitas a la iglesia.",
            escenas: [
              {
                id: "e1",
                narra: "Empieza la reunión, y en la pantalla aparecen los números del mes.",
                pregunta: "¿Con qué empiezan?",
                opciones: [
                  { texto: "Oran y dan gracias a Dios por cada persona, no solo por los números.", valor: 2, explica: "El primer paso es orar y darle gracias a Dios por cada persona, no solo por los números.", siguiente: "e2" },
                  { texto: "Comparan sus números con los de la iglesia más grande de toda la ciudad.", valor: 0, explica: "Compararse con otras iglesias es medir con vanidad; con sabiduría, se empieza dando gracias a Dios por cada persona.", siguiente: "e1b" },
                  { texto: "Van directo a ver qué funcionó y qué no, sin orar ni dar gracias.", valor: 1, explica: "Revisar está bien, pero primero se ora y se le da gracias a Dios por cada persona.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al compararse, el equipo se desanima: la otra iglesia tiene diez veces más seguidores.",
                pregunta: "¿Qué hacen ahora?",
                opciones: [
                  { texto: "Recuerdan que los números no miden su fidelidad, y dan gracias.", valor: 2, explica: "Los números no miden la fidelidad de un equipo ni el valor de una persona.", siguiente: "e2" },
                  { texto: "Deciden pagar por seguidores, para no quedarse atrás de esa iglesia.", valor: 0, explica: "Con sabiduría, nunca se compran seguidores ni se inflan los números.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ven que los testimonios cortos dieron más mensajes, y que los textos largos casi no se leyeron.",
                pregunta: "¿Qué deciden?",
                opciones: [
                  { texto: "Acortar los textos largos y aprender de lo que no funcionó.", valor: 2, explica: "Con sabiduría se aprende de lo que no funcionó: los textos largos casi no se leyeron, así que se acortarán." },
                  { texto: "Seguir igual: si no los leyeron, es culpa de la gente y no del equipo.", valor: 0, explica: "Con sabiduría se aprende de lo que no funcionó." },
                  { texto: "Hacer más videos cortos, pero dejar los textos igual de largos.", valor: 1, explica: "Aprender de lo que funcionó está bien; también se aprende de lo que no funcionó: los textos largos se acortan." },
                ],
              },
              {
                id: "e3",
                narra: "De los doce mensajes privados, solo tres personas llegaron a la iglesia.",
                pregunta: "¿Qué hacen con eso?",
                opciones: [
                  { texto: "Revisan el seguimiento y preguntan qué pasó con los otros nueve.", valor: 2, explica: "Se revisa el seguimiento: de los doce mensajes, tres llegaron a la iglesia, y se pregunta qué pasó con los demás." },
                  { texto: "Se olvidan de los otros nueve: lo importante es que llegaron tres.", valor: 0, explica: "Se revisa el seguimiento y se pregunta qué pasó con los demás." },
                  { texto: "Celebran a los tres en el culto y deciden doce cambios para noviembre.", valor: 0, explica: "Se da gracias por cada persona, se revisa el seguimiento y se decide un solo cambio para el mes siguiente." },
                ],
              },
            ],
          },
          {
            apoyo: "Se mide con sabiduría y no con vanidad: se aprende de lo que no funcionó, no se compara, no se compran seguidores y se le da la gloria a Dios",
            ref: "Gálatas 6:9",
            situacion: "Tu equipo revisa noviembre: un video tuvo muchísimas vistas pero nadie escribió, dos personas pidieron oración y una vino a un estudio bíblico.",
            escenas: [
              {
                id: "e1",
                narra: "El pastor pregunta qué números miran con más atención.",
                pregunta: "¿Qué le responden?",
                opciones: [
                  { texto: "Las conversaciones y los pasos: quién escribió, pidió oración o vino.", valor: 2, explica: "Con sabiduría se miran las conversaciones y los pasos, no solo los me gusta.", siguiente: "e2" },
                  { texto: "Las vistas del video más visto, para presumirlas en el culto del domingo.", valor: 0, explica: "Presumir es buscar parecer más grande de lo que es; las vistas solo dicen si el mensaje llega.", siguiente: "e1b" },
                  { texto: "Solo las vistas, porque así saben si el mensaje llega a la gente.", valor: 1, explica: "El alcance sirve para saber si el mensaje llega, pero las conversaciones y los pasos muestran más.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "En el culto, alguien felicita al equipo por las vistas, y el equipo se siente orgulloso.",
                pregunta: "¿Qué responden?",
                opciones: [
                  { texto: "Que la gloria es de Dios, que es quien da el crecimiento.", valor: 2, explica: "Con sabiduría se le da la gloria a Dios por el fruto: él da el crecimiento.", siguiente: "e2" },
                  { texto: "Que todo se debe al talento y al trabajo del equipo de redes.", valor: 0, explica: "Con vanidad uno se queda la gloria para sí; el crecimiento lo da Dios.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ahora hay que decidir qué cambiar para diciembre.",
                pregunta: "¿Qué deciden?",
                opciones: [
                  { texto: "Un solo cambio, como un testimonio corto cada semana.", valor: 2, explica: "Se decide un solo cambio para el mes siguiente, como un testimonio corto cada semana." },
                  { texto: "Cambiar todo a la vez: el horario, los formatos, las redes y el diseño.", valor: 0, explica: "Se decide un solo cambio para el mes siguiente." },
                  { texto: "Nada: si un video tuvo tantas vistas, todo va bien así como está.", valor: 0, explica: "Las vistas no bastan: se mira qué abrió conversaciones y se decide un cambio." },
                ],
              },
              {
                id: "e3",
                narra: "Pasa diciembre, y los números bajan un poco.",
                pregunta: "¿Qué hacen?",
                opciones: [
                  { texto: "Siguen sembrando con paciencia, y vuelven a revisar en un mes.", valor: 2, explica: "No nos cansemos de hacer bien: se sigue sembrando con paciencia y se revisa otra vez en un mes." },
                  { texto: "Cierran las cuentas, porque si los números bajan ya no vale la pena.", valor: 0, explica: "«No nos cansemos, pues, de hacer bien; porque a su tiempo segaremos, si no desmayamos»." },
                  { texto: "Siguen publicando, pero ya sin volver a revisar nada nunca más.", valor: 1, explica: "Seguir está bien, pero cada mes se revisan los números y se decide un cambio." },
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
            apoyo: "Cada mes se revisan los números, se decide un cambio y se sigue sembrando",
            ref: "1 Corintios 3:6-7",
            clave: {
              id: "pr-comunicaciones-1-6-a7-1",
              tipo: "corta",
              pregunta: "Tu equipo se reúne a leer los números del mes. ¿Qué pasos siguen, según la lección?",
              ideas: [
                { id: "gracias", peso: 34, texto: "Orar y darle gracias a Dios por cada persona, no solo por los números.", formas: ["orar", "oramos", "oran", "oracion", "gracias", "agradec*", "por cada persona"] },
                { id: "revisar", peso: 33, texto: "Ver qué abrió conversaciones y qué no funcionó, y revisar el seguimiento.", formas: ["conversacion*", "no funciono", "que funciono", "funcion*", "seguimiento", "que paso con"] },
                { id: "cambio", peso: 33, texto: "Decidir un solo cambio, seguir sembrando con paciencia y volver a revisar en un mes.", formas: ["un solo cambio", "un cambio", "una sola cosa", "segui* sembrando", "sembra*", "siembr*", "paciencia", "en un mes", "cada mes"] },
              ],
              errores: [
                { id: "todo", texto: "Se decide un solo cambio para el mes siguiente, no muchos a la vez.", formas: ["cambi* todo", "todo a la vez", "muchos cambios"], anula: "cambio" },
              ],
              modelo: "Primero oramos y damos gracias a Dios por cada persona, no solo por los números. Después vemos qué abrió conversaciones, qué no funcionó y cómo va el seguimiento. Al final decidimos un solo cambio y seguimos sembrando con paciencia.",
            },
          },
          {
            apoyo: "Paso 5, decidir un solo cambio para el mes siguiente, como un testimonio corto cada semana",
            ref: "Gálatas 6:9",
            clave: {
              id: "pr-comunicaciones-1-6-a7-2",
              tipo: "corta",
              pregunta: "En noviembre, los videos cortos tuvieron muchas vistas, los textos largos casi no se leyeron y de ocho mensajes solo uno llegó a la iglesia. ¿Qué decides para diciembre?",
              ideas: [
                { id: "textos", peso: 35, texto: "Acortar los textos largos: se aprende de lo que no funcionó.", formas: ["acort*", "textos cortos", "mas cortos", "no funciono", "aprend*"] },
                { id: "seguimiento", peso: 35, texto: "Revisar el seguimiento y preguntar qué pasó con los otros siete.", formas: ["seguimiento", "que paso con", "los otros siete", "los demas"] },
                { id: "uncambio", peso: 30, texto: "Decidir un solo cambio y seguir sembrando con paciencia.", formas: ["un solo cambio", "un cambio", "segui* sembrando", "sembra*", "siembr*", "paciencia", "en un mes"] },
              ],
              modelo: "Acortaré los textos largos, porque casi no se leyeron: hay que aprender de lo que no funcionó. Revisaré el seguimiento y preguntaré qué pasó con los otros siete. Y decidiré un solo cambio, sembrando con paciencia.",
            },
          },
        ],
      },
    ],
  },
};
