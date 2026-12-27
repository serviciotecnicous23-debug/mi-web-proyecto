/** Las pantallas de cada juego de mesa (las mismas del patio), que se bajan solo al abrir ese juego. */
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { PantallaMesaProps } from "@/games/templo/mesa";
import type { PropsMesa } from "@/games/templo/mesa/vida";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DeTurnos = LazyExoticComponent<ComponentType<PantallaMesaProps<any, any>>>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ConReloj = LazyExoticComponent<ComponentType<PropsMesa<any, any>>>;

/** Los que ya tienen su mesa en 3D: llenan la pantalla entera. */
export const EN_3D = new Set(["ajedrez", "domino", "ludo", "parchis"]);

export const DE_TURNOS: Record<string, DeTurnos> = {
  ajedrez: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.AjedrezMesa }))),
  damas: lazy(() => import("@/games/templo/mesa/Damas").then((m) => ({ default: m.DamasPantalla }))),
  domino: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.DominoMesa }))),
  ludo: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.LudoMesa }))),
  parchis: lazy(() => import("@/games/mesa3d/entrada").then((m) => ({ default: m.ParchisMesa }))),
  "cuatro-en-raya": lazy(() => import("@/games/templo/mesa/CuatroEnRaya").then((m) => ({ default: m.CuatroEnRayaPantalla }))),
  "tres-en-raya": lazy(() => import("@/games/templo/mesa/TresEnRaya").then((m) => ({ default: m.TresEnRayaPantalla }))),
};
export const CON_RELOJ: Record<string, ConReloj> = {
  loteria: lazy(() => import("@/games/templo/mesa/LoteriaUI").then((m) => ({ default: m.LoteriaUI }))),
  generala: lazy(() => import("@/games/templo/mesa/GeneralaUI").then((m) => ({ default: m.GeneralaUI }))),
  escaleras: lazy(() => import("@/games/templo/mesa/EscalerasUI").then((m) => ({ default: m.EscalerasUI }))),
  "damas-chinas": lazy(() => import("@/games/templo/mesa/DamasChinasUI").then((m) => ({ default: m.DamasChinasUI }))),
  memoria: lazy(() => import("@/games/templo/mesa/MemoriaUI").then((m) => ({ default: m.MemoriaUI }))),
  basta: lazy(() => import("@/games/templo/mesa/BastaUI").then((m) => ({ default: m.BastaUI }))),
  dibuja: lazy(() => import("@/games/templo/mesa/DibujaUI").then((m) => ({ default: m.DibujaUI }))),
};
