// La ventana para crear o cambiar un evento (panel → Sitio → Eventos): lo que se necesita a la vista, la foto subida desde el
// teléfono, la reunión en línea y si ya se publica. La hora se escribe con la hora de este equipo y se guarda exacta.
import { useRef, useState } from "react";
import { CalendarPlus, CalendarDays, ImagePlus, Loader2, Save, Trash2, Video } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Campo, Elegir, Linea, Parrafo, VentanaLado } from "@/components/admin/campos";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { uploadFile } from "@/components/media/upload";
import { useCreateEvent, useUpdateEvent } from "@/hooks/use-users";
import { aIso, paraCampo } from "@/lib/fecha-campo";
import type { Event as Evento, InsertEvent } from "@shared/schema";
import "./sitio.css";

/** Las mismas que entiende la página de eventos (pages/eventos.tsx). */
const PLATAFORMAS: [id: string, nombre: string][] = [["zoom", "Zoom"], ["google_meet", "Google Meet"], ["youtube", "YouTube"], ["facebook", "Facebook"], ["teams", "Microsoft Teams"], ["otro", "Otra"]];
export const nombreDePlataforma = (id: string | null | undefined) => PLATAFORMAS.find(([p]) => p === id)?.[1].replace("Otra", "La reunión") ?? "La reunión";
/** De qué plataforma es un enlace, por su dirección. */
function plataformaDe(url: string): string {
  const u = url.toLowerCase();
  return u.includes("zoom.") ? "zoom" : u.includes("meet.google") ? "google_meet" : u.includes("youtu") ? "youtube" : u.includes("facebook.") || u.includes("fb.") ? "facebook" : u.includes("teams.") ? "teams" : "otro";
}
/** La hora de Texas, si este equipo está en otra zona: es la que ven los avisos. */
function enTexas(campo: string): string | null {
  const f = campo ? new Date(campo) : null;
  if (!f || Number.isNaN(f.getTime())) return null;
  const hora = (timeZone?: string) => new Intl.DateTimeFormat("es-US", { timeZone, weekday: "long", hour: "numeric", minute: "2-digit" }).format(f);
  return hora() === hora("America/Chicago") ? null : hora("America/Chicago");
}

/**
 * `evento`: el que se cambia; con `copia`, uno nuevo que empieza con sus datos (sin fecha). `sinBorrador`: desde la página de
 * eventos, para quien no es de la Administración: se publica siempre (un borrador solo se ve en el panel).
 */
