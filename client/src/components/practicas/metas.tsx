// Las metas del día (12-dic; las reglas están en shared/academia-metas.ts y el conteo en server/academia-metas.ts): la
// tarjeta de «Practicar» y el bloque del resultado. Solo muestran lo que contó el servidor. En el resultado, una meta
// que se cumplió con esa práctica se festeja una vez, cuando el bloque entra en la pantalla.
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { BookCheck, Brain, Check, CheckCheck, Flame, Layers, Target, Timer, Zap, type LucideIcon } from "lucide-react";
import { META_POR_ID, cuantoLleva, type MetaId, type MetaVista, type MetasDelDia } from "@shared/academia-metas";
import { sonarEstrella, sonarNivel } from "./sonido";

const CLAVE = ["/api/academia/metas"] as const;

const ICONO: Record<MetaId, LucideIcon> = {
  "terminar-1": BookCheck,
  "terminar-2": BookCheck,
  "minutos-10": Timer,
  "seguidas-5": Zap,
  "seguidas-8": Zap,
  "nota-80": Target,
  "nota-90": Target,
  "aciertos-15": CheckCheck,
  "aciertos-25": CheckCheck,
  "lecciones-2": Layers,
  dia: Brain,
};

export function useMetasDelDia(activo: boolean) {
  return useQuery<MetasDelDia | null>({ queryKey: CLAVE, enabled: activo, staleTime: 30_000 });
}

/** Las horas que le quedan al día de Texas (las metas cambian a medianoche de allá). */
export function horasQuedan(ahora = new Date()): number {
  const h = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" }).format(ahora));
  return Math.max(1, 24 - (Number.isFinite(h) ? h : 0));
}

