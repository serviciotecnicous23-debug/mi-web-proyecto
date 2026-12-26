/**
 * El inicio del panel de administración (25-dic-2026, pedido de Luis: más datos y más herramientas):
 * - GET /api/admin/resumen?dias=7|30|90|365: las medidas del periodo con las del periodo de antes, las partes de la web
 *   que más se visitan y a qué horas participa la gente;
 * - GET /api/admin/inicio: lo último que pasó en toda la web, lo que viene, de dónde son las cuentas y cómo está todo.
 * Las reglas y los tipos están en shared/admin-resumen.ts. Solo lee, y solo lo ve la Administración.
 *
 * Las fechas de la base no llevan zona: se leen con la de la propia base (`EN_TEXAS`) y se agrupan por el día de la
 * sede. Las consultas van una por una: la base de prueba corta con muchas a la vez.
 */
import type { Express, Request, Response } from "express";
import { pool } from "./db";
import { isEmailConfigured } from "./email";
import { isPushConfigured } from "./push";
import { PATRON_CUENTA_ELIMINADA } from "./sesiones";
import { TODA_LA_WEB } from "./visitas";
import { ESPECIALIDADES, NIVELES, materiaPorId } from "@shared/academia";
import { bibleBookLabel } from "@shared/bible";
import { withAccents } from "@shared/labels";
import { administraWeb } from "@shared/roles";
import { diaDeLaSede } from "@shared/visitas";
import {
  MEDIDAS, periodoDe, sumarEnTramos, tramoDelDia, tramosDe,
  type Cita, type EstadoWeb, type Hecho, type InicioAdmin, type MedidaId, type Periodo, type ResumenGeneral, type SerieMedida, type TipoCita, type TipoHecho,
} from "@shared/admin-resumen";

export const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);

/** Una fecha de la base (sin zona), en la hora de Texas. */
const EN_TEXAS = (col: string) => `((${col} AT TIME ZONE current_setting('TimeZone')) AT TIME ZONE 'America/Chicago')`;
export const DIA = (col: string) => `to_char(${EN_TEXAS(col)}, 'YYYY-MM-DD')`;
export const SEGUNDOS = (col: string) => `EXTRACT(EPOCH FROM (${col} AT TIME ZONE current_setting('TimeZone')))::float8`;
export const isoDe = (segundos: unknown) => new Date(Number(segundos) * 1000).toISOString();

/** Dónde queda anotado que una persona participó: la tabla, cuándo y quién. */
export const PARTICIPACION: [tabla: string, cuando: string, quien?: string][] = [
  ["academia_inscripciones", "created_at"],
  ["academia_materias", "inicio_at"],
  ["academia_lecciones", "vista_at"],
  ["academia_lecciones", "completada_at"],
  ["academia_practicas_intentos", "created_at"],
  ["academia_intentos", "cerrado_at"],
  ["academia_actividades", "created_at"],
  ["member_posts", "created_at"],
  ["post_comments", "created_at"],
  ["reading_club_posts", "created_at"],
  ["reading_club_comments", "created_at"],
  ["bible_reading_log", "created_at"],
  ["prayer_requests", "created_at"],
  ["prayer_request_prayers", "created_at"],
  ["prayer_attendees", "created_at"],
  ["event_rsvps", "created_at"],
  ["enrollments", "enrolled_at"],
  ["small_group_messages", "created_at"],
  ["direct_messages", "created_at", "sender_id"],
  ["live_event_attendance", "joined_at"],
];
export const participacionDesde = (param: string, antesDe?: string) =>
  PARTICIPACION.map(([tabla, cuando, quien = "user_id"]) => `SELECT ${quien} AS u, ${cuando} AS f FROM ${tabla} WHERE ${cuando} >= ${param}${antesDe ? ` AND ${cuando} < ${antesDe}` : ""}`).join(" UNION ALL ");

