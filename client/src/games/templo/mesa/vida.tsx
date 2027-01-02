/**
 * Lo que da vida a todas las mesas del patio: los colores de cada asiento, la gente sentada (los compañeros de la
 * computadora con 🤖), el reloj del turno como un anillo que se vacía, el confeti al ganar, el sello grande
 * («¡Lotería!», «¡Basta!»), el botón del sonido y la manera de animar solo lo nuevo que pasó.
 */
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { mesaSonido, oirSonidoMesa, ponerSonidoMesa, sonidoMesaApagado } from "./mesa-sonido";
import "./mesa.css";
import { NOMBRES_BOT } from "@shared/mesa";
import { figurasDeMesa, figurasDePersonas, type Figura } from "@shared/mesa/figuras";
import { retratoFigura } from "@/games/mesa/figuras";

/** Un color por asiento (se ven bien sobre papel y sobre el paño). */
export const COLORES_ASIENTO = ["#d9483a", "#2f7fd0", "#2e9e5b", "#e0a21a", "#8a54b8", "#e06aa0", "#1fa3a3", "#7a5230", "#5b6bd6", "#c4632a", "#4d8f2a", "#9a3a5a"];
export const colorDe = (a: number) => COLORES_ASIENTO[((a % COLORES_ASIENTO.length) + COLORES_ASIENTO.length) % COLORES_ASIENTO.length];
/** Si la pantalla es angosta (menos de 768 px: el teléfono), para acomodar las mesas; cambia al girar el teléfono. */
export function useAngosto(): boolean {
  const consulta = "(max-width: 767px)";
  const [angosto, setAngosto] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia?.(consulta);
    if (!mq) return;
    const cambio = () => setAngosto(mq.matches);
    cambio();
    mq.addEventListener("change", cambio);
    return () => mq.removeEventListener("change", cambio);
  }, []);
  return angosto;
}

/** Un color (#rrggbb) más oscuro (f < 1) o más claro (f > 1, hacia el blanco), para las luces y sombras de los tableros. */
export function tono(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(f <= 1 ? v * f : v + (255 - v) * Math.min(1, f - 1)));
  return `rgb(${c.join(",")})`;
}

export type PropsMesa<V, J> = {
  vista: V;
  /** El nombre de cada asiento (los compañeros ya traen su 🤖). */
  nombres: string[];
  bots: boolean[];
  /** Manda una jugada al servidor (devuelve si se pudo, y por qué no). */
  jugar: (j: J) => Promise<{ ok: boolean; message?: string }>;
  /** Cuándo llegó la vista (para contar el reloj en el teléfono). */
  recibidaEn: number;
  /** La mesa se abre con la partida ya terminada, a contar cómo fue el final (el resultado de la ciudad). */
  contar?: boolean;
};

/** La hora del teléfono, cada `ms`. */
export function useAhora(ms = 250) {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setT(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return t;
}

/** Lo que falta de un plazo que llegó con la vista. */
export const quedaMs = (restanteMs: number, recibidaEn: number, ahora: number) => Math.max(0, restanteMs - (ahora - recibidaEn));

/**
 * Llama a `alNuevo` con cada evento que todavía no se vio (en orden). Al abrir la pantalla no repite lo viejo:
 * solo anima lo que pasa de ahí en adelante.
 */
export function useEventosNuevos<E extends { n: number }>(eventos: E[], alNuevo: (e: E) => void) {
  const visto = useRef<number | null>(null);
  const fn = useRef(alNuevo);
  fn.current = alNuevo;
  useEffect(() => {
    const ult = eventos.length ? eventos[eventos.length - 1].n : 0;
    if (visto.current == null) {
      visto.current = ult;
      return;
    }
    for (const e of eventos) if (e.n > visto.current) fn.current(e);
    visto.current = Math.max(visto.current, ult);
  }, [eventos]);
}

export function useSonidoMesa() {
  return useSyncExternalStore(oirSonidoMesa, () => !sonidoMesaApagado(), () => true);
}

export function BotonSonido() {
  const si = useSonidoMesa();
  return (
    <button
      type="button"
      onClick={() => ponerSonidoMesa(!si)}
      aria-pressed={si}
      aria-label={si ? "Apagar los sonidos de la mesa" : "Prender los sonidos de la mesa"}
      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-stone-700 shadow ring-1 ring-black/10 transition hover:bg-white dark:bg-stone-800 dark:text-stone-200"
      data-testid="mesa-sonido"
    >
      {si ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
    </button>
  );
}

/** El anillo del reloj (se vacía, y se pone rojo al final). */
export function RelojAnillo({ ms, total, tam = 34, children }: { ms: number; total: number; tam?: number; children?: React.ReactNode }) {
  const r = tam / 2 - 3;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, ms / Math.max(1, total)));
  const color = p < 0.25 ? "#dc2626" : p < 0.5 ? "#e0a21a" : "#2e9e5b";
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: tam, height: tam }} aria-label={`${Math.ceil(ms / 1000)} segundos`} role="timer">
      <svg width={tam} height={tam} className="absolute inset-0 -rotate-90">
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="rgba(255,255,255,.75)" stroke="rgba(0,0,0,.12)" strokeWidth="3" />
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} style={{ transition: "stroke-dashoffset .25s linear, stroke .3s" }} />
      </svg>
      <span className="relative text-[11px] font-black tabular-nums text-stone-800">{children ?? Math.ceil(ms / 1000)}</span>
    </span>
  );
}

