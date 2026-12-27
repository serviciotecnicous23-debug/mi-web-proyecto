// Para la vista previa de un evento compartido con su enlace (/eventos?ver=, 26-dic-2026): lo busca server/static.ts y lo
// escribe server/seo.ts (metaDeEvento). Solo los publicados: un borrador no se deja ver por fuera del panel.
import { pool } from "./db";
import type { EventoCompartido } from "./seo";

export async function eventoCompartido(id: number): Promise<EventoCompartido | null> {
  // la fecha se guarda sin zona (en UTC): «AT TIME ZONE 'UTC'» la devuelve como un instante, sea cual sea la hora del servidor
  const { rows } = await pool.query(
    `SELECT id, title, description, (event_date AT TIME ZONE 'UTC') AS fecha, location, image_url
       FROM events WHERE id = $1 AND is_published`,
    [id],
  );
  const r = rows[0];
  if (!r) return null;
  const fecha = new Date(r.fecha);
  if (Number.isNaN(fecha.getTime())) return null;
  return {
    id: Number(r.id),
    titulo: String(r.title ?? ""),
    fecha,
    lugar: String(r.location ?? ""),
    texto: String(r.description ?? ""),
    foto: r.image_url ? String(r.image_url) : null,
  };
}
