// El panel de la academia (server/academia-direccion.ts; docs/academia-panel.md). Siete secciones, pensadas primero para
// el teléfono: Inicio (lo que te toca, las cifras, quiénes necesitan ayuda y las tendencias), Pendientes (aprobar y
// revisar), Alumnos (la tabla de clasificación, con el seguimiento de cada uno en su «ojito»: components/academia/direccion),
// Materias (su seguimiento y su revisión doctrinal, con «Aprobar» en cada una) e Historial. Cada rol ve lo que le toca
// (shared/academia-permisos.ts): solo el administrador administra; el equipo del ministerio y las iglesias aliadas solo
// consultan (las iglesias, a los alumnos de su iglesia).
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle, BookCheck, BookOpen, Check, ChevronRight, CircleHelp, Download, Flame, History, Inbox, LayoutDashboard, Lock, LockOpen, Mail, MailPlus, Shirt, ShieldCheck, UserRoundSearch, Users, X,
} from "lucide-react";
import { Layout } from "@/components/layout";
import { Volver } from "@/components/volver";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";
import { NOMBRE_ACADEMIA } from "@shared/academia-base";
import { CAPACIDADES, ROLES_ACADEMIA, revisaLoSuyo, rolAcademia, textoCelda, type RolAcademia } from "@shared/academia-permisos";
import { useArea } from "@/components/academia/area";
import type { ActividadItem, DireccionResumen } from "@shared/academia-direccion";
import type { PracticaFinalFila } from "@shared/academia-practica-final";
import {
  useAcompanar,
  cambiarApertura, enlaceReporte, useContenido, useDireccionActividad, useDireccionResumen, useHistorial, usePracticasFinales, useRevision, type ReporteCsv,
} from "@/components/academia/api";
import { GrupoPendientes, MarcaLoSuyo, TarjetaApelacion, TarjetaRevision } from "@/components/academia/revision";
import { ActividadesPorConfirmar } from "@/components/academia/actividades-panel";
import { Cargando } from "@/components/academia/ui";
import { ListaActividad, hace, numero } from "@/components/academia/seguimiento";
import { ActividadYDatos, Cifras, LoQueTeToca, NecesitanAyuda, Tendencias, type IrA } from "@/components/academia/panel-inicio";
import { PanelMaterias, TarjetaDeclaracionSimple, type VerMaterias } from "@/components/academia/panel-materias";
import { PanelPracticas } from "@/components/practicas/panel";
import { PanelMensajes } from "@/components/academia/panel-mensajes";
import { NoLlego, RenglonFinal, VentanaFinal } from "@/components/academia/direccion/practicas-finales";
import { TablaAlumnos, type FiltroAlumnos } from "@/components/academia/direccion/tabla-alumnos";
import { TiraPestanas } from "@/components/academia/direccion/tira";
import { FotoAlumno, TituloParte } from "@/components/academia/direccion/graficos-alumno";
import { TarjetaPorInscribir } from "@/components/admin/correos/tarjeta-camino";
const PanelCorreos = lazy(() => import("@/components/admin/correos/panel-correos").then((m) => ({ default: m.PanelCorreos })));
// (el banco del personaje trae el 3D: se baja solo al abrir su sección)
const BancoPersonaje = lazy(() => import("@/components/admin/personaje-banco"));
// (17-dic) la galería de los personajes vivos en 2D, con la llama propuesta, encima del banco del 3D
const PersonajesVivos = lazy(() => import("@/components/admin/personajes-vivos"));

/** Los enlaces dentro del panel (en el área de quien mira: administración, maestro o «Mi iglesia»). */
function useEnlaces() {
  const { base } = useArea();
  return { alumno: (id: number) => `${base}/alumno/${id}`, materia: (id: string) => `${base}/materia/${id}`, contenido: (id: string) => `${base}/contenido/${id}` };
}

const REPORTES: { archivo: ReporteCsv; texto: string }[] = [
  { archivo: "alumnos.csv", texto: "Los alumnos" },
  { archivo: "avance.csv", texto: "El avance en cada materia" },
  { archivo: "materias.csv", texto: "El resumen por materia" },
];

