/**
 * Lo que hace que los juegos se sientan vivos (pedido de Luis, 31-dic-2026): los botones se hunden y rebotan, sueltan una onda y chispas
 * donde se tocan, y lo bueno se celebra con luz. Un solo lienzo encima de toda la página, que solo trabaja mientras hay algo que pintar.
 * Con «reducir movimiento» no se mueve nada; el toque suave se sigue oyendo. Guía: docs/juegos-vivos.md.
 */
import { useEffect } from "react";
import { golpe, nota, ultimoSonido } from "./templo/mesa/mesa-sonido";

export const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Una vibración corta, donde el teléfono deja. */
export const vibra = (x: number | number[]) => {
  try {
    navigator.vibrate?.(x);
  } catch {
    /* no todos los teléfonos dejan */
  }
};

export const ORO = ["#ffd66b", "#ffb02e", "#fff1c2"];
/** La racha calienta la luz: de oro a brasa y de brasa a llama viva. */
const CALOR = [ORO, ["#ffb02e", "#ff8a1f", "#ffe6a8"], ["#ff8a1f", "#ff5a1f", "#ffd66b"], ["#ff5a1f", "#ff2e4d", "#ffb02e"], ["#7fd4ff", "#ffffff", "#ffd66b"]];
export const calorDe = (racha: number) => CALOR[racha > 11 ? 4 : racha > 7 ? 3 : racha > 4 ? 2 : racha > 2 ? 1 : 0];

type Caja = { x: number; y: number; w: number; h: number; r: number };
/** `t`: 0 chispa (una rayita que cae), 1 brasa (una luz que sube), 2 anillo, 3 onda (dentro de su caja), 4 hoja (gira al caer), 5 pedazo (lo que se rompe). */
type Punto = { t: 0 | 1 | 2 | 3 | 4 | 5; x: number; y: number; vx: number; vy: number; g: number; r: number; va: number; dura: number; c: string; caja?: Caja; giro?: number; /** La forma del pedazo, desde su centro. */ puntas?: number[] };
const MUCHOS = 460;
const vivos: Punto[] = [];
let lienzo: HTMLCanvasElement | null = null, g: CanvasRenderingContext2D | null = null, corre = 0, antes = 0, escala = 1;

