// El personaje 3D en la página (docs/academia-personaje.md, 9-dic-2026).
// - three.js y el motor (./motor) se bajan aparte y solo cuando hace falta: las páginas no cargan con ellos.
// - Mientras llega, en las listas y en los aparatos que no pueden con 3D en vivo, se ve su retrato: lo dibuja el mismo
//   navegador y lo guarda en el aparato (IndexedDB). Nunca se sube una imagen.
// - La vista viva respira, hace su gesto de vez en cuando, celebra los logros y se gira con el dedo; se pausa fuera de
//   la pantalla y con la pestaña oculta. Si algo falla, queda el retrato o la silueta: nunca tumba la página.
import { useEffect, useId, useRef, useState, type KeyboardEvent as TeclaReact, type PointerEvent as PunteroReact, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { UserRound, ChevronDown } from "lucide-react";
import { RANURAS_3D, RAREZAS, huellaAspecto, marcoDe, prenda3D, tituloDe, type Aspecto, type Prenda3D, type RanuraPrenda, type Rareza } from "@shared/academia-personaje";
import { COLECCION, type PremioColeccion } from "@shared/academia-coleccion";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import { useTheme } from "@/components/ThemeProvider";
import type { Encuadre, Escenario } from "./motor";
import { DIBUJO_MARCO, anguloRayo, arcoMarco, estrellaMarco, hojasOlivo, puntoMarco, type DibujoMarco } from "./marcos";

export type { Encuadre };

/** Sube si cambia cómo se dibuja el personaje: los retratos guardados en los aparatos se hacen de nuevo. */
const VERSION_RETRATO = 3;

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
  /** El compañero de práctica: sin brasas detrás y sin gestos solos (solo hace los que se le piden). */
  acompana?: boolean;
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
  // (v7) el marco y el título van junto a la foto: se mira la cara
  marco: "cara",
  titulo: "busto",
};

const RAZON: Record<Encuadre, number> = { cuerpo: 0.62, medio: 0.8, busto: 0.9, cara: 1, torso: 0.9, pecho: 1, piernas: 0.8, pies: 1, cabeza: 1 };

