/**
 * Los avisos del panel (Comunidad → Avisos): a cuántos llega cada grupo, mandarlo y los que ya salieron, con cuántas personas
 * los vieron. No hay tabla nueva: un aviso es una notificación por persona (la campana), con `type = 'aviso_ministerio'`.
 */
import type { Express, Request } from "express";
import { administraWeb } from "@shared/roles";
import { leerAviso, type Alcance, type AlcanceAvisos, type AQuien, type AvisoEnviado } from "@shared/avisos-panel";
import { SEGUNDOS, isoDe } from "./admin-resumen";
import { pool } from "./db";
import { isPushConfigured, sendPushToMany } from "./push";
import { storage } from "./storage";

const TIPO = "aviso_ministerio";
const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);

/** Quiénes son, en SQL sobre `users u`; $1 es el rol o el país. */
const GRUPO = {
  todos: "u.is_active",
  alumnos: "u.is_active AND EXISTS (SELECT 1 FROM academia_materias m WHERE m.user_id = u.id)",
  rol: "u.is_active AND u.role = $1",
  pais: "u.is_active AND u.country = $1",
};
function quienes(a: AQuien): { donde: string; dato: string[] } {
  if (a === "todos" || a === "alumnos") return { donde: GRUPO[a], dato: [] };
  const corte = a.indexOf(":");
  return { donde: a.startsWith("rol:") ? GRUPO.rol : GRUPO.pais, dato: [a.slice(corte + 1)] };
}

const CUENTAS = `count(*)::int AS personas, (count(*) FILTER (WHERE EXISTS (SELECT 1 FROM push_subscriptions s WHERE s.user_id = u.id)))::int AS con`;
const alcance = (r: any): Alcance => ({ personas: Number(r?.personas ?? 0), conAvisos: isPushConfigured ? Number(r?.con ?? 0) : 0 });

/** Al teléfono de quien encendió los avisos, sin hacer esperar a quien lo mandó. */
async function alTelefono(ids: number[], titulo: string, texto: string, ruta: string): Promise<void> {
  if (!isPushConfigured) return;
  try {
    const de = new Set(ids);
    const subs = (await storage.getAllPushSubscriptions()).filter((s) => de.has(s.userId)).map((s) => ({ id: s.id, subscription: { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } } }));
    const vencidas = await sendPushToMany(subs, { title: titulo, body: texto, url: ruta || "/", icon: "/icons/icon-192.png?v=6" });
    if (vencidas.length) await storage.deletePushSubscriptionsByIds(vencidas);
  } catch (err) {
    console.error("[avisos] al teléfono:", err);
  }
}

type AvisoSuelto = { tipo: string; titulo: string; texto: string; ruta: string };
/** Un aviso a una sola persona: a su campana y, si encendió los avisos, a su teléfono. */
export async function avisarPersona(userId: number, { tipo, titulo, texto, ruta }: AvisoSuelto): Promise<void> {
  await storage.createNotification({ userId, type: tipo, title: titulo, content: texto, link: ruta });
  void alTelefono([userId], titulo, texto, ruta);
}
/** Un aviso a todas las cuentas activas. Devuelve a cuántas. */
export async function avisarATodos({ tipo, titulo, texto, ruta }: AvisoSuelto): Promise<number> {
  const { rows } = await pool.query(`INSERT INTO notifications (user_id, type, title, content, link) SELECT u.id, $1, $2, $3, $4 FROM users u WHERE ${GRUPO.todos} RETURNING user_id`, [tipo, titulo, texto, ruta]);
  void alTelefono(rows.map((r) => Number(r.user_id)), titulo, texto, ruta);
  return rows.length;
}

export function registerAvisosPanelRoutes(app: Express) {
  app.get("/api/admin/avisos/alcance", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const [todos, alumnos, roles, paises] = await Promise.all([
      pool.query(`SELECT ${CUENTAS} FROM users u WHERE ${GRUPO.todos}`),
      pool.query(`SELECT ${CUENTAS} FROM users u WHERE ${GRUPO.alumnos}`),
      pool.query(`SELECT u.role AS clave, ${CUENTAS} FROM users u WHERE ${GRUPO.todos} GROUP BY 1`),
      pool.query(`SELECT u.country AS clave, ${CUENTAS} FROM users u WHERE ${GRUPO.todos} AND u.country <> '' GROUP BY 1`),
    ]);
    const porClave = (rows: any[]) => Object.fromEntries(rows.map((r) => [r.clave, alcance(r)]));
    const datos: AlcanceAvisos = { todos: alcance(todos.rows[0]), alumnos: alcance(alumnos.rows[0]), roles: porClave(roles.rows), paises: porClave(paises.rows) };
    res.json(datos);
  });

  /** Los que ya salieron: a cuántas personas y cuántas los vieron. (Se insertan juntos: comparten el instante.) */
  app.get("/api/admin/avisos", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const { rows } = await pool.query(
      `SELECT title, content, link, ${SEGUNDOS("created_at")} AS seg, count(*)::int AS personas, (count(*) FILTER (WHERE is_read))::int AS vistos
         FROM notifications WHERE type = $1 GROUP BY title, content, link, created_at ORDER BY created_at DESC LIMIT 20`,
      [TIPO],
    );
    res.json(rows.map((r): AvisoEnviado => ({ titulo: r.title, texto: r.content, ruta: r.link ?? "", cuando: isoDe(r.seg), personas: r.personas, vistos: r.vistos })));
  });

  app.post("/api/admin/avisos", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const aviso = leerAviso(req.body);
    if (typeof aviso === "string") return res.status(400).json({ message: aviso });
    const { titulo, texto, ruta, aQuien } = aviso;
    // El mismo aviso dos veces seguidas es un doble toque, no otro aviso.
    const repetido = await pool.query(`SELECT 1 FROM notifications WHERE type = $1 AND title = $2 AND content = $3 AND created_at > now() - interval '10 minutes' LIMIT 1`, [TIPO, titulo, texto]);
    if (repetido.rows.length) return res.status(409).json({ message: "Ese mismo aviso salió hace un momento." });
    const { donde, dato } = quienes(aQuien);
    const n = dato.length;
    const { rows } = await pool.query(
      `INSERT INTO notifications (user_id, type, title, content, link) SELECT u.id, $${n + 1}, $${n + 2}, $${n + 3}, $${n + 4} FROM users u WHERE ${donde} RETURNING user_id`,
      [...dato, TIPO, titulo, texto, ruta || null],
    );
    if (!rows.length) return res.status(409).json({ message: "En ese grupo no hay nadie todavía." });
    void alTelefono(rows.map((r) => Number(r.user_id)), titulo, texto, ruta);
    res.json({ personas: rows.length });
  });
}
