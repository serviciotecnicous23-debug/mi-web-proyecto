/** El marco de los juegos de acción en dos dimensiones: el lugar que se ve detrás, el lienzo a su tamaño y la marcha. Los de 3D usan mesa3d/Lienzo. */
import { useEffect, useRef, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import "@/games/mesa3d/mesa3d.css";

export interface Escena2D {
  /** El ancho y el alto en puntos de pantalla, y cuánto tapan los botones de arriba y de abajo. `fino`: puntos del lienzo por cada uno. */
  encuadra(w: number, h: number, tapa: { arriba: number; abajo: number }, fino: number): void;
  /** Un cuadro de pantalla: `dt` son los milisegundos desde el de antes. */
  pinta(c: CanvasRenderingContext2D, dt: number): void;
  baja(x: number, y: number, ev: PointerEvent): void;
  mueve(x: number, y: number, ev: PointerEvent): void;
  sube(x: number, y: number, ev: PointerEvent): void;
}
export function Lienzo2D<T extends Escena2D>({ juego, crea, alCrear, lista, arriba, abajo, espera, children }: { juego: string; crea: () => T; alCrear: (m: T | null) => void; lista: boolean; arriba: ReactNode; abajo: ReactNode; espera: string; children?: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null), lienzo = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const r = raiz.current!, l = lienzo.current!, c = l.getContext("2d")!, m = crea();
    let fino = 1, raf = 0, antes = performance.now();
    const mide = () => {
      const g = r.getBoundingClientRect();
      if (g.width < 10 || g.height < 10) return;
      // en pantallas anchas las placas van a los lados y no quitan alto
      const de = (s: string, arr: boolean) => {
        const el = r.querySelector<HTMLElement>(s), x = el?.getBoundingClientRect();
        return !x?.height || getComputedStyle(el!).position === "absolute" ? 14 : (arr ? x.bottom - g.top : g.bottom - x.top) + 8;
      };
      fino = Math.min(2.5, devicePixelRatio || 1);
      l.width = Math.round(g.width * fino);
      l.height = Math.round(g.height * fino);
      m.encuadra(g.width, g.height, { arriba: de("[data-orilla=arriba]", true), abajo: de("[data-orilla=abajo]", false) }, fino);
    };
    const paso = (t: number) => {
      raf = requestAnimationFrame(paso);
      const dt = Math.min(100, t - antes);
      antes = t;
      c.setTransform(fino, 0, 0, fino, 0, 0);
      c.clearRect(0, 0, l.width / fino, l.height / fino);
      m.pinta(c, dt);
    };
    const en = (f: "baja" | "mueve" | "sube") => (ev: PointerEvent) => {
      const g = l.getBoundingClientRect();
      try {
        if (f === "baja") l.setPointerCapture(ev.pointerId);
      } catch {
        // el dedo ya se levantó
      }
      m[f](ev.clientX - g.left, ev.clientY - g.top, ev);
    };
    const baja = en("baja"), mueve = en("mueve"), sube = en("sube"), ro = new ResizeObserver(mide);
    ro.observe(r);
    r.querySelectorAll("[data-orilla]").forEach((x) => ro.observe(x));
    mide();
    l.addEventListener("pointerdown", baja);
    l.addEventListener("pointermove", mueve);
    l.addEventListener("pointerup", sube);
    l.addEventListener("pointercancel", sube);
    raf = requestAnimationFrame(paso);
    alCrear(m);
    return () => {
      alCrear(null);
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const f = `/arte-juegos/v1/accion/f-${juego}`;
  return (
    <div ref={raiz} className="m3" style={{ "--alto": `url(${f}-alto.webp)`, "--ancho": `url(${f}-ancho.webp)` } as React.CSSProperties} data-juego={juego} data-lista={lista || undefined} data-testid={`mesa-${juego}`}>
      <canvas ref={lienzo} aria-hidden="true" />
      {!lista && <p className="m3-espera" role="status"><Loader2 className="animate-spin" aria-hidden="true" /> {espera}</p>}
      <div className="m3-arriba">{arriba}</div>
      <div className="m3-abajo">{abajo}</div>
      {children}
    </div>
  );
}
/** Baja una pintura y avisa cuando está. */
export const pinta = (nombre: string) => new Promise<HTMLImageElement>((bien, mal) => {
  const i = new Image();
  i.onload = () => bien(i);
  i.onerror = mal;
  i.src = `/arte-juegos/v1/${nombre}.webp`;
});
/** Una pintura ya a su tamaño en un lienzo aparte, con su sombra si hace falta: así cada cuadro solo la copia. */
export function sello(i: CanvasImageSource & { width: number; height: number }, ancho: number, fino: number, sombra = 0): HTMLCanvasElement {
  const w = Math.max(2, Math.round(ancho * fino)), h = Math.max(2, Math.round((w * i.height) / i.width)), m = Math.ceil(sombra * fino * 2), l = document.createElement("canvas"), c = l.getContext("2d")!;
  l.width = w + m * 2;
  l.height = h + m * 2;
  c.imageSmoothingQuality = "high";
  if (sombra) (c.shadowColor = "#0009"), (c.shadowBlur = sombra * fino * 1.6), (c.shadowOffsetY = sombra * fino * 0.7);
  c.drawImage(i, m, m, w, h);
  return l;
}
