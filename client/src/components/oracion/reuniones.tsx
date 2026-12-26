// Las reuniones de oración (rediseñadas el 26-dic-2026): las próximas arriba, con su día y su hora; al tocar una se abren sus
// detalles (el enlace para unirse, el video si se puede ver aquí, «Asistiré», quiénes van) y, para quien la creó o la
// Administración, editarla o borrarla. Crearlas sigue como antes: cualquier cuenta aprobada, y se avisa a todos.
import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { CalendarClock, CalendarHeart, CalendarPlus, ChevronDown, ChevronRight, Pencil, Plus, Trash2, Video } from "lucide-react";
import { Campo, Cargando, Elegir, Linea, Parrafo, VentanaLado } from "@/components/admin/campos";
import { useConfirmar } from "@/components/confirmar";
import { Aviso, QuienesVan, TuRespuesta, Unirse, nombreDe } from "@/components/comunidad/cita";
import { LiveStreamEmbed, isEmbeddableUrl } from "@/components/LiveStreamEmbed";
import { RichText } from "@/components/media/RichText";
import { useToast } from "@/hooks/use-toast";
import { useIdioma } from "@/idioma/contexto";
import { localeFechas } from "@/idioma/fechas";
import { paraCampo } from "@/lib/fecha-campo";
import { trasCerrarCapa } from "@/lib/navegacion";
import { isAdminRole } from "@/lib/utils";
import { useAsistentes, useAsistir, useBorrarReunion, useGuardarReunion, useReuniones, type Asistencia, type Reunion } from "./api-oracion";
import type { MiradaOracion } from "./muro";

const PLATAFORMAS: { id: string; texto: string }[] = [
  { id: "zoom", texto: "Zoom" },
  { id: "google_meet", texto: "Google Meet" },
  { id: "youtube", texto: "YouTube Live" },
  { id: "facebook", texto: "Facebook Live" },
  { id: "otro", texto: "Otro enlace" },
];
const textoPlataforma = (p: string | null) => PLATAFORMAS.find((x) => x.id === p)?.texto ?? "Otro enlace";
/** Cuántas próximas se ven antes de «Ver las N reuniones» (en el teléfono van antes del muro). */
const MUESTRA = 3;
/** Una reunión sigue «en curso» hasta dos horas después de empezar. */
const DURA = 2 * 60 * 60 * 1000;

type Momento = "ahora" | "proxima" | "sin-fecha" | "pasada";
function momento(r: Reunion, ahora: number): Momento {
  if (!r.scheduledDate) return "sin-fecha";
  const t = new Date(r.scheduledDate).getTime();
  if (t > ahora) return "proxima";
  return ahora - t < DURA ? "ahora" : "pasada";
}
const dia = (f: string) => new Date(f).toLocaleDateString(localeFechas?.code, { weekday: "long", day: "numeric", month: "long" });
const hora = (f: string) => new Date(f).toLocaleTimeString(localeFechas?.code, { hour: "numeric", minute: "2-digit" });
const mes = (f: string) => new Date(f).toLocaleDateString(localeFechas?.code, { month: "short" }).replace(".", "");

