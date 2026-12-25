/**
 * Lo que el alumno ve de su propio avance en «Mis notas» (25-dic-2026, pedido de Luis: que el alumno también tenga sus
 * datos a la vista, como la Administración los tiene de él). Sale del mismo cálculo que el vistazo del panel
 * (server/academia-vistazo.ts), así los dos dicen lo mismo; aquí va en datos, sin frases hechas, para que la página se lo
 * diga en su idioma. No cambia ninguna nota ni lleva las señales que solo sirven a quien lo acompaña.
 */
import type { DiaEstudio, SemanaEstudio } from "./academia-perfil";
import { UMBRAL_VISTAZO, type DatoHecho, type LeccionVista, type TipoHecho, type VistazoAlumno } from "./academia-vistazo";

/** Por qué le conviene volver a una lección: su práctica, los errores que no reparó o el repaso. */
export type MotivoReforzar = { tipo: "practica"; mejor: number; intentos: number } | { tipo: "errores"; n: number } | { tipo: "repaso"; bien: number; total: number };
export type Reforzar = { leccionId: string; n: number; titulo: string; materiaId: string; materia: string; motivos: MotivoReforzar[] };

/** Sus prácticas en una materia: la mejor nota de cada lección (null: sin hacer) y la de la final. */
export type PracticasMias = { lecciones: { n: number; id: string; titulo: string; mejor: number | null }[]; final: number | null };

export type HechoMio = DatoHecho & { tipo: TipoHecho; fecha: string; nota: number | null; bien: boolean | null };

export type MiAvance = {
  estudio: { semanas: SemanaEstudio[]; dias: DiaEstudio[]; meta: number; racha: number; diasActivos30: number; minutos30: number; minutosTotal: number };
  /** Lo que tarda en una lección, en promedio, y lo que se espera de esas mismas lecciones (segundos). */
  porLeccion: { segundos: number; esperado: number } | null;
  /** Las prácticas de cada materia en la que está (por su id), si la materia tiene. */
  practicas: Record<string, PracticasMias>;
  reforzar: Reforzar[];
  ultimas: HechoMio[];
};

export const REFORZAR_TOPE = 3;

/** Las razones de una lección que le cuesta, sin las que solo hablan del tiempo. */
export function motivosReforzar(l: Pick<LeccionVista, "practica" | "errores" | "repaso">): MotivoReforzar[] {
  const u = UMBRAL_VISTAZO;
  const out: MotivoReforzar[] = [];
  if (l.practica && l.practica.mejor < u.mejorBaja) out.push({ tipo: "practica", mejor: l.practica.mejor, intentos: l.practica.intentos });
  if (l.errores > 0) out.push({ tipo: "errores", n: l.errores });
  if (l.repaso && l.repaso.total >= u.repasoMinimo && (100 * l.repaso.bien) / l.repaso.total < u.repasoBajo) out.push({ tipo: "repaso", ...l.repaso });
  return out;
}

export function miAvanceDe(v: Pick<VistazoAlumno, "estudio" | "materias" | "dificultades" | "ultimas"> & { fila: { tabla: Pick<VistazoAlumno["fila"]["tabla"], "porLeccion"> } }): MiAvance {
  const e = v.estudio;
  const t = v.fila.tabla.porLeccion;
  const lecciones = new Map(v.materias.flatMap((m) => m.lecciones.map((l) => [l.id, l] as const)));
  return {
    estudio: { semanas: e.semanas, dias: e.dias, meta: e.metaSemanal, racha: e.racha, diasActivos30: e.diasActivos30, minutos30: e.minutos30, minutosTotal: e.minutosTotal },
    porLeccion: t && t.medidas >= 2 ? { segundos: t.segundos, esperado: t.esperado } : null,
    practicas: Object.fromEntries(
      v.materias
        .filter((m) => m.conPracticas)
        .map((m) => [m.id, { lecciones: m.lecciones.map((l) => ({ n: l.n, id: l.id, titulo: l.titulo, mejor: l.practica?.mejor ?? null })), final: m.practicaFinal?.mejor ?? null }]),
    ),
    reforzar: v.dificultades
      .flatMap((d) => {
        const l = lecciones.get(d.leccionId);
        const motivos = l ? motivosReforzar(l) : [];
        return motivos.length ? [{ leccionId: d.leccionId, n: d.n, titulo: d.titulo, materiaId: d.materiaId, materia: d.materia, motivos }] : [];
      })
      .slice(0, REFORZAR_TOPE),
    ultimas: v.ultimas.map((u) => ({ ...u.dato, tipo: u.tipo, fecha: u.fecha, nota: u.nota, bien: u.bien })),
  };
}
