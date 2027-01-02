/**
 * Mide «Los viajes de Pablo» (shared/arcade/viajes.ts) con tres timoneles: uno bueno, uno como cualquiera y uno torpe.
 *   node --import tsx scripts/juegos/mide-viajes.ts [0 bueno | 1 normal | 2 torpe] [facil | normal | dificil]
 * Dice cuántas veces llega cada uno a cada viaje y qué junta: con eso se ponen las casas de cada ciudad y las estrellas.
 */
import { pathToFileURL } from "node:url";
import { RUTA, VIAJE, ZARPA, type Cosa, type EstadoViaje } from "../../shared/arcade/viajes";
import type { NivelBot } from "../../shared/mesa";

const ent = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
/** `vista`: cuánto mira adelante · `tarda`: cada cuántos cuadros decide · `torpe`: cuánto se equivoca · `ve`: cuánto se aparta de lo malo. */
export type Timonel = { vista: number; tarda: number; torpe: number; ve: number };
export const TIMONELES: [string, Timonel][] = [["bueno", { vista: 34, tarda: 6, torpe: 0.25, ve: 0.3 }], ["normal", { vista: 24, tarda: 20, torpe: 0.9, ve: 0.15 }], ["torpe", { vista: 15, tarda: 36, torpe: 1.8, ve: 0 }]];
const VALE: Partial<Record<Cosa["t"], number>> = { l: 3, g: 11, c: 12, v: 12, d: 2, r: -28, t: -20, n: -28, a: -7, m: -8 };

/** Prueba a dónde llevar el dedo: corre el barco hacia allá y mira qué toma y con qué choca. */
export function timon(e: EstadoViaje, { vista, ve }: Timonel): number {
  let mejor = -1e9, va = e.va;
  const l = e.cosas.filter((c) => !c.ya && c.s >= e.s - 3 && c.s <= e.s + vista);
  for (let q = -6; q <= 6; q += 0.75) {
    let u = e.u, vu = e.vu, s = e.s, n = -Math.abs(q - e.va) * 0.2;
    const ya = new Set<Cosa>();
    for (let f = 0; f < 200 && s < e.s + vista; f++) {
      vu = ent((vu + ent((q - u) * 1.15 - vu * 0.12, -0.62, 0.62)) * 0.94, -9.5, 9.5);
      u = ent(u + vu / 60, -RUTA.medio, RUTA.medio);
      s += e.v / 60;
      for (const c of l) {
        if (ya.has(c)) continue;
        const ds = c.s - s, lejos = Math.max(0, Math.abs(ds) - RUTA.largo), du = Math.abs((c.t === "n" ? c.u0 + c.a * ds * 0.17 : c.u) - u), peso = 1 - (s - e.s) / (vista * 1.25);
        if (c.t === "o" || c.t === "y") {
          if (ds > (c.t === "o" ? 0.4 : 1.2)) continue;
          ya.add(c);
          n += c.t === "o" ? (du > c.r - 0.3 ? -30 * peso : 4) : du < c.r + 0.7 ? -26 * peso : 0;
          continue;
        }
        const malo = VALE[c.t]! < 0, toca = RUTA.manga + c.r * (malo ? 0.86 : 1.15) + (malo ? ve : 0);
        if (lejos * lejos + du * du > toca * toca) continue;
        ya.add(c);
        n += VALE[c.t]! * peso;
      }
    }
    if (n > mejor) (mejor = n), (va = q);
  }
  return va;
}
/** La mano de un timonel, cuadro por cuadro. En el puerto zarpa enseguida. */
export function mano(t: Timonel, semilla: number): (e: EstadoViaje) => number {
  let m = 101, r = semilla;
  const az = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  return (e) => {
    if (e.muelle !== null) return ZARPA;
    if (e.n % t.tarda === 0) m = ent(Math.round(((timon(e, t) + (az() - 0.5) * 2 * t.torpe) / RUTA.medio) * 100) + 101, 1, 201);
    return m;
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [nombre, t] = TIMONELES[Number(process.argv[2] ?? 1)], fijo = process.argv[3] as NivelBot | undefined, ks = ["luces", "casas", "ciudades", "vientos", "amigos", "sinGolpe", "racha", "golpes", "marca"];
  for (let v = 1; v <= 8; v++) {
    const nivel = fijo ?? (v < 3 ? "facil" : "normal"), l = [1, 2, 3, 4, 5].map((k) => {
      const e = VIAJE.empezar({ semilla: k * 4241, nivel, opciones: { viaje: String(v) } }) as EstadoViaje, m = mano(t, k * 4241);
      while (e.fin === null && e.n < 54000) VIAJE.cuadro(e, m(e)), (e.sucesos.length = 0);
      return { ...VIAJE.hechos(e), seg: Math.round(e.n / 60) } as Record<string, number>;
    });
    console.log(nombre, nivel, v, "llega", l.filter((h) => h.gano === 1).length + "/5", l.map((h) => h.seg).join(",") + " s |", ks.map((k) => `${k} ${l.map((h) => h[k] ?? "-").join(",")}`).join(" | "));
  }
}