/** Descargar los informes en CSV (se abren con Excel o con Google Sheets). */
function MenuDescargas() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="pa-boton flex-none!" data-testid="direccion-reportes" aria-label="Descargar en Excel (CSV)"><Download aria-hidden="true" /> <span className="hidden sm:inline">Descargar</span></button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Descargar en Excel (CSV)</DropdownMenuLabel>
        {REPORTES.map((r) => (
          <DropdownMenuItem key={r.archivo} asChild>
            <a href={enlaceReporte(r.archivo)} download className="cursor-pointer">{r.texto}</a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Apertura({ abierta, irA }: { abierta: boolean; irA: IrA }) {
  const qc = useQueryClient();
  const contenido = useContenido(!abierta);
  const c = contenido.data;
  const faltan = c ? c.total - c.aprobadas : 0;
  const [confirmando, setConfirmando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cambiar = async () => {
    setOcupado(true);
    setError(null);
    try {
      await cambiarApertura(!abierta);
      setConfirmando(false);
      void qc.invalidateQueries({ queryKey: ["academia"] });
      void qc.invalidateQueries({ queryKey: ["/api/academia/abierta"] });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="direccion-apertura" data-abierta={abierta}>
      <div className="pa-cabecera items-start!" data-tono={abierta ? "bien" : "mirar"}>
        <i aria-hidden="true">{abierta ? <LockOpen /> : <Lock />}</i>
        <div className="flex-1 min-w-0">
          <b>{abierta ? "La academia está abierta para todos" : "La academia está en vista previa"}</b>
          <small>
            {abierta
              ? "Todos los miembros la ven en el menú y en la barra de la app, y los visitantes ven su catálogo."
              : "Por ahora la ven solo la Administración y, para consultar, los maestros y las iglesias aliadas."}
          </small>
          {!abierta && c && (
            <p className="text-sm mt-1.5" data-testid="apertura-revision">
              Revisión doctrinal: {c.aprobadas} de {c.total} materias aprobadas.{" "}
              <button type="button" className="underline" onClick={() => irA("materias", { materias: "aprobar" })}>Ver las materias por aprobar</button>
            </p>
          )}
        </div>
      </div>
      {!confirmando && (
        <div className="pa-botones mt-3">
          <button type="button" className="pa-boton" data-principal={abierta ? undefined : ""} onClick={() => setConfirmando(true)} data-testid="apertura-cambiar">
            {abierta ? "Volver a la vista previa" : "Abrir la academia para todos"}
          </button>
        </div>
      )}
      {confirmando && (
        <div className="mt-3 pa-hueco space-y-3">
          <p className="text-sm">
            {abierta
              ? "La academia dejará de verse para los miembros y los visitantes. Los alumnos inscritos no pierden nada de su avance."
              : "Al abrirla, la verán todos los miembros (el botón «Academia» en la barra y en el menú), los visitantes verán el catálogo y la primera lección de cada materia, y cualquiera con cuenta podrá inscribirse."}
          </p>
          {!abierta && faltan > 0 && (
            <p className="text-sm font-medium" data-testid="apertura-faltan">
              <AlertTriangle className="w-4 h-4 inline -mt-0.5 mr-1 text-ac-fuego" aria-hidden="true" />
              Faltan {faltan === 1 ? "1 materia" : `${faltan} materias`} por aprobar en la revisión doctrinal. Puedes abrirla igual, pero lo recomendado es aprobarlas antes.
            </p>
          )}
          <div className="pa-botones">
            <button type="button" className="pa-boton" data-quieto="" onClick={() => setConfirmando(false)} disabled={ocupado}>Cancelar</button>
            <button type="button" className="pa-boton" data-principal="" onClick={cambiar} disabled={ocupado} data-testid="apertura-confirmar">
              {ocupado ? "Guardando…" : abierta ? "Sí, volver a la vista previa" : "Sí, abrirla para todos"}
            </button>
          </div>
        </div>
      )}
      {error && <p className="text-sm text-ac-mal-t mt-3" role="alert">{error}</p>}
    </section>
  );
}

/** Pendientes: lo que espera aprobación (la declaración y las materias) y lo que espera revisión. */
function Pendientes({ d, irA }: { d: DireccionResumen; irA: IrA }) {
  const contenido = useContenido(d.puede.contenido);
  const c = contenido.data;
  const faltan = c ? c.total - c.aprobadas : 0;
  if (!d.puede.revisar && !d.puede.contenido) return <p className="text-sm text-muted-foreground">Las aprobaciones y las revisiones las hace solo la Administración.</p>;
  return (
    <div className="pa space-y-6 pb-24" data-testid="direccion-pendientes">
      {d.puede.contenido && c && (
        <section className="space-y-2.5">
          <h2 className="pa-grupo pt-0!"><b>Aprobaciones</b></h2>
          <TarjetaDeclaracionSimple declaracion={c.declaracion} />
          <button type="button" onClick={() => irA("materias", { materias: faltan ? "aprobar" : "todas" })} className="pa-tarea" data-testid="pendientes-materias">
            <i aria-hidden="true"><BookCheck /></i>
            <span>
              <b>{faltan ? `${numero(faltan)} ${faltan === 1 ? "materia" : "materias"} por aprobar` : "Todas las materias están aprobadas"}</b>
              <small>Revisión doctrinal: {numero(c.aprobadas)} de {numero(c.total)} aprobadas{c.abiertas ? ` · ${c.abiertas} ${c.abiertas === 1 ? "observación abierta" : "observaciones abiertas"}` : ""}</small>
            </span>
            <ChevronRight aria-hidden="true" />
          </button>
        </section>
      )}
      {d.puede.mentores && <AQuienAcompanar />}
      {d.puede.revisar && <Revisar />}
    </div>
  );
}

/** «A quién acompañar» (Nivel 5): quienes lo pidieron y las personas del Nivel 1 sin mentor, para elegir los mentores. */
function AQuienAcompanar() {
  const enlaces = useEnlaces();
  const q = useAcompanar(true);
  const x = q.data;
  if (!x || (!x.esperan.length && !x.sinMentor.length)) return null;
  return (
    <section id="acompanar-pendientes" className="space-y-2.5 scroll-mt-24" data-testid="acompanar-pendientes">
      <h2 className="pa-grupo pt-0!"><b>A quién acompañar</b><span>{x.esperan.length}</span></h2>
      <p className="text-[13px] leading-[18px] text-muted-foreground px-0.5 -mt-1!">
        En el Nivel 5 cada alumno acompaña a {x.pide} personas hasta que terminan el Nivel 1.
      </p>
      <details className="pa-ayuda px-0.5 -mt-1.5!">
        <summary><CircleHelp aria-hidden="true" /> Cómo se elige a su mentor</summary>
        <p>Abre el perfil de quien empieza (la lista de abajo) y, en «Seguimiento», elige al mentor. El pedido se cumple solo cuando ya acompaña a {x.pide}.</p>
      </details>
      {x.esperan.length > 0 && (
        <ul className="space-y-2">
          {x.esperan.map((a) => (
            <li key={a.userId}>
              <Link href={enlaces.alumno(a.userId)} className="pa-tarea">
                <i aria-hidden="true"><Users /></i>
                <span>
                  <b>{a.nombre}</b>
                  <small>Lo pidió {hace(a.pedido)} · acompaña a {a.acompana} de {x.pide}{a.matricula ? ` · ${a.matricula}` : ""}</small>
                </span>
                <ChevronRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <details className="glass-card group p-3.5 sm:p-5" open={x.esperan.length > 0} data-testid="sin-mentor">
        <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          <span className="pa-cabecera">
            <i aria-hidden="true"><UserRoundSearch /></i>
            <span><b>En el Nivel 1 sin mentor</b><small>{x.sinMentor.length} {x.sinMentor.length === 1 ? "alumno" : "alumnos"}</small></span>
            <ChevronRight className="w-5 h-5 shrink-0 text-ac-tenue transition group-open:rotate-90" aria-hidden="true" />
          </span>
        </summary>
        {x.sinMentor.length === 0 ? (
          <p className="text-sm text-muted-foreground mt-2">Todos los del Nivel 1 ya tienen mentor.</p>
        ) : (
          <ul className="mt-2 pa-entre">
            {x.sinMentor.map((s) => (
              <li key={s.userId}>
                <Link href={`${enlaces.alumno(s.userId)}?tab=seguimiento`} className="flex items-center gap-2.5 py-2">
                  <FotoAlumno nombre={s.nombre} foto={null} className="h-9 w-9 text-[13px]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] leading-[18px] font-semibold truncate">{s.nombre}</span>
                    <span className="block text-xs text-muted-foreground">Empezó {hace(s.desde)}</span>
                  </span>
                  <span className="pa-boton h-9! flex-none! px-3! text-[13px]!">Elegir mentor</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </details>
    </section>
  );
}

/** Cuántas prácticas finales se ven de una vez (las demás, con «Ver más»). */
const DE_FINALES = 6;

function Revisar() {
  const { user } = useAuth();
  const q = useRevision();
  const finales = usePracticasFinales();
  const [abierta, setAbierta] = useState<{ lista: PracticaFinalFila[]; desde: number } | null>(null);
  const [cuantas, setCuantas] = useState(DE_FINALES);
  // (9-dic) Lo de los demás se revisa siempre; lo suyo, solo la Administración (antes salía sin botones y sin decir por
  // qué). Lo que hace en lo suyo queda marcado en el historial, y su tarjeta lo dice.
  const propia = (userId: number) => !!user && user.id === userId;
  const puede = (userId: number) => !propia(userId) || revisaLoSuyo(user?.role);
  if (q.isLoading) return <p className="text-muted-foreground">Cargando lo que hay para revisar…</p>;
  if (!q.data) return <p className="text-sm text-ac-mal-t">{q.error?.message ?? "No se pudo cargar."}</p>;
  const { pendientes, apelaciones, recientes } = q.data;
  const abiertas = apelaciones.filter((a) => a.estado === "pendiente");
  const cerradas = apelaciones.filter((a) => a.estado !== "pendiente");
  const f = finales.data;
  const revisadas = f?.revisadas ?? [];
  const deAntes = cerradas.length + recientes.length + revisadas.length;
  return (
    <div className="space-y-6" data-testid="direccion-revisar">
      {/* (27-dic) las prácticas finales que no llegaron a 100 entran solas; al alumno no se le avisa */}
      {!f && !finales.isLoading ? (
        <section id="pendientes-finales" className="space-y-2.5 scroll-mt-24" data-testid="pendientes-finales">
          <h2 className="pa-grupo pt-0!"><b>Prácticas finales</b></h2>
          <NoLlego mensaje={finales.error?.message} alIntentar={() => void finales.refetch()} />
        </section>
      ) : (
      <GrupoPendientes
        id="pendientes-finales"
        testId="pendientes-finales"
        titulo="Prácticas finales"
        n={f?.total ?? 0}
        vacio={f ? "Nada pendiente." : "Mirando si hay alguna…"}
        corto="No llegaron a 100. Mira si el corrector fue muy exigente: puedes dejar la nota o subirla. Al alumno no le llega ningún aviso."
        mas={{ pregunta: "Cuáles entran aquí", texto: <>De cada alumno, la mejor práctica final de cada materia, si cuenta en su nota y no llegó a 100. Si la repite y saca 100, sale sola; si saca más sin llegar, entra la nueva. No entran las materias que aprobó por suficiencia o por convalidación, ni las que aprobó antes de que las prácticas contaran.</> }}
      >
        {f?.pendientes.slice(0, cuantas).map((x) => <RenglonFinal key={x.id} f={x} alAbrir={() => setAbierta({ lista: f.pendientes, desde: x.id })} />)}
        {f && f.pendientes.length > cuantas && (
          <button type="button" className="pa-boton w-full!" onClick={() => setCuantas(cuantas + DE_FINALES)} data-testid="finales-mas">Ver más ({f.pendientes.length - cuantas})</button>
        )}
      </GrupoPendientes>
      )}
      <GrupoPendientes
        id="pendientes-escritas"
        titulo="Respuestas escritas"
        n={pendientes.length}
        vacio="Nada pendiente."
        corto="El corrector las marcó (nota dudosa, texto pegado, copia de la pregunta o fuera de tiempo). Su nota automática vale mientras nadie la cambie; si la cambias, el alumno recibe un aviso con el motivo."
      >
        {pendientes.map((it) => <TarjetaRevision key={it.id} item={it} puedeRevisar={puede(it.alumno.userId)} propia={propia(it.alumno.userId)} />)}
      </GrupoPendientes>
      <GrupoPendientes
        id="pendientes-apelaciones"
        titulo="Pedidos de revisión"
        n={abiertas.length}
        vacio="No hay pedidos pendientes."
        corto="Cada alumno puede pedirlo una vez por examen, dentro de los 7 días. Revisa sus respuestas, cambia la nota si corresponde y respóndele."
      >
        {abiertas.map((a) => <TarjetaApelacion key={a.id} a={a} puedeRevisar={puede(a.alumno.userId)} propia={propia(a.alumno.userId)} />)}
      </GrupoPendientes>
      <ActividadesPorConfirmar puede={puede} propia={propia} />
      {deAntes > 0 && (
        <details className="group space-y-2.5">
          <summary className="pa-tarea cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            <i aria-hidden="true"><History /></i>
            <span><b>Lo que ya se revisó hace poco</b><small>{deAntes} {deAntes === 1 ? "revisión" : "revisiones"}</small></span>
            <ChevronRight className="transition group-open:rotate-90" aria-hidden="true" />
          </summary>
          <div className="space-y-2.5">
            {revisadas.map((x) => <RenglonFinal key={`f${x.id}`} f={x} alAbrir={() => setAbierta({ lista: [x], desde: x.id })} />)}
            {cerradas.map((a) => <TarjetaApelacion key={a.id} a={a} puedeRevisar={false} />)}
            {recientes.map((it) => <TarjetaRevision key={it.id} item={it} puedeRevisar={puede(it.alumno.userId)} propia={propia(it.alumno.userId)} />)}
          </div>
        </details>
      )}
      {abierta && <VentanaFinal lista={abierta.lista} desde={abierta.desde} puede={puede} propia={propia} alCerrar={() => setAbierta(null)} />}
    </div>
  );
}

function Historial() {
  const enlaces = useEnlaces();
  const q = useHistorial();
  const [cuantos, setCuantos] = useState(DE_A);
  if (q.isLoading) return <p className="text-muted-foreground">Cargando el historial…</p>;
  if (!q.data) return <p className="text-sm text-ac-mal-t">{q.error?.message ?? "No se pudo cargar."}</p>;
  const items = q.data.historial;
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="direccion-historial">
      <TituloParte icono={History}>Las decisiones</TituloParte>
      <p className="-mt-1 text-[13px] leading-[18px] text-muted-foreground">Quién cambió qué, cuándo y por qué.</p>
      <details className="pa-ayuda mb-1">
        <summary><CircleHelp aria-hidden="true" /> Qué queda anotado aquí</summary>
        <p>Notas cambiadas y pedidos respondidos, la gestión del expediente, las actividades confirmadas o devueltas, las evaluaciones del sermón y del proyecto, las defensas programadas, los mentores, la bitácora, los documentos revocados o restaurados, los nombres corregidos, las observaciones y aprobaciones del contenido, las preguntas retiradas y la apertura de la academia.</p>
      </details>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía no hay cambios.</p>
      ) : (
        <ol className="pa-entre">
          {items.slice(0, cuantos).map((h) => (
            <li key={h.id} className="py-2.5 text-sm">
              <p>
                <span className="font-semibold">{h.por}</span> {h.texto.charAt(0).toLowerCase() + h.texto.slice(1)}
                {h.alumno && <> · <Link href={enlaces.alumno(h.alumno.userId)} className="underline">{h.alumno.nombre}</Link></>}
                {h.propio && <> <MarcaLoSuyo /></>}
              </p>
              {h.motivo && <p className="text-muted-foreground mt-0.5">Motivo: «{h.motivo}»</p>}
              <p className="text-xs text-muted-foreground mt-0.5">{new Date(h.fecha).toLocaleString("es", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}</p>
            </li>
          ))}
        </ol>
      )}
      <VerMas quedan={items.length - cuantos} alVer={() => setCuantos((n) => n + DE_A)} />
    </section>
  );
}

const FILTRO_REGISTRO: { id: "" | ActividadItem["tipo"]; texto: string }[] = [
  { id: "", texto: "Todo" },
  { id: "inscripcion", texto: "Inscripciones" },
  { id: "materia", texto: "Materias empezadas" },
  { id: "aprobada", texto: "Materias aprobadas" },
  { id: "nivel", texto: "Niveles completos" },
  { id: "especialidad", texto: "Especialidades" },
];

function Registro() {
  const enlaces = useEnlaces();
  const q = useDireccionActividad();
  const [tipo, setTipo] = useState<"" | ActividadItem["tipo"]>("");
  const [cuantos, setCuantos] = useState(DE_A);
  if (q.isLoading) return <p className="text-muted-foreground">Cargando el registro…</p>;
  if (!q.data) return <p className="text-sm text-ac-mal-t">{q.error?.message ?? "No se pudo cargar."}</p>;
  const items = q.data.actividad.filter((a) => !tipo || a.tipo === tipo);
  return (
    <div className="space-y-3">
      <div className="pa-filtros" role="group" aria-label="Filtrar el registro">
        {FILTRO_REGISTRO.map((f) => (
          <button
            key={f.id || "todo"}
            type="button"
            onClick={() => { setTipo(f.id); setCuantos(DE_A); }}
            aria-pressed={tipo === f.id}
            className="pa-filtro"
          >
            {f.texto}
          </button>
        ))}
      </div>
      <section className="glass-card p-3.5 sm:p-5" data-testid="direccion-registro">
        <ListaActividad items={items.slice(0, cuantos)} enlaceAlumno={enlaces.alumno} vacio="Nada en el registro con este filtro." />
        <VerMas quedan={items.length - cuantos} alVer={() => setCuantos((n) => n + DE_A)} />
      </section>
    </div>
  );
}

/** Las listas largas se abren de 25 en 25: en el teléfono no hay que bajar una página interminable. */
const DE_A = 25;
function VerMas({ quedan, alVer }: { quedan: number; alVer: () => void }) {
  if (quedan <= 0) return null;
  return <div className="pa-botones mt-3"><button type="button" className="pa-boton" onClick={alVer} data-testid="historial-mas">Ver {Math.min(DE_A, quedan)} más (quedan {quedan})</button></div>;
}

/** El historial: lo que hacen los alumnos (inscripciones y avances) y las decisiones de la Administración. */
function HistorialSeccion({ d }: { d: DireccionResumen }) {
  const [ver, setVer] = useState<"alumnos" | "administracion">("alumnos");
  return (
    <div className="space-y-3 pb-24">
      {d.puede.revisar && (
        <div className="pa-modo" data-ancho="" role="group" aria-label="Qué historial ver">
          {[["alumnos", "De los alumnos"], ["administracion", "De la Administración"]].map(([id, texto]) => (
            <button key={id} type="button" onClick={() => setVer(id as typeof ver)} aria-pressed={ver === id}>{texto}</button>
          ))}
        </div>
      )}
      {ver === "alumnos" || !d.puede.revisar ? <Registro /> : <Historial />}
    </div>
  );
}

function Permisos({ role }: { role: string | null | undefined }) {
  const mio = rolAcademia(role);
  // los alumnos no tienen columna: en la academia cada uno ve solo lo suyo
  const columnas = ROLES_ACADEMIA.filter((r) => r.id !== "alumno");
  const [rol, setRol] = useState<RolAcademia>(mio === "alumno" ? "direccion" : mio);
  return (
    <div className="space-y-3.5 pb-24" data-testid="direccion-permisos">
      <section className="glass-card p-3.5 sm:p-5">
        <TituloParte icono={ShieldCheck}>Quién es quién en la academia</TituloParte>
        <p className="-mt-1 text-[13px] leading-[18px] text-muted-foreground">
          En la <strong>academia</strong> se estudia: cada alumno ve solo lo suyo. La <strong>administración de la academia</strong> la maneja solo la Administración; los maestros, los líderes y las iglesias aliadas solo ven el seguimiento.
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 text-sm">
          {ROLES_ACADEMIA.map((r) => (
            <li key={r.id} className="pa-hueco">
              <p className="font-semibold">{r.nombre}{r.id === mio && <span className="pa-nota ml-2" data-tono="dato">Tu rol</span>}</p>
              <p className="text-muted-foreground mt-0.5">{r.quienes}</p>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground mt-3">El rol de cada cuenta se asigna en Administración → Personas → Miembros. El servidor comprueba estos permisos en cada consulta.</p>
      </section>
      <section className="md:hidden space-y-2.5" aria-label="Qué puede hacer cada rol">
        <div className="pa-filtros" role="group" aria-label="De qué rol">
          {columnas.map((r) => <button key={r.id} type="button" className="pa-filtro" aria-pressed={rol === r.id} onClick={() => setRol(r.id)} data-testid={`permisos-${r.id}`}>{r.nombre.replace(" (solo ver)", "")}</button>)}
        </div>
        <ul className="glass-card px-3.5 py-1 pa-hechos">
          {CAPACIDADES.map((c) => {
            const a = c.alcance[rol];
            return (
              <li key={c.id} className="items-start!" data-tono={a === "no" ? undefined : "bien"}>
                <span className="pa-marca-lista mt-0.5" data-lista={a === "no" ? undefined : ""} aria-hidden="true">{a === "no" ? <X strokeWidth={3} /> : <Check strokeWidth={3} />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{c.texto}</span>
                  <small>{c.detalle}</small>
                </span>
                <span className="pa-nota mt-0.5" data-tono={a === "no" ? undefined : "bien"}>{a === "no" ? "No" : textoCelda(rol, a, c.accion)}</span>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="glass-card p-0 overflow-x-auto max-md:hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground border-b border-border">
              <th className="py-2.5 px-4 font-medium">Qué se puede hacer</th>
              {columnas.map((r) => (
                <th key={r.id} className={`py-2.5 px-3 font-medium ${r.id === mio ? "text-foreground" : ""}`}>{r.nombre}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CAPACIDADES.map((c) => (
              <tr key={c.id} className="border-b border-border/60 last:border-0 align-top">
                <td className="py-2.5 px-4">
                  <span className="font-medium">{c.texto}</span>
                  <span className="block text-xs text-muted-foreground">{c.detalle}</span>
                </td>
                {columnas.map((r) => (
                  <td key={r.id} className={`py-2.5 px-3 whitespace-nowrap ${r.id === mio ? "font-semibold" : ""} ${c.alcance[r.id] === "no" ? "text-muted-foreground" : ""}`}>
                    {textoCelda(r.id, c.alcance[r.id], c.accion)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

const SECCIONES = ["inicio", "pendientes", "alumnos", "correos", "mensajes", "materias", "practicas", "personaje", "historial", "permisos"] as const;
/** El nombre de cada sección en el título de la página (el inicio no lo lleva). */
const NOMBRE_SECCION: Record<(typeof SECCIONES)[number], string> = {
  inicio: "", pendientes: "Pendientes", alumnos: "Alumnos", correos: "Correos", mensajes: "Mensajes", materias: "Materias", practicas: "Prácticas",
  personaje: "Personaje", historial: "Historial", permisos: "Quién puede ver y hacer qué",
};
type Seccion = (typeof SECCIONES)[number];
/** Los nombres de antes (los avisos de la campana y los enlaces guardados siguen funcionando). */
const ALIAS: Record<string, Seccion> = { resumen: "inicio", revisar: "pendientes", contenido: "materias", registro: "historial" };
const seccionDe = (t: string | null | undefined): Seccion => ((SECCIONES as readonly string[]).includes(t ?? "") ? (t as Seccion) : ALIAS[t ?? ""] ?? "inicio");

export default function AcademiaDireccion() {
  const { user } = useAuth();
  const area = useArea();
  const enlaces = useEnlaces();
  const q = useDireccionResumen();
  const tabInicial = new URLSearchParams(window.location.search).get("tab");
  const [seccion, setSeccion] = useState<Seccion>(() => seccionDe(tabInicial));
  // (13-dic) el título nombra también la sección: así el «Volver» de la página siguiente dice adónde vuelve («Alumnos»)
  const tituloPanel = area.base === "/admin/academia" ? "Administración de la academia" : "Seguimiento de la academia";
  useTituloAcademia(NOMBRE_SECCION[seccion] ? `${NOMBRE_SECCION[seccion]} · ${tituloPanel}` : tituloPanel);
  // los filtros con que se abren las listas (desde una cifra o un pendiente); `vez` las vuelve a armar
  const [filtroAlumnos, setFiltroAlumnos] = useState<{ f: FiltroAlumnos; vez: number } | null>(null);
  const [verMaterias, setVerMaterias] = useState<{ v: VerMaterias; vez: number } | null>(() => (tabInicial === "contenido" ? { v: "aprobar", vez: 1 } : null));
  const contenido = useContenido(!!q.data?.puede.contenido);
  const irA: IrA = (destino, op) => {
    if (op?.alumnos) setFiltroAlumnos((x) => ({ f: op.alumnos as FiltroAlumnos, vez: (x?.vez ?? 0) + 1 }));
    if (op?.materias) setVerMaterias((x) => ({ v: op.materias!, vez: (x?.vez ?? 0) + 1 }));
    const s = seccionDe(destino);
    setSeccion(s);
    // (13-dic) a Mensajes con un alumno ya elegido (y su mensaje típico): Mensajes los lee de la dirección al abrirse
    const m = op?.mensaje;
    const extra = m ? `&para=${m.para}${m.plantilla ? `&plantilla=${encodeURIComponent(m.plantilla)}` : ""}` : "";
    window.history.replaceState(null, "", `${window.location.pathname}?tab=${s}${extra}`);
    window.setTimeout(() => {
      const el = (op?.ancla && document.getElementById(op.ancla)) || document.getElementById("panel-secciones");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, op?.ancla ? 450 : 30);
  };
  // un aviso de la campana puede pedir bajar a una parte de la sección (&ir=actividades-por-confirmar): se espera a que aparezca
  const irInicial = useRef(new URLSearchParams(window.location.search).get("ir"));
  useEffect(() => {
    const id = irInicial.current;
    if (!id || !q.data) return;
    irInicial.current = null;
    let vueltas = 0;
    const buscar = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (++vueltas < 20) window.setTimeout(buscar, 300);
    };
    window.setTimeout(buscar, 300);
  }, [q.data]);
  if (q.isLoading) return <Cargando />;
  if (!q.data) {
    const sinSesion = q.error?.status === 401;
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <Lock className="w-12 h-12 mx-auto text-ac-fuego" aria-hidden="true" />
          <p className="text-lg mt-4 mb-6">{q.error?.message ?? "No se pudo cargar el panel."}</p>
          {sinSesion ? (
            <a href={loginUrl(area.base)}><Button className="fire-btn-primary h-12 px-7">Entrar</Button></a>
          ) : (
            <Link href="/academia"><Button variant="outline" className="h-12 px-7">Volver a la academia</Button></Link>
          )}
        </div>
      </Layout>
    );
  }
  const d = q.data;
  const administra = d.rol === "direccion";
  const c = contenido.data;
  const porAprobar = c ? c.total - c.aprobadas + (c.declaracion.aprobacion?.vigente ? 0 : 1) : 0;
  const pendientes = (d.puede.revisar ? d.pendientes.escritas + (d.pendientes.finales ?? 0) + d.pendientes.apelaciones + d.pendientes.actividades + (d.pendientes.acompanar ?? 0) : 0) + (d.puede.contenido ? porAprobar : 0);
  const items: { id: Seccion; texto: string; icono: typeof Inbox; badge?: number; si?: boolean }[] = [
    { id: "inicio", texto: "Inicio", icono: LayoutDashboard },
    { id: "pendientes", texto: "Pendientes", icono: Inbox, badge: pendientes, si: d.puede.revisar || d.puede.contenido },
    { id: "alumnos", texto: "Alumnos", icono: Users, badge: (d.ayudaTotal ?? d.ayuda.length) || undefined },
    // (24-dic) los correos listos: de la cuenta a la inscripción y a la primera lección
    { id: "correos", texto: "Correos", icono: MailPlus, si: administra },
    // (13-dic) escribirle a los alumnos y la cartelera del salón
    { id: "mensajes", texto: "Mensajes", icono: Mail, si: !!d.puede.mensajes },
    { id: "materias", texto: "Materias", icono: BookOpen },
    { id: "practicas", texto: "Prácticas", icono: Flame, si: !!d.puede.contenido },
    { id: "personaje", texto: "Personaje", icono: Shirt, si: administra },
    { id: "historial", texto: "Historial", icono: History },
  ];
  return (
    <Layout>
      <div className="pa-zona max-w-6xl mx-auto px-4 pt-4 sm:pt-6 pb-10">
        <Volver a={area.volver.href} texto={area.volver.texto} />
        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="data-label text-ac-pri-texto">{NOMBRE_ACADEMIA}</p>
            <h1 className="titulo-academia text-2xl sm:text-4xl mt-1" data-testid="direccion-titulo">
              {administra ? "Administración" : d.alcance === "iglesia" ? "Los alumnos de tu iglesia" : "Seguimiento"}
            </h1>
            <p className="hidden sm:block text-sm text-muted-foreground mt-1" data-testid="direccion-alcance">
              {administra
                ? "Lo que te toca, tus alumnos y las materias. Para estudiar, entra a la academia como cualquier alumno."
                : d.alcance === "iglesia"
                  ? `Los alumnos de ${d.iglesia?.nombre ?? "tu iglesia"}: su avance, sus notas y su ficha. Solo para ver.`
                  : "Todos los alumnos: su avance y sus notas, sin sus datos de contacto. Solo para ver."}
            </p>
          </div>
          {d.puede.exportar && <MenuDescargas />}
        </div>

        <TiraPestanas id="panel-secciones" activa={seccion} className="mt-4 scroll-mt-20" aria-label="Secciones del panel">
          <ul className="flex gap-2 w-max pb-1">
            {items.filter((s) => s.si !== false).map((s) => {
              const Icono = s.icono;
              const activa = seccion === s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => irA(s.id)}
                    aria-current={activa ? "page" : undefined}
                    className={`inline-flex items-center gap-2 rounded-full h-11 px-4 lg:gap-1.5 lg:px-3 text-sm font-medium border whitespace-nowrap transition-colors ${activa ? "bg-ac-pri border-ac-pri text-white" : "bg-card border-border hover:border-ac-pri"}`}
                    data-testid={`seccion-${s.id}`}
                  >
                    <Icono className="w-4 h-4" aria-hidden="true" /> {s.texto}
                    {s.badge ? <span className={`rounded-full text-[11px] px-1.5 leading-5 font-semibold ${activa ? "bg-white text-ac-pri-texto" : "bg-[#de431d] text-white"}`}>{numero(s.badge)}</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </TiraPestanas>

        <div className="mt-5">
          {seccion === "inicio" && (
            <div className="space-y-6 pb-24" data-testid="direccion-inicio">
              {d.puede.abrir && !d.abierta && <Apertura abierta={d.abierta} irA={irA} />}
              <div className="space-y-2.5">
                <LoQueTeToca d={d} irA={irA} />
                {administra && <TarjetaPorInscribir alAbrir={() => irA("correos")} />}
              </div>
              <Cifras d={d} irA={irA} />
              <NecesitanAyuda d={d} irA={irA} enlaceAlumno={enlaces.alumno} />
              <Tendencias d={d} />
              <ActividadYDatos d={d} irA={irA} enlaceAlumno={enlaces.alumno} />
              {d.puede.abrir && d.abierta && <Apertura abierta={d.abierta} irA={irA} />}
              <button type="button" className="text-sm text-muted-foreground underline" onClick={() => irA("permisos")} data-testid="ver-permisos">¿Quién puede ver y hacer qué en el panel?</button>
            </div>
          )}
          {seccion === "pendientes" && <Pendientes d={d} irA={irA} />}
          {seccion === "alumnos" && <TablaAlumnos key={filtroAlumnos?.vez ?? 0} resumen={d} inicial={filtroAlumnos?.f} irA={irA} enlaceAlumno={enlaces.alumno} />}
          {seccion === "correos" && administra && <Suspense fallback={<Cargando />}><PanelCorreos /></Suspense>}
          {seccion === "mensajes" && d.puede.mensajes && <PanelMensajes enlaceAlumno={enlaces.alumno} />}
          {seccion === "materias" && <PanelMaterias key={verMaterias?.vez ?? 0} d={d} inicial={verMaterias?.v} />}
          {seccion === "practicas" && d.puede.contenido && <PanelPracticas enlaceAlumno={enlaces.alumno} />}
          {seccion === "personaje" && administra && (
            <Suspense fallback={<Cargando />}>
              <div className="space-y-6">
                <PersonajesVivos />
                <BancoPersonaje />
              </div>
            </Suspense>
          )}
          {seccion === "historial" && <HistorialSeccion d={d} />}
          {seccion === "permisos" && <Permisos role={user?.role} />}
        </div>
      </div>
    </Layout>
  );
}
