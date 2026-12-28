/**
 * La comunidad por dentro (26-dic-2026; las reglas, en shared/comunidad.ts). Las publicaciones siguen en member_posts y sus
 * comentarios en post_comments (server/routes.ts las crea y las borra); aquí va lo que se sumó, en tablas que solo suman.
 * Leer es abierto, como siempre; escribir pide una cuenta aprobada (las que están en revisión solo leen: el límite de
 * server/cuenta-en-revision.ts ya las para).
 *
 * - GET  /api/comunidad/muro?tipo=&antes=   las fijadas (en la primera página) y las 15 que siguen
 * - GET  /api/comunidad/publicacion/:id     una sola, para su enlace (/comunidad?p=)
 * - POST /api/comunidad/:id/amen            dar o quitar el «Amén»
 * - GET  /api/comunidad/invitacion          el enlace para invitar de quien entra y cuántos se unieron con él
 * - POST /api/admin/comunidad/:id/fijar     fijarla arriba o soltarla (la Administración)
 */
import { randomBytes } from "crypto";
import type { Express, Request, Response } from "express";
import { pool } from "./db";
import { SEGUNDOS, isoDe } from "./admin-resumen";
import { apartadosDe } from "./bloqueos";
import { PATRON_CUENTA_ELIMINADA } from "./sesiones";
import { MAX_FIJADAS, POR_PAGINA, esTipo, leerCodigo, tipoDe, type Invitacion, type Muro, type Publicacion } from "@shared/comunidad";
import { administraWeb } from "@shared/roles";
import { nombrePublico } from "@shared/alias";
import type { PublicacionCompartida } from "./seo";

export const COMUNIDAD_SQL = `
CREATE TABLE IF NOT EXISTS "comunidad_publicaciones" (
  "post_id" integer PRIMARY KEY REFERENCES "member_posts"("id") ON DELETE CASCADE,
  "tipo" text NOT NULL DEFAULT 'mensaje',
  "fijada_at" timestamp,
  "fijada_por" integer REFERENCES "users"("id") ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS "comunidad_amen" (
  "post_id" integer NOT NULL REFERENCES "member_posts"("id") ON DELETE CASCADE,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "created_at" timestamp NOT NULL DEFAULT now(),
  PRIMARY KEY ("post_id", "user_id")
);
CREATE INDEX IF NOT EXISTS "comunidad_amen_persona" ON "comunidad_amen" ("user_id");
CREATE TABLE IF NOT EXISTS "comunidad_invitaciones" (
  "user_id" integer PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
  "codigo" text NOT NULL UNIQUE,
  "created_at" timestamp NOT NULL DEFAULT now()
);
`;

const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);
const numero = (v: unknown) => (/^\d{1,9}$/.test(String(v ?? "")) ? Number(v) : null);
const fallo = (res: Response, que: string, err: unknown) => {
  console.error(`[comunidad] ${que}:`, err);
  res.status(500).json({ message: "No se pudo. Prueba otra vez." });
};

// $1: quien mira (0 sin cuenta) · $2: las personas que no se ven entre sí (bloqueos)
const MURO = `SELECT p.id, p.user_id, p.content, p.image_url, p.file_url, p.file_name, p.file_size, p.file_mime, ${SEGUNDOS("p.created_at")} AS t,
  COALESCE(x.tipo, 'mensaje') AS tipo, x.fijada_at IS NOT NULL AS fijada,
  u.username, u.display_name, u.avatar_url, u.cargo, u.country,
  (SELECT count(*)::int FROM post_comments c WHERE c.post_id = p.id) AS comentarios,
  (SELECT count(*)::int FROM comunidad_amen a WHERE a.post_id = p.id) AS amen,
  EXISTS (SELECT 1 FROM comunidad_amen a WHERE a.post_id = p.id AND a.user_id = $1) AS mio
  FROM member_posts p JOIN users u ON u.id = p.user_id LEFT JOIN comunidad_publicaciones x ON x.post_id = p.id
  WHERE u.username !~ '${PATRON_CUENTA_ELIMINADA}' AND NOT (p.user_id = ANY($2::int[]))`;

