/**
 * Los mentores de la academia (docs/academia.md, «Los mentores»): la Dirección académica, o quienes dirigen la iglesia
 * aliada del alumno, eligen quién acompaña a cada alumno. El mentor ve en «Mis acompañados» (/academia/acompanados) el
 * avance de cada persona que acompaña —su estatus, sus materias en curso y sus lecciones—, sin notas ni datos de
 * contacto (el aviso de privacidad de la inscripción dice que esos los ven solo la Dirección y su iglesia). Ve también
 * quién se detuvo: quien tiene materias en curso y no estudia hace 7 días o más (se calcula al leerlo: nada corre de
 * fondo en el servidor). Desde el 25-dic-2026 también le manda una palabra de ánimo con un toque.
 */
import type { Express, Request } from "express";
import { pool } from "./db";
import { ROLES } from "@shared/roles";
import { nombrePublico } from "@shared/alias";
import { llano, patronLlano } from "./parecido";
import { DIAS_DETENIDO_MENTOR, type Acompanado, type MisAcompanados } from "@shared/academia-escuela";
import { HORAS_ENTRE_ANIMOS, PALABRAS_DE_ANIMO, diasDesde, rellenar } from "@shared/academia-mensajes";
import { accesoDe, avisarA, enFila, frenar, MENSAJE_CERRADA } from "./academia-comun";
import { escritosHacePoco, mandarMensaje } from "./academia-mensajes";
import { logrosPublicosDe } from "./academia-logros";
import { avancesPorAlumno, filasDe, permisoDe } from "./academia-direccion";
import { acompanamientoDe } from "./academia-actividades-datos";
import { ACTIVIDADES_NIVEL } from "@shared/academia-actividades";

const etiquetaRol = (role: string) => (ROLES as Record<string, string>)[role] ?? (role === "admin" ? "Administración" : role === "obrero" ? "Obrero" : "Usuario");
/** Para la búsqueda de la Administración, que ve también el usuario (y el correo). Lo que leen otros va con nombrePublico. */
const nombreCuenta = (r: any) => String(r.display_name || r.username || "Alguien");

async function registrar(req: Request, accion: string, alumnoId: number, texto: string): Promise<void> {
  await pool.query(
    `INSERT INTO audit_log (user_id, action, entity_type, entity_id, details, ip_address) VALUES ($1, $2, 'academia', $3, $4, $5)`,
    // (9-dic) en su propio expediente queda marcado («en lo suyo», como en `registrar` de academia-revision)
    [req.user!.id, accion, alumnoId, JSON.stringify(alumnoId === req.user!.id ? { texto, motivo: null, propio: true } : { texto, motivo: null }), req.ip ?? null],
  );
}

/** Las personas que acompaña un mentor, con su avance (sin notas ni contacto). */
export async function acompanadosDe(mentorId: number): Promise<Acompanado[]> {
  const filas = await filasDe({ userId: mentorId, role: "", alcance: "todos", iglesiaId: null }, false, undefined, mentorId);
  const ids = filas.map((f) => f.userId);
  // los días sin estudiar se cuentan en la base (las horas se guardan sin zona: restarlas aquí dependería del servidor)
  const [avances, animados, caras, { rows: ds }] = await Promise.all([
    avancesPorAlumno(ids),
    escritosHacePoco(mentorId, ids, HORAS_ENTRE_ANIMOS),
    logrosPublicosDe(ids).catch((err) => {
      console.error("[academia] los personajes de mis acompañados:", err);
      return null;
    }),
    ids.length
      ? pool.query(`SELECT user_id, EXTRACT(EPOCH FROM now() - ultima_at)::float / 86400 AS dias FROM academia_alumnos WHERE user_id = ANY($1::int[])`, [ids])
      : Promise.resolve({ rows: [] as any[] }),
  ]);
  const sinEstudiar = new Map((ds as any[]).map((r) => [Number(r.user_id), Math.max(0, Math.floor(Number(r.dias ?? 0)))]));
  return filas
    .map((f): Acompanado => {
      const materias = avances.get(f.userId) ?? [];
      const enCurso = materias.filter((m) => m.estado !== "aprobada").map((m) => ({ materiaId: m.id, titulo: m.titulo, lecciones: m.lecciones, de: m.de }));
      const dias = sinEstudiar.get(f.userId) ?? 0;
      return {
        userId: f.userId,
        nombre: f.nombre,
        aspecto: caras?.get(f.userId)?.aspecto ?? null,
        matricula: f.matricula,
        nivel: f.estatus.nivel,
        estatus: { clave: f.estatus.clave, texto: f.estatus.texto },
        iglesia: f.iglesia,
        lecciones: f.lecciones,
        aprobadas: f.aprobadas,
        enCurso,
        ultima: f.ultima,
        detenido: enCurso.length && dias >= DIAS_DETENIDO_MENTOR ? dias : null,
        animado: animados.has(f.userId),
      };
    })
    .sort((a, b) => (b.detenido ?? -1) - (a.detenido ?? -1) || a.nombre.localeCompare(b.nombre, "es"));
}

