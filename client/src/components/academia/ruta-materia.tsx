// El camino para aprobar una materia en pantalla (16-dic-2026, pedido de Luis: «una ruta clara: dónde salir, dónde
// avanzar, dónde continuar, dónde volver»). Los pasos los arma shared/academia-ruta.ts con lo que decidió el servidor;
// aquí: cómo ir a cada uno y «Lo que sigue» al terminar una lección o una práctica (rediseñado el 25-dic). En la página
// de la materia los muestran el índice y el encabezado de cada parte (components/academia/materia).
import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Award, BookOpen, ClipboardList, DoorOpen, Flame, ListChecks, PenLine, ScrollText, Trophy, type LucideIcon } from "lucide-react";
import { rutaDeMateria, type ClavePaso, type RutaMateria } from "@shared/academia-ruta";
import { useAcademiaEstado, useMateria } from "@/components/academia/api";
import { useCamino } from "@/components/practicas/api";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "@/components/academia/materia/materia.css";

/** El icono de cada paso, el mismo en el salón y en la materia. */
export const ICONO_PASO: Record<ClavePaso, LucideIcon> = {
  lecciones: BookOpen,
  practicas: Flame,
  final: Trophy,
  versiculo: ScrollText,
  minis: ListChecks,
  breve: PenLine,
  examen: ClipboardList,
};

/** El camino del alumno en una materia (null mientras carga, si no está inscrito o si la materia no está abierta). */
export function useRutaMateria(materiaId: string | undefined, activo = true): RutaMateria | null {
  const q = useMateria(activo ? materiaId : undefined);
  const inscrito = !!q.data?.inscrita && !!q.data?.materia.disponible;
  const c = useCamino(activo && inscrito ? materiaId : undefined);
  if (!q.data || !inscrito) return null;
  // (sin prácticas en la materia, el camino responde igual y no trae paradas: sale sin esos pasos)
  if (c.isLoading) return null;
  return rutaDeMateria(q.data, c.data ?? null);
}

/** Ir a un paso: con `#`, a una parte de la página de la materia (si ya está en ella, baja hasta ahí). */
export function IrAlPaso({ href, className, children, testId, guia }: {
  href: string; className?: string; children: ReactNode; testId?: string; /** El punto que señala el recorrido de la academia. */ guia?: string;
}) {
  const [ruta] = useLocation();
  const [camino, parte] = href.split("#");
  if (parte && camino === ruta) {
    return (
      <a
        href={`#${parte}`}
        onClick={(e) => {
          e.preventDefault();
          document.getElementById(parte)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        className={className}
        data-guia={guia}
        data-testid={testId}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} data-guia={guia} data-testid={testId}>
      {children}
    </Link>
  );
}

/** En la página de la materia: al llegar con `#parte` (desde el salón o una práctica), baja hasta esa parte. */
export function useBajarAlAncla(listo: boolean) {
  useEffect(() => {
    if (!listo) return;
    const parte = window.location.hash.slice(1);
    if (!parte) return;
    // (después de pintar: las partes de abajo aparecen cuando llegan sus datos)
    const t = window.setTimeout(() => document.getElementById(parte)?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
    return () => window.clearTimeout(t);
  }, [listo]);
}

/** Con la materia aprobada: la que sigue en el plan (o cerrar el nivel), como la ofrece el salón. */
function DespuesDeAprobar({ materiaId }: { materiaId: string }) {
  const c = useAcademiaEstado().data?.continuar;
  if (!c || c.materiaId === materiaId) return null;
  return (
    <Link href={c.nivel ? `/academia/nivel/${c.nivel}` : `/academia/materia/${c.materiaId}`} className="campus-cta" data-testid="sigue-otra">
      {c.nivel ? <Award aria-hidden /> : <BookOpen aria-hidden />}
      <span>
        <span>{c.nivel ? "Cerrar mi nivel" : c.inscribirse ? "Ver mi siguiente materia" : "Seguir con mi otra materia"}</span>
        {!c.nivel && <small>{c.materia}</small>}
      </span>
    </Link>
  );
}

/**
 * «Lo que sigue», al terminar una lección o su práctica: lo que toca ahora en la materia (salvo la página en la que
 * está), y siempre la materia y el salón, para no quedarse sin saber adónde ir.
 */
export function LoQueSigue({ materiaId, materia, aqui, conSiguiente = true, escena }: {
  materiaId: string; materia: string; aqui: string; conSiguiente?: boolean; /** Quienes lo celebran, encima de la tarjeta. */ escena?: ReactNode;
}) {
  const ruta = useRutaMateria(materiaId);
  // lo que toca, si no es esta misma página (en la práctica que falta, el botón de empezar ya está arriba)
  const paso = conSiguiente && ruta?.siguiente && ruta.siguiente.href?.split("#")[0] !== aqui ? ruta.siguiente : null;
  const Icono = paso ? ICONO_PASO[paso.clave] : null;
  return (
    <section id="lo-que-sigue" className="sa campus-pagina mt-parte" aria-labelledby="sigue-titulo" data-testid="lo-que-sigue">
      <div className="sa-tarjeta sa-luego">
        {escena}
        <h2 id="sigue-titulo">Lo que sigue</h2>
        {ruta?.aprobada ? <p>Ya aprobaste esta materia: repasa y practica cuando quieras.</p> : paso ? <p><b>{paso.titulo}</b> <span>{paso.detalle}</span></p> : null}
        {paso?.href && Icono && (
          <IrAlPaso href={paso.href} className="campus-cta" testId="ruta-siguiente">
            <Icono aria-hidden /> <span>{paso.boton}</span>
          </IrAlPaso>
        )}
        {ruta?.aprobada && <DespuesDeAprobar materiaId={materiaId} />}
        <div className="sa-luego-dos">
          <Link href={`/academia/materia/${materiaId}`} className="sa-boton" data-tono="suave" title={materia} data-testid="sigue-materia">
            <BookOpen aria-hidden /> <span>Ver la materia</span>
          </Link>
          <Link href="/academia/salon" className="sa-boton" data-tono="suave" data-testid="sigue-salon">
            <DoorOpen aria-hidden /> <span>Volver a mi salón</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
