// El inicio del panel de la academia (docs/academia-panel.md): primero «Lo que te toca» (lo que espera tu aprobación o tu
// revisión, cada cosa con un toque que lleva a resolverla; la declaración de fe se aprueba ahí mismo), después las cifras
// que se pueden tocar, quiénes necesitan ayuda, las últimas 12 semanas, la actividad reciente y, plegados, los datos por
// estatus, país e iglesia. Pensado primero para el teléfono.
import { useState } from "react";
import { Link } from "wouter";
import { AlertTriangle, BookCheck, CheckCircle2, ChevronRight, CircleAlert, ClipboardCheck, FileWarning, Flame, HeartHandshake, Inbox, MessageSquareWarning, PenLine, ScrollText, Target, Users, type LucideIcon } from "lucide-react";
import { NOMBRE_ESTATUS, type EstatusAlumno } from "@shared/academia-base";
import type { DireccionResumen } from "@shared/academia-direccion";
import { plantillaParaAlertas } from "@shared/academia-mensajes";
import { useContenido } from "@/components/academia/api";
import { enHoras } from "@shared/academia-tabla";
import { Barras, ListaActividad, numero } from "@/components/academia/seguimiento";
import { SemanasEnChico } from "@/components/academia/perfil-graficos";
import { FotoAlumno } from "@/components/academia/direccion/graficos-alumno";
import { tareaFinales } from "@/components/academia/direccion/practicas-finales";
import { AprobarDeclaracion } from "@/components/academia/panel-aprobar";
import type { VerMaterias } from "@/components/academia/panel-materias";

/** Cómo se nombra cada tipo de actividad que espera (`defensa`: el proyecto con la defensa ya programada). */
export const PENDIENTE_ACTIVIDAD: Record<string, { uno: string; varios: string }> = {
  evangelismo: { uno: "conversación de evangelismo por confirmar", varios: "conversaciones de evangelismo por confirmar" },
  servicio: { uno: "servicio por confirmar", varios: "servicios por confirmar" },
  practica: { uno: "registro de horas de práctica por confirmar", varios: "registros de horas de práctica por confirmar" },
  ensenanza: { uno: "enseñanza grabada por confirmar", varios: "enseñanzas grabadas por confirmar" },
  consolidacion: { uno: "consolidación de un nuevo creyente por confirmar", varios: "consolidaciones por confirmar" },
  sermon: { uno: "sermón por evaluar", varios: "sermones por evaluar" },
  proyecto: { uno: "proyecto final: programar su defensa", varios: "proyectos finales: programar su defensa" },
  defensa: { uno: "defensa del proyecto por evaluar", varios: "defensas del proyecto por evaluar" },
};

export type IrA = (
  destino: string,
  opciones?: { alumnos?: Record<string, unknown>; materias?: VerMaterias; ancla?: string; mensaje?: { para: number; plantilla?: string } },
) => void;
type Tarea = { clave: string; icono: typeof Inbox; titulo: string; detalle: string; accion: () => void };

