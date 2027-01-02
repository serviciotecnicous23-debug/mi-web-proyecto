/** Las pantallas de cada juego de mesa (las mismas del patio), que se bajan solo al abrir ese juego. */
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { PantallaMesaProps } from "@/games/templo/mesa";
import type { PropsMesa } from "@/games/templo/mesa/vida";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DeTurnos = LazyExoticComponent<ComponentType<PantallaMesaProps<any, any>>>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ConReloj = LazyExoticComponent<ComponentType<PropsMesa<any, any>>>;

/** Los que ya tienen su mesa en 3D: llenan la pantalla entera. */
export const EN_3D = new Set(["ajedrez", "damas", "domino", "ludo", "parchis", "cuatro-en-raya", "tres-en-raya", "memoria", "backgammon", "reversi", "mancala", "go", "jubileo", "calzadas", "pool", "damas-chinas", "generala", "escaleras"]);

export const DE_TURNOS: Record<string, DeTurnos> = {
  ajedrez: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.AjedrezMesa }))),
  damas: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.DamasMesa }))),
  domino: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.DominoMesa }))),
  ludo: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.LudoMesa }))),
  parchis: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.ParchisMesa }))),
  "cuatro-en-raya": lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.CuatroMesa }))),
  "tres-en-raya": lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.TresMesa }))),
  backgammon: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.BackgammonMesa }))),
  reversi: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.ReversiMesa }))),
  mancala: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.MancalaMesa }))),
  go: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.GoMesa }))),
  jubileo: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.JubileoMesa }))),
  calzadas: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.CalzadasMesa }))),
  pool: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.PoolMesa }))),
};
export const CON_RELOJ: Record<string, ConReloj> = {
  loteria: lazy(() => import("@/games/templo/mesa/LoteriaUI").then((m) => ({ default: m.LoteriaUI }))),
  generala: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.GeneralaMesa }))),
  escaleras: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.EscalerasMesa }))),
  "damas-chinas": lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.DamasChinasMesa }))),
  memoria: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.MemoriaMesa }))),
  basta: lazy(() => import("@/games/templo/mesa/BastaUI").then((m) => ({ default: m.BastaUI }))),
  dibuja: lazy(() => import("@/games/templo/mesa/DibujaUI").then((m) => ({ default: m.DibujaUI }))),
};
