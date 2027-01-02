/**
 * El backgammon (diseños de Luis, 26-dic-2026), sin apuestas ni dado de doblar.
 *
 * Cada lado cuenta sus distancias desde su propia salida: 1–6 es su casa, 24 lo más lejos, 25 la barra y 0 las que ya sacó.
 * `f[a][d]` es cuántas fichas tiene el asiento `a` a esa distancia; el punto que para uno está a `d`, para el otro está a `25 - d`.
 *
 * - Se tiran dos dados y se mueve una ficha con cada uno (los dobles se juegan cuatro veces).
 * - No se puede caer donde el otro tiene dos o más. Si tiene una sola, se come y va a la barra; antes de mover otra cosa hay que
 *   entrar las de la barra.
 * - Se usan los dos dados siempre que se pueda; si solo se puede uno, el más grande.
 * - Con las 15 en casa se empiezan a sacar. Gana quien las saca todas.
 *
 * Las jugadas: `{ t: "tirar" }` y `{ d, n }`, la distancia de la ficha y el dado que usa.
 */
import type { AsientoMesa, Azar, JuegoDeMesa, NivelBot, ResultadoMesa } from "../mesa";

export const BARRA = 25;
export type LadoBg = 0 | 1;
/** Las fichas de cada lado por distancia (0 a 25). */
export type FichasBg = [number[], number[]];
export type MoverBg = { d: number; n: number };
export type JugadaBg = { t: "tirar" } | MoverBg;
export type EvBg =
  | { t: "tira"; a: LadoBg; dados: [number, number] }
  | { t: "mueve"; a: LadoBg; d: number; a2: number; come: boolean }
  | { t: "paso"; a: LadoBg }
  | { t: "turno"; a: LadoBg }
  | { t: "gana"; a: LadoBg };
export type EstadoBg = {
  asientos: AsientoMesa[];
  f: FichasBg;
  turno: LadoBg;
  fase: "tirar" | "mover" | "fin";
  dados: [number, number] | null;
  quedan: number[];
  ganador: LadoBg | null;
  tiradas: number;
  ev: number;
  eventos: (EvBg & { n: number })[];
  animaMs: number;
};
export type VistaBg = Omit<EstadoBg, "asientos" | "animaMs">;

const copia = (f: FichasBg): FichasBg => [[...f[0]], [...f[1]]];
export const pipas = (l: readonly number[]) => l.reduce((s, x, d) => s + x * d, 0);

/** ¿Puede ir la ficha que está a `d` con ese dado? */
export function puedeBg(f: FichasBg, a: LadoBg, d: number, n: number): boolean {
  const mias = f[a], suyas = f[1 - a];
  if (!mias[d] || d < 1 || (mias[BARRA] && d !== BARRA)) return false;
  const a2 = d - n;
  if (a2 > 0) return suyas[25 - a2] < 2;
  for (let k = 7; k <= BARRA; k++) if (mias[k]) return false;
  if (a2 === 0) return true;
  for (let k = d + 1; k <= 6; k++) if (mias[k]) return false;
  return true;
}
/** Mueve (en el mismo arreglo) y dice si comió. */
export function mueveBg(f: FichasBg, a: LadoBg, d: number, n: number): boolean {
  const a2 = Math.max(0, d - n), suyas = f[1 - a], come = a2 > 0 && suyas[25 - a2] === 1;
  f[a][d]--;
  f[a][a2]++;
  if (come) {
    suyas[25 - a2] = 0;
    suyas[BARRA]++;
  }
  return come;
}
const sin = (l: readonly number[], n: number) => {
  const i = l.indexOf(n);
  return [...l.slice(0, i), ...l.slice(i + 1)];
};
/** Cuántos dados se pueden llegar a usar. */
function cuantos(f: FichasBg, a: LadoBg, quedan: readonly number[]): number {
  if (!quedan.length) return 0;
  let m = 0;
  for (const n of new Set(quedan))
    for (let d = BARRA; d > 0; d--) {
      if (!puedeBg(f, a, d, n)) continue;
      const g = copia(f);
      mueveBg(g, a, d, n);
      m = Math.max(m, 1 + cuantos(g, a, sin(quedan, n)));
      if (m === quedan.length) return m;
    }
  return m;
}
/** Las jugadas de un paso que valen: solo las que dejan usar la mayor cantidad de dados. */
export function movimientosBg(f: FichasBg, a: LadoBg, quedan: readonly number[]): MoverBg[] {
  const l: (MoverBg & { m: number })[] = [];
  for (const n of new Set(quedan))
    for (let d = BARRA; d > 0; d--) {
      if (!puedeBg(f, a, d, n)) continue;
      const g = copia(f);
      mueveBg(g, a, d, n);
      l.push({ d, n, m: 1 + cuantos(g, a, sin(quedan, n)) });
    }
  const m = Math.max(0, ...l.map((x) => x.m));
  let r = l.filter((x) => x.m === m);
  if (m === 1 && quedan.length === 2 && quedan[0] !== quedan[1]) {
    const grande = Math.max(...r.map((x) => x.n));
    r = r.filter((x) => x.n === grande);
  }
  return r.map(({ d, n }) => ({ d, n }));
}

