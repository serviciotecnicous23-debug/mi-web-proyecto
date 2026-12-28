import { useState, useRef, useEffect } from "react";
import { Attachment } from "@/components/media/Attachment";
import { RichText } from "@/components/media/RichText";
import { checkFile, ACCEPT_ALL } from "@/components/media/upload";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";
import {
  useCourse, useCourseMaterials, useCourseSessions, useMyEnrollments,
  useCourseAnnouncements, useCourseSchedule,
  useCreateCourseSession, useUpdateCourseSession, useDeleteCourseSession,
  useCreateCourseMaterial, useUpdateCourseMaterial, useDeleteCourseMaterial,
  useCreateCourseAnnouncement, useUpdateCourseAnnouncement, useDeleteCourseAnnouncement,
  useCreateCourseScheduleEntry, useUpdateCourseScheduleEntry, useDeleteCourseScheduleEntry,
  useCourseEnrollments, useLiveClassroom,
} from "@/hooks/use-users";
import { Hueco, NoLlego, Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import { useConfirmar } from "@/components/confirmar";
import "@/components/pagina/aula.css";
import { AulaAcademia } from "@/components/academia/asignaciones";
import { useAsignacionesCurso } from "@/components/academia/api";
import { Link, useLocation } from "wouter";
import { aIso, paraCampo } from "@/lib/fecha-campo";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Loader2, BookOpen, Calendar, Clock, Video, FileText, Link as LinkIcon,
  Music, Presentation, ArrowLeft, Users, Bell,
  CheckCircle2, GraduationCap, Timer, Megaphone, CalendarDays, Plus,
  Trash2, Edit3, Save, X, Pin, PinOff,
  Send, ClipboardCheck, ClipboardList,
} from "lucide-react";
import {
  COURSE_CATEGORIES, MATERIAL_TYPES, DAYS_OF_WEEK, MEETING_PLATFORMS,
  ENROLLMENT_STATUSES,
} from "@shared/schema";
import type { CourseMaterial, CourseSession, CourseScheduleEntry, CourseAnnouncement } from "@shared/schema";
import LiveClassroom from "@/components/LiveClassroom";
import { AttendanceDialog } from "@/components/planillas/AttendanceDialog";
import { isAdminRole } from "@/lib/utils";

const materialIcons: Record<string, any> = {
  documento: FileText,
  video: Video,
  enlace: LinkIcon,
  audio: Music,
  presentacion: Presentation,
};