const deFila = (r: any): Publicacion => ({
  id: Number(r.id),
  userId: Number(r.user_id),
  content: r.content ?? "",
  imageUrl: r.image_url ?? null,
  fileUrl: r.file_url ?? null,
  fileName: r.file_name ?? null,
  fileSize: r.file_size == null ? null : Number(r.file_size),
  fileMime: r.file_mime ?? null,
  createdAt: isoDe(r.t),
  user: { username: r.username, displayName: r.display_name ?? null, avatarUrl: r.avatar_url ?? null, cargo: r.cargo ?? null, country: r.country ?? null },
  commentCount: Number(r.comentarios),
  tipo: esTipo(r.tipo) ? r.tipo : "mensaje",
  fijada: !!r.fijada,
  amen: Number(r.amen),
  mio: !!r.mio,
});

/** Quién mira y a quiénes no ve (los bloqueos van en las dos direcciones; la Administración ve todo). */
async function mirada(req: Request): Promise<[number, number[]]> {
  const yo = req.isAuthenticated() ? req.user! : null;
  return [yo?.id ?? 0, [...(await apartadosDe(yo))]];
}

/** Al publicar (server/routes.ts): el tipo, si no es un mensaje. El anuncio, solo de la Administración. */
export async function guardarTipo(postId: number, tipo: unknown, rol: string): Promise<void> {
  const t = tipoDe(tipo, administraWeb(rol));
  if (t === "mensaje") return;
  await pool.query(`INSERT INTO comunidad_publicaciones (post_id, tipo) VALUES ($1, $2) ON CONFLICT (post_id) DO UPDATE SET tipo = EXCLUDED.tipo`, [postId, t]);
}

/** Al crear una cuenta: la persona que la invitó con su enlace, si el código es de una cuenta aprobada (y no es ella misma). */
export async function quienInvita(codigo: unknown, nueva: number): Promise<number | null> {
  const c = leerCodigo(codigo);
  if (!c) return null;
  const { rows } = await pool.query(
    `SELECT i.user_id FROM comunidad_invitaciones i JOIN users u ON u.id = i.user_id
      WHERE i.codigo = $1 AND u.is_active AND NOT u.pendiente_revision AND u.username !~ '${PATRON_CUENTA_ELIMINADA}'`,
    [c],
  );
  const id = rows[0] ? Number(rows[0].user_id) : null;
  return id && id !== nueva ? id : null;
}

/**
 * La fila de la vista previa, lista para server/seo.ts. La ve cualquiera (WhatsApp, Facebook, buscadores): el nombre del
 * autor es el que ven los demás, nunca su usuario tal cual (en cuentas viejas es su correo).
 */
function compartidaDeFila(r: { id: unknown; tipo: unknown; content: unknown; autor_id: unknown; display_name: unknown; username: unknown }): PublicacionCompartida {
  return {
    id: Number(r.id),
    tipo: esTipo(r.tipo) ? r.tipo : "mensaje",
    nombre: nombrePublico({ id: r.autor_id, displayName: r.display_name, username: r.username }, ""),
    texto: String(r.content ?? ""),
  };
}

/** Para la vista previa de un enlace compartido (server/static.ts): la publicación, si existe y su cuenta no se borró. */
export async function publicacionCompartida(id: number): Promise<PublicacionCompartida | null> {
  const { rows } = await pool.query(
    `SELECT p.id, p.content, COALESCE(x.tipo, 'mensaje') AS tipo, u.id AS autor_id, u.display_name, u.username
       FROM member_posts p JOIN users u ON u.id = p.user_id LEFT JOIN comunidad_publicaciones x ON x.post_id = p.id
      WHERE p.id = $1 AND u.username !~ '${PATRON_CUENTA_ELIMINADA}'`,
    [id],
  );
  return rows[0] ? compartidaDeFila(rows[0]) : null;
}

