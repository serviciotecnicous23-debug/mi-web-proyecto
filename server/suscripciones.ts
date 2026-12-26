/**
 * Los pagos que se repiten (shared/suscripciones.ts). Cada uno se guarda una vez en `suscripciones`, y sus pagos son gastos
 * normales con `suscripcion_id`, para que cuenten, se corrijan y se borren como los demás. `anotarPagos` pone los que ya
 * tocaron: se llama al abrir Finanzas o Reportes, porque nada corre de fondo. `anotada_hasta` dice hasta qué día se hizo:
 * un pago que alguien borró no vuelve a salir. `solo` marca los que se anotaron solos: al cambiar o borrar una suscripción
 * se quitan esos, y lo que alguien escribió a mano se queda.
 */
import type { PoolClient } from "pg";
import { z } from "zod";
import { DIA } from "./admin-resumen";
import { pool } from "./db";
import { FORMAS, MONEDAS, TIPOS_GASTO } from "@shared/finanzas";
import { leerFechas } from "@shared/informe";
import { CADA, MARGEN, emparejar, mismaCosa, pagosHasta, yaTocaron, type Sobra, type Suscripcion } from "@shared/suscripciones";
import { diaDeLaSede } from "@shared/visitas";

export const SUSCRIPCIONES_SQL = `
CREATE TABLE IF NOT EXISTS "suscripciones" (
  "id" serial PRIMARY KEY,
  "concepto" text NOT NULL,
  "categoria" text NOT NULL DEFAULT 'otro',
  "monto" numeric(14,2) NOT NULL,
  "moneda" text NOT NULL DEFAULT 'USD',
  "forma" text NOT NULL DEFAULT 'tarjeta',
  "region" text,
  "notas" text,
  "cada" text NOT NULL DEFAULT 'mes',
  "desde" text NOT NULL,
  "hasta" text,
  "anotada_hasta" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "anotado_por" integer REFERENCES "users"("id") ON DELETE SET NULL
);
ALTER TABLE "gastos" ADD COLUMN IF NOT EXISTS "suscripcion_id" integer REFERENCES "suscripciones"("id") ON DELETE SET NULL;
ALTER TABLE "gastos" ADD COLUMN IF NOT EXISTS "pago_de" text;
ALTER TABLE "gastos" ADD COLUMN IF NOT EXISTS "solo" boolean NOT NULL DEFAULT false;
CREATE UNIQUE INDEX IF NOT EXISTS "gastos_pago_de" ON "gastos" ("suscripcion_id", "pago_de");
`;

/** El día escrito: si es hoy, la hora de ahora; si no, el mediodía de la sede. */
export const CUANDO = (p: string) => `(CASE WHEN ${p}::text = ${DIA("now()::timestamp")} THEN now()::timestamp ELSE ((${p}::date + time '12:00') AT TIME ZONE 'America/Chicago') AT TIME ZONE current_setting('TimeZone') END)`;

export const claves = <T extends Record<string, string>>(x: T) => Object.keys(x) as [keyof T & string, ...(keyof T & string)[]];
const vacio = (tope: number) => z.string().trim().max(tope).nullish().transform((x) => x || null);
/** Lo que se escribe igual en una ofrenda, en un gasto y en una suscripción. */
export const CAMPOS = {
  nombre: z.string().trim().min(1, "Falta el nombre.").max(160, "El nombre es muy largo."),
  monto: z.number("Escribe cuánto fue.").positive("Escribe cuánto fue.").max(99_999_999, "Revisa el monto."),
  moneda: z.enum(MONEDAS), forma: z.enum(claves(FORMAS)), region: vacio(80), notas: vacio(600),
};
const Dia = (falta: string) => z.string().refine((d) => leerFechas(d, d, "2099-12-31") != null, falta);
export const FORMA_SUSCRIPCION = z.object({
  ...CAMPOS, tipo: z.enum(claves(TIPOS_GASTO)), cada: z.enum(claves(CADA)),
  desde: Dia("Revisa desde cuándo se paga."), hasta: Dia("Revisa hasta cuándo se pagó.").nullable(),
}).refine((x) => !x.hasta || x.hasta >= x.desde, "El último pago no puede ser antes del primero.");
export type DatosSuscripcion = z.infer<typeof FORMA_SUSCRIPCION>;

/** Todo o nada: si algo falla, no queda a medias. */
async function deUnaVez<T>(hacer: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    const r = await hacer(c);
    await c.query("COMMIT");
    return r;
  } catch (err) {
    await c.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    c.release();
  }
}

