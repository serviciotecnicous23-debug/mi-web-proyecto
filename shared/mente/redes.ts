/**
 * La red y las cestas (Mateo 13:47-48): «la red… recoge de toda clase de peces». Hay dieciséis, y van de a cuatro en cuatro cestas,
 * según lo que tengan en común. En Fácil las cestas ya dicen qué llevan; en Difícil se cuelan dos peces que no van en ninguna.
 * `datos/redes-<lengua>.json`: los grupos. Dos que se pisan (alguien cabría en los dos) nunca salen juntos.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente, type Lengua } from "./base";

export type Grupo = { id: string; clase: string; nombre: string; ref: string; de: string[]; choca: number[] };
const TODOS: Partial<Record<Lengua, Grupo[]>> = {};
export function ponRedes(l: Lengua, crudo: unknown) {
  TODOS[l] ??= (crudo as [string, string, string, string, string[], number[]][]).map(([id, clase, nombre, ref, de, choca]) => ({ id, clase, nombre, ref, de, choca }));
}
export const gruposDe = (l: string | undefined): Grupo[] => ((l === "en" || l === "pt") && TODOS[l]) || TODOS.es || [];

export const OPORTUNIDADES: Record<NivelBot, number> = { facil: 5, normal: 5, dificil: 4 };
export type Cesta = { id: string; nombre: string; ref: string; /** 0: nada; 1: dice qué lleva; 2: dos de sus peces; 3: los cuatro. */ ve: number; hecha: boolean; ayuda: boolean };
export type EstadoRedes = EstadoMente & {
  cestas: Cesta[];
  /** `c`: la cesta donde va (-1: en ninguna). */
  peces: { w: string; c: number }[];
  probadas: string[];
  quedan: number;
  /** En la última que falló, ¿eran tres de la misma? */
  casi: boolean;
  nivel: NivelBot;
};
export type JugadaRedes = { g: number[] } | { p: 1 };

/** Cuatro grupos que no se pisan (y otro más en Difícil). `iguales`: cuántos de la misma clase, para que se parezcan. */
function escoge(azar: () => number, todos: Grupo[], nivel: NivelBot): Grupo[] {
  const n = nivel === "dificil" ? 5 : 4;
  // (si con tantas vueltas no salieron parecidos, que salgan como sea: nunca se queda dando vueltas)
  for (let vez = 0; ; vez++) {
    const v = baraja(azar, todos.map((_, i) => i)), clase = todos[v[0]].clase, van: number[] = [];
    for (const i of v) {
      if (van.length === n) break;
      if (van.some((k) => todos[k].choca.includes(i))) continue;
      const suya = todos[i].clase, hay = van.filter((k) => todos[k].clase === suya).length;
      if (vez < 400 && (nivel === "facil" ? hay > 0 : nivel === "normal" ? hay > 1 : van.length < 3 && suya !== clase)) continue;
      van.push(i);
    }
    if (van.length === n) return van.map((i) => todos[i]);
  }
}
const hayOtro = (e: EstadoRedes) => e.cestas.some((c) => !c.hecha);
export const REDES = registraMente<EstadoRedes, JugadaRedes>({
  id: "redes",
  empezar(o, azar) {
    const van = escoge(azar, gruposDe(o.opciones.l), o.nivel), ve = o.nivel === "facil" ? 1 : 0;
    return {
      ...NADA_HECHO,
      cestas: van.slice(0, 4).map((g) => ({ id: g.id, nombre: g.nombre, ref: g.ref, ve, hecha: false, ayuda: false })),
      peces: baraja(azar, van.flatMap((g, c) => baraja(azar, g.de).slice(0, c < 4 ? 4 : 2).map((w) => ({ w, c: c < 4 ? c : -1 })))),
      probadas: [],
      quedan: OPORTUNIDADES[o.nivel],
      casi: false,
      nivel: o.nivel,
    };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    if ("p" in j) {
      const x = e.cestas.filter((c) => !c.hecha && c.ve < 3).sort((a, b) => a.ve - b.ve)[0];
      if (j.p !== 1 || !x) return false;
      x.ve++;
      x.ayuda = true;
      e.pistas++;
      return true;
    }
    const g = Array.isArray(j.g) ? [...new Set(j.g)] : [];
    if (g.length !== 4 || g.some((i) => !Number.isInteger(i) || !e.peces[i] || e.cestas[e.peces[i].c]?.hecha)) return false;
    const clave = g.sort((a, b) => a - b).join(), v = POR_NIVEL[e.nivel], suyas = g.map((i) => e.peces[i].c), c = suyas[0];
    if (e.probadas.includes(clave)) return false;
    if (c >= 0 && suyas.every((x) => x === c)) {
      const cesta = e.cestas[c];
      cesta.hecha = true;
      e.casi = false;
      e.puntos += Math.round((cesta.ayuda ? 25 : 60) * v);
      if (hayOtro(e)) return true;
      e.fin = 1;
      e.puntos += porSuParte(Math.round(e.quedan * 15 * v) + porRapido(t, { facil: 100, normal: 180, dificil: 300 }[e.nivel]), e.cestas.filter((x) => x.ayuda).length, e.cestas.length);
      return true;
    }
    e.probadas.push(clave);
    e.casi = e.cestas.some((_, k) => suyas.filter((x) => x === k).length === 3);
    if (--e.quedan === 0) e.fin = e.cestas.filter((x) => x.hecha).length >= 2 ? 0.5 : 0;
    return true;
  },
  hechos(e) {
    const ya = e.cestas.filter((c) => c.hecha);
    return { cestas: ya.length, peces: ya.length * 4, solas: ya.filter((c) => !c.ayuda).length, sinError: sinErrores(e, e.probadas.length, e.cestas.length) };
  },
});
