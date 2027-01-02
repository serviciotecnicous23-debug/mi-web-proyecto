// Un alumno en el panel de seguimiento: su ficha (con permiso de ver el contacto), su avance en cada materia, sus
// niveles, sus certificados y su actividad (server/academia-direccion.ts). Aquí llevan los avisos de cada inscripción.
import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { revisaLoSuyo } from "@shared/academia-permisos";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle, Award, BookOpen, Brain, Cake, ChevronRight, ClipboardList, Droplets, HandHeart, History, Landmark, LayoutDashboard, ListChecks, Lock, Mail, MapPin, Megaphone, MessageSquareText, MessagesSquare, PenLine, Phone,
  ShieldOff, ShieldCheck, Sprout, Target, Trophy, UserRound, type LucideIcon,
} from "lucide-react";
import { NOMBRE_SITUACION, situacionDe } from "@shared/academia-tabla";
import { usePerfilAlumno, useVistazo } from "@/components/academia/api-perfil";
import { FotoConAvance, Huecos, ICONO_SITUACION, TituloParte } from "@/components/academia/direccion/graficos-alumno";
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
import { useFichaDeCorreos, usePersonasCorreo } from "@/components/admin/correos/api-correos";
import { useCorreoListo } from "@/components/admin/correos/correo-listo";
import { CorreosDeFicha } from "@/components/admin/correos/correos-de-ficha";
import { fechaYHora } from "@/components/admin/correos/piezas";
import { useMensajeDirecto } from "@/components/admin/mensajes/mensaje-directo";
import { Cargando } from "@/components/academia/ui";
import { ListaActividad, NivelesYCertificados, fecha, hace, numero } from "@/components/academia/seguimiento";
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
        <div className="pa-hueco space-y-2" data-testid="corregir-nombre">
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="text-sm font-semibold">Nombres<Input value={nombres} onChange={(e) => setNombres(e.target.value)} className="mt-1 h-11 rounded-xl bg-ac-sup text-[16px] font-normal" /></label>
            <label className="text-sm font-semibold">Apellidos<Input value={apellidos} onChange={(e) => setApellidos(e.target.value)} className="mt-1 h-11 rounded-xl bg-ac-sup text-[16px] font-normal" /></label>
          </div>
          <label className="text-sm font-semibold block">Motivo (queda registrado y lo ve el alumno)<Textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} maxLength={500} className="mt-1 rounded-xl bg-ac-sup text-[16px] font-normal" /></label>
          <p className="text-xs text-muted-foreground">Cambia el nombre en la ficha y en todos sus documentos vigentes.</p>
          <div className="pa-botones">
            <button type="button" className="pa-boton" data-quieto="" onClick={() => setAbierto(false)} disabled={ocupado}>Cancelar</button>
            <button type="button" className="pa-boton" data-principal="" onClick={guardar} disabled={ocupado || motivo.trim().length < 8} data-testid="corregir-nombre-guardar">{ocupado ? "Guardando…" : "Guardar el nombre"}</button>
          </div>
        </div>
      ) : (
        <div className="pa-botones"><button type="button" className="pa-boton" onClick={() => setAbierto(true)} data-testid="corregir-nombre-abrir"><PenLine aria-hidden="true" /> Corregir el nombre</button></div>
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
    <section className="glass-card p-3.5 sm:p-5" data-testid="alumno-documentos">
      <TituloParte icono={Award} nota={d.certificados.length || undefined}>Documentos</TituloParte>
      {d.certificados.length === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía no tiene certificados: salen solos al completar un nivel o una especialidad.</p>
      ) : (
        <ul className="pa-entre text-sm">
          {d.certificados.map((c) => (
            <li key={c.codigo} className="py-2.5 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="min-w-[13rem] flex-1">
                  <Link href={`/academia/certificado/${c.codigo}`} className="font-semibold hover:underline">{c.titulo}</Link>
                  <span className="block text-xs text-muted-foreground tracking-wider">{c.codigo} · {c.nombre}{c.nota != null ? ` · nota ${c.nota}` : ""}</span>
                  {c.revocado && <span className="block text-xs text-ac-mal-t">Revocado el {fecha(c.revocado)}{c.motivo ? `: «${c.motivo}»` : ""}</span>}
                </span>
                {abierto !== c.codigo && (
                  <button type="button" className="pa-boton ml-auto h-10! flex-none! px-3! text-[13px]!" data-tono={c.revocado ? undefined : "atender"} onClick={() => { setAbierto(c.codigo); setMotivo(""); setError(null); }} data-testid="documento-accion">
                    {c.revocado ? <><ShieldCheck aria-hidden="true" /> Darlo por válido</> : <><ShieldOff aria-hidden="true" /> Revocar</>}
                  </button>
                )}
              </div>
              {abierto === c.codigo && (
                <div className="pa-hueco mt-2 space-y-2">
                  <label className="text-sm font-semibold block">Motivo (queda registrado y lo ve el alumno)<Textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} maxLength={500} className="mt-1 rounded-xl bg-ac-sup text-[16px] font-normal" data-testid="documento-motivo" /></label>
                  <div className="pa-botones">
                    <button type="button" className="pa-boton" data-quieto="" onClick={() => setAbierto(null)} disabled={ocupado}>Cancelar</button>
                    <button type="button" className="pa-boton" data-principal="" data-tono={c.revocado ? undefined : "atender"} onClick={() => actuar(c.codigo, c.revocado ? "restaurar" : "revocar")} disabled={ocupado || motivo.trim().length < 8} data-testid="documento-confirmar">
                      {ocupado ? "Guardando…" : c.revocado ? "Sí, darlo por válido" : "Sí, revocarlo"}
                    </button>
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
  if (!q.data) return <p className="text-sm text-ac-mal-t" role="alert">{q.error?.message ?? "No se pudo cargar."}</p>;
  const lista = q.data.escritas;
  return (
    <section className={lista.length ? "space-y-3" : "glass-card p-3.5 sm:p-5"} data-testid="alumno-escritas">
      <TituloParte icono={PenLine} nota={lista.length || undefined}>Respuestas escritas</TituloParte>
      {lista.length === 0 ? <p className="text-sm text-muted-foreground">Todavía no escribió en ningún examen.</p> : lista.map((it) => <TarjetaRevision key={it.id} item={it} puedeRevisar={!bloqueado} propia={propio} conAlumno={false} />)}
      {bloqueado && lista.length > 0 && <p className="text-xs text-muted-foreground">Son tus propias respuestas: las revisa la Administración.</p>}
    </section>
  );
}

function Ficha({ d, bloqueado }: { d: AlumnoDetalle; bloqueado: boolean }) {
  const f = d.ficha;
  const a = d.fila;
  const filas: [LucideIcon, string, string][] = f
    ? [
        [Phone, "Teléfono o WhatsApp", f.telefono],
        [Mail, "Correo", a.correo ?? ""],
        [Cake, "Fecha de nacimiento", f.nacimiento ? fechaNacimiento(f.nacimiento) : ""],
        [MapPin, "País y ciudad", [f.pais, f.ciudad].filter(Boolean).join(" · ")],
        [Landmark, "Iglesia", f.iglesiaNombre ?? f.iglesiaOtra],
        [UserRound, "Pastor o líder", f.pastor],
        [Sprout, "Tiempo en la fe", etiquetaDe(TIEMPO_FE, f.tiempoFe)],
        [Droplets, "Bautismo en agua", etiquetaDe(BAUTISMO, f.bautismo)],
        [HandHeart, "Sirve en", f.ministerio],
        [Megaphone, "Conoció la academia por", etiquetaDe(COMO_CONOCIO, f.comoConocio)],
        [Target, "Lo que espera aprender", f.espera],
      ]
    : [
        [MapPin, "País y ciudad", [a.pais, a.ciudad].filter(Boolean).join(" · ")],
        [Landmark, "Iglesia", a.iglesia],
      ];
  // lo que dejó sin llenar va en una sola línea: un renglón vacío por dato no dice nada
  const faltan = filas.filter(([, , v]) => !v).map(([, k]) => k.toLocaleLowerCase("es"));
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="alumno-ficha">
      <TituloParte icono={ClipboardList}>Ficha de inscripción</TituloParte>
      <dl className="pa-ficha -my-2">
        {filas.filter(([, , v]) => v).map(([Icono, k, v]) => (
          <div key={k} data-ancho={k === "Lo que espera aprender" ? "" : undefined}>
            <Icono aria-hidden="true" />
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {faltan.length > 0 && <p className="mt-4 text-sm text-muted-foreground">Sin anotar: {faltan.join(", ")}.</p>}
      {!f && <p className="text-xs text-muted-foreground mt-4 flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Los datos de contacto los ven la Administración de la academia y la iglesia del alumno.</p>}
      {f && <p className="text-xs text-muted-foreground mt-4">Ficha actualizada el {fecha(f.actualizada)}.</p>}
      {d.puede.documentos && f && !bloqueado && <CorregirNombre d={d} />}
    </section>
  );
}

const PESTANAS_PERFIL = ["resumen", "informe", "aprendizaje", "actividades", "seguimiento", "correos", "ficha"] as const;
type PestanaPerfil = (typeof PESTANAS_PERFIL)[number];
const pestanaDe = (t: string | null): PestanaPerfil => (t === "materias" ? "informe" : (PESTANAS_PERFIL as readonly string[]).includes(t ?? "") ? (t as PestanaPerfil) : "resumen");

export default function AcademiaDireccionAlumno() {
  const { alumnoId } = useParams<{ alumnoId: string }>();
  const { user } = useAuth();
  const area = useArea();
  const [, irA] = useLocation();
  const { escribir: correo, ventana: ventanaCorreo } = useCorreoListo();
  const { escribirle, ventana: ventanaMensaje } = useMensajeDirecto();
  const q = useDireccionAlumno(alumnoId);
  // (1-ene-2027) los correos que se le han enviado: los ve quien administra la web
  const conCorreos = !!q.data?.puede.correos;
  const correos = useFichaDeCorreos(conCorreos ? q.data?.fila.userId : undefined).data?.correos;
  const personas = usePersonasCorreo(conCorreos);
  const perfil = usePerfilAlumno(alumnoId, !!q.data);
  // lo mismo que pide su resumen (se comparte): de aquí salen su foto, su nivel, cómo va y su puntaje
  const vistazo = useVistazo(q.data?.fila.userId);
  // (13-dic) con el nombre del alumno: así lo nombra también el «Volver» de la página siguiente (Mensajes, una materia)
  const tituloPerfil = area.base === "/admin/academia" ? "Perfil del alumno · Administración" : "Perfil del alumno";
  const nombreAlumno = q.data?.fila?.nombre?.trim();
  useTituloAcademia(nombreAlumno ? `${nombreAlumno} · ${tituloPerfil}` : tituloPerfil);
  // la materia que la Administración está gestionando (el panel lateral)
  const [materiaGestion, setMateriaGestion] = useState<string | null>(null);
  const [pedida, setTabEstado] = useState<PestanaPerfil>(() => pestanaDe(new URLSearchParams(window.location.search).get("tab")));
  const tab = pedida === "correos" && !conCorreos ? "resumen" : pedida;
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
    ...(conCorreos ? [{ id: "correos" as const, texto: "Correos", icono: Mail }] : []),
    { id: "ficha", texto: "Ficha", icono: UserRound },
  ];
  const cargando = <Huecos />;
  const tabla = vistazo.data?.fila.tabla;
  const nivel = tabla?.nivel ?? Math.min(d.niveles.length || 1, d.niveles.filter((n) => n.completado).length + 1);
  const situacion = vistazo.data ? situacionDe(vistazo.data.fila) : null;
  const IconoSituacion = situacion ? ICONO_SITUACION[situacion] : null;
  const foto = d.ficha?.foto || tabla?.foto || null;
  const avisar = `${area.base}?tab=mensajes&para=${a.userId}`;
  return (
    <Layout>
      <div className="pa pa-zona max-w-5xl mx-auto px-4 pt-4 sm:pt-6 pb-28 space-y-3.5 sm:space-y-5" data-nivel={nivel}>
        <Volver a={`${area.base}?tab=alumnos`} texto="Los alumnos" />
        <header className="pa-cabeza pa-perfil">
          <div className="flex items-center gap-3.5 sm:gap-5">
            <span className="shrink-0" data-testid={foto ? "alumno-foto" : undefined}><FotoConAvance key={foto ?? "sin-foto"} nombre={a.nombre} foto={foto} pct={tabla?.nivelPct ?? 0} tam={76} claro /></span>
            <div className="min-w-0 flex-1">
              <h1 className="pa-cabeza-nombre" data-testid="alumno-nombre">{a.nombre}</h1>
              <p className="pa-cabeza-dato">{[`Nivel ${nivel}`, a.matricula, a.pais, a.iglesia].filter(Boolean).join(" · ")}</p>
              <span className="pa-cabeza-chips">
                {situacion && IconoSituacion && <span data-s={situacion}><IconoSituacion aria-hidden="true" />{NOMBRE_SITUACION[situacion]}</span>}
                {tabla && <span><Trophy aria-hidden="true" />{`${numero(tabla.puntaje)} ${tabla.puntaje === 1 ? "punto" : "puntos"}`}</span>}
              </span>
            </div>
          </div>
          <p className="pa-cabeza-dato">{`Inscrito el ${fecha(a.desde)} · última actividad ${hace(a.ultima)}`}</p>
          {correos && (
            <button type="button" className="pa-cabeza-dato pa-cabeza-enlace" onClick={() => setTab("correos")} data-testid="alumno-ultimo-correo">
              <Mail aria-hidden="true" /><span>{correos.length ? `Último correo: ${fechaYHora(correos[0].cuando)}` : "No se le ha enviado ningún correo"}</span><ChevronRight aria-hidden="true" />
            </button>
          )}
          {d.puede.mensajes && !propio && (
            <div className="pa-cabeza-botones">
              {d.puede.correos && (
                <button type="button" data-principal="" onClick={() => correo([a.userId])} data-testid="alumno-enviar-correo">
                  <Mail className="w-4 h-4" aria-hidden="true" /> Enviar correo
                </button>
              )}
              {d.puede.correos ? (
                <button type="button" onClick={() => escribirle({ id: a.userId, nombre: a.nombre, foto, detalle: [`Nivel ${nivel}`, a.matricula].filter(Boolean).join(" · "), avisoDeLaAcademia: () => irA(avisar) })} data-testid="alumno-directo">
                  <MessagesSquare className="w-4 h-4" aria-hidden="true" /> Mensaje
                </button>
              ) : (
                <Link href={avisar} data-principal="" data-testid="alumno-escribirle">
                  <MessageSquareText className="w-4 h-4" aria-hidden="true" /> Mensaje
                </Link>
              )}
            </div>
          )}
        </header>

        {propio && !bloqueado && (
          <p className="rounded-[17px] bg-ac-info-f p-3 text-sm text-ac-info-t" data-testid="perfil-propio">
            <span className="font-semibold">Es tu propio expediente.</span> <span>Como eres la Administración, puedes revisar y gestionar lo tuyo: cada cambio queda marcado en el historial.</span>
          </p>
        )}

        {altas.length > 0 && tab !== "resumen" && (
          <button type="button" onClick={() => setTab("resumen")} className="pa-avisos w-full text-left" data-testid="perfil-aviso-alertas">
            <div data-tono="atender" style={{ alignItems: "center" }}>
              <AlertTriangle aria-hidden="true" />
              <span className="min-w-0 flex-1"><b>{altas.map((x) => x.titulo).join(" · ")}</b></span>
              <span className="inline-flex shrink-0 items-center text-sm font-bold">Ver <ChevronRight aria-hidden="true" /></span>
            </div>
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
            <div className="space-y-3 sm:space-y-4">
              {perfil.data?.puede.seguimiento && !propio && <BitacoraPerfil p={perfil.data} alumnoId={a.userId} nombre={a.nombre.split(" ")[0]} />}
              {gestiona && <HerramientasAlumno d={d} alGestionar={(m) => { setMateriaGestion(m); setTab("informe"); }} />}
              <MentorAlumno d={d} bloqueado={bloqueado} />
              <section className="glass-card p-3.5 sm:p-5">
                <TituloParte icono={History}>Su actividad</TituloParte>
                <ListaActividad items={d.actividad} />
              </section>
            </div>
          )}
          {tab === "correos" && conCorreos && <CorreosDeFicha id={a.userId} persona={propio ? undefined : personas.get(a.userId)} escribir={() => correo([a.userId])} />}
          {tab === "ficha" && (
            <div className="space-y-3 sm:space-y-4">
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
        {ventanaMensaje}
      </div>
    </Layout>
  );
}
