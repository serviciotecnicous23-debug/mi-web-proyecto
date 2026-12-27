/**
 * POST /api/visita: cuenta que alguien abrió una página (shared/visitas.ts).
 *
 * - De la web: cuántas páginas se abrieron y cuántas personas entraron, por día, hora y parte. No llega ni se guarda
 *   quién fue: el navegador recuerda qué ya se contó hoy y solo dice «es la primera vez de hoy».
 * - De quien tiene cuenta: el día en que entró (`visitas_miembros`), que solo ve la Administración. Se guarda un año y
 *   se borra con la cuenta (server/account-deletion.ts). Si entró desde la aplicación, también eso (server/app-movil.ts).
 * - No cuentan los paneles, los robots ni lo que mira la propia Administración.
 *
 * Nada corre de fondo: todo pasa en la misma visita.
 */
import type { Express, Request, Response } from "express";
import { anotarUsoDeLaApp } from "./app-movil";
import { pool } from "./db";
import { esLaAplicacion } from "@shared/app-movil";
import { administraWeb } from "@shared/roles";
import { EN_UN_PANEL, diaDeLaSede, esParteWeb, type ParteWeb } from "@shared/visitas";
import { masDias } from "@shared/admin-resumen";

export const VISITAS_SQL = `
CREATE TABLE IF NOT EXISTS "visitas_web" (
  "dia" text NOT NULL,
  "hora" smallint NOT NULL,
  "parte" text NOT NULL,
  "paginas" integer NOT NULL DEFAULT 0,
  "personas" integer NOT NULL DEFAULT 0,
  PRIMARY KEY ("dia", "hora", "parte")
);
CREATE TABLE IF NOT EXISTS "visitas_miembros" (
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "dia" text NOT NULL,
  "ultima_at" timestamp NOT NULL DEFAULT now(),
  PRIMARY KEY ("user_id", "dia")
);
CREATE INDEX IF NOT EXISTS "visitas_miembros_dia" ON "visitas_miembros" ("dia");
`;

/** Cuánto se guardan los días en que entró cada persona con cuenta. */
export const DIAS_QUE_SE_GUARDAN = 365;
/** La fila que suma toda la web (cada parte tiene la suya). */
export const TODA_LA_WEB = "todo";

/** Los buscadores, las vistas previas de enlaces y las herramientas de prueba no son personas. */
export const esRobot = (agente: string | undefined) =>
  !agente || /bot\b|bot\/|crawl|spider|slurp|preview|facebookexternalhit|whatsapp\/|headless|lighthouse|pingdom|uptime|monitor|curl\/|wget|python-|axios|node-fetch/i.test(agente);

const horaDeLaSede = (d: Date) => Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" }).format(d));

export async function anotarVisitaWeb(parte: ParteWeb, nueva: boolean, nuevaParte: boolean, ahora = new Date()): Promise<void> {
  await pool.query(
    `INSERT INTO visitas_web (dia, hora, parte, paginas, personas) VALUES ($1, $2, '${TODA_LA_WEB}', 1, $4), ($1, $2, $3, 1, $5)
     ON CONFLICT (dia, hora, parte) DO UPDATE SET paginas = visitas_web.paginas + 1, personas = visitas_web.personas + EXCLUDED.personas`,
    [diaDeLaSede(ahora), horaDeLaSede(ahora), parte, nueva ? 1 : 0, nuevaParte ? 1 : 0],
  );
}

/** El último día en que se quitaron los días viejos (una vez por día, con la primera visita de alguien con cuenta). */
let limpiadoEl = "";

export async function anotarVisitaDeMiembro(userId: number, ahora = new Date()): Promise<void> {
  const hoy = diaDeLaSede(ahora);
  await pool.query(
    `INSERT INTO visitas_miembros (user_id, dia) VALUES ($1, $2) ON CONFLICT (user_id, dia) DO UPDATE SET ultima_at = now()`,
    [userId, hoy],
  );
  if (limpiadoEl !== hoy) {
    limpiadoEl = hoy;
    await pool.query(`DELETE FROM visitas_miembros WHERE dia < $1`, [masDias(hoy, -DIAS_QUE_SE_GUARDAN)]);
  }
}

export function registerVisitasRoutes(app: Express) {
  app.post("/api/visita", async (req: Request, res: Response) => {
    const parte = req.body?.parte;
    if (parte !== EN_UN_PANEL && !esParteWeb(parte)) return res.status(400).json({ message: "Esa parte de la web no existe." });
    try {
      const quien = req.isAuthenticated() ? req.user : null;
      if (quien) await anotarVisitaDeMiembro(quien.id);
      if (quien && esLaAplicacion(req.get("user-agent"))) await anotarUsoDeLaApp(quien.id);
      if (esParteWeb(parte) && !administraWeb(quien?.role) && !esRobot(req.get("user-agent"))) await anotarVisitaWeb(parte, req.body?.nueva === true, req.body?.nuevaParte === true);
    } catch (err) {
      // contar no puede estorbarle a nadie: si falla, queda en el registro del servidor y la página sigue igual
      console.error("[visitas]", err);
    }
    res.status(204).end();
  });
}
