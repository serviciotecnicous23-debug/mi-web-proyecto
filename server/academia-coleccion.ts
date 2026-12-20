import type { ProgresoColeccion } from "@shared/academia-coleccion";
import type { Abiertos } from "@shared/academia-logros";
import { aspectoAuto, conMarcoYTituloDe, normalizarAspecto, type Aspecto } from "@shared/academia-personaje";

// En las tres tablas la clave primaria contiene el alumno y el id de la lección, materia
// o nivel. Una repetición actualiza la misma fila. El alias p identifica al dueño del perfil.
export const AVANCE_COLECCION_SQL = `
  (SELECT count(*) FROM academia_lecciones l WHERE l.user_id = p.user_id AND l.completada_at IS NOT NULL)::int AS lecciones,
  (SELECT count(*) FROM academia_materias m WHERE m.user_id = p.user_id AND m.estado = 'aprobada')::int AS materias,
  (SELECT count(*) FROM academia_niveles n WHERE n.user_id = p.user_id AND n.completado_at IS NOT NULL)::int AS niveles`;

function objeto(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}

/** Los permisos llegan de las consultas del servidor, también cuando solo cambia el modo automático. */
export function prepararAspecto(
  cuerpo: unknown, antes: unknown, abiertos: Abiertos, avance: ProgresoColeccion,
): { guardado: Aspecto; auto: boolean } | { error: string } {
  if (!objeto(cuerpo) || !("aspecto" in cuerpo || "auto" in cuerpo)
      || ("auto" in cuerpo && typeof cuerpo.auto !== "boolean")) {
    return { error: "Revisa los datos de tu personaje." };
  }
  const pedido = "aspecto" in cuerpo ? cuerpo.aspecto : antes;
  const guardado = normalizarAspecto(conMarcoYTituloDe(pedido, antes), abiertos, avance);
  if (!objeto(pedido) || !guardado) return { error: "Elige un personaje de la Academia." };
  // Una pieza bloqueada no debe reemplazar en silencio la elección anterior.
  for (const campo of ["ilustracion", "rostro", "edadVisual", "bigote", "estilo3d", "lentes", "cejas", "formaOjos", "peinado", "traje", "accesorio"] as const) {
    if (campo in pedido && pedido[campo] !== guardado[campo]) {
      return { error: campo === "traje" || campo === "accesorio"
        ? "Elige una pieza disponible en tu colección."
        : "Revisa la ilustración y los rasgos de tu personaje." };
    }
  }
  const auto = typeof cuerpo.auto === "boolean" ? cuerpo.auto : aspectoAuto(antes);
  return { guardado, auto };
}
