// Un alumno en el panel de seguimiento: su ficha (con permiso de ver el contacto), su avance en cada materia, sus
// niveles, sus certificados y su actividad (server/academia-direccion.ts). Aquí llevan los avisos de cada inscripción.
import { useState } from "react";
import { Link, useParams } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { revisaLoSuyo } from "@shared/academia-permisos";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Award, BookOpen, Brain, ClipboardList, History, LayoutDashboard, ListChecks, Lock, Mail, MessageSquareText, PenLine, ShieldOff, ShieldCheck, UserRound } from "lucide-react";
import { usePerfilAlumno } from "@/components/academia/api-perfil";
import { ActividadesPerfil, AprendizajePerfil, BitacoraPerfil, ResumenPerfil } from "@/components/academia/perfil-alumno";
import { InformePorMateria } from "@/components/academia/informe-materia";
import { Layout } from "@/components/layout";
import { Volver } from "@/components/volver";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { loginUrl } from "@/lib/login-redirect";
import { BAUTISMO, COMO_CONOCIO, TIEMPO_FE, etiquetaDe } from "@shared/academia-inscripcion";
import type { AlumnoDetalle } from "@shared/academia-direccion";
import { accionDocumento, corregirNombre, useDireccionAlumno, useEscritasAlumno } from "@/components/academia/api";
import { TarjetaRevision } from "@/components/academia/revision";
import { MentorAlumno } from "@/components/academia/mentores";
import { GestionMateriaPanel, HerramientasAlumno } from "@/components/academia/gestion";
import { useArea } from "@/components/academia/area";
import { TiraPestanas } from "@/components/academia/direccion/tira";
import { useCorreoListo } from "@/components/admin/correos/correo-listo";
import { Cargando } from "@/components/academia/ui";
import { ChipEstatus, ListaActividad, NivelesYCertificados, fecha, hace } from "@/components/academia/seguimiento";
import { VitrinaInsignias, insigniasDe } from "@/components/academia/insignias";

