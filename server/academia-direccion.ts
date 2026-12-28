/**
 * El panel de seguimiento de la Dirección académica (docs/academia.md, «El panel de seguimiento»): quién está inscrito
 * en la academia y en cada materia, por dónde va, sus notas y su ficha; la actividad reciente; los reportes en CSV; y el
 * expediente de cada alumno, que el alumno también ve. Los avisos de cada inscripción salen de academia-inscripcion.ts.
 *
 * Cada ruta comprueba su capacidad en la matriz de permisos (shared/academia-permisos.ts): la Dirección académica ve a
 * todos; los profesores, el avance y las notas, sin los datos de contacto; y las iglesias aliadas, solo a los alumnos de
 * su iglesia.
 */
import type { Express, Request, Response } from "express";
import { pool } from "./db";
import {
  ESPECIALIDADES, HONORES, NIVELES, TRABAJO_ESPECIALIDAD, esperaFinalMin, estatusDe, leccionPorId, materiaPorId, type EstadoMateria, type EstatusAlumno, type MateriaDef,
} from "@shared/academia";
import { ACTIVIDADES_NIVEL } from "@shared/academia-actividades";
import { alcanceDe, rolAcademia, type Alcance, type Capacidad } from "@shared/academia-permisos";
import { administraWeb } from "@shared/roles";
import { nombrePublico } from "@shared/alias";
import type {
  AcompanarPendientes, ActividadItem, AlumnoDetalle, AlumnoFila, DireccionResumen, GestionAlumno, MateriaAvance, MateriaReporte, MateriaSeguimiento, PruebaGestion,
} from "@shared/academia-direccion";
import { academiaAbierta, accesoDe, claveFinal, claveIntegral, claveTrabajo, diaTexas, frenar, inscritoDe } from "./academia-comun";
import { fichaDe } from "./academia-inscripcion";
import { aCsv } from "./academia-csv";
import { archivoDelExpediente, enviarPdf, expedientePdf } from "./academia-pdf";
import { alertasEnLote, embudoDe, resumenAlertas, tendenciasDe } from "./academia-alertas";
import { conTabla } from "./academia-tabla";
import { finalesPorRevisar } from "./academia-practicas-nota";
import { NOMBRE_SITUACION, enOrden, puestosDe, situacionDe } from "@shared/academia-tabla";

type Permiso = { userId: number; role: string; alcance: Alcance; iglesiaId: number | null };

/** Quien pide el panel y su alcance para una capacidad (o la respuesta de error ya enviada). */
export async function permisoDe(req: Request, res: Response, capacidad: Capacidad): Promise<Permiso | null> {
  const acceso = await accesoDe(req);
  if (!acceso.userId) {
    res.status(401).json({ message: "Entra con tu cuenta." });
    return null;
  }
  const alcance = req.user!.isActive ? alcanceDe(acceso.role, capacidad) : "no";
  if (alcance === "no" || alcance === "propio") {
    res.status(403).json({ message: "Tu cuenta no tiene acceso al panel de la academia." });
    return null;
  }
  return { userId: acceso.userId, role: acceso.role ?? "", alcance, iglesiaId: alcance === "iglesia" ? Number(req.user!.churchId) || null : null };
}

const puede = (p: Permiso, c: Capacidad) => alcanceDe(p.role, c) !== "no";
const siguienteDisponible = (ultimo: number) => !!NIVELES.find((n) => n.n === ultimo + 1)?.materias.some((m) => m.disponible);
const tituloDe = (id: string) => materiaPorId(id)?.titulo ?? id;
const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);

