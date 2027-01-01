/**
 * Lo que queda de una partida de «Las doce tribus» o de «Esgrima bíblica» para su camino (shared/mesa/caminos.ts). Cada pregunta
 * deja una nota, y de las notas salen los hechos: lo mismo en un aparato (shared/preguntas-local.ts) que en las salas en línea
 * (server/juegos-grupo.ts).
 */
import type { ClaseAyuda } from "./tribus";
import type { Hechos } from "./mesa/avance";

/** Contestar así de pronto es ir «como el relámpago» (ms). */
export const PRONTO = { tribus: 7000, esgrima: 8000 } as const;

/** De quién era el turno, quién se llevó la pregunta y si fue robándola, cuánto tardó y la ayuda que se usó (la de quien la ganó). */
export type NotaTribus = { turno: number; gano: number | null; robo: boolean; ms: number; ayuda: ClaseAyuda | null };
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
  const turnos = notas.filter((x) => x.turno === n), suyas = turnos.filter((x) => x.gano === n), robos = notas.filter((x) => x.gano === n && x.robo), gano = comoFue(puntos, n);
  const h: Hechos = { gano };
  sube(h, "aciertos", suyas.length);
  sube(h, "robos", robos.length);
  sube(h, "hilo", hilo(turnos.map((x) => x.gano === n)));
  sube(h, "pronto", suyas.filter((x) => x.ms <= PRONTO.tribus).length);
  sube(h, "ayudas", [...suyas, ...robos].filter((x) => x.ayuda).length);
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
