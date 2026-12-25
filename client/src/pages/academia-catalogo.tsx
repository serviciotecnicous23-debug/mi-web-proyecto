// El catálogo de la academia (/academia/catalogo; rehecho el 25-dic-2026): los cinco niveles en bandas de su color, las
// doce especialidades y, para el alumno, «Las mías». El buscador encuentra también las lecciones, los versículos de
// memoria y los autores de la bibliografía (sin importar tildes ni mayúsculas, shared/buscar-texto.ts) y la lección que
// encuentra se abre de una vez. La vista y la búsqueda quedan en la dirección, así el enlace se puede compartir y al
// volver sigue igual: ?ver=especialidades, ?ver=mias, ?ver=2 (el Nivel 2 abierto) y ?q=oración.
// Las materias llegan con el estado de la academia y lo que encuentra el buscador, con /api/academia/buscador: la página
// no carga el catálogo (shared/academia.ts).
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearch } from "wouter";
import { BookOpenText, ChevronRight, Compass, GraduationCap, Layers, Library, Loader2, PlayCircle, ScrollText, Search, SearchX, Video, X } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { ESPECIALIDAD_IDS, type AcademiaEstado, type BuscadorMateria, type MateriaResumen } from "@shared/academia-base";
import { contieneAlguno, contieneTodos, marcar, terminos } from "@shared/buscar-texto";
import { useAcademiaEstado, useBuscadorAcademia } from "@/components/academia/api";
import { BotonMateria, estaInscrito } from "@/components/academia/boton-materia";
import { MenuAcademia } from "@/components/academia/menu-academia";
import { ListaEspecialidades } from "@/components/academia/plan/especialidad";
import { CaraMateria, FilaAprobada, FilaEnCurso, nivelQueFalta } from "@/components/academia/plan/fila-materia";
import { BandaNivel } from "@/components/academia/plan/nivel";
import { loQueToca, nivelActual } from "@/components/academia/salon/mapa-niveles";
import { MedallaNota } from "@/components/academia/salon/piezas";
import { Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { Volver } from "@/components/volver";
import { registroUrl } from "@/lib/login-redirect";

type Vista = "niveles" | "especialidades" | "mias";

/** Lo que dice la dirección. Los enlaces de antes siguen valiendo (?ver=pastoral, ?estado=aprobada). */
function deLaDireccion(p: URLSearchParams): { vista: Vista; nivel: number | null } {
  const ver = p.get("ver") ?? "";
  if (/^[1-5]$/.test(ver)) return { vista: "niveles", nivel: Number(ver) };
  if (ver === "especialidades" || (ESPECIALIDAD_IDS as readonly string[]).includes(ver)) return { vista: "especialidades", nivel: null };
  if (ver === "mias" || ["en-curso", "aprobada"].includes(p.get("estado") ?? "")) return { vista: "mias", nivel: null };
  return { vista: "niveles", nivel: null };
}

/** Una materia y su lugar en el plan (su nivel o su especialidad). */
type EnPlan = { m: MateriaResumen; numero: number; lugar: string; /** Para buscar: el nombre de su nivel o de su especialidad. */ grupo: string; orden: number };
function planDe(e: AcademiaEstado): EnPlan[] {
  const lista = [
    ...e.niveles.flatMap((n) => n.materias.map((m, i) => ({ m, numero: i + 1, lugar: `Nivel ${n.n}`, grupo: `Nivel ${n.n} ${n.nombre}` }))),
    ...e.especialidades.flatMap((x) => x.materias.map((m, i) => ({ m, numero: i + 1, lugar: x.nombre, grupo: `Especialidad ${x.nombre}` }))),
  ];
  return lista.map((x, orden) => ({ ...x, orden }));
}

/** Lo que la búsqueda encontró en la materia, con sus puntos para ordenar por relevancia. */
type Hallada = { en: EnPlan; lecciones: { n: number; titulo: string }[]; memoria: string | null; libro: BuscadorMateria["libros"][number] | null; puntos: number };
function buscarEn(b: BuscadorMateria | undefined, en: EnPlan, ts: string[]): Hallada | null {
  const { m, grupo } = en;
  const libros = b?.libros ?? [];
  const campos = [
    m.titulo, m.resumen, grupo, b?.base ?? "", b?.memoria ?? "", m.antes ?? "", b?.proposito ?? "",
    ...(b?.lecciones ?? []),
    ...libros.map((l) => `${l.autor} ${l.titulo}`),
  ];
  if (!contieneTodos(campos.join("\n"), ts)) return null;
  const lecciones = (b?.lecciones ?? []).map((titulo, i) => ({ n: i + 1, titulo })).filter((l) => contieneAlguno(l.titulo, ts));
  const memoria = b?.memoria && contieneAlguno(b.memoria, ts) ? b.memoria : null;
  const libro = libros.find((l) => contieneAlguno(`${l.autor} ${l.titulo}`, ts)) ?? null;
  // primero lo que lo dice en el título, después en sus lecciones, su versículo, su resumen, su bibliografía y sus pasajes
  const puntos =
    (contieneTodos(m.titulo, ts) ? 100 : contieneAlguno(m.titulo, ts) ? 40 : 0) +
    15 * Math.min(lecciones.length, 4) +
    (memoria ? 10 : 0) +
    (contieneAlguno(m.resumen, ts) ? 8 : 0) +
    (libro ? 5 : 0) +
    (b?.base && contieneAlguno(b.base, ts) ? 3 : 0);
  return { en, lecciones: lecciones.slice(0, 3), memoria, libro, puntos };
}

/** El texto con lo encontrado resaltado. */
const Marcado = ({ texto, ts }: { texto: string; ts: string[] }) => (
  <>{marcar(texto, ts).map((p, i) => (p.m ? <mark key={i}>{p.t}</mark> : <span key={i}>{p.t}</span>))}</>
);

/** Una materia encontrada: dónde está, lo que coincide (cada lección se abre) y su botón. */
function Encontrada({ e, x, ts }: { e: AcademiaEstado; x: Hallada; ts: string[] }) {
  const { m, numero, lugar } = x.en;
  const falta = m.estado === "disponible" ? nivelQueFalta(e, m) : null;
  const cerrada = m.estado === "en-preparacion" || !!falta;
  return (
    <li className="sa-tarjeta pl-res" data-nivel={m.nivel ?? undefined} data-esp={m.especialidad} data-testid={`catalogo-materia-${m.id}`}>
      <Link href={`/academia/materia/${m.id}`} className="pl-res-materia">
        <CaraMateria m={m} numero={numero} cerrada={cerrada} />
        <span>
          <small><span>{lugar}</span>{falta ? <> · <span>{`Se abre con el Nivel ${falta}`}</span></> : null}</small>
          <strong><Marcado texto={m.titulo} ts={ts} /></strong>
        </span>
        {m.estado === "aprobada" && <MedallaNota nota={m.nota} medalla={m.medalla} />}
        <ChevronRight aria-hidden />
      </Link>
      {(x.lecciones.length > 0 || x.memoria || x.libro) && (
        <ul className="pl-halladas" data-testid="catalogo-coincide">
          {x.lecciones.map((l) => (
            <li key={l.n}>
              <Link href={`/academia/leccion/${m.id}-${l.n}`} data-testid={`catalogo-leccion-${m.id}-${l.n}`}>
                <PlayCircle aria-hidden /> <span><small>{`Lección ${l.n}`}</small><br /><Marcado texto={l.titulo} ts={ts} /></span>
              </Link>
            </li>
          ))}
          {x.memoria && <li><span><ScrollText aria-hidden /> <span><small>Versículo de memoria</small><br /><Marcado texto={x.memoria} ts={ts} /></span></span></li>}
          {x.libro && <li><span><Library aria-hidden /> <span><small>Bibliografía</small><br /><Marcado texto={`${x.libro.autor}, ${x.libro.titulo}`} ts={ts} /></span></span></li>}
        </ul>
      )}
      {!cerrada && m.estado !== "aprobada" && <div className="flex justify-end px-1.5 pb-1.5"><BotonMateria m={m} e={e} className="sa-boton" /></div>}
    </li>
  );
}

/** «Las mías»: las que lleva empezadas, con su botón para seguir, y las aprobadas con su medalla. */
function LasMias({ e, plan }: { e: AcademiaEstado; plan: EnPlan[] }) {
  const [vista, setVista] = useState<string | null>(null);
  const enCurso = plan.filter((x) => x.m.estado === "en-curso");
  const aprobadas = plan.filter((x) => x.m.estado === "aprobada").reverse();
  const toca = loQueToca(e);
  if (!enCurso.length && !aprobadas.length) {
    return (
      <div className="sa-vacio mt-4" data-testid="catalogo-sin-materias">
        <p>Todavía no te has inscrito en ninguna materia.</p>
        {toca && <Link href={toca.href} className="sa-boton mt-4"><span>{toca.texto}</span></Link>}
      </div>
    );
  }
  return (
    <>
      {enCurso.length > 0 && (
        <section aria-labelledby="mias-en-curso">
          <div className="sa-titulo !mt-5"><h2 id="mias-en-curso">En curso</h2></div>
          <ul className="sa-tarjeta sa-lista">
            {enCurso.map(({ m, numero, lugar }) => (
              <FilaEnCurso key={m.id} m={m} numero={numero} lugar={lugar} abierta={vista === m.id} alAbrir={() => setVista((v) => (v === m.id ? null : m.id))} />
            ))}
          </ul>
        </section>
      )}
      {aprobadas.length > 0 && (
        <section aria-labelledby="mias-aprobadas">
          <div className="sa-titulo">
            <h2 id="mias-aprobadas">Aprobadas</h2>
            <Link href="/academia/expediente" className="sa-ver"><span>Ver mis notas</span> <ChevronRight aria-hidden /></Link>
          </div>
          <ul className="sa-tarjeta sa-lista pl-lista-dos">
            {aprobadas.map(({ m, numero, lugar }) => <FilaAprobada key={m.id} m={m} numero={numero} lugar={lugar} />)}
          </ul>
        </section>
      )}
    </>
  );
}

export default function AcademiaCatalogo() {
  const q = useAcademiaEstado();
  useTituloAcademia("Catálogo de materias");
  const search = useSearch();
  // la vista y la búsqueda salen de la dirección al entrar, y la dirección las sigue (sin llenar el historial)
  const inicial = useMemo(() => {
    const p = new URLSearchParams(search);
    return { ...deLaDireccion(p), texto: p.get("q") ?? "" };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [texto, setTexto] = useState(inicial.texto);
  const [vista, setVista] = useState<Vista>(inicial.vista);
  /** El nivel abierto; `undefined`: el del alumno (o el primero). */
  const [abierto, setAbierto] = useState<number | null | undefined>(inicial.nivel ?? undefined);
  const entrada = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const p = new URLSearchParams();
    if (texto.trim()) p.set("q", texto.trim());
    if (vista !== "niveles") p.set("ver", vista);
    else if (abierto) p.set("ver", String(abierto));
    const url = `/academia/catalogo${p.toString() ? `?${p}` : ""}`;
    if (url !== window.location.pathname + window.location.search) window.history.replaceState(window.history.state, "", url);
  }, [texto, vista, abierto]);

  // «/» lleva al buscador (como en los sitios profesionales), salvo que se esté escribiendo en otro lado
  useEffect(() => {
    const alTeclear = (ev: KeyboardEvent) => {
      if (ev.key !== "/" || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const t = ev.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable='true']")) return;
      ev.preventDefault();
      entrada.current?.focus();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, []);

  const e = q.data;
  const ts = useMemo(() => terminos(texto), [texto]);
  const plan = useMemo(() => (e ? planDe(e) : []), [e]);
  // lo que encuentra el buscador se pide al ir a buscar (al tocar el buscador, o con una búsqueda en la dirección): quien
  // solo mira el catálogo no lo baja. Una búsqueda antes de que llegue espera un momento (si no llega, busca sin él).
  const [quiereBuscar, setQuiereBuscar] = useState(false);
  const buscador = useBuscadorAcademia(quiereBuscar || ts.length > 0);
  const buscando = ts.length > 0 && buscador.isLoading;
  const halladas = useMemo(
    () => (ts.length ? plan.map((x) => buscarEn(buscador.data?.[x.m.id], x, ts)).filter((x): x is Hallada => !!x).sort((a, b) => b.puntos - a.puntos || a.en.orden - b.en.orden) : []),
    [plan, ts, buscador.data],
  );

  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403 || !e) return <PantallaCerrada mensaje={q.error?.message} />;

  const inscrito = estaInscrito(e);
  const actual = nivelActual(e);
  const nivelAbierto = abierto === undefined ? actual?.n ?? 1 : abierto;
  const lecciones = plan.reduce((a, x) => a + x.m.lecciones, 0);
  const mias = plan.filter((x) => x.m.estado === "en-curso" || x.m.estado === "aprobada").length;
  const partes: { id: Vista; texto: string; n: number }[] = [
    { id: "niveles", texto: "Niveles", n: e.niveles.length },
    { id: "especialidades", texto: "Especialidades", n: e.especialidades.length },
    ...(inscrito ? [{ id: "mias" as const, texto: "Las mías", n: mias }] : []),
  ];
  const ver = partes.some((p) => p.id === vista) ? vista : "niveles";
  const borrar = () => {
    setTexto("");
    entrada.current?.focus();
  };

  return (
    <Layout>
      <div className="sa campus-pagina mx-auto max-w-5xl px-4 pb-16 pt-6" data-nivel={inscrito ? actual?.n ?? 0 : 0} data-testid="pagina-catalogo">
        <Volver a={inscrito ? "/academia/salon" : "/academia"} texto={inscrito ? "Mi salón" : "Academia"} />
        <MenuAcademia actual="materias" className="mt-3" />

        <header className="sa-hero pl-hero">
          <h1 tabIndex={-1} data-testid="catalogo-titulo">Catálogo de materias</h1>
          <p><span>{`${plan.length} materias`}</span> · <span>{`${lecciones} lecciones`}</span></p>
          <div className="pl-buscar">
            <label htmlFor="catalogo-buscar" className="sr-only">Buscar una materia, una lección, un versículo o un autor</label>
            <Search aria-hidden />
            <input
              ref={entrada}
              id="catalogo-buscar"
              type="search"
              value={texto}
              onChange={(ev) => setTexto(ev.target.value)}
              onFocus={() => setQuiereBuscar(true)}
              onKeyDown={(ev) => { if (ev.key === "Escape" && texto) { ev.preventDefault(); setTexto(""); } }}
              placeholder="Materia, lección o versículo"
              autoComplete="off"
              enterKeyHint="search"
              maxLength={80}
              data-testid="catalogo-buscar"
            />
            {texto ? (
              <button type="button" onClick={borrar} aria-label="Borrar la búsqueda" data-testid="catalogo-borrar"><X aria-hidden /></button>
            ) : (
              <kbd aria-hidden>/</kbd>
            )}
          </div>
        </header>

        {ts.length > 0 ? (
          <section aria-label="Lo que encontramos">
            <p className="pl-hallado" aria-live="polite" data-testid="catalogo-total">
              {buscando ? "Buscando…" : halladas.length === 1 ? `1 materia con «${texto.trim()}»` : halladas.length ? `${halladas.length} materias con «${texto.trim()}»` : `Nada con «${texto.trim()}»`}
            </p>
            {buscando ? (
              <div className="grid place-items-center py-14" data-testid="catalogo-buscando"><Loader2 className="h-8 w-8 animate-spin text-ac-fuego" aria-hidden /></div>
            ) : halladas.length ? (
              <ul className="pl-hallados" data-testid="catalogo-resultados">
                {halladas.map((x) => <Encontrada key={x.en.m.id} e={e} x={x} ts={ts} />)}
              </ul>
            ) : (
              <div className="sa-vacio" data-testid="catalogo-vacio">
                <SearchX className="mx-auto mb-3 h-9 w-9 text-ac-tenue" aria-hidden />
                <p>Prueba con otra palabra, por ejemplo oración, profetas, Romanos o Pearlman.</p>
                <button type="button" className="sa-boton mt-4" onClick={borrar}><span>Ver todas las materias</span></button>
              </div>
            )}
          </section>
        ) : (
          <>
            <div className="sa-segmentos pl-partes" role="tablist" aria-label="Las materias">
              {partes.map((p) => (
                <button key={p.id} type="button" role="tab" id={`parte-${p.id}`} aria-selected={ver === p.id} aria-controls="catalogo-parte" onClick={() => setVista(p.id)} data-testid={`catalogo-ver-${p.id}`}>
                  <span>{p.texto}</span> <small>{p.n}</small>
                </button>
              ))}
            </div>
            <div id="catalogo-parte" role="tabpanel" aria-labelledby={`parte-${ver}`}>
              {ver === "niveles" ? (
                <div className="pl-niveles" data-testid="catalogo-niveles">
                  {e.niveles.map((n) => (
                    <BandaNivel key={n.n} e={e} n={n} aqui={n.n === actual?.n} abierta={nivelAbierto === n.n} alTocar={() => setAbierto(nivelAbierto === n.n ? null : n.n)} />
                  ))}
                </div>
              ) : ver === "especialidades" ? (
                <div className="mt-3.5"><ListaEspecialidades e={e} /></div>
              ) : (
                <LasMias e={e} plan={plan} />
              )}
            </div>
          </>
        )}

        <div className="pl-otras">
          {!e.conSesion && (
            <div className="sa-aviso" data-boton>
              <i aria-hidden><GraduationCap /></i>
              <span>Estudiar es gratis<small>Crea tu cuenta, llena tu ficha y empieza hoy tu primera materia.</small></span>
              <a href={registroUrl(enlaceInscripcion())} className="sa-boton" data-testid="catalogo-inscribirme"><span>Inscribirme gratis</span></a>
            </div>
          )}
          {inscrito && !mias && (
            <Link href="/academia/diagnostico" className="sa-aviso">
              <i aria-hidden><Compass /></i>
              <span>¿No sabes por cuál empezar?<small>La prueba diagnóstica te lo dice en media hora.</small></span>
              <ChevronRight aria-hidden />
            </Link>
          )}
          <Link href="/academia/recursos" className="sa-aviso" data-testid="catalogo-recursos">
            <i aria-hidden><Video /></i>
            <span>Recursos de estudio<small>Los videos, las lecturas y las guías de todas las materias.</small></span>
            <ChevronRight aria-hidden />
          </Link>
        </div>
      </div>
    </Layout>
  );
}
