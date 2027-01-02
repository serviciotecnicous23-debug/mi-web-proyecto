/**
 * El mancala (diseños de Luis, 26-dic-2026), con las reglas de Kalah: 6 hoyos por lado, 4 piedras en cada uno y un granero
 * para cada quien. Se toman todas las piedras de un hoyo propio y se siembran de una en una hacia la derecha.
 *
 * - La última en tu granero: siembras otra vez.
 * - La última en un hoyo tuyo que estaba vacío, con piedras enfrente: te llevas las de enfrente y la tuya.
 * - Cuando un lado queda vacío, el otro guarda lo que le queda. Gana quien junta más.
 */
import type { AsientoMesa, Azar, JuegoDeMesa, NivelBot, ResultadoMesa } from "../mesa";

export type LadoMancala = 0 | 1;
/** 0–5: los hoyos del asiento 0; 6: su granero; 7–12: los del asiento 1; 13: su granero. Se siembra subiendo de número. */
export const GRANERO = [6, 13] as const;
export const frente = (i: number) => 12 - i;
export const hoyosDe = (a: LadoMancala) => (a === 0 ? [0, 1, 2, 3, 4, 5] : [7, 8, 9, 10, 11, 12]);

export type UltimaMancala = {
  a: LadoMancala;
  de: number;
  /** Dónde cayó cada piedra, en orden. */
  camino: number[];
  /** El hoyo donde cayó la última y el de enfrente, si hubo captura. */
  captura: [number, number] | null;
  repite: boolean;
  /** Al acabar: los hoyos que se guardan y en qué granero. */
  barrida: { de: number[]; a: LadoMancala } | null;
};
export type EstadoMancala = { h: number[]; turno: LadoMancala; asientos: AsientoMesa[]; ultima: UltimaMancala | null; n: number; fin: boolean };
export type VistaMancala = Omit<EstadoMancala, "asientos">;

/** Siembra desde un hoyo. No mira de quién es el turno: eso lo hace el juego. */
export function siembra(h0: readonly number[], a: LadoMancala, de: number): { h: number[]; ultima: UltimaMancala; fin: boolean } {
  const h = [...h0], ajeno = GRANERO[1 - a], camino: number[] = [];
  let n = h[de], i = de;
  h[de] = 0;
  while (n > 0) {
    i = (i + 1) % 14;
    if (i === ajeno) continue;
    h[i]++;
    camino.push(i);
    n--;
  }
  const mio = hoyosDe(a).includes(i);
  let captura: [number, number] | null = null;
  if (mio && h[i] === 1 && h[frente(i)] > 0) {
    captura = [i, frente(i)];
    h[GRANERO[a]] += h[frente(i)] + 1;
    h[i] = h[frente(i)] = 0;
  }
  let barrida: UltimaMancala["barrida"] = null;
  const vacio = ([0, 1] as const).find((q) => hoyosDe(q).every((k) => h[k] === 0));
  if (vacio !== undefined) {
    const otro = (1 - vacio) as LadoMancala, quedan = hoyosDe(otro).filter((k) => h[k] > 0);
    if (quedan.length) barrida = { de: quedan, a: otro };
    for (const k of quedan) {
      h[GRANERO[otro]] += h[k];
      h[k] = 0;
    }
  }
  return { h, ultima: { a, de, camino, captura, repite: i === GRANERO[a] && vacio === undefined, barrida }, fin: vacio !== undefined };
}

// ---------------------------------------------------------------- la computadora
const CORTE = Symbol("corte");
const valor = (h: readonly number[], a: LadoMancala) => {
  let v = (h[GRANERO[a]] - h[GRANERO[1 - a]]) * 10;
  for (const i of hoyosDe(a)) v += h[i] * 2;
  for (const i of hoyosDe((1 - a) as LadoMancala)) v -= h[i] * 2;
  return v;
};
function busca(h: readonly number[], quien: LadoMancala, hondo: number, a: number, b: number, cuenta: { n: number }): number {
  if (--cuenta.n < 0) throw CORTE;
  if (hondo <= 0) return valor(h, quien);
  // del hoyo más cercano al granero al más lejano: así se prueban antes las que repiten turno
  for (const i of hoyosDe(quien).reverse()) {
    if (!h[i]) continue;
    const s = siembra(h, quien, i);
    const v = s.fin ? (s.h[GRANERO[quien]] - s.h[GRANERO[1 - quien]]) * 100 : s.ultima.repite ? busca(s.h, quien, hondo - 1, a, b, cuenta) : -busca(s.h, (1 - quien) as LadoMancala, hondo - 1, -b, -a, cuenta);
    if (v > a) a = v;
    if (a >= b) break;
  }
  return a;
}
export function mejorMancala(h: readonly number[], a: LadoMancala, nivel: NivelBot, azar: Azar): number {
  const l = hoyosDe(a).filter((i) => h[i] > 0);
  if (l.length <= 1) return l[0] ?? -1;
  if (nivel === "facil" && azar() < 0.42) return l[Math.floor(azar() * l.length)];
  const orden = l.map((i) => ({ i, v: azar() })).sort((x, y) => y.v - x.v), cuenta = { n: nivel === "dificil" ? 120_000 : 20_000 };
  let mejor = orden[0].i;
  try {
    for (let hondo = 1; hondo <= (nivel === "facil" ? 1 : nivel === "normal" ? 4 : 11); hondo++) {
      for (const o of orden) {
        const s = siembra(h, a, o.i);
        o.v = (s.fin ? (s.h[GRANERO[a]] - s.h[GRANERO[1 - a]]) * 100 : s.ultima.repite ? busca(s.h, a, hondo - 1, -Infinity, Infinity, cuenta) : -busca(s.h, (1 - a) as LadoMancala, hondo - 1, -Infinity, Infinity, cuenta)) + azar() * 0.4;
      }
      mejor = orden.sort((x, y) => y.v - x.v)[0].i;
    }
  } catch (e) {
    if (e !== CORTE) throw e;
  }
  return mejor;
}

