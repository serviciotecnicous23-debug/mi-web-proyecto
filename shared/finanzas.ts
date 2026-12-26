/**
 * Las finanzas del ministerio (26-dic-2026): lo que entra (diezmos, ofrendas y donaciones, tabla `tithes`) y lo que sale
 * (los gastos, tabla `gastos`), entre dos fechas y comparado con el periodo de antes. Aquí van los nombres, las cuentas y
 * lo que se puede escribir; server/finanzas.ts las guarda y client/src/components/admin/finanzas/ las muestra.
 *
 * Los totales van en dólares y solo con lo confirmado: otra moneda se dice aparte, y lo que alguien anunció sin que nadie
 * lo registrara (y sin pago con tarjeta) no cuenta hasta que se confirma.
 */
import { sumarEnTramos, type Tramo } from "./admin-resumen";
import type { Suscripcion } from "./suscripciones";
import { fechasDeAntes, granoDe, tramosDeFechas, type DefMedida, type Fechas, type FilaInforme, type Grano, type ListaInforme, type Serie } from "./informe";

export const TIPOS_OFRENDA = { diezmo: "Diezmo", ofrenda: "Ofrenda", donacion: "Donación", mision: "Misiones" } as const;
export const TIPOS_GASTO = {
  local: "Local y servicios", radio: "Radio y página", ayuda: "Ayudas", viajes: "Viajes y misiones", equipos: "Equipos y sonido", materiales: "Materiales", eventos: "Eventos", otro: "Otro",
} as const;
export const FORMAS = { efectivo: "Efectivo", transferencia: "Transferencia", zelle: "Zelle", cheque: "Cheque", tarjeta: "Tarjeta", paypal: "PayPal", otro: "Otra" } as const;
export const MONEDAS = ["USD", "VES", "PEN", "COP", "MXN", "EUR"] as const;

export type Clase = "entrada" | "gasto";
/** El nombre de un tipo o de una forma; lo que no está en la lista, con mayúscula. */
const nombrado = (nombres: Record<string, string>, x: string) => nombres[x] ?? x.replace(/^./, (y) => y.toUpperCase());
export const nombreTipo = (clase: Clase, tipo: string) => nombrado(clase === "entrada" ? TIPOS_OFRENDA : TIPOS_GASTO, tipo);
export const nombreForma = (forma: string) => nombrado(FORMAS, forma);

export type Movimiento = {
  id: number;
  clase: Clase;
  /** Quién dio, o en qué se gastó. */
  nombre: string;
  tipo: string;
  monto: number;
  moneda: string;
  forma: string;
  region: string | null;
  notas: string | null;
  /** El día, en la hora de la sede. */
  dia: string;
  confirmada: boolean;
  /** Llegó sola, con tarjeta: el monto no se cambia. */
  sola: boolean;
  anoto: string | null;
  /** Es un pago de esta suscripción. */
  suscripcion?: number | null;
};
export type MovimientoNuevo = Pick<Movimiento, "nombre" | "tipo" | "monto" | "moneda" | "forma" | "region" | "notas" | "dia">;

export type Finanzas = Fechas & {
  hoy: string;
  antes: Fechas;
  grano: Grano;
  tramos: Tramo[];
  entro: Serie;
  salio: Serie;
  otras: { moneda: string; entro: number; salio: number }[];
  /** Todo lo anunciado sin confirmar, de cualquier fecha. */
  porConfirmar: Movimiento[];
  listas: ListaInforme[];
  movimientos: Movimiento[];
  /** Los pagos que se repiten, de cualquier fecha. */
  suscripciones: Suscripcion[];
  /** Cuántos movimientos hay en total y de qué día es el primero: para avisar de los que no salen en estas fechas. */
  anotados: { n: number; desde: string | null };
};

const dinero = (id: string, texto: string, que: string): DefMedida => ({ id, texto, uno: "", varios: "", que, dinero: true });
export const ENTRO = dinero("entro", "Entró", "Diezmos, ofrendas y donaciones confirmadas, en dólares.");
export const SALIO: DefMedida = { ...dinero("salio", "Salió", "Los gastos anotados, en dólares."), neutra: true };

const redondo = (n: number) => Math.round(n * 100) / 100;
const sumar = (l: { monto: number }[]) => redondo(l.reduce((s, x) => s + x.monto, 0));

