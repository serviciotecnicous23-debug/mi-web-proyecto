/**
 * Los guiones de la Cabina (shared/cabina-guion.ts), en /api/radio/cabina/guiones. Cada persona ve solo los suyos.
 *
 * El aparato inventa la clave del guion y lo manda entero con la versión de la que partió: así se puede empezar uno sin señal,
 * mandarlo dos veces sin que se duplique y saber si otro aparato lo cambió mientras tanto (409, con lo que hay guardado).
 */
import type { Express, Request, Response } from "express";
import { LIMITES_GUION, guionRecibido, marcasValidas, type Marca } from "@shared/cabina-guion";
import { avisarCabina, equipoQueManda, esDeLaCabina } from "./cabina-en-vivo";
import { pool } from "./db";
import { enMs } from "./visitas";

export const CABINA_GUIONES_SQL = `
CREATE TABLE IF NOT EXISTS "radio_guiones" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL,
  "clave" text NOT NULL,
  "titulo" text NOT NULL DEFAULT '',
  "fecha" text,
  "texto" text NOT NULL DEFAULT '',
  "marcas" jsonb NOT NULL DEFAULT '[]',
  "lugar" integer NOT NULL DEFAULT 0,
  "version" integer NOT NULL DEFAULT 1,
  "creado_at" timestamp NOT NULL DEFAULT now(),
  "actualizado_at" timestamp NOT NULL DEFAULT now(),
  "borrado_at" timestamp,
  UNIQUE ("user_id", "clave")
);
`;

export type GuionGuardado = { clave: string; titulo: string; fecha: string | null; texto: string; marcas: Marca[]; lugar: number; version: number; actualizado: number };
export type GuionDeLista = Pick<GuionGuardado, "clave" | "titulo" | "fecha" | "version" | "actualizado"> & { empieza: string; letras: number };

const ENTERO = `clave, titulo, fecha, texto, marcas, lugar, version, ${enMs("actualizado_at")} AS actualizado`;
const DE_LISTA = `clave, titulo, fecha, version, ${enMs("actualizado_at")} AS actualizado, left(texto, 160) AS empieza, length(texto) AS letras`;
const claveDe = (req: Request) => (/^[a-z0-9]{8,32}$/i.test(String(req.params.clave)) ? String(req.params.clave) : null);

