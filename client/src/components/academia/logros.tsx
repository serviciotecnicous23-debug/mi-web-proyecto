// Las piezas de los logros (shared/academia-logros.ts): la medalla con el color de su rango, la tarjeta con su avance
// y la celebración cuando se gana algo (el personaje 3D salta y se ve la prenda nueva para ponérsela).
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BadgeCheck, BookOpen, Brain, CalendarCheck, ChevronDown, CircleCheck, Compass, Crown, Flag, Flame, Footprints, Gem, GraduationCap, Heart, Hourglass,
  Lock, Medal, MessageSquareText, Mountain, ShieldCheck, Sparkles, Sprout, Star, Target, Timer, Trophy, Zap, type LucideIcon,
} from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { pedir, type ErrorAcademia } from "@/components/academia/api";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import { ENCUADRE_RANURA, FotoPersonaje, Personaje2D, TituloPersonaje, useRetrato } from "@/components/academia/personaje2d";
import { sonarLlega, sonarPuesta } from "@/components/practicas/sonido";
import { NIVELES_FUEGO } from "@shared/practicas";
import {
  RANGOS_LOGRO, especialLogro, familiaLogro, loQueViene, mostrarValor, nombreLogro, siguienteDe, type Abiertos, type EstadoFamilia, type LogroNuevo,
  type RespuestaLogros, type VitrinaLogro,
} from "@shared/academia-logros";
import {
  RAREZAS, aspectoInicial, caminoDe3D, conPrendas, conjuntoDelPremio, esDeFoto, loQueAbre3D, nombrePrenda, prenda3D, prendaPuesta, principalDe, type Aspecto, type Base, type Conjunto3D, type Prenda3D,
  type TramoCamino,
} from "@shared/academia-personaje";

export const ICONOS_LOGRO: Record<string, LucideIcon> = {
  Flame, CalendarCheck, Hourglass, Target, BadgeCheck, Star, Compass, MessageSquareText, Crown, Brain, Flag, Mountain, BookOpen, GraduationCap, Medal,
  Footprints, Sprout, CircleCheck, Heart, ShieldCheck, Gem, Timer, Zap,
};

// ---------------------------------------------------------------- lo que se pide al servidor

export function useLogros(activo = true) {
  return useQuery<RespuestaLogros, ErrorAcademia>({
    queryKey: ["academia", "logros"],
    queryFn: () => pedir("GET", "/api/academia/logros"),
    enabled: activo,
    staleTime: 15_000,
  });
}

export function useLogrosNuevos(activo = true) {
  return useQuery<{ nuevos: LogroNuevo[]; iniciales: number; aspecto?: Aspecto | null }, ErrorAcademia>({
    queryKey: ["academia", "logros", "nuevos"],
    queryFn: () => pedir("GET", "/api/academia/logros/nuevos"),
    enabled: activo,
    staleTime: 60_000,
  });
}

export async function marcarLogrosVistos() {
  await pedir("POST", "/api/academia/logros/vistos", {}).catch(() => null);
  queryClient.setQueryData(["academia", "logros", "nuevos"], (v: any) => (v ? { ...v, nuevos: [], iniciales: 0 } : v));
}

/** Guarda la vitrina (los 3 logros que se muestran junto al personaje). */
export async function guardarVitrina(vitrina: string[]) {
  const r = await pedir<{ vitrina: VitrinaLogro[] }>("POST", "/api/academia/personaje", { vitrina });
  queryClient.setQueryData(["academia", "logros"], (v: RespuestaLogros | undefined) => (v ? { ...v, vitrina: r.vitrina } : v));
  return r;
}

/**
 * Guarda el personaje 3D (9-dic). Con `auto` se viste solo con lo mejor que gana; elegir una prenda a mano lo apaga.
 * El servidor revisa que todo esté abierto y devuelve cómo se ve.
 */
export async function guardarAspecto(cambio: { aspecto?: Aspecto; auto?: boolean }) {
  const r = await pedir<{ aspecto: Aspecto; auto: boolean }>("POST", "/api/academia/aspecto", cambio);
  queryClient.setQueryData(["academia", "logros"], (v: RespuestaLogros | undefined) => (v ? { ...v, aspecto: r.aspecto, aspectoAuto: r.auto } : v));
  queryClient.setQueryData(["academia", "logros", "nuevos"], (v: any) => (v ? { ...v, aspecto: r.aspecto } : v));
  return r;
}

/** Lo que el alumno tiene abierto (para el vestidor). */
export function abiertosDe(r: RespuestaLogros): Abiertos {
  return {
    rangos: Object.fromEntries(r.familias.map((f) => [f.id, f.rango])),
    especiales: r.especiales.filter((e) => e.at).map((e) => e.id),
    fuego: r.fuego.n,
  };
}

