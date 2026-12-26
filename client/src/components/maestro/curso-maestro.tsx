// Un curso del maestro: su gente, sus clases, los materiales y los anuncios.
import { useMemo, useState } from "react";
import { CalendarPlus, Check, ClipboardCheck, ClipboardList, Clock3, DoorOpen, ExternalLink, FileSpreadsheet, FolderOpen, Loader2, Megaphone, Pencil, Pin, Plus, School, Trash2, Undo2, Users, Video } from "lucide-react";
import { Link } from "wouter";
import { Cargando, Vacio } from "@/components/admin/campos";
import { guardarArchivo, pedir } from "@/components/admin/miembros/api-miembros";
import { useConfirmar } from "@/components/confirmar";
import { entrada, type CursoPanel, type Inscrito } from "@/components/cursos/api-cursos";
import { Inscritos } from "@/components/cursos/inscritos";
import { VentanaCurso } from "@/components/cursos/ventana-curso";
import { AttendanceDialog } from "@/components/planillas/AttendanceDialog";
import { averageAttendance, buildAttendanceIndex, needsFollowUp, rosterFor, studentAttendance } from "@/components/planillas/model";
import { useCoursePlanillas } from "@/hooks/use-planillas";
import { useToast } from "@/hooks/use-toast";
import { useCourseAnnouncements, useCourseMaterials, useCourseSchedule, useCourseSessions } from "@/hooks/use-users";
import { SIN_NADIE, type CuentasCurso } from "@shared/cursos-panel";
import { withAccents } from "@shared/labels";
import { MINUTOS_CLASE, titulosSeguidos } from "@shared/maestro-panel";
import { haceTanto } from "@shared/miembros";
import { DAYS_OF_WEEK, MATERIAL_TYPES, type CourseAnnouncement, type CourseMaterial, type CourseScheduleEntry, type CourseSession } from "@shared/schema";
import { horaDeReloj, soloHora, useDelCurso } from "./api-maestro";
import { VentanaAlumno, VentanaAnuncio, VentanaClase, VentanaHorario, VentanaMaterial } from "./ventanas";

export const PARTES_CURSO = [["alumnos", "Alumnos", Users], ["clases", "Clases", CalendarPlus], ["materiales", "Materiales", FolderOpen], ["anuncios", "Anuncios", Megaphone]] as const;
export type ParteCurso = (typeof PARTES_CURSO)[number][0];
type Preguntar = ReturnType<typeof useConfirmar>["pedir"];

export const DiaDeClase = ({ fecha }: { fecha: string | Date }) => { const d = new Date(fecha); return <span className="ig-dia" aria-hidden="true">{d.toLocaleDateString("es", { month: "short" }).replace(".", "")}<b>{d.getDate()}</b></span>; };

