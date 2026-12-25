// Las especialidades a la vista (24-dic-2026, pedido de Luis: «que todas las personas, después del primer nivel, puedan
// acceder a las especialidades que quieran… las que requieran un nivel de por medio, con su respectivo bloqueo»). Cada una
// dice si ya se puede estudiar, y cada materia trae su botón «Inscribirme» o su candado con el nivel que la abre. La misma
// lista sale en la portada y en el catálogo; la página de la especialidad usa las mismas materias.
// El candado que se ve es el que aplica el servidor: las dos cuentas salen de `nivelQuePide` (shared/academia-base.ts).
import { useId, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight, BookOpenText, Blocks, ChevronDown, ChevronRight, ClipboardList, Flame, HandHeart, HeartHandshake, House, Layers, LifeBuoy, Lock, LockOpen, Globe2, Music, Radio, Sunrise,
  type LucideIcon,
} from "lucide-react";
import { nivelQuePide, type AcademiaEstado, type EspecialidadId, type MateriaResumen } from "@shared/academia-base";
import { BotonMateria, estaInscrito } from "@/components/academia/boton-materia";
import { FichaMateria } from "@/components/academia/materia-a-la-vista";
import { BarraAvance, ChipEstado, NotaMedalla } from "@/components/academia/ui";
import "./campus.css";

type Especialidad = AcademiaEstado["especialidades"][number];
type ConNiveles = Pick<AcademiaEstado, "niveles">;

const ICONO: Record<EspecialidadId, LucideIcon> = {
  "evangelismo-misiones": Globe2,
  pastoral: HeartHandshake,
  alabanza: Music,
  ninez: Blocks,
  juventud: Flame,
  "familia-consejeria": House,
  intercesion: Sunrise,
  comunicaciones: Radio,
  capellania: LifeBuoy,
  "biblicos-avanzados": BookOpenText,
  "liderazgo-administracion": ClipboardList,
  "obra-social": HandHeart,
};

export function IconoEspecialidad({ id }: { id: EspecialidadId }) {
  const I = ICONO[id] ?? Layers;
  return <span className="campus-esp-icono" aria-hidden><I /></span>;
}

/** El último nivel que completó (0: ninguno). */
export const nivelHecho = (e: ConNiveles): number => Math.max(0, ...e.niveles.filter((n) => n.cierre?.completado).map((n) => n.n));

/** El número del nivel que le falta completar para inscribirse en una materia (null: ya puede). */
export function nivelQueFalta(e: ConNiveles, m: Pick<MateriaResumen, "nivel" | "avanzada">): number | null {
  const pide = nivelQuePide(m);
  return pide > nivelHecho(e) ? pide : null;
}

/** Cómo está una materia para él: su nota, su avance, abierta o con el nivel que la abre. */
export function EstadoDeMateria({ e, m }: { e: AcademiaEstado; m: MateriaResumen }) {
  if (m.estado === "aprobada" && m.nota != null) return <NotaMedalla nota={m.nota} medalla={m.medalla} />;
  if (m.estado !== "disponible") return <ChipEstado estado={m.estado} />;
  const falta = nivelQueFalta(e, m);
  return falta ? (
    <span className="campus-estado" data-tono="cerrada" data-testid={`materia-cerrada-${m.id}`}><Lock aria-hidden /> {`Se abre con el Nivel ${falta}`}</span>
  ) : (
    <span className="campus-estado" data-tono="abierta">Abierta para ti</span>
  );
}

