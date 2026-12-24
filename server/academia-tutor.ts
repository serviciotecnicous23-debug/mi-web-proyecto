/**
 * El tutor virtual de la academia (17-dic-2026, docs/academia-tutor.md; las reglas y los textos, en
 * shared/academia-tutor.ts):
 * - anota cada error de las prácticas (una actividad que salió con menos de 80) y lo cierra cuando se corrige: en el
 *   repaso con el tutor (da sus puntos) o en otra práctica (sin puntos: ya lo aprendió);
 * - da los puntos del repaso, con su tope del día, y lleva las lecciones corregidas con el tutor en cada materia (lo
 *   poco que sube su nota de prácticas: `bonoTutorDe`);
 * - arma la página del tutor y la ficha que muestra antes de cada actividad del repaso.
 * El repaso es un intento del motor de prácticas con el modo «tutor» (server/academia-practicas.ts): no entra en la nota
 * de ninguna lección ni en las respuestas que mira la Administración.
 * Todo lo que da lo decide el servidor. Las tablas son aditivas y se borran con la cuenta (server/account-deletion.ts).
 */
import { pool } from "./db";
import { leccionPorId, materiaPorId } from "@shared/academia";
import { esCalificable, type Pieza } from "@shared/practicas";
import {
  CONSEJO_PIEZA, CORREGIDA, TUTOR, bonoTutor, conTopeDelDia, corregida, introDeFicha, puntosDeRepaso, puntosNuevos,
  type ErrorPendiente, type FichaTutor, type TutorVista,
} from "@shared/academia-tutor";
import { CONTENIDO } from "./academia/index";
import { actividadPorId } from "./academia/practicas/index";
import type { Actividad } from "./academia/practicas/tipos";
import type { EstadoItem } from "./academia-practicas-calificar";

/**
 * - `academia_tutor_errores`: el último error de cada actividad (una fila por alumno y actividad). Queda pendiente
 *   mientras `cerrado_at` está vacío; `como` dice cómo se cerró («tutor» o «practica»).
 * - `academia_tutor_puntos`: cada actividad respondida en un repaso con el tutor, con lo que valía (`vale`) y lo que se
 *   dio de verdad (`puntos`, ya con el tope del día). Nunca se borra: de aquí salen los puntos y la nota del tutor.
 */
export const TUTOR_SQL = `
CREATE TABLE IF NOT EXISTS academia_tutor_errores (
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  clave text NOT NULL,
  materia_id text NOT NULL,
  leccion_id text NOT NULL,
  version integer NOT NULL DEFAULT 0,
  intento_id integer,
  puntaje real NOT NULL DEFAULT 0,
  antes text,
  veces integer NOT NULL DEFAULT 1,
  fallado_at timestamp NOT NULL DEFAULT now(),
  cerrado_at timestamp,
  como text,
  PRIMARY KEY (user_id, clave)
);
CREATE INDEX IF NOT EXISTS academia_tutor_errores_pendientes ON academia_tutor_errores (user_id, fallado_at) WHERE cerrado_at IS NULL;
CREATE INDEX IF NOT EXISTS academia_tutor_errores_intento ON academia_tutor_errores (user_id, intento_id) WHERE cerrado_at IS NULL;
CREATE TABLE IF NOT EXISTS academia_tutor_puntos (
  id serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  intento_id integer NOT NULL,
  clave text NOT NULL,
  materia_id text NOT NULL,
  leccion_id text NOT NULL,
  dia date NOT NULL,
  puntaje real NOT NULL,
  ayuda boolean NOT NULL DEFAULT false,
  corregido boolean NOT NULL DEFAULT false,
  vale integer NOT NULL DEFAULT 0,
  puntos integer NOT NULL DEFAULT 0,
  created_at timestamp NOT NULL DEFAULT now(),
  UNIQUE (intento_id, clave)
);
CREATE INDEX IF NOT EXISTS academia_tutor_puntos_alumno ON academia_tutor_puntos (user_id, dia);
CREATE INDEX IF NOT EXISTS academia_tutor_puntos_materia ON academia_tutor_puntos (user_id, materia_id) WHERE corregido;
`;

