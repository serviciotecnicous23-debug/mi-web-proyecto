/**
 * Lo que comparten La escritura en la pared, Doce piedras, Los sesenta y seis y ¿Quién soy?: polvo, anillos de agua, temblores y sus
 * sonidos (ruido filtrado y notas, como los demás de la casa). Todo va encima del tablero y no se toca; con «reducir movimiento», nada.
 */
import { quieto } from "@/games/chispa";
import { golpe, nota, soplo } from "@/games/templo/mesa/mesa-sonido";

type Polvo = { n?: number; colores?: string[]; /** Lo ancho del sitio de donde cae. */ ancho?: number; /** Hacia dónde saltan: 1 arriba y a los lados, 0 solo caen. */ salta?: number; tarda?: number; grano?: number };
/** Polvo y piedritas que saltan un poco y caen, con su peso. */
export function polvo(en: Element | null | undefined, x: number, y: number, { n = 10, colores = ["#f3e6cc", "#d9c09a", "#b99a6e"], ancho = 24, salta = 0.4, tarda = 0, grano = 5 }: Polvo = {}) {
  const capa = en?.closest(".mn");
  if (!capa || quieto()) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i"), s = 2 + Math.random() * grano, x0 = x + (Math.random() - 0.5) * ancho, dx = (Math.random() - 0.5) * (30 + 90 * salta), dy = 26 + Math.random() * 60, alto = salta * (10 + Math.random() * 34);
    p.setAttribute("aria-hidden", "true");
    p.style.cssText = `position:fixed;left:${x0}px;top:${y}px;width:${s}px;height:${s * (0.6 + Math.random() * 0.4)}px;border-radius:40%;background:${colores[i % colores.length]};pointer-events:none;z-index:9`;
    capa.append(p);
    const a = p.animate([
      { translate: "0 0", opacity: 1 },
      { translate: `${dx * 0.55}px ${-alto}px`, opacity: 1, offset: 0.32, easing: "cubic-bezier(.4,0,.9,.6)" },
      { translate: `${dx}px ${dy}px`, opacity: 0, rotate: `${Math.random() * 240 - 120}deg` },
    ], { duration: 480 + Math.random() * 380, delay: tarda + Math.random() * 70, easing: "ease-out", fill: "both" });
    a.onfinish = a.oncancel = () => p.remove();
  }
}
/** Anillos que se abren en el agua (aplastados, porque se ven de lado). */
export function ondas(en: Element | null | undefined, x: number, y: number, { ancho = 110, n = 3, color = "#eafcff", tarda = 0 } = {}) {
  const capa = en?.closest(".mn");
  if (!capa || quieto()) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    p.setAttribute("aria-hidden", "true");
    p.style.cssText = `position:fixed;left:${x - ancho / 2}px;top:${y - ancho * 0.2}px;width:${ancho}px;height:${ancho * 0.4}px;border-radius:50%;border:2px solid ${color};pointer-events:none;z-index:7`;
    capa.append(p);
    const a = p.animate([{ scale: ".25", opacity: 0.95 }, { scale: `${1.15 + i * 0.22}`, opacity: 0 }], { duration: 640 + i * 150, delay: tarda + i * 130, easing: "cubic-bezier(.15,.6,.4,1)", fill: "both" });
    a.onfinish = a.oncancel = () => p.remove();
  }
}
/** Gotas que saltan del agua y vuelven a caer. */
export function gotas(en: Element | null | undefined, x: number, y: number, { n = 12, fuerza = 1 } = {}) {
  const capa = en?.closest(".mn");
  if (!capa || quieto()) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i"), s = 3 + Math.random() * 5, dx = ((i + Math.random()) / n - 0.5) * 140 * fuerza, h = (30 + Math.random() * 52) * fuerza;
    p.setAttribute("aria-hidden", "true");
    p.style.cssText = `position:fixed;left:${x - s / 2}px;top:${y}px;width:${s}px;height:${s * 1.35}px;border-radius:50% 50% 50% 50%/65% 65% 40% 40%;background:#e4f9ff;box-shadow:0 0 4px #9fe3ff;pointer-events:none;z-index:9`;
    capa.append(p);
    const a = p.animate([
      { translate: "0 0", opacity: 1, easing: "cubic-bezier(.2,.6,.6,1)" },
      { translate: `${dx * 0.6}px ${-h}px`, opacity: 1, offset: 0.45, easing: "cubic-bezier(.4,0,.8,.4)" },
      { translate: `${dx}px ${10 + Math.random() * 14}px`, opacity: 0.2 },
    ], { duration: 420 + h * 3, fill: "both" });
    a.onfinish = a.oncancel = () => p.remove();
  }
}
/** El golpe que sienten las cosas: bajan un poco y vuelven. */
export const temblor = (el: Element | null | undefined, px = 4, tarda = 0) => void (!quieto() && el?.animate([{ translate: "0 0" }, { translate: `0 ${px}px`, offset: 0.2 }, { translate: `${px * 0.3}px ${-px * 0.6}px`, offset: 0.48 }, { translate: `${-px * 0.2}px ${px * 0.25}px`, offset: 0.74 }, { translate: "0 0" }], { duration: 300, delay: tarda }));

