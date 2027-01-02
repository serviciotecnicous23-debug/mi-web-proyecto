/**
 * El ludo de siempre (pedido de Luis, 26-dic-2026), con el tablero de cuatro casas y 52 casillas. Anota lo que pasa igual que
 * el parchís (`EvParchis`), así las dos mesas se dibujan con el mismo código (client/src/games/mesa3d/carrera-mesa.ts).
 *
 * - De 2 a 4 jugadores con 4 fichas (o 2, en la partida corta). Con dos, se sientan frente a frente.
 * - Para sacar una ficha de casa hace falta un 6 (o un 1 o un 6, si se eligió la partida rápida).
 * - Cada ficha da la vuelta desde su salida (0) hasta la entrada de su calle (50), sube sus 5 casillas (51–55) y llega a la
 *   meta (56) con el número justo.
 * - Caer donde hay una sola ficha de otro color la manda a su casa. En las 8 casillas seguras no se come y caben todas.
 *   Dos o más fichas juntas del mismo color se cuidan: nadie de otro color puede caer ahí, pero sí pasar.
 * - Con un 6, al comer y al llegar a la meta se vuelve a tirar. Con tres seises seguidos se pierde el turno.
 * - Gana quien mete primero todas sus fichas.
 *
 * Las jugadas: `{ t: "tirar" }` (el dado lo tira el servidor) y `{ f, n }`, la ficha que se mueve y el número del dado.
 */
import type { Verso } from "../ciudad";
import type { AsientoMesa, Azar, JuegoDeMesa, NivelBot, ResultadoMesa } from "../mesa";
import { ANIMA, CASA, EVENTOS_PARCHIS, coloresDe, esMover, esTirar, msDeMover, type EvParchis, type JugadaMover, type JugadaParchis } from "./parchis";

export const LUDO = {
  casillas: 52,
  salida: [0, 13, 26, 39],
  seguras: [0, 8, 13, 21, 26, 34, 39, 47],
  /** La última casilla de la pista de cada color y las de su calle. */
  ultima: 50,
  calle: 5,
  maxTiradas: 1500,
} as const;
export const META_LUDO = LUDO.ultima + LUDO.calle + 1; // 56
export const NOMBRES_LUDO = ["amarillo", "rojo", "azul", "verde"] as const;

export type EstadoLudo = {
  asientos: AsientoMesa[];
  colores: number[];
  nFichas: number;
  /** Con qué números se sale de casa. */
  sale: number[];
  fichas: number[][];
  turno: number;
  fase: "tirar" | "mover" | "fin";
  dado: number | null;
  seises: number;
  ganador: number | null;
  tiradas: number;
  comio: number[];
  comidas: number[];
  ev: number;
  eventos: (EvParchis & { n: number })[];
  animaMs: number;
};
export type VistaLudo = Omit<EstadoLudo, "asientos" | "animaMs">;
type Ocupa = { a: number; f: number };

/** La casilla de la pista (0–51) de una ficha de ese color con ese avance; null si está en casa, en su calle o en la meta. */
export const casillaLudo = (color: number, pos: number): number | null => (pos < 0 || pos > LUDO.ultima ? null : (LUDO.salida[color] + pos) % LUDO.casillas);
const segura = (c: number) => (LUDO.seguras as readonly number[]).includes(c);
const avance = (pos: number) => (pos === CASA ? 0 : pos + 1);

function anotar(e: EstadoLudo, x: EvParchis, ms: number) {
  e.ev += 1;
  e.eventos.push({ ...x, n: e.ev });
  if (e.eventos.length > EVENTOS_PARCHIS) e.eventos.splice(0, e.eventos.length - EVENTOS_PARCHIS);
  e.animaMs += ms;
}
const copiar = (e: EstadoLudo): EstadoLudo => ({ ...e, asientos: e.asientos.map((x) => ({ ...x })), fichas: e.fichas.map((l) => [...l]), comio: [...e.comio], comidas: [...e.comidas], eventos: [...e.eventos], animaMs: 0 });