/** Lo que se cuenta por filas: cada medida puede salir de varias tablas. */
export const CONTAR: [medida: MedidaId, tabla: string, cuando: string, condicion?: string][] = [
  ["cuentas", "users", "created_at", `username !~ '${PATRON_CUENTA_ELIMINADA}'`],
  ["inscritos", "academia_inscripciones", "created_at"],
  ["lecciones", "academia_lecciones", "completada_at"],
  ["aprobadas", "academia_materias", "aprobada_at"],
  ["comunidad", "member_posts", "created_at"],
  ["comunidad", "post_comments", "created_at"],
  ["comunidad", "reading_club_posts", "created_at"],
  ["comunidad", "reading_club_comments", "created_at"],
  ["oracion", "prayer_requests", "created_at"],
  ["oracion", "prayer_request_prayers", "created_at"],
];

export async function resumenGeneral(periodo: Periodo, hoy = diaDeLaSede()): Promise<ResumenGeneral> {
  const { ahora, antes } = tramosDe(periodo, hoy);
  const primerDia = antes[0].inicio;
  // un día de más en el borde, por la zona: lo que sobra cae fuera de los tramos
  const desde = `($1::date - 1)`;

  const { rows: conteos } = await pool.query(
    CONTAR.map(([m, tabla, cuando, cond]) => `SELECT '${m}' AS m, ${DIA(cuando)} AS dia, count(*)::int AS n FROM ${tabla} WHERE ${cuando} >= ${desde}${cond ? ` AND ${cond}` : ""} GROUP BY 2`).join(" UNION ALL "),
    [primerDia],
  );
  const porMedida = new Map<MedidaId, { dia: string; n: number }[]>();
  for (const r of conteos as { m: MedidaId; dia: string; n: number }[]) porMedida.set(r.m, [...(porMedida.get(r.m) ?? []), { dia: r.dia, n: Number(r.n) }]);

  // personas distintas: en cada tramo y en todo el periodo
  const { rows: presentes } = await pool.query(`SELECT DISTINCT u, ${DIA("f")} AS dia FROM (${participacionDesde(desde)}) x WHERE u IS NOT NULL`, [primerDia]);
  const quienes = { ahora: { todas: new Set<number>(), tramos: ahora.map(() => new Set<number>()) }, antes: { todas: new Set<number>(), tramos: antes.map(() => new Set<number>()) } };
  for (const r of presentes as { u: number; dia: string }[]) {
    const i = tramoDelDia(ahora, r.dia);
    const j = i < 0 ? tramoDelDia(antes, r.dia) : -1;
    const donde = i >= 0 ? quienes.ahora : j >= 0 ? quienes.antes : null;
    if (!donde) continue;
    donde.todas.add(Number(r.u));
    donde.tramos[i >= 0 ? i : j].add(Number(r.u));
  }

  const { rows: vis } = await pool.query(`SELECT dia, sum(personas)::int AS n FROM visitas_web WHERE parte = $2 AND dia >= $1 GROUP BY 1`, [primerDia, TODA_LA_WEB]);
  const { rows: primera } = await pool.query(`SELECT min(dia) AS dia FROM visitas_web`);
  const visitasDesde = (primera[0]?.dia as string | null) ?? null;
  porMedida.set("visitas", (vis as { dia: string; n: number }[]).map((r) => ({ dia: r.dia, n: Number(r.n) })));

  const medidas: SerieMedida[] = MEDIDAS.map(({ id }) => {
    if (id === "participaron") {
      return { id, total: quienes.ahora.todas.size, antes: quienes.antes.todas.size, valores: quienes.ahora.tramos.map((s) => s.size), valoresAntes: quienes.antes.tramos.map((s) => s.size) };
    }
    const filas = porMedida.get(id) ?? [];
    const valores = sumarEnTramos(filas, ahora);
    const valoresAntes = sumarEnTramos(filas, antes);
    const suma = (v: number[]) => v.reduce((a, b) => a + b, 0);
    // las visitas solo se comparan cuando el periodo de antes también se contó entero
    const comparable = id !== "visitas" || (visitasDesde != null && visitasDesde <= antes[0].inicio);
    return { id, total: suma(valores), antes: comparable ? suma(valoresAntes) : null, valores, valoresAntes };
  });

  const { rows: partes } = await pool.query(
    `SELECT parte, sum(personas)::int AS personas, sum(paginas)::int AS paginas FROM visitas_web WHERE parte <> $2 AND dia >= $1 GROUP BY 1 ORDER BY 2 DESC, 3 DESC`,
    [ahora[0].inicio, TODA_LA_WEB],
  );

  const { rows: ratos } = await pool.query(
    `SELECT EXTRACT(ISODOW FROM t)::int AS d, EXTRACT(HOUR FROM t)::int AS h, count(*)::int AS n
       FROM (SELECT ${EN_TEXAS("f")} AS t FROM (${participacionDesde(desde)}) x) y
      WHERE to_char(t, 'YYYY-MM-DD') >= $1::text GROUP BY 1, 2`,
    [ahora[0].inicio],
  );
  const horas = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
  for (const r of ratos as { d: number; h: number; n: number }[]) horas[Number(r.d) - 1][Number(r.h)] = Number(r.n);

  return {
    periodo, hoy, tramos: ahora, tramosAntes: antes, medidas, visitasDesde, horas,
    partes: (partes as { parte: string; personas: number; paginas: number }[]).map((p) => ({ parte: p.parte, personas: Number(p.personas), paginas: Number(p.paginas) })),
  };
}

