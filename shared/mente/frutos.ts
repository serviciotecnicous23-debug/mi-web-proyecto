/**
 * Los nueve frutos (Gálatas 5:22-23): cada fruto una sola vez en cada fila, en cada columna y en cada huerto. En Fácil son seis; en
 * Normal todo sale mirando filas, columnas y huertos; en Difícil hay que pensar un poco más. La solución siempre es una sola.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente } from "./base";

/**
 * Su nombre y un versículo que habla de él: su cita, y su lugar en `versosDe`, que es el mismo en las tres listas (la partida puede
 * ir en una lengua distinta de la de la web).
 */
export const FRUTOS: { id: string; nombre: string; ref: string; v: number }[] = [
  { id: "amor", nombre: "Amor", ref: "1 Juan 4:19", v: 227 },
  { id: "gozo", nombre: "Gozo", ref: "Filipenses 4:4", v: 200 },
  { id: "paz", nombre: "Paz", ref: "Juan 14:27", v: 165 },
  { id: "paciencia", nombre: "Paciencia", ref: "Romanos 12:12", v: 179 },
  { id: "benignidad", nombre: "Benignidad", ref: "Efesios 4:32", v: 194 },
  { id: "bondad", nombre: "Bondad", ref: "Romanos 12:21", v: 180 },
  { id: "fe", nombre: "Fe", ref: "Hebreos 11:1", v: 217 },
  { id: "mansedumbre", nombre: "Mansedumbre", ref: "Mateo 5:5", v: 126 },
  { id: "templanza", nombre: "Templanza", ref: "2 Timoteo 1:7", v: 212 },
];
export const HUERTOS: Record<NivelBot, { n: 6 | 9; w: number; h: number; dadas: number; segundos: number }> = {
  facil: { n: 6, w: 3, h: 2, dadas: 17, segundos: 180 },
  normal: { n: 9, w: 3, h: 3, dadas: 37, segundos: 600 },
  dificil: { n: 9, w: 3, h: 3, dadas: 29, segundos: 960 },
};
export type EstadoFrutos = EstadoMente & {
  n: 6 | 9;
  w: number;
  h: number;
  /** Los frutos que se usan (su lugar en FRUTOS): el 1 del tablero es `cuales[0]`. */
  cuales: number[];
  sol: number[];
  puestas: number[];
  dadas: boolean[];
  /** Los frutos completos, por orden. */
  completos: number[];
  suyas: number;
  /** Los frutos que ya se probaron en cada casilla y no eran: un bit por fruto. */
  probadas: Record<number, number>;
  fallas: number;
  nivel: NivelBot;
  hilo: number;
  mejorHilo: number;
};
export type JugadaFrutos = { c: number; v: number } | { p: number };

/** Las casillas que no pueden repetir fruto con cada una. */
const vecinas = (n: number, w: number, h: number) => Array.from({ length: n * n }, (_, i) => {
  const x = i % n, y = Math.floor(i / n), s: number[] = [];
  for (let j = 0; j < n * n; j++) {
    const a = j % n, b = Math.floor(j / n);
    if (j !== i && (a === x || b === y || (Math.floor(a / w) === Math.floor(x / w) && Math.floor(b / h) === Math.floor(y / h)))) s.push(j);
  }
  return s;
});
const MEMORIA: Record<number, number[][]> = {};
export const vecinasDe = (n: number, w: number, h: number) => (MEMORIA[n] ??= vecinas(n, w, h));
const unidades = (n: number, w: number, h: number) => {
  const u: number[][] = [];
  for (let k = 0; k < n; k++) {
    u.push(Array.from({ length: n }, (_, i) => k * n + i), Array.from({ length: n }, (_, i) => i * n + k));
    const x = (k % (n / w)) * w, y = Math.floor(k / (n / w)) * h;
    u.push(Array.from({ length: n }, (_, i) => (y + Math.floor(i / w)) * n + x + (i % w)));
  }
  return u;
};
const cuantos = (m: number) => { let c = 0; for (; m; m &= m - 1) c++; return c; };
const cual = (m: number) => 31 - Math.clz32(m);

