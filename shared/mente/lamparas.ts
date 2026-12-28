/**
 * Diez lámparas (Mateo 25:1-13): hay que adivinar la palabra letra por letra. Cada letra que no está apaga una lámpara, y cada
 * palabra sin fallos enciende otra. En Normal y Difícil algunas ya están apagadas: las de las que no llevaron aceite.
 */
import type { NivelBot } from "../mesa";
import { palabrasDe, type Palabra } from "./banco";
import { NADA_HECHO, POR_NIVEL, porRapido, porSuParte, registraMente, type EstadoMente } from "./base";

export const ENCENDIDAS: Record<NivelBot, number> = { facil: 10, normal: 7, dificil: 5 };
const LARGO: Record<NivelBot, [number, number]> = { facil: [4, 7], normal: [5, 9], dificil: [6, 11] };
export const RONDAS = 5;
export type PalabraDeNoche = Palabra & { pista: string; fallas: number; ayuda: number; hecha: boolean };
export type EstadoLamparas = EstadoMente & {
  palabras: PalabraDeNoche[];
  /** La palabra que toca y las letras que ya se dijeron de ella. */
  k: number;
  dichas: string;
  lamparas: number;
  nivel: NivelBot;
  hilo: number;
  mejorHilo: number;
};
export type JugadaLamparas = { l: string } | { p: 1 };

function repasa(e: EstadoLamparas, t: number) {
  const p = e.palabras[e.k], v = POR_NIVEL[e.nivel];
  if ([...p.l].some((x) => !e.dichas.includes(x))) return;
  p.hecha = true;
  if (!p.fallas && !p.ayuda) {
    e.lamparas = Math.min(10, e.lamparas + 1);
    e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
    e.puntos += Math.round((40 + 10 * e.hilo) * v);
  } else e.hilo = 0;
  e.puntos += Math.round((30 * v) / (1 + p.ayuda));
  e.k++;
  e.dichas = "";
  if (e.k < e.palabras.length) return;
  e.fin = 1;
  e.puntos += porSuParte(e.lamparas * 15 * v + porRapido(t, 180), e.pistas, e.palabras.reduce((a, x) => a + new Set(x.l).size, 0));
}
export const LAMPARAS = registraMente<EstadoLamparas, JugadaLamparas>({
  id: "lamparas",
  empezar(o, azar) {
    const [a, b] = LARGO[o.nivel], ya = new Set<string>();
    const palabras = palabrasDe(azar, o.opciones.l, undefined, (p) => p.l.length >= a && p.l.length <= b)
      .filter((p) => !ya.has(p.tema) && ya.add(p.tema))
      .slice(0, RONDAS)
      .map((p, i): PalabraDeNoche => ({ ...p, pista: o.nivel === "facil" || (o.nivel === "normal" && i % 2 === 0) ? p.facil : p.dificil, fallas: 0, ayuda: 0, hecha: false }));
    return { ...NADA_HECHO, palabras, k: 0, dichas: "", lamparas: ENCENDIDAS[o.nivel], nivel: o.nivel, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const p = e.palabras[e.k];
    if ("p" in j) {
      if (j.p !== 1) return false;
      const l = [...p.l].find((x) => !e.dichas.includes(x))!;
      e.dichas += l;
      p.ayuda++;
      e.pistas++;
      repasa(e, t);
      return true;
    }
    if (typeof j.l !== "string" || !/^[A-ZÑ]$/.test(j.l) || e.dichas.includes(j.l)) return false;
    e.dichas += j.l;
    const n = [...p.l].filter((x) => x === j.l).length;
    if (n) {
      e.puntos += Math.round(8 * n * POR_NIVEL[e.nivel]);
      repasa(e, t);
      return true;
    }
    p.fallas++;
    e.hilo = 0;
    if (--e.lamparas === 0) e.fin = e.k >= 3 ? 0.5 : 0;
    return true;
  },
  hechos(e) {
    const ya = e.palabras.filter((p) => p.hecha);
    return { palabras: ya.length, perfectas: ya.filter((p) => !p.fallas && !p.ayuda).length, encendidas: e.fin === 1 ? e.lamparas : 0, hilo: e.mejorHilo };
  },
});
