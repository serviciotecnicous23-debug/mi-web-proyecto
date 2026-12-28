// Una especialidad (server/academia-especialidad.ts; rehecha el 25-dic-2026): la portada con su color y el botón dorado
// con lo que toca (inscribirse, seguir su materia, escribir el trabajo final), sus pasos hasta el certificado, sus
// materias con su botón o su candado, y el trabajo final. El certificado sale solo con las cinco materias y el trabajo.
import { Link, useParams } from "wouter";
import { ArrowRight, Award, BookOpen, Layers, ListTodo, Lock, PenLine, Star } from "lucide-react";
import { medallaDe, nivelQuePide, type AcademiaEstado, type EspecialidadDetalle, type MateriaResumen } from "@shared/academia-base";
import { materiaQueSigue, pasoQueToca, pasosDeEspecialidad, type PasoPlan } from "@shared/academia-plan";
import { noLlego, useAcademiaEstado, useEspecialidad } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { estaInscrito } from "@/components/academia/boton-materia";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { CabezaParte } from "@/components/academia/materia/partes";
import { IconoEspecialidad, MateriasEspecialidad } from "@/components/academia/plan/especialidad";
import { nivelQueFalta } from "@/components/academia/plan/fila-materia";
import { PasosDelPlan } from "@/components/academia/plan/pasos";
import { TrabajoFinal } from "@/components/academia/plan/trabajo-final";
import { IrAlPaso, useBajarAlAncla } from "@/components/academia/ruta-materia";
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

/** El botón dorado: lo que toca en la especialidad, según quién mira. */
function LoQueTocaAqui({ d, e, materias, toca }: { d: EspecialidadDetalle; e: AcademiaEstado | undefined; materias: MateriaResumen[]; toca: PasoPlan | null }) {
  const { inscribir, ocupada } = useInscribirme();
  const aqui = `/academia/especialidad/${d.id}`;
  if (d.certificado) return null;
  if (!d.conSesion) {
    return (
      <div className="mt-hacer">
        <a href={registroUrl(enlaceInscripcion())} className="campus-cta" data-testid="especialidad-inscribirme"><span>Inscribirme gratis</span> <ArrowRight aria-hidden /></a>
        <a href={loginUrl(aqui)} className="mt-ya">Ya tengo cuenta: entrar</a>
      </div>
    );
  }
  if (!e) return null;
  if (!estaInscrito(e)) {
    return <div className="mt-hacer"><Link href={enlaceInscripcion(aqui)} className="campus-cta" data-testid="especialidad-inscribirme"><span>Inscribirme en la academia</span> <ArrowRight aria-hidden /></Link></div>;
  }
  if (toca?.href) {
    return <div className="mt-hacer"><IrAlPaso href={toca.href} className="campus-cta" testId="especialidad-lo-que-toca"><PenLine aria-hidden /> <span>{toca.boton}</span></IrAlPaso></div>;
  }
  const abiertas = materias.filter((m) => m.estado === "en-curso" || (m.estado === "disponible" && !nivelQueFalta(e, m)));
  const sigue = materiaQueSigue(abiertas);
  if (sigue) {
    return (
      <div className="mt-hacer">
        {sigue.estado === "en-curso" ? (
          <Link href={`/academia/materia/${sigue.id}`} className="campus-cta" data-testid="especialidad-lo-que-toca"><BookOpen aria-hidden /> <span><span>Seguir con mi materia</span><small>{sigue.titulo}</small></span></Link>
        ) : (
          <button type="button" className="campus-cta" onClick={() => void inscribir(sigue, true)} disabled={!!ocupada} data-testid="especialidad-lo-que-toca">
            <BookOpen aria-hidden /> <span><span>{ocupada ? "Inscribiendo…" : "Inscribirme y empezar"}</span><small>{sigue.titulo}</small></span>
          </button>
        )}
      </div>
    );
  }
  const cerradas = materias.filter((m) => m.estado === "disponible");
  if (!cerradas.length) return null;
  const pide = Math.min(...cerradas.map(nivelQuePide));
  return (
    <div className="mt-hacer">
      <p className="mt-cerrada" data-testid="especialidad-cerrada"><Lock aria-hidden /> <span>{d.aprobadas ? `Las que te faltan se abren al completar el Nivel ${pide}.` : `Se abre al completar el Nivel ${pide}, sin esperar a nadie.`}</span></p>
      <Link href={`/academia/nivel/${pide}`} className="campus-cta" data-testid="especialidad-lo-que-falta"><span>Ver lo que me falta</span> <ArrowRight aria-hidden /></Link>
    </div>
  );
}

