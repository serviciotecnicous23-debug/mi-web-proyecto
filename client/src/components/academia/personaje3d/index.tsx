// El personaje 3D en la página (docs/academia-personaje.md, 9-dic-2026).
// - three.js y el motor (./motor) se bajan aparte y solo cuando hace falta: las páginas no cargan con ellos.
// - Mientras llega, en las listas y en los aparatos que no pueden con 3D en vivo, se ve su retrato: lo dibuja el mismo
//   navegador y lo guarda en el aparato (IndexedDB). Nunca se sube una imagen.
// - La vista viva respira, hace su gesto de vez en cuando, celebra los logros y se gira con el dedo; se pausa fuera de
//   la pantalla y con la pestaña oculta. Si algo falla, queda el retrato o la silueta: nunca tumba la página.
import { useEffect, useRef, useState, type KeyboardEvent as TeclaReact, type PointerEvent as PunteroReact, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { UserRound, X } from "lucide-react";
import { RANURAS_3D, RAREZAS, huellaAspecto, prenda3D, type Aspecto, type Prenda3D, type RanuraPrenda } from "@shared/academia-personaje";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import { useTheme } from "@/components/ThemeProvider";
import type { Encuadre, Escenario } from "./motor";

export type { Encuadre };

/** Sube si cambia cómo se dibuja el personaje: los retratos guardados en los aparatos se hacen de nuevo. */
const VERSION_RETRATO = 2;

// ---------------------------------------------------------------- el motor y lo que puede el aparato

type Motor = typeof import("./motor");
let motor: Promise<Motor> | null = null;

/** El motor (con three.js), una sola vez por visita. */
export function cargarMotor(): Promise<Motor> {
  if (!motor) {
    const p = import("./motor");
    motor = p;
    p.catch(() => {
      if (motor === p) motor = null;
    });
  }
  return motor;
}

let conWebGL: boolean | null = null;
/** Si el aparato puede dibujar en 3D (three.js pide WebGL 2). */
export function puede3D(): boolean {
  if (conWebGL !== null) return conWebGL;
  conWebGL = false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    conWebGL = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    /* sin 3D */
  }
  return conWebGL;
}

/** Si conviene la vista viva (animada): no con «ahorro de datos» ni en aparatos muy modestos. */
function puedeVivo(): boolean {
  if (!puede3D()) return false;
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (n.connection?.saveData) return false;
  if ((n.deviceMemory ?? 4) < 2) return false;
  return (n.hardwareConcurrency ?? 4) >= 3;
}

// ---------------------------------------------------------------- los retratos (guardados en el aparato)

