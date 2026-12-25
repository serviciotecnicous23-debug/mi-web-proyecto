/**
 * La cartelera del salón y los mensajes a cada alumno (13-dic-2026, pedido de Luis; docs/academia-mensajes.md).
 * - La cartelera: anuncios que todos los alumnos ven en su salón, con fecha para empezar y para terminar, y los fijados
 *   arriba. Los publica quien tiene la capacidad «cartelera» (shared/academia-permisos.ts).
 * - Los mensajes: a un alumno, a varios o a un grupo (los que no estudian hace días), ahora o programados, con
 *   plantillas que se completan con los datos de cada uno. Llegan a su bandeja (/academia/mensajes), a la campana y al
 *   teléfono si activó los avisos. Los escribe quien tiene la capacidad «mensajes», solo a los alumnos que puede ver.
 * Nada corre de fondo (CLAUDE.md): un programado se ve en la bandeja desde su hora, y su aviso (campana y teléfono)
 * sale cuando alguien entra a la academia después de esa hora (entregarPendientes, como mucho una vez por minuto).
 * Las horas se guardan como «ahora más tantos segundos» del lado de la base, así no dependen de la zona del equipo.
 */
import type { Express } from "express";
import { pool } from "./db";
import { storage } from "./storage";
import { isPushConfigured, sendPushToMany } from "./push";
import { accesoDe, frenar } from "./academia-comun";
import { filasDe, permisoDe } from "./academia-direccion";
import { alcanceDe, rolAcademia } from "@shared/academia-permisos";
import {
  CARGO_MENTOR,
  GRUPOS,
  LIMITES_MENSAJE,
  TIPOS_ANUNCIO,
  TIPOS_MENSAJE,
  cargoDe,
  diasDesde,
  entraEnGrupo,
  rellenar,
  type AnuncioVista,
  type CarteleraVista,
  type DestinatarioVista,
  type GrupoMensaje,
  type MensajeEnviado,
  type MensajeVista,
  type MensajesPanelVista,
  type TipoAnuncio,
  type TipoMensaje,
} from "@shared/academia-mensajes";

export const MENSAJES_SQL = `
CREATE TABLE IF NOT EXISTS "academia_anuncios" (
  "id" serial PRIMARY KEY,
  "autor_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "tipo" text NOT NULL DEFAULT 'anuncio',
  "titulo" text NOT NULL,
  "texto" text NOT NULL,
  "enlace" text,
  "fijado" boolean NOT NULL DEFAULT false,
  "desde" timestamp NOT NULL DEFAULT now(),
  "hasta" timestamp,
  "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS "academia_mensajes" (
  "id" serial PRIMARY KEY,
  "alumno_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "autor_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "tipo" text NOT NULL DEFAULT 'mensaje',
  "titulo" text NOT NULL,
  "texto" text NOT NULL,
  "enviar_at" timestamp NOT NULL DEFAULT now(),
  "enviado" boolean NOT NULL DEFAULT false,
  "leido_at" timestamp,
  "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "academia_mensajes_alumno" ON "academia_mensajes" ("alumno_id", "enviar_at");
CREATE INDEX IF NOT EXISTS "academia_mensajes_pendientes" ON "academia_mensajes" ("enviar_at") WHERE NOT "enviado";
`;

const limpio = (v: unknown, max: number) => String(v ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);
/** Cómo se llama quien escribe (nunca su usuario ni su correo). */
const nombreDe = (v: unknown) => String(v ?? "").trim() || "Academia Avivando el Fuego";
const esDireccion = (role: string) => rolAcademia(role) === "direccion";

/** Segundos desde ahora hasta una fecha que manda el panel (null: ahora). Error si no es válida o está muy lejos. */
function segundosHasta(v: unknown): number | null | "mala" | "lejos" {
  if (v == null || v === "") return null;
  const t = Date.parse(String(v));
  if (!Number.isFinite(t)) return "mala";
  if (t > Date.now() + LIMITES_MENSAJE.diasProgramar * 86_400_000) return "lejos";
  return Math.max(0, Math.round((t - Date.now()) / 1000));
}

// ---------------------------------------------------------------- la cartelera

