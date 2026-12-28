import { useState, useRef, useEffect } from "react";
import { RichText } from "@/components/media/RichText";
import { Attachment } from "@/components/media/Attachment";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";
import { isAdminRole, isTeacherOrAdminRole } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  useCourses, useCreateEnrollment, useMyEnrollments,
  useCarteleraAnnouncements, useCreateCarteleraAnnouncement,
  useUpdateCarteleraAnnouncement, useDeleteCarteleraAnnouncement,
  useAllCourseAnnouncements, useAllUpcomingSessions,
  useAllSchedules, useCarteleraStats,
} from "@/hooks/use-users";
import { Hueco, NoLlego, Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import "@/components/pagina/capacitaciones.css";
import { useConfirmar } from "@/components/confirmar";
import { PestanasClases } from "@/components/academia/pestanas-clases";
import { useAcademiaVisible } from "@/lib/academia-visible";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2, Search, BookOpen, Users, Clock, GraduationCap,
  Megaphone, CalendarDays, LayoutDashboard, Plus, Pin, Trash2,
  Video, ArrowRight, Bell, Calendar, CheckCircle, AlertTriangle,
  Pencil, X,
} from "lucide-react";
import { COURSE_CATEGORIES, ENROLLMENT_STATUSES, CARTELERA_CATEGORIES, DAYS_OF_WEEK, MEETING_PLATFORMS } from "@shared/schema";
import type { Course } from "@shared/schema";
import { useLocation } from "wouter";

export default function Capacitaciones() {
  const { user, isLoading: authLoading, preguntarOtraVez } = useAuth();
  const conLaAcademia = useAcademiaVisible();
  const [, navigate] = useLocation();
  // Abre en "Cursos" (a eso viene un miembro, como en Classroom o Coursera); ?tab= abre
  // otra pestaña (por ejemplo, un aviso de la cartelera).
  const [activeTab, setActiveTab] = useState(() => {
    const tab = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("tab") : null;
    return tab && ["cartelera", "cursos", "sesiones", "horarios"].includes(tab) ? tab : "cursos";
  });
  const [lastSeen, setLastSeen] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("cartelera_last_seen") || "";
    }
    return "";
  });
  const { data: carteleraAnns } = useCarteleraAnnouncements();

  // Solo miembros con sesión. Se espera a saber si hay sesión: antes mandaba a
  // /login mientras cargaba y, como sí había sesión, de ahí a la portada.
  useEffect(() => {
    if (user === null) navigate(loginUrl());
  }, [user, navigate]);

  if (!user) {
    return (
      <Pagina ancho="ancha" className="cz">
        {user === undefined && !authLoading ? <NoLlego alIntentar={preguntarOtraVez} /> : <Hueco />}
      </Pagina>
    );
  }

  const isAdmin = isAdminRole(user.role);
  const isTeacher = isTeacherOrAdminRole(user.role);
  const canManage = isTeacher;
  const unseen = carteleraAnns?.some((a: any) => !lastSeen || new Date(a.createdAt) > new Date(lastSeen));

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === "cartelera" && carteleraAnns?.length) {
      const latest = carteleraAnns[0].createdAt;
      setLastSeen(latest);
      if (typeof window !== "undefined") {
        localStorage.setItem("cartelera_last_seen", latest);
      }
    }
  };

  return (
    <Pagina ancho="ancha" className="cz">
      <PestanasClases actual="vivo" />
      <Portada
        icono={GraduationCap}
        titulo={conLaAcademia ? "Clases en vivo" : "Capacitaciones"}
        texto={conLaAcademia
          ? "Los cursos de la Escuela con maestro: sesiones en vivo, horarios y anuncios. Para estudiar a tu ritmo, entra a la Academia."
          : "Centro de formación ministerial — Cursos, sesiones, horarios y anuncios en un solo lugar."}
        testId="text-capacitaciones-title"
      />

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList>
          <TabsTrigger value="cursos">
            <BookOpen aria-hidden="true" /> Cursos
          </TabsTrigger>
          <TabsTrigger value="cartelera" className="relative">
            <LayoutDashboard aria-hidden="true" /> Cartelera
            {unseen && <span className="cz-nuevo"><span className="sr-only">Nuevo</span></span>}
          </TabsTrigger>
          <TabsTrigger value="sesiones">
            <Video aria-hidden="true" /> Sesiones
          </TabsTrigger>
          <TabsTrigger value="horarios">
            <CalendarDays aria-hidden="true" /> Horarios
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cartelera">
          <CarteleraCentralTab canManage={canManage} user={user} />
        </TabsContent>
        <TabsContent value="cursos">
          <CursosTab user={user} />
        </TabsContent>
        <TabsContent value="sesiones">
          <SesionesTab />
        </TabsContent>
        <TabsContent value="horarios">
          <HorariosTab />
        </TabsContent>
      </Tabs>
    </Pagina>
  );
}

