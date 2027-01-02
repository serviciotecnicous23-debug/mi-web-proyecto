/**
 * «Escríbenos» (shared/cabina-mensajes.ts).
 * - /api/radio/escribenos           GET, POST y DELETE del oyente, desde la página de la radio y sin cuenta. Su aparato manda la
 *   clave de su conversación en la cabecera X-Conversacion; aquí se guarda solo su huella. No lee la sesión ni las cookies.
 * - /api/radio/cabina/mensajes…     la bandeja de la Cabina, solo para la Administración.
 * Las conversaciones se borran solas a los 30 días de su último mensaje.
 */
import { createHash } from "node:crypto";
import type { Express, NextFunction, Request, RequestHandler, Response } from "express";
import { rateLimit } from "express-rate-limit";
import {
  AYUDA_URGENTE, DIAS_DE_MENSAJES, LIMITES_MENSAJE, claveDeOyente, esDelicado, mensajeRecibido, textoDeMensaje,
  type AjustesDeEscribenos, type BandejaDeCabina, type ConversacionDeCabina, type ConversacionDelOyente, type MensajeDeCabina, type MensajeDelOyente,
} from "@shared/cabina-mensajes";
import { LEGACY_AZURACAST_BASE_URL, RADIO_OFFICIAL_URL } from "@shared/radio";
import { avisarCabina, esDeLaCabina } from "./cabina-en-vivo";
import { olvidarEnReportes } from "./cabina-reportes";
import { pool } from "./db";
import { claveDeRed, frenoDePedidos } from "./frenos-de-red";
import { enMs, esRobot } from "./visitas";

export const CABINA_MENSAJES_SQL = `
CREATE TABLE IF NOT EXISTS "radio_conversaciones" (
  "id" serial PRIMARY KEY,
  "huella" text NOT NULL UNIQUE,
  "nombre" text NOT NULL DEFAULT '',
  "lugar" text NOT NULL DEFAULT '',
  "bloqueada" boolean NOT NULL DEFAULT false,
  "creada_at" timestamp NOT NULL DEFAULT now(),
  "ultima_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "radio_conversaciones_ultima" ON "radio_conversaciones" ("ultima_at");
CREATE TABLE IF NOT EXISTS "radio_mensajes" (
  "id" serial PRIMARY KEY,
  "conversacion_id" integer NOT NULL REFERENCES "radio_conversaciones"("id") ON DELETE CASCADE,
  "tipo" text NOT NULL,
  "texto" text NOT NULL,
  "lectura" text NOT NULL DEFAULT 'no',
  "delicado" boolean NOT NULL DEFAULT false,
  "del_equipo" boolean NOT NULL DEFAULT false,
  "apartado" boolean NOT NULL DEFAULT false,
  "creado_at" timestamp NOT NULL DEFAULT now(),
  "visto_at" timestamp,
  "atendido_at" timestamp
);
CREATE INDEX IF NOT EXISTS "radio_mensajes_de" ON "radio_mensajes" ("conversacion_id", "id");
CREATE TABLE IF NOT EXISTS "radio_ajustes" (
  "id" integer PRIMARY KEY DEFAULT 1 CHECK ("id" = 1),
  "abierto" boolean NOT NULL DEFAULT true,
  "pregunta" text NOT NULL DEFAULT ''
);
`;

const COLUMNAS = `id, conversacion_id AS conversacion, tipo, texto, lectura, delicado, del_equipo AS "delEquipo", apartado, ${enMs("creado_at")} AS cuando, ${enMs("visto_at")} AS visto, ${enMs("atendido_at")} AS atendido`;
const CONVERSACION = `id, nombre, lugar, bloqueada, ${enMs("creada_at")} AS creada`;
const huella = (clave: string) => createHash("sha256").update(clave).digest("hex");

/** Una tabla que todavía no existe o la base caída se dicen igual: no se pudo. */
const noSePudo = (res: Response, que: string, err: unknown, mensaje = "No se pudo. Prueba otra vez en un momento.") => {
  console.error(`[escribenos] ${que}:`, err);
  if (!res.headersSent) res.status(500).json({ message: mensaje });
};

let ajustes: AjustesDeEscribenos | null = null;
async function losAjustes(): Promise<AjustesDeEscribenos> {
  if (!ajustes) {
    const { rows } = await pool.query(`SELECT abierto, pregunta FROM radio_ajustes WHERE id = 1`);
    ajustes = rows[0] ?? { abierto: true, pregunta: "" };
  }
  return ajustes!;
}

let ultimaLimpieza = 0;
function limpiar() {
  if (Date.now() - ultimaLimpieza < 6 * 3600_000) return;
  ultimaLimpieza = Date.now();
  pool.query(`DELETE FROM radio_conversaciones WHERE ultima_at < now() - interval '${DIAS_DE_MENSAJES} days'`).catch((err) => console.error("[escribenos] limpiar:", err));
}

