// Para la vista previa de un grupo compartido con su enlace (/grupos?grupo=, 26-dic-2026): lo busca server/static.ts y lo
// escribe server/seo.ts (metaDeGrupo). Solo los activos, con lo mismo que la página muestra a cualquiera. De quien lo
// dirige va su nombre, nunca su correo (algunas cuentas viejas tienen el correo como usuario).
import { pool } from "./db";
import type { GrupoCompartido } from "./seo";

export async function grupoCompartido(id: number): Promise<GrupoCompartido | null> {
  const { rows } = await pool.query(
    `SELECT g.id, g.name, g.description, g.meeting_day, g.meeting_time, g.meeting_location, g.meeting_url, u.display_name, u.username
       FROM small_groups g LEFT JOIN users u ON u.id = g.leader_id
      WHERE g.id = $1 AND g.is_active`,
    [id],
  );
  const r = rows[0];
  if (!r) return null;
  const usuario = String(r.username ?? "");
  const dia = r.meeting_day == null ? null : Number(r.meeting_day);
  return {
    id: Number(r.id),
    nombre: String(r.name ?? ""),
    lider: String(r.display_name ?? "").trim() || (usuario.includes("@") ? "" : usuario),
    dia: dia != null && Number.isInteger(dia) && dia >= 0 && dia <= 6 ? dia : null,
    hora: r.meeting_time ? String(r.meeting_time) : null,
    lugar: String(r.meeting_location ?? ""),
    porInternet: !r.meeting_location && !!r.meeting_url,
    texto: String(r.description ?? ""),
  };
}
