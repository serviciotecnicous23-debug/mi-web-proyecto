import { useState } from "react";
import { Attachment } from "@/components/media/Attachment";
import { useAuth } from "@/hooks/use-auth";
import { useCourse, useCourseMaterials, useCourseSessions, useCreateEnrollment, useMyEnrollments, useMyTeacherRequests, useCreateTeacherRequest } from "@/hooks/use-users";
import { Hueco, Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import "@/components/pagina/capacitaciones.css";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2, BookOpen, Calendar, Clock, Video, FileText, Link as LinkIcon,
  Music, Presentation, GraduationCap, ExternalLink, ArrowLeft, Users, Shield, UserCircle,
} from "lucide-react";
import { COURSE_CATEGORIES, ENROLLMENT_STATUSES, MATERIAL_TYPES, TEACHER_REQUEST_STATUSES } from "@shared/schema";
import type { CourseMaterial, CourseSession } from "@shared/schema";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { isAdminRole, isTeacherOrAdminRole } from "@/lib/utils";
import { loginUrl, registroUrl } from "@/lib/login-redirect";

const materialIcons: Record<string, any> = {
  documento: FileText,
  video: Video,
  enlace: LinkIcon,
  audio: Music,
  presentacion: Presentation,
};

export default function CursoDetalle({ params }: { params: { id: string } }) {
  const courseId = parseInt(params.id);
  const { user } = useAuth();
  const { data: course, isPending, isError, refetch } = useCourse(courseId);
  const { data: sessions } = useCourseSessions(courseId, !!user);
  const { data: myEnrollments, isLoading: cargandoMisCursos } = useMyEnrollments(!!user);
  const createEnrollment = useCreateEnrollment();
  const { data: myTeacherRequests } = useMyTeacherRequests(!!user);
  const createTeacherRequest = useCreateTeacherRequest();
  const [showTeachRequestForm, setShowTeachRequestForm] = useState(false);
  const [teachMessage, setTeachMessage] = useState("");

  const myEnrollment = myEnrollments?.find((e: any) => e.courseId === courseId);
  const myTeachRequest = myTeacherRequests?.find((r: any) => r.courseId === courseId);
  const isObrero = isTeacherOrAdminRole(user?.role);
  const isTeacher = !!user && course?.teacherId === user.id;
  const isEnrolled = myEnrollment && (myEnrollment.status === "aprobado" || myEnrollment.status === "completado");
  const isAdminUser = isAdminRole(user?.role);
  const { data: materials } = useCourseMaterials(courseId, !!(isEnrolled || isTeacher || isAdminUser));

  if (courseId && isPending) {
    return (
      <Pagina ancho="ancha" className="cz cz-ficha">
        <Hueco />
      </Pagina>
    );
  }

  if (!course) {
    return (
      <Pagina className="cz">
        <Vacio icono={BookOpen} titulo="Curso no encontrado" principal>
          <Link href="/capacitaciones" className="pg-boton"><ArrowLeft aria-hidden="true" /> Volver a Capacitaciones</Link>
          {isError && <button type="button" className="pg-suave" onClick={() => void refetch()}>Intentar otra vez</button>}
        </Vacio>
      </Pagina>
    );
  }

  const maestro = (course as any).teacher;
  const estadoDeMiInscripcion = myEnrollment?.status;

  return (
    <Pagina ancho="ancha" className="cz cz-ficha">
      {user && (
        <Link href="/capacitaciones" className="pg-enlace cz-volver" data-testid="button-back-courses">
          <ArrowLeft aria-hidden="true" /> Volver a Capacitaciones
        </Link>
      )}

      {course.imageUrl && <img src={course.imageUrl} alt="" className="cz-imagen" />}
      <Portada
        icono={GraduationCap}
        titulo={<span data-no-traducir>{course.title}</span>}
        texto={COURSE_CATEGORIES[course.category as keyof typeof COURSE_CATEGORIES] || course.category}
        testId="text-course-detail-title"
      />

      <div className="cz-detalle">
        <div className="cz-que">
          {(course.description || maestro) && (
            <div className="pg-tarjeta">
              {course.description && <p className="cz-texto whitespace-pre-wrap" data-no-traducir>{course.description}</p>}
              {maestro && (
                <div className="cz-maestro">
                  <Avatar className="cz-cara">
                    <AvatarImage src={maestro.avatarUrl} />
                    <AvatarFallback>
                      {(maestro.displayName || maestro.username || "?").charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <b className="cz-titulo block" translate="no">{maestro.displayName || maestro.username}</b>
                    <p className="cz-dato"><UserCircle aria-hidden="true" /> Maestro del curso</p>
                    {maestro.bio && <p className="cz-texto mt-1 line-clamp-3" data-no-traducir>{maestro.bio}</p>}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="cz-lado">
          <section className="pg-tarjeta">
            <h2 className="pg-h2"><GraduationCap aria-hidden="true" /> Inscripción</h2>
            <div className="mt-3 grid gap-2.5">
              {cargandoMisCursos ? (
                <div className="pg-hueco min-h-12!" aria-hidden="true" />
              ) : myEnrollment ? (
                <>
                  <span
                    className="pg-chip"
                    data-tono={estadoDeMiInscripcion === "aprobado" || estadoDeMiInscripcion === "completado" ? "bien" : estadoDeMiInscripcion === "rechazado" ? "mal" : "ojo"}
                    data-testid="badge-my-enrollment-status"
                  >
                    {ENROLLMENT_STATUSES[myEnrollment.status as keyof typeof ENROLLMENT_STATUSES]}
                  </span>
                  {(myEnrollment.status === "aprobado" || myEnrollment.status === "completado") && (
                    <Link href={`/aula/${course.id}`} className="pg-boton" data-testid="button-enter-aula-detail">
                      <BookOpen aria-hidden="true" /> Entrar al Aula Virtual
                    </Link>
                  )}
                  {myEnrollment.grade && (
                    <p className="cz-texto"><span>Calificación:</span> <b className="text-(--pg-texto)">{myEnrollment.grade}</b></p>
                  )}
                  {myEnrollment.observations && (
                    <div className="cz-texto">
                      <span>Observaciones:</span>
                      <p className="text-(--pg-texto)" data-no-traducir>{myEnrollment.observations}</p>
                    </div>
                  )}
                </>
              ) : (course as any).enrollmentStatus === "closed" ? (
                <>
                  <span className="pg-chip" data-tono="mal">Inscripciones Cerradas</span>
                  <p className="cz-texto">Las inscripciones para este curso no están disponibles en este momento.</p>
                </>
              ) : (course as any).enrollmentStatus === "scheduled" ? (
                <>
                  <span className="pg-chip" data-tono="ojo">Inscripciones Programadas</span>
                  <p className="cz-texto">Las inscripciones se abrirán próximamente.</p>
                  {(course as any).enrollmentOpenDate && (
                    <p className="cz-dato">
                      <Calendar aria-hidden="true" />
                      <span>Apertura: {new Date((course as any).enrollmentOpenDate).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                    </p>
                  )}
                </>
              ) : (course as any).lleno ? (
                <div className="grid gap-2.5" data-testid="curso-lleno">
                  <span className="pg-chip" data-tono="ojo">Cupo lleno</span>
                  <p className="cz-texto">Ya no quedan lugares en este curso. Escríbenos y te avisamos cuando se abra otro.</p>
                  <Link href="/contacto" className="pg-suave">Escribirnos</Link>
                </div>
              ) : user?.isActive ? (
                <button
                  type="button"
                  className="pg-boton"
                  onClick={() => createEnrollment.mutate(course.id)}
                  disabled={createEnrollment.isPending}
                  data-testid="button-enroll-detail"
                >
                  {createEnrollment.isPending ? <Loader2 className="animate-spin" /> : <GraduationCap aria-hidden="true" />}
                  Solicitar inscripción
                </button>
              ) : !user ? (
                <div className="grid gap-2.5" data-testid="curso-sin-cuenta">
                  <Link href={registroUrl(`/capacitaciones/${course.id}`)} className="pg-boton"><GraduationCap aria-hidden="true" /> Crear mi cuenta</Link>
                  <Link href={loginUrl()} className="pg-suave">Ya tengo cuenta</Link>
                </div>
              ) : (
                <p className="cz-texto">Tu cuenta está en revisión: podrás inscribirte en las clases en vivo cuando la Administración la apruebe. La academia ya está abierta para ti.</p>
              )}

              <p className="cz-dato mt-1" data-testid="text-enrolled-count">
                <Users aria-hidden="true" /> <span>Inscritos: {course.maxStudents ? `${(course as any).ocupados ?? 0} / ${course.maxStudents}` : (course as any).enrolledCount || 0}</span>
              </p>
              {(course as any).pendingCount > 0 && (
                <p className="cz-dato" data-testid="text-pending-count">
                  <Clock aria-hidden="true" /> <span>Solicitudes pendientes: {(course as any).pendingCount}</span>
                </p>
              )}
            </div>
          </section>

          {isObrero && !isTeacher && user?.isActive && (
            <section className="pg-tarjeta">
              <h2 className="pg-h2"><Shield aria-hidden="true" /> Enseñar este curso</h2>
              <p>Como maestro del ministerio, puedes pedir enseñar este curso.</p>
              <div className="mt-3 grid gap-2.5">
                {myTeachRequest ? (
                  <>
                    <span
                      className="pg-chip"
                      data-tono={myTeachRequest.status === "aprobado" ? "bien" : myTeachRequest.status === "rechazado" ? "mal" : "ojo"}
                      data-testid="badge-teach-request-status"
                    >
                      {TEACHER_REQUEST_STATUSES[myTeachRequest.status as keyof typeof TEACHER_REQUEST_STATUSES]}
                    </span>
                    <p className="cz-texto">
                      {myTeachRequest.status === "solicitado" && "Tu solicitud está siendo revisada por el administrador."}
                      {myTeachRequest.status === "aprobado" && "Has sido aprobado como maestro de este curso."}
                      {myTeachRequest.status === "rechazado" && "Tu solicitud fue rechazada."}
                    </p>
                  </>
                ) : showTeachRequestForm ? (
                  <>
                    <Textarea
                      placeholder="Mensaje opcional: explica tu experiencia o motivación para enseñar este curso..."
                      aria-label="Mensaje"
                      value={teachMessage}
                      onChange={(e) => setTeachMessage(e.target.value)}
                      className="resize-none"
                      rows={4}
                      data-testid="textarea-teach-message"
                    />
                    <div className="cz-botones">
                      <Button
                        variant="outline"
                        onClick={() => {
                          createTeacherRequest.mutate({ courseId: course.id, message: teachMessage || undefined });
                          setShowTeachRequestForm(false);
                          setTeachMessage("");
                        }}
                        disabled={createTeacherRequest.isPending}
                        data-testid="button-submit-teach-request"
                      >
                        {createTeacherRequest.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
                        Enviar Solicitud
                      </Button>
                      <Button variant="ghost" onClick={() => { setShowTeachRequestForm(false); setTeachMessage(""); }}>
                        Cancelar
                      </Button>
                    </div>
                  </>
                ) : (
                  <button type="button" className="pg-suave" onClick={() => setShowTeachRequestForm(true)} data-testid="button-request-teach">
                    <Shield aria-hidden="true" /> Solicitar Enseñar
                  </button>
                )}
              </div>
            </section>
          )}
        </div>

        <div className="cz-clases">
          {sessions && sessions.length > 0 && (
            <section className="pg-tarjeta">
              <h2 className="pg-h2"><Calendar aria-hidden="true" /> Horario de Clases</h2>
              <div className="cz-renglones">
                {sessions.map((s: CourseSession) => (
                  <div key={s.id} className="cz-renglon" data-testid={`session-${s.id}`}>
                    <div>
                      <b data-no-traducir>{s.title}</b>
                      <p className="cz-texto">
                        <span>{new Date(s.sessionDate).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                        {s.duration ? <span className="whitespace-nowrap">{` - ${s.duration} min`}</span> : null}
                      </p>
                      {s.description && <p className="cz-texto" data-no-traducir>{s.description}</p>}
                    </div>
                    {s.isCompleted && <p className="cz-chips"><span className="pg-chip" data-tono="bien">Completada</span></p>}
                    {s.meetingUrl && isEnrolled && !s.isCompleted && (
                      <a href={s.meetingUrl} target="_blank" rel="noopener noreferrer" className="pg-suave" data-testid={`button-join-session-${s.id}`}>
                        <Video aria-hidden="true" /> Unirse
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {materials && materials.length > 0 && isEnrolled && (
            <section className="pg-tarjeta">
              <h2 className="pg-h2"><FileText aria-hidden="true" /> Materiales y Recursos</h2>
              <div className="cz-renglones">
                {materials.map((m: CourseMaterial) => {
                  const Icon = materialIcons[m.materialType] || FileText;
                  return (
                    <div key={m.id} className="cz-renglon" data-testid={`material-${m.id}`}>
                      <div>
                        <b data-no-traducir>{m.title}</b>
                        {m.description && <p className="cz-texto whitespace-pre-wrap" data-no-traducir>{m.description}</p>}
                      </div>
                      <p className="cz-dato">
                        <Icon aria-hidden="true" />
                        <span>{MATERIAL_TYPES[m.materialType as keyof typeof MATERIAL_TYPES] || m.materialType}</span>
                      </p>
                      <Attachment fileData={m.fileData} fileUrl={m.fileUrl} fileName={m.fileName} fileSize={m.fileSize} compact />
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </Pagina>
  );
}