export const son = {
  /** Unos dedos que graban en el yeso: raspan, y suena la letra que queda. */
  graba: (n: number) => (soplo(0, 0.13, 2300, 1100, { vol: 0.22, q: 2.2, tiembla: 55 }), nota(520 * 2 ** (Math.min(n, 12) / 12), 0.06, 0.22, "triangle", 0.08)),
  /** La palma que borra. */
  borra: () => soplo(0, 0.34, 800, 1700, { vol: 0.22, q: 0.9, tiembla: 14, sube: 0.4 }),
  /** Una letra que se enciende en el final. */
  arde: (n: number) => (nota(392 * 2 ** (n / 12), 0, 0.34, "triangle", 0.1), golpe(0, 0.05, 2800, 0.07, 1.4)),
  /** El coro corto del final. */
  oro: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.07, 1.3, "triangle", 0.11)),
  /** La piedra que entra en el río. */
  chapuzon: () => (soplo(0, 0.3, 2800, 600, { vol: 0.4, q: 0.8, sube: 0.08 }), nota(620, 0, 0.14, "sine", 0.18, 190), nota(700, 0.17, 0.08, "sine", 0.07, 1200)),
  /** La que se hunde: un glu sordo y sus burbujas. */
  hunde: () => (nota(420, 0, 0.24, "sine", 0.22, 120), soplo(0, 0.2, 900, 400, { vol: 0.2 }), [0.28, 0.4, 0.5].forEach((t, i) => nota(430 + i * 90, t, 0.07, "sine", 0.08, 900 + i * 120))),
  /** Piedra contra piedra, con peso. `n`: cuántas van. */
  roca: (n = 0) => (golpe(0, 0.09, 560 + n * 26, 0.55, 1.3), golpe(0, 0.035, 1900, 0.2, 2), nota(170 + n * 5, 0, 0.13, "sine", 0.28, 80)),
  /** Un libro gordo que entra en su sitio. */
  libro: () => (golpe(0, 0.085, 520, 0.55, 1.1), golpe(0.012, 0.05, 1500, 0.22, 1.6), nota(180, 0, 0.11, "sine", 0.24, 90)),
  /** El lomo que resbala, y el golpe al caer sobre la mesa. */
  resbala: () => (soplo(0, 0.24, 1700, 600, { vol: 0.2, q: 1.6, tiembla: 32 }), golpe(0.46, 0.07, 430, 0.34), golpe(0.56, 0.05, 520, 0.18)),
  /** Una luz que pasa de lado a lado. */
  barre: () => (soplo(0, 0.7, 900, 3800, { vol: 0.1, q: 1.4, sube: 0.6 }), [0, 4, 7, 12, 16].forEach((k, i) => nota(523 * 2 ** (k / 12), i * 0.09, 0.4, "sine", 0.08))),
  /** La tela que se corre. */
  tela: (fuerza = 1) => soplo(0, 0.28 + 0.18 * fuerza, 500, 1500, { vol: 0.17 * fuerza, q: 0.7, tiembla: 9, sube: 0.4 }),
  /** Se abre de golpe y entra la luz. */
  descubre: () => (soplo(0, 0.5, 600, 2600, { vol: 0.3, q: 0.7, sube: 0.25 }), golpe(0.06, 0.08, 480, 0.3), [0, 4, 7, 12].forEach((k, i) => nota(523 * 2 ** (k / 12), 0.16 + i * 0.06, 0.9, "triangle", 0.12))),
};
