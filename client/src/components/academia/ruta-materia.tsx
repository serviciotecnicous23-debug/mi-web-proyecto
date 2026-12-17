// El camino para aprobar una materia en pantalla (16-dic-2026, pedido de Luis: «una ruta clara: dónde salir, dónde
// avanzar, dónde continuar, dónde volver»). Los pasos los arma shared/academia-ruta.ts con lo que decidió el servidor;
// aquí: la tarjeta «Tu camino para aprobar» de la materia y «Lo que sigue» al terminar una lección o una práctica.
import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight, BookOpen, CheckCircle2, ClipboardList, Compass, DoorOpen, Flame, Lock, PenLine, ListChecks, ScrollText, Trophy,
  type LucideIcon,
} from "lucide-react";
import { rutaDeMateria, type ClavePaso, type PasoRuta, type RutaMateria } from "@shared/academia-ruta";
import { useMateria } from "@/components/academia/api";
import { useCamino } from "@/components/practicas/api";
import { BarraAvance } from "@/components/academia/ui";

const ICONO: Record<ClavePaso, LucideIcon> = {
  lecciones: BookOpen,
  practicas: Flame,
  final: Trophy,
  versiculo: ScrollText,
  minis: ListChecks,
  breve: PenLine,
  examen: ClipboardList,
};

/** El camino del alumno en una materia (null mientras carga, si no está inscrito o si la materia no está abierta). */
export function useRutaMateria(materiaId: string | undefined, activo = true): RutaMateria | null {
  const q = useMateria(activo ? materiaId : undefined);
  const inscrito = !!q.data?.inscrita && !!q.data?.materia.disponible;
  const c = useCamino(activo && inscrito ? materiaId : undefined);
  if (!q.data || !inscrito) return null;
  // (sin prácticas en la materia, el camino responde igual y no trae paradas: sale sin esos pasos)
  if (c.isLoading) return null;
  return rutaDeMateria(q.data, c.data ?? null);
}

