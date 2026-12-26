// El panel del maestro: lo que le toca (quién pide entrar, clases sin lista), las próximas clases y sus cursos.
import { useState } from "react";
import { BookOpen, ChevronRight, ClipboardCheck, GraduationCap, Plus, RefreshCw, School, UserPlus, Video } from "lucide-react";
import { useLocation, useSearch } from "wouter";
import { TarjetaAcademiaPanel } from "@/components/academia/entrada-panel";
import { Cargando, Vacio } from "@/components/admin/campos";
import "@/components/admin/inicio/inicio.css";
import "@/components/admin/personas-piezas";
import { usePanoramaCursos, type CursoPanel } from "@/components/cursos/api-cursos";
import "@/components/cursos/cursos.css";
import { VentanaCurso } from "@/components/cursos/ventana-curso";
import { AttendanceDialog } from "@/components/planillas/AttendanceDialog";
import { Volver } from "@/components/volver";
import { useCourses } from "@/hooks/use-users";
import { SIN_NADIE } from "@shared/cursos-panel";
import { esAhora, repartirClases, type ClaseMaestro } from "@shared/maestro-panel";
import { cuando, useMisClases } from "./api-maestro";
import { CursoMaestro, DiaDeClase, PARTES_CURSO, type ParteCurso } from "./curso-maestro";
import "./maestro.css";

