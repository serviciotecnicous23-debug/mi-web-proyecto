// La vista de un grupo (26-dic-2026, /grupos?grupo=3): arriba su nombre, quién lo dirige y cuándo y dónde se reúnen, con
// unirse, compartir y guardar su reunión de cada semana en el calendario del teléfono; abajo tres pestañas: la
// conversación (solo para los miembros, como dice el servidor), las reuniones programadas y quiénes son.
import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  CalendarClock, CalendarDays, CalendarPlus, Check, ChevronDown, Hourglass, Lock, LogIn, LogOut, MapPin, MessageCircle, Navigation, Pencil,
  SendHorizontal, Share2, Trash2, UserPlus, UsersRound, Video,
} from "lucide-react";
import { Campo, Cargando, Linea, Parrafo, VentanaLado } from "@/components/admin/campos";
import { Unirse, nombreDe } from "@/components/comunidad/cita";
import { Foto } from "@/components/comunidad/publicacion";
import { useConfirmar } from "@/components/confirmar";
import { RichText } from "@/components/media/RichText";
import { Moderar } from "@/components/moderacion/moderar";
import { Volver } from "@/components/volver";
import { useToast } from "@/hooks/use-toast";
import { compartirEnlace, guardarEnCalendario, plataformaDelEnlace } from "@/lib/compartir-y-calendario";
import { paraCampo } from "@/lib/fecha-campo";
import { loginUrl } from "@/lib/login-redirect";
import {
  useBorrarGrupo, useBorrarMensaje, useEnviarMensaje, useMensajesGrupo, useMiembros, useProgramarReunion, useReunionesGrupo, useSalir,
  type Grupo, type ReunionGrupo,
} from "./api-grupos";
import { estanReunidos, proximaReunion } from "./horario";
import {
  Horario, Insignia, SelloDeHoy, conEnlace, cuantos, enlaceGrupo, lleno, loc, lugarDe, porInternet, quedan, tonoDe, useUnirseAlGrupo, type MiradaGrupos,
} from "./piezas";

type Pestana = "conversacion" | "reuniones" | "miembros";
const DOS_HORAS = 2 * 60 * 60 * 1000;
const fechaLarga = (f: string | Date) => new Date(f).toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" });
const horaDe = (f: string | Date) => new Date(f).toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit" });