export function VentanaEvento({ evento, copia, sinBorrador, alCerrar, alGuardar }: { evento: Evento | null; copia?: boolean; sinBorrador?: boolean; alCerrar: () => void; alGuardar?: (id: number) => void }) {
  const editando = !!evento && !copia;
  const crear = useCreateEvent();
  const cambiar = useUpdateEvent();
  const guardando = crear.isPending || cambiar.isPending;
  const [f, setF] = useState(() => ({
    titulo: evento?.title ?? "", descripcion: evento?.description ?? "", lugar: evento?.location ?? "",
    empieza: editando ? paraCampo(evento.eventDate) : "", termina: editando ? paraCampo(evento.eventEndDate) : "",
    enlace: evento?.meetingUrl ?? "", plataforma: evento?.meetingPlatform ?? "", foto: evento?.imageUrl ?? "", publicado: copia || sinBorrador ? true : evento?.isPublished ?? true,
  }));
  const [subiendo, setSubiendo] = useState<number | null>(null);
  const [fallo, setFallo] = useState<string | null>(null);
  const elegirFoto = useRef<HTMLInputElement>(null);
  const poner = (c: Partial<typeof f>) => setF((x) => ({ ...x, ...c }));

  const problema = f.titulo.trim().length < 3 ? "Ponle un título." : !f.empieza ? "Di qué día y a qué hora empieza." : !f.lugar.trim() ? "Di dónde es (o «En línea»)." : f.descripcion.trim().length < 5 ? "Cuenta en una línea de qué se trata."
    : f.termina && f.termina <= f.empieza ? "Termina antes de empezar: revisa las horas." : f.enlace.trim() && !/^https?:\/\/\S+\.\S+/.test(f.enlace.trim()) ? "El enlace de la reunión empieza con https://." : null;
  const texas = enTexas(f.empieza);

  const subirFoto = async (archivo: File | undefined) => {
    if (!archivo) return;
    setFallo(null);
    setSubiendo(0);
    try {
      const subida = await uploadFile(archivo, { folder: "eventos", onProgress: setSubiendo });
      poner({ foto: subida.url });
    } catch (e) {
      setFallo(e instanceof Error ? e.message : "No se pudo subir la foto.");
    } finally {
      setSubiendo(null);
    }
  };
  const guardar = (cerrar: () => void) => {
    const enlace = f.enlace.trim();
    const datos: InsertEvent = {
      title: f.titulo.trim(), description: f.descripcion.trim(), location: f.lugar.trim(), eventDate: aIso(f.empieza)!, eventEndDate: aIso(f.termina),
      meetingUrl: enlace || null, meetingPlatform: enlace ? f.plataforma || plataformaDe(enlace) : null, imageUrl: f.foto || null, isPublished: f.publicado,
    };
    const listo = (e: Evento) => { alGuardar?.(e.id); cerrar(); };
    if (editando) cambiar.mutate({ id: evento.id, updates: datos }, { onSuccess: listo });
    else crear.mutate(datos, { onSuccess: listo });
  };

  return (
    <VentanaLado icono={editando ? CalendarDays : CalendarPlus} titulo={editando ? "Cambiar el evento" : copia ? "Repetir el evento" : "Evento nuevo"} detalle={editando ? evento.title : copia ? "Con los mismos datos: solo falta el día" : "Sale en la página de eventos y en el calendario"} alCerrar={alCerrar} testId="ventana-evento">
      {(cerrar) => ({
        cuerpo: (
          <>
            <div className="ps-tarjeta grid gap-3.5">
              <Campo id="evento-titulo" nombre="Título" valor={f.titulo} tope={90}><Linea id="evento-titulo" valor={f.titulo} alCambiar={(titulo) => poner({ titulo })} tope={90} pista="Vigilia de oración" testId="input-event-title" /></Campo>
              <div className="ca-dos">
                <Campo id="evento-empieza" nombre="Empieza"><Linea id="evento-empieza" tipo="datetime-local" valor={f.empieza} alCambiar={(empieza) => poner({ empieza })} testId="input-event-date" /></Campo>
                <Campo id="evento-termina" nombre="Termina" opcional><Linea id="evento-termina" tipo="datetime-local" valor={f.termina} alCambiar={(termina) => poner({ termina })} testId="input-event-end-date" /></Campo>
              </div>
              {texas && <p className="-mt-1 text-xs text-muted-foreground" data-testid="evento-texas">{`En Texas es ${texas}. Cada persona lo ve con la hora de su país.`}</p>}
              <Campo id="evento-lugar" nombre="Lugar" ayuda="Si es por internet, escribe «En línea»."><Linea id="evento-lugar" valor={f.lugar} alCambiar={(lugar) => poner({ lugar })} tope={140} pista="Ciudad Bolívar, Venezuela" testId="input-event-location" /></Campo>
              <Campo id="evento-descripcion" nombre="De qué se trata"><Parrafo id="evento-descripcion" valor={f.descripcion} alCambiar={(descripcion) => poner({ descripcion })} lineas={4} pista="Quién predica, para quién es, qué llevar." testId="input-event-description" /></Campo>
            </div>

            <div className="ps-tarjeta grid gap-3.5">
              <TituloCuenta icono={Video}>Reunión en línea</TituloCuenta>
              <Campo id="evento-enlace" nombre="Enlace" opcional ayuda="De Zoom, Google Meet, YouTube u otra. Sale como botón en el evento."><Linea id="evento-enlace" tipo="url" valor={f.enlace} alCambiar={(enlace) => poner({ enlace, plataforma: enlace.trim() ? plataformaDe(enlace) : "" })} pista="https://…" testId="input-event-meeting-url" /></Campo>
              {f.enlace.trim() && (
                <Campo id="evento-plataforma" nombre="Es de">
                  <Elegir id="evento-plataforma" valor={f.plataforma || "otro"} alCambiar={(plataforma) => poner({ plataforma })} testId="select-event-platform">{PLATAFORMAS.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</Elegir>
                </Campo>
              )}
            </div>

            <div className="ps-tarjeta grid gap-3">
              <TituloCuenta icono={ImagePlus}>Foto o cartel</TituloCuenta>
              {f.foto && <img src={f.foto} alt="El cartel del evento" className="st-foto" data-testid="evento-foto" />}
              <input ref={elegirFoto} type="file" accept="image/*" className="hidden" onChange={(e) => { void subirFoto(e.target.files?.[0]); e.target.value = ""; }} data-testid="evento-archivo" />
              <div className="flex gap-2">
                <button type="button" className="ps-suave flex-1" onClick={() => elegirFoto.current?.click()} disabled={subiendo != null} data-testid="evento-subir">{subiendo != null ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ImagePlus aria-hidden="true" />} {subiendo != null ? `Subiendo ${Math.round(subiendo * 100)} %` : f.foto ? "Cambiar la foto" : "Subir una foto"}</button>
                {f.foto && <button type="button" className="ps-suave" onClick={() => poner({ foto: "" })} aria-label="Quitar la foto"><Trash2 aria-hidden="true" /></button>}
              </div>
            </div>

            {!sinBorrador && <div className="ps-tarjeta p-2!">
              <div className="ca-si">
                <label htmlFor="evento-publicado"><b>Publicado</b><small>{f.publicado ? (editando && evento.isPublished ? "Se ve en la web." : "Se ve en la web y les avisa a los teléfonos con avisos encendidos.") : "Es un borrador: solo se ve aquí."}</small></label>
                <Switch id="evento-publicado" checked={f.publicado} onCheckedChange={(publicado) => poner({ publicado })} data-testid="switch-event-published" />
              </div>
            </div>}
          </>
        ),
        pie: (
          <>
            {(fallo || (problema && f.titulo)) && <p role={fallo ? "alert" : undefined} className={fallo ? undefined : "text-[var(--ac-texto-2)]!"} data-testid="evento-falta">{fallo ?? problema}</p>}
            <div>
              <button type="button" className="ps-boton" disabled={!!problema || guardando || subiendo != null} onClick={() => guardar(cerrar)} data-testid="button-submit-event">
                {guardando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />} {guardando ? "Guardando…" : editando ? "Guardar" : f.publicado ? "Publicar" : "Guardar borrador"}
              </button>
            </div>
          </>
        ),
      })}
    </VentanaLado>
  );
}
