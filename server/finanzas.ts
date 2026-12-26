/**
 * Las finanzas del ministerio (shared/finanzas.ts), solo para la Administración:
 * - GET /api/admin/finanzas?desde=…&hasta=… (y .xlsx): las cuentas y los movimientos del periodo;
 * - GET /api/admin/finanzas/constancia?nombre=…&ano=…: lo que dio una persona en un año;
 * - POST, PATCH y DELETE en /api/admin/finanzas/entradas y /gastos: anotar, corregir y borrar;
 * - POST /api/admin/finanzas/entradas/:id/confirmar: contar una ofrenda que alguien anunció;
 * - POST, PATCH y DELETE en /api/admin/finanzas/suscripciones: los pagos que se repiten (server/suscripciones.ts).
 * Si al anotar ya hay uno igual ese día, no se guarda y se contesta `repetido`, para preguntar antes (`otro`: sí, otra vez).
 */
import type { Express, Request, Response } from "express";
import { z } from "zod";
import { DIA, administra } from "./admin-resumen";
import { pool } from "./db";
import { TIPO_EXCEL, crearExcel, type HojaExcel } from "./excel";
import { CONFIRMADA, MONEDA, MONTO } from "./informe";
import { CAMPOS, CUANDO, FORMA_SUSCRIPCION, SUSCRIPCIONES_SQL, anotarPagos, borrarSuscripcion, cambiarSuscripcion, claves, crearSuscripcion, lasSuscripciones } from "./suscripciones";
import { TIPOS_GASTO, TIPOS_OFRENDA, armarFinanzas, nombreForma, nombreTipo, type Clase, type Constancia, type Finanzas, type Movimiento } from "@shared/finanzas";
import { fechasDe, fechasDeAntes, leerFechas, nombreDeFechas, type Fechas } from "@shared/informe";
import { CADA, proximoPago } from "@shared/suscripciones";
import { diaDeLaSede } from "@shared/visitas";

export const GASTOS_SQL = `
CREATE TABLE IF NOT EXISTS "gastos" (
  "id" serial PRIMARY KEY,
  "concepto" text NOT NULL,
  "categoria" text NOT NULL DEFAULT 'otro',
  "monto" numeric(14,2) NOT NULL,
  "moneda" text NOT NULL DEFAULT 'USD',
  "forma" text NOT NULL DEFAULT 'efectivo',
  "region" text,
  "notas" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "anotado_por" integer REFERENCES "users"("id") ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS "gastos_created_at" ON "gastos" ("created_at");
${SUSCRIPCIONES_SQL}`;

const SOLA = "(recorded_by IS NULL AND method = 'tarjeta')";
const QUIEN = "COALESCE(NULLIF(u.display_name, ''), u.username)";
const ENTRADAS = `SELECT 'entrada' AS clase, id, donor_name AS nombre, type AS tipo, ${MONTO}::float8 AS monto, ${MONEDA} AS moneda, method AS forma, region_name AS region, notes AS notas, created_at, ${CONFIRMADA} AS confirmada, ${SOLA} AS sola, recorded_by AS por, NULL::int AS suscripcion FROM tithes`;
const GASTOS = `SELECT 'gasto' AS clase, id, concepto AS nombre, categoria AS tipo, monto::float8 AS monto, upper(moneda) AS moneda, forma, region, notas, created_at, true AS confirmada, false AS sola, anotado_por AS por, suscripcion_id AS suscripcion FROM gastos`;

async function movimientos(cuales: string, params: unknown[]): Promise<Movimiento[]> {
  const { rows } = await pool.query(
    `SELECT m.clase, m.id, m.nombre, m.tipo, m.monto, m.moneda, m.forma, m.region, m.notas, m.confirmada, m.sola, m.suscripcion, ${DIA("m.created_at")} AS dia, ${QUIEN} AS anoto
       FROM (${ENTRADAS} UNION ALL ${GASTOS}) m LEFT JOIN users u ON u.id = m.por WHERE ${cuales} ORDER BY m.created_at DESC, m.id DESC LIMIT 20000`,
    params,
  );
  return rows.map((r) => ({ ...r, id: Number(r.id), monto: Math.round(Number(r.monto) * 100) / 100, region: r.region || null, notas: r.notas || null, anoto: r.anoto ?? null }));
}

