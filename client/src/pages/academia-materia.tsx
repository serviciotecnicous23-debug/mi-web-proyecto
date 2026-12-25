// Una materia de la academia. Sin inscripción, su presentación: lo que se aprende, cómo es, cómo se evalúa y para quién
// es, con «Inscribirme en esta materia». Inscrito: sus lecciones, el versículo de memoria, el examen final y la nota.
import { useState } from "react";
import { Link, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Award, BookMarked, BookOpen, CheckCircle2, Circle, ClipboardCheck, ExternalLink, Eye, GraduationCap, Headphones, Library, Lock, RotateCcw, Crown, ListChecks, PenLine, Target, Timer, Users, Video, Star } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import {
  APRUEBA, ESCRITO_BREVE, MINI_PRUEBA, SUFICIENCIA, esLeccionPublica, examenDe, miniPruebasDe, parteEscrita, textoSegundos, tieneEscritoBreve,
  type MateriaDetalle,
  listaConY, nivelQuePide,
} from "@shared/academia-base";
import {
  inscribirmeEnMateria, responderVersiculo, tiempoTexto, useMateria, versiculoEstudio, versiculoPractica, type VersiculoEstudio, type VersiculoPractica,
} from "@/components/academia/api";
import { AvisoInscripcion, AvisoVistaPrevia, BarraAvance, Cargando, ChipEstado, Minutos, NotaMedalla, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { AsignacionDeMateria } from "@/components/academia/asignaciones";
import { EnPreparacion } from "@/components/academia/en-preparacion";
import { LecturaAmpliadaCard } from "@/components/academia/lectura-ampliada";
import { AccesoCamino, CaminoPracticas, EstrellasDeLeccion } from "@/components/practicas/camino";
import { InsigniaEnmarcada } from "@/components/academia/insignias";
import { Volver } from "@/components/volver";
import { MaestroDeMateria } from "@/components/academia/maestro-materia";
import { EmblemaAcademia } from "@/components/academia/emblema";
import { ComoSeEvalua, TuNota } from "@/components/academia/tu-nota";
import { BotonSiguiente, CaminoParaAprobar, useBajarAlAncla, useRutaMateria } from "@/components/academia/ruta-materia";

const BLOOM: Record<string, string> = { recordar: "Recordar", comprender: "Comprender", aplicar: "Aplicar", analizar: "Analizar", evaluar: "Evaluar", crear: "Crear" };

function Versiculo({ materiaId, estado }: { materiaId: string; estado: NonNullable<MateriaDetalle["versiculo"]> }) {
  const qc = useQueryClient();
  const [fase, setFase] = useState<"inicio" | "estudio" | "practica" | "bien">(estado.aprendido ? "bien" : "inicio");
  const [estudio, setEstudio] = useState<VersiculoEstudio | null>(null);
  const [practica, setPractica] = useState<VersiculoPractica | null>(null);
  const [elegidas, setElegidas] = useState<string[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);
  const [puntaje, setPuntaje] = useState<number | null>(estado.puntaje);
  const [ocupado, setOcupado] = useState(false);

  const estudiar = async () => {
    setOcupado(true);
    setAviso(null);
    try {
      setEstudio(await versiculoEstudio(materiaId));
      setFase("estudio");
    } catch (e: any) {
      setAviso(e.message);
    } finally {
      setOcupado(false);
    }
  };
  const practicar = async () => {
    setOcupado(true);
    setAviso(null);
    try {
      setPractica(await versiculoPractica(materiaId));
      setElegidas([]);
      setFase("practica");
    } catch (e: any) {
      setAviso(e.message);
    } finally {
      setOcupado(false);
    }
  };
  const comprobar = async () => {
    setOcupado(true);
    try {
      const r = await responderVersiculo(materiaId, elegidas);
      if (r.bien) {
        setPuntaje(r.puntaje);
        setFase("bien");
        void qc.invalidateQueries({ queryKey: ["academia"] });
      } else {
        setAviso(r.hasta > 0 ? `Vas bien hasta la ficha ${r.hasta}. Revisa el orden desde ahí.` : "Revisa el orden desde el principio.");
        setElegidas(elegidas.slice(0, r.hasta));
      }
    } catch (e: any) {
      setAviso(e.message);
    } finally {
      setOcupado(false);
    }
  };
  const fichas = practica?.fichas ?? [];
  const texto = (id: string) => fichas.find((f) => f.id === id)?.t ?? "";
  const libres = fichas.filter((f) => !elegidas.includes(f.id));

  return (
    <div id="versiculo" className="glass-card p-5 scroll-mt-20" data-testid="versiculo-memoria">
      <h3 className="font-semibold flex items-center gap-2 mb-1"><Star className="w-4 h-4 text-ac-fuego" /> Versículo de memoria · {estado.ref}</h3>
      {fase === "inicio" && (
        <>
          <p className="text-sm text-muted-foreground mb-4">Primero lo lees varias veces en voz alta; después lo armas en orden, sin mirarlo.</p>
          <Button onClick={estudiar} disabled={ocupado} className="fire-btn-primary" data-testid="versiculo-estudiar">Estudiar el versículo</Button>
        </>
      )}
      {fase === "estudio" && estudio && (
        <>
          <blockquote className="accent-serif text-xl leading-8 my-4">{estudio.texto}</blockquote>
          <p className="text-sm text-muted-foreground mb-4">Léelo tres veces en voz alta. Cuando estés listo, ármalo sin mirar.</p>
          <Button onClick={practicar} disabled={ocupado} className="fire-btn-primary" data-testid="versiculo-practicar">Ya lo leí: armarlo</Button>
        </>
      )}
      {fase === "practica" && (
        <>
          <p className="text-sm text-muted-foreground mt-1 mb-3">Toca las fichas en el orden correcto. Toca una ficha de arriba para quitarla.</p>
          <div className="min-h-[56px] rounded-xl border border-dashed border-ac-pri/30 p-2 flex flex-wrap gap-2 mb-3" data-testid="versiculo-armado">
            {elegidas.map((id) => (
              <button key={id} type="button" onClick={() => setElegidas(elegidas.filter((x) => x !== id))} className="rounded-lg px-3 py-2 text-sm bg-ac-pri-suave hover:bg-ac-pri/20">
                {texto(id)}
              </button>
            ))}
            {!elegidas.length && <span className="text-sm text-muted-foreground px-1 py-2">Tu versículo aparecerá aquí.</span>}
          </div>
          <div className="flex flex-wrap gap-2 mb-4" data-testid="versiculo-fichas">
            {libres.map((f) => (
              <button key={f.id} type="button" onClick={() => setElegidas([...elegidas, f.id])} className="rounded-lg px-3 py-2 text-sm border border-border hover:border-ac-pri" data-ficha={f.id}>
                {f.t}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={comprobar} disabled={ocupado || elegidas.length !== fichas.length} className="fire-btn-primary" data-testid="versiculo-comprobar">Comprobar</Button>
            <Button variant="outline" onClick={estudiar} disabled={ocupado}>Volver a leerlo</Button>
          </div>
        </>
      )}
      {fase === "bien" && (
        <div className="mt-2">
          <p className="flex items-center gap-2 text-ac-bien-t font-medium"><CheckCircle2 className="w-5 h-5" /> ¡Lo aprendiste!{puntaje != null ? ` Puntaje: ${puntaje}.` : ""}</p>
          <p className="text-sm text-muted-foreground mt-1">Volverá a pedirse en unos días para que no se olvide.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={estudiar} disabled={ocupado}><RotateCcw className="w-4 h-4 mr-1" /> Repasarlo</Button>
        </div>
      )}
      {aviso && <p className="text-sm mt-3 text-ac-pri-texto" role="status">{aviso}</p>}
    </div>
  );
}

const fechaLarga = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });

/** La presentación de la materia: lo que se aprende, cómo es, cómo se evalúa y para quién es (antes de inscribirse). */
function Presentacion({ d }: { d: MateriaDetalle }) {
  const m = d.materia;
  const medida = examenDe(m);
  const minutos = m.lecciones.reduce((a, l) => a + l.minutos, 0);
  // su nivel o su especialidad vienen con la materia (la página no carga el catálogo)
  const { nivel, especialidad } = d.lugar;
  return (
    <section className="space-y-5" data-testid="materia-presentacion">
      <div>
        <p className="data-label text-ac-pri-texto">Presentación de la materia</p>
        <h2 className="font-display text-2xl md:text-3xl font-bold mt-1">Lo que vas a aprender</h2>
      </div>
      {m.silabo && (
        <div className="glass-card p-5">
          <p className="text-[15px] leading-7 mb-4">{m.silabo.proposito}</p>
          <ul className="space-y-2.5">
            {m.silabo.objetivos.map((o) => (
              <li key={o.id} className="flex items-start gap-2.5 text-[15px]"><CheckCircle2 className="w-5 h-5 text-ac-bien-b mt-0.5 shrink-0" /><span>{o.texto}</span></li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="glass-card p-5">
          <BookOpen className="w-6 h-6 text-ac-fuego" />
          <p className="font-semibold mt-2">{m.lecciones.length} lecciones</p>
          <p className="text-sm text-muted-foreground mt-1">Cortas, de unos {Math.round(minutos / Math.max(1, m.lecciones.length))} minutos cada una (unos {minutos} en total), con lectura de la Biblia y un repaso al final.</p>
        </div>
        {m.memoria && (
          <div className="glass-card p-5">
            <Star className="w-6 h-6 text-ac-fuego" />
            <p className="font-semibold mt-2">Versículo de memoria</p>
            <p className="text-sm text-muted-foreground mt-1">{m.memoria}: lo lees varias veces y después lo armas sin mirar.</p>
          </div>
        )}
        {(miniPruebasDe(m).length > 0 || tieneEscritoBreve(m)) && (
          <div className="glass-card p-5">
            <ListChecks className="w-6 h-6 text-ac-fuego" />
            <p className="font-semibold mt-2">Mini pruebas y escrito breve</p>
            <p className="text-sm text-muted-foreground mt-1">
              Una mini prueba cada {MINI_PRUEBA.cada} lecciones ({MINI_PRUEBA.objetivas} preguntas, {MINI_PRUEBA.intentos} intentos, cuenta el mejor) y un escrito breve de
              80 a 300 palabras con citas de la Biblia.
            </p>
          </div>
        )}
        {medida && (
          <div className="glass-card p-5">
            <ClipboardCheck className="w-6 h-6 text-ac-fuego" />
            <p className="font-semibold mt-2">Examen final</p>
            <p className="text-sm text-muted-foreground mt-1">
              {medida.objetivas} preguntas con reloj y {medida.breves ? "una respuesta corta y un escrito breve" : medida.escritas === 1 ? "una respuesta escrita" : `${medida.escritas} respuestas escritas`} desde tu celular,
              con corrección automática. Se aprueba con {APRUEBA}.
            </p>
          </div>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <ComoSeEvalua d={d} />
        <div className="glass-card p-5 space-y-4">
          {especialidad && (
            <div>
              <h3 className="font-semibold flex items-center gap-2"><Users className="w-4 h-4 text-ac-fuego" /> Para quién es</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Es una materia de la especialidad {especialidad.nombre}{m.avanzada ? ", de las avanzadas" : ""}. Se puede tomar sola, como electiva, o con las{" "}
                <Link href={`/academia/especialidad/${especialidad.id}`} className="underline underline-offset-2">otras materias de la especialidad</Link>
                {d.requisitos.length ? `; para inscribirte hace falta ${d.requisitos.join(" y ")}.` : "."}
              </p>
            </div>
          )}
          {nivel && (
            <div>
              <h3 className="font-semibold flex items-center gap-2"><Users className="w-4 h-4 text-ac-fuego" /> Para quién es</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {nivel.para}. Es una materia del Nivel {nivel.n} · {nivel.nombre}
                {d.requisitos.length ? `; para inscribirte hace falta ${d.requisitos.join(" y ")}.` : nivel.n === 1 ? ", sin requisitos previos." : "."}
              </p>
            </div>
          )}
          <div>
            <h3 className="font-semibold flex items-center gap-2"><Award className="w-4 h-4 text-ac-fuego" /> Lo que recibes</h3>
            <p className="text-sm text-muted-foreground mt-1">Al aprobarla, su insignia en tu vitrina, con tu nota y tu medalla. Al completar el nivel, su certificado, con un código QR que cualquiera puede verificar.</p>
          </div>
          <div>
            <h3 className="font-semibold flex items-center gap-2"><GraduationCap className="w-4 h-4 text-ac-fuego" /> A tu ritmo</h3>
            <p className="text-sm text-muted-foreground mt-1">Estudias cuando puedas, desde el teléfono o la computadora. Te recomendamos llevar una o dos materias a la vez.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AcademiaMateria() {
  const { materiaId } = useParams<{ materiaId: string }>();
  const qc = useQueryClient();
  const q = useMateria(materiaId);
  useTituloAcademia(q.data?.materia.titulo ?? "Materia");
  const [inscribiendo, setInscribiendo] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [recien, setRecien] = useState(false);
  // (16-dic) el camino para aprobar: lo que toca ahora y los pasos en orden; y al llegar con #parte, bajar hasta ahí
  const ruta = useRutaMateria(materiaId);
  useBajarAlAncla(!!q.data);
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!q.data) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <p className="text-lg mb-4">{q.error?.message ?? "No se encontró la materia."}</p>
          <Link href="/academia"><Button variant="outline"><ArrowLeft className="w-4 h-4 mr-1" /> Volver a la academia</Button></Link>
        </div>
      </Layout>
    );
  }
  const d = q.data;
  const m = d.materia;
  const hechas = m.lecciones.filter((l) => l.completada).length;
  const siguiente = m.lecciones.find((l) => !l.completada);
  const medida = examenDe(m);
  const ex = d.examen;
  const inscrito = !!d.inscrita;
  const verLecciones = inscrito || d.docente;
  const primera = m.lecciones[0] && esLeccionPublica(m.nivel, 0) ? m.lecciones[0] : null;
  const aqui = `/academia/materia/${m.id}`;
  // (24-dic) la que pide un nivel que todavía no completó: se dice arriba, y al inscribirse en la academia va a lo suyo
  const cerrada = m.disponible && !inscrito && d.requisitos.length > 0;

  const inscribir = async () => {
    setInscribiendo(true);
    setAviso(null);
    try {
      await inscribirmeEnMateria(m.id);
      await qc.invalidateQueries({ queryKey: ["academia"] });
      setRecien(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) {
      setAviso(e.message);
    } finally {
      setInscribiendo(false);
    }
  };

  return (
    <Layout>
      {/* (13-dic) más compacto en el teléfono: «Tu nota» queda a la vista sin bajar */}
      <section className="relative overflow-hidden section-aurora pt-6 pb-5 md:pt-10 md:pb-10">
        {/* (13-dic) el emblema vivo de la academia, de marca de agua */}
        <EmblemaAcademia animado className="absolute -right-4 top-10 w-28 h-28 md:w-40 md:h-40 md:right-[8%] opacity-[0.13] pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto px-4">
          {/* (16-dic) inscrito, sin página anterior: a su salón */}
          <Volver a={inscrito ? "/academia/salon" : "/academia"} texto={inscrito ? "Mi salón" : "Academia"} />
          <p className="data-label mt-5">
            {m.nivel ? `Nivel ${m.nivel}` : ["Especialidad", d.lugar.especialidad?.nombre].filter(Boolean).join(" · ")} · Materia {m.orden}
          </p>
          <h1 className="titulo-academia text-3xl md:text-4xl mt-2 mb-3" data-testid="materia-titulo">{m.titulo}</h1>
          <p className="text-lg text-muted-foreground max-w-3xl">{m.resumen}</p>
          <div className="flex flex-wrap items-center gap-3 mt-4">
            {cerrada ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground"><Lock className="w-3 h-3" aria-hidden /> {`Se abre con el Nivel ${nivelQuePide(m)}`}</span>
            ) : (
              <ChipEstado estado={d.estado} />
            )}
            {m.lecciones.length > 0 && <span className="text-sm text-muted-foreground">{m.lecciones.length} lecciones · unos {m.lecciones.reduce((a, l) => a + l.minutos, 0)} minutos</span>}
            {m.memoria && <span className="text-sm text-muted-foreground">Versículo: {m.memoria}</span>}
          </div>
          {/* (18-dic) quién la enseña en sus lecciones, con el compañero del alumno */}
          <MaestroDeMateria materia={m} className="mt-4" />
          {d.estado === "aprobada" && d.nota != null && (
            <div className="mt-5">
              <NotaMedalla nota={d.nota} medalla={d.medalla} grande />
              {d.extra > 0 && (
                <p className="mt-2 text-sm text-ac-casi-t flex items-center gap-1.5" data-testid="materia-extra">
                  <Crown className="w-4 h-4 shrink-0" /> Incluye +{d.extra} de puntos extra del reto de dominio.
                </p>
              )}
            </div>
          )}
          {d.insignia && (
            <div className="mt-5 flex items-center gap-4" data-testid="materia-insignia">
              <InsigniaEnmarcada i={d.insignia} grande />
              <div className="text-sm max-w-[220px]">
                <p className="font-bold text-base">Tu insignia</p>
                <p className="text-muted-foreground mt-1">Quedó en tu vitrina. El certificado llega al completar el nivel.</p>
                <Link href="/academia/expediente" className="inline-block mt-2 font-semibold text-ac-pri-texto hover:underline">Ver mi vitrina</Link>
              </div>
            </div>
          )}
          {m.disponible && inscrito && m.lecciones.length > 0 && (
            <div className="mt-5 max-w-md"><BarraAvance valor={hechas} de={m.lecciones.length} etiqueta={`${hechas} de ${m.lecciones.length} lecciones`} /></div>
          )}
          {/* (24-dic) sus estrellas y el atajo a su camino de prácticas, que va después de las lecciones */}
          {m.disponible && inscrito && <AccesoCamino materiaId={m.id} className="mt-4" />}
          <AsignacionDeMateria materiaId={m.id} activo={!!d.conSesion} />
          {recien && (
            <p className="mt-5 glass-card p-4 border border-ac-bien-b/40 text-sm flex items-start gap-2 max-w-2xl" role="status" data-testid="materia-inscrita-aviso">
              <CheckCircle2 className="w-5 h-5 text-ac-bien-b shrink-0" />
              <span>¡Listo! Ya estás inscrito en «{m.titulo}». Empieza por la primera lección: al terminar cada una, responde su repaso.</span>
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {d.certificado && (
              <Link href={`/academia/certificado/${d.certificado}`}>
                <Button size="lg" variant="outline" className="h-12" data-testid="materia-certificado"><Award className="w-4 h-4 mr-2" /> El certificado que se emitió</Button>
              </Link>
            )}
            {/* (16-dic) lo que toca de verdad: la lección que sigue, o la práctica que falta, la práctica final, el versículo o el examen */}
            {m.disponible && inscrito && ruta?.siguiente && ruta.siguiente.clave !== "lecciones" && (
              <div className="w-full max-w-md" data-testid="materia-continuar">
                <BotonSiguiente paso={ruta.siguiente} />
              </div>
            )}
            {m.disponible && inscrito && siguiente && (!ruta || ruta.siguiente?.clave === "lecciones") && (
              <Link href={`/academia/leccion/${siguiente.id}`}>
                <Button size="lg" className="fire-btn-primary h-12" data-testid="materia-continuar">{hechas ? "Continuar" : "Empezar"}: {siguiente.titulo} <ArrowRight className="w-4 h-4 ml-2" /></Button>
              </Link>
            )}
            {m.disponible && !inscrito && (
              !d.conSesion ? (
                <>
                  <a href={registroUrl(enlaceInscripcion(cerrada ? undefined : aqui))}><Button size="lg" className="fire-btn-primary h-12" data-testid="materia-inscribirme-gratis">Inscribirme gratis <ArrowRight className="w-4 h-4 ml-2" /></Button></a>
                  <a href={loginUrl(aqui)} className="inline-flex items-center min-h-12 px-1 font-semibold text-ac-pri-texto underline underline-offset-4" data-testid="materia-entrar">Ya tengo cuenta: entrar</a>
                </>
              ) : !d.matriculado ? (
                <Link href={enlaceInscripcion(cerrada ? undefined : aqui)}>
                  <Button size="lg" className="fire-btn-primary h-12" data-testid="materia-inscribirme-academia">Inscribirme en la academia <ArrowRight className="w-4 h-4 ml-2" /></Button>
                </Link>
              ) : cerrada ? null : (
                <Button size="lg" className="fire-btn-primary h-12" onClick={inscribir} disabled={inscribiendo} data-testid="materia-inscribirme">
                  {inscribiendo ? "Inscribiendo…" : "Inscribirme en esta materia"}
                </Button>
              )
            )}
            {m.disponible && !inscrito && primera && (
              <Link href={`/academia/leccion/${primera.id}`}>
                <Button variant="outline" size="lg" className="h-12" data-testid="materia-primera-gratis"><BookOpen className="w-4 h-4 mr-2" /> Leer la primera lección</Button>
              </Link>
            )}
          </div>
          {m.disponible && !inscrito && d.conSesion && !d.matriculado && !cerrada && (
            <p className="text-sm text-muted-foreground mt-3 max-w-2xl">Primero te inscribes en la academia (unos 2 minutos) y después, aquí mismo, en la materia. Ambas quedan aprobadas al instante.</p>
          )}
          {cerrada && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border border-border bg-background/70 px-4 py-2.5" data-testid="materia-cerrada">
              <p className="flex items-center gap-2 text-sm font-semibold"><Lock className="w-4 h-4 shrink-0 text-muted-foreground" aria-hidden /> <span>{d.matriculado ? `Para inscribirte te falta ${d.requisitos.join(" y ")}.` : `Esta materia se abre al ${d.requisitos.join(" y ")}. Empieza por el Nivel 1.`}</span></p>
              {d.matriculado && <Link href={`/academia/nivel/${nivelQuePide(m)}`} className="inline-flex items-center gap-1 min-h-11 text-sm font-semibold text-ac-pri-texto underline underline-offset-4">Ver lo que me falta <ArrowRight className="w-4 h-4" /></Link>}
            </div>
          )}
          {aviso && <p className="text-sm text-ac-pri-texto mt-3" role="alert">{aviso}</p>}
          {inscrito && d.inscrita && <p className="text-xs text-muted-foreground mt-3" data-testid="materia-inscrita-desde">Inscrito desde el {fechaLarga(d.inscrita)}.</p>}
        </div>
      </section>

      {d.vistaPrevia && <AvisoVistaPrevia />}

      <div className="max-w-4xl mx-auto px-4 pt-4 pb-10 md:py-10 space-y-6 md:space-y-8">
        {!m.disponible && <EnPreparacion d={d} />}
        {m.disponible && !inscrito && d.docente && (
          <div className="glass-card p-4 flex items-start gap-3 border border-ac-info-b/40" role="note" data-testid="materia-vista-docente">
            <Eye className="w-5 h-5 text-ac-info-b mt-0.5 shrink-0" />
            <p className="text-sm">
              <strong>Vista de la Administración.</strong> Como administrador puedes leer todas las lecciones sin inscribirte; no se guarda tu avance. Para
              cursarla como alumno, inscríbete en la materia: tu avance de alumno va aparte.
            </p>
          </div>
        )}

        {m.disponible && !inscrito && <Presentacion d={d} />}

        {/* (13-dic) tu nota, arriba: lo hecho con su nota, lo que falta y cuánto vale cada parte */}
        {m.disponible && inscrito && ruta && <CaminoParaAprobar ruta={ruta} conBoton={false} />}
        {m.disponible && inscrito && <TuNota d={d} />}

        {/* Lecciones (una materia en preparación sin lecciones todavía no muestra la lista vacía) */}
        {m.lecciones.length > 0 && <section>
          <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2"><BookOpen className="w-5 h-5 text-ac-fuego" /> Lecciones</h2>
          <ol className="space-y-2">
            {m.lecciones.map((l, i) => {
              const abre = m.disponible && (verLecciones || (primera?.id === l.id));
              const fila = (
                <div className={`glass-card p-4 flex items-center gap-3 ${abre ? "" : "opacity-80"}`} data-testid={`leccion-${l.id}`}>
                  {l.completada ? (
                    <CheckCircle2 className="w-5 h-5 text-ac-bien-b shrink-0" />
                  ) : abre ? (
                    <Circle className="w-5 h-5 text-muted-foreground shrink-0" />
                  ) : (
                    <Lock className="w-5 h-5 text-muted-foreground shrink-0" aria-label="Se abre al inscribirte" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{i + 1}. {l.titulo}</p>
                    <p className="text-xs text-muted-foreground">{l.base}</p>
                    {inscrito && <EstrellasDeLeccion materiaId={m.id} leccionId={l.id} />}
                  </div>
                  {/* en el teléfono, una debajo de la otra: así el título tiene lugar */}
                  <span className="flex flex-col items-end gap-0.5 sm:flex-row sm:items-center sm:gap-3 shrink-0">
                    {!inscrito && primera?.id === l.id && <span className="text-xs font-medium text-ac-bien-t">Abierta</span>}
                    {l.escuchar ? (
                      <span className="inline-flex items-center gap-1 text-xs text-ac-pri-texto" title="Se puede escuchar con la voz de la academia" data-testid={`leccion-voz-${l.id}`}>
                        <Headphones className="w-3.5 h-3.5" aria-hidden="true" /> <span className="sr-only">Para escuchar: </span>{l.escuchar} min
                      </span>
                    ) : null}
                    <Minutos min={l.minutos} />
                  </span>
                </div>
              );
              return <li key={l.id}>{abre ? <Link href={`/academia/leccion/${l.id}`} className="block">{fila}</Link> : fila}</li>;
            })}
          </ol>
          {m.disponible && !inscrito && !d.docente && <p className="text-xs text-muted-foreground mt-2">Las lecciones se abren al inscribirte en la materia.</p>}
        </section>}

        {m.disponible && inscrito && d.versiculo && d.matriculado && <Versiculo materiaId={m.id} estado={d.versiculo} />}
        {m.disponible && inscrito && d.versiculo && !d.matriculado && (
          <AvisoInscripcion
            texto={`Versículo de memoria · ${d.versiculo.ref}. Para practicarlo y guardar tu puntaje, completa tu inscripción en la academia.`}
            volver={aqui}
            boton="Completar mi inscripción"
          />
        )}

        {/* El camino de estrellas: la práctica de cada lección y la práctica final (solo si ya las tiene) */}
        {m.disponible && (
          <div id="practicas" className="scroll-mt-20">
            <CaminoPracticas materiaId={m.id} />
          </div>
        )}

        {/* Nivel 2 en adelante: las mini pruebas y el escrito breve */}
        {m.disponible && inscrito && d.minis.length > 0 && (
          <section id="mini-pruebas" className="glass-card p-5 scroll-mt-20" data-testid="materia-minis">
            <h2 className="font-display text-xl font-bold mb-2 flex items-center gap-2"><ListChecks className="w-5 h-5 text-ac-fuego" /> Mini pruebas</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Cada {MINI_PRUEBA.cada} lecciones, {MINI_PRUEBA.objetivas} preguntas, {textoSegundos(MINI_PRUEBA)}. Tienes {MINI_PRUEBA.intentos} intentos, cada uno con
              preguntas nuevas, y cuenta el mejor. Juntas pesan el {d.pesos.mini} % de la nota.
            </p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {d.minis.map((x) => (
                <li key={x.n} className="rounded-xl border border-border p-4" data-testid="materia-mini" data-n={x.n}>
                  <p className="font-semibold">Mini prueba {x.n} · lecciones {x.lecciones[0]} a {x.lecciones[x.lecciones.length - 1]}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{x.mejor != null ? `Mejor nota: ${x.mejor}` : "Todavía sin dar"} · intentos: {x.intentos} de {MINI_PRUEBA.intentos}</p>
                  {x.falta.length > 0 && <p className="text-xs mt-1">Para darla te falta {x.falta.join(" y ")}.</p>}
                  {x.cerrado && <p className="text-xs mt-1">{x.cerrado}</p>}
                  <Link href={`/academia/mini/${m.id}/${x.n}`}>
                    <Button size="sm" variant="outline" className="mt-3" data-testid="materia-ir-mini">{x.enCurso ? "Seguir con la mini prueba" : x.intentos ? "Ver la mini prueba" : "Dar la mini prueba"}</Button>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {m.disponible && inscrito && d.breve && (
          <section id="escrito" className="glass-card p-5 scroll-mt-20" data-testid="materia-breve">
            <h2 className="font-display text-xl font-bold mb-2 flex items-center gap-2"><PenLine className="w-5 h-5 text-ac-fuego" /> Escrito breve</h2>
            <p className="text-sm text-muted-foreground">
              Una respuesta de 80 a 300 palabras, con tus palabras y con citas de la Biblia, después de las lecciones. {ESCRITO_BREVE.entregas} entregas; cuenta la mejor.
              Pesa el {d.pesos.escritos} % de la nota.
            </p>
            <p className="text-sm mt-2">{d.breve.mejor != null ? `Mejor nota: ${d.breve.mejor}` : "Todavía sin entregar"} · entregas: {d.breve.entregas} de {d.breve.maxEntregas}</p>
            {d.breve.falta.length > 0 && <p className="text-xs mt-1">Para entregarlo te falta {d.breve.falta.join(" y ")}.</p>}
            <Link href={`/academia/escrito/${m.id}`}>
              <Button size="sm" variant="outline" className="mt-3" data-testid="materia-ir-escrito">{d.breve.entregas ? "Ver mi escrito" : "Escribirlo"}</Button>
            </Link>
          </section>
        )}


        {/* Examen final */}
        {m.disponible && inscrito && medida && (
          <section id="examen" className="glass-card p-5 scroll-mt-20" data-testid="materia-examen">
            <h2 className="font-display text-xl font-bold mb-2 flex items-center gap-2"><ClipboardCheck className="w-5 h-5 text-ac-fuego" /> Examen final</h2>
            <ul className="text-sm text-muted-foreground space-y-1 mb-4">
              <li>Parte A: {medida.objetivas} preguntas objetivas, {textoSegundos(medida)}, repartidas por todas las lecciones.</li>
              <li>Parte B: {parteEscrita(medida)}, desde tu celular y con corrección automática.</li>
              <li>Pesa {medida.pesoObjetiva} % la parte objetiva y {100 - medida.pesoObjetiva} % la escrita. Se aprueba con {APRUEBA}.</li>
            </ul>
            {ex ? (
              <>
                {ex.aprobado ? (
                  <p className="text-ac-bien-t font-medium flex items-center gap-2" data-testid="materia-aprobada-via">
                    <CheckCircle2 className="w-5 h-5" /> {d.via === "suficiencia" ? "Aprobaste la materia por suficiencia." : "Aprobaste el examen y la materia."}
                  </p>
                ) : ex.falta.length ? (
                  <p className="text-sm">Para darlo te falta {listaConY(ex.falta)}.</p>
                ) : ex.espera > 0 ? (
                  <p className="text-sm flex items-center gap-2"><Timer className="w-4 h-4" /> Podrás intentarlo otra vez en {tiempoTexto(ex.espera)}. Aprovecha para repasar.</p>
                ) : ex.repasar.length ? (
                  <p className="text-sm">Antes de intentarlo otra vez, vuelve a leer {ex.repasar.length === 1 ? "una lección" : `${ex.repasar.length} lecciones`} de la materia.</p>
                ) : null}
                <p className="text-xs text-muted-foreground mt-2">Intentos: {ex.intentos}{ex.mejor != null ? ` · Mejor nota: ${ex.mejor}` : ""}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/academia/examen/${m.id}`}>
                    <Button className="fire-btn-primary" data-testid="materia-ir-examen" disabled={!ex.enCurso && !ex.aprobado && (ex.falta.length > 0 || ex.espera > 0)}>
                      {ex.enCurso ? "Seguir con el examen" : ex.aprobado || ex.intentos ? "Ver el examen" : "Ir al examen"}
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <p className="text-sm">Entra con tu cuenta para dar el examen.</p>
            )}
          </section>
        )}

        {/* Suficiencia: para quien ya sabe lo que enseña la materia (una sola vez, antes del examen final) */}
        {m.disponible && inscrito && d.suficiencia && (
          <section className="glass-card p-5 border border-ac-pri/30" data-testid="materia-suficiencia">
            <h2 className="font-display text-xl font-bold mb-2 flex items-center gap-2"><Award className="w-5 h-5 text-ac-fuego" /> ¿Ya sabes lo que enseña esta materia?</h2>
            <p className="text-sm text-muted-foreground">
              Puedes aprobarla con el examen de suficiencia: {SUFICIENCIA.objetivas} preguntas de todas sus lecciones y {SUFICIENCIA.escritas} respuestas escritas, después de
              aprender su versículo. Se aprueba con {SUFICIENCIA.apruebaObjetiva} en la parte A y {SUFICIENCIA.apruebaEscrita} en la B, y se da una sola vez, antes del examen
              final. Si no apruebas, la cursas como siempre.
            </p>
            <Link href={`/academia/suficiencia/${m.id}`}>
              <Button variant="outline" className="mt-4" data-testid="materia-ir-suficiencia">{d.suficiencia.enCurso ? "Seguir con la suficiencia" : "Ver el examen de suficiencia"}</Button>
            </Link>
          </section>
        )}


        {/* Sílabo */}
        {m.silabo && (
          <section>
            <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2"><BookMarked className="w-5 h-5 text-ac-fuego" /> Sílabo de la materia</h2>
            <Accordion type="multiple" defaultValue={inscrito || !m.disponible ? ["proposito", "objetivos"] : []} className="glass-card px-4">
              <AccordionItem value="proposito">
                <AccordionTrigger>Propósito</AccordionTrigger>
                <AccordionContent><p className="text-[15px] leading-7">{m.silabo.proposito}</p></AccordionContent>
              </AccordionItem>
              <AccordionItem value="objetivos">
                <AccordionTrigger>Objetivos de aprendizaje</AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2">
                    {m.silabo.objetivos.map((o) => (
                      <li key={o.id} className="flex items-start gap-2 text-[15px]"><Target className="w-4 h-4 text-ac-fuego mt-1 shrink-0" /><span>{o.texto} <span className="text-xs text-muted-foreground">({BLOOM[o.bloom]})</span></span></li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="dimensiones">
                <AccordionTrigger>Lo que forma: conocer, ser y hacer</AccordionTrigger>
                <AccordionContent>
                  <dl className="space-y-2 text-[15px]">
                    <div><dt className="font-semibold">Conocer</dt><dd className="text-muted-foreground">{m.silabo.dimensiones.conocer}</dd></div>
                    <div><dt className="font-semibold">Ser</dt><dd className="text-muted-foreground">{m.silabo.dimensiones.ser}</dd></div>
                    <div><dt className="font-semibold">Hacer</dt><dd className="text-muted-foreground">{m.silabo.dimensiones.hacer}</dd></div>
                  </dl>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="bibliografia">
                <AccordionTrigger>Bibliografía</AccordionTrigger>
                <AccordionContent>
                  <p className="data-label mb-2">Básica</p>
                  <ul className="space-y-1 mb-4 text-[15px]">{m.silabo.bibliografia.basica.map((b) => <li key={b.titulo} className="flex gap-2"><Library className="w-4 h-4 mt-1 text-ac-fuego shrink-0" /><span>{b.autor}, <em>{b.titulo}</em>{b.editorial ? ` (${b.editorial})` : ""}{b.nota ? `. ${b.nota}` : ""}</span></li>)}</ul>
                  {m.silabo.bibliografia.complementaria.length > 0 && (
                    <>
                      <p className="data-label mb-2">Complementaria</p>
                      <ul className="space-y-1 text-[15px]">{m.silabo.bibliografia.complementaria.map((b) => <li key={b.titulo} className="flex gap-2"><Library className="w-4 h-4 mt-1 text-muted-foreground shrink-0" /><span>{b.autor}, <em>{b.titulo}</em>{b.editorial ? ` (${b.editorial})` : ""}{b.nota ? `. ${b.nota}` : ""}</span></li>)}</ul>
                    </>
                  )}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="recursos">
                <AccordionTrigger>Recursos</AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2 text-[15px]">
                    {m.silabo.recursos.map((r) => (
                      <li key={r.titulo} className="flex items-start gap-2">
                        {r.tipo === "video" ? <Video className="w-4 h-4 mt-1 text-ac-fuego shrink-0" /> : <BookOpen className="w-4 h-4 mt-1 text-ac-fuego shrink-0" />}
                        <span>
                          {r.url ? (
                            r.url.startsWith("/") ? <Link href={r.url} className="hover:underline">{r.titulo}</Link> : <a href={r.url} target="_blank" rel="noopener noreferrer" className="hover:underline inline-flex items-center gap-1">{r.titulo} <ExternalLink className="w-3 h-3" /></a>
                          ) : r.titulo}
                          <span className="text-muted-foreground"> · {r.fuente}{r.minutos ? ` · ${r.minutos} min` : ""}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/academia/recursos?materia=${encodeURIComponent(m.id)}`} className="mt-3 inline-flex items-center gap-1 text-sm text-ac-pri-texto hover:underline">
                    <Library className="w-4 h-4" /> Ver todos los recursos de esta materia, con los videos de sus lecciones
                  </Link>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </section>
        )}
        {m.silabo?.ampliada && <LecturaAmpliadaCard a={m.silabo.ampliada} materiaId={m.id} conSesion={d.conSesion} />}
      </div>
    </Layout>
  );
}
