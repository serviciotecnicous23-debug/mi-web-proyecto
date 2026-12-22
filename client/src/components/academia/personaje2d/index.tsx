import {Visor} from "../alumnos/visor";
import {RetratoTaller} from "../alumnos/retrato-taller";
// La ilustración completa identifica al alumno en la academia. El maniquí del probador
// conserva las piezas y los gestos de la colección en un componente independiente.
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as TeclaReact, type PointerEvent as PunteroReact, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { UserRound, ChevronDown } from "lucide-react";
import { marcoDe, type Aspecto } from "@shared/academia-personaje";
import { IlustracionAlumno } from "../alumnos/ilustracion";
import { retratoAlumno } from "@shared/academia-retratos";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import { useTheme } from "@/components/ThemeProvider";
import { ChipPrenda, ENCUADRE_RANURA, MarcoDeFoto, TEXTO_RAREZA, TituloPersonaje, loQueLleva } from "@/components/academia/personaje3d";
import { DIBUJO_MARCO } from "@/components/academia/personaje3d/marcos";
import { claveQuien, esPintado, figuraDe, retratoSVG, retratoURL as urlDibujo, svgTexto, type Quien } from "./dibujo";
import { Vida, marco, type Encuadre, type Figura, type Fondo, type Marco } from "./rig";
import { estadoDeGesto, type Estado } from "./estados";

export { ChipPrenda, ENCUADRE_RANURA, TEXTO_RAREZA, TituloPersonaje, loQueLleva };
export type { Encuadre, Estado, Quien };
export { DEF, ESTADOS, ESTADOS_PEDIDOS, NOMBRE_ESTADO, estadoDeGesto } from "./estados";

/** Las figuras de la academia que no son el alumno (la llama, mientras Luis no la apruebe, solo en el panel). */
export type FiguraAcademia = "llama";

export type PropsPersonaje2D = {
  aspecto?: Aspecto | null;
  /** Una figura de la academia en vez del personaje del alumno. */
  figura?: FiguraAcademia;
  alto: number;
  /** El ancho en píxeles; sin él, el de su encuadre. `llenar` lo deja al ancho de donde está. */
  ancho?: number;
  llenar?: boolean;
  encuadre?: Encuadre;
  /** Movimiento y gestos para el maniquí o la mascota. */
  vivo?: boolean;
  /** Abre la ficha del alumno. En el probador permite tocar el maniquí para que salude. */
  girable?: boolean;
  /** Cada vez que cambia (y no es 0), hace la fiesta de un logro. */
  celebrar?: number;
  /** Cada vez que cambia (y no es 0), da una vuelta para lucir lo nuevo. */
  vuelta?: number;
  /** Para lucir un gesto al elegirlo (cambiar `n` lo repite). */
  gesto?: { id: string; n: number } | null;
  /** El estado de siempre (al que vuelve después de cada gesto). */
  estado?: Estado;
  /** Un gesto de un momento (cambiar `n` lo repite). */
  reaccion?: { estado: Estado; n: number } | null;
  /** El compañero: sin gestos solos (solo hace los que se le piden). */
  acompana?: boolean;
  etiqueta?: string;
  className?: string;
  /** Sin el fondo suave detrás. */
  sinFondo?: boolean;
  /** Lo que se ve si todavía no lo ha creado. */
  vacio?: ReactNode;
};

const RAZON: Record<Encuadre, number> = { cuerpo: 0.66, medio: 0.8, busto: 0.9, cara: 1, torso: 0.9, pecho: 1, piernas: 0.8, pies: 1, cabeza: 1 };
const FONDO = "bg-gradient-to-b from-amber-50 via-orange-50/70 to-stone-200/70 dark:from-stone-800 dark:via-stone-900 dark:to-stone-950";

function urlAlumno(aspecto: Aspecto | null | undefined, encuadre: Encuadre): string | null {
  const r = retratoAlumno(aspecto);
  if (!r) return null;
  const sufijo = encuadre === "cara" || encuadre === "cabeza" ? "-cara" : "";
  return `/personajes/alumno/v3/${r.id}${sufijo}.webp`;
}

export function retratoURL(q: Quien, encuadre: Encuadre, estado?: Estado, fondo?: Fondo): string {
  return q.tipo === "alumno" ? urlAlumno(q.aspecto, encuadre) ?? "" : urlDibujo(q, encuadre, estado, fondo);
}