export function registerAcademiaMentoresRoutes(app: Express) {
  // Buscar a quién elegir como mentor: cuentas aprobadas (las de su iglesia, para una iglesia aliada).
  app.get("/api/academia/direccion/personas", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "mentores");
      if (!p) return;
      const q = typeof req.query.q === "string" ? req.query.q.replace(/\s+/g, " ").trim().slice(0, 60) : "";
      if (q.length < 2) return res.json({ personas: [] });
      const params: unknown[] = [patronLlano(q)];
      let donde = `u.is_active AND NOT u.pendiente_revision AND (${llano("u.display_name")} LIKE $1 OR ${llano("u.username")} LIKE $1)`;
      if (p.alcance === "iglesia") {
        if (!p.iglesiaId) return res.json({ personas: [] });
        params.push(p.iglesiaId);
        donde += ` AND u.church_id = $${params.length}`;
      }
      const { rows } = await pool.query(
        `SELECT u.id, u.display_name, u.username, u.role, c.name AS iglesia FROM users u LEFT JOIN ministry_churches c ON c.id = u.church_id
          WHERE ${donde} ORDER BY lower(COALESCE(u.display_name, u.username)) LIMIT 12`,
        params,
      );
      res.setHeader("Cache-Control", "no-store");
      res.json({
        personas: (rows as any[]).map((r) => ({ id: Number(r.id), nombre: nombreCuenta(r), usuario: String(r.username), rol: etiquetaRol(String(r.role)), iglesia: r.iglesia ?? null })),
      });
    } catch (err) {
      console.error("[academia] buscar personas:", err);
      res.sendStatus(500);
    }
  });

  // Elegir el mentor de un alumno (o quitarlo). Avisa en la campana al mentor y al alumno.
  app.post("/api/academia/direccion/alumno/:alumnoId/mentor", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "mentores");
      if (!p) return;
      const alumnoId = Number(req.params.alumnoId);
      const [fila] = Number.isInteger(alumnoId) && alumnoId > 0 ? await filasDe(p, false, alumnoId) : [];
      if (!fila) return res.status(404).json({ message: "No existe ese alumno, o no es de tu iglesia." });
      const crudo = req.body?.mentorId;
      if (crudo === null) {
        const { rowCount } = await pool.query(`UPDATE academia_alumnos SET mentor_user_id = NULL, mentor_desde = NULL WHERE user_id = $1 AND mentor_user_id IS NOT NULL`, [alumnoId]);
        if (!rowCount) return res.status(409).json({ message: "Ese alumno no tenía mentor." });
        await registrar(req, "academia.mentor", alumnoId, `Quitó el mentor de ${fila.nombre}.`);
        return res.json({ mentor: null });
      }
      const mentorId = Number(crudo);
      if (!Number.isInteger(mentorId) || mentorId <= 0) return res.status(400).json({ message: "Elige a la persona que será su mentor." });
      if (mentorId === alumnoId) return res.status(400).json({ message: "Nadie puede ser su propio mentor." });
      if (frenar(`academia-mentor:${p.userId}`, 500)) return res.status(429).json({ message: "Espera un momento." });
      const { rows } = await pool.query(`SELECT id, display_name, username, church_id FROM users WHERE id = $1 AND is_active`, [mentorId]);
      const m = rows[0];
      if (!m) return res.status(404).json({ message: "Esa cuenta no existe o no está activa." });
      if (p.alcance === "iglesia" && Number(m.church_id) !== p.iglesiaId) return res.status(403).json({ message: "Elige a alguien de tu iglesia." });
      const { rows: antes } = await pool.query(`SELECT mentor_user_id FROM academia_alumnos WHERE user_id = $1`, [alumnoId]);
      if (Number(antes[0]?.mentor_user_id) === mentorId) return res.status(409).json({ message: "Ya es su mentor." });
      // desde cuándo lo acompaña: en el Nivel 5 cuenta quien termina el Nivel 1 mientras lo acompaña (academia-actividades-datos.ts)
      await pool.query(`UPDATE academia_alumnos SET mentor_user_id = $2, mentor_desde = now() WHERE user_id = $1`, [alumnoId, mentorId]);
      // si el mentor esperaba a quién acompañar (Nivel 5) y ya tiene a todos los que pide, su pedido queda cumplido
      const ac = await acompanamientoDe(mentorId);
      if (ac.pedido && ac.terminaron + ac.enCurso >= (ACTIVIDADES_NIVEL[5]?.acompanar ?? 0)) {
        await pool.query(`UPDATE academia_alumnos SET acompanar_pedido_at = NULL WHERE user_id = $1`, [mentorId]);
      }
      // el alumno y el mentor leen el nombre del otro en su aviso: el que ven los demás, nunca el correo de una cuenta vieja
      const nombre = nombrePublico({ id: m.id, displayName: m.display_name, username: m.username }, "Alguien");
      await registrar(req, "academia.mentor", alumnoId, `Eligió a ${nombre} como mentor de ${fila.nombre}.`);
      const por = nombrePublico(req.user!, "Alguien");
      if (mentorId !== p.userId) {
        void avisarA([mentorId], `Acompañarás a ${fila.nombre} en la academia`, `${por} te eligió como mentor de ${fila.nombre}. En «Mis acompañados» ves su avance (sin notas) y si se detiene.`, "/academia/acompanados").catch(() => undefined);
      }
      void avisarA([alumnoId], "Tu mentor en la academia", `${nombre} te acompañará en tus estudios de la academia.`, "/academia/expediente").catch(() => undefined);
      res.json({ mentor: { userId: mentorId, nombre } });
    } catch (err) {
      console.error("[academia] elegir mentor:", err);
      res.sendStatus(500);
    }
  });

  // Mis acompañados: el avance de cada persona que acompaño, sin notas ni contacto, y quién se detuvo.
  app.get("/api/academia/acompanados", async (req, res) => {
    try {
      const acceso = await accesoDe(req);
      if (!acceso.userId) return res.status(401).json({ message: "Entra con tu cuenta." });
      if (!acceso.ver) return res.status(403).json({ message: MENSAJE_CERRADA });
      const out: MisAcompanados = { acompanados: await acompanadosDe(acceso.userId), umbral: DIAS_DETENIDO_MENTOR };
      res.setHeader("Cache-Control", "no-store");
      res.json(out);
    } catch (err) {
      console.error("[academia] acompañados:", err);
      res.sendStatus(500);
    }
  });

  // Una palabra de ánimo a quien acompaño (25-dic-2026): solo las que ya están escritas, y una al día por persona. Llega a
  // sus mensajes, a la campana y, si activó los avisos, al teléfono; no manda correos.
  app.post("/api/academia/acompanados/:alumnoId/animo", async (req, res) => {
    try {
      const acceso = await accesoDe(req);
      const mentorId = acceso.userId;
      if (!mentorId) return res.status(401).json({ message: "Entra con tu cuenta." });
      if (!acceso.ver) return res.status(403).json({ message: MENSAJE_CERRADA });
      const alumnoId = Number(req.params.alumnoId);
      const palabra = PALABRAS_DE_ANIMO.find((x) => x.id === req.body?.palabra);
      if (!palabra) return res.status(400).json({ message: "Elige qué decirle." });
      const falla = await enFila(mentorId, async () => {
        const [fila] = Number.isInteger(alumnoId) && alumnoId > 0 ? await filasDe({ userId: mentorId, role: "", alcance: "todos", iglesiaId: null }, false, alumnoId, mentorId) : [];
        if (!fila) return { status: 404, message: "No acompañas a esa persona." };
        if ((await escritosHacePoco(mentorId, [alumnoId], HORAS_ENTRE_ANIMOS)).size) return { status: 409, message: "Ya le escribiste hoy. Mañana puedes mandarle otra palabra de ánimo." };
        const datos = { nombre: fila.nombre, materia: fila.enCurso[0] ?? null, dias: diasDesde(fila.ultima) };
        await mandarMensaje(mentorId, alumnoId, "animo", rellenar(palabra.titulo, datos), rellenar(palabra.texto, datos));
        return null;
      });
      if (falla) return res.status(falla.status).json({ message: falla.message });
      res.json({ ok: true });
    } catch (err) {
      console.error("[academia] palabra de ánimo:", err);
      res.sendStatus(500);
    }
  });
}
