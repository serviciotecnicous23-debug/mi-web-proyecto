/**
 * Los reportes del ministerio (26-dic-2026). Solo leen, y solo los ve la Administración:
 * - GET /api/admin/informe?desde=AAAA-MM-DD&hasta=AAAA-MM-DD: las medidas de cada parte con las del periodo de antes, y
 *   de dónde salen (materias, cursos, países, eventos, tipos de ofrenda…);
 * - GET /api/admin/informe.xlsx?desde=…&hasta=…: lo mismo en un libro de Excel, con las inscripciones y las ofrendas una por una;
 * - GET /api/admin/informe/salas/:id: quién estuvo en una reunión en vivo.
 * Las reglas y los tipos están en shared/informe.ts. Las consultas van una por una: la base de prueba corta con muchas a la vez.
 */
import type { Express, Request, Response } from "express";
import { ADMINISTRA } from "./actividad";
import { CONTAR as DEL_INICIO, DIA, SEGUNDOS, administra, isoDe, participacionDesde } from "./admin-resumen";
import { anotarPagos } from "./suscripciones";
import { pool } from "./db";
import { TIPO_EXCEL, crearExcel, type HojaExcel } from "./excel";
import { PATRON_CUENTA_ELIMINADA } from "./sesiones";
import { TODA_LA_WEB } from "./visitas";
import { leccionPorId, materiaPorId } from "@shared/academia";
import { cambioDe, sumarEnTramos, tramoDelDia } from "@shared/admin-resumen";
import { bibleBookLabel } from "@shared/bible";
import {
  SECCIONES, cifraDe, enPalabras, fechasDe, fechasDeAntes, granoDe, leerFechas, nombreDeFechas, todasLasMedidas, tramosDeFechas,
  type DefMedida, type FilaInforme, type Fechas, type Informe, type SalaInforme, type SeccionId, type Serie,
} from "@shared/informe";
import { withAccents } from "@shared/labels";
import { FORMAS, TIPOS_GASTO, TIPOS_OFRENDA, nombreForma, nombreTipo } from "@shared/finanzas";
import { ENROLLMENT_STATUSES, PRAYER_CATEGORIES } from "@shared/schema";
import { PARTES_WEB, diaDeLaSede, esParteWeb } from "@shared/visitas";

/** Lo que alguien anunció sin pagar (sin quién lo registró y sin tarjeta) no cuenta; otra moneda no se suma a los dólares. */
export const CONFIRMADA = "(recorded_by IS NOT NULL OR method = 'tarjeta')";
export const MONEDA = "upper(COALESCE(NULLIF(trim(currency), ''), 'USD'))";
export const MONTO = "COALESCE(substring(trim(amount) from '^[0-9]+(?:[.][0-9]+)?')::numeric, 0)";

/** De dónde sale cada medida: la tabla, cuándo y, si hace falta, cuáles y qué se suma. */
export const FUENTES: [medida: string, tabla: string, cuando: string, cuales?: string, suma?: string][] = [
  ...DEL_INICIO,
  ["certificados", "academia_certificados", "emitido_at", "revocado_at IS NULL"],
  ["pidieron", "enrollments", "enrolled_at"],
  ["terminaron", "enrollments", "completed_at", "status = 'completado'"],
  ["asistencias", "session_attendance", "created_at", "status = 'presente'"],
  ["respondidas", "prayer_requests", "answered_at"],
  ["capitulos", "bible_reading_log", "created_at"],
  ["iran", "event_rsvps", "created_at", "status = 'confirmado'"],
  ["salas", "live_event_sessions", "started_at"],
  ["conectados", "live_event_attendance", "joined_at", undefined, "count(DISTINCT (session_id, user_id))"],
  ["minutos", "live_event_sessions", "started_at", undefined, "COALESCE(sum(duration_minutes), 0)"],
  ["dinero", "tithes", "created_at", `${CONFIRMADA} AND ${MONEDA} = 'USD'`, `sum(${MONTO})`],
  ["gastado", "gastos", "created_at", "upper(moneda) = 'USD'", "sum(monto)"],
  ["cuantas", "tithes", "created_at", `${CONFIRMADA} AND ${MONEDA} = 'USD'`],
];
const TIPO_SALA: Record<string, string> = { prayer: "Oración", event: "Evento", live: "En vivo", classroom: "Clase" };
/** «25/12», en la hora de la sede. */
const DIA_Y_MES = (col: string) => `substring(${DIA(col)} from 9 for 2) || '/' || substring(${DIA(col)} from 6 for 2)`;
const NOMBRE = "COALESCE(NULLIF(u.display_name, ''), u.username)";

