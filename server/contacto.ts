/**
 * Contestar desde el panel los mensajes del formulario de contacto (Comunidad → Mensajes, 25-dic-2026). La respuesta sale por
 * correo con el dibujo de la web y queda guardada con el mensaje: quién contestó, qué y cuándo.
 */
import type { Express, Request } from "express";
import { ASUNTOS_PARA_QUIEN_ESCRIBE, TOPE_RESPUESTA, type RespuestaContacto } from "@shared/contacto";
import { motivoDelFallo } from "@shared/correos";
import { administraWeb } from "@shared/roles";
import { SEGUNDOS, isoDe } from "./admin-resumen";
import { pool } from "./db";
import { isEmailConfigured, sendContactReplyEmail } from "./email";

/** (La respuesta se va con el mensaje; si se borra la cuenta de quien contestó, queda sin su nombre.) */
export const CONTACTO_SQL = `
CREATE TABLE IF NOT EXISTS "contacto_respuestas" (
  "id" serial PRIMARY KEY,
  "message_id" integer NOT NULL REFERENCES "messages"("id") ON DELETE CASCADE,
  "autor_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "texto" text NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "contacto_respuestas_mensaje" ON "contacto_respuestas" ("message_id");
`;

const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);

export function registerContactoRoutes(app: Express) {
  app.get("/api/admin/messages/respuestas", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const { rows } = await pool.query(
      `SELECT r.id, r.message_id, r.texto, ${SEGUNDOS("r.created_at")} AS seg, COALESCE(NULLIF(u.display_name, ''), u.username) AS quien
         FROM contacto_respuestas r LEFT JOIN users u ON u.id = r.autor_id ORDER BY r.id`,
    );
    res.json(rows.map((r): RespuestaContacto => ({ id: r.id, mensaje: r.message_id, texto: r.texto, quien: r.quien, cuando: isoDe(r.seg) })));
  });

  app.post("/api/admin/messages/:id/responder", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const id = Number(req.params.id);
    const texto = String(req.body?.texto ?? "").replace(/\r/g, "").trim();
    if (!Number.isInteger(id)) return res.sendStatus(404);
    if (texto.length < 2) return res.status(400).json({ message: "Escribe tu respuesta." });
    if (texto.length > TOPE_RESPUESTA) return res.status(400).json({ message: `La respuesta es muy larga: hasta ${TOPE_RESPUESTA} letras.` });
    if (!isEmailConfigured) return res.status(503).json({ message: "El correo de la web no está conectado. Contéstale desde tu correo." });
    const { rows } = await pool.query(`SELECT name, email, subject, content FROM messages WHERE id = $1`, [id]);
    const m = rows[0];
    if (!m) return res.status(404).json({ message: "Ese mensaje ya no está." });
    // Se guarda solo si el correo salió: aquí se espera a saberlo.
    const error = await new Promise<string | null>((listo) => sendContactReplyEmail(m.email, { nombre: m.name, asunto: ASUNTOS_PARA_QUIEN_ESCRIBE[m.subject] ?? "Tu mensaje", texto, original: m.content }, listo));
    if (error) return res.status(502).json({ message: /quota/.test(error) ? `${motivoDelFallo(error)} También puedes contestarle desde tu correo.` : "El correo no salió. Prueba otra vez o contéstale desde tu correo." });
    await pool.query(`INSERT INTO contacto_respuestas (message_id, autor_id, texto) VALUES ($1, $2, $3)`, [id, req.user!.id, texto]);
    await pool.query(`UPDATE messages SET is_read = true WHERE id = $1`, [id]);
    res.json({ ok: true });
  });
}