async function anunciosDe(todos: boolean): Promise<AnuncioVista[]> {
  const { rows } = await pool.query(
    `SELECT a.id, a.tipo, a.titulo, a.texto, a.enlace, a.fijado, a.desde, a.hasta, u.display_name AS de, u.role AS rol,
            CASE WHEN a.desde > now() THEN 'programado' WHEN a.hasta IS NOT NULL AND a.hasta <= now() THEN 'vencido' ELSE 'visible' END AS estado
       FROM academia_anuncios a LEFT JOIN users u ON u.id = a.autor_id
      ${todos ? "" : "WHERE a.desde <= now() AND (a.hasta IS NULL OR a.hasta > now())"}
      ORDER BY ${todos ? "a.created_at DESC" : "a.fijado DESC, a.desde DESC"}
      LIMIT ${todos ? 100 : 12}`,
  );
  return rows.map((r: any) => ({
    id: Number(r.id),
    tipo: r.tipo as TipoAnuncio,
    titulo: r.titulo,
    texto: r.texto,
    enlace: r.enlace ?? null,
    fijado: !!r.fijado,
    de: nombreDe(r.de),
    cargo: cargoDe(r.rol),
    desde: iso(r.desde)!,
    hasta: iso(r.hasta),
    ...(todos ? { estado: r.estado } : {}),
  }));
}

// ---------------------------------------------------------------- lo que mandan los mentores (academia-mentores.ts)

/** A quiénes de esta lista les escribió esta persona en las últimas horas. */
export async function escritosHacePoco(autorId: number, alumnos: number[], horas: number): Promise<Set<number>> {
  if (!alumnos.length) return new Set();
  const { rows } = await pool.query(
    `SELECT DISTINCT alumno_id FROM academia_mensajes WHERE autor_id = $1 AND alumno_id = ANY($2::int[]) AND created_at > now() - ($3::int * interval '1 hour')`,
    [autorId, alumnos, horas],
  );
  return new Set(rows.map((r: any) => Number(r.alumno_id)));
}

/** Un mensaje de una persona a un alumno, que sale ahora: a su bandeja, a la campana y, si activó los avisos, al teléfono. */
export async function mandarMensaje(autorId: number, alumnoId: number, tipo: TipoMensaje, titulo: string, texto: string): Promise<void> {
  const { rows } = await pool.query(
    `INSERT INTO academia_mensajes (alumno_id, autor_id, tipo, titulo, texto, enviado) VALUES ($1, $2, $3, $4, $5, true) RETURNING id, alumno_id, titulo, texto`,
    [alumnoId, autorId, tipo, titulo.slice(0, 200), texto.slice(0, 2400)],
  );
  await entregar(rows as PorEntregar[]);
}

// ---------------------------------------------------------------- la entrega (campana y teléfono)

type PorEntregar = { id: number; alumno_id: number; titulo: string; texto: string };

/** Deja el aviso en la campana de cada alumno y, si activó los avisos, en su teléfono (uno por alumno). */
async function entregar(filas: PorEntregar[]): Promise<void> {
  if (!filas.length) return;
  await pool.query(
    `INSERT INTO notifications (user_id, type, title, content, link)
     SELECT u, 'academia', t, c, '/academia/mensajes' FROM unnest($1::int[], $2::text[], $3::text[]) AS v(u, t, c)`,
    [filas.map((f) => Number(f.alumno_id)), filas.map((f) => String(f.titulo).slice(0, 200)), filas.map((f) => String(f.texto).slice(0, 1000))],
  );
  if (!isPushConfigured) return;
  const porAlumno = new Map<number, PorEntregar>();
  for (const f of filas) porAlumno.set(Number(f.alumno_id), f);
  for (const [alumnoId, f] of [...porAlumno].slice(0, 300)) {
    try {
      const subs = await storage.getPushSubscriptionsByUser(alumnoId);
      if (!subs.length) continue;
      const vencidas = await sendPushToMany(
        subs.map((s) => ({ id: s.id, subscription: { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } } })),
        { title: String(f.titulo).slice(0, 80), body: String(f.texto).slice(0, 160), url: "/academia/mensajes", tag: `academia-mensaje-${f.id}`, icon: "/icons/icon-192.png?v=6" },
        { ttl: 86_400 },
      );
      if (vencidas.length) await storage.deletePushSubscriptionsByIds(vencidas);
    } catch (err) {
      console.error("[academia] mensajes, aviso al teléfono:", err);
    }
  }
}

let ultimaRevision = 0;
/** Los programados cuya hora ya pasó: se marcan entregados y se avisan (como mucho una vez por minuto, al entrar alguien). */
export async function entregarPendientes(): Promise<void> {
  if (Date.now() - ultimaRevision < 60_000) return;
  ultimaRevision = Date.now();
  const { rows } = await pool.query(
    `UPDATE academia_mensajes SET enviado = true
      WHERE id IN (SELECT id FROM academia_mensajes WHERE NOT enviado AND enviar_at <= now() ORDER BY enviar_at LIMIT 500)
      RETURNING id, alumno_id, titulo, texto`,
  );
  await entregar(rows as PorEntregar[]);
}