const enCasilla = (e: EstadoLudo, c: number): Ocupa[] => e.fichas.flatMap((l, a) => l.flatMap((pos, f) => (casillaLudo(e.colores[a], pos) === c ? [{ a, f }] : [])));

type Destino = { hasta: number; come: Ocupa | null };
export function destinoLudo(e: EstadoLudo, a: number, f: number, n: number): Destino | null {
  const pos = e.fichas[a][f];
  if (pos === META_LUDO) return null;
  if (pos === CASA && !e.sale.includes(n)) return null;
  const hasta = pos === CASA ? 0 : pos + n;
  if (hasta > META_LUDO) return null;
  const c = casillaLudo(e.colores[a], hasta);
  if (c === null || segura(c)) return { hasta, come: null };
  const ajenas = enCasilla(e, c).filter((o) => o.a !== a);
  // dos juntas se cuidan
  if (ajenas.some((o) => ajenas.some((p) => p !== o && p.a === o.a))) return null;
  return { hasta, come: ajenas[0] ?? null };
}
type Paso = JugadaMover & { d: Destino };
export function movimientosLudo(e: EstadoLudo, a: number): Paso[] {
  if (e.fase !== "mover" || a !== e.turno || !e.dado) return [];
  const n = e.dado;
  return e.fichas[a].flatMap((_, f) => {
    const d = destinoLudo(e, a, f, n);
    return d ? [{ f, n, d }] : [];
  });
}

const total = (e: EstadoLudo, a: number) => e.fichas[a].reduce((s, p) => s + avance(p), 0);
function terminar(e: EstadoLudo, ganador: number | null) {
  e.fase = "fin";
  e.ganador = ganador ?? e.asientos.reduce((m, _, a) => (total(e, a) > total(e, m) ? a : m), 0);
  anotar(e, { t: "fin", a: e.ganador }, 0);
}
function sigue(e: EstadoLudo, otra: boolean) {
  if (!otra) {
    e.turno = (e.turno + 1) % e.asientos.length;
    e.seises = 0;
  }
  e.fase = "tirar";
  anotar(e, { t: "turno", a: e.turno, otra }, ANIMA.turno);
}
function tirar(e: EstadoLudo, azar: Azar) {
  const a = e.turno, v = 1 + Math.min(5, Math.floor(azar() * 6));
  e.dado = v;
  e.tiradas += 1;
  anotar(e, { t: "dado", a, v }, ANIMA.dado);
  if (e.tiradas >= LUDO.maxTiradas) return terminar(e, null);
  if (v === 6 && ++e.seises >= 3) {
    anotar(e, { t: "tres", a, f: null, desde: null }, ANIMA.enojo);
    return sigue(e, false);
  }
  e.fase = "mover";
  if (!movimientosLudo(e, a).length) {
    anotar(e, { t: "sin", a, v }, ANIMA.sin);
    sigue(e, v === 6);
  }
}
function mover(e: EstadoLudo, a: number, { f, n, d }: Paso) {
  const desde = e.fichas[a][f];
  e.fichas[a][f] = d.hasta;
  anotar(e, { t: "mueve", a, f, desde, hasta: d.hasta, cuenta: { n, tipo: "dado" }, barrera: false }, msDeMover(desde, d.hasta));
  if (d.come) {
    const { a: va, f: vf } = d.come;
    const vdesde = e.fichas[va][vf];
    e.fichas[va][vf] = CASA;
    e.comio[a] += 1;
    e.comidas[va] += 1;
    anotar(e, { t: "come", a, f, victima: va, vf, desde: vdesde }, ANIMA.come);
  }
  if (d.hasta === META_LUDO) {
    const quedan = e.fichas[a].filter((p) => p !== META_LUDO).length;
    anotar(e, { t: "meta", a, f, quedan }, ANIMA.meta);
    if (!quedan) return terminar(e, a);
  }
  sigue(e, n === 6 || !!d.come || d.hasta === META_LUDO);
}

