// Las metas del día (12-dic-2026; las reglas están en shared/academia-metas.ts). El servidor las elige la primera vez
// que el alumno las mira en el día, las cuenta con lo que practicó hoy (día de Texas) y da sus puntos de fuego una
// sola vez. Se cuentan al mirarlas o al terminar una práctica: nada corre de fondo.
import { pool } from "./db";
import { diaTexas } from "./academia-comun";
import {
  META_POR_ID,
  PREMIO_BONO,
  elegirMetas,
  mejorSeguidas,
  pasoBien,
  progresoDe,
  ritmoDe,
  type HechosDelDia,
  type MetaId,
  type MetaVista,
  type MetasDelDia,
  type PasoDelDia,
} from "@shared/academia-metas";

/**
 * La tabla de las metas (aditiva; se borra con la cuenta: server/account-deletion.ts). Cada día tiene las filas 0, 1 y
 * 2 (las metas) y la 3 (el bono, que se escribe al cumplir las tres). El índice nuevo de las respuestas sirve para
 * contar lo de hoy de un alumno sin recorrer las de todos.
 */
export const METAS_SQL = `
CREATE TABLE IF NOT EXISTS academia_metas_dia (
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dia date NOT NULL,
  n smallint NOT NULL,
  meta text NOT NULL,
  objetivo integer NOT NULL,
  premio integer NOT NULL,
  hecha_at timestamp,
  PRIMARY KEY (user_id, dia, n)
);
CREATE INDEX IF NOT EXISTS academia_practicas_respuestas_alumno ON academia_practicas_respuestas (user_id, created_at);
`;

/** Los puntos de fuego de las metas cumplidas, para sumarlos a los de las prácticas (el alumno va en $1; va entre paréntesis). */
export const PUNTOS_METAS_SQL = `SELECT COALESCE(SUM(premio), 0) FROM academia_metas_dia WHERE user_id = $1 AND hecha_at IS NOT NULL`;

const BONO = 3;

/**
 * Lo que el alumno hizo desde `inicio` (el comienzo del día de Texas). Las pruebas de la Administración no cuentan, ni
 * (17-dic) los repasos con el tutor: dan sus propios puntos (con su tope) y sus respuestas no se guardan como las demás.
 */
async function hechosDesde(userId: number, inicio: Date): Promise<HechosDelDia> {
  const [{ rows }, { rows: filas }] = await Promise.all([
    pool.query(
      // (una práctica cuenta si se contestó algo en ella: cerrar una sin responder nada no cumple metas)
      `WITH i AS (
         SELECT modo, leccion_id, puntaje, created_at, terminado_at FROM academia_practicas_intentos it
          WHERE user_id = $1 AND NOT prueba AND modo <> 'tutor' AND terminado_at IS NOT NULL AND terminado_at >= $2
            AND EXISTS (
              SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(it.items) = 'array' THEN it.items ELSE '[]'::jsonb END) AS e(item)
               WHERE jsonb_typeof(e.item->'puntajes') = 'array' AND jsonb_array_length(e.item->'puntajes') > 0
            )
       )
       SELECT
         (SELECT count(*) FROM i)::int AS terminadas,
         (SELECT COALESCE(SUM(LEAST(GREATEST(EXTRACT(EPOCH FROM (terminado_at - created_at)), 0), 1800)), 0) FROM i)::float AS segundos,
         (SELECT COALESCE(MAX(puntaje), 0) FROM i WHERE modo <> 'guiada')::int AS mejor_nota,
         (SELECT count(DISTINCT leccion_id) FROM i WHERE leccion_id IS NOT NULL)::int AS lecciones,
         (SELECT count(*) FROM i WHERE modo = 'dia')::int AS del_dia`,
      [userId, inicio],
    ),
    pool.query(
      `SELECT intento_id, clave, pieza, puntaje FROM academia_practicas_respuestas
        WHERE user_id = $1 AND NOT prueba AND created_at >= $2 ORDER BY intento_id, id`,
      [userId, inicio],
    ),
  ]);
  const pasos: PasoDelDia[] = (filas as any[]).map((p) => ({ intento: Number(p.intento_id), clave: String(p.clave), pieza: String(p.pieza), puntaje: Number(p.puntaje) }));
  // las actividades de memoria y de adivinar de esas prácticas: sus volteos que no aciertan no cortan la racha
  const ids = [...new Set(pasos.map((p) => p.intento))];
  const volteos = new Set<string>();
  if (ids.length) {
    const { rows: vs } = await pool.query(
      `SELECT i.id, e.item->>'leccion' AS leccion, e.item->>'actividad' AS actividad
         FROM academia_practicas_intentos i
         CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(i.items) = 'array' THEN i.items ELSE '[]'::jsonb END) AS e(item)
        WHERE i.user_id = $1 AND i.id = ANY($2::int[]) AND e.item->>'formato' IN ('memoria', 'adivina')`,
      [userId, ids],
    );
    for (const v of vs as any[]) volteos.add(`${v.id}|${v.leccion}:${v.actividad}`);
  }
  const r = (rows[0] ?? {}) as Record<string, unknown>;
  return {
    terminadas: Number(r.terminadas ?? 0),
    segundos: Number(r.segundos ?? 0),
    mejorNota: Number(r.mejor_nota ?? 0),
    lecciones: Number(r.lecciones ?? 0),
    delDia: Number(r.del_dia ?? 0),
    seguidas: mejorSeguidas(pasos, volteos),
    aciertos: pasos.filter((p) => pasoBien(p.puntaje, p.pieza)).length,
  };
}