// ---------------------------------------------------------------- lo último que pasó

const CUANTOS_HECHOS = 40;
const recorte = (t: unknown, n = 90) => {
  const limpio = String(t ?? "").replace(/\s+/g, " ").trim();
  return limpio.length > n ? `${limpio.slice(0, n - 1).trimEnd()}…` : limpio;
};
const materia = (id: unknown) => materiaPorId(String(id))?.titulo ?? String(id);

/** De dónde sale cada hecho: su clase, quién, un dato (el título, el texto) y otro más. */
const HECHOS: [clase: string, sql: string][] = [
  ["cuenta", `SELECT id, id AS u, NULL AS a, NULL AS b, created_at AS f FROM users WHERE username !~ '${PATRON_CUENTA_ELIMINADA}'`],
  ["inscripcion", `SELECT user_id, user_id, NULL, NULL, created_at FROM academia_inscripciones`],
  ["materia", `SELECT user_id, user_id, materia_id, NULL, inicio_at FROM academia_materias`],
  ["aprobada", `SELECT user_id, user_id, materia_id, nota::text, aprobada_at FROM academia_materias WHERE aprobada_at IS NOT NULL`],
  ["nivel", `SELECT user_id, user_id, nivel::text, NULL, completado_at FROM academia_niveles WHERE completado_at IS NOT NULL`],
  ["especialidad", `SELECT id, user_id, ref, NULL, emitido_at FROM academia_certificados WHERE tipo = 'especialidad' AND revocado_at IS NULL`],
  ["publicacion", `SELECT id, user_id, content, NULL, created_at FROM member_posts`],
  ["comentario", `SELECT id, user_id, content, NULL, created_at FROM post_comments`],
  ["club", `SELECT id, user_id, book, chapter::text, created_at FROM reading_club_posts`],
  ["peticion", `SELECT id, CASE WHEN is_anonymous THEN NULL ELSE user_id END, NULL, NULL, created_at FROM prayer_requests WHERE NOT is_hidden`],
  ["respondida", `SELECT id, CASE WHEN is_anonymous THEN NULL ELSE user_id END, NULL, NULL, answered_at FROM prayer_requests WHERE NOT is_hidden AND answered_at IS NOT NULL`],
  ["curso", `SELECT e.id, e.user_id, c.title, e.status, e.enrolled_at FROM enrollments e JOIN courses c ON c.id = e.course_id`],
  ["evento", `SELECT r.id, r.user_id, v.title, NULL, r.created_at FROM event_rsvps r JOIN events v ON v.id = r.event_id WHERE r.status = 'confirmado'`],
  ["mensaje", `SELECT id, NULL::int, name, subject, created_at FROM messages`],
  ["iglesia", `SELECT id, NULL::int, church_name, pastor_name, created_at FROM alliance_requests`],
];
/** En estas clases la referencia es la persona: lo que hizo (la materia, el nivel) distingue un hecho de otro. */
const POR_PERSONA = new Set(["materia", "aprobada", "nivel"]);
const ASUNTOS: Record<string, string> = { unirse: "quiere unirse", oracion: "pide oración", invitar: "quiere invitar al ministerio", ofrenda: "pregunta por las ofrendas", cuenta: "pide eliminar su cuenta" };