// ---------------------------------------------------------------- la computadora
/** Qué tan fácil es que se coman una ficha de `a` en esa casilla: las ajenas que están de 1 a 6 casillas atrás. */
function riesgo(e: EstadoLudo, a: number, c: number, sin: Ocupa | null = null): number {
  if (segura(c)) return 0;
  let r = 0;
  e.fichas.forEach((l, b) => {
    if (b === a) return;
    l.forEach((pos, f) => {
      const de = sin && sin.a === b && sin.f === f ? null : casillaLudo(e.colores[b], pos);
      if (de === null) return;
      const d = (c - de + LUDO.casillas) % LUDO.casillas;
      if (d >= 1 && d <= 6 && pos + d <= LUDO.ultima) r += 1 / 6;
    });
  });
  return Math.min(1, r);
}
function puntuar(e: EstadoLudo, a: number, m: Paso, nivel: NivelBot): number {
  const desde = e.fichas[a][m.f], { hasta, come } = m.d, color = e.colores[a];
  let v = (hasta - Math.max(0, desde)) * 0.15;
  if (come) v += 60 + avance(e.fichas[come.a][come.f]);
  if (hasta === META_LUDO) v += 55;
  else if (hasta > LUDO.ultima && desde <= LUDO.ultima) v += 28;
  if (desde === CASA) v += 32;
  if (nivel === "facil") return v;
  const c1 = casillaLudo(color, hasta), c0 = casillaLudo(color, desde);
  const peso = (p: number) => 0.6 + avance(p) / 57, k = nivel === "dificil" ? 48 : 30;
  if (c1 !== null) {
    const juntas = e.fichas[a].some((p, f) => f !== m.f && casillaLudo(color, p) === c1);
    if (segura(c1)) v += 13;
    else if (juntas) v += 11;
    else v -= riesgo(e, a, c1, come) * peso(hasta) * k;
  }
  if (c0 !== null) {
    const juntas = e.fichas[a].filter((p, f) => f !== m.f && casillaLudo(color, p) === c0).length;
    if (juntas) v -= juntas === 1 ? riesgo(e, a, c0) * k * 0.8 : 0;
    else v += riesgo(e, a, c0) * peso(desde) * k * 0.7;
  }
  return v;
}
export function botLudo(e: EstadoLudo, a: number, nivel: NivelBot, azar: Azar): JugadaParchis {
  const ms = movimientosLudo(e, a);
  if (!ms.length) return { t: "tirar" };
  const elige = (m: Paso) => ({ f: m.f, n: m.n });
  if (nivel === "facil" && azar() < 0.5 && !ms.some((m) => m.d.come)) return elige(ms[Math.floor(azar() * ms.length)]);
  const ruido = nivel === "facil" ? 14 : nivel === "normal" ? 6 : 1;
  return elige(ms.map((m) => ({ m, v: puntuar(e, a, m, nivel) + azar() * ruido })).reduce((x, y) => (y.v > x.v ? y : x)).m);
}

// ---------------------------------------------------------------- el juego
const VERSO: Verso = { text: "Mirad, pues, con diligencia cómo andéis, no como necios sino como sabios, aprovechando bien el tiempo, porque los días son malos.", ref: "Efesios 5:15-16" };

