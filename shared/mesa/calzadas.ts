/**
 * «Restaurador de calzadas» (pedido del 26-dic-2026): las familias vuelven de Babilonia y encuentran Judá en ruinas. Cada quien
 * explora, abre calzadas y levanta casas y aldeas, y entre todos se reedifica la casa de Dios. Nadie ataca, roba ni destruye, y no
 * hay dinero. De 2 a 4 personas (docs/calzadas.md).
 *
 * - En cada turno hay cuatro trabajos: explorar un lugar cubierto, abrir una calzada, levantar una casa o hacerla aldea. Se trabaja
 *   junto a Jerusalén o junto a una calzada, sea de quien sea.
 * - Cada región tiene un pueblo caído, a la vista. Quien abre la calzada que lo une con Jerusalén gana más que nadie, pero cada calzada
 *   del camino le da algo a quien la abrió: es ayudarse y es una carrera (Isaías 62:10).
 * - Aparte, se ayuda en la casa de Dios con un bien. Solo la primera ayuda de cada cosecha da puntos: no gana quien más da.
 * - Cuando todos jugaron viene la cosecha. Si entre todos completaron una etapa de la casa, llueve y todos recogen todo, también quien
 *   no ayudó (Mateo 5:45); si no, recogen la mitad (Hageo 1:6). Lo que se llevó a la obra no se pierde: queda para la que sigue.
 * - La última cosecha es una fiesta: lo que le sobró a cada quien va a la obra (sin puntos: a veces alcanza para la dedicación) y, en
 *   vez de bienes, dan puntos las casas con calzada. Después se cuentan las regiones.
 *
 * Nada está escondido: el terreno sale de la bolsa al explorar (`bolsa`), así que ni la vista ni la computadora lo saben antes. Las
 * jugadas son textos cortos: «x12» explora, «c12» abre calzada, «k12» levanta casa, «a12» la hace aldea, «o0» ayuda con madera (1,
 * piedra; 2, trigo) y «f» termina. Lo que pasa se anota en `eventos`, con lo que dura cada cosa (`MS_C`).
 *
 * Los números de `REGLAS` están parejos entre todos: antes de cambiar uno, medir con scripts/juegos/mide-calzadas.ts.
 */
import type { Verso } from "../ciudad";
import type { AsientoMesa, Azar, JuegoDeMesa, ResultadoMesa } from "../mesa";
import { mejorJugada } from "./calzadas-bot";
import { DESIERTO, FUENTE, JERUSALEN, PIEDRA, PUEBLO, RUINAS, bolsaPara, cuanto, mapaPara, type Bienes } from "./calzadas-mapa";

export const REGLAS = {
  trabajos: 4,
  /** Con qué empieza cada quien, según cuántas cosechas dura, cuántos son y en qué orden juegan la primera: así a todos les va parejo. */
  inicio: {
    5: { 2: [[2, 2, 1], [3, 1, 2]], 3: [[2, 2, 2], [2, 2, 1], [2, 2, 1]], 4: [[2, 2, 2], [2, 2, 1], [2, 2, 1], [2, 2, 1]] },
    3: { 2: [[2, 2, 1], [1, 2, 2]], 3: [[3, 2, 1], [2, 1, 0], [2, 2, 1]], 4: [[2, 2, 2], [2, 1, 1], [2, 2, 1], [2, 2, 2]] },
  } as Record<number, Record<number, Bienes[]>>,
  casa: [1, 1, 0] as Bienes,
  aldea: [0, 1, 2] as Bienes,
  /** Los puntos: la calzada, la casa (y lo que suma en el desierto), la aldea, la primera ayuda y hallar una fuente o un desierto. */
  deCalzada: 1,
  deCasa: 2,
  deDesierto: 2,
  deAldea: 3,
  deAyuda: 2,
  deHallazgo: 1,
  /** Unir un pueblo: para quien abre su calzada, y por cada una de las otras del camino, para quien la abrió. */
  pueblo: [5, 2],
  /** Cada encargo: para quien lo cumple primero y para los demás. */
  encargo: [5, 3],
  /** Cada región: quien más tiene, el segundo, y cada uno si empatan arriba. */
  region: [5, 2, 3],
  /** Lo que pide cada etapa, además de un bien por persona, y cuál es (ETAPAS): en la partida larga y en la corta. */
  obra: { 5: [[0, 0], [1, 1], [2, 1], [3, 2], [4, 2]], 3: [[1, 1], [2, 2], [4, 2]] } as Record<number, [etapa: number, mas: number][]>,
};

