import { lazy, Suspense, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useLocation, useSearch } from "wouter";
import { Layout } from "@/components/layout";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { TarjetaAcademiaPanel } from "@/components/academia/entrada-panel";
import { AlianzasAdmin, FichasAdmin, useAlianzas, useFichas } from "@/components/admin/alianzas-fichas";
import type { Publicacion } from "@/components/admin/comunidad/publicaciones";
import { usePersonasCorreo } from "@/components/admin/correos/api-correos";
import { useCorreoListo } from "@/components/admin/correos/correo-listo";
import { useMensajeDirecto } from "@/components/admin/mensajes/mensaje-directo";
import { useAppDelPanel } from "@/components/admin/sitio/api-aplicacion";
import { TarjetaPorInscribir } from "@/components/admin/correos/tarjeta-camino";
import type { CursoPanel } from "@/components/cursos/api-cursos";
import { useEncontrables } from "@/components/admin/inicio/encontrables";
import { InicioGeneral, type Accion } from "@/components/admin/inicio/inicio-general";
import { useResumenMiembros } from "@/components/admin/miembros/api-miembros";
import type { AccionesCuenta, ParteDeVentana } from "@/components/admin/miembros/panel-miembros";
import { LoQueTeTocaGeneral, NavPanelGeneral, useConfirmar } from "@/components/admin/panel-general";
import { PARTES, type Parte } from "@/components/admin/partes-panel";
import type { CuentaPanel } from "@/components/admin/personas-piezas";
import { ReportsAdmin, usePendingReportsCount } from "@/components/admin/ReportsAdmin";
import { SolicitudesDeCuentas } from "@/components/admin/solicitudes-cuentas";
import { NoLlego, Pagina } from "@/components/pagina/pagina";
import { useAuth } from "@/hooks/use-auth";
import {
  useAdminMessages, useAdminUsers, useCourses, useDeleteEvent, useDeleteMemberPost, useDeleteUser, useEvents, useMemberPosts, useTeacherRequests, useToggleUserActive, useUpdateUserInfo, useUpdateUserRole,
} from "@/hooks/use-users";
import type { ClaseResultado } from "@/lib/buscar-panel";
import { loginUrl } from "@/lib/login-redirect";
import { puertaDe } from "@/lib/puerta";
import { isAdminRole } from "@/lib/utils";
import { rolAcademia } from "@shared/academia-permisos";
import type { Hecho } from "@shared/admin-resumen";
import type { Aviso } from "@shared/avisos-panel";
import { SIN_FILTROS, tocaHablarle, type FiltrosMiembros } from "@shared/miembros";
import type { Event as EventType } from "@shared/schema";
import { diaDeLaSede } from "@shared/visitas";

const PanelActividad = lazy(() => import("@/components/admin/actividad/panel-actividad").then((m) => ({ default: m.PanelActividad })));
const PanelMiembros = lazy(() => import("@/components/admin/miembros/panel-miembros").then((m) => ({ default: m.PanelMiembros })));
const HistorialAdmin = lazy(() => import("@/components/admin/historial").then((m) => ({ default: m.HistorialAdmin })));
const PanelFallos = lazy(() => import("@/components/admin/sitio/fallos").then((m) => ({ default: m.PanelFallos })));
const VentanaMiembro = lazy(() => import("@/components/admin/ventana-miembro").then((m) => ({ default: m.VentanaMiembro })));
const PanelMensajes = lazy(() => import("@/components/admin/comunidad/mensajes").then((m) => ({ default: m.PanelMensajes })));
const PanelPublicaciones = lazy(() => import("@/components/admin/comunidad/publicaciones").then((m) => ({ default: m.PanelPublicaciones })));
const PanelAvisos = lazy(() => import("@/components/admin/comunidad/avisos").then((m) => ({ default: m.PanelAvisos })));
const PanelEventos = lazy(() => import("@/components/admin/sitio/eventos").then((m) => ({ default: m.PanelEventos })));
const VentanaEvento = lazy(() => import("@/components/admin/sitio/ventana-evento").then((m) => ({ default: m.VentanaEvento })));
const PanelTextos = lazy(() => import("@/components/admin/sitio/textos").then((m) => ({ default: m.PanelTextos })));
const PanelAplicacion = lazy(() => import("@/components/admin/sitio/aplicacion").then((m) => ({ default: m.PanelAplicacion })));
const PanelCursos = lazy(() => import("@/components/admin/cursos/cursos").then((m) => ({ default: m.PanelCursos })));
const VentanaCurso = lazy(() => import("@/components/cursos/ventana-curso").then((m) => ({ default: m.VentanaCurso })));
const PanelMaestros = lazy(() => import("@/components/admin/cursos/maestros").then((m) => ({ default: m.PanelMaestros })));
const PanelLaRadio = lazy(() => import("@/components/admin/radio/la-radio").then((m) => ({ default: m.PanelLaRadio })));
const PanelEnVivo = lazy(() => import("@/components/admin/radio/en-vivo").then((m) => ({ default: m.PanelEnVivo })));
const PanelCorreos = lazy(() => import("@/components/admin/correos/panel-correos").then((m) => ({ default: m.PanelCorreos })));
const CARGANDO = <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /></div>;

