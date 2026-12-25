// Una materia en su renglón (25-dic-2026): la cara de quien la enseña con su número, su nombre, cómo va y su botón. Al
// tocarlo se abre ahí mismo: si ya la empezó, sus pasos y su nota; si no, lo que se aprende y sus lecciones; la aprobada
// lleva a su página. Es el mismo renglón en el salón, el catálogo, la página de cada nivel y la de cada especialidad.
import { useId, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronDown, ChevronRight, Lock } from "lucide-react";
import { calificacion, nivelQuePide, type AcademiaEstado, type MateriaResumen } from "@shared/academia-base";
import { maestroDe, puedeEnsenar } from "@/components/academia/actor";
import { useMateria } from "@/components/academia/api";
import { BotonMateria } from "@/components/academia/boton-materia";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { LeccionesALaVista, LoQueAprendes, RecursosALaVista } from "@/components/academia/materia-a-la-vista";
import { IrAlPaso, useRutaMateria } from "@/components/academia/ruta-materia";
import { NotaEnBarra } from "@/components/academia/salon/nota-barra";
import { PasosMateria } from "@/components/academia/salon/pasos-materia";
import { Aro, MedallaNota, Tramos } from "@/components/academia/salon/piezas";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "./plan.css";

type ConNiveles = Pick<AcademiaEstado, "niveles">;

/** El último nivel que completó (0: ninguno). */
export const nivelHecho = (e: ConNiveles): number => Math.max(0, ...e.niveles.filter((n) => n.cierre?.completado).map((n) => n.n));

/** El número del nivel que le falta completar para inscribirse en una materia (null: ya puede). */
export function nivelQueFalta(e: ConNiveles, m: Pick<MateriaResumen, "nivel" | "avanzada">): number | null {
  const pide = nivelQuePide(m);
  return pide > nivelHecho(e) ? pide : null;
}

/** La cara de quien la enseña, con su número; en curso, dentro de un aro con lo que lleva; cerrada, con su candado. */
export function CaraMateria({ m, numero, cerrada = false }: { m: MateriaResumen; numero: number; cerrada?: boolean }) {
  if (!puedeEnsenar(maestroDe(m))) return <span className="sa-num" data-apagado={cerrada || undefined} aria-hidden>{cerrada ? <Lock /> : numero}</span>;
  const cara = <FotoMaestro materia={m} tam={m.estado === "en-curso" ? 38 : 44} />;
  return (
    <span className="pl-cara sa-clara" data-cerrada={cerrada || undefined} aria-hidden>
      {m.estado === "en-curso" ? <Aro pct={(100 * m.hechas) / Math.max(1, m.lecciones)} tam={48} grosor={4}>{cara}</Aro> : cara}
      {cerrada ? <i><Lock /></i> : <b>{numero}</b>}
    </span>
  );
}

const AlFinal = ({ id }: { id: string }) => (
  <Link href={`/academia/materia/${id}`} className="campus-enlace -mb-2">
    <span>Ver la materia completa</span> <ArrowRight aria-hidden />
  </Link>
);
const Esperando = () => <div className="h-28 rounded-xl bg-muted/70 animate-pulse" aria-hidden />;
const SinDatos = () => <p className="text-sm text-ac-texto-2">No se pudo cargar. Ábrela para verla completa.</p>;

/** Un renglón que se abre al tocarlo. `pie`: su avance y su botón. */
export function Fila({ m, numero, cerrada = false, detalle, tono, pie, abierta, alAbrir, children }: {
  m: MateriaResumen; numero: number; cerrada?: boolean; detalle: ReactNode; tono?: "toca"; pie?: ReactNode; abierta: boolean; alAbrir: () => void; children: () => ReactNode;
}) {
  const panel = useId();
  return (
    <li className="sa-fila" data-nivel={m.nivel ?? undefined} data-esp={m.especialidad} data-estado={m.estado} data-testid={`fila-materia-${m.id}`}>
      <div className="sa-fila-arriba">
        <CaraMateria m={m} numero={numero} cerrada={cerrada} />
        <button type="button" className="sa-fila-abrir" aria-expanded={abierta} aria-controls={panel} onClick={alAbrir} data-testid={`materia-abrir-${m.id}`}>
          <span>
            <span className="sa-fila-t">{m.titulo}</span>
            <span className="sa-fila-d" data-tono={tono}>{detalle}</span>
          </span>
          <ChevronDown aria-hidden />
        </button>
      </div>
      {pie && <div className="sa-fila-pie">{pie}</div>}
      <div id={panel} hidden={!abierta} className="sa-dentro">{abierta && children()}</div>
    </li>
  );
}

/** Una materia empezada, por dentro: sus pasos (también los cerrados responden) y su nota hasta ahora. */
export function DentroEnCurso({ id }: { id: string }) {
  const q = useMateria(id);
  const ruta = useRutaMateria(id);
  const d = q.data;
  if (!d) return q.isLoading ? <Esperando /> : <><SinDatos /><AlFinal id={id} /></>;
  const hechas = d.materia.lecciones.some((l) => l.completada);
  return (
    <div className="grid gap-4">
      {ruta && <PasosMateria d={d} ruta={ruta} />}
      {hechas && <NotaEnBarra d={d} />}
      <AlFinal id={id} />
    </div>
  );
}

/** Una materia sin empezar, por dentro: lo que se aprende, sus lecciones y con qué se estudia. */
export function DentroNueva({ id }: { id: string }) {
  const q = useMateria(id);
  const d = q.data;
  if (!d) return q.isLoading ? <Esperando /> : <><SinDatos /><AlFinal id={id} /></>;
  return (
    <div className="grid gap-4">
      <LoQueAprendes d={d} />
      <LeccionesALaVista d={d} />
      <RecursosALaVista d={d} />
      <AlFinal id={id} />
    </div>
  );
}

