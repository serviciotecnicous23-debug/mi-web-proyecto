/**
 * El cuadro de honor de la academia (pedido de Luis, 26-nov): la clasificación de los estudiantes, la comunidad (los
 * activos y los egresados) y el perfil de cada uno con su vitrina. Liviano: lo usan el servidor y las páginas.
 *
 * Cómo se ordena (`puntosDeHonor`):
 * - los puntos de honor son la suma de las notas de las materias aprobadas SIN los puntos extra (lo que logró con el
 *   curso y el examen) más la MITAD de los puntos extra del reto de dominio: practicar ayuda, pero lo logrado a la
 *   primera pesa más;
 * - a igual puntaje va primero quien tiene mejor promedio sin puntos extra (quien respondió todo bien no queda debajo
 *   de quien llegó con práctica), después quien aprobó más materias y después quien llegó antes (menos tiempo).
 */
import type { LogrosPublicos } from "./academia-logros";
import type { Aspecto } from "./academia-personaje";
import type { EstatusAlumno, InsigniaMateria, Medalla } from "./academia-base";

/** Una materia aprobada, como la usa el cuadro. */
export type MateriaHonor = { nivel: number | null; base: number; extra: number; fecha: string | null };

export type PuntosHonor = { puntos: number; promedio: number; aprobadas: number; extra: number; ultima: string | null };

/** Los puntos de honor de un estudiante (de todas sus materias aprobadas, o solo las de un nivel). */
export function puntosDeHonor(materias: MateriaHonor[], nivel: number | null = null): PuntosHonor {
  const ms = nivel == null ? materias : materias.filter((m) => m.nivel === nivel);
  if (!ms.length) return { puntos: 0, promedio: 0, aprobadas: 0, extra: 0, ultima: null };
  const base = ms.reduce((a, m) => a + m.base, 0);
  const extra = ms.reduce((a, m) => a + m.extra, 0);
  const ultima = ms.map((m) => m.fecha).filter(Boolean).sort().pop() ?? null;
  return { puntos: Math.round(base + extra / 2), promedio: Math.round(base / ms.length), aprobadas: ms.length, extra, ultima };
}

/** El orden del cuadro: puntos, promedio sin extra, más materias, antes (y el nombre, para que nunca empaten). */
export function compararHonor(a: PuntosHonor & { nombre: string }, b: PuntosHonor & { nombre: string }): number {
  return (
    b.puntos - a.puntos ||
    b.promedio - a.promedio ||
    b.aprobadas - a.aprobadas ||
    (a.ultima ?? "9").localeCompare(b.ultima ?? "9") ||
    a.nombre.localeCompare(b.nombre, "es")
  );
}

/** Un nombre corto para el cuadro: el primer nombre y el primer apellido («Ruth Mejía»). */
export function nombreDeCuadro(nombres: string, apellidos: string): string {
  const palabra = (s: string) => (s || "").trim().split(/\s+/)[0] ?? "";
  const propio = (w: string) => (w ? w.charAt(0).toLocaleUpperCase("es") + w.slice(1).toLocaleLowerCase("es") : "");
  return [propio(palabra(nombres)), propio(palabra(apellidos))].filter(Boolean).join(" ") || "Estudiante";
}

/** A quién tiene justo delante y cuántos puntos le lleva (0: van empatados). */
export type AlQueSigue = { userId: number; nombre: string; faltan: number };

/**
 * (25-dic) Cuánto se movió en la clasificación desde hace una semana: positivo si subió, negativo si bajó, «nuevo» si
 * todavía no estaba y null si sigue en el mismo puesto.
 */
export type CambioPuesto = number | "nuevo" | null;
export const cambioDePuesto = (antes: number | null, ahora: number): CambioPuesto => (antes == null ? "nuevo" : antes === ahora ? null : antes - ahora);

/**
 * Lo que se ve al abrir una clasificación larga: los primeros y, si quien mira va más abajo, su lugar con el de antes y
 * el de después. Con «Ver todos» sale entera. No esconde filas sueltas: si solo quedaran una o dos, salen todas.
 */
