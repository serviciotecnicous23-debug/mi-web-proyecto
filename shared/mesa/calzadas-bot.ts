/**
 * Cómo piensa la computadora en «Restaurador de calzadas». No hace trampa: el terreno cubierto no está en la mesa, así que antes de
 * explorar solo cuenta lo que queda en la bolsa, como cualquiera que juega.
 *
 * Imagina su turno jugada por jugada, se queda con las mejores maneras de seguir y vuelve a imaginar desde ahí. El tope es por
 * cantidad de mesas imaginadas, no por tiempo: piensa igual en un teléfono lento y no lo traba. Lo que vale una mesa son sus puntos
 * más lo que suele dar, de ahí al final, cada cosa que ya tiene (`PESOS`, afinados jugando miles de partidas con
 * scripts/juegos/mide-calzadas.ts).
 */
import type { Azar, NivelBot } from "../mesa";
import { ENCARGOS, cupo, esPueblo, jugadasDe, llega, masDe, mueve, puntosDe, quienJuega, rinde, rutas, seConstruye, type Mesa } from "./calzadas";
import { mapaPara } from "./calzadas-mapa";

/** Lo que se mira en una mesa, en el orden de `PESOS`. */
export const RASGOS = ["bienes, hasta 4", "de 5 a 8", "de 9 en adelante", "disparejos", "cosecha", "cosecha si llueve", "casas", "aldeas", "con calzada", "con calzada si llueve", "sitios libres", "lugares por explorar", "regiones ganadas", "por uno", "empatadas", "perdidas", "encargos libres", "encargos tomados", "calzadas mías en caminos a 4 trabajos o menos", "en los más largos", "pueblos a 5 o 6 trabajos", "pueblos que uno en este turno", "calzadas mías en esos"];
/** Cuánto vale cada rasgo al acabar el turno, según los turnos que le quedan después (de 0 a 4). */
export const PESOS: number[][] = [
  [0, 0, 0, 0, 0, 0, 0.7, 1.25, 0.5, 0.5, 0.13, 0.03, 3.2, 3.15, 1.9, 1.1, 0, 0, 0, 0, 0, 0, 0],
  [0.82, 0.43, -0.5, -0.15, 0.4, 0.4, 0.65, 0.6, 0.15, 0, 0.35, 0.1, 3.4, 3.1, 2.2, 0.87, 3.35, 2.65, 0.7, 0.4, 0, 2, 1.6],
  [0.93, 0.3, -0.5, 0, 1.3, 0.4, 2.1, 2.7, 0.6, 0, 0.7, 0.3, 1.9, 1.65, 1.45, 0.73, 5.3, 4.1, 1.4, 0.8, 0.2, 2.5, 1.8],
  [2.36, 0.5, 0, 0, 1.8, 0.45, 3.4, 6.8, 1, 0, 0.3, 0.1, 1.7, 1.8, 1.35, 0.7, 6.3, 2.8, 1.6, 1, 0.3, 2.5, 1.8],
  [3.4, 1.5, 0, -1, 4, 0.5, 5.5, 12, 1.1, 0, 1.2, 0.15, 0.8, 2.2, 1.4, 1.5, 4.6, 1, 2.1, 1.2, 0.3, 2.5, 1.8],
];
/** Qué tan seguido llueve: una fila por cuántas personas faltan por jugar y, en ella, por los bienes que le faltan a la etapa. */
export const LLUVIA = [[1, 0], [1, 0.95, 0.2, 0.07], [1, 0.99, 0.75, 0.35, 0.2], [1, 0.99, 0.95, 0.6, 0.45, 0.35], [1, 0.98, 0.95, 0.87, 0.5, 0.45, 0.4]];

const pesan = new Int16Array(20), v = new Float64Array(RASGOS.length);
/** Los rasgos de la mesa para `a` (siempre en el mismo arreglo). */
export function rasgos(e: Mesa, a: number): Float64Array {
  const M = mapaPara(e.orden.length), n = e.orden.length, b = e.bienes[a], T = b[0] + b[1] + b[2];
  v.fill(0);
  pesan.fill(0);
  v[0] = Math.min(T, 4);
  v[1] = Math.min(Math.max(T - 4, 0), 4);
  v[2] = Math.max(T - 8, 0);
  v[3] = Math.max(b[0], b[1], b[2]) - Math.min(b[0], b[1], b[2]);
  for (let h = 0; h < M.n; h++) {
    const d = e.casa[h];
    if (d >= 0) {
      pesan[M.region[h] * n + d] += e.alto[h];
      if (d !== a) continue;
      v[4] += rinde(e, h);
      v[e.alto[h] === 2 ? 7 : 6]++;
      if (e.via[h] >= 0) v[8] += e.alto[h];
    } else if (h !== M.centro && seConstruye(e, h) && llega(e, h)) v[e.terreno[h] < 0 ? 11 : 10]++;
  }
  v[10] = Math.min(v[10], 4);
  v[11] = Math.min(v[11], 3);
  const l = LLUVIA[quienJuega(e) === a ? n - 1 - e.van : n - e.van], llueve = e.llueve ? 1 : l[Math.min(l.length - 1, cupo(e) - e.obra)];
  v[5] = v[4] * llueve;
  v[9] = v[8] * llueve;
  for (let r = 0; r < 5; r++) {
    const mio = pesan[r * n + a];
    if (!mio) continue;
    let o = 0;
    for (let i = 0; i < n; i++) if (i !== a && pesan[r * n + i] > o) o = pesan[r * n + i];
    v[mio > o + 1 ? 12 : mio > o ? 13 : mio === o ? 14 : 15]++;
  }
  e.encargos.forEach((id, i) => {
    if (e.cumplidos[i].includes(a)) return;
    const va = ENCARGOS[id].lleva(e, a) / ENCARGOS[id].meta;
    v[e.cumplidos[i].length ? 17 : 16] += va * va;
  });
  // los pueblos que faltan: lo que queda del camino y lo que ya puso ahí; con 4 trabajos o menos, lo une quien juega después
  const r = rutas(e, a), quedan = quienJuega(e) === a ? e.trabajos : 0;
  for (const p of M.pueblos) {
    if (e.via[p] >= 0) continue;
    const f = r.trabajos(p);
    let mias = 0;
    for (let h = p; h !== M.centro; h = r.viene[h]) mias += +(e.via[h] === a);
    if (f <= quedan) (v[21]++, (v[22] += mias));
    else if (f <= 4) v[18] += mias;
    else (v[19] += mias), (v[20] += +(f <= 6));
  }
  return v;
}
/** Con cuántos puntos se espera que termine `a`, si le quedan esos turnos. */
export function valor(e: Mesa, a: number, turnos: number): number {
  let s = puntosDe(e, a);
  if (e.fin) return s;
  const w = PESOS[turnos], x = rasgos(e, a);
  for (let i = 0; i < w.length; i++) s += w[i] * x[i];
  return s;
}

