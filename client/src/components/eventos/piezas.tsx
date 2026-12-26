// Las piezas de la página de eventos (26-dic-2026): el próximo evento en grande (con su cartel o un fondo de fuego, la cuenta
// regresiva y «¿Vas a ir?»), las filas de los que siguen y los detalles en una ventana de lado, con «Agregar a mi calendario»
// y «Compartir». Las piezas comunes con las reuniones de oración están en components/comunidad/cita.tsx.
import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  CalendarClock, CalendarDays, CalendarPlus, Check, ChevronRight, CircleHelp, Clock, ExternalLink, MapPin, Pencil, Radio, Share2, Trash2, Video,
} from "lucide-react";
import type { User } from "@shared/schema";
import { VentanaLado } from "@/components/admin/campos";
import { Aviso, QuienesVan, TuRespuesta, Unirse, nombreDe, type Respuesta } from "@/components/comunidad/cita";
import { useConfirmar } from "@/components/confirmar";
import { LiveStreamEmbed, isEmbeddableUrl } from "@/components/LiveStreamEmbed";
import { RichText } from "@/components/media/RichText";
import { useToast } from "@/hooks/use-toast";
import { useIdioma } from "@/idioma/contexto";
import { localeFechas } from "@/idioma/fechas";
import { loginUrl } from "@/lib/login-redirect";
import {
  esEnLinea, momentoDe, useAsistentesEvento, useBorrarEvento, useMiAsistencia, useResponderEvento, type Evento, type MomentoEvento,
} from "./api-eventos";

export type MiradaEventos = { user: User | null; miembro: boolean; admin: boolean };

// ---- fechas en la lengua de la página
const loc = () => localeFechas?.code;
export const diaLargo = (f: string | Date) => new Date(f).toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" });
const diaConAnio = (f: string | Date) => new Date(f).toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const hora = (f: string | Date) => new Date(f).toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit" });
const diaCorto = (f: string | Date) => new Date(f).toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
export const mesCorto = (f: string | Date) => new Date(f).toLocaleDateString(loc(), { month: "short" }).replace(".", "");
const esHoy = (f: string | Date) => new Date(f).toDateString() === new Date().toDateString();

const PLATAFORMAS: Record<string, string> = { zoom: "Zoom", google_meet: "Google Meet", youtube: "YouTube", facebook: "Facebook", teams: "Microsoft Teams" };
/** De qué es el enlace: lo que se eligió al crearlo o, si no, lo que dice la dirección. */
function plataformaDe(e: Evento): string | null {
  if (e.meetingPlatform && PLATAFORMAS[e.meetingPlatform]) return PLATAFORMAS[e.meetingPlatform];
  const u = (e.meetingUrl ?? "").toLowerCase();
  return u.includes("zoom.") ? "Zoom" : u.includes("meet.google") ? "Google Meet" : u.includes("youtu") ? "YouTube" : u.includes("facebook.") || u.includes("fb.") ? "Facebook" : u.includes("teams.") ? "Microsoft Teams" : null;
}

export const enlaceEvento = (id: number) => `${window.location.origin}/eventos?ver=${id}`;