export function Personaje2D(props: PropsPersonaje2D) {
  if (!props.figura && props.aspecto && (props.vivo||props.girable)) {
    const vista=props.encuadre??"cuerpo";
    return <span className={"relative block overflow-hidden "+(props.className??"")} style={{width:props.llenar?"100%":props.ancho??Math.round(props.alto*RAZON[vista]),height:props.alto}}>
      <Visor aspecto={props.aspecto} vista={vista}/>
    </span>;
  }
  return props.figura ? <ManiquiPrendas {...props} /> : <AlumnoIlustrado {...props} />;
}

function AlumnoIlustrado({
  aspecto, alto, ancho, llenar, encuadre = "cuerpo", girable, etiqueta, className = "", sinFondo, vacio,
}: PropsPersonaje2D) {
  const [abierta, abrir] = useState(false);
  const nombre = etiqueta ?? "Personaje de estudio";
  const tamano = { width: llenar ? "100%" : Math.round(ancho ?? alto * RAZON[encuadre]), height: alto };
  const clases = `relative block overflow-hidden select-none ${sinFondo ? "" : FONDO} ${className}`;
  const vista = encuadre==="cabeza" ? "cara" : encuadre==="medio" || encuadre==="busto" || encuadre==="cara" ? encuadre : "cuerpo";
  const imagen = aspecto ? <RetratoTaller a={aspecto} vista={vista}/> : (vacio ?? <Silueta tam={alto*.8} />);
  if (!girable || !aspecto) {
    return <span className={clases} style={tamano} role="img" aria-label={nombre} data-testid="personaje-2d">{imagen}</span>;
  }
  return (
    <>
      <button
        type="button"
        className={`${clases} cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ac-pri`}
        style={tamano}
        onClick={() => abrir(true)}
        aria-label={`Ver ficha · ${nombre}`}
        aria-haspopup="dialog"
        data-testid="personaje-2d"
      >
        {imagen}
      </button>
      {abierta && <VerPersonaje aspecto={aspecto} nombre={nombre} alCerrar={() => abrir(false)} />}
    </>
  );
}

/** Los gestos que hace al tocarlo, por turno (empieza por el suyo). */
const AL_TOCAR: Estado[] = ["saluda", "feliz", "pulgar", "baila", "celebra"];
/** Los que hace solo de vez en cuando, además del suyo. */
const SOLOS: Estado[] = ["saluda", "asiente", "feliz"];

function quienDe(aspecto: Aspecto | null | undefined, figura?: FiguraAcademia): Quien | null {
  if (figura === "llama") return { tipo: "llama" };
  return aspecto ? { tipo: "alumno", aspecto } : null;
}