/** Los puntos del tutor de un alumno (`$1`), para sumarlos al nivel de fuego y al cuadro de las prácticas. */
export const PUNTOS_TUTOR_SQL = `SELECT COALESCE(SUM(puntos), 0) FROM academia_tutor_puntos WHERE user_id = $1`;

const claveDe = (leccion: string, actividad: string) => `${leccion}:${actividad}`;
const actividadDeClave = (clave: string) => clave.slice(clave.lastIndexOf(":") + 1);
const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);

/** La actividad de un error, si todavía existe y se califica (el contenido cambia: lo que ya no está no se repasa). */
function actividadDeError(leccion: string, clave: string): Actividad | null {
  const a = actividadPorId(leccion, actividadDeClave(clave));
  return a && esCalificable(a.pieza) && leccionPorId(leccion) ? a : null;
}

// ---------------------------------------------------------------- anotar y cerrar los errores

/**
 * Anota cómo salió una actividad respondida en una práctica (no en el repaso con el tutor ni en las pruebas de la
 * Administración): si salió con menos de 80 queda esperando su repaso; si salió bien, el error que esperaba se cierra
 * (sin puntos: lo corrigió por su cuenta). `antes`: lo que eligió, en las piezas de una sola opción.
 */
export async function anotarRespuesta(userId: number, intentoId: number, e: EstadoItem, a: Actividad, antes: string | null): Promise<void> {
  if (!e.terminada || !esCalificable(a.pieza)) return;
  const clave = claveDe(e.leccion, a.id);
  if (corregida(e.puntaje)) {
    await pool.query(`UPDATE academia_tutor_errores SET cerrado_at = now(), como = 'practica' WHERE user_id = $1 AND clave = $2 AND cerrado_at IS NULL`, [userId, clave]);
    return;
  }
  const materia = leccionPorId(e.leccion)?.materia.id;
  if (!materia) return;
  await pool.query(
    `INSERT INTO academia_tutor_errores (user_id, clave, materia_id, leccion_id, version, intento_id, puntaje, antes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (user_id, clave) DO UPDATE SET
       materia_id = EXCLUDED.materia_id, version = EXCLUDED.version, intento_id = EXCLUDED.intento_id, puntaje = EXCLUDED.puntaje, antes = EXCLUDED.antes,
       veces = academia_tutor_errores.veces + 1, fallado_at = now(), cerrado_at = NULL, como = NULL`,
    [userId, clave, materia, e.leccion, e.version, intentoId, e.puntaje ?? 0, antes ? antes.slice(0, 300) : null],
  );
}

let sembrado: Promise<void> | null = null;

/**
 * Una sola vez, al poner el tutor: los errores de los últimos `TUTOR.diasAtras` días que todavía no se corrigieron (la
 * última vez que se respondió cada actividad salió con menos de 80). Así quien ya practicaba encuentra su tutor con lo
 * suyo. Si la tabla ya tiene algo, no hace nada.
 */
