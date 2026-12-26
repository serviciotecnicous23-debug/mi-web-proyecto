/** Las inscripciones de los cursos: los lugares que hay y los avisos (a la campana y al teléfono) cuando alguien pide entrar y cuando le contestan. */
import { lugaresLibres } from "@shared/cursos-panel";
import { avisarPersona } from "./avisos-panel";
import { pool } from "./db";

type Curso = { id: number; title: string; teacherId: number | null; maxStudents?: number | null };

/** El curso ya no tiene lugar: los ocupan quienes están estudiando. */
export async function estaLleno(curso: Pick<Curso, "id" | "maxStudents">): Promise<boolean> {
  if (!curso.maxStudents) return false;
  const { rows } = await pool.query(`SELECT count(*)::int AS n FROM enrollments WHERE course_id = $1 AND status = 'aprobado'`, [curso.id]);
  return lugaresLibres(curso.maxStudents, Number(rows[0]?.n ?? 0)) === 0;
}

/** Al maestro del curso, cuando alguien pide entrar. (A la Administración se lo dice «Lo que te toca» del panel.) */
export async function avisarQuePiden(curso: Curso, alumno: { id: number; nombre: string }): Promise<void> {
  if (!curso.teacherId || curso.teacherId === alumno.id) return;
  await avisarPersona(curso.teacherId, { tipo: "inscripcion", titulo: "Piden entrar a tu curso", texto: `${alumno.nombre} quiere entrar a «${curso.title}».`, ruta: "/maestro" });
}

/** Al alumno, cuando le contestan: lo aceptaron, no lo aceptaron, ya terminó (con su certificado) o dejó el curso. */
export async function avisarInscripcion(userId: number, curso: Curso, antes: string, ahora: string): Promise<void> {
  if (antes === ahora) return;
  if (ahora === "aprobado" && antes !== "completado") {
    await avisarPersona(userId, { tipo: "inscripcion", titulo: "Ya estás en el curso", texto: `Te aceptaron en «${curso.title}». Entra al aula cuando quieras.`, ruta: `/aula/${curso.id}` });
  } else if (ahora === "completado") {
    await avisarPersona(userId, { tipo: "inscripcion", titulo: "Terminaste el curso", texto: `Tu certificado de «${curso.title}» ya está listo.`, ruta: "/certificados" });
  } else if (ahora === "rechazado" && antes === "aprobado") {
    await avisarPersona(userId, { tipo: "inscripcion", titulo: "Sobre tu curso", texto: `Ya no estás en la lista de «${curso.title}». Si fue un error, escríbenos.`, ruta: "/contacto" });
  } else if (ahora === "rechazado") {
    await avisarPersona(userId, { tipo: "inscripcion", titulo: "Sobre tu inscripción", texto: `Esta vez no pudimos aceptarte en «${curso.title}». Escríbenos si quieres saber por qué.`, ruta: "/contacto" });
  }
}