let baseRetratos: Promise<IDBDatabase | null> | null = null;
function abrirBase(): Promise<IDBDatabase | null> {
  baseRetratos ??= new Promise((listo) => {
    try {
      const r = indexedDB.open("academia-retratos", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("retratos", { keyPath: "clave" }).createIndex("t", "t");
      r.onsuccess = () => listo(r.result);
      r.onerror = () => listo(null);
      r.onblocked = () => listo(null);
    } catch {
      listo(null);
    }
  });
  return baseRetratos;
}

async function leerGuardado(clave: string): Promise<Blob | null> {
  const db = await abrirBase();
  if (!db) return null;
  return new Promise((listo) => {
    try {
      const r = db.transaction("retratos").objectStore("retratos").get(clave);
      r.onsuccess = () => listo(r.result?.blob instanceof Blob ? r.result.blob : null);
      r.onerror = () => listo(null);
    } catch {
      listo(null);
    }
  });
}

async function guardarEnAparato(clave: string, blob: Blob) {
  const db = await abrirBase();
  if (!db) return;
  try {
    const almacen = db.transaction("retratos", "readwrite").objectStore("retratos");
    almacen.put({ clave, blob, t: Date.now() });
    // (se guardan hasta 400; pasando eso se borran los más viejos)
    const cuenta = almacen.count();
    cuenta.onsuccess = () => {
      let sobran = cuenta.result - 300;
      if (cuenta.result <= 400) return;
      const cursor = almacen.index("t").openCursor();
      cursor.onsuccess = () => {
        const c = cursor.result;
        if (!c || sobran-- <= 0) return;
        c.delete();
        c.continue();
      };
    };
  } catch {
    /* sin guardar */
  }
}

const enMemoria = new Map<string, string>();
const pidiendo = new Map<string, Promise<string | null>>();

function recordar(clave: string, url: string) {
  enMemoria.set(clave, url);
  if (enMemoria.size <= 300) return;
  const primero = enMemoria.entries().next().value;
  if (!primero) return;
  enMemoria.delete(primero[0]);
  URL.revokeObjectURL(primero[1]);
}

const dpr = () => Math.min(2, (typeof window !== "undefined" && window.devicePixelRatio) || 1);
const claveDe = (a: Aspecto, encuadre: Encuadre, ancho: number, alto: number) =>
  `${VERSION_RETRATO}|${huellaAspecto(a)}|${encuadre}|${Math.round(ancho * dpr())}x${Math.round(alto * dpr())}`;

/** El retrato ya listo en esta visita (sin esperar). */
function retratoYa(a: Aspecto | null, encuadre: Encuadre, ancho: number, alto: number): string | null {
  return a && ancho > 0 && alto > 0 ? (enMemoria.get(claveDe(a, encuadre, ancho, alto)) ?? null) : null;
}

/** Un retrato quieto (url de la imagen) o null si no se pudo. `soloGuardado`: no lo dibuja si no está guardado. */
export function pedirRetrato(a: Aspecto, encuadre: Encuadre, ancho: number, alto: number, soloGuardado = false): Promise<string | null> {
  const clave = claveDe(a, encuadre, ancho, alto);
  const ya = enMemoria.get(clave);
  if (ya) return Promise.resolve(ya);
  const enCurso = pidiendo.get(clave);
  if (enCurso) return enCurso;
  const p = (async () => {
    let blob = await leerGuardado(clave);
    if (!blob) {
      if (soloGuardado || !puede3D()) return null;
      const m = await cargarMotor();
      blob = await m.retratar(a, { ancho: Math.round(ancho * dpr()), alto: Math.round(alto * dpr()), encuadre });
      if (blob) void guardarEnAparato(clave, blob);
    }
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    recordar(clave, url);
    return url;
  })()
    .catch(() => null)
    .finally(() => pidiendo.delete(clave));
  // (los que solo miran lo guardado no se esperan entre sí: otro pedido sí lo dibuja)
  if (!soloGuardado) pidiendo.set(clave, p);
  return p;
}

/** El retrato de un aspecto (cambia cuando cambia lo que lleva); null mientras llega o si no se pudo. */
export function useRetrato(a: Aspecto | null, encuadre: Encuadre, ancho: number, alto: number, activo = true, soloGuardado = false): string | null {
  const clave = a && ancho > 0 && alto > 0 ? claveDe(a, encuadre, ancho, alto) : "";
  const [url, setUrl] = useState<string | null>(() => retratoYa(a, encuadre, ancho, alto));
  useEffect(() => {
    if (!clave || !a || !activo) return;
    const ya = enMemoria.get(clave);
    if (ya) {
      setUrl(ya);
      return;
    }
    let vivo = true;
    void pedirRetrato(a, encuadre, ancho, alto, soloGuardado).then((u) => {
      if (vivo && (u || !soloGuardado)) setUrl(u);
    });
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, activo, soloGuardado]);
  return clave ? url : null;
}

// ---------------------------------------------------------------- ayudas de la página

/** Si el elemento está (casi) en la pantalla. */
function useEnPantalla(ref: React.RefObject<Element | null>, margen = "160px"): boolean {
  const [ver, setVer] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVer(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setVer(e.isIntersecting), { rootMargin: margen });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margen]);
  return ver;
}

