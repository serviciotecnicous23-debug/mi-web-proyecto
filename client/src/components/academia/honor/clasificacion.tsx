// Las dos clasificaciones: la de las materias aprobadas (general y por nivel) y la de las prácticas. Los tres primeros en
// el podio; los demás, en renglones.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Star } from "lucide-react";
import { pedir, type ErrorAcademia } from "@/components/academia/api";
import type { CuadroHonor, CuadroPracticas, FilaHonor, FilaPracticas } from "@shared/academia-honor";
import { TUTOR } from "@shared/academia-tutor";
import { Lista, Podio, Renglon } from "./piezas";

export const useCuadro = (nivel: number | null, activo = true) =>
  useQuery<CuadroHonor, ErrorAcademia>({
    queryKey: ["honor", "cuadro", nivel],
    queryFn: () => pedir("GET", `/api/academia/honor${nivel ? `?nivel=${nivel}` : ""}`),
    enabled: activo,
    retry: false,
  });

export const useCuadroPracticas = (activo: boolean) =>
  useQuery<CuadroPracticas, ErrorAcademia>({
    queryKey: ["honor", "practicas"],
    queryFn: () => pedir("GET", "/api/academia/honor/practicas"),
    enabled: activo,
    retry: false,
  });

const deMaterias = (f: FilaHonor) => {
  const base = f.aprobadas === 1 ? `1 materia · promedio ${f.promedio}` : `${f.aprobadas} materias · promedio ${f.promedio}`;
  return (
    <>
      <span>{base}</span>
      {f.extra > 0 && <> · <span>{`+${f.extra} con retos`}</span></>}
    </>
  );
};

export function Clasificacion() {
  const [nivel, setNivel] = useState<number | null>(null);
  const q = useCuadro(nivel);
  const c = q.data;
  const conPodio = (c?.filas.length ?? 0) >= 3;
  return (
    <div>
      <div className="sa-filtros mt-4" role="group" aria-label="Clasificación">
        {[null, 1, 2, 3, 4, 5].map((n) => (
          <button key={String(n)} type="button" aria-pressed={nivel === n} data-nivel={n ?? undefined} onClick={() => setNivel(n)} data-testid={`honor-nivel-${n ?? "general"}`}>
            {n == null ? "General" : `Nivel ${n}`}
          </button>
        ))}
      </div>
      {q.isLoading ? (
        <p className="py-14 text-center text-muted-foreground">Cargando…</p>
      ) : q.error ? (
        <p className="sa-vacio mt-4" role="alert">{q.error.message}</p>
      ) : !c?.filas.length ? (
        <p className="sa-vacio mt-4">{nivel ? `Todavía nadie aprobó materias del Nivel ${nivel}.` : "Todavía nadie aprobó una materia. ¡El primer lugar está libre!"}</p>
      ) : (
        <>
          {conPodio && <Podio key={String(nivel)} filas={c.filas.slice(0, 3)} testId="honor-podio" />}
          {c.filas.length > (conPodio ? 3 : 0) && (
            <Lista key={`l${nivel}`} filas={conPodio ? c.filas.slice(3) : c.filas} total={c.total - (conPodio ? 3 : 0)} testId="honor-lista">
              {(f) => <Renglon key={f.userId} f={f} detalle={deMaterias(f)} valor={f.puntos} bajo="puntos" testId="honor-fila" />}
            </Lista>
          )}
        </>
      )}
    </div>
  );
}

const dePracticas = (f: FilaPracticas) => (f.practicas === 0 ? "Todavía sin prácticas" : f.practicas === 1 ? "1 práctica" : `${f.practicas} prácticas`);

export function Practicas() {
  const q = useCuadroPracticas(true);
  const c = q.data;
  const conPodio = (c?.filas.filter((f) => f.puntos > 0).length ?? 0) >= 3;
  return (
    <div data-testid="honor-practicas">
      {q.isLoading ? (
        <p className="py-14 text-center text-muted-foreground">Cargando…</p>
      ) : q.error ? (
        <p className="sa-vacio mt-4" role="alert">{q.error.message}</p>
      ) : !c?.filas.length ? (
        <p className="sa-vacio mt-4">Todavía no hay estudiantes en el cuadro.</p>
      ) : (
        <>
          {conPodio && <Podio filas={c.filas.slice(0, 3)} testId="practicas-podio" />}
          <Lista filas={conPodio ? c.filas.slice(3) : c.filas} total={c.total - (conPodio ? 3 : 0)} testId="practicas-lista">
            {(f) => (
              <Renglon
                key={f.userId}
                f={f}
                detalle={dePracticas(f)}
                valor={f.puntos}
                bajo={f.estrellas > 0 ? <><Star aria-hidden /> <span aria-label={`${f.estrellas} estrellas`}>{f.estrellas}</span></> : "puntos"}
                cero={!f.puntos}
                testId="practicas-fila"
              />
            )}
          </Lista>
        </>
      )}
    </div>
  );
}

/** Cómo se ordena cada clasificación. */
export function ComoSeOrdena({ practicas }: { practicas: boolean }) {
  return (
    <details className="sa-tarjeta sa-detalle" key={practicas ? "p" : "m"}>
      <summary><span>¿Cómo se ordena?</span> <ChevronDown aria-hidden /></summary>
      {practicas ? (
        <ul>
          <li>Están todos los estudiantes, también quien todavía no aprobó ninguna materia.</li>
          <li>Los puntos son la suma de tus mejores notas en cada práctica: la de cada lección y la práctica final de cada materia. Repetir una práctica sube tus puntos si superas tu mejor nota.</li>
          <li>{`También suman los puntos del repaso con tu tutor: hasta ${TUTOR.topeDia} al día.`}</li>
          <li>A igual puntaje va primero quien tiene más estrellas.</li>
          <li>La clasificación de cada materia está al final de su camino de prácticas.</li>
        </ul>
      ) : (
        <ul>
          <li>Los puntos de honor son la suma de tus notas de las materias aprobadas, sin los puntos extra, más la mitad de los puntos extra que ganaste con los retos de dominio.</li>
          <li>Así, lo logrado con el curso y el examen pesa más que lo completado con práctica, pero practicar también suma.</li>
          <li>A igual puntaje va primero quien tiene mejor promedio sin puntos extra; después, quien aprobó más materias; y después, quien llegó antes.</li>
          <li>La flecha dice cuántos puestos subió o bajó cada uno en los últimos siete días.</li>
        </ul>
      )}
    </details>
  );
}
