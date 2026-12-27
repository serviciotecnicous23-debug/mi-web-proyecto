// Una materia de la academia (rediseñada el 25-dic-2026). Sin inscripción, su presentación: lo que se aprende, cómo se
// estudia, sus lecciones, cómo sale la nota y para quién es. Inscrito: la portada con lo que toca, el índice que se queda
// arriba, su nota y cada parte en el orden en que se hace: las lecciones, el camino de estrellas con la práctica final,
// el versículo, las mini pruebas, el escrito y el examen. Lo vigila server/academia-orden-paginas.test.ts.
import { Link, useParams } from "wouter";
import { Eye, Star } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { examenDe } from "@shared/academia-base";
import { noLlego, useMateria } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { AvisoInscripcion, AvisoVistaPrevia, Cargando, PantallaCerrada } from "@/components/academia/ui";
import { AsignacionDeMateria } from "@/components/academia/asignaciones";
import { EnPreparacion } from "@/components/academia/en-preparacion";
import { LecturaAmpliadaCard } from "@/components/academia/lectura-ampliada";
import { IndiceMateria } from "@/components/academia/materia/indice";
import { CabezaParte, EscritoBreve, ExamenMateria, LeccionesMateria, MiniPruebas, Suficiencia } from "@/components/academia/materia/partes";
import { BotonInscribirme, PortadaMateria } from "@/components/academia/materia/portada";
import { AsiVasAEstudiar, ComoSaleLaNota, EnElPlan, LoQueAprenderas, ParaQuienEs, SobreMateria } from "@/components/academia/materia/sobre";
import { VersiculoMateria } from "@/components/academia/materia/versiculo";
import { useBajarAlAncla, useRutaMateria } from "@/components/academia/ruta-materia";
import { tonoDe } from "@/components/academia/salon/piezas";
import { TuNota } from "@/components/academia/tu-nota";
import { CaminoPracticas } from "@/components/practicas/camino";
import { Volver } from "@/components/volver";
import "@/components/academia/campus.css";
import "@/components/academia/materia/materia.css";

const fechaLarga = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });

export default function AcademiaMateria() {
  const { materiaId } = useParams<{ materiaId: string }>();
  const q = useMateria(materiaId);
  useTituloAcademia(q.data?.materia.titulo ?? "Materia");
  // (16-dic) lo que toca ahora y los pasos en orden; y al llegar con #parte, bajar hasta ahí
  const ruta = useRutaMateria(materiaId);
  useBajarAlAncla(!!q.data && (!q.data.inscrita || !!ruta));
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  const d = q.data;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia", texto: "Academia" }} />;
  if (!d) {
    return (
      <Layout>
        <div className="sa max-w-3xl mx-auto px-4 pt-6 pb-20">
          <Volver a="/academia" texto="Academia" />
          <div className="sa-vacio mt-6">
            <p>{q.error?.message ?? "No se encontró la materia."}</p>
            <Link href="/academia/catalogo" className="sa-boton mt-4"><span>Ver todas las materias</span></Link>
          </div>
        </div>
      </Layout>
    );
  }
  const m = d.materia;
  const inscrito = !!d.inscrita;
  const abierta = m.disponible && inscrito;
  const practicas = ruta?.pasos.find((p) => p.clave === "practicas");
  return (
    <Layout>
      <div className="sa campus-pagina max-w-6xl mx-auto px-4 pt-6 pb-14" data-nivel={tonoDe(m)} data-testid="materia">
        {/* (16-dic) el alumno, sin página anterior: a su salón */}
        <div className="mb-3"><Volver a={d.matriculado ? "/academia/salon" : "/academia"} texto={d.matriculado ? "Mi salón" : "Academia"} /></div>
        <PortadaMateria d={d} ruta={ruta} />
        <AsignacionDeMateria materiaId={m.id} activo={!!d.conSesion} />
        {d.vistaPrevia && <div className="-mx-4"><AvisoVistaPrevia /></div>}
        {m.disponible && !inscrito && d.docente && (
          <p className="sa-aviso mt-3.5" role="note" data-testid="materia-vista-docente">
            <i aria-hidden><Eye /></i>
            <span><strong>Vista de la Administración.</strong> <span>Puedes leer todas las lecciones sin inscribirte y no se guarda tu avance.</span></span>
          </p>
        )}
        {!m.disponible && <EnPreparacion d={d} />}

        {abierta && ruta && <IndiceMateria ruta={ruta} />}
        {abierta ? (
          <div className="mt-dos">
            <TuNota d={d} />
            <div className="mt-principal">
              <LeccionesMateria d={d} ruta={ruta} />
              {/* La práctica de cada lección y la práctica final (solo si la materia ya las tiene) */}
              <div id="practicas" className="mt-parte empty:hidden">
                <CaminoPracticas
                  materiaId={m.id}
                  titulo={<CabezaParte icono={Star} titulo="Camino de estrellas" detalle={practicas?.detalle} estado={practicas?.estado === "cerrado" ? "abierto" : practicas?.estado} toca={ruta?.siguiente?.clave === "practicas" || ruta?.siguiente?.clave === "final"} />}
                />
              </div>
              {d.versiculo && d.matriculado && <VersiculoMateria materiaId={m.id} estado={d.versiculo} toca={ruta?.siguiente?.clave === "versiculo"} />}
              {d.versiculo && !d.matriculado && (
                <div className="mt-parte">
                  <AvisoInscripcion
                    texto={`Versículo de memoria · ${d.versiculo.ref}. Para practicarlo y guardar tu puntaje, completa tu inscripción en la academia.`}
                    volver={`/academia/materia/${m.id}`}
                    boton="Completar mi inscripción"
                  />
                </div>
              )}
              <MiniPruebas d={d} ruta={ruta} />
              <EscritoBreve d={d} ruta={ruta} />
              {examenDe(m) && <ExamenMateria d={d} ruta={ruta} />}
              <Suficiencia d={d} />
            </div>
            <div className="mt-abajo">
              <SobreMateria d={d} />
              {m.silabo?.ampliada && <LecturaAmpliadaCard a={m.silabo.ampliada} materiaId={m.id} conSesion={d.conSesion} />}
              {d.inscrita && <p className="sa-ayuda mt-4! text-center" data-testid="materia-inscrita-desde">{`Te inscribiste el ${fechaLarga(d.inscrita)}.`}</p>}
            </div>
          </div>
        ) : m.disponible ? (
          <div className="mt-dos">
            <div className="mt-principal">
              <LoQueAprenderas d={d} />
              <AsiVasAEstudiar d={d} />
              {m.lecciones.length > 0 && <LeccionesMateria d={d} ruta={null} />}
              <div className="mt-6"><BotonInscribirme d={d} /></div>
              {/* quien ya hizo prácticas aquí las sigue viendo */}
              <div id="practicas" className="mt-parte empty:hidden">
                <CaminoPracticas materiaId={m.id} siPractico titulo={<CabezaParte icono={Star} titulo="Camino de estrellas" />} />
              </div>
            </div>
            <div className="mt-abajo mt-solo">
              <ParaQuienEs d={d} />
              <ComoSaleLaNota d={d} />
              <SobreMateria d={d} presentada />
              {m.silabo?.ampliada && <LecturaAmpliadaCard a={m.silabo.ampliada} materiaId={m.id} conSesion={d.conSesion} />}
            </div>
          </div>
        ) : (
          <SobreMateria d={d} />
        )}
        {d.conSesion && <EnElPlan d={d} />}
      </div>
    </Layout>
  );
}