export default function AulaVirtual({ params }: { params: { id: string } }) {
  const courseId = parseInt(params.id);
  const { user, isLoading: authLoading, preguntarOtraVez } = useAuth();
  const [, setLocation] = useLocation();
  const { data: course, isLoading, error: errorCurso, refetch: otraVezCurso } = useCourse(courseId);
  const { data: materials, isLoading: cargaMateriales, isError: fallaMateriales, refetch: otraVezMateriales } = useCourseMaterials(courseId);
  const { data: sessions, isLoading: cargaSesiones, isError: fallaSesiones, refetch: otraVezSesiones } = useCourseSessions(courseId);
  const { data: myEnrollments, isLoading: cargaInscripciones, isError: fallaInscripciones, refetch: otraVezInscripciones } = useMyEnrollments();
  const { data: announcements, isLoading: cargaAnuncios, isError: fallaAnuncios, refetch: otraVezAnuncios } = useCourseAnnouncements(courseId);
  const { data: schedule, isLoading: cargaHorario, isError: fallaHorario, refetch: otraVezHorario } = useCourseSchedule(courseId);
  // el mismo pedido que hace la sala en vivo: con la clase en vivo, el botón fuerte es el de la sala
  const { data: enVivo } = useLiveClassroom(courseId);
  const { data: enrolledStudents } = useCourseEnrollments(courseId);
  // las materias de la Academia asignadas al curso (la pestaña «Academia»)
  const academia = useAsignacionesCurso(courseId, !!user);

  // Mutations
  const createSession = useCreateCourseSession();
  const updateSession = useUpdateCourseSession();
  const deleteSession = useDeleteCourseSession();
  const createMaterial = useCreateCourseMaterial();
  const updateMaterial = useUpdateCourseMaterial();
  const deleteMaterial = useDeleteCourseMaterial();
  const createAnnouncement = useCreateCourseAnnouncement();
  const updateAnnouncement = useUpdateCourseAnnouncement();
  const deleteAnnouncement = useDeleteCourseAnnouncement();
  const createScheduleEntry = useCreateCourseScheduleEntry();
  const updateScheduleEntry = useUpdateCourseScheduleEntry();
  const deleteScheduleEntry = useDeleteCourseScheduleEntry();
  const [attendanceSession, setAttendanceSession] = useState<CourseSession | null>(null);

  // Cambiar de página en un efecto, no durante el dibujado (React lo prohíbe).
  useEffect(() => {
    if (user === null) setLocation(loginUrl());
  }, [user, setLocation]);

  if (authLoading) {
    return <Pagina><Hueco /></Pagina>;
  }
  if (user === undefined) return <Pagina><NoLlego alIntentar={preguntarOtraVez} /></Pagina>;
  if (!user) return null;

  const myEnrollment = myEnrollments?.find((e: any) => e.courseId === courseId);
  const isEnrolled = myEnrollment && (myEnrollment.status === "aprobado" || myEnrollment.status === "completado");
  const isTeacher = course?.teacherId === user?.id;
  const isAdmin = isAdminRole(user?.role);
  const canManage = isTeacher || isAdmin;
  const hasAccess = isEnrolled || isTeacher || isAdmin;

  if (isLoading || (!canManage && cargaInscripciones)) {
    return <Pagina><Hueco cuantos={3} /></Pagina>;
  }

  if (!course) {
    // sin señal el pedido ni llega: eso no es «no existe»
    if (errorCurso && errorCurso.message !== "Error al obtener curso") {
      return <Pagina><NoLlego alIntentar={otraVezCurso} /></Pagina>;
    }
    return (
      <Pagina ancho="angosta">
        <Vacio icono={BookOpen} titulo="Curso no encontrado" principal>
          <Link href="/mis-capacitaciones" className="pg-boton"><ArrowLeft aria-hidden /> Volver</Link>
        </Vacio>
      </Pagina>
    );
  }

  if (!hasAccess) {
    if (fallaInscripciones) return <Pagina><NoLlego alIntentar={otraVezInscripciones} /></Pagina>;
    return (
      <Pagina ancho="angosta">
        <Vacio icono={GraduationCap} titulo="Acceso restringido" principal>
          <p>Debes estar inscrito y aprobado en este curso para acceder al aula virtual.</p>
          <Link href={`/capacitaciones/${courseId}`} className="pg-boton"><ArrowLeft aria-hidden /> Ver detalles del curso</Link>
        </Vacio>
      </Pagina>
    );
  }

  const now = new Date();
  const upcomingSessions = sessions?.filter((s: CourseSession) => !s.isCompleted && new Date(s.sessionDate) >= now)
    .sort((a: CourseSession, b: CourseSession) => new Date(a.sessionDate).getTime() - new Date(b.sessionDate).getTime()) || [];
  const pastSessions = sessions?.filter((s: CourseSession) => s.isCompleted || new Date(s.sessionDate) < now)
    .sort((a: CourseSession, b: CourseSession) => new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime()) || [];
  const completedSessions = sessions?.filter((s: CourseSession) => s.isCompleted)?.length || 0;
  const totalSessions = sessions?.length || 0;
  const progress = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
  const terminado = myEnrollment?.status === "completado";

  const nextSession = upcomingSessions[0];
  const todayDay = now.getDay();
  const todaySchedule = schedule?.filter((s: CourseScheduleEntry) => s.dayOfWeek === todayDay && s.isActive) || [];
  const approvedStudents = enrolledStudents?.filter((e: any) => e.status === "aprobado" || e.status === "completado")?.length || 0;

  const tarjetaDeSesion = (s: CourseSession, proxima: boolean) => (
    <SessionCard
      key={s.id}
      session={s}
      isUpcoming={proxima}
      canManage={canManage}
      courseId={courseId}
      onUpdate={updateSession.mutate}
      onDelete={deleteSession.mutate}
      onAttendance={canManage ? () => setAttendanceSession(s) : undefined}
    />
  );

  return (
    <Pagina ancho="ancha" className="au" data-vivo={enVivo?.isLive ? "" : undefined}>
      <Portada icono={GraduationCap} titulo={<span data-no-traducir>{course.title}</span>} texto={<><span>Aula virtual</span>{canManage && <span> · Modo gestión</span>}</>}>
        <div className="au-datos">
          <span>{COURSE_CATEGORIES[course.category as keyof typeof COURSE_CATEGORIES] || course.category}</span>
          {canManage && <span>{isAdmin ? "Admin" : "Maestro"}</span>}
          {canManage && enrolledStudents && <span><Users aria-hidden /> {approvedStudents} estudiante(s)</span>}
        </div>
        <Link href="/mis-capacitaciones" className="pg-suave"><ArrowLeft aria-hidden /> Mis capacitaciones</Link>
        {isTeacher && <Link href="/maestro" className="pg-suave">Panel del maestro</Link>}
        {canManage && (
          <Link href={`/planillas/${courseId}`} className="pg-suave" data-testid="button-aula-planillas">
            <ClipboardList aria-hidden /> Planillas
          </Link>
        )}
      </Portada>

      <div className="pg-dos">
        <section className="pg-tarjeta au-proxima">
          <h2 className="pg-h2"><Calendar aria-hidden /> Próxima clase</h2>
          {cargaSesiones ? <p className="au-fecha">Cargando...</p> : fallaSesiones ? <p className="au-fecha">No se pudo cargar.</p> : (
            <>
              <p className="au-titulo" data-no-traducir={nextSession ? "" : undefined}>{nextSession ? nextSession.title : "Sin sesiones"}</p>
              <p className="au-fecha">
                {nextSession
                  ? new Date(nextSession.sessionDate).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })
                  : "No hay próximas clases"}
              </p>
              {nextSession?.meetingUrl && (
                <a href={nextSession.meetingUrl} target="_blank" rel="noopener noreferrer" className="pg-boton" data-todo><Video aria-hidden /> Unirse a clase</a>
              )}
            </>
          )}
        </section>

        <section className="pg-tarjeta au-avance">
          {/* El porcentaje es de clases dadas, no del alumno: quien ya completó
              el curso no debe ver "0 %" junto a "Completado". */}
          <h2 className="pg-h2"><GraduationCap aria-hidden /> {terminado ? "Completaste este curso" : "Avance del curso"}</h2>
          <p className="au-cifra">{terminado ? "100%" : `${progress}%`}</p>
          <div className="au-barra" aria-hidden="true"><i style={{ width: `${terminado ? 100 : progress}%` }} /></div>
          <p className="au-fecha">
            {totalSessions === 0
              ? "Aún no hay clases programadas"
              : `${completedSessions} de ${totalSessions} ${totalSessions === 1 ? "clase dada" : "clases dadas"}`}
          </p>
          <div className="au-quien">
            {isTeacher ? (
              <><b>Maestro</b><span>Eres el maestro de este curso</span></>
            ) : isAdmin ? (
              <><b>Administrador</b><span>Control total del curso</span></>
            ) : myEnrollment ? (
              <>
                <span className="pg-chip" data-tono="bien">{ENROLLMENT_STATUSES[myEnrollment.status as keyof typeof ENROLLMENT_STATUSES]}</span>
                {myEnrollment.grade && <span><span>Calificación:</span> <b>{myEnrollment.grade}</b></span>}
              </>
            ) : null}
          </div>
        </section>
      </div>

      {todaySchedule.length > 0 && (
        <section className="pg-tarjeta au-hoy">
          <h2 className="pg-h2"><Bell aria-hidden /> Clases de hoy</h2>
          <ul>
            {todaySchedule.map((s: CourseScheduleEntry) => (
              <li key={s.id}>
                <span>
                  <b>{s.startTime} - {s.endTime}</b>
                  {s.description && <small data-no-traducir>{s.description}</small>}
                </span>
                {s.meetingUrl && (
                  <a href={s.meetingUrl} target="_blank" rel="noopener noreferrer" className="pg-suave"><Video aria-hidden /> Unirse</a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <LiveClassroom
        courseId={courseId}
        courseTitle={course.title}
        canManage={canManage}
        userName={user?.displayName || user?.username || "Estudiante"}
        userEmail={user?.email || ""}
      />

      <Tabs defaultValue="sessions" className="au-cuerpo">
        <TabsList className="au-pestanas">
          <TabsTrigger value="sessions"><Calendar aria-hidden /> Sesiones</TabsTrigger>
          <TabsTrigger value="schedule"><CalendarDays aria-hidden /> Horario</TabsTrigger>
          <TabsTrigger value="materials"><FileText aria-hidden /> Materiales</TabsTrigger>
          {(academia.data?.puedeGestionar || (academia.data?.visible && academia.data.asignaciones.length > 0)) && (
            <TabsTrigger value="academia" data-testid="aula-tab-academia"><GraduationCap aria-hidden /> Academia</TabsTrigger>
          )}
          <TabsTrigger value="announcements">
            <Megaphone aria-hidden /> Anuncios
            {announcements && announcements.length > 0 && <span className="au-cuenta">{announcements.length}</span>}
          </TabsTrigger>
        </TabsList>

        {academia.data && (
          <TabsContent value="academia">
            <AulaAcademia d={academia.data} />
          </TabsContent>
        )}

        {/* ===== SESSIONS TAB ===== */}
        <TabsContent value="sessions" className="au-hojas">
          {canManage && (
            <CreateSessionDialog courseId={courseId} onSubmit={createSession.mutate} isPending={createSession.isPending} />
          )}
          {cargaSesiones ? <Hueco /> : fallaSesiones ? <NoLlego alIntentar={otraVezSesiones} /> : !sessions?.length ? (
            <Vacio icono={Calendar} titulo="No hay sesiones programadas aún.">
              {canManage && <p>Usa el botón "Nueva sesión" para crear la primera clase.</p>}
            </Vacio>
          ) : (
            <>
              {upcomingSessions.length > 0 && (
                <section className="pg-parte">
                  <div className="au-encabezado">
                    <h2 className="pg-h2"><Calendar aria-hidden /> Próximas clases</h2>
                    <p>{upcomingSessions.length === 1 ? "1 sesión programada" : `${upcomingSessions.length} sesiones programadas`}</p>
                  </div>
                  <div className="au-rejilla">{upcomingSessions.map((s: CourseSession) => tarjetaDeSesion(s, true))}</div>
                </section>
              )}
              {pastSessions.length > 0 && (
                <section className="pg-parte">
                  <h2 className="pg-h2"><CheckCircle2 aria-hidden /> Clases anteriores</h2>
                  <div className="au-rejilla">{pastSessions.map((s: CourseSession) => tarjetaDeSesion(s, false))}</div>
                </section>
              )}
            </>
          )}
        </TabsContent>

        {/* ===== SCHEDULE TAB ===== */}
        <TabsContent value="schedule" className="au-hojas">
          <div className="au-encabezado">
            <h2 className="pg-h2"><CalendarDays aria-hidden /> Horario semanal</h2>
            <p>Horario regular de clases para este curso</p>
          </div>
          {canManage && (
            <CreateScheduleDialog courseId={courseId} onSubmit={createScheduleEntry.mutate} isPending={createScheduleEntry.isPending} />
          )}
          {cargaHorario ? <Hueco /> : fallaHorario ? <NoLlego alIntentar={otraVezHorario} /> : schedule && schedule.length > 0 ? (
            <div className="au-rejilla">
              {[0, 1, 2, 3, 4, 5, 6].map((day) => {
                const dayEntries = schedule.filter((s: CourseScheduleEntry) => s.dayOfWeek === day && s.isActive);
                if (dayEntries.length === 0) return null;
                return (
                  <section key={day} className="pg-tarjeta au-dia" data-hoy={day === todayDay ? "" : undefined}>
                    <h3>
                      <span>{DAYS_OF_WEEK[day as keyof typeof DAYS_OF_WEEK]}</span>
                      {day === todayDay && <span className="pg-chip">Hoy</span>}
                    </h3>
                    {dayEntries.map((entry: CourseScheduleEntry) => (
                      <ScheduleEntryCard
                        key={entry.id}
                        entry={entry}
                        courseId={courseId}
                        canManage={canManage}
                        onUpdate={updateScheduleEntry.mutate}
                        onDelete={deleteScheduleEntry.mutate}
                      />
                    ))}
                  </section>
                );
              })}
            </div>
          ) : (
            <Vacio icono={CalendarDays} titulo="No hay horario semanal configurado para este curso.">
              <p>{canManage ? "Usa el botón \"Agregar horario\" para configurar las clases semanales." : "El maestro aún no ha configurado el horario."}</p>
            </Vacio>
          )}
        </TabsContent>

        {/* ===== MATERIALS TAB ===== */}
        <TabsContent value="materials" className="au-hojas">
          <div className="au-encabezado">
            <h2 className="pg-h2"><FileText aria-hidden /> Materiales y recursos</h2>
            {materials && <p>{materials.length} recurso(s) disponible(s)</p>}
          </div>
          {canManage && (
            <CreateMaterialDialog courseId={courseId} onSubmit={createMaterial.mutate} isPending={createMaterial.isPending} />
          )}
          {cargaMateriales ? <Hueco /> : fallaMateriales ? <NoLlego alIntentar={otraVezMateriales} /> : materials && materials.length > 0 ? (
            <div className="au-rejilla">
              {materials.map((m: CourseMaterial) => (
                <MaterialCard
                  key={m.id}
                  material={m}
                  courseId={courseId}
                  canManage={canManage}
                  onUpdate={updateMaterial.mutate}
                  onDelete={deleteMaterial.mutate}
                />
              ))}
            </div>
          ) : (
            <Vacio icono={FileText} titulo="No hay materiales disponibles aún.">
              {canManage && <p>Agrega documentos, videos, enlaces y más para tus estudiantes.</p>}
            </Vacio>
          )}
        </TabsContent>

        {/* ===== ANNOUNCEMENTS TAB ===== */}
        <TabsContent value="announcements" className="au-hojas">
          <div className="au-encabezado">
            <h2 className="pg-h2"><Megaphone aria-hidden /> Anuncios del curso</h2>
            <p>Comunicaciones y avisos importantes</p>
          </div>
          {canManage && (
            <CreateAnnouncementDialog courseId={courseId} onSubmit={createAnnouncement.mutate} isPending={createAnnouncement.isPending} />
          )}
          {cargaAnuncios ? <Hueco /> : fallaAnuncios ? <NoLlego alIntentar={otraVezAnuncios} /> : announcements && announcements.length > 0 ? (
            <div className="au-rejilla">
              {announcements.map((a: CourseAnnouncement & { author: { username: string; displayName: string | null } }) => (
                <AnnouncementCard
                  key={a.id}
                  announcement={a}
                  courseId={courseId}
                  canManage={canManage}
                  onUpdate={updateAnnouncement.mutate}
                  onDelete={deleteAnnouncement.mutate}
                />
              ))}
            </div>
          ) : (
            <Vacio icono={Megaphone} titulo="No hay anuncios publicados.">
              {canManage && <p>Publica un anuncio para comunicarte con tus estudiantes.</p>}
            </Vacio>
          )}
        </TabsContent>
      </Tabs>
      {canManage && (
        <AttendanceDialog
          courseId={courseId}
          session={attendanceSession}
          open={!!attendanceSession}
          onOpenChange={(open) => {
            if (!open) setAttendanceSession(null);
          }}
        />
      )}
    </Pagina>
  );
}

// ========== SESSION CARD ==========
function SessionCard({
  session, isUpcoming, canManage, courseId, onUpdate, onDelete, onAttendance,
}: {
  session: CourseSession; isUpcoming: boolean; canManage: boolean; courseId: number;
  onUpdate: (data: any) => void; onDelete: (data: any) => void;
  /** Abre "Pasar asistencia" de esta clase (solo maestro o administración). */
  onAttendance?: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(session.title);
  const [description, setDescription] = useState(session.description || "");
  const [meetingUrl, setMeetingUrl] = useState(session.meetingUrl || "");
  const [meetingPlatform, setMeetingPlatform] = useState(session.meetingPlatform || "zoom");
  const [duration, setDuration] = useState(session.duration?.toString() || "60");
  const [sessionDate, setSessionDate] = useState(
    paraCampo(session.sessionDate)
  );
  const { pedir, ventana } = useConfirmar();

  const sessionDateObj = new Date(session.sessionDate);
  const now = new Date();
  const isHappeningNow = isUpcoming && sessionDateObj <= now && session.duration
    ? now <= new Date(sessionDateObj.getTime() + session.duration * 60000)
    : false;
  const timeUntil = isUpcoming ? getTimeUntil(sessionDateObj) : null;

  const handleSave = () => {
    onUpdate({
      id: session.id,
      courseId,
      updates: {
        title, description: description || undefined,
        meetingUrl: meetingUrl || undefined,
        meetingPlatform,
        duration: parseInt(duration) || 60,
        sessionDate: aIso(sessionDate) ?? undefined,
      },
    });
    setEditing(false);
  };

  const handleToggleComplete = () => {
    onUpdate({ id: session.id, courseId, updates: { isCompleted: !session.isCompleted } });
  };

  if (editing && canManage) {
    return (
      <div className="pg-tarjeta au-editando">
        <div className="au-editando-cabeza">
          <p><Edit3 aria-hidden /> Editando sesión</p>
          <Button variant="ghost" size="icon" aria-label="Cerrar" onClick={() => setEditing(false)}><X aria-hidden /></Button>
        </div>
        <div className="pg-campos">
          <div className="au-campo">
            <Label>Título</Label>
            <Input aria-label="Título" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nombre de la sesión" />
          </div>
          <div data-par>
            <div className="au-campo">
              <Label>Fecha y hora</Label>
              <Input aria-label="Fecha y hora" type="datetime-local" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} />
            </div>
            <div className="au-campo">
              <Label>Duración (min)</Label>
              <Input aria-label="Duración (min)" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} min="15" max="480" />
            </div>
          </div>
          <div className="au-campo">
            <Label>Plataforma</Label>
            <Select value={meetingPlatform} onValueChange={setMeetingPlatform}>
              <SelectTrigger aria-label="Plataforma"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(MEETING_PLATFORMS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="au-campo">
            <Label>URL de reunión</Label>
            <Input aria-label="URL de reunión" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} placeholder="https://zoom.us/j/..." />
          </div>
          <div className="au-campo">
            <Label>Descripción</Label>
            <Textarea aria-label="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descripción de la sesión..." rows={2} />
          </div>
        </div>
        <div className="au-acciones">
          <Button onClick={handleSave}><Save aria-hidden /> Guardar</Button>
          <Button variant="outline" onClick={() => setEditing(false)}>Cancelar</Button>
        </div>
      </div>
    );
  }

  return (
    <article className="pg-tarjeta au-sesion" data-vivo={isHappeningNow ? "" : undefined}>
      <div className="au-chips">
        {isHappeningNow && <span className="pg-chip" data-tono="mal">En vivo</span>}
        {session.isCompleted && <span className="pg-chip" data-tono="bien">Completada</span>}
        {isUpcoming && timeUntil && !isHappeningNow && <span className="pg-chip">{timeUntil}</span>}
      </div>
      <h3 data-no-traducir>{session.title}</h3>
      <p className="au-fecha">
        {sessionDateObj.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
      </p>
      <p className="au-meta">
        {session.duration && <span><Timer aria-hidden /> Duración: {session.duration} min</span>}
        {session.meetingPlatform && <span><Video aria-hidden /> {MEETING_PLATFORMS[session.meetingPlatform as keyof typeof MEETING_PLATFORMS] || session.meetingPlatform}</span>}
      </p>
      {session.description && <p className="au-nota" data-no-traducir>{session.description}</p>}
      {session.meetingUrl && (isUpcoming || isHappeningNow) && (
        <a href={session.meetingUrl} target="_blank" rel="noopener noreferrer" className="pg-suave au-unirse" data-todo>
          <Video aria-hidden /> {isHappeningNow ? "Unirse ahora" : "Enlace"}
        </a>
      )}
      {canManage && (
        <div className="au-acciones au-gestion">
          {onAttendance && (
            <Button variant="outline" onClick={onAttendance} title="Pasar asistencia" data-testid={`button-aula-attendance-${session.id}`}>
              <ClipboardCheck aria-hidden /> Asistencia
            </Button>
          )}
          <Button variant="ghost" onClick={handleToggleComplete} aria-pressed={!!session.isCompleted}>
            <CheckCircle2 aria-hidden /> {session.isCompleted ? "Marcar como pendiente" : "Marcar como completada"}
          </Button>
          <Button variant="ghost" onClick={() => setEditing(true)}><Edit3 aria-hidden /> Editar</Button>
          <Button variant="ghost" data-borrar onClick={() => pedir({ titulo: "¿Eliminar esta sesión?", detalle: "No se puede deshacer.", boton: "Sí, eliminar", accion: () => onDelete({ id: session.id, courseId }) })}>
            <Trash2 aria-hidden /> Eliminar
          </Button>
        </div>
      )}
      {ventana}
    </article>
  );
}

// ========== CREATE SESSION DIALOG ==========
function CreateSessionDialog({ courseId, onSubmit, isPending }: { courseId: number; onSubmit: (data: any) => void; isPending: boolean }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [duration, setDuration] = useState("60");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [meetingPlatform, setMeetingPlatform] = useState("zoom");

  const handleSubmit = () => {
    if (!title.trim() || !sessionDate) return;
    onSubmit({
      courseId, title: title.trim(),
      description: description.trim() || undefined,
      sessionDate: aIso(sessionDate) ?? sessionDate,
      duration: parseInt(duration) || 60,
      meetingUrl: meetingUrl.trim() || undefined,
      meetingPlatform,
    });
    setTitle(""); setDescription(""); setSessionDate(""); setDuration("60"); setMeetingUrl(""); setMeetingPlatform("zoom");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="au-crear"><Plus aria-hidden /> Nueva sesión</Button>
      </DialogTrigger>
      <DialogContent className="pg-ventana au-ventana max-w-lg">
        <DialogHeader>
          <DialogTitle>Crear nueva sesión</DialogTitle>
          <DialogDescription>Programa una nueva clase para el curso</DialogDescription>
        </DialogHeader>
        <div className="pg-campos">
          <div className="au-campo">
            <Label>Título *</Label>
            <Input aria-label="Título" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej: Clase 1 - Introducción" />
          </div>
          <div data-par>
            <div className="au-campo">
              <Label>Fecha y hora *</Label>
              <Input aria-label="Fecha y hora" type="datetime-local" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} />
            </div>
            <div className="au-campo">
              <Label>Duración (min)</Label>
              <Input aria-label="Duración (min)" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} min="15" max="480" />
            </div>
          </div>
          <div data-par>
            <div className="au-campo">
              <Label>Plataforma</Label>
              <Select value={meetingPlatform} onValueChange={setMeetingPlatform}>
                <SelectTrigger aria-label="Plataforma"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(MEETING_PLATFORMS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="au-campo">
              <Label>URL de reunión</Label>
              <Input aria-label="URL de reunión" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} placeholder="https://zoom.us/j/..." />
            </div>
          </div>
          <div className="au-campo">
            <Label>Descripción</Label>
            <Textarea aria-label="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descripción de la sesión..." rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={!title.trim() || !sessionDate || isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
            <span>Crear sesión</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ========== SCHEDULE ENTRY CARD ==========
function ScheduleEntryCard({
  entry, courseId, canManage, onUpdate, onDelete,
}: {
  entry: CourseScheduleEntry; courseId: number; canManage: boolean;
  onUpdate: (data: any) => void; onDelete: (data: any) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [startTime, setStartTime] = useState(entry.startTime);
  const [endTime, setEndTime] = useState(entry.endTime);
  const [specificDate, setSpecificDate] = useState(entry.specificDate || "");
  const [description, setDescription] = useState(entry.description || "");
  const [meetingUrl, setMeetingUrl] = useState(entry.meetingUrl || "");
  const [meetingPlatform, setMeetingPlatform] = useState(entry.meetingPlatform || "zoom");
  const { pedir, ventana } = useConfirmar();

  const handleSave = () => {
    onUpdate({
      id: entry.id, courseId,
      updates: {
        startTime, endTime,
        specificDate: specificDate || undefined,
        description: description || undefined,
        meetingUrl: meetingUrl || undefined,
        meetingPlatform,
      },
    });
    setEditing(false);
  };

  if (editing && canManage) {
    return (
      <div className="au-editando au-editando-dentro">
        <div className="au-editando-cabeza">
          <p><Edit3 aria-hidden /> Editando horario</p>
          <Button variant="ghost" size="icon" aria-label="Cerrar" onClick={() => setEditing(false)}><X aria-hidden /></Button>
        </div>
        <div className="pg-campos">
          <div className="au-dos-horas">
            <div className="au-campo">
              <Label>Hora de inicio</Label>
              <Input aria-label="Hora de inicio" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div className="au-campo">
              <Label>Hora de fin</Label>
              <Input aria-label="Hora de fin" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
          <div className="au-campo">
            <Label>Fecha específica</Label>
            <Input aria-label="Fecha específica" type="date" value={specificDate} onChange={(e) => setSpecificDate(e.target.value)} />
          </div>
          <div className="au-campo">
            <Label>Plataforma</Label>
            <Select value={meetingPlatform} onValueChange={setMeetingPlatform}>
              <SelectTrigger aria-label="Plataforma"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(MEETING_PLATFORMS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="au-campo">
            <Label>URL de reunión</Label>
            <Input aria-label="URL de reunión" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="au-campo">
            <Label>Descripción</Label>
            <Input aria-label="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descripción..." />
          </div>
        </div>
        <div className="au-acciones">
          <Button onClick={handleSave}><Save aria-hidden /> Guardar</Button>
          <Button variant="outline" onClick={() => setEditing(false)}>Cancelar</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="au-hora">
      <p className="au-titulo"><Clock aria-hidden /> {entry.startTime} - {entry.endTime}</p>
      {(entry.specificDate || entry.description) && (
        <p className="au-meta">
          {entry.specificDate && <span className="pg-chip">{entry.specificDate}</span>}
          {entry.description && <span data-no-traducir>{entry.description}</span>}
        </p>
      )}
      {entry.meetingUrl && (
        <a href={entry.meetingUrl} target="_blank" rel="noopener noreferrer" className="pg-suave" data-todo>
          <Video aria-hidden />
          {MEETING_PLATFORMS[entry.meetingPlatform as keyof typeof MEETING_PLATFORMS] || "Enlace"}
        </a>
      )}
      {canManage && (
        <div className="au-acciones au-gestion">
          <Button variant="ghost" onClick={() => setEditing(true)}><Edit3 aria-hidden /> Editar</Button>
          <Button variant="ghost" data-borrar onClick={() => pedir({ titulo: "¿Eliminar este horario?", detalle: "No se puede deshacer.", boton: "Sí, eliminar", accion: () => onDelete({ id: entry.id, courseId }) })}>
            <Trash2 aria-hidden /> Eliminar
          </Button>
        </div>
      )}
      {ventana}
    </div>
  );
}

// ========== CREATE SCHEDULE DIALOG ==========
function CreateScheduleDialog({ courseId, onSubmit, isPending }: { courseId: number; onSubmit: (data: any) => void; isPending: boolean }) {
  const [open, setOpen] = useState(false);
  const [dayOfWeek, setDayOfWeek] = useState("1");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [specificDate, setSpecificDate] = useState("");
  const [description, setDescription] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [meetingPlatform, setMeetingPlatform] = useState("zoom");

  const handleSubmit = () => {
    onSubmit({
      courseId,
      dayOfWeek: parseInt(dayOfWeek),
      startTime, endTime,
      specificDate: specificDate || undefined,
      description: description.trim() || undefined,
      meetingUrl: meetingUrl.trim() || undefined,
      meetingPlatform,
    });
    setDayOfWeek("1"); setStartTime("09:00"); setEndTime("10:00"); setSpecificDate(""); setDescription(""); setMeetingUrl(""); setMeetingPlatform("zoom");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="au-crear"><Plus aria-hidden /> Agregar horario</Button>
      </DialogTrigger>
      <DialogContent className="pg-ventana au-ventana max-w-md">
        <DialogHeader>
          <DialogTitle>Agregar horario semanal</DialogTitle>
          <DialogDescription>Configura un horario recurrente de clase</DialogDescription>
        </DialogHeader>
        <div className="pg-campos">
          <div className="au-campo">
            <Label>Día de la semana *</Label>
            <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
              <SelectTrigger aria-label="Día de la semana"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(DAYS_OF_WEEK).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="au-campo">
            <Label>Fecha específica</Label>
            <Input aria-label="Fecha específica" type="date" value={specificDate} onChange={(e) => setSpecificDate(e.target.value)} />
            <p className="au-ayuda">Opcional: fecha exacta para este horario</p>
          </div>
          <div className="au-dos-horas">
            <div className="au-campo">
              <Label>Hora de inicio *</Label>
              <Input aria-label="Hora de inicio" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div className="au-campo">
              <Label>Hora de fin *</Label>
              <Input aria-label="Hora de fin" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
          <div data-par>
            <div className="au-campo">
              <Label>Plataforma</Label>
              <Select value={meetingPlatform} onValueChange={setMeetingPlatform}>
                <SelectTrigger aria-label="Plataforma"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(MEETING_PLATFORMS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="au-campo">
              <Label>URL de reunión</Label>
              <Input aria-label="URL de reunión" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>
          <div className="au-campo">
            <Label>Descripción</Label>
            <Input aria-label="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ej: Clase principal, Taller práctico..." />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
            Agregar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ========== MATERIAL CARD ==========
function MaterialCard({
  material, courseId, canManage, onUpdate, onDelete,
}: {
  material: CourseMaterial; courseId: number; canManage: boolean;
  onUpdate: (data: any) => void; onDelete: (data: any) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(material.title);
  const [description, setDescription] = useState(material.description || "");
  const [fileUrl, setFileUrl] = useState(material.fileUrl || "");
  const [fileDataBase64, setFileDataBase64] = useState<string | null>(material.fileData || null);
  const [uploadMode, setUploadMode] = useState<"enlace" | "archivo">("enlace");
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState(material.fileName || "");
  const [uploadedFileSize, setUploadedFileSize] = useState<number | null>(material.fileSize || null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [materialType, setMaterialType] = useState(material.materialType);
  const { pedir, ventana } = useConfirmar();
  const Icon = materialIcons[material.materialType] || FileText;

  const handleSave = () => {
    onUpdate({
      id: material.id, courseId,
      updates: {
        title, description: description || undefined,
        fileUrl: uploadMode === "enlace" ? fileUrl || undefined : fileUrl,
        fileName: uploadMode === "archivo" ? uploadedFileName : undefined,
        fileSize: uploadMode === "archivo" ? uploadedFileSize : undefined,
        fileData: uploadMode === "archivo" ? fileDataBase64 : undefined,
        materialType,
      },
    });
    setEditing(false);
  };

  if (editing && canManage) {
    return (
      <div className="pg-tarjeta au-editando">
        <div className="au-editando-cabeza">
          <p><Edit3 aria-hidden /> Editando material</p>
          <Button variant="ghost" size="icon" aria-label="Cerrar" onClick={() => setEditing(false)}><X aria-hidden /></Button>
        </div>
        <div className="pg-campos">
          <div className="au-campo">
            <Label>Título</Label>
            <Input aria-label="Título" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título del material" />
          </div>
          <div className="au-campo">
            <Label>Tipo</Label>
            <Select value={materialType} onValueChange={setMaterialType}>
              <SelectTrigger aria-label="Tipo"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(MATERIAL_TYPES).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="au-campo">
            <Label>URL del recurso</Label>
            <Input aria-label="URL del recurso" value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="au-campo">
            <Label>Descripción</Label>
            <Textarea aria-label="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descripción del material..." rows={2} />
          </div>
        </div>
        <div className="au-acciones">
          <Button onClick={handleSave}><Save aria-hidden /> Guardar</Button>
          <Button variant="outline" onClick={() => setEditing(false)}>Cancelar</Button>
        </div>
      </div>
    );
  }

  return (
    <article className="pg-tarjeta au-material">
      <div className="au-material-cabeza">
        <i aria-hidden="true"><Icon /></i>
        <div>
          <h3 data-no-traducir>{material.title}</h3>
          <span className="pg-chip">{MATERIAL_TYPES[material.materialType as keyof typeof MATERIAL_TYPES] || material.materialType}</span>
        </div>
      </div>
      {material.description && <p className="au-nota whitespace-pre-wrap" data-no-traducir>{material.description}</p>}
      <Attachment fileData={material.fileData} fileUrl={material.fileUrl} fileName={material.fileName} fileSize={material.fileSize} />
      {canManage && (
        <div className="au-acciones au-gestion">
          <Button variant="ghost" onClick={() => setEditing(true)}><Edit3 aria-hidden /> Editar</Button>
          <Button variant="ghost" data-borrar onClick={() => pedir({ titulo: "¿Eliminar este material?", detalle: "No se puede deshacer.", boton: "Sí, eliminar", accion: () => onDelete({ id: material.id, courseId }) })}>
            <Trash2 aria-hidden /> Eliminar
          </Button>
        </div>
      )}
      {ventana}
    </article>
  );
}

// ========== CREATE MATERIAL DIALOG ==========
function CreateMaterialDialog({ courseId, onSubmit, isPending }: { courseId: number; onSubmit: (data: any) => void; isPending: boolean }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileDataBase64, setFileDataBase64] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<"enlace" | "archivo">("enlace");
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploadedFileSize, setUploadedFileSize] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [materialType, setMaterialType] = useState("documento");

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
      courseId, title: title.trim(),
      description: description.trim() || undefined,
      fileUrl: fileUrl ? (uploadMode === "enlace" ? fileUrl.trim() : fileUrl) : undefined,
      fileName: uploadedFileName || undefined,
      fileSize: uploadedFileSize || undefined,
      fileData: fileDataBase64 || undefined,
      materialType,
    });
    setTitle(""); setDescription(""); setFileUrl(""); setFileDataBase64(null);
    setUploadMode("enlace"); setUploadedFileName(""); setUploadedFileSize(null);
    setMaterialType("documento");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="au-crear"><Plus aria-hidden /> Agregar material</Button>
      </DialogTrigger>
      <DialogContent className="pg-ventana au-ventana max-w-lg">
        <DialogHeader>
          <DialogTitle>Agregar material</DialogTitle>
          <DialogDescription>Agrega un recurso para tus estudiantes</DialogDescription>
        </DialogHeader>
        <div className="pg-campos">
          <div data-par>
            <div className="au-campo">
              <Label>Título *</Label>
              <Input aria-label="Título" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nombre del material" />
            </div>
            <div className="au-campo">
              <Label>Tipo</Label>
              <Select value={materialType} onValueChange={setMaterialType}>
                <SelectTrigger aria-label="Tipo"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(MATERIAL_TYPES).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="au-campo">
            <Label>Modo de subida</Label>
            <Select value={uploadMode} onValueChange={v => setUploadMode(v as "enlace"|"archivo")}>
              <SelectTrigger aria-label="Modo de subida"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="enlace">Usar enlace</SelectItem>
                <SelectItem value="archivo">Subir archivo</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {uploadMode === "enlace" ? (
            <div className="au-campo">
              <Label>URL del recurso</Label>
              <Input aria-label="URL del recurso" value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="https://drive.google.com/... o enlace directo" />
            </div>
          ) : (
            <div className="au-campo">
              <Label>Archivo</Label>
              <Input aria-label="Archivo"
                type="file"
                accept={ACCEPT_ALL}
                ref={fileInputRef}
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  {

                    const problem = checkFile(f);

                    if (problem) {

                      toast({ title: "No se puede subir", description: problem, variant: "destructive" });

                      return;

                    }

                  }
                  setUploadingFile(true);
                  try {
                    const formData = new FormData();
                    formData.append("file", f);
                    const res = await fetch("/api/upload/library-file", { method: "POST", body: formData, credentials: "include" });
                    if (!res.ok) throw new Error("Error al subir archivo");
                    const data = await res.json();
                    setFileDataBase64(data.fileData || null);
                    setFileUrl(data.fileData ? "uploaded" : data.fileUrl);
                    setUploadedFileName(f.name);
                    setUploadedFileSize(f.size);
                    toast({ title: "Archivo subido", description: f.name });
                  } catch (err: any) {
                    toast({ title: "Error", description: err.message, variant: "destructive" });
                  } finally {
                    setUploadingFile(false);
                  }
                }}
              />
              {uploadingFile && <p className="au-ayuda">Cargando...</p>}
              {fileUrl && (
                <div className="au-adjunto">
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="pg-enlace" data-no-traducir>
                    {uploadedFileName || fileUrl}
                  </a>
                  <Button size="icon" variant="ghost" onClick={() => {
                    setFileUrl(""); setFileDataBase64(null); setUploadedFileName(""); setUploadedFileSize(null);
                  }} title="Eliminar adjunto" aria-label="Eliminar adjunto">
                    <X aria-hidden />
                  </Button>
                </div>
              )}
            </div>
          )}
          <div className="au-campo">
            <Label>Descripción</Label>
            <Textarea aria-label="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descripción breve del material..." rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={!title.trim() || isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
            Agregar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ========== ANNOUNCEMENT CARD ==========
function AnnouncementCard({
  announcement, courseId, canManage, onUpdate, onDelete,
}: {
  announcement: CourseAnnouncement & { author: { username: string; displayName: string | null } };
  courseId: number; canManage: boolean;
  onUpdate: (data: any) => void; onDelete: (data: any) => void;
}) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(announcement.title);
  const [content, setContent] = useState(announcement.content);
  const [editFileUrl, setEditFileUrl] = useState(announcement.fileUrl || "");
  const [editFileName, setEditFileName] = useState(announcement.fileName || "");
  const [editFileSize, setEditFileSize] = useState<number | null>(announcement.fileSize || null);
  const [editFileData, setEditFileData] = useState<string | null>(announcement.fileData || null);
  const [editUploadingFile, setEditUploadingFile] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  const { pedir, ventana } = useConfirmar();

  const handleSave = () => {
    onUpdate({
      id: announcement.id, courseId,
      updates: { title, content,
        fileUrl: editFileUrl || undefined,
        fileName: editFileName || undefined,
        fileSize: editFileSize || undefined,
        fileData: editFileData || undefined,
      },
    });
    setEditing(false);
  };

  const handleTogglePin = () => {
    onUpdate({
      id: announcement.id, courseId,
      updates: { isPinned: !announcement.isPinned },
    });
  };

  if (editing && canManage) {
    return (
      <div className="pg-tarjeta au-editando">
        <div className="au-editando-cabeza">
          <p><Edit3 aria-hidden /> Editando anuncio</p>
          <Button variant="ghost" size="icon" aria-label="Cerrar" onClick={() => setEditing(false)}><X aria-hidden /></Button>
        </div>
        <div className="pg-campos">
        <div className="au-campo">
          <Label>Título</Label>
          <Input aria-label="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="au-campo">
          <Label>Contenido</Label>
          <Textarea aria-label="Contenido" value={content} onChange={(e) => setContent(e.target.value)} rows={4} />
        </div>
        <div className="au-campo">
          <Label>Adjuntar archivo</Label>
          <Input aria-label="Adjuntar archivo"
            type="file"
            ref={editFileInputRef}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              {
                const problem = checkFile(f);
                if (problem) {
                  toast({ title: "No se puede subir", description: problem, variant: "destructive" });
                  return;
                }
              }
              setEditUploadingFile(true);
              try {
                const formData = new FormData();
                formData.append("file", f);
                const res = await fetch("/api/upload/library-file", { method: "POST", body: formData, credentials: "include" });
                if (!res.ok) throw new Error("Error al subir archivo");
                const data = await res.json();
                setEditFileData(data.fileData || null);
                setEditFileUrl(data.fileData ? "uploaded" : data.fileUrl);
                setEditFileName(f.name);
                setEditFileSize(f.size);
                toast({ title: "Archivo subido", description: f.name });
              } catch (err: any) {
                toast({ title: "Error", description: err.message, variant: "destructive" });
              } finally {
                setEditUploadingFile(false);
              }
            }}
          />
          {editUploadingFile && <p className="au-ayuda">Cargando...</p>}
        </div>
        {editFileUrl && (
          <p className="au-adjunto">
            <a href={editFileUrl} target="_blank" rel="noopener noreferrer" className="pg-enlace" data-no-traducir>
              {editFileName || editFileUrl}
            </a>
          </p>
        )}
        </div>
        <div className="au-acciones">
          <Button onClick={handleSave}><Save aria-hidden /> Guardar</Button>
          <Button variant="outline" onClick={() => setEditing(false)}>Cancelar</Button>
        </div>
      </div>
    );
  }

  return (
    <article className="pg-tarjeta au-anuncio" data-fijado={announcement.isPinned ? "" : undefined}>
      {announcement.isPinned && <span className="pg-chip"><Pin aria-hidden /> Fijado</span>}
      <h3 data-no-traducir>{announcement.title}</h3>
      <div data-no-traducir><RichText text={announcement.content} className="au-texto" /></div>
      <Attachment fileData={announcement.fileData} fileUrl={announcement.fileUrl} fileName={announcement.fileName} fileSize={announcement.fileSize} />
      <p className="au-firma">
        <b translate="no">{announcement.author.displayName || announcement.author.username}</b>
        {announcement.createdAt && <span>{new Date(announcement.createdAt).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>}
      </p>
      {canManage && (
        <div className="au-acciones au-gestion">
          <Button variant="ghost" onClick={handleTogglePin}>
            {announcement.isPinned ? <PinOff aria-hidden /> : <Pin aria-hidden />} {announcement.isPinned ? "Desfijar" : "Fijar"}
          </Button>
          <Button variant="ghost" onClick={() => setEditing(true)}><Edit3 aria-hidden /> Editar</Button>
          <Button variant="ghost" data-borrar onClick={() => pedir({ titulo: "¿Eliminar este anuncio?", detalle: "No se puede deshacer.", boton: "Sí, eliminar", accion: () => onDelete({ id: announcement.id, courseId }) })}>
            <Trash2 aria-hidden /> Eliminar
          </Button>
        </div>
      )}
      {ventana}
    </article>
  );
}

// ========== CREATE ANNOUNCEMENT DIALOG ==========
function CreateAnnouncementDialog({ courseId, onSubmit, isPending }: { courseId: number; onSubmit: (data: any) => void; isPending: boolean }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [fileUrl, setFileUrl] = useState("");
  const [fileDataBase64, setFileDataBase64] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploadedFileSize, setUploadedFileSize] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    if (!title.trim() || !content.trim()) return;
    onSubmit({
      courseId, title: title.trim(),
      content: content.trim(),
      isPinned,
      fileUrl: fileUrl || undefined,
      fileName: uploadedFileName || undefined,
      fileSize: uploadedFileSize || undefined,
      fileData: fileDataBase64 || undefined,
    });
    setTitle(""); setContent(""); setIsPinned(false);
    setFileUrl(""); setFileDataBase64(null); setUploadedFileName(""); setUploadedFileSize(null);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="au-crear"><Plus aria-hidden /> Nuevo anuncio</Button>
      </DialogTrigger>
      <DialogContent className="pg-ventana au-ventana max-w-lg">
        <DialogHeader>
          <DialogTitle>Publicar anuncio</DialogTitle>
          <DialogDescription>Comunica algo importante a tus estudiantes</DialogDescription>
        </DialogHeader>
        <div className="pg-campos">
          <div className="au-campo">
            <Label>Título *</Label>
            <Input aria-label="Título" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título del anuncio" />
          </div>
          <div className="au-campo">
            <Label>Contenido *</Label>
            <Textarea aria-label="Contenido" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Escribe el contenido del anuncio..." rows={4} />
          </div>
          <div className="au-campo">
            <Label>Adjuntar archivo</Label>
            <Input aria-label="Adjuntar archivo"
              type="file"
              ref={fileInputRef}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                {
                  const problem = checkFile(f);
                  if (problem) {
                    toast({ title: "No se puede subir", description: problem, variant: "destructive" });
                    return;
                  }
                }
                setUploadingFile(true);
                try {
                  const formData = new FormData();
                  formData.append("file", f);
                  const res = await fetch("/api/upload/library-file", { method: "POST", body: formData, credentials: "include" });
                  if (!res.ok) throw new Error("Error al subir archivo");
                  const data = await res.json();
                  setFileDataBase64(data.fileData || null);
                  setFileUrl(data.fileData ? "uploaded" : data.fileUrl);
                  setUploadedFileName(f.name);
                  setUploadedFileSize(f.size);
                  toast({ title: "Archivo subido", description: f.name });
                } catch (err: any) {
                  toast({ title: "Error", description: err.message, variant: "destructive" });
                } finally {
                  setUploadingFile(false);
                }
              }}
            />
            {uploadingFile && <p className="au-ayuda">Cargando...</p>}
          </div>
          {fileUrl && (
            <p className="au-adjunto">
              <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="pg-enlace" data-no-traducir>
                {uploadedFileName || fileUrl}
              </a>
            </p>
          )}
          <div className="pg-opcion au-fijar">
            <Switch checked={isPinned} onCheckedChange={setIsPinned} id="pin-switch" />
            <Label htmlFor="pin-switch" className="cursor-pointer">Fijar anuncio (aparece primero)</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={!title.trim() || !content.trim() || isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Send className="w-4 h-4 mr-1" />}
            Publicar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ========== UTILITY ==========
function getTimeUntil(date: Date): string | null {
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const n = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`;
  if (days > 0) return `En ${n(days, "día", "días")} y ${n(hours, "hora", "horas")}`;
  if (hours > 0) return `En ${n(hours, "hora", "horas")} y ${n(minutes, "minuto", "minutos")}`;
  return `En ${n(minutes, "minuto", "minutos")}`;
}
