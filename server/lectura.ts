/**
 * La Biblioteca por dentro (shared/lectura.ts): buscar en la Biblia, los capítulos que cada quien leyó, lo que resaltó y anotó,
 * y sus planes por días. El texto y sus proveedores están en server/bible.ts; la racha y los desafíos, en server/club.ts, que
 * además marca solo en los planes cada capítulo leído. Un plan ajeno solo se ve si su dueño lo compartió.
 */
import type { Express, Request, Response } from "express";
import { z } from "zod";
import { sinApartados } from "./bloqueos";
import { buscarEnLaBiblia, capituloRv1909Local } from "./bible";
import { corregirCapitulo } from "./biblia-erratas";
import { pool } from "./db";
import { deUnaVez } from "./de-una-vez";
import { BIBLE_BOOK_CHAPTERS, bibleBookNumber } from "@shared/bible";
import { isDateString, localDate } from "@shared/club";
import {
  LIBROS, TOPE_DIAS, capitulosDe, comienzoAlDia, diasDeAntes, diasReales, loQueQueda, tramos, verPlan,
  type CapituloDelPlan, type Marca, type PlanAbierto, type PlanEnLista,
} from "@shared/lectura";
import { HIGHLIGHT_COLORS } from "@shared/schema";
import { nombrePublico } from "@shared/alias";

/** Cuántos días dura cada plan, desde cuándo y de cuál se copió. Los de antes lo decían en la descripción. */
export const LECTURA_SQL = `
ALTER TABLE reading_plans ADD COLUMN IF NOT EXISTS dias integer;
ALTER TABLE reading_plans ADD COLUMN IF NOT EXISTS empieza text;
ALTER TABLE reading_plans ADD COLUMN IF NOT EXISTS origen integer;
CREATE INDEX IF NOT EXISTS reading_plan_items_plan_idx ON reading_plan_items (plan_id, sort_order);
`;

const LIBRO = z.string().refine((l) => LIBROS.includes(l), "Ese libro no existe");
const FECHA = z.string().refine(isDateString, "Esa fecha no es válida");
const TITULO = z.string().trim().min(1, "Falta el nombre del plan").max(80, "El nombre es muy largo");
const DIAS = z.number().int().min(1).max(TOPE_DIAS);
export const FORMA_PLAN = z.object({
  titulo: TITULO, libros: z.array(LIBRO).max(66).optional(), copiarDe: z.number().int().positive().optional(),
  dias: DIAS, empieza: FECHA.nullable(), publico: z.boolean(),
}).refine((p) => !!p.libros?.length || !!p.copiarDe, "Elige qué quieres leer");
const CAMBIO_PLAN = z.object({ titulo: TITULO, publico: z.boolean(), dias: DIAS, empieza: FECHA.nullable(), alDia: z.literal(true), deNuevo: z.literal(true), hoy: FECHA }).partial();
export const FORMA_RESALTADO = z.object({
  libro: LIBRO, capitulo: z.number().int().positive(), versos: z.array(z.number().int().min(1).max(200)).min(1).max(200),
  color: z.string().refine((c) => c in HIGHLIGHT_COLORS, "Ese color no existe").nullable(),
});
const MARCAR = z.object({ ids: z.array(z.number().int().positive()).min(1).max(400), hecho: z.boolean() });

type FilaPlan = { id: number; user_id: number; title: string; description: string | null; is_public: boolean; dias: number | null; empieza: string | null; autor?: string | null; siguen?: number };

async function capitulosDePlanes(ids: number[]): Promise<Map<number, CapituloDelPlan[]>> {
  const m = new Map<number, CapituloDelPlan[]>(ids.map((id) => [id, []]));
  if (!ids.length) return m;
  const { rows } = await pool.query(`SELECT id, plan_id, book, chapter, is_completed FROM reading_plan_items WHERE plan_id = ANY($1::int[]) ORDER BY plan_id, sort_order, id`, [ids]);
  for (const r of rows) m.get(r.plan_id)?.push({ id: r.id, libro: r.book, capitulo: r.chapter, hecho: r.is_completed });
  return m;
}
const diasDe = (p: FilaPlan, total: number) => diasReales(total, p.dias ?? diasDeAntes(p.description, total));

