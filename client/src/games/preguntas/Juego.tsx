/** La pantalla de cada juego de preguntas, a partir de la vista que manda el servidor (o de la de un solo aparato). */
import type { EsgrimaVista, QuienVista, TribusVista } from "@shared/juegos-grupo";
import Esgrima from "./Esgrima";
import Quien from "./Quien";
import Tribus from "./Tribus";
import type { Pantalla } from "./piezas";
import "./preguntas.css";

export type Vista = TribusVista | EsgrimaVista | QuienVista;
export function JuegoDePreguntas({ p, ...x }: Pantalla<Vista>) {
  return p.juego === "tribus" ? <Tribus p={p} {...x} /> : p.juego === "esgrima" ? <Esgrima p={p} {...x} /> : <Quien p={p} {...x} />;
}
/** En qué pregunta va. */
export const rondaDe = (p: Vista): [number, number] => (p.juego === "tribus" ? [p.turno, p.turnos] : [p.ronda, p.rondas]);