// ---------------------------------------------------------------- la computadora
/** Todas las maneras de terminar el turno: cómo queda la mesa y el primer paso para llegar. */
function finales(f: FichasBg, a: LadoBg, quedan: readonly number[]): { f: FichasBg; primero: MoverBg }[] {
  const vistos = new Map<string, { f: FichasBg; primero: MoverBg }>(), pasados = new Set<string>();
  const sigue = (g: FichasBg, l: readonly number[], primero: MoverBg | null) => {
    const k = [g[0].join(""), g[1].join(""), l.join("")].join("|");
    if (pasados.has(k)) return;
    pasados.add(k);
    const m = l.length ? (primero ? movimientosDe(g, a, l) : movimientosBg(g, a, l)) : [];
    if (!m.length) {
      if (primero) vistos.set(k, { f: g, primero });
      return;
    }
    for (const j of m) {
      const h = copia(g);
      mueveBg(h, a, j.d, j.n);
      sigue(h, sin(l, j.n), primero ?? j);
    }
  };
  sigue(f, quedan, null);
  return [...vistos.values()];
}
const movimientosDe = (f: FichasBg, a: LadoBg, l: readonly number[]) => [...new Set(l)].flatMap((n) => Array.from({ length: BARRA }, (_, i) => ({ d: BARRA - i, n })).filter((x) => puedeBg(f, a, x.d, n)));

const TIROS = Array.from({ length: 36 }, (_, i) => [Math.floor(i / 6) + 1, (i % 6) + 1] as [number, number]).filter(([x, y]) => x <= y);
/** De 36 tiros, con cuántos le comen una ficha sola que está a esa distancia. */
function leComen(f: FichasBg, a: LadoBg, d: number): number {
  const suyas = f[1 - a], libre = (x: number) => f[a][25 - x] < 2, meta = 25 - d;
  let s = 0;
  for (const [x, y] of TIROS) {
    const pasos = x === y ? [x, x * 2, x * 3, x * 4] : [x, y, x + y];
    const da = pasos.some((k) => {
      const de = meta + k;
      if (de > BARRA || !suyas[de] || (suyas[BARRA] && de !== BARRA)) return false;
      if (x === y) return Array.from({ length: k / x - 1 }, (_, i) => de - x * (i + 1)).every(libre);
      return k !== x + y || libre(de - x) || libre(de - y);
    });
    if (da) s += x === y ? 1 : 2;
  }
  return s;
}
/** Qué tan buena es la mesa para `a` cuando le toca tirar al otro. */
export function valorBg(f: FichasBg, a: LadoBg): number {
  const yo = f[a], el = f[1 - a];
  if (yo[0] === 15) return 100;
  if (el[0] === 15) return -100;
  let v = (pipas(el) - pipas(yo)) / 9 + (yo[0] - el[0]) * 0.12;
  const lejos = (l: number[]) => l.reduce((m, x, d) => (x ? d : m), 0);
  if (lejos(yo) + lejos(el) <= 25) return v * 1.6; // ya se cruzaron: es pura carrera
  let hechasSuyas = 0, seguidas = 0, mayor = 0;
  for (let d = 1; d <= 6; d++) if (el[d] >= 2) hechasSuyas++;
  for (let d = 1; d <= 24; d++) {
    if (yo[d] >= 2) {
      seguidas++;
      mayor = Math.max(mayor, seguidas);
      if (d <= 6) v += d >= 4 ? 0.42 : 0.26;
      else if (d <= 8) v += 0.3;
      else if (d >= 19) v += 0.22;
      if (yo[d] > 4) v -= (yo[d] - 4) * 0.1;
    } else {
      seguidas = 0;
      if (yo[d] === 1) v -= (leComen(f, a, d) / 36) * (0.35 + (25 - d) / 13) * (1 + hechasSuyas * 0.22);
    }
  }
  if (mayor >= 3) v += (mayor - 2) * 0.34;
  let mias = 0;
  for (let d = 1; d <= 6; d++) if (yo[d] >= 2) mias++;
  v += el[BARRA] * (0.45 + mias * 0.24) - yo[BARRA] * (0.45 + hechasSuyas * 0.24);
  return v;
}
export function botBg(e: EstadoBg, a: LadoBg, nivel: NivelBot, azar: Azar): JugadaBg {
  if (e.fase === "tirar") return { t: "tirar" };
  const l = movimientosBg(e.f, a, e.quedan);
  if (l.length <= 1) return l[0] ?? { t: "tirar" };
  if (nivel === "facil" && azar() < 0.35) return l[Math.floor(azar() * l.length)];
  const ruido = nivel === "facil" ? 1.2 : nivel === "normal" ? 0.25 : 0;
  const todos = finales(e.f, a, e.quedan).map((x) => ({ ...x, v: valorBg(x.f, a) + azar() * ruido })).sort((x, y) => y.v - x.v);
  if (nivel !== "dificil" || todos.length < 2) return todos[0].primero;
  // las cinco mejores, mirando qué podría hacer el otro con cada tiro
  const otro = (1 - a) as LadoBg;
  let mejor = todos[0], alto = -Infinity;
  for (const x of todos.slice(0, 5)) {
    let s = 0;
    for (const [p, q] of TIROS) {
      const suyos = finales(x.f, otro, p === q ? [p, p, p, p] : [p, q]);
      s += (p === q ? 1 : 2) * (suyos.length ? -Math.max(...suyos.map((y) => valorBg(y.f, otro))) : x.v);
    }
    if (s > alto) [alto, mejor] = [s, x];
  }
  return mejor.primero;
}

