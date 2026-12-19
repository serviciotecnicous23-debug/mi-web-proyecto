// La portada de la Academia Avivando el Fuego (docs/academia.md), para quien todavía no estudia: quien ya está inscrito
// entra a su salón (/academia/salon, desde el 13-dic-2026) y llega aquí solo con ?portada=1. Ordenada en partes:
// - para el alumno que mira la portada, una sola entrada a su salón;
// - «Plan de estudios»: cada nivel plegado, con «Ver las materias»; viene abierto el nivel del alumno;
// - «Especialidades», plegadas;
// - «Cómo se estudia y se evalúa».
// Es solo para estudiar: la administración de la academia se abre desde el panel de administración de la web.
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Link, Redirect, useLocation, useSearch } from "wouter";
import { EmblemaAcademia } from "@/components/academia/emblema";
import { motion } from "motion/react";
import { ArrowRight, Award, BellRing, BookOpen, CheckCircle2, ChevronDown, Compass, GraduationCap, IdCard, Layers, ListChecks, PenLine, ScrollText, Search, Timer, Star } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { loginUrl } from "@/lib/login-redirect";
import { APRUEBA, HONORES, LEMA, NOMBRE_ACADEMIA, PACTOS, type AcademiaEstado, type MateriaResumen } from "@shared/academia-base";
import { useAcademiaEstado } from "@/components/academia/api";
import { AvisoVistaPrevia, BarraAvance, Cargando, ChipEstado, NotaMedalla, PantallaCerrada } from "@/components/academia/ui";
import { PestanasClases } from "@/components/academia/pestanas-clases";
import { MisAsignacionesPortada } from "@/components/academia/asignaciones";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { TarjetaAcompanados } from "@/components/academia/mentores";

type Nivel = AcademiaEstado["niveles"][number];

function TarjetaMateria({ m }: { m: MateriaResumen }) {
  const contenido = (
    <div className={`glass-card h-full p-4 flex flex-col gap-3 transition hover:-translate-y-0.5 ${m.estado === "en-preparacion" ? "opacity-75 hover:opacity-100" : ""}`} data-testid={`materia-${m.id}`}>
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-semibold leading-snug">{m.titulo}</h4>
        <span className="flex shrink-0 items-center gap-1.5">
          {m.estado === "aprobada" && m.nota != null ? <NotaMedalla nota={m.nota} medalla={m.medalla} /> : null}
          <FotoMaestro materia={m} />
        </span>
      </div>
      {m.resumen && <p className="text-sm text-muted-foreground leading-6">{m.resumen}</p>}
      <div className="mt-auto space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <ChipEstado estado={m.estado} />
          {m.lecciones > 0 && <span className="text-xs text-muted-foreground">{m.lecciones} lecciones</span>}
          {m.avanzada && <span className="text-xs text-muted-foreground">Avanzada</span>}
        </div>
        {(m.estado === "en-curso" || m.estado === "aprobada") && m.lecciones > 0 && <BarraAvance valor={m.hechas} de={m.lecciones} etiqueta={`${m.hechas} de ${m.lecciones} lecciones`} />}
      </div>
    </div>
  );
  return <Link href={`/academia/materia/${m.id}`} className="block h-full">{contenido}</Link>;
}