/** Cuántos movimientos hay en total y el día del primero. */
async function anotados(): Promise<Finanzas["anotados"]> {
  const { rows: [r] } = await pool.query(`SELECT count(*)::int AS n, ${DIA("min(t.created_at)")} AS desde FROM (SELECT created_at FROM tithes UNION ALL SELECT created_at FROM gastos) t`);
  return { n: Number(r.n), desde: r.desde ?? null };
}

async function lasFinanzas(f: Fechas) {
  await anotarPagos().catch((err) => console.error("[finanzas] suscripciones:", err));
  const antes = fechasDeAntes(f);
  const todos = await movimientos(`m.created_at >= ($1::date - 1) AND m.created_at < ($2::date + 2) AND ${DIA("m.created_at")} BETWEEN $1::text AND $2::text`, [antes.desde, f.hasta]);
  return armarFinanzas(todos, f, diaDeLaSede(), await movimientos("NOT m.confirmada", []), await lasSuscripciones(), await anotados());
}

const comun = {
  ...CAMPOS,
  dia: z.string().regex(/^20\d\d-\d\d-\d\d$/, "Revisa el día.").refine((d) => leerFechas(d, d, diaDeLaSede()) != null, "El día no puede ser después de hoy."),
};
export const FORMA_DE: Record<Clase, z.ZodType<z.infer<z.ZodObject<typeof comun>> & { tipo: string }>> = {
  entrada: z.object({ ...comun, tipo: z.enum(claves(TIPOS_OFRENDA)) }),
  gasto: z.object({ ...comun, tipo: z.enum(claves(TIPOS_GASTO)) }),
};
/** Al corregir, el momento solo cambia si cambió el día. */
const CUANDO_SI_CAMBIA = (p: string) => `CASE WHEN ${DIA("created_at")} = ${p}::text THEN created_at ELSE ${CUANDO(p)} END`;

