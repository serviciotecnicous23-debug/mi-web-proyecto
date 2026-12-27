// Mis notas: el expediente académico del alumno (rediseñado el 25-dic-2026). Arriba, su promedio, sus medallas y sus
// cifras; después las materias que cursa, con su nota hasta ahora y con cuánto aprueban; las aprobadas, por nivel; lo que
// conviene reforzar; cómo estudia; su vitrina, sus niveles con sus certificados y lo último que hizo.
// Los datos salen de GET /api/academia/expediente y /api/academia/mi-avance; el PDF se hace en el servidor.
import { Link } from "wouter";
import { FileText } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { loginUrl } from "@/lib/login-redirect";
import { ACLARACION_DOCUMENTOS, medallaDe, type Medalla } from "@shared/academia-base";
import { noLlego, useAcademiaEstado, useExpediente, useMiAvance } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { fecha } from "@/components/academia/seguimiento";
import { VitrinaInsignias, insigniasDe } from "@/components/academia/insignias";
import { MenuAcademia } from "@/components/academia/menu-academia";
import { Volver } from "@/components/volver";
import { nivelActual } from "@/components/academia/salon/mapa-niveles";
import { TituloSalon } from "@/components/academia/salon/piezas";
import { MiEstudio } from "@/components/academia/notas/estudio";
import { NotaEnCurso, NotasAprobadas, type GrupoNotas } from "@/components/academia/notas/materias-notas";
import { MisNiveles, PortadaNotas, Reforzar, UltimasCosas } from "@/components/academia/notas/partes";
import "@/components/academia/notas/notas.css";

