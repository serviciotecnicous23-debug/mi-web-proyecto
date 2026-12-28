/**
 * La revisión de la práctica final (27-dic-2026): la que no llega a 100 pasa sola a la Administración, que le deja esa
 * nota o se la sube, sin que al alumno le llegue ningún aviso. El corrector
 * automático a veces no reconoce una respuesta buena o es muy exigente: aquí la mira una persona.
 *
 * La HOJA de una práctica final es lo que la Administración necesita para decidir: por cada actividad, qué se le preguntó,
 * qué respondió, qué se esperaba y cuánto valió, en PARTES (cada hueco, pareja, frase o paso) con su peso. Las partes
 * suman justo lo que sacó. «Darla por buena» lleva una parte a su valor entero. La nota nunca baja de la que sacó.
 */
import { notaIntento } from "./practicas";

/** Una parte de una actividad: lo más pequeño que se puede dar por bueno. */
export type ParteFinal = {
  /** Su lugar en la actividad, desde 0. */
  k: number;
  pregunta: string;
  /** Lo que eligió o escribió (null: la dejó sin responder). */
  respondio: string | null;
  /** Lo que se esperaba («» si no se puede decir en una frase). */
  esperado: string;
  /** De 0 a 1: lo que le dio el corrector. */
  valor: number;
  /** De 0 a 1: cuánto vale dentro de la actividad (las partes suman 1). */
  peso: number;
  /** Por qué era así, con las palabras de la práctica. */
  porque?: string;
  /** Entre qué elegía (cuando ayuda a juzgar). */
  opciones?: string[];
  /** Lo escrito con sus palabras: las ideas que buscaba el corrector y si las encontró, y lo que le avisó. */
  ideas?: { texto: string; ok: boolean; medio?: boolean }[];
  avisos?: string[];
};

export type ActividadFinal = {
  /** Su lugar en la práctica, desde 0. */
  n: number;
  leccion: { id: string; n: number | null; titulo: string };
  /** «Completa la idea», «Caso de estudio»… */
  forma: string;
  /** Lo que tenía delante para responder: la frase, el caso, el pasaje. */
  contexto: string[];
  partes: ParteFinal[];
  /** De 0 a 1: lo que sacó en la actividad. */
  valor: number;
  /** La explicación de toda la actividad, como la leyó el alumno. */
  explica: string;
  /** La frase de la lección que sostiene la respuesta, y su cita. */
  apoyo: string;
  ref: string | null;
  /** «sin-terminar»: la dejó a medias (vale 0). «cambio»: se publicó con otro texto o se retiró, y no se puede mostrar entera. */
  aviso: "sin-terminar" | "cambio" | null;
};

/** La clave de una parte dada por buena: «actividad:parte». */
export const claveParte = (n: number, k: number) => `${n}:${k}`;

const entre01 = (x: number) => Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));

/** Lo que vale una actividad con las partes que la Administración dio por buenas. */
export function valorDeActividad(a: Pick<ActividadFinal, "n" | "partes" | "valor">, buenas: ReadonlySet<string>): number {
  if (!a.partes.some((p) => buenas.has(claveParte(a.n, p.k)))) return entre01(a.valor);
  if (a.partes.every((p) => p.valor >= 0.999 || buenas.has(claveParte(a.n, p.k)))) return 1;
  return entre01(a.valor + a.partes.reduce((s, p) => s + (buenas.has(claveParte(a.n, p.k)) ? p.peso * (1 - entre01(p.valor)) : 0), 0));
}

/**
 * La nota de la práctica con las partes dadas por buenas. Parte de la que sacó y le suma lo que cambia, así nunca baja y,
 * sin nada dado por bueno, es la misma.
 */
export function notaConAjustes(nota: number, actividades: Pick<ActividadFinal, "n" | "partes" | "valor">[], buenas: ReadonlySet<string>): number {
  const antes = notaIntento(actividades.map((a) => entre01(a.valor)));
  const ahora = notaIntento(actividades.map((a) => valorDeActividad(a, buenas)));
  return Math.max(nota, Math.min(100, nota + (ahora - antes)));
}

/** Si a una parte le faltan puntos (y entonces se puede dar por buena). */
export const lePerdio = (p: Pick<ParteFinal, "valor">) => p.valor < 0.999;

/** Una práctica final en la lista de «Pendientes» (o en la de las revisadas). */
export type PracticaFinalFila = {
  /** El intento. */
  id: number;
  alumno: { userId: number; nombre: string; matricula: string | null };
  materia: { id: string; titulo: string; grupo: string };
  /** La que le dio el corrector. */
  nota: number;
  /** La que dejó la Administración (null: todavía sin revisar). */
  notaFinal: number | null;
  fecha: string;
  /** En cuántas actividades perdió puntos, y de cuántas. */
  conFallo: number;
  de: number;
  /** Perdió puntos en algo que escribió con sus palabras: donde más se equivoca un corrector automático. */
  escrita: boolean;
  revision: { por: string; fecha: string; motivo: string } | null;
};

export type PracticasFinalesPanel = { pendientes: PracticaFinalFila[]; /** Cuántas hay en total (la lista trae las primeras). */ total: number; revisadas: PracticaFinalFila[] };

/** Una práctica final abierta: la fila con su hoja. */
export type PracticaFinalHoja = PracticaFinalFila & { actividades: ActividadFinal[]; /** Lo dado por bueno, si ya se revisó. */ buenas: string[] };

/** Lo que manda la Administración: lo que da por bueno, o una nota puesta a mano (nunca menos de la que sacó). */
export type RevisarPracticaFinal = { buenas: string[]; nota?: number | null; motivo?: string };

/** Lo que pasó al guardar la revisión, dicho para la Administración. */
export type ResultadoPracticaFinal = { fila: PracticaFinalFila; subio: boolean; mensaje: string };