/** Entre los dos días ($1 y $2), con un margen por la zona y el corte exacto por el día de la sede. */
const entre = (col: string) => `${col} >= ($1::date - 1) AND ${col} < ($2::date + 2) AND ${DIA(col)} BETWEEN $1::text AND $2::text`;

export async function hacerInforme(f: Fechas, hoy = diaDeLaSede()): Promise<Informe> {
  // los pagos que se repiten y ya tocaron también cuentan en lo que salió
  await anotarPagos().catch((err) => console.error("[informe] suscripciones:", err));
  const antes = fechasDeAntes(f);
  const grano = granoDe(f);
  const tramos = tramosDeFechas(f, grano);
  const suyos = tramosDeFechas(antes, grano);
  /** Un periodo puede tener un tramo más que el otro (31 días y 30): el de antes se ajusta al de ahora. */
  const alinear = (v: number[]) => tramos.map((_, i) => (i === tramos.length - 1 && v.length > tramos.length ? v.slice(i).reduce((a, b) => a + b, 0) : v[i] ?? 0));
  const suma = (v: number[]) => v.reduce((a, b) => a + b, 0);
  const bordes = [antes.desde, f.hasta];

  const { rows: conteos } = await pool.query(
    FUENTES.map(([m, tabla, cuando, cuales, que = "count(*)"]) => `SELECT '${m}' AS m, ${DIA(cuando)} AS dia, (${que})::float8 AS n FROM ${tabla} WHERE ${cuando} >= ($1::date - 1) AND ${cuando} < ($2::date + 2)${cuales ? ` AND ${cuales}` : ""} GROUP BY 2`).join(" UNION ALL "),
    bordes,
  );
  const porMedida = new Map<string, { dia: string; n: number }[]>();
  for (const r of conteos as { m: string; dia: string; n: number }[]) porMedida.set(r.m, [...(porMedida.get(r.m) ?? []), { dia: r.dia, n: Number(r.n) }]);

  const { rows: vis } = await pool.query(`SELECT dia, sum(personas)::int AS n FROM visitas_web WHERE parte = $3 AND dia BETWEEN $1 AND $2 GROUP BY 1`, [...bordes, TODA_LA_WEB]);
  porMedida.set("visitas", (vis as { dia: string; n: number }[]).map((r) => ({ dia: r.dia, n: Number(r.n) })));
  const { rows: primera } = await pool.query(`SELECT min(dia) AS dia FROM visitas_web`);
  const visitasDesde = (primera[0]?.dia as string | null) ?? null;

  const series: Record<string, Serie> = {};
  for (const { id } of todasLasMedidas()) {
    const filas = porMedida.get(id) ?? [];
    const valores = sumarEnTramos(filas, tramos);
    const deAntes = sumarEnTramos(filas, suyos);
    const comparable = id !== "visitas" || (visitasDesde != null && visitasDesde <= antes.desde);
    series[id] = { total: redondo(suma(valores)), antes: comparable ? redondo(suma(deAntes)) : null, valores: valores.map(redondo), valoresAntes: alinear(deAntes).map(redondo) };
  }

  // personas distintas: en cada tramo, en todo el periodo y las que volvieron; y en cuántos días participó cada una
  const { rows: presentes } = await pool.query(`SELECT DISTINCT u, ${DIA("f")} AS dia FROM (${participacionDesde("($1::date - 1)", "($2::date + 2)")}) x WHERE u IS NOT NULL`, bordes);
  const ahora = new Map<number, number>();
  const entonces = new Set<number>();
  const porTramo = tramos.map(() => new Set<number>());
  const porTramoAntes = suyos.map(() => new Set<number>());
  for (const r of presentes as { u: number; dia: string }[]) {
    const u = Number(r.u);
    const i = tramoDelDia(tramos, r.dia);
    const j = i < 0 ? tramoDelDia(suyos, r.dia) : -1;
    if (i >= 0) { ahora.set(u, (ahora.get(u) ?? 0) + 1); porTramo[i].add(u); }
    else if (j >= 0) { entonces.add(u); porTramoAntes[j].add(u); }
  }
  series.participaron = { total: ahora.size, antes: entonces.size, valores: porTramo.map((s) => s.size), valoresAntes: tramos.map((_, i) => porTramoAntes[i]?.size ?? 0) };

  return {
    ...f, hoy, antes, grano, tramos, series, visitasDesde,
    volvieron: { de: entonces.size, n: [...entonces].filter((u) => ahora.has(u)).length },
    listas: await hacerListas(f, ahora),
    salas: await lasSalas(f),
    totales: await losTotales(),
    ...(await aparte(f)),
  };
}
const redondo = (n: number) => Math.round(n * 100) / 100;