function arranca() {
  if (!lienzo) {
    lienzo = document.createElement("canvas");
    lienzo.setAttribute("aria-hidden", "true");
    lienzo.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000";
    g = lienzo.getContext("2d");
  }
  (document.fullscreenElement ?? document.body).append(lienzo);
  escala = Math.min(2, devicePixelRatio || 1);
  lienzo.width = lienzo.clientWidth * escala;
  lienzo.height = lienzo.clientHeight * escala;
  antes = performance.now();
  corre = requestAnimationFrame(paso);
}
const pon = (p: Punto) => {
  if (vivos.length >= MUCHOS) return;
  vivos.push(p);
  if (!corre) arranca();
};
const rect = (c: CanvasRenderingContext2D, k: Caja) => {
  c.beginPath();
  if (c.roundRect) c.roundRect(k.x, k.y, k.w, k.h, Math.min(k.r, k.w / 2, k.h / 2));
  else c.rect(k.x, k.y, k.w, k.h);
};
function paso(ya: number) {
  const s = Math.min(0.05, Math.max(0, (ya - antes) / 1000)), c = g!;
  antes = ya;
  c.setTransform(escala, 0, 0, escala, 0, 0);
  c.globalAlpha = 1;
  c.clearRect(0, 0, lienzo!.width, lienzo!.height);
  for (let i = vivos.length - 1; i >= 0; i--) {
    const p = vivos[i], k = 1 - (p.va += s) / p.dura;
    if (k <= 0) {
      vivos[i] = vivos[vivos.length - 1];
      vivos.pop();
      continue;
    }
    if (p.va < 0) continue;
    p.vy += p.g * s;
    p.vx *= 1 - 1.6 * s;
    p.x += p.vx * s;
    p.y += p.vy * s;
    c.globalAlpha = Math.min(1, k * 1.7);
    if (p.t === 0) {
      c.lineCap = "round";
      c.strokeStyle = p.c;
      c.lineWidth = p.r * (0.4 + k * 0.6);
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
      c.stroke();
    } else if (p.t === 1) {
      const r = p.r * (0.5 + k * 0.5), luz = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.6);
      luz.addColorStop(0, p.c);
      luz.addColorStop(0.32, `${p.c}aa`);
      luz.addColorStop(1, `${p.c}00`);
      c.fillStyle = luz;
      c.fillRect(p.x - r * 2.6, p.y - r * 2.6, r * 5.2, r * 5.2);
    } else if (p.t === 2) {
      c.strokeStyle = p.c;
      c.lineWidth = 1 + 4 * k;
      c.beginPath();
      c.arc(p.x, p.y, p.r * (1 - k ** 3), 0, 7);
      c.stroke();
    } else if (p.t === 3) {
      c.save();
      rect(c, p.caja!);
      c.clip();
      c.globalAlpha = 0.26 * k;
      c.fillStyle = p.c;
      c.beginPath();
      c.arc(p.x, p.y, p.r * (1 - k ** 2.4), 0, 7);
      c.fill();
      c.restore();
    } else if (p.t === 5) {
      const q = p.puntas!;
      p.giro! += s * p.vx * 0.045;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.giro!);
      c.fillStyle = p.c;
      c.beginPath();
      for (let j = 0; j < q.length; j += 2) c.lineTo(q[j], q[j + 1]);
      c.closePath();
      c.fill();
      // el canto, con luz
      c.strokeStyle = "#ffffff3d";
      c.lineWidth = 1;
      c.stroke();
      c.restore();
    } else {
      p.giro! += s * 5;
      c.save();
      c.translate(p.x + Math.sin(p.giro!) * 5, p.y);
      c.rotate(p.giro! * 0.7);
      c.scale(1, Math.cos(p.giro! * 1.3));
      c.fillStyle = p.c;
      c.beginPath();
      c.ellipse(0, 0, p.r, p.r * 0.46, 0, 0, 7);
      c.fill();
      c.restore();
    }
  }
  if (vivos.length) corre = requestAnimationFrame(paso);
  else {
    corre = 0;
    lienzo!.remove();
  }
}

type Como = { n?: number; colores?: string[]; fuerza?: number; /** Cuánto tiran hacia arriba (0 a 1). */ arriba?: number; espera?: number };
const uno = (c: string[]) => c[Math.floor(Math.random() * c.length)];
/** Chispas que saltan de un punto de la pantalla. */
export function chispas(x: number, y: number, { n = 16, colores = ORO, fuerza = 1, arriba = 0.35, espera = 0 }: Como = {}) {
  if (quieto()) return;
  for (let i = 0; i < n; i++) {
    const a = ((i + Math.random()) / n) * Math.PI * 2, v = (100 + Math.random() * 300) * fuerza;
    pon({ t: 0, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - arriba * 240 * fuerza, g: 640, r: 2 + Math.random() * 2.6, va: -espera / 1000, dura: 0.36 + Math.random() * 0.36, c: uno(colores) });
  }
}
/** Brasas que suben despacio desde un sitio de ancho `ancho`. */
export function brasas(x: number, y: number, { n = 10, colores = ORO, fuerza = 1, ancho = 40, espera = 0 }: Como & { ancho?: number } = {}) {
  if (quieto()) return;
  for (let i = 0; i < n; i++) pon({ t: 1, x: x + (Math.random() - 0.5) * ancho, y, vx: (Math.random() - 0.5) * 60 * fuerza, vy: -(50 + Math.random() * 130) * fuerza, g: -40, r: 2 + Math.random() * 3, va: -Math.random() * 0.25 - espera / 1000, dura: 0.7 + Math.random() * 0.8, c: uno(colores) });
}
/** Hojas o pétalos que caen dando vueltas. */
export function hojas(x: number, y: number, { n = 16, colores = ["#8fbf4d", "#5e9a3a", "#c8dd84"], fuerza = 1, ancho = 120, espera = 0 }: Como & { ancho?: number } = {}) {
  if (quieto()) return;
  for (let i = 0; i < n; i++) pon({ t: 4, x: x + (Math.random() - 0.5) * ancho, y, vx: (Math.random() - 0.5) * 150 * fuerza, vy: -(40 + Math.random() * 130) * fuerza, g: 210, r: 4 + Math.random() * 4, va: -Math.random() * 0.2 - espera / 1000, dura: 1.1 + Math.random() * 0.9, c: uno(colores), giro: Math.random() * 6 });
}
/** Un anillo de luz que se abre. */
export const anillo = (x: number, y: number, r = 70, c = ORO[0]) => void (!quieto() && pon({ t: 2, x, y, vx: 0, vy: 0, g: 0, r, va: 0, dura: 0.5, c }));
/** El centro de algo, en la pantalla. */
export const centro = (b: Element): [number, number] => {
  const r = b.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
};
/** Chispas que salen del borde de algo, hacia afuera: un botón importante, una carta que entra en su lugar. */
export function chispasDe(b: Element | null | undefined, { n = 22, colores = ORO, fuerza = 1, espera = 0 }: Como = {}) {
  if (!b || quieto()) return;
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < n; i++) {
    const a = ((i + Math.random()) / n) * Math.PI * 2, px = Math.max(-1, Math.min(1, Math.cos(a) * 1.4)) * (r.width / 2), py = Math.max(-1, Math.min(1, Math.sin(a) * 1.4)) * (r.height / 2), v = (60 + Math.random() * 170) * fuerza;
    pon({ t: 0, x: x + px, y: y + py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * fuerza, g: 480, r: 1.9 + Math.random() * 2.2, va: -espera / 1000, dura: 0.34 + Math.random() * 0.36, c: uno(colores) });
  }
}

