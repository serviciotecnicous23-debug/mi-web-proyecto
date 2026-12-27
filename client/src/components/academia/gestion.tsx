// La gestión del expediente de un alumno, para la Administración de la academia (server/academia-gestion.ts): el panel de
// cada materia (la nota por partes con sus ajustes, la convalidación, los exámenes con sus intentos y esperas, las
// lecciones y la inscripción) y las herramientas del alumno (estatus, tiempo extra, otra materia, mensaje e historial).
// Cada acción pide un motivo, que queda en el historial y le llega al alumno en la campana. Con las piezas del panel
// (direccion/alumnos.css), pensadas para el teléfono.
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Award, BookOpen, Check, CheckCircle2, ChevronRight, ClipboardCheck, Clock, GraduationCap, History, Hourglass, ListChecks, Loader2, MessageSquare, PenLine, RotateCcw, Scale, Settings2, ShieldCheck, Timer, UserCheck, UserMinus, UserPlus, CircleAlert, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import type { AlumnoDetalle, ComponenteGestion, GestionMateria, PruebaGestion, ResultadoGestion } from "@shared/academia-direccion";
import {
  accionCierre, accionLeccion, accionPrueba, ajustarComponente, cambiarEstatusAlumno, cambiarTiempoExtra, convalidarMateria, escribirAlumno, inscripcionEnMateria,
  useGestionMateria, useHistorialAlumno, type AccionPrueba,
} from "./api";
import { DatoAlumno, TituloParte } from "./direccion/graficos-alumno";
import { fecha } from "./seguimiento";
import { MarcaLoSuyo } from "./revision";

/** Una acción por confirmar: su título, una nota si la pide y lo que hace al confirmar (con el motivo). */
type Pendiente = {
  titulo: string;
  detalle?: string;
  nota?: { min: number; max: number; inicial?: number; etiqueta: string };
  peligro?: boolean;
  confirmar: (motivo: string, nota: number | null) => Promise<ResultadoGestion>;
};

const APRUEBA = 70;
const VIA: Record<NonNullable<GestionMateria["via"]>, string> = { cursada: "cursándola", suficiencia: "por suficiencia", convalidada: "por convalidación" };
const ESTADO: Record<GestionMateria["estado"], string> = { "en-preparacion": "En preparación", disponible: "Sin inscribir", "en-curso": "En curso", aprobada: "Aprobada" };

