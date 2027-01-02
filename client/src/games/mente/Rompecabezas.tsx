/** El rompecabezas: una pintura en 16, 36 o 64 piezas que encajan. Las reglas están en shared/mente/rompecabezas.ts. */
import { memo, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as Toque } from "react";
import { ChevronDown, Eye, Frame, Loader2 } from "lucide-react";
import { PINTURAS } from "@shared/mente/pinturas";
import { ROMPECABEZAS, esBorde, type EstadoRompecabezas } from "@shared/mente/rompecabezas";
import { citaDe } from "@shared/mente/citas";
import { t, tf } from "@/idioma/contexto";
import { ORO, anillo, brasas, chispas } from "@/games/chispa";
import { anima, son, suelto, useLuego } from "./demas1";
import { agarra, quieto, useEscondidos, useLado, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-2.css";
import "./mente-demas1.css";

export const motor = ROMPECABEZAS;
/** Lo que asoma la lengüeta, en partes del lado. */
const ASOMA = 0.28;
type Cortes = Pick<EstadoRompecabezas, "n" | "lados" | "bajos">;

/** El corte de la pieza `i`: por cada lado, derecho si es la orilla, o con lengüeta hacia afuera (1) o hacia adentro (−1). */
function trazo({ n, lados, bajos }: Cortes, i: number, l: number): string {
  const x = i % n, y = Math.floor(i / n), d: string[] = ["M0 0"], curva = (...q: [number, number][]) => d.push(`C${q.flat().map((v) => v.toFixed(2)).join(" ")}`);
  const lado = (x0: number, y0: number, dx: number, dy: number, s: number) => {
    const q = (a: number, b: number): [number, number] => [(x0 + dx * a + dy * b * s) * l, (y0 + dy * a - dx * b * s) * l];
    if (!s) return d.push(`L${q(1, 0).join(" ")}`);
    curva(q(0.22, -0.03), q(0.44, -0.05), q(0.4, 0.06));
    curva(q(0.37, 0.13), q(0.33, 0.24), q(0.5, 0.25));
    curva(q(0.67, 0.24), q(0.63, 0.13), q(0.6, 0.06));
    curva(q(0.56, -0.05), q(0.78, -0.03), q(1, 0));
  };
  lado(0, 0, 1, 0, y ? -bajos[i - n] : 0);
  lado(1, 0, 0, 1, x < n - 1 ? lados[i] : 0);
  lado(1, 1, -1, 0, y < n - 1 ? bajos[i] : 0);
  lado(0, 1, 0, -1, x ? -lados[i - 1] : 0);
  return `${d.join("")}Z`;
}
const corte = (e: Cortes, i: number, l: number) => new Path2D(trazo(e, i, l));
const Pieza = memo(function Pieza({ e, i, img, lado, sombra }: { e: Cortes; i: number; img: HTMLImageElement; lado: number; sombra?: boolean }) {
  const lienzo = useRef<HTMLCanvasElement>(null), todo = lado * (1 + 2 * ASOMA);
  useLayoutEffect(() => {
    const c = lienzo.current!, g = c.getContext("2d")!, k = Math.min(devicePixelRatio || 1, 2.5), s = img.naturalWidth / e.n, f = corte(e, i, lado), a = lado * ASOMA;
    c.width = c.height = Math.ceil(todo * k);
    g.scale(k, k);
    g.translate(a, a);
    if (sombra) {
      g.save();
      g.shadowColor = "rgba(20,10,2,.6)";
      g.shadowBlur = 4 * k;
      g.shadowOffsetY = 2 * k;
      g.fill(f);
      g.restore();
    }
    g.clip(f);
    g.drawImage(img, ((i % e.n) - ASOMA) * s, (Math.floor(i / e.n) - ASOMA) * s, s * (1 + 2 * ASOMA), s * (1 + 2 * ASOMA), -a, -a, todo, todo);
    // el canto: claro arriba, oscuro abajo
    g.lineWidth = 1.8;
    g.translate(-0.8, -0.8);
    g.strokeStyle = "rgba(24,12,2,.5)";
    g.stroke(f);
    g.translate(1.6, 1.6);
    g.strokeStyle = "rgba(255,250,235,.45)";
    g.stroke(f);
  }, [e, i, img, lado, sombra, todo]);
  return <canvas ref={lienzo} style={{ width: todo, height: todo }} />;
});

/** La pintura entera cobra vida: se acerca despacio, lo de adelante más que lo del fondo, y la cruza una luz. */
function Viva({ src, nombre }: { src: string; nombre: string }) {
  const caja = useRef<HTMLDivElement>(null), luego = useLuego();
  useEffect(() => {
    if (quieto()) return;
    son.pule(0.7);
    [0, 2, 4, 7, 9].forEach((k, n) => son.ola(k, 1.5 + n * 0.16));
    luego(1500, () => {
      const r = caja.current?.getBoundingClientRect();
      if (r) brasas(r.left + r.width / 2, r.bottom - r.height * 0.12, { n: 20, ancho: r.width * 0.9, fuerza: 1.1 });
    });
  }, []);
  return (
    <div className="ro-viva" ref={caja}>
      <img src={src} alt={nombre} draggable={false} />
      <img src={src} alt="" draggable={false} />
      <i />
    </div>
  );
}

export default function Rompecabezas({ e, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoRompecabezas>) {
  const [caja, lado] = useLado(e.n, e.n, 150, 14), tablero = useRef<HTMLDivElement>(null), bandeja = useRef<HTMLDivElement>(null), vuelo = useRef<HTMLDivElement>(null);
  const [img, setImg] = useState<HTMLImageElement | "no" | null>(null), [vez, setVez] = useState(0), [ve, setVe] = useState(false), [sel, setSel] = useState<number | null>(null), [mano, setMano] = useState<number | null>(null), [ult, setUlt] = useState<number | null>(null), [cursor, setCursor] = useState<number | null>(null);
  const dedo = useRef<{ id: number; i: number; x0: number; y0: number; raton: boolean; alza: boolean; sube: number } | null>(null), espera = useRef(0);
  const acabo = e.fin !== null, pintura = PINTURAS.find((p) => p.id === e.pintura)!, src = `/arte-juegos/v1/mente/cuadro-${e.pintura}.webp`;
  const faltan = e.orden.filter((i) => !e.puestas[i]), orillas = faltan.filter((i) => esBorde(e.n, i)), solo = !!extra?.bordes && orillas.length > 0, vienen = solo ? orillas : faltan, escondidas = useEscondidos(bandeja, "[data-suelta]");
  const chica = Math.max(46, Math.min(64, lado));
  useEffect(() => {
    const x = new Image();
    let viva = true;
    x.src = src;
    setImg(null);
    x.decode().then(() => viva && setImg(x), () => viva && setImg("no"));
    return () => {
      viva = false;
    };
  }, [src, vez]);
  useEffect(() => () => clearTimeout(espera.current), []);
  const luego = useLuego(), encajada = useRef<number | null>(null);
  /** La pieza entra a presión: la costura brilla, las vecinas se acomodan y salta una chispa de cada esquina. */
  const asienta = (i: number) => {
    const t0 = tablero.current, pieza = t0?.querySelector(`[data-pieza="${i}"]`);
    if (!t0 || !pieza || quieto()) return;
    const x = i % e.n, y = Math.floor(i / e.n), costura = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    costura.setAttribute("class", "ro-costura");
    costura.setAttribute("aria-hidden", "true");
    Object.assign(costura.style, { left: `${x * lado}px`, top: `${y * lado}px`, width: `${lado}px`, height: `${lado}px` });
    costura.innerHTML = `<path pathLength="1" d="${trazo(e, i, lado)}"/>`;
    t0.append(costura);
    luego(1000, () => costura.remove());
    for (const [dx, dy, hay] of [[-1, 0, x > 0], [1, 0, x < e.n - 1], [0, -1, y > 0], [0, 1, y < e.n - 1]] as const) {
      if (hay) anima(t0.querySelector(`[data-pieza="${i + dx + dy * e.n}"]`), [{ translate: "0 0" }, { translate: `${dx * 4}px ${dy * 4}px`, offset: 0.35 }, { translate: `${-dx}px ${-dy}px`, offset: 0.7 }, { translate: "0 0" }], { duration: 300, delay: 150 });
    }
    luego(170, () => {
      const r = t0.getBoundingClientRect(), k = r.width / e.n;
      for (const [cx, cy] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]) chispas(r.left + cx * k, r.top + cy * k, { n: 4, colores: ORO, fuerza: 0.3, arriba: 0.3 });
    });
  };
  useLayoutEffect(() => {
    const i = encajada.current;
    encajada.current = null;
    if (i !== null) asienta(i);
  });
  /** El borde entero: una luz le da la vuelta al marco. */
  const vueltaAlBorde = () => {
    const t0 = tablero.current;
    if (!t0 || quieto()) return;
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "ro-borde");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = `<rect x="0" y="0" width="100%" height="100%" rx="4" pathLength="1"/>`;
    t0.append(s);
    luego(1900, () => s.remove());
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((k) => son.ola(k, k * 0.11));
    luego(1200, () => {
      const r = t0.getBoundingClientRect();
      anillo(r.left + r.width / 2, r.top + r.height / 2, r.width * 0.6);
      for (const [x, y] of [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]]) chispas(x, y, { n: 12, fuerza: 0.8 });
    });
  };
  /** No era ahí: la pieza rebota en el cuadro y vuelve dando tumbos a la bandeja. */
  const devuelve = (i: number, x: number, y: number, ida?: DOMRect) => {
    const casa = () => bandeja.current?.querySelector<HTMLElement>(`[data-suelta="${i}"]`);
    const dibujo = casa()?.querySelector("canvas");
    if (!dibujo || quieto()) return;
    const tam = lado * (1 + 2 * ASOMA), vuela_ = suelto(tablero.current, "ro-vuelve", { left: x - tam / 2, top: y - tam / 2, width: tam, height: tam });
    if (!vuela_) return;
    const copia = document.createElement("canvas");
    copia.width = dibujo.width;
    copia.height = dibujo.height;
    copia.getContext("2d")!.drawImage(dibujo, 0, 0);
    vuela_.append(copia);
    // la de la bandeja espera a que vuelva la que va por el aire
    const boton = casa()!;
    boton.scrollIntoView({ block: "nearest", inline: "nearest" });
    const r = boton.getBoundingClientRect(), dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y, s = r.width / tam;
    const sale = ida ? `translate(${ida.left + ida.width / 2 - x}px,${ida.top + ida.height / 2 - y}px) scale(${s})` : "scale(1.06)";
    const antes = ida ? 240 : 0, total = antes + 760;
    anima(boton, [{ opacity: 0 }, { opacity: 0 }], { duration: total });
    vuela_.animate([
      { transform: sale, offset: 0, easing: "ease-in" },
      { transform: "scale(1.04)", offset: antes / total },
      { transform: "translateY(5px) scale(1.12,.86) rotate(-6deg)", offset: (antes + 90) / total },
      { transform: "translate(0,-26px) rotate(14deg)", offset: (antes + 240) / total, easing: "ease-in" },
      { transform: `translate(${dx * 0.6}px,${dy * 0.4 - 30}px) rotate(-16deg) scale(${(1 + s) / 2})`, offset: (antes + 480) / total, easing: "ease-in" },
      { transform: `translate(${dx}px,${dy}px) rotate(5deg) scale(${s * 1.08},${s * 0.9})`, offset: (antes + 700) / total },
      { transform: `translate(${dx}px,${dy}px) scale(${s})` },
    ], { duration: total }).onfinish = () => vuela_.remove();
    luego(antes + 720, () => suena.toca());
  };
  // la pausa suelta lo que se llevaba en la mano
  useEffect(() => {
    if (quieta) (dedo.current = null), setMano(null), setVe(false);
  }, [quieta]);

  const pone = (i: number, otraVez = true) => {
    const borde = e.borde;
    if (!juega({ i })) {
      // dos piezas puestas casi a la vez: la segunda espera un parpadeo
      if (otraVez) espera.current = window.setTimeout(() => pone(i, false), 270);
      return;
    }
    setSel(null);
    setCursor(null);
    setUlt(i);
    encajada.current = i;
    son.clic(Math.min(8, e.hilo));
    const en = tablero.current?.querySelector(`[data-pieza="${i}"]`) ?? tablero.current;
    if (borde === null && e.borde) (luego(250, vueltaAlBorde), vuela(t("¡Todo el borde!"), tablero.current, "mn-mucho"));
    else if (e.hilo > 0 && e.hilo % 5 === 0) vuela(tf("¡{0} seguidas!", e.hilo), en);
    di(tf("Encajó. Faltan {0}", e.puestas.length - e.van));
    // con el teclado, el foco estaba en la pieza que se fue: pasa a la primera de la bandeja
    if (bandeja.current?.contains(document.activeElement)) setTimeout(() => bandeja.current?.querySelector("button")?.focus({ preventScroll: true }), 60);
  };
  const no = () => {
    suena.no();
    anima(tablero.current, [{ translate: "0" }, { translate: "-4px 2px", offset: 0.3 }, { translate: "3px -1px", offset: 0.6 }, { translate: "0" }], { duration: 260 });
    di(t("Ahí no encaja"));
  };
  /** Con las flechas: pone la escogida donde está el cursor. */
  const coloca = () => (cursor === sel && sel !== null ? pone(sel) : no());
  /** Si el punto cae cerca de donde va la pieza. */
  const cae = (i: number, x: number, y: number, cerca: number) => {
    const r = tablero.current!.getBoundingClientRect(), l = r.width / e.n;
    return Math.hypot(x - r.left - ((i % e.n) + 0.5) * l, y - r.top - (Math.floor(i / e.n) + 0.5) * l) < l * cerca;
  };
  const dentro = (x: number, y: number) => {
    const r = tablero.current!.getBoundingClientRect();
    return x > r.left && x < r.right && y > r.top && y < r.bottom;
  };
  /** Cuándo tocó por última vez con el dedo, y si entonces se veía la pintura: el lector de pantalla manda después también un clic. */
  const tocado = useRef({ en: -1e4, ve: false });
  const baja = (ev: Toque<HTMLElement>, i: number) => {
    if (quieta || (dedo.current && !ev.isPrimary) || ev.button) return;
    const raton = ev.pointerType === "mouse";
    dedo.current = { id: ev.pointerId, i, x0: ev.clientX, y0: ev.clientY, raton, alza: false, sube: raton ? 0 : lado * 0.5 + 34 };
    agarra(ev.currentTarget, ev.pointerId);
  };
  const mueve = (ev: PointerEvent) => {
    const d = dedo.current;
    if (!d || d.id !== ev.pointerId) return;
    if (!d.alza) {
      // con el dedo, a lo largo de la bandeja se pasa a otras piezas; hacia el tablero, se levanta
      const dx = Math.abs(ev.clientX - d.x0), dy = Math.abs(ev.clientY - d.y0), echada = getComputedStyle(bandeja.current!).touchAction === "pan-x";
      if (d.raton ? dx + dy < 5 : (echada ? dy : dx) < 7) return;
      d.alza = true;
      setSel(null);
      setMano(d.i);
      suena.toca();
    }
    const m = (lado * (1 + 2 * ASOMA)) / 2;
    vuelo.current!.style.transform = `translate(${ev.clientX - m}px,${ev.clientY - m - d.sube}px)`;
  };
  const suelta = (ev: PointerEvent) => {
    const d = dedo.current;
    // otro dedo que se levanta no suelta la pieza que lleva este
    if (!d || d.id !== ev.pointerId) return;
    dedo.current = null;
    tocado.current.en = ev.timeStamp;
    setMano(null);
    if (quieta || ev.type === "pointercancel") return;
    if (!d.alza) return suena.toca(), setSel(sel === d.i ? null : d.i);
    const x = ev.clientX, y = ev.clientY - d.sube;
    if (cae(d.i, x, y, d.raton ? 0.45 : 0.55)) pone(d.i);
    else if (dentro(x, y)) (no(), devuelve(d.i, x, y));
    else suena.papel();
  };
  // se escucha en toda la ventana: si la pieza se va de la bandeja a mitad de camino, el dedo se suelta igual
  const manos = useRef({ mueve, suelta });
  manos.current = { mueve, suelta };
  useEffect(() => {
    const m = (ev: PointerEvent) => manos.current.mueve(ev), s = (ev: PointerEvent) => manos.current.suelta(ev);
    addEventListener("pointermove", m);
    addEventListener("pointerup", s);
    addEventListener("pointercancel", s);
    return () => {
      removeEventListener("pointermove", m);
      removeEventListener("pointerup", s);
      removeEventListener("pointercancel", s);
    };
  }, []);
  const toca = (ev: Toque) => {
    if (quieta || sel === null) return;
    if (cae(sel, ev.clientX, ev.clientY, 0.75)) pone(sel);
    else (no(), devuelve(sel, ev.clientX, ev.clientY, bandeja.current?.querySelector(`[data-suelta="${sel}"]`)?.getBoundingClientRect()));
  };
  const sinAyuda = vienen.filter((i) => !e.dadas.includes(i));
  useEffect(() => ponPista(!acabo && img && img !== "no" && sinAyuda.length ? () => {
    const i = sel !== null && !e.dadas.includes(sel) ? sel : sinAyuda[0];
    if (!juega({ p: i })) return;
    suena.ayuda();
    setSel(i);
    bandeja.current?.querySelector(`[data-suelta="${i}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: quieto() ? "auto" : "smooth" });
    di(tf("Esa pieza va en la fila {0}, columna {1}", Math.floor(i / e.n) + 1, (i % e.n) + 1));
  } : null));
  useTeclas(quieta, {
    tecla(q) {
      const d = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: e.n, ArrowUp: -e.n } as Record<string, number>)[q];
      if (d && sel !== null) {
        const c = cursor ?? -1, n = cursor === null ? 0 : c + d;
        if (n < 0 || n >= e.puestas.length || (Math.abs(d) === 1 && cursor !== null && Math.floor(n / e.n) !== Math.floor(c / e.n))) return true;
        setCursor(n);
        di(tf(e.puestas[n] ? "Fila {0}, columna {1}: ocupada" : "Fila {0}, columna {1}: libre", Math.floor(n / e.n) + 1, (n % e.n) + 1));
        return true;
      }
      if (q === "Enter" && sel !== null && cursor !== null) return coloca(), true;
    },
  });
  const verso = e.fin === 1 ? citaDe(pintura.ref) : undefined;
  const mira = (si: boolean) => () => !quieta && setVe(si);
  const en = (i: number, l = lado) => ({ left: ((i % e.n) - ASOMA) * l, top: (Math.floor(i / e.n) - ASOMA) * l });
  return (
    <div className="mn-puzle" data-fin={e.fin ?? undefined} data-n={e.n}>
      <div className="mn-hueco" ref={caja}>
        <div ref={tablero} className="mn-lienzo" data-elige={sel !== null || undefined} style={{ width: lado * e.n, height: lado * e.n, "--lado": `${lado}px` } as React.CSSProperties} onPointerUp={toca} role="group" aria-label={tf("El cuadro: {0} de {1} piezas", e.van, e.puestas.length)} data-testid="puzle-tablero">
          {e.nivel !== "dificil" && !acabo && <img className="mn-sombra" src={src} alt="" draggable={false} data-nivel={e.nivel} />}
          {img === null ? <Loader2 className="animate-spin" aria-label={t("Bajando la pintura")} /> : img === "no" ? <button type="button" className="jg-jugar" onClick={() => setVez(vez + 1)}>Bajar la pintura otra vez</button> : (
            <>
              {e.dadas.map((i) => !e.puestas[i] && <span key={`l${i}`} className="mn-lugar" style={{ left: (i % e.n) * lado, top: Math.floor(i / e.n) * lado }} />)}
              {cursor !== null && sel !== null && <span className="mn-lugar" data-cursor style={{ left: (cursor % e.n) * lado, top: Math.floor(cursor / e.n) * lado }} />}
              {e.puestas.map((p, i) => p && <span key={i} className="mn-puesta" data-pieza={i} data-ult={ult === i || undefined} style={en(i)}><Pieza e={e} i={i} img={img} lado={lado} /></span>)}
            </>
          )}
          {(ve || (acabo && e.fin !== 1)) && <img className="mn-entera" src={src} alt={t(pintura.nombre)} draggable={false} />}
          {e.fin === 1 && <Viva src={src} nombre={t(pintura.nombre)} />}
        </div>
      </div>
      {acabo ? <p className="mn-carta mn-titulo"><b>{t(pintura.nombre)}</b>{verso && <span data-no-traducir>{t(verso.t)}</span>}<small>{t(pintura.ref)}</small></p> : (
        <div className="mn-lateral">
          <div className="mn-mandos mn-dos">
            <button type="button" aria-pressed={solo} disabled={quieta || !orillas.length} onClick={() => (suena.toca(), setSel(null), guarda({ bordes: !solo }), bandeja.current?.scrollTo(0, 0))} data-testid="puzle-bordes"><Frame aria-hidden="true" /> Solo bordes</button>
            <button type="button" aria-pressed={ve} disabled={quieta} onPointerDown={(ev) => ((tocado.current = { en: ev.timeStamp, ve }), mira(true)())} onPointerUp={mira(false)} onPointerLeave={mira(false)} onPointerCancel={mira(false)} onContextMenu={(ev) => ev.preventDefault()} onClick={(ev) => ev.detail === 0 && setVe(!(ev.timeStamp - tocado.current.en < 700 ? tocado.current.ve : ve))} data-testid="puzle-ver"><Eye aria-hidden="true" /> Ver pintura</button>
          </div>
          <div className="mn-bandeja" ref={bandeja} role="group" aria-label={tf("Faltan {0} piezas", faltan.length)} style={{ "--p": `${Math.ceil(chica * (1 + 2 * ASOMA))}px` } as React.CSSProperties}>
            {img && img !== "no" && vienen.map((i, k) => (
              <button key={i} type="button" disabled={quieta} aria-pressed={sel === i} aria-label={tf(esBorde(e.n, i) ? "Pieza {0}, de la orilla" : "Pieza {0}", k + 1)} data-suelta={i} data-mano={mano === i || undefined} data-luz={e.dadas.includes(i) || undefined}
                onPointerDown={(ev) => baja(ev, i)} onClick={(ev) => ev.detail === 0 && ev.timeStamp - tocado.current.en > 700 && (sel === i && cursor !== null ? coloca() : (setSel(sel === i ? null : i), setCursor(null), suena.toca()))}><Pieza e={e} i={i} img={img} lado={chica} sombra /></button>
            ))}
          </div>
          <p className="mn-quedan" aria-hidden="true">{tf("Faltan {0}", faltan.length)} {escondidas > 0 && <ChevronDown />}</p>
        </div>
      )}
      <div className="mn-vuelo" ref={vuelo} aria-hidden="true">{mano !== null && img && img !== "no" && <Pieza e={e} i={mano} img={img} lado={lado} sombra />}</div>
    </div>
  );
}
