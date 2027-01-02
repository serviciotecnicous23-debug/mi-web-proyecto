/**
 * Los juegos de mesa del patio. Para agregar uno: su módulo en `shared/mesa/<juego>.ts` (interfaz `JuegoDeMesa` de
 * shared/mesa.ts), una línea aquí y su pantalla en `client/src/games/templo/mesa/` (con su línea en `PANTALLAS_MESA`).
 */
import type { JuegoDeMesa } from "../mesa";
import { TRES_EN_RAYA } from "./tres-en-raya";
import { CUATRO_EN_RAYA } from "./cuatro-en-raya";
import { DAMAS } from "./damas";
import { AJEDREZ } from "./ajedrez";
import { DOMINO } from "./domino";
import { PARCHIS_MESA } from "./parchis";
import { LUDO_MESA } from "./ludo";
import { REVERSI } from "./reversi";
import { MANCALA } from "./mancala";
import { GO } from "./go";
import { BACKGAMMON } from "./backgammon";
import { JUBILEO_MESA } from "./jubileo";
import { CALZADAS } from "./calzadas";
import { POOL } from "./pool";
import { MESAS_TRADICIONALES } from "./tradicionales";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CualquierJuego = JuegoDeMesa<any, any, any>;

const LISTA: CualquierJuego[] = [AJEDREZ, DAMAS, DOMINO, POOL, JUBILEO_MESA, CALZADAS, LUDO_MESA, PARCHIS_MESA, BACKGAMMON, REVERSI, MANCALA, GO, CUATRO_EN_RAYA, TRES_EN_RAYA, ...MESAS_TRADICIONALES];

export const MESAS: Record<string, CualquierJuego> = Object.fromEntries(LISTA.map((j) => [j.id, j]));

/** Los juegos de mesa en el orden de la lista. */
export const ORDEN_MESAS: string[] = LISTA.map((j) => j.id);

export const esMesa = (v: unknown): v is string => typeof v === "string" && v in MESAS;
