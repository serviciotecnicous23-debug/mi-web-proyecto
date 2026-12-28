/**
 * Quién entra a la web, a qué hora y cuánto tiempo está (Personas → Actividad, 27-dic-2026). Aquí van las fechas, las medidas
 * y las cuentas que no necesitan la base; las hace server/actividad.ts con las visitas de shared/ratos.ts, y se ven en
 * client/src/components/admin/actividad/. Los días y las horas son los de la sede (Texas).
 */
import { masDias, type Tramo } from "./admin-resumen";
import { cuantosDias, type DefMedida, type Fechas, type Grano, type Serie } from "./informe";
import { haceTanto } from "./miembros";
import { nombreDeParte, type AparatoRato, type ParteRato, type Partes } from "./ratos";
import { diaDeLaSede } from "./visitas";

export const PLAZOS_ACTIVIDAD = [
  { id: "hoy", texto: "Hoy", dias: 1 },
  { id: "ayer", texto: "Ayer", dias: 1 },
  { id: "semana", texto: "7 días", dias: 7 },
  { id: "mes", texto: "30 días", dias: 30 },
  { id: "trimestre", texto: "3 meses", dias: 90 },
  { id: "fechas", texto: "Elegir fechas", dias: 0 },
] as const;
export type PlazoActividad = (typeof PLAZOS_ACTIVIDAD)[number]["id"];

export function fechasDelPlazo(plazo: Exclude<PlazoActividad, "fechas">, hoy: string): Fechas {
  if (plazo === "ayer") return { desde: masDias(hoy, -1), hasta: masDias(hoy, -1) };
  return { desde: masDias(hoy, 1 - PLAZOS_ACTIVIDAD.find((p) => p.id === plazo)!.dias), hasta: hoy };
}
/** Con qué se compara: los mismos días, justo antes. */
export const losDeAntes = (f: Fechas): Fechas => ({ desde: masDias(f.desde, -cuantosDias(f)), hasta: masDias(f.desde, -1) });

/** Las horas de un solo día, o los tramos de Reportes. */
export type GranoActividad = "hora" | Grano;

export type MedidaActividad = "personas" | "tiempo" | "promedio";
export const MEDIDAS_ACTIVIDAD: readonly (DefMedida & { id: MedidaActividad })[] = [
  { id: "personas", texto: "Personas", uno: "persona", varios: "personas", que: "Las que entraron con su cuenta." },
  { id: "tiempo", texto: "Tiempo", uno: "", varios: "", que: "Con la página a la vista y en uso, entre todas.", tiempo: true },
  { id: "promedio", texto: "Cada una", uno: "", varios: "", que: "Lo que estuvo cada persona, en promedio.", tiempo: true },
];

/** Lo que se sabe de una cuenta para mostrarla en una lista. */
export type CuentaBreve = { id: number; username: string; displayName: string | null; avatarUrl: string | null; role: string; isActive: boolean; pendienteRevision: boolean };
export type PersonaActiva = CuentaBreve & {
  segundos: number;
  visitas: number;
  paginas: number;
  dias: number;
  /** La primera vez que entró en esas fechas (`null` si fue antes de que se midiera el tiempo) y la última vez que se supo de ella. */
  entro: string | null;
  salio: string;
  partes: Partes;
  parte: ParteRato | null;
  aparatos: AparatoRato[];
};
export type EnLinea = CuentaBreve & { parte: ParteRato; desde: string };
export type Actividad = Fechas & {
  hoy: string;
  antes: Fechas;
  grano: GranoActividad;
  /** Los tramos del gráfico; con «hora», ninguno: son las 24 del día. */
  tramos: Tramo[];
  /** El primer día del que se sabe quién entró, y el primero en que se midió el tiempo; `null` si todavía no hay nada. */
  anotaDesde: string | null;
  mideDesde: string | null;
  /** Quiénes están en la página ahora mismo. */
  ahora: EnLinea[];
  /** De más a menos tiempo. */
  personas: PersonaActiva[];
  series: Record<MedidaActividad, Serie>;
  /** Las visitas sin cuenta, contadas una vez por día: de ellas no se sabe quién fue. */
  sinCuenta: number;
  /** Cuántas personas de la Administración entraron y no están en la lista (0 si están). */
  delEquipo: number;
};

