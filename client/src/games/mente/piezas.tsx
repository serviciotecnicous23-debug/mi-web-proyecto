/** Las piezas que comparten los juegos de palabras y mente: el tablero que se mide solo, el teclado, la pista con flechas y el versículo. */
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Delete } from "lucide-react";
import type { Lengua } from "@shared/mente/base";
import { t, tf } from "@/idioma/contexto";

export const reloj = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return `${h ? `${h}:` : ""}${h ? String(m).padStart(2, "0") : m}:${String(s % 60).padStart(2, "0")}`;
};
export const num = (n: number) => Math.round(n).toLocaleString("es-419");
export const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Sacude lo que no iba, las veces que haga falta y sin volver a montarlo. */
export const sacude = (que: Iterable<Element> | null | undefined) => {
  if (!quieto()) for (const x of que ?? []) x.animate([{ translate: "0" }, { translate: "-4px", offset: 0.25 }, { translate: "4px", offset: 0.6 }, { translate: "0" }], 380);
};

/** El lado de cada casilla para que un tablero de `w`×`h`, con su `borde` (a lo ancho y a lo alto), quepa entero en su hueco. */
export function useLado(w: number, h: number, tope = 52, borde = 0, bordeAlto = borde): [RefObject<HTMLDivElement | null>, number] {
  const caja = useRef<HTMLDivElement>(null);
  const [lado, setLado] = useState(0);
  useLayoutEffect(() => {
    const c = caja.current;
    if (!c) return;
    const mide = () => setLado(Math.max(14, Math.min(tope, Math.floor(Math.min((c.clientWidth - borde) / w, (c.clientHeight - bordeAlto) / h) * 4) / 4)));
    mide();
    const o = new ResizeObserver(mide);
    o.observe(c);
    return () => o.disconnect();
  }, [w, h, tope, borde, bordeAlto]);
  return [caja, lado];
}

/** El ancho de una caja, al día. */
export function useAncho(caja: RefObject<HTMLElement | null>): number {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const c = caja.current;
    if (!c) return;
    const mide = () => setW(c.clientWidth);
    mide();
    const o = new ResizeObserver(mide);
    o.observe(c);
    return () => o.disconnect();
  }, [caja]);
  return w;
}

/** Cuántos de una lista que se corre quedan escondidos más abajo o más a la derecha. */
export function useEscondidos(caja: RefObject<HTMLElement | null>, cuales = "li"): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    const c = caja.current;
    if (!c) return;
    const mira = () => { const f = c.getBoundingClientRect(); setN([...c.querySelectorAll(cuales)].filter((x) => { const r = x.getBoundingClientRect(); return r.bottom > f.bottom + 12 || r.right > f.right + 12; }).length); };
    mira();
    // cambia de tamaño, se corre, o llega lo que faltaba (la pintura tarda en bajar)
    const o = new ResizeObserver(mira), p = new MutationObserver(mira);
    o.observe(c);
    p.observe(c, { childList: true, subtree: true, characterData: true });
    c.addEventListener("scroll", mira, { passive: true });
    return () => { o.disconnect(); p.disconnect(); c.removeEventListener("scroll", mira); };
  }, [caja, cuales]);
  return n;
}

/** Un botón que responde al bajar el dedo. El lector de pantalla puede mandar las dos cosas, el toque y el clic: se cuenta una sola vez. */
export function useToque() {
  const toque = useRef(-1e4);
  return (f: () => void) => ({
    onPointerDown: (ev: PointerEvent) => (ev.preventDefault(), (toque.current = ev.timeStamp), f()),
    onClick: (ev: MouseEvent) => void (ev.detail === 0 && ev.timeStamp - toque.current > 700 && f()),
  });
}
/** Como `useToque`, pero el segundo toque de un toque doble no cuenta: lo que hay debajo del dedo ya pudo cambiar. */
export function useUnToque() {
  const con = useToque(), en = useRef({ t: -1e4, x: 0, y: 0 });
  const doble = (t: number, x: number, y: number) => {
    const { t: t0, x: x0, y: y0 } = en.current;
    en.current = { t, x, y };
    return t - t0 < 420 && Math.hypot(x - x0, y - y0) < 48;
  };
  return (f: () => void) => {
    const b = con(f);
    return {
      onPointerDown: (ev: PointerEvent) => (doble(ev.timeStamp, ev.clientX, ev.clientY) ? ev.preventDefault() : void b.onPointerDown(ev)),
      onClick: (ev: MouseEvent) => void (ev.detail === 0 && !doble(ev.timeStamp, -99, -99) && b.onClick(ev)),
    };
  };
}
/** Dice si es el segundo toque de un toque doble (en los botones que revisan: el aviso del primero no se tapa). */
export function useDoble() {
  const en = useRef(-1e4);
  return () => {
    const ya = performance.now(), doble = ya - en.current < 500;
    if (!doble) en.current = ya;
    return doble;
  };
}
/** Que lo que haga ese dedo llegue siempre a `x`. El «dedo» de un lector de pantalla no es de verdad, y no se puede agarrar. */
export const agarra = (x: Element, dedo: number) => {
  try {
    x.setPointerCapture(dedo);
  } catch {
    /* sigue igual, sin agarrarlo */
  }
};

