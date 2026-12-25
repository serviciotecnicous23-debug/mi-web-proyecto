// Sitio → Eventos (25-dic-2026): lo que viene, los borradores y lo que ya pasó. Cada uno con su día, cuántos dijeron que van y
// lo que se puede hacer: cambiarlo, repetirlo, avisarlo a los miembros, compartirlo o borrarlo.
import { useMemo, useState } from "react";
import { CalendarDays, CalendarX2, CheckCircle2, ChevronDown, Copy, ExternalLink, HelpCircle, Link2, MapPin, Pencil, Plus, Search, Send, Share2, Trash2, Users, Video, XCircle } from "lucide-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Cargando, Vacio } from "@/components/admin/campos";
import { useAsistencia } from "@/components/admin/comunidad/api-comunidad";
import type { Confirmacion } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { useEventRsvps } from "@/hooks/use-users";
import type { Aviso } from "@shared/avisos-panel";
import { contieneTodos, terminos } from "@shared/buscar-texto";
import type { Asistencia } from "@shared/eventos-panel";
import type { Event as Evento } from "@shared/schema";
import { nombreDePlataforma } from "./ventana-evento";
import "@/components/admin/comunidad/comunidad.css";
import "./sitio.css";

const CORTO = new Intl.DateTimeFormat("es", { month: "short" });
const DIA = new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long" });
// «7:00 p. m.», como la escribe la gente del ministerio
const HORA = new Intl.DateTimeFormat("es-US", { hour: "numeric", minute: "2-digit" });
const NADIE: Asistencia = { van: 0, talVez: 0, no: 0 };
/** Para mandarlo fuera (un aviso o WhatsApp) lo leen en varios países: la hora va con la de Texas dicha. */
function cuandoYDonde(e: Evento): string {
  const f = new Date(e.eventDate);
  const de = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es-US", { timeZone: "America/Chicago", ...o }).format(f);
  const dia = de({ weekday: "long", day: "numeric", month: "long" });
  return `${dia[0].toUpperCase()}${dia.slice(1)} a las ${de({ hour: "numeric", minute: "2-digit" })} (hora de Texas). Lugar: ${e.location}.`;
}
type Cuales = "vienen" | "borradores" | "pasados";

/** Lo que falta para que empiece: «hoy», «mañana», «en 5 días». */
export function faltaPara(fecha: Date, ahora = new Date()): string {
  const dias = Math.round((new Date(fecha.toDateString()).getTime() - new Date(ahora.toDateString()).getTime()) / 86_400_000);
  if (dias <= 0) return fecha.getTime() > ahora.getTime() ? "hoy" : "ahora";
  return dias === 1 ? "mañana" : dias < 14 ? `en ${dias} días` : dias < 60 ? `en ${Math.round(dias / 7)} semanas` : `en ${Math.round(dias / 30)} meses`;
}
/** Terminado: pasó su hora de fin o, si no la tiene, tres horas desde que empezó. */
export const yaPaso = (e: Pick<Evento, "eventDate" | "eventEndDate">, ahora = Date.now()) =>
  (e.eventEndDate ? new Date(e.eventEndDate).getTime() : new Date(e.eventDate).getTime() + 3 * 3_600_000) < ahora;

