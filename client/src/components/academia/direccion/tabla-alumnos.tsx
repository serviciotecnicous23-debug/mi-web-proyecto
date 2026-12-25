// Los alumnos del panel de la academia en una tabla de clasificación (pedido de Luis, 24-dic-2026): todos, por su puntaje
// o por su avance desde el Nivel 1, con cómo estudian y cómo van. El «ojito» de cada uno abre su seguimiento sin salir de
// la lista (vistazo-alumno.tsx). Las reglas del puntaje, del avance y de los puestos están en shared/academia-tabla.ts.
// En el teléfono, una tarjeta por alumno; en la computadora, la tabla.
import { Fragment, useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { Eye, Mail, MessageSquareText, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trasCerrarCapa } from "@/lib/navegacion";
import { NOMBRE_ESTATUS, type EstatusAlumno } from "@shared/academia-base";
import type { DireccionResumen } from "@shared/academia-direccion";
import { ATAJOS, enHoras, enOrden, motivoDe, puestosDe, type AlumnoTabla, type AtajoAlumnos, type Clasificacion } from "@shared/academia-tabla";
import { useCorreoListo } from "@/components/admin/correos/correo-listo";
import { useDireccionAlumnos } from "@/components/academia/api";
import type { IrA } from "@/components/academia/panel-inicio";
import { fecha, hace, numero } from "@/components/academia/seguimiento";
import { AvanceNivel, ChipSituacion, FotoAlumno, MiniSemanas } from "./graficos-alumno";
import { SIN_BARRA } from "./tira";
import { VistazoDeAlumno } from "./vistazo-alumno";

const ORDEN_ESTATUS: EstatusAlumno[] = ["aspirante", "activo", "pausa", "egresado", "graduado", "retirado"];
const SELECT = "h-11 w-full rounded-md border border-input bg-background px-3 text-[16px] sm:text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type OrdenAlumnos = "puesto" | "recientes" | "actividad" | "estudio" | "nombre";
const ORDENES: { id: OrdenAlumnos; texto: string }[] = [
  { id: "puesto", texto: "Por su puesto en la tabla" },
  { id: "recientes", texto: "Los inscritos más recientes" },
  { id: "actividad", texto: "Actividad más reciente" },
  { id: "estudio", texto: "Más estudio en 8 semanas" },
  { id: "nombre", texto: "Nombre (A a Z)" },
];
const COMPARAR: Record<Exclude<OrdenAlumnos, "puesto">, (a: AlumnoTabla, b: AlumnoTabla) => number> = {
  recientes: (a, b) => b.desde.localeCompare(a.desde),
  actividad: (a, b) => b.ultima.localeCompare(a.ultima),
  estudio: (a, b) => suma(b.tabla.semanas) - suma(a.tabla.semanas),
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
};
const suma = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

/** Los filtros con que se abre la tabla: las cifras y las barras del inicio llevan a la lista ya filtrada. */
export type FiltroAlumnos = { texto?: string; estatus?: string; materia?: string; iglesia?: string; pais?: string; orden?: OrdenAlumnos; conAlertas?: boolean };

/** 0: todos; de 1 a 5: su nivel; 9: los que estudian una especialidad. */
type Grupo = number;
const ESPECIALIDADES = 9;
type Vista = { por: Clasificacion; grupo: Grupo; atajo: AtajoAlumnos | ""; orden: OrdenAlumnos; texto: string; estatus: string; materia: string; iglesia: string; pais: string };
const VISTA: Vista = { por: "puntaje", grupo: 0, atajo: "", orden: "puesto", texto: "", estatus: "", materia: "", iglesia: "", pais: "" };
const desdeFiltro = (f: FiltroAlumnos): Vista => ({
  ...VISTA, texto: f.texto ?? "", estatus: f.estatus ?? "", materia: f.materia ?? "", iglesia: f.iglesia ?? "", pais: f.pais ?? "", orden: f.orden ?? "puesto", atajo: f.conAlertas ? "ayuda" : "",
});
// la vista se recuerda mientras la web esté abierta: al volver del perfil de un alumno, la tabla sigue como se dejó
let ultimaVista: Vista | null = null;
let filtroUsado: FiltroAlumnos | null = null;

const enGrupo = (a: AlumnoTabla, g: Grupo) => g === 0 || (g === ESPECIALIDADES ? a.tabla.especialidades > 0 : a.tabla.nivel === g);
const DE_A = 40;

const PASTILLA = "shrink-0 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 h-10 text-sm border transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ac-foco";
function Pastilla({ activa, texto, n, alElegir, testId }: { activa: boolean; texto: string; n: number; alElegir: () => void; testId: string }) {
  return (
    <button type="button" onClick={alElegir} aria-pressed={activa} className={`${PASTILLA} ${activa ? "bg-ac-pri border-ac-pri text-white" : "border-border bg-card hover:border-ac-pri"}`} data-testid={testId}>
      {texto} <span className={`tabular-nums text-xs ${activa ? "text-white/85" : "text-muted-foreground"}`}>{numero(n)}</span>
    </button>
  );
}

/** El puesto: los tres primeros, con su medalla. */
function Puesto({ n }: { n: number | undefined }) {
  if (!n) return <span className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground" title="Todavía sin puesto: no ha empezado">—</span>;
  const medalla = n === 1 ? "bg-ac-oro text-[#231c31]" : n === 2 ? "bg-[#c9ccd6] text-[#231c31]" : n === 3 ? "bg-[#d9a27a] text-[#231c31]" : "";
  return <span className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full px-1.5 text-sm font-semibold tabular-nums ${medalla}`}><span className="sr-only">Puesto </span>{n}</span>;
}

const notaPuntaje = (a: AlumnoTabla) => (a.tabla.promedio != null ? `promedio ${a.tabla.promedio}` : a.tabla.puntaje > 0 ? "en curso" : "sin puntos");

export function TablaAlumnos({ resumen, inicial, irA, enlaceAlumno }: { resumen: DireccionResumen; inicial?: FiltroAlumnos | null; irA: IrA; enlaceAlumno: (id: number) => string }) {
  const q = useDireccionAlumnos();
  const [vista, setVista] = useState<Vista>(() => (inicial && inicial !== filtroUsado ? desdeFiltro(inicial) : ultimaVista ?? VISTA));
  const [verFiltros, setVerFiltros] = useState(false);
  const [cuantos, setCuantos] = useState(DE_A);
  const [abierto, setAbierto] = useState<number | null>(null);
  // el sobre abre los correos listos (solo quien administra la web); los demás tienen ahí el mensaje dentro de la web
  const { escribir: correo, ventana: ventanaCorreo } = useCorreoListo();
  useEffect(() => {
    filtroUsado = inicial ?? null;
  }, [inicial]);
  useEffect(() => {
    ultimaVista = vista;
  }, [vista]);
  const cambia = (x: Partial<Vista>) => {
    setVista((v) => ({ ...v, ...x }));
    setCuantos(DE_A);
  };

  const lista = useMemo(() => q.data?.alumnos ?? [], [q.data]);
  const puede = q.data?.puede;
  const { por, grupo, atajo, orden, texto, estatus, materia, iglesia, pais } = vista;

  const niveles = useMemo(() => [1, 2, 3, 4, 5].map((n) => ({ n, cuantos: lista.filter((a) => a.tabla.nivel === n).length })).filter((x) => x.cuantos > 0), [lista]);
  const conEspecialidad = useMemo(() => lista.filter((a) => a.tabla.especialidades > 0).length, [lista]);
  // el puesto se cuenta dentro del nivel elegido
  const delGrupo = useMemo(() => lista.filter((a) => enGrupo(a, grupo)), [lista, grupo]);
  const puestos = useMemo(() => puestosDe(delGrupo, por), [delGrupo, por]);
  const filtrados = useMemo(() => {
    const t = sinTildes(texto.trim());
    const quiere = ATAJOS.find((x) => x.id === atajo);
    const out = delGrupo.filter(
      (a) =>
        (!t || sinTildes([a.nombre, a.matricula, a.correo ?? "", a.telefono ?? "", a.iglesia, a.ciudad].join(" ")).includes(t)) &&
        (!estatus || a.estatus.clave === estatus) &&
        (!materia || a.enCurso.includes(materia)) &&
        (!iglesia || (a.iglesia || "Sin iglesia") === iglesia) &&
        (!pais || a.pais === pais) &&
        (!quiere || quiere.cumple(a)),
    );
    return orden === "puesto" ? enOrden(out, por) : [...out].sort(COMPARAR[orden]);
  }, [delGrupo, texto, estatus, materia, iglesia, pais, atajo, orden, por]);

  const activos = [estatus, materia, iglesia, pais].filter(Boolean).length + (orden === "puesto" ? 0 : 1);
  const conFiltros = !!(texto || activos || atajo || grupo);
  const visibles = filtrados.slice(0, cuantos);
  // «Por avance» y con todos a la vista, la lista va separada por niveles
  const porNiveles = por === "avance" && grupo === 0 && orden === "puesto";
  const titulos = useMemo(() => {
    const out = new Map<number, { nivel: number; nombre: string; n: number }>();
    if (!porNiveles) return out;
    let antes = 0;
    for (const a of filtrados) {
      // quien no empezó o se retiró va al final, sin puesto: no abre otra vez su nivel
      if (!puestos.has(a.userId) || a.tabla.nivel === antes) continue;
      antes = a.tabla.nivel;
      out.set(a.userId, { nivel: antes, nombre: a.tabla.nivelNombre, n: filtrados.filter((x) => puestos.has(x.userId) && x.tabla.nivel === antes).length });
    }
    const sinPuesto = filtrados.find((a) => !puestos.has(a.userId));
    if (sinPuesto) out.set(sinPuesto.userId, { nivel: 0, nombre: "Todavía sin puesto", n: filtrados.filter((x) => !puestos.has(x.userId)).length });
    return out;
  }, [filtrados, porNiveles, puestos]);
  const encabezado = (a: AlumnoTabla) => {
    const t = titulos.get(a.userId);
    return t ? { texto: t.nivel ? `Nivel ${t.nivel} · ${t.nombre}` : t.nombre, n: t.n } : null;
  };

  // esta semana, en el grupo que se mira
  const estudiaron = filtrados.filter((a) => (a.tabla.semanas[a.tabla.semanas.length - 1] ?? 0) > 0).length;

  // el alumno abierto se busca en toda la lista: si un filtro lo deja fuera, su ventana no se cierra sola
  const indice = abierto == null ? -1 : filtrados.findIndex((a) => a.userId === abierto);
  const alumno = abierto == null ? null : filtrados[indice] ?? lista.find((a) => a.userId === abierto) ?? null;
  const abrir = (id: number) => setAbierto(id);
  const escribir = (a: AlumnoTabla, plantilla?: string) => {
    setAbierto(null);
    trasCerrarCapa(() => irA("mensajes", { mensaje: { para: a.userId, plantilla } }));
  };

  if (q.isLoading) return <p className="text-muted-foreground">Cargando a los alumnos…</p>;
  if (q.error) return <p className="text-sm text-ac-mal-t" role="alert">{q.error.message}</p>;
  if (!lista.length) return <p className="glass-card p-6 text-center text-sm text-muted-foreground" data-testid="direccion-alumnos">Todavía no hay alumnos inscritos. Cuando alguien se inscriba en la academia, aparecerá aquí con su avance.</p>;

  return (
    <div className="space-y-3 pb-24" data-testid="direccion-alumnos">
      <div className="grid gap-3 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted/60 p-1" role="group" aria-label="Cómo clasificar a los alumnos">
          {([["puntaje", "Por puntaje"], ["avance", "Por avance"]] as const).map(([id, t]) => (
            <button key={id} type="button" onClick={() => cambia({ por: id, orden: "puesto" })} aria-pressed={por === id} className={`h-10 rounded-lg text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ac-foco ${por === id ? "bg-background shadow" : "text-muted-foreground"}`} data-testid={`clasificar-${id}`}>{t}</button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Input value={texto} onChange={(e) => cambia({ texto: e.target.value })} placeholder={puede?.contacto ? "Buscar por nombre, matrícula, correo o teléfono" : "Buscar por nombre o matrícula"} className="h-11 pl-9 text-[16px] sm:text-sm" aria-label="Buscar alumnos" data-testid="alumnos-buscar" />
          </div>
          <Button variant={verFiltros || activos ? "default" : "outline"} className={`h-11 gap-2 ${verFiltros || activos ? "fire-btn-primary" : ""}`} onClick={() => setVerFiltros((v) => !v)} aria-expanded={verFiltros} aria-label="Filtros y orden" data-testid="alumnos-filtros">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">Filtros</span>{activos ? ` (${activos})` : ""}
          </Button>
        </div>
      </div>

      {verFiltros && (
        <div className="glass-card grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-5">
          <select className={SELECT} value={estatus} onChange={(e) => cambia({ estatus: e.target.value })} aria-label="Filtrar por estatus" data-testid="alumnos-estatus">
            <option value="">Todos los estatus</option>
            {ORDEN_ESTATUS.map((k) => <option key={k} value={k}>{NOMBRE_ESTATUS[k]}</option>)}
          </select>
          <select className={SELECT} value={materia} onChange={(e) => cambia({ materia: e.target.value })} aria-label="Filtrar por materia en curso">
            <option value="">Cursando cualquier materia</option>
            {resumen.materias.filter((m) => m.enCurso > 0 || m.titulo === materia).map((m) => <option key={m.id} value={m.titulo}>{m.titulo}</option>)}
          </select>
          <select className={SELECT} value={iglesia} onChange={(e) => cambia({ iglesia: e.target.value })} aria-label="Filtrar por iglesia" data-testid="alumnos-iglesia">
            <option value="">Todas las iglesias</option>
            {resumen.iglesias.map((x) => <option key={x.nombre} value={x.nombre}>{x.nombre}</option>)}
          </select>
          <select className={SELECT} value={pais} onChange={(e) => cambia({ pais: e.target.value })} aria-label="Filtrar por país" data-testid="alumnos-pais">
            <option value="">Todos los países</option>
            {resumen.paises.map((x) => <option key={x.nombre} value={x.nombre}>{x.nombre}</option>)}
          </select>
          <select className={SELECT} value={orden} onChange={(e) => cambia({ orden: e.target.value as OrdenAlumnos })} aria-label="Ordenar la lista" data-testid="alumnos-orden">
            {ORDENES.map((o) => <option key={o.id} value={o.id}>{o.texto}</option>)}
          </select>
        </div>
      )}

      <div className={`-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:px-0 ${SIN_BARRA}`} role="group" aria-label="Ver un nivel" data-testid="alumnos-niveles">
        <Pastilla activa={grupo === 0} texto="Todos" n={lista.length} alElegir={() => cambia({ grupo: 0 })} testId="nivel-todos" />
        {niveles.map((x) => <Pastilla key={x.n} activa={grupo === x.n} texto={`Nivel ${x.n}`} n={x.cuantos} alElegir={() => cambia({ grupo: grupo === x.n ? 0 : x.n })} testId={`nivel-${x.n}`} />)}
        {conEspecialidad > 0 && <Pastilla activa={grupo === ESPECIALIDADES} texto="Especialidades" n={conEspecialidad} alElegir={() => cambia({ grupo: grupo === ESPECIALIDADES ? 0 : ESPECIALIDADES })} testId="nivel-especialidades" />}
      </div>
      <div className={`-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:px-0 ${SIN_BARRA}`} role="group" aria-label="Ver un grupo" data-testid="alumnos-atajos">
        {ATAJOS.map((x) => {
          const n = delGrupo.filter((a) => x.cumple(a)).length;
          return n > 0 || atajo === x.id ? <Pastilla key={x.id} activa={atajo === x.id} texto={x.texto} n={n} alElegir={() => cambia({ atajo: atajo === x.id ? "" : x.id })} testId={x.id === "ayuda" ? "alumnos-con-alertas" : `atajo-${x.id}`} /> : null;
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        <p data-testid="alumnos-cuantos">
          <span className="font-medium text-foreground">{filtrados.length === lista.length ? `${numero(lista.length)} ${lista.length === 1 ? "alumno" : "alumnos"}` : `${numero(filtrados.length)} de ${numero(lista.length)} alumnos`}</span>
          {" · "}{estudiaron === 1 ? "1 estudió esta semana" : `${numero(estudiaron)} estudiaron esta semana`}
        </p>
        {conFiltros && <button type="button" className="inline-flex h-10 items-center gap-1 font-medium text-foreground underline" onClick={() => cambia({ ...VISTA, por })} data-testid="alumnos-limpiar"><X className="h-4 w-4" aria-hidden="true" /> Quitar los filtros</button>}
        <p className="basis-full text-xs" data-testid="alumnos-explica">
          {por === "puntaje"
            ? "Puntaje: hasta 100 por materia. Suma la nota de las que aprobó y lo que ya ganó en las que cursa."
            : "Avance: el nivel en que va y cuánto lleva de él, contando sus lecciones, los exámenes finales y el cierre del nivel."}
        </p>
      </div>

      {!filtrados.length && <p className="glass-card p-6 text-center text-sm text-muted-foreground">Nadie coincide con lo que buscas.</p>}

      {/* en el teléfono: una tarjeta por alumno */}
      <ul className="space-y-2.5 md:hidden" data-testid="tarjetas-alumnos">
        {visibles.map((a) => {
          const h = encabezado(a);
          const semana = a.tabla.semanas[a.tabla.semanas.length - 1] ?? 0;
          const motivo = motivoDe(a);
          return (
            <Fragment key={a.userId}>
              {h && <li className="pt-2 text-sm font-semibold">{h.texto} <span className="font-normal text-muted-foreground tabular-nums">({numero(h.n)})</span></li>}
              <li className="glass-card p-3.5" data-testid="tarjeta-alumno">
                <div className="flex items-center gap-2.5">
                  <Puesto n={puestos.get(a.userId)} />
                  <FotoAlumno nombre={a.nombre} foto={a.tabla.foto} />
                  <Link href={enlaceAlumno(a.userId)} className="min-w-0 flex-1">
                    <span className="line-clamp-2 font-semibold leading-snug">{a.nombre}</span>
                    <span className="block truncate text-xs text-muted-foreground">{[a.matricula, a.pais].filter(Boolean).join(" · ")}</span>
                  </Link>
                  <span className="shrink-0 text-right">
                    <span className="block text-xl font-semibold leading-none tabular-nums">{numero(a.tabla.puntaje)}</span>
                    <span className="mt-1 block text-[11px] text-muted-foreground">{notaPuntaje(a)}</span>
                  </span>
                </div>
                <div className="mt-3"><AvanceNivel nivel={a.tabla.nivel} nombre={a.tabla.nivelNombre} pct={a.tabla.nivelPct} /></div>
                <div className="mt-3 flex items-center gap-2.5">
                  <MiniSemanas semanas={a.tabla.semanas} meta={a.tabla.metaSemanal} />
                  <span className="min-w-0 text-xs leading-snug text-muted-foreground"><span className="block">{semana > 0 ? `${enHoras(semana)} esta semana` : "Sin estudio esta semana"}</span><span className="block">Última vez: {hace(a.ultima)}</span></span>
                  <span className="ml-auto"><ChipSituacion a={a} /></span>
                </div>
                {motivo && <p className="mt-2 text-xs text-muted-foreground">{motivo}</p>}
                <div className="mt-3 flex gap-2">
                  <Button variant="outline" className="h-11 flex-1 gap-2 border-ac-pri/40 text-ac-pri-texto" onClick={() => abrir(a.userId)} data-testid="alumno-ver"><Eye className="h-[18px] w-[18px]" aria-hidden="true" /> Ver su seguimiento</Button>
                  {puede?.correos ? (
                    <Button variant="outline" className="h-11 w-12 px-0" onClick={() => correo([a.userId])} aria-label={`Enviarle un correo a ${a.nombre}`} data-testid="alumno-escribir"><Mail className="h-[18px] w-[18px]" aria-hidden="true" /></Button>
                  ) : puede?.mensajes && (
                    <Button variant="outline" className="h-11 w-12 px-0" onClick={() => escribir(a)} aria-label={`Escribirle un mensaje a ${a.nombre}`} data-testid="alumno-mensaje"><MessageSquareText className="h-[18px] w-[18px]" aria-hidden="true" /></Button>
                  )}
                </div>
              </li>
            </Fragment>
          );
        })}
      </ul>

      {/* en la computadora: la tabla */}
      {filtrados.length > 0 && (
        <div className="glass-card hidden overflow-x-auto p-0 md:block">
          <table className="w-full text-sm" data-testid="tabla-alumnos">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="py-2.5 pl-4 pr-1 font-medium">Puesto</th>
                <th className="py-2.5 pl-1.5 pr-2.5 font-medium">Alumno</th>
                <th className="px-2 py-2.5 font-medium" aria-sort={por === "avance" && orden === "puesto" ? "descending" : undefined}>Nivel y avance</th>
                <th className="px-2 py-2.5 text-right font-medium" aria-sort={por === "puntaje" && orden === "puesto" ? "descending" : undefined}>Puntaje</th>
                <th className="hidden px-3 py-2.5 font-medium lg:table-cell" title="Las últimas 8 semanas">Estudio</th>
                <th className="whitespace-nowrap px-2 py-2.5 font-medium">Última vez</th>
                <th className="whitespace-nowrap px-2 py-2.5 font-medium">Cómo va</th>
                <th className="py-2.5 pl-2 pr-4 font-medium"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((a) => {
                const h = encabezado(a);
                const semana = a.tabla.semanas[a.tabla.semanas.length - 1] ?? 0;
                const motivo = motivoDe(a);
                return (
                  <Fragment key={a.userId}>
                    {h && <tr className="border-b border-border/60 bg-muted/40"><th colSpan={8} scope="colgroup" className="px-4 py-2 text-left text-sm font-semibold">{h.texto} <span className="font-normal text-muted-foreground tabular-nums">({numero(h.n)})</span></th></tr>}
                    <tr className="border-b border-border/60 last:border-0 hover:bg-muted/40" data-testid="fila-alumno">
                      <td className="py-2.5 pl-4 pr-1"><Puesto n={puestos.get(a.userId)} /></td>
                      <td className="py-2.5 pl-1.5 pr-2.5">
                        <span className="flex items-center gap-2.5">
                          <FotoAlumno nombre={a.nombre} foto={a.tabla.foto} className="h-9 w-9 text-xs" />
                          <span className="min-w-0">
                            <Link href={enlaceAlumno(a.userId)} className="block max-w-[10.5rem] truncate font-medium hover:underline">{a.nombre}</Link>
                            <span className="block max-w-[10.5rem] truncate text-xs text-muted-foreground">{[a.matricula, a.pais].filter(Boolean).join(" · ")}</span>
                          </span>
                        </span>
                      </td>
                      <td className="w-[10.5rem] min-w-[10.5rem] px-2 py-2.5"><AvanceNivel nivel={a.tabla.nivel} nombre={a.tabla.nivelNombre} pct={a.tabla.nivelPct} /></td>
                      <td className="whitespace-nowrap px-2 py-2.5 text-right"><span className="block text-base font-semibold leading-tight tabular-nums">{numero(a.tabla.puntaje)}</span><span className="block text-xs text-muted-foreground">{notaPuntaje(a)}</span></td>
                      <td className="hidden px-3 py-2.5 lg:table-cell">
                        <span className="flex items-center gap-2.5"><MiniSemanas semanas={a.tabla.semanas} meta={a.tabla.metaSemanal} /><span className="whitespace-nowrap text-xs"><span className="block font-medium tabular-nums">{enHoras(semana)}</span><span className="block text-muted-foreground">esta semana</span></span></span>
                      </td>
                      <td className="whitespace-nowrap px-2 py-2.5" title={fecha(a.ultima)}>{hace(a.ultima)}</td>
                      <td className="px-2 py-2.5"><ChipSituacion a={a} />{motivo && <span className="mt-1 line-clamp-2 block max-w-[10rem] text-xs leading-snug text-muted-foreground">{motivo}</span>}</td>
                      <td className="py-2.5 pl-1 pr-3">
                        <span className="flex justify-end gap-1.5">
                          <Button variant="outline" size="icon" className="h-10 w-10 rounded-full border-ac-pri/40 text-ac-pri-texto" onClick={() => abrir(a.userId)} aria-label={`Ver el seguimiento de ${a.nombre}`} title="Ver su seguimiento" data-testid="alumno-ojito"><Eye className="h-[18px] w-[18px]" aria-hidden="true" /></Button>
                          {puede?.correos ? (
                            <Button variant="outline" size="icon" className="h-10 w-10 rounded-full" onClick={() => correo([a.userId])} aria-label={`Enviarle un correo a ${a.nombre}`} title="Enviarle un correo" data-testid="alumno-sobre"><Mail className="h-[18px] w-[18px]" aria-hidden="true" /></Button>
                          ) : puede?.mensajes && (
                            <Button variant="outline" size="icon" className="h-10 w-10 rounded-full" onClick={() => escribir(a)} aria-label={`Escribirle un mensaje a ${a.nombre}`} title="Escribirle un mensaje" data-testid="alumno-mensaje"><MessageSquareText className="h-[18px] w-[18px]" aria-hidden="true" /></Button>
                          )}
                        </span>
                      </td>
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {filtrados.length > cuantos && (
        <Button variant="outline" className="h-12 w-full" onClick={() => setCuantos((n) => n + DE_A)} data-testid="alumnos-mas">
          {`Ver ${Math.min(DE_A, filtrados.length - cuantos)} más (quedan ${numero(filtrados.length - cuantos)})`}
        </Button>
      )}

      {alumno && (
        <VistazoDeAlumno
          alumno={alumno}
          puesto={puestos.get(alumno.userId) ? { n: puestos.get(alumno.userId)!, de: puestos.size, por: `${por === "puntaje" ? "por puntaje" : "por avance"}${grupo >= 1 && grupo <= 5 ? ` en el Nivel ${grupo}` : ""}` } : null}
          lugar={indice >= 0 ? { n: indice + 1, de: filtrados.length } : null}
          alAnterior={indice > 0 ? () => abrir(filtrados[indice - 1].userId) : null}
          alSiguiente={indice >= 0 && indice < filtrados.length - 1 ? () => abrir(filtrados[indice + 1].userId) : null}
          enlace={enlaceAlumno(alumno.userId)}
          alEscribir={puede?.mensajes ? (plantilla) => escribir(alumno, plantilla) : null}
          alCorreo={puede?.correos ? () => correo([alumno.userId]) : null}
          alCerrar={() => setAbierto(null)}
        />
      )}
      {ventanaCorreo}
    </div>
  );
}
