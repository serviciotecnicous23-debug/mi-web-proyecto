/** El marco de React de una mesa 3D: crea el lienzo, le dice cuánto tapan los botones y lo suelta al salir. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Escena, type Aire, type Orillas } from "./escena";
import "./mesa3d.css";

/** El lugar que se ve detrás de cada mesa (uno para el teléfono parado y otro para la pantalla ancha). */
const FONDOS: Record<string, string> = { generala: "domino", jubileo: "terraza", ajedrez: "ajedrez", domino: "domino", ludo: "ludo", parchis: "ludo", damas: "jardin", "cuatro-en-raya": "terraza", "tres-en-raya": "ludo", memoria: "jardin", "damas-chinas": "domino", escaleras: "ajedrez", reversi: "lamparas", go: "lamparas", backgammon: "jardin", mancala: "terraza", casa: "sabio/f-casa", jerico: "accion/f-jerico", honda: "accion/f-honda", marrojo: "accion/f-marrojo", viajes: "accion/f-viajes", canaan: "accion/f-canaan", fuego: "accion/f-fuego", carros: "accion/f-carros", calzadas: "calzadas", pool: "domino" };
const fondoDe = (juego: string) => {
  const f = FONDOS[juego] ?? "ajedrez", ruta = `/arte-juegos/v1/${f.includes("/") ? f : `mesa3d/f-${f}`}`;
  return { "--alto": `url(${ruta}-alto.webp)`, "--ancho": `url(${ruta}-ancho.webp)` } as React.CSSProperties;
};

export interface Mesa3D {
  encuadra(o: Orillas, ms?: number): void;
  baja(ev: PointerEvent): void;
  arrastra(ev: PointerEvent): void;
  sube(ev: PointerEvent): void;
  suelta(): void;
}

export function Lienzo<T extends Mesa3D>({ juego, aire, crea, alCrear, lista, arriba, abajo, espera = "Poniendo la mesa…", children }: { juego: string; aire: Aire; crea: (e: Escena) => T; alCrear: (m: T | null) => void; lista: boolean; arriba?: ReactNode; espera?: string; abajo?: ReactNode; children?: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [falla, setFalla] = useState(false);
  useEffect(() => {
    const r = raiz.current!, c = lienzo.current!;
    let e: Escena, m: T;
    try {
      e = new Escena(c, aire);
      m = crea(e);
    } catch (error) {
      console.error(error);
      setFalla(true);
      return;
    }
    let primera = true;
    const hueco = r.querySelector("[data-hueco]");
    const mide = () => {
      const g = r.getBoundingClientRect();
      if (g.width < 10 || g.height < 10) return;
      // en pantallas anchas las placas van a los lados y no quitan alto
      const de = (s: string, lado: "top" | "bottom") => {
        const el = r.querySelector<HTMLElement>(s);
        const x = el?.getBoundingClientRect();
        if (!x?.height || getComputedStyle(el!).position === "absolute") return 16;
        // con el teléfono acostado, los botones pueden ir en una columna a un lado
        if (x.width < g.width * 0.45 && (x.left > g.left + g.width / 2 || x.right < g.left + g.width / 2)) return 16;
        return lado === "top" ? x.bottom - g.top + 8 : g.bottom - x.top + 8;
      };
      e.mide(g.width, g.height);
      // cuando lo de alrededor viene ya armado, la mesa va en el hueco que deja en medio
      const h = hueco?.getBoundingClientRect();
      m.encuadra(h ? { arriba: h.top - g.top, abajo: g.bottom - h.bottom, lados: (g.width - h.width) / 2, corre: (h.left + h.right - g.left - g.right) / 2 } : { arriba: de("[data-orilla=arriba]", "top"), abajo: de("[data-orilla=abajo]", "bottom"), lados: g.width < 700 ? 5 : g.height < 600 ? g.width * 0.15 : 24 }, primera ? 0 : 350);
      primera = false;
    };
    const ro = new ResizeObserver(mide);
    ro.observe(r);
    r.querySelectorAll("[data-orilla],[data-hueco]").forEach((x) => ro.observe(x));
    const baja = (ev: PointerEvent) => (m.baja(ev), c.setPointerCapture?.(ev.pointerId));
    const arrastra = (ev: PointerEvent) => m.arrastra(ev);
    const sube = (ev: PointerEvent) => m.sube(ev);
    c.addEventListener("pointerdown", baja);
    c.addEventListener("pointermove", arrastra);
    c.addEventListener("pointerup", sube);
    c.addEventListener("pointercancel", sube);
    alCrear(m);
    return () => {
      alCrear(null);
      ro.disconnect();
      c.removeEventListener("pointerdown", baja);
      c.removeEventListener("pointermove", arrastra);
      c.removeEventListener("pointerup", sube);
      c.removeEventListener("pointercancel", sube);
      m.suelta();
      e.suelta();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (falla) throw new Error("webgl");
  return (
    <div ref={raiz} className="m3" style={fondoDe(juego)} data-juego={juego} data-lista={lista || undefined} data-testid={`mesa-${juego}`}>
      <canvas ref={lienzo} aria-hidden="true" />
      {!lista && <p className="m3-espera" role="status"><Loader2 className="animate-spin" aria-hidden="true" /> {espera}</p>}
      {arriba && <div className="m3-arriba">{arriba}</div>}
      {abajo && <div className="m3-abajo">{abajo}</div>}
      {children}
    </div>
  );
}
