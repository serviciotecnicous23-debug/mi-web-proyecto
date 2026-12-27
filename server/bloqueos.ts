// Bloquear a una persona en toda la web (25-dic-2026): deja de poder escribirte y pedirte amistad, y ninguna de las dos ve
// lo que publica la otra. Es la misma lista de Jerusalén en línea (tabla user_blocks, server/jerusalen.ts). Google Play lo
// exige en una aplicación donde las personas se escriben entre sí.
import type { Express, Request, Response } from "express";
import { z } from "zod";
import { administraWeb } from "@shared/roles";
import { nombrePublico } from "@shared/alias";
import { pool } from "./db";

const TOPE = 500;
const PERSONA = z.object({ userId: z.number().int().positive() });

/** Con quiénes no se cruza una persona. Quien administra la web sigue viendo a quien lo bloqueó, para poder moderar. */
export async function apartadosDe(quien: { id: number; role: string } | undefined | null): Promise<ReadonlySet<number>> {
  if (!quien) return new Set();
  const { rows } = await pool.query(
    `SELECT CASE WHEN blocker_id = $1 THEN blocked_id ELSE blocker_id END AS id FROM user_blocks WHERE blocker_id = $1 OR (blocked_id = $1 AND NOT $2::boolean)`,
    [quien.id, administraWeb(quien.role)],
  );
  return new Set(rows.map((r) => Number(r.id)));
}

/** Una lista sin lo de las personas bloqueadas. `autor` dice de quién es cada cosa. */
export async function sinApartados<T>(req: Request, lista: T[], autor: (x: T) => number | null | undefined): Promise<T[]> {
  if (!lista.length || !req.isAuthenticated()) return lista;
  const fuera = await apartadosDe(req.user);
  return fuera.size ? lista.filter((x) => !fuera.has(Number(autor(x)))) : lista;
}

/** Entre dos personas: «yo» si la bloqueé, «ella» si me bloqueó, o null. */
export async function bloqueoEntre(yo: number, otra: number): Promise<"yo" | "ella" | null> {
  const { rows } = await pool.query(`SELECT blocker_id FROM user_blocks WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1)`, [yo, otra]);
  if (!rows.length) return null;
  return rows.some((r) => Number(r.blocker_id) === yo) ? "yo" : "ella";
}
/** Lo que se le contesta a quien quiere escribirle o pedirle amistad. A quien fue bloqueado no se le dice que lo está. */
export const avisoDeBloqueo = (b: "yo" | "ella") => (b === "yo" ? "Bloqueaste a esta persona. Desbloquéala para escribirle." : "Ahora no puedes escribirle a esta persona.");

const conCuenta = (req: Request, res: Response): number | null => {
  if (req.isAuthenticated()) return req.user!.id;
  res.status(401).json({ message: "Inicia sesión para hacer esto." });
  return null;
};

export function registerBloqueosRoutes(app: Express) {
  app.get("/api/bloqueos", async (req, res) => {
    const yo = conCuenta(req, res);
    if (yo === null) return;
    const { rows } = await pool.query(
      `SELECT u.id, u.display_name, u.username, u.avatar_url AS foto FROM user_blocks b JOIN users u ON u.id = b.blocked_id WHERE b.blocker_id = $1 ORDER BY b.created_at DESC`,
      [yo],
    );
    // cada persona con el nombre que ven los demás: si no puso nombre y su usuario es un correo, su alias
    res.json(rows.map((r) => ({ id: Number(r.id), nombre: nombrePublico({ id: r.id, displayName: r.display_name, username: r.username }), foto: r.foto })));
  });

  app.post("/api/bloqueos", async (req, res) => {
    const yo = conCuenta(req, res);
    if (yo === null) return;
    const datos = PERSONA.safeParse(req.body);
    if (!datos.success) return res.status(400).json({ message: "Falta a quién bloquear." });
    const { userId } = datos.data;
    if (userId === yo) return res.status(400).json({ message: "No puedes bloquearte a ti." });
    const { rows } = await pool.query(`SELECT (SELECT count(*)::int FROM users WHERE id = $2) AS existe, (SELECT count(*)::int FROM user_blocks WHERE blocker_id = $1) AS van`, [yo, userId]);
    if (!rows[0].existe) return res.status(404).json({ message: "Esa cuenta ya no existe." });
    if (rows[0].van >= TOPE) return res.status(400).json({ message: "Ya tienes muchas personas bloqueadas. Desbloquea a alguna primero." });
    await pool.query(`INSERT INTO user_blocks (blocker_id, blocked_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [yo, userId]);
    // dejan de ser amigos, y se retira la solicitud si había una
    await pool.query(`DELETE FROM friendships WHERE (requester_id = $1 AND addressee_id = $2) OR (requester_id = $2 AND addressee_id = $1)`, [yo, userId]);
    res.status(201).json({ ok: true });
  });

  app.delete("/api/bloqueos/:userId", async (req, res) => {
    const yo = conCuenta(req, res);
    if (yo === null) return;
    await pool.query(`DELETE FROM user_blocks WHERE blocker_id = $1 AND blocked_id = $2`, [yo, Number(req.params.userId) || 0]);
    res.json({ ok: true });
  });
}
