// Las piezas de los logros (shared/academia-logros.ts): la medalla con el color de su rango, la tarjeta con su avance
// y la celebración cuando se gana algo (el personaje salta y se ve la pieza nueva para vestirlo).
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BadgeCheck, BookOpen, Brain, CalendarCheck, ChevronDown, CircleCheck, Compass, Crown, Flag, Flame, Footprints, Gem, GraduationCap, Heart, Hourglass,
  Lock, Medal, MessageSquareText, Mountain, ShieldCheck, Sprout, Star, Target, Timer, Trophy, Zap, type LucideIcon,
} from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { pedir, type ErrorAcademia } from "@/components/academia/api";
import { Personaje } from "@/components/academia/personaje";
import { NIVELES_FUEGO } from "@shared/practicas";
import {
  PERSONAJE_INICIAL, PIEZAS_PJ, RANGOS_LOGRO, especialLogro, familiaLogro, loQueViene, mostrarValor, nombreLogro, piezaPj, siguienteDe, type Abiertos, type EstadoFamilia, type LogroNuevo,
  type Personaje as DatosPersonaje, type RespuestaLogros, type VitrinaLogro,
} from "@shared/academia-logros";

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
  return useQuery<{ nuevos: LogroNuevo[]; iniciales: number; personaje: DatosPersonaje | null }, ErrorAcademia>({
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

export async function guardarPersonaje(cambio: { personaje?: DatosPersonaje; vitrina?: string[]; auto?: boolean }) {
  const r = await pedir<{ personaje: DatosPersonaje; vitrina: VitrinaLogro[]; auto?: boolean }>("POST", "/api/academia/personaje", cambio);
  queryClient.setQueryData(["academia", "logros"], (v: RespuestaLogros | undefined) =>
    v ? { ...v, personaje: r.personaje, vitrina: r.vitrina, auto: typeof r.auto === "boolean" ? r.auto : v.auto } : v,
  );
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

export function TarjetaFamilia({ e, abierta, alTocar }: { e: EstadoFamilia; abierta: boolean; alTocar: () => void }) {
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
            const piezas = piezasDeRango(e.id, k + 1);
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
                          {`Para tu personaje: ${piezaPj(p)?.nombre ?? ""}`}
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

const PIEZAS_ABRE = PIEZAS_PJ.flatMap((p) => (p.req && "logro" in p.req ? [{ id: p.id, logro: p.req.logro, rango: p.req.rango }] : []));
const piezasDeRango = (id: string, rango: number) => PIEZAS_ABRE.filter((p) => p.logro === id && p.rango === rango).map((p) => p.id);

// ---------------------------------------------------------------- la celebración

/**
 * La fiesta de lo nuevo: la medalla entra girando, el personaje salta y, si abrió una pieza, se ve puesta con un
 * botón para dejársela. Si hay varios, se pasa de uno en uno.
 */
export function CelebracionLogros({ nuevos, personaje, alCerrar }: { nuevos: LogroNuevo[]; personaje: DatosPersonaje; alCerrar: () => void }) {
  const quieto = useReducedMotion();
  const [k, setK] = useState(0);
  const [puesta, setPuesta] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && alCerrar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [alCerrar]);
  const n = nuevos[k];
  if (!n) return null;
  const pieza = n.piezas.map((id) => piezaPj(id)).find(Boolean) ?? null;
  // (si se viste solo, la pieza nueva ya viene puesta: no se ofrece ponerla)
  const yaLaTiene = !!pieza && personaje[pieza.ranura] === pieza.id;
  const conPieza: DatosPersonaje = pieza ? { ...personaje, [pieza.ranura]: pieza.id } : personaje;
  const ultimo = k >= nuevos.length - 1;
  const ponerla = async () => {
    if (!pieza) return;
    setGuardando(true);
    try {
      await guardarPersonaje({ personaje: conPieza });
      setPuesta(pieza.id);
    } catch {
      /* se puede poner después en el vestidor */
    } finally {
      setGuardando(false);
    }
  };
  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/55 p-3" role="dialog" aria-modal="true" aria-label="Logro nuevo" data-testid="celebracion-logros">
      <motion.div
        key={k}
        initial={quieto ? false : { opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="w-full max-w-sm rounded-3xl bg-card text-card-foreground shadow-2xl overflow-hidden"
      >
        <div className="relative bg-gradient-to-b from-amber-100 to-orange-50 dark:from-amber-950/60 dark:to-stone-900 pt-4 pb-2 flex flex-col items-center">
          <p className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
            {nuevos.length > 1 ? `Logro nuevo · ${k + 1} de ${nuevos.length}` : "¡Logro nuevo!"}
          </p>
          <div className="mt-2 flex items-end gap-3">
            <motion.span
              initial={quieto ? false : { rotateY: 180, scale: 0.4 }}
              animate={{ rotateY: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.15 }}
            >
              <MedallaLogro id={n.id} rango={n.rango} tam={84} />
            </motion.span>
            <span className="rounded-2xl overflow-hidden shadow-md">
              <Personaje p={puesta ? conPieza : pieza ? conPieza : personaje} alto={132} celebrar={!quieto} />
            </span>
          </div>
        </div>
        <div className="p-4 text-center">
          <p className="font-display text-xl font-bold leading-tight" data-testid="celebracion-nombre">{nombreDeNuevo(n)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{detalleDeNuevo(n)}</p>
          {pieza && (
            <div className="mt-3 rounded-2xl border border-amber-400/60 bg-amber-50/70 dark:bg-amber-950/25 p-3">
              <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">Para tu personaje</p>
              <p className="font-bold">{pieza.nombre}</p>
              {puesta === pieza.id || yaLaTiene ? (
                <p className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-1"><CircleCheck className="w-4 h-4" /> ¡Tu personaje ya la tiene puesta!</p>
              ) : (
                <button type="button" onClick={ponerla} disabled={guardando} className="mt-2 h-10 px-4 rounded-xl bg-amber-500 text-white font-bold disabled:opacity-60" data-testid="celebracion-poner">
                  {guardando ? "Poniéndola…" : "Ponérsela ahora"}
                </button>
              )}
            </div>
          )}
          <div className="mt-4 flex gap-2">
            {ultimo ? (
              <>
                <Link href="/academia/logros" onClick={alCerrar} className="flex-1 h-11 inline-flex items-center justify-center rounded-2xl border-2 border-amber-500 font-bold text-amber-700 dark:text-amber-300">
                  Ver mis logros
                </Link>
                <button type="button" onClick={alCerrar} className="flex-1 h-11 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold" data-testid="celebracion-seguir">
                  Seguir
                </button>
              </>
            ) : (
              <button type="button" onClick={() => { setK(k + 1); setPuesta(null); }} className="flex-1 h-11 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold" data-testid="celebracion-siguiente">
                Siguiente
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/** La celebración que se abre sola cuando llegan logros nuevos (y los marca vistos al cerrar). */
export function CelebrarSiHay({ nuevos, personaje, retraso = 600 }: { nuevos: LogroNuevo[] | undefined; personaje: DatosPersonaje | null | undefined; retraso?: number }) {
  const [abierta, setAbierta] = useState(false);
  const hay = !!nuevos?.length && !!personaje;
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
          personaje={personaje!}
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

/** La tarjeta de «Mis logros» para el salón y «Practicar»: el personaje, cuántos tiene y lo próximo (y la fiesta si hay algo nuevo). */
export function TarjetaMisLogros({ activo = true, className = "" }: { activo?: boolean; className?: string }) {
  const q = useLogros(activo);
  const r = q.data;
  const clase = `flex items-center gap-3 rounded-3xl border border-amber-300/60 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-stone-900 dark:to-amber-950/30 p-2.5 hover:border-amber-500 transition ${className}`;
  if (!activo) return null;
  if (!r) {
    // (mientras llega, el lugar guardado para que nada salte; si no llega, el personaje igual se ve y lleva a sus logros)
    if (!q.isError) return <div className={`h-[130px] rounded-3xl border border-amber-300/40 bg-amber-50/50 dark:bg-stone-900/50 animate-pulse ${className}`} aria-hidden />;
    return (
      <Link href="/academia/logros" className={clase} data-testid="tarjeta-mis-logros">
        <span className="rounded-2xl overflow-hidden shrink-0">
          <Personaje p={PERSONAJE_INICIAL} alto={108} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold leading-tight">Mis logros</span>
          <span className="block mt-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">Ver logros y vestir a mi personaje</span>
        </span>
      </Link>
    );
  }
  const sig = loQueViene(r.familias, 1)[0];
  const f = sig ? familiaLogro(sig.id) : null;
  const hayNuevo = r.nuevos.length > 0 || r.iniciales > 0;
  return (
    <>
      <CelebrarSiHay nuevos={r.nuevos} personaje={r.personaje} />
      <Link href="/academia/logros" className={clase} data-testid="tarjeta-mis-logros">
        <span className="rounded-2xl overflow-hidden shrink-0">
          <Personaje p={r.personaje} alto={108} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="font-display text-lg font-bold leading-tight">Mis logros</span>
            {hayNuevo && <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white" data-testid="logros-nuevo">Nuevo</span>}
          </span>
          <span className="block text-sm text-muted-foreground">
            <span>{r.total === 1 ? "1 logro ganado" : `${r.total} logros ganados`}</span> · <span>{r.fuego.nombre}</span>
          </span>
          {sig && f && (
            <>
              <span className="block mt-1.5 text-xs font-semibold">{`Lo próximo: ${nombreLogro(f.id, sig.rango)}`}</span>
              <Barra pct={sig.pct} className="mt-1" />
            </>
          )}
          <span className="block mt-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">Ver logros y vestir a mi personaje</span>
        </span>
      </Link>
    </>
  );
}

/** En el resultado de una práctica: lo nuevo dentro de la página, con un botón para celebrarlo (no tapa nada). */
export function AvisoLogrosNuevos({ nuevos, personaje }: { nuevos: LogroNuevo[]; /** Como quedó al terminar (8-dic). */ personaje?: DatosPersonaje | null }) {
  const quieto = useReducedMotion();
  const q = useLogros(nuevos.length > 0);
  const [abierta, setAbierta] = useState(false);
  const [vistos, setVistos] = useState(false);
  if (!nuevos.length) return null;
  const abiertas = nuevos.flatMap((n) => n.piezas);
  const piezas = abiertas.length;
  // (si se viste solo, ya las lleva puestas: se dice así, para que se note que el personaje cambió)
  const pj = personaje ?? q.data?.personaje;
  const puestas = pj ? abiertas.filter((id) => (pj as Record<string, unknown>)[id.split(":")[0]] === id).length : 0;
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
            {puestas === piezas
              ? piezas === 1 ? "Abriste una pieza nueva y tu personaje ya se la puso." : `Abriste ${piezas} piezas nuevas y tu personaje ya se las puso.`
              : piezas === 1 ? "Abriste una pieza nueva para tu personaje." : `Abriste ${piezas} piezas nuevas para tu personaje.`}
          </p>
        )}
        {!vistos && q.data && (
          <button type="button" onClick={() => setAbierta(true)} className="mt-3 w-full h-11 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold" data-testid="celebrar-logros">
            Celebrar y ver
          </button>
        )}
        {vistos && (
          <Link href="/academia/logros" className="mt-3 w-full h-11 inline-flex items-center justify-center rounded-2xl border-2 border-amber-500 font-bold text-amber-700 dark:text-amber-300">
            Ver mis logros
          </Link>
        )}
      </motion.div>
      <AnimatePresence>
        {abierta && q.data && (
          <CelebracionLogros
            nuevos={nuevos}
            personaje={personaje ?? q.data.personaje}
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