/** Algo se rompe donde está: sus pedazos saltan y caen. Lo de debajo lo esconde quien la llama. */
export function pedazos(b: Element | null | undefined, { n = 18, colores, fuerza = 1, espera = 0 }: Como = {}) {
  if (!b || quieto()) return;
  const r = b.getBoundingClientRect(), e = getComputedStyle(b).backgroundColor, tinta = colores ?? [e === "rgba(0, 0, 0, 0)" ? "#8a6a4a" : e];
  // una cuadrícula torcida: cada cuadro es un pedazo, y entre todos llenan la caja
  const filas = Math.max(1, Math.round(Math.sqrt((n * r.height) / r.width))), cols = Math.max(1, Math.round(n / filas)), w = r.width / cols, h = r.height / filas;
  const punta = new Map<string, [number, number]>(), en = (i: number, j: number) => {
    const k = `${i} ${j}`;
    if (!punta.has(k)) punta.set(k, [r.left + w * (i + (i && i < cols ? (Math.random() - 0.5) * 0.8 : 0)), r.top + h * (j + (j && j < filas ? (Math.random() - 0.5) * 0.8 : 0))]);
    return punta.get(k)!;
  };
  for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
    const q = [en(i, j), en(i + 1, j), en(i + 1, j + 1), en(i, j + 1)], x = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, y = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4, lado = (x - r.left) / r.width - 0.5;
    pon({ t: 5, x, y, vx: (lado * 260 + (Math.random() - 0.5) * 120) * fuerza, vy: -(40 + Math.random() * 190) * fuerza, g: 980, r: w, va: -espera / 1000, dura: 0.7 + Math.random() * 0.4, c: uno(tinta), giro: 0, puntas: q.flatMap(([a, o]) => [a - x, o - y]) });
  }
}

// ------------------------------------------------------------ los botones
const BOTON = "button,a[href],summary,[role=button],[role=radio],[role=tab]", FUERA = "header:not(.jm-mesa>header),footer,nav,.sr-only,.m3-teclas,[data-sin-chispa]";
/** Los que empiezan algo: sueltan chispas y vibran un poquito. */
const PRINCIPAL = ".jg-jugar,.mn-si,.mn-sigue,.m3-boton.claro,[data-chispa]";
/** Donde también suenan (en la lista de juegos, no: todavía no se está jugando). */
const SUENAN = ".jm,.jm-mesa,.jm-final,.mn,.ac,.m3,.cj-hoja,.sj";
let abajo: { b: HTMLElement; a: Animation; f: number } | null = null, bajo = 0;