export function sembrarErrores(): Promise<void> {
  if (!sembrado) {
    sembrado = (async () => {
      const { rows: hay } = await pool.query(`SELECT 1 FROM academia_tutor_errores LIMIT 1`);
      if (hay.length) return;
      const { rows } = await pool.query(
        `SELECT DISTINCT ON (i.user_id, e.item->>'leccion', e.item->>'actividad')
                i.user_id, i.id, e.item->>'leccion' AS leccion, e.item->>'actividad' AS actividad, e.item->>'version' AS version,
                (e.item->>'puntaje')::float AS puntaje, COALESCE(i.terminado_at, i.created_at) AS cuando,
                (SELECT r.respuesta->>'elegida' FROM academia_practicas_respuestas r
                  WHERE r.intento_id = i.id AND r.clave = (e.item->>'leccion') || ':' || (e.item->>'actividad') AND jsonb_typeof(r.respuesta->'elegida') = 'string'
                  ORDER BY r.id DESC LIMIT 1) AS antes
           FROM academia_practicas_intentos i
           CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(i.items) = 'array' THEN i.items ELSE '[]'::jsonb END) AS e(item)
          WHERE NOT i.prueba AND i.modo <> 'tutor' AND i.created_at > now() - make_interval(days => $1::int)
            AND e.item->>'terminada' = 'true' AND jsonb_typeof(e.item->'puntaje') = 'number'
          ORDER BY i.user_id, e.item->>'leccion', e.item->>'actividad', COALESCE(i.terminado_at, i.created_at) DESC, i.id DESC`,
        [TUTOR.diasAtras],
      );
      const filas = (rows as any[]).filter((r) => Number(r.puntaje) < CORREGIDA && !!actividadDeError(String(r.leccion), claveDe(String(r.leccion), String(r.actividad))));
      for (let k = 0; k < filas.length; k += 500) {
        const parte = filas.slice(k, k + 500);
        await pool.query(
          `INSERT INTO academia_tutor_errores (user_id, clave, materia_id, leccion_id, version, intento_id, puntaje, antes, fallado_at)
           SELECT * FROM unnest($1::int[], $2::text[], $3::text[], $4::text[], $5::int[], $6::int[], $7::real[], $8::text[], $9::timestamp[])
           ON CONFLICT (user_id, clave) DO NOTHING`,
          [
            parte.map((r) => Number(r.user_id)),
            parte.map((r) => claveDe(String(r.leccion), String(r.actividad))),
            parte.map((r) => leccionPorId(String(r.leccion))!.materia.id),
            parte.map((r) => String(r.leccion)),
            parte.map((r) => Number(r.version) || 0),
            parte.map((r) => Number(r.id)),
            parte.map((r) => Number(r.puntaje) || 0),
            parte.map((r) => (r.antes == null ? null : String(r.antes).slice(0, 300))),
            parte.map((r) => new Date(r.cuando)),
          ],
        );
      }
      if (filas.length) console.log(`[academia] tutor: ${filas.length} errores de antes esperan su repaso`);
    })().catch((err) => {
      sembrado = null;
      throw err;
    });
  }
  return sembrado;
}

// ---------------------------------------------------------------- los errores que esperan

export type FilaError = {
  clave: string;
  materia_id: string;
  leccion_id: string;
  version: number;
  intento_id: number | null;
  puntaje: number;
  antes: string | null;
  veces: number;
  fallado_at: string;
};

/** Los errores que esperan su repaso (los más recientes primero), de un intento o de una materia si se pide. */
export async function pendientesDe(userId: number, filtro: { intento?: number | null; materia?: string | null } = {}, limite = 1000): Promise<(FilaError & { a: Actividad })[]> {
  const { rows } = await pool.query(
    `SELECT clave, materia_id, leccion_id, version, intento_id, puntaje, antes, veces, fallado_at FROM academia_tutor_errores
      WHERE user_id = $1 AND cerrado_at IS NULL AND fallado_at > now() - make_interval(days => $2::int)
        AND ($3::int IS NULL OR intento_id = $3::int) AND ($4::text IS NULL OR materia_id = $4::text)
      ORDER BY fallado_at DESC, clave LIMIT $5::int`,
    [userId, TUTOR.dias, filtro.intento ?? null, filtro.materia ?? null, limite],
  );
  const out: (FilaError & { a: Actividad })[] = [];
  for (const r of rows as any[]) {
    const a = actividadDeError(String(r.leccion_id), String(r.clave));
    if (!a) continue;
    out.push({
      clave: String(r.clave),
      materia_id: String(r.materia_id),
      leccion_id: String(r.leccion_id),
      version: Number(r.version) || 0,
      intento_id: r.intento_id == null ? null : Number(r.intento_id),
      puntaje: Number(r.puntaje) || 0,
      antes: r.antes == null ? null : String(r.antes),
      veces: Math.max(1, Number(r.veces) || 1),
      fallado_at: iso(r.fallado_at) ?? new Date().toISOString(),
      a,
    });
  }
  return out;
}

