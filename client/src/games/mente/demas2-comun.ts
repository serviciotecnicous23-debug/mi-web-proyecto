/** Lo que comparten ¿Dónde fue?, Los graneros de José y La oveja perdida para su escena final. */
import { useEffect } from "react";

/** Mientras se cuenta el final, un toque en cualquier parte lo salta (se espera un poco para que no cuente el mismo dedo de la última jugada). */
export function useSaltaFinal(acabo: boolean, ms = 900) {
  useEffect(() => {
    if (!acabo) return;
    const salta = () => dispatchEvent(new Event("mn-salta-final"));
    const id = setTimeout(() => addEventListener("click", salta, true), ms);
    return () => (clearTimeout(id), removeEventListener("click", salta, true));
  }, [acabo, ms]);
}

const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Algo suelto encima del tablero, que no se toca y se borra solo al acabar su movimiento. */
function suelto(en: Element | null | undefined, css: string, html: string, cuadros: Keyframe[], o: KeyframeAnimationOptions) {
  const capa = en?.closest(".mn");
  if (!capa || quieto()) return;
  const p = document.createElement("i");
  p.className = "dm-suelto";
  p.setAttribute("aria-hidden", "true");
  p.style.cssText = css;
  p.innerHTML = html;
  capa.append(p);
  const a = p.animate(cuadros, { fill: "both", ...o });
  a.onfinish = a.oncancel = () => p.remove();
}
/** Quita lo suelto que quede (otra jugada llegó antes de terminar la anterior). */
export const limpia = (en: Element | null | undefined) => en?.closest(".mn")?.querySelectorAll(".dm-suelto").forEach((x) => x.remove());

/** Granos de trigo que corren en arco de un sitio a otro, uno tras otro. */
export function granos(en: Element | null | undefined, de: DOMRect | undefined, a: DOMRect | undefined, { n = 12, tarda = 0, ms = 560 } = {}) {
  if (!de?.width || !a?.width) return;
  const x0 = de.left + de.width / 2, y0 = de.top + de.height / 2, x1 = a.left + a.width / 2, y1 = a.top + a.height * 0.35;
  for (let i = 0; i < n; i++) {
    const r = () => (Math.random() - 0.5) * 14, sx = x0 + r(), sy = y0 + r(), ex = x1 + r(), ey = y1 + r(), alto = 34 + Math.random() * 30;
    suelto(en, "position:fixed;left:0;top:0;width:7px;height:10px;margin:-5px 0 0 -3px;border-radius:50%;background:linear-gradient(#ffe89a,#d9962a);box-shadow:0 1px 2px #0007;pointer-events:none;z-index:8", "", [
      { translate: `${sx}px ${sy}px`, rotate: "0deg", opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { translate: `${(sx + ex) / 2}px ${Math.min(sy, ey) - alto}px`, rotate: "180deg", offset: 0.5 },
      { translate: `${ex}px ${ey}px`, rotate: "340deg", opacity: 1, offset: 0.92 },
      { translate: `${ex}px ${ey + 6}px`, opacity: 0 },
    ], { duration: ms, delay: tarda + i * 38, easing: "cubic-bezier(.4,.1,.6,1)" });
  }
}
/** Tres vecinos pintados: arriba como llegan, abajo ya con su trigo. Todos miran a la izquierda; `vuelta`: de regreso. */
export const GENTE = "/arte-juegos/v1/mente/graneros-gente.webp";
const persona = (i: number, { con = false, triste = false, vuelta = false } = {}) =>
  `<b style="display:block;height:100%;background:url(${GENTE}) ${(i % 3) * 50}% ${con ? 100 : 0}%/300% 200%${vuelta ? ";transform:scaleX(-1)" : ""}${triste ? ";filter:grayscale(.75) brightness(.82)" : ""}"></b>`;
/**
 * La gente que llega a pedir pan: entra caminando desde `desde` hasta `hasta`, recibe su trigo y se va contenta (brincando);
 * si no hay, vuelve despacio y sin nada. Todo en línea a la altura `y`.
 */
export function gente(en: Element | null | undefined, desde: number, hasta: number, y: number, { n = 3, sin = false, tarda = 0 } = {}) {
  const ALTO = 54, ANCHO = 42, SEPARA = 31, css = `position:fixed;left:0;top:0;width:${ANCHO}px;height:${ALTO}px;margin:${3 - ALTO}px 0 0 ${-ANCHO / 2}px;transform-origin:50% 100%;pointer-events:none;z-index:8;filter:drop-shadow(0 2px 2px #0007)`;
  for (let i = 0; i < n; i++) {
    const meta = hasta + i * SEPARA, sale = desde + i * SEPARA, t = tarda + i * 150, dur = 2100;
    // camina: sube y baja con cada paso, meciéndose un poco
    const pasos = (a: number, b: number, o0: number, o1: number, k0 = sin ? 2.5 : 4) => Array.from({ length: 9 }, (_, k) => ({ translate: `${a + ((b - a) * k) / 8}px ${y - (k % 2) * k0}px`, rotate: `${k % 8 ? (k % 2 ? 1 : -1) * 3.5 : 0}deg`, offset: o0 + ((o1 - o0) * k) / 8 }));
    const quieta = (o: Keyframe) => ({ translate: `${meta}px ${y}px`, rotate: "0deg", ...o });
    // primero sin nada; al recibir, la misma persona con su trigo
    suelto(en, css, persona(i), [{ opacity: 0, translate: `${sale}px ${y}px`, offset: 0 }, { opacity: 1, offset: 0.06 }, ...pasos(sale, meta, 0.061, 0.4, 4), quieta({ opacity: 1, offset: 0.48 }), quieta({ opacity: 0, offset: 0.485 }), quieta({ opacity: 0, offset: 1 })], { duration: dur, delay: t });
    suelto(en, css, persona(i, { con: !sin, triste: sin, vuelta: true }), [quieta({ opacity: 0, offset: 0 }), quieta({ opacity: 0, offset: 0.475 }), quieta({ opacity: 1, scale: "1", offset: 0.48 }), quieta(sin ? { scale: "1 .95", offset: 0.55 } : { translate: `${meta}px ${y - 13}px`, scale: "1.06", offset: 0.54 }), quieta({ scale: "1", offset: 0.61 }), ...pasos(meta, sale, 0.62, 0.94), { opacity: 1, offset: 0.941 }, { opacity: 0, translate: `${sale}px ${y}px`, offset: 1 }], { duration: dur * (sin ? 1.15 : 1), delay: t });
  }
}
/** Un dibujo (el de un ratón, un ladrón o el agua) que se lleva el trigo y se va. */
export function huye(en: Element | null | undefined, de: DOMRect | undefined, html: string) {
  if (!de?.width) return;
  const x = de.left + de.width / 2, y = de.top + de.height * 0.6;
  suelto(en, "position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;display:grid;place-items:center;border-radius:50%;background:#7a2716;color:#fff;box-shadow:0 3px 8px #000a;pointer-events:none;z-index:9", html, [
    { translate: `${x}px ${y}px`, scale: "0", opacity: 1 }, { translate: `${x}px ${y - 18}px`, scale: "1.15", offset: 0.18 }, { translate: `${x}px ${y}px`, scale: "1", offset: 0.3 },
    { translate: `${x + 40}px ${y - 8}px`, rotate: "12deg", offset: 0.5 }, { translate: `${x + 90}px ${y}px`, rotate: "-12deg", offset: 0.68 }, { translate: `${x + 220}px ${y - 6}px`, opacity: 0 },
  ], { duration: 1500, easing: "ease-in-out" });
}
