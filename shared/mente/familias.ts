/**
 * De generación en generación (Salmos 145:4): las familias de la Biblia. En cada árbol faltan nombres, y hay que poner a cada uno en su
 * lugar. Da igual en cuál de dos lugares iguales: dos hermanos sin hijos se pueden cambiar.
 * `datos/familias-<lengua>.json`: los árboles. Cada casa: de quién sale, y su gente (el nombre y, si tiene, su retrato).
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente, type Lengua } from "./base";

/** `de`: el número de la casa de sus padres (-1: la primera). `g`: quiénes son, por su número. `esposa`: es una de las esposas del de arriba, no su hija. */
export type Casa = { de: number; g: number[]; esposa?: boolean };
export type Arbol = { id: string; n: number; t: string; ref: string; gente: string[]; retratos: string[]; casas: Casa[] };
const TODOS: Partial<Record<Lengua, Arbol[]>> = {};
export function ponFamilias(l: Lengua, crudo: unknown) {
  TODOS[l] ??= (crudo as [string, number, string, string, [number, [string, string][], 1?][]][]).map(([id, n, t, ref, casas]) => {
    const gente: string[] = [], retratos: string[] = [];
    return { id, n, t, ref, gente, retratos, casas: casas.map(([de, g, esposa]) => ({ de, g: g.map(([nombre, r]) => (retratos.push(r), gente.push(nombre) - 1)), ...(esposa && { esposa: true }) })) };
  });
}
export const arbolesDe = (l: string | undefined): Arbol[] => ((l === "en" || l === "pt") && TODOS[l]) || TODOS.es || [];

export const HUECOS: Record<NivelBot, { de: number[]; parte: number; tope: number; ajenos: number; fallas: number; segundos: number }> = {
  facil: { de: [1, 1, 2], parte: 0.55, tope: 4, ajenos: 0, fallas: 4, segundos: 90 },
  normal: { de: [1, 2, 2], parte: 0.75, tope: 7, ajenos: 1, fallas: 4, segundos: 130 },
  dificil: { de: [2, 3, 3], parte: 0.9, tope: 10, ajenos: 2, fallas: 3, segundos: 200 },
};
/** `puesto`: quién está en cada lugar (null: falta). `mano`: los que faltan por poner; los ajenos llevan número de `gente.length` en adelante. */
export type Rama = Arbol & { puesto: (number | null)[]; dados: number[]; mano: number[]; ajenos: string[]; fallas: number; ayudas: number };
export type EstadoFamilias = EstadoMente & { ramas: Rama[]; k: number; quedan: number; nivel: NivelBot; hilo: number; mejorHilo: number };
/** `g`: quién; `d`: en qué lugar. Con `p`, se pone uno solo. */
export type JugadaFamilias = { g: number; d: number } | { p: 1 };

export const nombreEn = (r: Rama, g: number) => r.gente[g] ?? r.ajenos[g - r.gente.length];
/** ¿Se puede, con esa gente puesta, que cada uno termine en su lugar? (Los lugares iguales se pueden cambiar entre sí.) */
export function cabe(a: Arbol, puesto: (number | null)[]): boolean {
  const hijos = a.casas.map((_, c) => a.casas.flatMap((x, i) => (x.de === c ? [i] : [])));
  /** Que en los lugares de la casa `en` viva la gente de la casa `real`. */
  const va = (en: number, real: number): boolean => {
    const l = a.casas[en].g, r = a.casas[real].g, fijos = l.flatMap((x) => (puesto[x] === null ? [] : [puesto[x]!]));
    if (l.length !== r.length || hijos[en].length !== hijos[real].length || fijos.some((x) => !r.includes(x))) return false;
    const usados = new Set<number>(), pon = (i: number): boolean => i === hijos[en].length || hijos[real].some((x) => !usados.has(x) && va(hijos[en][i], x) && (usados.add(x), pon(i + 1) || (usados.delete(x), false)));
    return pon(0);
  };
  return va(0, 0);
}
const prueba = (r: Rama, g: number, d: number) => cabe(r, r.puesto.map((x, i) => (i === d ? g : x)));

export const FAMILIAS = registraMente<EstadoFamilias, JugadaFamilias>({
  id: "familias",
  empezar(o, azar) {
    const { de, parte, tope, ajenos, fallas } = HUECOS[o.nivel], todos = baraja(azar, arbolesDe(o.opciones.l)), ramas: Rama[] = [];
    for (const n of de) {
      const a = todos.find((x) => x.n === n && !ramas.some((r) => r.id === x.id))!, quien = a.gente.map((_, i) => i);
      // siempre queda alguien a la vista de dónde empezar
      const faltan = baraja(azar, quien).slice(0, Math.min(tope, a.gente.length - 1, Math.max(2, Math.round(a.gente.length * parte)))), 
        // los ajenos, de familias que no se toquen con esta: que nadie pueda decir que también es pariente
        otros = baraja(azar, todos.filter((x) => !x.gente.some((y) => a.gente.includes(y))).flatMap((x) => x.gente)).filter((x, i, l) => l.indexOf(x) === i).slice(0, ajenos);
      ramas.push({ ...a, puesto: quien.map((i) => (faltan.includes(i) ? null : i)), dados: quien.filter((i) => !faltan.includes(i)), mano: baraja(azar, [...faltan, ...otros.map((_, i) => a.gente.length + i)]), ajenos: otros, fallas: 0, ayudas: 0 });
    }
    return { ...NADA_HECHO, ramas, k: 0, quedan: fallas, nivel: o.nivel, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const r = e.ramas[e.k], v = POR_NIVEL[e.nivel], ayuda = "p" in j;
    let g: number, d: number;
    if (ayuda) {
      if (j.p !== 1) return false;
      d = r.puesto.indexOf(null);
      g = r.mano.find((x) => x < r.gente.length && prueba(r, x, d))!;
      r.ayudas++;
      e.pistas++;
    } else {
      ({ g, d } = j);
      if (!r.mano.includes(g) || !Number.isInteger(d) || r.puesto[d] !== null) return false;
      if (g >= r.gente.length || !prueba(r, g, d)) {
        e.hilo = 0;
        r.fallas++;
        // el que no es de la familia ya no vuelve a la mesa
        if (g >= r.gente.length) r.mano = r.mano.filter((x) => x !== g);
        if (!--e.quedan) e.fin = e.k >= 1 ? 0.5 : 0;
        return true;
      }
      e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
      e.puntos += Math.round((13 + 2 * Math.min(8, e.hilo)) * v);
    }
    r.puesto[d] = g;
    r.mano = r.mano.filter((x) => x !== g);
    if (!r.puesto.includes(null)) {
      if (!r.fallas && !r.ayudas) e.puntos += Math.round(20 * v);
      if (e.k < e.ramas.length - 1) e.k++;
      else {
        e.fin = 1;
        e.puntos += porSuParte(Math.round(e.quedan * 15 * v) + porRapido(t, HUECOS[e.nivel].segundos), e.pistas, e.ramas.reduce((s, x) => s + x.gente.length - x.dados.length, 0));
      }
    }
    return true;
  },
  hechos(e) {
    const total = e.ramas.reduce((s, x) => s + x.gente.length - x.dados.length, 0), puestos = e.ramas.reduce((s, x) => s + x.puesto.filter((y) => y !== null).length - x.dados.length - x.ayudas, 0);
    return { parientes: puestos, arboles: e.ramas.filter((x) => !x.puesto.includes(null) && !x.fallas && !x.ayudas).length, hilo: e.mejorHilo, sinError: sinErrores(e, HUECOS[e.nivel].fallas - e.quedan, total) };
  },
});
