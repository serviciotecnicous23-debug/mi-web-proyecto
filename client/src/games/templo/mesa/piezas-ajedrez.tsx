/**
 * Las piezas del ajedrez, pintadas: marfil y ébano con anillos de oro. El rey lleva una perla (nada con forma de cruz).
 * Cada una cabe entera en su casilla: en un tablero visto desde arriba, una pieza que se sale parece estar en otra.
 */
import { pintada } from "./pintado";

export const NOMBRE_PIEZA: Record<number, string> = { 1: "peón", 2: "caballo", 3: "alfil", 4: "torre", 5: "dama", 6: "rey" };
const LETRA = ["", "p", "n", "b", "r", "q", "k"];

/** Cómo se cuenta el final: quién le da jaque al rey, las casillas que se le cierran, que nadie lo defiende y el rey que cae. */
export type PasoDelFinal = "jaque" | "cerradas" | "nadie" | "cae" | "ahogado";
const DA_JAQUE = ["", "El peón le da jaque al rey.", "El caballo le da jaque al rey.", "El alfil le da jaque al rey.", "La torre le da jaque al rey.", "La dama le da jaque al rey."];
export const fraseDelFinal = (paso: PasoDelFinal, t: number[], atacan: number[]) =>
  ({
    jaque: atacan.length > 1 ? "Dos piezas le dan jaque a la vez." : DA_JAQUE[Math.abs(t[atacan[0]])],
    cerradas: "No tiene adónde ir.",
    nadie: "Y nadie puede defenderlo.",
    cae: "¡Jaque mate!",
    ahogado: "No está en jaque, pero no puede moverse a ningún lado.",
  })[paso];

/** Una pieza por su número (1 a 6): las blancas en positivo y las negras en negativo. */
export function PiezaAjedrez({ v, className = "" }: { v: number; className?: string }) {
  const l = LETRA[Math.abs(v)];
  if (!l) return null;
  return <img src={pintada(`aj-${l}${v > 0 ? "b" : "n"}`)} alt="" draggable={false} className={`mesa-pieza ${className}`} />;
}
