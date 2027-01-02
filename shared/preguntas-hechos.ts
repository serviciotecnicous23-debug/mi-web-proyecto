/**
 * Lo que queda de una partida de «Las doce tribus» o de «Esgrima bíblica» para su camino (shared/mesa/caminos.ts). Cada pregunta
 * deja una nota, y de las notas salen los hechos: lo mismo en un aparato (shared/preguntas-local.ts) que en las salas en línea
 * (server/juegos-grupo.ts).
 */
import type { ClaseAyuda, LoDeCada } from "./tribus";
import type { Hechos } from "./mesa/avance";

/** Contestar así de pronto es ir «como el relámpago» (ms). */
export const PRONTO = { tribus: 7000, esgrima: 8000 } as const;

/**
 * De quién era el turno, quién se llevó la pregunta y si fue robándola, cuánto tardó y la ayuda que se usó (la de quien la ganó).
 * `otras`: cuando contestan todas a la vez, las que también acertaron sin ser su turno.
 */
export type NotaTribus = { turno: number; gano: number | null; robo: boolean; ms: number; ayuda: ClaseAyuda | null; otras?: { n: number; robo: boolean; entero: boolean }[] };
/** La nota de una pregunta que contestaron todas. `ms`: lo que tardó cada una. */
export function notaDeTodas(cada: readonly LoDeCada[], turno: number, usada: ClaseAyuda | null, ms: (n: number) => number): NotaTribus {
  const buenas = cada.filter((x) => x.bien), otras = buenas.filter((x) => x.tribu !== turno), suya = buenas.length !== otras.length;
  const quien = suya ? turno : otras.length ? otras.reduce((a, b) => (ms(b.tribu) < ms(a.tribu) ? b : a)).tribu : null;
  return { turno, gano: quien, robo: !suya && quien !== null, ms: quien === null ? 0 : ms(quien), ayuda: suya ? usada : null, otras: otras.map((x) => ({ n: x.tribu, robo: x.robo, entero: x.entero })) };
}
/** ¿Acertó esa pregunta la tribu `n`, en su turno o en el de otra? */
export const acertoTribu = (x: NotaTribus, n: number) => x.gano === n || !!x.otras?.some((y) => y.n === n);
/** Quiénes acertaron, del más rápido al más lento, con lo que tardaron. */
export type NotaEsgrima = { modo: "cita" | "verso"; aciertos: [quien: number, ms: number][] };

/** La fila más larga de aciertos seguidos. */
function hilo(bien: boolean[]): number {
  let van = 0, mejor = 0;
  for (const b of bien) mejor = Math.max(mejor, (van = b ? van + 1 : 0));
  return mejor;
}
const sube = (h: Hechos, k: string, n: number) => n > 0 && (h[k] = n);
/** Cómo le fue: 1 ganó, 0.5 empató en lo más alto, 0 no ganó. */
const comoFue = (puntos: number[], n: number) => {
  const max = Math.max(...puntos);
  return max <= 0 || puntos[n] < max ? 0 : puntos.filter((x) => x === max).length > 1 ? 0.5 : 1;
};
/** Los puntos que le sacó al que más se le acercó. */
export const ventaja = (puntos: number[], n: number) => puntos[n] - Math.max(0, ...puntos.filter((_, k) => k !== n));

export function hechosDeTribus(notas: readonly NotaTribus[], n: number, puntos: number[]): Hechos {
  const robo = (x: NotaTribus) => (x.otras ? x.otras.find((y) => y.n === n && y.robo) : x.gano === n && x.robo ? { entero: !!x.ayuda } : undefined);
  const turnos = notas.filter((x) => x.turno === n), suyas = turnos.filter((x) => x.gano === n), robos = notas.flatMap((x) => robo(x) ?? []), gano = comoFue(puntos, n);
  const h: Hechos = { gano };
  sube(h, "aciertos", suyas.length);
  sube(h, "robos", robos.length);
  sube(h, "hilo", hilo(turnos.map((x) => x.gano === n)));
  sube(h, "pronto", suyas.filter((x) => x.ms <= PRONTO.tribus).length);
  sube(h, "ayudas", suyas.filter((x) => x.ayuda).length + robos.filter((x) => x.entero).length);
  if (gano === 1) {
    sube(h, "ventaja", ventaja(puntos, n));
    sube(h, "limpias", turnos.length > 0 && suyas.length === turnos.length ? 1 : 0);
  }
  return h;
}

/** `gano` y `deMas`, los puntos que le sacó al segundo, los dice la partida (el empate en puntos lo rompe la rapidez). */
export function hechosDeEsgrima(notas: readonly NotaEsgrima[], n: number, gano: number, deMas: number): Hechos {
  const mias = notas.map((x) => x.aciertos.find(([q]) => q === n) ?? null), h: Hechos = { gano };
  sube(h, "aciertos", mias.filter(Boolean).length);
  sube(h, "primeros", notas.filter((x) => x.aciertos[0]?.[0] === n).length);
  sube(h, "hilo", hilo(mias.map(Boolean)));
  sube(h, "pronto", mias.filter((x) => x && x[1] <= PRONTO.esgrima).length);
  sube(h, "versos", notas.filter((x, k) => x.modo === "cita" && mias[k]).length);
  sube(h, "limpias", mias.length >= 8 && mias.every(Boolean) ? 1 : 0);
  if (gano === 1) sube(h, "ventaja", deMas);
  return h;
}