/** De dónde salen los puntos, en el orden de `cuenta`. */
export const CUENTA = ["Explorar", "Calzadas", "Pueblos", "Casas", "Aldeas", "La casa de Dios", "Encargos", "Regiones", "La fiesta"];
export const EXPLORAR = 0, VIAS = 1, PUEBLOS = 2, CASAS = 3, ALDEAS = 4, OBRA = 5, ENCARGO = 6, REGION = 7, FIESTA = 8;

/** La mesa, sin los avisos: lo que cambia una jugada. */
export type Mesa = {
  /** Por cuál cosecha van, desde 1, y cuántas son. */
  cosecha: number;
  cosechas: number;
  /** En qué orden juegan en esta cosecha, cuántos ya jugaron y los trabajos que le quedan a quien juega. */
  orden: number[];
  van: number;
  trabajos: number;
  /** Por lugar: −1 cubierto, 0 a 5 su terreno (TERRENOS) o 9 Jerusalén. */
  terreno: number[];
  /** Por lugar: de quién es la casa (−1: no hay), si es casa (1) o aldea (2), y quién abrió la calzada (−1: no hay). */
  casa: number[];
  alto: number[];
  via: number[];
  /** Los lugares que faltan por descubrir, por terreno. */
  bolsa: number[];
  bienes: number[][];
  /** Los puntos de cada quien, por de dónde salieron (CUENTA). */
  cuenta: number[][];
  exploro: number[];
  /** Las etapas de la casa de Dios que ya están hechas, los bienes que llevan para la que sigue y si en esta cosecha ya llueve. */
  etapa: number;
  obra: number;
  llueve: boolean;
  /** Quién ayudó en esta cosecha, y en cuántas ayudó cada quien. */
  ayudo: boolean[];
  veces: number[];
  encargos: string[];
  /** Por encargo: quiénes lo cumplieron, en orden. */
  cumplidos: number[][];
  fin: boolean;
};
/** Lo que va pasando. En `casa`, `q` es de quién es la calzada y `b` el bien que recibe por eso. En `pueblo`, `l` es el camino, de Jerusalén al pueblo, y `p` lo que gana cada quien. En `etapa`, `a` es quien la completó (null: lo que sobró al final). */
export type EvCalzadas =
  | { t: "turno"; a: number; c: number }
  | { t: "explora"; a: number; h: number; k: number; b: number | null }
  | { t: "calzada" | "aldea"; a: number; h: number }
  | { t: "pueblo"; a: number; h: number; r: number; l: number[]; p: number[] }
  | { t: "casa"; a: number; h: number; q: number | null; b: number | null }
  | { t: "ayuda"; a: number; b: number; p: number }
  | { t: "etapa"; a: number | null; k: number }
  | { t: "encargo"; a: number; i: number; p: number }
  | { t: "cosecha"; c: number; llueve: boolean; g: number[][] }
  | { t: "sobra"; g: number[] }
  | { t: "region"; r: number; p: number[] }
  | { t: "fiesta"; entera: boolean; p: number[] }
  | { t: "fin"; a: number[] };
export type VistaCalzadas = Mesa & { ev: number; eventos: (EvCalzadas & { n: number })[] };
export type EstadoCalzadas = VistaCalzadas & { asientos: AsientoMesa[]; animaMs: number };

/** Lo que dura cada cosa en la pantalla: los trabajos, poco (entre cuatro se ven quince antes de que te toque). */
export const MS_C = { turno: 300, explora: 680, calzada: 460, pueblo: 2000, casa: 680, aldea: 780, ayuda: 480, etapa: 2200, encargo: 1300, cosecha: 2600, sobra: 1300, fiesta: 2100, region: 1600, fin: 300 } as const;
const EVENTOS = 40;
type Anota = (x: EvCalzadas, ms: number) => void;

// ---------------------------------------------------------------- lo que se puede preguntar (también lo usan la pantalla y la computadora)
export const quienJuega = (e: Mesa) => e.orden[e.van];
export const puntosDe = (e: Mesa, a: number) => {
  let s = 0;
  for (const v of e.cuenta[a]) s += v;
  return s;
};
/** Los bienes que pide la etapa que sigue. */
export const cupo = (e: Mesa) => e.orden.length + (REGLAS.obra[e.cosechas][e.etapa]?.[1] ?? 0);
/** Qué etapa de la casa se está levantando (ETAPAS), o null si ya está terminada. */
export const etapaDe = (e: Mesa) => REGLAS.obra[e.cosechas][e.etapa]?.[0] ?? null;
/** ¿Se puede trabajar ahí? Junto a Jerusalén, en una calzada o junto a una. */
export function llega(e: Mesa, h: number): boolean {
  const M = mapaPara(e.orden.length);
  if (e.via[h] >= 0 || M.junto[h]) return true;
  for (const v of M.vecinos[h]) if (e.via[v] >= 0) return true;
  return false;
}
/** Lo que cuesta pasar por un lugar: primero los trabajos que faltan ahí (2 si está cubierto, 1 si no tiene calzada); después, lo largo. */
const TRABAJO = 4096, PASO = 32, LUGARES = 64;
const costos = new Int32Array(LUGARES), viene = new Int8Array(LUGARES), fila = new Int16Array(LUGARES * LUGARES);
/**
 * El camino más fácil desde Jerusalén hasta cada lugar: cuánto cuesta y por dónde se viene. Si hay dos iguales, el que tiene más
 * calzadas de `a`. Siempre en los mismos arreglos.
 */
