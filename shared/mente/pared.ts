/**
 * La escritura en la pared (Daniel 5): un versículo escrito con señales. Cada señal es siempre la misma letra; hay que descubrir
 * cuál, hasta que la pared se pueda leer.
 */
import type { NivelBot } from "../mesa";
import { ABECEDARIO, NADA_HECHO, POR_NIVEL, baraja, lenguaDeOpciones, letrasDe, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente } from "./base";
import { versosDe } from "./versos";

/** Cuántas letras se dan al empezar, cuántos errores se aguantan y cuántas letras tiene el versículo. */
export const MEDIDAS_PARED: Record<NivelBot, { dadas: number; errores: number; letras: [number, number] }> = {
  facil: { dadas: 7, errores: 6, letras: [28, 58] },
  normal: { dadas: 4, errores: 5, letras: [45, 80] },
  dificil: { dadas: 1, errores: 4, letras: [70, 105] },
};
/** Cuántas señales hay dibujadas (client/src/games/mente/senales.ts). */
export const SENALES = 27;
export type EstadoPared = EstadoMente & {
  t0: string;
  ref: string;
  /** La señal de cada letra del versículo, y las letras que ya se saben. */
  clave: Record<string, number>;
  sabidas: string;
  /** Las que descubrió la persona, sin las dadas ni las de las pistas. */
  suyas: string;
  /** Las que ya se probaron mal en la señal de cada letra: no vuelven a contar. */
  probadas: Record<string, string>;
  fallas: number;
  errores: number;
  nivel: NivelBot;
  hilo: number;
  mejorHilo: number;
};
export type JugadaPared = { s: number; l: string } | { p: number };

/** Las letras distintas del versículo, de la que más sale a la que menos. */
export function cuentaLetras(t: string): [letra: string, veces: number][] {
  const m = new Map<string, number>();
  for (const x of letrasDe(t)) m.set(x, (m.get(x) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].charCodeAt(0) - b[0].charCodeAt(0));
}
function repasa(e: EstadoPared, t: number) {
  if (Object.keys(e.clave).some((x) => !e.sabidas.includes(x))) return;
  e.fin = 1;
  e.puntos += porSuParte((e.errores - e.fallas) * 25 * POR_NIVEL[e.nivel] + porRapido(t, { facil: 150, normal: 240, dificil: 360 }[e.nivel]), e.pistas, e.pistas + e.suyas.length);
}
export const PARED = registraMente<EstadoPared, JugadaPared>({
  id: "pared",
  empezar(o, azar) {
    const m = MEDIDAS_PARED[o.nivel], l = lenguaDeOpciones(o);
    const v = baraja(azar, versosDe(l)).find((x) => { const n = letrasDe(x.t).length; return n >= m.letras[0] && n <= m.letras[1]; })!;
    const cuenta = cuentaLetras(v.t), dibujos = baraja(azar, Array.from({ length: SENALES }, (_, i) => i)), letras = [...ABECEDARIO[l]];
    const clave = Object.fromEntries(cuenta.map(([x]) => [x, dibujos[letras.indexOf(x)]]));
    // en Fácil y Normal se da la que más sale; en Difícil, una de las de la mitad
    const orden = o.nivel === "dificil" ? baraja(azar, cuenta.slice(4, 9)) : [cuenta[0], ...baraja(azar, cuenta.slice(1))];
    return { ...NADA_HECHO, t0: v.t, ref: v.ref, clave, sabidas: orden.slice(0, m.dadas).map(([x]) => x).join(""), suyas: "", probadas: {}, fallas: 0, errores: m.errores, nivel: o.nivel, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const s = "p" in j ? j.p : j.s, letra = Object.keys(e.clave).find((x) => e.clave[x] === s);
    if (!letra || e.sabidas.includes(letra)) return false;
    if ("p" in j) {
      e.sabidas += letra;
      e.pistas++;
      e.hilo = 0;
    } else {
      if (typeof j.l !== "string" || !/^[A-ZÑ]$/.test(j.l) || e.sabidas.includes(j.l) || e.probadas[letra]?.includes(j.l)) return false;
      if (j.l !== letra) {
        e.probadas[letra] = (e.probadas[letra] ?? "") + j.l;
        e.hilo = 0;
        if (++e.fallas > e.errores) {
          const n = [...letrasDe(e.t0)];
          e.fin = n.filter((x) => e.sabidas.includes(x)).length / n.length >= 0.6 ? 0.5 : 0;
        }
        return true;
      }
      e.sabidas += letra;
      e.suyas += letra;
      e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
      e.puntos += Math.round((20 + 4 * Math.min(e.hilo, 10)) * POR_NIVEL[e.nivel]);
    }
    repasa(e, t);
    return true;
  },
  hechos(e) {
    return { senales: e.suyas.length, hilo: e.mejorHilo, sinError: sinErrores(e, e.fallas, e.pistas + e.suyas.length), largos: e.fin === 1 && letrasDe(e.t0).length >= 70 ? 1 : 0 };
  },
});