function hunde(ev: PointerEvent) {
  bajo = performance.now();
  if (ev.button || !ev.isPrimary || quieto()) return;
  const b = (ev.target as Element).closest?.<HTMLElement>(BOTON);
  if (!b || b.closest(FUERA) || (b as HTMLButtonElement).disabled) return;
  const r = b.getBoundingClientRect();
  if (r.width < 14) return;
  suelta(false);
  // lo grande se hunde menos: unos píxeles por lado, sea del tamaño que sea
  const f = 1 - Math.min(0.085, 8 / Math.max(r.width, r.height)), e = getComputedStyle(b), x = ev.clientX, y = ev.clientY;
  abajo = { b, f, a: b.animate({ scale: [f] }, { duration: 75, easing: "ease-out", fill: "forwards" }) };
  pon({ t: 3, x, y, vx: 0, vy: 0, g: 0, r: Math.hypot(Math.max(x - r.left, r.right - x), Math.max(y - r.top, r.bottom - y)), va: 0, dura: 0.46, c: e.color, caja: { x: r.left, y: r.top, w: r.width, h: r.height, r: parseFloat(e.borderTopLeftRadius) || 0 } });
}
function suelta(salta: boolean) {
  const x = abajo;
  abajo = null;
  if (!x) return;
  x.a.cancel();
  const d = 1 - x.f;
  if (x.b.isConnected) x.b.animate({ scale: salta ? [x.f, 1 + d * 0.75, 1 - d * 0.3, 1] : [x.f, 1] }, { duration: salta ? 360 : 130, easing: "ease-out" });
}
const sube = () => suelta(true), cancela = () => suelta(false);
function pulsa(ev: MouseEvent) {
  const b = (ev.target as Element).closest?.<HTMLElement>(BOTON);
  if (!b || b.closest(FUERA)) return;
  const grande = b.matches(PRINCIPAL), suena = !!b.closest(SUENAN), desde = ev.detail ? bajo : performance.now();
  if (grande) {
    const [x, y] = ev.detail ? [ev.clientX, ev.clientY] : centro(b);
    chispasDe(b, { n: 20 });
    chispas(x, y, { n: 8, fuerza: 0.7 });
    vibra(8);
  }
  // si el juego no hizo su propio sonido con este toque, suena uno suave
  if (suena) setTimeout(() => {
    if (ultimoSonido() >= desde) return;
    if (grande) (nota(440, 0, 0.1, "triangle", 0.11, 660), golpe(0, 0.03, 1700, 0.12, 2));
    else golpe(0, 0.028, 1500, 0.1, 2.2);
  }, 30);
}

let van = 0;
/** Enciende los botones vivos mientras dure la página. Devuelve cómo apagarlos. */
export function enciende(): () => void {
  if (!van++) {
    document.addEventListener("pointerdown", hunde, true);
    addEventListener("pointerup", sube, true);
    addEventListener("pointercancel", cancela, true);
    document.addEventListener("click", pulsa, true);
  }
  return () => {
    if (--van) return;
    suelta(false);
    document.removeEventListener("pointerdown", hunde, true);
    removeEventListener("pointerup", sube, true);
    removeEventListener("pointercancel", cancela, true);
    document.removeEventListener("click", pulsa, true);
  };
}
export const useChispa = () => useEffect(enciende, []);
/** Dónde tocó el dedo la última vez (para que lo bueno salte de ahí). */
export const dedo = { x: 0, y: 0, en: -1e4 };
const anota = (ev: PointerEvent) => void ((dedo.x = ev.clientX), (dedo.y = ev.clientY), (dedo.en = performance.now()));
if (typeof document !== "undefined") for (const cual of ["pointerdown", "pointerup"] as const) document.addEventListener(cual, anota, { capture: true, passive: true });
