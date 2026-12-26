/**
 * Pasar lista en una clase: todos en una pantalla, un toque por alumno (Vino, Tarde, Faltó, Avisó) y un solo «Guardar».
 * La usan el panel del maestro, el aula y las planillas.
 */
import { useEffect, useMemo, useState } from "react";
import { CheckCheck, ClipboardCheck, Eraser, Loader2 } from "lucide-react";
import { Cargando, VentanaLado } from "@/components/admin/campos";
import { FotoDeCuenta } from "@/components/admin/personas-piezas";
import { useSaveSessionAttendance } from "@/hooks/use-planillas";
import { useCourseEnrollments, useSessionAttendance } from "@/hooks/use-users";
import { ATT_ORDER, fmtLongDate, type AttendanceStatus } from "./model";
import "./asistencia.css";

type SessionLike = { id: number; title: string; sessionDate: string | Date };
const COMO: Record<AttendanceStatus, string> = { presente: "Vino", tardanza: "Tarde", ausente: "Faltó", excusado: "Avisó" };

export function AttendanceDialog({ courseId, session, open, onOpenChange }: { courseId: number; session: SessionLike | null; open: boolean; onOpenChange: (open: boolean) => void }) {
  if (!open || !session) return null;
  return <Lista key={session.id} courseId={courseId} session={session} alCerrar={() => onOpenChange(false)} />;
}

function Lista({ courseId, session, alCerrar }: { courseId: number; session: SessionLike; alCerrar: () => void }) {
  const { data: inscritos, isLoading: cargaGente } = useCourseEnrollments(courseId);
  const { data: guardada, isError: falla } = useSessionAttendance(session.id);
  const guardar = useSaveSessionAttendance(courseId);
  /** `null` hasta que llega lo guardado: así no se pisa lo que el maestro va marcando. */
  const [marcas, setMarcas] = useState<Record<number, AttendanceStatus | null> | null>(null);
  useEffect(() => {
    if (guardada && !marcas) setMarcas(Object.fromEntries((guardada as { userId: number; status: AttendanceStatus }[]).map((a) => [a.userId, a.status])));
  }, [guardada, marcas]);
  const gente = useMemo(
    () => ((inscritos as any[]) || []).filter((e) => e.status === "aprobado" || e.status === "completado").map((e) => ({ id: e.userId as number, u: e.user, nombre: (e.user?.displayName || e.user?.username || "Alumno") as string })).sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })),
    [inscritos],
  );
  const cargando = cargaGente || (!marcas && !falla);
  const cuantos = (s: AttendanceStatus) => gente.filter((g) => marcas?.[g.id] === s).length;
  const sin = gente.filter((g) => !marcas?.[g.id]).length;
  const todos = (s: AttendanceStatus | null) => setMarcas(Object.fromEntries(gente.map((g) => [g.id, s])));
  return (
    <VentanaLado titulo="Pasar lista" detalle={`${session.title} · ${fmtLongDate(session.sessionDate)}`} icono={ClipboardCheck} alCerrar={alCerrar} testId="ventana-lista">
      {(cerrar) => ({
        cuerpo: falla ? <p className="ps-tarjeta text-sm" role="alert">No se pudo abrir la lista de esta clase. Solo la pasa el maestro del curso o la Administración.</p>
          : cargando ? <Cargando que="la lista" />
          : !gente.length ? <p className="ps-tarjeta text-sm">Todavía no hay alumnos aceptados en este curso.</p> : (
            <>
              <div className="flex gap-2">
                <button type="button" className="ps-suave flex-1" onClick={() => todos("presente")} data-testid="button-attendance-all-present"><CheckCheck aria-hidden="true" />Vinieron todos</button>
                <button type="button" className="ps-suave px-3!" onClick={() => todos(null)}><Eraser aria-hidden="true" />Limpiar</button>
              </div>
              <ul className="asi-lista" aria-label="Alumnos">
                {gente.map((g) => (
                  <li key={g.id} data-testid={`attendance-row-${g.id}`}>
                    <div><FotoDeCuenta u={g.u} tam={34} /><b translate="no">{g.nombre}</b></div>
                    <div role="radiogroup" aria-label={`Asistencia de ${g.nombre}`}>
                      {ATT_ORDER.map((s) => <button key={s} type="button" role="radio" aria-checked={marcas?.[g.id] === s} data-como={s} onClick={() => setMarcas((m) => ({ ...m, [g.id]: m?.[g.id] === s ? null : s }))}>{COMO[s]}</button>)}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ),
        pie: (
          <>
            {!cargando && !falla && gente.length > 0 && <p className="text-[var(--ac-texto-2)]!" data-testid="lista-cuenta"><span>{`Vinieron ${cuantos("presente") + cuantos("tardanza")} de ${gente.length}`}</span>{sin > 0 && <span> · {sin === 1 ? "1 sin marcar cuenta como falta" : `${sin} sin marcar cuentan como falta`}</span>}</p>}
            <div><button type="button" className="ps-boton" disabled={guardar.isPending || cargando || falla || !gente.length} data-testid="button-save-attendance"
              onClick={() => guardar.mutate({ sessionId: session.id, records: gente.map((g) => ({ userId: g.id, status: marcas?.[g.id] || null })) }, { onSuccess: cerrar })}>{guardar.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}Guardar la lista</button></div>
          </>
        ),
      })}
    </VentanaLado>
  );
}
