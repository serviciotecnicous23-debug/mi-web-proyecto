// Las metas del día (12-dic-2026, docs/academia-practicas-comparativa.md, fase A): tres metas cortas para hoy, como las
// misiones diarias de Duolingo. Las elige y las cuenta el servidor (server/academia-metas.ts) con lo que el alumno
// practicó hoy, en el día de Texas. Cada una da puntos de fuego, y las tres juntas dan un bono. Nada corre de fondo:
// se cuentan cuando el alumno las mira o al terminar una práctica.
// («Misión» ya es la práctica final de cada materia: por eso estas se llaman metas.)

export type MetaId =
  | "terminar-1"
  | "terminar-2"
  | "minutos-10"
  | "seguidas-5"
  | "seguidas-8"
  | "nota-80"
  | "nota-90"
  | "aciertos-15"
  | "aciertos-25"
  | "lecciones-2"
  | "dia";

/** Cuánto practicó los 7 días antes de hoy: con eso las metas salen a su medida. */
export type Ritmo = "nuevo" | "constante" | "fuerte";

export type MetaDef = {
  id: MetaId;
  /** a: constancia, b: precisión, c: variedad. Sale una de cada grupo. */
  grupo: "a" | "b" | "c";
  /** Cuánto pide (en minutos para «minutos-10» y en nota para «nota-80» y «nota-90»). */
  objetivo: number;
  /** Los puntos de fuego que da al cumplirla. */
  premio: number;
  /** Para qué ritmos sale. */
  ritmos: readonly Ritmo[];
  texto: string;
};

export const METAS: readonly MetaDef[] = [
  { id: "terminar-1", grupo: "a", objetivo: 1, premio: 15, ritmos: ["nuevo", "constante"], texto: "Termina una práctica" },
  { id: "minutos-10", grupo: "a", objetivo: 10, premio: 15, ritmos: ["nuevo", "constante", "fuerte"], texto: "Practica 10 minutos" },
  { id: "terminar-2", grupo: "a", objetivo: 2, premio: 20, ritmos: ["constante", "fuerte"], texto: "Termina dos prácticas" },
  { id: "seguidas-5", grupo: "b", objetivo: 5, premio: 15, ritmos: ["nuevo", "constante"], texto: "Acierta 5 seguidas" },
  { id: "nota-80", grupo: "b", objetivo: 80, premio: 15, ritmos: ["nuevo", "constante", "fuerte"], texto: "Saca 80 o más en una práctica" },
  { id: "seguidas-8", grupo: "b", objetivo: 8, premio: 20, ritmos: ["constante", "fuerte"], texto: "Acierta 8 seguidas" },
  { id: "nota-90", grupo: "b", objetivo: 90, premio: 20, ritmos: ["fuerte"], texto: "Saca 90 o más en una práctica" },
  { id: "aciertos-15", grupo: "c", objetivo: 15, premio: 15, ritmos: ["nuevo", "constante"], texto: "Acierta 15 respuestas" },
  { id: "lecciones-2", grupo: "c", objetivo: 2, premio: 15, ritmos: ["constante", "fuerte"], texto: "Practica dos lecciones distintas" },
  { id: "aciertos-25", grupo: "c", objetivo: 25, premio: 20, ritmos: ["fuerte"], texto: "Acierta 25 respuestas" },
  { id: "dia", grupo: "c", objetivo: 1, premio: 15, ritmos: ["nuevo", "constante", "fuerte"], texto: "Haz la práctica del día" },
];

export const META_POR_ID: ReadonlyMap<MetaId, MetaDef> = new Map(METAS.map((m) => [m.id, m]));

/** El bono por cumplir las tres metas del día. */
export const PREMIO_BONO = 30;

export const ritmoDe = (practicasDeLaSemana: number): Ritmo => (practicasDeLaSemana >= 10 ? "fuerte" : practicasDeLaSemana >= 3 ? "constante" : "nuevo");