// ---------------------------------------------------------------- el oyente

const origenes = new Set(
  [RADIO_OFFICIAL_URL, LEGACY_AZURACAST_BASE_URL, process.env.RADIO_STATION_URL].flatMap((u) => {
    try {
      return u ? [new URL(u).origin] : [];
    } catch {
      return [];
    }
  }),
);
const DE_PRUEBA = /^http:\/\/(?:localhost|127\.0\.0\.\d{1,3}|[\w-]+\.localhost)(?::\d+)?$/;
export const origenPermitido = (origen: string | undefined, produccion = process.env.NODE_ENV === "production") => !!origen && (origenes.has(origen) || (!produccion && DE_PRUEBA.test(origen)));

/** La página de la radio es de otro origen: se le deja preguntar y escribir aquí, sin cookies. */
export const desdeLaRadio: RequestHandler = (req, res, next) => {
  res.vary("Origin");
  res.setHeader("Cache-Control", "no-store");
  const origen = req.get("origin");
  if (origenPermitido(origen)) {
    res.setHeader("Access-Control-Allow-Origin", origen!);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Conversacion");
    res.setHeader("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
};

/** Conversaciones nuevas de una misma conexión en una hora: una iglesia entera comparte wifi, pero un abusador no abre cien. */
const nuevas = new Map<string, number[]>();
export function cabeOtraNueva(red: string, ahora = Date.now(), caben = 40): boolean {
  if (nuevas.size > 5000) nuevas.clear();
  const hace = (nuevas.get(red) ?? []).filter((t) => ahora - t < 3600_000);
  if (hace.length >= caben) return false;
  nuevas.set(red, [...hace, ahora]);
  return true;
}

const SEGUIDOS = "Escribiste varios seguidos. Espera un momento y sigue.";
const delOyente = (m: MensajeDeCabina): MensajeDelOyente => ({ id: m.id, mio: !m.delEquipo, tipo: m.tipo, texto: m.texto, ...(m.delEquipo ? {} : { lectura: m.lectura }), cuando: new Date(m.cuando).toISOString() });

const saludoDe = ({ abierto }: AjustesDeEscribenos) =>
  abierto ? "Cuéntanos. Solo lo lee el equipo de la radio." : "Ahora no estamos recibiendo mensajes. Vuelve durante el próximo programa.";

/** Va antes de la sesión y de los topes generales: así hasta un «demasiados» le llega a la radio con permiso para leerlo. */
export function registrarEscribenos(app: Express) {
  const ruta = "/api/radio/escribenos";
  app.use(ruta, desdeLaRadio);
  const preguntar = rateLimit({ windowMs: 60_000, max: 600, keyGenerator: claveDeRed, message: { message: "Espera un momento." }, standardHeaders: true, legacyHeaders: false }) as RequestHandler;
  const suClave = (req: Request) => claveDeOyente(req.get("x-conversacion"));

  app.get(ruta, preguntar, async (req, res) => {
    try {
      const a = await losAjustes(), clave = suClave(req);
      const desde = Math.max(0, Math.trunc(Number(req.query.desde)) || 0);
      const { rows: [c] } = clave ? await pool.query(`SELECT ${CONVERSACION} FROM radio_conversaciones WHERE huella = $1`, [huella(clave)]) : { rows: [] };
      const todos: MensajeDeCabina[] = c ? (await pool.query(`SELECT ${COLUMNAS} FROM radio_mensajes WHERE conversacion_id = $1 ORDER BY id DESC LIMIT 200`, [c.id])).rows.reverse() : [];
      const suyos = todos.filter((m) => !m.delEquipo);
      res.json({
        abierto: a.abierto && !c?.bloqueada,
        saludo: saludoDe({ ...a, abierto: a.abierto && !c?.bloqueada }),
        pregunta: a.pregunta || null,
        maximo: LIMITES_MENSAJE.texto,
        nombre: c?.nombre ?? "",
        lugar: c?.lugar ?? "",
        mensajes: todos.filter((m) => m.id > desde).map(delOyente),
        vistoHasta: suyos.reduce((n, m) => (m.visto ? Math.max(n, m.id) : n), 0),
        atendidos: suyos.filter((m) => m.atendido).map((m) => m.id),
      } satisfies ConversacionDelOyente);
    } catch (err) {
      noSePudo(res, "leer su conversación", err);
    }
  });

  app.post(ruta, frenoDePedidos(90), async (req, res) => {
    const clave = suClave(req);
    if (!clave) return res.status(400).json({ message: "Recarga la página y escribe otra vez." });
    const m = mensajeRecibido(req.body);
    if (typeof m === "string") return res.status(400).json({ message: m });
    // un robot llena el campo escondido: se le dice que sí y no se guarda nada
    if (req.body.web || esRobot(req.get("user-agent"))) return res.status(201).json({ mensaje: { id: 0, mio: true, tipo: m.tipo, texto: m.texto, lectura: m.lectura, cuando: new Date().toISOString() } });
    try {
      if (!(await losAjustes()).abierto) return res.status(409).json({ message: "Ahora no estamos recibiendo mensajes." });
      const marca = huella(clave);
      let { rows: [c] } = await pool.query(`SELECT ${CONVERSACION} FROM radio_conversaciones WHERE huella = $1`, [marca]);
      if (c?.bloqueada) return res.status(403).json({ message: "Esta conversación está cerrada." });
      if (!c && !cabeOtraNueva(claveDeRed(req))) return res.status(429).json({ message: "Hay muchos mensajes desde tu conexión. Prueba más tarde." });
      if (c) {
        // (si la respuesta se perdió en el camino, el aparato lo manda otra vez: es el mismo mensaje)
        const { rows: ultimos } = await pool.query(
          `SELECT ${COLUMNAS}, creado_at > now() - interval '1 minute' AS "esteMinuto" FROM radio_mensajes WHERE conversacion_id = $1 AND NOT del_equipo AND creado_at > now() - interval '1 hour' ORDER BY id DESC LIMIT 60`,
          [c.id],
        );
        const igual = ultimos.find((u) => u.texto === m.texto && u.tipo === m.tipo);
        if (igual && igual.id === ultimos[0].id) return res.status(201).json({ mensaje: delOyente(igual) });
        if (ultimos.length >= 60 || ultimos.filter((u) => u.esteMinuto).length >= 6) return res.status(429).json({ message: SEGUIDOS });
      }
      ({ rows: [c] } = await pool.query(
        `INSERT INTO radio_conversaciones (huella, nombre, lugar) VALUES ($1, $2, $3)
         ON CONFLICT (huella) DO UPDATE SET nombre = EXCLUDED.nombre, lugar = EXCLUDED.lugar, ultima_at = now() RETURNING ${CONVERSACION}`,
        [marca, m.nombre, m.lugar],
      ));
      const delicado = esDelicado(m.texto);
      const { rows: [nuevo] } = await pool.query(
        `INSERT INTO radio_mensajes (conversacion_id, tipo, texto, lectura, delicado) VALUES ($1, $2, $3, $4, $5) RETURNING ${COLUMNAS}`,
        [c.id, m.tipo, m.texto, m.lectura, delicado],
      );
      avisarCabina("mensaje", { mensaje: nuevo as MensajeDeCabina, conversacion: c as ConversacionDeCabina });
      res.status(201).json({ mensaje: delOyente(nuevo), ...(delicado ? { ayuda: AYUDA_URGENTE } : {}) });
      limpiar();
    } catch (err) {
      noSePudo(res, "guardar un mensaje", err, "No se pudo enviar. Tu mensaje sigue aquí: prueba otra vez.");
    }
  });

  app.delete(ruta, frenoDePedidos(20), async (req, res) => {
    const clave = suClave(req);
    try {
      const { rows } = clave ? await pool.query(`DELETE FROM radio_conversaciones WHERE huella = $1 RETURNING id`, [huella(clave)]) : { rows: [] };
      for (const { id } of rows) avisarCabina("borrada", { conversacion: id });
      res.status(204).end();
      // (y su nombre se quita de los reportes de los programas)
      olvidarEnReportes(rows.map((r) => Number(r.id))).catch((err) => console.error("[escribenos] quitar de los reportes:", err));
    } catch (err) {
      noSePudo(res, "borrar su conversación", err);
    }
  });
}

// ---------------------------------------------------------------- la Cabina

const numero = (x: unknown) => (/^\d{1,9}$/.test(String(x)) ? Number(x) : 0);

export function registrarMensajesDeCabina(app: Express) {
  const base = "/api/radio/cabina/mensajes";
  const ruta = (que: string, hacer: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response, _next: NextFunction) => {
    if (!esDeLaCabina(req)) return res.sendStatus(req.isAuthenticated() ? 403 : 401);
    try {
      await hacer(req, res);
    } catch (err) {
      noSePudo(res, que, err);
    }
  };
  const cambio = async (ids: number[]) => {
    if (!ids.length) return [];
    const { rows } = await pool.query(`SELECT ${COLUMNAS} FROM radio_mensajes WHERE id = ANY($1::int[])`, [ids]);
    avisarCabina("cambio", { mensajes: rows });
    return rows as MensajeDeCabina[];
  };

  app.get(base, ruta("leer la bandeja", async (_req, res) => {
    limpiar();
    const a = await losAjustes();
    const { rows: mensajes } = await pool.query(`SELECT ${COLUMNAS} FROM radio_mensajes ORDER BY id DESC LIMIT 600`);
    const { rows: conversaciones } = await pool.query(`SELECT ${CONVERSACION} FROM radio_conversaciones WHERE id = ANY($1::int[])`, [[...new Set(mensajes.map((m) => m.conversacion))]]);
    res.setHeader("Cache-Control", "no-store");
    res.json({ ajustes: a, conversaciones, mensajes: mensajes.reverse() } satisfies BandejaDeCabina);
  }));

  app.post(`${base}/vistos`, ruta("marcar vistos", async (req, res) => {
    const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).map(numero).filter(Boolean).slice(0, 600);
    const { rows } = await pool.query(`UPDATE radio_mensajes SET visto_at = now() WHERE id = ANY($1::int[]) AND visto_at IS NULL RETURNING id`, [ids]);
    await cambio(rows.map((r) => r.id));
    res.status(204).end();
  }));

  app.put(`${base}/ajustes`, ruta("guardar los ajustes", async (req, res) => {
    const antes = await losAjustes();
    const pregunta = typeof req.body?.pregunta === "string" ? textoDeMensaje(req.body.pregunta).replace(/\s+/g, " ").slice(0, LIMITES_MENSAJE.pregunta) : antes.pregunta;
    const abierto = typeof req.body?.abierto === "boolean" ? req.body.abierto : antes.abierto;
    await pool.query(`INSERT INTO radio_ajustes (id, abierto, pregunta) VALUES (1, $1, $2) ON CONFLICT (id) DO UPDATE SET abierto = EXCLUDED.abierto, pregunta = EXCLUDED.pregunta`, [abierto, pregunta]);
    ajustes = { abierto, pregunta };
    avisarCabina("ajustes", ajustes);
    res.json(ajustes);
  }));

  app.patch(`${base}/:id`, ruta("cambiar un mensaje", async (req, res) => {
    const { atendido, apartado } = req.body ?? {};
    const { rows } = await pool.query(
      `UPDATE radio_mensajes SET visto_at = COALESCE(visto_at, now()), apartado = COALESCE($2::boolean, apartado),
         atendido_at = CASE WHEN $3::boolean IS NULL THEN atendido_at WHEN $3::boolean THEN COALESCE(atendido_at, now()) END
       WHERE id = $1 RETURNING id`,
      [numero(req.params.id), typeof apartado === "boolean" ? apartado : null, typeof atendido === "boolean" ? atendido : null],
    );
    if (!rows.length) return res.status(404).json({ message: "Ese mensaje ya no está." });
    res.json((await cambio([rows[0].id]))[0]);
  }));

  app.delete(`${base}/:id`, ruta("borrar un mensaje", async (req, res) => {
    const id = numero(req.params.id);
    await pool.query(`DELETE FROM radio_mensajes WHERE id = $1`, [id]);
    avisarCabina("borrado", { mensaje: id });
    res.status(204).end();
  }));

  const conversaciones = "/api/radio/cabina/conversaciones";
  app.post(`${conversaciones}/:id/contestar`, ruta("contestar", async (req, res) => {
    const texto = textoDeMensaje(req.body?.texto).slice(0, LIMITES_MENSAJE.respuesta), id = numero(req.params.id);
    if (!texto) return res.status(400).json({ message: "Escribe la respuesta." });
    const { rows: [c] } = await pool.query(`UPDATE radio_conversaciones SET ultima_at = now() WHERE id = $1 RETURNING ${CONVERSACION}`, [id]);
    if (!c) return res.status(404).json({ message: "Esa conversación ya no está." });
    const { rows: [m] } = await pool.query(
      `INSERT INTO radio_mensajes (conversacion_id, tipo, texto, lectura, del_equipo, visto_at) VALUES ($1, 'respuesta', $2, 'no', true, now()) RETURNING ${COLUMNAS}`,
      [id, texto],
    );
    avisarCabina("mensaje", { mensaje: m, conversacion: c });
    res.status(201).json(m);
  }));
  app.patch(`${conversaciones}/:id`, ruta("bloquear", async (req, res) => {
    const { rows: [c] } = await pool.query(`UPDATE radio_conversaciones SET bloqueada = $2 WHERE id = $1 RETURNING ${CONVERSACION}`, [numero(req.params.id), req.body?.bloqueada === true]);
    if (!c) return res.status(404).json({ message: "Esa conversación ya no está." });
    avisarCabina("conversacion", c);
    res.json(c);
  }));
  app.delete(`${conversaciones}/:id`, ruta("borrar una conversación", async (req, res) => {
    const id = numero(req.params.id);
    await pool.query(`DELETE FROM radio_conversaciones WHERE id = $1`, [id]);
    avisarCabina("borrada", { conversacion: id });
    res.status(204).end();
  }));
}
