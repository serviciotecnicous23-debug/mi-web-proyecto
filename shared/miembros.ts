/**
 * Lo que el panel general sabe de cada cuenta además de sus datos: cuándo vino por última vez, lo que se anotó en su
 * seguimiento y el día en que toca hablarle (server/admin-miembros.ts). Aquí van las reglas de la lista de Miembros: con
 * qué se filtra, en qué orden sale y cómo se dice cuándo vino alguien.
 */
import type { TipoSeguimiento } from "./academia-perfil";
import { contiene } from "./buscar-texto";
import { SIN_ORIGEN, textoOrigen, type OrigenMiembro } from "./miembros-origen";
import { diaDeLaSede } from "./visitas";

/** De una cuenta: la última vez que entró, cuántas notas tiene, el próximo día para hablarle (AAAA-MM-DD) y cómo llegó. */
export type ResumenMiembro = { ultima: string | null; notas: number; hablarle: string | null; origen?: OrigenMiembro | null };
export type ResumenMiembros = Record<number, ResumenMiembro>;
export type NotaMiembro = {
  id: number; tipo: TipoSeguimiento; texto: string; autor: string; fecha: string;
  /** El día para volver a hablarle, y cuándo se marcó como hecho. */
  hablarle: string | null; hecho: string | null;
  /** La escribió la Administración en la bitácora de la academia: aquí solo se lee. */
  academia: boolean;
};
export type SeguimientoMiembro = { ultima: string | null; /** Los días en que entró o participó, de los últimos 84. */ dias: string[]; hoy: string; notas: NotaMiembro[] };
/** Cuántos días muestra el calendario de cada persona: 12 semanas. */
export const DIAS_CALENDARIO = 84;

const enDia = (dia: string) => Date.parse(`${dia}T12:00:00Z`);
/** Cuántos días pasaron desde que vino, contados por los días de la sede (Texas): 0 es hoy. */
export const diasSin = (iso: string, ahora = new Date()) => Math.max(0, Math.round((enDia(diaDeLaSede(ahora)) - enDia(diaDeLaSede(new Date(iso)))) / 86_400_000));

/** En una lista: «hoy», «ayer», «5 d», «3 sem», «4 meses», «2 años». */
export function hacePocoMas(iso: string, ahora = new Date()): string {
  const d = diasSin(iso, ahora);
  if (d === 0) return "hoy";
  if (d === 1) return "ayer";
  if (d < 14) return `${d} d`;
  if (d < 60) return `${Math.floor(d / 7)} sem`;
  if (d < 365) return `${Math.floor(d / 30)} meses`;
  return d < 730 ? "1 año" : `${Math.floor(d / 365)} años`;
}
/** En una frase: «hoy», «ayer», «hace 5 días», «hace 3 semanas». */
export function haceTanto(iso: string, ahora = new Date()): string {
  const d = diasSin(iso, ahora);
  if (d < 2) return d === 0 ? "hoy" : "ayer";
  if (d < 14) return `hace ${d} días`;
  if (d < 60) return `hace ${Math.floor(d / 7)} semanas`;
  if (d < 365) return `hace ${Math.floor(d / 30)} meses`;
  return d < 730 ? "hace un año" : `hace ${Math.floor(d / 365)} años`;
}

export type Lapso = "semana" | "mes" | "lejos";
export const LAPSOS: { id: Lapso; texto: string }[] = [
  { id: "semana", texto: "Vinieron esta semana" },
  { id: "mes", texto: "Vinieron este mes" },
  { id: "lejos", texto: "Hace más de un mes" },
];
/** Quien no tiene ninguna visita anotada va con los que hace más de un mes que no vienen. */
export const lapsoDe = (ultima: string | null | undefined, ahora = new Date()): Lapso => {
  const d = ultima ? diasSin(ultima, ahora) : Infinity;
  return d <= 7 ? "semana" : d <= 30 ? "mes" : "lejos";
};
/** Para filtrar: quien vino esta semana también vino este mes. */
export function enLapso(ultima: string | null | undefined, lapso: Lapso, ahora = new Date()): boolean {
  const suyo = lapsoDe(ultima, ahora);
  return suyo === lapso || (lapso === "mes" && suyo === "semana");
}

