// Los recursos de estudio de toda la academia (/academia/recursos, server/academia-recursos.ts; rehecha el 25-dic-2026):
// los videos y audios de las lecciones, los recursos de cada sílabo y las lecturas ampliadas. Primero, los de la lección
// que le toca al alumno; después, todos, en las mismas bandas de color del catálogo. El video se ve en una ventana, sin
// salir de la página. El buscador (sin importar tildes) y el tipo elegido quedan en la dirección; ?materia=<id> es la
// página de los recursos de una sola materia (la enlaza cada materia).
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useSearch } from "wouter";
import { ArrowRight, BookMarked, ChevronDown, ChevronRight, Layers, Library, SearchX } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { esLeccionPublica, type AcademiaEstado, type EspecialidadId, type MateriaResumen } from "@shared/academia-base";
import { recursosParaAhora, videoDeYoutube, type RecursoListado, type RecursosAcademia, type TipoRecurso } from "@shared/academia-recursos";
import { contieneTodos, terminos } from "@shared/buscar-texto";
import { pedir, useAcademiaEstado, type ErrorAcademia } from "@/components/academia/api";
import { estaInscrito } from "@/components/academia/boton-materia";
import { PaginaCerrada } from "@/components/academia/pagina-cerrada";
import { BuscadorDePortada } from "@/components/academia/plan/buscador";
import { IconoEspecialidad } from "@/components/academia/plan/especialidad";
import { Cuentas, GrupoMateria, ICONO_RECURSO, TarjetaVideo, VentanaVideo } from "@/components/academia/recursos/piezas";
import { nivelActual } from "@/components/academia/salon/mapa-niveles";
import { TituloSalon } from "@/components/academia/salon/piezas";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { Volver } from "@/components/volver";

const TIPOS: { id: TipoRecurso; texto: string }[] = [
  { id: "video", texto: "Videos" },
  { id: "lectura", texto: "Lecturas" },
  { id: "ampliada", texto: "Ampliadas" },
  { id: "guia", texto: "Guías" },
  { id: "audio", texto: "Audios" },
];
/** Cuántas materias se muestran de una búsqueda antes de «Ver más». */
const DE_UNA_VEZ = 8;

type EnPlan = { m: MateriaResumen; numero: number };
type Grupo = EnPlan & { lista: RecursoListado[] };

/** Lo que estudia el alumno, en orden: la materia de «continuar» primero y la lección que le toca en cada una. */
function loQueEstudia(e: AcademiaEstado, plan: EnPlan[]): { id: string; leccion: number }[] {
  const lista = plan
    .filter((x) => x.m.estado === "en-curso")
    .map((x) => ({ id: x.m.id, leccion: Math.min(x.m.hechas + 1, x.m.lecciones) }));
  const primera = e.continuar?.materiaId;
  return lista.sort((a, b) => Number(b.id === primera) - Number(a.id === primera)).slice(0, 3);
}

/** Una banda del plan (la del catálogo) con los recursos de ese nivel o de las especialidades. */
function Banda({ id, nivel, escudo, sobre, titulo, lista, abierta, alTocar, children }: {
  id: string; nivel?: number; escudo: ReactNode; sobre: string; titulo: string; lista: RecursoListado[]; abierta: boolean; alTocar: () => void; children: ReactNode;
}) {
  return (
    <section className="pl-nivel" data-nivel={nivel ?? 0} data-testid={`recursos-banda-${id}`}>
      <h2>
        <button type="button" className="pl-banda" onClick={alTocar} aria-expanded={abierta} aria-controls={`recursos-${id}`} data-testid={`recursos-abrir-${id}`}>
          <span className="pl-escudo" aria-hidden>{escudo}</span>
          <span><small>{sobre}</small><strong>{titulo}</strong><Cuentas lista={lista} /></span>
          <ChevronDown aria-hidden />
        </button>
      </h2>
      <div id={`recursos-${id}`} hidden={!abierta} className="pl-dentro">{abierta && children}</div>
    </section>
  );
}

