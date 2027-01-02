/**
 * El reversi (diseños de Luis, 26-dic-2026): tablero de 8 por 8 y fichas de dos caras. Al poner una ficha, las del otro que
 * quedan encerradas en línea se voltean. Quien no puede poner, pasa solo; gana quien tiene más fichas al final.
 * La computadora busca con alfa-beta (esquinas, orillas y movilidad) y al final cuenta exacto.
 */
import type { AsientoMesa, Azar, JuegoDeMesa, NivelBot, ResultadoMesa } from "../mesa";

export type LadoReversi = 0 | 1;
/** null: vacía. La casilla (fila, columna) es `fila * 8 + columna`, con la fila 0 arriba. */
export type CasillaReversi = LadoReversi | null;
export type UltimaReversi = { i: number; quien: LadoReversi; volteadas: number[]; paso: boolean };
export type EstadoReversi = { t: CasillaReversi[]; turno: LadoReversi; asientos: AsientoMesa[]; ultima: UltimaReversi | null; fin: boolean };
export type VistaReversi = { t: CasillaReversi[]; turno: LadoReversi; ultima: UltimaReversi | null; cuenta: [number, number]; fin: boolean };

const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]] as const;

/** Las fichas que se voltean si `quien` pone en `i` (vacío: no se puede). En orden, de la más cercana a la más lejana. */
export function voltea(t: readonly CasillaReversi[], i: number, quien: LadoReversi): number[] {
  if (t[i] !== null) return [];
  const todas: number[] = [], f0 = i >> 3, c0 = i & 7;
  for (const [df, dc] of DIRS) {
    let f = f0 + df, c = c0 + dc, n = 0;
    while (f >= 0 && f < 8 && c >= 0 && c < 8 && t[f * 8 + c] === 1 - quien) {
      f += df;
      c += dc;
      n++;
    }
    if (!n || f < 0 || f > 7 || c < 0 || c > 7 || t[f * 8 + c] !== quien) continue;
    for (let k = 1; k <= n; k++) todas.push((f0 + df * k) * 8 + c0 + dc * k);
  }
  return todas;
}
export const validasReversi = (t: readonly CasillaReversi[], quien: LadoReversi) => t.flatMap((x, i) => (x === null && voltea(t, i, quien).length ? [i] : []));
export const cuentaReversi = (t: readonly CasillaReversi[]): [number, number] => [t.filter((x) => x === 0).length, t.filter((x) => x === 1).length];

function pon(t: readonly CasillaReversi[], i: number, quien: LadoReversi, v = voltea(t, i, quien)): CasillaReversi[] {
  const b = [...t];
  b[i] = quien;
  for (const k of v) b[k] = quien;
  return b;
}

// ---------------------------------------------------------------- la computadora
const CUARTO = [[120, -22, 18, 6], [-22, -44, -4, -3], [18, -4, 12, 3], [6, -3, 3, 2]];
const PESO = Array.from({ length: 64 }, (_, i) => CUARTO[Math.min(i >> 3, 7 - (i >> 3))][Math.min(i & 7, 7 - (i & 7))]);
/** Junto a cada esquina hay tres casillas malas… mientras la esquina esté vacía. */
const ESQUINAS: [number, number[]][] = [[0, [1, 8, 9]], [7, [6, 14, 15]], [56, [48, 49, 57]], [63, [54, 55, 62]]];

function valor(t: readonly CasillaReversi[], yo: LadoReversi, mias: number): number {
  let v = mias * 4;
  for (let i = 0; i < 64; i++) if (t[i] !== null) v += t[i] === yo ? PESO[i] : -PESO[i];
  for (const [e, junto] of ESQUINAS) if (t[e] !== null) for (const k of junto) if (t[k] !== null) v += (t[k] === yo ? 1 : -1) * (12 - PESO[k]);
  return v;
}
const CORTE = Symbol("corte");
function negamax(t: CasillaReversi[], quien: LadoReversi, hondo: number, a: number, b: number, paso: boolean, cuenta: { n: number }): number {
  if (--cuenta.n < 0) throw CORTE;
  const l = validasReversi(t, quien);
  if (!l.length) {
    if (!paso) return -negamax(t, (1 - quien) as LadoReversi, hondo, -b, -a, true, cuenta);
    const [x, y] = cuentaReversi(t);
    return (quien === 0 ? x - y : y - x) * 1000;
  }
  if (hondo <= 0) return valor(t, quien, l.length);
  l.sort((x, y) => PESO[y] - PESO[x]);
  for (const i of l) {
    const v = -negamax(pon(t, i, quien), (1 - quien) as LadoReversi, hondo - 1, -b, -a, false, cuenta);
    if (v > a) a = v;
    if (a >= b) break;
  }
  return a;
}
export function mejorReversi(t: CasillaReversi[], quien: LadoReversi, nivel: NivelBot, azar: Azar): number {
  const l = validasReversi(t, quien);
  if (l.length <= 1) return l[0] ?? -1;
  if (nivel === "facil" && azar() < 0.4) return l[Math.floor(azar() * l.length)];
  const vacias = t.filter((x) => x === null).length, tope = nivel === "facil" ? 1 : nivel === "normal" ? 3 : 7;
  const cuenta = { n: nivel === "dificil" ? 26_000 : 9_000 };
  const orden = l.map((i) => ({ i, v: PESO[i] + azar() }));
  let mejor = orden.sort((x, y) => y.v - x.v)[0].i;
  // cada vuelta mira más hondo; si se acaba la cuenta, vale la vuelta anterior
  const hondos = nivel === "dificil" && vacias <= 9 ? [3, vacias] : Array.from({ length: tope }, (_, k) => k + 1);
  try {
    for (const h of hondos) {
      let a = -Infinity;
      // lo descartado vuelve con el valor de la mejor: solo cuenta lo que la supera
      for (const o of orden) {
        o.v = -negamax(pon(t, o.i, quien), (1 - quien) as LadoReversi, h - 1, -Infinity, -a, false, cuenta);
        if (o.v > a) a = o.v;
      }
      mejor = orden.sort((x, y) => y.v - x.v)[0].i;
    }
  } catch (e) {
    if (e !== CORTE) throw e;
  }
  return mejor;
}