// ========== STAT CARD ==========
function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: number }) {
  return (
    <div className="pg-tarjeta cz-cifra">
      <i aria-hidden="true"><Icon /></i>
      <div>
        <b>{value}</b>
        <span>{label}</span>
      </div>
    </div>
  );
}

// ========== CARTELERA CENTRAL TAB ==========
function CarteleraCentralTab({ canManage, user }: { canManage: boolean; user: any }) {
  const { data: stats, isLoading: statsLoading } = useCarteleraStats();
  const { data: carteleraAnns, isLoading: cartLoading, isError: cartError, refetch: refetchCart } = useCarteleraAnnouncements();
  const { data: courseAnns, isLoading: courseAnnsLoading, isError: courseAnnsError, refetch: refetchCourseAnns } = useAllCourseAnnouncements();
  const createAnn = useCreateCarteleraAnnouncement();
  const updateAnn = useUpdateCarteleraAnnouncement();
  const deleteAnn = useDeleteCarteleraAnnouncement();
  const [annFilter, setAnnFilter] = useState("all");

  const deCartelera: any[] = (annFilter === "all" || annFilter === "cartelera" || annFilter.startsWith("cat_"))
    ? (carteleraAnns || []).filter((a: any) => annFilter.startsWith("cat_") ? a.category === annFilter.replace("cat_", "") : true)
    : [];
  const deAulas: any[] = (annFilter === "all" || annFilter === "courses") ? (courseAnns || []) : [];
  const noLlego = (cartError && !carteleraAnns) || (courseAnnsError && !courseAnns);

  return (
    <>
      {/* Las cifras (cursos, estudiantes, sesiones) son para maestros y administradores. */}
      {!canManage ? null : statsLoading ? (
        <div className="cz-cifras">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="pg-hueco min-h-16!" aria-hidden="true" />)}
        </div>
      ) : stats ? (
        <div className="cz-cifras">
          <StatCard icon={BookOpen} label="Cursos Totales" value={stats.totalCourses} />
          <StatCard icon={CheckCircle} label="Cursos Activos" value={stats.activeCourses} />
          <StatCard icon={Users} label="Estudiantes" value={stats.totalStudents} />
          <StatCard icon={Video} label="Sesiones" value={stats.totalSessions} />
        </div>
      ) : null}

      <div className="cz-cabeza">
        <div>
          <h2 className="pg-h2"><Megaphone aria-hidden="true" /> Tablero de Anuncios</h2>
          <p className="pg-texto">Anuncios de la cartelera central y de todas las aulas</p>
        </div>
      </div>
      <div className="cz-acciones">
        <Select value={annFilter} onValueChange={setAnnFilter}>
          <SelectTrigger aria-label="Filtrar">
            <SelectValue placeholder="Filtrar" />
          </SelectTrigger>
          <SelectContent className="cz-lista">
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="cartelera">Solo Cartelera</SelectItem>
            <SelectItem value="courses">Solo de Aulas</SelectItem>
            {Object.entries(CARTELERA_CATEGORIES).map(([k, v]) => (
              <SelectItem key={k} value={`cat_${k}`}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {canManage && <CreateCarteleraAnnouncementDialog onSubmit={createAnn.mutate} isPending={createAnn.isPending} />}
      </div>

      {(cartLoading || courseAnnsLoading) ? (
        <Hueco cuantos={3} />
      ) : noLlego ? (
        <NoLlego alIntentar={() => Promise.all([refetchCart(), refetchCourseAnns()])} />
      ) : !deCartelera.length && !deAulas.length ? (
        <Vacio icono={Bell} titulo="No hay anuncios publicados aún." />
      ) : (
        <div className="pg-parte">
          {deCartelera.map((ann: any) => (
            <CarteleraAnnouncementCard
              key={`cart-${ann.id}`}
              announcement={ann}
              canManage={canManage}
              currentUserId={user?.id}
              onUpdate={(data: any) => updateAnn.mutate({ id: ann.id, data })}
              onDelete={() => deleteAnn.mutate(ann.id)}
            />
          ))}
          {deAulas.map((ann: any) => (
            <CourseAnnouncementCard key={`course-${ann.id}`} announcement={ann} />
          ))}
        </div>
      )}
    </>
  );
}

function CarteleraAnnouncementCard({ announcement, canManage, currentUserId, onUpdate, onDelete }: {
  announcement: any; canManage: boolean; currentUserId?: number;
  onUpdate: (data: any) => void; onDelete: () => void;
}) {
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(announcement.title);
  const [editContent, setEditContent] = useState(announcement.content);
  const [editCategory, setEditCategory] = useState(announcement.category);
  const [editExpiresAt, setEditExpiresAt] = useState(announcement.expiresAt ? announcement.expiresAt.slice(0, 10) : "");
  const [editFileUrl, setEditFileUrl] = useState(announcement.fileUrl || "");
  const [editFileName, setEditFileName] = useState(announcement.fileName || "");
  const [editFileSize, setEditFileSize] = useState<number | null>(announcement.fileSize || null);
  const [editFileData, setEditFileData] = useState<string | null>(announcement.fileData || null);
  const [editUploadingFile, setEditUploadingFile] = useState(false);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const isUrgent = announcement.category === "urgente";
  const catLabel = CARTELERA_CATEGORIES[announcement.category as keyof typeof CARTELERA_CATEGORIES] || announcement.category;

  const handleEditSave = () => {
    if (!editTitle.trim() || !editContent.trim()) {
      setEditError("Título y contenido son obligatorios.");
      return;
    }
    onUpdate({
      title: editTitle.trim(),
      content: editContent.trim(),
      category: editCategory,
      expiresAt: editExpiresAt || undefined,
      fileUrl: editFileUrl || undefined,
      fileName: editFileName || undefined,
      fileSize: editFileSize || undefined,
      fileData: editFileData || undefined,
    });
    setEditing(false);
    setEditError(null);
  };

  return (
    <article className="pg-tarjeta cz-anuncio" data-urgente={isUrgent || undefined}>
      <div className="cz-chips">
        <span className="pg-chip" data-tono={isUrgent ? "mal" : undefined}>{isUrgent && <AlertTriangle aria-hidden="true" />}{catLabel}</span>
        <span className="pg-chip cz-chip-suave">Cartelera Central</span>
        {announcement.isPinned && <span className="pg-chip" data-tono="ojo"><Pin aria-hidden="true" /> Fijado</span>}
      </div>
      {editing ? (
        <div className="pg-campos">
          <Input value={editTitle} onChange={e => setEditTitle(e.target.value)} aria-label="Editar título" />
          <Textarea value={editContent} onChange={e => setEditContent(e.target.value)} rows={4} aria-label="Editar contenido" />
          <div data-par>
            <Select value={editCategory} onValueChange={setEditCategory}>
              <SelectTrigger aria-label="Categoría"><SelectValue /></SelectTrigger>
              <SelectContent className="cz-lista">
                {Object.entries(CARTELERA_CATEGORIES).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input type="date" value={editExpiresAt} onChange={e => setEditExpiresAt(e.target.value)} aria-label="Editar fecha de expiración" />
          </div>
          <div className="cz-campo">
            <Label htmlFor={`adjunto-${announcement.id}`}>Adjuntar archivo</Label>
            <input
              id={`adjunto-${announcement.id}`}
              type="file"
              ref={editFileInputRef}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > 20 * 1024 * 1024) {
                  toast({ title: "Archivo muy grande", description: "Tamaño máximo 20MB", variant: "destructive" });
                  return;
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
            {editUploadingFile && <p className="cz-dato">Cargando...</p>}
          </div>
          {editFileUrl && (
            <div className="cz-adjunto">
              {editFileUrl === "uploaded"
                ? <span data-no-traducir>{editFileName}</span>
                : <a href={editFileUrl} target="_blank" rel="noopener noreferrer" className="pg-enlace" data-no-traducir>{editFileName || editFileUrl}</a>}
              <Button size="icon" variant="outline" onClick={() => {
                setEditFileUrl(""); setEditFileName(""); setEditFileSize(null); setEditFileData(null);
              }} title="Eliminar adjunto" aria-label="Eliminar adjunto">
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
          {editError && <span className="cz-error" role="alert">{editError}</span>}
          <div className="cz-botones">
            <Button onClick={handleEditSave} variant="default">Guardar</Button>
            <Button onClick={() => { setEditing(false); setEditError(null); }} variant="outline">Cancelar</Button>
          </div>
        </div>
      ) : (
        <>
          <h3 className="cz-titulo" data-no-traducir>{announcement.title}</h3>
          <div data-no-traducir><RichText text={announcement.content} className="cz-rich" /></div>
          <Attachment fileData={announcement.fileData} fileUrl={announcement.fileUrl} fileName={announcement.fileName} fileSize={announcement.fileSize} />
        </>
      )}
      <div className="cz-dato">
        <Avatar className="cz-cara">
          <AvatarImage src={announcement.author?.avatarUrl} />
          <AvatarFallback>
            {(announcement.author?.displayName || announcement.author?.username || "?").slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span translate="no">{announcement.author?.displayName || announcement.author?.username}</span>
        <span aria-hidden="true">·</span>
        <span>{new Date(announcement.createdAt).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })}</span>
        {announcement.expiresAt && (
          <span className="basis-full">
            {/* la fecha se guarda sin hora: leída en otra zona, decía el día anterior */}
            <span>Expira: {new Date(announcement.expiresAt).toLocaleDateString("es", { day: "numeric", month: "short", timeZone: "UTC" })}</span>
          </span>
        )}
      </div>
      {canManage && !editing && (
        <div className="cz-botones">
          <button type="button" className="pg-suave" aria-pressed={!!announcement.isPinned} onClick={() => onUpdate({ isPinned: !announcement.isPinned })}>
            <Pin aria-hidden="true" /> {announcement.isPinned ? "Desfijar" : "Fijar"}
          </button>
          <button type="button" className="pg-suave" onClick={() => setEditing(true)}>
            <Pencil aria-hidden="true" /> Editar
          </button>
          <button
            type="button"
            className="pg-suave"
            data-tono="mal"
            onClick={() => pedir({ titulo: "¿Eliminar este anuncio?", detalle: "Esto no se puede deshacer.", boton: "Eliminar", accion: onDelete })}
          >
            <Trash2 aria-hidden="true" /> Eliminar
          </button>
        </div>
      )}
      {ventana}
    </article>
  );
}

function CourseAnnouncementCard({ announcement }: { announcement: any }) {
  return (
    <article className="pg-tarjeta cz-anuncio">
      <div className="cz-chips">
        <span className="pg-chip cz-chip-suave" data-no-traducir>{announcement.courseName}</span>
        {announcement.isPinned && <span className="pg-chip" data-tono="ojo"><Pin aria-hidden="true" /> Fijado</span>}
      </div>
      <h3 className="cz-titulo" data-no-traducir>{announcement.title}</h3>
      <div data-no-traducir><RichText text={announcement.content} className="cz-rich" compact /></div>
      <div className="cz-dato">
        <Avatar className="cz-cara">
          <AvatarImage src={announcement.author?.avatarUrl} />
          <AvatarFallback>
            {(announcement.author?.displayName || announcement.author?.username || "?").slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span translate="no">{announcement.author?.displayName || announcement.author?.username}</span>
        <span aria-hidden="true">·</span>
        <span>{new Date(announcement.createdAt).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })}</span>
      </div>
      <Link href={`/capacitaciones/${announcement.courseId}`} className="pg-enlace justify-self-start">
        Ir al aula <ArrowRight aria-hidden="true" />
      </Link>
    </article>
  );
}

function CreateCarteleraAnnouncementDialog({ onSubmit, isPending }: { onSubmit: (data: any) => void; isPending: boolean }) {
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("general");
  const [isPinned, setIsPinned] = useState(false);
  const [expiresAt, setExpiresAt] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileDataBase64, setFileDataBase64] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<"enlace" | "archivo">("enlace");
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploadedFileSize, setUploadedFileSize] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

  const validate = () => {
    const errs: { title?: string; content?: string } = {};
    if (!title.trim()) errs.title = "El título es obligatorio.";
    if (!content.trim()) errs.content = "El contenido es obligatorio.";
    return errs;
  };

  const handleSubmit = () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    // file is optional; only include if present
    onSubmit({
      title: title.trim(),
      content: content.trim(),
      category,
      isPinned,
      expiresAt: expiresAt || undefined,
      fileUrl: fileUrl ? (uploadMode === "enlace" ? fileUrl.trim() : fileUrl) : undefined,
      fileName: uploadedFileName || undefined,
      fileSize: uploadedFileSize || undefined,
      fileData: fileDataBase64 || undefined,
    });
    setTitle(""); setContent(""); setCategory("general"); setIsPinned(false); setExpiresAt("");
    setFileUrl(""); setFileDataBase64(null); setUploadedFileName(""); setUploadedFileSize(null);
    setUploadMode("enlace");
    setErrors({});
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="pg-boton"><Plus aria-hidden="true" /> Nuevo Anuncio</button>
      </DialogTrigger>
      <DialogContent className="pg-ventana cz-ventana max-w-lg">
        <DialogHeader>
          <DialogTitle>Crear Anuncio de Cartelera</DialogTitle>
          <DialogDescription>Este anuncio será visible en la Cartelera Central, no en aulas individuales.</DialogDescription>
        </DialogHeader>
        <div className="pg-campos">
          <div className="cz-campo">
            <Label htmlFor="ann-titulo">Título *</Label>
            <Input id="ann-titulo" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título del anuncio" aria-invalid={!!errors.title} />
            {errors.title && <span className="cz-error">{errors.title}</span>}
          </div>
          <div className="cz-campo">
            <Label htmlFor="ann-contenido">Contenido *</Label>
            <Textarea id="ann-contenido" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Escribe el contenido del anuncio..." rows={4} aria-invalid={!!errors.content} />
            {errors.content && <span className="cz-error">{errors.content}</span>}
          </div>
          <div data-par>
            <div className="cz-campo">
              <Label>Categoría</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger aria-label="Categoría"><SelectValue /></SelectTrigger>
                <SelectContent className="cz-lista">
                  {Object.entries(CARTELERA_CATEGORIES).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="cz-campo">
              <Label htmlFor="ann-expira">Fecha de Expiración</Label>
              <Input id="ann-expira" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            </div>
          </div>
          <div className="cz-campo">
            <Label>Modo de archivo</Label>
            <Select value={uploadMode} onValueChange={v => setUploadMode(v as "enlace"|"archivo")}>
              <SelectTrigger aria-label="Modo de archivo"><SelectValue /></SelectTrigger>
              <SelectContent className="cz-lista">
                <SelectItem value="archivo">Subir archivo</SelectItem>
                <SelectItem value="enlace">Usar enlace</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {uploadMode === "enlace" ? (
            <div className="cz-campo">
              <Label htmlFor="ann-url">URL del archivo</Label>
              <Input id="ann-url" value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="https://..." />
            </div>
          ) : (
            <div className="cz-campo">
              <Label htmlFor="ann-archivo">Adjuntar archivo</Label>
              <input
                id="ann-archivo"
                type="file"
                ref={fileInputRef}
                onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > 20 * 1024 * 1024) {
                  toast({ title: "Archivo muy grande", description: "Tamaño máximo 20MB", variant: "destructive" });
                  return;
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
              {uploadingFile && <p className="cz-dato">Cargando...</p>}
            </div>
          )}
          {fileUrl && (
            <div className="cz-adjunto">
              {fileUrl === "uploaded"
                ? <span data-no-traducir>{uploadedFileName}</span>
                : <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="pg-enlace" data-no-traducir>{uploadedFileName || fileUrl}</a>}
            </div>
          )}
          <label className="pg-opcion" htmlFor="pin-ann">
            <input type="checkbox" id="pin-ann" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} />
            <span>Fijar anuncio (aparecerá primero)</span>
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Megaphone className="w-4 h-4 mr-1" />}
            Publicar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ========== CURSOS TAB ==========
