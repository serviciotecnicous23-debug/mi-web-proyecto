// La portada de una materia (25-dic-2026): su nombre con el color y el paisaje de su nivel, quién la enseña y un solo
// botón dorado con lo que toca: inscribirse, seguir donde iba o, si ya la aprobó, pasar a lo que sigue en su plan.
import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, Award, BookOpen, Clock, Crown, Headphones, Lock, PlayCircle, ScrollText } from "lucide-react";
import { NOMBRE_MEDALLA, calificacion, esLeccionPublica, nivelQuePide, type MateriaDetalle } from "@shared/academia-base";
import type { RutaMateria } from "@shared/academia-ruta";
import { ELENCO, FotoActor, maestroDe, puedeEnsenar, useCompanero } from "@/components/academia/actor";
import { useAcademiaEstado } from "@/components/academia/api";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { ICONO_PASO, IrAlPaso } from "@/components/academia/ruta-materia";
import { MedallaNota, Tramos, tonoDe } from "@/components/academia/salon/piezas";
import { enlaceInscripcion } from "@/components/academia/ui";
import { AccesoCamino } from "@/components/practicas/camino";
import { loginUrl, registroUrl } from "@/lib/login-redirect";

/** Quién la enseña en sus lecciones, con el compañero que eligió el alumno. */
function Maestro({ m }: { m: MateriaDetalle["materia"] }) {
  const maestro = maestroDe(m);
  const companero = useCompanero();
  if (!puedeEnsenar(maestro)) return null;
  return (
    <div className="mt-maestro" data-testid="materia-maestro">
      <span className="mt-maestro-foto">
        <span className="flex"><FotoActor id={maestro} tam={66} /></span>
        <span><FotoActor id={companero} tam={27} pose="atento" /></span>
      </span>
      <span><span>Te enseña</span> <b>{ELENCO[maestro].nombre}</b></span>
    </div>
  );
}

/** Con la materia aprobada, el botón dorado lleva a lo que sigue en su plan (lo decide el servidor: `continuar`). */
function LoSiguienteDelPlan({ id }: { id: string }) {
  const c = useAcademiaEstado().data?.continuar;
  const [href, texto] =
    c?.nivel ? [`/academia/nivel/${c.nivel}`, "Cerrar mi nivel"] : c && c.materiaId !== id ? [`/academia/materia/${c.materiaId}`, `Seguir con «${c.materia}»`] : ["/academia/salon", "Ir a mi salón"];
  return (
    <Link href={href} className="campus-cta" data-testid="materia-continuar"><span>{texto}</span> <ArrowRight aria-hidden /></Link>
  );
}

/** El botón para inscribirse, según quién mira: sin cuenta, sin inscripción en la academia o ya alumno. */
export function BotonInscribirme({ d }: { d: MateriaDetalle }) {
  const m = d.materia;
  const { inscribir, ocupada } = useInscribirme();
  const aqui = `/academia/materia/${m.id}`;
  // (24-dic) la que pide un nivel que todavía no completó: al inscribirse en la academia va a lo suyo
  const cerrada = d.requisitos.length > 0;
  const volver = enlaceInscripcion(cerrada ? undefined : aqui);
  if (!d.conSesion) {
    return <a href={registroUrl(volver)} className="campus-cta" data-testid="materia-inscribirme-gratis"><span>Inscribirme gratis</span> <ArrowRight aria-hidden /></a>;
  }
  if (!d.matriculado) {
    return <Link href={volver} className="campus-cta" data-testid="materia-inscribirme-academia"><span>Inscribirme en la academia</span> <ArrowRight aria-hidden /></Link>;
  }
  if (cerrada) return null;
  return (
    <button type="button" className="campus-cta" onClick={() => void inscribir({ id: m.id, titulo: m.titulo }, true)} disabled={!!ocupada} data-testid="materia-inscribirme">
      <span>{ocupada ? "Inscribiendo…" : "Inscribirme y empezar"}</span> <ArrowRight aria-hidden />
    </button>
  );
}