function usePestanaVisible(): boolean {
  const [ver, setVer] = useState(() => typeof document === "undefined" || !document.hidden);
  useEffect(() => {
    const f = () => setVer(!document.hidden);
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);
  return ver;
}

function Silueta({ tam, pulso = false }: { tam: number; pulso?: boolean }) {
  return (
    <span className={`absolute inset-0 flex items-end justify-center ${pulso ? "animate-pulse" : ""}`} aria-hidden>
      <UserRound className="text-amber-900/15 dark:text-amber-100/10" style={{ width: tam, height: tam }} strokeWidth={1.4} />
    </span>
  );
}

// ---------------------------------------------------------------- el personaje (vivo o en retrato)

export type PropsPersonaje3D = {
  aspecto: Aspecto | null | undefined;
  alto: number;
  /** El ancho en píxeles; sin él, el de su encuadre. `llenar` lo deja al ancho de donde está. */
  ancho?: number;
  llenar?: boolean;
  encuadre?: Encuadre;
  /** Animado (respira y hace su gesto). Si el aparato no puede, queda su retrato. */
  vivo?: boolean;
  /** Se gira con el dedo o con las flechas (es vivo). */
  girable?: boolean;
  /** Cada vez que cambia (y no es 0), hace la fiesta de un logro. */
  celebrar?: number;
  /** Cada vez que cambia (y no es 0), da una vuelta entera para lucir lo nuevo. */
  vuelta?: number;
  /** Para lucir un gesto al elegirlo (cambiar `n` lo repite). */
  gesto?: { id: string; n: number } | null;
  etiqueta?: string;
  className?: string;
  /** Sin el fondo suave detrás. */
  sinFondo?: boolean;
  /** Lo que se ve si todavía no lo ha creado. */
  vacio?: ReactNode;
};

/** Cómo se mira cada prenda de cerca (en su miniatura del vestidor y al revelarla). */
export const ENCUADRE_RANURA: Record<RanuraPrenda, Encuadre> = {
  torso: "torso",
  piernas: "piernas",
  pies: "pies",
  cabeza: "cabeza",
  hombros: "busto",
  mano: "medio",
  aura: "cuerpo",
  pecho: "pecho",
};

const RAZON: Record<Encuadre, number> = { cuerpo: 0.62, medio: 0.8, busto: 0.9, cara: 1, torso: 0.9, pecho: 1, piernas: 0.8, pies: 1, cabeza: 1 };

export function Personaje3D({
  aspecto, alto, ancho, llenar = false, encuadre = "cuerpo", vivo = false, girable = false, celebrar = 0, vuelta = 0, gesto = null, etiqueta, className = "", sinFondo = false, vacio,
}: PropsPersonaje3D) {
  const a = aspecto ?? null;
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const esc = useRef<Escenario | null>(null);
  const quieto = !!useReducedMotion();
  const oscuro = useTheme().resolvedTheme === "dark";
  const [medido, setMedido] = useState(0);
  const w = llenar ? medido : Math.round(ancho ?? alto * RAZON[encuadre]);
  const [fallo, setFallo] = useState(false);
  const conVivo = (vivo || girable) && !!a && !fallo && puedeVivo();
  const enPantalla = useEnPantalla(caja);
  const pestana = usePestanaVisible();
  const [montado, setMontado] = useState(0);
  const [listo, setListo] = useState(false);
  // (con la vista viva solo se usa el retrato si ya estaba guardado: no se arma la figura dos veces)
  const retrato = useRetrato(a, encuadre, w, alto, enPantalla || !conVivo, conVivo);

  // el ancho real (cuando llena su lugar) y el tamaño de la vista viva
  useEffect(() => {
    const el = caja.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (llenar && width > 0) setMedido(Math.round(width / 10) * 10);
      if (width > 0 && height > 0) esc.current?.tamano(width, height, dpr());
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [llenar, montado]);

  // la vista viva: un escenario por componente, al que se le cambia la figura
  useEffect(() => {
    const c = lienzo.current;
    if (!conVivo || !c) return;
    let sigue = true;
    let e: Escenario | null = null;
    const perdido = (ev: Event) => {
      ev.preventDefault();
      setFallo(true);
    };
    c.addEventListener("webglcontextlost", perdido);
    cargarMotor()
      .then((m) => {
        if (!sigue) return;
        e = new m.Escenario(c, { encuadre, oscuro, gestos: !quieto, calidad: girable ? "alta" : "media", fps: girable ? 60 : 30, brasas: !quieto });
        esc.current = e;
        const r = caja.current?.getBoundingClientRect();
        e.tamano(r?.width || w || alto * RAZON[encuadre], r?.height || alto, dpr());
        setMontado((n) => n + 1);
      })
      .catch(() => sigue && setFallo(true));
    return () => {
      sigue = false;
      c.removeEventListener("webglcontextlost", perdido);
      e?.dispose();
      esc.current = null;
      setListo(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conVivo]);

  // la fiesta y los gestos pedidos se hacen cuando la figura que se pide ya está puesta (no en la que se va)
  const armando = useRef(false);
  const pedidos = useRef<{ celebrar: number; celebrado: number; vuelta: number; dada: number; gesto: string; n: number; hecho: number }>({ celebrar: 0, celebrado: 0, vuelta: 0, dada: 0, gesto: "", n: 0, hecho: 0 });
  const hacerPedidos = () => {
    const e = esc.current;
    const p = pedidos.current;
    if (!e || armando.current) return;
    if (p.celebrar && p.celebrar !== p.celebrado) {
      p.celebrado = p.celebrar;
      if (!quieto) e.hacer("celebrar");
    }
    if (p.vuelta && p.vuelta !== p.dada) {
      p.dada = p.vuelta;
      if (!quieto) e.vuelta();
    }
    if (p.gesto && p.n !== p.hecho) {
      p.hecho = p.n;
      e.hacer(p.gesto);
    }
  };

  // la figura (de nuevo cuando cambia lo que lleva o su gesto)
  const huella = a ? `${huellaAspecto(a)}|${a.gesto}` : "";
  useEffect(() => {
    const e = esc.current;
    if (!e || !a) return;
    let sigue = true;
    armando.current = true;
    e.poner(a)
      .then((ok) => {
        if (!ok || !sigue) return;
        armando.current = false;
        setListo(true);
        hacerPedidos();
      })
      .catch(() => sigue && setFallo(true));
    return () => {
      sigue = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [huella, montado]);

  useEffect(() => {
    esc.current?.ponerEncuadre(encuadre);
  }, [encuadre, montado]);
  useEffect(() => {
    esc.current?.oscuro(oscuro);
  }, [oscuro, montado]);
  useEffect(() => {
    const e = esc.current;
    if (!e || !listo) return;
    if (enPantalla && pestana) e.iniciar();
    else e.detener();
  }, [enPantalla, pestana, listo]);
  useEffect(() => {
    pedidos.current.celebrar = celebrar;
    pedidos.current.vuelta = vuelta;
    if (gesto) {
      pedidos.current.gesto = gesto.id;
      pedidos.current.n = gesto.n;
    }
    if (listo) hacerPedidos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [celebrar, vuelta, gesto?.id, gesto?.n, listo]);

  // girar con el dedo (lo vertical sigue moviendo la página)
  const arrastre = useRef<{ x: number; t: number; v: number } | null>(null);
  const alBajar = (ev: PunteroReact<HTMLDivElement>) => {
    if (!girable || !esc.current) return;
    arrastre.current = { x: ev.clientX, t: performance.now(), v: 0 };
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
  };
  const alMover = (ev: PunteroReact<HTMLDivElement>) => {
    const d = arrastre.current;
    if (!d || !esc.current) return;
    const ahora = performance.now();
    const rad = (ev.clientX - d.x) * 0.013;
    esc.current.girar(rad);
    d.v = (rad / Math.max(8, ahora - d.t)) * 1000 * 0.6 + d.v * 0.4;
    d.x = ev.clientX;
    d.t = ahora;
  };
  const alSoltar = (conImpulso: boolean) => {
    const d = arrastre.current;
    arrastre.current = null;
    if (d && conImpulso && performance.now() - d.t < 90) esc.current?.soltar(d.v);
  };
  const alTecla = (ev: TeclaReact<HTMLDivElement>) => {
    if (!girable || !esc.current) return;
    if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
      ev.preventDefault();
      esc.current.girar(ev.key === "ArrowLeft" ? -0.4 : 0.4);
    }
  };

  const fondo = sinFondo ? "" : "bg-gradient-to-b from-amber-50 via-orange-50/70 to-stone-200/70 dark:from-stone-800 dark:via-stone-900 dark:to-stone-950";
  const nombre = etiqueta ?? (girable ? "Personaje de estudio. Gíralo con el dedo o con las flechas." : "Personaje de estudio");
  const verRetrato = !!retrato && !(conVivo && listo);
  return (
    <div
      ref={caja}
      className={`relative overflow-hidden select-none ${fondo} ${className}`}
      style={{ width: llenar ? undefined : w, height: alto, touchAction: girable ? "pan-y" : undefined }}
      role="img"
      aria-label={nombre}
      tabIndex={girable ? 0 : undefined}
      onKeyDown={girable ? alTecla : undefined}
      onPointerDown={girable ? alBajar : undefined}
      onPointerMove={girable ? alMover : undefined}
      onPointerUp={girable ? () => alSoltar(true) : undefined}
      onPointerCancel={girable ? () => alSoltar(false) : undefined}
      data-testid="personaje-3d"
      data-listo={listo ? "1" : undefined}
    >
      {!a ? (
        (vacio ?? <Silueta tam={alto * 0.8} />)
      ) : (
        <>
          {!verRetrato && !(conVivo && listo) && <Silueta tam={alto * 0.8} pulso={conVivo || puede3D()} />}
          {retrato && (
            <motion.img
              key={celebrar && !conVivo && !quieto ? `c${celebrar}` : "r"}
              src={retrato}
              alt=""
              draggable={false}
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${verRetrato ? "opacity-100" : "opacity-0"}`}
              initial={celebrar && !conVivo && !quieto ? { y: 0 } : false}
              animate={celebrar && !conVivo && !quieto ? { y: [0, -alto * 0.08, 0, -alto * 0.04, 0] } : undefined}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />
          )}
          {conVivo && <canvas ref={lienzo} className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${listo ? "opacity-100" : "opacity-0"}`} />}
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- la foto de perfil (redonda)

/** La cara del personaje en un círculo, para las listas y las clasificaciones (con la inicial si no lo ha creado). */
export function FotoPersonaje({ aspecto, nombre, tam = 40, className = "" }: { aspecto: Aspecto | null | undefined; nombre?: string; tam?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const cerca = useEnPantalla(ref, "300px");
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    if (cerca) setVisto(true);
  }, [cerca]);
  const url = useRetrato(aspecto ?? null, "cara", tam, tam, visto);
  const inicial = (nombre ?? "").trim().charAt(0).toUpperCase();
  return (
    <span
      ref={ref}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-amber-100 to-orange-200 dark:from-stone-700 dark:to-stone-800 ${className}`}
      style={{ width: tam, height: tam }}
      aria-hidden
    >
      {url ? (
        <img src={url} alt="" width={tam} height={tam} className="h-full w-full object-cover" draggable={false} decoding="async" />
      ) : inicial ? (
        <span className="font-black text-amber-800 dark:text-amber-200" style={{ fontSize: Math.round(tam * 0.42) }}>{inicial}</span>
      ) : (
        <UserRound className="text-amber-900/40 dark:text-amber-100/40" style={{ width: tam * 0.55, height: tam * 0.55 }} />
      )}
    </span>
  );
}

// ---------------------------------------------------------------- ver el personaje de otro

/** Lo que lleva puesto que se ganó (sin lo de estudio), con los botones y medallas al final. */
export function loQueLleva(a: Aspecto): Prenda3D[] {
  const out: Prenda3D[] = [];
  for (const r of RANURAS_3D) {
    const p = prenda3D(a[r.id]);
    if (p?.req) out.push(p);
  }
  for (const id of a.pecho) {
    const p = prenda3D(id);
    if (p) out.push(p);
  }
  return out;
}

export function ChipPrenda({ p }: { p: Prenda3D }) {
  const r = RAREZAS[p.rareza - 1];
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-[12px] font-semibold">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: r?.color }} aria-hidden />
      {p.nombre}
    </li>
  );
}

/**
 * La ficha para ver el personaje de otro alumno (desde una clasificación): grande, vivo y girable, con lo que lleva
 * puesto. El botón atrás del teléfono la cierra.
 */
export function VerPersonaje({ aspecto, nombre, detalle, pie, propio = false, alCerrar }: { aspecto: Aspecto | null | undefined; nombre: string; detalle?: string; pie?: ReactNode; /** Es el del mismo alumno. */ propio?: boolean; alCerrar: () => void }) {
  const quieto = useReducedMotion();
  const cerrarYa = useCerrarConAtras(alCerrar);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && cerrarYa();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [cerrarYa]);
  const lleva = aspecto ? loQueLleva(aspecto) : [];
  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center bg-black/55 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`El personaje de ${nombre}`}
      onClick={() => cerrarYa()}
      data-testid="ver-personaje"
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={quieto ? false : { y: 70, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 28 }}
        className="w-full sm:max-w-sm max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-card text-card-foreground shadow-2xl"
      >
        <div className="relative">
          <Personaje3D aspecto={aspecto} alto={330} llenar girable className="w-full" etiqueta={`El personaje de ${nombre}. Gíralo con el dedo o con las flechas.`} />
          <button
            type="button"
            onClick={() => cerrarYa()}
            className="absolute right-3 top-3 h-11 w-11 rounded-full bg-background/85 backdrop-blur flex items-center justify-center shadow"
            aria-label="Cerrar"
            data-testid="ver-personaje-cerrar"
          >
            <X className="w-5 h-5" />
          </button>
          {aspecto && <span className="pointer-events-none absolute left-3 bottom-3 rounded-full bg-background/80 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground backdrop-blur">Gíralo con el dedo</span>}
        </div>
        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <p className="font-display text-xl font-bold leading-tight">{nombre}</p>
          {detalle && <p className="mt-0.5 text-sm text-muted-foreground">{detalle}</p>}
          {!aspecto && propio ? (
            <>
              <p className="mt-2 text-sm text-muted-foreground">Todavía no has creado tu personaje.</p>
              <button
                type="button"
                onClick={() =>
                  cerrarYa(() => {
                    alCerrar();
                    irDesdeCapa("/academia/personaje");
                  })
                }
                className="mt-2 h-11 w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 font-extrabold text-white"
              >
                Crear mi personaje
              </button>
            </>
          ) : !aspecto ? (
            <p className="mt-2 text-sm text-muted-foreground">Todavía no ha creado su personaje.</p>
          ) : lleva.length ? (
            <>
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">Lo que lleva puesto</p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {lleva.map((p) => (
                  <ChipPrenda key={p.id} p={p} />
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">Lleva el traje de estudio.</p>
          )}
          {pie}
          <button type="button" onClick={() => cerrarYa()} className="mt-4 w-full h-11 rounded-2xl border-2 border-border font-bold">
            Cerrar
          </button>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