// ---------------------------------------------------------------- el juego
const INICIO: CasillaReversi[] = Array.from({ length: 64 }, (_, i) => (i === 27 || i === 36 ? 1 : i === 28 || i === 35 ? 0 : null));

export const REVERSI: JuegoDeMesa<EstadoReversi, number, VistaReversi> = {
  id: "reversi",
  nombre: "Reversi",
  icono: "⚫",
  corto: "Encierra las fichas del otro y voltéalas a tu color.",
  como: [
    "Pon tu ficha de modo que una o más del otro queden encerradas en línea entre dos tuyas: de lado, de arriba abajo o en diagonal.",
    "Todas las que encierras se voltean a tu color. Si no encierras ninguna, ahí no se puede poner.",
    "Si no tienes dónde poner, pasas y juega el otro.",
    "Cuando nadie puede poner más, gana quien tiene más fichas. Las esquinas nunca se voltean: valen mucho.",
  ],
  verso: { text: "De modo que si alguno está en Cristo, nueva criatura es; las cosas viejas pasaron; he aquí todas son hechas nuevas.", ref: "2 Corintios 5:17" },
  min: 2,
  max: 2,
  modo: "turnos",
  relojMs: 45_000,
  pensarMs: { facil: [800, 1500], normal: [900, 1900], dificil: [1100, 2300] },
  estadoInicial: (asientos) => ({ t: [...INICIO], turno: 0, asientos, ultima: null, fin: false }),
  turnoDe: (e) => (e.fin ? null : e.turno),
  jugadasValidas: (e, a) => (e.fin || a !== e.turno ? [] : validasReversi(e.t, e.turno)),
  aplicar(e, a, i) {
    if (e.fin || a !== e.turno || !Number.isInteger(i) || i < 0 || i > 63) return e;
    const v = voltea(e.t, i, e.turno);
    if (!v.length) return e;
    const t = pon(e.t, i, e.turno, v), otro = (1 - e.turno) as LadoReversi;
    const suyas = validasReversi(t, otro).length > 0, mias = suyas || validasReversi(t, e.turno).length > 0;
    return { ...e, t, turno: suyas ? otro : e.turno, ultima: { i, quien: e.turno, volteadas: v, paso: !suyas && mias }, fin: !mias };
  },
  porQueNo(e, a, i) {
    if (e.fin) return "La partida terminó.";
    if (a !== e.turno) return "Todavía no es tu turno.";
    return this.jugadasValidas(e, a).includes(i) ? null : "Ahí no encierras ninguna ficha.";
  },
  terminado(e): ResultadoMesa | null {
    if (!e.fin) return null;
    const c = cuentaReversi(e.t), nombre = (n: number) => e.asientos[n]?.nombre ?? `Asiento ${n + 1}`;
    const ganadores = c[0] === c[1] ? [] : [c[0] > c[1] ? 0 : 1];
    return { ganadores, puntos: c, detalle: c.map((n) => (n === 1 ? "1 ficha" : `${n} fichas`)), titulo: ganadores.length ? `¡Ganó ${nombre(ganadores[0])}!` : "¡Empate a fichas!" };
  },
  vistaPara: ({ asientos: _a, ...e }) => ({ ...e, cuenta: cuentaReversi(e.t) }),
  jugadaDeBot: (e, a, nivel, azar) => mejorReversi(e.t, a as LadoReversi, nivel, azar),
  jugadaPorTiempo: (e, a, azar) => mejorReversi(e.t, a as LadoReversi, "normal", azar),
  // lo que tarda en verse la jugada (la ola llega hasta la más lejana; en una esquina, el brillo de los bordes) y en leerse lo que se dijo
  esperaMs({ ultima: u }) {
    if (!u) return 0;
    const lejos = Math.max(...u.volteadas.map((s) => Math.max(Math.abs((s & 7) - (u.i & 7)), Math.abs((s >> 3) - (u.i >> 3))))), grande = u.volteadas.length > 5, esquina = (u.i & 7) % 7 === 0 && (u.i >> 3) % 7 === 0;
    return Math.max(esquina ? 1820 : 0, (grande ? 2550 : 1130) + lejos * (grande ? 130 : 100)) + (u.paso ? (grande ? 1840 : 1570) : 0);
  },
};