type DeFila = { m: MateriaResumen; numero: number; /** Dónde está en el plan, si la lista mezcla materias de varias partes. */ lugar?: string; abierta: boolean; alAbrir: () => void };

/** El renglón de una materia empezada: lo que le toca y «Seguir». */
export function FilaEnCurso({ m, numero, lugar, abierta, alAbrir }: DeFila) {
  const d = useMateria(m.id).data;
  const ruta = useRutaMateria(m.id);
  const paso = ruta?.siguiente ?? null;
  const hechas = d ? d.materia.lecciones.filter((l) => l.completada).length : m.hechas;
  const total = d?.materia.lecciones.length ?? m.lecciones;
  const leccion = d?.materia.lecciones.find((l) => !l.completada);
  const sigue = paso?.clave === "lecciones" && leccion ? leccion.titulo : paso?.titulo;
  return (
    <Fila
      m={m}
      numero={numero}
      abierta={abierta}
      alAbrir={alAbrir}
      tono="toca"
      detalle={
        <>
          {lugar && <><span>{lugar}</span> · </>}
          {sigue ? <span data-testid="salon-materia-sigue"><span>Te toca:</span> <span>{sigue}</span></span> : <span>En curso</span>}
        </>
      }
      pie={
        <>
          <Tramos hechos={hechas} de={total} sigue={!paso || paso.clave === "lecciones"} etiqueta={`${hechas} de ${total} lecciones`}>{`${hechas} de ${total}`}</Tramos>
          <IrAlPaso href={paso?.href ?? (leccion ? `/academia/leccion/${leccion.id}` : `/academia/materia/${m.id}`)} className="sa-boton" testId={`materia-seguir-${m.id}`}>
            <span>{hechas ? "Seguir" : "Empezar"}</span> <ArrowRight aria-hidden />
          </IrAlPaso>
        </>
      }
    >
      {() => <DentroEnCurso id={m.id} />}
    </Fila>
  );
}

/** «6 lecciones · 69 min»: cada pedazo aparte, para que se traduzca. */
export const Trae = ({ m }: { m: MateriaResumen }) => (
  <>
    {m.lecciones > 0 && <span>{m.lecciones === 1 ? "1 lección" : `${m.lecciones} lecciones`}</span>}
    {!!m.minutos && <> · <span>{`${m.minutos} min`}</span></>}
  </>
);

/** El renglón de una materia aprobada: su medalla; tocarlo abre su página. */
export function FilaAprobada({ m, numero, lugar }: Pick<DeFila, "m" | "numero" | "lugar">) {
  return (
    <li className="sa-fila" data-nivel={m.nivel ?? undefined} data-esp={m.especialidad} data-estado="aprobada" data-testid={`fila-materia-${m.id}`}>
      <Link href={`/academia/materia/${m.id}`} className="sa-fila-arriba !items-center">
        <CaraMateria m={m} numero={numero} />
        <span className="sa-fila-abrir !items-center">
          <span>
            <span className="sa-fila-t">{m.titulo}</span>
            <span className="sa-fila-d">
              {lugar && <><span>{lugar}</span> ·</>}
              <span>{m.nota != null ? calificacion(m.nota) : "Aprobada"}</span>
            </span>
          </span>
          <MedallaNota nota={m.nota} medalla={m.medalla} />
          <ChevronRight aria-hidden className="!mt-0" />
        </span>
      </Link>
    </li>
  );
}

/** Una materia del plan, según cómo va: aprobada, en curso, para inscribirse, o cerrada con el nivel que la abre. */
export function FilaDelPlan({ e, m, numero, lugar, abierta, alAbrir, yaDicho = false }: DeFila & { e: AcademiaEstado; /** El título de arriba ya dice con qué nivel se abre. */ yaDicho?: boolean }) {
  if (m.estado === "aprobada") return <FilaAprobada m={m} numero={numero} lugar={lugar} />;
  if (m.estado === "en-curso") return <FilaEnCurso m={m} numero={numero} lugar={lugar} abierta={abierta} alAbrir={alAbrir} />;
  const preparando = m.estado === "en-preparacion";
  const falta = preparando ? null : nivelQueFalta(e, m);
  const toca = !!e.continuar?.inscribirse && e.continuar.materiaId === m.id;
  return (
    <Fila
      m={m}
      numero={numero}
      cerrada={preparando || !!falta}
      abierta={abierta}
      alAbrir={alAbrir}
      detalle={
        preparando ? (
          <span>En preparación</span>
        ) : falta ? (
          <>
            <span className={yaDicho ? "sr-only" : "pl-candado"} data-testid={`materia-cerrada-${m.id}`}><Lock aria-hidden /> <span>{`Se abre con el Nivel ${falta}`}</span></span>
            <span className="pl-trae"><Trae m={m} /></span>
          </>
        ) : (
          <span className="line-clamp-2">{m.resumen}</span>
        )
      }
      pie={
        preparando || falta ? undefined : (
          <>
            <span className="sa-fila-d !mt-0">{toca ? <span className="sa-chip" data-tono="oro">Te toca esta</span> : <Trae m={m} />}</span>
            <BotonMateria m={m} e={e} className="sa-boton" />
          </>
        )
      }
    >
      {() => (preparando ? <p className="sa-resumen">{m.resumen}</p> : <DentroNueva id={m.id} />)}
    </Fila>
  );
}