/** Escribe los pagos de esos días y apunta hasta cuándo está hecho. */
async function ponerPagos(c: PoolClient, id: number, dias: string[], hechoHasta: string) {
  if (dias.length) await c.query(
    `INSERT INTO gastos (concepto, categoria, monto, moneda, forma, region, notas, anotado_por, suscripcion_id, pago_de, solo, created_at)
     SELECT s.concepto, s.categoria, s.monto, s.moneda, s.forma, s.region, s.notas, s.anotado_por, s.id, d.dia, true, ${CUANDO("d.dia")}
       FROM suscripciones s, unnest($2::text[]) AS d(dia) WHERE s.id = $1 ON CONFLICT (suscripcion_id, pago_de) DO NOTHING`,
    [id, dias],
  );
  await c.query("UPDATE suscripciones SET anotada_hasta = $2 WHERE id = $1", [id, hechoHasta]);
}
const hastaDonde = (hasta: string | null, hoy: string) => (hasta && hasta < hoy ? hasta : hoy);

/** Anota los pagos que ya tocaron y todavía no estaban. */
export async function anotarPagos(): Promise<void> {
  const hoy = diaDeLaSede();
  const FALTAN = "FROM suscripciones WHERE anotada_hasta IS NULL OR anotada_hasta < LEAST(COALESCE(hasta, $1::text), $1::text)";
  if (!(await pool.query(`SELECT 1 ${FALTAN} LIMIT 1`, [hoy])).rowCount) return;
  await deUnaVez(async (c) => {
    const { rows } = await c.query(`SELECT id, cada, desde, hasta, anotada_hasta ${FALTAN} FOR UPDATE`, [hoy]);
    for (const s of rows) {
      const fin = hastaDonde(s.hasta, hoy);
      await ponerPagos(c, s.id, pagosHasta(s.desde, s.cada, fin, s.anotada_hasta ?? ""), fin);
    }
  });
}

export async function lasSuscripciones(): Promise<Suscripcion[]> {
  const { rows } = await pool.query(
    `SELECT s.id, s.concepto AS nombre, s.categoria AS tipo, s.monto::float8 AS monto, upper(s.moneda) AS moneda, s.forma, s.region, s.notas, s.cada, s.desde, s.hasta,
            count(g.id)::int AS pagos, count(g.id) FILTER (WHERE g.solo)::int AS solos, COALESCE(sum(g.monto), 0)::float8 AS pagado
       FROM suscripciones s LEFT JOIN gastos g ON g.suscripcion_id = s.id GROUP BY s.id ORDER BY lower(s.concepto), s.id`,
  );
  return rows.map((r) => ({ ...r, id: Number(r.id), monto: Number(r.monto), pagos: Number(r.pagos), solos: Number(r.solos), pagado: Math.round(Number(r.pagado) * 100) / 100 }));
}

const valores = (x: DatosSuscripcion) => [x.nombre, x.tipo, x.monto, x.moneda, x.forma, x.region, x.notas, x.cada, x.desde, x.hasta];
const DATOS = "concepto = $2, categoria = $3, monto = $4, moneda = $5, forma = $6, region = $7, notas = $8";

/**
 * Guarda una nueva con los pagos que ya tocaron. Lo que alguien ya había escrito a mano (lo mismo, por el mismo monto y cerca
 * de su día; o `gasto`, el movimiento del que salió) pasa a ser ese pago, para no contarlo dos veces. Devuelve lo que sobra.
 */
export async function crearSuscripcion(x: DatosSuscripcion, yo: number, gasto = 0): Promise<{ id: number; pagos: number; sobran: Sobra[] }> {
  const hoy = diaDeLaSede();
  const dias = yaTocaron(x, hoy);
  return deUnaVez(async (c) => {
    const id = Number((await c.query("INSERT INTO suscripciones (concepto, categoria, monto, moneda, forma, region, notas, cada, desde, hasta, anotado_por) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id", [...valores(x), yo])).rows[0].id);
    const { rows } = await c.query(
      `SELECT id, concepto AS nombre, ${DIA("created_at")} AS dia FROM gastos WHERE suscripcion_id IS NULL AND (id = $1 OR (monto = $2 AND upper(moneda) = $3)) ORDER BY (id = $1) DESC, id`,
      [gasto, x.monto, x.moneda],
    );
    const suyos: Sobra[] = rows.map((g) => ({ ...g, id: Number(g.id) })).filter((g) => g.id === gasto || mismaCosa(g.nombre, x.nombre));
    const parejas = emparejar(dias, suyos, MARGEN[x.cada]);
    await c.query("UPDATE gastos g SET suscripcion_id = $1, pago_de = n.dia FROM unnest($2::int[], $3::text[]) AS n(id, dia) WHERE g.id = n.id", [id, [...parejas.keys()].map((g) => g.id), [...parejas.values()]]);
    // el que se estaba corrigiendo se queda con lo que se acaba de escribir
    if (gasto) await c.query(`UPDATE gastos SET ${DATOS} WHERE id = $1 AND suscripcion_id = $9`, [gasto, ...valores(x).slice(0, 7), id]);
    const cubiertos = new Set(parejas.values());
    await ponerPagos(c, id, dias.filter((d) => !cubiertos.has(d)), hastaDonde(x.hasta, hoy));
    const cerca = (g: Sobra) => emparejar(dias, [g], MARGEN[x.cada]).size > 0;
    return { id, pagos: dias.length, sobran: suyos.filter((g) => !parejas.has(g) && cerca(g)) };
  });
}