export function VistaGrupo({ g, mio, mirada, alEditar, alSalir }: {
  g: Grupo;
  mio: boolean;
  mirada: MiradaGrupos;
  alEditar: () => void;
  /** Después de salir del grupo o de borrarlo: vuelve a la lista. */
  alSalir: () => void;
}) {
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const { unirse, ocupado } = useUnirseAlGrupo();
  const salir = useSalir();
  const borrar = useBorrarGrupo();
  const yo = mirada.user?.id ?? null;
  const esLider = yo !== null && g.leaderId === yo;
  // conversan los miembros (y la Administración, que el servidor también deja); cambiar el grupo: quien lo dirige o la Administración
  const conversa = mio || mirada.admin;
  const edita = mirada.admin || (mirada.abre && esLider);
  const programa = mirada.admin || (mirada.abre && mio);
  const [pestana, setPestana] = useState<Pestana>("conversacion");
  const [programando, setProgramando] = useState(false);

  const lugar = lugarDe(g);
  const resta = quedan(g);
  const proxima = g.meetingDay != null ? proximaReunion(g.meetingDay, g.meetingTime) : null;
  const ahora = g.meetingDay != null && estanReunidos(g.meetingDay, g.meetingTime);
  const plataforma = plataformaDelEnlace(g.meetingUrl);

  function guardarSemanal() {
    if (!proxima) return;
    guardarEnCalendario({
      uid: `grupo-${g.id}`,
      titulo: g.name,
      detalle: `${g.description ? `${g.description}\n\n` : ""}${enlaceGrupo(g.id)}`,
      lugar: lugar ?? g.meetingUrl ?? "",
      empieza: proxima,
      termina: new Date(proxima.getTime() + DOS_HORAS),
      enlace: enlaceGrupo(g.id),
      semanal: true,
    });
  }

  const unirseBoton = !mio && (
    lleno(g) ? (
      <p className="gr-nota"><UsersRound aria-hidden="true" />El grupo está completo. Mira los otros grupos: hay lugar para ti.</p>
    ) : !mirada.user ? (
      <Link href={loginUrl(`/grupos?grupo=${g.id}`)} className="ps-boton gr-unirme"><LogIn aria-hidden="true" />Entra para unirte</Link>
    ) : !mirada.miembro ? (
      <p className="gr-nota"><Hourglass aria-hidden="true" />Tu cuenta está en revisión: cuando la aprueben podrás unirte al grupo.</p>
    ) : (
      <button type="button" className="ps-boton gr-unirme" disabled={ocupado} onClick={() => unirse(g, () => setPestana("conversacion"))} data-testid="unirme-al-grupo">
        <UserPlus aria-hidden="true" />Unirme al grupo
      </button>
    )
  );

  return (
    <div className="gr-vista" style={tonoDe(g.id)}>
      <Volver a="/grupos" texto="Grupos" className="gr-volver" />
      <header className="gr-cabeza">
        <Insignia g={g} grande />
        <div>
          <h1 data-no-traducir data-testid="grupo-nombre">{g.name}</h1>
          <p>Dirige <b translate="no">{nombreDe(g.leader)}</b></p>
          <div className="gr-sellos">
            {mio && <span className="gr-ya"><Check aria-hidden="true" />{esLider ? "Tú lo diriges" : "Eres parte"}</span>}
            <span className="gr-sello" data-tono="cuenta"><UsersRound aria-hidden="true" />{cuantos(g.memberCount)}</span>
            <SelloDeHoy g={g} />
          </div>
        </div>
      </header>

      <div className="gr-vista-dos">
        <aside className="gr-info" aria-label="Cuándo y dónde">
          <div className="ps-tarjeta gr-datos-grandes">
            {(g.meetingDay != null || g.meetingTime) && (
              <p>
                <CalendarClock aria-hidden="true" />
                <span><small>Se reúnen cada semana</small><b><Horario g={g} /></b></span>
              </p>
            )}
            {proxima && (
              <p>
                <CalendarDays aria-hidden="true" />
                <span>
                  <small>{ahora ? "Reunidos ahora" : "Próxima reunión"}</small>
                  <b>{fechaLarga(proxima)}</b>
                  {mio && <button type="button" className="gr-enlace" onClick={guardarSemanal} data-testid="guardar-horario"><CalendarPlus aria-hidden="true" />Agregar a mi calendario</button>}
                </span>
              </p>
            )}
            {lugar && (
              <p>
                <MapPin aria-hidden="true" />
                <span>
                  <small>Dónde</small>
                  <b data-no-traducir>{lugar}</b>
                  <a className="gr-enlace" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lugar)}`} target="_blank" rel="noopener noreferrer">
                    <Navigation aria-hidden="true" />Cómo llegar
                  </a>
                </span>
              </p>
            )}
            {porInternet(g) && !lugar && (
              <p>
                <Video aria-hidden="true" />
                <span><small>Dónde</small><b>Por internet</b></span>
              </p>
            )}
            {g.meetingUrl ? (
              <Unirse url={g.meetingUrl} plataforma={plataforma} testId="unirse-grupo" />
            ) : conEnlace(g) && (
              <p className="gr-nota"><Lock aria-hidden="true" />El enlace para unirse por internet lo ven los miembros del grupo.</p>
            )}
            {resta && <p className="gr-cupo" data-lleno={lleno(g) || undefined}><UsersRound aria-hidden="true" /><span><small>Cupo</small><b>{resta}</b></span></p>}
          </div>
          {g.description && (
            <div className="ps-tarjeta gr-texto" data-no-traducir>
              <RichText text={g.description} compact maxEmbeds={1} />
            </div>
          )}
          {unirseBoton}
          <div className="gr-acciones">
            <button type="button" className="ps-suave" onClick={() => compartirEnlace({ titulo: g.name, texto: `Grupo «${g.name}» del Ministerio Avivando el Fuego`, url: enlaceGrupo(g.id) }, toast)} data-testid="compartir-grupo">
              <Share2 aria-hidden="true" />Compartir
            </button>
            {edita && <button type="button" className="ps-suave" onClick={alEditar} data-testid="editar-grupo"><Pencil aria-hidden="true" />Editar</button>}
          </div>
          {(mio && !esLider) || mirada.admin ? (
            <div className="gr-salida">
              {mio && !esLider && (
                <button
                  type="button"
                  onClick={() => pedir({
                    titulo: `¿Salir de «${g.name}»?`,
                    detalle: "Dejarás de ver su conversación. Puedes volver a unirte cuando quieras.",
                    boton: "Salir del grupo",
                    accion: () => salir.mutate(g.id, {
                      onSuccess: () => { toast({ title: "Saliste del grupo" }); alSalir(); },
                      onError: (e) => toast({ title: "No se pudo salir", description: e.message, variant: "destructive" }),
                    }),
                  })}
                  data-testid="salir-del-grupo"
                >
                  <LogOut aria-hidden="true" />Salir del grupo
                </button>
              )}
              {mirada.admin && (
                <button
                  type="button"
                  data-tono="peligro"
                  onClick={() => pedir({
                    titulo: `¿Borrar el grupo «${g.name}»?`,
                    detalle: "Se borran su conversación, sus reuniones y la lista de miembros. No se puede deshacer.",
                    boton: "Borrar el grupo",
                    accion: () => borrar.mutate(g.id, {
                      onSuccess: () => { toast({ title: "Grupo borrado" }); alSalir(); },
                      onError: (e) => toast({ title: "No se pudo borrar", description: e.message, variant: "destructive" }),
                    }),
                  })}
                  data-testid="borrar-grupo"
                >
                  <Trash2 aria-hidden="true" />Borrar el grupo
                </button>
              )}
            </div>
          ) : null}
        </aside>

        <section className="gr-panel" aria-label="El grupo por dentro">
          <div className="gr-pestanas" role="tablist" aria-label="Partes del grupo">
            {([
              ["conversacion", "Conversación", MessageCircle],
              ["reuniones", "Reuniones", CalendarDays],
              ["miembros", "Miembros", UsersRound],
            ] as const).map(([id, texto, Icono]) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`gr-pestana-${id}`}
                aria-selected={pestana === id}
                aria-controls={`gr-parte-${id}`}
                onClick={() => setPestana(id)}
                data-testid={`pestana-${id}`}
              >
                <Icono aria-hidden="true" />{texto}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={`gr-parte-${pestana}`} aria-labelledby={`gr-pestana-${pestana}`} className="gr-parte">
            {pestana === "conversacion" ? (
              conversa ? <Conversacion g={g} mirada={mirada} esLider={esLider} /> : (
                <div className="gr-cerrado">
                  <Lock aria-hidden="true" />
                  <b>La conversación es para los miembros del grupo</b>
                  <p>Únete para leer lo que conversan, compartir tus peticiones y enterarte de cada reunión.</p>
                  {/* el aviso (completo, cuenta en revisión) ya está arriba: aquí solo el botón */}
                  {!lleno(g) && (!mirada.user || mirada.miembro) && unirseBoton}
                </div>
              )
            ) : pestana === "reuniones" ? (
              <Reuniones g={g} programa={programa} alProgramar={() => setProgramando(true)} />
            ) : (
              <Miembros g={g} mirada={mirada} />
            )}
          </div>
        </section>
      </div>
      {programando && <ProgramarReunion g={g} alCerrar={() => setProgramando(false)} />}
      {ventana}
    </div>
  );
}

// ---- la conversación
const etiquetaDelDia = (f: Date) => {
  const hoy = new Date();
  const ayer = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 1);
  return f.toDateString() === hoy.toDateString() ? "Hoy" : f.toDateString() === ayer.toDateString() ? "Ayer" : fechaLarga(f);
};
const CINCO_MINUTOS = 5 * 60 * 1000;

function Conversacion({ g, mirada, esLider }: { g: Grupo; mirada: MiradaGrupos; esLider: boolean }) {
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const mensajes = useMensajesGrupo(g.id, true);
  const enviar = useEnviarMensaje();
  const borrar = useBorrarMensaje();
  const [texto, setTexto] = useState("");
  const caja = useRef<HTMLOListElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  // baja sola al llegar mensajes nuevos si ya estaba abajo (o es la primera vez); si subió a leer, la deja donde está
  const abajo = useRef(true);
  const lista = mensajes.data ?? [];
  useLayoutEffect(() => {
    const c = caja.current;
    if (c && abajo.current) c.scrollTop = c.scrollHeight;
  }, [lista.length, lista[lista.length - 1]?.id]);

  function mandar() {
    const t = texto.trim();
    if (!t || enviar.isPending) return;
    enviar.mutate({ id: g.id, texto: t }, {
      onSuccess: () => {
        setTexto("");
        abajo.current = true;
        if (campo.current) campo.current.style.height = "";
      },
      onError: (e) => toast({ title: "No se pudo enviar", description: e.message, variant: "destructive" }),
    });
  }

  return (
    <div className="gr-chat">
      <ol
        ref={caja}
        className="gr-mensajes"
        aria-label="Mensajes del grupo"
        aria-live="polite"
        onScroll={(e) => {
          const c = e.currentTarget;
          abajo.current = c.scrollHeight - c.scrollTop - c.clientHeight < 80;
        }}
        data-testid="mensajes-grupo"
      >
        {mensajes.isLoading ? (
          <li className="gr-chat-vacio"><Cargando que="la conversación" /></li>
        ) : mensajes.isError ? (
          <li className="gr-chat-vacio"><p>No se pudo cargar la conversación.</p><button type="button" className="ps-suave" onClick={() => mensajes.refetch()}>Probar otra vez</button></li>
        ) : lista.length === 0 ? (
          <li className="gr-chat-vacio">
            <MessageCircle aria-hidden="true" />
            <b>Todavía no hay mensajes</b>
            <p>Saluda al grupo, cuenta por qué quieres que oren o propón qué estudiar en la próxima reunión.</p>
          </li>
        ) : (
          lista.map((m, i) => {
            const fecha = new Date(m.createdAt ?? Date.now());
            const antes = lista[i - 1];
            const fechaAntes = antes ? new Date(antes.createdAt ?? Date.now()) : null;
            const otroDia = !fechaAntes || fechaAntes.toDateString() !== fecha.toDateString();
            const seguido = !otroDia && antes.userId === m.userId && fecha.getTime() - fechaAntes!.getTime() < CINCO_MINUTOS;
            const mio = m.userId === mirada.user?.id;
            const nombre = nombreDe(m.user);
            const puedeBorrar = mio || esLider || mirada.admin;
            return (
              <li key={m.id} className="gr-fila-msj">
                {otroDia && <p className="gr-dia-sep"><span>{etiquetaDelDia(fecha)}</span></p>}
                <div className="gr-msj" data-mio={mio || undefined} data-seguido={seguido || undefined}>
                  {!mio && (seguido ? <span className="gr-msj-hueco" aria-hidden="true" /> : <Foto nombre={nombre} url={m.user.avatarUrl} tam={32} />)}
                  <div className="gr-burbuja">
                    {!mio && !seguido && <b translate="no">{nombre}</b>}
                    <div className="gr-msj-texto" data-no-traducir><RichText text={m.content} compact maxEmbeds={1} /></div>
                    <div className="gr-msj-pie">
                      <time dateTime={fecha.toISOString()}>{horaDe(fecha)}</time>
                      {puedeBorrar && (
                        <button
                          type="button"
                          className="gr-msj-accion"
                          onClick={() => pedir({
                            titulo: "¿Borrar este mensaje?",
                            detalle: mio ? "Se quita de la conversación para todos." : "Se quita de la conversación para todos. Quien lo escribió no recibe ningún aviso.",
                            boton: "Borrar el mensaje",
                            accion: () => borrar.mutate({ id: g.id, mensaje: m.id }, { onError: (e) => toast({ title: "No se pudo borrar", description: e.message, variant: "destructive" }) }),
                          })}
                          data-testid={`borrar-mensaje-${m.id}`}
                        >
                          Borrar
                        </button>
                      )}
                      {!mio && <Moderar tipo="grupo" id={m.id} userId={m.userId} autor={m.user} boton="gr-msj-accion" />}
                    </div>
                  </div>
                </div>
              </li>
            );
          })
        )}
      </ol>
      <form className="gr-escribir" onSubmit={(e) => { e.preventDefault(); mandar(); }}>
        <textarea
          ref={campo}
          rows={1}
          value={texto}
          maxLength={2000}
          enterKeyHint="send"
          placeholder="Escribe al grupo…"
          aria-label="Mensaje para el grupo"
          onChange={(e) => {
            setTexto(e.target.value);
            // crece con lo que se escribe, hasta unas cinco líneas
            e.target.style.height = "auto";
            e.target.style.height = `${Math.min(e.target.scrollHeight, 132)}px`;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              mandar();
            }
          }}
          data-testid="input-mensaje-grupo"
        />
        <button type="submit" className="ps-boton" disabled={!texto.trim() || enviar.isPending} aria-label="Enviar el mensaje" data-testid="enviar-mensaje-grupo">
          <SendHorizontal aria-hidden="true" />
        </button>
      </form>
      {ventana}
    </div>
  );
}

// ---- las reuniones programadas
function Reuniones({ g, programa, alProgramar }: { g: Grupo; programa: boolean; alProgramar: () => void }) {
  const reuniones = useReunionesGrupo(g.id);
  const ahora = Date.now();
  const lista = reuniones.data ?? [];
  const cuando = (m: ReunionGrupo) => new Date(m.meetingDate).getTime();
  const vienen = lista.filter((m) => cuando(m) > ahora - DOS_HORAS).sort((a, b) => cuando(a) - cuando(b));
  const pasadas = lista.filter((m) => cuando(m) <= ahora - DOS_HORAS).sort((a, b) => cuando(b) - cuando(a));
  return (
    <div className="gr-reuniones">
      {programa && (
        <button type="button" className="ps-boton" onClick={alProgramar} data-testid="programar-reunion">
          <CalendarPlus aria-hidden="true" />Programar una reunión
        </button>
      )}
      {reuniones.isLoading ? (
        <Cargando que="las reuniones" />
      ) : vienen.length ? (
        <ul className="gr-lista-reuniones">{vienen.map((m) => <FilaReunion key={m.id} g={g} m={m} viene />)}</ul>
      ) : (
        <div className="gr-cerrado gr-sin">
          <CalendarDays aria-hidden="true" />
          <b>No hay reuniones especiales programadas</b>
          <p>{g.meetingDay != null ? "Se reúnen cada semana en el día y la hora de arriba. Aquí salen las reuniones especiales: un estudio aparte, una salida, una vigilia." : "Cuando quien dirige el grupo programe una reunión, saldrá aquí."}</p>
        </div>
      )}
      {pasadas.length > 0 && (
        <details className="ev-pasados">
          <summary>{pasadas.length === 1 ? "1 reunión pasada" : `${pasadas.length} reuniones pasadas`}<ChevronDown aria-hidden="true" /></summary>
          <ul className="gr-lista-reuniones">{pasadas.map((m) => <FilaReunion key={m.id} g={g} m={m} />)}</ul>
        </details>
      )}
    </div>
  );
}

function FilaReunion({ g, m, viene = false }: { g: Grupo; m: ReunionGrupo; viene?: boolean }) {
  const fecha = new Date(m.meetingDate);
  const lugar = lugarDe(g);
  return (
    <li className="gr-reunion" data-pasada={!viene || undefined} data-testid={`reunion-${m.id}`}>
      <span className="ev-dia" aria-hidden="true">
        <small>{fecha.toLocaleDateString(loc(), { month: "short" }).replace(".", "")}</small>
        <b>{fecha.getDate()}</b>
      </span>
      <div>
        <b data-no-traducir>{m.title}</b>
        <small>{fechaLarga(fecha)} · {horaDe(fecha)}</small>
        {m.notes && <div className="gr-notas" data-no-traducir><RichText text={m.notes} compact maxEmbeds={1} /></div>}
        {viene && (
          <button
            type="button"
            className="gr-enlace"
            onClick={() => guardarEnCalendario({
              uid: `grupo-${g.id}-reunion-${m.id}`,
              titulo: `${m.title} · ${g.name}`,
              detalle: `${m.notes ? `${m.notes}\n\n` : ""}${enlaceGrupo(g.id)}`,
              lugar: lugar ?? g.meetingUrl ?? "",
              empieza: fecha,
              termina: new Date(fecha.getTime() + DOS_HORAS),
              enlace: enlaceGrupo(g.id),
            })}
          >
            <CalendarPlus aria-hidden="true" />Agregar a mi calendario
          </button>
        )}
      </div>
    </li>
  );
}

/** Programar una reunión: de entrada, la próxima del horario de cada semana. */
function ProgramarReunion({ g, alCerrar }: { g: Grupo; alCerrar: () => void }) {
  const { toast } = useToast();
  const programar = useProgramarReunion();
  const sugerida = g.meetingDay != null ? proximaReunion(g.meetingDay, g.meetingTime ?? "19:00") : null;
  const [titulo, setTitulo] = useState("");
  const [cuando, setCuando] = useState(sugerida ? paraCampo(sugerida.toISOString()) : "");
  const [notas, setNotas] = useState("");
  const listo = titulo.trim().length >= 3 && !!cuando && !programar.isPending;

  function enviar(cerrar: () => void) {
    if (!listo) return;
    programar.mutate(
      { id: g.id, titulo: titulo.trim(), fecha: new Date(cuando).toISOString(), notas: notas.trim() || null },
      {
        onSuccess: () => { toast({ title: "Reunión programada" }); cerrar(); },
        onError: (e) => toast({ title: "No se pudo programar", description: e.message, variant: "destructive" }),
      },
    );
  }

  return (
    <VentanaLado titulo="Programar una reunión" detalle={g.name} icono={CalendarPlus} alCerrar={alCerrar} testId="programar-reunion-ventana">
      {(cerrar) => ({
        cuerpo: (
          <>
            <Campo id="gr-r-titulo" nombre="¿De qué es la reunión?" valor={titulo} tope={120}>
              <Linea id="gr-r-titulo" valor={titulo} alCambiar={setTitulo} tope={120} pista="Ej.: Estudio de Hechos 2" testId="input-reunion-titulo" />
            </Campo>
            <Campo id="gr-r-cuando" nombre="¿Cuándo?">
              <Linea id="gr-r-cuando" tipo="datetime-local" valor={cuando} alCambiar={setCuando} testId="input-reunion-fecha" />
            </Campo>
            <Campo id="gr-r-notas" nombre="Notas" opcional valor={notas} tope={1000}>
              <Parrafo id="gr-r-notas" valor={notas} alCambiar={setNotas} tope={1000} pista="Qué vamos a estudiar, qué llevar, si cambia el lugar…" testId="input-reunion-notas" />
            </Campo>
          </>
        ),
        pie: (
          <div>
            <button type="button" className="ps-suave" onClick={cerrar}>Cancelar</button>
            <button type="button" className="ps-boton" disabled={!listo} onClick={() => enviar(cerrar)} data-testid="button-programar">
              {programar.isPending ? "Guardando…" : "Programar"}
            </button>
          </div>
        ),
      })}
    </VentanaLado>
  );
}

// ---- quiénes son
function Miembros({ g, mirada }: { g: Grupo; mirada: MiradaGrupos }) {
  const miembros = useMiembros(g.id);
  if (!mirada.user) {
    return (
      <div className="gr-cerrado">
        <UsersRound aria-hidden="true" />
        <b>{cuantos(g.memberCount)}</b>
        <p>Entra con tu cuenta para ver quiénes son.</p>
        <Link href={loginUrl(`/grupos?grupo=${g.id}`)} className="ps-suave"><LogIn aria-hidden="true" />Entrar</Link>
      </div>
    );
  }
  if (miembros.isLoading) return <Cargando que="los miembros" />;
  // primero quien lo dirige, después en el orden en que entraron
  const lista = [...(miembros.data ?? [])].sort((a, b) =>
    (a.role === "lider" ? 0 : 1) - (b.role === "lider" ? 0 : 1) || new Date(a.joinedAt ?? 0).getTime() - new Date(b.joinedAt ?? 0).getTime());
  return (
    <ul className="gr-miembros" data-testid="miembros-grupo">
      {lista.map((m) => (
        <li key={m.id}>
          <Foto nombre={nombreDe(m.user)} url={m.user.avatarUrl} tam={40} />
          <b translate="no">{nombreDe(m.user)}</b>
          {m.userId === mirada.user?.id && <span className="gr-chip">Tú</span>}
          {m.role === "lider" && <span className="gr-chip" data-tono="lider">Líder</span>}
        </li>
      ))}
    </ul>
  );
}
