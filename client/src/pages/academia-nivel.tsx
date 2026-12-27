// Un nivel de la academia (server/academia-nivel.ts; rehecho el 25-dic-2026): la portada con su color, lo que lleva el
// alumno y el botón dorado con lo que toca ahora para completarlo; lo que pide, un paso por renglón que lleva a donde se
// hace; sus materias con su botón, las actividades (desde el Nivel 2), el examen integral y el pacto. Al completarlo, la
// fiesta con su certificado y lo que se le abrió. Lo que toca lo decide shared/academia-plan.ts.
import { useState, type ReactNode } from "react";
import { Link, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Award, BookOpen, CheckCircle2, ClipboardCheck, Clock, GraduationCap, HandHeart, Layers, ListChecks, ListTodo, Lock, PenLine, Star, Target, Timer } from "lucide-react";
import { ACTIVIDADES_NIVEL } from "@shared/academia-actividades";
import { medallaDe, type AcademiaEstado, type NivelEstado } from "@shared/academia-base";
import { pasoQueToca, pasosDeNivel, type PasoPlan } from "@shared/academia-plan";
import { aceptarPacto, noLlego, tiempoTexto, useAcademiaEstado, useActividades, useNivel } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { estaInscrito } from "@/components/academia/boton-materia";
import { CabezaParte } from "@/components/academia/materia/partes";
import { ActividadesDelNivel } from "@/components/academia/plan/actividades";
import { FilaDelPlan } from "@/components/academia/plan/fila-materia";
import { ICONO_PLAN, PasosDelPlan } from "@/components/academia/plan/pasos";
import { IrAlPaso, useBajarAlAncla } from "@/components/academia/ruta-materia";
import { loQueToca, nivelCerrado } from "@/components/academia/salon/mapa-niveles";
import { Aro, MedallaNota } from "@/components/academia/salon/piezas";
import { useTituloAcademia } from "@/components/academia/titulo";
import { AvisoVistaPrevia, Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { Layout } from "@/components/layout";
import { Volver } from "@/components/volver";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "@/components/academia/materia/materia.css";
import "@/components/academia/plan/plan.css";

type NivelDelPlan = AcademiaEstado["niveles"][number];
const fecha = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });

/** El botón dorado: lo que toca para completar el nivel, según quién mira. */
function LoQueTocaAqui({ v, e, cerrado, toca, pasos }: { v: NivelEstado; e: AcademiaEstado | undefined; cerrado: string | null; toca: PasoPlan | null; pasos: PasoPlan[] }) {
  if (v.completado) return null;
  if (!v.conSesion) {
    return (
      <div className="mt-hacer">
        <a href={registroUrl(enlaceInscripcion())} className="campus-cta" data-testid="nivel-inscribirme"><span>Inscribirme gratis</span> <ArrowRight aria-hidden /></a>
        <a href={loginUrl(`/academia/nivel/${v.nivel.n}`)} className="mt-ya">Ya tengo cuenta: entrar</a>
      </div>
    );
  }
  if (e && !estaInscrito(e)) {
    return (
      <div className="mt-hacer">
        <Link href={enlaceInscripcion(`/academia/nivel/${v.nivel.n}`)} className="campus-cta" data-testid="nivel-inscribirme"><span>Inscribirme en la academia</span> <ArrowRight aria-hidden /></Link>
      </div>
    );
  }
  if (cerrado) {
    const ahora = e ? loQueToca(e) : null;
    return (
      <div className="mt-hacer">
        <p className="mt-cerrada" data-testid="nivel-cerrado"><Lock aria-hidden /> <span>{cerrado}</span></p>
        {ahora && <Link href={ahora.href} className="campus-cta" data-testid="nivel-lo-que-toca"><span>{ahora.texto}</span> <ArrowRight aria-hidden /></Link>}
      </div>
    );
  }
  if (!toca?.href) {
    // ya hizo todo lo que podía hacer: falta que lo confirmen, o que pase el tiempo
    const espera = pasos.some((p) => p.estado === "espera");
    return espera ? <p className="mt-cerrada mt-3" data-testid="nivel-en-espera"><Clock aria-hidden /> <span>Ya hiciste lo tuyo. Te llegará un aviso en cuanto puedas seguir.</span></p> : null;
  }
  const Icono = ICONO_PLAN[toca.id] ?? Award;
  return (
    <div className="mt-hacer">
      <IrAlPaso href={toca.href} className="campus-cta" testId="nivel-lo-que-toca">
        <Icono aria-hidden /> <span><span>{toca.boton}</span>{toca.de && <small>{toca.de}</small>}</span>
      </IrAlPaso>
    </div>
  );
}