export function PanelEventos({ eventos, cargando, abierto, alAbrir, alCrear, alEditar, alRepetir, alAvisar, borrar, borrando, confirmar }: {
  eventos: readonly Evento[]; cargando: boolean; abierto: number | null; alAbrir: (id: number | null) => void;
  alCrear: () => void; alEditar: (e: Evento) => void; alRepetir: (e: Evento) => void; alAvisar: (a: Partial<Aviso>) => void; borrar: (id: number) => void; borrando: boolean; confirmar: (c: Confirmacion) => void;
}) {
  const [texto, setTexto] = useState("");
  const [cuales, setCuales] = useState<Cuales>("vienen");
  const { data: asistencia } = useAsistencia();
  const grupos = useMemo(() => {
    const porFecha = (a: Evento, b: Evento) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();
    return {
      vienen: eventos.filter((e) => e.isPublished && !yaPaso(e)).sort(porFecha),
      borradores: eventos.filter((e) => !e.isPublished).sort(porFecha),
      pasados: eventos.filter((e) => e.isPublished && yaPaso(e)).sort((a, b) => porFecha(b, a)),
    };
  }, [eventos]);
  // el que abrió el buscador del panel se ve aunque esté en otro grupo
  const elAbierto = eventos.find((e) => e.id === abierto);
  const grupo: Cuales = elAbierto && !grupos[cuales].some((e) => e.id === elAbierto.id) ? (elAbierto.isPublished ? (yaPaso(elAbierto) ? "pasados" : "vienen") : "borradores") : cuales;
  const palabras = terminos(texto);
  const visibles = palabras.length ? eventos.filter((e) => contieneTodos(`${e.title} ${e.location} ${e.description}`, palabras)) : grupos[grupo];
  const elegir = (c: Cuales) => { setCuales(c); alAbrir(null); setTexto(""); };
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Eventos de la web" data-testid="panel-eventos">
      <header className="ps-parte">
        <i aria-hidden="true"><CalendarDays /></i>
        <div>
          <h2>Eventos</h2>
          <p>{cargando ? "Cargando…" : grupos.vienen.length ? `${grupos.vienen.length === 1 ? "1 por venir" : `${grupos.vienen.length} por venir`} en la página de eventos` : "No hay ninguno por venir"}</p>
        </div>
        <Link href="/eventos" className="ps-suave px-3!" aria-label="Ver la página de eventos" data-testid="eventos-ver"><ExternalLink aria-hidden="true" /><span className="max-sm:hidden">Ver</span></Link>
        <button type="button" className="ps-boton px-3.5!" onClick={alCrear} data-testid="button-new-event"><Plus aria-hidden="true" /> Crear</button>
      </header>

      {eventos.length > 0 && (
        <div className="mi-buscar">
          {eventos.length > 5 && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar un evento o un lugar…" aria-label="Buscar en los eventos" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="eventos-buscar" />
            </div>
          )}
          <div className="mi-filtros" role="group" aria-label="Qué eventos ver">
            {([["vienen", "Por venir"], ["borradores", "Borradores"], ["pasados", "Pasados"]] as const).map(([id, t]) => (
              <button key={id} type="button" className="mi-filtro" data-puesto={!palabras.length && grupo === id ? "" : undefined} aria-pressed={!palabras.length && grupo === id} onClick={() => elegir(id)} data-testid={`eventos-${id}`}>{`${t} (${grupos[id].length})`}</button>
            ))}
          </div>
        </div>
      )}

      {cargando ? <Cargando que="los eventos" /> : !visibles.length ? (
        <Vacio icono={CalendarX2} testId="eventos-vacio">
          <b>{palabras.length ? "Ninguno con eso" : grupo === "borradores" ? "No hay borradores" : grupo === "pasados" ? "Todavía no ha pasado ninguno" : "No hay eventos por venir"}</b>
          {palabras.length ? "Prueba con otra palabra." : grupo === "borradores" ? "Un evento sin publicar se guarda aquí hasta que lo publiques." : grupo === "pasados" ? "Aquí quedan los que terminen, para repetirlos con un toque." : "Crea el próximo culto, vigilia o reunión: sale en la página y en el calendario."}
        </Vacio>
      ) : (
        <ul className="pa-lista st-eventos" data-testid="lista-eventos">
          {visibles.map((e) => (
            <UnEvento key={e.id} e={e} asisten={asistencia?.[e.id] ?? NADIE} abierto={e.id === abierto} alAbrir={() => alAbrir(e.id === abierto ? null : e.id)} alEditar={() => alEditar(e)} alRepetir={() => alRepetir(e)} alAvisar={alAvisar} borrando={borrando}
              alBorrar={() => confirmar({ titulo: `¿Borrar «${e.title}»?`, detalle: `Deja de verse en la web${asistencia?.[e.id]?.van ? `, con ${asistencia[e.id].van === 1 ? "la persona que dijo" : `las ${asistencia[e.id].van} personas que dijeron`} que van` : ""}. No se puede deshacer.`, boton: "Sí, borrarlo", accion: () => borrar(e.id) })} />
          ))}
        </ul>
      )}
    </section>
  );
}

