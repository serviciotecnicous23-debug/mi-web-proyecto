// El guion para leerlo al aire: letra grande, un toque para señalar por dónde se va (lo de antes se apaga), el marcador de
// colores y las citas, que abren el versículo. Al volver de otra parte de la Cabina se ve lo mismo que se estaba viendo.
import { memo, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref, type RefObject } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { citasEn, colorDe, enTiempo, esTinte, frasesDe, renglonEn, type CitaDelGuion, type Marca, type Parte, type Renglon, type Tinte } from "@shared/cabina-guion";

export type Pedazo = { d: number; t: string; c?: Tinte; cita?: CitaDelGuion };

/** Cada renglón partido en pedazos: con su color y sus citas. */
export function pedazosDe(texto: string, marcas: Marca[], renglones: Renglon[]): Pedazo[][] {
  const citas = citasEn(texto), tintes = marcas.filter((m) => esTinte(m.c));
  let ic = 0, it = 0;
  return renglones.map((r) => {
    if (r.hasta <= r.desde) return [];
    while (ic < citas.length && citas[ic].h <= r.desde) ic++;
    while (it < tintes.length && tintes[it].h <= r.desde) it++;
    const cortes = new Set([r.desde, r.hasta]), suyas: typeof citas = [], colores: Marca[] = [];
    for (let i = ic; i < citas.length && citas[i].d < r.hasta; i++) suyas.push(citas[i]);
    for (let i = it; i < tintes.length && tintes[i].d < r.hasta; i++) colores.push(tintes[i]);
    for (const x of [...suyas, ...colores]) for (const p of [x.d, x.h]) if (p > r.desde && p < r.hasta) cortes.add(p);
    const orden = [...cortes].sort((a, b) => a - b), out: Pedazo[] = [];
    for (let i = 0; i < orden.length - 1; i++) {
      const d = orden[i], h = orden[i + 1];
      const c = colores.find((m) => m.d <= d && m.h >= h)?.c as Tinte | undefined, cita = suyas.find((x) => x.d <= d && x.h >= h)?.cita;
      out.push({ d, t: texto.slice(d, h), ...(c ? { c } : {}), ...(cita ? { cita } : {}) });
    }
    return out;
  });
}

type Paso = "antes" | "aqui" | "despues";
type PropsRenglon = { r: Renglon; pedazos: Pedazo[]; paso?: Paso; tiempo?: string };
export const RenglonLeido = memo(function RenglonLeido({ r, pedazos, paso, tiempo }: PropsRenglon) {
  const dentro = pedazos.map((p) => {
    const letras = p.cita ? <span className="cab-cita" role="button" tabIndex={0} data-cita={JSON.stringify(p.cita)}>{p.t.replace(/^(\d) /, "$1\u00a0")}</span> : p.t; // («1 Juan» no se parte en dos renglones)
    return <span key={p.d} data-d={p.d}>{p.c ? <mark data-c={p.c}>{letras}</mark> : letras}</span>;
  });
  return (
    <p className="cab-r" data-n={r.n} data-clase={r.clase} data-paso={paso} data-sena={r.seña} role={r.clase === "parte" ? "heading" : undefined} aria-level={r.clase === "parte" ? 2 : undefined}>
      {r.clase === "parte" ? <span>{dentro}</span> : dentro}
      {tiempo && <span className="cab-tiempo">{tiempo}</span>}
    </p>
  );
});

/** La posición del texto donde cae un punto de la página. */
function lugarDe(nodo: Node | null, dentroDe: number): number | null {
  if (!nodo) return null;
  const el = nodo instanceof Text ? nodo.parentElement : (nodo as Element);
  const suyo = el?.closest("[data-d]");
  if (suyo && nodo instanceof Text) return Number((suyo as HTMLElement).dataset.d) + dentroDe;
  // (la selección cae entre dos renglones: vale el principio del que sigue)
  const hijo = nodo instanceof Element ? (nodo.childNodes[dentroDe] ?? null) : null;
  const sigue = (hijo instanceof Element ? (hijo.matches("[data-d]") ? hijo : hijo.querySelector("[data-d]")) : null) as HTMLElement | null;
  if (sigue) return Number(sigue.dataset.d);
  const ultimos = el?.querySelectorAll<HTMLElement>("[data-d]");
  const u = ultimos?.[ultimos.length - 1];
  return u ? Number(u.dataset.d) + (u.textContent?.length ?? 0) : null;
}
function lugarDelPunto(x: number, y: number): number | null {
  const doc = document as Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null };
  const p = doc.caretPositionFromPoint?.(x, y);
  if (p) return lugarDe(p.offsetNode, p.offset);
  const r = document.caretRangeFromPoint?.(x, y);
  return r ? lugarDe(r.startContainer, r.startOffset) : null;
}