function Portada({ v, e, cerrado, toca, pasos }: { v: NivelEstado; e: AcademiaEstado | undefined; cerrado: string | null; toca: PasoPlan | null; pasos: PasoPlan[] }) {
  const nv = v.nivel;
  const hechos = pasos.filter((p) => p.estado === "hecho").length;
  const conAvance = v.conSesion && (!e || estaInscrito(e)) && !cerrado;
  return (
    <header className="sa-hero pl-portada">
      <div className="pl-portada-fila">
        <div>
          <p className="sa-ante"><span>{`Nivel ${nv.n}`}</span> · <span>{nv.para}</span></p>
          <h1 tabIndex={-1} data-testid="nivel-titulo">{nv.nombre}</h1>
        </div>
        {v.completado ? (
          <span className="pl-escudo" data-hecho aria-hidden>{nv.n}</span>
        ) : conAvance ? (
          <Aro pct={(100 * hechos) / Math.max(1, pasos.length)} tam={76} grosor={7} color="#ffcf66">
            <span role="img" aria-label={`${hechos} de ${pasos.length} requisitos cumplidos`}><b aria-hidden>{hechos}</b><small aria-hidden>{`de ${pasos.length}`}</small></span>
          </Aro>
        ) : (
          <span className="pl-escudo" aria-hidden>{cerrado ? <Lock /> : nv.n}</span>
        )}
      </div>
      {!v.completado && <p>{nv.descripcion}</p>}
      <ul className="sa-datos">
        <li className="sa-chip"><Award aria-hidden /> <span>{nv.recibe}</span></li>
        <li className="sa-chip"><Timer aria-hidden /> <span>{nv.ritmo}</span></li>
        <li className="sa-chip"><BookOpen aria-hidden /> <span>{`${v.materias.total} materias`}</span></li>
      </ul>
      <LoQueTocaAqui v={v} e={e} cerrado={cerrado} toca={toca} pasos={pasos} />
    </header>
  );
}

