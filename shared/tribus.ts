/**
 * Las doce tribus de «Las doce tribus» (pedido de Luis, 1-ene-2027): su color, su palabra de Génesis 49, su lado del
 * campamento (Números 2) y su ayuda. Las reglas de las ayudas están aquí y las usan igual el motor de un aparato
 * (shared/preguntas-local.ts) y las salas en línea (server/juegos-grupo.ts).
 *
 * Los números salen de jugar miles de partidas (docs/juegos-de-preguntas.md): con el mismo saber, ninguna tribu gana mucho más
 * que otra. Los versículos, Reina-Valera 1960 al pie de la letra.
 */
export type ClaseAyuda = "doble" | "quitar" | "cambiar" | "entero";
/** `sola`: no se toca, entra sola cuando llega su momento. `veces`: las que se puede usar en una partida (una, si no dice). */
export const AYUDAS: Record<ClaseAyuda, { nombre: string; texto: string; sola?: boolean; veces?: number }> = {
  doble: { nombre: "Vale el doble", texto: "Si tu tribu va la última, tu pregunta vale 200." },
  quitar: { nombre: "Quita dos", texto: "Quita dos respuestas que no son. Sirve dos veces.", veces: 2 },
  cambiar: { nombre: "Otra pregunta", texto: "Cambia tu pregunta por otra más fácil, que vale 75." },
  entero: { nombre: "Robo entero", texto: "El primer robo que aciertes vale 100.", sola: true },
};
/** En el turno y fuera de él (también al robar); con la ayuda que dobla, con la pregunta cambiada y con el robo entero. */
export const PUNTOS_TRIBUS = { turno: 100, robo: 50, doble: 200, cambiada: 75, entero: 100 } as const;

export type Tribu = {
  id: string;
  nombre: string;
  /** Si no llega a bajar su emblema pintado (arte-juegos/v1/tribus). */
  icono: string;
  color: string;
  /** Su palabra en Génesis 49. */
  ref: string;
  palabra: string;
  /** Dónde acampaba, alrededor del tabernáculo (Números 2). */
  lado: "oriente" | "sur" | "occidente" | "norte" | "centro";
  ayuda: ClaseAyuda;
  /** De dónde sale su ayuda. */
  ayudaRef: string;
  ayudaPalabra: string;
};
const t = (id: string, nombre: string, icono: string, color: string, lado: Tribu["lado"], ref: string, palabra: string, ayuda: ClaseAyuda, ayudaRef: string, ayudaPalabra: string): Tribu => ({ id, nombre, icono, color, ref, palabra, lado, ayuda, ayudaRef, ayudaPalabra });

/** En el orden de Génesis 49. */
export const DOCE_TRIBUS: readonly Tribu[] = [
  t("ruben", "Rubén", "🌊", "#1f7f8c", "sur", "Génesis 49:3", "Rubén, tú eres mi primogénito, mi fortaleza, y el principio de mi vigor…", "doble", "Deuteronomio 33:6", "Viva Rubén, y no muera; Y no sean pocos sus varones."),
  t("simeon", "Simeón", "🏘️", "#7a5aa6", "sur", "Génesis 49:5", "Simeón y Leví son hermanos…", "entero", "1 Crónicas 12:25", "De los hijos de Simeón, siete mil cien hombres, valientes y esforzados para la guerra."),
  t("levi", "Leví", "📜", "#68717d", "centro", "Génesis 49:7", "Yo los apartaré en Jacob, Y los esparciré en Israel.", "quitar", "Deuteronomio 33:10", "Ellos enseñarán tus juicios a Jacob, Y tu ley a Israel…"),
  t("juda", "Judá", "🦁", "#b8432f", "oriente", "Génesis 49:9", "Cachorro de león, Judá; De la presa subiste, hijo mío.", "doble", "Génesis 49:9", "Se encorvó, se echó como león, Así como león viejo: ¿quién lo despertará?"),
  t("zabulon", "Zabulón", "⛵", "#c99024", "oriente", "Génesis 49:13", "Zabulón en puertos de mar habitará; Será para puerto de naves…", "cambiar", "Deuteronomio 33:18", "Alégrate, Zabulón, cuando salieres…"),
  t("isacar", "Isacar", "☀️", "#d2691e", "oriente", "Génesis 49:15", "Y vio que el descanso era bueno, y que la tierra era deleitosa…", "quitar", "1 Crónicas 12:32", "…entendidos en los tiempos, y que sabían lo que Israel debía hacer…"),
  t("dan", "Dan", "🐾", "#6b4a32", "norte", "Génesis 49:16", "Dan juzgará a su pueblo, Como una de las tribus de Israel.", "cambiar", "Deuteronomio 33:22", "Dan es cachorro de león Que salta desde Basán."),
  t("gad", "Gad", "🛡️", "#8c2f5a", "sur", "Génesis 49:19", "Gad, ejército lo acometerá; Mas él acometerá al fin.", "entero", "1 Crónicas 12:8", "…eran ligeros como las gacelas sobre las montañas."),
  t("aser", "Aser", "🍞", "#7c8f2c", "norte", "Génesis 49:20", "El pan de Aser será substancioso, Y él dará deleites al rey.", "cambiar", "Deuteronomio 33:25", "Y como tus días serán tus fuerzas."),
  t("neftali", "Neftalí", "🦌", "#3f8f4f", "norte", "Génesis 49:21", "Neftalí, cierva suelta, Que pronunciará dichos hermosos.", "quitar", "Génesis 49:21", "Que pronunciará dichos hermosos."),
  t("jose", "José", "🌿", "#b04a8f", "occidente", "Génesis 49:22", "Rama fructífera es José, Rama fructífera junto a una fuente…", "doble", "Génesis 49:22", "Cuyos vástagos se extienden sobre el muro."),
  t("benjamin", "Benjamín", "🐺", "#3b6fb6", "occidente", "Génesis 49:27", "Benjamín es lobo arrebatador…", "entero", "Génesis 49:27", "A la mañana comerá la presa, Y a la tarde repartirá los despojos."),
];
const POR_ID = new Map(DOCE_TRIBUS.map((x) => [x.id, x]));
export const tribuDe = (id: string | undefined): Tribu | undefined => POR_ID.get(id ?? "");

