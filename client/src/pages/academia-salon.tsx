// Mi salón (/academia/salon): la casa del alumno inscrito en la academia. Lo pidió Luis (15-nov): «su salón… su
// espacio con diferentes recursos»; el orden lo fijó el 22-dic-2026: «que las materias estén a la vista, que cuando entre
// alguien nuevo sepa de una vez dónde inscribirse… y al que ya tiene la continuación, ese resumen claro». El 25-dic pidió
// rehacerlo con el diseño del camino de estrellas y del panel. De arriba abajo: quién soy y mi semana, el menú, la
// materia que toca con su botón dorado, mis materias, mi camino, y después el tutor, los logros y las herramientas.
// Los personajes solo guían. Casi todo sale de lo que la academia ya sabe; el tiempo de estudio se guarda en
// server/academia-salon.ts. Los estilos están en components/academia/salon/salon.css.
import { IconoCampus, claveCampus, type ClaveCampus } from "@/components/academia/iconos-campus";
import { GuiaCampus, PatioAcademia } from "@/components/academia/campus";
import { companeroActivo } from "@/components/practicas/companero";
import { useCompanero } from "@/components/academia/actor";
import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Award, CalendarCheck2, ChevronRight, Compass, GraduationCap, Highlighter, IdCard, ListChecks, NotebookPen } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { useToast } from "@/hooks/use-toast";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import type { Aspecto } from "@shared/academia-personaje";
import {
  cambiarMetaEstudio, useAcademiaEstado, useActividades, useCarne, useCertificados, useDiagnostico, useEspecialidad, useEstudio,
} from "@/components/academia/api";
import { TarjetaAcompanados } from "@/components/academia/mentores";
import { Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { MisAsignacionesPortada } from "@/components/academia/asignaciones";
import { TarjetaMisLogros } from "@/components/academia/logros";
import { MenuAcademia } from "@/components/academia/menu-academia";
import { CabeceraSalon } from "@/components/academia/salon/cabecera";
import { CaminoEspecialidades, CaminoNiveles } from "@/components/academia/salon/mapa-niveles";
import { MateriaPrincipal } from "@/components/academia/salon/materia-principal";
import { MisMaterias } from "@/components/academia/salon/mis-materias";
import { TituloSalon } from "@/components/academia/salon/piezas";
import { TarjetaTutor, useTutorVista } from "@/components/practicas/tutor";
import { useCuaderno, useResaltados } from "@/components/cuaderno/api";
import { CarteleraSalon } from "@/components/academia/cartelera";

type Icono = React.ComponentType<{ className?: string }>;

/** Cada bloque entra suave, uno tras otro (quieto si el teléfono pide menos movimiento). */
function Bloque({ i, children, className = "" }: { i: number; children: React.ReactNode; className?: string }) {
  const quieto = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={quieto ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 28, delay: quieto ? 0 : Math.min(i, 5) * 0.045 }}
    >
      {children}
    </motion.div>
  );
}

/** Un aviso con algo que espera una respuesta: todo el renglón se toca (cómodo en el teléfono). */
function Aviso({ href, icono: I, children, testId }: { href: string; icono: Icono; children: React.ReactNode; testId?: string }) {
  return (
    <li>
      <Link href={href} className="sa-aviso" data-testid={testId}>
        <i aria-hidden><I /></i>
        <span>{children}</span>
        <ChevronRight aria-hidden />
      </Link>
    </li>
  );
}

// ---------------------------------------------------------------- los avisos (solo si hay algo que responder)

/** El trabajo final de una especialidad con sus cinco materias aprobadas, si ya se puede entregar y no se entregó. */
function AvisoTrabajoFinal({ id }: { id: string }) {
  const q = useEspecialidad(id);
  const d = q.data;
  const t = d?.trabajo;
  if (!d || !t || d.certificado || t.cerrado || t.falta.length || t.entregas > 0) return null;
  return (
    <Aviso href={`/academia/especialidad/${id}#trabajo-final`} icono={Award} testId="salon-trabajo-final">
      El trabajo final de «{d.nombre}» está listo
    </Aviso>
  );
}

const fechaLarga = (aaaammdd: string) => new Date(`${aaaammdd}T12:00:00`).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });

/** Las actividades del nivel en curso: las devueltas, para corregirlas, y la defensa del proyecto, si ya tiene fecha. */
function AvisosDelNivel({ nivel }: { nivel: number }) {
  const q = useActividades(nivel);
  const a = q.data;
  if (!a) return null;
  const devueltas = [a.evangelismo, a.ensenanza, a.consolidacion, a.sermon, a.proyecto].reduce((s, c) => s + (c?.devueltas ?? 0), 0);
  const defensa = a.proyecto?.defensa ?? null;
  if (!devueltas && !defensa) return null;
  return (
    <>
      {devueltas > 0 && (
        <Aviso href={`/academia/nivel/${nivel}`} icono={ListChecks} testId="salon-actividad-devuelta">
          {devueltas === 1 ? "Una actividad del nivel volvió para que la corrijas" : `${devueltas} actividades del nivel volvieron para que las corrijas`}
        </Aviso>
      )}
      {defensa && (
        <Aviso href={`/academia/nivel/${nivel}`} icono={CalendarCheck2} testId="salon-defensa">
          La defensa de tu proyecto: {fechaLarga(defensa.fecha)} a las {defensa.hora}
        </Aviso>
      )}
    </>
  );
}

// ---------------------------------------------------------------- las herramientas y el cuaderno

/** Una herramienta en la cuadrícula: el ícono, su nombre y, si tiene algo por hacer, cuántos. */
function Herramienta({ href, icono, titulo, aviso }: { href: string; icono?: ClaveCampus; titulo: string; aviso?: number }) {
  return (
    <Link href={href} className="sa-herr" data-testid="salon-herramienta">
      <IconoCampus tipo={icono ?? claveCampus(href)} />
      <span>{titulo}</span>
      {!!aviso && aviso > 0 && <em className="not-italic" aria-label={aviso === 1 ? "1 por hacer" : `${aviso} por hacer`}>{aviso > 9 ? "9+" : aviso}</em>}
    </Link>
  );
}

const PAPEL: Record<string, string> = { amarillo: "#f3c012", verde: "#3aa76d", azul: "#3d8fd1", rosa: "#dd5f94", naranja: "#e98432" };

