/**
 * Las prácticas de la materia `biblicos-avanzados-3` (especialidad Estudios bíblicos avanzados): Daniel y Apocalipsis.
 * Hechas solo con lo que dice cada lección (server/academia/contenido/biblicos-avanzados-3.ts), con la guía de
 * docs/academia-practicas.md.
 *
 * Las situaciones son de quien enseña la Biblia en un grupo o una clase (la clase de adultos, el estudio bíblico, la
 * célula, la clase de jóvenes). Las dos posturas sobre la fecha de Daniel y del Apocalipsis, las dos lecturas de los
 * cuatro reinos y las cuatro maneras de leer el Apocalipsis se preguntan solo como la lección las presenta: ninguna
 * actividad pide escoger una. Nunca se ponen fechas ni se identifica a nadie de hoy con los símbolos: las respuestas
 * buenas son las de la lección (dejar que la Biblia explique sus símbolos, sin fechas y con el centro en Cristo).
 *
 * La escatología está por confirmar en la declaración de fe: ninguna actividad pregunta por el orden de los
 * acontecimientos del fin, el rapto ni el milenio, ni por sus posturas. El objetivo 2 de la lección 5 (comparar las
 * posturas sobre el milenio y el rapto) se practica solo con lo que la lección afirma sin reservas: que el texto del
 * milenio (Apocalipsis 20:4) se ha entendido de varias maneras, que todas se apoyan en 1 Tesalonicenses 4:16-17, lo que
 * todos afirman (Cristo vuelve en persona, habrá resurrección y juicio, Dios hará nuevas todas las cosas, Cristo vence y
 * los suyos reinan con él, nadie sabe el día ni la hora) y lo que se discute. Por lo mismo no se pregunta el número mil
 * (el mil de una gran cantidad, en la lección 1), ni las lecturas de las setenta semanas una por una (la dispensacional deja
 * la última semana para el futuro), ni la hipótesis sobre el 666 (solo que se presenta como hipótesis), ni el orden de
 * los hechos de Apocalipsis 18 a 22 (lección 6). No se repiten las actividades de n4-poeticos-profeticos ni de
 * n4-epistolas-apocalipsis.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_BIBLICOS_AVANZADOS_3: PracticasMateria = {
  materia: "biblicos-avanzados-3",
  mision: {
    titulo: "Una serie sobre Daniel y el Apocalipsis",
    intro: "Tu iglesia te pidió que enseñes a la clase de adultos una serie sobre Daniel y el Apocalipsis. Unos alumnos llegan con miedo, otros con cálculos y fechas, y otros con muchas preguntas. Vas a enseñarles a leer los símbolos con la misma Biblia, a seguir la fidelidad de Daniel en Babilonia, a ver que los reinos pasan y el reino de Dios permanece, a escuchar lo que Cristo dice a su iglesia, a presentar con respeto las maneras de leer el Apocalipsis y a terminar en la nueva creación. Repasa las seis lecciones para tener lista cada clase.",
    cierre: "Ya puedes enseñar Daniel y el Apocalipsis con fidelidad: dejar que la Biblia explique sus símbolos, servir sin negociar la fe, esperar el reino que no será jamás destruido, escuchar lo que el Espíritu dice a las iglesias, presentar las posturas con humildad y sin poner fechas, y terminar cada clase con esperanza, orando: ven, Señor Jesús.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La literatura apocalíptica
    "biblicos-avanzados-3-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué usan Daniel y el Apocalipsis para mostrar lo que no se ve?", reverso: "Visiones, bestias, números y colores.", apoyo: "Usan visiones, bestias, números y colores para mostrar lo que no se ve" },
              { frente: "¿Es el Apocalipsis un enigma escondido?", reverso: "No: es algo que Dios quiere mostrar.", apoyo: "no es un enigma escondido, sino algo que Dios quiere mostrar" },
              { frente: "¿Qué hizo Daniel cuando no entendía sus visiones?", reverso: "Se acercó a uno de los que asistían y le preguntó la verdad.", apoyo: "se le turbó el espíritu y se acercó a uno de los que asistían" },
              { frente: "¿Para qué tiempos trae su mensaje la literatura apocalíptica?", reverso: "Para tiempos de prueba: Dios gobierna y el mal no tiene la última palabra.", apoyo: "Un mensaje para tiempos de prueba: Dios gobierna, el mal no tiene la última palabra y los fieles serán vindicados" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué muestran las visiones, los símbolos y los números de estos libros?", reverso: "Que Dios gobierna la historia y que su reino vencerá.", apoyo: "visiones, símbolos y números que muestran que Dios gobierna la historia y que su reino vencerá" },
              { frente: "¿Con qué hay que leer los símbolos de Daniel y del Apocalipsis?", reverso: "Con la misma Biblia, y no con la imaginación ni con las noticias del día.", apoyo: "hay que aprender a leer sus símbolos con la misma Biblia, y no con la imaginación ni con las noticias del día" },
              { frente: "¿Qué representan las bestias, los cuernos y los colores?", reverso: "Reinos, poderes y realidades espirituales.", apoyo: "bestias, cuernos, colores y números que representan reinos, poderes y realidades espirituales" },
              { frente: "En la literatura apocalíptica, ¿desde dónde se ve lo que pasa en la tierra?", reverso: "Desde el trono de Dios, como en Apocalipsis 4.", apoyo: "lo que pasa en la tierra se ve desde el trono de Dios (Apocalipsis 4)" },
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
            consigna: "Completa qué es la literatura apocalíptica.",
            texto: "Daniel y el Apocalipsis son literatura apocalíptica: usan [[visiones]], [[símbolos]] y números para mostrar que Dios [[gobierna]] la historia y que su reino vencerá.",
            distractores: ["leyes", "refranes", "ignora"],
            errores: {
              leyes: "La literatura apocalíptica usa visiones y sueños, muchas veces con un ángel que los explica.",
              refranes: "Usa símbolos: bestias, cuernos, colores y números que representan reinos, poderes y realidades espirituales.",
              ignora: "Muestra que Dios gobierna la historia y que su reino vencerá.",
            },
            apoyo: "visiones, símbolos y números que muestran que Dios gobierna la historia y que su reino vencerá",
            ref: "Daniel 7:15-16",
            explica: "Daniel y el Apocalipsis son literatura apocalíptica: visiones, símbolos y números que muestran que Dios gobierna la historia y que su reino vencerá.",
          },
          {
            consigna: "Completa el mensaje de la literatura apocalíptica.",
            texto: "La literatura apocalíptica trae un mensaje para tiempos de [[prueba]]: lo que pasa en la tierra se ve desde el [[trono]] de Dios, y los [[fieles]] serán vindicados.",
            distractores: ["descanso", "abismo", "burladores"],
            errores: {
              descanso: "Es un mensaje para tiempos de prueba: Dios gobierna y el mal no tiene la última palabra.",
              abismo: "Lo que pasa en la tierra se ve desde el trono de Dios (Apocalipsis 4).",
              burladores: "Los que serán vindicados son los fieles.",
            },
            apoyo: "Un mensaje para tiempos de prueba: Dios gobierna, el mal no tiene la última palabra y los fieles serán vindicados",
            explica: "La literatura apocalíptica trae un mensaje para tiempos de prueba: Dios gobierna, el mal no tiene la última palabra y los fieles serán vindicados. Lo que pasa en la tierra se ve desde el trono de Dios.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada símbolo del Apocalipsis con lo que significa, según la misma Biblia.",
            pares: [
              ["Las siete estrellas", "Los ángeles de las siete iglesias"],
              ["Los siete candeleros", "Las siete iglesias"],
              ["El Cordero inmolado", "Cristo crucificado y resucitado"],
              ["La mujer que es Babilonia", "La gran ciudad que reina sobre los reyes de la tierra"],
            ],
            apoyo: "Es la primera regla para leer el libro: dejar que el texto explique sus símbolos",
            ref: "Apocalipsis 1:20",
            explica: "Jesús explica en el mismo capítulo que las siete estrellas son los ángeles de las siete iglesias y que los siete candeleros son las siete iglesias. El cántico del capítulo 5 muestra que el Cordero es Cristo, y el ángel explica que la mujer es la gran ciudad.",
          },
          {
            consigna: "Une cada elemento de la literatura apocalíptica con su sentido, según la lección.",
            pares: [
              ["El número siete", "Habla de plenitud"],
              ["El número doce", "Habla del pueblo de Dios"],
              ["Una bestia o un cuerno", "Representa reinos y poderes"],
              ["El ángel de las visiones", "Muchas veces explica lo que se ve"],
            ],
            apoyo: "el siete habla de plenitud, el doce del pueblo de Dios",
            ref: "Daniel 7:16",
            explica: "En la literatura apocalíptica el siete habla de plenitud y el doce del pueblo de Dios; las bestias y los cuernos representan reinos y poderes, y muchas veces un ángel explica las visiones, como a Daniel.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 2, buscar si el mismo libro lo explica: el cántico dice que fue inmolado y que con su sangre redimió para Dios a gente de toda nación (Apocalipsis 5:9)",
            ref: "Apocalipsis 5:6-9",
            titulo: "El Cordero en medio del trono",
            relato: [
              "Das una clase de estudio bíblico para adultos, y hoy llegan a Apocalipsis 5: Juan ve un Cordero como inmolado, en medio del trono.",
              "Un alumno pregunta por qué el que vence es un cordero y no un león. Otra alumna dice que cada uno puede imaginar lo que quiera.",
              "Decides mostrarles, paso a paso, cómo se interpreta un símbolo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero con el símbolo?",
                opciones: [
                  { texto: "Lo leemos en su contexto: un Cordero como inmolado, en medio del trono.", bien: true, explica: "El primer paso es leer el símbolo en su contexto: el Cordero como inmolado, en medio del trono (Apocalipsis 5:6)." },
                  { texto: "Pido a cada alumno que diga lo que le hace sentir la imagen del Cordero.", explica: "Los símbolos se leen con la misma Biblia, y no con la imaginación." },
                  { texto: "Busco en las noticias de esta semana algo que se parezca a ese cordero.", explica: "La mala lectura explica los símbolos con las noticias del día." },
                ],
                apoyo: "Paso 1, leer el símbolo en su contexto: el Cordero como inmolado, en medio del trono (Apocalipsis 5:6)",
                explica: "Para interpretar un símbolo, primero se lee en su contexto; después se busca si el mismo libro lo explica.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Dónde explica el mismo libro quién es el Cordero?",
                opciones: [
                  { texto: "En el cántico: fue inmolado y con su sangre redimió a gente de toda nación.", bien: true, explica: "El mismo libro lo explica en el cántico del capítulo 5 (Apocalipsis 5:9)." },
                  { texto: "En ninguna parte: el libro deja el símbolo sin explicar, como un enigma oscuro.", explica: "El Apocalipsis no es un enigma escondido: muchas veces la Biblia misma explica sus símbolos." },
                  { texto: "En las listas que circulan por internet sobre lo que va a pasar en el mundo.", explica: "El sentido de un símbolo se busca en el mismo libro y en la Biblia, no en las noticias ni en otras listas." },
                ],
                apoyo: "Paso 2, buscar si el mismo libro lo explica",
                explica: "El cántico dice que el Cordero fue inmolado y que con su sangre redimió para Dios a gente de toda nación.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué trasfondo del Antiguo Testamento les muestras?",
                opciones: [
                  { texto: "El cordero de la Pascua y el siervo llevado como cordero en Isaías 53:7.", bien: true, explica: "Ese es el trasfondo que da la lección: el cordero de la Pascua (Éxodo 12) y el siervo de Isaías 53:7." },
                  { texto: "Ninguno: el Apocalipsis no tiene nada que ver con el Antiguo Testamento.", explica: "Para interpretar un símbolo se busca su trasfondo en el Antiguo Testamento." },
                  { texto: "Un león fuerte que vence a sus enemigos con violencia, como en los cuentos.", explica: "El que vence no es un león violento, sino Cristo crucificado y resucitado." },
                ],
                apoyo: "Paso 3, buscar el trasfondo en el Antiguo Testamento: el cordero de la Pascua (Éxodo 12) y el siervo llevado como cordero (Isaías 53:7)",
                explica: "El trasfondo es el cordero de la Pascua y el siervo llevado como cordero; y el resto del Nuevo Testamento dice: he aquí el Cordero de Dios (Juan 1:29).",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, decir el sentido con sencillez: el que vence no es un león violento, sino Cristo crucificado y resucitado",
                clave: {
                  id: "pr-biblicos-avanzados-3-1-a4-1",
                  tipo: "corta",
                  pregunta: "¿Qué les dices a tus alumnos que significa el Cordero, y cómo lo aplican a su vida?",
                  ideas: [
                    { id: "cristo", peso: 50, texto: "El Cordero es Cristo crucificado y resucitado: el que vence no es un león violento.", formas: ["cristo crucificado", "crucificado y resucitado", "jesus crucificado", "cristo (murio|resucito)", "que murio y resucito", "es cristo", "es jesus", "representa a (cristo|jesus)", "simboliza a (cristo|jesus)", "cordero de dios", "no es un leon"] },
                    { id: "aplicar", peso: 50, texto: "Se aplica adorando al Cordero y venciendo como él, con fidelidad.", formas: ["ador*", "fidelidad", "fieles", "ser fiel", "siendo fiel", "venc* como (el|cristo|jesus)"] },
                  ],
                  modelo: "Les digo que el Cordero es Cristo crucificado y resucitado: el que vence no es un león violento. Lo aplicamos adorando al Cordero y venciendo como él, con fidelidad.",
                },
              },
            ],
          },
          {
            apoyo: "Jesús mismo explica la primera visión",
            ref: "Apocalipsis 1:19-20",
            titulo: "Estrellas y candeleros",
            relato: [
              "Guías el estudio bíblico de tu célula, y hoy leen Apocalipsis 1: Juan ve siete candeleros y siete estrellas.",
              "Un joven dice que las estrellas son siete líderes famosos de hoy. Una hermana confiesa que esos símbolos la confunden.",
              "Antes de seguir, quieres enseñarles a buscar el sentido en la misma Biblia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Dónde buscas primero el sentido de las estrellas?",
                opciones: [
                  { texto: "En el mismo capítulo: Jesús explica la visión al final.", bien: true, explica: "Jesús mismo explica la primera visión: «las siete estrellas son los ángeles de las siete iglesias»." },
                  { texto: "En la lista de líderes famosos que trajo el joven del grupo.", explica: "La mala lectura explica los símbolos con las noticias del día; la buena deja que la Biblia los explique." },
                  { texto: "En lo que cada uno imagine, porque un símbolo no tiene sentido fijo.", explica: "Los símbolos se leen con la misma Biblia, y no con la imaginación." },
                ],
                apoyo: "Es la primera regla para leer el libro: dejar que el texto explique sus símbolos",
                explica: "La primera regla es dejar que el texto explique sus símbolos, como Jesús explica las estrellas y los candeleros (Apocalipsis 1:20).",
              },
              {
                tipo: "situacion",
                pregunta: "Según Jesús, ¿qué son los siete candeleros?",
                opciones: [
                  { texto: "Las siete iglesias, como él mismo lo explica.", bien: true, explica: "«los siete candeleros que has visto, son las siete iglesias»." },
                  { texto: "Siete lámparas del templo, sin ningún otro sentido.", explica: "Jesús mismo explica que los siete candeleros son las siete iglesias." },
                  { texto: "Siete países de hoy, según las noticias de la semana.", explica: "Los símbolos no se explican con las noticias del día: Jesús dice que son las siete iglesias." },
                ],
                apoyo: "los siete candeleros que has visto, son las siete iglesias",
                explica: "Jesús explica la primera visión: las siete estrellas son los ángeles de las siete iglesias, y los siete candeleros son las siete iglesias.",
              },
              {
                tipo: "situacion",
                pregunta: "La hermana dice que los símbolos la confunden. ¿Qué le recuerdas?",
                opciones: [
                  { texto: "Que muchas veces la Biblia misma explica sus símbolos, como a Daniel.", bien: true, explica: "Daniel tampoco entendía sus visiones, y el ángel le dio la interpretación: muchas veces la Biblia misma explica sus símbolos." },
                  { texto: "Que solo los expertos pueden entender un libro tan difícil y tan oscuro como este.", explica: "El libro no es un enigma escondido, sino algo que Dios quiere mostrar." },
                  { texto: "Que salte esos capítulos y lea solo las partes fáciles del libro.", explica: "El libro trae una bendición para el que lo lee y guarda lo que en él está escrito." },
                ],
                apoyo: "Muchas veces la Biblia misma explica sus símbolos",
                explica: "Daniel mismo no entendía sus visiones, y el ángel le dio la interpretación. Muchas veces la Biblia misma explica sus símbolos.",
              },
              {
                tipo: "explica",
                apoyo: "Es la primera regla para leer el libro: dejar que el texto explique sus símbolos",
                clave: {
                  id: "pr-biblicos-avanzados-3-1-a4-2",
                  tipo: "corta",
                  pregunta: "¿Cuál es la primera regla para leer los símbolos del Apocalipsis, y cómo la muestra Apocalipsis 1:20?",
                  ideas: [
                    { id: "regla", peso: 50, texto: "Dejar que el texto, la misma Biblia, explique sus símbolos.", formas: ["dejar que el texto", "dej* que (el|la) (texto|biblia|escritura|palabra|libro)", "biblia (explique|explica|misma)", "biblia se explica", "texto (explique|explica)", "texto se explica", "libro (explique|explica)", "libro se explica", "misma biblia", "el mismo libro"] },
                    { id: "estrellas", peso: 50, texto: "Jesús mismo explica que las siete estrellas son los ángeles de las siete iglesias, y los candeleros, las siete iglesias.", formas: ["angeles de las", "son los angeles", "estrellas son los angeles", "candeleros son las", "son las (siete|7) iglesias", "jesus (mismo|lo|la|los|las) explica", "jesus explica"] },
                  ],
                  errores: [
                    { id: "noticias", texto: "Los símbolos no se explican con las noticias del día: la Biblia misma los explica.", formas: ["con las noticias", "en las noticias", "segun las noticias"], anula: "regla" },
                  ],
                  modelo: "La primera regla es dejar que el texto explique sus símbolos. En Apocalipsis 1:20, Jesús mismo explica que las siete estrellas son los ángeles de las siete iglesias, y los candeleros, las siete iglesias.",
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
            consigna: "¿Es buena lectura o mala lectura de la profecía? Lleva cada frase a su grupo.",
            grupos: ["Buena lectura", "Mala lectura"],
            frases: [
              { texto: "Deja que la Biblia explique sus símbolos", grupo: 0 },
              { texto: "Busca el mensaje para los primeros lectores y para nosotros", grupo: 0 },
              { texto: "Termina en adoración y fidelidad", grupo: 0 },
              { texto: "Reconoce que del día y la hora nadie sabe", grupo: 0 },
              { texto: "Explica los símbolos con las noticias del día", grupo: 1 },
              { texto: "Olvida que Juan escribió a siete iglesias reales", grupo: 1 },
              { texto: "Termina en miedo, curiosidad o fechas", grupo: 1 },
              { texto: "Pone fechas y se equivoca", grupo: 1 },
            ],
            apoyo: "La buena lectura deja que la Biblia explique sus símbolos; la mala los explica con las noticias del día",
            ref: "Mateo 24:36",
            explica: "La buena lectura deja que la Biblia explique sus símbolos, busca el mensaje para los primeros lectores y para nosotros, termina en adoración y fidelidad y reconoce que del día y la hora nadie sabe. La mala hace lo contrario.",
          },
          {
            consigna: "En una clase del Apocalipsis, ¿el maestro lee bien o lee mal la profecía? Lleva cada frase a su grupo.",
            grupos: ["Lee bien la profecía", "Lee mal la profecía"],
            frases: [
              { texto: "Busca en el mismo libro qué significa un símbolo", grupo: 0 },
              { texto: "Recuerda que Juan escribió a siete iglesias reales", grupo: 0 },
              { texto: "Empieza por lo claro del libro", grupo: 0 },
              { texto: "Lleva a la clase a adorar a Cristo y a serle fiel", grupo: 0 },
              { texto: "Une cada bestia con un país de las noticias", grupo: 1 },
              { texto: "Anuncia el año en que llegará el fin", grupo: 1 },
              { texto: "Usa el libro para despertar miedo en la clase", grupo: 1 },
              { texto: "Convierte el libro en un rompecabezas de noticias", grupo: 1 },
            ],
            apoyo: "No conviertas el Apocalipsis en un rompecabezas de noticias",
            explica: "El buen maestro busca el sentido en la misma Biblia, recuerda a los primeros lectores, empieza por lo claro y lleva a adorar a Cristo y a serle fiel. Explicar los símbolos con las noticias, poner fechas o despertar miedo es mala lectura.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un alumno de tu clase te escribe: Vi un video que explica cada bestia del Apocalipsis con las noticias de esta semana. ¿Lo comparto en el grupo?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no: los símbolos se leen con la misma Biblia, no con las noticias.", bien: true, explica: "La buena lectura deja que la Biblia explique sus símbolos; la mala los explica con las noticias del día." },
              { texto: "Que sí: las noticias de cada semana son la mejor clave para entender el libro.", explica: "La mala lectura explica los símbolos con las noticias del día; la buena deja que la Biblia los explique." },
              { texto: "Que sí, y que también busque en el video la fecha en que llegará el fin.", explica: "Del día y la hora nadie sabe (Mateo 24:36): la mala lectura pone fechas y se equivoca." },
              { texto: "Que no lo comparta, porque el Apocalipsis no se puede entender nunca.", explica: "El libro no es un enigma escondido, sino algo que Dios quiere mostrar." },
            ],
            apoyo: "La buena lectura deja que la Biblia explique sus símbolos; la mala los explica con las noticias del día",
            explica: "Para entender estos libros hay que leer sus símbolos con la misma Biblia, y no con la imaginación ni con las noticias del día.",
          },
          {
            caso: "Un hermano que enseña la clase de jóvenes te dice: El Apocalipsis habla solo de nosotros; a los primeros lectores no les decía nada.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que Juan escribió a siete iglesias reales: hay mensaje para ellas y para nosotros.", bien: true, explica: "La buena lectura busca el mensaje para los primeros lectores y para nosotros (Apocalipsis 1:4)." },
              { texto: "Que tiene razón: el libro se escribió solo para los que vivimos en estos días de hoy.", explica: "La mala lectura olvida que Juan escribió a siete iglesias reales." },
              { texto: "Que el libro era solo para ellos, y que hoy ya no tiene nada que decirnos a nosotros.", explica: "La buena lectura busca el mensaje para los primeros lectores y también para nosotros." },
              { texto: "Que no importa a quién se escribió, porque cada lector le da el sentido que quiera.", explica: "Los símbolos se leen con la misma Biblia, y no con la imaginación de cada lector." },
            ],
            apoyo: "La buena lectura busca el mensaje para los primeros lectores y para nosotros; la mala olvida que Juan escribió a siete iglesias reales (Apocalipsis 1:4)",
            ref: "Apocalipsis 1:4",
            explica: "Juan escribió a siete iglesias reales: la buena lectura busca el mensaje para los primeros lectores y para nosotros.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "visiones, símbolos y números que muestran que Dios gobierna la historia y que su reino vencerá",
            ref: "Daniel 7:15-16",
            clave: {
              id: "pr-biblicos-avanzados-3-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué es la literatura apocalíptica, y qué tienen en común Daniel y el Apocalipsis?",
              ideas: [
                { id: "forma", peso: 50, texto: "Usa visiones, símbolos y números (bestias, cuernos, colores) para mostrar lo que no se ve.", formas: ["vision*", "simbol*", "sueno*", "numeros", "bestias", "cuernos", "colores"] },
                { id: "mensaje", peso: 50, texto: "Los dos muestran que Dios gobierna la historia y que su reino vencerá.", formas: ["dios gobierna", "gobierna la historia", "dios (reina|controla|manda)", "su reino vencera", "reino de dios (vencera|vence|triunfa*|ganara|permanece)", "su reino (triunfa*|ganara|vence)", "ultima palabra"] },
              ],
              modelo: "La literatura apocalíptica usa visiones, símbolos y números para mostrar lo que no se ve. Daniel y el Apocalipsis la usan los dos, y muestran que Dios gobierna la historia y que su reino vencerá.",
            },
          },
          {
            apoyo: "hay que aprender a leer sus símbolos con la misma Biblia, y no con la imaginación ni con las noticias del día",
            ref: "Apocalipsis 1:1-3",
            clave: {
              id: "pr-biblicos-avanzados-3-1-a7-2",
              tipo: "corta",
              pregunta: "¿Por qué Daniel y el Apocalipsis no se leen como un periódico, y con qué se leen sus símbolos?",
              ideas: [
                { id: "simbolos", peso: 50, texto: "Porque usan visiones, bestias, números y colores para mostrar lo que no se ve: que Dios gobierna la historia.", formas: ["vision*", "bestias", "numeros", "colores", "lo que no se ve", "dios gobierna", "gobierna la historia"] },
                { id: "biblia", peso: 50, texto: "Sus símbolos se leen con la misma Biblia, y no con la imaginación ni con las noticias del día.", formas: ["misma biblia", "con la biblia", "la biblia (explica|misma|interpreta)", "biblia los explica", "biblia explica", "texto (explica|explique)", "dej* que (el|la) (biblia|texto|escritura) (explique|explica|hable)", "con la escritura", "con la palabra"] },
              ],
              errores: [
                { id: "noticias", texto: "Los símbolos no se explican con las noticias del día.", formas: ["con las noticias", "segun las noticias", "con el periodico"], anula: "biblia" },
              ],
              modelo: "Porque usan visiones, bestias, números y colores para mostrar lo que no se ve: que Dios gobierna la historia. Sus símbolos se leen con la misma Biblia, y no con la imaginación ni con las noticias del día.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Daniel en Babilonia (Daniel 1 a 6)
    "biblicos-avanzados-3-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿En qué año sitúa Daniel 1:1 la primera deportación?", reverso: "Hacia el 605 antes de Cristo, cuando Nabucodonosor sitió Jerusalén.", apoyo: "hacia el 605 antes de Cristo, cuando Nabucodonosor sitió Jerusalén" },
              { frente: "¿En qué idiomas está escrito el libro de Daniel?", reverso: "De Daniel 2:4 a 7:28 en arameo, y el resto en hebreo.", apoyo: "de Daniel 2:4 a 7:28 está en arameo, la lengua del imperio, y el resto en hebreo" },
              { frente: "¿Qué le hicieron a Daniel al llevarlo a Babilonia?", reverso: "Le cambiaron el nombre, le enseñaron otra lengua y lo pusieron al servicio del rey.", apoyo: "Le cambiaron el nombre, le enseñaron otra lengua y lo pusieron al servicio del rey" },
              { frente: "¿Cuántas copias de Daniel se hallaron entre los manuscritos del mar Muerto?", reverso: "Ocho copias, todas incompletas.", apoyo: "Entre los manuscritos del mar Muerto se hallaron ocho copias de Daniel, todas incompletas" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuáles son las dos partes del libro de Daniel?", reverso: "Los relatos en la corte (capítulos 1 al 6) y las visiones (capítulos 7 al 12).", apoyo: "Dos partes: los relatos de Daniel y sus amigos en la corte (capítulos 1 al 6) y las visiones (capítulos 7 al 12)" },
              { frente: "Según la postura conservadora, ¿de cuándo es el libro?", reverso: "Del siglo VI antes de Cristo, del tiempo de Daniel.", apoyo: "La postura conservadora: el libro es del siglo VI antes de Cristo, del tiempo de Daniel" },
              { frente: "Según la postura crítica, ¿cuándo se terminó el libro?", reverso: "Hacia el 167 al 164 antes de Cristo, en tiempos de Antíoco IV Epífanes.", apoyo: "La postura crítica: el libro se terminó hacia el 167 al 164 antes de Cristo, en tiempos de Antíoco IV Epífanes" },
              { frente: "¿En qué mensaje coinciden las dos posturas sobre la fecha del libro?", reverso: "Dios gobierna los reinos y sostiene a los suyos en la persecución.", apoyo: "Las dos posturas coinciden en el mensaje: Dios gobierna los reinos y sostiene a los suyos en la persecución" },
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
            consigna: "¿Lo sostiene la postura conservadora, la postura crítica o las dos? Lleva cada frase a su grupo.",
            grupos: ["Postura conservadora", "Postura crítica", "Las dos posturas"],
            frases: [
              { texto: "El libro es del siglo VI antes de Cristo, del tiempo de Daniel", grupo: 0 },
              { texto: "Sus profecías anuncian de verdad lo que vendría", grupo: 0 },
              { texto: "Recuerda que Jesús habló de la abominación que anunció Daniel", grupo: 0 },
              { texto: "El libro se terminó hacia el 167 al 164 antes de Cristo", grupo: 1 },
              { texto: "Coincide con la fecha que daba el filósofo Porfirio en el siglo III", grupo: 1 },
              { texto: "Dios gobierna los reinos", grupo: 2 },
              { texto: "Dios sostiene a los suyos en la persecución", grupo: 2 },
            ],
            apoyo: "Las dos posturas coinciden en el mensaje: Dios gobierna los reinos y sostiene a los suyos en la persecución",
            ref: "Mateo 24:15",
            explica: "La postura conservadora pone el libro en el siglo VI antes de Cristo, y sus creyentes recuerdan Mateo 24:15; la crítica dice que se terminó hacia el 167 al 164 antes de Cristo, como ya decía Porfirio. Las dos coinciden en el mensaje: Dios gobierna los reinos y sostiene a los suyos.",
          },
          {
            consigna: "Sobre la fecha de Daniel, ¿qué postura describe cada frase: la conservadora o la crítica? Lleva cada frase a su grupo.",
            grupos: ["La postura conservadora", "La postura crítica"],
            frases: [
              { texto: "Pone el libro en el tiempo del mismo Daniel", grupo: 0 },
              { texto: "Ve en sus profecías un anuncio verdadero de lo que vendría", grupo: 0 },
              { texto: "Sus creyentes citan las palabras de Jesús en Mateo 24:15", grupo: 0 },
              { texto: "Lo ubica en tiempos de Antíoco IV Epífanes", grupo: 1 },
              { texto: "Sigue la fecha que ya daba el filósofo Porfirio", grupo: 1 },
              { texto: "Dice que se terminó hacia el 167 al 164 antes de Cristo", grupo: 1 },
            ],
            apoyo: "La postura conservadora: el libro es del siglo VI antes de Cristo, del tiempo de Daniel, y sus profecías anuncian de verdad lo que vendría",
            explica: "La conservadora pone el libro en el siglo VI antes de Cristo, del tiempo de Daniel; la crítica dice que se terminó hacia el 167 al 164 antes de Cristo, en tiempos de Antíoco IV Epífanes, como ya decía Porfirio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el trasfondo del libro de Daniel: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Daniel 1:1 sitúa la primera deportación hacia el 605 antes de Cristo.", verdad: true, explica: "Fue en el tercer año del rey Joacim, cuando Nabucodonosor sitió Jerusalén.", apoyo: "Daniel 1:1 sitúa la primera deportación en el tercer año del rey Joacim, hacia el 605 antes de Cristo", ref: "Daniel 1:1" },
              { texto: "Todo el libro de Daniel está escrito en hebreo.", verdad: false, explica: "El libro tiene dos idiomas: de Daniel 2:4 a 7:28 está en arameo, la lengua del imperio, y el resto en hebreo.", apoyo: "El libro tiene dos idiomas: de Daniel 2:4 a 7:28 está en arameo, la lengua del imperio, y el resto en hebreo" },
              { texto: "Las visiones de Daniel están en los capítulos 7 al 12.", verdad: true, explica: "El libro tiene dos partes: los relatos en la corte (capítulos 1 al 6) y las visiones (capítulos 7 al 12).", apoyo: "los relatos de Daniel y sus amigos en la corte (capítulos 1 al 6) y las visiones (capítulos 7 al 12)" },
            ],
          },
          {
            consigna: "Sobre Daniel en Babilonia y las copias del libro: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Nabucodonosor sitió Jerusalén en el tercer año del rey Joacim.", verdad: true, explica: "Así sitúa Daniel 1:1 la primera deportación, hacia el 605 antes de Cristo.", apoyo: "en el tercer año del rey Joacim, hacia el 605 antes de Cristo, cuando Nabucodonosor sitió Jerusalén", ref: "Daniel 1:1" },
              { texto: "Entre los manuscritos del mar Muerto se hallaron ocho copias completas de Daniel.", verdad: false, explica: "Se hallaron ocho copias de Daniel, pero todas incompletas.", apoyo: "Entre los manuscritos del mar Muerto se hallaron ocho copias de Daniel, todas incompletas" },
              { texto: "En Babilonia, a Daniel le dejaron su nombre y su lengua.", verdad: false, explica: "Le cambiaron el nombre, le enseñaron otra lengua y lo pusieron al servicio del rey.", apoyo: "Le cambiaron el nombre, le enseñaron otra lengua y lo pusieron al servicio del rey" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Sigue a Daniel y a sus amigos en Babilonia. Ordena los hechos en el tiempo, del primero al último.",
            eventos: [
              { texto: "Nabucodonosor sitia Jerusalén y comienza la deportación", fecha: "Hacia el 605 a. C." },
              { texto: "Daniel propone en su corazón no contaminarse con la comida del rey", fecha: "Daniel 1:8" },
              { texto: "Dios le da gracia a Daniel ante el jefe de los eunucos", fecha: "Daniel 1:9" },
              { texto: "Ante el horno, los tres amigos no sirven a los dioses del rey", fecha: "Daniel 3:17-18" },
              { texto: "Daniel sigue orando tres veces al día, aunque lo prohibieron", fecha: "Daniel 6:10" },
            ],
            apoyo: "Los capítulos 1 al 6 cuentan cómo él y sus amigos sirvieron bien en un imperio pagano sin dejar de ser fieles a su Dios",
            ref: "Daniel 1:8",
            explica: "Hacia el 605 antes de Cristo comenzó la deportación; Daniel propuso no contaminarse y Dios le dio gracia (Daniel 1); los tres amigos no sirvieron a los dioses del rey (Daniel 3), y Daniel siguió orando aunque lo prohibieron (Daniel 6).",
          },
          {
            consigna: "Ordena en el tiempo cómo fueron fieles Daniel y sus amigos, del primer hecho al último.",
            eventos: [
              { texto: "Llevan a Daniel joven a Babilonia, lejos de su tierra y de su templo", fecha: "Hacia el 605 a. C." },
              { texto: "Daniel no se rebela: pide con respeto otra comida", fecha: "Daniel 1:8-9" },
              { texto: "Los tres amigos le dicen al rey: nuestro Dios puede librarnos", fecha: "Daniel 3:17-18" },
              { texto: "Daniel se arrodilla y da gracias delante de su Dios, como antes", fecha: "Daniel 6:10" },
            ],
            apoyo: "Él y sus amigos sirvieron en un imperio pagano sin dejar de ser fieles",
            ref: "Daniel 6:10",
            explica: "Daniel fue llevado a Babilonia hacia el 605 antes de Cristo; pidió con respeto otra comida (Daniel 1), sus amigos confiaron en Dios ante el horno (Daniel 3) y él siguió orando como antes (Daniel 6).",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Ante el horno de fuego, ¿qué le dijeron los tres amigos al rey, aunque Dios no los librara? Toca las palabras que lo dicen.",
            texto: "Y si no, sepas, oh rey, que [[no serviremos a tus dioses]]",
            apoyo: "Su fe no dependía de que Dios hiciera lo que ellos querían",
            ref: "Daniel 3:17-18",
            explica: "Los tres amigos dijeron que su Dios podía librarlos, «Y si no, sepas, oh rey, que no serviremos a tus dioses». Su fe no dependía de que Dios hiciera lo que ellos querían.",
          },
          {
            consigna: "Cuando prohibieron orar a otro que no fuera el rey, Daniel siguió como siempre. ¿Qué hacía tres veces al día? Toca las palabras que lo dicen.",
            texto: "[[se arrodillaba]] tres veces al día, y [[oraba y daba gracias]] delante de su Dios, como lo solía hacer antes",
            apoyo: "Su fidelidad en público nació de su costumbre en privado",
            ref: "Daniel 6:10",
            explica: "Daniel «se arrodillaba tres veces al día, y oraba y daba gracias delante de su Dios, como lo solía hacer antes». Su fidelidad en público nació de su costumbre en privado.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Daniel es un modelo para los creyentes que viven como inmigrantes o como minoría: sirvió con excelencia, aprendió la cultura, respetó a las autoridades y no negoció su fe",
            ref: "Daniel 1:8-9",
            titulo: "Una alumna en una oficina nueva",
            relato: [
              "Das la clase de jóvenes adultos de tu iglesia. Una alumna llegó al país hace dos años y consiguió trabajo en una oficina.",
              "Te cuenta que su jefa le pide anotar más horas de las que trabajaron, para cobrarle más a un cliente.",
              "Tiene miedo de perder el trabajo, pero no quiere fallarle a Dios.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué pasaje de Daniel empiezas a ayudarla?",
                opciones: [
                  { texto: "Con Daniel 1: sirvió bien al rey, pero propuso no contaminarse.", bien: true, explica: "Es el primer paso del ejemplo de la lección: Daniel sirvió bien al rey, pero propuso en su corazón no contaminarse." },
                  { texto: "Con ninguno: Daniel vivió en un palacio, y ella trabaja en una oficina.", explica: "Daniel es un modelo para los creyentes que viven como inmigrantes o como minoría." },
                  { texto: "Con las visiones de Daniel, para buscar cuándo cambiará su situación.", explica: "Los relatos de Daniel 1 al 6 muestran cómo servir bien sin dejar de ser fiel; las visiones no se usan para buscar fechas." },
                ],
                apoyo: "Paso 1, leer Daniel 1: Daniel sirvió bien al rey, pero propuso en su corazón no contaminarse",
                explica: "Daniel sirvió bien al rey en Babilonia, pero propuso en su corazón no contaminarse.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le ayudas a distinguir?",
                opciones: [
                  { texto: "Lo que puede aceptar, como aprender y trabajar duro, de lo que no, como mentir.", bien: true, explica: "Es el segundo paso: distinguir lo que puede aceptar de lo que no puede, como mentir." },
                  { texto: "Nada: en el trabajo se acepta todo lo que manda el jefe, porque es la autoridad.", explica: "Daniel respetó a las autoridades, pero no negoció su fe: mentir es algo que no puede aceptar." },
                  { texto: "Que no debe aprender nada de esa cultura, para no contaminarse con ella.", explica: "Daniel aprendió la cultura y sirvió con excelencia; lo que no aceptó fue negar a Dios." },
                ],
                apoyo: "Paso 2, distinguir lo que puede aceptar, como aprender y trabajar duro, de lo que no puede, como mentir",
                explica: "Daniel aprendió la cultura y trabajó duro, pero no hizo lo que deshonraba a Dios.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo le aconsejas hablar con su jefa?",
                opciones: [
                  { texto: "Con respeto, proponiendo otra manera de hacer bien el trabajo.", bien: true, explica: "Así hizo Daniel con el jefe de los eunucos: no se rebeló, sino que pidió con respeto otra comida." },
                  { texto: "Con enojo, acusándola delante de todos sus compañeros de la oficina.", explica: "Daniel no se rebeló ni despreció a sus maestros: pidió con respeto." },
                  { texto: "Mejor no hablarle, y anotar las horas en silencio para no tener problemas.", explica: "Daniel propuso en su corazón no contaminarse: mentir no es una opción." },
                ],
                apoyo: "Paso 3, hablar con respeto con su jefe y proponer otra manera de hacer bien el trabajo, como Daniel con el jefe de los eunucos",
                explica: "Daniel pidió con respeto otra comida, y Dios le dio gracia ante el jefe de los eunucos (Daniel 1:9).",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, estar dispuesto a perder algo antes que negar a Dios: y si no, no serviremos a tus dioses",
                clave: {
                  id: "pr-biblicos-avanzados-3-2-a6-1",
                  tipo: "corta",
                  pregunta: "Si aun así su jefa insiste, ¿qué le dices que haga, y en qué puede confiar?",
                  ideas: [
                    { id: "perder", peso: 50, texto: "Estar dispuesta a perder algo antes que negar a Dios, como los amigos de Daniel: y si no, no serviremos a tus dioses.", formas: ["perder", "dispuest*", "antes que negar", "antes de negar", "y si no", "no serviremos"] },
                    { id: "confiar", peso: 50, texto: "Confiar en que Dios da gracia y sabiduría a los que le son fieles.", formas: ["gracia y sabiduria", "dios (da|dara) (gracia|sabiduria)", "da gracia", "sabiduria"] },
                  ],
                  modelo: "Le digo que esté dispuesta a perder algo antes que negar a Dios, como los amigos de Daniel: y si no, no serviremos a tus dioses. Puede confiar en que Dios da gracia y sabiduría a los que le son fieles.",
                },
              },
            ],
          },
          {
            apoyo: "No hace falta escoger entre ser buen ciudadano y ser fiel a Dios",
            ref: "Daniel 1:8",
            titulo: "Un joven entre dos culturas",
            relato: [
              "Enseñas la clase de adolescentes de tu iglesia. Un muchacho que llegó al país hace poco te cuenta que en la escuela se burlan de su acento y de su fe.",
              "Unos compañeros lo invitan a copiar en los exámenes: así, le dicen, por fin será parte del grupo.",
              "Te pregunta si, para ser fiel a Dios, tiene que apartarse de todo lo de esa cultura.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le enseñas con el ejemplo de Daniel sobre la cultura nueva?",
                opciones: [
                  { texto: "Que Daniel aprendió la cultura y sirvió con excelencia, sin negociar su fe.", bien: true, explica: "Daniel sirvió con excelencia, aprendió la cultura, respetó a las autoridades y no negoció su fe." },
                  { texto: "Que Daniel se apartó de todo y no quiso aprender nada en el palacio de Babilonia.", explica: "A Daniel le enseñaron otra lengua y lo pusieron al servicio del rey: aprendió la cultura sin negociar su fe." },
                  { texto: "Que Daniel hizo todo lo que le pedían, para que lo aceptaran en la corte del rey.", explica: "Daniel propuso en su corazón no contaminarse: no hizo lo que deshonraba a Dios." },
                ],
                apoyo: "sirvió con excelencia, aprendió la cultura, respetó a las autoridades y no negoció su fe",
                explica: "No hace falta escoger entre ser buen ciudadano y ser fiel a Dios.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices sobre copiar en los exámenes?",
                opciones: [
                  { texto: "Que es algo que no puede aceptar, aunque lo dejen fuera del grupo.", bien: true, explica: "Hay que distinguir lo que se puede aceptar de lo que no, y estar dispuesto a perder algo antes que negar a Dios." },
                  { texto: "Que copiar una sola vez no importa, si así lo aceptan sus compañeros.", explica: "Daniel propuso en su corazón no contaminarse, aunque eso le costara." },
                  { texto: "Que acepte copiar, y que después le pida perdón a Dios en privado.", explica: "Daniel no hizo lo que deshonraba a Dios para después pedir perdón: propuso no contaminarse." },
                ],
                apoyo: "Paso 4, estar dispuesto a perder algo antes que negar a Dios",
                explica: "Los amigos de Daniel estuvieron dispuestos a perder algo antes que negar a Dios: y si no, no serviremos a tus dioses.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le aconsejas para mantenerse fiel cada día?",
                opciones: [
                  { texto: "Mantener su vida de oración en privado, como Daniel en su casa.", bien: true, explica: "La fidelidad en público de Daniel nació de su costumbre en privado." },
                  { texto: "Orar solamente cuando tenga un problema muy grande en la escuela.", explica: "Daniel oraba tres veces al día, como lo solía hacer antes: era su costumbre." },
                  { texto: "Dejar de orar por un tiempo, hasta que se acaben las burlas en la escuela.", explica: "Cuando prohibieron orar, Daniel siguió como siempre." },
                ],
                apoyo: "Paso 5, mantener su vida de oración en privado, como Daniel en su casa",
                explica: "Su fidelidad en público nació de su costumbre en privado.",
              },
              {
                tipo: "explica",
                apoyo: "Sirvo con excelencia donde Dios me puso, sin negociar mi fe",
                clave: {
                  id: "pr-biblicos-avanzados-3-2-a6-2",
                  tipo: "corta",
                  pregunta: "En dos o tres frases, ¿cómo puede este joven seguir el ejemplo de Daniel en su escuela?",
                  ideas: [
                    { id: "excelencia", peso: 50, texto: "Sirviendo con excelencia: estudiando, respetando a sus maestros y aprendiendo la cultura.", formas: ["excelencia", "estudi*", "trabaj* duro", "respet*", "aprend*"] },
                    { id: "fe", peso: 50, texto: "Sin negociar su fe: no copia en los exámenes y mantiene su vida de oración.", formas: ["sin negociar", "no negoci*", "negociar su fe", "no (copia|copiar|copie|copiara)", "sin copiar", "no contaminar*", "oracion", "orar", "orando"] },
                  ],
                  modelo: "Puede servir con excelencia, como Daniel: estudiar mucho, respetar a sus maestros y aprender la cultura. Pero sin negociar su fe: no copia en los exámenes y mantiene su vida de oración en privado.",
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
            apoyo: "Él y sus amigos sirvieron en un imperio pagano sin dejar de ser fieles",
            ref: "Daniel 1:8",
            clave: {
              id: "pr-biblicos-avanzados-3-2-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo sirvieron Daniel y sus amigos en Babilonia sin dejar de ser fieles a Dios? Da un ejemplo.",
              ideas: [
                { id: "servir", peso: 40, texto: "Sirvieron bien al rey, con excelencia y respeto, en un imperio pagano.", formas: ["sirvi* bien", "excelencia", "respet*", "servicio del rey", "aprendi* (la|su) (cultura|lengua)"] },
                { id: "fieles", peso: 60, texto: "No negociaron su fe: Daniel propuso no contaminarse, los amigos no sirvieron a los dioses del rey y Daniel siguió orando tres veces al día.", formas: ["no contaminar*", "comida del rey", "otra comida", "horno", "no adoraron", "no sirvieron a", "no serviremos", "dioses del rey", "tres veces", "sigui* orando", "oraba", "no negoci*"] },
              ],
              errores: [
                { id: "estatua", texto: "Los tres amigos no adoraron la estatua, aunque Dios no los librara.", formas: ["adoraron la estatua", "adorando la estatua", "adorar la estatua", "sirvieron a (los|sus) dioses", "negaron su fe", "comieron la comida del rey"], anula: "fieles" },
              ],
              modelo: "Sirvieron bien al rey, con excelencia y respeto, en un imperio pagano. Pero no negociaron su fe: Daniel propuso no contaminarse con la comida del rey, y siguió orando tres veces al día.",
            },
          },
          {
            apoyo: "Su fidelidad en público nació de su costumbre en privado",
            ref: "Daniel 3:17-18",
            clave: {
              id: "pr-biblicos-avanzados-3-2-a7-2",
              tipo: "corta",
              pregunta: "¿Qué muestra la respuesta de los tres amigos ante el horno, y de dónde nació la fidelidad de Daniel en público?",
              ideas: [
                { id: "horno", peso: 50, texto: "Que su fe no dependía de que Dios hiciera lo que ellos querían: aunque no los librara, no servirían a otros dioses.", formas: ["no dependia", "lo que ellos querian", "aunque no los", "aunque dios no", "y si no", "no serviremos", "no servirian"] },
                { id: "privado", peso: 50, texto: "Su fidelidad en público nació de su costumbre en privado: oraba tres veces al día, como lo solía hacer antes.", formas: ["en privado", "costumbre", "como lo solia", "como siempre", "tres veces al dia", "en su casa", "vida de oracion"] },
              ],
              modelo: "Muestra que su fe no dependía de que Dios hiciera lo que ellos querían: aunque no los librara, no servirían a otros dioses. La fidelidad de Daniel en público nació de su costumbre en privado: oraba tres veces al día.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Las visiones de Daniel
    "biblicos-avanzados-3-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Con qué sueña el rey en Daniel 2?", reverso: "Con una estatua de cuatro metales que una piedra destruye.", apoyo: "En Daniel 2 el rey sueña con una estatua de cuatro metales que una piedra destruye" },
              { frente: "¿Qué ve Daniel en Daniel 7?", reverso: "Cuatro bestias y a uno como un hijo de hombre que recibe un reino eterno.", apoyo: "en Daniel 7, Daniel ve cuatro bestias y a uno como un hijo de hombre que recibe un reino eterno" },
              { frente: "¿Qué pasa con los reinos de la estatua y con el reino de Dios?", reverso: "Los reinos de la estatua caen; el reino de Dios permanece para siempre.", apoyo: "Los reinos de la estatua caen; el reino de Dios permanece para siempre" },
              { frente: "¿Para qué se escribieron las visiones de Daniel?", reverso: "Para dar esperanza a un pueblo perseguido.", apoyo: "Las visiones de Daniel se escribieron para dar esperanza a un pueblo perseguido" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué título favorito tomó Jesús del libro de Daniel?", reverso: "El Hijo del Hombre.", apoyo: "Jesús tomó de aquí su título favorito: el Hijo del Hombre" },
              { frente: "¿Qué afirman todos sobre los reinos de este mundo?", reverso: "Que Dios gobierna los reinos, y los pone y los quita (Daniel 2:21).", apoyo: "Todos afirman que Dios gobierna los reinos y los pone y los quita (Daniel 2:21)" },
              { frente: "¿Qué promesa clara del Antiguo Testamento trae el final de Daniel?", reverso: "La resurrección: muchos de los que duermen serán despertados.", apoyo: "El libro termina con una de las promesas más claras del Antiguo Testamento sobre la resurrección" },
              { frente: "¿Qué les pasará a los que enseñan la justicia a la multitud?", reverso: "Brillarán como las estrellas.", apoyo: "Y «los que enseñan la justicia a la multitud» brillarán como las estrellas" },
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
            consigna: "Completa el mensaje central de las visiones de Daniel.",
            texto: "Los imperios suben y [[caen]], y el reino de Dios [[permanece]] para siempre: así lo muestran las [[visiones]] de Daniel.",
            distractores: ["crecen", "termina", "leyes"],
            errores: {
              crecen: "Los imperios suben y caen: los reinos humanos pasan.",
              termina: "El reino de Dios permanece para siempre: no será jamás destruido.",
              leyes: "Lo muestran las visiones de Daniel, como la estatua de Daniel 2 y las bestias de Daniel 7.",
            },
            apoyo: "los imperios suben y caen, y el reino de Dios vendrá y no será destruido",
            ref: "Daniel 2:44",
            explica: "Las visiones de Daniel muestran que los reinos humanos pasan y que el Dios del cielo levantará un reino que no será jamás destruido.",
          },
          {
            consigna: "Completa lo que pasa en el sueño de Daniel 2.",
            texto: "En el sueño del rey, una [[piedra]] destruye la [[estatua]] de cuatro metales: los reinos [[humanos]] caen, y el reino de Dios permanece para siempre.",
            distractores: ["espada", "ciudad", "eternos"],
            errores: {
              espada: "Es una piedra la que destruye la estatua: representa el reino que el Dios del cielo levantará.",
              ciudad: "La piedra destruye la estatua de cuatro metales que el rey vio en su sueño.",
              eternos: "Los que caen son los reinos humanos; el que es eterno es el reino de Dios.",
            },
            apoyo: "La piedra del sueño representa esto: «el Dios del cielo levantará un reino que no será jamás destruido»",
            ref: "Daniel 2:44",
            explica: "La piedra del sueño representa el reino que el Dios del cielo levantará, que no será jamás destruido: los reinos de la estatua caen y el reino de Dios permanece para siempre.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Cómo se une el hijo de hombre de Daniel 7 con Jesús? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "daniel", texto: "Daniel", x: 15, y: 15 },
              { id: "hijo", texto: "Uno como un hijo de hombre", x: 50, y: 50 },
              { id: "nubes", texto: "Las nubes del cielo", x: 85, y: 15 },
              { id: "reino", texto: "Dominio, gloria y reino", x: 85, y: 85 },
              { id: "jesus", texto: "Jesús", x: 15, y: 85 },
            ],
            enlaces: [
              { de: "daniel", a: "hijo", relacion: "ve en su visión a" },
              { de: "hijo", a: "nubes", relacion: "viene con" },
              { de: "hijo", a: "reino", relacion: "recibe" },
              { de: "jesus", a: "hijo", relacion: "se presentó como" },
            ],
            distractores: ["pierde", "contradice a"],
            apoyo: "Jesús se presentó como ese Hijo del Hombre",
            ref: "Daniel 7:13-14",
            explica: "Daniel ve con las nubes del cielo a uno como un hijo de hombre, que recibe dominio, gloria y reino. Jesús se presentó como ese Hijo del Hombre.",
          },
          {
            consigna: "¿Qué une las palabras de Jesús ante el sumo sacerdote con Daniel 7? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "jesus", texto: "Jesús ante el sumo sacerdote", x: 50, y: 10 },
              { id: "hijo", texto: "El Hijo del Hombre", x: 50, y: 50 },
              { id: "nubes", texto: "Las nubes del cielo", x: 15, y: 88 },
              { id: "daniel", texto: "Daniel 7:13-14", x: 85, y: 88 },
            ],
            enlaces: [
              { de: "jesus", a: "hijo", relacion: "dijo que verían al" },
              { de: "hijo", a: "nubes", relacion: "viene en" },
              { de: "hijo", a: "daniel", relacion: "ya aparece en" },
            ],
            distractores: ["no tiene que ver con", "reemplaza a"],
            apoyo: "Ante el sumo sacerdote, Jesús dijo que verían al Hijo del Hombre viniendo en las nubes del cielo (Marcos 14:62)",
            ref: "Marcos 14:62",
            explica: "Ante el sumo sacerdote, Jesús dijo que verían al Hijo del Hombre viniendo en las nubes del cielo: es el que vio Daniel, uno como un hijo de hombre que recibe dominio, gloria y reino (Daniel 7:13-14).",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "¿Qué levantará el Dios del cielo, según la piedra del sueño? Toca las palabras que lo dicen.",
            texto: "el Dios del cielo levantará [[un reino que no será jamás destruido]]",
            apoyo: "Los reinos de la estatua caen; el reino de Dios permanece para siempre",
            ref: "Daniel 2:44",
            explica: "La piedra del sueño representa esto: «el Dios del cielo levantará un reino que no será jamás destruido». Los reinos de la estatua caen; el reino de Dios permanece para siempre.",
          },
          {
            consigna: "Daniel termina con una promesa sobre la resurrección. ¿Qué les pasará a muchos de los que duermen en el polvo? Toca las palabras que lo dicen.",
            texto: "muchos de los que duermen en el polvo de la tierra [[serán despertados]], unos para [[vida eterna]]",
            apoyo: "El libro termina con una de las promesas más claras del Antiguo Testamento sobre la resurrección",
            ref: "Daniel 12:2",
            explica: "«muchos de los que duermen en el polvo de la tierra serán despertados, unos para vida eterna». Los imperios pasan, y todos afirman que Dios gobierna la historia y que habrá resurrección.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "Sobre los cuatro reinos de Daniel 2 y 7, ¿lo dice la lectura tradicional, la otra lectura o las dos? Lleva cada frase a su grupo.",
            grupos: ["La lectura tradicional", "La otra lectura", "Las dos lecturas"],
            frases: [
              { texto: "El pecho de plata y el oso son los medos y persas", grupo: 0 },
              { texto: "El vientre de bronce y el leopardo son Grecia", grupo: 0 },
              { texto: "Las piernas de hierro y la cuarta bestia son Roma", grupo: 0 },
              { texto: "El pecho de plata y el oso son Media", grupo: 1 },
              { texto: "El vientre de bronce y el leopardo son Persia", grupo: 1 },
              { texto: "La cuarta bestia es Grecia, con Alejandro y sus sucesores", grupo: 1 },
              { texto: "La cabeza de oro y el león son Babilonia", grupo: 2 },
              { texto: "La piedra y el hijo de hombre son el reino de Dios", grupo: 2 },
            ],
            apoyo: "Se discute quiénes son el tercer y el cuarto reino, y cómo contar las setenta semanas",
            ref: "Daniel 2:44",
            explica: "Las dos lecturas ven a Babilonia en la cabeza de oro y el reino de Dios en la piedra. La tradicional sigue con medos y persas, Grecia y Roma; la otra, con Media, Persia y Grecia. Las dos se presentan con honestidad.",
          },
          {
            consigna: "Sobre las visiones de Daniel, ¿es algo que todos afirman o algo que se discute? Lleva cada frase a su grupo.",
            grupos: ["Lo que todos afirman", "Lo que se discute"],
            frases: [
              { texto: "Dios gobierna los reinos y los pone y los quita", grupo: 0 },
              { texto: "El reino de Dios vendrá y será eterno", grupo: 0 },
              { texto: "Dios gobierna la historia", grupo: 0 },
              { texto: "Habrá resurrección", grupo: 0 },
              { texto: "Quién es el tercer reino", grupo: 1 },
              { texto: "Quién es el cuarto reino", grupo: 1 },
              { texto: "Cómo contar las setenta semanas", grupo: 1 },
            ],
            apoyo: "Todos afirman que Dios gobierna los reinos y los pone y los quita (Daniel 2:21)",
            ref: "Daniel 2:21",
            explica: "Todos afirman que Dios gobierna los reinos, que el reino de Dios vendrá y será eterno y que habrá resurrección. Se discute quiénes son el tercer y el cuarto reino, y cómo contar las setenta semanas.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Un buen maestro presenta las lecturas con honestidad y no hace depender la fe de una sola tabla",
            ref: "Daniel 7:13-14",
            situacion: "Eres maestro de la clase de adultos, y esta semana te toca enseñar Daniel 7: las cuatro bestias y uno como un hijo de hombre.",
            escenas: [
              {
                id: "e1",
                narra: "Empiezas la clase con el capítulo abierto.",
                pregunta: "¿Cómo comienzas?",
                opciones: [
                  { texto: "Lees todo el capítulo en voz alta, sin detenerte en los detalles.", valor: 2, explica: "Es el primer paso del ejemplo: leer todo el capítulo en voz alta, sin detenerse primero en los detalles.", siguiente: "e2" },
                  { texto: "Lees el capítulo, pero te detienes en cada cuerno desde el primer versículo.", valor: 1, explica: "Leer el capítulo está bien, pero primero se lee todo, sin detenerse en los detalles.", siguiente: "e2" },
                  { texto: "Anuncias qué país de las noticias es cada bestia, para captar la atención.", valor: 0, explica: "La mala lectura explica los símbolos con las noticias del día.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "La clase se llena de discusiones sobre las noticias, y nadie mira el texto.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Vuelves al texto y preguntas qué es lo más claro del capítulo.", valor: 2, explica: "Lo más claro es que las bestias pasan y que el hijo de hombre recibe un reino eterno.", siguiente: "e2" },
                  { texto: "Sigues con las noticias, porque así la clase está más animada que nunca.", valor: 0, explica: "Las visiones no se explican con las noticias del día: la Biblia explica sus símbolos.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya leyeron todo el capítulo.",
                pregunta: "¿Qué preguntas primero?",
                opciones: [
                  { texto: "Qué es lo más claro: las bestias pasan y el hijo de hombre recibe un reino.", valor: 2, explica: "Es el segundo paso: preguntar qué es lo más claro, que las bestias pasan y el hijo de hombre recibe un reino eterno." },
                  { texto: "Quién es el cuarto reino, para dejarlo resuelto antes de ver lo más claro del capítulo.", valor: 1, explica: "Las lecturas se presentan, pero después de lo más claro: se discute quiénes son el tercer y el cuarto reino." },
                  { texto: "En qué año exacto caerán los poderes de hoy, según lo que hacen las bestias.", valor: 0, explica: "Del día y la hora nadie sabe: la mala lectura pone fechas y se equivoca." },
                ],
              },
              {
                id: "e3",
                narra: "Al mostrar el cuadro de los cuatro reinos, un alumno dice: Mi tabla es la única correcta; quien no la acepte no cree en la Biblia.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que presentas las dos lecturas con honestidad, y la fe no depende de una tabla.", valor: 2, explica: "Un buen maestro presenta las lecturas con honestidad y no hace depender la fe de una sola tabla." },
                  { texto: "Que tiene razón, y que desde hoy en la clase solo se va a enseñar la tabla de él.", valor: 0, explica: "Se discute quiénes son el tercer y el cuarto reino: el maestro presenta las lecturas con honestidad." },
                  { texto: "Que las tablas no sirven para nada, y que mejor ya no se hable más de los reinos.", valor: 0, explica: "El ejemplo de la lección muestra el cuadro de los cuatro reinos y explica las dos lecturas." },
                ],
              },
            ],
          },
          {
            apoyo: "Daniel mismo pone el centro en otra parte: en la oración de arrepentimiento y en la misericordia de Dios (Daniel 9:18-19)",
            ref: "Daniel 9:18-19",
            situacion: "Guías el estudio bíblico de tu célula, y esta semana leen Daniel 9: la oración de Daniel y las setenta semanas.",
            escenas: [
              {
                id: "e1",
                narra: "Un hermano llega con una hoja llena de cálculos de las setenta semanas.",
                pregunta: "¿Cómo empiezas el estudio?",
                opciones: [
                  { texto: "Empiezas por la oración de Daniel, donde él mismo pone el centro.", valor: 2, explica: "Daniel mismo pone el centro en la oración de arrepentimiento y en la misericordia de Dios.", siguiente: "e2" },
                  { texto: "Repasas un rato los cálculos de la hoja, y después lees la oración.", valor: 1, explica: "Leer la oración está bien, pero no conviene perder el estudio en cálculos: Daniel pone el centro en la oración.", siguiente: "e2" },
                  { texto: "Dedicas toda la reunión a revisar, uno por uno, los cálculos de la hoja.", valor: 0, explica: "No pierdas la clase en cálculos: las visiones se escribieron para dar esperanza.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "La reunión termina y el grupo se va cansado, sin haber orado ni hablado de Dios.",
                pregunta: "¿Qué haces la semana siguiente?",
                opciones: [
                  { texto: "Vuelves al capítulo y empiezas por la oración de arrepentimiento.", valor: 2, explica: "Así pones el centro donde Daniel lo pone: en la oración y en la misericordia de Dios.", siguiente: "e2" },
                  { texto: "Traes una hoja de cálculos todavía más larga que la de tu hermano.", valor: 0, explica: "No pierdas la clase en cálculos.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una hermana pregunta cómo se cuentan las setenta semanas.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que casi todos las entienden como semanas de años, y se discute cómo contarlas.", valor: 2, explica: "Casi todos entienden las setenta semanas como semanas de años, y se discute cómo contarlas." },
                  { texto: "Que hay una sola manera correcta de contarlas, y que las demás son errores graves.", valor: 0, explica: "Se discute cómo contar las setenta semanas: un buen maestro presenta las lecturas con honestidad." },
                  { texto: "Que de ese pasaje no se puede decir nada, y que mejor no lo vuelvan a leer nunca.", valor: 0, explica: "La lección explica lo que casi todos entienden, y Daniel mismo pone el centro en la oración." },
                ],
              },
              {
                id: "e3",
                narra: "Al cerrar, quieres que el grupo se lleve lo que Daniel mismo puso en el centro.",
                pregunta: "¿Con qué terminas?",
                opciones: [
                  { texto: "Con un tiempo de oración, confiando en la misericordia de Dios.", valor: 2, explica: "Daniel pone el centro en la oración de arrepentimiento y en la misericordia de Dios (Daniel 9:18-19)." },
                  { texto: "Con un resumen de las lecturas de las semanas, sin orar juntos al final.", valor: 1, explica: "Resumir puede ayudar, pero Daniel pone el centro en la oración de arrepentimiento." },
                  { texto: "Con una fecha para el fin del mundo, sacada de los cálculos de la hoja.", valor: 0, explica: "Del día y la hora nadie sabe: los que pusieron fechas se equivocaron." },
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
            apoyo: "Uno como un hijo de hombre recibe dominio, gloria y reino eternos (Daniel 7:13-14), y Jesús se presentó como ese Hijo del Hombre",
            ref: "Daniel 7:13-14",
            clave: {
              id: "pr-biblicos-avanzados-3-3-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se relaciona el hijo de hombre de Daniel 7:13-14 con Jesús?",
              ideas: [
                { id: "daniel", peso: 50, texto: "Daniel ve con las nubes del cielo a uno como un hijo de hombre, que recibe dominio, gloria y reino eternos.", formas: ["dominio", "gloria y reino", "reino eterno", "recibe (un|el) reino", "con las nubes", "nubes del cielo"] },
                { id: "jesus", peso: 50, texto: "Jesús se presentó como ese Hijo del Hombre: ante el sumo sacerdote dijo que lo verían viniendo en las nubes del cielo.", formas: ["se presento como", "se llamo", "se llamaba", "titulo favorito", "su titulo", "sumo sacerdote", "marcos 14", "jesus es ese hijo"] },
              ],
              modelo: "En Daniel 7:13-14, uno como un hijo de hombre viene con las nubes del cielo y recibe dominio, gloria y reino eternos. Jesús se presentó como ese Hijo del Hombre: ante el sumo sacerdote dijo que lo verían viniendo en las nubes del cielo.",
            },
          },
          {
            apoyo: "Paso 4, unir Daniel 7:13-14 con las palabras de Jesús sobre el Hijo del Hombre (Marcos 14:62)",
            ref: "Marcos 14:62",
            clave: {
              id: "pr-biblicos-avanzados-3-3-a7-2",
              tipo: "corta",
              pregunta: "¿Qué título tomó Jesús de Daniel 7, y cómo usarías esa relación al enseñar el capítulo en una clase?",
              ideas: [
                { id: "titulo", peso: 50, texto: "Jesús tomó de Daniel su título favorito: el Hijo del Hombre, el que recibe un reino eterno.", formas: ["hijo del hombre", "titulo favorito"] },
                { id: "ensenar", peso: 50, texto: "Uniría Daniel 7:13-14 con las palabras de Jesús ante el sumo sacerdote (Marcos 14:62) y terminaría adorando al que recibió dominio, gloria y reino.", formas: ["marcos 14", "sumo sacerdote", "palabras de jesus", "nubes del cielo", "ador*", "dominio"] },
              ],
              modelo: "Jesús tomó de Daniel su título favorito: el Hijo del Hombre. En la clase uniría Daniel 7:13-14 con sus palabras ante el sumo sacerdote, en Marcos 14:62, y terminaría adorando al que recibió dominio, gloria y reino.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Cristo y las siete iglesias
    "biblicos-avanzados-3-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Dónde estaban las siete iglesias que recibieron las cartas?", reverso: "En la provincia romana de Asia, en lo que hoy es Turquía.", apoyo: "siete iglesias reales de la provincia romana de Asia, en lo que hoy es Turquía" },
              { frente: "¿Quién es el Señor de la iglesia, según la visión del capítulo 1?", reverso: "El que venció a la muerte: vive por los siglos de los siglos.", apoyo: "El Señor de la iglesia es el que venció a la muerte" },
              { frente: "¿De qué le habla Jesús a su iglesia antes de mostrar el futuro?", reverso: "Del presente.", apoyo: "Antes de mostrar el futuro, Jesús habla a su iglesia del presente" },
              { frente: "¿Qué cambia la fecha del libro, y qué no cambia?", reverso: "Cambia algunos detalles de la interpretación, pero no el mensaje.", apoyo: "La fecha cambia algunos detalles de la interpretación, pero no el mensaje" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Con qué visión empieza el Apocalipsis?", reverso: "Con una visión de Cristo en medio de su iglesia.", apoyo: "El Apocalipsis empieza con una visión de Cristo en medio de su iglesia" },
              { frente: "¿Qué le promete Jesús a Esmirna, pobre y perseguida?", reverso: "No librarla del sufrimiento, sino estar con ella.", apoyo: "Jesús no le promete librarla del sufrimiento, sino estar con ella" },
              { frente: "¿A quién invita Jesús cuando le dice a Laodicea que está a la puerta y llama?", reverso: "A una iglesia que lo había dejado afuera, y a cada persona que oiga su voz.", apoyo: "Es una invitación a una iglesia que lo había dejado afuera, y a cada persona que oiga su voz" },
              { frente: "¿Por qué las siete cartas son como un espejo?", reverso: "Porque cada iglesia puede encontrarse en alguna de ellas.", apoyo: "Las siete cartas son un espejo: cada iglesia puede encontrarse en alguna de ellas" },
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
            consigna: "Sobre la fecha del Apocalipsis, ¿va con la de la mayoría, con la de otros, o no cambia con la fecha? Lleva cada frase a su grupo.",
            grupos: ["La mayoría: hacia el año 95", "Otros: antes del año 70", "No cambia con la fecha"],
            frases: [
              { texto: "Al final del reinado de Domiciano", grupo: 0 },
              { texto: "Como dice Ireneo en el siglo II", grupo: 0 },
              { texto: "En tiempos de Nerón", grupo: 1 },
              { texto: "Antes de la destrucción del templo", grupo: 1 },
              { texto: "Cristo es Señor", grupo: 2 },
              { texto: "La iglesia de Cristo debe ser fiel", grupo: 2 },
              { texto: "El mensaje del libro", grupo: 2 },
            ],
            apoyo: "La fecha cambia algunos detalles de la interpretación, pero no el mensaje: Cristo es Señor y su iglesia debe ser fiel",
            explica: "La mayoría lo fecha hacia el año 95, al final del reinado de Domiciano, como dice Ireneo; otros, antes del año 70, en tiempos de Nerón, antes de la destrucción del templo. La fecha no cambia el mensaje: Cristo es Señor y su iglesia debe ser fiel.",
          },
          {
            consigna: "Sobre la fecha del Apocalipsis, ¿lo dice la mayoría o lo dicen otros? Lleva cada frase a su grupo.",
            grupos: ["Según la mayoría", "Según otros"],
            frases: [
              { texto: "Lo fecha hacia el año 95", grupo: 0 },
              { texto: "Lo ubica al final del reinado de Domiciano", grupo: 0 },
              { texto: "Sigue lo que dice Ireneo en el siglo II", grupo: 0 },
              { texto: "Lo fecha antes del año 70", grupo: 1 },
              { texto: "Lo ubica en tiempos de Nerón", grupo: 1 },
              { texto: "Lo pone antes de la destrucción del templo", grupo: 1 },
            ],
            apoyo: "La mayoría lo fecha hacia el año 95, al final del reinado de Domiciano, como dice Ireneo en el siglo II",
            explica: "La mayoría lo fecha hacia el año 95, al final del reinado de Domiciano, como dice Ireneo en el siglo II; otros lo fechan antes del año 70, en tiempos de Nerón, antes de la destrucción del templo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa el patrón de las cartas a las siete iglesias.",
            texto: "Cada carta sigue un patrón: Cristo conoce sus obras, [[elogia]], [[reprende]], llama al arrepentimiento y [[promete]] algo al que venza.",
            distractores: ["ignora", "aplaude", "quita"],
            errores: {
              ignora: "Cristo dice yo conozco tus obras, y elogia lo bueno, cuando lo hay.",
              aplaude: "Cristo reprende lo malo y llama al arrepentimiento.",
              quita: "Cristo promete algo al que venciere.",
            },
            apoyo: "Cada carta sigue un patrón: Cristo conoce sus obras, elogia, reprende, llama al arrepentimiento y promete al que venza",
            ref: "Apocalipsis 2:7",
            explica: "Cada carta sigue un patrón: Cristo se presenta, conoce sus obras, elogia lo bueno, reprende lo malo, llama al arrepentimiento y promete algo al que venza.",
          },
          {
            consigna: "Completa cómo se presenta Cristo y qué frase se repite en cada carta.",
            texto: "Cristo se presenta con un [[rasgo]] de la visión del capítulo 1, y en cada carta se repite: el que tiene [[oído]], oiga lo que el [[Espíritu]] dice a las iglesias.",
            distractores: ["defecto", "dinero", "pueblo"],
            errores: {
              defecto: "Cristo se presenta con un rasgo de la visión del capítulo 1.",
              dinero: "En cada carta se repite: el que tiene oído, oiga lo que el Espíritu dice a las iglesias.",
              pueblo: "El que tiene oído oye lo que el Espíritu dice a las iglesias.",
            },
            apoyo: "Termina igual: el que tiene oído, oiga lo que el Espíritu dice a las iglesias (Apocalipsis 2:7)",
            ref: "Apocalipsis 2:7",
            explica: "En cada carta, Cristo se presenta con un rasgo de la visión del capítulo 1, y en todas se repite: el que tiene oído, oiga lo que el Espíritu dice a las iglesias.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada iglesia con lo que Cristo le dice.",
            pares: [
              ["Éfeso", "Trabaja y no tolera a los malos, pero dejó su primer amor"],
              ["Esmirna", "Pobre y perseguida, pero rica; no recibe ningún reproche"],
              ["Sardis", "Tiene nombre de que vive, y está muerta"],
              ["Filadelfia", "Tiene poca fuerza, pero guarda la palabra"],
              ["Laodicea", "No es fría ni caliente; se cree rica y no ve su pobreza"],
            ],
            apoyo: "Dice yo conozco tus obras: sabe lo que vive cada iglesia",
            ref: "Apocalipsis 2:2-4",
            explica: "Éfeso dejó su primer amor; Esmirna, pobre y perseguida, no recibe reproche; Sardis tiene nombre de que vive y está muerta; Filadelfia tiene poca fuerza, pero guarda la palabra; y Laodicea no es fría ni caliente.",
          },
          {
            consigna: "Une cada iglesia con lo que Cristo le reprocha o le promete.",
            pares: [
              ["Pérgamo", "Retiene el nombre de Cristo, pero tolera falsas enseñanzas"],
              ["Tiatira", "Crece en amor y servicio, pero tolera a la mujer Jezabel"],
              ["Filadelfia", "Cristo le abre una puerta"],
              ["Esmirna", "Le pide ser fiel hasta la muerte y le promete la corona de la vida"],
              ["Laodicea", "Jesús está a la puerta y llama"],
            ],
            apoyo: "Cada carta sigue un patrón: Cristo conoce sus obras, elogia, reprende, llama al arrepentimiento y promete al que venza",
            ref: "Apocalipsis 3:20",
            explica: "Pérgamo y Tiatira toleran el error; a Filadelfia Cristo le abre una puerta; a Esmirna le pide ser fiel hasta la muerte y le promete la corona de la vida; y a Laodicea le dice que está a la puerta y llama.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Las siete cartas son un espejo: cada iglesia puede encontrarse en alguna de ellas",
            ref: "Apocalipsis 2:1-7",
            situacion: "Enseñas la clase de adultos de tu iglesia. La iglesia trabaja mucho y cuida la doctrina sana, pero varios hermanos te dicen que sirven cansados y sin gozo.",
            escenas: [
              {
                id: "e1",
                narra: "Decides estudiar con la clase una de las siete cartas.",
                pregunta: "¿Qué carta escoges, y cómo la lees?",
                opciones: [
                  { texto: "La carta a Éfeso, y la leen completa en la clase.", valor: 2, explica: "Éfeso trabaja y no tolera a los malos, pero dejó su primer amor; y el primer paso es leer la carta completa.", siguiente: "e2" },
                  { texto: "Solo el versículo de la promesa del árbol de la vida.", valor: 1, explica: "La promesa es parte de la carta, pero el primer paso es leer la carta a Éfeso completa.", siguiente: "e2" },
                  { texto: "La carta a Laodicea, para regañar a todos por ser tibios.", valor: 0, explica: "Lo que vive esta iglesia se parece a Éfeso: trabaja mucho, pero sin el amor del principio.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "La clase se siente acusada de algo que no vive, y nadie quiere hablar.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Pasas a la carta a Éfeso y empiezas por reconocer lo bueno.", valor: 2, explica: "En el ejemplo de la lección, después de leer la carta se reconoce lo bueno: trabajo, paciencia y doctrina sana.", siguiente: "e2" },
                  { texto: "Los regañas con más fuerza todavía, para que por fin reaccionen.", valor: 0, explica: "Cristo conoce lo que vive cada iglesia: se reconoce lo bueno y se nombra el problema real.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya leyeron juntos la carta a Éfeso.",
                pregunta: "¿Cómo sigues?",
                opciones: [
                  { texto: "Reconoces lo bueno y nombras el problema: hacen mucho, pero sin el amor del principio.", valor: 2, explica: "Así lo hace el ejemplo de la lección: reconocer lo bueno y nombrar el problema sin rodeos." },
                  { texto: "Nombras el problema sin rodeos, pero sin reconocer nada de lo bueno que tienen.", valor: 1, explica: "Nombrar el problema está bien, pero Cristo también elogia lo bueno: trabajo, paciencia y doctrina sana." },
                  { texto: "Dices que todo está bien, porque una iglesia que trabaja tanto ya no necesita cambiar nada.", valor: 0, explica: "Éfeso trabajaba mucho, pero había dejado su primer amor." },
                ],
              },
              {
                id: "e3",
                narra: "Un hermano pregunta qué pueden hacer como iglesia.",
                pregunta: "¿Qué les propones?",
                opciones: [
                  { texto: "El remedio de Cristo: recordar de dónde cayeron, arrepentirse y volver a las primeras obras.", valor: 2, explica: "Es el remedio de Cristo para Éfeso (Apocalipsis 2:5); después se planea juntos cómo volver al amor." },
                  { texto: "Orar juntos para tener más amor, pero sin hablar nunca de arrepentimiento ni de volver atrás.", valor: 1, explica: "Orar es parte de volver al amor, pero el remedio de Cristo incluye arrepentirse y volver a las primeras obras." },
                  { texto: "Trabajar todavía más, porque el amor vuelve solo con mucho esfuerzo.", valor: 0, explica: "Éfeso ya hacía muchas cosas: el remedio es recordar, arrepentirse y volver a las primeras obras." },
                ],
              },
            ],
          },
          {
            apoyo: "Jesús no le promete librarla del sufrimiento, sino estar con ella",
            ref: "Apocalipsis 2:10",
            situacion: "Guías el estudio bíblico de un grupo de hermanos que sufren burlas en su trabajo por su fe, y varios tienen poco dinero. Están desanimados.",
            escenas: [
              {
                id: "e1",
                narra: "Buscas una de las siete cartas que les hable a ellos.",
                pregunta: "¿Cuál escoges?",
                opciones: [
                  { texto: "La carta a Esmirna, pobre y perseguida, pero rica.", valor: 2, explica: "Esmirna, pobre y perseguida, se parece a lo que vive este grupo: es un espejo para ellos.", siguiente: "e2" },
                  { texto: "La carta a Filadelfia, que tiene poca fuerza, pero guarda la palabra.", valor: 1, explica: "Filadelfia también anima al que tiene poca fuerza, pero Esmirna, pobre y perseguida, se parece más a lo que viven.", siguiente: "e2" },
                  { texto: "La carta a Laodicea, que se cree rica y no ve su pobreza.", valor: 0, explica: "Laodicea es una iglesia rica y tibia: no se parece a lo que vive este grupo.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Al leer la carta a Laodicea, el grupo se siente acusado de algo que no vive.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Buscas la carta que se parece a lo que viven: la de Esmirna.", valor: 2, explica: "Cada iglesia puede encontrarse en alguna de las cartas: este grupo, en la de Esmirna.", siguiente: "e2" },
                  { texto: "Sigues con Laodicea y les pides que dejen de sentirse ricos y tibios.", valor: 0, explica: "Las cartas son un espejo: hay que escoger la que se parece a lo que vive el grupo.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya leen juntos la carta a Esmirna.",
                pregunta: "¿Qué les dices que les promete Jesús?",
                opciones: [
                  { texto: "Que no promete librarlos del sufrimiento, sino estar con ellos.", valor: 2, explica: "A Esmirna, Jesús no le promete librarla del sufrimiento, sino estar con ella." },
                  { texto: "Que está con ellos, y que muy pronto dejarán de sufrir del todo.", valor: 1, explica: "Es verdad que está con ellos, pero Jesús no promete librarlos del sufrimiento." },
                  { texto: "Que si tienen fe, desde mañana nadie se va a burlar más de ellos.", valor: 0, explica: "Jesús no le promete a Esmirna librarla del sufrimiento." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, quieres que se lleven una palabra para la semana.",
                pregunta: "¿Qué palabra les dejas?",
                opciones: [
                  { texto: "Que sean fieles hasta la muerte: Cristo les dará la corona de la vida.", valor: 2, explica: "«Sé fiel hasta la muerte, y yo te daré la corona de la vida»." },
                  { texto: "Que escondan su fe en el trabajo, para que nadie los moleste más por eso.", valor: 0, explica: "Jesús pide fidelidad hasta la muerte, no esconder la fe." },
                  { texto: "Que dejen de reunirse por un tiempo, hasta que se terminen las burlas.", valor: 0, explica: "Jesús promete estar con su iglesia en medio del sufrimiento." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el trasfondo del Apocalipsis: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Las siete iglesias estaban en la provincia romana de Asia, en lo que hoy es Turquía.", verdad: true, explica: "Juan recibió cartas para siete iglesias reales de la provincia romana de Asia.", apoyo: "siete iglesias reales de la provincia romana de Asia, en lo que hoy es Turquía" },
              { texto: "Las siete iglesias de las cartas eran iglesias imaginarias.", verdad: false, explica: "Eran siete iglesias reales de la provincia romana de Asia.", apoyo: "recibió cartas para siete iglesias reales" },
              { texto: "Antes de mostrar el futuro, Jesús habla a su iglesia del presente.", verdad: true, explica: "El libro empieza con Cristo en medio de su iglesia y con las cartas a las siete iglesias.", apoyo: "Antes de mostrar el futuro, Jesús habla a su iglesia del presente" },
            ],
          },
          {
            consigna: "Sobre Juan, Cristo y la fecha del Apocalipsis: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El Apocalipsis empieza con una visión de Cristo en medio de su iglesia.", verdad: true, explica: "Cristo resucitado está en medio de su iglesia: «No temas; yo soy el primero y el último».", apoyo: "El Apocalipsis empieza con una visión de Cristo en medio de su iglesia", ref: "Apocalipsis 1:17-18" },
              { texto: "Según la fecha que se tome, cambia el mensaje del libro.", verdad: false, explica: "La fecha cambia algunos detalles de la interpretación, pero no el mensaje: Cristo es Señor y su iglesia debe ser fiel.", apoyo: "La fecha cambia algunos detalles de la interpretación, pero no el mensaje" },
              { texto: "Juan escribió a las siete iglesias desde la ciudad de Roma.", verdad: false, explica: "Juan estaba desterrado en la isla de Patmos por causa de la palabra de Dios.", apoyo: "Juan estaba desterrado en la isla de Patmos por causa de la palabra de Dios (Apocalipsis 1:9)", ref: "Apocalipsis 1:9" },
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
            apoyo: "Paso 4, seguir el remedio de Cristo: recordar de dónde cayeron, arrepentirse y volver a las primeras obras (Apocalipsis 2:5)",
            ref: "Apocalipsis 2:1-7",
            clave: {
              id: "pr-biblicos-avanzados-3-4-a7-1",
              tipo: "corta",
              pregunta: "Una iglesia de hoy se parece a Éfeso. ¿Cómo le aplicarías esa carta, paso a paso?",
              ideas: [
                { id: "bueno", peso: 30, texto: "Reconocer lo bueno: trabajo, paciencia y doctrina sana.", formas: ["reconoc* lo bueno", "lo bueno", "su trabajo", "paciencia", "doctrina sana", "sana doctrina", "elogi*"] },
                { id: "problema", peso: 30, texto: "Nombrar el problema: hacen muchas cosas, pero sin el amor del principio.", formas: ["primer amor", "amor del principio", "sin amor", "sin el amor", "perdi* (el|su) amor", "dej* (el|su) amor"] },
                { id: "remedio", peso: 40, texto: "Seguir el remedio de Cristo: recordar de dónde cayeron, arrepentirse y volver a las primeras obras.", formas: ["arrepent*", "arrepient*", "arrepint*", "primeras obras", "de donde cayeron", "record* de donde", "volver al amor", "volv* a las primeras"] },
              ],
              modelo: "Primero reconocería lo bueno: su trabajo, su paciencia y su doctrina sana. Después nombraría el problema: hacen mucho, pero sin el amor del principio. Y seguiría el remedio de Cristo: recordar de dónde cayeron, arrepentirse y volver a las primeras obras.",
            },
          },
          {
            apoyo: "Laodicea: no es fría ni caliente; se cree rica y no ve su pobreza (Apocalipsis 3:15-17)",
            ref: "Apocalipsis 3:20",
            clave: {
              id: "pr-biblicos-avanzados-3-4-a7-2",
              tipo: "corta",
              pregunta: "Una iglesia de hoy se parece a Laodicea: se cree rica y no ve su pobreza. ¿Qué le diría Cristo, según la carta, y qué invitación le hace?",
              ideas: [
                { id: "tibia", peso: 35, texto: "Cristo conoce sus obras: no es fría ni caliente, es tibia.", formas: ["tibi*", "ni fria ni caliente", "fria ni caliente", "no es fria"] },
                { id: "arrepentirse", peso: 30, texto: "La reprende y la llama al arrepentimiento.", formas: ["arrepent*", "arrepient*", "arrepint*", "reprend*"] },
                { id: "puerta", peso: 35, texto: "La invita: yo estoy a la puerta y llamo; es una iglesia que lo había dejado afuera.", formas: ["a la puerta", "puerta y llam*", "llama a la puerta", "dejado afuera", "lo dej* afuera", "abr* la puerta", "oiga su voz", "oigan su voz"] },
              ],
              modelo: "Cristo le diría que conoce sus obras: no es fría ni caliente, es tibia. La reprendería y la llamaría al arrepentimiento, y le haría una invitación: yo estoy a la puerta y llamo, porque lo había dejado afuera.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Cómo leer el Apocalipsis
    "biblicos-avanzados-3-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué ven en el Apocalipsis las distintas maneras de leerlo?", reverso: "Unos, el siglo primero; otros, la historia de la iglesia, el fin de los tiempos o la lucha entre Dios y el mal.", apoyo: "Unos ven en él la historia del siglo primero; otros, la historia de la iglesia; otros, el fin de los tiempos; otros, la lucha de siempre entre Dios y el mal" },
              { frente: "¿Para qué ayuda conocer las posturas sobre el Apocalipsis?", reverso: "Para enseñar con humildad y no perder el mensaje.", apoyo: "Conocer las posturas ayuda a enseñar con humildad y a no perder el mensaje" },
              { frente: "¿Dónde debe empezar toda lectura del Apocalipsis?", reverso: "En el trono: Dios está en el trono.", apoyo: "Toda lectura del libro debe empezar aquí: Dios está en el trono" },
              { frente: "¿Quién es el único digno de abrir el libro?", reverso: "El Cordero, que fue inmolado y con su sangre nos redimió.", apoyo: "El único digno de abrir el libro es el Cordero" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Con qué cuatro nombres se conocen las maneras de leer el Apocalipsis?", reverso: "Preterista, historicista, futurista e idealista.", apoyo: "El Apocalipsis se ha leído de cuatro maneras: preterista, historicista, futurista e idealista" },
              { frente: "¿En qué manos está la historia, según Apocalipsis 5?", reverso: "En las manos del Cristo crucificado.", apoyo: "La historia está en las manos del Cristo crucificado" },
              { frente: "¿Sabe alguien el día y la hora de la venida de Cristo?", reverso: "No: nadie lo sabe, y los que pusieron fechas se equivocaron.", apoyo: "Nadie sabe el día ni la hora (Mateo 24:36): los que pusieron fechas se equivocaron" },
              { frente: "¿Cómo se enseñan estas posturas sin dividir a la iglesia?", reverso: "Con cada una y sus textos, diciendo en qué coinciden, sin fechas y terminando en Cristo.", apoyo: "Puedes enseñar estas posturas sin dividir a la iglesia: presenta cada una con sus textos, di en qué coinciden todas, no pongas fechas y termina siempre en Cristo, que es digno, que vence y que viene" },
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
            consigna: "Une cada manera de leer el Apocalipsis con algunos que la siguieron.",
            pares: [
              ["Preterista", "Luis de Alcázar (1614) y, hoy, Kenneth Gentry"],
              ["Historicista", "Joaquín de Fiore, los reformadores e Isaac Newton"],
              ["Futurista", "Francisco Ribera y, después, J. N. Darby"],
              ["Idealista", "William Milligan (1889)"],
            ],
            apoyo: "El Apocalipsis se ha leído de cuatro maneras: preterista, historicista, futurista e idealista",
            explica: "Luis de Alcázar y Kenneth Gentry siguieron la preterista; Joaquín de Fiore, los reformadores e Isaac Newton, la historicista; Francisco Ribera y J. N. Darby, la futurista; y William Milligan, la idealista.",
          },
          {
            consigna: "Une cada manera de leer el Apocalipsis con lo que ve en el libro y con alguien que la siguió.",
            pares: [
              ["Preterista", "Ve casi todo cumplido en el siglo primero, como Luis de Alcázar"],
              ["Historicista", "Ve anunciada la historia de la iglesia, como Isaac Newton"],
              ["Futurista", "Ve hechos todavía futuros, como Francisco Ribera"],
              ["Idealista", "Ve la lucha de siempre entre Dios y el mal, como William Milligan"],
            ],
            apoyo: "Las cuatro maneras de leer el Apocalipsis",
            explica: "La preterista ve casi todo cumplido en el siglo primero; la historicista, la historia de la iglesia hasta el fin; la futurista, hechos todavía futuros, al final de la historia; y la idealista, la lucha de siempre entre Dios y el mal.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre las cuatro maneras de leer el Apocalipsis tiene un error. Tócala.",
            frases: [
              "La escuela preterista dice que casi todo se cumplió en el siglo primero.",
              "La escuela historicista dice que el libro anuncia la historia de la iglesia hasta el fin.",
              "La escuela futurista dice que el libro solo habla de Jerusalén y de Roma.",
              "La escuela idealista dice que el libro muestra con símbolos la lucha de siempre entre Dios y el mal.",
            ],
            malo: 2,
            correccion: "La escuela futurista dice que la mayor parte describe hechos todavía futuros, al final de la historia.",
            apoyo: "La mayor parte describe hechos todavía futuros, al final de la historia",
            explica: "La que ve casi todo cumplido en el siglo primero, con Jerusalén o con Roma, es la preterista; la futurista dice que la mayor parte describe hechos todavía futuros.",
          },
          {
            consigna: "Una de estas frases sobre lo que ve cada manera de leer el Apocalipsis tiene un error. Tócala.",
            frases: [
              "Para la escuela preterista, casi todo se cumplió con Jerusalén o con Roma.",
              "Para la escuela historicista, el libro anuncia la historia de la iglesia.",
              "Para la escuela idealista, el libro anuncia solo hechos del final de la historia.",
              "Para la escuela futurista, la mayor parte describe hechos todavía futuros.",
            ],
            malo: 2,
            correccion: "Para la escuela idealista, el libro muestra con símbolos la lucha de siempre entre Dios y el mal.",
            apoyo: "El libro muestra con símbolos la lucha de siempre entre Dios y el mal",
            explica: "La idealista ve en el libro la lucha de siempre entre Dios y el mal, mostrada con símbolos; la que mira los hechos del final de la historia es la futurista.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Lo afirman todos los creyentes o es algo que se discute? Lleva cada frase a su grupo.",
            grupos: ["Lo afirman todos", "Se discute"],
            frases: [
              { texto: "Cristo vuelve en persona", grupo: 0 },
              { texto: "Habrá resurrección y juicio", grupo: 0 },
              { texto: "Dios hará nuevas todas las cosas", grupo: 0 },
              { texto: "Nadie sabe el día ni la hora", grupo: 0 },
              { texto: "El orden de los hechos", grupo: 1 },
              { texto: "El sentido de los mil años", grupo: 1 },
              { texto: "El momento del rapto", grupo: 1 },
            ],
            apoyo: "Todos afirman que Cristo vuelve en persona, que habrá resurrección y juicio, y que Dios hará nuevas todas las cosas",
            ref: "Mateo 24:36",
            explica: "Todos afirman que Cristo vuelve en persona, que habrá resurrección y juicio, que Dios hará nuevas todas las cosas y que nadie sabe el día ni la hora. Se discute el orden de los hechos, el sentido de los mil años y el momento del rapto.",
          },
          {
            consigna: "Sobre el milenio y el rapto, ¿es algo en que todos coinciden o algo en que no piensan igual? Lleva cada frase a su grupo.",
            grupos: ["En esto todos coinciden", "En esto no piensan igual"],
            frases: [
              { texto: "Dios está en el trono", grupo: 0 },
              { texto: "El Cordero inmolado es digno", grupo: 0 },
              { texto: "Cristo vence y los suyos reinan con él", grupo: 0 },
              { texto: "Los muertos en Cristo resucitarán", grupo: 0 },
              { texto: "Cuándo ocurre el rapto", grupo: 1 },
              { texto: "Qué sentido tienen los mil años", grupo: 1 },
              { texto: "En qué orden suceden los hechos", grupo: 1 },
            ],
            apoyo: "todos afirman lo mismo al final: Cristo vence y los suyos reinan con él",
            ref: "1 Tesalonicenses 4:16-17",
            explica: "Todos afirman que Dios está en el trono, que el Cordero inmolado es digno y que Cristo vence y los suyos reinan con él, y todos se apoyan en la promesa de que los muertos en Cristo resucitarán. No piensan igual sobre el momento del rapto, el sentido de los mil años ni el orden de los hechos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Ante el trono, ¿por qué dicen que el Señor es digno? Toca las palabras que lo dicen.",
            texto: "Señor, digno eres de recibir la gloria y la honra y el poder; [[porque tú creaste todas las cosas]]",
            apoyo: "Toda lectura del libro debe empezar aquí: Dios está en el trono",
            ref: "Apocalipsis 4:11",
            explica: "Juan oye la adoración: «Señor, digno eres de recibir la gloria y la honra y el poder; porque tú creaste todas las cosas». Toda lectura del libro debe empezar aquí: Dios está en el trono.",
          },
          {
            consigna: "¿Por qué el Cordero es el único digno de abrir el libro? Toca las palabras que lo dicen.",
            texto: "porque [[tú fuiste inmolado]], y [[con tu sangre nos has redimido para Dios]], de todo linaje y lengua y pueblo y nación",
            apoyo: "La historia está en las manos del Cristo crucificado",
            ref: "Apocalipsis 5:9",
            explica: "El único digno es el Cordero: «porque tú fuiste inmolado, y con tu sangre nos has redimido para Dios». La historia está en las manos del Cristo crucificado.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 5, no buscar el número en nombres de personas ni en productos de hoy",
            ref: "Apocalipsis 13:18",
            titulo: "El número de la bestia",
            relato: [
              "Das una clase sobre el Apocalipsis a los jóvenes de tu iglesia, y hoy llegan a Apocalipsis 13:18, el número 666.",
              "Un joven trae una lista de nombres de personas famosas y de productos que, según él, suman 666. Otros se ríen, y una muchacha se asusta.",
              "Quieres enseñar el pasaje con respeto, sin fechas y con el centro en Cristo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Por dónde empiezas?",
                opciones: [
                  { texto: "Por el texto: pide entendimiento y dice que es número de hombre.", bien: true, explica: "Es el primer paso del ejemplo: leer el texto, que pide entendimiento y dice que es número de hombre." },
                  { texto: "Por la lista del joven, para ver cuál de esos nombres suma mejor 666.", explica: "No se busca el número en nombres de personas ni en productos de hoy." },
                  { texto: "Por saltarte el versículo, porque es un tema que asusta a los jóvenes.", explica: "El libro trae bendición al que lo lee: el pasaje se enseña con respeto y con el centro en Cristo." },
                ],
                apoyo: "Paso 1, leer el texto: Apocalipsis 13:18 pide entendimiento y dice que es número de hombre",
                explica: "Primero se lee el texto; después se explica la costumbre antigua de dar valor de número a las letras.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo presentas la hipótesis más común sobre el 666?",
                opciones: [
                  { texto: "Como una hipótesis, no un hecho, y diciendo que hay otras lecturas.", bien: true, explica: "La lección pide aclarar que es una hipótesis, no un hecho, y que hay otras lecturas." },
                  { texto: "Como la única respuesta posible, sin mencionar ninguna otra lectura del texto.", explica: "Es una hipótesis, no un hecho, y hay otras lecturas." },
                  { texto: "Como un secreto que solo pueden entender los que estudian mucho el libro.", explica: "El libro no es un enigma escondido: se presenta la hipótesis como hipótesis, y se dice que hay otras lecturas." },
                ],
                apoyo: "Paso 4, aclarar que es una hipótesis, no un hecho, y que hay otras lecturas",
                explica: "Un buen maestro presenta las lecturas con honestidad: la más común es una hipótesis, no un hecho.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con la lista de nombres y productos?",
                opciones: [
                  { texto: "Les explicas que no se busca el número en nombres ni en productos de hoy.", bien: true, explica: "Es lo que pide la lección: no buscar el número en nombres de personas ni en productos de hoy." },
                  { texto: "Escoges el nombre que mejor suma 666 y se lo anuncias a toda la clase.", explica: "No se identifica a nadie de hoy con los símbolos: no se busca el número en nombres de personas." },
                  { texto: "Agregas a la lista los productos que tú mismo has visto en las tiendas de tu ciudad.", explica: "No se busca el número en productos de hoy." },
                ],
                apoyo: "Paso 5, no buscar el número en nombres de personas ni en productos de hoy",
                explica: "No se busca el número en nombres de personas ni en productos de hoy: así se evita poner fechas y asustar a la iglesia.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, aplicar: no adorar a la bestia ni recibir su marca es ser fiel al Cordero en todo (Apocalipsis 14:12)",
                clave: {
                  id: "pr-biblicos-avanzados-3-5-a6-1",
                  tipo: "corta",
                  pregunta: "La muchacha asustada te pregunta qué tiene que ver todo esto con su vida. ¿Qué le respondes?",
                  ideas: [
                    { id: "fiel", peso: 50, texto: "No adorar a la bestia ni recibir su marca es ser fiel al Cordero en todo.", formas: ["fiel al cordero", "fiel a cristo", "ser fiel", "fidelidad", "fieles", "no adorar a la bestia", "su marca"] },
                    { id: "cristo", peso: 50, texto: "El centro es Cristo, que es digno, que vence y que viene: no hay que vivir con miedo.", formas: ["es digno", "que vence", "cristo vence", "que viene", "cristo viene", "el cordero vence", "centro es cristo", "centro en cristo"] },
                  ],
                  modelo: "Le respondo que no adorar a la bestia ni recibir su marca es ser fiel al Cordero en todo. Y que el centro es Cristo, que es digno, que vence y que viene, así que no tiene que vivir con miedo.",
                },
              },
            ],
          },
          {
            apoyo: "Puedes enseñar estas posturas sin dividir a la iglesia: presenta cada una con sus textos, di en qué coinciden todas, no pongas fechas y termina siempre en Cristo, que es digno, que vence y que viene",
            ref: "Apocalipsis 20:4",
            titulo: "Dos hermanos discuten",
            relato: [
              "Diriges un estudio bíblico de adultos sobre Apocalipsis 20. Dos hermanos empiezan a discutir con fuerza sobre el milenio, y uno le dice al otro que no cree en la Biblia.",
              "Un nuevo creyente, que vino por primera vez, mira confundido.",
              "Quieres enseñar el tema sin dividir al grupo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Calmas la discusión y presentas cada postura con sus textos, sin despreciar a nadie.", bien: true, explica: "La lección enseña a presentar cada postura con sus textos, sin despreciar al que piensa distinto." },
                  { texto: "Le das la razón al hermano que habla más fuerte, para que la discusión termine pronto.", explica: "Las posturas se presentan con humildad, sin escoger por quién grita más." },
                  { texto: "Prohíbes para siempre en el grupo cualquier pregunta sobre el Apocalipsis.", explica: "Conocer las posturas ayuda a enseñar con humildad y a no perder el mensaje." },
                ],
                apoyo: "presenta cada una con sus textos",
                explica: "Se puede enseñar estas posturas sin dividir a la iglesia: cada una con sus textos y sin despreciar al que piensa distinto.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices al grupo sobre lo que todos afirman?",
                opciones: [
                  { texto: "Que todos afirman que Cristo vuelve, que habrá resurrección y juicio, y que Dios hará todo nuevo.", bien: true, explica: "Todos afirman que Cristo vuelve en persona, que habrá resurrección y juicio, y que Dios hará nuevas todas las cosas." },
                  { texto: "Que en esto no hay nada en lo que los creyentes estén de acuerdo, ni siquiera en que Cristo vuelve.", explica: "Por encima de lo que se discute, todos afirman lo mismo al final: Cristo vence y los suyos reinan con él." },
                  { texto: "Que solo los de una de las posturas creen de verdad que Cristo volverá en persona algún día.", explica: "Todos afirman que Cristo vuelve en persona." },
                ],
                apoyo: "Todos afirman que Cristo vuelve en persona, que habrá resurrección y juicio, y que Dios hará nuevas todas las cosas",
                explica: "Se discute el orden de los hechos, el sentido de los mil años y el momento del rapto; pero todos afirman lo central.",
              },
              {
                tipo: "situacion",
                pregunta: "El nuevo creyente pregunta en qué año volverá Cristo. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que nadie sabe el día ni la hora, y que los que pusieron fechas se equivocaron.", bien: true, explica: "Nadie sabe el día ni la hora (Mateo 24:36): los que pusieron fechas se equivocaron." },
                  { texto: "Que la próxima semana traerás el año exacto, calculado con los números del libro.", explica: "No se ponen fechas: nadie sabe el día ni la hora." },
                  { texto: "Que se lo pregunte al hermano que tenga la tabla más completa sobre el fin del mundo.", explica: "Nadie sabe el día ni la hora: los que pusieron fechas se equivocaron." },
                ],
                apoyo: "Nadie sabe el día ni la hora (Mateo 24:36): los que pusieron fechas se equivocaron",
                explica: "Se espera a Cristo con fe y con humildad, sin poner fechas.",
              },
              {
                tipo: "explica",
                apoyo: "Espero a Cristo con fe y con humildad, sin poner fechas y sin despreciar al que piensa distinto",
                clave: {
                  id: "pr-biblicos-avanzados-3-5-a6-2",
                  tipo: "corta",
                  pregunta: "¿Cómo cerrarías el estudio para que el grupo termine unido y con el centro en Cristo?",
                  ideas: [
                    { id: "coinciden", peso: 50, texto: "Diciendo en qué coinciden todas las posturas, sin despreciar al que piensa distinto.", formas: ["coincid*", "todos afirman", "lo que (todos|compartimos)", "lo que nos une", "sin despreciar", "respet*", "humildad"] },
                    { id: "cristo", peso: 50, texto: "Terminando en Cristo, que es digno, que vence y que viene.", formas: ["es digno", "que vence", "cristo vence", "que viene", "cristo viene", "termin* en cristo", "ador* (a|al) (cristo|cordero|jesus)"] },
                  ],
                  modelo: "Lo cerraría diciendo en qué coinciden todas las posturas, sin despreciar al que piensa distinto. Y terminaría en Cristo, que es digno, que vence y que viene, adorándolo juntos.",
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
            apoyo: "Todos afirman que Cristo vuelve en persona, que habrá resurrección y juicio, y que Dios hará nuevas todas las cosas",
            ref: "1 Tesalonicenses 4:16-17",
            clave: {
              id: "pr-biblicos-avanzados-3-5-a7-1",
              tipo: "corta",
              pregunta: "Aunque los creyentes no piensan igual sobre el milenio ni sobre el rapto, ¿qué afirman todos?",
              ideas: [
                { id: "vuelve", peso: 40, texto: "Que Cristo vuelve en persona.", formas: ["vuelve en persona", "cristo (vuelve|volvera|viene|vendra|regresa|regresara)", "su (venida|regreso)", "segunda venida"] },
                { id: "resurreccion", peso: 30, texto: "Que habrá resurrección y juicio.", formas: ["resurreccion", "resucitar*", "juicio"] },
                { id: "nuevas", peso: 30, texto: "Que Dios hará nuevas todas las cosas.", formas: ["nuevas todas las cosas", "todas las cosas nuevas", "hara nuevas", "hara todo nuevo", "nueva creacion", "cielo nuevo"] },
              ],
              modelo: "Todos afirman que Cristo vuelve en persona, que habrá resurrección y juicio, y que Dios hará nuevas todas las cosas. También que nadie sabe el día ni la hora.",
            },
          },
          {
            apoyo: "Los creyentes lo han entendido de varias maneras, y todos afirman lo mismo al final: Cristo vence y los suyos reinan con él",
            ref: "Apocalipsis 20:4",
            clave: {
              id: "pr-biblicos-avanzados-3-5-a7-2",
              tipo: "corta",
              pregunta: "Un nuevo creyente te pregunta por qué los cristianos no piensan igual sobre el milenio. ¿Qué le explicas, sin confundirlo?",
              ideas: [
                { id: "maneras", peso: 40, texto: "Que el texto del milenio, Apocalipsis 20:4, los creyentes lo han entendido de varias maneras.", formas: ["varias maneras", "distintas maneras", "diferentes maneras", "varias formas", "distintas formas", "lo han entendido", "lo entienden", "apocalipsis 20", "texto del milenio"] },
                { id: "comun", peso: 60, texto: "Que todos afirman lo mismo al final: Cristo vence y los suyos reinan con él.", formas: ["cristo vence", "vence", "reinan con (el|cristo)", "reinaran con (el|cristo)", "reinar con (el|cristo)", "lo mismo al final"] },
              ],
              modelo: "Le explico que el texto del milenio, Apocalipsis 20:4, los creyentes lo han entendido de varias maneras. Pero todos afirman lo mismo al final: Cristo vence y los suyos reinan con él.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. La nueva creación
    "biblicos-avanzados-3-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Con qué no termina el Apocalipsis, y con qué sí?", reverso: "No con una bestia ni con un desastre, sino con una boda, una ciudad y un jardín.", apoyo: "El Apocalipsis no termina con una bestia ni con un desastre, sino con una boda, una ciudad y un jardín" },
              { frente: "¿Quién es el que vuelve montado en el caballo blanco?", reverso: "El mismo Cordero que fue inmolado, llamado Fiel y Verdadero.", apoyo: "El que vuelve es el mismo Cordero que fue inmolado" },
              { frente: "¿Cuál es la meta de la historia, según Apocalipsis 21:3?", reverso: "El tabernáculo de Dios con los hombres: él morará con ellos.", apoyo: "La meta de la historia es esta: «He aquí el tabernáculo de Dios con los hombres, y él morará con ellos»" },
              { frente: "¿Qué ciudad cae en el final del Apocalipsis?", reverso: "Babilonia, la ciudad del orgullo y de la injusticia.", apoyo: "Cae Babilonia, la ciudad del orgullo y de la injusticia (Apocalipsis 18:2)" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Para qué se escribió el Apocalipsis?", reverso: "Para dar esperanza, no miedo.", apoyo: "El Apocalipsis se escribió para dar esperanza, no miedo" },
              { frente: "¿Cuál es la última promesa de la Biblia, y de quién es?", reverso: "De Jesús: «Ciertamente vengo en breve».", apoyo: "La última promesa de la Biblia es de Jesús: «Ciertamente vengo en breve»" },
              { frente: "¿Qué hará Dios con las lágrimas de su pueblo?", reverso: "Enjugará toda lágrima, y ya no habrá muerte.", apoyo: "Dios enjugará toda lágrima y ya no habrá muerte" },
              { frente: "¿Dónde termina la historia que empezó en Génesis con un jardín?", reverso: "En una ciudad jardín.", apoyo: "La historia que empezó en Génesis con un jardín termina en una ciudad jardín" },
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
            consigna: "¿Cómo se llamaba el que montaba el caballo blanco, y cómo juzga? Toca las palabras que lo dicen.",
            texto: "y el que lo montaba se llamaba [[Fiel y Verdadero]], y [[con justicia]] juzga y pelea",
            apoyo: "El que vuelve es el mismo Cordero que fue inmolado",
            ref: "Apocalipsis 19:11",
            explica: "Juan vio un caballo blanco, «y el que lo montaba se llamaba Fiel y Verdadero, y con justicia juzga y pelea». El que vuelve es el mismo Cordero que fue inmolado.",
          },
          {
            consigna: "Cuando Dios more con su pueblo, ¿qué ya no habrá? Toca las palabras que lo dicen.",
            texto: "Enjugará Dios toda lágrima de los ojos de ellos; y ya no habrá [[muerte]], ni habrá más [[llanto]], ni [[clamor]], ni [[dolor]]",
            apoyo: "Dios hace un cielo nuevo y una tierra nueva donde morará con su pueblo y enjugará toda lágrima (Apocalipsis 21:3-4)",
            ref: "Apocalipsis 21:4",
            explica: "«Enjugará Dios toda lágrima de los ojos de ellos; y ya no habrá muerte, ni habrá más llanto, ni clamor, ni dolor». Es la meta de la historia: Dios con su pueblo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre cómo termina el Apocalipsis: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El Apocalipsis termina con una boda, una ciudad y un jardín.", verdad: true, explica: "No termina con una bestia ni con un desastre, sino con una boda, una ciudad y un jardín.", apoyo: "El Apocalipsis no termina con una bestia ni con un desastre, sino con una boda, una ciudad y un jardín" },
              { texto: "El que vuelve como Fiel y Verdadero es un ángel distinto del Cordero.", verdad: false, explica: "El que vuelve es el mismo Cordero que fue inmolado.", apoyo: "El que vuelve es el mismo Cordero que fue inmolado", ref: "Apocalipsis 19:11" },
              { texto: "En el final del libro cae Babilonia, la ciudad del orgullo y de la injusticia.", verdad: true, explica: "Cae Babilonia, la ciudad del orgullo y de la injusticia (Apocalipsis 18:2).", apoyo: "Cae Babilonia, la ciudad del orgullo y de la injusticia (Apocalipsis 18:2)", ref: "Apocalipsis 18:2" },
            ],
          },
          {
            consigna: "Sobre la meta de la historia en el Apocalipsis: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En la nueva creación todavía habrá muerte, llanto y dolor.", verdad: false, explica: "Dios enjugará toda lágrima: «ya no habrá muerte, ni habrá más llanto, ni clamor, ni dolor».", apoyo: "Dios enjugará toda lágrima y ya no habrá muerte", ref: "Apocalipsis 21:4" },
              { texto: "Dios hace un cielo nuevo y una tierra nueva, y morará con su pueblo.", verdad: true, explica: "La meta de la historia es esta: «He aquí el tabernáculo de Dios con los hombres, y él morará con ellos».", apoyo: "Dios hace un cielo nuevo y una tierra nueva donde morará con su pueblo y enjugará toda lágrima (Apocalipsis 21:3-4)", ref: "Apocalipsis 21:3" },
              { texto: "El Apocalipsis se escribió para meterle miedo a la iglesia.", verdad: false, explica: "El Apocalipsis se escribió para dar esperanza, no miedo.", apoyo: "El Apocalipsis se escribió para dar esperanza, no miedo" },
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
            consigna: "Une lo que pasa en Génesis con lo que le responde en el Apocalipsis.",
            pares: [
              ["Dios crea los cielos y la tierra", "Dios hace un cielo nuevo y una tierra nueva"],
              ["El hombre pierde el árbol de la vida", "El árbol vuelve y sus hojas sanan a las naciones"],
              ["Entra la muerte", "Ya no habrá muerte"],
              ["El hombre se esconde de Dios", "Los siervos de Dios verán su rostro"],
            ],
            apoyo: "La historia que empezó en Génesis con un jardín termina en una ciudad jardín",
            ref: "Apocalipsis 22:1-4",
            explica: "En Génesis Dios crea los cielos y la tierra, el hombre pierde el árbol de la vida, entra la muerte y el hombre se esconde de Dios; en el Apocalipsis hay un cielo nuevo y una tierra nueva, el árbol vuelve, ya no habrá muerte y verán su rostro.",
          },
          {
            consigna: "Une cada cosa del principio de la Biblia con lo que pasa con ella en la nueva creación.",
            pares: [
              ["El jardín de Génesis", "La historia termina en una ciudad jardín"],
              ["El árbol de la vida", "Vuelve, y sus hojas sanan a las naciones"],
              ["Dios con su pueblo", "Él morará con ellos en el tabernáculo de Dios"],
              ["El hombre que se escondió de Dios", "Los siervos de Dios verán su rostro"],
            ],
            apoyo: "Relacionar la nueva creación con el principio de la Biblia: el jardín, el árbol de la vida y Dios con su pueblo",
            ref: "Apocalipsis 21:3-4",
            explica: "La Biblia que empezó en un jardín termina en una ciudad jardín; el árbol de la vida vuelve y sus hojas sanan a las naciones; Dios morará con su pueblo; y el hombre, que en Génesis se escondió de Dios, verá su rostro.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que vuelve en el final de la Biblia.",
            texto: "En el Apocalipsis vuelve el [[árbol]] de la vida, sus hojas [[sanan]] a las naciones y los siervos de Dios verán su [[rostro]].",
            distractores: ["muro", "hieren", "sombra"],
            errores: {
              muro: "Vuelve el árbol de la vida que el hombre perdió en Génesis.",
              hieren: "Las hojas del árbol sanan a las naciones (Apocalipsis 22:2).",
              sombra: "En Génesis el hombre se esconde de Dios; en el Apocalipsis verán su rostro.",
            },
            apoyo: "En Génesis el hombre pierde el árbol de la vida; en el Apocalipsis el árbol vuelve y sus hojas sanan a las naciones (Génesis 3:22-24; Apocalipsis 22:2)",
            ref: "Apocalipsis 22:2-4",
            explica: "En Génesis el hombre pierde el árbol de la vida y se esconde de Dios; en el Apocalipsis el árbol vuelve, sus hojas sanan a las naciones y los siervos de Dios verán su rostro.",
          },
          {
            consigna: "Completa cómo termina la historia que empezó en Génesis.",
            texto: "La historia que empezó con un [[jardín]] termina con un cielo [[nuevo]] y una tierra nueva, donde Dios [[morará]] con su pueblo.",
            distractores: ["desierto", "viejo", "peleará"],
            errores: {
              desierto: "La historia empezó en Génesis con un jardín y termina en una ciudad jardín.",
              viejo: "Dios hace un cielo nuevo y una tierra nueva (Apocalipsis 21:1).",
              "peleará": "Dios viene a vivir con su pueblo: él morará con ellos.",
            },
            apoyo: "Dios viene a vivir con su pueblo en un cielo nuevo y una tierra nueva",
            ref: "Apocalipsis 21:1-3",
            explica: "La historia que empezó en Génesis con un jardín termina en una ciudad jardín: Dios hace un cielo nuevo y una tierra nueva, y viene a vivir con su pueblo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 3, decir con sencillez la esperanza: Dios enjugará toda lágrima y ya no habrá muerte",
            ref: "Apocalipsis 21:3-4",
            titulo: "Un funeral en la familia de tu clase",
            relato: [
              "Eres maestro de la clase de adultos. Murió el esposo de una alumna fiel, y la familia te pide que estés con ellos y leas algo de la Biblia en el funeral.",
              "Al llegar, la alumna llora en silencio y sus hijos no saben qué decir.",
              "Llevas tu Biblia abierta en Apocalipsis 21.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero al llegar?",
                opciones: [
                  { texto: "Acompañas en silencio y escuchas antes de hablar.", bien: true, explica: "Es el primer paso del ejemplo de la lección: acompañar en silencio y escuchar antes de hablar." },
                  { texto: "Empiezas a explicar con detalle el capítulo 21 del Apocalipsis.", explica: "Primero se acompaña en silencio; la lectura va despacio y sin explicaciones largas." },
                  { texto: "Les pides que no lloren, porque llorar es una falta de fe.", explica: "Dios mismo enjugará toda lágrima: primero se acompaña en silencio y se escucha." },
                ],
                apoyo: "Paso 1, acompañar en silencio y escuchar antes de hablar",
                explica: "Antes de hablar, se acompaña en silencio y se escucha.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo lees el pasaje?",
                opciones: [
                  { texto: "Lees Apocalipsis 21:3-4 despacio, sin explicaciones largas.", bien: true, explica: "Es el segundo paso: leer Apocalipsis 21:3-4 despacio, sin explicaciones largas." },
                  { texto: "Lees los capítulos 19 al 22 completos, con todos sus detalles.", explica: "En el funeral se lee Apocalipsis 21:3-4 despacio, sin explicaciones largas." },
                  { texto: "Lees rápido un versículo y pasas a contar historias de tu vida.", explica: "Se lee despacio, y se dice con sencillez la esperanza." },
                ],
                apoyo: "Paso 2, leer Apocalipsis 21:3-4 despacio, sin explicaciones largas",
                explica: "La meta de la historia es esta: Dios morará con su pueblo y enjugará toda lágrima.",
              },
              {
                tipo: "situacion",
                pregunta: "Un hijo te pregunta cuándo volverá Cristo, para ver otra vez a su papá. ¿Qué haces?",
                opciones: [
                  { texto: "No pones fechas al regreso de Cristo ni prometes lo que la Biblia no dice.", bien: true, explica: "Es lo que pide la lección: no prometer lo que la Biblia no dice ni poner fechas al regreso de Cristo." },
                  { texto: "Le dices el año exacto en que, según tus propios cálculos, va a volver Cristo.", explica: "Nadie sabe el día ni la hora: no se ponen fechas al regreso de Cristo." },
                  { texto: "Le prometes que su papá lo va a visitar en sueños cada noche desde hoy.", explica: "No se promete lo que la Biblia no dice." },
                ],
                apoyo: "Paso 4, no prometer lo que la Biblia no dice ni poner fechas al regreso de Cristo",
                explica: "La esperanza está en Cristo, que estuvo muerto y vive para siempre.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, recordar que la esperanza está en Cristo, que estuvo muerto y vive para siempre (Apocalipsis 1:18)",
                clave: {
                  id: "pr-biblicos-avanzados-3-6-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué le dirías con sencillez a la familia, y qué harías después del funeral?",
                  ideas: [
                    { id: "lagrima", peso: 50, texto: "Que Dios enjugará toda lágrima y ya no habrá muerte, porque la esperanza está en Cristo, que estuvo muerto y vive para siempre.", formas: ["enjugar*", "toda lagrima", "lagrima*", "no habra muerte", "ya no habra", "vive para siempre", "estuvo muerto", "cristo vive"] },
                    { id: "acompanar", peso: 50, texto: "Oraría con la familia y la seguiría acompañando después del funeral.", formas: ["acompan*", "orar*", "orando", "los visitar*", "visitar* a", "estar con ellos", "seguir con ellos"] },
                  ],
                  modelo: "Les diría con sencillez que Dios enjugará toda lágrima y que ya no habrá muerte, porque Cristo estuvo muerto y vive para siempre. Después oraría con ellos y los seguiría acompañando después del funeral.",
                },
              },
            ],
          },
          {
            apoyo: "El Apocalipsis se escribió para dar esperanza, no miedo",
            ref: "Apocalipsis 21:3-4",
            titulo: "La última clase del Apocalipsis",
            relato: [
              "Terminas con tu clase de jóvenes una serie sobre el Apocalipsis. Algunos dicen que el libro les dejó miedo.",
              "Una joven que perdió a su abuela este año pregunta si de verdad hay esperanza para los que lloran.",
              "Quieres que la serie termine como termina el libro.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué les recuerdas a los que sienten miedo?",
                opciones: [
                  { texto: "Que el Apocalipsis se escribió para dar esperanza, no miedo.", bien: true, explica: "El Apocalipsis se escribió para dar esperanza, no miedo." },
                  { texto: "Que el miedo es bueno, porque así se portan mejor en la iglesia.", explica: "El libro se escribió para dar esperanza, no miedo." },
                  { texto: "Que el libro es tan oscuro que mejor no lo vuelvan a leer nunca.", explica: "El libro trae bendición al que lo lee, y termina con esperanza." },
                ],
                apoyo: "El Apocalipsis se escribió para dar esperanza, no miedo",
                explica: "El Apocalipsis no termina con una bestia ni con un desastre, sino con una boda, una ciudad y un jardín.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices a la joven que perdió a su abuela?",
                opciones: [
                  { texto: "Que Dios enjugará toda lágrima, y que ya no habrá muerte.", bien: true, explica: "Es la esperanza de Apocalipsis 21:3-4: Dios enjugará toda lágrima y ya no habrá muerte." },
                  { texto: "Que no llore, porque llorar muestra que le falta fe en Dios.", explica: "Dios mismo enjugará toda lágrima: él consuela a los que lloran." },
                  { texto: "Que su abuela le dirá en un sueño cuándo va a volver Cristo.", explica: "No se promete lo que la Biblia no dice ni se ponen fechas al regreso de Cristo." },
                ],
                apoyo: "Dios enjugará toda lágrima y ya no habrá muerte",
                explica: "«Enjugará Dios toda lágrima de los ojos de ellos; y ya no habrá muerte».",
              },
              {
                tipo: "situacion",
                pregunta: "¿Con qué terminas la última clase?",
                opciones: [
                  { texto: "Con la nueva creación y la oración de la iglesia: ven, Señor Jesús.", bien: true, explica: "Termina cada clase del libro con la nueva creación y con la oración de la iglesia: ven, Señor Jesús." },
                  { texto: "Con un repaso de las bestias y de las plagas, para que todos tengan cuidado.", explica: "El libro se escribió para dar esperanza: se termina con la nueva creación." },
                  { texto: "Con una tabla de fechas, para que sepan cuánto falta para el fin del mundo.", explica: "Nadie sabe el día ni la hora: no se ponen fechas." },
                ],
                apoyo: "Termina cada clase del libro con la nueva creación y con la oración de la iglesia: ven, Señor Jesús",
                explica: "La historia termina en una ciudad jardín, y la iglesia responde: ven, Señor Jesús.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, recordar que la esperanza está en Cristo, que estuvo muerto y vive para siempre (Apocalipsis 1:18)",
                clave: {
                  id: "pr-biblicos-avanzados-3-6-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué le dirías a la joven sobre dónde está su consuelo, con lo que enseña la lección?",
                  ideas: [
                    { id: "cristo", peso: 50, texto: "La esperanza está en Cristo, que estuvo muerto y vive para siempre.", formas: ["estuvo muerto", "vive para siempre", "cristo vive", "resucit*", "en cristo", "en jesus"] },
                    { id: "nueva", peso: 50, texto: "Dios hará un cielo nuevo y una tierra nueva, donde morará con su pueblo.", formas: ["morara con", "con su pueblo", "cielo nuevo", "tierra nueva", "nueva creacion", "ciudad jardin", "veran su rostro", "vera su rostro"] },
                  ],
                  modelo: "Le diría que la esperanza está en Cristo, que estuvo muerto y vive para siempre. Y que Dios hará un cielo nuevo y una tierra nueva, donde morará con su pueblo y enjugará toda lágrima.",
                },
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
            apoyo: "Y recuerda que la esperanza mueve a la misión, porque el Cordero redimió gente de toda nación (Apocalipsis 7:9)",
            ref: "Apocalipsis 21:4",
            clave: {
              id: "pr-biblicos-avanzados-3-6-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo cambia tu manera de sufrir y de servir saber cómo termina el Apocalipsis?",
              ideas: [
                { id: "lagrima", peso: 50, texto: "Sufro con esperanza y sin miedo: Dios enjugará toda lágrima y ya no habrá muerte.", formas: ["esperanza", "enjugar*", "toda lagrima", "lagrima*", "no habra muerte", "sin miedo", "consuel*"] },
                { id: "mision", peso: 50, texto: "Sirvo y evangelizo, porque la esperanza mueve a la misión: el Cordero redimió gente de toda nación.", formas: ["mueve a la mision", "mision", "toda nacion", "todas las naciones", "evangeliz*", "predic*", "redimi*", "anunci*"] },
              ],
              modelo: "Sufro con esperanza y sin miedo, porque Dios enjugará toda lágrima y ya no habrá muerte. Y sirvo con gozo y evangelizo, porque la esperanza mueve a la misión: el Cordero redimió gente de toda nación.",
            },
          },
          {
            apoyo: "la esperanza mueve a la misión, porque el Cordero redimió gente de toda nación (Apocalipsis 7:9)",
            ref: "Apocalipsis 7:9",
            clave: {
              id: "pr-biblicos-avanzados-3-6-a7-2",
              tipo: "corta",
              pregunta: "Un joven de tu clase dice que, si Cristo viene pronto, ya no vale la pena evangelizar ni servir. ¿Qué le respondes?",
              ideas: [
                { id: "mision", peso: 60, texto: "La esperanza mueve a la misión: el Cordero redimió gente de toda nación, y queremos que todos lo conozcan.", formas: ["mueve a la mision", "toda nacion", "todas las naciones", "redimi*", "mision"] },
                { id: "venida", peso: 40, texto: "Mientras esperamos su venida, oramos ven, Señor Jesús, y vivimos fieles, sin poner fechas.", formas: ["ven senor", "ven jesus", "sin poner fechas", "nadie sabe", "fiel*", "esperamos", "mientras"] },
              ],
              modelo: "Le respondo que la esperanza mueve a la misión: el Cordero redimió gente de toda nación, y queremos que todos lo conozcan. Mientras esperamos su venida, oramos ven, Señor Jesús, y servimos fieles.",
            },
          },
        ],
      },
    ],
  },
};
