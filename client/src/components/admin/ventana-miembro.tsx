// El ojito de una cuenta (Personas → Miembros y Solicitudes, el inicio y el historial): todo sobre una persona, sin salir de
// donde se estaba. Arriba, quién es, cómo está su cuenta y los botones para escribirle; después cómo hablarle, su paso por
// la academia, los correos que se le han enviado, cuándo viene y cuánto tiempo está, lo que se anotó de ella, sus datos, lo
// que ha hecho en la web y, al final, su rol y su acceso. Lo que no tiene va en una sola línea, para no llenar la pantalla
// de vacíos. El botón atrás la cierra.
import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import {
  Activity, AtSign, BadgeCheck, Ban, Briefcase, CalendarCheck2, CalendarDays, ChevronRight, Clock, FileBadge2, Globe, GraduationCap, KeyRound, Link2, Mail, MailCheck, MailQuestion, MapPin, MessageSquare,
  MessagesSquare, Phone, ShieldCheck, UserRound, X, type LucideIcon,
} from "lucide-react";
import { SiFacebook, SiInstagram, SiTiktok, SiWhatsapp, SiX, SiYoutube } from "react-icons/si";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useActividadDe } from "@/components/admin/actividad/api-actividad";
import { SuActividad } from "@/components/admin/actividad/su-actividad";
import { AprobarCuenta } from "@/components/admin/aprobar-cuenta";
import { CorreosDeFicha } from "@/components/admin/correos/correos-de-ficha";
import { useSeguimientoMiembro } from "@/components/admin/miembros/api-miembros";
import { AdministrarCuenta } from "@/components/admin/miembros/cuenta-persona";
import type { AccionesCuenta, ParteDeVentana } from "@/components/admin/miembros/panel-miembros";
import { CuandoViene, SeguimientoPersona } from "@/components/admin/miembros/seguimiento-persona";
import { aspectoDeRol, FotoDeCuenta, TituloCuenta } from "@/components/admin/personas-piezas";
import { useAdminUserDetail } from "@/hooks/use-users";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import { paraWhatsapp } from "@/lib/whatsapp";
import type { PersonaCorreo } from "@shared/correos";
import { withAccents } from "@shared/labels";
import { haceTanto } from "@shared/miembros";
import { ROLES, type RolId } from "@shared/roles";
import { ENROLLMENT_STATUSES } from "@shared/schema";

const dia = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }) : "");
/** «a, b y c» */
const enLista = (x: string[]) => (x.length < 2 ? x.join("") : `${x.slice(0, -1).join(", ")} y ${x[x.length - 1]}`);

const REDES: { clave: string; nombre: string; icono: LucideIcon | typeof SiX; base: string }[] = [
  { clave: "facebook", nombre: "Facebook", icono: SiFacebook, base: "https://" },
  { clave: "instagram", nombre: "Instagram", icono: SiInstagram, base: "https://instagram.com/" },
  { clave: "youtube", nombre: "YouTube", icono: SiYoutube, base: "https://" },
  { clave: "tiktok", nombre: "TikTok", icono: SiTiktok, base: "https://tiktok.com/@" },
  { clave: "twitter", nombre: "X", icono: SiX, base: "https://x.com/" },
  { clave: "website", nombre: "Su página", icono: Globe, base: "https://" },
];