/** El cuaderno: una hoja en blanco para empezar a escribir y las últimas notas. */
function MiCuaderno() {
  const notas = useCuaderno({ vista: "todas" });
  const resaltados = useResaltados().data?.length ?? 0;
  const lista = (notas.data?.notas ?? []).slice(0, 5);
  return (
    <section aria-labelledby="salon-cuaderno" data-testid="salon-mi-cuaderno">
      <TituloSalon id="salon-cuaderno" href="/academia/cuaderno" enlace="Abrir">Mi cuaderno</TituloSalon>
      <div className="sa-notas" data-testid="salon-cuaderno">
        {/* una nota en blanco, con su título y su texto: se crea con lo primero que se escribe (sin plantillas ni preguntas) */}
        <Link href="/academia/cuaderno?nueva=1" className="sa-nota-papel" data-nueva data-testid="salon-nueva-nota">
          <NotebookPen aria-hidden /> <span className="!m-0">Escribir una nota</span>
        </Link>
        {lista.map((n) => (
          <Link key={n.id} href={`/academia/cuaderno?nota=${n.id}`} className="sa-nota-papel" style={{ "--papel-nota": PAPEL[n.color ?? ""] } as React.CSSProperties}>
            <strong>{n.titulo || "Sin título"}</strong>
            {n.extracto && <span>{n.extracto}</span>}
          </Link>
        ))}
        {resaltados > 0 && (
          <Link href="/academia/cuaderno" className="sa-nota-papel" data-nueva>
            <Highlighter aria-hidden /> <span className="!m-0">{resaltados === 1 ? "1 resaltado" : `${resaltados} resaltados`}</span>
          </Link>
        )}
        {notas.data && !lista.length && <p className="sa-nota-vacia">Toma apuntes de tus clases y guarda lo que Dios te habla. Se guarda solo y lo ves en todos tus equipos.</p>}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- la página

export default function AcademiaSalon() {
  const companeroSalon = useCompanero();
  const [conCompaneroSalon] = useState(companeroActivo);
  const q = useAcademiaEstado();
  const qc = useQueryClient();
  const { toast } = useToast();
  useTituloAcademia("Mi salón");
  const e = q.data;
  const inscrito = !!e?.matricula && !!e?.ficha;
  const carne = useCarne(inscrito);
  const estudio = useEstudio(inscrito);
  const tutor = useTutorVista(inscrito && !!(e?.alumno?.leccionesHechas || e?.alumno?.materiasAprobadas));
  const diag = useDiagnostico(inscrito);
  const docs = useCertificados(inscrito);
  const { data: datosAspecto } = useQuery<{ aspecto: Aspecto | null } | null>({ queryKey: ["/api/academia/aspecto"], staleTime: 5 * 60_000, enabled: inscrito });
  const alCambiarMeta = async (meta: number) => {
    try {
      qc.setQueryData(["academia", "estudio"], await cambiarMetaEstudio(meta));
    } catch (err: any) {
      toast({ title: "No se pudo cambiar la meta", description: err?.message, variant: "destructive" });
    }
  };
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!e) return <NoCargo q={q} volver={{ a: "/", texto: "Inicio" }} />;
  if (!e.conSesion || !inscrito) {
    return (
      <Layout>
        <div className="sa campus-pagina campus-acceso max-w-xl mx-auto px-4 pt-6 pb-16" data-testid="salon-acceso">
          <div className="sa-tarjeta sa-acceso">
            <PatioAcademia entrada />
            <div className="sa-acceso-dentro">
              <h1>{e.conSesion ? "Tu salón se abre al inscribirte" : "Entra a tu salón"}</h1>
              <p>
                {e.conSesion
                  ? "Ahí tienes lo que sigue, tus materias con sus notas, tu cuaderno y tus documentos."
                  : "Ahí te esperan tus materias, tus notas y tu cuaderno, justo donde los dejaste."}
              </p>
              {e.conSesion ? (
                <Link href={enlaceInscripcion("/academia/salon")} className="campus-cta" data-testid="salon-inscribirme"><span>Inscribirme gratis</span> <ArrowRight aria-hidden /></Link>
              ) : (
                <a href={loginUrl("/academia/salon")} className="campus-cta" data-testid="salon-entrar"><span>Entrar con mi cuenta</span> <ArrowRight aria-hidden /></a>
              )}
              {!e.conSesion && <a href={registroUrl(enlaceInscripcion("/academia/salon"))} className="sa-boton" data-tono="suave" data-testid="salon-crear-cuenta"><span>Soy nuevo: inscribirme gratis</span></a>}
              <Link href="/academia?portada=1" className="campus-enlace"><span>Conocer la academia</span></Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // las especialidades con sus cinco materias aprobadas (su trabajo final) y el nivel en curso (sus actividades)
  const especialidadesListas = e.especialidades.filter((x) => x.materias.length > 0 && x.materias.every((m) => m.estado === "aprobada")).map((x) => x.id);
  const nivelEnCurso = e.niveles.find((n) => n.cierre && !n.cierre.completado && n.materias.some((m) => m.estado !== "en-preparacion"))?.n ?? null;
  // recién llegado: sin lecciones terminadas ni materias aprobadas. Ve primero qué hacer; los números y los premios, después
  const recien = !e.alumno?.leccionesHechas && !e.alumno?.materiasAprobadas;
  const animal = conCompaneroSalon ? companeroSalon : "leon";

  return (
    <Layout>
      {/* El orden lo pidió Luis (22-dic-2026): lo primero es la materia que toca, con su botón, y enseguida las materias
          del nivel con su resumen y dónde inscribirse. En la primera pantalla del teléfono cabe el botón dorado: nada
          grande (dibujos, avisos largos) va antes. Lo vigila server/academia-orden-paginas.test.ts. */}
      <div className="campus-salon sa max-w-6xl mx-auto px-4 pt-4 pb-16" data-testid="salon">
        {/* quién soy en la academia y mi semana */}
        <CabeceraSalon
          e={e}
          nombre={carne.data?.nombre ?? ""}
          foto={carne.data?.foto}
          aspecto={datosAspecto?.aspecto ?? null}
          recien={recien}
          estudio={estudio.data}
          alCambiarMeta={(m) => void alCambiarMeta(m)}
        />

        {/* el menú: lo mismo, en el mismo orden, en cada página principal de la academia */}
        <MenuAcademia actual="salon" className="mt-3" />

        {/* (13-dic) la cartelera: el anuncio más nuevo en un renglón y el aviso de los mensajes sin leer */}
        <CarteleraSalon />

        {/* (en la computadora, dos columnas: lo que se estudia y, al lado, lo demás) */}
        <div className="sa-dos">
          <div>
            {/* la materia que toca, con su botón */}
            <Bloque i={0}>
              <MateriaPrincipal e={e} />
            </Bloque>

            {/* lo que espera una respuesta suya: el trabajo final, una actividad devuelta, la fecha de su defensa */}
            <ul className="sa-avisos" data-testid="salon-avisos">
              {especialidadesListas.map((id) => (
                <AvisoTrabajoFinal key={id} id={id} />
              ))}
              {nivelEnCurso && nivelEnCurso > 1 ? <AvisosDelNivel nivel={nivelEnCurso} /> : null}
            </ul>

            {/* (22-dic) el recorrido: a quien acaba de llegar se le abre solo una vez; a los demás se les ofrece */}
            <GuiaCampus lugar="salon" animal={animal} sola={recien} />

            {/* mis materias: el nivel con cada una, su resumen y dónde inscribirse */}
            <Bloque i={1}>
              <section aria-labelledby="salon-materias">
                <TituloSalon id="salon-materias" href="/academia/expediente" enlace="Mis notas" testId="salon-ver-notas">Mis materias</TituloSalon>
                <MisMaterias e={e} diagnostico={!!diag.data && !diag.data.ultimo} />
              </section>
            </Bloque>

            {/* mi camino: los cinco niveles y las especialidades */}
            <Bloque i={2}>
              <section aria-labelledby="salon-camino-titulo" data-testid="salon-camino">
                <TituloSalon id="salon-camino-titulo" href="/academia/catalogo" enlace="Catálogo">Mi camino</TituloSalon>
                <CaminoNiveles e={e} />
                <CaminoEspecialidades e={e} />
              </section>
            </Bloque>
          </div>

          <div className="sa-lado">
            {/* (17-dic) el tutor: lo que se le pasó en las prácticas, para repasarlo con él (no es obligatorio) */}
            <TarjetaTutor activo={inscrito && !recien} className="mt-7" />

            {/* mi personaje y mis logros (la invitación a crear el personaje espera a la primera lección terminada) */}
            <TarjetaMisLogros activo={inscrito} className="mt-3.5" />

            {/* las asignaciones de los cursos de la Escuela (si tiene) y a quién acompaña como mentor (si acompaña a alguien) */}
            <div className="mt-2">
              <MisAsignacionesPortada activo />
            </div>
            <TarjetaAcompanados activo={inscrito} />

            {/* mis herramientas (las que no están en el menú de arriba) */}
            <section aria-labelledby="salon-herramientas">
              <TituloSalon id="salon-herramientas">Mis herramientas</TituloSalon>
              <div className="sa-tarjeta sa-herramientas">
                <Herramienta href="/academia/tutor" titulo="Mi tutor" aviso={tutor.data?.pendientes} />
                <Herramienta href="/academia/logros" titulo="Mis logros" />
                <Herramienta href="/academia/carne" titulo="Mi carné" />
                <Herramienta href="/biblioteca" titulo="La Biblia" />
                <Herramienta href="/academia/recursos" titulo="Recursos" />
                <Herramienta href="/academia/cuadro-de-honor" titulo="Cuadro de honor" />
                <Herramienta href="/capacitaciones" titulo="Clases en vivo" />
                <Herramienta href="/academia/reglamento" titulo="Reglamento" />
              </div>
            </section>

            <MiCuaderno />

            {!!docs.data?.length && (
              <section aria-labelledby="salon-certificados">
                <TituloSalon id="salon-certificados">Mis certificados</TituloSalon>
                <ul className="grid gap-2.5">
                  {docs.data.slice(0, 6).map((d) => (
                    <li key={d.codigo}>
                      <Link href={`/academia/certificado/${d.codigo}`} className="sa-certificado" data-testid="certificado-enlace">
                        <Award className="!h-6 !w-6 !text-ac-casi-b" aria-hidden />
                        <span>{d.titulo}</span>
                        <ChevronRight aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        {/* lo demás */}
        <nav aria-label="Más de la academia" className="sa-mas">
          <Link href="/academia/diagnostico"><Compass aria-hidden /> <span>Prueba diagnóstica</span></Link>
          <Link href="/academia/inscripcion" data-testid="salon-mi-inscripcion"><IdCard aria-hidden /> <span>Mi inscripción</span></Link>
          <Link href="/academia?portada=1" data-testid="salon-portada"><GraduationCap aria-hidden /> <span>La portada de la academia</span></Link>
          <GuiaCampus lugar="salon" enlace animal={animal} />
        </nav>
      </div>
    </Layout>
  );
}