const revisar = () => entregarPendientes().catch((err) => console.error("[academia] mensajes programados:", err));

export function registerAcademiaMensajesRoutes(app: Express) {
  // ---------------------------------------------------------------- el alumno

  // La cartelera del salón y cuántos mensajes tiene sin leer.
  app.get("/api/academia/cartelera", async (req, res) => {
    try {
      const acceso = await accesoDe(req);
      if (!acceso.userId) return res.status(401).json({ message: "Entra con tu cuenta." });
      await revisar();
      const [anuncios, { rows }] = await Promise.all([
        anunciosDe(false),
        pool.query(`SELECT COUNT(*)::int AS n FROM academia_mensajes WHERE alumno_id = $1 AND leido_at IS NULL AND enviar_at <= now()`, [acceso.userId]),
      ]);
      const out: CarteleraVista = { anuncios, sinLeer: Number(rows[0]?.n ?? 0) };
      res.setHeader("Cache-Control", "no-store");
      res.json(out);
    } catch (err) {
      console.error("[academia] cartelera:", err);
      res.sendStatus(500);
    }
  });

  // Mis mensajes (los programados, desde su hora).
  app.get("/api/academia/mensajes", async (req, res) => {
    try {
      const acceso = await accesoDe(req);
      if (!acceso.userId) return res.status(401).json({ message: "Entra con tu cuenta." });
      await revisar();
      const { rows } = await pool.query(
        `SELECT m.id, m.tipo, m.titulo, m.texto, m.enviar_at, m.leido_at, u.display_name AS de, u.role AS rol
           FROM academia_mensajes m LEFT JOIN users u ON u.id = m.autor_id
          WHERE m.alumno_id = $1 AND m.enviar_at <= now() ORDER BY m.enviar_at DESC, m.id DESC LIMIT 100`,
        [acceso.userId],
      );
      const out: MensajeVista[] = rows.map((r: any) => ({
        id: Number(r.id),
        tipo: r.tipo as TipoMensaje,
        titulo: r.titulo,
        texto: r.texto,
        de: nombreDe(r.de),
        cargo: r.tipo === "animo" ? CARGO_MENTOR : cargoDe(r.rol),
        fecha: iso(r.enviar_at)!,
        leido: !!r.leido_at,
      }));
      res.setHeader("Cache-Control", "no-store");
      res.json(out);
    } catch (err) {
      console.error("[academia] mis mensajes:", err);
      res.sendStatus(500);
    }
  });

  // Marcar como leídos (todos, o los de la lista).
  app.post("/api/academia/mensajes/leidos", async (req, res) => {
    try {
      const acceso = await accesoDe(req);
      if (!acceso.userId) return res.status(401).json({ message: "Entra con tu cuenta." });
      const ids = Array.isArray(req.body?.ids)
        ? (req.body.ids as unknown[]).map(Number).filter((x) => Number.isInteger(x) && x > 0).slice(0, 200)
        : null;
      await pool.query(
        `UPDATE academia_mensajes SET leido_at = now() WHERE alumno_id = $1 AND leido_at IS NULL AND enviar_at <= now()${ids ? " AND id = ANY($2::int[])" : ""}`,
        ids ? [acceso.userId, ids] : [acceso.userId],
      );
      res.json({ ok: true });
    } catch (err) {
      console.error("[academia] mensajes leídos:", err);
      res.sendStatus(500);
    }
  });

  // ---------------------------------------------------------------- el panel

  // Lo enviado, la cartelera y los alumnos a quienes se les puede escribir.
  app.get("/api/academia/direccion/mensajes", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "mensajes");
      if (!p) return;
      await revisar();
      const direccion = esDireccion(p.role);
      const cartelera = alcanceDe(p.role, "cartelera") !== "no";
      const [filas, { rows }, anuncios] = await Promise.all([
        filasDe(p, false),
        pool.query(
          `SELECT m.id, m.alumno_id, m.autor_id, m.tipo, m.titulo, m.texto, m.enviar_at, m.enviado, m.leido_at, u.display_name AS de
             FROM academia_mensajes m LEFT JOIN users u ON u.id = m.autor_id
            ${direccion ? "" : "WHERE m.autor_id = $1"} ORDER BY m.created_at DESC, m.id DESC LIMIT 200`,
          direccion ? [] : [p.userId],
        ),
        cartelera ? anunciosDe(true) : Promise.resolve([] as AnuncioVista[]),
      ]);
      const nombres = new Map(filas.map((f) => [f.userId, f.nombre]));
      const enviados: MensajeEnviado[] = rows.map((r: any) => ({
        id: Number(r.id),
        lote: `${r.autor_id ?? 0}-${new Date(r.enviar_at).getTime()}-${r.tipo}`,
        alumnoId: Number(r.alumno_id),
        alumno: nombres.get(Number(r.alumno_id)) ?? "Alumno",
        tipo: r.tipo as TipoMensaje,
        titulo: r.titulo,
        texto: r.texto,
        de: nombreDe(r.de),
        enviarAt: iso(r.enviar_at)!,
        enviado: !!r.enviado,
        leidoAt: iso(r.leido_at),
      }));
      const alumnos: DestinatarioVista[] = filas
        .map((f) => ({ userId: f.userId, nombre: f.nombre, matricula: f.matricula, materia: f.enCurso[0] ?? null, dias: diasDesde(f.ultima) }))
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
      const out: MensajesPanelVista = { enviados, anuncios, alumnos, puede: { cartelera } };
      res.setHeader("Cache-Control", "no-store");
      res.json(out);
    } catch (err) {
      console.error("[academia] panel, mensajes:", err);
      res.sendStatus(500);
    }
  });

  // Escribirle a uno, a varios o a un grupo (ahora o a una hora), con {nombre}, {materia} y {dias} completados.
  app.post("/api/academia/direccion/mensajes", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "mensajes");
      if (!p) return;
      const tipo: TipoMensaje = TIPOS_MENSAJE.some((t) => t.id === req.body?.tipo) ? req.body.tipo : "mensaje";
      const titulo = limpio(req.body?.titulo, LIMITES_MENSAJE.titulo);
      const texto = limpio(req.body?.texto, LIMITES_MENSAJE.texto);
      if (!titulo || !texto) return res.status(400).json({ message: "Escribe el título y el mensaje." });
      const espera = segundosHasta(req.body?.enviarAt);
      if (espera === "mala") return res.status(400).json({ message: "La fecha para enviarlo no es válida." });
      if (espera === "lejos") return res.status(400).json({ message: `Se puede programar hasta ${LIMITES_MENSAJE.diasProgramar} días antes.` });
      const filas = await filasDe(p, false);
      const para = Array.isArray(req.body?.para) ? new Set((req.body.para as unknown[]).map(Number)) : null;
      const grupo = GRUPOS.some((g) => g.id === req.body?.grupo) ? (req.body.grupo as GrupoMensaje) : null;
      const elegidos = para?.size ? filas.filter((f) => para.has(f.userId)) : grupo ? filas.filter((f) => entraEnGrupo(grupo, diasDesde(f.ultima))) : [];
      if (!elegidos.length) return res.status(400).json({ message: "Elige a qué alumnos escribirles." });
      if (elegidos.length > LIMITES_MENSAJE.destinatarios) return res.status(400).json({ message: `Se puede escribir a ${LIMITES_MENSAJE.destinatarios} alumnos por envío.` });
      if (frenar(`amsg:${p.userId}`, 4_000)) return res.status(429).json({ message: "Espera un momento antes de enviar otro." });
      const ahora = espera == null || espera < 5;
      const datos = elegidos.map((f) => {
        const d = { nombre: f.nombre, materia: f.enCurso[0] ?? null, dias: diasDesde(f.ultima) };
        return { id: f.userId, titulo: rellenar(titulo, d).slice(0, 200), texto: rellenar(texto, d).slice(0, 2400) };
      });
      const { rows } = await pool.query(
        `INSERT INTO academia_mensajes (alumno_id, autor_id, tipo, titulo, texto, enviar_at, enviado)
         SELECT a, $1, $2, t, x, now() + ($3::int * interval '1 second'), $4 FROM unnest($5::int[], $6::text[], $7::text[]) AS v(a, t, x)
         RETURNING id, alumno_id, titulo, texto`,
        [p.userId, tipo, ahora ? 0 : espera, ahora, datos.map((d) => d.id), datos.map((d) => d.titulo), datos.map((d) => d.texto)],
      );
      if (ahora) await entregar(rows as PorEntregar[]);
      res.json({ ok: true, enviados: rows.length, programado: !ahora });
    } catch (err) {
      console.error("[academia] panel, enviar mensaje:", err);
      res.sendStatus(500);
    }
  });

  // Quitar un programado que todavía no salió (quien lo escribió, o la Administración). Con ?lote=1, todo su envío
  // (los que salían juntos: de la misma persona, a la misma hora y del mismo tipo).
  app.delete("/api/academia/direccion/mensajes/:mensajeId", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "mensajes");
      if (!p) return;
      const id = Number(req.params.mensajeId);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: "Ese mensaje no existe." });
      const direccion = esDireccion(p.role);
      const donde = req.query.lote === "1"
        ? `(autor_id, enviar_at, tipo) IN (SELECT autor_id, enviar_at, tipo FROM academia_mensajes WHERE id = $1)`
        : `id = $1`;
      const r = await pool.query(
        `DELETE FROM academia_mensajes WHERE ${donde} AND NOT enviado AND enviar_at > now()${direccion ? "" : " AND autor_id = $2"}`,
        direccion ? [id] : [id, p.userId],
      );
      if (!r.rowCount) return res.status(404).json({ message: "Ese mensaje ya salió o no existe." });
      res.json({ ok: true, quitados: r.rowCount });
    } catch (err) {
      console.error("[academia] panel, quitar mensaje:", err);
      res.sendStatus(500);
    }
  });

  // Publicar en la cartelera (ahora o desde una fecha, y hasta una fecha si se quiere).
  app.post("/api/academia/direccion/anuncios", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "cartelera");
      if (!p) return;
      const tipo: TipoAnuncio = TIPOS_ANUNCIO.some((t) => t.id === req.body?.tipo) ? req.body.tipo : "anuncio";
      const titulo = limpio(req.body?.titulo, LIMITES_MENSAJE.titulo);
      const texto = limpio(req.body?.texto, LIMITES_MENSAJE.texto);
      if (!titulo || !texto) return res.status(400).json({ message: "Escribe el título y el anuncio." });
      const enlace = limpio(req.body?.enlace, LIMITES_MENSAJE.enlace) || null;
      if (enlace && !/^\/(?!\/)/.test(enlace) && !/^https:\/\/[^\s]+$/.test(enlace)) {
        return res.status(400).json({ message: "El enlace tiene que empezar con / (una página de la web) o con https://." });
      }
      const desde = segundosHasta(req.body?.desde);
      const hasta = segundosHasta(req.body?.hasta);
      if (desde === "mala" || hasta === "mala") return res.status(400).json({ message: "Una de las fechas no es válida." });
      if (desde === "lejos" || hasta === "lejos") return res.status(400).json({ message: `Las fechas pueden ser hasta ${LIMITES_MENSAJE.diasProgramar} días adelante.` });
      if (hasta != null && hasta <= (desde ?? 0)) return res.status(400).json({ message: "La fecha para quitarlo tiene que ser después de la de publicarlo." });
      if (frenar(`aanu:${p.userId}`, 4_000)) return res.status(429).json({ message: "Espera un momento antes de publicar otro." });
      const { rows } = await pool.query(
        `INSERT INTO academia_anuncios (autor_id, tipo, titulo, texto, enlace, fijado, desde, hasta)
         VALUES ($1, $2, $3, $4, $5, $6, now() + ($7::int * interval '1 second'),
                 CASE WHEN $8::int IS NULL THEN NULL ELSE now() + ($8::int * interval '1 second') END)
         RETURNING id`,
        [p.userId, tipo, titulo, texto, enlace, !!req.body?.fijado, desde ?? 0, hasta],
      );
      res.json({ ok: true, id: Number(rows[0].id) });
    } catch (err) {
      console.error("[academia] panel, publicar anuncio:", err);
      res.sendStatus(500);
    }
  });

  // Quitar un anuncio (quien lo publicó, o la Administración).
  app.delete("/api/academia/direccion/anuncios/:anuncioId", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "cartelera");
      if (!p) return;
      const id = Number(req.params.anuncioId);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: "Ese anuncio no existe." });
      const direccion = esDireccion(p.role);
      const r = await pool.query(`DELETE FROM academia_anuncios WHERE id = $1${direccion ? "" : " AND autor_id = $2"}`, direccion ? [id] : [id, p.userId]);
      if (!r.rowCount) return res.status(404).json({ message: "Ese anuncio ya no está o lo publicó otra persona." });
      res.json({ ok: true });
    } catch (err) {
      console.error("[academia] panel, quitar anuncio:", err);
      res.sendStatus(500);
    }
  });
}