export function filasALaVista<T extends { propio: boolean }>(filas: T[], primeras = 10): { cabeza: T[]; cerca: T[]; ocultas: number } {
  if (filas.length <= primeras + 2) return { cabeza: filas, cerca: [], ocultas: 0 };
  const yo = filas.findIndex((f) => f.propio);
  const desde = Math.max(primeras, yo - 1);
  const cerca = yo >= primeras ? filas.slice(desde, yo + 2) : [];
  const cabeza = filas.slice(0, primeras);
  return { cabeza, cerca, ocultas: filas.length - cabeza.length - cerca.length };
}

/** Una fila de la clasificación. */
export type FilaHonor = PuntosHonor & {
  puesto: number;
  /** (25-dic) Cuánto subió o bajó en la última semana. */
  cambio?: CambioPuesto;
  userId: number;
  nombre: string;
  nivel: number;
  pais: string;
  iglesia: string;
  insignias: number;
  medallas: number;
  propio: boolean;
  /** (9-dic) Su personaje 3D: su foto en el cuadro (null si todavía no lo creó). */
  aspecto?: Aspecto | null;
};

export type CuadroHonor = {
  nivel: number | null;
  total: number;
  filas: FilaHonor[];
  /** El estudiante que mira: su puesto (general y en su nivel) y si se muestra en el cuadro. */
  yo: { alumno: boolean; visible: boolean; puesto: number | null; puestoNivel: number | null; nivel: number | null; puntos: number; sigue?: AlQueSigue | null; cambio?: CambioPuesto } | null;
};

/**
 * (16-dic, pedido de Luis: «no aparecen en el cuadro de honor de las prácticas ni su puntaje») La clasificación de las
 * prácticas: todos los estudiantes que se muestran, también quien todavía no aprobó ninguna materia (en la general
 * aparece al aprobar la primera), por la suma de sus mejores notas en todas sus prácticas y, a igual suma, por sus
 * estrellas. Con la misma suma, el mismo puesto.
 */
export type FilaPracticas = {
  puesto: number;
  userId: number;
  nombre: string;
  nivel: number;
  pais: string;
  iglesia: string;
  /** La suma de sus mejores notas en cada práctica, más los puntos del tutor. */
  puntos: number;
  /** (17-dic) De esos puntos, los que ganó repasando sus errores con el tutor. */
  tutor?: number;
  estrellas: number;
  /** Cuántas prácticas hizo (las de cada lección y las finales). */
  practicas: number;
  propio: boolean;
  aspecto?: Aspecto | null;
};

export type CuadroPracticas = {
  total: number;
  filas: FilaPracticas[];
  /** El estudiante que mira (null si es la Administración sin inscripción). */
  yo: { puesto: number | null; puntos: number; tutor?: number; estrellas: number; practicas: number; visible: boolean; sigue?: AlQueSigue | null } | null;
};

/** Un estudiante de la comunidad (activos y egresados). */
export type EstudianteCuadro = {
  userId: number;
  nombre: string;
  estatus: EstatusAlumno;
  estatusTexto: string;
  nivel: number;
  pais: string;
  iglesia: string;
  insignias: number;
  medallas: number;
  puesto: number | null;
  /** (9-dic) Su personaje 3D: su foto en la comunidad (null si todavía no lo creó). */
  aspecto?: Aspecto | null;
};

/** (25-dic) Una materia que alguien aprobó hace poco, para celebrarla en la comunidad. */
export type AprobadaReciente = { userId: number; nombre: string; aspecto?: Aspecto | null; materia: string; medalla: Medalla | null; fecha: string; propio: boolean };

export type ComunidadAcademia = {
  estado: "activos" | "egresados";
  estudiantes: EstudianteCuadro[];
  /** Cuántos hay de cada uno, sin contar la búsqueda. */
  totales?: { activos: number; egresados: number };
  recientes?: AprobadaReciente[];
};

/** El perfil de un estudiante en el cuadro: su vitrina, sus medallas y su puesto. */
export type PerfilHonor = PuntosHonor & {
  userId: number;
  nombre: string;
  estatus: EstatusAlumno;
  estatusTexto: string;
  nivel: number;
  pais: string;
  iglesia: string;
  desde: string;
  niveles: { nivel: number; honores: boolean }[];
  insignias: InsigniaMateria[];
  medallas: { clave: string; nombre: string; detalle: string; fecha: string }[];
  /** (8-dic) Su personaje de estudio, su vitrina de logros y cuántos tiene (null si todavía no tiene). */
  logros?: LogrosPublicos | null;
  puesto: number | null;
  puestoNivel: number | null;
  propio: boolean;
};
