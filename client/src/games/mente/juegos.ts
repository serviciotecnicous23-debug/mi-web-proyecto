/** Los juegos de «Palabras y mente» (/juegos/mente/…): lo que dice su portada. Las reglas están en shared/mente; la pantalla y sus datos se bajan al jugar. */
import type { Lengua } from "@shared/mente/base";
import { ponBanco } from "@shared/mente/banco";
import { ponVersos, versoDe } from "@shared/mente/versos";
import type { EstadoCrucigrama } from "@shared/mente/crucigrama";
import type { EstadoFrutos } from "@shared/mente/frutos";
import type { EstadoLamparas } from "@shared/mente/lamparas";
import type { EstadoPared } from "@shared/mente/pared";
import type { EstadoRollo } from "@shared/mente/rollo";
import type { EstadoSopa } from "@shared/mente/sopa";
import type { DefMente } from "./tipos";

const palabras = async (l: Lengua) => ponBanco(l, (await (l === "en" ? import("@shared/mente/datos/palabras-en.json") : l === "pt" ? import("@shared/mente/datos/palabras-pt.json") : import("@shared/mente/datos/palabras-es.json"))).default);
const versos = async (l: Lengua) => ponVersos(l, (await (l === "en" ? import("@shared/mente/datos/versos-en.json") : l === "pt" ? import("@shared/mente/datos/versos-pt.json") : import("@shared/mente/datos/versos-es.json"))).default);

