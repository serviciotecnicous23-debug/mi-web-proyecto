/**
 * El siguiente paso de una persona en la academia: inscribirse, elegir su materia o seguir la lección en la que quedó.
 * Es la parte sin base de datos de server/academia-inicio.ts, para poder probarla (solo la usa el servidor: importa el
 * plan de estudios entero).
 */
import { NIVELES, leccionPorId, materiaPorId } from "./academia";
import type { InicioAcademia } from "./academia-base";

export interface DatosDeInicio {
  matricula: string | null;
  ficha: boolean;
  materias: { materia_id: string; estado: string; inicio_at: Date | string }[];
  vistas: { leccion_id: string; vista_at: Date | string; completada_at: Date | string | null }[];
}

export function inicioCon({ matricula, ficha, materias, vistas }: DatosDeInicio): InicioAcademia {
  if (!matricula || !ficha) return { paso: "inscribirse", conMatricula: !!matricula };
  const aprobadas = materias.filter((m) => m.estado === "aprobada").length;
  const cursando = materias.filter((m) => m.estado === "en-curso" && materiaPorId(m.materia_id));
  if (!cursando.length) {
    const hechas = new Set(materias.map((m) => m.materia_id));
    const primera = NIVELES.flatMap((n) => n.materias).find((m) => m.disponible && !hechas.has(m.id));
    return { paso: "elegir", conMatricula: true, aprobadas, materia: primera ? { id: primera.id, titulo: primera.titulo, hechas: 0, lecciones: primera.lecciones.length } : null };
  }
  // la materia en la que estudió la última vez (o la última en la que se inscribió)
  const ultima = new Map<string, number>(cursando.map((m) => [m.materia_id, new Date(m.inicio_at).getTime()]));
  for (const v of vistas) {
    const id = leccionPorId(v.leccion_id)?.materia.id;
    if (id && ultima.has(id)) ultima.set(id, Math.max(ultima.get(id)!, new Date(v.completada_at ?? v.vista_at).getTime()));
  }
  const [id] = [...ultima].sort((a, b) => b[1] - a[1])[0];
  const m = materiaPorId(id)!;
  const completas = new Set(vistas.filter((v) => v.completada_at).map((v) => v.leccion_id));
  const hechas = m.lecciones.filter((l) => completas.has(l.id)).length;
  const i = m.lecciones.findIndex((l) => !completas.has(l.id));
  return {
    paso: "estudiar",
    conMatricula: true,
    aprobadas,
    materia: { id: m.id, titulo: m.titulo, hechas, lecciones: m.lecciones.length },
    leccion: i < 0 ? null : { id: m.lecciones[i].id, titulo: m.lecciones[i].titulo, n: i + 1 },
  };
}