export default function AcademiaRecursos() {
  const estado = useAcademiaEstado();
  const q = useQuery<RecursosAcademia, ErrorAcademia>({ queryKey: ["academia", "recursos"], queryFn: () => pedir("GET", "/api/academia/recursos"), retry: false, staleTime: 10 * 60_000 });
  useTituloAcademia("Recursos de estudio");
  const search = useSearch();
  const inicial = useMemo(() => new URLSearchParams(search), []); // eslint-disable-line react-hooks/exhaustive-deps
  const materia = new URLSearchParams(search).get("materia");
  const [texto, setTexto] = useState(inicial.get("q") ?? "");
  const [tipo, setTipo] = useState<TipoRecurso | null>(() => TIPOS.find((t) => t.id === inicial.get("tipo"))?.id ?? null);
  /** La banda abierta: un nivel o las especialidades. `undefined`: la del alumno (o la primera). */
  const [abierta, setAbierta] = useState<string | null | undefined>(() => (/^([1-5]|especialidades)$/.test(inicial.get("ver") ?? "") ? inicial.get("ver")! : undefined));
  const [esp, setEsp] = useState<EspecialidadId | null>(null);
  const [cuantas, setCuantas] = useState(DE_UNA_VEZ);
  const [viendo, setViendo] = useState<RecursoListado | null>(null);

  useEffect(() => {
    const p = new URLSearchParams();
    if (texto.trim()) p.set("q", texto.trim());
    if (tipo) p.set("tipo", tipo);
    if (abierta && !materia) p.set("ver", abierta);
    if (materia) p.set("materia", materia);
    const url = `/academia/recursos${p.toString() ? `?${p}` : ""}`;
    if (url !== window.location.pathname + window.location.search) window.history.replaceState(window.history.state, "", url);
  }, [texto, tipo, abierta, materia]);
  useEffect(() => setCuantas(DE_UNA_VEZ), [texto, tipo]);

  const e = estado.data;
  const ts = useMemo(() => terminos(texto), [texto]);
  const plan = useMemo<EnPlan[]>(() => (e ? [...e.niveles, ...e.especialidades].flatMap((x) => x.materias.map((m, i) => ({ m, numero: i + 1 }))) : []), [e]);
  const porId = useMemo(() => new Map(plan.map((x) => [x.m.id, x])), [plan]);
  const todos = q.data?.recursos ?? [];
  const visibles = useMemo(
    () =>
      todos.filter(
        (r) =>
          (!materia || r.materia.id === materia) &&
          (!tipo || r.tipo === tipo) &&
          (!ts.length || contieneTodos([r.titulo, r.fuente, r.materia.titulo, r.leccion?.titulo ?? "", r.materia.lugar].join("\n"), ts)),
      ),
    [todos, materia, tipo, ts],
  );
  /** Por materia, en el orden del plan de estudios (el del servidor). */
  const grupos = useMemo(() => {
    const g = new Map<string, Grupo>();
    for (const r of visibles) {
      const x = porId.get(r.materia.id);
      if (!x) continue;
      if (!g.has(x.m.id)) g.set(x.m.id, { ...x, lista: [] });
      g.get(x.m.id)!.lista.push(r);
    }
    return [...g.values()];
  }, [visibles, porId]);

  if (q.isLoading || estado.isLoading) return <Cargando />;
  if (q.error?.status === 403 || estado.error?.status === 403) return <PantallaCerrada mensaje={(q.error ?? estado.error)!.message} />;
  if (!q.data || !e) {
    return (
      <PaginaCerrada icono={SearchX} titulo="No se pudieron cargar los recursos" mensaje="Revisa tu conexión e inténtalo otra vez." volver={{ a: "/academia/catalogo", texto: "Catálogo" }}>
        <button type="button" className="sa-boton" onClick={() => { void q.refetch(); void estado.refetch(); }}><span>Intentar otra vez</span></button>
      </PaginaCerrada>
    );
  }

  const inscrito = estaInscrito(e);
  const actual = nivelActual(e);
  const una = materia ? porId.get(materia) ?? null : null;
  const estudia = inscrito ? loQueEstudia(e, plan) : [];
  // quien todavía no estudia ninguna ve los de las materias que puede empezar
  const primeras = plan.filter((x) => x.m.estado === "disponible" && x.m.nivel === (inscrito ? actual?.n ?? 1 : 1)).map((x) => ({ id: x.m.id, leccion: 1 }));
  const ahora = una || ts.length ? [] : recursosParaAhora(todos.filter((r) => videoDeYoutube(r.url)), estudia.length ? estudia : primeras);
  const deBase = materia ? todos.filter((r) => r.materia.id === materia) : todos;
  const abiertaYa = abierta === undefined ? String(actual?.n ?? 1) : abierta;
  const tocar = (id: string) => setAbierta(abiertaYa === id ? null : id);
  const quitarTodo = () => { setTexto(""); setTipo(null); };

  /** Después del video: a su lección, si la puede leer; si no, a su materia. */
  const destinoDe = (r: RecursoListado) => {
    const m = porId.get(r.materia.id)?.m;
    const puede = m && r.leccion && (m.estado === "en-curso" || m.estado === "aprobada" || esLeccionPublica(m.nivel, r.leccion.n - 1));
    return puede ? { href: `/academia/leccion/${r.leccion!.id}`, texto: `Ir a la lección ${r.leccion!.n}` } : { href: `/academia/materia/${r.materia.id}`, texto: "Ver la materia" };
  };
  const sigueDe = (r: RecursoListado) => {
    const videos = todos.filter((x) => x.materia.id === r.materia.id && videoDeYoutube(x.url));
    return videos[videos.findIndex((x) => x.url === r.url) + 1] ?? null;
  };
  const Lista = ({ lista }: { lista: Grupo[] }) => (
    <ul className="sa-lista">{lista.map((g) => <GrupoMateria key={g.m.id} m={g.m} numero={g.numero} lista={g.lista} alVer={setViendo} />)}</ul>
  );
  const deEspecialidades = grupos.filter((g) => g.m.especialidad);
  const espAbierta = e.especialidades.find((x) => x.id === esp) ?? null;

  return (
    <Layout>
      <div className="sa campus-pagina mx-auto max-w-5xl px-4 pb-16 pt-6" data-nivel={una ? una.m.nivel ?? 0 : inscrito ? actual?.n ?? 0 : 0} data-esp={una?.m.especialidad} data-testid="pagina-recursos">
        {una ? <Volver a={`/academia/materia/${una.m.id}`} texto="La materia" /> : <Volver a={inscrito ? "/academia/salon" : "/academia/catalogo"} texto={inscrito ? "Mi salón" : "Catálogo"} />}

        <header className="sa-hero pl-hero">
          {una && <span className="sa-ante">Recursos de estudio</span>}
          <h1 tabIndex={-1} data-testid="recursos-titulo">{una ? una.m.titulo : "Recursos de estudio"}</h1>
          <p>{una ? "Lo que acompaña a sus lecciones, en orden." : "Videos, lecturas y guías escogidos para cada materia."}</p>
          {!una && <BuscadorDePortada id="recursos-buscar" etiqueta="Buscar un video, una lectura, una materia o una lección" ayuda="Video, lectura o materia" texto={texto} alEscribir={setTexto} />}
        </header>

        <div className="re-tipos" role="group" aria-label="Tipo de recurso">
          {TIPOS.filter((t) => deBase.some((r) => r.tipo === t.id)).map((t) => {
            const I = ICONO_RECURSO[t.id];
            return (
              <button key={t.id} type="button" className="re-tipo" aria-pressed={tipo === t.id} onClick={() => setTipo(tipo === t.id ? null : t.id)} data-testid={`recursos-tipo-${t.id}`}>
                <I aria-hidden /> <strong>{deBase.filter((r) => r.tipo === t.id).length}</strong> <span>{t.texto}</span>
              </button>
            );
          })}
        </div>

        {ahora.length > 0 && (!tipo || tipo === "video") && (
          <section aria-labelledby="recursos-ahora" data-testid="recursos-ahora">
            <TituloSalon id="recursos-ahora">{estudia.length ? "Para lo que estudias ahora" : "Para empezar"}</TituloSalon>
            <div className="re-tira">{ahora.map((r) => <TarjetaVideo key={r.url} r={r} alVer={setViendo} />)}</div>
          </section>
        )}

        {una ? (
          grupos.length ? (
            <ul className="sa-tarjeta sa-lista mt-4" data-testid="recursos-materia">
              <GrupoMateria m={una.m} numero={una.numero} lista={grupos[0].lista} fija alVer={setViendo} />
            </ul>
          ) : (
            <div className="sa-vacio mt-4"><p>Esta materia no tiene recursos de ese tipo.</p><button type="button" className="sa-boton mt-4" onClick={quitarTodo}><span>Ver todos sus recursos</span></button></div>
          )
        ) : ts.length > 0 ? (
          <section aria-label="Lo que encontramos">
            <p className="pl-hallado" aria-live="polite" data-testid="recursos-total">
              {visibles.length === 1 ? `1 recurso con «${texto.trim()}»` : visibles.length ? `${visibles.length} recursos con «${texto.trim()}»` : `Nada con «${texto.trim()}»`}
            </p>
            {grupos.length ? (
              <>
                <div className="pl-hallados" data-testid="recursos-resultados">
                  {grupos.slice(0, cuantas).map((g, k) => (
                    <ul key={`${g.m.id}-${texto}`} className="sa-tarjeta re-resultado"><GrupoMateria m={g.m} numero={g.numero} lista={g.lista} ts={ts} abiertaAlEntrar={k < 4} alVer={setViendo} /></ul>
                  ))}
                </div>
                {grupos.length > cuantas && <button type="button" className="sa-boton mx-auto mt-4" data-tono="suave" onClick={() => setCuantas((c) => c + DE_UNA_VEZ)} data-testid="recursos-ver-mas"><span>{`Ver ${Math.min(DE_UNA_VEZ, grupos.length - cuantas)} materias más`}</span></button>}
              </>
            ) : (
              <div className="sa-vacio" data-testid="recursos-vacio">
                <SearchX className="mx-auto mb-3 h-9 w-9 text-ac-tenue" aria-hidden />
                <p>Prueba con otra palabra, por ejemplo oración, Romanos o liderazgo.</p>
                <button type="button" className="sa-boton mt-4" onClick={quitarTodo}><span>Ver todos los recursos</span></button>
              </div>
            )}
          </section>
        ) : (
          <section aria-labelledby="recursos-todos">
            <TituloSalon id="recursos-todos">Todo el plan de estudios</TituloSalon>
            <div className="pl-niveles !mt-0" data-testid="recursos-plan">
              {e.niveles.map((n) => {
                const suyos = grupos.filter((g) => g.m.nivel === n.n);
                if (!suyos.length) return null;
                return (
                  <Banda key={n.n} id={String(n.n)} nivel={n.n} escudo={n.n} sobre={`Nivel ${n.n}`} titulo={n.nombre} lista={suyos.flatMap((g) => g.lista)} abierta={abiertaYa === String(n.n)} alTocar={() => tocar(String(n.n))}>
                    <Lista lista={suyos} />
                  </Banda>
                );
              })}
              {deEspecialidades.length > 0 && (
                <Banda id="especialidades" escudo={<Layers />} sobre="Para servir en un área" titulo="Especialidades" lista={deEspecialidades.flatMap((g) => g.lista)} abierta={abiertaYa === "especialidades"} alTocar={() => tocar("especialidades")}>
                  <div className="re-esps" role="group" aria-label="Elige una especialidad">
                    {e.especialidades.filter((x) => deEspecialidades.some((g) => g.m.especialidad === x.id)).map((x) => (
                      <button key={x.id} type="button" className="re-esp" data-esp={x.id} aria-pressed={esp === x.id} onClick={() => setEsp(esp === x.id ? null : x.id)} data-testid={`recursos-esp-${x.id}`}>
                        <IconoEspecialidad id={x.id} /> <span>{x.nombre}</span>
                      </button>
                    ))}
                  </div>
                  {espAbierta && <Lista lista={deEspecialidades.filter((g) => g.m.especialidad === espAbierta.id)} />}
                </Banda>
              )}
            </div>
          </section>
        )}

        <div className="pl-otras">
          {una && (
            <Link href="/academia/recursos" className="sa-aviso" data-testid="recursos-de-todas">
              <i aria-hidden><Library /></i>
              <span>Los recursos de todas las materias<small>Con su buscador, por niveles y especialidades.</small></span>
              <ChevronRight aria-hidden />
            </Link>
          )}
          <Link href="/biblioteca" className="sa-aviso" data-testid="recursos-biblioteca">
            <i aria-hidden><BookMarked /></i>
            <span>La Biblioteca<small>La Biblia completa para leer, buscar y resaltar.</small></span>
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
      {viendo && <VentanaVideo r={viendo} sigue={sigueDe(viendo)} destino={destinoDe(viendo)} alVer={setViendo} alCerrar={() => setViendo(null)} />}
    </Layout>
  );
}