// ---------------------------------------------------------------- el juego
const EVENTOS = 16;
/** Cuánto tarda en verse cada cosa en la mesa (con un poco de sobra): la sala espera eso antes de que siga quien sigue. */
export const ANIMA = { tira: 1160, dobles: 360, mueve: 530, saca: 700, come: 2550, paso: 540, intenta: 790, gana: 300 } as const;
/** Cuando no hay cómo mover: qué ficha chocaría contra qué punto cerrado del otro, con cada dado que salió (lo enseña la mesa). */
export function chocanBg(f: FichasBg, a: LadoBg, dados: readonly number[]): { d: number; cierra: number }[] {
  const ds = f[a][BARRA] ? [BARRA] : Array.from({ length: 24 }, (_, i) => 24 - i).filter((d) => f[a][d]);
  return [...new Set(dados)].flatMap((n) => {
    const d = ds.find((e) => e > n && f[1 - a][25 - e + n] > 1);
    return d === undefined ? [] : [{ d, cierra: 25 - d + n }];
  });
}
function anota(e: EstadoBg, x: EvBg, ms: number) {
  e.ev++;
  e.eventos = [...e.eventos, { ...x, n: e.ev }].slice(-EVENTOS);
  e.animaMs += ms;
}
const INICIO = () => Array.from({ length: 26 }, (_, d) => ({ 24: 2, 13: 5, 8: 3, 6: 5 })[d] ?? 0);
const esTirar = (j: JugadaBg): j is { t: "tirar" } => !!j && typeof j === "object" && "t" in j && j.t === "tirar";
function pasaTurno(e: EstadoBg) {
  e.turno = (1 - e.turno) as LadoBg;
  e.fase = "tirar";
  e.quedan = [];
  anota(e, { t: "turno", a: e.turno }, 0);
}

