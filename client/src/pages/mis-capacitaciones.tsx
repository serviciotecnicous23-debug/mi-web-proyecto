import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";
import { useMyEnrollments, useDeleteEnrollment } from "@/hooks/use-users";
import { useLocation, Link } from "wouter";
import { BookOpen, ChevronRight, GraduationCap, X } from "lucide-react";
import { useConfirmar } from "@/components/confirmar";
import { Hueco, NoLlego, Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import { COURSE_CATEGORIES, ENROLLMENT_STATUSES } from "@shared/schema";

/** Las inscripciones, en el orden en que sirven: donde se está estudiando, lo que espera respuesta y lo que ya pasó. */
const GRUPOS = [
  { estado: "aprobado", titulo: "Cursos activos", tono: "bien" },
  { estado: "solicitado", titulo: "Pendientes de aprobación", tono: "ojo" },
  { estado: "completado", titulo: "Completados", tono: "bien" },
  { estado: "rechazado", titulo: "Rechazados", tono: "mal" },
] as const;

export default function MisCapacitaciones() {
  const { user, isLoading: authLoading, preguntarOtraVez } = useAuth();
  const [, setLocation] = useLocation();
  const { data: enrollments, isLoading, refetch } = useMyEnrollments();
  const deleteEnrollment = useDeleteEnrollment();
  const { pedir, ventana } = useConfirmar();

  // Cambiar de página en un efecto, no durante el dibujado (React lo prohíbe).
  useEffect(() => {
    if (user === null) setLocation(loginUrl());
  }, [user, setLocation]);

  if (user === null) return null;
  const cancelar = (e: any) => pedir({
    titulo: "¿Cancelar tu solicitud?", detalle: "Puedes volver a pedir el curso cuando quieras.", boton: "Sí, cancelar", cancelar: "No, dejarla",
    accion: () => deleteEnrollment.mutate({ id: e.id, courseId: e.courseId }),
  });

  return (
    <Pagina>
      <Portada icono={GraduationCap} titulo="Mis capacitaciones" texto="Gestiona tus inscripciones y revisa tu progreso" testId="text-mis-capacitaciones-title">
        <Link href="/capacitaciones" className="pg-boton" data-testid="button-explore-courses"><BookOpen aria-hidden /> Explorar cursos</Link>
      </Portada>

      {authLoading || isLoading ? <Hueco /> : !enrollments ? (
        <NoLlego alIntentar={user ? refetch : preguntarOtraVez} />
      ) : !enrollments.length ? (
        <Vacio icono={GraduationCap} titulo="Aún no te has inscrito en ningún curso." />
      ) : GRUPOS.map(({ estado, titulo, tono }) => {
        const suyas = enrollments.filter((e: any) => e.status === estado);
        return suyas.length > 0 && (
          <section key={estado} className="pg-parte">
            <h2 className="pg-h2">{titulo} <span className="font-semibold text-(--pg-texto-2)">{suyas.length}</span></h2>
            {suyas.map((e: any) => (
              <article key={e.id} className="pg-tarjeta" data-testid={`card-enrollment-${e.id}`}>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  <span className="pg-chip" data-tono={tono}>{ENROLLMENT_STATUSES[e.status as keyof typeof ENROLLMENT_STATUSES]}</span>
                  <span className="pg-chip">{COURSE_CATEGORIES[e.course.category as keyof typeof COURSE_CATEGORIES] || e.course.category}</span>
                </div>
                <h3 className="text-[18px]/6 font-extrabold wrap-anywhere">{e.course.title}</h3>
                {e.course.description && <p className="mt-1 line-clamp-2">{e.course.description}</p>}
                {e.grade && <p className="mt-2"><span>Calificación:</span> <b className="text-(--pg-texto)">{e.grade}</b></p>}
                {e.observations && <p className="mt-1"><span>Observaciones:</span> {e.observations}</p>}
                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  {(estado === "aprobado" || estado === "completado") && (
                    <Link href={`/aula/${e.courseId}`} className="pg-boton" data-testid={`button-enter-aula-${e.id}`}><BookOpen aria-hidden /> Aula virtual</Link>
                  )}
                  <Link href={`/capacitaciones/${e.courseId}`} className="pg-suave" data-testid={`button-goto-course-${e.id}`}>Ver el curso <ChevronRight aria-hidden /></Link>
                  {estado === "solicitado" && (
                    <button type="button" className="pg-suave" data-tono="mal" disabled={deleteEnrollment.isPending} onClick={() => cancelar(e)} data-testid={`button-cancel-enrollment-${e.id}`}><X aria-hidden /> Cancelar</button>
                  )}
                </div>
              </article>
            ))}
          </section>
        );
      })}
      {ventana}
    </Pagina>
  );
}