const CUANTAS = 12;
async function hacerListas(f: Fechas, dias: Map<number, number>): Promise<Informe["listas"]> {
  const p = [f.desde, f.hasta];
  const pedir = async (sql: string, params: unknown[] = p) => (await pool.query(sql, params)).rows as { nombre: string | null; n: number; nota?: string | null; id?: number }[];
  const filas = (r: Awaited<ReturnType<typeof pedir>>, nombre: (x: string) => string = (x) => x, vacio = "Sin decir"): FilaInforme[] =>
    r.map((x) => ({ nombre: x.nombre?.trim() ? nombre(x.nombre.trim()) : vacio, n: redondo(Number(x.n)), ...(x.nota ? { nota: x.nota } : {}) }));
  /** Suma las filas con el mismo nombre («Peru» y «Perú») y deja las primeras. */
  const juntas = (l: FilaInforme[], cuantas = CUANTAS) => {
    const m = new Map<string, FilaInforme>();
    for (const x of l) m.set(x.nombre, m.has(x.nombre) ? { ...m.get(x.nombre)!, n: m.get(x.nombre)!.n + x.n } : { ...x });
    return [...m.values()].sort((a, b) => b.n - a.n || a.nombre.localeCompare(b.nombre, "es")).slice(0, cuantas);
  };

  const paises = await pedir(`SELECT country AS nombre, count(*)::int AS n FROM users WHERE username !~ '${PATRON_CUENTA_ELIMINADA}' AND ${entre("created_at")} GROUP BY 1`);
  const partes = await pedir(`SELECT parte AS nombre, sum(personas)::int AS n FROM visitas_web WHERE parte <> $3 AND dia BETWEEN $1 AND $2 GROUP BY 1`, [...p, TODA_LA_WEB]);
  const constantes = [...dias].sort((a, b) => b[1] - a[1]).slice(0, CUANTAS);
  const nombres = constantes.length ? await pedir(`SELECT u.id, ${NOMBRE} AS nombre, 0 AS n FROM users u WHERE u.id = ANY($1::int[])`, [constantes.map(([u]) => u)]) : [];
  const nombreDe = new Map(nombres.map((r) => [Number(r.id), r.nombre ?? ""]));
  const conMasTiempo = await pedir(
    `SELECT u.id, ${NOMBRE} AS nombre, sum(r.segundos)::int AS n FROM visitas_ratos r JOIN users u ON u.id = r.user_id
      WHERE r.dia BETWEEN $1 AND $2 AND NOT ${ADMINISTRA} GROUP BY 1, 2 HAVING sum(r.segundos) >= 60 ORDER BY 3 DESC LIMIT ${CUANTAS}`,
  );

  const lecciones = await pedir(`SELECT leccion_id AS nombre, count(*)::int AS n FROM academia_lecciones WHERE ${entre("completada_at")} GROUP BY 1`);
  const aprobadas = await pedir(`SELECT materia_id AS nombre, count(*)::int AS n, 'promedio ' || round(avg(nota))::text AS nota FROM academia_materias WHERE ${entre("aprobada_at")} GROUP BY 1`);
  const alumnos = await pedir(`SELECT u.id, ${NOMBRE} AS nombre, x.n FROM (SELECT user_id, count(*)::int AS n FROM academia_lecciones WHERE ${entre("completada_at")} GROUP BY 1 ORDER BY 2 DESC LIMIT ${CUANTAS}) x JOIN users u ON u.id = x.user_id ORDER BY x.n DESC, 2`);
  const materia = (id: string) => `/admin/academia/materia/${id}`;
  const porMateria = juntas(lecciones.map((r) => { const m = leccionPorId(String(r.nombre))?.materia; return { nombre: m?.titulo ?? "Otra", n: Number(r.n), ...(m ? { enlace: materia(m.id) } : {}) }; }));

  const cursos = await pedir(`SELECT c.title AS nombre, count(*)::int AS n, CASE count(*) FILTER (WHERE e.status = 'solicitado') WHEN 0 THEN NULL WHEN 1 THEN '1 espera' ELSE count(*) FILTER (WHERE e.status = 'solicitado') || ' esperan' END AS nota FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE ${entre("e.enrolled_at")} GROUP BY c.id, c.title`);
  const clases = await pedir(`SELECT c.title AS nombre, count(*)::int AS n FROM session_attendance a JOIN course_sessions s ON s.id = a.session_id JOIN courses c ON c.id = s.course_id WHERE a.status = 'presente' AND ${entre("a.created_at")} GROUP BY c.id, c.title`);

  const eventos = await pedir(`SELECT v.title AS nombre, (SELECT count(*)::int FROM event_rsvps r WHERE r.event_id = v.id AND r.status = 'confirmado') AS n, ${DIA_Y_MES("v.event_date")} AS nota FROM events v WHERE v.is_published AND ${entre("v.event_date")}`);
  const jornadas = await pedir(`SELECT a.title AS nombre, (SELECT count(*)::int FROM prayer_attendees x WHERE x.activity_id = a.id) AS n, ${DIA_Y_MES("a.scheduled_date")} AS nota FROM prayer_activities a WHERE ${entre("a.scheduled_date")}`);
  const recursos = await pedir(`SELECT r.title AS nombre, count(*)::int AS n FROM library_resource_likes l JOIN library_resources r ON r.id = l.resource_id WHERE ${entre("l.created_at")} GROUP BY r.id, r.title`);
  const libros = await pedir(`SELECT book AS nombre, count(*)::int AS n FROM bible_reading_log WHERE ${entre("created_at")} GROUP BY 1`);
  const motivos = await pedir(`SELECT category AS nombre, count(*)::int AS n FROM prayer_requests WHERE ${entre("created_at")} GROUP BY 1`);

  const salas = await pedir(`SELECT context AS nombre, count(*)::int AS n FROM live_event_sessions WHERE ${entre("started_at")} GROUP BY 1`);
  const quienes = await pedir(`SELECT ${NOMBRE} AS nombre, count(*)::int AS n FROM live_event_sessions s JOIN users u ON u.id = s.started_by WHERE ${entre("s.started_at")} GROUP BY u.id, 1`);
  const dinero = (col: string) => pedir(`SELECT ${col} AS nombre, sum(${MONTO})::float8 AS n FROM tithes WHERE ${CONFIRMADA} AND ${MONEDA} = 'USD' AND ${entre("created_at")} GROUP BY 1`);
  const tipos = await dinero("type"), formas = await dinero("method"), regiones = await dinero("region_name");
  const enQue = await pedir(`SELECT categoria AS nombre, sum(monto)::float8 AS n FROM gastos WHERE upper(moneda) = 'USD' AND ${entre("created_at")} GROUP BY 1`);
  const de = (nombres: Record<string, string>) => (x: string) => nombres[x] ?? withAccents(x).replace(/^./, (y) => y.toUpperCase());

  const listas: Record<SeccionId, Informe["listas"][SeccionId]> = {
    personas: [
      { id: "paises", titulo: "De dónde son los nuevos", que: "Cuentas nuevas de cada país", filas: juntas(filas(paises, withAccents, "No dicen de dónde")) },
      { id: "partes", titulo: "Qué visitaron", que: "Visitas que pasaron por cada parte", filas: juntas(filas(partes, (x) => (esParteWeb(x) ? PARTES_WEB[x] : x))) },
      { id: "tiempo", titulo: "Quiénes estuvieron más tiempo", que: "Con su cuenta y la página a la vista", tiempo: true, filas: filas(conMasTiempo) },
      { id: "constantes", titulo: "Los más constantes", que: "Días distintos en que participaron", filas: constantes.map(([u, n]) => ({ nombre: nombreDe.get(u) || "Alguien", n, nota: n === 1 ? "día" : "días" })) },
    ],
    academia: [
      { id: "materias", titulo: "Materias más estudiadas", que: "Lecciones que se completaron en cada una", filas: porMateria },
      { id: "aprobadas", titulo: "Materias aprobadas", que: "Alumnos que las aprobaron", filas: aprobadas.map((r) => ({ nombre: materiaPorId(String(r.nombre))?.titulo ?? String(r.nombre), n: Number(r.n), nota: r.nota ?? undefined, enlace: materia(String(r.nombre)) })).sort((a, b) => b.n - a.n).slice(0, CUANTAS) },
      { id: "alumnos", titulo: "Quién avanzó más", que: "Lecciones que completó cada alumno", filas: alumnos.map((r) => ({ nombre: r.nombre ?? "", n: Number(r.n), enlace: `/admin/academia/alumno/${r.id}` })) },
    ],
    cursos: [
      { id: "cursos", titulo: "Cursos más pedidos", que: "Solicitudes de cada curso", filas: juntas(filas(cursos)) },
      { id: "clases", titulo: "Asistencia a las clases", que: "Alumnos presentes, sumando todas las clases", filas: juntas(filas(clases)) },
    ],
    comunidad: [
      { id: "eventos", titulo: "Los eventos", que: "Personas que dijeron que irían", filas: filas(eventos).sort((a, b) => b.n - a.n).slice(0, CUANTAS) },
      { id: "jornadas", titulo: "Encuentros de oración", que: "Personas que se anotaron en cada uno", filas: filas(jornadas).sort((a, b) => b.n - a.n).slice(0, CUANTAS) },
      { id: "recursos", titulo: "Lo que más gustó de la biblioteca", que: "Corazones que recibió cada recurso", filas: juntas(filas(recursos)) },
      { id: "libros", titulo: "Lo que se leyó de la Biblia", que: "Capítulos leídos de cada libro", filas: juntas(filas(libros, bibleBookLabel)) },
      { id: "motivos", titulo: "Por qué se pidió oración", que: "Peticiones de cada tema", filas: juntas(filas(motivos, de(PRAYER_CATEGORIES))) },
    ],
    "en-vivo": [
      { id: "clases-de-sala", titulo: "De qué fueron", que: "Reuniones de cada clase", filas: juntas(filas(salas, de(TIPO_SALA))) },
      { id: "quienes", titulo: "Quién las abrió", que: "Reuniones que abrió cada persona", filas: juntas(filas(quienes)) },
    ],
    ofrendas: [
      { id: "tipos", titulo: "Qué fue", que: "Lo que entró, por tipo", dinero: true, filas: juntas(filas(tipos, de(TIPOS_OFRENDA))) },
      { id: "gastos", titulo: "En qué se gastó", que: "Lo que salió, por clase", dinero: true, filas: juntas(filas(enQue, de(TIPOS_GASTO))) },
      { id: "formas", titulo: "Cómo se dio", que: "Lo que entró, por forma de pago", dinero: true, filas: juntas(filas(formas, de(FORMAS))) },
      { id: "regiones", titulo: "De qué región", que: "Lo que entró, por región", dinero: true, filas: juntas(filas(regiones)) },
    ],
  };
  return listas;
}