export function rutas(e: Mesa, a: number): { trabajos: (h: number) => number; viene: Int8Array } {
  const M = mapaPara(e.orden.length);
  costos.fill(1 << 28);
  costos[M.centro] = 0;
  let n = 0;
  fila[n++] = M.centro;
  for (let i = 0; i < n; i++) {
    const x = fila[i], va = costos[x] + PASO;
    for (const v of M.vecinos[x]) {
      const k = e.via[v] === a ? va - 1 : e.via[v] >= 0 ? va : va + (e.terreno[v] < 0 ? 2 * TRABAJO : TRABAJO);
      if (k < costos[v]) (costos[v] = k), (viene[v] = x), (fila[n++] = v);
    }
  }
  return { trabajos: faltaPara, viene };
}
const faltaPara = (h: number) => Math.floor(costos[h] / TRABAJO);
/** Ese camino hasta un lugar, de Jerusalén para allá, y los trabajos que faltan para abrirlo entero. */
export function caminoA(e: Mesa, h: number, a: number): { l: number[]; faltan: number } {
  const r = rutas(e, a), c = mapaPara(e.orden.length).centro, l: number[] = [];
  for (let x = h; x !== c; x = r.viene[x]) l.unshift(x);
  return { l, faltan: r.trabajos(h) };
}
/** Lo que gana cada quien cuando `a` abre la última calzada de ese camino, la del pueblo. */
function premios(e: Mesa, l: readonly number[], a: number): number[] {
  const p = e.orden.map(() => 0);
  p[a] = REGLAS.pueblo[0];
  for (const h of l.slice(0, -1)) p[e.via[h]] += REGLAS.pueblo[1];
  return p;
}
/** El bien que más tiene, y el que menos. */
export const masDe = (b: readonly number[]) => (b[0] >= b[1] && b[0] >= b[2] ? 0 : b[1] >= b[2] ? 1 : 2);
const menosDe = (b: readonly number[]) => (b[0] <= b[1] && b[0] <= b[2] ? 0 : b[1] <= b[2] ? 1 : 2);
/** Lo que queda después de pagar, o null si no alcanza. Si falta un bien, 2 del que más haya valen por 1: esos cambios van a `cambios`. */
export function pago(b: readonly number[], c: readonly number[], cambios?: [de: number, a: number][]): Bienes | null {
  const x: Bienes = [b[0] - c[0], b[1] - c[1], b[2] - c[2]];
  for (let i = 0; i < 3; i++)
    while (x[i] < 0) {
      const de = masDe(x);
      if (x[de] < 2) return null;
      x[de] -= 2;
      x[i]++;
      cambios?.push([de, i]);
    }
  return x;
}
/** Ni sobre una fuente ni en un pueblo caído se levantan casas. */
export const seConstruye = (e: Mesa, h: number) => e.terreno[h] !== FUENTE && e.terreno[h] !== PUEBLO;
/** Lo que da una casa o una aldea cuando llueve. */
export function rinde(e: Mesa, h: number): number {
  if (e.casa[h] < 0 || e.terreno[h] >= FUENTE) return 0;
  let k = e.alto[h];
  for (const v of mapaPara(e.orden.length).vecinos[h]) if (e.terreno[v] === FUENTE) k++;
  return k;
}
/** Lo que recogería cada quien: todo si llueve y, si no, la mitad (se pierde primero de lo que más hay). */
export function recoge(e: Mesa, a: number, llueve: boolean): Bienes {
  const g: Bienes = [0, 0, 0];
  e.casa.forEach((d, h) => d === a && e.terreno[h] < FUENTE && (g[e.terreno[h]] += rinde(e, h)));
  if (!llueve) for (let s = Math.floor((g[0] + g[1] + g[2]) / 2); s > 0; s--) g[masDe(g)]--;
  return g;
}
/** Cuánto pesa cada quien en cada región: la casa vale 1 y la aldea 2. */
export function presencia(e: Mesa): number[][] {
  const M = mapaPara(e.orden.length), r = [0, 1, 2, 3, 4].map(() => e.orden.map(() => 0));
  e.casa.forEach((d, h) => d >= 0 && (r[M.region[h]][d] += e.alto[h]));
  return r;
}
/** Los puntos de una región, según lo que pesa cada quien. */
export function repartoRegion(p: readonly number[]): number[] {
  const alto = Math.max(...p), solo = p.filter((v) => v === alto).length === 1, dos = Math.max(0, ...p.filter((v) => v < alto));
  return p.map((v) => (!v ? 0 : v === alto ? REGLAS.region[solo ? 0 : 2] : solo && v === dos ? REGLAS.region[1] : 0));
}
/** Lo que valen sus casas con calzada en la última cosecha, que es fiesta: 1 cada casa y 2 cada aldea; si no llueve, la mitad. */
export function fiestaDe(e: Mesa, a: number, entera = e.llueve): number {
  const k = e.casa.reduce((s, d, h) => s + (d === a && e.via[h] >= 0 ? e.alto[h] : 0), 0);
  return entera ? k : Math.ceil(k / 2);
}
export const puedeAyudar = (e: Mesa, a: number) => (!e.ayudo[a] || !e.llueve) && e.bienes[a][0] + e.bienes[a][1] + e.bienes[a][2] > 0;

