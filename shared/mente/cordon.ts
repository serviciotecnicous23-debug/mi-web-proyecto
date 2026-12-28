/**
 * El cordón de grana (Josué 2:18): Rahab lo ató a su ventana. De este cuelgan los hechos de la Biblia, en el orden en que pasaron:
 * cada uno se pone antes, después o entre los que ya están.
 * `datos/cordon-<lengua>.json`: todos los hechos, por orden. Nunca salen dos demasiado cercanos.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente, type Lengua } from "./base";

type Hecho = { t: string; ref: string };
const TODOS: Partial<Record<Lengua, Hecho[]>> = {};
export function ponCordon(l: Lengua, crudo: unknown) {
  TODOS[l] ??= (crudo as [string, string][]).map(([t, ref]) => ({ t, ref }));
}
export const hechosDelCordon = (l: string | undefined): Hecho[] => ((l === "en" || l === "pt") && TODOS[l]) || TODOS.es || [];

/** Cuántos hechos, a cuántos lugares uno de otro por lo menos, y cuántas veces se puede fallar. */
export const LARGO: Record<NivelBot, { n: number; lejos: number; fallas: number; segundos: number }> = {
  facil: { n: 8, lejos: 8, fallas: 4, segundos: 90 },
  normal: { n: 10, lejos: 4, fallas: 3, segundos: 120 },
  dificil: { n: 12, lejos: 2, fallas: 3, segundos: 160 },
};
/** `o`: su lugar en la historia. `bien`: si lo puso quien juega, sin fallar (null: falta, o ya venía puesto). */
export type Colgado = Hecho & { o: number; bien: boolean | null; ayuda: boolean };
export type EstadoCordon = EstadoMente & {
  hechos: Colgado[];
  /** Los que ya cuelgan, por orden (su número en `hechos`), y los que faltan: el primero es el que toca. */
  puestos: number[];
  mano: number[];
  quedan: number;
  /** Con una pista: entre qué lugares va. */
  entre: [de: number, a: number] | null;
  nivel: NivelBot;
  hilo: number;
  mejorHilo: number;
};
export type JugadaCordon = { d: number } | { p: 1 };
/** Dónde va el que toca: cuántos de los puestos pasaron antes. */
export const suLugar = (e: EstadoCordon) => e.puestos.filter((i) => e.hechos[i].o < e.hechos[e.mano[0]].o).length;

export const CORDON = registraMente<EstadoCordon, JugadaCordon>({
  id: "cordon",
  empezar(o, azar) {
    const { n, lejos, fallas } = LARGO[o.nivel], todos = hechosDelCordon(o.opciones.l);
    // los lugares se escogen dejando el hueco que toca entre uno y otro
    const libres = todos.length - (n - 1) * (lejos - 1), van = baraja(azar, Array.from({ length: libres }, (_, i) => i)).slice(0, n).sort((a, b) => a - b).map((x, i) => x + i * (lejos - 1));
    const hechos = baraja(azar, van).map((x): Colgado => ({ ...todos[x], o: x, bien: null, ayuda: false }));
    return { ...NADA_HECHO, hechos, puestos: [0], mano: hechos.slice(1).map((_, i) => i + 1), quedan: fallas, entre: null, nivel: o.nivel, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const x = e.hechos[e.mano[0]], va = suLugar(e), v = POR_NIVEL[e.nivel];
    if ("p" in j) {
      const [de, a] = e.entre ?? [0, e.puestos.length];
      if (j.p !== 1 || de === a) return false;
      const medio = Math.floor((de + a) / 2);
      e.entre = va <= medio ? [de, medio] : [medio + 1, a];
      x.ayuda = true;
      e.pistas++;
      return true;
    }
    if (!Number.isInteger(j.d) || j.d < 0 || j.d > e.puestos.length || (e.entre && (j.d < e.entre[0] || j.d > e.entre[1]))) return false;
    x.bien = j.d === va;
    if (x.bien) {
      if (!x.ayuda) e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
      e.puntos += Math.round((x.ayuda ? 8 : 15 + 4 * Math.min(6, e.hilo)) * v);
    } else (e.hilo = 0), e.quedan--;
    e.puestos.splice(va, 0, e.mano.shift()!);
    e.entre = null;
    if (!e.quedan) e.fin = e.hechos.filter((h) => h.bien).length * 2 >= e.hechos.length ? 0.5 : 0;
    else if (!e.mano.length) {
      e.fin = 1;
      e.puntos += porSuParte(Math.round(e.quedan * 20 * v) + porRapido(t, LARGO[e.nivel].segundos), e.hechos.filter((h) => h.ayuda).length, e.hechos.length - 1);
    }
    return true;
  },
  hechos(e) {
    return { sucesos: e.hechos.filter((h) => h.bien && !h.ayuda).length, hilo: e.mejorHilo, sinError: sinErrores(e, LARGO[e.nivel].fallas - e.quedan, e.hechos.length - 1) };
  },
});
