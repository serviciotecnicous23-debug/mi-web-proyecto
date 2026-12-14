// La sección «Mensajes» del panel de la academia (13-dic-2026, pedido de Luis; docs/academia-mensajes.md):
// escribirle a uno, a varios o a un grupo (los que no estudian hace días), con mensajes típicos que se completan con
// los datos de cada alumno, ahora o a una hora programada; lo enviado con quién lo leyó; y la cartelera del salón.
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { BellRing, CalendarClock, Check, ChevronDown, Mail, Megaphone, Search, Send, Trash2, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useConfirmar } from "@/components/confirmar";
import { Cargando } from "@/components/academia/ui";
import { hace } from "@/components/academia/seguimiento";
import { TarjetaAnuncio } from "@/components/academia/cartelera";
import { enviarMensaje, publicarAnuncio, quitarAnuncio, quitarMensaje, useMensajesPanel, type EnvioMensaje } from "@/components/academia/api";
import {
  GRUPOS,
  LIMITES_MENSAJE,
  PLANTILLAS,
  TIPOS_ANUNCIO,
  cargoDe,
  entraEnGrupo,
  rellenar,
  type AnuncioVista,
  type DestinatarioVista,
  type GrupoMensaje,
  type MensajeEnviado,
  type TipoAnuncio,
  type TipoMensaje,
} from "@shared/academia-mensajes";

const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const horaCorta = (iso: string) => new Date(iso).toLocaleString("es", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
/** «2026-12-13T09:30» (la hora de este equipo) para un campo de fecha y hora. */
function paraCampo(ms: number): string {
  const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
}
const aIso = (v: string) => (v ? new Date(v).toISOString() : null);

/** Unos botones de opción, grandes para el teléfono. */
function Opciones<T extends string>({ valor, opciones, cambiar, nombre }: { valor: T; opciones: readonly { id: T; texto: string }[]; cambiar: (v: T) => void; nombre: string }) {
  return (
    <div role="radiogroup" aria-label={nombre} className="flex flex-wrap gap-2">
      {opciones.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={valor === o.id}
          onClick={() => cambiar(o.id)}
          className={`h-11 px-4 rounded-full border text-sm font-medium transition-colors ${valor === o.id ? "bg-orange-600 border-orange-600 text-white" : "bg-background hover:border-orange-500/60"}`}
        >
          {o.texto}
        </button>
      ))}
    </div>
  );
}

function Campo({ titulo, children, ayuda, id }: { titulo: string; children: React.ReactNode; ayuda?: string; id?: string }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold mb-1.5">
        {titulo}
      </label>
      {children}
      {ayuda && <p className="text-xs text-muted-foreground mt-1.5">{ayuda}</p>}
    </div>
  );
}

// ---------------------------------------------------------------- escribir