function Clases({ curso, vinieron, alumnos, preguntar }: { curso: CursoPanel; vinieron: Map<number, number>; alumnos: number; preguntar: Preguntar }) {
  const { data, isLoading } = useCourseSessions(curso.id);
  const { data: horario } = useCourseSchedule(curso.id);
  const { cambiarClase, borrarClase, borrarHorario } = useDelCurso(curso.id);
  const { toast } = useToast();
  const [abierta, setAbierta] = useState<number | null>(null);
  const [ventana, setVentana] = useState<{ que: "clase"; clase?: CourseSession } | { que: "horario" } | null>(null);
  const [lista, setLista] = useState<CourseSession | null>(null);
  const [todas, setTodas] = useState(false);
  if (isLoading) return <Cargando que="las clases" />;
  const clases = [...((data ?? []) as CourseSession[])].sort((a, b) => +new Date(a.sessionDate) - +new Date(b.sessionDate));
  const paso = (c: CourseSession) => c.isCompleted || +new Date(c.sessionDate) + (c.duration ?? MINUTOS_CLASE) * 60_000 < Date.now();
  const vienen = clases.filter((c) => !paso(c));
  const pasadas = clases.filter(paso).reverse();
  const falla = (e: Error) => toast({ title: "No se pudo", description: e.message, variant: "destructive" });
  const Una = (c: CourseSession) => (
    <li key={c.id} className="pa-fila" data-abierta={abierta === c.id || undefined} data-testid={`clase-${c.id}`}>
      <div className="ps-cabeza">
        <button type="button" className="pa-toque" aria-expanded={abierta === c.id} aria-label={c.title} onClick={() => setAbierta(abierta === c.id ? null : c.id)} />
        <div className="ps-renglon">
          <DiaDeClase fecha={c.sessionDate} />
          <span className="pa-quien">
            <span className="pa-nombre">{c.title}</span>
            <span className="pa-pie">{new Date(c.sessionDate).toLocaleDateString("es", { weekday: "long" })}, {soloHora(c.sessionDate)}{c.duration ? ` · ${c.duration} min` : ""}</span>
          </span>
          {paso(c) && (vinieron.has(c.id) ? <span className="pa-chip" data-s="al-dia">{`Vinieron ${vinieron.get(c.id)} de ${alumnos}`}</span> : alumnos > 0 ? <span className="pa-chip" data-s="mirar">Sin lista</span> : null)}
        </div>
      </div>
      {abierta === c.id && (
        <div className="ps-abre space-y-3">
          {c.description && <p className="pm-texto">{c.description}</p>}
          <div className="ps-acciones" data-seis="">
            <button type="button" className="ps-accion" data-tono={vinieron.has(c.id) ? undefined : "principal"} onClick={() => setLista(c)} data-testid="clase-lista"><ClipboardCheck aria-hidden="true" />{vinieron.has(c.id) ? "Ver la lista" : "Pasar lista"}</button>
            {c.meetingUrl && <a className="ps-accion" href={c.meetingUrl} target="_blank" rel="noreferrer" data-testid="clase-entrar"><Video aria-hidden="true" />Entrar ya</a>}
            <button type="button" className="ps-accion" onClick={() => setVentana({ que: "clase", clase: c })} data-testid="clase-cambiar"><Pencil aria-hidden="true" />Cambiar</button>
            <button type="button" className="ps-accion" disabled={cambiarClase.isPending} data-testid="clase-dada" onClick={() => cambiarClase.mutate({ id: c.id, datos: { isCompleted: !c.isCompleted } }, { onSuccess: () => toast({ title: c.isCompleted ? "Vuelve a estar pendiente" : "Clase dada" }), onError: falla })}>{c.isCompleted ? <><Undo2 aria-hidden="true" />Falta darla</> : <><Check aria-hidden="true" />Ya la di</>}</button>
            <button type="button" className="ps-accion" data-tono="borrar" data-testid="clase-borrar" onClick={() => preguntar({ titulo: `¿Borrar «${c.title}»?`, detalle: vinieron.has(c.id) ? "También se borra la lista de asistencia de ese día." : "No se puede deshacer.", boton: "Borrar la clase", accion: () => borrarClase.mutate(c.id, { onSuccess: () => toast({ title: "Clase borrada" }), onError: falla }) })}><Trash2 aria-hidden="true" />Borrar</button>
          </div>
        </div>
      )}
    </li>
  );
  const ultima = clases[clases.length - 1];
  return (
    <div className="space-y-3">
      <button type="button" className="ps-boton h-12! w-full" onClick={() => setVentana({ que: "clase" })} data-testid="programar-clases"><CalendarPlus aria-hidden="true" />Programar clases</button>
      {clases.length === 0 && <Vacio icono={CalendarPlus} testId="clases-vacio">Todavía no hay clases. Puedes programar varias semanas de una vez.</Vacio>}
      {vienen.length > 0 && <><h3 className="ig-h2">Las que vienen</h3><ul className="pa-lista">{vienen.map(Una)}</ul></>}
      {pasadas.length > 0 && <><h3 className="ig-h2">Las que ya pasaron</h3><ul className="pa-lista">{(todas ? pasadas : pasadas.slice(0, 5)).map(Una)}</ul></>}
      {pasadas.length > 5 && !todas && <button type="button" className="ps-suave h-12! w-full" onClick={() => setTodas(true)}>{`Ver las ${pasadas.length}`}</button>}
      <section className="ps-tarjeta space-y-2">
        <h3 className="ig-h2">Horario de cada semana</h3>
        {(horario as CourseScheduleEntry[] | undefined)?.length ? (
          <ul className="pm-horas">
            {[...(horario as CourseScheduleEntry[])].sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime)).map((h) => (
              <li key={h.id} data-testid={`horario-${h.id}`}>
                <Clock3 className="h-5 w-5 shrink-0 opacity-60" aria-hidden="true" />
                <span><b>{withAccents(DAYS_OF_WEEK[h.dayOfWeek as keyof typeof DAYS_OF_WEEK])}</b> {horaDeReloj(h.startTime)} – {horaDeReloj(h.endTime)}{h.description ? ` · ${h.description}` : ""}</span>
                <button type="button" className="ps-redondo" aria-label="Quitar este horario" onClick={() => preguntar({ titulo: "¿Quitar este horario?", detalle: "Los alumnos dejan de verlo. Las clases programadas no se tocan.", boton: "Quitar el horario", accion: () => borrarHorario.mutate(h.id, { onError: falla }) })}><Trash2 aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted-foreground">Dile a tus alumnos qué día y a qué hora es siempre la clase.</p>}
        <button type="button" className="ps-suave w-full" onClick={() => setVentana({ que: "horario" })} data-testid="agregar-horario"><Plus aria-hidden="true" />Agregar un día</button>
      </section>
      {ventana?.que === "clase" && <VentanaClase curso={curso.id} clase={ventana.clase} sugerido={ultima ? titulosSeguidos(ultima.title, 2)[1] : "Clase 1"} alCerrar={() => setVentana(null)} />}
      {ventana?.que === "horario" && <VentanaHorario curso={curso.id} alCerrar={() => setVentana(null)} />}
      <AttendanceDialog courseId={curso.id} session={lista} open={!!lista} onOpenChange={(si) => { if (!si) setLista(null); }} />
    </div>
  );
}

function Materiales({ curso, preguntar }: { curso: number; preguntar: Preguntar }) {
  const { data, isLoading } = useCourseMaterials(curso);
  const { borrarMaterial } = useDelCurso(curso);
  const { toast } = useToast();
  const [nuevo, setNuevo] = useState(false);
  if (isLoading) return <Cargando que="los materiales" />;
  const lista = (data ?? []) as CourseMaterial[];
  return (
    <div className="space-y-3">
      <button type="button" className="ps-boton h-12! w-full" onClick={() => setNuevo(true)} data-testid="agregar-material"><Plus aria-hidden="true" />Agregar un material</button>
      {lista.length === 0 && <Vacio icono={FolderOpen} testId="materiales-vacio">Todavía no hay materiales en este curso.</Vacio>}
      <ul className="pa-lista">
        {lista.map((m) => (
          <li key={m.id} className="pa-fila" data-testid={`material-${m.id}`}>
            <div className="ps-cabeza"><div className="ps-renglon">
              <span className="pm-icono" data-tono="suave" aria-hidden="true"><FolderOpen /></span>
              <span className="pa-quien"><span className="pa-nombre">{m.title}</span><span className="pa-pie">{withAccents(MATERIAL_TYPES[m.materialType as keyof typeof MATERIAL_TYPES] ?? m.materialType)}{m.description ? ` · ${m.description}` : ""}</span></span>
              {m.fileUrl && <a className="ps-redondo" href={m.fileUrl} target="_blank" rel="noreferrer" aria-label={`Abrir ${m.title}`}><ExternalLink aria-hidden="true" /></a>}
              <button type="button" className="ps-redondo" aria-label={`Borrar ${m.title}`} onClick={() => preguntar({ titulo: `¿Borrar «${m.title}»?`, detalle: "Los alumnos dejan de verlo. No se puede deshacer.", boton: "Borrar el material", accion: () => borrarMaterial.mutate(m.id, { onSuccess: () => toast({ title: "Material borrado" }) }) })}><Trash2 aria-hidden="true" /></button>
            </div></div>
          </li>
        ))}
      </ul>
      {nuevo && <VentanaMaterial curso={curso} orden={lista.length} alCerrar={() => setNuevo(false)} />}
    </div>
  );
}

function Anuncios({ curso, preguntar }: { curso: number; preguntar: Preguntar }) {
  const { data, isLoading } = useCourseAnnouncements(curso);
  const { cambiarAnuncio, borrarAnuncio } = useDelCurso(curso);
  const { toast } = useToast();
  const [nuevo, setNuevo] = useState(false);
  if (isLoading) return <Cargando que="los anuncios" />;
  const lista = [...((data ?? []) as CourseAnnouncement[])].sort((a, b) => Number(!!b.isPinned) - Number(!!a.isPinned) || +new Date(b.createdAt ?? 0) - +new Date(a.createdAt ?? 0));
  return (
    <div className="space-y-3">
      <button type="button" className="ps-boton h-12! w-full" onClick={() => setNuevo(true)} data-testid="nuevo-anuncio"><Megaphone aria-hidden="true" />Escribir un anuncio</button>
      {lista.length === 0 && <Vacio icono={Megaphone} testId="anuncios-vacio">Todavía no hay anuncios en este curso.</Vacio>}
      {lista.map((a) => (
        <article key={a.id} className="ps-tarjeta space-y-2" data-testid={`anuncio-${a.id}`}>
          <h3 className="pa-nombre">{a.title}</h3>
          <p className="pm-texto">{a.content}</p>
          <p className="text-sm text-muted-foreground">{a.isPinned ? "Fijo arriba" : ""}{a.isPinned && a.createdAt ? " · " : ""}{a.createdAt ? haceTanto(new Date(a.createdAt).toISOString()) : ""}</p>
          <div className="flex gap-2">
            <button type="button" className="ps-suave flex-1" disabled={cambiarAnuncio.isPending} onClick={() => cambiarAnuncio.mutate({ id: a.id, datos: { isPinned: !a.isPinned } })}><Pin aria-hidden="true" />{a.isPinned ? "Ya no dejarlo arriba" : "Dejarlo arriba"}</button>
            <button type="button" className="ps-suave px-3!" aria-label={`Borrar ${a.title}`} onClick={() => preguntar({ titulo: `¿Borrar «${a.title}»?`, detalle: "Los alumnos dejan de verlo. No se puede deshacer.", boton: "Borrar el anuncio", accion: () => borrarAnuncio.mutate(a.id, { onSuccess: () => toast({ title: "Anuncio borrado" }) }) })}><Trash2 aria-hidden="true" /></button>
          </div>
        </article>
      ))}
      {nuevo && <VentanaAnuncio curso={curso} alCerrar={() => setNuevo(false)} />}
    </div>
  );
}

export function CursoMaestro({ curso, n = SIN_NADIE, parte, alElegir, mio }: { curso: CursoPanel; n?: CuentasCurso; parte: ParteCurso; alElegir: (p: ParteCurso) => void; mio: number }) {
  const { data: planilla } = useCoursePlanillas(curso.id);
  const { pedir: preguntar, ventana } = useConfirmar();
  const { toast } = useToast();
  const [alumno, setAlumno] = useState<Inscrito | null>(null);
  const [cambiando, setCambiando] = useState(false);
  const [bajando, setBajando] = useState(false);
  const cuentas = useMemo(() => {
    if (!planilla) return null;
    const indice = buildAttendanceIndex(planilla);
    const gente = rosterFor(planilla, false);
    const vinieron = new Map(indice.taken.map((s) => [s.id, planilla.attendance.filter((a) => a.sessionId === s.id && (a.status === "presente" || a.status === "tardanza")).length]));
    return { indice, gente, vinieron, media: averageAttendance(planilla, gente, indice) };
  }, [planilla]);
  const asistenciaDe = (userId: number) => {
    if (!cuentas || !cuentas.indice.taken.length) return null;
    const a = studentAttendance(cuentas.indice, userId);
    return { texto: `Vino a ${a.present + a.late} de ${a.taken}`, ojo: needsFollowUp(a) };
  };
  const clases = planilla?.sessions ?? [];
  const excel = async () => {
    setBajando(true);
    await pedir("GET", `/api/admin/cursos/${curso.id}/alumnos.xlsx`).then((r) => guardarArchivo(r, "alumnos.xlsx")).catch((e) => toast({ title: "No se pudo descargar", description: (e as Error).message, variant: "destructive" }));
    setBajando(false);
  };
  return (
    <div className="space-y-4" data-testid={`curso-maestro-${curso.id}`}>
      <header className="ps-parte">
        {curso.imageUrl ? <img src={curso.imageUrl} alt="" className="cr-foto" /> : <i aria-hidden="true"><School /></i>}
        <div><h2>{curso.title}</h2><p>{curso.isActive ? entrada(curso).texto : "Oculto: no sale en la página"}</p></div>
        <button type="button" className="ps-suave px-3!" onClick={() => setCambiando(true)} data-testid="curso-cambiar"><Pencil aria-hidden="true" />Cambiar</button>
      </header>
      <dl className="pm-cifras">
        <div><dt>Estudian</dt><dd>{n.estudian}{curso.maxStudents ? <small>{` de ${curso.maxStudents}`}</small> : null}</dd></div>
        <div><dt>Asistencia</dt><dd>{cuentas?.media == null ? "—" : `${Math.round(cuentas.media * 100)} %`}</dd></div>
        <div><dt>Clases dadas</dt><dd>{clases.filter((c) => c.isCompleted || +new Date(c.sessionDate) < Date.now()).length}<small>{` de ${clases.length}`}</small></dd></div>
      </dl>
      <div className="ps-acciones">
        <Link href={`/aula/${curso.id}`} className="ps-accion" data-testid="curso-aula"><DoorOpen aria-hidden="true" />Ver el aula</Link>
        <Link href={`/planillas/${curso.id}`} className="ps-accion" data-testid="button-open-planillas"><ClipboardList aria-hidden="true" />Planillas</Link>
        <button type="button" className="ps-accion" disabled={bajando} onClick={() => void excel()} data-testid="curso-excel">{bajando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <FileSpreadsheet aria-hidden="true" />}Excel</button>
      </div>
      <div className="mi-filtros mb-1!" role="group" aria-label="Partes del curso">
        {PARTES_CURSO.map(([id, texto, Icono]) => <button key={id} type="button" className="mi-filtro" data-puesto={parte === id || undefined} aria-pressed={parte === id} onClick={() => alElegir(id)} data-testid={`curso-parte-${id}`}><Icono aria-hidden="true" /><span>{texto}</span>{id === "alumnos" && n.esperan > 0 && `(${n.esperan})`}</button>)}
      </div>
      {parte === "alumnos" ? <div className="pm-gente"><Inscritos curso={curso} n={n} alVer={(_, e) => setAlumno(e)} confirmar={preguntar} asistencia={(id) => asistenciaDe(id)?.texto ?? null} /></div>
        : parte === "clases" ? <Clases curso={curso} vinieron={cuentas?.vinieron ?? new Map()} alumnos={cuentas?.gente.length ?? 0} preguntar={preguntar} />
        : parte === "materiales" ? <Materiales curso={curso.id} preguntar={preguntar} /> : <Anuncios curso={curso.id} preguntar={preguntar} />}
      {alumno && <VentanaAlumno inscrito={alumno} asistencia={asistenciaDe(alumno.userId)} alCerrar={() => setAlumno(null)} />}
      {cambiando && <VentanaCurso curso={curso} personas={[]} mio={mio} alCerrar={() => setCambiando(false)} />}
      {ventana}
    </div>
  );
}
