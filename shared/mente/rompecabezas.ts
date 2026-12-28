/**
 * El rompecabezas: una pintura de la Biblia en 16, 36 o 64 piezas que encajan. Cada pieza queda puesta solo si cae en su lugar; las
 * que no, vuelven a la bandeja y no se anotan. El servidor repite en qué orden y a qué hora se puso cada una.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente } from "./base";
import { PINTURAS } from "./pinturas";

/** Piezas por lado, y los segundos que se premian. */
export const LADO: Record<NivelBot, number> = { facil: 4, normal: 6, dificil: 8 };
const SEGUNDOS: Record<NivelBot, number> = { facil: 90, normal: 300, dificil: 720 };
/** Nadie pone dos piezas en menos de esto. */
export const APENAS = 250;
export type EstadoRompecabezas = EstadoMente & {
  pintura: string;
  n: number;
  /** Cómo salen en la bandeja. */
  orden: number[];
  puestas: boolean[];
  /** Las que pidieron ayuda. */
  dadas: number[];
  /** De cada unión, para dónde va la lengüeta: `lados[i]`, entre la pieza `i` y la de su derecha; `bajos[i]`, y la de abajo. */
  lados: number[];
  bajos: number[];
  van: number;
  /** Puso todo el borde antes que el centro (null: aún no se sabe). */
  borde: boolean | null;
  /** Cuándo se puso la última, y cuántas van seguidas con menos de diez segundos entre una y otra. */
  ultima: number;
  hilo: number;
  mejorHilo: number;
  nivel: NivelBot;
};
export type JugadaRompecabezas = { i: number } | { p: number };
export const esBorde = (n: number, i: number) => i < n || i >= n * (n - 1) || i % n === 0 || i % n === n - 1;
export const ROMPECABEZAS = registraMente<EstadoRompecabezas, JugadaRompecabezas>({
  id: "rompecabezas",
  empezar(o, azar) {
    const al = PINTURAS[Math.floor(azar() * PINTURAS.length)].id, n = LADO[o.nivel], todas = Array.from({ length: n * n }, (_, i) => i), signo = () => (azar() < 0.5 ? -1 : 1);
    return {
      ...NADA_HECHO, pintura: PINTURAS.some((p) => p.id === o.opciones.cuadro) ? o.opciones.cuadro : al, n, orden: baraja(azar, todas), puestas: todas.map(() => false), dadas: [],
      lados: todas.map(signo), bajos: todas.map(signo), van: 0, borde: null, ultima: -APENAS, hilo: 0, mejorHilo: 0, nivel: o.nivel,
    };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const i = "p" in j ? j.p : j.i;
    if (!Number.isInteger(i) || e.puestas[i] !== false) return false;
    if ("p" in j) {
      if (e.dadas.includes(i)) return false;
      e.dadas.push(i);
      e.pistas++;
      return true;
    }
    if (t - e.ultima < APENAS) return false;
    const v = POR_NIVEL[e.nivel], ayudada = e.dadas.includes(i);
    e.hilo = ayudada ? 0 : t - e.ultima <= 10000 ? e.hilo + 1 : 1;
    e.mejorHilo = Math.max(e.mejorHilo, e.hilo);
    e.ultima = t;
    e.puestas[i] = true;
    e.van++;
    if (!ayudada) e.puntos += Math.round((5 + Math.min(5, e.hilo)) * v);
    if (e.borde === null && (!esBorde(e.n, i) || !e.puestas.some((p, k) => !p && esBorde(e.n, k)))) {
      e.borde = esBorde(e.n, i);
      if (e.borde) e.puntos += porSuParte(Math.round(40 * v), e.dadas.length, e.van);
    }
    if (e.van < e.puestas.length) return true;
    e.fin = 1;
    e.puntos += porSuParte(porRapido(t, SEGUNDOS[e.nivel]), e.pistas, e.puestas.length);
    return true;
  },
  hechos(e) {
    return { piezas: e.van - e.dadas.filter((i) => e.puestas[i]).length, hilo: e.mejorHilo, borde: e.borde ? 1 : 0, grandes: e.nivel === "dificil" ? sinErrores(e, 0, e.puestas.length) : 0 };
  },
});
