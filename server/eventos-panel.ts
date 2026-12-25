/** Los eventos en el panel (Sitio → Eventos): cuántos dijeron que van a cada uno; y las fechas escritas con la hora de la sede. */
import type { Express, Request } from "express";
import type { AsistenciaEventos } from "@shared/eventos-panel";
import { administraWeb } from "@shared/roles";
import { pool } from "./db";
import { isPushConfigured, sendPushToMany } from "./push";
import { storage } from "./storage";

const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);

const DIA = new Intl.DateTimeFormat("es", { timeZone: "America/Chicago", weekday: "long", day: "numeric", month: "long" });
const HORA = new Intl.DateTimeFormat("es-US", { timeZone: "America/Chicago", hour: "numeric", minute: "2-digit" });
/** «viernes, 2 de enero a las 7:00 p. m. (hora de Texas)»: el servidor no sabe en qué país está quien lo lee. */
export const cuandoEs = (fecha: Date | string) => `${diaDe(fecha)} a las ${horaDe(fecha)} (hora de Texas)`;
export const diaDe = (fecha: Date | string) => DIA.format(new Date(fecha));
export const horaDe = (fecha: Date | string) => HORA.format(new Date(fecha));

/** Al publicarse un evento que está por venir, se les avisa a los teléfonos que lo pidieron (sin hacer esperar a nadie). */
export async function avisarEventoPublicado(e: { title: string; eventDate: Date | string }): Promise<void> {
  if (!isPushConfigured || new Date(e.eventDate).getTime() < Date.now()) return;
  try {
    const subs = (await storage.getAllPushSubscriptions()).map((s) => ({ id: s.id, subscription: { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } } }));
    const vencidas = await sendPushToMany(subs, { title: `Nuevo evento: ${e.title}`, body: cuandoEs(e.eventDate), url: "/eventos", icon: "/icons/icon-192.png?v=6" });
    if (vencidas.length) await storage.deletePushSubscriptionsByIds(vencidas);
  } catch (err) {
    console.error("[eventos] al teléfono:", err);
  }
}

export function registerEventosPanelRoutes(app: Express) {
  app.get("/api/admin/eventos/asistencia", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const { rows } = await pool.query(`SELECT event_id, status, count(*)::int AS n FROM event_rsvps GROUP BY 1, 2`);
    const datos: AsistenciaEventos = {};
    for (const r of rows) (datos[r.event_id] ??= { van: 0, talVez: 0, no: 0 })[r.status === "confirmado" ? "van" : r.status === "tal_vez" ? "talVez" : "no"] += r.n;
    res.json(datos);
  });
}
