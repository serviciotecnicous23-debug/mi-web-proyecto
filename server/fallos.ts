/**
 * El registro propio de fallos (shared/fallos.ts):
 * - POST /api/fallos                        lo que se rompió en la página de alguien;
 * - GET  /api/admin/fallos                  la lista, para la Administración;
 * - POST /api/admin/fallos/:id/arreglado    { si } marcar uno como arreglado, o volver a dejarlo pendiente.
 *
 * Lo que el servidor no pudo responder lo anota `vigilarRespuestas` sin que cada ruta se acuerde. Los iguales se juntan en una
 * sola línea que cuenta las veces; si uno arreglado vuelve a pasar más de un día después, se abre otra vez. Se guardan 90 días.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { createHash } from "node:crypto";
import type { Express, Request, RequestHandler, Response } from "express";
import { equipoDe, esTipoDelNavegador, lugarSinDatos, mensajeSinDatos, pilaCorta, type FalloDelPanel, type TipoDeFallo } from "@shared/fallos";
import { administraWeb } from "@shared/roles";
import { pool } from "./db";
import { frenoDePedidos } from "./frenos-de-red";
import { enMs, esRobot } from "./visitas";

export const FALLOS_SQL = `
CREATE TABLE IF NOT EXISTS "fallos_web" (
  "id" serial PRIMARY KEY,
  "clave" text NOT NULL UNIQUE,
  "tipo" text NOT NULL,
  "lugar" text NOT NULL,
  "mensaje" text NOT NULL,
  "pila" text NOT NULL DEFAULT '',
  "version" text NOT NULL DEFAULT '',
  "equipos" text[] NOT NULL DEFAULT '{}',
  "veces" integer NOT NULL DEFAULT 1,
  "primera_at" timestamp NOT NULL DEFAULT now(),
  "ultima_at" timestamp NOT NULL DEFAULT now(),
  "arreglado_at" timestamp
);
CREATE INDEX IF NOT EXISTS "fallos_web_ultima" ON "fallos_web" ("ultima_at");
`;

/** Un fallo repetido muchas veces en un momento (la base lenta, un robot) es una sola escritura: se juntan y se guardan cada tanto. */
const CADA_CUANTO_MS = 3000, CABEN = 50;
const version = process.env.RENDER_GIT_COMMIT?.slice(0, 7) ?? "";
const alRegistro = console.error;

type Nuevo = { tipo: TipoDeFallo; lugar: string; mensaje: string; pila?: string; equipo?: string };
type EnEspera = { tipo: TipoDeFallo; lugar: string; mensaje: string; pila: string; equipos: Set<string>; veces: number };
const cola = new Map<string, EnEspera>();
let turno: ReturnType<typeof setTimeout> | null = null;

/** Lo que hace iguales a dos fallos: la clase, el mensaje y el lugar (las lecciones de una misma materia cuentan como una). */
export const claveDeFallo = (f: { tipo: string; lugar: string; mensaje: string }): string =>
  createHash("sha1").update([f.tipo, f.lugar.replace(/-\d+$/, ""), f.mensaje].join("|")).digest("hex");

export function anotarFallo({ tipo, lugar, mensaje, pila = "", equipo }: Nuevo): void {
  const f = { tipo, lugar, mensaje: mensajeSinDatos(mensaje) || "Sin mensaje" };
  const clave = claveDeFallo(f);
  const igual = cola.get(clave);
  if (!igual && cola.size >= CABEN) return;
  const queda: EnEspera = igual ?? { ...f, pila: pilaCorta(pila), equipos: new Set(), veces: 0 };
  queda.veces++;
  if (equipo) queda.equipos.add(equipo);
  cola.set(clave, queda);
  turno ??= setTimeout(() => void guardarFallos(), CADA_CUANTO_MS).unref();
}

export async function guardarFallos(): Promise<void> {
  if (turno) clearTimeout(turno);
  turno = null;
  const filas = [...cola];
  cola.clear();
  if (!filas.length) return;
  try {
    for (const [clave, f] of filas) {
      await pool.query(
        `INSERT INTO fallos_web (clave, tipo, lugar, mensaje, pila, version, equipos, veces) VALUES ($1, $2, $3, $4, $5, $6, $7::text[], $8)
         ON CONFLICT (clave) DO UPDATE SET veces = fallos_web.veces + EXCLUDED.veces, ultima_at = now(), lugar = EXCLUDED.lugar, pila = EXCLUDED.pila, version = EXCLUDED.version,
           equipos = ARRAY(SELECT DISTINCT e FROM unnest(fallos_web.equipos || EXCLUDED.equipos) e ORDER BY e LIMIT 8),
           arreglado_at = CASE WHEN fallos_web.arreglado_at < now() - interval '1 day' THEN NULL ELSE fallos_web.arreglado_at END`,
        [clave, f.tipo, f.lugar, f.mensaje, f.pila, version, [...f.equipos], f.veces],
      );
    }
    await pool.query(`DELETE FROM fallos_web WHERE ultima_at < now() - interval '90 days' OR id IN (SELECT id FROM fallos_web ORDER BY ultima_at DESC OFFSET 300)`);
  } catch (err) {
    alRegistro("[fallos] no se pudo anotar:", err);
  }
}