/** La tarjeta de las reuniones: las próximas, el botón para programar una y las pasadas plegadas. */
export function Reuniones({ mirada }: { mirada: MiradaOracion }) {
  useIdioma(); // las fechas se escriben en la lengua de la página: al cambiarla, se vuelven a escribir
  const reuniones = useReuniones();
  const [abierta, setAbierta] = useState<number | null>(null);
  const [editando, setEditando] = useState<Reunion | "nueva" | null>(null);
  const [todas, setTodas] = useState(false);
  const ahora = Date.now();
  const lista = reuniones.data ?? [];
  const conMomento = lista.map((r) => ({ r, m: momento(r, ahora) }));
  const fecha = (r: Reunion) => (r.scheduledDate ? new Date(r.scheduledDate).getTime() : 0);
  const vienen = conMomento
    .filter((x) => x.m !== "pasada")
    // las que están en curso y las próximas por fecha; las de siempre (sin fecha) al final
    .sort((a, b) => (a.m === "sin-fecha" ? 1 : 0) - (b.m === "sin-fecha" ? 1 : 0) || fecha(a.r) - fecha(b.r));
  const pasadas = conMomento.filter((x) => x.m === "pasada").sort((a, b) => fecha(b.r) - fecha(a.r));
  const una = lista.find((r) => r.id === abierta) ?? null;
  const puedeCrear = mirada.miembro;

  // el enlace a una reunión (/oracion?reunion=7, desde el calendario) abre sus detalles; la dirección vuelve a /oracion
  const [, navegar] = useLocation();
  const busca = useSearch();
  const pedida = Number(new URLSearchParams(busca).get("reunion")) || null;
  useEffect(() => {
    if (!pedida || !reuniones.data) return;
    const q = new URLSearchParams(busca);
    q.delete("reunion");
    navegar(q.size ? `/oracion?${q}` : "/oracion", { replace: true });
    if (reuniones.data.some((r) => r.id === pedida)) setAbierta(pedida);
  }, [pedida, reuniones.data, busca, navegar]);

  return (
    <section className="or-reuniones" aria-labelledby="or-reuniones-t" data-testid="reuniones-oracion">
      <header>
        <i aria-hidden="true"><CalendarHeart /></i>
        <div>
          <h2 id="or-reuniones-t" className="ct-h2">Reuniones de oración</h2>
          <p>Ora con los hermanos en vivo, por video.</p>
        </div>
      </header>
      {reuniones.isLoading ? (
        <Cargando que="las reuniones" />
      ) : reuniones.isError ? (
        <p className="or-nada">No se pudieron cargar las reuniones. <button type="button" onClick={() => reuniones.refetch()}>Probar otra vez</button></p>
      ) : vienen.length ? (
        <>
          <ul className="or-lista">
            {(todas ? vienen : vienen.slice(0, MUESTRA)).map(({ r, m }) => <FilaReunion key={r.id} r={r} m={m} alAbrir={() => setAbierta(r.id)} />)}
          </ul>
          {vienen.length > MUESTRA && (
            <button type="button" className="or-ver-todas" aria-expanded={todas} onClick={() => setTodas((v) => !v)} data-testid="ver-todas-reuniones">
              {todas ? "Ver menos" : `Ver las ${vienen.length} reuniones`}<ChevronDown aria-hidden="true" />
            </button>
          )}
        </>
      ) : (
        <p className="or-nada" data-testid="sin-reuniones">
          <CalendarClock aria-hidden="true" />
          {puedeCrear ? "No hay reuniones programadas. ¿Organizas una? Se les avisa a todos los miembros." : "Por ahora no hay reuniones programadas."}
        </p>
      )}
      {puedeCrear && (
        <button type="button" className="ps-suave or-nueva" onClick={() => setEditando("nueva")} data-testid="button-new-prayer">
          <Plus aria-hidden="true" />Programar una reunión
        </button>
      )}
      {pasadas.length > 0 && (
        <details className="or-pasadas">
          <summary>{pasadas.length === 1 ? "1 reunión pasada" : `${pasadas.length} reuniones pasadas`}<ChevronDown aria-hidden="true" /></summary>
          <ul className="or-lista">
            {pasadas.map(({ r, m }) => <FilaReunion key={r.id} r={r} m={m} alAbrir={() => setAbierta(r.id)} />)}
          </ul>
        </details>
      )}
      {una && (
        <DetalleReunion
          r={una}
          m={momento(una, ahora)}
          mirada={mirada}
          alCerrar={() => setAbierta(null)}
          // la ventana de los detalles se cierra con su botón y la del formulario se abre cuando ya salió del historial:
          // si se abrieran juntas, el «atrás» de la que se cierra cerraría la nueva
          alEditar={() => trasCerrarCapa(() => setEditando(una))}
        />
      )}
      {editando && <FormularioReunion r={editando === "nueva" ? null : editando} alCerrar={() => setEditando(null)} />}
    </section>
  );
}

function FilaReunion({ r, m, alAbrir }: { r: Reunion; m: Momento; alAbrir: () => void }) {
  return (
    <li>
      <button type="button" className="or-fila" data-momento={m} onClick={alAbrir} data-testid={`card-prayer-${r.id}`}>
        {r.scheduledDate ? (
          <span className="or-dia"><small>{mes(r.scheduledDate)}</small><b>{new Date(r.scheduledDate).getDate()}</b></span>
        ) : (
          <span className="or-dia" data-siempre aria-hidden="true"><Video /></span>
        )}
        <span className="or-fila-txt">
          <b>{r.title}</b>
          <small>
            {m === "ahora" ? <em>En curso</em> : r.scheduledDate ? <span>{hora(r.scheduledDate)}</span> : <span>Sin fecha fija</span>}
            <span translate="no">{textoPlataforma(r.meetingPlatform)}</span>
          </small>
        </span>
        <ChevronRight aria-hidden="true" />
      </button>
    </li>
  );
}


