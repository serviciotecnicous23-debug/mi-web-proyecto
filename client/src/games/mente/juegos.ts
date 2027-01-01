/** Los juegos de «Palabras y mente» (/juegos/mente/…): lo que dice su portada. Las reglas están en shared/mente; la pantalla y sus datos se bajan al jugar. */
import type { Lengua, LenguaPistas } from "@shared/mente/base";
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
import type { EstadoGraneros } from "@shared/mente/graneros";
import type { EstadoOveja } from "@shared/mente/oveja";
import type { EstadoViajes } from "@shared/mente/viajes";
import type { EstadoSopa } from "@shared/mente/sopa";
import { MAPAS_DONDE, lugarDe, ponDonde, type EstadoDonde } from "@shared/mente/donde";
import { ponFamilias, type EstadoFamilias } from "@shared/mente/familias";
import { ponLibros, type EstadoLibros } from "@shared/mente/libros";
import { personasDe, ponSoy, type EstadoSoy } from "@shared/mente/soy";
import { ponTrigo, type EstadoTrigo } from "@shared/mente/trigo";
import { CIERRES } from "@shared/mente/caminos-mente-3";
import { VERSOS_CAMINO } from "@shared/mesa/caminos-versos";
import type { DefMente } from "./tipos";

/** Baja las palabras o las pistas de un juego, en la lengua que le toca (`lenguaParaJugar`): solo ese archivo. */
const baja = (que: string, l: LenguaPistas) => {
  const hay = import.meta.glob("../../../../shared/mente/datos/*.json", { import: "default" });
  return hay[`../../../../shared/mente/datos/${que}-${l}.json`]();
};
// los de letras llegan en español, inglés o portugués; los que solo tienen pistas, en cualquiera de las siete
const palabras = async (l: LenguaPistas) => ponBanco(l as Lengua, await baja("palabras", l));
const versos = async (l: LenguaPistas) => ponVersos(l as Lengua, await baja("versos", l));
const panes = async (l: LenguaPistas) => ponPanes(l as Lengua, await baja("panes", l));
const piedras = async (l: LenguaPistas) => ponPiedras(l as Lengua, await baja("piedras", l));
const citas = async (l: LenguaPistas) => ponCitas(l as Lengua, await baja("citas", l));
const redes = async (l: LenguaPistas) => ponRedes(l, await baja("redes", l));
const cordon = async (l: LenguaPistas) => ponCordon(l, await baja("cordon", l));
const soy = async (l: LenguaPistas) => ponSoy(l, await baja("soy", l));
/** Los personajes de «¿Quién soy?», para jugarlo entre varios en un aparato (games/preguntas/Partida.tsx). */
export const cargaQuien = async (l: string) => (await soy(l as LenguaPistas), personasDe(l));
const donde = async (l: LenguaPistas) => ponDonde(l, await baja("donde", l));
const trigo = async (l: LenguaPistas) => ponTrigo(l, await baja("trigo", l));
const libros = async (l: LenguaPistas) => ponLibros(l, await baja("libros", l));
const familias = async (l: LenguaPistas) => ponFamilias(l, await baja("familias", l));
/** Uno de sus versículos para cerrar la partida: va cambiando con los puntos. */
const cierra = (id: string) => (e: { puntos: number }) => {
  const r = CIERRES[id][e.puntos % CIERRES[id].length];
  return { t: VERSOS_CAMINO[r], ref: r };
};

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
    fondo: "panes-2",
    corto: "Con siete letras, arma palabras y da de comer a cinco mil",
    grupo: "palabras",
    niveles: { facil: "Unas 9 palabras", normal: "Unas 15 palabras", dificil: "Más, y hay menos" },
    como: [
      "Desliza el dedo de letra en letra y suelta, o tócalas una por una. Las palabras son de cuatro letras o más, y cada letra se puede repetir.",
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
    fondo: "cordon-2",
    corto: "¿Qué pasó primero? Cuelga los hechos de la Biblia en su orden",
    grupo: "mente",
    niveles: { facil: "8 hechos, muy separados", normal: "10 hechos", dificil: "12, más seguidos" },
    como: [
      "Abajo sale un hecho de la Biblia. Llévalo con el dedo al lugar del cordón donde va, o toca el aro: antes, después o entre dos.",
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
  soy: {
    id: "soy",
    nombre: "¿Quién soy?",
    corto: "Más de cincuenta personajes de la Biblia te dicen quiénes son, pista por pista",
    grupo: "mente",
    carpeta: "biblia",
    niveles: { facil: "5, entre 4 nombres", normal: "6, entre 6 nombres", dificil: "8 entre 9, y el velo cerrado" },
    como: [
      "Detrás del velo hay alguien de la Biblia. Lee lo que dice y toca su nombre.",
      "La primera pista es la más difícil. Con «Otra pista» dice algo más fácil y el velo se abre un poco, pero vale menos.",
      "Si tocas un nombre que no es, se tacha, cuenta como error y sale otra pista.",
      "«Pista», arriba, tacha la mitad de los nombres que no son. Descubrirlo así vale la mitad.",
      "Cuando aciertas, debajo de cada pista sale dónde está en la Biblia.",
    ],
    deHoy: true,
    celebra: 2600,
    logrado: "¡Los conoces a todos!",
    filas: (e: EstadoSoy) => [{ t: "Descubiertos", v: `${e.van.filter((x) => x.hecho).length} / ${e.van.length}` }, { t: "Con la primera pista", v: String(e.van.filter((x) => x.hecho && !x.ayuda && x.vistas === 1).length) }],
    verso: cierra("soy"),
    leer: (e: EstadoSoy) => e.van.map((x) => ({ w: x.n, ref: x.pistas.at(-1)!.ref })),
    carga: async (l) => (await Promise.all([import("./Soy"), soy(l)]))[0],
  },
  donde: {
    id: "donde",
    nombre: "¿Dónde fue?",
    corto: "Cien sucesos de la Biblia para encontrar en el mapa, desde Ur hasta Roma",
    grupo: "mente",
    carpeta: "biblia",
    niveles: { facil: "Escoge entre varios lugares", normal: "Toca el mapa", dificil: "Toca el mapa, sin nombres" },
    como: [
      "Lee lo que pasó y piensa dónde fue.",
      "En «Fácil» escoges entre unos lugares ya marcados. En los demás, tocas el mapa: arrastra el alfiler para acomodarlo y toca «¡Aquí fue!».",
      "Mientras más cerca, más vale. Si queda muy lejos cuenta como error.",
      "«Pista» encierra en un círculo la parte del mapa donde fue. Ese lugar valdrá la mitad.",
      "Después de cada uno ves el lugar verdadero y a cuántos kilómetros quedaste.",
    ],
    deHoy: true,
    celebra: 3200,
    logrado: "¡Conoces la tierra!",
    filas: (e: EstadoDonde) => [{ t: "Lugares hallados", v: `${e.van.filter((x) => x.bien).length} / ${e.van.length}` }, { t: "En el lugar justo", v: String(e.van.filter((x) => x.bien && !x.entre.length && x.km! <= MAPAS_DONDE[x.m].justo).length) }],
    verso: cierra("donde"),
    leer: (e: EstadoDonde) => e.van.map((x) => ({ w: lugarDe(x.l).nombre, ref: x.ref })),
    carga: async (l) => (await Promise.all([import("./Donde"), donde(l)]))[0],
  },
  trigo: {
    id: "trigo",
    nombre: "El trigo y la cizaña",
    corto: "Dos cestas y una pregunta: separa cada carta sin equivocarte",
    grupo: "mente",
    carpeta: "biblia",
    niveles: { facil: "3 tandas de 8 cartas", normal: "3 de 10, preguntas mezcladas", dificil: "3 de 12, para conocedores" },
    como: [
      "Cada tanda trae una pregunta y dos cestas. Desliza la carta hacia su cesta, o toca la cesta.",
      "Acertar en menos de tres segundos es «al vuelo» y vale más. Las seguidas sin fallar, también.",
      "Si te equivocas, sale en qué cesta iba y dónde está en la Biblia.",
      "«Pista» enciende la cesta correcta. Esa carta valdrá menos.",
      "Ojo con los refranes: hay muchos que parecen de la Biblia y no lo son.",
    ],
    deHoy: true,
    celebra: 1700,
    logrado: "¡El trigo quedó limpio!",
    filas: (e: EstadoTrigo) => { const l = e.tandas.flatMap((x) => x.cartas); return [{ t: "Cartas", v: `${l.filter((c) => c.a === c.l).length} / ${l.length}` }, { t: "Seguidas", v: String(e.mejorHilo) }]; },
    verso: cierra("trigo"),
    carga: async (l) => (await Promise.all([import("./Trigo"), trigo(l)]))[0],
  },
  libros: {
    id: "libros",
    nombre: "Los sesenta y seis",
    corto: "Ordena los libros de la Biblia en su estante, y aprende de qué trata cada uno",
    grupo: "mente",
    carpeta: "biblia",
    niveles: { facil: "Faltan 4 de cada 7", normal: "Faltan 6 de cada 9", dificil: "Faltan 10 de 12, sin colores" },
    como: [
      "En el estante están los libros de la Biblia, de izquierda a derecha, y faltan algunos. Toca un libro y luego su hueco, o llévalo con el dedo.",
      "Son tres estantes, cada uno con un pedazo distinto de la Biblia.",
      "Cada parte de la Biblia tiene su color. En «Fácil» los huecos también lo llevan; en «Difícil» no hay colores.",
      "Toca cualquier libro del estante y verás de qué trata.",
      "«Pista» enciende el hueco del libro que tengas escogido.",
    ],
    deHoy: true,
    celebra: 1900,
    logrado: "¡Todos en su lugar!",
    filas: (e: EstadoLibros) => [{ t: "Libros", v: `${e.estantes.reduce((s, x) => s + x.puestos.length, 0)} / ${e.estantes.reduce((s, x) => s + x.faltan.length, 0)}` }, { t: "Seguidos sin fallar", v: String(e.mejorHilo) }],
    verso: cierra("libros"),
    carga: async (l) => (await Promise.all([import("./Libros"), libros(l)]))[0],
  },
  familias: {
    id: "familias",
    nombre: "De generación en generación",
    corto: "Diecisiete familias de la Biblia: pon a cada uno en su lugar del árbol",
    grupo: "mente",
    carpeta: "biblia",
    niveles: { facil: "Familias pequeñas", normal: "Más nombres, y uno que no es", dificil: "Las doce tribus, los reyes…" },
    como: [
      "Cada árbol es una familia de la Biblia: los padres junto al tronco y los hijos en las ramas. Lleva cada nombre a su lugar con el dedo, o toca el nombre y luego el lugar.",
      "Los dos que van unidos por unos anillos son esposo y esposa.",
      "Dos hermanos que en el árbol no tienen hijos pueden ir uno en el lugar del otro.",
      "En «Normal» y «Difícil» sobran nombres que no son de esa familia: déjalos fuera.",
      "«Pista» pone un nombre en su lugar, sin puntos.",
    ],
    deHoy: true,
    celebra: 1900,
    logrado: "¡Todas las familias completas!",
    filas: (e: EstadoFamilias) => [{ t: "Familias", v: `${e.ramas.filter((r) => !r.puesto.includes(null)).length} / ${e.ramas.length}` }, { t: "Seguidos sin fallar", v: String(e.mejorHilo) }],
    verso: cierra("familias"),
    leer: (e: EstadoFamilias) => e.ramas.map((r) => ({ w: r.t, ref: r.ref })),
    carga: async (l) => (await Promise.all([import("./Familias"), familias(l)]))[0],
  },
  oveja: {
    id: "oveja",
    nombre: "La oveja perdida",
    corto: "Sal de noche con tu lámpara, busca a las ovejas que faltan y tráelas a casa",
    grupo: "mente",
    carpeta: "aventura",
    niveles: { facil: "2 ovejas y un lobo", normal: "3 ovejas, un arroyo y dos lobos", dificil: "5 ovejas en cerros grandes" },
    como: [
      "Toca adónde quieres ir, o deja el dedo puesto y el pastor camina hacia él. En la computadora, usa las flechas.",
      "Cada paso gasta aceite, y entre las matas gasta el doble. Los olivos llenan tu lámpara. En el corral hay más, en el cántaro.",
      "Las huellas llevan a una oveja. Si tocas «Llamar», la más cercana responde y ves de qué lado viene.",
      "La primera que halles va en tus hombros y las demás te siguen en fila. Llévalas al corral.",
      "Los lobos no entran en la luz. Si una oveja se queda fuera, la espantan y hay que volver por ella. «Vara» los hace huir.",
      "Con poco aceite, la lámpara alumbra menos. Vuelve antes de que se apague.",
    ],
    deHoy: true,
    celebra: 3400,
    logrado: "¡Todas en casa!",
    filas: (e: EstadoOveja) => [{ t: "Ovejas", v: `${e.ovejas.filter((o) => o.est === 2).length} / ${e.ovejas.length}` }, { t: "Aceite que sobró", v: String(e.fin === 1 ? e.aceite + e.cantaro : 0) }],
    verso: cierra("oveja"),
    carga: () => import("./Oveja"),
  },
  graneros: {
    id: "graneros",
    nombre: "Los graneros de José",
    corto: "Guarda trigo en los años buenos y repártelo en los de hambre, para que a nadie le falte pan",
    grupo: "mente",
    carpeta: "aventura",
    niveles: { facil: "3 ciudades, 4 años buenos y 4 malos", normal: "3 ciudades, los siete y los siete", dificil: "4 ciudades, y más peligros" },
    como: [
      "Cada vaca es un año: las gordas son de abundancia y las flacas, de hambre. Arriba ves cuánto trigo hace falta guardar.",
      "Cada año tienes unos cuantos trabajos. «Cosechar» lleva hasta 8 de trigo del campo al granero de esa ciudad.",
      "Si el trigo ya no cabe, toca «Granero» para levantar otro: caben 20 más.",
      "Si hay ratones, ladrones o el Nilo crece, verás cuánto trigo se puede perder. Toca «Cuidar» para que no pase.",
      "En los años de hambre, cada ciudad come de lo suyo. Si a una le falta, toca «Mandar» en otra y luego «Aquí» en la que lo necesita.",
      "Si falta pan, el pueblo pierde fuerzas. Si te alcanza, dales también a los que llegan de lejos.",
    ],
    deHoy: true,
    celebra: 2600,
    logrado: "¡Hubo pan hasta el final!",
    filas: (e: EstadoGraneros) => [{ t: "Trigo guardado", v: String(e.guardado) }, { t: "Años sin hambre", v: `${Math.max(0, Math.min(e.malos, e.ano - e.buenos + Number(e.fin !== 1 && e.fin !== null)) - e.conHambre)} / ${e.malos}` }],
    verso: cierra("graneros"),
    sinSolucion: true,
    carga: () => import("./Graneros"),
  },
  viajes: {
    id: "viajes",
    nombre: "Los viajes de Pablo",
    corto: "Lleva el evangelio de ciudad en ciudad, por tierra y por mar, antes de que se acaben las semanas",
    grupo: "mente",
    carpeta: "aventura",
    niveles: { facil: "El primer viaje: 3 iglesias y volver", normal: "Grecia o Asia: 5 iglesias", dificil: "De Antioquía a Jerusalén: 7 iglesias" },
    como: [
      "Toca en el mapa una de las ciudades que brillan y luego «Ir». Cada camino dice cuántas semanas toma, y cada semana de camino gasta una provisión.",
      "En una ciudad, «Anunciar» lleva el evangelio. Los círculos dicen cuántas semanas hacen falta para que nazca una iglesia.",
      "«Trabajar» haciendo tiendas da provisiones. «Descansar» da ánimo, y el doble donde hay hermanos.",
      "En rojo hay peligro: tempestad en el mar o ladrones en los montes. Puedes esperar a que pase o ir por otro lado.",
      "Si una iglesia está en apuros, escríbele una carta o vuelve a visitarla antes de que sea tarde.",
      "Junta las iglesias que pide el viaje y llega a la ciudad de la bandera. Si te sobran semanas, puedes seguir.",
    ],
    deHoy: true,
    celebra: 2400,
    logrado: "¡Viaje cumplido!",
    filas: (e: EstadoViajes) => [{ t: "Iglesias", v: `${e.lugares.filter((l) => l.hecha).length}` }, { t: "Semanas de viaje", v: `${e.semana}` }],
    verso: cierra("viajes"),
    sinSolucion: true,
    carga: () => import("./Viajes"),
  },
};
