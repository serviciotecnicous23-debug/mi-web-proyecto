/**
 * Los asientos del banquete (Mateo 8:11): «vendrán muchos del oriente y del occidente, y se sentarán con Abraham e Isaac y Jacob».
 * Una mesa larga, los invitados y unas cuantas pistas: hay una sola manera de sentarlos a todos. Son tres mesas.
 * Cada mesa se arma sentándolos primero y diciendo después cosas ciertas, hasta que solo quede esa manera; las que sobran se quitan.
 */
import type { Azar, NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente } from "./base";

/** Los invitados: su nombre está en NARRADORES (mesa/caminos.ts), y su cara, en `arte-juegos/v1/retratos/cara`. */
export const INVITADOS = [
  "aaron", "abraham", "ana", "bernabe", "booz", "caleb", "daniel", "david", "debora", "elias", "elisabet", "eliseo", "esdras", "ester", "gedeon", "isaac", "isaias", "jacob", "jeremias", "jonas", "jonatan", "jose",
  "josue", "lazaro", "lidia", "lucas", "marta", "miriam", "moises", "natan", "nehemias", "noe", "noemi", "pablo", "pedro", "priscila", "rahab", "raquel", "ruben", "rut", "salomon", "samuel", "sara",
];
/** Se lee de izquierda a derecha, como se ve la mesa. `n`: cuántos hay entre los dos. */
export type ClaseDePista = "al-lado" | "no-al-lado" | "mas-izquierda" | "justo-izquierda" | "en-punta" | "no-en-punta" | "con-entre" | "en-medio";
export type PistaDeMesa = { c: ClaseDePista; a: number; b?: number; n?: number };
export type Mesa = {
  gente: string[];
  pistas: PistaDeMesa[];
  /** Quién va en cada asiento (su lugar en `gente`). */
  sol: number[];
  /** Los asientos que ya dio una pista. */
  dados: boolean[];
  fallas: number;
  probadas: string[];
  hecha: boolean;
};
export type EstadoAsientos = EstadoMente & { mesas: Mesa[]; k: number; nivel: NivelBot; fallas: number };
export type JugadaAsientos = { o: number[] } | { p: 1 };

export const MESAS_POR_NIVEL: Record<NivelBot, { gente: number[]; segundos: number }> = { facil: { gente: [4, 5, 5], segundos: 150 }, normal: { gente: [5, 6, 6], segundos: 360 }, dificil: { gente: [6, 7, 7], segundos: 720 } };
/** Las clases de pista de cada nivel, y cuántas de cada una se pueden dar en una mesa. */
const CLASES: Record<NivelBot, Partial<Record<ClaseDePista, number>>> = {
  facil: { "al-lado": 2, "mas-izquierda": 2, "justo-izquierda": 2, "en-punta": 1, "en-medio": 1 },
  normal: { "al-lado": 2, "no-al-lado": 2, "mas-izquierda": 2, "justo-izquierda": 1, "no-en-punta": 1, "con-entre": 2, "en-punta": 1 },
  dificil: { "al-lado": 1, "no-al-lado": 3, "mas-izquierda": 3, "no-en-punta": 2, "con-entre": 2 },
};
/** ¿Es cierta, si cada uno está en el asiento `en[quién]`? */
function vale(en: readonly number[], p: PistaDeMesa): boolean {
  const n = en.length, a = en[p.a], b = p.b === undefined ? 0 : en[p.b];
  switch (p.c) {
    case "al-lado": return Math.abs(a - b) === 1;
    case "no-al-lado": return Math.abs(a - b) > 1;
    case "mas-izquierda": return a < b;
    case "justo-izquierda": return a + 1 === b;
    case "en-punta": return a === 0 || a === n - 1;
    case "no-en-punta": return a > 0 && a < n - 1;
    case "con-entre": return Math.abs(a - b) === p.n! + 1;
    case "en-medio": return a * 2 === n - 1;
  }
}
/** Lo mismo con la mesa como se ve: `o[asiento]` es quién está (−1: vacío). Null si falta sentar a alguno de los dos. */
export function cumple(o: readonly number[], p: PistaDeMesa): boolean | null {
  const en = o.map((_, i) => o.indexOf(i));
  return en[p.a] < 0 || (p.b !== undefined && en[p.b] < 0) ? null : vale(en, p);
}
const ORDENES: Record<number, number[][]> = {};
/** Todas las maneras de sentar a `n`: el asiento de cada uno. */
const ordenes = (n: number): number[][] => (ORDENES[n] ??= n === 1 ? [[0]] : ordenes(n - 1).flatMap((o) => Array.from({ length: n }, (_, i) => [...o.slice(0, i), n - 1, ...o.slice(i)])));
/** De cuántas maneras se pueden sentar con estas pistas. */
export const maneras = (n: number, pistas: PistaDeMesa[]) => ordenes(n).filter((en) => pistas.every((p) => vale(en, p))).length;