/** Las filas de los alumnos inscritos que el permiso deja ver (o solo una, o los que acompaña un mentor). */
export async function filasDe(p: Permiso, contacto: boolean, soloUser?: number, deMentor?: number): Promise<AlumnoFila[]> {
  const params: unknown[] = [];
  let donde = "a.matricula IS NOT NULL AND a.reglamento_at IS NOT NULL";
  if (p.alcance === "iglesia") {
    if (!p.iglesiaId) return [];
    params.push(p.iglesiaId);
    donde += ` AND i.iglesia_id = $${params.length}`;
  }
  if (soloUser) {
    params.push(soloUser);
    donde += ` AND a.user_id = $${params.length}`;
  }
  if (deMentor) {
    params.push(deMentor);
    donde += ` AND a.mentor_user_id = $${params.length}`;
  }
  const { rows } = await pool.query(
    `SELECT a.user_id, a.matricula, a.promocion, a.nivel, a.estatus, a.ultima_at, i.created_at AS desde,
            EXTRACT(EPOCH FROM now() - a.ultima_at)::float / 86400 AS dias,
            i.nombres, i.apellidos, i.pais, i.ciudad, i.telefono, i.iglesia_otra, c.name AS iglesia_nombre, u.email,
            COALESCE(m.materias, 0) AS materias, COALESCE(m.aprobadas, 0) AS aprobadas, m.en_curso,
            COALESCE(l.lecciones, 0) AS lecciones, n.completos, COALESCE(n.honores, false) AS honores
       FROM academia_alumnos a
       JOIN academia_inscripciones i ON i.user_id = a.user_id
       JOIN users u ON u.id = a.user_id
       LEFT JOIN ministry_churches c ON c.id = i.iglesia_id
       LEFT JOIN LATERAL (
         SELECT count(*)::int AS materias, (count(*) FILTER (WHERE estado = 'aprobada'))::int AS aprobadas,
                array_agg(materia_id ORDER BY inicio_at) FILTER (WHERE estado <> 'aprobada') AS en_curso
           FROM academia_materias WHERE user_id = a.user_id) m ON true
       LEFT JOIN LATERAL (
         SELECT count(*)::int AS lecciones FROM academia_lecciones WHERE user_id = a.user_id AND completada_at IS NOT NULL) l ON true
       LEFT JOIN LATERAL (
         SELECT array_agg(nivel) AS completos, bool_or(promedio >= ${HONORES}) AS honores
           FROM academia_niveles WHERE user_id = a.user_id AND completado_at IS NOT NULL) n ON true
      WHERE ${donde}
      ORDER BY i.created_at DESC`,
    params,
  );
  return rows.map((r: any): AlumnoFila => {
    const completos = ((r.completos ?? []) as number[]).map(Number);
    const ultimo = completos.length ? Math.max(...completos) : 0;
    const fila: AlumnoFila = {
      userId: Number(r.user_id),
      nombre: `${r.nombres} ${r.apellidos}`.trim(),
      matricula: r.matricula,
      promocion: Number(r.promocion),
      pais: r.pais ?? "",
      ciudad: r.ciudad ?? "",
      iglesia: r.iglesia_nombre ?? r.iglesia_otra ?? "",
      estatus: estatusDe({
        retirado: r.estatus === "retirado",
        nivelActual: Number(r.nivel ?? 1),
        completados: completos,
        honores: !!r.honores,
        lecciones: Number(r.lecciones),
        diasSinEstudiar: Number(r.dias ?? 0),
        siguienteDisponible: siguienteDisponible(ultimo),
      }),
      materias: Number(r.materias),
      aprobadas: Number(r.aprobadas),
      enCurso: ((r.en_curso ?? []) as string[]).map(tituloDe),
      lecciones: Number(r.lecciones),
      desde: new Date(r.desde).toISOString(),
      ultima: new Date(r.ultima_at).toISOString(),
    };
    if (contacto) {
      fila.telefono = r.telefono ?? "";
      fila.correo = r.email ?? "";
    }
    return fila;
  });
}

/** El avance de cada alumno en cada materia en la que está inscrito (cinco consultas para todos). */
export async function avancesPorAlumno(ids: number[]): Promise<Map<number, MateriaAvance[]>> {
  const out = new Map<number, MateriaAvance[]>();
  if (!ids.length) return out;
  const [{ rows: ms }, { rows: ls }, { rows: vs }, { rows: ps }, { rows: cs }] = await Promise.all([
    pool.query(`SELECT user_id, materia_id, estado, nota, inicio_at, aprobada_at FROM academia_materias WHERE user_id = ANY($1::int[]) ORDER BY inicio_at`, [ids]),
    pool.query(`SELECT user_id, leccion_id FROM academia_lecciones WHERE completada_at IS NOT NULL AND user_id = ANY($1::int[])`, [ids]),
    pool.query(`SELECT user_id, materia_id FROM academia_versiculos WHERE aprendido_at IS NOT NULL AND user_id = ANY($1::int[])`, [ids]),
    pool.query(`SELECT user_id, clave, intentos, mejor FROM academia_pruebas WHERE user_id = ANY($1::int[])`, [ids]),
    pool.query(`SELECT user_id, ref, codigo FROM academia_certificados WHERE tipo = 'materia' AND revocado_at IS NULL AND user_id = ANY($1::int[])`, [ids]),
  ]);
  const clave = (u: unknown, x: unknown) => `${u}|${x}`;
  const hechas = new Map<string, number>();
  for (const r of ls as any[]) {
    const l = leccionPorId(r.leccion_id);
    if (l) hechas.set(clave(r.user_id, l.materia.id), (hechas.get(clave(r.user_id, l.materia.id)) ?? 0) + 1);
  }
  const versos = new Set((vs as any[]).map((r) => clave(r.user_id, r.materia_id)));
  const pruebas = new Map((ps as any[]).map((r) => [clave(r.user_id, r.clave), r]));
  const certs = new Map((cs as any[]).map((r) => [clave(r.user_id, r.ref), r.codigo as string]));
  for (const r of ms as any[]) {
    const m = materiaPorId(r.materia_id);
    if (!m) continue;
    const u = Number(r.user_id);
    const p = pruebas.get(clave(u, claveFinal(m.id)));
    const lista = out.get(u) ?? [];
    lista.push({
      id: m.id,
      titulo: m.titulo,
      nivel: m.nivel,
      inscrita: new Date(r.inicio_at).toISOString(),
      estado: (r.estado === "aprobada" ? "aprobada" : "en-curso") as EstadoMateria,
      lecciones: Math.min(m.lecciones.length, hechas.get(clave(u, m.id)) ?? 0),
      de: m.lecciones.length,
      versiculo: versos.has(clave(u, m.id)),
      intentos: Number(p?.intentos ?? 0),
      mejor: p?.mejor == null ? null : Number(p.mejor),
      nota: r.nota == null ? null : Number(r.nota),
      aprobada: iso(r.aprobada_at),
      certificado: certs.get(clave(u, m.id)) ?? null,
    });
    out.set(u, lista);
  }
  return out;
}