async function lasSalas(f: Fechas): Promise<SalaInforme[]> {
  const { rows } = await pool.query(
    `SELECT s.id, s.title, s.context, s.duration_minutes AS minutos, s.status, ${SEGUNDOS("s.started_at")} AS seg, ${NOMBRE} AS quien,
            (SELECT count(DISTINCT a.user_id)::int FROM live_event_attendance a WHERE a.session_id = s.id) AS personas
       FROM live_event_sessions s JOIN users u ON u.id = s.started_by WHERE ${entre("s.started_at")} ORDER BY s.started_at DESC LIMIT 200`,
    [f.desde, f.hasta],
  );
  return rows.map((r) => ({ id: r.id, titulo: r.title, tipo: TIPO_SALA[r.context] ?? r.context, quien: r.quien, fecha: isoDe(r.seg), minutos: r.minutos == null ? null : Number(r.minutos), personas: Number(r.personas), abierta: r.status === "active" }));
}

/** Lo que hay hoy, sin mirar las fechas. */
const TOTALES: [nombre: string, tabla: string][] = [
  ["Miembros", `users WHERE is_active AND username !~ '${PATRON_CUENTA_ELIMINADA}'`],
  ["Alumnos de la academia", "academia_inscripciones"],
  ["Cursos en vivo", "courses WHERE is_active"],
  ["Iglesias", "ministry_churches WHERE is_active"],
  ["Grupos", "small_groups"],
  ["Prédicas", "sermons WHERE is_published"],
  ["Recursos de la biblioteca", "library_resources"],
  ["Certificados de la academia", "academia_certificados WHERE revocado_at IS NULL"],
];
async function losTotales(): Promise<Informe["totales"]> {
  const { rows } = await pool.query(`SELECT ${TOTALES.map(([, tabla], i) => `(SELECT count(*)::int FROM ${tabla}) AS t${i}`).join(", ")}`);
  return TOTALES.map(([nombre], i) => ({ nombre, n: Number(rows[0][`t${i}`]) }));
}

