/**
 * ¿Quién soy? Detrás del velo (Éxodo 26:31) hay alguien de la Biblia que va diciendo quién es, de lo más difícil a lo más fácil.
 * Con cada pista el velo se abre un poco: mientras antes se descubra, más vale.
 * `datos/soy-<lengua>.json`: los personajes, todos con retrato, y sus pistas con la cita donde se leen.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente, type Lengua } from "./base";

export type PistaDe = { t: string; ref: string };
/** `s`: quién habla (las pistas dicen «casado» o «casada»); `g`: su tiempo. */
export type Persona = { id: string; n: string; s: string; g: string; p: PistaDe[] };
const TODAS: Partial<Record<Lengua, Persona[]>> = {};
export function ponSoy(l: Lengua, crudo: unknown) {
  TODAS[l] ??= (crudo as [string, string, string, string, [string, string][]][]).map(([id, n, s, g, p]) => ({ id, n, s, g, p: p.map(([t, ref]) => ({ t, ref })) }));
}
export const personasDe = (l: string | undefined): Persona[] => ((l === "en" || l === "pt") && TODAS[l]) || TODAS.es || [];

/** Cuántos se descubren, entre cuántos nombres, y cuántas veces se puede fallar. */
export const VELO: Record<NivelBot, { n: number; ops: number; fallas: number; segundos: number }> = {
  facil: { n: 5, ops: 4, fallas: 4, segundos: 100 },
  normal: { n: 6, ops: 6, fallas: 3, segundos: 130 },
  dificil: { n: 8, ops: 9, fallas: 3, segundos: 180 },
};
/** Lo que vale descubrirlo con una pista, con dos… */
export const VALE = [30, 24, 18, 13, 9];
export type Velado = { id: string; n: string; pistas: PistaDe[]; ops: string[]; si: number; /** Las pistas que ya se leen. */ vistas: number; /** Los nombres tachados. */ no: number[]; ayuda: boolean; hecho: boolean };
export type EstadoSoy = EstadoMente & { van: Velado[]; k: number; quedan: number; nivel: NivelBot; hilo: number; mejorHilo: number };
export type JugadaSoy = { o: number } | { m: 1 } | { p: 1 };

export const SOY = registraMente<EstadoSoy, JugadaSoy>({
  id: "soy",
  empezar(o, azar) {
    const { n, ops, fallas } = VELO[o.nivel], todas = personasDe(o.opciones.l), van: Velado[] = [];
    for (const x of baraja(azar, todas).slice(0, n)) {
      // los otros nombres hablan igual y, en difícil, son de su mismo tiempo: así ninguna pista los descarta sola
      const otros = baraja(azar, todas.filter((y) => y.s === x.s && y.id !== x.id));
      if (o.nivel !== "facil") otros.sort((a, b) => Number(b.g === x.g) - Number(a.g === x.g));
      const nombres = baraja(azar, [x, ...otros.slice(0, ops - 1)].map((y) => y.n));
      van.push({ id: x.id, n: x.n, pistas: x.p, ops: nombres, si: nombres.indexOf(x.n), vistas: 1, no: [], ayuda: false, hecho: false });
    }
    return { ...NADA_HECHO, van, k: 0, quedan: fallas, nivel: o.nivel, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const x = e.van[e.k], v = POR_NIVEL[e.nivel];
    if ("m" in j) {
      if (j.m !== 1 || x.vistas >= x.pistas.length) return false;
      x.vistas++;
      return true;
    }
    if ("p" in j) {
      // tacha la mitad de los que no son
      const sobran = x.ops.flatMap((_, i) => (i !== x.si && !x.no.includes(i) ? [i] : []));
      if (j.p !== 1 || sobran.length < 2) return false;
      x.no.push(...sobran.slice(Math.floor(sobran.length / 2)));
      x.ayuda = true;
      e.pistas++;
      return true;
    }
    if (!Number.isInteger(j.o) || j.o < 0 || j.o >= x.ops.length || x.no.includes(j.o)) return false;
    if (j.o !== x.si) {
      x.no.push(j.o);
      e.hilo = 0;
      if (x.vistas < x.pistas.length) x.vistas++;
      if (!--e.quedan) e.fin = e.van.filter((y) => y.hecho).length * 2 >= e.van.length ? 0.5 : 0;
      return true;
    }
    x.hecho = true;
    if (!x.ayuda) e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
    e.puntos += Math.round((x.ayuda ? VALE[x.vistas - 1] / 2 : VALE[x.vistas - 1] + 3 * Math.min(6, e.hilo)) * v);
    if (++e.k === e.van.length) {
      e.fin = 1;
      e.puntos += porSuParte(Math.round(e.quedan * 20 * v) + porRapido(t, VELO[e.nivel].segundos), e.van.filter((y) => y.ayuda).length, e.van.length);
      e.k--;
    }
    return true;
  },
  hechos(e) {
    const suyos = e.van.filter((x) => x.hecho && !x.ayuda);
    return { conocidos: suyos.length, alPrimer: suyos.filter((x) => x.vistas === 1).length, hilo: e.mejorHilo, sinError: sinErrores(e, VELO[e.nivel].fallas - e.quedan, e.van.length) };
  },
});