/** `ancho`: con cuántas maneras de seguir se queda en cada paso, y de cuántas que empiecen igual; `hondo`: cuántas jugadas imagina. */
export type Nivel = { ancho: number; iguales: number; hondo: number; tope: number; ruido: number; /** Lo que le gusta de más cada jugada (para medir otras maneras de jugar). */ gusto?: (j: string, e: Mesa) => number };
export const NIVELES: Record<NivelBot, Nivel> = {
  facil: { ancho: 1, iguales: 1, hondo: 1, tope: 200, ruido: 18 },
  normal: { ancho: 3, iguales: 3, hondo: 2, tope: 600, ruido: 0 },
  dificil: { ancho: 14, iguales: 3, hondo: 6, tope: 2500, ruido: 0 },
};
/** Lo que vale un trabajo sin usar mientras sigue el turno. */
const TRABAJO = 1.5;
/** Entre jugadas que valen lo mismo escoge al azar: si no, al empezar se iría siempre al norte, que es donde empieza la lista. */
const PAREJAS = 0.02;
/** Las mesas que imaginó la última vez. */
export const cuentas = { mesas: 0 };

export function piensa(e: Mesa, N: Nivel, azar: Azar): string {
  const a = quienJuega(e), turno = e.cosecha * 9 + e.van, turnos = e.cosechas - e.cosecha;
  type Idea = { e: Mesa; v: number; primera: string; hechas: string };
  const sigue = (x: Mesa) => !x.fin && x.cosecha * 9 + x.van === turno;
  const nota = (x: Mesa) => (cuentas.mesas++, valor(x, a, turnos) + (sigue(x) ? TRABAJO * x.trabajos : 0));
  cuentas.mesas = 0;
  let ideas: Idea[] = [{ e, v: 0, primera: "", hechas: "" }];
  for (let k = 0; k < N.hondo; k++) {
    const l: Idea[] = [];
    let vivas = 0;
    for (const x of ideas) {
      if (!sigue(x.e) || cuentas.mesas > N.tope) {
        l.push(x);
        continue;
      }
      vivas++;
      const ayuda = "o" + masDe(x.e.bienes[a]), bolsa = x.e.bolsa, quedan = bolsa.reduce((s, q) => s + q, 0);
      for (const j of jugadasDe(x.e)) {
        // si ayuda, es con el bien que más tiene
        if (j[0] === "o" && j !== ayuda) continue;
        let f = x.e, v = 0;
        if (j[0] === "x" && !esPueblo(x.e, +j.slice(1))) {
          // el promedio de lo que puede salir, y sigue imaginando con lo más probable
          let mas = -1;
          for (let t = 0; t < 5; t++) {
            if (!bolsa[t]) continue;
            const y = mueve(x.e, j, t);
            v += (bolsa[t] / quedan) * nota(y);
            if (bolsa[t] > mas) [mas, f] = [bolsa[t], y];
          }
        } else {
          f = mueve(x.e, j, 0);
          v = nota(f);
        }
        v += (azar() - 0.5) * (N.ruido || PAREJAS) + (N.gusto?.(j, x.e) ?? 0);
        l.push({ e: f, v, primera: x.primera || j, hechas: j === "f" ? x.hechas + "f" : `${x.hechas} ${j}`.split(" ").sort().join(" ") });
      }
    }
    if (!vivas) break;
    l.sort((p, q) => q.v - p.v);
    // las mismas jugadas en otro orden dejan la misma mesa: con una basta
    const vistas = new Set<string>(), por: Record<string, number> = {};
    ideas = [];
    for (const x of l) {
      if (vistas.has(x.hechas) || (por[x.primera] ?? 0) >= N.iguales) continue;
      vistas.add(x.hechas);
      por[x.primera] = (por[x.primera] ?? 0) + 1;
      if (ideas.push(x) >= N.ancho) break;
    }
  }
  return ideas[0].primera || "f";
}
export const mejorJugada = (e: Mesa, nivel: NivelBot, azar: Azar) => piensa(e, NIVELES[nivel], azar);