/** Todas las materias del plan, en el orden del catálogo: las de los cinco niveles y después las de cada especialidad. */
export function materiasDelPlan(): { m: MateriaDef; grupo: string }[] {
  return [
    ...NIVELES.flatMap((n) => n.materias.map((m) => ({ m, grupo: `Nivel ${n.n}` }))),
    ...ESPECIALIDADES.flatMap((e) => e.materias.map((m) => ({ m, grupo: e.nombre }))),
  ];
}

/** El reporte de cada materia disponible (de los niveles y de las especialidades): inscritos, en curso, aprobadas, promedio y avance medio. */
function reporteMaterias(avances: Map<number, MateriaAvance[]>): MateriaReporte[] {
  const todas = [...avances.values()].flat();
  return materiasDelPlan()
    .filter(({ m }) => m.disponible)
    .map(({ m, grupo }) => {
      const filas = todas.filter((a) => a.id === m.id);
      const aprobadas = filas.filter((a) => a.estado === "aprobada");
      const notas = aprobadas.map((a) => a.nota).filter((n): n is number => n != null);
      const hechas = filas.reduce((s, a) => s + a.lecciones, 0);
      return {
        id: m.id,
        titulo: m.titulo,
        nivel: m.nivel,
        grupo,
        especialidad: m.especialidad ?? null,
        orden: m.orden,
        inscritos: filas.length,
        enCurso: filas.length - aprobadas.length,
        aprobadas: aprobadas.length,
        promedio: notas.length ? Math.round(notas.reduce((s, x) => s + x, 0) / notas.length) : null,
        avance: filas.length ? Math.round((100 * hechas) / (filas.length * Math.max(1, m.lecciones.length))) : 0,
      };
    });
}

/** La actividad reciente de los alumnos que el permiso deja ver: inscripciones, materias aprobadas, niveles y especialidades. */
async function actividadDe(ids: number[], limite = 60): Promise<ActividadItem[]> {
  if (!ids.length) return [];
  const { rows } = await pool.query(
    `SELECT e.tipo, e.user_id, e.ref, e.fecha, i.nombres, i.apellidos, a.matricula FROM (
        SELECT 'inscripcion' AS tipo, user_id, NULL::text AS ref, created_at AS fecha FROM academia_inscripciones WHERE user_id = ANY($1::int[])
        UNION ALL SELECT 'materia', user_id, materia_id, inicio_at FROM academia_materias WHERE user_id = ANY($1::int[])
        UNION ALL SELECT 'aprobada', user_id, materia_id, aprobada_at FROM academia_materias WHERE user_id = ANY($1::int[]) AND aprobada_at IS NOT NULL
        UNION ALL SELECT 'nivel', user_id, nivel::text, completado_at FROM academia_niveles WHERE user_id = ANY($1::int[]) AND completado_at IS NOT NULL
        UNION ALL SELECT 'especialidad', user_id, ref, emitido_at FROM academia_certificados WHERE user_id = ANY($1::int[]) AND tipo = 'especialidad' AND revocado_at IS NULL
      ) e
      JOIN academia_inscripciones i ON i.user_id = e.user_id
      JOIN academia_alumnos a ON a.user_id = e.user_id
      ORDER BY e.fecha DESC LIMIT $2`,
    [ids, limite],
  );
  return (rows as any[]).map((r) => {
    const nv = r.tipo === "nivel" ? NIVELES.find((n) => n.n === Number(r.ref)) : null;
    const texto =
      r.tipo === "inscripcion"
        ? "se inscribió en la academia"
        : r.tipo === "materia"
          ? `se inscribió en «${tituloDe(r.ref)}»`
          : r.tipo === "aprobada"
            ? `aprobó «${tituloDe(r.ref)}»`
            : r.tipo === "especialidad"
              ? `completó la especialidad en ${ESPECIALIDADES.find((e) => e.id === r.ref)?.nombre ?? r.ref}`
              : `completó el Nivel ${r.ref}${nv ? ` · ${nv.nombre}` : ""}`;
    return { tipo: r.tipo, userId: Number(r.user_id), nombre: `${r.nombres} ${r.apellidos}`.trim(), matricula: r.matricula ?? null, texto, fecha: new Date(r.fecha).toISOString() };
  });
}

