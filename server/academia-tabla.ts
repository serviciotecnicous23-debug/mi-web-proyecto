/**
 * Los datos de la tabla de alumnos del panel (shared/academia-tabla.ts): el puntaje, el avance en su nivel, el promedio, el
 * tiempo de estudio de las últimas semanas, lo que tarda en cada lección y cuántas le cuestan, de todos los alumnos a la vez
 * (seis consultas, además de los avances por materia que ya leyó quien la pide).
 */
import { pool } from "./db";
import { NIVELES, leccionPorId, materiaPorId } from "@shared/academia";
import type { AlumnoFila, MateriaAvance } from "@shared/academia-direccion";
import { diasEntre, lunesDe, sumarDias } from "@shared/academia-perfil";
import { ESTUDIO } from "@shared/academia-salon";
import { pctDeNivel, type AlumnoTabla, type DatosTabla } from "@shared/academia-tabla";
import { leCuesta } from "@shared/academia-vistazo";
import { diaTexas } from "./academia-comun";
import { minutosReales } from "./academia-carga";
import { erroresPorLeccion } from "./academia-tutor";

export const SEMANAS_TABLA = 8;

/** Lo que se espera de una lección, en segundos (lo que se lee, sus versículos, sus videos y su repaso). */
export const esperadoDe = (leccionId: string): number => 60 * minutosReales(leccionId, leccionPorId(leccionId)?.leccion.minutos ?? 15);

/** Lo que sale de los avances de sus materias: el puntaje, el promedio, el avance del nivel y la materia que cursa. */
export function datosDeAvances(avances: MateriaAvance[], nivel: number, completos: number[]): Pick<
  DatosTabla, "puntaje" | "deAprobadas" | "promedio" | "nivel" | "nivelNombre" | "nivelPct" | "completos" | "especialidades" | "ahora" | "listas"
> {
  const aprobadas = avances.filter((a) => a.estado === "aprobada");
  const enCurso = avances.filter((a) => a.estado !== "aprobada");
  const suma = (xs: MateriaAvance[]) => xs.reduce((s, a) => s + (a.nota ?? 0), 0);
  const notas = aprobadas.map((a) => a.nota).filter((n): n is number => n != null);
  const def = NIVELES.find((n) => n.n === nivel) ?? NIVELES[0];
  const porId = new Map(avances.map((a) => [a.id, a]));
  // la última en que se inscribió (los avances vienen por la fecha de inscripción)
  const ahora = enCurso[enCurso.length - 1];
  return {
    puntaje: suma(avances),
    deAprobadas: suma(aprobadas),
    promedio: notas.length ? Math.round(notas.reduce((s, x) => s + x, 0) / notas.length) : null,
    nivel: def.n,
    nivelNombre: def.nombre,
    nivelPct: pctDeNivel(
      def.materias.filter((m) => m.disponible).map((m) => ({ de: m.lecciones.length, hechas: porId.get(m.id)?.lecciones ?? 0, aprobada: porId.get(m.id)?.estado === "aprobada" })),
      completos.includes(def.n),
    ),
    completos: completos.length,
    especialidades: avances.filter((a) => a.nivel == null).length,
    ahora: ahora ? { id: ahora.id, titulo: ahora.titulo, lecciones: ahora.lecciones, de: ahora.de } : null,
    listas: enCurso.filter((a) => a.de > 0 && a.lecciones >= a.de).length,
  };
}

/** El promedio de lo que tardó en las lecciones que terminó y lo que se espera de esas mismas (null si no hay medidas). */
export function tiempoPorLeccion(lecciones: { id: string; segundos: number }[]): DatosTabla["porLeccion"] {
  const medidas = lecciones.filter((l) => l.segundos > 0 && leccionPorId(l.id));
  if (!medidas.length) return null;
  return {
    segundos: Math.round(medidas.reduce((s, l) => s + l.segundos, 0) / medidas.length),
    esperado: Math.round(medidas.reduce((s, l) => s + esperadoDe(l.id), 0) / medidas.length),
    medidas: medidas.length,
  };
}

/** Las preguntas del repaso de una lección que acertó a la primera (null: no respondió ninguna). */
export function repasoDe(repaso: unknown): { bien: number; total: number } | null {
  const xs = Object.values((repaso ?? {}) as Record<string, { primera?: boolean; ok?: boolean }>).filter((x) => x && typeof x === "object" && ("primera" in x || "ok" in x));
  return xs.length ? { bien: xs.filter((x) => x.primera ?? !!x.ok).length, total: xs.length } : null;
}

type FilaLeccion = { id: string; segundos: number; hecha: boolean; repaso: unknown };
type FilaPractica = { primera: number; mejor: number; intentos: number };

/** Cuántas lecciones le cuestan en las materias que cursa (con las mismas reglas de su vistazo). */
export function leccionesQueCuestan(avances: MateriaAvance[], lecciones: FilaLeccion[], practicas: Map<string, FilaPractica>, errores: Map<string, number>): number {
  const suyas = new Set(avances.filter((a) => a.estado !== "aprobada").flatMap((a) => materiaPorId(a.id)?.lecciones.map((l) => l.id) ?? []));
  return lecciones.filter((l) => {
    if (!suyas.has(l.id)) return false;
    const p = practicas.get(l.id);
    return leCuesta({ practica: p ? { ...p, segundos: null } : null, errores: errores.get(l.id) ?? 0, repaso: repasoDe(l.repaso), segundos: l.segundos > 0 ? l.segundos : null, esperado: esperadoDe(l.id) });
  }).length;
}

