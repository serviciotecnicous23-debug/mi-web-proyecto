// Lo que el alumno ve de un examen, fuera de la nota (25-dic-2026): cuánto suele durar, qué conviene volver a leer
// después de un intento y cuánto le faltó. No decide nada: la nota y la espera las da el servidor
// (server/academia-examen.ts).
import { minutosDe, type MedidaExamen, type RevisionObjetiva } from "./academia-base";

/**
 * Los minutos que suele llevar un examen, de 5 en 5: el tiempo base de las preguntas (las largas traen más, y casi nadie
 * lo gasta entero) y el de cada respuesta escrita.
 */
export function minutosDeExamen(medida: MedidaExamen): number {
  const breves = Math.min(medida.breves ?? 0, medida.escritas);
  const escritas = (medida.escritas - breves) * minutosDe(medida, "corta") + breves * minutosDe(medida, "breve");
  return Math.max(5, Math.ceil((medida.objetivas * medida.segundos) / 60 / 5 + escritas / 5) * 5);
}

/** Una lección (o, en el integral, una materia) con las preguntas que se le hicieron y cuántas falló. */
export type ParaRepasar = { id: string; n: number; titulo: string; materiaId: string; materia: string; fallos: number; de: number };

/**
 * Lo que conviene volver a leer: donde falló, de lo que más falló a lo que menos (y, a igual número de fallos, donde
 * acertó menos). `por` materia, en el examen integral, que pregunta de todas las del nivel.
 */
export function paraRepasar(revision: Pick<RevisionObjetiva, "bien" | "leccion">[], por: "leccion" | "materia" = "leccion"): ParaRepasar[] {
  const grupos = new Map<string, ParaRepasar>();
  for (const { bien, leccion: l } of revision) {
    if (!l) continue;
    const id = por === "materia" ? l.materiaId : l.id;
    const g = grupos.get(id) ?? { id, n: l.n, titulo: por === "materia" ? l.materia : l.titulo, materiaId: l.materiaId, materia: l.materia, fallos: 0, de: 0 };
    g.de += 1;
    if (!bien) g.fallos += 1;
    grupos.set(id, g);
  }
  return [...grupos.values()].filter((g) => g.fallos > 0).sort((a, b) => b.fallos - a.fallos || a.de - b.de || a.n - b.n);
}