async function enLista(filas: FilaPlan[], hoy: string, ajenos: boolean): Promise<PlanEnLista[]> {
  const caps = await capitulosDePlanes(filas.map((p) => p.id));
  return filas.map((p) => {
    // de un plan ajeno no se cuenta por dónde va su dueño
    const suyos = ajenos ? caps.get(p.id)!.map((c) => ({ ...c, hecho: false })) : caps.get(p.id)!;
    const empieza = ajenos ? null : p.empieza;
    return {
      ...verPlan({ dias: diasDe(p, suyos.length), empieza }, suyos, hoy),
      id: p.id, titulo: p.title, empieza, publico: p.is_public, autor: p.autor ?? null, siguen: p.siguen ?? 0, libros: [...new Set(suyos.map((c) => c.libro))],
    };
  });
}

/** Las columnas del dueño del plan; `conAutor` arma con ellas su nombre. */
const DEL_AUTOR = "u.display_name AS autor_nombre, u.username AS autor_usuario";
type FilaConAutor = FilaPlan & { autor_nombre?: unknown; autor_usuario?: unknown };
/** El dueño del plan como lo ven los demás: un plan compartido lo ve cualquiera, y su usuario puede ser su correo. */
export function conAutor({ autor_nombre, autor_usuario, ...p }: FilaConAutor): FilaPlan {
  return { ...p, autor: nombrePublico({ id: p.user_id, displayName: autor_nombre, username: autor_usuario }) };
}

const elPlan = async (id: number): Promise<FilaPlan | undefined> => {
  const fila = (await pool.query(`SELECT p.*, ${DEL_AUTOR} FROM reading_plans p JOIN users u ON u.id = p.user_id WHERE p.id = $1`, [id])).rows[0];
  return fila ? conAutor(fila) : undefined;
};
const elDia = (req: Request) => (isDateString(req.query.hoy) ? req.query.hoy : localDate());

/** Lo que resaltó y anotó, con el texto de la RV1960 si ya está guardado en la base (y si no, el de la RV1909). */
async function marcasDe(yo: number): Promise<Marca[]> {
  const { rows } = await pool.query(
    `SELECT * FROM (
       SELECT id, 'resaltado' AS tipo, book, chapter, verse_start AS desde, verse_end AS hasta, color, NULL AS nota, created_at FROM bible_highlights WHERE user_id = $1
       UNION ALL
       SELECT id, 'nota', book, chapter, verse, verse, NULL, content, created_at FROM bible_notes WHERE user_id = $1
     ) m ORDER BY created_at DESC NULLS LAST, id DESC LIMIT 500`, [yo]);
  const claves = [...new Set(rows.map((r) => `${bibleBookNumber(r.book)}|${r.chapter}`))].map((c) => c.split("|").map(Number));
  const { rows: caps } = claves.length
    ? await pool.query(`SELECT libro, capitulo, versos FROM biblia_capitulos WHERE version = 'rv1960' AND (libro, capitulo) IN (SELECT * FROM unnest($1::int[], $2::int[]))`, [claves.map((c) => c[0]), claves.map((c) => c[1])])
    : { rows: [] };
  const textos = new Map<string, { verse: number; text: string }[]>(caps.map((c) => [`${c.libro}|${c.capitulo}`, corregirCapitulo("rv1960", c.libro, c.capitulo, c.versos, () => capituloRv1909Local(c.libro, c.capitulo))]));
  return rows.map((r) => {
    const n = bibleBookNumber(r.book);
    const versos = textos.get(`${n}|${r.chapter}`) ?? capituloRv1909Local(n, r.chapter) ?? [];
    return {
      id: r.id, tipo: r.tipo, libro: r.book, capitulo: r.chapter, desde: r.desde, hasta: r.hasta, color: r.color, nota: r.nota,
      texto: versos.filter((v) => v.verse >= r.desde && v.verse <= r.hasta).map((v) => v.text).join(" ").slice(0, 400), cuando: r.created_at ? new Date(r.created_at).toISOString() : null,
    };
  });
}