/** Las cuentas de un periodo, con todos los movimientos de ese periodo y del de antes. */
export function armarFinanzas(todos: readonly Movimiento[], f: Fechas, hoy: string, porConfirmar: Movimiento[], suscripciones: Suscripcion[] = [], anotados: Finanzas["anotados"] = { n: todos.length, desde: null }): Finanzas {
  const antes = fechasDeAntes(f);
  const grano = granoDe(f);
  const tramos = tramosDeFechas(f, grano);
  const suyos = tramosDeFechas(antes, grano);
  const en = (x: Movimiento, p: Fechas) => x.dia >= p.desde && x.dia <= p.hasta;
  const cuentan = todos.filter((x) => x.confirmada && x.moneda === "USD");
  const serie = (clase: Clase): Serie => {
    const filas = cuentan.filter((x) => x.clase === clase).map((x) => ({ dia: x.dia, n: x.monto }));
    const v = sumarEnTramos(filas, tramos).map(redondo);
    const a = sumarEnTramos(filas, suyos);
    // el periodo de antes puede tener un tramo más (31 días y 30): lo que sobra va en el último
    const alineada = tramos.map((_, i) => redondo(i === tramos.length - 1 && a.length > tramos.length ? a.slice(i).reduce((x, y) => x + y, 0) : a[i] ?? 0));
    const suma = (l: number[]) => redondo(l.reduce((x, y) => x + y, 0));
    return { total: suma(v), antes: suma(a), valores: v, valoresAntes: alineada };
  };
  const deAhora = todos.filter((x) => en(x, f));
  const mios = (clase: Clase) => deAhora.filter((x) => x.clase === clase && x.confirmada && x.moneda === "USD");
  const por = (l: Movimiento[], de: (x: Movimiento) => string): FilaInforme[] => {
    const m = new Map<string, number>();
    for (const x of l) m.set(de(x), (m.get(de(x)) ?? 0) + x.monto);
    return [...m].map(([nombre, n]) => ({ nombre, n: redondo(n) })).sort((a, b) => b.n - a.n || a.nombre.localeCompare(b.nombre, "es")).slice(0, 15);
  };
  const lista = (id: string, titulo: string, que: string, filas: FilaInforme[]): ListaInforme => ({ id, titulo, que, dinero: true, filas });
  const monedas = [...new Set(deAhora.filter((x) => x.confirmada && x.moneda !== "USD").map((x) => x.moneda))].sort();
  return {
    ...f, hoy, antes, grano, tramos, porConfirmar,
    entro: serie("entrada"), salio: serie("gasto"),
    otras: monedas.map((moneda) => {
      const l = deAhora.filter((x) => x.confirmada && x.moneda === moneda);
      return { moneda, entro: sumar(l.filter((x) => x.clase === "entrada")), salio: sumar(l.filter((x) => x.clase === "gasto")) };
    }),
    listas: [
      lista("tipos", "Qué fue lo que entró", "Diezmos, ofrendas, donaciones y misiones", por(mios("entrada"), (x) => nombreTipo("entrada", x.tipo))),
      lista("gastos", "En qué se gastó", "Lo que salió, por clase", por(mios("gasto"), (x) => nombreTipo("gasto", x.tipo))),
      lista("personas", "Quiénes dieron", "La suma de cada uno", por(mios("entrada"), (x) => x.nombre)),
      lista("formas", "Cómo se dio", "Lo que entró, por forma de pago", por(mios("entrada"), (x) => nombreForma(x.forma))),
      lista("regiones", "De qué región", "Lo que entró, por región", por(mios("entrada").filter((x) => x.region), (x) => x.region!)),
    ],
    movimientos: deAhora, suscripciones, anotados,
  };
}

/** Lo que dio una persona en un año, para su constancia. */
export type Constancia = { nombre: string; ano: number; hoy: string; filas: Pick<Movimiento, "id" | "dia" | "tipo" | "forma" | "monto" | "moneda">[] };
export function totalesPorMoneda(filas: readonly Pick<Movimiento, "monto" | "moneda">[]): { moneda: string; total: number }[] {
  return [...new Set(filas.map((x) => x.moneda))].sort((a, b) => Number(b === "USD") - Number(a === "USD") || a.localeCompare(b)).map((moneda) => ({ moneda, total: sumar(filas.filter((x) => x.moneda === moneda)) }));
}
/** «$120», «500 MXN». */
export const enMoneda = (n: number, moneda: string) => (moneda === "USD"
  ? n.toLocaleString("es-US", { style: "currency", currency: "USD", minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })
  : `${n.toLocaleString("es", { maximumFractionDigits: 2 })} ${moneda}`);

/** «1.250,50», «1,250.50» y «1250.5» son la misma cifra. `null` si no es una cantidad. */
export function leerMonto(x: string): number | null {
  const s = x.replace(/[\s$]/g, "");
  if (!/^\d[\d.,]*$/.test(s)) return null;
  // lo que va detrás del último punto o coma son centavos si son uno o dos números
  const m = /^(.*)[.,](\d{1,2})$/.exec(s);
  const n = m ? Number(`${m[1].replace(/[.,]/g, "")}.${m[2]}`) : Number(s.replace(/[.,]/g, ""));
  return Number.isFinite(n) && n > 0 && n < 100_000_000 ? redondo(n) : null;
}
