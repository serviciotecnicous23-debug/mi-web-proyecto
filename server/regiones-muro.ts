// El muro de las regiones: las reacciones, la encuesta y lo de quien mira llegan con la lista de publicaciones, en tres
// consultas para toda la página. Antes la página hacía tres pedidos por cada publicación, y con unas cuarenta se acababa el
// cupo por minuto de la persona (la web entera dejaba de responderle).
import { pool } from "./db";

export type ReaccionesDe = { tipo: string; cuantas: number; mia: boolean }[];
export type EncuestaDe = { pregunta: string; opciones: { id: number; texto: string; votos: number }[]; miVoto: number | null };

export async function conReaccionesYEncuesta<T extends { id: number }>(posts: T[], userId: number | null) {
  if (!posts.length) return [];
  const ids = posts.map((p) => p.id);
  const [reacciones, opciones] = await Promise.all([
    pool.query<{ post_id: number; tipo: string; cuantas: number; mia: boolean }>(
      `SELECT post_id, reaction_type AS tipo, count(*)::int AS cuantas, COALESCE(bool_or(user_id = $2), false) AS mia
         FROM region_post_reactions WHERE post_id = ANY($1::int[]) GROUP BY post_id, reaction_type`,
      [ids, userId],
    ),
    pool.query<{ post_id: number; pregunta: string; id: number; texto: string; votos: number; mio: boolean }>(
      `SELECT e.post_id, e.question AS pregunta, o.id, o.option_text AS texto, count(v.id)::int AS votos,
              COALESCE(bool_or(v.user_id = $2), false) AS mio
         FROM region_post_polls e
         JOIN region_post_poll_options o ON o.poll_id = e.id
         LEFT JOIN region_post_poll_votes v ON v.option_id = o.id
        WHERE e.id IN (SELECT min(id) FROM region_post_polls WHERE post_id = ANY($1::int[]) GROUP BY post_id)
        GROUP BY e.post_id, e.question, o.id, o.option_text, o.sort_order
        ORDER BY e.post_id, o.sort_order, o.id`,
      [ids, userId],
    ),
  ]);
  const deReacciones = new Map<number, ReaccionesDe>();
  for (const { post_id, ...r } of reacciones.rows) deReacciones.set(post_id, [...(deReacciones.get(post_id) ?? []), r]);
  const deEncuesta = new Map<number, EncuestaDe>();
  for (const { post_id, pregunta, mio, ...o } of opciones.rows) {
    const e = deEncuesta.get(post_id) ?? { pregunta, opciones: [], miVoto: null };
    e.opciones.push(o);
    if (mio) e.miVoto = o.id;
    deEncuesta.set(post_id, e);
  }
  return posts.map((p) => ({ ...p, reacciones: deReacciones.get(p.id) ?? [], encuesta: deEncuesta.get(p.id) ?? null }));
}