export function registerComunidadRoutes(app: Express) {
  app.get("/api/comunidad/muro", async (req, res) => {
    try {
      const [yo, fuera] = await mirada(req);
      const tipo = esTipo(req.query.tipo) ? req.query.tipo : null;
      const antes = numero(req.query.antes);
      const base: unknown[] = tipo ? [yo, fuera, tipo] : [yo, fuera];
      const delTipo = tipo ? ` AND COALESCE(x.tipo, 'mensaje') = $3` : "";
      // de una en una: PGlite (la copia local) no aguanta muchas a la vez
      const fijadas = antes
        ? []
        : (await pool.query(`${MURO} AND x.fijada_at IS NOT NULL${delTipo} ORDER BY x.fijada_at DESC LIMIT ${MAX_FIJADAS}`, base)).rows.map(deFila);
      const { rows } = await pool.query(
        `${MURO} AND x.fijada_at IS NULL${delTipo}${antes ? ` AND p.id < $${base.length + 1}` : ""} ORDER BY p.id DESC LIMIT ${POR_PAGINA + 1}`,
        antes ? [...base, antes] : base,
      );
      res.set("Cache-Control", "no-store");
      res.json({ fijadas, publicaciones: rows.slice(0, POR_PAGINA).map(deFila), mas: rows.length > POR_PAGINA } satisfies Muro);
    } catch (err) {
      fallo(res, "muro", err);
    }
  });

  app.get("/api/comunidad/publicacion/:id", async (req, res) => {
    const id = numero(req.params.id);
    if (!id) return res.status(404).json({ message: "Esta publicación ya no está." });
    try {
      const [yo, fuera] = await mirada(req);
      const { rows } = await pool.query(`${MURO} AND p.id = $3`, [yo, fuera, id]);
      if (!rows[0]) return res.status(404).json({ message: "Esta publicación ya no está." });
      res.set("Cache-Control", "no-store");
      res.json(deFila(rows[0]));
    } catch (err) {
      fallo(res, "una", err);
    }
  });

  app.post("/api/comunidad/:id/amen", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (!req.user!.isActive) return res.sendStatus(403);
    const id = numero(req.params.id);
    try {
      if (!id || !(await pool.query(`SELECT 1 FROM member_posts WHERE id = $1`, [id])).rows[0]) return res.status(404).json({ message: "Esta publicación ya no está." });
      const quitado = await pool.query(`DELETE FROM comunidad_amen WHERE post_id = $1 AND user_id = $2`, [id, req.user!.id]);
      if (!quitado.rowCount) await pool.query(`INSERT INTO comunidad_amen (post_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [id, req.user!.id]);
      const { rows } = await pool.query(`SELECT count(*)::int AS n FROM comunidad_amen WHERE post_id = $1`, [id]);
      res.json({ amen: Number(rows[0]?.n ?? 0), mio: !quitado.rowCount });
    } catch (err) {
      fallo(res, "amen", err);
    }
  });

  app.get("/api/comunidad/invitacion", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    // invitar es de las cuentas aprobadas (quienInvita tampoco cuenta el código de una cuenta en revisión)
    if (!req.user!.isActive || req.user!.pendienteRevision) return res.sendStatus(403);
    const yo = req.user!.id;
    try {
      const leer = async () => (await pool.query(`SELECT codigo FROM comunidad_invitaciones WHERE user_id = $1`, [yo])).rows[0]?.codigo as string | undefined;
      let codigo = await leer();
      // la primera vez se crea, al azar (10 letras: no se puede adivinar)
      for (let i = 0; !codigo && i < 5; i++) {
        await pool.query(`INSERT INTO comunidad_invitaciones (user_id, codigo) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [yo, randomBytes(8).toString("base64url").slice(0, 10)]);
        codigo = await leer();
      }
      if (!codigo) throw new Error("no se pudo crear el código");
      const { rows } = await pool.query(`SELECT count(*)::int AS n FROM miembros_origen WHERE por_medio_de = $1 AND fuente = 'invitacion'`, [yo]);
      res.set("Cache-Control", "no-store");
      res.json({ codigo, unidos: Number(rows[0]?.n ?? 0) } satisfies Invitacion);
    } catch (err) {
      fallo(res, "invitacion", err);
    }
  });

  app.post("/api/admin/comunidad/:id/fijar", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const id = numero(req.params.id);
    const fijar = req.body?.fijada !== false;
    try {
      if (!id || !(await pool.query(`SELECT 1 FROM member_posts WHERE id = $1`, [id])).rows[0]) return res.status(404).json({ message: "Esta publicación ya no está." });
      if (fijar) {
        const { rows } = await pool.query(`SELECT count(*)::int AS n FROM comunidad_publicaciones WHERE fijada_at IS NOT NULL AND post_id <> $1`, [id]);
        if (Number(rows[0]?.n ?? 0) >= MAX_FIJADAS) return res.status(400).json({ message: "Ya hay 3 publicaciones fijadas arriba: suelta una antes." });
        await pool.query(
          `INSERT INTO comunidad_publicaciones (post_id, fijada_at, fijada_por) VALUES ($1, now(), $2)
           ON CONFLICT (post_id) DO UPDATE SET fijada_at = now(), fijada_por = EXCLUDED.fijada_por`,
          [id, req.user!.id],
        );
      } else {
        await pool.query(`UPDATE comunidad_publicaciones SET fijada_at = NULL, fijada_por = NULL WHERE post_id = $1`, [id]);
      }
      res.json({ fijada: fijar });
    } catch (err) {
      fallo(res, "fijar", err);
    }
  });
}
