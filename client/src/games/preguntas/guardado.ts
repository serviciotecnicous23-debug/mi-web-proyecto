/** Lo que el aparato guarda de los juegos de preguntas: la partida a medias y las últimas que salieron (para que no se repitan pronto). */
import { VISTAS_MAX, type JuegoPreguntas, type OpcionesPreguntas, type PartidaLocal, type Reparto, type Silla } from "@shared/preguntas-local";
import type { NivelBot } from "@shared/mesa";

export type Config = { juego: JuegoPreguntas; sillas: Silla[]; nivel: NivelBot; opciones: OpcionesPreguntas; /** El capítulo de la historia que se juega. */ capitulo?: number };
/** `va`: los milisegundos de partida que llevaba (shared/preguntas-local.ts, `Reloj`). `e`: la partida. */
export type Guardada = { cfg: Config; e: PartidaLocal; va: number; at: number };

const PARTIDA = "preguntas-partida-v1:", VISTAS = "preguntas-vistas-v1:";
function lee<T>(clave: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(clave) || "null") as T | null;
  } catch {
    return null;
  }
}
const pon = (clave: string, x: unknown) => {
  try {
    if (x === null) localStorage.removeItem(clave);
    else localStorage.setItem(clave, JSON.stringify(x));
  } catch {
    /* sin espacio: se juega igual, sin guardar */
  }
};
export function leerGuardada(juego: JuegoPreguntas): Guardada | null {
  const g = lee<Guardada>(PARTIDA + juego);
  // (una de «Las doce tribus» de antes, cuando solo contestaba la del turno, ya no se puede seguir)
  return g?.cfg?.juego === juego && g.e?.reparto && g.e.fase !== "fin" && (juego !== "tribus" || g.e.usos) ? g : null;
}
/** Con null se borra: la partida terminó. */
export const guarda = (juego: JuegoPreguntas, g: Omit<Guardada, "at"> | null) => pon(PARTIDA + juego, g && { ...g, at: Date.now() });

export const leerVistas = (juego: JuegoPreguntas): string[] => {
  const v = lee<string[]>(VISTAS + juego);
  return Array.isArray(v) ? v.slice(0, VISTAS_MAX) : [];
};
export const anotaVistas = (juego: JuegoPreguntas, r: Reparto) => pon(VISTAS + juego, [...new Set([...r.rondas.map((x) => x.id), ...leerVistas(juego)])].slice(0, VISTAS_MAX));

/** Los nombres de la última vez que jugaron aquí, para no escribirlos otra vez. */
const GENTE = "preguntas-gente-v1:";
export const leeGente = (juego: JuegoPreguntas): string[] | null => {
  const g = lee<unknown>(GENTE + juego);
  return Array.isArray(g) && g.length >= 2 && g.length <= 6 && g.every((x) => typeof x === "string") ? (g as string[]).slice(0, juego === "tribus" ? 4 : 6) : null;
};
export const guardaGente = (juego: JuegoPreguntas, g: string[]) => pon(GENTE + juego, g);
