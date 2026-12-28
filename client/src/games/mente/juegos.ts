/** Los juegos de «Palabras y mente» (/juegos/mente/…): lo que dice su portada. Las reglas están en shared/mente; la pantalla y sus datos se bajan al jugar. */
import type { Lengua } from "@shared/mente/base";
import { ponBanco } from "@shared/mente/banco";
import { ponVersos, versoDe } from "@shared/mente/versos";
import { citaDe, ponCitas } from "@shared/mente/citas";
import { ponCordon, type EstadoCordon } from "@shared/mente/cordon";
import type { EstadoAsientos } from "@shared/mente/asientos";
import type { EstadoCrucigrama } from "@shared/mente/crucigrama";
import { CUADROS } from "@shared/mente/cuadros";
import type { EstadoFrutos } from "@shared/mente/frutos";
import type { EstadoLamparas } from "@shared/mente/lamparas";
import type { EstadoMosaico } from "@shared/mente/mosaico";
import { ponPanes, type EstadoPanes } from "@shared/mente/panes";
import type { EstadoPared } from "@shared/mente/pared";
import { ponPiedras, type EstadoPiedras } from "@shared/mente/piedras";
import { PINTURAS } from "@shared/mente/pinturas";
import { ponRedes, type EstadoRedes } from "@shared/mente/redes";
import type { EstadoRollo } from "@shared/mente/rollo";
import type { EstadoRompecabezas } from "@shared/mente/rompecabezas";
import type { EstadoSopa } from "@shared/mente/sopa";
import type { DefMente } from "./tipos";