function DetalleReunion({ r, m, mirada, alCerrar, alEditar }: { r: Reunion; m: Momento; mirada: MiradaOracion; alCerrar: () => void; alEditar: () => void }) {
  useIdioma();
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const asistentes = useAsistentes(r.id);
  const asistir = useAsistir();
  const borrar = useBorrarReunion();
  const { user } = mirada;
  const mia = user ? asistentes.data?.attendees.find((a) => a.userId === user.id)?.status ?? null : null;
  const van = (asistentes.data?.attendees ?? []).filter((a) => a.status !== "no_asistire").sort((a, b) => (a.status === "confirmado" ? 0 : 1) - (b.status === "confirmado" ? 0 : 1));
  const confirmados = asistentes.data?.count.confirmado ?? 0;
  const maneja = !!user && (isAdminRole(user.role) || user.id === r.userId);
  const organiza = r.user ? nombreDe(r.user) : "";
  const pasada = m === "pasada";

  function responder(estado: Asistencia) {
    asistir.mutate(
      { id: r.id, estado: mia === estado ? null : estado },
      {
        onSuccess: () =>
          toast({
            title: mia === estado ? "Quitaste tu respuesta" : estado === "confirmado" ? "¡Te esperamos!" : estado === "tal_vez" ? "Anotamos que tal vez vas" : "Anotamos que no podrás ir",
            description: mia !== estado && estado !== "no_asistire" ? "Te dejamos la fecha y el enlace en tus avisos." : undefined,
          }),
        onError: (e) => toast({ title: "No se pudo guardar tu respuesta", description: e.message, variant: "destructive" }),
      },
    );
  }

  return (
    <VentanaLado
      titulo={r.title}
      detalle={r.scheduledDate ? `${dia(r.scheduledDate)} · ${hora(r.scheduledDate)}` : "Sin fecha fija: entra cuando quieras"}
      icono={CalendarHeart}
      alCerrar={alCerrar}
      testId="detalle-reunion"
    >
      {(cerrar) => ({
        cuerpo: (
          <>
            {m === "ahora" && <Aviso tono="vivo" icono={Video}>La reunión está en curso: únete ahora.</Aviso>}
            {pasada && <Aviso icono={CalendarClock}>Esta reunión ya pasó.</Aviso>}
            {r.meetingUrl && !pasada && <Unirse url={r.meetingUrl} plataforma={textoPlataforma(r.meetingPlatform)} testId={`button-join-prayer-${r.id}`} />}
            {r.meetingUrl && isEmbeddableUrl(r.meetingUrl, r.meetingPlatform) && <LiveStreamEmbed url={r.meetingUrl} platformHint={r.meetingPlatform} title={r.title} compact />}
            {r.description && (
              <div className="ps-tarjeta ci-texto" data-no-traducir>
                <RichText text={r.description} className="ct-cuerpo" compact maxEmbeds={0} />
              </div>
            )}
            {organiza && <p className="ci-organiza">Organiza <b translate="no">{organiza}</b></p>}
            {!pasada && (
              <TuRespuesta
                mia={mia}
                ocupado={asistir.isPending}
                alResponder={responder}
                entrar={user ? null : "/oracion"}
                recuerda="Tienes la fecha y el enlace en tus avisos."
                prueba="asistir"
                id={r.id}
              />
            )}
            <QuienesVan
              titulo={pasada ? "Iban a orar" : "Van a orar"}
              nota={confirmados > 0 ? (confirmados === 1 ? "1 confirmada" : `${confirmados} confirmadas`) : null}
              gente={van.map((a) => ({ id: a.id, nombre: nombreDe(a.user), foto: a.user.avatarUrl, talVez: a.status === "tal_vez" }))}
              cargando={asistentes.isLoading}
              nadie={pasada ? "Nadie avisó que iba." : "Todavía nadie avisó. ¡Sé la primera persona!"}
            />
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
                  titulo: `¿Borrar la reunión «${r.title}»?`,
                  detalle: "Se quita para todos, con las respuestas de quienes iban. No se puede deshacer.",
                  boton: "Borrar la reunión",
                  accion: () =>
                    borrar.mutate(r.id, {
                      onSuccess: () => {
                        toast({ title: "Reunión borrada" });
                        cerrar();
                      },
                      onError: (e) => toast({ title: "No se pudo borrar", description: e.message, variant: "destructive" }),
                    }),
                })
              }
              data-testid={`button-delete-prayer-${r.id}`}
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
              data-testid={`button-edit-prayer-${r.id}`}
            >
              <Pencil aria-hidden="true" />Editar
            </button>
          </div>
        ) : null,
      })}
    </VentanaLado>
  );
}