export function PanelMaestro({ userId }: { userId: number }) {
  const busca = new URLSearchParams(useSearch());
  const [, ir] = useLocation();
  const { data, isLoading, isError, refetch } = useCourses({ teacher: userId });
  const { data: n } = usePanoramaCursos();
  const { data: clases } = useMisClases();
  const [creando, setCreando] = useState(false);
  const [lista, setLista] = useState<ClaseMaestro | null>(null);
  const cursos = (data ?? []) as CursoPanel[];
  const elegido = cursos.find((c) => c.id === Number(busca.get("curso")));
  const parte = PARTES_CURSO.find(([id]) => id === busca.get("ver"))?.[0] ?? "alumnos";
  const abrir = (curso: number, ver: ParteCurso = "alumnos", encima = false) => ir(`/maestro?curso=${curso}&ver=${ver}`, { replace: encima });

  if (elegido) {
    return (
      <section className="pa pa-sitio space-y-3" aria-label="Un curso">
        <Volver a="/maestro" texto="Mis cursos" />
        <CursoMaestro curso={elegido} n={n?.[elegido.id]} parte={parte} alElegir={(p) => abrir(elegido.id, p, true)} mio={userId} />
      </section>
    );
  }
  const ahora = Date.now();
  const { vienen, sinLista } = repartirClases(clases ?? [], ahora);
  const piden = cursos.filter((c) => (n?.[c.id]?.esperan ?? 0) > 0);
  return (
    <section className="pa pa-sitio space-y-4" aria-label="Panel del maestro" data-testid="panel-maestro">
      <header className="ps-parte">
        <i aria-hidden="true"><GraduationCap /></i>
        <div><h1 data-testid="text-maestro-title">Panel del maestro</h1><p>Tus cursos, tus clases y tus alumnos</p></div>
        <button type="button" className="ps-boton px-3.5!" onClick={() => setCreando(true)} data-testid="button-create-course"><Plus aria-hidden="true" />Curso</button>
      </header>
      {(piden.length > 0 || sinLista.length > 0) && (
        <div className="space-y-2">
          <h2 className="ig-h2">Te toca</h2>
          <ul className="pm-toca">
            {piden.map((c) => (
              <li key={c.id}><button type="button" onClick={() => abrir(c.id)} data-testid={`toca-curso-${c.id}`}>
                <span className="pm-icono" aria-hidden="true"><UserPlus /></span>
                <span><b>{n![c.id].esperan === 1 ? "1 persona pide entrar" : `${n![c.id].esperan} personas piden entrar`}</b><small>{c.title}</small></span>
                <ChevronRight aria-hidden="true" />
              </button></li>
            ))}
            {sinLista.slice(0, 3).map((c) => (
              <li key={`l${c.id}`}><button type="button" onClick={() => setLista(c)} data-testid={`toca-lista-${c.id}`}>
                <span className="pm-icono" aria-hidden="true"><ClipboardCheck /></span>
                <span><b>Falta pasar lista</b><small>{c.titulo} · {c.curso} · {cuando(c.fecha)}</small></span>
                <ChevronRight aria-hidden="true" />
              </button></li>
            ))}
          </ul>
        </div>
      )}
      {vienen.length > 0 && (
        <div className="space-y-2">
          <h2 className="ig-h2">Tus próximas clases</h2>
          <ul className="pm-toca">
            {vienen.slice(0, 4).map((c) => {
              const dentro = <><DiaDeClase fecha={c.fecha} /><span><b>{c.titulo}</b><small>{c.curso} · {cuando(c.fecha)}</small></span></>;
              return (
                <li key={c.id}>{esAhora(c, ahora) && c.enlace
                  ? <a href={c.enlace} target="_blank" rel="noreferrer" data-testid={`entrar-clase-${c.id}`}>{dentro}<span className="pa-chip" data-s="al-dia"><Video className="h-4 w-4" aria-hidden="true" />Entrar ya</span></a>
                  : <button type="button" onClick={() => abrir(c.courseId, "clases")}>{dentro}<ChevronRight aria-hidden="true" /></button>}</li>
              );
            })}
          </ul>
        </div>
      )}
      <div className="space-y-2">
        <h2 className="ig-h2" data-testid="text-my-courses-heading">Mis cursos</h2>
        {isLoading ? <Cargando que="tus cursos" /> : isError ? (
          <div className="ps-tarjeta space-y-3 text-center" role="alert"><p className="text-sm">No se pudieron cargar tus cursos.</p><button type="button" className="ps-suave mx-auto px-4!" onClick={() => void refetch()}><RefreshCw aria-hidden="true" />Probar otra vez</button></div>
        ) : cursos.length === 0 ? <Vacio icono={BookOpen} testId="maestro-vacio">Todavía no tienes cursos. Crea el primero con el botón de arriba, o pide uno en la página de cursos.</Vacio> : (
          <ul className="pa-lista">
            {cursos.map((c) => {
              const x = n?.[c.id] ?? SIN_NADIE;
              return (
                <li key={c.id} className="pa-fila" data-apagada={!c.isActive || undefined}>
                  <div className="ps-cabeza">
                    <button type="button" className="pa-toque" aria-label={`Abrir ${c.title}`} onClick={() => abrir(c.id)} data-testid={`card-teacher-course-${c.id}`} />
                    <div className="ps-renglon">
                      {c.imageUrl ? <img src={c.imageUrl} alt="" className="cr-foto" /> : <span className="cr-foto" aria-hidden="true"><School /></span>}
                      <span className="pa-quien">
                        <span className="pa-nombre">{c.title}</span>
                        <span className="pa-pie"><span>{x.estudian === 1 ? "1 estudia" : `${x.estudian} estudian`}</span>{x.terminaron > 0 && <span> · {x.terminaron === 1 ? "1 terminó" : `${x.terminaron} terminaron`}</span>}{!c.isActive && <span> · oculto</span>}</span>
                        {x.esperan > 0 && <span className="cr-marcas"><span data-tono="espera">{x.esperan === 1 ? "1 espera" : `${x.esperan} esperan`}</span></span>}
                      </span>
                      <ChevronRight className="ps-flecha" aria-hidden="true" />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <TarjetaAcademiaPanel base="/maestro/academia" />
      {creando && <VentanaCurso curso={null} personas={[]} mio={userId} alCerrar={() => setCreando(false)} alGuardar={(id) => abrir(id, "clases")} />}
      <AttendanceDialog courseId={lista?.courseId ?? 0} session={lista && { id: lista.id, title: lista.titulo, sessionDate: lista.fecha }} open={!!lista} onOpenChange={(si) => { if (!si) setLista(null); }} />
    </section>
  );
}