function ciertas(sol: number[], nivel: NivelBot): PistaDeMesa[] {
  const x: PistaDeMesa[] = [], n = sol.length;
  for (let a = 0; a < n; a++) {
    x.push({ c: "en-punta", a }, { c: "no-en-punta", a }, { c: "en-medio", a });
    for (let b = 0; b < n; b++) {
      if (a === b) continue;
      x.push({ c: "mas-izquierda", a, b }, { c: "justo-izquierda", a, b });
      if (a < b) x.push({ c: "al-lado", a, b }, { c: "no-al-lado", a, b }, ...[1, 2, 3].map((k): PistaDeMesa => ({ c: "con-entre", a, b, n: k })));
    }
  }
  return x.filter((p) => CLASES[nivel][p.c] && vale(sol, p));
}
function armaMesa(azar: Azar, gente: string[], nivel: NivelBot): Mesa {
  const n = gente.length;
  for (;;) {
    const en = baraja(azar, gente.map((_, i) => i)), van: PistaDeMesa[] = [], tope = { ...CLASES[nivel] };
    let quedan = ordenes(n);
    for (const p of baraja(azar, ciertas(en, nivel))) {
      if (quedan.length === 1) break;
      if (!tope[p.c] || van.some((q) => q.a === p.a && q.b === p.b)) continue;
      const y = quedan.filter((x) => vale(x, p));
      if (y.length === quedan.length) continue;
      tope[p.c]!--;
      van.push(p);
      quedan = y;
    }
    if (quedan.length > 1) continue;
    // fuera las que no hacen falta
    for (const p of [...van]) {
      if (maneras(n, van.filter((q) => q !== p)) === 1) van.splice(van.indexOf(p), 1);
    }
    if (van.length >= n - 2 && van.length <= Math.max(5, n)) return { gente, pistas: van, sol: en.map((_, s) => en.indexOf(s)), dados: en.map(() => false), fallas: 0, probadas: [], hecha: false };
  }
}
const dadosEn = (m: Mesa) => m.dados.filter(Boolean).length;
const cuantos = (e: EstadoAsientos) => e.mesas.reduce((a, m) => a + m.gente.length, 0);
function sentados(e: EstadoAsientos, t: number) {
  const m = e.mesas[e.k], v = POR_NIVEL[e.nivel];
  m.hecha = true;
  if (!m.dados.every(Boolean)) e.puntos += Math.max(10, Math.round((70 - 12 * m.fallas - 15 * dadosEn(m)) * v));
  if (++e.k < e.mesas.length) return;
  e.fin = 1;
  e.puntos += porSuParte(porRapido(t, MESAS_POR_NIVEL[e.nivel].segundos), e.pistas, cuantos(e));
}
export const ASIENTOS = registraMente<EstadoAsientos, JugadaAsientos>({
  id: "asientos",
  empezar(o, azar) {
    const { gente } = MESAS_POR_NIVEL[o.nivel], van = baraja(azar, INVITADOS);
    return { ...NADA_HECHO, mesas: gente.map((n) => armaMesa(azar, van.splice(0, n), o.nivel)), k: 0, nivel: o.nivel, fallas: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const m = e.mesas[e.k];
    if ("p" in j) {
      // sienta a uno en su lugar: primero el que sale en más pistas
      const veces = (i: number) => m.pistas.filter((p) => p.a === i || p.b === i).length;
      const x = m.sol.filter((_, s) => !m.dados[s]).sort((a, b) => veces(b) - veces(a) || a - b)[0];
      if (j.p !== 1 || x === undefined) return false;
      m.dados[m.sol.indexOf(x)] = true;
      e.pistas++;
      if (m.dados.every(Boolean)) sentados(e, t);
      return true;
    }
    if (!Array.isArray(j.o) || j.o.length !== m.sol.length || m.sol.some((x) => !j.o.includes(x)) || m.sol.some((x, s) => m.dados[s] && j.o[s] !== x)) return false;
    const clave = j.o.join();
    if (m.probadas.includes(clave)) return false;
    if (j.o.every((x, s) => x === m.sol[s])) {
      sentados(e, t);
      return true;
    }
    m.probadas.push(clave);
    m.fallas++;
    e.fallas++;
    return true;
  },
  hechos(e) {
    const ya = e.mesas.filter((m) => m.hecha);
    return { sentados: ya.reduce((a, m) => a + m.gente.length - dadosEn(m), 0), primera: ya.filter((m) => !m.fallas && dadosEn(m) * 2 <= m.gente.length).length, sinError: sinErrores(e, e.fallas, cuantos(e)) };
  },
});
