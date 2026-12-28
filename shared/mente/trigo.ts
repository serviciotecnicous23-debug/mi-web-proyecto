/**
 * El trigo y la cizaña (Mateo 13:24-30): cada carta va a la cesta de la izquierda o a la de la derecha. Tres tandas, cada una con su
 * pregunta. De prisa y sin fallar vale más.
 * `datos/trigo-<lengua>.json`: las preguntas, con lo que va en cada cesta y la cita donde se lee.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porSuParte, registraMente, sinErrores, type EstadoMente, type Lengua } from "./base";

type Lado = [t: string, ref?: string][];
/** `n`: desde qué nivel sale (1, 2 o 3). */
export type Siembra = { id: string; n: number; t: string; de: [string, string]; c: [Lado, Lado] };
const TODAS: Partial<Record<Lengua, Siembra[]>> = {};
export function ponTrigo(l: Lengua, crudo: unknown) {
  TODAS[l] ??= (crudo as [string, number, string, [string, string], [Lado, Lado]][]).map(([id, n, t, de, c]) => ({ id, n, t, de, c }));
}
export const siembrasDe = (l: string | undefined): Siembra[] => ((l === "en" || l === "pt") && TODAS[l]) || TODAS.es || [];

export const SIEGA: Record<NivelBot, { n: number; de: [number, number]; fallas: number }> = {
  facil: { n: 8, de: [1, 1], fallas: 5 },
  normal: { n: 10, de: [1, 2], fallas: 5 },
  dificil: { n: 12, de: [2, 3], fallas: 4 },
};
/** Hasta cuántos milisegundos es «al vuelo». */
export const VUELO = 3200;
export type Carta = { t: string; ref: string; l: 0 | 1; /** Adónde la mandó (null: falta). */ a: 0 | 1 | null; ayuda: boolean };
export type Tanda = { id: string; t: string; de: [string, string]; cartas: Carta[] };
export type EstadoTrigo = EstadoMente & { tandas: Tanda[]; k: number; i: number; quedan: number; nivel: NivelBot; hilo: number; mejorHilo: number; vuelo: number; /** Cuándo salió la carta que toca. */ desde: number };
/** `s`: empieza la tanda. */
export type JugadaTrigo = { l: 0 | 1 } | { s: 1 } | { p: 1 };

export const TRIGO = registraMente<EstadoTrigo, JugadaTrigo>({
  id: "trigo",
  empezar(o, azar) {
    const { n, de, fallas } = SIEGA[o.nivel];
    const tandas = baraja(azar, siembrasDe(o.opciones.l).filter((x) => x.n >= de[0] && x.n <= de[1])).slice(0, 3).map((x): Tanda => {
      // más o menos de cada lado, para que no se pueda contar
      const unas = Math.floor(n / 2) + Math.floor(azar() * 3) - 1, a = baraja(azar, x.c[0]).slice(0, unas), b = baraja(azar, x.c[1]).slice(0, n - a.length);
      const pon = (l: 0 | 1) => ([t, ref = ""]: [string, string?]): Carta => ({ t, ref, l, a: null, ayuda: false });
      return { id: x.id, t: x.t, de: x.de, cartas: baraja(azar, [...a.map(pon(0)), ...b.map(pon(1))]) };
    });
    return { ...NADA_HECHO, tandas, k: 0, i: -1, quedan: fallas, nivel: o.nivel, hilo: 0, mejorHilo: 0, vuelo: 0, desde: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const x = e.tandas[e.k], v = POR_NIVEL[e.nivel];
    if ("s" in j) {
      if (j.s !== 1 || e.i >= 0) return false;
      e.i = 0;
      e.desde = t;
      return true;
    }
    if (e.i < 0) return false;
    const c = x.cartas[e.i];
    if ("p" in j) {
      if (j.p !== 1 || c.ayuda) return false;
      c.ayuda = true;
      e.pistas++;
      return true;
    }
    if (j.l !== 0 && j.l !== 1) return false;
    c.a = j.l;
    if (c.a === c.l) {
      const vuela = t - e.desde <= VUELO;
      if (!c.ayuda) (e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo)), (e.vuelo += Number(vuela));
      e.puntos += Math.round((c.ayuda ? 4 : 8 + (vuela ? 4 : 0) + Math.min(8, e.hilo)) * v);
    } else {
      e.hilo = 0;
      if (!--e.quedan) e.fin = e.k >= 1 ? 0.5 : 0;
    }
    e.desde = t;
    if (e.fin === null && ++e.i === x.cartas.length) {
      if (e.k < e.tandas.length - 1) (e.k++, (e.i = -1));
      else {
        const todas = e.tandas.flatMap((y) => y.cartas);
        e.fin = 1;
        e.i--;
        e.puntos += porSuParte(Math.round((e.quedan * 25 + 40) * v), todas.filter((y) => y.ayuda).length, todas.length);
      }
    }
    return true;
  },
  hechos(e) {
    const todas = e.tandas.flatMap((x) => x.cartas);
    return { cartas: todas.filter((c) => c.a === c.l && !c.ayuda).length, vuelo: e.vuelo, hilo: e.mejorHilo, sinError: sinErrores(e, SIEGA[e.nivel].fallas - e.quedan, todas.length) };
  },
});