export default function AcademiaEspecialidad() {
  const { especialidadId } = useParams<{ especialidadId: string }>();
  const q = useEspecialidad(especialidadId);
  // (las materias con su botón y su candado, del mismo estado que usan el salón y el catálogo)
  const estado = useAcademiaEstado();
  const e = estado.data;
  const d = q.data;
  useTituloAcademia(d ? `Especialidad · ${d.nombre}` : "Especialidad");
  useBajarAlAncla(!!d && !!e);
  if (q.isLoading) return <Cargando />;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia/catalogo?ver=especialidades", texto: "Especialidades" }} />;
  if (!estado.isLoading && noLlego(estado)) return <NoCargo q={estado} volver={{ a: "/academia/catalogo?ver=especialidades", texto: "Especialidades" }} />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!d) {
    return (
      <Layout>
        <div className="sa max-w-3xl mx-auto px-4 pt-6 pb-20">
          <Volver a="/academia/catalogo?ver=especialidades" texto="Especialidades" />
          <div className="sa-vacio mt-6">
            <p>{q.error?.message ?? "No se encontró la especialidad."}</p>
            <Link href="/academia/catalogo?ver=especialidades" className="sa-boton mt-4"><span>Ver las especialidades</span></Link>
          </div>
        </div>
      </Layout>
    );
  }
  const materias = e?.especialidades.find((x) => x.id === d.id)?.materias ?? [];
  const total = d.materias.length;
  const inscrito = !!e && estaInscrito(e);
  const pasos = pasosDeEspecialidad(d);
  const toca = inscrito && !d.certificado ? pasoQueToca(pasos) : null;
  const empezada = d.materias.some((m) => m.estado === "en-curso" || m.estado === "aprobada");
  return (
    <Layout>
      <div className="sa campus-pagina mx-auto max-w-6xl px-4 pb-16 pt-6" data-esp={d.id} data-testid="pagina-especialidad">
        <div className="mb-3"><Volver a="/academia/catalogo?ver=especialidades" texto="Especialidades" /></div>
        <header className="sa-hero pl-portada">
          <div className="pl-portada-fila">
            <IconoEspecialidad id={d.id} />
            <div>
              <p className="sa-ante">Especialidad</p>
              <h1 tabIndex={-1} data-testid="especialidad-titulo">{d.nombre}</h1>
            </div>
            {empezada && (
              <Aro pct={(100 * d.aprobadas) / Math.max(1, total)} tam={66} grosor={6} color="#ffcf66">
                <span role="img" aria-label={`${d.aprobadas} de ${total} materias aprobadas`}><b aria-hidden>{d.aprobadas}</b><small aria-hidden>{`de ${total}`}</small></span>
              </Aro>
            )}
          </div>
          <p>{d.resumen}</p>
          <ul className="sa-datos">
            <li className="sa-chip"><BookOpen aria-hidden /> <span>{`${total} materias`}</span></li>
            <li className="sa-chip"><PenLine aria-hidden /> <span>1 trabajo final</span></li>
            <li className="sa-chip"><Award aria-hidden /> <span>Certificado de Especialidad</span></li>
          </ul>
          <LoQueTocaAqui d={d} e={e} materias={materias} toca={toca} />
        </header>
        {d.vistaPrevia && <div className="-mx-4"><AvisoVistaPrevia /></div>}

        {d.certificado && (
          <section className="sa-tarjeta pl-completo" data-testid="especialidad-certificado">
            {d.nota != null && <MedallaNota nota={d.nota} medalla={medallaDe(d.nota)} />}
            <h2>¡Completaste la especialidad!</h2>
            <p>Tu nota es el promedio de todas las materias y del trabajo final.</p>
            {d.honores && <span className="sa-chip mt-2.5" data-tono="oro"><Star aria-hidden /> <span>Con honores</span></span>}
            <Link href={`/academia/certificado/${d.certificado}`} className="campus-cta"><Award aria-hidden /> <span>Ver mi certificado</span></Link>
          </section>
        )}

        <div className="pl-dos">
          <aside className="pl-lado">
            <section className="mt-parte" data-testid="especialidad-pasos">
              <CabezaParte icono={ListTodo} titulo={d.certificado ? "Lo que cumpliste" : "Para completarla"} detalle={d.certificado ? "Los tres pasos, completos." : "Tres pasos, a tu ritmo."} estado={d.certificado ? "hecho" : undefined} />
              <PasosDelPlan pasos={pasos} toca={toca?.id} />
            </section>
          </aside>
          <div className="pl-cuerpo">
            <section className="mt-parte" id="materias">
              <CabezaParte
                icono={BookOpen}
                titulo="Las materias"
                detalle={empezada ? `${d.aprobadas} de ${total} aprobadas` : "Toca una para ver lo que se aprende y sus lecciones."}
                estado={d.aprobadas >= total ? "hecho" : undefined}
              />
              {e && materias.length ? <MateriasEspecialidad e={e} materias={materias} /> : <div className="sa-tarjeta h-72 animate-pulse" aria-hidden />}
            </section>
            <TrabajoFinal d={d} toca={toca?.id === "trabajo"} />
          </div>
        </div>
        <p className="sa-mas">
          <Link href="/academia/catalogo?ver=especialidades"><Layers aria-hidden /> <span>Ver las otras especialidades</span></Link>
        </p>
      </div>
    </Layout>
  );
}