/** El nivel completo: su promedio, su certificado y lo que se le abrió (24-dic). */
function Completado({ v }: { v: NivelEstado }) {
  const nv = v.nivel;
  return (
    <section className="sa-tarjeta pl-completo" data-testid="nivel-completado">
      {v.promedio != null ? <MedallaNota nota={v.promedio} medalla={medallaDe(v.promedio)} /> : <GraduationCap className="mx-auto h-14 w-14 text-ac-fuego" aria-hidden />}
      <h2>{`¡Completaste el Nivel ${nv.n}!`}</h2>
      <p>{fecha(v.completado!)}</p>
      {v.honores && <span className="sa-chip mt-2.5" data-tono="oro"><Star aria-hidden /> <span>Con honores</span></span>}
      {v.certificado && (
        <Link href={`/academia/certificado/${v.certificado}`} className="campus-cta" data-testid="nivel-certificado"><Award aria-hidden /> <span>Ver mi certificado</span></Link>
      )}
      {nv.n < 5 && (
        <div className="pl-abrio" data-testid="nivel-se-abrio">
          <strong>Ya se abrió para ti</strong>
          <div>
            <Link href={`/academia/nivel/${nv.n + 1}`} className="sa-boton"><GraduationCap aria-hidden /> <span>{`El Nivel ${nv.n + 1}`}</span></Link>
            {(nv.n === 1 || nv.n === 3) && (
              <Link href="/academia/catalogo?ver=especialidades" className="sa-boton" data-tono="suave" data-testid="nivel-especialidades"><Layers aria-hidden /> <span>{nv.n === 1 ? "Las especialidades" : "Las materias avanzadas"}</span></Link>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Materias({ v, e, n, cerrado }: { v: NivelEstado; e: AcademiaEstado | undefined; n: NivelDelPlan | undefined; cerrado: string | null }) {
  const [vista, setVista] = useState<string | null>(null);
  const listas = v.materias.total > 0 && v.materias.aprobadas >= v.materias.total;
  return (
    <section className="mt-parte" id="materias" data-testid="nivel-materias">
      <CabezaParte
        icono={BookOpen}
        titulo="Las materias"
        detalle={v.conSesion && v.materias.aprobadas ? `${v.materias.aprobadas} de ${v.materias.total} aprobadas` : "Toca una para ver lo que se aprende y sus lecciones."}
        estado={listas ? "hecho" : undefined}
      />
      {e && n ? (
        <ul className="sa-tarjeta sa-lista">
          {n.materias.map((m, i) => (
            <FilaDelPlan key={m.id} e={e} m={m} numero={i + 1} yaDicho={!!cerrado && v.conSesion} abierta={vista === m.id} alAbrir={() => setVista((x) => (x === m.id ? null : m.id))} />
          ))}
        </ul>
      ) : (
        <div className="sa-tarjeta h-80 animate-pulse" aria-hidden />
      )}
    </section>
  );
}

function Integral({ v }: { v: NivelEstado }) {
  const x = v.integral;
  let pie: ReactNode = null;
  if (x && v.conSesion) {
    pie = x.aprobado ? (
      <p className="pl-lista-hecha"><CheckCircle2 aria-hidden /> <span>{`Aprobado con ${x.mejor}`}</span></p>
    ) : x.falta.length ? (
      <p className="mt-dice">Se abre cuando apruebes todas las materias del nivel.</p>
    ) : x.espera > 0 ? (
      <p className="mt-espera"><Clock aria-hidden /> <span>{`Podrás intentarlo otra vez en ${tiempoTexto(x.espera)}.`}</span></p>
    ) : null;
  }
  return (
    <section className="mt-parte" id="integral" data-testid="nivel-integral">
      <CabezaParte icono={ClipboardCheck} titulo="El examen integral" detalle="Un solo examen con lo de todas las materias del nivel." estado={x?.aprobado ? "hecho" : !x || (v.conSesion && x.falta.length) ? "cerrado" : undefined} />
      <div className="sa-tarjeta mt-cuerpo">
        {!x ? (
          <p className="mt-dice">Estará disponible cuando todas las materias del nivel estén listas.</p>
        ) : (
          <>
            <ul className="sa-datos">
              <li className="sa-chip"><ListChecks aria-hidden /> <span>{`${x.medida.objetivas} preguntas`}</span></li>
              <li className="sa-chip"><PenLine aria-hidden /> <span>{`${x.medida.escritas} respuestas escritas`}</span></li>
              <li className="sa-chip"><Target aria-hidden /> <span>{`Se aprueba con ${x.aprueba}`}</span></li>
              {x.intentos > 0 && <li className="sa-chip"><span>{x.intentos === 1 ? "1 intento" : `${x.intentos} intentos`}</span></li>}
              {x.mejor != null && !x.aprobado && <li className="sa-chip" data-tono="oro"><span>{`Tu mejor nota: ${x.mejor}`}</span></li>}
            </ul>
            {pie}
            {v.conSesion && (
              <Link href={`/academia/integral/${v.nivel.n}`} className="sa-boton" data-tono={x.aprobado || x.falta.length || x.espera > 0 || v.completado ? "suave" : undefined} data-testid="nivel-ir-integral">
                <span>{x.aprobado ? "Ver el examen integral" : x.enCurso ? "Seguir con el examen integral" : x.falta.length ? "Ver cómo es" : "Ir al examen integral"}</span> <ArrowRight aria-hidden />
              </Link>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function Pacto({ v, alAceptar }: { v: NivelEstado; alAceptar: (nuevo: NivelEstado) => void }) {
  const p = v.pacto!;
  const [acepto, setAcepto] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const puede = !!v.integral?.aprobado && !p.aceptado && v.conSesion;
  const aceptar = async () => {
    setOcupado(true);
    setError(null);
    try {
      alAceptar(await aceptarPacto(v.nivel.n));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <section className="mt-parte" id="pacto" data-testid="nivel-pacto">
      <CabezaParte
        icono={HandHeart}
        titulo={p.titulo}
        detalle={p.aceptado ? undefined : puede ? "Ya puedes aceptarlo." : "Lo aceptarás al final del nivel, después del examen integral."}
        estado={p.aceptado ? "hecho" : puede || !v.conSesion ? undefined : "cerrado"}
      />
      <div className="sa-tarjeta pl-pacto">
        <p>{p.intro}</p>
        <ol>
          {p.compromisos.map((c, i) => (
            <li key={c.ref}><b aria-hidden>{i + 1}</b> <span><span>{c.texto}</span> <small>({c.ref})</small></span></li>
          ))}
        </ol>
        <p className="pl-cierre">{p.cierre}</p>
        {p.aceptado ? (
          <p className="pl-lista-hecha" data-testid="pacto-aceptado"><CheckCircle2 aria-hidden /> <span>{`Aceptado el ${fecha(p.aceptado)}`}</span></p>
        ) : puede ? (
          <>
            <label className="pl-marca">
              <input type="checkbox" checked={acepto} onChange={(ev) => setAcepto(ev.target.checked)} data-testid="pacto-acepto" />
              <span>Con la ayuda de Dios, hago mío este pacto.</span>
            </label>
            {error && <p className="pl-mal" role="alert">{error}</p>}
            <button type="button" className="campus-cta" disabled={!acepto || ocupado} onClick={() => void aceptar()} data-testid="pacto-aceptar"><HandHeart aria-hidden /> <span>Aceptar el pacto</span></button>
          </>
        ) : null}
      </div>
    </section>
  );
}

export default function AcademiaNivel() {
  const { n } = useParams<{ n: string }>();
  const qc = useQueryClient();
  const q = useNivel(n);
  const estado = useAcademiaEstado();
  const e = estado.data;
  const v = q.data;
  useTituloAcademia(v ? `Nivel ${v.nivel.n} · ${v.nivel.nombre}` : "Nivel");
  const conActividades = !!v && !!v.conSesion && !!ACTIVIDADES_NIVEL[v.nivel.n];
  const actividades = useActividades(Number(n), conActividades);
  useBajarAlAncla(!!v && !!e && (!conActividades || !actividades.isLoading));
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia/catalogo", texto: "Catálogo" }} />;
  // (la lista de las materias sale del estado del alumno: sin él quedaba en blanco)
  if (!estado.isLoading && noLlego(estado)) return <NoCargo q={estado} volver={{ a: "/academia/catalogo", texto: "Catálogo" }} />;
  if (!v) {
    return (
      <Layout>
        <div className="sa max-w-3xl mx-auto px-4 pt-6 pb-20">
          <Volver a="/academia/catalogo" texto="Catálogo" />
          <div className="sa-vacio mt-6">
            <p>{q.error?.message ?? "No se encontró el nivel."}</p>
            <Link href="/academia/catalogo" className="sa-boton mt-4"><span>Ver todos los niveles</span></Link>
          </div>
        </div>
      </Layout>
    );
  }
  const nv = v.nivel;
  const delPlan = e?.niveles.find((x) => x.n === nv.n);
  const inscrito = !!e && estaInscrito(e);
  // (si la Administración ya le abrió una materia de este nivel, no se le dice que está cerrado)
  const empezado = !!delPlan?.materias.some((m) => m.estado === "en-curso" || m.estado === "aprobada");
  const cerrado = e && !v.completado && !empezado ? nivelCerrado(e.niveles, nv.n) : null;
  // (con cuenta pero sin inscribirse en la academia, mira lo mismo que un visitante)
  const pasos = pasosDeNivel(e && !inscrito ? { ...v, conSesion: false } : v, delPlan?.materias ?? [], actividades.data ?? null, !!cerrado);
  const toca = v.completado ? null : pasoQueToca(pasos);
  const alAceptar = (nuevo: NivelEstado) => {
    qc.setQueryData(["academia", "nivel", n], nuevo);
    void qc.invalidateQueries({ queryKey: ["academia", "estado"] });
    void qc.invalidateQueries({ queryKey: ["academia", "certificados"] });
  };
  return (
    <Layout>
      <div className="sa campus-pagina mx-auto max-w-6xl px-4 pb-16 pt-6" data-nivel={nv.n} data-testid="pagina-nivel">
        <div className="mb-3"><Volver a={inscrito ? "/academia/salon" : "/academia/catalogo"} texto={inscrito ? "Mi salón" : "Catálogo"} /></div>
        <Portada v={v} e={e} cerrado={cerrado} toca={toca} pasos={pasos} />
        {v.vistaPrevia && <div className="-mx-4"><AvisoVistaPrevia /></div>}
        {v.completado && <Completado v={v} />}
        <div className="pl-dos">
          <aside className="pl-lado">
            <section className="mt-parte" data-testid="nivel-requisitos">
              <CabezaParte icono={ListTodo} titulo={v.completado ? "Lo que cumpliste" : "Para completar el nivel"} detalle={(inscrito && !cerrado) || v.completado ? `${pasos.filter((p) => p.estado === "hecho").length} de ${pasos.length} cumplidos` : `Son ${pasos.length} cosas, a tu ritmo.`} estado={v.completado ? "hecho" : undefined} />
              <PasosDelPlan pasos={pasos} toca={inscrito ? toca?.id : undefined} />
            </section>
          </aside>
          <div className="pl-cuerpo">
            <Materias v={v} e={e} n={delPlan} cerrado={cerrado} />
            {conActividades && <ActividadesDelNivel n={nv.n} />}
            <Integral v={v} />
            {v.pacto && <Pacto v={v} alAceptar={alAceptar} />}
          </div>
        </div>
        <p className="sa-mas">
          <Link href={`/academia/catalogo?ver=${nv.n}`} data-testid="nivel-ver-catalogo"><Layers aria-hidden /> <span>Ver todo el plan de estudios</span></Link>
        </p>
      </div>
    </Layout>
  );
}
