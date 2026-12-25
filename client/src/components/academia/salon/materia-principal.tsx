// La tarjeta principal del salón (22-dic-2026, pedido de Luis: «que cuando entre alguien nuevo sepa de una vez dónde
// inscribirse… y al que ya tiene la continuación, ese resumen claro»; rediseñada el 25-dic). Una sola materia, la que
// toca, con la portada del color de su nivel, y un solo botón dorado: inscribirse, seguir donde iba o cerrar el nivel.
// Debajo del botón, sus pasos (salon/pasos-materia.tsx) y su nota en una barra. Qué toca lo deciden el servidor
// (`continuar`) y shared/academia-ruta.ts.
import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, Award, CheckCircle2, Clock, PlayCircle, Sparkles } from "lucide-react";
import type { AcademiaEstado, MateriaResumen } from "@shared/academia-base";
import type { RutaMateria } from "@shared/academia-ruta";
import { useMateria } from "@/components/academia/api";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { DatosMateria, GuiaDice, LeccionesALaVista, LoQueAprendes, RecursosALaVista } from "@/components/academia/materia-a-la-vista";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { ICONO_PASO, IrAlPaso, useRutaMateria } from "@/components/academia/ruta-materia";
import { nivelActual } from "@/components/academia/salon/mapa-niveles";
import { NotaEnBarra } from "@/components/academia/salon/nota-barra";
import { PasosMateria } from "@/components/academia/salon/pasos-materia";
import { Tramos, lugarDe, tonoDe, todasLasMaterias } from "@/components/academia/salon/piezas";

type Continuar = NonNullable<AcademiaEstado["continuar"]>;
type Lugar = ReturnType<typeof lugarDe>;

/** La portada, con el color del nivel; adentro, primero qué hacer y su botón (`children`), después lo demás. */
function Tarjeta({ etiqueta, icono, titulo, nivel, lugar, foto, avance, children, lado, pie }: {
  etiqueta: string; icono: ReactNode; titulo: string; nivel: number; lugar?: ReactNode; foto?: ReactNode; avance?: ReactNode;
  children: ReactNode; lado?: ReactNode; pie?: ReactNode;
}) {
  return (
    <section className="sa-materia" data-nivel={nivel} aria-labelledby="salon-sigue" data-testid="salon-lo-que-sigue">
      <div className="sa-portada">
        <div className="sa-portada-fila">
          <div className="min-w-0">
            <p className="sa-ante">{icono} <span>{etiqueta}</span></p>
            <h2 id="salon-sigue">{titulo}</h2>
            {lugar && <p className="sa-lugar">{lugar}</p>}
          </div>
          {foto && <span className="sa-foto">{foto}</span>}
        </div>
        {avance}
      </div>
      <div className="sa-cuerpo">
        {children}
        {lado}
        {pie}
      </div>
    </section>
  );
}

const EnQueLugar = ({ lugar }: { lugar: Lugar }) =>
  lugar && (
    <>
      <span>{lugar.nombre}</span> · <span>{`Materia ${lugar.n}`}</span>
    </>
  );

const VerMateria = ({ id }: { id: string }) => (
  <div className="sa-pie">
    <Link href={`/academia/materia/${id}`} className="campus-enlace" data-testid="salon-ver-materia">
      Ver la materia completa <ArrowRight aria-hidden />
    </Link>
  </div>
);

const Esperando = () => <div className="h-36 rounded-2xl bg-muted/60 animate-pulse" aria-hidden />;

