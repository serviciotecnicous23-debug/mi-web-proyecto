/**
 * La tabla de los alumnos en el panel de la academia (pedido de Luis, 24-dic-2026: «ver a todos los alumnos inscritos
 * como en una tabla de clasificación por puntaje y por su avance, desde el nivel uno hasta los que toquen»). Liviano: lo
 * usan el servidor (server/academia-tabla.ts) y el panel (components/academia/direccion/tabla-alumnos.tsx).
 *
 * - El puntaje suma hasta 100 por materia: la nota de las que aprobó y, en las que cursa, lo que ya ganó de la nota (cada
 *   parte con su peso; es la nota guardada en academia_materias, que se recalcula con cada lección, práctica y examen).
 *   Así solo cuenta lo que cuenta en la nota, y quien estudia sube aunque todavía no haya aprobado nada.
 * - El avance es el nivel y cuánto lleva de él. Cada lección es un paso, el examen final de cada materia es otro y el
 *   cierre del nivel es el último: una materia aprobada cuenta entera (también por suficiencia o convalidada).
 *
 * No es el cuadro de honor (shared/academia-honor.ts), que ven los alumnos y solo cuenta materias aprobadas: esta tabla es
 * para acompañar a cada uno, y salen todos.
 */
import type { AlumnoFila } from "./academia-direccion";

/** La materia que cursa ahora (la última en que se inscribió) y por dónde va. */
export type MateriaAhora = { id: string; titulo: string; lecciones: number; de: number };

/** Lo que la tabla sabe de cada alumno, además de su fila. */
export type DatosTabla = {
  /** Hasta 100 por materia: la nota de las aprobadas y lo ganado hasta hoy en las que cursa. */
  puntaje: number;
  /** De ese puntaje, lo que viene de materias aprobadas. */
  deAprobadas: number;
  /** El promedio de sus materias aprobadas (null si todavía no aprobó ninguna). */
  promedio: number | null;
  nivel: number;
  nivelNombre: string;
  /** Cuánto lleva de su nivel (0 a 100). Solo llega a 100 cuando el nivel está cerrado. */
  nivelPct: number;
  /** Los niveles que ya completó. */
  completos: number;
  /** Materias de especialidades en las que se inscribió. */
  especialidades: number;
  ahora: MateriaAhora | null;
  /** Materias con todas las lecciones hechas que solo esperan el examen final. */
  listas: number;
  /** Las lecciones que le cuestan en las materias que cursa (las reglas: senalesDe, en shared/academia-vistazo.ts). */
  dificultades: number;
  /** Los minutos de estudio de las últimas 8 semanas, de la más antigua a esta. */
  semanas: number[];
  minutosTotal: number;
  metaSemanal: number;
  /** Lo que tarda en una lección, en promedio, y lo que se espera de esas mismas lecciones (segundos; null: sin medir). */
  porLeccion: { segundos: number; esperado: number; medidas: number } | null;
  /** Su foto (la del perfil de la web; con permiso de ver el contacto, la del carné). */
  foto: string | null;
};

/** Un alumno en la tabla: su fila con sus datos. */
export type AlumnoTabla = AlumnoFila & { tabla: DatosTabla };

// ---------------------------------------------------------------- el avance

export type MateriaDeNivel = { de: number; hechas: number; aprobada: boolean };

/** Cuánto lleva de un nivel, de 0 a 100: cada lección, cada examen final y el cierre del nivel son un paso. */
export function pctDeNivel(materias: MateriaDeNivel[], cerrado: boolean): number {
  if (cerrado) return 100;
  if (!materias.length) return 0;
  const total = materias.reduce((s, m) => s + m.de + 1, 0) + 1;
  const hechos = materias.reduce((s, m) => s + (m.aprobada ? m.de + 1 : Math.min(m.de, Math.max(0, m.hechas))), 0);
  if (!hechos) return 0;
  // con algo hecho nunca se ve en 0; y mientras el nivel no cierre, nunca se ve en 100
  return Math.min(99, Math.max(1, Math.round((100 * hechos) / total)));
}

/** El avance en un solo número, para ordenar: 100 por cada nivel de antes, más lo que lleva del suyo. */
export const avanceTotal = (t: Pick<DatosTabla, "nivel" | "nivelPct">) => (Math.max(1, t.nivel) - 1) * 100 + t.nivelPct;

// ---------------------------------------------------------------- la clasificación

export type Clasificacion = "puntaje" | "avance";

const retirado = (a: AlumnoFila) => a.estatus.clave === "retirado";
/** Si ya empezó: quien no hizo nada, o se retiró, sale en la tabla pero sin puesto. */
export const enCarrera = (a: AlumnoTabla) => !retirado(a) && (a.tabla.puntaje > 0 || a.lecciones > 0 || a.aprobadas > 0);

/** Quién va antes. Da 0 solo si van iguales en todo (entonces comparten el puesto). */
export function compararAlumnos(por: Clasificacion): (a: AlumnoTabla, b: AlumnoTabla) => number {
  const puntaje = (a: AlumnoTabla, b: AlumnoTabla) => b.tabla.puntaje - a.tabla.puntaje || (b.tabla.promedio ?? 0) - (a.tabla.promedio ?? 0);
  const avance = (a: AlumnoTabla, b: AlumnoTabla) => avanceTotal(b.tabla) - avanceTotal(a.tabla) || b.lecciones - a.lecciones;
  return por === "puntaje" ? (a, b) => puntaje(a, b) || avance(a, b) : (a, b) => avance(a, b) || puntaje(a, b);
}