/** Hasta cuántos días atrás se mira a una persona: las doce semanas de su calendario. */
export const DIAS_DE_UNA_PERSONA = 84;
export type VisitaPersona = { id: number; dia: string; empezo: string; ultima: string; segundos: number; paginas: number; partes: Partes; aparatos: AparatoRato[] };
export type ActividadPersona = {
  hoy: string;
  mideDesde: string | null;
  /** Dónde está, si está en la página ahora. */
  ahora: ParteRato | null;
  /** Los segundos de cada día de las últimas doce semanas. */
  porDia: Record<string, number>;
  /** Los últimos 30 días. */
  mes: { segundos: number; visitas: number; dias: number; paginas: number; partes: Partes };
  /** Qué lugar tiene por tiempo entre los miembros en esos 30 días. */
  lugar: { puesto: number; de: number } | null;
  /** Los segundos de cada hora del día, de las últimas doce semanas. */
  horas: number[];
  /** De la más nueva a la más vieja. */
  visitas: VisitaPersona[];
};

// ---------------------------------------------------------------- las horas del día

const HORA = 3_600_000;
const horaSede = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" });
export type Paso = { persona: number; empezo: number; ultima: number; segundos: number };

/** Ayer a esta misma hora del reloj de Texas: con los cambios de hora, un día al año tiene 23 horas y otro 25. */
export function ayerAEstaHora(ahora: number): number {
  const ayer = ahora - 24 * HORA;
  return ayer + (((Number(horaSede.format(ahora)) - Number(horaSede.format(ayer)) + 36) % 24) - 12) * HORA;
}

/**
 * Cuántas personas hubo en cada hora del día y cuánto tiempo estuvieron: el de cada visita se reparte entre las horas que
 * ocupó. Con `hasta`, solo lo que había pasado en ese momento (para comparar hoy con ayer a la misma hora).
 */
export function porHoras(pasos: readonly Paso[], hasta = Infinity): { personas: number[]; tiempo: number[]; quienes: Set<number> } {
  const quienes = Array.from({ length: 24 }, () => new Set<number>());
  const tiempo = Array<number>(24).fill(0);
  const todas = new Set<number>();
  for (const p of pasos) {
    if (p.empezo > hasta) continue;
    todas.add(p.persona);
    const largo = Math.max(p.ultima - p.empezo, 1);
    const dia = diaDeLaSede(new Date(p.empezo));
    let h = 0;
    for (let t = p.empezo; t < p.empezo + largo && t <= hasta; ) {
      const sigue = Math.min((Math.floor(t / HORA) + 1) * HORA, p.empezo + largo);
      // (el aviso que cruza la medianoche se guarda en el día en que empezó: lo que pasa de las doce es de su última hora)
      if (diaDeLaSede(new Date(t)) === dia) h = Number(horaSede.format(t));
      quienes[h].add(p.persona);
      tiempo[h] += (p.segundos * (Math.min(sigue, hasta) - t)) / largo;
      t = sigue;
    }
  }
  return { personas: quienes.map((s) => s.size), tiempo: tiempo.map(Math.round), quienes: todas };
}

/** El promedio de cada tramo: el tiempo entre las personas. Sin personas, 0. */
export const promedioDe = (tiempo: number, personas: number | null): number => (personas ? Math.round(tiempo / personas) : 0);

/**
 * A qué hora suele estar: las tres horas seguidas con más tiempo, si ahí pasa al menos la mitad. `null` si no se sabe
 * todavía o viene a cualquier hora.
 */
export function sueleVenir(horas: readonly number[]): { de: number; a: number } | null {
  const total = horas.reduce((a, b) => a + b, 0);
  if (total < 1800) return null;
  let mejor = 0;
  const suma = (h: number) => horas[h] + horas[(h + 1) % 24] + horas[(h + 2) % 24];
  for (let h = 1; h < 24; h++) if (suma(h) > suma(mejor)) mejor = h;
  return suma(mejor) >= total / 2 ? { de: mejor, a: (mejor + 3) % 24 } : null;
}

// ---------------------------------------------------------------- en palabras

