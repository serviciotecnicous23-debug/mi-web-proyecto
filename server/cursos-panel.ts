/**
 * Los cursos en el panel (Cursos → Cursos): cuántos alumnos hay en cada estado y los certificados que faltan, aprobar de una vez
 * a los que esperan (hasta donde quepan) y la lista del curso en Excel. El maestro (/maestro) puede lo mismo, solo con sus cursos.
 */
import type { Express, Request } from "express";
import { SIN_NADIE, lugaresLibres, type AprobadosDeUnaVez, type PanoramaCursos } from "@shared/cursos-panel";
import { withAccents } from "@shared/labels";
import { administraWeb } from "@shared/roles";
import { SEGUNDOS, isoDe } from "./admin-resumen";
import { pool } from "./db";
import { crearExcel, TIPO_EXCEL } from "./excel";
import { avisarInscripcion } from "./inscripciones";

const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);
const ESTADO: Record<string, string> = { solicitado: "Espera respuesta", aprobado: "Estudiando", completado: "Terminó", rechazado: "No aceptado" };
const cursoDe = async (id: string) => (await pool.query(`SELECT id, title, teacher_id AS "teacherId", max_students AS "maxStudents" FROM courses WHERE id = $1`, [Number(id)])).rows[0];

export function registerCursosPanelRoutes(app: Express) {
  app.get("/api/admin/cursos/panorama", async (req, res) => {
    if (!req.isAuthenticated() || req.user!.pendienteRevision) return res.sendStatus(403);
    // quien no administra solo ve los cursos que da
    const { rows } = await pool.query(`
      SELECT c.id, count(e.id) FILTER (WHERE e.status = 'solicitado')::int AS esperan, count(e.id) FILTER (WHERE e.status = 'aprobado')::int AS estudian,
             count(e.id) FILTER (WHERE e.status = 'completado')::int AS terminaron, count(e.id) FILTER (WHERE e.status = 'rechazado')::int AS rechazadas,
             count(e.id) FILTER (WHERE e.status = 'completado' AND NOT EXISTS (SELECT 1 FROM certificates k WHERE k.enrollment_id = e.id))::int AS sin,
             (SELECT ${SEGUNDOS("min(s.session_date)")} FROM course_sessions s WHERE s.course_id = c.id AND NOT s.is_completed AND s.session_date > now()) AS proxima
        FROM courses c LEFT JOIN enrollments e ON e.course_id = c.id WHERE $1::int IS NULL OR c.teacher_id = $1 GROUP BY c.id`, [administra(req) ? null : req.user!.id]);
    const datos: PanoramaCursos = {};
    for (const r of rows) {
      datos[r.id] = { ...SIN_NADIE, esperan: r.esperan, estudian: r.estudian, terminaron: r.terminaron, rechazadas: r.rechazadas, sinCertificado: r.sin, proxima: r.proxima == null ? null : isoDe(r.proxima) };
    }
    res.json(datos);
  });

  /** Los que llegaron primero, primero; quien no cabe sigue esperando. */
  app.post("/api/admin/cursos/:id/aprobar-todos", async (req, res) => {
    if (!req.isAuthenticated() || req.user!.pendienteRevision) return res.sendStatus(403);
    const curso = await cursoDe(req.params.id);
    if (!administra(req) && curso?.teacherId !== req.user!.id) return res.sendStatus(403);
    if (!curso) return res.status(404).json({ message: "Ese curso ya no existe." });
    const cuenta = await pool.query(`SELECT count(*) FILTER (WHERE status = 'aprobado')::int AS estudian, count(*) FILTER (WHERE status = 'solicitado')::int AS esperan FROM enrollments WHERE course_id = $1`, [curso.id]);
    const { estudian, esperan } = cuenta.rows[0];
    const caben = lugaresLibres(curso.maxStudents, estudian) ?? esperan;
    const { rows } = await pool.query(
      `UPDATE enrollments SET status = 'aprobado', completed_at = NULL
        WHERE id IN (SELECT id FROM enrollments WHERE course_id = $1 AND status = 'solicitado' ORDER BY enrolled_at, id LIMIT $2) AND status = 'solicitado' RETURNING user_id`,
      [curso.id, caben],
    );
    const datos: AprobadosDeUnaVez = { aprobados: rows.length, sinLugar: Math.max(0, esperan - rows.length) };
    res.json(datos);
    for (const r of rows) await avisarInscripcion(Number(r.user_id), curso, "solicitado", "aprobado").catch((err) => console.error("[cursos] al aprobar a todos:", err));
  });

  app.get("/api/admin/cursos/:id/alumnos.xlsx", async (req, res) => {
    if (!req.isAuthenticated() || req.user!.pendienteRevision) return res.sendStatus(403);
    const curso = await cursoDe(req.params.id);
    if (!curso) return res.sendStatus(404);
    if (!administra(req) && curso.teacherId !== req.user!.id) return res.sendStatus(403);
    const { rows } = await pool.query(
      `SELECT COALESCE(NULLIF(u.display_name, ''), u.username) AS nombre, u.email, u.phone, u.country, e.status, e.grade, e.observations,
              ${SEGUNDOS("e.enrolled_at")} AS pidio, ${SEGUNDOS("e.completed_at")} AS termino, (SELECT k.certificate_code FROM certificates k WHERE k.enrollment_id = e.id ORDER BY k.id LIMIT 1) AS codigo
         FROM enrollments e JOIN users u ON u.id = e.user_id WHERE e.course_id = $1
        ORDER BY array_position(ARRAY['solicitado','aprobado','completado','rechazado'], e.status), lower(COALESCE(NULLIF(u.display_name, ''), u.username))`,
      [curso.id],
    );
    const fecha = (s: unknown) => (s == null ? null : new Date(isoDe(s as number)));
    const libro = crearExcel([{
      nombre: "Alumnos",
      columnas: [
        { titulo: "Nombre", ancho: 28 }, { titulo: "Estado", ancho: 18 }, { titulo: "Nota", ancho: 10 }, { titulo: "Observaciones", ancho: 34 }, { titulo: "Correo", ancho: 30 },
        { titulo: "Teléfono", ancho: 18 }, { titulo: "País", ancho: 18 }, { titulo: "Pidió entrar", ancho: 14, tipo: "fecha" }, { titulo: "Terminó", ancho: 14, tipo: "fecha" }, { titulo: "Certificado", ancho: 24 },
      ],
      filas: rows.map((r) => [r.nombre, ESTADO[r.status] ?? r.status, r.grade, r.observations, r.email, r.phone, withAccents(r.country), fecha(r.pidio), fecha(r.termino), r.codigo]),
    }]);
    const archivo = `alumnos-${String(curso.title).normalize("NFD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").toLowerCase().slice(0, 50) || curso.id}.xlsx`;
    res.set({ "Content-Type": TIPO_EXCEL, "Content-Disposition": `attachment; filename="${archivo}"`, "Cache-Control": "no-store" }).send(libro);
  });
}