// ---------------------------------------------------------------- los encargos: salen tres, a la vista de todos
const cuantas = (e: Mesa, a: number, vale: (h: number) => boolean) => {
  let s = 0;
  for (let h = 0; h < e.casa.length; h++) if (e.casa[h] === a && vale(h)) s++;
  return s;
};
const porRegion = (e: Mesa, a: number) => {
  const M = mapaPara(e.orden.length), c = [0, 0, 0, 0, 0];
  for (let h = 0; h < e.casa.length; h++) if (e.casa[h] === a) c[M.region[h]]++;
  return c;
};
export type Encargo = { texto: string; ref: string; meta: number; lleva: (e: Mesa, a: number) => number };
export const ENCARGOS: Record<string, Encargo> = {
  monte: { texto: "Tres casas en el monte", ref: "Hageo 1:8", meta: 3, lleva: (e, a) => cuantas(e, a, (h) => e.terreno[h] === 0) },
  campo: { texto: "Tres casas en el campo", ref: "Amós 9:14", meta: 3, lleva: (e, a) => cuantas(e, a, (h) => e.terreno[h] === 2) },
  explora: { texto: "Ocho lugares explorados", ref: "Nehemías 2:15", meta: 8, lleva: (e, a) => e.exploro[a] },
  calzadas: { texto: "Siete calzadas abiertas", ref: "Isaías 62:10", meta: 7, lleva: (e, a) => e.via.reduce((s, v) => s + +(v === a), 0) },
  vecinos: { texto: "Dos casas en calzadas de otros", ref: "Zacarías 3:10", meta: 2, lleva: (e, a) => cuantas(e, a, (h) => e.via[h] >= 0 && e.via[h] !== a) },
  region: { texto: "Tres casas en una misma región", ref: "Nehemías 11:30", meta: 3, lleva: (e, a) => Math.max(...porRegion(e, a)) },
  aldeas: { texto: "Tres aldeas", ref: "Esdras 6:14", meta: 3, lleva: (e, a) => cuantas(e, a, (h) => e.alto[h] === 2) },
  desierto: { texto: "Una casa en el desierto", ref: "Isaías 51:3", meta: 1, lleva: (e, a) => cuantas(e, a, (h) => e.terreno[h] === DESIERTO) },
  jerusalen: { texto: "Dos aldeas junto a Jerusalén", ref: "Nehemías 11:1", meta: 2, lleva: (e, a) => cuantas(e, a, (h) => e.alto[h] === 2 && mapaPara(e.orden.length).junto[h]) },
  unidas: { texto: "Cinco casas con calzada", ref: "Zacarías 8:4", meta: 5, lleva: (e, a) => cuantas(e, a, (h) => e.via[h] >= 0) },
  fuente: { texto: "Dos casas junto a una fuente", ref: "Zacarías 8:12", meta: 2, lleva: (e, a) => cuantas(e, a, (h) => mapaPara(e.orden.length).vecinos[h].some((v) => e.terreno[v] === FUENTE)) },
  regiones: { texto: "Casas en cuatro regiones", ref: "Esdras 2:70", meta: 4, lleva: (e, a) => porRegion(e, a).filter((x) => x > 0).length },
};

