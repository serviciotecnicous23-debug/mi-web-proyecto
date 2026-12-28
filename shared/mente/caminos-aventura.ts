/** El camino de los juegos de la carpeta «Aventura» que usan el motor de mente (igual que `caminos-mente.ts`, que los junta todos). */
import type { Camino } from "../mesa/avance";
import { HECHOS_DE_MENTE } from "./base";

const h = HECHOS_DE_MENTE;
export const CAMINOS_DE_AVENTURA: Record<string, Camino> = {
  oveja: {
    gana: "Trae a casa a todas las ovejas",
    historia: {
      titulo: "Hasta encontrarla",
      texto: "Siete noches por los cerros de Judea. Un pastor, Jacob, David, Isaías y Pedro te acompañan a buscar a las que faltan.",
      capitulos: [
        { titulo: "Una de cien", quien: "pastor", nivel: "facil", opciones: { noche: "1" }, metas: [["sobra", 12], ["pistas", 1]], ref: "Lucas 15:4", texto: "Tengo cien ovejas. Anoche las conté al entrar al corral y solo había noventa y nueve. Dejé a las demás bien cuidadas, tomé la lámpara y salí. Toca adónde quieres ir y sigue sus huellas. Cuando la halles, ponla sobre tus hombros y vuelve." },
        { titulo: "De noche, la helada", quien: "jacob", nivel: "facil", opciones: { noche: "2" }, metas: [["olivos", 1], ["juntas", 2]], ref: "Génesis 31:40", texto: "Veinte años cuidé los rebaños de mi suegro Labán. De día me quemaba el sol y de noche me helaba, y casi no dormía. Hoy faltan dos, y hay un arroyo en medio: busca las piedras para pasarlo. Los olivos te dan aceite para la lámpara." },
        { titulo: "Por su nombre", quien: "pastor", nivel: "normal", opciones: { noche: "3" }, metas: [["juntas", 2], ["sobra", 20]], ref: "Juan 10:3", texto: "Mis ovejas conocen mi voz, y yo conozco el nombre de cada una. Si no hallas huellas, llámalas: la que esté más cerca te va a responder, y verás de qué lado viene su balido. Llamar gasta un poco de aceite, así que no lo hagas a cada paso." },
        { titulo: "Tu vara y tu cayado", quien: "david", nivel: "normal", opciones: { noche: "4" }, metas: [["tranquilas", 1], ["sobra", 20]], ref: "Salmos 23:4", texto: "Cuando era pastor, un león y un oso quisieron llevarse mis ovejas, y Dios me libró de los dos. Los lobos no entran en la luz, pero esperan a que una se quede atrás. Si se arriman a tu fila, usa la vara. Y no andes con la lámpara casi apagada." },
        { titulo: "En su brazo los corderos", quien: "isaias", nivel: "normal", opciones: { noche: "5" }, metas: [["juntas", 2], ["pistas", 2]], ref: "Isaías 40:11", texto: "Escribí que el Señor cuida a su pueblo como un pastor, y que lleva a los corderos en su brazo. Esta noche hay dos que no pueden andar. Tienes que cargarlas, y en los hombros solo cabe una. Piensa a cuál traes primero." },
        { titulo: "El día del nublado", quien: "pedro", nivel: "dificil", opciones: { noche: "6" }, metas: [["tranquilas", 1], ["juntas", 3]], ref: "Ezequiel 34:12", texto: "Junto al mar, Jesús me preguntó tres veces si lo amaba, y las tres me encargó sus ovejas. Ezequiel ya había escrito que Dios las busca aun en el día del nublado. Hoy hay niebla, y la luz no llega tan lejos. Ve despacio y no te apartes de ellas." },
        { titulo: "Gozaos conmigo", quien: "pastor", nivel: "dificil", opciones: { noche: "7" }, metas: [["juntas", 3], ["pistas", 1]], ref: "Lucas 15:6", texto: "Hoy se perdieron cinco, y los cerros son grandes. No las traigas todas de una vez si la lámpara ya no alumbra a la última: vuelve, llena la lámpara en el cántaro y sal otra vez. Cuando lleguemos con todas, voy a despertar a los vecinos. ¡Esto hay que celebrarlo!" },
      ],
    },
    rangos: ["Ayudante del corral", "Pastor de noche", "Guía del rebaño", "Guardián de los cerros", "Siervo del buen Pastor"],
    hechos: {
      ...h,
      ovejas: { t: "Trae {0} ovejas a casa", uno: "Trae una oveja a casa" },
      espantados: { t: "Ahuyenta {0} lobos con la vara", uno: "Ahuyenta un lobo con la vara" },
      olivos: { t: "Toma aceite de {0} olivos", uno: "Toma aceite de un olivo" },
      juntas: { t: "Vuelve con {0} ovejas a la vez", tipo: "mayor" },
      tranquilas: { t: "Pasa {0} noches sin que el lobo espante a ninguna", uno: "Que el lobo no espante a ninguna" },
      sinLlamar: { t: "Tráelas {0} veces sin llamar", uno: "Tráelas sin llamar" },
      sobra: { t: "Vuelve con {0} de aceite o más", tipo: "mayor" },
    },
    misiones: [["partidas", 2], ["ovejas", 5], ["deHoy", 1], ["juntas", 2], ["olivos", 4], ["limpias", 1], ["espantados", 2], ["ovejas", 12], ["tranquilas", 1], ["sinLlamar", 1], ["normales", 3]],
    logros: [
      { id: "ovejas", nombre: "Noventa y nueve", metas: [10, 99, 1000] },
      { id: "juntas", nombre: "Rebaño entero", metas: [2, 3, 4] },
      { id: "tranquilas", nombre: "No temerán mal", metas: [2, 20, 100] },
      { id: "espantados", nombre: "Vara y cayado", metas: [5, 50, 300] },
      { id: "deHoy", nombre: "Cada noche al cerro", metas: [3, 30, 120] },
      { id: "marca", nombre: "Gozo en el cielo", metas: [350, 800, 1200] },
    ],
  },
  graneros: {
    gana: "Llega al final de los años de hambre",
    historia: {
      titulo: "Los siete y los siete",
      texto: "De los sueños de Faraón hasta que Dios juntó otra vez a la familia. Te lo cuentan el copero, José, Rubén y Jacob.",
      capitulos: [
        { titulo: "Dos sueños", quien: "copero", nivel: "facil", opciones: { tramo: "1" }, metas: [["guardado", 50], ["pistas", 1]], ref: "Génesis 41:29", texto: "En la cárcel, José me dijo lo que significaba mi sueño, y así pasó. Cuando Faraón soñó con siete vacas gordas y siete flacas, y nadie supo explicarlo, me acordé de él. Vienen años buenos, y después años de hambre. Empieza con dos ciudades: cosecha y guarda." },
        { titulo: "Como arena del mar", quien: "jose", nivel: "facil", opciones: { tramo: "2" }, metas: [["graneros", 2], ["sinHambre", 1]], ref: "Génesis 41:49", texto: "Faraón me puso sobre toda la tierra de Egipto. Salgo a recorrerla y los campos están llenos. Pero si el trigo no tiene dónde guardarse, se pierde: levanta otro granero antes de que ya no quepa. Y donde veas ratones, manda a alguien a cuidar." },
        { titulo: "En cada ciudad", quien: "jose", nivel: "normal", opciones: { tramo: "3" }, metas: [["sinHambre", 1], ["visitas", 1]], ref: "Génesis 41:48", texto: "En cada ciudad guardo el trigo de sus campos. Gosén da mucho y come poco. En Menfis vive más gente, y su campo da menos. Por eso, cuando llegue el hambre, habrá que mandar barcas por el Nilo. Piensa desde ahora dónde va a hacer falta." },
        { titulo: "Id a José", quien: "copero", nivel: "normal", opciones: { tramo: "4" }, metas: [["barcas", 5], ["cuidados", 1]], ref: "Génesis 41:55", texto: "Yo servía la copa cuando se oyeron los gritos: el pueblo pedía pan. Faraón los mandó con José. Ya no hay nada que cosechar. Reparte lo que quedó guardado, manda barcas a donde falte y cuida de los ladrones lo que queda." },
        { titulo: "Hay víveres en Egipto", quien: "ruben", nivel: "normal", opciones: { tramo: "5" }, metas: [["visitas", 2], ["pistas", 2]], ref: "Génesis 42:2", texto: "En Canaán tampoco había pan. Mi padre oyó que en Egipto había víveres, y bajamos diez hermanos. Nos inclinamos ante el señor de la tierra sin saber quién era. Guarda bastante para los tuyos, y también para los que vengan de lejos." },
        { titulo: "Según el número de los hijos", quien: "jacob", nivel: "dificil", opciones: { tramo: "6" }, metas: [["guardado", 145], ["visitas", 2]], ref: "Génesis 47:12", texto: "Me dijeron que José vivía, y no lo podía creer. Cuando vi los carros que mandó para llevarme, volví a vivir. Bajamos setenta a Egipto, y nos dio dónde vivir en Gosén. Llegaremos en el tercer año de hambre: seremos más bocas, así que guarda de más." },
        { titulo: "Dios lo encaminó a bien", quien: "jose", nivel: "dificil", opciones: { tramo: "7" }, metas: [["cuidados", 9], ["visitas", 2]], ref: "Génesis 50:20", texto: "Mis hermanos me vendieron por veinte piezas de plata, y después pasé años en la cárcel. Pero Dios me envió delante de ellos para que mucha gente viviera. Ahora son cinco ciudades y catorce años. Haz bien lo de cada año, y confía en Él para lo que viene." },
      ],
    },
    rangos: ["Mayordomo de la casa", "Encargado de los campos", "Guardián del trigo", "Gobernador de las ciudades", "Señor de los graneros"],
    hechos: {
      ...h,
      guardado: { t: "Guarda {0} de trigo antes del hambre", tipo: "mayor" },
      graneros: { t: "Levanta {0} graneros", uno: "Levanta un granero" },
      visitas: { t: "Dales trigo a {0} visitas", uno: "Dale trigo a una visita" },
      cuidados: { t: "Cuida el trigo {0} veces", uno: "Cuida el trigo una vez" },
      barcas: { t: "Manda {0} barcas por el Nilo", uno: "Manda una barca por el Nilo" },
      sinHambre: { t: "Gana {0} veces sin que a nadie le falte pan", uno: "Que a nadie le falte pan ningún año" },
      sobra: { t: "Termina con {0} de trigo o más", tipo: "mayor" },
    },
    misiones: [["partidas", 2], ["graneros", 3], ["deHoy", 1], ["visitas", 2], ["barcas", 6], ["limpias", 1], ["cuidados", 5], ["sinHambre", 1], ["guardado", 90], ["normales", 3], ["visitas", 5]],
    logros: [
      { id: "visitas", nombre: "De toda la tierra venían", metas: [3, 30, 200] },
      { id: "graneros", nombre: "Trigo en cada ciudad", metas: [5, 50, 300] },
      { id: "cuidados", nombre: "Mayordomo fiel", metas: [5, 60, 400] },
      { id: "sinHambre", nombre: "Pan para todos", metas: [1, 10, 50] },
      { id: "deHoy", nombre: "Cada año cuenta", metas: [3, 30, 120] },
      { id: "marca", nombre: "Los siete y los siete", metas: [350, 750, 1100] },
    ],
  },
};
