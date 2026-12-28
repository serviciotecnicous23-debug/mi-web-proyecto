/** Lo que cada juego de palabras y mente le da a su página (pages/juegos-de-mente.tsx), y lo que la partida le da a su pantalla. */
import type { ComponentType } from "react";
import type { EstadoMente, InicioMente, JuegoDeMente, Lengua } from "@shared/mente/base";
import type { NivelBot } from "@shared/mesa";

export type PropsDeMente<E extends EstadoMente = any> = {
  /** El estado vivo. Se cambia en su lugar: la pantalla se vuelve a pintar con cada jugada. */
  e: E;
  inicio: InicioMente;
  /** Hace una jugada y la anota. False si no vale. */
  juega: (j: unknown) => boolean;
  /** En pausa o terminado: el tablero no se toca. */
  quieta: boolean;
  /** Lo que la pantalla guarda aparte de las jugadas (letras sueltas, notas), para seguir otro día. */
  extra: any;
  guarda: (extra: unknown) => void;
  /** Qué hace el botón «Pista» (null: apagado). Se pone en cada pintada. */
  ponPista: (f: (() => void) | null) => void;
  /** Un aviso que sube y se borra solo; con `de`, sale de ese elemento. */
  vuela: (texto: string, de?: Element | null, clase?: string) => void;
  /** Se lo dice a quien usa lector de pantalla. */
  di: (texto: string) => void;
};
export type Fila = { t: string; v: string };
export type ParaLeer = { w: string; ref: string };
/** Lo que se baja al empezar: la pantalla con su motor, y las palabras y los versículos de esa lengua. */
export type Cargado = { default: ComponentType<PropsDeMente>; motor: JuegoDeMente<any, any> };
export type DefMente = {
  id: string;
  nombre: string;
  corto: string;
  grupo: "palabras" | "mente";
  niveles: Record<NivelBot, string>;
  como: string[];
  /** Trae uno nuevo cada día, igual para todos. */
  deHoy?: true;
  /** Cuánto espera la ventana del final, para que se vea terminar el tablero. */
  celebra: number;
  /** Cómo se llama lo que se resuelve: «Encontraste todas las palabras». */
  logrado: string;
  filas: (e: any) => Fila[];
  /** El versículo que cierra la partida, en la lengua del tablero. */
  verso?: (e: any) => { t: string; ref: string } | undefined;
  /** Las citas de lo que salió, para leerlas en la Biblia. */
  leer?: (e: any) => ParaLeer[];
  carga: (l: Lengua) => Promise<Cargado>;
};