export const LUDO_MESA: JuegoDeMesa<EstadoLudo, JugadaParchis, VistaLudo> = {
  id: "ludo",
  nombre: "Ludo",
  icono: "🎲",
  corto: "El de siempre: saca tus fichas, da la vuelta al tablero y llévalas a casa.",
  como: [
    "Tira el dado. Para sacar una ficha de tu casa hace falta un 6.",
    "Cada ficha da la vuelta al tablero y sube por la calle de su color hasta el centro, con el número justo.",
    "Si caes donde hay una sola ficha de otro color, vuelve a su casa. En las casillas con aro no se come.",
    "Dos fichas tuyas en la misma casilla se cuidan: nadie puede caer ahí.",
    "Tiras otra vez si sacas un 6, si comes una ficha o si una tuya llega. Con tres seises seguidos pierdes el turno. Gana quien lleva primero todas sus fichas.",
  ],
  verso: VERSO,
  min: 2,
  max: 4,
  modo: "turnos",
  relojMs: 25_000,
  pensarMs: { facil: [500, 1000], normal: [400, 850], dificil: [350, 750] },
  ancha: true,
  opciones: [
    { id: "fichas", nombre: "Fichas de cada uno", valores: [{ id: "4", nombre: "4 (la de siempre)" }, { id: "2", nombre: "2 (más corta)" }], inicial: "4" },
    { id: "salir", nombre: "Para salir de casa", valores: [{ id: "6", nombre: "Con un 6" }, { id: "1", nombre: "Con 1 o 6 (más rápida)" }], inicial: "6" },
  ],
  estadoInicial(asientos, _azar, opciones) {
    const n = asientos.length, nFichas = opciones?.fichas === "2" ? 2 : 4;
    const ceros = () => new Array<number>(n).fill(0);
    return {
      asientos: asientos.map((x) => ({ ...x })), colores: coloresDe(n), nFichas, sale: opciones?.salir === "1" ? [1, 6] : [6],
      fichas: ceros().map(() => new Array<number>(nFichas).fill(CASA)), turno: 0, fase: "tirar", dado: null, seises: 0, ganador: null, tiradas: 0, comio: ceros(), comidas: ceros(),
      ev: 1, eventos: [{ t: "turno", a: 0, otra: false, n: 1 }], animaMs: 600,
    };
  },
  turnoDe: (e) => (e.fase === "fin" ? null : e.turno),
  jugadasValidas(e, a) {
    if (e.fase === "fin" || a !== e.turno) return [];
    return e.fase === "tirar" ? [{ t: "tirar" }] : movimientosLudo(e, a).map(({ f, n }) => ({ f, n }));
  },
  esValida(e, a, j) {
    if (e.fase === "fin" || a !== e.turno) return false;
    if (esTirar(j)) return e.fase === "tirar";
    return esMover(j) && movimientosLudo(e, a).some((x) => x.f === j.f && x.n === j.n);
  },
  aplicar(e0, a, j, azar) {
    if (!this.esValida!(e0, a, j)) return e0;
    const e = copiar(e0);
    if (esTirar(j)) tirar(e, azar);
    else mover(e, a, movimientosLudo(e, a).find((x) => x.f === (j as JugadaMover).f)!);
    return e;
  },
  porQueNo(e, a, j) {
    if (e.fase === "fin") return "La partida terminó.";
    if (a !== e.turno) return "Todavía no es tu turno.";
    if (esTirar(j)) return e.fase === "tirar" ? null : "Ya tiraste: elige la ficha que mueves.";
    if (e.fase === "tirar") return "Primero toca el dado.";
    return this.esValida!(e, a, j) ? null : "Esa ficha no puede moverse con ese número.";
  },
  terminado(e): ResultadoMesa | null {
    if (e.fase !== "fin" || e.ganador === null) return null;
    const g = e.ganador, nombre = e.asientos[g]?.nombre ?? `Asiento ${g + 1}`;
    const enMeta = (a: number) => e.fichas[a].filter((p) => p === META_LUDO).length;
    return {
      ganadores: [g],
      puntos: e.asientos.map((_, a) => total(e, a)),
      detalle: e.asientos.map((_, a) => `${enMeta(a)} de ${e.nFichas} en la meta${e.comio[a] ? ` · comió ${e.comio[a]}` : ""}`),
      titulo: enMeta(g) === e.nFichas ? `¡${nombre} llevó todas sus fichas a la meta!` : `Se acabaron las tiradas: gana ${nombre}, que avanzó más.`,
    };
  },
  vistaPara: ({ asientos: _a, animaMs: _m, ...v }) => v,
  jugadaDeBot: botLudo,
  jugadaPorTiempo: (e, a, azar) => botLudo(e, a, "normal", azar),
  cambiarAsiento: (e, a, nuevo) => ({ ...e, asientos: e.asientos.map((x, i) => (i === a ? { ...nuevo } : x)) }),
  esperaMs: (e) => e.animaMs,
};
