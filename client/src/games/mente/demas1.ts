/**
 * Lo que comparten Frutos, La red, Los asientos, Mosaicos y Rompecabezas para moverse y sonar: plazos que se limpian solos, cosas que vuelan
 * en una capa encima del tablero y sus sonidos (hechos aquí, para la bocina de un teléfono). Con «reducir movimiento», nada se mueve.
 */
import { useCallback, useEffect, useRef } from "react";
import { quieto } from "@/games/chispa";
import { golpe, nota, soplo } from "@/games/templo/mesa/mesa-sonido";

/** Cosas para dentro de un rato, que se olvidan si se sale del juego. Con «reducir movimiento», enseguida. */
export function useLuego() {
  const p = useRef<number[]>([]);
  useEffect(() => () => p.current.forEach(clearTimeout), []);
  return useCallback((ms: number, f: () => void) => void p.current.push(window.setTimeout(f, quieto() ? 0 : ms)), []);
}
/** Un elemento suelto, encima del juego y sin estorbar el dedo, en las medidas de la pantalla. */
export function suelto(en: Element | null | undefined, clase: string, r?: { left: number; top: number; width: number; height: number }): HTMLDivElement | undefined {
  const capa = en?.closest(".mn");
  if (!capa) return;
  const d = document.createElement("div");
  d.className = clase;
  d.setAttribute("aria-hidden", "true");
  Object.assign(d.style, { position: "fixed", pointerEvents: "none", zIndex: "8" });
  if (r) Object.assign(d.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  capa.append(d);
  return d;
}
/** Anima y no se queja donde no se puede. */
export const anima = (el: Element | null | undefined, cuadros: Keyframe[], o: KeyframeAnimationOptions) => (!el || quieto() ? undefined : el.animate(cuadros, o));

const GRADOS = [0, 2, 4, 7, 9];
/** La escala de cinco notas. */
export const tono = (n: number, base = 523) => base * 2 ** ((GRADOS[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);

export const son = {
  /** El fruto que brota y se posa: hoja que se abre y un «plop» de fruta. */
  brota: (n: number) => (soplo(0, 0.18, 1800, 3400, { vol: 0.09, q: 0.9 }), nota(tono(n, 440), 0.16, 0.13, "triangle", 0.16, tono(n, 440) * 1.5), golpe(0.34, 0.05, 700, 0.22, 1.4), nota(tono(n, 880), 0.34, 0.09, "sine", 0.07)),
  /** El fruto que se cae de la rama. */
  caeFruto: () => (soplo(0.18, 0.34, 2200, 500, { vol: 0.08, q: 1.2 }), golpe(0.52, 0.08, 520, 0.24, 1), nota(520, 0.18, 0.28, "triangle", 0.09, 220)),
  /** Una nota de una ola: sube con cada casilla. */
  ola: (n: number, t: number) => (nota(tono(n), t, 0.2, "triangle", 0.1), golpe(t, 0.02, 2400, 0.08, 2)),
  /** Algo que cae en la cesta de mimbre. */
  cesta: (n: number, t = 0) => (golpe(t, 0.06, 820 + (n % 5) * 90, 0.2, 2), nota(tono(n % 12, 392), t, 0.11, "sine", 0.07)),
  /** La red que se lanza y la soga que se aprieta. */
  red: () => (soplo(0, 0.28, 700, 2600, { vol: 0.16, q: 0.8 }), golpe(0.24, 0.07, 1000, 0.14, 1.2)),
  aprieta: () => (soplo(0, 0.4, 500, 900, { vol: 0.14, q: 3, tiembla: 24 }), golpe(0.36, 0.06, 600, 0.2, 1.6)),
  salpica: (t = 0, v = 1) => (soplo(t, 0.3, 2600, 800, { vol: 0.18 * v, q: 0.8, sube: 0.08 }), nota(460, t + 0.02, 0.14, "sine", 0.09 * v, 900), nota(1300, t + 0.11, 0.06, "sine", 0.05 * v, 1900)),
  /** Un pez que salta. */
  salta: (n: number) => (nota(tono(n, 660), 0, 0.09, "sine", 0.08, tono(n, 660) * 1.6), golpe(0.01, 0.05, 1500, 0.08, 1)),
  /** Pasos de sandalia en la piedra. */
  pasos: (n = 4, cada = 0.13, t = 0) => Array.from({ length: n }, (_, i) => golpe(t + i * cada, 0.04, 620 + (i % 2) * 180, 0.15, 1.1)),
  /** Las dos notas de quien no está a gusto. */
  incomodo: () => (nota(330, 0, 0.14, "triangle", 0.11, 300), nota(294, 0.16, 0.2, "triangle", 0.11, 262)),
  /** El jugo que llena la copa, la vela que prende y las copas que chocan. */
  sirve: (t: number) => (soplo(t, 0.22, 900, 2100, { vol: 0.07, q: 4 }), nota(700, t, 0.2, "sine", 0.04, 1050)),
  vela: (t: number, n: number) => (soplo(t, 0.2, 500, 2800, { vol: 0.08, q: 0.7 }), nota(tono(n, 784), t + 0.08, 0.35, "sine", 0.06)),
  brindis: (t = 0) => [0, 0.035, 0.11].forEach((d, i) => (nota(2093 + i * 220, t + d, 0.5, "sine", 0.07), nota(1320 + i * 110, t + d, 0.28, "triangle", 0.05), golpe(t + d, 0.018, 3200, 0.13, 3))),
  /** La tesela que cae en la argamasa: clinc de piedra vidriada. */
  clinc: (n: number, t = 0) => (golpe(t, 0.022, 2900, 0.16, 3), nota(tono(n % 10, 1047), t, 0.09, "sine", 0.08), golpe(t, 0.045, 620, 0.22, 1.4)),
  cruje: () => (golpe(0, 0.05, 1900, 0.24, 2), golpe(0.05, 0.08, 800, 0.22, 1), golpe(0.12, 0.05, 1200, 0.14, 2)),
  /** El paño que pule la piedra. */
  pule: (t = 0) => (soplo(t, 0.75, 900, 3400, { vol: 0.11, q: 2, sube: 0.5 }), [0, 2, 4, 7].forEach((k, i) => nota(tono(k, 1047), t + 0.15 + i * 0.12, 0.35, "sine", 0.045))),
  /** La pieza que entra a presión. */
  clic: (n: number) => (golpe(0, 0.018, 2300, 0.3, 3), golpe(0.012, 0.05, 760, 0.28, 1.8), nota(tono(n % 10, 392), 0.02, 0.09, "triangle", 0.09)),
};
