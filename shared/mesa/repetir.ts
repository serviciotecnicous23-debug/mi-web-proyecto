/**
 * Una partida de mesa que se puede repetir igual: la semilla de su azar y cada jugada. El azar de cada jugada sale solo de la
 * semilla y de su número, así el servidor reparte las mismas fichas y tira los mismos dados que el teléfono
 * (client/src/games/mesa/motor.ts, server/mesa-vitrina.ts), aunque la partida se haya guardado y seguido otro día.
 */
import { azarConSemilla, type Azar, type NivelBot } from "../mesa";

/** `jugadas`: quién jugó (0 es la persona) y qué; en los juegos con reloj propio, también cuándo (el −1 es el tiempo que pasó). */
export type PartidaJugada = { nivel: NivelBot; semilla: number; sillas: number; opciones: Record<string, unknown>; jugadas: [number, unknown, number?][]; /** En los juegos de acción (shared/arcade): lo que hizo la mano, cuadro por cuadro. */ cinta?: string };

/** El azar de la jugada `n` (0: el reparto del comienzo). */
export const azarDeJugada = (semilla: number, n: number): Azar => azarConSemilla((semilla + Math.imul(n, 0x9e3779b1)) >>> 0);