/** El detalle de un alumno: su ficha (con permiso), su avance, sus niveles, sus certificados y su actividad. */
async function detalleDe(fila: AlumnoFila, contacto: boolean): Promise<AlumnoDetalle> {
  const id = fila.userId;
  // primero el avance (cinco consultas juntas) y después lo demás: así la ficha no ocupa muchas conexiones a la vez
  const avances = await avancesPorAlumno([id]);
  const [{ rows: nv }, { rows: cs }, actividad, ficha] = await Promise.all([
    pool.query(`SELECT nivel, pacto_at, completado_at, promedio FROM academia_niveles WHERE user_id = $1 ORDER BY nivel`, [id]),
    pool.query(`SELECT codigo, tipo, ref, titulo, nombre, nota, honores, via, emitido_at, revocado_at, motivo FROM academia_certificados WHERE user_id = $1 ORDER BY emitido_at`, [id]),
    actividadDe([id], 30),
    contacto ? fichaDe(id) : Promise.resolve(null),
  ]);
  // el mentor, después: así la ficha no abre más conexiones a la vez (avancesPorAlumno ya hace cinco consultas juntas)
  const { rows: mt } = await pool.query(
    `SELECT u.id, u.display_name, u.username FROM academia_alumnos a JOIN users u ON u.id = a.mentor_user_id AND u.is_active WHERE a.user_id = $1`,
    [id],
  );
  return {
    fila,
    ficha,
    materias: avances.get(id) ?? [],
    niveles: (nv as any[]).map((r) => ({
      n: Number(r.nivel),
      nombre: NIVELES.find((x) => x.n === Number(r.nivel))?.nombre ?? "",
      pacto: iso(r.pacto_at),
      completado: iso(r.completado_at),
      promedio: r.promedio == null ? null : Number(r.promedio),
    })),
    certificados: (cs as any[]).map((r) => {
      const nivel = r.tipo === "nivel" ? NIVELES.find((x) => String(x.n) === String(r.ref)) : materiaPorId(r.ref)?.nivel ? NIVELES[materiaPorId(r.ref)!.nivel! - 1] : null;
      const esp = ESPECIALIDADES.find((e) => e.id === (r.tipo === "especialidad" ? r.ref : materiaPorId(r.ref)?.especialidad));
      return {
        codigo: r.codigo,
        tipo: r.tipo,
        ref: r.ref,
        titulo: r.titulo,
        nivel: nivel ? { n: nivel.n, nombre: nivel.nombre } : null,
        especialidad: esp ? { id: esp.id, nombre: esp.nombre } : null,
        nombre: r.nombre,
        nota: r.nota == null ? null : Number(r.nota),
        honores: !!r.honores,
        via: r.via,
        emitido: new Date(r.emitido_at).toISOString(),
        revocado: iso(r.revocado_at),
        motivo: r.motivo ?? null,
        verificar: "",
        qr: null,
      };
    }),
    actividad,
    // el alumno ve a su mentor en su expediente (y en el PDF): con el nombre que ven los demás, nunca con su correo
    mentor: mt[0] ? { userId: Number(mt[0].id), nombre: nombrePublico({ id: mt[0].id, displayName: mt[0].display_name, username: mt[0].username }) } : null,
    puede: { contacto, revisar: false, documentos: false, mentores: false },
  };
}

/** Lo que la Administración puede cambiar del alumno: retirado, tiempo extra y las materias abiertas donde inscribirlo. */
async function gestionAlumnoDe(id: number, inscritas: string[]): Promise<GestionAlumno> {
  const { rows } = await pool.query(`SELECT estatus, tiempo_extra FROM academia_alumnos WHERE user_id = $1`, [id]);
  const ya = new Set(inscritas);
  const inscribibles = [
    ...NIVELES.flatMap((n) => n.materias.filter((m) => m.disponible && !ya.has(m.id)).map((m) => ({ id: m.id, titulo: m.titulo, grupo: `Nivel ${n.n}` }))),
    ...ESPECIALIDADES.flatMap((e) => e.materias.filter((m) => m.disponible && !ya.has(m.id)).map((m) => ({ id: m.id, titulo: m.titulo, grupo: e.nombre }))),
  ];
  return { retirado: rows[0]?.estatus === "retirado", tiempoExtra: !!rows[0]?.tiempo_extra, inscribibles, cierres: await cierresDe(id) };
}

// ---------------------------------------------------------------- los reportes en CSV

const fechaCorta = (v: string | null | undefined) => (v ? v.slice(0, 10) : "");

// ---------------------------------------------------------------- las rutas

const ESTATUS_EN_CERO: Record<EstatusAlumno, number> = { aspirante: 0, activo: 0, pausa: 0, egresado: 0, graduado: 0, retirado: 0 };
/** Días sin estudiar, con materias en curso, para salir en «Se detuvieron». */
export const DIAS_DETENIDO = 14;

function contar(valores: string[]): { nombre: string; n: number }[] {
  const m = new Map<string, number>();
  for (const v of valores) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m].map(([nombre, n]) => ({ nombre, n })).sort((a, b) => b.n - a.n || a.nombre.localeCompare(b.nombre, "es"));
}