// ---------------------------------------------------------------- las jugadas
/** Todo lo que puede hacer quien juega. */
export function jugadasDe(e: Mesa): string[] {
  const l: string[] = [], a = quienJuega(e), b = e.bienes[a], M = mapaPara(e.orden.length);
  if (e.trabajos > 0) {
    const casa = !!pago(b, REGLAS.casa), aldea = !!pago(b, REGLAS.aldea);
    for (let h = 0; h < M.n; h++) {
      if (h === M.centro) continue;
      if (aldea && e.casa[h] === a && e.alto[h] === 1) l.push("a" + h);
      if (!llega(e, h)) continue;
      if (e.terreno[h] < 0) {
        l.push("x" + h);
        continue;
      }
      if (e.via[h] < 0) l.push("c" + h);
      if (casa && e.casa[h] < 0 && seConstruye(e, h)) l.push("k" + h);
    }
  }
  if (puedeAyudar(e, a)) for (let i = 0; i < 3; i++) if (b[i]) l.push("o" + i);
  l.push("f");
  return l;
}
/** El terreno que sale de la bolsa. */
export function saca(bolsa: readonly number[], azar: Azar): number {
  let r = Math.floor(azar() * bolsa.reduce((s, x) => s + x, 0));
  for (let i = 0; i < 4; i++) if ((r -= bolsa[i]) < 0) return i;
  return DESIERTO;
}
const con = <T>(l: readonly T[], i: number, v: T): T[] => {
  const x = l.slice();
  x[i] = v;
  return x;
};
const suma = (e: Mesa, a: number, de: number, v: number) => void (v && (e.cuenta = con(e.cuenta, a, con(e.cuenta[a], de, e.cuenta[a][de] + v))));
const da = (e: Mesa, a: number, i: number) => void (e.bienes = con(e.bienes, a, con(e.bienes[a], i, e.bienes[a][i] + 1)));
const callado: Anota = () => {};
/** ¿Es el lugar del pueblo de su región? Está a la vista aunque siga cubierto, y queda unido con Jerusalén cuando tiene calzada. */
export const esPueblo = (e: Mesa, h: number) => mapaPara(e.orden.length).pueblos.includes(h);

/**
 * Hace una jugada que vale y devuelve otra mesa, que comparte con la de antes lo que no cambió (así la computadora imagina miles sin
 * trabarse). `k` es el terreno que salió, si explora; en un pueblo caído no sale ninguno: ya se sabía qué había.
 */
