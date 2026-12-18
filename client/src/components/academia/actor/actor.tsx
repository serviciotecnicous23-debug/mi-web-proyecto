// Un personaje ilustrado en la página (docs/academia-personajes-ilustrados.md, sección 2).
// - Vivo: WebGL2 con la malla que se deforma (gl.ts) y la vida de motor.ts; se pausa fuera de la pantalla y con la
//   pestaña oculta, y baja a 30 cuadros si es pequeño.
// - Quieto (o con «reducir movimiento», o sin WebGL2): la pose del estado como <img>, puesta igual que la viva.
// - Primero se ve la foto de su pose y, en cuanto la GPU tiene la imagen, entra el vivo: nunca queda un hueco.
// - Solo se ve: no da ni quita nada.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as TeclaReact } from "react";
import { useReducedMotion } from "motion/react";
import type { Estado } from "@/components/academia/personaje2d/estados";
import { ELENCO, GUION, datosDe, poseDe, tieneDibujo, urlParche, urlPose, type IdActor } from "./elenco";
import { LienzoGL, hayWebGL2, type Lugar } from "./gl";
import { VidaActor } from "./motor";
import { Signos } from "./signos";
import type { DatosActor, Pose } from "./tipos";

export type EncuadreActor = "cuerpo" | "medio";

export type PropsActor = {
  id: IdActor;
  /** El alto del cuadro, en píxeles. */
  alto: number;
  /** El ancho; sin él, según su encuadre. `llenar` toma el ancho de donde está. */
  ancho?: number;
  llenar?: boolean;
  /** De cuerpo entero o de la cintura para arriba (los maestros ya están dibujados así). */
  encuadre?: EncuadreActor;
  /** El estado de siempre (al que vuelve después de cada gesto). */
  estado?: Estado;
  /** Un gesto de un momento (cambiar `n` lo repite). */
  reaccion?: { estado: Estado; n: number } | null;
  /** Cada vez que cambia (y no es 0), celebra. */
  celebrar?: number;
  /** Mover la boca: true mientras habla, false nunca; sin decirlo, habla un rato al conversar o explicar. */
  hablando?: boolean;
  vivo?: boolean;
  /** Se deja tocar: saluda, se ríe o celebra. */
  tocable?: boolean;
  /** Mirando hacia el otro lado (al revés). */
  espejo?: boolean;
  etiqueta?: string;
  className?: string;
  sinSignos?: boolean;
  /** Se pone por delante en la escena (más nítido, sin la pausa de los pequeños). */
  principal?: boolean;
};

const AL_TOCAR: Estado[] = ["saluda", "feliz", "pulgar", "baila", "celebra"];

