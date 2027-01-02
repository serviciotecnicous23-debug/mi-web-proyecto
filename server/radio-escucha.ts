/**
 * Quién oye la radio (shared/radio-escucha.ts).
 * - POST /api/radio/escucha   la página de la radio avisa mientras suena. Sin cuenta, sin cookies y antes de la sesión, desde
 *   los mismos orígenes que «Escríbenos». Nunca se guarda la dirección IP: solo la huella (SHA-256) de la clave del aparato.
 * - GET  /api/radio/pase      quien entró con su cuenta y oye la radio dentro de la web: la web le pide un pase firmado y se lo
 *   da al marco de la radio, que lo manda con sus avisos.
 * Los ratos se borran a los 120 días.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import express, { type Express, type Request, type RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import { claveDeOyente } from "@shared/cabina-mensajes";
import { ATRASO_AL_EMPEZAR, DIAS_DE_ESCUCHAS, ratoRecibido, segundosQueValen } from "@shared/radio-escucha";
import { desdeLaRadio, origenPermitido } from "./cabina-mensajes";
import { pool } from "./db";
import { claveDeRed } from "./frenos-de-red";
import { enMs, esRobot } from "./visitas";

export const RADIO_ESCUCHA_SQL = `
CREATE TABLE IF NOT EXISTS "radio_escuchas" (
  "id" serial PRIMARY KEY,
  "huella" text NOT NULL,
  "rato" text NOT NULL,
  "user_id" integer REFERENCES "users"("id") ON DELETE CASCADE,
  "conversacion" text,
  "zona" text NOT NULL DEFAULT '',
  "tipo" text NOT NULL DEFAULT 'computadora',
  "sistema" text NOT NULL DEFAULT '',
  "donde" text NOT NULL DEFAULT 'radio',
  "empezo_at" timestamp NOT NULL,
  "ultima_at" timestamp NOT NULL,
  "segundos" integer NOT NULL DEFAULT 0,
  "fin" boolean NOT NULL DEFAULT false,
  UNIQUE ("huella", "rato")
);
CREATE INDEX IF NOT EXISTS "radio_escuchas_empezo" ON "radio_escuchas" ("empezo_at");
CREATE INDEX IF NOT EXISTS "radio_escuchas_ultima" ON "radio_escuchas" ("ultima_at");
`;

const huella = (x: string) => createHash("sha256").update(x).digest("hex");
const momento = (p: string) => `to_timestamp(${p}::float8 / 1000)::timestamp`;

// ---------------------------------------------------------------- el pase

const SECRETO = createHmac("sha256", process.env.SESSION_SECRET || randomBytes(32).toString("hex")).update("radio-pase").digest();
const firma = (texto: string) => createHmac("sha256", SECRETO).update(texto).digest("base64url");
export const DURA_EL_PASE = 12 * 3600_000;
export function firmarPase(userId: number, ahora = Date.now()): string {
  const texto = `${userId}.${ahora + DURA_EL_PASE}`;
  return `${texto}.${firma(texto)}`;
}
/** La cuenta del pase, o `null` si no es nuestro o ya venció. */
export function cuentaDelPase(pase: string | null, ahora = Date.now()): number | null {
  const [id, vence, f, ...mas] = (pase ?? "").split(".");
  if (!f || mas.length || !/^\d{1,9}$/.test(id) || !/^\d{1,15}$/.test(vence) || Number(vence) < ahora) return null;
  const a = Buffer.from(f), b = Buffer.from(firma(`${id}.${vence}`));
  return a.length === b.length && timingSafeEqual(a, b) ? Number(id) : null;
}

// ---------------------------------------------------------------- los avisos

/** Ratos nuevos de una misma conexión en una hora: una iglesia comparte wifi, pero nadie le da mil veces al play. La IP no se guarda. */
const nuevos = new Map<string, number[]>();
export function cabeOtroRato(red: string, ahora = Date.now(), caben = 600): boolean {
  if (nuevos.size > 5000) nuevos.clear();
  const hace = (nuevos.get(red) ?? []).filter((t) => ahora - t < 3600_000);
  if (hace.length >= caben) return false;
  nuevos.set(red, [...hace, ahora]);
  return true;
}