// ---- «Agregar a mi calendario»: en Android abre Google Calendar; en los demás, un archivo .ics que el teléfono abre solo
const fechaIcs = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const textoIcs = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** Las líneas del archivo no pasan de 75 bytes: las largas siguen en la de abajo, empezando con un espacio. */
function doblar(linea: string): string {
  const bytes = new TextEncoder();
  const partes: string[] = [];
  let actual = "";
  let largo = 0;
  for (const letra of linea) {
    const n = bytes.encode(letra).length;
    if (largo + n > (partes.length ? 74 : 75)) {
      partes.push(actual);
      actual = "";
      largo = 0;
    }
    actual += letra;
    largo += n;
  }
  partes.push(actual);
  return partes.join("\r\n ");
}
export function agregarAlCalendario(e: Evento) {
  const empieza = new Date(e.eventDate);
  const termina = e.eventEndDate ? new Date(e.eventEndDate) : new Date(empieza.getTime() + 2 * 60 * 60 * 1000);
  const enlace = enlaceEvento(e.id);
  const detalle = `${e.description.replace(/\*\*|__/g, "").trim()}\n\n${enlace}`;
  const lugar = esEnLinea(e.location) && e.meetingUrl ? e.meetingUrl : e.location;
  if (/android/i.test(navigator.userAgent)) {
    const q = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: `${fechaIcs(empieza)}/${fechaIcs(termina)}`, details: detalle.slice(0, 1500), location: lugar });
    window.open(`https://calendar.google.com/calendar/render?${q}`, "_blank", "noopener,noreferrer");
    return;
  }
  const lineas = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ministerio Avivando el Fuego//Eventos//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:evento-${e.id}@ministerioavivandoelfuego.com`, `DTSTAMP:${fechaIcs(new Date())}`, `DTSTART:${fechaIcs(empieza)}`, `DTEND:${fechaIcs(termina)}`,
    `SUMMARY:${textoIcs(e.title)}`, `DESCRIPTION:${textoIcs(detalle)}`, `LOCATION:${textoIcs(lugar)}`, `URL:${enlace}`, "END:VEVENT", "END:VCALENDAR",
  ];
  const archivo = new Blob([`${lineas.map(doblar).join("\r\n")}\r\n`], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(archivo);
  a.download = `${e.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 60) || "evento"}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

type Avisar = (t: { title: string; description?: string }) => void;
export async function compartirEvento(e: Evento, avisar: Avisar) {
  const url = enlaceEvento(e.id);
  if (navigator.share) {
    try {
      await navigator.share({ title: e.title, text: `${e.title} · ${diaLargo(e.eventDate)}, ${hora(e.eventDate)}`, url });
      return;
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    avisar({ title: "Enlace copiado", description: "Pégalo donde quieras compartirlo." });
  } catch {
    avisar({ title: "No se pudo copiar el enlace", description: url });
  }
}

/** Lo que respondió quien mira y cómo cambiarlo, con su aviso. */
function useResponder(e: Evento, conCuenta: boolean) {
  const { toast } = useToast();
  const mia = useMiAsistencia(e.id, conCuenta).data?.status ?? null;
  const responder = useResponderEvento();
  return {
    mia,
    ocupado: responder.isPending,
    responder: (estado: Respuesta) => {
      const quitar = mia === estado;
      responder.mutate(
        { id: e.id, estado: quitar ? null : estado },
        {
          onSuccess: () =>
            toast({
              title: quitar ? "Quitaste tu respuesta" : estado === "confirmado" ? "¡Te esperamos!" : estado === "tal_vez" ? "Anotamos que tal vez vas" : "Anotamos que no podrás ir",
              description: !quitar && estado !== "no_asistire" ? "Te dejamos un recordatorio en tus avisos." : undefined,
            }),
          onError: (err) => toast({ title: "No se pudo guardar tu respuesta", description: err.message, variant: "destructive" }),
        },
      );
    },
  };
}

/** Días, horas y minutos que faltan (se mueve cada medio minuto). */
function Cuenta({ fecha }: { fecha: string | Date }) {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const reloj = window.setInterval(() => setAhora(Date.now()), 30_000);
    return () => window.clearInterval(reloj);
  }, []);
  const falta = Math.max(0, new Date(fecha).getTime() - ahora);
  const d = Math.floor(falta / 86_400_000);
  const h = Math.floor((falta % 86_400_000) / 3_600_000);
  const m = Math.floor((falta % 3_600_000) / 60_000);
  return (
    <div className="ev-cuenta" data-testid="cuenta-regresiva">
      <p>Faltan</p>
      <span><b>{d}</b><small>{d === 1 ? "día" : "días"}</small></span>
      <span><b>{h}</b><small>{h === 1 ? "hora" : "horas"}</small></span>
      <span><b>{m}</b><small>min</small></span>
    </div>
  );
}

/** El próximo evento, en grande. */
export function Destacado({ e, m, mirada, alAbrir }: { e: Evento; m: MomentoEvento; mirada: MiradaEventos; alAbrir: () => void }) {
  const { toast } = useToast();
  const { mia, responder, ocupado } = useResponder(e, !!mirada.user);
  const asistentes = useAsistentesEvento(e.id);
  const confirmados = asistentes.data?.count ?? 0;
  const enLinea = esEnLinea(e.location);
  return (
    <article className="ev-destacado" data-momento={m} aria-labelledby={`ev-destacado-${e.id}`} data-testid={`card-event-${e.id}`}>
      <div className="ev-portada" data-foto={e.imageUrl ? "" : undefined}>
        {e.imageUrl && <img src={e.imageUrl} alt="" loading="lazy" />}
        <span className="ev-dia-grande" aria-hidden="true"><small>{mesCorto(e.eventDate)}</small><b>{new Date(e.eventDate).getDate()}</b></span>
        <p className="ev-sello">
          {m === "ahora" ? <><i className="ev-punto" aria-hidden="true" />Está pasando ahora</> : esHoy(e.eventDate) ? "Es hoy" : "Próximo encuentro"}
        </p>
      </div>
      <div className="ev-cuerpo">
        <h2 id={`ev-destacado-${e.id}`}>
          <button type="button" onClick={alAbrir} data-testid={`text-event-title-${e.id}`}>{e.title}</button>
        </h2>
        <div className="ev-donde">
          <p><CalendarDays aria-hidden="true" /><span>{`${diaLargo(e.eventDate)} · ${hora(e.eventDate)}`}{e.eventEndDate && ` – ${hora(e.eventEndDate)}`}</span></p>
          <p>{enLinea ? <Video aria-hidden="true" /> : <MapPin aria-hidden="true" />}<span>{e.location}</span></p>
          {e.meetingUrl && !enLinea && <p><Video aria-hidden="true" /><span>También por internet</span></p>}
        </div>
        {m === "proximo" && <Cuenta fecha={e.eventDate} />}
        {m === "ahora" && e.meetingUrl && <Unirse url={e.meetingUrl} plataforma={plataformaDe(e)} testId={`button-join-event-${e.id}`} />}
        <TuRespuesta
          mia={mia}
          ocupado={ocupado}
          alResponder={responder}
          entrar={mirada.user ? null : `/eventos?ver=${e.id}`}
          recuerda="Tienes un recordatorio en tus avisos."
          prueba="evento-asistir"
          id={e.id}
        />
        {confirmados > 0 && <p className="ev-van">{confirmados === 1 ? "1 persona confirmó que va" : `${confirmados} personas confirmaron que van`}</p>}
        <div className="ev-botones">
          <button type="button" className="ps-boton" onClick={alAbrir} data-testid={`button-ver-evento-${e.id}`}>Ver los detalles</button>
          <button type="button" className="ps-suave" onClick={() => void compartirEvento(e, toast)} data-testid={`button-compartir-evento-${e.id}`}><Share2 aria-hidden="true" />Compartir</button>
        </div>
      </div>
    </article>
  );
}

/** Una fila de la lista (los que siguen y los pasados). */
export function FilaEvento({ e, m, conCuenta, alAbrir }: { e: Evento; m: MomentoEvento; conCuenta: boolean; alAbrir: () => void }) {
  const mia = useMiAsistencia(e.id, conCuenta && m !== "pasado").data?.status;
  return (
    <li>
      <button type="button" className="ev-fila" data-momento={m} onClick={alAbrir} data-testid={`card-event-${e.id}`}>
        <span className="ev-dia"><small>{mesCorto(e.eventDate)}</small><b>{new Date(e.eventDate).getDate()}</b></span>
        <span className="ev-fila-txt">
          <b>{e.title}</b>
          <small>
            {m === "ahora" ? <em>En curso</em> : <span>{`${diaCorto(e.eventDate)} · ${hora(e.eventDate)}`}</span>}
            <span>{esEnLinea(e.location) ? "En línea" : e.location}</span>
          </small>
        </span>
        {mia === "confirmado" && <span className="ev-voy"><Check aria-hidden="true" />Vas</span>}
        {mia === "tal_vez" && <span className="ev-voy" data-tal-vez><CircleHelp aria-hidden="true" />Tal vez</span>}
        <ChevronRight aria-hidden="true" />
      </button>
    </li>
  );
}

/** Los detalles de un evento, en la ventana de lado. */
export function DetalleEvento({ e, mirada, alCerrar, alEditar }: { e: Evento; mirada: MiradaEventos; alCerrar: () => void; alEditar: () => void }) {
  useIdioma();
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const m = momentoDe(e, Date.now());
  const pasado = m === "pasado";
  const asistentes = useAsistentesEvento(e.id);
  const { mia, responder, ocupado } = useResponder(e, !!mirada.user);
  const borrar = useBorrarEvento();
  const maneja = !!mirada.user && (mirada.admin || e.createdBy === mirada.user.id);
  const van = (asistentes.data?.rsvps ?? [])
    .filter((a) => a.status !== "no_asistire")
    .sort((a, b) => (a.status === "confirmado" ? 0 : 1) - (b.status === "confirmado" ? 0 : 1));
  const confirmados = asistentes.data?.count ?? 0;
  const enLinea = esEnLinea(e.location);
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.location)}`;

  return (
    <VentanaLado titulo={e.title} detalle={`${diaLargo(e.eventDate)} · ${hora(e.eventDate)}`} icono={CalendarDays} alCerrar={alCerrar} testId="detalle-evento">
      {(cerrar) => ({
        cuerpo: (
          <>
            {e.imageUrl && <img className="ev-cartel" src={e.imageUrl} alt={`Cartel de «${e.title}»`} data-testid="evento-cartel" />}
            {m === "ahora" && <Aviso tono="vivo" icono={Radio}>El evento está pasando ahora.</Aviso>}
            {pasado && <Aviso icono={CalendarClock}>Este evento ya pasó.</Aviso>}
            {e.meetingUrl && !pasado && <Unirse url={e.meetingUrl} plataforma={plataformaDe(e)} testId={`button-join-event-${e.id}`} />}
            {/* verlo aquí mismo, mientras pasa */}
            {m === "ahora" && e.meetingUrl && isEmbeddableUrl(e.meetingUrl, e.meetingPlatform) && <LiveStreamEmbed url={e.meetingUrl} platformHint={e.meetingPlatform} title={e.title} compact />}
            <div className="ps-tarjeta ev-datos">
              <p>
                <CalendarDays aria-hidden="true" />
                <span><b>{diaConAnio(e.eventDate)}</b><small><Clock aria-hidden="true" />{hora(e.eventDate)}{e.eventEndDate && ` – ${hora(e.eventEndDate)}`}</small></span>
              </p>
              <p>
                {enLinea ? <Video aria-hidden="true" /> : <MapPin aria-hidden="true" />}
                <span>
                  <b>{e.location}</b>
                  {!enLinea && <a href={mapa} target="_blank" rel="noopener noreferrer" data-testid="evento-como-llegar">Cómo llegar<ExternalLink aria-hidden="true" /></a>}
                </span>
              </p>
            </div>
            <div className="ps-tarjeta ci-texto">
              <RichText text={e.description} className="ct-cuerpo" compact maxEmbeds={1} />
            </div>
            {!pasado && (
              <TuRespuesta
                mia={mia}
                ocupado={ocupado}
                alResponder={responder}
                entrar={mirada.user ? null : `/eventos?ver=${e.id}`}
                recuerda="Tienes un recordatorio en tus avisos."
                prueba="evento-asistir"
                id={e.id}
              />
            )}
            <QuienesVan
              titulo={pasado ? "Iban a ir" : "Van a ir"}
              nota={confirmados > 0 ? (confirmados === 1 ? "1 confirmado" : `${confirmados} confirmados`) : null}
              gente={van.map((a) => ({ id: a.id, nombre: nombreDe(a.user), foto: a.user.avatarUrl, talVez: a.status === "tal_vez" }))}
              cargando={asistentes.isLoading}
              nadie={pasado ? "Nadie avisó que iba." : "Todavía nadie avisó. ¡Sé la primera persona!"}
            >
              {!mirada.user && (
                <p className="ci-nadie">
                  {confirmados === 0 ? (
                    <>Todavía nadie avisó. <Link href={loginUrl(`/eventos?ver=${e.id}`)}>Entra y avisa que vas</Link></>
                  ) : (
                    <Link href={loginUrl(`/eventos?ver=${e.id}`)}>Entra para ver quiénes van</Link>
                  )}
                </p>
              )}
            </QuienesVan>
            {!pasado && (
              <div className="ev-mas">
                <button type="button" className="ps-suave" onClick={() => agregarAlCalendario(e)} data-testid="evento-agregar-calendario"><CalendarPlus aria-hidden="true" />Agregar a mi calendario</button>
                <button type="button" className="ps-suave" onClick={() => void compartirEvento(e, toast)} data-testid="evento-compartir"><Share2 aria-hidden="true" />Compartir</button>
              </div>
            )}
            {ventana}
          </>
        ),
        pie: maneja ? (
          <div>
            <button
              type="button"
              className="ps-suave ci-borrar"
              disabled={borrar.isPending}
              onClick={() =>
                pedir({
                  titulo: `¿Borrar el evento «${e.title}»?`,
                  detalle: "Se quita de la página y del calendario para todos, con las respuestas de quienes iban. No se puede deshacer.",
                  boton: "Borrar el evento",
                  accion: () =>
                    borrar.mutate(e.id, {
                      onSuccess: () => {
                        toast({ title: "Evento borrado" });
                        cerrar();
                      },
                      onError: (err) => toast({ title: "No se pudo borrar", description: err.message, variant: "destructive" }),
                    }),
                })
              }
              data-testid={`button-delete-event-${e.id}`}
            >
              <Trash2 aria-hidden="true" />Borrar
            </button>
            <button
              type="button"
              className="ps-boton"
              onClick={() => {
                cerrar();
                alEditar();
              }}
              data-testid={`button-edit-event-${e.id}`}
            >
              <Pencil aria-hidden="true" />Editar
            </button>
          </div>
        ) : null,
      })}
    </VentanaLado>
  );
}
