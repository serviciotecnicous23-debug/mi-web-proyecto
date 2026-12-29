/** Lo que cada juego de acción le da a su página (pages/juegos-de-accion.tsx), y lo que la página le da a él. */
import type { ComponentType } from "react";
import type { Inicio } from "@shared/arcade/base";
import type { NivelBot } from "@shared/mesa";
import type { PartidaJugada } from "@shared/mesa/repetir";

export type Resultado = { partida: PartidaJugada; gano: number; puntos: number; titulo: string; filas: { t: string; v: string }[] };
export type PropsDePantalla = { inicio: Inicio; pausa: boolean; pausar: () => void; salir: () => void; alTerminar: (r: Resultado) => void };
export type DefAccion = {
  id: string;
  nombre: string;
  corto: string;
  /** Cómo se llama lo que se juega fuera de la historia. */
  suelta: string;
  opciones: Record<string, string>;
  /** Lo que se escoge antes de jugar fuera de la historia (el himno, cuántos juegan). Va en `opciones[elige.opcion]`. */
  elige?: { gente?: true; opcion: string; nombre: string; titulo: string; lista: { id: string; nombre: string; nota: string }[] };
  niveles: Record<NivelBot, string>;
  como: string[];
  musica: string;
  carga: () => Promise<{ default: ComponentType<PropsDePantalla> }>;
};