/** El puesto de cada alumno entre los de la lista (sin puesto: quien no empezó o se retiró). A iguales, el mismo puesto. */
export function puestosDe(alumnos: AlumnoTabla[], por: Clasificacion): Map<number, number> {
  const comparar = compararAlumnos(por);
  const orden = alumnos.filter(enCarrera).sort(comparar);
  const out = new Map<number, number>();
  let puesto = 0;
  orden.forEach((a, i) => {
    if (i === 0 || comparar(orden[i - 1], a) !== 0) puesto = i + 1;
    out.set(a.userId, puesto);
  });
  return out;
}

/** La lista ordenada por la clasificación: primero los que van en carrera, después quienes no empezaron y los retirados. */
export function enOrden(alumnos: AlumnoTabla[], por: Clasificacion): AlumnoTabla[] {
  const comparar = compararAlumnos(por);
  const grupo = (a: AlumnoTabla) => (enCarrera(a) ? 0 : retirado(a) ? 2 : 1);
  return [...alumnos].sort((a, b) => grupo(a) - grupo(b) || comparar(a, b) || a.nombre.localeCompare(b.nombre, "es"));
}

// ---------------------------------------------------------------- cómo va cada uno

const DIA = 86_400_000;
export const diasDesde = (iso: string, ahora = Date.now()) => Math.max(0, Math.floor((ahora - Date.parse(iso)) / DIA));

export type ClaveSituacion = "atender" | "mirar" | "sin-empezar" | "pausa" | "al-dia" | "graduado" | "retirado";
export const NOMBRE_SITUACION: Record<ClaveSituacion, string> = {
  atender: "Atender pronto",
  mirar: "Para mirar",
  "sin-empezar": "Sin empezar",
  pausa: "En pausa",
  "al-dia": "Al día",
  graduado: "Graduado",
  retirado: "Retirado",
};

/** Con esta cantidad de lecciones que le cuestan, el alumno pasa a «Para mirar» (una sola es normal). */
export const DIFICULTADES_MIRAR = 2;

/** Cómo va, en una palabra: sale de su estatus, de sus alertas (server/academia-alertas.ts) y de lo que le cuesta. */
export function situacionDe(a: AlumnoTabla): ClaveSituacion {
  if (retirado(a)) return "retirado";
  if (a.lecciones === 0 && a.aprobadas === 0) return "sin-empezar";
  if (a.alertas?.alta) return "atender";
  if (a.estatus.clave === "graduado") return "graduado";
  if (a.estatus.clave === "pausa") return "pausa";
  return a.alertas?.media || a.tabla.dificultades >= DIFICULTADES_MIRAR ? "mirar" : "al-dia";
}

/** El porqué de su situación, en pocas palabras (null: va bien, o no hay nada que decir). */
export function motivoDe(a: AlumnoTabla): string | null {
  const s = situacionDe(a);
  if (s === "sin-empezar") {
    const d = diasDesde(a.desde);
    return d === 0 ? "Se inscribió hoy" : `Se inscribió hace ${d} ${d === 1 ? "día" : "días"}`;
  }
  if (s !== "atender" && s !== "mirar") return null;
  return a.alertas?.titulos[0] ?? `Le cuestan ${a.tabla.dificultades} lecciones`;
}

/** Los grupos que se eligen con un toque, encima de la tabla. */
export type AtajoAlumnos = "ayuda" | "sin-empezar" | "sin-estudiar" | "dificultad" | "falta-poco" | "al-dia";
export const SIN_ESTUDIAR_DIAS = 7;
export const ATAJOS: { id: AtajoAlumnos; texto: string; cumple: (a: AlumnoTabla, ahora?: number) => boolean }[] = [
  { id: "ayuda", texto: "Necesitan ayuda", cumple: (a) => !!a.alertas && !retirado(a) },
  { id: "sin-empezar", texto: "Sin empezar", cumple: (a) => situacionDe(a) === "sin-empezar" },
  {
    id: "sin-estudiar",
    texto: `${SIN_ESTUDIAR_DIAS} días sin estudiar`,
    cumple: (a, ahora) => !retirado(a) && a.lecciones > 0 && a.enCurso.length > 0 && diasDesde(a.ultima, ahora) >= SIN_ESTUDIAR_DIAS,
  },
  { id: "dificultad", texto: "Con dificultad", cumple: (a) => !retirado(a) && a.tabla.dificultades > 0 },
  { id: "falta-poco", texto: "Les falta poco", cumple: (a) => !retirado(a) && (a.tabla.listas > 0 || (a.tabla.nivelPct >= 80 && a.tabla.nivelPct < 100)) },
  { id: "al-dia", texto: "Al día", cumple: (a) => situacionDe(a) === "al-dia" },
];

// ---------------------------------------------------------------- los tiempos en palabras

/** Minutos en palabras cortas: «45 min», «2 h», «1 h 20 min». */
export function enHoras(minutos: number): string {
  const m = Math.max(0, Math.round(minutos));
  if (m < 60) return `${m} min`;
  const resto = m % 60;
  return `${Math.floor(m / 60)} h${resto ? ` ${resto} min` : ""}`;
}