/**
 * Cambia una. Si cambian sus fechas, cada pago pasa a su día nuevo, se ponen los que faltan y se quitan los que ya no van (los
 * escritos a mano se quedan sueltos). Con `todos`, lo escrito cambia también en los pagos anotados; si no, solo en los próximos.
 */
export async function cambiarSuscripcion(id: number, x: DatosSuscripcion, todos: boolean): Promise<boolean> {
  const hoy = diaDeLaSede();
  const dias = yaTocaron(x, hoy);
  return deUnaVez(async (c) => {
    const { rows: [s] } = await c.query("SELECT cada, desde, anotada_hasta FROM suscripciones WHERE id = $1 FOR UPDATE", [id]);
    if (!s) return false;
    const { rows: pagos } = await c.query(`SELECT id, pago_de AS dia, solo AND ${DIA("created_at")} = pago_de AS en_su_dia FROM gastos WHERE suscripcion_id = $1 ORDER BY pago_de`, [id]);
    const estan = new Set(pagos.map((p) => p.dia));
    // un pago que alguien borró sigue borrado
    const borrados = s.cada === x.cada ? pagosHasta(s.desde, s.cada, s.anotada_hasta ?? "").filter((d) => !estan.has(d)).map((dia) => ({ dia })) : [];
    const parejas = emparejar<{ id?: number; dia: string; en_su_dia?: boolean }>(dias, [...pagos, ...borrados], MARGEN[x.cada]);
    const siguen = pagos.filter((p) => parejas.has(p));
    await c.query(`UPDATE suscripciones SET ${DATOS}, cada = $9, desde = $10, hasta = $11 WHERE id = $1`, [id, ...valores(x)]);
    await c.query("DELETE FROM gastos WHERE suscripcion_id = $1 AND solo AND NOT (id = ANY($2::int[]))", [id, siguen.map((p) => p.id)]);
    await c.query("UPDATE gastos SET suscripcion_id = NULL, pago_de = NULL WHERE suscripcion_id = $1 AND NOT (id = ANY($2::int[]))", [id, siguen.map((p) => p.id)]);
    const semueven = siguen.filter((p) => parejas.get(p) !== p.dia);
    if (semueven.length) await c.query(
      `UPDATE gastos g SET pago_de = n.dia, created_at = CASE WHEN n.mover THEN ${CUANDO("n.dia")} ELSE g.created_at END FROM unnest($1::int[], $2::text[], $3::bool[]) AS n(id, dia, mover) WHERE g.id = n.id`,
      [semueven.map((p) => p.id), semueven.map((p) => parejas.get(p)), semueven.map((p) => p.en_su_dia)],
    );
    if (todos) await c.query(`UPDATE gastos SET ${DATOS} WHERE suscripcion_id = $1`, [id, ...valores(x).slice(0, 7)]);
    const cubiertos = new Set(parejas.values());
    await ponerPagos(c, id, dias.filter((d) => !cubiertos.has(d)), hastaDonde(x.hasta, hoy));
    return true;
  });
}

/** La borra con los pagos que se anotaron solos; los escritos a mano se quedan. Para dejar de pagarla está su último día. */
export const borrarSuscripcion = (id: number): Promise<boolean> =>
  deUnaVez(async (c) => {
    await c.query("DELETE FROM gastos WHERE suscripcion_id = $1 AND solo", [id]);
    await c.query("UPDATE gastos SET suscripcion_id = NULL, pago_de = NULL WHERE suscripcion_id = $1", [id]);
    return (await c.query("DELETE FROM suscripciones WHERE id = $1", [id])).rowCount === 1;
  });
