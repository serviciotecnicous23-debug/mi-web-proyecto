/**
 * «Mi iglesia» (shared/mi-iglesia.ts):
 * - GET /api/mi-iglesia: lo que ve cada quien. Un miembro ve los datos y a quién escribirle; quien administra la iglesia (o
 *   la Administración, con ?iglesia=) ve además a su gente y a quienes piden unirse;
 * - PATCH /api/mi-iglesia/:id: la dirección, el teléfono, las redes… El nombre, el pastor y la alianza los pone la Administración;
 * - POST /api/mi-iglesia/:id/salio: alguien ya no está en la iglesia;
 * - POST /api/member-channeling y PATCH /api/member-channeling/:id: pedir unirse y contestar, cada uno con su aviso.
 */
import type { Express, NextFunction, Request, Response } from "express";
import { z } from "zod";
import { ultimasVeces } from "./admin-miembros";
import { SEGUNDOS, administra, isoDe } from "./admin-resumen";
import { avisarPersona } from "./avisos-panel";
import { pool } from "./db";
import { storage } from "./storage";
import { cualIglesia, type DatosIglesia, type MiIglesia, type PersonaIglesia } from "@shared/mi-iglesia";
import { administraWeb } from "@shared/roles";

const encargadoDe = (req: Request, iglesia: number) => administra(req) || (req.isAuthenticated() && !req.user!.pendienteRevision && req.user!.role === "admin_iglesia" && req.user!.churchId === iglesia);
const PERSONA = 'u.id AS uid, u.username, u.display_name, u.avatar_url, u.role, u.country';
const persona = (r: any): PersonaIglesia => ({ id: Number(r.uid), username: r.username, displayName: r.display_name, avatarUrl: r.avatar_url, role: r.role, country: r.country });