function FilaMeta({
  m,
  festejar = false,
  listo = true,
  retraso = 0,
  compacta = false,
}: {
  m: MetaVista;
  /** Se cumplió con esta práctica: empieza sin cumplir y se marca cuando le toca. */
  festejar?: boolean;
  /** Ya se ve en la pantalla: empieza a contar `retraso`. */
  listo?: boolean;
  retraso?: number;
  compacta?: boolean;
}) {
  const quieto = useReducedMotion();
  const def = META_POR_ID.get(m.id);
  const Icono = ICONO[m.id] ?? Target;
  const [hecha, setHecha] = useState(m.hecha && !(festejar && !quieto));
  useEffect(() => {
    if (!festejar || quieto || !m.hecha || !listo) return;
    const t = window.setTimeout(() => setHecha(true), retraso);
    return () => window.clearTimeout(t);
  }, [festejar, listo, quieto, m.hecha, retraso]);
  if (!def) return null;
  const pct = hecha ? 1 : Math.min(festejar ? 0.85 : 1, m.progreso / m.objetivo);
  return (
    <li className="flex items-center gap-3" data-testid={`meta-${m.id}`} data-hecha={hecha ? "si" : "no"}>
      <span
        className={`relative shrink-0 rounded-2xl flex items-center justify-center transition-colors duration-300 ${compacta ? "w-9 h-9" : "w-11 h-11"} ${
          hecha ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/30" : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
        }`}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {hecha ? (
            <motion.span key="hecha" initial={quieto ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 13 }}>
              <Check className="w-5 h-5" strokeWidth={3} />
            </motion.span>
          ) : (
            <motion.span key="icono" exit={quieto ? undefined : { scale: 0.4, opacity: 0 }}>
              <Icono className="w-5 h-5" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className={`font-bold leading-tight ${compacta ? "text-[14px]" : "text-[15px]"}`}>{def.texto}</p>
          <span className="shrink-0 inline-flex items-center gap-0.5 text-[13px] font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
            <Flame className="w-3.5 h-3.5" fill="currentColor" fillOpacity={0.3} aria-hidden />+{m.premio}
          </span>
        </div>
        <div className="mt-1.5 h-2.5 rounded-full bg-foreground/10 overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${hecha ? "bg-emerald-500" : "bg-gradient-to-r from-amber-400 to-orange-500"}`}
            initial={false}
            animate={{ width: `${Math.max(4, pct * 100)}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
        <p className={`mt-1 text-xs ${hecha ? "font-bold text-emerald-700 dark:text-emerald-300" : "text-muted-foreground"}`}>
          {hecha ? (festejar ? "¡Cumplida con esta práctica!" : "¡Cumplida!") : cuantoLleva(m)}
        </p>
      </div>
    </li>
  );
}

function Bono({ d, festejar = false, listo = true, retraso = 0 }: { d: MetasDelDia; festejar?: boolean; listo?: boolean; retraso?: number }) {
  const quieto = useReducedMotion();
  const [hecho, setHecho] = useState(d.bono.hecho && !(festejar && !quieto));
  useEffect(() => {
    if (!festejar || quieto || !d.bono.hecho || !listo) return;
    const t = window.setTimeout(() => setHecho(true), retraso);
    return () => window.clearTimeout(t);
  }, [festejar, listo, quieto, d.bono.hecho, retraso]);
  const hechas = d.metas.filter((m) => m.hecha).length;
  return (
    <motion.div
      animate={hecho && festejar && !quieto ? { scale: [1, 1.06, 1] } : undefined}
      transition={{ duration: 0.5 }}
      className={`mt-4 flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-500 ${
        hecho ? "bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/25" : "bg-amber-500/10"
      }`}
      data-testid="metas-bono"
      data-hecho={hecho ? "si" : "no"}
    >
      <Flame className={`w-7 h-7 shrink-0 ${hecho ? "" : "text-orange-500"}`} fill="currentColor" fillOpacity={hecho ? 0.45 : 0.2} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold leading-snug">{hecho ? "¡Cumpliste las tres metas de hoy!" : "Bono por cumplir las tres"}</p>
        {!hecho && <p className="text-xs text-muted-foreground">{`${hechas} de 3 cumplidas`}</p>}
      </div>
      <span className="font-black tabular-nums">+{d.bono.premio}</span>
    </motion.div>
  );
}

/** La tarjeta de «Practicar»: las tres metas de hoy, cuánto lleva de cada una y el bono. */
export function TarjetaMetas({ activo, className = "" }: { activo: boolean; className?: string }) {
  const q = useMetasDelDia(activo);
  const d = q.data;
  if (!activo || !d || d.metas.length === 0) return null;
  const quedan = horasQuedan();
  return (
    <section className={`rounded-3xl border border-border bg-card p-4 shadow-sm ${className}`} data-testid="metas-del-dia">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <Target className="w-5 h-5 text-amber-600" aria-hidden /> Metas de hoy
        </h2>
        <span className="text-xs font-semibold text-muted-foreground">{quedan > 1 ? `Quedan ${quedan} horas` : "Queda menos de una hora"}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Cada meta te da puntos de fuego. Mañana tendrás otras.</p>
      <ul className="mt-4 grid gap-4">
        {d.metas.map((m) => (
          <FilaMeta key={m.id} m={m} />
        ))}
      </ul>
      <Bono d={d} />
    </section>
  );
}

/**
 * El bloque del resultado: cómo van las metas después de esta práctica. Las que se cumplieron con ella (y el bono) se
 * marcan con su sonido cuando el bloque se ve. Si ya estaban todas cumplidas de antes, no se repite.
 */
export function MetasDelResultado({ metas }: { metas: MetasDelDia }) {
  const quieto = useReducedMotion();
  const cliente = useQueryClient();
  const caja = useRef<HTMLDivElement>(null);
  const visto = useInView(caja, { once: true, amount: 0.6 });
  const nuevas = new Set(metas.nuevas);
  // «Practicar» queda al día sin pedirlo otra vez (sin festejar de nuevo)
  useEffect(() => {
    cliente.setQueryData(CLAVE, { ...metas, nuevas: [], bonoNuevo: false, ganado: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // los sonidos: uno por meta cumplida y el del bono al final
  useEffect(() => {
    if (!visto || quieto) return;
    const ts = metas.nuevas.map((_, i) => window.setTimeout(() => sonarEstrella(i), 500 + i * 550));
    if (metas.bonoNuevo) ts.push(window.setTimeout(() => sonarNivel(), 500 + metas.nuevas.length * 550 + 250));
    return () => ts.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visto]);
  if (metas.metas.length === 0) return null;
  if (metas.nuevas.length === 0 && !metas.bonoNuevo && metas.bono.hecho) return null;
  let orden = 0;
  return (
    <div ref={caja} className="mt-4 text-left rounded-3xl border border-border bg-card/80 p-4" data-testid="resultado-metas">
      <p className="font-bold flex items-center gap-2">
        <Target className="w-4 h-4 text-amber-600" aria-hidden /> {metas.nuevas.length > 0 ? "¡Avanzaste en tus metas de hoy!" : "Tus metas de hoy"}
      </p>
      <ul className="mt-3 grid gap-3">
        {metas.metas.map((m) => {
          const festejar = nuevas.has(m.id);
          const retraso = festejar ? 500 + orden++ * 550 : 0;
          return <FilaMeta key={m.id} m={m} compacta festejar={festejar} listo={visto} retraso={retraso} />;
        })}
      </ul>
      <Bono d={metas} festejar={metas.bonoNuevo} listo={visto} retraso={500 + metas.nuevas.length * 550 + 250} />
    </div>
  );
}
