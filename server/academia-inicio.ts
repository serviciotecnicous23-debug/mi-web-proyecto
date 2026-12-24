/**
 * El siguiente paso de una persona en la academia, en una sola consulta pequeña (24-dic-2026): lo usa «Hoy», el inicio
 * de la web, para llevarla de una vez a inscribirse, a elegir su materia o a la lección en la que quedó. El salón usa
 * /api/academia/estado, que trae el catálogo entero.
 */
import type { Express } from "express";
import { pool } from "./db";
import { alumnoDe } from "./academia-comun";
import { inicioCon } from "@shared/academia-inicio";
import type { InicioAcademia } from "@shared/academia-base";

export async function inicioDe(userId: number): Promise<InicioAcademia> {
  const [{ rows: [alumno] }, { rows: materias }, { rows: vistas }] = await Promise.all([
    pool.query(
      `SELECT a.matricula, i.user_id IS NOT NULL AS ficha
         FROM (SELECT $1::int AS user_id) u
         LEFT JOIN academia_alumnos a ON a.user_id = u.user_id
         LEFT JOIN academia_inscripciones i ON i.user_id = u.user_id`,
      [userId],
    ),
    pool.query(`SELECT materia_id, estado, inicio_at FROM academia_materias WHERE user_id = $1`, [userId]),
    pool.query(`SELECT leccion_id, vista_at, completada_at FROM academia_lecciones WHERE user_id = $1`, [userId]),
  ]);
  return inicioCon({ matricula: alumno?.matricula ?? null, ficha: !!alumno?.ficha, materias, vistas });
}

export function registerAcademiaInicioRoutes(app: Express) {
  app.get("/api/academia/inicio", async (req, res) => {
    try {
      const a = await alumnoDe(req, res);
      if (!a) return;
      res.setHeader("Cache-Control", "no-store");
      res.json(await inicioDe(a.userId));
    } catch (err) {
      console.error("[academia] inicio:", err);
      res.sendStatus(500);
    }
  });
}