/** Pinta (o despinta) unos versículos. Si ya había un resaltado que los tocaba, lo demás de ese se queda como estaba. */
export async function resaltar(yo: number, { libro, capitulo, versos, color }: z.infer<typeof FORMA_RESALTADO>): Promise<void> {
  const quitar = new Set(versos);
  await deUnaVez(async (c) => {
    const poner = (desde: number, hasta: number, conColor: string) =>
      c.query(`INSERT INTO bible_highlights (user_id, book, chapter, verse_start, verse_end, color) VALUES ($1, $2, $3, $4, $5, $6)`, [yo, libro, capitulo, desde, hasta, conColor]);
    const { rows } = await c.query(`DELETE FROM bible_highlights WHERE user_id = $1 AND book = $2 AND chapter = $3 AND EXISTS (SELECT 1 FROM unnest($4::int[]) v WHERE v BETWEEN verse_start AND verse_end) RETURNING verse_start, verse_end, color`, [yo, libro, capitulo, versos]);
    for (const r of rows) for (const [a, b] of loQueQueda(r.verse_start, r.verse_end, quitar)) await poner(a, b, r.color);
    if (color) for (const [a, b] of tramos(versos)) await poner(a, b, color);
  });
}

export async function empezarPlan(yo: number, x: z.infer<typeof FORMA_PLAN>): Promise<number | null> {
  let caps: { libro: string; capitulo: number }[] = capitulosDe([...new Set(x.libros ?? [])]);
  if (x.copiarDe) {
    const otro = await elPlan(x.copiarDe);
    if (!otro || (!otro.is_public && otro.user_id !== yo)) return null;
    caps = (await capitulosDePlanes([otro.id])).get(otro.id)!;
  }
  if (!caps.length) return null;
  return deUnaVez(async (c) => {
    const { rows } = await c.query(`INSERT INTO reading_plans (user_id, title, is_public, dias, empieza, origen) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [yo, x.titulo, x.publico, diasReales(caps.length, x.dias), x.empieza, x.copiarDe ?? null]);
    await c.query(`INSERT INTO reading_plan_items (plan_id, book, chapter, sort_order) SELECT $1, b, n, o - 1 FROM unnest($2::text[], $3::int[]) WITH ORDINALITY AS t(b, n, o)`,
      [rows[0].id, caps.map((k) => k.libro), caps.map((k) => k.capitulo)]);
    return rows[0].id as number;
  });
}

/** Cambia un plan propio. «Al día»: el calendario se corre para que hoy toque lo primero sin leer. «De nuevo»: todo sin leer. */
export async function cambiarPlan(yo: number, id: number, x: z.infer<typeof CAMBIO_PLAN>): Promise<boolean> {
  const p = await elPlan(id);
  if (!p || p.user_id !== yo) return false;
  const hoy = x.hoy ?? localDate();
  const caps = (await capitulosDePlanes([id])).get(id)!;
  const dias = diasReales(caps.length, x.dias ?? diasDe(p, caps.length));
  const empieza = x.deNuevo ? (p.empieza ? hoy : null) : x.alDia ? comienzoAlDia(dias, caps, hoy) : x.empieza === undefined ? p.empieza : x.empieza;
  await deUnaVez(async (c) => {
    if (x.deNuevo) await c.query(`UPDATE reading_plan_items SET is_completed = false, completed_at = NULL WHERE plan_id = $1`, [id]);
    await c.query(`UPDATE reading_plans SET title = $2, is_public = $3, dias = $4, empieza = $5 WHERE id = $1`, [id, x.titulo ?? p.title, x.publico ?? p.is_public, dias, empieza]);
  });
  return true;
}

/** Si esa persona es quien lo escribió o lo compartió: cada quien borra lo suyo. */
export async function esDe(tabla: "reading_club_comments" | "library_resources", id: number, usuario: number): Promise<boolean> {
  const { rows } = await pool.query(`SELECT 1 FROM ${tabla} WHERE id = $1 AND user_id = $2`, [id, usuario]);
  return rows.length > 0;
}

export function registerLecturaRoutes(app: Express) {
  const con = (hacer: (req: Request, res: Response, yo: number) => Promise<unknown>) => async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (!req.user!.isActive) return res.sendStatus(403);
    try {
      await hacer(req, res, req.user!.id);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.issues[0]?.message ?? "Revisa los datos" });
      console.error("[lectura]", err);
      if (!res.headersSent) res.status(500).json({ message: "No se pudo. Inténtalo otra vez." });
    }
  };
  const noEsta = (res: Response) => res.status(404).json({ message: "Ese plan ya no está" });

  // Buscar es para todos, como leer.
  app.get("/api/bible/buscar", (req, res) => {
    const q = String(req.query.q ?? "").slice(0, 80);
    const libro = LIBROS.includes(String(req.query.libro)) ? String(req.query.libro) : undefined;
    const desde = Math.max(0, Math.min(5000, Math.trunc(Number(req.query.desde)) || 0));
    res.set("Cache-Control", "public, max-age=3600").json(buscarEnLaBiblia(q, { libro, desde }));
  });

  app.get("/api/bible/avance", con(async (_req, res, yo) => {
    const { rows } = await pool.query(`SELECT book, array_agg(DISTINCT chapter ORDER BY chapter) AS caps FROM bible_reading_log WHERE user_id = $1 GROUP BY book`, [yo]);
    res.json(Object.fromEntries(rows.map((r) => [r.book, r.caps])));
  }));
  app.get("/api/bible/marcas", con(async (_req, res, yo) => res.json(await marcasDe(yo))));
  app.put("/api/bible/resaltado", con(async (req, res, yo) => {
    const x = FORMA_RESALTADO.parse(req.body);
    if (x.capitulo > BIBLE_BOOK_CHAPTERS[x.libro]) return res.status(400).json({ message: "Ese capítulo no existe" });
    await resaltar(yo, x);
    res.json({ ok: true });
  }));

  app.get("/api/lectura/planes", con(async (req, res, yo) => {
    const { rows } = await pool.query(`SELECT p.*, (SELECT count(*)::int FROM reading_plans o WHERE o.origen = p.id AND o.user_id <> p.user_id) AS siguen FROM reading_plans p WHERE p.user_id = $1 ORDER BY p.created_at DESC, p.id DESC`, [yo]);
    res.json(await enLista(rows, elDia(req), false));
  }));
  app.get("/api/lectura/compartidos", con(async (req, res, yo) => {
    const { rows } = await pool.query(
      `SELECT p.*, ${DEL_AUTOR}, (SELECT count(*)::int FROM reading_plans o WHERE o.origen = p.id AND o.user_id <> p.user_id) AS siguen
       FROM reading_plans p JOIN users u ON u.id = p.user_id WHERE p.is_public AND p.user_id <> $1 ORDER BY p.created_at DESC LIMIT 60`, [yo]);
    res.json(await enLista(await sinApartados(req, (rows as FilaConAutor[]).map(conAutor), (p) => p.user_id), elDia(req), true));
  }));
  app.get("/api/lectura/planes/:id", con(async (req, res, yo) => {
    const p = await elPlan(Number(req.params.id) || 0);
    const mio = p?.user_id === yo;
    if (!p || (!mio && !p.is_public)) return noEsta(res);
    const caps = (await capitulosDePlanes([p.id])).get(p.id)!;
    const x: PlanAbierto = {
      id: p.id, titulo: p.title, empieza: mio ? p.empieza : null, dias: diasDe(p, caps.length), publico: p.is_public, autor: mio ? null : p.autor ?? null, mio,
      capitulos: mio ? caps : caps.map((c) => ({ ...c, hecho: false })),
    };
    res.json(x);
  }));
  app.post("/api/lectura/planes", con(async (req, res, yo) => {
    const id = await empezarPlan(yo, FORMA_PLAN.parse(req.body));
    return id ? res.status(201).json({ id }) : noEsta(res);
  }));
  app.patch("/api/lectura/planes/:id", con(async (req, res, yo) =>
    (await cambiarPlan(yo, Number(req.params.id) || 0, CAMBIO_PLAN.parse(req.body))) ? res.json({ ok: true }) : noEsta(res)));
  app.delete("/api/lectura/planes/:id", con(async (req, res, yo) => {
    const id = Number(req.params.id) || 0;
    if ((await elPlan(id))?.user_id !== yo) return noEsta(res);
    await deUnaVez(async (c) => {
      await c.query(`DELETE FROM reading_plan_items WHERE plan_id = $1`, [id]);
      await c.query(`DELETE FROM reading_plans WHERE id = $1`, [id]);
    });
    res.json({ ok: true });
  }));
  // Lo que se leyó en la Biblia de papel, de un capítulo o de un día entero. No cuenta en el club: eso es lo leído aquí.
  app.post("/api/lectura/planes/:id/marcar", con(async (req, res, yo) => {
    const { ids, hecho } = MARCAR.parse(req.body);
    const { rowCount } = await pool.query(
      `UPDATE reading_plan_items SET is_completed = $3, completed_at = CASE WHEN $3 THEN now() END
       WHERE id = ANY($2::int[]) AND plan_id = $1 AND plan_id IN (SELECT id FROM reading_plans WHERE user_id = $4)`, [Number(req.params.id) || 0, ids, hecho, yo]);
    return rowCount ? res.json({ ok: true }) : noEsta(res);
  }));
}