// ---------------------------------------------------------------- lo que el servidor no pudo responder

/** El error de cada petición. Casi todas las rutas lo atrapan, lo escriben en el registro y responden ellas mismas: de ahí se toma. */
const peticion = new AsyncLocalStorage<{ error?: Error }>();
console.error = (...cosas: unknown[]) => {
  const suya = peticion.getStore();
  if (suya) suya.error ??= cosas.find((c): c is Error => c instanceof Error);
  alRegistro.apply(console, cosas);
};

/** Lo que dijo la base viene adentro; por fuera va la consulta entera, con los datos que llevaba. */
export const queDijo = (e: Error): string => {
  const dentro = /^Failed query/.test(e.message) ? e.cause : e;
  return dentro instanceof Error ? `${dentro.name}: ${dentro.message}` : "La base no respondió";
};
/** Un número imposible escrito en la dirección (los robots prueban de todo). */
const numeroImposible = (e?: Error) => [e, e?.cause].some((x) => (x as { code?: string } | undefined)?.code === "22003");

/** El 503 no cuenta: es lo que se responde a propósito (algo que todavía no está encendido, o la base que no contesta). */
export const noPudo = (estado: number) => estado >= 500 && estado !== 503;
export const vigilarRespuestas: RequestHandler = (req, res, next) => {
  const suya: { error?: Error } = {};
  res.on("finish", () => {
    if (!noPudo(res.statusCode) || numeroImposible(suya.error)) return;
    const ruta = typeof req.route?.path === "string" ? `${req.baseUrl}${req.route.path}` : lugarSinDatos(req.originalUrl);
    const e = suya.error;
    anotarFallo({ tipo: "servidor", lugar: `${req.method} ${ruta}`, mensaje: e ? queDijo(e) : `Respondió ${res.statusCode}`, pila: e?.stack });
  });
  peticion.run(suya, next);
};

/** Lo que falla fuera de una petición. Una promesa suelta ya no apaga la web entera; lo demás la reinicia, pero queda anotado. */
export function vigilarProceso(): void {
  const anota = (e: unknown, que: string) => {
    alRegistro(`[proceso] ${que}:`, e);
    const error = e instanceof Error ? e : new Error(String(e));
    anotarFallo({ tipo: "servidor", lugar: que, mensaje: queDijo(error), pila: error.stack });
  };
  process.on("unhandledRejection", (e) => anota(e, "tarea de fondo"));
  process.on("uncaughtException", (e) => {
    anota(e, "reinicio del servidor");
    void Promise.race([guardarFallos(), new Promise((listo) => setTimeout(listo, 2000))]).finally(() => process.exit(1));
  });
}

// ---------------------------------------------------------------- las rutas

const COLUMNAS = `id, tipo, lugar, mensaje, pila, version, equipos, veces, ${enMs("primera_at")} AS primera, ${enMs("ultima_at")} AS ultima, ${enMs("arreglado_at")} AS arreglado`;

export function registerFallosRoutes(app: Express) {
  app.post("/api/fallos", frenoDePedidos(30), (req: Request, res: Response) => {
    const { tipo, mensaje, pila, lugar } = req.body ?? {};
    const agente = req.get("user-agent");
    if (esTipoDelNavegador(tipo) && typeof mensaje === "string" && !esRobot(agente)) {
      anotarFallo({ tipo, mensaje, lugar: lugarSinDatos(typeof lugar === "string" ? lugar : "/"), pila: typeof pila === "string" ? pila : "", equipo: equipoDe(agente) });
    }
    res.status(204).end();
  });

  const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);
  app.get("/api/admin/fallos", async (req: Request, res: Response) => {
    if (!administra(req)) return res.sendStatus(403);
    try {
      await guardarFallos();
      const { rows } = await pool.query(`SELECT ${COLUMNAS} FROM fallos_web ORDER BY arreglado_at IS NOT NULL, ultima_at DESC LIMIT 200`);
      res.json(rows satisfies FalloDelPanel[]);
    } catch (err) {
      console.error("[fallos]", err);
      res.status(500).json({ message: "No se pudo leer la lista. Prueba otra vez." });
    }
  });
  app.post("/api/admin/fallos/:id/arreglado", async (req: Request, res: Response) => {
    if (!administra(req)) return res.sendStatus(403);
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: "Ese fallo no existe." });
    try {
      const { rowCount } = await pool.query(`UPDATE fallos_web SET arreglado_at = CASE WHEN $2 THEN now() END WHERE id = $1`, [id, req.body?.si !== false]);
      if (!rowCount) return res.status(404).json({ message: "Ese fallo ya no está en la lista." });
      res.json({ si: req.body?.si !== false });
    } catch (err) {
      console.error("[fallos]", err);
      res.status(500).json({ message: "No se pudo guardar. Prueba otra vez." });
    }
  });
}