/** El título de cada parte de la portada. */
function Seccion({ id, antetitulo, titulo, texto, children, className = "" }: { id?: string; antetitulo: string; titulo: string; texto?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`max-w-6xl mx-auto px-4 py-10 md:py-12 scroll-mt-24 ${className}`}>
      <p className="data-label text-orange-600 dark:text-orange-300">{antetitulo}</p>
      <h2 className="titulo-academia text-3xl md:text-4xl mt-1">{titulo}</h2>
      {texto && <p className="text-muted-foreground mt-2 max-w-3xl">{texto}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** El nivel que le toca al alumno: el primero que no completó y que ya tiene materias. */
function nivelActual(e: AcademiaEstado): Nivel | null {
  return e.niveles.find((n) => !n.cierre?.completado && n.materias.some((m) => m.estado !== "en-preparacion")) ?? null;
}

// ---------------------------------------------------------------- el plan de estudios

function NivelPlegable({ n, abiertoAlInicio, conSesion }: { n: Nivel; abiertoAlInicio: boolean; conSesion: boolean }) {
  const [abierto, setAbierto] = useState(abiertoAlInicio);
  const disponibles = n.materias.filter((m) => m.estado !== "en-preparacion").length;
  const aprobadas = n.materias.filter((m) => m.estado === "aprobada").length;
  const estado = n.cierre?.completado
    ? { texto: "Completado", clase: "bg-emerald-500/15" }
    : !disponibles
      ? { texto: "En preparación", clase: "bg-muted" }
      : aprobadas
        ? { texto: `${aprobadas} de ${n.materias.length} aprobadas`, clase: "bg-orange-500/15" }
        : { texto: "Abierto", clase: "bg-orange-500/15" };
  const documento = n.recibe.toLowerCase().startsWith("diplomado") ? "diplomado" : n.recibe.toLowerCase().startsWith("diploma") ? "diploma" : "certificado";
  return (
    <div className="glass-card overflow-hidden" data-testid={`nivel-${n.n}`}>
      <button type="button" onClick={() => setAbierto(!abierto)} className="w-full text-left p-5 flex flex-col md:flex-row md:items-center gap-3" aria-expanded={abierto} data-testid={`nivel-${n.n}-abrir`}>
        <span className="flex-1 min-w-0">
          <span className="data-label">Nivel {n.n} · {n.para}</span>
          <span className="block font-display text-xl md:text-2xl font-bold mt-1">{n.nombre}</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground mt-1">
            <span className="inline-flex items-center gap-1"><Award className="w-4 h-4 text-orange-500" /> {n.recibe}</span>
            <span className="inline-flex items-center gap-1"><Timer className="w-4 h-4" /> {n.ritmo}</span>
            <span className="inline-flex items-center gap-1"><BookOpen className="w-4 h-4" /> {n.materias.length} materias</span>
          </span>
        </span>
        <span className="flex items-center gap-3 shrink-0">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${estado.clase}`}>{estado.texto}</span>
          <span className="inline-flex items-center gap-1 text-sm text-orange-600 dark:text-orange-300">
            {abierto ? "Ocultar" : "Ver las materias"} <ChevronDown className={`w-4 h-4 transition ${abierto ? "rotate-180" : ""}`} />
          </span>
        </span>
      </button>
      {abierto && (
        <div className="px-5 pb-5 border-t border-border/60 pt-4">
          <p className="text-muted-foreground max-w-3xl mb-4">{n.descripcion}</p>
          {conSesion && aprobadas > 0 && <div className="mb-4 max-w-md"><BarraAvance valor={aprobadas} de={n.materias.length} etiqueta={`${aprobadas} de ${n.materias.length} materias aprobadas`} /></div>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {n.materias.map((m) => <TarjetaMateria key={m.id} m={m} />)}
          </div>
          {n.cierre && (
            <Link href={`/academia/nivel/${n.n}`} className="block mt-3" data-testid={`cierre-nivel-${n.n}`}>
              <div className="rounded-xl border border-border p-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:-translate-y-0.5 transition">
                <div className="flex items-center gap-2 font-semibold">
                  {n.cierre.completado ? <GraduationCap className="w-5 h-5 text-emerald-600" /> : <ScrollText className="w-5 h-5 text-orange-500" />}
                  {n.cierre.completado ? `Nivel ${n.n} completado` : "Cierre del nivel"}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground sm:ml-2">
                  <span className="inline-flex items-center gap-1">{n.cierre.integralAprobado ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <ListChecks className="w-4 h-4" />} Examen integral</span>
                  {PACTOS[n.n] ? (
                    <span className="inline-flex items-center gap-1">{n.cierre.pacto ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <ListChecks className="w-4 h-4" />} Pacto</span>
                  ) : (
                    <span className="inline-flex items-center gap-1">{n.cierre.completado ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <ListChecks className="w-4 h-4" />} Actividades del nivel</span>
                  )}
                </div>
                <span className="sm:ml-auto text-sm text-orange-600 dark:text-orange-300 inline-flex items-center gap-1">Ver los requisitos <ArrowRight className="w-4 h-4" /></span>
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
      antetitulo="Sin límite"
      titulo="Especialidades"
      texto="Se abren al terminar el Nivel 2 y puedes sacar todas las que quieras. Cada una tiene 5 materias y un trabajo final, y da su certificado de especialidad."
    >
      <Button variant="outline" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} data-testid="especialidades-abrir">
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
                <div className="flex items-center gap-2 mb-1"><Layers className="w-4 h-4 text-orange-500" /><h3 className="font-semibold">{esp.nombre}</h3></div>
                <p className="text-sm text-muted-foreground mb-3">{esp.resumen}</p>
                <ul className="space-y-1.5">
                  {esp.materias.map((m) => (
                    <li key={m.id} className="text-sm flex items-start gap-1.5">
                      <span className="text-orange-500 mt-1">•</span>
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
                    <Link href={`/academia/especialidad/${esp.id}`} className="text-sm font-medium text-orange-700 dark:text-orange-300 hover:underline underline-offset-2 inline-flex items-center gap-1" data-testid={`especialidad-ver-${esp.id}`}>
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

/** «¿Qué quieres estudiar?»: busca en el catálogo (/academia/catalogo?q=…). */
function BuscarEnPortada() {
  const [, navegar] = useLocation();
  const [t, setT] = useState("");
  return (
    <form
      role="search"
      onSubmit={(ev) => {
        ev.preventDefault();
        navegar(t.trim() ? `/academia/catalogo?q=${encodeURIComponent(t.trim())}` : "/academia/catalogo");
      }}
      className="mt-7 max-w-xl mx-auto relative"
      data-testid="portada-buscar"
    >
      <label htmlFor="portada-buscar-texto" className="sr-only">¿Qué quieres estudiar?</label>
      <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" aria-hidden="true" />
      <input
        id="portada-buscar-texto"
        type="search"
        value={t}
        onChange={(ev) => setT(ev.target.value)}
        placeholder="¿Qué quieres estudiar? Oración, profetas…"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={80}
        className="block w-full h-12 rounded-full border border-border bg-background/85 pl-12 pr-24 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
      />
      {/* el botón va dentro de un contenedor fijo: .fire-btn-primary pone position: relative */}
      <span className="absolute right-1.5 top-1/2 -translate-y-1/2">
        <Button type="submit" size="sm" className="fire-btn-primary rounded-full h-9 px-4">Buscar</Button>
      </span>
    </form>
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
      <div className="glass-card p-4 md:p-5 border border-emerald-500/40 flex items-start gap-3" role="status">
        <BellRing className="w-6 h-6 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold">{items.length === 1 ? "Ya abrió la materia que esperabas" : "Ya abrieron las materias que esperabas"}</p>
          <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
            {items.map((m) => (
              <li key={m.id}>
                <Link href={`/academia/materia/${m.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-300 hover:underline underline-offset-2">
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
  { icon: ListChecks, titulo: "Repaso", texto: "Al terminar cada lección, preguntas con la respuesta y la cita al instante; después vuelven en días espaciados en el «Repaso del día»." },
  { icon: Star, titulo: "Versículo de memoria", texto: "Uno por materia; vuelve a los 1, 3, 7 y 21 días para quedar en el corazón." },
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
  const inscrito = !!e.matricula && e.ficha;
  const actual = nivelActual(e);

  return (
    <Layout>
      {/* ═══ PORTADA ═══ */}
      <section className="relative overflow-hidden section-aurora pt-12 pb-12 md:pt-16 md:pb-14">
        <div className="hero-grid-bg absolute inset-0" />
        <div className="glow-orb w-[420px] h-[420px] -top-40 left-1/2 -translate-x-1/2 bg-orange-600/20" />
        <motion.div className="relative z-10 max-w-5xl mx-auto px-4 text-center" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {e.conSesion && <PestanasClases actual="academia" className="mb-8" />}
          <span className="glass-pill inline-flex items-center gap-2 mb-5 text-xs"><EmblemaAcademia animado className="w-5 h-5" /> Instituto de formación ministerial</span>
          <h1 className="heading-display font-display text-4xl md:text-6xl mb-4" data-testid="academia-titulo">
            Academia <span className="fire-text">Avivando el Fuego</span>
          </h1>
          <p className="accent-serif text-xl md:text-2xl">«{LEMA.frase}»</p>
          <p className="data-label mt-2 mb-5">{LEMA.ref}</p>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Formación bíblica por niveles, desde los primeros pasos de la fe hasta el ministerio: lecciones cortas, exámenes con corrección automática y
            certificados que se pueden verificar.
          </p>
          <BuscarEnPortada />
          <nav aria-label="La academia en números" className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto">
            {[
              { v: String(e.niveles.length), t: "Niveles", ayuda: "Ver el plan", href: "#plan", id: "niveles" },
              { v: String(totalMaterias), t: "Materias", ayuda: "Ver el catálogo", href: "/academia/catalogo", id: "materias" },
              { v: String(e.especialidades.length), t: "Especialidades", ayuda: "Ver cuáles son", href: "/academia/catalogo?ver=especialidades", id: "especialidades" },
              {
                v: "$0", t: "Gratis", id: "gratis",
                ayuda: inscrito ? "Cómo se estudia" : "Inscribirme",
                href: inscrito ? "#metodo" : e.conSesion ? "/academia/inscripcion" : loginUrl("/academia/inscripcion"),
              },
            ].map((c) => {
              const cuerpo = (
                <>
                  <span className="block font-display font-bold text-2xl fire-text leading-none">{c.v}</span>
                  <span className="block data-label mt-1.5 text-[10px] opacity-75">{c.t}</span>
                  <span className="mt-1.5 inline-flex items-center gap-0.5 text-[11px] text-orange-700 dark:text-orange-300 opacity-80 group-hover:opacity-100">
                    {c.ayuda} <ArrowRight className="w-3 h-3 transition group-hover:translate-x-0.5" />
                  </span>
                </>
              );
              const clase = "group glass-card px-2 py-3 block border border-transparent hover:border-orange-500/40 hover:-translate-y-0.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500";
              return c.href.startsWith("/academia")
                ? <Link key={c.id} href={c.href} className={clase} data-testid={`portada-cifra-${c.id}`}>{cuerpo}</Link>
                : <a key={c.id} href={c.href} className={clase} data-testid={`portada-cifra-${c.id}`}>{cuerpo}</a>;
            })}
          </nav>
          <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
            {e.conSesion && !inscrito ? (
              <Link href="/academia/inscripcion">
                <Button size="lg" className="fire-btn-primary w-full sm:w-auto h-12 px-7 text-base" data-testid="academia-inscribirme">
                  <IdCard className="w-5 h-5 mr-2" /> {e.matricula ? "Completar mi inscripción" : "Inscribirme en la academia"}
                </Button>
              </Link>
            ) : !e.conSesion ? (
              <a href={loginUrl("/academia")}>
                <Button size="lg" className="fire-btn-primary w-full sm:w-auto h-12 px-7 text-base">Entrar para estudiar <ArrowRight className="w-4 h-4 ml-2" /></Button>
              </a>
            ) : null}
            <a href="#plan">
              <Button variant="outline" size="lg" className="btn-fire-glow w-full sm:w-auto h-12">Ver el plan de estudios</Button>
            </a>
          </div>
        </motion.div>
      </section>

      {e.vistaPrevia && <AvisoVistaPrevia />}
      <RecienAbiertas lista={e.recienAbiertas ?? []} />

      {/* ═══ MI ESCRITORIO (el alumno inscrito) ═══ */}
      {/* (13-dic) quien ya estudia vive en su salón; si mira la portada, una sola entrada a él (antes «Mi escritorio» repetía el salón) */}
      {inscrito && (
        <section className="max-w-6xl mx-auto px-4 mt-10">
          <Link href="/academia/salon">
            <span className="rounded-2xl p-4 md:p-5 flex items-center gap-4 bg-gradient-to-r from-orange-500/15 to-amber-400/10 border border-orange-500/30 hover:-translate-y-0.5 transition cursor-pointer" data-testid="academia-entrar-salon">
              <span className="w-11 h-11 rounded-xl bg-orange-500/20 flex items-center justify-center shrink-0"><GraduationCap className="w-6 h-6 text-orange-600 dark:text-orange-300" /></span>
              <span className="flex-1 min-w-0">
                <span className="font-display text-lg font-bold block">Entrar a mi salón</span>
                <span className="text-sm text-muted-foreground">Lo que sigue, tus materias con sus notas, tu cuaderno y tus herramientas, en un solo lugar.</span>
              </span>
              <ArrowRight className="w-5 h-5 text-orange-600 shrink-0" />
            </span>
          </Link>
        </section>
      )}

      {/* ═══ LA INSCRIPCIÓN ═══ */}
      {e.conSesion && !inscrito && (
        <section className="max-w-6xl mx-auto px-4 pt-8" data-testid="inscripcion-invitacion">
          <div className="glass-card p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4 border border-orange-500/30">
            <IdCard className="w-10 h-10 text-orange-500 shrink-0" />
            <div className="flex-1">
              <h2 className="font-display text-xl md:text-2xl font-bold">{e.matricula ? "Completa tu inscripción" : "Inscríbete en la academia"}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {e.matricula
                  ? `Ya tienes tu matrícula ${e.matricula.numero}. Llena tu ficha de inscripción para seguir guardando tu avance: tus certificados llevarán ese nombre.`
                  : "Llena tu ficha, acepta el reglamento académico y el código de honor, y recibe tu número de matrícula y tu carné. Es gratuita y queda aprobada al instante. Sin inscripción puedes leer la primera lección de cada materia del Nivel 1, pero no guardar tu avance."}
              </p>
              <p className="text-sm mt-2">
                <Link href="/academia/diagnostico" className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-300 hover:underline">
                  <Compass className="w-4 h-4" /> ¿No sabes por dónde empezar? Haz la prueba diagnóstica
                </Link>
              </p>
            </div>
            <Link href="/academia/inscripcion"><Button className="fire-btn-primary h-12 px-7" data-testid="academia-inscripcion">{e.matricula ? "Completar mi ficha" : "Inscribirme"}</Button></Link>
          </div>
        </section>
      )}

      {e.conSesion && <TarjetaAcompanados activo />}
      {e.conSesion && <MisAsignacionesPortada activo />}

      {/* ═══ PLAN DE ESTUDIOS ═══ */}
      <Seccion
        id="plan"
        antetitulo="Plan de estudios"
        titulo="Tu camino de formación"
        texto="Cinco niveles en tres etapas. Toca un nivel para ver sus materias; el tuyo ya viene abierto."
      >
        <Link href="/academia/catalogo" className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-700 dark:text-orange-300 hover:underline underline-offset-2 mb-5" data-testid="plan-catalogo">
          <Search className="w-4 h-4" /> Buscar una materia o una lección en el catálogo
        </Link>
        <div className="space-y-8">
          {e.etapas.map((etapa) => (
            <div key={etapa.id}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-3">
                <h3 className="font-display text-xl font-bold">Etapa · {etapa.nombre}</h3>
                <span className="text-sm text-muted-foreground">{etapa.idea} ({etapa.base})</span>
              </div>
              <div className="space-y-3">
                {e.niveles.filter((n) => n.etapa === etapa.id).map((n) => (
                  <NivelPlegable key={n.n} n={n} conSesion={e.conSesion} abiertoAlInicio={actual ? n.n === actual.n : n.n === 1} />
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
              <p className="data-label mb-2">Paso {i + 1}</p>
              <p className="font-semibold flex items-center gap-2"><p.icon className="w-4 h-4 text-orange-500" />{p.titulo}</p>
              <p className="text-sm text-muted-foreground mt-1.5">{p.texto}</p>
            </li>
          ))}
        </ol>
        <div className="grid gap-4 md:grid-cols-2 mt-6">
          <div className="glass-card p-5">
            <h3 className="font-semibold flex items-center gap-2 mb-2"><ScrollText className="w-4 h-4 text-orange-500" /> Así se evalúa</h3>
            <ul className="text-sm space-y-2 text-muted-foreground">
              <li>Las notas van de 0 a 100: se aprueba con {APRUEBA} y desde {HONORES} es con honores.</li>
              <li>Las preguntas viven en el servidor y llegan de a una, con su reloj y sus opciones en otro orden en cada intento.</li>
              <li>Lo escrito lo corrige el sistema al instante, idea por idea; la academia puede revisarlo.</li>
              <li>Si no apruebas, repasas y vuelves a intentarlo con otras preguntas. Si ya sabes una materia, puedes dar su examen de suficiencia.</li>
            </ul>
          </div>
          <div className="glass-card p-5">
            <h3 className="font-semibold flex items-center gap-2 mb-2"><CheckCircle2 className="w-4 h-4 text-orange-500" /> Con la Biblia en la mano</h3>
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
        </p>
      </Seccion>
    </Layout>
  );
}
