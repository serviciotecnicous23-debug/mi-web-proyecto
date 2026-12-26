/**
 * Los pagos que se repiten (25-dic-2026): Claude, GitHub, Render, el alquiler… Se ponen una sola vez, con el día en que
 * empezaron, y cada pago queda anotado como un gasto más. Aquí van sus días; server/suscripciones.ts los anota al abrir
 * las cuentas (nada corre de fondo).
 */
import { masDias } from "./admin-resumen";
import { normalizar } from "./buscar-texto";
import type { Movimiento } from "./finanzas";

export const CADA = { semana: "Cada semana", mes: "Cada mes", ano: "Cada año" } as const;
export type Cada = keyof typeof CADA;

export type Suscripcion = Pick<Movimiento, "id" | "nombre" | "tipo" | "monto" | "moneda" | "forma" | "region" | "notas"> & {
  cada: Cada;
  /** El día del primer pago. */
  desde: string;
  /** El día del último; `null`: todavía se paga. */
  hasta: string | null;
  /** Los que ya están anotados, lo que suman y cuántos se anotaron solos (los demás los escribió alguien). */
  pagos: number;
  pagado: number;
  solos: number;
};
export type SuscripcionNueva = Omit<Suscripcion, "id" | "pagos" | "pagado" | "solos">;
/** Un gasto escrito a mano que parece de la suscripción y sobra: ese pago ya está. */
export type Sobra = Pick<Movimiento, "id" | "nombre" | "dia">;
type Plan = Pick<Suscripcion, "desde" | "cada" | "hasta">;

const TOPE = 2000;
const dos = (n: number) => String(n).padStart(2, "0");
/** El pago número `n` (0 es el primero). El 31 pasa al último día de los meses cortos, y después vuelve al 31. */
export function diaDePago(desde: string, cada: Cada, n: number): string {
  if (cada === "semana") return masDias(desde, 7 * n);
  const [ano, mes, dia] = desde.split("-").map(Number);
  const cual = ano * 12 + (mes - 1) + n * (cada === "mes" ? 1 : 12);
  const a = Math.floor(cual / 12);
  const m = (cual % 12) + 1;
  return `${a}-${dos(m)}-${dos(Math.min(dia, new Date(Date.UTC(a, m, 0)).getUTCDate()))}`;
}
/** Los días de pago que van después de uno y hasta otro, que también cuenta. */
export function pagosHasta(desde: string, cada: Cada, hasta: string, despuesDe = ""): string[] {
  const dias: string[] = [];
  for (let n = 0; n < TOPE; n++) {
    const d = diaDePago(desde, cada, n);
    if (d > hasta) break;
    if (d > despuesDe) dias.push(d);
  }
  return dias;
}
/** Los que ya tocaron. */
export const yaTocaron = (s: Plan, hoy: string) => pagosHasta(s.desde, s.cada, s.hasta && s.hasta < hoy ? s.hasta : hoy);
/** Cuándo toca el próximo, o `null` si ya se dejó de pagar. */
export function proximoPago(s: Plan, hoy: string): string | null {
  for (let n = 0; n <= TOPE; n++) {
    const d = diaDePago(s.desde, s.cada, n);
    if (d > hoy) return s.hasta && d > s.hasta ? null : d;
  }
  return null;
}
/** Lo que cuesta al mes, para sumarlas todas. */
export const alMes = (s: Pick<Suscripcion, "monto" | "cada">) => Math.round((s.cada === "mes" ? s.monto : s.cada === "ano" ? s.monto / 12 : (s.monto * 52) / 12) * 100) / 100;

const DE_RELLENO = new Set(["suscripcion", "pago", "pagos", "mensual", "anual", "semanal", "mes", "plan", "del", "los", "las", "por", "para", "una"]);
/** «Suscripción de Claude» y «Claude» son la misma cosa: las palabras que dicen algo de uno están todas en el otro. */
export function mismaCosa(a: string, b: string): boolean {
  const palabras = (x: string) => normalizar(x).split(/[^a-z0-9]+/).filter((p) => p.length > 2 && !DE_RELLENO.has(p));
  const [corto, largo] = [palabras(a), palabras(b)].sort((x, y) => x.length - y.length);
  return normalizar(a).trim() === normalizar(b).trim() || (corto.length > 0 && corto.every((p) => largo.includes(p)));
}

/** Cuántos días antes o después de su día puede haberse hecho un pago. */
export const MARGEN: Record<Cada, number> = { semana: 3, mes: 15, ano: 45 };
/** A cada día de pago, lo anotado que le queda más cerca, uno para cada uno. Lo que no sale en el resultado, sobra. */
export function emparejar<T extends { dia: string }>(dias: readonly string[], anotado: readonly T[], margen: number): Map<T, string> {
  const enDias = (x: string) => Math.round(Date.parse(`${x}T12:00:00Z`) / 86_400_000);
  const parejas = new Map<T, string>();
  const tomados = new Set<string>();
  anotado
    .flatMap((a, orden) => dias.map((dia) => ({ a, dia, orden, lejos: Math.abs(enDias(a.dia) - enDias(dia)) })).filter((p) => p.lejos <= margen))
    .sort((x, y) => x.lejos - y.lejos || x.orden - y.orden)
    .forEach(({ a, dia }) => {
      if (parejas.has(a) || tomados.has(dia)) return;
      parejas.set(a, dia);
      tomados.add(dia);
    });
  return parejas;
}
