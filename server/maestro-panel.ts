/**
 * El panel del maestro (/maestro, shared/maestro-panel.ts):
 * - GET /api/maestro/clases: las clases de sus cursos, de hace un mes y medio en adelante;
 * - POST /api/maestro/cursos/:id/clases: programar una clase o varias semanas seguidas, con un solo aviso;
 * - POST /api/maestro/cursos/:id/anuncios: publicar un anuncio y, si quiere, avisarles a los que estudian.
 */
import type { Express, Request } from "express";
import { z } from "zod";
import { SEGUNDOS, isoDe } from "./admin-resumen";
import { avisarPersona } from "./avisos-panel";
import { pool } from "./db";
import { cuandoEs } from "./eventos-panel";
import { storage } from "./storage";
import { VECES_MAX, titulosSeguidos, type ClaseMaestro } from "@shared/maestro-panel";
import { administraWeb } from "@shared/roles";

const ENSENAN = ["obrero", "maestro_ministerio", "maestro_iglesia", "admin_iglesia"];
const ensena = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && (administraWeb(req.user!.role) || ENSENAN.includes(req.user!.role));
/** El curso, si quien pide es su maestro o la Administración. */
async function suCurso(req: Request) {
  if (!ensena(req)) return null;
  const curso = await storage.getCourse(Number(req.params.id) || 0);
  return curso && (administraWeb(req.user!.role) || curso.teacherId === req.user!.id) ? curso : null;
}
async function avisarAlCurso(cursoId: number, titulo: string, texto: string) {
  const { rows } = await pool.query("SELECT user_id FROM enrollments WHERE course_id = $1 AND status = 'aprobado'", [cursoId]);
  for (const r of rows) await avisarPersona(Number(r.user_id), { tipo: "curso", titulo, texto, ruta: `/aula/${cursoId}` }).catch((err) => console.error("[maestro] aviso:", err));
}

const Enlace = z.string().trim().max(500).refine((x) => x === "" || /^https?:\/\//i.test(x), "El enlace debe empezar por https://").nullish().transform((x) => x || null);
export const ClasesNuevas = z.object({
  titulo: z.string().trim().min(1, "Ponle un título.").max(120),
  detalle: z.string().trim().max(1000).nullish().transform((x) => x || null),
  fechas: z.array(z.string().datetime({ offset: true, message: "Revisa la fecha." })).min(1).max(VECES_MAX),
  minutos: z.number().int().min(5, "Revisa cuánto dura.").max(600, "Revisa cuánto dura.").nullish().transform((x) => x ?? null),
  enlace: Enlace,
  plataforma: z.enum(["zoom", "google_meet", "teams", "otro"]).default("otro"),
  avisar: z.boolean().default(false),
});
export const AnuncioNuevo = z.object({
  titulo: z.string().trim().min(1, "Ponle un título.").max(120),
  texto: z.string().trim().min(1, "Escribe el anuncio.").max(3000),
  fijo: z.boolean().default(false),
  avisar: z.boolean().default(false),
});

export function registerMaestroPanelRoutes(app: Express) {
  app.get("/api/maestro/clases", async (req, res) => {
    if (!ensena(req)) return res.sendStatus(403);
    const { rows } = await pool.query(
      `SELECT s.id, s.course_id, c.title AS curso, s.title, ${SEGUNDOS("s.session_date")} AS fecha, s.duration, s.meeting_url, s.is_completed,
              EXISTS (SELECT 1 FROM session_attendance a WHERE a.session_id = s.id) AS lista,
              (SELECT count(*)::int FROM enrollments e WHERE e.course_id = c.id AND e.status IN ('aprobado', 'completado')) AS alumnos
         FROM course_sessions s JOIN courses c ON c.id = s.course_id
        WHERE c.teacher_id = $1 AND s.session_date > now() - interval '45 days' ORDER BY s.session_date LIMIT 200`,
      [req.user!.id],
    );
    const clases: ClaseMaestro[] = rows.map((r) => ({ id: r.id, courseId: r.course_id, curso: r.curso, titulo: r.title, fecha: isoDe(r.fecha), minutos: r.duration, enlace: r.meeting_url || null, dada: !!r.is_completed, lista: !!r.lista, alumnos: r.alumnos }));
    res.set("Cache-Control", "no-store").json(clases);
  });

  app.post("/api/maestro/cursos/:id/clases", async (req, res) => {
    const curso = await suCurso(req);
    if (!curso) return res.sendStatus(403);
    const x = ClasesNuevas.safeParse(req.body);
    if (!x.success) return res.status(400).json({ message: x.error.issues[0].message });
    const { titulo, detalle, fechas, minutos, enlace, plataforma, avisar } = x.data;
    const titulos = titulosSeguidos(titulo, fechas.length);
    for (const [i, fecha] of fechas.entries()) await storage.createCourseSession({ courseId: curso.id, title: titulos[i], description: detalle, sessionDate: fecha, duration: minutos, meetingUrl: enlace, meetingPlatform: plataforma });
    res.status(201).json({ clases: fechas.length });
    if (!avisar) return;
    const cuando = cuandoEs(fechas[0]);
    if (fechas.length === 1) await avisarAlCurso(curso.id, `Clase nueva en «${curso.title}»`, `«${titulos[0]}» es ${cuando}.`);
    else await avisarAlCurso(curso.id, `Hay ${fechas.length} clases nuevas en «${curso.title}»`, `La primera es ${cuando}.`);
  });

  app.post("/api/maestro/cursos/:id/anuncios", async (req, res) => {
    const curso = await suCurso(req);
    if (!curso) return res.sendStatus(403);
    const x = AnuncioNuevo.safeParse(req.body);
    if (!x.success) return res.status(400).json({ message: x.error.issues[0].message });
    const anuncio = await storage.createCourseAnnouncement({ courseId: curso.id, title: x.data.titulo, content: x.data.texto, isPinned: x.data.fijo, authorId: req.user!.id });
    res.status(201).json(anuncio);
    if (x.data.avisar) await avisarAlCurso(curso.id, `Anuncio en «${curso.title}»`, x.data.titulo);
  });
}