export function registerFinanzasRoutes(app: Express) {
  const responder = (hacer: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response) => {
    if (!administra(req)) return res.sendStatus(403);
    res.setHeader("Cache-Control", "no-store");
    try {
      await hacer(req, res);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.issues[0].message });
      console.error("[finanzas]", err);
      res.status(500).json({ message: "No se pudo. Prueba otra vez." });
    }
  };
  const fechas = (req: Request) => leerFechas(req.query.desde, req.query.hasta, diaDeLaSede()) ?? fechasDe("mes", diaDeLaSede());
  const id = (req: Request) => Number(req.params.id) || 0;
  const yo = (req: Request) => (req.user as { id: number }).id;
  /** ¿Ya hay uno igual ese día? Quien no lo vio en la lista suele anotarlo otra vez. */
  const hayIgual = async (clase: Clase, x: { nombre: string; monto: number; moneda: string; dia: string }) =>
    (await movimientos(`m.clase = $1 AND lower(trim(m.nombre)) = lower($2) AND m.monto = $3::float8 AND m.moneda = $4 AND ${DIA("m.created_at")} = $5`, [clase, x.nombre, x.monto, x.moneda, x.dia])).length > 0;
  const listo = (res: Response, rows: unknown[]) => (rows.length ? res.json(rows[0]) : res.status(404).json({ message: "Ese movimiento ya no está." }));

  app.get("/api/admin/finanzas", responder(async (req, res) => res.json(await lasFinanzas(fechas(req)))));

  app.get("/api/admin/finanzas.xlsx", responder(async (req, res) => {
    const x = await lasFinanzas(fechas(req));
    const f = { desde: x.desde, hasta: x.hasta };
    const hojas: HojaExcel[] = [
      { nombre: "Movimientos", columnas: [{ titulo: "Día", ancho: 12 }, { titulo: "Entró o salió", ancho: 14 }, { titulo: "Quién o en qué", ancho: 34 }, { titulo: "Clase", ancho: 20 }, { titulo: "Monto", ancho: 13, tipo: "numero" }, { titulo: "Moneda", ancho: 9 }, { titulo: "Forma", ancho: 15 }, { titulo: "Región", ancho: 20 }, { titulo: "Confirmada", ancho: 12 }, { titulo: "Notas", ancho: 40 }, { titulo: "Lo anotó", ancho: 24 }, { titulo: "Suscripción", ancho: 12 }],
        filas: x.movimientos.map((m) => [m.dia, m.clase === "entrada" ? "Entró" : "Salió", m.nombre, nombreTipo(m.clase, m.tipo), m.monto, m.moneda, nombreForma(m.forma), m.region, m.confirmada ? "Sí" : "No", m.notas, m.sola ? "Llegó con tarjeta" : m.anoto, m.suscripcion ? "Sí" : null]) },
      { nombre: "Resumen", columnas: [{ titulo: "Desde", ancho: 12 }, { titulo: "Hasta", ancho: 12 }, { titulo: "Entró (USD)", ancho: 14, tipo: "numero" }, { titulo: "Salió (USD)", ancho: 14, tipo: "numero" }, { titulo: "Quedó (USD)", ancho: 14, tipo: "numero" }],
        filas: [...x.tramos.map((t, k) => [t.inicio, t.fin, x.entro.valores[k], x.salio.valores[k], Math.round((x.entro.valores[k] - x.salio.valores[k]) * 100) / 100]), [nombreDeFechas(f), "En total", x.entro.total, x.salio.total, Math.round((x.entro.total - x.salio.total) * 100) / 100]] },
      { nombre: "Por clase", columnas: [{ titulo: "Lista", ancho: 24 }, { titulo: "Nombre", ancho: 34 }, { titulo: "USD", ancho: 14, tipo: "numero" }], filas: x.listas.flatMap((l) => l.filas.map((y) => [l.titulo, y.nombre, y.n])) },
      { nombre: "Suscripciones", columnas: [{ titulo: "En qué", ancho: 34 }, { titulo: "Cada cuánto", ancho: 14 }, { titulo: "Monto", ancho: 13, tipo: "numero" }, { titulo: "Moneda", ancho: 9 }, { titulo: "Desde", ancho: 12 }, { titulo: "Hasta", ancho: 14 }, { titulo: "Próximo pago", ancho: 14 }, { titulo: "Pagos anotados", ancho: 14, tipo: "numero" }, { titulo: "Suman", ancho: 13, tipo: "numero" }],
        filas: x.suscripciones.map((s) => [s.nombre, CADA[s.cada], s.monto, s.moneda, s.desde, s.hasta ?? "Sigue", proximoPago(s, x.hoy), s.pagos, s.pagado]) },
    ];
    res.setHeader("Content-Type", TIPO_EXCEL);
    res.setHeader("Content-Disposition", `attachment; filename="finanzas-${x.desde}-a-${x.hasta}.xlsx"`);
    res.send(crearExcel(hojas));
  }));

  app.get("/api/admin/finanzas/constancia", responder(async (req, res) => {
    const nombre = String(req.query.nombre ?? "").trim();
    const ano = /^20\d\d$/.test(String(req.query.ano)) ? Number(req.query.ano) : Number(diaDeLaSede().slice(0, 4));
    const filas = await movimientos(`m.clase = 'entrada' AND m.confirmada AND lower(trim(m.nombre)) = lower($1) AND ${DIA("m.created_at")} BETWEEN $2 AND $3`, [nombre, `${ano}-01-01`, `${ano}-12-31`]);
    const hoja: Constancia = { nombre, ano, hoy: diaDeLaSede(), filas: filas.reverse().map(({ id: cual, dia, tipo, forma, monto, moneda }) => ({ id: cual, dia, tipo, forma, monto, moneda })) };
    res.json(hoja);
  }));

  // ---- lo que entra
  app.post("/api/admin/finanzas/entradas", responder(async (req, res) => {
    const x = FORMA_DE.entrada.parse(req.body);
    if (req.body.otro !== true && (await hayIgual("entrada", x))) return res.json({ repetido: true });
    const { rows } = await pool.query(
      `INSERT INTO tithes (donor_name, amount, currency, type, method, region_name, notes, recorded_by, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, ${CUANDO("$9")}) RETURNING id`,
      [x.nombre, String(x.monto), x.moneda, x.tipo, x.forma, x.region, x.notas, yo(req), x.dia],
    );
    res.status(201).json(rows[0]);
  }));
  app.patch("/api/admin/finanzas/entradas/:id", responder(async (req, res) => {
    const x = FORMA_DE.entrada.parse(req.body);
    // lo que llegó con tarjeta conserva su monto, su moneda, su forma y su día
    const { rows } = await pool.query(
      `UPDATE tithes SET donor_name = $2, type = $3, region_name = $4, notes = $5,
              amount = CASE WHEN ${SOLA} THEN amount ELSE $6 END, currency = CASE WHEN ${SOLA} THEN currency ELSE $7 END,
              method = CASE WHEN ${SOLA} THEN method ELSE $8 END, created_at = CASE WHEN ${SOLA} THEN created_at ELSE ${CUANDO_SI_CAMBIA("$9")} END
        WHERE id = $1 RETURNING id`,
      [id(req), x.nombre, x.tipo, x.region, x.notas, String(x.monto), x.moneda, x.forma, x.dia],
    );
    listo(res, rows);
  }));
  app.post("/api/admin/finanzas/entradas/:id/confirmar", responder(async (req, res) => {
    const { rows } = await pool.query(`UPDATE tithes SET recorded_by = $2 WHERE id = $1 AND NOT ${CONFIRMADA} RETURNING id`, [id(req), yo(req)]);
    listo(res, rows);
  }));
  app.delete("/api/admin/finanzas/entradas/:id", responder(async (req, res) => {
    listo(res, (await pool.query("DELETE FROM tithes WHERE id = $1 RETURNING id", [id(req)])).rows);
  }));

  // ---- lo que sale
  app.post("/api/admin/finanzas/gastos", responder(async (req, res) => {
    const x = FORMA_DE.gasto.parse(req.body);
    if (req.body.otro !== true && (await hayIgual("gasto", x))) return res.json({ repetido: true });
    const { rows } = await pool.query(
      `INSERT INTO gastos (concepto, categoria, monto, moneda, forma, region, notas, anotado_por, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, ${CUANDO("$9")}) RETURNING id`,
      [x.nombre, x.tipo, x.monto, x.moneda, x.forma, x.region, x.notas, yo(req), x.dia],
    );
    res.status(201).json(rows[0]);
  }));
  app.patch("/api/admin/finanzas/gastos/:id", responder(async (req, res) => {
    const x = FORMA_DE.gasto.parse(req.body);
    const { rows } = await pool.query(
      `UPDATE gastos SET concepto = $2, categoria = $3, monto = $4, moneda = $5, forma = $6, region = $7, notas = $8, created_at = ${CUANDO_SI_CAMBIA("$9")} WHERE id = $1 RETURNING id`,
      [id(req), x.nombre, x.tipo, x.monto, x.moneda, x.forma, x.region, x.notas, x.dia],
    );
    listo(res, rows);
  }));
  app.delete("/api/admin/finanzas/gastos/:id", responder(async (req, res) => {
    listo(res, (await pool.query("DELETE FROM gastos WHERE id = $1 RETURNING id", [id(req)])).rows);
  }));

  // ---- lo que se paga cada mes o cada año
  app.post("/api/admin/finanzas/suscripciones", responder(async (req, res) => {
    res.status(201).json(await crearSuscripcion(FORMA_SUSCRIPCION.parse(req.body), yo(req), Number(req.body.gasto) || 0));
  }));
  app.patch("/api/admin/finanzas/suscripciones/:id", responder(async (req, res) => {
    listo(res, (await cambiarSuscripcion(id(req), FORMA_SUSCRIPCION.parse(req.body), req.body.todos === true)) ? [{ id: id(req) }] : []);
  }));
  app.delete("/api/admin/finanzas/suscripciones/:id", responder(async (req, res) => {
    listo(res, (await borrarSuscripcion(id(req))) ? [{ id: id(req) }] : []);
  }));
}