/** El camino del vestidor con lo que dijo el servidor: lo próximo que se abre y cuánto falta (shared/academia-personaje.ts). */
export function caminoDe(r: RespuestaLogros, cuantos = 5): TramoCamino[] {
  const valores = Object.fromEntries(r.familias.map((f) => [f.id, f.valor]));
  return caminoDe3D(valores, { puntos: r.fuego.puntos, desde: NIVELES_FUEGO.map((n) => n.desde) }, abiertosDe(r), cuantos);
}

// ---------------------------------------------------------------- la medalla

const COLOR_RANGO = [
  "from-stone-200 to-stone-400 text-stone-500 dark:from-stone-700 dark:to-stone-800 dark:text-stone-400",
  "from-[#f3c793] via-[#c27a3c] to-[#7b4519] text-[#3a1d08] shadow-[#9a5a26]/40",
  "from-slate-100 via-slate-300 to-slate-500 text-slate-800 shadow-slate-400/40",
  "from-yellow-200 via-amber-400 to-amber-600 text-amber-950 shadow-amber-500/50",
  "from-sky-300 via-blue-500 to-indigo-700 text-white shadow-blue-500/40",
  "from-amber-300 via-orange-500 to-red-600 text-white shadow-orange-500/60",
];
const COLOR_ESPECIAL = "from-teal-200 via-teal-400 to-emerald-700 text-emerald-950 shadow-teal-500/40";
/** La etiqueta del rango con su color (bronce, plata, oro, zafiro y fuego). */
export const PILDORA_RANGO = [
  "bg-muted text-muted-foreground",
  "bg-[#c27a3c]/15 text-[#7b4519] dark:text-[#f3c793]",
  "bg-slate-400/20 text-slate-700 dark:text-slate-200",
  "bg-amber-400/25 text-amber-800 dark:text-amber-200",
  "bg-blue-500/15 text-blue-800 dark:text-blue-200",
  "bg-orange-500/20 text-red-700 dark:text-orange-200",
];

/** El nombre de un logro nuevo para mostrarlo (el nivel de fuego también abre piezas). */
export function nombreDeNuevo(n: { id: string; rango: number }): string {
  if (n.id === "fuego") return `Nivel de fuego: ${NIVELES_FUEGO[n.rango - 1]?.nombre ?? n.rango}`;
  return nombreLogro(n.id, n.rango);
}

function detalleDeNuevo(n: { id: string; rango: number }): string {
  if (n.id === "fuego") return `Llegaste al nivel de fuego ${NIVELES_FUEGO[n.rango - 1]?.nombre ?? n.rango} con los aciertos de tus prácticas.`;
  if (n.id.startsWith("esp:")) return especialLogro(n.id.slice(4))?.detalle ?? "";
  const f = familiaLogro(n.id);
  return f ? f.meta(f.metas[n.rango - 1]) : "";
}