/** ¿Ya la usó todas las veces que podía? */
export const estaGastada = (ayuda: ClaseAyuda, usos: number) => usos >= (AYUDAS[ayuda].veces ?? 1);
/** ¿Va la última quien tiene el turno, y por 100 o más? Cuentan los puntos con que empezó la vuelta: así todas llevan los mismos turnos. */
export const vaUltima = (alEmpezar: readonly number[], n: number) => alEmpezar[n] === Math.min(...alEmpezar) && Math.max(...alEmpezar) - alEmpezar[n] >= 100;
/** ¿Puede usar su ayuda la tribu que tiene el turno? (antes de contestar) */
export const puedeAyuda = (ayuda: ClaseAyuda, gastada: boolean, alEmpezar: readonly number[], n: number) => !gastada && !AYUDAS[ayuda].sola && (ayuda !== "doble" || vaUltima(alEmpezar, n));
/** Lo que vale acertar: en el turno (con la ayuda que se haya usado) o al robar. */
export const valeTurno = (usada: ClaseAyuda | null) => (usada === "doble" ? PUNTOS_TRIBUS.doble : usada === "cambiar" ? PUNTOS_TRIBUS.cambiada : PUNTOS_TRIBUS.turno);
export const valeRobo = (ayuda: ClaseAyuda, gastada: boolean) => (ayuda === "entero" && !gastada ? PUNTOS_TRIBUS.entero : PUNTOS_TRIBUS.robo);
/** Lo que le dejó una pregunta a una tribu. `robo`: la del turno falló y ella la sabía. */
export type LoDeCada = { tribu: number; /** Lo que contestó (null: nada). */ o: string | null; bien: boolean; puntos: number; robo: boolean; /** Entró sola su «Robo entero». */ entero: boolean };
/**
 * Cuando contestan todas a la vez (contra la computadora y en línea): cada respuesta suma para quien la dio. En su turno, lo que valga;
 * en el de otra, la mitad. Nadie pierde lo suyo porque otra también la sepa.
 */
export function loDeCada(resp: ReadonlyMap<number, string | null>, x: { correcta: string; turno: number; usada: ClaseAyuda | null; ayudas: readonly ClaseAyuda[]; gastadas: readonly boolean[] }): LoDeCada[] {
  const fallo = resp.get(x.turno) !== x.correcta;
  return x.ayudas.map((ayuda, n): LoDeCada => {
    const o = resp.get(n) || null, bien = o === x.correcta, robo = bien && n !== x.turno && fallo, puntos = !bien ? 0 : n === x.turno ? valeTurno(x.usada) : robo ? valeRobo(ayuda, x.gastadas[n]) : PUNTOS_TRIBUS.robo;
    return { tribu: n, o, bien, puntos, robo, entero: robo && puntos !== PUNTOS_TRIBUS.robo };
  });
}
/** Las dos respuestas que se quitan. */
export function dosQueNoSon(opciones: readonly string[], correcta: string, azar: () => number): string[] {
  const malas = opciones.filter((o) => o !== correcta), i = Math.floor(azar() * malas.length);
  return malas.length < 3 ? malas.slice(0, 1) : malas.filter((_, k) => k !== i).slice(0, 2);
}