export function mueve<T extends Mesa>(e0: T, j: string, k: number, anota: Anota = callado): T {
  const e = { ...e0 }, a = quienJuega(e), h = +j.slice(1);
  switch (j[0]) {
    case "x": {
      if (esPueblo(e, h)) k = PUEBLO;
      else e.bolsa = con(e.bolsa, k, e.bolsa[k] - 1);
      e.terreno = con(e.terreno, h, k);
      e.exploro = con(e.exploro, a, e.exploro[a] + 1);
      // la fuente da del bien que menos tiene; el pueblo caído, una piedra
      const b = k < FUENTE ? k : k === FUENTE ? menosDe(e.bienes[a]) : k === PUEBLO ? PIEDRA : null;
      if (b !== null) da(e, a, b);
      if (k === FUENTE || k === DESIERTO) suma(e, a, EXPLORAR, REGLAS.deHallazgo);
      anota({ t: "explora", a, h, k, b }, MS_C.explora);
      break;
    }
    case "c":
      e.via = con(e.via, h, a);
      suma(e, a, VIAS, REGLAS.deCalzada);
      anota({ t: "calzada", a, h }, MS_C.calzada);
      if (esPueblo(e, h)) {
        const { l } = caminoA(e, h, a), p = premios(e, l, a);
        p.forEach((v, q) => suma(e, q, PUEBLOS, v));
        anota({ t: "pueblo", a, h, r: mapaPara(e.orden.length).region[h], l, p }, MS_C.pueblo);
      }
      break;
    case "k": {
      e.bienes = con(e.bienes, a, pago(e.bienes[a], REGLAS.casa)!);
      e.casa = con(e.casa, h, a);
      e.alto = con(e.alto, h, 1);
      suma(e, a, CASAS, REGLAS.deCasa + (e.terreno[h] === DESIERTO ? REGLAS.deDesierto : 0));
      // quien abrió la calzada recibe un bien, del que menos tiene
      const q = e.via[h] >= 0 && e.via[h] !== a ? e.via[h] : null, b = q === null ? null : menosDe(e.bienes[q]);
      if (q !== null && b !== null) da(e, q, b);
      anota({ t: "casa", a, h, q, b }, MS_C.casa);
      break;
    }
    case "a":
      e.bienes = con(e.bienes, a, pago(e.bienes[a], REGLAS.aldea)!);
      e.alto = con(e.alto, h, 2);
      suma(e, a, ALDEAS, REGLAS.deAldea);
      anota({ t: "aldea", a, h }, MS_C.aldea);
      break;
    case "o": {
      const p = e.ayudo[a] ? 0 : REGLAS.deAyuda;
      e.bienes = con(e.bienes, a, con(e.bienes[a], h, e.bienes[a][h] - 1));
      e.obra++;
      suma(e, a, OBRA, p);
      if (p) {
        e.ayudo = con(e.ayudo, a, true);
        e.veces = con(e.veces, a, e.veces[a] + 1);
      }
      anota({ t: "ayuda", a, b: h, p }, MS_C.ayuda);
      if (!e.llueve && e.obra >= cupo(e)) completa(e, a, anota);
    }
  }
  if (j !== "f") {
    e.encargos.forEach((id, i) => {
      const x = ENCARGOS[id];
      if (e.cumplidos[i].includes(a) || x.lleva(e, a) < x.meta) return;
      const p = REGLAS.encargo[e.cumplidos[i].length ? 1 : 0];
      suma(e, a, ENCARGO, p);
      e.cumplidos = con(e.cumplidos, i, [...e.cumplidos[i], a]);
      anota({ t: "encargo", a, i, p }, MS_C.encargo);
    });
    if (j[0] !== "o") e.trabajos--;
    if (e.trabajos > 0 || puedeAyudar(e, a)) return e;
  }
  e.trabajos = REGLAS.trabajos;
  if (++e.van === e.orden.length) cierraCosecha(e, anota);
  if (!e.fin) anota({ t: "turno", a: quienJuega(e), c: e.cosecha }, MS_C.turno);
  return e;
}
/** Una etapa de la casa de Dios: llueve, y lo que llevaron de más queda para la que sigue. */
function completa(e: Mesa, a: number | null, anota: Anota) {
  anota({ t: "etapa", a, k: etapaDe(e)! }, MS_C.etapa);
  e.obra -= cupo(e);
  e.etapa++;
  e.llueve = true;
}
/** Todos jugaron: se recoge y empieza la cosecha que sigue, o termina la partida. */
function cierraCosecha(e: Mesa, anota: Anota) {
  const todos = e.orden.map((_, a) => a);
  if (e.cosecha === e.cosechas) return cuentaFinal(e, anota);
  const g = todos.map((a) => recoge(e, a, e.llueve));
  e.bienes = e.bienes.map((b, a) => b.map((v, i) => v + g[a][i]));
  anota({ t: "cosecha", c: e.cosecha, llueve: e.llueve, g }, MS_C.cosecha);
  e.cosecha++;
  e.van = 0;
  e.llueve = false;
  e.ayudo = todos.map(() => false);
  // quien empezó pasa a ser el último
  e.orden = [...e.orden.slice(1), e.orden[0]];
}
function cuentaFinal(e: Mesa, anota: Anota) {
  e.fin = true;
  const g = e.bienes.map((b) => b[0] + b[1] + b[2]);
  if (etapaDe(e) !== null && g.some((v) => v)) {
    e.obra += g.reduce((s, v) => s + v, 0);
    e.bienes = e.bienes.map(() => [0, 0, 0]);
    anota({ t: "sobra", g }, MS_C.sobra);
    while (etapaDe(e) !== null && e.obra >= cupo(e)) completa(e, null, anota);
  }
  const p = e.orden.map((_, a) => fiestaDe(e, a));
  p.forEach((v, a) => suma(e, a, FIESTA, v));
  anota({ t: "fiesta", entera: e.llueve, p }, MS_C.fiesta);
  presencia(e).forEach((c, r) => {
    const p = repartoRegion(c);
    if (!p.some((v) => v > 0)) return;
    p.forEach((v, a) => suma(e, a, REGION, v));
    anota({ t: "region", r, p }, MS_C.region);
  });
  anota({ t: "fin", a: ganadoresDe(e) }, MS_C.fin);
}
/** Quién gana: más puntos y, si empatan, quien ayudó en más cosechas; si siguen iguales, ganan juntos. */
export function ganadoresDe(e: Mesa): number[] {
  const mejores = (l: number[], f: (a: number) => number) => l.filter((a) => f(a) === Math.max(...l.map(f)));
  return mejores(mejores(e.orden.map((_, a) => a), (a) => puntosDe(e, a)), (a) => e.veces[a]);
}