/** Lo que espera revisión (solo para quien revisa): las escritas marcadas, las prácticas finales sin 100, los pedidos de revisión y las actividades por confirmar. */
export async function pendientesDe(p: Permiso): Promise<DireccionResumen["pendientes"]> {
  if (!puede(p, "revisar")) return { escritas: 0, finales: 0, apelaciones: 0, actividades: 0, porTipo: [], acompanar: 0 };
  // una defensa programada para más adelante todavía no se puede evaluar: no cuenta hasta su día (en Texas)
  const hoy = diaTexas();
  const porConfirmar = `estado = 'pendiente' AND NOT (tipo = 'proyecto' AND defensa IS NOT NULL AND COALESCE(defensa->>'fecha', '') > $1)`;
  const [{ rows }, { rows: tipos }, finales] = await Promise.all([
    pool.query(
      `SELECT (SELECT count(*)::int FROM academia_respuestas WHERE revisar AND revisada_at IS NULL) AS escritas,
              (SELECT count(*)::int FROM academia_apelaciones WHERE estado = 'pendiente') AS apelaciones,
              (SELECT count(*)::int FROM academia_actividades WHERE ${porConfirmar}) AS actividades,
              (SELECT count(*)::int FROM academia_alumnos WHERE acompanar_pedido_at IS NOT NULL) AS acompanar`,
      [hoy],
    ),
    // el proyecto con la defensa ya programada cuenta aparte: espera la defensa y su evaluación, no que la programen
    pool.query(
      `SELECT CASE WHEN tipo = 'proyecto' AND defensa IS NOT NULL THEN 'defensa' ELSE tipo END AS tipo, count(*)::int AS n
         FROM academia_actividades WHERE ${porConfirmar} GROUP BY 1 ORDER BY 2 DESC`,
      [hoy],
    ),
    finalesPorRevisar(),
  ]);
  return {
    escritas: Number(rows[0]?.escritas ?? 0),
    finales,
    apelaciones: Number(rows[0]?.apelaciones ?? 0),
    actividades: Number(rows[0]?.actividades ?? 0),
    porTipo: (tipos as any[]).map((r) => ({ tipo: String(r.tipo), n: Number(r.n) })),
    acompanar: Number(rows[0]?.acompanar ?? 0),
  };
}

const nombreSql = `COALESCE(NULLIF(trim(concat_ws(' ', i.nombres, i.apellidos)), ''), NULLIF(trim(u.display_name), ''), u.username, 'Alumno')`;

/** «A quién acompañar»: los del Nivel 5 que lo pidieron (y a cuántos acompañan) y los del Nivel 1 sin mentor. */
export async function acompanarPendientes(p: Permiso): Promise<AcompanarPendientes> {
  const deIglesia = p.alcance === "iglesia" ? ` AND i.iglesia_id = ${Number(p.iglesiaId) || 0}` : "";
  const [{ rows: esperan }, { rows: sinMentor }] = await Promise.all([
    pool.query(
      `SELECT a.user_id, a.matricula, a.acompanar_pedido_at, ${nombreSql} AS nombre,
              (SELECT count(*)::int FROM academia_alumnos x WHERE x.mentor_user_id = a.user_id) AS acompana
         FROM academia_alumnos a JOIN users u ON u.id = a.user_id LEFT JOIN academia_inscripciones i ON i.user_id = a.user_id
        WHERE a.acompanar_pedido_at IS NOT NULL${deIglesia}
        ORDER BY a.acompanar_pedido_at`,
    ),
    // los del Nivel 1, activos, que todavía no lo terminaron ni tienen mentor (los más recientes primero)
    pool.query(
      `SELECT a.user_id, a.matricula, i.created_at AS desde, ${nombreSql} AS nombre
         FROM academia_alumnos a JOIN users u ON u.id = a.user_id JOIN academia_inscripciones i ON i.user_id = a.user_id
        WHERE a.matricula IS NOT NULL AND a.reglamento_at IS NOT NULL AND COALESCE(a.nivel, 1) = 1 AND a.mentor_user_id IS NULL
          AND COALESCE(a.estatus, '') <> 'retirado'
          AND NOT EXISTS (SELECT 1 FROM academia_niveles n WHERE n.user_id = a.user_id AND n.nivel = 1 AND n.completado_at IS NOT NULL)${deIglesia}
        ORDER BY i.created_at DESC
        LIMIT 60`,
    ),
  ]);
  return {
    pide: ACTIVIDADES_NIVEL[5]?.acompanar ?? 0,
    esperan: (esperan as any[]).map((r) => ({ userId: Number(r.user_id), nombre: String(r.nombre), matricula: String(r.matricula ?? ""), pedido: new Date(r.acompanar_pedido_at).toISOString(), acompana: Number(r.acompana) })),
    sinMentor: (sinMentor as any[]).map((r) => ({ userId: Number(r.user_id), nombre: String(r.nombre), matricula: String(r.matricula ?? ""), desde: new Date(r.desde).toISOString() })),
  };
}

/**
 * Los cierres que ya empezó: el examen integral de cada nivel (sus esperas tras reprobar son las del examen final) y el
 * trabajo final de cada especialidad (con sus entregas). Para gestionarlos desde el perfil (server/academia-gestion.ts).
 */
