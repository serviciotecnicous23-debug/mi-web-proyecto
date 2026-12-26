// Cursos → Cursos (25-dic-2026): cada curso con su maestro, sus lugares y quién espera respuesta. Se abre uno para contestar a
// quien pide entrar, darle por terminado con su certificado, cerrar o abrir las inscripciones, bajar la lista o cambiarlo.
import { useMemo, useState } from "react";
import { Award, BookOpen, Calendar, ChevronDown, DoorClosed, DoorOpen, ExternalLink, EyeOff, FileSpreadsheet, GraduationCap, Loader2, Pencil, Plus, Search, Share2, Trash2, Users } from "lucide-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Cargando, Vacio } from "@/components/admin/campos";
import type { Confirmacion } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { contieneTodos, terminos } from "@shared/buscar-texto";
import { SIN_NADIE, lugaresLibres, type CuentasCurso } from "@shared/cursos-panel";
import { COURSE_CATEGORIES } from "@shared/schema";
import { useCursos, usePanoramaCursos, type CursoPanel } from "./api-cursos";
import { Inscritos } from "./inscritos";
import "./cursos.css";

const CUANDO = new Intl.DateTimeFormat("es-US", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
type Cuales = "todos" | "esperan" | "abiertos" | "cerrados" | "ocultos";
const categoria = (c: string) => COURSE_CATEGORIES[c as keyof typeof COURSE_CATEGORIES] ?? c;

/** Si se puede entrar hoy, y hasta o desde cuándo. */
function entrada(c: CursoPanel): { texto: string; s: "al-dia" | "mirar" | "pausa" } {
  if (!c.isActive) return { texto: "Oculto", s: "pausa" };
  if (c.enrollmentStatus === "scheduled") return { texto: c.enrollmentOpenDate ? `Abre el ${CUANDO.format(new Date(c.enrollmentOpenDate))}` : "Sin fecha de apertura", s: "mirar" };
  if (c.enrollmentStatus === "closed") return { texto: "Inscripciones cerradas", s: "pausa" };
  return { texto: c.enrollmentCloseDate ? `Abierto hasta el ${CUANDO.format(new Date(c.enrollmentCloseDate))}` : "Inscripciones abiertas", s: "al-dia" };
}

export function PanelCursos({ cursos, cargando, abierto, alAbrir, alCrear, alEditar, alVer, confirmar }: {
  cursos: readonly CursoPanel[]; cargando: boolean; abierto: number | null; alAbrir: (id: number | null) => void;
  alCrear: () => void; alEditar: (c: CursoPanel) => void; /** Abre la ficha de una persona. */ alVer: (id: number) => void; confirmar: (c: Confirmacion) => void;
}) {
  const [texto, setTexto] = useState("");
  const [cuales, setCuales] = useState<Cuales>("todos");
  const { data: panorama } = usePanoramaCursos();
  const { certificadosQueFaltan } = useCursos();
  const { toast } = useToast();
  const cuentas = (id: number) => panorama?.[id] ?? SIN_NADIE;
  const grupos = useMemo(() => {
    // primero donde alguien espera; después, los que están abiertos; los ocultos, al final
    const peso = (c: CursoPanel) => ((panorama?.[c.id]?.esperan ?? 0) > 0 ? 0 : !c.isActive ? 3 : c.enrollmentStatus === "closed" ? 2 : 1);
    const todos = [...cursos].sort((a, b) => peso(a) - peso(b) || (panorama?.[b.id]?.esperan ?? 0) - (panorama?.[a.id]?.esperan ?? 0) || b.id - a.id);
    return {
      todos, esperan: todos.filter((c) => (panorama?.[c.id]?.esperan ?? 0) > 0), abiertos: todos.filter((c) => c.isActive && c.enrollmentStatus !== "closed"),
      cerrados: todos.filter((c) => c.isActive && c.enrollmentStatus === "closed"), ocultos: todos.filter((c) => !c.isActive),
    };
  }, [cursos, panorama]);
  const palabras = terminos(texto);
  const visibles = palabras.length ? grupos.todos.filter((c) => contieneTodos(`${c.title} ${c.description} ${categoria(c.category)} ${c.teacher?.displayName ?? ""}`, palabras)) : grupos[cuales];
  // el que abrió el buscador del panel se ve aunque no esté en este grupo
  const lista = abierto != null && !visibles.some((c) => c.id === abierto) ? [...grupos.todos.filter((c) => c.id === abierto), ...visibles] : visibles;
  const suma = (campo: "esperan" | "estudian" | "sinCertificado") => Object.values(panorama ?? {}).reduce((n, c) => n + c[campo], 0);
  const faltan = suma("sinCertificado");
  const elegir = (c: Cuales) => { setCuales(c); alAbrir(null); setTexto(""); };
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Cursos" data-testid="panel-cursos">
      <header className="ps-parte">
        <i aria-hidden="true"><GraduationCap /></i>
        <div>
          <h2>Cursos</h2>
          <p>{cargando ? "Cargando…" : [suma("esperan") ? (suma("esperan") === 1 ? "1 espera respuesta" : `${suma("esperan")} esperan respuesta`) : "Nadie espera respuesta", suma("estudian") === 1 ? "1 estudia" : `${suma("estudian")} estudian`].join(" · ")}</p>
        </div>
        <Link href="/capacitaciones" className="ps-suave px-3!" aria-label="Ver la página de los cursos" data-testid="cursos-ver"><ExternalLink aria-hidden="true" /><span className="max-sm:hidden">Ver</span></Link>
        <button type="button" className="ps-boton px-3.5!" onClick={alCrear} data-testid="button-new-course"><Plus aria-hidden="true" /> Crear</button>
      </header>

      {faltan > 0 && (
        <div className="cr-faltan" role="status">
          <Award aria-hidden="true" />
          <p>{faltan === 1 ? "1 persona terminó y no tiene su certificado." : `${faltan} personas terminaron y no tienen su certificado.`}</p>
          <button type="button" className="ps-suave" disabled={certificadosQueFaltan.isPending} data-testid="cursos-certificados-faltan"
            onClick={() => certificadosQueFaltan.mutate(undefined, { onSuccess: () => toast({ title: "Certificados creados", description: "Ya los tienen en su página de certificados." }), onError: (e) => toast({ title: "No se pudieron crear", description: e.message, variant: "destructive" }) })}>
            {certificadosQueFaltan.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Award aria-hidden="true" />} Crearlos
          </button>
        </div>
      )}

      {cursos.length > 1 && (
        <div className="mi-buscar">
          {cursos.length > 5 && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar un curso o un maestro…" aria-label="Buscar en los cursos" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="cursos-buscar" />
            </div>
          )}
          <div className="mi-filtros" role="group" aria-label="Qué cursos ver">
            {([["todos", "Todos"], ["esperan", "Esperan"], ["abiertos", "Abiertos"], ["cerrados", "Cerrados"], ["ocultos", "Ocultos"]] as const).filter(([id]) => id === "todos" || grupos[id].length > 0).map(([id, t]) => (
              <button key={id} type="button" className="mi-filtro" data-puesto={!palabras.length && cuales === id ? "" : undefined} aria-pressed={!palabras.length && cuales === id} onClick={() => elegir(id)} data-testid={`cursos-${id}`}>{`${t} (${grupos[id].length})`}</button>
            ))}
          </div>
        </div>
      )}

      {cargando ? <Cargando que="los cursos" /> : !lista.length ? (
        <Vacio icono={BookOpen} testId="cursos-vacio">
          <b>{palabras.length ? "Ninguno con eso" : cursos.length ? "Ninguno así" : "Todavía no hay cursos"}</b>
          {palabras.length ? "Prueba con otra palabra." : cursos.length ? "Mira en «Todos»." : "Crea el primero: sale en la página de cursos y la gente pide entrar desde ahí."}
        </Vacio>
      ) : (
        <ul className="pa-lista" data-testid="lista-cursos">
          {lista.map((c) => <UnCurso key={c.id} c={c} n={cuentas(c.id)} abierto={c.id === abierto} alAbrir={() => alAbrir(c.id === abierto ? null : c.id)} alEditar={() => alEditar(c)} alVer={alVer} confirmar={confirmar} />)}
        </ul>
      )}
    </section>
  );
}