/** Cuántos errores esperan su repaso en cada lección, de varios alumnos a la vez (la tabla de alumnos del panel). */
export async function erroresPorLeccion(ids: number[]): Promise<Map<number, Map<string, number>>> {
  const out = new Map<number, Map<string, number>>();
  if (!ids.length) return out;
  const { rows } = await pool.query(
    `SELECT user_id, clave, leccion_id FROM academia_tutor_errores
      WHERE user_id = ANY($1::int[]) AND cerrado_at IS NULL AND fallado_at > now() - make_interval(days => $2::int)`,
    [ids, TUTOR.dias],
  );
  for (const r of rows as any[]) {
    const leccion = String(r.leccion_id);
    if (!actividadDeError(leccion, String(r.clave))) continue;
    const suyos = out.get(Number(r.user_id)) ?? new Map<string, number>();
    suyos.set(leccion, (suyos.get(leccion) ?? 0) + 1);
    out.set(Number(r.user_id), suyos);
  }
  return out;
}

/** Los puntos del tutor que ya ganó hoy (`dia`: el día de Texas, AAAA-MM-DD). */
export async function puntosTutorHoy(userId: number, dia: string): Promise<number> {
  const { rows } = await pool.query(`SELECT COALESCE(SUM(puntos), 0)::int AS n FROM academia_tutor_puntos WHERE user_id = $1 AND dia = $2::date`, [userId, dia]);
  return Number(rows[0]?.n ?? 0);
}

/** Cuánto sube con el tutor la nota de prácticas de una materia (1 por lección corregida con él, hasta 3). */
export async function bonoTutorDe(userId: number, materiaId: string): Promise<number> {
  const { rows } = await pool.query(
    `SELECT count(DISTINCT leccion_id)::int AS n FROM academia_tutor_puntos WHERE user_id = $1 AND materia_id = $2 AND corregido`,
    [userId, materiaId],
  );
  return bonoTutor(Number(rows[0]?.n ?? 0));
}

/** Lo mismo para todas sus materias a la vez (las que no están, 0). */
export async function bonosTutorDe(userId: number): Promise<Map<string, number>> {
  const { rows } = await pool.query(`SELECT materia_id, count(DISTINCT leccion_id)::int AS n FROM academia_tutor_puntos WHERE user_id = $1 AND corregido GROUP BY materia_id`, [userId]);
  return new Map((rows as any[]).map((r) => [String(r.materia_id), bonoTutor(Number(r.n))]));
}

/** El aviso del tutor al terminar una práctica: cuántos de sus errores esperan (null si ninguno). */
export async function avisoTutorDe(userId: number, intentoId: number, dia: string): Promise<{ pendientes: number; hoy: number; tope: number } | null> {
  const pendientes = (await pendientesDe(userId, { intento: intentoId }, 100)).length;
  if (!pendientes) return null;
  return { pendientes, hoy: await puntosTutorHoy(userId, dia), tope: TUTOR.topeDia };
}

/** La página del tutor: lo que espera (por materia y los más recientes), los puntos de hoy y los de siempre. */
export async function tutorVista(userId: number, dia: string): Promise<TutorVista> {
  const titulo = (id: string) => materiaPorId(id)?.titulo ?? id;
  await sembrarErrores().catch((err) => console.error("[academia] tutor, errores de antes:", err?.message ?? err));
  const [todos, { rows: bonos }, { rows: suma }] = await Promise.all([
    pendientesDe(userId),
    pool.query(`SELECT materia_id, count(DISTINCT leccion_id)::int AS n FROM academia_tutor_puntos WHERE user_id = $1 AND corregido GROUP BY materia_id`, [userId]),
    pool.query(
      `SELECT COALESCE(SUM(puntos), 0)::int AS total, (count(*) FILTER (WHERE corregido))::int AS corregidos,
              COALESCE(SUM(puntos) FILTER (WHERE dia = $2::date), 0)::int AS hoy
         FROM academia_tutor_puntos WHERE user_id = $1`,
      [userId, dia],
    ),
  ]);
  const bono = new Map((bonos as any[]).map((r) => [String(r.materia_id), bonoTutor(Number(r.n))]));
  const porMateria = new Map<string, number>();
  for (const x of todos) porMateria.set(x.materia_id, (porMateria.get(x.materia_id) ?? 0) + 1);
  const lista: ErrorPendiente[] = todos.slice(0, TUTOR.lista).map((x) => {
    const l = leccionPorId(x.leccion_id)!;
    return {
      clave: x.clave,
      materia: { id: x.materia_id, titulo: titulo(x.materia_id) },
      leccion: { id: x.leccion_id, titulo: l.leccion.titulo, n: l.indice + 1 },
      objetivo: CONTENIDO.get(x.leccion_id)?.objetivos[x.a.objetivo] ?? "",
      pieza: x.a.pieza as Pieza,
      veces: x.veces,
      fallado: x.fallado_at,
    };
  });
  const s = (suma[0] ?? {}) as Record<string, unknown>;
  return {
    pendientes: todos.length,
    porMateria: [...porMateria.entries()].map(([id, pendientes]) => ({ id, titulo: titulo(id), pendientes, bono: bono.get(id) ?? 0 })),
    lista,
    hoy: { puntos: Number(s.hoy ?? 0), tope: TUTOR.topeDia },
    total: Number(s.total ?? 0),
    corregidos: Number(s.corregidos ?? 0),
    reglas: { bien: TUTOR.bien, medio: TUTOR.medio, topeDia: TUTOR.topeDia, porSesion: TUTOR.porSesion, bonoPorLeccion: TUTOR.bonoPorLeccion, bonoMax: TUTOR.bonoMax, dias: TUTOR.dias },
  };
}

