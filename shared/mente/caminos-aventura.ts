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
};