/** Lo que otros le piden a la hoja: ir a un lugar, o saber qué se está viendo. */
export type Hoja = { ir: (lugar: number, suave?: boolean) => void; viendo: () => number };
export type Seleccion = { d: number; h: number };

type Props = {
  ref?: Ref<Hoja>;
  texto: string;
  marcas: Marca[];
  renglones: Renglon[];
  partes: Parte[];
  lugar: number;
  letra: number;
  /** Con el marcador en la mano, un toque pinta la frase. */
  marcador: Tinte | "borrar" | null;
  vista: RefObject<number>;
  alVer: (lugar: number) => void;
  alTocar: (lugar: number) => void;
  alPintar: (d: number, h: number, c: Tinte | null) => void;
  alElegir: (s: Seleccion | null) => void;
  alAbrirCita: (c: CitaDelGuion) => void;
};

export function Lectura({ ref, texto, marcas, renglones, partes, lugar, letra, marcador, vista, alVer, alTocar, alPintar, alElegir, alAbrirCita }: Props) {
  const hoja = useRef<HTMLDivElement>(null);
  const [fuera, setFuera] = useState<"arriba" | "abajo" | null>(null);
  const pedazos = useMemo(() => pedazosDe(texto, marcas, renglones), [texto, marcas, renglones]);
  const tiempos = useMemo(() => new Map(partes.map((p) => [p.n, p.segundos >= 10 ? enTiempo(p.segundos) : undefined])), [partes]);
  const aqui = lugar > 0 ? renglonEn(renglones, lugar)?.n : undefined;
  const datos = useRef({ renglones, aqui });
  datos.current = { renglones, aqui };

  const renglonDe = (n: number) => hoja.current?.querySelector<HTMLElement>(`[data-n="${n}"]`) ?? null;
  /** El primer renglón que se ve, con cuánto de él ya pasó (en letras): vale con cualquier tamaño de letra o de pantalla. */
  const loQueSeVe = useCallback((): number => {
    const h = hoja.current;
    if (!h || !h.clientHeight) return vista.current ?? 0;
    const hijos = h.children, tope = h.scrollTop + 8;
    let a = 0, b = hijos.length - 1;
    while (a < b) {
      const m = (a + b) >> 1, e = hijos[m] as HTMLElement;
      if (e.offsetTop + e.offsetHeight > tope) b = m;
      else a = m + 1;
    }
    const e = hijos[a] as HTMLElement | undefined, r = datos.current.renglones[a];
    if (!e || !r) return 0;
    const pasado = Math.min(1, Math.max(0, (tope - e.offsetTop) / Math.max(1, e.offsetHeight)));
    return r.d + Math.floor(pasado * (r.h - r.d));
  }, [vista]);
  const ponerEn = useCallback((donde: number) => {
    const h = hoja.current, r = renglonEn(datos.current.renglones, donde), e = r && renglonDe(r.n);
    if (h && e && r) h.scrollTop = donde <= 0 ? 0 : e.offsetTop - 8 + ((donde - r.d) / Math.max(1, r.h - r.d)) * e.offsetHeight;
  }, []);
  const mirarFuera = useCallback(() => {
    const h = hoja.current, n = datos.current.aqui, e = n === undefined ? null : renglonDe(n);
    if (!h || !e) return setFuera(null);
    const y = e.offsetTop - h.scrollTop;
    setFuera(y + e.offsetHeight < 0 ? "arriba" : y > h.clientHeight - 30 ? "abajo" : null);
  }, []);

  const ir = useCallback((donde: number, suave = true) => {
    const h = hoja.current, r = renglonEn(datos.current.renglones, donde), e = r && renglonDe(r.n);
    if (!h || !e) return;
    const quieto = !suave || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    h.scrollTo({ top: Math.max(0, e.offsetTop - h.clientHeight * 0.2), behavior: quieto ? "auto" : "smooth" });
  }, []);
  useImperativeHandle(ref, () => ({ ir, viendo: loQueSeVe }), [ir, loQueSeVe]);

  // Al abrir, al cambiar la letra y al volver de otra parte (la Cabina esconde el marco y su alto pasa por cero), lo mismo que se veía.
  useLayoutEffect(() => ponerEn(vista.current ?? 0), [letra, ponerEn, vista]);
  useEffect(() => {
    const h = hoja.current!;
    let ancho = h.clientWidth, alto = h.clientHeight, turno: ReturnType<typeof setTimeout> | undefined, acomodando = false;
    const ro = new ResizeObserver(() => {
      if (h.clientWidth && (h.clientWidth !== ancho || !alto)) {
        acomodando = true;
        ponerEn(vista.current ?? 0);
        requestAnimationFrame(() => (acomodando = false));
      }
      ancho = h.clientWidth;
      alto = h.clientHeight;
    });
    ro.observe(h);
    const alBajar = () => {
      if (!h.clientHeight || acomodando) return;
      clearTimeout(turno);
      turno = setTimeout(() => {
        if (!h.clientHeight) return;
        alVer(loQueSeVe());
        mirarFuera();
      }, 120);
    };
    h.addEventListener("scroll", alBajar, { passive: true });
    return () => {
      ro.disconnect();
      clearTimeout(turno);
      h.removeEventListener("scroll", alBajar);
    };
  }, [alVer, loQueSeVe, mirarFuera, ponerEn, vista]);
  useEffect(mirarFuera, [aqui, letra, mirarFuera]);

  // Lo que se selecciona (con el ratón, o apretando en el teléfono) se puede subrayar
  useEffect(() => {
    const alCambiar = () => {
      const s = document.getSelection(), h = hoja.current;
      if (!s || s.isCollapsed || !s.rangeCount || !h?.contains(s.anchorNode) || !h.contains(s.focusNode)) return alElegir(null);
      const r = s.getRangeAt(0), d = lugarDe(r.startContainer, r.startOffset), f = lugarDe(r.endContainer, r.endOffset);
      alElegir(d != null && f != null && f > d ? { d, h: f } : null);
    };
    document.addEventListener("selectionchange", alCambiar);
    return () => document.removeEventListener("selectionchange", alCambiar);
  }, [alElegir]);

  const tocar = (e: React.MouseEvent) => {
    if (!document.getSelection()?.isCollapsed) return;
    const cita = (e.target as Element).closest<HTMLElement>("[data-cita]");
    const n = Number((e.target as Element).closest<HTMLElement>("[data-n]")?.dataset.n ?? NaN), r = renglones[n];
    if (!marcador) {
      if (cita) return alAbrirCita(JSON.parse(cita.dataset.cita!));
      // (otro toque en el mismo renglón lo suelta)
      if (r && r.clase !== "vacio") alTocar(n === aqui ? 0 : Math.max(1, r.d));
      return;
    }
    if (!r || r.hasta <= r.desde) return;
    const p = lugarDelPunto(e.clientX, e.clientY) ?? r.desde;
    const frase = frasesDe(texto, r.desde, r.hasta).find((f) => p <= f.h) ?? { d: r.desde, h: r.hasta };
    const c = marcador === "borrar" || colorDe(marcas, frase.d, frase.h) === marcador ? null : marcador;
    alPintar(frase.d, frase.h, c);
  };

  return (
    <div className="cab-medio">
      <div
        ref={hoja}
        className="cab-hoja"
        data-marcando={marcador ? "" : undefined}
        style={{ "--letra": `${letra}px` } as React.CSSProperties}
        onClick={tocar}
        onKeyDown={(e) => {
          const cita = (e.target as Element).closest<HTMLElement>("[data-cita]");
          if (cita && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            alAbrirCita(JSON.parse(cita.dataset.cita!));
          }
        }}
        data-testid="guion-hoja"
      >
        {renglones.map((r, i) => (
          <RenglonLeido key={i} r={r} pedazos={pedazos[i]} tiempo={r.clase === "parte" ? tiempos.get(r.n) : undefined} paso={aqui === undefined ? undefined : i < aqui ? "antes" : i === aqui ? "aqui" : "despues"} />
        ))}
      </div>
      {fuera && (
        <button type="button" className="cab-volver" onClick={() => ir(lugar)} data-testid="guion-volver">
          {fuera === "arriba" ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />} Volver a donde voy
        </button>
      )}
    </div>
  );
}