/** Para quien no tiene una materia empezada: la que sigue en el plan, con lo que trae y el botón de inscribirse. */
function ParaInscribirse({ c, m, lugar, primera }: { c: Continuar; m: MateriaResumen | null; lugar: Lugar; primera: boolean }) {
  const q = useMateria(c.materiaId);
  const { inscribir, ocupada } = useInscribirme();
  const d = q.data;
  return (
    <Tarjeta
      etiqueta={primera ? "Empieza aquí: tu primera materia" : "Tu siguiente materia"}
      icono={<Sparkles aria-hidden />}
      titulo={c.materia}
      nivel={tonoDe(m)}
      lugar={<EnQueLugar lugar={lugar} />}
      foto={m && <FotoMaestro materia={m} tam={58} />}
      lado={
        d ? (
          <>
            <LoQueAprendes d={d} max={5} plegable={!primera} />
            <LeccionesALaVista d={d} corta plegable />
          </>
        ) : q.isLoading ? (
          <Esperando />
        ) : null
      }
      pie={
        <>
          {d && <RecursosALaVista d={d} plegable />}
          <VerMateria id={c.materiaId} />
        </>
      }
    >
      {m?.resumen && <p className="sa-resumen">{m.resumen}</p>}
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
      <DatosMateria m={m} d={d} />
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

/** Para quien ya empezó: lo que toca con su botón, los pasos que llevan al examen y su nota hasta ahora. */
function DondeIbas({ c, m, lugar }: { c: Continuar; m: MateriaResumen | null; lugar: Lugar }) {
  const q = useMateria(c.materiaId);
  const ruta = useRutaMateria(c.materiaId);
  const d = q.data;
  const paso = ruta?.siguiente ?? null;
  const lecciones = d?.materia.lecciones ?? [];
  const hechas = d ? lecciones.filter((l) => l.completada).length : m?.hechas ?? 0;
  const total = d ? lecciones.length : c.de;
  // la práctica que toca es de una lección ya terminada: se dice de cuál
  const dePractica = paso?.clave === "practicas" ? lecciones.findIndex((l) => paso.href === `/academia/practica/${l.id}`) : -1;
  const leccion =
    dePractica >= 0
      ? { n: dePractica + 1, titulo: lecciones[dePractica].titulo, minutos: null }
      : c.leccionId && (!paso || paso.clave === "lecciones")
        ? { n: c.n, titulo: c.titulo, minutos: lecciones.find((l) => l.id === c.leccionId)?.minutos ?? null }
        : null;
  const quedan = lecciones.filter((l) => !l.completada);
  const minutos = quedan.reduce((s, l) => s + l.minutos, 0);
  const deLeccion = c.n === 1 ? "Empezar la lección 1" : `Continuar: lección ${c.n} de ${c.de}`;
  const texto = paso && paso.clave !== "lecciones" ? paso.boton! : c.leccionId ? deLeccion : "Ver lo que me falta";
  const href = paso?.href ?? (c.leccionId ? `/academia/leccion/${c.leccionId}` : `/academia/materia/${c.materiaId}`);
  const Icono = ICONO_PASO[paso?.clave ?? "lecciones"];
  return (
    <Tarjeta
      etiqueta={hechas ? "Sigue donde ibas" : "Empieza tu materia"}
      icono={<PlayCircle aria-hidden />}
      titulo={c.materia}
      nivel={tonoDe(m)}
      lugar={<EnQueLugar lugar={lugar} />}
      foto={m && <FotoMaestro materia={m} tam={58} />}
      avance={
        <Tramos hechos={hechas} de={total} sigue={!paso || paso.clave === "lecciones"} etiqueta={`${hechas} de ${total} lecciones`}>
          {`${hechas} de ${total} lecciones`}
        </Tramos>
      }
      lado={
        d && ruta ? <PasosMateria d={d} ruta={ruta} practica={dePractica} /> : q.isLoading ? <Esperando /> : null
      }
      pie={
        <>
          {d && hechas > 0 && <NotaEnBarra d={d} />}
          <VerMateria id={c.materiaId} />
        </>
      }
    >
      <div className="sa-sigue">
        <span className="sa-sigue-icono" aria-hidden><Icono /></span>
        <div className="min-w-0 flex-1">
          <p>{leccion ? (dePractica >= 0 ? `La práctica de la lección ${leccion.n}` : `Lección ${leccion.n}`) : "Lo que sigue"}</p>
          <strong>{leccion ? leccion.titulo : paso ? paso.titulo : c.titulo}</strong>
        </div>
        {leccion?.minutos ? <span className="sa-chip" data-tono="niv"><Clock aria-hidden /> <span>{`${leccion.minutos} min`}</span></span> : null}
      </div>
      <IrAlPaso href={href} className="campus-cta" testId="salon-continuar" guia="continuar">
        <PlayCircle aria-hidden /> {texto}
      </IrAlPaso>
      <GuiaDice>
        <span>{dichoDe(ruta, c)}</span>
        {quedan.length > 1 && (!paso || paso.clave === "lecciones") && <> <span>{`Te quedan ${quedan.length} lecciones, unos ${minutos} minutos.`}</span></>}
      </GuiaDice>
    </Tarjeta>
  );
}

/** Con las materias del nivel aprobadas: su examen integral, su pacto o lo que falte para el certificado. */
function CerrarNivel({ c, recibe }: { c: Continuar; recibe: string | null }) {
  const detalle = c.titulo === "Lo que falta para cerrar el nivel";
  return (
    <Tarjeta etiqueta="Cierra tu nivel" icono={<Award aria-hidden />} titulo={c.materia} nivel={c.nivel ?? 0}>
      <p className="sa-resumen">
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
      nivel={0}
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
      <p className="sa-resumen">Prepárate para servir en un área del ministerio. Cada especialidad tiene cinco materias, un trabajo final y su certificado.</p>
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
          lugar={lugarDe(e, sigue.id)}
          primera={false}
        />
      );
    }
    if (libres.length) return <ElegirEspecialidad libres={libres} />;
  }
  if (!c) {
    return (
      <section className="sa-aviso mt-3.5" data-guia="al-dia" data-testid="salon-sin-pendientes">
        <i style={{ background: "var(--ac-bien-f)", color: "var(--ac-bien-t)" }} aria-hidden><CheckCircle2 /></i>
        <span>No tienes nada pendiente por ahora. ¡Buen trabajo!</span>
      </section>
    );
  }
  if (c.nivel) return <CerrarNivel c={c} recibe={e.niveles.find((n) => n.n === c.nivel)?.recibe ?? null} />;
  const m = todasLasMaterias(e).find((x) => x.id === c.materiaId) ?? null;
  const lugar = lugarDe(e, c.materiaId);
  // (con key: al pasar de inscribirse a estudiar, o a otra materia, la tarjeta empieza de nuevo)
  if (c.inscribirse) return <ParaInscribirse key={`i-${c.materiaId}`} c={c} m={m} lugar={lugar} primera={!e.alumno?.materiasAprobadas} />;
  return <DondeIbas key={c.materiaId} c={c} m={m} lugar={lugar} />;
}