function Escribir({ alumnos, inicialPara, inicialPlantilla }: { alumnos: DestinatarioVista[]; inicialPara: number | null; inicialPlantilla?: string | null }) {
  const qc = useQueryClient();
  const { pedir: confirmar, ventana } = useConfirmar();
  const tipica = (inicialPara && PLANTILLAS.find((x) => x.id === inicialPlantilla)) || null;
  const [plantilla, setPlantilla] = useState(tipica?.id ?? "propio");
  const [tipo, setTipo] = useState<TipoMensaje>(tipica?.tipo ?? "mensaje");
  const [titulo, setTitulo] = useState(tipica?.titulo ?? "");
  const [texto, setTexto] = useState(tipica?.texto ?? "");
  const [modo, setModo] = useState<"grupo" | "elegir">(inicialPara ? "elegir" : "grupo");
  const [grupo, setGrupo] = useState<GrupoMensaje>("sin7");
  const [elegidos, setElegidos] = useState<Set<number>>(() => new Set(inicialPara ? [inicialPara] : []));
  const [buscar, setBuscar] = useState("");
  const [cuando, setCuando] = useState<"ahora" | "programar">("ahora");
  const [hora, setHora] = useState(() => paraCampo(Date.now() + 86_400_000));
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);

  const destinatarios = modo === "grupo" ? alumnos.filter((a) => entraEnGrupo(grupo, a.dias)) : alumnos.filter((a) => elegidos.has(a.userId));
  const n = destinatarios.length;
  const filtrados = useMemo(() => {
    const b = sinTildes(buscar.trim());
    return b ? alumnos.filter((a) => sinTildes(`${a.nombre} ${a.matricula}`).includes(b)) : alumnos;
  }, [alumnos, buscar]);
  // la vista previa, con los datos del primero (o sin datos: «estudiante», «tu materia»)
  const primero = destinatarios[0] ?? null;
  const muestra = primero ?? { nombre: "", materia: null, dias: null };

  const elegirPlantilla = (id: string) => {
    setPlantilla(id);
    const p = PLANTILLAS.find((x) => x.id === id);
    if (p) {
      setTipo(p.tipo);
      setTitulo(p.titulo);
      setTexto(p.texto);
    } else {
      setTitulo("");
      setTexto("");
    }
  };
  const alternar = (id: number) =>
    setElegidos((s) => {
      const x = new Set(s);
      if (x.has(id)) x.delete(id);
      else x.add(id);
      return x;
    });

  const enviar = async () => {
    setEnviando(true);
    setAviso(null);
    try {
      const envio: EnvioMensaje = { tipo, titulo, texto, enviarAt: cuando === "programar" ? aIso(hora) : null };
      if (modo === "grupo") envio.grupo = grupo;
      else envio.para = [...elegidos];
      const r = await enviarMensaje(envio);
      setAviso({
        ok: true,
        texto: r.programado
          ? r.enviados === 1 ? "Listo: quedó programado para 1 alumno." : `Listo: quedó programado para ${r.enviados} alumnos.`
          : r.enviados === 1 ? "Listo: le llegó a 1 alumno." : `Listo: les llegó a ${r.enviados} alumnos.`,
      });
      setTitulo("");
      setTexto("");
      setPlantilla("propio");
      qc.invalidateQueries({ queryKey: ["academia", "direccion", "mensajes"] });
    } catch (e: any) {
      setAviso({ ok: false, texto: e?.message ?? "No se pudo enviar. Inténtalo otra vez." });
    } finally {
      setEnviando(false);
    }
  };
  const listo = n > 0 && titulo.trim() && texto.trim() && (cuando === "ahora" || !!hora);
  const textoBoton = !n
    ? modo === "grupo" ? "Nadie en este grupo" : "Elige a los alumnos"
    : cuando === "programar"
      ? n === 1 ? "Programar para 1 alumno" : `Programar para ${n} alumnos`
      : n === 1 ? "Enviar a 1 alumno" : `Enviar a ${n} alumnos`;
  const pedirEnvio = () => {
    if (n <= 1) return void enviar();
    confirmar({
      titulo: cuando === "programar" ? `¿Programar el mensaje para ${n} alumnos?` : `¿Enviar el mensaje a ${n} alumnos?`,
      detalle: "Cada uno lo recibe con su nombre, en su academia, en la campana de avisos y en su teléfono si activó los avisos.",
      boton: cuando === "programar" ? "Programar" : "Enviar",
      accion: () => void enviar(),
      tono: "normal",
    });
  };

  return (
    <section className="rounded-2xl border bg-card p-4 md:p-5 space-y-5" aria-labelledby="mensajes-escribir" data-testid="mensajes-escribir">
      {ventana}
      <div>
        <h2 id="mensajes-escribir" className="font-display text-xl font-bold flex items-center gap-2">
          <Send className="w-5 h-5 text-orange-600 dark:text-orange-300" aria-hidden="true" /> Escribir a los alumnos
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Les llega en su academia, en la campana de avisos y en su teléfono si activó los avisos.</p>
      </div>

      <Campo titulo="Mensajes típicos">
        <div className="-mx-4 px-4 md:mx-0 md:px-0 overflow-x-auto">
          <div className="flex gap-2 w-max md:w-auto md:flex-wrap pb-1" role="radiogroup" aria-label="Mensajes típicos">
            {[{ id: "propio", nombre: "Escribir el mío" }, ...PLANTILLAS].map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={plantilla === p.id}
                onClick={() => elegirPlantilla(p.id)}
                className={`h-11 px-4 rounded-full border text-sm font-medium whitespace-nowrap transition-colors ${plantilla === p.id ? "bg-orange-600 border-orange-600 text-white" : "bg-background hover:border-orange-500/60"}`}
                data-testid={`plantilla-${p.id}`}
              >
                {p.nombre}
              </button>
            ))}
          </div>
        </div>
      </Campo>

      <Campo titulo="¿A quién?">
        <Opciones
          nombre="¿A quién?"
          valor={modo}
          cambiar={setModo}
          opciones={[
            { id: "grupo", texto: "A un grupo" },
            { id: "elegir", texto: "Elegir alumnos" },
          ]}
        />
        {modo === "grupo" ? (
          <ul className="mt-3 space-y-1.5" role="radiogroup" aria-label="El grupo">
            {GRUPOS.map((g) => {
              const cuantos = alumnos.filter((a) => entraEnGrupo(g.id, a.dias)).length;
              return (
                <li key={g.id}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={grupo === g.id}
                    onClick={() => setGrupo(g.id)}
                    className={`w-full min-h-11 flex items-center gap-3 rounded-xl border px-3.5 py-2 text-left text-sm transition-colors ${grupo === g.id ? "border-orange-500 bg-orange-500/[0.08]" : "hover:border-orange-500/50"}`}
                    data-testid={`grupo-${g.id}`}
                  >
                    <span className={`w-4 h-4 rounded-full border-2 shrink-0 ${grupo === g.id ? "border-orange-600 bg-orange-600 shadow-[inset_0_0_0_3px_white] dark:shadow-[inset_0_0_0_3px_black]" : "border-muted-foreground/50"}`} aria-hidden="true" />
                    <span className="flex-1">{g.nombre}</span>
                    <span className="text-muted-foreground tabular-nums">{cuantos}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar por nombre o matrícula" className="h-11 pl-9 text-[16px] sm:text-sm" aria-label="Buscar alumnos" data-testid="mensajes-buscar" />
            </div>
            <ul className="mt-2 max-h-72 overflow-y-auto rounded-xl border divide-y" aria-label="Los alumnos">
              {filtrados.slice(0, 200).map((a) => (
                <li key={a.userId}>
                  <label className="min-h-11 flex items-center gap-3 px-3.5 py-2 cursor-pointer hover:bg-muted/50">
                    <input type="checkbox" checked={elegidos.has(a.userId)} onChange={() => alternar(a.userId)} className="w-5 h-5 accent-orange-600 shrink-0" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-medium truncate">{a.nombre}</span>
                      <span className="block text-xs text-muted-foreground truncate">
                        {a.dias == null ? "Todavía no estudia" : a.dias === 0 ? "Estudió hoy" : a.dias === 1 ? "Estudió ayer" : `Sin estudiar hace ${a.dias} días`}
                        {a.materia ? ` · ${a.materia}` : ""}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
              {!filtrados.length && <li className="px-3.5 py-3 text-sm text-muted-foreground">Ningún alumno con ese nombre.</li>}
            </ul>
            <p className="text-xs text-muted-foreground mt-1.5">{elegidos.size === 1 ? "1 alumno elegido" : `${elegidos.size} alumnos elegidos`}</p>
          </div>
        )}
      </Campo>

      <Campo titulo="Tipo">
        <Opciones
          nombre="Tipo"
          valor={tipo}
          cambiar={setTipo}
          opciones={[
            { id: "mensaje", texto: "Mensaje" },
            { id: "recordatorio", texto: "Recordatorio" },
          ]}
        />
      </Campo>

      <Campo titulo="Título" id="mensaje-titulo">
        <Input id="mensaje-titulo" value={titulo} maxLength={LIMITES_MENSAJE.titulo} onChange={(e) => setTitulo(e.target.value)} className="h-11 text-[16px] sm:text-sm" data-testid="mensaje-titulo" />
      </Campo>
      <Campo titulo="Mensaje" id="mensaje-texto" ayuda="Puedes usar {nombre}, {materia} y {dias}: se completan con los datos de cada alumno.">
        <Textarea id="mensaje-texto" value={texto} maxLength={LIMITES_MENSAJE.texto} onChange={(e) => setTexto(e.target.value)} rows={5} className="text-[16px] sm:text-sm" data-testid="mensaje-texto" />
      </Campo>

      {(titulo.trim() || texto.trim()) && (
        <div className="rounded-xl bg-muted/60 p-3.5" data-testid="mensaje-vista-previa">
          <p className="text-xs font-semibold text-muted-foreground">{primero ? `Así lo verá ${primero.nombre.split(" ")[0]}:` : "Así se verá:"}</p>
          <p className="font-semibold mt-1.5">{rellenar(titulo, muestra)}</p>
          <p className="text-sm mt-1 whitespace-pre-line break-words">{rellenar(texto, muestra)}</p>
        </div>
      )}

      <Campo titulo="¿Cuándo?">
        <Opciones
          nombre="¿Cuándo?"
          valor={cuando}
          cambiar={setCuando}
          opciones={[
            { id: "ahora", texto: "Ahora" },
            { id: "programar", texto: "Programarlo" },
          ]}
        />
        {cuando === "programar" && (
          <div className="mt-3">
            <Input
              type="datetime-local"
              value={hora}
              min={paraCampo(Date.now())}
              max={paraCampo(Date.now() + LIMITES_MENSAJE.diasProgramar * 86_400_000)}
              onChange={(e) => setHora(e.target.value)}
              className="h-11 text-[16px] sm:text-sm w-full sm:w-auto"
              aria-label="El día y la hora para enviarlo"
              data-testid="mensaje-hora"
            />
            <p className="text-xs text-muted-foreground mt-1.5">Lo ven en su academia desde esa hora; el aviso sale la primera vez que alguien entra a la academia después.</p>
          </div>
        )}
      </Campo>

      {aviso && (
        <p className={`text-sm font-medium ${aviso.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`} role="status" data-testid="mensaje-aviso">
          {aviso.texto}
        </p>
      )}
      <Button className="fire-btn-primary h-12 w-full sm:w-auto px-6 gap-2" disabled={!listo || enviando} onClick={pedirEnvio} data-testid="mensaje-enviar">
        {cuando === "programar" ? <CalendarClock className="w-4 h-4" aria-hidden="true" /> : <Send className="w-4 h-4" aria-hidden="true" />}
        {enviando ? "Enviando…" : textoBoton}
      </Button>
    </section>
  );
}

// ---------------------------------------------------------------- lo enviado

type Lote = { lote: string; filas: MensajeEnviado[] };

function TarjetaLote({ l, enlaceAlumno, quitar }: { l: Lote; enlaceAlumno: (id: number) => string; quitar: (l: Lote) => void }) {
  const [abierto, setAbierto] = useState(false);
  const p = l.filas[0];
  const leidos = l.filas.filter((f) => f.leidoAt).length;
  const programado = !p.enviado && Date.parse(p.enviarAt) > Date.now();
  const Icono = p.tipo === "recordatorio" ? BellRing : Mail;
  return (
    <li className="rounded-xl border p-3.5" data-testid="mensaje-lote">
      <div className="flex items-start gap-3">
        <span className="shrink-0 w-9 h-9 rounded-xl bg-orange-500/15 text-orange-700 dark:text-orange-300 flex items-center justify-center" aria-hidden="true">
          <Icono className="w-[18px] h-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-snug break-words">{p.titulo}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {programado ? `Programado para el ${horaCorta(p.enviarAt)}` : `Enviado ${hace(p.enviarAt)}`} · {p.de}
          </p>
          <p className="text-sm mt-1">
            {l.filas.length === 1 ? p.alumno : `A ${l.filas.length} alumnos`}
            {!programado && (
              <span className="text-muted-foreground">
                {" · "}
                {l.filas.length === 1 ? (leidos ? "Lo leyó" : "Sin leer") : leidos === 1 ? "1 lo leyó" : `${leidos} lo leyeron`}
              </span>
            )}
          </p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        {l.filas.length > 1 && (
          <button type="button" onClick={() => setAbierto((x) => !x)} aria-expanded={abierto} className="inline-flex items-center gap-1 text-sm font-semibold text-orange-700 dark:text-orange-300 py-3 -my-3">
            {abierto ? "Ocultar los alumnos" : "Ver los alumnos"} <ChevronDown className={`w-4 h-4 transition-transform ${abierto ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
        )}
        {programado && (
          <button type="button" onClick={() => quitar(l)} className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 dark:text-red-400 py-3 -my-3" data-testid="mensaje-quitar">
            <Trash2 className="w-4 h-4" aria-hidden="true" /> No enviarlo
          </button>
        )}
      </div>
      {abierto && (
        <ul className="mt-2 divide-y rounded-lg border">
          {l.filas.map((f) => (
            <li key={f.id} className="flex items-center gap-2 px-3 min-h-11 text-sm">
              <Link href={enlaceAlumno(f.alumnoId)} className="flex-1 min-w-0 truncate hover:underline">
                {f.alumno}
              </Link>
              {f.leidoAt ? (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" /> Lo leyó
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">{programado ? "Programado" : "Sin leer"}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Enviados({ enviados, enlaceAlumno }: { enviados: MensajeEnviado[]; enlaceAlumno: (id: number) => string }) {
  const qc = useQueryClient();
  const { pedir: confirmar, ventana } = useConfirmar();
  const [cuantos, setCuantos] = useState(12);
  const [error, setError] = useState<string | null>(null);
  const lotes = useMemo(() => {
    const m = new Map<string, Lote>();
    for (const f of enviados) {
      const l = m.get(f.lote) ?? { lote: f.lote, filas: [] };
      l.filas.push(f);
      m.set(f.lote, l);
    }
    return [...m.values()];
  }, [enviados]);
  const quitar = (l: Lote) =>
    confirmar({
      titulo: "¿No enviar este mensaje?",
      detalle: l.filas.length === 1 ? "Se quita el mensaje programado y no le llega al alumno." : `Se quita el mensaje programado y no les llega a los ${l.filas.length} alumnos.`,
      boton: "No enviarlo",
      accion: () => {
        setError(null);
        quitarMensaje(l.filas[0].id, true)
          .then(() => qc.invalidateQueries({ queryKey: ["academia", "direccion", "mensajes"] }))
          .catch((e) => setError(e?.message ?? "No se pudo quitar."));
      },
    });
  return (
    <section className="rounded-2xl border bg-card p-4 md:p-5" aria-labelledby="mensajes-enviados" data-testid="mensajes-enviados">
      {ventana}
      <h2 id="mensajes-enviados" className="font-display text-xl font-bold flex items-center gap-2">
        <UsersRound className="w-5 h-5 text-orange-600 dark:text-orange-300" aria-hidden="true" /> Enviados y programados
      </h2>
      {error && <p className="text-sm text-red-600 dark:text-red-400 mt-2">{error}</p>}
      {lotes.length ? (
        <>
          <ul className="mt-3 space-y-2.5">
            {lotes.slice(0, cuantos).map((l) => (
              <TarjetaLote key={l.lote} l={l} enlaceAlumno={enlaceAlumno} quitar={quitar} />
            ))}
          </ul>
          {lotes.length > cuantos && (
            <Button variant="outline" className="h-11 mt-3 w-full sm:w-auto" onClick={() => setCuantos((x) => x + 12)}>
              Ver más
            </Button>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">Todavía no has escrito a ningún alumno.</p>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- la cartelera

function Cartelera({ anuncios }: { anuncios: AnuncioVista[] }) {
  const qc = useQueryClient();
  const { pedir: confirmar, ventana } = useConfirmar();
  const [tipo, setTipo] = useState<TipoAnuncio>("anuncio");
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [enlace, setEnlace] = useState("");
  const [fijado, setFijado] = useState(false);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const actualizar = () => {
    qc.invalidateQueries({ queryKey: ["academia", "direccion", "mensajes"] });
    qc.invalidateQueries({ queryKey: ["academia", "cartelera"] });
  };
  const publicar = async () => {
    setEnviando(true);
    setAviso(null);
    try {
      await publicarAnuncio({ tipo, titulo, texto, enlace: enlace.trim() || undefined, fijado, desde: aIso(desde), hasta: aIso(hasta) });
      setAviso({ ok: true, texto: desde && Date.parse(desde) > Date.now() ? "Listo: el anuncio sale en la cartelera el día que elegiste." : "Listo: el anuncio ya está en la cartelera." });
      setTitulo("");
      setTexto("");
      setEnlace("");
      setFijado(false);
      setDesde("");
      setHasta("");
      actualizar();
    } catch (e: any) {
      setAviso({ ok: false, texto: e?.message ?? "No se pudo publicar. Inténtalo otra vez." });
    } finally {
      setEnviando(false);
    }
  };
  const quitar = (a: AnuncioVista) =>
    confirmar({
      titulo: "¿Quitar este anuncio?",
      detalle: `«${a.titulo}» deja de verse en la cartelera de todos los alumnos. No se puede deshacer.`,
      boton: "Quitar",
      accion: () => {
        quitarAnuncio(a.id)
          .then(actualizar)
          .catch((e) => setAviso({ ok: false, texto: e?.message ?? "No se pudo quitar." }));
      },
    });
  const vista: AnuncioVista = { id: 0, tipo, titulo: titulo || "El título del anuncio", texto: texto || "Lo que quieres decir a todos los alumnos.", enlace: null, fijado, de: "", cargo: cargoDe("admin"), desde: new Date().toISOString(), hasta: null };
  const ESTADO: Record<NonNullable<AnuncioVista["estado"]>, { texto: string; clase: string }> = {
    visible: { texto: "Se ve ahora", clase: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
    programado: { texto: "Programado", clase: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
    vencido: { texto: "Ya no se ve", clase: "bg-muted text-muted-foreground" },
  };
  return (
    <section className="rounded-2xl border bg-card p-4 md:p-5 space-y-5" aria-labelledby="mensajes-cartelera" data-testid="panel-cartelera">
      {ventana}
      <div>
        <h2 id="mensajes-cartelera" className="font-display text-xl font-bold flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-orange-600 dark:text-orange-300" aria-hidden="true" /> Cartelera del salón
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Los anuncios que ven todos los alumnos en su salón (los dos primeros) y completos en «Mensajes y anuncios».</p>
      </div>
      <Campo titulo="Tipo">
        <Opciones nombre="Tipo de anuncio" valor={tipo} cambiar={setTipo} opciones={TIPOS_ANUNCIO.map((t) => ({ id: t.id, texto: t.nombre }))} />
      </Campo>
      <Campo titulo="Título" id="anuncio-titulo">
        <Input id="anuncio-titulo" value={titulo} maxLength={LIMITES_MENSAJE.titulo} onChange={(e) => setTitulo(e.target.value)} className="h-11 text-[16px] sm:text-sm" data-testid="anuncio-titulo" />
      </Campo>
      <Campo titulo="Anuncio" id="anuncio-texto">
        <Textarea id="anuncio-texto" value={texto} maxLength={LIMITES_MENSAJE.texto} onChange={(e) => setTexto(e.target.value)} rows={4} className="text-[16px] sm:text-sm" data-testid="anuncio-texto" />
      </Campo>
      <Campo titulo="Enlace (si quieres)" id="anuncio-enlace" ayuda="Una página de la web (empieza con /, por ejemplo /academia/catalogo) o una dirección que empiece con https://.">
        <Input id="anuncio-enlace" value={enlace} maxLength={LIMITES_MENSAJE.enlace} onChange={(e) => setEnlace(e.target.value)} placeholder="/academia/catalogo" className="h-11 text-[16px] sm:text-sm" />
      </Campo>
      <label className="flex items-center gap-3 min-h-11 cursor-pointer">
        <input type="checkbox" checked={fijado} onChange={(e) => setFijado(e.target.checked)} className="w-5 h-5 accent-orange-600" data-testid="anuncio-fijado" />
        <span className="text-sm font-medium">Fijarlo arriba de la cartelera</span>
      </label>
      <div className="grid sm:grid-cols-2 gap-4">
        <Campo titulo="Desde (si no, ahora)" id="anuncio-desde">
          <Input id="anuncio-desde" type="datetime-local" value={desde} min={paraCampo(Date.now())} onChange={(e) => setDesde(e.target.value)} className="h-11 text-[16px] sm:text-sm" />
        </Campo>
        <Campo titulo="Hasta (si no, hasta quitarlo)" id="anuncio-hasta">
          <Input id="anuncio-hasta" type="datetime-local" value={hasta} min={desde || paraCampo(Date.now())} onChange={(e) => setHasta(e.target.value)} className="h-11 text-[16px] sm:text-sm" />
        </Campo>
      </div>
      {(titulo.trim() || texto.trim()) && (
        <div data-testid="anuncio-vista-previa">
          <p className="text-xs font-semibold text-muted-foreground mb-1.5">Así se verá:</p>
          <TarjetaAnuncio a={vista} />
        </div>
      )}
      {aviso && (
        <p className={`text-sm font-medium ${aviso.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`} role="status" data-testid="anuncio-aviso">
          {aviso.texto}
        </p>
      )}
      <Button className="fire-btn-primary h-12 w-full sm:w-auto px-6 gap-2" disabled={!titulo.trim() || !texto.trim() || enviando} onClick={() => void publicar()} data-testid="anuncio-publicar">
        <Megaphone className="w-4 h-4" aria-hidden="true" /> {enviando ? "Publicando…" : "Publicar en la cartelera"}
      </Button>

      <div className="pt-2">
        <h3 className="font-semibold">Publicados</h3>
        {anuncios.length ? (
          <ul className="mt-2 space-y-2.5">
            {anuncios.map((a) => {
              const est = ESTADO[a.estado ?? "visible"];
              return (
                <li key={a.id}>
                  <TarjetaAnuncio a={a}>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${est.clase}`}>{est.texto}</span>
                      {a.estado === "programado" && <span className="text-muted-foreground">{`Sale el ${horaCorta(a.desde)}`}</span>}
                      {a.hasta && a.estado !== "vencido" && <span className="text-muted-foreground">{`Hasta el ${horaCorta(a.hasta)}`}</span>}
                      <button type="button" onClick={() => quitar(a)} className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 dark:text-red-400 py-3 -my-3 ml-auto" data-testid="anuncio-quitar">
                        <Trash2 className="w-4 h-4" aria-hidden="true" /> Quitar
                      </button>
                    </div>
                  </TarjetaAnuncio>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-1.5 text-sm text-muted-foreground">Todavía no hay anuncios.</p>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- la sección

export function PanelMensajes({ enlaceAlumno }: { enlaceAlumno: (id: number) => string }) {
  const q = useMensajesPanel();
  const [inicialPara] = useState(() => {
    const v = Number(new URLSearchParams(window.location.search).get("para"));
    return Number.isInteger(v) && v > 0 ? v : null;
  });
  // (14-dic) desde «Necesitan ayuda» llega también el mensaje típico que va con su alerta
  const [inicialPlantilla] = useState(() => new URLSearchParams(window.location.search).get("plantilla"));
  if (q.isLoading) return <Cargando />;
  if (!q.data) return <p className="text-sm text-red-600 dark:text-red-400">{q.error?.message ?? "No se pudo cargar."}</p>;
  const d = q.data;
  return (
    <div className="space-y-5" data-testid="panel-mensajes">
      <Escribir
        alumnos={d.alumnos}
        inicialPara={inicialPara && d.alumnos.some((a) => a.userId === inicialPara) ? inicialPara : null}
        inicialPlantilla={inicialPlantilla}
      />
      <Enviados enviados={d.enviados} enlaceAlumno={enlaceAlumno} />
      {d.puede.cartelera && <Cartelera anuncios={d.anuncios} />}
    </div>
  );
}
