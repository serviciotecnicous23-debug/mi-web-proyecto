// La portada de la Academia Avivando el Fuego (docs/academia.md), para quien todavía no estudia: quien ya está inscrito
// entra a su salón (/academia/salon, desde el 13-dic-2026) y llega aquí solo con ?portada=1. Desde el 22-dic-2026 va en
// este orden, por pedido de Luis («lo primero que vean sea en dónde acceder, cómo inscribirse, sepan dónde buscar… la
// información que va a adquirir y en qué se va a preparar»):
// - qué es la academia y el botón dorado (inscribirse, o entrar a su salón), en la primera pantalla del teléfono;
// - «Empieza en 3 pasos», con el paso en que va;
// - el buscador y el plan de estudios: cada nivel plegado, el suyo abierto, y cada materia con lo que trae y su botón;
// - «Especialidades», plegadas, y «Cómo se estudia y se evalúa».
// Es solo para estudiar: la administración de la academia se abre desde el panel de administración de la web.
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Link, Redirect, useLocation, useSearch } from "wouter";
import { ArrowRight, Award, BellRing, BookOpen, CheckCircle2, ChevronDown, Compass, GraduationCap, IdCard, Layers, ListChecks, PenLine, ScrollText, Search, Timer, Star } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import { APRUEBA, HONORES, LEMA, NOMBRE_ACADEMIA, PACTOS, type AcademiaEstado, type MateriaResumen } from "@shared/academia-base";
import { FotoActor } from "@/components/academia/actor";
import { pedirMateria, useAcademiaEstado } from "@/components/academia/api";
import { MisAsignacionesPortada } from "@/components/academia/asignaciones";
import { BuscarAcademia } from "@/components/academia/buscar-academia";
import { GuiaCampus, PatioAcademia } from "@/components/academia/campus";
import { EmblemaAcademia } from "@/components/academia/emblema";
import { IconoCampus } from "@/components/academia/iconos-campus";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { FichaMateria, GuiaDice } from "@/components/academia/materia-a-la-vista";
import { TarjetaAcompanados } from "@/components/academia/mentores";
import { PestanasClases } from "@/components/academia/pestanas-clases";
import { nivelActual, nivelCerrado } from "@/components/academia/salon/mapa-niveles";
import { AvisoVistaPrevia, BarraAvance, Cargando, ChipEstado, NotaMedalla, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";

type Nivel = AcademiaEstado["niveles"][number];

const estaInscrito = (e: AcademiaEstado) => !!e.matricula && !!e.ficha;

/** El botón de una materia: inscribirse (si faltan la cuenta o la ficha, pasa por ahí y vuelve a esta materia) o seguirla. */
function BotonMateria({ m, e }: { m: MateriaResumen; e: AcademiaEstado }) {
  const { inscribir, ocupada } = useInscribirme();
  const materia = `/academia/materia/${m.id}`;
  const datos = { className: "campus-inscribir", "data-testid": `materia-inscribirme-${m.id}` };
  if (m.estado === "en-curso" || m.estado === "aprobada") return <Link href={materia} {...datos}>{m.estado === "en-curso" ? "Seguir" : "Ver"}</Link>;
  if (!e.conSesion) return <a href={registroUrl(enlaceInscripcion(materia))} {...datos}>Inscribirme</a>;
  if (!estaInscrito(e)) return <Link href={enlaceInscripcion(materia)} {...datos}>Inscribirme</Link>;
  return <button type="button" onClick={() => void inscribir(m, true)} disabled={!!ocupada} {...datos}>{ocupada ? "Inscribiendo…" : "Inscribirme"}</button>;
}

/** El título de cada parte de la portada. */
function Seccion({ id, antetitulo, titulo, texto, children, className = "" }: { id?: string; antetitulo: string; titulo: string; texto?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`max-w-6xl mx-auto px-4 py-10 md:py-12 scroll-mt-24 ${className}`}>
      <p className="data-label text-ac-pri-texto">{antetitulo}</p>
      <h2 className="titulo-academia text-3xl md:text-4xl mt-1">{titulo}</h2>
      {texto && <p className="text-muted-foreground mt-2 max-w-3xl">{texto}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

// ---------------------------------------------------------------- el plan de estudios

function NivelPlegable({ n, e, abiertoAlInicio }: { n: Nivel; e: AcademiaEstado; abiertoAlInicio: boolean }) {
  const [abierto, setAbierto] = useState(abiertoAlInicio);
  const cerrado = nivelCerrado(e.niveles, n.n);
  const disponibles = n.materias.filter((m) => m.estado !== "en-preparacion").length;
  const aprobadas = n.materias.filter((m) => m.estado === "aprobada").length;
  const estado = n.cierre?.completado
    ? { texto: "Completado", clase: "bg-ac-bien-f" }
    : !disponibles
      ? { texto: "En preparación", clase: "bg-muted" }
      : aprobadas
        ? { texto: `${aprobadas} de ${n.materias.length} aprobadas`, clase: "bg-ac-pri-suave" }
        : cerrado
          ? { texto: `Después del Nivel ${n.n - 1}`, clase: "bg-muted" }
          : { texto: "Abierto", clase: "bg-ac-pri-suave" };
  const documento = n.recibe.toLowerCase().startsWith("diplomado") ? "diplomado" : n.recibe.toLowerCase().startsWith("diploma") ? "diploma" : "certificado";
  return (
    <div className="glass-card overflow-hidden campus-nivel" data-testid={`nivel-${n.n}`}>
      <button type="button" onClick={() => setAbierto(!abierto)} className="w-full text-left p-5 flex flex-col md:flex-row md:items-center gap-3" aria-expanded={abierto} data-testid={`nivel-${n.n}-abrir`}>
        <span className="campus-insignia" aria-hidden>{n.n}</span>
        <span className="flex-1 min-w-0">
          <span className="data-label">Nivel {n.n} · {n.para}</span>
          <span className="block font-display text-xl md:text-2xl font-bold mt-1">{n.nombre}</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground mt-1">
            <span className="inline-flex items-center gap-1"><Award className="w-4 h-4 text-ac-fuego" /> {n.recibe}</span>
            <span className="inline-flex items-center gap-1"><Timer className="w-4 h-4" /> {n.ritmo}</span>
            <span className="inline-flex items-center gap-1"><BookOpen className="w-4 h-4" /> {n.materias.length} materias</span>
          </span>
        </span>
        <span className="flex items-center gap-3 shrink-0">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${estado.clase}`}>{estado.texto}</span>
          <span className="inline-flex items-center gap-1 text-sm text-ac-pri-texto">
            {abierto ? "Ocultar" : "Ver las materias"} <ChevronDown className={`w-4 h-4 transition ${abierto ? "rotate-180" : ""}`} />
          </span>
        </span>
      </button>
      {abierto && (
        <div className="px-5 pb-5 border-t border-border/60 pt-4">
          <p className="text-muted-foreground max-w-3xl mb-4">{n.descripcion}</p>
          {cerrado && <p className="-mt-2 mb-4 text-sm font-semibold text-ac-pri-texto">{cerrado}</p>}
          {e.conSesion && aprobadas > 0 && <div className="mb-4 max-w-md"><BarraAvance valor={aprobadas} de={n.materias.length} etiqueta={`${aprobadas} de ${n.materias.length} materias aprobadas`} /></div>}
          <ul className="campus-lista">
            {n.materias.map((m, i) => (
              <FichaMateria
                key={m.id}
                m={m}
                numero={i + 1}
                apagada={m.estado === "en-preparacion"}
                estado={
                  m.estado === "aprobada" && m.nota != null ? (
                    <span className="mb-1 flex"><NotaMedalla nota={m.nota} medalla={m.medalla} /></span>
                  ) : m.estado !== "disponible" ? (
                    <span className="mb-1 flex"><ChipEstado estado={m.estado} /></span>
                  ) : undefined
                }
                accion={m.estado === "en-preparacion" || (cerrado && m.estado === "disponible") ? undefined : <BotonMateria m={m} e={e} />}
              />
            ))}
          </ul>
          {n.cierre && (
            <Link href={`/academia/nivel/${n.n}`} className="block mt-3" data-testid={`cierre-nivel-${n.n}`}>
              <div className="rounded-xl border border-border p-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:-translate-y-0.5 transition">
                <div className="flex items-center gap-2 font-semibold">
                  {n.cierre.completado ? <GraduationCap className="w-5 h-5 text-ac-bien-b" /> : <ScrollText className="w-5 h-5 text-ac-fuego" />}
                  {n.cierre.completado ? `Nivel ${n.n} completado` : "Cierre del nivel"}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground sm:ml-2">
                  <span className="inline-flex items-center gap-1">{n.cierre.integralAprobado ? <CheckCircle2 className="w-4 h-4 text-ac-bien-b" /> : <ListChecks className="w-4 h-4" />} Examen integral</span>
                  {PACTOS[n.n] ? (
                    <span className="inline-flex items-center gap-1">{n.cierre.pacto ? <CheckCircle2 className="w-4 h-4 text-ac-bien-b" /> : <ListChecks className="w-4 h-4" />} Pacto</span>
                  ) : (
                    <span className="inline-flex items-center gap-1">{n.cierre.completado ? <CheckCircle2 className="w-4 h-4 text-ac-bien-b" /> : <ListChecks className="w-4 h-4" />} Actividades del nivel</span>
                  )}
                </div>
                <span className="sm:ml-auto text-sm text-ac-pri-texto inline-flex items-center gap-1">Ver los requisitos <ArrowRight className="w-4 h-4" /></span>
              </div>
            </Link>
          )}
          {/* (cada requisito en su propio pedazo y la frase de arriba entera: así cada uno se traduce solo) */}
          <p className="text-xs text-muted-foreground mt-3">
            <span>{documento === "diplomado" ? "Para el diplomado:" : documento === "diploma" ? "Para el diploma:" : "Para el certificado:"}</span>{" "}
            {n.requisitos.map((r, k) => (
              <Fragment key={r}>
                {k > 0 && " · "}
                <span>{r}</span>
              </Fragment>
            ))}
            .
          </p>
        </div>
      )}
    </div>
  );
}

function Especialidades({ e }: { e: AcademiaEstado }) {
  const conSesion = e.conSesion;
  const [abierto, setAbierto] = useState(false);
  return (
    <Seccion
      id="especialidades"
      antetitulo="Sin límite"
      titulo="Especialidades"
      texto="Se abren al terminar el Nivel 2 y puedes sacar todas las que quieras. Cada una tiene 5 materias y un trabajo final, y da su certificado de especialidad."
    >
      <Button variant="outline" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} data-guia="especialidades" data-testid="especialidades-abrir">
        <Layers className="w-4 h-4 mr-1.5" /> {abierto ? "Ocultar las especialidades" : `Ver las ${e.especialidades.length} especialidades`}
        <ChevronDown className={`w-4 h-4 ml-1.5 transition ${abierto ? "rotate-180" : ""}`} />
      </Button>
      {abierto && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mt-5">
          {e.especialidades.map((esp) => {
            const listas = esp.materias.filter((m) => m.estado !== "en-preparacion").length;
            const aprobadasEsp = esp.materias.filter((m) => m.estado === "aprobada").length;
            const empezadas = esp.materias.filter((m) => m.estado === "aprobada" || m.estado === "en-curso").length;
            return (
              <div key={esp.id} className="glass-card p-4" data-testid={`especialidad-${esp.id}`}>
                <div className="flex items-center gap-2 mb-1"><Layers className="w-4 h-4 text-ac-fuego" /><h3 className="font-semibold">{esp.nombre}</h3></div>
                <p className="text-sm text-muted-foreground mb-3">{esp.resumen}</p>
                <ul className="space-y-1.5">
                  {esp.materias.map((m) => (
                    <li key={m.id} className="text-sm flex items-start gap-1.5">
                      <span className="text-ac-fuego mt-1">•</span>
                      <Link href={`/academia/materia/${m.id}`} className="min-w-0 hover:underline underline-offset-2" data-testid={`materia-${m.id}`}>
                        <span className={m.estado === "en-preparacion" ? "" : "font-medium"}>{m.titulo}</span>
                        {m.avanzada ? <span className="text-xs text-muted-foreground"> · avanzada</span> : null}{" "}
                        {m.estado !== "en-preparacion" && <ChipEstado estado={m.estado} />}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {!listas ? (
                    <ChipEstado estado="en-preparacion" />
                  ) : conSesion && empezadas ? (
                    <span className="text-xs text-muted-foreground">{aprobadasEsp} de {esp.materias.length} materias aprobadas</span>
                  ) : listas < esp.materias.length ? (
                    <span className="text-xs text-muted-foreground">{listas} de {esp.materias.length} materias abiertas</span>
                  ) : (
                    <span className="text-xs text-muted-foreground">{esp.materias.length} materias y un trabajo final</span>
                  )}
                  {listas > 0 && (
                    <Link href={`/academia/especialidad/${esp.id}`} className="text-sm font-medium text-ac-pri-texto hover:underline underline-offset-2 inline-flex items-center gap-1" data-testid={`especialidad-ver-${esp.id}`}>
                      Ver la especialidad <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </Seccion>
  );
}

/** El botón dorado de la portada: el siguiente paso de quien la mira. Va arriba y otra vez en «Empieza en 3 pasos». */
function BotonEntrada({ e, guia = false }: { e: AcademiaEstado; /** El de arriba es el que señala el recorrido. */ guia?: boolean }) {
  if (estaInscrito(e)) {
    return <Link href="/academia/salon" className="campus-cta" data-testid="academia-entrar-salon"><GraduationCap aria-hidden /> Entrar a mi salón</Link>;
  }
  if (e.conSesion) {
    return (
      <Link href={enlaceInscripcion()} className="campus-cta" data-guia={guia ? "inscribirse" : undefined} data-testid={guia ? "academia-inscribirme" : "pasos-inscribirme"}>
        <IdCard aria-hidden /> {e.matricula ? "Completar mi inscripción" : "Inscribirme en la academia"}
      </Link>
    );
  }
  return (
    <a href={registroUrl(enlaceInscripcion())} className="campus-cta" data-guia={guia ? "entrar" : undefined} data-testid={guia ? "academia-inscribirme" : "pasos-inscribirme"}>
      <IdCard aria-hidden /> Inscribirme gratis
    </a>
  );
}

/** «Empieza en 3 pasos»: la cuenta, la ficha y la primera materia, con el paso en que va marcado. */
function EmpiezaAqui({ e }: { e: AcademiaEstado }) {
  const [, navegar] = useLocation();
  const paso = e.conSesion ? 2 : 1;
  const primera = e.niveles[0]?.materias.find((m) => m.estado !== "en-preparacion");
  const pasos = [
    { titulo: "Crea tu cuenta", texto: "Gratis y en un minuto. Si ya tienes una, entra con ella." },
    { titulo: "Llena tu ficha", texto: "Recibes al instante tu número de matrícula y tu carné." },
    { titulo: "Elige tu primera materia", texto: "Te inscribes con un toque y se abre tu primera lección." },
  ];
  // (la primera lección de cada materia del Nivel 1 se lee sin inscribirse; se busca cuál es al tocar el enlace)
  const probar = async (id: string) => {
    const leccion = await pedirMateria(id).then((d) => d.materia.lecciones[0]?.id, () => undefined);
    navegar(leccion ? `/academia/leccion/${leccion}` : `/academia/materia/${id}`);
  };
  return (
    <section className="campus-empieza" aria-labelledby="empieza-aqui" data-testid="portada-pasos">
      <h2 id="empieza-aqui">Empieza en 3 pasos</h2>
      <ol>
        {pasos.map((p, i) => {
          const n = i + 1;
          return (
            <li key={p.titulo} data-paso={n < paso ? "hecho" : n === paso ? "ahora" : "despues"} aria-current={n === paso ? "step" : undefined}>
              <span className="campus-numero" aria-hidden>{n < paso ? <CheckCircle2 /> : n}</span>
              <div>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="campus-empieza-pie">
        <GuiaDice>
          {!e.conSesion
            ? "Toca el botón dorado: creas tu cuenta y sigues con tu ficha."
            : e.matricula
              ? "Ya tienes tu matrícula. Solo te falta llenar tu ficha: tus certificados llevarán ese nombre."
              : "Ya tienes tu cuenta. Toca el botón dorado y llena tu ficha: son unos 2 minutos."}
        </GuiaDice>
        <BotonEntrada e={e} />
      </div>
      <div className="flex flex-wrap gap-x-5">
        {primera && (
          <button type="button" className="campus-enlace" onClick={() => void probar(primera.id)} data-testid="portada-probar">
            <BookOpen aria-hidden /> Leer una lección sin inscribirme
          </button>
        )}
        {e.conSesion && (
          <Link href="/academia/diagnostico" className="campus-enlace">
            <Compass aria-hidden /> ¿No sabes por dónde empezar? Haz la prueba diagnóstica
          </Link>
        )}
      </div>
    </section>
  );
}

/** Las materias que el alumno esperaba y que ya abrieron. El servidor las manda una sola vez (y deja el aviso en la campana). */
function RecienAbiertas({ lista }: { lista: { id: string; titulo: string }[] }) {
  const [items, setItems] = useState(lista);
  useEffect(() => {
    if (lista.length) setItems((ya) => [...ya, ...lista.filter((x) => !ya.some((y) => y.id === x.id))]);
  }, [lista]);
  if (!items.length) return null;
  return (
    <section className="max-w-6xl mx-auto px-4 pt-6" data-testid="recien-abiertas">
      <div className="glass-card p-4 md:p-5 border border-ac-bien-b/40 flex items-start gap-3" role="status">
        <BellRing className="w-6 h-6 text-ac-bien-t shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold">{items.length === 1 ? "Ya abrió la materia que esperabas" : "Ya abrieron las materias que esperabas"}</p>
          <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
            {items.map((m) => (
              <li key={m.id}>
                <Link href={`/academia/materia/${m.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-ac-bien-t hover:underline underline-offset-2">
                  {m.titulo} <ArrowRight className="w-4 h-4" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <button type="button" onClick={() => setItems([])} aria-label="Cerrar el aviso" className="rounded-full p-1.5 hover:bg-muted shrink-0">
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

const PASOS = [
  { icon: BookOpen, titulo: "Lecciones cortas", texto: "De unos 6 a 25 minutos (cada lección dice cuánto pide), con versículos de la Biblia, videos y una aplicación para la vida. Todas también se escuchan con la voz de la academia, aun con la pantalla apagada." },
  { icon: ListChecks, titulo: "Prácticas", texto: "Cada lección trae su práctica, con la respuesta al instante. Cuenta en tu nota, vale tu mejor intento, y lo que falles lo corriges con tu tutor." },
  { icon: Star, titulo: "Versículo de memoria", texto: "Uno por materia, para guardarlo en el corazón. También cuenta en tu nota." },
  { icon: PenLine, titulo: "Examen final", texto: "Parte objetiva con reloj y parte escrita desde el celular, con corrección automática." },
  { icon: Award, titulo: "Certificado", texto: "Cada materia aprobada da su certificado; cada nivel, su diploma, y cada especialidad, su certificado de especialidad." },
];

export default function AcademiaPage() {
  const q = useAcademiaEstado();
  useTituloAcademia(null);
  // (13-dic) quien ya estudia entra a su salón; la portada sigue a la mano con ?portada=1 (el enlace del pie del salón)
  const verPortada = new URLSearchParams(useSearch()).has("portada");
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403 || !q.data) return <PantallaCerrada mensaje={q.error?.message} />;
  const e = q.data;
  if (e.conSesion && e.matricula && e.ficha && !verPortada) return <Redirect to="/academia/salon" replace />;
  // las de los niveles y las de las especialidades, como las cuenta el catálogo al que lleva la cifra
  const totalMaterias = e.niveles.reduce((a, n) => a + n.materias.length, 0) + e.especialidades.reduce((a, s) => a + s.materias.length, 0);
  const inscrito = estaInscrito(e);
  const actual = nivelActual(e);

  return (
    <Layout>
      {/* El orden lo pidió Luis (22-dic-2026): qué es la academia y el botón de inscribirse, en la primera pantalla del
          teléfono; cómo empezar; dónde buscar, y las materias a la vista con su botón. Nada grande va antes.
          Lo vigila server/academia-orden-paginas.test.ts. */}
      <div className="campus-portada">
        <div className="campus-marco">
          {e.conSesion && <PestanasClases actual="academia" className="mb-4" />}
          <section aria-labelledby="campus-nombre" className="campus-hero">
            <PatioAcademia/>
            <div className="campus-presentacion">
              <div className="campus-kicker"><EmblemaAcademia animado className="w-6 h-6"/> Instituto de formación ministerial</div>
              <h1 id="campus-nombre" tabIndex={-1} data-guia-foco data-testid="academia-titulo">Academia <span>Avivando el Fuego</span></h1>
              <blockquote>«{LEMA.frase}» <cite>{LEMA.ref}</cite></blockquote>
              <p>Estudia la Biblia a tu ritmo, desde los primeros pasos de la fe hasta el ministerio.</p>
              <div className="campus-acciones">
                <BotonEntrada e={e} guia />
                {!e.conSesion && <a href={loginUrl("/academia")} className="campus-ya-alumno" data-testid="portada-entrar">Ya tengo cuenta: entrar</a>}
              </div>
            </div>
          </section>
          <nav aria-label="La academia en números" className="campus-cifras">
            {[
              { v: String(e.niveles.length), t: "Niveles", ayuda: "Ver el plan", href: "#plan", id: "niveles" },
              { v: String(totalMaterias), t: "Materias", ayuda: "Ver el catálogo", href: "/academia/catalogo", id: "materias" },
              { v: String(e.especialidades.length), t: "Especialidades", ayuda: "Ver cuáles son", href: "/academia/catalogo?ver=especialidades", id: "especialidades" },
              { v: "$0", t: "Gratis", ayuda: "Cómo se estudia", href: "#metodo", id: "gratis" },
            ].map((c) => {
              const cuerpo = (
                <>
                  <IconoCampus tipo={c.id==="niveles"?"camino":c.id==="materias"?"versos":c.id==="especialidades"?"honor":"materias"}/>
                  <strong>{c.v}</strong>
                  <span>{c.t}</span>
                  <span className="sr-only">{c.ayuda}</span>
                </>
              );
              return c.href.startsWith("/academia")
                ? <Link key={c.id} href={c.href} className="campus-cifra" data-testid={`portada-cifra-${c.id}`}>{cuerpo}</Link>
                : <a key={c.id} href={c.href} className="campus-cifra" data-testid={`portada-cifra-${c.id}`}>{cuerpo}</a>;
            })}
          </nav>
          {!inscrito && <EmpiezaAqui e={e} />}
          {!inscrito && <GuiaCampus lugar="academia"/>}
        </div>
      {e.vistaPrevia && <AvisoVistaPrevia />}
      <RecienAbiertas lista={e.recienAbiertas ?? []} />

      {e.conSesion && <TarjetaAcompanados activo />}
      {e.conSesion && <MisAsignacionesPortada activo />}

      {/* ═══ PLAN DE ESTUDIOS ═══ */}
      <Seccion
        id="plan"
        antetitulo="Plan de estudios"
        titulo="Tu camino de formación"
        texto="Cinco niveles en tres etapas. Toca un nivel para ver sus materias; el tuyo ya viene abierto."
      >
        <BuscarAcademia id="portada-buscar" className="mb-6" />
        <div className="space-y-8">
          {e.etapas.map((etapa) => (
            <div key={etapa.id}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-3">
                <h3 className="font-display text-xl font-bold">Etapa · {etapa.nombre}</h3>
                <span className="text-sm text-muted-foreground">{etapa.idea} ({etapa.base})</span>
              </div>
              <div className="space-y-3">
                {e.niveles.filter((n) => n.etapa === etapa.id).map((n) => (
                  <NivelPlegable key={n.n} n={n} e={e} abiertoAlInicio={actual ? n.n === actual.n : n.n === 1} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Seccion>

      {/* ═══ ESPECIALIDADES ═══ */}
      <Especialidades e={e} />

      {/* ═══ CÓMO SE ESTUDIA ═══ */}
      <Seccion id="metodo" antetitulo="Método" titulo="Cómo se estudia y se evalúa">
        <ol className="grid gap-3 md:grid-cols-5">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="glass-card p-4">
              <FotoActor id={(["bernabe","debora","leon","pablo","aguila"] as const)[i]??"llama"} tam={54} pose="feliz"/>
              <p className="data-label mb-2">Paso {i + 1}</p>
              <p className="font-semibold flex items-center gap-2"><p.icon className="w-4 h-4 text-ac-fuego" />{p.titulo}</p>
              <p className="text-sm text-muted-foreground mt-1.5">{p.texto}</p>
            </li>
          ))}
        </ol>
        <div className="grid gap-4 md:grid-cols-2 mt-6">
          <div className="glass-card p-5">
            <h3 className="font-semibold flex items-center gap-2 mb-2"><ScrollText className="w-4 h-4 text-ac-fuego" /> Así se evalúa</h3>
            <ul className="text-sm space-y-2 text-muted-foreground">
              <li>Las notas van de 0 a 100: se aprueba con {APRUEBA} y desde {HONORES} es con honores.</li>
              <li>Las preguntas viven en el servidor y llegan de a una, con su reloj y sus opciones en otro orden en cada intento.</li>
              <li>Lo escrito lo corrige el sistema al instante, idea por idea; la academia puede revisarlo.</li>
              <li>Si no apruebas, repasas y vuelves a intentarlo con otras preguntas. Si ya sabes una materia, puedes dar su examen de suficiencia.</li>
            </ul>
          </div>
          <div className="glass-card p-5">
            <h3 className="font-semibold flex items-center gap-2 mb-2"><CheckCircle2 className="w-4 h-4 text-ac-fuego" /> Con la Biblia en la mano</h3>
            <p className="text-sm text-muted-foreground">
              Cada lección se apoya en la Escritura: los versículos salen de la Reina-Valera 1960 de la Biblioteca de la web, y cada materia trae su
              sílabo, sus objetivos y su bibliografía. {NOMBRE_ACADEMIA} es formación ministerial del ministerio; no es un título universitario oficial.
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-6 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/academia/reglamento" className="inline-flex items-center gap-1.5 underline" data-testid="academia-reglamento"><ScrollText className="w-4 h-4" /> Reglamento académico</Link>
          <Link href="/academia/declaracion-de-fe" className="inline-flex items-center gap-1.5 underline" data-testid="academia-declaracion"><BookOpen className="w-4 h-4" /> Declaración de fe</Link>
          <Link href="/academia/verificar" className="inline-flex items-center gap-1.5 underline"><Award className="w-4 h-4" /> Verificar un documento</Link>
          <Link href="/academia/recursos" className="inline-flex items-center gap-1.5 underline" data-testid="academia-recursos"><Search className="w-4 h-4" /> Recursos de estudio</Link>
          <GuiaCampus lugar="academia" enlace/>
        </p>
      </Seccion>
      </div>
    </Layout>
  );
}