// ---------------------------------------------------------------- lo que se dice antes de confirmar
const cuestaDe = (j: string) => (j[0] === "k" ? REGLAS.casa : j[0] === "a" ? REGLAS.aldea : null);
/** «Te falta 1 piedra», contando lo que se puede cambiar; null si alcanza. */
export function loQueFalta(b: readonly number[], c: readonly number[]): string | null {
  if (pago(b, c)) return null;
  const l = c.flatMap((v, i) => (v > b[i] ? [cuanto(v - b[i], i)] : [])), n = c.reduce((s, v, i) => s + Math.max(0, v - b[i]), 0);
  return n === 1 ? `Te falta ${l[0]}` : `Te faltan ${l.join(" y ")}`;
}
export type Previa = {
  /** Lo que sale de tus bienes, ya con los cambios, y esos cambios en palabras: «Cambias 2 maderas por 1 trigo». */
  paga: Bienes;
  cambios: string[];
  /** Los puntos que da en el momento, sin contar encargos. */
  puntos: number;
  /** Los encargos que se cumplen con esto. */
  encargos: number[];
  /** A quién le llega un bien, por usar su calzada. */
  vecino: number | null;
  /** Lo que gana cada quien por el pueblo que se une. */
  une: number[] | null;
};
/** Qué pasa si hace esa jugada, para mostrarlo antes de confirmar (al explorar no se sabe qué hay debajo). */
export function previa(e: Mesa, j: string): Previa {
  const a = quienJuega(e), c = cuestaDe(j), h = +j.slice(1), b = e.bienes[a], cambios: [number, number][] = [];
  const queda = c ? pago(b, c, cambios) : j[0] === "o" ? con(b, h, b[h] - 1) : b;
  const f = j[0] === "x" ? null : mueve({ ...e, trabajos: e.trabajos + 1 }, j, 0);
  return {
    paga: [0, 1, 2].map((i) => b[i] - (queda ?? b)[i]) as Bienes,
    cambios: cambios.map(([de, i]) => `Cambias ${cuanto(2, de)} por ${cuanto(1, i)}`),
    puntos: f ? [VIAS, PUEBLOS, CASAS, ALDEAS, OBRA].reduce((s, k) => s + f.cuenta[a][k] - e.cuenta[a][k], 0) : 0,
    encargos: f ? f.cumplidos.flatMap((l, i) => (l.length > e.cumplidos[i].length ? [i] : [])) : [],
    vecino: j[0] === "k" && e.via[h] >= 0 && e.via[h] !== a ? e.via[h] : null,
    une: f && j[0] === "c" && esPueblo(e, h) ? f.cuenta.map((x, q) => x[PUEBLOS] - e.cuenta[q][PUEBLOS]) : null,
  };
}
const esJugada = (j: unknown): j is string => typeof j === "string" && /^([xcka]\d{1,2}|o[012]|f)$/.test(j);
function porQueNo(e: EstadoCalzadas, a: number, j: string): string | null {
  if (e.fin) return "La partida terminó.";
  if (a !== quienJuega(e)) return "Todavía no es tu turno.";
  if (!esJugada(j)) return "Esa jugada no se puede.";
  if (jugadasDe(e).includes(j)) return null;
  const h = +j.slice(1), c = cuestaDe(j), falta = c && loQueFalta(e.bienes[a], c);
  if (j[0] === "o") return e.bienes[a][h] ? "Ya ayudaste, y la etapa ya está completa." : "De ese bien no tienes.";
  if (!e.trabajos) return "Ya hiciste tus cuatro trabajos.";
  if (h === mapaPara(e.orden.length).centro) return "Ahí está Jerusalén: a la casa de Dios se le ayuda con un bien.";
  if (e.terreno[h] === undefined) return "Esa jugada no se puede.";
  if (j[0] === "a") return e.casa[h] !== a ? "Ahí no tienes casa." : e.alto[h] === 2 ? "Ya es una aldea." : falta;
  if (!llega(e, h)) return "Hasta ahí no llega ninguna calzada.";
  if (j[0] === "x") return "Ese lugar ya está explorado.";
  if (e.terreno[h] < 0) return "Primero hay que explorar ese lugar.";
  if (j[0] === "c") return "Ahí ya hay una calzada.";
  return e.casa[h] >= 0 ? "Ahí ya hay una casa." : e.terreno[h] === FUENTE ? "Sobre una fuente no se levantan casas." : e.terreno[h] === PUEBLO ? "En un pueblo caído no se levantan casas: ábrele calzada." : falta;
}

const VERSO: Verso = { text: "Y los tuyos edificarán las ruinas antiguas; los cimientos de generación y generación levantarás, y serás llamado reparador de portillos, restaurador de calzadas para habitar.", ref: "Isaías 58:12" };