// ---------------------------------------------------------------- el juego
export const MANCALA: JuegoDeMesa<EstadoMancala, number, VistaMancala> = {
  id: "mancala",
  nombre: "Mancala",
  icono: "🪨",
  corto: "Siembra tus piedras hoyo por hoyo y llena tu granero.",
  como: [
    "Toca uno de tus hoyos: sus piedras se siembran de una en una hacia la derecha, también en tu granero, pero no en el del otro.",
    "Si la última piedra cae en tu granero, siembras otra vez.",
    "Si la última cae en un hoyo tuyo que estaba vacío, te llevas esa y todas las del hoyo de enfrente.",
    "Cuando un lado se queda sin piedras, el otro guarda las que le quedan. Gana quien junta más en su granero.",
  ],
  verso: { text: "Pero esto digo: El que siembra escasamente, también segará escasamente; y el que siembra generosamente, generosamente también segará.", ref: "2 Corintios 9:6" },
  min: 2,
  max: 2,
  modo: "turnos",
  relojMs: 40_000,
  pensarMs: { facil: [700, 1400], normal: [800, 1700], dificil: [1000, 2000] },
  opciones: [{ id: "piedras", nombre: "Piedras en cada hoyo", valores: [{ id: "4", nombre: "4 (la de siempre)" }, { id: "3", nombre: "3 (más corta)" }, { id: "6", nombre: "6 (más larga)" }], inicial: "4" }],
  estadoInicial(asientos, _azar, opciones) {
    const n = opciones?.piedras === "3" ? 3 : opciones?.piedras === "6" ? 6 : 4;
    return { h: Array.from({ length: 14 }, (_, i) => (i === 6 || i === 13 ? 0 : n)), turno: 0, asientos, ultima: null, n: 0, fin: false };
  },
  turnoDe: (e) => (e.fin ? null : e.turno),
  jugadasValidas: (e, a) => (e.fin || a !== e.turno ? [] : hoyosDe(e.turno).filter((i) => e.h[i] > 0)),
  aplicar(e, a, i) {
    if (e.fin || a !== e.turno || !this.jugadasValidas(e, a).includes(i)) return e;
    const s = siembra(e.h, e.turno, i);
    return { ...e, h: s.h, ultima: s.ultima, fin: s.fin, n: e.n + 1, turno: s.ultima.repite ? e.turno : ((1 - e.turno) as LadoMancala) };
  },
  porQueNo(e, a, i) {
    if (e.fin) return "La partida terminó.";
    if (a !== e.turno) return "Todavía no es tu turno.";
    return this.jugadasValidas(e, a).includes(i) ? null : "Toca un hoyo tuyo que tenga piedras.";
  },
  terminado(e): ResultadoMesa | null {
    if (!e.fin) return null;
    const p = GRANERO.map((g) => e.h[g]), nombre = (n: number) => e.asientos[n]?.nombre ?? `Asiento ${n + 1}`;
    const ganadores = p[0] === p[1] ? [] : [p[0] > p[1] ? 0 : 1];
    return { ganadores, puntos: p, detalle: p.map((n) => (n === 1 ? "1 piedra" : `${n} piedras`)), titulo: ganadores.length ? `¡Ganó ${nombre(ganadores[0])}!` : "¡Empate: los dos juntaron lo mismo!" };
  },
  vistaPara: ({ asientos: _a, ...e }) => e,
  jugadaDeBot: (e, a, nivel, azar) => mejorMancala(e.h, a as LadoMancala, nivel, azar),
  jugadaPorTiempo: (e, a, azar) => mejorMancala(e.h, a as LadoMancala, "normal", azar),
  // lo que tarda en verse la siembra (que se va apurando), la lluvia de una captura y el letrero de «otra vez»
  esperaMs({ ultima: u }) {
    if (!u) return 0;
    const k = u.camino.length, siembra = k > 11 ? 1980 + (k - 11) * 120 : k * 235 - 5.5 * k * (k - 1);
    return 680 + siembra + (u.captura ? 2500 : u.repite ? 900 : 0);
  },
};
