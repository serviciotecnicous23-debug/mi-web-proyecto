/** El camino de los juegos de la carpeta «De la Biblia» que usan el motor de mente (igual que `caminos-mente.ts`, que los junta todos). */
import type { Camino } from "../mesa/avance";
import { HECHOS_DE_MENTE } from "./base";

const h = HECHOS_DE_MENTE;
const sinError = { t: "Termina {0} sin ningún error", uno: "Termina sin ningún error" };
export const CAMINOS_DE_MENTE_3: Record<string, Camino> = {
  soy: {
    gana: "Descubre a todos los que hablan detrás del velo",
    historia: {
      titulo: "Detrás del velo",
      texto: "Moisés, Jacob, José, Samuel, Ester y Pablo cuentan el día en que alguien no sabía quién era quién. Escucha bien la voz.",
      capitulos: [
        { titulo: "Azul, púrpura y carmesí", quien: "moises", nivel: "facil", metas: [["conocidos", 4], ["pistas", 2]], ref: "Éxodo 26:31", texto: "Dios me mostró cómo hacer el tabernáculo. Dentro colgamos un velo de azul, púrpura, carmesí y lino torcido, y nadie veía lo que había detrás. Aquí también hay alguien detrás del velo, pero sí se le puede oír. Lee lo que dice y toca su nombre." },
        { titulo: "La voz es la voz de Jacob", quien: "jacob", nivel: "facil", metas: [["hilo", 3], ["minutos", 4]], ref: "Génesis 27:22", texto: "Mi padre Isaac ya no veía. Entré con la ropa de mi hermano Esaú y con pieles de cabrito en las manos. Él reconoció mi voz, pero le hizo más caso a lo que tocaba, y se equivocó. No te vayas por lo primero que parece: escucha lo que dice cada uno." },
        { titulo: "Yo soy José", quien: "jose", nivel: "normal", metas: [["conocidos", 5], ["pistas", 2]], ref: "Génesis 45:4", texto: "Mis hermanos vinieron a Egipto por trigo. Yo los conocí enseguida, pero ellos a mí no: hacía más de veinte años que me habían vendido. Mandé salir a todos, lloré y les dije quién era. No podían ni contestarme. A veces tienes delante a quien buscas." },
        { titulo: "¿Quién me llama?", quien: "samuel", nivel: "normal", metas: [["alPrimer", 1], ["minutos", 5]], ref: "1 Samuel 3:10", texto: "Era un muchacho y dormía en el tabernáculo. Oí mi nombre y corrí a donde Elí: «Aquí estoy». Tres veces corrí, y él no me había llamado. A la cuarta respondí: «Habla, porque tu siervo oye». Intenta reconocer a alguien con su primera pista." },
        { titulo: "No lo dijo a nadie", quien: "ester", nivel: "normal", metas: [["limpias", 1], ["sinError", 1]], ref: "Ester 2:20", texto: "Viví en el palacio de Susa y llegué a ser reina, y nadie sabía de qué pueblo era yo. Mardoqueo me había pedido que no lo dijera. El día en que hubo que salvar a los míos, lo dije delante del rey. Descúbrelos a todos sin fallar." },
        { titulo: "No creían que fuera él", quien: "pablo", nivel: "dificil", metas: [["conocidos", 6], ["pistas", 2]], ref: "Hechos 9:26", texto: "Yo perseguía a la iglesia, hasta que Jesús me salió al encuentro. Cuando volví a Jerusalén, los discípulos me tenían miedo: no creían que yo fuera uno de ellos. Bernabé les contó lo que me había pasado. Aquí el velo no se abre hasta que aciertas." },
      ],
    },
    rangos: ["Curioso", "Buen oído", "Conocedor de nombres", "Amigo de los profetas", "Quien los conoce a todos"],
    hechos: {
      ...h,
      conocidos: { t: "Descubre a {0} personajes sin pedir ayuda" },
      alPrimer: { t: "Reconoce a {0} con su primera pista", uno: "Reconoce a alguien con su primera pista" },
      hilo: { t: "Descubre a {0} seguidos sin fallar", tipo: "mayor" },
      sinError,
    },
    misiones: [["partidas", 2], ["conocidos", 6], ["deHoy", 1], ["hilo", 4], ["limpias", 1], ["alPrimer", 1], ["conocidos", 16], ["sinError", 1], ["normales", 3]],
    logros: [
      { id: "conocidos", nombre: "Los conozco por su nombre", metas: [25, 250, 1500] },
      { id: "alPrimer", nombre: "A la primera", metas: [5, 60, 400] },
      { id: "hilo", nombre: "Uno tras otro", metas: [5, 6, 8] },
      { id: "sinError", nombre: "Ni un nombre de más", metas: [1, 25, 120] },
      { id: "deHoy", nombre: "Cada día una visita", metas: [3, 30, 120] },
      { id: "marca", nombre: "Oído fino", metas: [240, 430, 760] },
    ],
  },
  donde: {
    gana: "Encuentra en el mapa dónde pasó cada cosa",
    historia: {
      titulo: "Alza tus ojos y mira",
      texto: "Abraham, Moisés, Josué, Jonás, Lucas y Pablo recorrieron estas tierras a pie y por mar. Búscalas tú en el mapa.",
      capitulos: [
        { titulo: "A los cuatro vientos", quien: "abraham", nivel: "facil", metas: [["lugares", 4], ["pistas", 2]], ref: "Génesis 13:14", texto: "Dios me dijo que alzara los ojos y mirara al norte, al sur, al oriente y al occidente: toda esa tierra sería para mis descendientes. Caminé por ella de punta a punta viviendo en tiendas. Lee lo que pasó y toca el punto donde fue." },
        { titulo: "Desde el monte Nebo", quien: "moises", nivel: "facil", metas: [["hilo", 3], ["minutos", 3]], ref: "Deuteronomio 34:4", texto: "Llevé al pueblo cuarenta años por el desierto. Al final subí al monte Nebo, y Dios me enseñó toda la tierra: el Jordán, el Neguev y la llanura de Jericó. La vi con mis ojos, aunque no entré. Mírala tú también, lugar por lugar." },
        { titulo: "La tierra en un libro", quien: "josue", nivel: "normal", opciones: { mapa: "israel" }, metas: [["lugares", 5], ["pistas", 2]], ref: "Josué 18:9", texto: "Faltaba repartir la tierra a siete tribus. Mandé a unos hombres a recorrerla, y la describieron en un libro, ciudad por ciudad. Ahora no hay puntos que escoger: toca el mapa donde creas que fue. Mientras más cerca, más vale." },
        { titulo: "Para el otro lado", quien: "jonas", nivel: "normal", opciones: { mapa: "antiguo" }, metas: [["lugares", 5], ["minutos", 5]], ref: "Jonás 1:3", texto: "Dios me mandó a Nínive, que quedaba al oriente. Yo bajé a Jope y me subí a una nave que iba a Tarsis, para el otro lado. Ya sabes cómo me fue. Aquí las distancias son largas: fíjate bien hacia dónde queda cada lugar." },
        { titulo: "Pasa a Macedonia", quien: "lucas", nivel: "normal", opciones: { mapa: "pablo" }, metas: [["hilo", 4], ["limpias", 1]], ref: "Hechos 16:10", texto: "Pablo vio en la noche a un varón macedonio que le rogaba que pasara a ayudarlos. Enseguida buscamos barco, y yo iba con él. Zarpamos de Troas y fuimos de puerto en puerto. Lo escribí todo para que supieras dónde fue." },
        { titulo: "Desde Jerusalén", quien: "pablo", nivel: "dificil", metas: [["lugares", 6], ["pistas", 2]], ref: "Romanos 15:19", texto: "Desde Jerusalén, y por los alrededores hasta Ilírico, todo lo llené del evangelio de Cristo. Fueron miles de kilómetros, casi todos a pie. Aquí el mapa no trae ningún nombre escrito: solo la tierra, los ríos y el mar." },
      ],
    },
    rangos: ["Viajero", "Caminante", "Guía de caravanas", "Conocedor de la tierra", "Maestro del mapa"],
    hechos: {
      ...h,
      lugares: { t: "Encuentra {0} lugares sin pedir ayuda" },
      justos: { t: "Toca {0} veces el lugar justo", uno: "Toca el lugar justo" },
      hilo: { t: "Encuentra {0} lugares seguidos", tipo: "mayor" },
      sinError,
    },
    misiones: [["partidas", 2], ["lugares", 7], ["deHoy", 1], ["hilo", 4], ["limpias", 1], ["justos", 2], ["lugares", 20], ["sinError", 1], ["normales", 3]],
    logros: [
      { id: "lugares", nombre: "Toda la tierra", metas: [30, 300, 1800] },
      { id: "justos", nombre: "En el lugar justo", metas: [5, 80, 500] },
      { id: "hilo", nombre: "Sin perder el camino", metas: [5, 7, 10] },
      { id: "sinError", nombre: "Nunca extraviado", metas: [1, 20, 100] },
      { id: "deHoy", nombre: "Cada día un viaje", metas: [3, 30, 120] },
      { id: "marca", nombre: "La tierra de memoria", metas: [220, 620, 1000] },
    ],
  },
  trigo: {
    gana: "Pon cada carta en su cesta hasta acabar las tres tandas",
    historia: {
      titulo: "Hasta la siega",
      texto: "Rut, Aarón, Salomón, Lucas, Pablo y Pedro te enseñan a distinguir una cosa de otra, sin confundirlas.",
      capitulos: [
        { titulo: "Detrás de los segadores", quien: "rut", nivel: "facil", metas: [["cartas", 14], ["pistas", 3]], ref: "Rut 2:3", texto: "Llegué a Belén con mi suegra Noemí, y salí a recoger las espigas que se les caían a los segadores. Así llegué al campo de Booz. Espiga por espiga, junté como un efa de cebada. Lleva cada carta a su cesta: desliza el dedo o toca la cesta." },
        { titulo: "Para poder discernir", quien: "aaron", nivel: "facil", metas: [["hilo", 6], ["minutos", 3]], ref: "Levítico 10:10", texto: "Dios nos encargó a mis hijos y a mí saber distinguir entre lo santo y lo profano, y entre lo inmundo y lo limpio, y enseñárselo al pueblo. Eso pide atención. Primero lee la pregunta de la tanda; después, cada carta." },
        { titulo: "Un corazón entendido", quien: "salomon", nivel: "normal", metas: [["vuelo", 10], ["pistas", 2]], ref: "1 Reyes 3:9", texto: "Yo era muy joven para ser rey. Dios me dijo que pidiera lo que quisiera, y le pedí un corazón entendido para distinguir entre lo bueno y lo malo. Quien entiende, decide pronto. Responde al vuelo, sin pensarlo demasiado." },
        { titulo: "Los de Berea", quien: "lucas", nivel: "normal", metas: [["cartas", 24], ["minutos", 4]], ref: "Hechos 17:11", texto: "En Berea oyeron a Pablo con toda atención, pero no se quedaron ahí: cada día buscaban en las Escrituras para ver si era así. Hay dichos que suenan a la Biblia y no están en ella. Haz como los de Berea." },
        { titulo: "Retened lo bueno", quien: "pablo", nivel: "normal", metas: [["hilo", 10], ["limpias", 1]], ref: "1 Tesalonicenses 5:21", texto: "Les escribí a los de Tesalónica una frase corta: examinadlo todo, y quedaos con lo bueno. Ni creerlo todo ni desecharlo todo. Aquí ya no te van a ayudar las pistas: examina cada carta y sigue el hilo." },
        { titulo: "Lo uno y lo otro", quien: "pedro", nivel: "dificil", metas: [["cartas", 26], ["pistas", 2]], ref: "Mateo 13:30", texto: "Jesús nos contó de un campo donde el enemigo sembró cizaña entre el trigo. Los siervos querían arrancarla, y el dueño les dijo que esperaran hasta la siega, para no arrancar también el trigo. Se parecen mucho. Míralas bien antes de separarlas." },
      ],
    },
    rangos: ["Espigador", "Segador", "Aventador", "Mayordomo del granero", "Señor de la siega"],
    hechos: {
      ...h,
      cartas: { t: "Pon {0} cartas en su cesta" },
      vuelo: { t: "Acierta {0} cartas al vuelo" },
      hilo: { t: "Acierta {0} cartas seguidas", tipo: "mayor" },
      sinError,
    },
    misiones: [["partidas", 2], ["cartas", 20], ["deHoy", 1], ["hilo", 8], ["limpias", 1], ["vuelo", 15], ["cartas", 60], ["hilo", 12], ["normales", 3]],
    logros: [
      { id: "cartas", nombre: "Manos llenas", metas: [100, 1000, 6000] },
      { id: "vuelo", nombre: "Al vuelo", metas: [50, 600, 4000] },
      { id: "hilo", nombre: "Gavilla entera", metas: [10, 20, 30] },
      { id: "sinError", nombre: "Trigo limpio", metas: [1, 20, 100] },
      { id: "deHoy", nombre: "Cada día al campo", metas: [3, 30, 120] },
      { id: "marca", nombre: "Granero lleno", metas: [450, 900, 1350] },
    ],
  },
  libros: {
    gana: "Completa los tres estantes",
    historia: {
      titulo: "Del Génesis al Apocalipsis",
      texto: "Moisés, Josué, Esdras, Baruc, Daniel y Pablo cuidaron los libros que hoy lees. Pon cada uno en su lugar.",
      capitulos: [
        { titulo: "Hasta concluirse", quien: "moises", nivel: "facil", opciones: { parte: "antiguo" }, metas: [["libros", 8], ["pistas", 3]], ref: "Deuteronomio 31:24", texto: "Escribí las palabras de la ley en un libro, hasta terminarlo, y mandé a los levitas que lo pusieran al lado del arca. Con esos libros empieza la Biblia. Toca un libro y luego el hueco donde va, o llévalo con el dedo." },
        { titulo: "De día y de noche", quien: "josue", nivel: "facil", metas: [["hilo", 5], ["minutos", 4]], ref: "Josué 1:8", texto: "Cuando murió Moisés, Dios me dijo que nunca se apartara de mi boca aquel libro, y que meditara en él de día y de noche. Quien lo lee todos los días termina sabiendo dónde está cada cosa. El color te dice de qué parte es cada libro." },
        { titulo: "A ojos de todo el pueblo", quien: "esdras", nivel: "normal", opciones: { parte: "antiguo" }, metas: [["estantes", 1], ["pistas", 3]], ref: "Nehemías 8:5", texto: "Subí a un púlpito de madera y abrí el libro delante de todos. Cuando lo abrí, el pueblo entero se puso de pie. Leímos desde el alba hasta el mediodía, y se lo explicábamos para que entendieran. Completa un estante sin fallar." },
        { titulo: "Otro rollo", quien: "baruc", nivel: "normal", opciones: { parte: "antiguo" }, metas: [["libros", 14], ["minutos", 5]], ref: "Jeremías 36:32", texto: "Escribí en un rollo todo lo que Jeremías me dictó, y el rey Joacim lo cortó y lo echó al fuego. Jeremías tomó otro rollo, y volví a escribirlo todo, y mucho más. La Palabra no se quema. Vuelve tú a poner los libros en orden." },
        { titulo: "Miré en los libros", quien: "daniel", nivel: "normal", metas: [["hilo", 8], ["limpias", 1]], ref: "Daniel 9:2", texto: "En Babilonia, ya viejo, leía con atención los libros. Allí encontré lo que Dios le había dicho a Jeremías: setenta años duraría la ruina de Jerusalén. Supe que se estaba cumpliendo, y me puse a orar. Los libros se hablan unos a otros." },
        { titulo: "Trae los libros", quien: "pablo", nivel: "dificil", opciones: { parte: "nuevo" }, metas: [["libros", 18], ["pistas", 3]], ref: "2 Timoteo 4:13", texto: "Estaba preso en Roma y venía el invierno. Le escribí a Timoteo que me trajera el capote y los libros, sobre todo los pergaminos. Casi la mitad de los libros del Nuevo Testamento son cartas mías. Aquí ya no te ayudan los colores." },
      ],
    },
    rangos: ["Lector", "Guarda del rollo", "Copista", "Escriba", "Bibliotecario del reino"],
    hechos: {
      ...h,
      libros: { t: "Pon {0} libros en su lugar" },
      estantes: { t: "Completa {0} estantes sin fallar", uno: "Completa un estante sin fallar" },
      hilo: { t: "Pon {0} libros seguidos sin fallar", tipo: "mayor" },
      sinError,
    },
    misiones: [["partidas", 2], ["libros", 12], ["deHoy", 1], ["hilo", 6], ["limpias", 1], ["estantes", 2], ["libros", 40], ["sinError", 1], ["normales", 3]],
    logros: [
      { id: "libros", nombre: "Los sesenta y seis", metas: [66, 660, 3960] },
      { id: "estantes", nombre: "Estante perfecto", metas: [3, 60, 360] },
      { id: "hilo", nombre: "De corrido", metas: [8, 16, 26] },
      { id: "sinError", nombre: "Todo en orden", metas: [1, 25, 120] },
      { id: "deHoy", nombre: "Cada día un libro", metas: [3, 30, 120] },
      { id: "marca", nombre: "La Biblia de memoria", metas: [350, 780, 1550] },
    ],
  },
  familias: {
    gana: "Completa las tres familias",
    historia: {
      titulo: "De padres a hijos",
      texto: "Abraham, Ana, Noemí, Jacob, Pablo y David te presentan a los suyos. Pon a cada uno donde le toca.",
      capitulos: [
        { titulo: "Cuenta las estrellas", quien: "abraham", nivel: "facil", metas: [["parientes", 5], ["pistas", 2]], ref: "Génesis 15:5", texto: "Yo no tenía hijos. Una noche Dios me sacó fuera y me dijo que contara las estrellas, si podía: así sería mi descendencia. Le creí. Toca un nombre y luego su lugar en el árbol, o llévalo con el dedo. Los padres van arriba." },
        { titulo: "Por este niño oraba", quien: "ana", nivel: "facil", metas: [["hilo", 4], ["minutos", 3]], ref: "1 Samuel 1:27", texto: "Lloré delante de Dios porque no tenía hijos, y él me oyó. Le puse Samuel, y lo llevé al tabernáculo para que sirviera allí todos los días de su vida. Cada nombre de estos árboles tiene detrás una historia así." },
        { titulo: "Le ha nacido un hijo", quien: "noemi", nivel: "normal", metas: [["arboles", 1], ["pistas", 2]], ref: "Rut 4:17", texto: "Volví de Moab sin mi esposo y sin mis dos hijos. Pero Rut no me dejó. Se casó con Booz, y cuando nació Obed lo pusieron en mi regazo. Ese niño fue el abuelo de David. Completa una familia sin fallar." },
        { titulo: "Doce hijos", quien: "jacob", nivel: "normal", metas: [["hilo", 6], ["minutos", 4]], ref: "Génesis 49:28", texto: "Tuve doce hijos, y antes de morir los llamé a todos y bendije a cada uno con su propia bendición. De ellos salieron las doce tribus de Israel. Fíjate en los hermanos: los que no tienen hijos pueden ir en cualquiera de sus lugares." },
        { titulo: "La fe de tu abuela", quien: "pablo", nivel: "normal", metas: [["arboles", 2], ["limpias", 1]], ref: "2 Timoteo 1:5", texto: "Le escribí a Timoteo que me acordaba de su fe sincera. Antes había vivido en su abuela Loida y en su madre Eunice, y yo estaba seguro de que también en él. No solo se heredan el nombre y la tierra." },
        { titulo: "Tu casa será estable", quien: "david", nivel: "dificil", metas: [["parientes", 12], ["pistas", 3]], ref: "2 Samuel 7:16", texto: "Yo quería hacerle una casa a Dios, y él me dijo que me haría una casa a mí: mi reino y mi trono serían para siempre. Muchos años después, de mi familia nació Jesús. Aquí hay nombres que no son de la familia. Déjalos fuera." },
      ],
    },
    rangos: ["De la casa", "Buen pariente", "Contador de familias", "Escriba de linajes", "Guarda de las generaciones"],
    hechos: {
      ...h,
      parientes: { t: "Pon a {0} parientes en su lugar" },
      arboles: { t: "Completa {0} familias sin fallar", uno: "Completa una familia sin fallar" },
      hilo: { t: "Pon {0} nombres seguidos sin fallar", tipo: "mayor" },
      sinError,
    },
    misiones: [["partidas", 2], ["parientes", 10], ["deHoy", 1], ["hilo", 6], ["limpias", 1], ["arboles", 2], ["parientes", 30], ["sinError", 1], ["normales", 3]],
    logros: [
      { id: "parientes", nombre: "Una gran familia", metas: [50, 500, 3000] },
      { id: "arboles", nombre: "Árbol completo", metas: [3, 60, 360] },
      { id: "hilo", nombre: "De generación en generación", metas: [7, 12, 18] },
      { id: "sinError", nombre: "Ni uno fuera de lugar", metas: [1, 25, 120] },
      { id: "deHoy", nombre: "Cada día una familia", metas: [3, 30, 120] },
      { id: "marca", nombre: "Memoria de familia", metas: [360, 800, 1450] },
    ],
  },
};

/** Los versículos que cierran la partida de cada uno, además de los de sus capítulos. */
export const CIERRES: Record<string, string[]> = {
  soy: ["Isaías 43:1", "Juan 10:14", "1 Samuel 3:10"],
  donde: ["Salmos 24:1", "Génesis 13:14", "Hechos 1:8"],
  trigo: ["Mateo 13:30", "1 Tesalonicenses 5:21", "Hechos 17:11"],
  libros: ["Salmos 119:105", "2 Timoteo 3:16", "Josué 1:8"],
  familias: ["Salmos 145:4", "Génesis 15:5", "2 Timoteo 1:5"],
  oveja: ["Lucas 15:6", "Salmos 23:1", "Juan 10:11"],
  graneros: ["Génesis 45:7", "Génesis 41:36", "Génesis 50:20"],
  viajes: ["2 Timoteo 4:7", "Hechos 13:4", "Hechos 28:31"],
};