function CursosTab({ user }: { user: any }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const { data: courses, isLoading, isError, error, refetch } = useCourses({ search: searchQuery, category: categoryFilter !== "all" ? categoryFilter : undefined });
  const { data: myEnrollments, isLoading: cargandoMisCursos } = useMyEnrollments();
  const { toast } = useToast();

  // show any query error (including session expiration)
  useEffect(() => {
    if (isError && error instanceof Error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  }, [isError, error, toast]);
  const createEnrollment = useCreateEnrollment();

  const enrollmentMap = new Map<number, string>();
  if (myEnrollments) {
    myEnrollments.forEach((e: any) => { enrollmentMap.set(e.courseId, e.status); });
  }

  return (
    <>
      <div className="cz-barra">
        <div className="pg-buscar">
          <Search aria-hidden="true" />
          <Input placeholder="Buscar cursos..." aria-label="Buscar cursos..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} data-testid="input-search-courses" />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger data-testid="select-category-filter" aria-label="Categoría">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent className="cz-lista">
            <SelectItem value="all">Todas las categorías</SelectItem>
            {Object.entries(COURSE_CATEGORIES).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="pg-tres"><Hueco cuantos={3} /></div>
      ) : isError && !courses ? (
        <NoLlego alIntentar={refetch} />
      ) : !courses?.length ? (
        <Vacio icono={BookOpen} titulo="No se encontraron cursos disponibles." />
      ) : (
        <div className="pg-tres">
          {courses.map((course: Course) => {
            const enrollmentStatus = enrollmentMap.get(course.id);
            const maestro = (course as any).teacher;
            return (
              <article key={course.id} className="pg-tarjeta cz-curso" data-testid={`card-course-${course.id}`}>
                {course.imageUrl && <img src={course.imageUrl} alt="" />}
                <div className="cz-chips">
                  <span className="pg-chip">
                    {COURSE_CATEGORIES[course.category as keyof typeof COURSE_CATEGORIES] || course.category}
                  </span>
                  <span className="pg-chip cz-chip-suave" data-testid={`text-capacity-${course.id}`}>
                    <Users aria-hidden="true" /> {course.maxStudents ? `${(course as any).ocupados ?? 0}/${course.maxStudents}` : (course as any).enrolledCount || 0} {((course as any).enrolledCount || 0) === 1 && !course.maxStudents ? "inscrito" : "inscritos"}
                  </span>
                </div>
                <h2 className="cz-titulo" data-testid={`text-course-title-${course.id}`} data-no-traducir>{course.title}</h2>
                {course.description && <p className="cz-texto line-clamp-3" data-no-traducir>{course.description}</p>}
                {maestro && (
                  <div className="cz-dato">
                    <Avatar className="cz-cara">
                      <AvatarImage src={maestro.avatarUrl} />
                      <AvatarFallback>
                        {(maestro.displayName || maestro.username || "?").charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span>Maestro:</span>
                    <span translate="no">{maestro.displayName || maestro.username}</span>
                  </div>
                )}
                <div className="cz-pie">
                  {cargandoMisCursos ? (
                    <span />
                  ) : enrollmentStatus ? (
                    <span
                      className="pg-chip"
                      data-tono={enrollmentStatus === "aprobado" || enrollmentStatus === "completado" ? "bien" : enrollmentStatus === "rechazado" ? "mal" : "ojo"}
                      data-testid={`badge-enrollment-${course.id}`}
                    >
                      {ENROLLMENT_STATUSES[enrollmentStatus as keyof typeof ENROLLMENT_STATUSES] || enrollmentStatus}
                    </span>
                  ) : (course as any).enrollmentStatus === "closed" ? (
                    <span className="pg-chip" data-tono="mal">Inscripciones Cerradas</span>
                  ) : (course as any).enrollmentStatus === "scheduled" ? (
                    <span className="pg-chip" data-tono="ojo">Inscripciones Programadas</span>
                  ) : (course as any).lleno ? (
                    <span className="pg-chip" data-tono="ojo" data-testid={`badge-lleno-${course.id}`}>Cupo lleno</span>
                  ) : user?.isActive ? (
                    <button type="button" className="pg-suave" onClick={() => createEnrollment.mutate(course.id)} disabled={createEnrollment.isPending} data-testid={`button-enroll-${course.id}`}>
                      {createEnrollment.isPending ? <Loader2 className="animate-spin" /> : <GraduationCap aria-hidden="true" />}
                      Inscribirse
                    </button>
                  ) : null}
                  <Link href={`/capacitaciones/${course.id}`} className="pg-enlace" data-testid={`button-view-course-${course.id}`}>
                    Ver detalles <ArrowRight aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

// ========== SESIONES TAB ==========
// El servidor manda la fecha en «startTime» y, para lo que falta por dar, el estado «pendiente».
const ESTADOS_DE_SESION: Record<string, { texto: string; tono?: "bien" | "mal" }> = {
  programada: { texto: "Programada" }, en_vivo: { texto: "En Vivo", tono: "bien" }, completada: { texto: "Completada", tono: "bien" }, cancelada: { texto: "Cancelada", tono: "mal" },
};
const FILTROS_DE_SESION = [["all", "Todas"], ["programada", "Programadas"], ["en_vivo", "En Vivo"], ["completada", "Completadas"], ["cancelada", "Canceladas"]] as const;
const estadoDe = (s: any): string => s.status === "pendiente" ? "programada" : s.status;

function SesionesTab() {
  const { data: sessions, isLoading, isError, refetch } = useAllUpcomingSessions();
  const [statusFilter, setStatusFilter] = useState("all");
  const hay = FILTROS_DE_SESION.filter(([valor]) => valor === "all" || sessions?.some((s: any) => estadoDe(s) === valor));

  const filtered = sessions?.filter((s: any) => {
    if (statusFilter === "all") return true;
    return estadoDe(s) === statusFilter;
  }) || [];

  const grouped = filtered.reduce((acc: Record<string, any[]>, s: any) => {
    const key = s.courseName || "Sin Curso";
    if (!acc[key]) acc[key] = [];
    acc[key].push(s);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <>
      <div>
        <h2 className="pg-h2"><Video aria-hidden="true" /> Todas las Sesiones</h2>
        <p className="pg-texto">Sesiones de todas las aulas de clase</p>
      </div>
      {/* solo los estados que hay: «En Vivo» o «Canceladas» no se ofrecen para no mostrar nada */}
      {hay.length > 2 && (
        <div className="pg-filtros" role="group" aria-label="Todas las Sesiones">
          {hay.map(([valor, texto]) => (
            <button key={valor} type="button" aria-pressed={statusFilter === valor} onClick={() => setStatusFilter(valor)}>{texto}</button>
          ))}
        </div>
      )}

      {isLoading ? (
        <Hueco />
      ) : isError && !sessions ? (
        <NoLlego alIntentar={refetch} />
      ) : Object.keys(grouped).length === 0 ? (
        <Vacio icono={Video} titulo="No hay sesiones registradas." />
      ) : (
        <div className="pg-dos">
          {(Object.entries(grouped) as [string, any[]][]).map(([courseName, courseSessions]) => (
            <section key={courseName} className="pg-tarjeta">
              <h3 className="cz-titulo" data-no-traducir>{courseName}</h3>
              <p className="cz-texto mt-1 mb-3">{courseSessions.length} <span>{courseSessions.length === 1 ? "sesión" : "sesiones"}</span></p>
              <div className="cz-renglones">
                {courseSessions.map((session: any) => {
                  const estado = estadoDe(session);
                  const fecha = session.scheduledAt ?? session.startTime;
                  return (
                    <div key={session.id} className="cz-renglon">
                      <div className="cz-chips">
                        <span className="pg-chip" data-tono={ESTADOS_DE_SESION[estado]?.tono}>{ESTADOS_DE_SESION[estado]?.texto || estado}</span>
                      </div>
                      <div>
                        <b data-no-traducir>{session.title}</b>
                        {session.description && <p className="cz-texto" data-no-traducir>{session.description}</p>}
                      </div>
                      <p className="cz-dato">
                        <Calendar aria-hidden="true" />
                        <span>{fecha ? new Date(fecha).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }) : "Sin fecha"}</span>
                        {fecha && <span>{new Date(fecha).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}</span>}
                        {session.duration ? <span>{session.duration} min</span> : null}
                      </p>
                      {session.meetingUrl && (
                        <a href={session.meetingUrl} target="_blank" rel="noopener noreferrer" className="pg-suave">
                          <Video aria-hidden="true" />
                          {MEETING_PLATFORMS[session.meetingPlatform as keyof typeof MEETING_PLATFORMS] || "Unirse"}
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

// ========== HORARIOS TAB ==========
/** «2027-01-11» se lee como fecha; cualquier otra cosa que hayan escrito queda igual. */
const fechaSuelta = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d)
  ? new Date(`${d}T00:00:00`).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" })
  : d;

function HorariosTab() {
  const { data: schedules, isLoading, isError, refetch } = useAllSchedules();

  const byDay = (schedules || []).reduce((acc: Record<number, any[]>, s: any) => {
    const day = s.dayOfWeek ?? 0;
    if (!acc[day]) acc[day] = [];
    acc[day].push(s);
    return acc;
  }, {} as Record<number, any[]>);

  const dayOrder = [1, 2, 3, 4, 5, 6, 0]; // Mon-Sun

  return (
    <>
      <div>
        <h2 className="pg-h2"><CalendarDays aria-hidden="true" /> Horarios de Todas las Aulas</h2>
        <p className="pg-texto">Vista consolidada de todos los horarios semanales</p>
      </div>

      {isLoading ? (
        <Hueco />
      ) : isError && !schedules ? (
        <NoLlego alIntentar={refetch} />
      ) : !schedules?.length ? (
        <Vacio icono={Calendar} titulo="No hay horarios configurados." />
      ) : (
        <div className="pg-tres items-start">
          {dayOrder.map((dayNum) => {
            const entries = byDay[dayNum] || [];
            if (!entries.length) return null;
            const dayName = DAYS_OF_WEEK[dayNum as keyof typeof DAYS_OF_WEEK] || `Día ${dayNum}`;
            const today = new Date().getDay();
            const isToday = dayNum === today;

            return (
              <section key={dayNum} className={isToday ? "pg-tarjeta cz-hoy" : "pg-tarjeta"}>
                <div className="cz-chips mb-3 justify-between">
                  <h3 className="cz-titulo">{dayName}</h3>
                  {isToday && <span className="pg-chip">Hoy</span>}
                </div>
                <div className="cz-renglones">
                  {entries.sort((a: any, b: any) => (a.startTime || "").localeCompare(b.startTime || "")).map((entry: any) => (
                    <div key={entry.id} className="cz-renglon">
                      <p className="cz-hora"><Clock aria-hidden="true" /> {entry.startTime} - {entry.endTime}</p>
                      <div>
                        <b data-no-traducir>{entry.courseName}</b>
                        {entry.description && <p className="cz-texto" data-no-traducir>{entry.description}</p>}
                      </div>
                      {entry.specificDate && (
                        <p className="cz-chips"><span className="pg-chip">{fechaSuelta(entry.specificDate)}</span></p>
                      )}
                      {entry.meetingUrl && (
                        <a href={entry.meetingUrl} target="_blank" rel="noopener noreferrer" className="pg-suave">
                          <Video aria-hidden="true" />
                          {MEETING_PLATFORMS[entry.meetingPlatform as keyof typeof MEETING_PLATFORMS] || "Enlace"}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