/** Ir a un paso: con `#`, a una parte de la página de la materia (si ya está en ella, baja hasta ahí). */
export function IrAlPaso({ href, className, children, testId }: { href: string; className?: string; children: ReactNode; testId?: string }) {
  const [ruta] = useLocation();
  const [camino, parte] = href.split("#");
  if (parte && camino === ruta) {
    return (
      <a
        href={`#${parte}`}
        onClick={(e) => {
          e.preventDefault();
          document.getElementById(parte)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        className={className}
        data-testid={testId}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} data-testid={testId}>
      {children}
    </Link>
  );
}

/** En la página de la materia: al llegar con `#parte` (desde el salón o una práctica), baja hasta esa parte. */
export function useBajarAlAncla(listo: boolean) {
  useEffect(() => {
    if (!listo) return;
    const parte = window.location.hash.slice(1);
    if (!parte) return;
    // (después de pintar: las partes de abajo aparecen cuando llegan sus datos)
    const t = window.setTimeout(() => document.getElementById(parte)?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
    return () => window.clearTimeout(t);
  }, [listo]);
}

function Obligatoria({ clave }: { clave: ClavePaso }) {
  return (
    <span className="shrink-0 rounded-full bg-orange-500/15 text-orange-800 dark:text-orange-200 px-2 py-0.5 text-[11px] font-bold" data-testid="paso-obligatorio">
      {clave === "practicas" ? "Obligatorias" : clave === "versiculo" ? "Obligatorio" : "Obligatoria"}
    </span>
  );
}

function FilaPaso({ p, i, ultimo, actual }: { p: PasoRuta; i: number; ultimo: boolean; actual: boolean }) {
  const Icono = ICONO[p.clave];
  // (la marca: hecho con su visto, lo que toca con su ícono encendido, lo cerrado con candado)
  const marca =
    p.estado === "hecho" ? (
      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden />
    ) : p.estado === "abierto" ? (
      <Icono className={`w-[18px] h-[18px] ${actual ? "text-white" : "text-orange-600 dark:text-orange-400"}`} aria-hidden />
    ) : (
      <Lock className="w-4 h-4 text-muted-foreground" aria-hidden />
    );
  const cuerpo = (
    <>
      <span className="relative flex flex-col items-center self-stretch">
        <span
          className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center ${
            p.estado === "hecho"
              ? "bg-emerald-500/12"
              : actual
                ? "bg-gradient-to-br from-orange-500 to-amber-500 shadow-[0_6px_16px_-6px_rgba(234,88,12,0.8)]"
                : p.estado === "abierto"
                  ? "bg-orange-500/12 ring-1 ring-orange-500/40"
                  : "bg-muted"
          }`}
        >
          {marca}
        </span>
        {!ultimo && <span className={`w-0.5 flex-1 min-h-3 mt-1 rounded-full ${p.estado === "hecho" ? "bg-emerald-500/40" : "bg-border"}`} aria-hidden />}
      </span>
      <span className="flex-1 min-w-0 pb-4">
        {actual && <span className="block text-[11px] font-bold uppercase tracking-wide text-orange-700 dark:text-orange-300">Lo que sigue</span>}
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className={`font-semibold leading-snug ${p.estado === "cerrado" ? "text-muted-foreground" : ""}`}>{p.titulo}</span>
          {p.obligatorio && p.estado !== "hecho" && (p.clave === "practicas" || p.clave === "final" || p.clave === "versiculo") && <Obligatoria clave={p.clave} />}
          {!p.obligatorio && (p.clave === "minis" || p.clave === "breve") && p.estado !== "hecho" && (
            <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">Entra en tu nota</span>
          )}
        </span>
        <span className={`block text-sm leading-snug mt-0.5 ${actual ? "text-foreground" : "text-muted-foreground"}`}>{p.detalle}</span>
        {/* lo que falta, cada cosa en su renglón (así se lee de un vistazo y cada una se traduce sola) */}
        {p.faltan?.length ? (
          <span role="list" className={`mt-1 block space-y-0.5 text-sm leading-snug ${actual ? "text-foreground" : "text-muted-foreground"}`} data-testid={`ruta-faltan-${p.clave}`}>
            {p.faltan.map((f) => (
              <span key={f} role="listitem" className="flex items-start gap-2">
                <span aria-hidden className="mt-[0.45em] w-1.5 h-1.5 shrink-0 rounded-full bg-orange-500/70" />
                <span className="min-w-0">{f}</span>
              </span>
            ))}
          </span>
        ) : null}
      </span>
      {p.href && <ArrowRight className="w-4 h-4 mt-2.5 shrink-0 text-muted-foreground" aria-hidden />}
    </>
  );
  const clase = `flex items-start gap-3 rounded-2xl px-1.5 -mx-1.5 ${p.href ? "hover:bg-muted/50 transition" : ""}`;
  return (
    <li data-testid={`paso-${p.clave}`} data-estado={p.estado} aria-current={actual ? "step" : undefined}>
      {p.href ? (
        <IrAlPaso href={p.href} className={clase}>
          <span className="sr-only">{`Paso ${i + 1}: `}</span>
          {cuerpo}
        </IrAlPaso>
      ) : (
        <div className={clase}>{cuerpo}</div>
      )}
    </li>
  );
}

/** El botón grande de lo que toca ahora (con «Obligatoria para el examen» debajo si es una práctica o la final). */
export function BotonSiguiente({ paso, className = "" }: { paso: PasoRuta; className?: string }) {
  const Icono = ICONO[paso.clave];
  return (
    <IrAlPaso
      href={paso.href!}
      className={`fire-btn-primary av-destello-solo min-h-12 w-full rounded-xl px-4 py-2.5 flex flex-col items-center justify-center gap-1 text-center font-bold text-white ${className}`}
      testId="ruta-siguiente"
    >
      <span className="inline-flex items-center justify-center gap-2">
        <Icono className="w-5 h-5 shrink-0" aria-hidden />
        <span>{paso.boton}</span>
        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden />
      </span>
      {paso.obligatorio && (paso.clave === "final" || paso.clave === "practicas") && (
        <span className="rounded-full bg-white/25 px-2 py-0.5 text-[11px] font-bold">Obligatoria para el examen</span>
      )}
    </IrAlPaso>
  );
}

/**
 * «Tu camino para aprobar», arriba en la página de la materia: cada paso en orden (hecho, lo que toca, lo que espera),
 * lo que toca ahora en grande y la práctica final marcada como obligatoria. Aprobada, no sale (está «Cómo salió tu nota»).
 */
export function CaminoParaAprobar({ ruta, conBoton = true }: { ruta: RutaMateria; conBoton?: boolean }) {
  const quieto = useReducedMotion();
  if (ruta.aprobada) return null;
  const k = ruta.siguiente ? ruta.pasos.indexOf(ruta.siguiente) : -1;
  const { hechos, total } = ruta.obligatorios;
  return (
    <motion.section
      initial={quieto ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-4 md:p-5"
      aria-labelledby="ruta-titulo"
      data-testid="ruta-materia"
    >
      <h2 id="ruta-titulo" className="font-display text-lg font-bold leading-tight flex items-center gap-2">
        <Compass className="w-5 h-5 text-orange-500 shrink-0" /> Tu camino para aprobar
      </h2>
      <div className="mt-2">
        <BarraAvance valor={hechos} de={total} etiqueta={total === 1 ? `${hechos} de 1 paso que pide el examen` : `${hechos} de ${total} pasos que pide el examen`} />
      </div>
      {conBoton && ruta.siguiente && (
        <div className="mt-3">
          <p className="text-xs font-bold uppercase tracking-wide text-orange-700 dark:text-orange-300 mb-1.5">Lo que sigue</p>
          <BotonSiguiente paso={ruta.siguiente} />
        </div>
      )}
      <ol className="mt-4" aria-label="Los pasos de la materia">
        {ruta.pasos.map((p, i) => (
          <FilaPaso key={p.clave} p={p} i={i} ultimo={i === ruta.pasos.length - 1} actual={i === k} />
        ))}
      </ol>
    </motion.section>
  );
}

/**
 * «Lo que sigue», al terminar una lección o su práctica: lo que toca ahora en la materia (salvo la página en la que
 * está), y siempre la materia y el salón, para no quedarse sin saber adónde ir.
 */
export function LoQueSigue({ materiaId, materia, aqui, conSiguiente = true }: { materiaId: string; materia: string; aqui: string; conSiguiente?: boolean }) {
  const ruta = useRutaMateria(materiaId);
  // lo que toca, si no es esta misma página (en la práctica que falta, el botón de empezar ya está arriba)
  const paso = conSiguiente && ruta?.siguiente && ruta.siguiente.href?.split("#")[0] !== aqui ? ruta.siguiente : null;
  return (
    <section className="mt-6 rounded-3xl border border-border bg-card p-4" aria-labelledby="sigue-titulo" data-testid="lo-que-sigue">
      <h2 id="sigue-titulo" className="font-bold flex items-center gap-2">
        <Compass className="w-5 h-5 text-orange-500 shrink-0" /> Lo que sigue
      </h2>
      {ruta?.aprobada ? (
        <p className="mt-1 text-sm text-muted-foreground">Ya aprobaste esta materia: repasa y practica cuando quieras.</p>
      ) : paso ? (
        <p className="mt-1 text-sm text-muted-foreground">{paso.detalle}</p>
      ) : null}
      {paso && (
        <div className="mt-3">
          <BotonSiguiente paso={paso} />
        </div>
      )}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Link
          href={`/academia/materia/${materiaId}`}
          className="min-h-11 rounded-xl border-2 border-border px-3 py-2 inline-flex items-center gap-2 text-sm font-semibold hover:bg-muted/60 transition"
          data-testid="sigue-materia"
        >
          <BookOpen className="w-4 h-4 shrink-0 text-orange-600" aria-hidden />
          <span className="min-w-0 flex flex-col">
            <span>Ver la materia</span>
            <span className="truncate text-xs font-normal text-muted-foreground">{materia}</span>
          </span>
        </Link>
        <Link
          href="/academia/salon"
          className="min-h-11 rounded-xl border-2 border-border px-3 py-2 inline-flex items-center gap-2 text-sm font-semibold hover:bg-muted/60 transition"
          data-testid="sigue-salon"
        >
          <DoorOpen className="w-4 h-4 shrink-0 text-orange-600" aria-hidden />
          <span>Volver a mi salón</span>
        </Link>
      </div>
    </section>
  );
}

/**
 * El paso que toca en pocas palabras, para la tarjeta de la materia en el salón (null si no hay). Si toca una lección,
 * `leccion` es su título («Sigue: …»).
 */
export function PasoCorto({ ruta, leccion }: { ruta: RutaMateria | null; leccion?: string | null }) {
  const p = ruta?.siguiente;
  if (!p?.href) return null;
  const Icono = ICONO[p.clave];
  const texto = p.clave === "lecciones" && leccion ? `Sigue: ${leccion}` : p.boton;
  return (
    <IrAlPaso
      href={p.href}
      className="pt-3 pb-3 -mt-2.5 -mb-3 text-sm font-semibold inline-flex items-center gap-1.5 text-orange-700 dark:text-orange-300 hover:underline min-w-0"
      testId="salon-materia-sigue"
    >
      <Icono className="w-4 h-4 shrink-0" /> <span className="truncate">{texto}</span>
      {p.obligatorio && p.clave === "final" && (
        <span className="shrink-0 rounded-full bg-orange-500/15 px-1.5 py-0.5 text-[10px] font-bold">Obligatoria</span>
      )}
    </IrAlPaso>
  );
}