export function MedallaLogro({ id, rango, tam = 56, apagada = false }: { id: string; rango: number; tam?: number; apagada?: boolean }) {
  const esp = id.startsWith("esp:");
  const fuego = id === "fuego";
  const icono = esp ? especialLogro(id.slice(4))?.icono : fuego ? "Flame" : familiaLogro(id)?.icono;
  const Icono = ICONOS_LOGRO[icono ?? ""] ?? Trophy;
  const color = apagada ? COLOR_RANGO[0] : esp ? COLOR_ESPECIAL : fuego ? COLOR_RANGO[5] : COLOR_RANGO[Math.max(0, Math.min(5, rango))];
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br shadow-md ${color} ${!apagada && rango >= 5 && !esp ? "ring-2 ring-amber-300/70" : ""}`}
      style={{ width: tam, height: tam }}
      aria-hidden
    >
      <span className="absolute inset-[4px] rounded-full border-2 border-white/45" />
      <Icono style={{ width: tam * 0.44, height: tam * 0.44 }} strokeWidth={2.2} />
      {apagada && <Lock className="absolute -bottom-0.5 -right-0.5 rounded-full bg-background p-0.5 text-muted-foreground" style={{ width: tam * 0.34, height: tam * 0.34 }} />}
    </span>
  );
}

/** Los cinco puntos del rango debajo del nombre. */
export function PuntosRango({ rango }: { rango: number }) {
  return (
    <span className="inline-flex gap-1" aria-label={`Rango ${rango} de 5`}>
      {[1, 2, 3, 4, 5].map((k) => (
        <span key={k} className={`h-1.5 w-1.5 rounded-full ${k <= rango ? "bg-amber-500" : "bg-muted-foreground/25"}`} />
      ))}
    </span>
  );
}

export function Barra({ pct, className = "" }: { pct: number; className?: string }) {
  return (
    <span className={`block h-2 rounded-full bg-muted overflow-hidden ${className}`}>
      <span className="block h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500" style={{ width: `${Math.round(Math.max(0, Math.min(1, pct)) * 100)}%` }} />
    </span>
  );
}

const fechaCorta = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });

// ---------------------------------------------------------------- la tarjeta de un logro

export function TarjetaFamilia({ e, abierta, alTocar, base }: { e: EstadoFamilia; abierta: boolean; alTocar: () => void; /** Hombre o mujer (para los títulos). */ base?: Base }) {
  const f = familiaLogro(e.id);
  if (!f) return null;
  const s = siguienteDe(f, e.rango, e.valor);
  return (
    <div className={`rounded-2xl border bg-card ${abierta ? "border-amber-400 sm:col-span-2" : "border-border"}`} data-testid={`logro-${e.id}`}>
      <button type="button" onClick={alTocar} className="w-full text-left p-3 flex items-center gap-3" aria-expanded={abierta}>
        <MedallaLogro id={e.id} rango={e.rango} tam={52} apagada={e.rango === 0} />
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-2">
            <span className="font-bold text-[15px] leading-tight">{f.nombre}</span>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${PILDORA_RANGO[Math.max(0, Math.min(5, e.rango))]}`}>
              {e.rango > 0 ? RANGOS_LOGRO[e.rango - 1] : "Por empezar"}
            </span>
          </span>
          {s ? (
            <>
              <span className="block mt-0.5 text-[12px] leading-snug text-muted-foreground">
                {RANGOS_LOGRO[e.rango]}: {f.meta(s.meta)}
              </span>
              <span className="mt-1.5 flex items-center gap-2">
                <Barra pct={s.pct} className="flex-1" />
                <span className="shrink-0 text-[11px] font-semibold tabular-nums text-muted-foreground">
                  {`${mostrarValor(f, e.valor)}/${mostrarValor(f, s.meta)}`}
                </span>
              </span>
            </>
          ) : (
            <span className="block mt-1 text-[12px] font-bold text-amber-700 dark:text-amber-300">¡Rango Fuego! Lo completaste.</span>
          )}
          <span className="mt-1.5 flex items-center justify-between gap-2">
            <PuntosRango rango={e.rango} />
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${abierta ? "rotate-180" : ""}`} aria-hidden />
          </span>
        </span>
      </button>
      {abierta && (
        <ol className="border-t border-border px-3 pb-3 pt-2 grid gap-2" data-testid={`rangos-${e.id}`}>
          {f.metas.map((meta, k) => {
            const ganado = e.ganados.find((g) => g.rango === k + 1);
            const piezas = loQueAbre3D(e.id, k + 1);
            return (
              <li key={k} className="flex items-start gap-2.5">
                <MedallaLogro id={e.id} rango={k + 1} tam={30} apagada={!ganado} />
                <span className="min-w-0 flex-1 text-[13px] leading-snug">
                  <span className="font-semibold">{RANGOS_LOGRO[k]}</span> · {f.meta(meta)}
                  <span className="block text-[11px] text-muted-foreground">
                    {ganado ? `Ganado el ${fechaCorta(ganado.at)}` : `Llevas ${mostrarValor(f, Math.min(e.valor, meta))} de ${mostrarValor(f, meta)}`}
                  </span>
                  {piezas.length > 0 && (
                    <span className="mt-1 flex flex-wrap gap-1">
                      {piezas.map((p) => (
                        <span key={p} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${ganado ? "bg-amber-500/15 text-amber-800 dark:text-amber-200" : "bg-muted text-muted-foreground"}`}>
                          {`Para tu personaje: ${nombrePrenda(p, base)}`}
                        </span>
                      ))}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- la celebración

/** Lo que abre un logro nuevo para el personaje 3D (lo manda el servidor; si no, se calcula igual). */
export const prendasDe = (n: LogroNuevo): string[] => n.prendas ?? loQueAbre3D(n.id, n.rango);

type AlIr = (href: string) => void;

