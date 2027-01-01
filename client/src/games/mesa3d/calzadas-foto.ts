/** Lo que se va viendo de una partida de «Restaurador de calzadas» mientras se cuentan sus eventos: así la casa sale cuando se levanta, y no antes. */
import { FUENTE, DESIERTO, PUEBLO, type Bienes } from "@shared/mesa/calzadas-mapa";
import { ALDEAS, CASAS, ENCARGO, EXPLORAR, FIESTA, OBRA, PUEBLOS, REGION, REGLAS, VIAS, cupo, pago, type EvCalzadas, type Mesa, type VistaCalzadas } from "@shared/mesa/calzadas";

export const fotoDe = ({ ev: _n, eventos: _e, ...m }: VistaCalzadas): Mesa => m;
const con = <T,>(l: readonly T[], i: number, x: T) => l.map((y, k) => (k === i ? x : y));
const mas = (a: readonly number[], b: readonly number[], s = 1) => a.map((v, i) => v + s * b[i]);

/** La foto después de un evento (al terminar todos, la pantalla se pone igual que la partida de verdad). */
export function avanzaFoto(f: Mesa, ev: EvCalzadas): Mesa {
  const puntos = (a: number, de: number, v: number) => con(f.cuenta, a, con(f.cuenta[a], de, f.cuenta[a][de] + v));
  const trabaja = { trabajos: f.trabajos - 1 };
  switch (ev.t) {
    case "turno": return { ...f, van: f.orden.indexOf(ev.a), cosecha: ev.c, trabajos: REGLAS.trabajos };
    case "explora": return {
      ...f, ...trabaja, terreno: con(f.terreno, ev.h, ev.k), bolsa: ev.k === PUEBLO ? f.bolsa : con(f.bolsa, ev.k, f.bolsa[ev.k] - 1), exploro: con(f.exploro, ev.a, f.exploro[ev.a] + 1),
      bienes: ev.b === null ? f.bienes : con(f.bienes, ev.a, con(f.bienes[ev.a], ev.b, f.bienes[ev.a][ev.b] + 1)), cuenta: ev.k === FUENTE || ev.k === DESIERTO ? puntos(ev.a, EXPLORAR, REGLAS.deHallazgo) : f.cuenta,
    };
    case "calzada": return { ...f, ...trabaja, via: con(f.via, ev.h, ev.a), cuenta: puntos(ev.a, VIAS, REGLAS.deCalzada) };
    case "pueblo": return { ...f, cuenta: f.cuenta.map((c, a) => con(c, PUEBLOS, c[PUEBLOS] + ev.p[a])) };
    case "casa": {
      const bienes = con(f.bienes, ev.a, [...(pago(f.bienes[ev.a], REGLAS.casa) ?? f.bienes[ev.a])]);
      return {
        ...f, ...trabaja, casa: con(f.casa, ev.h, ev.a), alto: con(f.alto, ev.h, 1), cuenta: puntos(ev.a, CASAS, REGLAS.deCasa + (f.terreno[ev.h] === DESIERTO ? REGLAS.deDesierto : 0)),
        bienes: ev.q === null || ev.b === null ? bienes : con(bienes, ev.q, con(bienes[ev.q], ev.b, bienes[ev.q][ev.b] + 1)),
      };
    }
    case "aldea": return { ...f, ...trabaja, alto: con(f.alto, ev.h, 2), cuenta: puntos(ev.a, ALDEAS, REGLAS.deAldea), bienes: con(f.bienes, ev.a, [...(pago(f.bienes[ev.a], REGLAS.aldea) ?? f.bienes[ev.a])]) };
    case "ayuda": return {
      ...f, obra: f.obra + 1, bienes: con(f.bienes, ev.a, con(f.bienes[ev.a], ev.b, f.bienes[ev.a][ev.b] - 1)), cuenta: puntos(ev.a, OBRA, ev.p),
      ...(ev.p ? { ayudo: con(f.ayudo, ev.a, true), veces: con(f.veces, ev.a, f.veces[ev.a] + 1) } : {}),
    };
    case "etapa": return { ...f, obra: f.obra - cupo(f), etapa: f.etapa + 1, llueve: true };
    case "encargo": return { ...f, cumplidos: con(f.cumplidos, ev.i, [...f.cumplidos[ev.i], ev.a]), cuenta: puntos(ev.a, ENCARGO, ev.p) };
    case "cosecha": return { ...f, bienes: f.bienes.map((b, a) => mas(b, ev.g[a]) as Bienes), cosecha: ev.c + 1, van: 0, llueve: false, ayudo: f.ayudo.map(() => false), orden: [...f.orden.slice(1), f.orden[0]] };
    case "sobra": return { ...f, obra: f.obra + ev.g.reduce((s, v) => s + v, 0), bienes: f.bienes.map(() => [0, 0, 0]) };
    case "region": return { ...f, cuenta: f.cuenta.map((c, a) => con(c, REGION, c[REGION] + ev.p[a])) };
    case "fiesta": return { ...f, cuenta: f.cuenta.map((c, a) => con(c, FIESTA, c[FIESTA] + ev.p[a])) };
    case "fin": return { ...f, van: f.orden.length, trabajos: REGLAS.trabajos, fin: true };
  }
}
/** Dónde pasó un evento, y de dónde sale. */
export const lugarDe = (ev: EvCalzadas) => ("h" in ev ? ev.h : null);
