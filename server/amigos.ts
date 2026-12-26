// Amigos (26-dic-2026): lo que la página /amigos pide además de lo de siempre (/api/friends…).
// - Las solicitudes que mandé y siguen esperando, para poder cancelarlas.
// - «Quizás conozcas»: personas que comparten contigo un grupo pequeño o la iglesia; nunca alguien con quien ya
//   hay una amistad, una solicitud (en cualquier sentido) o una que se rechazó, ni cuentas en revisión o apagadas.
// - El nombre que se muestra en los avisos: nunca el correo (algunas cuentas viejas lo tienen como usuario).
import { pool } from "./db";

export type PersonaAmiga = { id: number; username: string; displayName: string | null; avatarUrl: string | null };

const persona = (r: any): PersonaAmiga => ({
  id: Number(r.uid),
  username: r.username,
  displayName: r.display_name ?? null,
  avatarUrl: r.avatar_url ?? null,
});

export async function solicitudesEnviadas(yo: number) {
  const { rows } = await pool.query(
    `SELECT f.id, f.created_at, u.id AS uid, u.username, u.display_name, u.avatar_url
       FROM friendships f JOIN users u ON u.id = f.addressee_id AND u.is_active
      WHERE f.requester_id = $1 AND f.status = 'pending'
      ORDER BY f.created_at DESC
      LIMIT 50`,
    [yo],
  );
  return rows.map((r) => ({ id: Number(r.id), createdAt: r.created_at, addressee: persona(r) }));
}

export type Sugerencia = PersonaAmiga & { grupo: string | null; iglesia: boolean };

export async function sugerenciasDeAmistad(yo: number, cuantas = 12): Promise<Sugerencia[]> {
  const { rows } = await pool.query(
    `WITH por_grupo AS (
        SELECT m.user_id AS id, MIN(g.name) AS grupo
          FROM small_group_members m
          JOIN small_groups g ON g.id = m.group_id AND g.is_active
         WHERE m.user_id <> $1
           AND m.group_id IN (SELECT group_id FROM small_group_members WHERE user_id = $1)
         GROUP BY m.user_id
      ),
      por_iglesia AS (
        SELECT u.id FROM users u JOIN users yo ON yo.id = $1
         WHERE yo.church_id IS NOT NULL AND u.church_id = yo.church_id AND u.id <> $1
      )
      SELECT u.id AS uid, u.username, u.display_name, u.avatar_url, pg.grupo, (pi.id IS NOT NULL) AS iglesia
        FROM users u
        LEFT JOIN por_grupo pg ON pg.id = u.id
        LEFT JOIN por_iglesia pi ON pi.id = u.id
       WHERE (pg.id IS NOT NULL OR pi.id IS NOT NULL)
         AND u.is_active AND NOT u.pendiente_revision
         AND NOT EXISTS (
           SELECT 1 FROM friendships f
            WHERE (f.requester_id = $1 AND f.addressee_id = u.id) OR (f.requester_id = u.id AND f.addressee_id = $1)
         )
       ORDER BY (pg.id IS NOT NULL) DESC, u.display_name NULLS LAST, u.id
       LIMIT $2`,
    [yo, cuantas],
  );
  return rows.map((r) => ({ ...persona(r), grupo: r.grupo ?? null, iglesia: !!r.iglesia }));
}

/** El nombre para un aviso: el que la persona escribió, o su usuario si no es un correo. */
export function nombreParaAviso(u: { displayName?: string | null; username: string }): string {
  const nombre = u.displayName?.trim();
  if (nombre) return nombre;
  return u.username.includes("@") ? "Un hermano de la comunidad" : u.username;
}