async function aparte(f: Fechas): Promise<Pick<Informe, "otrasMonedas" | "sinConfirmar">> {
  const { rows } = await pool.query(`SELECT ${MONEDA} AS moneda, ${CONFIRMADA} AS si, count(*)::int AS n, sum(${MONTO})::float8 AS total FROM tithes WHERE ${entre("created_at")} GROUP BY 1, 2`, [f.desde, f.hasta]);
  return {
    otrasMonedas: rows.filter((r) => r.si && r.moneda !== "USD").map((r) => ({ moneda: r.moneda, total: redondo(Number(r.total)) })),
    sinConfirmar: rows.filter((r) => !r.si).reduce((s, r) => s + Number(r.n), 0),
  };
}

// ---------------------------------------------------------------- en Excel

/** Las hojas del libro: el resumen, cada medida a lo largo del periodo, las listas, las inscripciones, las reuniones y las ofrendas. */
export function hojasDelInforme(i: Informe, inscripciones: HojaExcel["filas"], ofrendas: HojaExcel["filas"]): HojaExcel[] {
  const medidas = todasLasMedidas();
  const cifra = (d: DefMedida, n: number | null) => (n == null ? null : d.dinero ? cifraDe(d, n) : n);
  return [
    { nombre: "Resumen", columnas: [{ titulo: "Parte", ancho: 14 }, { titulo: "Qué", ancho: 26 }, { titulo: nombreDeFechas(i), ancho: 26, tipo: "numero" }, { titulo: nombreDeFechas(i.antes), ancho: 26, tipo: "numero" }, { titulo: "Cambio", ancho: 12 }, { titulo: "Qué cuenta", ancho: 70 }],
      filas: SECCIONES.flatMap((s) => (s.medidas as readonly DefMedida[]).map((d) => { const x = i.series[d.id]; return [s.texto, d.texto, cifra(d, x.total), cifra(d, x.antes), cambioDe(x.total, x.antes, "antes", (n) => cifraDe(d, n))?.texto ?? "", d.que]; })) },
    { nombre: i.grano === "dia" ? "Día por día" : i.grano === "semana" ? "Por semanas" : "Mes por mes", columnas: [{ titulo: "Desde", ancho: 12 }, { titulo: "Hasta", ancho: 12 }, ...medidas.map((d) => ({ titulo: d.texto, ancho: 14, tipo: "numero" as const }))],
      filas: i.tramos.map((t, k) => [t.inicio, t.fin, ...medidas.map((d) => i.series[d.id].valores[k])]) },
    { nombre: "De dónde sale", columnas: [{ titulo: "Parte", ancho: 14 }, { titulo: "Lista", ancho: 28 }, { titulo: "Nombre", ancho: 44 }, { titulo: "Cuántos", ancho: 12, tipo: "numero" }, { titulo: "Nota", ancho: 18 }],
      filas: SECCIONES.flatMap((s) => i.listas[s.id].flatMap((l) => l.filas.map((x) => [s.texto, l.titulo, x.nombre, l.tiempo ? Math.round(x.n / 60) : x.n, l.tiempo ? "minutos" : x.nota ?? ""]))) },
    { nombre: "Inscripciones", columnas: [{ titulo: "Curso", ancho: 40 }, { titulo: "Alumno", ancho: 30 }, { titulo: "Cómo va", ancho: 14 }, { titulo: "Nota", ancho: 10 }, { titulo: "Lo pidió", ancho: 18, tipo: "fecha" }, { titulo: "Terminó", ancho: 18, tipo: "fecha" }], filas: inscripciones },
    { nombre: "En vivo", columnas: [{ titulo: "Reunión", ancho: 40 }, { titulo: "Clase", ancho: 12 }, { titulo: "Quién la abrió", ancho: 28 }, { titulo: "Cuándo", ancho: 18, tipo: "fecha" }, { titulo: "Minutos", ancho: 10, tipo: "numero" }, { titulo: "Personas", ancho: 10, tipo: "numero" }],
      filas: i.salas.map((s) => [s.titulo, s.tipo, s.quien, new Date(s.fecha), s.minutos, s.personas]) },
    { nombre: "Ofrendas", columnas: [{ titulo: "Fecha", ancho: 18, tipo: "fecha" }, { titulo: "Quién", ancho: 30 }, { titulo: "Qué", ancho: 14 }, { titulo: "Monto", ancho: 12, tipo: "numero" }, { titulo: "Moneda", ancho: 10 }, { titulo: "Cómo", ancho: 16 }, { titulo: "Región", ancho: 22 }, { titulo: "Confirmada", ancho: 12 }], filas: ofrendas },
  ];
}

