/** Cómo se mueven las cosas en Familias, Cordón, Trigo y Panes: llegan volando a su sitio, cuelgan del dedo, se corren para hacer lugar. Con «reducir movimiento», todo está ya en su lugar. */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { quieto } from "@/games/chispa";

/** El tamaño de una caja, al día. */
export function useCaja(caja: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [x, pon] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const c = caja.current;
    if (!c) return;
    const mide = () => pon((a) => (a.w === c.clientWidth && a.h === c.clientHeight ? a : { w: c.clientWidth, h: c.clientHeight }));
    mide();
    const o = new ResizeObserver(mide);
    o.observe(c);
    return () => o.disconnect();
  }, [caja]);
  return x;
}
type Llega = { ms?: number; tarda?: number; /** Cuánto sube por el camino, en píxeles. */ arco?: number; giro?: number; /** Que no cambie de tamaño por el camino. */ igual?: boolean };
/** Trae algo desde donde estaba en la pantalla hasta su sitio: vuela en arco, se pasa un poquito y se asienta. */
export function llega(el: Element | null | undefined, de: DOMRect | null | undefined, { ms = 460, tarda = 0, arco = 26, giro = 0, igual }: Llega = {}): Animation | undefined {
  if (!el || !de?.width || quieto()) return;
  const a = el.getBoundingClientRect(), dx = de.left + de.width / 2 - a.left - a.width / 2, dy = de.top + de.height / 2 - a.top - a.height / 2, s = igual ? 1 : Math.max(0.35, Math.min(2.4, de.width / (a.width || 1)));
  return el.animate([
    { translate: `${dx}px ${dy}px`, scale: `${s}`, rotate: `${giro}deg`, easing: "cubic-bezier(.35,0,.5,1)" },
    { translate: `${dx * 0.4}px ${dy * 0.4 - arco}px`, scale: `${1 + (s - 1) * 0.4 + 0.08}`, rotate: `${-giro * 0.4}deg`, offset: 0.42, easing: "cubic-bezier(.5,0,.8,.7)" },
    { translate: "0px 0px", scale: "1.1 .84", rotate: "0deg", offset: 0.76, easing: "ease-out" },
    { translate: "0px -5px", scale: ".97 1.06", offset: 0.88, easing: "ease-in" },
    { translate: "0px 0px", scale: "1" },
  ], { duration: ms, delay: tarda, fill: "backwards" });
}
/** Una copia que se ve pero no se toca, encima del tablero, para lo que se va: se borra sola al acabar. */
export function copia(el: Element | null | undefined, cuadros: Keyframe[], o: KeyframeAnimationOptions & { de?: DOMRect } = {}): Animation | undefined {
  const capa = el?.closest(".mn"), r = o.de ?? el?.getBoundingClientRect();
  if (!el || !capa || !r?.width || quieto()) return;
  const c = el.cloneNode(true) as HTMLElement;
  for (const x of [c, ...c.querySelectorAll("[data-testid],[id]")]) (x.removeAttribute("data-testid"), x.removeAttribute("id"));
  c.setAttribute("aria-hidden", "true");
  Object.assign(c.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: "0", zIndex: "8", pointerEvents: "none", animation: "none", opacity: "1" });
  capa.append(c);
  const a = c.animate(cuadros, { duration: 500, fill: "both", ...o });
  a.onfinish = a.oncancel = () => c.remove();
  return a;
}
/** Lo que va de la mano cuelga del dedo: se ladea al llevarlo de prisa, y al parar se mece hasta quedarse quieto. */
export function useCuelga(lleva: boolean, tope = 24): RefObject<HTMLDivElement | null> {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!lleva || quieto()) return;
    let a = 0, va = 0, x = NaN, corre = 0, id = 0, antes = performance.now();
    const mueve = (ev: PointerEvent) => {
      if (!Number.isNaN(x)) corre += ev.clientX - x;
      x = ev.clientX;
    };
    const paso = (ya: number) => {
      const s = Math.min(0.04, (ya - antes) / 1000);
      antes = ya;
      va += corre * 9 - (a * 150 + va * 8) * s;
      corre = 0;
      a = Math.max(-tope, Math.min(tope, a + va * s));
      if (el.current) el.current.style.rotate = `${a.toFixed(2)}deg`;
      id = requestAnimationFrame(paso);
    };
    addEventListener("pointermove", mueve);
    id = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("pointermove", mueve);
    };
  }, [lleva, tope]);
  return el;
}
/** Cuando se va una cosa de una fila, las demás se corren a su sitio nuevo sin dar saltos. Cada una lleva su nombre en `data-id`. */
export function useSeCorren(caja: RefObject<HTMLElement | null>) {
  const antes = useRef(new Map<string, [number, number]>()), ancho = useRef(0);
  useLayoutEffect(() => {
    const c = caja.current;
    if (!c) return;
    const ahora = new Map<string, [number, number]>(), igual = ancho.current === c.clientWidth;
    ancho.current = c.clientWidth;
    for (const x of c.querySelectorAll<HTMLElement>("[data-id]")) {
      const id = x.dataset.id!, [l, t] = [x.offsetLeft, x.offsetTop], a = antes.current.get(id);
      ahora.set(id, [l, t]);
      if (a && igual && (a[0] !== l || a[1] !== t) && !quieto()) x.animate([{ translate: `${a[0] - l}px ${a[1] - t}px` }, { translate: "0px 0px" }], { duration: 340, easing: "cubic-bezier(.3,1.35,.5,1)" });
    }
    antes.current = ahora;
  });
}
/** Nadie ha tocado nada en un buen rato: es hora de enseñar, con un brinquito, qué se puede tocar. */
export function useOcio(quieta: boolean, ms = 7000): boolean {
  const [ocio, pon] = useState(false);
  useEffect(() => {
    if (quieta) return pon(false);
    let id = 0;
    const otra = () => {
      clearTimeout(id);
      pon(false);
      id = window.setTimeout(() => pon(true), ms);
    };
    otra();
    addEventListener("pointerdown", otra, true);
    addEventListener("keydown", otra, true);
    return () => {
      clearTimeout(id);
      removeEventListener("pointerdown", otra, true);
      removeEventListener("keydown", otra, true);
    };
  }, [quieta, ms]);
  return ocio;
}
let medida: CanvasRenderingContext2D | null = null;
const anchos = new Map<string, number>();
/** El tamaño de letra más grande con que un texto cabe en una caja de `w`×`h` sin partir palabras. `peso`: lo gruesa que va la letra. */
export function letraQueCabe(texto: string, w: number, h: number, max: number, min = 11.5, { peso = 750, renglon = 1.17, familia = getComputedStyle(document.body).fontFamily } = {}): number {
  medida ??= document.createElement("canvas").getContext("2d");
  const ancho = (x: string) => {
    const k = `${peso}${familia}${x}`;
    let a = anchos.get(k);
    if (a === undefined) ((medida!.font = `${peso} 100px ${familia}`), anchos.set(k, (a = medida!.measureText(x).width / 100)));
    return a;
  };
  const palabras = texto.split(" ").map(ancho), hueco = ancho(" ");
  for (let s = max; s > min; s -= 0.25) {
    let filas = 1, va = 0, cabe = true;
    for (const p of palabras) {
      if (p * s > w) cabe = false;
      if (va && (va + hueco + p) * s > w) (filas++, (va = p));
      else va += (va ? hueco : 0) + p;
    }
    if (cabe && filas * s * renglon <= h) return s;
  }
  return min;
}
type Lanza = { ms?: number; tarda?: number; /** Cuánto sube por el camino, en píxeles. */ arco?: number; giro?: number; /** El ancho del dibujo al salir y al llegar. */ de?: number; a?: number; al?: () => void };
/** Lanza un dibujo de una caja a otra, en arco y por encima del tablero. Al llegar se borra y avisa con `al` (con «reducir movimiento», avisa enseguida). */
export function lanza(quien: Element | null | undefined, src: string, sale: DOMRect | undefined, hasta: DOMRect | undefined, { ms = 620, tarda = 0, arco = 80, giro = 220, de = 40, a = de, al }: Lanza = {}) {
  const capa = quien?.closest(".mn");
  if (!capa || !sale?.width || !hasta?.width || quieto()) return void al?.();
  const c = new Image(), medio = (r: DOMRect, x: "left" | "top") => (x === "left" ? r.left + r.width / 2 : r.top + r.height / 2) - de / 2;
  c.src = src;
  c.alt = "";
  Object.assign(c.style, { position: "fixed", left: "0", top: "0", width: `${de}px`, height: `${de}px`, objectFit: "contain", zIndex: "9", pointerEvents: "none" });
  capa.append(c);
  const x0 = medio(sale, "left"), y0 = medio(sale, "top"), dx = medio(hasta, "left") - x0, dy = medio(hasta, "top") - y0;
  const cuadros = Array.from({ length: 11 }, (_, i) => {
    const u = i / 10, s = (1 + (a / de - 1) * u) * (1 + 0.3 * Math.sin(Math.PI * u));
    return { transform: `translate(${x0 + dx * u}px, ${y0 + dy * u - arco * 4 * u * (1 - u)}px) rotate(${giro * u}deg) scale(${s})`, opacity: i === 0 ? 0.2 : 1 };
  });
  const v = c.animate(cuadros, { duration: ms, delay: tarda, fill: "both", easing: "cubic-bezier(.35,.1,.6,1)" });
  v.onfinish = () => (c.remove(), al?.());
  v.oncancel = () => c.remove();
}
/** Un número que corre hasta el nuevo, después de esperar a que llegue lo que lo hace subir. */
export function useCorre(n: number, espera = 0, ms = 700): number {
  const [ve, pon] = useState(n), va = useRef(n);
  useEffect(() => {
    const de = va.current;
    if (de === n) return;
    if (n < de || quieto()) return pon((va.current = n));
    let id = 0;
    const t0 = performance.now() + espera, paso = (ya: number) => {
      const u = Math.max(0, Math.min(1, (ya - t0) / ms));
      pon((va.current = Math.round(de + (n - de) * (1 - (1 - u) ** 3))));
      if (u < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [n, espera, ms]);
  return ve;
}