export async function cierresDe(id: number): Promise<PruebaGestion[]> {
  const { rows } = await pool.query(
    `SELECT clave, intentos, fallos, mejor, extra, curso IS NOT NULL AS en_curso, EXTRACT(EPOCH FROM now() - fallo_at)::float AS pasados_fallo
       FROM academia_pruebas WHERE user_id = $1 AND (clave LIKE 'nivel-%:integral' OR clave LIKE 'especialidad-%:trabajo')`,
    [id],
  );
  const porClave = new Map((rows as any[]).map((r) => [String(r.clave), r]));
  const out: PruebaGestion[] = [];
  for (const n of NIVELES) {
    const f = porClave.get(claveIntegral(n.n));
    if (!f) continue;
    const fallos = Number(f.fallos ?? 0);
    out.push({
      clave: claveIntegral(n.n),
      titulo: `Examen integral del Nivel ${n.n}`,
      tipo: "integral",
      intentos: Number(f.intentos ?? 0),
      tope: null,
      extra: Number(f.extra ?? 0),
      fallos,
      mejor: f.mejor == null ? null : Number(f.mejor),
      espera: fallos && f.pasados_fallo != null ? Math.max(0, Math.ceil(esperaFinalMin(fallos) * 60 - Number(f.pasados_fallo))) : 0,
      pideRepaso: false,
      enCurso: !!f.en_curso,
    });
  }
  for (const e of ESPECIALIDADES) {
    const f = porClave.get(claveTrabajo(e.id));
    if (!f) continue;
    out.push({
      clave: claveTrabajo(e.id),
      titulo: `Trabajo final · ${e.nombre}`,
      tipo: "trabajo",
      intentos: Number(f.intentos ?? 0),
      tope: TRABAJO_ESPECIALIDAD.entregas,
      extra: Number(f.extra ?? 0),
      fallos: 0,
      mejor: f.mejor == null ? null : Number(f.mejor),
      espera: 0,
      pideRepaso: false,
      enCurso: false,
    });
  }
  return out;
}

/** Quienes necesitan ayuda: los alumnos con alertas que piden actuar o mirar, los más urgentes primero (todos: el resumen manda 40). */
async function ayudaDe(filas: AlumnoFila[]): Promise<DireccionResumen["ayuda"]> {
  const alertas = await alertasEnLote(filas);
  return filas
    .filter((f) => alertas.has(f.userId))
    .map((f) => ({ userId: f.userId, nombre: f.nombre, matricula: f.matricula, iglesia: f.iglesia, alertas: alertas.get(f.userId)! }))
    .sort((a, b) => {
      const altas = (x: typeof a) => x.alertas.filter((y) => y.gravedad === "alta").length;
      return altas(b) - altas(a) || b.alertas.length - a.alertas.length || a.nombre.localeCompare(b.nombre, "es");
    });
}

async function iglesiaDe(id: number | null): Promise<{ id: number; nombre: string } | null> {
  if (!id) return null;
  const { rows } = await pool.query(`SELECT name FROM ministry_churches WHERE id = $1`, [id]);
  return rows[0] ? { id, nombre: String(rows[0].name) } : null;
}