export function Personaje3D({
  aspecto, alto, ancho, llenar = false, encuadre = "cuerpo", vivo = false, girable = false, celebrar = 0, vuelta = 0, gesto = null, acompana = false, etiqueta, className = "", sinFondo = false, vacio,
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
        e = new m.Escenario(c, { encuadre, oscuro, gestos: !quieto, solos: !acompana, calidad: girable ? "alta" : "media", fps: girable ? 60 : acompana ? 24 : 30, brasas: !quieto && !acompana });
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
/**
 * La foto pequeña del personaje (la cara) para las listas, con el marco que lleva alrededor (v7). Mide siempre `tam`:
 * con marco, la foto se achica por dentro y los adornos salen un poco por fuera, así no se mueve nada en las filas.
 */
export function FotoPersonaje({
  aspecto, nombre, tam = 40, className = "", sinMarco = false,
}: { aspecto: Aspecto | null | undefined; nombre?: string; tam?: number; className?: string; /** Sin el marco (donde ya va otro aro). */ sinMarco?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const cerca = useEnPantalla(ref, "300px");
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    if (cerca) setVisto(true);
  }, [cerca]);
  const url = useRetrato(aspecto ?? null, "cara", tam, tam, visto);
  const inicial = (nombre ?? "").trim().charAt(0).toUpperCase();
  const marco = sinMarco ? null : marcoDe(aspecto);
  const dibujo = marco ? DIBUJO_MARCO[marco] : undefined;
  const dentro = dibujo ? Math.round(tam * (1 - (2 * dibujo.grosor) / 100)) : tam;
  return (
    <span ref={ref} className={`relative inline-flex shrink-0 items-center justify-center ${className}`} style={{ width: tam, height: tam }} aria-hidden data-marco={dibujo ? marco! : undefined}>
      <span
        className="inline-flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-amber-100 to-orange-200 dark:from-stone-700 dark:to-stone-800"
        style={{ width: dentro, height: dentro }}
      >
        {url ? (
          <img src={url} alt="" width={dentro} height={dentro} className="h-full w-full object-cover" draggable={false} decoding="async" />
        ) : inicial ? (
          <span className="font-black text-amber-800 dark:text-amber-200" style={{ fontSize: Math.round(dentro * 0.42) }}>{inicial}</span>
        ) : (
          <UserRound className="text-amber-900/40 dark:text-amber-100/40" style={{ width: dentro * 0.55, height: dentro * 0.55 }} />
        )}
      </span>
      {dibujo && <MarcoDeFoto dibujo={dibujo} tam={tam} />}
    </span>
  );
}

/**
 * El marco alrededor de la foto, en SVG (los colores y adornos de cada uno están en ./marcos.ts). Las unidades van de
 * 0 a 100 sobre la foto; el dibujo deja 10 de más por cada lado para los adornos que salen. Lo que se mueve (llamas que
 * titilan, rayos que giran, estrellas que brillan) es CSS (styles.css) y se queda quieto con «reducir movimiento».
 */
/** Desde qué tamaño se mueven los marcos: en las fotos chicas de las listas largas no se notaría y gastaría batería. */
const MARCO_VIVO_DESDE = 52;

export function MarcoDeFoto({ dibujo: d, tam }: { dibujo: DibujoMarco; tam: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const vivo = tam >= MARCO_VIVO_DESDE;
  const g = d.grosor;
  const medio = 50 - g / 2;
  const n = d.cuantos ?? 0;
  // (una lengua de fuego que sale del aro, y otra más corta entre dos, que titila)
  const lengua = "M44.6 7C43.6 1.2 47.6-2.2 50.8-8.6C51-2.4 56.4 1 55.4 7Z";
  const lenguaCorta = "M45.4 6.6C44.7 1.9 48.1-0.4 50.5-5.2C50.9-0.6 55.4 1.8 54.6 6.6Z";
  return (
    <svg
      className="pointer-events-none absolute overflow-visible"
      style={{ left: -tam * 0.1, top: -tam * 0.1, width: tam * 1.2, height: tam * 1.2 }}
      viewBox="-10 -10 120 120"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-aro`} x1="0" y1="0" x2="1" y2="1">
          {d.aro.map((c, i) => (
            <stop key={i} offset={i / Math.max(1, d.aro.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        {d.halo && (
          <radialGradient id={`${uid}-halo`}>
            <stop offset="0.74" stopColor={d.halo} stopOpacity="0" />
            <stop offset="0.86" stopColor={d.halo} stopOpacity="0.5" />
            <stop offset="1" stopColor={d.halo} stopOpacity="0" />
          </radialGradient>
        )}
        {d.adorno === "llamas" && (
          <linearGradient id={`${uid}-llama`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#d9400f" />
            <stop offset="0.55" stopColor="#ff8f2a" />
            <stop offset="1" stopColor="#ffe066" />
          </linearGradient>
        )}
        {d.adorno === "rayos" && (
          <linearGradient id={`${uid}-rayo`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#d4a62a" />
            <stop offset="1" stopColor="#fff3b8" stopOpacity="0.15" />
          </linearGradient>
        )}
      </defs>
      {d.halo && <circle cx="50" cy="50" r="59" fill={`url(#${uid}-halo)`} />}
      {d.adorno === "rayos" && (
        <g className={vivo ? "marco-gira" : undefined}>
          {Array.from({ length: n }, (_, k) => (
            <path key={k} d={k % 2 ? "M48.9 4L50 -3.4L51.1 4Z" : "M48.6 4L50 -7.6L51.4 4Z"} fill={`url(#${uid}-rayo)`} transform={`rotate(${anguloRayo(k, n).toFixed(2)} 50 50)`} />
          ))}
        </g>
      )}
      {d.adorno === "llamas" && (
        <>
          <g>
            {Array.from({ length: n }, (_, k) => (
              <path key={k} d={lengua} fill={`url(#${uid}-llama)`} transform={`rotate(${((k * 360) / n + 8).toFixed(2)} 50 50)`} />
            ))}
          </g>
          <g className={vivo ? "marco-titila" : undefined}>
            {Array.from({ length: n }, (_, k) => (
              <path key={k} d={lenguaCorta} fill={`url(#${uid}-llama)`} transform={`rotate(${((k * 360) / n + 8 + 180 / n).toFixed(2)} 50 50)`} />
            ))}
          </g>
        </>
      )}
      {/* el aro, con sus dos filos y el brillo de arriba */}
      <circle cx="50" cy="50" r={medio} fill="none" stroke={`url(#${uid}-aro)`} strokeWidth={g} />
      <circle cx="50" cy="50" r={50 - g} fill="none" stroke="rgba(0,0,0,.3)" strokeWidth=".9" />
      <circle cx="50" cy="50" r="50" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth=".9" />
      <path d={arcoMarco(50 - g * 0.32, 212, 302)} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth={Math.max(0.9, g * 0.24)} strokeLinecap="round" />
      {d.adorno === "vetas" && (
        <g fill="none" stroke="rgba(52,26,8,.5)" strokeWidth=".75" strokeLinecap="round">
          <path d={arcoMarco(50 - g * 0.36, 18, 128)} />
          <path d={arcoMarco(50 - g * 0.66, 150, 262)} />
          <path d={arcoMarco(50 - g * 0.5, 296, 346)} />
        </g>
      )}
      {d.adorno === "gema" && d.gema && (
        <g>
          <circle cx="50" cy={100 - g / 2} r={g * 0.86} fill={`url(#${uid}-aro)`} stroke="rgba(0,0,0,.35)" strokeWidth=".7" />
          <circle cx="50" cy={100 - g / 2} r={g * 0.58} fill={d.gema} />
          <ellipse cx={50 - g * 0.18} cy={100 - g / 2 - g * 0.2} rx={g * 0.2} ry={g * 0.13} fill="rgba(255,255,255,.75)" />
        </g>
      )}
      {d.adorno === "estrellas" &&
        Array.from({ length: n }, (_, k) => {
          const [x, y] = puntoMarco(medio, (k * 360) / n);
          return (
            <path key={k} d={estrellaMarco(x, y, g * 0.6)} fill="#ffd75e" stroke="#8a6510" strokeWidth=".5" className={vivo ? "marco-brilla" : undefined} style={vivo ? { animationDelay: `${(k * 0.52).toFixed(2)}s` } : undefined} />
          );
        })}
      {d.adorno === "olivo" && (
        <g>
          <path d={arcoMarco(50, 172, 50)} fill="none" stroke="#56742a" strokeWidth="1.3" strokeLinecap="round" />
          <path d={arcoMarco(50, 310, 188)} fill="none" stroke="#56742a" strokeWidth="1.3" strokeLinecap="round" />
          {hojasOlivo(n).map((h, k) => (
            <ellipse key={k} cx={h.x} cy={h.y} rx={h.largo / 2} ry={h.largo * 0.2} transform={`rotate(${h.giro.toFixed(1)} ${h.x.toFixed(2)} ${h.y.toFixed(2)})`} fill={h.clara ? "#8db857" : "#6b963c"} stroke="#3d561c" strokeWidth=".45" />
          ))}
          <path d="M50 99.5L44.2 108.6L47.4 108.9L50 102.6ZM50 99.5L55.8 108.6L52.6 108.9L50 102.6Z" fill="#b3122e" />
          <circle cx="50" cy="99.6" r="2.6" fill="#d8314b" stroke="#7d0d20" strokeWidth=".5" />
        </g>
      )}
    </svg>
  );
}

/** El color del título debajo del nombre, según su rareza (legible en claro y en oscuro). */
export const TEXTO_RAREZA: Record<Rareza, string> = {
  1: "text-stone-600 dark:text-stone-300",
  2: "text-sky-700 dark:text-sky-300",
  3: "text-violet-700 dark:text-violet-300",
  4: "text-amber-700 dark:text-amber-300",
};

/** El título que lleva, debajo de su nombre (v7). Nada si no lleva ninguno. El tamaño lo pone quien lo usa. */
export function TituloPersonaje({ aspecto, className = "", lineas = 1 }: { aspecto: Aspecto | null | undefined; className?: string; /** Hasta dos renglones donde hay poco ancho. */ lineas?: 1 | 2 }) {
  const t = tituloDe(aspecto);
  if (!t) return null;
  return (
    <span className={`block ${lineas === 2 ? "line-clamp-2" : "truncate"} font-bold leading-tight ${TEXTO_RAREZA[t.rareza]} ${className}`} data-testid="titulo-personaje">
      {t.texto}
    </span>
  );
}

// ---------------------------------------------------------------- ver el personaje de otro

type PiezaVisible = Prenda3D | PremioColeccion;

/** El traje y el accesorio de la ilustración, seguidos de los premios de la colección clásica. */
export function loQueLleva(a: Aspecto): PiezaVisible[] {
  const out: PiezaVisible[] = COLECCION.filter(p => p.id === a[p.tipo] && p.id !== "original" && p.id !== "nada");
  for (const r of RANURAS_3D) {
    const p = prenda3D(a[r.id]);
    if (p?.req) out.push(p);
  }
  for (const id of a.pecho) {
    const p = prenda3D(id);
    if (p) out.push(p);
  }
  // (v7) y el marco de su foto
  const m = marcoDe(a);
  const marco = m ? prenda3D(m) : null;
  if (marco) out.push(marco);
  return out;
}

export function ChipPrenda({ p }: { p: PiezaVisible }) {
  const color = "rareza" in p ? RAREZAS[p.rareza - 1]?.color : "var(--ac-pri-texto)";
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-[12px] font-semibold">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} aria-hidden />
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
            <ChevronDown className="w-5 h-5" />
          </button>
          {aspecto && <span className="pointer-events-none absolute left-3 bottom-3 rounded-full bg-background/80 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground backdrop-blur">Gíralo con el dedo</span>}
        </div>
        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <p className="font-display text-xl font-bold leading-tight">{nombre}</p>
          <TituloPersonaje aspecto={aspecto} className="mt-0.5 text-sm" />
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