const palabras = async (l: Lengua) => ponBanco(l, (await (l === "en" ? import("@shared/mente/datos/palabras-en.json") : l === "pt" ? import("@shared/mente/datos/palabras-pt.json") : import("@shared/mente/datos/palabras-es.json"))).default);
const versos = async (l: Lengua) => ponVersos(l, (await (l === "en" ? import("@shared/mente/datos/versos-en.json") : l === "pt" ? import("@shared/mente/datos/versos-pt.json") : import("@shared/mente/datos/versos-es.json"))).default);
const panes = async (l: Lengua) => ponPanes(l, (await (l === "en" ? import("@shared/mente/datos/panes-en.json") : l === "pt" ? import("@shared/mente/datos/panes-pt.json") : import("@shared/mente/datos/panes-es.json"))).default);
const piedras = async (l: Lengua) => ponPiedras(l, (await (l === "en" ? import("@shared/mente/datos/piedras-en.json") : l === "pt" ? import("@shared/mente/datos/piedras-pt.json") : import("@shared/mente/datos/piedras-es.json"))).default);
const redes = async (l: Lengua) => ponRedes(l, (await (l === "en" ? import("@shared/mente/datos/redes-en.json") : l === "pt" ? import("@shared/mente/datos/redes-pt.json") : import("@shared/mente/datos/redes-es.json"))).default);
const cordon = async (l: Lengua) => ponCordon(l, (await (l === "en" ? import("@shared/mente/datos/cordon-en.json") : l === "pt" ? import("@shared/mente/datos/cordon-pt.json") : import("@shared/mente/datos/cordon-es.json"))).default);
const citas = async (l: Lengua) => ponCitas(l, (await (l === "en" ? import("@shared/mente/datos/citas-en.json") : l === "pt" ? import("@shared/mente/datos/citas-pt.json") : import("@shared/mente/datos/citas-es.json"))).default);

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
  panes: {
    id: "panes",
    nombre: "Cinco panes y dos peces",
    corto: "Con siete letras, arma palabras y da de comer a cinco mil",
    grupo: "palabras",
    niveles: { facil: "Unas 9 palabras", normal: "Unas 15 palabras", dificil: "Más, y hay menos" },
    como: [
      "Toca las letras y arma palabras de cuatro letras o más. Cada letra se puede repetir.",
      "Con cada palabra come más gente: mientras más larga, más pan alcanza.",
      "Las de seis letras o más llenan una cesta. Hay por lo menos una palabra que usa las siete letras: esa llena las doce.",
      "Valen las palabras de nuestra lista: corrientes, y sin nombres propios.",
      "«Pista» te enseña cómo empieza una palabra. Si la pides otra vez, te da una letra más.",
    ],
    deHoy: true,
    celebra: 2600,
    logrado: "¡Todos comieron!",
    filas: (e: EstadoPanes) => [{ t: "Palabras", v: String(e.halladas.length) }, { t: "Cestas llenas", v: `${e.cestas} / 12` }],
    verso: () => citaDe("Juan 6:11"),
    carga: async (l) => (await Promise.all([import("./Panes"), panes(l), citas(l)]))[0],
  },
  piedras: {
    id: "piedras",
    nombre: "Doce piedras",
    corto: "Cambia una letra cada vez y cruza el Jordán de palabra en palabra",
    grupo: "palabras",
    niveles: { facil: "Cruces cortos", normal: "Cruces más largos", dificil: "Cinco letras, y lejos" },
    como: [
      "Vas de una palabra a otra cambiando una sola letra cada vez: casa, cama, coma.",
      "Toca la letra que quieres cambiar y después la letra nueva. Cada palabra del camino es una piedra.",
      "Todas tienen que estar en nuestra lista de palabras, y no puedes pisar dos veces la misma.",
      "No hay más de doce piedras en cada cruce, como las que sacaron del Jordán. Mientras menos uses, más vale.",
      "«Volver» quita la última piedra, y «Pista» pone la que sigue.",
    ],
    deHoy: true,
    celebra: 2300,
    logrado: "¡Cruzaste en seco!",
    filas: (e: EstadoPiedras) => [{ t: "Cruces", v: `${e.cruces.filter((c) => c.hecho).length} / ${e.cruces.length}` }, { t: "Sin piedras de más", v: String(e.cruces.filter((c) => c.hecho && !c.ayuda && c.pasos.length <= c.par).length) }],
    verso: () => citaDe("Josué 4:22"),
    carga: async (l) => (await Promise.all([import("./Piedras"), piedras(l), citas(l)]))[0],
  },
  redes: {
    id: "redes",
    nombre: "La red y las cestas",
    corto: "Dieciséis palabras en la red: descubre cuáles cuatro van juntas",
    grupo: "mente",
    niveles: { facil: "Las cestas dicen qué llevan", normal: "Sin decirte nada", dificil: "Se cuelan dos que no van" },
    como: [
      "En la red hay dieciséis nombres y palabras. Van de a cuatro, según lo que tienen en común.",
      "Toca cuatro y échalos a la cesta. Si van juntos, la cesta se llena y te dice por qué.",
      "Cuidado: algunos parecen de una cesta y son de otra.",
      "En Difícil hay dos que no van en ninguna: esos vuelven al agua.",
      "«Pista» te dice qué lleva una cesta. Si la pides otra vez, te marca algunos de los suyos.",
    ],
    deHoy: true,
    celebra: 2400,
    logrado: "¡Las cestas están llenas!",
    filas: (e: EstadoRedes) => [{ t: "Cestas llenas", v: `${e.cestas.filter((c) => c.hecha).length} / ${e.cestas.length}` }, { t: "Errores", v: String(e.probadas.length) }],
    leer: (e: EstadoRedes) => e.cestas.map((c) => ({ w: c.nombre, ref: c.ref })),
    carga: async (l) => (await Promise.all([import("./Redes"), redes(l)]))[0],
  },
  cordon: {
    id: "cordon",
    nombre: "El cordón de grana",
    corto: "¿Qué pasó primero? Cuelga los hechos de la Biblia en su orden",
    grupo: "mente",
    niveles: { facil: "8 hechos, muy separados", normal: "10 hechos", dificil: "12, más seguidos" },
    como: [
      "Arriba sale un hecho de la Biblia. Toca el lugar del cordón donde va: antes, después o entre dos.",
      "Si aciertas, queda colgado con su cita. Varios seguidos valen más.",
      "Si fallas, se pone solo en su lugar, pero pierdes una oportunidad.",
      "El orden es el de los hechos, no el de los libros de la Biblia.",
      "«Pista» quita la mitad de los lugares donde no va.",
    ],
    deHoy: true,
    celebra: 2400,
    logrado: "¡Todos en su lugar!",
    filas: (e: EstadoCordon) => [{ t: "En su lugar", v: `${e.hechos.filter((h) => h.bien).length} / ${e.hechos.length - 1}` }, { t: "Seguidos sin fallar", v: String(e.mejorHilo) }],
    leer: (e: EstadoCordon) => [...e.hechos].sort((a, b) => a.o - b.o).map((h) => ({ w: h.t, ref: h.ref })),
    carga: async (l) => (await Promise.all([import("./Cordon"), cordon(l)]))[0],
  },
  asientos: {
    id: "asientos",
    nombre: "Los asientos del banquete",
    corto: "Con unas cuantas pistas, sienta a cada uno en su lugar",
    grupo: "mente",
    niveles: { facil: "4 y 5 invitados", normal: "5 y 6 invitados", dificil: "6 y 7, para pensar" },
    como: [
      "Las pistas dicen quién va al lado de quién, quién va en una punta, cuántos hay en medio…",
      "Toca a uno y luego a otro para que cambien de asiento, o llévalo con el dedo.",
      "Toca una pista para tacharla cuando ya la usaste.",
      "Cuando creas que está, toca «¡A la mesa!». Hay una sola manera, y se puede pensar. Son tres mesas.",
      "«Pista» sienta a uno en su lugar.",
    ],
    deHoy: true,
    celebra: 2600,
    logrado: "¡Todos a la mesa!",
    filas: (e: EstadoAsientos) => [{ t: "Mesas", v: `${e.mesas.filter((m) => m.hecha).length} / ${e.mesas.length}` }, { t: "Errores", v: String(e.fallas) }],
    verso: () => citaDe("Mateo 8:11"),
    carga: async (l) => (await Promise.all([import("./Asientos"), citas(l)]))[0],
  },
  mosaico: {
    id: "mosaico",
    nombre: "Mosaicos",
    corto: "Los números dicen qué cuadritos llenar: descubre el dibujo",
    grupo: "mente",
    niveles: { facil: "Pequeños", normal: "Medianos", dificil: "De 15 por 15" },
    como: [
      "Los números de cada fila y de cada columna dicen cuántos cuadritos seguidos se llenan. «3 1» es: tres seguidos, uno o más huecos, y después uno.",
      "Toca un cuadrito para llenarlo, o arrastra el dedo para llenar varios de una vez.",
      "Con «Equis» marcas los que ya sabes que quedan vacíos. No cuenta como jugada.",
      "Empieza por los números grandes: son los que menos lugares tienen.",
      "No hace falta adivinar. «Pista» te enseña una línea donde ya se puede saber uno.",
    ],
    deHoy: true,
    celebra: 3200,
    logrado: "¡El mosaico está completo!",
    filas: (e: EstadoMosaico) => [{ t: "Seguidos sin fallar", v: String(e.mejorHilo) }, { t: "Errores", v: String(e.fallas) }],
    verso: (e: EstadoMosaico) => citaDe(CUADROS.find((q) => q.id === e.cuadro)?.ref),
    carga: async (l) => (await Promise.all([import("./Mosaico"), citas(l)]))[0],
  },
  rompecabezas: {
    id: "rompecabezas",
    nombre: "Rompecabezas",
    corto: "28 pinturas de la Biblia para armar pieza por pieza",
    grupo: "mente",
    niveles: { facil: "16 piezas", normal: "36 piezas", dificil: "64, y sin guía" },
    como: [
      "Lleva cada pieza a su lugar en el cuadro. Si es ahí, encaja y se queda.",
      "También puedes tocar la pieza y después tocar el lugar.",
      "Con «Solo bordes» ves nada más las piezas de la orilla: es más fácil empezar por ahí.",
      "Deja el dedo puesto en «Ver pintura» para mirarla entera.",
      "«Pista» te marca dónde va la pieza que tocaste.",
    ],
    deHoy: true,
    celebra: 3000,
    logrado: "¡La pintura está entera!",
    filas: (e: EstadoRompecabezas) => [{ t: "Piezas", v: `${e.van} / ${e.puestas.length}` }, { t: "Seguidas de prisa", v: String(e.mejorHilo) }],
    verso: (e: EstadoRompecabezas) => citaDe(PINTURAS.find((p) => p.id === e.pintura)?.ref),
    carga: async (l) => (await Promise.all([import("./Rompecabezas"), citas(l)]))[0],
  },
};