function UnCurso({ c, n, abierto, alAbrir, alEditar, alVer, confirmar }: { c: CursoPanel; n: CuentasCurso; abierto: boolean; alAbrir: () => void; alEditar: () => void; alVer: (id: number) => void; confirmar: (x: Confirmacion) => void }) {
  const { toast } = useToast();
  const { cambiar, borrar } = useCursos();
  const maestro = c.teacher?.displayName || c.teacher?.username;
  const puerta = entrada(c);
  const libres = lugaresLibres(c.maxStudents, n.estudian);
  const cerrado = c.enrollmentStatus !== "open";
  const fallo = (e: Error) => toast({ title: "No se pudo", description: e.message, variant: "destructive" });
  const compartir = async () => {
    const url = `${window.location.origin}/capacitaciones/${c.id}`;
    try {
      if (navigator.share) await navigator.share({ title: c.title, text: `Curso «${c.title}»`, url });
      else {
        await navigator.clipboard.writeText(url);
        toast({ title: "Enlace copiado", description: "Pégalo donde quieras compartirlo." });
      }
    } catch { /* cerró la hoja de compartir */ }
  };
  return (
    <li className="pa-fila" id={`curso-${c.id}`} data-abierta={abierto || undefined} data-apagada={!c.isActive || undefined} data-testid={`admin-course-${c.id}`}>
      <div className="ps-cabeza">
        <button type="button" className="pa-toque" onClick={alAbrir} aria-expanded={abierto} aria-label={`${c.title}${n.esperan ? `, ${n.esperan} esperan respuesta` : ""}`} data-testid={`button-expand-enrollments-${c.id}`} />
        <div className="ps-renglon">
          {c.imageUrl ? <img src={c.imageUrl} alt="" loading="lazy" className="cr-foto" /> : <span className="cr-foto" aria-hidden="true"><GraduationCap /></span>}
          <span className="pa-quien">
            <span className="pa-nombre">{c.title}</span>
            <span className="pa-pie"><span className="truncate" data-falta={maestro ? undefined : ""}>{maestro ?? "Sin maestro"}</span></span>
            <span className="cr-marcas">
              {n.esperan > 0 && <span data-tono="espera">{n.esperan === 1 ? "1 espera" : `${n.esperan} esperan`}</span>}
              {n.estudian > 0 && <span><Users aria-hidden="true" />{c.maxStudents ? `${n.estudian} de ${c.maxStudents}` : n.estudian === 1 ? "1 estudia" : `${n.estudian} estudian`}</span>}
              {(puerta.s !== "al-dia" || libres === 0) && <span data-tono={puerta.s === "mirar" ? "mirar" : undefined}>{!c.isActive ? "Oculto" : libres === 0 && puerta.s === "al-dia" ? "Lleno" : puerta.s === "mirar" ? "Programado" : "Cerrado"}</span>}
            </span>
          </span>
          <ChevronDown className="ps-flecha" aria-hidden="true" />
        </div>
      </div>
      {abierto && (
        <div className="ps-abre">
          <div className="ps-datos">
            <span><BookOpen aria-hidden="true" />{categoria(c.category)}</span>
            <span>{puerta.s === "al-dia" ? <DoorOpen aria-hidden="true" /> : c.isActive ? <DoorClosed aria-hidden="true" /> : <EyeOff aria-hidden="true" />}{c.isActive ? puerta.texto : "Oculto: no sale en la página"}</span>
            {n.proxima && <span><Calendar aria-hidden="true" />{`Próxima clase: ${CUANDO.format(new Date(n.proxima))}`}</span>}
          </div>
          {!!c.maxStudents && (
            <div className="cr-cupo">
              <p><b>{`${n.estudian} de ${c.maxStudents} lugares`}</b><span>{libres ? (libres === 1 ? "Queda 1" : `Quedan ${libres}`) : "Lleno"}</span></p>
              <span className="cr-linea" aria-hidden="true"><i style={{ width: `${Math.min(100, (n.estudian / c.maxStudents) * 100)}%` }} /></span>
            </div>
          )}
          <Inscritos curso={c} n={n} alVer={alVer} confirmar={confirmar} />
          <div className="ps-acciones" data-seis="">
            <button type="button" className="ps-accion" data-tono="principal" onClick={alEditar} data-testid={`button-edit-course-${c.id}`}><Pencil aria-hidden="true" />Cambiar</button>
            <Link href={`/aula/${c.id}`} className="ps-accion" data-testid={`curso-aula-${c.id}`}><BookOpen aria-hidden="true" />El aula</Link>
            <button type="button" className="ps-accion" disabled={cambiar.isPending || !c.isActive} data-testid={`curso-puerta-${c.id}`}
              onClick={() => cambiar.mutate({ id: c.id, datos: { enrollmentStatus: cerrado ? "open" : "closed", ...(cerrado ? { enrollmentCloseDate: null } : {}) } }, { onSuccess: () => toast({ title: cerrado ? "Inscripciones abiertas" : "Inscripciones cerradas", description: cerrado ? "Ya se puede pedir entrar desde la página." : "Los que ya están siguen como estaban." }), onError: fallo })}>
              {cerrado ? <DoorOpen aria-hidden="true" /> : <DoorClosed aria-hidden="true" />}{cerrado ? "Abrir" : "Cerrar"}
            </button>
            <a href={`/api/admin/cursos/${c.id}/alumnos.xlsx`} download className="ps-accion" data-testid={`curso-excel-${c.id}`}><FileSpreadsheet aria-hidden="true" />Excel</a>
            <button type="button" className="ps-accion" onClick={() => void compartir()} disabled={!c.isActive} data-testid={`curso-compartir-${c.id}`}><Share2 aria-hidden="true" />Compartir</button>
            <button type="button" className="ps-accion" data-tono="borrar" disabled={borrar.isPending} data-testid={`button-delete-course-${c.id}`}
              onClick={() => confirmar({
                titulo: `¿Borrar «${c.title}»?`, boton: n.estudian + n.terminaron > 0 ? "Sí, ocultarlo" : "Sí, borrarlo",
                detalle: n.estudian + n.terminaron > 0 ? "Tiene alumnos: se guardan sus notas y certificados, pero el curso deja de verse y ya nadie puede pedir entrar." : "Se borra con sus materiales y sus clases. No se puede deshacer.",
                accion: () => borrar.mutate(c.id, { onSuccess: (r) => toast({ title: r.resultado === "desactivado" ? "Curso oculto" : "Curso borrado", description: r.resultado === "desactivado" ? "Sus alumnos conservan sus notas y certificados." : undefined }), onError: fallo }),
              })}>
              <Trash2 aria-hidden="true" />Borrar
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
