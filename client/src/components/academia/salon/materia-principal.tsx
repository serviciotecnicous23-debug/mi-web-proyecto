// La tarjeta principal del salón (22-dic-2026, pedido de Luis: «que cuando entre alguien nuevo sepa de una vez dónde
// inscribirse… y al que ya tiene la continuación, ese resumen claro entre las materias y la información que lleva»).
// Muestra una sola materia, la que toca, y un solo botón dorado: inscribirse, seguir donde iba o cerrar el nivel.
// Qué toca lo deciden el servidor (`continuar`) y shared/academia-ruta.ts.
import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, Award, CheckCircle2, PlayCircle, Sparkles } from "lucide-react";
import type { AcademiaEstado, MateriaResumen } from "@shared/academia-base";
import type { RutaMateria } from "@shared/academia-ruta";
import { useMateria } from "@/components/academia/api";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { DatosMateria, GuiaDice, LeccionesALaVista, LoQueAprendes, RecursosALaVista } from "@/components/academia/materia-a-la-vista";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { IrAlPaso, useRutaMateria } from "@/components/academia/ruta-materia";
import { PartesNota } from "@/components/academia/tu-nota";
import { BarraAvance } from "@/components/academia/ui";
import { nivelActual } from "@/components/academia/salon/mapa-niveles";

type Continuar = NonNullable<AcademiaEstado["continuar"]>;

/** En el teléfono va todo seguido; en la computadora, `lado` queda a la derecha y `pie`, debajo del botón. */
function Tarjeta({ etiqueta, icono, titulo, foto, children, lado, pie }: {
  etiqueta: string; icono: ReactNode; titulo: string; foto?: ReactNode; children: ReactNode; lado?: ReactNode; pie?: ReactNode;
}) {
  return (
    <section className="campus-principal" data-dos={lado ? true : undefined} aria-labelledby="salon-sigue" data-testid="salon-lo-que-sigue">
      <div className="min-w-0">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <p className="campus-antetitulo">{icono} {etiqueta}</p>
            <h2 id="salon-sigue">{titulo}</h2>
          </div>
          {foto}
        </div>
        {children}
      </div>
      {lado && <div className="campus-lado">{lado}</div>}
      {pie && <div className="campus-bajo">{pie}</div>}
    </section>
  );
}

const VerMateria = ({ id }: { id: string }) => (
  <Link href={`/academia/materia/${id}`} className="campus-enlace" data-testid="salon-ver-materia">
    Ver la materia completa <ArrowRight aria-hidden />
  </Link>
);

const Esperando = () => <div className="h-36 rounded-xl bg-muted/60 animate-pulse" aria-hidden />;

/** Para quien no tiene una materia empezada: la que sigue en el plan, con lo que trae y el botón de inscribirse. */
function ParaInscribirse({ c, m, primera }: { c: Continuar; m: MateriaResumen | null; primera: boolean }) {
  const q = useMateria(c.materiaId);
  const { inscribir, ocupada } = useInscribirme();
  const d = q.data;
  return (
    <Tarjeta
      etiqueta={primera ? "Empieza aquí: tu primera materia" : "Tu siguiente materia"}
      icono={<Sparkles aria-hidden />}
      titulo={c.materia}
      foto={m && <FotoMaestro materia={m} tam={52} />}
      lado={
        <>
          {d ? <LoQueAprendes d={d} max={5} /> : q.isLoading ? <Esperando /> : null}
          {d && <LeccionesALaVista d={d} corta plegable />}
        </>
      }
      pie={
        <>
          {d && <RecursosALaVista d={d} plegable />}
          <VerMateria id={c.materiaId} />
        </>
      }
    >
      {m?.resumen && <p className="campus-resumen">{m.resumen}</p>}
      <DatosMateria m={m} d={d} />
      <GuiaDice>{primera ? "Toca el botón dorado: te inscribes y se abre tu primera lección." : "¡Bien hecho! Con el botón dorado te inscribes en esta y sigues."}</GuiaDice>
      <button
        type="button"
        className="campus-cta"
        onClick={() => void inscribir({ id: c.materiaId, titulo: c.materia }, true)}
        disabled={!!ocupada}
        data-guia="continuar"
        data-paso="inscribirse"
        data-testid="salon-continuar"
      >
        {ocupada ? "Inscribiendo…" : "Inscribirme y empezar"} <ArrowRight aria-hidden />
      </button>
    </Tarjeta>
  );
}