/** La ficha del tutor de una actividad del repaso: de qué lección es, qué practica, cuántas veces se falló y su consejo. */
/** `k`: el lugar de la actividad en el repaso (la frase de entrada cambia de una ficha a la otra). */
export function fichaTutor(e: EstadoItem, a: Actividad, k = 0): FichaTutor {
  const l = leccionPorId(e.leccion);
  const veces = Math.max(1, e.tutor?.veces ?? 1);
  return {
    materia: l?.materia.titulo ?? "",
    leccion: { titulo: l?.leccion.titulo ?? "", n: (l?.indice ?? 0) + 1 },
    objetivo: CONTENIDO.get(e.leccion)?.objetivos[a.objetivo] ?? "",
    veces,
    fallado: e.tutor?.fallado ?? null,
    antes: e.tutor?.antes ?? null,
    intro: introDeFicha(veces, k),
    consejo: CONSEJO_PIEZA[a.pieza],
  };
}

// ---------------------------------------------------------------- el final de un repaso

export type ItemRepaso = { clave: string; leccion: string; materia: string; puntaje: number; ayuda: boolean; respondida: boolean };

export type CierreRepaso = {
  /** Lo que se dio (ya con el tope del día) y lo que valía. */
  puntos: number;
  sinTope: number;
  /** Los puntos del tutor de hoy, ya con estos. */
  hoy: number;
  corregidas: number;
  medias: number;
  /** Las materias con algún error corregido en este repaso (su nota de prácticas puede subir). */
  materias: string[];
  /** Los errores que todavía esperan (de todos) y los de este repaso que no se corrigieron. */
  quedan: number;
  faltaron: number;
};

/**
 * Cierra un repaso con el tutor: da los puntos de cada actividad respondida (lo que vale menos lo que ya se le dio a ese
 * error, hasta el tope del día), cierra los errores corregidos y cuenta otra vez los que no. Si ya se había cerrado (el
 * teléfono pidió el resultado otra vez), devuelve lo mismo sin dar nada de nuevo. Va dentro de la fila del alumno
 * (`enFila`), así que dos pedidos a la vez no dan dos veces.
 */
