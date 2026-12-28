/**
 * Mosaicos: los números de cada fila y de cada columna dicen cuántos cuadritos seguidos se llenan. Con ellos se descubre un dibujo
 * de la Biblia, y al terminar toma su color. Los dibujos están en `cuadros.ts`; la mitad de las veces salen vueltos, como en un espejo.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente } from "./base";
import { cuadrosDe, type Cuadro } from "./cuadros";

export type EstadoMosaico = EstadoMente & {
  cuadro: string;
  w: number;
  h: number;
  /** El color de cada cuadrito («» en los huecos). */
  color: string[];
  /** 1: lleno; −1: la equis de quien lo llenó sin que fuera; 0: nada. */
  puestas: number[];
  /** Los que dio una pista. */
  dadas: number[];
  fallas: number;
  suyas: number;
  hilo: number;
  mejorHilo: number;
  nivel: NivelBot;
};
export type JugadaMosaico = { c: number } | { p: 1 };
export const SEGUNDOS_MOSAICO: Record<NivelBot, number> = { facil: 90, normal: 240, dificil: 480 };

/** Las cuentas de una línea: cuántos seguidos, y cuántos después. */
export function cuentas(l: readonly boolean[]): number[] {
  const r: number[] = [];
  let c = 0;
  for (const x of [...l, false]) if (x) c++; else if (c) r.push(c), (c = 0);
  return r;
}
/** Lo que se puede asegurar de una línea con sus cuentas y lo que ya se sabe (null: todavía no). */
export function deLinea(p: readonly number[], sabe: readonly (boolean | null)[]): (boolean | null)[] {
  const n = sabe.length, memo = new Map<number, boolean>(), si = new Set<number>(), no = new Set<number>(), vistas = new Set<number>();
  // si con el grupo `j` cabe algo desde la casilla `i`
  const entra = (i: number, j: number) => { const f = i + p[j]; if (f > n || sabe[f] === true) return false; for (let k = i; k < f; k++) if (sabe[k] === false) return false; return true; };
  const cabe = (i: number, j: number): boolean => {
    if (i >= n) return j === p.length;
    const k = i * 32 + j;
    let r = memo.get(k);
    if (r === undefined) memo.set(k, (r = (sabe[i] !== true && cabe(i + 1, j)) || (j < p.length && entra(i, j) && cabe(i + p[j] + 1, j + 1))));
    return r;
  };
  const anda = (i: number, j: number) => {
    if (i >= n || vistas.has(i * 32 + j)) return;
    vistas.add(i * 32 + j);
    if (sabe[i] !== true && cabe(i + 1, j)) no.add(i), anda(i + 1, j);
    if (j < p.length && entra(i, j) && cabe(i + p[j] + 1, j + 1)) {
      const f = i + p[j];
      for (let k = i; k < f; k++) si.add(k);
      if (f < n) no.add(f);
      anda(f + 1, j + 1);
    }
  };
  if (cabe(0, 0)) anda(0, 0);
  return sabe.map((x, i) => x ?? (si.has(i) !== no.has(i) ? si.has(i) : null));
}
export type Linea = { c: number[]; p: number[]; /** Fila o columna, y cuál. */ v: 0 | 1; n: number };
export function lineasDe(e: Pick<EstadoMosaico, "w" | "h" | "color">): Linea[] {
  const linea = (v: 0 | 1, n: number, c: number[]): Linea => ({ v, n, c, p: cuentas(c.map((i) => !!e.color[i])) });
  return [...Array.from({ length: e.h }, (_, y) => linea(0, y, Array.from({ length: e.w }, (_, x) => y * e.w + x))), ...Array.from({ length: e.w }, (_, x) => linea(1, x, Array.from({ length: e.h }, (_, y) => y * e.w + x)))];
}
/** Sigue pensando línea por línea desde lo que se sabe. Con `una`, se detiene en el primer cuadrito lleno que descubre. */
export function piensa(e: Pick<EstadoMosaico, "w" | "h" | "color">, sabe: (boolean | null)[], una = false): { sabe: (boolean | null)[]; c?: number; linea?: Linea } {
  const g = [...sabe], ls = lineasDe(e);
  for (let sigue = true; sigue; ) {
    sigue = false;
    for (const l of ls) {
      const r = deLinea(l.p, l.c.map((i) => g[i]));
      for (const [k, i] of l.c.entries()) {
        if (r[k] === g[i]) continue;
        if (una && r[k]) return { sabe: g, c: i, linea: l };
        g[i] = r[k];
        sigue = true;
      }
    }
  }
  return { sabe: g };
}
/** El cuadrito que sigue si uno se detiene a pensar, y la línea donde se ve. */
export const sigueEn = (e: EstadoMosaico) => piensa(e, e.puestas.map((x) => (x ? x > 0 : null)), true);

/** El dibujo que toca, derecho o vuelto. */
export function colorea(q: Cuadro, vuelto: boolean): Pick<EstadoMosaico, "w" | "h" | "color"> {
  return { w: q.f[0].length, h: q.f.length, color: q.f.flatMap((r) => (vuelto ? [...r].reverse() : [...r]).map((x) => (x === "." ? "" : x))) };
}
const llenos = (e: EstadoMosaico) => e.color.filter(Boolean).length;
function llena(e: EstadoMosaico, c: number, t: number) {
  e.puestas[c] = 1;
  if (e.color.some((x, i) => x && e.puestas[i] !== 1)) return;
  e.fin = 1;
  e.puntos += porSuParte(Math.round(Math.max(0, 100 - 20 * e.fallas) * POR_NIVEL[e.nivel]) + porRapido(t, SEGUNDOS_MOSAICO[e.nivel]), e.pistas, llenos(e));
}
export const MOSAICO = registraMente<EstadoMosaico, JugadaMosaico>({
  id: "mosaico",
  empezar(o, azar) {
    const van = cuadrosDe(o.nivel), al = Math.floor(azar() * van.length), vuelto = azar() < 0.5, q = van.find((x) => x.id === o.opciones.cuadro) ?? van[al], x = colorea(q, vuelto);
    return { ...NADA_HECHO, cuadro: q.id, ...x, puestas: x.color.map(() => 0), dadas: [], fallas: 0, suyas: 0, hilo: 0, mejorHilo: 0, nivel: o.nivel };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    if ("p" in j) {
      const c = j.p === 1 ? sigueEn(e).c : undefined;
      if (c === undefined) return false;
      e.pistas++;
      e.hilo = 0;
      e.dadas.push(c);
      llena(e, c, t);
      return true;
    }
    if (!Number.isInteger(j.c) || e.puestas[j.c] !== 0) return false;
    if (!e.color[j.c]) {
      e.puestas[j.c] = -1;
      e.fallas++;
      e.hilo = 0;
      e.puntos = Math.max(0, e.puntos - 5);
      return true;
    }
    e.suyas++;
    e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
    e.puntos += Math.round(2 * POR_NIVEL[e.nivel]);
    llena(e, j.c, t);
    return true;
  },
  hechos(e) {
    return { cuadritos: e.suyas, hilo: e.mejorHilo, sinError: sinErrores(e, e.fallas, llenos(e)), grandes: e.nivel === "dificil" ? sinErrores(e, 0, llenos(e)) : 0 };
  },
});