let ultimaLimpieza = 0;
function limpiar(ahora: number) {
  if (ahora - ultimaLimpieza < 6 * 3600_000) return;
  ultimaLimpieza = ahora;
  pool.query(`DELETE FROM radio_escuchas WHERE empezo_at < ${momento("$1")}`, [ahora - DIAS_DE_ESCUCHAS * 86_400_000]).catch((err) => console.error("[escucha] limpiar:", err));
}

/** La página de la radio (u otra nuestra): un aviso sin su origen no es de un navegador en nuestras páginas. */
function desdeNosotros(req: Request): boolean {
  const origen = req.get("origin");
  if (!origen) return false;
  if (origenPermitido(origen)) return true;
  try {
    return new URL(origen).host === req.get("host");
  } catch {
    return false;
  }
}

/** Va antes de la sesión y de los topes generales (junto a «Escríbenos»). */
export function registrarEscucha(app: Express) {
  const ruta = "/api/radio/escucha";
  app.use(ruta, desdeLaRadio);
  const freno = rateLimit({ windowMs: 60_000, max: 900, keyGenerator: claveDeRed, handler: (_req, res) => void res.status(429).end(), standardHeaders: true, legacyHeaders: false }) as RequestHandler;
  // (al cerrar la página el navegador solo deja mandarlo como texto, sin preguntar antes)
  app.post(ruta, freno, express.text({ type: "text/plain", limit: 4096, inflate: false }), async (req, res) => {
    if (!desdeNosotros(req)) return res.status(403).end();
    let cuerpo: unknown = req.body;
    if (typeof cuerpo === "string") {
      try {
        cuerpo = JSON.parse(cuerpo);
      } catch {
        return res.status(400).end();
      }
    }
    const r = ratoRecibido(cuerpo);
    if (!r) return res.status(400).end();
    if (esRobot(req.get("user-agent"))) return res.status(204).end();
    try {
      const ahora = Date.now();
      const marca = huella(r.aparato);
      const clave = claveDeOyente(req.get("x-conversacion"));
      const cuenta = cuentaDelPase(r.pase, ahora);
      const { rows: [antes] } = await pool.query(`SELECT segundos, ${enMs("empezo_at")} AS empezo FROM radio_escuchas WHERE huella = $1 AND rato = $2`, [marca, r.rato]);
      // el primer aviso que llega dice cuándo empezó, sin creerle más que el atraso de un aviso
      const empezo = antes ? Number(antes.empezo) : ahora - Math.min(r.s, ATRASO_AL_EMPEZAR) * 1000;
      if (!antes && !cabeOtroRato(claveDeRed(req), ahora)) return res.status(429).end();
      const segundos = segundosQueValen(r.s, Number(antes?.segundos ?? 0), empezo, ahora);
      await pool.query(
        `INSERT INTO radio_escuchas (huella, rato, user_id, conversacion, zona, tipo, sistema, donde, empezo_at, ultima_at, segundos, fin)
         VALUES ($1, $2, (SELECT id FROM users WHERE id = $3), $4, $5, $6, $7, $8, ${momento("$9")}, ${momento("$10")}, $11, $12)
         ON CONFLICT (huella, rato) DO UPDATE SET
           user_id = COALESCE(EXCLUDED.user_id, radio_escuchas.user_id),
           conversacion = COALESCE(EXCLUDED.conversacion, radio_escuchas.conversacion),
           ultima_at = EXCLUDED.ultima_at,
           segundos = GREATEST(radio_escuchas.segundos, EXCLUDED.segundos),
           fin = EXCLUDED.fin`,
        [marca, r.rato, cuenta, clave ? huella(clave) : null, r.zona, r.tipo, r.sistema, r.en, empezo, ahora, segundos, r.fin],
      );
      res.status(204).end();
      limpiar(ahora);
    } catch (err) {
      console.error("[escucha] anotar:", err);
      if (!res.headersSent) res.status(500).end();
    }
  });
}

/** Después de la sesión. */
export function registrarPaseDeLaRadio(app: Express) {
  app.get("/api/radio/pase", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json({ pase: firmarPase(req.user!.id) });
  });
}
