/**
 * Doce piedras (Josué 3 y 4): Israel cruzó el Jordán en seco y dejó doce piedras de recuerdo. Aquí cada palabra es una piedra: se
 * cambia una sola letra para llegar a la siguiente, hasta la otra orilla. No hay más de doce. Se cruza tres veces.
 * `datos/piedras-<lengua>.json`: las palabras corrientes de cuatro y cinco letras, otras que también valen, y las parejas de cada nivel.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, lenguaDeOpciones, letrasDe, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente, type Lengua } from "./base";

export const DOCE = 12, PASOS = 3;
type Crudo = Record<"4" | "r4" | "5" | "r5", string> & Record<NivelBot, [a: string, b: string, pasos: number][]>;
/** `w`: cómo se escribe cada una; `c`: las corrientes; `v`: las que se tocan (cambian en una letra). */
type Rio = { w: Map<string, string>; c: Set<string>; v: Map<string, string[]>; pares: Crudo };
const TODOS: Partial<Record<Lengua, Rio>> = {};
export function ponPiedras(l: Lengua, crudo: unknown) {
  if (TODOS[l]) return;
  const x = crudo as Crudo, w = new Map<string, string>(), c = new Set<string>(), v = new Map<string, string[]>(), huecos = new Map<string, string[]>();
  for (const k of ["4", "5", "r4", "r5"] as const)
    for (const p of x[k].split(" ").filter(Boolean)) {
      const q = letrasDe(p);
      if (w.has(q)) continue;
      w.set(q, p);
      if (k.length === 1) c.add(q);
      for (let i = 0; i < q.length; i++) {
        const h = `${q.slice(0, i)}_${q.slice(i + 1)}`;
        huecos.set(h, [...(huecos.get(h) ?? []), q]);
      }
    }
  for (const q of w.keys()) v.set(q, [...new Set(Array.from(q, (_, i) => huecos.get(`${q.slice(0, i)}_${q.slice(i + 1)}`)!).flat())].filter((y) => y !== q).sort());
  TODOS[l] = { w, c, v, pares: x };
}
export const rioDe = (l: string | undefined): Rio => ((l === "en" || l === "pt") && TODOS[l]) || TODOS.es!;
/** A cuántos pasos está cada palabra de `b` (solo por las corrientes, o por todas), sin pasar por las de `sin`. */
export function lejosDe(r: Rio, b: string, corrientes: boolean, sin: readonly string[] = []): Map<string, number> {
  const d = new Map([[b, 0]]), cola = [b];
  for (const x of cola) for (const y of r.v.get(x) ?? []) if (!d.has(y) && (!corrientes || r.c.has(y)) && !sin.includes(y)) d.set(y, d.get(x)! + 1), cola.push(y);
  return d;
}
export type Cruce = { a: string; b: string; /** Lo menos que se puede, por palabras corrientes. */ par: number; pasos: string[]; /** Cuántas pistas pidió, y las palabras que le dieron. */ ayuda: number; dadas: string[]; vueltas: number; hecho: boolean };
export type EstadoPiedras = EstadoMente & { l: Lengua; cruces: Cruce[]; k: number; nivel: NivelBot };
export type JugadaPiedras = { w: string } | { u: 1 } | { p: 1 };
export const enQueVa = (c: Cruce) => c.pasos.at(-1) ?? c.a;
const cambiaUna = (a: string, b: string) => a.length === b.length && [...a].filter((x, i) => x !== b[i]).length === 1;

/** Las piedras que puso quien juega. La que dio una pista no es suya aunque la quite y la vuelva a poner; las demás, sí. */
const suyas = (c: Cruce) => c.pasos.filter((w) => !c.dadas.includes(w)).length;

function pisa(e: EstadoPiedras, w: string, t: number) {
  const c = e.cruces[e.k], v = POR_NIVEL[e.nivel];
  c.pasos.push(w);
  if (w !== c.b) return;
  c.hecho = true;
  if (suyas(c)) e.puntos += Math.max(15, Math.round((90 - 8 * Math.max(0, c.pasos.length - c.par) - 25 * c.ayuda) * v));
  if (++e.k < e.cruces.length) return;
  e.fin = 1;
  e.puntos += porSuParte(porRapido(t, { facil: 180, normal: 360, dificil: 600 }[e.nivel]), e.pistas, e.cruces.reduce((a, x) => a + x.pasos.length, 0));
}
export const PIEDRAS = registraMente<EstadoPiedras, JugadaPiedras>({
  id: "piedras",
  empezar(o, azar) {
    const l = lenguaDeOpciones(o), ya = new Set<string>(), cruces: Cruce[] = [];
    for (const [a, b, par] of baraja(azar, rioDe(l).pares[o.nivel])) {
      if (cruces.length === PASOS) break;
      if (ya.has(a) || ya.has(b)) continue;
      ya.add(a).add(b);
      cruces.push({ a: letrasDe(a), b: letrasDe(b), par, pasos: [], ayuda: 0, dadas: [], vueltas: 0, hecho: false });
    }
    return { ...NADA_HECHO, l, cruces, k: 0, nivel: o.nivel };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const c = e.cruces[e.k], r = rioDe(e.l), va = enQueVa(c);
    if ("u" in j) {
      if (j.u !== 1 || !c.pasos.length) return false;
      c.pasos.pop();
      c.vueltas++;
      return true;
    }
    if ("p" in j) {
      if (j.p !== 1) return false;
      // la que más acerca, sin volver a pisar ninguna y sin pasar de doce (mejor por las corrientes)
      const ya = [c.a, ...c.pasos], cerca = lejosDe(r, c.b, true, ya), todas = lejosDe(r, c.b, false, ya), cabe = (n = 99) => c.pasos.length + 1 + n <= DOCE;
      const lejos = (x: string) => (cabe(cerca.get(x)) ? cerca.get(x)! : cabe(todas.get(x)) ? 100 + todas.get(x)! : 999);
      const x = [...(r.v.get(va) ?? [])].filter((y) => !ya.includes(y) && lejos(y) < 999).sort((p, q) => lejos(p) - lejos(q))[0];
      c.ayuda++;
      e.pistas++;
      // si por aquí ya no alcanzan las piedras, la ayuda es volver una atrás
      if (x) (c.dadas.push(x), pisa(e, x, t));
      else c.pasos.pop();
      return true;
    }
    if (typeof j.w !== "string" || !r.w.has(j.w) || !cambiaUna(va, j.w) || j.w === c.a || c.pasos.includes(j.w) || c.pasos.length >= DOCE) return false;
    pisa(e, j.w, t);
    return true;
  },
  hechos(e) {
    const ya = e.cruces.filter((c) => c.hecho), suma = (f: (c: Cruce) => number) => ya.reduce((a, c) => a + f(c), 0);
    return { cruces: ya.filter(suyas).length, piedras: suma(suyas), directos: ya.filter((c) => !c.ayuda && c.pasos.length <= c.par).length, sinVolver: sinErrores(e, suma((c) => c.vueltas), suma((c) => c.pasos.length)) };
  },
});