/** Las materias de una especialidad: primero las que ya puede estudiar, con su botón; después, las que piden un nivel. */
export function MateriasEspecialidad({ e, materias }: { e: AcademiaEstado; materias: MateriaResumen[] }) {
  const conNumero = materias.map((m, i) => ({ m, numero: i + 1, falta: m.estado === "disponible" ? nivelQueFalta(e, m) ?? 0 : 0 }));
  const grupos = [0, 1, 2, 3, 4].map((falta) => ({ falta, lista: conNumero.filter((x) => x.falta === falta) })).filter((g) => g.lista.length);
  return (
    <div className="space-y-4" data-testid="especialidad-materias">
      {grupos.map(({ falta, lista }) => (
        <div key={falta} data-testid={falta ? `materias-piden-${falta}` : "materias-abiertas"}>
          {(grupos.length > 1 || falta > 0) && (
            <p className="campus-esp-grupo" data-cerrada={!!falta || undefined}>
              {falta ? <Lock aria-hidden /> : <LockOpen aria-hidden />}
              <span>{falta ? `Se abren al completar el Nivel ${falta}` : "Ya puedes estudiarlas"}</span>
            </p>
          )}
          <ul className="campus-lista">
            {lista.map(({ m, numero }) => (
              <FichaMateria
                key={m.id}
                m={m}
                numero={numero}
                apagada={!!falta || m.estado === "en-preparacion"}
                estado={<span className="mb-1 flex"><EstadoDeMateria e={e} m={m} /></span>}
                accion={falta || m.estado === "en-preparacion" ? undefined : <BotonMateria m={m} e={e} />}
              >
                {m.estado === "en-curso" && m.lecciones > 0 && (
                  <div className="mt-3"><BarraAvance valor={m.hechas} de={m.lecciones} etiqueta={`${m.hechas} de ${m.lecciones} lecciones`} /></div>
                )}
              </FichaMateria>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Lo primero que se lee: si ya puede inscribirse o qué le falta. */
export function AccesoEspecialidades({ e }: { e: AcademiaEstado }) {
  const hecho = nivelHecho(e);
  const uno = e.niveles.find((n) => n.n === 1);
  if (hecho >= 1) {
    return (
      <div className="campus-esp-acceso" data-abierto data-testid="especialidades-acceso">
        <span className="campus-esp-icono" aria-hidden><LockOpen /></span>
        <div className="min-w-0 flex-1">
          <p className="campus-esp-nombre">Ya puedes estudiar las que quieras</p>
          <p className="campus-resumen">
            <span>Abre una, toca «Inscribirme» en la materia que prefieras y empieza hoy mismo.</span>{" "}
            {hecho < 3 && <span>Las materias avanzadas se abren al completar el Nivel 3.</span>}
          </p>
        </div>
      </div>
    );
  }
  const aprobadas = uno?.materias.filter((m) => m.estado === "aprobada").length ?? 0;
  return (
    <div className="campus-esp-acceso" data-testid="especialidades-acceso">
      <span className="campus-esp-icono" data-cerrada aria-hidden><Lock /></span>
      <div className="min-w-0 flex-1">
        <p className="campus-esp-nombre">Se abren al completar el Nivel 1</p>
        <p className="campus-resumen">Desde ese día te inscribes en las que quieras, sin esperar a nadie. Mientras, mira cuál va con tu llamado.</p>
        {uno && estaInscrito(e) && (
          <>
            <div className="mt-2.5"><BarraAvance valor={aprobadas} de={uno.materias.length} etiqueta={`${aprobadas} de ${uno.materias.length} materias aprobadas del Nivel 1`} /></div>
            <Link href="/academia/nivel/1" className="campus-enlace -mb-2" data-testid="especialidades-lo-que-falta">Ver lo que me falta <ArrowRight aria-hidden /></Link>
          </>
        )}
      </div>
    </div>
  );
}

function EspecialidadPlegable({ e, esp }: { e: AcademiaEstado; esp: Especialidad }) {
  const [abierta, setAbierta] = useState(false);
  const panel = useId();
  const total = esp.materias.length;
  const aprobadas = esp.materias.filter((m) => m.estado === "aprobada").length;
  const empezada = aprobadas > 0 || esp.materias.some((m) => m.estado === "en-curso");
  const puede = esp.materias.filter((m) => m.estado === "disponible" && !nivelQueFalta(e, m)).length;
  const cerrada = !empezada && !puede;
  const pide = Math.min(...esp.materias.map((m) => nivelQueFalta(e, m) ?? 0));
  return (
    <li className="campus-esp" data-testid={`especialidad-${esp.id}`} data-cerrada={cerrada || undefined}>
      <button type="button" onClick={() => setAbierta((a) => !a)} aria-expanded={abierta} aria-controls={panel} data-testid={`especialidad-abrir-${esp.id}`}>
        <IconoEspecialidad id={esp.id} />
        <span className="min-w-0 flex-1">
          <span className="campus-esp-nombre">{esp.nombre}</span>
          <span className="campus-esp-linea" data-tono={empezada ? "curso" : cerrada ? undefined : "abierta"}>
            {empezada ? (
              <span>{`${aprobadas} de ${total} materias aprobadas`}</span>
            ) : cerrada ? (
              <><Lock aria-hidden /> <span>{`Se abre con el Nivel ${pide}`}</span></>
            ) : (
              <span>{puede === total ? `Las ${total} materias están abiertas` : `${puede} de ${total} materias abiertas para ti`}</span>
            )}
          </span>
        </span>
        <ChevronDown className={`w-5 h-5 shrink-0 text-muted-foreground transition-transform ${abierta ? "rotate-180" : ""}`} aria-hidden />
      </button>
      <div id={panel} hidden={!abierta} className="campus-esp-dentro">
        {abierta && (
          <>
            <p className="campus-resumen">{esp.resumen}</p>
            <div className="mt-3"><MateriasEspecialidad e={e} materias={esp.materias} /></div>
            <Link href={`/academia/especialidad/${esp.id}`} className="campus-enlace mt-1" data-testid={`especialidad-ver-${esp.id}`}>
              Ver la especialidad y su trabajo final <ArrowRight aria-hidden />
            </Link>
          </>
        )}
      </div>
    </li>
  );
}

/** Todas las especialidades, plegadas: primero las que ya empezó; después, en el orden del plan. */
export function ListaEspecialidades({ e }: { e: AcademiaEstado }) {
  const empezada = (x: Especialidad) => x.materias.some((m) => m.estado === "en-curso" || m.estado === "aprobada");
  const orden = [...e.especialidades.filter(empezada), ...e.especialidades.filter((x) => !empezada(x))];
  return (
    <div className="space-y-3" data-testid="lista-especialidades">
      <AccesoEspecialidades e={e} />
      <ul className="campus-esps">
        {orden.map((esp) => <EspecialidadPlegable key={esp.id} e={e} esp={esp} />)}
      </ul>
    </div>
  );
}

/** La puerta a las especialidades en «Mi camino» del salón: abierta desde que completa el Nivel 1. */
export function PuertaEspecialidades({ e }: { e: AcademiaEstado }) {
  const abierta = nivelHecho(e) >= 1;
  return (
    <Link href="/academia/catalogo?ver=especialidades" className="campus-esp-puerta" data-abierta={abierta || undefined} data-testid="salon-especialidades">
      <span className="campus-esp-icono" data-cerrada={!abierta || undefined} aria-hidden>{abierta ? <Layers /> : <Lock />}</span>
      <span className="min-w-0 flex-1">
        <span className="campus-esp-nombre">{abierta ? "Estudia una especialidad" : `Ver las ${e.especialidades.length} especialidades`}</span>
        <span className="campus-esp-linea" data-tono={abierta ? "abierta" : undefined}>
          <span>{abierta ? "Ya puedes inscribirte en las que quieras" : "Se abren al completar el Nivel 1"}</span>
        </span>
      </span>
      <ChevronRight className="w-5 h-5 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