export async function cerrarRepaso(userId: number, intentoId: number, items: ItemRepaso[], dia: string): Promise<CierreRepaso> {
  const { rows: ya } = await pool.query(`SELECT clave, materia_id, puntaje, corregido, vale, puntos FROM academia_tutor_puntos WHERE intento_id = $1 AND user_id = $2`, [intentoId, userId]);
  const respondidas = items.filter((x) => x.respondida);
  let filas: { clave: string; materia: string; puntaje: number; corregido: boolean; vale: number; puntos: number }[];
  if (ya.length) {
    filas = (ya as any[]).map((r) => ({ clave: String(r.clave), materia: String(r.materia_id), puntaje: Number(r.puntaje), corregido: !!r.corregido, vale: Number(r.vale), puntos: Number(r.puntos) }));
  } else {
    const claves = respondidas.map((x) => x.clave);
    const [{ rows: pend }, { rows: dados }] = await Promise.all([
      pool.query(`SELECT clave FROM academia_tutor_errores WHERE user_id = $1 AND clave = ANY($2::text[]) AND cerrado_at IS NULL`, [userId, claves]),
      // (lo que ya se le dio a cada error desde que se falló por última vez en una práctica)
      pool.query(
        `SELECT t.clave, COALESCE(SUM(t.puntos), 0)::int AS n FROM academia_tutor_puntos t
           JOIN academia_tutor_errores e ON e.user_id = t.user_id AND e.clave = t.clave
          WHERE t.user_id = $1 AND t.clave = ANY($2::text[]) AND t.created_at >= e.fallado_at GROUP BY t.clave`,
        [userId, claves],
      ),
    ]);
    const pendiente = new Set((pend as any[]).map((r) => String(r.clave)));
    const yaDados = new Map((dados as any[]).map((r) => [String(r.clave), Number(r.n)]));
    const nuevos = respondidas.map((x) => (pendiente.has(x.clave) ? puntosNuevos(puntosDeRepaso(x.puntaje, x.ayuda), yaDados.get(x.clave) ?? 0) : 0));
    const conTope = conTopeDelDia(nuevos, await puntosTutorHoy(userId, dia));
    filas = respondidas.map((x, k) => ({ clave: x.clave, materia: x.materia, puntaje: x.puntaje, corregido: corregida(x.puntaje), vale: nuevos[k], puntos: conTope[k] }));
    if (filas.length) {
      await pool.query(
        `INSERT INTO academia_tutor_puntos (user_id, intento_id, clave, materia_id, leccion_id, dia, puntaje, ayuda, corregido, vale, puntos)
         SELECT $1, $2, x.clave, x.materia, x.leccion, $3::date, x.puntaje, x.ayuda, x.corregido, x.vale, x.puntos
           FROM unnest($4::text[], $5::text[], $6::text[], $7::real[], $8::boolean[], $9::boolean[], $10::int[], $11::int[]) AS x(clave, materia, leccion, puntaje, ayuda, corregido, vale, puntos)
         ON CONFLICT (intento_id, clave) DO NOTHING`,
        [
          userId, intentoId, dia,
          respondidas.map((x) => x.clave), respondidas.map((x) => x.materia), respondidas.map((x) => x.leccion), respondidas.map((x) => x.puntaje),
          respondidas.map((x) => x.ayuda), filas.map((f) => f.corregido), filas.map((f) => f.vale), filas.map((f) => f.puntos),
        ],
      );
    }
    const bien = filas.filter((f) => f.corregido).map((f) => f.clave);
    const mal = respondidas.filter((x) => !corregida(x.puntaje));
    if (bien.length) await pool.query(`UPDATE academia_tutor_errores SET cerrado_at = now(), como = 'tutor' WHERE user_id = $1 AND clave = ANY($2::text[]) AND cerrado_at IS NULL`, [userId, bien]);
    // (lo que se falló otra vez sigue esperando, una vez más; no se mueve su fecha: así no da sus puntos dos veces)
    if (mal.length) {
      await pool.query(
        `UPDATE academia_tutor_errores e SET veces = e.veces + 1, puntaje = x.puntaje FROM unnest($2::text[], $3::real[]) AS x(clave, puntaje)
          WHERE e.user_id = $1 AND e.clave = x.clave AND e.cerrado_at IS NULL`,
        [userId, mal.map((x) => x.clave), mal.map((x) => x.puntaje)],
      );
    }
  }
  const quedan = (await pendientesDe(userId)).length;
  return {
    puntos: filas.reduce((s, f) => s + f.puntos, 0),
    sinTope: filas.reduce((s, f) => s + f.vale, 0),
    hoy: await puntosTutorHoy(userId, dia),
    corregidas: filas.filter((f) => f.corregido).length,
    medias: filas.filter((f) => !f.corregido && f.puntaje >= 0.5 - 1e-9).length,
    materias: [...new Set(filas.filter((f) => f.corregido).map((f) => f.materia))],
    quedan,
    faltaron: items.length - filas.filter((f) => f.corregido).length,
  };
}