/** Un hecho, en palabras. */
export function hechoDe(r: { clase: string; ref: number; u: number | null; a: string | null; b: string | null; seg: number; nombre: string | null; foto: string | null }): Hecho {
  const quien = r.nombre?.trim() || "Alguien";
  const h = (tipo: TipoHecho, texto: string, nombre = quien): Hecho => ({ id: `${r.clase}-${r.ref}${r.a && POR_PERSONA.has(r.clase) ? `-${r.a}` : ""}`, tipo, userId: r.u == null ? null : Number(r.u), nombre, foto: r.foto, texto, fecha: isoDe(r.seg) });
  switch (r.clase) {
    case "cuenta": return h("cuenta", "se registró en la web");
    case "inscripcion": return h("academia", "se inscribió en la academia");
    case "materia": return h("academia", `empezó «${materia(r.a)}»`);
    case "aprobada": return h("logro", `aprobó «${materia(r.a)}»${r.b ? ` con ${r.b}` : ""}`);
    case "nivel": return h("logro", `completó el Nivel ${r.a}${NIVELES.find((n) => n.n === Number(r.a)) ? ` · ${NIVELES.find((n) => n.n === Number(r.a))!.nombre}` : ""}`);
    case "especialidad": return h("logro", `completó la especialidad en ${ESPECIALIDADES.find((e) => e.id === r.a)?.nombre ?? r.a}`);
    case "publicacion": return h("comunidad", r.a?.trim() ? `publicó: «${recorte(r.a)}»` : "publicó una foto o un archivo");
    case "comentario": return h("comunidad", `comentó: «${recorte(r.a)}»`);
    case "club": return h("comunidad", `escribió en el Club de lectura sobre ${bibleBookLabel(r.a ?? "")} ${r.b}`);
    // de una petición no se copia lo que dice: se lee en el muro
    case "peticion": return h("oracion", "pidió oración");
    case "respondida": return h("oracion", "contó que su petición fue respondida");
    case "curso": return h("curso", `${r.b === "aprobado" || r.b === "completado" ? "entró al curso" : "pidió entrar al curso"} «${recorte(r.a, 60)}»`);
    case "evento": return h("evento", `va a «${recorte(r.a, 60)}»`);
    case "mensaje": return h("mensaje", `escribió por Contacto: ${ASUNTOS[r.b ?? ""] ?? recorte(r.b, 60)}`, r.a?.trim() || "Alguien");
    default: return h("iglesia", `pidió ser iglesia aliada${r.b ? ` (${recorte(r.b, 40)})` : ""}`, r.a?.trim() || "Una iglesia");
  }
}

async function ultimosHechos(): Promise<Hecho[]> {
  const { rows } = await pool.query(
    `SELECT x.clase, x.ref, x.u, x.a, x.b, ${SEGUNDOS("x.f")} AS seg, COALESCE(NULLIF(u.display_name, ''), u.username) AS nombre, u.avatar_url AS foto
       FROM (${HECHOS.map(([clase, sql]) => `(SELECT '${clase}'::text AS clase, q.* FROM (${sql}) AS q(ref, u, a, b, f) WHERE q.f IS NOT NULL ORDER BY q.f DESC LIMIT ${CUANTOS_HECHOS})`).join(" UNION ALL ")}) x
       LEFT JOIN users u ON u.id = x.u
      ORDER BY x.f DESC LIMIT ${CUANTOS_HECHOS * 2}`,
  );
  return (rows as Parameters<typeof hechoDe>[0][]).map(hechoDe);
}