export function registerAcademiaDireccionRoutes(app: Express) {
  // «A quién acompañar» (Nivel 5): quienes lo pidieron y las personas del Nivel 1 sin mentor (sección «Pendientes»).
  app.get("/api/academia/direccion/acompanar", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "mentores");
      if (!p) return;
      res.setHeader("Cache-Control", "no-store");
      res.json(await acompanarPendientes(p));
    } catch (err) {
      console.error("[academia] a quién acompañar:", err);
      res.sendStatus(500);
    }
  });

  // El resumen: inscritos, estatus, materias, países, iglesias, quiénes se detuvieron y la actividad reciente.
  app.get("/api/academia/direccion/resumen", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "panel");
      if (!p) return;
      const filas = await filasDe(p, false);
      const ids = filas.map((f) => f.userId);
      const ahora = Date.now();
      const estatus = { ...ESTATUS_EN_CERO };
      for (const f of filas) estatus[f.estatus.clave]++;
      const materias = reporteMaterias(await avancesPorAlumno(ids));
      const aprobadas = materias.reduce((s, m) => s + m.aprobadas, 0);
      const { rows: nv } = ids.length
        ? await pool.query(`SELECT count(*)::int AS n FROM academia_niveles WHERE completado_at IS NOT NULL AND user_id = ANY($1::int[])`, [ids])
        : { rows: [{ n: 0 }] };
      const out: DireccionResumen = {
        rol: rolAcademia(p.role),
        alcance: p.alcance,
        iglesia: await iglesiaDe(p.iglesiaId),
        totales: {
          inscritos: filas.length,
          nuevosSemana: filas.filter((f) => ahora - Date.parse(f.desde) < 7 * 86_400_000).length,
          nuevosMes: filas.filter((f) => ahora - Date.parse(f.desde) < 30 * 86_400_000).length,
          lecciones: filas.reduce((s, f) => s + f.lecciones, 0),
          aprobadas,
          niveles: Number(nv[0]?.n ?? 0),
          promedio: aprobadas ? Math.round(materias.reduce((s, m) => s + (m.promedio ?? 0) * m.aprobadas, 0) / aprobadas) : null,
        },
        estatus,
        materias,
        paises: contar(filas.map((f) => f.pais)),
        iglesias: contar(filas.map((f) => f.iglesia || "Sin iglesia")),
        detenidos: filas.filter((f) => f.enCurso.length > 0 && ahora - Date.parse(f.ultima) >= DIAS_DETENIDO * 86_400_000).slice(0, 50),
        ...(await ayudaDe(filas).then((todos) => ({ ayuda: todos.slice(0, 40), ayudaTotal: todos.length }))),
        tendencias: await tendenciasDe(ids),
        actividad: await actividadDe(ids, 40),
        abierta: await academiaAbierta(),
        pendientes: await pendientesDe(p),
        puede: {
          exportar: puede(p, "exportar"), contacto: puede(p, "contacto"), revisar: puede(p, "revisar"), documentos: puede(p, "documentos"), abrir: puede(p, "abrir"),
          contenido: puede(p, "contenido"), aprobar: puede(p, "aprobar"), banco: puede(p, "banco"), mentores: puede(p, "mentores"),
          mensajes: puede(p, "mensajes"), cartelera: puede(p, "cartelera"),
        },
      };
      res.setHeader("Cache-Control", "no-store");
      res.json(out);
    } catch (err) {
      console.error("[academia] dirección, resumen:", err);
      res.sendStatus(500);
    }
  });

  // El registro: las inscripciones en la academia y en cada materia, las materias aprobadas y los niveles completos.
  app.get("/api/academia/direccion/actividad", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "panel");
      if (!p) return;
      const filas = await filasDe(p, false);
      res.setHeader("Cache-Control", "no-store");
      res.json({ actividad: await actividadDe(filas.map((f) => f.userId), 300) });
    } catch (err) {
      console.error("[academia] dirección, actividad:", err);
      res.sendStatus(500);
    }
  });

  // Los alumnos inscritos, con su avance (y su contacto, con permiso): la tabla del panel.
  app.get("/api/academia/direccion/alumnos", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "avance");
      if (!p) return;
      const contacto = puede(p, "contacto");
      res.setHeader("Cache-Control", "no-store");
      const filas = await filasDe(p, contacto);
      const alertas = await alertasEnLote(filas);
      for (const f of filas) f.alertas = resumenAlertas(alertas.get(f.userId));
      // (24-dic) con su puntaje, su avance en el nivel y su estudio: la tabla de clasificación (shared/academia-tabla.ts)
      const alumnos = await conTabla(filas, await avancesPorAlumno(filas.map((f) => f.userId)), contacto);
      res.json({ alumnos, puede: { exportar: puede(p, "exportar"), contacto, mensajes: puede(p, "mensajes"), correos: administraWeb(p.role) } });
    } catch (err) {
      console.error("[academia] dirección, alumnos:", err);
      res.sendStatus(500);
    }
  });

  // Un alumno: su ficha (con permiso), su avance en cada materia, sus niveles, sus certificados y su actividad.
  app.get("/api/academia/direccion/alumno/:alumnoId", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "avance");
      if (!p) return;
      const id = Number(req.params.alumnoId);
      if (!Number.isInteger(id) || id <= 0) return res.status(404).json({ message: "No existe ese alumno." });
      const contacto = puede(p, "contacto");
      const [fila] = await filasDe(p, contacto, id);
      if (!fila) return res.status(404).json({ message: "No existe ese alumno, o no es de tu iglesia." });
      const gestionar = puede(p, "gestionar");
      const detalle = await detalleDe(fila, contacto);
      res.setHeader("Cache-Control", "no-store");
      res.json({
        ...detalle,
        puede: { contacto, revisar: puede(p, "revisar"), documentos: puede(p, "documentos"), mentores: puede(p, "mentores"), gestionar, mensajes: puede(p, "mensajes"), correos: administraWeb(p.role) },
        gestion: gestionar ? await gestionAlumnoDe(id, detalle.materias.map((m) => m.id)) : null,
      });
    } catch (err) {
      console.error("[academia] dirección, alumno:", err);
      res.sendStatus(500);
    }
  });

  // Una materia: quiénes están inscritos y por dónde va cada uno.
  app.get("/api/academia/direccion/materia/:materiaId", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "avance");
      if (!p) return;
      const m = materiaPorId(String(req.params.materiaId || ""));
      if (!m || !m.disponible) return res.status(404).json({ message: "No existe esa materia, o todavía está en preparación." });
      const filas = await filasDe(p, puede(p, "contacto"));
      const avances = await avancesPorAlumno(filas.map((f) => f.userId));
      const alumnos = filas
        .flatMap((f) => {
          const avance = avances.get(f.userId)?.find((a) => a.id === m.id);
          return avance ? [{ ...f, avance }] : [];
        })
        .sort((a, b) => b.avance.inscrita.localeCompare(a.avance.inscrita));
      const out: MateriaSeguimiento = {
        materia: reporteMaterias(avances).find((x) => x.id === m.id)!,
        alumnos,
        puede: { exportar: puede(p, "exportar") },
        embudo: await embudoDe(m.id, alumnos.map((a) => a.userId)),
      };
      res.setHeader("Cache-Control", "no-store");
      res.json(out);
    } catch (err) {
      console.error("[academia] dirección, materia:", err);
      res.sendStatus(500);
    }
  });

  // Los reportes en CSV: los alumnos, el avance de cada uno en cada materia y el resumen por materia.
  app.get("/api/academia/direccion/exportar/:archivo", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "exportar");
      if (!p) return;
      const archivo = String(req.params.archivo || "");
      if (!["alumnos.csv", "avance.csv", "materias.csv"].includes(archivo)) return res.status(404).json({ message: "No existe ese reporte." });
      // el avance de una sola materia (desde su página): ?materia=<id>
      const soloMateria = archivo === "avance.csv" && typeof req.query.materia === "string" ? materiaPorId(req.query.materia) ?? null : null;
      if (archivo === "avance.csv" && typeof req.query.materia === "string" && !soloMateria) return res.status(404).json({ message: "Esa materia no existe." });
      if (frenar(`ax:${p.userId}`, 1500)) return res.status(429).json({ message: "Espera un momento." });
      const contacto = puede(p, "contacto");
      const filas = await filasDe(p, contacto);
      const avances = await avancesPorAlumno(filas.map((f) => f.userId));
      let datos: unknown[][];
      if (archivo === "alumnos.csv") {
        // en el orden de la tabla del panel: por puntaje, con el puesto de cada uno (24-dic)
        const alertas = await alertasEnLote(filas);
        for (const f of filas) f.alertas = resumenAlertas(alertas.get(f.userId));
        const alumnos = enOrden(await conTabla(filas, avances, contacto), "puntaje");
        const puestos = puestosDe(alumnos, "puntaje");
        const minutosDe = (s: number | undefined) => (s == null ? "" : Math.round(s / 60));
        datos = [
          [
            "Puesto", "Matrícula", "Nombre", "País", "Ciudad", "Iglesia", ...(contacto ? ["Teléfono", "Correo"] : []), "Estatus", "Cómo va", "Puntaje", "Promedio",
            "Nivel", "Avance del nivel (%)", "Materias inscritas", "Materias aprobadas", "En curso", "Lecciones completadas", "Minutos de estudio",
            "Minutos por lección", "Minutos esperados por lección", "Inscrito el", "Última actividad",
          ],
          ...alumnos.map((f) => [
            puestos.get(f.userId) ?? "", f.matricula, f.nombre, f.pais, f.ciudad, f.iglesia, ...(contacto ? [f.telefono ?? "", f.correo ?? ""] : []), f.estatus.texto,
            NOMBRE_SITUACION[situacionDe(f)], f.tabla.puntaje, f.tabla.promedio ?? "", f.tabla.nivel, f.tabla.nivelPct, f.materias, f.aprobadas, f.enCurso.join("; "),
            f.lecciones, f.tabla.minutosTotal, minutosDe(f.tabla.porLeccion?.segundos), minutosDe(f.tabla.porLeccion?.esperado), fechaCorta(f.desde), fechaCorta(f.ultima),
          ]),
        ];
      } else if (archivo === "avance.csv") {
        datos = [
          [
            "Matrícula", "Nombre", "Iglesia", "Materia", "Inscrito el", "Estado", "Lecciones", "De", "Versículo", "Intentos del examen", "Mejor examen",
            "Nota", "Aprobada el", "Certificado",
          ],
        ];
        for (const f of filas) {
          for (const a of avances.get(f.userId) ?? []) {
            if (soloMateria && a.id !== soloMateria.id) continue;
            datos.push([
              f.matricula, f.nombre, f.iglesia, a.titulo, fechaCorta(a.inscrita), a.estado === "aprobada" ? "Aprobada" : "En curso", a.lecciones, a.de,
              a.versiculo ? "Sí" : "No", a.intentos, a.mejor ?? "", a.nota ?? "", fechaCorta(a.aprobada), a.certificado ?? "",
            ]);
          }
        }
      } else {
        datos = [
          ["Nivel o especialidad", "Materia", "Inscritos", "En curso", "Aprobadas", "Promedio de las aprobadas", "Avance medio (%)"],
          ...reporteMaterias(avances).map((m) => [m.grupo, m.titulo, m.inscritos, m.enCurso, m.aprobadas, m.promedio ?? "", m.avance]),
        ];
      }
      const fecha = new Date().toISOString().slice(0, 10);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="academia-${archivo.replace(".csv", "")}${soloMateria ? `-${soloMateria.id}` : ""}-${fecha}.csv"`);
      res.setHeader("Cache-Control", "no-store");
      res.send(aCsv(datos));
    } catch (err) {
      console.error("[academia] dirección, exportar:", err);
      res.sendStatus(500);
    }
  });

  // Mi expediente en PDF, hecho en el servidor y con su nombre de archivo (se descarga en cualquier teléfono).
  app.get("/api/academia/expediente/pdf", async (req, res) => {
    try {
      const a = await inscritoDe(req, res);
      if (!a) return;
      if (frenar(`aep:${a.userId}`, 1500)) return res.status(429).json({ message: "Espera un momento." });
      const [fila] = await filasDe({ userId: a.userId, role: "", alcance: "todos", iglesiaId: null }, true, a.userId);
      if (!fila) return res.status(404).json({ message: "Todavía no tienes expediente." });
      const d = await detalleDe(fila, true);
      enviarPdf(res, await expedientePdf(d), archivoDelExpediente(d.fila.matricula));
    } catch (err) {
      console.error("[academia] expediente (pdf):", err);
      if (!res.headersSent) res.status(500).json({ message: "No se pudo preparar el PDF. Inténtalo en unos minutos." });
    }
  });

  // Mi expediente (kárdex): mis materias con su avance y su nota, mis niveles y mis certificados.
  app.get("/api/academia/expediente", async (req, res) => {
    try {
      const a = await inscritoDe(req, res);
      if (!a) return;
      const [fila] = await filasDe({ userId: a.userId, role: "", alcance: "todos", iglesiaId: null }, true, a.userId);
      if (!fila) return res.status(404).json({ message: "Todavía no tienes expediente." });
      res.setHeader("Cache-Control", "no-store");
      res.json(await detalleDe(fila, true));
    } catch (err) {
      console.error("[academia] expediente:", err);
      res.sendStatus(500);
    }
  });
}
