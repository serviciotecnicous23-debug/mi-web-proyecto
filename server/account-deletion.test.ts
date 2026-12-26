import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

// Al eliminar una cuenta no puede quedar nada personal, y la página /eliminar-cuenta lo promete. Cada tabla que apunta a una
// persona tiene que estar en el borrado, en lo que se queda sin su nombre, o aquí abajo con su motivo.
const SE_QUEDA: Record<string, string> = {
  academia_asignaciones: "la materia que un maestro puso a su grupo: el grupo la sigue estudiando",
  academia_contenido_aprobaciones: "quién aprobó cada lección",
  academia_contenido_notas: "las notas de la Administración sobre las lecciones",
  academia_preguntas_retiradas: "quién retiró una pregunta del examen",
  agent_missions: "tareas de la Administración",
  agent_review_requests: "tareas de la Administración",
  alliance_requests: "la solicitud es de la iglesia; aquí solo queda quién la revisó",
  archivos_externos: "los archivos se borran aparte, al principio",
  stored_files: "los archivos se borran aparte, al principio",
  audit_log: "el historial de la Administración (seguridad)",
  cartelera_announcements: "anuncios del ministerio",
  gastos: "lo que gastó el ministerio; aquí solo queda quién lo anotó",
  suscripciones: "lo que el ministerio paga cada mes; aquí solo queda quién lo anotó",
  club_challenges: "los retos los crean los líderes",
  content_reports: "las denuncias, para cuidar a las demás personas",
  course_announcements: "anuncios de un curso",
  course_teacher_assignments: "quién enseñó cada curso",
  courses: "los cursos que enseñó",
  events: "los eventos del ministerio",
  library_resources: "los materiales que compartió para la biblioteca",
  live_event_attendance: "las asistencias, sin su nombre",
  live_event_sessions: "quién abrió cada transmisión",
  prayer_activities: "las actividades de oración del ministerio",
  sermons: "las prédicas del ministerio",
  session_attendance: "las asistencias, sin su nombre",
  site_content: "quién cambió un texto de la web",
  small_group_attendance: "las asistencias, sin su nombre",
  small_groups: "el grupo sigue; la Administración le pone otro líder",
};

const DE_UNA_PERSONA = /^\s*"?(user_id|\w+_user_id|\w+_user|author_id|sender_id|receiver_id|owner_id|reporter_id|created_by|teacher_id|leader_id|requester_id|addressee_id|alumno_id|blocker_id|blocked_id)"?\s/m;

/** Las tablas que crea el servidor (y sus módulos) con alguna columna que apunta a una persona. */
function tablasConPersonas(): string[] {
  const carpeta = new URL("./", import.meta.url);
  const tablas = new Set<string>();
  for (const f of readdirSync(carpeta)) {
    if (!f.endsWith(".ts") || f.endsWith(".test.ts")) continue;
    const texto = readFileSync(new URL(f, carpeta), "utf8");
    for (const m of texto.matchAll(/CREATE TABLE IF NOT EXISTS "?(\w+)"?\s*\(([\s\S]*?)\n\s*\)/g)) if (DE_UNA_PERSONA.test(m[2])) tablas.add(m[1]);
  }
  return [...tablas].sort();
}

const borrado = readFileSync(new URL("./account-deletion.ts", import.meta.url), "utf8");
const enElBorrado = new Set([...borrado.matchAll(/^ {2}\["(\w+)", \(id\)/gm)].map((m) => m[1]));

test("cada tabla con datos de una persona se borra con su cuenta, o dice por qué se queda", () => {
  const tablas = tablasConPersonas();
  assert.ok(tablas.length > 60, `solo se leyeron ${tablas.length} tablas`);
  assert.deepEqual(tablas.filter((t) => !enElBorrado.has(t) && !SE_QUEDA[t]), []);
  assert.deepEqual(Object.keys(SE_QUEDA).filter((t) => enElBorrado.has(t)), []);
});

test("primero se borra lo que apunta a una publicación, después la publicación", () => {
  const orden = [...borrado.matchAll(/^ {2}\["(\w+)", \(id\) => sql`(?!UPDATE|DELETE)/gm)].map((m) => m[1]);
  const antes = (a: string, b: string) => assert.ok(orden.indexOf(a) >= 0 && orden.indexOf(a) < orden.indexOf(b), `${a} va antes que ${b}`);
  antes("post_comments", "member_posts");
  antes("region_post_poll_votes", "region_post_poll_options");
  antes("region_post_poll_options", "region_post_polls");
  antes("region_post_polls", "region_posts");
  antes("region_post_reactions", "region_posts");
  antes("reading_plan_items", "reading_plans");
  antes("game_houses", "game_characters");
});

test("la ofrenda se queda para la contabilidad, sin el nombre ni la nota de quien la dio", () => {
  assert.match(borrado, /UPDATE tithes SET donor_name = 'Cuenta eliminada', notes = NULL WHERE user_id/);
});
