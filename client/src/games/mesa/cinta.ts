/** La partida que se juega en esta mesa, jugada por jugada, para quien quiera repetirla entera (la repetición del ajedrez). */
import { createContext } from "react";
import type { PartidaJugada } from "@shared/mesa/repetir";

export const CintaCtx = createContext<(() => PartidaJugada | null) | null>(null);