export function registrarGuionesDeCabina(app: Express) {
  const base = "/api/radio/cabina/guiones";
  const ruta = (que: string, hacer: (req: Request, res: Response, yo: number, clave: string) => Promise<unknown>) => async (req: Request, res: Response) => {
    if (!esDeLaCabina(req)) return res.sendStatus(req.isAuthenticated() ? 403 : 401);
    const clave = req.params.clave === undefined ? "" : claveDe(req);
    if (clave === null) return res.status(400).json({ message: "Ese guion no existe." });
    res.setHeader("Cache-Control", "no-store");
    try {
      await hacer(req, res, req.user!.id, clave);
    } catch (err) {
      console.error(`[guiones] ${que}:`, err);
      if (!res.headersSent) res.status(500).json({ message: "No se pudo. Prueba otra vez en un momento." });
    }
  };
  const elGuion = async (yo: number, clave: string): Promise<(GuionGuardado & { borrado: boolean }) | undefined> =>
    (await pool.query(`SELECT ${ENTERO}, borrado_at IS NOT NULL AS borrado FROM radio_guiones WHERE user_id = $1 AND clave = $2`, [yo, clave])).rows[0];

  app.get(base, ruta("leer la lista", async (_req, res, yo) => {
    const { rows } = await pool.query(`SELECT ${DE_LISTA} FROM radio_guiones WHERE user_id = $1 AND borrado_at IS NULL ORDER BY actualizado_at DESC LIMIT $2`, [yo, LIMITES_GUION.guiones]);
    res.json(rows satisfies GuionDeLista[]);
    // (lo borrado se puede recuperar un mes)
    pool.query(`DELETE FROM radio_guiones WHERE borrado_at < now() - interval '30 days'`).catch((err) => console.error("[guiones] limpiar:", err));
  }));

  app.get(`${base}/:clave`, ruta("leer un guion", async (_req, res, yo, clave) => {
    const g = await elGuion(yo, clave);
    if (!g || g.borrado) return res.status(404).json({ message: "Ese guion ya no está." });
    res.json(g);
  }));

  app.put(`${base}/:clave`, ruta("guardar un guion", async (req, res, yo, clave) => {
    const g = guionRecibido(req.body);
    if (typeof g === "string") return res.status(400).json({ message: g });
    const partio = Number.isInteger(req.body.version) ? (req.body.version as number) : 0;
    const datos = [yo, clave, g.titulo, g.fecha, g.texto, JSON.stringify(g.marcas), g.lugar];
    if (!partio) {
      const { rows: [{ cuantos }] } = await pool.query(`SELECT count(*)::int AS cuantos FROM radio_guiones WHERE user_id = $1 AND borrado_at IS NULL`, [yo]);
      if (cuantos >= LIMITES_GUION.guiones) return res.status(400).json({ message: "Ya tienes muchos guiones. Borra alguno viejo." });
    }
    const { rows: [queda] } = partio
      ? await pool.query(
          `UPDATE radio_guiones SET titulo = $3, fecha = $4, texto = $5, marcas = $6::jsonb, lugar = $7, version = version + 1, actualizado_at = now()
           WHERE user_id = $1 AND clave = $2 AND version = $8 AND borrado_at IS NULL RETURNING version, ${enMs("actualizado_at")} AS actualizado`,
          [...datos, partio],
        )
      : await pool.query(
          `INSERT INTO radio_guiones (user_id, clave, titulo, fecha, texto, marcas, lugar) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
           ON CONFLICT (user_id, clave) DO NOTHING RETURNING version, ${enMs("actualizado_at")} AS actualizado`,
          datos,
        );
    if (queda) {
      avisarCabina("guion", { clave, version: queda.version }, { a: yo, menos: equipoQueManda(req) });
      return res.json(queda);
    }
    const hay = await elGuion(yo, clave);
    if (!hay || hay.borrado) return res.status(404).json({ message: "Ese guion se borró en otro aparato." });
    // (la respuesta de antes se perdió y se manda otra vez lo mismo: ya está guardado. La base cambia el orden de las claves de las marcas)
    if (hay.texto === g.texto && hay.titulo === g.titulo && hay.fecha === g.fecha && JSON.stringify(marcasValidas(hay.marcas, hay.texto)) === JSON.stringify(g.marcas)) return res.json({ version: hay.version, actualizado: hay.actualizado });
    res.status(409).json({ message: "Este guion cambió en otro aparato.", guion: hay });
  }));

  // Por dónde va la lectura: se guarda aparte, sin contar como un cambio del guion.
  app.put(`${base}/:clave/lugar`, ruta("guardar el lugar", async (req, res, yo, clave) => {
    const lugar = Number.isInteger(req.body?.lugar) && req.body.lugar >= 0 ? Math.min(req.body.lugar, LIMITES_GUION.texto) : 0;
    await pool.query(`UPDATE radio_guiones SET lugar = $3 WHERE user_id = $1 AND clave = $2`, [yo, clave, lugar]);
    res.status(204).end();
  }));

  const borrar = (si: boolean) => ruta(si ? "borrar un guion" : "recuperar un guion", async (req, res, yo, clave) => {
    await pool.query(`UPDATE radio_guiones SET borrado_at = ${si ? "now()" : "NULL"} WHERE user_id = $1 AND clave = $2`, [yo, clave]);
    avisarCabina("guiones", {}, { a: yo, menos: equipoQueManda(req) });
    res.status(204).end();
  });
  app.delete(`${base}/:clave`, borrar(true));
  app.post(`${base}/:clave/recuperar`, borrar(false));
}