export default function AcademiaExpediente() {
  const q = useExpediente();
  const estado = useAcademiaEstado().data;
  const avance = useMiAvance(!!q.data).data;
  useTituloAcademia("Mis notas");
  if (q.isLoading) return <Cargando />;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia", texto: "Academia" }} />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!q.data) {
    const sinInscripcion = q.error?.status === 409;
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 pt-6 pb-20">
          <Volver a="/academia" texto="Academia" />
          <div className="py-14 text-center">
            <FileText className="w-12 h-12 mx-auto text-ac-fuego" />
            <p className="text-lg mt-4 mb-6">{sinInscripcion ? "Tu expediente empieza al inscribirte en la academia." : q.error?.message ?? "No se pudo cargar tu expediente."}</p>
            {sinInscripcion && <Link href={enlaceInscripcion("/academia/expediente")}><Button className="fire-btn-primary h-12 px-7">Inscribirme en la academia</Button></Link>}
            {q.error?.status === 401 && <a href={loginUrl("/academia/expediente")}><Button className="fire-btn-primary h-12 px-7">Entrar</Button></a>}
          </div>
        </div>
      </Layout>
    );
  }
  const d = q.data;
  const a = d.fila;
  const enCurso = d.materias.filter((m) => m.estado !== "aprobada");
  const aprobadas = d.materias.filter((m) => m.estado === "aprobada");
  const notas = aprobadas.flatMap((m) => (m.nota != null ? [m.nota] : []));
  const promedio = notas.length ? Math.round(notas.reduce((s, n) => s + n, 0) / notas.length) : null;
  const medallas: Record<Medalla, number> = { oro: 0, plata: 0, bronce: 0 };
  for (const n of notas) {
    const m = medallaDe(n);
    if (m) medallas[m]++;
  }
  // las aprobadas, por nivel; las de una especialidad, con su nombre
  const grupos: GrupoNotas[] = [];
  for (const m of aprobadas) {
    const esp = m.nivel ? null : estado?.especialidades.find((x) => x.materias.some((y) => y.id === m.id));
    const nv = m.nivel ? estado?.niveles.find((x) => x.n === m.nivel) : null;
    const clave = m.nivel ? `n${m.nivel}` : esp?.id ?? "esp";
    const g = grupos.find((x) => x.clave === clave);
    if (g) g.materias.push(m);
    else grupos.push({ clave, nivel: m.nivel ?? 0, titulo: nv ? `Nivel ${nv.n} · ${nv.nombre}` : m.nivel ? `Nivel ${m.nivel}` : esp?.nombre ?? "Especialidad", materias: [m] });
  }
  // el nivel más alto primero; las especialidades, al final
  grupos.sort((x, y) => (y.nivel || -1) - (x.nivel || -1));
  const actual = estado ? nivelActual(estado)?.n ?? 5 : 1;
  const especialidades = d.certificados.filter((c) => !c.revocado && c.tipo !== "nivel");
  return (
    <Layout>
      <div className="sa max-w-6xl mx-auto px-4 pt-6 pb-14" id="expediente-academia">
        <div className="mb-3">
          <Volver a="/academia/salon" texto="Mi salón" />
        </div>
        <PortadaNotas d={d} nivel={actual} promedio={promedio} medallas={medallas} minutos={avance?.estudio.minutosTotal ?? null} />
        <MenuAcademia actual="notas" className="mt-3" />

        <div className="sa-dos">
          <div>
            {!d.materias.length && (
              <div className="sa-tarjeta mt-4 p-5 text-center" data-testid="notas-vacio">
                <p className="sa-resumen">Todavía no te inscribiste en ninguna materia. Tus notas aparecerán aquí desde tu primera lección.</p>
                <Link href="/academia/salon" className="sa-boton mt-4" data-tono="oro"><span>Empezar mi primera materia</span></Link>
              </div>
            )}

            {enCurso.length > 0 && (
              <section aria-labelledby="notas-curso">
                <TituloSalon id="notas-curso">{enCurso.length === 1 ? "La materia que cursas" : "Las materias que cursas"}</TituloSalon>
                <div className="no-lista">{enCurso.map((m) => <NotaEnCurso key={m.id} m={m} />)}</div>
              </section>
            )}

            {grupos.length > 0 && (
              <section aria-labelledby="notas-aprobadas">
                <TituloSalon id="notas-aprobadas">Mis materias aprobadas</TituloSalon>
                <NotasAprobadas grupos={grupos} practicas={avance?.practicas} />
              </section>
            )}

            {estado && (
              <section aria-labelledby="notas-niveles">
                <TituloSalon id="notas-niveles">Mis niveles y certificados</TituloSalon>
                <MisNiveles e={estado} d={d} />
                {especialidades.length > 0 && (
                  <ul className="mt-2.5 grid gap-2.5">
                    {especialidades.map((c) => (
                      <li key={c.codigo}><Link href={`/academia/certificado/${c.codigo}`} className="sa-certificado"><span>{c.titulo}</span></Link></li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>

          <div>
            {avance && avance.estudio.semanas.length > 0 && (
              <section aria-labelledby="notas-estudio">
                <TituloSalon id="notas-estudio">Cómo estudio</TituloSalon>
                <MiEstudio a={avance} />
              </section>
            )}
            {avance && avance.ultimas.some((u) => u.tipo === "leccion" || u.tipo === "practica") && (
              <section aria-labelledby="notas-reforzar">
                <TituloSalon id="notas-reforzar">Lo que te conviene reforzar</TituloSalon>
                <Reforzar lista={avance.reforzar} />
              </section>
            )}
            <div className="mt-8"><VitrinaInsignias insignias={insigniasDe(d.materias)} /></div>
            {!!avance?.ultimas.length && (
              <section aria-labelledby="notas-ultimas">
                <TituloSalon id="notas-ultimas">Lo último que hice</TituloSalon>
                <UltimasCosas hechos={avance.ultimas} />
              </section>
            )}
          </div>
        </div>

        <div className="no-ficha">
          <p><span>{`Matrícula ${a.matricula}`}</span> · <span>{`Promoción ${a.promocion}`}</span> · <span>{`Desde el ${fecha(a.desde)}`}</span></p>
          {d.mentor && <p data-testid="expediente-mentor">Tu mentor en la academia: <strong className="text-foreground">{d.mentor.nombre}</strong></p>}
          <p className="text-xs">{ACLARACION_DOCUMENTOS}</p>
        </div>
      </div>
    </Layout>
  );
}
