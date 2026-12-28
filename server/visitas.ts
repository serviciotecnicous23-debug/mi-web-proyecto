/**
 * POST /api/visita: cuenta que alguien abrió una página (shared/visitas.ts).
 * POST /api/visita/rato: cuánto tiempo lleva en ella quien entró con su cuenta (shared/ratos.ts).
 *
 * - De la web: cuántas páginas se abrieron y cuántas personas entraron, por día, hora y parte. No llega ni se guarda
 *   quién fue: el navegador recuerda qué ya se contó hoy y solo dice «es la primera vez de hoy».
 * - De quien tiene cuenta: el día en que entró (`visitas_miembros`) y cada visita, con su hora, cuánto duró y en qué partes
 *   estuvo (`visitas_ratos`, desde el 27-dic-2026). Solo lo ve la Administración (server/actividad.ts), se guarda un año y se
 *   borra con la cuenta (server/account-deletion.ts). Si entró desde la aplicación, también eso (server/app-movil.ts).
 * - No cuentan los paneles, los robots ni lo que mira la propia Administración.
 *
 * Nada corre de fondo: todo pasa en la misma visita.
 */
import type { Express, Request, Response } from "express";
import { anotarUsoDeLaApp } from "./app-movil";
import { pool } from "./db";
import { esLaAplicacion } from "@shared/app-movil";
import { abrirPagina, aparatoDe, esAparato, leerLotes, sumarLote, type AparatoRato, type Lote, type ParteRato, type Rato } from "@shared/ratos";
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
CREATE TABLE IF NOT EXISTS "visitas_ratos" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "dia" text NOT NULL,
  "empezo_at" timestamp NOT NULL,
  "ultima_at" timestamp NOT NULL,
  "contado_at" timestamp NOT NULL,
  "segundos" integer NOT NULL DEFAULT 0,
  "paginas" integer NOT NULL DEFAULT 1,
  "partes" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "parte" text NOT NULL,
  "aparatos" text NOT NULL DEFAULT '',
  "avisos" text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS "visitas_ratos_persona" ON "visitas_ratos" ("user_id", "id" DESC);
CREATE INDEX IF NOT EXISTS "visitas_ratos_dia" ON "visitas_ratos" ("dia");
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
    for (const tabla of ["visitas_miembros", "visitas_ratos"]) await pool.query(`DELETE FROM ${tabla} WHERE dia < $1`, [masDias(hoy, -DIAS_QUE_SE_GUARDAN)]);
  }
}

// ---------------------------------------------------------------- cuánto tiempo está cada persona

/** Un momento de la base, en milisegundos. */
export const enMs = (col: string) => `(EXTRACT(EPOCH FROM (${col} AT TIME ZONE current_setting('TimeZone'))) * 1000)::float8`;
const MOMENTO = (param: string) => `to_timestamp(${param}::float8 / 1000)::timestamp`;
export const COLUMNAS_RATO = `id, dia, ${enMs("empezo_at")} AS empezo, ${enMs("ultima_at")} AS ultima, ${enMs("contado_at")} AS contado, segundos, paginas, partes, parte, aparatos, avisos`;
export const ratoDeFila = (r: any): Rato => ({
  id: Number(r.id),
  dia: String(r.dia),
  empezo: Math.round(Number(r.empezo)),
  ultima: Math.round(Number(r.ultima)),
  contado: Math.round(Number(r.contado)),
  segundos: Number(r.segundos),
  paginas: Number(r.paginas),
  partes: r.partes ?? {},
  parte: r.parte as ParteRato,
  aparatos: String(r.aparatos ?? "").split(",").filter(esAparato),
  avisos: String(r.avisos ?? "").split(",").filter(Boolean).map((a) => a.split(":")).map(([pagina, n]) => [pagina, Number(n)]),
});

/** Los avisos de una misma persona van uno detrás de otro: con dos pestañas a la vez, los dos querrían empezar la visita. */
const enCola = new Map<number, Promise<unknown>>();
function porTurno<T>(userId: number, hacer: () => Promise<T>): Promise<T> {
  const turno = (enCola.get(userId) ?? Promise.resolve()).then(hacer, hacer);
  enCola.set(userId, turno);
  const salir = () => void (enCola.get(userId) === turno && enCola.delete(userId));
  turno.then(salir, salir);
  return turno;
}