function semillaDe(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

type Viva = { fig: Figura; vida: Vida; mapa: Map<string, Element[]>; ultimo: Map<string, string> };

/** Pasa un cuadro a las piezas (solo lo que cambió). */
function aplicar(v: Viva, f: Marco) {
  for (const r in f) {
    const els = v.mapa.get(r);
    if (!els) continue;
    const at = f[r];
    for (const k in at) {
      const val = String(at[k]);
      const kk = `${r}|${k}`;
      if (v.ultimo.get(kk) === val) continue;
      v.ultimo.set(kk, val);
      for (const e of els) e.setAttribute(k, val);
    }
  }
}

/** Probador de las prendas y los gestos desbloqueados. No se utiliza como foto del alumno. */
export function ManiquiPrendas({
  aspecto, figura, alto, ancho, llenar = false, encuadre = "cuerpo", vivo = false, girable = false, celebrar = 0, vuelta = 0, gesto = null, estado, reaccion = null, acompana = false, etiqueta, className = "", sinFondo = false, vacio,
}: PropsPersonaje2D) {
  const quien = quienDe(aspecto, figura);
  const clave = quien ? claveQuien(quien) : "";
  const quieto = !!useReducedMotion();
  const oscuro = useTheme().resolvedTheme === "dark";
  const fondo: Fondo = !sinFondo && oscuro ? "oscuro" : "nada";
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLDivElement>(null);
  const viva = useRef<Viva | null>(null);
  const [medido, setMedido] = useState(0);
  const w = llenar ? medido : Math.round(ancho ?? alto * RAZON[encuadre]);
  const conVivo = (vivo || girable) && !!quien && !quieto;
  const enPantalla = useEnPantalla(caja);
  const pestana = usePestanaVisible();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [armado, setArmado] = useState(0);

  // el ancho real cuando llena su lugar
  useEffect(() => {
    const el = caja.current;
    if (!llenar || !el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const { width } = e.contentRect;
      if (width > 0) setMedido(Math.round(width / 10) * 10);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [llenar]);

  // la foto quieta (sin movimiento): con la cara del estado o del gesto de ese momento
  const estadoQuieto: Estado = reaccion?.estado ?? (gesto ? estadoDeGesto(gesto.id) : (estado ?? "reposo"));
  // (el pintado va dentro de la página: sus imágenes no cargan dentro de una <img>)
  const svgQuieto = useMemo(
    () => (quien && !conVivo && esPintado(quien) ? retratoSVG(quien, encuadre, `q${uid}`, estadoQuieto, fondo) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clave, conVivo, encuadre, estadoQuieto, fondo, uid],
  );
  const foto = useMemo(
    () => (quien && !conVivo && !svgQuieto ? urlDibujo(quien, encuadre, estadoQuieto, fondo) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clave, conVivo, encuadre, estadoQuieto, fondo, svgQuieto],
  );

  // la vista viva: el dibujo entra una vez y después solo cambian los atributos de lo que se mueve
  useLayoutEffect(() => {
    const el = lienzo.current;
    if (!conVivo || !quien || !el) return;
    const fig = figuraDe(quien);
    const vida = new Vida(fig.m, estado ?? "reposo", semillaDe(clave + uid));
    el.innerHTML = svgTexto(fig, vida.c, 0, { prefijo: `p${uid}`, encuadre, fondo });
    const mapa = new Map<string, Element[]>();
    el.querySelectorAll("[data-r]").forEach((n) => {
      const r = n.getAttribute("data-r")!;
      const l = mapa.get(r);
      if (l) l.push(n);
      else mapa.set(r, [n]);
    });
    viva.current = { fig, vida, mapa, ultimo: new Map() };
    setArmado((n) => n + 1);
    return () => {
      viva.current = null;
      el.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conVivo, clave, encuadre, fondo, uid]);

  // cada cuadro (más despacio si es pequeño o acompaña: gasta menos batería)
  const corre = conVivo && enPantalla && pestana && armado > 0;
  const fps = acompana || alto < 150 ? 30 : 60;
  useEffect(() => {
    if (!corre) return;
    let id = 0;
    let antes = performance.now();
    const paso = 1000 / fps - 2;
    const cuadro = (ahora: number) => {
      id = requestAnimationFrame(cuadro);
      if (ahora - antes < paso) return;
      const v = viva.current;
      if (v) {
        v.vida.avanzar(Math.min(0.1, (ahora - antes) / 1000));
        aplicar(v, marco(v.vida.c, v.fig, v.vida.t));
      }
      antes = ahora;
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, [corre, fps]);

  // lo que le piden: su estado de siempre, un gesto, la fiesta y la vuelta
  useEffect(() => {
    viva.current?.vida.fondo(estado ?? "reposo");
  }, [estado, armado]);
  useEffect(() => {
    if (reaccion) viva.current?.vida.poner(reaccion.estado);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reaccion?.n, reaccion?.estado, armado]);
  useEffect(() => {
    if (gesto) viva.current?.vida.poner(estadoDeGesto(gesto.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gesto?.id, gesto?.n, armado]);
  useEffect(() => {
    if (celebrar) viva.current?.vida.poner("celebra");
  }, [celebrar, armado]);
  useEffect(() => {
    if (vuelta) viva.current?.vida.vuelta();
  }, [vuelta, armado]);

  // de vez en cuando hace un gesto solo (el suyo, o saluda o asiente)
  const suyo = aspecto?.gesto ? estadoDeGesto(aspecto.gesto) : "reposo";
  useEffect(() => {
    if (!corre || acompana || estado) return;
    let t = 0;
    let n = 0;
    const otro = () => {
      t = window.setTimeout(() => {
        const v = viva.current?.vida;
        if (v && v.estado === "reposo") v.poner(n++ % 2 === 0 && suyo !== "reposo" ? suyo : SOLOS[Math.floor(Math.random() * SOLOS.length)]);
        otro();
      }, 7000 + Math.random() * 6000);
    };
    otro();
    return () => window.clearTimeout(t);
  }, [corre, acompana, estado, suyo]);

  // tocarlo: lo sigue con la mirada y, al tocarlo, saluda o festeja
  const turno = useRef(0);
  const alMover = (ev: PunteroReact<HTMLDivElement>) => {
    const v = viva.current;
    const r = caja.current?.getBoundingClientRect();
    if (!v || !r) return;
    v.vida.mirar(((ev.clientX - r.left) / r.width) * 2 - 1, ((ev.clientY - r.top) / r.height) * 2 - 1.2);
  };
  const alTocar = () => {
    const v = viva.current;
    if (!v) return;
    const lista = suyo !== "reposo" ? [suyo, ...AL_TOCAR.filter((e) => e !== suyo)] : AL_TOCAR;
    v.vida.poner(lista[turno.current++ % lista.length]);
  };
  const alTecla = (ev: TeclaReact<HTMLDivElement>) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      alTocar();
    } else if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
      ev.preventDefault();
      viva.current?.vida.mirar(ev.key === "ArrowLeft" ? -1 : 1, 0);
    }
  };

  const tocable = girable && conVivo;
  const claseFondo = sinFondo ? "" : FONDO;
  const nombre = etiqueta ?? (figura === "llama" ? "La llama de la academia" : tocable ? "Maniquí. Tócalo y te saluda." : "Maniquí del probador");
  return (
    <div
      ref={caja}
      className={`relative overflow-hidden select-none ${claseFondo} ${tocable ? "cursor-pointer" : ""} ${className}`}
      style={{ width: llenar ? undefined : w, height: alto }}
      role={tocable ? "button" : "img"}
      aria-label={nombre}
      tabIndex={tocable ? 0 : undefined}
      onKeyDown={tocable ? alTecla : undefined}
      onPointerMove={tocable ? alMover : undefined}
      onPointerDown={tocable ? alMover : undefined}
      onClick={tocable ? alTocar : undefined}
      data-testid="personaje-2d"
      data-estado={conVivo ? undefined : estadoQuieto}
    >
      {!quien ? (
        (vacio ?? <Silueta tam={alto * 0.8} />)
      ) : conVivo ? (
        <div ref={lienzo} className="absolute inset-0 [&>svg]:h-full [&>svg]:w-full" aria-hidden />
      ) : svgQuieto ? (
        <motion.div
          key={celebrar && !quieto ? `c${celebrar}` : "r"}
          className="absolute inset-0 [&>svg]:h-full [&>svg]:w-full"
          aria-hidden
          dangerouslySetInnerHTML={{ __html: svgQuieto }}
          initial={celebrar && !quieto ? { y: 0 } : false}
          animate={celebrar && !quieto ? { y: [0, -alto * 0.08, 0, -alto * 0.04, 0] } : undefined}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      ) : (
        foto && (
          <motion.img
            key={celebrar && !quieto ? `c${celebrar}` : "r"}
            src={foto}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full"
            initial={celebrar && !quieto ? { y: 0 } : false}
            animate={celebrar && !quieto ? { y: [0, -alto * 0.08, 0, -alto * 0.04, 0] } : undefined}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        )
      )}
    </div>
  );
}

// ---------------------------------------------------------------- la foto de perfil (redonda)

/**
 * La foto pequeña del personaje (la cara) para las listas, con el marco que lleva alrededor. Mide siempre `tam`: con
 * marco, la foto se achica por dentro y los adornos salen un poco por fuera, así no se mueve nada en las filas.
 */
export function FotoPersonaje({
  aspecto, nombre, tam = 40, className = "", sinMarco = false,
}: { aspecto: Aspecto | null | undefined; nombre?: string; tam?: number; className?: string; /** Sin el marco (donde ya va otro aro). */ sinMarco?: boolean }) {
  const marco = useRef<HTMLSpanElement>(null);
  const [visible, ver] = useState(typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el=marco.current;
    if (!el || visible) return;
    const observador = new IntersectionObserver(([entrada]) => {
      if(entrada.isIntersecting) { ver(true); observador.disconnect(); }
    },{rootMargin:"180px"});
    observador.observe(el);
    return () => observador.disconnect();
  }, [visible]);
  const inicial = (nombre ?? "").trim().charAt(0).toUpperCase();
  const marcoFoto = sinMarco ? null : marcoDe(aspecto);
  const dibujo = marcoFoto ? DIBUJO_MARCO[marcoFoto] : undefined;
  const dentro = dibujo ? Math.round(tam * (1 - (2 * dibujo.grosor) / 100)) : tam;
  // sin personaje, o mientras se dibuja el suyo: la inicial (o la silueta), nunca un círculo vacío
  const sinFoto = (
    <span className="flex h-full w-full items-center justify-center">
      {inicial ? (
        <span className="font-black text-amber-800 dark:text-amber-200" style={{ fontSize: Math.round(dentro * 0.42) }}>
          {inicial}
        </span>
      ) : (
        <UserRound className="text-amber-900/40 dark:text-amber-100/40" style={{ width: dentro * 0.55, height: dentro * 0.55 }} />
      )}
    </span>
  );
  return (
    <span ref={marco} className={`relative inline-flex shrink-0 items-center justify-center ${className}`} style={{ width: tam, height: tam }} aria-hidden data-marco={dibujo ? marcoFoto! : undefined}>
      <span
        className="inline-flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-amber-100 to-orange-200 dark:from-stone-700 dark:to-stone-800"
        style={{ width: dentro, height: dentro }}
      >
        {aspecto && visible ? <RetratoTaller a={aspecto} espera={sinFoto}/> : sinFoto}
      </span>
      {dibujo && <MarcoDeFoto dibujo={dibujo} tam={tam} />}
    </span>
  );
}

/** Dirección de la ilustración o null mientras no esté activa. */
export function useRetrato(a: Aspecto | null, encuadre: Encuadre, ancho: number, alto: number, activo = true, _soloGuardado = false): string | null {
  return ancho > 0 && alto > 0 && activo ? urlAlumno(a, encuadre) : null;
}

/** Recorte del maniquí para mostrar una pieza de la colección cuando se gana. */
export function RetratoPersonaje({ aspecto, encuadre, className = "" }: { aspecto: Aspecto; encuadre: Encuadre; className?: string }) {
  const quien: Quien = { tipo: "alumno", aspecto };
  const clave = claveQuien(quien);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const svg = useMemo(() => (esPintado(quien) ? retratoSVG(quien, encuadre, `t${uid}`) : null), [clave, encuadre, uid]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const url = useMemo(() => (svg ? null : urlDibujo(quien, encuadre)), [clave, encuadre, svg]);
  return svg ? (
    <span className={`block [&>svg]:h-full [&>svg]:w-full ${className}`} aria-hidden dangerouslySetInnerHTML={{ __html: svg }} />
  ) : (
    <img src={url ?? undefined} alt="" className={className} draggable={false} />
  );
}

// ---------------------------------------------------------------- ver el personaje de otro

/** Ficha de la ilustración y sus premios. El botón atrás del teléfono la cierra. */
export function VerPersonaje({
  aspecto, nombre, detalle, pie, propio = false, alCerrar,
}: { aspecto: Aspecto | null | undefined; nombre: string; detalle?: string; pie?: ReactNode; /** Es el del mismo alumno. */ propio?: boolean; alCerrar: () => void }) {
  const quieto = useReducedMotion();
  const cerrarYa = useCerrarConAtras(alCerrar);
  const titulo = useId();
  const botonCerrar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previo = document.activeElement;
    botonCerrar.current?.focus({ preventScroll: true });
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && cerrarYa();
    window.addEventListener("keydown", tecla);
    return () => {
      window.removeEventListener("keydown", tecla);
      if (previo instanceof HTMLElement) previo.focus({ preventScroll: true });
    };
  }, [cerrarYa]);
  const lleva = aspecto ? loQueLleva(aspecto) : [];
  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center bg-black/55 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titulo}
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
          <Personaje2D aspecto={aspecto} alto={330} llenar />
          <button
            ref={botonCerrar}
            type="button"
            onClick={() => cerrarYa()}
            className="absolute right-3 top-3 h-11 w-11 rounded-full bg-background/85 backdrop-blur flex items-center justify-center shadow"
            aria-label="Cerrar"
            data-testid="ver-personaje-cerrar"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <p id={titulo} className="font-display text-xl font-bold leading-tight">{nombre}</p>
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
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">Premios seleccionados</p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {lleva.map((p) => (
                  <ChipPrenda key={p.id} p={p} />
                ))}
              </ul>
            </>
          ) : null}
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

function Silueta({ tam }: { tam: number }) {
  return (
    <span className="absolute inset-0 flex items-end justify-center" aria-hidden>
      <UserRound className="text-amber-900/15 dark:text-amber-100/10" style={{ width: tam, height: tam }} strokeWidth={1.4} />
    </span>
  );
}