export function registerInformeRoutes(app: Express) {
  const responder = (hacer: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response) => {
    if (!administra(req)) return res.sendStatus(403);
    res.setHeader("Cache-Control", "no-store");
    try {
      await hacer(req, res);
    } catch (err) {
      console.error("[reportes]", err);
      res.status(500).json({ message: "No se pudo hacer el reporte. Prueba otra vez." });
    }
  };
  const fechas = (req: Request) => leerFechas(req.query.desde, req.query.hasta, diaDeLaSede()) ?? fechasDe("mes", diaDeLaSede());

  app.get("/api/admin/informe", responder(async (req, res) => res.json(await hacerInforme(fechas(req)))));

  app.get("/api/admin/informe.xlsx", responder(async (req, res) => {
    const f = fechas(req);
    const i = await hacerInforme(f);
    const p = [f.desde, f.hasta];
    const cuando = (s: unknown) => (s == null ? null : new Date(Number(s) * 1000));
    const { rows: ins } = await pool.query(`SELECT c.title, ${NOMBRE} AS alumno, e.status, e.grade, ${SEGUNDOS("e.enrolled_at")} AS pidio, ${SEGUNDOS("e.completed_at")} AS termino FROM enrollments e JOIN courses c ON c.id = e.course_id JOIN users u ON u.id = e.user_id WHERE ${entre("e.enrolled_at")} ORDER BY e.enrolled_at DESC LIMIT 5000`, p);
    const { rows: ofr } = await pool.query(`SELECT ${SEGUNDOS("created_at")} AS f, donor_name, type, ${MONTO}::float8 AS monto, ${MONEDA} AS moneda, method, region_name, ${CONFIRMADA} AS si FROM tithes WHERE ${entre("created_at")} ORDER BY created_at DESC LIMIT 5000`, p);
    const libro = crearExcel(hojasDelInforme(
      i,
      ins.map((r) => [r.title, r.alumno, ENROLLMENT_STATUSES[r.status as keyof typeof ENROLLMENT_STATUSES] ?? r.status, r.grade, cuando(r.pidio), cuando(r.termino)]),
      ofr.map((r) => [cuando(r.f), r.donor_name, nombreTipo("entrada", r.type), redondo(Number(r.monto)), r.moneda, nombreForma(r.method), r.region_name, r.si ? "Sí" : "No"]),
    ));
    res.setHeader("Content-Type", TIPO_EXCEL);
    res.setHeader("Content-Disposition", `attachment; filename="reporte-${f.desde}-a-${f.hasta}.xlsx"`);
    res.send(libro);
  }));

  app.get("/api/admin/informe/salas/:id", responder(async (req, res) => {
    const { rows } = await pool.query(
      `SELECT a.user_id AS id, ${NOMBRE} AS nombre, u.avatar_url AS foto, COALESCE(sum(a.duration_minutes), 0)::int AS minutos, ${SEGUNDOS("min(a.joined_at)")} AS seg
         FROM live_event_attendance a JOIN users u ON u.id = a.user_id WHERE a.session_id = $1 GROUP BY a.user_id, 2, 3 ORDER BY 5`,
      [Number(req.params.id) || 0],
    );
    res.json(rows.map((r) => ({ id: r.id, nombre: r.nombre, foto: r.foto, minutos: Number(r.minutos), entro: isoDe(r.seg) })));
  }));
}