// ---------------------------------------------------------------- lo que viene

/** La fecha que alguien escribió en un formulario: la web la guarda en hora universal. */
const FECHA_ESCRITA = (col: string) => `to_char(${col}, 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`;

async function loQueViene(): Promise<Cita[]> {
  const pronto = (col: string) => `${col} >= (now() AT TIME ZONE 'UTC') - interval '2 hours' AND ${col} < (now() AT TIME ZONE 'UTC') + interval '60 days'`;
  const { rows } = await pool.query(
    `SELECT * FROM (
       SELECT 'evento' AS tipo, id, title AS titulo, event_date AS f, ${FECHA_ESCRITA("event_date")} AS fecha, location AS lugar,
              (SELECT count(*)::int FROM event_rsvps r WHERE r.event_id = events.id AND r.status = 'confirmado') AS van, NULL::int AS curso
         FROM events WHERE is_published AND ${pronto("event_date")}
       UNION ALL
       SELECT 'clase', s.id, s.title, s.session_date, ${FECHA_ESCRITA("s.session_date")}, c.title,
              (SELECT count(*)::int FROM enrollments e WHERE e.course_id = c.id AND e.status = 'aprobado'), c.id
         FROM course_sessions s JOIN courses c ON c.id = s.course_id WHERE NOT s.is_completed AND ${pronto("s.session_date")}
       UNION ALL
       SELECT 'oracion', p.id, p.title, p.scheduled_date, ${FECHA_ESCRITA("p.scheduled_date")}, NULL,
              (SELECT count(*)::int FROM prayer_attendees a WHERE a.activity_id = p.id AND a.status = 'confirmado'), NULL
         FROM prayer_activities p WHERE p.is_active AND ${pronto("p.scheduled_date")}
       UNION ALL
       SELECT 'grupo', m.id, m.title, m.meeting_date, ${FECHA_ESCRITA("m.meeting_date")}, g.name,
              (SELECT count(*)::int FROM small_group_members x WHERE x.group_id = g.id), NULL
         FROM small_group_meetings m JOIN small_groups g ON g.id = m.group_id WHERE g.is_active AND ${pronto("m.meeting_date")}
     ) z ORDER BY f LIMIT 12`,
  );
  const enlace = (r: any) => (r.tipo === "evento" ? "/eventos" : r.tipo === "clase" ? `/aula/${r.curso}` : r.tipo === "oracion" ? "/oracion" : "/grupos");
  return (rows as any[]).map((r) => ({
    id: `${r.tipo}-${r.id}`, tipo: r.tipo as TipoCita, titulo: String(r.titulo), fecha: String(r.fecha), lugar: r.lugar ? String(r.lugar) : null, van: r.van == null ? null : Number(r.van), enlace: enlace(r),
  }));
}

// ---------------------------------------------------------------- de dónde son y cómo está la web

async function paisesDeLasCuentas(): Promise<{ paises: { nombre: string; n: number }[]; sinPais: number; cuentas: number }> {
  const { rows } = await pool.query(
    `SELECT COALESCE(NULLIF(trim(u.country), ''), NULLIF(trim(i.pais), '')) AS pais, count(*)::int AS n
       FROM users u LEFT JOIN academia_inscripciones i ON i.user_id = u.id
      WHERE u.is_active AND u.username !~ '${PATRON_CUENTA_ELIMINADA}' GROUP BY 1`,
  );
  const suma = new Map<string, number>();
  let sinPais = 0;
  let cuentas = 0;
  for (const r of rows as { pais: string | null; n: number }[]) {
    cuentas += Number(r.n);
    // «Peru» y «Perú» son el mismo
    if (r.pais) suma.set(withAccents(r.pais), (suma.get(withAccents(r.pais)) ?? 0) + Number(r.n));
    else sinPais += Number(r.n);
  }
  return { paises: [...suma].map(([nombre, n]) => ({ nombre, n })).sort((a, b) => b.n - a.n || a.nombre.localeCompare(b.nombre, "es")), sinPais, cuentas };
}

