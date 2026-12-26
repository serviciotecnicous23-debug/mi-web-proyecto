// Varios cambios de la base que valen juntos o no vale ninguno.
import type { PoolClient } from "pg";
import { pool } from "./db";

export async function deUnaVez<T>(hacer: (c: PoolClient) => Promise<T>): Promise<T> {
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