type Fila = { n: number; meta: string; objetivo: number; premio: number; hecha_at: unknown };

async function filasDe(userId: number, dia: string): Promise<Fila[]> {
  const { rows } = await pool.query(`SELECT n, meta, objetivo, premio, hecha_at FROM academia_metas_dia WHERE user_id = $1 AND dia = $2 ORDER BY n`, [userId, dia]);
  return (rows as any[]).map((r) => ({ n: Number(r.n), meta: String(r.meta), objetivo: Number(r.objetivo), premio: Number(r.premio), hecha_at: r.hecha_at }));
}

/**
 * Las metas de hoy del alumno: las elige la primera vez del día, las cuenta y marca las que se cumplieron. Los puntos
 * se dan una sola vez: `hecha_at` se escribe solo si estaba vacía, y así dos consultas a la vez no los dan dos veces.
 */
export async function metasDelDia(userId: number, inicio: Date, ahora = new Date()): Promise<MetasDelDia> {
  const dia = diaTexas(ahora);
  let filas = await filasDe(userId, dia);
  if (!filas.some((f) => f.n < BONO)) {
    const { rows: c } = await pool.query(
      `SELECT
         (SELECT count(*) FROM academia_practicas_intentos
           WHERE user_id = $1 AND NOT prueba AND modo <> 'tutor' AND terminado_at IS NOT NULL AND terminado_at >= $2::timestamp - interval '7 days' AND terminado_at < $2)::int AS semana,
         (SELECT count(*) FROM academia_practicas_items WHERE user_id = $1 AND proximo_at <= now())::int AS repasos`,
      [userId, inicio],
    );
    const elegidas = elegirMetas(userId, dia, ritmoDe(Number(c[0]?.semana ?? 0)), Number(c[0]?.repasos ?? 0) > 0);
    for (const [n, m] of elegidas.entries()) {
      await pool.query(
        `INSERT INTO academia_metas_dia (user_id, dia, n, meta, objetivo, premio) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING`,
        [userId, dia, n, m.id, m.objetivo, m.premio],
      );
    }
    filas = await filasDe(userId, dia);
  }
  const h = await hechosDesde(userId, inicio);
  const metas: MetaVista[] = [];
  const nuevas: MetaId[] = [];
  let ganado = 0;
  for (const f of filas) {
    if (f.n >= BONO) continue;
    const id = f.meta as MetaId;
    // (una meta que ya no existe en el catálogo no se muestra; sus puntos, si los dio, se quedan)
    if (!META_POR_ID.has(id)) continue;
    const progreso = progresoDe(id, h);
    let hecha = f.hecha_at != null;
    if (!hecha && progreso >= f.objetivo) {
      const { rows } = await pool.query(
        `UPDATE academia_metas_dia SET hecha_at = now() WHERE user_id = $1 AND dia = $2 AND n = $3 AND hecha_at IS NULL RETURNING n`,
        [userId, dia, f.n],
      );
      hecha = true;
      if (rows.length) {
        nuevas.push(id);
        ganado += f.premio;
      }
    }
    metas.push({ id, objetivo: f.objetivo, progreso, premio: f.premio, hecha });
  }
  let bonoHecho = filas.some((f) => f.n === BONO);
  let bonoNuevo = false;
  if (!bonoHecho && metas.length === 3 && metas.every((m) => m.hecha)) {
    const { rows } = await pool.query(
      `INSERT INTO academia_metas_dia (user_id, dia, n, meta, objetivo, premio, hecha_at) VALUES ($1, $2, $3, 'bono', 3, $4, now()) ON CONFLICT DO NOTHING RETURNING n`,
      [userId, dia, BONO, PREMIO_BONO],
    );
    bonoHecho = true;
    if (rows.length) {
      bonoNuevo = true;
      ganado += PREMIO_BONO;
    }
  }
  return { dia, metas, bono: { premio: PREMIO_BONO, hecho: bonoHecho }, nuevas, bonoNuevo, ganado };
}