export const CALZADAS: JuegoDeMesa<EstadoCalzadas, string, VistaCalzadas> = {
  id: "calzadas",
  nombre: "Restaurador de calzadas",
  icono: "🧱",
  corto: "Explora Judá, abre calzadas, levanta pueblos y reedifica con todos la casa de Dios.",
  como: [
    "Vuelves de Babilonia y todo está en ruinas. En tu turno haces cuatro trabajos: explorar, abrir una calzada, levantar una casa o hacerla aldea.",
    "Se trabaja junto a Jerusalén o junto a una calzada, sea de quien sea. Al explorar, el monte da madera, las ruinas dan piedra y el campo da trigo.",
    "Cada región tiene un pueblo caído. Quien abre su calzada lo une con Jerusalén y gana 5 puntos; cada una de las otras calzadas del camino da 2 a quien la abrió.",
    "La casa cuesta 1 madera y 1 piedra; la aldea, 1 piedra y 2 trigos. Si te falta un bien, 2 del que más tienes valen por 1.",
    "Antes de terminar puedes ayudar en la casa de Dios con 1 bien. Si entre todos completan la etapa, llueve y todos cosechan; si no, se recoge la mitad.",
    "Cumple los encargos antes que los demás. La última cosecha es fiesta: en vez de bienes, dan puntos tus casas con calzada. Después cuentan las regiones donde más casas tienes, y gana quien suma más puntos.",
  ],
  verso: VERSO,
  min: 2,
  max: 4,
  modo: "turnos",
  relojMs: 90_000,
  // son varias jugadas por turno: piensa poco en cada una
  pensarMs: { facil: [80, 200], normal: [80, 200], dificil: [80, 200] },
  ancha: true,
  opciones: [{ id: "cosechas", nombre: "La partida dura", valores: [{ id: "5", nombre: "Cinco cosechas" }, { id: "3", nombre: "Tres cosechas (corta)" }], inicial: "5" }],
  estadoInicial(asientos, azar, opciones) {
    const n = asientos.length, M = mapaPara(n), cosechas = opciones?.cosechas === "3" ? 3 : 5, ceros = () => asientos.map(() => 0), por = (x: number) => new Array<number>(M.n).fill(x);
    const ids = Object.keys(ENCARGOS);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    const primero = Math.floor(azar() * n), terreno = por(-1);
    terreno[M.centro] = JERUSALEN;
    if (M.ruinas !== null) terreno[M.ruinas] = RUINAS;
    return {
      cosecha: 1, cosechas, orden: asientos.map((_, i) => (primero + i) % n), van: 0, trabajos: REGLAS.trabajos,
      terreno, casa: por(-1), alto: por(0), via: por(-1), bolsa: bolsaPara(n), bienes: asientos.map((_, a) => [...REGLAS.inicio[cosechas][n][(a - primero + n) % n]]), cuenta: asientos.map(() => CUENTA.map(() => 0)), exploro: ceros(),
      etapa: 0, obra: 0, llueve: false, ayudo: asientos.map(() => false), veces: ceros(), encargos: ids.slice(0, 3), cumplidos: [[], [], []], fin: false,
      asientos: asientos.map((x) => ({ ...x })), ev: 1, eventos: [{ t: "turno", a: primero, c: 1, n: 1 }], animaMs: MS_C.turno,
    };
  },
  turnoDe: (e) => (e.fin ? null : quienJuega(e)),
  jugadasValidas: (e, a) => (e.fin || a !== quienJuega(e) ? [] : jugadasDe(e)),
  aplicar(e0, a, j, azar) {
    if (porQueNo(e0, a, j)) return e0;
    const e = { ...e0, eventos: [...e0.eventos], animaMs: 0 };
    let ev = e.ev, ms = 0;
    const f = mueve(e, j, j[0] === "x" && !esPueblo(e, +j.slice(1)) ? saca(e.bolsa, azar) : 0, (x, dura) => {
      e.eventos.push({ ...x, n: ++ev });
      ms += dura;
    });
    return { ...f, ev, eventos: e.eventos.slice(-EVENTOS), animaMs: ms };
  },
  porQueNo: (e, a, j) => porQueNo(e, a, j),
  terminado(e): ResultadoMesa | null {
    if (!e.fin) return null;
    const g = ganadoresDe(e), puntos = e.asientos.map((_, a) => puntosDe(e, a)), nombres = g.map((a) => e.asientos[a].nombre);
    // si otro llegó a los mismos puntos, la fila de quien ganó dice por qué
    const porque = puntos.filter((p) => p === puntos[g[0]]).length > g.length;
    return { ganadores: g, puntos, detalle: puntos.map((p, a) => (porque && g.includes(a) ? `${p} puntos · con ayuda en más cosechas` : `${p} puntos`)), titulo: g.length === 1 ? `¡Ganó ${nombres[0]}!` : `¡Empate! ${nombres.join(" y ")}.` };
  },
  vistaPara: ({ asientos: _a, animaMs: _m, ...v }) => v,
  jugadaDeBot: (e, _a, nivel, azar) => mejorJugada(e, nivel, azar),
  // al que se le acaba el reloj se le termina el turno entero, no un trabajo a la vez
  jugadaPorTiempo: () => "f",
  cambiarAsiento: (e, a, nuevo) => ({ ...e, asientos: e.asientos.map((x, i) => (i === a ? { ...nuevo } : x)) }),
  esperaMs: (e) => e.animaMs,
};