const FILAS: Record<Lengua, string[]> = { es: ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM"], en: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"], pt: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"] };
/** Las teclas en la pantalla, para no abrir las del teléfono. `como`: cómo se ve cada letra («si», «no»). */
export function Teclado({ lengua, pulsa, borra, como, quieta }: { lengua: Lengua; pulsa: (l: string) => void; borra?: () => void; como?: (l: string) => "si" | "no" | undefined; quieta?: boolean }) {
  const con = useToque();
  return (
    <div className="mn-teclado" data-testid="mente-teclado">
      {FILAS[lengua].map((f, i) => (
        <div key={i}>
          {[...f].map((l) => <button key={l} type="button" disabled={quieta || !!como?.(l)} data-como={como?.(l)} {...con(() => !quieta && !como?.(l) && pulsa(l))} translate="no" aria-label={`Letra ${l}`}>{l}</button>)}
          {i === 2 && borra && <button type="button" className="mn-borra" disabled={quieta} {...con(() => !quieta && borra())} aria-label="Borrar"><Delete aria-hidden="true" /></button>}
        </div>
      ))}
    </div>
  );
}
/** El teclado de la computadora: letras (con o sin tilde), borrar y lo demás que pida cada juego. */
export function useTeclas(quieta: boolean, f: { letra?: (l: string) => void; borra?: () => void; tecla?: (k: string, ev: KeyboardEvent) => boolean | void }) {
  const r = useRef(f);
  r.current = f;
  useEffect(() => {
    if (quieta) return;
    const oye = (ev: KeyboardEvent) => {
      const en = ev.target as HTMLElement;
      if (ev.ctrlKey || ev.metaKey || ev.altKey || en.closest?.("[role=dialog]")) return;
      // Enter y espacio son del botón que tiene el foco, salvo en el tablero
      if ((ev.key === "Enter" || ev.key === " ") && en.closest?.("button,a") && !en.closest("[role=grid]")) return;
      if (r.current.tecla?.(ev.key, ev)) return ev.preventDefault();
      if (ev.key === "Backspace" && r.current.borra) return ev.preventDefault(), r.current.borra();
      const l = ev.key.length === 1 ? ev.key.toUpperCase().replace("Ñ", "\u0001").normalize("NFD")[0].replace("\u0001", "Ñ") : "";
      if (/^[A-ZÑ]$/.test(l) && r.current.letra) {
        ev.preventDefault();
        if (!ev.repeat) r.current.letra(l);
      }
    };
    addEventListener("keydown", oye);
    return () => removeEventListener("keydown", oye);
  }, [quieta]);
}

