/**
 * El camino de «Las doce tribus» y «Esgrima bíblica» (pedido de Luis, 1-ene-2027), igual que los de `caminos.ts`, que los junta
 * todos. Cada capítulo cambia de verdad cómo se juega: de qué parte de la Biblia son las preguntas, el reloj, cuántas son y los
 * rivales; en las tribus, también con cuál se juega. Las metas se midieron con partidas simuladas (docs/juegos-de-preguntas.md).
 */
import type { Camino } from "./avance";

const ventaja = { t: "Gana con {0} puntos de ventaja", uno: "Gana con un punto de ventaja", tipo: "mayor" } as const;
export const CAMINOS_DE_PREGUNTAS: Record<string, Camino> = {
  tribus: {
    gana: "Que ninguna tribu sume más que la tuya",
    historia: {
      titulo: "Cada uno junto a su bandera",
      texto: "Jacob, Josué, Débora, Gedeón, David, Elías y Pablo cuentan los días en que las tribus se juntaron.",
      capitulos: [
        { titulo: "Doce hijos, doce palabras", quien: "israel", nivel: "facil", opciones: { preguntas: "8", reloj: "calma", parte: "ley", tribus: "neftali,zabulon" }, metas: [["robos", 1], ["aciertos", 3]], ref: "Génesis 49:28", texto: "Antes de morir junté a mis doce hijos alrededor de mi cama, y a cada uno le dije su palabra. A Judá lo llamé león; a Neftalí, cierva suelta; a Zabulón, puerto de naves. Eran muy distintos, y todos eran míos. Hoy vas con Neftalí: si dudas, quita dos respuestas." },
        { titulo: "Una piedra por cada tribu", quien: "josue", nivel: "facil", rivales: 2, opciones: { preguntas: "12", reloj: "normal", parte: "historia", tribus: "aser,jose,simeon" }, metas: [["robos", 2], ["aciertos", 4]], ref: "Josué 4:20", texto: "Pasamos el Jordán en seco, y mandé que doce hombres sacaran doce piedras del río, una por cada tribu. Las levanté en Gilgal para que los hijos preguntaran y sus padres les contaran. Junta tú las tuyas, una con cada acierto. Vas con Aser, que puede cambiar una pregunta por otra." },
        { titulo: "Las que vinieron y las que no", quien: "debora", nivel: "normal", rivales: 2, opciones: { preguntas: "12", reloj: "normal", parte: "antiguo", tribus: "zabulon,isacar,neftali" }, metas: [["ayudas", 1], ["robos", 2]], ref: "Jueces 5:2", texto: "Cuando hubo que salir a la batalla, unas tribus se quedaron con sus rebaños y otras junto a sus naves. Zabulón y Neftalí arriesgaron la vida, y los de Isacar bajaron conmigo al valle. Después lo canté para que nadie lo olvidara. Hoy están aquí las tres que vinieron." },
        { titulo: "Mensajeros por todo Manasés", quien: "gedeon", nivel: "normal", rivales: 3, opciones: { preguntas: "12", reloj: "normal", parte: "todo", tribus: "jose,aser,zabulon,neftali" }, metas: [["pronto", 1], ["aciertos", 3]], ref: "Jueces 6:35", texto: "Mi familia era pobre, y yo, el menor de la casa. Mandé mensajeros, y vinieron los míos, de Manasés, con Aser, Zabulón y Neftalí. Éramos treinta y dos mil, y Dios dejó a trescientos, para que nadie se alabara. Si quedas el último, no te apures: ahí es cuando tu pregunta vale el doble." },
        { titulo: "Todos de un mismo ánimo", quien: "david", nivel: "normal", rivales: 3, opciones: { preguntas: "20", reloj: "normal", parte: "antiguo", tribus: "juda,isacar,gad,simeon" }, metas: [["hilo", 4], ["robos", 3]], ref: "1 Crónicas 12:38", texto: "Primero reiné solo en Judá, siete años y medio. Después vinieron a Hebrón hombres de todas las tribus: los de Isacar, entendidos en los tiempos; los de Gad, los de Simeón… y comimos y bebimos juntos tres días. Esta partida es larga, como aquella fiesta." },
        { titulo: "El altar arreglado", quien: "elias", nivel: "dificil", opciones: { preguntas: "12", reloj: "normal", parte: "antiguo", tribus: "gad,juda" }, metas: [["pronto", 2], ["hilo", 5]], ref: "1 Reyes 18:31", texto: "El altar de Jehová estaba arruinado, y el reino, partido en dos. Aun así tomé doce piedras, una por cada tribu: delante de Dios seguían siendo doce. Lo arreglé, oré, y cayó fuego del cielo. Aquí ya no salen las preguntas fáciles." },
        { titulo: "De la tribu de Benjamín", quien: "pablo", nivel: "dificil", rivales: 2, opciones: { preguntas: "12", reloj: "normal", parte: "nuevo", tribus: "benjamin,juda,neftali" }, metas: [["hilo", 3], ["robos", 2]], ref: "Romanos 11:1", texto: "Soy israelita, de la tribu de Benjamín, y doy gracias por los míos. Pero conocer a Cristo vale más que cualquier linaje: él llama a las doce tribus y a la gente de todas las naciones. Con Benjamín, el primer robo que aciertes vale entero." },
      ],
    },
    rangos: ["Recién llegado al campamento", "Guardián de la tienda", "Portador de la bandera", "Príncipe de su tribu", "Anciano de Israel"],
    hechos: {
      aciertos: { t: "Acierta {0} preguntas en tu turno", uno: "Acierta una pregunta en tu turno" },
      robos: { t: "Roba {0} preguntas", uno: "Roba una pregunta" },
      hilo: { t: "Acierta {0} turnos seguidos", tipo: "mayor" },
      pronto: { t: "Acierta {0} preguntas en menos de siete segundos", uno: "Acierta una pregunta en menos de siete segundos" },
      ayudas: { t: "Acierta {0} veces con la ayuda de tu tribu", uno: "Acierta con la ayuda de tu tribu" },
      limpias: { t: "Gana {0} partidas sin fallar en tu turno", uno: "Gana sin fallar en tu turno" },
      ventaja,
    },
    misiones: [["partidas", 1], ["aciertos", 3], ["robos", 1], ["ayudas", 1], ["aciertos", 8], ["pronto", 2], ["ganadas", 1], ["hilo", 3], ["robos", 4]],
    logros: [
      { id: "aciertos", nombre: "Mi campamento crece", metas: [10, 120, 600] },
      { id: "robos", nombre: "A la mañana comerá la presa", metas: [3, 40, 200] },
      { id: "ayudas", nombre: "La bendición de Jacob", metas: [1, 15, 80] },
      { id: "hilo", nombre: "Delante en la marcha", metas: [3, 4, 6] },
      { id: "limpias", nombre: "Sin dar un paso atrás", metas: [1, 8, 30] },
      { id: "dificiles", nombre: "Doce piedras", metas: [1, 6, 20] },
    ],
  },
  esgrima: {
    gana: "Halla los versículos antes que los demás",
    historia: {
      titulo: "La espada del Espíritu",
      texto: "Timoteo, Esdras, Ezequías, Daniel, Priscila, Lucas y Pablo cuentan cómo aprendieron a manejar las Escrituras.",
      capitulos: [
        { titulo: "Desde la niñez", quien: "timoteo", nivel: "facil", opciones: { preguntas: "8", reloj: "calma", parte: "evangelios" }, metas: [["aciertos", 6], ["hilo", 4]], ref: "2 Timoteo 3:15", texto: "Mi abuela Loida y mi madre Eunice tenían una fe muy viva, y conozco las Escrituras desde niño. De tanto oírlas se me quedaron dentro. Tú también sabes más de las que crees. Sale una cita: busca sin prisa el versículo que le toca." },
        { titulo: "Desde el alba hasta el mediodía", quien: "esdras", nivel: "facil", rivales: 2, opciones: { preguntas: "12", reloj: "normal", parte: "comienzos" }, metas: [["aciertos", 9], ["hilo", 5]], ref: "Nehemías 8:8", texto: "Subí a un púlpito de madera y abrí el libro delante de todos, y el pueblo entero se puso en pie. Leímos desde el alba hasta el mediodía, y muchos lloraban al entender. Aquí salen la ley y la historia: las mismas palabras te dicen de qué libro vienen." },
        { titulo: "Los copistas del rey", quien: "ezequias", nivel: "normal", opciones: { preguntas: "12", reloj: "normal", parte: "poesia" }, metas: [["primeros", 7], ["pronto", 3]], ref: "Proverbios 25:1", texto: "Mandé a mis hombres que copiaran los proverbios de Salomón, y por eso los lees tú hoy. También hice que volvieran a cantarse los salmos en el templo. En esta partida solo hay salmos, proverbios y libros de sabiduría: se parecen mucho, así que fíjate bien." },
        { titulo: "Atentamente en los libros", quien: "daniel", nivel: "normal", rivales: 2, opciones: { preguntas: "12", reloj: "normal", parte: "profetas" }, metas: [["aciertos", 8], ["primeros", 6]], ref: "Daniel 9:2", texto: "Ya era viejo y vivía lejos de mi tierra. Leyendo a Jeremías entendí que los setenta años de Jerusalén se estaban cumpliendo, y me puse a orar. Un versículo leído a tiempo cambia el día. Hoy solo hablan los profetas." },
        { titulo: "Más exactamente", quien: "priscila", nivel: "normal", rivales: 3, opciones: { preguntas: "12", reloj: "normal", parte: "cartas" }, metas: [["versos", 4], ["hilo", 5]], ref: "Hechos 18:26", texto: "Mi esposo Aquila y yo hacíamos tiendas, y Pablo trabajó en nuestra casa. Un día oímos a Apolos: hablaba muy bien, pero le faltaba una parte, y se la explicamos aparte, más exactamente. En las cartas también hay que ser exacto: capítulo y versículo." },
        { titulo: "Los de Berea", quien: "lucas", nivel: "dificil", opciones: { preguntas: "12", reloj: "normal", parte: "todo" }, metas: [["aciertos", 9], ["primeros", 7]], ref: "Hechos 17:11", texto: "Escribí los viajes de Pablo. En Berea lo oyeron con gusto, pero no les bastó: cada día buscaban en las Escrituras si aquello era así. Haz tú lo mismo. Ahora casi todas las respuestas que no son salen del mismo libro." },
        { titulo: "La espada en la mano", quien: "pablo", nivel: "dificil", rivales: 2, opciones: { preguntas: "20", reloj: "normal", parte: "todo" }, metas: [["hilo", 6], ["primeros", 9]], ref: "Efesios 6:17", texto: "Estaba en cadenas cuando escribí sobre la armadura de Dios. Casi toda es para resistir; la espada es la palabra de Dios, y guardada en un estante no sirve. Esta es la esgrima grande: veinte rondas de toda la Biblia, contra dos que casi nunca fallan." },
      ],
    },
    rangos: ["Oyente", "Lector", "Escudriñador", "Escriba diligente", "Espada bien afilada"],
    hechos: {
      aciertos: { t: "Acierta {0} rondas", uno: "Acierta una ronda" },
      primeros: { t: "Sé el primero en hallar {0} versículos", uno: "Sé el primero en hallar un versículo" },
      hilo: { t: "Acierta {0} rondas seguidas", tipo: "mayor" },
      pronto: { t: "Acierta {0} rondas en menos de ocho segundos", uno: "Acierta una ronda en menos de ocho segundos" },
      versos: { t: "Halla el versículo de {0} citas", uno: "Halla el versículo de una cita" },
      limpias: { t: "Termina {0} partidas sin fallar ninguna", uno: "Termina una partida sin fallar ninguna" },
      ventaja,
    },
    misiones: [["partidas", 1], ["aciertos", 6], ["primeros", 2], ["versos", 5], ["hilo", 4], ["pronto", 2], ["ganadas", 1], ["primeros", 8], ["aciertos", 20]],
    logros: [
      { id: "aciertos", nombre: "En mi corazón he guardado tus dichos", metas: [20, 300, 1500] },
      { id: "primeros", nombre: "El primero en hallarlo", metas: [5, 100, 500] },
      { id: "hilo", nombre: "Capítulo y versículo", metas: [5, 10, 18] },
      { id: "pronto", nombre: "Como relámpago", metas: [3, 50, 250] },
      { id: "limpias", nombre: "Ni una tilde", metas: [1, 10, 40] },
      { id: "dificiles", nombre: "Obrero aprobado", metas: [1, 6, 20] },
    ],
  },
};