/** El nombre sin el 🤖 que trae el compañero de la computadora. */
export const sinRobot = (s: string) => s.replace(/\s*🤖\s*$/u, "");
/** Lo mismo dentro de una frase («¡Gana Natán 🤖!»). */
export const sinRobots = (s: string) => s.replace(/\s*🤖/gu, "");

/**
 * La cara de quien juega, pintada (docs/arte-de-los-juegos.md): el retrato del compañero de la computadora (en el orden de
 * NOMBRES_BOT) o, para cada persona, un animalito de la Biblia según su asiento. El aro es el color de su asiento.
 */
/** En una sala, cada quien conserva su animal aunque los asientos se sorteen (el orden de la sala es el mismo para todos). */
const fijas = new Map<string, number>();
/** Quien cuenta el capítulo de una historia (shared/mesa/caminos.ts) sale con su retrato, no con la cara del compañero. */
let narra: { nombre: string; id: string } | null = null;
/** En los tableros donde se camina, la figura de cada persona (shared/mesa/figuras.ts): su cara es la de su ficha. */
const figuras = new Map<string, string>();
/** `personas`: las personas de la mesa, con la figura que eligieron, si en ese juego cada quien es una figura que camina. */
export function fijarCaras(nombres: string[], narrador: typeof narra = null, personas: { nombre: string; figura?: string | null }[] | null = null) {
  narra = narrador;
  fijas.clear();
  nombres.forEach((x, i) => fijas.set(sinRobot(x), i));
  figuras.clear();
  if (personas) figurasDePersonas(personas).forEach((id, i) => figuras.set(personas[i].nombre, id));
}
/** La figura que camina por cada asiento. */
export const figurasDe = (nombres: string[]): Figura[] =>
  figurasDeMesa(nombres.map((nombre) => ({ nombre, bot: nombre.includes("🤖"), figura: figuras.get(nombre), narra: narra && nombre.includes("🤖") && sinRobot(nombre) === narra.nombre ? narra.id : null })));
export function caraDe(nombre: string, n: number): string {
  if (narra && sinRobot(nombre) === narra.nombre) return `/arte-juegos/v1/retratos/cara/${narra.id}.webp`;
  const suya = figuras.get(nombre);
  if (suya) return retratoFigura(suya);
  const bot = nombre.includes("🤖") ? NOMBRES_BOT.findIndex((b) => nombre.startsWith(b)) : -1;
  return `/arte-juegos/v1/${bot >= 0 ? `bot${bot}` : `animal${(((fijas.get(sinRobot(nombre)) ?? n) % 12) + 12) % 12}`}.webp`;
}
export function Cara({ nombre, n, tam = 40, color, className = "" }: { nombre: string; n: number; tam?: number; color?: string; className?: string }) {
  return <img src={caraDe(nombre, n)} alt="" width={tam} height={tam} draggable={false} className={`mesa-cara ${className}`} style={{ width: tam, height: tam, ["--c" as string]: color ?? colorDe(n) }} />;
}

/** La placa de quien juega: su cara, su nombre, si le toca y lo que lleva (ajedrez, damas, cuatro y tres en raya). */
export function Placa({ nombre, n, bot, activo, yo, detalle, children }: { nombre: string; n: number; bot?: boolean; activo?: boolean; yo?: boolean; detalle?: string; children?: React.ReactNode }) {
  return (
    <div className="mesa-placa" data-juega={activo || undefined} data-testid={`mesa-asiento-${n}`}>
      <Cara nombre={nombre} n={n} tam={42} />
      <span className="min-w-0 flex-1">
        <b className="block truncate" translate="no">{sinRobot(nombre)}</b>
        <small className="block truncate">{activo ? yo ? <>Te toca</> : bot ? <>Pensando…</> : <>Su turno</> : detalle}</small>
      </span>
      {children}
    </div>
  );
}

