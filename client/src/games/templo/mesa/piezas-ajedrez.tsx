/**
 * Las piezas del ajedrez, pintadas: marfil y ébano con anillos de oro. El rey lleva una perla (nada con forma de cruz).
 * Cada una cabe entera en su casilla: en un tablero visto desde arriba, una pieza que se sale parece estar en otra.
 */
import { pintada } from "./pintado";

export const NOMBRE_PIEZA: Record<number, string> = { 1: "peón", 2: "caballo", 3: "alfil", 4: "torre", 5: "dama", 6: "rey" };
const LETRA = ["", "p", "n", "b", "r", "q", "k"];

/** Una pieza por su número (1 a 6): las blancas en positivo y las negras en negativo. */
export function PiezaAjedrez({ v, className = "" }: { v: number; className?: string }) {
  const l = LETRA[Math.abs(v)];
  if (!l) return null;
  return <img src={pintada(`aj-${l}${v > 0 ? "b" : "n"}`)} alt="" draggable={false} className={`mesa-pieza ${className}`} />;
}