/** La pista que toca, con flechas para pasar a la de antes y a la que sigue. */
export function Pistero({ antes, sigue, titulo, children, pie, quieta }: { antes: () => void; sigue: () => void; titulo: ReactNode; children: ReactNode; pie?: ReactNode; quieta?: boolean }) {
  return (
    <div className="mn-pistero">
      <button type="button" onClick={antes} disabled={quieta} aria-label="La pista de antes"><ChevronLeft aria-hidden="true" /></button>
      <div aria-live="polite"><small>{titulo}</small><b>{children}</b>{pie}</div>
      <button type="button" onClick={sigue} disabled={quieta} aria-label="La pista que sigue"><ChevronRight aria-hidden="true" /></button>
    </div>
  );
}
/** Un versículo en su papel. Los textos ya vienen en la lengua del juego. */
export const Papelito = ({ titulo, texto, cita }: { titulo?: string; texto: string; cita: string }) => (
  <figure className="mn-papelito" data-no-traducir>{titulo && <figcaption>{t(titulo)}</figcaption>}<p>{texto}</p><cite>{cita}</cite></figure>
);
/** Los errores que se aguantan: una marca por cada uno, y se van llenando. */
export const Errores = ({ van, de }: { van: number; de: number }) => (
  <span className="mn-errores" role="img" aria-label={tf("{0} errores de {1}", van, de)}>{Array.from({ length: de }, (_, i) => <i key={i} data-si={i < van || undefined} />)}</span>
);
/** Un aviso corto que se ve un momento, y que también dice el lector de pantalla. */
export function useAviso(di: (texto: string) => void): [aviso: string, avisa: (texto: string) => void] {
  const [aviso, setAviso] = useState(""), cuenta = useRef(0);
  useEffect(() => () => clearTimeout(cuenta.current), []);
  return [aviso, (x) => {
    di(x);
    setAviso(x);
    clearTimeout(cuenta.current);
    cuenta.current = window.setTimeout(() => setAviso(""), 2800);
  }];
}
/** Lo que se acaba de resolver se queda a la vista, con el reloj quieto, hasta tocar «Siguiente»: el que se mira, si es ese, y cómo pasar. */
export function useSeQueda(k: number, acabo: boolean, lee: (si: boolean) => void): [ve: number, leyendo: boolean, sigue: () => void] {
  const [ve, setVe] = useState(k), en = useRef(0), leyendo = !acabo && ve !== k;
  useLayoutEffect(() => {
    en.current = performance.now();
    lee(leyendo);
    return () => lee(false);
  }, [leyendo, lee]);
  // el segundo toque del botón que estaba ahí no lo salta
  return [acabo ? k : ve, leyendo, () => performance.now() - en.current > 450 && setVe(k)];
}
export const Siguiente = ({ sigue, children = "Siguiente" }: { sigue: () => void; children?: ReactNode }) => (
  <button type="button" className="mn-sigue" autoFocus onClick={sigue} data-testid="mente-pasa">{children} <ArrowRight aria-hidden="true" /></button>
);

/**
 * Llevar algo con el dedo hasta su lugar (lo que tenga `data-lugar`), o tocarlo y luego tocar adónde va. Lo que se lleva se dibuja en
 * `vuelo`, debajo del dedo. Un segundo dedo no suelta lo que lleva el primero.
 */
export function useArrastre(quieta: boolean, f: { toca: (id: number) => void; suelta: (id: number, en: HTMLElement | null) => void }) {
  const vuelo = useRef<HTMLDivElement>(null), dedo = useRef<{ p: number; id: number; x: number; y: number; va: boolean } | null>(null), toque = useRef(-1e4), sobre = useRef<Element | null>(null);
  const [mano, setMano] = useState<number | null>(null);
  const pon = () => { const d = dedo.current; if (d && vuelo.current) vuelo.current.style.transform = `translate(${d.x}px,${d.y}px)`; };
  useLayoutEffect(pon, [mano]);
  const debajo = (ev: PointerEvent) => document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>("[data-lugar]") ?? null;
  const luz = (x: Element | null) => {
    if (x === sobre.current) return;
    sobre.current?.removeAttribute("data-encima");
    x?.setAttribute("data-encima", "");
    sobre.current = x;
  };
  const acaba = () => ((dedo.current = null), luz(null), setMano(null));
  const con = (id: number) => ({
    onPointerDown: (ev: PointerEvent) => {
      if (quieta || dedo.current || ev.button) return;
      agarra(ev.currentTarget, ev.pointerId);
      dedo.current = { p: ev.pointerId, id, x: ev.clientX, y: ev.clientY, va: false };
      toque.current = ev.timeStamp;
    },
    onPointerMove: (ev: PointerEvent) => {
      const d = dedo.current;
      if (d?.p !== ev.pointerId || (!d.va && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 9)) return;
      d.x = ev.clientX;
      d.y = ev.clientY;
      if (!d.va) (d.va = true), setMano(id);
      pon();
      luz(debajo(ev));
    },
    onPointerUp: (ev: PointerEvent) => {
      const d = dedo.current;
      if (d?.p !== ev.pointerId) return;
      const en = debajo(ev);
      acaba();
      if (quieta) return;
      if (d.va) f.suelta(id, en);
      else f.toca(id);
    },
    onPointerCancel: (ev: PointerEvent) => void (dedo.current?.p === ev.pointerId && acaba()),
    // el teclado y el lector de pantalla mandan solo el clic
    onClick: (ev: MouseEvent) => void (!quieta && ev.detail === 0 && ev.timeStamp - toque.current > 700 && f.toca(id)),
  });
  return { con, mano, vuelo };
}
