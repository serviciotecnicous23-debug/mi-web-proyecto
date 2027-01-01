/**
 * Qué pantalla tiene cada juego de grupo tradicional del patio (shared/mesa/juegos.ts).
 */
import type { ComponentType } from "react";
import type { JuegoMesaId } from "@shared/mesa/juegos";
import type { PropsMesa } from "./vida";
import { LoteriaUI } from "./LoteriaUI";
import { DamasChinasMesa, EscalerasMesa, GeneralaMesa, MemoriaMesa } from "../../mesa3d/entrada";
import { BastaUI } from "./BastaUI";
import { DibujaUI } from "./DibujaUI";

export type { JuegoMesaId };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const UI_MESAS: Record<JuegoMesaId, ComponentType<PropsMesa<any, any>>> = {
  loteria: LoteriaUI,
  generala: GeneralaMesa,
  escaleras: EscalerasMesa,
  "damas-chinas": DamasChinasMesa,
  memoria: MemoriaMesa,
  basta: BastaUI,
  dibuja: DibujaUI,
};