const fechaNacimiento = (f: string) => new Date(`${f}T12:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function CorregirNombre({ d }: { d: AlumnoDetalle }) {
  const qc = useQueryClient();
  const [abierto, setAbierto] = useState(false);
  const [nombres, setNombres] = useState(d.ficha?.nombres ?? "");
  const [apellidos, setApellidos] = useState(d.ficha?.apellidos ?? "");
  const [motivo, setMotivo] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const guardar = async () => {
    setOcupado(true);
    setAviso(null);
    try {
      const r = await corregirNombre(d.fila.userId, { nombres, apellidos, motivo });
      setAviso({ ok: true, texto: `Quedó «${r.nombre}» en la ficha y en ${r.documentos} ${r.documentos === 1 ? "documento" : "documentos"}.` });
      setAbierto(false);
      setMotivo("");
      void qc.invalidateQueries({ queryKey: ["academia", "direccion"] });
    } catch (e: any) {
      setAviso({ ok: false, texto: e.message });
    } finally {
      setOcupado(false);
    }
  };
  return (
    <div className="mt-4">
      {abierto ? (
        <div className="rounded-xl border border-border p-3 space-y-2" data-testid="corregir-nombre">
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="text-sm">Nombres<Input value={nombres} onChange={(e) => setNombres(e.target.value)} className="mt-1 h-10 text-[16px]" /></label>
            <label className="text-sm">Apellidos<Input value={apellidos} onChange={(e) => setApellidos(e.target.value)} className="mt-1 h-10 text-[16px]" /></label>
          </div>
          <label className="text-sm block">Motivo (queda registrado y lo ve el alumno)<Textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} maxLength={500} className="mt-1 text-[16px]" /></label>
          <p className="text-xs text-muted-foreground">Cambia el nombre en la ficha y en todos sus documentos vigentes.</p>
          <div className="flex gap-2">
            <Button size="sm" className="fire-btn-primary" onClick={guardar} disabled={ocupado || motivo.trim().length < 8} data-testid="corregir-nombre-guardar">{ocupado ? "Guardando…" : "Guardar el nombre"}</Button>
            <Button size="sm" variant="ghost" onClick={() => setAbierto(false)} disabled={ocupado}>Cancelar</Button>
          </div>
        </div>
      ) : (
        <Button size="sm" variant="outline" onClick={() => setAbierto(true)} data-testid="corregir-nombre-abrir"><PenLine className="w-4 h-4 mr-1.5" /> Corregir el nombre</Button>
      )}
      {aviso && <p className={`text-sm mt-2 ${aviso.ok ? "text-ac-bien-t" : "text-ac-mal-t"}`} role="status">{aviso.texto}</p>}
    </div>
  );
}

/** Los documentos del alumno, con revocar o volver a dar por válido (siempre con un motivo). */
function Documentos({ d }: { d: AlumnoDetalle }) {
  const qc = useQueryClient();
  const [abierto, setAbierto] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const actuar = async (codigo: string, accion: "revocar" | "restaurar") => {
    setOcupado(true);
    setError(null);
    try {
      await accionDocumento(codigo, accion, motivo);
      setAbierto(null);
      setMotivo("");
      void qc.invalidateQueries({ queryKey: ["academia", "direccion"] });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <section className="glass-card p-5" data-testid="alumno-documentos">
      <h2 className="font-semibold flex items-center gap-2 mb-3"><Award className="w-4 h-4 text-ac-pri-texto" /> Documentos</h2>
      {d.certificados.length === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía no tiene certificados.</p>
      ) : (
        <ul className="space-y-3 text-sm">
          {d.certificados.map((c) => (
            <li key={c.codigo} className="border-b border-border/60 pb-3 last:border-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0">
                  <Link href={`/academia/certificado/${c.codigo}`} className="font-medium hover:underline">{c.titulo}</Link>
                  <span className="block text-xs text-muted-foreground tracking-wider">{c.codigo} · {c.nombre}{c.nota != null ? ` · nota ${c.nota}` : ""}</span>
                  {c.revocado && <span className="block text-xs text-ac-mal-t">Revocado el {fecha(c.revocado)}{c.motivo ? `: «${c.motivo}»` : ""}</span>}
                </span>
                {abierto !== c.codigo && (
                  <Button size="sm" variant="outline" onClick={() => { setAbierto(c.codigo); setMotivo(""); setError(null); }} data-testid="documento-accion">
                    {c.revocado ? <><ShieldCheck className="w-4 h-4 mr-1.5" /> Volver a darlo por válido</> : <><ShieldOff className="w-4 h-4 mr-1.5" /> Revocar</>}
                  </Button>
                )}
              </div>
              {abierto === c.codigo && (
                <div className="mt-2 rounded-xl border border-border p-3 space-y-2">
                  <label className="text-sm block">Motivo (queda registrado y lo ve el alumno)<Textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} maxLength={500} className="mt-1 text-[16px]" data-testid="documento-motivo" /></label>
                  <div className="flex gap-2">
                    <Button size="sm" className="fire-btn-primary" onClick={() => actuar(c.codigo, c.revocado ? "restaurar" : "revocar")} disabled={ocupado || motivo.trim().length < 8} data-testid="documento-confirmar">
                      {ocupado ? "Guardando…" : c.revocado ? "Sí, darlo por válido" : "Sí, revocarlo"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setAbierto(null)} disabled={ocupado}>Cancelar</Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {error && <p className="text-sm text-ac-mal-t mt-2" role="alert">{error}</p>}
    </section>
  );
}

/** Todas sus respuestas escritas: cualquiera se puede revisar, no solo las que marcó el corrector. */
function Escritas({ id, propio, bloqueado }: { id: string; propio: boolean; bloqueado: boolean }) {
  const q = useEscritasAlumno(id);
  if (q.isLoading) return <p className="text-muted-foreground">Cargando sus respuestas escritas…</p>;
  const lista = q.data?.escritas ?? [];
  return (
    <section className="space-y-3" data-testid="alumno-escritas">
      <h2 className="font-semibold flex items-center gap-2"><PenLine className="w-4 h-4 text-ac-pri-texto" /> Respuestas escritas</h2>
      {lista.length === 0 ? <p className="text-sm text-muted-foreground">Todavía no escribió en ningún examen.</p> : lista.map((it) => <TarjetaRevision key={it.id} item={it} puedeRevisar={!bloqueado} propia={propio} conAlumno={false} />)}
      {bloqueado && lista.length > 0 && <p className="text-xs text-muted-foreground">Son tus propias respuestas: las revisa la Administración.</p>}
    </section>
  );
}

function Ficha({ d, bloqueado }: { d: AlumnoDetalle; bloqueado: boolean }) {
  const f = d.ficha;
  const a = d.fila;
  const filas: [string, string][] = f
    ? [
        ["Teléfono o WhatsApp", f.telefono],
        ["Correo", a.correo ?? ""],
        ["Fecha de nacimiento", f.nacimiento ? fechaNacimiento(f.nacimiento) : ""],
        ["País y ciudad", [f.pais, f.ciudad].filter(Boolean).join(" · ")],
        ["Iglesia", f.iglesiaNombre ?? f.iglesiaOtra],
        ["Pastor o líder", f.pastor],
        ["Tiempo en la fe", etiquetaDe(TIEMPO_FE, f.tiempoFe)],
        ["Bautismo en agua", etiquetaDe(BAUTISMO, f.bautismo)],
        ["Sirve en", f.ministerio],
        ["Conoció la academia por", etiquetaDe(COMO_CONOCIO, f.comoConocio)],
        ["Lo que espera aprender", f.espera],
      ]
    : [
        ["País y ciudad", [a.pais, a.ciudad].filter(Boolean).join(" · ")],
        ["Iglesia", a.iglesia],
      ];
  return (
    <section className="glass-card p-5" data-testid="alumno-ficha">
      <h2 className="font-semibold flex items-center gap-2 mb-3"><UserRound className="w-4 h-4 text-ac-pri-texto" /> Ficha de inscripción</h2>
      <dl className="grid gap-3 sm:grid-cols-2 text-[15px]">
        {filas.map(([k, v]) => (
          <div key={k} className={k === "Lo que espera aprender" ? "sm:col-span-2" : ""}>
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className={v ? "whitespace-pre-line break-words" : "text-muted-foreground"}>{v || "—"}</dd>
          </div>
        ))}
      </dl>
      {!f && <p className="text-xs text-muted-foreground mt-4 flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Los datos de contacto los ven la Administración de la academia y la iglesia del alumno.</p>}
      {f && <p className="text-xs text-muted-foreground mt-4">Ficha actualizada el {fecha(f.actualizada)}.</p>}
      {d.puede.documentos && f && !bloqueado && <CorregirNombre d={d} />}
    </section>
  );
}

const PESTANAS_PERFIL = ["resumen", "informe", "aprendizaje", "actividades", "seguimiento", "ficha"] as const;
type PestanaPerfil = (typeof PESTANAS_PERFIL)[number];
const pestanaDe = (t: string | null): PestanaPerfil => (t === "materias" ? "informe" : (PESTANAS_PERFIL as readonly string[]).includes(t ?? "") ? (t as PestanaPerfil) : "resumen");

export default function AcademiaDireccionAlumno() {
  const { alumnoId } = useParams<{ alumnoId: string }>();
  const { user } = useAuth();
  const area = useArea();
  const { escribir: correo, ventana: ventanaCorreo } = useCorreoListo();
  const q = useDireccionAlumno(alumnoId);
  const perfil = usePerfilAlumno(alumnoId, !!q.data);
  // (13-dic) con el nombre del alumno: así lo nombra también el «Volver» de la página siguiente (Mensajes, una materia)
  const tituloPerfil = area.base === "/admin/academia" ? "Perfil del alumno · Administración" : "Perfil del alumno";
  const nombreAlumno = q.data?.fila?.nombre?.trim();
  useTituloAcademia(nombreAlumno ? `${nombreAlumno} · ${tituloPerfil}` : tituloPerfil);
  // la materia que la Administración está gestionando (el panel lateral)
  const [materiaGestion, setMateriaGestion] = useState<string | null>(null);
  const [tab, setTabEstado] = useState<PestanaPerfil>(() => pestanaDe(new URLSearchParams(window.location.search).get("tab")));
  const setTab = (t: PestanaPerfil) => {
    setTabEstado(t);
    window.history.replaceState(null, "", `${window.location.pathname}?tab=${t}`);
  };
  if (q.isLoading) return <Cargando />;
  if (!q.data) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <p className="text-lg mb-6">{q.error?.message ?? "No se pudo cargar al alumno."}</p>
          {q.error?.status === 401 ? (
            <a href={loginUrl()}><Button className="fire-btn-primary h-12 px-7">Entrar</Button></a>
          ) : (
            <Link href={area.base}><Button variant="outline" className="h-12 px-7">Volver al panel</Button></Link>
          )}
        </div>
      </Layout>
    );
  }
  const d = q.data;
  const a = d.fila;
  const propio = !!user && user.id === a.userId;
  // (9-dic) la Administración gestiona y revisa también su propio expediente (queda marcado en el historial); su
  // bitácora de seguimiento, no
  const bloqueado = propio && !revisaLoSuyo(user?.role);
  const gestiona = !!d.puede.gestionar && !bloqueado && !!d.gestion;
  const altas = perfil.data?.alertas.filter((x) => x.gravedad === "alta") ?? [];
  const items: { id: PestanaPerfil; texto: string; icono: typeof BookOpen; badge?: number }[] = [
    { id: "resumen", texto: "Resumen", icono: LayoutDashboard, badge: perfil.data?.alertas.filter((x) => x.gravedad !== "info").length || undefined },
    { id: "informe", texto: "Informe por materia", icono: BookOpen },
    { id: "aprendizaje", texto: "Aprendizaje", icono: Brain },
    { id: "actividades", texto: "Actividades", icono: ListChecks },
    { id: "seguimiento", texto: "Seguimiento", icono: ClipboardList },
    { id: "ficha", texto: "Ficha", icono: UserRound },
  ];
  const cargando = <p className="text-muted-foreground">Preparando el perfil…</p>;
  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 pt-4 sm:pt-6 pb-28 space-y-5">
        <Volver a={`${area.base}?tab=alumnos`} texto="Los alumnos" />
        <header className="flex items-start gap-3 sm:gap-4">
          {d.ficha?.foto && <img src={d.ficha.foto} alt={`Foto del carné de ${a.nombre}`} className="w-16 h-20 sm:w-20 sm:h-[100px] rounded-xl object-cover border border-ac-pri/30 shrink-0" data-testid="alumno-foto" />}
          <div className="min-w-0">
            <p className="data-label text-ac-pri-texto">Matrícula {a.matricula}</p>
            <h1 className="titulo-academia text-2xl sm:text-4xl mt-1 leading-tight" data-testid="alumno-nombre">{a.nombre}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-2 text-sm">
              <ChipEstatus e={a.estatus} />
              <span className="text-muted-foreground">Última actividad {hace(a.ultima)}</span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">{[a.iglesia, a.pais, `inscrito el ${fecha(a.desde)}`].filter(Boolean).join(" · ")}</p>
            {d.puede.mensajes && !propio && (
              <div className={`mt-3 grid max-w-sm gap-2 ${d.puede.correos ? "grid-cols-2" : ""}`}>
                {d.puede.correos && (
                  <Button className="fire-btn-primary h-11 gap-2 px-3" onClick={() => correo([a.userId])} data-testid="alumno-enviar-correo">
                    <Mail className="w-4 h-4" aria-hidden="true" /> Enviar correo
                  </Button>
                )}
                <Button asChild variant={d.puede.correos ? "outline" : "default"} className={`h-11 gap-2 px-3 ${d.puede.correos ? "" : "fire-btn-primary"}`}>
                  <Link href={`${area.base}?tab=mensajes&para=${a.userId}`} data-testid="alumno-escribirle">
                    <MessageSquareText className="w-4 h-4" aria-hidden="true" /> Mensaje
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </header>

        {propio && !bloqueado && (
          <p className="rounded-xl border border-ac-info-b/50 bg-ac-info-f p-3 text-sm" data-testid="perfil-propio">
            <span className="font-semibold">Es tu propio expediente.</span> <span>Como eres la Administración, puedes revisar y gestionar lo tuyo: cada cambio queda marcado en el historial.</span>
          </p>
        )}

        {altas.length > 0 && tab !== "resumen" && (
          <button type="button" onClick={() => setTab("resumen")} className="w-full text-left glass-card p-3 border border-ac-mal-b/60 text-sm flex items-center gap-2" data-testid="perfil-aviso-alertas">
            <AlertTriangle className="w-4 h-4 text-ac-mal-t shrink-0" aria-hidden="true" />
            <span className="flex-1">{altas.map((x) => x.titulo).join(" · ")}</span>
            <span className="font-medium">Ver</span>
          </button>
        )}

        <TiraPestanas activa={tab} aria-label="Secciones del perfil" data-testid="perfil-pestanas">
          <ul className="flex gap-2 w-max pb-1">
            {items.map((s) => {
              const Icono = s.icono;
              const activa = tab === s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setTab(s.id)}
                    aria-current={activa ? "page" : undefined}
                    className={`inline-flex items-center gap-2 rounded-full h-11 px-4 text-sm font-medium border whitespace-nowrap transition-colors ${activa ? "bg-ac-pri border-ac-pri text-white" : "bg-card border-border hover:border-ac-pri"}`}
                    data-testid={`perfil-tab-${s.id}`}
                  >
                    <Icono className="w-4 h-4" aria-hidden="true" /> {s.texto}
                    {s.badge ? <span className={`rounded-full text-[11px] px-1.5 leading-5 font-semibold ${activa ? "bg-white text-ac-pri-texto" : "bg-[#de431d] text-white"}`}>{s.badge}</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </TiraPestanas>

        <div>
          {tab === "resumen" && (perfil.isLoading ? cargando : perfil.data ? <ResumenPerfil p={perfil.data} id={a.userId} /> : <p className="text-sm text-ac-mal-t">{perfil.error?.message ?? "No se pudo preparar el perfil."}</p>)}
          {tab === "informe" && (perfil.data ? <InformePorMateria alumnoId={a.userId} materias={perfil.data.materias} alGestionar={gestiona ? setMateriaGestion : undefined} /> : cargando)}
          {tab === "aprendizaje" && (perfil.data ? <AprendizajePerfil p={perfil.data} /> : cargando)}
          {tab === "actividades" && (perfil.data ? <ActividadesPerfil p={perfil.data} /> : cargando)}
          {tab === "seguimiento" && (
            <div className="space-y-5">
              {perfil.data?.puede.seguimiento && !propio && <BitacoraPerfil p={perfil.data} alumnoId={a.userId} nombre={a.nombre.split(" ")[0]} />}
              {gestiona && <HerramientasAlumno d={d} alGestionar={(m) => { setMateriaGestion(m); setTab("informe"); }} />}
              <MentorAlumno d={d} bloqueado={bloqueado} />
              <section className="glass-card p-4 sm:p-5">
                <h2 className="font-semibold flex items-center gap-2 mb-3"><History className="w-4 h-4 text-ac-pri-texto" aria-hidden="true" /> Su actividad</h2>
                <ListaActividad items={d.actividad} />
              </section>
            </div>
          )}
          {tab === "ficha" && (
            <div className="space-y-5">
              <Ficha d={d} bloqueado={bloqueado} />
              <VitrinaInsignias insignias={insigniasDe(d.materias)} propio={propio} />
              <NivelesYCertificados d={d} sinCertificados={d.puede.documentos && !bloqueado} />
              {d.puede.documentos && !bloqueado && <Documentos d={d} />}
              {d.puede.revisar && alumnoId && <Escritas id={alumnoId} propio={propio} bloqueado={bloqueado} />}
            </div>
          )}
        </div>
        {gestiona && <GestionMateriaPanel alumnoId={a.userId} nombre={a.nombre} materiaId={materiaGestion} alCerrar={() => setMateriaGestion(null)} />}
        {ventanaCorreo}
      </div>
    </Layout>
  );
}
