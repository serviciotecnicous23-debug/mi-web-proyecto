// Las partes de la nota de una materia como las ve el alumno (rediseño del 13-dic-2026, Luis: «que se vean las cosas
// claras como sus materias… las notas»). El servidor da cada parte ya calculada (server/academia-comun.ts,
// componentesDe), con 0 en lo que todavía no se hizo; aquí se separa lo hecho de lo que falta, para no mostrar un 0
// donde solo hay algo pendiente. La nota final la sigue calculando el servidor (notaMateria).
import { APRUEBA, NOMBRE_COMPONENTE, medallaDe, notaMateria, type MateriaDetalle, type Medalla, type Pesos } from "./academia-base";

/** El nombre corto de cada parte, para las etiquetas pequeñas. */
export const NOMBRE_CORTO: Record<keyof Pesos, string> = {
  final: "Examen final",
  practicas: "Prácticas",
  repasos: "Repasos",
  versiculo: "Versículo",
  mini: "Mini pruebas",
  escritos: "Escritos",
};

export type ParteNota = {
  parte: keyof Pesos;
  nombre: string;
  corto: string;
  /** Lo que vale en la nota final (por ciento). */
  peso: number;
  /** Su nota (0 a 100), o null si todavía no se hizo. */
  nota: number | null;
  /** Ya tiene nota, pero puede subir todavía (los repasos y las mini pruebas que siguen, el examen que se repite). */
  enAvance: boolean;
  /** La ajustó la Administración. */
  ajustada: boolean;
};

export type ResumenNota = {
  partes: ParteNota[];
  /** Los puntos ya ganados, de 100: lo que cada parte hecha suma a la nota final. */
  puntos: number;
  /** La nota final, cuando la materia está aprobada. */
  final: number | null;
  /** Las partes que faltan (sin nota todavía), de la que más vale a la que menos. */
  falta: ParteNota[];
  /**
   * Si las partes explican la nota final. Una materia aprobada por suficiencia o convalidada, o con su nota puesta por
   * la Administración, no sale de sus partes: entonces no se muestran (dirían 0 donde no hubo nada que dar).
   */
  explicada: boolean;
};

export type DatosNota = Pick<MateriaDetalle, "pesos" | "componentes" | "estado" | "nota" | "examen" | "versiculo" | "minis" | "breve" | "ajustes" | "via" | "extra"> & {
  materia: { lecciones: { completada?: boolean }[] };
};

/** Si una parte ya se hizo (y si todavía puede subir), según lo que trae la materia. */
function hecho(d: DatosNota, k: keyof Pesos): { si: boolean; enAvance: boolean } {
  const lecciones = d.materia.lecciones;
  switch (k) {
    case "final":
      return { si: !!d.examen && d.examen.intentos > 0, enAvance: !!d.examen && !d.examen.aprobado };
    case "versiculo":
      return { si: !!d.versiculo && (d.versiculo.aprendido || d.versiculo.puntaje != null), enAvance: false };
    case "repasos": {
      const hechas = lecciones.filter((l) => l.completada).length;
      return { si: hechas > 0, enAvance: hechas < lecciones.length };
    }
    case "practicas":
      // (la mejor de cada práctica, con 0 en la que no se hizo: cuenta desde la primera, y siempre se puede mejorar)
      return { si: (d.componentes.practicas ?? 0) > 0, enAvance: true };
    case "mini":
      return { si: d.minis.some((m) => m.intentos > 0), enAvance: d.minis.some((m) => m.mejor == null && !m.cerrado) };
    case "escritos":
      return { si: !!d.breve && d.breve.entregas > 0, enAvance: false };
  }
}

export function resumenNota(d: DatosNota): ResumenNota {
  const aprobada = d.estado === "aprobada";
  const partes: ParteNota[] = [];
  for (const k of Object.keys(d.pesos) as (keyof Pesos)[]) {
    const peso = d.pesos[k];
    if (!peso) continue;
    const ajustada = !!d.ajustes?.some((a) => a.componente === k);
    const valor = d.componentes[k];
    const h = hecho(d, k);
    // (aprobada: lo que quedó guardado; si no, solo lo que ya se hizo o lo que ajustó la Administración)
    const cuenta = valor != null && (aprobada || ajustada || h.si);
    partes.push({
      parte: k,
      nombre: NOMBRE_COMPONENTE[k],
      corto: NOMBRE_CORTO[k],
      peso,
      nota: cuenta ? Math.max(0, Math.min(100, Math.round(valor))) : null,
      enAvance: cuenta && !aprobada && !ajustada && h.enAvance,
      ajustada,
    });
  }
  const puntos = Math.round(partes.reduce((s, p) => s + (p.nota == null ? 0 : (p.peso * p.nota) / 100), 0));
  const falta = partes.filter((p) => p.nota == null).sort((a, b) => b.peso - a.peso);
  // (aprobada: la nota final es la de sus partes más los puntos extra del reto de dominio, con un punto de redondeo)
  const explicada =
    !aprobada || (d.via !== "suficiencia" && d.via !== "convalidada" && d.nota != null && Math.abs(notaMateria(d.pesos, d.componentes) + (d.extra ?? 0) - d.nota) <= 1);
  return { partes, puntos, final: aprobada ? d.nota : null, falta, explicada };
}

/** El orden en que se hacen las partes (el examen final, al último): así la barra de la nota se llena de corrido. */
export const ORDEN_PARTES: (keyof Pesos)[] = ["practicas", "repasos", "versiculo", "mini", "escritos", "final"];

/** Lo que hay que sacar en el examen final para aprobar y para cada medalla (null: esa ya no se alcanza). */
export type MetasExamen = { aprobar: number; plata: number | null; oro: number | null };

/**
 * «¿Cuánto necesito en el examen final?» (25-dic-2026). Solo cuando el examen es lo único que falta: antes, la respuesta
 * depende de partes que todavía se mueven. Son las cuentas del servidor (`notaMateria`): la materia se aprueba con 70 de
 * nota y 70 en el examen. Los puntos extra del reto no entran: nunca deciden si aprueba. Null si no toca decirlo.
 */
export function metasExamen(d: DatosNota): MetasExamen | null {
  if (d.estado === "aprobada" || !d.pesos.final) return null;
  const partes = resumenNota(d).partes.filter((p) => p.parte !== "final");
  if (partes.some((p) => p.nota == null || (p.enAvance && p.parte !== "practicas"))) return null;
  if (d.materia.lecciones.some((l) => !l.completada)) return null;
  const nota = (final: number) => notaMateria(d.pesos, { ...d.componentes, final });
  const minima = (llega: (n: number) => boolean): number | null => {
    for (let x = APRUEBA; x <= 100; x++) if (llega(nota(x))) return x;
    return null;
  };
  const conMedalla = (m: Medalla) => minima((n) => medallaDe(n) === m || (m === "plata" && medallaDe(n) === "oro"));
  const aprobar = minima((n) => n >= APRUEBA);
  return aprobar == null ? null : { aprobar, plata: conMedalla("plata"), oro: conMedalla("oro") };
}