const Texto = (tope: number) => z.string().trim().max(tope, "Es demasiado largo.").transform((x) => x || null);
const Enlace = z.string().trim().max(500).refine((x) => x === "" || /^https?:\/\//i.test(x), "Los enlaces empiezan por https://").transform((x) => x || null);
export const DatosDeContacto = z.object({
  direccion: Texto(300), telefono: Texto(60), descripcion: Texto(2000),
  correo: z.string().trim().max(200).refine((x) => x === "" || z.email().safeParse(x).success, "Revisa el correo.").transform((x) => x || null),
  foto: z.string().trim().max(500).refine((x) => x === "" || /^(https?:\/\/|\/)/i.test(x), "Sube la foto otra vez.").transform((x) => x || null),
  web: Enlace, facebook: Enlace, instagram: Enlace, youtube: Enlace, tiktok: Enlace, twitter: Enlace,
}).partial();
const COLUMNA: Record<keyof z.infer<typeof DatosDeContacto>, string> = { direccion: "address", telefono: "phone", descripcion: "description", correo: "email", foto: "image_url", web: "website", facebook: "facebook", instagram: "instagram", youtube: "youtube", tiktok: "tiktok", twitter: "twitter" };

async function laIglesia(id: number): Promise<DatosIglesia | null> {
  const { rows: [r] } = await pool.query("SELECT * FROM ministry_churches WHERE id = $1", [id]);
  return r ? { id: Number(r.id), nombre: r.name, pastor: r.pastor, ciudad: r.city, pais: r.country, direccion: r.address, telefono: r.phone, correo: r.email, descripcion: r.description, foto: r.image_url, logo: r.logo_url, web: r.website, facebook: r.facebook, instagram: r.instagram, youtube: r.youtube, tiktok: r.tiktok, twitter: r.twitter } : null;
}
/** Quienes administran esa iglesia en la web, y su pastor si tiene cuenta. */
async function encargadosDe(id: number): Promise<PersonaIglesia[]> {
  const { rows } = await pool.query(`SELECT ${PERSONA} FROM users u WHERE u.is_active AND ((u.church_id = $1 AND u.role = 'admin_iglesia') OR u.id = (SELECT pastor_user_id FROM ministry_churches WHERE id = $1)) ORDER BY u.id`, [id]);
  return rows.map(persona);
}

async function loQueVe(req: Request): Promise<MiIglesia> {
  const yo = req.user!;
  const manda = administra(req);
  const iglesias = manda
    ? (await pool.query("SELECT c.id, c.name, (SELECT count(*) FROM member_channeling m WHERE m.target_church_id = c.id AND m.status = 'solicitado') AS piden FROM ministry_churches c ORDER BY c.name")).rows.map((r: any) => ({ id: Number(r.id), nombre: r.name as string, piden: Number(r.piden) }))
    : [];
  const id = manda ? cualIglesia(iglesias, Number(req.query.iglesia) || null, yo.churchId) : yo.churchId ?? null;
  const iglesia = id == null ? null : await laIglesia(id);
  const nada: MiIglesia = { iglesia: null, administra: manda, veAcademia: false, iglesias, encargados: [], miembros: [], piden: [], pendiente: null };
  if (!iglesia) {
    const { rows: [p] } = await pool.query(`SELECT c.name, ${SEGUNDOS("m.requested_at")} AS t FROM member_channeling m JOIN ministry_churches c ON c.id = m.target_church_id WHERE m.user_id = $1 AND m.status = 'solicitado' ORDER BY m.requested_at DESC LIMIT 1`, [yo.id]);
    return { ...nada, pendiente: p ? { iglesia: p.name, fecha: isoDe(p.t) } : null };
  }
  const encargados = await encargadosDe(iglesia.id);
  const dentro = { ...nada, iglesia, encargados, administra: encargadoDe(req, iglesia.id), veAcademia: manda || ["admin_iglesia", "maestro_iglesia"].includes(yo.role) };
  if (!dentro.administra) return dentro;
  const gente = await pool.query(`SELECT ${PERSONA}, EXISTS (SELECT 1 FROM academia_alumnos a WHERE a.user_id = u.id AND a.matricula IS NOT NULL) AS estudia FROM users u WHERE u.church_id = $1 AND u.is_active ORDER BY COALESCE(u.display_name, u.username)`, [iglesia.id]);
  const piden = await pool.query(`SELECT m.id, m.notes, ${SEGUNDOS("m.requested_at")} AS t, ${PERSONA} FROM member_channeling m JOIN users u ON u.id = m.user_id WHERE m.target_church_id = $1 AND m.status = 'solicitado' ORDER BY m.requested_at`, [iglesia.id]);
  const ultimas = await ultimasVeces();
  return {
    ...dentro,
    miembros: gente.rows.map((r: any) => ({ ...persona(r), ultima: ultimas.get(Number(r.uid)) ?? null, estudia: !!r.estudia })),
    piden: piden.rows.map((r: any) => ({ id: Number(r.id), fecha: isoDe(r.t), nota: r.notes, persona: persona(r) })),
  };
}

const avisar = (userId: number, titulo: string, texto: string, ruta: string) => avisarPersona(userId, { tipo: "iglesia", titulo, texto, ruta }).catch((err) => console.error("[mi-iglesia] aviso:", err));

export function registerMiIglesiaRoutes(app: Express) {
  const bien = (hacer: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      await hacer(req, res);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.issues[0]?.message ?? "Revisa los datos." });
      next(err);
    }
  };

  app.get("/api/mi-iglesia", bien(async (req, res) => res.json(await loQueVe(req))));

  app.patch("/api/mi-iglesia/:id", bien(async (req, res) => {
    const id = Number(req.params.id) || 0;
    if (!encargadoDe(req, id)) return res.sendStatus(403);
    const datos = Object.entries(DatosDeContacto.parse(req.body)) as [keyof typeof COLUMNA, string | null][];
    if (datos.length) await pool.query(`UPDATE ministry_churches SET ${datos.map(([campo], k) => `${COLUMNA[campo]} = $${k + 2}`).join(", ")} WHERE id = $1`, [id, ...datos.map(([, valor]) => valor)]);
    const iglesia = await laIglesia(id);
    return iglesia ? res.json(iglesia) : res.sendStatus(404);
  }));

  app.post("/api/mi-iglesia/:id/salio", bien(async (req, res) => {
    const id = Number(req.params.id) || 0;
    if (!encargadoDe(req, id)) return res.sendStatus(403);
    const { userId } = z.object({ userId: z.number().int().positive() }).parse(req.body);
    const quien = await storage.getUser(userId);
    if (!quien || quien.churchId !== id) return res.sendStatus(404);
    if (!["miembro", "usuario"].includes(quien.role)) return res.status(409).json({ message: "Tiene un cargo en la iglesia. Pídele a la Administración que se lo quite primero." });
    await pool.query("UPDATE users SET church_id = NULL, member_type = 'independiente' WHERE id = $1", [userId]);
    await pool.query("UPDATE church_memberships SET status = 'inactivo', left_at = now() WHERE user_id = $1 AND church_id = $2 AND status = 'activo'", [userId, id]);
    const iglesia = await laIglesia(id);
    await avisar(userId, `Ya no estás en la lista de «${iglesia?.nombre}»`, "Si fue un error, pide unirte otra vez o escríbele al pastor.", "/buscar-iglesia");
    res.sendStatus(204);
  }));

  app.post("/api/member-channeling", bien(async (req, res) => {
    const { insertMemberChannelingSchema } = await import("@shared/schema");
    const datos = insertMemberChannelingSchema.parse(req.body);
    const nota = datos.notes?.trim().slice(0, 1000) || null;
    const iglesia = await laIglesia(datos.targetChurchId);
    if (!iglesia) return res.status(404).json({ message: "Esa iglesia ya no está en la lista." });
    if (req.user!.churchId === iglesia.id) return res.status(409).json({ message: "Ya eres parte de esta iglesia." });
    const { rows: [ya] } = await pool.query("SELECT id FROM member_channeling WHERE user_id = $1 AND target_church_id = $2 AND status = 'solicitado' LIMIT 1", [req.user!.id, iglesia.id]);
    if (ya) {
      if (nota) await pool.query("UPDATE member_channeling SET notes = $2 WHERE id = $1", [ya.id, nota]);
      return res.json({ id: Number(ya.id), status: "solicitado" });
    }
    const pedida = await storage.createMemberChanneling(req.user!.id, { targetChurchId: iglesia.id, notes: nota });
    await storage.createAuditLog({ userId: req.user!.id, action: "request_channeling", entityType: "member_channeling", entityId: pedida.id });
    const encargados = (await encargadosDe(iglesia.id)).filter((e) => e.role === "admin_iglesia" || administraWeb(e.role)).map((e) => e.id);
    const aQuien = encargados.length ? encargados : (await pool.query("SELECT id FROM users WHERE role = 'admin' AND is_active")).rows.map((r: any) => Number(r.id));
    for (const a of aQuien) await avisar(a, `Alguien quiere unirse a «${iglesia.nombre}»`, `${req.user!.displayName || req.user!.username} espera respuesta.`, `/mi-iglesia?iglesia=${iglesia.id}`);
    res.status(201).json(pedida);
  }));

  app.patch("/api/member-channeling/:id", bien(async (req, res) => {
    const { status } = z.object({ status: z.enum(["aprobado", "rechazado"], "Estado inválido") }).parse(req.body);
    const id = Number(req.params.id) || 0;
    const { rows: [pedida] } = await pool.query("SELECT user_id, target_church_id, status FROM member_channeling WHERE id = $1", [id]);
    if (!pedida) return res.sendStatus(404);
    if (!encargadoDe(req, Number(pedida.target_church_id))) return res.sendStatus(403);
    if (pedida.status !== "solicitado") return res.status(409).json({ message: "Esta solicitud ya tiene respuesta." });
    const userId = Number(pedida.user_id);
    if (status === "aprobado") await pool.query("UPDATE church_memberships SET status = 'transferido', left_at = now() WHERE user_id = $1 AND status = 'activo'", [userId]);
    const hecha = await storage.resolveMemberChanneling(id, status, req.user!.id);
    // Ya tiene iglesia: lo que pidió en otras no queda esperando.
    if (status === "aprobado") await pool.query("UPDATE member_channeling SET status = 'completado', resolved_at = now(), resolved_by = $2 WHERE user_id = $1 AND status = 'solicitado'", [userId, req.user!.id]);
    await storage.createAuditLog({ userId: req.user!.id, action: "resolve_channeling", entityType: "member_channeling", entityId: id, details: status });
    const iglesia = await laIglesia(Number(pedida.target_church_id));
    if (status === "aprobado") await avisar(userId, `Ya eres parte de «${iglesia?.nombre}»`, "Entra a «Mi iglesia» para ver sus datos y a quién escribirle.", "/mi-iglesia");
    else await avisar(userId, `Esta vez no te unieron a «${iglesia?.nombre}»`, "Puedes escribirle al pastor o buscar otra iglesia de la red.", "/buscar-iglesia");
    res.json(hecha);
  }));
}
