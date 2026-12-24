// Los niveles en «Mi camino» del salón (16-dic-2026, pedido de Luis: «inclusive los siguientes niveles, aunque estén
// bloqueados»): cada uno plegado, con sus materias y lo que pide para abrirse. El nivel en que va el alumno está arriba,
// en «Mis materias» (desde el 22-dic, salon/mis-materias.tsx). Todo sale del estado de la academia (una consulta).
import { Link } from "wouter";
import { BookOpen, CheckCircle2, ChevronDown, ChevronRight, Clock, DoorOpen, Lock } from "lucide-react";
import type { AcademiaEstado, MateriaResumen } from "@shared/academia-base";

type NivelSalon = AcademiaEstado["niveles"][number];

/** El nivel en que va: el primero sin completar que ya tiene materias (null si completó los cinco). */
export function nivelActual(e: Pick<AcademiaEstado, "niveles">): NivelSalon | null {
  return e.niveles.find((n) => !n.cierre?.completado && n.materias.some((m) => m.estado !== "en-preparacion")) ?? e.niveles.find((n) => !n.cierre?.completado) ?? null;
}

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
      <CheckCircle2 className="w-5 h-5 text-ac-bien-t" aria-hidden />
    ) : estado === "en-curso" ? (
      <BookOpen className="w-[18px] h-[18px] text-ac-pri-texto" aria-hidden />
    ) : estado === "en-preparacion" ? (
      <Clock className="w-4 h-4 text-muted-foreground" aria-hidden />
    ) : cerrado ? (
      <Lock className="w-4 h-4 text-muted-foreground" aria-hidden />
    ) : (
      <DoorOpen className="w-4 h-4 text-ac-pri-texto" aria-hidden />
    );
  const chip =
    estado === "aprobada" ? (
      <span className="shrink-0 rounded-full bg-ac-bien-f text-ac-bien-t px-2 py-0.5 text-xs font-bold tabular-nums">
        {m.nota != null ? `Aprobada · ${m.nota}` : "Aprobada"}
      </span>
    ) : estado === "en-curso" ? (
      <span className="shrink-0 rounded-full bg-ac-info-f text-ac-info-t px-2 py-0.5 text-xs font-semibold">Seguir</span>
    ) : estado === "en-preparacion" ? (
      <span className="shrink-0 rounded-full bg-muted text-muted-foreground px-2 py-0.5 text-xs font-semibold">En preparación</span>
    ) : cerrado ? (
      <span className="shrink-0 rounded-full bg-muted text-muted-foreground px-2 py-0.5 text-xs font-semibold">Ver</span>
    ) : (
      <span className="shrink-0 rounded-full bg-ac-pri-suave text-ac-pri-texto px-2 py-0.5 text-xs font-bold">Inscribirme</span>
    );
  return (
    <li>
      <Link href={`/academia/materia/${m.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 -mx-2 hover:bg-muted/60 transition" data-testid={`nivel-materia-${m.id}`} data-estado={estado}>
        <span
          className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center ${
            estado === "aprobada" ? "bg-ac-bien-f" : estado === "en-curso" || (estado === "disponible" && !cerrado) ? "bg-ac-pri-suave" : "bg-muted"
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

/** Los demás niveles, plegados. `actual`: el número del nivel en que va, que está en «Mis materias». */
export function MapaDeNiveles({ niveles, actual }: { niveles: NivelSalon[]; actual: number | null }) {
  const otros = niveles.filter((x) => x.n !== actual);
  return (
    <div className="mt-3" data-testid="salon-mapa-niveles">
      {otros.length > 0 && (
        <div className="space-y-2">
          {otros.map((x) => {
            const cerrado = nivelCerrado(niveles, x.n);
            const aprobadas = x.materias.filter((m) => m.estado === "aprobada").length;
            return (
              <details key={x.n} className="group rounded-2xl border border-border" data-testid={`salon-nivel-${x.n}`}>
                <summary className="cursor-pointer list-none p-3 flex items-center gap-3 [&::-webkit-details-marker]:hidden">
                  <span
                    className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-display font-bold ${
                      x.cierre?.completado ? "bg-[linear-gradient(135deg,#9161da,#6537b3)] text-white" : cerrado ? "bg-muted text-muted-foreground" : "border-2 border-ac-pri/60 text-ac-pri-texto"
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
                  <Link href={`/academia/nivel/${x.n}`} className="mt-1 inline-flex items-center gap-0.5 py-2 text-xs font-semibold text-ac-pri-texto hover:underline">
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
