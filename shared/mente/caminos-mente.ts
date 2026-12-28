/**
 * El camino de cada juego de palabras y de mente: su historia, sus rangos, sus misiones y sus medallas. Lo lleva el mismo motor
 * que los demás juegos (shared/mesa/avance.ts). Los versículos son literales (Reina-Valera 1960), en `mesa/caminos-versos.ts`.
 */
import type { Camino } from "../mesa/avance";
import { HECHOS_DE_MENTE } from "./base";
import { CAMINOS_DE_MENTE_2 } from "./caminos-mente-2";
import { CAMINOS_DE_MENTE_3 } from "./caminos-mente-3";
import { CAMINOS_DE_AVENTURA } from "./caminos-aventura";

const h = HECHOS_DE_MENTE;
export const CAMINOS_DE_MENTE: Record<string, Camino> = {
  sopa: {
    gana: "Encuentra todas las palabras",
    historia: {
      titulo: "El que busca, halla",
      texto: "Un pastor, un rey, un profeta y un médico te enseñan a buscar con paciencia. Cada uno buscó algo que valía la pena.",
      capitulos: [
        { titulo: "La que faltaba", quien: "pastor", nivel: "facil", opciones: { tema: "animales", modo: "lista" }, metas: [["limpias", 1], ["minutos", 3]], ref: "Lucas 15:4", texto: "Conté las ovejas al caer la tarde: noventa y nueve. Volví a contar. Faltaba una. Dejé a las demás y salí a buscarla entre las piedras. Aquí hay varias escondidas: búscalas una por una, y no te conformes con casi todas." },
        { titulo: "Como a tesoros", quien: "salomon", nivel: "facil", opciones: { tema: "tesoros", modo: "lista" }, metas: [["hilo", 3], ["segundos", 120]], ref: "Proverbios 2:4", texto: "Tuve oro y plata como piedras. Pero la sabiduría no se compra: se busca, como busca el minero bajo la tierra. El que se cansa pronto se queda con las manos vacías. Mira otra vez donde ya miraste." },
        { titulo: "Los libros de Daniel", quien: "daniel", nivel: "normal", opciones: { tema: "profetas", modo: "lista" }, metas: [["inclinadas", 2], ["limpias", 1]], ref: "Daniel 9:2", texto: "Yo era ya viejo, y seguía leyendo. En los libros encontré lo que Dios le había dicho al profeta Jeremías: Jerusalén estaría en ruinas setenta años. Estaba escrito desde hacía mucho. Lo leí despacio, y me puse a orar." },
        { titulo: "De todo corazón", quien: "jeremias", nivel: "facil", opciones: { tema: "exodo", modo: "pistas" }, metas: [["limpias", 1], ["minutos", 4]], ref: "Jeremías 29:13", texto: "Les escribí una carta a los que se llevaron lejos, a Babilonia. No les prometí que sería pronto. Les prometí que Dios se deja hallar. Esta vez no verás las palabras: te doy la pista, y tú buscas con todo el corazón." },
        { titulo: "Cada día las Escrituras", quien: "pablo", nivel: "normal", opciones: { tema: "iglesia", modo: "pistas" }, metas: [["hilo", 3], ["pistas", 2]], ref: "Hechos 17:11", texto: "Salimos de Tesalónica de noche y llegamos a Berea. ¡Qué gente! Oían con gusto lo que yo les decía, y después iban a la Escritura a ver si era cierto. Cada día. Así me gusta que me escuchen." },
        { titulo: "Con diligencia", quien: "lucas", nivel: "dificil", opciones: { tema: "milagros", modo: "lista" }, metas: [["alReves", 3], ["limpias", 1]], ref: "Lucas 1:3", texto: "Yo no estuve allí desde el principio. Por eso pregunté, escuché a los que vieron con sus ojos y lo escribí todo por orden. Aquí las palabras van en todas las direcciones, y algunas, al revés. Tómate tu tiempo, como lo tomé yo." },
      ],
    },
    rangos: ["Curioso", "Buen ojo", "Escudriñador", "Lector de Berea", "Escriba experto"],
    hechos: {
      ...h,
      palabras: { t: "Encuentra {0} palabras" },
      inclinadas: { t: "Encuentra {0} palabras inclinadas, en Normal o Difícil" },
      alReves: { t: "Encuentra {0} palabras escritas al revés, en Difícil" },
      largas: { t: "Encuentra {0} palabras de ocho letras o más" },
      hilo: { t: "Encuentra {0} palabras seguidas, con menos de 15 segundos entre una y otra", tipo: "mayor" },
      conSusPistas: { t: "Termina {0} viendo solo las pistas", uno: "Termina una viendo solo las pistas" },
    },
    misiones: [["partidas", 2], ["palabras", 14], ["deHoy", 1], ["limpias", 1], ["hilo", 4], ["inclinadas", 6], ["conSusPistas", 1], ["palabras", 40], ["alReves", 5]],
    logros: [
      { id: "palabras", nombre: "Buscar y hallar", metas: [50, 500, 3000] },
      { id: "hilo", nombre: "Una tras otra", metas: [4, 8, 12] },
      { id: "alReves", nombre: "Del derecho y del revés", metas: [10, 100, 400] },
      { id: "conSusPistas", nombre: "Sin ver la lista", metas: [1, 15, 60] },
      { id: "deHoy", nombre: "Cada día", metas: [3, 30, 120] },
      { id: "marca", nombre: "Vista de águila", metas: [900, 2200, 3600] },
    ],
  },
  crucigrama: {
    gana: "Completa el crucigrama",
    historia: {
      titulo: "La muralla de palabras",
      texto: "Jerusalén tenía el muro caído y las puertas quemadas. Nehemías lo levantó piedra por piedra; tú, palabra por palabra.",
      capitulos: [
        { titulo: "De noche y sin decir nada", quien: "nehemias", nivel: "facil", opciones: { tema: "casa" }, metas: [["limpias", 1], ["minutos", 5]], ref: "Nehemías 2:12", texto: "Salí de noche, con unos pocos, a ver cómo estaba el muro. No le conté a nadie lo que Dios me había puesto en el corazón. Antes de construir hay que mirar bien. Empieza por la palabra que sepas de seguro." },
        { titulo: "Cada uno frente a su casa", quien: "nehemias", nivel: "facil", opciones: { tema: "oficios" }, metas: [["hilo", 4], ["pistas", 1]], ref: "Nehemías 3:28", texto: "Plateros, perfumeros, sacerdotes, un hombre con sus hijas… Gente de muchos oficios, y cada uno levantó su pedazo. Cada quien reparó lo que tenía delante. Aquí también: cada palabra sostiene a la de al lado." },
        { titulo: "El libro abierto", quien: "esdras", nivel: "normal", opciones: { tema: "librosat" }, metas: [["palabras", 8], ["limpias", 1]], ref: "Nehemías 8:5", texto: "Abrí el libro delante de todo el pueblo, y todos estaban atentos. Leí desde el alba hasta el mediodía, delante de hombres, mujeres y todos los que podían entender. ¿Conoces los libros de la Biblia? Hoy lo vemos." },
        { titulo: "Con una mano la obra", quien: "nehemias", nivel: "normal", opciones: { tema: "armadura" }, metas: [["hilo", 5], ["minutos", 9]], ref: "Nehemías 4:17", texto: "Nos amenazaban, y nadie soltó la obra. Con una mano cargaban y con la otra tenían la espada. Si una pista no te sale, no te detengas: sigue con otra, que los cruces te van a ayudar." },
        { titulo: "Para que entendieran", quien: "esdras", nivel: "normal", opciones: { tema: "todo" }, metas: [["deMemoria", 1], ["minutos", 10]], ref: "Nehemías 8:8", texto: "Leer no es solo decir las palabras. Leíamos claro y poníamos el sentido, para que el pueblo entendiera. Muchos lloraron ese día. Después les dijimos que fueran a comer y a celebrar. Entender también da alegría." },
        { titulo: "Una gran obra", quien: "nehemias", nivel: "dificil", opciones: { tema: "todo" }, metas: [["pistas", 3], ["hilo", 10]], ref: "Nehemías 6:3", texto: "Cuatro veces me mandaron llamar para que bajara a hablar con ellos. Cuatro veces les contesté lo mismo: estoy haciendo una gran obra y no puedo ir. En cincuenta y dos días quedó terminado el muro. Termina tú el tuyo." },
      ],
    },
    rangos: ["Aprendiz de escriba", "Copista", "Escriba", "Maestro de la ley", "Mano derecha de Esdras"],
    hechos: {
      ...h,
      palabras: { t: "Completa {0} palabras" },
      largas: { t: "Completa {0} palabras de ocho letras o más" },
      hilo: { t: "Completa {0} palabras seguidas sin pedir una letra", tipo: "mayor" },
      citas: { t: "Busca {0} palabras con su cita de la Biblia", uno: "Busca una palabra con su cita de la Biblia" },
      deMemoria: { t: "Termina {0} sin letras, sin citas y sin revisar", uno: "Termina uno sin letras, sin citas y sin revisar" },
    },
    misiones: [["partidas", 1], ["palabras", 10], ["deHoy", 1], ["limpias", 1], ["hilo", 7], ["largas", 4], ["deMemoria", 1], ["palabras", 30], ["normales", 2]],
    logros: [
      { id: "palabras", nombre: "Palabra sobre palabra", metas: [40, 400, 2500] },
      { id: "hilo", nombre: "Sin soltar la obra", metas: [6, 12, 18] },
      { id: "deMemoria", nombre: "En mi corazón he guardado", metas: [1, 12, 50] },
      { id: "citas", nombre: "A la ley y al testimonio", metas: [5, 50, 200] },
      { id: "deHoy", nombre: "Cada día", metas: [3, 30, 120] },
      { id: "marca", nombre: "El muro terminado", metas: [1000, 2600, 4600] },
    ],
  },
  lamparas: {
    gana: "Descubre las cinco palabras",
    historia: {
      titulo: "Mientras llega el esposo",
      texto: "La noche es larga y el aceite se gasta. Cinco personas de la Biblia te acompañan hasta que se oiga el grito.",
      capitulos: [
        { titulo: "Aceite en las vasijas", quien: "pedro", nivel: "facil", metas: [["encendidas", 8], ["limpias", 1]], ref: "Mateo 25:4", texto: "Jesús nos lo contó sentado en el monte de los Olivos. Las diez tenían lámpara, las diez salieron a esperar, las diez se durmieron. La diferencia no se veía: cinco traían aceite de más. Aquí, si se te apaga una luz, una palabra sin fallos la vuelve a encender." },
        { titulo: "El niño que oyó", quien: "samuel", nivel: "facil", metas: [["perfectas", 2], ["minutos", 3]], ref: "1 Samuel 3:3", texto: "Yo dormía cerca del arca, y la lámpara de Dios todavía no se había apagado. Oí mi nombre y corrí adonde estaba Elí. Tres veces me equivoqué. A la cuarta escuché de verdad. Escucha bien la pista antes de contestar." },
        { titulo: "Noche en la cárcel", quien: "carcelero", nivel: "normal", metas: [["encendidas", 5], ["pistas", 1]], ref: "Hechos 16:29", texto: "Yo dormía. A medianoche tembló todo y se abrieron las puertas. Creí que los presos habían huido, y me di por perdido. Entonces Pablo gritó desde adentro: todos estamos aquí. Pedí luz y entré temblando. Esa noche cambió mi casa entera. No sueltes la luz, aunque todo tiemble." },
        { titulo: "Trescientas teas", quien: "gedeon", nivel: "normal", metas: [["hilo", 2], ["encendidas", 6]], ref: "Jueces 7:16", texto: "Nos quedamos trescientos. Cada uno llevaba una trompeta y un cántaro vacío, y dentro del cántaro, una tea encendida. Cuando los rompimos, el campamento entero se llenó de luz. No hacen falta muchos aciertos: hacen falta los buenos." },
        { titulo: "La mujer que no dejó de orar", quien: "ana", nivel: "normal", metas: [["perfectas", 3], ["limpias", 1]], ref: "1 Samuel 1:20", texto: "Año tras año lloré sin que me entendieran; hasta el sacerdote creyó que yo estaba ebria. Pero no dejé de orar. Dios me oyó, y tuve a mi hijo. Hay luces que no se ven desde afuera, y son las que más duran. Sigue, aunque la palabra sea larga." },
        { titulo: "¡Aquí viene!", quien: "pedro", nivel: "dificil", metas: [["encendidas", 4], ["hilo", 3]], ref: "Mateo 25:6", texto: "A la medianoche se oyó un clamor. Las que estaban listas entraron con él a las bodas, y se cerró la puerta. Empiezas con cinco lámparas encendidas y cinco apagadas. Velad, porque nadie sabe el día ni la hora." },
      ],
    },
    rangos: ["Invitado a las bodas", "Portador de luz", "Guarda de la noche", "Centinela", "Con aceite de sobra"],
    hechos: {
      ...h,
      palabras: { t: "Descubre {0} palabras" },
      perfectas: { t: "Descubre {0} palabras sin fallar ni una letra", uno: "Descubre una palabra sin fallar ni una letra" },
      encendidas: { t: "Termina con {0} lámparas encendidas", uno: "Termina con una lámpara encendida", tipo: "mayor" },
      hilo: { t: "Descubre {0} palabras seguidas sin fallar", tipo: "mayor" },
    },
    misiones: [["partidas", 2], ["palabras", 8], ["deHoy", 1], ["perfectas", 3], ["encendidas", 7], ["limpias", 1], ["hilo", 3], ["palabras", 20], ["ganadas", 3]],
    logros: [
      { id: "palabras", nombre: "Palabras en la noche", metas: [25, 250, 1500] },
      { id: "perfectas", nombre: "Sin apagar ninguna", metas: [5, 60, 400] },
      { id: "encendidas", nombre: "Diez de diez", metas: [7, 9, 10] },
      { id: "hilo", nombre: "Una noche clara", metas: [2, 4, 5] },
      { id: "deHoy", nombre: "Cada noche", metas: [3, 30, 120] },
      { id: "marca", nombre: "Luz del mundo", metas: [700, 1200, 1600] },
    ],
  },
  rollo: {
    gana: "Junta los tres versículos",
    historia: {
      titulo: "El rollo que no se pudo quemar",
      texto: "Jeremías dictó, Baruc escribió y el rey lo echó al fuego. Entonces lo escribieron otra vez, y con más palabras.",
      capitulos: [
        { titulo: "De la boca de Jeremías", quien: "baruc", nivel: "facil", metas: [["enteros", 1], ["minutos", 3]], ref: "Jeremías 36:4", texto: "Él hablaba y yo escribía con tinta en el rollo. Palabra por palabra, sin poner nada mío. Cuando uno copia la Palabra aprende a ir despacio. Junta estos pedazos con el mismo cuidado: cada uno tiene su lugar." },
        { titulo: "Leído delante de todos", quien: "baruc", nivel: "facil", metas: [["hilo", 6], ["citas", 2]], ref: "Jeremías 36:10", texto: "Era día de ayuno. Leí el libro en la casa del Señor, a la entrada de la puerta nueva. Después me llamaron los príncipes y se lo leí también a ellos, y se miraron unos a otros, espantados. La Palabra se lee en voz alta para que llegue a todos. Lee tú también lo que vas juntando." },
        { titulo: "El cuchillo del rey", quien: "jeremias", nivel: "normal", metas: [["enteros", 2], ["pistas", 1]], ref: "Jeremías 36:23", texto: "Yo estaba escondido; me lo contaron. Hacía frío y el rey tenía un brasero encendido. Cada vez que le leían tres o cuatro columnas, las cortaba con un cuchillo y las echaba al fuego. Pero lo que Dios dijo no se quema. Recoge los pedazos." },
        { titulo: "Otro rollo", quien: "jeremias", nivel: "normal", metas: [["citas", 3], ["minutos", 4]], ref: "Jeremías 36:32", texto: "Tomé otro rollo y se lo di a Baruc. Volvimos a empezar desde la primera línea. Esta vez el libro quedó más largo que el primero. Cuando te rompan algo bueno, empieza otra vez: puede quedar mejor." },
        { titulo: "Como quien halla despojos", quien: "esdras", nivel: "normal", metas: [["sinError", 1], ["limpias", 1]], ref: "Salmos 119:162", texto: "Las palabras de Jeremías no se perdieron. Dios cumplió lo que había dicho por su boca, y su pueblo volvió del destierro. Lee como quien encuentra un tesoro que creía perdido." },
        { titulo: "Permanece para siempre", quien: "isaias", nivel: "dificil", metas: [["enteros", 1], ["citas", 2]], ref: "Isaías 40:8", texto: "Yo vi pasar reyes y ejércitos como pasa la hierba. Lo escribí antes de que ese rey naciera: la Palabra permanece. Aquí hay pedazos que no son de este versículo. El que conoce la voz de Dios sabe cuáles dejar a un lado." },
      ],
    },
    rangos: ["Ayudante de escribano", "Copista de rollos", "Secretario de Jeremías", "Guardián del rollo", "Escriba fiel"],
    hechos: {
      ...h,
      versiculos: { t: "Junta {0} versículos", uno: "Junta un versículo" },
      enteros: { t: "Junta {0} versículos sin ningún error", uno: "Junta un versículo sin ningún error" },
      citas: { t: "Di de dónde son {0} versículos", uno: "Di de dónde es un versículo" },
      hilo: { t: "Pon {0} pedazos seguidos sin fallar", tipo: "mayor" },
      sinError: { t: "Termina {0} sin ningún error", uno: "Termina sin ningún error" },
    },
    misiones: [["partidas", 2], ["versiculos", 5], ["deHoy", 1], ["citas", 4], ["enteros", 4], ["hilo", 12], ["sinError", 1], ["versiculos", 12], ["citas", 8]],
    logros: [
      { id: "versiculos", nombre: "Pedazo por pedazo", metas: [15, 150, 900] },
      { id: "enteros", nombre: "Ni una letra de más", metas: [5, 60, 400] },
      { id: "citas", nombre: "Libro, capítulo y versículo", metas: [10, 100, 600] },
      { id: "sinError", nombre: "Mano firme", metas: [1, 20, 100] },
      { id: "deHoy", nombre: "Cada día un rollo", metas: [3, 30, 120] },
      { id: "marca", nombre: "Tinta que no se borra", metas: [700, 1200, 1700] },
    ],
  },
  pared: {
    gana: "Lee la escritura",
    historia: {
      titulo: "Mene, Mene, Tekel",
      texto: "Una mano escribió en la pared del palacio, y ningún sabio pudo leerla. Daniel ya era viejo cuando lo mandaron llamar.",
      capitulos: [
        { titulo: "La lengua de los caldeos", quien: "daniel", nivel: "facil", metas: [["senales", 5], ["limpias", 1]], ref: "Daniel 1:17", texto: "Llegué a Babilonia muy joven. Nos enseñaron las letras y la lengua de los caldeos. Al principio todas las señales me parecían iguales. Después empecé a reconocer una, y luego otra. Así se aprende a leer." },
        { titulo: "El sueño que nadie contó", quien: "daniel", nivel: "facil", metas: [["sinError", 1], ["minutos", 3]], ref: "Daniel 2:22", texto: "El rey quería que le dijeran su sueño sin contarlo él. ¿Quién puede con eso? Volví a casa y se lo dije a mis tres amigos, y oramos. Esa noche Dios me lo mostró. Lo escondido no lo es para Él. Pídele, y mira otra vez." },
        { titulo: "Los dedos de una mano", quien: "daniel", nivel: "normal", metas: [["hilo", 4], ["pistas", 1]], ref: "Daniel 5:5", texto: "Yo no estaba en esa fiesta; me lo contaron después. El rey bebía en los vasos del templo con mil invitados. De pronto aparecieron unos dedos y escribieron delante del candelero, sobre lo encalado de la pared. Al rey se le doblaron las rodillas. ¿Podrás leer tú lo que dice?" },
        { titulo: "La reina se acordó", quien: "ester", nivel: "normal", metas: [["sinError", 1], ["senales", 9]], ref: "Daniel 5:12", texto: "Yo también fui reina en un palacio como ese, y sé lo que vale una palabra a tiempo. La reina entró y dijo: hay un hombre que sabe descifrar enigmas; llamen a Daniel. Nadie más se acordaba de él. Dios sí." },
        { titulo: "Tus dones sean para ti", quien: "daniel", nivel: "normal", metas: [["limpias", 1], ["minutos", 5]], ref: "Daniel 5:17", texto: "Me ofrecieron púrpura, un collar de oro y el tercer lugar del reino. Le dije al rey que sus regalos fueran para él, y que de todos modos le leería la escritura. Lo que Dios da no se vende. Contado, pesado, dividido. Esa misma noche se acabó el reino." },
        { titulo: "Lo encubierto", quien: "isaias", nivel: "dificil", metas: [["pistas", 2], ["largos", 1]], ref: "Isaías 29:11", texto: "Dije que la visión sería para ellos como un libro sellado. Se lo dan al que sabe leer, y dice: no puedo, está sellado. Se lo dan al que no sabe, y dice: no sé leer. Esta vez te damos una sola letra. No tengas miedo de lo que parece cerrado: empieza por lo más corto." },
      ],
    },
    rangos: ["Alumno de Babilonia", "Lector de señales", "Descifrador", "Intérprete del rey", "Amigo de Daniel"],
    hechos: {
      ...h,
      senales: { t: "Lee {0} señales" },
      hilo: { t: "Lee {0} señales seguidas sin fallar", tipo: "mayor" },
      sinError: { t: "Lee {0} escrituras sin ningún error", uno: "Lee la escritura sin ningún error" },
      largos: { t: "Lee {0} versículos largos", uno: "Lee un versículo largo" },
    },
    misiones: [["partidas", 2], ["senales", 15], ["deHoy", 1], ["limpias", 1], ["hilo", 7], ["sinError", 1], ["largos", 1], ["senales", 40], ["ganadas", 4]],
    logros: [
      { id: "senales", nombre: "Letra por letra", metas: [50, 500, 3000] },
      { id: "hilo", nombre: "De corrido", metas: [6, 11, 16] },
      { id: "sinError", nombre: "Pesado y exacto", metas: [1, 25, 120] },
      { id: "largos", nombre: "Hasta el final", metas: [1, 20, 80] },
      { id: "deHoy", nombre: "Cada día un enigma", metas: [3, 30, 120] },
      { id: "marca", nombre: "Espíritu superior", metas: [600, 1300, 2300] },
    ],
  },
  frutos: {
    gana: "Completa el huerto",
    historia: {
      titulo: "El huerto del Espíritu",
      texto: "El fruto no sale de un día para otro. Seis personas de la Biblia te acompañan mientras lo cultivas.",
      capitulos: [
        { titulo: "Plantado junto a las aguas", quien: "jeremias", nivel: "facil", metas: [["sinError", 1], ["minutos", 3]], ref: "Jeremías 17:8", texto: "El que confía en el Señor es como un árbol plantado junto a las aguas: llega la sequía y sus hojas siguen verdes, porque la raíz bebe de lo que no se ve. Para dar fruto hay que estar bien plantado. Mira cada fila y cada columna: ahí está la raíz de todo." },
        { titulo: "Paciencia", quien: "jose", nivel: "facil", metas: [["limpias", 1], ["hilo", 12]], ref: "Santiago 5:7", texto: "Trece años pasaron desde el pozo hasta el palacio. En la cárcel yo contaba los días; Dios contaba otra cosa. Nadie apura a la semilla. Si una casilla no sale, deja que las otras la vayan madurando." },
        { titulo: "Benignidad", quien: "booz", nivel: "facil", metas: [["segundos", 120], ["sinError", 1]], ref: "Rut 2:16", texto: "Vi a Rut recoger espigas detrás de los segadores. Les mandé que dejaran caer algunas a propósito, y que nadie la avergonzara. La bondad más fina es la que no se nota. Hoy tienes que ir rápido, pero sin pisar el trigo." },
        { titulo: "Dominio propio", quien: "daniel", nivel: "normal", metas: [["pistas", 2], ["minutos", 15]], ref: "Daniel 1:8", texto: "La mesa del rey estaba llena, y yo propuse en mi corazón no contaminarme con ella. Pedí diez días de prueba, con legumbres y agua. Quien sabe decirse que no es libre en cualquier palacio. Aquí tampoco pongas lo primero que se te ocurra." },
        { titulo: "Mansedumbre", quien: "moises", nivel: "normal", metas: [["sinError", 1], ["limpias", 1]], ref: "Números 12:3", texto: "Una vez quise hacer justicia por mi mano, y maté a un egipcio. Después pasé cuarenta años en el desierto, cuidando ovejas. Cuando mi propia hermana habló contra mí, oré por ella. La mansedumbre es fuerza que sabe esperar. Hazlo sin un solo error." },
        { titulo: "Contra tales cosas no hay ley", quien: "pablo", nivel: "dificil", metas: [["pistas", 3], ["minutos", 25]], ref: "Gálatas 5:22", texto: "No les escribí «los frutos», sino «el fruto». Es uno solo, con nueve sabores. No puedes tener amor y dejar para otro la paciencia. Por eso en este huerto hacen falta los nueve, en cada fila, en cada columna, en cada rincón." },
      ],
    },
    rangos: ["Sembrador", "Hortelano", "Podador", "Viñador", "Árbol que da fruto"],
    hechos: {
      ...h,
      casillas: { t: "Coloca {0} frutos" },
      frutos: { t: "Completa {0} frutos", uno: "Completa un fruto" },
      hilo: { t: "Coloca {0} frutos seguidos sin fallar", tipo: "mayor" },
      sinError: { t: "Completa {0} huertos sin ningún error", uno: "Completa el huerto sin ningún error" },
      grandes: { t: "Completa {0} huertos de nueve frutos", uno: "Completa un huerto de nueve frutos" },
    },
    misiones: [["partidas", 1], ["casillas", 25], ["frutos", 6], ["limpias", 1], ["sinError", 1], ["deHoy", 1], ["grandes", 2], ["casillas", 100], ["hilo", 40]],
    logros: [
      { id: "casillas", nombre: "Manos en la tierra", metas: [100, 1000, 6000] },
      { id: "frutos", nombre: "Por sus frutos", metas: [20, 200, 1000] },
      { id: "sinError", nombre: "Huerto limpio", metas: [1, 20, 100] },
      { id: "grandes", nombre: "Los nueve", metas: [1, 25, 120] },
      { id: "deHoy", nombre: "Regar cada día", metas: [3, 30, 120] },
      { id: "marca", nombre: "Cosecha abundante", metas: [600, 1500, 2300] },
    ],
  },
  ...CAMINOS_DE_MENTE_2,
  ...CAMINOS_DE_MENTE_3,
  ...CAMINOS_DE_AVENTURA,
};