/** Cuántas soluciones tiene (cuenta hasta dos). */
export function soluciones(g: number[], n: number, w: number, h: number): number {
  const ve = vecinasDe(n, w, h), x = [...g], todos = (1 << (n + 1)) - 2;
  const puede = (i: number) => { let m = todos; for (const j of ve[i]) if (x[j]) m &= ~(1 << x[j]); return m; };
  const busca = (): number => {
    let k = -1, m = 0, menos = 99;
    for (let i = 0; i < x.length; i++) {
      if (x[i]) continue;
      const a = puede(i), c = cuantos(a);
      if (!c) return 0;
      if (c < menos) (menos = c), (k = i), (m = a);
      if (c === 1) break;
    }
    if (k < 0) return 1;
    let r = 0;
    for (; m; m &= m - 1) {
      x[k] = cual(m & -m);
      r += busca();
      if (r > 1) break;
    }
    x[k] = 0;
    return r;
  };
  return busca();
}
/** ¿Sale sin suponer nada, solo mirando qué cabe en cada casilla y dónde cabe cada fruto? */
export function saleMirando(g: number[], n: number, w: number, h: number): boolean {
  const ve = vecinasDe(n, w, h), us = unidades(n, w, h), x = [...g], todos = (1 << (n + 1)) - 2;
  const puede = (i: number) => { let m = todos; for (const j of ve[i]) if (x[j]) m &= ~(1 << x[j]); return m; };
  for (let sigue = true; sigue; ) {
    sigue = false;
    for (let i = 0; i < x.length; i++) if (!x[i]) { const m = puede(i); if (cuantos(m) === 1) (x[i] = cual(m)), (sigue = true); }
    for (const u of us) for (let v = 1; v <= n; v++) {
      if (u.some((i) => x[i] === v)) continue;
      const d = u.filter((i) => !x[i] && puede(i) & (1 << v));
      if (d.length === 1) (x[d[0]] = v), (sigue = true);
    }
  }
  return x.every(Boolean);
}
export function armaHuerto(azar: () => number, nivel: NivelBot): { sol: number[]; dadas: boolean[] } {
  const { n, w, h, dadas } = HUERTOS[nivel];
  // un huerto lleno: el patrón de siempre con los frutos, las filas y las columnas barajadas por grupos
  const grupos = (g: number, de: number) => baraja(azar, Array.from({ length: g }, (_, i) => i)).flatMap((k) => baraja(azar, Array.from({ length: de }, (_, i) => k * de + i)));
  const filas = grupos(n / h, h), cols = grupos(n / w, w), nombres = baraja(azar, Array.from({ length: n }, (_, i) => i + 1));
  const sol = Array.from({ length: n * n }, (_, i) => { const f = filas[Math.floor(i / n)], c = cols[i % n]; return nombres[(w * (f % h) + Math.floor(f / h) + c) % n]; });
  const g = [...sol];
  let quedan = n * n;
  // se quitan de a dos, una frente a la otra, mientras se pueda resolver
  for (const i of baraja(azar, Array.from({ length: Math.ceil((n * n) / 2) }, (_, k) => k))) {
    if (quedan <= dadas) break;
    const par = i === n * n - 1 - i ? [i] : [i, n * n - 1 - i];
    par.forEach((k) => (g[k] = 0));
    if (nivel === "dificil" ? soluciones(g, n, w, h) === 1 : saleMirando(g, n, w, h)) quedan -= par.length;
    else par.forEach((k) => (g[k] = sol[k]));
  }
  return { sol, dadas: g.map(Boolean) };
}
export const yaProbado = (e: EstadoFrutos, c: number, v: number) => !!((e.probadas[c] ?? 0) & (1 << v));
function pon(e: EstadoFrutos, c: number, t: number) {
  const v = e.sol[c];
  e.puestas[c] = v;
  if (e.sol.every((x, i) => x !== v || e.puestas[i])) {
    e.completos.push(v);
    e.puntos += porSuParte(30 * POR_NIVEL[e.nivel], e.pistas, e.pistas + e.suyas);
  }
  if (e.puestas.some((x) => !x)) return;
  e.fin = 1;
  e.puntos += porSuParte(Math.max(0, 100 - e.fallas * 25) + porRapido(t, HUERTOS[e.nivel].segundos), e.pistas, e.pistas + e.suyas);
}
export const FRUTOS_JUEGO = registraMente<EstadoFrutos, JugadaFrutos>({
  id: "frutos",
  empezar(o, azar) {
    const { n, w, h } = HUERTOS[o.nivel], { sol, dadas } = armaHuerto(azar, o.nivel);
    const puestas = sol.map((v, i) => (dadas[i] ? v : 0)), completos = Array.from({ length: n }, (_, i) => i + 1).filter((v) => sol.every((x, i) => x !== v || dadas[i]));
    return { ...NADA_HECHO, n, w, h, cuales: baraja(azar, FRUTOS.map((_, i) => i)).slice(0, n).sort((a, b) => a - b), sol, puestas, dadas, completos, suyas: 0, probadas: {}, fallas: 0, nivel: o.nivel, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const c = "p" in j ? j.p : j.c;
    if (!Number.isInteger(c) || !e.sol[c] || e.puestas[c]) return false;
    if ("p" in j) {
      e.pistas++;
      e.hilo = 0;
    } else {
      // el fruto que ya no fue en esa casilla no vuelve a contar
      if (!Number.isInteger(j.v) || j.v < 1 || j.v > e.n || yaProbado(e, c, j.v)) return false;
      if (j.v !== e.sol[c]) {
        e.probadas[c] = (e.probadas[c] ?? 0) | (1 << j.v);
        e.fallas++;
        e.hilo = 0;
        e.puntos = Math.max(0, e.puntos - 10);
        return true;
      }
      e.suyas++;
      e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
      e.puntos += Math.round(8 * POR_NIVEL[e.nivel]);
    }
    pon(e, c, t);
    return true;
  },
  hechos(e) {
    return { casillas: e.suyas, frutos: e.completos.length, sinError: sinErrores(e, e.fallas, e.pistas + e.suyas), hilo: e.mejorHilo, grandes: e.fin === 1 && e.n === 9 ? 1 : 0 };
  },
});
