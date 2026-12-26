/**
 * El material que acompaña a la lectura de las lecciones (26-dic-2026): mapas del atlas y esquemas que ayudan a entender lo
 * que la lección ya enseña. Reglas (docs/academia.md, «El material de apoyo»):
 * - Va aparte de los bloques de la lección: no se narra, no cambia la grabación ni mueve lo que el alumno marcó en su cuaderno.
 * - Solo donde aclara algo de esa lección (un camino, un territorio, una lista que se nombra y no se explica). Si no aclara, no va.
 * - Los datos salen de la Biblia (con su cita) o de lo que la lección ya dice; lo discutido o aproximado se avisa.
 */
import type { ApoyoVista } from "@shared/academia-base";
import { armarMapa, MAPAS } from "./atlas/index";
import type { Bloque } from "./tipos";

/** `tras`: el número del bloque de la lectura después del cual va (−1: antes del primero). */
export type ApoyoDef =
  | { tras: number; mapa: string; capas?: readonly string[]; titulo?: string }
  | { tras: number; bloque: Extract<Bloque, { t: "lista" | "nota" | "linea" | "cuadro" | "pasos" }> };

export const APOYOS: Readonly<Record<string, readonly ApoyoDef[]>> = {
  "n3-evangelios-hechos-6": [{ tras: 3, mapa: "viajes-de-pablo" }],
};

/** Los apoyos de una lección, listos para la página. */
export function apoyosDe(leccionId: string): ApoyoVista[] {
  return (APOYOS[leccionId] ?? []).map((a) => ("mapa" in a ? { tras: a.tras, mapa: armarMapa(MAPAS.get(a.mapa)!, a) } : { tras: a.tras, bloque: a.bloque }));
}