/** Lo que espera a la Administración: cada cosa es un botón grande que lleva a resolverla. */
export function LoQueTeToca({ d, irA }: { d: DireccionResumen; irA: IrA }) {
  const contenido = useContenido(d.puede.contenido);
  const [declaracion, setDeclaracion] = useState(false);
  if (!d.puede.revisar && !d.puede.contenido) return null;
  const p = d.pendientes;
  const c = contenido.data;
  const tareas: Tarea[] = [];
  if (c && !c.declaracion.aprobacion?.vigente) {
    tareas.push({
      clave: "declaracion",
      icono: ScrollText,
      titulo: c.declaracion.aprobacion ? "Aprobar otra vez la declaración de fe" : "Aprobar la declaración de fe",
      detalle: c.declaracion.aprobacion ? "Su texto cambió después de tu aprobación. Tócala para revisarla y aprobarla aquí mismo." : "Los alumnos la ven como borrador. Tócala para revisarla y aprobarla aquí mismo.",
      accion: () => setDeclaracion(true),
    });
  }
  if (c && c.total - c.aprobadas > 0) {
    const faltan = c.total - c.aprobadas;
    tareas.push({ clave: "materias", icono: BookCheck, titulo: `Aprobar ${numero(faltan)} ${faltan === 1 ? "materia" : "materias"}`, detalle: `Revisión doctrinal: ${numero(c.aprobadas)} de ${numero(c.total)} aprobadas. Puedes aprobar una por una o varias a la vez.`, accion: () => irA("materias", { materias: "aprobar" }) });
  }
  if (d.puede.revisar) {
    if (p.finales) tareas.push({ clave: "finales", icono: Target, ...tareaFinales(p.finales), accion: () => irA("pendientes", { ancla: "pendientes-finales" }) });
    if (p.escritas > 0) tareas.push({ clave: "escritas", icono: PenLine, titulo: `Revisar ${numero(p.escritas)} ${p.escritas === 1 ? "respuesta escrita" : "respuestas escritas"}`, detalle: "El corrector las marcó para que las mires.", accion: () => irA("pendientes", { ancla: "pendientes-escritas" }) });
    if (p.apelaciones > 0) tareas.push({ clave: "apelaciones", icono: MessageSquareWarning, titulo: `Responder ${numero(p.apelaciones)} ${p.apelaciones === 1 ? "pedido de revisión" : "pedidos de revisión"}`, detalle: "Alumnos que pidieron revisar un examen.", accion: () => irA("pendientes", { ancla: "pendientes-apelaciones" }) });
    if ((p.acompanar ?? 0) > 0) {
      const n = p.acompanar ?? 0;
      tareas.push({ clave: "acompanar", icono: Users, titulo: `${numero(n)} ${n === 1 ? "alumno del Nivel 5 espera" : "alumnos del Nivel 5 esperan"} a quién acompañar`, detalle: "Elígelos como mentores de quienes empiezan el Nivel 1.", accion: () => irA("pendientes", { ancla: "acompanar-pendientes" }) });
    }
    for (const x of p.porTipo ?? []) {
      const n = PENDIENTE_ACTIVIDAD[x.tipo];
      tareas.push({ clave: `act-${x.tipo}`, icono: ClipboardCheck, titulo: `${numero(x.n)} ${n ? (x.n === 1 ? n.uno : n.varios) : "actividades por confirmar"}`, detalle: "Lo que piden los niveles además de sus materias.", accion: () => irA("pendientes", { ancla: "actividades-por-confirmar" }) });
    }
  }
  if (c && c.abiertas > 0) tareas.push({ clave: "observaciones", icono: FileWarning, titulo: `${numero(c.abiertas)} ${c.abiertas === 1 ? "observación abierta" : "observaciones abiertas"} en el contenido`, detalle: "No dejan aprobar su materia hasta resolverlas.", accion: () => irA("materias", { materias: "observaciones" }) });
  const cargando = d.puede.contenido && contenido.isLoading;
  // (si no llegó, no se puede decir que está todo al día)
  const sinSaber = d.puede.contenido && !cargando && !c;
  return (
    <section className="space-y-2" data-testid="lo-que-te-toca" data-tareas={tareas.length}>
      <h2 className="font-display text-xl font-bold flex items-center gap-2">
        {tareas.length || sinSaber ? <Inbox className="w-5 h-5 text-ac-pri-texto" aria-hidden="true" /> : <CheckCircle2 className="w-5 h-5 text-ac-bien-b" aria-hidden="true" />}
        {tareas.length || sinSaber ? "Lo que te toca" : cargando ? "Revisando lo pendiente…" : "Todo al día"}
      </h2>
      {sinSaber && <p className="text-sm text-ac-mal-t" role="alert">{contenido.error?.message ?? "No se pudo cargar."}</p>}
      {!tareas.length && !cargando && !sinSaber && <p className="text-sm text-muted-foreground">No hay nada esperando tu aprobación ni tu revisión.</p>}
      <ul className="space-y-2">
        {tareas.map((t) => {
          const Icono = t.icono;
          return (
            <li key={t.clave}>
              <button type="button" onClick={t.accion} className="pa-tarea" data-testid={`tarea-${t.clave}`}>
                <i aria-hidden="true"><Icono /></i>
                <span><b>{t.titulo}</b><small>{t.detalle}</small></span>
                <ChevronRight aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      {c && <AprobarDeclaracion abierto={declaracion} alCerrar={() => setDeclaracion(false)} cambio={!!c.declaracion.aprobacion} />}
    </section>
  );
}

/** Una cifra que se toca: su icono con color, el número, qué cuenta y una nota. */
function Cuadro({ icono: Icono, s, etiqueta, valor, nota, alPulsar, ayuda, testId }: { icono: LucideIcon; s?: string; etiqueta: string; valor: number; nota: string; alPulsar: () => void; ayuda: string; testId: string }) {
  return (
    <button type="button" onClick={alPulsar} className="pa-cuadro" data-s={s} title={ayuda} aria-label={`${etiqueta}: ${numero(valor)}. ${ayuda}`} data-testid={testId}>
      <i aria-hidden="true"><Icono /></i>
      <span><b>{numero(valor)}</b><em className="not-italic">{etiqueta}</em></span>
      <small>{nota}</small>
    </button>
  );
}

/** Las cuatro cifras: se tocan para ver su lista. */
export function Cifras({ d, irA }: { d: DireccionResumen; irA: IrA }) {
  const t = d.totales;
  return (
    <div className="pa-cuadros" data-testid="direccion-indicadores">
      <Cuadro icono={Users} etiqueta="Alumnos" valor={t.inscritos} nota={t.nuevosSemana === 1 ? "1 nuevo esta semana" : `${numero(t.nuevosSemana)} nuevos esta semana`} alPulsar={() => irA("alumnos", { alumnos: {} })} ayuda="Ver la tabla de los alumnos" testId="indicador-inscritos" />
      <Cuadro icono={Flame} s="al-dia" etiqueta="Activos" valor={d.estatus.activo} nota={d.estatus.pausa ? `${numero(d.estatus.pausa)} en pausa · ${numero(d.estatus.aspirante)} sin empezar` : `${numero(d.estatus.aspirante)} sin empezar`} alPulsar={() => irA("alumnos", { alumnos: { estatus: "activo" } })} ayuda="Ver solo a los alumnos activos" testId="indicador-activos" />
      <Cuadro icono={HeartHandshake} s="atender" etiqueta="Necesitan ayuda" valor={d.ayudaTotal ?? d.ayuda.length} nota={d.ayuda.length ? "con alertas para mirar" : "nadie, por ahora"} alPulsar={() => irA("alumnos", { alumnos: { conAlertas: true } })} ayuda="Ver a los alumnos con alertas" testId="indicador-ayuda" />
      <Cuadro icono={BookCheck} s="graduado" etiqueta="Aprobadas" valor={t.aprobadas} nota={t.promedio != null ? `materias · promedio ${t.promedio}` : "materias aprobadas"} alPulsar={() => irA("materias", { materias: "alumnos" })} ayuda={`Materias aprobadas; ${numero(t.lecciones)} lecciones completadas. Ver las materias con sus alumnos`} testId="indicador-aprobadas" />
    </div>
  );
}

/** Quiénes necesitan ayuda: los primeros cinco, con sus alertas, y el enlace a todos. */
export function NecesitanAyuda({ d, irA, enlaceAlumno }: { d: DireccionResumen; irA: IrA; enlaceAlumno: (id: number) => string }) {
  if (!d.ayuda.length) return null;
  return (
    <section className="space-y-2" data-testid="direccion-ayuda">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold">Necesitan ayuda ({numero(d.ayudaTotal ?? d.ayuda.length)})</h2>
        {d.ayuda.length > 5 && <button type="button" className="text-sm font-medium underline" onClick={() => irA("alumnos", { alumnos: { conAlertas: true } })}>Ver todos</button>}
      </div>
      <ul className="space-y-2">
        {d.ayuda.slice(0, 5).map((a) => (
          <li key={a.userId} className="pa pa-fila" data-s={a.alertas.some((x) => x.gravedad === "alta") ? "atender" : "mirar"}>
            <Link href={enlaceAlumno(a.userId)} className="pa-toque" aria-label={`Ver el perfil de ${a.nombre}`} />
            <div className="pa-pide">
              <span className="pa-foto"><FotoAlumno nombre={a.nombre} foto={null} className="h-10 w-10 text-sm" /></span>
              <span>
                <span className="pa-nombre">{a.nombre}</span>
                {a.alertas.map((x) => (
                  <span key={x.clave} className="pa-pide-porque" data-s={x.gravedad === "alta" ? "atender" : "mirar"}>
                    {x.gravedad === "alta" ? <AlertTriangle aria-hidden="true" /> : <CircleAlert aria-hidden="true" />}
                    <span><span className="sr-only">{x.gravedad === "alta" ? "Atender pronto: " : "Para mirar: "}</span>{x.titulo}</span>
                  </span>
                ))}
              </span>
              {/* (13-dic) escribirle desde aquí, con el mensaje típico que va con su alerta (Mensajes, con el alumno ya elegido) */}
              {d.puede.mensajes && (
                <button
                  type="button"
                  className="pa-escribir"
                  onClick={() => irA("mensajes", { mensaje: { para: a.userId, plantilla: plantillaParaAlertas(a.alertas.map((x) => x.clave)) } })}
                  aria-label={`Escribirle a ${a.nombre}`}
                  data-testid="ayuda-escribirle"
                >
                  Escribirle
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Las últimas 12 semanas: cuatro gráficos pequeños. */
export function Tendencias({ d }: { d: DireccionResumen }) {
  return (
    <section className="space-y-2" data-testid="direccion-tendencias">
      <h2 className="font-display text-xl font-bold">Las últimas 12 semanas</h2>
      <div className="pa-semanas">
        <SemanasEnChico titulo="Lecciones" semanas={d.tendencias} valor={(s) => s.lecciones} unidad={numero} />
        <SemanasEnChico titulo="Tiempo de estudio" semanas={d.tendencias} valor={(s) => s.minutos} unidad={(n) => (n >= 600 ? `${numero(Math.round(n / 60))} h` : enHoras(n))} />
        <SemanasEnChico titulo="Inscripciones" semanas={d.tendencias} valor={(s) => s.inscripciones} unidad={numero} />
        <SemanasEnChico titulo="Materias aprobadas" semanas={d.tendencias} valor={(s) => s.aprobadas} unidad={numero} />
      </div>
    </section>
  );
}

const ORDEN_ESTATUS: EstatusAlumno[] = ["aspirante", "activo", "pausa", "egresado", "graduado", "retirado"];
/** Los primeros 7 y el resto como «Otros». */
function conOtros(filas: { nombre: string; n: number }[], tope = 7) {
  if (filas.length <= tope + 1) return filas;
  return [...filas.slice(0, tope), { nombre: "Otros", n: filas.slice(tope).reduce((a, f) => a + f.n, 0) }];
}

/** La actividad reciente y, plegados, los alumnos por estatus, país e iglesia. */
export function ActividadYDatos({ d, irA, enlaceAlumno }: { d: DireccionResumen; irA: IrA; enlaceAlumno: (id: number) => string }) {
  const estatusPorNombre = (nombre: string) => ORDEN_ESTATUS.find((k) => NOMBRE_ESTATUS[k] === nombre);
  return (
    <>
      <section className="glass-card p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-semibold">Actividad reciente</h2>
          <button type="button" className="text-sm font-medium underline" onClick={() => irA("historial")}>Ver el historial</button>
        </div>
        <ListaActividad items={d.actividad.slice(0, 6)} enlaceAlumno={enlaceAlumno} />
      </section>
      <details className="glass-card p-4 sm:p-5 group" data-testid="mas-datos">
        <summary className="font-semibold cursor-pointer list-none flex items-center justify-between gap-2">
          Más datos: los alumnos por estatus, país e iglesia
          <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90" aria-hidden="true" />
        </summary>
        <div className="grid gap-4 lg:grid-cols-3 mt-4">
          <Barras titulo="Por estatus" filas={ORDEN_ESTATUS.map((k) => ({ nombre: NOMBRE_ESTATUS[k], n: d.estatus[k] }))} testId="barras-estatus" alElegir={(n) => irA("alumnos", { alumnos: { estatus: estatusPorNombre(n) ?? "" } })} />
          <Barras titulo="Por país" filas={conOtros(d.paises)} vacio="Todavía no hay alumnos." alElegir={(n) => irA("alumnos", { alumnos: { pais: n } })} testId="barras-paises" />
          <Barras titulo="Por iglesia" filas={conOtros(d.iglesias)} vacio="Todavía no hay alumnos." alElegir={(n) => irA("alumnos", { alumnos: { iglesia: n } })} testId="barras-iglesias" />
        </div>
      </details>
    </>
  );
}