function semillaDe(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Cómo queda dentro del cuadro: el alto dibujado y dónde pisa (en píxeles del cuadro). */
export function medidasActor(id: IdActor, alto: number, encuadre: EncuadreActor) {
  const medio = ELENCO[id]?.corte === "medio";
  if (medio) return { hChar: alto * 0.95, pieY: alto * 1.02 };
  // (de la cintura para arriba: la cabeza queda casi arriba y la cintura en el borde de abajo)
  if (encuadre === "medio") return { hChar: alto * 1.48, pieY: alto * 1.52 };
  return { hChar: alto * 0.84, pieY: alto * 0.975 };
}

/** El personaje que se ve: el pedido o, si todavía no tiene su dibujo, la llama. */
export function actorVisible(id: IdActor): IdActor | null {
  if (tieneDibujo(id)) return id;
  return tieneDibujo("llama") ? "llama" : null;
}

export function Actor({
  id: pedido, alto, ancho, llenar = false, encuadre = "cuerpo", estado = "reposo", reaccion = null, celebrar = 0, hablando, vivo = true, tocable = false, espejo = false, etiqueta, className = "", sinSignos = false, principal = false,
}: PropsActor) {
  const id = actorVisible(pedido);
  const datos = id ? datosDe(id) : null;
  const quieto = !!useReducedMotion();
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [medido, setMedido] = useState(0);
  const w = llenar ? medido : Math.round(ancho ?? alto * (encuadre === "medio" || (id && ELENCO[id].corte === "medio") ? 0.9 : 0.75));
  const conGL = useMemo(() => vivo && !quieto && hayWebGL2(), [vivo, quieto]);
  const [perdido, setPerdido] = useState(false);
  const [listo, setListo] = useState(false);
  const [poseFoto, setPoseFoto] = useState<Pose | null>(null);
  const [signo, setSigno] = useState<{ tipo: ReturnType<typeof signoDe>; n: number }>({ tipo: null, n: 0 });
  const motor = useRef<{ gl: LienzoGL; vida: VidaActor } | null>(null);
  const enPantalla = useEnPantalla(caja);
  const pestana = usePestanaVisible();

  // el ancho real cuando llena su lugar
  useEffect(() => {
    const el = caja.current;
    if (!llenar || !el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const { width } = e.contentRect;
      if (width > 0) setMedido(Math.round(width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [llenar]);

  const { hChar, pieY } = id ? medidasActor(id, alto, encuadre) : { hChar: 0, pieY: 0 };
  const padTop = Math.round(alto * 0.32);
  const padX = Math.round(Math.max(12, w * 0.18));
  const lugar: Lugar | null = datos && w > 0 ? { k: hChar / datos.alto, fx: padX + w / 2, fy: padTop + pieY, w: w + padX * 2, h: alto + padTop, espejo } : null;
  const urlP = (p: Pose) => (id && datos?.poses[p] ? urlPose(id, p, datos.poses[p]!) : "");
  const urlQ = (p: Pose, q: "ojos" | "boca") => {
    const dp = id ? datos?.poses[p] : null;
    const r = dp?.[q];
    return id && r ? urlParche(id, p, q, r.v) : "";
  };

  // la vista viva: el lienzo y su vida (se arma una vez por personaje)
  useLayoutEffect(() => {
    const cv = lienzo.current;
    if (!conGL || perdido || !cv || !datos || !id) return;
    let gl: LienzoGL;
    try {
      gl = new LienzoGL(cv, datos, () => setPerdido(true));
    } catch {
      setPerdido(true);
      return;
    }
    const vida = new VidaActor(datos, estado, semillaDe(id + Math.random()), (p) => gl.tiene(urlP(p)));
    motor.current = { gl, vida };
    let vivoAun = true;
    const pose = vida.c.pose;
    const primeras = [urlP(pose), urlQ(pose, "ojos"), urlQ(pose, "boca")].filter(Boolean);
    void Promise.all(primeras.map((u) => gl.cargar(u))).then(() => {
      if (!vivoAun) return;
      setListo(true);
      // después, el resto de sus poses, de a una y sin apuro
      const resto = (Object.keys(datos.poses) as Pose[]).flatMap((p) => [urlP(p), urlQ(p, "ojos"), urlQ(p, "boca")]).filter((u) => u && !gl.tiene(u));
      const siguiente = () => {
        const u = resto.shift();
        if (!u || !vivoAun) return;
        void gl.cargar(u).then(() => despues(siguiente));
      };
      despues(siguiente);
    });
    return () => {
      vivoAun = false;
      motor.current = null;
      setListo(false);
      gl.destruir();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conGL, perdido, id]);

  // el tamaño del lienzo (en píxeles reales de la pantalla, hasta 2x)
  useLayoutEffect(() => {
    const cv = lienzo.current;
    if (!cv || !lugar) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(lugar.w * dpr);
    cv.height = Math.round(lugar.h * dpr);
  }, [lugar?.w, lugar?.h, listo]); // eslint-disable-line react-hooks/exhaustive-deps

  // cada cuadro
  const corre = conGL && !perdido && listo && enPantalla && pestana;
  const fps = principal || alto >= 150 ? 60 : 30;
  const lugarRef = useRef(lugar);
  lugarRef.current = lugar;
  useEffect(() => {
    if (!corre) return;
    let idr = 0;
    let antes = performance.now();
    const paso = 1000 / fps - 2;
    let signoN = -1;
    const cuadro = (ahora: number) => {
      idr = requestAnimationFrame(cuadro);
      if (ahora - antes < paso) return;
      const m = motor.current;
      const l = lugarRef.current;
      if (m && l) {
        m.vida.avanzar(Math.min(0.1, (ahora - antes) / 1000));
        m.gl.dibujar(m.vida.c, l, urlP, urlQ);
        if (m.vida.c.signoN !== signoN) {
          signoN = m.vida.c.signoN;
          setSigno({ tipo: m.vida.c.signo, n: signoN });
        }
      }
      antes = ahora;
    };
    idr = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(idr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [corre, fps]);

  // lo que le piden: su estado de siempre, un gesto, la fiesta y si habla
  const pedirPose = (e: Estado) => {
    const m = motor.current;
    if (m && datos) void m.gl.cargar(urlP(poseDe(datos, e)));
  };
  useEffect(() => {
    pedirPose(estado);
    motor.current?.vida.fondo(estado);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado, listo]);
  useEffect(() => {
    if (!reaccion) return;
    pedirPose(reaccion.estado);
    motor.current?.vida.poner(reaccion.estado);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reaccion?.n, reaccion?.estado, listo]);
  useEffect(() => {
    if (!celebrar) return;
    pedirPose("celebra");
    motor.current?.vida.poner("celebra");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [celebrar, listo]);
  useEffect(() => {
    motor.current?.vida.hablando(hablando ?? null);
  }, [hablando, listo]);

  // la foto (quieta, o mientras carga): la pose del gesto de ese momento o la del estado, con un salto al reaccionar
  const estadoFoto: Estado = reaccion?.estado ?? estado;
  useEffect(() => {
    if (!datos) return;
    setPoseFoto(poseDe(datos, estadoFoto));
    if (conGL && !perdido) return;
    const g = GUION[estadoFoto];
    if (!g?.dura) return;
    const t = window.setTimeout(() => setPoseFoto(poseDe(datos, estado)), g.dura * 1000);
    if (!sinSignos && !quieto) setSigno((s) => ({ tipo: signoDe(estadoFoto), n: s.n + 1 }));
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datos, estadoFoto, reaccion?.n, celebrar, conGL, perdido]);

  const turno = useRef(0);
  const alTocar = () => {
    const e = AL_TOCAR[turno.current++ % AL_TOCAR.length];
    pedirPose(e);
    if (motor.current) motor.current.vida.poner(e);
    else setPoseFoto(datos ? poseDe(datos, e) : null);
  };
  const alTecla = (ev: TeclaReact<HTMLDivElement>) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      alTocar();
    }
  };

  if (!id || !datos) return <div className={className} style={{ width: llenar ? undefined : w, height: alto }} aria-hidden />;
  const nombre = etiqueta ?? ELENCO[pedido]?.nombre ?? "Personaje";
  const verFoto = !(conGL && !perdido && listo);
  const pf = poseFoto ?? poseDe(datos, estado);
  const dp = datos.poses[pf];
  const k = hChar / datos.alto;
  const tamSigno = hChar * 0.15;
  const sx = espejo ? w / 2 - hChar * 0.34 : w / 2 + hChar * 0.2;
  const sy = pieY - hChar * 0.98;
  return (
    <div
      ref={caja}
      className={`relative select-none ${tocable ? "cursor-pointer" : ""} ${className}`}
      style={{ width: llenar ? undefined : w, height: alto, clipPath: `inset(-${padTop}px -${padX}px 0 -${padX}px)` }}
      role={tocable ? "button" : "img"}
      aria-label={tocable ? `${nombre}. Tócalo y te saluda.` : nombre}
      tabIndex={tocable ? 0 : undefined}
      onKeyDown={tocable ? alTecla : undefined}
      onClick={tocable ? alTocar : undefined}
      data-testid="actor"
      data-actor={id}
      data-estado={estadoFoto}
    >
      {/* (el lienzo está desde el comienzo, aunque todavía no se sepa su ancho: así la GPU se prepara una sola vez) */}
      {conGL && !perdido && (
        <canvas
          ref={lienzo}
          aria-hidden
          className="pointer-events-none absolute"
          style={lugar ? { left: -padX, top: -padTop, width: lugar.w, height: lugar.h, opacity: listo ? 1 : 0 } : { width: 0, height: 0, opacity: 0 }}
        />
      )}
      {verFoto && dp && w > 0 && (
        <img
          key={pf}
          src={urlPose(id, pf, dp)}
          alt=""
          draggable={false}
          decoding="async"
          className="pointer-events-none absolute max-w-none motion-safe:animate-[actor-pop_.35s_cubic-bezier(.34,1.32,.64,1)]"
          style={{
            width: dp.w * k,
            height: dp.h * k,
            left: w / 2 - dp.px * k,
            top: pieY - dp.py * k,
            transform: espejo ? "scaleX(-1)" : undefined,
            transformOrigin: `${dp.px * k}px ${dp.py * k}px`,
          }}
        />
      )}
      {!sinSignos && <Signos tipo={signo.tipo} n={signo.n} x={sx} y={sy} tam={tamSigno} />}
    </div>
  );
}

function signoDe(e: Estado) {
  return GUION[e]?.signo ?? null;
}

/** Después de que el navegador termine lo suyo (para bajar las otras poses sin estorbar). */
function despues(f: () => void) {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(f, { timeout: 1500 });
  else window.setTimeout(f, 120);
}

function useEnPantalla(ref: React.RefObject<HTMLElement | null>) {
  const [si, setSi] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setSi(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return si;
}

function usePestanaVisible() {
  const [si, setSi] = useState(typeof document === "undefined" ? true : !document.hidden);
  useEffect(() => {
    const f = () => setSi(!document.hidden);
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);
  return si;
}

/** Para que los datos de un personaje ya estén a mano (en el elegidor, por ejemplo). */
export type { DatosActor };