export default function AdminDashboard() {
  const { user, isLoading, preguntarOtraVez } = useAuth();
  const [, setLocation] = useLocation();
  const { data: users, isLoading: isLoadingUsers } = useAdminUsers();
  const toggleActive = useToggleUserActive();
  const deleteUser = useDeleteUser();
  const updateUserRole = useUpdateUserRole();
  const { data: contactMessages, isLoading: isLoadingMessages } = useAdminMessages();
  const { data: posts, isLoading: isLoadingPosts } = useMemberPosts();
  const deleteMemberPost = useDeleteMemberPost();
  const { data: allEvents, isLoading: isLoadingEvents } = useEvents();
  const deleteEvent = useDeleteEvent();
  const { data: allCourses, isLoading: isLoadingCourses } = useCourses();
  const { data: teacherRequestsList } = useTeacherRequests();
  const updateUserInfo = useUpdateUserInfo();
  const denunciasPendientes = usePendingReportsCount(!!user);
  // las solicitudes de alianza, las fichas ministeriales y lo que espera en la academia (revisión del 21-nov)
  const esAdminWeb = !!user && isAdminRole(user.role);
  const { data: alianzas } = useAlianzas(esAdminWeb);
  const { data: fichas } = useFichas(esAdminWeb);
  const { data: aplicacion } = useAppDelPanel(esAdminWeb);
  const { data: academiaPendientes } = useQuery<{ total: number }>({
    queryKey: ["academia", "direccion", "pendientes"],
    queryFn: async () => {
      const r = await fetch("/api/academia/direccion/pendientes", { credentials: "include" });
      return r.ok ? r.json() : { total: 0 };
    },
    enabled: !!user && rolAcademia(user.role) === "direccion",
    retry: false,
  });
  // La parte que se ve la dice la dirección (/admin?tab=denuncias, como el aviso de la campana): así el botón de atrás
  // vuelve a la parte de antes.
  const tabDeLaUrl = new URLSearchParams(useSearch()).get("tab");
  // (24-dic) los correos listos: por dónde va cada persona en la academia y la ventana para escribirle
  const { escribir, ventana: ventanaCorreo } = useCorreoListo();
  const { escribirle, ventana: ventanaMensaje } = useMensajeDirecto();
  // (25-dic) lo que se busca y se filtra en Miembros: aquí, para que siga puesto al ir a otra parte y volver
  const [filtrosMiembros, setFiltrosMiembros] = useState<FiltrosMiembros>(SIN_FILTROS);
  const { data: resumenMiembros } = useResumenMiembros(esAdminWeb);
  // la ventana para confirmar lo que no se puede deshacer (borrar, rechazar o desactivar)
  const { pedir: confirmarAccion, ventana: ventanaConfirmar } = useConfirmar();
  const [abierta, setAbierta] = useState<{ id: number; parte?: ParteDeVentana } | null>(null);
  const selectedUserId = abierta?.id ?? null;
  const setSelectedUserId = (id: number) => setAbierta({ id });
  const verActividad = (id: number) => setAbierta({ id, parte: "actividad" });
  const personasCorreo = usePersonasCorreo(isAdminRole(user?.role) && (selectedUserId != null || ["users", "correos"].includes(tabDeLaUrl ?? "")));
  const [expandedCourse, setExpandedCourse] = useState<number | null>(null);

  // (25-dic) el mensaje y el evento abiertos (también los abre el buscador), la ventana para crear o cambiar un evento y el
  // aviso que se empieza desde uno
  const [mensajeAbierto, setMensajeAbierto] = useState<number | null>(null);
  const [eventoAbierto, setEventoAbierto] = useState<number | null>(null);
  const [ventanaEvento, setVentanaEvento] = useState<{ evento: EventType | null; copia?: boolean } | null>(null);
  const [avisoEmpezado, setAvisoEmpezado] = useState<Partial<Aviso> | undefined>();

  const [ventanaCurso, setVentanaCurso] = useState<{ curso: CursoPanel | null } | null>(null);

  const encontrables = useEncontrables({ personas: users as CuentaPanel[] | undefined, cursos: allCourses, eventos: allEvents, mensajes: contactMessages });

  const puerta = puertaDe({ user, isLoading, puede: isAdminRole(user?.role) });
  useEffect(() => {
    if (puerta === "entrar") setLocation(loginUrl(), { replace: true });
    else if (puerta === "no-es-suya") setLocation("/");
  }, [puerta, setLocation]);

  if (puerta === "no-llego") return <Pagina><NoLlego alIntentar={preguntarOtraVez} /></Pagina>;
  if (puerta !== "pasa") {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  // las cuentas en revisión: solo pueden estudiar en la academia hasta que la Administración las apruebe (24-dic)
  const pendingUsers = users?.filter((u: any) => u.pendienteRevision) || [];
  // se abre en el inicio (o en la parte que diga ?tab=, como el aviso de la campana de las denuncias)
  const pestanaActual = tabDeLaUrl && (PARTES as string[]).includes(tabDeLaUrl) ? tabDeLaUrl : "inicio";
  /** Ir a una parte del panel (o al inicio), hasta `lugar` si se pide. */
  const irAPestana = (t: string, lugar?: string) => {
    let destino = lugar ?? "admin-pestanas";
    // en Cursos, si hay inscripciones esperando, se abre el primer curso que las tiene y se va directo a él
    if (t === "courses" && !lugar && expandedCourse == null) {
      const conPendientes = allCourses?.find((c: any) => (c.pendingCount || 0) > 0);
      if (conPendientes) {
        setExpandedCourse(conPendientes.id);
        destino = `curso-${conPendientes.id}`;
      }
    }
    const url = t === "inicio" ? "/admin" : `/admin?tab=${t}`;
    if (url !== window.location.pathname + window.location.search) setLocation(url);
    window.setTimeout(() => document.getElementById(destino)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const unreadMessages = contactMessages?.filter((m: any) => !m.isRead) || [];
  // lo que espera en cada parte (los números de la fila de secciones y de «Lo que te toca»)
  const inscripcionesPorAprobar = allCourses?.reduce((n: number, c: any) => n + (c.pendingCount || 0), 0) ?? 0;
  const maestrosPorAprobar = teacherRequestsList?.filter((r: any) => r.status === "solicitado").length ?? 0;
  const hoy = diaDeLaSede();
  const avisos: Partial<Record<Parte, number>> = {
    pending: pendingUsers.length, courses: inscripcionesPorAprobar, "teacher-requests": maestrosPorAprobar, messages: unreadMessages.length, denuncias: denunciasPendientes,
    alliance: alianzas?.filter((a) => a.status === "pendiente").length ?? 0,
    fichas: fichas?.filter((f) => !f.isApproved).length ?? 0,
    users: resumenMiembros ? Object.values(resumenMiembros).filter((r) => tocaHablarle(r, hoy)).length : 0,
    app: aplicacion?.estado === "prueba" ? aplicacion.probadores.filter((p) => !p.agregada).length : 0,
  };

  /** Borra una cuenta. Si tiene vida en la web, el servidor dice qué tiene y se pregunta otra vez, con todo a la vista. */
  const eliminarCuenta = (id: number, despues?: () => void, todo = false) =>
    deleteUser.mutate({ id, todo }, {
      onSuccess: (tiene) => {
        if (!tiene) return despues?.();
        const nombre = users?.find((u: any) => u.id === id)?.displayName || "esta persona";
        confirmarAccion({
          titulo: `¿Borrar todo lo de ${nombre}?`,
          detalle: `Tiene ${tiene.length > 1 ? `${tiene.slice(0, -1).join(", ")} y ${tiene.at(-1)}` : tiene[0]}. Se borran sus datos, sus mensajes, sus publicaciones y su avance en la academia. Las ofrendas, los certificados de cursos y las asistencias quedan sin su nombre. No se puede deshacer; si solo quieres que no entre, desactívala.`,
          boton: "Sí, borrar todo",
          accion: () => eliminarCuenta(id, despues, true),
        });
      },
    });
  const accionesCuenta: AccionesCuenta = {
    ver: (id, parte) => setAbierta({ id, parte }),
    escribir: (ids) => escribir(ids),
    escribirle: (u) => escribirle({ id: u.id, nombre: u.displayName || u.username, foto: u.avatarUrl, detalle: `@${u.username}` }),
    cambiarRol: (id, role) => updateUserRole.mutate({ id, role }),
    guardarInfo: (id, info) => updateUserInfo.mutate({ id, ...info }),
    alternar: (id) => toggleActive.mutate(id),
    eliminar: (id, despues) => eliminarCuenta(id, despues),
    confirmar: confirmarAccion,
    alternando: toggleActive.isPending,
    eliminando: deleteUser.isPending,
  };
  /** Lo que te toca: a quién hablarle abre Miembros solo con esas personas; lo demás, su parte. */
  const atender = (t: string) => {
    if (t === "users") setFiltrosMiembros({ ...SIN_FILTROS, hablarles: true });
    irAPestana(t);
  };

  /** Las herramientas del inicio: cada una abre lo suyo. */
  function hacer(a: Accion) {
    if (a === "evento") {
      irAPestana("events");
      setVentanaEvento({ evento: null });
    }
    else if (a === "curso") {
      irAPestana("courses");
      setVentanaCurso({ curso: null });
    }
    else if (a === "avisar") {
      setAvisoEmpezado(undefined);
      irAPestana("avisos");
    } else if (a === "anuncio") irAPestana("content");
    else if (a === "finanzas" || a === "reportes") setLocation(`/${a}`);
    else irAPestana(a === "en-vivo" ? "live" : "correos");
  }
  /** Lo que se eligió en el buscador del inicio. */
  function abrirEncontrado(clase: ClaseResultado, id: string) {
    if (clase === "persona") setSelectedUserId(Number(id));
    else if (clase === "curso") {
      setExpandedCourse(Number(id));
      irAPestana("courses", `curso-${id}`);
    } else if (clase === "evento") {
      setEventoAbierto(Number(id));
      irAPestana("events");
    } else if (clase === "mensaje") {
      setMensajeAbierto(Number(id));
      irAPestana("messages");
    }
    else if (id.startsWith("/")) setLocation(id);
    else irAPestana(id);
  }
  /** Lo último que pasó: la persona abre su ficha; un mensaje o una iglesia, su solicitud. */
  function abrirHecho(h: Hecho) {
    if (h.tipo === "mensaje") irAPestana("messages");
    else if (h.tipo === "iglesia") irAPestana("alliance");
    else if (h.userId != null) setSelectedUserId(h.userId);
    else if (h.tipo === "oracion") setLocation("/oracion");
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 pt-4 pb-28 sm:py-8">
        <div className="mb-3 sm:mb-5">
          <h1 className="text-2xl sm:text-3xl font-bold" data-testid="text-admin-title">Administración</h1>
          <p className="hidden sm:block text-muted-foreground mt-1">Lo que te toca, las personas, los cursos, la comunidad, la web y la radio del ministerio.</p>
        </div>

        {ventanaConfirmar}
        {ventanaCorreo}
        {ventanaMensaje}
        <NavPanelGeneral actual={pestanaActual} alElegir={irAPestana} avisos={avisos} academia={rolAcademia(user?.role) === "direccion" ? academiaPendientes?.total ?? 0 : undefined} />

        <Tabs value={pestanaActual} onValueChange={(t) => irAPestana(t)}>
          {/* El inicio: lo que te toca, las herramientas, cómo va todo y lo último que pasó */}
          <TabsContent value="inicio" className="pa pa-sitio">
            <InicioGeneral
              nombre={(user?.displayName || user?.username || "").trim().split(/\s+/)[0]}
              pendientes={Object.values(avisos).reduce((s, n) => s + (n ?? 0), 0) + (academiaPendientes?.total ?? 0)}
              cosas={encontrables}
              academia={<TarjetaAcademiaPanel base="/admin/academia" pendientes={academiaPendientes?.total ?? 0} />}
              tareas={
                <div className="space-y-2">
                  <LoQueTeTocaGeneral avisos={avisos} alElegir={atender} academia={academiaPendientes?.total ?? 0} />
                  <TarjetaPorInscribir alAbrir={() => irAPestana("correos")} />
                </div>
              }
              alHacer={hacer}
              alAbrir={abrirEncontrado}
              alAbrirHecho={abrirHecho}
              alVerActividad={(id) => (id == null ? irAPestana("actividad") : verActividad(id))}
            />
          </TabsContent>

          {/* Las cuentas nuevas por aprobar */}
          <TabsContent value="pending">
            <SolicitudesDeCuentas
              cuentas={pendingUsers}
              cargando={isLoadingUsers}
              confirmar={confirmarAccion}
              alRechazar={(id) => eliminarCuenta(id)}
              rechazando={deleteUser.isPending}
              alVer={setSelectedUserId}
              alEscribir={(id) => escribir([id])}
            />
          </TabsContent>

          {/* Cursos: los cursos con su gente, quién los enseña y las fichas de los maestros */}
          <TabsContent value="courses">
            <Suspense fallback={CARGANDO}>
              <PanelCursos
                cursos={(allCourses ?? []) as CursoPanel[]} cargando={isLoadingCourses} abierto={expandedCourse} alAbrir={setExpandedCourse}
                alCrear={() => setVentanaCurso({ curso: null })} alEditar={(curso) => setVentanaCurso({ curso })} alVer={setSelectedUserId} confirmar={confirmarAccion}
              />
            </Suspense>
          </TabsContent>
          <TabsContent value="teacher-requests">
            <Suspense fallback={CARGANDO}>
              <PanelMaestros
                pedidos={teacherRequestsList ?? []} cursos={(allCourses ?? []) as CursoPanel[]} personas={(users ?? []) as CuentaPanel[]} alVer={setSelectedUserId} confirmar={confirmarAccion}
                alAbrirCurso={(id) => {
                  setExpandedCourse(id);
                  irAPestana("courses", `curso-${id}`);
                }}
              />
            </Suspense>
          </TabsContent>
          <TabsContent value="fichas">
            <FichasAdmin alVer={setSelectedUserId} />
          </TabsContent>

          {/* Las iglesias que piden ser aliadas */}
          <TabsContent value="alliance">
            <AlianzasAdmin confirmar={confirmarAccion} />
          </TabsContent>

          {/* Sitio: los eventos y los textos de la web */}
          <TabsContent value="events">
            <Suspense fallback={CARGANDO}>
              <PanelEventos
                eventos={allEvents ?? []} cargando={isLoadingEvents} abierto={eventoAbierto} alAbrir={setEventoAbierto}
                alCrear={() => setVentanaEvento({ evento: null })} alEditar={(evento) => setVentanaEvento({ evento })} alRepetir={(evento) => setVentanaEvento({ evento, copia: true })}
                alAvisar={(a) => {
                  setAvisoEmpezado(a);
                  irAPestana("avisos");
                }}
                borrar={(id) => deleteEvent.mutate(id)} borrando={deleteEvent.isPending} confirmar={confirmarAccion}
              />
            </Suspense>
          </TabsContent>
          <TabsContent value="content">
            <Suspense fallback={CARGANDO}><PanelTextos confirmar={confirmarAccion} /></Suspense>
          </TabsContent>

          <TabsContent value="app">
            <Suspense fallback={CARGANDO}><PanelAplicacion escribir={escribir} confirmar={confirmarAccion} /></Suspense>
          </TabsContent>

          {/* Las personas con cuenta */}
          <TabsContent value="users">
            <Suspense fallback={CARGANDO}>
              <PanelMiembros todas={users ?? []} cargando={isLoadingUsers} yo={user?.id} personas={personasCorreo} filtros={filtrosMiembros} alFiltrar={setFiltrosMiembros} acciones={accionesCuenta} />
            </Suspense>
          </TabsContent>

          {/* Quién entra, a qué hora y cuánto tiempo está */}
          <TabsContent value="actividad">
            <Suspense fallback={CARGANDO}><PanelActividad alVer={verActividad} /></Suspense>
          </TabsContent>

          {/* Los correos listos: a quién le falta cada paso y lo enviado */}
          <TabsContent value="correos">
            <Suspense fallback={CARGANDO}><PanelCorreos /></Suspense>
          </TabsContent>

          {/* Comunidad: lo que escriben en Contacto, lo que publican y los avisos a los miembros */}
          <TabsContent value="messages">
            <Suspense fallback={CARGANDO}><PanelMensajes mensajes={contactMessages ?? []} cargando={isLoadingMessages} cuentas={(users ?? []) as CuentaPanel[]} abierto={mensajeAbierto} alAbrir={setMensajeAbierto} alVerCuenta={setSelectedUserId} confirmar={confirmarAccion} /></Suspense>
          </TabsContent>
          <TabsContent value="posts">
            <Suspense fallback={CARGANDO}><PanelPublicaciones publicaciones={(posts ?? []) as Publicacion[]} cargando={isLoadingPosts} cuentas={(users ?? []) as CuentaPanel[]} alVerCuenta={setSelectedUserId} borrar={(id) => deleteMemberPost.mutate(id)} borrando={deleteMemberPost.isPending} confirmar={confirmarAccion} /></Suspense>
          </TabsContent>
          <TabsContent value="avisos">
            <Suspense fallback={CARGANDO}><PanelAvisos key={avisoEmpezado?.titulo ?? ""} inicial={avisoEmpezado} confirmar={confirmarAccion} /></Suspense>
          </TabsContent>

          <TabsContent value="denuncias">
            <ReportsAdmin confirmar={confirmarAccion} abrirCuenta={(id) => setAbierta({ id })} />
          </TabsContent>

          {/* La radio: lo que suena y la transmisión en vivo */}
          <TabsContent value="radio-library">
            <Suspense fallback={CARGANDO}><PanelLaRadio /></Suspense>
          </TabsContent>
          <TabsContent value="live">
            <Suspense fallback={CARGANDO}><PanelEnVivo confirmar={confirmarAccion} /></Suspense>
          </TabsContent>

          {/* Lo que hace la Administración, quién y cuándo */}
          <TabsContent value="historial">
            <Suspense fallback={CARGANDO}><HistorialAdmin yo={user?.id} academia={rolAcademia(user?.role) === "direccion"} alVer={setSelectedUserId} /></Suspense>
          </TabsContent>

          {/* Lo que se rompió en la web, para arreglarlo */}
          <TabsContent value="fallos">
            <Suspense fallback={CARGANDO}><PanelFallos /></Suspense>
          </TabsContent>
        </Tabs>

        {/* el ojito: todo sobre una cuenta. Va fuera de las pestañas para abrirse también desde «Solicitudes» */}
        {selectedUserId !== null && (
          <Suspense fallback={null}>
            <VentanaMiembro key={selectedUserId} id={selectedUserId} persona={personasCorreo.get(selectedUserId)} acciones={accionesCuenta} soyYo={selectedUserId === user?.id} parte={abierta?.parte} alCerrar={() => setAbierta(null)} />
          </Suspense>
        )}
      </div>

      {ventanaEvento && (
        <Suspense fallback={null}>
          <VentanaEvento evento={ventanaEvento.evento} copia={ventanaEvento.copia} alCerrar={() => setVentanaEvento(null)} alGuardar={setEventoAbierto} />
        </Suspense>
      )}

      {ventanaCurso && (
        <Suspense fallback={null}>
          <VentanaCurso curso={ventanaCurso.curso} personas={(users ?? []) as CuentaPanel[]} alCerrar={() => setVentanaCurso(null)} alGuardar={setExpandedCourse} />
        </Suspense>
      )}
    </Layout>
  );
}