/** Lo que el personaje dice en una materia empezada, según lo que toca. */
function dichoDe(ruta: RutaMateria | null, c: Continuar): string {
  switch (ruta?.siguiente?.clave) {
    case "practicas":
      return "Primero haz esta práctica. Así no se te olvida la lección.";
    case "final":
      return "Terminaste las lecciones. Ahora toca la práctica final.";
    case "versiculo":
      return "Apréndete el versículo: lo pide el examen final.";
    case "minis":
      return "Ya puedes dar esta mini prueba. Cuenta para tu nota.";
    case "breve":
      return "Ya puedes escribir tu escrito breve. Cuenta para tu nota.";
    case "examen":
      return "¡Llegaste al examen final! Repasa con calma y entra.";
    default:
      return c.leccionId ? (c.n === 1 ? "Empieza por la primera lección. El botón dorado la abre." : "Aquí te quedaste. El botón dorado abre tu lección.") : "Terminaste las lecciones. Mira lo que te falta para aprobar.";
  }
}

/** Para quien ya empezó: por dónde va, lo que lleva aprendido, lo que falta y su nota hasta ahora. */
function DondeIbas({ c, m }: { c: Continuar; m: MateriaResumen | null }) {
  const q = useMateria(c.materiaId);
  const ruta = useRutaMateria(c.materiaId);
  const d = q.data;
  const paso = ruta?.siguiente ?? null;
  const hechas = d ? d.materia.lecciones.filter((l) => l.completada).length : m?.hechas ?? 0;
  const total = d?.materia.lecciones.length ?? c.de;
  const otros = ruta ? ruta.pasos.filter((p) => p.estado === "abierto" && p !== paso && p.clave !== "lecciones" && p.boton && p.href) : [];
  // la práctica que toca es de una lección ya terminada: se dice de cuál
  const dePractica = paso?.clave === "practicas" ? d?.materia.lecciones.findIndex((l) => paso.href === `/academia/practica/${l.id}`) ?? -1 : -1;
  const leccion =
    dePractica >= 0
      ? { n: dePractica + 1, titulo: d!.materia.lecciones[dePractica].titulo }
      : c.leccionId && (!paso || paso.clave === "lecciones")
        ? { n: c.n, titulo: c.titulo }
        : null;
  const deLeccion = c.n === 1 ? "Empezar la lección 1" : `Continuar: lección ${c.n} de ${c.de}`;
  const texto = paso && paso.clave !== "lecciones" ? paso.boton! : c.leccionId ? deLeccion : "Ver lo que me falta";
  const href = paso?.href ?? (c.leccionId ? `/academia/leccion/${c.leccionId}` : `/academia/materia/${c.materiaId}`);
  return (
    <Tarjeta
      etiqueta={hechas ? "Sigue donde ibas" : "Empieza tu materia"}
      icono={<PlayCircle aria-hidden />}
      titulo={c.materia}
      foto={m && <FotoMaestro materia={m} tam={52} />}
      lado={
        <>
          {d ? (
            <>
              <LeccionesALaVista d={d} corta conToca={!paso || paso.clave === "lecciones"} practica={dePractica} />
              <LoQueAprendes d={d} max={5} titulo="Lo que estás aprendiendo" plegable />
            </>
          ) : q.isLoading ? (
            <Esperando />
          ) : null}
        </>
      }
      pie={
        <>
          {otros.length > 0 && hechas > 0 && (
            <div data-testid="salon-tambien">
              <p className="campus-subtitulo">También puedes hacer</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {otros.map((p) => (
                  <li key={p.clave}>
                    <IrAlPaso href={p.href!} className="campus-chip" testId={`salon-tambien-${p.clave}`}>{p.boton}</IrAlPaso>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {d && hechas > 0 && (
            <div>
              <p className="campus-subtitulo mb-2">Tu nota, parte por parte</p>
              <PartesNota d={d} />
            </div>
          )}
          <VerMateria id={c.materiaId} />
        </>
      }
    >
      {leccion ? (
        <p className="campus-resumen"><span>{`Lección ${leccion.n}`}</span>: <span>{leccion.titulo}</span></p>
      ) : paso ? (
        <p className="campus-resumen">{paso.detalle}</p>
      ) : null}
      <div className="mt-3">
        <BarraAvance valor={hechas} de={total} etiqueta={`${hechas} de ${total} lecciones`} />
      </div>
      <GuiaDice>{dichoDe(ruta, c)}</GuiaDice>
      <IrAlPaso href={href} className="campus-cta" testId="salon-continuar" guia="continuar">
        <PlayCircle aria-hidden /> {texto}
      </IrAlPaso>
    </Tarjeta>
  );
}

/** Con las materias del nivel aprobadas: su examen integral, su pacto o lo que falte para el certificado. */
function CerrarNivel({ c, recibe }: { c: Continuar; recibe: string | null }) {
  const detalle = c.titulo === "Lo que falta para cerrar el nivel";
  return (
    <Tarjeta etiqueta="Cierra tu nivel" icono={<Award aria-hidden />} titulo={c.materia}>
      <p className="campus-resumen">
        <span>Aprobaste todas sus materias.</span> {recibe && <span>{`Al cerrarlo recibes: ${recibe}.`}</span>}
      </p>
      <GuiaDice>Ya casi es tuyo. El botón dorado te lleva a lo que falta.</GuiaDice>
      <Link href={`/academia/nivel/${c.nivel}`} className="campus-cta" data-guia="continuar" data-testid="salon-continuar">
        {detalle ? "Ver lo que falta" : `Cerrar el nivel: ${c.titulo.toLowerCase()}`} <ArrowRight aria-hidden />
      </Link>
    </Tarjeta>
  );
}

/** Con los cinco niveles completos ya no hay una materia que toque: se le invita a prepararse en una especialidad. */
function ElegirEspecialidad({ libres }: { libres: AcademiaEstado["especialidades"] }) {
  return (
    <Tarjeta
      etiqueta="Completaste los cinco niveles"
      icono={<Award aria-hidden />}
      titulo="Ahora, una especialidad"
      lado={
        <div>
          <p className="campus-subtitulo">Puedes prepararte en</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {libres.map((x) => (
              <li key={x.id}>
                <Link href={`/academia/especialidad/${x.id}`} className="campus-chip" data-testid={`salon-especialidad-${x.id}`}>{x.nombre}</Link>
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <p className="campus-resumen">Prepárate para servir en un área del ministerio. Cada especialidad tiene cinco materias, un trabajo final y su certificado.</p>
      <GuiaDice>Mira cuál va con tu llamado. El botón dorado te las muestra todas.</GuiaDice>
      <Link href="/academia/catalogo?ver=especialidades" className="campus-cta" data-guia="continuar" data-testid="salon-continuar">
        Elegir mi especialidad <ArrowRight aria-hidden />
      </Link>
    </Tarjeta>
  );
}

export function MateriaPrincipal({ e }: { e: AcademiaEstado }) {
  const c = e.continuar;
  if (!c && !nivelActual(e)) {
    // la siguiente materia de la especialidad que ya empezó o, si no tiene ninguna a medias, a elegir una
    const libres = e.especialidades.filter((x) => x.materias.some((m) => m.estado === "disponible"));
    const sigue = libres.find((x) => x.materias.some((m) => m.estado === "aprobada"))?.materias.find((m) => m.estado === "disponible");
    if (sigue) {
      return (
        <ParaInscribirse
          key={`i-${sigue.id}`}
          c={{ leccionId: null, titulo: "", materiaId: sigue.id, materia: sigue.titulo, n: 0, de: sigue.lecciones, inscribirse: true }}
          m={sigue}
          primera={false}
        />
      );
    }
    if (libres.length) return <ElegirEspecialidad libres={libres} />;
  }
  if (!c) {
    return (
      <section className="campus-principal" data-guia="al-dia" data-testid="salon-sin-pendientes">
        <p className="flex items-center gap-3 text-sm">
          <CheckCircle2 className="w-6 h-6 text-ac-bien-b shrink-0" aria-hidden />
          <span>No tienes nada pendiente por ahora. ¡Buen trabajo!</span>
        </p>
      </section>
    );
  }
  if (c.nivel) return <CerrarNivel c={c} recibe={e.niveles.find((n) => n.n === c.nivel)?.recibe ?? null} />;
  const m = [...e.niveles.flatMap((n) => n.materias), ...e.especialidades.flatMap((x) => x.materias)].find((x) => x.id === c.materiaId) ?? null;
  // (con key: al pasar de inscribirse a estudiar, o a otra materia, la tarjeta empieza de nuevo)
  if (c.inscribirse) return <ParaInscribirse key={`i-${c.materiaId}`} c={c} m={m} primera={!e.alumno?.materiasAprobadas} />;
  return <DondeIbas key={c.materiaId} c={c} m={m} />;
}