/** Un número fijo para un texto: las metas de un alumno salen iguales todo el día. */
function semilla(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Las tres metas de hoy, una de cada grupo y a la medida de su ritmo. La práctica del día sale solo si tiene
 * repasos que hacer.
 */
export function elegirMetas(userId: number, dia: string, ritmo: Ritmo, conRepasos: boolean): MetaDef[] {
  return (["a", "b", "c"] as const).map((g) => {
    const lista = METAS.filter((m) => m.grupo === g && m.ritmos.includes(ritmo) && (m.id !== "dia" || conRepasos));
    return lista[semilla(`${userId}:${dia}:${g}`) % lista.length];
  });
}

/** Lo que el alumno hizo hoy (lo cuenta el servidor; las pruebas de la Administración no cuentan). */
export type HechosDelDia = {
  /** Las prácticas que terminó. */
  terminadas: number;
  /** El tiempo de esas prácticas (cada una cuenta hasta 30 minutos, como en los logros). */
  segundos: number;
  /** La racha más larga de aciertos seguidos (`mejorSeguidas`). */
  seguidas: number;
  /** La mejor nota de una práctica que se califica (la guiada no). */
  mejorNota: number;
  /** Las respuestas acertadas. */
  aciertos: number;
  /** Las lecciones distintas que practicó. */
  lecciones: number;
  /** Las prácticas del día que terminó. */
  delDia: number;
};

export function progresoDe(id: MetaId, h: HechosDelDia): number {
  switch (id) {
    case "terminar-1":
    case "terminar-2":
      return h.terminadas;
    case "minutos-10":
      return Math.floor(h.segundos / 60);
    case "seguidas-5":
    case "seguidas-8":
      return h.seguidas;
    case "nota-80":
    case "nota-90":
      return h.mejorNota;
    case "aciertos-15":
    case "aciertos-25":
      return h.aciertos;
    case "lecciones-2":
      return h.lecciones;
    case "dia":
      return h.delDia;
  }
}

/** Si un paso salió bien, igual que la devolución del servidor (`bien` en server/academia-practicas-calificar.ts). */
export const pasoBien = (puntaje: number, pieza: string) => puntaje >= 0.999 || (pieza === "explica" && puntaje >= 0.8);

export type PasoDelDia = { intento: number; clave: string; pieza: string; puntaje: number };

/**
 * La racha más larga de aciertos seguidos, como la cuenta el reproductor: cada práctica empieza de cero, y un volteo de
 * la memoria o una letra de «Adivina la palabra» que no acierta y no es el último paso de la actividad no la corta.
 * `volteos` tiene las actividades de memoria y de adivinar, como «intento|clave». Los pasos van en el orden en que
 * se respondieron.
 */
export function mejorSeguidas(pasos: readonly PasoDelDia[], volteos: ReadonlySet<string>): number {
  let mejor = 0;
  let s = 0;
  let intento: number | null = null;
  pasos.forEach((p, i) => {
    if (p.intento !== intento) {
      intento = p.intento;
      s = 0;
    }
    if (pasoBien(p.puntaje, p.pieza)) {
      s++;
      if (s > mejor) mejor = s;
      return;
    }
    const sigue = pasos[i + 1];
    const volteo = volteos.has(`${p.intento}|${p.clave}`) && !!sigue && sigue.intento === p.intento && sigue.clave === p.clave;
    if (!volteo) s = 0;
  });
  return mejor;
}

export type MetaVista = { id: MetaId; objetivo: number; progreso: number; premio: number; hecha: boolean };

export type MetasDelDia = {
  /** El día de Texas (AAAA-MM-DD). */
  dia: string;
  metas: MetaVista[];
  bono: { premio: number; hecho: boolean };
  /** Las metas que se cumplieron con esta consulta (para festejarlas una sola vez). */
  nuevas: MetaId[];
  bonoNuevo: boolean;
  /** Los puntos de fuego que dieron las metas nuevas y el bono nuevo. */
  ganado: number;
};

/** Lo que se ve de cada meta: «3 de 5», «7 de 10 min» o, en las de nota, la mejor de hoy. */
export function cuantoLleva(m: Pick<MetaVista, "id" | "objetivo" | "progreso">): string {
  const p = Math.min(m.progreso, m.objetivo);
  if (m.id === "minutos-10") return `${p} de ${m.objetivo} min`;
  if (m.id === "nota-80" || m.id === "nota-90") return m.progreso > 0 ? `Tu mejor nota de hoy: ${m.progreso}` : "Todavía sin nota hoy";
  return `${p} de ${m.objetivo}`;
}