/** La prenda que llega al revelarla: su miniatura con los rayos y el nombre de su rareza, que cae, brilla y se va hacia el personaje. */
function PrendaQueLlega({ p, aspecto }: { p: Prenda3D; aspecto: Aspecto }) {
  const rareza = RAREZAS[p.rareza - 1];
  const color = rareza?.color ?? "#c9971c";
  const foto = useRetrato(aspecto, ENCUADRE_RANURA[p.ranura], 96, 96);
  // los rayos: más fuertes cuanto más rara (la común no los tiene)
  const rayo = p.rareza >= 4 ? "cc" : p.rareza === 3 ? "a6" : "70";
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
      initial={{ opacity: 0, y: -70, scale: 0.6, rotate: -10 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      exit={{ opacity: 0, y: 36, scale: 0.3, transition: { duration: 0.3 } }}
      transition={{ type: "spring", stiffness: 210, damping: 15, delay: 0.25 }}
      aria-hidden
      data-testid="revelado-prenda"
    >
      {p.rareza >= 2 && (
        <motion.span
          className="absolute h-48 w-48 rounded-full"
          style={{
            background: `repeating-conic-gradient(from 0deg, ${color}00 0deg 9deg, ${color}${rayo} 15deg, ${color}00 21deg 30deg)`,
            WebkitMaskImage: "radial-gradient(circle, #000 30%, transparent 70%)",
            maskImage: "radial-gradient(circle, #000 30%, transparent 70%)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 9, ease: "linear", repeat: Infinity }}
        />
      )}
      <span className="relative rounded-2xl border-2 bg-card p-1" style={{ borderColor: color, boxShadow: `0 0 26px ${color}aa` }}>
        <span
          className={`flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl ${p.rareza >= 4 ? "brillo-legendario" : ""}`}
          style={{ background: `radial-gradient(circle at 50% 38%, ${color}66, ${color}24 58%, ${color}10)` }}
        >
          {foto ? <img src={foto} alt="" className="h-full w-full object-cover" draggable={false} /> : <Sparkles className="h-8 w-8" style={{ color }} />}
        </span>
      </span>
      {rareza && (
        <span className="relative mt-1.5 inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-black uppercase leading-none tracking-wide text-foreground shadow-sm">
          <span className="h-2 w-2 rounded-full" style={{ background: color }} />
          {rareza.nombre}
        </span>
      )}
    </motion.div>
  );
}

/** El destello del color de la rareza cuando el personaje se pone lo nuevo. */
function Destello({ color }: { color: string }) {
  return (
    <motion.span
      className="pointer-events-none absolute inset-0 rounded-full"
      style={{ background: `radial-gradient(circle, #ffffff 0%, ${color} 35%, transparent 70%)` }}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: [0, 0.9, 0], scale: [0.5, 1.2, 1.45] }}
      transition={{ duration: 0.8, times: [0, 0.3, 1] }}
      aria-hidden
    />
  );
}

/**
 * La fiesta de lo nuevo: la medalla entra girando, el personaje 3D salta con lo nuevo puesto y un botón lo deja así. Si
 * todavía no creó su personaje, lo invita a crearlo. Si hay varios, se pasa de uno en uno. El botón atrás del teléfono
 * la cierra.
 */
export function CelebracionLogros({ nuevos, aspecto, alCerrar, alIr }: { nuevos: LogroNuevo[]; aspecto: Aspecto | null; alCerrar: () => void; /** Para ir a otra página desde la práctica. */ alIr?: AlIr }) {
  const quieto = useReducedMotion();
  const cerrarYa = useCerrarConAtras(alCerrar);
  const [k, setK] = useState(0);
  const [actual, setActual] = useState<Aspecto | null>(aspecto);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && cerrarYa();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [cerrarYa]);
  // el revelado: la prenda (la más rara, si son varias) llega con el color de su rareza y, al rato, el personaje se la
  // pone con un destello, da una vuelta y salta; si el logro abre un gesto, lo hace. Con «reducir movimiento», nada de eso.
  // (v7) el marco y el título no se ven en el cuerpo: no se revelan sobre el personaje, se muestran junto a su foto
  const vistas = nuevos[k] ? prendasDe(nuevos[k]).map(prenda3D).filter((p): p is Prenda3D => !!p && !esDeFoto(p)) : [];
  const mejor = vistas.length ? vistas.reduce((a, b) => (b.rareza > a.rareza ? b : a)) : null;
  const revela = !!actual && !!mejor && !quieto;
  const [puestaEn, setPuestaEn] = useState(-1);
  const [vuelta, setVuelta] = useState(0);
  const fase = revela && puestaEn !== k ? "llega" : "puesta";
  useEffect(() => {
    if (!revela || !mejor) return;
    sonarLlega();
    const reloj = window.setTimeout(() => {
      setPuestaEn(k);
      setVuelta((v) => v + 1);
      sonarPuesta(mejor.rareza);
    }, 2000);
    return () => window.clearTimeout(reloj);
    // (solo al llegar a cada logro: ponérselo con el botón no lo repite)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, revela]);
  const n = nuevos[k];
  if (!n) return null;
  const prendas = prendasDe(n);
  // (si solo abre un gesto, lo hace en vez de saltar; con «reducir movimiento», tampoco)
  const gestoNuevo = vistas.length || quieto ? null : (prendas.find((id) => id.startsWith("gesto:"))?.slice(6) ?? null);
  const nombres = prendas.map((id) => nombrePrenda(id, actual?.base)).filter(Boolean);
  // (v6) el premio de un conjunto que este logro dejó completo
  const completos = prendas.map(conjuntoDelPremio).filter((c): c is Conjunto3D => !!c);
  const yaLasTiene = !!actual && prendas.length > 0 && prendas.every((id) => prendaPuesta(actual, id));
  const conLoNuevo = actual ? conPrendas(actual, prendas) : null;
  // (v7) si abre un marco o un título: cómo lo verán los demás en las clasificaciones
  const deFoto = prendas.some((id) => {
    const p = prenda3D(id);
    return !!p && esDeFoto(p);
  });
  const ultimo = k >= nuevos.length - 1;
  const ir = (href: string) =>
    cerrarYa(() => {
      alCerrar();
      if (alIr) alIr(href);
      else irDesdeCapa(href);
    });
  const ponerlas = async () => {
    if (!conLoNuevo) return;
    setGuardando(true);
    setError(false);
    try {
      const r = await guardarAspecto({ aspecto: conLoNuevo, auto: false });
      setActual(r.aspecto);
    } catch {
      setError(true);
    } finally {
      setGuardando(false);
    }
  };
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/55 p-3" role="dialog" aria-modal="true" aria-label="Logro nuevo" data-testid="celebracion-logros">
      <motion.div
        key={k}
        initial={quieto ? false : { opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="w-full max-w-sm max-h-[94dvh] overflow-y-auto rounded-3xl bg-card text-card-foreground shadow-2xl"
      >
        <div className="relative bg-gradient-to-b from-amber-100 to-orange-50 dark:from-amber-950/60 dark:to-stone-900 pt-4 flex flex-col items-center">
          <p className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
            {nuevos.length > 1 ? `Logro nuevo · ${k + 1} de ${nuevos.length}` : "¡Logro nuevo!"}
          </p>
          <div className="mt-1 flex items-end gap-1">
            <motion.span
              className="mb-6"
              initial={quieto ? false : { rotateY: 180, scale: 0.4 }}
              animate={{ rotateY: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.15 }}
            >
              <MedallaLogro id={n.id} rango={n.rango} tam={84} />
            </motion.span>
            {actual && (
              <div className="relative">
                <motion.div initial={false} animate={fase === "llega" ? { opacity: 0, scale: 0.9 } : { opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
                  <Personaje2D
                    aspecto={conLoNuevo}
                    alto={176}
                    vivo
                    celebrar={fase === "puesta" && !gestoNuevo ? k + 1 : 0}
                    vuelta={revela && fase === "puesta" ? vuelta : 0}
                    gesto={gestoNuevo ? { id: gestoNuevo, n: k + 1 } : null}
                    sinFondo
                    etiqueta={prendas.length ? "Tu personaje con lo nuevo puesto" : "Tu personaje"}
                  />
                </motion.div>
                <AnimatePresence>{fase === "llega" && mejor && conLoNuevo && <PrendaQueLlega key={`llega-${k}`} p={mejor} aspecto={conLoNuevo} />}</AnimatePresence>
                {revela && fase === "puesta" && mejor && <Destello key={`destello-${k}`} color={RAREZAS[mejor.rareza - 1]?.color ?? "#c9971c"} />}
              </div>
            )}
          </div>
        </div>
        <div className="p-4 text-center">
          <p className="font-display text-xl font-bold leading-tight" data-testid="celebracion-nombre">{nombreDeNuevo(n)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{detalleDeNuevo(n)}</p>
          {nombres.length > 0 && (
            <div className="mt-3 rounded-2xl border border-amber-400/60 bg-amber-50/70 dark:bg-amber-950/25 p-3">
              {completos.map((c) => (
                <p key={c.id} className="mb-1.5 flex items-center justify-center gap-1.5 text-sm font-extrabold text-amber-800 dark:text-amber-200" data-testid="celebracion-conjunto">
                  <Trophy className="w-4 h-4 shrink-0" aria-hidden />
                  <span>{`¡Conjunto completo: ${c.nombre}!`}</span>
                </p>
              ))}
              <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">Para tu personaje</p>
              <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-bold">
                {prendas.map((id) => {
                  const nombre = nombrePrenda(id, actual?.base);
                  const p = prenda3D(id);
                  const r = p ? RAREZAS[p.rareza - 1] : null;
                  return nombre ? (
                    <span key={id} className="inline-flex items-center gap-1.5">
                      {r && <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: r.color }} title={r.nombre} aria-hidden />}
                      {nombre}
                    </span>
                  ) : null;
                })}
              </p>
              {deFoto && conLoNuevo && (
                <span className="mx-auto mt-2 flex w-fit max-w-full items-center gap-2.5 rounded-2xl bg-background/85 px-3 py-2 text-left shadow-sm" data-testid="celebracion-foto">
                  <FotoPersonaje aspecto={conLoNuevo} tam={52} />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Así te verán en las clasificaciones</span>
                    <TituloPersonaje aspecto={conLoNuevo} className="text-[13px]" />
                  </span>
                </span>
              )}
              {!actual ? (
                <>
                  <p className="mt-1 text-sm text-muted-foreground">Crea tu personaje para ponértelo.</p>
                  <button type="button" onClick={() => ir("/academia/personaje")} className="mt-2 h-10 px-4 rounded-xl bg-amber-500 text-white font-bold" data-testid="celebracion-crear">
                    Crear mi personaje
                  </button>
                </>
              ) : yaLasTiene ? (
                <p className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-1">
                  <CircleCheck className="w-4 h-4" /> ¡Tu personaje ya lo tiene puesto!
                </p>
              ) : (
                <>
                  <button type="button" onClick={ponerlas} disabled={guardando} className="mt-2 h-10 px-4 rounded-xl bg-amber-500 text-white font-bold disabled:opacity-60" data-testid="celebracion-poner">
                    {guardando ? "Poniéndolo…" : "Ponérmelo ahora"}
                  </button>
                  {error && <p className="mt-1 text-xs text-red-600">No se pudo guardar. Inténtalo otra vez en «Mi personaje».</p>}
                </>
              )}
            </div>
          )}
          <div className="mt-4 flex gap-2">
            {ultimo ? (
              <>
                <button type="button" onClick={() => ir("/academia/logros")} className="flex-1 h-11 inline-flex items-center justify-center rounded-2xl border-2 border-amber-500 font-bold text-amber-700 dark:text-amber-300">
                  Ver mis logros
                </button>
                <button type="button" onClick={() => cerrarYa()} className="flex-1 h-11 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold" data-testid="celebracion-seguir">
                  Seguir
                </button>
              </>
            ) : (
              <button type="button" onClick={() => { setK(k + 1); setError(false); }} className="flex-1 h-11 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold" data-testid="celebracion-siguiente">
                Siguiente
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

/** La celebración que se abre sola cuando llegan logros nuevos (y los marca vistos al cerrar). */
export function CelebrarSiHay({ nuevos, aspecto, retraso = 600 }: { nuevos: LogroNuevo[] | undefined; aspecto: Aspecto | null | undefined; retraso?: number }) {
  const [abierta, setAbierta] = useState(false);
  const hay = !!nuevos?.length;
  useEffect(() => {
    if (!hay) return;
    const t = setTimeout(() => setAbierta(true), retraso);
    return () => clearTimeout(t);
  }, [hay, retraso]);
  return (
    <AnimatePresence>
      {abierta && hay && (
        <CelebracionLogros
          nuevos={nuevos!}
          aspecto={aspecto ?? null}
          alCerrar={() => {
            setAbierta(false);
            void marcarLogrosVistos();
            void queryClient.invalidateQueries({ queryKey: ["academia", "logros"] });
          }}
        />
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------- invitar a crear el personaje (los que ya estudiaban)

const CLAVE_INVITACION = "academia:invitacion-personaje-3d";

/** Una sola vez en cada aparato: «Crea tu personaje de estudio», con hombre o mujer para empezar. */
function InvitarPersonaje() {
  const [abierta, setAbierta] = useState(false);
  useEffect(() => {
    let ya = true;
    try {
      ya = !!localStorage.getItem(CLAVE_INVITACION);
    } catch {
      /* sin memoria en el aparato: no se insiste */
    }
    if (ya) return;
    const t = setTimeout(() => setAbierta(true), 900);
    return () => clearTimeout(t);
  }, []);
  const cerrar = () => {
    try {
      localStorage.setItem(CLAVE_INVITACION, new Date().toISOString());
    } catch {
      /* igual se cierra */
    }
    setAbierta(false);
  };
  return <AnimatePresence>{abierta && <HojaInvitacion alCerrar={cerrar} />}</AnimatePresence>;
}

function HojaInvitacion({ alCerrar }: { alCerrar: () => void }) {
  const quieto = useReducedMotion();
  const cerrarYa = useCerrarConAtras(alCerrar);
  const ir = (href: string) =>
    cerrarYa(() => {
      alCerrar();
      irDesdeCapa(href);
    });
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/55 sm:p-4" role="dialog" aria-modal="true" aria-label="Crea tu personaje de estudio" onClick={() => cerrarYa()} data-testid="invitacion-personaje">
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={quieto ? false : { y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 28 }}
        className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-card text-card-foreground shadow-2xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <p className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-300 text-center">Nuevo en la academia</p>
        <p className="mt-1 font-display text-2xl font-bold text-center leading-tight">Crea tu personaje de estudio</p>
        <p className="mt-1 text-sm text-muted-foreground text-center">Elige si eres hombre o mujer y hazlo a tu manera. Saluda, celebra contigo y te acompaña en las prácticas. La ropa, los botones y las medallas se ganan estudiando.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(["h", "m"] as const).map((b) => (
            <button key={b} type="button" onClick={() => ir(`/academia/personaje?base=${b}`)} className="rounded-2xl border-2 border-border hover:border-amber-500 overflow-hidden text-center" data-testid={`invitacion-${b}`}>
              <Personaje2D aspecto={aspectoInicial(b)} alto={170} llenar className="w-full" etiqueta={b === "h" ? "Personaje de hombre" : "Personaje de mujer"} />
              <span className="block py-2 font-bold">{b === "h" ? "Hombre" : "Mujer"}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => cerrarYa()} className="mt-3 w-full h-11 rounded-2xl border-2 border-border font-bold" data-testid="invitacion-despues">
          Ahora no
        </button>
      </motion.div>
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------- la tarjeta de «Mis logros»

/** La tarjeta de «Mis logros» para el salón, «Practicar» y la portada: el personaje, cuántos logros tiene y lo próximo. */
export function TarjetaMisLogros({ activo = true, className = "" }: { activo?: boolean; className?: string }) {
  const q = useLogros(activo);
  const r = q.data;
  const clase = `flex items-center gap-3 rounded-3xl border border-amber-300/60 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-stone-900 dark:to-amber-950/30 p-2.5 hover:border-amber-500 transition ${className}`;
  if (!activo) return null;
  if (!r) {
    // (mientras llega, el lugar guardado para que nada salte; si no llega, igual lleva a sus logros)
    if (!q.isError) return <div className={`h-[136px] rounded-3xl border border-amber-300/40 bg-amber-50/50 dark:bg-stone-900/50 animate-pulse ${className}`} aria-hidden />;
    return (
      <Link href="/academia/logros" className={clase} data-testid="tarjeta-mis-logros">
        <span className="min-w-0 flex-1 p-2">
          <span className="block font-display text-lg font-bold leading-tight">Mis logros</span>
          <span className="block mt-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">Ver logros y vestir a mi personaje</span>
        </span>
      </Link>
    );
  }
  const sig = loQueViene(r.familias, 1)[0];
  const f = sig ? familiaLogro(sig.id) : null;
  const hayNuevo = r.nuevos.length > 0 || r.iniciales > 0;
  const sinCrear = !r.aspecto;
  // (lo próximo es lo que se gana para el personaje; si ya lo tiene todo, el próximo logro)
  const tramo = sinCrear ? undefined : caminoDe(r, 1)[0];
  return (
    <>
      <CelebrarSiHay nuevos={r.nuevos} aspecto={r.aspecto} />
      {sinCrear && !r.nuevos.length && <InvitarPersonaje />}
      <Link href={sinCrear ? "/academia/personaje" : "/academia/logros"} className={clase} data-testid="tarjeta-mis-logros">
        <span className="rounded-2xl overflow-hidden shrink-0 flex">
          {sinCrear ? (
            <>
              <Personaje2D aspecto={aspectoInicial("h")} alto={112} ancho={52} etiqueta="Personaje de hombre" />
              <Personaje2D aspecto={aspectoInicial("m")} alto={112} ancho={52} etiqueta="Personaje de mujer" />
            </>
          ) : (
            <Personaje2D aspecto={r.aspecto} alto={112} vivo etiqueta="Tu personaje de estudio" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="font-display text-lg font-bold leading-tight">Mis logros</span>
            {hayNuevo && <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white" data-testid="logros-nuevo">Nuevo</span>}
          </span>
          <span className="block text-sm text-muted-foreground">
            <span>{r.total === 1 ? "1 logro ganado" : `${r.total} logros ganados`}</span> · <span>{r.fuego.nombre}</span>
          </span>
          {sinCrear ? (
            <span className="block mt-1.5 text-xs font-bold text-amber-700 dark:text-amber-300" data-testid="tarjeta-crear-personaje">Nuevo: crea tu personaje</span>
          ) : (
            <>
              {tramo ? (
                <>
                  <span className="block mt-1.5 text-xs font-semibold" data-testid="tarjeta-lo-proximo">{`Lo próximo: ${nombrePrenda(principalDe(tramo), r.aspecto?.base)}`}</span>
                  <Barra pct={tramo.pct} className="mt-1" />
                </>
              ) : (
                sig &&
                f && (
                  <>
                    <span className="block mt-1.5 text-xs font-semibold">{`Lo próximo: ${nombreLogro(f.id, sig.rango)}`}</span>
                    <Barra pct={sig.pct} className="mt-1" />
                  </>
                )
              )}
              <span className="block mt-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">Ver logros y vestir a mi personaje</span>
            </>
          )}
        </span>
      </Link>
    </>
  );
}

// ---------------------------------------------------------------- en el resultado de una práctica

/** En el resultado de una práctica: lo nuevo dentro de la página, con un botón para celebrarlo (no tapa nada). */
export function AvisoLogrosNuevos({ nuevos, aspecto, alIr }: { nuevos: LogroNuevo[]; /** Como quedó al terminar. */ aspecto?: Aspecto | null; /** Para ir a otra página desde la práctica. */ alIr?: AlIr }) {
  const quieto = useReducedMotion();
  const q = useLogros(nuevos.length > 0);
  const [abierta, setAbierta] = useState(false);
  const [vistos, setVistos] = useState(false);
  if (!nuevos.length) return null;
  const abiertas = nuevos.flatMap(prendasDe).filter((id) => !id.startsWith("gesto:"));
  const piezas = abiertas.length;
  // (si se viste solo, ya las lleva puestas: se dice así, para que se note que el personaje cambió)
  const a = aspecto !== undefined ? aspecto : (q.data?.aspecto ?? null);
  const puestas = a ? abiertas.filter((id) => prendaPuesta(a, id)).length : 0;
  return (
    <>
      <motion.div
        initial={quieto ? false : { opacity: 0, y: 14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 20, delay: 1.2 }}
        className="mt-4 rounded-3xl border border-amber-400/70 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-stone-900 p-4"
        data-testid="logros-nuevos"
      >
        <p className="font-display text-lg font-bold text-center">{nuevos.length === 1 ? "¡Ganaste un logro nuevo!" : `¡Ganaste ${nuevos.length} logros nuevos!`}</p>
        <ul className="mt-2 grid gap-2">
          {nuevos.slice(0, 3).map((n, k) => (
            <motion.li
              key={`${n.id}#${n.rango}`}
              initial={quieto ? false : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 15, delay: 1.4 + k * 0.18 }}
              className="flex items-center gap-2.5"
            >
              <MedallaLogro id={n.id} rango={n.rango} tam={38} />
              <span className="font-bold text-[15px] leading-tight">{nombreDeNuevo(n)}</span>
            </motion.li>
          ))}
        </ul>
        {nuevos.length > 3 && <p className="mt-1 text-xs text-muted-foreground">{nuevos.length - 3 === 1 ? "y 1 más" : `y ${nuevos.length - 3} más`}</p>}
        {piezas > 0 && (
          <p className="mt-2 text-sm text-center text-amber-800 dark:text-amber-200">
            {!a
              ? piezas === 1 ? "Abriste algo nuevo para tu personaje. Créalo para ponértelo." : `Abriste ${piezas} cosas nuevas para tu personaje. Créalo para ponértelas.`
              : puestas === piezas
                ? piezas === 1 ? "Abriste algo nuevo y tu personaje ya se lo puso." : `Abriste ${piezas} cosas nuevas y tu personaje ya se las puso.`
                : piezas === 1 ? "Abriste algo nuevo para tu personaje." : `Abriste ${piezas} cosas nuevas para tu personaje.`}
          </p>
        )}
        {!vistos && q.data && (
          <button type="button" onClick={() => setAbierta(true)} className="mt-3 w-full h-11 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold" data-testid="celebrar-logros">
            Celebrar y ver
          </button>
        )}
        {vistos && (
          <Link
            href="/academia/logros"
            onClick={(e) => {
              if (!alIr) return;
              e.preventDefault();
              alIr("/academia/logros");
            }}
            className="mt-3 w-full h-11 inline-flex items-center justify-center rounded-2xl border-2 border-amber-500 font-bold text-amber-700 dark:text-amber-300"
          >
            Ver mis logros
          </Link>
        )}
      </motion.div>
      <AnimatePresence>
        {abierta && q.data && (
          <CelebracionLogros
            nuevos={nuevos}
            aspecto={a}
            alIr={alIr}
            alCerrar={() => {
              setAbierta(false);
              setVistos(true);
              void marcarLogrosVistos();
              void queryClient.invalidateQueries({ queryKey: ["academia", "logros"] });
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