export function VentanaMiembro({ id, persona, acciones, soyYo, parte, alCerrar }: {
  id: number; persona?: PersonaCorreo; acciones: AccionesCuenta; soyYo: boolean;
  /** Se abre en sus notas, para anotar algo, o en su actividad. */
  parte?: ParteDeVentana;
  alCerrar: () => void;
}) {
  const cerrarYa = useCerrarConAtras(alCerrar);
  const q = useAdminUserDetail(id);
  const seguimiento = useSeguimientoMiembro(id);
  const s = seguimiento.data;
  const actividad = useActividadDe(id);
  const d = q.data;
  const u = d?.user;
  const yaFue = useRef(false);
  useEffect(() => {
    // (con su actividad ya puesta: va encima de las notas y las correría)
    if (!parte || yaFue.current || !u || !s || actividad.isLoading) return;
    yaFue.current = true;
    document.getElementById(parte === "actividad" ? "cuando-viene" : "seguimiento-persona")?.scrollIntoView({ block: "start" });
  }, [parte, u, s, actividad.isLoading]);
  const rol = u ? aspectoDeRol(u.role) : null;
  const IconoRol = rol?.icono;
  // el perfil del alumno toma el lugar de esta ventana en el historial: «Volver» regresa a la lista
  const alPerfil = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    cerrarYa(() => {
      alCerrar();
      irDesdeCapa(`/admin/academia/alumno/${id}`);
    });
  };
  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) cerrarYa(); }}>
      <SheetContent side="right" className="pa pa-sitio flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl [&>button.absolute]:hidden" onOpenAutoFocus={(e) => e.preventDefault()} data-testid="ventana-miembro">
        <header className="pa-cabeza shrink-0 px-4 pb-4 pt-[calc(0.625rem+env(safe-area-inset-top))] sm:px-5">
          <div className="flex items-center">
            <span className="text-[13px] font-semibold tabular-nums text-white/85">{`Cuenta n.º ${id}`}</span>
            <button type="button" className="pa-mando ml-auto" style={{ padding: "0 14px" }} onClick={() => cerrarYa()} data-testid="button-close-detail"><X className="h-4 w-4" aria-hidden="true" /> Cerrar</button>
          </div>
          <div className="mt-2.5 flex items-center gap-3.5">
            {u ? <span className="rounded-full ring-[3px] ring-white/35"><FotoDeCuenta u={u} tam={66} /></span> : <span className="h-[66px] w-[66px] shrink-0 rounded-full bg-white/20" />}
            <div className="min-w-0 flex-1">
              <SheetTitle className="pa-cabeza-nombre" data-testid="text-user-detail-name">{u ? u.displayName || u.username : "Cargando…"}</SheetTitle>
              <SheetDescription className="pa-cabeza-dato break-words">{u ? [`@${u.username}`, u.cargo ? withAccents(u.cargo) : "", u.country ? withAccents(u.country) : ""].filter(Boolean).join(" · ") : ""}</SheetDescription>
            </div>
          </div>
          {u && (
            <div className="pa-cabeza-chips mt-3!">
              <span data-testid="badge-user-role">{IconoRol && <IconoRol aria-hidden="true" />}{u.isActive && u.pendienteRevision ? "Pide ser " : ""}{ROLES[u.role as RolId] || u.role}</span>
              <span data-s={!u.isActive ? "retirado" : u.pendienteRevision ? "mirar" : "al-dia"} data-testid="badge-user-status">{!u.isActive ? <><Ban aria-hidden="true" />Desactivada</> : u.pendienteRevision ? <><Clock aria-hidden="true" />En revisión</> : <><BadgeCheck aria-hidden="true" />Activa</>}</span>
              <span>{u.emailVerified ? <><MailCheck aria-hidden="true" />Correo confirmado</> : <><MailQuestion aria-hidden="true" />Correo sin confirmar</>}</span>
              {s?.ultima && <span><CalendarCheck2 aria-hidden="true" />{`Vino ${haceTanto(s.ultima)}`}</span>}
            </div>
          )}
          {u?.isActive && !soyYo && (
            <div className="pa-cabeza-botones">
              <button type="button" data-principal="" onClick={() => acciones.escribirle(u)} data-testid="miembro-mensaje"><MessagesSquare className="h-4 w-4" aria-hidden="true" /> Mensaje</button>
              <button type="button" onClick={() => acciones.escribir([id])} data-testid="miembro-correo"><Mail className="h-4 w-4" aria-hidden="true" /> Correo</button>
            </div>
          )}
        </header>

        <div className="ps-fondo flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3.5 sm:px-5">
          {q.error ? (
            <div className="ps-tarjeta text-center">
              <p className="text-sm text-ac-mal-t" role="alert">{q.error.message}</p>
              <button type="button" className="ps-suave mt-3" onClick={() => void q.refetch()}>Probar otra vez</button>
            </div>
          ) : !d || !u ? (
            <div className="space-y-3" role="status" aria-label="Cargando sus datos">{["h-[86px]", "h-[62px]", "h-44", "h-64"].map((h) => <div key={h} className={`${h} animate-pulse rounded-[20px] bg-[var(--ac-sup-2)] motion-reduce:animate-none`} />)}</div>
          ) : (
            <>
              {u.isActive && u.pendienteRevision && (
                <section className="ps-tarjeta" data-testid="miembro-por-aprobar">
                  <TituloCuenta icono={Clock}>Espera tu aprobación</TituloCuenta>
                  <AprobarCuenta usuario={u} />
                </section>
              )}
              <Contacto u={u} />
              {d.academia && (
                <a href={`/admin/academia/alumno/${id}`} onClick={alPerfil} className="pa-tarea" data-testid="miembro-academia">
                  <i aria-hidden="true"><GraduationCap /></i>
                  <span><b>Su perfil en la academia</b><small>{`Matrícula ${d.academia.matricula} · Nivel ${d.academia.nivel}${d.academia.retirado ? " · retirado" : ""}`}</small></span>
                  <ChevronRight aria-hidden="true" />
                </a>
              )}
              <CorreosDeFicha id={id} persona={persona} escribir={() => acciones.escribir([id])} />
              {s ? (
                <>
                  <CuandoViene s={s} tiempos={actividad.data?.porDia} />
                  {actividad.data ? <SuActividad a={actividad.data} /> : actividad.error ? (
                    <div className="ps-tarjeta flex items-center justify-between gap-3">
                      <p className="text-sm text-muted-foreground">No se pudo cargar cuánto tiempo ha estado.</p>
                      <button type="button" className="ps-suave" onClick={() => void actividad.refetch()}>Probar otra vez</button>
                    </div>
                  ) : <div className="h-56 animate-pulse rounded-[20px] bg-[var(--ac-sup-2)] motion-reduce:animate-none" role="status" aria-label="Cargando su actividad" />}
                  <SeguimientoPersona id={id} nombre={(u.displayName || u.username).split(" ")[0]} s={s} confirmar={acciones.confirmar} anotando={parte === "seguimiento"} />
                </>
              ) : seguimiento.error ? (
                <div className="ps-tarjeta flex items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">No se pudo cargar cuándo viene ni sus notas.</p>
                  <button type="button" className="ps-suave" onClick={() => void seguimiento.refetch()}>Probar otra vez</button>
                </div>
              ) : (
                <div className="h-56 animate-pulse rounded-[20px] bg-[var(--ac-sup-2)] motion-reduce:animate-none" role="status" aria-label="Cargando cuándo viene" />
              )}
              <Datos u={u} />
              <Redes u={u} />
              <EnLaWeb d={d} />
              <AdministrarCuenta u={u} soyYo={soyYo} acciones={acciones} alEliminar={() => cerrarYa()} />
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** Cómo hablarle: WhatsApp, una llamada o su correo, cada uno con un toque. */
function Contacto({ u }: { u: any }) {
  if (!u.phone && !u.email) return null;
  const wa = paraWhatsapp(u.phone, u.country);
  return (
    <div className="pa-contactos">
      {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><i style={{ "--fondo": "#1f9d57", "--tinta": "#fff" } as CSSProperties} aria-hidden="true"><SiWhatsapp className="h-[18px] w-[18px]" /></i>WhatsApp<small>Escribirle</small></a>}
      {u.phone && <a href={`tel:${u.phone.replace(/[^\d+]/g, "")}`} title={u.phone}><i aria-hidden="true"><Phone className="h-[17px] w-[17px]" /></i>Llamar<small>{u.phone}</small></a>}
      {u.email && <a href={`mailto:${u.email}`} title={u.email}><i aria-hidden="true"><AtSign className="h-[17px] w-[17px]" /></i>Su correo<small>{u.email}</small></a>}
    </div>
  );
}

/** Lo que anotó en su perfil y cómo entra; lo que falta va en una sola línea. */
function Datos({ u }: { u: any }) {
  const datos: { icono: LucideIcon; nombre: string; valor: string; falta?: string; testId?: string }[] = [
    { icono: AtSign, nombre: "Usuario para entrar", valor: u.username },
    { icono: MailCheck, nombre: "Correo", valor: u.email || "" },
    { icono: Phone, nombre: "Teléfono", valor: u.phone || "" },
    { icono: Briefcase, nombre: "Cargo", valor: u.cargo ? withAccents(u.cargo) : "", testId: "text-user-cargo" },
    { icono: MapPin, nombre: "País", valor: u.country ? withAccents(u.country) : "", testId: "text-user-country" },
    { icono: UserRound, nombre: "Sobre su vida", valor: u.bio || "", falta: "algo sobre su vida", testId: "text-user-bio" },
    { icono: CalendarDays, nombre: "Se registró", valor: dia(u.createdAt), testId: "text-user-registered" },
    { icono: KeyRound, nombre: "Contraseña", valor: "Está cifrada: nadie la puede ver" },
  ];
  const faltan = datos.filter((x) => !x.valor).map((x) => x.falta ?? x.nombre.toLowerCase());
  return (
    <section className="ps-tarjeta">
      <TituloCuenta icono={ShieldCheck}>Sus datos</TituloCuenta>
      <dl className="pa-ficha">
        {datos.filter((x) => x.valor).map(({ icono: Icono, nombre, valor, testId }) => <div key={nombre} data-testid={testId}><Icono aria-hidden="true" /><dt>{nombre}</dt><dd>{valor}</dd></div>)}
      </dl>
      {faltan.length > 0 && <p className="mt-2 text-xs text-muted-foreground">{`Sin anotar: ${enLista(faltan)}.`}</p>}
    </section>
  );
}

function Redes({ u }: { u: any }) {
  const suyas = REDES.filter((r) => u[r.clave]);
  if (!suyas.length) return null;
  return (
    <section className="ps-tarjeta">
      <TituloCuenta icono={Link2}>Sus redes</TituloCuenta>
      <div className="flex flex-wrap gap-2">
        {suyas.map(({ clave, nombre, icono: Icono, base }) => (
          <a key={clave} href={String(u[clave]).startsWith("http") ? u[clave] : `${base}${u[clave]}`} target="_blank" rel="noopener noreferrer" title={u[clave]} className="ps-suave"><Icono aria-hidden="true" /> {nombre}</a>
        ))}
      </div>
    </section>
  );
}

/** Lo que ha hecho en la web: sus cursos, certificados, publicaciones y asistencia. */
function EnLaWeb({ d }: { d: any }) {
  const cursos: any[] = d.enrollments ?? [];
  const certificados: any[] = d.certificates ?? [];
  const publicaciones: any[] = d.posts ?? [];
  const asistencia: any[] = d.attendance ?? [];
  const nada = [!cursos.length && "cursos", !certificados.length && "certificados", !publicaciones.length && "publicaciones", !asistencia.length && "asistencia"].filter((x): x is string => !!x);
  return (
    <>
      {cursos.length > 0 && (
        <section className="ps-tarjeta">
          <TituloCuenta icono={GraduationCap} nota={cursos.length}>Cursos</TituloCuenta>
          <ul className="pa-hechos">
            {cursos.map((e) => (
              <li key={e.id} data-testid={`enrollment-${e.id}`}>
                <span className="min-w-0 flex-1">{e.courseName}<small>{e.enrolledAt ? `Inscrito el ${dia(e.enrolledAt)}` : ""}</small></span>
                <span className="pa-nota" data-tono={e.status === "aprobado" || e.status === "completado" ? "bien" : e.status === "rechazado" ? "atender" : "mirar"}>{ENROLLMENT_STATUSES[e.status as keyof typeof ENROLLMENT_STATUSES] || e.status}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {certificados.length > 0 && (
        <section className="ps-tarjeta">
          <TituloCuenta icono={FileBadge2} nota={certificados.length}>Certificados</TituloCuenta>
          <ul className="pa-hechos">
            {certificados.map((c) => (
              <li key={c.id}>
                <span className="min-w-0 flex-1">{c.course?.title || "Curso"}<small>{[c.certificateCode ? `Código ${c.certificateCode}` : "", dia(c.issuedAt)].filter(Boolean).join(" · ")}</small></span>
                {c.grade && <span className="pa-nota" data-tono="bien">{`Nota ${c.grade}`}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {publicaciones.length > 0 && (
        <section className="ps-tarjeta">
          <TituloCuenta icono={MessageSquare} nota={publicaciones.length}>Publicaciones en la comunidad</TituloCuenta>
          <ul className="pa-hechos max-h-72 overflow-y-auto">
            {publicaciones.slice(0, 10).map((p) => <li key={p.id} data-testid={`post-${p.id}`}><span className="min-w-0 flex-1"><span className="line-clamp-2">{p.content}</span><small>{dia(p.createdAt)}</small></span></li>)}
          </ul>
          {publicaciones.length > 10 && <p className="mt-1 text-xs text-muted-foreground">{`Y ${publicaciones.length - 10} más.`}</p>}
        </section>
      )}
      {asistencia.length > 0 && (
        <section className="ps-tarjeta">
          <TituloCuenta icono={CalendarCheck2} nota={asistencia.length}>Asistencia</TituloCuenta>
          <ul className="pa-hechos max-h-60 overflow-y-auto">
            {asistencia.slice(0, 10).map((a) => <li key={a.id} data-testid={`attendance-${a.id}`}><span className="min-w-0 flex-1">{dia(a.createdAt)}</span><span className="pa-nota capitalize" data-tono={a.status === "presente" ? "bien" : a.status === "ausente" ? "atender" : "mirar"}>{a.status}</span></li>)}
          </ul>
        </section>
      )}
      {nada.length > 0 && <p className="flex items-center gap-2 px-1 text-xs text-muted-foreground"><Activity className="h-4 w-4 shrink-0" aria-hidden="true" /> {`Fuera de la academia todavía no tiene ${nada.length < 2 ? nada[0] : `${nada.slice(0, -1).join(", ")} ni ${nada[nada.length - 1]}`}.`}</p>}
    </>
  );
}
