// Las materias de cada nivel en el salón (16-dic-2026, pedido de Luis: «meterte en todas las materias, revisar, avanzar
// en otra, ver qué te falta, inscribirte… inclusive los siguientes niveles, aunque estén bloqueados»). El nivel en que
// va, abierto, con cada materia y lo que le toca (seguir, inscribirse, aprobada con su nota, en preparación); los demás
// niveles, plegados, con sus materias y lo que piden para abrirse. Todo sale del estado de la academia (una consulta).
import { Link } from "wouter";
import { BookOpen, CheckCircle2, ChevronDown, ChevronRight, Clock, DoorOpen, Lock } from "lucide-react";
import type { AcademiaEstado, MateriaResumen } from "@shared/academia-base";

type NivelSalon = AcademiaEstado["niveles"][number];

/** Lo que pide un nivel para abrirse (vacío si ya está abierto): el nivel anterior completo. */
export function nivelCerrado(niveles: NivelSalon[], n: number): string | null {
  if (n <= 1) return null;
  const antes = niveles.find((x) => x.n === n - 1);
  if (!antes || antes.cierre?.completado) return null;
  return `Se abre al completar el Nivel ${antes.n} · ${antes.nombre}.`;
}

function FilaMateria({ m, cerrado }: { m: MateriaResumen; cerrado: boolean }) {
  const estado = m.estado;
  const icono =
    estado === "aprobada" ? (
      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden />
    ) : estado === "en-curso" ? (
      <BookOpen className="w-[18px] h-[18px] text-orange-600 dark:text-orange-400" aria-hidden />
    ) : estado === "en-preparacion" ? (
      <Clock className="w-4 h-4 text-muted-foreground" aria-hidden />
    ) : cerrado ? (
      <Lock className="w-4 h-4 text-muted-foreground" aria-hidden />
    ) : (
      <DoorOpen className="w-4 h-4 text-orange-600 dark:text-orange-400" aria-hidden />
    );
  const chip =
    estado === "aprobada" ? (
      <span className="shrink-0 rounded-full bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 px-2 py-0.5 text-xs font-bold tabular-nums">
        {m.nota != null ? `Aprobada · ${m.nota}` : "Aprobada"}
      </span>
    ) : estado === "en-curso" ? (
      <span className="shrink-0 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 px-2 py-0.5 text-xs font-semibold">Seguir</span>
    ) : estado === "en-preparacion" ? (
      <span className="shrink-0 rounded-full bg-muted text-muted-foreground px-2 py-0.5 text-xs font-semibold">En preparación</span>
    ) : cerrado ? (
      <span className="shrink-0 rounded-full bg-muted text-muted-foreground px-2 py-0.5 text-xs font-semibold">Ver</span>
    ) : (
      <span className="shrink-0 rounded-full bg-orange-500/15 text-orange-800 dark:text-orange-200 px-2 py-0.5 text-xs font-bold">Inscribirme</span>
    );
  return (
    <li>
      <Link href={`/academia/materia/${m.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 -mx-2 hover:bg-muted/60 transition" data-testid={`nivel-materia-${m.id}`} data-estado={estado}>
        <span
          className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center ${
            estado === "aprobada" ? "bg-emerald-500/12" : estado === "en-curso" || (estado === "disponible" && !cerrado) ? "bg-orange-500/12" : "bg-muted"
          }`}
        >
          {icono}
        </span>
        <span className="flex-1 min-w-0">
          <span className={`block text-sm font-semibold leading-snug ${estado === "en-preparacion" || cerrado ? "text-muted-foreground" : ""}`}>{m.titulo}</span>
          {estado === "en-curso" && m.lecciones > 0 && (
            <span className="block text-xs text-muted-foreground">{`${m.hechas} de ${m.lecciones} lecciones`}</span>
          )}
        </span>
        {chip}
      </Link>
    </li>
  );
}

function ListaMaterias({ nivel, cerrado }: { nivel: NivelSalon; cerrado: boolean }) {
  return (
    <ul className="divide-y divide-border/50" aria-label={`Las materias del Nivel ${nivel.n}`}>
      {nivel.materias.map((m) => (
        <FilaMateria key={m.id} m={m} cerrado={cerrado} />
      ))}
    </ul>
  );
}

/**
 * Las materias del nivel en que va (abiertas) y los demás niveles plegados. `actual`: el número del nivel en que va
 * (el primero sin completar que tiene materias abiertas).
 */
export function MapaDeNiveles({ niveles, actual }: { niveles: NivelSalon[]; actual: number | null }) {
  const nivel = niveles.find((x) => x.n === actual) ?? null;
  const otros = niveles.filter((x) => x.n !== actual);
  return (
    <div className="mt-3" data-testid="salon-mapa-niveles">
      {nivel && (
        <div className="rounded-2xl border border-orange-500/30 bg-orange-500/[0.04] p-3" data-testid="salon-nivel-actual">
          <div className="flex items-center gap-2">
            <p className="flex-1 min-w-0 text-sm font-bold">{`Nivel ${nivel.n} · ${nivel.nombre}`}</p>
            <Link href={`/academia/nivel/${nivel.n}`} className="shrink-0 inline-flex items-center gap-0.5 py-2 -my-2 text-xs font-semibold text-orange-700 dark:text-orange-300 hover:underline">
              Ver el nivel <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <p className="text-xs text-muted-foreground mb-1">Toca una materia para ver lo que te falta, seguirla o inscribirte.</p>
          <ListaMaterias nivel={nivel} cerrado={!!nivelCerrado(niveles, nivel.n)} />
        </div>
      )}
      {otros.length > 0 && (
        <div className="mt-2 space-y-2">
          {otros.map((x) => {
            const cerrado = nivelCerrado(niveles, x.n);
            const aprobadas = x.materias.filter((m) => m.estado === "aprobada").length;
            return (
              <details key={x.n} className="group rounded-2xl border border-border" data-testid={`salon-nivel-${x.n}`}>
                <summary className="cursor-pointer list-none p-3 flex items-center gap-3 [&::-webkit-details-marker]:hidden">
                  <span
                    className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-display font-bold ${
                      x.cierre?.completado ? "bg-gradient-to-br from-orange-500 to-amber-400 text-white" : cerrado ? "bg-muted text-muted-foreground" : "border-2 border-orange-500/60 text-orange-700 dark:text-orange-300"
                    }`}
                  >
                    {x.cierre?.completado ? <CheckCircle2 className="w-4 h-4" /> : cerrado ? <Lock className="w-3.5 h-3.5" /> : x.n}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold leading-snug">{`Nivel ${x.n} · ${x.nombre}`}</span>
                    <span className="block text-xs text-muted-foreground">
                      {x.cierre?.completado ? "Completado" : cerrado ?? `${aprobadas} de ${x.materias.length} materias aprobadas`}
                    </span>
                  </span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <div className="px-3 pb-3">
                  <ListaMaterias nivel={x} cerrado={!!cerrado} />
                  <Link href={`/academia/nivel/${x.n}`} className="mt-1 inline-flex items-center gap-0.5 py-2 text-xs font-semibold text-orange-700 dark:text-orange-300 hover:underline">
                    {`Ver el Nivel ${x.n}`} <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}