/** Una persona sentada a la mesa: su cara y su color, y si es su turno. */
export function Asiento({ nombre, a, bot, activo, yo, extra, tam = 34 }: { nombre: string; a: number; bot?: boolean; activo?: boolean; yo?: boolean; extra?: React.ReactNode; tam?: number }) {
  const limpio = sinRobot(nombre);
  return (
    <div className={`flex min-w-0 items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-2 transition ${activo ? "bg-amber-200/90 shadow ring-2 ring-amber-400 dark:bg-amber-700/60" : "bg-white/70 dark:bg-stone-800/70"}`} data-testid={`mesa-asiento-${a}`}>
      <Cara nombre={nombre} n={a} tam={tam} className={activo ? "mesa-late" : ""} />
      {bot && <span className="sr-only">compañero de la computadora</span>}
      <span className="min-w-0">
        <span className={`block truncate text-[12px] font-bold leading-tight ${yo ? "text-amber-900 dark:text-amber-200" : "text-stone-800 dark:text-stone-100"}`}>
          {limpio}
          {yo && limpio !== "Tú" ? " (tú)" : ""}
        </span>
        {extra != null && <span className="block truncate text-[11px] leading-tight text-stone-600 dark:text-stone-300">{extra}</span>}
      </span>
    </div>
  );
}

/** El sello grande que cruza la pantalla un momento. */
export function Sello({ texto, sub, color = "#d9483a", llave }: { texto: string; sub?: string; color?: string; llave: number | string }) {
  return (
    <div key={llave} className="mesa-sello text-center" role="status" aria-live="assertive">
      <div className="mesa-sello-placa font-serif" style={{ "--c": color } as CSSProperties}>
        {sinRobots(texto)}
      </div>
      {sub && <div className="mt-2 rounded-full bg-black/75 px-4 py-1.5 text-[15px] font-bold text-white">{sinRobots(sub)}</div>}
    </div>
  );
}

/** Los colores del confeti, cada uno con su revés en sombra. */
const PAPELES = [["#ffd257", "#d3930f"], ["#f4584a", "#a62c22"], ["#52a8f3", "#2465a4"], ["#4cc47e", "#237c48"], ["#ab7ae2", "#69419d"], ["#f78fbd", "#b04e7b"], ["#ffffff", "#cdc3b6"]];
/** El confeti: dos cañones en las esquinas de abajo; los papelitos suben, dan vueltas y caen meciéndose. */
export function Confeti({ disparo, duracion = 3800 }: { disparo: number; duracion?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, c = cv?.getContext("2d");
    if (!disparo || !cv || !c || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = (cv.width = cv.clientWidth * dpr), h = (cv.height = cv.clientHeight * dpr), az = (a: number, b: number) => a + Math.random() * (b - a);
    const piezas = Array.from({ length: 168 }, (_, i) => {
      const lado = i % 2, a = az(0.95, 1.42), v = h * az(0.95, 1.75);
      return { x: lado ? w * 1.01 : -w * 0.01, y: h * az(0.8, 0.92), vx: (lado ? -1 : 1) * Math.cos(a) * v, vy: -Math.sin(a) * v, sale: i < 110 ? az(0, 0.16) : az(0.42, 0.62), r: az(0, 6), vr: az(-3, 3), giro: az(0, 6), vg: az(5, 13), t: az(4.5, 9.5) * dpr, forma: i % 9 === 0 ? 2 : i % 4 === 0 ? 1 : 0, c: PAPELES[Math.floor(Math.random() * PAPELES.length)] };
    });
    const inicio = performance.now();
    let id = 0, antes = inicio;
    const paso = (ahora: number) => {
      const t = ahora - inicio, s = Math.min(0.05, Math.max(0, ahora - antes) / 1000), cae = h * 0.3;
      antes = ahora;
      c.clearRect(0, 0, w, h);
      c.globalAlpha = Math.max(0, 1 - Math.max(0, t - duracion * 0.72) / (duracion * 0.28));
      for (const p of piezas) {
        if ((p.sale -= s) > 0) continue;
        // el papel frena pronto y luego cae despacio, de lado a lado
        p.vx *= 1 - 1.9 * s;
        p.vy += h * 1.9 * s;
        if (p.vy > cae) p.vy += (cae - p.vy) * Math.min(1, 6 * s);
        else p.vy *= 1 - 1.1 * s;
        p.giro += p.vg * s;
        p.r += p.vr * s;
        p.x += (p.vx + Math.sin(p.giro * 0.6) * 46 * dpr) * s;
        p.y += p.vy * s;
        const f = Math.cos(p.giro);
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.r);
        c.fillStyle = p.c[f < 0 ? 1 : 0];
        if (p.forma === 1) {
          c.scale(1, f);
          c.beginPath();
          c.arc(0, 0, p.t * 0.52, 0, 7);
          c.fill();
        } else if (p.forma === 2) {
          // una serpentina
          c.strokeStyle = c.fillStyle;
          c.lineWidth = p.t * 0.34;
          c.lineCap = "round";
          c.beginPath();
          for (let k = -8; k <= 8; k++) c.lineTo(k * p.t * 0.26, Math.sin(k * 0.9 + p.giro) * p.t * 0.5);
          c.stroke();
        } else c.fillRect(-p.t / 2, (-p.t * 0.72 * f) / 2, p.t, p.t * 0.72 * f || 1);
        c.restore();
      }
      if (t < duracion) id = requestAnimationFrame(paso);
      else c.clearRect(0, 0, w, h);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [disparo, duracion]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-40 h-full w-full" aria-hidden="true" />;
}

/** Avisa a la banda sonora qué juego está abierto (y al cerrar, que ya no). */
export function useMusicaDeJuego(juego: string) {
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("jer-musica", { detail: juego }));
    return () => {
      window.dispatchEvent(new CustomEvent("jer-musica", { detail: null }));
    };
  }, [juego]);
}