/** «23 h 10 min», «12 min», «40 s». */
function duracion(seg: number): string {
  if (seg < 60) return `${seg} s`;
  const min = Math.ceil(seg / 60);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const r = min % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

/** La caja para confirmar una acción: la nota (si la pide), el motivo y confirmar. */
function CajaPendiente({ p, alCerrar, alTerminar }: { p: Pendiente; alCerrar: () => void; alTerminar: (r: ResultadoGestion) => void }) {
  const [motivo, setMotivo] = useState("");
  const [nota, setNota] = useState(p.nota?.inicial != null ? String(p.nota.inicial) : "");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const caja = useRef<HTMLElement>(null);
  useEffect(() => {
    caja.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, []);
  const n = Number(nota);
  const notaOk = !p.nota || (nota.trim() !== "" && Number.isInteger(n) && n >= p.nota.min && n <= p.nota.max);
  const enviar = async () => {
    setOcupado(true);
    setError(null);
    try {
      alTerminar(await p.confirmar(motivo.trim(), p.nota ? n : null));
    } catch (e: any) {
      setError(e?.message ?? "No se pudo completar.");
    } finally {
      setOcupado(false);
    }
  };
  return (
    <section ref={caja} aria-label="Confirmar la acción" className="pa-confirma space-y-3" data-tono={p.peligro ? "atender" : undefined} data-testid="gestion-pendiente">
      <div className="pa-cabecera items-start!">
        <i aria-hidden="true">{p.peligro ? <CircleAlert /> : <PenLine />}</i>
        <span><b>{p.titulo}</b>{p.detalle && <small>{p.detalle}</small>}</span>
      </div>
      {p.nota && (
        <label className="text-sm font-semibold block">
          {p.nota.etiqueta}
          <Input
            type="number"
            inputMode="numeric"
            min={p.nota.min}
            max={p.nota.max}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            className="mt-1 h-11 w-28 rounded-xl bg-ac-sup text-[16px] font-bold"
            data-testid="gestion-nota"
          />
        </label>
      )}
      <label className="text-sm font-semibold block">
        Motivo (queda en el historial y lo ve el alumno)
        <Textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} maxLength={500} className="mt-1 rounded-xl bg-ac-sup text-[16px] font-normal" autoFocus data-testid="gestion-motivo" />
      </label>
      {motivo.trim().length < 8 && <p className="text-xs text-muted-foreground -mt-2!">El motivo pide al menos 8 letras.</p>}
      <div className="pa-botones">
        <button type="button" className="pa-boton" data-quieto="" onClick={alCerrar} disabled={ocupado}>Cancelar</button>
        <button type="button" className="pa-boton" data-principal="" data-tono={p.peligro ? "atender" : undefined} onClick={enviar} disabled={ocupado || motivo.trim().length < 8 || !notaOk} data-testid="gestion-confirmar">
          {ocupado ? <><Loader2 className="animate-spin" aria-hidden="true" /> Guardando…</> : "Confirmar"}
        </button>
      </div>
      {error && <p className="text-sm text-ac-mal-t" role="alert">{error}</p>}
    </section>
  );
}

/** El estado de las acciones de una pantalla: la que está por confirmar y el aviso de la última. */
function useAcciones() {
  const qc = useQueryClient();
  const [pendiente, setPendiente] = useState<Pendiente | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const abrir = (p: Pendiente) => {
    setAviso(null);
    setPendiente(p);
  };
  const caja = pendiente ? (
    <CajaPendiente
      key={pendiente.titulo}
      p={pendiente}
      alCerrar={() => setPendiente(null)}
      alTerminar={(r) => {
        setPendiente(null);
        setAviso(r.mensaje);
        void qc.invalidateQueries({ queryKey: ["academia", "direccion"] });
      }}
    />
  ) : aviso ? (
    <p className="rounded-2xl bg-ac-bien-f p-3 text-sm text-ac-bien-t flex items-start gap-2" role="status" data-testid="gestion-aviso">
      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> <span>{aviso}</span>
    </p>
  ) : null;
  return { abrir, caja, ocupada: !!pendiente };
}

/** Una parte de la ventana, en su tarjeta (`dentro`: dentro de otra tarjeta, sin la suya). */
function Seccion({ icono, titulo, children, testid, dentro }: { icono: typeof BookOpen; titulo: string; children: ReactNode; testid?: string; dentro?: boolean }) {
  return (
    <section className={dentro ? "space-y-2.5" : "glass-card p-3.5 sm:p-5 space-y-2.5"} data-testid={testid}>
      <TituloParte icono={icono}>{titulo}</TituloParte>
      {children}
    </section>
  );
}

// ---------------------------------------------------------------- el panel de una materia

/** Una parte de la nota: cuánto pesa, lo que vale y, si se ajustó, quién y por qué. */
function FilaComponente({ c, fija, alAjustar, alQuitar }: { c: ComponenteGestion; fija: boolean; alAjustar: () => void; alQuitar: () => void }) {
  const vale = c.ajuste ? c.ajuste.nota : c.calculado;
  return (
    <li className="py-2.5" data-testid={`componente-${c.id}`}>
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1">
          <span className="block text-[14.5px] leading-[18px] font-semibold">{c.texto}</span>
          <span className="block text-xs text-muted-foreground">Pesa {c.peso} %{c.ajuste ? ` · el sistema calcula ${c.calculado}` : ""}</span>
        </span>
        <b className="text-xl leading-none font-extrabold tabular-nums">{vale}{c.ajuste && <span className="sr-only"> (ajustada)</span>}</b>
        {!fija && <button type="button" className="pa-boton h-9! flex-none! px-3!" onClick={alAjustar} data-testid={`ajustar-${c.id}`}><PenLine aria-hidden="true" /> Ajustar</button>}
      </div>
      {c.ajuste && (
        <div className="pa-hueco mt-2 text-[13px] leading-[18px]">
          <p>Ajustada por {c.ajuste.por} el {fecha(c.ajuste.fecha)}: «{c.ajuste.motivo}»</p>
          {!fija && <button type="button" className="mt-1.5 inline-flex items-center gap-1.5 py-1 font-semibold text-ac-pri-texto" onClick={alQuitar} data-testid={`quitar-ajuste-${c.id}`}><RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Quitar el ajuste</button>}
        </div>
      )}
    </li>
  );
}

/** El título con la primera letra en minúscula, sin tocar los nombres propios («del examen integral del Nivel 1»). */
const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

function TarjetaPrueba({ p, alAccion }: { p: PruebaGestion; alAccion: (accion: AccionPrueba, titulo: string, detalle: string, peligro?: boolean) => void }) {
  const tope = p.tope != null ? p.tope + p.extra : null;
  return (
    <li className="pa-hueco space-y-2" data-testid={`prueba-${p.tipo}`}>
      <div>
        <span className="block text-[14.5px] leading-[18px] font-semibold">{p.titulo}</span>
        <span className="block text-[13px] text-muted-foreground tabular-nums">
          {tope != null ? `${p.intentos} de ${tope} ${p.tipo === "breve" || p.tipo === "trabajo" ? "entregas" : "intentos"}` : `${p.intentos} ${p.intentos === 1 ? "intento" : "intentos"}`}
          {p.extra ? ` (${p.extra} de más)` : ""}
          {p.mejor != null ? ` · mejor ${p.mejor}` : ""}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {p.fallos > 0 && <span className="inline-flex items-center gap-1"><CircleAlert className="w-3.5 h-3.5" /> {p.fallos} {p.fallos === 1 ? "fallo" : "fallos"}</span>}
        {p.espera > 0 && <span className="inline-flex items-center gap-1 text-ac-pri-texto"><Hourglass className="w-3.5 h-3.5" /> Puede volver en {duracion(p.espera)}</span>}
        {p.pideRepaso && <span className="inline-flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> Pide volver a leer las lecciones</span>}
        {p.enCurso && <span className="inline-flex items-center gap-1 text-ac-info-t"><Clock className="w-3.5 h-3.5" /> Tiene un intento en curso</span>}
      </div>
      <div className="pa-botones empty:hidden">
        {(p.tipo === "final" || p.tipo === "integral") && (p.espera > 0 || p.pideRepaso) && (
          <button type="button" className="pa-boton h-10!" onClick={() => alAccion("quitar-espera", `Quitar la espera del ${minuscula(p.titulo)}`, "Podrá intentarlo ya, sin esperar ni volver a leer las lecciones.")} data-testid="quitar-espera">
            <Timer aria-hidden="true" /> Quitar la espera
          </button>
        )}
        {(p.tipo === "final" || p.tipo === "integral") && p.fallos > 0 && (
          <button type="button" className="pa-boton h-10!" onClick={() => alAccion("reiniciar-fallos", `Reiniciar los fallos del ${minuscula(p.titulo)}`, "Los fallos vuelven a cero: las esperas empiezan otra vez desde la más corta. Las notas de sus intentos no cambian.")} data-testid="reiniciar-fallos">
            <RotateCcw aria-hidden="true" /> Reiniciar los fallos
          </button>
        )}
        {p.tope != null && (
          <button type="button" className="pa-boton h-10!" onClick={() => alAccion("intento-extra", p.tipo === "breve" ? "Dar una entrega más del escrito breve" : p.tipo === "trabajo" ? `Dar una entrega más del ${p.titulo.replace("Trabajo final · ", "trabajo final de ")}` : `Dar un intento más: ${minuscula(p.titulo)}`, "Cuenta su mejor nota, como siempre.")} data-testid="intento-extra">
            <UserPlus aria-hidden="true" /> {p.tipo === "breve" || p.tipo === "trabajo" ? "Una entrega más" : "Un intento más"}
          </button>
        )}
        {p.enCurso && (
          <button type="button" className="pa-boton h-10!" data-tono="atender" onClick={() => alAccion("anular-en-curso", `Anular el intento en curso: ${minuscula(p.titulo)}`, "No cuenta: se borran sus respuestas de ese intento y puede empezarlo otra vez (con otras preguntas).", true)} data-testid="anular-en-curso">
            <CircleAlert aria-hidden="true" /> Anular el intento en curso
          </button>
        )}
      </div>
    </li>
  );
}

function PanelMateria({ alumnoId, nombre, g, alIr }: { alumnoId: number; nombre: string; g: GestionMateria; alIr: (e: MouseEvent<HTMLAnchorElement>, enlace: string) => void }) {
  const { abrir, caja } = useAcciones();
  const m = g.materia;
  const fija = g.via === "suficiencia" || g.via === "convalidada";
  const inscrito = !!g.inscrita;
  return (
    <div className="space-y-3">
      <div className="sticky top-0 z-10 empty:hidden">{caja}</div>

      {/* resumen */}
      <dl className="pa-datos">
        <DatoAlumno icono={Award} etiqueta="Su nota" valor={g.nota != null ? String(g.nota) : "—"} nota={g.via ? VIA[g.via] : "de la materia"} />
        <DatoAlumno icono={GraduationCap} etiqueta="Estado" valor={ESTADO[g.estado]} nota={inscrito ? `desde el ${fecha(g.inscrita!)}` : "no está inscrito"} />
        <DatoAlumno icono={BookOpen} etiqueta="Versículo" valor={g.versiculo ? (g.versiculo.aprendido ? (g.versiculo.puntaje != null ? String(g.versiculo.puntaje) : "Listo") : "—") : "—"} nota={g.versiculo ? `${g.versiculo.ref}, ${g.versiculo.aprendido ? "aprendido" : "pendiente"}` : "no lleva"} />
      </dl>
      {g.certificado && (
        <Link href={`/academia/certificado/${g.certificado.codigo}`} onClick={(e) => alIr(e, `/academia/certificado/${g.certificado!.codigo}`)} className="pa-tarea" data-testid="gestion-certificado">
          <i aria-hidden="true"><Award /></i>
          <span><b>{g.certificado.revocado ? "Certificado revocado" : "Su certificado"}</b><small className="tracking-wider">{g.certificado.codigo}</small></span>
          <ChevronRight aria-hidden="true" />
        </Link>
      )}

      {/* la nota por partes */}
      <Seccion icono={Scale} titulo="La nota por partes" testid="gestion-componentes">
        {fija ? (
          <p className="text-sm text-muted-foreground">
            Aprobada {g.via ? VIA[g.via] : ""}: su nota es fija{g.via === "convalidada" ? " (la de la convalidación, que se cambia abajo)" : " (la del examen de suficiencia, que se cambia revisando sus respuestas escritas)"}.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Un ajuste reemplaza lo que calcula el sistema. La nota de la materia, su nivel y su especialidad se recalculan.</p>
        )}
        <ul className="pa-entre">
              {g.componentes.map((c) => (
                <FilaComponente
                  key={c.id}
                  c={c}
                  fija={fija}
                  alAjustar={() =>
                    abrir({
                      titulo: `Ajustar «${c.texto}» de ${nombre}`,
                      detalle: `El sistema calcula ${c.calculado}${c.ajuste ? ` y hoy vale ${c.ajuste.nota} por un ajuste` : ""}. La materia se aprueba con ${APRUEBA} en la nota y ${APRUEBA} en el examen final.`,
                      nota: { min: 0, max: 100, inicial: c.ajuste?.nota ?? c.calculado, etiqueta: "La nota que vale (0 a 100)" },
                      confirmar: (motivo, nota) => ajustarComponente(alumnoId, m.id, { componente: c.id, nota, motivo }),
                    })
                  }
                  alQuitar={() =>
                    abrir({
                      titulo: `Quitar el ajuste de «${c.texto}»`,
                      detalle: `Vuelve a valer lo que calcula el sistema: ${c.calculado}.`,
                      confirmar: (motivo) => ajustarComponente(alumnoId, m.id, { componente: c.id, nota: null, motivo }),
                    })
                  }
                />
              ))}
        </ul>
      </Seccion>

      {/* convalidación */}
      <Seccion icono={ShieldCheck} titulo="Convalidación" testid="gestion-convalidacion">
        <p className="text-sm text-muted-foreground">
          Para quien ya estudió esta materia en otro instituto: queda aprobada «por convalidación» con la nota que pongas y gana su insignia.
          {g.topeConvalidacion && ` En el Nivel ${m.nivel} lleva ${g.topeConvalidacion.usadas} por suficiencia o convalidación; el reglamento pide como máximo ${g.topeConvalidacion.tope}.`}
        </p>
        <div className="pa-botones empty:hidden">
          {(g.via === null || g.via === "convalidada") && (
            <button
              type="button"
              className="pa-boton"
              onClick={() =>
                abrir({
                  titulo: g.via === "convalidada" ? `Cambiar la nota de la convalidación de «${m.titulo}»` : `Aprobar «${m.titulo}» por convalidación`,
                  detalle: "La nota va de 70 a 100. Gana la insignia de la materia y se revisa su nivel.",
                  nota: { min: APRUEBA, max: 100, inicial: g.via === "convalidada" ? g.nota ?? APRUEBA : undefined, etiqueta: "Nota de la convalidación (70 a 100)" },
                  confirmar: (motivo, nota) => convalidarMateria(alumnoId, m.id, { nota, motivo }),
                })
              }
              data-testid="convalidar"
            >
              <ShieldCheck aria-hidden="true" /> {g.via === "convalidada" ? "Cambiar la nota" : "Aprobar por convalidación"}
            </button>
          )}
          {g.via === "convalidada" && (
            <button
              type="button"
              className="pa-boton"
              data-tono="atender"
              onClick={() =>
                abrir({
                  titulo: `Quitar la convalidación de «${m.titulo}»`,
                  detalle: g.certificado && !g.certificado.revocado ? "Su certificado queda revocado y la materia vuelve a contar lo que hizo cursándola." : "La materia vuelve a contar lo que hizo cursándola.",
                  peligro: true,
                  confirmar: (motivo) => convalidarMateria(alumnoId, m.id, { nota: null, motivo }),
                })
              }
              data-testid="quitar-convalidacion"
            >
              <RotateCcw aria-hidden="true" /> Quitar la convalidación
            </button>
          )}
        </div>
        {g.via === "cursada" && <p className="text-sm font-medium">Ya la aprobó cursándola.</p>}
        {g.via === "suficiencia" && <p className="text-sm font-medium">Ya la aprobó por suficiencia.</p>}
      </Seccion>

      {/* exámenes e intentos */}
      <Seccion icono={ClipboardCheck} titulo="Exámenes e intentos" testid="gestion-pruebas">
        <ul className="space-y-2">
          {g.pruebas.map((p) => (
            <TarjetaPrueba
              key={p.clave}
              p={p}
              alAccion={(accion, titulo, detalle, peligro) => abrir({ titulo, detalle, peligro, confirmar: (motivo) => accionPrueba(alumnoId, m.id, { clave: p.clave, accion, motivo }) })}
            />
          ))}
        </ul>
      </Seccion>

      {/* lecciones */}
      <Seccion icono={ListChecks} titulo={`Lecciones (${g.lecciones.filter((l) => l.completada).length} de ${g.lecciones.length})`} testid="gestion-lecciones">
        <ul className="pa-entre">
          {g.lecciones.map((l) => (
            <li key={l.id} className="flex items-center gap-3 py-2">
              <span className="pa-marca-lista" data-lista={l.completada ? "" : undefined} role="img" aria-label={l.completada ? "Completada" : "Sin completar"}>{l.completada ? <Check strokeWidth={3} aria-hidden="true" /> : l.n}</span>
              <span className="flex-1 min-w-0 text-[14px] leading-[18px] font-medium">{l.titulo}</span>
              <button
                type="button"
                className="pa-boton h-9! flex-none! px-3!"
                onClick={() =>
                  abrir({
                    titulo: l.completada ? `Volver a abrir la lección ${l.n}` : `Marcar como completada la lección ${l.n}`,
                    detalle: l.completada ? "Tendrá que leerla otra vez y responder su repaso." : "Cuenta como completada aunque no haya respondido su repaso (los repasos que no hizo no suman a su nota).",
                    confirmar: (motivo) => accionLeccion(alumnoId, m.id, { leccionId: l.id, accion: l.completada ? "abrir" : "completar", motivo }),
                  })
                }
                data-testid={`leccion-${l.n}`}
              >
                {l.completada ? "Abrirla" : "Completar"}
              </button>
            </li>
          ))}
        </ul>
      </Seccion>

      {/* inscripción */}
      <Seccion icono={UserCheck} titulo="Inscripción en la materia" testid="gestion-inscripcion">
        {!inscrito ? (
          <div className="pa-botones"><button
            type="button"
            className="pa-boton"
            onClick={() => abrir({ titulo: `Inscribir a ${nombre} en «${m.titulo}»`, detalle: "Podrá empezar sus lecciones (sin pedirle los requisitos).", confirmar: (motivo) => inscripcionEnMateria(alumnoId, m.id, { accion: "inscribir", motivo }) })}
            data-testid="inscribir-materia"
          >
            <UserPlus aria-hidden="true" /> Inscribirlo en esta materia
          </button></div>
        ) : g.estado === "aprobada" ? (
          <p className="text-sm text-muted-foreground">{g.via === "convalidada" ? "La aprobó por convalidación: para darlo de baja, quita primero la convalidación." : "Ya la aprobó: solo se da de baja de una materia en curso."}</p>
        ) : (
          <div className="pa-botones"><button
            type="button"
            className="pa-boton"
            data-tono="atender"
            onClick={() => abrir({ titulo: `Dar de baja a ${nombre} de «${m.titulo}»`, detalle: "Su avance en las lecciones queda guardado por si vuelve.", peligro: true, confirmar: (motivo) => inscripcionEnMateria(alumnoId, m.id, { accion: "baja", motivo }) })}
            data-testid="baja-materia"
          >
            <UserMinus aria-hidden="true" /> Darlo de baja de esta materia
          </button></div>
        )}
      </Seccion>
    </div>
  );
}

/** El panel lateral de una materia del alumno (se abre desde «Gestionar» en su avance o desde las herramientas). */
export function GestionMateriaPanel({ materiaId, ...resto }: { alumnoId: number; nombre: string; materiaId: string | null; alCerrar: () => void }) {
  return materiaId ? <VentanaGestion materiaId={materiaId} {...resto} /> : null;
}

function VentanaGestion({ alumnoId, nombre, materiaId, alCerrar }: { alumnoId: number; nombre: string; materiaId: string; alCerrar: () => void }) {
  // el botón atrás del teléfono cierra la ventana, sin salir del alumno
  const cerrarYa = useCerrarConAtras(alCerrar);
  const q = useGestionMateria(alumnoId, materiaId);
  const alIr = (e: MouseEvent<HTMLAnchorElement>, enlace: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    cerrarYa(() => {
      alCerrar();
      irDesdeCapa(enlace);
    });
  };
  const nivel = q.data?.materia.nivel ?? undefined;
  return (
    <Sheet open onOpenChange={(abierto) => { if (!abierto) cerrarYa(); }}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl [&>button.absolute]:hidden" data-testid="gestion-materia">
        <header className="pa pa-cabeza shrink-0 px-4 pb-3.5 pt-[calc(0.625rem+env(safe-area-inset-top))] sm:px-5" data-nivel={nivel}>
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <SheetDescription className="pa-cabeza-dato mt-0!">{q.data ? `${q.data.materia.grupo} · ${nombre}` : nombre}</SheetDescription>
              <SheetTitle className="pa-cabeza-nombre mt-0.5">{q.data?.materia.titulo ?? (q.isLoading ? "Cargando la materia…" : "No se pudo cargar la materia.")}</SheetTitle>
            </div>
            <button type="button" className="pa-mando" style={{ padding: "0 14px" }} onClick={() => cerrarYa()} data-testid="gestion-cerrar"><X className="h-4 w-4" aria-hidden="true" /> Cerrar</button>
          </div>
        </header>
        <div className="pa pa-zona flex-1 overflow-y-auto overscroll-contain bg-ac-fondo px-4 py-3.5 sm:px-5" data-nivel={nivel}>
          {q.isLoading && <p className="text-muted-foreground flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Cargando…</p>}
          {!q.isLoading && !q.data && <p className="text-ac-mal-t" role="alert">{q.error?.message ?? "Revisa tu conexión e inténtalo otra vez."}</p>}
          {q.data && <PanelMateria alumnoId={alumnoId} nombre={nombre} g={q.data} alIr={alIr} />}
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ---------------------------------------------------------------- las herramientas del alumno

function HistorialAlumno({ alumnoId }: { alumnoId: number }) {
  const [abierto, setAbierto] = useState(false);
  const q = useHistorialAlumno(alumnoId, abierto);
  return (
    <div>
      <div className="pa-botones">
        <button type="button" className="pa-boton" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} data-testid="historial-alumno-abrir">
          <History aria-hidden="true" /> {abierto ? "Ocultar el historial" : "Ver el historial de su expediente"}
        </button>
      </div>
      {abierto && (
        <div className="mt-2" data-testid="historial-alumno">
          {q.isLoading && <p className="text-sm text-muted-foreground">Cargando…</p>}
          {!q.isLoading && !q.data && <p className="text-sm text-ac-mal-t" role="alert">{q.error?.message ?? "No se pudo cargar."}</p>}
          {q.data && q.data.historial.length === 0 && <p className="text-sm text-muted-foreground">Todavía no hay cambios en su expediente.</p>}
          <ol className="space-y-2">
            {q.data?.historial.map((h) => (
              <li key={h.id} className="pa-hueco text-sm">
                <p>{h.texto}{h.propio && <> <MarcaLoSuyo /></>}</p>
                {h.motivo && <p className="text-xs text-muted-foreground mt-0.5">Motivo: «{h.motivo}»</p>}
                <p className="text-xs text-muted-foreground mt-0.5">{h.por} · {new Date(h.fecha).toLocaleString("es", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function Mensaje({ alumnoId, nombre }: { alumnoId: number; nombre: string }) {
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const enviar = async () => {
    setOcupado(true);
    setAviso(null);
    try {
      const r = await escribirAlumno(alumnoId, texto);
      setAviso({ ok: true, texto: r.mensaje });
      setTexto("");
    } catch (e: any) {
      setAviso({ ok: false, texto: e?.message ?? "No se pudo enviar." });
    } finally {
      setOcupado(false);
    }
  };
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold block">
        Escribirle a {nombre} (le llega en la campana)
        <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} maxLength={1000} className="mt-1 rounded-xl text-[16px] font-normal" data-testid="mensaje-texto" />
      </label>
      <div className="flex items-center gap-3">
        <button type="button" className="pa-boton" onClick={enviar} disabled={ocupado || texto.trim().length < 8} data-testid="mensaje-enviar">
          <MessageSquare aria-hidden="true" /> {ocupado ? "Enviando…" : "Enviar el mensaje"}
        </button>
        <span className="text-xs text-muted-foreground">{texto.length}/1000</span>
      </div>
      {aviso && <p className={`text-sm ${aviso.ok ? "text-ac-bien-t" : "text-ac-mal-t"}`} role="status">{aviso.texto}</p>}
    </div>
  );
}

/** Las herramientas de la Administración sobre el alumno: estatus, tiempo extra, gestionar otra materia, mensaje e historial. */
export function HerramientasAlumno({ d, alGestionar }: { d: AlumnoDetalle; alGestionar: (materiaId: string) => void }) {
  const { abrir, caja } = useAcciones();
  const [otra, setOtra] = useState("");
  const g = d.gestion;
  if (!g) return null;
  const id = d.fila.userId;
  const nombre = d.fila.nombre;
  const grupos = [...new Set(g.inscribibles.map((x) => x.grupo))];
  return (
    <section className="glass-card p-3.5 sm:p-5 space-y-4" data-testid="herramientas-alumno">
      <div>
        <TituloParte icono={Settings2}>Herramientas de la Administración</TituloParte>
        <p className="-mt-1 text-[13px] leading-[18px] text-muted-foreground">Cada cambio pide un motivo, queda en el historial y le llega a {nombre} en la campana. Para su nota, sus exámenes y sus lecciones, toca «Gestionar» en cada materia.</p>
      </div>
      {caja}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="pa-hueco">
          <p className="text-xs text-muted-foreground">Estatus</p>
          <p className="font-semibold">{g.retirado ? "Retirado" : "Activo"}</p>
          <div className="pa-botones mt-2"><button
            type="button"
            className="pa-boton"
            data-tono={g.retirado ? undefined : "atender"}
            onClick={() =>
              abrir(
                g.retirado
                  ? { titulo: `Reactivar a ${nombre}`, detalle: "Vuelve a estar activo en la academia.", confirmar: (motivo) => cambiarEstatusAlumno(id, { estatus: "activo", motivo }) }
                  : { titulo: `Registrar a ${nombre} como retirado`, detalle: "Su avance, sus notas y sus documentos quedan guardados; se puede reactivar cuando quiera.", peligro: true, confirmar: (motivo) => cambiarEstatusAlumno(id, { estatus: "retirado", motivo }) },
              )
            }
            data-testid="estatus-alumno"
          >
            {g.retirado ? <><UserCheck aria-hidden="true" /> Reactivar</> : <><UserMinus aria-hidden="true" /> Registrar como retirado</>}
          </button></div>
        </div>
        <div className="pa-hueco">
          <p className="text-xs text-muted-foreground">Tiempo en los exámenes</p>
          <p className="font-semibold">{g.tiempoExtra ? "Con tiempo extra (×1,5)" : "Normal"}</p>
          <div className="pa-botones mt-2"><button
            type="button"
            className="pa-boton"
            onClick={() =>
              abrir(
                g.tiempoExtra
                  ? { titulo: `Quitarle el tiempo extra a ${nombre}`, detalle: "Sus exámenes vuelven a los relojes de siempre.", confirmar: (motivo) => cambiarTiempoExtra(id, { activo: false, motivo }) }
                  : { titulo: `Darle tiempo extra a ${nombre}`, detalle: "En todos sus exámenes (finales, mini pruebas, integrales y suficiencia), cada reloj dura 1,5 veces más. Las preguntas son las mismas.", confirmar: (motivo) => cambiarTiempoExtra(id, { activo: true, motivo }) },
              )
            }
            data-testid="tiempo-extra"
          >
            <Timer aria-hidden="true" /> {g.tiempoExtra ? "Quitar el tiempo extra" : "Dar tiempo extra"}
          </button></div>
        </div>
      </div>
      {(g.cierres?.length ?? 0) > 0 && (
        <Seccion icono={Award} titulo="Integral y trabajo final" testid="gestion-cierres" dentro>
          <p className="text-sm text-muted-foreground">Los exámenes integrales de sus niveles y los trabajos finales de sus especialidades que ya empezó.</p>
          <ul className="space-y-2">
            {g.cierres!.map((p) => (
              <TarjetaPrueba
                key={p.clave}
                p={p}
                alAccion={(accion, titulo, detalle, peligro) => abrir({ titulo, detalle, peligro, confirmar: (motivo) => accionCierre(id, { clave: p.clave, accion, motivo }) })}
              />
            ))}
          </ul>
        </Seccion>
      )}
      {g.inscribibles.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-semibold block" htmlFor="gestion-otra-materia">Otra materia (para inscribirlo o convalidarla)</label>
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <span className="pa-elegir"><select
              id="gestion-otra-materia"
              value={otra}
              onChange={(e) => setOtra(e.target.value)}
              data-testid="otra-materia"
            >
              <option value="">Elige una materia…</option>
              {grupos.map((gr) => (
                <optgroup key={gr} label={gr}>
                  {g.inscribibles.filter((x) => x.grupo === gr).map((x) => <option key={x.id} value={x.id}>{x.titulo}</option>)}
                </optgroup>
              ))}
            </select><ChevronRight className="rotate-90" aria-hidden="true" /></span>
            <button type="button" className="pa-boton h-11!" disabled={!otra} onClick={() => alGestionar(otra)} data-testid="otra-materia-abrir">
              <Settings2 aria-hidden="true" /> Gestionar esa materia
            </button>
          </div>
        </div>
      )}
      <Mensaje alumnoId={id} nombre={nombre} />
      <HistorialAlumno alumnoId={id} />
    </section>
  );
}