const ARRANQUE = new Date(Date.now() - process.uptime() * 1000).toISOString();

async function estadoDeLaWeb(): Promise<EstadoWeb> {
  const t = Date.now();
  await pool.query("SELECT 1");
  const ms = Date.now() - t;
  // el tamaño es un dato de más: si la base no deja verlo, se queda sin mostrar
  const mb = await pool.query(`SELECT pg_database_size(current_database())::float8 AS n`).then((r) => Math.round(Number(r.rows[0]?.n) / 1_048_576) || null, () => null);
  const { rows } = await pool.query(
    `SELECT (SELECT count(*)::int FROM correos_enviados WHERE created_at >= now()::timestamp - interval '24 hours' AND estado = 'enviado') AS correos,
            (SELECT count(*)::int FROM correos_enviados WHERE created_at >= now()::timestamp - interval '24 hours' AND estado = 'fallo') AS fallidos,
            (SELECT count(*)::int FROM push_subscriptions) AS telefonos,
            (SELECT count(DISTINCT user_id)::int FROM push_subscriptions) AS con_avisos,
            (SELECT count(*)::int FROM stored_files) + (SELECT count(*)::int FROM archivos_externos) AS archivos,
            (SELECT COALESCE(sum(size), 0)::float8 FROM stored_files) + (SELECT COALESCE(sum(size), 0)::float8 FROM archivos_externos) AS peso`,
  );
  const r = rows[0] as Record<string, number>;
  return {
    version: process.env.RENDER_GIT_COMMIT ? process.env.RENDER_GIT_COMMIT.slice(0, 7) : null,
    desde: ARRANQUE,
    base: { ms, mb },
    correo: { activo: isEmailConfigured, hoy: Number(r.correos), fallidos: Number(r.fallidos) },
    avisos: { activo: isPushConfigured, telefonos: Number(r.telefonos), personas: Number(r.con_avisos) },
    archivos: { n: Number(r.archivos), mb: Math.round(Number(r.peso) / 1_048_576) },
  };
}

// ---------------------------------------------------------------- las rutas

/** Lo ya calculado se vuelve a usar un rato: cambiar de periodo o volver al inicio no repite las cuentas. */
const RECUERDA_MS = 45_000;
const recordado = new Map<string, { hasta: number; datos: unknown }>();
async function conMemoria<T>(clave: string, fresco: boolean, hacer: () => Promise<T>): Promise<T> {
  const previo = recordado.get(clave);
  if (previo && previo.hasta > Date.now() && !fresco) return previo.datos as T;
  const datos = await hacer();
  recordado.set(clave, { hasta: Date.now() + RECUERDA_MS, datos });
  return datos;
}

export function registerAdminResumenRoutes(app: Express) {
  const responder = (hacer: (req: Request) => Promise<unknown>, que: string) => async (req: Request, res: Response) => {
    if (!administra(req)) return res.sendStatus(403);
    try {
      const datos = await hacer(req);
      res.setHeader("Cache-Control", "no-store");
      res.json(datos);
    } catch (err) {
      console.error(`[administración] ${que}:`, err);
      res.status(500).json({ message: "No se pudieron cargar los datos. Prueba otra vez." });
    }
  };

  app.get("/api/admin/resumen", responder((req) => {
    const periodo = periodoDe(req.query.dias);
    return conMemoria(`resumen-${periodo}`, req.query.fresco === "1", () => resumenGeneral(periodo));
  }, "resumen"));

  app.get("/api/admin/inicio", responder((req) => conMemoria("inicio", req.query.fresco === "1", async (): Promise<InicioAdmin> => {
    const hechos = await ultimosHechos();
    const agenda = await loQueViene();
    const lugares = await paisesDeLasCuentas();
    return { hechos, agenda, ...lugares, estado: await estadoDeLaWeb() };
  }), "inicio"));
}
