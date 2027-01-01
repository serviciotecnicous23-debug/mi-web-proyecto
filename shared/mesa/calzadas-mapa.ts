/**
 * El mapa de «Restaurador de calzadas»: la tierra de Judá al volver de Babilonia, en lugares de seis lados, de pie (para el
 * teléfono), con Jerusalén en el centro. Todo es propio. Los textos cuentan con palabras nuestras lo que dice cada pasaje (no son
 * citas) y llevan su referencia, para leerlo.
 *
 * Las cinco regiones salen de Nehemías 3: son pueblos que mandaron gente a levantar el muro, puestos más o menos donde quedaban.
 */

/** Los tres bienes. `cuanto(2, 0)` es «2 maderas». */
export type Bienes = [number, number, number];
export const MADERA = 0, PIEDRA = 1, TRIGO = 2;
export const cuanto = (n: number, i: number): string => (i === MADERA ? `${n} ${n === 1 ? "madera" : "maderas"}` : i === PIEDRA ? `${n} ${n === 1 ? "piedra" : "piedras"}` : `${n} ${n === 1 ? "trigo" : "trigos"}`);

export const RUINAS = 1, FUENTE = 3, DESIERTO = 4, PUEBLO = 5, JERUSALEN = 9;
/** Lo que puede haber bajo el polvo. Los tres primeros dan, cada uno, el bien de su mismo número. El pueblo caído no sale de la bolsa: su lugar se ve desde el principio. */
export const TERRENOS: { id: string; nombre: string; texto: string; ref: string }[] = [
  { id: "monte", nombre: "Monte", texto: "Da madera. Hageo le dijo al pueblo que subiera al monte a traerla para la casa de Dios.", ref: "Hageo 1:8" },
  { id: "ruinas", nombre: "Ruinas", texto: "Dan piedra. Lo que quedó de las casas viejas sirve para levantar las nuevas.", ref: "Isaías 61:4" },
  { id: "campo", nombre: "Campo", texto: "Da trigo. La tierra que nadie cuidaba se vuelve a labrar.", ref: "Ezequiel 36:34" },
  { id: "fuente", nombre: "Fuente", texto: "Al hallarla ganas 1 punto y 1 bien. Encima no se levantan casas, pero las de al lado cosechan 1 más.", ref: "Isaías 49:10" },
  { id: "desierto", nombre: "Desierto", texto: "Al hallarlo ganas 1 punto. No da cosecha, y por eso una casa aquí vale el doble.", ref: "Isaías 35:1" },
  { id: "pueblo", nombre: "Pueblo caído", texto: "Quien abre su calzada lo une con Jerusalén y gana 5 puntos. Las otras calzadas del camino dan 2 cada una.", ref: "Isaías 62:10" },
];

export const REGIONES: { id: string; nombre: string; texto: string; ref: string }[] = [
  { id: "mizpa", nombre: "Mizpa", texto: "Sus hombres levantaron un tramo del muro junto a los de Gabaón.", ref: "Nehemías 3:7" },
  { id: "jerico", nombre: "Jericó", texto: "Los de Jericó trabajaron al lado de los sacerdotes.", ref: "Nehemías 3:2" },
  { id: "tecoa", nombre: "Tecoa", texto: "Los grandes de Tecoa no quisieron ayudar. Su pueblo hizo dos tramos.", ref: "Nehemías 3:5" },
  { id: "betsur", nombre: "Bet-sur", texto: "Uno de sus gobernadores también se llamaba Nehemías, y también trabajó en el muro.", ref: "Nehemías 3:16" },
  { id: "keila", nombre: "Keila", texto: "Dos gobernadores se repartían Keila, y los dos pusieron manos a la obra.", ref: "Nehemías 3:18" },
];

/** La casa de Dios, etapa por etapa. */
export const ETAPAS: { id: string; nombre: string; ref: string }[] = [
  { id: "altar", nombre: "El altar", ref: "Esdras 3:2" },
  { id: "cimientos", nombre: "Los cimientos", ref: "Esdras 3:10" },
  { id: "muros", nombre: "Los muros", ref: "Esdras 5:8" },
  { id: "techo", nombre: "El techo", ref: "Esdras 6:14" },
  { id: "dedicacion", nombre: "La dedicación", ref: "Esdras 6:16" },
];

/** Cada letra, la primera de su región; `_`, Jerusalén. Con dos personas el mapa es más chico, para que se encuentren. */
const DIBUJOS = {
  chico: ["MMMJ", "KMMJJ", "KMMJ", "KK_JJ", "KBTT", "KBBTT", "BBTT"],
  grande: ["MMMJJ", "MMMJ", "KKMJJ", "KMMJ", "KK_JJ", "KBTT", "KBBTT", "KBTT", "BBBTT"],
};
/** Dónde está el pueblo de cada región (REGIONES): a tres o cuatro lugares de Jerusalén y repartidos por la orilla, para que ninguno quede de paso a otro. */
const PUEBLOS = { chico: [0, 8, 26, 28, 22], grande: [0, 4, 40, 36, 9] };
export type Mapa = {
  n: number;
  /** Dónde va el centro de cada lugar, contando en lugares: las filas se separan 0,866 de uno (`FILA`). */
  x: number[];
  y: number[];
  vecinos: number[][];
  /** Su región (−1: Jerusalén). */
  region: number[];
  centro: number;
  /** ¿Está pegado a Jerusalén? */
  junto: boolean[];
  /** El lugar del pueblo de cada región. */
  pueblos: number[];
  /** Las primeras ruinas, al norte de Jerusalén (por donde llegaron): en el mapa chico se ven desde el principio, para que empezar no sea desventaja. */
  ruinas: number | null;
};
export const FILA = Math.sqrt(3) / 2;
function arma(d: string[], pueblos: number[], conRuinas = false): Mapa {
  const ancho = Math.max(...d.map((f) => f.length)), x: number[] = [], y: number[] = [], region: number[] = [];
  d.forEach((f, r) => [...f].forEach((k, c) => (x.push(c + (ancho - f.length) / 2), y.push(r), region.push("MJTBK".indexOf(k)))));
  const centro = region.indexOf(-1);
  const toca = (i: number, j: number) => (y[i] === y[j] ? Math.abs(x[i] - x[j]) === 1 : Math.abs(y[i] - y[j]) === 1 && Math.abs(x[i] - x[j]) === 0.5);
  const vecinos = x.map((_, i) => x.flatMap((__, j) => (toca(i, j) ? [j] : [])));
  return { n: x.length, x, y, vecinos, region, centro, junto: x.map((_, i) => vecinos[centro].includes(i)), pueblos, ruinas: conRuinas ? vecinos[centro][0] : null };
}
const CHICO = arma(DIBUJOS.chico, PUEBLOS.chico, true), GRANDE = arma(DIBUJOS.grande, PUEBLOS.grande);
/** El mapa para esa cantidad de personas. */
export const mapaPara = (personas: number): Mapa => (personas > 2 ? GRANDE : CHICO);
/** Cuántos lugares cubiertos hay de cada terreno, sin contar los pueblos. Salen de aquí uno por uno al explorar: nadie sabe antes dónde están. */
export const bolsaPara = (personas: number): number[] => (personas > 2 ? [9, 9, 9, 4, 4] : [6, 6, 6, 3, 3]);