/**
 * La mesa que todavía está contando el final (las regiones, cómo fue el mate) lo dice con `data-contando`: el resultado la espera.
 * `minimo`: lo que se deja, por lo menos, para ver la última jugada antes de taparla.
 */
/** Cuánto se deja ver la última jugada antes de decir quién ganó, donde la mesa no lo cuenta ella misma (1600 ms en las demás). */
export const ESPERA_FINAL: Record<string, number> = { loteria: 2800 };
export function useYaConto(minimo = 0): boolean {
  const [ya, setYa] = useState(false), desde = useRef(0);
  useLayoutEffect(() => {
    if (ya) return;
    desde.current ||= performance.now();
    const mira = () => document.querySelector("[data-contando]") || performance.now() - desde.current < minimo || setYa(true), t = setInterval(mira, 200);
    mira();
    return () => clearInterval(t);
  }, [ya, minimo]);
  return ya;
}

/** Llama a `alNueva` cuando llega una jugada nueva (`ultima.n` sube); al abrir la pantalla no repite lo viejo. */
export function useJugadaNueva(ultima: { n: number } | null | undefined, alNueva: () => void) {
  const visto = useRef<number | null>(null);
  const fn = useRef(alNueva);
  fn.current = alNueva;
  const n = ultima?.n ?? 0;
  useEffect(() => {
    if (visto.current === null) {
      visto.current = n;
      return;
    }
    if (n > visto.current) fn.current();
    visto.current = n;
  }, [n]);
}

/**
 * Cuando me empieza a tocar: suena el aviso del turno y el teléfono vibra un poquito (donde se puede). Solo cuando cambia
 * de «no me toca» a «me toca», no al abrir la pantalla.
 */
export function useMiTurno(meToca: boolean) {
  const antes = useRef(meToca);
  useEffect(() => {
    if (meToca && !antes.current) {
      mesaSonido.turno();
      try {
        navigator.vibrate?.(35);
      } catch {
        /* sin vibración */
      }
    }
    antes.current = meToca;
  }, [meToca]);
}

/** El aviso de un error de la jugada (se borra solo). */
export function useAvisoCorto(ms = 2600): [string | null, (m: string | null) => void] {
  const [m, setM] = useState<string | null>(null);
  useEffect(() => {
    if (!m) return;
    const id = setTimeout(() => setM(null), ms);
    return () => clearTimeout(id);
  }, [m, ms]);
  return [m, setM];
}

export function AvisoMesa({ texto }: { texto: string | null }) {
  if (!texto) return null;
  return (
    <p className="mesa-pop rounded-xl bg-amber-50 px-3 py-1.5 text-center text-[13px] font-semibold text-amber-900 shadow dark:bg-amber-950/60 dark:text-amber-100" role="status" data-testid="mesa-aviso">
      {texto}
    </p>
  );
}

/** Pone los nombres en el título del final («¡Lotería de @2!» → «¡Lotería de Ana!»). */
export const conNombres = (titulo: string, nombres: string[]) => titulo.replace(/@(\d+)/g, (_, i) => sinRobot(nombres[Number(i)] ?? "alguien"));

/**
 * Al terminar la partida, la banda sonora da su golpe final («victoria» o «derrota»): una vez, solo si se estaba
 * jugando (no al abrir un tablero que ya terminó) y nunca para quien solo mira.
 */
export function useGolpeFinal(fin: boolean, gane: boolean, juego: boolean) {
  const antes = useRef(fin);
  useEffect(() => {
    if (fin && !antes.current && juego) window.dispatchEvent(new CustomEvent("jer-golpe", { detail: gane ? "victoria" : "derrota" }));
    antes.current = fin;
  }, [fin, gane, juego]);
}