export const JUEGOS_DE_MENTE: Record<string, DefMente> = {
  sopa: {
    id: "sopa",
    nombre: "Sopa de letras",
    corto: "32 temas de la Biblia, y un versículo escondido en las letras que sobran",
    grupo: "palabras",
    niveles: { facil: "6 palabras derechas", normal: "9, también inclinadas", dificil: "14, hasta al revés" },
    como: [
      "Desliza el dedo desde la primera letra de la palabra hasta la última. También puedes tocar una punta y luego la otra.",
      "Con «Solo pistas» no ves las palabras: lees la pista, piensas cuál es y la buscas.",
      "Si encuentras una palabra a menos de quince segundos de la anterior, van al hilo y valen más.",
      "Las letras que sobran no están ahí por casualidad: leídas de corrido, dicen un pedacito de la Biblia.",
      "«Pista» te enseña dónde empieza una palabra, y si la pides otra vez, dónde termina. Esa palabra valdrá menos.",
    ],
    deHoy: true,
    celebra: 4200,
    logrado: "¡Las encontraste todas!",
    filas: (e: EstadoSopa) => [{ t: "Palabras", v: `${e.palabras.filter((p) => p.hallada).length} / ${e.palabras.length}` }, { t: "Seguidas al hilo", v: String(e.mejorHilo) }],
    verso: (e: EstadoSopa) => versoDe(e.trozo?.ref),
    leer: (e: EstadoSopa) => e.palabras.map((p) => ({ w: p.w, ref: p.ref })),
    carga: async (l) => (await Promise.all([import("./Sopa"), palabras(l), versos(l)]))[0],
  },
  crucigrama: {
    id: "crucigrama",
    nombre: "Crucigrama",
    corto: "Más de 700 palabras de la Biblia con sus pistas: ningún tablero sale igual",
    grupo: "palabras",
    niveles: { facil: "Hasta 8 palabras, pistas claras", normal: "Hasta 13 palabras", dificil: "Hasta 18, para pensar" },
    como: [
      "Toca una casilla y escribe. Si la tocas otra vez, cambias entre la palabra que va de lado y la que baja.",
      "Cuando una palabra queda bien, sus letras se vuelven de oro y ya no se borran.",
      "«Cita» te dice en qué versículo está la respuesta: ábrelo en tu Biblia y búscala.",
      "«Pista» te da la letra de la casilla en la que estás.",
      "«Revisar» te marca las letras que no van y las borra. Te quita unos pocos puntos.",
    ],
    deHoy: true,
    celebra: 1900,
    logrado: "¡Crucigrama completo!",
    filas: (e: EstadoCrucigrama) => [{ t: "Palabras", v: `${e.palabras.filter((p) => p.hecha).length} / ${e.palabras.length}` }, { t: "Seguidas sin ayuda", v: String(e.mejorHilo) }],
    leer: (e: EstadoCrucigrama) => e.palabras.map((p) => ({ w: p.w, ref: p.ref })),
    carga: async (l) => (await Promise.all([import("./Crucigrama"), palabras(l)]))[0],
  },
  lamparas: {
    id: "lamparas",
    nombre: "Diez lámparas",
    corto: "Adivina la palabra antes de que se apaguen: el esposo ya viene",
    grupo: "palabras",
    niveles: { facil: "Diez encendidas", normal: "Siete encendidas", dificil: "Cinco, y palabras largas" },
    como: [
      "Lee la pista y adivina la palabra letra por letra. Son cinco palabras.",
      "Si la letra está, se escribe todas las veces que salga. Si no está, se apaga una lámpara.",
      "Una palabra sin fallos enciende otra lámpara, y varias seguidas valen más.",
      "Si se apagan todas, se acabó la noche. Las que sigan encendidas al final te dan puntos.",
      "«Pista» escribe una letra, sin apagar nada.",
    ],
    deHoy: true,
    celebra: 2300,
    logrado: "¡Aquí viene el esposo!",
    filas: (e: EstadoLamparas) => [{ t: "Palabras", v: `${e.palabras.filter((p) => p.hecha).length} / ${e.palabras.length}` }, { t: "Lámparas encendidas", v: String(e.lamparas) }],
    leer: (e: EstadoLamparas) => e.palabras.map((p) => ({ w: p.w, ref: p.ref })),
    carga: async (l) => (await Promise.all([import("./Lamparas"), palabras(l)]))[0],
  },
  rollo: {
    id: "rollo",
    nombre: "El rollo de Baruc",
    corto: "El rey lo cortó en pedazos: vuelve a juntar cada versículo",
    grupo: "palabras",
    niveles: { facil: "5 pedazos", normal: "7 pedazos", dificil: "8, y se cuelan otros" },
    como: [
      "Toca los pedazos en el orden en que van, desde el comienzo del versículo hasta el final.",
      "Fíjate en las mayúsculas, las comas y los puntos: te dicen dónde empieza y dónde termina.",
      "Cuando esté entero, di de dónde es: escoge su cita entre tres.",
      "En Difícil hay dos pedazos que son de otro versículo.",
      "«Pista» pone el pedazo que sigue.",
    ],
    deHoy: true,
    celebra: 2300,
    logrado: "¡El rollo está entero!",
    filas: (e: EstadoRollo) => [{ t: "Versículos", v: `${e.versos.filter((v) => v.puestos === v.trozos.length).length} / ${e.versos.length}` }, { t: "Errores", v: String(e.fallas) }, { t: "Citas que sabías", v: String(e.versos.filter((v) => v.cita !== null && v.citas[v.cita] === v.ref).length) }],
    carga: async (l) => (await Promise.all([import("./Rollo"), versos(l)]))[0],
  },
  pared: {
    id: "pared",
    nombre: "La escritura en la pared",
    corto: "Un versículo escrito con señales: descubre qué letra es cada una",
    grupo: "palabras",
    niveles: { facil: "Te damos 7 letras", normal: "Te damos 4", dificil: "Te damos una sola" },
    como: [
      "Cada señal es siempre la misma letra. Toca una y di cuál es.",
      "Si aciertas, la letra aparece en todos los lugares donde sale.",
      "Empieza por las palabras cortas: una señal sola casi siempre es «a», «y» u «o».",
      "Mira cuántas veces sale cada señal: las que más salen suelen ser vocales.",
      "«Pista» descubre la señal que tienes marcada.",
    ],
    deHoy: true,
    celebra: 2600,
    logrado: "¡Leíste la escritura!",
    filas: (e: EstadoPared) => [{ t: "Señales que leíste", v: String(e.suyas.length) }, { t: "Errores", v: String(e.fallas) }],
    verso: (e: EstadoPared) => ({ t: e.t0, ref: e.ref }),
    carga: async (l) => (await Promise.all([import("./Pared"), versos(l)]))[0],
  },
  frutos: {
    id: "frutos",
    nombre: "Los nueve frutos",
    corto: "Amor, gozo, paz… cada uno una sola vez en cada fila, columna y huerto",
    grupo: "mente",
    niveles: { facil: "6 frutos", normal: "9 frutos", dificil: "9, con pocos puestos" },
    como: [
      "En cada fila, en cada columna y en cada huerto (los cuadros de borde grueso) va cada fruto una sola vez.",
      "Toca una casilla vacía y después el fruto que va ahí. El número dice cuántos faltan.",
      "Con el lápiz apuntas los que podrían ir, sin que cuente como jugada.",
      "Cada vez que completas un fruto, lees un versículo que habla de él.",
      "No hace falta adivinar: siempre hay una sola respuesta, y se puede pensar.",
    ],
    deHoy: true,
    celebra: 2400,
    logrado: "¡El huerto está completo!",
    filas: (e: EstadoFrutos) => [{ t: "Frutos completos", v: `${e.completos.length} / ${e.n}` }, { t: "Errores", v: String(e.fallas) }],
    carga: async (l) => (await Promise.all([import("./Frutos"), versos(l)]))[0],
  },
};