export const BACKGAMMON: JuegoDeMesa<EstadoBg, JugadaBg, VistaBg> = {
  id: "backgammon",
  nombre: "Backgammon",
  icono: "🎲",
  corto: "Lleva tus quince fichas a casa y sácalas antes que el otro.",
  como: [
    "Tira los dos dados y mueve una ficha con cada uno, siempre hacia tu casa (abajo a la derecha). Con dobles mueves cuatro veces.",
    "No puedes caer donde el otro tiene dos o más. Si tiene una sola, la comes y va a la barra del centro.",
    "Si te comen una, tienes que entrarla antes de mover otra.",
    "Cuando tus quince fichas están en tu casa, empiezas a sacarlas. Gana quien las saca todas primero.",
    "Toca una ficha y luego el lugar que se pone verde. Si la tocas otra vez, se mueve sola con el primer dado.",
  ],
  verso: { text: "La suerte se echa en el regazo; Mas de Jehová es la decisión de ella.", ref: "Proverbios 16:33" },
  min: 2,
  max: 2,
  modo: "turnos",
  relojMs: 45_000,
  pensarMs: { facil: [600, 1200], normal: [600, 1200], dificil: [600, 1200] },
  ancha: true,
  estadoInicial(asientos, azar) {
    const turno = azar() < 0.5 ? 0 : 1;
    return { asientos, f: [INICIO(), INICIO()], turno, fase: "tirar", dados: null, quedan: [], ganador: null, tiradas: 0, ev: 1, eventos: [{ t: "turno", a: turno, n: 1 }], animaMs: 500 };
  },
  turnoDe: (e) => (e.fase === "fin" ? null : e.turno),
  jugadasValidas: (e, a) => (e.fase === "fin" || a !== e.turno ? [] : e.fase === "tirar" ? [{ t: "tirar" }] : movimientosBg(e.f, e.turno, e.quedan)),
  esValida(e, a, j) {
    if (e.fase === "fin" || a !== e.turno || !j || typeof j !== "object") return false;
    if (esTirar(j)) return e.fase === "tirar";
    return e.fase === "mover" && movimientosBg(e.f, e.turno, e.quedan).some((x) => x.d === j.d && x.n === j.n);
  },
  aplicar(e0, a, j, azar) {
    if (!this.esValida!(e0, a, j)) return e0;
    const e: EstadoBg = { ...e0, f: copia(e0.f), animaMs: 0 }, yo = e.turno;
    if (esTirar(j)) {
      const dados: [number, number] = [1 + Math.floor(azar() * 6), 1 + Math.floor(azar() * 6)];
      e.dados = dados;
      e.tiradas++;
      e.quedan = dados[0] === dados[1] ? [dados[0], dados[0], dados[0], dados[0]] : [...dados];
      e.fase = "mover";
      anota(e, { t: "tira", a: yo, dados }, ANIMA.tira + (dados[0] === dados[1] ? ANIMA.dobles : 0));
      if (!movimientosBg(e.f, yo, e.quedan).length) {
        anota(e, { t: "paso", a: yo }, ANIMA.paso + chocanBg(e.f, yo, dados).length * ANIMA.intenta);
        pasaTurno(e);
      }
      return e;
    }
    const { d, n } = j as MoverBg, come = mueveBg(e.f, yo, d, n);
    anota(e, { t: "mueve", a: yo, d, a2: Math.max(0, d - n), come }, come ? ANIMA.come : d <= n ? ANIMA.saca : ANIMA.mueve);
    e.quedan = sin(e.quedan, n);
    if (e.f[yo][0] === 15) {
      e.ganador = yo;
      e.fase = "fin";
      e.quedan = [];
      anota(e, { t: "gana", a: yo }, ANIMA.gana);
    } else if (!movimientosBg(e.f, yo, e.quedan).length) pasaTurno(e);
    return e;
  },
  porQueNo(e, a, j) {
    if (e.fase === "fin") return "La partida terminó.";
    if (a !== e.turno) return "Todavía no es tu turno.";
    if (esTirar(j)) return e.fase === "tirar" ? null : "Ya tiraste: mueve tus fichas.";
    if (e.fase === "tirar") return "Primero tira los dados.";
    if (this.esValida!(e, a, j)) return null;
    return e.f[a][BARRA] ? "Primero entra la ficha que tienes en la barra." : "Esa ficha no puede moverse así.";
  },
  terminado(e): ResultadoMesa | null {
    if (e.ganador === null) return null;
    const g = e.ganador, nombre = e.asientos[g]?.nombre ?? `Asiento ${g + 1}`;
    return { ganadores: [g], puntos: [e.f[0][0], e.f[1][0]], detalle: ([0, 1] as const).map((a) => (a === g ? "¡Sacó sus quince fichas!" : `Sacó ${e.f[a][0]} de 15`)), titulo: `¡Ganó ${nombre}!` };
  },
  vistaPara: ({ asientos: _a, animaMs: _m, ...v }) => v,
  jugadaDeBot: (e, a, nivel, azar) => botBg(e, a as LadoBg, nivel, azar),
  jugadaPorTiempo: (e, a, azar) => botBg(e, a as LadoBg, "normal", azar),
  cambiarAsiento: (e, a, nuevo) => ({ ...e, asientos: e.asientos.map((x, i) => (i === a ? { ...nuevo } : x)) }),
  esperaMs: (e) => e.animaMs,
};