async function guardarRato(userId: number, r: Rato): Promise<Rato> {
  const queda = [r.ultima, r.contado, r.segundos, r.paginas, JSON.stringify(r.partes), r.parte, r.aparatos.join(","), r.avisos.map((a) => a.join(":")).join(",")];
  if (r.id != null) {
    await pool.query(
      `UPDATE visitas_ratos SET ultima_at = ${MOMENTO("$2")}, contado_at = ${MOMENTO("$3")}, segundos = $4, paginas = $5, partes = $6::jsonb, parte = $7, aparatos = $8, avisos = $9 WHERE id = $1`,
      [r.id, ...queda],
    );
    return r;
  }
  const { rows } = await pool.query(
    `INSERT INTO visitas_ratos (user_id, dia, empezo_at, ultima_at, contado_at, segundos, paginas, partes, parte, aparatos, avisos)
     VALUES ($1, $2, ${MOMENTO("$3")}, ${MOMENTO("$4")}, ${MOMENTO("$5")}, $6, $7, $8::jsonb, $9, $10, $11) RETURNING id`,
    [userId, r.dia, r.empezo, ...queda],
  );
  return { ...r, id: Number(rows[0].id) };
}
const ultimaVisita = async (userId: number): Promise<Rato | null> => {
  const { rows } = await pool.query(`SELECT ${COLUMNAS_RATO} FROM visitas_ratos WHERE user_id = $1 ORDER BY id DESC LIMIT 1`, [userId]);
  return rows[0] ? ratoDeFila(rows[0]) : null;
};

/** Abrió una página con su cuenta: sigue la visita, o empieza otra. */
export const anotarPagina = (userId: number, parte: ParteRato, aparato: AparatoRato, ahora = Date.now()): Promise<Rato> =>
  porTurno(userId, async () => guardarRato(userId, abrirPagina(await ultimaVisita(userId), ahora, parte, aparato)));

/** El tiempo que avisó una página abierta. Devuelve si con eso empezó otra visita. */
export const anotarTiempo = (userId: number, { pagina, lotes }: { pagina: string; lotes: Lote[] }, aparato: AparatoRato, ahora = Date.now()): Promise<boolean> =>
  porTurno(userId, async () => {
    let visita = await ultimaVisita(userId);
    let empezo = false;
    let falta = false;
    for (const lote of lotes) {
      const queda = sumarLote(visita, ahora, pagina, lote, aparato);
      if (!queda) continue;
      if (queda.id == null) {
        if (visita && falta) await guardarRato(userId, visita);
        visita = await guardarRato(userId, queda);
        empezo = true;
        falta = false;
      } else {
        visita = queda;
        falta = true;
      }
    }
    if (visita && falta) await guardarRato(userId, visita);
    return empezo;
  });

export function registerVisitasRoutes(app: Express) {
  app.post("/api/visita", async (req: Request, res: Response) => {
    const parte = req.body?.parte;
    if (parte !== EN_UN_PANEL && !esParteWeb(parte)) return res.status(400).json({ message: "Esa parte de la web no existe." });
    try {
      const quien = req.isAuthenticated() ? req.user : null;
      const agente = req.get("user-agent");
      if (quien) await anotarVisitaDeMiembro(quien.id);
      if (quien && esLaAplicacion(agente)) await anotarUsoDeLaApp(quien.id);
      if (esParteWeb(parte) && !administraWeb(quien?.role) && !esRobot(agente)) await anotarVisitaWeb(parte, req.body?.nueva === true, req.body?.nuevaParte === true);
      if (quien) await anotarPagina(quien.id, parte, aparatoDe(agente, esLaAplicacion(agente), req.body?.tableta === true));
    } catch (err) {
      // contar no puede estorbarle a nadie: si falla, queda en el registro del servidor y la página sigue igual
      console.error("[visitas]", err);
    }
    res.status(204).end();
  });

  app.post("/api/visita/rato", async (req: Request, res: Response) => {
    const quien = req.isAuthenticated() ? req.user : null;
    const aviso = leerLotes(req.body);
    // sin cuenta no se guarda nada; y si en este navegador ya entró otra persona, ese tiempo no es de ella
    if (!quien || !aviso || req.body?.cuenta !== quien.id) return res.status(204).end();
    try {
      const agente = req.get("user-agent");
      // una página que quedó abierta desde ayer: hoy también vino
      if (await anotarTiempo(quien.id, aviso, aparatoDe(agente, esLaAplicacion(agente), req.body?.tableta === true))) await anotarVisitaDeMiembro(quien.id);
      res.status(204).end();
    } catch (err) {
      console.error("[visitas] el tiempo:", err);
      res.status(500).end(); // el navegador lo manda otra vez con el siguiente aviso
    }
  });
}