function FormularioReunion({ r, alCerrar }: { r: Reunion | null; alCerrar: () => void }) {
  const { toast } = useToast();
  const guardar = useGuardarReunion();
  const [titulo, setTitulo] = useState(r?.title ?? "");
  const [cuando, setCuando] = useState(r ? paraCampo(r.scheduledDate) : "");
  const [donde, setDonde] = useState(r?.meetingPlatform || "zoom");
  const [enlace, setEnlace] = useState(r?.meetingUrl ?? "");
  const [texto, setTexto] = useState(r?.description ?? "");
  // un enlace pegado sin «https://» (meet.google.com/abc) se completa solo
  const enlaceListo = !enlace.trim() ? "" : /^https?:\/\//i.test(enlace.trim()) ? enlace.trim() : `https://${enlace.trim()}`;
  const enlaceMalo = !!enlaceListo && !/^https?:\/\/[^\s/?#:.]+(\.[^\s/?#:.]+)+([/?#:]\S*)?$/i.test(enlaceListo);
  const listo = titulo.trim().length >= 3 && !enlaceMalo && !guardar.isPending;

  function enviar(cerrar: () => void) {
    if (!listo) return;
    guardar.mutate(
      {
        id: r?.id ?? null,
        datos: {
          title: titulo.trim(),
          description: texto.trim() || null,
          meetingUrl: enlaceListo || null,
          meetingPlatform: donde,
          scheduledDate: cuando ? new Date(cuando).toISOString() : null,
        },
      },
      {
        onSuccess: () => {
          toast({ title: r ? "Reunión guardada" : "Reunión publicada", description: r ? undefined : "Se les avisó a todos los miembros." });
          cerrar();
        },
        onError: (e) => toast({ title: "No se pudo guardar", description: e.message, variant: "destructive" }),
      },
    );
  }

  return (
    <VentanaLado
      titulo={r ? "Editar la reunión" : "Programar una reunión de oración"}
      detalle={r ? r.title : "Al publicarla, se les avisa a todos los miembros."}
      icono={CalendarPlus}
      alCerrar={alCerrar}
      testId="formulario-reunion"
    >
      {(cerrar) => ({
        cuerpo: (
          <>
            <Campo id="or-titulo" nombre="Nombre de la reunión" valor={titulo} tope={120}>
              <Linea id="or-titulo" valor={titulo} alCambiar={setTitulo} tope={120} pista="Ej.: Oración por las familias" testId="input-prayer-title" />
            </Campo>
            <Campo id="or-cuando" nombre="¿Cuándo?" opcional ayuda="Déjalo vacío si es una sala fija, para entrar cuando quieran.">
              <Linea id="or-cuando" tipo="datetime-local" valor={cuando} alCambiar={setCuando} testId="input-prayer-date" />
            </Campo>
            <Campo id="or-donde" nombre="¿Por dónde?">
              <Elegir id="or-donde" valor={donde} alCambiar={setDonde} testId="select-prayer-platform">
                {PLATAFORMAS.map((p) => <option key={p.id} value={p.id}>{p.texto}</option>)}
              </Elegir>
            </Campo>
            <Campo id="or-enlace" nombre="Enlace para unirse" opcional ayuda={enlaceMalo ? "Ese enlace no parece completo: cópialo de nuevo desde Zoom, Meet, YouTube o Facebook." : "El de la reunión de Zoom, Meet, YouTube o Facebook."}>
              <Linea id="or-enlace" tipo="url" valor={enlace} alCambiar={setEnlace} pista="https://…" testId="input-prayer-url" />
            </Campo>
            <Campo id="or-texto" nombre="¿De qué se trata?" opcional valor={texto} tope={2000}>
              <Parrafo id="or-texto" valor={texto} alCambiar={setTexto} tope={2000} pista="Por qué vamos a orar, quién dirige, qué llevar…" testId="input-prayer-description" />
            </Campo>
          </>
        ),
        pie: (
          <div>
            <button type="button" className="ps-suave" onClick={cerrar}>Cancelar</button>
            <button type="button" className="ps-boton" disabled={!listo} onClick={() => enviar(cerrar)} data-testid="button-submit-prayer">
              {guardar.isPending ? "Guardando…" : r ? "Guardar los cambios" : "Publicar la reunión"}
            </button>
          </div>
        ),
      })}
    </VentanaLado>
  );
}
