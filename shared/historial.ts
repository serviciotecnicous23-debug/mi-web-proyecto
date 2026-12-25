/**
 * El historial del panel general (Sitio → Historial): lo que la Administración hace en la web, quién lo hizo y cuándo.
 * Lo anota server/historial.ts, solo, cada vez que alguien que administra cambia algo.
 */
export type GrupoHistorial = "cuentas" | "cursos" | "comunidad" | "sitio" | "radio" | "finanzas" | "academia";

export const GRUPOS_HISTORIAL: { id: GrupoHistorial; texto: string }[] = [
  { id: "cuentas", texto: "Cuentas" },
  { id: "cursos", texto: "Cursos" },
  { id: "comunidad", texto: "Comunidad" },
  { id: "sitio", texto: "Sitio" },
  { id: "radio", texto: "Radio" },
  { id: "finanzas", texto: "Finanzas" },
  { id: "academia", texto: "Academia" },
];
export const esGrupoHistorial = (g: unknown): g is GrupoHistorial => GRUPOS_HISTORIAL.some((x) => x.id === g);

/** Donde va el nombre de la cuenta de la que se trata: se busca al leer, así el historial no guarda nombres. */
export const PERSONA = "{persona}";

export type LineaHistorial = {
  id: number;
  cuando: string;
  grupo: GrupoHistorial;
  /** «Aprobó la cuenta de {persona} como «Miembro»». */
  texto: string;
  motivo: string | null;
  quien: { id: number; nombre: string; foto: string | null } | null;
  persona: { id: number; nombre: string } | null;
};
export type Historial = { lineas: LineaHistorial[]; /** Desde dónde sigue lo de antes; null si ya no hay más. */ siguiente: number | null; /** Quiénes han hecho cosas, para filtrar. */ quienes: { id: number; nombre: string; veces: number }[] };