/** Los alumnos con los datos de la tabla. `contacto`: con permiso de ver la foto del carné. */
export async function conTabla(filas: AlumnoFila[], avances: Map<number, MateriaAvance[]>, contacto: boolean): Promise<AlumnoTabla[]> {
  const ids = filas.map((f) => f.userId);
  if (!ids.length) return [];
  const hoy = diaTexas();
  const primera = sumarDias(lunesDe(hoy), -(SEMANAS_TABLA - 1) * 7);
  const minutosDia = `LEAST(e.minutos + e.segundos / 60, ${ESTUDIO.porDia})`;
  // de una en una, para no ocupar muchas conexiones a la vez
  const { rows: base } = await pool.query(
    `SELECT a.user_id, a.nivel, u.avatar_url, i.foto_url, COALESCE(m.minutos_semana, 120) AS meta,
            (SELECT COALESCE(SUM(${minutosDia}), 0)::int FROM academia_estudio e WHERE e.user_id = a.user_id) AS total,
            (SELECT array_agg(n.nivel) FROM academia_niveles n WHERE n.user_id = a.user_id AND n.completado_at IS NOT NULL) AS completos
       FROM academia_alumnos a
       JOIN users u ON u.id = a.user_id
       LEFT JOIN academia_inscripciones i ON i.user_id = a.user_id
       LEFT JOIN academia_estudio_meta m ON m.user_id = a.user_id
      WHERE a.user_id = ANY($1::int[])`,
    [ids],
  );
  const { rows: est } = await pool.query(`SELECT e.user_id, e.dia, ${minutosDia} AS minutos FROM academia_estudio e WHERE e.user_id = ANY($1::int[]) AND e.dia >= $2`, [ids, primera]);
  const { rows: lec } = await pool.query(`SELECT user_id, leccion_id, segundos, completada_at IS NOT NULL AS hecha, repaso FROM academia_lecciones WHERE user_id = ANY($1::int[])`, [ids]);
  const { rows: pra } = await pool.query(
    `SELECT user_id, leccion_id, count(*)::int AS intentos, max(puntaje)::int AS mejor, (array_agg(puntaje ORDER BY id))[1]::int AS primera
       FROM academia_practicas_intentos
      WHERE user_id = ANY($1::int[]) AND modo = 'cuenta' AND NOT prueba AND terminado_at IS NOT NULL AND puntaje IS NOT NULL AND leccion_id IS NOT NULL
      GROUP BY user_id, leccion_id`,
    [ids],
  );
  const { rows: mejores } = await pool.query(`SELECT user_id, leccion_id, mejor FROM academia_practicas_lecciones WHERE user_id = ANY($1::int[]) AND mejor IS NOT NULL AND leccion_id NOT LIKE 'mision:%'`, [ids]);
  const errores = await erroresPorLeccion(ids);
  const baseDe = new Map((base as any[]).map((r) => [Number(r.user_id), r]));
  const semanasDe = new Map<number, number[]>();
  for (const r of est as any[]) {
    const k = Math.floor(diasEntre(primera, String(r.dia)) / 7);
    if (k < 0 || k >= SEMANAS_TABLA) continue;
    const u = Number(r.user_id);
    if (!semanasDe.has(u)) semanasDe.set(u, Array(SEMANAS_TABLA).fill(0));
    semanasDe.get(u)![k] += Number(r.minutos);
  }
  const leccionesDe = new Map<number, FilaLeccion[]>();
  for (const r of lec as any[]) {
    const u = Number(r.user_id);
    if (!leccionesDe.has(u)) leccionesDe.set(u, []);
    leccionesDe.get(u)!.push({ id: String(r.leccion_id), segundos: Number(r.segundos ?? 0), hecha: !!r.hecha, repaso: r.repaso });
  }
  // la mejor nota guardada manda: hay prácticas de antes de que se guardara cada intento
  const practicasDe = new Map<number, Map<string, FilaPractica>>();
  const suyas = (u: number) => {
    if (!practicasDe.has(u)) practicasDe.set(u, new Map());
    return practicasDe.get(u)!;
  };
  for (const r of pra as any[]) suyas(Number(r.user_id)).set(String(r.leccion_id), { primera: Number(r.primera), mejor: Number(r.mejor), intentos: Number(r.intentos) });
  for (const r of mejores as any[]) {
    const m = suyas(Number(r.user_id));
    const x = m.get(String(r.leccion_id));
    const mejor = Number(r.mejor);
    m.set(String(r.leccion_id), x ? { ...x, mejor: Math.max(x.mejor, mejor) } : { primera: mejor, mejor, intentos: 1 });
  }
  return filas.map((f) => {
    const b = baseDe.get(f.userId);
    const completos = ((b?.completos ?? []) as number[]).map(Number);
    return {
      ...f,
      tabla: {
        ...datosDeAvances(avances.get(f.userId) ?? [], Number(b?.nivel ?? 1), completos),
        dificultades: leccionesQueCuestan(avances.get(f.userId) ?? [], leccionesDe.get(f.userId) ?? [], practicasDe.get(f.userId) ?? new Map(), errores.get(f.userId) ?? new Map()),
        semanas: semanasDe.get(f.userId) ?? Array(SEMANAS_TABLA).fill(0),
        minutosTotal: Number(b?.total ?? 0),
        metaSemanal: Number(b?.meta ?? 120),
        porLeccion: tiempoPorLeccion((leccionesDe.get(f.userId) ?? []).filter((l) => l.hecha)),
        foto: (contacto ? b?.foto_url : null) ?? b?.avatar_url ?? null,
      },
    };
  });
}