function UnEvento({ e, asisten, abierto, alAbrir, alEditar, alRepetir, alAvisar, alBorrar, borrando }: { e: Evento; asisten: Asistencia; abierto: boolean; alAbrir: () => void; alEditar: () => void; alRepetir: () => void; alAvisar: (a: Partial<Aviso>) => void; alBorrar: () => void; borrando: boolean }) {
  const { toast } = useToast();
  const f = new Date(e.eventDate);
  const paso = yaPaso(e);
  const conEnlace = !!e.meetingUrl;
  const compartir = async () => {
    const texto = `${e.title}. ${cuandoYDonde(e)}`;
    const url = `${window.location.origin}/eventos`;
    try {
      if (navigator.share) await navigator.share({ title: e.title, text: texto, url });
      else {
        await navigator.clipboard.writeText(`${texto}\n${url}`);
        toast({ title: "Copiado", description: "Pégalo donde quieras compartirlo." });
      }
    } catch { /* cerró la hoja de compartir */ }
  };
  return (
    <li className="pa-fila" data-abierta={abierto || undefined} data-apagada={paso || undefined} data-testid={`admin-event-${e.id}`}>
      <div className="ps-cabeza">
        <button type="button" className="pa-toque" onClick={alAbrir} aria-expanded={abierto} aria-label={`${e.title}, ${DIA.format(f)}`} data-testid={`evento-abrir-${e.id}`} />
        <div className="ps-renglon">
          <span className="st-dia" data-paso={paso || !e.isPublished || undefined} aria-hidden="true"><b>{f.getDate()}</b><small>{CORTO.format(f).replace(".", "")}</small></span>
          <span className="pa-quien">
            <span className="pa-nombre">{e.title}</span>
            <span className="pa-pie">
              <span>{HORA.format(f)}</span>
              <span className="inline-flex min-w-0 items-center gap-1">{conEnlace ? <Video className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}<span className="truncate">{e.location}</span></span>
            </span>
            {(!e.isPublished || !paso || asisten.van > 0) && (
              <span className="st-marcas">
                {!e.isPublished ? <span data-tono="borrador">Borrador</span> : !paso && <span data-tono="viene">{faltaPara(f)}</span>}
                {asisten.van > 0 && <span><Users aria-hidden="true" />{asisten.van === 1 ? "1 va" : `${asisten.van} van`}</span>}
              </span>
            )}
          </span>
          <ChevronDown className="ps-flecha" aria-hidden="true" />
        </div>
      </div>
      {abierto && (
        <div className="ps-abre">
          {e.imageUrl && <img src={e.imageUrl} alt="" loading="lazy" className="st-foto" />}
          <p className="cm-carta">{e.description}</p>
          <div className="ps-datos">
            <span><CalendarDays aria-hidden="true" />{`${DIA.format(f)}, ${HORA.format(f)}${e.eventEndDate ? ` a ${HORA.format(new Date(e.eventEndDate))}` : ""}`}</span>
            <span><MapPin aria-hidden="true" />{e.location}</span>
            {conEnlace && <a href={e.meetingUrl!} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline"><Link2 aria-hidden="true" />{nombreDePlataforma(e.meetingPlatform)}</a>}
          </div>
          <QuienesVan id={e.id} asisten={asisten} paso={paso} />
          <div className="ps-acciones" data-seis="">
            <button type="button" className="ps-accion" data-tono="principal" onClick={alEditar} data-testid={`button-edit-event-${e.id}`}><Pencil aria-hidden="true" />Cambiar</button>
            <button type="button" className="ps-accion" onClick={() => alAvisar({ titulo: e.title.slice(0, 60), texto: `${cuandoYDonde(e)} Confirma que vienes en la página de eventos.`.slice(0, 240), ruta: "/eventos" })} disabled={paso || !e.isPublished} data-testid={`evento-avisar-${e.id}`}><Send aria-hidden="true" />Avisar</button>
            <button type="button" className="ps-accion" onClick={() => void compartir()} disabled={!e.isPublished} data-testid={`evento-compartir-${e.id}`}><Share2 aria-hidden="true" />Compartir</button>
            <button type="button" className="ps-accion" onClick={alRepetir} data-testid={`evento-repetir-${e.id}`}><Copy aria-hidden="true" />Repetir</button>
            <Link href="/eventos" className="ps-accion"><ExternalLink aria-hidden="true" />Ver</Link>
            <button type="button" className="ps-accion" data-tono="borrar" onClick={alBorrar} disabled={borrando} data-testid={`button-delete-event-${e.id}`}><Trash2 aria-hidden="true" />Borrar</button>
          </div>
        </div>
      )}
    </li>
  );
}

const RESPUESTAS = [["confirmado", "Van", CheckCircle2, "al-dia"], ["tal_vez", "Tal vez", HelpCircle, "mirar"], ["no_asistire", "No van", XCircle, "pausa"]] as const;

/** Quiénes contestaron, con su nombre. Solo pide la lista si alguien contestó. */
function QuienesVan({ id, asisten, paso }: { id: number; asisten: Asistencia; paso: boolean }) {
  const total = asisten.van + asisten.talVez + asisten.no;
  const { data } = useEventRsvps(total ? id : 0);
  if (!total) return <p className="st-nadie">{paso ? "Nadie confirmó en la página." : "Todavía nadie ha dicho si va."}</p>;
  const lista: { id: number; status: string; user?: { username: string; displayName: string | null } }[] = data?.rsvps ?? [];
  return (
    <div className="ps-bloque" data-testid={`evento-van-${id}`}>
      <h4>{paso ? "Lo que contestaron" : "Lo que contestan en la página"}</h4>
      <ul className="st-van">
        {RESPUESTAS.map(([estado, nombre, Icono, s]) => {
          const suyos = lista.filter((r) => (r.status || "confirmado") === estado);
          const n = estado === "confirmado" ? asisten.van : estado === "tal_vez" ? asisten.talVez : asisten.no;
          return n ? <li key={estado} data-s={s}><Icono aria-hidden="true" /><p><b>{`${nombre} (${n})`}</b> {suyos.map((r) => r.user?.displayName || r.user?.username || "Alguien").join(", ")}</p></li> : null;
        })}
      </ul>
    </div>
  );
}