export function PortadaMateria({ d, ruta, children }: { d: MateriaDetalle; ruta: RutaMateria | null; children?: ReactNode }) {
  const m = d.materia;
  const inscrito = !!d.inscrita;
  const aprobada = d.estado === "aprobada";
  const hechas = m.lecciones.filter((l) => l.completada).length;
  const siguiente = m.lecciones.find((l) => !l.completada);
  const minutos = m.lecciones.reduce((a, l) => a + l.minutos, 0);
  const cerrada = m.disponible && !inscrito && d.requisitos.length > 0;
  const primera = m.lecciones[0] && esLeccionPublica(m.nivel, 0) ? m.lecciones[0] : null;
  const paso = ruta?.siguiente ?? null;
  const Icono = paso ? ICONO_PASO[paso.clave] : PlayCircle;
  const deLeccion = siguiente && (!paso || paso.clave === "lecciones");
  return (
    <header className="sa-hero mt-portada" data-nivel={tonoDe(m)}>
      <div className="mt-portada-arriba">
        <div>
          <p className="sa-ante"><span>{m.nivel ? `Nivel ${m.nivel}` : d.lugar.especialidad?.nombre ?? "Especialidad"}</span> · <span>{`Materia ${m.orden}`}</span></p>
          <h1 tabIndex={-1} data-testid="materia-titulo">{m.titulo}</h1>
        </div>
        <Maestro m={m} />
      </div>
      {!hechas && !aprobada && <p className="mt-portada-d">{m.resumen}</p>}
      {!hechas && !aprobada && m.lecciones.length > 0 && (
        <ul className="sa-datos" data-testid="materia-datos">
          {cerrada && <li className="sa-chip" data-tono="oro"><Lock aria-hidden /> <span>{`Se abre con el Nivel ${nivelQuePide(m)}`}</span></li>}
          <li className="sa-chip"><BookOpen aria-hidden /> <span>{m.lecciones.length === 1 ? "1 lección" : `${m.lecciones.length} lecciones`}</span></li>
          <li className="sa-chip"><Clock aria-hidden /> <span>{`${minutos} min`}</span></li>
          {m.lecciones.some((l) => l.escuchar) && <li className="sa-chip"><Headphones aria-hidden /> <span>Con voz</span></li>}
          {m.memoria && <li className="sa-chip"><ScrollText aria-hidden /> <span>{m.memoria}</span></li>}
        </ul>
      )}
      {inscrito && !aprobada && m.disponible && m.lecciones.length > 0 && (
        <Tramos hechos={hechas} de={m.lecciones.length} sigue={!!deLeccion} etiqueta={`${hechas} de ${m.lecciones.length} lecciones`}>{`${hechas} de ${m.lecciones.length} lecciones`}</Tramos>
      )}
      {aprobada && (
        <div className="mt-aprobada">
          <MedallaNota nota={d.nota} medalla={d.medalla} />
          <div className="min-w-0">
            <strong>{d.nota != null ? `Aprobada · ${calificacion(d.nota)}` : "Aprobada"}</strong>
            {d.medalla && <small>{NOMBRE_MEDALLA[d.medalla]}</small>}
            {d.extra > 0 && <small data-testid="materia-extra"><Crown className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden /><span>{`Incluye +${d.extra} de puntos extra del reto de dominio.`}</span></small>}
          </div>
        </div>
      )}
      {children}
      {m.disponible && (
        <div className="mt-hacer">
          {aprobada ? (
            <LoSiguienteDelPlan id={m.id} />
          ) : !inscrito ? (
            <BotonInscribirme d={d} />
          ) : deLeccion ? (
            <Link href={`/academia/leccion/${siguiente.id}`} className="campus-cta" data-testid="materia-continuar">
              <PlayCircle aria-hidden /> <span><span>{hechas ? "Continuar" : "Empezar"}: {siguiente.titulo}</span></span>
            </Link>
          ) : paso?.href ? (
            <IrAlPaso href={paso.href} className="campus-cta" testId="materia-continuar"><Icono aria-hidden /> <span>{paso.boton}</span></IrAlPaso>
          ) : null}
          {cerrada && d.matriculado && (
            <>
              <p className="mt-cerrada" data-testid="materia-cerrada"><Lock aria-hidden /> <span>{`Para inscribirte te falta ${d.requisitos.join(" y ")}.`}</span></p>
              <Link href={`/academia/nivel/${nivelQuePide(m)}`} className="campus-cta" data-testid="materia-lo-que-falta"><span>Ver lo que me falta</span> <ArrowRight aria-hidden /></Link>
            </>
          )}
          {cerrada && !d.matriculado && (
            <p className="mt-cerrada" data-testid="materia-cerrada"><Lock aria-hidden /> <span>{`Esta materia se abre al ${d.requisitos.join(" y ")}. Empieza por el Nivel 1.`}</span></p>
          )}
          {!inscrito && primera && (
            <Link href={`/academia/leccion/${primera.id}`} className="sa-boton" data-tono="vidrio" data-testid="materia-primera-gratis"><BookOpen aria-hidden /> <span>Leer la primera lección</span></Link>
          )}
          {!inscrito && !d.conSesion && <a href={loginUrl(`/academia/materia/${m.id}`)} className="mt-ya" data-testid="materia-entrar">Ya tengo cuenta: entrar</a>}
          {!inscrito && d.conSesion && !d.matriculado && !cerrada && (
            <p className="mt-nota-pie">Primero te inscribes en la academia, en unos 2 minutos, y después en esta materia. Quedas dentro al instante.</p>
          )}
          {inscrito && <AccesoCamino materiaId={m.id} />}
          {d.certificado && (
            <Link href={`/academia/certificado/${d.certificado}`} className="sa-boton" data-tono="vidrio" data-testid="materia-certificado"><Award aria-hidden /> <span>El certificado que se emitió</span></Link>
          )}
        </div>
      )}
    </header>
  );
}