export type OrdenMiembros = "nuevas" | "nombre" | "vinieron" | "ausentes";
export const ORDENES: { id: OrdenMiembros; texto: string; /** En la pastilla. */ corto: string }[] = [
  { id: "nuevas", texto: "Las cuentas más nuevas primero", corto: "Más nuevas" },
  { id: "nombre", texto: "Por nombre, de la A a la Z", corto: "Por nombre" },
  { id: "vinieron", texto: "Quienes vinieron hace menos", corto: "Vinieron hace poco" },
  { id: "ausentes", texto: "Quienes hace más que no vienen", corto: "Hace más que no vienen" },
];
export type EstadoCuenta = "activa" | "revision" | "desactivada";
export const ESTADOS_CUENTA: { id: EstadoCuenta; texto: string }[] = [
  { id: "activa", texto: "Activas" },
  { id: "revision", texto: "En revisión" },
  { id: "desactivada", texto: "Desactivadas" },
];

export type FiltrosMiembros = {
  texto: string; paso: string; rol: string; lapso: Lapso | ""; pais: string; estado: EstadoCuenta | "";
  /** Cómo llegó (shared/miembros-origen.ts): su categoría, o SIN_ORIGEN para las que nadie clasificó. */
  origen: string;
  /** Solo a quienes ya toca hablarles. */
  hablarles: boolean;
  orden: OrdenMiembros;
};
/** El filtro de país para las cuentas que no lo tienen anotado. */
export const SIN_PAIS = "-";
export const SIN_FILTROS: FiltrosMiembros = { texto: "", paso: "", rol: "", lapso: "", pais: "", estado: "", origen: "", hablarles: false, orden: "nuevas" };
/** Si se está viendo solo una parte de las cuentas (el orden no cuenta). */
export const hayFiltros = (f: FiltrosMiembros) => !!(f.texto.trim() || f.paso || f.rol || f.lapso || f.pais || f.estado || f.origen || f.hablarles);

type Cuenta = { id: number; username: string; displayName?: string | null; email?: string | null; phone?: string | null; cargo?: string | null; country?: string | null; role: string; isActive: boolean; pendienteRevision?: boolean };
export const estadoDe = (u: Pick<Cuenta, "isActive" | "pendienteRevision">): EstadoCuenta => (!u.isActive ? "desactivada" : u.pendienteRevision ? "revision" : "activa");
/** Si ya llegó el día de hablarle. */
export const tocaHablarle = (r: ResumenMiembro | undefined, hoy: string) => !!r?.hablarle && r.hablarle <= hoy;

/** Las cuentas que coinciden con todos los filtros, en su orden. `cumplePaso` mira por dónde va en la academia. */
export function elegirCuentas<T extends Cuenta>(todas: readonly T[], f: FiltrosMiembros, resumen: ResumenMiembros, cumplePaso: (id: number) => boolean, ahora = new Date()): T[] {
  const hoy = diaDeLaSede(ahora);
  const van = todas.filter(
    (u) =>
      contiene(f.texto, u.username, u.displayName, u.email, u.phone, u.cargo, u.country, textoOrigen(resumen[u.id]?.origen)) &&
      (!f.paso || cumplePaso(u.id)) &&
      (!f.origen || (resumen[u.id]?.origen?.categoria ?? SIN_ORIGEN) === f.origen) &&
      (!f.rol || u.role === f.rol) &&
      (!f.pais || (u.country || SIN_PAIS) === f.pais) &&
      (!f.estado || estadoDe(u) === f.estado) &&
      (!f.lapso || enLapso(resumen[u.id]?.ultima, f.lapso, ahora)) &&
      (!f.hablarles || tocaHablarle(resumen[u.id], hoy)),
  );
  if (f.orden === "nombre") van.sort((a, b) => (a.displayName || a.username).localeCompare(b.displayName || b.username, "es", { sensitivity: "base" }));
  // sin ninguna visita anotada: al final de las que vinieron, y al principio de las ausentes
  else if (f.orden !== "nuevas") van.sort((a, b) => (resumen[b.id]?.ultima ?? "").localeCompare(resumen[a.id]?.ultima ?? "") * (f.orden === "vinieron" ? 1 : -1));
  return van;
}
