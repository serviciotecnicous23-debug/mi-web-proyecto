/** Lo que comparten Sopa de letras, Crucigrama, Diez lámparas y El rollo de Baruc para verse vivos: fichas que vuelan, plazos y sus sonidos. */
import { useEffect, useRef } from "react";
import { quieto } from "@/games/chispa";
import { golpe, nota } from "@/games/templo/mesa/mesa-sonido";

/** Cosas para más tarde: se olvidan solas al salir del juego. */
export function useLuego() {
  const p = useRef<number[]>([]);
  useEffect(() => () => p.current.forEach(clearTimeout), []);
  return (ms: number, f: () => void) => void p.current.push(window.setTimeout(f, ms));
}
type Vuelo = { ms?: number; tarda?: number; /** Cuánto sube por el camino, en píxeles. */ arco?: number; giro?: number; /** Se apaga al llegar. */ seVa?: boolean; al?: () => void };
/** Una ficha (una letra, un pedazo) que va de un lugar a otro por encima de todo, sin estorbar al dedo, y se borra al llegar. */
export function vuelaFicha(texto: string, clase: string, de: DOMRect | undefined, hasta: DOMRect | undefined, { ms = 480, tarda = 0, arco = 50, giro = 0, seVa, al }: Vuelo = {}) {
  const capa = document.querySelector(".mn");
  if (!capa || !de?.width || !hasta?.width || quieto()) return void al?.();
  const c = document.createElement("div");
  c.className = `mn-l1-ficha ${clase}`;
  c.textContent = texto;
  c.setAttribute("aria-hidden", "true");
  c.setAttribute("translate", "no");
  Object.assign(c.style, { left: `${de.left}px`, top: `${de.top}px`, width: `${de.width}px`, height: `${de.height}px`, fontSize: `${Math.min(de.height * 0.56, 24)}px` });
  capa.append(c);
  const dx = hasta.left + hasta.width / 2 - de.left - de.width / 2, dy = hasta.top + hasta.height / 2 - de.top - de.height / 2, s = Math.max(0.5, Math.min(1.4, hasta.height / de.height));
  const a = c.animate(Array.from({ length: 13 }, (_, i) => {
    const u = i / 12, v = u * u * (3 - 2 * u);
    return { transform: `translate(${dx * v}px, ${dy * v - arco * 4 * v * (1 - v)}px) rotate(${giro * v}deg) scale(${(1 + (s - 1) * v) * (1 + 0.28 * Math.sin(Math.PI * v))})`, opacity: seVa && u > 0.6 ? (1 - u) * 2.5 : 1 };
  }), { duration: ms, delay: tarda, fill: "both" });
  a.onfinish = () => (c.remove(), al?.());
  a.oncancel = () => c.remove();
}
/** El golpe que se siente: lo tocado crece un instante, se queda quieto y vuelve. */
export const pum = (x: Element | null | undefined, s = 1.02, ms = 300, tarda = 0) => void (!quieto() && x?.animate([{ scale: 1 }, { scale: s, offset: 0.25 }, { scale: s, offset: 0.5 }, { scale: 2 - s > 0.99 ? 0.995 : 2 - s, offset: 0.75 }, { scale: 1 }], { duration: ms, delay: tarda }));

const GRADOS = [0, 2, 4, 7, 9];
const f = (n: number, base = 523) => base * 2 ** ((GRADOS[n % 5] + 12 * Math.floor(n / 5)) / 12);
export const son = {
  /** El dedo que entinta una letra más. */
  traza: (n: number) => (golpe(0, 0.025, 2400, 0.1, 3), nota(f(Math.min(n, 12)), 0, 0.12, "triangle", 0.1)),
  /** La pluma que tacha. */
  tacha: () => (golpe(0, 0.14, 2600, 0.2, 0.8), golpe(0.05, 0.1, 1500, 0.14, 1), nota(f(7), 0.1, 0.25, "sine", 0.09)),
  /** Algo que se quiebra. */
  grieta: () => (golpe(0, 0.03, 2600, 0.32, 3), golpe(0.05, 0.05, 1200, 0.28, 2), golpe(0.13, 0.04, 800, 0.16, 1.5)),
  /** Una ficha de marfil que cae en su casilla. */
  toc: (n = 0) => (golpe(0, 0.04, 1150, 0.34, 2.2), nota(560 + (n % 5) * 30, 0, 0.07, "triangle", 0.14, 400)),
  /** Una ficha que da la vuelta. */
  voltea: (n: number) => (golpe(0, 0.03, 1900, 0.2, 2), nota(f(Math.min(n, 12)), 0.02, 0.22, "triangle", 0.13)),
  campana: (n = 0) => (nota(f(n, 784), 0, 0.7, "sine", 0.13), nota(f(n, 784) * 2.01, 0, 0.3, "sine", 0.045)),
  /** Un soplo de viento. */
  viento: () => (golpe(0, 0.55, 850, 0.3, 0.7), golpe(0.06, 0.4, 1500, 0.2, 0.8), golpe(0.2, 0.3, 600, 0.18, 0.9)),
  /** Piedra que entra en piedra. */
  talla: (n = 0) => (golpe(0, 0.07, 780, 0.38, 1.1), golpe(0.02, 0.05, 2300, 0.14, 2), nota(230 + n * 28, 0, 0.09, "triangle", 0.18, 150)),
  /** Una llama que prende de golpe. */
  llama: () => (golpe(0, 0.3, 1300, 0.22, 0.6), nota(440, 0.02, 0.3, "triangle", 0.09, 880)),
  /** La puerta que se abre: madera pesada que cruje y luego luz. */
  puerta: () => {
    for (let i = 0; i < 6; i++) golpe(i * 0.09, 0.06, 520 + i * 70, 0.2, 6);
    golpe(0, 0.12, 420, 0.4, 1);
    [0, 2, 4, 5, 7].forEach((k, i) => nota(f(k, 392), 0.45 + i * 0.09, 1.1, "sine", 0.09));
  },
  /** El borde de un papel que se chamusca. */
  chamusco: () => {
    golpe(0, 0.45, 3100, 0.13, 0.6);
    for (let i = 0; i < 5; i++) golpe(0.04 + i * 0.075, 0.015, 1900 + ((i * 7) % 5) * 300, 0.3, 4);
  },
  /** Dos pedazos que quedan cosidos con luz. */
  cose: (n: number) => (nota(f(n, 659), 0, 0.22, "sine", 0.11), nota(f(n + 2, 659), 0.07, 0.3, "sine", 0.09)),
  rueda: () => (golpe(0, 0.4, 2400, 0.14, 0.6), golpe(0.1, 0.25, 900, 0.18, 1)),
  /** Un sello que cae. */
  sello: () => (golpe(0, 0.09, 520, 0.42, 1.2), nota(180, 0, 0.12, "sine", 0.22, 90)),
};