const enTexas = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es-US", { timeZone: "America/Chicago", ...o });
const HORA_Y_MINUTOS = enTexas({ hour: "numeric", minute: "2-digit", hour12: true });
/** «8:14 a. m.», en la hora de la sede. */
export const horaDe = (iso: string): string => HORA_Y_MINUTOS.format(new Date(iso)).replace(/\s+/g, " ").replace(/([ap])\.?\s?m\.?$/i, (_, x: string) => `${x.toLowerCase()}. m.`);
/** «8:14 a 9:52 a. m.», «11:40 a. m. a 1:05 p. m.»; si entró y salió en el mismo minuto, solo la hora. */
export function deHoraAHora(desde: string, hasta: string, une: "a" | "y" = "a"): string {
  const [a, b] = [horaDe(desde), horaDe(hasta)];
  if (a === b) return a;
  return `${a.slice(-5) === b.slice(-5) ? a.slice(0, -6) : a} ${une} ${b}`;
}

/** «desde las 8:14 a. m.», «desde la 1:05 p. m.» */
export function desdeLas(iso: string): string {
  const h = horaDe(iso);
  return `desde ${h.startsWith("1:") ? "la" : "las"} ${h}`;
}

/** Las partes, de más a menos tiempo. */
export const partesEnOrden = (p: Partes): [ParteRato, number][] => (Object.entries(p) as [ParteRato, number][]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);

export type OrdenActividad = "tiempo" | "dias" | "reciente" | "nombre";
export const ORDENES_ACTIVIDAD: { id: OrdenActividad; texto: string }[] = [
  { id: "tiempo", texto: "Más tiempo" },
  { id: "dias", texto: "Más días" },
  { id: "reciente", texto: "Lo más reciente" },
  { id: "nombre", texto: "Por nombre" },
];
export const suNombre = (p: CuentaBreve) => p.displayName?.trim() || p.username;

const cuantas = (n: number, una: string, varias: string) => `${n} ${n === 1 ? una : varias}`;
/**
 * Lo que dice debajo del nombre. En un solo día, a qué hora entró y salió (si sigue en la página, solo a qué hora entró); en
 * varios, cuántos días y cuántas visitas, si se midieron todas. Con `conUltima` (la lista por lo más reciente), cuándo fue la
 * última vez.
 */
export function detalleDe(p: PersonaActiva, unDia: boolean, { sigue = false, conUltima = false, todoMedido = true } = {}): string {
  const parte = partesEnOrden(p.partes)[0]?.[0] ?? p.parte;
  const donde = parte ? nombreDeParte(parte) : "";
  const visitas = cuantas(p.visitas, "visita", "visitas");
  const juntar = (...x: string[]) => x.filter(Boolean).join(" · ");
  if (!unDia) return juntar(conUltima ? `${haceTanto(p.salio)}, ${horaDe(p.salio)}` : "", cuantas(p.dias, "día", "días"), p.visitas && todoMedido ? visitas : "", conUltima ? "" : donde);
  if (!p.entro) return juntar(horaDe(p.salio), donde);
  if (sigue) return juntar(p.visitas > 1 ? `${visitas} ${desdeLas(p.entro)}` : desdeLas(p.entro), donde);
  // (con varias visitas, «de tal a tal hora» parecería que estuvo todo ese rato)
  return juntar(p.visitas > 1 ? `${visitas} entre ${deHoraAHora(p.entro, p.salio, "y")}` : deHoraAHora(p.entro, p.salio), donde);
}
export function ordenarActivas<T extends PersonaActiva>(personas: readonly T[], orden: OrdenActividad): T[] {
  const porNombre = (a: T, b: T) => suNombre(a).localeCompare(suNombre(b), "es");
  const reciente = (a: T, b: T) => b.salio.localeCompare(a.salio);
  const comparar: Record<OrdenActividad, (a: T, b: T) => number> = {
    tiempo: (a, b) => b.segundos - a.segundos || b.dias - a.dias || reciente(a, b),
    dias: (a, b) => b.dias - a.dias || b.segundos - a.segundos || reciente(a, b),
    reciente,
    nombre: porNombre,
  };
  return [...personas].sort((a, b) => comparar[orden](a, b) || a.id - b.id);
}
